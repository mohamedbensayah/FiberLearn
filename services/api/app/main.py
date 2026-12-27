import logging
from pathlib import Path
from typing import Annotated

from fastapi import Depends, FastAPI, HTTPException, Request
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, JSONResponse

from app.auth import auth_is_configured, require_user
from app.database import DatabaseUnavailable, check_database_connection
from app.limits import RequestSizeLimit
from app.projects import router as projects_router

logger = logging.getLogger("fiberlearn.health")

app = FastAPI(
    title="FiberLearn API",
    version="0.1.0",
    description="API for the FiberLearn learning and simulation platform.",
)
app.include_router(projects_router)
app.add_middleware(RequestSizeLimit)

SECURITY_HEADERS = {
    "X-Content-Type-Options": "nosniff",
    "X-Frame-Options": "DENY",
    "Referrer-Policy": "strict-origin-when-cross-origin",
    "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
    "Strict-Transport-Security": "max-age=31536000",
}


@app.middleware("http")
async def response_headers(request: Request, call_next):
    response = await call_next(request)
    response.headers.update(SECURITY_HEADERS)
    path = request.url.path
    if path.startswith("/assets/") and response.status_code == 200:
        # Built files carry a content hash in their name, so they never change.
        response.headers["Cache-Control"] = "public, max-age=31536000, immutable"
    elif not path.startswith("/api/"):
        # The page must be revalidated or it keeps pointing at files of an old build.
        response.headers["Cache-Control"] = "no-cache"
    else:
        response.headers["Cache-Control"] = "no-store"
    return response


# Only the desktop shell calls the API from another origin. Added last so that it is the
# outermost layer: errors raised by inner middleware still carry the CORS headers.
app.add_middleware(
    CORSMiddleware,
    allow_origins=["tauri://localhost", "http://tauri.localhost"],
    allow_methods=["GET", "POST", "PATCH", "DELETE"],
    allow_headers=["Authorization", "Content-Type"],
)


@app.exception_handler(RequestValidationError)
def invalid_request(_: Request, exc: RequestValidationError) -> JSONResponse:
    # The rejected input is not echoed: it may be large or not JSON-serialisable (NaN).
    errors = [{key: error[key] for key in ("type", "loc", "msg")} for error in exc.errors()]
    return JSONResponse(status_code=422, content={"detail": errors})


@app.get("/api/v1/health", tags=["system"])
def health() -> dict[str, str]:
    return {"status": "ok", "service": "fiberlearn-api", "version": "0.1.0"}


@app.get("/api/v1/health/database", tags=["system"])
def database_health() -> dict[str, str]:
    try:
        return check_database_connection()
    except DatabaseUnavailable:
        logger.warning("Database health check failed")
        raise HTTPException(
            status_code=503,
            detail="Database connection unavailable",
        ) from None


@app.get("/api/v1/health/ready", tags=["system"])
def readiness() -> JSONResponse:
    """Ready means cloud projects can work. /health stays a pure liveness check."""
    try:
        database = check_database_connection()["status"]
    except DatabaseUnavailable:
        database = "unavailable"
    checks = {
        "database": database,
        "auth": "configured" if auth_is_configured() else "not_configured",
    }
    ready = checks == {"database": "ok", "auth": "configured"}
    if not ready:
        logger.warning("Not ready: %s", checks)
    return JSONResponse(
        status_code=200 if ready else 503,
        content={"status": "ready" if ready else "not_ready", **checks},
    )


@app.get("/api/v1/auth/me", tags=["auth"])
def current_user(user: Annotated[dict, Depends(require_user)]) -> dict[str, str]:
    return {"user_id": user["sub"]}


# FIBERLEARN_SPA_HOSTING_V1
WEB_DIST = Path(__file__).resolve().parents[3] / "apps" / "web" / "dist"


@app.get("/", include_in_schema=False)
def web_index() -> FileResponse:
    index = WEB_DIST / "index.html"
    if not index.is_file():
        raise HTTPException(status_code=503, detail="Web frontend build is unavailable")
    return FileResponse(index)


@app.get("/{asset_path:path}", include_in_schema=False)
def web_assets(asset_path: str) -> FileResponse:
    if asset_path == "api" or asset_path.startswith("api/"):
        raise HTTPException(status_code=404, detail="Not Found")
    base = WEB_DIST.resolve()
    candidate = (base / asset_path).resolve()
    if base not in candidate.parents and candidate != base:
        raise HTTPException(status_code=404, detail="Not Found")
    if candidate.is_file():
        return FileResponse(candidate)
    if asset_path.startswith("assets/"):
        # Answering with the page would hand HTML to a script or stylesheet request.
        raise HTTPException(status_code=404, detail="Not Found")
    index = base / "index.html"
    if index.is_file():
        return FileResponse(index)
    raise HTTPException(status_code=404, detail="Not Found")

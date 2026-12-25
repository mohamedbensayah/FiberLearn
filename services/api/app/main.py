from pathlib import Path

from fastapi import FastAPI, HTTPException
from fastapi.responses import FileResponse

app = FastAPI(
    title="FiberLearn API",
    version="0.1.0",
    description="API for the FiberLearn learning and simulation platform.",
)


@app.get("/api/v1/health", tags=["system"])
def health() -> dict[str, str]:
    return {"status": "ok", "service": "fiberlearn-api", "version": "0.1.0"}


# FIBERLEARN_SPA_HOSTING_V1
# In production the Docker image contains the Vite build at this path.
WEB_DIST = Path(__file__).resolve().parents[3] / "apps" / "web" / "dist"


@app.get("/", include_in_schema=False)
def web_index() -> FileResponse:
    index = WEB_DIST / "index.html"
    if not index.is_file():
        raise HTTPException(status_code=503, detail="Web frontend build is unavailable")
    return FileResponse(index)


@app.get("/{asset_path:path}", include_in_schema=False)
def web_assets(asset_path: str) -> FileResponse:
    # API routes are registered above; unknown API routes must not become SPA pages.
    if asset_path == "api" or asset_path.startswith("api/"):
        raise HTTPException(status_code=404, detail="Not Found")
    base = WEB_DIST.resolve()
    candidate = (base / asset_path).resolve()
    if base not in candidate.parents and candidate != base:
        raise HTTPException(status_code=404, detail="Not Found")
    if candidate.is_file():
        return FileResponse(candidate)
    index = base / "index.html"
    if index.is_file():
        return FileResponse(index)
    raise HTTPException(status_code=404, detail="Not Found")

# Build the React application with the lockfile.
FROM node:22-bookworm-slim AS web-build
WORKDIR /src
COPY apps/web/package.json apps/web/package-lock.json ./apps/web/
RUN npm ci --prefix apps/web
COPY apps/web ./apps/web
# The web build type-checks tests that read the shared design contract.
COPY packages/design-contract ./packages/design-contract
RUN npm run build --prefix apps/web

# Run FastAPI and serve the compiled React application from one Render service.
FROM python:3.12-slim AS runtime
ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1
WORKDIR /app
COPY services/api ./services/api
RUN python -m pip install --no-cache-dir --upgrade pip \
    && python -m pip install --no-cache-dir ./services/api \
    && groupadd --system --gid 10001 fiberlearn \
    && useradd --system --uid 10001 --gid fiberlearn --no-create-home --shell /usr/sbin/nologin fiberlearn
COPY --from=web-build /src/apps/web/dist ./apps/web/dist
WORKDIR /app/services/api
USER 10001:10001
EXPOSE 10000
CMD ["sh", "-c", "uvicorn app.main:app --host 0.0.0.0 --port ${PORT:-10000}"]

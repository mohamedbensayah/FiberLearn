#!/usr/bin/env bash
set -Eeuo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
API_DIR="$ROOT/services/api"
VENV="$API_DIR/.venv"
RUN_DIR="$ROOT/.run"
LOG_DIR="$ROOT/logs"
PID_FILE="$RUN_DIR/api.pid"
PORT="${FIBERLEARN_API_PORT:-8787}"
HOST="127.0.0.1"

usage() {
  cat <<USAGE
Usage: $(basename "$0") {setup|test|start|status|stop}

  setup   Create the Python virtual environment and install API dependencies.
  test    Run API tests.
  start   Start the API on ${HOST}:${PORT}.
  status  Check API availability.
  stop    Stop the API process started by this script.
USAGE
}

need_venv() {
  if [[ ! -x "$VENV/bin/python" ]]; then
    echo "Virtual environment missing. Run: $0 setup" >&2
    exit 1
  fi
}

case "${1:-}" in
  setup)
    PYTHON="$(command -v python3 || true)"
    if [[ -z "$PYTHON" ]]; then
      echo "Python 3 was not found. Install Python 3.12 or newer." >&2
      exit 1
    fi
    "$PYTHON" - <<'PY'
import sys
if sys.version_info < (3, 12):
    raise SystemExit("FiberLearn requires Python 3.12 or newer; found " + sys.version.split()[0])
print("Using Python", sys.version.split()[0])
PY
    "$PYTHON" -m venv "$VENV"
    "$VENV/bin/python" -m pip install --disable-pip-version-check \
      'fastapi>=0.115,<1.0' \
      'uvicorn>=0.30,<1.0' \
      'pydantic>=2.8,<3.0' \
      'pytest>=8.0' \
      'httpx>=0.27'
    echo "Setup complete."
    ;;
  test)
    need_venv
    cd "$API_DIR"
    "$VENV/bin/python" -m pytest -q
    ;;
  start)
    need_venv
    mkdir -p "$RUN_DIR" "$LOG_DIR"
    if curl -fsS "http://${HOST}:${PORT}/api/v1/health" >/dev/null 2>&1; then
      echo "FiberLearn API is already responding at http://${HOST}:${PORT}"
      exit 0
    fi
    "$VENV/bin/python" - "$HOST" "$PORT" <<'PY'
import socket, sys
host, port = sys.argv[1], int(sys.argv[2])
sock = socket.socket()
try:
    sock.bind((host, port))
except OSError:
    raise SystemExit(f"Port {port} is already in use on {host}. Choose another FIBERLEARN_API_PORT.")
finally:
    sock.close()
PY
    (
      cd "$API_DIR"
      nohup "$VENV/bin/uvicorn" app.main:app --host "$HOST" --port "$PORT" \
        > "$LOG_DIR/api.log" 2>&1 &
      echo $! > "$PID_FILE"
    )
    for _ in {1..10}; do
      if curl -fsS "http://${HOST}:${PORT}/api/v1/health"; then
        echo
        echo "API docs: http://${HOST}:${PORT}/docs"
        echo "Log: $LOG_DIR/api.log"
        exit 0
      fi
      sleep 1
    done
    echo "API did not become ready. Recent log output:" >&2
    tail -60 "$LOG_DIR/api.log" >&2 || true
    exit 1
    ;;
  status)
    if curl -fsS "http://${HOST}:${PORT}/api/v1/health"; then
      echo
      echo "API is available at http://${HOST}:${PORT}"
    else
      echo "FiberLearn API is not responding at http://${HOST}:${PORT}"
      exit 1
    fi
    ;;
  stop)
    if [[ ! -f "$PID_FILE" ]]; then
      echo "No FiberLearn API PID file found."
      exit 0
    fi
    PID="$(cat "$PID_FILE")"
    if [[ "$PID" =~ ^[0-9]+$ ]] && kill -0 "$PID" 2>/dev/null; then
      CMD="$(ps -p "$PID" -o args= || true)"
      if [[ "$CMD" == *"uvicorn app.main:app"* ]]; then
        kill "$PID"
        rm -f "$PID_FILE"
        echo "FiberLearn API stopped."
      else
        echo "PID $PID no longer belongs to the expected FiberLearn API process; not killing it." >&2
        rm -f "$PID_FILE"
        exit 1
      fi
    else
      rm -f "$PID_FILE"
      echo "Removed stale PID file; API process was not running."
    fi
    ;;
  *)
    usage
    exit 2
    ;;
esac

#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
FRONTEND_DIR="$ROOT_DIR/demos/warehouse-simulator/frontend"
API_DIR="$ROOT_DIR/demos/warehouse-simulator/api"
PORT="${NEBULA_SHOWCASE_PORT:-8787}"
STATE_FILE="${NEBULA_SHOWCASE_STATE:-$API_DIR/state.example.json}"

command -v python3 >/dev/null || { echo "error: python3 is required" >&2; exit 1; }
command -v npm >/dev/null || { echo "error: npm is required" >&2; exit 1; }

VITE_VERSION="$(node -p "try { require(process.argv[1]).version } catch (_) { \"\" }" "$FRONTEND_DIR/node_modules/vite/package.json" 2>/dev/null || true)"
if [[ "$VITE_VERSION" != "6.1.0" || ! -x "$FRONTEND_DIR/node_modules/.bin/vite" ]]; then
  echo "[1/3] Installing or repairing frontend dependencies (Vite ${VITE_VERSION:-missing})"
  (cd "$FRONTEND_DIR" && npm ci --no-audit --no-fund)
else
  echo "[1/3] Frontend dependencies already installed (Vite $VITE_VERSION)"
fi

echo "[2/3] Building frontend"
(cd "$FRONTEND_DIR" && npm run build)

echo "[3/3] Starting NebulaShowcase"
echo "Open http://127.0.0.1:${PORT}"
exec python3 "$API_DIR/showcase_server.py" \
  --state "$STATE_FILE" \
  --frontend "$FRONTEND_DIR/dist" \
  --port "$PORT"

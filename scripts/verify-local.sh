#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
TEMP_DIR="$(mktemp -d)"
BACKEND_PID=""
FRONTEND_PID=""
cleanup() {
  if [[ -n "$FRONTEND_PID" ]]; then kill "$FRONTEND_PID" 2>/dev/null || true; fi
  if [[ -n "$BACKEND_PID" ]]; then kill "$BACKEND_PID" 2>/dev/null || true; fi
  echo "Verification logs: $TEMP_DIR"
}
trap cleanup EXIT
export STATUSLAB_WRITE_TOKEN="local-verification-token"
export SECRET_KEY_BASE="local-verification-secret-key-base-only"
export NEXT_DIST_DIR="${NEXT_DIST_DIR:-.next-verify}"
(
  cd "$ROOT/backend"
  export RAILS_ENV=production STATUSLAB_DATA_DIR="$TEMP_DIR/data"
  exec ruby bin/rails server -b 127.0.0.1 -p 43101
) > "$TEMP_DIR/rails.log" 2>&1 &
BACKEND_PID=$!
(
  cd "$ROOT/frontend"
  export RAILS_URL=http://127.0.0.1:43101
  exec node node_modules/next/dist/bin/next start -H 127.0.0.1 -p 43100
) > "$TEMP_DIR/next.log" 2>&1 &
FRONTEND_PID=$!
ready=0
for attempt in {1..60}; do
  if curl -fsS http://127.0.0.1:43100/api/config > /dev/null 2>&1; then ready=1; break; fi
  if ! kill -0 "$BACKEND_PID" 2>/dev/null || ! kill -0 "$FRONTEND_PID" 2>/dev/null; then break; fi
  sleep 1
done
if [[ "$ready" != 1 ]]; then
  cat "$TEMP_DIR/rails.log" "$TEMP_DIR/next.log"
  curl --max-time 3 -i http://127.0.0.1:43101/api/config || true
  curl --max-time 3 -i http://127.0.0.1:43100/api/config || true
  exit 1
fi
BASE_URL=http://127.0.0.1:43100 node "$ROOT/frontend/scripts/smoke.mjs" --run

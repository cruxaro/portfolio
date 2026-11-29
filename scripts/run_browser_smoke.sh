#!/usr/bin/env bash
# Start isolated loopback services for the existing browser suite.
set -euo pipefail
cd "$(dirname "$0")/.."

python=${PORTFOLIO_PYTHON:-backend/.venv/bin/python}
site_port=${PORTFOLIO_PORT:-3000}
api_port=${PORTFOLIO_API_PORT:-8001}
build=${PORTFOLIO_BUILD_DIR:-frontend/build}
log_dir=.cache/browser-smoke
mkdir -p "$log_dir"

export PORTFOLIO_URL="http://127.0.0.1:$site_port"
export PORTFOLIO_API="http://127.0.0.1:$api_port"
GITHUB_TOKEN= GITHUB_USERNAME=orivstelq CORS_ORIGINS="$PORTFOLIO_URL" \
  "$python" -m uvicorn backend.server:app --host 127.0.0.1 --port "$api_port" >"$log_dir/api.log" 2>&1 &
api_pid=$!
"$python" tests/serve_build.py --directory "$build" --port "$site_port" --api-port "$api_port" >"$log_dir/frontend.log" 2>&1 &
site_pid=$!

cleanup() {
  kill "$api_pid" "$site_pid" 2>/dev/null || true
  wait "$api_pid" "$site_pid" 2>/dev/null || true
}
trap cleanup EXIT

ready=false
for attempt in {1..30}; do
  if ! kill -0 "$api_pid" "$site_pid" 2>/dev/null; then
    break
  fi
  if curl --fail --silent --max-time 2 "$PORTFOLIO_API/api/" >/dev/null &&
     curl --fail --silent --max-time 2 "$PORTFOLIO_URL/" >/dev/null; then
    ready=true
    break
  fi
  sleep 1
done

if [[ "$ready" != true ]]; then
  cat "$log_dir/api.log" "$log_dir/frontend.log" >&2
  exit 1
fi

node tests/browser-smoke.cjs

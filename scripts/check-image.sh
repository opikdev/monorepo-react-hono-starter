#!/usr/bin/env bash
# Runs the built image with Compose, and checks that it serves both the web app and the API.
set -euo pipefail
cd "$(dirname "${BASH_SOURCE[0]}")/.."

export APP_PORT=${APP_PORT:-3900}
compose=(docker compose --project-name check-image)
base="http://127.0.0.1:$APP_PORT"
errors=0
trap '"${compose[@]}" down --volumes >/dev/null 2>&1' EXIT
"${compose[@]}" up --wait app >/dev/null 2>&1 || {
  "${compose[@]}" logs >&2
  exit 1
}

expect() {
  local path=$1 status=$2 text=$3 response
  response=$(curl --silent --show-error --include "$base$path" | tr -d '\r')
  if [[ $(head -n 1 <<<"$response") != *" $status"* ]] || ! grep -qiF -- "$text" <<<"$response"; then
    printf 'Expected %s to answer %s with "%s", but got:\n%s\n' "$path" "$status" "$text" "$(head -n 30 <<<"$response")" >&2
    errors=$((errors + 1))
  fi
}

expect / 200 '<div id="root">'
expect /notes 200 'Cache-Control: no-cache'
expect /readyz 200 '"ok"'
expect /api/v1/users/me 401 'urn:problem:unauthorized'
expect /api/openapi.json 200 '/api/v1/notes'

((errors == 0)) && echo 'Image check passed'
exit "$((errors > 0))"

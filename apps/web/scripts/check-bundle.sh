#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "${BASH_SOURCE[0]}")/.."

if [[ -e dist/mockServiceWorker.js ]] || grep -rlq --include='*.js' -e 'demo-password-123' -e 'msw' dist/assets; then
  echo 'dist/ contains test code. Import from test/ only in tests.' >&2
  exit 1
fi
if grep -rlq --include='*.js' -e 'DATABASE_URL' -e 'drizzle' dist/assets; then
  echo 'dist/assets contains server code. Import only types from @repo/api.' >&2
  exit 1
fi
echo 'Bundle has no test or server code'

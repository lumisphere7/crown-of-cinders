#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$(readlink -f "$0")")"
if ! command -v node >/dev/null 2>&1; then
  echo "Node.js 18+ is required to run Crown of Cinders."
  read -r -p "Press Enter to close..."
  exit 1
fi
if [[ ! -d "node_modules/express" ]]; then
  echo "Installing server dependency (first launch only)..."
  npm install --omit=dev
fi
echo "Starting Crown of Cinders at http://127.0.0.1:3000/"
if command -v xdg-open >/dev/null 2>&1 && [[ "${1:-}" != "--no-browser" ]]; then
  (sleep 1 && xdg-open "http://127.0.0.1:3000/" >/dev/null 2>&1) &
fi
exec node server.js

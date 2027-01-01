#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$(readlink -f "$0")")"
if ! command -v python3 >/dev/null 2>&1; then
  echo "Python 3 is required. On Arch Linux: sudo pacman -S python"
  read -r -p "Press Enter to close..."
  exit 1
fi
exec python3 server.py "$@"

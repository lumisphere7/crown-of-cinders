#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."

scripts=(game.js expansion.js v030.js v040.js v050.js v060.js v070.js v071.js v080.js v090.js v091.js v093.js v094.js v095.js server.js)
for file in "${scripts[@]}"; do
  node --check "$file"
done

python3 - <<'PY'
from pathlib import Path
import re

root = Path('.')
html = (root / 'index.html').read_text()
css = (root / 'styles.css').read_text()
scripts = ['game.js', 'expansion.js', 'v030.js', 'v040.js', 'v050.js', 'v060.js', 'v070.js', 'v071.js', 'v080.js', 'v090.js', 'v091.js', 'v093.js', 'v094.js', 'v095.js']

for src in re.findall(r"<script[^>]+src=['\"]([^'\"]+)", html):
    if not (root / src).is_file():
        raise SystemExit(f'Missing script referenced by index.html: {src}')

positions = [html.find(f'src="{name}"') for name in scripts]
if any(pos < 0 for pos in positions) or positions != sorted(positions):
    raise SystemExit('JavaScript extension load order is incorrect.')

all_scripts = '\n'.join((root / name).read_text() for name in scripts)
if 'crownOfCinders.local.v1' not in all_scripts:
    raise SystemExit('Expected existing save key not found.')
if 'COC_BALANCE' not in all_scripts:
    raise SystemExit('Shared COC_BALANCE scaling curves not found.')
if 'parsed.settings || {}' not in (root / 'game.js').read_text():
    raise SystemExit('Existing app settings are not preserved by the base save loader.')
if "COC_VERSION = '0.9.5'" not in (root / 'v095.js').read_text():
    raise SystemExit('Expected v0.9.5 version stamp not found in v095.js.')
if 'adminPanelMarkup' in all_scripts or 'ensureV060AdminTools' in all_scripts:
    raise SystemExit('Dead developer panel code still remains in active scripts.')

for map_file in ['assets/map-gloam.png', 'assets/map-veyreth.png', 'assets/favicon.svg']:
    if not (root / map_file).is_file():
        raise SystemExit(f'Missing required asset: {map_file}')

for selector in ['body[data-theme="abyss"]', 'body[data-theme="witchlight"]', 'body[data-theme="royal"]', 'body[data-theme="sepia"]']:
    if selector not in css:
        raise SystemExit(f'Missing theme: {selector}')

print('Crown of Cinders v0.9.5 release checks passed.')
PY

#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."

scripts=(game.js expansion.js v030.js v040.js v050.js v060.js v070.js)
for file in "${scripts[@]}"; do
  node --check "$file"
done
python3 -m py_compile server.py

python3 - <<'PY'
from pathlib import Path
import re, json, hashlib, subprocess, sys, urllib.request, threading
from http.server import ThreadingHTTPServer
root=Path('.')
html=(root/'index.html').read_text()
css=(root/'styles.css').read_text()
server=(root/'server.py').read_text()

scripts=['game.js','expansion.js','v030.js','v040.js','v050.js','v060.js','v070.js']
for src in re.findall(r"<script[^>]+src=['\"]([^'\"]+)", html):
    if not (root/src).is_file():
        raise SystemExit(f'Missing script referenced by index.html: {src}')
positions=[html.find(f'src="{name}"') for name in scripts]
if any(pos < 0 for pos in positions) or positions != sorted(positions):
    raise SystemExit('JavaScript extension load order is incorrect.')

all_scripts='\\n'.join((root/name).read_text() for name in scripts)
if 'crownOfCinders.local.v1' not in all_scripts:
    raise SystemExit('Expected existing save key not found.')
if 'parsed.settings || {}' not in (root/'game.js').read_text():
    raise SystemExit('Existing app settings are not preserved by the base save loader.')

if len(list((root/'assets/sprites').glob('*.png'))) < 16:
    raise SystemExit('Original sprite set is incomplete.')
equipment=list((root/'assets/equipment-icons').glob('*.png'))
if len(equipment) < 16:
    raise SystemExit('The v0.7 equipment icon set is incomplete.')

for retired in ['manifest.webmanifest','service-worker.js','launch-mobile.sh','MOBILE PLAY GUIDE.md']:
    if (root/retired).exists():
        raise SystemExit(f'Retired mobile/PWA file still exists: {retired}')
if '<div class="mobile-nav"' in html or 'manifest.webmanifest' in html:
    raise SystemExit('Mobile navigation or PWA manifest link remains in index.html.')
if '--mobile' in server or '0.0.0.0' in server:
    raise SystemExit('The local server still has LAN/mobile binding support.')

for selector in ['body[data-theme="abyss"]','body[data-theme="witchlight"]','body[data-theme="royal"]','body[data-theme="sepia"]']:
    if selector not in css:
        raise SystemExit(f'Missing additional theme: {selector}')

v040=(root/'v040.js').read_text()
expected=hashlib.sha256(b'lumi').hexdigest()
if expected not in v040:
    raise SystemExit('Chronicler access code hash is not set to the requested value.')

# Exercise the actual local handler on an ephemeral loopback port.
sys.path.insert(0,str(root.resolve()))
import server as coc_server
httpd=ThreadingHTTPServer(('127.0.0.1',0),coc_server.Handler)
thread=threading.Thread(target=httpd.serve_forever,daemon=True)
thread.start()
try:
    url=f'http://127.0.0.1:{httpd.server_address[1]}/'
    with urllib.request.urlopen(url,timeout=5) as response:
        body=response.read().decode('utf-8')
        if response.status != 200 or 'Crown of Cinders' not in body:
            raise SystemExit('Local server did not return the app shell.')
finally:
    httpd.shutdown()
    httpd.server_close()

print('Crown of Cinders v0.7.0 desktop release checks passed.')
PY

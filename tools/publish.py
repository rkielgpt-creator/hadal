#!/usr/bin/env python3
"""Copy a verified staging site to this checkout. Does not commit, push or delete old builds."""
import hashlib
import json
from pathlib import Path
import re
import shutil
import subprocess
import sys
import tempfile

root = Path(__file__).resolve().parents[1]
site = root / 'site'
old = json.loads((root / 'version.json').read_bytes())
release = json.loads((site / 'version.json').read_bytes())
version = release['hash']
if not re.fullmatch('[a-f0-9]{10}', version):
    sys.exit('Bad release directory')
if old['hash'] != version and release['build'] <= old['build']:
    sys.exit('Build did not increase. Copy version.json into site before running tools/pwa.py.')
folder = Path('v') / version
with tempfile.TemporaryDirectory() as temp:
    subprocess.run([sys.executable, root / 'platform/game.py', site, '--output', Path(temp) / 'game'], check=True)
if (site / 'index.html').read_bytes() != (site / folder / 'page.html').read_bytes():
    sys.exit('Web entry page differs from the verified release')
data = (site / 'Hadal.html').read_bytes()
if [len(data), hashlib.sha256(data).hexdigest()] != release['whole'][:2]:
    sys.exit('The offline edition differs from the advertised download')
# On Pages, concatenate literal fragments. Never interpret game code as Liquid.
# The local static-site edition remains a plain standalone HTML file in site/.
text = data.decode('utf8')
if '{% endraw' in text:
    sys.exit('The offline page contains a Liquid delimiter')
parts = root / '_includes' / 'offline'
parts.mkdir(parents=True, exist_ok=True)
refs = ['---\nlayout: null\n---\n']
size = 8_000_000
for i in range(0, len(text), size):
    name = f'part{i // size:02d}.txt'
    (parts / name).write_bytes(('{% raw %}' + text[i:i+size] + '{% endraw %}').encode())
    refs.append('{% include offline/' + name + ' %}')
(root / 'Hadal.html').write_bytes(''.join(refs).encode())
shutil.copytree(site / folder, root / folder, dirs_exist_ok=True)
for path in ('index.html', 'sw.js', 'manifest.webmanifest', 'privacy.html', 'version.json'):
    shutil.copyfile(site / path, root / path)
print('Ready for Pages', version)

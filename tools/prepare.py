#!/usr/bin/env python3
"""Recover baked assets from the checked-in release, without replacing local work."""
import base64
from hashlib import sha256
import json
from pathlib import Path
import re
import subprocess
import zlib

root = Path(__file__).resolve().parents[1]
v = json.loads((root / 'version.json').read_bytes())
if not re.fullmatch('[a-f0-9]{10}', v['hash']):
    raise ValueError('Invalid version directory')
release = root / 'v' / v['hash']
listing = (release / 'files.json').read_bytes()
if sha256(listing).hexdigest() != v['list']:
    raise ValueError('Damaged release index')
build = root / 'build'
build.mkdir(exist_ok=True)


def put(path, data):
    path.parent.mkdir(parents=True, exist_ok=True)
    if not path.exists():
        path.write_bytes(data)
    elif path.read_bytes() != data:
        print('Kept local', path.relative_to(root))


for path, (length, digest, _) in json.loads(listing)['files'].items():
    if not re.fullmatch(r'(data|audio|voice)/[A-Za-z0-9_.-]+', path):
        continue
    kind, name = path.split('/')
    data = (release / path).read_bytes()
    if len(data) != length or sha256(data).hexdigest() != digest:
        raise ValueError('Damaged asset ' + path)
    if kind == 'data':
        pack = json.loads(data)
        raw = base64.b64decode(''.join(pack['z']), validate=True)
        if 'size' in pack:
            raw = zlib.decompress(raw, -15)
            if len(raw) != pack['size']:
                raise ValueError('Bad pack size ' + name)
        put(build / name, json.dumps(pack['meta'], separators=(',', ':')).encode())
        put(build / (Path(name).stem + '.bin'), raw)
    else:
        put(build / ('snd' if kind == 'audio' else 'voice') / 'ship' / name, data)
put(build / 'icon180.png', (root / 'icons/icon180.png').read_bytes())
# models that are written as code (docs/BAKER.md)
subprocess.run(['node', str(root / 'tools/baker/bake.mjs')], check=True)
# sounds that are written as code (docs/SOUND.md): they join the ones recovered above
sound = root / 'assets/sound'
new = json.loads((sound / 'index.json').read_bytes())
index = json.loads((build / 'snd/ship/index.json').read_bytes())
for pack in list(index['packs']):
    if pack.startswith('more_') and pack not in new['packs']:
        del index['packs'][pack]
for kind in ('packs', 'cells'):
    index[kind].update(new[kind])
    for piece in new[kind].values():
        (build / 'snd/ship' / piece['f']).write_bytes((sound / piece['f']).read_bytes())
(build / 'snd/ship/index.json').write_text(json.dumps(index, separators=(',', ':')))
print('Assets ready for', v['version'], v['hash'])

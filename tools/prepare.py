#!/usr/bin/env python3
"""Recover baked assets from the checked-in release, without replacing local work."""
import base64
from hashlib import sha256
import json
from pathlib import Path
import re
import subprocess
import zlib

from mend import mend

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


published = {}


# A pack as it was published: (table of contents, bytes), with its pictures back among its bytes. Up to 0.7 it was a text, <pack>.json, with the bytes
# as base64 in it; since then <pack>.bin is a line of text and the bytes themselves, and each picture a file of its own (tools/build.py)
def unpack(name, packed):
    data = packed[name]
    if name.endswith('.json'):
        pack = json.loads(data)
        raw = base64.b64decode(''.join(pack['z']), validate=True)
    else:
        head, _, raw = data.partition(b'\n')
        pack = json.loads(head)
    if 'size' in pack:
        raw = zlib.decompress(raw, -15)
        if len(raw) != pack['size']:
            raise ValueError('Bad pack size ' + name)
    for k, m in pack['meta'].items():
        picture = packed.get(f'{Path(name).stem}.{k}.bin')
        if picture:
            m['jpg'] = [[len(raw) + o, n] for o, n in m['jpg']]
            raw += picture
    return pack['meta'], raw


# A model written as code takes the place of a published one with the same name: the old one leaves its pack. Its bytes turn to zeros, which pack
# down to nothing, and everything after them stays where it was
def give_way():
    models = {f.stem for f in (root / 'tools/baker/models').glob('[!_]*.mjs')}
    made = {n for f in models for n in json.loads((build / (f + '.json')).read_bytes())}
    for name, (meta, raw) in published.items():
        if name in models:
            continue  # it is the new one already
        old, bin = build / (name + '.json'), build / (name + '.bin')
        if any(meta.get(k) != v for k, v in json.loads(old.read_bytes()).items()):
            print('Kept local', old.relative_to(root))
            continue
        keep, raw = {k: v for k, v in meta.items() if k not in made}, bytearray(raw)
        for k in set(meta) - set(keep):
            raw[meta[k]['off'] : meta[k]['off'] + meta[k]['len']] = bytes(meta[k]['len'])
        text = json.dumps(keep, separators=(',', ':')).encode()
        if old.read_bytes() != text or bin.read_bytes() != raw:
            old.write_bytes(text)
            bin.write_bytes(raw)
            print(name, 'gives way:', ' '.join(sorted(set(meta) - set(keep))) or 'nothing')


packed, whole = {}, json.loads(listing)
for path, (length, digest, _) in {**whole['files'], **whole.get('rich', {})}.items():
    if not re.fullmatch(r'(data|audio|voice)/[A-Za-z0-9_.-]+', path):
        continue
    kind, name = path.split('/')
    data = (release / path).read_bytes()
    if len(data) != length or sha256(data).hexdigest() != digest:
        raise ValueError('Damaged asset ' + path)
    if kind == 'data':
        packed[name] = data
    else:
        put(build / ('snd' if kind == 'audio' else 'voice') / 'ship' / name, data)
for name in packed:
    stem = Path(name).stem
    if '.' in stem:
        continue  # a picture: it comes with its pack
    meta, raw = unpack(name, packed)
    raw = mend(stem, meta, raw)
    published[stem] = meta, raw
    if not (build / (stem + '.json')).exists() or not (build / (stem + '.bin')).exists():
        put(build / (stem + '.json'), json.dumps(meta, separators=(',', ':')).encode())
        put(build / (stem + '.bin'), raw)
put(build / 'icon180.png', (root / 'icons/icon180.png').read_bytes())
# models that are written as code (docs/BAKER.md)
subprocess.run(['node', str(root / 'tools/baker/bake.mjs')], check=True)
give_way()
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
for pack, q in new['packs'].items():
    if not pack.startswith('more_'):
        continue  # a pack that 0.7 did not have: there is nothing older in it
    for name in q.get('anew', []):
        old = index['packs'].get(pack.replace('more_', '', 1), {'at': {}})['at']
        for take in [n for n in old if n.rstrip('0123456789') == name]:
            del old[take]
(build / 'snd/ship/index.json').write_text(json.dumps(index, separators=(',', ':')))
print('Assets ready for', v['version'], v['hash'])

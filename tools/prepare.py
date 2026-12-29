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


# The lighter versions for phones and for the distance (assets/thin.*, tools/baker/thin.mjs) ride at the end of the pack whose meshes they belong to, under '~thin'.
# They are taken off before anything here looks at a pack and put back at the very end
def bare(path):
    meta = json.loads(path.read_bytes())
    if '~thin' in meta:
        at = meta.pop('~thin')['at']
        raw = path.with_suffix('.bin').read_bytes()
        path.write_text(json.dumps(meta, separators=(',', ':')))
        path.with_suffix('.bin').write_bytes(raw[:at])


def thin():
    lists = json.loads((root / 'assets/thin.json').read_bytes())
    raw = zlib.decompress((root / 'assets/thin.bin').read_bytes(), -15)
    stale = []
    for path in build.glob('*.json'):
        meta = json.loads(path.read_bytes())
        if not isinstance(meta, dict):
            continue
        mine, more, at = {}, [], path.with_suffix('.bin').stat().st_size if path.with_suffix('.bin').exists() else 0
        for name, m in meta.items():
            t = lists.get(name)
            # made for another version of this mesh: it does without until thin.mjs has run again
            if not t or not isinstance(m, dict) or m.get('v') != t['v'] or m.get('i') != t['i'] or m.get('i2', 0) != t['i2']:
                continue
            mine[name] = {k: v for k, v in t.items() if k not in ('v', 'i', 'i2')}
            for k in 'bcfg':
                if k in t:
                    more.append(raw[t[k][0] : t[k][0] + 3 * t[k][1]])
                    mine[name][k] = [at + sum(map(len, more[:-1])), t[k][1]]
        if path.stem.startswith(('env', 'clm_', 'foe_', 'hero', 'brk_', 'abbess', 'common')) and any(
            isinstance(m, dict) and m.get('len') and m.get('i', 0) > 1500 and name not in mine and name not in lists.get('~plain', []) and name != 'terrain' for name, m in meta.items()
        ):
            stale.append(path.stem)
        if mine:
            meta['~thin'] = {'at': at, 'of': mine}
            with open(path.with_suffix('.bin'), 'ab') as f:
                f.write(b''.join(more))
            path.write_text(json.dumps(meta, separators=(',', ':')))
    if stale:
        print('No light versions yet (they are drawn whole):', ' '.join(sorted(stale)), '· node tools/baker/thin.mjs those, then --join')


for path in build.glob('*.json'):
    if path.with_suffix('.bin').exists():
        bare(path)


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
    if '~thin' in pack['meta']:
        raw = raw[: pack['meta'].pop('~thin')['at']]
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
    if '.' in stem or stem.startswith('l-'):
        continue  # a picture, which comes with its pack, or the pack once more as phones get it (tools/light.mjs)
    meta, raw = unpack(name, packed)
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
    if pack.startswith('rest_') or pack.startswith('more_') and pack not in new['packs']:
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
# What has been pressed into Opus since (tools/opus/press.py) takes the place of the MP3s it was made from. Loudness and the like are said by the list of today
opus = root / 'assets/opus'
if (opus / 'index.json').exists():
    pressed, plain = json.loads((opus / 'index.json').read_bytes()), []
    for kind in ('packs', 'cells'):
        for name, q in index[kind].items():
            file = build / 'snd/ship' / q['f']
            of, p = q.get('of') or sha256(file.read_bytes()).hexdigest()[:16], pressed[kind].get(name)
            if not p or p['of'] != of or any(n not in p['at'] for n in q.get('at', {})):
                if not q.get('of'):
                    plain.append(name)
                continue
            file.unlink()
            put(build / 'snd/ship' / p['f'], (opus / p['f']).read_bytes())
            q.update(f=p['f'], of=of)
            for n, a in q.get('at', {}).items():
                a[:2] = p['at'][n][:2]
    if plain:
        print('Sounds that travel as MP3:', ' '.join(plain), '- far -a "ffmpeg libopus-dev" -g assets/opus python3 tools/opus/press.py')
(build / 'snd/ship/index.json').write_text(json.dumps(index, separators=(',', ':')))
# what the list does not name any more (an MP3 of the last release whose Opus lies here) would travel for nothing
named = {q['f'] for kind in ('packs', 'cells') for q in index[kind].values()} | {'index.json'}
for file in (build / 'snd/ship').iterdir():
    if file.name not in named:
        file.unlink()
thin()
subprocess.run(['node', str(root / 'tools/climes.mjs')], check=True)
print('Assets ready for', v['version'], v['hash'])

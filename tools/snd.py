#!/usr/bin/env python3
"""Packs baked sounds for the game: build/snd/wav/*.wav + .json  ->  build/snd/ship/{index.json, PACK.bin, CELL.mp3}
Short sounds go into packs, long pieces (len > 0 and pack 'cell') stay on their own. Only what changed is encoded again."""
import json, os, subprocess, sys, hashlib
from concurrent.futures import ThreadPoolExecutor
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))) + '/build/snd'; W, M, S = R + '/wav', R + '/mp3', R + '/ship'
for d in (M, S): os.makedirs(d, exist_ok=True)
rows = [json.load(open(f'{W}/{f}')) for f in sorted(os.listdir(W)) if f.endswith('.json') and not f.startswith('t_')]
rows = [r for r in rows if os.path.exists(f"{W}/{r['name']}.wav")]
# what no program makes any more is left out, and its files go
import glob, re
known = {l.strip() for f in glob.glob(os.path.dirname(R) + '/obj/audio_*.names') for l in open(f)}
progs = {os.path.basename(f)[:-4] for f in glob.glob(os.path.dirname(R) + '/../baker/audio_*.cpp')} | {os.path.basename(f)[:-4] for f in glob.glob(os.path.dirname(os.path.dirname(os.path.abspath(__file__))) + '/baker/audio_*.cpp')}
if any(not os.path.exists(f'{os.path.dirname(R)}/obj/{p}.names') for p in progs - {'audio_try'}): known = set()  # only once every program has said what it makes
def alive(r): return not known or r.get('by') in known or (not r.get('by') and (r['name'] in known or re.sub(r'\d+$', '', r['name']) in known))
for r in [r for r in rows if not alive(r)]:
    print('gone:', r['name'])
    for f in (f"{W}/{r['name']}.wav", f"{W}/{r['name']}.json", f"{M}/{r['name']}.mp3", f"{M}/{r['name']}.mp3.how"):
        if os.path.exists(f): os.remove(f)
rows = [r for r in rows if alive(r)]
def rate(r): return r['sr'] or (32000 if r['pack'] == 'core' or r['pack'].startswith('kit_') or r['ch'] == 2 else 24000)
def enc(r):
    n = r['name']; src, dst = f'{W}/{n}.wav', f'{M}/{n}.mp3'; sr = rate(r)
    q = ['-b:a', f"{r['br']}k"] if r['br'] else ['-q:a', '6' if r['pack'] == 'core' or r['pack'].startswith('kit_') else '7']
    if r['ch'] == 2: q += ['-joint_stereo', '1']
    key = ' '.join(q) + str(sr); st = dst + '.how'
    if os.path.exists(dst) and os.path.getmtime(dst) >= os.path.getmtime(src) and os.path.exists(st) and open(st).read() == key: return 0
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', src, '-map_metadata', '-1', '-id3v2_version', '0', '-write_xing', '1', '-ar', str(sr), '-codec:a', 'libmp3lame', '-compression_level', '1', *q, dst], check=True); open(st, 'w').write(key); return 1
with ThreadPoolExecutor(2) as ex: done = sum(ex.map(enc, rows))
packs, cells, size = {}, {}, {}
for r in rows:
    b = open(f"{M}/{r['name']}.mp3", 'rb').read(); sr = rate(r)
    if r['pack'] == 'cell':
        f = r['name'] + '.mp3'; p = f'{S}/{f}'
        if not os.path.exists(p) or open(p, 'rb').read() != b: open(p, 'wb').write(b)
        cells[r['name']] = {k: v for k, v in dict(f=f, n=r['n'], sr=sr, vol=round(r['vol'], 4), len=round(r['len'], 6), pre=r['pre'], bpm=r['bpm'], beats=r['beats'], rate=0 if r['name'].startswith('ir_') else sr if sr < 44100 else 0).items()}; size.setdefault(r['name'].split('_')[0], 0); size[r['name'].split('_')[0]] += len(b); size['~cells'] = size.get('~cells', 0) + len(b)
    else:
        k = packs.setdefault(r['pack'], {'f': r['pack'] + '.bin', 'at': {}, 'b': b''}); long = r['n'] > 44100 * 1.6
        k['at'][r['name']] = [len(k['b']), len(b), round(r['vol'], 4), r['lufs'], r['n'], sr, sr, round(r['len'], 5)]; k['b'] += b
for n, k in packs.items():
    b = k.pop('b'); size['pack ' + n] = len(b); p = f"{S}/{k['f']}"
    if not os.path.exists(p) or open(p, 'rb').read() != b: open(p, 'wb').write(b)
ix = json.dumps({'packs': packs, 'cells': cells}, separators=(',', ':')); open(S + '/index.json.new', 'w').write(ix); os.replace(S + '/index.json.new', S + '/index.json')
want = {'index.json'} | {k['f'] for k in packs.values()} | {c['f'] for c in cells.values()}
for f in os.listdir(S):
    if f not in want: os.remove(f'{S}/{f}')
tot = sum(os.path.getsize(f'{S}/{f}') for f in os.listdir(S))
print(f'encoded {done}, {len(rows)} sounds, total {tot/1e6:.2f} MB of 14'); print('  '.join(f'{k} {v//1000}k' for k, v in sorted(size.items(), key=lambda x: -x[1])))

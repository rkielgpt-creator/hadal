#!/usr/bin/env python3
"""Sounds as they travel: Opus, half the bytes of the MP3s that tools/sound/bake.mjs writes and the old releases had.

  far -t 30 -a "ffmpeg libopus-dev" -g assets/opus "python3 tools/opus/press.py [--all]"

Takes everything that python3 tools/prepare.py has laid into build/snd/ship and writes assets/opus/: a file for every pack and piece of music, and index.json. `of` in it says of which
MP3s each was made. What has not changed since is left as it is; what has no fitting one travels as MP3 until this has been run (tools/prepare.py lays the pressed ones over the others).
How many bits a take gets goes by what it is (LOT); nothing above what its own rate can hold is kept."""
import hashlib, json, os, re, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
SHIP, OUT = ROOT / 'build/snd/ship', ROOT / 'assets/opus'
# thousands of bits a second for one ear: the first that fits a pack's name and what the take is
LOT = [(r'amb_|in_', 'loop', 25), (r'amb_', '', 28), (r'moments|forks', '', 30), (r'', 'loop', 28), (r'', 'long', 32), (r'', '', 36)]

MOST = 0.62


def bits(pack, a):
    long = 'loop' if len(a) > 7 and a[7] else 'long' if a[4] > 2.5 * 44100 else ''
    for name, kind, k in LOT:
        if re.search(name, pack) and (not kind or kind == long):
            break
    keep = a[5] or 48000
    return round(1000 * k * (0.62 if keep <= 16000 else 0.8 if keep <= 24000 else 1)), min(20000, keep // 2)


def main():
    index = json.loads((SHIP / 'index.json').read_bytes())
    OUT.mkdir(parents=True, exist_ok=True)
    was = json.loads((OUT / 'index.json').read_bytes()) if (OUT / 'index.json').exists() and '--all' not in sys.argv else {'packs': {}, 'cells': {}}
    new = {'packs': {}, 'cells': {}}
    with tempfile.TemporaryDirectory() as tmp, ThreadPoolExecutor(os.cpu_count()) as hands:
        tool = tmp + '/encode'
        subprocess.run(['cc', '-O2', str(ROOT / 'tools/opus/encode.c'), '-lopus', '-lm', '-o', tool], check=True)

        def ears(mp3):
            r = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'stream=channels', '-of', 'csv=p=0', '-'], input=mp3, capture_output=True, check=True)
            return min(2, int(r.stdout.split()[0]))

        def lay(mp3, n, sr, coded, b, top):
            want = round(n * 48000 / sr)
            e = ears(mp3)
            p = subprocess.run(['ffmpeg', '-v', 'error', '-i', '-', '-f', 'f32le', '-ac', str(e), '-ar', '48000', '-'], input=mp3, capture_output=True, check=True).stdout
            have = len(p) // (4 * e)
            if have - want > 0.018 * 48000:  # an MP3 without its true length begins with what the coder put before it (Snd.lead)
                p = p[min(have - want, round(1105 * 48000 / coded)) * 4 * e :]
            p = p[: want * 4 * e].ljust(want * 4 * e, b'\0')
            # never more than MOST of what the MP3 took: where that one got along with little, there is little to say, and at that share Opus still says more of it
            rate = max(min(b * (1.45 if e > 1 else 1), MOST * len(mp3) * 8 * 48000 / want), 11000 * (1.3 if e > 1 else 1))
            return subprocess.run([tool, str(e), str(round(rate)), str(top)], input=p, capture_output=True, check=True).stdout

        def pack(name, q):
            raw = (SHIP / q['f']).read_bytes()
            of = hashlib.sha256(raw).hexdigest()[:16]
            if raw[:1] == b'O' or q.get('of'):
                return name, q, None  # it is one already
            old = was['packs'].get(name)
            if old and old.get('of') == of and (OUT / old['f']).exists():
                return name, {**old, 'at': {n: [*old['at'][n][:2], *a[2:]] for n, a in q['at'].items()}}, None
            at, body = {}, b''
            for n, a in q['at'].items():
                b, top = bits(name, a)
                t = lay(raw[a[0] : a[0] + a[1]], a[4], 44100, a[6] or 44100, b, top)
                at[n] = [len(body), len(t), *a[2:]]
                body += t
            return name, {**q, 'f': name + '.bin', 'of': of, 'at': at}, body

        def cell(name, m):
            raw = (SHIP / m['f']).read_bytes()
            of = hashlib.sha256(raw).hexdigest()[:16]
            if m.get('of'):
                return name, m, None
            old = was['cells'].get(name)
            if old and old.get('of') == of and (OUT / old['f']).exists():
                return name, {**m, 'f': old['f'], 'of': of}, None
            hall = name.startswith('ir_')
            t = lay(raw, m['n'], 44100, m['sr'], 40000 if hall else 33000, 16000) # (n counts at 44100, whatever its own rate is)
            return name, {**m, 'f': name + '.opus', 'of': of}, t

        jobs = [('packs', hands.submit(pack, n, q)) for n, q in index['packs'].items()] + [('cells', hands.submit(cell, n, m)) for n, m in index['cells'].items()]
        for kind, j in jobs:
            name, q, body = j.result()
            new[kind][name] = q
            if body is not None:
                (OUT / q['f']).write_bytes(body)
                print(f"{kind[:-1]} {name}: {(SHIP / index[kind][name]['f']).stat().st_size / 1e6:.2f} MB → {len(body) / 1e6:.2f}")
    keep = {q['f'] for k in new.values() for q in k.values()} | {'index.json'}
    for f in OUT.iterdir():
        if f.name not in keep:
            f.unlink()
    (OUT / 'index.json').write_text(json.dumps(new, separators=(',', ':')))
    print(f'all of it {sum(f.stat().st_size for f in OUT.iterdir()) / 1e6:.1f} MB, before {sum((SHIP / q["f"]).stat().st_size for k in index.values() for q in k.values()) / 1e6:.1f}')


if __name__ == '__main__':
    main()

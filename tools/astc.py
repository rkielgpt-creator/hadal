#!/usr/bin/env python3
"""The painted skins as a phone's card can hold them: a quarter of the memory, and nothing left to unfold when a creature arrives.

  far -t 20 -a "astcenc python3-opencv python3-numpy" -g assets/skins "python3 tools/astc.py [name…]"

Takes the pictures out of build/<pack>.json + .bin, where the bakers have painted them (tools/baker/atlas.mjs), and writes assets/skins/<name>.bin for each that has
changed since: one line of text, { size, block, of, levels }, and then its levels from the largest to the smallest, each with both layers (src/core/picture.js) one
after the other. Half as wide as it was painted, for that is what every level but the rich one shows. `of` says which painting it was made from: tools/build.py sends
none that was made from another, and the phone then shows the JPEGs, as every device does that knows no ASTC.

  … python3 tools/astc.py materials        the pictures of all materials, which the card paints itself at the start (src/core/textures.js): read back from it (tools/mats.mjs) and
pressed in the same way into assets/skins/materials.bin. Of another textures.js than this one tools/build.py sends none, and the phone keeps what it has painted"""
import hashlib, json, os, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SKINS = ROOT / 'assets/skins'
# how many points by how many share sixteen bytes: 4 is eight bits a point, 5 five, 6 three and a half. What stands before the eye all the time gets more
BLOCK = {'heroMap': 5, 'materials': 5}
MOST = 6


def print_of(raw, jpg):
    return hashlib.sha1(b''.join(raw[o : o + n] for o, n in jpg)).hexdigest()[:16]


def main():
    import cv2
    import numpy as np

    if sys.argv[1:] == ['materials']:
        return materials(cv2, np)

    def down(a, w, h):
        return cv2.resize(a, (w, h), interpolation=cv2.INTER_AREA)

    def press(png, tmp, k):
        out = tmp + '.astc'
        subprocess.run(['astcenc', '-cl', png, out, f'{k}x{k}', '-thorough', '-j', '1'], check=True, capture_output=True)
        return Path(out).read_bytes()[16:]

    want = sys.argv[1:]
    SKINS.mkdir(parents=True, exist_ok=True)
    for path in sorted((ROOT / 'build').glob('*.json')):
        meta = json.loads(path.read_bytes())
        if not isinstance(meta, dict):
            continue
        for name, m in meta.items():
            if not isinstance(m, dict) or 'jpg' not in m or name.endswith('.half') or (want and name not in want):
                continue
            raw, out = path.with_suffix('.bin').read_bytes(), SKINS / (name + '.bin')
            of = print_of(raw, m['jpg'])
            block = BLOCK.get(name, MOST)
            if out.exists() and not want:
                was = json.loads(out.read_bytes().partition(b'\n')[0])
                if was.get('of') == of and was.get('block') == block:
                    continue
            relief, colour, matter = [cv2.imdecode(np.frombuffer(raw[o : o + n], np.uint8), cv2.IMREAD_UNCHANGED).astype(np.float32) for o, n in m['jpg']]
            n = m['size'] // 2
            wide = matter.shape[1] // 2
            a = np.dstack([down(relief, n, n), down(matter[:, :wide], n, n)])  # blue first, as OpenCV has it
            b = np.dstack([down(colour, n, n), down(matter[:, wide:], n, n)])
            with tempfile.TemporaryDirectory() as tmp, ThreadPoolExecutor(os.cpu_count()) as hands:
                jobs, k = [], n
                while True:
                    for i, x in enumerate((a, b)):
                        png = f'{tmp}/{k}_{i}.png'
                        cv2.imwrite(png, np.clip(np.round(down(x, k, k) if k < n else x), 0, 255).astype(np.uint8))
                        jobs.append((k, hands.submit(press, png, png, block)))
                    if k == 1:
                        break
                    k //= 2
                levels, body = [], b''
                for k, j in jobs:
                    piece = j.result()
                    body += piece
                    if levels and levels[-1][0] == k:
                        levels[-1][1] += len(piece)
                    else:
                        levels.append([k, len(piece)])
            head = json.dumps({'size': n, 'block': block, 'of': of, 'levels': [x[1] for x in levels]}, separators=(',', ':'))
            out.write_bytes(head.encode() + b'\n' + body)
            print(f'{name}: {n} wide, {len(body) / 1e6:.2f} MB')


def materials(cv2, np):
    block = BLOCK['materials']
    with tempfile.TemporaryDirectory() as tmp, ThreadPoolExecutor(os.cpu_count()) as hands:
        subprocess.run(['node', str(ROOT / 'tools/mats.mjs'), tmp], check=True)
        o = json.loads((Path(tmp) / 'names.json').read_bytes())
        raw = [np.fromfile(f, np.uint8) for f in sorted(Path(tmp).glob('*.raw'))]

        def press(l, i):
            n, at = o['size'], 0
            for _ in range(l):
                at += n * n * 4
                n = max(1, n >> 1)
            f = f'{tmp}/{l}_{i}'
            cv2.imwrite(f + '.png', raw[i][at : at + n * n * 4].reshape(n, n, 4)[..., [2, 1, 0, 3]])
            subprocess.run(['astcenc', '-cl', f + '.png', f + '.astc', f'{block}x{block}', '-thorough', '-j', '1'], check=True, capture_output=True)
            return Path(f + '.astc').read_bytes()[16:]

        jobs = [[hands.submit(press, l, i) for i in range(len(raw))] for l in range(o['size'].bit_length())]
        levels = [b''.join(j.result() for j in l) for l in jobs]
    of = hashlib.sha1((ROOT / 'src/core/textures.js').read_bytes()).hexdigest()[:16]
    head = json.dumps({'size': o['size'], 'block': block, 'of': of, 'layers': o['names'], 'levels': [len(l) for l in levels]}, separators=(',', ':'))
    (SKINS / 'materials.bin').write_bytes(head.encode() + b'\n' + b''.join(levels))
    print(f'materials: {len(raw)} layers, {sum(map(len, levels)) / 1e6:.2f} MB')


if __name__ == '__main__':
    main()

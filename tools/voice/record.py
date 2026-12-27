#!/usr/bin/env python3
"""Records the script.

python3 tools/voice/record.py                  every line whose words have changed since it was recorded, or that never was
python3 tools/voice/record.py isa.teach. …     the lines whose names begin so, whether they need it or not
    --pack line                                only those that travel in this pack (`pack` in cast.py): `--pack shoal parish kelp vents line` is all one can hear today
    --takes 6                                  how many of its readings are spoken before the clearest is kept (4)
    --jobs 2                                   how many are recorded at once (one for each processor)
    --listen out.mp3                           afterwards, put the lines one after another in a file, to listen to
    --check                                    only say what is missing, in the recordings and in directions.txt

Each line becomes a small mp3 in assets/voice/, and assets/voice/index.json remembers which words it says. Then run
python3 tools/prepare.py, which packs them for the game. docs/VOICE.md has the rest.
"""

import argparse
import json
import multiprocessing
import os
import subprocess
import tempfile
import time
from pathlib import Path

import cast

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / 'assets/voice'
FIRST = ('shoal', 'line', 'parish', 'kelp', 'vents')  # packs in the order they are heard


def stamp(text):
    """The words of a line in eight letters. Voice.stamp in src/audio/voice.js makes the same from the script, and keeps quiet when they differ."""
    h = 0x811C9DC5
    for c in text:
        h = ((h ^ ord(c)) * 0x01000193) & 0xFFFFFFFF
    return f'{h:08x}'


def script():
    """Every line that somebody has a voice for, as the game itself has it."""
    with tempfile.TemporaryFile('w+') as f:  # a pipe would lose what comes after its first 64 KB
        subprocess.run(['node', 'tools/dry.mjs', 'tools/voice/script.js', '--seed', '1'], cwd=ROOT, stdout=f, check=True)
        f.seek(0)
        lines = json.loads(next(row for row in f if row.startswith('SCRIPT '))[7:])
    return {x['id']: {**x, 'says': stamp(x['raw'])} for x in lines if x['who'] in cast.CAST}


def keep(index):
    rows = (f'"{k}":{json.dumps(index[k], separators=(",", ":"))}' for k in sorted(index))
    (OUT / 'index.json').write_text('{\n' + ',\n'.join(rows) + '\n}\n')


def join(files, out):
    """One after another, with a breath between them."""
    rest = ''.join(f'[{i}]apad=pad_dur=0.9[p{i}];' for i in range(len(files)))
    chain = f'{rest}{"".join(f"[p{i}]" for i in range(len(files)))}concat=n={len(files)}:v=0:a=1'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', *(y for f in files for y in ('-i', f)), '-filter_complex', chain, out], check=True)


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument('names', nargs='*')
    p.add_argument('--pack', nargs='+')
    p.add_argument('--takes', type=int, default=4)
    p.add_argument('--jobs', type=int, default=os.cpu_count())
    p.add_argument('--listen')
    p.add_argument('--check', action='store_true')
    a = p.parse_args()

    OUT.mkdir(parents=True, exist_ok=True)
    lines, file = script(), OUT / 'index.json'
    index = json.loads(file.read_text()) if file.exists() else {}
    for k in set(index) - set(lines):
        del index[k]
        (OUT / (k + '.mp3')).unlink(missing_ok=True)
    for k in index:
        index[k]['pack'] = cast.pack(lines[k])  # a line can move to another pack and keep its recording
    stale = [k for k, x in lines.items() if index.get(k, {}).get('says') != x['says'] or not (OUT / (k + '.mp3')).exists()]
    if a.check:
        print(f'{len(lines)} lines have a voice.', f'{len(stale)} have to be recorded:' if stale else 'All of them are recorded.', *stale)
        rows = cast.directions()
        for what, names in (('Without a row in directions.txt', lines.keys() - rows), ('Rows for lines that are gone', rows.keys() - lines)):
            if names:
                print(what + ':', *sorted(names))
        return
    todo = [x for k, x in lines.items() if (k.startswith(tuple(a.names)) if a.names else k in stale) and (not a.pack or cast.pack(x) in a.pack)]
    todo.sort(key=lambda x: (FIRST + (cast.pack(x),)).index(cast.pack(x)))
    if todo:
        os.environ.setdefault('OMP_NUM_THREADS', '1')
        import listen
        import mouth
        import studio

        mouth.fetch(mouth.MODEL, mouth.Mouth.parts(cast.VOICES))
        listen.fetch(listen.MODEL, listen.PARTS)
        begun = time.time()
        jobs = [(todo[i : i + 5], a.takes, str(OUT)) for i in range(0, len(todo), 5)]
        with multiprocessing.get_context('spawn').Pool(min(a.jobs, len(jobs))) as pool:
            for rows in pool.imap_unordered(studio.session, jobs):
                index.update(rows)
                keep(index)
        print(f'{len(todo)} lines recorded in {(time.time() - begun) / 60:.0f} minutes')
    keep(index)
    if a.listen and todo:
        join([str(OUT / (x['id'] + '.mp3')) for x in todo], a.listen)


if __name__ == '__main__':
    main()

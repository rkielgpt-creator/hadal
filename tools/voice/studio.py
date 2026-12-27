"""One line, from the script to a finished recording: read many times, spoken a few times, sent to its place, listened to, and the best kept."""

import re
import subprocess
import tempfile
import zlib
from pathlib import Path

import numpy as np
import pyworld
from scipy import signal

import act
import cast
import tongue
from listen import Ear, missed
from mouth import STEP, Mouth
from mouth import RATE as FINE
from places import PLACES, RATE, loudness

PAUSE = re.compile(r'\s*\[([\d.]+)\]\s*')
READINGS = 16  # tried on paper before any is spoken
LEVEL = 0.112  # of the speech in a finished recording, as in the first fifteen
BEAT = 0.62  # seconds, of the tune she hums


def spoken(line):
    """The words that should be heard. What stands in brackets is done, not said."""
    return re.sub(r'\([^)]*\)', '', PAUSE.sub(' ', line['say']))


def score(line, who):
    """The words of each side of a line with their directions, the mood of each side, and the silences between them."""
    cut = PAUSE.split(line['say'])
    moods, lean, drop = cast.directions().get(line['id']) or (cast.moods(line['how'], len(cut[::2])), (), ())
    if len(moods) != len(cut[::2]):
        raise SystemExit(f'{line["id"]} has {len(cut[::2])} sides and {len(moods)} moods in directions.txt')
    seen, said = {}, cast.SAID.get(line['id'])
    sides = [None if t.startswith('(') else tongue.words(t, who['accent'], lean, drop, said, seen) for t in cut[::2]]
    leaned = sum(w.weight != 0 for side in sides if side for w in side)
    if leaned != len(lean) + len(drop):
        raise SystemExit(f'{line["id"]}: the words in directions.txt are not in the line, or are there more than once')
    return sides, moods, [float(s) for s in cut[1::2]]


def hum(mouth, who, notes):
    """A closed mouth and a tune. This voice knows no m longer than one between two words, so that is taken and held at the pitches wanted."""
    ids = [0, *(mouth.sounds[c] for c in 'hˈɪm ənd.'), 0]
    style = mouth.style(who['sound'], len(ids) - 2)
    wants, line, voiced = mouth.read(ids, style)
    steps = np.maximum(1, np.round(wants)).astype(int)
    steps[4] = 10
    x = mouth.voice(voiced, steps, *mouth.tune(line, steps, style), style).astype(float)
    hz, t = pyworld.harvest(x, FINE, f0_floor=90, f0_ceil=400, frame_period=5)
    tone, breath = pyworld.cheaptrick(x, hz, t, FINE), pyworld.d4c(x, hz, t, FINE)
    frame = STEP / FINE / 0.005  # of the vocoder, in one step of the mouth
    m = np.arange(round((steps[:4].sum() + 1) * frame), round((steps[:5].sum() - 2.5) * frame))
    colour, air = np.log(tone[m] / tone[m].sum(1, keepdims=True)), breath[m]

    height, swell = [], []
    for semitones, beats in notes:
        t = np.arange(round(beats * BEAT / 0.005)) * 0.005
        note = 146.83 * 2 ** round(np.log2(who['hz'] / 176)) * 2 ** (semitones / 12)
        glide = np.minimum(t / 0.09, 1)  # she slides into every note
        sway = 1 + 0.006 * np.sin(t * 2 * np.pi * 5.1) * np.clip((t - 0.25) / 0.3, 0, 1)
        height += list((height[-1] if height else note * 0.94) ** (1 - glide) * note**glide * sway)
        swell += list((0.72 + 0.28 * np.sin(np.pi * np.clip(t / t[-1] * 1.15, 0, 1))) * np.minimum(1, 0.35 + t / 0.12))
    n = len(height)
    chance = np.random.default_rng(1)
    drift = signal.lfilter([0.02], [1, -0.98], chance.normal(0, 1, n))  # no mouth holds quite still
    height, swell = np.array(height) * 2 ** (drift * 0.3 / 12), np.array(swell) * np.minimum(1, np.arange(n)[::-1] * 0.005 / 0.12) * 10 ** (drift * 2 / 20)
    # the short m is gone through slowly, forth and back, so that its colour lives
    where = len(m) - 1 - np.abs((np.arange(n) * 0.12) % (2 * len(m) - 2) - (len(m) - 1))
    a, part = np.floor(where).astype(int), (where % 1)[:, None]
    b = np.minimum(a + 1, len(m) - 1)
    held, breathed = np.exp(colour[a] * (1 - part) + colour[b] * part), np.clip(air[a] * (1 - part) + air[b] * part, 0.001, 0.999)
    x = pyworld.synthesize(height, held, breathed, FINE, frame_period=5)
    return x * np.interp(np.arange(len(x)) / FINE, np.arange(n) * 0.005, swell)


def finish(sides, rests, place, hummed):
    """Joins the sides of a line with the silences between them and sends it to its place. Gives back the sound, and where each side lies in ms."""
    sides = [signal.resample_poly(x, 2, 3) for x in sides]
    if hummed and len(hummed) < len(sides):
        # the rope takes most of a hum away, so it is measured where it comes out: a little under the speech
        out = [loudness(PLACES[place](x)) for x in sides]
        speech = next(v for i, v in enumerate(out) if i not in hummed)
        sides = [x * (0.5 * speech / out[i]) if i in hummed else x for i, x in enumerate(sides)]
    now = int(0.07 * RATE)
    laid, at = [np.zeros(now)], []
    for x, rest in zip(sides, [*rests, 0]):
        at += [now, now + len(x)]
        laid += [x, np.zeros(int(rest * RATE))]
        now += len(laid[-2]) + len(laid[-1])
    n = int(0.35 * RATE)
    x = PLACES[place](np.concatenate([*laid, np.zeros(n)]))
    x *= LEVEL / loudness(x) * (0.56 if len(hummed) == len(sides) else 1)
    x[-n:] *= np.cos(np.linspace(0, np.pi / 2, n)) ** 2
    if np.abs(x).max() > 0.8:
        x = np.tanh(x / 0.92) * 0.92
    return x, [round(a / RATE * 1000) for a in at]


def takes(mouth, line, who, seed, many):
    """The line, performed: read often, and the readings nearest to what was asked for are spoken. Gives each as a finished recording."""
    sides, moods, rests = score(line, who)
    hummed = [i for i, side in enumerate(sides) if side is None]
    tune = [hum(mouth, who, cast.TUNE + (cast.REST if 'to the end' in line['say'] else []))] * len(hummed)
    talk, how = [s for s in sides if s], [cast.MOODS[m] for m in moods if m != 'hum']
    if not talk:
        yield finish(tune, rests, who['place'], hummed), 0.0
        return
    readings = [act.read(mouth, who, talk, how, np.random.default_rng(seed + i)) for i in range(READINGS)]
    for i, r in enumerate(sorted(readings, key=lambda r: r.cost)[:many]):
        # one breath for all sides of a line, as much as its moods ask for on the whole
        said = act.cut(act.speak(mouth, who, r, np.mean([m.get('air', 0) for m in how]), seed + i), r)
        for n, x in zip(hummed, tune):
            said.insert(n, x)
        yield finish(said, rests, who['place'], hummed), r.cost


def lamp(x):
    """How loud the voice is, twelve times a second, a letter each: for a mask, a lamp, a throat."""
    n = RATE // 12
    e = np.array([np.sqrt(np.mean(x[i : i + n] ** 2)) for i in range(0, len(x), n)])
    return ''.join(chr(48 + round(42 * v)) for v in np.clip(1 + 20 * np.log10(e / e.max() + 1e-9) / 31, 0, 1))


def mp3(x):
    pcm = (x.clip(-1, 1) * 32767).astype(np.int16).tobytes()
    what = ['-f', 's16le', '-ar', str(RATE), '-ac', '1', '-i', '-', '-c:a', 'libmp3lame', '-q:a', '7']
    bare = ['-map_metadata', '-1', '-id3v2_version', '0', '-write_id3v1', '0']
    with tempfile.NamedTemporaryFile(suffix='.mp3') as f:
        subprocess.run(['ffmpeg', '-v', 'error', '-y', *what, *bare, f.name], input=pcm, check=True)
        return Path(f.name).read_bytes()


tools = {}  # loaded once for each process


def session(job):
    """Records a few lines, writes them where they belong and gives back what the index has to know."""
    lines, many, out = job
    if not tools:
        tools.update(mouth=Mouth(cast.VOICES), ear=Ear())
    names, done = {n for n in tongue.NAMES if n not in ('ow', 'oh', 'ah', 'asking', 'graves')}, {}
    for line in lines:
        want, best = spoken(line), None
        for n, ((x, at), cost) in enumerate(takes(tools['mouth'], line, cast.CAST[line['who']], zlib.crc32(line['id'].encode()), many)):
            wrong = missed(want, tools['ear'].hear(x), names) if want.strip() else 0
            if best is None or wrong + cost < best[0]:
                best = wrong + cost, wrong, x, at, n
            if not wrong:
                break  # the ones after it are further from what was asked for
        _, wrong, x, at, which = best
        (Path(out) / (line['id'] + '.mp3')).write_bytes(mp3(x))
        done[line['id']] = dict(says=line['says'], pack=cast.pack(line), ms=round(len(x) / RATE * 1000), at=at, loud=lamp(x))
        print(f'{line["id"]:26} {wrong} of {len(want.split())} words unclear, take {which + 1}, {len(x) / RATE:.1f} s', flush=True)
    return done

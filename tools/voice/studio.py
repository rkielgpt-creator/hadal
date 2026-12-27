"""One line, from the script to a finished recording: spoken several times, sent to its place, listened to, and the best kept."""

import re
import subprocess
import tempfile
import zlib
from pathlib import Path

import numpy as np
import pyworld

import cast
import listen
import speech
from places import PLACES
from speech import RATE, level, loudness

LEVEL = 0.112  # of the speech in a finished recording, as in the first fifteen
BEAT = 0.62  # seconds, of the tune she hums
voices = {}  # loaded once for each process


def spoken(line):
    """The words that should be heard. What stands in brackets is done, not said."""
    return speech.words(re.sub(r'\([^)]*\)', '', line['say']))


def hum(voice, notes, pitch):
    """A closed mouth and a tune: the colour of the voice's own m, held at the pitches wanted."""
    m = voice.speak([voice.token[t] for t in ('M', 'M', 'AH0', 'M', 'M', '.')], seed=3, life=0.3, slow=1.6)
    f, t = pyworld.harvest(m, RATE, f0_floor=90, f0_ceil=450, frame_period=5)
    tone, breath = pyworld.cheaptrick(m, f, t, RATE), pyworld.d4c(m, f, t, RATE)
    loud = np.interp(t, np.arange(len(m)) / RATE, level(m, 30))
    bright = tone[:, 60:].sum(1) / tone.sum(1)  # an m has nothing up high, a vowel has
    m = np.argsort(bright + 9 * (f <= 0) + 9 * (loud < loud.max() * 0.3))[:12]
    colour, air = np.exp(np.log(tone[m]).mean(0)), breath[m].mean(0)
    ground = 146.83 * 2 ** round(np.log2(pitch / 176))  # a D, in the octave of the voice
    height, swell = [], []
    for semitones, beats in notes:
        s = np.arange(int(beats * BEAT / 0.005)) * 0.005
        hz = ground * 2 ** (semitones / 12)
        glide = np.minimum(s / 0.09, 1)  # she slides into every note
        sway = 1 + 0.006 * np.sin(s * 2 * np.pi * 5.1) * np.clip((s - 0.25) / 0.3, 0, 1)
        height += list((height[-1] if height else hz * 0.94) ** (1 - glide) * hz**glide * sway)
        swell += list((0.72 + 0.28 * np.sin(np.pi * np.clip(s / s[-1] * 1.15, 0, 1))) * np.minimum(1, 0.35 + s / 0.12))
    n = len(height)
    swell = np.array(swell) * np.minimum(1, np.arange(n)[::-1] * 0.005 / 0.12)
    x = pyworld.synthesize(np.array(height), np.tile(colour, (n, 1)), np.tile(air, (n, 1)), RATE, frame_period=5)[: int(n * 0.005 * RATE)]
    return x * np.interp(np.arange(len(x)) / RATE, np.arange(n) * 0.005, swell)


def finish(sides, rests, loud, place, hummed):
    """Joins the sides of a line with the pauses between them and sends it to its place. Gives back the sound, and where each side lies in ms."""
    if hummed and len(hummed) < len(sides):
        # the rope takes most of a hum away, so it is measured where it comes out: a little under the speech
        out = [loudness(PLACES[place](x)) for x in sides]
        speech_out = next(v for i, v in enumerate(out) if i not in hummed)
        sides = [x * (0.5 * speech_out / out[i]) if i in hummed else x for i, x in enumerate(sides)]
    now = int(0.07 * RATE)
    laid, at = [np.zeros(now)], []
    for x, rest in zip(sides, [*rests, 0]):
        at += [now, now + len(x)]
        laid += [x, np.zeros(int(rest * RATE))]
        now += len(laid[-2]) + len(laid[-1])
    x = PLACES[place](np.concatenate(laid))
    x *= LEVEL / loudness(x) * 10 ** ((loud if len(hummed) < len(sides) else -5) / 20)
    x = x[: np.where(level(x, 20) > 1e-3)[0][-1]]
    n = int(0.05 * RATE)
    x[-n:] *= np.linspace(1, 0, n)
    if np.abs(x).max() > 0.8:
        x = np.tanh(x / 0.92) * 0.92
    return x, [round(a / RATE * 1000) for a in at]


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


def take(voice, line, who, how, seed, life):
    """The whole line, spoken once."""
    cut = speech.PAUSE.split(line['say'])
    sides, hummed = [], []
    for n, text in enumerate(cut[::2]):
        if text.startswith('('):
            hummed.append(n)
            sides.append(hum(voice, cast.TUNE + (cast.REST if 'to the end' in text else []), how['pitch']))
        else:
            sides.append(speech.tighten(speech.shape(voice.say(text, seed + n, life), how['pitch'], how['wide'], how['speed'])))
    return finish(sides, [float(s) for s in cut[1::2]], how['loud'], who['place'], hummed)


def session(job):
    """Records a few lines, writes them where they belong and gives back what the index has to know. common: words that might have been meant."""
    lines, common, takes, out = job
    done, ear = {}, None
    for line in lines:
        who, how, want = cast.CAST[line['who']], cast.manner(line['who'], line['how']), spoken(line)
        if who['model'] not in voices:
            voices[who['model']] = speech.Voice(who['model'])
        voice = voices[who['model']]
        ear = ear or listen.Ear({w for x in lines for w in spoken(x)} | set(common), voice.lexicon)
        usual = voice.lexicon.own
        voice.lexicon.own = {**usual, **{w: s.split() for w, s in cast.SAID.get(line['id'], {}).items()}}
        seed, best, n = zlib.crc32(line['id'].encode()) % 100000, None, 0
        while n < takes or (n < takes * 2 and best[1] > len(want) * 0.15):
            x, at = take(voice, line, who, how, seed + n * 7, who['life'] * (0.8, 1.0, 1.3)[n % 3])
            n += 1
            wrong = listen.missed(want, ear.hear(x)) if want else 0
            # a good reading moves within ten or eleven semitones. Between two that are as clear, the livelier one wins
            score = wrong + abs(speech.melody(x)[1] - 10.5) * 0.12
            if best is None or score < best[0]:
                best = (score, wrong, x, at, n)
            if not want or (n > 1 and best[0] < 0.3):
                break
        voice.lexicon.own = usual
        _, wrong, x, at, which = best
        (Path(out) / (line['id'] + '.mp3')).write_bytes(mp3(x))
        done[line['id']] = dict(says=line['says'], pack=cast.pack(line), ms=round(len(x) / RATE * 1000), at=at, loud=lamp(x))
        print(f'{line["id"]:26} {wrong} of {len(want)} words unclear, take {which} of {n}, {len(x) / RATE:.1f} s', flush=True)
    return done

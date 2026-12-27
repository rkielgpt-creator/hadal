"""The performance: words, and a mood for each side of every silence, become one finished dry reading.

The mouth reads the whole line, so that it knows what it is saying, once for every mood in it. From each reading we keep the side that mood is for and
bend it: the pace, the pitch, the weight on a word, how it ends. Then the sound is made in one go, and the silences are cut in by the hundredth of a second.
"""

from typing import NamedTuple

import numpy as np

from mouth import RATE, STEP
from tongue import VOWELS

# What a mood can say. manner: whose way of moving through a sentence (a blend, which never touches the sound of the voice). rate: pace beside the actor's
# own. up: semitones. wide: how far the pitch travels. loud: dB. fall: how the last word ends, in semitones. tail: how long its last syllable is held.
# air: share of breath in the voice. shake: unsteadiness. lean: how hard the marked words are leaned on
PLAIN = dict(manner=None, rate=1.0, up=0.0, wide=1.0, loud=0.0, fall=0.0, tail=1.0, air=0.0, shake=0.0, lean=1.0)
BREATH = 'af_nicole'  # the voice that is mostly breath

SILENCE, VOWEL, CONSONANT, STOP, STRESSED, MARK, LONG = range(7)
SPACE = 16
ASK = 6  # semitones that the voice goes up at the end of a question
REST = {'.!?…': (0.32, 0.46), ',;:—': (0.13, 0.3)}  # seconds she waits at a stop, at least and at most, at her own pace: time to take in what was said


class Reading(NamedTuple):
    sounds: np.ndarray
    steps: np.ndarray  # how long each sound lasts
    hz: np.ndarray
    loud: np.ndarray
    sides: list  # where each side of a silence begins and ends, in steps
    cost: float  # how far it is from what was asked for, before any sound is made


def rise(x, a, b):
    """From 0 at a to 1 at b, softly."""
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def bell(x, centre, width):
    return np.exp(-(((x - centre) / width) ** 2) / 2)


def score(mouth, sides):
    """The whole line as the mouth reads it: its sounds as numbers, and for each of them the side, the word and the kind of sound it is."""
    sounds, own = [0], [(-1, -1, SILENCE)]
    for s, words in enumerate(sides):
        for w, word in enumerate(words):
            stressed = False
            for c in word.sounds:
                if c not in mouth.sounds:
                    continue
                stressed |= c == 'ˈ'
                kind = MARK if c in 'ˈˌ' else LONG if c == 'ː' else CONSONANT if c not in VOWELS else STRESSED if stressed else VOWEL
                sounds.append(mouth.sounds[c])
                own.append((s, w, kind))
                if c in VOWELS:
                    stressed = False
            for c in word.after if word.after.strip() or w < len(words) - 1 else ' ':
                if c in mouth.sounds:
                    sounds.append(mouth.sounds[c])
                    own.append((s, w, STOP))
        if sounds[-1] != SPACE and s < len(sides) - 1:
            sounds.append(SPACE)
            own.append((s, len(words) - 1, STOP))
    return [*sounds, 0], np.array([*own, (len(sides), -1, SILENCE)])


def read(mouth, actor, sides, moods, chance, stray=0.12):
    """One reading of a line. sides: its words, as tongue.words gives them, for each side of a silence. stray: how much one reading differs from the next."""
    sounds, own = score(mouth, sides)
    side, word, kind = own.T
    kept, spans, cost, now = [], [], 0.0, 0
    for s, (words, mood) in enumerate(zip(sides, moods)):
        mood = {**PLAIN, **mood}
        manner = {v: x * np.exp(chance.normal(0, stray * 2)) for v, x in (mood['manner'] or actor['manner']).items()}
        style = mouth.style(manner, len(sounds) - 2)
        wants, line, voiced = mouth.read(sounds, style)
        here = side == s
        spoken = here & (kind != STOP)
        vowel, strong = here & np.isin(kind, (VOWEL, STRESSED)), here & (kind == STRESSED)
        edge = np.where(spoken)[0]

        # pace: vowels give and take more than consonants, as they do in people
        n = max(1, vowel.sum())
        pace = np.clip(n / (actor['rate'] * mood['rate']) / (wants[spoken].sum() * STEP / RATE), 0.72, 1.45)
        if n < 4:
            pace = 1 + (pace - 1) / 2  # a word on its own is always slow
        stretch = np.ones(len(sounds))
        stretch[spoken] = pace**0.8
        stretch[vowel | here & (kind == LONG)] = pace**1.15
        for w, x in enumerate(words):
            if x.weight > 0:
                stretch[here & (word == w) & np.isin(kind, (STRESSED, LONG))] *= 1 + 0.16 * mood['lean']
                stretch[here & (word == w) & (kind == CONSONANT)] *= 1 + 0.08 * mood['lean']
            if x.asks:
                stretch[here & (word == w) & np.isin(kind, (VOWEL, STRESSED, LONG))] *= 1.2
            rests = [t for stops, t in REST.items() if any(c in x.after for c in stops)]
            if rests and w < len(words) - 1:
                # a good part of the silence is hidden in the sound before the stop, which goes on after it has died away
                end, stop = np.where(spoken & (word == w))[0][-1], here & (word == w) & (kind == STOP)
                least, most = (t / mood['rate'] * RATE / STEP for t in rests[0])
                sound, gap = wants[end] * stretch[end], wants[stop].sum()
                hidden = max(0, sound - 3)
                less = np.clip(hidden + gap - most, 0, hidden)
                stretch[end] *= 1 - less / sound
                stretch[stop] *= max(np.clip(hidden + gap, least, most) - hidden + less, 1) / gap
        last = np.where(vowel)[0][-1]
        stretch[last : edge[-1] + 1] *= mood['tail']
        if s == 0:
            wants[0] = 14
        steps = np.maximum(1, np.diff(np.round(np.cumsum(np.maximum(wants * stretch, 0.6))).astype(int), prepend=0))
        hz, loud = mouth.tune(line, steps, style)
        start = 2 * np.concatenate([[0], np.cumsum(steps)])  # of every sound, in steps of the pitch

        # melody: moved to the actor's pitch, opened or closed, then leaned on, let down and shaken
        t = np.arange(len(hz))
        sung = rise(hz, 45, 80)
        heard = (t >= start[edge[0]]) & (t < start[edge[-1] + 1]) & (hz > 70)
        tune = 12 * np.log2(np.maximum(hz, 1) / actor['hz'])
        middle, spread = (np.median(tune[heard]), tune[heard].std()) if heard.any() else (0, 0)
        wide = min(mood['wide'] * actor['wide'], 5.2 / max(spread, 1e-6))
        tune = np.clip(tune - middle, -13, 13) * wide + mood['up']
        for w, x in enumerate(words):
            on = np.where(strong & (word == w))[0]
            on = on if len(on) else np.where(vowel & (word == w))[0]
            if len(on) and x.weight:
                a, b = start[on[0]], start[on[0] + 1]
                bump = bell(t, a + 0.42 * (b - a), max(7, 0.75 * (b - a)))
                tune += bump * (1.7 * mood['lean'] if x.weight > 0 else -1.1)
                loud = loud + bump * (0.28 * mood['lean'] if x.weight > 0 else -0.3) * (loud > 0)
        for w, x in enumerate(words):
            if x.asks:
                more, loud = _question(t, tune, loud, heard, start, words, w, mood['up'], np.where(here, word, -1), np.where(here, kind, STOP))
                tune += more
        if mood['fall'] and not words[-1].asks:
            on = np.where(strong)[0][-1] if strong.any() else last
            a, b = start[on] + 0.35 * 2 * steps[on], start[edge[-1] + 1]
            tune += mood['fall'] * rise(t, a, max(b - 2, a + 6))
        s_ = t * STEP / RATE / 2
        tune += sum(chance.normal(0, 0.16) * np.sin(2 * np.pi * (f * s_ + chance.random())) for f in (0.31, 0.57, 0.9, 1.7))
        if mood['shake']:
            sway = np.cumsum(5.4 + 1.1 * np.sin(2 * np.pi * (0.7 * s_ + chance.random()))) * STEP / RATE / 2 * 2 * np.pi
            tune += mood['shake'] * 0.55 * np.sin(sway)
            loud = loud + mood['shake'] * 0.16 * np.sin(sway + 0.8) * (loud > 0)
        loud = loud + (mood['loud'] + actor.get('loud', 0)) / 8.686 * rise(loud, -3, 1)
        cost += _cost(mood, tune, heard, [(x.weight, *start[np.where(here & (word == w))[0][[0, -1]] + [0, 1]]) for w, x in enumerate(words)])

        keep = np.where(here | (side == -1) & (s == 0) | (side == len(sides)) & (s == len(sides) - 1))[0]
        a, b = start[keep[0]], start[keep[-1] + 1]
        kept.append((voiced[:, :, keep], steps[keep], (actor['hz'] * 2 ** (tune / 12) * sung + hz * (1 - sung))[a:b], loud[a:b]))
        spans.append(((now + start[edge[0]] - a) // 2, (now + start[edge[-1] + 1] - a) // 2))
        now += b - a
    sounds, steps, hz, loud = (np.concatenate(x, axis=-1) for x in zip(*kept))
    return Reading(sounds, steps, hz, loud, spans, cost / len(sides))


def _question(t, tune, loud, heard, start, words, w, up, word, kind):
    """What has to be added to the melody for a question that ends with word w: down to the last word that matters, and up from there to the end. Gives the
    loudness too: left to itself the last vowel dies away before the voice has got there."""
    first = w
    while first and not any(c in words[first - 1].after for c in ',.;:!?…—'):
        first -= 1
    part = (word >= first) & (word <= w) & (kind != STOP)
    vowels = np.where(part & np.isin(kind, (VOWEL, STRESSED)))[0]
    lean, last = np.where(part & (kind == STRESSED))[0], np.where(part & (word == w))[0]
    on = lean[-1] if len(lean) else vowels[0]
    a = start[on - (kind[on - 1] == MARK)]  # a vowel is heard from its stress mark on: the sound runs a little ahead of the signs
    rings = [i for i, c in zip(last, words[w].sounds) if c in VOWELS or c in 'ːmnŋlɹjw'][-1]  # the last sound that can carry a tune
    sung = np.where(heard & (t >= a) & (t < start[rings + 1]))[0]
    if len(sung) < 6:
        return 0 * t, loud
    level = loud[sung].max()
    if rings == last[-1]:
        end = min(sung[-1], max(sung[loud[sung] > level - 1.4][-1], start[vowels[-1]] + 16))
        loud = np.maximum(loud, np.where((t >= start[vowels[-1]]) & (t < end + 10), level - 0.9 - 7 * rise(t, end + 1, end + 10), -99))
    else:
        end = max(start[rings + 1] - 6, sung[len(sung) // 2])
    a = min(a, max(end - 14, start[np.where(part)[0][0]]))  # it takes a moment to get there
    foot = np.clip(tune[sung[:3]].mean(), up - 3, up + 1)
    top = max(foot + ASK, up + 4)
    wanted = foot + (top - foot) * rise(t, a + 0.1 * (end - a), end)
    return (wanted - tune) * 0.9 * rise(t, a - 8, a + 2) * (t < start[last[-1] + 1]), loud


def _cost(mood, tune, heard, words):
    """How far one side is from what was asked for. Smaller is better."""
    x = tune[heard]
    if not len(x):
        return 9.0
    n, middle = max(3, int(len(x) * 0.12)), np.median(x)
    end = x[-n:].mean() - middle if len(x) > 6 else 0
    cost = 0.6 * max(0, 2 * mood['wide'] - x.std()) + 0.5 * max(0, np.percentile(x, 97) - 9)
    top = [(weight, tune[a:b][heard[a:b]].max(initial=-30)) for weight, a, b in words]
    leaned, rest = [x for w, x in top if w > 0 and x > -20], [x for w, x in top if w <= 0 and x > -20]
    if leaned and rest:
        cost += 0.5 * max(0, max(rest) - max(leaned) + 0.5)  # the word that matters should be the top of the line
    if mood['fall'] < 0:
        cost += 0.25 * max(0, end + 2)
    if mood['fall'] > 0:
        cost += 0.4 * max(0, 0.5 - end)
    return cost


def speak(mouth, actor, reading, air=0.0, seed=0):
    """The sound of a reading, dry."""
    blend = {v: x * (1 - air) for v, x in actor['sound'].items()}
    blend[BREATH] = blend.get(BREATH, 0) + air * sum(actor['sound'].values())
    return mouth.voice(*reading[:4], mouth.style(blend, len(reading.steps) - 2), seed)


def trim(x, head=0.012, tail=0.09, floor=-44):
    """From the first sound to the last, with the ends let down softly."""
    n = RATE // 400
    level = np.sqrt(np.convolve(x * x, np.ones(2 * n + 1) / (2 * n + 1), 'same'))
    on = np.where(level > level.max() * 10 ** (floor / 20))[0]
    if not len(on):
        return x
    y = x[max(0, on[0] - int(head * RATE)) : on[-1] + int(tail * RATE)].copy()
    a, b = min(len(y) // 4, int(0.008 * RATE)), min(len(y) // 3, int(tail * RATE))
    y[:a] *= np.sin(np.linspace(0, np.pi / 2, a)) ** 2
    y[-b:] *= np.cos(np.linspace(0, np.pi / 2, b)) ** 2
    return y


def cut(x, reading):
    """The reading in pieces, one for each side of a silence."""
    out, s = [], reading.sides
    for i, (a, b) in enumerate(s):
        a = a - 5 if i == 0 else max(a - 5, (s[i - 1][1] + a) // 2 + 1)
        b = b + 9 if i == len(s) - 1 else min(b + 9, (b + s[i + 1][0]) // 2 + 1)
        out.append(trim(x[max(0, a * STEP) : max(0, b * STEP)]))
    return out

"""Where a voice comes from. A recording is laid down already in its place, so the game only has to pan it and set the level."""

import numpy as np
from scipy import signal
from scipy.ndimage import maximum_filter1d

RATE = 16000  # of a finished recording


def loudness(x):
    """Of the speech in a recording, without the silences."""
    n = RATE // 20
    e = np.sqrt(np.convolve(x * x, np.ones(n) / n, 'same'))
    return np.sqrt(np.mean(x[e > e.max() * 0.1] ** 2))


def band(kind, hz, q, db=0.0):
    """One of the filters of the browser's sound engine, with its numbers: src/audio/audio.js sends a voice without a recording down the rope too."""
    w = 2 * np.pi * hz / RATE
    c = np.cos(w)
    if kind == 'peak':
        a, g = np.sin(w) / (2 * q), 10 ** (db / 40)
        b, d = [1 + a * g, -2 * c, 1 - a * g], [1 + a / g, -2 * c, 1 - a / g]
    else:
        a, s = np.sin(w) / (2 * 10 ** (q / 20)), 1 if kind == 'high' else -1
        b, d = [(1 + s * c) / 2, -s * (1 + s * c), (1 + s * c) / 2], [1 + a, -2 * c, 1 - a]
    return np.array(b) / d[0], np.array(d) / d[0]


def shape(x, curve):
    """Bends the spectrum of x to a curve of (Hz, dB)."""
    hz, db = np.array(curve, dtype=float).T
    return signal.fftconvolve(x, signal.firwin2(513, hz / (RATE / 2), 10 ** (db / 20), window='hann'), 'same')


# What the speaking tube adds to those filters, and the colour of the hiss in it. Both were measured on the first fifteen recordings, against the same
# lines spoken again without the rope, so that new recordings sit beside them
TUBE = [
    (0, 3), (60, 3), (120, 0.1), (180, -24), (250, -7.3), (320, -9.6), (400, -3.1), (500, -10.4), (630, 0.7), (800, 3), (1000, -0.6), (1200, -3.1),
    (1500, 4), (1800, -1.1), (2100, 0.9), (2500, -2.9), (3000, -0.2), (3500, -6.1), (4000, -4.2), (4500, -5.2), (5000, -7.6), (5600, -3.4), (6300, 2.2),
    (7000, 6), (7800, -12), (8000, -12),
]  # fmt: skip
HISS = [(0, -40), (100, -30), (140, -23), (180, -16), (224, -13), (281, -9), (355, -6), (447, -3), (561, -1), (1118, 0), (1789, -1), (2236, -2.5), (2806, -6),
        (3550, -10), (4472, -15), (5612, -21), (7055, -28), (8000, -34)]  # fmt: skip


def hiss(x, amount=0.048, before=0.024, after=0.65):
    """The line itself. It opens a moment before each word and closes slowly behind it."""
    step = RATE // 200
    e = np.sqrt(np.convolve(x * x, np.ones(4 * step) / (4 * step), 'same'))[::step]
    e = maximum_filter1d(np.minimum(e / (loudness(x) * 0.5), 1), 25)
    for order, seconds in ((range(1, len(e)), after), (range(len(e) - 2, -1, -1), before)):
        fall, back = np.exp(-1 / 200 / seconds), -1 if order.step > 0 else 1
        for i in order:
            e[i] = max(e[i], e[i + back] * fall)
    noise = shape(np.random.RandomState(1).randn(len(x)), HISS)
    return amount * loudness(x) / np.sqrt(np.mean(noise**2)) * noise * np.interp(np.arange(len(x)) / step, np.arange(len(e)), e)


def rope(x):
    """Down the winch-house speaking tube and sixty fathoms of rope: thin, close, and a little hollow."""
    for f in (('high', 240, 0.7), ('peak', 950, 1.1, 4), ('peak', 2300, 1.4, 3.5), ('low', 4300, 0.8)):
        x = signal.lfilter(*band(*f), x)
    x = shape(x, TUBE)
    full = loudness(x) / 0.1  # the loudest words are squeezed a little
    x = np.tanh(x / full) * full
    n = int(0.0062 * RATE)
    back = np.zeros(n + 1)
    back[0], back[n] = 1, -0.25
    x = signal.lfilter([1], back, x)
    return x + hiss(x)


PLACES = {'rope': rope}

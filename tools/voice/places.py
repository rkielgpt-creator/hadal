"""Where a voice comes from. A recording is laid down already in its place, so the game only has to pan it and set the level."""

import numpy as np
from scipy import signal

from speech import RATE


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


# What the speaking tube still adds, in Hz and dB: measured on the first fifteen recordings, so that new ones sit beside them
TUBE = [
    (0, 9), (120, 6.4), (180, -3.9), (250, -3.9), (320, -5.3), (400, -4.6), (500, -5), (630, -2.7), (800, -0.3), (1000, -0.5), (1200, 1.5),
    (1500, 5.3), (1800, 4), (2100, 2.3), (2500, 1.2), (3000, -1.2), (3500, -0.6), (4000, -2.5), (4500, -1.6), (5000, -0.8), (5600, -1),
    (6300, 3.3), (7000, 5.7), (8000, 9),
]  # fmt: skip


def ring(x, seconds, amount, low=350, high=4200):
    """What is left in the air after a word."""
    n = int(seconds * RATE * 1.2)
    r = np.random.RandomState(1).randn(n) * 10 ** (-3 * np.arange(n) / (seconds * RATE))
    r = signal.sosfilt(signal.butter(2, [low, high], 'band', fs=RATE, output='sos'), r)
    y = np.concatenate([x, np.zeros(n)])
    return y + amount * signal.fftconvolve(y, r / np.sqrt((r * r).sum()))[: len(y)]


def rope(x):
    """Down the winch-house speaking tube and sixty fathoms of rope: thin, close, and a little hollow."""
    for f in (('high', 240, 0.7), ('peak', 950, 1.1, 4), ('peak', 2300, 1.4, 3.5), ('low', 4300, 0.8)):
        x = signal.lfilter(*band(*f), x)
    n = int(0.0062 * RATE)
    back = np.zeros(n + 1)
    back[0], back[n] = 1, -0.25
    x = signal.lfilter([1], back, np.concatenate([x, np.zeros(RATE // 5)]))
    hz, db = np.array(TUBE, dtype=float).T
    x = signal.fftconvolve(x, signal.firwin2(513, hz / (RATE / 2), 10 ** (db / 20), window='hann'), 'same')
    return ring(x, 0.7, 0.08)


PLACES = {'rope': rope}

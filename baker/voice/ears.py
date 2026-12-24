#!/usr/bin/env python3
"""The ears: what was heard (recogniser), how natural it sounds (DNSMOS), pitch, pace, hum and hiss, loudness, pictures. Tools only, nothing ships."""
import os, re, sys, difflib
import numpy as np
from scipy import signal as sg

HOME = os.environ.get('HADAL_VOICE_HOME', '/home/claude/voice-models')
_asr = _mos = None



def to(x, a, b):
    if a == b: return x
    from math import gcd
    g = gcd(a, b)
    return sg.resample_poly(x, b // g, a // g).astype(np.float32)


def heard(x, sr=24000, threads=1):
    """transcript by Whisper small.en, run here"""
    global _asr
    if _asr is None:
        import sherpa_onnx as so
        d = HOME + '/asr/'
        _asr = so.OfflineRecognizer.from_whisper(encoder=d + 'small.en-encoder.int8.onnx', decoder=d + 'small.en-decoder.int8.onnx', tokens=d + 'small.en-tokens.txt', num_threads=threads, tail_paddings=400)
    y = to(np.asarray(x, np.float32), sr, 16000)
    y = np.concatenate([np.zeros(4800, np.float32), y / (np.abs(y).max() + 1e-6) * .7, np.zeros(8000, np.float32)])
    s = _asr.create_stream(); s.accept_waveform(16000, y); _asr.decode_stream(s)
    return s.result.text.strip()


NUM = {'0': 'nought', '1': 'one', '2': 'two', '3': 'three', '4': 'four', '5': 'five', '6': 'six', '7': 'seven', '8': 'eight', '9': 'nine', '10': 'ten', '11': 'eleven', '12': 'twelve'}


def words(s):
    from num2words import num2words
    s = s.lower().replace('’', "'").replace('-', ' ').replace('—', ' ')
    s = re.sub(r'\d+', lambda m: ' ' + num2words(int(m.group())).replace('-', ' ').replace(' and ', ' ') + ' ', s)
    s = re.sub(r"[^a-z' ]+", ' ', s)
    return [w.strip("'") for w in s.split() if w.strip("'")]


def wer(want, got):
    a, b = words(want), words(got)
    if ''.join(a) == ''.join(b): return 0.0, []
    d = np.zeros((len(a) + 1, len(b) + 1)); d[:, 0] = np.arange(len(a) + 1); d[0] = np.arange(len(b) + 1)
    for i in range(1, len(a) + 1):
        for j in range(1, len(b) + 1):
            d[i, j] = min(d[i - 1, j] + 1, d[i, j - 1] + 1, d[i - 1, j - 1] + (a[i - 1] != b[j - 1]))
    m = [(' '.join(a[i1:i2]), ' '.join(b[j1:j2])) for t, i1, i2, j1, j2 in difflib.SequenceMatcher(None, a, b, autojunk=False).get_opcodes() if t != 'equal']
    return d[-1, -1] / max(1, len(a)), m


def mos(x, sr=24000):
    """DNSMOS P.835: signal, background, overall, and the P.808 opinion score (1 to 5)"""
    from speechmos import dnsmos
    y = to(np.asarray(x, np.float32), sr, 16000); y = y / (np.abs(y).max() + 1e-6) * .7
    r = dnsmos.run(np.clip(y, -1, 1), 16000)
    return {k: round(float(r[k]), 2) for k in ('sig_mos', 'bak_mos', 'ovrl_mos', 'p808_mos')}


def mark(x, sr=24000):
    """how natural listeners would find it, 1 to 5 (UTMOS22, see mkjudge.py). Compare takes of one line with it, not one line with another"""
    global _mos
    if _mos is None:
        import onnxruntime as ort
        o = ort.SessionOptions(); o.intra_op_num_threads = 1; o.log_severity_level = 3; _mos = ort.InferenceSession(HOME + '/judge.onnx', o, providers=['CPUExecutionProvider'])
    y = to(np.asarray(x, np.float32), sr, 16000); y = y / (np.abs(y).max() + 1e-6) * .5
    return float(np.ravel(_mos.run(None, {'wave': y[None].astype(np.float32)})[0])[0])


def pitch(x, sr=24000, lo=55, hi=500):
    import parselmouth as pm
    s = pm.Sound(np.asarray(x, np.float64), sr); p = s.to_pitch_ac(.01, lo, very_accurate=False, pitch_ceiling=hi)
    return p.selected_array['frequency']


def measure(x, sr=24000, n_words=None):
    import parselmouth as pm
    from parselmouth.praat import call
    f = pitch(x, sr); v = f[f > 0]; s = pm.Sound(np.asarray(x, np.float64), sr)
    if len(v) < 5: return {}
    st = 12 * np.log2(v / np.median(v)); pp = call(s, 'To PointProcess (periodic, cc)', 55, 500)
    e = np.sqrt(np.convolve(np.asarray(x) ** 2, np.ones(480) / 480, 'same'))[::240]; on = e > e.max() * .03
    h = s.to_harmonicity_cc(.01, 60, .1, 1.0).values[0]; h = h[h > -50]
    out = dict(sec=round(len(x) / sr, 2), hz=round(float(np.median(v))), lo=round(float(np.percentile(v, 5))), hi=round(float(np.percentile(v, 95))), st_sd=round(float(st.std()), 2),
               jit=round(100 * call(pp, 'Get jitter (local)', 0, 0, .0001, .02, 1.3), 2), shim=round(100 * call([s, pp], 'Get shimmer (local)', 0, 0, .0001, .02, 1.3, 1.6), 1), hnr=round(float(np.mean(h)), 1), on=round(float(on.mean()), 2))
    fm = s.to_formant_burg(.01, 5, 5500, .025, 50); T = np.arange(len(f)) * .01 + .02
    F = np.array([[fm.get_value_at_time(k, t) for k in (1, 2, 3)] for t, q in zip(T, f) if q > 0]); out['F'] = [round(float(np.nanmedian(F[:, k]))) for k in range(3)]
    if n_words: out['wpm'] = round(n_words / (len(x) / sr) * 60)
    return out


def lufs(x, sr=24000):
    """ITU-R BS.1770 loudness of a mono signal, gated"""
    # K weighting designed for this rate
    def shelf(f0, g, q):
        a = 10 ** (g / 40); w = 2 * np.pi * f0 / sr; al = np.sin(w) / (2 * q); c = np.cos(w); r = 2 * np.sqrt(a) * al
        b = np.array([a * ((a + 1) + (a - 1) * c + r), -2 * a * ((a - 1) + (a + 1) * c), a * ((a + 1) + (a - 1) * c - r)]); d = np.array([(a + 1) - (a - 1) * c + r, 2 * ((a - 1) - (a + 1) * c), (a + 1) - (a - 1) * c - r])
        return b / d[0], d / d[0]
    b, a = shelf(1681.97, 4.0, .7072); y = sg.lfilter(b, a, x); b, a = sg.butter(2, 38.1 / (sr / 2), 'high'); y = sg.lfilter(b, a, y)
    n, h = int(.4 * sr), int(.1 * sr)
    if len(y) < n: y = np.pad(y, (0, n - len(y)))
    p = np.array([np.mean(y[i:i + n] ** 2) for i in range(0, len(y) - n + 1, h)]) + 1e-12; L = -.691 + 10 * np.log10(p); k = L > -70
    if not k.any(): return -99.
    k &= L > -.691 + 10 * np.log10(p[k].mean()) - 10
    return float(-.691 + 10 * np.log10(p[k].mean())) if k.any() else -99.


def picture(items, path, sr=24000, w=1500, h=170, top=8000, pitch_line=True):
    """a sheet of spectrograms with the pitch drawn over: items = [(label, samples), ...], all to one time scale"""
    import matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as plt
    T = max(len(x) for _, x in items) / sr
    fig, ax = plt.subplots(len(items), 1, figsize=(w / 100, h * len(items) / 100), dpi=100, squeeze=False)
    for (l, x), a in zip(items, ax[:, 0]):
        f, t, S = sg.stft(x, sr, nperseg=600, noverlap=480, window='hann'); D = 20 * np.log10(np.abs(S) + 1e-6); k = f <= top
        a.imshow(D[k], origin='lower', aspect='auto', extent=[0, t[-1], 0, top / 1000], vmin=D.max() - 75, vmax=D.max(), cmap='magma'); a.set_xlim(0, T); a.set_yticks([0, 2, 4, 6]); a.tick_params(labelsize=7); a.set_ylabel(l, fontsize=8)
        if pitch_line:
            p = pitch(x, sr); q = np.where(p > 0, p, np.nan); b = a.twinx(); b.plot(np.arange(len(p)) * .01 + .02, q, color='#7df', lw=1.3); b.set_ylim(40, 420); b.set_yticks([100, 200, 300]); b.tick_params(labelsize=7); b.set_xlim(0, T)
    plt.subplots_adjust(left=.05, right=.97, top=.99, bottom=.05, hspace=.12); fig.savefig(path, pil_kwargs={'quality': 85} if path.endswith('jpg') else {}); plt.close(fig)

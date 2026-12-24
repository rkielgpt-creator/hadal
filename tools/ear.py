#!/usr/bin/env python3
"""The sound seat cannot hear, so it measures.
  tools/ear.py look  out.png name...      spectrogram sheet with loudness curve (names in build/snd/wav, or paths; wav, mp3, webm)
  tools/ear.py nums  name...              loudness, crest, attack, brightness, bands, what a phone speaker loses, stereo width
  tools/ear.py pitch name [t0 t1 ...]     note found at each time (or every .25 s) and how far off in cents
  tools/ear.py seam  name                 how well a loop meets itself
  tools/ear.py mix   file.wav             a whole scene over time: loudness, blows, phone speaker
  tools/ear.py mask  name name...         where layers cover one another
"""
import sys, os, json, subprocess, wave
import numpy as np
from scipy import signal as sg
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); W = R + '/build/snd/wav/'; SR = 44100
N_ = 'C C# D D# E F F# G G# A A# B'.split()
def find(n):
    for p in (n, W + n, W + n + '.wav'):
        if os.path.isfile(p): return p
    raise SystemExit('no ' + n)
def load(n):
    p = find(n)
    if p.endswith('.wav') and wave.open(p).getframerate() == SR:
        w = wave.open(p); a = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768; a = a.reshape(-1, w.getnchannels())
    else:
        b = subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout; a = np.frombuffer(b, np.float32).reshape(-1, 2)
    return a if a.shape[1] == 2 else np.repeat(a, 2, 1)
_sh = None
def kw(a, sr=SR):  # K-weighting
    f0, G, Q = 1681.97, 3.99984, .70717; K = np.tan(np.pi * f0 / sr); Vh = 10 ** (G / 20); Vb = Vh ** .49967; a0 = 1 + K / Q + K * K
    b = [(Vh + Vb * K / Q + K * K) / a0, 2 * (K * K - Vh) / a0, (Vh - Vb * K / Q + K * K) / a0]; c = [1, 2 * (K * K - 1) / a0, (1 - K / Q + K * K) / a0]; y = sg.lfilter(b, c, a, 0)
    f0, Q = 38.135, .50033; K = np.tan(np.pi * f0 / sr); a0 = 1 + K / Q + K * K; return sg.lfilter([1, -2, 1], [1, 2 * (K * K - 1) / a0, (1 - K / Q + K * K) / a0], y, 0)
def curve(a, win=.4, hop=.1):
    k = (kw(a) ** 2).sum(1); c = np.concatenate([[0], np.cumsum(k)]); w, h = int(win * SR), int(hop * SR); i = np.arange(0, max(1, len(k) - w + 1), h); j = np.minimum(i + w, len(k)); return -.691 + 10 * np.log10((c[j] - c[i]) / w + 1e-12)
def lufs(a):
    m = curve(a); g = m[m > -70]
    if not len(g): return -99.
    e = 10 ** (g / 10); r = 10 * np.log10(e.mean()) - 10; g = g[g > r]; return float(10 * np.log10((10 ** (g / 10)).mean()))
def phone(a):  # what a small speaker keeps
    s = sg.butter(3, 260, 'hp', fs=SR, output='sos'); s2 = sg.butter(1, 7500, 'lp', fs=SR, output='sos'); m = a.mean(1, keepdims=True); return np.repeat(sg.sosfilt(s2, sg.sosfilt(s, m, 0), 0), 2, 1)
def bands(m):
    f, P = sg.welch(m, SR, nperseg=min(len(m), 16384)); T = P.sum() + 1e-20; ed = [20, 60, 120, 250, 500, 1000, 2000, 4000, 8000, 20000]; return [round(10 * np.log10(P[(f >= a) & (f < b)].sum() / T + 1e-9)) for a, b in zip(ed, ed[1:])]
def nums(n):
    a = load(n); m = a.mean(1); pk = np.abs(a).max() + 1e-9; env = np.abs(sg.hilbert(m[:min(len(m), SR * 6)])); env = sg.sosfiltfilt(sg.butter(2, 60, fs=SR, output='sos'), env); p = env.max(); t10, t90 = np.argmax(env > .1 * p), np.argmax(env > .9 * p)
    f, P = sg.welch(m, SR, nperseg=min(len(m), 8192)); cen = (f * P).sum() / (P.sum() + 1e-20); fast = curve(a, .125, .03).max(); lf = phone(a); L, R_ = a[:, 0], a[:, 1]; cor = np.corrcoef(L, R_)[0, 1] if L.std() > 0 else 1
    print(f'{os.path.basename(n)[:22]:22} {len(m)/SR:6.2f}s  lufs {lufs(a):6.1f}  fast {fast:6.1f}  crest {20*np.log10(pk)-fast:5.1f}  attack {(t90-t10)/SR*1000:6.1f} ms  centre {cen:5.0f} Hz  phone {curve(lf,.125,.03).max()-fast:5.1f}  LR {cor:4.2f}  bands {bands(m)}')
def spec(m, W_=760, H=300, f0=30, f1=15000):
    n = 4096 if len(m) < SR * 4 else 8192; m = np.pad(m, (n // 2, n // 2 + 1)); idx = np.linspace(0, len(m) - n - 1, W_).astype(int); win = np.hanning(n); S = np.abs(np.fft.rfft(np.stack([m[i:i + n] * win for i in idx]), axis=1)).T; fr = np.geomspace(f1, f0, H); b = fr * n / SR; lo = np.clip((b * .994).astype(int), 0, S.shape[0] - 2); hi = np.maximum(lo + 1, (b * 1.006).astype(int) + 1); C = np.stack([S[a:c].max(0) for a, c in zip(lo, hi)]); d = 20 * np.log10(C + 1e-7); d -= d.max(); return np.clip((d + 75) / 75, 0, 1)
def look(out, names, cols=None):
    import cv2; ims = []
    for n in names:
        a = load(n); m = a.mean(1); im = cv2.applyColorMap((spec(m) * 255).astype(np.uint8), cv2.COLORMAP_INFERNO)
        for f in (55, 110, 220, 440, 880, 1760, 3520, 7040): y = int(300 * np.log(15000 / f) / np.log(15000 / 30)); cv2.line(im, (0, y), (7, y), (255, 255, 255), 1)
        T = len(m) / SR; stp = max(1, round(T / 12)) if T > 3 else .25
        for k in range(1, 60):
            x = int(k * stp / T * 760)
            if x < 760: cv2.line(im, (x, 294), (x, 299), (255, 255, 255), 1)
        c = curve(a, min(.4, .05 if T < 4 else .2), max(.01, T / 700)); pts = np.array([[int(i / max(1, len(c)) * 759), int(np.clip(-c[i] / 60, 0, 1) * 299)] for i in range(len(c))], np.int32); cv2.polylines(im, [pts], False, (120, 255, 120), 1, cv2.LINE_AA)
        cv2.putText(im, f'{os.path.basename(n)}  {T:.1f}s', (14, 20), cv2.FONT_HERSHEY_SIMPLEX, .55, (255, 255, 255), 1, cv2.LINE_AA); ims.append(im)
    cols = cols or (1 if len(ims) == 1 else 2); 
    while len(ims) % cols: ims.append(np.zeros_like(ims[0]))
    cv2.imwrite(out, np.vstack([np.hstack(ims[i:i + cols]) for i in range(0, len(ims), cols)]))
def f0at(m, t, win=.12, lo=28, hi=2200):
    i = int(t * SR); x = m[max(0, i):i + int(win * SR)]
    if len(x) < 1000 or np.abs(x).max() < 1e-4: return 0, 0
    x = x - x.mean(); n = 1 << int(np.ceil(np.log2(len(x) * 2))); X = np.fft.rfft(x * np.hanning(len(x)), n); ac = np.fft.irfft(np.abs(X) ** 1.0); ac = ac[:len(x)] / (ac[0] + 1e-12); w = np.fft.irfft(np.abs(np.fft.rfft(np.hanning(len(x)), n)) ** 2)[:len(x)]; a, b = int(SR / hi), min(len(x) - 2, int(SR / lo)); k = ac[a:b].copy(); pk = [j for j in range(1, len(k) - 1) if k[j] > k[j - 1] and k[j] >= k[j + 1]]
    if not pk: return 0, 0
    top = max(k[j] for j in pk); j = next(j for j in pk if k[j] > .86 * top) + a; y0, y1, y2 = ac[j - 1], ac[j], ac[j + 1]; j = j + .5 * (y0 - y2) / (y0 - 2 * y1 + y2 + 1e-12); return SR / j, float(y1)
def note(f): m = 69 + 12 * np.log2(f / 440); k = round(m); return f'{N_[k % 12]}{k // 12 - 1}{(m - k) * 100:+.0f}'
def pitch(n, ts):
    m = load(n).mean(1); ts = [float(t) for t in ts] or list(np.arange(.1, len(m) / SR - .1, .25)); print(n, '  '.join(f'{t:.2f}:{note(f)}({c:.2f})' if f else f'{t:.2f}:-' for t in ts for f, c in [f0at(m, t)]))
if __name__ == '__main__':
    k, a = sys.argv[1], sys.argv[2:]
    if k == 'look': look(a[0], a[1:])
    elif k == 'nums': [nums(n) for n in a]
    elif k == 'pitch': pitch(a[0], a[1:])
    elif k == 'mix':  # a long mix: loudness every few seconds, peaks, and what a phone leaves of it
        for n in a:
            x = load(n); c = curve(x, 3, 1); f = curve(x, .125, .05); q = curve(phone(x), 3, 1); print(os.path.basename(n), 'integrated %.1f LUFS, loudest blow %.1f, true peak about %.2f' % (lufs(x), f.max(), np.abs(sg.resample_poly(x[:min(len(x), SR*200)], 2, 1)).max())); print('  t  ', ' '.join(f'{i:4d}' for i in range(0, len(c), 5))); print('  3s ', ' '.join(f'{c[i]:4.0f}' for i in range(0, len(c), 5))); print('  max', ' '.join(f'{f[i*20:(i+5)*20].max():4.0f}' for i in range(0, len(c), 5))); print('  ph ', ' '.join(f'{q[i]:4.0f}' for i in range(0, len(c), 5)))
    elif k == 'mask':
        L = [load(n).mean(1) for n in a]; f = None
        for n, m in zip(a, L): f, P = sg.welch(m, SR, nperseg=16384); print(f'{n:18}', bands(m), 'lufs %.1f' % lufs(np.stack([m, m], 1)))

# a sheet of spectrograms: python3 sheet.py OUT.png NAME… (wavs in build/listen)
import sys, wave, numpy as np
from PIL import Image, ImageDraw
out, names = sys.argv[1], sys.argv[2:]
W, H, C = 300, 120, 5
R = (len(names) + C - 1) // C
im = Image.new('RGB', (C * W, R * (H + 14)), (12, 14, 18)); d = ImageDraw.Draw(im)
for i, n in enumerate(names):
    w = wave.open('build/listen/' + n + '.wav'); sr = w.getframerate(); ch = w.getnchannels()
    x = np.frombuffer(w.readframes(w.getnframes()), '<i2').astype(np.float32) / 32768
    if ch > 1: x = x.reshape(-1, ch).mean(1)
    N = 1024; hop = max(64, int(sr * 2.6 / W))
    x2 = np.concatenate([x, np.zeros(max(0, W * hop + N - len(x)), np.float32)])
    F = np.abs(np.stack([np.fft.rfft(x2[k * hop:k * hop + N] * np.hanning(N)) for k in range(W)], 1)) + 1e-6
    f = np.geomspace(60, 9000, H); idx = np.clip((f / sr * N), 0, N // 2 - 1); a = idx.astype(int)
    S = 20 * np.log10(F[a] * (1 - (idx - a))[:, None] + F[a + 1] * (idx - a)[:, None])
    S = np.clip((S - S.max() + 62) / 62, 0, 1)[::-1]
    c = np.stack([S ** 0.8 * 255, S ** 1.6 * 230, S ** 3 * 160 + 25 * S], -1).astype(np.uint8)
    px, py = (i % C) * W, (i // C) * (H + 14)
    im.paste(Image.fromarray(c), (px, py + 14)); d.text((px + 3, py + 1), f'{n}  {len(x)/sr:.2f}s', fill=(220, 220, 220))
im.save(out)

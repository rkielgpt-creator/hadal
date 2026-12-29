#!/usr/bin/env python3
"""python3 tools/keen.py shots/keen/fight 1 1:b 0.82 0.72 0.55 [--sheet shots/keen/fight.jpg --at 620,300 --crop 280x200]
How far is the picture at each share of the points from the whole one? For films made by tests/kit/keen.js (the same fight, the same moments, another size of the drawn picture).
The first size is the reference; a second film of it (1:b) says how much two films of the same thing differ by themselves. For each size, the mean over the moments of:
  fine   how much fine detail there is (what a point differs by from the mean of its nine), as a share of the reference: softness
  edges  the same where the reference has its strongest edges (the top twentieth): outlines of bodies, blades, the ground's grain
  ssim   likeness of structure in windows of seven points (1: the same picture)
  off    mean difference in brightness, of 255
--sheet: the same crop of one moment at every size side by side, to be looked at."""
import sys
import numpy as np
from PIL import Image

a = sys.argv[1:]
def opt(k, d=None):
    if k in a:
        i = a.index(k); v = a[i + 1]; del a[i:i + 2]; return v
    return d
sheet, at, crop, moment = opt('--sheet'), opt('--at'), opt('--crop', '280x200'), opt('--moment')
base, sizes = a[0], a[1:]
import glob, os, re
def films(k):
    return sorted(glob.glob(f'{base}_{k}_*.jpg'))
def luma(f):
    im = np.asarray(Image.open(f).convert('RGB'), dtype=np.float32)
    return im[..., 0] * 0.299 + im[..., 1] * 0.587 + im[..., 2] * 0.114
def box(y, n):
    # mean over n x n, same size (edges repeated)
    p = n // 2
    y = np.pad(y, p, mode='edge')
    c = np.cumsum(np.cumsum(y, 0), 1)
    c = np.pad(c, ((1, 0), (1, 0)))
    return (c[n:, n:] - c[:-n, n:] - c[n:, :-n] + c[:-n, :-n]) / (n * n)
def ssim(x, y, n=7):
    mx, my = box(x, n), box(y, n)
    vx, vy, cxy = box(x * x, n) - mx * mx, box(y * y, n) - my * my, box(x * y, n) - mx * my
    c1, c2 = (0.01 * 255) ** 2, (0.03 * 255) ** 2
    return float(np.mean(((2 * mx * my + c1) * (2 * cxy + c2)) / ((mx * mx + my * my + c1) * (vx + vy + c2))))
ref = films(sizes[0])
if not ref:
    sys.exit('no films at ' + base + '_' + sizes[0])
print(f'{"size":>6} {"fine":>6} {"edges":>6} {"ssim":>6} {"off":>5}   ({len(ref)} moments, against {sizes[0]})')
for k in sizes[1:]:
    rows = []
    for f in ref:
        g = f.replace(f'{base}_{sizes[0]}_', f'{base}_{k}_')
        if not os.path.exists(g):
            continue
        x, y = luma(f), luma(g)
        if x.shape != y.shape:
            continue
        hx, hy = np.abs(x - box(x, 3)), np.abs(y - box(y, 3))
        top = hx >= np.quantile(hx, 0.95)
        rows.append((hy.mean() / hx.mean(), hy[top].mean() / hx[top].mean(), ssim(x, y), np.abs(x - y).mean()))
    if rows:
        m = np.mean(rows, 0)
        print(f'{k:>6} {m[0]:6.3f} {m[1]:6.3f} {m[2]:6.3f} {m[3]:5.2f}')
if sheet:
    w, h = map(int, crop.split('x'))
    f0 = [f for f in ref if not moment or f.endswith(f'_{moment}.jpg')][-1]
    x0, y0 = map(int, at.split(',')) if at else (Image.open(f0).width // 2 - w // 2, Image.open(f0).height // 2 - h // 2)
    S = Image.new('RGB', (len(sizes) * (w + 4), h), (20, 20, 20))
    for i, k in enumerate(sizes):
        g = f0.replace(f'{base}_{sizes[0]}_', f'{base}_{k}_')
        if os.path.exists(g):
            S.paste(Image.open(g).convert('RGB').crop((x0, y0, x0 + w, y0 + h)), (i * (w + 4), 0))
    S.save(sheet, quality=95)
    print('sheet', sheet, 'of', os.path.basename(f0), 'sizes left to right:', ' '.join(sizes))

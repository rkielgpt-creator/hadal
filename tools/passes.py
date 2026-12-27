# python3 tools/passes.py [low|medium|high] [--size 1688x780] [--level 0]
# The passes of one frame from the main view on: target, format, size, texture samples per pixel, bytes read and written.
# An ESTIMATE, counted from the shaders and from R.resize; nothing here is measured on a phone.
#   samples   texture() calls per pixel of the pass (the cost in shader time)
#   read      what must come from memory: for every picture a pass samples, the smaller of (samples x pixels x bytes) and the
#             whole picture, since neighbouring pixels share their samples; plus what a tile GPU loads back into a target
#             that is drawn onto without being invalidated first (the way up of the glow, which blends)
#   written   what a tile GPU stores when the pass ends: every attachment that was not invalidated
# 'before' is main at 05f35cf, 'now' is this tree. The main pass is one layer of pixels: overdraw and its own textures are left out.
import math, sys
A = sys.argv[1:]
def opt(k, d):
    if '--' + k in A:
        i = A.index('--' + k); v = A[i + 1]; del A[i:i + 2]; return v
    return d
CW, CH = map(int, opt('size', '1688x780').split('x'))
LV = [(1, 1), (.8, .9), (.62, .75), (.48, .6), (.37, .5), (.28, .42)][int(opt('level', 0))]
Q = {'low': dict(px=.42e6, vd=5, steps=9, taa=0, up=None, hq=0), 'medium': dict(px=.85e6, vd=4, steps=14, taa=1, up=(.62, 1), hq=0), 'high': dict(px=2.1e6, vd=4, steps=22, taa=1, up=None, hq=1)}
B = {'D16': 2, 'RGBA16F': 8, 'R11F_G11F_B10F': 4, 'RGBA8': 4, 'D24': 4, 'R8': 1, 'RG16F': 4}
def sizes(q):
    def fit(f):
        s = min(1, math.sqrt(q['px'] * LV[0] * f / (CW * CH))); return max(64, round(CW * s)), max(64, round(CH * s))
    u = q['up']
    w, h = fit(u[0] if u else 1)
    W, H = fit(u[1]) if u else (w, h)
    w0, h0 = fit(1)
    return (w, h), (max(w, W), max(h, H)), (w0 // q['vd'], h0 // q['vd'])
def frame(q, now):
    d, s, v = sizes(q)
    up = s != d
    px = lambda t: t[0] * t[1]
    P = []  # name, target, format(s), size, [(source, source format, source size, samples per pixel)], load bytes
    def add(name, fmt, size, reads, load=0, taps=None):
        n = px(size)
        rd = sum(min(k * n * B[f], px(sz) * B[f]) for (_, f, sz, k) in reads) + load
        wr = sum(B[f] for f in fmt.split('+')) * n
        P.append((name, fmt, size, taps if taps is not None else sum(k for *_, k in reads), rd, wr))
    half = (d[0] // 2, d[1] // 2)
    add('main (one layer)', 'RGBA16F+D24', d, [])
    add('contact shade', 'R8', half, [('depth', 'D24', d, 9 if q['hq'] else .1)])
    add('light in the water', 'RGBA16F+RG16F', v, [('depth', 'D24', d, 1), ('shadow', 'D16', (1024, 1024), q['steps'])])
    add('its blur', 'RGBA16F', v, [('vol', 'RGBA16F', v, 15), ('way', 'RG16F', v, 19)])
    add('composite', 'RGBA16F', d, [('main', 'RGBA16F', d, 1), ('depth', 'D24', d, 5 if q['hq'] else 1), ('shade', 'R8', half, 4 if q['hq'] else 1), ('vol', 'RGBA16F', v, 4), ('way', 'RG16F', v, 4)])
    K = 9 if q['hq'] else 5
    if q['taa']:
        # the gathering: neighbours of the drawn picture, depth, the history; the smooth picture once more (before: always; now: where the past is thin, about a third)
        soft = (1 if not now else .35) if up else .02
        add('gathering (two outputs)', 'RGBA16F+RGBA16F', s, [('lit', 'RGBA16F', d, K + soft), ('depth', 'D24', d, 5), ('history', 'RGBA16F', s, 5 if up or q['hq'] else 1)])
    glow = 'R11F_G11F_B10F' if now else 'RGBA16F'
    c, src, sf = s, s, 'RGBA16F'
    for i in range(6):
        c = (max(2, c[0] >> 1), max(2, c[1] >> 1))
        add('glow down %d' % i, glow, c, [('shown' if i == 0 else 'glow', sf, src, 4 if i == 0 else 9)])
        src, sf = c, glow
    ch = [P[-6 + i][2] for i in range(6)]
    for i in range(5, 0, -1):
        add('glow up %d' % (i - 1), glow, ch[i - 1], [('glow', glow, ch[i], 4)], load=px(ch[i - 1]) * B[glow])
    cv = s if now else (CW, CH)
    if now and MERGED:
        add('grade and sharpen to canvas', 'RGBA8', cv, [('shown', 'RGBA16F', s, 11), ('glow', glow, ch[0], 1)])
    else:
        add('grade', 'RGBA8', s, [('shown', 'RGBA16F', s, 3), ('glow', glow, ch[0], 1)])
        add('FXAA and sharpen to canvas', 'RGBA8', cv, [('graded', 'RGBA8', s, 9)])
    return P
MERGED = True
tier = A[0] if A else 'medium'
q = Q[tier]
bef, aft = frame(q, False), frame(q, True)
print('%s, canvas backing %dx%d, level %s' % (tier, CW, CH, opt('level', 0)))
print('%-28s %-22s %-10s %7s %8s %8s   | before: %-10s %7s %8s %8s' % ('pass', 'format', 'size', 'samples', 'read MB', 'written', 'size', 'samples', 'read MB', 'written'))
def row(p):
    return ('%-10s %7.1f %8.2f %8.2f' % ('%dx%d' % p[2], p[3], p[4] / 1e6, p[5] / 1e6)) if p else ' ' * 36
names = [p[0] for p in bef]
for p in aft:
    if p[0] not in names: names.insert(len(names), p[0])
tot = [[0, 0], [0, 0]]
for n in names:
    a = next((p for p in aft if p[0] == n), None); b = next((p for p in bef if p[0] == n), None)
    for i, p in enumerate((a, b)):
        if p and not n.startswith('main'): tot[i][0] += p[4]; tot[i][1] += p[5]
    print('%-28s %-22s %s   | %s' % (n, (a or b)[1], row(a), row(b)))
print('%-28s %-22s %-10s %7s %8.2f %8.2f   | %-10s %7s %8.2f %8.2f' % ('after the main view', '', '', '', tot[0][0] / 1e6, tot[0][1] / 1e6, '', '', tot[1][0] / 1e6, tot[1][1] / 1e6))
print('read + written: now %.1f MB a frame, before %.1f MB (%.0f%% less); passes after the main view: now %d, before %d' % (sum(tot[0]) / 1e6, sum(tot[1]) / 1e6, 100 - 100 * sum(tot[0]) / sum(tot[1]), len(aft) - 1, len(bef) - 1))

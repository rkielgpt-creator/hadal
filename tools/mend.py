"""Faults of the published models that are put right when they are unpacked. The files in v/ stay as they are, and a model that is written anew
(docs/BAKER.md) takes its place without any of this."""
from itertools import accumulate


# Ondrel's rosary hung halfway between her breast and her hands, and the beads in the middle belonged half to the one hand and half to the other: they
# were drawn out into bars as soon as her hands left off praying. Every bead is whole now, and hangs from something. None of her legs was ever
# made, so their bones carry the string (src/foes/abbess_body.js): 14, 15 and 16 what hangs down from her hands, 17 the pearl it ends in, and
# 18 and 19 the loops under her wrists
BIG = {3.389: 0.031, 2.891: 0.032, 2.651: 0.0505}  # half as high as those beads are. The rest: 0.018


def rosary(w):
    if w['bones'] not in ((3, 23, 0, 0), (3, 25, 0, 0)) or w['weights'] != (143, 112, 0, 0):
        return None
    x, y, z = w['at']
    left = x > 0
    near = lambda *at: min(at, key=lambda q: abs(q - y) / BIG.get(q, 0.018))  # the middle of the bead it is a part of
    share = lambda a, b, u: ((a, b, 0, 0), (255 - round(u * 255), round(u * 255), 0, 0))
    if y < 2.455:
        return share(17, 0, 0)
    if abs(x) < 0.044 and z > 0.65:
        u = (3.13 - near(3.101, 3.048, 2.996, 2.943, 2.891, 2.84, 2.787, 2.736, 2.651, 2.581, 2.528, 2.476)) / 0.22
        i, f = int(u), u - int(u)
        if f < 0.5:
            return share(14 + i, 13 + i, 0.5 - f) if i else share(14, 0, 0)
        return share(14 + i, 15 + i, f - 0.5)
    if y > 3.085 and z > 0.65:
        return share(23 if left else 25, 14, (3.28 - near(3.26, 3.206, 3.155, 3.107)) / 0.18)
    if abs(x) > 0.165 and y > 3.0565 and z < 0.5265:
        up = near(3.6195, 3.5635, 3.505, 3.4465, 3.389, 3.331, 3.274, 3.2205, 3.168, 3.12, 3.0745)
        return share(3, 18 if left else 19, (3.67 - up) / 0.63)
    return share(18 if left else 19, 0, 0)


MENDS = {'abbess': {'abbess': rosary}}


def mend(pack, meta, raw):
    raw = bytearray(raw)
    for name, how in MENDS.get(pack, {}).items():
        m = meta[name]
        n, o = m['v'], m['off']
        # as src/core/gl.js reads them: places in 16 bits, each counted from the one before; bones and their weights in bytes, likewise
        at = []
        for a in range(3):
            lo, hi = raw[o + 2 * a * n : o + (2 * a + 1) * n], raw[o + (2 * a + 1) * n : o + (2 * a + 2) * n]
            at.append(accumulate(-((c + 1) >> 1) if c & 1 else c >> 1 for c in (p | q << 8 for p, q in zip(lo, hi))))
        step = m['ext'] / ((1 << m['pb']) - 1)
        rows = [o + (20 + a) * n for a in range(8)]
        held = [bytearray(c & 255 for c in accumulate(raw[r : r + n])) for r in rows]
        for i, p in enumerate(zip(*at)):
            if held[4][i] != 143:
                continue
            new = how({'at': [l + c * step for l, c in zip(m['lo'], p)], 'bones': tuple(h[i] for h in held[:4]), 'weights': tuple(h[i] for h in held[4:])})
            if new:
                for h, c in zip(held, new[0] + new[1]):
                    h[i] = c
        for r, h in zip(rows, held):
            raw[r : r + n] = bytes((a - b) & 255 for a, b in zip(h, b'\0' + h[:-1]))
    return bytes(raw)

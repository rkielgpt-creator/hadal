#!/usr/bin/env python3
"""Reads the written score out of baker/audio_score*.cpp and lists held melody notes that sit a semitone from a note of the chord under them.
Some are meant (the Chorister's cluster, Ondrel's E flat over D). The rest are wrong notes."""
import re, os, sys
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))) + '/baker/'
src = {k: open(f'{R}audio_score{k}.cpp').read() for k in '123456'}; P = {'a': 9, 'b': 11, 'c': 0, 'd': 2, 'e': 4, 'f': 5, 'g': 7}; N = 'C C# D Eb E F F# G Ab A Bb B'.split()
def bars(k, n):
    m = re.search(r'\b' + n + r' = (\{\{.*?\}\}\})', src[k]); return [(int(a), [int(x) for x in b.split(',')]) for a, b in re.findall(r'\{(\d+), \{([\d, ]+)\}\}', m[1])]
def notes(s, up=0):
    t = 0; o = []
    for w in s.replace('|', ' ').split():
        if w in ('pp', 'p', 'mp', 'mf', 'f', 'ff'): continue
        m = re.match(r'~?([a-g])([#b]?)(-?\d)?(?:/([\d.]+))?|~?r(?:/([\d.]+))?', w)
        if w.lstrip('~')[0] == 'r': t += float(w.lstrip('~').split('=')[0].rstrip('!')[2:] or 1); continue
        w = w.lstrip('~').split('=')[0].rstrip('!'); a, _, d = w.partition('/'); acc = 1 if a[1:2] == '#' else -1 if a[1:2] == 'b' and len(a) > 2 else 0; oc = int(a[2 if acc else 1:]); d = float(d or 1); o.append((t, d, 12 * (oc + 1) + P[a[0]] + acc + up)); t += d
    return o, t
def var(k, n):
    m = re.search(r'\*' + n + r' = "([^"]+)"', src[k]); return m[1]
def check(label, B, s, per, up=0, least=1.0):
    ns, T = notes(s, up); bad = []
    if abs(T - per * len(B)) > .45 * per: bad.append(f'length {T:g} beats, bars hold {per*len(B)}')
    for t, d, m in ns:
        b0 = t
        while b0 < t + d - 1e-6:
            k = int(b0 / per + 1e-6); end = min(t + d, (k + 1) * per); span = end - b0
            if k < len(B) and span >= least:
                pcs = {x % 12 for x in B[k][1]} | {B[k][0] % 12}; pc = m % 12
                if pc not in pcs and ((pc + 1) % 12 in pcs or (pc - 1) % 12 in pcs): bad.append(f'bar {k+1} beat {b0-k*per+1:g}: {N[pc]} for {span:g} against {" ".join(N[x] for x in sorted(pcs))}')
            b0 = end
    print(('ok   ' if not bad else 'LOOK ') + label); [print('       ', x) for x in bad]
S = {}
for k in src:
    for m in re.finditer(r'SOUND\("(\w+)"\)(.*)', src[k]): S[m[1]] = (k, m[2], re.findall(r'"((?:r/|pp|p|mp|mf|f|ff)[^"]*)"', m[2]))
A = lambda n, i: S[n][2][i]
for c, b in (('shoal_h1', 'SA'), ('shoal_h2', 'SB')):
    for i, v in enumerate(('top', 'mid', 'low', 'brass')): check(f'{c} {v}', bars('1', b), A(c, i), 4)
check('hermit_a theme', bars('1', 'HA'), A('hermit_a', 0), 4); check('hermit_b theme', bars('1', 'HB'), A('hermit_b', 0), 4)
check('ondrel_1a', bars('1', 'OA'), var('1', 'LULL_A'), 3); check('ondrel_1b', bars('1', 'OB'), re.search(r'\*LULL_B = "([^"]+)"', src['1'])[1], 3)
for c, b in (('ondrel_2a', 'PA'), ('ondrel_2b', 'PB')):
    for i, v in enumerate(('top', 'mid', 'low')): check(f'{c} {v}', bars('1', b), A(c, i), 4)
check('haul 1', bars('2', 'PA')[:4], var('2', 'HAUL1'), 6, least=2); check('haul 2', bars('2', 'PA')[4:], re.search(r'\*HAUL2 = "([^"]+)"', src['2'])[1], 6, least=2)
check('parish_h2 viol', bars('2', 'PB'), A('parish_h2', 0), 6, least=2); check('parish_h2 viol2', bars('2', 'PB'), A('parish_h2', 1), 6, least=2); check('parish_h2 men', bars('2', 'PB'), A('parish_h2', 2), 6, least=2); check('parish_h1 viol', bars('2', 'PA'), A('parish_h1', -1), 6, least=2)
check('ebb_1b song', bars('2', 'PB'), A('ebb_1b', 0), 6, least=2); check('ebb_1b descant', bars('2', 'PB'), A('ebb_1b', 1), 6, least=2)
for c, b in (('kelp_h1', 'KA'), ('kelp_h2', 'KB')):
    for i, v in enumerate(('flute', 'women', 'women2')): check(f'{c} {v}', bars('3', b), A(c, i), 7, least=2)
for v, b in (('VAEL_A', 'VA'), ('VESP_A', 'VA'), ('VAEL_B', 'VB'), ('VESP_B', 'VB')): check(v, bars('3', b), re.search(r'\*' + v + r' = "([^"]+)"', src['3'])[1], 3)
for c, b in (('vents_h1', 'FA'), ('vents_h2', 'FB')):
    for i, v in enumerate(('brass', 'men')): check(f'{c} {v}', bars('4', b), A(c, i), 4)
check('tamsin A', bars('4', 'TA'), var('4', 'TAM_A'), 4); check('tamsin B', bars('4', 'TB'), re.search(r'\*TAM_B = "([^"]+)"', src['4'])[1], 4)
for c, b in (('ossuary_h1', 'GA'), ('ossuary_h2', 'GB')):
    for i, v in enumerate(('trebles', 'altos', 'tenors')): check(f'{c} {v}', bars('5', b), A(c, i), 4)
G = re.search(r'act == 0 && !second.*?"(f r/3[^"]+)"', src['5'])[1]; check('marrow_1a tenor', bars('5', 'MG'), G, 3); G = re.search(r'act == 0 && second.*?"(f f#4/2[^"]+)"', src['5'])[1]; check('marrow_1b fiddles', bars('5', 'MG'), G, 3)
check('unsounded_h1', bars('6', 'UA'), A('unsounded_h1', 0), 4)
U = re.findall(r'if \(part == (\d)\)(.*)', src['6'])
for n, line in U:
    b = bars('6', ['U0', 'UB', 'U2', 'U3'][int(n)])
    for i, s in enumerate(re.findall(r'p\.L\("([^"]+)"', line)):
        if notes(s)[1] > 20: check(f'unsounded part {n} voice {i}', b, s, 4)

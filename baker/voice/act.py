#!/usr/bin/env python3
"""The performance: words + a mood for each side of every silence -> a finished dry reading.

The model reads the whole line, so it knows what it is saying, once for each mood in it. We keep from each reading the part that mood is for,
bend it (pace, pitch, weight on a word, how it ends), make the sound in one go, then cut the silences in by hand to the hundredth of a second.
"""
import re
import numpy as np
import speak as S, tongue

# manner: whose way of moving through a sentence (mix of the prosody halves of the model's voices; the sound of the voice is never touched by this)
# rate: pace against the actor's own · st: semitones up or down · rng: how far the pitch travels · db: effort · fall: how the last word ends (+ up, - down, in semitones)
# tail: length of the last syllable · air: share of breath in the voice · shake: unsteadiness · lean: how hard the marked words are leaned on
BASE = dict(manner=None, rate=1., st=0., rng=1., db=0., fall=0., tail=1., air=0., shake=0., lean=1., smile=0.)


def seg_of(say):
    """'There you are. [0.5] I’ve got your weight.' -> [('There you are.', .5), ('I've got your weight.', 0)]"""
    p = re.split(r'\s*\[([\d.]+)\]\s*', tongue.tidy(say)); return [(p[i], float(p[i + 1]) if i + 1 < len(p) else 0.) for i in range(0, len(p), 2)]


def smooth(x, a, b):
    t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)


def plan(m, actor, segs, moods, rng, row=0, wob=.12, carrier=None):
    """one reading. segs: [words, ...] as made by tongue.words. Returns the arrays the voice needs, and where every word lies"""
    toks, own = [0], [(-1, -1, 0)]  # own: (segment, word, kind) kind 0 silence 1 vowel 2 consonant 3 stop
    for k, ws in enumerate(segs):
        for j, (w, ph, after, wt) in enumerate(ws):
            strong = False
            for c in ph:
                if c not in S.VOCAB: continue
                if c in 'ˈ': strong = True
                toks.append(S.VOCAB[c]); own.append((k, j, 4 if c in S.VOW and strong else 1 if c in S.VOW else 5 if c in 'ˈˌ' else 6 if c == 'ː' else 2))
                if c in S.VOW: strong = False
            for c in (after if after.strip() or j < len(ws) - 1 else ' '):
                if c in S.VOCAB: toks.append(S.VOCAB[c]); own.append((k, j, 3))
        if toks[-1] != 16 and k < len(segs) - 1: toks.append(16); own.append((k, len(ws) - 1, 3))
    toks.append(0); own.append((len(segs), -1, 0)); O = np.array(own); n = len(toks) - 2
    out = dict(du=[], f=[], n=[], t=[], who=[]); spans = {}; at = 0; cache = {}
    for k, md in enumerate(moods):
        md = {**BASE, **md}; mix = dict(md['manner'] or actor['manner'])
        if wob: mix = {v: x * np.exp(rng.normal(0, wob * 2)) for v, x in mix.items()}
        st = m.style(mix, n + row); dur, d, t = m.front(toks, st); dur = dur[0].astype(float); here = O[:, 0] == k; snd = here & (O[:, 2] != 3) & (O[:, 2] != 0)
        # pace: vowels give and take more than consonants, as they do in people
        syl = max(1, int(((O[:, 2] == 1) | (O[:, 2] == 4))[here].sum())); sec = dur[snd].sum() * .025; want = actor['rate'] * md['rate']; g = np.clip((syl / sec) and (syl / want) / sec, .72, 1.45)
        if syl < 4: g = 1 + (g - 1) * .5  # a word on its own is always slow; do not squeeze it into the pace of a sentence
        mul = np.ones(len(dur)); mul[snd] = g ** .8; mul[here & np.isin(O[:, 2], (1, 4, 6))] = g ** 1.15
        nw = len(segs[k])
        for j, w in enumerate(segs[k]):
            if w[3] > 0: q = here & (O[:, 1] == j); mul[q & np.isin(O[:, 2], (4, 6))] *= 1 + .16 * md['lean']; mul[q & (O[:, 2] == 2)] *= 1 + .08 * md['lean']
        lastv = np.where(here & np.isin(O[:, 2], (1, 4)))[0]
        if len(lastv): mul[lastv[-1]:np.where(snd)[0][-1] + 1] *= md['tail']
        if k == 0: mul[0] = 0; dur[0] = 14; mul[0] = 1
        q = here & (O[:, 2] == 3); inner = q & (O[:, 1] < nw - 1); mul[inner] *= actor.get('gap', 1.)
        c = np.cumsum(np.maximum(dur * mul, .6)); e = np.round(c).astype(int); du = np.maximum(1, np.diff(np.concatenate([[0], e])))
        f, en = m.tune(d, du, st); st0 = np.cumsum(np.concatenate([[0], du]))
        keep = np.where(here | (O[:, 0] == -1) * (k == 0) | (O[:, 0] == len(segs)) * (k == len(segs) - 1))[0]; a, b = st0[keep[0]], st0[keep[-1] + 1]
        # melody
        F = f.copy(); v = smooth(F, 45, 80); sel = np.zeros(len(F), bool); idx = np.where(snd)[0]; sel[2 * st0[idx[0]]:2 * st0[idx[-1] + 1]] = True; vv = sel & (F > 70)
        L = 12 * np.log2(np.maximum(F, 1) / actor['hz']); med = np.median(L[vv]) if vv.any() else 0; r = md['rng'] * actor['rng']; sd = L[vv].std() if vv.any() else 0
        if sd * r > 5.2: r = 5.2 / sd
        Lx = np.clip(L - med, -13, 13) * r + md['st']; T = np.arange(len(F))
        for j, w in enumerate(segs[k]):
            q = np.where(here & (O[:, 1] == j) & (O[:, 2] == 4))[0]
            if not len(q): q = np.where(here & (O[:, 1] == j) & (O[:, 2] == 1))[0]
            if len(q) and w[3]:
                x0, x1 = 2 * st0[q[0]], 2 * st0[q[0] + 1]; cen = x0 + .42 * (x1 - x0); wd = max(7, .75 * (x1 - x0)); bump = np.exp(-((T - cen) / wd) ** 2 / 2)
                Lx += bump * (1.7 * md['lean'] if w[3] > 0 else -1.1); en = en + bump * (.28 * md['lean'] if w[3] > 0 else -.3) * (en > 0)
        if len(lastv) and md['fall']:
            q = np.where(here & (O[:, 2] == 4))[0]; q = q[-1] if len(q) else lastv[-1]; x0 = 2 * st0[q] + .35 * 2 * du[q]; x1 = 2 * st0[idx[-1] + 1]; Lx += md['fall'] * smooth(T, x0, max(x1 - 2, x0 + 6))
        tt = T * .0125; drift = sum(rng.normal(0, .16) * np.sin(2 * np.pi * (h * tt + rng.random())) for h in (.31, .57, .9, 1.7)); Lx += drift
        if md['shake']: ph = np.cumsum(5.4 + 1.1 * np.sin(2 * np.pi * (.7 * tt + rng.random()))) * .0125 * 2 * np.pi; Lx += md['shake'] * .55 * np.sin(ph); en = en + md['shake'] * .16 * np.sin(ph + .8) * (en > 0)
        F = actor['hz'] * 2 ** (Lx / 12) * v + F * (1 - v)
        en = en + (md['db'] + actor.get('db', 0)) / 8.686 * smooth(en, -3, 1)
        out['f'].append(F[2 * a:2 * b]); out['n'].append(en[2 * a:2 * b]); out['du'].append(du[keep]); out['t'].append(t[:, :, keep])
        spans[k] = (at + st0[idx[0]] - a, at + st0[idx[-1] + 1] - a); out.setdefault('w', []).append([(segs[k][j][0], at + st0[np.where(here & (O[:, 1] == j))[0][0]] - a, at + st0[np.where(here & (O[:, 1] == j) & (O[:, 2] != 3))[0][-1] + 1] - a) for j in range(nw)])
        at += b - a
        x = Lx[vv]; k90 = max(3, int(len(x) * .12)); out['who'].append(dict(syl=syl, rate=syl / ((spans[k][1] - spans[k][0]) * .025), sd=float(x.std()) if len(x) else 0, med=float(np.median(x)) if len(x) else 0, end=float(x[-k90:].mean() - np.median(x)) if len(x) > 6 else 0, hi=float(np.percentile(x, 97)) if len(x) else 0,
            peak=[(segs[k][j][3], float(np.max(np.where(vv[2 * st0[(z := np.where(here & (O[:, 1] == j))[0])[0]]:2 * st0[z[-1] + 1]], Lx[2 * st0[z[0]]:2 * st0[z[-1] + 1]], -30), initial=-30))) for j in range(nw)], want=md))
    return dict(f=np.concatenate(out['f']), n=np.concatenate(out['n']), du=np.concatenate(out['du']), t=np.concatenate(out['t'], 2), spans=spans, words=out['w'], stat=out['who'])


def judge(p):
    """how close a reading came to what was asked, before any sound is made. Smaller is better"""
    c = 0
    for s in p['stat']:
        w = s['want']; c += 1.2 * max(0, 2.0 * w['rng'] - s['sd']) ** 1.0 * .5 + .5 * max(0, s['hi'] - 9)
        up = [h for k, h in s['peak'] if k > 0 and h > -20]; rest = [h for k, h in s['peak'] if k <= 0 and h > -20]
        if up and rest: c += .5 * max(0, np.max(rest) - np.max(up) + .5)  # the word that matters should be the top of the line
        if w['fall'] < 0: c += .25 * max(0, s['end'] + 2.0)
        if w['fall'] > 0: c += .4 * max(0, .5 - s['end'])
    return c / len(p['stat'])


def render(m, actor, p, air=0., sound=None):
    mix = dict(sound or actor['sound'])
    if air: w = sum(mix.values()); mix = {k: x * (1 - air) for k, x in mix.items()}; mix['af_nicole' if actor['hz'] > 135 else 'af_nicole'] = mix.get('af_nicole', 0) + air * w
    return m.voice(p['t'], p['du'], p['f'], p['n'], m.style(mix, len(p['du']) - 2))


def trim(x, sr=24000, head=.012, tail=.09, floor=-44):
    """from the first sound to the last, with the ends let down softly"""
    h = sr // 400; e = np.sqrt(np.convolve(x * x, np.ones(2 * h + 1) / (2 * h + 1), 'same')); on = np.where(e > e.max() * 10 ** (floor / 20))[0]
    if not len(on): return x
    a, b = max(0, on[0] - int(head * sr)), min(len(x), on[-1] + int(tail * sr)); y = x[a:b].copy(); i, o = min(len(y) // 4, int(.008 * sr)), min(len(y) // 3, int(tail * sr))
    y[:i] *= np.sin(np.linspace(0, np.pi / 2, i)) ** 2; y[-o:] *= np.cos(np.linspace(0, np.pi / 2, o)) ** 2; return y


def cut(x, p, pauses):
    """the reading in pieces, one for each side of a silence"""
    out = []; ks = sorted(p['spans']); H = S.HOP
    for i, k in enumerate(ks):
        a, b = p['spans'][k]; lo = a - 5 if i == 0 else max(a - 5, (p['spans'][ks[i - 1]][1] + a) // 2 + 1); hi = b + 9 if i == len(ks) - 1 else min(b + 9, (b + p['spans'][ks[i + 1]][0]) // 2 + 1)
        out.append(trim(x[max(0, lo * H):max(0, hi * H)]))
    return out


def join(parts, pauses, sr=24000):
    out = []
    for i, x in enumerate(parts):
        out.append(x)
        if i < len(parts) - 1: out.append(np.zeros(max(0, int(sr * (pauses[i] - .05))), np.float32))
    return np.concatenate(out)

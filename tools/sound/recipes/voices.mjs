// Creatures again: up to 0.7 most of them had one way to take notice, to wind up, to reel and to die. Here are the others, out of the same throats, ropes and
// bells (kit.mjs), each with another length, pitch, vowel and turn. What warns of a blow keeps its shape, so that whoever knows the old one knows these too.
// anew: the old takes were too dull to be heard in a fight, and these stand in for them.
import * as K from '../kit.mjs';
const { seed, rr, pts, arc, swell, sweep, hump, dec, fade, rise, mid, throats, cry, one, sing, score, up, held, inhale, exhale, mouthed, bowed, whoosh, cloth, silt, bubbles, grains, rattle, knock, slip, rope, pluck, glass, bell, plateM, bank, blow, thump, tick, tone, nz, lpf, hpf, norm, addb, peak, lay, done, m2f, clang, squelch, strain, creak, within, slosh, links, cracked, drip, rev, SR } = K,
  k = K.K,
  { max, min, abs, exp, sin, PI } = Math;

// how near it stands: how much of the few metres round it is heard
export const say = (near, f, low) => (r, i) => {
    seed('again ' + r());
    return done(f(i), near, low);
  },
  fall = (d, a, b) => pts([0, a], [d, b]),
  crack = (d, lo, hi, end) => pts([0, lo], [d * 0.3, lo + 2], [d * 0.36, hi], [d * 0.65, hi - 1], [d, end]), // the voice breaks upward
  two = d => t => max(swell(0.03, d * 0.38, 0.5)(t), swell(0.05, d * 0.6, 0.5)(t - d * 0.4)), // twice in one breath
  grow = d => t => 0.3 + (0.7 * t) / d;

// the Brine Chorister: three throats, a semitone and a tritone apart, that were taught one psalm
export const chor = (d, m, vow, o) => ({ type: 1, d, m, vow, breath: 0.35, eff: 0.7, size: 1.02, ...o }),
  psalm = (line, bpm = 62) => {
    const x = { type: 1, breath: 0.5, effort: 0.22, vib: 0.08, glide: 0.2 };
    return lay([sing(score(line, bpm, 0.1), x), 0.6, 0, -0.3], [sing(up(score(line, bpm, 0.16), 1.04), x), 0.34, 0, 0.3], [bubbles(2.4, 8, 300, 900, k(1)), 0.08, 0, 0]);
  };

// the Tolling Hermit: a voice that lives in a cracked bell
const herm = (d, m, vow, o, at = [0, 0.7, 7], ring = 0.45) => within(one(throats({ type: 3, size: 0.78, d, m, vow, breath: 0.5, eff: 0.85, wet: 0.35, ...o }, at)), 110, 1.1, ring);

// Ondrel, the Hadal Abbess: calm and enormous; when she strikes it is a word
const ond = (l, effort) => {
  const s = new K.St();
  [0, -5, -12, 1.02].forEach((p, i) => s.put(sing(up(l, p, 0.012 * i), { type: i === 2 ? 2 : i === 1 ? 1 : 0, effort, breath: 0.12, vib: 0.12, glide: 0.12, size: 0.92 }), i === 3 ? 0.3 : 0.62, 0, [0, -0.45, 0.45, 0.1][i]));
  for (const n of l) s.put(glass(m2f(n.m + 24), min(2, n.d * 2)), 0.05 * n.v, n.t, rr(-0.5, 0.5));
  return s;
};

// the Gleaner: a net has no throat. Rope, corks, glass floats with a last breath in each, and a great many hands
export const some = (n, dens, f) => Array.from({ length: n }, () => {
    let t = 0;
    for (let i = 0; i < 20; i++) {
      t = K.rn();
      if (K.rn() < dens(t)) break;
    }
    return f(t);
  }),
  heap = l => l.reduce((o, [x, g, at]) => addb(o, x, g, at), new Float32Array(0)),
  hands = (d, n, dens) => heap(some(n, dens, t => [knock('flesh', rr(0.35, 0.8), rr(0.0008, 0.002)), rr(0.3, 1), t * d])),
  floats = (d, n, dens) => addb(rattle('glass', d, n, 1.6, 3, dens, 0.0008), rattle('hollow', d, n, 0.28, 0.45, dens, 0.0009), 0.8),
  gasps = (d, n, into, dens) => heap(some(n, dens, t => [into ? inhale(rr(0.2, 0.5), 1, rr(0.85, 1.5)) : exhale(rr(0.26, 0.65), 1, rr(0.85, 1.5)), rr(0.3, 1), t * d]));

// the Stilt Mourner: two mended oars, a dry coat, and somebody asleep in a jar of the old sea
export const jar = (x, open = 0) => {
    const y = lpf(x.slice(), 620 + 3000 * open);
    return addb(y, norm(bank(x, [[388, 0.5, 0.02], [1010, 0.4, 0.012], [1740, 0.3, 0.008], [2900, 0.2, 0.004]], x.length / SR + 0.4), peak(y)), 0.35);
  },
  oar = (s, hard = 0.0008) => addb(knock('hollow', s * 0.8, hard), knock('wood', s * 1.3, hard * 0.6), 0.8);

// Saint Ebb: a ship at anchor that somebody gave a face. He is mostly rope, chain, and timber that is nearly a word
const anchor = (d, n, dens, s = 1.8) => {
    const b = rattle('iron', d, n, s * 0.6, s * 1.5, dens, 0.0007);
    return addb(b, norm(rattle('hollow', d, max(2, Math.trunc(n / 3)), s * 0.5, s * 0.8, dens, 0.002), peak(b)), 0.4);
  },
  timber = (d, r0, r1, vow, size = 3, p = 0.5, chaos = 0.09) => {
    const x = creak(d, size, sweep(r0, r1, d), hump(p, d), chaos);
    return addb(norm(mouthed(x, vow, 3, 0.7, 1.1, 0.25)), norm(x), 0.5);
  };

// the Hollow Fathomer: his own noises, gone sour, in a helm with nothing in it but a mouth
export const hel = (d, f0, vow, rough, eff, breath, bend, cut = 2100) => {
  const x = cry({ type: 3, d, m: 69 + 12 * Math.log2(f0 / 440), vow, eff, breath, bend, rough: k(rough), loud: swell(0.03, d, 0.5) }),
    r = bank(x, [[520, 0.06, 0.05], [760, 0.05, 0.035], [1330, 0.04, 0.02], [2100, 0.03, 0.012], ...(cut > 2100 ? [[3150, 0.03, 0.012]] : [])], x.length / SR + 0.1);
  return lpf(addb(x, norm(r), 0.8), cut);
};

// the Lantern Widow
export const wid = (d, m, vow, o) => ({ type: 1, size: 0.72, d, m, vow, breath: 0.5, eff: 0.5, wet: 0.3, vib: 0.15, ...o }),
  sob = (d, rate) => t => swell(0.05, d, 0.5)(t) * (0.35 + 0.65 * abs(sin(PI * rate * t)) ** 0.7),
  // and the man behind her. His mouth is grown into her back, and there is water in him
  hus = (d, m, vow, bend, eff = 0.7) => addb(lpf(throats({ type: 3, size: 1.12, d, m, vow, breath: 0.95, eff, wet: 0.8, vib: 0.04, bend, loud: swell(0.05, d, 0.5), rough: k(0.55) }, [0, 0.35, -12], 0.3), 1300), norm(bubbles(d, Math.trunc(d * 34), 160, 620, fade())), 0.16);

// Haul Hounds: mooring ropes that were good dogs
export const bark = (d, size, r0, r1, q = 1) => {
    const x = slip(d, sweep(r0, r1, d), hump(0.25, d), 0.22);
    return hpf(mouthed(addb(x, nz(d, hump(0.2, d, 1.5), k(900), 0.8), peak(x) * 0.5), 'oau', 2, size, q, 0.2), 160);
  },
  growl = (d, r, vow, size = 1.1) => mouthed(slip(d, r, hump(0.6, d), 0.15, 0.0012), vow, 3, size),
  howl = (line, bpm, size, vow = 'uoou') => mouthed(bowed(score(line, bpm), { kind: 3, press: 0.82, bite: 0.2, vib: 0.3, vrate: 4.2, air: 1.5, glide: 0.7 }), vow, 3, size, 1.2, 0.3);

// the Mantle Fencer: a thin blade, a wet coat, and skin that ticks as it changes
export const skin = (d, n, f0, f1) => heap(Array.from({ length: n }, (_, i) => [tick(f0 * (f1 / f0) ** (i / n) * rr(0.93, 1.07), 0.004), rr(0.4, 1), (i / n) * d + rr(0, 0.004)])),
  steel = (f, d, hard = 0.00015) => bank(blow(hard, 0.3), [[f, d, 0.5], [f * 1.51, d * 0.9, 0.8], [f * 2.31, d * 0.7, 0.8], [f * 3.42, d * 0.5, 0.6], [f * 4.77, d * 0.35, 0.4], [f * 6.1, d * 0.22, 0.3]], d * 1.1);

// the Slag Penitent: a sinner cast in bell metal
export const pen = (d, m, vow, o) => ({ type: 3, d, m, vow, breath: 0.25, eff: 0.6, ...o }),
  bronze = (x, f = 196, g = 0.6) => within(x, f, 0.7, g),
  // metal that is made to bend: it groans, and grit falls out of it
  groan = (d, r0, r1, f0) => bank(slip(d, sweep(r0, r1, d), hump(0.8, d), 0.12, 0.0004), plateM(f0, 34, 1.5, 0.35, 5200), d + 0.3),
  cinders = (d, n) => heap(some(n, rise(), t => [tick(rr(2400, 5600), 0.01), rr(0.2, 1), t * d]));

export default {
  foe_chorister: {
    choristerNotice: {
      n: 3,
      from: 3,
      lufs: -15,
      make: say(0.1, i => {
        const [d, m, vow, bend, loud, at] = [
          [1.2, 62, 'oea', crack(1.2, -3, 4, -2), swell(0.1, 1.2, 0.35), [0, 1, 6]],
          [1.65, 57, 'uao', pts([0, -3], [0.4, 0], [0.62, -4], [0.9, 2], [1.65, -6]), two(1.65), [0, 1, 6, -6]],
          [1.05, 64, 'iea', pts([0, -7], [0.3, 1], [1.05, -1]), swell(0.16, 1.05, 0.3), [0, 1, 6, -5]],
        ][i];
        return lay([throats(chor(d, m, vow, { bend, loud, rough: pts([0, 0.1], [d * 0.45, 0.65], [d, 0.3]) }), at, 0.4), 0.9], [inhale(0.3, 1, 1.1), 0.15]);
      }),
    },
    choristerWind: {
      n: 3,
      from: 3,
      lufs: -21,
      make: say(0.1, i => {
        const d = [0.64, 0.78, 0.86][i];
        // the third breathes in twice, and the note is an open one
        return lay([inhale([0.6, 0.6, 0.26][i], 1, [1.1, 0.98, 1.2][i]), 0.7], ...(i > 1 ? [[inhale(0.5, 1, 1.02), 0.75, 0.34]] : []), [throats(chor(d, [57, 53, 59][i], ['oe', 'ua', 'oa'][i], { bend: i > 1 ? pts([0, -2], [0.3, 0], [0.42, -1], [d, 6]) : sweep(1, [5, 8][i], d), loud: grow(d), eff: 0.5, rough: k(0.25 * i) }), i > 1 ? [0, 1, 6] : [0, 1], 0.3), 0.6, 0.1], [rope(0.5, sweep(40, 130, 0.5), rise()), 0.14, 0.1]);
      }),
    },
    choristerAtk: {
      n: 3,
      from: 5,
      lufs: -15,
      make: say(0.1, i => {
        const [d, m, vow, bend, loud] = [
          [0.78, 59, 'oae', arc(4, 2.5, 7, 0.78), two(0.78)],
          [0.5, 62, 'ea', fall(0.5, 3, -4), swell(0.02, 0.5, 0.6)],
          [0.72, 54, 'ao', crack(0.72, -2, 4, -5), swell(0.05, 0.72, 0.45)],
        ][i];
        return lay([throats(chor(d, m, vow, { bend, loud, rough: k(rr(0.4, 0.65)), eff: 0.85 }), i === 1 ? [0, 1.1] : [0, 1, 6], 0.35), 1]);
      }),
    },
    choristerHeavy: {
      n: 2,
      from: 3,
      lufs: -13,
      make: say(0.1, i => {
        const d = [1.2, 0.95][i];
        return lay([throats(chor(d, [55, 50][i], ['oae', 'aue'][i], { bend: i ? arc(6, 4, 9, d) : crack(d, -3, 5, -6), loud: i ? swell(0.06, d, 0.5) : two(d), rough: k(0.7), eff: 1 }), i ? [0, 1, 7, 13] : [0, 1, 6, 12], 0.4), 1], [nz(d * 0.8, hump(0.4, d * 0.8), k(1300), 1), 0.12]);
      }),
    },
    choristerHurt: {
      n: 4,
      from: 5,
      lufs: -16,
      make: say(0.1, i => {
        const [d, m, vow, bend, wet] = [
          [0.3, 64, 'ie', fall(0.3, 1, -7), 0.3],
          [0.5, 60, 'oau', pts([0, 0], [0.08, 4], [0.5, -7]), 0.8],
          [0.36, 66, 'ea', crack(0.36, -4, 2, -3), 0.5],
          [0.42, 58, 'a', fall(0.42, 4, -3), 0.7],
        ][i];
        return lay([throats(chor(d, m, vow, { bend, loud: i === 1 ? two(d) : swell(0.012, d, 0.6), rough: k(rr(0.45, 0.8)), wet }), i === 2 ? [0, 1.1, 6] : [0, 1.1], 0.3), 1]);
      }),
    },
    choristerStagger: {
      n: 2,
      from: 2,
      lufs: -14,
      make: say(0.1, i => {
        const d = [1.35, 0.95][i];
        return lay([throats(chor(d, [62, 56][i], ['eao', 'oua'][i], { bend: i ? pts([0, 0], [0.12, 5], [d, -8]) : pts([0, 4], [0.35, -1], [0.55, 1], [d, -11]), loud: i ? swell(0.02, d, 0.6) : two(d), rough: k(0.6), wet: 0.75 }), [0, 1, 6], 0.4, 0.06), 1], [cloth(0.6, hump(0.6, 0.6), 1), 0.22, 0.35], [knock('flesh', 1.2, 0.003), 0.25, d * 0.7]);
      }),
    },
    choristerDie: {
      n: 4,
      lufs: -14,
      anew: true,
      make: say(0.15, i => {
        const s = new K.St();
        for (let j = 0; j < 3; j++) {
          // 0, 1: all three at once. 2: they go out one after another. 3: the last one finds its note of the psalm, and loses it
          const d = [[1.7, 2.1, 2.5], [1.55, 1.9, 2.4], [2.5, 1.2, 1.9], [1.1, 1.5, 2.9]][i][j],
            m = [[61, 60, 54], [57, 63, 52], [58, 64, 52], [60, 61, 64]][i][j],
            last = i === 3 && j === 2;
          s.put(cry(chor(d, m, ['eau', 'aou', ['eou', 'iau', 'aou'][j], 'oau'][i], { bend: last ? pts([0, -2], [0.6, 0], [1.6, 0], [2.9, -12]) : pts([0, i < 2 ? 1 : 2], [0.45, 0], [d, -9 - 2 * j]), loud: swell(0.05, d, last ? 0.45 : 0.7), wet: 0.8, rough: pts([0, 0.3], [d, last ? 0.4 : 0.85]) })), 0.6, j * [0.16, 0.05, 0.22, 0.1][i], j * 0.35 - 0.35);
        }
        return lay([s, 1], [bubbles(1.8, 60, 320, 1500, rise()), 0.3, 0.7, 0], [exhale(1.3, 1, 1), 0.2, [1.9, 1.8, 1.8, 2.5][i], 0]);
      }),
    },
    // a drowned man in a wet shirt
    choristerFall: { n: 3, lufs: -20, make: say(0.1, i => lay([thump([88, 78, 96][i], 0.16, 0.5), 1], [knock('flesh', [2, 2.4, 1.7][i], 0.004), 0.7], [knock('flesh', 1.3, 0.003), 0.45, [0.1, 0.16, 0.07][i]], [cloth(0.5, hump(0.14, 0.5), 1), 0.7], [squelch(0.35, 12, 260, 900), 0.35, 0.02], [bubbles(0.6, 12, 300, 1200, fade()), 0.14, 0.05])) },
    choristerIdle: { n: 2, from: 5, lufs: -31, make: say(0.2, i => psalm(['p c4/.9=dun ~e4/.7=a ~d4/.5=le ~b3/1.7=ren', 'p b3/.6=lun ~b3/.6=va ~e4/1.1=so ~c4/1.6=mi'][i])) },
    choristerCall: {
      n: 1,
      from: 2,
      lufs: -18,
      make: say(0.2, () => {
        const x = { type: 1, breath: 0.3, effort: 0.6, vib: 0.15, glide: 0.16 },
          l = score('mf b3/.8=va ~c4/.6=le ~e4/1.4=ren | f4/.5=so ~e4/.5=ma ~b3/2.6=sun', 72, 0.1);
        return lay([sing(l, x), 0.7, 0, -0.3], [sing(up(l, 1, 0.04), x), 0.5, 0, 0.3], [sing(up(l, -5.9, 0.02), x), 0.4, 0, 0]);
      }),
    },
  },
  foe_hermit: {
    hermitWind: {
      n: 2,
      from: 2,
      lufs: -18,
      make: say(0.12, i => {
        const d = [1, 0.8][i];
        return lay([herm(d, [30, 35][i], ['uoa', 'ou'][i], { bend: sweep(1, [11, 7][i], d), loud: grow(d), rough: k(0.9), eff: 1 }, [0, 0.6], 0.35), 1], [strain(d * 0.9, 2.2, 20, [70, 95][i]), 0.35], [rattle('iron', d * 0.9, 12, 1, 2.2, rise()), 0.2]);
      }),
    },
    hermitCry: { n: 2, from: 3, lufs: -12, make: say(0.12, i => { const d = [1.5, 1.05][i]; return herm(d, [34, 39][i], ['uoa', 'ae'][i], { bend: i ? crack(d, -4, 6, -4) : arc(6, 6, 8, d), loud: i ? swell(0.04, d, 0.5) : two(d), rough: k(0.85), eff: 1 }); }) },
    hermitAtk: { n: 2, from: 4, lufs: -15, make: say(0.12, i => { const d = [0.75, 0.5][i]; return herm(d, [40, 34][i], ['ao', 'uoa'][i], { bend: i ? fall(d, 5, -3) : arc(4, 5, 5, d), loud: i ? swell(0.02, d, 0.6) : two(d), rough: k(0.75), eff: 1 }, [0, 0.7, 7], 0.35); }) },
    hermitHurt: { n: 2, from: 4, lufs: -15, make: say(0.12, i => { const d = [0.55, 0.38][i]; return herm(d, [38, 45][i], ['oau', 'ea'][i], { bend: i ? fall(d, 5, -4) : pts([0, 0], [0.1, 5], [d, -7]), loud: swell(0.01, d, 0.6), rough: k(0.75) }, [0, 0.7, 7], 0.4); }) },
    leapHermit: { n: 2, from: 2, lufs: -15, make: say(0.1, i => lay([whoosh([0.62, 0.48][i], [380, 520][i], 110, 0.5, 1.3, 1.3), 0.9], [knock('flesh', 2, 0.003), 0.5], [knock('flesh', 1.5, 0.002), 0.35, 0.05], [strain(0.45, 2, 34, [90, 60][i]), 0.35], [rattle('bone', 0.3, 5, 0.6, 1.2, fade()), 0.15])) },
    bellSlam: {
      n: 2,
      from: 2,
      lufs: -8,
      make: say(0.15, i => lay([cracked([117, 131][i], 4.4, 0.0005, [0.5, 0.35][i]), 0.8], [thump([42, 50][i], 0.8, 0.7), 1], [nz(0.5, dec(0.35, 0.001), sweep(2400, 260, 0.3), 0.7, 'lp'), 0.5], [rattle('stone', [1.2, 0.8][i], 70, 0.3, 1.5, fade(1.6)), 0.38, 0.03], [knock('iron', 3.2, 0.0006), 0.3]), 1.5),
    },
  },
  foe_abbess: {
    abbessAtk: { n: 2, from: 5, lufs: -14, make: say(0.2, i => ond(score(['ff e5/.5=dun ~f5/.5=a ~c5/1.5=ren', 'ff a4/.6=lu ~b4/.6=mi ~f5/1.4=na'][i], 132, 0.06), 0.95)) },
    // before the word she draws herself up: a hum with her mouth shut, that opens as it rises
    abbessWind: {
      n: 4,
      lufs: -19,
      make: say(0.25, i => {
        const d = [0.72, 0.6, 0.8, 0.66][i],
          s = new K.St(),
          l = score(['mf a3/.7=un ~d4/.9=o', 'mf b3/.6=un ~e4/.8=a', 'mf e3/.8=un ~b3/1=o', 'mf g3/.7=un ~c4/.8=u'][i], (60 * [1.6, 1.4, 1.8, 1.5][i]) / d, 0.03);
        [0, -12, 7].forEach((p, j) => s.put(sing(up(l, p, 0.015 * j), { type: [1, 2, 0][j], effort: 0.35, breath: 0.4, vib: 0.05, glide: 0.35, soft: 0.8, size: 0.92 }, 0.12, t => 0.12 + 0.88 * min(1, t / d) ** 1.7), [0.7, 0.6, 0.28][j], 0, [0, 0.4, -0.4][j]));
        return lay([s, 1], [inhale(d, 1, 0.8), 0.3], [whoosh(d + 0.08, [620, 760, 540, 680][i], 160, 0.86, 1.1, 1.3), 0.35], [cloth(d, rise(), 0.8), 0.25]);
      }),
    },
    abbessHurt: {
      n: 2,
      from: 4,
      lufs: -16,
      make: say(0.15, i => {
        const d = [0.7, 0.42][i];
        return lay([throats({ type: 0, d, m: [73, 79][i], vow: ['oea', 'ie'][i], bend: i ? fall(d, 1, -6) : crack(d, -2, 3, -5), loud: swell(0.01, d, 0.6), rough: k(0.4), size: 0.92 }, [0, 1, -11], 0.4), 1], [knock('shell', 1.6, 0.0003), 0.22], [rattle('shell', 0.25, 6, 0.5, 1.2, fade()), 0.12, 0.03]);
      }),
    },
    pearls: { n: 1, from: 2, lufs: -19, make: (r) => { seed('again ' + r()); return done(lay(...[95, 91, 88, 84, 83, 79, 77].map((m, j) => [glass(m2f(m), 1.3, 0.0005), 0.6, j * 0.085, rr(-0.7, 0.7)])), 0.3, 0.8, 'hall'); } },
    erupt: { n: 2, from: 3, lufs: -12, make: say(0.1, i => lay([nz(0.9, dec(0.6, 0.004), sweep([3400, 2600][i], 450, 0.45), 0.7, 'lp'), 0.8], [thump([54, 66][i], 0.45, 0.5), 0.9], [whoosh(0.45, 2100, 400, [0.35, 0.5][i], 1.3), 0.5], [bubbles(0.8, 60, 280, 2000, fade()), 0.4, 0.05], [rattle('shell', 0.5, 24, 0.7, 2.2, fade()), 0.32, 0.01])) },
    wave: { n: 2, from: 3, lufs: -15, make: say(0.1, i => lay([nz([1.8, 1.45][i], hump(0.2, [1.75, 1.4][i], 1.2), t => 260 + [1500, 1950][i] * exp(-t * 2.1), 0.7, 'lp'), 1], [tone(1.2, hump(0.15, 1.1), k([45, 51][i]), 0.4), 0.4], [bubbles(1.4, 80, 280, 1700, mid()), 0.33, 0.1])) },
    column: { n: 2, from: 2, lufs: -12, make: say(0.1, i => lay([nz(1.7, t => K.ss(0, 0.03, t) * exp(-t * [2.1, 2.8][i]), sweep([4600, 6000][i], 600, 1.2), 0.6, 'lp'), 0.9], [thump([44, 52][i], 0.9, 0.4), 0.8], [grains(1.4, 130, 1200, 5200, 2, fade(1.5), 0.004, 0.015), 0.32, 0.05], [bubbles(1.2, 50, 300, 1400, mid()), 0.2, 0.1])) },
    gurgle: { n: 2, from: 2, lufs: -18, make: say(0.1, i => lay([bubbles([1.1, 0.85][i], 80, [120, 150][i], [800, 1100][i], u => 0.3 + 0.7 * u), 0.9], [nz(1, hump(0.8, 0.98), sweep(110, [380, 520][i], 0.9), 1.2, 'lp'), 0.6])) },
  },
  foe_gleaner: {
    gleanerNotice: {
      n: 2,
      from: 2,
      lufs: -16,
      make: say(0.1, i =>
        i
          ? lay([gasps(0.25, 10, true, k(1)), 1], [gasps(0.3, 9, true, k(1)), 0.8, 0.42], [rope(0.5, sweep(90, 300, 0.45), rise()), 0.65, 0.2], [pluck(m2f(41), 0.9, 0.6, 0.2), 0.4, 0.72], [floats(0.7, 14, fade()), 0.6, 0.7])
          : lay([floats(0.5, 10, rise()), 0.5], [gasps(0.5, 18, true, rise()), 1, 0.1], [rope(0.35, sweep(120, 60, 0.35), fade()), 0.4], [pluck(m2f(46), 0.9, 0.7, 0.15), 0.35, 0.7], [pluck(m2f(45), 0.8, 0.6, 0.3), 0.3, 0.74], [hands(0.5, 12, fade()), 0.5, 0.75]),
      ),
    },
    gleanerWind: { n: 2, from: 3, lufs: -19, make: say(0.1, i => lay([rope([1, 0.8][i], sweep([26, 40][i], [230, 260][i], [1, 0.8][i]), rise()), 0.9], [gasps(0.7, [9, 5][i], true, rise()), 0.55], [floats(0.8, 9, rise()), 0.32], [strain(0.8, 1.1, 40, 150), 0.2])) },
    gleanerAtk: { n: 2, from: 4, lufs: -16, make: say(0.1, i => lay([whoosh([0.4, 0.3][i], [1300, 1800][i], 330, [0.6, 0.45][i], 1.1, 1.7), 0.9], [cloth(0.42, hump(0.5, 0.42), 1), 0.5], [gasps(0.3, [8, 5][i], false, fade()), 0.55], [floats(0.4, 7, mid()), 0.35], [hands(0.15, [4, 8][i], k(1)), 0.5, [0.34, 0.22][i]], [rope(0.2, sweep(240, 90, 0.2), fade()), 0.25])) },
    gleanerHeavy: { n: 2, from: 2, lufs: -13, make: say(0.1, i => { const t = [0.68, 0.5][i]; return lay([rope(0.34, sweep(90, 340, 0.34), rise()), 0.5], [whoosh(t, [780, 1050][i], 180, 0.55, 1.1, 1.5), 1, 0.1], [gasps(0.45, 14, false, fade()), 0.65, 0.18], [knock('flesh', [2.6, 1.9][i], 0.003), 0.7, t], [thump(72, 0.16, 0.4), 0.5, t], [hands(0.3, 18, fade()), 0.6, t], [floats(0.8, 16, mid()), 0.42, 0.2]); }) },
    gleanerHurt: { n: 2, from: 4, lufs: -17, make: say(0.1, i => lay(...[0, 1, 2, 3].slice(i).map(() => [nz(0.04, dec(0.02, 0.0005), k(rr(900, 2300)), 1), rr(0.5, 1), rr(0, 0.12)]), [gasps(0.16, [12, 7][i], false, k(1)), 0.85], [floats(0.45, [6, 12][i], fade()), 0.6], [rope(0.28, sweep(230, 50, 0.28), fade()), 0.42])) },
    gleanerStagger: { n: 2, from: 2, lufs: -14, make: say(0.1, i => lay([knock('glass', [2.8, 4][i], 0.0004), 0.7], [knock('glass', 3.1, 0.0004), 0.45, [0.24, 0.1][i]], [whoosh(0.8, 700, 1500, 0.8, 1.4, 1), 0.3], [gasps(0.8, [20, 13][i], false, i ? mid() : fade()), 0.9, 0.06], [cloth(0.9, hump(0.5, 0.9), 1), 0.7, 0.15], [hands(0.5, 16, k(1)), 0.6, [0.5, 0.72][i]], [rope(0.6, sweep(160, 40, 0.6), fade()), 0.3, 0.1])) },
    // the floats burst one after the other, and what was in them is let go
    gleanerDie: {
      n: 3,
      lufs: -14,
      anew: true,
      make: say(0.15, i => lay([rope([0.7, 1, 0.85][i], sweep([190, 220, 160][i], 18, [0.7, 1, 0.85][i]), fade()), 0.6], ...[[0.3, 0.9], [0, 0.5, 1.3], [0.12, 0.7, 0.96, 1.9]][i].map((t, j) => [knock('glass', [3, 2.6, 3.4, 2.3][(i + j) % 4], 0.0003), 0.62 - 0.07 * j, t]), [floats([1.6, 2, 1.7][i], [24, 30, 20][i], fade()), 0.7, 0.2], [gasps([1.8, 2.2, 2][i], [26, 30, 22][i], false, i ? fade(0.6) : mid()), 1, 0.4], [exhale([1.6, 1.9, 1.3][i], 1, [1.4, 1.25, 1.1][i]), 0.45, [2.1, 2.3, 1.9][i]])),
    },
    // ───── what of it meets the floor, and nothing before
    // one arm, with a palm of hands at the end of it
    gleanerSlap: { n: 3, lufs: -14, make: say(0.1, i => lay([knock('flesh', [2.4, 2.8, 2][i], 0.0022), 1], [nz(0.06, dec(0.035, 0.0005), k([1500, 1200, 1900][i]), 0.9), 0.7], [thump([74, 66, 84][i], 0.16, 0.5), 0.8], [hands(0.3, [16, 20, 12][i], fade()), 0.7, 0.01], [rope(0.32, sweep([260, 210, 300][i], 40, 0.32), fade()), 0.45, 0.02], [floats(0.6, [9, 12, 7][i], fade()), 0.4, 0.03], [gasps(0.35, [6, 9, 5][i], false, fade()), 0.4, 0.06])) },
    // all of it
    gleanerDrop: { n: 3, lufs: -12, anew: true, make: say(0.1, i => lay([knock('flesh', [3, 2.6, 3.4][i], 0.003), 0.9], [thump([55, 62, 50][i], 0.32, 0.5), 1], [hands(0.5, [26, 20, 30][i], fade()), 0.7], [cloth(0.9, hump(0.1, 0.9), 1), 0.7, 0.01], [rope(0.5, sweep([240, 190, 280][i], 24, 0.5), fade()), 0.5, 0.02], [floats([1, 0.8, 1.2][i], [22, 16, 26][i], fade()), 0.55, 0.03], [gasps(0.6, [13, 9, 16][i], false, fade()), 0.55, 0.07], [silt(0.5, hump(0.12, 0.5), k(640), 2), 0.3])) },
    // it lets go of the floor: the ropes spring straight, and everybody in it draws breath
    gleanerLeap: { n: 3, lufs: -17, make: say(0.1, i => lay([pluck(m2f([41, 38, 43][i]), 0.7, 0.7, 0.2), 0.45], [pluck(m2f([46, 44, 50][i]), 0.6, 0.6, 0.3), 0.32, 0.03], [rope(0.3, sweep([120, 90, 150][i], 380, 0.3), rise()), 0.6], [whoosh([0.55, 0.62, 0.48][i], [320, 260, 380][i], [1300, 1100, 1500][i], 0.4, 1.1, 1.4), 0.9, 0.02], [cloth(0.5, hump(0.3, 0.5), 1), 0.5], [gasps(0.4, [9, 12, 7][i], true, k(1)), 0.6, 0.04], [floats(0.6, 9, mid()), 0.35, 0.05])) },
    // a knot that gets away from it
    gleanerSlip: { n: 3, lufs: -18, make: say(0.1, i => lay([rope(0.28, sweep([420, 340, 500][i], [60, 90, 48][i], 0.28), fade()), 1], [pluck(m2f([45, 48, 43][i]), 0.6, 0.7, 0.2), 0.5, 0.2], [cloth(0.3, hump(0.4, 0.3), 1), 0.4, 0.05], [gasps(0.3, [6, 4, 8][i], false, fade()), 0.7, 0.16], [floats(0.5, [6, 9, 5][i], fade()), 0.5, 0.18])) },
    gleanerWrap: { n: 2, from: 2, lufs: -14, make: say(0.1, i => lay(...[0, 1, 2, 3, 4].slice(i).flatMap(j => [[rope(0.35, sweep(60, rr(240, 330), 0.35), rise()), 0.7, j * rr(0.09, 0.13)], [knock('flesh', rr(0.8, 1.4), 0.002), 0.6, 0.08 + j * rr(0.11, 0.15)]]), [gasps(0.8, 12, false, k(1)), 0.7, 0.1], [cloth(0.6, hump(0.3, 0.6), 1), 0.6])) },
    gleanerCut: { n: 1, from: 2, lufs: -15, make: say(0.1, () => lay([pluck(m2f(46), 0.9, 0.8, 0.2), 0.5], [nz(0.05, dec(0.03, 0.0004), k(1500), 1), 0.8], [nz(0.05, dec(0.03, 0.0004), k(1900), 1), 0.6, 0.07], [whoosh(1.2, 450, 1700, 0.3, 2.4, 0.8), 0.5, 0.03], [knock('glass', 2.7, 0.0003), 0.5, 0.02], [cry({ type: 1, d: 1.1, m: 61, vow: 'ha', eff: 0.2, breath: 1.6, bend: pts([0, 0], [1.1, 6]), loud: swell(0.2, 1.1, 0.7) }), 0.42, 0.1], [floats(0.6, 9, fade()), 0.4])) },
    gleanerDrag: { n: 1, from: 3, lufs: -22, make: say(0.1, () => lay([cloth(1.05, hump(0.4, 1.05), 1), 0.8], [silt(1, hump(0.5, 1), k(620), 2), 0.6], [rope(0.9, sweep(110, 44, 0.9), hump(0.3, 0.9)), 0.5], [floats(0.9, 7, mid()), 0.25], [hands(0.9, 7, k(1)), 0.4])) },
  },
  foe_mourner: {
    mournerNotice: {
      n: 2,
      from: 2,
      lufs: -18,
      make: say(0.15, i => {
        const q = { type: 0, effort: 0.25, breath: 0.8 };
        return i
          ? lay([strain(0.8, 1.7, 90, 22, 0.25), 0.7], [oar(1.1, 0.001), 0.45, 0.72], [jar(slosh(0.8)), 0.5, 0.5], [glass(388, 2, 0.002), 0.35, 0.95], [glass(391, 2, 0.002), 0.28, 0.97], [jar(sing(score('mp g5/.35=u r/.25 e5/.9=o', 70), q), 0.4), 0.45, 0.85])
          : lay([strain(1.1, 1.8, 24, 120, 0.85), 0.8], [oar(0.9, 0.0012), 0.3, 0.1], [jar(slosh(1.1)), 0.5, 0.25], [glass(388, 2, 0.002), 0.4, 0.8], [glass(391, 2, 0.002), 0.3, 0.82], [jar(sing(held(79, 0, 0.8, 0.8, 'i'), { ...q, bend: pts([0, -4], [0.3, 0], [0.9, -2]) }), 0.4), 0.4, 0.8]);
      }),
    },
    // timber that takes a load and says so
    mournerWind: {
      n: 4,
      lufs: -18,
      anew: true,
      make: say(0.1, i => {
        const d = [0.8, 0.88, 0.72, 0.8][i];
        return lay([strain(d, [1.1, 0.95, 1.25, 0.8][i], [34, 28, 44, 52][i], [150, 175, 165, 205][i], 0.85), 1], [strain(d * 0.8, 0.5, 60, 260, 0.9), 0.35, d * 0.15], [grains(d, 34, 1800, 5200, 3, rise(2), 0.002, 0.006), 0.32], [whoosh(d * 0.9, 900, 240, 0.8, 1.2), 0.34, 0.08], [knock('wood', 0.9, 0.0004), [0.3, 0.45, 0.35, 0.4][i], d * [0.62, 0.8, 0.45, 0.7][i]], [jar(slosh(0.7)), 0.22]);
      }),
    },
    mournerAtk: { n: 2, from: 4, lufs: -18, make: say(0.1, i => lay([whoosh([0.34, 0.26][i], [1050, 1450][i], 250, [0.65, 0.5][i], 1.3, 2), 0.9], [strain(0.26, 1.1, [150, 110][i], [60, 190][i], [0.3, 0.8][i]), 0.45], [cloth(0.36, hump(0.4, 0.36), 0), 0.4], [oar(0.6, 0.0008), 0.2, 0.03])) },
    mournerHeavy: { n: 2, from: 2, lufs: -16, make: say(0.1, i => lay([whoosh([0.56, 0.46][i], [700, 950][i], 150, 0.75, 1.3, 1.8), 1], [strain(0.55, [2, 1.5][i], [40, 60][i], [150, 220][i], 0.8), 0.65], [cloth(0.5, hump(0.6, 0.5), 0), 0.4], [oar(1, 0.0008), 0.3, [0.12, 0.05][i]])) },
    mournerHurt: {
      n: 2,
      from: 4,
      lufs: -17,
      make: say(0.1, i => {
        const d = [0.62, 0.4][i],
          x = lpf(cry({ type: 2, d, m: [50, 58][i], vow: ['oau', 'e'][i], eff: 0.45, breath: 0.7, bend: i ? fall(d, 4, -2) : pts([0, 0], [0.1, 3], [d, -5]), loud: swell(0.02, d, 0.6) }), 1100);
        return lay([x, 0.8], [strain(0.38, [1.7, 1.2][i], 190, 46, 0.2), 0.6], [oar(0.8, 0.0007), 0.35, 0.02], [jar(slosh(0.45)), 0.5], [glass(388, 0.6, 0.001), 0.22]);
      }),
    },
    mournerStagger: { n: 2, from: 2, lufs: -14, make: say(0.1, i => lay([strain([1.2, 0.85][i], [2.2, 1.7][i], 210, [20, 36][i], 0.15, 0.25), 1], [oar(1.3), 0.6, [0.3, 0.2][i]], [oar(1.05), 0.55, [0.52, 0.44][i]], [oar(0.85), 0.4, [0.92, 0.6][i]], [jar(slosh(1.2), 0.3), 0.7, 0.1], [glass(388, 1.2, 0.001), 0.3, 0.1], [cloth(0.5, hump(0.4, 0.5), 0), 0.3, 0.2])) },
    mournerBreak: { n: 2, from: 2, lufs: -10, make: say(0.1, i => lay([knock('wood', [2.8, 2][i], 0.0002), 1], [knock('wood', 1.6, 0.0002), 0.6, [0.05, 0.09][i]], [slip(0.26, sweep([600, 800][i], 80, 0.26), fade(), 0.7), 0.7, 0.01], [rattle('wood', 0.8, 38, 0.2, 1, fade(1.4), 0.0003), 0.6, 0.02], [oar([1.7, 1.3][i], 0.0004), 0.8], [thump([80, 98][i], 0.14, 0.4), 0.6], [rope(0.3, sweep(240, 60, 0.3), fade()), 0.3, 0.05])) },
    mournerFall: { n: 2, from: 2, lufs: -11, make: say(0.1, i => { const t = [0.9, 0.66][i]; return lay([strain(t - 0.04, 2.1, [50, 80][i], 280, 0.9), 0.7], [whoosh(t - 0.08, 400, 120, 0.9, 1.2, 1.2), 0.6, 0.08], [thump([50, 58][i], 0.45, 0.6), 1, t], [oar(1.7), 0.7, t], [oar(1.3), 0.5, t + [0.12, 0.2][i]], [oar(0.9), 0.3, t + [0.34, 0.31][i]], [cloth(0.5, hump(0.2, 0.5), 0), 0.5, t], [jar(slosh(1.1), 0.5), 0.6, t], [glass(388, 1.4, 0.001), 0.3, t]); }) },
    // the timbers give, and whoever slept in the jar wakes for as long as it takes to sing a line
    mournerDie: {
      n: 3,
      lufs: -18,
      anew: true,
      make: say(0.25, i => lay([strain([1, 1.2, 1.35][i], 2, [90, 100, 76][i], [18, 16, 13][i], 0.3, 0.2), 0.9], [strain(0.7, 1.4, 60, 24, 0.4), 0.35, 0.55], [jar(slosh(1.3), 0.3), 0.6, 0.15], [glass(388, 1.4, 0.002), 0.2, 0.3], [jar(sing(held([74, 71, 76][i], 0, 1.1, 0.8, 'u'), { type: 0, effort: 0.2, breath: 0.8, bend: pts([0, -3], [0.4, 0], [1.1, 1]) }), 0.45), 0.45, 0.9], [sing(score(['mp e5/1.2=a ~b4/3=ah', 'mp c5/1.4=o ~e5/.8=a ~a4/2.6=ah', 'mp d5/.9=o ~g5/1.1=ah ~e5/.7=a ~b4/2.4=u'][i], 60), { type: 0, effort: 0.3, breath: 0.5, vib: 0.1, glide: 0.3 }, 0.8), 0.6, 2.25])),
    },
    mournerIdle: { n: 1, from: 4, lufs: -29, make: say(0.1, () => lay([strain(0.5, 1.6, 60, 24, 0.3), 0.7], [oar(0.75, 0.0015), 0.35, 0.5], [strain(0.6, 1.2, 30, 70), 0.4, 0.8], [cloth(0.7, hump(0.5, 0.7), 0), 0.18, 0.2], [jar(slosh(0.9)), 0.28, 0.1])) },
  },
  // Saint Ebb. His knees, and at the end his face, are heard when they come down (ebbSlam, ebbFall)
  foe_ebb: {
    ebbStagger: { n: 3, lufs: -11, anew: true, make: say(0.2, i => { const d = [2, 1.7, 2.3][i]; return lay([timber(d, [120, 96, 140][i], [9, 14, 11][i], ['aou', 'oau', 'eaou'][i], [3.6, 3.2, 3.9][i], 0.1, 0.16), 1], [anchor(d * 0.8, [40, 28, 34][i], fade(), 2), 0.7], [bell([82, 98, 73][i], 2, 0.0014, 0.003), 0.25, 0.1]); }, 1.3) },
    ebbDie: { n: 2, lufs: -15, anew: true, make: say(0.25, i => lay([timber(5, [40, 52][i], [5, 7][i], ['aoouu', 'oauou'][i], [3.6, 4][i], [0.15, 0.24][i], 0.2), 1], [tone(5, hump(0.2, 5, 1.3), sweep(m2f([45, 47][i]), m2f(40), 4), 0.5, 0.2), 0.2], [timber(1.6, 22, 6, 'uo', 3, 0.3, 0.2), 0.4, [3.1, 2.8][i]], [exhale([2, 2.4][i], 1, 0.5), 0.25, 4])) },
    // both his arms, low and late; or one, fast, with the rope on it singing
    ebbSwing: { n: 2, from: 3, lufs: -14, make: say(0.15, i => (i ? lay([whoosh(0.86, 640, 130, 0.52, 1.3, 2), 1], [whoosh(0.86, 2100, 620, 0.54, 1.8, 2.8), 0.4], [mouthed(bowed(held(45, 0, 0.7, 0.6), { kind: 3, press: 0.7, air: 1.4 }), 'uo', 3, 1), 0.22, 0.1], [links(0.8, 12, mid(), 0.4, 0.9), 0.24]) : lay([whoosh(1.24, 330, 66, 0.56, 1, 1.5), 1], [whoosh(1.2, 940, 260, 0.6, 1.2, 2.2), 0.3, 0.02], [timber(1.1, 18, 58, 'uoa', 3.6, 0.6), 0.45], [links(1.1, 46, u => u * u, 0.6, 1.4), 0.36]))) },
    // into a wet floor; into a dry one, that breaks; or first the fist and then all of the arm
    ebbSlam: {
      n: 3,
      from: 3,
      lufs: -8,
      make: say(0.15, i =>
        [
          () => lay([thump(42, 0.7, 0.6), 1], [knock('hollow', 3.6, 0.003), 0.7], [nz(1, hump(0.1, 1, 1.4), t => 500 + 2400 * exp(-t * 4), 0.6, 'lp'), 0.8, 0.012], [bubbles(1, 46, 220, 1300, mid()), 0.3, 0.1], [nz(0.9, hump(0.14, 0.9, 2.2), sweep(5200, 1700, 0.7), 0.8), 0.32, 0.03], [anchor(0.7, 12, fade()), 0.22, 0.08]),
          () => lay([thump(36, 0.8, 0.8), 1], [knock('stone', 4.2, 0.0005), 1], [slip(0.34, sweep(900, 70, 0.34), fade(), 0.8, 0.0006), 0.6, 0.004], [rattle('stone', 1.1, 90, 0.35, 2, fade(1.2)), 0.6, 0.03], [knock('wood', 3.4, 0.0006), 0.5, 0.01], [nz(0.4, dec(0.24, 0.002), sweep(2600, 400, 0.3), 0.7), 0.4]),
          () => lay([thump(54, 0.3, 0.6), 0.8], [knock('hollow', 3, 0.0016), 0.8], [thump(34, 1, 0.7), 1, 0.105], [knock('hollow', 5, 0.003), 1, 0.11], [timber(0.7, 90, 26, 'ao', 3.6), 0.4, 0.14], [rattle('wood', 0.7, 26, 0.3, 1.1, fade(1.4)), 0.4, 0.13], [anchor(0.9, 30, fade()), 0.4, 0.16]),
        ][i](),
      1.6),
    },
    // one lashing goes after the other; what was standing in him runs out; or it goes deep, and he says so
    ebbHurt: {
      n: 3,
      from: 4,
      lufs: -14,
      make: say(0.15, i =>
        [
          () => lay([knock('wood', 2.2, 0.0006), 0.7], ...[0.01, 0.09, 0.2, 0.26].map((t, j) => [pluck([92, 110, 74, 128][j], 0.16, 0.9, 0.1), 0.8, t]), [rope(0.4, sweep(260, 70, 0.4), fade()), 0.5, 0.02], [timber(0.5, 70, 40, 'ea', 2.6, 0.2, 0.14), 0.5, 0.06]),
          () => lay([knock('hollow', 3, 0.0009), 0.9], [slip(0.14, sweep(500, 120, 0.14), fade(), 0.6, 0.0007), 0.5], [nz(0.9, hump(0.2, 0.9, 1.2), sweep(1500, 420, 0.8), 0.7, 'lp'), 0.5, 0.05], [bubbles(0.9, 34, 260, 1500, fade(1.1)), 0.4, 0.08], [timber(0.5, 60, 28, 'uo', 3, 0.2), 0.35, 0.05]),
          () => lay([knock('hollow', 3.4, 0.0012), 0.7], [timber(1, 74, 19, 'aou', 3.6, 0.25, 0.18), 1, 0.02], [rattle('wood', 0.5, 12, 0.3, 1, fade()), 0.3, 0.04], [links(0.6, 14, fade()), 0.18, 0.1]),
        ][i](),
      1.2),
    },
    // ───── hung from the vault, and hauled about by it
    // one pull along the floor: chain takes the weight, all of him groans, and the hem comes after
    ebbHaul: {
      n: 6,
      lufs: -17,
      make: say(0.15, i => {
        const d = rr(0.66, 0.84),
          t = d * 0.4;
        return lay([anchor(t + 0.08, [16, 22, 18, 26, 20, 24][i], rise(), 2), 0.7], [timber(d, [22, 30, 26, 18, 34, 24][i], [64, 84, 70, 58, 92, 76][i], ['uo', 'ua', 'oa', 'uoa', 'ou', 'oua'][i], [3.4, 3, 3.6, 3.8, 2.9, 3.2][i], 0.45), 0.9, 0.03], [thump(rr(50, 62), 0.22, 0.4), 0.6, t], [knock('iron', rr(1.6, 2.4), 0.0008), 0.4, t], [links(0.5, 14, fade(), 0.5, 1.2), 0.3, t], [silt(d, hump(0.6, d), k(540), 3), 0.45, 0.1], [slosh(d), 0.3, 0.14]);
      }),
    },
    // up he goes, slowly and then all at once, until something up there stops
    ebbHoist: {
      n: 3,
      lufs: -13,
      make: say(0.18, i => {
        const d = [1.24, 1.16, 1.3][i];
        return lay([anchor(d, [66, 54, 74][i], u => 0.2 + 0.8 * u * u, 2), 0.8], [timber(d + 0.1, [24, 30, 20][i], [130, 112, 150][i], ['uoa', 'oua', 'uae'][i], 3.2, 0.85, 0.14), 0.9], [rope(d, sweep([20, 26, 18][i], 130, d), rise()), 0.35], [links(d, [44, 36, 50][i], u => 0.15 + 0.85 * u * u, 0.45, 1.1), 0.36], [knock('iron', [3.6, 3.2, 3.9][i], 0.0006), 0.9, d], [thump(54, 0.3, 0.5), 0.8, d], [timber(0.5, 60, 24, 'ao', 3, 0.1), 0.4, d + 0.02], [links(0.6, 18, fade(), 0.5, 1.1), 0.4, d + 0.02]);
      }),
    },
    // let go of, on to his knees: timber first, then the water, then the chain that held him
    ebbKnees: {
      n: 3,
      lufs: -8,
      make: say(0.18, i => lay([thump([35, 38, 33][i], 1, 0.7), 1], [knock('hollow', [4.6, 4.2, 5][i], 0.002), 1], [knock('wood', [3.2, 3.6, 2.9][i], 0.0007), 0.9, 0.012], [knock('wood', 2.6, 0.0006), 0.6, [0.06, 0.09, 0.045][i]], [nz(1.2, hump(0.1, 1.2, 1.2), t => 420 + 1900 * exp(-t * 3), 0.7, 'lp'), 0.7, 0.02], [rattle('stone', 0.8, 50, 0.3, 1.3, fade(1.5)), 0.45, 0.05], [timber(0.9, 74, 24, ['ao', 'oau', 'uo'][i], 3.4, 0.15), 0.5, 0.05], [anchor(1.1, 48, fade(1.3), 1.8), 0.6, 0.12], [links(1.2, 34, fade(1.2), 0.4, 1.1), 0.3, 0.14]), 1.5),
    },
    // his crown, and the candles on it, into the water in front of him
    ebbCrown: {
      n: 3,
      lufs: -9,
      make: say(0.18, i => lay([knock('iron', [3.4, 3, 3.8][i], 0.0005), 1], [bell([147, 165, 131][i], 1.6, 0.0006, 0.006), 0.45], [clang([340, 390, 310][i], 16, 0.8, 0.0004, 4200, 500), 0.5], [thump([54, 60, 50][i], 0.45, 0.6), 1], [knock('stone', 2.6), 0.5, 0.004], [nz(1, hump(0.12, 1, 1.2), t => 500 + 1700 * exp(-t * 3), 0.7, 'lp'), 0.6, 0.01], [nz(1.1, hump(0.06, 1.1, 2.4), sweep(5600, 1500, 0.8), 0.8), 0.4, 0.07], [rattle('wood', 0.5, 16, 0.2, 0.8, fade()), 0.35, 0.05], [bell([147, 165, 131][i] * 1.5, 0.7, 0.0005, 0.006), 0.2, [0.16, 0.21, 0.13][i]]), 1.3),
    },
    // he swings by on all of it, like a bell that nobody dares to ring
    ebbSway: {
      n: 3,
      lufs: -13,
      make: say(0.12, i => {
        const d = [1.7, 1.6, 1.8][i];
        return lay([whoosh(d, [390, 430, 360][i], 80, 0.5, 1.1, 1.5), 1], [whoosh(d, 1200, 360, 0.52, 1.3, 2.2), 0.32], [timber(d * 0.48, 12, [34, 40, 30][i], 'uo', 3.6, 0.6), 0.5], [timber(d * 0.48, [30, 36, 26][i], 11, 'ou', 3.6, 0.3), 0.5, d * 0.52], [links(d, 44, mid(), 0.5, 1.2), 0.28], [bell([73, 82, 65][i], 1.9, 0.003, 0.003), 0.22, d * 0.44]);
      }),
    },
    // three chains lay themselves round each other
    ebbTwist: { n: 2, lufs: -15, make: say(0.15, i => { const d = [1.2, 1.3][i]; return lay([rope(d, sweep(18, [160, 130][i], d), rise()), 0.55], [anchor(d, [60, 74][i], rise(), 1.5), 0.7], [bank(slip(d, sweep(50, [380, 300][i], d), rise(), 0.25, 0.0005), plateM([520, 440][i], 12, 1.7, 0.25, 4200), d + 0.3), 0.4], [timber(d, 28, [110, 92][i], ['oa', 'uoa'][i], 3, 0.85), 0.6], [links(d, [30, 38][i], rise(), 0.4, 0.9), 0.3], [knock('iron', [2.4, 2.8][i], 0.0005), 0.7, d], [links(0.4, 9, fade(), 0.5, 1), 0.3, d + 0.02]); }) },
    // and the weight goes by, once for every time he turns
    ebbWhirl: { n: 4, lufs: -14, make: say(0.1, i => { const d = [0.62, 0.58, 0.66, 0.6][i]; return lay([whoosh(d, [560, 500, 620, 540][i], 110, 0.5, 1.2, 1.8), 1], [whoosh(d, [2100, 1800, 2400, 2000][i], 600, 0.5, 1.6, 2.6), 0.38], [links(d * 0.9, [16, 20, 14, 18][i], mid(), 0.5, 1.1), 0.4, 0.03], [timber(d * 0.7, 50, 32, ['uo', 'ou', 'ao', 'uo'][i], 3), 0.25, 0.08]); }) },
    // a chain comes down out of the vault, all of it, and the last of it is the heaviest
    ebbChains: {
      n: 3,
      lufs: -12,
      make: say(0.2, i => {
        const d = [2.2, 2, 2.35][i],
          a = 0.36;
        return lay([whoosh(0.6, 1600, 300, 0.7, 1.2, 1.2), 0.3], [thump(66, 0.25, 0.5), 0.6, a], [anchor(d, [130, 110, 150][i], u => 0.35 + 0.65 * u, 1.6), 1, a], [links(d, [120, 100, 140][i], u => 0.4 + 0.6 * u, 0.5, 1.3), 0.5, a], [knock('iron', [3.6, 4, 3.3][i], 0.0006), 1, a + d], [clang([410, 360, 450][i], 14, 0.7, 0.0004, 4200, 500), 0.45, a + d + 0.01], [thump(50, 0.5, 0.6), 1, a + d], [links(0.9, 24, fade(1.4), 0.4, 1), 0.45, a + d + 0.08], [slosh(0.8), 0.35, a + d + 0.03]);
      }, 1.2),
    },
    // the boat he had on his back goes up without him, and lets out what was in it
    ebbBoat: { n: 2, lufs: -16, make: say(0.22, i => { const d = [2.8, 3.1][i]; return lay([anchor(d, [96, 110][i], u => 0.5 + 0.5 * sin(PI * u), 1.5), 0.55], [timber(d, 14, [48, 40][i], ['uoa', 'ouo'][i], 3.6, 0.4, 0.12), 0.8], [nz(d * 0.8, hump(0.18, d * 0.8, 1.2), sweep(1500, 420, d * 0.7), 0.7, 'lp'), 0.5, 0.25], [slosh(d * 0.6), 0.3, 0.3], ...some(16, u => u, t => [drip(rr(700, 1900), 0.05), rr(0.06, 0.2), 0.8 + t * (d - 0.8)]), [knock('hollow', 4.2, 0.0016), 0.7, [0.86, 1.1][i]], [knock('wood', 3, 0.0009), 0.45, [1.72, 2][i]], [links(1.4, 40, fade(), 0.4, 1), 0.3, d * 0.55]); }) },
    // for the first time it is his own foot
    ebbStand: { lufs: -11, make: say(0.2, () => lay([thump(40, 0.9, 0.6), 1], [knock('hollow', 4, 0.002), 0.8], [knock('stone', 3), 0.7, 0.004], [rattle('stone', 0.9, 40, 0.3, 1.2, fade(1.5)), 0.4, 0.05], [nz(1.1, hump(0.12, 1.1, 1.2), t => 400 + 1300 * exp(-t * 3), 0.7, 'lp'), 0.5, 0.02], [timber(1.8, 9, 46, 'uoa', 3.8, 0.6), 0.7, 0.34], [bell(65, 2.4, 0.003, 0.002), 0.2, 0.08]), 1.4) },
  },
  foe_hollow: {
    hollowNotice: {
      n: 2,
      from: 2,
      lufs: -15,
      make: say(0.1, i =>
        i
          ? lay([inhale(0.55, 1, 0.75), 0.5], [rattle('brass', 0.3, 5, 0.8, 1.4, fade()), 0.25, 0.1], [hel(0.45, 96, 'ua', 0.9, 0.8, 0.8, fall(0.45, -3, 3), 2600), 0.7, 0.35], [squelch(0.4, 18, 200, 900), 0.5, 0.55], [hel(0.8, 80, 'oa', 0.95, 0.9, 0.8, arc(2, 5, 6, 0.8), 2600), 1, 0.85])
          : lay([strain(0.4, 1, 80, 260), 0.45], [squelch(0.4, 18, 200, 900), 0.6, 0.1], [hel(1.35, 74, 'uoe', 0.95, 0.9, 0.8, pts([0, -3], [0.5, 2], [0.7, 8], [1.35, -1]), 2600), 1, 0.28], [links(0.4, 10, fade()), 0.15, 0.3], [inhale(0.35, 1, 0.7), 0.35]),
      ),
    },
    hollowWind: { n: 3, from: 2, lufs: -21, make: say(0.1, i => { const d = [0.55, 0.45, 0.6][i]; return lay([inhale(d + 0.08, 1, [0.78, 0.7, 0.62][i]), 0.9], [hel(d, [82, 92, 70][i], ['ue', 'uo', 'oa'][i], 0.8, 0.6, 0.6, sweep(0.5, [6, 5, 8][i], d), 2800), 0.55, 0.08], [links(0.4, 10, rise()), 0.24]); }) },
    // spat out through the slits of the helm, with the harness behind it
    hollowAtk: {
      n: 7,
      lufs: -16,
      anew: true,
      make: say(0.1, i => {
        const [d, f0, vow, bend] = [
          [0.34, 111, 'ua', fall(0.34, 1, -4)],
          [0.32, 118, 'oa', fall(0.32, 2, -3)],
          [0.4, 104, 'uae', arc(2, 3, 5, 0.4)],
          [0.28, 132, 'ea', fall(0.28, 3, -4)],
          [0.44, 98, 'ao', pts([0, -2], [0.12, 3], [0.2, 0], [0.44, -5])],
          [0.36, 124, 'oae', crack(0.36, -2, 4, -3)],
          [0.3, 116, 'eao', pts([0, 0], [0.07, 5], [0.3, -4])],
        ][i];
        return lay([hel(d, f0, vow, 0.75, 1.15, 0.9, bend, 4400), 1], [nz(d * 0.7, hump(0.2, d * 0.7, 1.3), sweep(3400, 1900, d * 0.7), 1.5), 0.3, 0.01], [squelch(0.2, 7, 260, 900), 0.22, 0.05], [links(0.22, 7, fade()), 0.16, 0.03]);
      }),
    },
    hollowHeavy: { n: 2, from: 3, lufs: -15, make: say(0.1, i => { const d = [0.75, 0.55][i]; return lay([hel(d, [86, 100][i], ['oae', 'uea'][i], 0.95, 1.2, 0.7, i ? crack(d, -3, 5, -4) : arc(4, 5, 8, d), 3600), 1], [nz(d * 0.6, hump(0.3, d * 0.6), k(2800), 1.4), 0.2, 0.04], [squelch(0.4, 14, 220, 800), 0.25, 0.1], [links(0.4, 14, fade()), 0.16, 0.05]); }) },
    hollowHurt: { n: 3, from: 4, lufs: -16, make: say(0.1, i => { const d = [0.3, 0.46, 0.38][i]; return lay([hel(d, [160, 128, 146][i], ['ea', 'oau', 'ae'][i], 0.8, 1, 0.6, [fall(d, 1, -6), pts([0, 0], [0.1, 4], [d, -7]), fall(d, 4, -4)][i], 3000), 1], [knock('iron', rr(1.4, 2), 0.0008), 0.32], [squelch(0.24, 10), 0.3, 0.03], [links(0.25, 7, fade()), 0.12, 0.02]); }) },
    hollowStagger: { n: 4, lufs: -14, anew: true, make: say(0.1, i => { const d = [1.15, 0.75, 0.9, 1.05][i]; return lay([rattle('iron', 0.6, 16, 0.7, 1.9, fade(), 0.0007), 0.5], [hel(d, [92, 110, 96, 84][i], ['oau', 'ae', 'aou', 'eoa'][i], 0.95, 0.8, 0.8, [pts([0, 5], [0.4, -2], [0.6, 0], [d, -11]), pts([0, 1], [0.12, 5], [d, -8]), fall(d, 4, -9), pts([0, 2], [0.2, 4], [0.5, -3], [d, -7])][i], 2600), 1, 0.05], [links(0.5, 18, fade()), 0.2, 0.1]); }) },
    // one knee in iron, and the sword's point beside it to hold him up
    hollowKnees: { n: 3, lufs: -17, make: say(0.1, i => { const t = [0.05, 0.09, 0.07][i]; return lay([thump([92, 84, 99][i], 0.15, 0.4), 0.9], [knock('iron', [2.7, 3, 2.4][i], 0.0006), 1], [knock('stone', [1.9, 2.2, 1.7][i], 0.0005), 0.6, 0.003], [knock('iron', [1.5, 1.3, 1.7][i], 0.0003), 0.55, t], [rattle('iron', 0.4, 9, 0.6, 1.5, fade(), 0.0006), 0.3, 0.03], [links(0.35, 9, fade()), 0.18, 0.05]); }) },
    // his own breath leaves him, slowly. The harness comes down by itself (hollowPlate, hollowHelm)
    hollowDie: {
      n: 3,
      lufs: -18,
      anew: true,
      make: say(0.2, i => lay(...[
        [[hel(1.3, 88, 'ou', 0.6, 0.3, 1, pts([0, 0], [1.3, -4])), 0.8], [exhale(1.4, 1, 0.7), 0.5, 1.1]],
        [[hel(0.7, 104, 'ao', 0.7, 0.5, 0.9, fall(0.7, 3, -4), 2400), 0.7], [hel(1.2, 82, 'uo', 0.6, 0.25, 1.1, fall(1.2, 0, -5)), 0.7, 0.75], [exhale(1.5, 1, 0.66), 0.5, 1.5]],
        // he had begun to say something
        [[hel(0.34, 98, 'eo', 0.6, 0.6, 0.8, arc(-1, 2, 2, 0.34), 2600), 0.7], [hel(0.4, 92, 'ua', 0.65, 0.45, 0.9, fall(0.4, 1, -2), 2400), 0.65, 0.5], [hel(1.1, 76, 'uoe', 0.6, 0.2, 1.2, fall(1.1, 0, -6)), 0.65, 1.05], [exhale(1.2, 1, 0.62), 0.5, 1.9]],
      ][i], [squelch(0.8, 12, 200, 700), 0.16, 0.3])),
    },
    hollowTake: { n: 1, from: 2, lufs: -14, make: say(0.1, () => lay([rev(nz(1, dec(0.9, 0.01), sweep(4600, 500, 0.8), 0.9)), 0.8], [rev(glass(m2f(89), 0.8)), 0.5, 0.12], [rev(glass(m2f(82), 0.8)), 0.4, 0.2], [hel(0.9, 90, 'uo', 0.6, 0.6, 1, sweep(0.5, 9, 0.9), 2600), 0.5, 0.15], [thump(56, 0.3), 0.6, 1.02], [squelch(0.2, 12, 180, 500), 0.4, 1.05])) },
    hollowLatch: { n: 2, from: 2, lufs: -16, make: say(0.1, i => { const d = [1.25, 0.95][i]; return lay([hel(d, [64, 78][i], ['uoa', 'oe'][i], 1, 0.8, 0.9, sweep(0.5, [13, 9][i], d), 2600), 0.9], [squelch(d * 0.9, 42, 180, 850), 0.5], [nz(d * 0.9, hump(0.9, d * 0.9), sweep(400, 1900, d * 0.9), 2), 0.3], [links(0.5, 12, k(1)), 0.12]); }) },
    hollowKneel: { n: 1, from: 2, lufs: -22, make: say(0.1, () => lay([knock('iron', 1.9, 0.001), 0.5], [cloth(0.55, hump(0.3, 0.55), 0.4), 0.4], [knock('stone', 1.8, 0.0008), 0.5, 0.06], [rattle('iron', 0.5, 8, 0.6, 1.3, fade(), 0.0008), 0.4, 0.05], [links(0.4, 8, fade()), 0.2, 0.2], [knock('brass', 0.9, 0.0008), 0.3, 0.82])) },
    hollowLantern: { n: 1, from: 2, lufs: -26, make: say(0.1, () => lay([knock('brass', 0.8, 0.0004), 0.5], [tick(2400, 0.012), 0.7, 0.2], [tick(2650, 0.012), 0.6, 0.34], [tick(2800, 0.012), 0.8, 0.52], [nz(0.3, dec(0.2, 0.01), k(1300), 1), 0.25, 0.54], [glass(1660, 0.3, 0.001), 0.12, 0.58])) },
  },
  foe_widow: {
    widowNotice: { n: 2, from: 2, lufs: -14, make: say(0.1, i => { const d = [1.6, 1.05][i]; return lay([throats(wid(d, [41, 47][i], ['uoa', 'ea'][i], { bend: i ? crack(d, -4, 6, 0) : pts([0, -6], [0.7, 5], [0.95, 7], [d, 1]), loud: i ? swell(0.1, d, 0.4) : swell(0.5, d, 0.35), rough: k(0.65), eff: 0.75 }), [0, 0.5, 6], 0.4), 1], [inhale(0.35, 1, 0.65), 0.25]); }) },
    widowWind: { n: 3, from: 2, lufs: -18, make: say(0.1, i => { const d = [0.7, 0.9, 0.78][i]; return lay([inhale(d * 0.9, 1, [0.66, 0.55, 0.74][i]), 1], [throats(wid(d, [45, 39, 43][i], ['uo', 'u', 'oe'][i], { bend: sweep(1, [7, 10, 8][i], d), loud: grow(d), eff: 0.65, rough: k(0.35) }), [0, 0.4], 0.35), 0.7], [knock('bone', 2.4, 0.0016), 0.32, d * 0.85], [knock('bone', 1.5, 0.0012), 0.22, d * 0.5], [strain(d * 0.8, 1.3, 40, 130), 0.16, 0.05]); }) },
    widowAtk: { n: 2, from: 4, lufs: -15, make: say(0.1, i => { const d = [0.72, 0.48][i]; return lay([throats(wid(d, [42, 46][i], ['oae', 'ao'][i], { eff: 1, bend: i ? fall(d, 5, -4) : arc(4, 5, 7, d), loud: i ? swell(0.02, d, 0.5) : two(d), rough: k(0.75) }), [0, 0.6, 6], 0.3), 1]); }) },
    widowHurt: { n: 2, from: 4, lufs: -16, make: say(0.1, i => { const d = [0.62, 0.36][i]; return lay([throats(wid(d, [48, 53][i], ['oau', 'ae'][i], { eff: 0.85, bend: i ? fall(d, 2, -6) : pts([0, 0], [0.1, 6], [d, -5]), loud: swell(0.01, d, 0.6), rough: k(0.55) }), [0, 0.7], 0.3), 1]); }) },
    // one take for a mouth of that size closing: here are three more
    widowBite: { n: 3, from: 2, lufs: -11, make: say(0.1, i => lay([whoosh([0.34, 0.26, 0.3][i], [700, 950, 820][i], 200, 0.8, 1.1, 1.5), 0.7], [knock('bone', [3.8, 3, 3.4][i], 0.0004), 1, [0.32, 0.24, 0.28][i]], [knock('bone', [2, 2.4, 1.7][i], 0.0004), 0.5, [0.35, 0.29, 0.3][i]], [rattle('bone', 0.12, [14, 9, 12][i], 0.6, 1.4, k(1), 0.0003), 0.7, [0.31, 0.23, 0.27][i]], [thump([64, 76, 70][i], 0.22, 0.5), 0.8, [0.32, 0.24, 0.28][i]], [squelch(0.3, 14, 200, 700), 0.4, [0.34, 0.26, 0.3][i]])) },
    widowRise: { n: 1, from: 2, lufs: -12, make: say(0.15, () => lay([throats(wid(2.6, 36, 'uoe', { bend: pts([0, -4], [0.9, 0], [1.2, 6], [2.6, 3]), loud: swell(1.1, 2.6, 0.3), rough: k(0.75), eff: 0.7 }), [0, 0.5, 7], 0.4), 0.8, 0.25], [silt(2.2, hump(0.4, 2.2), sweep(260, 1500, 1.7), 3), 0.8], [rattle('stone', 2, 66, 0.3, 1.5, mid()), 0.5], [thump(42, 1, 0.5), 0.6, 0.35], [thump(52, 0.6, 0.4), 0.4, 1.1], [cloth(1.3, hump(0.4, 1.3), 0.4), 0.5, 0.8])) },
    widowDie: {
      n: 3,
      lufs: -14,
      anew: true,
      make: say(0.2, i => {
        const d = [3, 2.6, 3.2][i];
        return lay([throats(wid(d, [48, 52, 45][i], ['aou', 'eau', 'oau'][i], { bend: [pts([0, 3], [1, 0], [3, -9]), pts([0, 1], [0.5, 4], [1.2, -1], [2.6, -13]), pts([0, -2], [0.7, 5], [1.1, 6], [1.8, -1], [3.2, -10])][i], loud: sob(d, [2.2, 2.7, 1.9][i]), breath: 0.8, rough: i > 1 ? k(0.3) : undefined }), [0, 0.4, 7], 0.5), 1], [rev(glass(m2f([74, 73, 76][i]), 1.4)), 0.2, 1.5], [exhale(1.2, 1, 0.6), 0.22, d - 0.4]);
      }),
    },
    // as long as a boat, and soft
    widowFall: { n: 2, lufs: -15, make: say(0.1, i => lay([thump([50, 56][i], 0.5, 0.6), 1], [knock('flesh', [3, 2.6][i], 0.004), 0.8], [knock('bone', [3, 2.6][i], 0.0012), 0.3, 0.02], [knock('bone', [2, 2.3][i], 0.0009), 0.22, [0.24, 0.17][i]], [rattle('bone', 0.4, 7, 0.5, 1.2, fade()), 0.16, 0.2], [cloth(1.2, hump(0.12, 1.2), 0.5), 0.7], [silt(0.8, hump(0.12, 0.8), k(620), 2), 0.4], [squelch(0.5, 12, 160, 600), 0.25, 0.03])) },
    // the lamp takes again, somewhere else
    widowLight: { n: 3, lufs: -18, make: say(0.12, i => lay([inhale([0.24, 0.3, 0.2][i], 1, 0.9), 0.4], [whoosh([0.34, 0.4, 0.3][i], [1900, 1600, 2300][i], 300, 0.45, 1, 1.4), 0.8, 0.08], [glass(m2f([69, 66, 71][i]), 0.9, 0.0012), 0.65, 0.17], [glass(m2f([69, 66, 71][i] - 6), 0.8, 0.002), 0.4, 0.2], [tone(0.9, hump(0.22, 0.88, 1.2), sweep(m2f([33, 31, 35][i]), m2f(38), 0.4), 0.5, 0.3), 0.5, 0.1], [grains(0.4, 12, 1500, 5200, 2, fade(), 0.002, 0.007), 0.16, 0.14])) },
    // no light, only her hem on the stone and somebody holding her breath. It goes round
    widowHem: { loop: 2.4, lufs: -25, make: say(0.1, () => lay([cloth(3.1, t => 0.5 + 0.5 * abs(sin(t * 2.62)) ** 1.5, 0.75), 1], [silt(3.1, t => 0.35 + 0.65 * abs(sin(t * 2.62 + 0.3)) ** 2, t => 900 + 500 * sin(t * 5.2), 3), 0.55], [bubbles(3, 16, 300, 900, k(1)), 0.12], [lpf(exhale(1, 1, 0.8), 1500), 0.3, 0.2], [lpf(inhale(0.8, 1, 0.8), 1500), 0.22, 1.5])) },
    // her lap closes. It is played when the teeth have met, so there is nothing before it
    widowShut: { n: 3, lufs: -12, make: say(0.1, i => lay([knock('bone', [3.6, 3, 4][i], 0.0004), 1], [knock('bone', [2.1, 2.6, 1.8][i], 0.0004), 0.55, [0.018, 0.03, 0.022][i]], [rattle('bone', 0.17, [16, 11, 20][i], 0.6, 1.5, k(1), 0.0003), 0.7, 0.004], [thump([58, 66, 52][i], 0.3, 0.6), 1], [knock('flesh', [3, 2.5, 3.4][i], 0.003), 0.8, 0.003], [squelch(0.4, [18, 13, 22][i], 180, 640), 0.45, 0.02], [cloth(0.5, hump(0.1, 0.5), 0.7), 0.35, 0.02], [bubbles(0.6, 14, 260, 900, fade()), 0.14, 0.08])) },
    // everything in the street that is loose goes in there
    widowGulp: { n: 2, lufs: -13, make: say(0.12, i => { const d = [0.95, 0.88][i]; return lay([whoosh(d, [150, 190][i], [1150, 900][i], 0.9, 1.2, 1.7), 1], [inhale(d, 1, [0.5, 0.44][i]), 0.75], [throats(wid(d, [33, 30][i], ['uo', 'ou'][i], { bend: pts([0, -3], [d, [7, 5][i]]), loud: grow(d), eff: 0.55, rough: k(0.65) }), [0, 0.4, -5], 0.5), 0.55], [silt(d, hump(0.88, d), sweep(300, 1300, d), 3), 0.4], [bubbles(d, 46, 190, 1200, rise()), 0.3], [rattle('stone', d, 22, 0.25, 0.7, rise()), 0.16], [cloth(d, hump(0.88, d), 0.7), 0.25]); }) },
    // she is thrown down the street with her mouth on the stones
    widowRush: { n: 2, lufs: -13, make: say(0.12, i => { const d = [0.85, 0.78][i]; return lay([silt(d, hump(0.3, d), sweep([480, 620][i], [1500, 1250][i], d), 3), 1], [rattle('stone', d * 0.9, [52, 40][i], 0.4, 1.6, mid()), 0.6], [whoosh(d, [260, 330][i], [1200, 980][i], 0.55, 1, 1.2), 0.75], [knock('bone', [3, 2.4][i], 0.0008), 0.4, 0.05], [rattle('bone', d * 0.8, 9, 0.5, 1.3, mid(), 0.0005), 0.3, 0.06], [cloth(d, hump(0.4, d), 1), 0.5], [throats(wid(d * 0.9, [35, 39][i], ['oa', 'ao'][i], { bend: arc(0, 4, 2, d * 0.9), loud: swell(0.1, d * 0.9, 0.4), eff: 0.8, rough: k(0.7) }), [0, 0.5, -7], 0.4), 0.4]); }) },
    // the back of an arm that has pulled an oar for thirty years, in a wet sleeve
    widowCuff: { n: 3, lufs: -15, make: say(0.1, i => { const d = [0.36, 0.3, 0.42][i]; return lay([whoosh(d, [880, 1080, 760][i], [240, 300, 210][i], [0.6, 0.5, 0.66][i], 0.9, 1.5), 1], [cloth(d * 1.1, hump(0.55, d * 1.1), 1), 0.55], [hus(d * 0.9, [44, 47, 42][i], ['ua', 'oa', 'uo'][i], fall(d * 0.9, 3, -3), 0.95), 0.5], [knock('bone', 1.6, 0.0014), 0.14, d * 0.3]); }) },
    // what is left of his voice
    widowHim: { n: 4, lufs: -19, make: say(0.12, i => { const d = [0.62, 0.42, 0.85, 0.52][i]; return lay([hus(d, [43, 47, 40, 45][i], ['uo', 'oa', 'uou', 'ao'][i], [arc(-2, 2, -1, d), fall(d, 2, -4), pts([0, -3], [0.3, 1], [d, -5]), pts([0, -1], [d, 3])][i]), 1], [exhale(0.4, 1, 0.55), 0.18, d * 0.8]); }) },
    // the tune that all of them have, with her mouth shut. She used to sing it to somebody
    widowHum: { n: 3, lufs: -23, make: say(0.12, i => { const d = [3, 2.7, 3.2][i], q = [[0, -3, -7], [-3, 0, -7], [0, -3, -5]][i], [a, b] = [[0.75, 1.45], [0.62, 1.3], [0.9, 1.75]][i]; return lay([lpf(throats(wid(d, [62, 64, 60][i], 'u', { bend: pts([0, q[0] - 1.5], [0.12, q[0]], [a, q[0]], [a + 0.1, q[1]], [b, q[1]], [b + 0.14, q[2]], [d, q[2] - 0.7]), loud: t => swell(0.12, d, 0.35)(t) * (t < a ? 1 : t < a + 0.06 ? 0.45 : t < b ? 0.9 : t < b + 0.07 ? 0.4 : 0.8), eff: 0.18, breath: 0.85, vib: 0.35, wet: 0.1 }), [0, 0.18, 12], 0.12), 1250), 1], [exhale(0.5, 1, 0.8), 0.1, d - 0.35]); }) },
    // iron that has been broken and has healed, bearing weight
    widowCreak: { n: 3, lufs: -25, make: say(0.1, i => { const d = [0.75, 0.95, 0.6][i]; return lay([creak(d, [1.1, 1.4, 0.9][i], sweep([34, 22, 46][i], [80, 58, 96][i], d), hump(0.45, d), 0.1), 1], [links(0.45, 7, fade()), 0.25, d * 0.4], [knock('iron', [0.9, 1.2, 0.8][i], 0.0007), 0.22, d * 0.7], [squelch(0.3, 7, 160, 480), 0.2, 0.05]); }) },
    widowIdle: { n: 1, from: 4, lufs: -30, make: say(0.15, () => lay([throats(wid(2.1, 48, 'uou', { bend: pts([0, -1], [0.8, 2], [2.1, -4]), loud: sob(2.1, 2.4), eff: 0.25, breath: 0.9 }), [0, 0.3], 0.2), 1], [cloth(1.1, hump(0.5, 1.1), 0.3), 0.15, 0.4])) },
  },
  foe_hound: {
    houndNotice: {
      n: 2,
      from: 2,
      lufs: -16,
      make: say(0.1, i =>
        i
          ? lay([growl(0.8, sweep(34, 58, 0.8), 'uoa'), 0.8], [rope(0.7, sweep(26, 70, 0.7), rise()), 0.5], [bark(0.26, 1, 170, 90), 1, 0.78])
          : lay([rope(0.35, sweep(40, 100, 0.35), rise()), 0.7], [bark(0.15, 1.18, 210, 140), 0.9, 0.3], [bark(0.15, 1.12, 200, 130), 0.95, 0.52], [bark(0.22, 1.04, 185, 95), 1, 0.76]),
      ),
    },
    houndWind: { n: 2, from: 3, lufs: -20, make: say(0.1, i => { const d = [0.8, 0.62][i]; return lay([rope(d, sweep([28, 40][i], [58, 84][i], d), hump(0.75, d)), 1], [growl(d, sweep([36, 44][i], [48, 66][i], d), ['uoe', 'ou'][i], [1.05, 1.2][i]), 1]); }) },
    houndAtk: { n: 2, from: 5, lufs: -16, make: say(0.1, i => (i ? lay([bark(0.24, 0.98, 230, 110), 1], [rope(0.24, sweep(240, 120, 0.24), fade()), 0.35, 0.03]) : lay([bark(0.12, 1.2, 260, 170), 0.9], [bark(0.16, 1.1, 230, 110), 1, 0.17], [nz(0.04, dec(0.02, 0.0004), k(1700), 1), 0.4, 0.17], [rope(0.2, k(200), fade()), 0.3, 0.2]))) },
    houndHeavy: { n: 2, from: 2, lufs: -15, make: say(0.1, i => { const d = [0.46, 0.34][i]; return lay([bark(d, [0.95, 1.08][i], [140, 175][i], [74, 100][i]), 1], [growl(d, k([52, 64][i]), 'ao'), 0.4], [whoosh(0.4, 900, 250, 0.5, 1.2), 0.5], [rope(0.4, sweep(60, 240, 0.4), rise()), 0.5]); }) },
    houndHurt: { n: 2, from: 4, lufs: -17, make: say(0.1, i => lay([bark([0.3, 0.17][i], [1.42, 1.6][i], [360, 480][i], [170, 300][i], 1.6), 1], [nz(0.04, dec(0.022, 0.0004), k(1300), 1), 0.7], [rope(0.26, sweep(230, 50, 0.26), fade()), 0.4])) },
    houndDie: {
      n: 3,
      lufs: -18,
      anew: true,
      make: say(0.15, i =>
        lay(
          ...[
            [0, 1, 2].map(j => [bark(0.26 - 0.03 * j, 1.6, 380 - 60 * j, 180 - 20 * j, 1.8), 0.7 - 0.18 * j, j * 0.36]),
            [[bark(0.2, 1.7, 440, 260, 1.8), 0.8], [bark(0.24, 1.6, 360, 180, 1.8), 0.55, 0.28], [bark(0.2, 1.55, 280, 140, 1.8), 0.35, 0.72], [bark(0.18, 1.5, 220, 120, 1.8), 0.22, 1.1]],
            [[bark(0.34, 1.45, 340, 120, 1.7), 0.8], [mouthed(slip(1.1, sweep(150, 60, 1.1), hump(0.15, 1.1), 0.2), 'eou', 2, 1.4, 1.5), 0.5, 0.4]],
          ][i],
          [rope([1.4, 1.5, 1.6][i], sweep([140, 160, 120][i], 13, 1.5), fade()), 0.8, 0.25],
        ),
      ),
    },
    // a heap of wet mooring rope, let fall
    houndFall: { n: 3, lufs: -20, make: say(0.1, i => lay([thump([96, 84, 104][i], 0.13, 0.5), 1], [knock('flesh', [1.2, 1.5, 1][i], 0.004), 0.5], [cloth(0.5, hump(0.12, 0.5), 0.9), 0.8], [rope(0.5, sweep([170, 130, 200][i], 22, 0.5), fade()), 0.8, 0.015], [thump(130, 0.07, 0.4), 0.45, [0.13, 0.18, 0.1][i]], [silt(0.4, hump(0.15, 0.4), k(700), 2), 0.35])) },
    // tarred oak pegs for teeth
    houndBite: { n: 4, lufs: -16, make: say(0.1, i => { const t = [0.2, 0.17, 0.22, 0.18][i]; return lay([whoosh(t + 0.02, [1700, 2100, 1500, 1900][i], 500, 0.85, 1.2, 1.5), 0.35], [rope(t, sweep(60, 280, t), rise()), 0.35], [knock('bone', [1.5, 1.2, 1.7, 1.35][i], 0.0003), 1, t], [knock('wood', [1.1, 0.9, 1.25, 1][i], 0.0003), 0.7, t + 0.005], [rattle('bone', 0.06, [5, 7, 4, 6][i], 0.5, 1, k(1), 0.0003), 0.5, t - 0.006], [thump([150, 170, 140, 160][i], 0.05), 0.6, t]); }) },
    houndHowl: { n: 2, from: 2, lufs: -16, make: say(0.25, i => lay([howl(['f c2/.8 ~g2/2 ~g#2/.6 ~g2/1.4 ~d2/1.2', 'f f2/.6 ~a2/.5 ~c3/2.1 ~b2/.8 ~g2/1.4 ~e2/.8'][i], [96, 102][i], [1.05, 1.24][i], ['uoou', 'uoao'][i]), 1], [rope(3.4, k([22, 30][i]), hump(0.4, 3.4)), 0.2])) },
    houndPull: { n: 1, from: 3, lufs: -16, make: say(0.1, () => lay([cloth(0.32, hump(0.2, 0.32), 0.8), 0.7], [rope(0.8, sweep(44, 260, 0.7), hump(0.7, 0.8)), 1, 0.05], [growl(0.7, sweep(44, 60, 0.7), 'oua'), 0.75, 0.08])) },
    houndCreak: { n: 1, from: 3, lufs: -23, make: say(0.1, () => lay([rope(1, sweep(20, 160, 1), rise()), 1], [strain(0.9, 1, 26, 130), 0.45])) },
    houndIdle: { n: 2, from: 4, lufs: -31, make: say(0.1, i => (i ? lay([rope(0.9, k(18), hump(0.4, 0.9)), 0.6], [exhale(0.24, 1, 1.35), 0.4, 0.1], [exhale(0.24, 1, 1.35), 0.4, 0.38], [exhale(0.24, 1, 1.35), 0.36, 0.66]) : lay([rope(1, sweep(16, 30, 1), hump(0.5, 1)), 0.7], [growl(0.7, k(34), 'u'), 0.25, 0.2], [exhale(0.4, 1, 1.25), 0.35, 0.75]))) },
  },
  foe_fencer: {
    fencerNotice: { n: 2, from: 2, lufs: -18, make: say(0.1, i => lay([skin([0.45, 0.26][i], [90, 56][i], [5000, 1400][i], [1300, 5600][i]), 1], [slip(0.36, sweep(1300, 2800, 0.36), hump(0.6, 0.36), 0.3, 0.0002), 0.12, [0.4, 0.22][i]], [steel([1400, 1560][i], 1.2), 0.5, [0.74, 0.5][i]], [steel([1400, 1560][i], 0.5), 0.22, [0.9, 0.62][i]], [cloth(0.3, hump(0.4, 0.3), 0.5), 0.3, [0.56, 0.34][i]], [squelch(0.3, 8, 400, 1200), 0.2, 0.1])) },
    fencerWind: { n: 3, from: 2, lufs: -21, make: say(0.1, i => { const d = [0.36, 0.46, 0.4][i]; return lay([steel([1420, 1540, 1480][i], 0.8, 0.0003), 0.34], [skin(d, [50, 74, 60][i], [1700, 2300, 5200][i], [5400, 4600, 2400][i]), 0.75], [inhale(0.3, 1, [1.5, 1.75, 1.6][i]), 0.45, 0.08], [slip(d, sweep(900, 2600, d), rise(), 0.3, 0.0002), 0.1]); }) },
    fencerClash: { n: 2, from: 4, lufs: -12, make: say(0.1, i => lay([steel([1190, 1510][i], 1), 1], [steel([820, 980][i], 0.8), 0.5], [tick(6200, 0.016), 0.6], [slip([0.16, 0.09][i], k([2300, 3000][i]), fade(), 0.3, 0.0002), 0.34, 0.02], [steel([1240, 1460][i], 0.5), 0.35, [0.11, 0.07][i]])) },
    fencerHurt: { n: 2, from: 4, lufs: -18, make: say(0.1, i => lay([nz(0.22, hump(0.15, 0.22), sweep([2200, 3100][i], [700, 1200][i], 0.22), 2.2), 0.8], [skin([0.3, 0.18][i], [70, 44][i], 5200, [1100, 1700][i]), 0.7], [squelch(0.26, 13, 400, 1500), 0.5], [tone(0.18, dec(0.15, 0.004), sweep([1250, 1800][i], [560, 760][i], 0.15), 0.3), 0.34])) },
    fencerInk: { n: 2, from: 2, lufs: -16, make: say(0.1, i => lay([nz(0.75, t => K.ss(0, 0.02, t) * exp(-t * [4.2, 6][i]), sweep([1650, 2200][i], 240, 0.5), 0.8, 'lp'), 1], [bubbles(0.9, [74, 48][i], [180, 240][i], 950, fade()), 0.6], [thump([62, 78][i], 0.2), 0.4], [squelch(0.3, 12, 300, 1000), 0.25])) },
    // the colours go through him once more, each time slower
    fencerDie: {
      n: 3,
      lufs: -18,
      anew: true,
      make: say(0.15, i => {
        let t = [0, 0.1, 0.04][i];
        return lay(...Array.from({ length: [7, 6, 8][i] }, (_, j) => {
          const at = t;
          t += [0.2 + 0.08 * j, 0.26 + 0.07 * j, 0.14 + 0.075 * j][i];
          return i === 1 ? [skin(0.22 + 0.06 * j, 38, j % 2 ? 1300 : 4000 - 420 * j, j % 2 ? 3600 - 400 * j : 1200), 0.8 - 0.11 * j, at] : [skin(0.18 + 0.06 * j, i ? 30 : 34, i ? 5200 - 480 * j : 4200 - 420 * j, i ? 1500 : 1200), 0.8 - 0.09 * j, at];
        }), [nz([1.4, 1.5, 1.2][i], hump(0.22, [1.4, 1.5, 1.2][i], 1.3), sweep([1300, 1200, 1600][i], [260, 240, 340][i], 1.3), 1.4), 0.4, 0.3], [squelch(1, [20, 22, 15][i], 240, 800), 0.4, 0.8]);
      }),
    },
    // there is little to him, but the blade is steel
    fencerFall: { n: 3, lufs: -19, make: say(0.1, i => lay([thump([112, 100, 122][i], 0.1, 0.4), 0.7], [cloth(0.45, hump(0.18, 0.45), 0.9), 0.7], [squelch(0.3, 10, 300, 1000), 0.4, 0.01], ...[0, 1, 2, 3].map(j => [steel([1480, 1430, 1520][i], [1.4, 0.7, 0.45, 0.3][j]), [0.45, 0.26, 0.16, 0.1][j], [0.03, 0.05, 0.02][i] + [0, 0.17, 0.29, 0.37][j] * [1, 1.2, 0.85][i]]), [rattle('iron', 0.4, 5, 0.4, 0.8, fade()), 0.25, 0.04])) },
    // what he had behind his back is no blade: it uncoils, and the end of it cracks
    fencerWhip: { n: 4, lufs: -15, make: say(0.1, i => { const t = [0.24, 0.2, 0.27, 0.22][i], f = [1, 1.16, 0.9, 1.07][i]; return lay([whoosh(t + 0.08, 1300 * f, 210, t / (t + 0.08), 1, 1.7), 1], [whoosh(t + 0.04, 3600 * f, 700, t / (t + 0.04), 1.6, 3), 0.55, 0.01], [skin(t, [22, 18, 26, 20][i], 1500, 4200 * f), 0.35], [nz(0.05, dec([0.008, 0.011, 0.007, 0.009][i], 0.0002), k(2900 * f), 0.6), 3.4, t], [knock('bone', [2.6, 3.1, 2.3, 2.8][i], 0.0002), 0.6, t], [knock('flesh', [1.9, 2.3, 1.6, 2.1][i], 0.0004), 0.9, t], [squelch(0.26, [9, 12, 8, 10][i], 380, 1500), 0.4, t + 0.01], [cloth(0.2, hump(0.3, 0.2), 0.9), 0.3, t + 0.02]); }) },
    fencerStep: { n: 2, from: 4, lufs: -33, make: say(0.1, () => lay([nz(0.07, dec(0.04, 0.003), k(rr(1300, 1800)), 1.2), 0.6], [knock('flesh', rr(0.35, 0.5), 0.002), 0.5], [cloth(0.16, hump(0.4, 0.16), 0.7), 0.3])) },
    fencerIdle: { n: 1, from: 4, lufs: -33, make: say(0.1, () => lay([skin(0.6, 44, 3400, 1800), 0.5], [skin(1, 66, 1500, 3300), 0.55, 0.45], [squelch(0.9, 7, 400, 1000), 0.16, 0.2])) },
  },
  foe_penitent: {
    penitentNotice: { n: 2, from: 2, lufs: -15, make: say(0.1, i => { const d = [1.35, 0.9][i]; return lay([bronze(one(throats(pen(d, [37, 43][i], ['uoa', 'ae'][i], { eff: 1, bend: i ? crack(d, -3, 4, -3) : pts([0, -4], [0.5, 3], [0.8, 0], [d, -5]), rough: k(0.65), loud: i ? swell(0.05, d, 0.45) : two(d) }), [0, 0.4, 7])), [117, 131][i], 0.8), 1], [bell([233, 262][i], 1.4, 0.0004, 0.004), 0.35], [cinders(0.8, 7), 0.12]); }) },
    // he fills himself with air and the bronze gives: a groan that climbs, and sparks
    penitentWind: {
      n: 4,
      lufs: -18,
      anew: true,
      make: say(0.1, i => {
        const d = [0.7, 0.78, 0.64, 0.74][i];
        return lay([bronze(cry(pen(d, [38, 36, 41, 39][i], ['uo', 'oa', 'ue', 'oe'][i], { bend: sweep(0.5, [6, 8, 5, 7][i], d), loud: grow(d), eff: 1, rough: k(0.6) })), 123, 0.7), 1], [groan(d, [44, 36, 60, 50][i], [170, 150, 210, 190][i], [430, 380, 520, 470][i]), 0.6], [cinders(d, 14), 0.24], [strain(d * 0.85, 1.6, 34, 110), 0.28]);
      }),
    },
    penitentAtk: { n: 2, from: 4, lufs: -17, make: say(0.1, i => { const d = [0.62, 0.42][i]; return lay([bronze(cry(pen(d, [40, 47][i], ['ao', 'e'][i], { eff: 1.1, bend: i ? fall(d, 4, -3) : arc(3, 4, 5, d), loud: i ? swell(0.02, d, 0.5) : two(d), rough: k(0.6) })), 130), 1], [clang(520, 14, 0.4, 0.0005, 4200, 900), 0.12]); }) },
    penitentHurt: { n: 2, from: 4, lufs: -14, make: say(0.1, i => { const d = [0.5, 0.32][i]; return lay([bell([262, 355][i], 1.1, 0.0002, 0.005), 0.9], [tick(4200, 0.02), 0.4], [cinders(0.4, 8), 0.2], [bronze(cry(pen(d, [44, 51][i], ['oau', 'e'][i], { bend: i ? fall(d, 1, -5) : pts([0, -1], [0.1, 4], [d, -6]), loud: swell(0.01, d, 0.6), eff: 0.9 })), 130), 0.65, 0.02]); }) },
    penitentStagger: { n: 2, from: 2, lufs: -12, make: say(0.1, i => { const d = [1.3, 0.9][i]; return lay([cracked([155, 175][i], 1.8, 0.0004, 0.6), 1], [bronze(cry(pen(d, [46, 42][i], ['oau', 'ua'][i], { bend: i ? pts([0, 1], [0.15, 5], [d, -7]) : pts([0, 4], [0.4, -1], [d, -10]), rough: k(0.65), loud: i ? swell(0.03, d, 0.6) : two(d) })), 123), 0.7, 0.05], [rattle('slag', 0.8, 28, 0.6, 1.9, fade()), 0.32, 0.1]); }) },
    // the bell he is cracks, and the fire in it goes out
    penitentDie: {
      n: 3,
      lufs: -14,
      anew: true,
      make: say(0.15, i => {
        const d = [2, 2.3, 2.6][i];
        return lay([cracked([146, 138, 155][i], 2.6, 0.0005, [0.8, 0.8, 0.65][i]), 0.9], [cracked([219, 207, 196][i], 1.2, 0.0004, 0.6), i ? 0.35 : 0.2, [0.6, 0.5, 0.36][i]], [bronze(cry(pen(d, [42, 45, 40][i], ['aou', 'eao', 'oau'][i], { bend: [pts([0, 0], [2, -7]), pts([0, 2], [0.7, 0], [1.1, 1], [2.3, -10]), pts([0, -3], [0.5, 3], [1.3, 0], [2.6, -9])][i], loud: swell(0.08, d, 0.65), rough: pts([0, 0.4], [d, 0.9]) })), 110), 0.75, 0.1], [nz(1.7, hump(0.2, 1.7), sweep(700, 180, 1.6), 1, 'lp'), 0.35, 1.2], [nz(1.6, hump(0.2, 1.6, 1.3), k(5100), 1), 0.08, 1.3], ...some(10, k(1), t => [tick(rr(2400, 5600), 0.01), rr(0.1, 0.4), 2 + t * 1.7]));
      }),
    },
    // bell metal on stone, one knee and then the other
    penitentKnees: { n: 3, lufs: -15, make: say(0.1, i => { const t = [0.07, 0.11, 0.05][i]; return lay([knock('iron', [3.3, 3, 3.6][i], 0.0005), 1], [knock('iron', [2.8, 3.2, 2.6][i], 0.0005), 0.8, t], [clang([520, 610, 450][i], 14, 0.5, 0.0004, 4200, 900), 0.5], [clang([680, 540, 590][i], 12, 0.4, 0.0004, 4200, 900), 0.36, t], [knock('stone', 1.8, 0.0003), 0.9], [knock('stone', 1.4, 0.0003), 0.6, t], [thump([64, 70, 58][i], 0.2, 0.5), 0.6], [bell([175, 190, 162][i], 0.9, 0.0006, 0.004), 0.4], [rattle('slag', 0.8, [26, 18, 32][i], 0.4, 1.5, fade(1.3)), 0.6, 0.02], [cinders(0.5, 9), 0.2, 0.04]); }) },
    penitentCurl: { n: 2, from: 2, lufs: -16, make: say(0.1, i => lay(...[0, 1, 2, 3, 4, 5, 6, 7].slice(i).flatMap(j => [[knock('iron', rr(1.8, 3), 0.0009), 0.8, j * [0.05, 0.066][i]], [bell([185, 208][i] * 1.06 ** j, 0.4, 0.0008, 0.004), 0.2, j * [0.05, 0.066][i]]]), [thump(68, 0.2, 0.4), 0.8, [0.42, 0.52][i]], [cinders(0.4, 6), 0.12, 0.1])) },
    penitentUncurl: { n: 2, from: 2, lufs: -18, make: say(0.1, i => lay(...[0, 1, 2, 3, 4, 5, 6].map(j => j * [0.092, 0.066][i]).flatMap((t, j) => [[knock('iron', rr(1.6, 2.8), 0.0009), 0.7, t], [bell([262, 297][i] * 0.95 ** j, 0.5, 0.0008, 0.004), 0.2, t]]), [strain(0.65, 2.2, 100, 28), 0.42], [exhale(0.8, 1, [0.65, 0.78][i]), 0.42, 0.45])) },
    penitentPray: { n: 2, from: 3, lufs: -22, make: say(0.15, i => { const x = { type: 3, effort: 0.35, vib: 0.03, breath: 0.2 }, l = score(['mp b2/.4=da b2/.6=ren b2/.5=so b2/.5=le ~c3/.6=va ~b2/1.4=sun', 'mp a2/.5=mi b2/.5=se b2/.8=a b2/.4=ma ~a2/.6=le ~f#2/1.6=ren'][i], 84, 0.1); return lay([bronze(sing(l, x), 123, 0.8), 1], [bronze(sing(up(l, 0.3, 0.03), x), 124, 0.8), 0.5]); }) },
    penitentIdle: { n: 2, from: 3, lufs: -31, make: say(0.1, i => lay(...some([4, 6][i], k(1), t => [tick(rr(2600, 5200), 0.01), rr(0.2, 0.7), t * 1.6]), ...some(4, k(1), t => [bell(rr(900, 1700), 0.3, 0.0002), 0.05, t * 1.6]), [bronze(cry(pen([1.5, 1][i], [35, 37][i], ['uo', 'm'][i])), 123), 0.32])) },
  },
};

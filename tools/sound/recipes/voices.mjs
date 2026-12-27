// Creatures again: up to 0.7 most of them had one way to take notice, to wind up, to reel and to die. Here are the others, out of the same throats, ropes and
// bells (kit.mjs), each with another length, pitch, vowel and turn. What warns of a blow keeps its shape, so that whoever knows the old one knows these too.
// anew: the old takes were too dull to be heard in a fight, and these stand in for them.
import * as K from '../kit.mjs';
const { seed, rr, pts, arc, swell, sweep, hump, dec, fade, rise, mid, throats, cry, one, sing, score, up, held, inhale, exhale, mouthed, bowed, whoosh, cloth, silt, bubbles, grains, rattle, knock, slip, rope, pluck, glass, bell, plateM, bank, blow, thump, tick, tone, nz, lpf, hpf, norm, addb, peak, lay, done, m2f, clang, squelch, strain, within, slosh, links, cracked, drip, rev, SR } = K,
  k = K.K,
  { max, min, abs, exp, sin, PI } = Math;

// how near it stands: how much of the few metres round it is heard
const say = (near, f, low) => (r, i) => {
    seed('again ' + r());
    return done(f(i), near, low);
  },
  fall = (d, a, b) => pts([0, a], [d, b]),
  crack = (d, lo, hi, end) => pts([0, lo], [d * 0.3, lo + 2], [d * 0.36, hi], [d * 0.65, hi - 1], [d, end]), // the voice breaks upward
  two = d => t => max(swell(0.03, d * 0.38, 0.5)(t), swell(0.05, d * 0.6, 0.5)(t - d * 0.4)), // twice in one breath
  grow = d => t => 0.3 + (0.7 * t) / d;

// the Brine Chorister: three throats, a semitone and a tritone apart, that were taught one psalm
const chor = (d, m, vow, o) => ({ type: 1, d, m, vow, breath: 0.35, eff: 0.7, size: 1.02, ...o }),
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
const some = (n, dens, f) => Array.from({ length: n }, () => {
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
const jar = (x, open = 0) => {
    const y = lpf(x.slice(), 620 + 3000 * open);
    return addb(y, norm(bank(x, [[388, 0.5, 0.02], [1010, 0.4, 0.012], [1740, 0.3, 0.008], [2900, 0.2, 0.004]], x.length / SR + 0.4), peak(y)), 0.35);
  },
  oar = (s, hard = 0.0008) => addb(knock('hollow', s * 0.8, hard), knock('wood', s * 1.3, hard * 0.6), 0.8);

// the Hollow Fathomer: his own noises, gone sour, in a helm with nothing in it but a mouth
const hel = (d, f0, vow, rough, eff, breath, bend, cut = 2100) => {
  const x = cry({ type: 3, d, m: 69 + 12 * Math.log2(f0 / 440), vow, eff, breath, bend, rough: k(rough), loud: swell(0.03, d, 0.5) }),
    r = bank(x, [[520, 0.06, 0.05], [760, 0.05, 0.035], [1330, 0.04, 0.02], [2100, 0.03, 0.012], ...(cut > 2100 ? [[3150, 0.03, 0.012]] : [])], x.length / SR + 0.1);
  return lpf(addb(x, norm(r), 0.8), cut);
};

// the Lantern Widow
const wid = (d, m, vow, o) => ({ type: 1, size: 0.72, d, m, vow, breath: 0.5, eff: 0.5, wet: 0.3, vib: 0.15, ...o }),
  sob = (d, rate) => t => swell(0.05, d, 0.5)(t) * (0.35 + 0.65 * abs(sin(PI * rate * t)) ** 0.7);

// Haul Hounds: mooring ropes that were good dogs
const bark = (d, size, r0, r1, q = 1) => {
    const x = slip(d, sweep(r0, r1, d), hump(0.25, d), 0.22);
    return hpf(mouthed(addb(x, nz(d, hump(0.2, d, 1.5), k(900), 0.8), peak(x) * 0.5), 'oau', 2, size, q, 0.2), 160);
  },
  growl = (d, r, vow, size = 1.1) => mouthed(slip(d, r, hump(0.6, d), 0.15, 0.0012), vow, 3, size),
  howl = (line, bpm, size, vow = 'uoou') => mouthed(bowed(score(line, bpm), { kind: 3, press: 0.82, bite: 0.2, vib: 0.3, vrate: 4.2, air: 1.5, glide: 0.7 }), vow, 3, size, 1.2, 0.3);

// the Mantle Fencer: a thin blade, a wet coat, and skin that ticks as it changes
const skin = (d, n, f0, f1) => heap(Array.from({ length: n }, (_, i) => [tick(f0 * (f1 / f0) ** (i / n) * rr(0.93, 1.07), 0.004), rr(0.4, 1), (i / n) * d + rr(0, 0.004)])),
  steel = (f, d, hard = 0.00015) => bank(blow(hard, 0.3), [[f, d, 0.5], [f * 1.51, d * 0.9, 0.8], [f * 2.31, d * 0.7, 0.8], [f * 3.42, d * 0.5, 0.6], [f * 4.77, d * 0.35, 0.4], [f * 6.1, d * 0.22, 0.3]], d * 1.1);

// the Slag Penitent: a sinner cast in bell metal
const pen = (d, m, vow, o) => ({ type: 3, d, m, vow, breath: 0.25, eff: 0.6, ...o }),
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
      n: 2,
      from: 3,
      lufs: -14,
      make: say(0.15, i => {
        const s = new K.St();
        for (let j = 0; j < 3; j++) {
          // i 0: they go out one after another. 1: the last one finds its note of the psalm, and loses it
          const d = i ? [1.1, 1.5, 2.9][j] : [2.5, 1.2, 1.9][j],
            bend = i && j === 2 ? pts([0, -2], [0.6, 0], [1.6, 0], [2.9, -12]) : pts([0, 2], [0.4, 0], [d, -8 - 2 * j]);
          s.put(cry(chor(d, (i ? [60, 61, 64] : [58, 64, 52])[j], (i ? 'oau' : ['eou', 'iau', 'aou'][j]), { bend, loud: swell(0.05, d, i && j === 2 ? 0.45 : 0.7), wet: 0.8, rough: pts([0, 0.3], [d, i && j === 2 ? 0.4 : 0.85]) })), 0.6, j * (i ? 0.1 : 0.22), j * 0.35 - 0.35);
        }
        const e = i ? 2.5 : 1.7;
        return lay([s, 1], [bubbles(1.8, 60, 320, 1500, rise()), 0.3, 0.7, 0], [exhale(1.3, 1, 1), 0.2, e, 0], [cloth(0.5, hump(0.3, 0.5), 1), 0.3, e - 0.4, 0], [thump(78, 0.12, 0.4), 0.5, e - 0.3, 0]);
      }),
    },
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
    abbessHurt: {
      n: 2,
      from: 4,
      lufs: -16,
      make: say(0.15, i => {
        const d = [0.7, 0.42][i];
        return lay([throats({ type: 0, d, m: [73, 79][i], vow: ['oea', 'ie'][i], bend: i ? fall(d, 1, -6) : crack(d, -2, 3, -5), loud: swell(0.01, d, 0.6), rough: k(0.4), size: 0.92 }, [0, 1, -11], 0.4), 1], [knock('shell', 1.6, 0.0003), 0.22], [rattle('shell', 0.25, 6, 0.5, 1.2, fade()), 0.12, 0.03]);
      }),
    },
    pearlShot: { n: 3, from: 3, lufs: -18, make: say(0.1, i => lay([tone(0.35, dec(0.25, 0.002), sweep([1500, 1900, 2150][i], [500, 640, 700][i], 0.2), 0.25), 0.6], [whoosh(0.3, 2800, 800, 0.25, 1.4), 0.7], [glass([1700, 2100, 2350][i], 0.3, 0.0004), 0.3], [drip([600, 800, 700][i], 0.02), 0.2, 0.03])) },
    pearls: { n: 1, from: 2, lufs: -19, make: (r) => { seed('again ' + r()); return done(lay(...[95, 91, 88, 84, 83, 79, 77].map((m, j) => [glass(m2f(m), 1.3, 0.0005), 0.6, j * 0.085, rr(-0.7, 0.7)])), 0.3, 0.8, 'hall'); } },
    pop: { n: 3, from: 4, lufs: -19, make: say(0.1, () => lay([drip(rr(380, 640), rr(0.025, 0.04), rr(1.8, 2.8)), 0.9], [tick(rr(3600, 5000), 0.02), 0.5], [glass(2093 * rr(0.85, 1.2), 0.4, 0.0004), 0.3, 0.01])) },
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
    gleanerDie: { n: 1, from: 2, lufs: -14, make: say(0.15, () => lay([rope(1, sweep(220, 16, 1), fade()), 0.6], [knock('glass', 3.4, 0.0003), 0.6], [knock('glass', 2.8, 0.0003), 0.55, 0.5], [knock('glass', 2.3, 0.0003), 0.4, 1.3], [floats(2, 30, fade()), 0.7, 0.2], [cloth(1.5, hump(0.3, 1.5), 1), 0.6, 0.5], [gasps(2.2, 30, false, fade(0.6)), 1, 0.3], [hands(1.5, 26, fade()), 0.5, 1.1], [exhale(1.9, 1, 1.25), 0.45, 2.3])) },
    gleanerDrop: { n: 2, from: 2, lufs: -12, make: say(0.1, i => { const t = [0.72, 0.52][i]; return lay([rope(0.14, k([240, 360][i]), fade()), 0.5], [whoosh(t, [950, 1250][i], 230, 0.86, 1.1, 1.3), 0.9, 0.04], [floats(0.55, 9, mid()), 0.4, 0.1], [knock('flesh', [3, 2.3][i], 0.003), 0.9, t], [thump([55, 66][i], 0.3, 0.5), 0.9, t], [hands(0.4, 18, fade()), 0.6, t], [floats(0.4, 8, fade()), 0.35, t + 0.02]); }) },
    gleanerWrap: { n: 2, from: 2, lufs: -14, make: say(0.1, i => lay(...[0, 1, 2, 3, 4].slice(i).flatMap(j => [[rope(0.35, sweep(60, rr(240, 330), 0.35), rise()), 0.7, j * rr(0.09, 0.13)], [knock('flesh', rr(0.8, 1.4), 0.002), 0.6, 0.08 + j * rr(0.11, 0.15)]]), [gasps(0.8, 12, false, k(1)), 0.7, 0.1], [cloth(0.6, hump(0.3, 0.6), 1), 0.6])) },
    gleanerCut: { n: 1, from: 2, lufs: -15, make: say(0.1, () => lay([pluck(m2f(46), 0.9, 0.8, 0.2), 0.5], [nz(0.05, dec(0.03, 0.0004), k(1500), 1), 0.8], [nz(0.05, dec(0.03, 0.0004), k(1900), 1), 0.6, 0.07], [whoosh(1.2, 450, 1700, 0.3, 2.4, 0.8), 0.5, 0.03], [knock('glass', 2.7, 0.0003), 0.5, 0.02], [cry({ type: 1, d: 1.1, m: 61, vow: 'ha', eff: 0.2, breath: 1.6, bend: pts([0, 0], [1.1, 6]), loud: swell(0.2, 1.1, 0.7) }), 0.42, 0.1], [floats(0.6, 9, fade()), 0.4])) },
    gleanerStep: { n: 2, from: 5, lufs: -29, make: say(0.1, () => lay([knock('flesh', rr(0.6, 0.85), 0.0014), 0.8], [cloth(0.34, hump(rr(0.3, 0.5), 0.34), 1), 0.6], [silt(0.3, hump(0.5, 0.3), k(rr(800, 1100)), 2), 0.3], [floats(0.2, 1, k(1)), 0.12, 0.05])) },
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
    mournerDie: {
      n: 1,
      from: 2,
      lufs: -15,
      make: say(0.25, () => lay([strain(1.2, 2, 100, 16, 0.3, 0.2), 0.6], [oar(1.3), 0.4, 0.9], [knock('glass', 4.4, 0.0004), 0.7, 1.05], [knock('glass', 3, 0.0004), 0.4, 1.2], [rattle('glass', 0.9, 44, 1, 3.4, fade(1.5), 0.0003), 0.5, 1.07], [nz(1.3, hump(0.2, 1.3), sweep(1400, 380, 1.2), 0.8), 0.6, 1.1], [bubbles(1.4, 100, 280, 1500, fade()), 0.5, 1.15], [cloth(0.6, hump(0.3, 0.6), 0), 0.4, 0.9], [thump(58, 0.3, 0.5), 0.6, 1.25], [sing(score('mp c5/1.4=o ~e5/.8=a ~a4/2.6=ah', 60), { type: 0, effort: 0.3, breath: 0.5, vib: 0.1, glide: 0.3 }, 0.8), 0.34, 2.2])),
    },
    mournerIdle: { n: 1, from: 4, lufs: -29, make: say(0.1, () => lay([strain(0.5, 1.6, 60, 24, 0.3), 0.7], [oar(0.75, 0.0015), 0.35, 0.5], [strain(0.6, 1.2, 30, 70), 0.4, 0.8], [cloth(0.7, hump(0.5, 0.7), 0), 0.18, 0.2], [jar(slosh(0.9)), 0.28, 0.1])) },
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
    hollowStagger: { n: 2, from: 2, lufs: -14, make: say(0.1, i => { const d = [1.15, 0.75][i]; return lay([rattle('iron', 0.6, 16, 0.7, 1.9, fade(), 0.0007), 0.5], [hel(d, [92, 110][i], ['oau', 'ae'][i], 0.95, 0.8, 0.8, i ? pts([0, 1], [0.12, 5], [d, -8]) : pts([0, 5], [0.4, -2], [0.6, 0], [d, -11]), 2600), 1, 0.05], [thump(80, 0.14, 0.4), 0.5, [0.36, 0.22][i]], [thump(70, 0.12, 0.4), 0.35, [0.62, 0.4][i]], [links(0.5, 18, fade()), 0.2, 0.1]); }) },
    hollowDie: { n: 1, from: 2, lufs: -16, make: say(0.2, () => lay([hel(0.7, 104, 'ao', 0.7, 0.5, 0.9, fall(0.7, 3, -4), 2400), 0.7], [hel(1.2, 82, 'uo', 0.6, 0.25, 1.1, fall(1.2, 0, -5)), 0.7, 0.75], [exhale(1.5, 1, 0.66), 0.5, 1.5], [knock('iron', 2.6, 0.001), 0.5, 1.9], [thump(76, 0.22, 0.4), 0.6, 1.92], [rattle('iron', 1.2, 44, 0.6, 2, fade(), 0.0008), 0.8, 2.3], [thump(66, 0.26, 0.4), 0.75, 2.36], [knock('brass', 1.4, 0.0008), 0.35, 2.5], [links(0.9, 30, fade()), 0.3, 2.4], [tone(1.6, hump(0.15, 1.5), k(m2f(69)), 0.12), 0.1, 3])) },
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
    widowDie: { n: 1, from: 2, lufs: -14, make: say(0.2, () => lay([throats(wid(2.6, 52, 'eau', { bend: pts([0, 1], [0.5, 4], [1.2, -1], [2.6, -13]), loud: sob(2.6, 2.7), breath: 0.8 }), [0, 0.4, 7], 0.5), 1], [glass(m2f(74), 1.4, 0.002), 0.16, 1.9], [glass(m2f(73.4), 1.4, 0.002), 0.14, 1.94], [cloth(1.1, hump(0.3, 1.1), 0.4), 0.4, 1.8], [knock('bone', 3, 0.0008), 0.35, 2.05], [thump(54, 0.4, 0.5), 0.7, 2.1])) },
    widowStep: { n: 3, from: 4, lufs: -21, make: say(0.1, () => lay([thump(rr(60, 74), 0.16, 0.5), 1], [knock('bone', rr(1.8, 2.8), 0.0016), 0.2, rr(0, 0.02)], [cloth(0.32, hump(rr(0.3, 0.5), 0.32), 0.4), 0.5], [silt(0.3, hump(0.3, 0.3), k(rr(700, 1000)), 2), 0.4])) },
    // the lamp takes again, somewhere else
    widowLight: { n: 3, lufs: -18, make: say(0.12, i => lay([inhale([0.24, 0.3, 0.2][i], 1, 0.9), 0.4], [whoosh([0.34, 0.4, 0.3][i], [1900, 1600, 2300][i], 300, 0.45, 1, 1.4), 0.8, 0.08], [glass(m2f([69, 66, 71][i]), 0.9, 0.0012), 0.65, 0.17], [glass(m2f([69, 66, 71][i] - 6), 0.8, 0.002), 0.4, 0.2], [tone(0.9, hump(0.22, 0.88, 1.2), sweep(m2f([33, 31, 35][i]), m2f(38), 0.4), 0.5, 0.3), 0.5, 0.1], [grains(0.4, 12, 1500, 5200, 2, fade(), 0.002, 0.007), 0.16, 0.14])) },
    // no light, only her hem on the stone and somebody holding her breath. It goes round
    widowHem: { loop: 2.4, lufs: -25, make: say(0.1, () => lay([cloth(3.1, t => 0.5 + 0.5 * abs(sin(t * 2.62)) ** 1.5, 0.75), 1], [silt(3.1, t => 0.35 + 0.65 * abs(sin(t * 2.62 + 0.3)) ** 2, t => 900 + 500 * sin(t * 5.2), 3), 0.55], [bubbles(3, 16, 300, 900, k(1)), 0.12], [lpf(exhale(1, 1, 0.8), 1500), 0.3, 0.2], [lpf(inhale(0.8, 1, 0.8), 1500), 0.22, 1.5])) },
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
      n: 2,
      from: 2,
      lufs: -18,
      make: say(0.15, i =>
        i
          ? lay([bark(0.34, 1.45, 340, 120, 1.7), 0.8], [mouthed(slip(1.1, sweep(150, 60, 1.1), hump(0.15, 1.1), 0.2), 'eou', 2, 1.4, 1.5), 0.5, 0.4], [rope(1.6, sweep(120, 12, 1.6), fade()), 0.8, 0.3], [cloth(0.8, hump(0.4, 0.8), 0.8), 0.3, 1], [thump(84, 0.1), 0.45, 1.35])
          : lay([bark(0.2, 1.7, 440, 260, 1.8), 0.8], [bark(0.24, 1.6, 360, 180, 1.8), 0.55, 0.28], [bark(0.2, 1.55, 280, 140, 1.8), 0.35, 0.72], [bark(0.18, 1.5, 220, 120, 1.8), 0.22, 1.1], [rope(1.5, sweep(160, 16, 1.5), fade()), 0.8, 0.2], [cloth(0.7, hump(0.4, 0.7), 0.8), 0.3, 0.6], [thump(94, 0.1), 0.4, 0.95]),
      ),
    },
    houndHowl: { n: 2, from: 2, lufs: -16, make: say(0.25, i => lay([howl(['f c2/.8 ~g2/2 ~g#2/.6 ~g2/1.4 ~d2/1.2', 'f f2/.6 ~a2/.5 ~c3/2.1 ~b2/.8 ~g2/1.4 ~e2/.8'][i], [96, 102][i], [1.05, 1.24][i], ['uoou', 'uoao'][i]), 1], [rope(3.4, k([22, 30][i]), hump(0.4, 3.4)), 0.2])) },
    houndPull: { n: 1, from: 3, lufs: -16, make: say(0.1, () => lay([cloth(0.32, hump(0.2, 0.32), 0.8), 0.7], [rope(0.8, sweep(44, 260, 0.7), hump(0.7, 0.8)), 1, 0.05], [growl(0.7, sweep(44, 60, 0.7), 'oua'), 0.75, 0.08])) },
    houndCreak: { n: 1, from: 3, lufs: -23, make: say(0.1, () => lay([rope(1, sweep(20, 160, 1), rise()), 1], [strain(0.9, 1, 26, 130), 0.45])) },
    houndIdle: { n: 2, from: 4, lufs: -31, make: say(0.1, i => (i ? lay([rope(0.9, k(18), hump(0.4, 0.9)), 0.6], [exhale(0.24, 1, 1.35), 0.4, 0.1], [exhale(0.24, 1, 1.35), 0.4, 0.38], [exhale(0.24, 1, 1.35), 0.36, 0.66]) : lay([rope(1, sweep(16, 30, 1), hump(0.5, 1)), 0.7], [growl(0.7, k(34), 'u'), 0.25, 0.2], [exhale(0.4, 1, 1.25), 0.35, 0.75]))) },
  },
  foe_fencer: {
    fencerNotice: { n: 2, from: 2, lufs: -18, make: say(0.1, i => lay([skin([0.45, 0.26][i], [90, 56][i], [5000, 1400][i], [1300, 5600][i]), 1], [slip(0.36, sweep(1300, 2800, 0.36), hump(0.6, 0.36), 0.3, 0.0002), 0.12, [0.4, 0.22][i]], [steel([1400, 1560][i], 1.2), 0.5, [0.74, 0.5][i]], [steel([1400, 1560][i], 0.5), 0.22, [0.9, 0.62][i]], [cloth(0.3, hump(0.4, 0.3), 0.5), 0.3, [0.56, 0.34][i]], [squelch(0.3, 8, 400, 1200), 0.2, 0.1])) },
    fencerWind: { n: 3, from: 2, lufs: -21, make: say(0.1, i => { const d = [0.36, 0.46, 0.4][i]; return lay([steel([1420, 1540, 1480][i], 0.8, 0.0003), 0.34], [skin(d, [50, 74, 60][i], [1700, 2300, 5200][i], [5400, 4600, 2400][i]), 0.75], [inhale(0.3, 1, [1.5, 1.75, 1.6][i]), 0.45, 0.08], [slip(d, sweep(900, 2600, d), rise(), 0.3, 0.0002), 0.1]); }) },
    fencerAtk: { n: 2, from: 5, lufs: -19, make: say(0.1, i => lay([nz(0.1, hump(0.2, 0.1, 1.4), sweep([4600, 5800][i], [2400, 3200][i], 0.1), 1.4), 0.7], [whoosh([0.21, 0.15][i], [3700, 4700][i], 1300, 0.55, 1.8, 2.4), 0.8, 0.02], [steel([1430, 1530][i], 0.4), 0.2, 0.08], [cloth(0.2, hump(0.4, 0.2), 0.6), 0.3], [skin(0.1, 14, 3000, 5200), 0.25, 0.02])) },
    fencerClash: { n: 2, from: 4, lufs: -12, make: say(0.1, i => lay([steel([1190, 1510][i], 1), 1], [steel([820, 980][i], 0.8), 0.5], [tick(6200, 0.016), 0.6], [slip([0.16, 0.09][i], k([2300, 3000][i]), fade(), 0.3, 0.0002), 0.34, 0.02], [steel([1240, 1460][i], 0.5), 0.35, [0.11, 0.07][i]])) },
    fencerHurt: { n: 2, from: 4, lufs: -18, make: say(0.1, i => lay([nz(0.22, hump(0.15, 0.22), sweep([2200, 3100][i], [700, 1200][i], 0.22), 2.2), 0.8], [skin([0.3, 0.18][i], [70, 44][i], 5200, [1100, 1700][i]), 0.7], [squelch(0.26, 13, 400, 1500), 0.5], [tone(0.18, dec(0.15, 0.004), sweep([1250, 1800][i], [560, 760][i], 0.15), 0.3), 0.34])) },
    fencerInk: { n: 2, from: 2, lufs: -16, make: say(0.1, i => lay([nz(0.75, t => K.ss(0, 0.02, t) * exp(-t * [4.2, 6][i]), sweep([1650, 2200][i], 240, 0.5), 0.8, 'lp'), 1], [bubbles(0.9, [74, 48][i], [180, 240][i], 950, fade()), 0.6], [thump([62, 78][i], 0.2), 0.4], [squelch(0.3, 12, 300, 1000), 0.25])) },
    fencerDie: {
      n: 1,
      from: 2,
      lufs: -17,
      make: say(0.15, () => {
        let t = 0.1;
        return lay([steel(1430, 1.6), 0.4, 0.45], [steel(1430, 0.7), 0.25, 0.68], [steel(1430, 0.5), 0.16, 0.84], [rattle('iron', 0.4, 6, 0.4, 0.8, fade()), 0.3, 0.7], ...[0, 1, 2, 3, 4, 5].map(j => { const at = t; t += 0.26 + 0.07 * j; return [skin(0.22 + 0.06 * j, 38, j % 2 ? 1300 : 4000 - 420 * j, j % 2 ? 3600 - 400 * j : 1200), 0.8 - 0.11 * j, at]; }), [nz(1.5, hump(0.25, 1.5, 1.3), sweep(1200, 240, 1.4), 1.4), 0.4, 0.3], [squelch(1.1, 22, 240, 800), 0.4, 0.8], [cloth(0.6, hump(0.3, 0.6), 0.9), 0.4, 1.2]);
      }),
    },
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
    penitentStagger: { n: 2, from: 2, lufs: -12, make: say(0.1, i => { const d = [1.3, 0.9][i]; return lay([cracked([155, 175][i], 1.8, 0.0004, 0.6), 1], [bronze(cry(pen(d, [46, 42][i], ['oau', 'ua'][i], { bend: i ? pts([0, 1], [0.15, 5], [d, -7]) : pts([0, 4], [0.4, -1], [d, -10]), rough: k(0.65), loud: i ? swell(0.03, d, 0.6) : two(d) })), 123), 0.7, 0.05], [rattle('slag', 0.8, 28, 0.6, 1.9, fade()), 0.32, 0.1], [thump(66, 0.2, 0.4), 0.35, [0.5, 0.32][i]]); }) },
    penitentDie: { n: 1, from: 2, lufs: -13, make: say(0.15, () => lay([cracked(138, 2.6, 0.0005, 0.8), 0.9], [cracked(207, 1.2, 0.0004, 0.6), 0.4, 0.5], [bronze(cry(pen(2.3, 45, 'eao', { bend: pts([0, 2], [0.7, 0], [1.1, 1], [2.3, -10]), loud: swell(0.08, 2.3, 0.65), rough: pts([0, 0.4], [2.3, 0.9]) })), 110), 0.7, 0.1], [knock('slag', 4.4, 0.0004), 0.7, 1.3], [knock('slag', 3, 0.0004), 0.45, 1.55], [rattle('slag', 1.5, 64, 0.6, 2.5, fade(1.3)), 0.6, 1.3], [nz(1.7, hump(0.2, 1.7), sweep(700, 180, 1.6), 1, 'lp'), 0.35, 1.4], [nz(1.6, hump(0.2, 1.6, 1.3), k(5000), 1), 0.08, 1.5], ...some(10, k(1), t => [tick(rr(2400, 5600), 0.01), rr(0.1, 0.4), 2.1 + t * 1.7]))) },
    penitentCurl: { n: 2, from: 2, lufs: -16, make: say(0.1, i => lay(...[0, 1, 2, 3, 4, 5, 6, 7].slice(i).flatMap(j => [[knock('iron', rr(1.8, 3), 0.0009), 0.8, j * [0.05, 0.066][i]], [bell([185, 208][i] * 1.06 ** j, 0.4, 0.0008, 0.004), 0.2, j * [0.05, 0.066][i]]]), [thump(68, 0.2, 0.4), 0.8, [0.42, 0.52][i]], [cinders(0.4, 6), 0.12, 0.1])) },
    penitentUncurl: { n: 2, from: 2, lufs: -18, make: say(0.1, i => lay(...[0, 1, 2, 3, 4, 5, 6].map(j => j * [0.092, 0.066][i]).flatMap((t, j) => [[knock('iron', rr(1.6, 2.8), 0.0009), 0.7, t], [bell([262, 297][i] * 0.95 ** j, 0.5, 0.0008, 0.004), 0.2, t]]), [strain(0.65, 2.2, 100, 28), 0.42], [exhale(0.8, 1, [0.65, 0.78][i]), 0.42, 0.45])) },
    penitentPray: { n: 2, from: 3, lufs: -22, make: say(0.15, i => { const x = { type: 3, effort: 0.35, vib: 0.03, breath: 0.2 }, l = score(['mp b2/.4=da b2/.6=ren b2/.5=so b2/.5=le ~c3/.6=va ~b2/1.4=sun', 'mp a2/.5=mi b2/.5=se b2/.8=a b2/.4=ma ~a2/.6=le ~f#2/1.6=ren'][i], 84, 0.1); return lay([bronze(sing(l, x), 123, 0.8), 1], [bronze(sing(up(l, 0.3, 0.03), x), 124, 0.8), 0.5]); }) },
    penitentStep: { n: 2, from: 5, lufs: -21, make: say(0.1, () => lay([knock('iron', rr(2.6, 3.4), 0.001), 0.5], [thump(rr(68, 80), 0.14, 0.4), 1], [bell(rr(170, 225), 0.3, 0.0014, 0.004), 0.2], [knock('stone', rr(1.4, 1.9)), 0.4], [cinders(0.2, 2), 0.06, 0.05])) },
    penitentIdle: { n: 2, from: 3, lufs: -31, make: say(0.1, i => lay(...some([4, 6][i], k(1), t => [tick(rr(2600, 5200), 0.01), rr(0.2, 0.7), t * 1.6]), ...some(4, k(1), t => [bell(rr(900, 1700), 0.3, 0.0002), 0.05, t * 1.6]), [bronze(cry(pen([1.5, 1][i], [35, 37][i], ['uo', 'm'][i])), 123), 0.32])) },
  },
};

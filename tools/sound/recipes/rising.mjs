// New ground comes out of the silt (docs/REVEAL.md), and src/audio/rising.js lets it be heard: a ring of light runs outward and throws the silt up before
// it (REGIONRing); what stands there gathers itself out of the grains and closes (sets…, one for each matter, loudest at that moment); as the gold runs over
// it, it gives a note (REGIONNote), so that every place has a tune of its own, laid out by where its things stand; and wicks that the ring passes catch.
import * as D from '../dsp.mjs';
const { make, add, gain, noise, bp, lp, hp, burst, thump, strike, litter, bubbles, slip, line, bend, wander, loudness, SR } = D;

const { PI, sin, exp, min, max, pow } = Math,
  TAU = PI * 2,
  // [what, when, how loud]: each part is first made equally loud, so that the numbers are dB beside each other
  blend = (s, ...parts) => {
    const d = make(s);
    for (const [x, at, db] of parts) add(d, x, at, 0.1 * pow(10, (db - loudness(x, 0.05)) / 20));
    return d;
  },
  die = (a, k) => t => exp(-t * k) * min(1, t / a),
  tone = (s, f, env) => {
    const x = make(s);
    let p = 0;
    for (let i = 0; i < x.length; i++) {
      const t = i / SR;
      p += (TAU * (typeof f === 'function' ? f(t) : f)) / SR;
      x[i] = sin(p) * env(t);
    }
    return x;
  },
  // grains that come home: more and more of them, higher and closer, until there is no room left for another
  home = (at, r, f0, f1, n) => {
    const w = wander(r, 9),
      d = gain(bp(noise(at + 0.08, r), bend([0, f0], [at, f1]), 0.8), t => (t < at ? pow(t / at, 2) * (1 + 0.25 * w(t)) : exp(-(t - at) * 70)));
    for (let i = 0; i < n; i++) {
      const u = 1 - pow(1 - r(), 2) * 0.96, // most of them late
        t = max(0, u * at - 0.004);
      add(d, burst(0.03, r, r.log(f0, f1 * 1.6), 2, r.in(0.004, 0.016), 0.0004), t, (0.2 + 0.8 * pow(t / at, 1.3)) * r.in(0.3, 1.6));
    }
    return d;
  },
  // the seam of gold runs over it and leaves sparks behind: hardly more than a glitter
  gold = r => {
    const s = 0.9,
      d = make(s);
    for (let i = r.int(16, 26); i--; ) add(d, burst(0.02, r, r.log(4200, 9500), 5, r.in(0.004, 0.012), 0.0003), 0.02 + 0.8 * pow(r(), 1.5), r.in(0.1, 1) ** 2);
    return d;
  },
  // sand that was left over runs off it
  over = (r, f) => {
    const s = r.in(0.5, 0.8);
    return add(gain(bp(noise(s, r), f, 0.6), die(0.05, 6)), litter(s, r, { kind: 'stone', f: [f, f * 3.4], n: r.int(14, 26), to: s * 0.9, each: 0.012, lean: 1.5 }), 0, 0.5);
  },
  // one thing becomes itself: [what is heard of its matter as it closes, seconds later, dB]
  sets = (r, o) => {
    const at = r.in(1, 1.3),
      f = o.f.map(v => v * r.wob(0.2));
    return blend(at + (o.tail || 1), [home(at, r, f[0], f[1], o.n || 60), 0, o.sand || -7], [gold(r), at, -21], [over(r, f[1] * 0.7), at + 0.02, -19], ...o.body(r).map(([x, late, db]) => [x, at + late, db]));
  },
  // the ring: thrown up round the lantern, it rolls away, darker and wider the farther it is. mid, low, air, sub: dB
  rolls = (s, r, o) => {
    const w = wander(r, 4.6),
      w2 = wander(r, 11),
      far = t => 1 / (1 + pow(t / 0.9, 1.35)), // how near it still is
      env = t => pow(min(1, t / 0.34), 1.6) * far(t) * min(1, (s - t) / 1.2) * (1 + 0.3 * w(t) + 0.12 * w2(t));
    return [
      [gain(bp(noise(s, r), t => o.f * (0.35 + 1.15 * far(t)) * (1 + 0.16 * w(t * 0.7)), 0.55), env), 0, 0],
      [gain(hp(lp(noise(s, r, 'brown'), t => 90 + 260 * far(t)), 55), t => pow(max(0, env(t)), 0.8)), 0, o.low],
      [gain(bp(noise(s, r), t => 3000 + 3600 * far(t), 0.7), t => env(t) * pow(far(t), 1.2)), 0, o.air],
      [tone(s, t => 48 + 34 * far(t), t => pow(max(0, env(t)), 1.4)), 0, o.sub],
    ];
  },
  // small things in it that knock together, fewer and fewer
  among = (s, r, kind, f, n, o = {}) => {
    const d = make(s);
    for (let i = 0; i < n; i++) {
      const t = 0.12 + (s - 0.8) * pow(r(), 1.9),
        k = 1 / (1 + pow(t / 0.9, 1.5));
      add(d, lp(strike(kind, r.log(f[0], f[1]), r, { sec: o.sec || 0.2, ring: o.ring || 0.6, ms: o.ms || 0.8 }), 900 + 7000 * k), t, r.in(0.2, 1) * k);
    }
    return d;
  };

export default {
  moments: {
    // ───── what it is made of closes. Nothing strikes it: every blow in here is a soft one
    setsStone: { n: 5, lufs: -18, far: true, make: r => sets(r, { f: [520, 2600], n: 90, body: q => { const f = q.in(150, 260); return [[strike('stone', f, q, { sec: 0.6, ring: 2.8, ms: 4 }), 0, 0], [strike('stone', f * q.in(1.6, 2), q, { sec: 0.4, ring: 1.8, ms: 2 }), q.in(0.04, 0.1), -7], [thump(0.45, 112, 54, 0.3, 0.05), -0.01, -4], [litter(0.9, q, { kind: 'stone', f: [420, 2100], n: q.int(7, 14), to: 0.7, each: 0.12, lean: 1.7 }), 0.05, -11]]; } }) },
    setsWood: { n: 4, lufs: -18, far: true, make: r => sets(r, { f: [460, 2100], n: 60, body: q => { const f = q.in(120, 200), creak = (f0, qq) => bp(slip(1, q, { rate: bend([0, q.in(34, 60)], [0.8, q.in(9, 16)]), to: q.in(0.6, 0.95), loose: 0.22, amp: line([0, 1], [0.3, 0.55], [0.95, 0]) }), f0, qq); return [[strike('wood', f, q, { sec: 0.5, ring: 2, ms: 4.5 }), 0, 0], [strike('wood', f * 2.3, q, { sec: 0.3, ring: 1.1, ms: 1.6 }), q.in(0.02, 0.06), -7], [thump(0.35, 126, 64, 0.2, 0.04), -0.01, -5], [creak(q.in(560, 980), 3.4), q.in(0.05, 0.16), -9], [creak(q.in(260, 420), 5), 0.08, -8]]; } }) },
    // poured, and at once cold: it ticks as it draws together
    setsIron: { n: 4, lufs: -18, far: true, make: r => sets(r, { f: [700, 3600], n: 50, tail: 1.4, body: q => { const f = q.log(150, 260); return [[strike('plate', f, q, { sec: 1.4, ring: q.in(1.2, 2), ms: 5, tilt: 0.4 }), 0, 0], [strike('beam', f * q.in(3, 4.4), q, { sec: 1, ring: 0.35, ms: 2 }), 0.015, -9], [thump(0.35, 116, 58, 0.2, 0.04), -0.01, -6], [litter(1.3, q, { kind: 'plate', f: [1500, 4600], n: q.int(8, 14), from: 0.1, to: 1.2, each: 0.1, ring: 0.3, lean: 1.2 }), 0, -13]]; } }) },
    setsBronze: { n: 3, lufs: -18, far: true, make: r => sets(r, { f: [620, 3000], n: 50, tail: 2.2, body: q => { const f = q.of([220, 246.9, 293.7]); return [[strike('bell', f, q, { sec: 2.1, ring: q.in(0.4, 0.6), ms: 5, tilt: 0.3 }), 0, 0], [strike('bell', f * 2, q, { sec: 1.4, ring: 0.25, ms: 2.4 }), 0.01, -10], [thump(0.35, 120, 60, 0.2, 0.04), -0.01, -7]]; } }) },
    // it unrolls, rubs along itself, and its leaves fall into place
    setsWeed: { n: 5, lufs: -19, far: true, make: r => sets(r, { f: [380, 1900], n: 46, sand: -9, tail: 1.4, body: q => { const leaves = make(1.3), g = q.in(14, 17); for (let i = 0, n = q.int(9, 15); i < n; i++) add(leaves, burst(0.2, q, bend([0, q.log(700, 2600)], [0.08, q.log(360, 900)]), q.in(0.9, 1.8), q.in(0.05, 0.12), 0.012), i ? pow(q(), 1.3) * 0.9 : 0, q.in(0.3, 1)); return [[leaves, 0, 0], [gain(thump(0.7, q.in(110, 150), 66, 0.35, 0.05), t => 1 + 0.5 * sin(TAU * g * t)), -0.01, -4], [bp(slip(0.7, q, { rate: bend([0, q.in(60, 110)], [0.6, q.in(20, 34)]), to: q.in(0.4, 0.66), loose: 0.3 }), q.in(420, 760), 4), 0.02, -6], [bubbles(1.3, q, { n: q.int(8, 16), f: [320, 1700], to: 1.2, lean: 1.2 }), 0, -13]]; } }) },
    setsBone: { n: 3, lufs: -18, far: true, make: r => sets(r, { f: [600, 2700], n: 60, body: q => { const f = q.log(200, 340); return [[strike('wood', f, q, { sec: 0.6, ring: 1.9, ms: 3, tilt: 0.8 }), 0, 0], [strike('wood', f * q.in(1.2, 1.5), q, { sec: 0.5, ring: 1.4, ms: 2 }), q.in(0.05, 0.12), -5], [thump(0.3, 122, 64, 0.2, 0.04), -0.01, -5], [litter(0.9, q, { kind: 'shell', f: [900, 3000], n: q.int(4, 8), to: 0.6 }), 0.03, -12]]; } }) },
    setsShell: { n: 3, lufs: -20, far: true, make: r => sets(r, { f: [900, 4200], n: 80, body: q => [[litter(0.5, q, { kind: 'shell', f: [900, 3800], n: q.int(9, 16), to: 0.24, each: 0.1, ring: 1.7, lean: 1.6 }), 0, -1], [strike('pot', q.in(330, 560), q, { sec: 0.5, ring: 0.9, ms: 2.6 }), 0, 0], [strike('glass', q.in(1500, 2600), q, { sec: 0.9, ring: 0.7, ms: 0.8 }), 0.02, -14], [thump(0.25, 150, 84, 0.13, 0.03), -0.01, -7]] }) },
    // a skin forms on it, and cracks
    setsSlag: { n: 3, lufs: -18, far: true, make: r => sets(r, { f: [640, 3400], n: 60, tail: 1.4, body: q => [[strike('stone', q.in(180, 300), q, { sec: 0.4, ring: 1.6, ms: 3 }), 0, 0], [litter(1.3, q, { kind: 'glass', f: [1300, 5200], n: q.int(16, 26), to: 1.1, each: 0.08, ring: 0.16, lean: 2.2 }), 0.02, -7], [thump(0.35, 118, 58, 0.22, 0.04), -0.01, -4], [gain(bp(noise(1.2, q), 3300, 0.6), die(0.03, 4.4)), 0.01, -12]] }) },
    // drawn tight, and a knot that holds
    setsRope: { n: 3, lufs: -19, far: true, make: r => sets(r, { f: [420, 2000], n: 46, sand: -9, body: q => [[bp(slip(0.9, q, { rate: bend([0, q.in(150, 240)], [0.14, q.in(260, 380)], [0.7, 40]), to: q.in(0.45, 0.8), loose: 0.4, amp: line([0, 1], [0.2, 0.6], [0.8, 0]) }), q.in(640, 1100), 2), 0, 0], [strike('wood', q.in(220, 340), q, { sec: 0.3, ring: 0.8, ms: 3 }), 0, -2], [thump(0.3, 116, 64, 0.18, 0.04), -0.01, -6], [strike('wood', q.in(260, 420), q, { sec: 0.3, ring: 0.7, ms: 2 }), q.in(0.18, 0.4), -8]] }) },
    // a wick that the light has reached: it takes, flutters, and stands
    wickCatch: { n: 7, lufs: -28, make: r => { const w = wander(r, 24), l = r.in(0.16, 0.3); return blend(0.55, [burst(0.05, r, r.in(2600, 4800), 1.2, 0.012, 0.0004), 0, -5], [gain(bp(noise(0.5, r), bend([0, r.in(500, 800)], [0.06, r.in(1300, 2100)], [l, 620]), 0.9), t => min(1, t / 0.02) * exp(-t / (l * 0.42)) * (1 + 0.5 * w(t))), 0.004, 0], [burst(0.03, r, r.in(3000, 6000), 1.5, 0.008, 0.0004), r.in(0.05, 0.2), -15]); } },
    // ground that he has lit before comes back: only the silt drawing off it
    groundBack: { n: 5, lufs: -29, far: true, make: r => { const s = r.in(1.3, 1.8), a = s * r.in(0.36, 0.5), w = wander(r, 7), arc = t => pow(max(0, sin(PI * min(1, t < a ? (t / a) * 0.5 : 0.5 + (0.5 * (t - a)) / (s - a)))), 1.6); return blend(s, [gain(bp(noise(s, r), bend([0, r.in(500, 760)], [a, r.in(1500, 2400)], [s, 620]), 0.7), t => arc(t) * (1 + 0.35 * w(t))), 0, 0], [gain(hp(lp(noise(s, r, 'brown'), 240), 60), t => arc(t)), 0, -5]); } },
  },
  // ───── the shingle runs with it, and glass that somebody rubs with a wet finger
  amb_shoal: {
    shoalRing: { n: 3, lufs: -20, make: r => { const s = 5.4; return blend(s, ...rolls(s, r, { f: 1500, low: -5, air: -12, sub: -9 }), [among(s, r, 'stone', [500, 2400], 110, { ring: 1.2, sec: 0.12 }), 0, -5], [among(s, r, 'shell', [1300, 4200], 30, { ring: 1.6, sec: 0.14 }), 0, -11]); } },
    shoalNote: { n: 3, lufs: -24, make: r => { const f = 587.33, s = 2.6, v = r.in(4.4, 5.6); return blend(s, [tone(s, t => f * (1 + 0.0024 * sin(TAU * v * t) * min(1, t)), t => min(1, t / 0.07) * exp(-t * 1.9)), 0, 0], [tone(s, f * 2.003, t => min(1, t / 0.12) * exp(-t * 2.7)), 0, r.in(-16, -9)], [strike('glass', f, r, { sec: s, ring: 1.3, ms: 1.4, tilt: 1.1 }), 0.03, -5], [strike('shell', f * r.in(3, 4), r, { sec: 0.2, ring: 1.2, ms: 0.4 }), 0.04, -17], [gain(bp(noise(s, r), f * 3, 5), die(0.06, 3.4)), 0, -17]); } },
  },
  // ───── beams that knock under the water, and the smallest bell in the town
  amb_parish: {
    parishRing: { n: 3, lufs: -20, make: r => { const s = 5.6; return blend(s, ...rolls(s, r, { f: 1050, low: -4, air: -14, sub: -9 }), [among(s, r, 'wood', [130, 620], 18, { ring: 1.6, sec: 0.5, ms: 2.4 }), 0, -4], [gain(bp(slip(s, r, { rate: bend([0, 30], [s, 9]), loose: 0.3 }), 480, 4), t => min(1, t / 0.5) / (1 + pow(t / 1.3, 2))), 0, -10]); } },
    parishNote: { n: 3, lufs: -24, make: r => { const f = 659.26, s = 2.8; return blend(s, [lp(strike('bell', f, r, { sec: s, ring: r.in(0.8, 1.1), ms: 1.3, tilt: 0.75 }), 4200), 0, 0], [tone(s, t => f * (1 + 0.003 * sin(TAU * 5 * t)), t => min(1, t / 0.2) * exp(-t * 1.7)), 0, -7], [burst(0.05, r, 3400, 1, 0.014, 0.0005), 0, -20]); } },
  },
  // ───── leaves, thousands of them, and a hollow stem that is struck with a finger
  amb_kelp: {
    kelpRing: { n: 3, lufs: -20, make: r => { const s = 5.6, d = make(s); for (let i = 0; i < 150; i++) { const t = 0.1 + (s - 0.7) * pow(r(), 1.9), k = 1 / (1 + pow(t / 0.9, 1.4)); add(d, burst(0.16, r, bend([0, r.log(700, 2600) * (0.5 + 0.7 * k)], [0.06, r.log(380, 900)]), r.in(0.9, 1.8), r.in(0.03, 0.1), 0.008), t, k * r.in(0.2, 1)); } return blend(s, ...rolls(s, r, { f: 900, low: -5, air: -13, sub: -9 }), [gain(bubbles(s, r, { n: 90, f: [260, 1900], from: 0.15, to: s - 0.4, lean: 1.9 }), t => 1 / (1 + pow(t / 1.4, 1.6))), 0, -7], [d, 0, -1]); } },
    kelpNote: { n: 3, lufs: -24, make: r => { const f = 587.33, s = 2; return blend(s, [tone(s, t => f * (1 + 0.012 * exp(-t * 60)), t => min(1, t / 0.004) * exp(-t * 3.1)), 0, 0], [tone(s, f * 2.76, die(0.002, 17)), 0, r.in(-15, -9)], [tone(s, f * 5.4, die(0.001, 40)), 0, -18], [strike('wood', f * 0.5, r, { sec: 0.3, ring: 1, ms: 1.6 }), 0, -9], [gain(bp(noise(s, r), f, 14), die(0.09, 3.2)), 0, -10], [bubbles(0.8, r, { n: 3, f: [700, 1700], from: 0.05, to: 0.6 }), 0, -18]); } },
  },
  // ───── ash with embers in it, and an anvil a long way down
  amb_vents: {
    ventsRing: { n: 3, lufs: -20, make: r => { const s = 5.4, w = wander(r, 8); return blend(s, ...rolls(s, r, { f: 1250, low: -4, air: -10, sub: -8 }), [among(s, r, 'glass', [1500, 5200], 80, { ring: 0.14, sec: 0.08, ms: 0.4 }), 0, -8], [among(s, r, 'plate', [240, 900], 9, { ring: 1, sec: 0.6, ms: 2.4 }), 0, -8], [gain(lp(noise(s, r, 'brown'), 420), t => (min(1, t / 0.25) / (1 + pow(t / 1.1, 2))) * (1 + 0.5 * w(t))), 0, -7]); } },
    ventsNote: { n: 3, lufs: -24, make: r => { const f = 659.26, s = 2.6; return blend(s, [strike('beam', f, r, { sec: s, ring: r.in(0.7, 1), ms: 1.4, tilt: 0.9 }), 0, 0], [strike('plate', f * 0.5, r, { sec: s, ring: 1.8, ms: 2, tilt: 1.1 }), 0, -9], [tone(s, t => f * (1 + 0.004 * sin(TAU * 3.4 * t)), t => min(1, t / 0.3) * exp(-t * 1.8)), 0, -8], [litter(1.4, r, { kind: 'glass', f: [2400, 6800], n: r.int(4, 8), from: 0.06, to: 1.2, each: 0.05, ring: 0.12 }), 0, -18]); } },
  },
};

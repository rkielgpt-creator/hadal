// What is heard of a blow before it lands: air, cut by something. WAYS says how it is swung; HERO, PAW, OAR and the rest say what is swung and what hangs from it.
// Two takes of a weapon are two ways of swinging it, because a swish at another pitch is heard as the same swish. A weapon is loudest between a quarter and half
// way through; the game finds that moment and lets it fall together with the blade (docs/SOUND.md, `top`).
import * as D from '../dsp.mjs';
const { make, add, gain, noise, bp, lp, hp, burst, thump, strike, modes, ring, litter, bubbles, slip, throat, fire, line, bend, wander, near, sat, blend, VOW } = D;

const { sin, cos, exp, pow, max, min, tanh, ceil, PI } = Math,
  TAU = 2 * PI,
  // speed, from 0 to 1, over the length of it: fastest at `a`
  arc = (a, sharp) => u => pow(max(0, sin((PI / 2) * (u < a ? u / a : (1 - u) / (1 - a)))), sharp);

// v: the speed · f: where the air sounds, from rest to full speed · edge: what tears at the rim · low: what is pushed aside · sing: the tone of a thin thing ·
// turn: so many times a second it turns over at full speed, and is broad and narrow by turns · past: how far its pitch falls as it goes by, at `at`
const air = (s, r, o) => {
  const w = wander(r, 26),
    n = ceil(s * 441) + 2,
    turns = new Float32Array(n),
    v = t => o.v(min(1, t / s));
  turns[0] = r();
  for (let i = 1; i < n; i++) turns[i] = turns[i - 1] + ((o.turn || 0) * (0.35 + 0.65 * v(i / 441))) / 441;
  const broad = t => (o.turn ? 0.5 + 0.5 * cos(TAU * turns[min(n - 1, Math.round(t * 441))]) : 1),
    by = t => (o.past ? 1 + o.past * tanh((o.at * s - t) / (0.09 * s)) : 1),
    f = t => (o.f[0] + (o.f[1] - o.f[0]) * v(t)) * by(t) * (o.turn ? 0.82 + 0.3 * broad(t) : 1),
    a = t => v(t) * (1 + 0.25 * w(t)) * (o.turn ? 0.14 + 0.86 * broad(t) : 1),
    q = o.q || 1.1,
    // two filters, one above the other: it has to have a pitch, or nobody hears it go up and down
    d = gain(bp(bp(noise(s, r), t => f(t) * 0.94, q), t => f(t) * 1.06, q), a);
  // the air it has left behind goes on turning over
  add(d, gain(bp(noise(s, r), t => 0.3 * o.f[1] + 0.25 * f(t), 0.6), t => 0.09 * min(1, pow(t / (0.45 * s), 2)) * pow(max(0, 1 - t / s), 1.2)));
  if (o.edge) add(d, gain(bp(noise(s, r), t => f(t) * 2.7, 0.8), t => a(t) * v(t) ** 1.4), 0, o.edge);
  if (o.sing) add(d, gain(bp(noise(s, r), t => o.sing * (0.7 + 0.6 * v(t)) * by(t), 24), t => a(t) * v(t) ** 2), 0, 3);
  if (o.low) add(d, gain(hp(lp(noise(s, r, 'brown'), t => 90 + 260 * v(t)), 85), t => a(t) * v(t) ** 0.4), 0, o.low);
  return d;
};

// s, f, q, edge, low, sing, turn: by how much each differs from the weapon's own · loose, caught: when that is heard (parts of the whole), and how loud (dB)
const WAYS = {
  // round, without a hitch
  round: { v: arc(0.46, 2.2), loose: [0.1, -17] },
  // it turns over in the air
  over: { s: 1.1, v: arc(0.44, 1.7), spin: 1, sing: 0, edge: 0.8, loose: [0.2, -13] },
  // the wrist first, then all the rest
  wrist: { s: 0.86, v: u => max(0.46 * arc(0.5, 1.5)(min(1, u / 0.4)), u < 0.26 ? 0 : arc(0.42, 2.6)((u - 0.26) / 0.74)), caught: [0.24, -11] },
  // stopped short, and what hangs from it goes on
  short: { s: 0.66, v: u => (u < 0.72 ? pow(sin((PI / 2) * (u / 0.72)), 1.8) : max(0, 1 - (u - 0.72) / 0.1)), low: 1.3, caught: [0.74, -3] },
  // close by: it falls in pitch as it goes past
  past: { s: 1.16, v: arc(0.3, 1.5), at: 0.3, past: 0.42, edge: 1.3 },
  // its weight has to be dragged into it
  heavy: { s: 1.04, v: arc(0.52, 3.2), f: 0.85, low: 1.5, loose: [0, -5] },
  // broad side on: more push than cut
  flat: { v: arc(0.42, 1.5), f: 0.62, q: 0.7, edge: 0.4, low: 2, sing: 0 },
  // and only its rim
  rim: { s: 0.72, v: arc(0.44, 3), f: 1.75, edge: 1.8, low: 0, sing: 1.5 },
  // there and back within one breath
  twice: { s: 1.12, v: u => max(arc(0.5, 2)(min(1, u / 0.5)) * 0.72, u < 0.36 ? 0 : arc(0.36, 2.2)((u - 0.36) / 0.64)), loose: [0.3, -15] },
  // it is let run out behind
  after: { s: 1.2, v: u => arc(0.32, 2.4)(u) + 0.2 * arc(0.62, 1.2)(u), loose: [0.42, -4] },
};

const swing = (W, ...ways) => (r, i) => {
    const w = WAYS[ways[i % ways.length]],
      s = W.s * (w.s || 1) * r.wob(0.05),
      k = (n, else_ = 0) => (W[n] === undefined ? else_ : W[n]) * (w[n] === undefined ? 1 : w[n]),
      parts = [[air(s, r, { v: w.v, at: w.at, past: w.past, f: W.f.map(f => f * (w.f || 1) * r.wob(0.05)), q: k('q', 1.1), edge: k('edge', 0.5), low: k('low'), sing: k('sing'), turn: w.spin ? W.turn || 24 : 0 }), 0, 0]];
    for (const n of ['loose', 'caught']) {
      const at = w[n] || (W.always && W.always[n]);
      if (at && W[n + 'It']) parts.push([W[n + 'It'](r, s), at[0] * s, at[1] + (W[n + 'Db'] || 0)]);
    }
    const d = blend(s + (W.tail || 0.16), ...parts);
    return W.end ? W.end(d, r) : d;
  },
  // ───── what hangs from them
  links = (f, n, k = 0.6) => (r, s) => litter(s * k + 0.1, r, { kind: 'beam', f, n, to: s * k, lean: 1, each: 0.08, ring: 0.09 }),
  // so many at once, and then a few: a chain that is caught
  jerk = (f, n) => r => {
    const d = make(0.3);
    for (let i = 0; i < n; i++) add(d, strike('beam', r.log(...f), r, { sec: 0.14, ring: 0.1, ms: 0.3 }), i < n * 0.6 ? r.in(0, 0.016) : r.in(0.03, 0.12), r.in(0.3, 1) * (i < n * 0.6 ? 1 : 0.4));
    return d;
  },
  // cloth in the wind of it: it fills, and slaps
  cloth = (f, slaps = 3) => (r, s) => {
    const l = s * 0.62 + 0.06,
      w = wander(r, 21),
      d = gain(bp(noise(l + 0.05, r), f, 0.6), t => pow(max(0, sin((PI * min(t, l)) / l)), 1.4) * (0.55 + 0.45 * w(t)) * 0.8);
    for (let i = 0; i < slaps; i++) add(d, burst(0.09, r, f * r.in(1, 2), 0.8, 0.045, 0.002), l * (0.2 + (0.62 * (i + r())) / slaps), r.in(0.4, 1));
    return d;
  },
  groan = (from, to, f, kind = 'wood') => (r, s) => ring(gain(slip(s, r, { rate: bend([0, from], [s * 0.7, to]), to: s * 0.85, loose: 0.25, amp: line([0, 0], [s * 0.3, 1], [s * 0.85, 0]) }), 0.3), modes(kind, f * r.wob(0.1), r, { ring: 1.3, tilt: 0.3 })),
  bits = (kind, f, n, o = {}) => (r, s) => litter(s * 0.75 + 0.08, r, { kind, f, n, to: s * 0.7, lean: 1.2, each: 0.1, ...o }),
  knock = (kind, f, ms = 1.4, o = {}) => r => blend(0.34, [strike(kind, f * r.wob(0.1), r, { sec: 0.32, ring: 1.4, ms, ...o }), 0, 0], [burst(0.1, r, f * 4, 0.7, 0.04, 0.001), 0, -5]),
  // a chain that is swung by its end sings while it is tight
  tight = (f, slow, fast) => (r, s) => ring(gain(slip(s, r, { rate: t => slow + (fast - slow) * sin((PI * t) / s), loose: 0.3, amp: t => max(0, sin((PI * t) / s)) }), 0.05), modes('beam', f * r.wob(0.14), r, { ring: 0.12, tilt: 0.2 }));

const HERO = { s: 0.42, f: [250, 1420], q: 1.1, edge: 0.52, low: 0.22, sing: 680, turn: 36, looseIt: links([1500, 3800], 8), caughtIt: jerk([1300, 3600], 7) },
  HEAVY = { s: 0.74, f: [110, 660], q: 0.9, edge: 0.8, low: 0.6, sing: 345, turn: 17, looseIt: links([950, 2700], 11), caughtIt: jerk([800, 2400], 9) },
  // the anchor round him on its chain
  WHIRL = { s: 0.78, f: [130, 720], q: 0.8, edge: 0.6, low: 0.5, sing: 375, turn: 13, always: { loose: [0, -7] }, looseIt: tight(1050, 60, 120), caughtIt: jerk([900, 2600], 8) },
  PAW = { s: 0.33, f: [300, 1450], q: 1, edge: 0.35, turn: 46, tail: 0.12,
    looseIt: (r, s) => throat(s, r, { f0: bend([0, 120 * r.wob(0.1)], [s, 88]), form: VOW.er, rough: 1.4, fry: 0.6, env: line([0, 0], [s * 0.3, 0.6], [s, 0]) }),
    // the jaws, on nothing
    caughtIt: r => blend(0.2, [strike('wood', r.in(620, 900), r, { sec: 0.18, ring: 0.7, ms: 0.5 }), 0, 0], [burst(0.05, r, 2800, 0.8, 0.02, 0.0004), 0, -3]), looseDb: 5, caughtDb: 3 },
  SKIRTS = { s: 0.5, f: [200, 1150], q: 1.1, edge: 0.5, low: 0.4, turn: 26, looseIt: cloth(900, 3), looseDb: 5, caughtIt: bits('glass', [1500, 3600], 5, { ring: 0.3 }), caughtDb: -7 },
  // thin and whippy: it trembles instead of turning
  FOIL = { s: 0.3, f: [620, 3300], q: 1.5, edge: 0.7, sing: 1800, turn: 92, looseIt: cloth(1100, 2), caughtIt: r => strike('beam', r.in(1350, 1900), r, { sec: 0.25, ring: 0.14, ms: 0.3, tilt: 0.2 }), caughtDb: -9, looseDb: -2 },
  ARMS = { s: 0.42, f: [230, 1750], q: 1.4, edge: 0.7, low: 0.25, turn: 30, looseIt: bits('shell', [900, 2800], 8, { each: 0.06 }), caughtIt: (r, s) => bubbles(s, r, { n: 14, f: [400, 1600], to: s * 0.6 }), caughtDb: -6 },
  GAFF = { s: 0.53, f: [150, 950], q: 1, edge: 0.6, low: 0.4, sing: 450, turn: 20, looseIt: (r, s) => bp(slip(s, r, { rate: 260 * r.wob(0.2), to: s * 0.8, loose: 0.6, amp: line([0, 0], [s * 0.4, 1], [s * 0.8, 0]) }), 1100, 0.8), looseDb: 4, caughtIt: knock('wood', 300), caughtDb: -4 },
  SACK = { s: 0.54, f: [160, 880], q: 0.9, edge: 0.7, low: 0.25, turn: 17, looseIt: bits('shell', [600, 2200], 10), looseDb: 3, caughtIt: bits('shell', [500, 1700], 7, { lean: 2.6 }) },
  OAR = { s: 0.56, f: [120, 760], q: 0.9, edge: 0.75, low: 0.25, turn: 13, looseIt: groan(42, 115, 175), looseDb: 5, caughtIt: (r, s) => bubbles(s * 0.8, r, { n: 18, f: [380, 1900], to: s * 0.5, lean: 1.5 }), caughtDb: -3 },
  CENSER = { s: 0.48, f: [180, 1050], q: 1, edge: 0.5, low: 0.3, turn: 24, looseIt: links([1400, 3200], 9), looseDb: 4, caughtIt: r => strike('pot', r.in(560, 760), r, { sec: 0.3, ring: 0.6, ms: 0.7 }), caughtDb: -4 },
  SPADE = { s: 0.76, f: [120, 860], q: 0.9, edge: 0.75, low: 0.8, sing: 530, turn: 15, looseIt: groan(60, 150, 260), looseDb: -2, caughtIt: r => strike('beam', r.in(820, 1250), r, { sec: 0.4, ring: 0.22, ms: 0.6 }), caughtDb: -8 },
  // nothing that can be seen, and it breathes
  DARK = { s: 0.54, f: [150, 760], q: 2.4, edge: 0.3, low: 0.2, turn: 11, always: { loose: [0.05, -13] }, looseIt: (r, s) => throat(s, r, { f0: r.in(64, 84), form: VOW.oo, breath: 1.2, env: line([0, 0], [s * 0.6, 0.7], [s, 0]) }), end: (d, r) => near(d, r, 0.4, 2) },
  // the tongue of a bell, by the ring it hung from
  TONGUE = { s: 0.74, f: [150, 950], q: 0.75, edge: 0.75, low: 0.5, sing: 340, turn: 12, looseIt: links([1100, 2900], 7), caughtIt: r => strike('bell', 220 * r.wob(0.03), r, { sec: 0.5, ring: 0.05, ms: 2.4, tilt: 0.6 }), caughtDb: -4, tail: 0.3 },
  // still burning
  CAST = { s: 0.5, f: [210, 1150], q: 0.8, edge: 0.55, low: 0.4, turn: 18, always: { loose: [0, -7] }, looseIt: (r, s) => gain(fire(s + 0.1, r, { f: 700, snap: 24 }), t => pow(max(0, sin((PI * t) / (s + 0.1))), 2)), caughtIt: bits('plate', [900, 2600], 6), caughtDb: -8 },
  POLE = { s: 0.6, f: [230, 1700], q: 0.85, edge: 0.55, low: 0.35, sing: 490, turn: 22, looseIt: bits('plate', [1500, 3400], 6, { ring: 0.16 }), looseDb: -2, caughtIt: knock('wood', 235, 2.2), caughtDb: -4 },
  BOOT = { s: 0.42, f: [160, 820], q: 0.7, edge: 0.55, low: 0.65, turn: 20, looseIt: cloth(1300, 3), looseDb: 5, caughtIt: bits('plate', [1600, 3000], 5, { ring: 0.14 }), caughtDb: -6 },
  // a flame that lies down flat in the wind
  LAMP = { s: 0.76, f: [140, 900], q: 0.8, edge: 0.65, low: 0.55, sing: 275, turn: 11, always: { loose: [0, -3] },
    looseIt: (r, s) => { const w = wander(r, 25); return gain(bp(noise(s, r, 'pink'), t => 420 + 380 * sin((PI * t) / s), 0.7), t => pow(max(0, sin((PI * t) / s)), 1.6) * max(0, 0.6 + 0.6 * w(t))); }, caughtIt: bits('glass', [1700, 3600], 5, { ring: 0.14 }), caughtDb: -9 },
  // the weight on its chain
  WEIGHT = { s: 0.66, f: [95, 480], q: 0.7, edge: 0.45, low: 1.2, sing: 200, turn: 10, always: { loose: [0, -5] }, looseIt: tight(1000, 50, 140), caughtIt: jerk([700, 2100], 9) };

const all = ['round', 'over', 'wrist', 'past', 'short', 'heavy', 'rim', 'flat', 'twice', 'after'],
  takes = (n, lufs, W, ...ways) => ({ n, lufs, anew: true, make: swing(W, ...(ways.length ? ways : all)) });

export default {
  core: {
    swing: takes(10, -20, HERO),
    swingBig: takes(9, -15, HEAVY, 'round', 'over', 'heavy', 'past', 'wrist', 'short', 'flat', 'after', 'rim'),
    // one that went by him: no chain, only air
    whiff: takes(8, -25, { s: 0.26, f: [500, 2200], q: 0.9, edge: 0.8, sing: 1500, turn: 62 }, 'past', 'round', 'rim', 'flat', 'over', 'twice', 'short', 'heavy'),
    whirlTurn: takes(6, -17, WHIRL, 'round', 'heavy', 'over', 'past', 'flat', 'after'),
    // let go after turning: it is fastest at once, and the chain runs out behind it
    whirlLoose: {
      n: 6,
      anew: true,
      lufs: -13,
      make: (r, i) => {
        const gone = (s, o) => air(s, r, { v: arc(0.16, 1.8), f: [180, 1100], q: 0.8, edge: 0.8, low: 0.7, ...o }),
          runs = (n, to, from = 0) => litter(0.95, r, { kind: 'beam', f: [900, 2900], n, from, to, each: 0.15, ring: 0.12, lean: 1 }),
          heave = (a, b, t) => thump(0.5, a, b, t, 0.04);
        return sat(D.norm(blend(0.98, ...[
          () => [[gone(0.7), 0, 0], [heave(150, 58, 0.26), 0.03, 0], [runs(30, 0.62), 0.04, -8]],
          // the links are gone before it is
          () => [[runs(26, 0.3), 0, -3], [gone(0.72, { v: arc(0.24, 2) }), 0.05, 0], [heave(136, 56, 0.24), 0.12, -2]],
          // it turns over as it flies
          () => [[gone(0.86, { turn: 19, v: arc(0.2, 1.3) }), 0, 0], [heave(160, 66, 0.2), 0.02, -2], [runs(16, 0.7), 0.1, -9]],
          // the shackle rings
          () => [[strike('beam', 560 * r.wob(0.08), r, { sec: 0.6, ring: 0.42, ms: 0.6 }), 0.02, -4], [gone(0.6, { f: [240, 1700], low: 0.2 }), 0, 0], [heave(170, 70, 0.18), 0.02, -1], [runs(20, 0.5), 0.04, -9]],
          // past his own head
          () => [[gone(0.8, { v: arc(0.2, 1.4), at: 0.2, past: 0.45, f: [170, 1350] }), 0, 0], [heave(145, 54, 0.28), 0.05, -3], [runs(24, 0.74, 0.1), 0.03, -10]],
          // with all he has
          () => [[heave(118, 44, 0.4), 0, 0], [gone(0.8, { f: [120, 640], low: 1.6, edge: 0.5 }), 0, 0], [jerk([800, 2400], 9)(r), 0.02, -8], [runs(34, 0.8), 0.1, -9]],
        ][i]()), 0.9), 1.3);
      },
    },
  },
  foe_hound: { houndSwing: takes(7, -20, PAW, 'round', 'short', 'past', 'over', 'heavy', 'wrist', 'rim') },
  foe_widow: { widowSwing: takes(6, -17, SKIRTS, 'round', 'after', 'over', 'short', 'past', 'heavy') },
  foe_fencer: { fencerSwing: takes(9, -21, FOIL, 'round', 'over', 'short', 'rim', 'past', 'twice', 'wrist', 'after', 'heavy') },
  foe_chorister: { choristerSwing: takes(7, -19, ARMS, 'round', 'over', 'past', 'wrist', 'heavy', 'short', 'twice') },
  foe_gleaner: { gleanerSwing: takes(6, -18, GAFF, 'round', 'heavy', 'past', 'short', 'over', 'wrist') },
  foe_penitent: { penitentSwing: takes(6, -17, SACK, 'round', 'heavy', 'short', 'past', 'flat', 'after') },
  foe_mourner: { mournerSwing: takes(6, -18, OAR, 'round', 'heavy', 'flat', 'short', 'past', 'over') },
  foe_deacon: { deaconSwing: takes(6, -19, CENSER, 'round', 'after', 'short', 'past', 'over', 'heavy') },
  foe_flenser: { flenserSwing: takes(6, -14, SPADE, 'round', 'rim', 'heavy', 'past', 'over', 'short') },
  foe_unlit: { unlitSwing: takes(6, -19, DARK, 'round', 'past', 'heavy', 'over', 'flat', 'twice') },
  foe_tamsin: { tamsinSwing: takes(7, -15, TONGUE, 'round', 'over', 'heavy', 'past', 'short', 'wrist', 'flat') },
  foe_casting: { castingSwing: takes(6, -18, CAST, 'round', 'heavy', 'past', 'short', 'over', 'wrist') },
  foe_sisters: {
    // eight feet of ash with a hook, a pike and a bell of brass on the end of it
    sistersPoleSwing: takes(8, -16, POLE, 'round', 'over', 'past', 'wrist', 'rim', 'short', 'heavy', 'twice'),
    // a boot, with a coat after it, or a shoulder with all of a woollen jacket
    sistersBootSwing: takes(5, -18, BOOT, 'round', 'after', 'short', 'heavy', 'past'),
    // the lamp itself, on ten feet of line round her head: the flame lies down flat, and the line hums
    sistersLampSwing: takes(6, -14, LAMP, 'round', 'past', 'heavy', 'over', 'flat', 'after'),
    // once round over her head. The chain sings while it is tight
    sistersRoundSwing: takes(6, -14, WEIGHT, 'round', 'over', 'past', 'heavy', 'flat', 'after'),
    // and round at the height of his ribs
    sistersSwing: takes(7, -13, { ...WEIGHT, s: 0.82, f: [100, 640], low: 1, edge: 0.65, sing: 215, always: 0, looseIt: links([800, 2300], 12) }, 'round', 'heavy', 'past', 'short', 'over', 'wrist', 'after'),
  },
};

// The Two at the Lights: what forty years under a lens have left of two old women's voices, a lamplighter's pole, and the clockwork that used to turn a light.
// Music in the Long Kelp is in d. Vael calls out on a, Vesper answers from d, two octaves down
import * as D from '../dsp.mjs';
const { make, mix, add, gain, noise, bp, lp, hp, burst, thump, strike, modes, ring, litter, bubbles, whoosh, slip, line, bend, near, sat, cords, vow, VOW, wander, top } = D;

// something hollow answers what goes on in it: k is how loud, beside the thing itself
const answers = (x, M, k) => {
  const y = ring(x, M);
  return add(x, y, 0, (k * top(x)) / (top(y) || 1));
};
const bits = (s, r, kind, f, n, to, o = {}) => litter(s, r, { kind, f, n, to, each: 0.12, ring: 0.4, ...o });
// water in the chest, as much of it as there is voice
const drowned = (d, s, r, env, k, f) => {
  const e = gain(bubbles(s, r, { n: Math.round(34 * s), f, to: s }), t => D.val(env, t));
  return add(d, e, 0, (k * top(d)) / (top(e) || 1));
};
// ───── Vael: high, thin and well brought up. She speaks from inside a glass, and it rings with her
const vael = (s, r, o) => {
  const k = r.wob(0.03),
    w = wander(r, 9),
    d = cords(s, r, { size: 0.84, sharp: 0.62, wild: 0.3, breath: 0.4, vib: 0.011, vibRate: 5.8, ...o, f0: t => D.val(o.f0, t) * k * (1 + 0.012 * w(t)) });
  drowned(d, s, r, o.env, 0.16 * (o.wet === undefined ? 1 : o.wet), [500, 2300]);
  return near(answers(d, modes('glass', 880 * r.wob(0.01), r, { ring: 0.16, tilt: 0.4 }), o.glass || 0.24), r, 0.2, 1.3);
};
// ───── Vesper: low, dry and short. A chest like a barrel, with a cage of iron strapped to it
const vesper = (s, r, o) => {
  const k = r.wob(0.03),
    w = wander(r, 7),
    f = t => D.val(o.f0, t) * k * (1 + 0.014 * w(t)),
    d = cords(s, r, { size: 1.02, sharp: 0.72, growl: 0.3, wild: 0.4, breath: 0.28, ...o, f0: f });
  add(d, cords(s, r, { size: 1.42, sharp: 0.5, wild: 0.6, growl: 0.5, breath: 0, form: VOW.oh, env: o.env, f0: t => f(t) * 0.5 }), 0.006, o.chest === undefined ? 0.45 : o.chest);
  drowned(d, s, r, o.env, 0.2 * (o.wet === undefined ? 1 : o.wet), [160, 900]);
  return near(answers(d, modes('plate', 294 * r.wob(0.01), r, { ring: 0.14, tilt: 0.5 }), o.iron || 0.26), r, 0.2, 1.5);
};
// five ways to say the same thing: [how high, from what vowel, to which, for how long, how far it leaps]. One that differed in pitch alone would be heard as the same again
const SHOUTS = [[1, 'er', 'ah', 0.3, 1.18], [1.12, 'ee', 'ah', 0.24, 1.3], [0.88, 'oh', 'er', 0.34, 1.08], [1.05, 'er', 'ee', 0.18, 1.1], [0.96, 'ah', 'oh', 0.38, 1.2]];
const GRUNTS = [[1, 'mm', 'ah', 0.36, 1.12], [0.9, 'er', 'oh', 0.28, 1.05], [1.12, 'oh', 'ah', 0.24, 1.24], [0.84, 'mm', 'er', 0.44, 1.1], [1.04, 'er', 'mm', 0.2, 1.02]];
// a breath drawn through the teeth, from f to g
const draws = (s, r, f, g) => gain(bp(noise(s, r, 'pink'), bend([0, f], [s * 0.85, g]), 1.1), line([0, 0], [s * 0.78, 1], [s, 0]));
// links of the chain the weight hangs on: small ones, and each of them rings a little higher the tighter it is
const links = (s, r, o) => {
  const d = make(s);
  let t = o.from || 0;
  while (t < o.to) {
    const k = (t - (o.from || 0)) / (o.to - (o.from || 0) + 1e-6),
      f = r.in(520, 760) * (1 + (o.up || 0) * k);
    add(d, mix(0.3, [strike('beam', f, r, { sec: 0.28, ring: 0.16, ms: 0.6 }), 0, 1], [strike('plate', f * r.in(1.9, 2.5), r, { sec: 0.25, ring: 0.2, ms: 0.35 }), r.in(0.003, 0.015), 0.55]), t, r.in(0.45, 1) * D.val(o.g === undefined ? 1 : o.g, k));
    t += D.val(o.gap, k) * r.wob(0.2);
  }
  return d;
};
// the weight itself: cast iron in seven rings on a rod. It does not ring, it says one word
const iron = (r, f = 131, s = 0.9, k = 1) => mix(s, [strike('beam', f * r.wob(0.02), r, { sec: s, ring: 0.34 * k, ms: 1.2, tilt: 0.4 }), 0, 1], [strike('plate', f * 1.9 * r.wob(0.04), r, { sec: s * 0.7, ring: 0.5 * k, ms: 0.8, tilt: 0.45 }), 0.002, 0.7]);
// a pawl on a ratchet, and the barrel it holds
const pawl = (r, f = 1150) => mix(0.16, [strike('beam', f * r.wob(0.05), r, { sec: 0.15, ring: 0.07, ms: 0.3 }), 0, 1], [strike('wood', 420 * r.wob(0.08), r, { sec: 0.14, ring: 0.7, ms: 0.6 }), 0.001, 0.8], [burst(0.03, r, 4200, 0.8, 0.012, 0.0003), 0, 0.5]);

export default {
  foe_sisters: {
    // ───── Vael
    // somebody at the door, at this hour!
    vaelNotice: { n: 2, lufs: -15, make: (r, i) => mix(1.5, [vael(0.8, r, { f0: i ? bend([0, 294], [0.1, 440], [0.4, 392], [0.7, 415]) : bend([0, 330], [0.16, 494], [0.6, 370]), form: t => vow('oo', 'oh', Math.min(1, t * 6)), env: line([0, 0], [0.05, 1], [0.35, 0.8], [0.72, 0]), breath: 0.55 }), 0, 1], [vael(0.6, r, { f0: bend([0, 330], [0.12, 392], [0.45, 349]), form: VOW.mm, env: line([0, 0], [0.06, 0.6], [0.3, 0.5], [0.5, 0]), breath: 0.3 }), 0.72, 0.6]) },
    vaelAtk: { n: 5, lufs: -15, make: (r, i) => { const [a, from, to, l, up] = SHOUTS[i]; return vael(l + 0.12, r, { f0: bend([0, 385 * a * 0.8], [0.05, 385 * a * up], [l, 385 * a * 0.74]), form: t => vow(from, to, Math.min(1, t * 10)), env: i === 4 ? line([0, 0], [0.012, 1], [0.09, 0.1], [0.13, 0.1], [0.15, 0.8], [l, 0]) : line([0, 0], [0.014, 1], [0.35 * l, 0.8], [l, 0]), breath: 0.5 + 0.1 * (i % 3) }); } },
    vaelWind: { n: 4, lufs: -17, make: r => { const s = r.in(0.6, 0.78); return near(mix(s + 0.05, [draws(s, r, 900, r.in(2300, 3000)), 0, 1.4], [cords(s, r, { f0: bend([0, 233], [s, 349]), form: VOW.oo, env: line([0, 0], [s * 0.7, 0.8], [s, 0]), size: 0.84, sharp: 0.4, wild: 0.4, breath: 0.6 }), 0, 0.5], [bubbles(s, r, { n: 9, f: [600, 2200] }), 0, 0.12]), r, 0.2, 1.3); } },
    vaelHeavy: { n: 5, lufs: -12, make: r => { const a = r.in(392, 480), l = r.in(0.4, 0.58); return sat(vael(l + 0.3, r, { f0: bend([0, a * 0.7], [0.08, a * 1.32], [l * 0.55, a * 1.2], [l, a * 0.6]), form: t => vow('er', 'ah', Math.min(1, t * 8)), env: line([0, 0], [0.018, 0.9], [0.09, 1], [l * 0.55, 0.85], [l, 0]), sharp: 0.78, growl: 0.16, wild: 0.5, breath: 0.45, glass: 0.4 }), 1.4); } },
    vaelHurt: { n: 5, lufs: -15, make: r => { const a = r.in(400, 500); return mix(0.8, [vael(0.5, r, { f0: bend([0, a * 1.28], [0.05, a * 1.05], [0.3, a * 0.66]), form: t => vow(r.of(['ah', 'er']), 'oo', Math.min(1, t * 4)), env: line([0, 0], [0.01, 1], [0.1, 0.55], [r.in(0.24, 0.36), 0]), growl: 0.2, wild: 0.6, breath: 0.6 }), 0, 1], [strike('glass', r.in(1500, 2100), r, { sec: 0.7, ring: 0.3, ms: 0.4 }), 0.004, 0.14]); } },
    vaelStagger: { n: 2, lufs: -12, make: r => sat(mix(2.1, [vael(1.5, r, { f0: bend([0, 494], [0.1, 587], [0.5, 415], [1.35, 196]), form: t => vow('ah', 'oh', Math.min(1, t * 1.1)), env: line([0, 0], [0.018, 1], [0.4, 0.75], [0.95, 0.35], [1.4, 0]), growl: 0.22, wild: 0.6, breath: 0.65, glass: 0.45 }), 0, 1], [strike('glass', 1175, r, { sec: 1.8, ring: 1.2, ms: 0.9 }), 0, 0.2], [draws(0.6, r, 700, 1900), 1.4, 0.5]), 1.25) },
    // she had something to say to her sister
    vaelDie: { lufs: -12, make: r => near(mix(4.6, [vael(2.1, r, { f0: bend([0, 392], [0.2, 494], [0.9, 370], [2, 220]), form: t => vow('ah', 'oo', Math.min(1, t / 1.5)), env: line([0, 0], [0.04, 1], [0.8, 0.75], [2, 0]), growl: 0.12, wild: 0.45, breath: 0.6, vib: 0.02 }), 0, 1], [vael(1.4, r, { f0: bend([0, 294], [0.35, 330], [1.2, 262]), form: t => vow('er', 'mm', Math.min(1, t * 0.9)), env: line([0, 0], [0.12, 0.6], [0.6, 0.45], [1.3, 0]), breath: 1, wild: 0.4 }), 2.35, 0.7], [strike('glass', 587, r, { sec: 3, ring: 2, ms: 1.6 }), 2.3, 0.16], [bubbles(4.4, r, { n: 50, f: [260, 1700], from: 0.6, to: 4.2, lean: 0.8 }), 0, 0.1]), r, 0.25, 2) },

    // ───── Vesper
    vesperNotice: { n: 2, lufs: -15, make: (r, i) => mix(1.6, [vesper(0.75, r, { f0: i ? bend([0, 156], [0.12, 165], [0.6, 110]) : bend([0, 131], [0.2, 147], [0.6, 123]), form: t => vow('mm', 'er', Math.min(1, Math.max(0, t * 5 - 0.8))), env: line([0, 0], [0.05, 1], [0.34, 0.9], [0.68, 0]), breath: 0.2 }), 0, 1], [draws(0.6, r, 420, 1300), 0.78, 0.8], [links(0.6, r, { from: 0, to: 0.3, gap: 0.09 }), 0.62, 0.2]) },
    vesperAtk: { n: 5, lufs: -14, make: (r, i) => { const [a, from, to, l, up] = GRUNTS[i]; return vesper(l + 0.14, r, { f0: bend([0, 185 * a * 0.78], [0.06, 185 * a * up], [l, 185 * a * 0.66]), form: t => vow(from, to, Math.min(1, t * 9)), env: line([0, 0], [0.02, 1], [0.38 * l, 0.8], [l, 0]), growl: 0.22 + 0.09 * i }); } },
    vesperWind: { n: 4, lufs: -16, make: r => { const s = r.in(0.8, 1); return near(mix(s + 0.05, [draws(s, r, 300, r.in(1000, 1400)), 0, 1.4], [cords(s, r, { f0: bend([0, 82], [s, 123]), form: VOW.mm, env: line([0, 0], [s * 0.75, 0.9], [s, 0]), size: 1.2, sharp: 0.7, growl: 0.7, wild: 0.6 }), 0, 0.6], [bubbles(s, r, { n: 12, f: [180, 700] }), 0, 0.16]), r, 0.2, 1.6); } },
    vesperHeavy: { n: 5, lufs: -11, make: r => { const a = r.in(178, 220), l = r.in(0.5, 0.7); return sat(vesper(l + 0.35, r, { f0: bend([0, a * 0.66], [0.12, a * 1.3], [l * 0.6, a * 1.14], [l, a * 0.55]), form: t => vow('er', 'ah', Math.min(1, t * 6)), env: line([0, 0], [0.03, 0.85], [0.12, 1], [l * 0.6, 0.8], [l, 0]), sharp: 0.85, growl: 0.46, wild: 0.55, breath: 0.4, iron: 0.45 }), 1.5); } },
    vesperHurt: { n: 5, lufs: -14, make: r => { const a = r.in(165, 200); return mix(0.85, [vesper(0.52, r, { f0: bend([0, a * 1.22], [0.06, a], [0.32, a * 0.62]), form: t => vow(r.of(['oh', 'er']), 'mm', Math.min(1, t * 5)), env: line([0, 0], [0.012, 1], [0.1, 0.6], [r.in(0.22, 0.34), 0]), growl: 0.44, wild: 0.6 }), 0, 1], [strike('plate', r.in(560, 760), r, { sec: 0.6, ring: 0.3, ms: 0.6 }), 0.006, 0.14]); } },
    // and everything on her back lets go at once
    vesperStagger: { n: 2, lufs: -11, make: r => { const d = make(2.6); let t = 0.12, g = 0.02; while (t < 2.1) { add(d, pawl(r), t, 0.42 * Math.min(1, (2.3 - t) * 1.2)); t += g; g *= 1.035; } return sat(add(mix(2.6, [vesper(1.4, r, { f0: bend([0, 220], [0.12, 247], [0.5, 175], [1.3, 78]), form: t => vow('ah', 'oh', Math.min(1, t * 1.2)), env: line([0, 0], [0.025, 1], [0.4, 0.75], [0.9, 0.4], [1.35, 0]), growl: 0.5, wild: 0.6, breath: 0.5, iron: 0.4 }), 0, 1], [iron(r, 124, 1), 0.02, 0.35]), d, 0, 0.55), 1.3); } },
    vesperDie: { lufs: -12, make: r => near(mix(4.8, [vesper(2, r, { f0: bend([0, 196], [0.2, 220], [0.9, 156], [1.9, 82]), form: t => vow('ah', 'oo', Math.min(1, t / 1.6)), env: line([0, 0], [0.05, 1], [0.7, 0.8], [1.9, 0]), growl: 0.4, wild: 0.5, breath: 0.45 }), 0, 1], [vesper(1.5, r, { f0: bend([0, 110], [0.3, 123], [1.4, 92]), form: t => vow('er', 'mm', Math.min(1, t * 0.8)), env: line([0, 0], [0.2, 0.7], [0.6, 0.5], [1.4, 0]), growl: 0.2, breath: 0.8 }), 2.3, 0.8], [bubbles(4.6, r, { n: 60, f: [120, 900], from: 0.8, to: 4.4, lean: 0.8 }), 0, 0.14]), r, 0.25, 2) },

    // ───── the pole. Eight feet of ash with a hook, a pike and a bell of brass on the end of it
    sistersPoleSwing: { n: 6, lufs: -16, make: r => mix(0.7, [whoosh(0.6, r, { at: r.in(0.44, 0.52), f: [230, r.in(1500, 2000)], q: 0.85, sharp: 2.1, low: 0.35, sing: r.in(420, 560), edge: 0.55 }), 0, 1], [bits(0.5, r, 'plate', [1500, 3400], 5, 0.4, { from: 0.05, ring: 0.16 }), 0, 0.12], [strike('wood', r.in(210, 260), r, { sec: 0.3, ring: 1.6, ms: 2.4 }), 0.3, 0.12]) },
    // the pole goes out: short, long, turning in the hand, or with the lantern at its end swinging after it
    sistersThrustSwing: { n: 5, lufs: -16, make: (r, i) => { const [s, at, a, b, sharp, edge, low] = [[0.36, 0.34, 380, 2200, 2.4, 0.6, 0.4], [0.27, 0.42, 620, 3100, 3, 0.9, 0.1], [0.46, 0.3, 240, 1300, 1.8, 0.3, 0.9], [0.36, 0.38, 430, 1900, 1.5, 0.7, 0.3], [0.4, 0.5, 330, 2600, 2.8, 0.5, 0.5]][i], t = s * at, d = mix(0.62, [whoosh(s, r, { at, f: [a, b * r.wob(0.06)], q: 0.8, sharp, low, edge, sing: i === 3 ? 940 : 0 }), 0, 1], [thump(0.2, 210, 110, 0.08), t * 0.8, [0.5, 0.2, 0.9, 0.4, 0.5][i]]); if (i === 1) add(d, bits(0.3, r, 'plate', [2400, 4600], 3, 0.1, { ring: 0.1 }), t, 0.2); else if (i !== 3) add(d, bits(0.36, r, 'plate', [1700, 3600], [4, 0, 6, 0, 9][i], [0.2, 0, 0.2, 0, 0.32][i], { from: 0.05, ring: 0.14 }), t * 0.6, [0.14, 0, 0.12, 0, 0.26][i]); return d; } },
    // a boot, with a coat after it, or a shoulder with all of a woollen jacket
    sistersBootSwing: { n: 4, lufs: -18, make: r => mix(0.5, [whoosh(0.42, r, { at: 0.36, f: [160, r.in(700, 950)], q: 0.7, sharp: 1.8, low: 1, edge: 0.4 }), 0, 1], [gain(bp(noise(0.44, r), bend([0, 900], [0.2, 2100], [0.42, 700]), 0.7), t => Math.max(0, Math.sin((Math.PI * t) / 0.42)) ** 1.5 * (0.7 + 0.5 * Math.sin(t * 190))), 0.02, 0.5], [bits(0.4, r, 'plate', [1600, 3000], 3, 0.25, { ring: 0.14 }), 0.05, 0.1]) },
    // it runs through her hand, and is stopped
    sistersRun: { n: 3, lufs: -18, make: r => mix(0.5, [ring(gain(slip(0.3, r, { rate: bend([0, 700], [0.14, 2600], [0.24, 1500]), to: 0.24, loose: 0.5, soft: 3 }), 0.3), modes('wood', 300, r, { ring: 1.2, tilt: 0.2 })), 0, 0.9], [gain(bp(noise(0.3, r), 2600, 0.7), line([0, 0], [0.08, 1], [0.24, 0])), 0, 0.6], [strike('wood', r.in(170, 200), r, { sec: 0.3, ring: 1.8, ms: 2 }), 0.22, 0.8], [burst(0.08, r, 900, 0.7, 0.04, 0.001), 0.22, 0.7]) },
    // the point of it feels along the stones
    sistersTap: { n: 6, lufs: -26, make: r => mix(0.3, [strike('beam', r.in(900, 1250), r, { sec: 0.28, ring: 0.1, ms: 0.35 }), 0, 1], [strike('stone', r.in(700, 950), r, { sec: 0.2, ring: 0.9, ms: 0.4 }), 0, 0.7], [strike('wood', r.in(230, 290), r, { sec: 0.25, ring: 1.5, ms: 1.2 }), 0.002, 0.5]) },
    // and the foot of it is set down
    sistersPlant: { n: 4, lufs: -17, make: r => mix(0.6, [strike('beam', r.in(520, 640), r, { sec: 0.5, ring: 0.16, ms: 0.6 }), 0, 0.8], [strike('stone', r.in(260, 360), r, { sec: 0.3, ring: 1.6, ms: 0.8 }), 0, 1], [strike('wood', r.in(120, 150), r, { sec: 0.5, ring: 2.2, ms: 2 }), 0.001, 1], [thump(0.3, 150, 66, 0.12), 0, 1], [bits(0.5, r, 'stone', [900, 3600], 6, 0.3), 0.01, 0.3]) },
    // the hook has found a strap
    sistersHook: { n: 3, lufs: -12, make: r => sat(mix(0.9, [strike('beam', r.in(820, 980), r, { sec: 0.6, ring: 0.22, ms: 0.4 }), 0, 1], [ring(gain(slip(0.32, r, { rate: bend([0, 1900], [0.24, 500]), to: 0.24, loose: 0.5, soft: 3, amp: t => 1 - t / 0.26 }), 0.3), modes('beam', 640, r, { ring: 0.14, tilt: 0.1 })), 0.01, 0.9], [thump(0.3, 180, 74, 0.14), 0.05, 1.3], [bp(slip(0.4, r, { rate: bend([0, 120], [0.3, 420]), to: 0.32, loose: 0.3, soft: 6 }), 900, 0.8), 0.06, 0.8]), 1.3) },
    // a brass bell put over a flame. What was burning says so
    sistersSnuffer: { n: 5, lufs: -13, make: (r, i) => mix(1.5, [strike('bell', [587, 659, 494, 740, 440][i] * r.wob(0.01), r, { sec: 1.2, ring: [0.09, 0.05, 0.16, 0.07, 0.03][i], ms: [0.6, 0.4, 0.9, 0.5, 1.4][i], tilt: 0.25 }), 0, 1], [strike('plate', [940, 1280, 700, 1050, 560][i], r, { sec: 0.6, ring: [0.3, 0.12, 0.5, 0.2, 0.1][i], ms: 0.5 }), 0, [0.6, 0.9, 0.5, 0.4, 0.8][i]], [thump(0.3, [170, 190, 142, 176, 128][i], [74, 92, 58, 80, 54][i], [0.13, 0.08, 0.2, 0.11, 0.18][i]), 0, [1.1, 0.7, 1.4, 1, 1.7][i]], [gain(bp(noise(1.2, r), bend([0, 3600], [0.9, 900]), 0.8), t => Math.min(1, t / 0.05) * Math.exp(-t * 4.4)), 0.05, 0.9], [gain(lp(noise(0.5, r, 'brown'), 420), t => Math.min(1, t / 0.02) * Math.exp(-t * 14)), 0.03, 1]) },

    // the lamp itself, on ten feet of line round her head: the flame lies down flat, and the line hums
    sistersLampSwing: { n: 4, lufs: -14, make: r => mix(0.85, [whoosh(0.72, r, { at: r.in(0.46, 0.54), f: [140, r.in(780, 1000)], q: 0.8, sharp: 1.8, low: 0.9, edge: 0.4, sing: r.in(250, 300) }), 0, 1], [gain(bp(noise(0.8, r, 'pink'), t => 420 + 380 * Math.sin((Math.PI * t) / 0.8), 0.7), t => Math.max(0, Math.sin((Math.PI * t) / 0.78)) ** 1.6 * (0.65 + 0.45 * Math.sin(t * 160) * Math.sin(t * 61))), 0, 1.2], [bits(0.6, r, 'glass', [1700, 3600], 4, 0.5, { from: 0.1, ring: 0.14 }), 0, 0.08]) },

    // ───── the weight and its chain
    // once round over her head. The chain sings while it is tight
    sistersRoundSwing: { n: 6, lufs: -14, make: r => { const s = 0.66; return mix(s + 0.06, [whoosh(s, r, { at: r.in(0.46, 0.54), f: [95, r.in(430, 540)], q: 0.7, sharp: 1.7, low: 1.5, edge: 0.35, sing: r.in(180, 220) }), 0, 1.1], [ring(gain(slip(s, r, { rate: t => 50 + 90 * Math.sin((Math.PI * t) / s), loose: 0.3, amp: t => Math.max(0, Math.sin((Math.PI * t) / s)) }), 0.05), modes('beam', r.in(880, 1150), r, { ring: 0.12, tilt: 0.2 })), 0, 0.6]); } },
    // and round at the height of his ribs
    sistersSwing: { n: 6, lufs: -13, make: r => mix(0.9, [links(0.3, r, { from: 0, to: 0.12, gap: 0.03, up: 0.4 }), 0.04, 0.3], [whoosh(0.78, r, { at: r.in(0.44, 0.52), f: [100, r.in(560, 720)], q: 0.7, sharp: 1.9, low: 1.6, edge: 0.4, sing: r.in(190, 240) }), 0.04, 1.2], [links(0.4, r, { from: 0, to: 0.16, gap: 0.05, g: k => 1 - 0.7 * k }), 0.5, 0.22]) },
    // it is where it was going
    sistersToll: { n: 4, lufs: -8, make: r => sat(near(mix(2.6, [thump(1.2, 116, 30, 0.62, 0.05), 0, 2.6], [iron(r, 118, 1.6, 1.6), 0, 1.2], [strike('stone', r.in(150, 200), r, { sec: 0.6, ring: 3.2, ms: 1.1 }), 0, 1.2], [burst(0.2, r, 1900, 0.5, 0.08, 0.0006), 0, 1], [bits(1.8, r, 'stone', [320, 3200], 36, 1.1, { bounce: 0.35 }), 0.015, 0.7], [links(1.1, r, { from: 0, to: 0.62, gap: k => 0.022 + 0.05 * k, g: k => 1 - 0.75 * k }), 0.07, 0.42], [gain(strike('bell', 147, r, { sec: 2.4, ring: 0.32, ms: 2.2, tilt: 0.35 }), 1), 0.004, 0.3]), r, 0.24, 2.2), 1.45) },
    sistersThud: { n: 4, lufs: -12, make: r => sat(mix(1.2, [thump(0.6, 134, 44, 0.26, 0.04), 0, 1.9], [iron(r, 134, 0.8), 0, 0.9], [strike('stone', r.in(210, 290), r, { sec: 0.3, ring: 2, ms: 0.8 }), 0, 0.9], [bits(0.8, r, 'stone', [600, 3200], 10, 0.45, { bounce: 0.3 }), 0.012, 0.45], [links(0.6, r, { from: 0, to: 0.26, gap: 0.045, g: k => 1 - 0.7 * k }), 0.05, 0.35]), 1.35) },
    // a hundredweight of iron against a man in a brass suit
    sistersMet: { n: 4, lufs: -9, make: r => sat(near(mix(1.4, [thump(0.7, 138, 40, 0.34, 0.04), 0, 2.1], [iron(r, 140, 0.9), 0, 0.8], [strike('pot', r.in(265, 320), r, { sec: 1.2, ring: 1.5, ms: 0.8, tilt: 0.35 }), 0.002, 0.8], [burst(0.12, r, 1500, 0.5, 0.05, 0.0006), 0, 1.1], [links(0.6, r, { from: 0, to: 0.2, gap: 0.05, g: k => 1 - 0.7 * k }), 0.06, 0.3]), r, 0.2, 1.3), 1.5) },
    // all of the chain there is, and then no more
    sistersTaut: { n: 3, lufs: -12, make: r => sat(mix(1.2, [links(0.3, r, { from: 0, to: 0.07, gap: 0.012, up: 0.6 }), 0, 0.8], [strike('beam', r.in(300, 350), r, { sec: 0.9, ring: 0.42, ms: 0.7 }), 0.06, 1], [thump(0.4, 160, 62, 0.17), 0.06, 1.3], [ring(gain(slip(0.7, r, { rate: bend([0, 300], [0.5, 60]), to: 0.5, loose: 0.3, soft: 6, amp: t => (1 - t / 0.52) ** 1.5 }), 0.2), modes('beam', 520, r, { ring: 0.3, tilt: 0.2 })), 0.08, 0.7]), 1.3) },
    // over the ground behind her: iron, stones, and the ring it hangs by
    sistersDrag: { lufs: -19, loop: 2.6, make: r => { const s = 3.6, w = wander(r, 9), w2 = wander(r, 3.4), d = ring(gain(slip(s, r, { rate: t => 260 * (1 + 0.5 * w(t)), loose: 0.7, soft: 5 }), t => 0.2 * (0.6 + 0.4 * w2(t))), modes('beam', 210, r, { ring: 0.12, tilt: 0.15 })); add(d, gain(bp(noise(s, r), t => 1500 * (1 + 0.3 * w(t + 4)), 0.6), t => 0.5 + 0.4 * w(t + 2) ** 2), 0, 1.2); add(d, gain(lp(noise(s, r, 'brown'), 230), t => 0.6 + 0.4 * w2(t + 7)), 0, 1.5); add(d, links(s, r, { from: 0, to: s - 0.3, gap: 0.16 }), 0, 0.3); return add(d, bits(s, r, 'stone', [700, 3200], 46, s - 0.2, { lean: 1 }), 0, 0.4); } },
    // the barrel on her back lets it out, a tooth at a time. Slowed down it is the same thing taking it in again
    sistersRatchet: { lufs: -16, loop: 1.5, make: r => { const s = 2.4, d = make(s); for (let t = 0, i = 0; t < s - 0.2; t += 0.041 * r.wob(0.05), i++) { add(d, pawl(r, i & 1 ? 1180 : 1080), t, r.in(0.7, 1)); if (i % 2 === 0) add(d, strike('beam', r.in(560, 720), r, { sec: 0.2, ring: 0.12, ms: 0.5 }), t + 0.012, 0.5); } return add(d, gain(bp(noise(s, r), 900, 0.8), 0.14), 0, 0.5); } },
    // what is left of the light: it still goes, though it has nothing to turn. A beat of the great wheel to a second
    sistersClock: { lufs: -31, loop: 4, make: r => { const s = 5, d = make(s); for (let i = 0; i < 10; i++) { const t = i * 0.5 + 0.03; add(d, mix(0.3, [strike('plate', i & 1 ? 1320 : 1480, r, { sec: 0.28, ring: 0.12, ms: 0.35 }), 0, 1], [strike('wood', i & 1 ? 360 : 410, r, { sec: 0.2, ring: 0.8, ms: 0.7 }), 0, 1], [strike('plate', 2350, r, { sec: 0.2, ring: 0.1, ms: 0.25 }), 0.042, 0.35]), t, i & 1 ? 0.8 : 1); for (let k = 1; k < 5; k++) add(d, strike('plate', r.in(2600, 3300), r, { sec: 0.08, ring: 0.05, ms: 0.2 }), t + k * 0.1, 0.1); } return d; } },
    // the governor: two brass balls on arms, and the vane that keeps them honest
    sistersGovernor: { lufs: -21, loop: 1.6, make: r => { const s = 2.6, d = gain(bp(noise(s, r, 'pink'), t => 620 + 120 * Math.sin(2 * Math.PI * 10 * t), 1.6), t => 0.45 + 0.55 * Math.max(0, Math.sin(2 * Math.PI * 10 * t)) ** 2); add(d, gain(ring(gain(noise(s, r), 0.02), modes('plate', 740, r, { ring: 0.5, tilt: 0.1 })), t => 0.6 + 0.4 * Math.sin(2 * Math.PI * 10 * t)), 0, 0.5); for (let t = 0.02; t < s - 0.1; t += 0.1) add(d, strike('plate', 1900 * r.wob(0.04), r, { sec: 0.09, ring: 0.06, ms: 0.25 }), t, 0.12); return d; } },
  },
};

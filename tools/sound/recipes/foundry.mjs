// The Foundry: Tamsin, who is bronze with a fire in her, the bell that hangs on her, and the half-made men she pours.
// Music in the Vents is in e. The great bell says b, which wants to go home. When she sets, she says e.
import * as D from '../dsp.mjs';
const { make, mix, add, gain, noise, bp, lp, hp, burst, thump, strike, modes, ring, litter, bubble, bubbles, whoosh, fire, slip, line, bend, near, sat, cords, vow, VOW, wander, top } = D;

const BELL = 123.5,
  HOME = 164.8;
// something hollow answers what goes on in it: k is how loud, beside the thing itself
const answers = (x, M, k) => {
  const y = ring(x, M);
  return add(x, y, 0, (k * top(x)) / (top(y) || 1));
};
const bits = (s, r, kind, f, n, to, o = {}) => litter(s, r, { kind, f, n, to, each: 0.12, ring: 0.4, ...o });
// fire, with the flutter of it: g how much over time, f how deep it is, rate how fast it beats
const roar = (s, r, g, o = {}) => {
  const w = wander(r, o.rate || 13),
    w2 = wander(r, 3.1),
    f = o.f || 420,
    d = gain(hp(lp(noise(s, r, 'brown'), f), 70), 2.6);
  add(d, bp(noise(s, r, 'pink'), t => f * 2.2 * (1 + 0.25 * w(t + 5)), 0.6), 0, 1.5);
  add(d, bp(noise(s, r), 3300, 0.5), 0, 0.16);
  return gain(d, t => D.val(g, t) * Math.max(0.15, 0.72 + 0.42 * w(t) + 0.2 * w2(t)));
};
// what hot metal does to wet stone, cloth and skin. It spits
const hiss = (s, r, g, f = 4200) => {
  const w = wander(r, 31),
    d = gain(bp(noise(s, r), t => f * (1 + 0.2 * w(t * 0.2)), 0.55), t => 0.55 + 0.45 * w(t) ** 2);
  for (let i = Math.round(26 * s); i--; ) add(d, burst(0.03, r, r.log(1800, 8000), 1.3, r.in(0.004, 0.016), 0.0003), r.in(0, s - 0.03), r.in(0.2, 1.3) ** 2);
  return gain(d, g);
};
// it is as heavy as lead and it moves like soup
const metal = (s, r, o) => {
  const w = wander(r, 15),
    [a, b] = o.f || [80, 620],
    d = bubbles(s, r, { n: Math.round((o.n || 90) * s), f: [a, b], from: o.from || 0, to: o.to || s, lean: o.lean || 1 });
  add(d, gain(bp(noise(s, r), t => a * 4 * Math.pow(2, 0.9 * w(t)), 1.6), t => 0.3 + 0.7 * Math.abs(w(t * 1.3 + 2))), 0, 1.6);
  return o.env ? gain(d, o.env) : d;
};
// links going over iron
const links = (s, r, o) => {
  const d = make(s);
  let t = o.from || 0;
  while (t < o.to) {
    const k = (t - (o.from || 0)) / (o.to - (o.from || 0)),
      f = r.in(230, 330) * (1 + (o.up || 0) * k);
    add(d, mix(0.42, [strike('beam', f, r, { sec: 0.4, ring: 0.22, ms: 0.9 }), 0, 1], [strike('plate', f * r.in(2, 2.6), r, { sec: 0.35, ring: 0.3, ms: 0.45 }), r.in(0.008, 0.03), 0.6], [thump(0.2, 170, 80, 0.07), 0, 0.5]), t, r.in(0.55, 1) * D.val(o.g === undefined ? 1 : o.g, k));
    t += D.val(o.gap, k) * r.wob(0.18);
  }
  return d;
};
// what she says comes up a flue, past the fire, and she rings with it. o.env is how much of it there is
const says = (s, r, o) => {
  const w = wander(r, 17),
    f = o.f0,
    k = r.wob(0.03),
    d = cords(s, r, { size: 1.08, sharp: 0.75, growl: 0.25, wild: 0.25, breath: 0.25, ...o, f0: t => D.val(f, t) * k });
  // there is room for another half of her in that chest
  add(d, cords(s, r, { size: 1.5, sharp: 0.5, wild: 0.5, breath: 0, form: VOW.oh, env: o.env, f0: t => D.val(f, t) * k * 0.5 }), 0.008, o.chest === undefined ? 0.5 : o.chest);
  const m = top(d),
    e = gain(bp(hp(noise(s, r, 'pink'), 150), t => 520 + 260 * w(t), 0.7), t => D.val(o.env, t) * (0.6 + 0.5 * w(t + 3)));
  add(d, e, 0, (0.2 * m * (o.fire === undefined ? 1 : o.fire)) / top(e));
  return near(answers(d, modes('bell', HOME * r.wob(0.006), r, { ring: o.rings || 0.1, tilt: 0.35 }), o.brass || 0.4), r, 0.2, 1.7);
};
// what is left of a throat when it has been poured and not finished: it bubbles
const chokes = (s, r, o) => {
  const f = o.f0,
    b = [],
    w = wander(r, 9);
  for (let t = 0; t < s; t += r.in(0.022, 0.06)) b.push([t, r.in(0.05, 1)]);
  const g = line(...b),
    d = gain(cords(s, r, { size: 1.05, sharp: 0.7, growl: 0.6, wild: 0.8, breath: 0.5, ...o, f0: t => D.val(f, t) * (1 + 0.02 * w(t)) }), t => 1 - (o.wet || 0.6) + (o.wet || 0.6) * g(t)),
    m = top(d),
    e = gain(bubbles(s, r, { n: Math.round(70 * s), f: [130, 760], to: s, lean: 1 }), t => D.val(o.env, t));
  add(d, e, 0, (0.5 * m * (o.gurgle || 0.7)) / top(e));
  return near(answers(d, modes('pot', r.in(255, 300), r, { ring: 0.35, tilt: 0.3 }), o.brass || 0.35), r, 0.2, 1.1);
};
const bronze = (r, f, s = 0.6, k = 0.16) => strike('bell', f, r, { sec: s, ring: k, ms: 0.5, tilt: 0.3 });
// dry clay: it does not ring at all
const clay = (r, f, s = 0.3) => mix(s, [strike('stone', f, r, { sec: s, ring: 0.8, ms: 1.1, tilt: 0.8 }), 0, 1], [burst(Math.min(s, 0.12), r, f * 2.1, 0.8, 0.045, 0.001), 0, 0.8]);

export default {
  foe_tamsin: {
    // ───── what she says without words
    tamsinNotice: { n: 2, lufs: -14, make: r => mix(2, [says(0.75, r, { f0: bend([0, 168], [0.16, 196], [0.62, 128]), form: t => vow('mm', 'er', Math.min(1, Math.max(0, t * 6 - 0.6))), env: line([0, 0], [0.05, 0.9], [0.34, 1], [0.68, 0]), breath: 0.17, fire: 0.5 }), 0, 1], [gain(bp(noise(1.1, r, 'pink'), bend([0, 380], [0.95, 1500]), 1), line([0, 0], [0.8, 1], [1, 0.1], [1.08, 0])), 0.78, 1.1], [roar(1.1, r, line([0, 0], [0.9, 0.8], [1.08, 0])), 0.78, 0.35], [links(0.7, r, { from: 0, to: 0.5, gap: 0.13 }), 0.6, 0.22]) },
    // up the flue with it
    tamsinHuff: { n: 2, lufs: -13, make: r => sat(near(mix(1.7, [says(0.7, r, { f0: bend([0, 150], [0.1, 172], [0.6, 96]), form: VOW.oh, env: line([0, 0], [0.03, 1], [0.2, 0.7], [0.6, 0]), breath: 0.5, fire: 1.6 }), 0, 0.8], [roar(1.5, r, t => Math.min(1, t / 0.03) * Math.exp(-t * 2.8), { f: 520 }), 0, 1.3], [thump(0.6, 128, 48, 0.34), 0, 1.3]), r, 0.2, 1.6), 1.3) },
    tamsinAtk: { n: 5, lufs: -14, make: r => { const a = r.in(172, 206), v = r.of(['ah', 'er', 'oh']); return says(0.52, r, { f0: bend([0, a * 0.8], [0.06, a * 1.15], [0.36, a * 0.7]), form: t => vow('er', v, Math.min(1, t * 9)), env: line([0, 0], [0.018, 1], [0.13, 0.85], [r.in(0.26, 0.4), 0]), breath: 0.35 }); } },
    // the breath she draws before a heavy one
    tamsinWind: { n: 4, lufs: -15, make: r => { const s = r.in(0.72, 0.86); return near(mix(s + 0.06, [gain(bp(noise(s, r, 'pink'), bend([0, 330], [s * 0.85, r.in(1250, 1600)]), 1.1), line([0, 0], [s * 0.8, 1], [s, 0])), 0, 1.5], [roar(s, r, line([0, 0.1], [s * 0.85, 1], [s, 0]), { rate: 16 }), 0, 0.55], [cords(s, r, { f0: bend([0, 78], [s, 128]), form: VOW.er, env: line([0, 0], [s * 0.7, 0.8], [s, 0]), size: 1.3, sharp: 0.8, growl: 0.8, wild: 0.7 }), 0, 0.5]), r, 0.2, 1.7); } },
    // and what she does with it
    tamsinHeavy: { n: 5, lufs: -11, make: r => { const a = r.in(188, 232), l = r.in(0.42, 0.6); return sat(says(l + 0.35, r, { f0: bend([0, a * 0.72], [0.09, a * 1.35], [l * 0.6, a * 1.2], [l, a * 0.62]), form: t => vow('er', 'ah', Math.min(1, t * 7)), env: line([0, 0], [0.02, 0.9], [0.1, 1], [l * 0.55, 0.8], [l, 0]), growl: 0.42, wild: 0.49, breath: 0.4, brass: 0.7 }), 1.5); } },
    tamsinHurt: { n: 5, lufs: -14, make: r => { const a = r.in(160, 200); return mix(0.95, [says(0.55, r, { f0: bend([0, a * 1.25], [0.07, a], [0.34, a * 0.66]), form: t => vow(r.of(['ah', 'er']), 'mm', Math.min(1, t * 4)), env: line([0, 0], [0.012, 1], [0.1, 0.6], [r.in(0.24, 0.36), 0]), growl: 0.42, wild: 0.49, breath: 0.3 }), 0, 1], [bronze(r, HOME * r.in(1.9, 2.1), 0.9, 0.12), 0, 0.3]); } },
    // the wind goes out of her, and the draught goes out of the fire
    tamsinStagger: { n: 2, lufs: -11, make: r => sat(mix(2.4, [says(1.5, r, { f0: bend([0, 240], [0.12, 262], [0.5, 190], [1.35, 92]), form: t => vow('ah', 'oh', Math.min(1, t * 1.2)), env: line([0, 0], [0.02, 1], [0.4, 0.75], [0.9, 0.4], [1.4, 0]), growl: 0.48, wild: 0.57, breath: 0.5, brass: 0.8 }), 0, 1], [roar(2.2, r, line([0, 0.9], [0.3, 0.5], [1.1, 0.7], [2.1, 0]), { f: 360, rate: 8 }), 0, 0.8], [strike('bell', HOME, r, { sec: 2.3, ring: 0.45, ms: 2, tilt: 0.45 }), 0, 0.5], [thump(0.6, 120, 46, 0.34), 0.04, 1.2]), 1.35) },
    // the last of it goes up the chimney
    tamsinDie: { lufs: -12, make: r => near(mix(4.6, [says(1.9, r, { f0: bend([0, 196], [0.18, 232], [0.8, 165], [1.8, 82]), form: t => vow('ah', 'oo', Math.min(1, t / 1.5)), env: line([0, 0], [0.04, 1], [0.7, 0.8], [1.8, 0]), growl: 0.38, wild: 0.46, breath: 0.45, brass: 0.7 }), 0, 1], [says(1.9, r, { f0: bend([0, 104], [1.7, 74]), form: t => vow('oh', 'mm', Math.min(1, t)), env: line([0, 0], [0.3, 0.7], [1.75, 0]), growl: 0.19, wild: 0.23, breath: 0.65 }), 2.2, 0.95], [roar(4.4, r, line([0, 1], [0.5, 0.7], [1.7, 0.5], [4.3, 0]), { f: 330, rate: 6 }), 0, 0.55], [thump(0.7, 118, 42, 0.4), 0, 1]), r, 0.25, 2) },
    // her hand in her own fire
    tamsinCry: { n: 1, lufs: -8, make: r => sat(mix(1.9, [says(1.5, r, { f0: bend([0, 210], [0.13, 402], [0.5, 372], [0.95, 415], [1.4, 196]), form: t => vow('er', 'ah', Math.min(1, t * 5)), env: line([0, 0], [0.04, 0.9], [0.5, 1], [1.05, 0.9], [1.42, 0]), growl: 0.61, wild: 0.72, breath: 0.4, brass: 0.9, vib: 0.012, vibRate: 7 }), 0, 1], [says(1.5, r, { f0: bend([0, 158], [0.13, 268], [0.95, 280], [1.4, 130]), form: VOW.er, env: line([0, 0], [0.1, 0.8], [1.05, 0.7], [1.42, 0]), growl: 0.64, wild: 0.76, breath: 0.2 }), 0, 0.55], [roar(1.8, r, line([0, 1], [0.1, 0.8], [1.1, 1], [1.75, 0]), { rate: 18 }), 0, 0.7], [thump(0.8, 130, 40, 0.5), 0, 1.6]), 1.6) },
    // ───── what she does it with
    // the tongue of a bell, swung by the ring it hung from: it is hollow round the edges and it moans
    tamsinSwing: { n: 5, lufs: -15, make: r => mix(0.8, [whoosh(0.74, r, { at: r.in(0.46, 0.54), f: [150, r.in(820, 1080)], q: 0.75, sharp: 1.9, low: 0.9, sing: r.in(300, 380), edge: 0.42 }), 0, 1], [links(0.5, r, { from: 0.04, to: 0.4, gap: 0.12 }), 0, 0.12]) },
    // white, now
    tamsinFireSwing: { n: 4, lufs: -13, make: r => { const s = 0.72, v = t => Math.pow(Math.max(0, Math.sin((Math.PI * Math.min(t, s)) / s)), 1.7); return mix(0.95, [whoosh(s, r, { at: 0.5, f: [170, r.in(950, 1250)], q: 0.75, sharp: 1.8, low: 0.8, sing: r.in(330, 420), edge: 0.5 }), 0, 0.9], [roar(0.9, r, t => v(t) + 0.3 * Math.max(0, 1 - Math.abs(t - 0.6) / 0.3), { f: 860, rate: 26 }), 0, 0.95], [hiss(0.9, r, t => 0.6 * v(t * 0.85)), 0, 0.8]); } },
    // three tons of it come to rest on the floor
    tamsinHammer: { n: 4, lufs: -9, make: r => sat(near(mix(1.8, [thump(0.9, 122, 35, 0.5, 0.04), 0, 2.2], [strike('beam', r.in(150, 172), r, { sec: 1.5, ring: 0.5, ms: 1.1, tilt: 0.35 }), 0, 1.1], [strike('bell', r.in(236, 258), r, { sec: 1.6, ring: 0.2, ms: 0.8, tilt: 0.3 }), 0, 0.7], [strike('stone', r.in(210, 280), r, { sec: 0.4, ring: 2, ms: 0.9 }), 0, 1.1], [burst(0.16, r, 2400, 0.5, 0.06, 0.0005), 0, 0.9], [bits(1.2, r, 'stone', [420, 3600], 26, 0.75, { bounce: 0.3 }), 0.015, 0.6]), r, 0.22, 1.8), 1.4) },
    // on the side of a mould, for the bubbles
    tamsinTap: { n: 4, lufs: -18, make: r => near(mix(0.75, [clay(r, r.in(270, 340)), 0, 1], [strike('pot', r.in(180, 220), r, { sec: 0.6, ring: 0.7, ms: 1.2, tilt: 0.6 }), 0, 0.8], [strike('beam', r.in(330, 380), r, { sec: 0.6, ring: 0.25, ms: 0.6 }), 0, 0.35], [thump(0.3, 150, 72, 0.13), 0, 1], [bits(0.5, r, 'stone', [900, 3600], 6, 0.3), 0.02, 0.3]), r, 0.25, 1.3) },
    // clogs, with irons on them, and all of her on top
    // iron clogs, iron apron, and the hammer with them
    tamsinKnees: { n: 2, lufs: -13, make: r => sat(mix(1.3, [thump(0.7, r.in(104, 122), 38, 0.3), 0, 2], [strike('wood', r.in(150, 190), r, { sec: 0.4, ring: 1.4, ms: 1.2 }), 0, 0.8], [strike('plate', r.in(210, 270), r, { sec: 0.9, ring: 0.7, ms: 1 }), 0.012, 0.7], [strike('pot', r.in(330, 420), r, { sec: 0.6, ring: 0.8, ms: 0.6 }), r.in(0.09, 0.15), 0.6], [gain(bits(0.9, r, 'stone', [700, 3400], 14, 0.5), t => Math.exp(-t * 5)), 0.01, 0.5], [gain(links(0.8, r, { from: 0.02, to: 0.6, gap: 0.05 }), t => Math.exp(-t * 6)), 0.02, 0.3]), 1.2) },
    tamsinStep: { n: 7, lufs: -18, make: r => mix(0.55, [thump(0.4, r.in(98, 118), 42, 0.17), 0, 1.6], [strike('wood', r.in(185, 260), r, { sec: 0.3, ring: 1.5, ms: 1 }), 0, 1], [strike('beam', r.in(700, 980), r, { sec: 0.25, ring: 0.1, ms: 0.4 }), 0.002, 0.4], [bits(0.4, r, 'stone', [900, 3600], 7, 0.24), 0.01, 0.35], [strike('plate', r.in(300, 420), r, { sec: 0.4, ring: 0.3, ms: 1.2 }), r.in(0.05, 0.1), 0.14], [strike('wood', r.in(260, 330), r, { sec: 0.25, ring: 1.1, ms: 0.8 }), r.in(0.075, 0.11), 0.4]) },
    // three small bells on a thong
    tamsinJingle: { n: 6, lufs: -29, make: r => { const d = make(1.5), F = [1318.5, 1568, 1975.5]; let t = 0; for (let i = r.int(3, 6); i--; t += r.in(0.03, 0.13)) add(d, strike('bell', r.of(F) * 0.5 * r.wob(0.004), r, { sec: 1.2, ring: 0.17, ms: 0.35, tilt: 0.1 }), t, r.in(0.25, 1)); return near(d, r, 0.2, 1); } },
    tamsinDoor: { n: 2, lufs: -15, make: r => near(mix(1.4, [strike('plate', 340, r, { sec: 0.8, ring: 0.6, ms: 0.6 }), 0, 0.9], [ring(gain(slip(0.4, r, { rate: bend([0, 90], [0.24, 330]), to: 0.26, loose: 0.12, soft: 7 }), 0.2), modes('plate', 610, r, { ring: 0.6, tilt: 0.15 })), 0.02, 0.7], [strike('pot', 186, r, { sec: 1, ring: 1.6, ms: 1.1 }), 0.27, 1], [strike('plate', 262, r, { sec: 0.8, ring: 0.7, ms: 0.8 }), 0.27, 0.6], [roar(1.35, r, line([0, 0], [0.06, 0.2], [0.27, 1], [1.3, 0])), 0, 0.8]), r, 0.2, 1.5) },
    tamsinShut: { n: 2, lufs: -11, make: r => sat(near(mix(1.7, [ring(gain(slip(0.12, r, { rate: 420, to: 0.07, loose: 0.1 }), 0.2), modes('plate', 700, r, { ring: 0.3, tilt: 0.1 })), 0, 0.5], [strike('pot', 152, r, { sec: 1.5, ring: 2.4, ms: 1.3, tilt: 0.4 }), 0.06, 1.3], [strike('plate', 284, r, { sec: 1.2, ring: 1, ms: 0.7 }), 0.06, 0.9], [thump(0.6, 132, 48, 0.28), 0.06, 1.7], [strike('beam', 640, r, { sec: 0.4, ring: 0.2, ms: 0.4 }), 0.19, 0.4], [roar(0.5, r, t => Math.exp(-t * 14)), 0.05, 0.8]), r, 0.25, 1.6), 1.3) },
    // ───── the fire in her
    tamsinFire: { lufs: -25, loop: 5, make: r => add(roar(6.6, r, 1, { f: 300, rate: 9 }), fire(6.6, r, { f: 260, snap: 7, crack: 0.5 }), 0, 0.5) },
    // it draws, through the bars
    tamsinHeave: { n: 2, lufs: -14, make: r => near(mix(0.72, [gain(bp(noise(0.66, r), bend([0, 300], [0.55, 2100]), 1.3), line([0, 0], [0.5, 1], [0.62, 0.7], [0.65, 0])), 0, 1.6], [roar(0.7, r, line([0, 0.15], [0.55, 1], [0.66, 0]), { rate: 21 }), 0, 0.6], [gain(bp(noise(0.66, r), t => 880 + 900 * t, 24), line([0, 0], [0.4, 1], [0.64, 0])), 0, 2.2], [strike('plate', 420, r, { sec: 0.5, ring: 0.3, ms: 0.9 }), 0.2, 0.25]), r, 0.2, 1.5) },
    // and it comes out
    tamsinRoar: { n: 2, lufs: -8, make: r => sat(mix(2.2, [thump(1.1, 104, 33, 0.7, 0.06), 0, 2.4], [burst(0.4, r, bend([0, 1500], [0.3, 300]), 0.5, 0.26, 0.002), 0, 1.6], [roar(2.1, r, line([0, 0], [0.02, 1.2], [0.3, 1], [0.78, 0.9], [1, 0.3], [2, 0]), { f: 900, rate: 22 }), 0, 1.7], [gain(bp(noise(2, r, 'pink'), t => 420 - 90 * t, 2), line([0, 0], [0.05, 1], [0.8, 0.8], [1.5, 0])), 0, 2], [strike('pot', 150, r, { sec: 1, ring: 1.4, ms: 2 }), 0, 0.6], [hiss(2, r, line([0, 0], [0.3, 0.5], [0.9, 0.6], [1.9, 0])), 0, 0.6]), 1.5) },
    // the belly of it, all over the floor
    tamsinGush: { n: 2, lufs: -9, make: r => sat(mix(3.4, [thump(0.9, 108, 34, 0.6, 0.06), 0, 1.9], [roar(3, r, line([0, 0], [0.05, 1], [0.4, 0.6], [1.8, 0.55], [2.1, 0.1], [2.9, 0]), { f: 760, rate: 17 }), 0, 1], [metal(3.2, r, { n: 240, f: [120, 1500], env: line([0, 0], [0.08, 1], [1.85, 1], [2.2, 0.25], [3.1, 0]) }), 0, 1.5], [gain(lp(noise(3.2, r, 'brown'), 260), line([0, 0], [0.4, 1], [1.95, 1], [2.4, 0])), 0, 0.55], [hiss(3.3, r, line([0, 0], [0.5, 0.7], [2, 1], [3.25, 0])), 0, 1.3]), 1.5) },
    // ───── what she pours
    tamsinPour: { n: 3, lufs: -13, make: r => sat(mix(2.2, [metal(1.7, r, { n: 220, f: [140, 1900], env: line([0, 0], [0.05, 1], [0.55, 0.9], [0.8, 0.3], [1.6, 0]) }), 0, 1.4], [whoosh(0.8, r, { at: 0.3, f: [180, 900], q: 0.8, sharp: 1.5, low: 0.7, edge: 0.35 }), 0, 0.8], [gain(lp(noise(1.6, r, 'brown'), 300), line([0, 0], [0.3, 1], [0.7, 0.7], [1.2, 0])), 0, 0.5], [hiss(2.1, r, line([0, 0], [0.28, 0.2], [0.55, 1], [1, 0.7], [2.05, 0])), 0.04, 1.2], [bits(1.6, r, 'glass', [2200, 6800], 12, 1.3, { each: 0.05, ring: 0.1 }), 0.5, 0.16]), 1.3) },
    // into a hole that fills up
    tamsinCast: { n: 2, lufs: -17, make: r => near(mix(1.8, [gain(bp(add(metal(1.4, r, { n: 150, f: [150, 900] }), noise(1.4, r), 0, 0.5), bend([0, 190], [0.92, 560]), 4), line([0, 0], [0.06, 1], [0.86, 0.9], [1, 0])), 0, 2.6], [roar(1.7, r, line([0, 0], [0.2, 0.7], [0.9, 1], [1.2, 0.3], [1.65, 0]), { f: 900, rate: 19 }), 0, 0.4], [hiss(1.7, r, line([0, 0], [0.12, 0.5], [0.9, 0.7], [1.65, 0])), 0, 0.7]), r, 0.3, 1.2) },
    // the ladle goes under
    tamsinDip: { n: 2, lufs: -16, make: r => { const d = near(mix(1.5, [metal(1.2, r, { n: 120, f: [110, 900], env: line([0, 0], [0.12, 1], [0.6, 0.8], [1.15, 0]) }), 0, 1.4], [bits(0.5, r, 'glass', [900, 3800], 16, 0.24, { each: 0.07, ring: 0.1 }), 0, 0.3], [strike('pot', 196, r, { sec: 0.7, ring: 0.5, ms: 1.6 }), 0.02, 0.4], [hiss(1.4, r, line([0, 0], [0.1, 0.8], [1.35, 0])), 0, 0.9], [roar(1.3, r, line([0, 0], [0.1, 0.8], [1.25, 0])), 0, 0.4]), r, 0.25, 1.4); for (let i = 5; i--; ) bubble(d, 0.18 + 0.11 * (4 - i) * r.wob(0.2), 150 + 34 * (4 - i), 0.45, 0.3); return d; } },
    tamsinLob: { n: 3, lufs: -13, make: r => mix(1.05, [whoosh(0.62, r, { at: 0.3, f: [130, 760], q: 0.8, sharp: 1.6, low: 1.3, edge: 0.3 }), 0, 1], [metal(0.6, r, { n: 120, f: [110, 900], env: line([0, 0], [0.05, 1], [0.24, 0.6], [0.55, 0]) }), 0.03, 1], [hiss(0.9, r, line([0, 0], [0.12, 1], [0.85, 0])), 0.08, 0.5], [strike('pot', 210, r, { sec: 0.6, ring: 0.6, ms: 1.4 }), 0.05, 0.35]) },
    // five fingers of it
    tamsinFling: { n: 3, lufs: -14, make: r => mix(0.95, [whoosh(0.42, r, { at: 0.32, f: [260, r.in(1500, 1900)], q: 0.8, sharp: 2, low: 0.6, edge: 0.5 }), 0, 1], ...[0, 1, 2, 3, 4].map(i => [mix(0.3, [burst(0.12, r, r.in(700, 1500), 0.9, 0.06, 0.002), 0, 1], [bubbles(0.28, r, { n: 9, f: [260, 1300], to: 0.2 }), 0, 0.8]), 0.08 + i * 0.028 * r.wob(0.3), 0.5]), [hiss(0.8, r, line([0, 0], [0.12, 1], [0.75, 0])), 0.08, 0.5]) },
    // a handful of it comes down
    tamsinSplat: { n: 5, lufs: -14, make: r => sat(mix(1.6, [thump(0.35, r.in(150, 180), 62, 0.15), 0, 1.4], [burst(0.2, r, bend([0, 950], [0.12, 300]), 0.7, 0.1, 0.001), 0, 1.5], [metal(0.6, r, { n: 80, f: [120, 850], lean: 1.8, env: line([0, 1], [0.12, 0.7], [0.5, 0]) }), 0.01, 1.1], [hiss(1.5, r, t => Math.min(1, t / 0.03) * Math.exp(-t * 2.9)), 0.015, 0.9], [bits(1.4, r, 'glass', [1800, 6800], 9, 1.2, { each: 0.05, ring: 0.1, lean: 1 }), 0.15, 0.2]), 1.3) },
    // the floor opens, a step at a time
    tamsinRift: { n: 5, lufs: -13, make: r => sat(mix(1.4, [thump(0.5, r.in(112, 135), 40, 0.28), 0, 1.7], [strike('stone', r.in(170, 260), r, { sec: 0.35, ring: 2.4, ms: 0.6 }), 0, 1], [burst(0.1, r, 3000, 0.6, 0.035, 0.0004), 0, 0.9], [roar(1.36, r, t => Math.min(1, t / 0.035) * Math.exp(-t * 4.6) * Math.min(1, (1.36 - t) * 4), { f: 560, rate: 24 }), 0.02, 1.4], [bits(1.1, r, 'stone', [500, 3400], 14, 0.7, { bounce: 0.3 }), 0.02, 0.5], [hiss(1.3, r, t => Math.min(1, t / 0.08) * Math.exp(-t * 3.2)), 0.05, 0.4]), 1.35) },
    // it comes out wearing it
    tamsinGlove: { lufs: -10, make: r => sat(mix(2.2, [roar(1.9, r, t => Math.min(1, t / 0.04) * Math.exp(-t * 2.2), { f: 640, rate: 21 }), 0, 1.4], [thump(0.7, 124, 40, 0.4), 0, 1.7], [metal(1.4, r, { n: 130, f: [80, 780], lean: 1.6, env: line([0, 1], [0.35, 0.7], [1.3, 0]) }), 0.02, 1.3], [strike('bell', HOME * 1.5, r, { sec: 1.9, ring: 0.4, ms: 2, tilt: 0.3 }), 0.02, 0.22], [hiss(2.1, r, line([0, 0], [0.08, 1], [2.05, 0])), 0, 0.7]), 1.4) },
    // and takes hold. The iron goes from black to white
    tamsinGrip: { lufs: -12, make: r => mix(2.3, [hiss(2.1, r, line([0, 0], [0.02, 1], [0.5, 0.75], [2.05, 0])), 0, 1.1], [clay(r, 300), 0, 0.6], [strike('beam', 236, r, { sec: 1.8, ring: 0.9, ms: 1 }), 0, 0.6], [gain(ring(gain(noise(2.1, r), 0.012), modes('beam', 236, r, { ring: 1.4, tilt: 0 })), line([0, 0], [0.7, 1], [1.4, 0.7], [2.05, 0])), 0, 1], [roar(2, r, line([0, 0], [0.8, 0.9], [1.95, 0]), { f: 520, rate: 20 }), 0, 0.7]) },
    // ───── what hangs on her
    // over the wheel, a link at a time
    tamsinChain: { n: 7, lufs: -24, make: r => near(mix(0.75, [links(0.6, r, { from: 0, to: 0.02, gap: 1 }), 0, 1], [strike('plate', r.in(520, 760), r, { sec: 0.45, ring: 0.35, ms: 0.5 }), r.in(0.03, 0.09), 0.45], [ring(gain(slip(0.4, r, { rate: r.in(48, 90), to: 0.26, loose: 0.3, soft: 9, amp: line([0, 1], [0.26, 0]) }), 0.22), modes('beam', r.in(360, 460), r, { ring: 0.18, tilt: 0.2 })), 0.01, 0.4]), r, 0.3, 2) },
    // she leans on it, and above him something very large wakes up
    tamsinPull: { n: 2, lufs: -15, make: r => near(mix(1.3, [links(1.1, r, { from: 0, to: 0.62, gap: k => 0.14 - 0.07 * k, g: k => 0.5 + 0.5 * k }), 0, 1], [gain(hp(hp(strike('bell', BELL, r, { sec: 1.25, ring: 0.4, ms: 5, tilt: 0.4 }), 150), 150), line([0, 0.2], [0.5, 1], [1.2, 0])), 0, 1.4], [bits(1.1, r, 'stone', [700, 2600], 12, 0.8), 0.12, 0.2]), r, 0.3, 2.2) },
    // and lets it have her
    tamsinHaul: { n: 2, lufs: -11, make: r => sat(near(mix(1.7, [links(1.3, r, { from: 0, to: 0.62, gap: k => 0.075 - 0.045 * k, up: 0.5, g: k => 1 - 0.55 * k }), 0, 1], [thump(0.5, 140, 54, 0.26), 0, 1.7], [strike('wood', 190, r, { sec: 0.4, ring: 1.5, ms: 1.1 }), 0, 0.8], [whoosh(0.9, r, { at: 0.38, f: [150, 900], q: 0.7, sharp: 1.6, low: 1.5, edge: 0.3 }), 0, 1.1], [ring(gain(slip(0.8, r, { rate: bend([0, 60], [0.6, 260]), to: 0.62, loose: 0.2, soft: 8 }), 0.2), modes('beam', 300, r, { ring: 0.2, tilt: 0.2 })), 0, 0.5]), r, 0.25, 2.2), 1.3) },
    // the greatest of them
    tamsinBell: { n: 3, lufs: -10, make: r => near(mix(6.6, [strike('bell', BELL, r, { sec: 6.5, ring: 1.35, ms: 0.9, tilt: 0.06 }), 0, 1.1], [strike('bell', BELL * 2.52, r, { sec: 3.4, ring: 0.6, ms: 0.5, tilt: 0.3 }), 0, 0.55], [strike('beam', 372, r, { sec: 0.5, ring: 0.3, ms: 0.6 }), 0, 0.35], [burst(0.06, r, 2100, 0.6, 0.03, 0.0005), 0, 0.5], [thump(0.7, 118, 46, 0.36), 0, 1.5]), r, 0.3, 2.6) },
    // and the floor. It is choked, and then it is not
    tamsinFalls: { n: 2, lufs: -6, make: r => sat(near(mix(5.4, [thump(2, 104, 25, 1.3, 0.07), 0, 3.4], [burst(0.6, r, 290, 0.5, 0.36, 0.003), 0, 1.9], [strike('bell', BELL * r.wob(0.004), r, { sec: 5, ring: 0.5, ms: 2.4, tilt: 0.3 }), 0, 1.6], [strike('stone', 112, r, { sec: 0.8, ring: 4.4, ms: 1.8 }), 0, 1.4], [bits(2.4, r, 'stone', [230, 3000], 70, 1.5, { bounce: 0.35, ring: 1.2 }), 0.02, 0.9], [links(1.6, r, { from: 0, to: 1.15, gap: k => 0.05 + 0.1 * k, g: k => 1 - 0.8 * k }), 0.12, 0.6]), r, 0.25, 2.6), 1.4) },
    // ───── the end of it
    // bronze, cooling
    tamsinTick: { n: 5, lufs: -21, make: r => near(mix(0.95, [strike('bell', r.in(560, 900), r, { sec: 0.9, ring: 0.1, ms: 0.25, tilt: 0.15 }), 0, 1], [strike('plate', r.in(1300, 2200), r, { sec: 0.3, ring: 0.2, ms: 0.2 }), 0, 0.4]), r, 0.35, 2) },
    // nobody has struck her
    tamsinSet: { lufs: -12, make: r => near(mix(8.4, [gain(strike('bell', HOME, r, { sec: 8.2, ring: 1.9, ms: 2.2, tilt: 0.3, rough: 0.05 }), t => 1 - 0.85 * Math.exp(-t * 3)), 0, 1], [gain(strike('bell', HOME * 2, r, { sec: 8.2, ring: 2, ms: 1.6, tilt: 0.7, rough: 0.05 }), t => 1 - 0.95 * Math.exp(-t * 1.8)), 0, 0.7], [gain(strike('bell', HOME / 2, r, { sec: 8, ring: 1.6, ms: 9, tilt: 0.7, rough: 0.05 }), t => 1 - Math.exp(-t * 2)), 0, 0.4]), r, 0.4, 2.8) },
  },
  // ───── men with the pouring heads still on them
  foe_casting: {
    // out of the clay, with a breath nobody ever finished
    castingBorn: { n: 2, lufs: -12, make: r => sat(mix(2.4, [chokes(2, r, { f0: bend([0, 78], [0.5, 128], [0.9, 176], [1.4, 104]), form: t => vow('oo', 'ah', Math.min(1, t * 1.5)), env: line([0, 0], [0.2, 0.5], [0.8, 1], [1.45, 0]), wet: 0.7 }), 0.35, 1.2], [metal(1.6, r, { n: 120, f: [80, 640], env: line([0, 1], [0.9, 0.6], [1.5, 0]) }), 0, 1], [bits(1.6, r, 'stone', [380, 2400], 30, 1.2, { bounce: 0.2 }), 0, 0.6], [hiss(2.2, r, line([0, 0.6], [0.4, 1], [2.1, 0])), 0, 0.6], [thump(0.4, 140, 60, 0.2), 0.5, 0.9]), 1.3) },
    castingAtk: { n: 5, lufs: -15, make: r => { const a = r.in(118, 160); return chokes(0.62, r, { f0: bend([0, a * 0.8], [0.08, a * 1.4], [0.45, a * 0.75]), form: t => vow('er', r.of(['ah', 'oh']), Math.min(1, t * 7)), env: line([0, 0], [0.02, 1], [0.2, 0.8], [r.in(0.36, 0.5), 0]), wet: 0.55 }); } },
    castingWind: { n: 4, lufs: -15, make: r => { const a = r.in(84, 104), s = r.in(0.8, 1); return chokes(s + 0.1, r, { f0: bend([0, a], [s * 0.8, a * 1.9], [s, a * 1.6]), form: t => vow('mm', 'er', Math.min(1, t / s)), env: line([0, 0], [s * 0.75, 1], [s, 0]), wet: 0.65, gurgle: 1 }); } },
    castingHurt: { n: 5, lufs: -16, make: r => { const a = r.in(126, 176); return mix(0.8, [chokes(0.5, r, { f0: bend([0, a * 1.3], [0.3, a * 0.7]), form: t => vow('ah', 'oo', Math.min(1, t * 4)), env: line([0, 0], [0.012, 1], [r.in(0.2, 0.36), 0]) }), 0, 1], [bronze(r, r.in(380, 470), 0.75, 0.1), 0, 0.4]); } },
    castingSwing: { n: 4, lufs: -18, make: r => mix(0.55, [whoosh(0.5, r, { at: 0.5, f: [210, r.in(1000, 1300)], q: 0.8, sharp: 2, low: 0.5, edge: 0.4 }), 0, 1], [roar(0.5, r, t => Math.max(0, Math.sin((Math.PI * t) / 0.5)) ** 2, { f: 700, rate: 28 }), 0, 0.4], [bits(0.5, r, 'plate', [900, 2600], 5, 0.4, { each: 0.1 }), 0.05, 0.12]) },
    // he does not know what he is for
    castingIdle: { n: 5, lufs: -23, make: r => { const a = r.in(92, 124), s = r.in(1.3, 2.1); return chokes(s + 0.2, r, { f0: bend([0, a], [s * 0.3, a * r.in(1.1, 1.35)], [s, a * 0.8]), form: t => vow(r.of(['mm', 'oo']), 'oh', 0.5 - 0.5 * Math.cos((6.283 * t) / s)), env: line([0, 0], [s * 0.3, 1], [s * 0.7, 0.7], [s, 0]), wet: 0.5, gurgle: 0.5, breath: 0.2 }); } },
    // he goes on his hands
    castingHand: { n: 9, lufs: -23, make: (r, i) => { const w = i % 4, d = mix(0.85, [thump(0.25, r.in(140, 200), [78, 104, 70, 84][w], [0.09, 0.05, 0.12, 0.07][w]), 0, [1, 0.6, 1.2, 0.9][w]], [clay(r, r.in(400, 620) * [1, 1.5, 0.8, 1][w], 0.2), 0, [0.5, 0.8, 0.4, 0.4][w]], [bronze(r, r.log(360, 680), [0.4, 0.2, 0.6, 0.3][w], 0.05), 0, [0.35, 0.25, 0.5, 0.2][w]], [burst(0.1, r, [900, 1700, 600, 1100][w], 0.7, 0.04, 0.002), 0, 0.7], [hiss(0.7, r, t => Math.min(1, t / 0.02) * Math.exp(-t * [7, 16, 5, 9][w])), 0.01, [0.8, 0.4, 1, 0.6][w]]); if (w === 1) for (const t of [0.028, 0.05]) add(d, clay(r, r.in(700, 1000), 0.12), t * r.wob(0.2), 0.5); if (w === 2) add(d, bronze(r, r.in(280, 380), 0.4, 0.12), r.in(0.1, 0.16), 0.45); if (w === 3) add(d, ring(gain(slip(0.4, r, { rate: bend([0, 420], [0.26, 160]), to: 0.27, loose: 0.5, soft: 4, amp: line([0, 0.3], [0.1, 1], [0.27, 0]) }), 0.3), modes('pot', r.in(480, 700), r, { ring: 0.4, tilt: 0.3 })), 0.03, 0.6); return d; } },
    castingFall: { n: 3, lufs: -14, make: r => sat(mix(1.2, [thump(0.5, 134, 50, 0.24), 0, 1.6], [bronze(r, r.in(230, 270), 1, 0.16), 0, 0.8], [burst(0.2, r, 700, 0.6, 0.09, 0.002), 0, 1], [strike('pot', r.in(240, 290), r, { sec: 0.6, ring: 0.8, ms: 1.2 }), 0, 0.5], [bits(1, r, 'plate', [500, 1900], 8, 0.6, { bounce: 0.6 }), 0.05, 0.3], [hiss(1, r, t => Math.exp(-t * 4)), 0.02, 0.4]), 1.3) },
    // it gets into his joints, and then it has him
    castingSet: { n: 2, lufs: -14, make: r => { const d = make(3), T = 1.15; for (let t = 0, g = 0.028; t < T; t += g * r.wob(0.35), g *= 1.075) add(d, mix(0.3, [bronze(r, r.log(640, 1500), 0.3, 0.05), 0, 1], [strike('plate', r.in(900, 1900), r, { sec: 0.2, ring: 0.2, ms: 0.25 }), 0, 0.5]), t, r.in(0.25, 0.8)); return near(mix(3, [d, 0, 0.8], [chokes(1, r, { f0: bend([0, 118], [0.9, 62]), form: VOW.oo, env: line([0, 0.9], [0.4, 0.6], [0.95, 0]), wet: 0.8 }), 0, 0.5], [ring(gain(slip(1.2, r, { rate: bend([0, 130], [1.1, 16]), to: 1.15, loose: 0.25, soft: 9, amp: line([0, 0.4], [1.1, 1]) }), 0.24), modes('bell', 330, r, { ring: 0.06, tilt: 0.2 })), 0, 0.8], [strike('bell', 330 * r.wob(0.01), r, { sec: 1.8, ring: 0.45, ms: 1.4, tilt: 0.4 }), T + 0.02, 0.9]), r, 0.25, 1.4); } },
    // hot: he goes everywhere
    castingBurst: { n: 3, lufs: -10, make: r => sat(mix(2, [thump(0.7, 136, 42, 0.36), 0, 1.8], [burst(0.3, r, bend([0, 1600], [0.2, 280]), 0.6, 0.18, 0.001), 0, 1.6], [metal(1.3, r, { n: 170, f: [90, 900], lean: 1.7, env: line([0, 1], [0.3, 0.8], [1.2, 0]) }), 0.01, 1.5], [roar(1.6, r, t => Math.min(1, t / 0.02) * Math.exp(-t * 3), { f: 620, rate: 22 }), 0, 1], [bits(1.7, r, 'plate', [380, 1700], 14, 1, { bounce: 0.5 }), 0.1, 0.35], [hiss(1.9, r, line([0, 0], [0.06, 1], [1.85, 0])), 0, 0.6]), 1.4) },
    // cold: he was a bell after all, and somebody has dropped it
    castingShatter: { n: 3, lufs: -10, make: r => sat(near(mix(2.6, [strike('bell', r.in(262, 300), r, { sec: 1.8, ring: 0.2, ms: 0.6, tilt: 0.25 }), 0, 1], [strike('plate', r.in(330, 420), r, { sec: 1, ring: 0.8, ms: 0.4 }), 0, 0.8], [burst(0.1, r, 4200, 0.6, 0.04, 0.0003), 0, 1.2], [thump(0.5, 142, 54, 0.26), 0, 1.4], [bits(2.4, r, 'bell', [300, 1500], 16, 1.5, { bounce: 0.55, each: 0.35, ring: 0.09, from: 0.05 }), 0.02, 0.8], [bits(2.4, r, 'plate', [700, 3400], 26, 1.6, { bounce: 0.4, from: 0.02 }), 0.02, 0.5]), r, 0.2, 1.5), 1.3) },
    castingBit: { n: 7, lufs: -20, make: r => { const f = r.log(330, 900), s = mix(0.5, [bronze(r, f, 0.5, r.in(0.06, 0.12)), 0, 1], [strike('plate', f * 2.3, r, { sec: 0.3, ring: 0.25, ms: 0.3 }), 0, 0.5]), d = make(0.9); let t = 0, g = 1, b = r.in(0.07, 0.13); for (let i = r.int(2, 4); i--; g *= 0.5, t += b, b *= 0.62) add(d, s, t, g); return add(d, thump(0.2, 170, 90, 0.07), 0, 0.7); } },
    // ───── the clay he came in
    castingClod: { n: 6, lufs: -22, make: r => mix(0.5, [clay(r, r.in(230, 360)), 0, 1], [thump(0.25, r.in(130, 160), 66, 0.1), 0, 1.1], [bits(0.45, r, 'stone', [700, 3000], r.int(6, 12), 0.32, { each: 0.04 }), 0.01, 0.6]) },
    // somebody would like to be let out
    castingKnock: { n: 4, lufs: -14, make: r => near(mix(0.7, [thump(0.35, r.in(150, 180), 70, 0.17), 0, 1.7], [strike('pot', r.in(170, 215), r, { sec: 0.5, ring: 0.45, ms: 2.4, tilt: 0.9 }), 0, 1], [clay(r, 260), 0, 0.7], [strike('beam', r.in(520, 620), r, { sec: 0.3, ring: 0.12, ms: 0.7 }), 0.006, 0.25], [bits(0.6, r, 'stone', [900, 3400], 9, 0.4), 0.03, 0.35]), r, 0.25, 1.1) },
    castingSplit: { n: 3, lufs: -11, make: r => sat(near(mix(2.2, [burst(0.08, r, 2600, 0.6, 0.035, 0.0003), 0, 1.2], [clay(r, 200, 0.5), 0, 1.4], [bp(slip(0.5, r, { rate: bend([0, 420], [0.34, 60]), to: 0.36, loose: 0.7, amp: line([0, 1], [0.34, 0.2]) }), 900, 0.6), 0, 1.4], ...[0.03, 0.1, 0.17].map(t => [strike('beam', r.in(300, 420), r, { sec: 0.6, ring: 0.3, ms: 0.4 }), t * r.wob(0.3), 0.45]), [thump(0.5, 130, 48, 0.26), 0.02, 1.4], [bits(1.7, r, 'stone', [320, 2600], 40, 1.1, { bounce: 0.25, ring: 0.8 }), 0.05, 0.9], [hiss(2, r, line([0, 0], [0.05, 1], [0.7, 0.4], [1.95, 0]), 3200), 0.02, 0.9]), r, 0.2, 1.4), 1.3) },
  },
};

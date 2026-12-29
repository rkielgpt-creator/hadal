// What stands about and can be broken (src/game/breaks.js): each thing as it gives way, its pieces as they land, and what was alive in it.
import * as D from '../dsp.mjs';
const { make, mix, add, gain, noise, bp, hp, lp, whoosh, burst, thump, strike, modes, ring, tap, litter, bubbles, splash, fire, slip, line, bend, near, sat, wander } = D;

// one small hard thing let fall: it strikes, and strikes again, each time sooner and softer, and never twice on the same side
const drop = (sec, r, hit, o = {}) => {
  const d = make(sec);
  let t = 0, g = 1, b = r.in(...(o.first || [0.07, 0.13]));
  for (let i = 0; i < (o.n || 4) && t < sec; i++, t += b, b *= r.in(0.55, 0.72), g *= r.in(0.35, 0.55)) add(d, hit(i), t, g);
  return d;
};
// fibres that part one after the other: the crack runs, and slows down
const split = (sec, r, { f, from, to, len, q = 0.8 }) => bp(slip(sec, r, { rate: bend([0, from], [len, to]), to: len, loose: 0.55 }), f, q);
// green twigs: each a snap with a little wood behind it
const twigs = (sec, r, n, to, f = [420, 1500]) => {
  const d = make(sec);
  for (let i = 0; i < n; i++) {
    const t = to * Math.pow(r(), 1.7), g = r.in(0.3, 1) * (1 - (0.6 * t) / to);
    add(d, strike('wood', r.log(...f), r, { sec: 0.14, ring: 0.7, ms: 0.25, rough: 0.6 }), t, g);
    add(d, burst(0.04, r, r.in(2600, 5200), 0.8, 0.014, 0.0003), t, g * 0.6);
  }
  return d;
};

export default {
  core: {
    // ───── as the pieces land
    clinkIron: { n: 4, lufs: -23, make: r => { const f = r.in(420, 900); return mix(0.75, [drop(0.75, r, i => strike('beam', f * r.wob(0.05), r, { sec: 0.4, ring: 0.17, ms: 0.35 }), { n: 6, first: [0.09, 0.15] }), 0, 1], [strike('plate', f * 0.62, r, { sec: 0.4, ring: 0.45, ms: 0.6 }), 0, 0.5], [thump(0.15, 220, 130, 0.06), 0, 0.7]); } },
    thudWax: { n: 3, lufs: -25, make: r => mix(0.24, [thump(0.2, r.in(230, 290), 140, 0.075), 0, 1.3], [burst(0.1, r, r.in(620, 900), 0.8, 0.035, 0.001), 0, 0.7], [drop(0.24, r, () => strike('wood', r.in(380, 520), r, { sec: 0.1, ring: 0.35, ms: 1 }), { n: 3, first: [0.05, 0.08] }), 0, 0.45]) },
    thudBone: { n: 4, lufs: -23, make: r => { const f = r.in(560, 1050); return mix(0.42, [drop(0.42, r, () => strike('wood', f * r.wob(0.1), r, { sec: 0.18, ring: 0.65, ms: 0.35 }), { n: 5 }), 0, 1.1], [thump(0.12, 280, 170, 0.05), 0, 0.6]); } },
    thudClay: { n: 4, lufs: -23, make: r => { const f = r.in(520, 1200); return mix(0.5, [drop(0.5, r, () => strike('pot', f * r.wob(0.08), r, { sec: 0.26, ring: 0.6, ms: 0.35 }), { n: 5 }), 0, 1], [strike('stone', f * 0.8, r, { sec: 0.1, ms: 0.4 }), 0, 0.6], [thump(0.12, 260, 160, 0.05), 0, 0.5]); } },
    // ───── wicker
    breakCreel: { n: 3, lufs: -14, make: r => sat(mix(0.95, [twigs(0.9, r, 15, 0.34), 0, 1], [strike('wood', r.in(230, 330), r, { sec: 0.4, ring: 1.2, ms: 0.6 }), 0, 0.9], [split(0.5, r, { f: 1500, from: 480, to: 60, len: 0.3 }), 0.01, 0.8], [gain(bp(noise(0.8, r), 2600, 0.6), line([0, 0], [0.02, 1], [0.16, 0.35], [0.7, 0])), 0, 0.35], [thump(0.3, 200, 110, 0.12), 0, 0.9], [litter(0.95, r, { kind: 'wood', f: [700, 2600], n: 14, from: 0.16, to: 0.85, bounce: 0.5 }), 0, 0.4]), 1.3) },
    // ───── what was alive in it
    slapFish: { n: 5, lufs: -22, make: r => mix(0.26, [burst(0.12, r, bend([0, 1700 * r.wob(0.25)], [0.05, 600]), 0.8, 0.045, 0.0005), 0, 1.6], [thump(0.12, 300 * r.wob(0.1), 165, 0.06), 0, 1], [bubbles(0.22, r, { n: 5, f: [900, 3200], from: 0.01, to: 0.16 }), 0, 0.35]) },
    crabStep: { n: 4, lufs: -31, make: r => litter(0.17, r, { kind: 'shell', f: [2200, 5200], n: 7, to: 0.13, lean: 1, each: 0.03 }) },
    // ───── what it does to whoever it bursts on (src/game/soak.js, stuck.js, cling.js)
    // cloth, rope and fat, all of it alight, and it is running about
    bodyBurns: { lufs: -22, loop: 5, make: r => { const n = 6.6, g = wander(r, 5), h = wander(r, 9), k = wander(r, 2.3), up = t => Math.max(0, h(t)); return mix(n, [fire(n, r, { f: 620, snap: 22, crack: 0.9 }), 0, 0.8], [gain(bp(noise(n, r, 'brown'), t => 260 + 90 * g(t), 0.6), t => 0.7 + 0.5 * g(t) + 0.25 * h(t)), 0, 1], [gain(bp(noise(n, r, 'pink'), t => 620 + 240 * h(t), 0.8), t => 0.45 + 0.6 * up(t)), 0, 2.4], [gain(bp(noise(n, r), t => 3400 + 900 * k(t), 0.6), t => 0.2 + 0.5 * Math.max(0, k(t)) ** 2), 0, 0.45]); } },
    // a sliver of clay or a stave goes in
    shardIn: { n: 4, lufs: -18, make: r => near(mix(0.36, [thump(0.18, r.in(190, 250), 90, 0.09), 0, 1.1], [burst(0.12, r, bend([0, 1500 * r.wob(0.2)], [0.06, 420]), 0.8, 0.045, 0.0006), 0, 1.3], [strike('pot', r.in(900, 1500), r, { sec: 0.12, ring: 0.3, ms: 0.25 }), 0, 0.35], [split(0.16, r, { f: 1300, from: 420, to: 90, len: 0.1 }), 0.012, 0.8], [bubbles(0.3, r, { n: 5, f: [420, 1500], from: 0.04, to: 0.22 }), 0, 0.3]), r, 0.12, 0.6) },
    // two claws shut: horn on horn, and something between them
    crabNip: { n: 5, lufs: -21, make: r => mix(0.24, ...[0, r.in(0.05, 0.09)].map((t, i) => [mix(0.16, [strike('shell', r.in(1500, 2300), r, { sec: 0.12, ring: 0.5, ms: 0.18 }), 0, 1], [strike('wood', r.in(700, 980), r, { sec: 0.1, ring: 0.4, ms: 0.25 }), 0, 0.8], [burst(0.05, r, 3600, 0.7, 0.012, 0.0002), 0, 0.8]), t, i ? 0.55 : 1]), [burst(0.09, r, bend([0, 1200], [0.05, 500]), 0.9, 0.035, 0.001), 0.006, 0.7]) },
    // many small teeth, and it worries at it
    eelBite: { n: 5, lufs: -20, make: r => mix(0.4, [burst(0.1, r, bend([0, 2100 * r.wob(0.2)], [0.05, 640]), 0.8, 0.035, 0.0006), 0, 1.4], [thump(0.14, 270 * r.wob(0.1), 130, 0.06), 0, 1], [split(0.2, r, { f: 2300, from: 520, to: 140, len: 0.13 }), 0.01, 0.6], [burst(0.09, r, bend([0, 1300], [0.05, 460]), 0.9, 0.04, 0.001), r.in(0.09, 0.14), 0.9], [bubbles(0.34, r, { n: 7, f: [600, 2400], from: 0.02, to: 0.28 }), 0, 0.4]) },
    // ───── what stands about, thrown at him (src/foes/hurl.js, src/game/hurled.js)
    // heavy, and off the place where it has stood for years: it grates on the stone, sticks once more, and is up
    heave: { n: 3, lufs: -19, make: r => { const T = r.in(0.25, 0.33); return near(mix(0.75, [bp(slip(0.6, r, { rate: bend([0, 80], [T * 0.6, 210], [T, 70]), amp: line([0, 0.25], [T * 0.6, 1], [T, 0.3]), to: T, loose: 0.7, soft: 9 }), 820 * r.wob(0.1), 0.8), 0, 6], [gain(bp(noise(0.6, r), 2100 * r.wob(0.15), 0.7), line([0, 0], [T * 0.55, 1], [T * 0.75, 0.35], [T, 0.8], [T + 0.03, 0])), 0, 1.3], [thump(0.35, 180, 78, 0.18), T, 0.95], [burst(0.12, r, 520, 0.8, 0.07, 0.002), T, 0.8], [whoosh(0.4, r, { at: 0.4, f: [130, 420], q: 0.8, sharp: 1.6, low: 1, edge: 0.15 }), T - 0.02, 0.6]), r, 0.2); } },
    // and away with it: the whole of a body goes into that, and the air gives way to something as large as a man's chest
    heaveLoose: { n: 3, lufs: -15, make: r => sat(mix(0.8, [whoosh(0.66, r, { at: 0.36, f: [140, r.in(860, 1080)], q: 0.75, sharp: 1.7, low: 1.2, edge: 0.34 }), 0, 1.4], [thump(0.4, 118, 56, 0.24, 0.05), 0.13, 1], [bp(slip(0.3, r, { rate: bend([0, 60], [0.2, 130]), to: 0.2, loose: 0.8, amp: 0.8 }), 640, 0.8), 0.02, 0.35]), 1.3) },
    // it comes: the air beats on it as it turns over and over, and blows across its mouth. Loudest at the end, when it is here
    tumbles: { n: 4, lufs: -16, make: r => { const n = 0.72, w = r.in(5.2, 7), f = r.in(126, 176), up = line([0, 0], [0.08, 0.16], [0.36, 0.45], [0.58, 1], [0.7, 0]), beat = k => t => up(t) * (0.3 + 0.7 * Math.abs(Math.sin(Math.PI * w * t + k)) ** 1.6); return mix(n, [gain(bp(noise(n, r), t => 240 + 900 * (t / n) ** 1.6, 0.75), beat(0)), 0, 1.5], [gain(hp(lp(noise(n, r, 'brown'), 320), 85), beat(0.3)), 0, 1.5], [gain(bp(noise(n, r), t => f * (1 + 0.16 * t), 26), beat(0.9)), 0, 3.4], [gain(bp(noise(n, r), t => f * 2.02 * (1 + 0.16 * t), 22), beat(0.9)), 0, 2.4]); } },
    // a sole against the belly of it, with all his weight behind
    bootWare: { n: 4, lufs: -13, make: r => sat(mix(0.62, [thump(0.45, r.in(165, 190), 60, 0.24), 0, 2], [burst(0.16, r, bend([0, 1250 * r.wob(0.15)], [0.07, 340]), 0.8, 0.08, 0.0006), 0, 1.7], [strike('wood', r.in(140, 185), r, { sec: 0.35, ring: 0.8, ms: 1.8, rough: 0.5 }), 0, 0.9], [burst(0.05, r, 2900, 0.8, 0.016, 0.0003), 0, 0.6], [gain(bp(noise(0.3, r), 1700, 0.7), line([0, 0], [0.03, 1], [0.16, 0])), 0.02, 0.35], [whoosh(0.5, r, { at: 0.3, f: [130, 560], q: 0.8, sharp: 1.6, low: 1.2, edge: 0.2 }), 0.05, 0.7]), 1.4) },
    // his heavy blade meets it in the air, and it does not break: iron, a full belly that booms once, and it is on its way back
    batted: { n: 3, lufs: -11, make: r => sat(near(mix(1.2, [strike('beam', r.in(196, 236), r, { sec: 0.9, ring: 0.42, ms: 0.5 }), 0, 1.1], [strike('pot', r.in(112, 138), r, { sec: 0.8, ring: 2.4, ms: 1.3, tilt: 0.95 }), 0, 1.7], [thump(0.4, 190, 66, 0.26), 0, 1.9], [burst(0.09, r, bend([0, 3200], [0.05, 1100]), 0.8, 0.045, 0.0004), 0, 1.3], [whoosh(0.7, r, { at: 0.24, f: [150, 1250], q: 0.75, sharp: 1.7, low: 1.1, edge: 0.35 }), 0.05, 1]), r, 0.28, 1.2), 1.5) },
  },
  amb_shoal: {
    breakBones: { n: 3, lufs: -15, make: r => sat(mix(1.05, [strike('wood', r.in(420, 640), r, { sec: 0.3, ring: 0.9, ms: 0.3 }), 0, 1.2], [thump(0.3, 240, 120, 0.12), 0, 1.1], [litter(1, r, { kind: 'wood', f: [560, 1900], n: 26, to: 0.9, each: 0.1, ring: 0.6, bounce: 0.6 }), 0, 0.7], [litter(0.4, r, { kind: 'shell', f: [900, 3600], n: 12, to: 0.16 }), 0.004, 0.5]), 1.3) },
    // a jar as high as a knee, and full
    breakJug: { n: 3, lufs: -13, make: r => sat(mix(1.25, [strike('pot', r.in(190, 270), r, { sec: 0.6, ring: 1.1, ms: 0.6 }), 0, 1.2], [thump(0.35, 200, 95, 0.16), 0, 1.4], [litter(0.5, r, { kind: 'pot', f: [420, 1900], n: 16, to: 0.18, ring: 0.7 }), 0.004, 0.75], [litter(1.2, r, { kind: 'pot', f: [800, 3000], n: 20, from: 0.12, to: 1.1, bounce: 0.6, ring: 0.5 }), 0, 0.34], [splash(1, r, 1.6), 0.03, 0.6], [bubbles(1.2, r, { n: 22, f: [170, 700], from: 0.1, to: 1, lean: 1.4 }), 0, 0.4]), 1.3) },
  },
  amb_parish: {
    // oak as thick as a hand: the crack runs along it before it goes
    breakPew: { n: 3, lufs: -12, make: r => sat(near(mix(1.35, [strike('wood', r.in(82, 112), r, { sec: 0.7, ring: 2.4, ms: 1 }), 0, 1.6], [ring(gain(split(0.6, r, { f: 1100, from: 620, to: 45, len: 0.42 }), 0.5), modes('wood', r.in(210, 290), r, { ring: 1.6, tilt: 0.3 })), 0, 0.9], [thump(0.5, 165, 66, 0.24), 0, 1.8], [burst(0.07, r, 3400, 0.6, 0.026, 0.0003), 0, 0.9], [litter(1.3, r, { kind: 'wood', f: [230, 1300], n: 20, from: 0.14, to: 1.15, bounce: 0.6 }), 0, 0.6]), r, 0.16), 1.4) },
  },
  amb_kelp: {
    // hide drawn tight over withies: a drum, and then not a drum
    breakHide: { n: 3, lufs: -13, make: r => sat(mix(1.1, [thump(0.6, 175, r.in(82, 98), 0.34, 0.02), 0, 1.9], [burst(0.3, r, 520, 0.8, 0.16, 0.002), 0, 1.1], [split(0.6, r, { f: 1900, from: 1100, to: 140, len: 0.34 }), 0.012, 1.1], [twigs(0.8, r, 11, 0.42, [300, 1100]), 0.01, 0.75], [litter(1, r, { kind: 'wood', f: [420, 1700], n: 10, from: 0.2, to: 0.9, bounce: 0.5 }), 0, 0.35]), 1.35) },
  },
  amb_vents: {
    // baked clay a hand thick, with iron bands round it
    breakMould: { n: 3, lufs: -11, make: r => sat(near(mix(1.7, [strike('stone', r.in(120, 170), r, { sec: 0.4, ring: 2, ms: 1 }), 0, 1.5], [strike('pot', r.in(150, 200), r, { sec: 0.7, ring: 0.8, ms: 0.9 }), 0, 0.9], [thump(0.6, 140, 52, 0.32), 0, 2], [strike('beam', r.in(210, 260), r, { sec: 1, ring: 0.22, ms: 0.5 }), 0.01, 0.4], [litter(1.65, r, { kind: 'stone', f: [240, 1500], n: 34, from: 0.05, to: 1.45, bounce: 0.45 }), 0, 0.75], [gain(lp(noise(1.6, r), 900), t => Math.min(1, t * 9) * Math.exp(-t * 3.4)), 0, 0.5]), r, 0.2), 1.35) },
    // the first note it ever gave
    bornBell: { n: 3, lufs: -13, make: r => near(mix(5.4, [strike('bell', 311 * r.wob(0.004), r, { sec: 5.3, ring: 1.05, ms: 0.9, tilt: 0.3 }), 0, 1.1], [strike('bell', 311 * 2.51, r, { sec: 2.6, ring: 0.45, ms: 0.35, tilt: 0.4 }), 0, 0.45], [burst(0.05, r, 3100, 0.6, 0.025, 0.0003), 0, 0.6], [thump(0.3, 190, 90, 0.14), 0, 0.8]), r, 0.3) },
    // and the last: two edges that buzz against each other, and no note left to speak of
    crackedBell: { n: 2, lufs: -12, make: r => near(mix(3.2, [ring(gain(add(tap(3.1, 0.9, r, 0.5), gain(noise(3.1, r), t => 0.012 * Math.exp(-t * 5))), 1), modes('bell', 286, r, { ring: 0.26, tilt: 0.35 })), 0, 1.1], [strike('plate', 205, r, { sec: 1.6, ring: 1.3, ms: 0.8 }), 0, 0.9], [gain(slip(1.5, r, { rate: bend([0, 180], [1.2, 40]), loose: 0.5, soft: 3 }), t => 0.5 * Math.exp(-t * 3.6)), 0.01, 0.8], [burst(0.08, r, 4200, 0.5, 0.03, 0.0003), 0, 1.2], [thump(0.4, 180, 74, 0.2), 0, 1.4], [litter(3, r, { kind: 'plate', f: [260, 900], n: 12, from: 0.35, to: 1.6, bounce: 0.6, each: 0.5, ring: 0.7 }), 0, 0.5]), r, 0.25) },
    // a basket of coals on three legs
    breakLamp: { n: 3, lufs: -14, make: r => { const f = r.in(250, 330); return sat(mix(1.5, [drop(1.4, r, i => strike('beam', f * r.wob(0.04), r, { sec: 0.9, ring: 0.32, ms: 0.6 }), { n: 6, first: [0.16, 0.24] }), 0, 0.9], [strike('plate', f * 1.4, r, { sec: 0.8, ring: 0.7, ms: 0.5 }), 0, 0.6], [thump(0.3, 180, 80, 0.14), 0, 1.1], [litter(1.3, r, { kind: 'stone', f: [900, 3400], n: 22, from: 0.1, to: 1.1, bounce: 0.6 }), 0, 0.4], [gain(fire(1.4, r, { f: 900, snap: 44 }), line([0, 0], [0.06, 1], [0.4, 0.5], [1.35, 0])), 0.08, 1.3]), 1.3); } },
    // a crucible: thin, dry, and what is in it is heavy
    breakCrucible: { n: 3, lufs: -13, make: r => sat(mix(1.5, [strike('pot', r.in(300, 440), r, { sec: 0.6, ring: 0.9, ms: 0.45 }), 0, 1.1], [thump(0.3, 220, 100, 0.13), 0, 1.2], [litter(0.9, r, { kind: 'pot', f: [700, 3200], n: 24, to: 0.8, bounce: 0.5, ring: 0.5 }), 0.004, 0.55]), 1.3) },
  },
};

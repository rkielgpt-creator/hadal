// Feet. An iron-shod boot comes down in two parts, heel and ball, on whatever is there.
import * as D from '../dsp.mjs';
const { mix, burst, thump, strike, litter, bubbles, make, add, noise, bp, gain, line, slip } = D;
const two = (sec, r, f) => {
  const d = make(sec);
  add(d, f(1), 0, 1);
  add(d, f(0.8), r.in(0.05, 0.085), r.in(0.4, 0.75));
  return d;
};
export default {
  core: {
    stepStone: { n: 6, from: 5, lufs: -27, make: r => two(0.36, r, k => mix(0.26, [thump(0.2, 215 * r.wob(0.12), 118, 0.08), 0, 1.6], [strike('stone', r.in(330, 560), r, { sec: 0.2, ms: 0.7 }), 0, 0.8], [strike('beam', r.in(1500, 2600), r, { sec: 0.12, ring: 0.03 }), 0, 0.1 * k], [litter(0.24, r, { kind: 'stone', f: [1600, 6000], n: 9, to: 0.16, each: 0.04 }), 0.004, 0.3])) },
    stepSilt: { n: 5, from: 5, lufs: -28, make: r => two(0.42, r, () => mix(0.3, [thump(0.2, 170, 95, 0.08), 0, 0.5], [burst(0.28, r, r.in(700, 1300), 0.45, 0.15, 0.014), 0, 1.9], [litter(0.28, r, { kind: 'stone', f: [2200, 7600], n: 40, to: 0.2, each: 0.02 }), 0, 0.35])) },
    stepWet: { n: 6, from: 5, lufs: -26, make: r => mix(0.55, [thump(0.2, 200, 112, 0.09), 0, 1.1], [burst(0.35, r, D.bend([0, 2100], [0.2, 800]), 0.6, 0.2, 0.004), 0, 1.1], [bubbles(0.5, r, { n: 24, f: [380, 2600], to: 0.4, lean: 1.8 }), 0.01, 0.7], [burst(0.2, r, 1300, 0.7, 0.12, 0.03), r.in(0.13, 0.2), 0.5]) },
    stepWood: { n: 5, from: 5, lufs: -26, make: r => two(0.42, r, () => mix(0.34, [strike('wood', r.in(105, 175), r, { sec: 0.3, ring: 1.6, ms: 1.6 }), 0, 1.3], [thump(0.2, 160, 88, 0.09), 0, 1], [strike('wood', r.in(420, 700), r, { sec: 0.15, ms: 0.6 }), 0, 0.35], [gain(bp(slip(0.3, r, { rate: r.in(60, 130), from: 0.03, to: r.in(0.08, 0.2), loose: 0.4 }), r.in(600, 1100), 4), 1), 0, r() < 0.4 ? 0.5 : 0])) },
    stepMoss: { n: 5, from: 5, lufs: -28, make: r => two(0.44, r, () => mix(0.32, [thump(0.2, 160, 92, 0.09), 0, 0.6], [burst(0.3, r, r.in(480, 850), 0.5, 0.16, 0.012), 0, 1.9], [bubbles(0.3, r, { n: 10, f: [500, 1900], to: 0.24 }), 0.02, 0.4], [burst(0.2, r, 2800, 0.6, 0.1, 0.02), 0.01, 0.25])) },
    // rope and wet timber of the drowned street
    stepRope: { n: 4, lufs: -28, make: r => mix(0.36, [thump(0.2, 160, 92, 0.09), 0, 0.7], [bp(slip(0.3, r, { rate: r.in(140, 240), to: 0.16, loose: 0.5 }), 900, 1.2), 0.01, 0.9], [burst(0.25, r, 1500, 0.6, 0.1, 0.01), 0, 0.7]) },
  },
};

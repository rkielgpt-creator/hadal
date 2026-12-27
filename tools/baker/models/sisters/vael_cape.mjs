// The storm cape, with the mark of the back light painted on it: red lead, point down, a white bar across. In line with her sister's it makes one mark
import { cape } from '../../drape.mjs';
import { BRASS, CHALK, CHEST, LEAD, V, behindChain, clamp, hangs, lerp, noise, smooth } from './_rig.mjs';
import { OILCLOTH, coat, flesh } from './vael_body.mjs';
import { BEHIND } from './vael_chains.mjs';
const { abs, max, min } = Math;

export const mantle = (b, c) => cape({
  body: b, over: [c], neck: [0, 1.665, -0.02], long: 0.56, round: 250, open: 46, collar: 0.088, clasp: 0.04, cloth: 'oilskin', stuff: { bend: 0.03 }, torn: { long: 0.17, wide: 0.1, gap: 0.016, holes: 0, seed: 6 }, seed: 3, log: false,
});
// the mark, on her back: down to a point at the small of it
const mark = k => {
  if (k.inside || k.p[2] > 0.0) return { a: 0 };
  const [x, y] = k.p, w = 0.2 * clamp((y - 1.2) / 0.36), d = min(w - abs(x), 1.565 - y, y - 1.2), n = noise(x * 34, y * 34, 5, 3) * 0.6 + noise(x * 90, y * 90, 2, 4) * 0.4, bar = smooth(0.026, 0.022, abs(y - 1.46)), gone = smooth(0.06, 0.32, n + 0.3 * noise(x * 11, y * 11, 8, 6) - 0.1);
  return { a: smooth(0.001, 0.005, d + n * 0.004) * (1 - gone * 0.85), c: [0, 1, 2].map(i => lerp(LEAD[i], CHALK[i], bar) * (1 + 0.2 * n)), rough: 0.62, h: 0.0004 };
};
export default () => {
  const b = flesh(), c = coat(b), g = mantle(b, c);
  return g.mesh({
    tris: 2900, tris2: 560, edge: 0.09, bones: hangs(g, behindChain(BEHIND), { belt: 1.5, over: 0.16, root: CHEST, only: () => true, behind: true }), ...OILCLOTH, hem: 0.02, stitch: { c: [0.55, 0.44, 0.26] }, wear: 0.8, damp: 0.6, salt: { c: CHALK, at: [0.04, 0.1], amount: 0.5 }, dirt: false, art: [mark], fray: false,
    lining: { c: [0.1, 0.1, 0.105], rough: 0.95, lay: 5 },
  });
};

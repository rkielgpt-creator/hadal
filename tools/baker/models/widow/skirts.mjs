// Her overskirt: two breadths of black silk drawn back from the apron like curtains. They were cut to be looked at from in front, and behind they do not meet
import { D, Group, N, SKIRTS, V, abs, at, bell, chainOf, clamp, cos, lerp, max, noise, sin, smooth } from './_rig.mjs';
import { join } from '../../mesh.mjs';
import { hang, strands } from '../../drape.mjs';
import { HIDE, crape, lower, upper } from './_maw.mjs';
import { hull } from './trunk.mjs';
import { blackLace } from './apron.mjs';

const G = +process.env.FAST ? 0.022 : 0.0145, LONG = 1.06, TOP = 0.36, HEM = 1.5;
const line = v => lerp(0.968, 0.045, v), from = v => lerp(20, 38, smooth(0, 0.4, v)) * D, to = v => lerp(158, 121, smooth(0.08, 0.62, v)) * D;
const body = () => new Group([...hull(HIDE()), upper(HIDE(), 1, { bone: N.up }), lower(HIDE(), 1, { bone: N.low })], { k: 0.01 });
// torn as cloth tears that is trodden on: from the hem, in long tongues
const TEARS = { 1: [[0.16, 0.34, 0.05], [0.41, 0.2, 0.03], [0.7, 0.46, 0.07], [0.9, 0.26, 0.05]], [-1]: [[0.12, 0.22, 0.04], [0.33, 0.42, 0.06], [0.58, 0.24, 0.035], [0.83, 0.38, 0.06]] };
export const breadth = s => hang({
  name: 'skirt', body: body(), cloth: 'silk', stuff: { bend: 0.019, thick: 0.0018, cling: 1.2, rub: 0.5, set: 0.25 }, fine: G, seed: s > 0 ? 5 : 8, log: false, grow: 0.01, floor: 0.004, steps: [500, 800, 2600],
  pieces: [{
    name: 'skirt', nu: Math.round((HEM * 0.8) / G / 4), nv: Math.round(LONG / G / 4), hem: 1, out: 1,
    flat: (u, v) => [(u - 0.5) * lerp(TOP, HEM, v ** 0.75), v * LONG],
    at: (u, v) => { const w = s > 0 ? u : 1 - u, a = lerp(from(v), to(v), w); return bell(s * a, line(v), 0.018 + 0.035 * v + (0.004 + 0.03 * v) * cos(w * 57 + s)); },
    pin: (u, v) => (v < 1e-6 ? true : null),
    gone: (u, v, x, t) => {
      const w = s > 0 ? u : 1 - u, wide = lerp(TOP, HEM, v ** 0.75), n = 0.009 * noise(x * 28, t * 28, 2, s + 4) + 0.004 * noise(x * 90, t * 90, 3, s + 4), up = LONG - t;
      let g = 0.004 + n + 0.016 * noise(x * 8, 1, 4, 6) - up;
      for (const [p, h, r] of TEARS[s]) if (up < h) g = max(g, r * (1 - up / h) ** 0.75 + n - abs((w - p) * wide - 0.03 * sin(up * 11 + p * 9)));
      for (const [p, h, r] of [[0.28, 0.5, 0.02], [0.52, 0.62, 0.014], [0.78, 0.6, 0.024]]) g = max(g, r - Math.hypot((w - p) * wide, up - h) + n);
      return g;
    },
  }],
});
const chains = SKIRTS.map((_, k) => [0, 1, 2, 3].map(i => [N['skirt' + k + i], at('skirt' + k + i)]));
const swing = strands(chains, { root: N.body, hold: 0.1 });
export const bones = p => {
  // at the waist it is sewn on. In front it lies on the apron, and is taken up with it
  const w = smooth(0.93, 0.99, p[1]), up = smooth(108, 82, abs(Math.atan2(p[0], p[2] + 0.15)) / D), W = new Map(), add = (b, x) => x > 1e-4 && W.set(b, (W.get(b) || 0) + x);
  for (const [b, x] of w < 1 ? swing(p) : []) b === N.body ? (add(N.body, x * (1 - w) * (1 - up)), add(N.up, x * (1 - w) * up)) : add(b, x * (1 - w));
  add(N.waist, w);
  return [...W].sort((a, b) => b[1] - a[1]).slice(0, 4);
};
export default () => join(...[1, -1].map(s => breadth(s).mesh({ tris: 1500, tris2: 260, edge: 0.12, bones, ...crape, wear: 0.7, hem: 0.007, stitch: false, art: [blackLace(0.055)], lining: { c: [0.036, 0.031, 0.04], rough: 0.6, sky: 0.3 }, fray: false })));
void V; void abs; void chainOf; void clamp;

// The same man in pieces. Bronze that has gone cold too fast is as brittle as a bell: he breaks into seventeen, along no line anybody chose.
// Each piece has a number (its bone here) and belonged to one of his bones (castingBits in ../foe_casting.mjs)
import { Group, cut } from '../../sdf.mjs';
import { join, make } from '../../mesh.mjs';
import { recast } from '../../sdf.mjs';
import { J, LAY, V, abs, cells, clamp, fbm, field, hypot, lerp, max, min, noise, smooth, stain } from './_rig.mjs';
import { heat, man } from './man.mjs';

// where each has its middle, and the bone that carried it
export const BITS = [
  [0.048, 0.955, 0.03, 'head'], [-0.048, 0.95, 0.02, 'head'], [-0.06, 1.16, -0.05, 'head'], [0.0, 0.76, -0.02, 'neck'],
  [0.1, 0.56, 0.0, 'chest'], [-0.11, 0.54, 0.0, 'chest'], [0.085, 0.3, 0.0, 'spine'], [-0.075, 0.31, 0.0, 'spine'], [0.0, 0.05, 0.0, 'stump'],
  [0.262, 0.62, -0.02, 'armL'], [0.31, 0.43, -0.04, 'armL'], [0.372, 0.2, -0.03, 'forL'], [0.425, -0.05, 0.02, 'hanL'],
  [-0.262, 0.62, -0.02, 'armR'], [-0.31, 0.43, -0.04, 'armR'], [-0.372, 0.2, -0.03, 'forR'], [-0.43, -0.07, 0.02, 'hanR'],
];
export const bits = BITS.map(([x, y, z, b]) => [x, y, z, J[b]]);
// what a break looks like: coarse grains that catch the light, pinkish, with holes the size of a pea where air was caught
const BREAK = {
  c: [0.74, 0.44, 0.24], rough: 0.42, metal: 0.9, glow: 1, lay: LAY.stone, scl: 9, tone: stain(0.5, 26, 3),
  fine: (x, y, z) => {
    const [p] = cells(x * 24, y * 24, z * 24, 31);
    return 0.0024 * noise(x * 110, y * 110, z * 110, 6) + 0.0016 * noise(x * 260, y * 260, z * 260, 7) - 0.006 * smooth(0.22, 0.08, p);
  },
  look: (t, x, y, z) => {
    const [p] = cells(x * 24, y * 24, z * 24, 31), k = smooth(0.26, 0.1, p) * 0.8, n = noise(x * 90, y * 90, z * 90, 2);
    for (let i = 0; i < 3; i++) t.c[i] = lerp(t.c[i] * (0.8 + 0.5 * n), [0.09, 0.05, 0.03][i], k);
  },
};
const bend = (x, y, z) => [x + 0.022 * noise(x * 13, y * 13, z * 13, 3) + 0.008 * noise(x * 41, y * 41, z * 41, 4), y + 0.022 * noise(x * 13, y * 13, z * 13, 13) + 0.008 * noise(x * 41, y * 41, z * 41, 14), z + 0.018 * noise(x * 13, y * 13, z * 13, 23)];
// how far p is outside the share of piece i
const outside = i => {
  const s = BITS[i], O = BITS.filter(q => q !== s).map(q => ({ q, l: 2 * hypot(q[0] - s[0], q[1] - s[1], q[2] - s[2]) })), sq = (p, q) => (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2 + (p[2] - q[2]) ** 2;
  return (x, y, z) => {
    const p = bend(x, y, z), a = sq(p, s);
    let m = -9;
    for (const o of O) m = max(m, (a - sq(p, o.q)) / o.l);
    return m;
  };
};
export const fine = 0.6;
export default () => {
  const all = new Group(man().L, { k: 0.006 }), box = BITS.map(() => [[9, 9, 9], [-9, -9, -9]]), st = 0.024;
  for (let x = all.lo[0]; x < all.hi[0]; x += st)
    for (let y = all.lo[1]; y < all.hi[1]; y += st)
      for (let z = all.lo[2]; z < all.hi[2]; z += st) {
        if (all.d(x, y, z) > 0.015) continue;
        const p = bend(x, y, z);
        let b = 0, m = 9;
        BITS.forEach((s, i) => {
          const d = (p[0] - s[0]) ** 2 + (p[1] - s[1]) ** 2 + (p[2] - s[2]) ** 2;
          if (d < m) (m = d), (b = i);
        });
        [x, y, z].forEach((v, a) => ((box[b][0][a] = min(box[b][0][a], v)), (box[b][1][a] = max(box[b][1][a], v))));
      }
  return join(...BITS.map((s, i) => {
    const o = outside(i), g = new Group([recast(all, { bone: i }), cut(field([0, 0.4, 0, 2], (x, y, z) => -(o(x, y, z) + 0.0015) * 0.8, { k: 0.0025, paint: BREAK, bone: i }))], { k: 0.002 });
    g.lo = box[i][0].map(v => v - 0.03);
    g.hi = box[i][1].map(v => v + 0.03);
    return make(g, { h: 0.0082, tris: 360, tris2: 110, name: 'piece ' + i, edge: 0.07, hue: 0.05, ao: 0.4, touch: v => {
      if (v.who && v.who.paint === BREAK) v.glow = clamp(0.35 + smooth(-0.005, -0.05, all.d(...v.p)));
      else heat(v);
    } });
  }));
};

// What grows in the Shoal. Leaves are laid strip by strip instead of being carved, so that each carries its own coarse version:
// near, a frill along both edges and a float at the foot; further off a keel and no frill; far off, three bent faces.
import { Group, TAU, V, clamp, fbm, hash, lerp, noise, rope, smooth } from '../sdf.mjs';
import { join, make } from '../mesh.mjs';
import { float, leaf, stalk } from './_growth.mjs';
const { sin, cos, abs, max, min, pow, PI } = Math;
const KELP = 13, M = {};

// Giant kelp. Three stalks wind up out of one root, each leaf held up by a float, and where they come near the light they lean over into a roof
M.kelp = () => {
  const parts = [], stalks = [[0.1, 0, 9.1, 1, 32], [2.3, 0.7, 7.7, 0.92, 25], [4.3, 1.5, 5.9, 0.82, 17]];
  stalks.forEach(([a0, turn, top, k, n], q) => {
    const at = v => {
      const y = v * top, w = a0 + turn + y * 0.42, r = 0.07 + 0.24 * smooth(0, 0.3, v) + 0.06 * sin(y * 1.3 + q), over = pow(smooth(0.8, 1.06, v), 1.6);
      return [sin(w) * r + sin(a0 * 2) * over * 0.95 + 0.09 * sin(y * 0.9 + a0), y - over * 0.32, cos(w) * r + cos(a0 * 2) * over * 0.95 + 0.09 * cos(y * 0.7 + a0)];
    };
    parts.push(stalk(at, v => (0.036 - 0.017 * v) * k + 0.004, 14, (u, v) => ({ c: V.mul([0.33, 0.24, 0.095], 0.8 + 0.4 * noise(v * 30, u, q)), rough: 0.4, soft: 0.3, ao: lerp(0.7, 1, smooth(0, 0.2, v)), lay: KELP, scl: 2.4 })));
    for (let i = 0; i < n; i++) {
      const s = q * 101 + i, v = 0.09 + 0.91 * pow((i + 0.4 * hash(s, 9)) / (n - 0.6), 0.92), p = at(v), a = a0 + i * 2.55 + 0.7 * (hash(s, 7) - 0.5), young = smooth(0.74, 1, v), old = smooth(0.4, 0.12, v) * hash(s, 8);
      const len = lerp(lerp(1.05, 1.62, hash(s, 6)), 0.8, young) * k * (1 - 0.3 * old), wide = lerp(0.155, 0.09, young) * (0.82 + 0.4 * hash(s, 10)), rise = lerp(0.55, 1.0, hash(s, 11)), fall = -lerp(0.75, 1.45, hash(s, 12));
      const f = V.norm([sin(a) * cos(rise), sin(rise), cos(a) * cos(rise)]), stem = 0.05, fl = 0.13 * (0.8 + 0.4 * hash(s, 13)) * (1 - 0.35 * young);
      // gold where the light comes through, brown and bitten where it is old, paler along the frill
      const hue = hash(s, 14), base = V.lerp(V.lerp([0.36, 0.31, 0.09], [0.46, 0.34, 0.09], hue), [0.3, 0.2, 0.08], old), tip = V.lerp([0.58, 0.49, 0.13], [0.68, 0.44, 0.12], hue);
      parts.push(float(V.mad(p, f, stem * 0.3), f, stem + fl, 0.034 * (1 - 0.3 * young), V.mul(base, 1.12)));
      parts.push(leaf(V.mad(p, f, stem + fl * 0.8), a, len, wide, rise * 0.75, fall, (u, w) => {
        const e = abs(u * 2 - 1), blot = noise(w * 4 + s, u * 2, s) * 0.5 + 0.5;
        return { c: V.mul(V.lerp(V.lerp(base, tip, smooth(0.1, 0.95, w)), [0.74, 0.66, 0.3], 0.4 * e * (1 - old)), lerp(1, 0.55 + 0.7 * blot, 0.35 + 0.5 * old)), rough: 0.32, soft: lerp(0.7, 0.86, w), ao: lerp(0.72, 1, smooth(0, 0.35, w)), lay: KELP, scl: 1.5 };
      }, s));
    }
  });
  // the root: fingers that have hold of a stone
  const ROOT = { c: [0.34, 0.24, 0.12], rough: 0.55, soft: 0.1, lay: KELP, scl: 2.4, tone: (x, y, z) => 0.8 + 0.5 * fbm(x * 5, y * 5, z * 5, 2, 7) };
  parts.push(make(new Group(Array.from({ length: 11 }, (_, i) => {
    const a = i * 2.4 + 0.3, r = 0.24 + 0.17 * hash(i, 3), h = 0.26 + 0.2 * hash(i, 4);
    return rope([[sin(a) * 0.04, h, cos(a) * 0.04], [sin(a + 0.2) * r * 0.55, h * 0.75, cos(a + 0.2) * r * 0.55], [sin(a) * r, 0.05, cos(a) * r], [sin(a - 0.25) * r * 1.35, -0.12, cos(a - 0.25) * r * 1.35]], [0.04, 0.032, 0.026, 0.012], { k: 0.02, n: 9, paint: ROOT });
  })), { name: 'kelp, root', h: 0.014, tris: 420, tris2: 44, tris3: 150, ao: 0.15, hue: 0.1 }));
  const m = join(...parts);
  console.log(`  kelp: ${m.idx.length / 3} → ${m.idx3.length / 3} → ${m.idx2.length / 3} triangles, ${m.lay.length} vertices`);
  return m;
};

export default () => Object.fromEntries(Object.entries(M).filter(([k]) => !process.env.ONLY || process.env.ONLY.split(',').includes(k)).map(([k, f]) => [k, f()]));

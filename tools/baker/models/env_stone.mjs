// The Shoal's stone: cliffs, boulders, paving. These take the places of older models of the same names, box for box, because the level was measured from those.
import { Group, V, clamp, fbm, field, hash, lerp, noise, smooth } from '../sdf.mjs';
import { make } from '../mesh.mjs';
import { STONE, crag, fit, weather } from './_rock.mjs';
const ROCK = { c: [0.35, 0.38, 0.36], rough: 0.6, lay: STONE, scl: 1.7 }, M = {};

// a boulder that has come to rest against its own pieces
M.rock0 = () => fit(make(new Group([
  crag([0.05, 0.62, -0.05], [1.15, 0.95, 0.98], { s: 3, bed: 0.34, ledge: 0.13, dip: [0.22, -0.1], joint: 1.1, chip: 0.75, bite: 0.07, foot: 0.12, paint: ROCK }),
  crag([-1.02, 0.12, 0.42], [0.52, 0.42, 0.46], { s: 8, cuts: 11, bed: 0.26, ledge: 0.07, joint: 0.5, chip: 0.42, bite: 0.045, paint: ROCK }),
  crag([1.0, 0.05, 0.55], [0.48, 0.36, 0.5], { s: 12, cuts: 11, bed: 0.22, ledge: 0.06, joint: 0.45, chip: 0.42, bite: 0.045, paint: ROCK }),
  crag([0.45, -0.02, -0.98], [0.55, 0.32, 0.34], { s: 16, cuts: 10, bed: 0.2, ledge: 0.05, joint: 0.4, chip: 0.4, bite: 0.04, paint: ROCK }),
]), { name: 'rock0', h: 0.036, tris: 3000, tris2: 560, ao: 0.6, hue: 0.4, crisp: { deg: 32, flat: 0.65 }, touch: weather({ s: 3, bed: 0.34, low: 0.35 }) }), [-1.46934, -0.35171, -1.3259], [1.5192, 1.6256, 1.2027]);

// a tooth of the old sea floor, standing on end
M.rock1 = () => fit(make(new Group([
  crag([-0.05, 1.45, 0.02], [0.62, 1.95, 0.6], { s: 21, cuts: 20, bed: 0.52, ledge: 0.13, dip: [0.3, 0.12], joint: 0.8, gape: 0.08, chip: 0.7, bite: 0.06, keep: 0.72, foot: 0.16, paint: ROCK }),
  crag([-0.52, 0.72, 0.28], [0.36, 1.05, 0.38], { s: 25, cuts: 15, bed: 0.46, ledge: 0.09, dip: [0.3, 0.12], joint: 0.42, chip: 0.5, bite: 0.05, keep: 0.74, paint: ROCK }),
  crag([0.45, 0.42, -0.36], [0.36, 0.78, 0.36], { s: 29, cuts: 15, bed: 0.4, ledge: 0.08, dip: [0.3, 0.12], joint: 0.4, chip: 0.5, bite: 0.05, keep: 0.74, paint: ROCK }),
  crag([0.42, 0.05, 0.52], [0.36, 0.34, 0.32], { s: 33, cuts: 11, bed: 0.22, ledge: 0.05, joint: 0.35, chip: 0.4, bite: 0.04, paint: ROCK }),
]), { name: 'rock1', h: 0.038, tris: 3400, tris2: 640, ao: 0.7, hue: 0.4, crisp: { deg: 32, flat: 0.65 }, touch: weather({ s: 21, bed: 0.52, low: 0.5 }) }), [-1.01677, -0.34627, -0.91243], [0.8852, 3.4179, 0.9703]);

// a shelf that has broken off in steps
M.rock2 = () => fit(make(new Group([
  crag([-0.55, 0.28, 0.0], [1.3, 0.72, 1.15], { s: 41, cuts: 15, bed: 0.24, ledge: 0.17, dip: [-0.12, 0.08], joint: 1.3, chip: 0.8, bite: 0.055, foot: 0.12, paint: ROCK }),
  crag([1.0, 0.14, 0.25], [0.92, 0.55, 1.0], { s: 45, cuts: 14, bed: 0.22, ledge: 0.14, dip: [-0.12, 0.08], joint: 1.1, chip: 0.7, bite: 0.055, foot: 0.1, paint: ROCK }),
  crag([0.55, -0.05, -1.05], [0.6, 0.3, 0.4], { s: 49, cuts: 11, bed: 0.18, ledge: 0.06, joint: 0.45, chip: 0.42, bite: 0.04, paint: ROCK }),
]), { name: 'rock2', h: 0.04, tris: 3000, tris2: 560, ao: 0.6, hue: 0.4, crisp: { deg: 32, flat: 0.65 }, touch: weather({ s: 41, bed: 0.24, low: 0.3 }) }), [-1.99304, -0.35197, -1.48556], [2.0421, 1.1156, 1.5508]);

// paving. Cut square once; since then the corners have gone, the top has dished under feet and one or two have split across
const PAVE = { c: [0.37, 0.4, 0.38], rough: 0.7, lay: STONE, scl: 1.6 };
// what the sounders cut into it: 0 untouched, 1 the bottom of a groove
const groove = (d, w) => smooth(w, w * 0.35, Math.abs(d));
const rose = (x, z) => {
  const r = Math.hypot(x, z), e = Math.PI / 4, a = Math.atan2(x, z) / e, k = Math.round(a), off = Math.abs(a - k) * e, R = k % 2 ? 0.17 : 0.28; // eight points, long and short by turns
  const ray = r < R ? groove(r * Math.sin(off) - 0.05 * (1 - r / R) * (k % 2 ? 0.8 : 1), 0.011) : 0;
  return Math.max(groove(r - 0.29, 0.012), groove(r - 0.335, 0.009), ray);
};
const waves = (x, z) => Math.max(...[-0.17, 0, 0.17].map((o, i) => groove(z - o - 0.045 * Math.sin(x * 11 + i * 1.3), 0.013) * smooth(0.62, 0.5, Math.abs(x))));
const slab = (name, lo, hi, s, o = {}) => {
  const c = lo.map((v, i) => (v + hi[i]) / 2), h = lo.map((v, i) => (hi[i] - v) / 2), corner = [0, 1, 2, 3].map(i => 0.03 + 0.16 * hash(i, 0, 0, s) ** 2);
  const at = (X, Y, Z) => {
    const x = X - c[0], y = Y - c[1], z = Z - c[2], ax = h[0] - Math.abs(x), az = h[2] - Math.abs(z), top = h[1] - 0.012 * smooth(0.0, 0.3, Math.min(ax, az)) * (1 + noise(x * 3, 0, z * 3, s)) - 0.006 * fbm(x * 6, y, z * 6, 2, s + 3) - (o.mark && y > 0 ? 0.014 * o.mark(x, z) * smooth(-0.38, 0.0, noise(x * 3.1, 0, z * 3.1, s + 2)) : 0);
    // sides: hewn, so they are never quite straight
    let d = Math.max(-ax - 0.018 * noise(z * 4.5, y * 3, Math.sign(x), s + 5) + 0.014, -az - 0.018 * noise(x * 4.5, y * 3, Math.sign(z) + 5, s + 7) + 0.014);
    const k = corner[(x > 0 ? 1 : 0) + (z > 0 ? 2 : 0)]; // a corner knocked off, on the slant
    d = Math.max(d, (k + 0.35 * y - ax - az) * 0.7 + 0.02 * noise(x * 9, y * 9, z * 9, s + 9));
    // the upper edge has chipped where things were dragged over it
    const edge = Math.max(d, y - top), bev = (d + (y - top)) * 0.707 + 0.012 + 0.02 * smooth(0.1, 0.5, noise(x * 5, 0, z * 5, s + 11));
    d = Math.max(edge, bev, -y - h[1]);
    if (o.split) {
      const w = x * o.split[0] + z * o.split[1] - o.split[2] + 0.05 * noise(x * 5, 0, z * 5, s + 13) + 0.015 * noise(x * 19, y * 6, z * 19, s + 15);
      d = Math.max(d, 0.009 + 0.012 * (y / h[1]) - Math.abs(w));
    }
    return d * 0.8;
  };
  return fit(make(new Group([field([...c, V.len(h) + 0.03], at, { paint: PAVE })]), {
    name, h: o.mark ? 0.0105 : 0.016, tris: o.tris || 520, tris2: 110, ao: 0.25, hue: 0.12, crisp: { deg: 30, flat: 0.5 },
    touch: v => {
      const [x, y, z] = v.p, a = fbm(x * 2.2, y, z * 2.2, 3, s + 21), up = v.n[1], in_ = smooth(0, 0.12, Math.min(h[0] - Math.abs(x - c[0]), h[2] - Math.abs(z - c[2])));
      let q = V.mul(PAVE.c, 1 + 0.4 * a);
      const e = clamp(v.edge * 0.8);
      q = q.map((w, i) => lerp(w, [0.5, 0.5, 0.45][i], e * 0.7)); // pale where it has chipped
      const g = smooth(0.05, 0.4, a + 0.25 * (1 - in_)) * smooth(0.5, 0.9, up); // weed creeps in from the joints
      q = q.map((w, i) => lerp(w, [0.21, 0.26, 0.15][i], g * 0.7));
      if (up < 0.4) q = V.mul(q, 0.8);
      v.c = q;
      v.rough = 0.66 + 0.2 * a;
    },
  }), lo, hi);
};
M.slab0 = () => slab('slab0', [-0.61988, -0.10283, -0.47645], [0.6435, 0.1046, 0.4884], 5, { mark: rose, tris: 1250 });
M.slab1 = () => slab('slab1', [-0.50644, -0.11363, -0.5085], [0.5313, 0.1129, 0.5098], 9, { split: [0.8, 0.6, 0.12] });
M.slab2 = () => slab('slab2', [-0.79037, -0.09325, -0.42337], [0.799, 0.0955, 0.4155], 14, { mark: waves, tris: 900 });

export default () => Object.fromEntries(Object.entries(M).map(([k, f]) => [k, f()]));

// What grows in the Shoal. Leaves are laid strip by strip instead of being carved, so that each carries its own coarse version:
// near, a frill along both edges and a float at the foot; further off a keel and no frill; far off, three bent faces.
import { Group, TAU, V, clamp, fbm, hash, lerp, noise, rope, smooth } from '../sdf.mjs';
import { join, make, sheet } from '../mesh.mjs';
const { sin, cos, abs, max, min, pow, PI } = Math;
const KELP = 13, M = {};

// of a sheet's columns and rows, the ones that are still there far away, and the ones at a middle distance
const some = (nu, us, vs) => {
  const at = (q, j) => j * (nu + 1) + q, L = [];
  for (let j = 0; j + 1 < vs.length; j++)
    for (let q = 0; q + 1 < us.length; q++) {
      const a = at(us[q], vs[j]), b = at(us[q + 1], vs[j]), c = at(us[q + 1], vs[j + 1]), d = at(us[q], vs[j + 1]);
      L.push(a, b, c, a, c, d);
    }
  return Uint32Array.from(L);
};
const far = (m, nu, us, vs, us3, vs3) => Object.assign(m, { idx2: some(nu, us, vs), idx3: some(nu, us3, vs3) });
const steps = (a, n) => Array.from({ length: n + 1 }, (_, i) => Math.round((a * i) / n));

// a stalk along at(t), as thick as r(t): five sides near, three far
const stalk = (at, r, n, look) => far(sheet(5, n, (u, v) => {
  const p = at(v), T = V.norm(V.sub(at(v + 0.004), at(v - 0.004))), X = V.norm(V.cross(T, [0.31, 0, 0.95])), Y = V.cross(X, T), a = -u * TAU;
  return V.mad(V.mad(p, X, cos(a) * r(v)), Y, sin(a) * r(v));
}, look), 5, [0, 2, 4, 5], steps(n, n >> 1), [0, 2, 4, 5], steps(n, n));

// one leaf. It leaves p along the heading a, bends over and hangs, and the shader lets it stream (metal: how many metres of it are free, over 1.35). Both edges are frilled
function leaf(p, a, len, wide, rise, fall, look, s) {
  const out = [sin(a), 0, cos(a)], S0 = [cos(a), 0, -sin(a)], n = 14, C = [p], T = [];
  for (let i = 0; i <= n; i++) {
    const v = i / n, e = lerp(rise, fall, 1 - pow(1 - v, 1.7)), d = V.add(V.mul(out, cos(e)), [0, sin(e), 0]);
    T.push(d);
    C.push(V.mad(C[i], V.mad(d, S0, 0.5 * (hash(s, 1) - 0.5) * v), len / n));
  }
  const get = (L, v) => {
    const x = clamp(v) * n, i = min(n - 1, x | 0);
    return V.lerp(L[i], L[i + 1], x - i);
  };
  const roll = 1.2 * (hash(s, 2) - 0.5), twist = 2.4 * (hash(s, 3) - 0.5), ph = hash(s, 4) * TAU, beat = 9 + 6 * hash(s, 5), nv = 6;
  return far(sheet(2, nv, (u, v0) => {
    const v = pow(clamp(v0), 1.3), t = V.norm(get(T, v)), N0 = V.cross(t, S0), g = roll + twist * v, S = V.add(V.mul(S0, cos(g)), V.mul(N0, sin(g))), N = V.cross(t, S), k = u * 2 - 1;
    const w = wide * pow(min(1, 0.1 + v / 0.32), 0.75) * (1 - pow(clamp(v), 2.6));
    return V.mad(V.mad(get(C, v), S, k * w), N, wide * (0.55 * pow(abs(k), 1.5) * sin(v * beat + ph + (k > 0 ? 2.3 : 0)) * smooth(0, 0.2, v) + 0.16 * (abs(k) - 1)));
  }, (u, v) => ({ ...look(u, (v = pow(v, 1.3))), metal: (0.8 * len * pow(v, 1.3)) / 1.35 })), 2, [0, 2], [0, 2, 4, nv], [0, 1, 2], [0, 2, 4, nv]);
}
// the float that holds it up: a pear with ten faces, four at a middle distance, not there from far away
function float(p, d, len, r, c) {
  const X = V.norm(V.cross(d, [0.2, 0.1, 1])), Y = V.cross(X, d), pos = [...p, ...V.mad(p, d, len)], nrm = [...V.mul(d, -1), ...d];
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * TAU, q = V.add(V.mul(X, cos(a)), V.mul(Y, sin(a)));
    pos.push(...V.mad(V.mad(p, d, len * 0.62), q, r));
    nrm.push(...q);
  }
  const n = 7, idx = [];
  for (let i = 0; i < 5; i++) idx.push(0, 2 + ((i + 1) % 5), 2 + i, 1, 2 + i, 2 + ((i + 1) % 5));
  return {
    pos: Float32Array.from(pos), nrm: Float32Array.from(nrm), col: Float32Array.from(Array(n).fill([...c, 0.26]).flat()), mat: Float32Array.from(Array(n).fill([0.9, 0, 0, 0.62]).flat()),
    lay: new Uint8Array(n).fill(KELP), scl: new Float32Array(n).fill(3), idx: Uint32Array.from(idx), idx2: new Uint32Array(0), idx3: Uint32Array.of(0, 4, 2, 0, 5, 4, 1, 2, 4, 1, 4, 5),
  };
}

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

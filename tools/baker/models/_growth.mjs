// Things that grow, laid strip by strip: each piece brings its own versions for a middle distance (idx3) and for far off (idx2).
// A soft vertex (soft above .6) streams with the current by as many metres as its metal says, times 1.35 (VS_MAIN in src/core/shaders.js).
import { TAU, V, clamp, hash, lerp, smooth } from '../sdf.mjs';
import { sheet } from '../mesh.mjs';
const { sin, cos, abs, max, min, pow, PI } = Math;
const KELP = 13;

// of a sheet's columns and rows, the ones that are still there far away, and the ones at a middle distance
export const some = (nu, us, vs) => {
  const at = (q, j) => j * (nu + 1) + q, L = [];
  for (let j = 0; j + 1 < vs.length; j++)
    for (let q = 0; q + 1 < us.length; q++) {
      const a = at(us[q], vs[j]), b = at(us[q + 1], vs[j]), c = at(us[q + 1], vs[j + 1]), d = at(us[q], vs[j + 1]);
      L.push(a, b, c, a, c, d);
    }
  return Uint32Array.from(L);
};
export const far = (m, nu, us, vs, us3, vs3) => Object.assign(m, { idx2: some(nu, us, vs), idx3: some(nu, us3, vs3) });
export const steps = (a, n) => Array.from({ length: n + 1 }, (_, i) => Math.round((a * i) / n));

// a stalk along at(t), as thick as r(t): five sides near, three far
export const stalk = (at, r, n, look) => far(sheet(5, n, (u, v) => {
  const p = at(v), T = V.norm(V.sub(at(v + 0.004), at(v - 0.004))), X = V.norm(V.cross(T, [0.31, 0, 0.95])), Y = V.cross(X, T), a = -u * TAU;
  return V.mad(V.mad(p, X, cos(a) * r(v)), Y, sin(a) * r(v));
}, look), 5, [0, 2, 4, 5], steps(n, n >> 1), [0, 2, 4, 5], steps(n, n));

// one leaf. It leaves p along the heading a, bends over and hangs, and the shader lets it stream (metal: how many metres of it are free, over 1.35). Both edges are frilled
export function leaf(p, a, len, wide, rise, fall, look, s) {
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
export function float(p, d, len, r, c) {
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

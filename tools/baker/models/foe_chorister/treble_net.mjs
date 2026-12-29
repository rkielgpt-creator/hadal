// The net the treble came up in, and went down in again. It hangs from a rope round her shoulders over the back of the hood, sags from knot to knot, and is torn;
// longer behind, where its end moves with the veil's tail. Two hooks, three shells and a cork are still in it.
import { TAU, V, clamp, curve, hash, lerp, noise, smooth } from '../../sdf.mjs';
import { f3, n3 } from '../../matter.mjs';
import { strips } from '../../strips.mjs';
import { B, LAY } from './frame.mjs';
import { asHood, bead, cord, hempLook, lie, slope, tube } from './grown.mjs';
import { under } from './hide.mjs';
const { abs, max, min, sin, cos, sqrt, floor, round, hypot, atan2, PI } = Math;

const COLS = 12, ROWS = 7, STEP = 0.071, A0 = 1.0;
// round her from one side of the stole over the back to the other: q 0..1. Down in rows
const way = q => { const a = lerp(A0, TAU - A0, q); return [sin(a), cos(a)]; };
const HEAD = Array.from({ length: 19 }, (_, i) => { const q = i / 18, [s, c] = way(q); return lie([s * 0.05, 1.7 - 0.028 * smooth(0.25, 1, abs(s)) + 0.006 * sin(i * 2.1), c * 0.04 - 0.02], [s, 0.42, c * 0.9], 0.006).p; });
const place = (c, j) => {
  const h = k => hash(c, j, k, 171), q = clamp((c + (j % 2 ? 0.5 : 0) + (j ? 0.34 * (h(1) - 0.5) : 0)) / COLS), i = min(floor(q * 18), 17), top = V.lerp(HEAD[i], HEAD[i + 1], q * 18 - i), [s, k] = way(q);
  if (!j) return top;
  // it follows the shoulder out, then hangs
  const y = top[1] - STEP * j * lerp(0.86, 1.02, smooth(0, 0.4, k + 1 < 0.6 ? 1 : 0)) - 0.02 * (h(2) - 0.5) - 0.05 * smooth(0.5, 1, abs(s)) * smooth(0, 3, j) * 0.6, L = lie([s * 0.05, y, k * 0.03 - 0.02], [s, 0.08, k], 0.0055);
  return L.p;
};
export default () => {
  const K = {}, out = [], held = {}, key = (c, j) => c + ',' + j;
  for (let j = 0; j <= ROWS; j++) for (let c = 0; c <= COLS; c++) K[key(c, j)] = place(c, j);
  // torn: one great hole over the left shoulder blade, and a hem in rags that is longest in the middle
  const gone = (p, c, j, h) => hypot((p[0] - 0.1) / 0.06, (p[1] - 1.5) / 0.055) < 1 || p[1] < 1.2 + 0.52 * smooth(0.06, 0.3, abs(p[0] + 0.02)) + 0.05 * noise(p[0] * 22, 1, 2, 6) || h < 0.04, all = [];
  for (let j = 0; j < ROWS; j++) for (let c = 0; c <= COLS; c++) for (const d of j % 2 ? [0, 1] : [-1, 0]) { const e = c + d; if (e < 0 || e > COLS) continue; const a = K[key(c, j)], b = K[key(e, j + 1)], h = k => hash(c * 2 + d, j, k, 172), m = V.lerp(a, b, 0.5); if (V.len(V.sub(a, b)) > 0.16) continue; all.push({ from: key(c, j), to: key(e, j + 1), a, b, h, j, kept: !gone(m, c, j, h(1)) }); }
  const tied = new Set(Array.from({ length: COLS + 1 }, (_, c) => key(c, 0)));
  for (let more = true; more; ) { more = false; for (const q of all) if (q.kept && tied.has(q.from) && !tied.has(q.to)) { tied.add(q.to); more = true; } }
  let id = 0;
  const RIB = [[1, -0.15], [0, 0.3], [-1, -0.15]], strand = (a, b, o = {}) => { const S0 = V.norm(V.sub(b, a)), nrm = slope(V.lerp(a, b, 0.5), 0.012), S = V.norm(V.cross(S0, nrm)), Nn = V.cross(S, S0), r = o.r || 0.0037, long = V.len(V.sub(b, a)), n = ++id, sag = o.sag || 0; return { nu: 2, nv: 1, under: 0, seed: n % 40, sparse: [[0, 2], [0, 1]], paint: { c: [0.42, 0.35, 0.23], rough: 0.85, metal: 0, lay: LAY.rope, scl: 7, soft: 0.1 }, bones: asHood, at: (u, v) => { const [x, z] = RIB[round(u * 2)], p = V.add(V.lerp(a, b, v), [0, -sag * 4 * v * (1 - v), 0]), k = r * lerp(1, o.end || 1, v); return V.mad(V.mad(p, S, x * k), Nn, (z + 0.35) * k); }, flat: (u, v) => [u * r * 2.6 + n * 0.02, v * long], fine: (x, y, u, v) => 0.0008 * sin((v * long * 95 + u) * TAU), last(t, u, v) { hempLook(t, (v * long * 95 + u) * TAU, n % 7); t.c = V.mul(t.c, 1.12); } }; };
  for (const q of all) {
    if (q.kept && tied.has(q.from)) { out.push(strand(q.a, q.b, { sag: 0.007 * q.h(2) })); held[q.from] = (held[q.from] || 0) + 1; held[q.to] = (held[q.to] || 0) + 1; }
    else if (tied.has(q.from) && q.h(3) < 0.5) out.push(strand(q.a, V.add(q.a, [0.02 * (q.h(4) - 0.5), -0.03 - 0.035 * q.h(5), 0.006]), { end: 0.4 }));
  }
  let n = 0;
  for (const k in held) if (!k.endsWith(',0') && held[k] > 1) out.push(bead(K[k], slope(K[k], 0.012), held[k] > 2 ? 0.0086 : 0.0072, ++n, { bones: asHood }));
  out.push({ ...cord(HEAD, 0.0072, { n: 22, nu: 4, seed: 12, pitch: 0.045, rows: 8 }), bones: asHood });
  // ───── what it caught
  const on = (x, y, z, off) => { const L = lie([x * 0.2, y, z * 0.2 - 0.016], [x, 0.05, z], off), X = V.norm(V.cross([0, 1, 0], L.n)); return { ...L, X, Y: V.cross(L.n, X) }; };
  const hook = (F, k, spin) => { const at = (x, y, z = 0.003) => V.mad(V.mad(V.mad(F.p, F.X, (x * cos(spin) - y * sin(spin)) * k), F.Y, (x * sin(spin) + y * cos(spin)) * k), F.n, z), T = tube(curve([[0, 0.055], [0, 0.02], [0.001, -0.004], [0.008, -0.019, 0.006], [0.021, -0.021, 0.01], [0.029, -0.01, 0.012], [0.032, 0.01, 0.013]].map(q => at(...q)), 9), v => (v > 0.98 ? 0.0003 : lerp(0.0031, 0.0022, v)), { nu: 3, wide: 0.018 }); return { ...T, seed: 8, bones: asHood, paint: { c: [0.3, 0.17, 0.1], rough: 0.7, metal: 0.3, lay: LAY.iron, scl: 9 }, last(t) { const g = n3(t.p[0] * 300, t.p[1] * 300, t.p[2] * 300, 173); t.c = V.lerp([0.34, 0.17, 0.09], [0.6, 0.52, 0.45], smooth(0.1, 0.6, g)); t.rough = 0.55; t.metal = 0.5 * smooth(0.1, 0.6, g); } }; };
  const cockle = (F, r, spin, seed, c) => { const X = V.add(V.mul(F.X, cos(spin)), V.mul(F.Y, sin(spin))), Y = V.add(V.mul(F.Y, cos(spin)), V.mul(F.X, -sin(spin))); return { nu: 10, nv: 2, vs: [0, 0.6, 1], turn: true, under: 0, far: 10, seed: 20 + seed, bones: asHood, paint: { c, rough: 0.45, metal: 0, soft: 0.2, lay: LAY.ivory, scl: 10 }, at: (u, v) => { const a = (u * 2 - 1) * 1.35, R = r * 1.75 * v * (1 - 0.15 * (u * 2 - 1) ** 2), rib = 0.05 * r * cos(u * 10 * PI) * v; return V.mad(V.mad(V.mad(F.p, X, sin(a) * R), Y, cos(a) * R - r * 0.8), F.n, r * (0.12 + 0.62 * (v < 0.3 ? 0.35 : v < 0.9 ? 1 : 0.18)) + rib); }, flat: (u, v) => [sin((u * 2 - 1) * 1.35) * v * r * 1.75, cos((u * 2 - 1) * 1.35) * v * r * 1.75], fine: (x, y, u, v) => 0.0009 * cos(u * 20 * TAU) + 0.0006 * sin(v * 60), last(t, u, v) { const g = n3(u * 40, v * 50, seed, 174), k = 0.5 + 0.5 * cos(u * 20 * TAU); t.c = V.mul(V.lerp(V.mul(c, 0.6), V.lerp(c, [0.92, 0.88, 0.8], 0.4), clamp(0.3 + 0.4 * k + 0.4 * sin(v * 22) + 0.3 * g)), lerp(0.4, 1.05, t.ao)); t.rough = 0.42 + 0.1 * g; } }; };
  out.push(hook(on(-0.35, 1.52, -1, 0.004), 1, 0.4), hook(on(0.9, 1.56, -0.5, 0.004), 0.9, -0.5), cockle(on(0.25, 1.4, -1, 0.004), 0.021, 2.6, 1, [0.78, 0.5, 0.38]), cockle(on(-0.7, 1.47, -0.75, 0.004), 0.017, 0.7, 2, [0.72, 0.66, 0.54]), cockle(on(-0.15, 1.62, -1, 0.006), 0.018, 3.6, 3, [0.66, 0.42, 0.44]));
  return strips(out, { cell: 0.011, solid: (x, y, z) => under(x, y, z) - 0.008 });
};
export const bones = B;
export const fine = 0.85;

// The shells on her shoulders: three great scallop valves a side, one over the other like the lames of a pauldron, strapped down with linen. Real ones: ribs fanning from the
// beak, a step across them for every winter, two ears at the hinge, chipped edges, barnacles. They go up with the arm: part of them hangs on the collarbone, part on the arm.
import { V, clamp, lerp, noise, smooth } from '../../sdf.mjs';
import { join } from '../../mesh.mjs';
import { strips } from '../../strips.mjs';
import { B, COLLAR, LAY, UPPER } from './frame.mjs';
import { dome } from './within.mjs';
const { abs, atan2, cos, exp, floor, hypot, max, min, sin, sqrt, PI } = Math;

export const fine = 1.15;
const RIBS = 18, WIDE = 1.12;
const VALVES = [
  // beak, the way its middle runs, the way it bulges, length, seed
  { p: [0.285, 3.93, -0.005], d: [0.86, -0.36, 0.06], n: [0.42, 0.9, 0.1], l: 0.265, seed: 1 },
  { p: [0.405, 3.885, -0.012], d: [0.74, -0.66, 0.02], n: [0.7, 0.72, 0.08], l: 0.285, seed: 2 },
  { p: [0.515, 3.79, -0.02], d: [0.52, -0.85, 0.0], n: [0.86, 0.5, 0.06], l: 0.275, seed: 3 },
];
function valve(s, W) {
  const m = v => [s * v[0], v[1], v[2]], d = V.norm(m(W.d)), n = V.norm(V.sub(m(W.n), V.mul(d, V.dot(m(W.n), d)))), x = V.cross(d, n), seed = W.seed * 2 + (s > 0 ? 0 : 1), carry = [[s > 0 ? COLLAR[0] : COLLAR[1], 0.4], [s > 0 ? UPPER[0] : UPPER[1], 0.35], [3, 0.25]];
  const chip = a => { const q = noise(a * 5.5, seed, 1, 3) + 0.4 * noise(a * 14, seed, 2, 3); return 0.1 * smooth(0.42, 0.75, q) + (seed === 3 ? 0.3 * smooth(0.62, 0.8, a) : 0); };
  // u across, v from the beak to the margin; in: 0 outside, 1 inside
  const at = (u, v, inn = 0) => {
    const a = (u * 2 - 1) * WIDE, rib = cos(a * RIBS * PI / WIDE), r = W.l * v * (1 - 0.1 * a * a) * (1 - chip(u * 2 - 1) * v ** 6) * (1 + 0.012 * rib * v), bow = 0.42 * W.l * (1 - (1 - v) ** 2 * 1.0) * (1 - 0.55 * (a / WIDE) ** 2) * (1 - 0.42 * v * v);
    const q = V.add(V.mad(W.p[0] === undefined ? [0, 0, 0] : m(W.p), d, cos(a) * r - 0.03 * v * v), V.add(V.mul(x, sin(a) * r * 1.06), V.mul(n, bow + (inn ? -0.0055 : 0.0042 * rib * smooth(0.12, 0.5, v)))));
    return q;
  };
  const flat = (u, v) => [(u * 2 - 1) * WIDE * W.l * v, W.l * v], ring = (u, v) => v + 0.012 * noise(u * 9, v * 3, seed, 4);
  const paint = { c: [0.62, 0.52, 0.52], rough: 0.5, lay: LAY.ivory, scl: 8 };
  const outside = {
    flat, under: 0, turn: true, seed, bones: () => carry, soft: 0.25, paint,
    fine: (X, Y, u, v) => { const a = (u * 2 - 1), k = ring(u, v) * 26, f = k - floor(k); return 0.0032 * cos(a * RIBS * PI) * smooth(0.04, 0.25, v) + 0.0013 * (f - smooth(0.8, 1, f) * 1.0) * (0.6 + 0.6 * cos(a * RIBS * PI)); },
    last(t, u, v) {
      const a = u * 2 - 1, rib = 0.5 + 0.5 * cos(a * RIBS * PI), k = ring(u, v), y = floor(k * 26), h = noise(y * 1.7, seed, 1, 5), b = 0.5 + 0.5 * sin(k * 17 + seed * 2), n = noise(u * 30, v * 20, seed, 6), f = k * 26 - y;
      t.c = V.lerp([0.74, 0.68, 0.59], [0.46, 0.35, 0.43], smooth(0.35, 0.8, b));
      t.c = V.lerp(t.c, [0.6, 0.38, 0.36], 0.75 * smooth(0.55, 0.95, 0.5 + 0.5 * sin(k * 11 + 1 + seed)));
      t.c = V.mul(t.c, (1 + 0.22 * h) * lerp(0.62, 1.08, rib) * lerp(1, 0.75, smooth(0.86, 1, f)));
      t.c = V.lerp(t.c, [0.2, 0.19, 0.17], 0.5 * smooth(0.2, 0.6, n) * (1 - rib) + 0.25 * smooth(0.2, 0.0, v));
      t.c = V.lerp(t.c, [0.84, 0.8, 0.72], 0.7 * smooth(0.975, 1, v));
      t.rough = 0.42 + 0.22 * n + 0.2 * (1 - rib);
    },
  };
  const inside = { nu: 8, nv: 1, vs: [0.05, 0.995], at: (u, v) => at(u, v, 1), flat, under: 0, seed, bones: () => carry, soft: 0.3, paint: { c: [0.78, 0.74, 0.74], rough: 0.16, lay: LAY.nacre, scl: 6 }, far: 6, last(t, u, v) { const g = 0.5 + 0.5 * sin(v * 30); t.c = V.lerp([0.8, 0.77, 0.75], [0.62, 0.52, 0.6], 0.4 * g + 0.4 * smooth(0.8, 1, v)); t.rough = 0.16; } };
  // the two ears at the hinge
  const ears = [1, -1].map(e => ({ nu: 1, nv: 2, at: (u, v) => V.add(V.mad(m(W.p), d, 0.006 + 0.024 * u - 0.01 * v), V.add(V.mul(x, e * (0.004 + 0.075 * v * (1 - 0.25 * u))), V.mul(n, 0.006 + 0.004 * u))), flat: (u, v) => [u * 0.05, v * 0.075], under: 2, thick: 0.005, turn: e < 0, seed, bones: () => carry, soft: 0.2, paint, sparse: [[0, 1], [0, 2]], last(t, u, v) { const g = 0.5 + 0.5 * sin(v * 26); t.c = V.lerp([0.66, 0.58, 0.5], [0.44, 0.34, 0.38], g); t.rough = 0.55; } }));
  // the older shell towards the beak needs few corners; the last winters, a step lower, have one for every rib and furrow
  const old = { ...outside, nu: 10, nv: 2, vs: [0.05, 0.38, 0.72], at: (u, v) => V.mad(at(u, v), n, 0.0016), far: 10 }, young = { ...outside, nu: RIBS * 2, nv: 2, vs: [0.68, 1, 1.0001], at: (u, v) => (v > 1 ? at(u, 0.985, 1) : at(u, v)), far: 26 };
  // what lives in it shows under the margin of the last one: a frill of mantle, with a few small eyes
  const frill = { nu: 20, nv: 1, at: (u, v) => { const w = sin(u * 23 + seed + 2 * noise(u * 4, seed, 1, 9)), p = at(0.08 + 0.84 * u, 0.9 + (0.13 + 0.035 * w) * v, 1); return V.mad(p, n, -0.008 + 0.013 * v * w - 0.008 * v); }, flat: (u, v) => [u * 0.5, v * 0.05], under: 2, thick: 0.002, seed, bones: () => carry, soft: 0.6, far: 10, paint: { c: [0.5, 0.36, 0.42], rough: 0.3, lay: LAY.wax, scl: 2.2 }, last(t, u, v) { t.c = V.lerp(V.lerp([0.24, 0.13, 0.2], [0.55, 0.4, 0.45], v), [0.82, 0.74, 0.7], smooth(0.85, 0.98, v)); t.rough = 0.3; } };
  const more = [];
  if (W.seed === 3) for (const u of [0.24, 0.47, 0.7]) { const p = frill.at(u, 0.8); more.push(dome(V.mad(p, n, 0.002), n, 0.0062, { c: [0.25, 0.68, 0.7], rough: 0.08, glow: 0.5, edge: 0.12, lay: LAY.glass, scl: 3 }, { sides: 5, high: 0.85, bones: carry })); }
  if (seed === 4) for (const [u, v, r] of [[0.33, 0.55, 0.017], [0.38, 0.63, 0.012], [0.29, 0.66, 0.0135], [0.6, 0.42, 0.012], [0.345, 0.74, 0.009]]) more.push(barnacle(at(u, v), n, r, carry, u * 40));
  return { sheets: [old, young, inside, ...(W.seed === 1 ? ears : []), ...(W.seed === 3 ? [frill] : [])], more };
}
// a barnacle: a low ribbed cone, open at the top, dark inside
function barnacle(p, n, r, bones, seed) {
  const m = dome(p, n, r, { c: [0.7, 0.66, 0.6], rough: 0.8, glow: 0, lay: LAY.barnacle, scl: 9 }, { sides: 6, high: 1, bones }), k = 6, P = [], N = [], C = [], idx = [], x = V.norm(V.cross([0, 0, 1], n)), y = V.cross(n, x);
  for (const [q, h, c] of [[1.15, -0.1, 0.5], [0.5, 0.85, 0.78], [0.42, 0.8, 0.3]]) for (let i = 0; i < k; i++) { const a = (i / k) * 2 * PI, w = 1 + 0.14 * noise(i * 2.2, seed, 1, 8), d = V.add(V.mul(x, cos(a)), V.mul(y, sin(a))); P.push(V.mad(V.mad(p, d, r * q * w), n, r * h)); N.push(V.norm(V.mad(d, n, 0.7))); C.push([c, c * 0.95, c * 0.86]); }
  P.push(V.mad(p, n, r * 0.35)); N.push(n); C.push([0.07, 0.05, 0.06]);
  for (let i = 0; i < k; i++) { const j = (i + 1) % k; idx.push(i, j, k + j, i, k + j, k + i, 2 * k + i, 2 * k + j, 3 * k); }
  const c = P.length, q = { ...m, pos: Float32Array.from(P.flat()), nrm: Float32Array.from(N.flat()), col: new Float32Array(c * 4), mat: new Float32Array(c * 4), lay: new Uint8Array(c).fill(LAY.barnacle), scl: new Float32Array(c).fill(9), idx: Uint32Array.from(idx), idx2: Uint32Array.from(idx.filter((_, i) => i % 9 > 5)), bi: new Uint8Array(c * 4), bw: new Float32Array(c * 4) };
  for (let i = 0; i < c; i++) { q.col.set([...C[i], 0.8], i * 4); q.mat.set([1, 0, 0, 0.1], i * 4); bones.forEach(([b, w], l) => { q.bi[i * 4 + l] = b; q.bw[i * 4 + l] = w; }); }
  return q;
}
// linen bands that go over the shells and under the arm
const strap = (s, i) => { const carry = [[s > 0 ? COLLAR[0] : COLLAR[1], 0.4], [s > 0 ? UPPER[0] : UPPER[1], 0.35], [3, 0.25]], c = [s * (0.5 + 0.09 * i), 3.79 - 0.1 * i, -0.015], ax = V.norm([s * 0.7, -0.72, 0]), up = V.norm([s * 0.72, 0.7, 0]), z = [0, 0, 1]; return { nu: 1, nv: 14, at: (u, v) => { const a = (v - 0.5) * 2 * PI, r = 0.165 + 0.012 * i; return V.add(V.mad(c, ax, (u - 0.5) * 0.034), V.add(V.mul(up, cos(a) * r * (cos(a) > 0 ? 0.72 : 0.62)), V.mul(z, sin(a) * r))); }, flat: (u, v) => [u * 0.034, v], under: 2, thick: 0.003, seed: i, bones: () => carry, paint: { c: [0.62, 0.58, 0.5], rough: 0.8, lay: LAY.cloth, scl: 14 }, sparse: [[0, 1], [0, 3, 6, 9, 12, 14]], last(t, u, v) { const n = noise(u * 3, v * 40, i, 7); t.c = V.mul([0.62, 0.575, 0.49], 1 + 0.35 * n); } }; };
export default () => {
  const all = [1, -1].flatMap(s => VALVES.map(W => valve(s, W)));
  return join(strips([...all.flatMap(v => v.sheets), strap(1, 0), strap(-1, 0)], { cell: 0.012, far: 0.12, floor: 0.25 }), ...all.flatMap(v => v.more));
};
export const bones = B;

// The net it throws. Round, a man's height across from the middle to the leads, and lying flat here. Twenty-five joints: the middle, and three rings of eight; then the
// line that it is thrown and hauled home by, which stands up out of the middle here, short. The game says where each of them is, in the air and over whoever it comes down on
import { strips } from '../../strips.mjs';
import { LAY, TAU, V, hash, noise, sin, cos, floor, min } from './_rig.mjs';
export const RINGS = [0.45, 0.9, 1.35], SPOKES = 8;
// joint 0 is the middle, 1 + ring × 8 + spoke the others, and then those of the line, from the net to the hand
export const LINKS = 14, LINE = 1 + RINGS.length * SPOKES, joints = [
  [0, 0, 0, -1],
  ...RINGS.flatMap((r, k) => Array.from({ length: SPOKES }, (_, i) => { const a = (i / SPOKES) * TAU; return [sin(a) * r, 0, cos(a) * r, k ? 1 + (k - 1) * SPOKES + i : 0]; })),
  ...Array.from({ length: LINKS }, (_, i) => [0, (i + 1) * 0.1, 0, i ? LINE + i - 1 : 0]),
];
const weights = p => {
  const r = Math.hypot(p[0], p[2]) / 0.45, k = min(2, floor(r)), u = min(1, r - k), a = ((Math.atan2(p[0], p[2]) / TAU) * SPOKES + SPOKES) % SPOKES, i = floor(a) % SPOKES, w = a - floor(a), on = (ring, s) => (ring < 1 ? 0 : 1 + (ring - 1) * SPOKES + (s % SPOKES)), L = {};
  for (const [ring, q] of [[k, 1 - u], [k + 1, u]]) for (const [s, e] of [[i, 1 - w], [i + 1, w]]) { const b = on(ring, s); L[b] = (L[b] || 0) + q * e; }
  return Object.entries(L).map(([b, q]) => [+b, q]).filter(q => q[1] > 0.004);
};
const HEMPEN = k => ({ c: [0.5 * k, 0.42 * k, 0.3 * k], rough: 0.85, soft: 0.15, lay: LAY.rope, scl: 15.9 }), LEAD = { c: [0.2, 0.21, 0.23], rough: 0.45, metal: 0.7, lay: LAY.iron, scl: 8 };
export function castnet() {
  const L = [], N = 48, rows = 13, R = j => 0.055 + 1.295 * (j / rows) ** 0.92, node = (c, j) => { const a = ((c + 0.2 * (hash((c + N) % N, j, 1, 91) - 0.5)) / N) * TAU, r = R(j) + 0.012 * (hash((c + N) % N, j, 2, 91) - 0.5); return [sin(a) * r, 0, cos(a) * r]; };
  const flat = { flat: (u, v) => [u * 0.01, v * 0.1], bones: p => weights(p), under: 0 };
  // near the middle there are half as many meshes as at the rim, or it would be a lump there
  for (let j = 0; j < rows; j++) { const step = j < 4 ? 2 : 1; for (let c = 0; c < N; c += step) if (((c / step + j) % 2 === 0)) for (const s of [step, -step]) { const a = node(c, j), b = node(c + s, j + 1), d = V.norm(V.sub(b, a)), S = [d[2], 0, -d[0]], r = 0.0078, k = 0.95 + 0.6 * hash(c, j, s + 3, 92) + 0.2 * noise(a[0] * 5, 1, a[2] * 5, 3); L.push({ ...flat, nu: 1, nv: 1, paint: HEMPEN(k), sparse: (s > 0 ? c - j + 96 : c + j) % 3 === 0 ? [[0, 1], [0, 1]] : [[0], [0]], at: (u, v) => V.mad(V.lerp(a, b, v), S, (0.5 - u) * 2 * r) }); } }
  // the rope round the edge, and the leads on it
  const rim = v => { const a = v * TAU; return [sin(a) * 1.35, 0, cos(a) * 1.35]; };
  L.push({ ...flat, nu: 4, nv: 48, closed: true, paint: HEMPEN(0.8), sparse: [[0, 2, 4], Array.from({ length: 17 }, (_, i) => i * 3)], at: (u, v) => { const c = rim(v), o = V.norm(c), a = -u * TAU; return V.add(c, [o[0] * cos(a) * 0.014, sin(a) * 0.014, o[2] * cos(a) * 0.014]); } });
  for (let i = 0; i < 24; i++) { const v = (i + 0.5) / 24, o = rim(v), out = V.norm(o), d = [out[2], 0, -out[0]], big = 0.9 + 0.3 * hash(i, 4, 1, 93); L.push({ ...flat, nu: 5, nv: 3, closed: true, paint: LEAD, far: 6, at: (u, w) => { const a = -u * TAU, r = [0.017, 0.027, 0.027, 0.017][Math.round(w * 3)] * big, c = V.mad(o, d, (w - 0.5) * 0.075 * big); return V.add(c, [out[0] * cos(a) * r, sin(a) * r, out[2] * cos(a) * r]); } }); }
  // the line. It is drawn out to several times this length
  const up = LINKS * 0.1, on = p => { const k = min(LINKS - 1e-6, Math.max(0, p[1] / 0.1)), i = floor(k); return [[i ? LINE + i - 1 : 0, 1 - (k - i)], [LINE + i, k - i]].filter(q => q[1] > 0.004); };
  L.push({ ...flat, bones: on, nu: 4, nv: LINKS * 2, closed: true, paint: HEMPEN(0.62), sparse: [[0, 2, 4], Array.from({ length: LINKS + 1 }, (_, i) => i * 2)], at: (u, v) => { const a = u * TAU; return [cos(a) * 0.0085, v * up, -sin(a) * 0.0085]; } });
  const m = strips(L, { shade: false, contact: false, tris2: 760 });
  return Object.fromEntries(['pos', 'nrm', 'col', 'mat', 'lay', 'scl', 'bi', 'bw', 'idx', 'idx2'].map(k => [k, m[k]]));
}

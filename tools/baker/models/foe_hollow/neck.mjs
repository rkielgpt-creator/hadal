// Hester Slade lost her helm, and what lives in her stands up out of the hole like a cobra: a column of muscle in a skin two sizes too large, that lies in rings
// and sags to the front; seven gill holes down each side, a pale belly with a seam in it, old scars, and a hook that somebody once caught it with.
// The rings are rows of the mesh, a crest and a hollow in turn, for it bows and strikes. Round its foot what is left of an iron collar, burst from inside.
import { TAU, V, clamp, hash, lerp, noise, smooth, ball, bar, ring, rope, Group } from '../../sdf.mjs';
import { f2, hemp, n3, o3, rivets, stain } from '../../matter.mjs';
import { join } from '../../mesh.mjs';
import { strips } from '../../strips.mjs';
import { B, EDGE, PLATE, TRIM, bent, forge, hard, limbOf } from './frame.mjs';
import { sewn } from './maw.mjs';
const { sin, cos, abs, max, min, PI, sqrt, hypot, floor, exp } = Math;

const Y0 = 1.396, Y1 = 1.964, C0 = -0.004;
// ───── its rings: [height, how far out], narrow and wide ones in turn, none like the next. Angle 0 is in front
const ROWS = [];
for (let y = Y0 + 0.012, i = 0; y < Y1 - 0.012; i++) { const h = hash(i, 3, 7, 101), crest = i % 2 === 0; ROWS.push([y, crest ? 0.0025 + 0.0062 * h * h : -0.0034 - 0.0036 * h, h]); y += crest ? 0.0125 + 0.007 * h : 0.0165 + 0.0165 * h; }
const NR = ROWS.length;
// thick at the root, a little hood under the head, then as narrow as the neck of the mouth that sits on it
const girthAt = y => 0.0735 + 0.006 * smooth(1.5, 1.42, y) - 0.003 * smooth(1.55, 1.66, y) + 0.009 * smooth(1.68, 1.8, y) * smooth(1.93, 1.86, y) - 0.0065 * smooth(1.86, 1.95, y);
const flat_ = y => 1 + 0.17 * smooth(1.68, 1.8, y) * smooth(1.93, 1.85, y); // how much wider than deep
const around = (a, row) => {
  const [y0, out, h] = row, front = 0.5 + 0.5 * cos(a), y = clamp(y0 - 0.0105 * front ** 2 * smooth(Y0 + 0.02, Y0 + 0.08, y0) + 0.0085 * noise(cos(a) * 1.4, sin(a) * 1.4, y0 * 22, 103), Y0 + 0.004, Y1 - 0.004);
  // two long muscles behind, one to each side, the seam of the belly in front
  const bulk = 0.0045 * exp(-(((abs(abs(a) - 2.55)) / 0.42) ** 2)) + 0.003 * exp(-((abs(abs(a) - 1.35) / 0.4) ** 2)) - 0.0035 * exp(-((a / 0.16) ** 2)) - 0.0045 * exp(-(((abs(a) - PI) / 0.2) ** 2));
  const r = girthAt(y) + bulk + out * clamp(0.72 + 1.25 * noise(cos(a) * 1.5 + h * 9, sin(a) * 1.5, y0 * 19, 104), 0.12, 1.6) * (0.75 + 0.35 * front);
  return [sin(a) * r * flat_(y), y, C0 + cos(a) * r];
};
const turned = q => (q > PI ? q - TAU : q < -PI ? q + TAU : q);
// ───── bones: 3 below the collar, then 53 to 56 upward
const CHAIN = [[1.47, 3], [1.535, 53], [1.655, 54], [1.77, 55], [1.885, 56]], bonesAt = ([, y]) => { let i = 1; while (i < CHAIN.length - 1 && CHAIN[i][0] < y) i++; const [a, b] = [CHAIN[i - 1], CHAIN[i]], k = smooth(0, 1, clamp((y - a[0]) / (b[0] - a[0]))); return [[a[1], 1 - k], [b[1], k]]; };

// ───── what is on its skin
const GILLS = [];
for (const s of [1, -1]) for (let i = 0; i < 7; i++) GILLS.push([s * (1.36 + 0.035 * i), 1.838 - i * 0.0385 + 0.004 * hash(i, s + 2, 1, 5), 0.0098 - 0.0005 * i]);
const gill = (a, y) => { let d = 9; for (const [q, h, r] of GILLS) d = min(d, hypot(turned(a - q) * 0.078 * 1.5, (y - h) * 0.85 + 0.0035 * abs(turned(a - q)) * 9 * 0.3) / r); return d; };
const SCARS = [[[0.55, 1.79], [1.05, 1.705]], [[0.72, 1.81], [1.2, 1.733]], [[-0.9, 1.655], [-0.25, 1.602]], [[2.4, 1.86], [1.75, 1.74]], [[-2.2, 1.76], [-2.75, 1.63]]];
const scarred = (a, y) => { let d = 9, k = 0; for (const [[a0, y0], [a1, y1]] of SCARS) { const px = turned(a - a0) * 0.076, py = y - y0, ex = (a1 - a0) * 0.076, ey = y1 - y0, t = clamp((px * ex + py * ey) / (ex * ex + ey * ey)), e = hypot(px - ex * t, py - ey * t) / (0.35 + 0.65 * sin(PI * clamp(t * 0.96 + 0.02))); if (e < d) (d = e), (k = t * hypot(ex, ey)); } return [d, k]; };
const seam = (a, y) => a * 0.076 + 0.0035 * noise(y * 40, 3, 1, 106);
const relief = (a, y) => {
  const X = cos(a) * 0.076, Z = sin(a) * 0.076, g = gill(a, y), [d, k] = scarred(a, y), m = seam(a, y), belly = smooth(0.95, 0.35, abs(a)), w = y + 0.0105 * (0.5 + 0.5 * cos(a)) ** 2;
  const fineRings = abs(sin(w * 620 + 2.6 * n3(X * 24, Z * 24, y * 30, 107))) ** 0.7;
  return 0.0011 * fineRings * (1 - 0.35 * belly) + 0.0012 * f2(X * 70, Z * 70, y * 55, 108) + 0.0004 * n3(X * 300, Z * 300, y * 300, 109) + 0.0026 * smooth(2.1, 1.2, g) - 0.0062 * smooth(1.12, 0.6, g)
    + (d < 0.012 ? 0.0009 * smooth(0.0042, 0.0018, d) - 0.0011 * smooth(0.0015, 0.0004, d) - 0.0012 * smooth(0.011, 0.005, d) * smooth(0.6, 0.95, sin(k * 420 + 3 * n3(k * 60, 1, 1, 121))) : 0) - 0.0024 * smooth(0.0032, 0.0008, abs(m)) + 0.0011 * smooth(0.014, 0.004, abs(m)) * sin(y * 520 + 2 * n3(y * 60, 1, 1, 110));
};
const SLATE = [0.185, 0.215, 0.22], OLIVE = [0.3, 0.29, 0.155], INK = [0.05, 0.058, 0.056], BELLY = [0.63, 0.575, 0.44], RAW = [0.42, 0.17, 0.15];
const hide = (t, a, y) => {
  const X = cos(a) * 0.076, Z = sin(a) * 0.076, n = f2(X * 28, Z * 28, y * 24, 111), m = 0.55 * o3(X * 40, Z * 40, y * 34, 112) + 0.5 * n3(X * 95, Z * 95, y * 85, 113) + 0.3 * n3(X * 210, Z * 210, y * 190, 122), g = n3(X * 260, Z * 260, y * 260, 114), v = seam(a, y), belly = smooth(0.95, 0.4, abs(a) + 0.28 * n), gl = gill(a, y), [d] = scarred(a, y), w = y + 0.0105 * (0.5 + 0.5 * cos(a)) ** 2, rings = abs(sin(w * 620 + 2.6 * n3(X * 24, Z * 24, y * 30, 107)));
  let c = V.lerp(SLATE, OLIVE, smooth(-0.25, 0.45, n));
  c = V.lerp(c, INK, smooth(-0.1, 0.26, m + 0.16 * (1 - cos(a)) - 0.1) * 0.86 * (1 - 0.85 * belly));
  c = V.lerp(c, BELLY, belly * (0.8 + 0.2 * n));
  // livid where the blood lies in the folds, violet along the vessels
  c = V.lerp(c, [0.42, 0.24, 0.24], belly * smooth(0.5, 0.1, rings) * 0.45);
  c = V.lerp(c, [0.33, 0.22, 0.33], belly * smooth(0.07, 0.0, abs(o3(X * 46, Z * 46, y * 38, 115))) * 0.5);
  c = V.mul(c, lerp(0.62, 1.1, rings ** 0.6) * (1 + 0.1 * g));
  c = V.lerp(c, [0.44, 0.17, 0.15], smooth(0.0042, 0.001, abs(v)) * (0.42 + 0.4 * n));
  c = V.lerp(c, RAW, smooth(2.2, 1.25, gl) * 0.7);
  c = V.lerp(c, [0.03, 0.004, 0.006], smooth(1.1, 0.7, gl));
  if (d < 0.012) c = V.lerp(c, V.lerp([0.62, 0.5, 0.43], [0.34, 0.15, 0.15], smooth(0.0018, 0.0005, d)), smooth(0.0046, 0.0016, d) * 0.7);
  // iron and rust have rubbed off on it where the collar holds it
  c = V.lerp(c, [0.3, 0.165, 0.1], smooth(1.585, 1.53, y + 0.012 * n) * 0.6);
  t.c = V.mul(c, lerp(0.35, 1.08, smooth(0.12, 0.75, t.ao)) * lerp(1, 0.75, smooth(0.2, 0.8, t.near)));
  t.rough = clamp(0.26 + 0.13 * n + 0.13 * (1 - rings) + 0.1 * belly + 0.05 * g, 0.15, 0.7);
};
function column() {
  const nu = 24, caps = [[0.0004, Y0], ...ROWS, [0.0004, Y1]], nv = NR + 1, vs = caps.map((_, j) => j / nv), top = a => { const p = around(a, ROWS[NR - 1]); return p; };
  const at = (u, v) => { const x = clamp(v) * nv, j = min(floor(x + 1e-6), nv - 1), f = max(0, x - j), a = turned(u * TAU), P = k => (k === 0 ? [sin(a) * 0.002, Y0, C0 + cos(a) * 0.002] : k > NR ? [sin(a) * 0.002, Y1, C0 + cos(a) * 0.002] : around(a, ROWS[k - 1])); return V.lerp(P(j), P(j + 1), f); };
  const Q = Array.from({ length: 13 }, (_, i) => i * 2), J = [0, 1, ...Array.from({ length: Math.ceil(NR / 4) }, (_, i) => 1 + i * 4).slice(1), NR, nv].filter((v, i, L) => L.indexOf(v) === i).sort((a, b) => a - b);
  return { nu, nv, vs, closed: true, under: 0, turn: true, seed: 1, paint: { c: SLATE, rough: 0.3, metal: 0, lay: 8, scl: 6, soft: 0.4 }, at, bones: bonesAt, sparse: [Q, J], flat: (u, v) => { const p = at(u, v); return [turned(u * TAU === TAU ? TAU - 1e-9 : u * TAU) * 0.076 + (u > 0.5 ? TAU * 0.076 : 0), p[1]]; }, fine: (x, y) => relief(turned(x / 0.076), y), last: (t, u, v, side, F) => hide(t, turned(F[0] / 0.076), F[1]) };
}

// ───── the iron: bent outward in leaves by what came up through it
const L = limbOf([0, 1.44, C0], [0, 1.64, C0], [0, 0, 1], [1, 0, 0]);
function collar() {
  const S = [], tops = [[-2.7, 0.1], [-1.9, 0.128], [-1.2, 0.092], [-0.45, 0.106], [0.35, 0.088], [1.1, 0.135], [1.95, 0.098], [2.6, 0.118]];
  const crown = q => { let y = 0.074; for (const [a, h] of tops) y = max(y, h - 0.062 * abs(turned(q - a)) ** 1.2 / 0.36 ** 1.2 * 0.42); return y + 0.004 * noise(q * 9, 1, 3, 116) + 0.0025 * noise(q * 31, 5, 3, 117); }, lean = (y, q) => 0.034 * smooth(0.062, 0.14, y) ** 1.3 * (0.7 + 0.6 * noise(q * 2.2, 3, 3, 118));
  const iron = rivets(stain(PLATE(701, { rust: 0.72, pits: 0.9 }), { kind: 'rust', from: tops.map(([a]) => L.at(a, 0.06, 0.112)), long: 0.06, amount: 0.7 }), { on: { round: 0.112 }, r: 0.0042, high: 0.002, of: TRIM(702), rows: [0.026], every: 0.044 });
  S.push(bent(L, { r: (y, q) => 0.1085 + 0.0022 * noise(q * 2.2, y * 24, 7, 119) + lean(y, q), from: 0.008, to: crown, thick: 0.0052, corner: 0, roll: [0.0032, 0, 0], bone: 3 }, { paint: iron }));
  // one leaf has lapped over the ring outside
  S.push(bent(L, { r: (y, q) => 0.1125 + 0.0014 * noise(q * 3, y * 30, 2, 120), from: 0.012, to: 0.052, mid: 2.25, half: 0.42, thick: 0.004, corner: 0.006, solid: 0.008, bone: 3 }, { paint: rivets(EDGE(703, { rust: 0.6 }), { on: { round: 0.112 }, r: 0.004, high: 0.002, of: TRIM(704), at: [[1.93 * 0.112, 0.032], [2.57 * 0.112, 0.032]] }) }));
  return S;
}
// an old hook, rusted into the healed skin, and the line that did not hold
function hook() {
  const a = -0.62, y = 1.715, r = girthAt(y) + 0.003, p = [sin(a) * r * flat_(y), y, C0 + cos(a) * r], O = V.norm([sin(a), 0, cos(a)]), T = [cos(a), 0, -sin(a)], to = (x, h, z) => V.add(p, V.add(V.add(V.mul(T, x), [0, h, 0]), V.mul(O, z))), I = PLATE(705, { rust: 0.75, wear: 0.6 }), S = [], o = { k: 0.0006, bone: [[54, 0], [55, 1]], paint: I, stiff: true }, b = { ...o, bone: 55 };
  S.push(rope([to(0.0, 0.052, 0.0135), to(0.001, 0.028, 0.0125), to(0.0015, 0.006, 0.013), to(0.004, -0.0125, 0.0125), to(0.0125, -0.0195, 0.0065), to(0.02, -0.0125, -0.0045)], [0.0021, 0.0025, 0.0028, 0.0029, 0.0027, 0.0022], { ...b, n: 22 }));
  S.push(ring(to(0, 0.0565, 0.0135), 0.0042, 0.0018, { ...b, to: T }));
  // skin has healed round its bend as a lip
  S.push(ball(to(0.0165, -0.0135, -0.001), [0.0085, 0.0075, 0.006], { k: 0.004, bone: 55, paint: { c: [0.46, 0.33, 0.25], rough: 0.25, metal: 0, lay: 8, scl: 6, soft: 0.5 } }));
  const C = hemp({ r: 0.0017, strands: 2, tar: 0.6, seed: 707, c: [0.4, 0.33, 0.22] });
  S.push(rope([to(0, 0.0605, 0.0145), to(0.004, 0.052, 0.022), to(0.006, 0.02, 0.026), to(0.003, -0.03, 0.0245), to(-0.004, -0.075, 0.022), to(0.002, -0.1, 0.024)], 0.0017, { n: 16, k: 0.0004, bone: 55, paint: C }), ball(to(0.0005, 0.06, 0.0145), 0.0034, { k: 0.0006, bone: 55, paint: C }));
  return S;
}
export const fine = 1.15, mm = 1.6;
export const bones = B;
export const poses = { bow: { 53: [-20, 0, 0], 54: [12, 0, 0], 55: [42, 0, 0], 56: [36, 0, 0] }, strike: { 53: [32, 0, 0], 54: [20, 8, 0], 55: [14, 0, 0], 56: [10, 0, 0] } };
export default () => join(
  sewn(strips([column()], { cell: 0.007, far: 0.1, grain: 0.004, reach: 0.03 }), 0.3),
  forge(new Group(collar(), { k: 0.0008 }), { name: 'burst collar', h: 0.0034, tris: 560, tris2: 110, waste: 1.15 }),
  forge(new Group(hook(), { k: 0.0006 }), { name: 'hook', h: 0.0016, tris: 210, tris2: 40, waste: 1 }),
);

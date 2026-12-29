// The mouth of what lives in the helms: a sea lamprey's, grown to the size of a face. An oral disc in eight lips, its rim fringed with feelers; rings of hooked
// horn teeth, each in its own swollen gum, largest at the gullet; a plate of fused teeth above it and a longer one below; a tongue like a rasp; behind all that a
// ribbed neck with a dead eye and seven gill holes to a side. It is laid out as a wheel and not carved, for the lips fold forward over the teeth by eighty
// degrees until the thing fits into a helm: loops of edges run where it bends, and a tooth goes stiff with the gum it stands in.
import { TAU, V, clamp, hash, lerp, noise, smooth } from '../../sdf.mjs';
import { f2, n3, o3 } from '../../matter.mjs';
import { strips } from '../../strips.mjs';
import { B } from './frame.mjs';
const { sin, cos, abs, max, min, PI, sqrt, hypot, floor, atan2, exp } = Math;

const Y0 = 1.665, G0 = 0.0215, EIGHTH = TAU / 8;
const table = L => x => { let i = 1; while (i < L.length - 1 && L[i][0] < x) i++; const [a, b] = [L[i - 1], L[i]]; return lerp(a[1], b[1], clamp((x - a[0]) / (b[0] - a[0]))); };
// 0 on the border of two lips, .5 on the middle of one. Angles run from the top round by its left
const lip = a => { const f = a / EIGHTH; return abs(f - floor(f) - 0.5); };
const parted = a => smooth(0.2, 0, lip(a));
const rim = a => 0.1305 - 0.0075 * parted(a) + 0.003 * noise(cos(a) * 1.7, sin(a) * 1.7, 7, 3);
const bowl = table([[G0, 0.076], [0.031, 0.0865], [0.048, 0.0915], [0.07, 0.0945], [0.09, 0.101], [0.11, 0.1115], [0.132, 0.1255]]);
const faceZ = (a, r) => bowl(r) - 0.0065 * parted(a) * smooth(0.05, 0.115, r) + 0.0035 * sin(a * 3 + 0.7) * smooth(0.085, 0.13, r);
const at3 = (a, r, z) => [sin(a) * r, Y0 + cos(a) * r, z];
const face = (a, r) => at3(a, r, faceZ(a, r));

// ───── who moves it: the neck (24 25 26) by depth, and from 4 cm out the lip on either side
const neckBones = z => { const f = smooth(0.03, 0.075, z), b = smooth(0.012, -0.04, z); return [[24, b], [25, 1 - f - b], [26, f]]; };
const lipsOf = (a, k) => { const f = ((a / EIGHTH) % 8 + 8) % 8, i = floor(f), t = lerp(f - i, smooth(0, 1, f - i), 0.7); return [[27 + i, k * (1 - t)], [27 + ((i + 1) % 8), k * t]]; };
const mix = (k, a, L) => [...lipsOf(a, k), ...L.map(([b, w]) => [b, w * (1 - k)])];
const onFace = (a, r) => mix(smooth(0.036, 0.074, r), a, [[26, 1]]);
const angleOf = p => atan2(p[0], p[1] - Y0), farOf = p => hypot(p[0], p[1] - Y0);
const faceBones = p => onFace(angleOf(p), farOf(p)), backBones = p => mix(smooth(0.068, 0.1, farOf(p)) * smooth(0.02, 0.05, p[2]), angleOf(p), neckBones(p[2]));

// ───── where the teeth stand: five rings that turn as they grow, so that they read as curved rows
const TEETH = [];
[[0.0475, 14, 0.0162, 0.0047], [0.0635, 18, 0.0136, 0.0042], [0.0795, 22, 0.0112, 0.0037], [0.0945, 23, 0.0088, 0.0032], [0.1085, 24, 0.0066, 0.0027]].forEach(([r0, n, long, wide], k) => {
  for (let i = 0; i < n; i++) {
    const h = j => hash(i, k, j, 31), a = TAU * ((i + 0.5 * (k & 1) + (h(1) - 0.5) * 0.3) / n) + (r0 - 0.04) * 5, r = r0 + (h(2) - 0.5) * 0.005 - 0.006 * parted(a) * smooth(0.08, 0.11, r0), big = 0.84 + 0.34 * h(3);
    TEETH.push({ a, r, x: sin(a) * r, y: cos(a) * r, wide: wide * big, long: long * big * (h(4) < 0.05 ? 0.4 : 1), gone: h(5) < 0.045, nu: [5, 5, 4, 3, 3][k], ring: k, big: false, bend: 0.62 + 0.3 * h(6), seed: k * 40 + i });
  }
});
// four great hooks to either side of the gullet
for (const s of [1, -1]) [0.98, 1.38, 1.8, 2.2].forEach((a, i) => { const r = 0.0315 + 0.0015 * (i & 1), h = hash(i, s + 2, 5, 9); TEETH.push({ a: s * a, r, x: sin(s * a) * r, y: cos(a) * r, wide: 0.0056, long: 0.0205 * (0.9 + 0.2 * h), nu: 5, ring: 0, big: true, bend: 0.55 + 0.15 * h, seed: 300 + i * 2 + (s > 0 ? 1 : 0) }); });
// the nearest of them, for the gums
const CELL = 0.012, bins = new Map();
for (const q of TEETH) for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) { const k = (floor(q.x / CELL) + i) * 64 + floor(q.y / CELL) + j; bins.set(k, [...(bins.get(k) || []), q]); }
const NONE = { wide: 1, seed: 0 };
const beside = (x, y) => { let best = NONE, d = 9; for (const q of bins.get(floor(x / CELL) * 64 + floor(y / CELL)) || []) { const e = hypot(x - q.x, y - q.y) / q.wide; if (e < d) (d = e), (best = q); } return [d, best]; };

// ───── flesh
const DEEP = [0.15, 0.02, 0.03], RAW = [0.5, 0.125, 0.115], PINK = [0.71, 0.37, 0.32], PALE = [0.84, 0.63, 0.52], VIOLET = [0.34, 0.17, 0.27], BILE = [0.6, 0.48, 0.25];
const relief = (x, y) => {
  const r = hypot(x, y), a = atan2(x, y), [d] = beside(x, y), gum = smooth(2.7, 1.25, d), free = 1 - gum, out = smooth(0.045, 0.095, r), n = n3(x * 34, y * 34, 1, 5);
  // furrows that run outward, break off and begin again beside themselves; between the rims of the gums the skin is beaded
  const rows = sin(a * 17 + r * 26 + 3.4 * n) * smooth(-0.5, 0.35, n3(x * 46, y * 46, 7, 15)), bead = smooth(0.1, 0.55, n3(x * 300, y * 300, 2, 6));
  return 0.0031 * gum - 0.0014 * smooth(1.32, 1.05, d) + free * out * (0.0014 * rows + 0.0006 * bead) - 0.003 * smooth(0.075, 0.01, lip(a)) * smooth(0.045, 0.085, r) + free * 0.0012 * f2(x * 90, y * 90, 3, 7) + 0.0003 * n3(x * 420, y * 420, 3, 8);
};
const paint = (c, more) => ({ c, rough: 0.3, metal: 0, soft: 0.55, lay: 15, scl: 9, ...more }), FLESH = paint(PINK, { lay: 8, scl: 5 }), HORN = paint([0.72, 0.42, 0.13], { lay: 27, scl: 8, soft: 0.35 }), HIDE = paint([0.23, 0.25, 0.22], { lay: 8, scl: 6, soft: 0.3 });
const flesh = (t, x, y) => {
  const r = hypot(x, y), a = atan2(x, y), [d] = beside(x, y), gum = smooth(2.8, 1.35, d), n = f2(x * 26, y * 26, 5, 11), w = n3(x * 13, y * 13, 9, 13), g = n3(x * 230, y * 230, 5, 12), k = n3(x * 34, y * 34, 1, 5), rows = sin(a * 17 + r * 26 + 3.4 * k) * smooth(-0.5, 0.35, n3(x * 46, y * 46, 7, 15)), out = smooth(0.035, 0.115, r + n * 0.016);
  // liver in the middle, raw flesh round it, pink and at last almost white where the rim is thin; bruised in places, yellow in others
  let c = V.lerp(DEEP, RAW, smooth(0.016, 0.05, r + n * 0.01));
  c = V.lerp(c, PINK, out * 0.95);
  c = V.lerp(c, PALE, smooth(0.098, 0.128, r + 0.012 * n) * 0.6);
  c = V.lerp(c, VIOLET, 0.75 * smooth(0.02, 0.42, w + 0.25 * n) * smooth(0.03, 0.07, r));
  c = V.lerp(c, BILE, 0.4 * smooth(0.12, 0.5, n3(x * 21, y * 21, 3, 16) - 0.3 * w) * smooth(0.05, 0.09, r));
  // blood lies in the furrows and the gums are stretched white
  c = V.lerp(c, [0.33, 0.05, 0.07], (1 - gum) * smooth(0.25, -0.85, rows) * 0.55);
  c = V.lerp(c, V.lerp(PALE, PINK, 0.35 - 0.4 * w), gum * smooth(1.25, 1.95, d) * (0.6 + 0.3 * n));
  c = V.lerp(c, [0.4, 0.06, 0.07], gum * smooth(1.95, 1.3, d) * 0.5);
  c = V.lerp(c, [0.2, 0.02, 0.03], smooth(1.45, 1.1, d) * 0.92);
  const vein = smooth(0.06, 0.0, abs(o3(x * 44, y * 44, 4, 14))) * smooth(0.05, 0.09, r) * (1 - gum);
  c = V.lerp(c, [0.3, 0.12, 0.25], vein * 0.6);
  c = V.lerp(c, [0.22, 0.04, 0.06], smooth(0.1, 0.015, lip(a)) * smooth(0.05, 0.08, r) * 0.7);
  t.c = V.mul(c, (1 + 0.08 * g) * lerp(0.5, 1.06, smooth(0.15, 0.75, t.ao)) * lerp(1, 0.5, smooth(0.25, 0.85, t.near)));
  t.rough = clamp(0.19 + 0.1 * n + 0.07 * gum + 0.04 * g, 0.1, 0.5);
};

// ───── a strip that knows which way is out
const facing = (s, out, u = 0.1, v = 0.4) => { const e = 1e-3, p = s.at(u, v), n = V.cross(V.sub(s.at(u, v + e), p), V.sub(s.at(u + e, v), p)); return V.dot(n, out(p)) < 0 ? { ...s, turn: true } : s; };
// a wheel: rows [ring(a) → point], nu spokes. ring n: a polygon of so many corners, where a coarser wheel joins on
const wheel = (nu, rows, o) => {
  const last = rows.length - 1, corner = (f, a, n) => { if (!n) return f(a); const k = (a / TAU) * n, i = floor(k + 1e-7), t = k - i; return t < 1e-5 ? f((i * TAU) / n) : V.lerp(f((i * TAU) / n), f(((i + 1) * TAU) / n), t); };
  return { nu, nv: last, closed: true, at: (u, v) => { const x = clamp(v) * last, j = min(floor(x), last - 1), a = (u % 1) * TAU, p = corner(rows[j][0], a, rows[j][1]), q = corner(rows[j + 1][0], a, rows[j + 1][1]); return V.lerp(p, q, x - j); }, under: 0, ...o };
};

function disc() {
  const T = [0, 0.15, 0.32, 0.5, 0.68, 0.86, 1], S = [];
  S.push(facing(wheel(40, T.map((t, i) => [a => face(a, lerp(G0, rim(a), t)), i ? 0 : 20]), {
    paint: FLESH, bones: faceBones, sparse: [[0, 2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 22, 24, 26, 28, 30, 32, 34, 36, 38, 40], [0, 3, 6]],
    flat: (u, v) => { const x = v * 6, j = min(floor(x), 5), t = lerp(T[j], T[j + 1], x - j), a = u * TAU, r = lerp(G0, rim(a), t); return [sin(a) * r, cos(a) * r]; }, fine: relief,
    last: (t, u, v, side, F) => flesh(t, F[0], F[1]),
  }), () => [0, 0, 1]));
  // the lip's own thickness, rolled outward, and the back of the funnel. Flesh goes over into hide on the way
  const back = [[a => face(a, rim(a)), 0], [a => { const r = rim(a); return at3(a, r + 0.0038, faceZ(a, r) - 0.0045); }, 0], [a => { const r = rim(a); return at3(a, r - 0.001, faceZ(a, r) - 0.013); }, 0], [a => at3(a, 0.095 - 0.003 * parted(a), 0.0685), 0], [a => at3(a, 0.0635, 0.016), 20]];
  const run = [0, 0.006, 0.0155, 0.066, 0.127];
  S.push(facing(wheel(40, back, { paint: HIDE, bones: backBones, flat: (u, v) => { const x = v * 4, j = min(floor(x), 3); return [u * TAU * 0.09, lerp(run[j], run[j + 1], x - j)]; }, sparse: [[0, 2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 22, 24, 26, 28, 30, 32, 34, 36, 38, 40], [0, 2, 4]],
    fine: (x, y) => skinRelief(x / 0.09, y), last: (t, u, v, side, F) => hide(t, F[0] / 0.09, F[1]) }), p => [p[0], p[1] - Y0, 0], 0.1, 0.5));
  return S;
}
// ───── the neck: rings of muscle under slack skin. s: metres back from the rim
const EYE = 0.112, GILL = i => 0.142 + i * 0.0165;
const HOLES = [];
for (const s of [1, -1]) for (let i = 0; i < 7; i++) HOLES.push({ a: s * (PI / 2 + 0.06 + 0.02 * i), s: GILL(i), r: 0.0046 - 0.0002 * i });
const hole = (a, s) => { let d = 9; for (const q of HOLES) { const e = ((a - q.a + PI) % TAU + TAU) % TAU - PI, x = e * 0.066, y = s - q.s; d = min(d, hypot(x * 0.62, y * 1.35) / q.r); } return d; };
const eyed = (a, s) => { const e = abs(((a + PI) % TAU + TAU) % TAU - PI); return hypot((e - PI / 2 + 0.1) * 0.075, s - EYE); };
const ribs = (a, s) => { const w = s + 0.004 * sin(a * 2 + 1) + 0.0035 * abs(sin(a)) + 0.0025 * noise(cos(a) * 2, sin(a) * 2, s * 20, 41); return abs(sin((w * PI) / 0.0148)); };
function skinRelief(a, s) {
  const X = cos(a) * 0.07, Z = sin(a) * 0.07, h = hole(a, s), e = eyed(a, s), deep = smooth(0.05, 0.1, s);
  return deep * 0.0026 * ribs(a, s) ** 0.6 + (1 - deep) * smooth(0.004, 0.02, s) * 0.0014 * abs(sin(a * 28 + 1.6 * n3(X * 40, Z * 40, s * 30, 42))) + 0.0009 * f2(X * 90, Z * 90, s * 110, 43) + 0.0022 * smooth(2.0, 1.25, h) - 0.005 * smooth(1.15, 0.7, h) + 0.0035 * sqrt(max(0, 1 - (e / 0.0072) ** 2)) + 0.0016 * exp(-(((e - 0.0098) / 0.002) ** 2)) - 0.0012 * exp(-(((e - 0.0074) / 0.0009) ** 2));
}
function hide(t, a, s) {
  const X = cos(a) * 0.07, Z = sin(a) * 0.07, n = f2(X * 30, Z * 30, s * 34, 45), m = o3(X * 38, Z * 38, s * 40, 46) + 0.4 * n3(X * 90, Z * 90, s * 90, 47), g = n3(X * 260, Z * 260, s * 260, 48), belly = smooth(-0.35, -0.95, cos(a) + n * 0.2), rib = ribs(a, s), h = hole(a, s), e = eyed(a, s), raw = smooth(0.032, 0.004, s + n * 0.012);
  let c = V.lerp([0.2, 0.225, 0.225], [0.3, 0.295, 0.165], smooth(-0.3, 0.4, n));
  c = V.lerp(c, [0.062, 0.07, 0.066], smooth(0.02, 0.2, m) * 0.85); // marbled
  c = V.lerp(c, [0.56, 0.51, 0.39], belly * 0.75);
  c = V.lerp(c, [0.44, 0.17, 0.16], smooth(0.095, 0.03, s) * 0.35);
  c = V.lerp(c, V.lerp(PINK, VIOLET, 0.35 + n * 0.5), raw);
  c = V.mul(c, lerp(0.42, 1.12, rib ** 0.5) * (1 + 0.12 * g));
  c = V.lerp(c, [0.52, 0.2, 0.18], smooth(2.1, 1.3, h) * 0.75);
  c = V.lerp(c, [0.05, 0.008, 0.01], smooth(1.12, 0.75, h));
  // the eye: skin has almost closed over it
  if (e < 0.013) { c = V.lerp(c, [0.3, 0.26, 0.2], smooth(0.0125, 0.0095, e) * 0.6); c = V.lerp(c, V.lerp([0.62, 0.66, 0.62], [0.05, 0.07, 0.075], smooth(0.0034, 0.0022, e)), smooth(0.0072, 0.0066, e)); }
  t.c = V.mul(c, lerp(0.4, 1.05, smooth(0.2, 0.8, t.ao)));
  t.rough = e < 0.007 ? 0.1 : clamp(0.27 + 0.13 * n + 0.18 * (1 - rib) + 0.05 * g, 0.16, 0.7);
}
function neck() {
  const L = [[0.0635, 0.016], [0.067, -0.01], [0.0645, -0.038], [0.0675, -0.066], [0.066, -0.093], [0.058, -0.1165], [0, -0.123]], run = [0.127, 0.153, 0.181, 0.209, 0.236, 0.262, 0.32];
  return facing(wheel(20, L.map(([r, z]) => [a => at3(a, r, z), 0]), { paint: HIDE, bones: p => neckBones(p[2]), flat: (u, v) => { const x = v * 6, j = min(floor(x), 5); return [u * TAU * 0.066, lerp(run[j], run[j + 1], x - j)]; }, sparse: [[0, 2, 4, 6, 8, 10, 12, 14, 16, 18, 20], [0, 3, 5, 6]],
    fine: (x, y) => skinRelief(x / 0.066, y), last: (t, u, v, side, F) => hide(t, F[0] / 0.066, F[1]) }), p => [p[0], p[1] - Y0, 0], 0.1, 0.3);
}
// ───── the gullet, with the last of somebody's lamp in it, and the tongue: a piston with a comb of horn across its end
const EMBER = [1, 0.4, 0.09];
function gullet() {
  const L = [[0, -0.02], [0.0125, -0.016], [0.0165, 0.03], [G0, 0.076]];
  return facing(wheel(20, L.map(([r, z], i) => [i === 3 ? a => face(a, G0) : a => at3(a, r * (1 + 0.05 * sin(a * 5)), z), 0]), { glow: [1, 1, 0.55, 0.04], paint: FLESH, bones: p => (p[2] > 0.06 ? [[26, 1]] : neckBones(p[2])), flat: (u, v) => [u * 0.12, v * 0.1], far: 20,
    fine: (x, y) => 0.0016 * sin((x / 0.12) * TAU * 11 + 3 * n3(x * 50, y * 40, 1, 51)) + 0.0008 * n3(x * 200, y * 120, 1, 52),
    last(t, u, v) { const f = sin(u * TAU * 11 + 3 * n3(u * 6, v * 4, 1, 51)); t.c = V.mul(V.lerp(EMBER, V.lerp(DEEP, RAW, 0.3 + 0.35 * f), smooth(0.4, 0.95, v)), 1); t.rough = 0.22; } }), p => [-p[0], Y0 - p[1], 0], 0.1, 0.6);
}
const horn = (t, tip, x, y, k = 1) => {
  const g = n3(x * 900, y * 140, k, 61), n = n3(x * 200, y * 160, k, 62), c = V.lerp(V.lerp([0.86, 0.66, 0.3], [0.7, 0.36, 0.075], smooth(0.05, 0.4, tip + n * 0.15)), [0.085, 0.045, 0.03], smooth(0.5, 0.86, tip + n * 0.12));
  t.c = V.mul(c, (1 + 0.14 * g) * lerp(0.6, 1.08, smooth(0.15, 0.7, t.ao)));
  t.rough = clamp(0.2 + 0.08 * g + 0.08 * n, 0.12, 0.5);
};
// a comb: cusps along a line, closed at both ends. on(u) → [point, up, front]
const comb = (cusps, long, thick, on, o) => ({ nu: cusps * 2, nv: 2, us: Array.from({ length: cusps * 2 + 1 }, (_, i) => i / (cusps * 2)), under: 0, paint: HORN, flat: (u, v) => [u * cusps * 0.005, v * 0.02], far: cusps * 2,
  at: (u, v) => { const k = u * cusps * 2, i = floor(k + 1e-6), f = k - i, H = j => (j <= 0 || j >= cusps * 2 ? 0 : j & 1 ? long((j - 1) / 2) : 0.34 * min(long(j / 2 - 1), long(j / 2))), h = lerp(H(i), H(i + 1), f), end = u < 1e-6 || u > 1 - 1e-6 ? 0 : 1, [p, up, front] = on(u), w = (0.5 - v) * thick * end; return V.mad(V.mad(p, up, h * (1 - abs(v - 0.5) * 2) - 0.001 * abs(v - 0.5)), front, w - 0.25 * h * (1 - abs(v - 0.5) * 2)); },
  last: (t, u, v, side, F) => horn(t, (1 - abs(v - 0.5) * 2) * (0.35 + 0.75 * abs(sin(u * cusps * PI))), F[0], F[1], 3), ...o });
function tongue() {
  const L = [[0.009, 0.012], [0.011, 0.036], [0.0118, 0.057], [0.0095, 0.0675], [0, 0.0705]];
  return [facing(wheel(8, L.map(([r, z]) => [a => at3(a, r * (1 + 0.08 * cos(a * 2)), z), 0]), { paint: FLESH, bones: () => [[35, 1]], flat: (u, v) => [u * 0.075, v * 0.07], far: 12, fine: (x, y) => 0.0006 * sin(y * 1500) + 0.0008 * n3(x * 160, y * 160, 5, 53), last(t, u, v) { t.c = V.mul(V.lerp([0.62, 0.17, 0.15], [0.83, 0.45, 0.36], smooth(0.4, 0.85, v)), lerp(0.4, 1.05, t.ao) * (0.8 + 0.2 * sin(v * 105))); t.rough = 0.18; } }), p => [p[0], p[1] - Y0, 0], 0.1, 0.3),
    facing(comb(7, i => [0.004, 0.006, 0.0085, 0.0125, 0.0085, 0.006, 0.004][i], 0.0056, u => { const x = (u - 0.5) * 0.0195; return [[x, Y0 + 0.002 - 26 * x * x, 0.0685 - 34 * x * x], [0, 0.12, 0.99], [0, 1, 0]]; }, { bones: () => [[35, 1]], seed: 5 }), () => [0, 1, 0.2], 0.2, 0.2)];
}
// ───── teeth, gum and all. The foot of each strip spreads out in the swelling of its gum; the horn comes out of a cuff
const inward = a => [-sin(a), -cos(a), 0];
function tooth(q) {
  const p = face(q.a, q.r), e = 0.002, slant = (faceZ(q.a, q.r + e) - faceZ(q.a, q.r - e)) / (2 * e), I = inward(q.a), n = V.norm([-I[0] * -slant, -I[1] * -slant, 1]), S = V.cross(n, I), turn = hash(q.seed, 1, 2, 3) * TAU, L = q.long;
  // height, how far it leans in, radius
  const rows = q.gone ? [[-0.001, 0, 2.3], [0.0028, 0, 1.25], [0, 0, 0]] : q.big ? [[-0.0015, 0, 2.05], [0.0038, -0.0004, 1.2], [L * 0.62, L * 0.13, 0.74], [L, L * q.bend, 0]] : q.ring < 2 ? [[-0.0012, 0, 2.3], [0.003, -0.0004, 1.16], [L * 0.64, L * 0.12, 0.7], [L, L * q.bend, 0]] : q.ring === 2 ? [[-0.0012, 0, 2.25], [0.0026, -0.0004, 1.18], [L, L * q.bend, 0]] : [[-0.0008, 0, 1.35], [L, L * q.bend, 0]], nv = rows.length - 1, bare = nv === 1, gum = bare ? 0.12 : 1 / nv, b = onFace(q.a, q.r), nu = q.gone ? 5 : q.nu;
  return facing({ nu, nv: q.gone ? 2 : nv, closed: true, under: 0, paint: HORN, soft: 0.45, bones: () => b, seed: q.seed % 40, far: 0, sparse: q.ring > 2 ? [[0], [0]] : q.big ? [[0, 2, 4, 5], [0, 2, 3]] : q.nu === 5 ? [[0, 2, 4, 5], [0, nv]] : [[0, 1, 3, 4], [0, nv]], tooth: true,
    at: (u, v) => { const x = clamp(v) * nv, j = min(floor(x), nv - 1), f = x - j, [h, l, r] = [0, 1, 2].map(i => lerp(rows[j][i], rows[j + 1][i], f)), a = u * TAU + turn, R = r * q.wide; return V.mad(V.mad(V.mad(p, n, h), I, l + cos(a) * R), S, sin(a) * R * 0.94); },
    flat: (u, v) => [u * q.wide * 6 + q.seed * 0.02, v * (L + 0.006)],
    fine: (x, y, u, v) => 0.00025 * n3(x * 1300, y * 90, 2, 63) * smooth(gum, gum + 0.1, v),
    last(t, u, v, side, F) {
      const g = n3(F[0] * 500, F[1] * 500, 3, 64), k = v / gum - (bare || q.gone ? 0 : 0.34 * smooth(1, 1.3, v / gum) + 0.05 * n3(u * 7, q.seed, 1, 66) * smooth(0.8, 1, v / gum));
      // the foot of the gum is the disc itself, so that nobody sees where one ends
      if (k < 1 && !bare && !q.gone) { const c0 = t.ao; flesh(t, t.p[0], t.p[1] - Y0); t.c = V.lerp(t.c, V.mul(PALE, (0.92 + 0.12 * g) * lerp(0.55, 1.05, smooth(0.15, 0.7, c0))), smooth(0.35, 0.8, k) * 0.6); t.rough = 0.2; }
      else if (q.gone) { flesh(t, t.p[0], t.p[1] - Y0); t.c = V.lerp(t.c, [0.12, 0.01, 0.015], smooth(0.9, 1.3, v * 2)); t.rough = 0.2; }
      else horn(t, (v - gum * 1.2) / (1 - gum * 1.2), F[0], F[1], q.seed);
      // a line of blood where the horn comes out
      if (!q.gone) t.c = V.lerp(t.c, [0.2, 0.015, 0.02], 0.85 * smooth(0.12, 0.03, bare ? v : abs(k - 1.03)));
    } }, x => V.sub(x, V.mad(p, n, 0.001)), 0.05, 0.25 * gum);
}
const plates = () => [
  facing(comb(3, i => [0.0125, 0.0165, 0.0135][i], 0.0085, u => { const a = lerp(-0.52, 0.52, u); return [face(a, 0.0275), V.norm([-sin(a) * 0.42, -cos(a) * 0.42, 1]), [sin(a), cos(a), 0]]; }, { bones: () => [[26, 1]], seed: 6 }), p => [p[0], p[1] - Y0, 0.3], 0.3, 0.2),
  facing(comb(7, i => [0.009, 0.0115, 0.0125, 0.014, 0.012, 0.0118, 0.0095][i], 0.008, u => { const a = PI + lerp(-0.86, 0.86, u); return [face(a, 0.028), V.norm([-sin(a) * 0.42, -cos(a) * 0.42, 1]), [sin(a), cos(a), 0]]; }, { bones: () => [[26, 1]], seed: 7 }), p => [p[0], p[1] - Y0, 0.3], 0.3, 0.2),
];
// ───── the fringe: feelers round the rim, with which it finds you. Long ones that curl and short ones between them
function fringe() {
  const out = [], n = 52;
  for (let i = 0; i < n; i++) {
    const h = k => hash(i, k, 7, 71), a = TAU * ((i + 0.5 + 0.5 * (h(1) - 0.5)) / n), r = rim(a), tall = i & 1, long = tall ? 0.017 + 0.009 * h(2) : 0.0085 + 0.005 * h(2), wide = tall ? 0.0115 + 0.003 * h(3) : 0.0095 + 0.003 * h(3), p = at3(a, r + 0.0008, faceZ(a, r) - (tall ? 0.0035 : 0.0012)), O = V.mul(inward(a), -1), T = [cos(a), -sin(a), 0], fwd = (tall ? 0.15 : 0.6) + 0.75 * h(4), aside = (h(5) - 0.5) * (tall ? 0.024 : 0.009), b = mix(1, a, [[26, 0]]), W = [1, 0.62 + 0.16 * h(7), 0.2];
    out.push(facing({ nu: 1, nv: 2, under: 1, paint: FLESH, soft: 0.8, bones: () => b, seed: i % 40, flat: (u, v) => [(u - 0.5) * wide * 2 + i * 0.03, v * long], sparse: [[0, 1], [0, 2]],
      at: (u, v) => { const x = v * 2, j = min(floor(x), 1), w = lerp(W[j], W[j + 1], x - j) * wide * 0.5; return V.mad(V.mad(V.mad(p, T, (u * 2 - 1) * w + aside * v * v), O, long * v * (1 - 0.35 * v * fwd)), [0, 0, 1], long * fwd * v * v + 0.0012 * v); },
      fine: (x, y, u, v) => 0.0007 * sin(u * PI) + 0.0003 * sin(v * long * 2600),
      last(t, u, v, side) { t.c = V.lerp(V.lerp([0.6, 0.24, 0.23], PINK, h(6) * 0.8), [0.93, 0.8, 0.7], smooth(0.1, 0.75, v) * 0.85).map(c => c * lerp(0.6, 1.05, t.ao) * (side ? 0.72 : 1) * (0.9 + 0.1 * sin(v * long * 2600))); t.c = V.lerp(t.c, [0.42, 0.09, 0.13], smooth(0.22, 0.05, abs(u - 0.5)) * smooth(0.95, 0.3, v) * 0.45); t.rough = 0.17; } }, () => [0, 0, 1], 0.4, 0.3));
  }
  return out;
}

// vertices that lie on one another share one normal, so that no seam shows where two strips meet; a tooth stands in its gum the same way
export function sewn(m, open = 0.55) {
  const map = new Map(), n = m.lay.length, key = i => [0, 1, 2].map(k => Math.round(m.pos[i * 3 + k] * 2e4)).join();
  for (let i = 0; i < n; i++) { const k = key(i); map.has(k) ? map.get(k).push(i) : map.set(k, [i]); }
  for (const L of map.values()) {
    if (L.length < 2) continue;
    const N = L.map(i => [m.nrm[i * 3], m.nrm[i * 3 + 1], m.nrm[i * 3 + 2]]);
    L.forEach((i, a) => { const s = N.reduce((e, q) => (V.dot(q, N[a]) > open ? V.add(e, q) : e), [0, 0, 0]); m.nrm.set(V.norm(s), i * 3); });
  }
  return m;
}
export const fine = 1.3, mm = 1.5;
export const bones = B;
// how the lips stand when it is shut in the helm, for the camera: each turned about the line across its own root
const shut = deg => Object.fromEntries(Array.from({ length: 8 }, (_, i) => {
  const a = i * EIGHTH, q = (deg * PI) / 180, [x, y] = [cos(a), -sin(a)], c = cos(q), s = sin(q), M = [[c + x * x * (1 - c), x * y * (1 - c), y * s], [x * y * (1 - c), c + y * y * (1 - c), -x * s], [-y * s, x * s, c]];
  return [27 + i, [-Math.asin(clamp(M[1][2], -1, 1)), atan2(M[0][2], M[2][2]), atan2(M[1][0], M[1][1])].map(v => (v * 180) / PI)];
}));
export const poses = { shut: shut(80), half: shut(38) };
export const list = () => [...disc(), neck(), gullet(), ...tongue(), ...TEETH.map(tooth), ...plates(), ...fringe()];
export default () => {
  const L = list(), m = sewn(strips(L, { cell: 0.0036, far: 0.05, grain: 0.0024, reach: 0.02, tris2: 600 }));
  for (let i = 0; i < m.lay.length; i++) { const s = L[Math.round(m.par[i * 3 + 2]) & 4095]; if (s.glow) m.mat[i * 4 + 2] = s.glow[Math.round(m.par[i * 3 + 1] * s.nv)]; }
  for (let i = 0; i < m.lay.length; i++) if (L[Math.round(m.par[i * 3 + 2]) & 4095].tooth && m.par[i * 3 + 1] < 1e-6 && L[Math.round(m.par[i * 3 + 2]) & 4095].nv > 1) { const x = m.pos[i * 3], y = m.pos[i * 3 + 1] - Y0, a = atan2(x, y), r = hypot(x, y), k = 0.003, f = (faceZ(a, r + k) - faceZ(a, r - k)) / (2 * k), g = (faceZ(a + 0.03, r) - faceZ(a - 0.03, r)) / (0.06 * r); m.nrm.set(V.norm([-sin(a) * f - cos(a) * g, -cos(a) * f + sin(a) * g, 1]), i * 3); }
  m.idx2 = m.idx2.filter((_, k) => { const q = [0, 1, 2].map(j => { const i = m.idx2[k - (k % 3) + j] * 3; return [m.pos[i], m.pos[i + 1], m.pos[i + 2]]; }); return V.len(V.cross(V.sub(q[1], q[0]), V.sub(q[2], q[0]))) > 1e-9; });
  console.log(`  maw: ${m.idx.length / 3} near, ${m.idx2.length / 3} far, ${m.lay.length} vertices`);
  return m;
};

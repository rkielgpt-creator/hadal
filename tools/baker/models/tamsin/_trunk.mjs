// Tamsin's trunk, what its two halves share
import { HIDE, IRON, J, LAY, V, abs, atan2, cells, clamp, clothOf, cos, fbm, field, hypot, lerp, max, min, mix, noise, sin, smooth, sqrt, stain } from './_rig.mjs';

export const D = J.drum, C = J.chest, R = 0.172;
// the belly's plan is a little wider than it is deep
const DX = [[0, 0.345], [0.5, 0.405], [1, 0.352]], prof = t => (t < 0.5 ? lerp(DX[0][1], DX[1][1], smooth(0, 0.5, t)) : lerp(DX[1][1], DX[2][1], smooth(0.5, 1, t))), Y0 = 1.43, Y1 = 1.995;
export const FLAT = 0.93;
export const wall = (x, y, z) => (hypot(x, (z + 0.03) / FLAT) - prof(clamp((y - Y0) / (Y1 - Y0)))) * 0.95; // metres from the plain side of the drum
export const side = (a, y, out = 0) => {
  const r = prof(clamp((y - Y0) / (Y1 - Y0))) + out;
  return [sin(a) * r, y, cos(a) * r * FLAT - 0.03];
};
// iron that has been near white heat keeps the colours of it: straw, then purple, then blue
export const HOT = mix(IRON, { look: (t, x, y, z) => {
  IRON.look(t, x, y, z);
  if (z < 0) return;
  const r = hypot(x, y - 1.72) + 0.018 * noise(x * 14, y * 14, z * 14, 5), k = (a, b, c) => smooth(a, b, r) * smooth(c, b, r), w = (0.35 + 0.65 * smooth(0.3, 0.9, t.ao)) * (1 - 0.6 * smooth(0.1, 0.5, fbm(x * 9, y * 9, z * 9, 3, 2)));
  for (const [q, c] of [[k(0.18, 0.235, 0.29), [0.42, 0.25, 0.09]], [k(0.245, 0.285, 0.325), [0.24, 0.09, 0.17]], [k(0.285, 0.33, 0.4), [0.09, 0.14, 0.27]]]) for (let i = 0; i < 3; i++) t.c[i] = lerp(t.c[i], c[i], q * w * 0.75);
  // and soot over the mouth, where it breathes
  const s = smooth(0.13, 0.02, abs(x) + 0.03 * noise(x * 20, y * 9, 3)) * smooth(1.88, 1.95, y) * 0.9;
  for (let i = 0; i < 3; i++) t.c[i] = lerp(t.c[i], [0.014, 0.012, 0.012][i], s);
} });
export const BRICK = { c: [0.4, 0.2, 0.11], rough: 0.9, lay: LAY.stone, scl: 6, tone: stain(0.6, 24, 5), fine: (x, y, z) => 0.0016 * fbm(x * 70, y * 70, z * 70, 2, 4), look: t => { const k = smooth(0.1, -0.5, t.edge) * 0.8; for (let i = 0; i < 3; i++) t.c[i] *= 1 - k; } };
export const LINEN = clothOf([0.42, 0.365, 0.285], { f: 1100, burn: (x, y, z) => {
  // sparks: a hole each, with a brown rim
  const [a, , id] = cells(x * 15, y * 15, z * 15, 12);
  return id > 0.5 ? smooth(0.17 + 0.12 * (id - 0.5), 0.05, a) : 0;
}, print: (t, x, y, z) => {
  // sweat down the middle, soot from below
  const w = smooth(0.16, 0.05, abs(x) + 0.03 * noise(x * 9, y * 9, z * 9, 5)) * smooth(2.12, 2.3, y) * 0.5, s = smooth(2.24, 2.08, y + 0.07 * noise(x * 11, y * 11, z * 11, 8) + 2 * max(0, abs(x) - 0.34)) * 0.72;
  for (let i = 0; i < 3; i++) t.c[i] = lerp(t.c[i] * (1 - w * [0.35, 0.4, 0.5][i]), [0.05, 0.042, 0.038][i], s);
} });
export const PLEAT = mix(HIDE, { c: [0.1, 0.05, 0.03], rough: 0.6 });
// a strap follows the body g where a plane goes through it: n·p = c, half-width w, thickness h
export const strap = (g, n, c, w, h, o) => {
  const q = V.norm(n), at = (x, y, z) => {
    const d = g.d(x, y, z), e = abs(q[0] * x + q[1] * y + q[2] * z - c) - w, f = abs(d - h * 0.4) - h, X = max(e, 0), Y = max(f, 0);
    return (min(max(e, f), 0) + sqrt(X * X + Y * Y)) * 0.85;
  };
  return field([...g.around], at, { k: 0.003, paint: HIDE, ...o });
};

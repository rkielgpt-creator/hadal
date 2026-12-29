// Her mask: one sleeping face in two halves of living shell, hinged at the temples (bones 26 and 27). A face is planes and edges, and balls melted together make a doll
// of it, so this one is a map: how far forward the skin lies at every place, laid out feature by feature in centimetres of a person's face, eyes at 0, the root of
// the nose at 0. The shell is what lies between that map and a second one behind it, where her own nose and lids stand hollow, and the drowned sleep under the nacre.
import { Group, V, ball, clamp, cut, fbm, field, lerp, limb, noise, only, smooth } from '../../sdf.mjs';
import { make, sheet, join } from '../../mesh.mjs';
import { B, LAY, NACRE } from './frame.mjs';
const { abs, atan2, cos, exp, floor, hypot, max, min, sin, sqrt, sign, PI } = Math;

export const fine = 3;
export const S = 0.0303, EYE = 4.465, ROOT = 0.157; // a centimetre of a face in metres of hers, the height of her eyes, how far forward the root of the nose is
export const into = ([x, y, z]) => [x / S, (y - EYE) / S, (z - ROOT) / S], out = (x, y, z) => [x * S, EYE + y * S, ROOT + z * S];

// ───── small tools for heights
export const smax = (a, b, k) => { const h = max(k - abs(a - b), 0) / k; return max(a, b) + h * h * k * 0.25; };
export const smin = (a, b, k) => -smax(-a, -b, k);
export const bell = (x, y, rx, ry = rx, a = 0) => { const c = cos(a), s = sin(a), u = (x * c + y * s) / rx, v = (y * c - x * s) / ry; return exp(-(u * u + v * v)); };
const line = (d, w) => exp(-((d / w) ** 2));
// a round cap by the square of how far out one is, 1 at its foot; past that it goes on down, so that nothing shows where it ends
export const cap = q => (q < 0.64 ? sqrt(1 - q) : 0.6 - (q - 0.64) * 0.8333);
// a smooth line through [[t, value], …], t rising; past its ends it goes on level
export const through = T => {
  const n = T.length, m = T.map((p, i) => { const a = T[max(i - 1, 0)], b = T[min(i + 1, n - 1)]; return (b[1] - a[1]) / (b[0] - a[0] || 1); });
  return t => {
    if (t <= T[0][0]) return T[0][1];
    if (t >= T[n - 1][0]) return T[n - 1][1];
    let i = 0;
    while (t > T[i + 1][0]) i++;
    const h = T[i + 1][0] - T[i][0], u = (t - T[i][0]) / h, v = u * u, w = v * u;
    return (2 * w - 3 * v + 1) * T[i][1] + (w - 2 * v + u) * h * m[i] + (3 * v - 2 * w) * T[i + 1][1] + (w - v) * h * m[i + 1];
  };
};

// ───── the face, as heights
// what is left of a head without its features: every level is a rounded oblong, wide W, its front at Z, squarer where N is larger
const W = through([[-12, 0.6], [-11.2, 1.7], [-10.7, 3.0], [-10, 3.95], [-9, 4.85], [-8, 5.42], [-7, 5.78], [-6, 6.05], [-5, 6.3], [-4, 6.52], [-3, 6.75], [-1.5, 6.92], [0, 6.92], [2, 6.95], [3.5, 6.9], [5, 6.72], [6, 6.45], [7, 6.1], [8, 5.6], [9, 4.9]]);
const Z = through([[-12, -7.5], [-11.4, -4.2], [-11.1, -2.1], [-10.8, -0.75], [-10.4, 0.1], [-9.9, 0.42], [-9.3, 0.5], [-8.6, 0.52], [-7.8, 0.72], [-7, 0.92], [-6.3, 1.0], [-5.5, 0.95], [-4.7, 0.78], [-4, 0.56], [-3, 0.4], [-2, 0.32], [-1, 0.27], [0, 0.27], [1, 0.45], [2, 0.7], [3, 0.8], [4, 0.74], [5, 0.5], [6, 0.05], [7, -0.6], [8, -1.6], [9, -3]]);
const N = through([[-11, 1.9], [-9, 1.85], [-7, 1.9], [-5, 2.0], [-3, 2.18], [-1, 2.36], [1, 2.45], [3, 2.42], [6, 2.25], [8, 2.15]]);
export const bare = (a, y) => { const w = W(y), n = N(y), t = a / w; return t >= 0.999 ? -6 - (a - w) * 6 : -6 + (Z(y) + 6) * (1 - t ** n) ** (1 / n); };
// the lines of the features, by how far out they are
const BROW = through([[0.5, 0.5], [0.9, 1.1], [1.5, 1.62], [2.5, 1.95], [3.4, 1.98], [4.3, 1.66], [5.0, 1.0], [5.6, 0]]), BAG = through([[1.0, -0.3], [1.5, -0.95], [2.2, -1.4], [3.2, -1.62], [4.2, -1.35], [5.0, -0.75], [5.5, 0]]);
export const LASH = through([[-1.66, -0.22], [-1.25, -0.5], [-0.65, -0.79], [0, -0.91], [0.65, -0.84], [1.25, -0.58], [1.65, -0.27], [1.95, -0.08]]);
const FOLD = through([[-1.7, 0.5], [-1.1, 0.88], [-0.35, 1.1], [0.4, 1.12], [1.1, 0.92], [1.7, 0.5], [2.2, 0.05]]), POUCH = through([[-1.6, -0.55], [-0.9, -1.28], [0, -1.6], [0.9, -1.5], [1.7, -1.0]]);
export const MOUTH = through([[0, -6.83], [0.4, -6.72], [0.95, -6.7], [1.6, -6.78], [2.3, -6.83]]), BOW = through([[0, -6.05], [0.42, -5.82], [0.85, -5.96], [1.4, -6.28], [1.9, -6.62], [2.3, -6.81]]), LIP = through([[0, -7.86], [0.7, -7.84], [1.2, -7.6], [1.7, -7.2], [2.1, -6.97], [2.3, -6.85]]);
const BRIDGE = through([[-5.2, 0], [-4.8, 1.2], [-4.5, 1.98], [-4.2, 2.42], [-3.8, 2.62], [-3.2, 2.36], [-2.5, 1.9], [-1.5, 1.27], [-0.6, 0.8], [0.3, 0.52], [1, 0.55], [1.6, 0.55], [2.4, 0.3]]), FOOT = through([[-5, 0.32], [-4.7, 0.42], [-4.4, 0.8], [-4, 1.3], [-3, 1.42], [-2, 1.28], [-1, 1.12], [0, 0.98], [1, 0.92], [2, 0.9]]), CREST = through([[-4.2, 0.4], [-3.5, 0.36], [-2, 0.24], [-0.6, 0.26], [0.5, 0.42], [2, 0.7]]);
export const EYEX = 3.15;
// a: how far from the middle, y: height. Eyes shut, mouth about to say hush. more: { old 0..1, shut } for the one behind it
export function features(a, y, o = {}) {
  const old = o.old === undefined ? 0.3 : o.old, low = o.nose === undefined ? 1 : o.nose;
  let h = bare(a, y);
  if (a > 6.6 || y < -11 || y > 8.8) return h;
  // cheekbone, the hollow under it, the apple of the cheek, the temple, the mound the teeth make
  h += 0.4 * bell(a - 4.3, y + 2.35, 1.75, 0.95, 0.32) - (0.42 + 0.3 * old) * bell(a - 4.15, y + 5.5, 1.35, 1.75, 0.35) + 0.16 * bell(a - 2.75, y + 3.15, 1.05, 1.0) - (0.2 + 0.25 * old) * bell(a - 5.9, y - 2.1, 1.1, 1.8);
  h += 0.22 * bell(a, y + 6.6, 2.3, 1.5) + 0.09 * bell(a - 2.1, y - 4.6, 1.5, 1.3) + 0.12 * bell(a - 4.7, y + 7.9, 1.0, 0.9);
  // the hollow of the eye: a crisp rim above, where the brow runs down into the nose, a soft one below
  const rim = BROW(a), sock = smooth(-0.2, 1.0, rim - y) * smooth(-0.2, 1.3, y - BAG(a)) * smooth(0.6, 1.9, a) * smooth(5.9, 4.2, a);
  h += 0.13 * line(y - rim - 0.42, 0.42) * smooth(0.9, 2, a) * smooth(5.8, 4.8, a);
  h -= sock * lerp(0.86, 0.4, smooth(1.5, 3.6, a)) * lerp(1, o.eye ? 1.25 : 1, 1);
  // nose: the bridge falls to its sides as a roof does, rounded at the ridge and at its foot
  const u = a - EYEX;
  if (y > -5.3 && y < 2.6 && a < 2.6) {
    const zb = BRIDGE(y) * low, f = FOOT(y), r = CREST(y), side = bare(f, y) - sock * 0.4, m = (zb - side) / (sqrt(f * f + r * r) - r);
    if (m > 0) h = lerp(h, smax(h, zb - m * (sqrt(a * a + r * r) - r), 0.3), smooth(2.6, 1.9, a) * smooth(2.6, 1.0, y) * smooth(0, 0.4, zb - side));
    // its end: a soft ball drawn a little downward, and the wings, each set off by its groove
    const q = (a / 1.0) ** 2 + ((y + 3.66) / 0.98) ** 2;
    h = smax(h, (1.62 + 0.98 * cap(q)) * low, 0.5);
    const w = hypot((a - 1.08) / 0.62, (y + 3.98) / 0.7), wz = (0.45 + 1.08 * cap(w * w)) * lerp(1, low, 0.7);
    h -= 0.1 * exp(-((w - 1.14) ** 2) / 0.028) * smooth(0.85, 1.4, a + 0.4 * (y + 4.2)) * smooth(-4.8, -4.3, y);
    h = smax(h, wz, 0.3);
    h -= (o.breath || 0.8) * smooth(1.0, 0.45, hypot(((a - 0.56) * 0.92 + (y + 4.42) * 0.39) / 0.36, ((y + 4.42) * 0.92 - (a - 0.56) * 0.39) / 0.17));
  }
  // the groove of the lip and its two low banks
  const ph = smooth(-4.75, -5.05, y) * smooth(-6.05, -5.75, y), bank = lerp(0.34, 0.45, smooth(-4.9, -5.9, y));
  h += ph * (0.055 * line(a - bank, 0.2) - 0.075 * line(a, 0.26));
  // from the wing of the nose past the corner of the mouth: the years
  if (y < -3.8 && y > -8.2) { const d = a - lerp(1.85, 3.05, smooth(-4, -7, y)) + 0.1 * sin(y * 2); h += (0.05 + 0.13 * old) * smooth(-0.12, 0.14, d) * exp(-max(d, 0) / 0.9) * smooth(-3.8, -4.6, y) * smooth(-7.6, -6.4, y); }
  // the mouth
  if (a < 3.9 && y < -5.2 && y > -8.6) {
    const c = clamp(a / 2.32), ym = MOUTH(a), yu = BOW(a), yl = LIP(a), side = (1 - c * c) ** 0.8, end = smooth(2.42, 2.1, a);
    const t = (y - ym) / max(yu - ym, 0.02), b = (ym - y) / max(ym - yl, 0.02);
    if (t >= 0) h += side * (t < 1 ? 0.1 + 0.42 * sin(PI * t ** 0.58) ** 0.7 * (1 - 0.3 * t) : 0.1 * exp(-(((y - yu) / 0.12) ** 2)));
    else h += side * (b < 1 ? 0.05 + (0.46 + 0.05 * line(a - 0.6, 0.45)) * sin(PI * b ** 0.72) ** 0.7 * (1 - 0.2 * b) : 0.05 * exp(-(((y - yl) / 0.16) ** 2)));
    h -= (o.shut || 0.3) * line(y - ym, lerp(0.085, 0.05, c)) * end;
    h -= 0.15 * bell(a - 2.42, y + 6.76, 0.3, 0.26) - 0.07 * bell(a - 2.95, y + 6.9, 0.45, 0.8);
  }
  // the crease under it, and a small full chin
  h += 0.4 * bell(a, y + 9.7, 1.45, 1.0) - 0.26 * bell(a, y + 8.42 - 0.1 * a * a, 1.7, 0.36);
  // the eye under its lids
  if (abs(u) < 2.4 && abs(y) < 2.2) {
    const q = (u / (u < 0 ? 1.62 : 1.7)) ** 2 + ((y - 0.02) / 1.36) ** 2, k = smooth(-1.75, -1.4, u) * smooth(2.0, 1.6, u);
    if (o.eye) h = o.eye(h, u, y, q);
    else {
      h = smax(h, -1.5 + 1.42 * cap(q), lerp(0.3, 0.75, smooth(-0.6, 0.6, y)));
      const d = y - LASH(u);
      h += k * (0.15 * smooth(-0.03, 0.04, d) * exp(-max(d, 0) / 0.9) - 0.09 * exp(-((d + 0.05) ** 2) / 0.006) * (d < 0.01 ? 1 : 0) + 0.03 * line(d - 0.12, 0.08));
      const f = y - FOLD(u), e = smooth(-1.6, -0.9, u) * smooth(2.2, 1.3, u);
      h += e * (-0.06 * line(f, 0.1) + 0.07 * smooth(-0.02, 0.2, f) * exp(-max(f, 0) / 0.4));
      const p = y - POUCH(u);
      h += smooth(-1.6, -1, u) * smooth(1.8, 1.2, u) * (-0.045 * line(p, 0.12) + 0.04 * smooth(0, 0.2, p) * exp(-max(p, 0) / 0.3)) * (0.5 + old);
    }
  }
  return h;
}

// ───── a map of heights that can be asked anywhere: d(x, y, z) in metres, in front of it is outside
const CELL = 0.033, X0 = -7.6, Y0 = -12.3, NX = 462, NY = 640;
export class Map2 {
  constructor(f) {
    this.a = f instanceof Float32Array ? f : new Float32Array(NX * NY);
    if (f !== this.a) for (let j = 0, i = 0; j < NY; j++) for (let q = 0; q < NX; q++, i++) this.a[i] = f(X0 + q * CELL, Y0 + j * CELL, i);
  }
  // through the nine points round a place, each pulling a little: the slopes come out without corners, or a polished face would show the grid
  at(x, y) {
    const u = clamp((x - X0) / CELL, 1, NX - 2.001), v = clamp((y - Y0) / CELL, 1, NY - 2.001), i = floor(u + 0.5), j = floor(v + 0.5), f = u - i, g = v - j, k = j * NX + i, a = this.a;
    const l = 0.5 * (0.5 - f) ** 2, r = 0.5 * (0.5 + f) ** 2, m = 1 - l - r, d = 0.5 * (0.5 - g) ** 2, t = 0.5 * (0.5 + g) ** 2, row = q => a[q - 1] * l + a[q] * m + a[q + 1] * r;
    return row(k - NX) * d + row(k) * (1 - d - t) + row(k + NX) * t;
  }
  steep(x, y) {
    if (!this.s) this.s = new Map2((X, Y) => { const e = CELL * 1.5; return sqrt(1 + ((this.at(X + e, Y) - this.at(X - e, Y)) / (2 * e)) ** 2 + ((this.at(X, Y + e) - this.at(X, Y - e)) / (2 * e)) ** 2); });
    return this.s.at(x, y);
  }
  d(x, y, z) {
    const X = x / S, Y = (y - EYE) / S;
    return ((z - ROOT) / S - this.at(X, Y)) / this.steep(X, Y) * S;
  }
}
// the same on both sides, worked out once
export const mirrored = f => { const h = new Float32Array(NX * NY); for (let j = 0; j < NY; j++) for (let q = NX >> 1; q < NX; q++) { const x = X0 + q * CELL, v = f(abs(x), Y0 + j * CELL); h[j * NX + q] = v; const p = Math.round((-x - X0) / CELL); if (p >= 0) h[j * NX + p] = v; } for (let j = 0; j < NY; j++) { const p = NX >> 1; h[j * NX + p - 1] = h[j * NX + p]; } return new Map2(h); };

// ───── the shell
let BARE = null, SHELL = null;
export const sleeping = () => (BARE ||= mirrored((a, y) => features(a, y)));
// where the shell ends: forward at the temples, where it hangs, further back at jaw and brow
export const RIM = through([[-11.6, -1.9], [-10.6, -2.3], [-9, -2.9], [-6, -2.95], [-3, -2.45], [-1.5, -2.15], [0, -2.15], [3, -2.5], [6, -2.4], [7.6, -1.75], [8.6, -1.3]]);
const PEARLS = [[1.42, 5.02, 0.4], [2.42, 4.86, 0.36], [3.36, 4.58, 0.31], [4.2, 4.18, 0.26], [-1.42, 5.02, 0.4], [-2.42, 4.86, 0.35], [-3.36, 4.58, 0.32], [-4.2, 4.18, 0.25]], GREAT = [0.62, 4.42, 0.56];
// tears of nacre: [side × how far out, height, radius]
const TEARS = [[2.72, -1.95, 0.15], [2.6, -2.62, 0.2], [2.66, -3.5, 0.26], [-3.3, -2.35, 0.23]];
// whoever sleeps in it: [how far out, height, size, turned, how deep, face or whole body]
const SLEEPERS = {
  1: [[2.35, 5.3, 2.7, 0.5, -0.9, 1], [4.55, 3.1, 2.3, -0.7, 0, 0], [5.1, 0.6, 1.5, 1.9, 0.2, 1], [2.75, -4.5, 2.0, 0.5, 0, 0], [4.2, -6.2, 2.3, -0.5, -0.7, 1], [2.1, -9.0, 1.9, 2.5, 0, 0], [0.95, -6.5, 1.1, -0.35, 0.5, 1], [4.35, 6.5, 1.25, 0.3, 0.2, 1], [1.35, 2.3, 1.35, -1.2, 0.3, 1]],
  [-1]: [[2.3, 3.6, 2.2, -0.4, 0, 0], [3.4, 6.0, 2.3, -0.75, -0.7, 1], [5.05, 2.0, 1.6, 0.4, 0, 0], [4.7, -5.0, 2.2, 0.6, 0, 0], [2.4, -5.3, 2.4, 0.2, -0.9, 1], [2.6, -8.9, 1.9, -0.8, -0.3, 1], [1.1, 6.9, 1.3, 1.4, 0.3, 1], [0.95, -8.0, 1.0, 0.9, 0.55, 1]],
};
export const SCAR = [3.95, -1.75, 0.98, 1.4]; // where the muscle held it shut
// one of them lying curled up like a child, head and knees together, as height over the shell. A figure one long
const seg = (u, v, a, b, c, d, r0, r1) => { const x = c - a, y = d - b, t = clamp(((u - a) * x + (v - b) * y) / (x * x + y * y)), r = lerp(r0, r1, t), e = ((u - a - x * t) ** 2 + (v - b - y * t) ** 2) / (r * r); return e < 1 ? r * sqrt(1 - e) : -0.02 * e; };
const curled = (u, v) => {
  let h = -1;
  const put = (q, k = 0.03) => (h = smax(h, q, k));
  put(seg(u, v, -0.06, 0.2, -0.23, 0.02, 0.13, 0.15)); // back
  put(seg(u, v, -0.23, 0.02, -0.14, -0.25, 0.15, 0.16), 0.05);
  put(seg(u, v, -0.12, -0.26, 0.2, -0.02, 0.125, 0.085)); // thigh
  put(seg(u, v, 0.2, -0.02, 0.06, -0.36, 0.075, 0.05), 0.012); // shin
  put(seg(u, v, 0.06, -0.36, 0.2, -0.39, 0.05, 0.035), 0.02);
  put(seg(u, v, 0.03, 0.34, 0.09, 0.36, 0.155, 0.13), 0.02); // head
  put(seg(u, v, 0.0, 0.17, 0.2, 0.1, 0.06, 0.05), 0.012); // arm, and the hand under the cheek
  put(seg(u, v, 0.2, 0.1, 0.19, 0.25, 0.045, 0.05), 0.012);
  return h;
};
// growth: curves that follow the rim of each half and end in the seam. How far out from the middle, 0 at the nose, about 1 at the rim
const age = (x, y) => hypot(x / 6.6, (y + 1.4) / (y > -1.4 ? 9.7 : 9.9));
const flake = (x, y) => {
  // where layers have come off: over her left brow, at the right temple, along the jaw. 0 whole, 1 and 2 the older shell
  const n = 0.5 * noise(x * 1.1, y * 1.1, 3, 5) + 0.25 * noise(x * 2.7, y * 2.7, 3, 6) + 0.12 * noise(x * 6, y * 6, 3, 7), k = max(1.15 * bell(x - 4.3, y - 2.95, 1.25, 0.8, -0.35), 1.1 * bell(x + 5.35, y - 1.3, 0.7, 1.5), 1.05 * bell(x - 3.9, y + 8.7, 1.7, 0.7, 0.65), 0.9 * bell(x + 3.2, y + 9.7, 1.1, 0.5, -0.7), 0.85 * bell(x + 1.9, y - 7.0, 0.9, 0.5));
  return k + n * 0.75;
};
const CRACKS = [[[5.9, 1.9], [5.1, 2.25], [4.5, 1.95], [3.9, 2.7], [3.2, 3.05], [2.6, 3.9], [2.2, 4.1]], [[4.5, 1.95], [4.35, 1.2], [4.6, 0.5]], [[3.2, 3.05], [2.9, 2.6]], [[5.1, 2.25], [5.0, 3.3], [4.6, 4.0]]];
const near = (x, y, L) => { let d = 9; for (const l of L) for (let i = 0; i + 1 < l.length; i++) { const [a, b] = l[i], c = l[i + 1][0] - a, e = l[i + 1][1] - b, t = clamp(((x - a) * c + (y - b) * e) / (c * c + e * e)); d = min(d, hypot(x - a - c * t, y - b - e * t)); } return d; };
// lashes and brows, cut with a graver and filled with black: [from, to, width]
const strokes = () => {
  const L = [];
  for (const s of [1, -1]) {
    for (let i = 0; i < 12; i++) { const u = -1.3 + i * 0.262 + 0.05 * noise(i * 3.1, s, 1, 3), y = LASH(u), l = 0.42 + 0.2 * sin(PI * (i + 1) / 13) + 0.1 * noise(i * 1.7, s, 2, 3); L.push([s * (EYEX + u), y - 0.02, s * (EYEX + u + 0.26 * u * l * 1.3), y - l * (1 - 0.14 * u * u * 0.6), 0.055]); }
    for (let i = 0; i < 12; i++) { const a = 1.35 + i * 0.315, y = 0.5 + BROW(a) + 0.05 * noise(i * 2.3, s, 5, 3), l = 0.62 - 0.012 * i, k = lerp(1.15, 0.12, i / 11); L.push([s * a, y - 0.14 * (1 - i / 11), s * (a + l * cos(k)), y + l * sin(k) * 0.75, 0.062 - i * 0.0018]); }
  }
  return L;
};
export function shellMaps() {
  if (SHELL) return SHELL;
  const F = sleeping(), L = strokes(), ink = new Map2(new Float32Array(NX * NY)), off = new Map2(new Float32Array(NX * NY)), H = new Map2(F.a.slice()), n = NX;
  for (const [a, b, c, d, w] of L) {
    const lo = [min(a, c) - 0.2, min(b, d) - 0.2], hi = [max(a, c) + 0.2, max(b, d) + 0.2];
    for (let j = floor((lo[1] - Y0) / CELL); j <= (hi[1] - Y0) / CELL; j++) for (let i = floor((lo[0] - X0) / CELL); i <= (hi[0] - X0) / CELL; i++) {
      const x = X0 + i * CELL, y = Y0 + j * CELL, t = clamp(((x - a) * (c - a) + (y - b) * (d - b)) / ((c - a) ** 2 + (d - b) ** 2)), bow = 0.05 * sin(PI * t), e = hypot(x - a - (c - a) * t, y - b - (d - b) * t + bow) / (w * (1.15 - t * 0.85));
      ink.a[j * n + i] = max(ink.a[j * n + i], smooth(1.5, 0.6, e));
    }
  }
  for (let j = 0, i = 0; j < NY; j++) for (let q = 0; q < NX; q++, i++) {
    const x = X0 + q * CELL, y = Y0 + j * CELL;
    if (y < -11.6 || y > 9 || abs(x) > 7) continue;
    let h = 0;
    const f = flake(x, y), k = smooth(0.62, 0.66, f) + smooth(0.86, 0.9, f);
    off.a[i] = k;
    h -= 0.052 * k;
    // fine growth, and every so often a year that was hard
    const g = age(x, y) * 34 + 0.5 * noise(x * 0.7, y * 0.7, 1, 11), t = g - floor(g), y1 = noise(floor(g) * 3.7, 1, sign(x), 12);
    h += (0.0055 + 0.013 * smooth(0.35, 0.8, y1)) * (t - smooth(0.82, 1, t)) * (k > 0.5 ? 2.2 : 1);
    h -= 0.045 * ink.a[i];
    const c = near(x, y, CRACKS);
    h += 0.05 * exp(-((c / 0.075) ** 2)) - 0.03 * exp(-((c / 0.02) ** 2));
    for (const [px, py, r] of PEARLS) { const d = hypot(x - px, y - py); if (d < r * 2.6) h += 0.13 * exp(-(((d - r * 0.95) / (r * 0.42)) ** 2)) + 0.07 * exp(-((d / (r * 1.6)) ** 2)); }
    for (const s of [1, -1]) { const d = hypot(x - s * GREAT[0], y - GREAT[1]); if (d < 1.5) h += 0.16 * exp(-(((d - 0.6) / 0.17) ** 2)); }
    // the band of nacre the pearls lie in
    { const a = abs(x), d = y - (5.12 - 0.052 * a * a); if (a < 5.4) h += 0.05 * exp(-((d / 0.2) ** 2)) * smooth(5.2, 4.4, a); }
    for (const [px, py, r] of TEARS) { const up = py - LASH(abs(px) - EYEX), d = abs(x - px - 0.05 * sin(y * 4)); if (y > py - r && d < 0.6) h += 0.075 * exp(-((d / (0.1 + 0.05 * smooth(-0.6, 0.2, py - y))) ** 2)) * smooth(py - r, py, y) * smooth(-0.95, -1.15, y); }
    H.a[i] += h;
  }
  // the inside: hers in negative, rounded by nacre laid on nacre, thicker at the rim where the lip rolls in
  const T = new Map2((x, y, i) => F.a[i] - 0.262 * F.steep(x, y)), A = blur(T, 5), I = new Map2(new Float32Array(NX * NY)), mark = new Map2(new Float32Array(NX * NY));
  for (let j = 0, i = 0; j < NY; j++) for (let q = 0; q < NX; q++, i++) {
    const x = X0 + q * CELL, y = Y0 + j * CELL, s = x < 0 ? -1 : 1, a = abs(x);
    let h = min(T.a[i], A.a[i]), low = 0;
    if (y > -11.5 && y < 8.9 && a < 6.9) {
      for (const [u, v, l, turn, deep, face] of SLEEPERS[s]) {
        const dx = a - u, dy = y - v, r = l * 0.75;
        if (abs(dx) > r || abs(dy) > r) continue;
        const c = cos(turn), e = sin(turn), X = (dx * c + dy * e) / l, Y = (dy * c - dx * e) / l, b = face ? (l / 19) * 1.5 * (F.at(X * 19, Y * 19 - 1.6) - deep) : l * 1.05 * curled(X, Y) - 0.03;
        low = max(low, smax(b, -0.03, 0.1) + 0.05 * bell(dx, dy, l * 0.42));
      }
      // nobody lies so high that the face behind the shell would touch him
      low = max(low, 0); { const top = lerp(0.34, 0.5, smooth(1.6, 3.6, a)); low = top * (1 - exp(-low / top)) * 1.12; }
      const [cx, cy, rx, ry] = SCAR, d = hypot((a - cx) / rx, (y - cy) / ry);
      h += 0.05 * smooth(1.04, 0.96, d) + (d < 1 ? 0.012 * sin(d * 34) : 0);
      const g = age(x, y) * 21 + 0.6 * noise(x * 0.5, y * 0.5, s, 14);
      h -= 0.006 * sin(g * 6.283);
      mark.a[i] = low;
    }
    I.a[i] = h - low;
  }
  return (SHELL = { F, H, I, ink, off, mark });
}
function blur(m, r) {
  let a = m.a;
  for (const [dx, dy] of [[1, 0], [0, 1], [1, 0], [0, 1]]) {
    const b = new Float32Array(NX * NY);
    for (let j = 0; j < NY; j++) for (let q = 0; q < NX; q++) { let s = 0; for (let k = -r; k <= r; k++) s += a[clamp(j + k * dy, 0, NY - 1) * NX + clamp(q + k * dx, 0, NX - 1)]; b[j * NX + q] = s / (2 * r + 1); }
    a = b;
  }
  return new Map2(a);
}

// ───── what it is made of
const CHALK = [0.6, 0.54, 0.45], HORN = [0.17, 0.115, 0.07];
const OUT = M => { const P = NACRE(3, { stained: 0.1 }); return { ...P, c: [0.83, 0.81, 0.79], scl: 1.6, soft: 0.35, fine: undefined, look(t) {
  const [x, y, z] = into(t.p), e = z - RIM(y), k = M.off.at(x, y), n = fbm(x * 0.5, y * 0.5, 1, 3, 21), g = age(x, y) * 34 + 0.5 * noise(x * 0.7, y * 0.7, 1, 11), yr = noise(floor(g) * 3.7, 2, sign(x), 13), away = smooth(0.25, 0.85, 1 - t.n[2]);
  // pale on the planes; rose and sea green come where it turns away
  t.c = V.lerp([0.83, 0.81, 0.785], [0.76, 0.75, 0.76], clamp(0.45 + n));
  t.c = V.lerp(t.c, V.add([0.76, 0.74, 0.76], [0.1 * sin(age(x, y) * 19 + n * 3), 0.07 * sin(age(x, y) * 19 + 2.2 + n * 3), 0.1 * sin(age(x, y) * 19 + 4.3 + n * 3)]), 0.2 + 0.6 * away);
  t.c = V.mul(t.c, 1 + 0.045 * yr);
  t.rough = lerp(0.42, 0.22, away) + 0.1 * max(0, n);
  // blood of a shell: a faint warmth on lips, lids and cheeks
  const warm = max(0.9 * smooth(1, 0.55, hypot(x / 2.35, (y + 6.85) / 1.02)), 0.3 * bell(abs(x) - 3.7, y + 3.1, 1.3, 1.1), 0.34 * bell(abs(x) - EYEX, y + 0.5, 1.5, 0.8));
  t.c = V.lerp(t.c, [0.74, 0.55, 0.53], warm * 0.5);
  // dirt that nineteen years have rubbed into every crease
  t.c = V.lerp(t.c, [0.36, 0.3, 0.25], clamp(smooth(0.05, 0.6, -t.edge) * 0.75 + 0.35 * smooth(0.1, 0.8, -t.form)));
  if (k > 0.02) { t.c = V.lerp(t.c, V.mul(k > 1 ? [0.5, 0.43, 0.34] : CHALK, 1 + 0.35 * noise(x * 5, y * 5, 2, 23)), min(k, 1) * 0.92); t.rough = lerp(t.rough, 0.85, min(k, 1)); }
  const c = near(x, y, CRACKS);
  if (c < 0.3) { t.c = V.lerp(t.c, [0.88, 0.87, 0.86], 0.8 * smooth(0.13, 0.06, c)); t.c = V.lerp(t.c, [0.2, 0.15, 0.12], 0.9 * smooth(0.035, 0.008, c)); }
  const i = M.ink.at(x, y);
  t.c = V.lerp(t.c, [0.035, 0.03, 0.035], i * 0.95);
  t.rough = lerp(t.rough, 0.55, i);
  // the line between the lids and between the lips
  const u = abs(x) - EYEX, d = abs(y - LASH(u) + 0.03);
  if (u > -1.7 && u < 1.95) t.c = V.lerp(t.c, [0.07, 0.05, 0.05], smooth(0.07, 0.02, d) * smooth(-1.7, -1.5, u) * smooth(1.95, 1.6, u) * 0.95);
  if (abs(x) < 2.4) t.c = V.lerp(t.c, [0.16, 0.08, 0.08], smooth(0.085, 0.02, abs(y - MOUTH(abs(x)))) * smooth(2.4, 2.1, abs(x)) * 0.95), t.rough = lerp(t.rough, 0.85, smooth(0.2, 0.08, abs(y - MOUTH(abs(x)) + 0.03)) * smooth(2.5, 2.2, abs(x)));
  // the nostrils go in
  { const a = abs(x); t.c = V.lerp(t.c, [0.07, 0.045, 0.045], smooth(0.95, 0.5, hypot(((a - 0.56) * 0.92 + (y + 4.42) * 0.39) / 0.36, ((y + 4.42) * 0.92 - (a - 0.56) * 0.39) / 0.17))); }
  // the seam, fluted like the edge of a mussel
  const f = abs(x); t.c = V.mul(t.c, 1 - 0.45 * smooth(0.3, 0.05, f) * (0.5 + 0.5 * cos(y * 26 + 1.5 * noise(y * 3, 1, 1, 24))) - 0.4 * smooth(0.06, 0.02, f));
} }; };
// how far a place is inside the horn that is left on the rim: it comes off in shreds
const shred = (x, y, z) => 0.6 + 0.75 * (noise(x * 1.6, y * 1.6, 1, 31) * 0.5 + noise(x * 5, y * 2.2, 1, 32) * 0.4) - (z - RIM(y));
const HORNY = { c: HORN, rough: 0.55, lay: 27, scl: 6, soft: 0.15, fine: (x, y, z) => 0.0005 * noise(x * 260, y * 90, z * 90, 34), look(t) {
  const [x, y, z] = into(t.p), n = noise(x * 1.7, y * 5, z * 2, 35), q = noise(x * 9, y * 9, 2, 33);
  t.c = V.lerp(V.mul(HORN, 0.8), [0.36, 0.235, 0.12], clamp(0.25 + 0.55 * n + 0.6 * q));
  t.c = V.lerp(t.c, [0.46, 0.33, 0.19], 0.7 * smooth(0.16, 0.0, shred(x, y, z))); // thin and yellow where it lifts
  t.rough = 0.45 + 0.25 * clamp(0.5 + q);
} };
// the outer skin of a shell, dark horn, coming off in shreds towards the rim
function horny(t, x, y, e, on) {
  const n = noise(x * 1.6, y * 1.6, 1, 31) * 0.5 + noise(x * 5, y * 2.2, 1, 32) * 0.4, k = smooth(0.12, -0.08, e - 0.62 - n * 0.75) * on;
  if (k <= 0) return;
  t.c = V.lerp(t.c, V.mul(V.lerp(HORN, [0.36, 0.25, 0.14], clamp(0.3 + noise(x * 9, y * 9, 2, 33) * 0.9)), 1), k * 0.93);
  t.rough = lerp(t.rough, 0.5 + 0.25 * n, k);
}
const IN = M => { const P = NACRE(5, { stained: 0 }); return { ...P, c: [0.88, 0.865, 0.86], rough: 0.2, scl: 1.6, soft: 0.4, fine: undefined, look(t) {
  const [x, y, z] = into(t.p), a = abs(x), e = z - RIM(y), n = fbm(x * 0.4, y * 0.4, 3, 3, 41), g = age(x, y), low = M.mark.at(x, y), s = clamp(low / 0.12);
  // a cool white: in the second half of the fight everything round it is red
  t.c = V.add([0.8, 0.85, 0.9], [0.04 * sin(g * 9 + n * 5), 0.03 * sin(g * 9 + 2.2 + n * 5), 0.045 * sin(g * 9 + 4.3 + n * 5)]);
  t.rough = 0.2 + 0.12 * max(0, n);
  // sleepers are paler, and the nacre is thin and brown where it goes over their edges
  t.c = V.lerp(t.c, [0.93, 0.95, 0.95], s * 0.85);
  t.c = V.lerp(t.c, [0.26, 0.18, 0.15], clamp(1.0 * smooth(0.02, 0.5, -t.edge) + 0.75 * smooth(0.06, 0.6, -t.form)) * lerp(0.45, 1, max(s, smooth(0.0, 0.03, low))));
  t.rough = lerp(t.rough, 0.36, s * 0.7);
  // the scar of the muscle, matt, ringed
  const [cx, cy, rx, ry] = SCAR, d = hypot((a - cx) / rx, (y - cy) / ry), k = smooth(1.03, 0.97, d);
  t.c = V.lerp(t.c, V.mul([0.72, 0.66, 0.56], 1 + 0.12 * sin(d * 34)), k * 0.85);
  t.rough = lerp(t.rough, 0.62, k);
  t.c = V.lerp(t.c, [0.42, 0.33, 0.27], 0.8 * smooth(0.06, 0.0, abs(d - 1.02)));
  // the line the mantle held on by, and the duller border outside it
  const p = e - 1.15 - 0.12 * noise(x * 2, y * 2, 1, 42);
  t.c = V.lerp(t.c, [0.66, 0.6, 0.55], 0.5 * smooth(0.1, -0.1, p));
  t.rough = lerp(t.rough, 0.42, smooth(0.1, -0.1, p));
  t.c = V.lerp(t.c, [0.45, 0.37, 0.32], 0.7 * smooth(0.07, 0.01, abs(p)));
  horny(t, x, y, e + 0.45, 1);
} }; };
const PEARL = seed => ({ c: [0.14, 0.13, 0.16], rough: 0.12, soft: 0.1, lay: LAY.nacre, scl: 9, look(t) { const f = 0.5 + 0.5 * t.n[1], q = noise(t.p[0] * 90, t.p[1] * 90, t.p[2] * 90, seed); t.c = V.add([0.12, 0.115, 0.14], [0.1 * f * sin(f * 5 + seed) ** 2, 0.09 * f, 0.1 * f * cos(f * 4 + seed) ** 2]); t.c = V.mul(t.c, 1 + 0.25 * q); t.rough = 0.11 + 0.08 * max(0, q); } });
const DROP = { ...NACRE(8, { stained: 0 }), c: [0.9, 0.885, 0.86], rough: 0.14, scl: 9, fine: undefined, look(t) { t.c = V.mul([0.9, 0.885, 0.86], 1 - 0.4 * smooth(0.0, 0.6, -t.form)); t.rough = 0.14; } };

const TOOTH = { c: [0.72, 0.67, 0.58], rough: 0.4, soft: 0.25, lay: LAY.ivory, scl: 8, look(t) { t.c = V.lerp([0.74, 0.69, 0.6], HORN, 0.6 * smooth(0.05, 0.6, -t.form)); } };
function half(s, M) {
  const b = s > 0 ? 26 : 27, ball0 = [0, 4.42, 0.12, 0.37], L = [
    field(ball0, (x, y, z) => M.H.d(x, y, z), { paint: OUT(M), bone: b }),
    field(ball0, (x, y, z) => max(M.H.d(x, y, z) - 0.0007, -0.8 * S * shred(...into([x, y, z]))), { paint: HORNY, bone: b, k: 0.0004, mk: 0.0004 }),
    cut(field(ball0, (x, y, z) => M.I.d(x, y, z), { paint: IN(M), bone: b }), { k: 0.0015, mk: 0.0012 }),
    only(field([0, 4.42, 0, 9], (x, y, z) => { const Y = (y - EYE) / S; return (RIM(Y) + 0.1 * noise(x * 60, y * 60, 1, 9) - (z - ROOT) / S) * S; }, {})),
    only(field([0, 4.42, 0, 9], x => 0.0001 - s * x, {})),
  ], on = (x, y, up = 0) => { const p = out(x, y, M.F.at(x, y) + up); return p; };
  for (const [x, y, r] of PEARLS) if (x * s > 0) L.push(ball(on(x, y, r * 0.28), [r * S, r * S, r * S * 0.92], { paint: PEARL(x * 7), bone: b, k: 0.001 }));
  if (s > 0) L.push(ball(on(GREAT[0], GREAT[1] - 0.04, 0.2), [0.5 * S, 0.62 * S, 0.5 * S], { paint: PEARL(3), bone: b, k: 0.001 }));
  else L.push(cut(ball(on(-GREAT[0], GREAT[1], 0.17), [0.45 * S, 0.52 * S, 0.3 * S], { paint: { ...NACRE(9), c: [0.4, 0.33, 0.3], rough: 0.5, look(t) { t.c = V.mul([0.42, 0.34, 0.31], 1 + 0.4 * noise(t.p[0] * 300, t.p[1] * 300, 1, 3) - 0.3 * smooth(0, 0.6, -t.form)); } } }), { k: 0.002, bone: b }));
  for (const [x, y, r] of TEARS) if (x * s > 0) L.push(ball(on(x, y, r * 0.35), [r * S * 0.92, r * S * 1.1, r * S], { paint: DROP, bone: b, k: 0.002 }));
  // the little teeth beside the hinge that lock the shell when it is shut
  for (const y of [-3.9, -3.35, -2.8, -0.2, 0.35, 0.9]) { let x = 4.6; while (x < 7 && M.F.at(x, y) > RIM(y)) x += 0.02; L.push(ball(out(s * (x - 0.16), y, RIM(y) - 0.08), [0.0045, 0.0062, 0.0105], { paint: TOOTH, bone: b, k: 0.002 })); }
  return make(new Group(L, { k: 0.001 }), { h: 0.003, tris: 1130, tris2: 185, edge: 0.056, hue: 0, melt: 0, name: 'the mask, ' + (s > 0 ? 'left' : 'right') });
}
// the light that gets out between them: a thread laid along the finished edge of the left half
function thread(m) {
  const on = i => abs(m.pos[i * 3]) < 0.003, E = [];
  for (let t = 0; t < m.idx.length; t += 3) for (let k = 0; k < 3; k++) { const a = m.idx[t + k], b = m.idx[t + ((k + 1) % 3)]; if (on(a) && on(b)) E.push([m.pos[a * 3 + 1], m.pos[a * 3 + 2], m.pos[b * 3 + 1], m.pos[b * 3 + 2]]); }
  // the outer profile is what lies furthest forward at each height; its corners are the thread's
  const front = y => { let z = -9; for (const [a, b, c, d] of E) { const u = (y - a) / (c - a || 1e-9); if (u >= 0 && u <= 1) z = max(z, lerp(b, d, u)); } return z; }, lo = EYE - 10.5 * S, hi = EYE + 7.7 * S;
  let Q = E.flatMap(([a, b, c, d]) => [[a, b], [c, d]]).filter(([y, z]) => y > lo && y < hi && z > front(y) - 0.0004).sort((p, q) => p[0] - q[0] || p[1] - q[1]);
  Q = Q.filter((p, i) => !i || hypot(p[0] - Q[i - 1][0], p[1] - Q[i - 1][1]) > 0.004);
  const n = Q.length - 1, q = sheet(1, n, (u, v) => { const [y, z] = Q[Math.round(v * n)]; return [(u - 0.5) * 0.0026, y, z + 0.0005]; }, (u, v) => ({ c: [0.6, 0.85, 0.95], rough: 0.4, glow: 0.35 + 0.35 * (0.5 + 0.5 * noise(v * 14, 1, 1, 5)), lay: LAY.glass, scl: 4, ao: 1, bones: [[26, 1]] }));
  q.idx2 = q.idx.slice();
  return q;
}
// the ligament, dark horn drawn out between shell and head: its fore edge goes with the half, its hind edge stays
const LIG = { c: [0.15, 0.09, 0.05], rough: 0.35, soft: 0.2, lay: 27, scl: 9, fine: (x, y, z) => 0.0009 * sin(y * 900 + 3 * noise(y * 80, z * 40, 1, 2)) + 0.0006 * noise(y * 300, z * 60, 2, 3), look(t) { const n = noise(t.p[1] * 260, t.p[2] * 30, 1, 4); t.c = V.lerp([0.13, 0.075, 0.045], [0.42, 0.27, 0.13], clamp(0.25 + n * 0.8)); t.rough = 0.32 + 0.2 * n; } };
const ligament = s => make(new Group([-2, -1, 0, 1, 2].map(i => {
  const y = 4.42 + i * 0.0125, r = 0.0072 - 0.0008 * i * i, a = [s * 0.16, y + 0.005 * i, 0.048], b = [s * 0.1785, y, 0.098], m = [s * (0.1785 - 0.001 * i * i), y + 0.002 * i, 0.073];
  return [[a, m, 0, 0.5], [m, b, 0.5, 1]].map(([p, q, u, v]) => limb(p, q, [[0, 0.0045, r * (u ? 0.82 : 1.15)], [1, 0.0045, r * (u ? 1.1 : 0.82)]], { side: [1, 0, 0], paint: LIG, bone: [[5, (0.15 - u) / (v - u)], [s > 0 ? 26 : 27, (0.85 - u) / (v - u)]], k: 0.003 }));
}).flat(), { k: 0.003 }), { h: 0.0026, tris: 100, tris2: 14, hue: 0, melt: 0.01, name: 'the hinge' });

export default () => {
  const M = shellMaps(), L = half(1, M), R = half(-1, M);
  return join(L, R, thread(L), ligament(1), ligament(-1));
};
export const bones = B;
export const poses = { open: { 26: [0, 100, -14], 27: [0, -100, 14], from: 0 } };

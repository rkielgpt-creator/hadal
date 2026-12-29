// The Shroud Topman as he was sewn up, seen from in front and standing: x across his wings, y up his body, z out of his face. In the air he lies on this face.
import { clamp, lerp, smooth } from '../../sdf.mjs';
const { abs, max, min, exp, sin, PI } = Math;
export const SH = [0.21, 1.59, 0], EL = [0.62, 1.72, 0], KN = [1.2, 1.66, 0.01], TP = [1.86, 1.52, 0], TIP = [2.56, 1.3, 0], CLEW = [2.24, 0.6, 0];
const line = L => { // a smooth line through points: Catmull and Rom, held at its ends
  const f = x => {
    let i = 0;
    while (i < L.length - 2 && x > L[i + 1][0]) i++;
    const [a, b] = [L[i], L[i + 1]], p = L[i - 1] || a, q = L[i + 2] || b, t = clamp((x - a[0]) / (b[0] - a[0])), d = b[0] - a[0], m = ((b[1] - p[1]) / (b[0] - p[0])) * d, n = ((q[1] - a[1]) / (q[0] - a[0])) * d, t2 = t * t, t3 = t2 * t;
    return (2 * t3 - 3 * t2 + 1) * a[1] + (t3 - 2 * t2 + t) * m + (3 * t2 - 2 * t3) * b[1] + (t3 - t2) * n;
  };
  return f;
};
const lead = line([[0, 1.6], [0.2, 1.64], [0.62, 1.77], [1.2, 1.72], [1.86, 1.56], [2.3, 1.41], [2.56, 1.3]]);
// a topsail, cut from the bolt: its foot curves up between him and the corner, and its outer edge comes down straight. The holes are where whalebone and lines are made fast
export const EYES = [[0.74, 0.665], [1.46, 0.735], [2.22, 0.6]];
const trail = x => (x < 2.24 ? lerp(0.5, 0.6, (x / 2.24) ** 1.6) + 0.17 * sin(PI * clamp(x / 2.24) ** 0.9) ** 0.85 - 0.018 * abs(sin(PI * (x / 0.745))) ** 0.5 + 0.018 : lerp(0.618, 1.27, clamp((x - 2.24) / 0.32) ** 0.92));
// upper and lower edge of the canvas at x
export const LE = x => lead(abs(x));
export const top = x => LE(x) + 0.012 * exp(-((abs(x) / 0.1) ** 2));
export const bot = x => trail(abs(x));
export const BODY = { pelvis: [0, 1.06, 0], belly: [0, 1.2, 0], chest: [0, 1.38, 0], neck: [0, 1.64, 0], head: [0, 1.73, 0.01], maw: [0, 1.765, 0.1], thigh: [0, 1.0, 0], shin: [0, 0.58, 0.02], foot: [0, 0.2, 0] };
// 0 root · 1 pelvis · 2 belly · 3 chest · 4 neck · 5 head · 6 where the cloth goes in at his mouth · 7 8 the cords he was hung up by · 9 10 11 legs, bound
export const bones = [[0, 0, 0, -1], [...BODY.pelvis, 0], [...BODY.belly, 1], [...BODY.chest, 2], [...BODY.neck, 3], [...BODY.head, 4], [...BODY.maw, 5], [0, 1.96, -0.03, 5], [0, 1.96, -0.03, 7], [...BODY.thigh, 1], [...BODY.shin, 9], [...BODY.foot, 10]];
// 12-23 left wing, 24-35 right: four places along its edge, and behind each two more in the cloth
export const ROWS = [0.45, 0.92, 1.53, 2.15];
for (const s of [1, -1]) {
  const b = bones.length;
  [SH, EL, KN, TP].forEach((p, j) => {
    const x = ROWS[j], a = LE(x), h = a - bot(x);
    bones.push([s * p[0], p[1], p[2], j ? b + (j - 1) * 3 : 3], [s * x, a - 0.3 * h, 0, b + j * 3], [s * x, a - 0.65 * h, 0, b + j * 3 + 1]);
  });
}
// 36-47 his chain, 48 and 49 the shot, 50-55 and 56-61 the lines that hang from the corners
export const LINK = 0.19, CHAIN = 36, N_CHAIN = 12;
for (let i = 0; i < N_CHAIN; i++) bones.push([0, 0.06 - i * LINK, 0, i ? CHAIN + i - 1 : 11]);
bones.push([0, 0.06 - 12 * LINK, 0, CHAIN + 11], [0.0, 0.06 - 9 * LINK, 0, CHAIN + 8]);
export const SHEET = 50, N_SHEET = 6, S_LINK = 0.26;
for (const s of [1, -1]) for (let i = 0; i < N_SHEET; i++) bones.push([s * EYES[2][0], EYES[2][1] - 0.03 - i * S_LINK, -0.02, i ? bones.length - 1 : s > 0 ? 23 : 35]);
const ramp = (x, L) => L.map((a, i) => (i ? smooth(L[i - 1][1], L[i - 1][2], x) : 1) * (i < L.length - 1 ? 1 - smooth(a[1], a[2], x) : 1));
// which bones a place in the cloth goes with
export function weigh(p) {
  const [x, y] = p, ax = abs(x), W = new Map(), put = (b, w) => w > 0.002 && W.set(b, (W.get(b) || 0) + w);
  if (y < 0.055) {
    const t = (0.06 - y) / LINK, i = min(11, max(0, Math.floor(t)));
    return [[CHAIN + i, 1]];
  }
  const col = [11, 10, 9, 1, 2, 3, 4, 5], w = ramp(y, [[0, 0.15, 0.25], [0, 0.5, 0.68], [0, 0.94, 1.06], [0, 1.1, 1.2], [0, 1.24, 1.36], [0, 1.58, 1.68], [0, 1.68, 1.78], [0]]);
  // his mouth
  const m = smooth(0.066, 0.02, Math.hypot(x, (y - 1.765) * 0.9)) * (p[2] > 0.03 ? 1 : 0);
  const wing = smooth(lerp(0.09, 0.15, smooth(0.7, 1.3, y)), lerp(0.4, 0.44, smooth(0.7, 1.3, y)), ax) * (1 - smooth(1.74, 1.86, y) * smooth(0.34, 0.2, ax));
  if (m > 0) put(6, m * (1 - wing));
  w.forEach((k, i) => put(col[i], k * (1 - wing) * (1 - m)));
  if (wing > 0) {
    const R = ramp(ax, [[0, 0.5, 0.76], [0, 1.04, 1.4], [0, 1.68, 2.12], [0]]), a = LE(x), q = clamp((a - y) / max(0.05, a - bot(x))), Q = ramp(q, [[0, 0.16, 0.42], [0, 0.5, 0.78], [0]]), b = x > 0 ? 12 : 24;
    R.forEach((r, j) => Q.forEach((k, i) => put(b + j * 3 + i, wing * r * k)));
  }
  const L = [...W].sort((p, q) => q[1] - p[1]).slice(0, 4), s = L.reduce((n, e) => n + e[1], 0);
  return L.map(([b, k]) => [b, k / s]);
}

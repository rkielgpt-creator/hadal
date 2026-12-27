// A hand of either sister, shut round whatever runs forward (z) through the place where the moves hold it: 0.723, 1.01, 0.024 from the middle of her
import { V } from '../../sdf.mjs';
import { hand } from '../../anatomy.mjs';
import { ARM, FINGERS } from './_rig.mjs';
const { sin, cos, abs, max, min, hypot, PI } = Math;
export const GRIP = s => [s * 0.723, 1.01, 0.024];
// where a bar lies in the bent fingers of hand(), along and out of the palm, in lengths of the hand
const inside = (r, size) => {
  const g = min(1, max(0.35, 1.15 - (r / size) * 2.6)), F = [70 * g, 92 * g, 58 * g], L = [0.46, 0.29, 0.25].map(q => q * 0.49), P = [[0.535, -0.012]];
  let th = 0;
  F.forEach((f, i) => {
    th += (f * PI) / 180;
    P.push([P[i][0] + cos(th) * L[i], P[i][1] + sin(th) * L[i]]);
  });
  P.unshift([0.25, 0.012]);
  const far = (x, y) => min(...P.slice(1).map((b, i) => {
    const a = P[i], dx = b[0] - a[0], dy = b[1] - a[1], t = min(1, max(0, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy)));
    return hypot(x - a[0] - dx * t, y - a[1] - dy * t) - (i ? 0.043 : 0.05);
  }));
  let best = [0, 0, -9];
  for (let x = 0.38; x < 0.56; x += 0.005) for (let y = 0.05; y < 0.21; y += 0.005) {
    const d = -abs(far(x, y) - r / size);
    if (d > best[2]) best = [x, y, d];
  }
  return best;
};
// s: 1 left, -1 right
export function grasp(s, r, o = {}) {
  const size = o.size || 0.2, A = ARM(s), G = GRIP(s), W0 = [s * 0.645, 1.1, 0.01], [a, b] = inside(r, size), l = hypot(a, b) * size;
  // the wrist goes where the bar wants it, on the line from the elbow
  const w = V.norm(V.sub([W0[0], W0[1], 0], [G[0], G[1], 0])), W = [G[0] + w[0] * l, G[1] + w[1] * l, W0[2]], t = Math.atan2(b, a), d = [-w[0], -w[1]], n = [s * d[1], -s * d[0]]; // n: where the palm looks, down and in
  const Y = [d[0] * cos(t) - n[0] * sin(t), d[1] * cos(t) - n[1] * sin(t), 0], Z = [d[0] * sin(t) + n[0] * cos(t), d[1] * sin(t) + n[1] * cos(t), 0];
  return hand({ wrist: W, to: V.add(W, Y), palm: Z, side: s, size, grip: { r }, bones: { hand: A.hand, thumb: s > 0 ? FINGERS : A.hand, fingers: s > 0 ? FINGERS : A.hand }, ...o });
}

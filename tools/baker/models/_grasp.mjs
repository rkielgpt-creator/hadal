// Hands that hold on to something round: where the wrist has to be for a bar of radius r to lie in the bent fingers of hand({ grip: { r } })
import { V } from '../sdf.mjs';
const { abs, atan2, cos, hypot, max, min, sin, PI } = Math;

// where the middle of the bar lies, along the hand and out of its palm, in lengths of the hand
export const inside = (r, size) => {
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
  for (let x = 0.38; x < 0.56; x += 0.005) for (let y = 0.05; y < max(0.21, (r / size) * 1.4 + 0.08); y += 0.005) {
    const d = -abs(far(x, y) - r / size);
    if (d > best[2]) best = [x, y, d];
  }
  return best;
};
// a hand round a rope that passes through `at` along `along`, reaching there from the side `from`. side: 1 left, -1 right, as in hand(). Gives hand() what it wants to
// know, and the row of knuckles that the fingers turn on
export function clasp({ at, along, from, r, size = 0.19, side = 1 }) {
  const d = V.norm(along), w = V.norm(V.sub(from, V.mul(d, V.dot(from, d)))), n = V.mul(V.cross(w, d), side), [a, b] = inside(r, size), t = atan2(b, a), wrist = V.mad(at, w, hypot(a, b) * size);
  const Y = V.sub(V.mul(w, -cos(t)), V.mul(n, sin(t))), palm = V.sub(V.mul(n, cos(t)), V.mul(w, sin(t)));
  return { wrist, to: V.add(wrist, Y), palm, size, side, grip: { r }, knuckles: V.mad(wrist, Y, 0.5 * size), Y };
}

// How the net hangs. Between two ropes it is a sheet over three lines: one along either rope, and one that sags in the middle, where a chain of three joints is.
// u goes across from the first rope to the second, v from the crown (0) down to the hem (1)
import { ANG, CROWN, GAP, GAPS, V, WEB, along, at, clamp, curve, has, joint, lerp } from './_rig.mjs';

// how far down each rope a panel reaches (0 the crown, 2 the knee, 4 the cuff)
export const DOWN = [[2.85, 2.7], [2.6, 2.9], [2.75, 2.5], [2.8, 2.65], [2.6, 2.95]];
const MID = GAPS.map((_, g) => curve([at(GAP(g), 0.262, 2.262), joint(WEB + g * 3), joint(WEB + g * 3 + 1), joint(WEB + g * 3 + 2)], 60));
const spot = (C, v) => { const f = clamp(v) * 60, i = Math.min(59, Math.floor(f)); return V.lerp(C[i], C[i + 1], f - i); };
export const sheet = (g, u, v) => {
  const [i, j] = GAPS[g], a = along(i, lerp(0.1, DOWN[g][0], v)).p, b = along(j, lerp(0.1, DOWN[g][1], v)).p, m = spot(MID[g], v), A = (1 - u) * (1 - 2 * u), M = 4 * u * (1 - u), C = u * (2 * u - 1);
  return [0, 1, 2].map(k => a[k] * A + m[k] * M + b[k] * C);
};
// which way is out, there
export const face = (g, u, v) => {
  const e = 0.01, a = V.sub(sheet(g, clamp(u + e), v), sheet(g, clamp(u - e), v)), b = V.sub(sheet(g, u, clamp(v + e)), sheet(g, u, clamp(v - e))), n = V.norm(V.cross(a, b)), p = sheet(g, u, v);
  return n[0] * p[0] + n[2] * p[2] + 0.2 * n[1] < 0 ? V.mul(n, -1) : n;
};
const CHAIN = [0, 0.3, 0.68, 1];
export const holds = (g, u, v) => {
  const [i, j] = GAPS[g], L = [], put = (list, w) => { if (w > 0.002) for (const [b, q] of list) L.push([b, q * w]); };
  let k = 0;
  while (k < 2 && v > CHAIN[k + 1]) k++;
  const t = clamp((v - CHAIN[k]) / (CHAIN[k + 1] - CHAIN[k])), link = n => (n ? WEB + g * 3 + n - 1 : CROWN);
  put(has(i, lerp(0.1, DOWN[g][0], v)), Math.max(0, 1 - 2 * u));
  put([[link(k), 1 - t], [link(k + 1), t]], 1 - Math.abs(1 - 2 * u));
  put(has(j, lerp(0.1, DOWN[g][1], v)), Math.max(0, 2 * u - 1));
  return L;
};
void ANG;

// The foot of the net: the rope along its lower edge with the leads on it and the rings it is drawn shut by, and what it has caught and never let go of
import { Group } from '../../sdf.mjs';
import { make } from '../../mesh.mjs';
import { coarse } from '../../strips.mjs';
import { ANG, CROWN, GAPS, LAY, ROPES, TARRED, HEMP, V, WEB, along, at, ball, bar, clamp, cos, curve, frame, hash, lerp, limb, mixIn, noise, out, ring, rope, sin, smooth } from './_rig.mjs';
import { DOWN, face, holds, sheet } from './_web.mjs';
import { iron, kelp, lead } from '../../matter.mjs';

const LEAD = lead({ seed: 21 }), IRON = iron({ rust: 0.85, seed: 22 });
// the strongest bone there is enough for something small
const top = (g, u, v) => holds(g, u, v).sort((a, b) => b[1] - a[1])[0][0];
const SCALE = seed => ({ c: [0.45, 0.5, 0.5], rough: 0.22, metal: 0.45, lay: LAY.fish, scl: 9, look(t, x, y, z) { const n = noise(x * 60, y * 60, z * 60, seed), k = smooth(-0.2, 0.7, t.n[1] + 0.5 * n); for (let i = 0; i < 3; i++) t.c[i] = lerp([0.62, 0.64, 0.6][i], [0.1, 0.17, 0.2][i], k); mixIn(t, [0.35, 0.22, 0.12], 0.5 * smooth(0.1, 0.6, n), 0.5); } });
const STAR = { c: [0.55, 0.2, 0.1], rough: 0.7, lay: LAY.reef, scl: 9, look(t, x, y, z) { const n = noise(x * 150, y * 150, z * 150, 4); for (let i = 0; i < 3; i++) t.c[i] = lerp([0.4, 0.11, 0.06][i], [0.78, 0.5, 0.33][i], smooth(0.0, 0.5, n)); } };
export function hem(g) {
  const L = [], [i, j] = GAPS[g], P = Array.from({ length: 9 }, (_, k) => sheet(g, k / 8, 1)), B = [[ROPES[i] + Math.round(DOWN[g][0]), 0], [WEB + g * 3 + 2, 0.5], [ROPES[j] + Math.round(DOWN[g][1]), 1]];
  L.push(rope(P, 0.0118, { n: 30, paint: g % 2 ? HEMP(0.0118, { seed: 90 + g, tar: 0.3 }) : TARRED(0.0118, { seed: 90 + g }), bone: B, k: 0.002 }));
  const C = curve(P, 60), spot = u => ({ p: C[Math.round(u * 60)], d: V.norm(V.sub(C[Math.min(60, Math.round(u * 60) + 1)], C[Math.max(0, Math.round(u * 60) - 1)])) });
  // leads, cast round the rope where it lies, no two alike; and two purse rings on their strops
  for (let k = 0; k < 6; k++) {
    const u = 0.1 + 0.16 * k + 0.03 * (hash(g, k, 1, 81) - 0.5), { p, d } = spot(u), big = 0.8 + 0.45 * hash(g, k, 2, 81), b = top(g, u, 1);
    if (k === 1 || k === 4) {
      const c = V.add(p, [0, -0.062, 0]);
      L.push(ring(p, 0.0135, 0.0045, { to: d, paint: TARRED(0.0045), k: 0.001, bone: b }), rope([V.add(p, [0, -0.01, 0]), V.add(c, [0, 0.026, 0])], 0.0048, { n: 3, paint: TARRED(0.0048), k: 0.001, bone: b }), ring(c, 0.028, 0.0052, { to: V.norm(V.add(d, [0, 0.12, 0])), paint: IRON, k: 0.001, bone: b }));
    } else L.push(limb(V.mad(p, d, -0.026 * big), V.mad(p, d, 0.026 * big), [[0, 0.0145, 0.0145], [0.3, 0.021 * big, 0.021 * big], [0.7, 0.021 * big, 0.021 * big], [1, 0.0145, 0.0145]], { paint: LEAD, k: 0.001, bone: b }));
  }
  return L;
}
// a herring that hangs in the meshes by its gills
function herring(g, u, v, s, tilt) {
  const p = V.mad(sheet(g, u, v), face(g, u, v), 0.01), n = face(g, u, v), bone = top(g, u, v), F = frame([0, -1, 0], n), d = V.norm(V.add(V.mul(n, 0.75), V.add([0, -0.8, 0], V.mul(F[0], tilt)))), up = V.norm(V.cross(d, F[0])), a = V.mad(p, d, -0.045 * s), S = SCALE(g + 3), L = [];
  L.push(limb(a, V.mad(a, d, 0.175 * s), [[0, 0.004 * s, 0.006 * s], [0.12, 0.0125 * s, 0.018 * s], [0.35, 0.0155 * s, 0.0245 * s], [0.7, 0.009 * s, 0.014 * s], [1, 0.003 * s, 0.0055 * s]], { side: V.cross(up, d), paint: S, k: 0.003, bone }));
  for (const w of [1, -1]) L.push(limb(V.mad(a, d, 0.17 * s), V.mad(V.mad(a, d, 0.215 * s), up, w * 0.026 * s), [[0, 0.0022, 0.0065 * s], [1, 0.0014, 0.0045 * s]], { side: V.cross(up, d), paint: S, k: 0.003, bone }));
  L.push(ball(V.mad(V.mad(a, d, 0.018 * s), V.cross(up, d), 0.0085 * s), 0.0042 * s, { paint: { c: [0.05, 0.045, 0.04], rough: 0.15, lay: LAY.glass, scl: 5 }, k: 0.0008, bone }));
  return L;
}
function star(g, u, v, r, turn) {
  const n = face(g, u, v), c = V.mad(sheet(g, u, v), n, 0.008), F = frame(n, [0, 1, 0]), bone = top(g, u, v), L = [ball(c, [r * 0.3, r * 0.17, r * 0.3], { F: [F[0], n, F[2]], paint: STAR, k: 0.006, bone })];
  for (let i = 0; i < 5; i++) { const a = turn + i * 1.2566 + 0.12 * (hash(i, g, 1, 83) - 0.5), d = V.add(V.mul(F[0], sin(a)), V.mul(F[2], cos(a))); L.push(limb(c, V.mad(V.mad(c, d, r * (0.85 + 0.25 * hash(i, g, 2, 83))), n, -0.006), [[0, r * 0.24, r * 0.15], [0.6, r * 0.15, r * 0.11], [1, r * 0.05, r * 0.05]], { side: V.cross(d, n), paint: STAR, k: 0.006, bone })); }
  return L;
}
// weed that has grown on it, or drifted on: from a point of the hem, or of a rope, down
function weed(p, bone, long, wide, seed) {
  const q = k => hash(seed, k, 1, 85) - 0.5, d = V.norm([0.25 * q(1), -1, 0.25 * q(2)]), m = V.add(p, V.mad([0.03 * q(3), 0, 0.03 * q(4)], d, long * 0.5)), e = V.add(p, V.mad([0.05 * q(5), 0, 0.05 * q(6)], d, long)), side = V.norm([cos(seed), 0, sin(seed)]), S = kelp({ wet: 0.8, yellow: 0.1, seed });
  return [limb(p, m, [[0, 0.005, 0.004], [0.4, wide * 0.8, 0.004], [1, wide, 0.0036]], { side, paint: S, k: 0.004, bone }), limb(m, e, [[0, wide, 0.0036], [0.6, wide * 0.8, 0.0032], [1, 0.004, 0.002]], { side: V.norm(V.add(side, [0.2 * q(7), 0, 0.2 * q(8)])), paint: S, k: 0.004, bone })];
}
export const mm = 1.9;
export default () => {
  const L = [0, 1, 2, 3, 4].flatMap(hem);
  L.push(...herring(0, 0.3, 0.62, 1.05, 0.3), ...herring(1, 0.62, 0.36, 0.95, -0.25), ...herring(2, 0.5, 0.45, 1.1, 0.15), ...herring(2, 0.24, 0.72, 0.9, -0.4), ...herring(3, 0.3, 0.7, 1.0, 0.35), ...herring(4, 0.66, 0.4, 1.0, -0.2));
  L.push(...star(0, 0.78, 0.34, 0.052, 0.4), ...star(3, 0.62, 0.27, 0.045, 1.0), ...star(2, 0.68, 0.8, 0.055, 0.2));
  [[0, 0.22, 0.2, 0.017], [0, 0.45, 0.3, 0.02], [1, 0.2, 0.24, 0.018], [1, 0.82, 0.17, 0.015], [2, 0.3, 0.27, 0.02], [2, 0.55, 0.19, 0.016], [3, 0.4, 0.31, 0.02], [3, 0.75, 0.2, 0.016], [4, 0.3, 0.22, 0.018], [4, 0.84, 0.18, 0.015]].forEach(([g, u, l, w], k) => L.push(...weed(sheet(g, u, 1), top(g, u, 1), l, w, 101 + k)));
  // and on the knees and the shins in front, where it kneels in it
  for (const [i, k, l] of [[0, 2.1, 0.2], [1, 2.05, 0.16], [0, 3.3, 0.15], [1, 3.4, 0.13], [4, 2.1, 0.18], [5, 2.0, 0.16]]) { const { p } = along(i, k); L.push(...weed(V.mad(p, out(ANG[i]), 0.05), ROPES[i] + Math.round(k), l, 0.014, 121 + i + Math.round(k * 7))); }
  void at; void bar; void clamp; void CROWN;
  return coarse(make(new Group(L.flat(9), { k: 0.002 }), { h: 0.0044, tris: 1900, tris2: 0, name: 'gleaner, hem', edge: 0.12, hue: 0, melt: 0.02 }), 0.03, 240, { sticks: true });
};
export { bones } from './_rig.mjs';

// The six ropes it stands on. Each is a hawser as thick as a wrist, with a monkey's fist where a knee would be. Where a rope ends its three strands come apart,
// and go round the arms of those who were on it
import { Group } from '../../sdf.mjs';
import { make } from '../../mesh.mjs';
import { coarse } from '../../strips.mjs';
import { ANG, ARM, HEMP, ROPES, RUN, SERVED, STRAND, TARRED, TAU, V, WHOLE, along, ball, clamp, cos, curve, frame, hash, has, hawser, lash, lerp, limb, line, min, out, ring, rope, side, sin, smooth, THICK, thick } from './_rig.mjs';

// a ball of rope wound three times each way, as it is made at the end of a heaving line so that it can be thrown
export function fist(c, R, r, bone, d, paint) {
  const F = frame(d, [0.3, 0.1, 1]), L = [ball(c, R * 0.93, { paint: TARRED(r, { seed: 9 }), k: 0.002, bone })];
  for (let w = 0; w < 3; w++) for (let q = -1; q < 2; q++) {
    const to = F[w], a = F[(w + 1) % 3], h = q * r * 1.86, rr = Math.sqrt(R * R - h * h);
    // each set of turns goes under the next on two sides and over it on the other two
    L.push(ring(V.mad(c, to, h), rr + r * 0.3, r, { to, side: a, paint, k: 0.0012, bone }));
  }
  return L;
}
export const mm = 1.8;
export function rig(i) {
  const L = [], P = RUN(i), t = THICK[i], n = ROPES[i], tarred = i === 1 || i === 2 || i === 5, o = out(ANG[i]);
  const top = V.add(P[0], [-o[0] * 0.06, 0.035, -o[2] * 0.06]);
  L.push(hawser([top, ...P.slice(1)], u => t * lerp(1.05, 0.92, u), WHOLE(i), { turns: 6.4, n: 62, paint: { seed: 11 + i * 7, ...(tarred ? { tar: 0.75, c: [0.34, 0.26, 0.17] } : { c: [0.6, 0.5, 0.35] }) } }));
  // the knee, and turns of thin line above and below it
  const K = along(i, 2), R = i < 2 ? 0.083 : 0.074, r = i < 2 ? 0.0148 : 0.0132;
  L.push(...fist(K.p, R, r, n + 2, V.add(K.d, V.mul(side(ANG[i]), 0.35)), HEMP(r, { seed: 31 + i, tar: tarred ? 0.1 : 0.55, dye: false })));
  const wind = (k, long, fat = 1.16) => { const a = along(i, k - long / 2), b = along(i, k + long / 2), w = thick(i, k) * fat; L.push(lash(a.p, b.p, [[0, w * 0.96, w * 0.96], [0.12, w, w], [0.88, w, w], [1, w * 0.96, w * 0.96]], has(i, k).length > 1 ? [[n + Math.floor(k), 1 - (k % 1)], [n + Math.floor(k) + 1, k % 1]].sort((p, q) => q[1] - p[1])[0][0] : n + k, { pitch: 0.0072 })); };
  wind(1.62, 0.2); wind(2.4, 0.22);
  if (i % 2) wind(3.05, 0.16); else wind(0.62, 0.22);
  // the net is laced to it with a hitch every hand's breadth, down to where the net ends
  for (let k = 0.34; k < 3.1; k += 0.17 + 0.05 * hash(i, Math.round(k * 50), 1, 4)) {
    if (Math.abs(k - 2) < 0.24) continue;
    const { p, d } = along(i, k), w = thick(i, k), tip = V.norm(V.add(d, V.mul(side(ANG[i]), 0.22 * (hash(i, Math.round(k * 50), 2, 4) - 0.5)))), j = has(i, k).sort((a, b) => b[1] - a[1])[0][0];
    L.push(ring(p, w * 1.02, 0.0062, { to: tip, paint: TARRED(0.0062, { seed: 3 + i }), k: 0.001, bone: j }));
  }
  return L;
}
// where the three strands come apart: each goes on round one arm and ends there in a frayed tail. The place is bound with tarred cord
export function cuff(i) {
  const L = [], c = RUN(i)[4], n = ROPES[i], front = i < 2, up = along(i, 3.72).p;
  const w = front ? 0.088 : 0.062;
  L.push(limb(up, V.add(c, [0, front ? -0.055 : -0.03, 0]), [[0, w * 0.74, w * 0.74], [0.35, w * 0.97, w * 0.97], [0.8, w, w], [1, w * 0.86, w * 0.86]], { paint: SERVED(0.0082), k: 0.002, bone: [[n + 3, -0.2], [n + 4, 0.3], [n + 4, 1]] }));
  for (const [y, r] of [[0.085, 0.0125], [0.0, 0.014], [-0.032, 0.012]]) L.push(ring([c[0], c[1] + y, c[2]], w * (y > 0.05 ? 0.93 : 1.0), r, { paint: HEMP(r, { seed: 60 + i, dye: false }), k: 0.0015, bone: n + 4 }));
  for (let j = 0; j < (front ? 3 : 1); j++) {
    const { elbow, wrist } = ARM(i, j), d = V.norm(V.sub(wrist, elbow)), F = frame(d, side(ANG[i])), long = V.len(V.sub(wrist, elbow)), fore = front ? n + 5 + j * 5 : n + 4, turns = front ? 1.9 : 2.6, m = 26, pts = [], a0 = j * 2.1 + i;
    for (let q = 0; q <= m; q++) { const u = q / m, s = lerp(0.02, front ? 0.68 : 0.74, u), a = a0 + u * turns * TAU, rr = lerp(front ? 0.053 : 0.058, front ? 0.037 : 0.041, s); pts.push(V.add(V.mad(elbow, d, s * long), V.add(V.mul(F[0], cos(a) * rr), V.mul(F[2], sin(a) * rr)))); }
    L.push(rope(pts, u => lerp(0.0175, 0.0085, smooth(0.35, 1, u)), { n: m, paint: HEMP(0.0165, { seed: 71 + i * 5 + j, dye: false, tar: (i + j) % 3 === 0 ? 0.6 : 0.1 }), k: 0.002, bone: fore }));
  }
  return L;
}
void min; void clamp; void curve; void STRAND; void line;
export default () => coarse(make(new Group([0, 1, 2, 3, 4, 5].flatMap(i => [...rig(i), ...cuff(i)]).flat(9), { k: 0.0025 }), { h: 0.0062, tris: 7000, tris2: 0, name: 'gleaner, ropes', edge: 0.11, hue: 0, melt: 0.02 }), 0.042, 950, { sticks: true });
export { bones } from './_rig.mjs';

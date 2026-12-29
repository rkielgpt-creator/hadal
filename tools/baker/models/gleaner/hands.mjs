// The arms that the two ropes in front end in, three on each, and the one at the end of each of the others. They are sculpted as they stand: on their hands
import { Group } from '../../sdf.mjs';
import { make } from '../../mesh.mjs';
import { coarse } from '../../strips.mjs';
import { arm, planted } from '../../anatomy.mjs';
import { ANG, ARM, HAND, HEMP, HINDHAND, ROPES, V, abs, clamp, cos, frame, lathe, lerp, limb, noise, ring, side, sin, smooth } from './_rig.mjs';
import { CLOTHES, NAILS, PEOPLE } from './_people.mjs';

// a sleeve that has been pushed up, or torn off: a wall of cloth round the arm from s0 to s1 of the forearm, with folds that go round it
export function sleeve(elbow, wrist, s0, s1, r0, r1, cloth, bone, seed = 1, ragged = 0.012) {
  const d = V.norm(V.sub(wrist, elbow)), long = V.len(V.sub(wrist, elbow)), h = (s1 - s0) * long;
  return lathe(V.mad(elbow, d, s0 * long), [[r0 * 0.86, 0], [r0, h * 0.16], [lerp(r0, r1, 0.45), h * 0.55], [r1, h]], u => lerp(0.0065, 0.0042, u), {
    to: d, side: [0.3, 0.1, 1], paint: CLOTHES[cloth], k: 0.003, bone, reach: 0.02,
    warp: (a, y) => 0.0052 * sin((y / h) * 15 + 1.6 * sin(a + seed) + 0.9 * sin(2 * a + seed * 2)) * smooth(0, 0.2, y / h) + 0.004 * sin(3 * a + seed) * (y / h),
    lift: a => ragged * (noise(cos(a) * 2.4, sin(a) * 2.4, seed) + 0.5 * noise(cos(a) * 7, sin(a) * 7, seed + 2)),
  });
}
const WHO = [[0, 1, 2], [3, 5, 4], [2], [0], [5], [3]];
export const mm = 1.5;
export const fine = 1.05;
export function one(i, j = 0) {
  const { elbow, wrist, way } = ARM(i, j), front = i < 2, n = ROPES[i], fb = front ? n + 5 + j * 5 : n + 4, hb = front ? fb + 1 : n + 5, P = PEOPLE[WHO[i][j]], size = front ? HAND : HINDHAND;
  const s = (i + j) % 2 ? 1 : -1, across = V.cross(way, [0, 1, 0]), L = [];
  const A = arm({ shoulder: V.add(V.mad(elbow, V.norm(V.sub(elbow, wrist)), 0.27), V.mul(way, -0.02)), elbow, wrist, side: s, fold: V.add(V.mul(across, s * 0.8), V.mul(way, -0.5)), palm: V.add(V.mul(way, -1), [0, -0.25, 0]), thick: front ? 1.0 : 1.1, deltoid: false,
    bones: { trunk: n + 4, upper: front ? n + 4 : n + 4, fore: fb, hand: hb }, hand: { ...planted(wrist, way, size, 0.002), bones: { hand: hb, fingers: front ? [0, 1, 2, 3].map(() => [hb + 1, hb + 2, hb + 2]) : [0, 1, 2, 3].map(() => hb + 1), thumb: [hb, hb + (front ? 3 : 2), hb + (front ? 3 : 2)] }, long: P.long || 1 }, nails: NAILS, ...P });
  L.push(...A.slice(1));
  return { L, elbow, wrist, way, fb, hb, across, s };
}
export function front(i) {
  const L = [], q = [0, 1, 2].map(j => one(i, j));
  q.forEach(({ L: l }) => L.push(...l));
  const wrap = (k, s0, s1, r0, r1, c, rag) => L.push(sleeve(q[k].elbow, q[k].wrist, s0, s1, r0, r1, c, q[k].fb, i * 3 + k, rag));
  if (i === 0) {
    wrap(0, 0.02, 0.4, 0.063, 0.058, 0); // the drifterman's gansey, pushed up to the elbow
    wrap(2, 0.02, 0.74, 0.058, 0.047, 1, 0.022); // an old man's shirt
    // the net girl's plaited cord, for luck
    const { wrist, elbow, fb } = q[1], d = V.norm(V.sub(wrist, elbow));
    for (const e of [0.05, 0.066]) L.push(ring(V.mad(wrist, d, -e), 0.0365, 0.0042, { to: V.norm(V.add(d, [0.1, 0, 0.05 + e])), paint: HEMP(0.0042, { c: [0.52, 0.1, 0.07], dye: false, tar: 0 }), k: 0.001, bone: fb }));
  } else {
    wrap(1, 0.02, 0.86, 0.054, 0.044, 5, 0.006); // the schoolmistress, buttoned to the wrist
    wrap(2, 0.02, 0.5, 0.068, 0.062, 2, 0.02);
  }
  return L;
}
export function hind(i) {
  const q = one(i), L = [...q.L];
  if (i === 2) L.push(sleeve(q.elbow, q.wrist, 0.04, 0.66, 0.062, 0.05, 4, q.fb, 5, 0.016));
  if (i === 4) L.push(sleeve(q.elbow, q.wrist, 0.04, 0.8, 0.06, 0.049, 3, q.fb, 8, 0.02));
  if (i === 5) { const d = V.norm(V.sub(q.wrist, q.elbow)); for (let k = 0; k < 5; k++) L.push(limb(V.mad(q.wrist, d, -0.02 - k * 0.021), V.mad(q.wrist, d, -0.047 - k * 0.021), [[0, 0.0395 + 0.001 * k, 0.0335 + 0.0015 * k], [1, 0.041 + 0.001 * k, 0.035 + 0.0015 * k]], { side: V.add(q.across, [0, 0.12 * (k % 2 ? 1 : -1), 0]), paint: CLOTHES[1], k: 0.0015, bone: q.fb })); }
  return L;
}
void abs; void clamp; void frame; void side; void ANG;
export default () => coarse(make(new Group([...front(0), ...front(1), ...[2, 3, 4, 5].flatMap(hind)].flat(9), { k: 0.003 }), { h: 0.0042, tris: 6000, tris2: 0, name: 'gleaner, hands', edge: 0.065, hue: 0, melt: 0.03 }), 0.034, 720, { sticks: true });
export { bones } from './_rig.mjs';

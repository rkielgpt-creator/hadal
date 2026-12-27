// Her head: what the veil lies on. She was thirty-one. The sea has kept her so, and has taken the colour
import { D, Group, N, V, abs, at, ball, bar, clamp, cos, field, frame, hypot, lerp, limb, max, min, mixIn, noise, rope, sin, skin, smooth, lip } from './_rig.mjs';
import { head, neck } from '../../anatomy.mjs';

export const C = [0, 1.556, -0.076], SIZE = 0.232, FACE = V.norm([0, -0.3, 1]), UP = V.norm([0, 1, 0.3]);
const U = V.norm(V.sub(UP, V.mul(FACE, V.dot(UP, FACE)))), X = V.cross(U, FACE);
// a point as the face has it: across, up, out, in sizes of the head
export const local = p => { const q = V.sub(p, C); return [V.dot(q, X) / SIZE, V.dot(q, U) / SIZE, V.dot(q, FACE) / SIZE]; };
export const world = (x, y, z) => V.add(C, V.add(V.add(V.mul(X, x * SIZE), V.mul(U, y * SIZE)), V.mul(FACE, z * SIZE)));
export const PALE = skin({ tone: [0.68, 0.63, 0.59], dead: 0.55, wet: 0.5, blue: 0.3, red: 0.12, veins: 0.7, wrinkles: 0.25, seed: 4 });
export const face = () => [
  neck({ from: [0, 1.34, -0.15], to: V.add(C, V.add(V.mul(U, -0.3 * SIZE), V.mul(FACE, -0.1 * SIZE))), bones: { neck: N.neck, head: N.head }, thick: 0.86, gaunt: 0.35, skin: PALE, seed: 4 }),
  head({ at: C, face: FACE, up: UP, size: SIZE, bones: { head: N.head }, jaw: 0.18, eyes: 'closed', ears: false, gaunt: 0.3, skin: PALE, lips: lip({ c: [0.44, 0.3, 0.31] }), seed: 4 }),
];
// the comb: her mother's, tortoiseshell. It has taken root, and it can be raised
export const TINES = [-0.98, -0.66, -0.33, 0, 0.33, 0.66, 0.98];
export const ROOTS = world(0, 0.36, -0.2), LEAN = V.norm([0, 1, -0.32]);
const HORN = { c: [0.2, 0.105, 0.05], rough: 0.24, soft: 0.45, lay: 27, scl: 5, look(t, x, y, z) { const n = noise(x * 34, y * 20, z * 34, 3); mixIn(t, [0.42, 0.24, 0.09], smooth(0.05, 0.4, n) * 0.8); mixIn(t, [0.06, 0.03, 0.022], smooth(0.0, -0.4, n) * 0.8); } };
export const tine = i => { const a = TINES[i], d = V.norm(V.add(V.mul(LEAN, cos(a * 0.46)), [sin(a * 0.46), 0, 0])), l = 0.235 - 0.045 * abs(a); return [V.add(ROOTS, [sin(a) * 0.05, -0.02 - 0.012 * a * a, 0]), V.add(ROOTS, V.add([sin(a) * 0.022, 0, 0], V.mul(d, l)))]; };
export const comb = () => {
  const L = [], fan = V.cross([1, 0, 0], LEAN), at_ = p => { const q = V.sub(p, ROOTS); return [q[0], V.dot(q, LEAN), V.dot(q, fan)]; };
  TINES.forEach((_, i) => { const [a, b] = tine(i); L.push(rope([a, V.add(V.lerp(a, b, 0.5), V.mul(fan, 0.006)), b], [0.0068, 0.0056, 0.0034], { n: 8, paint: HORN, bone: N.head, k: 0.004 }), ball(b, 0.0072, { paint: { c: [0.56, 0.53, 0.47], rough: 0.2, lay: 27, scl: 5, soft: 0.4 }, bone: N.head, k: 0.002 })); });
  // a web between them, cut through in leaves
  L.push(field([...V.mad(ROOTS, LEAN, 0.1), 0.18], (x, y, z) => {
    const [u, v, w] = at_([x, y, z]), a = Math.atan2(u, v + 0.1) / 0.42, r = hypot(u, v + 0.1), top = 0.293 - 0.04 * abs(a) + 0.008 * cos(a * 19), f = ((a * 3.03) % 1 + 1) % 1 - 0.5, hole = max(0.0085 - hypot(f * r * 0.14, (r - 0.235) * 0.3), 0.0065 - hypot(f * r * 0.14, (r - 0.165) * 0.35));
    return max(abs(w - 0.006 * sin(min(v, 0.1) * 30)) - 0.0021, r - top, abs(a) - 1.08, 0.1 - r, hole);
  }, { paint: HORN, bone: N.head, k: 0.003 }));
  return L;
};
// her hair, put up. What the veil shows of it is a shape
const HAIR = { c: [0.05, 0.043, 0.042], rough: 0.34, soft: 0.2, lay: 12, scl: 10, look(t, x, y, z) { const q = local([x, y, z]); mixIn(t, [0.17, 0.15, 0.15], smooth(0.1, 0.5, noise(Math.atan2(q[0], q[2] + 0.4) * 30, q[1] * 3, 1, 5)) * 0.5); } }, strandsOf = (x, y, z) => { const q = local([x, y, z]), a = Math.atan2(q[0], 0.55 - q[1]); return 0.0014 * noise(a * 34, q[2] * 4, 2, 3) + 0.001 * noise(a * 90, q[2] * 6, 4, 3); };
export const hair = () => [ball(world(0, 0.1, -0.2), [0.098, 0.1, 0.104], { paint: HAIR, bump: strandsOf, amp: 0.003, bone: N.head, k: 0.006 }), ball(world(0, 0.2, 0.06), [0.07, 0.06, 0.06], { paint: HAIR, bump: strandsOf, amp: 0.003, bone: N.head, k: 0.02 }), ball(world(0, -0.02, -0.52), [0.062, 0.058, 0.05], { paint: HAIR, bump: strandsOf, amp: 0.003, bone: N.head, k: 0.012 })];
// what cloth meets of the comb: all of it, closed, and thicker than it is
export const combHull = () => {
  const fan = V.cross([1, 0, 0], LEAN);
  return field([...V.mad(ROOTS, LEAN, 0.1), 0.2], (x, y, z) => { const q = V.sub([x, y, z], ROOTS), u = q[0], v = V.dot(q, LEAN), w = V.dot(q, fan), a = Math.atan2(u, v + 0.1) / 0.46, r = hypot(u, v + 0.1), top = 0.345 - 0.045 * abs(a); return max(abs(w) - 0.011, r - top, (abs(a) - 1.06) * 0.12, 0.08 - r) * 0.9; }, { paint: HORN, bone: N.head, k: 0.012 });
};

// Its forelegs. A ship's block does for a shoulder blade: the strands come down from the withers, go through it, and pull at the elbow. That is all a leg is to it: a tackle
import { Group, ball, bar, box, cut, drum, field, limb, mirror, ring, rope } from '../../sdf.mjs';
import { make } from '../../mesh.mjs';
import { BLOCK, CHEST, FORE, HEMP, HOOKS, IRON, LAY, OAKUM, SERVED, STRAND, TARDIP, TARRED, TAU, V, at, clamp, fan, frame, hash, hawser, lash, lerp, line, noise, over, smooth } from './_rig.mjs';
const { sin, cos, abs, max, min, PI, hypot } = Math;

// a single block. c: its middle, up: which way it hangs, out: which way its cheek looks
export function block(c, up, out, size, bone, seed) {
  const F = frame(up, V.cross(up, out)), H = { F: [F[0], F[1], F[2]], bone, stiff: true }, [a, b, t] = [size * 0.36, size * 0.54, size * 0.2], paint = BLOCK(seed), G = [], X = F[0], Y = F[1], Z = V.norm(V.cross(F[0], F[1])), P = (x, y, z) => [0, 1, 2].map(i => c[i] + X[i] * x + Y[i] * y + Z[i] * z);
  const local = f => (x, y, z) => { const q = V.sub([x, y, z], c); return f(V.dot(q, X), V.dot(q, Y), V.dot(q, Z)); };
  // the shell: an egg with its two cheeks planed, a slot through it for the rope and a groove round it for the strop
  G.push(field([...c, b * 1.1], local((x, y, z) => {
    const k = hypot(x / a, y / b), e = (k - 1) * min(a, b) * 0.86, w = abs(z) - t * (1 - 0.32 * clamp(k) ** 3), d = max(e, w) + 0.004, r = min(max(e + 0.006, w + 0.006), 0) + hypot(max(e + 0.006, 0), max(w + 0.006, 0)) - 0.006;
    const slot = max(abs(z) - t * 0.34, abs(x) - a * 0.62), groove = hypot(abs(k - 1.06) * min(a, b), z) - t * 0.46;
    void d;
    return max(r, -slot, -groove) * 0.8;
  }), { paint: { ...paint, fine: paint.fine && ((x, y, z) => { const q = V.sub([x, y, z], c); return paint.fine(V.dot(q, X), V.dot(q, Y), V.dot(q, Z)); }), look(t_, x, y, z, own) { const q = V.sub([x, y, z], c); paint.look(t_, V.dot(q, X), V.dot(q, Y), V.dot(q, Z), own); } }, k: 0.001, bone, stiff: true }));
  // the wheel in it, the pin it runs on, and the pin's washer
  G.push(drum(c, a * 0.8, t * 0.27, 0.003, { to: Z, paint: BLOCK(seed + 1), k: 0.0008, bone, stiff: true }), bar(P(0, 0, -t * 1.12), P(0, 0, t * 1.12), size * 0.058, size * 0.058, { paint: IRON, k: 0.001, bone, stiff: true }));
  for (const s of [1, -1]) G.push(drum(P(0, 0, s * t * 1.0), size * 0.115, 0.0032, 0.0014, { to: Z, paint: IRON, k: 0.001, bone, stiff: true }), box(P(0, 0, s * t * 1.12), [size * 0.05, size * 0.012, 0.0035], 0.001, { F: [X, Y, Z], paint: IRON, k: 0.001, bone, stiff: true }));
  // the strop: a ring of rope laid in the groove, and seized above it
  const r = t * 0.5, L = [];
  for (let i = 0; i <= 28; i++) { const q = (i / 28) * TAU; L.push(P(sin(q) * (a + r * 0.5), cos(q) * (b + r * 0.5), 0)); }
  G.push(rope(L, r, { paint: TARRED(r, { seed: seed + 5, tar: 0.6 }), k: 0.001, bone, stiff: true, n: 40 }));
  G.push(limb(P(0, b * 1.02, 0), P(0, b * 1.34, 0), [[0, r * 1.7, r * 1.35], [0.5, r * 1.35, r * 1.25], [1, r * 1.6, r * 1.3]], { side: X, paint: SERVED(0.0055), k: 0.003, bone, stiff: true }));
  void H;
  return G;
}
// a paw: a knot for the pad, four bights of rope for toes, a spike driven through each. t: where the toes begin, h: the hand's bone
export function paw(t, hand, toes, o = {}) {
  const w = o.wide || 1, G = [], p = V.add(t, [0, 0, 0.004]);
  G.push(limb(V.add(t, [0, 0.012, -0.026]), V.add(t, [0, 0.0, 0.026]), [[0, 0.028 * w, 0.02], [0.5, 0.038 * w, 0.026], [1, 0.034 * w, 0.02]], { paint: SERVED(0.0065), side: [1, 0, 0], k: 0.006, bone: [[hand, 0], [toes, 0.45]] }));
  for (let i = 0; i < 4; i++) {
    const u = (i - 1.5) / 1.5, mid = i === 1 || i === 2, x = u * 0.034 * w, z = mid ? 0.062 : 0.043, r = 0.0158 * (mid ? 1.04 : 0.96), a = V.add(p, [x * 0.72, 0.006, 0.0]), b = V.add(p, [x * 0.98, 0.026, z * 0.5]), c = V.add(p, [x * 1.12, 0.012, z * 0.94]), d = V.add(p, [x * 1.14, -0.017, z * 0.98]);
    G.push(rope([a, b, c, d], [r * 0.95, r * 1.12, r * 1.06, r * 0.86], { paint: HEMP(r, { seed: 81 + i, tar: 0.5 }), k: 0.003, n: 12, bone: toes }));
    // under each a pad, dipped in tar
    G.push(ball(V.add(p, [x * 1.1, -0.026, z * 0.86]), [0.0125, 0.0085, 0.0155], { paint: TARDIP, k: 0.004, bone: toes }));
    G.push(rope([V.add(c, [0, 0.003, 0.004]), V.add(p, [x * 1.18, 0.004, z + 0.024]), V.add(p, [x * 1.21, -0.014, z + 0.035]), V.add(p, [x * 1.21, -0.034, z + 0.036])], [0.0072, 0.0066, 0.0046, 0.0009], { paint: HOOKS, k: 0.0012, n: 9, bone: toes, stiff: true }));
  }
  G.push(ball(V.add(t, [0, -0.021, -0.012]), [0.026 * w, 0.012, 0.022], { paint: TARDIP, k: 0.006, bone: [[toes, 0]] }));
  return G;
}
export const mm = 1.6;
const swap = { 10: 15, 11: 16, 12: 17, 13: 18, 14: 19 };
export default () => {
  const { blade, arm, fore, hand, toes } = FORE(1), W = at(blade), S = at(arm), E = at(fore), H = at(hand), T = at(toes), G = [];
  // ───── the shoulder
  const up = V.norm(V.sub(W, S)), c = V.add(V.lerp(W, S, 0.56), [0.036, 0.004, 0]);
  G.push(block(c, up, [1, 0.06, 0], 0.152, blade, 31));
  // from the withers down into it: before, over and behind
  const top = V.mad(c, up, 0.098), low = V.mad(c, up, -0.082);
  G.push(fan([[0.034, 0.835, 0.31], [0.036, 0.838, 0.15]], [V.add(top, [0.004, 0, 0.018]), V.add(top, [0.004, 0, -0.02])], 5, 0.0165, { out: [1, 0.25, 0], rise: 0.016, seed: 2, bone: [[CHEST, 0], [CHEST, 0.25], [blade, 0.7]] }));
  // behind the block, from the edge of the blade to the elbow: the great muscle of the arm
  G.push(limb([0.085, 0.69, 0.2], V.add(E, [0.002, 0.035, -0.012]), [[0, 0.022, 0.05], [0.4, 0.03, 0.058], [1, 0.026, 0.032]], { paint: OAKUM, k: 0.014, side: [1, 0, 0], bone: [[blade, 0], [arm, 0.45], [arm, 0.8], [fore, 1.2]] }));
  G.push(fan([[0.046, 0.806, 0.15], [0.096, 0.748, 0.225]], [V.add(E, [0.006, 0.0, -0.034]), V.add(E, [0.022, 0.028, 0.004])], 5, 0.0175, { mid: [[0.108, 0.615, 0.15], [0.137, 0.605, 0.255]], out: [1, 0, -0.4], rise: 0.008, seed: 3, bone: [[blade, 0], [blade, 0.28], [arm, 0.55], [fore, 1.05]] }));
  // before it, from the point of the shoulder: two strands to the forearm
  G.push(limb(V.add(S, [-0.004, 0.02, 0]), E, [[0, 0.036, 0.042], [0.5, 0.034, 0.038], [1, 0.029, 0.031]], { paint: OAKUM, k: 0.012, side: [1, 0, 0], bone: [[blade, 0], [arm, 0.2], [arm, 0.8], [fore, 1.1]] }));
  G.push(fan([V.add(low, [-0.012, 0.004, 0.026]), V.add(low, [0.014, 0.0, -0.004])], [V.add(E, [-0.012, -0.022, 0.026]), V.add(E, [0.02, -0.018, 0.018])], 3, 0.0175, { out: [0.35, 0, 1], rise: 0.02, seed: 4, bone: [[blade, 0], [arm, 0.3], [arm, 0.75], [fore, 1.02]] }));
  // and across the breast to the other side
  G.push(fan([[0.0, 0.6, 0.392], [0.0, 0.5, 0.33]], [V.add(S, [0.006, 0.005, 0.03]), V.add(V.lerp(S, E, 0.6), [0.014, 0, 0.03])], 4, 0.0165, { out: [0.2, -0.1, 1], rise: 0.014, seed: 5, bone: [[CHEST, 0], [CHEST, 0.3], [arm, 0.9]] }));
  // ───── the elbow: a lashing over a knob
  G.push(ball(V.add(E, [0.002, 0.004, -0.006]), [0.032, 0.034, 0.036], { paint: SERVED(0.0068), k: 0.008, bone: [[fore, 0]] }), ball(V.add(E, [0.0, 0.026, -0.034]), [0.017, 0.02, 0.018], { paint: SERVED(0.0068), k: 0.01, bone: [[fore, 0]] }));
  // ───── the forearm: three strands laid hard, and the sinew that lifts the paw standing off behind it
  G.push(hawser([V.add(E, [0, -0.008, 0.002]), V.lerp(E, H, 0.33), V.lerp(E, H, 0.7), H], [0.035, 0.0325, 0.0245, 0.0215], [[fore, 0], [fore, 0.88], [hand, 1.1]], { turns: 1.7, n: 26 }));
  G.push(rope([V.add(E, [0.0, -0.02, -0.03]), V.add(V.lerp(E, H, 0.5), [0, 0, -0.036]), V.add(H, [0, 0.03, -0.031]), V.add(H, [0, -0.012, -0.02])], [0.0115, 0.0095, 0.0085, 0.0095], { paint: TARRED(0.0095, { seed: 9 }), k: 0.002, n: 14, bone: [[fore, 0], [fore, 0.82], [hand, 1.05]] }));
  // ───── the wrist: served, with a stopper knot behind it
  G.push(lash(V.add(H, [0, 0.05, -0.002]), V.add(H, [0, -0.03, 0.006]), [[0, 0.0255, 0.026], [0.45, 0.0295, 0.031], [1, 0.025, 0.027]], [[fore, 0], [fore, 0.35], [hand, 0.8]], { side: [1, 0, 0] }));
  G.push(ball(V.add(H, [0, -0.012, -0.03]), [0.013, 0.015, 0.012], { paint: HEMP(0.012, { seed: 13, tar: 0.5 }), k: 0.004, bone: hand }));
  // ───── the pastern and the paw
  for (const x of [-0.013, 0.013]) G.push(rope([V.add(H, [x * 0.9, -0.01, 0.004]), V.add(V.lerp(H, T, 0.5), [x, 0.004, 0.006]), V.add(T, [x * 1.3, 0.012, 0.0])], [0.0165, 0.0165, 0.018], { paint: HEMP(0.0165, { seed: 17 + (x > 0 ? 1 : 0), tar: 0.3 }), k: 0.003, n: 9, bone: [[hand, 0], [hand, 0.8], [toes, 1.2]] }));
  G.push(paw(T, hand, toes));
  const L = G.flat(9);
  return make(new Group([...L, ...L.map(s => mirror(s, swap))], { k: 0.003 }), { h: 0.0042, tris: 5600, tris2: 520, name: 'hound, forelegs', edge: 0.05, hue: 0, melt: 0.025 });
};
export { bones } from './_rig.mjs';

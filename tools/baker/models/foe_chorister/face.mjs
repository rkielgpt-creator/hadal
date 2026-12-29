// The eight fingers that hold the face shut. They grow out of it where the cheekbones were, four from each side, the right ones a finger's width lower so that
// they lace, and they are fingers: three bones, swollen red knuckles, skin pruned by thirty years of water, long split nails with dirt under them. They lie over
// the hole like the hands of someone who holds a door shut, no two alike. When it sings the game turns each outward about its root (bones 22 to 37).
import { Group, V, ball, bar, box, clamp, cut, lerp, limb, noise, rope, smooth } from '../../sdf.mjs';
import { make } from '../../mesh.mjs';
import { mark, nail } from '../../anatomy.mjs';
import { over } from '../../matter.mjs';
import { B, P, PALE } from './frame.mjs';
const { abs, max, min, sin, cos, sqrt, PI } = Math;

export const fine = 1.9;
// how each of them lies. Both rows droop towards the middle, as the hands of someone who falls asleep holding a door; the third on its right lies across the
// one it should lie beside, and under those two they have slipped apart. [second knuckle: across, height, forward], [its end: across, height, forward], how thick, its nail
const HOLD = {
  1: [[[0.02, 1.9535, 0.153], [-0.029, 1.9405, 0.123], 1.0, 0.011], [[0.022, 1.913, 0.159], [-0.034, 1.8985, 0.127], 1.06, 0.009], [[0.018, 1.872, 0.147], [-0.033, 1.8515, 0.118], 1.03, 0.014], [[0.024, 1.8375, 0.146], [-0.022, 1.8205, 0.117], 0.94, 0.0065]],
  [-1]: [[[-0.019, 1.9345, 0.158], [0.033, 1.9205, 0.128], 1.02, 0.0085], [[-0.023, 1.8975, 0.153], [0.027, 1.8865, 0.13], 1.05, 0.012], [[-0.019, 1.8745, 0.171], [0.036, 1.8815, 0.161], 1.0, 0], [[-0.021, 1.8165, 0.14], [0.021, 1.8035, 0.115], 0.93, 0.01]],
};
const CLAW = seed => { const N = nail({ c: [0.33, 0.25, 0.165], dirt: 0.7 }); return over({ ...N, scl: 12 }, { fine: (x, y, z, own) => 0.00022 * sin(own()[0] * 5200 + 2 * noise(y * 200, z * 200, seed)), look(t, x, y, z, own) {
  // a split runs up it from the end; the end is black
  const q = own(), e = smooth(0.0, 0.011, q[1] + 0.002 * noise(q[0] * 700, 1, seed)), c = smooth(0.0006, 0.0002, abs(q[0] - 0.0012 * sin(seed * 3.1) - 0.1 * q[1])) * smooth(-0.002, 0.004, q[1]);
  t.c = V.lerp(t.c, [0.05, 0.036, 0.028], max(e * 0.85, c * 0.9));
  t.c = V.lerp(t.c, [0.5, 0.4, 0.36], 0.6 * smooth(-0.006, -0.0105, q[1]));
} }); };

function finger(k, s) {
  const a = (s > 0 ? 22 : 30) + k * 2, [M, T, w, long] = HOLD[s][k], seed = k + (s > 0 ? 1 : 5), R = P(a), J = P(a + 1), y = R[1];
  const d1 = V.norm(V.sub(J, R)), d2 = V.norm(V.sub(M, J)), d3 = V.norm(V.sub(T, M)), up = [0, 1, 0], back = d => { const n = V.norm(V.cross(up, d)); return V.dot(n, V.sub(V.lerp(J, M, 0.5), [0, y, 0.09])) < 0 ? V.mul(n, -1) : n; }, n1 = back(d1), n2 = back(d2), n3 = back(d3), nJ = V.norm(V.add(n1, n2)), nM = V.norm(V.add(n2, n3));
  const L = [], crease = (c, d, n, h, e, dark) => ({ p: [-1, -0.5, 0, 0.5, 1].map(v => V.add(V.mad(V.mad(c, d, e * (1 + 0.25 * v * v)), n, 0.0), [0, v * h, 0])), n, w: 0.0013, h: -0.0011 * dark, c: [0.56, 0.42, 0.43], deep: 0.013 });
  // loose skin over the backs of the joints, in folds; blood in the knuckles; the hollows between tendon and bone
  for (const e of [-0.0068, -0.0042, -0.0014, 0.0015, 0.0044]) L.push(crease(J, V.norm(V.add(d1, d2)), nJ, 0.0072 * w, e, e === -0.0014 ? 1.2 : 0.8));
  for (const e of [-0.0028, 0, 0.0027]) L.push(crease(M, V.norm(V.add(d2, d3)), nM, 0.0058 * w, e, 0.75));
  for (const [c, n, r, col] of [[J, nJ, 0.0145, [0.88, 0.7, 0.69]], [M, nM, 0.0125, [0.9, 0.74, 0.74]], [V.mad(R, d1, 0.004), n1, 0.015, [0.74, 0.5, 0.5]], [T, V.mul(n3, -1), 0.013, [0.78, 0.62, 0.72]], [V.lerp(J, M, 0.5), V.mul(n2, -1), 0.02, [0.8, 0.74, 0.86]]]) L.push({ p: [V.mad(c, up, -0.002), V.mad(c, up, 0.002)], n, w: r, h: 0, c: col, deep: 0.02 });
  // the creases on the inside, where it bends, and the pruned ball of its end
  for (const [c, d, n, h] of [[J, d1, nJ, 0.0065], [M, d2, nM, 0.0055]]) for (const e of [-0.0016, 0.0016]) L.push({ ...crease(c, d, V.mul(n, -1), h, e, 1), w: 0.0013 });
  for (let i = -2; i <= 2; i++) L.push({ p: [V.add(V.mad(M, d3, 0.012), [0, i * 0.0019, 0]), V.add(V.mad(T, d3, 0.001), [0, i * 0.0014 + 0.0008 * sin(i * 3 + seed), 0])], n: V.mul(n3, -1), w: 0.0009, h: -0.0009, c: [0.7, 0.6, 0.62], deep: 0.012 });
  // the cord along its back, and a vein that crosses it
  L.push({ p: [V.mad(R, n1, 0.006), V.mad(V.lerp(R, J, 0.75), n1, 0.006)], n: n1, w: 0.0021, h: 0.0009, c: [1.04, 1.02, 0.98], deep: 0.01 });
  L.push({ p: [V.add(V.mad(R, d1, 0.008), [0, 0.005, 0]), V.add(V.lerp(R, J, 0.5), [0, 0.0008, 0]), V.add(V.lerp(R, J, 0.85), [0, -0.005, 0])], n: n1, w: 0.0015, h: 0.0006, c: [0.62, 0.66, 0.88], deep: 0.012 });
  const S = mark(PALE(11 + seed), L), o = { paint: S, k: 0.005, side: up }, knob = (c, r, b, k = 0.006) => ball(c, r.map(v => v * w), { to: up, paint: S, k, bone: b }), out = [
    // the root, thick and round where it leaves the cheek
    limb(V.mad(R, d1, -0.012), J, [[0, 0.0112 * w, 0.0118 * w], [0.25, 0.0101 * w, 0.0109 * w], [0.6, 0.0089 * w, 0.0096 * w], [1, 0.0082 * w, 0.0085 * w]], { ...o, bone: a }),
    knob(V.mad(R, n1, 0.0016), [0.0104, 0.0098, 0.0108], a),
    // the flesh on the inside of each bone, slack and pushed up beside the next
    ball(V.mad(V.lerp(R, J, 0.45), n1, -0.003), [0.0078 * w, 0.021, 0.0072 * w], { to: d1, side: up, paint: S, k: 0.007, bone: a }),
    // a knuckle is two low knobs and a hollow, not a ball
    knob(V.add(V.mad(J, nJ, 0.0009), [0, 0.0026 * w, 0]), [0.0078, 0.0058, 0.0083], [[a, 0], [a + 1, 1]], 0.009), knob(V.add(V.mad(J, nJ, 0.0009), [0, -0.0026 * w, 0]), [0.0078, 0.0058, 0.0083], [[a, 0], [a + 1, 1]], 0.009),
    limb(J, M, [[0, 0.008 * w, 0.0083 * w], [0.35, 0.0082 * w, 0.0085 * w], [0.7, 0.0076 * w, 0.0079 * w], [1, 0.0071 * w, 0.0073 * w]], { ...o, bone: a + 1 }),
    ball(V.mad(V.lerp(J, M, 0.45), n2, -0.003), [0.0069 * w, 0.0185, 0.0062 * w], { to: d2, side: up, paint: S, k: 0.006, bone: a + 1 }),
    knob(V.add(V.mad(M, nM, 0.0006), [0, 0.002 * w, 0]), [0.0066, 0.0052, 0.007], a + 1, 0.008), knob(V.add(V.mad(M, nM, 0.0006), [0, -0.002 * w, 0]), [0.0066, 0.0052, 0.007], a + 1, 0.008),
    limb(M, T, [[0, 0.007 * w, 0.0071 * w], [0.4, 0.007 * w, 0.0071 * w], [0.8, 0.0066 * w, 0.0063 * w], [1, 0.0056 * w, 0.0051 * w]], { ...o, bone: a + 1 }),
    // the ball of its end, broad and flat where it presses
    ball(V.mad(V.lerp(M, T, 0.78), n3, -0.0024), [0.0066 * w, 0.0125, 0.0054 * w], { to: d3, side: up, paint: S, k: 0.005, bone: a + 1 }),
  ];
  // the nail in its bed, long, curved, split; one has come off and left the raw bed
  const c = V.mad(V.lerp(M, T, 0.82), n3, 0.0052 * w);
  if (long) {
    out.push(ball(V.mad(c, d3, long * 0.42), [0.0057 * w, 0.0105 + long * 0.6, 0.0024], { to: V.norm(V.mad(d3, n3, -0.1)), side: up, paint: CLAW(seed), bone: a + 1, k: 0.0008 }));
    if (seed % 3 === 1) out.push(cut(box(V.mad(c, d3, long * 0.9 + 0.006), [0.0006, 0.006, 0.006], 0.0002, { to: d3, side: up }), { k: 0.0005, bone: a + 1, paint: CLAW(seed) }));
  } else out.push(cut(ball(V.mad(c, n3, 0.0022), [0.0042, 0.0082, 0.0026], { to: d3, side: up, paint: { c: [0.3, 0.08, 0.08], rough: 0.25, lay: 7, scl: 16 } }), { k: 0.0012, bone: a + 1 }));
  return new Group(out, { k: 0.001 });
}

export default () => [1, -1].map(s => make(new Group([0, 1, 2, 3].map(k => finger(k, s))), { h: 0.0021, tris: 930, tris2: 180, melt: 0.01, hue: 0, name: 'the fingers' }));
export const bones = B;
const sing = {};
for (let i = 0; i < 8; i++) {
  const s = i < 4 ? 1 : -1, a = 22 + i * 2;
  sing[a] = [0, s * 70, 0];
  sing[a + 1] = [0, s * 40, 0];
}
export const poses = { sing };

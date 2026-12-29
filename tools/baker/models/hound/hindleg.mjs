// Its hind legs. At each hip a deadeye, the round block with three holes that holds a mast up, and rove through it the lines that throw the whole hound forward
import { Group, ball, cut, drum, field, limb, mirror, ring, rope } from '../../sdf.mjs';
import { make } from '../../mesh.mjs';
import { BLOCK, HEMP, HIND, HIPS, IRON, OAKUM, SERVED, TARRED, TAU, V, at, clamp, fan, frame, hash, hawser, lash, lerp, line, noise, smooth } from './_rig.mjs';
import { paw } from './foreleg.mjs';
const { sin, cos, abs, max, min, PI, hypot } = Math;

// a deadeye: a disc of elm with three holes and a groove round its edge. out: which way it faces
export function deadeye(c, out, R, t, bone, seed, up = [0, 1, 0]) {
  const Z = V.norm(out), X = V.norm(V.cross(up, Z)), Y = V.cross(Z, X), paint = BLOCK(seed), holes = [0, 1, 2].map(i => [sin((i / 3) * TAU + PI) * R * 0.46, cos((i / 3) * TAU + PI) * R * 0.46]), P = (x, y, z) => [0, 1, 2].map(i => c[i] + X[i] * x + Y[i] * y + Z[i] * z), G = [];
  const q = (x, y, z) => { const d = V.sub([x, y, z], c); return [V.dot(d, X), V.dot(d, Y), V.dot(d, Z)]; };
  G.push(field([...c, R * 1.15], (x, y, z) => {
    const [a, b, w] = q(x, y, z), r = hypot(a, b), h = t * (1 - 0.35 * clamp(r / R) ** 2.5), e = max(r - R, abs(w) - h), u = max(r - R + 0.007, abs(w) - h + 0.007), d = u > 0 && r - R + 0.007 > 0 && abs(w) - h + 0.007 > 0 ? hypot(r - R + 0.007, abs(w) - h + 0.007) - 0.007 : e;
    let g = d;
    for (const [i, j] of holes) g = max(g, R * 0.165 - hypot(a - i, b - j));
    return max(g, t * 0.42 - hypot(r - R * 1.04, w)) * 0.8;
  }, { paint: { ...paint, fine: (x, y, z) => paint.fine(...q(x, y, z)), look(o, x, y, z, own) { const p = q(x, y, z); paint.look(o, ...p, own); const e = min(...holes.map(([i, j]) => hypot(p[0] - i, p[1] - j))); const k = smooth(R * 0.3, R * 0.17, e); for (let i = 0; i < 3; i++) o.c[i] *= lerp(1, 0.35, k); } }, k: 0.001, bone, stiff: true }));
  const L = [];
  for (let i = 0; i <= 28; i++) { const a = (i / 28) * TAU; L.push(P(sin(a) * (R + t * 0.1), cos(a) * (R + t * 0.1), 0)); }
  G.push(rope(L, t * 0.44, { paint: TARRED(t * 0.44, { seed: seed + 5, tar: 0.6 }), k: 0.001, bone, stiff: true, n: 40 }));
  return { G, at: (i, z = 0) => P(holes[i][0], holes[i][1], z), P };
}
export const mm = 1.6;
const swap = { 20: 24, 21: 25, 22: 26, 23: 27 };
export default () => {
  const { thigh, shank, hock, toes } = HIND(1), A = at(thigh), K = at(shank), H = at(hock), T = at(toes), G = [];
  // ───── the hip
  const eye = deadeye([0.103, 0.708, -0.402], [1, 0.08, -0.05], 0.056, 0.0165, HIPS, 41);
  G.push(eye.G);
  // three lanyards out of its holes, down over the thigh to the stifle
  eye.at(0);
  [[0, [0.142, 0.585, -0.375], [0.143, 0.45, -0.262]], [1, [0.147, 0.61, -0.335], [0.14, 0.462, -0.238]], [2, [0.134, 0.6, -0.43], [0.139, 0.44, -0.285]]].forEach(([i, m, e], j) => G.push(rope([eye.at(i, -0.004), eye.at(i, 0.022), V.add(V.lerp(eye.at(i, 0.022), m, 0.45), [0.006, 0, 0]), m, V.lerp(m, e, 0.55), e], [0.0105, 0.0108, 0.0125, 0.0135, 0.0125, 0.0105], { paint: HEMP(0.0125, { seed: 91 + j, tar: j === 1 ? 0.7 : 0.1 }), k: 0.002, n: 20, bone: [[HIPS, 0], [HIPS, 0.2], [thigh, 0.45], [thigh, 0.9], [shank, 1.3]] })));
  // ───── the thigh: oakum, and strands wound round it from before the hip to behind the knee
  G.push(limb(V.add(A, [0.004, 0.02, -0.012]), V.add(K, [0, 0.01, 0]), [[0, 0.05, 0.088], [0.3, 0.05, 0.084], [0.65, 0.041, 0.058], [1, 0.03, 0.034]], { paint: OAKUM, k: 0.018, side: [1, 0, 0], bone: [[HIPS, 0], [thigh, 0.3], [thigh, 0.8], [shank, 1.15]] }));
  G.push(fan([[0.075, 0.77, -0.318], [0.1, 0.752, -0.36]], [V.add(K, [0.0, 0.034, 0.032]), V.add(K, [0.027, 0.02, 0.02])], 3, 0.0175, { mid: [[0.1, 0.6, -0.268], [0.128, 0.6, -0.31]], out: [0.6, 0, 1], rise: 0.012, seed: 12, bone: [[HIPS, 0], [HIPS, 0.15], [thigh, 0.5], [thigh, 0.85], [shank, 1.1]] }));
  // the hamstrings: from the point of the rump, down behind, to well below the knee
  G.push(fan([[0.05, 0.742, -0.492], [0.082, 0.69, -0.492]], [V.add(V.lerp(K, H, 0.34), [0.012, 0.024, -0.02]), V.add(V.lerp(K, H, 0.2), [0.032, 0.0, -0.006])], 4, 0.0175, { mid: [[0.098, 0.565, -0.498], [0.128, 0.56, -0.43]], out: [0.5, 0, -1], rise: 0.014, seed: 13, bone: [[HIPS, 0], [HIPS, 0.18], [thigh, 0.5], [thigh, 0.78], [shank, 1]] }));
  // and inside, two more
  G.push(fan([[0.03, 0.665, -0.34], [0.03, 0.66, -0.45]], [V.add(K, [-0.022, 0.03, 0.01]), V.add(K, [-0.022, 0.012, -0.03])], 3, 0.0175, { mid: [[0.05, 0.55, -0.3], [0.05, 0.55, -0.4]], out: [-1, 0, 0], rise: 0.004, seed: 14, bone: [[HIPS, 0], [thigh, 0.35], [thigh, 0.85], [shank, 1.15]] }));
  // ───── the knee: a cap of cord
  G.push(ball(V.add(K, [0.002, 0.002, 0.012]), [0.031, 0.038, 0.032], { paint: SERVED(0.0068), k: 0.008, bone: [[shank, 0]] }));
  // ───── the shank, and behind it the line that lifts the heel, standing clear
  G.push(hawser([V.add(K, [0, -0.006, 0]), V.add(V.lerp(K, H, 0.35), [0.004, 0.006, 0.004]), V.lerp(K, H, 0.75), H], [0.034, 0.0335, 0.0245, 0.0215], [[shank, 0], [shank, 0.88], [hock, 1.1]], { turns: 1.9, n: 30 }));
  G.push(rope([V.add(K, [0.004, 0.09, -0.135]), V.add(V.lerp(K, H, 0.42), [0.0, 0.055, -0.062]), V.add(V.lerp(K, H, 0.8), [0, 0.042, -0.05]), V.add(H, [0, 0.026, -0.04]), V.add(H, [0, -0.01, -0.026])], [0.013, 0.0115, 0.0095, 0.0105, 0.011], { paint: TARRED(0.0105, { seed: 19 }), k: 0.002, n: 18, bone: [[thigh, 0], [shank, 0.4], [shank, 0.72], [hock, 0.95]] }));
  // ───── the hock: served, with a knot at its point
  G.push(lash(V.add(H, [0, 0.03, 0.036]), V.add(H, [0, -0.044, -0.004]), [[0, 0.0245, 0.026], [0.45, 0.0285, 0.033], [1, 0.0245, 0.026]], [[shank, 0], [shank, 0.3], [hock, 0.75]], { side: [1, 0, 0] }), ball(V.add(H, [0, 0.022, -0.03]), [0.0165, 0.02, 0.0175], { paint: SERVED(0.006), k: 0.008, bone: hock }));
  // ───── the long foot, and the paw
  for (const x of [-0.013, 0.013]) G.push(rope([V.add(H, [x * 0.9, -0.012, 0]), V.add(V.lerp(H, T, 0.5), [x, 0, 0.004]), V.add(T, [x * 1.3, 0.012, 0])], [0.0165, 0.016, 0.0175], { paint: HEMP(0.0165, { seed: 27 + (x > 0 ? 1 : 0), tar: 0.3 }), k: 0.003, n: 11, bone: [[hock, 0], [hock, 0.85], [toes, 1.2]] }));
  G.push(paw(T, hock, toes, { wide: 0.94 }));
  const L = G.flat(9);
  return make(new Group([...L, ...L.map(s => mirror(s, swap))], { k: 0.003 }), { h: 0.0042, tris: 5000, tris2: 480, name: 'hound, hind legs', edge: 0.05, hue: 0, melt: 0.025 });
};
export { bones } from './_rig.mjs';

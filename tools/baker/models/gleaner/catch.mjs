// The catch: three of them asleep in the belly of the net, back to back and with their arms round each other as they went under, and a riding light among them
import { Group } from '../../sdf.mjs';
import { make } from '../../mesh.mjs';
import { arm, foot, hand, head, neck } from '../../anatomy.mjs';
import { BELLY, CATCH, FACES, HAIR, LAY, LIMP, TAU, V, abs, atan2, ball, bar, clamp, cos, hash, joint, lathe, lerp, limb, noise, ring, rope, sin, smooth } from './_rig.mjs';
import { CLOTHES, LIP, NAILS, PEOPLE, dressed, locks } from './_people.mjs';

// the light: what shows between them where nobody lies, seen through weed and wet hair
const GLOW = { c: [0.55, 0.6, 0.42], rough: 0.4, soft: 0.8, lay: LAY.kelp, scl: 5, glow: (x, y, z) => clamp(0.4 + 0.6 * noise(x * 12, y * 12, z * 12, 5) - 1.7 * abs(y - 1.5)),
  bump: (x, y, z) => 0.012 * noise(x * 26, y * 6, z * 26, 6) + 0.006 * noise(x * 60, y * 12, z * 60, 7), amp: 0.02,
  look(t, x, y, z) {
    const n = noise(x * 26, y * 6, z * 26, 6), m = noise(x * 90, y * 14, z * 90, 7), k = smooth(0.62, 0.05, 0.5 + 0.9 * n + 0.4 * m);
    for (let i = 0; i < 3; i++) t.c[i] = lerp([0.03, 0.036, 0.022][i], [0.93, 0.9, 0.66][i], k);
    t.rough = lerp(0.55, 0.25, k);
  } };
const both = [[CATCH, 0], [BELLY, 0.8]], WOMAN = PEOPLE[1], MAN = PEOPLE[2], THIRD = PEOPLE[3];
const cloth = (i, a, b, prof, bone, s, o = {}) => limb(a, b, prof, { paint: dressed(i, a, b, s, o.amp, o.pinch), k: 0.022, bone, ...o });
// a knee or an elbow inside its cloth: rounder than two pipes that meet
const bend = (i, p, r, bone, s) => ball(p, r, { paint: dressed(i, V.add(p, [0, r, 0]), V.add(p, [0, -r, 0]), s, 0.004, [0.9, 0.9]), k: 0.018, bone });
// each of them is three sculptures, for a face and a hand want more care than a jacket: [the body, the head, the hands]
const person = (L, H, G) => [L, H, G].map(q => new Group(q.flat(9), { k: 0.003 }));
// a foot that hangs, or a boot: from the ankle, toes toward `to`, the instep toward `up`
const hung = (ankle, to, up, bone, who, s) => { const d = V.norm(to), u = V.norm(V.sub(up, V.mul(d, V.dot(up, d)))), heel = V.mad(V.mad(ankle, u, -0.062), d, -0.05); return foot({ ankle, heel, toe: V.mad(heel, d, 0.235), side: s, bones: { shin: bone, foot: bone, toes: bone }, nails: NAILS, ...who }); };
const seaboot = (knee, ankle, to, bone, s) => { const d = V.norm(to), a = V.lerp(knee, ankle, 0.35), heel = V.mad(ankle, d, -0.045); return [
  limb(a, V.mad(ankle, V.norm(V.sub(ankle, knee)), 0.035), [[0, 0.071, 0.071], [0.35, 0.062, 0.062], [0.75, 0.05, 0.052], [1, 0.05, 0.052]], { paint: dressed(6, a, ankle, s, 0.004), k: 0.004, bone }),
  limb(V.mad(heel, V.norm(V.sub(ankle, knee)), 0.03), V.mad(V.mad(ankle, d, 0.17), V.norm(V.sub(ankle, knee)), 0.045), [[0, 0.042, 0.046], [0.5, 0.043, 0.043], [0.8, 0.05, 0.036], [1, 0.034, 0.026]], { side: V.cross(d, V.sub(ankle, knee)), paint: dressed(6, heel, ankle, s + 1, 0.0025), k: 0.03, bone }),
  ring(V.mad(a, V.norm(V.sub(ankle, knee)), 0.004), 0.069, 0.0075, { to: V.sub(ankle, knee), paint: CLOTHES[6], k: 0.003, bone }),
]; };

// ───── the woman in front, in what was her best dress: curled up, her chin on her hand
function woman() {
  const L = [], H = [], G = [], h = [0.02, 1.655, 0.232], F = FACES[0], face = V.norm([0.16, -0.36, 1]), sz = 0.22, ph = { paint: locks([0.115, 0.07, 0.045]), bone: F };
  L.push(cloth(5, [0.045, 1.5, 0.1], [-0.01, 1.2, 0.1], [[0, 0.1, 0.085], [0.4, 0.12, 0.1], [1, 0.12, 0.105]], both, 1));
  // the lap: a skirt over two knees, taut between them
  for (const [k, s] of [[[0.118, 1.3, 0.25], 2], [[-0.112, 1.315, 0.258], 3]]) L.push(cloth(5, [k[0] * 0.3, 1.13, 0.09], k, [[0, 0.1, 0.095], [0.6, 0.08, 0.078], [1, 0.062, 0.06]], BELLY, s, { k: 0.05, amp: 0.007, pinch: [0.2, 0.9] }));
  L.push(ball([0, 1.2, 0.205], [0.125, 0.085, 0.075], { paint: dressed(5, [0, 1.3, 0.25], [0, 1.08, 0.2], 4, 0.007), k: 0.05, bone: BELLY }));
  for (const [k, a, s] of [[[0.118, 1.3, 0.25], [0.075, 1.065, 0.235], 5], [[-0.112, 1.315, 0.258], [-0.04, 1.05, 0.22], 6]]) {
    L.push(cloth(5, k, V.lerp(k, a, 0.72), [[0, 0.06, 0.058], [0.5, 0.062, 0.058], [1, 0.069, 0.064]], BELLY, s, { k: 0.03 }), limb(k, a, [[0, 0.045, 0.045], [0.5, 0.043, 0.046], [1, 0.03, 0.034]], { paint: WOMAN.skin, k: 0.004, bone: BELLY }));
    L.push(...hung(a, [k[0] * -0.4 + 0.02, -0.86, 0.5], [0, 0.4, 1], BELLY, WOMAN, k[0] > 0 ? 1 : -1));
  }
  // her right arm, across to her chin
  const E = [-0.212, 1.32, 0.2], W = [-0.088, 1.372, 0.283];
  L.push(cloth(5, [-0.065, 1.5, 0.13], E, [[0, 0.066, 0.06], [1, 0.046, 0.046]], both, 8), cloth(5, E, V.lerp(E, W, 0.66), [[0, 0.046, 0.046], [1, 0.038, 0.038]], BELLY, 9));
  L.push(limb(E, W, [[0, 0.034, 0.034], [0.6, 0.029, 0.027], [1, 0.025, 0.02]], { paint: WOMAN.skin, k: 0.004, bone: [[BELLY, 0], [CATCH, 1]] }));
  G.push(...hand({ wrist: W, to: [-0.02, 1.55, 0.292], palm: [0.25, 0.05, -1], side: -1, size: 0.17, bones: CATCH, pose: 'loose', curl: [0.2, 0.25, 0.33, 0.42], nails: NAILS, ...WOMAN }));
  L.push(cloth(5, [0.13, 1.5, 0.12], [0.24, 1.49, 0.155], [[0, 0.068, 0.062], [1, 0.054, 0.052]], BELLY, 7));
  H.push(...neck({ from: [0.045, 1.5, 0.13], to: [0.03, 1.588, 0.2], front: [0.1, -0.35, 1], thick: 0.92, bones: { neck: CATCH, head: F }, ...WOMAN }));
  H.push(...head({ at: h, face, up: [-0.3, 1, 0.34], size: sz, bones: { head: F, jaw: F }, jaw: 0, eyes: 'closed', lips: LIP, ...WOMAN }));
  // her hair is parted where it always was, lies close to her head and hangs down on both sides of it
  const U = V.norm(V.sub([-0.3, 1, 0.34], V.mul(face, V.dot([-0.3, 1, 0.34], face)))), X = V.cross(U, face), on = (x, y, z, r = 1) => { const l = Math.hypot(x, y, z) / r; return V.add(h, V.add(V.add(V.mul(X, (x / l) * 0.326 * sz), V.mul(U, (0.03 + (y / l) * 0.383) * sz)), V.mul(face, (-0.07 + (z / l) * 0.408) * sz))); };
  H.push(ball(on(0, 0, 0.0001, 0.0001), [0.316 * sz, 0.374 * sz, 0.37 * sz], { F: [X, U, face], paint: ph.paint, bone: F, k: 0.003 }));
  for (let i = 0; i < 30; i++) {
    const s = i % 2 ? 1 : -1, q = (i >> 1) / 14, w = hash(i, 1, 2, 61), v = hash(i, 2, 2, 61) - 0.5, a = lerp(0.98, -1.5, q), b = lerp(0.62, -1.25, q), r = 0.0082 * (0.85 + 0.4 * w), back = 0.11 * q;
    const P = [on(s * 0.03, cos(a), sin(a), 1.0), on(s * 0.62, cos(a) * 0.9, sin(a) * 0.95, 1.02), on(s * 1, 0.42 * cos(b), sin(b) * 0.9, 1.03), on(s * 1, -0.28, sin(b) * 0.75 - 0.05, 1.05)], loose = s > 0;
    const e = loose ? V.add(joint(HAIR[0] + 1), [0.032 * (w - 0.5), 0.02, 0.03 * v - back * 0.4]) : V.add(h, [-0.118 - 0.022 * w, -0.17 - 0.05 * w, -0.015 - back * 0.7]), f = loose ? V.add(joint(HAIR[0] + 2), [0.045 * (w - 0.5), 0.14 * w - 0.05, 0.04 * v]) : V.add(e, [0.01 + 0.02 * v, -0.09 - 0.08 * w, 0.0]);
    H.push(rope([...P, e, f], [r * 0.5, r * 0.8, r, r * 1.05, r * 0.85, 0.0009], { n: 24, paint: ph.paint, k: 0.004, bone: loose ? [[F, 0], [F, 0.5], [HAIR[0], 0.58], [HAIR[0] + 1, 0.8], [HAIR[0] + 2, 1]] : [[F, 0], [F, 0.56], [CATCH, 0.85]] }));
  }
  return person(L, H, G);
}
// ───── the old man behind her right shoulder, in his Sunday jacket. One arm is over her head, as if there were something to keep off
function old() {
  const L = [], H = [], G = [], F = FACES[1], h = [-0.232, 1.565, -0.11], face = V.norm([-1, -0.2, -0.55]);
  L.push(cloth(4, [-0.1, 1.48, -0.045], [-0.11, 1.12, -0.085], [[0, 0.115, 0.1], [0.35, 0.145, 0.125], [1, 0.125, 0.12]], both, 11, { amp: 0.007 }));
  const E = [-0.235, 1.67, 0.105], W = [-0.115, 1.775, 0.2];
  L.push(cloth(4, [-0.165, 1.5, 0.0], E, [[0, 0.072, 0.068], [1, 0.054, 0.052]], [[BELLY, 0], [CATCH, 0.6]], 12), cloth(4, E, V.lerp(E, W, 0.9), [[0, 0.053, 0.052], [1, 0.047, 0.044]], CATCH, 13));
  L.push(limb(E, W, [[0, 0.03, 0.03], [1, 0.027, 0.021]], { paint: MAN.skin, k: 0.003, bone: CATCH }));
  G.push(...hand({ wrist: W, to: [0.0, 1.79, 0.265], palm: [0.15, -1, -0.15], side: -1, size: 0.195, bones: CATCH, pose: 'loose', curl: [0.2, 0.24, 0.3, 0.34], nails: NAILS, ...MAN }));
  L.push(cloth(4, [-0.17, 1.42, -0.1], [-0.255, 1.31, -0.155], [[0, 0.07, 0.068], [1, 0.054, 0.054]], BELLY, 14));
  // trousers, a boot on the one foot and nothing on the other
  const K = [-0.275, 1.225, -0.03], A = [-0.2, 1.0, 0.015], K2 = [-0.1, 1.215, -0.275], A2 = [-0.015, 1.02, -0.2];
  L.push(cloth(6, [-0.13, 1.08, -0.09], K, [[0, 0.096, 0.094], [1, 0.069, 0.067]], BELLY, 15, { amp: 0.007 }), cloth(6, K, A, [[0, 0.067, 0.066], [1, 0.052, 0.052]], BELLY, 16), ...seaboot(K, A, [-0.55, -0.6, 0.35], BELLY, 17), bend(6, K, 0.072, BELLY, 51), bend(6, K2, 0.072, BELLY, 52), bend(4, E, 0.056, CATCH, 53));
  L.push(cloth(6, [-0.06, 1.06, -0.11], K2, [[0, 0.096, 0.094], [1, 0.069, 0.067]], BELLY, 18, { amp: 0.007 }), cloth(6, K2, V.lerp(K2, A2, 0.8), [[0, 0.067, 0.066], [1, 0.057, 0.056]], BELLY, 19), limb(K2, A2, [[0, 0.04, 0.04], [1, 0.031, 0.035]], { paint: MAN.skin, k: 0.004, bone: BELLY }), ...hung(A2, [0.25, -0.75, -0.6], [0.1, 0.3, -1], BELLY, MAN, -1));
  H.push(...neck({ from: [-0.105, 1.43, -0.05], to: [-0.187, 1.5, -0.087], front: [-1, -0.2, -0.45], bones: { neck: CATCH, head: F }, ...MAN }));
  H.push(...head({ at: h, face, up: [-0.12, 1, 0.12], size: 0.23, bones: { head: F, jaw: F }, jaw: 0.12, eyes: 'closed', lips: LIP, ...MAN }));
  // a knitted cap pulled down over his ears, and a white beard
  const back = V.mul(face, -1), acr = V.norm(V.cross([0, 1, 0], face));
  H.push(ball(V.add(h, V.add(V.mul(back, 0.02), [0, 0.022, 0])), [0.088, 0.1, 0.102], { F: [acr, V.cross(face, acr), face], paint: { ...CLOTHES[3] }, k: 0.003, bone: F }));
  H.push(lathe(V.add(h, V.add(V.mul(back, 0.018), [0, 0.0, 0])), [[0.0905, 0], [0.0945, 0.012], [0.0925, 0.036]], 0.0055, { to: V.norm(V.add([0, 1, 0], V.mul(back, 0.32))), paint: CLOTHES[3], k: 0.003, bone: F, warp: a => 0.0016 * sin(a * 34) }));
  const W1 = locks([0.6, 0.58, 0.52], 0.22), sz = 0.23, U = V.norm(V.sub([-0.12, 1, 0.12], V.mul(face, V.dot([-0.12, 1, 0.12], face)))), X = V.cross(U, face), at_ = (x, y, z) => V.add(h, V.add(V.add(V.mul(X, x * sz), V.mul(U, y * sz)), V.mul(face, z * sz)));
  // it grows along the edge of his jaw, from ear to ear, in two rows
  const JAW = u => { const q = [[0, -0.55, 0.37], [0.07, -0.535, 0.335], [0.15, -0.485, 0.225], [0.212, -0.4, 0.08], [0.24, -0.27, 0.02]], f = abs(u) * 4, i = f >= 4 ? 3 : f | 0, p = V.lerp(q[i], q[i + 1], f - i); return at_(u < 0 ? -p[0] : p[0], p[1], p[2]); };
  for (let i = 0; i < 38; i++) {
    const row = i % 2, u = ((i + 0.5) / 38 - 0.5) * 1.9 + 0.05 * (hash(i, 4, 2, 62) - 0.5), w = hash(i, 5, 2, 62), v = hash(i, 6, 2, 62) - 0.5, far = abs(u), o = V.norm(V.add(V.mul(face, 1 - 0.5 * far), V.mul(X, u * 1.1))), p = V.add(JAW(u), V.mul(U, row * 0.014)), len = lerp(0.135, 0.035, far ** 1.3) * (0.7 + 0.6 * w), sway = V.mul(X, 0.03 * v * (1 - far));
    H.push(rope([V.mad(p, o, -0.012), V.add(V.mad(p, o, 0.004 + 0.006 * (1 - far)), [0, -0.22 * len, 0]), V.add(V.add(V.mad(p, o, 0.003 + 0.01 * v), sway), [0, -0.62 * len, 0]), V.add(V.sub(V.mad(p, o, -0.012), V.mul(sway, 0.6)), [0, -len, 0])], [0.006, 0.0082, 0.006, 0.0007], { n: 9, paint: W1, k: 0.005, bone: F }));
  }
  for (const s of [1, -1]) {
    // moustache and brows
    for (let i = 0; i < 5; i++) { const v = hash(i, 8, s + 3, 62), e = i / 4; H.push(rope([at_(s * 0.012, -0.335 - 0.02 * e, 0.41), at_(s * (0.07 + 0.02 * e), -0.36 - 0.03 * e, 0.405 - 0.01 * e), at_(s * (0.13 + 0.03 * e), -0.43 - 0.05 * e - 0.02 * v, 0.33), at_(s * (0.15 + 0.04 * e), -0.52 - 0.07 * e - 0.05 * v, 0.27)], [0.003, 0.0052, 0.0042, 0.0006], { n: 7, paint: W1, k: 0.004, bone: F })); }
    for (let i = 0; i < 4; i++) H.push(rope([at_(s * 0.05, 0.0 + 0.012 * i, 0.32), at_(s * 0.13, 0.015 + 0.012 * i, 0.325), at_(s * 0.215, -0.02 + 0.012 * i, 0.25)], [0.0022, 0.0036, 0.0006], { n: 6, paint: W1, k: 0.003, bone: F }));
  }
  return person(L, H, G);
}
// ───── and one off the boats, in oilskins, who went in head first
function third() {
  const L = [], H = [], G = [], F = FACES[2], h = [0.2, 1.225, -0.182];
  L.push(cloth(2, [0.1, 1.42, -0.12], [0.075, 1.75, -0.085], [[0, 0.112, 0.1], [0.5, 0.132, 0.112], [1, 0.122, 0.11]], [[BELLY, 0], [CATCH, 0.5]], 21, { amp: 0.008 }), cloth(2, [0.075, 1.74, -0.085], [0.0, 1.86, -0.02], [[0, 0.115, 0.108], [1, 0.085, 0.085]], CATCH, 22, { amp: 0.008 }));
  const K = [0.24, 1.655, 0.075], A = [0.15, 1.86, 0.13], K2 = [-0.135, 1.7, -0.235], A2 = [-0.1, 1.89, -0.12];
  L.push(cloth(2, [0.11, 1.8, -0.05], K, [[0, 0.094, 0.09], [1, 0.069, 0.067]], CATCH, 23, { amp: 0.008 }), cloth(2, K, V.lerp(K, A, 0.55), [[0, 0.066, 0.065], [1, 0.062, 0.06]], CATCH, 24), ...seaboot(K, A, [0.3, 0.35, 0.9], CATCH, 25), bend(2, K, 0.071, CATCH, 54), bend(2, K2, 0.07, CATCH, 55));
  L.push(cloth(2, [0.02, 1.82, -0.12], K2, [[0, 0.094, 0.09], [1, 0.067, 0.066]], CATCH, 26, { amp: 0.008 }), cloth(2, K2, V.lerp(K2, A2, 0.85), [[0, 0.066, 0.065], [1, 0.058, 0.056]], CATCH, 27), limb(K2, A2, [[0, 0.04, 0.04], [1, 0.031, 0.035]], { paint: THIRD.skin, k: 0.004, bone: CATCH }), ...hung(A2, [-0.35, 0.65, -0.75], [-0.3, -0.2, -1], CATCH, THIRD, 1));
  // he has the woman round the knees, and the old man by the jacket
  const E = [0.275, 1.375, 0.035], W = [0.215, 1.265, 0.215], E2 = [0.0, 1.4, -0.265], W2 = [-0.165, 1.385, -0.225];
  L.push(bend(2, E, 0.055, BELLY, 56), bend(2, E2, 0.055, BELLY, 57));
  L.push(cloth(2, [0.19, 1.44, -0.08], E, [[0, 0.07, 0.066], [1, 0.053, 0.052]], BELLY, 28), cloth(2, E, V.lerp(E, W, 0.8), [[0, 0.052, 0.052], [1, 0.047, 0.045]], BELLY, 29), limb(E, W, [[0, 0.034, 0.034], [1, 0.028, 0.022]], { paint: THIRD.skin, k: 0.003, bone: BELLY }));
  G.push(...hand({ wrist: W, to: [0.15, 1.27, 0.31], palm: [-0.6, -0.55, -0.4], side: 1, size: 0.195, bones: BELLY, pose: 'loose', curl: 0.3, nails: NAILS, ...THIRD }));
  L.push(cloth(2, [0.06, 1.42, -0.19], E2, [[0, 0.07, 0.066], [1, 0.053, 0.052]], BELLY, 30), cloth(2, E2, V.lerp(E2, W2, 0.7), [[0, 0.052, 0.052], [1, 0.046, 0.045]], BELLY, 31), limb(E2, W2, [[0, 0.034, 0.034], [1, 0.028, 0.022]], { paint: THIRD.skin, k: 0.003, bone: BELLY }));
  G.push(...hand({ wrist: W2, to: [-0.26, 1.4, -0.2], palm: [-0.3, 0, 1], side: -1, size: 0.195, bones: BELLY, pose: 'loose', curl: 0.5, nails: NAILS, ...THIRD }));
  H.push(...neck({ from: [0.1, 1.42, -0.1], to: [0.165, 1.305, -0.15], front: [0.75, 0.1, -0.8], bones: { neck: BELLY, head: F }, ...THIRD }));
  H.push(...head({ at: h, face: [0.75, 0.05, -0.8], up: [0.12, -1, -0.12], size: 0.228, bones: { head: F, jaw: F }, jaw: 0.02, eyes: 'closed', lips: LIP, ...THIRD }));
  // plaits, that were tied up and have come down, or up
  const PL = locks([0.055, 0.04, 0.035], 0.12);
  H.push(ball(V.add(h, [-0.014, -0.028, 0.016]), [0.087, 0.083, 0.09], { paint: { ...PL, bump: (x, y, z) => 0.003 * sin(atan2(x - h[0], z - h[2]) * 14), amp: 0.004 }, k: 0.004, bone: F }));
  for (let i = 0; i < 9; i++) {
    const a = i * 0.7 + 0.3, w = hash(i, 7, 2, 63), rr = 0.055 + 0.015 * w, p0 = [h[0] + sin(a) * rr, h[1] - 0.07, h[2] + cos(a) * rr], q = [1, 2].map(k => V.add(joint(HAIR[1] + k), [sin(a) * (0.05 - 0.012 * k), 0.13 * w * (k - 1), cos(a) * (0.05 - 0.012 * k)]));
    H.push(rope([p0, V.lerp(p0, q[0], 0.5), q[0], q[1]], [0.011, 0.0115, 0.0098, 0.005], { n: 16, paint: { ...PL, bump: (x, y, z) => 0.0022 * abs(sin(y * 95 + a * 3)), amp: 0.003 }, k: 0.003, bone: [[F, 0], [F, 0.12], [HAIR[1], 0.3], [HAIR[1] + 1, 0.66], [HAIR[1] + 2, 1]] }));
  }
  return person(L, H, G);
}
// ───── two arms that have slipped out through the meshes, and swing
function limp() {
  return [[LIMP[0], WOMAN, 1, 5, 0.9], [LIMP[1], MAN, -1, 4, 1.45]].map(([b, who, s, c, to], i) => {
    const [S, E, W] = [joint(b), joint(b + 1), joint(b + 2)], d = V.norm(V.sub(W, E)), L = [];
    L.push(...arm({ shoulder: S, elbow: E, wrist: W, side: s, thick: 0.86, deltoid: false, bones: { trunk: b, upper: b, fore: b + 1, hand: b + 2 }, hand: { size: 0.185, pose: 'loose', to: V.add(W, V.add(d, [0.1 * s, 0, 0.12])), palm: [-s, 0, -0.3] }, nails: NAILS, ...who }));
    L.push(cloth(c, V.lerp(S, E, -0.15), V.lerp(S, E, min1(to)), [[0, 0.06, 0.058], [0.6, 0.053, 0.05], [1, 0.051, 0.049]], b, 41 + i, { k: 0.004 }));
    if (to > 1) L.push(cloth(c, E, V.lerp(E, W, to - 1), [[0, 0.05, 0.048], [1, 0.05, 0.047]], b + 1, 43, { k: 0.012 }));
    return new Group(L.flat(9), { k: 0.003 });
  });
}
const min1 = v => (v > 1 ? 1 : v);
void TAU; void smooth;
export const mm = 1.6;
// her face is what everybody looks at
export const fine = p => (p[2] > 0.18 && p[1] > 1.55 && p[1] < 1.8 ? 1.6 : p[0] < -0.2 && p[1] > 1.42 && p[1] < 1.7 && p[2] < 0 ? 1.25 : 1);
const all = () => [woman(), old(), third()];
// what the net round them lies on
export const bodies = () => all().flat();
export default () => {
  const P = all(), glow = ball([0, 1.48, 0], [0.155, 0.32, 0.145], { paint: GLOW, bone: [[BELLY, 0], [BELLY, 0.35], [CATCH, 0.75]], k: 0.002 }), rest = new Group([glow, ...P.map(p => p[0])], { k: 0.004 }), hands = new Group([...P.map(p => p[2]), ...limp()], { k: 0.002 }), heads = P.map(p => p[1]), o = { edge: 0.05, hue: 0, melt: 0.03 };
  return [
    make(rest, { ...o, edge: 0.08, h: 0.0056, tris: 3500, tris2: 420, name: 'gleaner, catch', shade: new Group([...heads, hands]) }),
    make(hands, { ...o, h: 0.0042, tris: 1700, tris2: 220, name: 'gleaner, their hands', shade: rest }),
    ...[[0, 2000, 0.0036, 240], [1, 1250, 0.0038, 170], [2, 1000, 0.0042, 150]].map(([i, tris, h, tris2]) => make(P[i][1], { ...o, h, tris, tris2, name: 'gleaner, head ' + (i + 1), shade: rest })),
  ];
};
export { bones } from './_rig.mjs';

// Tamsin's arms: a founder's, bare to above the elbow. The right hand has hold of the hammer for good. The left wears a gauntlet of ox hide
import { Group, box, cut, drum, frame, land, mirror } from '../../sdf.mjs';
import { join, make } from '../../mesh.mjs';
import { BRASS, DARK, GRIP, HIDE, IRON, J, LAY, SKIN, TAU, V, abs, atan2, ball, bar, bones, cells, clamp, cos, fbm, field, hash, hideOf, hypot, lerp, limb, max, min, mix, noise, ring, rope, sin, smooth, stain } from './_rig.mjs';

const at = n => bones[J[n]].slice(0, 3), S = at('armL'), E = at('forL'), W = at('hanL');
const toR = { [J.armL]: J.armR, [J.forL]: J.forR, [J.twiL]: J.twiR, [J.hanL]: J.hanR, [J.claL]: J.claR };
// round a limb from A to B: how far along, which way (0 the front, + outward), how far from the middle
const round = (A, B) => {
  const y = V.norm(V.sub(B, A)), f = V.norm(V.mad([0, 0, 1], y, -y[2])), o = V.cross(f, y);
  return (t, a, r) => V.add(V.lerp(A, B, t), V.add(V.mul(f, cos(a) * r), V.mul(o, sin(a) * r)));
};
const U = round(S, E), F = round(E, W), PI = Math.PI;
const up = [[J.armL, 0], [J.armL, 0.86], [J.forL, 1.1]], fo = [[J.forL, -0.1], [J.forL, 0.32], [J.twiL, 0.6], [J.hanL, 1.02]];
// a muscle: thin, thick, thin
const belly = (a, b, r, o = {}) => limb(a, b, [[0, r * 0.35], [o.at || 0.4, r, r * (o.flat || 1)], [0.8, r * 0.62, r * 0.6 * (o.flat || 1)], [1, r * 0.25]], { k: 0.022, paint: SKIN, ...o });
// burns that healed shiny
const SCAR = mix(SKIN, { c: [0.46, 0.25, 0.15], rough: 0.28, metal: 0.55, fine: (x, y, z) => 0.0009 * noise(x * 60, y * 26, z * 60, 3), look: undefined });

export const fine = p => (p[1] < 1.5 ? 1.25 : 1);
// from inside the sleeve to the wrist, the left one
function arm() {
  const o = { paint: SKIN, bone: up }, f = { paint: SKIN, bone: fo }, L = [];
  L.push(limb(U(0.18, 0, 0), E, [[0, 0.1, 0.102], [0.45, 0.096, 0.098], [1, 0.07, 0.076]], { ...o, k: 0.03, bone: [[J.armL, 0], [J.armL, 0.84], [J.forL, 1.12]] }));
  L.push(belly(U(0.26, 0.15, 0.06), U(0.95, -0.25, 0.04), 0.07, { ...o, bone: J.armL, at: 0.46 })); // biceps
  L.push(belly(U(0.22, 0.95, 0.052), U(0.96, 0.75, 0.048), 0.046, { ...o, bone: J.armL, at: 0.55 })); // beside it
  L.push(belly(U(0.2, 2.35, 0.06), U(0.84, 2.7, 0.05), 0.064, { ...o, bone: J.armL, at: 0.42 }), belly(U(0.2, -2.6, 0.058), U(0.9, -2.7, 0.045), 0.06, { ...o, bone: J.armL, at: 0.48 })); // triceps, two of the three
  L.push(limb(U(0.62, PI, 0.066), U(1, PI, 0.056), [[0, 0.03, 0.012], [1, 0.022, 0.013]], { ...o, side: [1, 0.6, 0], bone: J.armL, k: 0.016 }));
  // the elbow: a point behind, a knob either side
  L.push(ball(U(1.0, PI, 0.064), [0.035, 0.038, 0.032], { ...o, bone: J.forL, k: 0.02 }), ball(U(0.985, -1.75, 0.068), 0.029, { ...o, bone: [[J.armL, 0]][0][0], k: 0.024 }), ball(U(0.985, 1.55, 0.066), 0.026, { ...o, bone: J.armL, k: 0.024 }));
  // the forearm: more of it than anybody needs
  L.push(limb(E, W, [[0, 0.074, 0.078], [0.28, 0.099, 0.1], [0.62, 0.074, 0.072], [0.86, 0.046, 0.057], [1, 0.039, 0.053]], { ...f, side: [1, 0.5, 0], k: 0.026 }));
  L.push(belly(U(0.66, 0.75, 0.07), F(0.7, 0.35, 0.046), 0.074, { ...f, bone: [[J.armL, 0], [J.forL, 0.42], [J.twiL, 1]], at: 0.48 })); // the long one over the thumb
  L.push(belly(F(-0.02, 1.5, 0.062), F(0.76, 1.35, 0.04), 0.068, { ...f, bone: [[J.forL, 0], [J.forL, 0.5], [J.twiL, 1]], at: 0.36 }), belly(F(0.02, 2.35, 0.06), F(0.8, 2.2, 0.036), 0.051, { ...f, bone: [[J.forL, 0], [J.forL, 0.5], [J.twiL, 1]], at: 0.4 }));
  L.push(belly(F(-0.04, -1.45, 0.062), F(0.78, -1.3, 0.037), 0.076, { ...f, bone: [[J.forL, 0], [J.forL, 0.5], [J.twiL, 1]], at: 0.34 }), belly(F(0.0, -2.35, 0.058), F(0.86, -2.2, 0.036), 0.055, { ...f, bone: [[J.forL, 0], [J.forL, 0.5], [J.twiL, 1]], at: 0.38 }));
  L.push(rope([F(-0.02, PI, 0.074), F(0.3, PI, 0.1), F(0.7, PI, 0.068), F(1, PI, 0.053)], [0.02, 0.013, 0.012, 0.018], { ...f, n: 14, k: 0.02 })); // the edge of the bone
  // cords inside the wrist
  for (const [a, r] of [[-1.2, 0.0085], [-1.75, 0.0075], [-0.75, 0.007]]) L.push(rope([F(0.6, a, 0.066), F(0.82, a, 0.054), F(1.03, a * 0.95, 0.044)], [0.004, r, r * 0.9], { ...f, n: 10, k: 0.01 }));
  return L;
}
// veins, laid on what is there
const vein = (g, pts, r, bone) => rope(pts.map(([p, out]) => V.mad(land(g, p, out, 0.12), V.norm(out), -r * 0.5)), r * 0.8, { n: pts.length * 6, k: 0.009, paint: SKIN, bone });
const line = (R, L) => L.map(([t, a]) => {
  const p = R(t, a, 0.02), q = R(t, a, 0.2);
  return [p, V.sub(q, p)];
});

// a hand that has hold of a bar, seen from the left side of the body: d to the knuckles, n into the palm, t the way the thumb goes
const d = [0.447, -0.894, 0], n = [-0.894, -0.447, 0], T = [0, 0, 1], H = (a, b, c) => V.add(W, V.add(V.mul(d, a), V.add(V.mul(n, b), V.mul(T, c + GRIP[2] - W[2]))));
const nail = { c: [0.07, 0.05, 0.04], rough: 0.32, lay: LAY.ivory, scl: 9, tone: stain(0.4, 60, 3) };
function fist() {
  const L = [], P = { paint: SKIN, bone: J.hanL }, G = (a, r, z) => V.add(V.add(GRIP, V.add(V.mul(n, -r * cos(a)), V.mul(d, r * sin(a)))), [0, 0, z]);
  L.push(limb(W, H(0.082, 0.006, 0), [[0, 0.036, 0.05], [0.45, 0.034, 0.066], [1, 0.026, 0.071]], { ...P, side: n, k: 0.024 }));
  L.push(ball(H(0.045, 0.024, 0.044), [0.028, 0.05, 0.034], { ...P, to: d, side: n, k: 0.024 }), ball(H(0.05, 0.02, -0.05), [0.024, 0.052, 0.026], { ...P, to: d, side: n, k: 0.02 })); // the heels of it
  [0.058, 0.0195, -0.019, -0.0555].forEach((z, i) => {
    const r = [0.0225, 0.0238, 0.0226, 0.02][i], R = 0.029 + r * 0.9, w = z * 0.97;
    L.push(rope([H(0.03, -0.006, w * 0.8), G(-0.42, R + 0.001, w), G(0.35, R + 0.005, z), G(1.2, R + 0.004, z), G(1.9, R + 0.003, z), G(2.7, R, z), G(3.45, R - 0.002, w)], [r * 0.7, r * 0.92, r * 1.0, r * 0.95, r, r * 0.95, r * 0.8], { ...P, n: 30, k: 0.0042 }));
    L.push(ball(G(0.08, R + 0.0105, w), [r * 1.02, r * 1.05, r * 0.92], { ...P, k: 0.0075 }), ball(G(1.55, R + 0.0085, z), r * 0.99, { ...P, k: 0.007 }), ball(G(2.62, R + 0.005, z), r * 0.9, { ...P, k: 0.006 }));
    if (i < 3) { // the hollow between two knuckles
      const m = (z + [0.058, 0.0195, -0.019, -0.0555][i + 1]) / 2;
      L.push(cut(rope([H(0.045, -0.047, m * 0.85), G(-0.1, R + 0.034, m), G(0.5, R + 0.033, m)], [0.004, 0.0105, 0.006], { n: 8, k: 0.014 })));
    }
    L.push(cut(rope([G(1.55, R + r * 1.42, z - r * 0.7), G(1.55, R + r * 1.52, z), G(1.55, R + r * 1.42, z + r * 0.7)], 0.0022, { n: 6, k: 0.004 })), cut(rope([G(1.7, R + r * 1.36, z - r * 0.6), G(1.7, R + r * 1.46, z), G(1.7, R + r * 1.36, z + r * 0.6)], 0.0018, { n: 6, k: 0.004 })));
    const q = G(3.05, R + r * 0.8, w);
    L.push(ball(q, [r * 0.6, r * 0.78, r * 0.26], { to: V.norm(V.sub(G(3.3, R, w), G(2.8, R, w))), side: T, k: 0.0016, paint: nail, bone: J.hanL }));
    // cords on the back of the hand
    L.push(rope([H(0.0, -0.034, w * 0.45), H(0.05, -0.033, w * 0.8), G(-0.12, R + r * 0.75, w)], [0.005, 0.0062, 0.007], { ...P, n: 9, k: 0.012 }));
  });
  // the thumb goes over the fingers
  L.push(rope([H(0.02, 0.01, 0.052), H(0.066, 0.034, 0.088), H(0.105, 0.078, 0.084), H(0.128, 0.1, 0.052), H(0.137, 0.103, 0.022)], [0.031, 0.026, 0.0225, 0.0215, 0.0165], { ...P, n: 24, k: 0.009 }), ball(H(0.103, 0.082, 0.087), 0.0252, { ...P, k: 0.012 }), ball(H(0.138, 0.119, 0.03), [0.0165, 0.019, 0.006], { to: V.norm(V.sub(H(0.137, 0.103, 0.022), H(0.128, 0.1, 0.052))), side: V.norm(V.add(d, V.mul(n, -0.2))), k: 0.0016, paint: nail, bone: J.hanL }));
  return L;
}

// ───── the gauntlet
const scorch = (x, y, z) => smooth(1.33, 1.2, y + 0.05 * noise(x * 26, y * 26, z * 26, 9)) * 0.85 + smooth(0.28, 0.5, fbm(x * 11, y * 11, z * 11, 3, 51)) * 0.6, OX = hideOf([0.15, 0.078, 0.042], 0.62, { burn: scorch });
function gauntlet() {
  const L = [], crumple = (x, y, z) => 0.0042 * sin(y * 210 + 5 * noise(x * 13, y * 13, z * 13, 3)) * smooth(0.12, 0.02, abs(y - 1.43)) + 0.003 * noise(x * 32, y * 32, z * 32, 7), P = { paint: OX, bone: J.hanL, bump: crumple, amp: 0.008 };
  // the cuff stands off the arm
  L.push(limb(F(0.36, 0, 0), F(1, 0, 0), [[0, 0.128, 0.132], [0.35, 0.104, 0.108], [0.8, 0.064, 0.074], [1, 0.05, 0.064]], { ...P, side: [1, 0.5, 0], k: 0.012, bone: [[J.forL, 0], [J.twiL, 0.45], [J.hanL, 1.04]] }));
  L.push(cut(drum(F(0.18, 0, 0), 0.2, 0.0987, 0.004, { to: V.sub(W, E), paint: OX, bone: J.forL }), { k: 0.003 }), cut(limb(F(0.3, 0, 0), F(0.6, 0, 0), [[0, 0.121, 0.125], [1, 0.084, 0.088]], { side: [1, 0.5, 0], paint: mix(OX, { c: [0.05, 0.03, 0.02] }), bone: J.forL }), { k: 0.003 }));
  return L;
}
// the hand in it, half open. g metres thicker all over
export function mitt(P, g = 0, seams = false) {
  const L = [], R = (...r) => r.map(q => q + g), dir = a => V.add(V.mul(d, cos(a)), V.mul(n, sin(a)));
  L.push(limb(W, H(0.1, 0.004, 0), [[0, ...R(0.044, 0.058)], [0.4, ...R(0.042, 0.075)], [1, ...R(0.037, 0.084)]], { ...P, side: n, k: 0.024 }));
  L.push(ball(H(0.045, 0.028, 0.048), R(0.031, 0.054, 0.036), { ...P, to: d, side: n, k: 0.024 }), ball(H(0.05, 0.024, -0.053), R(0.027, 0.056, 0.029), { ...P, to: d, side: n, k: 0.02 }));
  [0.061, 0.021, -0.019, -0.057].forEach((z, i) => {
    const r = [0.0265, 0.0275, 0.0265, 0.024][i] + g * 0.8, l = [0.92, 1, 0.95, 0.82][i], k = H(0.114, 0, z), spread = [0.07, 0.015, -0.04, -0.1][i];
    const go = (p, a, q) => V.add(V.mad(p, dir(a), q), [0, 0, q * spread]), a = go(k, 0.42, 0.078 * l), b = go(a, 0.98, 0.05 * l), c = go(b, 1.35, 0.038 * l);
    L.push(limb(H(0.06, 0, z * 0.8), a, [[0, r * 1.05], [0.5, r * 1.1], [1, r]], { ...P, k: 0.009, bone: [[J.hanL, 0.42], [J.finL, 0.7]] }), limb(a, b, [[0, r * 1.03], [0.5, r * 0.95], [1, r * 0.96]], { ...P, k: 0.006, bone: [[J.finL, -0.15], [J.tipL, 0.15]] }), limb(b, c, [[0, r * 0.97], [0.6, r * 0.94], [1, r * 0.78]], { ...P, k: 0.006, bone: J.tipL }));
    L.push(ball(V.mad(k, n, -0.012), [r * 1.15, r * 1.15, r * 1.1], { ...P, k: 0.012, bone: J.finL }), ball(V.mad(a, dir(0.7 - PI / 2), 0.004), r * 1.06, { ...P, k: 0.008, bone: J.finL }));
    // the seams run up between the fingers; and a plate of hide over each knuckle
    if (seams) L.push(box(V.mad(V.lerp(k, a, 0.5), dir(0.42 - PI / 2), r * 0.98), [0.02, 0.028, 0.0045], 0.004, { to: dir(0.42), side: T, paint: HIDE, bone: J.finL, k: 0.003 }));
  });
  L.push(rope([H(0.02, 0.012, 0.055), H(0.066, 0.03, 0.098), H(0.112, 0.048, 0.122), H(0.152, 0.066, 0.13)], R(0.034, 0.033, 0.029, 0.022), { ...P, n: 16, k: 0.014, bone: [[J.hanL, 0.1], [J.thuL, 0.45]] }));
  return L;
}
export { F as fore, H as palm };
function glove() {
  const cuff = new Group(gauntlet()), L = [], crumple = (x, y, z) => 0.0024 * noise(x * 36, y * 36, z * 36, 7), P = { paint: OX, bone: J.hanL, bump: crumple, amp: 0.004 };
  const cy = F(0.4, 0, 0), ax = V.norm(V.sub(W, E));
  L.push(ring(V.mad(cy, ax, -0.004), 0.124, 0.0095, { to: ax, paint: OX, bone: J.forL, k: 0.006 }), ring(V.mad(cy, ax, 0.05), 0.1185, 0.0045, { to: ax, paint: HIDE, bone: J.forL, k: 0.003 }));
  // a strap over the wrist, with a buckle
  L.push(ring(F(0.86, 0, 0), 0.066, 0.014, { to: ax, paint: HIDE, bone: [[J.twiL, 0]][0][0], k: 0.004 }), box(F(0.86, 1.5, 0.074), [0.026, 0.021, 0.007], 0.004, { to: ax, side: T, paint: BRASS, bone: J.twiL, k: 0.002 }));
  for (let i = 0; i < 9; i++) L.push(ball(F(0.455, (i / 9) * TAU, 0.1245), 0.0085, { paint: BRASS, bone: J.forL, k: 0.001 }));
  L.push(...mitt(P, 0, true));
  // what the ladle has spilt on it
  const g = cuff;
  for (let i = 0; i < 13; i++) {
    const a = 0.6 + 1.9 * hash(i, 3, 8), t = 0.5 + 0.42 * hash(i, 4, 8), q = 0.007 + 0.008 * hash(i, 5, 8), p = F(t, a, 0.02), o = V.sub(F(t, a, 0.2), p), s = land(g, p, o, 0.2);
    L.push(ball(s, [q, q * 0.6, q], { to: V.norm(o), paint: BRASS, bone: J.twiL, k: 0.004 }));
  }
  return L;
}

export default () => {
  const L = arm(), g = new Group(L);
  const left = [...L];
  left.push(vein(g, line(U, [[0.45, 0.1], [0.62, -0.1], [0.8, 0.12], [0.96, 0.4]]), 0.0062, J.armL), vein(g, line(F, [[0.04, 0.4], [0.18, 0.1], [0.32, 0.35], [0.48, 0.1]]), 0.0062, J.forL), vein(g, line(F, [[0.05, -0.6], [0.2, -0.85], [0.36, -0.6], [0.5, -0.8]]), 0.0055, J.forL));
  const bare = mirror(new Group(left, { k: 0.02 }), toR);
  left.push(new Group(gauntlet(), { k: 0.004 }));
  // the right one, all the way down
  const flip = p => [-p[0], p[1], p[2]], hand = fist(), whole = new Group([...arm(), ...hand], { k: 0.02 }), R = [];
  R.push(...bare.list, ...mirror(new Group([...hand,
    vein(whole, line(F, [[0.5, 0.1], [0.66, 0.35], [0.8, 0.75], [0.96, 1.2]]), 0.0062, fo), vein(whole, line(F, [[0.42, 1.9], [0.6, 1.6], [0.78, 1.75], [0.98, 1.45]]), 0.0055, fo), vein(whole, line(F, [[0.66, 0.35], [0.8, 0.2], [0.94, 0.5]]), 0.0045, fo),
  ]), toR).list);
  // old burns: a long one down the outside, drops
  const rg = new Group(R, { k: 0.02 }), RF = (t, a, r) => flip(F(t, a, r)), RU = (t, a, r) => flip(U(t, a, r)), on = (Q, t, a) => land(rg, Q(t, a, 0.02), V.sub(Q(t, a, 0.2), Q(t, a, 0.02)), 0.14);
  const down = (Q, L2, r, b) => R.push(rope(L2.map(([t, a]) => on(Q, t, a)), r, { n: 18, paint: SCAR, k: 0.006, bone: b }));
  down(RF, [[0.12, 1.2], [0.24, 1.5], [0.36, 1.25], [0.5, 1.55]], [0.004, 0.011, 0.008, 0.002], J.forR);
  down(RF, [[0.3, 2.1], [0.4, 1.9], [0.52, 2.15]], [0.003, 0.008, 0.002], J.forR);
  down(RU, [[0.62, 0.6], [0.74, 0.85], [0.88, 0.7]], [0.003, 0.009, 0.002], J.armR);
  for (let i = 0; i < 12; i++) R.push(ball(on(RF, 0.08 + 0.6 * hash(i, 1, 6), 3.6 * hash(i, 2, 6) - 1.2), [0.006 + 0.006 * hash(i, 3, 6), 0.006 + 0.005 * hash(i, 4, 6), 0.0035], { paint: SCAR, bone: J.forR, k: 0.003 }));
  // a strap round the wrist, three turns, for the strain
  const ax = V.norm(V.sub(flip(W), flip(E)));
  for (const i of [0, 1, 2]) R.push(ring(RF(0.8 + 0.042 * i, 0, 0), 0.06 - 0.002 * i, 0.0145, { to: V.norm(V.add(ax, [0.04 * (i - 1), 0.05 * (i % 2), 0.08 * (1 - i)])), paint: HIDE, bone: J.twiR, k: 0.005 }));
  R.push(box(RF(0.845, 1.6, 0.069), [0.022, 0.024, 0.007], 0.004, { to: ax, side: T, paint: IRON, bone: J.twiR, k: 0.002 }));
  const A = make(new Group(left, { k: 0.02 }), { h: 0.0052, tris: 3000, tris2: 330, name: 'tamsin, left arm', edge: 0.032, hue: 0, ao: 0.3 }), G = make(new Group(glove(), { k: 0.004 }), { h: 0.0046, tris: 4300, tris2: 420, name: 'tamsin, gauntlet', edge: 0.034, hue: 0, ao: 0.25 });
  const B = make(new Group(R, { k: 0.02 }), { h: 0.0046, tris: 6400, tris2: 650, name: 'tamsin, right arm', edge: 0.032, hue: 0, ao: 0.3 });
  return join(A, G, B);
};

// The clapper of a bell that cracked. She had a grip put on it. Its own origin is where the hand has hold of it, and it runs forward, z, to the head
import { Group, box, cut, drum } from '../../sdf.mjs';
import { make } from '../../mesh.mjs';
import { BRASS, DARK, HIDE, IRON, TAU, V, abs, atan2, ball, bar, clamp, cos, field, hash, hypot, lerp, limb, max, min, mix, noise, ring, rope, sin, smooth, text } from './_rig.mjs';

const Z = 1.42, RB = 0.186, round = (x, y, z) => atan2(x, y);
// I call the living, I mourn the dead: what is written on bells
const words = text('VIVOS VOCO · MORTVOS PLANGO · ', 0.05, TAU * RB, 0.0045, 0.0056);
const BRONZE = { ...BRASS, c: [0.4, 0.235, 0.09], fine: (x, y, z) => {
  const u = (Math.PI - atan2(x, y)) * RB, v = z - Z + 0.025;
  return BRASS.fine(x, y, z) + words(u, v) + 0.0032 * (smooth(0.0045, 0.003, abs(abs(z - Z) - 0.042)) + smooth(0.0035, 0.002, abs(abs(z - Z) - 0.054)));
}, look: (t, x, y, z) => {
  BRASS.look(t, x, y, z);
  // struck so often that it is flat in places, and bright there
  for (const [a, w] of FLATS) {
    const d = Math.acos(clamp(cos(round(x, y) - a) * cos((z - Z - w) / 0.2), -1, 1)), k = smooth(0.42, 0.3, d + 0.05 * noise(x * 30, y * 30, z * 30, 3));
    for (let i = 0; i < 3; i++) t.c[i] = lerp(t.c[i], [0.8, 0.55, 0.26][i] * (0.75 + 0.25 * noise(x * 90, y * 90, z * 90, 4)), k * 0.7);
    t.rough = lerp(t.rough, 0.26, k);
  }
} }, FLATS = [[0.2, 0.09], [1.9, -0.085], [2.9, 0.085], [4.4, -0.09], [5.4, 0.088]];
export const fine = p => (p[2] > 1.2 && p[2] < 1.65 ? 1.25 : 0.9);
export default () => {
  const L = [], sq = (x, y, r) => (hypot(max(abs(x) - r * 0.55, 0), max(abs(y) - r * 0.55, 0)) - r * 0.45) * 0.9;
  // the shaft, forged square and twisted while it was hot
  L.push(field([0, 0, 0.45, 1.0], (x, y, z) => {
    const w = smooth(0.32, 0.36, z) * smooth(0.84, 0.8, z), a = clamp((z - 0.34) / 0.48) * Math.PI * 3.5, X = x * cos(a) + y * sin(a), Y = y * cos(a) - x * sin(a), r = lerp(0.0265, 0.036, smooth(0.1, 1.3, z)) + 0.002 * w;
    return max(lerp(hypot(x, y) - r, sq(X, Y, r * 0.98), 0.35 + 0.65 * w), abs(z - 0.45) - 0.9) * 0.82;
  }, { paint: IRON }));
  // the grip: a strip of hide wound on wet
  L.push(limb([0, 0, -0.2], [0, 0, 0.2], [[0, 0.03], [0.5, 0.0315], [1, 0.031]], { paint: HIDE, k: 0.002, bump: (x, y, z) => 0.0036 * abs(sin(z * 78 + atan2(x, y) * 0.5)) ** 0.6, amp: 0.005 }), ring([0, 0, 0.215], 0.033, 0.0068, { to: [0, 0, 1], paint: BRASS, k: 0.002 }), ring([0, 0, -0.215], 0.031, 0.0068, { to: [0, 0, 1], paint: BRASS, k: 0.002 }));
  // the eye it hung by, and one link of what it hung from
  L.push(ring([0, 0, -0.525], 0.058, 0.0205, { to: [1, 0, 0], paint: IRON, k: 0.016 }), rope([[0, -0.035, -0.6], [0.05, -0.075, -0.615], [0.055, -0.15, -0.63], [0, -0.19, -0.64], [-0.055, -0.15, -0.63], [-0.05, -0.075, -0.615], [0, -0.035, -0.6]], 0.0165, { n: 30, paint: DARK, k: 0.002 }));
  // the ball
  L.push(ball([0, 0, Z], [RB, RB, 0.205], { paint: BRONZE, k: 0.012 }));
  for (const [a, w] of FLATS) {
    const n = V.norm([sin(a), cos(a), w * 5]), c = V.add([0, 0, Z], V.mul(n, 0.226));
    L.push(cut(box(c, [0.12, 0.05, 0.12], 0.004, { to: n, paint: BRONZE }), { k: 0.012 }));
  }
  // collars either side, one of them split and bolted
  L.push(drum([0, 0, Z - 0.205], 0.066, 0.042, 0.008, { to: [0, 0, 1], paint: IRON, k: 0.004 }), ring([0, 0, Z - 0.245], 0.052, 0.013, { to: [0, 0, 1], paint: IRON, k: 0.004 }), box([0.075, 0, Z - 0.205], [0.03, 0.02, 0.034], 0.004, { paint: IRON, k: 0.003 }), cut(box([0.09, 0, Z - 0.205], [0.05, 0.0035, 0.06], 0.001, { paint: DARK })), bar([0.085, -0.036, Z - 0.205], [0.085, 0.038, Z - 0.205], 0.0095, 0.0095, { paint: BRASS, k: 0.002 }), box([0.085, 0.034, Z - 0.205], [0.0155, 0.0085, 0.0155], 0.003, { side: [1, 0, 0.5], paint: BRASS, k: 0.001 }));
  // the flight, the blunt end below the ball that keeps it swinging
  L.push(limb([0, 0, Z + 0.15], [0, 0, Z + 0.5], [[0, 0.074], [0.35, 0.052], [0.8, 0.068], [1, 0.062]], { paint: { ...BRASS, c: [0.38, 0.22, 0.085] }, k: 0.02 }), cut(box([0, 0, Z + 0.59], [0.2, 0.2, 0.055], 0.004, { paint: BRASS }), { k: 0.012 }), ring([0, 0, Z + 0.225], 0.066, 0.0125, { to: [0, 0, 1], paint: IRON, k: 0.004 }));
  for (let i = 0; i < 13; i++) { // nicks
    const a = 6.28 * hash(i, 1, 3), n = [sin(a), cos(a), 0], z = Z + 0.3 * (hash(i, 2, 3) - 0.35), r = z > Z + 0.17 ? 0.066 : Math.sqrt(max(0, 1 - ((z - Z) / 0.205) ** 2)) * RB;
    L.push(cut(box(V.add(V.mul(n, r + 0.0045), [0, 0, z]), [0.03, 0.0075, 0.0055], 0.001, { to: n, side: V.norm([cos(a), -sin(a), 2 * hash(i, 4, 3) - 1]), paint: { ...BRASS, c: [0.62, 0.42, 0.18] } }), { k: 0.003 }));
  }
  // where it glows when it has been in the fire: white at the ball, and less and less towards the hand
  return make(new Group(L, { k: 0.003 }), { h: 0.0052, tris: 3600, tris2: 420, name: 'tamsin, clapper', edge: 0.16, hue: 0.1, ao: 0.25, touch: v => {
    const [x, y, z] = v.p;
    v.glow = smooth(0.42, 1.24, z) ** 1.7 * (0.86 + 0.14 * noise(x * 16, y * 16, z * 16, 21));
  } });
};

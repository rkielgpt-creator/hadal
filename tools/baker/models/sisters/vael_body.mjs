// What Vael is under her oilskin, and the long coat itself: cut, sewn and hung on her. It is open in front from the belt down, and slit behind for the ladder
import { Group, ball, limb } from '../../sdf.mjs';
import { join, make } from '../../mesh.mjs';
import { robe } from '../../drape.mjs';
import { WORKS } from './vael_chains.mjs';
import { ARM, CHALK, CHEST, HIPS, OIL, TRUNK, WAIST, hangs, skirts, smooth, clamp, lerp, noise, wool, drowned, SKIN } from './_rig.mjs';
const { abs, max, min, sin } = Math;

const VEST = drowned(wool({ knit: true, c: [0.33, 0.29, 0.22], worn: 0.7, dirt: 0.6, seed: 4 })), P = { shoulder: [0.19, 1.6, -0.02], elbow: [0.42, 1.36, -0.03], wrist: [0.645, 1.1, 0.01] };
// thin as a rail: this is what is cut when the coat is cut
export const flesh = () => new Group([
  limb([0, 1.045, 0], [0, 1.62, -0.014], [[0, 0.122, 0.098], [0.16, 0.112, 0.09], [0.35, 0.118, 0.094], [0.7, 0.148, 0.108], [0.9, 0.142, 0.088], [1, 0.08, 0.07]], { paint: VEST, k: 0.03, bone: [[HIPS, 0.1], [WAIST, 0.42], [CHEST, 0.75]] }),
  ...[1, -1].flatMap(s => {
    const f = ([x, y, z]) => [s * x, y, z], A = ARM(s);
    return [
      limb(f([0.13, 1.61, -0.018]), f(P.elbow), [[0, 0.058, 0.06], [0.45, 0.047, 0.05], [1, 0.037, 0.039]], { paint: VEST, k: 0.03, bone: [[A.cla, 0], [A.up, 0.28], [A.up, 0.85], [A.fore, 1.12]] }),
      limb(f(P.elbow), f([0.6, 1.152, 0.003]), [[0, 0.038, 0.04], [0.3, 0.039, 0.042], [1, 0.026, 0.03]], { paint: VEST, k: 0.015, bone: A.fore }),
    ];
  }),
], { k: 0.01 });

// what the breeches add to her, for the coat to hang over (they are sewn in vael_legs.mjs)
const seat = () => [ball([0, 1.03, -0.006], [0.134, 0.09, 0.108]), ...[1, -1].flatMap(s => [ball([s * 0.058, 0.995, -0.045], [0.07, 0.07, 0.062]), limb([s * 0.08, 1.03, -0.004], [s * 0.112, 0.78, 0.015], [[0, 0.096, 0.106], [0.5, 0.09, 0.098], [1, 0.074, 0.082]])])];
export const coat = body => robe({
  body: new Group([...body.list, ...seat()], { k: 0.01 }), neck: [0, 1.655, -0.02], shoulders: [P.shoulder, [-P.shoulder[0], ...P.shoulder.slice(1)]], elbows: [P.elbow, [-P.elbow[0], ...P.elbow.slice(1)]], wrists: [P.wrist, [-P.wrist[0], ...P.wrist.slice(1)]],
  waist: 1.115, hem: 0.31, wide: 0.6, flare: 1.02, neckWide: 0.19, neckline: 0.03, armhole: 0.24, cloth: 'oilskin', stuff: { bend: 0.03 }, belt: { blouse: 0.035, pipes: 12 }, sleeves: { wide: 0.6, long: 0.56 }, torn: { long: 0.2, wide: 0.11, gap: 0.014, holes: 0, seed: 3 },
  front: { gone: (u, v, s, t) => max(t > 0.6 ? 0.012 + 0.16 * (t - 0.6) - abs(s) : -1, HEM(s, t, 1)) }, back: { gone: (u, v, s, t) => max(t > 0.74 ? 0.006 + 0.05 * (t - 0.74) - abs(s + 0.01) : -1, HEM(s, t, 2)) },
  seed: 5, log: false,
});
// the foot of it has been in the winch, and in the weather
const HEM = (s, t, side) => {
  const e = 1.335 - 0.05 * noise(s * 9, side * 7, 2, 4) - 0.09 * smooth(0.25, 0.62, noise(s * 21, side * 3, 6, 8));
  return t - e;
};
const flap = k => {
  // the flap that closes it, off the middle, and the thread along it
  const x = k.s - 0.045, on = k.piece === 'front' && k.t < 0.62 && !k.inside;
  if (!on) return { a: 0 };
  const line = smooth(0.0026, 0.0008, abs(x)), th = smooth(0.0016, 0.0006, abs(x + 0.007)) * (abs(((k.t * 95) % 1) - 0.5) < 0.32 ? 1 : 0);
  return { a: max(line, th * 0.9), c: line > th ? [0.12, 0.06, 0.02] : [0.6, 0.5, 0.32], h: 0.0016 * smooth(0, 0.004, x + 0.004) * smooth(0.02, 0.012, x) - 0.001 * line + 0.0006 * th };
};
// yellow once. Boiled linseed goes brown where it is rubbed, white where the sea dried on it, and black-green where it never dries
export const OILCLOTH = { c: [0.47, 0.285, 0.085], rough: 0.36, look: (t, k) => {
  if (k.inside) return;
  // water has run down it for forty years: everything on it is drawn out along the fall
  const [x, y, z] = k.p, n = noise(x * 5, y * 2.2, z * 5, 11), m = 0.6 * noise(x * 26, y * 5, z * 26, 12) + 0.4 * noise(x * 60, y * 14, z * 60, 14), f = noise(x * 90, y * 80, z * 90, 13), form = k.form || 0;
  const up = clamp(form * 1.4), down = clamp(-form * 1.6), bleach = clamp(smooth(1.2, 1.64, y) * 0.35 + up * 0.6 + m * 0.35 + f * 0.1), brown = clamp(smooth(0.05, 0.55, m * 0.7 + n * 0.5) * 0.55 + down * 0.6), rot = clamp(smooth(1.0, 0.32, y + n * 0.2 + m * 0.1) * 0.95 + down * smooth(1.2, 0.8, y) * 0.5);
  const A = [0.64, 0.48, 0.23], B = [0.25, 0.135, 0.045], C = [0.045, 0.055, 0.028];
  for (let i = 0; i < 3; i++) t.c[i] = lerp(lerp(lerp(t.c[i], A[i], bleach * 0.7), B[i], brown * 0.7), C[i], rot);
  t.rough = clamp(0.36 + bleach * 0.25 + brown * 0.05 - rot * 0.08 + f * 0.06, 0.18, 0.9);
} };
export default () => {
  const b = flesh(), g = coat(b);
  return join(
    make(b, { h: 0.006, tris: 1500, tris2: 360, name: 'vael, under the coat', edge: 0.06, hue: 0 }),
    g.mesh({
      tris: 5200, tris2: 900, edge: 0.09, bones: hangs(g, skirts(WORKS.length), { open: ([, y], u, v, piece) => (piece === 'front' ? smooth(1.1, 0.98, y) * (u > 0.5 ? 1 : -1) : piece === 'back' ? smooth(0.97, 0.85, y) * (u > 0.49 ? 1 : -1) : 0) }), ...OILCLOTH, hem: 0.022, stitch: { c: [0.55, 0.44, 0.26] }, wear: 0.75, damp: 0.7, dirt: { c: [0.05, 0.062, 0.03], top: 0.42, amount: 0.85 }, salt: { c: CHALK, at: [0.36, 0.5], amount: 0.55 }, art: [flap], fray: false,
      lining: { c: [0.1, 0.1, 0.105], rough: 0.95, lay: 5 },
    }),
  );
};

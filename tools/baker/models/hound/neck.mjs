// Its neck, the mooring ring it wears for a collar, and its tally: somebody has struck the same word into it for every storm it held through
import { Group, ball, box, cut, drum, field, limb, ring, rope } from '../../sdf.mjs';
import { make } from '../../mesh.mjs';
import { BRASS, CHEST, HEMP, IRON, NAPE, NECK, OAKUM, POLL, SERVED, TARRED, TAU, V, at, clamp, fan, frame, hash, hawser, lash, lerp, line, noise, over, smooth } from './_rig.mjs';
import { text } from '../tamsin/_rig.mjs';
const { sin, cos, abs, max, min, PI, hypot } = Math;
export const THROAT = [[0, 0.77, 0.21], [0, 0.803, 0.325], [0, 0.89, 0.425], [0, 0.972, 0.5]];
const ALONG = [[CHEST, 0], [CHEST, 0.12], [NECK, 0.42], [NAPE, 0.74], [POLL, 1]];
// the ring lies on the nape and hangs in front
export const COLLAR = { c: [0, 0.816, 0.4], to: V.norm([0, 0.46, 0.89]), R: 0.109 };
export const mm = 1.6;
const NAME = text('GOOD · GOOD · GOOD · ', 0.0085, TAU * 0.0165, 0.0011, 0.0012);
export default () => {
  const G = [];
  G.push(limb([0, 0.755, 0.24], [0, 0.95, 0.478], [[0, 0.056, 0.075], [0.5, 0.05, 0.058], [1, 0.037, 0.038]], { side: [1, 0, 0], paint: OAKUM, k: 0.01, bone: ALONG }));
  G.push(hawser(THROAT, [0.064, 0.062, 0.054, 0.0485], ALONG, { turns: 2.1, n: 44 }));
  for (const s of [1, -1]) {
    // under the throat, from the breastbone to the jaw
    G.push(rope([[s * 0.014, 0.615, 0.378], [s * 0.026, 0.7, 0.432], [s * 0.034, 0.8, 0.468], [s * 0.034, 0.88, 0.505], [s * 0.03, 0.925, 0.524]], [0.0165, 0.019, 0.019, 0.017, 0.0135], { paint: HEMP(0.018, { seed: 101 + s, tar: 0.35 }), k: 0.003, n: 22, bone: [[CHEST, 0], [NECK, 0.4], [NAPE, 0.78], [POLL, 1]] }));
    // along the crest
    G.push(rope([[s * 0.02, 0.852, 0.205], [s * 0.026, 0.885, 0.31], [s * 0.028, 0.96, 0.405], [s * 0.024, 1.015, 0.47], [s * 0.019, 1.026, 0.498]], [0.016, 0.0185, 0.0185, 0.0165, 0.013], { paint: HEMP(0.0175, { seed: 104 + s }), k: 0.003, n: 22, bone: [[CHEST, 0], [NECK, 0.35], [NAPE, 0.7], [POLL, 1]] }));
    // and down either side, spreading to the shoulder
    G.push(fan([[s * 0.042, 0.985, 0.478], [s * 0.044, 0.935, 0.505]], [[s * 0.06, 0.826, 0.228], [s * 0.062, 0.66, 0.372]], 4, 0.0185, { mid: [[s * 0.056, 0.92, 0.36], [s * 0.056, 0.8, 0.44]], out: [s, 0, 0], rise: 0.008, seed: 22 + s, bone: [[POLL, 0], [NAPE, 0.3], [NECK, 0.62], [CHEST, 1]] }));
  }
  // ───── the ring. Two of its links are still on it
  const { c, to, R } = COLLAR, F = frame(to, [1, 0, 0]), on = (a, out = 0, up = 0) => [0, 1, 2].map(i => c[i] + F[0][i] * sin(a) * (R + out) + F[2][i] * cos(a) * (R + out) + F[1][i] * up), I = { bone: NECK, stiff: true, paint: IRON, k: 0.0008 };
  G.push(ring(c, R, 0.0115, { to, ...I, paint: over(IRON, { fine: (x, y, z) => 0.0011 * noise(x * 60, y * 60, z * 60, 8) }) }));
  const f = on(PI, 0.02), d = on(0, 0.02), low = f[1] < d[1] ? PI : 0;
  G.push(ring(on(low, 0.014), 0.0185, 0.0068, { to: V.norm(V.cross(F[1], V.sub(on(low, 1), c))), ...I }));
  // ───── the tally, on a loop of wire
  const a = low + 0.62, T = on(a, 0.036), n = V.norm([0.55, 0.05, 0.85]), H = frame([0, 1, 0], V.cross([0, 1, 0], n)), Z = V.norm(V.cross(H[0], H[1]));
  G.push(ring(on(a, 0.012), 0.0125, 0.0024, { to: V.norm(V.cross(F[1], V.sub(on(a, 1), c))), ...I }));
  const own = (x, y, z) => { const q = V.sub([x, y, z], T); return [V.dot(q, H[0]), V.dot(q, H[1]), V.dot(q, Z)]; };
  G.push(field([...T, 0.03], (x, y, z) => {
    const [u, v, w] = own(x, y, z), r = hypot(u, v), e = max(r - 0.0235, abs(w) - 0.0021);
    return max(e, 0.0035 - hypot(u, v - 0.0175)) * 0.9;
  }, { bone: NECK, stiff: true, k: 0.0006, paint: over(BRASS, { fine: (x, y, z) => {
    // an anchor in the middle, and the word round it
    const [u, v] = own(x, y, z), r = hypot(u, v), q = ((atan(u, v) / TAU) % 1 + 1) % 1, stem = max(abs(u) - 0.0011, abs(v + 0.0005) - 0.0085), arms = max(abs(hypot(u, v - 0.0005) - 0.0082) - 0.0011, v + 0.0025), bar_ = max(abs(u) - 0.0046, abs(v - 0.0052) - 0.0009);
    return (r < 0.0185 && r > 0.0125 ? 0.0007 * smooth(0, 0.0009, NAME(q * TAU * 0.0165, r - 0.0125)) : 0) + 0.0009 * smooth(0.0004, -0.0004, min(stem, arms, bar_)) + 0.0006 * smooth(0.0007, 0, abs(r - 0.0213));
  } }) }));
  return make(new Group(G.flat(9), { k: 0.003 }), { h: 0.0036, tris: 3000, tris2: 300, name: 'hound, neck', edge: 0.05, hue: 0, melt: 0.02 });
};
const atan = Math.atan2;
export { bones } from './_rig.mjs';

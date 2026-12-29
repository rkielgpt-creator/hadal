// Tamsin, the Foundry's keeper. She is sculpted in parts, side by side: see tamsin/_rig.mjs for who she is
//   tamsin     her body, on her bones        tamGlove   the left hand once it has been in the fire, on the same bones
//   tamHammer  the clapper                   tamLadle   both about the place where the hand has hold of them, running forward
//   tamMelt    the metal in the ladle, a disc one metre across that is laid at whatever height it has sunk to
//   tamChain   what she is made fast to: links along z, two to a bone
// and what is on the other end of that: tamBell with tamTongue hung in it, and the tamWheel in its tamBlock that the chain runs over
import { join, sheet } from '../mesh.mjs';
import { parts } from '../parts.mjs';
import { LAY, bones, clamp, cells, fbm, lerp, noise, sin, smooth, cos, TAU } from './tamsin/_rig.mjs';

// ───── the metal: a skin that cracks and closes again
const melt = () => sheet(40, 9, (u, v) => {
  const a = u * TAU, r = 0.5 * v;
  return [sin(a) * r, 0.014 * smooth(0.5, 0.2, r), cos(a) * r];
}, (u, v) => {
  const a = u * TAU, x = sin(a) * v * 0.5, z = cos(a) * v * 0.5, n = fbm(x * 7, z * 7, 1, 4, 9), [p, q] = cells(x * 9, z * 9, 2, 6), crust = clamp(smooth(0.0, 0.45, n) * 0.9 + smooth(0.86, 1, v) * 0.7 - smooth(0.14, 0, q - p) * 0.7);
  return { c: [1, lerp(0.56, 0.05, crust), lerp(0.16, 0.008, crust)].map(k => k * lerp(1, 0.42, crust)), rough: 0.5, glow: 1, ao: 1, lay: LAY.slag, scl: 5 };
});
// ───── the chain: 50 bones, 26 cm between links
const LINKS = 100, PITCH = 0.26;
const chain = () => join(...Array.from({ length: LINKS }, (_, i) => {
  const z = (i + 0.5) * PITCH, w = 0.066, l = 0.092, r = 0.0265, up = i & 1;
  return sheet(10, 4, (u, v) => {
    // an oval of round bar
    const a = u * TAU, b = -v * TAU, s = sin(a), c = cos(a), X = s * (w + r * cos(b)), Z = c * (w + r * cos(b)) + Math.sign(Math.round(c * 1e6)) * l * smooth(0, 0.35, Math.abs(c)), Y = r * sin(b);
    return up ? [X, Y, z + Z] : [Y, -X, z + Z];
  }, (u, v) => {
    const k = 0.75 + 0.5 * noise(u * 9, v * 5, i * 3.1), worn = smooth(0.8, 1, Math.abs(cos(u * TAU))) * 0.6;
    return { c: [lerp(0.13, 0.4, worn) * k, lerp(0.11, 0.37, worn) * k, lerp(0.1, 0.34, worn) * k], rough: lerp(0.6, 0.35, worn), metal: 0.7, ao: 0.85, lay: LAY.iron, scl: 6, bones: [[i >> 1, 1]] };
  });
}));

export default async () => ({
  ...(await parts(import.meta.url, {
    tamsin: ['./tamsin/head.mjs', './tamsin/chest.mjs', './tamsin/drum.mjs', './tamsin/arms.mjs', './tamsin/legs.mjs'],
    tamHammer: './tamsin/hammer.mjs',
    tamLadle: './tamsin/ladle.mjs',
    tamGlove: './tamsin/melt.mjs',
  }, { name: 'tamMap', size: 2048 })),
  ...(await parts(import.meta.url, { tamBell: './tamsin/bell.mjs', tamTongue: './tamsin/tongue.mjs', tamWheel: './tamsin/wheel.mjs', tamBlock: './tamsin/block.mjs' }, { name: 'tamBellMap', size: 1024 })),
  tamMelt: melt(),
  tamChain: chain(),
  tamsinRig: bones,
});

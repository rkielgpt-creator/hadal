// The webs in the corners of her mouth: skin that is folded away while she kneels, and is drawn thin as a drum when she opens. The lamp shines through it
import { JAW, LAY, LIP, N, V, abs, clamp, lerp, noise, sin, smooth } from './_rig.mjs';
import { join, sheet } from '../../mesh.mjs';
const web = s => sheet(16, 9, (u, v) => {
  const w = s > 0 ? u : 1 - u, a = s * lerp(1.0 + 0.42 * sin(v * Math.PI) ** 0.8, 1.74, w), U = V.add(LIP(a), [0, -0.012, 0]), L = V.add(JAW(a), [0, 0.012, 0]), p = V.lerp(U, L, v), o = [sin(a), 0, Math.cos(a)];
  return V.mad(p, o, -0.022 - 0.02 * sin(v * Math.PI) + 0.005 * sin(v * 17 + w * 4));
}, (u, v) => {
  const w = s > 0 ? u : 1 - u, n = noise(w * 5, v * 6, s, 4), vein = smooth(0.1, 0.0, abs(noise(w * 7, v * 5, s + 3, 5) + 0.3 * noise(w * 19, v * 15, s, 6))), edge = smooth(0.12, 0, w), c = V.lerp(V.lerp([0.3, 0.13, 0.13], [0.44, 0.26, 0.23], clamp(0.5 + n)), [0.17, 0.05, 0.09], vein * 0.7);
  return { c: V.lerp(c, [0.12, 0.07, 0.08], edge * 0.8), rough: 0.22, soft: 0.95, ao: 0.75, lay: LAY.membrane, scl: 6, h: 0.0016 * vein + 0.0012 * sin(v * 60 + n * 3), bones: [[N.up, 1 - smooth(0.03, 0.97, v)], [N.low, smooth(0.03, 0.97, v)]] };
}, 0.005);
export default () => join(web(1), web(-1));

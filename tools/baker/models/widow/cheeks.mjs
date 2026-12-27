// The webs in the corners of her mouth: skin that is folded away while she kneels, and is drawn thin as a drum when she opens. The lamp shines through it
import { D, JAW, LAY, LIP, N, V, abs, clamp, cos, lerp, noise, sin, smooth } from './_rig.mjs';
import { join, sheet } from '../../mesh.mjs';
import { roof } from './_maw.mjs';
const web = s => sheet(12, 6, (u, v) => {
  const w = s > 0 ? u : 1 - u, a = s * lerp(1.0 + 0.42 * sin(v * Math.PI) ** 0.8, 1.74, w), U = V.add(LIP(a), [0, -0.012, 0]), L = V.add(JAW(a), [0, 0.012, 0]), p = V.lerp(U, L, v), o = [sin(a), 0, Math.cos(a)];
  return V.mad(p, o, -0.022 - 0.02 * sin(v * Math.PI) + 0.005 * sin(v * 17 + w * 4));
}, (u, v) => {
  const w = s > 0 ? u : 1 - u, n = noise(w * 5, v * 6, s, 4), vein = smooth(0.1, 0.0, abs(noise(w * 7, v * 5, s + 3, 5) + 0.3 * noise(w * 19, v * 15, s, 6))), edge = smooth(0.12, 0, w), c = V.lerp(V.lerp([0.3, 0.13, 0.13], [0.44, 0.26, 0.23], clamp(0.5 + n)), [0.17, 0.05, 0.09], vein * 0.7);
  return { c: V.lerp(c, [0.12, 0.07, 0.08], edge * 0.8), rough: 0.22, soft: 0.95, ao: 0.75, lay: LAY.membrane, scl: 6, h: 0.0016 * vein + 0.0012 * sin(v * 60 + n * 3), bones: [[N.up, 1 - smooth(0.03, 0.97, v)], [N.low, smooth(0.03, 0.97, v)]] };
}, 0.005);
// And the one behind her palate. It hangs from the roof of the mouth to the rim of the throat, gathered like a curtain, and when she opens it is drawn out to three times
// its length. RIM: the upper half of the way down (trunk.mjs), from the middle to her left
const RIM = [[0, 0.846, 0.214], [0.069, 0.838, 0.217], [0.172, 0.816, 0.199], [0.255, 0.774, 0.171], [0.345, 0.678, 0.112], [0.356, 0.53, 0.105]], WIDE = 98;
const veil = (u, v) => {
  const b = (u - 0.5) * 2, k = abs(b) * 5, i = Math.min(4, Math.floor(k)), r = V.lerp(RIM[i], RIM[i + 1], k - i), a = b * WIDE * 0.95 * D, q = lerp(0.44, 0.82, b * b), x = sin(a) * 0.45 * q, z = -0.13 + cos(a) * 0.63 * q;
  return [[b < 0 ? -r[0] : r[0], r[1] - 0.004, r[2] + 0.006], [x, roof(x, z) + 0.006, z]];
};
const pillar = u => { const f = (u - 0.5) * 11 + 0.35 * noise(u * 9, 2, 1, 8); return 1 - clamp(abs(f - Math.round(f)) * 2.6) ** 1.4; }; // 1 on a fold of it, 0 where it is only skin
const velum = sheet(44, 6, (u, v) => {
  const [r, p] = veil(u, v), sag = sin(v * Math.PI) * (0.022 * (1 - pillar(u)) - 0.006);
  return V.add(V.lerp(p, r, v), [0, sag * 0.7, -sag]);
}, (u, v) => {
  const f = pillar(u), n = noise(u * 26, v * 5, 1, 4), vein = smooth(0.12, 0, abs(noise(u * 30, v * 4, 5, 5) + 0.3 * noise(u * 80, v * 11, 2, 6))) * (1 - f), end = smooth(0.18, 0, Math.min(v, 1 - v)), c = V.lerp([0.2, 0.05, 0.062], [0.5, 0.25, 0.235], clamp(f * 0.85 + 0.25 * n));
  return { c: V.lerp(V.lerp(c, [0.13, 0.03, 0.075], vein * 0.7), [0.17, 0.045, 0.055], end * 0.6), rough: 0.2, soft: 0.95, ao: 0.62 + 0.3 * f, lay: LAY.membrane, scl: 6, h: 0.002 * f + 0.0012 * vein + 0.0008 * sin(u * 300 + n * 4), bones: [[N.up, 1 - smooth(0.04, 0.96, v)], [N.body, smooth(0.04, 0.96, v)]] };
}, 0.005);
export default () => join(web(1), web(-1), velum);

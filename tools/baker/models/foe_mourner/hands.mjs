// The hands it speaks with. White cotton gloves, wet through, a size too long in the finger: seams along the fingers, three points sewn on the back, a hem rolled at the wrist,
// brown at the ends where they have touched the lamp, green in the palm where the pole goes; the left ring finger has worn through, and there is a grey finger-end in it.
// Above them the weepers, broad linen cuffs worn by those who are paid to cry.
import { Group, PI, TAU, V, ball, bar, clamp, cut, drum, fbm, hash, lathe, lerp, mirror, noise, only, ring, rope, smooth } from './_s.mjs';
import { join, make } from '../../mesh.mjs';
import { hand } from '../../anatomy.mjs';
import { linen, over, silver, stitches } from '../../matter.mjs';
import { ELB, RIG, RIGHT, WRI, hard } from './frame.mjs';
const { min, max, abs, sin, cos, hypot, floor, sqrt, atan2 } = Math;

const R = RIG.L, D = V.norm(R.d), N = V.norm(R.n), X = V.norm(R.l), W0 = V.mad(R.w, D, -0.012), SIZE = 0.235;
const into = (x, y, z) => { const q = [x - R.w[0], y - R.w[1], z - R.w[2]]; return [V.dot(q, X), V.dot(q, D), V.dot(q, N)]; }; // across, along the hand, out of its back
// each finger has a seam down both its sides and stands a little empty beyond the finger in it
const COTTON = (seed, tips, bare) => { const back = bare ? N : [-N[0], N[1], N[2]]; return {
  c: [0.8, 0.785, 0.725], rough: 0.78, soft: 0.35, lay: 5, scl: 15.9,
  fine(x, y, z) {
    const [a, l, h] = into(x, y, z);
    let q = 0.0011 * noise(x * 90, y * 90, z * 90, seed) * smooth(0.12, 0.02, l) + 0.0005 * noise(x * 240, y * 240, z * 240, seed + 1);
    // creases across the wrist and slantwise over the back
    q += 0.0016 * smooth(0.45, 0.95, sin(l * 230 + a * 40 + 3 * noise(x * 24, y * 24, z * 24, seed + 2))) * smooth(0.05, 0.005, l);
    // three points of cord, let into the back
    if (h > -0.004 && l > 0.012 && l < 0.105) for (const i of [-1, 0, 1]) { const d = abs(a - i * 0.0165 * (0.55 + 4.4 * l) + 0.003); q += 0.0021 * smooth(0.0026, 0.0009, d) * smooth(0.012, 0.02, l) * smooth(0.105, 0.095, l) - 0.0008 * smooth(0.0022, 0, abs(d - 0.0036)); }
    return q;
  },
  look(t, x, y, z) {
    const [a, l, h] = into(x, y, z), n = fbm(x * 15, y * 15, z * 15, 3, seed + 3), g = noise(x * 210, y * 210, z * 210, seed + 4);
    // wet cotton is grey where it lies on the skin, white where it stands off
    t.c = V.lerp(t.c, [0.56, 0.57, 0.545], clamp(0.32 + 0.9 * n) * 0.6);
    t.rough = lerp(0.82, 0.55, clamp(0.35 + n));
    t.c = V.mul(t.c, 1 + 0.07 * g);
    let m = 9;
    for (const p of tips) m = min(m, V.len(V.sub([x, y, z], p)));
    t.c = V.lerp(t.c, [0.37, 0.27, 0.18], smooth(0.04, 0.002, m + 0.022 * noise(x * 45, y * 45, z * 45, seed + 5)) * 0.72);
    // what the pole leaves in the palm
    t.c = V.lerp(t.c, [0.33, 0.33, 0.22], smooth(0.15, -0.65, V.dot(t.n, back)) * smooth(-0.3, 0.2, n + 0.2) * smooth(-0.02, 0.03, l) * smooth(0.052, 0.036, abs(a)) * 0.6);
    t.c = V.lerp(t.c, [0.24, 0.215, 0.18], clamp(-t.edge * 0.9 - t.form * 0.25) * 0.85);
    // the seam and its stitches
    if (h > -0.004 && l > 0.012 && l < 0.105) for (const i of [-1, 0, 1]) { const d = abs(abs(a - i * 0.0165 * (0.55 + 4.4 * l) + 0.003) - 0.0036); t.c = V.lerp(t.c, [0.36, 0.32, 0.26], smooth(0.0018, 0.0004, d) * ((l * 300) % 1 < 0.55 ? 0.75 : 0.25)); }
    if (bare) {
      const d = V.len(V.sub([x, y, z], bare)) + 0.004 * noise(x * 160, y * 160, z * 160, 8);
      if (d < 0.021) { const k = smooth(0.0205, 0.018, d); t.c = V.lerp(t.c, V.lerp([0.46, 0.45, 0.42], [0.36, 0.3, 0.33], clamp(0.4 + n)), k); t.rough = lerp(t.rough, 0.3, k); }
      else if (d < 0.0235) t.c = V.mul(t.c, 0.45);
    }
  },
}; };
export function glove(right = false, pose = {}) {
  const o = { wrist: W0, to: V.add(W0, D), palm: V.mul(N, -1), side: 1, size: SIZE, long: [1.38, 1.36, 1.34, 1.32], pose: 'loose', curl: [0.075, 0.085, 0.095, 0.11], nails: false, bones: { hand: 9, thumb: [9, 18, 18], fingers: [[14, 15, 15], [16, 17, 17], [16, 17, 17], [16, 17, 17]] }, gaunt: 0, swollen: 0.12, seed: right ? 8 : 5, spread: 0.42, ...pose };
  const tips = hand({ ...o }).tips, P = COTTON(right ? 60 : 50, tips, right ? null : tips[2]), H = hand({ ...o, skin: { ...P, is: { veins: 0, wrinkles: 0.8, pruned: 0, red: 0 } } });
  // cotton stands off at the ends of the fingers, and lies in a ring where they bend
  const S = [H];
  S.push(ring(V.mad(R.w, D, -0.029), 0.0288, 0.0046, { to: D, side: X, F: undefined, paint: P, bone: 9, k: 0.003 }));
  return new Group(S, { k: 0.004 });
}

// ───── the weepers
const AX = V.norm(V.sub(WRI, ELB)), C1 = V.norm(V.cross(AX, [0, 0, 1])), SLIT = 1.9;
const LINEN = seed => over(stitches({ ...linen({ c: [0.74, 0.725, 0.665], dirt: 0.5, salt: 0.3, seed }), soft: 0.2 }, { on: { round: 0.053 }, rows: [-0.052, -0.137], every: 0.0055, thread: [0.52, 0.48, 0.4] }), {
  look(t, x, y, z, own) {
    const q = own(), n = fbm(x * 11, y * 11, z * 11, 3, seed), r = q[1];
    // rust from the links, brown tide marks where tears and other water dried
    t.c = V.lerp(t.c, [0.42, 0.33, 0.22], 0.6 * smooth(0.05, 0.42, n) + 0.55 * smooth(0.0022, 0.0004, abs(n - 0.1)));
    t.c = V.lerp(t.c, [0.3, 0.17, 0.09], 0.7 * smooth(0.02, 0.002, abs(q[0] - SLIT) * 0.05 + 0.3 * abs(r + 0.092)));
    t.c = V.lerp(t.c, [0.4, 0.36, 0.29], 0.7 * smooth(0.25, 0.9, t.edge) + 0.5 * clamp(-t.form));
  },
});
function cuff(right) {
  const P = LINEN(right ? 66 : 65), wave = (a, y) => 0.0024 * sin(a * 3 + (right ? 2 : 0)) * smooth(-0.06, -0.15, y) + 0.0016 * sin(a * 7 + y * 40) + 0.0011 * noise(a * 3, y * 60, 3, 5);
  const S = [lathe(WRI, [[0.0475, -0.035], [0.0515, -0.09], [0.0595, -0.15]], 0.0027, { to: AX, side: C1, paint: P, bone: [[8, 0], [8, 1]], k: 0.001, warp: wave, lift: a => 0.003 * sin(a * 2 + 1), reach: 0.01 })];
  // open down one side, closed with a link of jet
  const F = [C1, AX, V.cross(C1, AX)], at = (a, y, r) => V.add(WRI, V.add(V.mul(AX, y), V.add(V.mul(F[0], sin(a) * r), V.mul(F[2], cos(a) * r))));
  S.push(cut(bar(at(SLIT, -0.17, 0.056), at(SLIT + 0.02, -0.02, 0.05), 0.0052, 0.0024, { k: 0.001, bone: 8, paint: { c: [0.2, 0.18, 0.15], rough: 0.9, lay: 5, scl: 12 } })));
  for (const s of [-1, 1]) S.push(ball(at(SLIT + s * 0.17, -0.092, 0.0545), [0.0065, 0.0065, 0.0045], { to: undefined, ...hard({ c: [0.075, 0.07, 0.075], rough: 0.12, lay: 16, scl: 6 }, 8, 0.0006) }));
  S.push(bar(at(SLIT - 0.17, -0.092, 0.053), at(SLIT + 0.17, -0.092, 0.053), 0.0017, 0.0017, hard(silver({ tarnish: 0.7, seed: 67 }), 8, 0.0006)));
  return new Group(S, { k: 0.001 });
}
export const fine = 1.5;
export const pieces = pose => {
  const L = make(glove(false, pose), { h: 0.0027, tris: 1130, tris2: 152, hue: 0, melt: 0.012, name: 'left glove' }), G = make(mirror(glove(true, pose), RIGHT), { h: 0.0027, tris: 1130, tris2: 152, hue: 0, melt: 0.012, name: 'right glove' });
  return [L, G, make(cuff(false), { h: 0.0025, tris: 310, tris2: 48, hue: 0, name: 'cuff' }), make(mirror(cuff(true), RIGHT), { h: 0.0025, tris: 310, tris2: 48, hue: 0, name: 'cuff' })];
};
export default () => join(...pieces());

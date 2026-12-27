// A Haul Hound: what its parts have in common. It was a mooring hawser, and somebody told it every winter how good it was. So the rope has laid itself the way a dog is
// laid: a hawser for its spine, hoops for ribs, a strand wherever a dog has a muscle. At the shoulders, where the pull comes, it has kept its blocks, and at the hips
// the deadeyes. Its waist is nothing but spine and two slack lines, and the day shows through. In the cage of the ribs hangs a net float with a light left in it.
import { TAU, V, ball, bar, clamp, curve, frame, hash, lerp, limb, noise, ring, rope, smooth } from '../../sdf.mjs';
import { LAY, laid } from '../_parts.mjs';
import { brass, glass, hemp, iron, kelp, over, painted, steel, tar, wood } from '../../matter.mjs';
export { LAY, V, TAU, clamp, curve, frame, hash, lerp, noise, smooth, hemp, iron, kelp, over, painted, wood, brass, glass, tar };
const { abs, floor, max, min, sin, cos, sqrt } = Math;

// ───── bones
export const HIPS = 1, LOIN = 2, BACK = 3, CHEST = 4, NECK = 5, NAPE = 6, POLL = 7, HEAD = 8, JAW = 9, TONGUE = 32, HEART = 34, TAIL = 35, HACKLES = 41, SLACK = 44, LEAD = 47;
export const FORE = s => (s > 0 ? { blade: 10, arm: 11, fore: 12, hand: 13, toes: 14 } : { blade: 15, arm: 16, fore: 17, hand: 18, toes: 19 });
export const HIND = s => (s > 0 ? { thigh: 20, shank: 21, hock: 22, toes: 23 } : { thigh: 24, shank: 25, hock: 26, toes: 27 });
export const EAR = s => (s > 0 ? 28 : 30);
const B = [
  [0, 0, 0, -1], [0, 0.75, -0.36, 0], [0, 0.8, -0.215, 1], [0, 0.805, -0.045, 2], [0, 0.78, 0.13, 3], [0, 0.775, 0.3, 4], [0, 0.875, 0.42, 5], [0, 0.98, 0.51, 6], [0, 0.98, 0.51, 7], [0, 0.95, 0.558, 8],
];
for (const s of [1, -1]) B.push([s * 0.05, 0.8, 0.245, CHEST], [s * 0.098, 0.57, 0.36, B.length], [s * 0.106, 0.435, 0.238, B.length + 1], [s * 0.1, 0.165, 0.252, B.length + 2], [s * 0.104, 0.038, 0.286, B.length + 3]);
for (const s of [1, -1]) B.push([s * 0.076, 0.67, -0.38, HIPS], [s * 0.114, 0.42, -0.262, B.length], [s * 0.1, 0.205, -0.532, B.length + 1], [s * 0.106, 0.038, -0.478, B.length + 2]);
for (const s of [1, -1]) B.push([s * 0.05, 1.052, 0.532, HEAD], [s * 0.1, 1.06, 0.508, B.length]);
B.push([0, 0.945, 0.67, JAW], [0, 0.935, 0.75, TONGUE], [0, 0.61, 0.035, CHEST]);
[[0.755, -0.49], [0.765, -0.6], [0.755, -0.71], [0.73, -0.81], [0.695, -0.9], [0.655, -0.985]].forEach(([y, z], i) => B.push([0, y, z, i ? B.length - 1 : HIPS]));
B.push([0, 0.955, 0.4, NAPE], [0, 0.845, 0.22, CHEST], [0, 0.85, -0.02, BACK]);
B.push([0, 0.565, -0.2, BACK], [0, 0.74, 0.42, NECK], [0, 0.875, 0.555, POLL]);
// the line nobody is holding hangs from the ring straight down, and further than the floor: it was never measured for a dog
for (let i = 0; i < 10; i++) B.push([0.012, 0.735 - 0.12 * i, 0.458, i ? B.length - 1 : NECK]);
export const bones = B, at = b => B[b].slice(0, 3);

// ───── what it is made of
const mixIn = (t, c, k, rough) => {
  for (let i = 0; i < 3; i++) t.c[i] = lerp(t.c[i], c[i], k);
  if (rough !== undefined) t.rough = lerp(t.rough, rough, k);
};
// years at the quayside: bleached on top, tarred and wet beneath, and green where it stands in the water
export const aged = (t, x, y, z) => {
  const p = t.p, n = noise(p[0] * 8, p[1] * 8, p[2] * 8, 3), m = noise(p[0] * 34, p[1] * 34, p[2] * 34, 4), up = t.n[1];
  mixIn(t, [0.75, 0.69, 0.57], 0.55 * smooth(0.15, 0.95, up + 0.3 * n + 0.12 * m) * smooth(0.3, 0.8, p[1]), 0.92);
  mixIn(t, [0.13, 0.1, 0.07], 0.5 * smooth(0.1, 0.9, -up + 0.4 * n) * smooth(0.95, 0.5, p[1]), 0.5);
  mixIn(t, [0.115, 0.135, 0.07], 0.72 * smooth(0.34, 0.03, p[1] + 0.1 * n + 0.03 * m), 0.4);
};
// one yarn in every strand is dyed, so that nobody could steal the rope and say it was his: a rogue's yarn. Whose it was can still be read from it
const rogue = (r, strands, turn, k0) => (t, x, y, z, own) => {
  const q = own(), f = (q[0] / TAU) * strands + (k0 * q[1] * strands) / turn, i = ((floor(f) % strands) + strands) % strands, s = f - floor(f) - 0.5, w = smooth(0.13, 0.05, abs(s - 0.1 + 0.05 * sin(q[1] * 60)));
  if (i === 0 && w > 0) mixIn(t, [0.5, 0.085, 0.05], w * (0.6 + 0.3 * noise(x * 30, y * 30, z * 30, 9)));
};
export const HEMP = (r, o = {}) => {
  const strands = o.strands || 3, turn = o.lay || r * 7, p = hemp({ r, strands, lay: turn, fray: 0.5, tar: 0.1, salt: 0.25, wet: 0.2, c: [0.55, 0.455, 0.315], ...o }), dye = o.dye === false ? null : rogue(r, strands, turn, o.left ? -1 : 1);
  return over(p, { look(t, x, y, z, own) { if (dye) dye(t, x, y, z, own); aged(t, x, y, z); } });
};
// the yarns of one strand of a bigger rope run against its lay
export const STRAND = (r, o = {}) => HEMP(r, { strands: 7, lay: r * 8, left: true, dye: false, ...o });
export const TARRED = (r, o = {}) => HEMP(r, { tar: 0.9, c: [0.27, 0.2, 0.13], salt: 0.35, dye: false, ...o });
// served with tarred cord, turn against turn, as is done wherever a rope would chafe
export const SERVED = (pitch = 0.0062, o = {}) => ({
  c: [0.1, 0.082, 0.066], rough: 0.5, lay: LAY.rope, scl: 15.9, soft: 0,
  fine: (x, y, z, own) => { const [a, l] = own(), f = l / pitch + a / TAU, s = f - floor(f) - 0.5; return pitch * 0.3 * sqrt(max(0, 1 - 3.6 * s * s)) + 0.0004 * sin(a * 24 + l * 900); },
  look(t, x, y, z, own) {
    const [a, l] = own(), f = l / pitch + a / TAU, s = f - floor(f) - 0.5, h = sqrt(max(0, 1 - 3.6 * s * s)), n = noise(x * 26, y * 26, z * 26, 12), m = noise(x * 90, y * 90, z * 90, 13), worn = smooth(0.15, 0.6, n + 0.4 * m) * h;
    for (let i = 0; i < 3; i++) t.c[i] = lerp([0.11, 0.09, 0.075][i] * lerp(0.35, 1.25, h), [0.36, 0.3, 0.22][i], worn * 0.55);
    t.rough = lerp(0.42, 0.75, worn);
    aged(t, x, y, z);
  }, ...o,
});
// what is packed inside: old rope picked apart and driven in with tar
export const OAKUM = {
  c: [0.085, 0.065, 0.048], rough: 0.75, lay: LAY.rope, scl: 13, soft: 0,
  fine: (x, y, z) => 0.0026 * noise(x * 55 + 3 * noise(x * 14, y * 14, z * 14, 1), y * 22, z * 55, 2) + 0.0011 * noise(x * 170, y * 60, z * 170, 3),
  look(t, x, y, z) {
    const n = noise(x * 60, y * 20, z * 60, 5), m = noise(x * 190, y * 60, z * 190, 6);
    for (let i = 0; i < 3; i++) t.c[i] = lerp([0.055, 0.044, 0.036][i], [0.24, 0.17, 0.1][i], smooth(0.1, 0.75, 0.5 * n + 0.6 * m));
    t.rough = lerp(0.35, 0.85, smooth(-0.3, 0.5, m));
  },
};
export const IRON = iron({ rust: 0.6, wear: 0.5, pits: 0.6, seed: 23 }), HOOKS = steel({ polish: 0.5, rust: 0.5, wear: 0.8, seed: 27 }), BRASS = brass({ polish: 0.4, brown: 0.6, green: 0.45, wear: 0.6, grime: 0.6, seed: 24 });
// ash and elm, that were painted once
export const BLOCK = (seed, axis = 'y') => painted(wood({ kind: 'drift', wear: 0.7, worm: 0.25, checks: 0.8, green: 0.3, grime: 0.7, axis, seed }), { c: [0.2, 0.27, 0.29], under: [0.36, 0.11, 0.07], gone: 0.72, cracks: 0.7, grime: 0.6, seed: seed + 3 });
export const TARDIP = tar({ dust: 0.15, seed: 21 });

// ───── how it is laid
export const line = (pts, r, bone, o = {}) => rope(pts, r, { paint: HEMP(typeof r === 'number' ? r : max(...r), o.paint), k: 0.0025, bone, ...o, ...(o.paint ? { paint: HEMP(typeof r === 'number' ? r : max(...r), o.paint) } : {}) });
export const hawser = (pts, r, bone, o = {}) => laid(pts, r, { paint: STRAND((typeof r === 'number' ? r : max(...r)) * 0.56, o.paint), k: 0.0025, bone, turns: o.turns, n: o.n });
// n strands from the line A to the line B, side by side, standing `rise` out along `out` on the way: a muscle. thin: how much of its thickness each keeps at its ends
export function fan(A, B_, n, r, { out = [0, 0, 0], rise = 0, mid, bone, seed = 1, thin = 0.72, k = 0.003, paint } = {}) {
  const L = [];
  for (let i = 0; i < n; i++) {
    const u = n > 1 ? i / (n - 1) : 0.5, a = V.lerp(A[0], A[1], u), b = V.lerp(B_[0], B_[1], u), w = hash(i, seed, 1, 5), m = mid ? V.lerp(mid[0], mid[1], u) : V.lerp(a, b, 0.5), q = r * (0.88 + 0.26 * w), up = rise * (0.8 + 0.4 * hash(i, seed, 2, 5));
    L.push(rope([a, V.mad(V.lerp(a, m, 0.55), out, up * 0.75), V.mad(m, out, up), V.mad(V.lerp(m, b, 0.45), out, up * 0.75), b], [q * thin, q * 0.95, q, q * 0.95, q * thin], { paint: HEMP(q, { seed: 5 + i + seed * 7, tar: 0.05 + 0.5 * (hash(i, seed, 3, 5) > 0.75), ...paint }), k, bone, n: 14 }));
  }
  return L;
}
// a lashing: turns of cord round a limb from a to b. rx, rz: the limb's own half-widths there
export const lash = (a, b, prof, bone, o = {}) => limb(a, b, prof, { paint: SERVED(o.pitch), k: 0.0015, bone, side: o.side });
export { ball, bar, limb, ring, rope };

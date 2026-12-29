// Her neck, and the coif over her skull. The neck is an old woman's: two cords from behind the ears to the pit of the throat, the rings of the windpipe between them. The coif
// is her own mantle, drawn over the skull like a nun's wimple: thin wet skin, gathered in tucks along the shell's edge and stitched to it through drilled holes, a small pearl at
// every hole; laced shut down the nape over something long and folded. Skull, coif and neck are one closed solid, for a blade goes through all of it.
import { Group, V, ball, clamp, cut, fbm, field, lerp, limb, noise, ridge, rope, smooth } from '../../sdf.mjs';
import { make, join } from '../../mesh.mjs';
import { strips } from '../../strips.mjs';
import { mark } from '../../anatomy.mjs';
import { B, HER, LAY } from './frame.mjs';
import { EYE, ROOT, S } from './mask.mjs';
import { about, dome, rimAt } from './within.mjs';
const { abs, atan2, cos, exp, floor, hypot, max, min, sin, sqrt, PI } = Math;

export const fine = p => (p[1] > 4.1 ? 1.5 : 1.1);
// ───── the coif
const C = [0, 4.5, -0.045], R = [0.192, 0.302, 0.2];
const HOLES = 34, holeAt = i => ((i + 0.5) / HOLES) * 2 * PI;
// the edge that is sewn to the shell: a ring just behind the mask's rim
const edge = Array.from({ length: 72 }, (_, i) => about((i / 72) * 2 * PI, 0.55, -0.95));
const toEdge = (x, y, z) => { let d = 9, k = 0; for (let i = 0; i < 72; i++) { const e = edge[i], q = (x - e[0]) ** 2 + (y - e[1]) ** 2 + (z - e[2]) ** 2; if (q < d) { d = q; k = i; } } return [sqrt(d), (k / 72) * 2 * PI]; };
// tucks that run back from every stitch and die out over the skull, long folds between the crown and the nape, the seam over the top
const tucks = (x, y, z) => {
  if (y < 4.12) return 0;
  const [d, f] = toEdge(x, y, z), f2 = atan2(x, (y - 4.42) * 0.72), w = 0.35 * noise(x * 14, y * 14, z * 14, 5), a = exp(-d / 0.05) * smooth(0.003, 0.025, d), far = exp(-d / 0.13) * smooth(0.02, 0.07, d);
  // every stitch pulls a tuck, every third pulls a fold that goes on over the skull
  let h = 0.0052 * a * cos(f2 * HOLES + w * 2) + 0.0075 * far * (0.5 + 0.5 * cos((f2 * HOLES) / 3 + w * 3 + 0.8)) ** 2.2 - 0.0025 * exp(-((d / 0.012) ** 2));
  h += 0.0034 * smooth(0.05, 0.12, d) * (0.5 + 0.5 * sin(y * 44 - z * 30 + 14 * abs(x) + 2.4 * noise(x * 6, y * 6, z * 6, 6))) ** 2 * smooth(0.02, 0.09, abs(x)); // slack that hangs between crown and nape
  h += 0.0042 * exp(-((x / 0.0045) ** 2)) * smooth(0.02, 0.05, d) * smooth(4.45, 4.6, y); // the seam
  return h;
};
const VEIL = { c: [0.36, 0.32, 0.36], rough: 0.32, soft: 0.6, lay: LAY.skin, scl: 9, amp: 0.018, bump: tucks, fine: (x, y, z) => 0.0005 * noise(x * 90, y * 90, z * 90, 7), look(t) {
  const [x, y, z] = t.p, [d] = toEdge(x, y, z), n = fbm(x * 7, y * 7, z * 7, 4, 91), v = smooth(0.8, 0.96, ridge(x * 6.5 + n * 0.4, y * 6.5, z * 6.5, 3, 92) * 1.18);
  t.c = V.lerp([0.54, 0.475, 0.51], [0.33, 0.27, 0.35], clamp(0.45 + n * 1.3));
  t.c = V.lerp(t.c, [0.68, 0.6, 0.62], 0.85 * smooth(0.05, 0.0, d)); // pale at the edge, where it is stretched
  t.c = V.lerp(t.c, [0.62, 0.54, 0.58], 0.5 * smooth(0.1, 0.6, t.form + 0.2 * n));
  t.c = V.lerp(t.c, [0.16, 0.1, 0.17], 0.85 * smooth(0.03, 0.5, -t.form) + 0.4 * smooth(0.1, 0.6, -t.edge));
  t.c = V.lerp(t.c, [0.2, 0.13, 0.27], v * 0.65);
  t.rough = lerp(0.28 + 0.25 * clamp(0.4 + n), 0.85, smooth(0.0, 0.4, -t.form));
  // thread of the seam
  const s = abs(x); if (y > 4.45 && s < 0.016) { const k = smooth(0.35, 0.5, abs(((y * 1.0 + z * 0.8) * 70 % 1 + 1) % 1 - 0.5) * 2) * smooth(0.012, 0.009, s); t.c = V.lerp(t.c, [0.72, 0.66, 0.52], k * 0.8 * smooth(0.02, 0.05, d)); t.rough = lerp(t.rough, 0.8, k * 0.8); }
} };
// the lacing down the nape: a slit, eyelets, crossed cord, and what is folded away beneath it
const nape = [];
for (let i = 0; i < 9; i++) { const y = 4.6 - i * 0.048, zz = -0.27; for (const s of [1, -1]) nape.push({ p: [[s * 0.03, y, zz], [-s * 0.03, y - 0.048, zz]], n: [0, 0.1, -1], w: 0.0052, h: 0.0032, c: [1.9, 1.95, 1.55], deep: 0.12 }, { p: [[s * 0.031, y, zz], [s * 0.031, y - 0.0005, zz]], n: [0, 0.1, -1], w: 0.0085, h: -0.002, c: [0.35, 0.3, 0.35], deep: 0.12 }); }
nape.unshift({ p: [[0, 4.62, -0.26], [0.002, 4.4, -0.275], [0, 4.17, -0.25]], n: [0, 0.1, -1], w: 0.016, h: -0.004, c: [0.3, 0.26, 0.3], deep: 0.12 });
// the band that goes round under the chin, in soft crescent turns, each hanging lower in front, over the upper half of the neck
const BAND = { ...VEIL, bump: undefined, amp: 0, look(t) { VEIL.look(t); const [x, y, z] = t.p, a = atan2(x, z + 0.02), n = noise(a * 3, y * 30, 1, 98); t.c = V.lerp(t.c, V.lerp([0.68, 0.61, 0.62], [0.5, 0.42, 0.47], clamp(0.4 + n)), 0.7); t.c = V.lerp(t.c, [0.2, 0.13, 0.19], 0.85 * smooth(0.05, 0.6, -t.form)); t.rough = lerp(0.36 + 0.2 * n, 0.9, smooth(0.0, 0.35, -t.form)); }, fine: (x, y, z) => 0.0009 * sin(y * 420 + 5 * noise(x * 20, y * 20, z * 20, 97)) };
const TURNS = [[4.15, 0.012, 0.128, 0.019, 0.0], [4.115, 0.03, 0.123, 0.0175, 0.35], [4.082, 0.026, 0.113, 0.0165, -0.4], [4.048, 0.036, 0.107, 0.0155, 0.5], [4.02, 0.03, 0.098, 0.0125, -0.2]];
const cowl = () => TURNS.map(([y, sag, r, w, lean], k) => { const P = Array.from({ length: 25 }, (_, i) => { const a = (i / 24) * 2 * PI, c = cos(a), q = 1 + 0.03 * noise(sin(a) * 2, c * 2, k, 96); return [sin(a) * r * 0.93 * q, y - sag * (c > 0 ? c ** 1.5 : c * 0.35) + 0.012 * lean * sin(a) + 0.004 * noise(sin(a) * 3, c * 3, k, 99), -0.014 + c * r * q]; }); return rope(P, i => w * (0.85 + 0.2 * noise(i * 9, k, 1, 100)), { n: 48, paint: BAND, bone: k > 3 ? 4 : 5, k: 0.005 }); });

// ───── the neck
const throat = [];
for (let i = 0; i < 6; i++) throat.push({ p: [[-0.024, 3.74 + i * 0.034, 0.05], [0, 3.737 + i * 0.034, 0.055], [0.024, 3.74 + i * 0.034, 0.05]], n: [0, 0, 1], w: 0.009, h: 0.0028, deep: 0.1 });
for (const [y, k] of [[3.985, 1], [3.93, 0.8], [3.86, 1], [3.8, 0.7]]) throat.push({ p: [-1, -0.6, -0.2, 0.2, 0.6, 1].map(u => [u * 0.085, y + 0.012 * u * u + 0.003 * sin(u * 7 + y * 40), 0.05 * sqrt(1 - 0.6 * u * u)]), n: [0, 0, 1], w: 0.0034, h: -0.0022 * k, c: [0.7, 0.56, 0.62], deep: 0.09 });
const SKIN = mark(HER(3, { wrinkles: 1 }), throat), up = [[3, 0], [4, 0.42], [5, 1]];
const spine = [[0, 3.52, -0.01], [0, 3.72, -0.026], [0, 3.92, -0.03], [0, 4.1, -0.02], [0, 4.28, -0.02]];
function solid() {
  const at = t => { const i = min(floor(t * 4), 3); return V.lerp(spine[i], spine[i + 1], t * 4 - i); }, L = [];
  for (let i = 0; i < 4; i++) { const r = [[0.1, 0.105], [0.07, 0.078], [0.058, 0.066], [0.07, 0.08], [0.09, 0.1]], w = [[[3, -0.2], [4, 1.6]], [[3, -0.8], [4, 0.75], [5, 3.2]], [[3, -2.6], [4, 0.2], [5, 1.4]], [[4, -1.2], [5, 0.35]]][i]; L.push(limb(spine[i], spine[i + 1], [[0, ...r[i]], [1, ...r[i + 1]]], { paint: SKIN, bone: w, k: 0.03 })); }
  const bone = [[3, 0.0], [4, 0.5], [5, 1.0]];
  for (const s of [1, -1]) {
    // from behind the ear to the pit of the throat, and the slack skin that hangs between it and the windpipe
    L.push(rope([[s * 0.076, 4.24, -0.03], [s * 0.064, 4.08, 0.03], [s * 0.047, 3.9, 0.04], [s * 0.028, 3.72, 0.064], [s * 0.024, 3.6, 0.085]], [0.015, 0.0155, 0.0135, 0.012, 0.013], { n: 14, paint: SKIN, bone: bone.slice().reverse().map(([b, t]) => [b, 1 - t]), k: 0.022 }));
    L.push(rope([[s * 0.022, 4.12, 0.052], [s * 0.014, 3.95, 0.045], [s * 0.014, 3.8, 0.05]], [0.007, 0.0065, 0.006], { n: 8, paint: SKIN, bone: bone.slice().reverse().map(([b, t]) => [b, 1 - t]), k: 0.012 }));
    L.push(rope([[s * 0.03, 4.2, -0.1], [s * 0.034, 3.9, -0.098], [s * 0.05, 3.62, -0.09]], 0.017, { n: 8, paint: SKIN, bone: bone.slice().reverse().map(([b, t]) => [b, 1 - t]), k: 0.022 }));
  }
  L.push(rope([[0, 4.08, 0.05], [0, 3.9, 0.036], [0, 3.72, 0.043], [0, 3.6, 0.055]], [0.021, 0.0185, 0.018, 0.019], { n: 10, paint: SKIN, bone: bone.slice().reverse().map(([b, t]) => [b, 1 - t]), k: 0.012 }));
  // and what age has taken away: the hollows between the cords and the windpipe, and behind the cords
  for (const s of [1, -1]) {
    L.push(cut(rope([[s * 0.034, 4.1, 0.066], [s * 0.0285, 3.93, 0.06], [s * 0.02, 3.79, 0.075], [s * 0.012, 3.7, 0.09]], [0.013, 0.0135, 0.012, 0.006], { n: 10 }), { k: 0.012 }));
    L.push(cut(rope([[s * 0.085, 4.08, -0.022], [s * 0.078, 3.92, -0.012], [s * 0.074, 3.76, 0.02]], [0.012, 0.017, 0.012], { n: 8 }), { k: 0.02 }));
  }
  // the wimple's band, and the skull under the coif
  L.push(limb([0, 4.0, -0.014], [0, 4.19, -0.01], [[0, 0.085, 0.09], [0.5, 0.1, 0.107], [1, 0.12, 0.128]], { paint: BAND, bone: [[4, -0.4], [5, 0.7]], k: 0.004 }), ...cowl());
  L.push(ball(C, R, { paint: mark(VEIL, nape), bone: 5, k: 0.03, mk: 0.004 }));
  L.push(ball([0, 4.375, -0.185], [0.112, 0.15, 0.1], { paint: mark(VEIL, nape), bone: 5, k: 0.05, mk: 0.004 })); // what is folded away in it
  L.push(ball([0, 4.3, -0.04], [0.15, 0.17, 0.165], { paint: mark(VEIL, nape), bone: 5, k: 0.05, mk: 0.004 }));
  // forward to the shell: the lip of skin that is sewn there
  L.push(rope([...edge.filter((_, i) => i % 3 === 0), edge[0]], 0.0105, { n: 72, paint: VEIL, bone: 5, k: 0.02, mk: 0.004 }));
  // hollow in front, where the face within lies
  L.push(cut(field([0, 4.42, 0.2, 0.32], (x, y, z) => { const Y = (y - EYE) / S + 1.5, f = atan2(x / S, Y); return max((hypot(x / S, Y) - rimAt(f) + 1.15) * S * 0.9, 0.032 - z); }, { paint: VEIL }), { k: 0.004, bone: 5 }));
  return L;
}
// a pearl at every hole, and the cord that goes from one to the next
function pearls() {
  const L = [];
  for (let i = 0; i < HOLES; i++) { const f = holeAt(i), p = about(f, 0.28, -0.72), n = V.norm([sin(f) * 0.9, cos(f) * 0.9, 0.55]), r = 0.0058 + 0.0016 * noise(i * 2.3, 1, 1, 93); if (noise(i * 5.7, 2, 1, 94) < -0.62) continue; L.push(dome(V.mad(p, n, 0.004), n, r, { c: [0.84, 0.81, 0.76], rough: 0.16, glow: 0, soft: 0.3, lay: LAY.nacre, scl: 9 }, { sides: 5, high: 1.1, far: false })); }
  return L;
}
// a few strands have got out at the temples, and float
const hair = [[1, 4.62, 0], [1, 4.6, 1], [1, 4.57, 2], [-1, 4.63, 4], [-1, 4.59, 5], [-1, 4.55, 6], [1, 4.29, 8], [-1, 4.27, 9]].map(([s, y, i]) => {
  const p = [s * (y > 4.4 ? 0.172 : 0.14), y, 0.03 + 0.008 * (i % 3)], l = 0.24 + 0.14 * noise(i * 3.1, 1, 1, 95), q = noise(i * 1.7, 4, 1, 96), P = t => V.add(p, [s * (0.014 + 0.09 * t * (1.6 - 0.6 * t) + 0.016 * sin(t * 3.2 + i * 1.3)), -l * t * (0.85 + 0.2 * q) + 0.07 * t * t, -0.05 * t - 0.05 * t * t + 0.03 * sin(t * 2.8 + i * 2)]);
  return { nu: 1, nv: 6, at: (u, t) => { const a = P(t), d = V.norm(V.sub(P(t + 0.02), a)), w = V.norm(V.cross(d, [s * 0.7, 0.2, 0.7])); return V.mad(a, w, (u - 0.5) * 0.0042 * (1 - 0.6 * t)); }, flat: (u, t) => [u * 0.006, t * l], under: 2, thick: 0.0005, seed: i, bones: (a, u, t) => [[5, 1]], paint: { c: [0.62, 0.6, 0.56], rough: 0.5, lay: LAY.kelp, scl: 6, fine: x => 0.0003 * sin(x * 5000) }, last(t, u, v) { t.c = V.lerp([0.6, 0.59, 0.58], [0.88, 0.88, 0.87], v); }, sparse: [[0, 1], [0, 3, 6]] };
});
export default () => join(
  make(new Group(solid(), { k: 0.01 }), { h: 0.0042, tris: 1000, tris2: 200, edge: 0.09, hue: 0, melt: 0.05, name: 'neck and coif' }), ...pearls(), strips(hair, { shade: false }));
export const bones = B;
export const poses = { nod: { 4: [12, 0, 0], 5: [15, 0, 0] }, turn: { 4: [0, 28, 0], 5: [0, 32, 0] } };

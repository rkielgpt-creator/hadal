// The Gleaner: what its parts have in common. Every household in the parish had knotted a fathom of this net. On the night the sea went up they took hold of it, and
// nobody let go. It hangs from a crown of corks and walks on six ropes, and each rope ends in the arms of those who were on it: three on the two in front, which are its
// hands, and one on each of the others. In the middle hangs the catch, asleep, with a light among them. What still floats pulls upward, where the sea is now.
import { TAU, V, ball, bar, clamp, curve, frame, hash, lathe, lerp, limb, noise, ring, rope, smooth } from '../../sdf.mjs';
import { LAY } from '../_parts.mjs';
import { mixIn, ropework } from '../_rope.mjs';
import { clasp } from '../_grasp.mjs';
export { LAY, TAU, V, ball, bar, clamp, curve, frame, hash, lathe, lerp, limb, mixIn, noise, ring, rope, smooth };
const { sin, cos, abs, max, min, floor, PI, atan2 } = Math;

// ───── bones. Six ropes: 0, 2 and 4 are its left ones, from the front, 1, 3 and 5 its right ones
export const ANG = [0.62, -0.62, 1.62, -1.62, 2.55, -2.55];
export const CROWN = 1, CATCH = 2, BELLY = 3, FACES = [4, 5, 6], HAIR = [7, 10], LIMP = [13, 16], ROPES = [19, 39, 59, 67, 75, 83], WEB = 91, FLOATS = 106, ENDS = 120, GRIPS = 128;
export const JOINTS = 5; // hip, bow, knee, shin, cuff. Then, in front, three arms of five bones: forearm, hand, knuckles, finger ends, thumb; behind: hand, knuckles, thumb
export const out = a => [sin(a), 0, cos(a)], side = a => [cos(a), 0, -sin(a)], at = (a, r, y) => [sin(a) * r, y, cos(a) * r];
// where a rope runs while it stands: hip, bow, knee, shin, cuff
export const RUN = i => (i < 2 ? [[0.27, 2.28], [0.65, 2.02], [1.0, 1.5], [1.13, 0.93], [1.12, 0.4]] : [[0.27, 2.28], [0.67, 1.98], [1.02, 1.45], [1.14, 0.95], [1.12, 0.47]]).map(([r, y]) => at(ANG[i], r, y));
// the three arms of a front rope: how far round the cuff each stands from straight out, and its length
export const ARMS = [0, 2.15, -2.15], FORE = 0.33, HAND = 0.24, WRIST = 0.1, HINDFORE = 0.365, HINDHAND = 0.26;
const spoke = (i, j) => { const o = out(ANG[i]), s = side(ANG[i]), f = ARMS[j]; return V.add(V.mul(o, cos(f)), V.mul(s, sin(f))); };
// elbow, wrist and the way the fingers point, of arm j on rope i
export const ARM = (i, j = 0) => {
  const c = RUN(i)[4];
  if (i > 1) { const o = out(ANG[i]), y = c[1] - WRIST - 0.01, r = Math.sqrt(HINDFORE ** 2 - y ** 2); return { elbow: c, wrist: V.add(V.mad(c, o, r), [0, -y, 0]), way: o }; }
  const p = spoke(i, j), e = V.mad(c, p, 0.05), y = c[1] - WRIST;
  return { elbow: e, wrist: V.add(V.mad(e, p, Math.sqrt(FORE ** 2 - y ** 2)), [0, -y, 0]), way: p };
};
const B = [[0, 0, 0, -1], [0, 2.34, 0, 0], [0, 2.0, 0.02, 1], [0, 1.48, 0.03, 2]];
B.push([0.03, 1.555, 0.19, CATCH], [-0.17, 1.47, -0.08, CATCH], [0.15, 1.33, -0.14, BELLY]);
B.push([0.165, 1.7, 0.27, 4], [0.18, 1.5, 0.315, 7], [0.18, 1.29, 0.315, 8]);
B.push([0.2, 1.1, -0.215, 6], [0.2, 0.91, -0.22, 10], [0.2, 0.72, -0.22, 11]);
B.push([0.24, 1.5, 0.16, BELLY], [0.32, 1.235, 0.235, 13], [0.3, 0.985, 0.27, 14]);
B.push([-0.25, 1.32, -0.15, BELLY], [-0.335, 1.06, -0.2, 16], [-0.315, 0.81, -0.2, 17]);
for (let i = 0; i < 6; i++) {
  const n = B.length;
  RUN(i).forEach((p, k) => B.push([...p, k ? n + k - 1 : CROWN]));
  for (let j = 0; j < (i < 2 ? 3 : 1); j++) {
    const { elbow, wrist, way } = ARM(i, j), b = B.length, hs = i < 2 ? HAND : HINDHAND, reach = (a, y) => [wrist[0] + way[0] * a * hs, y, wrist[2] + way[2] * a * hs];
    if (i < 2) B.push([...elbow, n + 4]);
    const h = B.length;
    B.push([...wrist, h - 1]);
    // the row of knuckles, the row of joints after it, and the root of the thumb
    B.push([...reach(0.42, 0.075), h]);
    if (i < 2) B.push([...reach(0.62, 0.088), h + 1]);
    B.push([...reach(0.12, 0.09), h]);
    void b;
  }
}
// what hangs between two ropes: three joints each. The way in front stands open
export const GAPS = [[0, 2], [2, 4], [4, 5], [5, 3], [3, 1]];
export const GAP = g => { const [i, j] = GAPS[g], a = ANG[i], b = ANG[j]; return g === 2 ? PI : (a + b) / 2; };
GAPS.forEach((_, g) => [[0.5, 1.99], [0.8, 1.56], [0.86, 1.13]].forEach(([r, y], k) => B.push([...at(GAP(g), r, y), k ? B.length - 1 : CROWN])));
// what floats above it: where each hangs in the air over the crown, how big it is, and what it is
export const TOP = [0, 2.53, 0];
export const BUOYS = [
  { p: [0.06, 3.3, -0.05], r: 0.098, kind: 'glass', c: 0 }, { p: [0.31, 3.04, 0.13], r: 0.072, kind: 'glass', c: 1 }, { p: [-0.27, 3.13, 0.1], r: 0.066, kind: 'buoy', c: 0 }, { p: [-0.13, 2.97, -0.29], r: 0.082, kind: 'glass', c: 2 },
  { p: [0.23, 2.9, -0.24], r: 0.05, kind: 'cork', c: 0 }, { p: [-0.36, 2.86, -0.08], r: 0.058, kind: 'glass', c: 1 }, { p: [0.05, 2.88, 0.31], r: 0.046, kind: 'cork', c: 1 },
];
BUOYS.forEach(({ p }) => { const m = V.lerp(TOP, p, 0.5); B.push([...m, CROWN], [...p, B.length]); });
// what trails from the hem: lead, a bell, a key on a spoon, a shoe
export const TRAILS = [[0.97, 0.86, 1.4], [-1.28, 0.9, 1.36], [2.35, 0.9, 1.34], [-2.75, 0.88, 1.38]];
TRAILS.forEach(([a, r, y]) => B.push([...at(a, r, y), CROWN], [...at(a, r + 0.01, y - 0.22), B.length]));
// hands that have hold of it: which rope, how far along it (0 the crown, 4 the cuff), and from which side. The last two hold the crown itself, where a cork is gone
export const HOLDS = [[0, 0.95, 2.4], [0, 2.75, 0.9], [1, 1.35, -2.0], [1, 3.2, 2.6], [2, 0.95, 2.2], [3, 2.75, -0.6], [4, 1.3, 2.9], [5, 2.85, -2.3], [6, 2.034, 0], [6, 4.934, 0]];
export const THICK = [0.056, 0.056, 0.047, 0.047, 0.049, 0.049], thick = (i, k) => THICK[i] * lerp(1.06, 0.92, k / 4);
// a point of rope i: k from 0 (hip) to 4 (cuff), and which way it runs there
const PATHS = ANG.map((_, i) => curve(RUN(i), 80));
export const along = (i, k) => { const u = clamp(k / 4) * 80, n = min(79, floor(u)); return { p: V.lerp(PATHS[i][n], PATHS[i][n + 1], u - n), d: V.norm(V.sub(PATHS[i][n + 1], PATHS[i][n])) }; };
// which bones have a point of rope i at k
export const has = (i, k) => { const n = clamp(k, 0, 4), j = min(3, floor(n)), u = n - j; return [[ROPES[i] + j, 1 - u], [ROPES[i] + j + 1, u]].filter(q => q[1] > 0.001); };
export const WHOLE = i => [0, 1, 2, 3, 4].map(k => [ROPES[i] + k, k / 4]);
// how hand n has hold of it, and which bone it is on. Its fingers have one of their own, on the row of knuckles, and let go of it at the end
export const HOLD = n => {
  const [i, k, turn] = HOLDS[n], size = 0.182 + 0.016 * hash(n, 1, 3, 9), s = n % 2 ? 1 : -1;
  if (i === 6) return { ...clasp({ at: at(k, 0.268, 2.262), along: [cos(k), 0, -sin(k)], from: V.add(out(k), [0, -0.55, 0]), r: 0.034, size, side: s }), bone: CROWN };
  const { p, d } = along(i, k), F = frame(d, out(ANG[i]));
  return { ...clasp({ at: p, along: d, from: V.add(V.mul(F[0], cos(turn)), V.mul(F[2], sin(turn))), r: thick(i, k) * 1.04, size, side: s }), bone: ROPES[i] + min(4, Math.round(k)) };
};
HOLDS.forEach((_, n) => { const h = HOLD(n); B.push([...h.knuckles, h.bone]); });
export const bones = B, joint = b => B[b].slice(0, 3);

// ───── what it is made of
// a year in the sea and the rest under it: bleached where the light falls, tarred and wet beneath, slimed green where it walks
export const aged = (t, x, y, z) => {
  const p = t.p, n = noise(p[0] * 6, p[1] * 6, p[2] * 6, 3), m = noise(p[0] * 30, p[1] * 30, p[2] * 30, 4), up = t.n[1];
  mixIn(t, [0.74, 0.69, 0.58], 0.5 * smooth(0.1, 0.95, up + 0.35 * n + 0.12 * m) * smooth(0.5, 1.9, p[1]), 0.92);
  mixIn(t, [0.12, 0.095, 0.07], 0.55 * smooth(0.05, 0.9, -up + 0.45 * n), 0.5);
  mixIn(t, [0.1, 0.13, 0.065], 0.75 * smooth(0.95, 0.1, p[1] + 0.35 * n + 0.08 * m), 0.38);
};
export const { HEMP, STRAND, TARRED, SERVED, line, hawser, fan, lash } = ropework(aged);
export { abs, atan2, cos, floor, max, min, PI, sin };

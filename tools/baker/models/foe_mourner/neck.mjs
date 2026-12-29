// What stands where a head was. Three turns of ship's rope lie about the stump, one in the other, a collar without a gap, its grooves full of pitch. In front the throat comes out of it,
// a hand's breadth, raw: the windpipe, the cut end of the spine beside it, a cord on either side. They go up into the foot of the jar as into a socket and are sewn to the wood.
// The foot is turned and blacked like that of a parlour clock, with a brass bead that somebody has kept polished, three brass dogs that hold it down, and black-red wax where the glass
// is seated. At both sides hangs a ribbon of black crape, as on a hearse. Seen from below, always: the under side of the foot is what is turned finest.
import { Group, PI, TAU, V, ball, box, clamp, cut, drum, fbm, field, hash, lerp, noise, ring, rope, smooth } from './_s.mjs';
import { join, make } from '../../mesh.mjs';
import { brass, hemp, ivory, over, tar, wood } from '../../matter.mjs';
import { RIBBONS, hard, sheets } from './frame.mjs';
import { strands } from '../../drape.mjs';
const { min, max, abs, sin, cos, hypot, sqrt, atan2 } = Math;

const JAR = 3.758;
// the outline of the foot, from its middle underneath outward and up to the bead: [radius, height]
const LINE = [[0, 3.694], [0.104, 3.694], [0.112, 3.7], [0.128, 3.7015], [0.133, 3.6975], [0.142, 3.6965], [0.149, 3.7015], [0.157, 3.7085], [0.172, 3.7125], [0.186, 3.7135], [0.191, 3.7095], [0.2, 3.7075], [0.21, 3.7105], [0.2125, 3.7175], [0.2135, 3.7225], [0.2205, 3.7255], [0.2245, 3.732], [0.2245, 3.738], [0.2205, 3.7445], [0.2165, 3.747], [0.2, 3.7475], [0.194, 3.757], [0, 3.757]];
const outline = (r, y) => { let d = 9, inside = false; for (let i = 0, k = LINE.length - 1; i < LINE.length; k = i++) { const [ax, ay] = LINE[k], [bx, by] = LINE[i], u = bx - ax, v = by - ay, t = clamp(((r - ax) * u + (y - ay) * v) / (u * u + v * v)); d = min(d, hypot(r - ax - u * t, y - ay - v * t)); if (ay > y !== by > y && r < (u * (y - ay)) / v + ax) inside = !inside; } return inside ? -d : d; };
// black polish over pearwood, gone at the edges; the lathe's rings can still be felt
const EBONY = over(wood({ kind: 'black', worm: 0.08, checks: 0.15, wear: 0.25, seed: 71 }), {
  fine: (x, y, z) => 0.0004 * sin(hypot(x, z) * 1900) + 0.0006 * noise(x * 60, y * 60, z * 60, 3),
  look(t) {
    const [x, y, z] = t.p, a = atan2(x, z), n = fbm(x * 9, y * 9, z * 9, 3, 4), r = hypot(x, z);
    t.c = V.lerp(t.c, [0.3, 0.215, 0.15], 0.6 * smooth(0.35, 0.85, t.edge * 1.2 + 0.5 * n));
    t.c = V.mul(t.c, 1 - 0.4 * smooth(0.004, 0, abs(((r * 60) % 1) - 0.5) * 0.02));
    // where the pitch ran out over it, and dried salt in the hollows
    t.c = V.lerp(t.c, [0.36, 0.355, 0.33], 0.3 * smooth(0.25, 0.6, n + 0.25 * sin(a * 3)) * clamp(-t.form + 0.3));
  },
});
export function foot() {
  const S = [field([0, 3.725, 0, 0.24], (x, y, z) => outline(hypot(x, z), y), hard(EBONY, 5))], BR = brass({ polish: 0.6, green: 0.3, brown: 0.6, dents: 0.5, wear: 0.7, seed: 72 }), CLEAN = brass({ polish: 1, green: 0, brown: 0.06, dents: 0.15, wear: 1, seed: 73 });
  // the one place where somebody has polished
  S.push(ring([0, 3.7485, 0], 0.2192, 0.0088, hard(over(CLEAN, { look(t) { t.c = V.lerp(t.c, [0.93, 0.77, 0.47], 0.7); t.rough = min(t.rough, 0.2); } }), 5)));
  // three dogs: a strap up the side of the foot, a claw over the bead, a slotted screw through it
  [0.42, 0.42 + TAU / 3, 0.42 + (2 * TAU) / 3].forEach((a, i) => { const n = [sin(a), 0, cos(a)], F = [[cos(a), 0, -sin(a)], [0, 1, 0], n], at = (r, y) => [n[0] * r, y, n[2] * r]; S.push(box(at(0.2275, 3.737), [0.0135, 0.022, 0.0035], 0.003, { F, ...hard(BR, 5) }), box(at(0.2185, 3.7595), [0.0115, 0.0042, 0.0125], 0.003, { F, ...hard(BR, 5) }), ball(at(0.2315, 3.7335), [0.0072, 0.0072, 0.0045], { F, ...hard(BR, 5) }), box(at(0.2362, 3.7335), [0.0062, 0.0011, 0.0022], 0.0004, { F: [V.norm([F[0][0], 0.4 + 0.3 * i, F[0][2]]), V.norm(V.cross(n, [F[0][0], 0.4 + 0.3 * i, F[0][2]])), n], paint: { c: [0.1, 0.08, 0.05], rough: 0.8, lay: 4, scl: 6 }, op: 'cut', bone: 5 })); });
  return make(new Group(S, { k: 0.0008 }), { h: 0.0042, tris: 350, tris2: 72, hue: 0, melt: 0, name: 'foot of the jar' });
}
// sealing wax, poured round the glass where it stands in the bead, and let run over it here and there: old, nearly black, its skin gone dull. Between the runs it has flaked off
function sealing() {
  const WAX = { c: [0.21, 0.048, 0.042], rough: 0.62, soft: 0.05, lay: 18, scl: 6, fine: (x, y, z) => 0.0009 * noise(x * 70, y * 30, z * 70, 6), look(t, x, y, z) { const n = fbm(x * 30, y * 20, z * 30, 3, 7); t.c = V.lerp(V.mul(t.c, 0.8 + 0.5 * n), [0.27, 0.085, 0.07], 0.3 * smooth(0.0, 0.6, n)); t.c = V.mul(t.c, 1 - 0.5 * clamp(-t.form)); t.rough = 0.6 + 0.2 * n; } };
  const RUN = Array.from({ length: 8 }, (_, i) => { const h = k => hash(i, k, 5, 41); return { a: ((i + 0.8 * h(1)) / 8) * TAU, L: 0.013 + 0.034 * h(2) ** 1.6, w: 0.0078 + 0.0045 * h(3) }; });
  const there = a => smooth(-0.25, 0.0, noise(sin(a) * 2.2, cos(a) * 2.2, 3, 12) + 0.35 * noise(sin(a) * 9, cos(a) * 9, 3, 13) + 0.12);
  return make(new Group([field([0, 3.745, 0, 0.255], (x, y, z) => {
    const r = hypot(x, z), a = atan2(x, z), k = there(a);
    let d = hypot((r - 0.2015) * 0.8, y - 3.7605) - 0.0098 * k + 0.004 * (1 - k);
    for (const q of RUN) { let e = abs(((a - q.a + PI) % TAU + TAU) % TAU - PI) * 0.22; if (e > 0.03) continue; const out = y > 3.7485 ? 0.2192 + sqrt(max(0, 0.0096 ** 2 - (y - 3.7485) ** 2)) - 0.0005 : y > 3.73 ? 0.2272 : 0.2252 - max(0, 3.727 - y) * 0.35, t = clamp((3.756 - y) / (q.L + 0.006)); const w = q.w * (1 - 0.42 * t + 0.62 * smooth(0.6, 1, t)); d = min(d, max(hypot(e, (r - out) * 1.25) - w, 3.756 - q.L - 0.006 - y - w * 0.6, y - 3.762)); }
    return d * 0.8;
  }, hard(WAX, 5))], { k: 0.003 }), { h: 0.0042, tris: 270, tris2: 40, hue: 0, melt: 0, name: 'sealing wax' });
}
// ───── the collar. How far each turn of it lies out, and how high: in front they are pressed down and drawn in under the throat
const RO = 0.0182, front = a => smooth(0.72, 0.3, abs(a)), turnAt = q => { const a = ((q % TAU) + TAU + PI) % TAU - PI, i = q / TAU, f = front(a); return [sin(a) * (0.0985 + 0.002 * sin(a * 2 + i * 2) - 0.016 * f), 3.603 + 0.0345 * i - 0.004 * f + 0.0015 * sin(a * 3 + i * 4), cos(a) * (0.0985 + 0.002 * sin(a * 2 + i * 2) - 0.016 * f) - 0.004]; };
function collar() {
  const HEMP = s => over(hemp({ r: RO, strands: 3, fray: 0.45, tar: 0.5, wet: 0.35, salt: 0.35, seed: 74 + s, c: [0.44, 0.345, 0.225] }), { look(t, x, y, z) { const low = clamp(-t.form * 0.9 - t.edge * 0.9), n = fbm(x * 30, y * 30, z * 30, 3, 6); t.c = V.lerp(t.c, [0.045, 0.038, 0.036], clamp(1.35 * low + 0.55 * smooth(0.1, 0.45, n))); t.rough = lerp(t.rough, 0.35, clamp(low)); } });
  const S = [], P = Array.from({ length: 76 }, (_, i) => turnAt(2.25 - 0.35 + (i / 75) * (TAU * 2.93)));
  S.push(rope(P, RO, { n: 100, paint: HEMP(0), k: 0.0008, bone: 4 }));
  // its bitter end is spliced back and whipped, and hangs over the turns behind the left shoulder
  const m = P[75], o = V.norm([m[0], 0, m[2]]), at = (r, y, s) => V.add(V.mad([0, y, 0], o, r), V.mul([o[2], 0, -o[0]], s)), end = [m, at(0.112, 3.677, 0.028), at(0.131, 3.657, 0.045), at(0.137, 3.618, 0.05), at(0.139, 3.585, 0.049)];
  S.push(rope(end, [RO, RO, RO * 0.97, RO * 0.9, RO * 1.04], { n: 14, paint: HEMP(1), k: 0.0008, bone: 4 }));
  const TWINE = hemp({ r: 0.0024, strands: 2, tar: 0.2, c: [0.62, 0.54, 0.4], seed: 79 });
  S.push(drum(at(0.1375, 3.612, 0.05), RO * 1.05, 0.0115, 0.003, { to: V.norm(V.sub(end[4], end[3])), paint: { ...TWINE, fine: (x, y, z) => 0.0011 * cos(y * TAU / 0.0036), look(t, x, y) { t.c = V.mul([0.58, 0.5, 0.37], 0.7 + 0.35 * cos(y * TAU / 0.0036)); } }, k: 0.0008, bone: 4, stiff: true }));
  // what holds it together and lets nobody look through: a plug of pitch, that has welled up between the turns
  const PITCH = over(tar({ dust: 0.25, seed: 75, c: [0.07, 0.062, 0.06] }), { look(t) { t.c = V.lerp(t.c, [0.19, 0.165, 0.14], 0.4 * clamp(t.form)); t.rough = lerp(t.rough, 0.6, 0.7); } });
  S.push(drum([0, 3.638, -0.004], 0.1005, 0.066, 0.004, { paint: PITCH, k: 0.0025, bone: 4, bump: (x, y, z) => 0.0035 * noise(x * 30, y * 30, z * 30, 5), amp: 0.004 }));
  const DRIP = Array.from({ length: 10 }, (_, i) => ({ a: ((i + 0.7 * hash(i, 1, 6, 42)) / 10) * TAU, L: 0.012 + 0.045 * hash(i, 2, 6, 42) ** 1.6, w: 0.006 + 0.007 * hash(i, 3, 6, 42) })).filter(q => abs(((q.a + PI) % TAU) - PI) > 0.62);
  // and what of it hangs on the foot of the jar: when he lifts the jar off himself, it goes with it, and the stump is seen
  const PIT = [field([0, 3.68, 0, 0.17], (x, y, z) => {
    const r = hypot(x, z), a = atan2(x, z), f = front(a);
    let d = hypot((r - 0.1035 + 0.02 * f) * 0.62, y - 3.6965 - 0.002 * sin(a * 3)) - 0.0095 - 0.002 * noise(sin(a) * 4, cos(a) * 4, 2, 5) + 0.004 * f;
    for (const q of DRIP) { const e = abs(((a - q.a + PI) % TAU + TAU) % TAU - PI) * 0.12; if (e > 0.03) continue; const t = clamp((3.694 - y) / q.L); d = min(d, max(hypot(e, (r - 0.1175 + 0.003 * t) * 1.25) - q.w * (1 - 0.3 * t + 0.35 * smooth(0.7, 1, t)), 3.694 - q.L - q.w - y, y - 3.698)); }
    return d * 0.85;
  }, { paint: PITCH, k: 0.004, bone: 5 })];
  return [make(new Group(S, { k: 0.0008 }), { h: 0.0042, tris: 640, tris2: 112, hue: 0, melt: 0, name: 'collar of rope' }), make(new Group(PIT, { k: 0.002 }), { h: 0.0045, tris: 120, tris2: 24, hue: 0, melt: 0, name: 'pitch' })];
}
// ───── the throat, cut. It lies in front of the rope and not in it: whoever looks up at him looks at this
function throat() {
  const wet = (t, n) => { t.rough = clamp(0.3 + 0.25 * n, 0.16, 0.6); };
  // flesh in strings, livid, black-violet where it is deep, waxen on what is stretched
  const RAW = { c: [0.285, 0.15, 0.155], rough: 0.32, soft: 0.45, lay: 15, scl: 9, fine: (x, y, z) => 0.0013 * noise(x * 190, y * 22, z * 190, 3) + 0.0008 * noise(x * 420, y * 40, z * 420, 4), look(t, x, y, z) { const n = noise(x * 170, y * 20, z * 170, 3), m = fbm(x * 34, y * 26, z * 34, 3, 8); t.c = V.lerp(t.c, [0.42, 0.29, 0.265], 0.75 * smooth(0.0, 0.5, n)); t.c = V.lerp(t.c, [0.19, 0.115, 0.16], 0.7 * smooth(0.05, 0.45, m)); t.c = V.mul(t.c, 1 - 0.65 * clamp(-t.form * 1.2)); t.c = V.lerp(t.c, [0.4, 0.37, 0.31], 0.35 * smooth(0.35, 0.6, -m)); wet(t, n); } };
  const CORD = { c: [0.5, 0.375, 0.33], rough: 0.3, soft: 0.5, lay: 15, scl: 9, fine: (x, y, z) => 0.0009 * noise(x * 330, y * 14, z * 330, 5), look(t, x, y, z) { const n = noise(x * 330, y * 14, z * 330, 5), m = fbm(x * 40, y * 30, z * 40, 3, 9); t.c = V.mul(t.c, 0.86 + 0.24 * n); t.c = V.lerp(t.c, [0.3, 0.155, 0.17], 0.75 * smooth(0.0, 0.45, m)); t.c = V.lerp(t.c, [0.4, 0.38, 0.38], 0.35 * smooth(0.15, 0.5, -m)); t.c = V.mul(t.c, 1 - 0.55 * clamp(-t.form)); wet(t, n); } };
  const rings = y => cos((y - 3.6) * TAU / 0.0128), PIPE = { c: [0.49, 0.4, 0.37], rough: 0.25, soft: 0.5, lay: 15, scl: 8, fine: (x, y, z) => 0.0006 * noise(x * 90, y * 90, z * 90, 5), look(t, x, y, z) { const m = fbm(x * 40, y * 40, z * 40, 3, 10), g = rings(y); t.c = V.lerp(t.c, [0.235, 0.115, 0.12], 0.85 * smooth(0.1, -0.75, g)); t.c = V.lerp(t.c, [0.3, 0.215, 0.24], 0.55 * smooth(0.0, 0.45, m)); wet(t, m); } };
  const BN = over(ivory({ c: [0.6, 0.54, 0.44], seed: 77 }), { look(t) { t.c = V.lerp(t.c, [0.3, 0.19, 0.17], 0.6 * clamp(-t.form * 1.3 + 0.12)); } }), B = [[4, 0], [4, 0.35], [5, 1.02]], S = [], o = (paint, k = 0.003) => ({ paint, bone: B, k });
  // the bed they lie in, from one cord to the other
  S.push(field([0, 3.64, 0.075, 0.095], (x, y, z) => { const a = atan2(x, z), r = hypot(x, z), h = (y - 3.58) / 0.12, half = 0.44 - 0.07 * sin(clamp(h) * PI); return max((abs(a) - half) * 0.1, r - 0.1125 - 0.0045 * noise(x * 70, y * 24, z * 70, 6) - 0.002 * noise(x * 190, y * 26, z * 190, 7), 0.07 - r, 3.565 - y, y - 3.7) * 0.8; }, { paint: RAW, k: 0.004, bone: [[4, 1]] }));
  // two cords: from beside the pin outward and up, they stand out like ropes and take hold in the wood
  for (const s of [1, -1]) S.push(rope([[s * 0.026, 3.575, 0.108], [s * 0.036, 3.612, 0.116], [s * 0.0445, 3.65, 0.1175], [s * 0.049, 3.682, 0.1115], [s * 0.051, 3.703, 0.102]], [0.0098, 0.0092, 0.0074, 0.0082, 0.0122], { n: 12, ...o(CORD), bump: (x, y, z) => 0.0012 * noise(x * 200, y * 26, z * 200, 4), amp: 0.002 }));
  // the windpipe, a little to his left, ringed; and beside it, deeper, the end of the spine with its disc
  S.push(rope([[0.011, 3.572, 0.104], [0.013, 3.615, 0.1105], [0.012, 3.66, 0.1085], [0.01, 3.703, 0.099]], [0.0145, 0.0158, 0.0152, 0.0158], { n: 12, ...o(PIPE, 0.002), bump: (x, y) => 0.0017 * rings(y), amp: 0.002 }));
  for (const [y, r] of [[3.612, 0.0135], [3.6385, 0.0145], [3.666, 0.0138], [3.692, 0.0128]]) S.push(ball([-0.0205, y, 0.106], [r, 0.0108, 0.0125], { ...hard(BN, 0, 0.002), bone: B, stiff: false }));
  for (const [a, r] of [[0.3, 0.0042], [-0.38, 0.0038], [-0.05, 0.0033]]) S.push(rope([[sin(a) * 0.112, 3.585, cos(a) * 0.112], [sin(a * 0.8) * 0.118, 3.63, cos(a * 0.8) * 0.118], [sin(a * 0.95) * 0.112, 3.67, cos(a * 0.95) * 0.112], [sin(a) * 0.105, 3.703, cos(a) * 0.105]], r, { n: 9, ...o(a > 0 ? { ...CORD, c: [0.36, 0.3, 0.42] } : CORD, 0.0015) }));
  return make(new Group(S, { k: 0.002 }), { h: 0.0034, tris: 450, tris2: 80, hue: 0, name: 'throat' });
}
// black waxed thread, through the flesh and through holes in the wood
function sewn() {
  const S = [], YARN = { c: [0.05, 0.045, 0.045], rough: 0.5, lay: 14, scl: 9 };
  for (let i = 0; i < 8; i++) { const a = lerp(-0.47, 0.47, i / 7), h = hash(i, 1, 9, 43) - 0.5, b = a + 0.05 + 0.03 * h, r0 = 0.1195, r1 = 0.1145; S.push(rope([[sin(a) * (r0 - 0.007), 3.669 + 0.007 * h, cos(a) * (r0 - 0.007)], [sin(a) * (r0 + 0.0015), 3.671 + 0.007 * h, cos(a) * (r0 + 0.0015)], [sin(b) * (r1 + 0.006), 3.692, cos(b) * (r1 + 0.006)], [sin(b) * (r1 + 0.003), 3.7025, cos(b) * (r1 + 0.003)]], 0.0021, { n: 6, paint: YARN, bone: 5, k: 0.0006 })); }
  return make(new Group(S, { k: 0.0006 }), { h: 0.0024, tris: 110, tris2: 26, hue: 0, melt: 0, name: 'stitches' });
}
// crape: black silk crimped so that it takes no light. Thirty years have made it rusty, thin and full of holes; its ends have come apart into threads
export const CRAPE = { c: [0.115, 0.108, 0.114], rough: 0.97, lay: 5, scl: 18, soft: 0.35, fine: (x, y) => 0.0013 * sin(y * 760 + 3.4 * noise(x * 70, y * 40, 2, 6)) * (0.6 + 0.6 * noise(x * 90, y * 22, 3, 7)) };
const rust = (t, u, v) => { const n = noise(u * 5, v * 14, 2, 9); t.c = V.lerp(t.c, [0.29, 0.24, 0.205], 0.5 * smooth(0.15, 0.6, n + 0.45 * v) + 0.4 * smooth(0.12, 0, min(u, 1 - u))); t.c = V.lerp(t.c, [0.5, 0.49, 0.44], 0.4 * smooth(0.5, 0.75, n) * v); t.c = V.mul(t.c, lerp(0.55, 1.05, t.ao === undefined ? 1 : t.ao)); };
// where they are knotted on: at the sides of the foot, so that the sign on his back is seen between them
const SIDE = [1, -1].map(s => ({ s, a: PI - s * 0.86 }));
function crape() {
  const L = [], S = strands(RIBBONS, { root: 5, hold: 0.06 });
  SIDE.forEach(({ s, a }, r) => {
    const top = [sin(a) * 0.236, 3.716, cos(a) * 0.236], n = [sin(a), 0, cos(a)], x0 = [cos(a), 0, -sin(a)], LEN = r ? 0.74 : 1.06, own = p => S([s * 0.05, p[1], -0.262]);
    // down from the knot, a little out and back, turning as it goes
    const way = (v, off, ph) => [top[0] + s * 0.012 * sin(v * 5 + ph) + n[0] * 0.012 * smooth(0, 0.1, v), top[1] - v * LEN, top[2] - 0.04 * smooth(0, 0.3, v) - 0.04 * v + 0.012 * sin(v * 8 + ph + r)];
    const blade = (w0, v0, v1, off, nu, nv, ph, end) => L.push({ nu, nv, under: 2, thick: 0, sparse: [[0, nu], nv > 5 ? [0, 2, 4, 6, nv] : [0, Math.ceil(nv / 2), nv]], turn: true, seed: r * 5 + L.length, paint: CRAPE, flat: (u, v) => [(u - 0.5) * 2 * w0 + off, lerp(v0, v1, v) * LEN * 1.12], bones: own, last: (t, u, v) => rust(t, u, lerp(v0, v1, v)),
      at: (u, v) => { const q = lerp(v0, v1, v), c = way(q, off, ph), k = (u - 0.5) * 2, w = w0 * lerp(0.5, 1, smooth(0, 0.18, q)) * (end ? 1 - 0.75 * smooth(0.6, 1, v) : 1), tw = a + PI / 2 + 0.55 * sin(q * 6 + r * 2) + 0.25 * sin(q * 15 + ph), d = [sin(tw), 0, cos(tw)], X = off * lerp(0.5, 1, smooth(0, 0.18, q)) + k * w; return V.add(c, [d[0] * X, 0.004 * sin(k * 3 + q * 31 + ph) - (end ? 0.02 * hash(L.length, r, 3, 8) * v : 0), d[2] * X + 0.0045 * sin(q * 42 + k * 2 + ph) + 0.01 * k * k * sin(q * 11 + ph)]); } });
    blade(0.0225, 0, 0.72, 0, 2, 8, r * 1.7);
    // torn into three
    blade(0.0085, 0.7, 1.0, -0.0135, 1, 4, r * 1.7, 1); blade(0.0068, 0.7, 0.9, 0.0035, 1, 3, r * 1.7, 1); blade(0.0052, 0.7, 1.05, 0.0165, 1, 4, r * 1.7, 1);
    // two short loops of the bow, one of them slipped
    for (const k of [1, -1]) L.push({ nu: 1, nv: 5, under: 2, thick: 0, sparse: [[0, 1], [0, 2, 5]], turn: k > 0, seed: 40 + r * 2 + k, paint: CRAPE, flat: (u, v) => [(u - 0.5) * 0.04, v * 0.17], bones: () => [[5, 1]], last: (t, u) => rust(t, u, 0.3),
      at: (u, v) => { const R = sin(v * PI), W = (k > 0 ? 0.062 : 0.046) * R ** 0.8, h = 0.017 * sin(v * TAU) - 0.026 * R * R, q = (u - 0.5) * (0.018 + 0.022 * R), p = V.mad(V.mad([0, 3.718 + h + q, 0], n, 0.236 + 0.012 * R + 0.3 * q), x0, k * (0.004 + W)); return p; } });
  });
  return sheets(L, { contact: true });
}
const knots = () => make(new Group([...SIDE.map(({ a }) => ball([sin(a) * 0.2375, 3.717, cos(a) * 0.2375], [0.0145, 0.0165, 0.0145], { paint: { ...CRAPE, look(t, x, y, z) { t.c = V.mul(t.c, 0.8 + 0.6 * noise(x * 90, y * 260, z * 90, 5)); } }, bone: 5, bump: (x, y, z) => 0.0026 * sin(x * 300 + y * 260), amp: 0.003 })), ring([0, 3.7175, 0], 0.2262, 0.0044, { paint: CRAPE, bone: 5, bump: (x, y, z) => 0.001 * sin(atan2(x, z) * 60), amp: 0.001 })], { k: 0.003 }), { h: 0.0042, tris: 130, tris2: 36, hue: 0, name: 'knots' });
// the jar as shadows and mirrors see it: the living one is drawn over it by src/foes/mourner_jar.js, a finger's breadth larger
function glass() {
  const G = { c: [0.13, 0.55, 0.5], rough: 0.08, em: 0.5, soft: 1, lay: 16, scl: 4, look(t) { t.em = 0.5; } }, top = 4.1;
  return make(new Group([field([0, 4.03, 0, 0.37], (x, y, z) => { const r = hypot(x, z); const d = y < top ? r - 0.186 : (sqrt(r * r / 0.0346 + (y - top) ** 2 / 0.0388) - 1) * 0.18; return max(min(d, max(r - 0.0065, y - 4.348, 4.2 - y), hypot(r, y - 4.352) - 0.0165), JAR + 0.006 - y); }, hard(G, 5))], { k: 0.004 }), { h: 0.0075, tris: 150, tris2: 44, hue: 0, name: 'glass' });
}
export const fine = p => (hypot(p[0], p[2]) < 0.14 && p[2] > 0.06 && p[1] < 3.71 ? 1.45 : hypot(p[0], p[2]) < 0.145 && p[1] < 3.71 && p[1] > 3.55 ? 1.15 : 1);
export default () => join(foot(), sealing(), ...collar(), throat(), sewn(), crape(), knots(), glass());

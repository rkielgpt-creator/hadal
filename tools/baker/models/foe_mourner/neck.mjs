// What stands where a head was. Three turns of ship's rope are wound about the stump and drowned in pitch; the raw end of the spine and two cords of the throat go up into them.
// On top the foot of the jar, turned and blacked like the foot of a parlour clock, with a brass bead in which the glass is seated, three brass dogs that hold it down and sealing wax
// round the joint, some of it cracked away. Behind hang two ribbons of black crape, knotted as on a hearse. Seen from below, always: the under side of the foot is what is turned finest.
import { Group, PI, TAU, V, ball, bar, box, clamp, cut, drum, fbm, field, hash, lerp, limb, noise, ring, rope, smooth } from './_s.mjs';
import { join, make } from '../../mesh.mjs';
import { brass, hemp, ivory, over, tar, wood } from '../../matter.mjs';
import { DROWNED, skin } from '../../anatomy.mjs';
import { RIBBONS, hard, sheets } from './frame.mjs';
import { strands } from '../../drape.mjs';
const { min, max, abs, sin, cos, hypot, floor, sqrt, atan2 } = Math;

const TWIST = [[4, 0], [5, 1]], up = (a, b, r, o = {}) => ({ bone: [[4, (3.6 - a) / (b - a)], [5, (3.7 - a) / (b - a)]], ...o });
const JAR = 3.758;
// the outline of the foot, from its middle underneath outward and up to the bead: [radius, height]
const LINE = [[0, 3.694], [0.104, 3.694], [0.112, 3.7], [0.128, 3.7015], [0.133, 3.6975], [0.142, 3.6965], [0.149, 3.7015], [0.157, 3.7085], [0.172, 3.7125], [0.186, 3.7135], [0.191, 3.7095], [0.2, 3.7075], [0.21, 3.7105], [0.2125, 3.7175], [0.2135, 3.7225], [0.2205, 3.7255], [0.2245, 3.732], [0.2245, 3.738], [0.2205, 3.7445], [0.2165, 3.747], [0.2, 3.7475], [0.194, 3.757], [0, 3.757]];
const outline = (r, y) => { let d = 9, inside = false; for (let i = 0, k = LINE.length - 1; i < LINE.length; k = i++) { const [ax, ay] = LINE[k], [bx, by] = LINE[i], u = bx - ax, v = by - ay, t = clamp(((r - ax) * u + (y - ay) * v) / (u * u + v * v)); d = min(d, hypot(r - ax - u * t, y - ay - v * t)); if (ay > y !== by > y && r < (u * (y - ay)) / v + ax) inside = !inside; } return inside ? -d : d; };
// black polish over pearwood, gone at the edges; the lathe's rings can still be felt
const EBONY = over(wood({ kind: 'black', worm: 0.12, checks: 0.35, wear: 0.5, seed: 71 }), {
  fine: (x, y, z) => 0.0004 * sin(hypot(x, z) * 1900) + 0.0006 * noise(x * 60, y * 60, z * 60, 3),
  look(t) {
    const [x, y, z] = t.p, a = atan2(x, z), n = fbm(x * 9, y * 9, z * 9, 3, 4), r = hypot(x, z);
    t.c = V.lerp(t.c, [0.42, 0.3, 0.2], 0.75 * smooth(0.25, 0.75, t.edge * 1.2 + 0.5 * n));
    t.c = V.mul(t.c, 1 - 0.4 * smooth(0.004, 0, abs(((r * 60) % 1) - 0.5) * 0.02));
    // where the pitch ran out over it, and dried salt in the hollows
    t.c = V.lerp(t.c, [0.55, 0.55, 0.5], 0.4 * smooth(0.25, 0.6, n + 0.25 * sin(a * 3)) * clamp(-t.form + 0.3));
  },
});
export function foot() {
  const S = [field([0, 3.725, 0, 0.24], (x, y, z) => outline(hypot(x, z), y), hard(EBONY, 5))], BR = brass({ polish: 0.55, green: 0.35, brown: 0.6, dents: 0.5, wear: 0.7, seed: 72 });
  S.push(ring([0, 3.7495, 0], 0.2135, 0.0072, hard(BR, 5)));
  // three dogs: a strap up the side of the foot, a claw over the bead, a slotted screw through it
  [0.42, 0.42 + TAU / 3, 0.42 + (2 * TAU) / 3].forEach((a, i) => { const n = [sin(a), 0, cos(a)], F = [[cos(a), 0, -sin(a)], [0, 1, 0], n], at = (r, y) => [n[0] * r, y, n[2] * r]; S.push(box(at(0.2275, 3.737), [0.0135, 0.022, 0.0035], 0.003, { F, ...hard(BR, 5) }), box(at(0.2185, 3.7595), [0.0115, 0.0042, 0.0125], 0.003, { F, ...hard(BR, 5) }), ball(at(0.2315, 3.7335), [0.0072, 0.0072, 0.0045], { F, ...hard(BR, 5) }), box(at(0.2362, 3.7335), [0.0062, 0.0011, 0.0022], 0.0004, { F: [V.norm([F[0][0], 0.4 + 0.3 * i, F[0][2]]), V.norm(V.cross(n, [F[0][0], 0.4 + 0.3 * i, F[0][2]])), n], paint: { c: [0.1, 0.08, 0.05], rough: 0.8, lay: 4, scl: 6 }, op: 'cut', bone: 5 })); });
  return make(new Group(S, { k: 0.0008 }), { h: 0.0042, tris: 390, tris2: 84, hue: 0, melt: 0, name: 'foot of the jar' });
}
// sealing wax, poured round the joint and let run: dark red where it is thick. Between the runs it has flaked off
function sealing() {
  const WAX = { c: [0.42, 0.075, 0.06], rough: 0.34, soft: 0.5, lay: 18, scl: 6, fine: (x, y, z) => 0.0009 * noise(x * 70, y * 30, z * 70, 6), look(t, x, y, z) { const n = fbm(x * 30, y * 20, z * 30, 3, 7); t.c = V.lerp(V.mul(t.c, 0.8 + 0.5 * n), [0.62, 0.3, 0.25], 0.4 * smooth(0.3, 0.8, t.edge + n * 0.5)); t.c = V.lerp(t.c, [0.6, 0.58, 0.52], 0.25 * smooth(0.35, 0.6, n)); } };
  const RUN = Array.from({ length: 17 }, (_, i) => { const h = k => hash(i, k, 5, 41); return { a: ((i + 0.7 * h(1)) / 17) * TAU, L: 0.008 + 0.042 * h(2) ** 2.2, w: 0.0065 + 0.006 * h(3) }; });
  const there = a => smooth(-0.2, 0.02, noise(sin(a) * 2.2, cos(a) * 2.2, 3, 12) + 0.35 * noise(sin(a) * 9, cos(a) * 9, 3, 13) + 0.1);
  return make(new Group([field([0, 3.735, 0, 0.255], (x, y, z) => {
    const r = hypot(x, z), a = atan2(x, z), k = there(a);
    let d = hypot(r - 0.2175, (y - 3.7505) * 0.9) - 0.0095 * k + 0.004 * (1 - k);
    for (const q of RUN) { let e = abs(((a - q.a + PI) % TAU + TAU) % TAU - PI) * 0.22; if (e > 0.03) continue; const out = y > 3.742 ? 0.218 + (3.75 - y) * 0.4 : y > 3.73 ? 0.2245 : 0.2235 - max(0, 3.727 - y) * 0.35, t = clamp((3.752 - y) / (q.L + 0.006)); const w = q.w * (1 - 0.35 * t + 0.4 * smooth(0.75, 1, t)); const c = max(hypot(e, (r - out) * 1.5) - w * k, 3.752 - q.L - 0.006 - y - w * 0.6, y - 3.754); d = min(d, c); }
    return d * 0.8;
  }, hard(WAX, 5))], { k: 0.003 }), { h: 0.0042, tris: 220, tris2: 36, hue: 0, melt: 0, name: 'sealing wax' });
}
function stump() {
  const S = [], ROPE = s => hemp({ r: 0.0205, strands: 3, fray: 0.5, tar: 0.55, wet: 0.4, salt: 0.5, seed: 74 + s, c: [0.47, 0.37, 0.24] }), P = [];
  // the rope is one piece, laid up from the shoulders to the foot, each turn settling into the one below
  for (let i = 0; i <= 66; i++) { const a = 2.6 + (i / 66) * TAU * 3.06, t = i / 66, R = lerp(0.094, 0.111, smooth(0, 0.4, t)) - 0.006 * smooth(0.75, 1, t) + 0.003 * sin(a * 2 + 1); P.push([sin(a) * R, 3.594 + 0.082 * t + 0.004 * sin(a + 0.6), cos(a) * R - 0.006 * (1 - t)]); }
  const n = P[0], m = P[66];
  P.unshift([n[0] * 0.98, 3.556, n[2] * 1.04]);
  S.push(rope(P, 0.0195, { n: 66, paint: ROPE(0), k: 0.0008, bone: 4 }));
  // its bitter end stands out, whipped with thread, the yarns gone to a brush
  const tail = [m, V.add(m, [cos(20.2) * 0.03, 0.0, -0.0]), [m[0] * 1.25 + 0.012, 3.664, m[2] * 1.25 + 0.01], [m[0] * 1.32 + 0.016, 3.628, m[2] * 1.32 + 0.014]];
  S.push(rope([m, tail[2], tail[3]], [0.0195, 0.019, 0.0175], { n: 6, paint: ROPE(1), k: 0.0008, bone: 4 }));
  // pitch over the last turn, run down between the strands in tongues
  const PITCH = over(tar({ dust: 0.25, seed: 75, c: [0.075, 0.066, 0.062] }), { look(t) { t.c = V.lerp(t.c, [0.2, 0.17, 0.14], 0.5 * clamp(t.form)); t.rough = lerp(t.rough, 0.2, 0.5); } });
  const DRIP = Array.from({ length: 13 }, (_, i) => ({ a: ((i + 0.6 * hash(i, 1, 6, 42)) / 13) * TAU, L: 0.012 + 0.055 * hash(i, 2, 6, 42) ** 1.6, w: 0.007 + 0.008 * hash(i, 3, 6, 42) }));
  // It hangs on the foot of the jar and not on the rope: when he lifts the jar off himself, it goes with it, and the stump is seen
  const PIT = [field([0, 3.68, 0, 0.17], (x, y, z) => {
    const r = hypot(x, z), a = atan2(x, z);
    let d = hypot((r - 0.105) * 0.62, y - 3.692 - 0.004 * sin(a * 3)) - 0.0145 - 0.003 * noise(sin(a) * 4, cos(a) * 4, 2, 5);
    for (const q of DRIP) { const e = abs(((a - q.a + PI) % TAU + TAU) % TAU - PI) * 0.13; if (e > 0.03) continue; const t = clamp((3.69 - y) / q.L); d = min(d, max(hypot(e, (r - 0.1285 + 0.004 * t) * 1.3) - q.w * (1 - 0.3 * t + 0.35 * smooth(0.7, 1, t)), 3.69 - q.L - q.w - y, y - 3.694)); }
    return d * 0.85;
  }, { paint: PITCH, k: 0.004, bone: 5 })];
  return [make(new Group(S, { k: 0.0008 }), { h: 0.0045, tris: 300, tris2: 62, hue: 0, melt: 0, name: 'rope' }), make(new Group(PIT, { k: 0.002 }), { h: 0.0045, tris: 130, tris2: 30, hue: 0, melt: 0, name: 'pitch' })];
}
// the throat, cut: two cords, the pipe between them, and the bones of the neck standing out of it behind
function throat() {
  const FL = skin({ ...DROWNED }), RAW = { c: [0.3, 0.2, 0.18], rough: 0.42, soft: 0.35, lay: 7, scl: 9, fine: (x, y, z) => 0.0011 * noise(x * 160, y * 24, z * 160, 3), look(t, x, y, z) { const n = noise(x * 150, y * 22, z * 150, 3); t.c = V.lerp(t.c, [0.56, 0.5, 0.43], 0.8 * smooth(-0.25, 0.4, n)); t.c = V.lerp(t.c, [0.24, 0.2, 0.2], 0.6 * smooth(0.1, 0.5, noise(x * 30, y * 26, z * 30, 8))); t.c = V.mul(t.c, 1 - 0.35 * clamp(-t.form)); } }, BN = ivory({ c: [0.72, 0.65, 0.5], seed: 77 });
  // the stump: skin below, and where the saw went through, flesh with the pipe and the great cords standing in it
  const S = [bar([0, 3.53, -0.012], [0, 3.625, -0.004], 0.064, 0.072, { paint: FL, bone: 4, k: 0.012 }), drum([0, 3.652, -0.002], 0.079, 0.013, 0.008, { paint: RAW, bone: 4, k: 0.004, bump: (x, y, z) => 0.005 * noise(x * 60, y * 60, z * 60, 6) + 0.002 * noise(x * 170, y * 60, z * 170, 7), amp: 0.007 })], B45 = [[4, 0], [5, 1]];
  for (const s of [1, -1]) S.push(rope([[s * 0.066, 3.566, 0.07], [s * 0.062, 3.61, 0.1], [s * 0.05, 3.652, 0.117], [s * 0.043, 3.682, 0.113], [s * 0.04, 3.704, 0.088]], [0.0125, 0.0112, 0.0098, 0.0108, 0.0125], { n: 10, paint: RAW, bone: B45, k: 0.004, bump: (x, y, z) => 0.0014 * noise(x * 160, y * 30, z * 160, 4), amp: 0.002 }));
  S.push(rope([[0.004, 3.63, 0.036], [0.003, 3.668, 0.04], [0, 3.7, 0.03]], [0.0165, 0.0155, 0.014], { n: 6, paint: RAW, bone: [[4, 0], [4, 0.3], [5, 0.9]], k: 0.004 }));
  for (const [a, r] of [[2.1, 0.0075], [-2.3, 0.0085], [1.3, 0.006], [-1.2, 0.006]]) S.push(rope([[sin(a) * 0.05, 3.63, cos(a) * 0.05], [sin(a) * 0.046, 3.67, cos(a) * 0.046], [sin(a) * 0.05, 3.705, cos(a) * 0.05]], r, { n: 5, paint: RAW, bone: [[4, 0], [4, 0.3], [5, 0.9]], k: 0.004 }));
  for (let i = 0; i < 4; i++) { const y = 3.594 + i * 0.03, z = -0.099 - 0.004 * i; S.push(ball([0, y, z], [0.023, 0.0125, 0.02], { ...hard(BN, i > 2 ? 5 : 4, 0.003), stiff: false }), limb([0, y, z - 0.012], [0, y - 0.012, z - 0.043 + 0.004 * i], [[0, 0.007, 0.009], [1, 0.0045, 0.006]], { ...hard(BN, i > 2 ? 5 : 4, 0.004), stiff: false })); }
  return make(new Group(S, { k: 0.002 }), { h: 0.005, tris: 270, tris2: 64, hue: 0, name: 'throat' });
}
// crape: black silk crimped so that it takes no light. Thirty years have made it rusty, thin and full of holes at the ends
const CRAPE = { c: [0.13, 0.122, 0.128], rough: 0.96, lay: 5, scl: 7.5, soft: 0.5, fine: (x, y) => 0.0011 * sin(y * 900 + 3 * noise(x * 60, y * 40, 2, 6)) * (0.6 + 0.6 * noise(x * 90, y * 22, 3, 7)) };
const rust = (t, u, v) => { const n = noise(u * 5, v * 14, 2, 9); t.c = V.lerp(t.c, [0.33, 0.27, 0.225], 0.55 * smooth(0.15, 0.6, n + 0.5 * v) + 0.4 * smooth(0.09, 0, min(u, 1 - u))); t.c = V.lerp(t.c, [0.56, 0.55, 0.5], 0.45 * smooth(0.5, 0.75, n) * v); };
function crape() {
  const L = [], S = strands(RIBBONS, { root: 5, hold: 0.06 });
  RIBBONS.forEach((ch, r) => {
    const s = r ? -1 : 1, J = ch.map(c => c[1]), path = v => { const q = clamp(v) * 2.9, i = min(2, floor(q)), t = q - i; return V.lerp(J[i], J[i + 1], t); };
    for (let k = 0; k < 2; k++) {
      // each is torn down its length: a broad tail and a narrow one
      const w0 = k ? 0.012 : 0.0235, L1 = k ? 0.68 + 0.1 * r : 0.98 - 0.05 * r, off = (k ? 0.066 : 0.034) * s, nv = k ? 6 : 10, ph = r * 2.1 + k * 1.3;
      L.push({ nu: k ? 1 : 2, nv, under: 2, thick: 0, sparse: [[0, k ? 1 : 2], k ? [0, 3, 6] : [0, 3, 6, 10]], turn: true, seed: r * 3 + k, paint: CRAPE, flat: (u, v) => [(u - 0.5) * 2 * w0, v * L1 * 1.16], bones: p => S(p),
        at: (u, v) => { const c = path(v * L1), x = (u - 0.5) * 2, w = w0 * lerp(0.45, 1, smooth(0, 0.22, v)) * (1 - 0.35 * smooth(0.85, 1, v) * hash(floor(u * 2 + 0.5), r, k, 8)), tw = 0.5 * sin(v * 7 + ph), curl = 0.012 * sin(v * 11 + ph) * smooth(0, 0.2, v) + 0.012 * x * x * sin(v * 9 + ph * 2); return [c[0] + off * smooth(0, 0.3, v) + x * w * cos(tw), c[1] - 0.05 * smooth(0.9, 1, v) * hash(floor(u * 2 + 0.5), r, k, 9), c[2] - 0.004 * k + x * w * sin(tw) + curl - 0.008]; },
        last(t, u, v) { rust(t, u, v); } });
    }
    // two loops of the bow, and the knot
    for (let k = 0; k < 1; k++) L.push({ nu: 2, nv: 7, under: 2, thick: 0, sparse: [[0, 2], [0, 2, 4, 7]], turn: s < 0, seed: 9 + r, paint: CRAPE, flat: (u, v) => [(u - 0.5) * 0.06, v * 0.26], bones: () => [[5, 1]],
      at: (u, v) => { const a = v * TAU, R = sin(v * PI), x = s * (0.012 + 0.098 * sin(v * PI) ** 0.8), y = 3.722 + 0.028 * sin(a) + 0.016 * R - 0.03 * R * R * (r ? 1 : 0.6), w = 0.016 + 0.018 * R; return [x, y + (u - 0.5) * 2 * w * 0.35 * cos(a), -0.248 - (u - 0.5) * 2 * w - 0.012 * R]; }, last: rust });
  });
  return sheets(L, { contact: true });
}
const knot = () => make(new Group([ball([0, 3.722, -0.252], [0.021, 0.019, 0.019], { paint: { ...CRAPE, look(t, x, y, z) { t.c = V.mul(t.c, 0.8 + 0.6 * noise(x * 90, y * 260, z * 90, 5)); } }, bone: 5, bump: (x, y, z) => 0.003 * sin(x * 260 + 4 * y * 60), amp: 0.003 }), ring([0, 3.7185, -0.002], 0.2275, 0.0052, { paint: { ...CRAPE }, bone: 5 })], { k: 0.003 }), { h: 0.0045, tris: 120, tris2: 40, hue: 0, name: 'knot' });
// the jar as shadows and mirrors see it: the living one is drawn over it by src/foes/mourner_jar.js, a finger's breadth larger
function glass() {
  const G = { c: [0.13, 0.55, 0.5], rough: 0.08, em: 0.5, soft: 1, lay: 16, scl: 4, look(t) { t.em = 0.5; } }, top = 4.1;
  return make(new Group([field([0, 4.03, 0, 0.37], (x, y, z) => { const r = hypot(x, z); const d = y < top ? r - 0.186 : (sqrt(r * r / 0.0346 + (y - top) ** 2 / 0.0388) - 1) * 0.18; return max(min(d, max(r - 0.0065, y - 4.348, 4.2 - y), hypot(r, y - 4.352) - 0.0165), JAR + 0.006 - y); }, hard(G, 5))], { k: 0.004 }), { h: 0.0075, tris: 230, tris2: 80, hue: 0, name: 'glass' });
}
export default () => join(foot(), sealing(), ...stump(), throat(), crape(), knot(), glass());

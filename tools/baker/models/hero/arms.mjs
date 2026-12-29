// The arms down to the wrist. A pauldron of a cap and four lames, each tucked under the one above, hung on leathers; a coat of mail over a padded sleeve that
// gathers at the elbow; the elbow itself in a bronze scallop, for he was a pilgrim once; a vambrace of two plates with a keel where blades land.
// The left shoulder is overgrown. On the right one the anchor has lain all these years: it is scraped bright along one line, and a corner of a lame is bent up.
import { V, clamp, lerp, smooth, noise, ball, plate, Group } from '../../sdf.mjs';
import { rivets, stain, stitches, growth, over, wear } from '../../matter.mjs';
import { B, hard, PLATE, LIP, GOLD, BRONZE, STRAP, HIDE, RINGS, PADDED } from './frame.mjs';
import { limbOf, girth, bent, soft, strap, buckle, hinge, pair } from './armour.mjs';
const { sin, cos, abs, max, min, PI, sqrt, hypot, atan2 } = Math;

// radii: outside, front, inside, back
const dome = girth([[-0.105, 0.05, 0.05, 0.05, 0.05], [-0.085, 0.082, 0.08, 0.08, 0.08], [-0.055, 0.109, 0.106, 0.1, 0.106], [-0.02, 0.124, 0.121, 0.11, 0.121], [0.02, 0.129, 0.125, 0.112, 0.125], [0.07, 0.124, 0.12, 0.108, 0.12], [0.12, 0.1145, 0.111, 0.1, 0.111], [0.19, 0.1, 0.097, 0.09, 0.097]]);
const upper = girth([[0, 0.083, 0.085, 0.075, 0.085], [0.12, 0.078, 0.08, 0.072, 0.08], [0.18, 0.071, 0.073, 0.067, 0.072], [0.24, 0.063, 0.065, 0.061, 0.064], [0.3, 0.059, 0.06, 0.058, 0.06]]);
const fore = girth([[-0.03, 0.058, 0.058, 0.057, 0.058], [0.03, 0.0625, 0.062, 0.061, 0.063], [0.08, 0.0665, 0.065, 0.064, 0.0675], [0.12, 0.0645, 0.062, 0.061, 0.064], [0.17, 0.0555, 0.0535, 0.053, 0.0545], [0.215, 0.049, 0.0465, 0.047, 0.0475], [0.26, 0.047, 0.044, 0.045, 0.0445]]);

function one(R) {
  const S = B[7], E = B[8], W = B[9], L = limbOf(S, E, [1, 0.95, 0], [0, 0, 1]), M = limbOf(E, W, [1, 0.95, 0], [0, 0, 1]), G = [], F = [], Q = [], s0 = R ? 60 : 0;
  // ── what he wears under it
  const ring = (y, q) => upper(y, q) + 0.0032 * noise(q * 2.4 + s0, y * 22, 4) + 0.0022 * sin(y * 95 + 2.2 * sin(q + 1) + 2 * noise(q * 1.5, y * 9, s0)) * smooth(0.1, 0.16, y);
  G.push(soft(L, (y, q) => (y < 0.03 ? sqrt(max(0.0004, 1 - ((0.03 - y) / 0.108) ** 2)) * 0.092 : ring(y, q)) + 0.0035 * smooth(0.2, 0.232, y), -0.075, 0.232, { paint: RINGS(101 + R, { broken: 0.2 }), bone: [[6, 0], [6, 0.12], [7, 0.45]] }));
  const gather = (r, y, q, a, b) => r + 0.0056 * sin(y * 245 + 1.8 * sin(q - 0.6) + 2.4 * noise(q * 1.4 + s0, y * 16, 7)) * smooth(a, a + 0.03, y) * smooth(b, b - 0.02, y) * (0.75 + 0.25 * sin(q));
  const coat = { cloth: { c: [0.42, 0.4, 0.355], dirt: 0.5, salt: 0.3 }, size: 0.03, puff: 0.0035 };
  G.push(soft(L, (y, q) => gather(upper(y, q) - 0.0052, y, q, 0.222, 0.33), 0.2, 0.3, { paint: PADDED(103 + R, { ...coat, on: { round: 0.06 } }), bone: [[7, 0], [7, 0.45], [8, 1]], k: 0.003 }));
  G.push(soft(M, (y, q) => gather(fore(y, q) - 0.0055, y, q, -0.04, 0.09), -0.02, 0.1, { paint: PADDED(103 + R, { ...coat, on: { round: 0.06 } }), bone: 8, k: 0.004 }));
  // the leather of the glove's sleeve comes out below the vambrace
  G.push(soft(M, (y, q) => fore(y, q) - 0.008, 0.2, 0.262, { paint: HIDE(105 + R), bone: 8 }));
  // ── pauldron. Its history is not the same on both sides
  // where the shank lies on the right one: how near a point is to that line, over the top from front to back, 1 on it
  const LIES = (X, Y, Z) => smooth(0.034, 0.02, abs(X - 0.268 + 0.12 * Z + 0.004 * noise(X * 60, Y * 30, Z * 30, 3))) * smooth(1.38, 1.44, Y);
  const scraped = p => (R ? over(p, {
    look(t) {
      // polished by leather and iron, in strokes that all run one way
      const [X, Y, Z] = t.p, k = LIES(-X, Y, Z) * smooth(0.05, 0.4, t.n[1]), s = noise(X * 620, 3, Z * 22 + X * 80, 5) + 0.5 * noise(X * 1500, 7, Z * 40, 6);
      t.c = V.lerp(t.c, s > 0.1 ? [0.93, 0.93, 0.92] : [0.74, 0.76, 0.78], k * 0.95);
      t.rough = lerp(t.rough, 0.2 + 0.14 * clamp(s), k);
      t.metal = lerp(t.metal, 1, k);
    },
  }) : growth(p, { amount: 0.42, weed: 0.55, barnacles: 0.85, crust: 0.25, worms: 0.4, where: (x, y, z) => smooth(1.33, 1.5, y) * 0.9 }));
  const ridgeOf = q => 0.0055 * max(0, 1 - abs(q) / 0.42) ** 1.5, worn = (y, q) => (R ? 0.0035 * LIES(...L.at(q, y, dome(y, q))) : 0), dent = (y, q, k) => (k < 8 ? -worn(y, q) : 0) + 0.0021 * noise(y * 24 + s0, q * 1.9, k + s0, 7) - 0.004 * smooth(0.5, 0.85, noise(y * 15, q * 1.7 + s0, k, 12));
  const nail = (a, b, q, R0) => ({ on: { round: 0.12 }, r: 0.0044, high: 0.0021, of: GOLD(8), at: [-q, 0, q].flatMap(e => [[e * 0.12, (a + b) / 2 - 0.004]]) });
  G.push(bent(L, { r: (y, q) => dome(y, q) + 0.005 + ridgeOf(q) + dent(y, q, 1), mid: 0, half: y => 1.98 * smooth(-0.135, -0.03, y), from: q => -0.092, to: q => 0.034 + 0.012 * cos(q), roll: [0, 0.0038, 0.0032], flare: [0, 0.0045, 0.03], thick: 0.0034, corner: 0.02, solid: 0.03, bone: 6 }, { paint: scraped(rivets(LIP(107 + R, { dents: 0.35 }), { on: { round: 0.12 }, r: 0.0046, high: 0.0021, of: GOLD(8), at: [[-0.2, 0.018], [-0.1, 0.026], [0, 0.029], [0.1, 0.026], [0.2, 0.018]] })) }));
  [[0.02, 0.082, 0.0012, 1.9, 0.35], [0.062, 0.12, -0.0012, 1.8, 0.75], [0.1, 0.152, -0.0036, 1.7, 1], [0.134, 0.186, -0.006, 1.6, 1]].forEach(([a, b, o, h, m], i) => {
    // the third lame on the right caught on something long ago
    const torn = R && i === 2 ? (y, q) => 0.019 * smooth(0.55, 1.45, -q) * smooth(a + 0.022, b, y) : () => 0;
    G.push(bent(L, { r: (y, q) => dome(y, q) + o + ridgeOf(q) + dent(y, q, i + 2) + torn(y, q), mid: 0, half: h, from: q => a + 0.006 * cos(q), to: q => b + 0.0125 * cos(q) - (R && i === 3 ? 0.008 * smooth(0.02, 0, abs(q - 0.7) * 0.1) : 0), roll: [0, i === 3 ? 0.0042 : 0.0034, 0], flare: [-0.002, i === 3 ? 0.008 : 0.0055, 0.026], thick: i === 3 ? 0.0084 : 0.0032, corner: 0.014, solid: i === 3 ? 0 : 0.012, bone: m === 1 ? 7 : [[6, 0], [7, 1]], blend: m === 1 ? undefined : m },
      { paint: scraped(rivets(i % 2 ? LIP(110 + i + R * 7) : PLATE(110 + i + R * 7, { wear: 0.95 }), nail(a + 0.012 * 0.5, b, h - 0.42))) }));
  });
  // two leathers carry the lames; between them they show, and the lowest is strapped round the arm
  for (const q of [1.42, -1.42]) G.push(bent(L, { r: (y, e) => dome(y, e) - 0.004, mid: q, half: 0.1, from: 0.0, to: 0.176, thick: 0.004, corner: 0.002, solid: 0.008, bone: 7 }, { paint: STRAP(115), stiff: false }));
  G.push(strap(L, ring, 0.168, 0.02, stitches(STRAP(116 + R), { on: { round: 0.075 }, rows: [0.168 - 0.0066, 0.168 + 0.0066], every: 0.006, thread: [0.52, 0.44, 0.32] }), 7, { lift: 0.0036 }));
  Q.push(...buckle(L.at(-2.05, 0.168, ring(0.168, -2.05) + 0.0048), L.out(-2.05), V.mul(L.side(-2.05), -1), 0.02, 7, 117, { end: 0.032, R: 0.076 }));
  // ── the elbow. Its hinge points outward: angle 0 is behind, on the point, a quarter turn on is up the arm; h from the inside (0) to the outside
  const J = limbOf(V.mad(E, L.U, -0.07), V.mad(E, L.U, 0.07), [0, 0, -1], V.mul(L.D, -1)), dr = (R0, w) => h => R0 * max(0.02, 1 - (abs(h - 0.07) / w) ** 3) ** 0.46;
  const u0 = dr(0.0655, 0.066), c0 = dr(0.0715, 0.071);
  // the lame of the upper arm is made with the upper arm: it has to be whole under the other, which slides off it as he bends, to 120° and more
  G.push(bent(J, { r: h => u0(h), mid: -0.12, half: h => 1.52 - 0.2 * (abs(h - 0.07) / 0.07) ** 2, from: 0.007, to: 0.133, roll: [0, 0, 0.0024], thick: 0.0026, corner: 0.014, solid: 0.014, bone: 7 }, { paint: { ...LIP(120 + R), slides: true } }));
  F.push(bent(J, { r: (h, q) => c0(h) + 0.0014 * noise(h * 40, q * 3 + s0, 5), mid: 0, half: h => 0.95 + 0.3 * smooth(0.04, 0.068, abs(h - 0.07)), from: 0.002, to: 0.138, roll: [0, 0, 0.003], thick: 0.003, corner: 0.012, solid: 0.012, bone: 8 }, { paint: { ...stain(PLATE(122 + R, { wear: 0.9 }), { kind: 'green', from: J.at(-0.35, 0.07, 0.078), long: 0.06, wide: 0.02, amount: 0.7 }), slides: true } }));
  // (its inside is kept as well: when the arm turns as it bends, one looks into it from above)
  // the scallop on the point: it hangs from its beak, thirteen ribs, its lip as wavy as they are
  const RIBS = 13, q1 = 0.62, Rr = 0.076, polar = (h, q) => {
    const x = h - 0.07, y = (q1 - q) * Rr;
    return [hypot(x, y), atan2(x, y)];
  }, size = f => 0.0775 * (0.72 + 0.28 * cos(f * 0.9)) + 0.0022 * abs(cos((f * RIBS) / 1.22 / 1)) - 0.012 * smooth(0.9, 1.35, abs(f));
  F.push(bent(J, { r: (h, q) => {
    const [d, f] = polar(h, q), e = size(f), t = clamp(d / e), live = smooth(1.25, 1.02, abs(f));
    return c0(h) + 0.0035 + 0.0095 * sqrt(max(0, 1 - (1.62 * t - 0.72) ** 2 * 0.62)) * smooth(-0.25, 0.3, t) + 0.0026 * (abs(cos((f * RIBS) / 1.22)) ** 0.7 - 0.55) * smooth(0.12, 0.35, t) * live + 0.0025 * smooth(0.012, 0.009, d);
  }, mid: 0, half: 1.05, from: 0.0, to: 0.14, thick: 0.02, corner: 0, solid: 0.02, bone: 8, edge: (h, q) => {
    const [d, f] = polar(h, q), ear = min(0.0165 - abs((q1 - q) * Rr - 0.004), 0.021 - abs(h - 0.07));
    return max(min(size(f) - d, (1.3 - abs(f)) * max(d, 0.004)), ear);
  } }, { paint: over(BRONZE(124 + R, { wear: 0.85, green: 0.5, polish: 0.6 }), {
    look(t, x, y, z) {
      // rings of growth, as fine as the picture will hold
      const [q, h] = J.into(x, y, z), d = polar(h, q)[0], g = sin(d * 900 + noise(x * 60, y * 60, z * 60, 4)) * smooth(0.015, 0.03, d);
      for (let i = 0; i < 3; i++) t.c[i] *= 1 + 0.09 * g;
    },
  }) }));
  // the wing at its outside, a smaller sister of the one on the knee, of steel
  const c = V.add(E, V.mul(J.D, 0.0675)), up = V.mul(L.D, -1), FAN = [up, V.cross(J.D, up), J.D], out = [], sg = V.dot(FAN[1], [0, 0, 1]) > 0 ? 1 : -1, lobe = a => abs(cos(a * 1.9));
  const front = a => atan2(cos(a), sg * sin(a)); // 0 towards the bend of the arm
  for (let i = 0; i < 56; i++) {
    const a = (i / 56) * 2 * PI - PI, f = front(a), r = lerp(0.031, 0.0345 + 0.0135 * lobe(f) ** 0.6, smooth(2.7, 1.9, abs(f)));
    out.push([cos(a) * r * 1.08, sin(a) * r]);
  }
  F.push(plate(c, out, 0.0026, { F: FAN, bow: (x, y) => {
    const r = hypot(x, y), f = front(atan2(y, x));
    return 0.007 - 3 * r * r + 0.0046 * (lobe(f) ** 0.7 - 0.6) * smooth(2.7, 1.9, abs(f)) * smooth(0.014, 0.03, r);
  }, round: 0.001, ...hard(LIP(126 + R, { wear: 1 }), 8) }));
  F.push(ball(V.mad(c, J.D, 0.0088), [0.0072, 0.0072, 0.0048], { F: FAN, ...hard(GOLD(45, { wear: 1 }), 8) }));
  // strapped in the bend
  const bend = (y, q) => fore(y, q) - 0.002;
  F.push(strap(M, bend, 0.022, 0.016, STRAP(128 + R), 8, { mid: PI / 2, half: 1.75, lift: 0.0042 }));
  Q.push(...buckle(M.at(2.0, 0.022, bend(0.022, 2.0) + 0.005), M.out(2.0), M.side(2.0), 0.016, 8, 129, { end: 0.024, R: 0.06 }));
  // ── vambrace: the inner plate first, the outer one over it, hinged in front and strapped behind, where one sees it
  const nick = [[0.098, 0.004], [0.124, 0.0026], [0.131, 0.0034], [0.168, 0.0028]].slice(R ? 0 : 1);
  const inner = (y, q) => fore(y, q) + 0.0012 + dent(y, q, 8), outer = (y, q) => fore(y, q) + 0.004 + 0.0085 * max(0, 1 - abs(q + 0.25) / 0.5) ** 1.6 * smooth(0.235, 0.15, y) - nick.reduce((m, [n, d]) => m + d * smooth(0.005, 0.0008, abs(y - n + (q + 0.25) * 0.012)) * smooth(0.2, 0.05, abs(q + 0.25)), 0) + dent(y, q, 9);
  F.push(bent(M, { r: inner, mid: PI, half: 1.66, from: q => 0.058 + 0.016 * max(0, sin(q)), to: 0.224, roll: [0.003, 0.0026, 0], flare: [0.004, 0.003, 0.02], thick: 0.003, corner: 0.004, solid: 0.016, bone: 8 }, { paint: PLATE(130 + R) }));
  F.push(bent(M, { r: outer, mid: 0, half: 1.6, from: q => 0.047 + 0.02 * max(0, sin(q)) + 0.004 * cos(q), to: q => 0.229 + 0.004 * cos(q), roll: [0.0038, 0.003, 0], flare: [0.0065, 0.003, 0.024], thick: 0.0032, corner: 0.005, solid: 0.016, bone: 8 }, { paint: rivets(wear(stain(PLATE(132 + R, { wear: 1, dents: 0.3 }), { kind: 'rust', from: [M.at(-1.6, 0.1, 0.07), M.at(-1.7, 0.18, 0.056)], long: 0.05, amount: 0.6 }), { edge: 0.8 }), { on: { round: 0.062 }, r: 0.0036, of: GOLD(8), at: [[-0.088, 0.075], [-0.088, 0.135], [-0.082, 0.212], [0.088, 0.075], [0.082, 0.212]] }) }));
  for (const y of [0.081, 0.15]) Q.push(...hinge(M, 1.6, y, outer(y, 1.6), 8, GOLD(134, { green: 0.5 }), 0.8));
  const all = (y, q) => max(outer(y, q), inner(y, q));
  for (const [y, w, q, seed] of [[0.106, 0.019, -1.95, 135], [0.192, 0.016, -1.85, 137]]) {
    const yy = y + (R ? 0.003 : 0), cl = R ? 0.003 : -0.003;
    F.push(strap(M, all, yy, w, stitches(STRAP(seed + R), { on: { round: 0.062 }, rows: [yy - w * 0.33, yy + w * 0.33], every: 0.006, thread: [0.52, 0.44, 0.32] }), 8, { climb: cl, lift: 0.0032 }));
    Q.push(...buckle(M.at(q, yy + cl * sin(q), all(yy, q) + 0.0042), M.out(q), V.mul(M.side(q), -1), w, 8, seed, { end: 0.032, R: 0.058 }));
  }
  return [G, F, Q].map(l => new Group(l, { k: 0.0008 }));
}
export { one };
export const mm = 1.7;
export const bones = B;
export const poses = { up: { 7: [0, 0, 80], 11: [-120, 0, 0] }, bent: { 7: [0, 0, -35], 8: [-95, 0, 0], 12: [-120, 0, 0] } };
export const cast = [{ name: 'shoulders', h: 0.0042, tris: 2380, tris2: 348, waste: 1.24 }, { name: 'elbows and vambraces', h: 0.0032, tris: 2520, tris2: 430, waste: 1.5 }, { name: 'buckles', h: 0.0017, tris: 600, tris2: 120, waste: 1, blocks: true }];
export default () => pair(one, cast);

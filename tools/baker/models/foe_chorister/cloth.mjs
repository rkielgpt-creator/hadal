// What is left of the habit: thick ochre wool, gathered in small deep pleats under a double girdle of rope and breaking from there into heavy folds; torn from the
// knees down into four long parts that hang on their own chains of bones (39 to 54); under it a second, rotten layer in strips. The stole of oxblood velvet lies
// over the hood round the neck, comes down beside the opened breast, is tucked behind the girdle and hangs to the knees. A hymn book on a cord at the hip.
import { Group, V, ball, bar, box, clamp, fbm, field, lerp, limb, noise, rope, smooth } from '../../sdf.mjs';
import { make, join } from '../../mesh.mjs';
import { skirt, stole, cords, band, strands, torn, meets } from '../../drape.mjs';
import { strips } from '../../strips.mjs';
import { leather, vellum, brass, wool, over } from '../../matter.mjs';
import { B, P, ROPE, LAY, dim, SH, EL, HIP, KNEE, ANK, loft } from './frame.mjs';
import { outer, pull } from './hide.mjs';
const { abs, max, min, sin, cos, hypot, sqrt, PI } = Math;

export const fine = (p, n) => (p[1] < 1.12 && p[1] > 0.5 && hypot(p[0], p[2]) < 0.09 ? 0.5 : 0.95);
// what the cloth hangs on: the body as it is, and over the shoulders the hood
const skinAt = (x, y, z) => { const [rx, rz, cz] = loft(y), Z = z - cz, k0 = hypot(x / rx, Z / rz), k1 = hypot(x / (rx * rx), Z / (rz * rz)); return k1 < 1e-6 ? -rz : (k0 * (k0 - 1)) / k1; };
const dummyParts = () => [
  field([0, 1.42, -0.02, 0.46], (x, y, z) => max(skinAt(x, y, z) - 0.004, 1.0 - y, y - 1.84) * 0.8, { bone: 3, k: 0.004 }),
  ...[1, -1].flatMap((s, i) => [ball([s * 0.112, 1.128, -0.01], [0.032, 0.036, 0.056], { bone: 1, k: 0.012 }), ball([s * 0.088, 1.098, 0.034], [0.022, 0.026, 0.022], { bone: 1, k: 0.012 }), limb(HIP[i], KNEE[i], [[0, 0.055, 0.058], [1, 0.04, 0.042]], { bone: 14 + i * 4 }), limb(KNEE[i], ANK[i], [[0, 0.04, 0.042], [1, 0.028, 0.03]], { bone: 15 + i * 4 })]),
  field([0, 1.62, -0.03, 0.6], outer, { bone: 3, k: 0.002 }),
];

// ───── the skirt. Four parts: front left, front right, back left, back right; each as long as its chain
const LONG = [0.68, 0.585, 0.84, 0.77], CHAINS = [39, 43, 47, 51].map(b => [0, 1, 2, 3].map(i => [b + i, P(b + i)])), part = u => (u < 0.25 ? 3 : u < 0.5 ? 1 : u < 0.75 ? 0 : 2);
// a frill of it stands above the rope
const FRILL = 0.034;
const rags = LONG.map((l, i) => torn(l + 0.03 + FRILL, { long: 0.3 + 0.03 * i, wide: 0.115 - 0.01 * i, gap: 0.013, holes: 6, size: 0.026, seed: 11 + i }));
const gone = (u, v, s, t) => {
  const e = min(abs(u - 0.25), abs(u - 0.5), abs(u - 0.75), u, 1 - u) * 1.9, open = (0.004 + 0.055 * smooth(0.31, 0.78, t)) * smooth(0.27, 0.35, t) * (1 + 0.5 * noise(t * 14, u * 3, 2, 6));
  return max(rags[part(u)](u, v, s, t), open - e);
};
const OCHRE = [0.27, 0.2, 0.118];
// a patch somebody sewed on, of another cloth, with large stitches
const patch = (at, w, h, turn, c) => (k, px) => {
  if (k.inside) return null;
  const a = k.s - at[0], b = k.t - at[1], x = a * cos(turn) + b * sin(turn), y = b * cos(turn) - a * sin(turn), d = min(w - abs(x), h - abs(y)) + 0.0025 * noise(x * 60, y * 60, 1, 5);
  if (d < -0.006) return null;
  const run = w - abs(x) < h - abs(y) ? y : x, on = abs(((run / 0.0115) % 1 + 1) % 1 - 0.5) < 0.27 && noise(Math.floor(run / 0.0115) * 3.1, 2, 7) > -0.55, st = on ? smooth(0.0015, 0.0007, abs(d + 0.0008 - 0.001) - 0.0028 + 0.0028 * smooth(0, 1, 1)) : 0;
  if (abs(d) < 0.0055 && on) return { a: 1, c: [0.42, 0.36, 0.25], h: 0.0017 * (1 - (d / 0.0055) ** 2), rough: 0.8 };
  return d > 0 ? { a: 0.92, c: V.mul(c, 0.85 + 0.25 * noise(x * 40, y * 40, 3, 3)), h: 0.0011, rough: 0.95 } : null;
};

// The outside of the settled skirt as one smooth solid: how far out it stands by angle and height. The stole lies on this and not on the pleats themselves,
// or it would be caught between them
const envelope = habit => {
  const NA = 48, NY = 24, Y0 = 0.56, Y1 = 1.146, far = 0.5, c = -0.01, get = (T, i, j) => T[clamp(j, 0, NY - 1) * NA + ((i + NA) % NA)];
  let T = Float32Array.from({ length: NA * NY }, (_, q) => { const a = ((q % NA) / NA) * 2 * PI, y = lerp(Y0, Y1, ((q / NA) | 0) / (NY - 1)), d = [sin(a), 0, cos(a)]; return max(0.06, far - meets(null, [habit], [d[0] * far, y, d[2] * far + c], [-d[0], 0, -d[2]])); });
  // widened and smoothed over its neighbours; but where the rope draws it in, only round the waist and not up and down
  const near = (q, f, r) => { const j0 = (q / NA) | 0, J = j0 > NY - 6 ? 0 : 1; for (let j = -J; j <= J; j++) for (let i = -1; i <= 1; i++) r = f(r, get(T, (q % NA) + i, j0 + j), 3 * (2 * J + 1)); return r; };
  T = T.map((_, q) => near(q, (r, v) => max(r, v), 0));
  for (let k = 0; k < 2; k++) T = T.map((_, q) => near(q, (r, v, n) => r + v / n, 0));
  return field([0, 0.85, 0, 0.62], (x, y, z) => {
    const u = ((Math.atan2(x, z - c) / (2 * PI) + 1) % 1) * NA, v = clamp((y - Y0) / (Y1 - Y0)) * (NY - 1), i = Math.floor(u), j = min(NY - 2, Math.floor(v)), f = u - i, g = v - j;
    return max((hypot(x, z - c) - lerp(lerp(get(T, i, j), get(T, i + 1, j), f), lerp(get(T, i, j + 1), get(T, i + 1, j + 1), f), g)) * 0.8, 0.4 - y, y - Y1);
  }, { bone: 1, k: 0.004 });
};

// ───── the stole. Its way: round the back of the neck over the hood, down both fronts outside the opened ribs, in under the rope, and over the skirt to the knees
const along = (P, s) => { let i = 0; while (i < P.length - 2 && s > V.len(V.sub(P[i + 1], P[i]))) s -= V.len(V.sub(P[++i], P[i - 1])); const d = V.sub(P[i + 1], P[i]); return [V.mad(P[i], d, clamp(s / (V.len(d) || 1))), V.norm(d)]; };
function way(body, habit) {
  const back = (x, y) => [x, y, meets(body, null, [x, y, -1], [0, 0, 1]) - 1.007], crest = (x, z) => [x, 2.0535 - meets(body, null, [x, 2.05, z], [0, -1, 0]), z];
  const front = (x, y, over) => [x, y, 1 - meets(body, over, [x, y, 1], [0, 0, -1]) + 0.007];
  const half = s => {
    const foot = s > 0 ? 0.6 : 0.68, L = [];
    for (let y = foot; y < 1.06; y += 0.065) { let f = -1; for (const e of [-0.03, 0, 0.03]) f = max(f, front(s * (lerp(0.132, 0.098, smooth(0.7, 1.05, y)) + e), y, habit)[2]); L.push([s * lerp(0.132, 0.098, smooth(0.7, 1.05, y)), y, f]); }
    for (let k = 0; k < 4; k++) for (let i = 1; i + 1 < L.length; i++) L[i][2] = max(L[i][2], (L[i - 1][2] + L[i + 1][2]) / 2);
    // under the rope and up over the frill, clear of every pleat, or it would be caught between them
    const clear = (x, y) => max(...[-0.036, -0.024, -0.012, 0, 0.012, 0.024, 0.036].map(e => front(s * (x + e), y, habit)[2])) + 0.003, c0 = clear(0.094, 1.098), c1 = max(clear(0.095, 1.12), clear(0.095, 1.134));
    L.push([s * 0.094, 1.098, max(c0, c1 - 0.012)], [s * 0.095, 1.124, c1 + 0.003], [s * 0.097, 1.148, c1 + 0.004], [s * 0.121, 1.27, 0.084]);
    for (const [x, y] of [[0.14, 1.37], [0.146, 1.45], [0.143, 1.53], [0.14, 1.6]]) { const q = front(s * x, y, null); L.push([q[0], y, max(q[2], 0.05)]); }
    // over the slope of the shoulder, and behind it falls in a bow between the blades
    L.push(front(s * 0.146, 1.67, null), front(s * 0.157, 1.72, null), crest(s * 0.166, -0.032), back(s * 0.158, 1.715), back(s * 0.126, 1.672), back(s * 0.066, 1.642));
    return L;
  };
  return [...half(1), back(0, 1.628), ...half(-1).reverse()];
}
// The signs of the order, sewn in gold thread, one at each end: the lamp and the anchor. Each is drawn in a square of 2 × 2, y downward
const seg = (x, y, ax, ay, bx, by) => { const u = bx - ax, v = by - ay, t = clamp(((x - ax) * u + (y - ay) * v) / (u * u + v * v)); return hypot(x - ax - u * t, y - ay - v * t); };
const SIGNS = [
  (x, y) => min(seg(x, y, -0.5, 0.62, 0.5, 0.62), seg(x, y, -0.42, -0.42, 0.42, -0.42), seg(x, y, -0.42, -0.42, -0.5, 0.62), seg(x, y, 0.42, -0.42, 0.5, 0.62), abs(hypot(x, y + 0.66) - 0.2) + (y > -0.5 ? 1 : 0), hypot(x, (y - 0.12) * 0.6) - 0.14),
  (x, y) => min(seg(x, y, 0, -0.5, 0, 0.75), seg(x, y, -0.36, -0.28, 0.36, -0.28), abs(hypot(x, y + 0.68) - 0.16), abs(hypot(x, y - 0.2) - 0.55) + (y < 0.3 ? 1 : 0), seg(x, y, -0.55, 0.2, -0.4, 0.42), seg(x, y, 0.55, 0.2, 0.4, 0.42)),
];
const signs = (L, c) => k => {
  if (k.inside) return null;
  for (let e = 0; e < 2; e++) {
    const R = 0.027, y = ((e ? L - k.t : k.t) - 0.085) / R, x = k.s / R;
    if (abs(x) > 1.2 || abs(y) > 1.2) continue;
    const d = SIGNS[e](x, e ? y : y) * R, a = smooth(0.0026, 0.0013, d) * smooth(-0.55, -0.15, noise(x * 3, y * 3, e, 6));
    if (a > 0) return { a, c, h: 0.0009, metal: 0.55, rough: 0.45 };
  }
  return null;
};

const COVER = seed => leather({ kind: 'black', wear: 0.7, cracks: 0.7, salt: 0.6, seed }), LEAVES = vellum({ text: 0, wash: 0.7 });
export default () => {
  const body = new Group(dummyParts());
  const habit = skirt({ body, at: [0, 1.106 + FRILL, -0.006], long: 0.87 + FRILL, full: 1.95, flare: 1.55, pipes: 27, uneven: 1.2, slope: 0.12, gap: 0.004, belts: [{ p: [0, 1.1, -0.008], wide: 0.03, gap: 0.0075 }], cloth: 'wool', stuff: { bend: 0.021 }, current: [0.03, 0, -0.05], gone, seed: 3, log: false });
  // it hangs on its chains, but what lies on a thigh goes some of the way with it, or every step would bare the leg
  const line = strands(CHAINS, { root: 1, hold: 0.1 }), four = L => { const M = new Map(); for (const [b, w] of L) M.set(b, (M.get(b) || 0) + w); const T = [...M].sort((a, b) => b[1] - a[1]).slice(0, 4), s = T.reduce((a, q) => a + q[1], 0); return T.map(([b, w]) => [b, w / s]); };
  const chain = p => { const t = 0.44 * smooth(0.015, 0.09, abs(p[0])) * smooth(1.06, 0.93, p[1]) * smooth(0.4, 0.62, p[1]); return four([...line(p).map(([b, w]) => [b, w * (1 - t)]), [p[0] > 0 ? 14 : 18, t]]); };
  // the stole lies on the hood and moves as that does; before the belly it hangs free from the breast to the rope
  const lies = p => { const t = smooth(1.33, 1.12, p[1]); return p[1] < 1.1 ? chain(p) : four([...pull([p[0], max(p[1], 1.3), p[2]]).map(([b, w]) => [b, w * (1 - t)]), [1, t]]); };
  const S = habit.mesh({ tris: 1800, tris2: 540, edge: 0.13, c: OCHRE, rough: 0.92, lay: LAY.cloth, scl: 13, lining: { c: [0.12, 0.085, 0.05], rough: 0.95, lay: LAY.cloth }, wear: 0.85, damp: 0.9, slub: 1.4, hem: 0,
    dirt: { c: [0.04, 0.045, 0.032], top: 0.44, amount: 1 }, salt: { c: [0.6, 0.58, 0.47], at: [0.43], amount: 0.42 }, bones: chain, fray: { every: 0.016, long: 0.035, wide: 0.0022, c: [0.25, 0.19, 0.11] },
    art: [patch([0.26, 0.24], 0.047, 0.058, 0.12, [0.13, 0.15, 0.14])],
    look(t, k) {
      const [x, y, z] = t.p, n = fbm(x * 9, y * 4, z * 9, 3, 31);
      // soaked, and black where it has dragged; dark in the gathers under the rope; run through with darker streaks where water goes down it
      t.c = V.mul(t.c, lerp(0.24, 1, smooth(0.36, 0.86, y + 0.22 * n)) * lerp(1, 0.62, smooth(1.03, 1.09, y)) * lerp(1, 0.62, smooth(0.05, 0.4, fbm(x * 30, y * 3, z * 30, 3, 33))));
      t.rough = max(0.8, t.rough);
      t.c = V.lerp(t.c, [0.07, 0.11, 0.06], 0.5 * smooth(0.12, 0.45, fbm(x * 14, y * 14, z * 14, 3, 35)) * smooth(0.95, 0.5, y));
    } });
  // under it a second layer, older and darker, that has gone to strips
  const rotten = wool({ c: [0.066, 0.055, 0.036], worn: 0.6, dirt: 0.8, damp: 0.6, moth: 0.6, seed: 8 }), ROT = over(rotten, { scl: 13, look(t) { t.rough = max(t.rough, 0.9); } }), rot = [];
  for (let i = 0; i < 7; i++) {
    const h = j => noise(i * 2.9, j * 3.7, 2, 17), a = ((i + 0.35 * h(1)) / 7) * 2 * PI + 0.3, w = 0.037 + 0.016 * h(2), y1 = lerp(0.3, 0.56, 0.5 + 0.5 * h(3)), out = [sin(a), 0, cos(a)], side = [cos(a), 0, -sin(a)];
    const at = (u, v) => { const y = lerp(0.93, y1, v), r = 1 + 0.05 * v + 0.05 * sin(v * 5 + i), c = [out[0] * 0.158 * r, y, out[2] * 0.108 * r - 0.012], k = w * lerp(1.1, 0.35 + 0.3 * h(4), v ** 1.6) * (u - 0.5) * 2, q = 0.012 * sin(v * 6 + i * 2); return V.add(V.mad(V.mad(c, side, k + q), out, 0.011 * cos((u - 0.5) * 5) + 0.008 * h(5) * v), [0, 0.05 * abs(u - 0.5) * v * h(6), 0]); };
    rot.push({ nu: 2, nv: 5, at, flat: (u, v) => [(u - 0.5) * 2 * w, v * (0.93 - y1)], paint: ROT, seed: i, under: 2, thick: 0.004, bones: p => chain(p), far: 14 });
  }
  const R2 = strips(rot, { tris2: 110 });

  const worn = new Group([...dummyParts(), envelope(habit)]), path = way(worn, null), gold = [0.55, 0.42, 0.2], wide = 0.076;
  // where the rope holds it, in metres along the way: it is pinned there, on the left and on the right; and a stitch on each shoulder keeps it from sliding off
  let L = 0; const tucked = [], held = [];
  for (let i = 0; i < path.length; i++) { if (i) L += V.len(V.sub(path[i], path[i - 1])); if (abs(path[i][1] - 1.098) < 1e-6) tucked.push(L); if (abs(path[i][2] + 0.032) < 1e-6) held.push(L); }
  // over the shoulders it lies flat on their slope
  const slope = p => { const e = 0.012, d = (i, h) => worn.d(...p.map((v, j) => v + (j === i ? h : 0))); return V.norm([0, 1, 2].map(i => d(i, e) - d(i, -e))); };
  const G = stole({ body: worn, path, wide, slack: 0.022, cloth: 'velvet', stuff: { bend: 0.016 }, current: [0.03, 0, 0.01], torn: { long: 0.05, wide: 0.026, seed: 4 }, log: false, fine: 0.0095,
    shape: v => wide * (1 - 0.42 * tucked.reduce((a, q) => max(a, smooth(0.11, 0.0, abs(v * L - q))), 0)) * (1 - 0.14 * smooth(0.2, 0.05, abs(v - 0.5))),
    pin: (u, v) => tucked.some(q => abs(v * L - q) < 0.014) || (abs(u - 0.5) < 0.2 && held.some(q => abs(v * L - q) < 0.016)),
    // on its right side it turns over once between breast and girdle
    face: v => { const [p, d] = along(path, v * L), q = V.sub(p, [0, min(p[1], 1.2), 0]), g = slope(p), m = V.lerp(V.norm(q), g, smooth(1.4, 1.56, p[1])), n = V.norm(V.mad(m, d, -V.dot(m, d))), b = V.cross(d, n), a = 2 * PI * smooth(tucked[1] - 0.235, tucked[1] - 0.03, v * L); return V.add(V.mul(n, cos(a)), V.mul(b, sin(a))); } });
  const st = G.mesh({ bones: lies, tris: 680, tris2: 140, c: [0.19, 0.034, 0.036], rough: 0.8, lay: LAY.velvet, scl: 12, lining: { c: [0.09, 0.022, 0.024], rough: 0.9, lay: LAY.cloth }, wear: 0.75, damp: 0.85,
      art: [band({ from: 's', at: 0.0315, wide: 0.0055, motif: 'plain', c: gold, metal: 0.6, worn: 0.85 }), band({ from: 's', at: 0.0245, wide: 0.0016, motif: 'plain', c: V.mul(gold, 0.8), metal: 0.5, worn: 1, edges: false }), signs(L, gold)],
      fray: false,
      look(t) { const [x, y, z] = t.p; t.c = V.mul(t.c, lerp(0.5, 1, smooth(0.62, 1.0, y + 0.1 * noise(x * 12, y * 8, z * 12, 4))) * (1 - 0.35 * smooth(0.1, 0.42, fbm(x * 34, y * 6, z * 34, 2, 37)))); t.rough = lerp(t.rough, 0.45, smooth(0.9, 0.6, y) * 0.5); } });

  // a fringe at both ends, half its threads gone
  const threads = [];
  for (const v of [0.004, 0.996]) for (let i = 0; i < 13; i++) {
    const q = noise(i * 3.3, v * 9, 1, 19), u = 0.06 + i * 0.073;
    if (q > 0.12) continue;
    const { p } = G.at('stole', u, v), l = 0.034 + 0.016 * q, at = (a, b) => [p[0] + (a - 0.5) * 0.0034 + 0.004 * b * b * q * 3, p[1] + 0.006 - l * b, p[2] + 0.003 * b];
    threads.push({ nu: 1, nv: 3, at, flat: (a, b) => [a * 0.003, b * l], paint: { ...ROPE(9, { r: 0.0016, c: gold }), lay: LAY.rope }, seed: i, under: 1, bones: w => chain(w), far: 2 });
  }
  const F = strips(threads, { tris2: 26 });
  // the two turns of rope the skirt is gathered under, knotted in front, three knots in each end for the three vows
  const R = 0.0096, tie = cords({ body, over: [habit, G] }, 1.1, R, { turns: 2, side: -0.42, ends: [0.47, 0.33], paint: ROPE(3, { r: R, lay: R * 7 }), bone: 1 });
  for (const q of tie.slice(3)) q.bone = q.along === undefined ? 43 : [[1, 0], [43, 0.2], [44, 0.62], [45, 1]];
  tie.slice(3).forEach((q, i) => { if (i % 3) q.bone = i < 3 ? 45 : 44; });
  const book = [
    rope([[0.118, 1.1, 0.06], [0.135, 1.06, 0.068], [0.15, 1.0, 0.064], [0.166, 0.985, 0.052]], 0.0035, { n: 8, paint: ROPE(6, { r: 0.0035 }), bone: 1, k: 0.001 }),
    // the hymn book: boards in black leather, the leaves swollen so that the clasp no longer shuts on them
    ...[0.147, 0.191].map((x, i) => box([x, 0.92, 0.04], [0.0032, 0.068, 0.048], 0.002, { paint: COVER(4 + i), bone: 39, k: 0.001, stiff: true })),
    box([0.169, 0.92, -0.0075], [0.0245, 0.068, 0.0035], 0.003, { paint: COVER(6), bone: 39, k: 0.002, stiff: true }),
    box([0.169, 0.92, 0.042], [0.0185, 0.063, 0.044], 0.003, { paint: LEAVES, bone: 39, k: 0.001, stiff: true, bump: (x, y, z) => 0.0022 * sin(x * 900 + 3 * noise(y * 20, z * 20, 1, 3)) * smooth(0.0, 0.03, z) + 0.004 * noise(x * 30, y * 14, z * 14, 5), amp: 0.007 }),
    ...[0.955, 0.885].map(y => box([0.169, y, 0.09], [0.0265, 0.0065, 0.0028], 0.0012, { paint: brass({ green: 0.75, brown: 0.6, polish: 0.2, seed: 3 }), bone: 39, k: 0.001, stiff: true })),
  ];
  dim(S, p => lerp(0.42, 1, smooth(0.6, 1.0, p[1])));
  dim(R2, () => 0.35);
  return [S, R2, st, F, make(new Group(tie), { h: 0.0032, tris: 500, tris2: 110, hue: 0, name: 'the girdle' }), make(new Group(book), { h: 0.003, tris: 190, tris2: 60, hue: 0, name: 'the book' })];
};
export const bones = B;

// The anchor of a Hollow Fathomer: his sword. The same forging as the hero's (hero/fluke.mjs), one arm of the anchor left for a guard, ring and shank for a grip;
// but it has lain below for years, and he went on using it: eaten through in two places, notched on everything, sprung out of true, cracked across and held
// together with two bands of bronze. Down the fuller on either side runs a vein of what he burns when he has light.
// The point lies at z 1.294 and the fist at 0, for the blows are reckoned from there. Y is where it cuts, X how thick it is. The broken one (stub.mjs) shares all this.
import { Group, V, TAU, ball, bar, box, clamp, cut, field, hash, lerp, limb, noise, plate, ring, rope, smooth } from '../../sdf.mjs';
import { join } from '../../mesh.mjs';
import { strips, coarse } from '../../strips.mjs';
import { barnacle, cuts, f3, growth, n3, over, shelter } from '../../matter.mjs';
import { PLATE as black, EDGE as worn, GREEN, TRIM, HIDE, ROPE, forge } from './frame.mjs';
const { abs, max, min, sin, cos, sqrt, floor, hypot, round } = Math;

// The engine's iron, as matter.mjs lays it on, has pits as large as notches and drowns them. At its finest it is only grain
export const PLATE = (...q) => ({ ...black(...q), scl: 15.6 }), EDGE = (...q) => ({ ...worn(...q), scl: 15.6 });

export const TIP = 1.294, ROOT = 0.15, fine = 0.95, FULL = [0.225, 1.0];
// ───── the blade. Half its width, drawn in behind the guard and broad toward the point; what is missing from its edges: [where, which edge, how deep, how wide]
const LINE = [[ROOT, 0.05], [0.24, 0.0475], [0.45, 0.0465], [0.7, 0.0485], [0.9, 0.0515], [1.02, 0.0535], [1.1, 0.0505], [1.17, 0.04], [1.235, 0.0235], [1.275, 0.0085], [TIP, 0.0008]];
const half = z => { let i = 0; while (i < LINE.length - 2 && z > LINE[i + 1][0]) i++; const [a, b] = [LINE[i], LINE[i + 1]]; return lerp(a[1], b[1], clamp((z - a[0]) / (b[0] - a[0]))); };
const NICKS = [[0.3, -1, 0.006, 0.015], [0.365, 1, 0.009, 0.026], [0.45, -1, 0.0055, 0.012], [0.53, 1, 0.0065, 0.014], [0.595, -1, 0.013, 0.036], [0.7, 1, 0.016, 0.044], [0.76, -1, 0.006, 0.013], [0.835, 1, 0.0075, 0.016], [0.905, -1, 0.018, 0.05], [0.985, 1, 0.0085, 0.02], [1.055, -1, 0.0065, 0.015], [1.115, 1, 0.011, 0.028], [1.19, -1, 0.005, 0.014]];
const edgeAt = Array.from({ length: 2 }, (_, k) => Float64Array.from({ length: 1200 }, (_, i) => {
  const z = ROOT - 0.02 + i * 0.001, s = k ? 1 : -1;
  let e = half(z) + 0.0016 * noise(z * 33, s * 3, 0, 5) + 0.0009 * noise(z * 110, s * 5, 0, 6);
  // a notch is a tear, steep on one side
  for (const [c, t, d, w] of NICKS) if (t === s && abs(z - c) < w) { const u = (z - c) / w; e -= d * (u < -0.15 ? smooth(-0.62, -0.15, u) : smooth(0.95, -0.15, u)); }
  return e;
}));
export const rimAt = (z, y) => { const u = clamp((z - ROOT + 0.02) * 1000, 0, 1198), i = floor(u), A = edgeAt[y > 0 ? 1 : 0]; return lerp(A[i], A[i + 1], u - i); };
export const bend = z => 0.02 * smooth(0.5, 1.25, z) ** 1.5 - 0.005 * smooth(0.2, 0.5, z) + 0.0035 * smooth(0.06, 0, abs(z - 0.62));
const THICK = z => lerp(0.0148, 0.0098, clamp((z - ROOT) / 1.05));
const HOLES = [[0.795, -0.024, 0.0115], [0.815, -0.017, 0.007], [1.06, 0.019, 0.0095]];
// break: z → where the blade ends, asked for by y
export const blade = (o, { end } = {}) => {
  const s = field([0, 0, (ROOT + TIP) / 2, 0.6], (x, y, z) => {
    const X = x - bend(z), e = rimAt(z, y) - abs(y), g = 0.021 + 0.006 * n3(z * 9, y > 0 ? 1 : 2, 0, 4), k = clamp(e / g), t = lerp(0.0016, THICK(z), sqrt(k) * 0.35 + k * 0.65) - 0.0022 * max(0, n3(x * 30, y * 34, z * 21, 6)) ** 1.5 * k;
    // the fuller
    const f = min(z - FULL[0] - 0.004, FULL[1] - z), w = 0.0088 * clamp(f / 0.02 + 0.2), hollow = f > -0.004 ? 0.0052 * smooth(w, w * 0.62, abs(y)) : 0;
    let d = abs(X) - t + hollow, q = max(-e * 0.92, ROOT - z, end ? (z - end(y, x)) * 0.8 : -1);
    for (const [c, b, r] of HOLES) q = max(q, (r + 0.0028 * n3(z * 160, y * 160, r * 900, 7) - hypot(z - c, y - b)) * 0.8);
    q += 0.0012; d += 0.0012;
    return (min(max(q, d), 0) + hypot(max(q, 0), max(d, 0)) - 0.0012) * 0.88;
  }, { k: 0.002, ...o });
  s.far = (x, y, z) => max(ROOT - 0.002 - z, z - TIP - 0.002, abs(y) - 0.06, abs(x) - 0.042, 0);
  return s;
};
// ───── matter
const BODY = PLATE(201, { rust: 0.55, pits: 1, wear: 0.6, hammer: 0.8, c: [0.29, 0.295, 0.305] });
// black slab, ground edge: whetted by nobody but what it hit
export const BLADE = over(BODY, {
  fine: (x, y, z) => { const e = rimAt(z, y) - abs(y); return e < 0.02 ? 0.00012 * n3(x * 60, y * 90, z * 900, 3) - 0.00035 * cuts(x * 9, y * 14, z * 14, 77, 0.8, 0.018) : 0; },
  look(t, x, y, z) {
    const e = rimAt(z, y) - abs(y), a = f3(x * 21, y * 30, z * 12, 31), b = n3(z * 240, y * 34, x * 20, 32), k = smooth(0.0165, 0.0115, e + a * 0.008), rust = smooth(0.0, 0.34, a + 0.25 * n3(x * 80, y * 80, z * 80, 33));
    if (k > 0) { t.c = V.lerp(t.c, V.mul(V.lerp([0.56, 0.565, 0.57], [0.3, 0.21, 0.15], rust), 1 + 0.16 * b), k * 0.85); t.rough = lerp(t.rough, 0.3 + 0.35 * rust + 0.07 * b, k); t.metal = lerp(t.metal, 1 - 0.65 * rust, k); }
    const s = smooth(0.004, 0.001, e + 0.0012 * a) * (1 - 0.6 * rust);
    t.c = V.lerp(t.c, [0.86, 0.86, 0.83], s * 0.9); t.rough = lerp(t.rough, 0.22, s); t.metal = lerp(t.metal, 1, s);
    // the fuller has never been dry
    if (z > FULL[0] && z < FULL[1] && abs(y) < 0.0105) { const f = smooth(0.0105, 0.0075, abs(y)); t.c = V.lerp(t.c, [0.07, 0.055, 0.045], f * 0.8); t.rough = lerp(t.rough, 0.5, f); t.metal *= 1 - f * 0.8; }
  },
});
export const CROWN = growth(PLATE(202, { rust: 0.5, pits: 1, wear: 0.65, hammer: 0.9 }), { weed: 0.5, barnacles: 1, crust: 0.4, worms: 0.5, size: 0.009, seed: 13, where: (x, y, z) => smooth(0.22, 0.15, z) * smooth(0.17, 0.09, abs(y)) * (0.7 + 0.5 * n3(x * 30, y * 30, z * 30, 14)) });
const BROKEN = { c: [0.36, 0.33, 0.31], rough: 0.55, metal: 0.7, lay: 3, scl: 9, fine: (x, y, z) => 0.0011 * n3(x * 240, y * 240, z * 240, 8) + 0.0016 * n3(x * 90, y * 90, z * 90, 9), look(t, x, y, z) { const r = smooth(-0.2, 0.4, f3(x * 40, y * 40, z * 40, 11) + 0.35 * shelter(t)); t.c = V.lerp([0.5, 0.48, 0.46], [0.34, 0.18, 0.1], r * 0.85); t.rough = 0.45 + 0.4 * r; t.metal = 1 - 0.85 * r; } };
export { BROKEN };
export const BAND = GREEN(203, { green: 0.6, wear: 0.95, polish: 0.35, brown: 0.5 });
// leather in a strip over cord, polished where two hands lay
const wind = (own, pitch, way) => { const q = own(), f = (way * q[0]) / TAU + q[1] / pitch; return (f - floor(f)) * pitch; }, LAP = 0.0245;
export const GRIP = over(HIDE(204, { kind: 'belt', c: [0.25, 0.155, 0.105], wear: 0.7, cracks: 0.7, salt: 0.35 }), {
  fine(x, y, z, own) { const a = wind(own, LAP, 1); return -0.0013 * smooth(0.0036, 0, a) + 0.0009 * (a / LAP) + 0.0008 * sin((own()[1] * TAU) / 0.0062); },
  look(t, x, y, z, own) { const a = wind(own, LAP, 1), worn = smooth(0.075, 0.03, abs(z + 0.005)) + 0.7 * smooth(0.06, 0.02, abs(z + 0.2)); t.c = V.lerp(t.c, [0.42, 0.28, 0.18], worn * 0.45 * smooth(-0.3, 0.4, f3(x * 24, y * 24, z * 24, 21) + 0.2)); t.rough = lerp(t.rough, 0.32, worn * 0.6); t.c = V.mul(t.c, 1 - 0.6 * smooth(0.0048, 0.0004, a)); },
});
// a link: straight sides, round ends; open: metres it has been bent apart
export const link = (c, long, wide, r, to, side, o) => { const T = V.norm(to), S = V.norm(side), p = (a, b) => V.add(c, V.add(V.mul(T, a), V.mul(S, b))), P = []; for (let i = 0; i <= 20; i++) { const f = (i / 20) * TAU, s = sin(f), q = cos(f); P.push(p(Math.sign(q) * abs(q) ** 0.72 * long, Math.sign(s) * abs(s) ** 0.8 * wide)); } return rope(P, r, { n: 26, k: 0.0008, ...o }); };
// ring, shank, grip and two links of a chain that let go
export const hilt = () => {
  const I = { paint: CROWN, k: 0.004 }, L = { paint: EDGE(205, { rust: 0.6 }), k: 0.0008 };
  return [
    limb([0, 0, -0.256], [0, 0, 0.112], [[0, 0.0182], [0.12, 0.0192], [0.32, 0.0172], [0.56, 0.0184], [0.82, 0.018], [1, 0.0195]], { paint: GRIP, k: 0.0012 }),
    ...[-0.253, -0.1165, 0.104].flatMap((z, i) => [0, 1].map(j => ring([0, 0, z + j * 0.0068 - 0.0034], 0.0198 + (i === 1 ? -0.0006 : 0), 0.0036, { to: [0.05 * j, 0.06, 1], side: [1, 0, 0], paint: ROPE(206, { r: 0.0036, tar: 0.5 }), k: 0.0008 }))),
    bar([0, 0, -0.256], [0, 0, -0.272], 0.0165, 0.0125, I), ball([0, 0, -0.278], [0.0105, 0.0155, 0.0135], I),
    ring([0, 0, -0.2965], 0.0205, 0.0056, { to: [1, 0.1, 0], ...L, paint: EDGE(207, { rust: 0.5, wear: 1 }) }),
    link([0.001, -0.0035, -0.3235], 0.0165, 0.0105, 0.0037, [0.05, -0.2, -1], [1, 0.15, 0.1], L), link([0, -0.0085, -0.3385], 0.0125, 0.009, 0.0036, [0.1, -0.5, -0.85], [0, 1, -0.5], L),
  ];
};
export const arm = (s, whole) => {
  const I = { paint: CROWN, k: 0.012 }, P = [[0, 0.02, 0.13], [0, 0.075, 0.135], [0, 0.128, 0.156], [0, 0.17, 0.196], [0, 0.197, 0.246], [0, 0.2075, 0.296]].map(([x, y, z]) => [x + (s > 0 ? 0.004 : -0.003) * (y / 0.2) ** 2, s * y, z]);
  if (!whole) return [rope(P.slice(0, 4).map((p, i) => (i === 3 ? [p[0], p[1] * 0.93, p[2] * 0.97] : p)), [0.0255, 0.024, 0.0215, 0.02], { n: 9, ...I }), cut(box([0, s * 0.182, 0.2], [0.05, 0.034, 0.05], 0.001, { to: [0.15, s * 0.86, 0.5], bump: (x, y, z) => 0.006 * noise(x * 90, y * 90, z * 90, 3) + 0.003 * noise(x * 210, y * 210, z * 210, 4), amp: 0.01, paint: BROKEN, k: 0.0015 }))];
  // the palm: a leaf of iron forged onto the arm, one corner gone
  return [rope(P, [0.0255, 0.024, 0.021, 0.0175, 0.0125, 0.0062], { n: 16, ...I }),
    plate([0, s * 0.172, 0.23], [[-0.043, -0.054], [0.034, -0.056], [0.044, -0.034], [0.047, -0.018], [0.036, 0.004], [0.022, 0.034], [0.004, 0.07], [-0.004, 0.07], [-0.017, 0.043], [-0.031, 0.026], [-0.03, 0.006], [-0.047, -0.016]].map(([a, b]) => [a * s, b]), (x, y) => 0.0056 - 0.002 * smooth(0.024, 0.045, abs(x)), { F: [[1, 0, 0], [0, s * 0.46, 0.888], [0, -0.888, s * 0.46]], round: 0.0014, bow: (x, y) => 5 * x * x, paint: CROWN, k: 0.0025 })];
};
export const crown = () => { const I = { paint: CROWN, k: 0.01 }; return [ball([0, 0, 0.128], [0.0315, 0.044, 0.035], I), box([0, 0, 0.158], [0.0215, 0.047, 0.021], 0.008, I), limb([0, 0, 0.13], [0, 0, 0.104], [[0, 0.028], [1, 0.024]], I)]; };
// the great ones among the barnacles: [y, z, side, radius], let down onto the iron
export const settle = (body, spots) => spots.flatMap(([y, z, s, r], i) => {
  let x = 0.07;
  for (let k = 0; k < 30; k++) x -= max(body.d(s * x, y, z), 0.0002) * 0.8;
  if (x < 0.006 || body.d(s * x, y, z) > 0.003) return [];
  const e = 0.001, p = [s * x, y, z], n = V.norm([0, 1, 2].map(a => body.d(...p.map((v, j) => v + (j === a ? e : 0))) - body.d(...p.map((v, j) => v - (j === a ? e : 0))))), lean = V.norm(V.add(n, [0, 0.4 * (hash(i, 6, 0, 1) - 0.5), 0.4 * (hash(i, 7, 0, 1) - 0.5)])), H = r * lerp(0.75, 1.05, hash(i, 5, 0, 1));
  return [bar(V.mad(p, n, -r * 0.3), V.mad(p, lean, H), r * 1.2, r * 0.62, { paint: barnacle({ size: r * 1.8, ribs: 2, seed: 23 + i, c: [0.45, 0.415, 0.345] }), k: 0.001 }), cut(ball(V.mad(p, lean, H + r * 0.44), [r * 0.46, r * 0.5, r * 0.3], { to: lean, side: [hash(i, 8, 0, 1) - 0.5, 0.4, 1], k: 0.0006, paint: { c: [0.2, 0.18, 0.145], rough: 0.85, lay: 2, scl: 16 } }))];
});
// what burns in the fuller: old jelly gone to amber, with cracks in it. Dark while he is
const AMBER = { c: [0.86, 0.4, 0.12], rough: 0.22, metal: 0, glow: 0.95, soft: 0.5, lay: 18, scl: 6 };
export const vein = (from, to, n = 9, body = new Group([blade({ paint: AMBER })], { k: 0.0008 })) => {
  // it lies on the bottom of the fuller, wherever that is by now
  const bed = (y, z, s) => { let x = 0.03; for (let k = 0; k < 40; k++) x -= max(body.d(bend(z) + s * x, y, z), 0) * 0.8; return bend(z) + s * (x + 0.0007); };
  const m = strips([1, -1].map(s => ({
    nu: 1, nv: n, turn: s < 0, far: 2 * n > 8 ? 6 : 4, soft: 0.4,
    at: (u, v) => { const z = lerp(from, to, v), w = 0.0056 * min(1, (1 - v) * 14 + 0.12, v * 14 + 0.12); const y = lerp(w, -w, u); return [bed(y, z, s), y, z]; },
    flat: (u, v) => [(u - 0.5) * 0.011, v * (to - from)], paint: AMBER, bones: () => [],
    last(t, u, v) { const z = v * (to - from), a = f3(z * 30, u * 2, s, 61), c = smooth(0.09, 0.02, abs(n3(z * 70, u * 2.5, s, 62))), g = 1 - (2 * u - 1) ** 2; t.c = V.mul(V.lerp([0.9, 0.42, 0.12], [1, 0.7, 0.32], clamp(g * 0.6 + a)), lerp(1, 0.25, c) * lerp(0.5, 1, g)); t.rough = 0.2 + 0.3 * c; },
  })), { shade: false, contact: false });
  for (let i = 0; i < m.lay.length; i++) { m.mat[i * 4 + 2] = 0.99; m.mat[i * 4] = 1; }
  delete m.bi; delete m.bw;
  return m;
};
export default () => {
  const B = { paint: BLADE };
  const iron = new Group([blade(B), ...crown(), ...arm(1, true), ...arm(-1, false)], { k: 0.0008 });
  // a crack across the slab, and what holds it: two bands of bronze, driven on hot and riveted
  const bands = [[0.5, 0.011], [0.567, 0.0135]].flatMap(([z, w], i) => {
    const e = max(rimAt(z, 1), rimAt(z, -1)) + 0.0032, x = bend(z);
    return [box([x, 0.0012 * (i ? 1 : -1), z], [THICK(z) + 0.0042, e, w], 0.0035, { to: [0, 1, i ? 0.05 : -0.04], side: [1, 0, 0], paint: BAND, k: 0.0008 }), ...[-0.03, 0, 0.03].flatMap(y => [1, -1].map(s => ball([x + s * (THICK(z) + 0.0044), y, z], [0.0036, 0.0062, 0.0062], { paint: BAND, k: 0.0008 })))];
  });
  const hoops = [box([0, 0, 0.1855], [0.0225, 0.0535, 0.0088], 0.004, { paint: PLATE(208, { wear: 0.8 }), k: 0.0012 }), box([0, 0, 0.207], [0.0205, 0.0515, 0.0062], 0.0035, { paint: BAND, k: 0.0012 })];
  iron.list.push(...hoops, ...bands, ...settle(iron, [[0.05, 0.126, 1, 0.0105], [0.074, 0.14, 1, 0.0078], [0.034, 0.143, 1, 0.0072], [0.06, 0.15, 1, 0.006], [-0.04, 0.13, 1, 0.009], [-0.06, 0.145, 1, 0.0065], [0.045, 0.13, -1, 0.0085], [0.1, 0.15, -1, 0.0095], [0.118, 0.158, -1, 0.0065], [0.085, 0.135, -1, 0.006]]));
  const all = new Group(iron.list, { k: 0.0008 }), hand = new Group(hilt(), { k: 0.0008 });
  return join(
    forge(all, { name: 'fluke', h: 0.0036, tris: 1300, tris2: 300, shade: hand, ao: 0.12 }),
    forge(hand, { name: 'hilt', h: 0.0028, tris: 450, tris2: 80, shade: all, ao: 0.12 }),
    vein(FULL[0] + 0.004, FULL[1] - 0.004),
  );
};

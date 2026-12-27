// The great arms: more than two metres each, an old woman's, starved and strong. For nineteen years she has lifted sleepers with them. It is anatomy drawn long: three heads of
// the deltoid under thin skin, strings of biceps with their cord standing in the crook, an elbow that is a joint, the edge of the ulna as one line down to its knob.
// The left hand is held out to you, open, as to a child. The right one has closed round the staff and does not let go. digit() and palm() make the praying hands too.
import { V, clamp, lerp, smooth, fbm, noise, ridge, TAU, P, HER, LINEN, LAY } from './frame.mjs';
import { Group, ball, bar, box, cut, field, hash, land, limb, plate, rope } from '../../sdf.mjs';
import { make, join } from '../../mesh.mjs';
import { mark } from '../../anatomy.mjs';
import { over, n3, o3, f3, stain, silver } from '../../matter.mjs';
import { coarse, strips } from '../../strips.mjs';
const { sin, cos, abs, max, min, floor, hypot, atan2, PI } = Math, D = PI / 180;

export const fine = p => (hypot(p[0]) > 1.84 ? 1.55 : abs(p[0]) > 1.1 && abs(p[0]) < 1.3 ? 1.05 : 0.9);
export const mixc = (t, c, k, rough) => { k = clamp(k); t.c = V.lerp(t.c, c, k); if (rough !== undefined) t.rough = lerp(t.rough, rough, k); };
const orth = (v, y) => V.norm(V.sub(v, V.mul(y, V.dot(v, y))));

// ───── places on an arm. X lies towards the thumb, Z towards the inside of the elbow; between elbow and wrist the forearm turns by a quarter, so that the thumb looks ahead
export function places(side) {
  const [bc, bu, bf, bh] = side > 0 ? [6, 7, 8, 9] : [10, 11, 12, 13], S = P(bu), E = P(bf), W = P(bh), Yu = V.norm(V.sub(E, S)), Yf = V.norm(V.sub(W, E)), Lu = V.len(V.sub(E, S)), Lf = V.len(V.sub(W, E));
  const Zu = orth([0, 0, 1], Yu), Xu = V.mul(V.cross(Zu, Yu), side), X0 = orth(Xu, Yf), Z0 = V.mul(V.cross(Yf, X0), side), turn = t => smooth(0.06, 0.94, t) * PI * 0.5;
  const fr = t => { const a = turn(t), c = cos(a), s = sin(a); return [V.add(V.mul(X0, c), V.mul(Z0, s)), Yf, V.sub(V.mul(Z0, c), V.mul(X0, s))]; };
  const u = (t, x, z) => V.add(V.add(V.mad(S, Yu, t * Lu), V.mul(Xu, x)), V.mul(Zu, z)), f = (t, x, z) => { const [X, , Z] = fr(t); return V.add(V.add(V.mad(E, Yf, t * Lf), V.mul(X, x)), V.mul(Z, z)); };
  // where round the forearm a place lies: [angle from the inside towards the thumb, metres down from the elbow, metres off the line]
  const round = (x, y, z) => { const q = [x - E[0], y - E[1], z - E[2]], l = V.dot(q, Yf), [X, , Z] = fr(clamp(l / Lf)); return [atan2(V.dot(q, X), V.dot(q, Z)), l, hypot(V.dot(q, X), V.dot(q, Z))]; };
  const over_ = (x, y, z) => { const q = [x - S[0], y - S[1], z - S[2]]; return [atan2(V.dot(q, Xu), V.dot(q, Zu)), V.dot(q, Yu)]; };
  return { side, bc, bu, bf, bh, S, E, W, Yu, Yf, Lu, Lf, Zu, Xu, X0, Z0, FU: [Xu, Yu, Zu], fr, u, f, round, over_ };
}

// ───── her skin, with what nineteen years of nights have done to it
export function hide(A, seed, o = {}) {
  const base = HER(seed), { E, Z0, Yf, Lf, Lu } = A, knob = V.mad(E, Z0, -0.055), marks = o.marks || [];
  // where sleepers have held on to her: four nails, side by side
  const clawed = (q, l) => {
    let h = 0, c = 0, old = 0;
    for (const [t, a, turn, long, bow, fresh] of marks) {
      const x = ((q - a + PI * 3) % TAU - PI) * 0.045, y = l - t * Lf, s = sin(turn), k = cos(turn), w = x * k + y * s, along = y * k - x * s;
      if (abs(along) > long || abs(w) > 0.055) continue;
      for (let i = 0; i < 4; i++) {
        const L = long * (0.72 + 0.28 * hash(seed, i, t * 100 | 0, 7)), d = abs(w - (i - 1.5) * 0.0165 - bow * along * along * 1.6), z = smooth(L, L * 0.35, abs(along + 0.01 * i)) * smooth(0.0038, 0.0008, d);
        if (z > c) c = z, old = 1 - fresh;
        h = max(h, z);
      }
    }
    return [h, c, old];
  };
  return {
    ...over(base, {
      fine(x, y, z) {
        const e = hypot(x - knob[0], y - knob[1], z - knob[2]), [q, l] = A.round(x, y, z), s = A.over_(x, y, z)[1];
        let h = 0;
        // too much skin for a straight elbow: it lies round it in rings, and over the point it has cracked
        if (e < 0.16) h += 0.0021 * smooth(0.16, 0.05, e) * (1 - 2 * abs(sin(l * 105 + (l > 0 ? -1 : 1) * 5 * (1 - cos(q - PI)) + 1.5 * n3(x * 18, y * 18, z * 18, seed)))) * smooth(-0.1, 0.5, -cos(q)) - 0.0012 * smooth(0.07, 0.035, e) * smooth(0.16, 0.03, abs(o3(x * 58, y * 58, z * 58, seed + 1)));
        // crepe: fine folds across, where it hangs loose
        const c = l > 0 ? l : -s;
        h += 0.0006 * n3(x * 26, y * 26, z * 26, seed + 2) * sin(c * 430 + 5 * n3(x * 15, y * 15, z * 15, seed + 3)) + 0.0006 * n3(x * 80, y * 80, z * 80, seed + 4);
        const w = l - Lf;
        if (abs(w) < 0.085) h -= 0.0013 * smooth(0.085, 0.02, abs(w)) * smooth(0.4, 0.95, sin(w * 260 + 2.5 * n3(x * 20, y * 20, z * 20, seed + 5)));
        if (marks.length && l > 0.05) { const [g, , old] = clawed(q, l); h += g * (old > 0.5 ? 0.0012 : -0.0016); }
        return h;
      },
      look(t, x, y, z) {
        const g = n3(x * 120, y * 120, z * 120, seed + 6), m = f3(x * 8, y * 8, z * 8, seed + 7), e = hypot(x - knob[0], y - knob[1], z - knob[2]), [q, l] = A.round(x, y, z);
        // violet and brown nets of old blood
        const net = abs(o3(x * 11 + 0.35 * n3(x * 20, y * 20, z * 20, seed + 11), y * 8, z * 11, seed + 12));
        mixc(t, [0.36, 0.25, 0.36], smooth(0.13, 0.02, net) * smooth(-0.3, 0.3, n3(x * 4, y * 4, z * 4, seed + 13)) * 0.4);
        mixc(t, [0.45, 0.36, 0.44], smooth(0.05, 0.5, m + 0.2 * g) * 0.3);
        // rubbed red at the elbow from kneeling at bedsides, yellow and split where the callus is
        mixc(t, [0.56, 0.31, 0.33], smooth(0.165, 0.05, e + 0.045 * m) * 0.5, 0.5);
        mixc(t, [0.7, 0.58, 0.46], smooth(0.056, 0.026, e + 0.02 * m) * 0.6, 0.7);
        mixc(t, [0.28, 0.09, 0.09], smooth(0.075, 0.03, e) * smooth(0.09, 0.015, abs(o3(x * 58, y * 58, z * 58, seed + 1))) * 0.85, 0.45);
        // the crook: thin, blue
        if (l > -0.1 && l < 0.14) mixc(t, [0.4, 0.37, 0.52], smooth(0.12, 0.02, abs(l - 0.01)) * smooth(0.2, 0.85, cos(q)) * 0.4);
        if (marks.length && l > 0.05) { const [, k, old] = clawed(q, l); if (k > 0) mixc(t, old > 0.5 ? [0.82, 0.74, 0.74] : [0.34, 0.1, 0.12], k * 0.85, 0.34); }
        if (o.look) o.look(t, x, y, z, { g, m, l, q });
      },
    }),
    soft: 0.6, lay: LAY.skin, scl: 11, is: base.is,
  };
}

// ───── the arm above the wrist, as shapes
export function flesh(A, SK) {
  const { S, E, W, Yu, Yf, Xu, X0, Z0, FU, u, f, fr, bc, bu, bf, bh } = A, U = [], F = [], pu = { paint: SK, bone: bu }, pf = { paint: SK, bone: bf };
  // the two bones of the forearm bow away from each other and from the ruler
  const g = (t, x, z) => f(t, x + 0.012 * sin(PI * clamp(t)), z - 0.014 * sin(PI * clamp(t)));
  // ── upper arm
  U.push(limb(u(-0.14, -0.02, 0), E, [[0, 0.055, 0.06], [0.16, 0.066, 0.07], [0.42, 0.052, 0.057], [0.7, 0.043, 0.047], [0.9, 0.042, 0.039], [1, 0.05, 0.042]], { side: Xu, ...pu, bone: [[bc, 0], [bu, 0.13], [bu, 0.93], [bf, 1.09]], k: 0.02 }));
  U.push(ball(u(-0.015, 0.014, 0), 0.075, { ...pu, k: 0.03 }), ball(u(-0.055, 0.066, 0.006), [0.03, 0.036, 0.034], { F: FU, paint: SK, bone: bc, k: 0.016 }));
  // three heads that run together in a point on the outside of the arm
  for (const [x, z, wx, wz, t0] of [[0.07, 0.004, 0.041, 0.034, -0.05], [0.034, 0.062, 0.036, 0.034, -0.045], [0.03, -0.064, 0.037, 0.035, -0.045]]) U.push(rope([u(t0, x * 0.86, z * 1.02), u(0.08, x * 1.08, z * 1.08), u(0.22, x * 0.98 + 0.004, z * 0.72), u(0.44, 0.052, z * 0.14)], [wx * 0.72, wx, wx * 0.78, 0.009], { n: 10, ...pu, k: 0.011 }));
  // biceps: two strings and their cord into the crook, with the flat one that runs off to the inside
  U.push(ball(u(0.55, 0.014, 0.044), [0.028, 0.3, 0.036], { F: FU, ...pu, k: 0.014 }), ball(u(0.53, -0.022, 0.04), [0.026, 0.29, 0.034], { F: FU, ...pu, k: 0.012 }));
  U.push(rope([u(0.78, 0, 0.056), u(0.9, 0.001, 0.056), f(0.03, 0.006, 0.05), f(0.09, 0.014, 0.036)], [0.013, 0.0095, 0.0085, 0.006], { n: 8, ...pu, bone: [[bu, 0], [bu, 0.5], [bf, 1]], k: 0.008 }), rope([u(0.84, -0.008, 0.052), f(0.0, -0.03, 0.042), f(0.09, -0.046, 0.02)], [0.008, 0.007, 0.004], { n: 6, ...pu, bone: [[bu, 0], [bf, 1]], k: 0.012 }));
  U.push(ball(u(0.76, 0.036, 0.016), [0.02, 0.2, 0.032], { F: FU, ...pu, k: 0.014 }), ball(u(0.3, -0.03, 0.026), [0.024, 0.2, 0.026], { F: FU, ...pu, k: 0.018 }));
  // triceps: long, outer and deep head, and the flat cord that holds the elbow
  U.push(ball(u(0.42, -0.03, -0.044), [0.036, 0.34, 0.043], { F: FU, ...pu, k: 0.016 }), ball(u(0.42, 0.034, -0.045), [0.031, 0.24, 0.036], { F: FU, ...pu, k: 0.012 }), ball(u(0.72, -0.034, -0.02), [0.022, 0.2, 0.03], { F: FU, ...pu, k: 0.014 }));
  U.push(rope([u(0.6, 0.002, -0.054), u(0.78, 0, -0.05), u(0.95, -0.002, -0.054)], [0.011, 0.016, 0.018], { n: 6, ...pu, k: 0.01 }));
  // skin that has nothing in it any more hangs from the back of the arm
  U.push(ball(V.add(u(0.5, -0.046, -0.03), V.mul(Xu, -0.014)), [0.032, 0.24, 0.0135], { F: [V.norm(V.add(Xu, V.mul(A.Zu, 0.7))), Yu, V.norm(V.sub(A.Zu, V.mul(Xu, 0.7)))], ...pu, k: 0.03, bump: (x, y, z) => 0.008 * n3(x * 15, y * 15, z * 15, bu + 3), amp: 0.009 }));
  // the lower end of the upper arm: two knobs, the inner one sharper, and the ridges down to them
  for (const [s, x, r] of [[1, 0.053, 0.0225], [-1, -0.058, 0.0245]]) U.push(bar(u(0.78, s * 0.03, -0.004), u(0.97, x * 0.95, -0.003), 0.009, 0.019, { ...pu, k: 0.012 }), ball(u(0.99, x, -0.004), [r, r * 1.25, r * 1.1], { F: FU, ...pu, k: 0.009 }));
  // ── forearm
  F.push(limb(E, W, [[0, 0.047, 0.044], [0.12, 0.053, 0.049], [0.3, 0.047, 0.042], [0.55, 0.034, 0.03], [0.8, 0.03, 0.0235], [1, 0.037, 0.026]], { side: X0, ...pf, bone: [[bu, -0.02], [bf, 0.06], [bf, 0.94], [bh, 1.02]], k: 0.018 }));
  // brachioradialis: from well above the elbow, over the outer knob, to the thumb side of the wrist
  F.push(rope([u(0.74, 0.046, 0.014), V.add(V.mad(E, X0, 0.064), V.mul(Z0, 0.022)), g(0.14, 0.058, 0.024), g(0.36, 0.038, 0.022), g(0.66, 0.028, 0.012), g(0.97, 0.034, 0.004)], [0.01, 0.0215, 0.0275, 0.0175, 0.0085, 0.006], { n: 18, ...pf, bone: [[bu, 0], [bu, 0.15], [bf, 0.3], [bf, 1]], k: 0.013 }));
  F.push(rope([V.add(V.mad(E, X0, 0.062), V.mul(Z0, -0.004)), g(0.16, 0.055, -0.008), g(0.4, 0.03, -0.016), g(0.72, 0.02, -0.018), g(1.0, 0.014, -0.024)], [0.014, 0.0235, 0.015, 0.0075, 0.0058], { n: 14, ...pf, k: 0.009 }));
  F.push(ball(g(0.22, 0.02, -0.046), [0.026, 0.25, 0.028], { to: V.sub(g(0.55, 0.002, -0.026), g(0, 0.036, -0.036)), side: X0, ...pf, k: 0.01 }), ball(g(0.22, -0.016, -0.046), [0.022, 0.24, 0.025], { to: V.sub(g(0.55, -0.02, -0.024), g(0, -0.002, -0.05)), side: X0, ...pf, k: 0.009 }));
  // flexors: a slanting one across the crook, then strings that thin out into the cords of the wrist
  F.push(rope([V.add(V.mad(E, X0, -0.054), V.mul(Z0, 0.012)), g(0.1, -0.022, 0.046), g(0.26, 0.016, 0.036), g(0.42, 0.028, 0.02)], [0.013, 0.02, 0.017, 0.007], { n: 10, ...pf, k: 0.011 }));
  F.push(rope([V.add(V.mad(E, X0, -0.056), V.mul(Z0, 0.004)), g(0.15, -0.036, 0.034), g(0.36, -0.012, 0.034), g(0.62, 0.006, 0.026), g(0.84, 0.014, 0.0275), g(1.02, 0.014, 0.029)], [0.014, 0.0225, 0.018, 0.0085, 0.0072, 0.0068], { n: 16, ...pf, k: 0.008 }));
  F.push(rope([V.add(V.mad(E, X0, -0.058), V.mul(Z0, -0.002)), g(0.16, -0.05, 0.016), g(0.38, -0.034, 0.024), g(0.62, -0.012, 0.0255), g(0.84, -0.003, 0.0285), g(1.02, -0.004, 0.03)], [0.013, 0.021, 0.0165, 0.008, 0.007, 0.0062], { n: 16, ...pf, k: 0.008 }));
  F.push(rope([V.add(V.mad(E, X0, -0.054), V.mul(Z0, -0.016)), g(0.18, -0.052, -0.01), g(0.42, -0.04, 0.008), g(0.7, -0.026, 0.016), g(1.0, -0.026, 0.02)], [0.013, 0.02, 0.0155, 0.0085, 0.0075], { n: 14, ...pf, k: 0.009 }));
  // the hollow between the two bones, on both sides
  F.push(cut(rope([g(0.5, 0.004, -0.044), g(0.7, 0.0, -0.036), g(0.9, 0.0, -0.036)], [0.003, 0.0095, 0.0085], { n: 8 }), { k: 0.02 }), cut(rope([g(0.55, 0.012, 0.043), g(0.72, 0.014, 0.04), g(0.88, 0.024, 0.034)], [0.003, 0.008, 0.006], { n: 7 }), { k: 0.016 }));
  // the edge of the ulna, one long line from the elbow to the knob at the wrist, and the end of the radius
  F.push(rope([V.mad(E, Z0, -0.054), g(0.1, -0.016, -0.05), g(0.32, -0.034, -0.03), g(0.62, -0.032, -0.014), g(0.86, -0.03, -0.014), g(0.965, -0.034, -0.018)], [0.02, 0.0125, 0.0112, 0.0105, 0.0115, 0.0135], { n: 18, ...pf, k: 0.008 }), rope([g(0.6, 0.026, -0.006), g(0.82, 0.027, -0.004), g(0.985, 0.036, -0.002)], [0.006, 0.0108, 0.0165], { n: 7, ...pf, k: 0.011 }));
  F.push(ball(g(0.968, -0.034, -0.023), [0.0205, 0.025, 0.02], { F: fr(0.97), ...pf, k: 0.006 }), ball(g(0.99, 0.038, 0.0), [0.0185, 0.026, 0.021], { F: fr(1), ...pf, k: 0.008 }));
  // the elbow: the hook of the ulna over the end of the humerus, a dimple at each side of it
  F.push(ball(V.mad(E, Z0, -0.048), [0.0255, 0.036, 0.029], { F: [X0, Yf, Z0], ...pf, k: 0.012 }), ball(V.mad(V.mad(E, Z0, -0.05), Yu, -0.022), [0.021, 0.026, 0.021], { F: FU, ...pf, bone: [[bf, 0], [bf, 1]], k: 0.012 }));
  const gu = new Group(U, { k: 0.018 }), gf = new Group([...F, ...[1, -1].map(s => cut(ball(V.add(V.mad(E, X0, s * 0.031), V.mul(Z0, -0.064)), [0.0085, 0.024, 0.012], { F: [X0, Yf, Z0] }), { k: 0.018 }))], { k: 0.014 }), both = new Group([gu, gf]), v = [];
  // veins as thick as a finger lie on all that
  const VEIN = { ...SK, look(t, x, y, z, own) { SK.look(t, x, y, z, own); mixc(t, [0.3, 0.32, 0.5], 0.42, 0.3); } };
  const lay = (pts, out, r, b, n = 14) => v.push(rope(pts.map(p => V.mad(land(both, p, out, 0.16), out, -r * 0.35)), r, { n, paint: VEIN, bone: b, k: 0.0065 }));
  const j = (i, k) => (hash(bu, i, k, 61) - 0.5) * 0.022, way = (fn, L) => L.map(([t, x, z], i) => fn(t, x + j(i, L.length), z));
  lay(way(u, [[0.36, 0.03, 0.04], [0.48, 0.034, 0.05], [0.6, 0.026, 0.05], [0.72, 0.032, 0.05], [0.84, 0.022, 0.05], [0.95, 0.03, 0.04]]), V.norm(V.add(A.Zu, V.mul(Xu, 0.8))), 0.0056, bu);
  lay(way(u, [[0.5, -0.04, 0.02], [0.64, -0.045, 0.02], [0.8, -0.04, 0.03], [0.94, -0.03, 0.04]]), V.norm(V.add(A.Zu, V.mul(Xu, -1.3))), 0.005, bu);
  lay(way(f, [[0.06, 0.0, 0.05], [0.16, 0.02, 0.05], [0.27, 0.004, 0.05], [0.4, 0.016, 0.04], [0.53, 0.0, 0.04], [0.68, 0.012, 0.03]]), fr(0.35)[2], 0.0052, bf, 20);
  lay(way(f, [[0.27, 0.004, 0.05], [0.36, -0.016, 0.04], [0.5, -0.02, 0.04], [0.66, -0.014, 0.03], [0.8, -0.018, 0.03]]), fr(0.5)[2], 0.0044, bf, 16);
  lay(way(f, [[0.3, -0.02, -0.05], [0.45, -0.004, -0.04], [0.58, -0.016, -0.04], [0.72, 0.006, -0.04], [0.86, -0.002, -0.04], [0.98, 0.008, -0.04]]), V.mul(fr(0.7)[2], -1), 0.005, bf, 18);
  return { shapes: [gu, gf, ...v], both, veins: VEIN };
}

// ───── hands. A frame: X towards the thumb, Y on along the hand, N out of its back
export const seat = (W, X, Y, N) => (x, y, n) => V.add(V.add(V.mad(W, X, x), V.mul(Y, y)), V.mul(N, n));
// one finger through its four points J, as thick as R at each; up: roughly out of the back of its first bone. o: bone, knuckle (how much its joints are swollen), pads, wide
export function digit(J, R, up, SK, o = {}) {
  const { bone, knuckle = 1, pads = 1, flat = 1, seed = 1 } = o, G = [], d = [0, 1, 2].map(i => V.norm(V.sub(J[i + 1], J[i]))), l = [0, 1, 2].map(i => V.len(V.sub(J[i + 1], J[i]))), fx = V.norm(V.cross(d[0], up)), dor = d.map(q => V.norm(V.cross(orth(fx, q), q))), at = (i, a, x, n) => V.add(V.add(V.mad(J[i], d[i], a), V.mul(fx, x)), V.mul(dor[i], n));
  // creases inside each joint, folds of loose skin on the back of it
  const L = [], line = (c, n, w, h, col, half) => L.push({ p: [V.mad(c, fx, half), V.mad(c, fx, -half)], n, w, h, c: V.lerp([1, 1, 1], col, o.tint === undefined ? 0.8 : o.tint), deep: 0.05 });
  for (const i of [1, 2]) {
    const r = R[i], b = V.norm(V.add(dor[i - 1], dor[i]));
    for (const e of [-0.95, -0.4, 0.12, 0.62]) line(at(i, e * r, 0, 0), b, 0.0021, -0.0011 * (o.old || 1), [0.8, 0.66, 0.68], r * (0.95 - 0.3 * abs(e)));
    for (const e of [-0.12, 0.32]) line(at(i, e * r, 0, 0), V.mul(b, -1), 0.0019, -0.0014, [0.74, 0.55, 0.56], r * 1.1);
  }
  line(at(0, l[0] * 0.3, 0, 0), V.mul(dor[0], -1), 0.0021, -0.0013, [0.76, 0.58, 0.58], R[0] * 1.1);
  const Q = mark(SK, L), p = { paint: Q, bone };
  for (let i = 0; i < 3; i++) {
    const r = R[i], s = R[i + 1], m = (r + s) / 2;
    G.push(limb(J[i], J[i + 1], [[0, r * 0.98, r * 0.92], [0.45, m * (0.9 - 0.1 * knuckle + 0.06), m * 0.84 * flat], [1, s * 0.98, s * 0.92]], { side: fx, ...p, k: 0.005 }));
    // the bone's own head: broad from side to side, two knobs with a groove for the cord between them
    if (i) {
      G.push(ball(at(i, -r * 0.06, 0, r * 0.1), [r * (0.98 + 0.13 * knuckle), r * 1.02, r * (0.9 + 0.1 * knuckle)], { F: [fx, d[i], dor[i]], ...p, k: 0.006 }));
      for (const x of [-1, 1]) G.push(ball(at(i, -r * 0.22, x * r * 0.62, r * 0.34), r * (0.42 + 0.12 * knuckle), { ...p, k: 0.006 }));
    }
    // flesh on the inside of each bone
    if (i < 2 && pads) G.push(ball(at(i, l[i] * (i ? 0.52 : 0.58), 0, -m * 0.3), [m * 0.84, l[i] * 0.33, m * 0.78 * pads], { F: [fx, d[i], dor[i]], ...p, k: 0.008 }));
    if (!i) G.push(rope([at(0, 0, 0, r * 0.95), at(0, l[0] * 0.5, 0, m * 0.82), at(0, l[0] * 0.96, 0, s * 1.02)], [r * 0.2, m * 0.17, s * 0.2], { n: 5, ...p, k: 0.005 }));
  }
  const r3 = R[3], end = V.mad(J[3], d[2], -r3 * 0.7);
  G.push(ball(V.mad(end, dor[2], -r3 * 0.16), [r3 * 1.0, r3 * 1.35, r3 * 0.9], { F: [fx, d[2], dor[2]], ...p, k: 0.006 }));
  return { g: G, d, dor, fx, at, l, end: J[3], paint: Q };
}
// black horn, grown long, polished by use: lines run down it, it is brown where light gets through
export const CLAW = seed => ({
  c: [0.085, 0.07, 0.085], rough: 0.17, soft: 0.2, lay: LAY.ivory, scl: 7,
  fine: (x, y, z, own) => { const q = own(); return 0.0005 * sin(q[0] * 9 + 2 * n3(x * 30, y * 30, z * 30, seed)) + 0.0006 * n3(x * 60, y * 60, z * 60, seed + 1) * smooth(0.05, 0, q[1]); },
  look(t, x, y, z, own) { const q = own(), k = n3(x * 45, y * 45, z * 45, seed + 2); mixc(t, [0.26, 0.17, 0.14], smooth(0.05, 0.13, q[1] + 0.02 * k) * 0.55, 0.22); mixc(t, [0.4, 0.35, 0.36], smooth(0.35, 0.9, t.edge) * 0.35, 0.12); mixc(t, [0.05, 0.035, 0.045], smooth(0.02, 0.0, q[1]) * 0.8, 0.5); },
});
// a claw on the end of a finger f, so long, and how far it bends in
export const claw = (f, r, long, bend, bone, paint) => { const { d, dor, end } = f, o = (a, n) => V.add(V.mad(end, d[2], a), V.mul(dor[2], n)); return rope([o(-r * 2.1, r * 0.42), o(-r * 0.4, r * 0.66), o(long * 0.4, r * 0.42 - long * bend * 0.12), o(long * 0.74, -long * bend * 0.4), o(long, -long * bend * 0.86)], [r * 0.5, r * 0.78, r * 0.62, r * 0.36, r * 0.07], { n: 12, paint, bone, k: 0.0014, stiff: true }); };

// the palm: K the roots of the fingers from the forefinger out, [x, y, n]; T the root of the thumb and its first joint
function palm(H, K, T, SK, bone, F, o = {}) {
  const [X, Y, N] = F, G = [], p = { paint: SK, bone }, mid = V.mul(K.reduce((a, k) => V.add(a, k), [0, 0, 0]), 1 / 4), wide = (K[0][0] - K[3][0]) / 2, h = q => H(...q), t = o.thick || 0.02;
  const slope = V.norm(V.sub(h(mid), H(0, 0, 0))), out = orth(N, slope), FP = [X, slope, out];
  const W3 = K[0][0] - K[3][0], pl = (L, w = 0.0024, d = -0.0021) => ({ p: L.map(([a, b]) => H(K[3][0] + a * W3, b * mid[1], b * mid[2] - 0.022)), n: V.mul(out, -1), w, h: d, c: [0.72, 0.5, 0.52], deep: 0.05 });
  p.paint = mark(SK, [pl([[0.98, 0.78], [0.72, 0.84], [0.4, 0.82], [-0.02, 0.7]]), pl([[1.02, 0.66], [0.66, 0.62], [0.32, 0.5], [0.04, 0.36]]), pl([[0.98, 0.64], [0.66, 0.5], [0.5, 0.26], [0.56, 0.02]]), pl([[0.42, 0.8], [0.44, 0.5], [0.4, 0.24]], 0.002, -0.0012), pl([[0.1, 0.62], [0.16, 0.44]], 0.002, -0.0012), pl([[0.86, 0.04], [0.5, 0.0], [0.12, 0.04]]), pl([[0.86, -0.06], [0.5, -0.1], [0.12, -0.06]])]);
  G.push(limb(H(o.lean || 0, -0.05, -0.002), h(V.lerp([0, 0, 0], mid, 0.9)), [[0, 0.036, 0.0255], [0.25, 0.041, 0.027], [0.6, wide * 0.98, t * 1.02], [1, wide * 1.08, t * 0.86]], { side: X, ...p, bone: [[o.fore, -0.12], [bone, 0.2], [bone, 1]], k: 0.014 }));
  // the four long bones, a cord over each, a hollow between each two
  K.forEach((k, i) => {
    const a = [k[0] * 0.34, 0.02, 0.014], r = o.r[i];
    G.push(rope([h(a), h(V.add(V.lerp(a, k, 0.55), [0, 0, 0.004])), h(V.add(k, [0, -0.006, 0]))], [0.011, 0.0105, r * 0.95], { n: 6, ...p, k: 0.01 }), ball(h(V.add(k, [0, -0.002, 0.003])), [r * 1.12, r * 1.2, r * 1.08], { F: FP, ...p, k: 0.008 }));
    const top = q => V.mad(h(q), out, 0);
    G.push(rope([top([k[0] * 0.26, 0.0, 0.027]), top(V.add(V.lerp([k[0] * 0.3, 0.02, 0.018], k, 0.5), [0, 0, 0.0145])), top(V.add(k, [0, -0.012, r * 1.02]))], [0.0045, 0.0048, 0.0042], { n: 7, ...p, k: 0.0055 }));
    // the pad under each root
    G.push(ball(h(V.add(k, [0, -0.026, -0.012])), [r * 1.05, 0.024, r * 0.8], { F: FP, ...p, k: 0.012 }));
    if (i < 3) { const m = V.lerp(k, K[i + 1], 0.5); G.push(cut(rope([h(V.add(V.lerp([m[0] * 0.5, 0.03, 0.01], m, 0.3), [0, 0, 0.026])), h(V.add(V.lerp([m[0] * 0.5, 0.03, 0.01], m, 0.86), [0, 0, 0.0245]))], [0.004, 0.0085], { n: 5 }), { k: 0.012 })); }
  });
  // the ball of the thumb, and the edge of the hand opposite
  const [A, M] = T;
  G.push(limb(h(A), h(M), [[0, 0.026, 0.023], [0.45, 0.0255, 0.0225], [1, 0.0175, 0.017]], { side: X, ...p, k: 0.016 }), ball(h(V.add(V.lerp(A, M, 0.35), [-0.012, 0.0, -0.006])), [0.028, 0.045, 0.02], { F: FP, ...p, k: 0.016 }));
  G.push(limb(H(-0.026, 0.012, -0.006), h(V.add(V.lerp([0, 0, 0], K[3], 0.86), [-0.004, 0, -0.01])), [[0, 0.02, 0.021], [0.5, 0.0195, 0.021], [1, 0.013, 0.015]], { side: X, ...p, k: 0.016 }));
  return { G, FP, slope, out, h };
}

// ── the left one, open, half closed round nothing. A bar of four centimetres along Z fits into it (she takes the staff in both hands for her heaviest blows)
export const AXIS = [2.09, 1.9, 0.06];
function open(A, SK) {
  const { W, bh, bf } = A, X = [0, 0, 1], Y = V.norm([AXIS[0] - W[0], AXIS[1] - W[1], 0]), N = V.norm(V.cross(X, Y)), H = seat(W, X, Y, N), r = [0.0172, 0.0178, 0.0172, 0.0152];
  const K = [[0.056, 0.21, 0.068], [0.018, 0.226, 0.074], [-0.021, 0.214, 0.0725], [-0.055, 0.19, 0.066]], long = [0.335, 0.365, 0.342, 0.285], bend = [[7, 33, 50], [10, 39, 60], [13, 45, 71], [8, 50, 84]], out = [11, 2, -8, -19];
  const tips = [], claws = [], G = [], roots = [];
  K.forEach((k, i) => {
    const a = out[i] * D, J = [H(...k)]; let p = k;
    [0.45, 0.3, 0.25].forEach((q, j) => { const b = bend[i][j] * D, L = long[i] * q; p = V.add(p, [sin(a) * cos(b) * L, cos(a) * cos(b) * L, -sin(b) * L]); J.push(H(...p)); });
    const f = digit(J, [r[i], r[i] * 0.86, r[i] * 0.72, r[i] * 0.6], N, SK, { bone: bh, knuckle: 1.7, pads: 0.85, old: 1.5, seed: i });
    G.push(new Group(f.g, { k: 0.007 }));
    claws.push(claw(f, r[i] * 0.72, [0.1, 0.118, 0.11, 0.088][i], 0.42, bh, CLAW(20 + i)));
    tips.push(f); roots.push(f);
  });
  const T = [[0.034, 0.03, -0.006], [0.098, 0.118, -0.036], [0.158, 0.226, -0.078], [0.196, 0.322, -0.12]], th = digit([H(...T[1]), H(...T[2]), H(...T[3]), H(0.2065, 0.35, -0.133)], [0.0182, 0.0168, 0.0132, 0.0125], V.norm(V.add(V.mul(X, 0.75), V.mul(N, 0.5))), SK, { bone: bh, knuckle: 1.5, pads: 0.9, old: 1.4 });
  const pm = palm(H, K, T, SK, bh, [X, Y, N], { r, fore: bf });
  // webs between the roots, as on something that swims: skin stretched from bone to bone, its edge drawn in
  const skinOver = (a, b, back, r) => pm.G.push(rope([a, V.mad(V.lerp(a, b, 0.5), Y, -back), b], [r * 1.25, r, r * 1.25], { n: 6, paint: SK, bone: bh, k: 0.0095 }));
  for (let i = 0; i < 3; i++) [0.004, 0.02, 0.037, 0.053].forEach((d, j) => skinOver(roots[i].at(0, d + 0.006, 0, -0.003), roots[i + 1].at(0, d + 0.006, 0, -0.003), 0.006 + 0.005 * j, 0.0052 - 0.0005 * j));
  [0.3, 0.46, 0.62, 0.78, 0.93].forEach((q, j) => skinOver(H(...V.lerp(T[0], T[1], q)), H(...V.lerp([0.024, 0.05, 0.016], [K[0][0] + 0.006, K[0][1], K[0][2] - 0.006], q)), 0.004 + 0.0055 * j, 0.0068 - 0.0004 * j));
  tips.push(th); claws.push(claw({ ...th, d: [0, 0, th.d[1]], dor: [0, 0, th.dor[1]], end: th.at(1, V.len(V.sub(H(...T[3]), H(...T[2]))) + 0.012, 0, 0) }, 0.0135, 0.092, 0.35, bh, CLAW(25)));
  G.push(new Group(th.g.filter((_, i) => i < 9), { k: 0.007 }));
  return { shapes: [new Group(pm.G, { k: 0.012 }), ...G], claws, tips: tips.map(t => t.end), H, N, X, Y, K, pm };
}

// ── the right one, a fist. about(a, r, x): round the staff; 0 lies under the back of the hand, and it goes on the way the fingers do
export const STAFF = [-2.055, 1.945, 0.075];
function fist(A, SK) {
  const { W, bh, bf } = A, X = [0, 0, 1], Y = V.norm([STAFF[0] - W[0], STAFF[1] - W[1], 0]), N = V.norm(V.cross(Y, X)), H = seat(W, X, Y, N), c = V.dot(V.sub(STAFF, W), Y), r = [0.0178, 0.0183, 0.0178, 0.0163];
  const about = (a, d, x) => [x, c + sin(a * D) * d, cos(a * D) * d], x0 = [0.0815, 0.0455, 0.0095, -0.0255], G = [], claws = [], tips = [];
  const turn = [[0, 78, 153, 219], [5, 91, 165, 228], [0, 85, 160, 225], [-11, 71, 147, 214]], far = [[0.0745, 0.073, 0.069, 0.0605], [0.0785, 0.0765, 0.071, 0.061], [0.0755, 0.074, 0.0695, 0.06], [0.0705, 0.0695, 0.0665, 0.059]]; // the knuckles stand in a bow, the middle one foremost
  const K = x0.map((x, i) => about(turn[i][0], far[i][0], x));
  x0.forEach((x, i) => {
    const f = digit(turn[i].map((a, j) => H(...about(a, far[i][j], x - 0.0014 * j * (i - 1.2)))), [r[i], r[i] * 0.93, r[i] * 0.84, r[i] * 0.74], N, SK, { bone: bh, knuckle: 1.15, pads: 0.85, old: 1.5, seed: i + 5 });
    G.push(new Group(f.g, { k: 0.0028 }));
    claws.push(claw(f, r[i] * 0.78, [0.05, 0.046, 0.052, 0.042][i], -0.1, bh, CLAW(30 + i)));
    tips.push(f);
  });
  const T = [[0.046, 0.034, -0.006], about(262, 0.099, 0.112), about(213, 0.1035, 0.104), about(163, 0.1015, 0.07)], q = V.norm(V.sub(H(...T[3]), H(...T[2]))), th = digit([H(...T[1]), H(...T[2]), H(...T[3]), V.mad(H(...T[3]), q, 0.02)], [0.0185, 0.0175, 0.0145, 0.013], V.norm(V.sub(H(...T[1]), H(T[1][0] - 0.05, c, 0))), SK, { bone: bh, knuckle: 1.5, pads: 0.9, old: 1.4 });
  const pm = palm(H, K, T, SK, bh, [X, Y, N], { r, fore: bf, lean: 0 });
  pm.G.push(ball(H(...V.lerp(V.lerp(T[0], T[1], 0.7), V.lerp([0.02, 0.05, 0.016], K[0], 0.7), 0.5)), [0.02, 0.045, 0.02], { F: [N, Y, X], paint: SK, bone: bh, k: 0.016 }));
  tips.push(th); claws.push(claw({ ...th, d: [0, 0, th.d[1]], dor: [0, 0, th.dor[1]], end: V.mad(H(...T[3]), q, 0.012) }, 0.0135, 0.042, 0.1, bh, CLAW(35)));
  G.push(new Group(th.g.filter((_, i) => i < 9), { k: 0.007 }));
  return { shapes: [new Group(pm.G, { k: 0.011 }), ...G], claws, tips: tips.map(t => t.end), H, N, X, Y, K, pm, bar: cut(bar(H(-0.2, c, 0), H(0.3, c, 0), 0.0408, 0.0408), { k: 0.002 }) };
}

// veins over the back of a hand, laid on whatever is there
const veins = (Q, whole, L, paint, bone, r = 0.0042) => L.map(l => rope(l.map(p => V.mad(land(whole, Q.H(p[0], p[1], p[1] * 0.33 + 0.05), Q.pm.out, 0.12), Q.pm.out, -r * 0.3)), r, { n: 10, paint, bone, k: 0.005 }));

// the last joints have gone the way of frostbite: black, then violet, then a red line where the living flesh has drawn back
const frost = (tips, far) => (t, x, y, z, { g, m }) => {
  let d = 9;
  for (const p of tips) d = min(d, hypot(x - p[0], y - p[1], z - p[2]));
  const e = d + 0.012 * m + 0.004 * g;
  mixc(t, [0.42, 0.22, 0.34], smooth(far * 2.3, far * 1.2, e) * 0.6);
  mixc(t, [0.36, 0.09, 0.12], smooth(far * 1.45, far * 1.15, e) * 0.5, 0.35);
  mixc(t, [0.075, 0.055, 0.085], smooth(far * 1.2, far * 0.75, e) * 0.93, 0.38);
};

function great(side) {
  const A = places(side), left = side > 0, tips = [];
  let Q;
  const SK = hide(A, left ? 21 : 34, {
    marks: left ? [[0.1, 2.5, 0.2, 0.06, 0.4, 0]] : [[0.46, 0.35, 0.16, 0.12, 0.7, 0], [0.34, 2.2, -0.2, 0.13, -0.5, 1], [0.66, -1.5, 0.12, 0.1, 0.4, 0], [0.22, -0.7, 0.3, 0.09, 0.6, 1]],
    look(t, x, y, z, k) {
      if (!tips.length) return;
      // the palm is paler than the back, raw with lye along its edge
      const a = hypot(x - A.W[0], y - A.W[1], z - A.W[2]), n = (x - A.W[0]) * Q.N[0] + (y - A.W[1]) * Q.N[1] + (z - A.W[2]) * Q.N[2];
      if (left && a < 0.27) mixc(t, [0.84, 0.7, 0.7], smooth(0.004, -0.02, n - a * 0.3) * smooth(0.27, 0.2, a) * smooth(0.0, 0.05, a) * 0.6);
      frost(tips, left ? 0.062 : 0.021)(t, x, y, z, k);
    },
  });
  const F = flesh(A, SK);
  Q = left ? open(A, SK) : fist(A, SK);
  tips.push(...Q.tips);
  for (const g of Q.shapes) { g.amp = max(g.amp || 0, 0.012); }
  const whole = new Group(Q.shapes), V1 = veins(Q, whole, left ? [[[0.02, 0.02], [0.034, 0.08], [0.028, 0.13], [0.038, 0.18]], [[-0.03, 0.0], [-0.022, 0.07], [-0.036, 0.12], [-0.034, 0.18]], [[-0.022, 0.07], [0.0, 0.11], [0.028, 0.13]]] : [[[0.03, 0.02], [0.05, 0.07], [0.062, 0.13], [0.068, 0.17]], [[-0.02, 0.0], [0.0, 0.07], [0.02, 0.12], [0.028, 0.17]], [[0.0, 0.07], [-0.016, 0.11], [-0.012, 0.16]]], F.veins, A.bh);
  const body = new Group([...F.shapes, ...Q.shapes, ...V1, ...(Q.bar ? [Q.bar] : [])], { k: 0.014 });
  const m = make(body, { name: left ? 'left arm' : 'right arm', h: 0.0055, tris: 2100, tris2: 320, edge: 0.062, hue: 0, ao: 0.3, melt: 0.045, reach: 0.008 });
  coarse(m, 0.042, 235, { sticks: true });
  const n = make(new Group(Q.claws, { k: 0.0008 }), { name: 'claws', h: 0.0028, tris: 140, tris2: 34, hue: 0, reach: 0.004, shade: body });
  return [m, n, left ? wound(A, F.both) : keepsakes(A, F.both)];
}

// ───── what is tied round them
// how thick the arm is under a bandage: angle round it (0 inside of the elbow, on towards the thumb), metres down
function girthOf(g, at, from, to) {
  const n = 28, m = 26, T = [];
  for (let j = 0; j <= m; j++) for (let i = 0; i < n; i++) { const { c, X, Z } = at(lerp(from, to, j / m)), q = (i / n) * TAU, out = V.add(V.mul(Z, cos(q)), V.mul(X, sin(q))); T.push(V.len(V.sub(land(g, V.mad(c, out, 0.02), out, 0.1), c))); }
  return (q, l) => { const a = ((q / TAU) % 1 + 1) % 1 * n, b = clamp((l - from) / (to - from)) * m, i = floor(a), j = min(m - 1, floor(b)), u = a - i, v = b - j, k = (i + 1) % n; return lerp(lerp(T[j * n + i % n], T[j * n + k], u), lerp(T[(j + 1) * n + i % n], T[(j + 1) * n + k], u), v); };
}
const on = A => ({ fore: l => { const [X, , Z] = A.fr(l / A.Lf); return { c: V.mad(A.E, A.Yf, l), X, Z }; }, upper: l => ({ c: V.mad(A.S, A.Yu, l), X: A.Xu, Z: A.Zu }) });
const LIN = (seed, o) => ({ ...LINEN(seed, o), lay: LAY.cloth, scl: 14 });
// a nurse's bandage: the roll is turned over at each round, so that the edges run together in one line like the bones of a herring. It has been wrung out a thousand times
function wound(A, g) {
  const at = on(A).fore, from = 0.135, to = 0.985 * A.Lf, R = girthOf(g, at, from, to), pitch = 0.058, Q = 0.62, L = [];
  const turn = (q, l) => { const a = Math.atan2(sin(q - Q), cos(q - Q)); return (l + 0.052 * (1 - abs(a) / PI) ** 1.25) / pitch + a / TAU; }, laid = (q, l) => { const f = turn(q, l), k = f - floor(f), a = Math.atan2(sin(q - Q), cos(q - Q)); return 0.0024 + 0.0036 * k + 0.0016 * smooth(0.3, 0.02, abs(a)) * smooth(0.5, 1, k); };
  const nv = 12, B = (l, w) => (l > to - 0.11 ? [[A.bf, 1 - 0.55 * smooth(to - 0.09, to + 0.01, l)], [A.bh, 0.55 * smooth(to - 0.09, to + 0.01, l)]] : [[A.bf, 1]]);
  L.push({ nu: 11, nv, closed: true, at: (u, v) => { const q = u * TAU + Q, l = lerp(from, to, v), end = v === 0 || v === 1, { c, X, Z } = at(l), r = R(q, l) + (end ? -0.004 : 0.0098 + 0.001 * sin(l * 40)); return V.add(c, V.add(V.mul(Z, cos(q) * r), V.mul(X, sin(q) * r))); }, vs: Array.from({ length: nv + 1 }, (_, i) => (i === 0 ? 0 : i === nv ? 1 : 0.004 + 0.992 * (i - 1) / (nv - 2))),
    flat: (u, v) => [u * 0.27, lerp(from, to, v)], paint: LIN(51, { dirt: 0.12, salt: 0.1, damp: 0.3 }), turn: false, under: 0, bones: (p, u, v) => B(lerp(from, to, v)), seed: 51,
    fine: (x, l, u) => laid(u * TAU + Q, l) + 0.0007 * n3(x * 60, l * 90, 1, 5) + 0.0009 * n3(x * 22, l * 30, 1, 6),
    last(t, u, v, s, [x, l]) {
      const q = u * TAU + Q, f = turn(q, l), k = f - floor(f), a = Math.atan2(sin(q - Q), cos(q - Q)), m = f3(x * 16, l * 11, floor(f) * 1.7, 8), g = n3(x * 150, l * 150, 1, 9);
      t.c = V.lerp([0.76, 0.75, 0.7], [0.56, 0.56, 0.58], clamp(0.35 + 0.9 * m)); mixc(t, [0.3, 0.27, 0.28], smooth(0.1, 0.0, k) * 0.85); mixc(t, [0.88, 0.87, 0.82], smooth(0.86, 0.97, k) * 0.6); mixc(t, [0.36, 0.33, 0.33], smooth(0.05, 0.01, abs(a)) * 0.45);
      // one place where it has come through, dried, and come through again
      const d = hypot((((u + 0.62) % 1) - 0.5) * 0.27, l - 0.44) * (1 + 0.28 * n3(x * 16, l * 16, 3, 7)), ring = (r, w) => smooth(w, w * 0.3, abs(d - r));
      mixc(t, [0.52, 0.36, 0.26], smooth(0.07, 0.05, d) * 0.42); mixc(t, [0.4, 0.2, 0.15], max(ring(0.067, 0.0045), ring(0.047, 0.0038) * 0.9, smooth(0.034, 0.014, d)) * 0.78); mixc(t, [0.22, 0.07, 0.07], smooth(0.022, 0.004, d) * 0.75);
      t.rough = 0.8 + 0.1 * g;
    } });
  // its end, tucked in under the elbow and pinned there, and what is left over of it
  const p0 = at(0.17), q1 = PI + 0.5, o1 = V.add(V.mul(p0.Z, cos(q1)), V.mul(p0.X, sin(q1))), a0 = V.mad(p0.c, o1, R(q1, 0.17) + 0.011), side = V.norm(V.cross(A.Yf, o1)), dn = V.norm([o1[0], o1[1] - 0.8, o1[2] * 0.6]);
  const tail = [V.mad(a0, side, -0.05), a0, V.add(V.mad(a0, side, 0.034), V.mul(o1, 0.006)), V.add(V.mad(a0, side, 0.052), V.mul(dn, 0.07)), V.add(V.mad(a0, side, 0.045), V.mul(dn, 0.155)), V.add(V.mad(a0, side, 0.062), V.mul(dn, 0.245))];
  L.push(tape(tail, 0.05, v => V.lerp(o1, side, smooth(0.35, 0.6, v)), () => [[A.bf, 1]], LIN(52, { dirt: 0.1 }), 52, { nv: 8 }));
  // the pin: a rib of a fish, its eye drilled
  const PIN = { c: [0.8, 0.74, 0.6], rough: 0.4, lay: LAY.bone, scl: 9 }, pa = V.add(V.mad(a0, A.Yf, -0.045), V.mul(o1, 0.0075)), pb = V.add(V.mad(a0, A.Yf, 0.055), V.add(V.mul(o1, 0.0055), V.mul(side, 0.012)));
  L.push(rod([pa, V.mad(V.lerp(pa, pb, 0.5), o1, 0.006), pb], [0.0062, 0.0036, 0.0012], PIN, A.bf, o1, 53));
  return strips(L, { tris2: 60, contact: false });
}
// a strip of cloth along points, w wide, facing out(v)
export const tape = (pts, w, out, bones, paint, seed, o = {}) => {
  const n = 24, C = Array.from({ length: n + 1 }, (_, i) => spline(pts, i / n)), at = v => { const k = clamp(v) * n, i = min(n - 1, floor(k)); return V.lerp(C[i], C[i + 1], k - i); }, long = C.slice(1).reduce((s, p, i) => s + V.len(V.sub(p, C[i])), 0);
  return { nu: o.nu || 2, nv: o.nv || 6, at: (u, v) => { const p = at(v), d = V.norm(V.sub(at(v + 0.04), at(v - 0.04))), N = orth(out(v), d), x = V.cross(d, N), f = (u - 0.5) * w * (o.wide ? o.wide(v) : 1); return V.add(V.mad(p, x, f), V.mul(N, (o.curl === undefined ? 0.004 : o.curl) * (1 - (2 * u - 1) ** 2) + 0.003 * sin(v * 9 + seed + u * 2))); }, flat: (u, v) => [(u - 0.5) * w, v * long], paint, seed, under: 2, thick: 0.0032, bones, turn: o.turn,
    fine: (x, y) => 0.0012 * n3(x * 40, y * 9, seed, seed) + 0.0007 * n3(x * 150, y * 30, seed, seed + 1) + 0.0008 * smooth(0.0045, 0.0025, w / 2 - abs(x)), last(t, u, v, s, F) { mixc(t, [0.34, 0.31, 0.3], smooth(0.2, -0.4, n3(F[0] * 40, F[1] * 9, seed, seed)) * 0.5); mixc(t, [0.3, 0.27, 0.26], smooth(0.95, 1, v) * 0.6); if (o.last) o.last(t, F[0], F[1], v); } };
};
const spline = (pts, t) => { const m = pts.length - 1, u = clamp(t) * m, k = min(floor(u), m - 1), f = u - k, p = j => pts[clamp(j, 0, m)], [a, b, c, d] = [p(k - 1), p(k), p(k + 1), p(k + 2)]; return [0, 1, 2].map(q => 0.5 * (2 * b[q] + (c[q] - a[q]) * f + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * f * f + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * f * f * f)); };
// a thin round thing along points
export const rod = (pts, r, paint, bone, up, seed, o = {}) => ({ nu: o.nu || 3, nv: o.nv || 3, closed: true, at: (u, v) => { const p = spline(pts, v), d = V.norm(V.sub(spline(pts, v + 0.03), spline(pts, v - 0.03))), N = orth(up, d), x = V.cross(d, N), k = v * (r.length - 1), i = min(r.length - 2, floor(k)), R = lerp(r[i], r[i + 1], k - i), a = u * TAU; return V.add(V.mad(p, N, cos(a) * R), V.mul(x, sin(a) * R)); }, flat: (u, v) => [u * 0.03, v * 0.12], own: (x, y) => [x / 0.03 * TAU, y, 0.004], paint, seed, under: 0, turn: true, bones: () => [[bone, 1]], ...o.more });
// round her right arm, what two sleepers gave her: the hem of a shirt and the hem of a frock, knotted together; and round the wrist a child's plaited bracelet with a tag of tin
function keepsakes(A, g) {
  const L = [], up = on(A).upper, a = 0.5 * A.Lu, R = girthOf(g, up, a - 0.05, a + 0.06), q0 = 0.55;
  const STRIPE = { ...LIN(54, { c: [0.6, 0.62, 0.66], dirt: 0.2 }) }, FROCK = { ...LIN(55, { c: [0.72, 0.6, 0.44], dirt: 0.2 }) }, blue = (t, x, y) => mixc(t, [0.2, 0.25, 0.42], smooth(0.0022, 0.0012, abs(((x + 0.5) % 0.0095) - 0.0047)) * 0.8), dots = (t, x, y) => { const u = ((x + 0.5) / 0.015 % 1) - 0.5, v = ((y + 0.5) / 0.017 % 1) - 0.5; mixc(t, [0.55, 0.16, 0.17], smooth(0.34, 0.2, hypot(u, v)) * 0.8); };
  for (const [dl, tl, P0, pat, w, s] of [[0, 0.2, STRIPE, blue, 0.036, 54], [0.022, -0.15, FROCK, dots, 0.032, 55]]) L.push({ nu: 12, nv: 2, at: (u, v) => { const q = u * TAU + q0, l = a + dl + (v - 0.5) * w + 0.05 * tl * sin(q + s), { c, X, Z } = up(l), r = R(q, l) + 0.0065 + 0.0042 * (v === 0.5 ? 1 : 0.2) + (dl ? 0.004 : 0); return V.add(c, V.add(V.mul(Z, cos(q) * r), V.mul(X, sin(q) * r))); }, flat: (u, v) => [(v - 0.5) * w, u * 0.38], paint: P0, turn: true, under: 0, seed: s, bones: () => [[A.bu, 1]], fine: (x, y) => 0.0016 * n3(x * 90, y * 9, s, 3) + 0.0008 * n3(x * 160, y * 60, s, 4), last(t, u, v, sd, F) { pat(t, F[0], F[1]); mixc(t, [0.25, 0.22, 0.22], smooth(0.3, -0.4, n3(F[0] * 90, F[1] * 9, s, 3)) * 0.5); } });
  const { c, X, Z } = up(a + 0.012), o = V.add(V.mul(Z, cos(q0)), V.mul(X, sin(q0))), k = V.mad(c, o, R(q0, a) + 0.014), sd = V.norm(V.cross(o, A.Yu)), Y = A.Yu, B = () => [[A.bu, 1]], pt = (x, y, n) => V.add(V.add(V.mad(k, sd, x), V.mul(Y, y)), V.mul(o, n));
  L.push(tape([pt(0, 0, 0.002), pt(0.045, -0.03, 0.022), pt(0.088, -0.022, 0.016), pt(0.08, 0.012, 0.004), pt(0.03, 0.006, 0.006), pt(0, 0, 0.004)], 0.03, v => V.add(o, V.mul(Y, 0.9 * cos(v * PI))), B, STRIPE, 56, { nu: 1, nv: 6, last: blue }), tape([pt(0, 0, 0.004), pt(-0.045, -0.024, 0.024), pt(-0.08, -0.006, 0.016), pt(-0.066, 0.022, 0.003), pt(-0.026, 0.008, 0.006), pt(0, 0, 0.004)], 0.028, v => V.add(o, V.mul(Y, 0.9 * cos(v * PI))), B, FROCK, 57, { nu: 1, nv: 6, last: dots }));
  L.push(tape([pt(0, 0, 0.004), pt(0.02, 0.05, 0.01), pt(0.034, 0.1, -0.002), pt(0.026, 0.15, 0.004)], 0.031, () => o, B, STRIPE, 58, { nu: 1, nv: 4, last: blue }), tape([pt(0, 0, 0.004), pt(-0.026, 0.045, 0.011), pt(-0.028, 0.095, 0.0), pt(-0.046, 0.13, 0.004)], 0.028, () => o, B, FROCK, 59, { nu: 1, nv: 4, last: dots }));
  L.push(rod([pt(-0.016, -0.004, 0.006), pt(0, 0, 0.011), pt(0.016, 0.006, 0.006)], [0.009, 0.0135, 0.009], STRIPE, A.bu, o, 60, { nu: 5, nv: 2 }));
  // the bracelet: three strands of wool, plaited by somebody of seven
  const fo = on(A).fore, l0 = 0.925 * A.Lf, r = girthOf(g, fo, l0 - 0.02, l0 + 0.02), W3 = [[0.55, 0.16, 0.18], [0.72, 0.6, 0.3], [0.3, 0.42, 0.5]], rr = 0.0088;
  const mid = q => { const { c, X, Z } = fo(l0 + 0.008 * sin(q + 1)), R0 = r(q, l0) + 0.0058; return V.add(c, V.add(V.mul(Z, cos(q) * R0), V.mul(X, sin(q) * R0))); };
  L.push({ nu: 4, nv: 12, closed: true, at: (u, v) => { const q = v * TAU, p = mid(q), d = V.norm(V.sub(mid(q + 0.05), mid(q - 0.05))), out = orth(V.sub(p, fo(l0).c), d), s = V.cross(d, out), b = u * TAU; return V.add(V.mad(p, out, cos(b) * rr * 0.75), V.mul(s, sin(b) * rr)); }, flat: (u, v) => [u * TAU, v * 0.25], paint: { c: [0.5, 0.4, 0.4], rough: 0.9, lay: LAY.rope, scl: 12 }, under: 0, seed: 61, bones: () => [[A.bf, 1]], turn: true,
    fine: (b, y) => { let h = 0; for (let i = 0; i < 3; i++) { const w = sin(y * 160 + (i * TAU) / 3), z = cos(y * 320 + (i * 2 * TAU) / 3); h = max(h, (0.0021 + 0.0012 * z) * smooth(0.95, 0.2, abs(sin(b) - w * 0.62) * 2.2)); } return h; },
    last(t, u, v, s, [b, y]) { let h = 0, w = 0; for (let i = 0; i < 3; i++) { const k = (0.0021 + 0.0012 * cos(y * 320 + (i * 2 * TAU) / 3)) * smooth(0.95, 0.2, abs(sin(b) - sin(y * 160 + (i * TAU) / 3) * 0.62) * 2.2); if (k > h) h = k, w = i; } t.c = V.lerp(W3[w], [0.42, 0.38, 0.38], 0.35); mixc(t, [0.12, 0.09, 0.09], smooth(0.0016, 0.0004, h) * 0.8); t.rough = 0.9; } });
  const tq = 2.5, tp = mid(tq), to = V.norm(V.sub(tp, fo(l0).c)), tx = V.norm(V.cross(A.Yf, to)), TAG = { ...silver({ tarnish: 0.8, seed: 62 }), lay: LAY.brass, scl: 6 };
  L.push({ nu: 2, nv: 2, at: (u, v) => V.add(V.mad(V.mad(tp, to, 0.0105 + 0.003 * (1 - (2 * u - 1) ** 2)), tx, (u - 0.5) * 0.032), V.mul(A.Yf, 0.006 + v * 0.045)), flat: (u, v) => [(u - 0.5) * 0.034, v * 0.045], paint: TAG, under: 2, thick: 0.003, seed: 62, bones: () => [[A.bf, 0.6], [A.bh, 0.4]], fine: (x, y) => 0.0009 * smooth(0.004, 0.0028, min(0.017 - abs(x), y, 0.045 - y)) - 0.0008 * (y > 0.014 && y < 0.033 && abs(x) < 0.011 && n3(x * 420, floor(y * 105) * 7, 1, 3) > 0.05 ? 1 : 0), last(t, u, v, s, [x, y]) { if (y > 0.014 && y < 0.033 && abs(x) < 0.011 && n3(x * 420, floor(y * 105) * 7, 1, 3) > 0.05) mixc(t, [0.08, 0.08, 0.08], 0.7); if (hypot(x, y - 0.006) < 0.0028) t.c = [0.02, 0.02, 0.02]; } });
  return strips(L, { tris2: 60, contact: false });
}

export default () => join(...great(1), ...great(-1));

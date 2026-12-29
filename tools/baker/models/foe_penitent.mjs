// The Slag Penitent. Somebody walked in circles through the Foundry until the floor had grown over them. The back is all clinker. The front is what is left.
import { Group, cut, land } from '../sdf.mjs';
import { make } from '../mesh.mjs';
import { LAY, M, TAU, V, ball, bar, clamp, fbm, frame, hash, lerp, limb, mix, noise, ring, rope, smooth, stain } from './_parts.mjs';
const { sin, cos, abs, max, min, PI } = Math;

// 0 root · 1 pelvis · 2 belly · 3 chest · 4 neck · 5 head · 6 jaw · 7-9 left arm · 10-12 right arm · 13-15 left leg · 16-18 right leg · 19-24 the plates down the back, tail first · 25-28 the chain
const bones = [[0, 0, 0, -1], [0, 0.9, -0.02, 0], [0, 1.06, -0.03, 1], [0, 1.24, -0.05, 2], [0, 1.44, 0.0, 3], [0, 1.52, 0.05, 4], [0, 1.52, 0.09, 5]];
for (const s of [1, -1]) bones.push([s * 0.21, 1.37, -0.01, 3], [s * 0.34, 1.12, -0.05, bones.length], [s * 0.37, 0.87, 0.05, bones.length + 1]);
for (const s of [1, -1]) bones.push([s * 0.1, 0.87, -0.01, 1], [s * 0.14, 0.49, 0.05, bones.length], [s * 0.145, 0.09, -0.01, bones.length + 1]);
const SPINE = [[0.8, -0.11, 1], [0.93, -0.17, 1], [1.07, -0.2, 2], [1.21, -0.215, 3], [1.34, -0.2, 3], [1.46, -0.13, 4]];
for (const [y, z, p] of SPINE) bones.push([0, y, z, p]);
for (let i = 0; i < 4; i++) bones.push([-0.145, 0.13 - 0.035 * i, -0.06 - 0.085 * i, i ? bones.length - 1 : 17]);

// colours. Slag is never one black: it has a bloom of rust, a skin of blue glass where it ran, and white ash in its hollows
const slag = { c: [0.062, 0.054, 0.053], rough: 0.68, lay: LAY.slag, scl: 4.5, tone: stain(0.9, 6, 3), bump: (x, y, z) => 0.012 * fbm(x * 13, y * 13, z * 13, 3, 5) + 0.007 * smooth(0.1, 0.5, noise(x * 31, y * 31, z * 31, 2)), amp: 0.02 };
const glassy = mix(slag, { c: [0.045, 0.05, 0.062], rough: 0.22, scl: 6, bump: (x, y, z) => 0.006 * noise(x * 12, y * 7, z * 12, 4), amp: 0.007 });
const skin = { c: [0.17, 0.1, 0.075], rough: 0.62, soft: 0.35, lay: LAY.skin, scl: 7, tone: stain(0.8, 11, 8), bump: (x, y, z) => 0.0035 * noise(x * 38, y * 24, z * 38, 7), amp: 0.004 };
const raw = { c: [0.3, 0.075, 0.045], rough: 0.4, soft: 0.6, lay: LAY.flesh, scl: 8, tone: stain(0.6, 16, 5) };
const ember = { c: [1, 0.36, 0.07], rough: 0.6, glow: 1, lay: LAY.slag, scl: 7 };
const rag = { c: [0.08, 0.062, 0.05], rough: 0.92, lay: LAY.wool, scl: 7, tone: stain(0.6, 12, 4) };

export default () => {
  const L = [], B = (a, b, t0 = 0, t1 = 1) => [[a, t0], [b, t1]];
  // ───── what is left of them: ribs, a belly drawn in to the spine, long thin limbs
  L.push(limb([0, 0.88, -0.02], [0, 1.2, -0.02], [[0, 0.125, 0.085], [0.35, 0.095, 0.062], [0.7, 0.115, 0.08], [1, 0.14, 0.1]], { paint: skin, k: 0.03, bone: [[1, 0], [2, 0.45], [3, 1]] }));
  L.push(limb([0, 1.14, -0.03], [0, 1.4, -0.03], [[0, 0.135, 0.1], [0.5, 0.16, 0.115], [0.85, 0.165, 0.09], [1, 0.12, 0.07]], { paint: skin, k: 0.03, bone: [[2, 0], [3, 0.3]] }));
  L.push(limb([0, 1.36, -0.03], [0, 1.5, 0.02], [[0, 0.075, 0.07], [0.5, 0.052, 0.055], [1, 0.05, 0.052]], { paint: skin, k: 0.03, bone: B(3, 4) }));
  // the breast is burnt through. Behind the ribs something is still being melted
  L.push(cut(ball([0.0, 1.215, 0.09], [0.088, 0.115, 0.085], { k: 0.02, paint: raw, bone: 3 })));
  L.push(ball([0, 1.215, 0.0], [0.092, 0.115, 0.05], { paint: { ...ember, bump: (x, y, z) => 0.012 * noise(x * 40, y * 40, z * 40, 3), amp: 0.014 }, bone: 3, k: 0.004 }));
  for (const s of [1, -1]) for (let i = 0; i < 6; i++) {
    const y = 1.33 - i * 0.041, w = [0.1, 0.122, 0.134, 0.138, 0.134, 0.122][i], open = i < 4 ? 0.028 : 0.045 + 0.02 * i, dr = 0.02 + 0.01 * i;
    L.push(rope([[s * w * 0.98, y + 0.02, -0.03], [s * w * 0.94, y + 0.004, 0.045], [s * w * 0.62, y - dr * 0.5, 0.092], [s * open, y - dr, 0.104 - (i > 3 ? 0.012 : 0)]], [0.012, 0.0125, 0.0115, 0.0095], { n: 14, paint: mix(skin, { c: [0.13, 0.075, 0.055] }), k: 0.009, bone: i > 4 ? 2 : 3 }));
  }
  L.push(rope([[0, 1.345, 0.082], [0, 1.27, 0.1], [0, 1.19, 0.096]], [0.017, 0.013, 0.009], { n: 10, paint: mix(skin, { c: [0.13, 0.075, 0.055] }), k: 0.01, bone: 3 }));
  for (const s of [1, -1]) L.push(rope([[s * 0.02, 1.36, 0.075], [s * 0.1, 1.385, 0.06], [s * 0.19, 1.385, 0.0]], [0.012, 0.0125, 0.017], { n: 10, paint: skin, k: 0.014, bone: 3 }));
  // hips, and a rag of what they came in
  for (const s of [1, -1]) L.push(ball([s * 0.095, 0.93, 0.02], [0.045, 0.06, 0.05], { paint: skin, bone: 1, k: 0.03 }));
  L.push(limb([0, 0.95, 0], [0, 0.82, 0.0], [[0, 0.135, 0.095], [0.5, 0.142, 0.105], [1, 0.12, 0.09]], { paint: rag, k: 0.012, bone: 1 }));
  for (let i = 0; i < 13; i++) {
    const a = (i / 13) * TAU + 0.2, l = 0.13 + 0.17 * hash(i, 2, 4), x = sin(a) * 0.128, z = cos(a) * 0.098, leg = x > 0 ? 13 : 16;
    L.push(limb([x, 0.88, z], [x * 1.18, 0.88 - l, z * 1.25], [[0, 0.034, 0.009], [0.6, 0.03, 0.007], [1, 0.012, 0.004]], { side: [cos(a), 0, -sin(a)], paint: mix(rag, { c: i % 3 ? rag.c : [0.12, 0.07, 0.04] }), k: 0.006, bone: [[1, 0], [leg, 0.85]] }));
  }
  L.push(rope([[0.13, 0.955, 0.0], [0.07, 0.945, 0.098], [-0.07, 0.94, 0.1], [-0.135, 0.955, 0.0], [-0.07, 0.96, -0.1], [0.07, 0.96, -0.1], [0.13, 0.955, 0.0]], 0.0115, { n: 40, paint: mix(M.rope, { c: [0.14, 0.1, 0.06] }), k: 0.003, bone: 1 }));
  // ───── legs
  for (const [s, b] of [[1, 13], [-1, 16]]) {
    const [A, K, W] = [bones[b], bones[b + 1], bones[b + 2]].map(q => q.slice(0, 3));
    L.push(limb(A, K, [[0, 0.064, 0.07], [0.4, 0.052, 0.058], [0.85, 0.036, 0.042], [1, 0.038, 0.045]], { paint: skin, k: 0.03, bone: [[1, -0.05], [b, 0.15], [b, 0.85], [b + 1, 1.1]] }));
    L.push(limb(K, W, [[0, 0.038, 0.044], [0.28, 0.037, 0.05], [0.75, 0.024, 0.03], [1, 0.027, 0.032]], { paint: skin, k: 0.02, bone: [[b, -0.06], [b + 1, 0.1], [b + 1, 0.92], [b + 2, 1.05]] }));
    L.push(ball(V.add(K, [0, 0.005, 0.03]), [0.033, 0.04, 0.026], { paint: skin, k: 0.012, bone: b + 1 }));
    // starved down to the cords
    const cord = (a, c, e, r1, bo) => L.push(rope([a, c, e], [r1 * 0.7, r1, r1 * 0.6], { n: 12, paint: skin, k: 0.011, bone: bo }));
    cord([A[0] + s * 0.03, 0.83, 0.05], [K[0] + s * 0.012, 0.68, 0.078], [K[0], 0.53, 0.082], 0.0125, b);
    cord([A[0] - s * 0.02, 0.8, 0.045], [K[0] - s * 0.026, 0.66, 0.066], [K[0] - s * 0.016, 0.53, 0.078], 0.011, b);
    cord([K[0] + s * 0.024, 0.55, -0.0], [K[0] + s * 0.03, 0.47, -0.012], [K[0] + s * 0.018, 0.4, -0.02], 0.008, b + 1);
    cord([K[0], 0.45, 0.082], [K[0] + s * 0.004, 0.3, 0.062], [W[0], 0.13, 0.026], 0.0095, b + 1);
    cord([W[0], 0.25, -0.03], [W[0], 0.15, -0.05], [W[0], 0.07, -0.056], 0.0095, b + 1);
    // feet that have walked on hot floors for years: crusted soles, toes grown together
    L.push(limb([W[0], 0.055, -0.055], [W[0] + s * 0.018, 0.034, 0.15], [[0, 0.036, 0.042], [0.5, 0.042, 0.038], [0.85, 0.05, 0.026], [1, 0.044, 0.02]], { side: [1, 0, 0], paint: skin, k: 0.02, bone: b + 2 }));
    for (let i = 0; i < 4; i++) L.push(ball([W[0] + s * (0.05 - 0.027 * i), 0.022, 0.163 - 0.011 * i], [0.0145, 0.015, 0.024], { paint: skin, k: 0.006, bone: b + 2 }));
    L.push(limb([W[0], 0.014, -0.07], [W[0] + s * 0.02, 0.012, 0.16], [[0, 0.05, 0.016], [0.5, 0.054, 0.015], [1, 0.054, 0.012]], { side: [1, 0, 0], paint: slag, k: 0.01, bone: b + 2 }));
    // shin and thigh have taken a crust, on the outside
    for (let i = 0; i < 15; i++) {
      const t = 0.12 + 0.72 * hash(i, b, 3), hi = i < 7, P = hi ? V.lerp(A, K, t) : V.lerp(K, W, t * 0.9), a = (s > 0 ? 0.4 : PI - 0.4) + 1.9 * (hash(i, b, 4) - 0.5);
      L.push(ball(V.add(P, [cos(a) * 0.036, 0, -sin(a) * 0.036]), [0.017 + 0.019 * hash(i, b, 5), 0.026 + 0.04 * hash(i, b, 6), 0.016 + 0.018 * hash(i, b, 7)], { paint: i % 3 ? slag : glassy, k: 0.012, bone: hi ? b : b + 1 }));
    }
  }
  // the shackle. The other end was made fast to somebody who has stopped
  L.push(ring([-0.145, 0.135, -0.01], 0.049, 0.0125, { paint: M.iron, bone: 17, k: 0.002 }), ball([-0.145, 0.135, -0.062], [0.014, 0.017, 0.014], { paint: M.iron, bone: 17, k: 0.004 }));
  for (let i = 0; i < 9; i++) {
    const u = i / 8, y = lerp(0.128, 0.024, u), z = lerp(-0.075, -0.345, u), b = 25 + min(3, Math.floor(u * 3.99));
    L.push(ring([-0.145, y, z], 0.0185, 0.0062, { F: i & 1 ? [[0, 0.93, 0.36], [1, 0, 0], [0, 0.36, -0.93]] : [[1, 0, 0], [0, 0.93, 0.36], [0, 0.36, -0.93]], paint: M.iron, bone: b, k: 0.001 }));
  }
  // ───── arms. The right one stopped being a hand some time ago: it has become what it leaned on
  for (const [s, b] of [[1, 7], [-1, 10]]) {
    const [A, E, W] = [bones[b], bones[b + 1], bones[b + 2]].map(q => q.slice(0, 3)), d = V.norm(V.sub(W, E));
    L.push(ball(A, [0.062, 0.06, 0.06], { paint: skin, k: 0.03, bone: b }));
    L.push(limb(A, E, [[0, 0.048, 0.05], [0.45, 0.037, 0.041], [1, 0.029, 0.032]], { paint: skin, k: 0.025, bone: [[3, -0.15], [b, 0.12], [b, 0.86], [b + 1, 1.1]] }));
    L.push(limb(E, W, [[0, 0.03, 0.033], [0.25, 0.035, 0.036], [0.8, 0.021, 0.026], [1, 0.023, 0.025]], { paint: skin, k: 0.02, bone: [[b, -0.06], [b + 1, 0.1], [b + 1, 0.93], [b + 2, 1.05]] }));
    // hands held flat, the way they are held to pray: palms in, fingers together, thumb along the edge
    const down = d, inw = [-s, 0, 0], fwd = V.norm(V.cross(V.mul(down, s), inw)), P = V.mad(W, down, 0.055);
    const H = (dn, f, i) => V.add(W, V.add(V.mul(down, dn), V.add(V.mul(fwd, f), V.mul(inw, i))));
    L.push(limb(W, H(0.085, 0, 0), [[0, 0.024, 0.021], [0.5, 0.038, 0.017], [1, 0.04, 0.0145]], { side: fwd, paint: skin, k: 0.012, bone: b + 2 }));
    for (let i = 0; i < 4; i++) {
      const f = (i - 1.5) * -0.0195, l = [0.082, 0.094, 0.088, 0.07][i];
      L.push(rope([H(0.078, f, 0), H(0.078 + l * 0.5, f * 1.02, 0.003), H(0.078 + l, f * 0.95, 0.009)], [0.0108, 0.0102, 0.0072], { n: 8, paint: skin, k: 0.0035, bone: b + 2 }));
      L.push(ball(H(0.078 + l * 0.48, f, -0.001), 0.0112, { paint: skin, k: 0.004, bone: b + 2 }));
    }
    L.push(rope([H(0.012, 0.022, 0.004), H(0.052, 0.049, 0.014), H(0.1, 0.05, 0.016)], [0.015, 0.0118, 0.008], { n: 8, paint: skin, k: 0.008, bone: b + 2 }));
    void P;
    if (s > 0) {
      // left: scabs, and a bracelet of drops
      for (let i = 0; i < 9; i++) {
        const t = hash(i, 1, 9), up = i < 4, p = up ? V.lerp(A, E, 0.15 + 0.8 * t) : V.lerp(E, W, 0.05 + 0.85 * t), a = 2.2 * (hash(i, 2, 9) - 0.5);
        L.push(ball(V.add(p, [cos(a) * 0.03, 0, sin(a) * 0.03 - 0.008]), [0.02 + 0.012 * hash(i, 3, 9), 0.034 + 0.02 * hash(i, 4, 9), 0.02 + 0.012 * hash(i, 5, 9)], { paint: i % 4 ? slag : glassy, k: 0.01, bone: up ? b : b + 1 }));
      }
    } else {
      // right: a sleeve of slag as thick as a bucket, with the fingers sticking out of the end of it
      const T = (t, r1, r2, o = {}) => limb(V.lerp(E, W, t[0]), V.lerp(E, W, t[1]), [[0, r1 * 0.75, r1 * 0.75], [0.35, r1, r1 * 0.95], [0.8, r2, r2], [1, r2 * 0.7, r2 * 0.75]], { paint: slag, k: 0.02, bone: b + 1, ...o });
      L.push(T([-0.12, 0.5], 0.07, 0.08), T([0.35, 1.22], 0.086, 0.1), T([0.8, 1.3], 0.085, 0.07, { paint: glassy }));
      for (let i = 0; i < 17; i++) {
        const a = i * 2.4, t = 0.0 + 1.22 * hash(i, 3, 6), r = 0.07 + 0.02 * t, F = frame(d, [1, 0, 0]), o = V.add(V.mul(F[0], cos(a)), V.mul(F[2], sin(a))), p = V.mad(V.lerp(E, W, t), o, r);
        L.push(ball(p, [0.025 + 0.025 * hash(i, 4, 6), 0.03 + 0.028 * hash(i, 5, 6), 0.022 + 0.02 * hash(i, 6, 6)], { to: V.norm(V.add(o, [0, 0.4, 0])), paint: i % 4 === 1 ? glassy : slag, k: 0.012, bone: b + 1 }));
      }
      // cracks it has not finished cooling through, laid on what there is of it so far
      const crust = new Group(L);
      for (let i = 0; i < 6; i++) {
        const a = i * 1.12 + 0.3, F = frame(d, [1, 0, 0]), n = 9;
        const pts = Array.from({ length: n }, (_, j) => {
          const u = j / (n - 1), w = a + 0.42 * sin(u * 5 + i * 2) + 0.26 * (hash(i, j, 8) - 0.5), o = V.add(V.mul(F[0], cos(w)), V.mul(F[2], sin(w)));
          return land(crust, V.lerp(E, W, lerp(0.02 + 0.2 * hash(i, 1, 8), 0.8 + 0.42 * hash(i, 2, 8), u)), o, 0.2);
        });
        L.push(cut(rope(pts, u => 0.003 + (0.0085 + 0.004 * hash(i, 3, 8)) * sin(PI * clamp(u, 0.02, 0.98)) * (0.8 + 0.4 * sin(u * 23 + i)), { n: 26, paint: ember, k: 0.002, bone: b + 1 })));
      }
    }
  }
  const flesh = new Group(L);
  for (const [pts, b, r] of [
    [[[0.045, 1.13, 0.056], [0.062, 1.08, 0.064], [0.04, 1.02, 0.07], [0.05, 0.98, 0.09]], 2, 0.0075],
    [[[-0.05, 1.12, 0.056], [-0.03, 1.06, 0.066], [-0.055, 1.0, 0.075]], 2, 0.0065],
    [[[0.12, 0.8, 0.058], [0.15, 0.72, 0.06], [0.125, 0.64, 0.066], [0.14, 0.58, 0.07]], 13, 0.0065],
    [[[-0.13, 0.76, 0.05], [-0.108, 0.68, 0.062], [-0.135, 0.6, 0.066]], 16, 0.006],
    [[[0.25, 1.32, 0.042], [0.285, 1.25, 0.03], [0.3, 1.18, 0.012]], 7, 0.0065],
  ]) L.push(cut(rope(pts.map(p => land(flesh, V.add(p, [0, 0, -0.03]), [p[0] * 0.5, 0, 1], 0.1)), [r * 0.4, r, r * 0.9, r * 0.35], { n: 14, paint: ember, k: 0.0015, bone: b })));
  // ───── the head: bowed, eyes shut under a hood that ran down over them and set
  L.push(limb([0, 1.5, 0.03], [0, 1.65, 0.045], [[0, 0.052, 0.06], [0.45, 0.071, 0.086], [0.8, 0.069, 0.088], [1, 0.045, 0.06]], { paint: skin, k: 0.02, bone: 5 }));
  L.push(limb([0, 1.56, 0.09], [0, 1.505, 0.128], [[0, 0.05, 0.035], [0.6, 0.042, 0.028], [1, 0.03, 0.02]], { paint: skin, k: 0.018, bone: 5 }));
  L.push(rope([[0, 1.6, 0.128], [0, 1.572, 0.148], [0, 1.556, 0.15]], [0.0105, 0.013, 0.0145], { n: 8, paint: skin, k: 0.01, bone: 5 }));
  for (const s of [1, -1]) {
    L.push(ball([s * 0.033, 1.594, 0.115], [0.019, 0.012, 0.012], { paint: skin, k: 0.006, bone: 5 }), ball([s * 0.049, 1.565, 0.1], [0.022, 0.014, 0.02], { paint: skin, k: 0.012, bone: 5 }));
    L.push(rope([[s * 0.015, 1.59, 0.13], [s * 0.034, 1.585, 0.128], [s * 0.052, 1.59, 0.112]], [0.0022, 0.0032, 0.0018], { n: 8, paint: raw, k: 0.002, bone: 5 }));
    L.push(rope([[s * 0.034, 1.583, 0.128], [s * 0.036, 1.55, 0.128], [s * 0.032, 1.52, 0.118]], [0.0028, 0.0034, 0.001], { n: 8, paint: glassy, k: 0.002, bone: 5 })); // what they wept has set too
  }
  // the mouth, with the light coming up the throat
  L.push(cut(ball([0, 1.518, 0.128], [0.026, 0.015, 0.04], { k: 0.005, paint: ember, bone: 5 })));
  L.push(limb([0, 1.498, 0.06], [0, 1.488, 0.13], [[0, 0.052, 0.022], [0.6, 0.041, 0.019], [1, 0.024, 0.014]], { paint: skin, k: 0.008, bone: 6 }));
  L.push(rope([[0.027, 1.513, 0.122], [0.013, 1.509, 0.143], [-0.013, 1.509, 0.143], [-0.027, 1.513, 0.122]], [0.004, 0.0062, 0.0062, 0.004], { n: 12, paint: raw, k: 0.004, bone: 6 }));
  L.push(rope([[0.028, 1.521, 0.123], [0.013, 1.531, 0.147], [0, 1.528, 0.15], [-0.013, 1.531, 0.147], [-0.028, 1.521, 0.123]], [0.0035, 0.0055, 0.0045, 0.0055, 0.0035], { n: 12, paint: raw, k: 0.004, bone: 5 }));
  // the hood: three thick skins, one over another, and the drips
  L.push(limb([0, 1.52, -0.03], [0, 1.7, 0.03], [[0, 0.1, 0.075], [0.4, 0.11, 0.095], [0.8, 0.096, 0.1], [1, 0.055, 0.065]], { paint: slag, k: 0.012, bone: 5 }));
  L.push(rope([[0.108, 1.52, 0.03], [0.1, 1.6, 0.085], [0.06, 1.645, 0.125], [0, 1.655, 0.138], [-0.06, 1.645, 0.125], [-0.1, 1.6, 0.085], [-0.108, 1.52, 0.03]], [0.021, 0.026, 0.026, 0.024, 0.026, 0.027, 0.02], { n: 30, paint: slag, k: 0.014, bone: 5 }));
  for (let i = 0; i < 13; i++) {
    const a = (i / 12 - 0.5) * 2.5, x = sin(a) * 0.1, z = 0.03 + cos(a) * 0.108, l = 0.032 + 0.075 * hash(i, 7, 7) * (0.45 + abs(sin(a))), y = 1.638 - 0.06 * sin(a) ** 2;
    L.push(rope([[x, y, z], [x * 1.03, y - l * 0.6, z + 0.004], [x * 1.02, y - l, z]], [0.0125, 0.0085, 0.0045], { n: 7, paint: i % 3 ? glassy : slag, k: 0.007, bone: 5 }), ball([x * 1.02, y - l, z], 0.0072, { paint: glassy, k: 0.003, bone: 5 }));
  }
  for (const [x, z, h, w, t] of [[0.03, -0.03, 0.095, 0.021, 0.02], [0.005, -0.055, 0.06, 0.018, -0.03], [-0.035, -0.02, 0.034, 0.02, -0.02], [0.05, 0.005, 0.03, 0.016, 0.03]]) { // smokers have begun to grow on them
    const p = [x, 1.695 - abs(x) * 0.4, z];
    L.push(rope([p, V.add(p, [t * 0.3, h * 0.5, -0.008]), V.add(p, [t, h, -0.02])], [w, w * 0.72, w * 0.62], { n: 8, paint: slag, k: 0.01, bone: 5 }), cut(ball(V.add(p, [t, h + 0.004, -0.02]), [w * 0.32, w * 0.6, w * 0.32], { k: 0.002, paint: ember, bone: 5 })));
  }
  // ───── the back: six great plates, each let in under the one above
  SPINE.forEach(([y, z], i) => {
    const b = 19 + i, w = [0.165, 0.215, 0.25, 0.268, 0.245, 0.165][i], hgt = [0.11, 0.125, 0.13, 0.13, 0.12, 0.095][i], out = [0.04, 0.06, 0.068, 0.07, 0.066, 0.05][i], wrap = [0.13, 0.17, 0.185, 0.18, 0.15, 0.1][i], N = 7;
    // a plate is a row of lumps along an arc round the body, thick at the lower lip
    for (let j = -N; j <= N; j++) {
      const t = j / N, a = t * 1.32, x = sin(a) * w, q = z - out * cos(a) * 0.55 + (1 - cos(a)) * wrap, h = hgt * (0.92 - 0.34 * t * t) * (0.85 + 0.3 * hash(j + 9, i, 3)), th = (0.034 + 0.016 * hash(j + 9, i, 4)) * (1 - 0.35 * t * t), o = [sin(a) * 0.9, 0, -cos(a)];
      L.push(limb([x, y + h * 0.75, q + 0.02], V.add([x * 1.04, y - h * 0.5, q], V.mul(o, 0.034)), [[0, 0.028, th * 0.6], [0.5, 0.031, th], [0.86, 0.031, th * 1.15], [1, 0.022, th * 0.6]], { side: [cos(a), 0, sin(a)], paint: hash(j + 9, i, 5) > 0.82 ? glassy : slag, k: 0.017, bone: b }));
      if (hash(j + 9, i, 6) > 0.52) { // where it dripped off the lip and froze
        const l = 0.02 + 0.045 * hash(j + 9, i, 7), p = V.add([x * 1.04, y - h * 0.52, q], V.mul(o, 0.036));
        L.push(rope([p, V.add(p, [0, -l * 0.6, 0]), V.add(p, [0, -l, 0])], [0.0125, 0.0085, 0.0055], { n: 6, paint: glassy, k: 0.008, bone: b }));
      }
    }
    // a ridge along the middle
    L.push(ball([0, y + 0.012, z - out * 0.75], [0.038, hgt * 0.62, 0.042], { paint: slag, k: 0.02, bone: b }));
    for (const s of [1, -1]) if (i > 0 && i < 5) L.push(bar([s * w * 0.55, y, z - out * 0.45], [s * w * 0.72, y + 0.018, z - out * 0.62 - 0.05 - 0.03 * hash(i, s + 2, 2)], 0.024, 0.011, { paint: slag, k: 0.013, bone: b }));
  });
  // between the plates it is still hot
  for (let i = 0; i < 5; i++) {
    const [y0, z0] = SPINE[i], [y1, z1] = SPINE[i + 1], y = (y0 + y1) / 2 + 0.012, z = (z0 + z1) / 2, w = [0.15, 0.195, 0.215, 0.215, 0.17][i];
    L.push(rope([-1.15, -0.6, 0, 0.6, 1.15].map(a => [sin(a) * w, y, z - 0.012 - 0.03 * cos(a) + (1 - cos(a)) * 0.14]), [0.012, 0.019, 0.022, 0.019, 0.012], { n: 24, paint: { ...ember, bump: (x, yy, zz) => 0.008 * noise(x * 30, yy * 30, zz * 30, 3), amp: 0.009 }, k: 0.003, bone: [1, 2, 3, 3, 4][i] }));
  }
  return { penitent: make(new Group(L, { k: 0.004 }), { h: 0.0066, tris: 23000, tris2: 2900, name: 'penitent', melt: 0.03, touch: v => {
    if (v.glow > 0.5) return;
    const [x, y, z] = v.p, e = v.edge, k = 1 + (e > 0 ? 0.55 : 0.85) * e, n = fbm(x * 9, y * 9, z * 9, 3, 11);
    // rust in the folds, ash on what faces up
    const rust = smooth(0.1, 0.55, n) * 0.55, ash = smooth(0.55, 0.95, v.n ? v.n[1] : 0) * smooth(-0.15, 0.35, fbm(x * 22, y * 22, z * 22, 2, 6)) * 0.6;
    v.c = v.c.map((q, i) => lerp(lerp(q * k, [0.13, 0.052, 0.024][i], rust * (v.soft > 0.2 ? 0.25 : 0.7)), [0.24, 0.225, 0.21][i], ash * (v.soft > 0.12 ? 0.12 : 1)));
    v.rough = lerp(v.rough, 0.92, ash);
  } }), penitentRig: bones };
};

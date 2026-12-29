// The half of a man. His left side filled as it should: a face that is asleep, ribs, a hand. On his right the metal was getting cold, and gave up on him
import { Group, box, cut, drum, land } from '../../sdf.mjs';
import { make } from '../../mesh.mjs';
import { EMBER, J, ROD, SKIN, TAU, V, abs, atan2, ball, bones, cells, clamp, cos, fbm, field, hash, hypot, lerp, limb, max, min, mix, noise, ring, rope, seam, sin, smooth } from './_rig.mjs';

const at = n => bones[J[n]].slice(0, 3), C = J.chest, P = J.spine, S = J.stump, N = J.neck, H = J.head;
const trunk = [[S, 0], [P, 0.3], [C, 0.62], [C, 1]];
// folds of metal that met too late to become one: long, soft-edged laps
const lap = (x, y, z) => {
  const u = y * 17 + 2.6 * noise(x * 4, y * 4, z * 4, 6) + 1.2 * x * 8, f = u - Math.floor(u);
  return 0.0065 * smooth(0, 0.16, f) * smooth(1, 0.55, f) * smooth(-0.35, 0.25, noise(x * 5, y * 3, z * 5, 12));
};
const DULL = { ...SKIN, bump: lap, amp: 0.009 };
const belly = (a, b, r, o = {}) => limb(a, b, [[0, r * 0.35], [o.at || 0.4, r, r * (o.flat || 1)], [0.8, r * 0.62, r * 0.6 * (o.flat || 1)], [1, r * 0.25]], { k: 0.022, paint: SKIN, ...o });

function torso() {
  const L = [], o = { paint: SKIN, bone: trunk };
  L.push(limb([0, 0.0, -0.005], [0, 0.7, -0.025], [[0, 0.15, 0.108], [0.22, 0.146, 0.104], [0.5, 0.182, 0.132], [0.74, 0.198, 0.136], [0.92, 0.15, 0.1], [1, 0.09, 0.078]], { ...o, k: 0.04 }));
  // ── the good side
  const g = { paint: SKIN, bone: C };
  // the breast: a slab, thick below, that goes over into the arm
  L.push(limb([0.022, 0.548, 0.106], [0.222, 0.632, 0.022], [[0, 0.03, 0.016], [0.35, 0.066, 0.03], [0.72, 0.06, 0.032], [1, 0.034, 0.028]], { ...g, k: 0.02, side: [-0.35, 0.93, 0.1], bone: [[C, 0], [C, 0.7], [J.armL, 1.3]] }));
  L.push(ball([0.102, 0.518, 0.119], 0.0078, { ...g, k: 0.006 }));
  // under and behind the arm, where it is let into him
  L.push(limb([0.12, 0.62, -0.03], [0.25, 0.64, -0.024], [[0, 0.085, 0.07], [1, 0.07, 0.066]], { ...g, k: 0.03, bone: [[C, 0.2], [J.claL, 0.6], [J.armL, 1.1]] }), limb([0.17, 0.44, -0.06], [0.262, 0.615, -0.045], [[0, 0.03, 0.05], [0.5, 0.036, 0.044], [1, 0.032]], { ...g, k: 0.03, bone: [[C, 0], [C, 0.4], [J.armL, 1.1]] }));
  L.push(ball([0.075, 0.655, -0.085], [0.075, 0.075, 0.034], { ...g, k: 0.03, to: [0.1, 1, 0.25] }));
  L.push(limb([0.012, 0.692, 0.055], [0.21, 0.708, 0.005], [[0, 0.018], [0.5, 0.0135], [1, 0.018]], { ...g, k: 0.016, bone: [[C, 0], [J.claL, 1]] })); // collarbone
  for (let i = 0; i < 5; i++) { // ribs
    const y = 0.475 - 0.043 * i, w = 1 - 0.05 * i;
    L.push(rope([[0.172 * w, y + 0.06, -0.09], [0.206 * w, y + 0.03, -0.01], [0.168 * w, y, 0.085], [0.098 * w, y - 0.012, 0.125 - 0.004 * i]], [0.012, 0.015, 0.0135, 0.007], { ...g, n: 16, k: 0.011, bone: i > 2 ? P : C }));
  }
  for (let i = 0; i < 3; i++) L.push(ball([0.045, 0.322 - 0.078 * i, 0.104 - 0.006 * i], [0.041, 0.035, 0.026], { ...g, k: 0.013, bone: [P, P, S][i] })); // belly
  L.push(cut(ball([0.004, 0.19, 0.121], [0.0095, 0.015, 0.018], { k: 0.008 })));
  L.push(belly([0.135, 0.02, 0.05], [0.165, 0.33, 0.035], 0.05, { ...o, bone: [[S, 0], [P, 1]], flat: 0.7, k: 0.03 })); // the side of him
  L.push(belly([0.16, 0.28, -0.055], [0.225, 0.6, -0.055], 0.062, { ...g, k: 0.034 })); // under the arm
  L.push(ball([0.118, 0.585, -0.104], [0.07, 0.088, 0.026], { ...g, k: 0.026, to: [0.25, 1, 0.1], side: [1, 0, 0.4] }), rope([[0.052, 0.62, -0.135], [0.1, 0.655, -0.12], [0.2, 0.69, -0.072]], [0.01, 0.0135, 0.014], { ...g, n: 9, k: 0.016, bone: [[C, 0], [C, 0.5], [J.claL, 1]] })); // shoulder blade, and the ridge of it
  for (let i = 0; i < 4; i++) L.push(rope([[0.05, 0.44 - 0.052 * i, -0.118 + 0.006 * i], [0.11, 0.425 - 0.055 * i, -0.112 + 0.006 * i], [0.172 - 0.007 * i, 0.44 - 0.052 * i, -0.072]], [0.006, 0.0125, 0.011], { ...g, n: 10, k: 0.011, bone: i > 1 ? P : C })); // ribs behind
  for (let i = 0; i < 9; i++) L.push(ball([0.004, 0.62 - 0.062 * i, -0.139 + 0.0016 * i * i * 0.3], [0.0125, 0.0135, 0.012], { ...g, k: 0.011, bone: i > 5 ? S : i > 2 ? P : C })); // his spine
  L.push(rope([[0.052, 0.05, -0.092], [0.055, 0.22, -0.1], [0.05, 0.42, -0.13], [0.04, 0.6, -0.122]], [0.032, 0.038, 0.033, 0.02], { ...o, n: 18, k: 0.026 })); // along the spine
  L.push(cut(rope([[0.004, 0.04, -0.118], [0.003, 0.25, -0.121], [0.002, 0.45, -0.152], [0, 0.66, -0.125]], [0.004, 0.0095, 0.01, 0.005], { n: 18, k: 0.022 })));
  L.push(limb([0.03, 0.8, -0.05], [0.2, 0.7, -0.045], [[0, 0.04, 0.034], [0.6, 0.048, 0.036], [1, 0.03]], { ...g, k: 0.03, bone: [[N, 0], [C, 0.5], [J.claL, 1]] })); // neck to shoulder
  // ── the other: one skin over all of it, in laps
  L.push(ball([-0.095, 0.53, 0.062], [0.105, 0.115, 0.066], { ...g, paint: DULL, k: 0.04 }));
  L.push(ball([-0.11, 0.32, 0.04], [0.072, 0.13, 0.07], { ...g, paint: DULL, k: 0.05, bone: P }));
  L.push(ball([-0.1, 0.52, -0.08], [0.1, 0.17, 0.05], { ...g, paint: DULL, k: 0.045 }));
  L.push(limb([-0.12, 0.6, -0.02], [-0.26, 0.63, -0.02], [[0, 0.1, 0.08], [1, 0.08, 0.074]], { ...g, paint: DULL, k: 0.04, bone: [[C, 0.2], [J.claR, 0.6], [J.armR, 1.1]] }));
  L.push(limb([-0.03, 0.8, -0.04], [-0.2, 0.69, -0.03], [[0, 0.045], [1, 0.052]], { ...g, paint: DULL, k: 0.04, bone: [[N, 0], [C, 0.5], [J.claR, 1]] }));
  return L;
}
function neck() {
  const o = { paint: SKIN, bone: [[C, 0.05], [N, 0.4], [H, 0.9]] };
  return [limb([0, 0.66, -0.03], [0, 0.89, 0.005], [[0, 0.092, 0.088], [0.4, 0.071, 0.074], [1, 0.066, 0.072]], { ...o, k: 0.024 }), rope([[0.066, 0.89, -0.012], [0.05, 0.8, 0.036], [0.018, 0.7, 0.056]], [0.016, 0.0185, 0.011], { n: 14, k: 0.016, paint: SKIN, bone: [[H, 0], [N, 0.5], [C, 1]] }), ball([0.004, 0.795, 0.062], [0.012, 0.016, 0.012], { ...o, bone: N, k: 0.012 })];
}
function head() {
  const L = [], o = { paint: SKIN, bone: H }, y0 = 0.955;
  L.push(ball([0, y0 + 0.025, 0.002], [0.091, 0.1, 0.112], { ...o, k: 0.024 }), ball([0, y0 - 0.045, 0.042], [0.071, 0.082, 0.074], { ...o, k: 0.03 }));
  // ── asleep
  L.push(ball([0.047, y0 + 0.027, 0.0835], [0.044, 0.014, 0.0235], { ...o, k: 0.022, to: [0.1, 1, -0.2], side: [1, 0.06, -0.55] })); // brow
  L.push(cut(ball([0.038, y0 + 0.002, 0.1175], [0.0265, 0.0145, 0.0165], { k: 0.018 })));
  L.push(ball([0.038, y0 - 0.002, 0.0865], [0.0225, 0.0175, 0.0165], { ...o, k: 0.007 })); // the eyeball under its lid
  L.push(cut(rope([[0.0165, y0 - 0.006, 0.1045], [0.03, y0 - 0.0125, 0.108], [0.046, y0 - 0.0125, 0.1035], [0.0595, y0 - 0.005, 0.091]], [0.001, 0.0024, 0.0024, 0.001], { n: 12, k: 0.003, paint: SKIN, bone: H })));
  for (let i = 0; i < 7; i++) L.push(rope([[0.022 + 0.0055 * i, y0 - 0.011 - 0.002 * sin(i / 2), 0.1075 - 0.0018 * i - 0.0003 * i * i], [0.0225 + 0.0062 * i, y0 - 0.0185, 0.1125 - 0.0019 * i - 0.0003 * i * i]], [0.0016, 0.0007], { ...o, n: 3, k: 0.001 })); // lashes
  L.push(ball([0.054, y0 - 0.034, 0.08], [0.031, 0.02, 0.023], { ...o, k: 0.024, to: [0.3, 1, 0.1] }), ball([0.046, y0 - 0.072, 0.075], [0.028, 0.032, 0.026], { ...o, k: 0.026 })); // cheek
  L.push(limb([0.0, y0 + 0.018, 0.108], [0.0, y0 - 0.042, 0.141], [[0, 0.0105], [0.6, 0.0125], [1, 0.0145]], { ...o, k: 0.013 }), ball([0.0125, y0 - 0.045, 0.125], [0.0115, 0.0105, 0.013], { ...o, k: 0.007 }), cut(ball([0.0095, y0 - 0.054, 0.1285], [0.0048, 0.006, 0.0068], { k: 0.003 })));
  L.push(ball([0.012, y0 - 0.075, 0.108], [0.034, 0.02, 0.022], { ...o, k: 0.018 }));
  L.push(rope([[-0.004, y0 - 0.0705, 0.1275], [0.0075, y0 - 0.0685, 0.129], [0.021, y0 - 0.0725, 0.1215], [0.0325, y0 - 0.0785, 0.108]], [0.0052, 0.006, 0.005, 0.002], { ...o, n: 12, k: 0.004 }), rope([[-0.004, y0 - 0.084, 0.1255], [0.01, y0 - 0.086, 0.1265], [0.022, y0 - 0.0835, 0.119], [0.0325, y0 - 0.0785, 0.108]], [0.0066, 0.0074, 0.0062, 0.002], { ...o, n: 12, k: 0.004 }));
  L.push(cut(rope([[-0.003, y0 - 0.0775, 0.132], [0.012, y0 - 0.0775, 0.131], [0.033, y0 - 0.0785, 0.1095]], [0.0012, 0.0021, 0.001], { n: 12, k: 0.002 })));
  L.push(ball([0.004, y0 - 0.117, 0.106], [0.026, 0.021, 0.021], { ...o, k: 0.018 }), rope([[0.074, y0 - 0.035, 0.018], [0.069, y0 - 0.09, 0.035], [0.043, y0 - 0.122, 0.076], [0.012, y0 - 0.129, 0.1]], [0.016, 0.0175, 0.016, 0.014], { ...o, n: 14, k: 0.022 }));
  // an ear
  L.push(ball([0.092, y0 - 0.012, 0.002], [0.0085, 0.033, 0.02], { ...o, k: 0.006, to: [0.14, 1, -0.18] }), cut(ball([0.1, y0 - 0.009, 0.006], [0.006, 0.02, 0.0115], { k: 0.004, to: [0.14, 1, -0.18] })), ball([0.09, y0 - 0.043, 0.007], [0.007, 0.011, 0.009], { ...o, k: 0.005 }));
  // hair, combed back by whoever carved the pattern
  for (let i = 0; i < 9; i++) {
    const a = 0.12 + i * 0.165, x = sin(a) * 0.09, y = cos(a);
    L.push(cut(rope([[x * 0.96, y0 + 0.028 + 0.086 * y, 0.076 - 0.03 * a], [x * 1.06, y0 + 0.032 + 0.1 * y, 0.02], [x * 1.0, y0 + 0.02 + 0.092 * y, -0.06], [x * 0.7, y0 - 0.01 + 0.06 * y, -0.108]], [0.002, 0.0046, 0.0046, 0.002], { n: 14, k: 0.006, paint: SKIN, bone: H })));
  }
  // ── and not there yet. Where the eye would be the metal shrank in as it set, and left a hole
  L.push(ball([-0.044, y0 - 0.02, 0.055], [0.052, 0.092, 0.058], { ...o, paint: DULL, k: 0.03 }), ball([-0.05, y0 + 0.05, 0.0], [0.05, 0.062, 0.095], { ...o, paint: DULL, k: 0.03 }));
  L.push(cut(ball([-0.045, y0 + 0.006, 0.108], [0.02, 0.0165, 0.03], { k: 0.012, paint: mix(EMBER, { glow: 0.85 }), bone: H, bump: (x, y, z) => 0.006 * noise(x * 60, y * 60, z * 60, 4), amp: 0.008 })), cut(ball([-0.068, y0 - 0.04, 0.09], [0.009, 0.007, 0.016], { k: 0.005, paint: mix(EMBER, { glow: 0.7 }), bone: H })), cut(ball([-0.03, y0 - 0.076, 0.112], [0.0135, 0.0045, 0.012], { k: 0.005, to: [0.3, 1, 0], paint: mix(EMBER, { glow: 0.7 }), bone: H })));
  return L;
}
// the metal went in by this, and the air came out by those
function gates() {
  const L = [], o = { paint: SKIN, bone: H };
  L.push(limb([0.0, 1.035, -0.02], [0.022, 1.2, -0.05], [[0, 0.03], [0.35, 0.032], [0.75, 0.052], [1, 0.068]], { ...o, k: 0.014, bump: (x, y, z) => 0.004 * noise(x * 24, y * 24, z * 24, 4), amp: 0.005 }));
  L.push(cut(ball([0.026, 1.236, -0.056], [0.056, 0.082, 0.056], { k: 0.003, to: [0.13, 1, -0.18], paint: mix(EMBER, { glow: 0.75 }), bone: H })));
  L.push(cut(field([0.02, 1.2, -0.05, 0.12], (x, y, z) => 1.183 + 0.02 * noise(x * 26, 2, z * 26, 7) + 0.16 * x - y, { k: 0.002, paint: SKIN, bone: H }))); // snapped off
  // the runner that fed the bad side is still on him; the other broke
  L.push(rope([[-0.012, 1.1, -0.035], [-0.09, 1.13, -0.05], [-0.2, 1.02, -0.055], [-0.232, 0.86, -0.045], [-0.222, 0.7, -0.03]], [0.0155, 0.0165, 0.0155, 0.0165, 0.021], { n: 30, k: 0.012, paint: SKIN, bone: [[H, 0], [H, 0.3], [N, 0.55], [J.claR, 1]], bump: (x, y, z) => 0.0025 * noise(x * 34, y * 34, z * 34, 8), amp: 0.004 }));
  L.push(limb([0.03, 1.115, -0.035], [0.098, 1.145, -0.045], [[0, 0.018], [0.8, 0.0165], [1, 0.013]], { ...o, k: 0.01 }), limb([0.2, 0.7, -0.05], [0.225, 0.79, -0.07], [[0, 0.02], [1, 0.0155]], { ...o, bone: J.claL, k: 0.012 }));
  // risers down his back
  [[0.0, 0.64, 0.17, 0.021, C], [-0.012, 0.52, 0.125, 0.0185, C], [0.01, 0.395, 0.15, 0.02, C], [-0.004, 0.27, 0.07, 0.018, P], [0.006, 0.15, 0.1, 0.0185, S]].forEach(([x, y, l, r, b], i) => {
    const d = V.norm([0.18 * (hash(i, 3, 2) - 0.5), 0.62 + 0.3 * hash(i, 4, 2), -1]), a = [x, y, -0.1], q = V.mad(a, d, l);
    L.push(limb(a, q, [[0, r * 1.5], [0.25, r], [1, r * 0.92]], { paint: SKIN, bone: b, k: 0.012, bump: (X, Y, Z) => 0.002 * noise(X * 40, Y * 40, Z * 40, 8), amp: 0.003 }));
    L.push(cut(box(V.mad(q, d, r * 0.75), [0.05, r * 0.8, 0.05], 0.002, { to: V.norm(V.add(d, [0.5 * (hash(i, 5, 2) - 0.5), 0.4 * (hash(i, 6, 2) - 0.5), 0])), paint: SKIN, bone: b }), { k: 0.002 }));
  });
  return L;
}
// where the metal ran out
function hem() {
  const L = [];
  L.push(cut(ball([0, -0.03, -0.005], [0.118, 0.15, 0.08], { k: 0.012, paint: EMBER, bone: S, bump: (x, y, z) => 0.012 * noise(x * 22, y * 22, z * 22, 4), amp: 0.016 })));
  L.push(cut(field([0, -0.03, 0, 0.24], (x, y, z) => y - (-0.045 + 0.042 * noise(x * 12, 3, z * 12, 5) + 0.02 * noise(x * 34, 5, z * 34, 6)), { k: 0.006, paint: mix(EMBER, { glow: 0.9 }), bone: S })));
  for (let i = 0; i < 11; i++) {
    const a = (i / 11) * TAU + 0.4 * hash(i, 1, 6), l = 0.07 + 0.2 * hash(i, 2, 6) ** 1.6, w = 0.011 + 0.013 * hash(i, 3, 6), p = [sin(a) * 0.13, 0.02, cos(a) * 0.09 - 0.005];
    L.push(rope([p, [p[0] * 1.05, -0.03, p[2] * 1.03], [p[0] * (1.02 + 0.14 * (hash(i, 4, 6) - 0.5)), -0.04 - l * 0.55, p[2] * 1.03 - 0.02], [p[0] * (0.95 + 0.4 * (hash(i, 5, 6) - 0.5)), -0.04 - l, p[2] - 0.045 * hash(i, 7, 6)]], [w * 1.7, w * 1.5, w * 0.8, w * (hash(i, 6, 6) > 0.5 ? 0.95 : 0.4)], { n: 14, k: 0.016, paint: SKIN, bone: S }));
  }
  // the irons that held the core up
  for (const [x, z, l, b] of [[0.055, 0.012, 0.27, 0.05], [-0.06, -0.02, 0.33, -0.035], [0.0, -0.045, 0.2, 0.02]]) L.push(rope([[x * 0.8, 0.12, z], [x, -0.05, z], [x + b * 0.4, -l * 0.7, z - 0.02], [x + b, -l, z - 0.06]], [0.0085, 0.0085, 0.008, 0.0075], { n: 14, k: 0.002, paint: ROD, bone: S }));
  // chaplets: nails with square heads, to keep the clay apart
  return L;
}
function arm(s) {
  const n = s > 0 ? 'L' : 'R', A = at('arm' + n), E = at('for' + n), W = at('han' + n), a = J['arm' + n], f = J['for' + n], h = J['han' + n], q = J['fin' + n], L = [];
  const up = [[J['cla' + n], -0.1], [a, 0.2], [a, 0.86], [f, 1.12]], fo = [[f, -0.12], [f, 0.7], [h, 1.05]], X = (p, d) => V.add(p, [s * d[0], d[1], d[2]]);
  if (s > 0) {
    const o = { paint: SKIN, bone: up }, g = { paint: SKIN, bone: fo };
    L.push(ball(X(A, [0.012, 0.0, 0.004]), [0.076, 0.094, 0.082], { ...o, k: 0.03, bone: [[J.claL, 0], [a, 0.5]][1][0], to: V.sub(A, E) }));
    L.push(limb(A, E, [[0, 0.068], [0.4, 0.062, 0.066], [1, 0.047, 0.052]], { ...o, k: 0.024 }));
    L.push(belly(X(V.lerp(A, E, 0.2), [0, 0, 0.036]), X(V.lerp(A, E, 0.95), [0, 0, 0.026]), 0.046, { ...o, bone: a }), belly(X(V.lerp(A, E, 0.12), [0.012, 0, -0.036]), X(V.lerp(A, E, 0.86), [0, 0, -0.032]), 0.045, { ...o, bone: a }));
    L.push(ball(X(E, [0, 0, -0.04]), [0.024, 0.026, 0.021], { ...g, k: 0.014, bone: f }));
    L.push(limb(E, W, [[0, 0.049, 0.052], [0.26, 0.062, 0.06], [0.66, 0.043, 0.043], [1, 0.029, 0.037]], { ...g, k: 0.02 }));
    L.push(belly(X(E, [0.034, 0.01, 0.016]), X(V.lerp(E, W, 0.8), [0.018, 0, 0.014]), 0.036, g), belly(X(E, [-0.022, 0.0, 0.022]), X(V.lerp(E, W, 0.84), [-0.014, 0, 0.016]), 0.034, g));
    for (const [d, r] of [[[-0.012, 0, 0.026], 0.005], [[0.004, 0, 0.029], 0.0045]]) L.push(rope([X(V.lerp(E, W, 0.55), [d[0], 0, d[2] + 0.016]), X(V.lerp(E, W, 0.8), [d[0], 0, d[2] + 0.006]), X(W, [d[0] * 0.8, 0, d[2] - 0.004])], [0.003, r, r], { ...g, n: 8, k: 0.007 }));
    // a hand: the palm looks forward and in, the fingers are bent to take hold
    const y = V.norm(V.sub(at('finL'), W)), pal = V.norm(V.cross(y, [0.92, 0.1, 0.2])), inw = V.norm(V.cross(pal, y)), G = (u, v, w) => V.add(W, V.add(V.add(V.mul(inw, u), V.mul(y, v)), V.mul(pal, w))), P_ = { paint: SKIN, bone: h };
    L.push(limb(W, G(0, 0.098, 0), [[0, 0.028, 0.036], [0.5, 0.0235, 0.05], [1, 0.0195, 0.053]], { ...P_, side: pal, k: 0.018 }), ball(G(0.036, 0.034, 0.014), [0.023, 0.038, 0.02], { ...P_, to: y, side: inw, k: 0.016 }), ball(G(-0.034, 0.034, 0.012), [0.018, 0.04, 0.016], { ...P_, to: y, side: inw, k: 0.014 }));
    [0.0405, 0.0135, -0.0135, -0.039].forEach((u, i) => {
      const l = [0.94, 1.04, 0.98, 0.8][i], r = [0.0155, 0.016, 0.0152, 0.0135][i], c = 0.55 + 0.1 * i, D = t => V.add(V.mul(y, cos(t)), V.mul(pal, sin(t)));
      const k0 = G(u * 0.95, 0.094, 0), k1 = V.mad(k0, D(c * 0.5), 0.058 * l), k2 = V.mad(k1, D(c * 1.5), 0.041 * l), k3 = V.mad(k2, D(c * 2.1), 0.031 * l), sp = v => V.add(v, V.mul(inw, u * 0.35));
      L.push(limb(G(u * 0.7, 0.05, 0), k1, [[0, r * 0.9], [0.55, r * 1.12], [1, r]], { ...P_, k: 0.007, bone: [[h, 0.35], [q, 0.7]] }), limb(k1, sp(k2), [[0, r * 1.02], [0.5, r * 0.92], [1, r * 0.95]], { ...P_, k: 0.004, bone: q }), limb(sp(k2), sp(k3), [[0, r * 0.95], [0.6, r * 0.9], [1, r * 0.68]], { ...P_, k: 0.004, bone: q }));
      L.push(ball(V.mad(k1, D(c * 1.0 - TAU / 4), 0.002), r * 1.12, { ...P_, k: 0.005, bone: q }), ball(V.mad(k0, pal, -0.009), [r * 1.2, r * 1.15, r], { ...P_, k: 0.008, bone: h }));
    });
    L.push(rope([G(0.03, 0.012, 0.004), G(0.056, 0.05, 0.022), G(0.066, 0.086, 0.042), G(0.058, 0.118, 0.056)], [0.02, 0.0195, 0.017, 0.0125], { ...P_, n: 14, k: 0.01, bone: [[h, 0], [h, 0.6], [q, 1]] }));
  } else {
    const o = { paint: DULL, bone: up }, g = { paint: DULL, bone: fo };
    L.push(ball(X(A, [0.006, 0.0, 0.0]), [0.082, 0.1, 0.085], { ...o, k: 0.034, bone: a, to: V.sub(A, E) }));
    L.push(limb(A, E, [[0, 0.076], [0.45, 0.073], [1, 0.057]], { ...o, k: 0.03 }), limb(E, W, [[0, 0.057], [0.3, 0.064], [0.75, 0.047, 0.05], [1, 0.042, 0.05]], { ...g, k: 0.03 }));
    // it did not get as far as fingers: a paddle, with the gaps between them begun
    const T = V.add(W, [-0.045, -0.2, 0.035]), y = V.norm(V.sub(T, W)), pal = V.norm(V.cross([0.92, -0.1, -0.2], y)), inw = V.norm(V.cross(y, pal)), G = (u, v, w) => V.add(W, V.add(V.add(V.mul(inw, u), V.mul(y, v)), V.mul(pal, w)));
    L.push(limb(W, G(0, 0.11, 0), [[0, 0.036, 0.046], [0.5, 0.031, 0.062], [1, 0.03, 0.066]], { ...g, side: pal, k: 0.024, bone: h }), limb(G(0, 0.09, 0), G(0, 0.2, 0.035), [[0, 0.031, 0.066], [0.6, 0.029, 0.058], [1, 0.022, 0.034]], { ...g, side: pal, k: 0.02, bone: q }));
    for (const u of [0.026, -0.004, -0.032]) L.push(cut(rope([G(u, 0.12, -0.03), G(u * 1.02, 0.17, -0.014), G(u, 0.225, 0.012)], [0.002, 0.0062, 0.008], { n: 9, k: 0.01, paint: SKIN, bone: q })));
    L.push(rope([G(0.044, 0.02, 0.0), G(0.074, 0.06, 0.016), G(0.08, 0.098, 0.026)], [0.026, 0.0225, 0.017], { ...g, n: 9, k: 0.016, bone: h }));
    // it hung off him in a string as it cooled
    L.push(rope([G(-0.03, 0.19, 0.03), G(-0.036, 0.25, 0.036), G(-0.034, 0.315, 0.03)], [0.0155, 0.0085, 0.0125], { ...g, n: 9, k: 0.01, bone: q }));
    // two streams met here, and did not
    const m = V.lerp(E, W, 0.42);
    L.push(cut(limb(X(m, [0.03, 0.055, 0.08]), X(m, [-0.02, -0.05, -0.08]), [[0, 0.013, 0.026], [0.5, 0.009, 0.021], [1, 0.012, 0.024]], { k: 0.01, side: [1, 0.3, 0], paint: mix(EMBER, { glow: 0.95 }), bone: f, bump: (x, y, z) => 0.006 * noise(x * 50, y * 50, z * 50, 4), amp: 0.008 })));
  }
  return L;
}

export const fine = (p, n) => (p[1] > 0.83 && p[2] > 0.02 && p[0] > -0.02 ? 1.7 : p[0] > 0.36 && p[1] < 0.1 ? 1.3 : 1);
// all of him but the nails. g: his body by itself, for laying things on
export function man() {
  const g = new Group([...torso(), ...neck(), ...head(), ...arm(1), ...arm(-1)], { k: 0.02 }), L = [g, ...gates(), ...hem()];
  // the two halves of the clay met down the middle of him, and he has the line of it from crown to waist, and along the arms
  L.push(seam(g, [1, 0, 0], 0, 0.0034, (x, y, z) => 0.012 - 0.0075 * smooth(0.8, 0.88, y) * smooth(-0.02, 0.05, z), { bone: [[S, 0.05], [P, 0.24], [C, 0.45], [C, 0.7], [N, 0.8], [H, 0.88]] }, (x, y) => y));
  return { g, L };
}
// hot in the middle, cooler in whatever is thin and far off, black where the scale has set
export const heat = v => {
  const [x, y, z] = v.p;
  if (v.glow > 0.3) return;
  const far = max(smooth(0.28, 0.0, y) * smooth(0.28, 0.42, abs(x)) * 0.5, smooth(1.04, 1.2, y) * 0.6, smooth(-0.14, -0.28, z) * 0.6, smooth(-0.05, -0.24, y) * smooth(0.3, 0.2, abs(x)) * 0.45), n = fbm(x * 9, y * 9, z * 9, 4, 21), scale = smooth(-0.02, 0.26, n);
  v.glow = clamp((1 - far) * (0.95 - 0.72 * scale) * (0.8 + 0.5 * noise(x * 30, y * 30, z * 30, 8)), 0.06, 1);
};
export default () => {
  const { g, L } = man();
  for (let i = 0; i < 9; i++) { // nails that kept the core from the clay
    const a = [0.7, -0.8, 2.3, -2.4, 0.2, 1.7, -1.5, 2.9, -0.2][i], y = [0.4, 0.46, 0.33, 0.36, 0.13, 0.22, 0.2, 0.1, 0.6][i], d = [sin(a), 0, cos(a)], p = land(g, [d[0] * 0.02, y, d[2] * 0.02], d, 0.3), b = y > 0.34 ? C : y > 0.16 ? P : S;
    L.push(rope([V.mad(p, d, -0.02), V.mad(p, d, 0.016)], 0.0042, { n: 3, k: 0.002, paint: ROD, bone: b }), box(V.mad(p, d, 0.017), [0.0105, 0.0032, 0.0105], 0.0012, { to: d, paint: ROD, bone: b, k: 0.001 }));
  }
  const all = new Group(L, { k: 0.006 });
  return make(all, { h: 0.0052, tris: 11000, tris2: 1400, name: 'casting', edge: 0.045, hue: 0.1, ao: 0.3, touch: heat });
};

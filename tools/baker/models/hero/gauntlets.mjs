// The fists. He never opens them: the right one is closed on the anchor, the left on the lantern, so each is a true grip round a bar of 37 mm that runs
// through (∓.632, .995, .03) along Z, forefinger and thumb in front. An oxhide glove, sewn between the fingers; over it a plate for the back of the hand with
// a ridge to every knuckle, two lames and a hood to each finger, two to the thumb, and a flared brass cuff with the sea of the order cut round its rim.
import { V, clamp, lerp, smooth, noise, ball, bar, limb, cut, Group } from '../../sdf.mjs';
import { rivets, engrave, stitches, stain, wear } from '../../matter.mjs';
import { B, hard, PLATE, LIP, GOLD, STRAP, HIDE } from './frame.mjs';
import { limbOf, girth, bent, soft, strap, buckle, pair } from './armour.mjs';
const { sin, cos, abs, max, min, floor, sqrt, hypot, PI } = Math;

const W = B[9], GRIP = [0.632, 0.995, 0.03], HOLE = 0.0186;
const Y = V.norm([GRIP[0] - W[0], GRIP[1] - W[1], 0]), K = [-Y[1], Y[0], 0], Z = [0, 0, 1]; // on along the hand, out of the back of it, towards the thumb
const P = (y, b, z) => [W[0] + Y[0] * y + K[0] * b, W[1] + Y[1] * y + K[1] * b, W[2] + z];
const AX = V.dot(V.sub(GRIP, W), Y), MID = GRIP[2] - W[2];
// round the grip: angle 0 is at the back of the hand, a quarter turn on the way the fingers go
const about = (a, r, z) => P(AX + sin(a) * r, cos(a) * r, z);
const D = PI / 180;
// each finger: where it lies along the bar, how thick, and [angle, distance] of its four points
const FINGERS = [
  { z: 0.0515, r: 0.0122, j: [[14, 0.036], [96, 0.0395], [156, 0.0345], [214, 0.0292]] },
  { z: 0.0255, r: 0.0125, j: [[19, 0.0375], [101, 0.0402], [160, 0.0345], [217, 0.0292]] },
  { z: -0.0005, r: 0.012, j: [[15, 0.0368], [99, 0.0392], [160, 0.034], [219, 0.0288]] },
  { z: -0.0252, r: 0.0106, j: [[7, 0.0345], [93, 0.0362], [153, 0.0318], [212, 0.0272]] },
];
const THUMB = [P(0.016, -0.012, 0.038), P(0.0495, -0.0425, 0.063), P(0.082, -0.0525, 0.0515), P(0.0995, -0.0505, 0.0235)];

// The sea of the order, cut round the cuffs: one line that climbs, curls over and rolls up, crest after crest, as on the rims of old bowls
const CREST = [[-0.3, 0.24], [-0.16, 0.08], [0.04, 0.02], [0.24, 0.08], [0.4, 0.26], [0.52, 0.52], [0.64, 0.8], [0.8, 0.98], [0.98, 0.95], [1.08, 0.76], [1.03, 0.56], [0.9, 0.49], [0.8, 0.6], [0.86, 0.73]];
const sea = ({ size, tall, pen }) => Object.assign((u, w) => {
  const x = (u / size - floor(u / size)) * size, y = w + tall / 2;
  let d = 1;
  for (const o of [0, size]) for (let i = 1; i < CREST.length; i++) {
    const ax = CREST[i - 1][0] * size, ay = CREST[i - 1][1] * tall, bx = CREST[i][0] * size - ax, by = CREST[i][1] * tall - ay, px = x + o - size * 0.2 - ax, py = y - ay, t = clamp((px * bx + py * by) / (bx * bx + by * by));
    d = min(d, hypot(px - bx * t, py - by * t) + (i > 11 ? pen * 0.25 : 0));
  }
  return smooth(pen * 1.35, pen * 0.5, d);
}, { size, tall });

function one(R) {
  const L = [], s0 = R ? 70 : 0;
  const HAND = (seed, seams) => stitches(HIDE(seed, { kind: 'glove', c: [0.3, 0.175, 0.125], wear: 0.6, wrinkle: 0.8 }), seams);
  // ── the glove: palm and back of the hand in one, narrow at the wrist
  const palm = [
    soft(limbOf(P(-0.03, 0, 0.004), P(0.1, 0, 0.0135), K, Z), girth([[0, 0.031, 0.036, 0.027, 0.036], [0.03, 0.0325, 0.039, 0.027, 0.039], [0.06, 0.0355, 0.0435, 0.022, 0.043], [0.09, 0.037, 0.048, 0.013, 0.0465], [0.113, 0.036, 0.047, 0.01, 0.0455]], 2.4), 0, 0.113, { k: 0.004, paint: HIDE(141 + R, { kind: 'glove', c: [0.3, 0.175, 0.125], wear: 0.6 }), bone: 9 }),
    // the heel of the hand and the ball of the thumb close the ring behind the bar
    limb(P(0.012, -0.012, -0.03), P(0.056, -0.022, -0.028), [[0, 0.019, 0.02], [1, 0.016, 0.017]], { side: Z, k: 0.012, paint: HIDE(141 + R, { kind: 'glove', c: [0.3, 0.175, 0.125], wear: 0.6 }), bone: 9 }),
    limb(THUMB[0], THUMB[1], [[0, 0.021, 0.02], [0.6, 0.0185, 0.0165], [1, 0.0132, 0.0132]], { side: Z, k: 0.01, paint: HAND(143 + R, { on: { line: [THUMB[0], THUMB[1]], out: [-1, -1, 0] }, rows: [0], every: 0.006 }), bone: 9 }),
  ];
  L.push(new Group(palm, { k: 0.006 }));
  const plates = [];
  FINGERS.forEach((f, i) => {
    const J = f.j.map(([a, r]) => about(a * D, r, f.z)), G = [], r = f.r, out = (a, b) => V.norm(V.sub(V.lerp(a, b, 0.5), about(0, 0, f.z)));
    const seam = { on: { line: J.map(q => V.add(q, [0, 0, r])), out: Z }, rows: [0], every: 0.0055, long: 0.0036, thread: [0.5, 0.42, 0.3] }, H = HAND(145 + i + R * 5, seam);
    const T = [1, 0.96, 0.9, 0.8];
    for (let k = 0; k < 3; k++) {
      const u = out(J[k], J[k + 1]);
      G.push(limb(J[k], J[k + 1], [[0, r * T[k], r * T[k] * 0.86], [0.5, r * (T[k] + T[k + 1]) * 0.485, r * (T[k] + T[k + 1]) * 0.4], [1, r * T[k + 1], r * T[k + 1] * 0.84]], { side: Z, k: 0.003, paint: H, bone: 9 }));
      if (k) G.push(ball(V.mad(J[k], out(J[k], J[k]), 0.001), [r * T[k] * 0.98, r * T[k] * 0.98, r * T[k] * 0.98], { k: 0.004, paint: H, bone: 9 }));
    }
    L.push(new Group(G, { k: 0.0025 }));
    // ── lames. The first two on the long bone, the second runs out over the joint; the hood over the middle bone
    // each is a little barrel, not a gutter, and where it runs over a joint it closes round it like the bowl of a spoon (o.round: where that joint lies)
    const lame = (a, b, y0, y1, k, seed, o = {}) => {
      const l = limbOf(a, b, out(a, b), Z), R0 = r * k + 0.0016, bowl = y => (o.round && y > o.round ? sqrt(max(0.00001, R0 * R0 - (y - o.round) ** 2)) - R0 : 0);
      return bent(l, { r: (y, q) => R0 * (1 - 0.05 * cos(q * 2)) + 0.0015 * sin(PI * clamp((y - y0) / (y1 - y0))) + bowl(y) + 0.0019 * max(0, 1 - abs(q) / 0.6) ** 1.4 + (o.point || 0) * max(0, 1 - abs(q) / 0.7) * smooth(y1 - 0.022, y1 - 0.008, y) + 0.0005 * noise(y * 90, q * 2 + s0, seed), mid: 0, half: 1.62, from: y0, to: q => y1 + (o.dip || 0) * cos(q), flare: [0, o.round ? 0.0012 : 0.0022, 0.009], thick: 0.0022, corner: 0.005, solid: 0.006, bone: 9 }, { paint: rivets((seed % 2 ? PLATE : LIP)(seed + R * 31, { wear: 1, dents: 0.2 }), { on: { round: r }, r: 0.0018, high: 0.0009, of: GOLD(6), at: [[r * 1.12, (y0 + y1) / 2], [-r * 1.12, (y0 + y1) / 2]] }) });
    };
    const l1 = V.len(V.sub(J[1], J[0])), l2 = V.len(V.sub(J[2], J[1]));
    if (!(R && i === 2)) plates.push(lame(J[1], J[2], -0.003, l2 + 0.0055, 0.97, 163 + i, { dip: 0.001, round: l2 - 0.002 }));
    plates.push(lame(J[0], J[1], l1 * 0.44, l1 + 0.0085, 1.08, 157 + i, { dip: 0.001, point: 0.0022, round: l1 - 0.001 }), lame(J[0], J[1], -0.002, l1 * 0.58, 1.16, 151 + i, { dip: 0.0025 }));
    // a low brass gadling on every knuckle; the third of the right hand has lost its hood, the last its stud
    if (!(R && i === 3)) {
      const u = out(J[0], J[1]), on = V.norm(V.sub(J[1], J[0]));
      plates.push(ball(V.mad(V.mad(J[0], on, l1 * 0.2), u, r * 1.16 + 0.0036), [0.0056, 0.0056, 0.0036], { F: [Z, on, u], ...hard(GOLD(179 + i, { wear: 1 }), 9) }));
    }
  });
  // ── the thumb over the fingers
  const TG = [], tr = [0.0132, 0.0122, 0.0095], tout = V.norm(V.sub(V.lerp(THUMB[2], THUMB[3], 0.3), about(0, 0, 0.04))), TH = HAND(149 + R, { on: { line: THUMB.slice(1).map(q => V.mad(q, tout, -0.004)).map(q => V.mad(q, Y, 0.011)), out: Y }, rows: [0], every: 0.0055, long: 0.0036 });
  for (let k = 1; k < 3; k++) TG.push(limb(THUMB[k], THUMB[k + 1], [[0, tr[k - 1], tr[k - 1] * 0.92], [0.5, (tr[k - 1] + tr[k]) * 0.48, (tr[k - 1] + tr[k]) * 0.42], [1, tr[k], tr[k] * 0.86]], { side: V.cross(V.sub(THUMB[k + 1], THUMB[k]), tout), k: 0.003, paint: TH, bone: 9 }));
  TG.push(ball(THUMB[2], 0.0121, { k: 0.004, paint: TH, bone: 9 }), ball(THUMB[1], 0.0128, { k: 0.004, paint: TH, bone: 9 }));
  L.push(new Group(TG, { k: 0.002 }));
  const tl = (a, b, y0, y1, r, seed, h = 1.45) => bent(limbOf(a, b, tout, V.cross(V.sub(b, a), tout)), { r: (y, q) => r * (1 - 0.1 * clamp(y / V.len(V.sub(b, a)))) + 0.0018 * sin(PI * clamp((y - y0) / (y1 - y0))) + 0.002 * max(0, 1 - abs(q) / 0.6) ** 1.4, mid: 0, half: h, from: y0, to: q => y1 + 0.003 * cos(q), flare: [0, 0.002, 0.012], thick: 0.0022, corner: 0.006, solid: 0.006, bone: 9 }, { paint: rivets(LIP(seed + R, { wear: 1 }), { on: { round: r }, r: 0.0018, high: 0.0009, of: GOLD(6), at: [[r * 1.05, (y0 + y1) / 2], [-r * 1.05, (y0 + y1) / 2]] }) });
  plates.push(tl(THUMB[2], THUMB[3], -0.004, 0.0275, 0.0132, 171), tl(THUMB[1], THUMB[2], -0.006, 0.033, 0.0152, 173), tl(THUMB[0], THUMB[1], 0.016, 0.046, 0.0205, 175, 1.3));
  // ── the plate over the back of the hand: ridges run together at the wrist, its edge is cut round each knuckle
  const O = limbOf(P(-0.02, 0, 0.0125), P(0.11, 0, 0.0125), K, Z), back = girth([[0, 0.034, 0.042, 0.03, 0.042], [0.03, 0.0385, 0.0445, 0.03, 0.044], [0.06, 0.0445, 0.05, 0.03, 0.049], [0.09, 0.0485, 0.0535, 0.03, 0.0515], [0.115, 0.0495, 0.054, 0.03, 0.052]], 2.7), at = f => f.z - 0.0125;
  const toe = z => FINGERS.reduce((m, f) => max(m, 1 - abs(z - at(f)) / 0.0128), 0), ridges = (y, z) => FINGERS.reduce((m, f) => max(m, 1 - abs(z - at(f) * lerp(0.42, 1, smooth(0.005, 0.1, y))) / lerp(0.0045, 0.0085, clamp(y / 0.1))), 0);
  plates.push(bent(O, { r: (y, q) => {
    const r = back(y, q), z = r * sin(q);
    return r + 0.0044 * max(0, ridges(y, z)) ** 1.2 * smooth(0.012, 0.04, y) + 0.0006 * noise(y * 60, q * 4 + s0, 3);
  }, mid: 0, half: y => lerp(1.25, 1.36, clamp(y / 0.1)), from: 0.012, to: q => 0.1035 + 0.0065 * toe(back(0.1, q) * sin(q)) - 0.012 * (1 - cos(q)), roll: [0, 0.0017, 0.0017], flare: [0, 0.0015, 0.014], thick: 0.0028, corner: 0.008, solid: 0.01, bone: 9 }, { paint: wear(PLATE(177 + R, { wear: 1, dents: 0.3 }), { edge: 0.7 }) }));
  L.push(new Group(plates, { k: 0.0006 }));
  // ── the cuff: it follows the forearm, longest over the back of the arm, where it runs out to a blunt point
  const d = V.norm(V.sub(W, B[8])), C = limbOf(V.mad(W, d, -0.085), V.mad(W, d, 0.035), K, Z), bell = girth([[-0.012, 0.0705, 0.07, 0.068, 0.07], [0.025, 0.0645, 0.0645, 0.063, 0.0645], [0.053, 0.0592, 0.0592, 0.058, 0.0592], [0.074, 0.0505, 0.052, 0.049, 0.052], [0.092, 0.0445, 0.0485, 0.0425, 0.0485], [0.112, 0.0455, 0.051, 0.0415, 0.051]]);
  const rim = q => 0.011 - 0.02 * max(0, cos(q)) ** 2.5;
  L.push(bent(C, { r: (y, q) => bell(y, q) + 0.0012 * noise(y * 26, q * 2 + s0, 6) - 0.002 * smooth(0.4, 0.8, noise(y * 20, q * 2.4 + s0, 9)) + 0.0011 * smooth(0.0022, 0.0008, abs(y - rim(q) - 0.041)), from: rim, to: q => 0.0975 + 0.0125 * max(0, cos(q)) ** 0.7, roll: [0.004, 0.0022, 0], flare: [0.0045, 0.0015, 0.02], thick: 0.0056, corner: 0, bone: 9 }, {
    paint: rivets(engrave(stain(GOLD(181 + R, { wear: 0.8, green: 0.5, dents: 0.4 }), { kind: 'green', from: [C.at(1.2, 0.09, 0.05), C.at(-1.3, 0.09, 0.05), C.at(0.2, 0.09, 0.05)], long: 0.05, amount: 0.5 }), sea({ size: (2 * PI * 0.066) / 11, tall: 0.0165, pen: 0.0014 }), { on: { round: 0.066 }, band: [0.012, 0.0345], frame: true, deep: 0.001, worn: 0.25, dirt: 1 }), { on: { round: 0.052 }, r: 0.0026, high: 0.0013, rows: [0.1], every: 0.017 }) }));
  // glove leather bulges out of the cuff at the wrist
  L.push(soft(C, (y, q) => bell(y, q) - 0.004 + 0.0016 * sin(y * 420 + 2 * sin(q)), 0.07, 0.122, { k: 0.004, paint: HIDE(183 + R, { kind: 'glove', c: [0.3, 0.175, 0.125], wrinkle: 0.9 }), bone: 9 }));
  L.push(strap(C, bell, 0.0885, 0.017, stitches(STRAP(185 + R), { on: { round: 0.048 }, rows: [0.0885 - 0.0056, 0.0885 + 0.0056], every: 0.0055, long: 0.0036, thread: [0.52, 0.44, 0.32] }), 9, { lift: 0.0034, climb: R ? -0.002 : 0.003 }));
  const bq = R ? -0.75 : -0.55;
  L.push(...buckle(C.at(bq, 0.0885 + (R ? -0.002 : 0.003) * sin(bq), bell(0.0885, bq) + 0.0044), C.out(bq), V.mul(C.side(bq), -1), 0.017, 9, 187, { end: 0.028, t: 0.0022, R: 0.05 }));
  // the bar itself, taken out of all of it
  L.push(cut(bar(P(AX, 0, MID - 0.12), P(AX, 0, MID + 0.12), HOLE, HOLE), { k: 0.001 }));
  return [new Group(L, { k: 0.0008 })];
}
export { one };
export const fine = 1.3, mm = 1.3;
export const bones = B;
export const poses = { turned: { 9: [0, 0, 30], 13: [25, 0, 0] } };
export const cast = [{ name: 'gauntlets', h: 0.0026, tris: 3380, tris2: 690, waste: 1.1 }];
export default () => pair(one, cast);

// The thighs and the knees. Quilted breeches of dark linen, a cuisse over them in front and outside, held by two leathers round the back; a poleyn that
// bends as a real one does: every plate of it is part of a drum about the hinge of the knee, the cop goes with the shin and slides down over the lame that
// goes with the thigh, so that a deep kneel opens nothing. The fan at its side carries the order's rose.
import { V, lerp, smooth, noise, ball, plate, Group } from '../../sdf.mjs';
import { rivets, engrave, rose, stain, stitches, silt } from '../../matter.mjs';
import { B, hard, PLATE, LIP, GOLD, BRONZE, STRAP, PADDED } from './frame.mjs';
import { limbOf, girth, bent, soft, strap, buckle, hinge, pair } from './armour.mjs';
const { sin, cos, abs, max, PI, sqrt } = Math;

const thigh = girth([[0, 0.1, 0.098, 0.102, 0.082], [0.08, 0.1, 0.098, 0.103, 0.086], [0.18, 0.095, 0.091, 0.097, 0.084], [0.27, 0.0865, 0.08, 0.087, 0.075], [0.34, 0.078, 0.072, 0.077, 0.068], [0.4, 0.073, 0.069, 0.071, 0.066], [0.44, 0.073, 0.07, 0.071, 0.067], [0.5, 0.066, 0.067, 0.07, 0.065]]);

function one(R) {
  const H = B[14], K = B[15], A = B[16], L = limbOf(H, K, [0, 0, 1], [1, 0, 0]), N = limbOf(K, A, [0, 0, 1], [1, 0, 0]), S = [], K1 = [], Q = [], s0 = R ? 50 : 0;
  // ── breeches. Behind the knee they gather in folds that run round and up
  const cloth = (y, q) => {
    const behind = smooth(0.2, -0.6, cos(q)), low = smooth(0.31, 0.39, y) * smooth(0.455, 0.44, y);
    // below the strap they are tucked into the boot
    return thigh(y, q) - 0.011 * smooth(0.432, 0.446, y) + low * behind * 0.0055 * sin(y * 260 + 1.4 * sin(q * 2 + 1) + 2.5 * noise(q * 1.5 + s0, y * 18, 2)) + 0.0035 * noise(q * 2.2 + s0, y * 13, 5) * (1 - low) + 0.0022 * abs(sin(q * 9)) * (1 - low);
  };
  S.push(soft(L, cloth, 0.0, 0.498, { k: 0.002, paint: silt(PADDED(31 + R, { cloth: { c: [0.42, 0.4, 0.355], dirt: 0.5, worn: 0.5, salt: 0.4 }, on: { round: 0.085 }, size: 0.036, puff: 0.004 }), { up: 0.2, corners: 0.5, below: 0.42, splash: 0.12 }), bone: [[14, 0], [14, 0.78], [15, 0.97]] }));
  // ── cuisse. A rolled edge above, a rib to stop a point that slides up, and a low ridge down the front
  const dent = (y, q) => 0.0018 * noise(y * 22 + s0, q * 1.6, 3 + s0, 7) - 0.0035 * smooth(0.5, 0.85, noise(y * 13, q * 1.9 + s0, 9, 12));
  const rib = q => 0.235 + 0.03 * abs(sin(q * 0.5)) - 0.012 * cos(q), cuisse = (y, q) => thigh(y, q) + 0.0075 + 0.0042 * smooth(0.006, 0.0015, abs(y - rib(q))) * smooth(1.9, 1.6, abs(q - 0.42)) + 0.0045 * max(0, 1 - abs(q) / 0.35) ** 1.4 * smooth(0.225, 0.27, y) + dent(y, q);
  const held = [[0.98, 0.2], [0.98, 0.3], [-0.9, 0.2], [-0.9, 0.3]].map(([q, y]) => L.at(q, y, cuisse(y, q)));
  S.push(bent(L, { r: cuisse, mid: 0.42, half: y => 1.92 - 0.12 * smooth(0.25, 0.33, y), from: q => 0.115 + 0.02 * cos(q - 0.9), to: q => 0.352 - 0.022 * max(0, cos(q)) ** 2, roll: [0.0042, 0.003, 0], flare: [0.006, 0.004, 0.028], thick: 0.0032, corner: 0.02, solid: 0.02, bone: 14 }, { paint: rivets(stain(PLATE(33 + R), { kind: 'rust', from: held, long: 0.07, wide: 0.013, amount: 0.6 }), { on: { round: 0.095 }, r: 0.004, of: GOLD(8), at: [[-0.12, 0.2], [-0.12, 0.215], [-0.12, 0.292], [-0.12, 0.307], [0.205, 0.2], [0.205, 0.215], [0.205, 0.292], [0.205, 0.307], [0.0, 0.342], [0.075, 0.345], [-0.075, 0.342]] }) }));
  // a second, smaller plate behind it on hinges, for what comes from the side
  for (const y of [0.22, 0.31]) Q.push(...hinge(L, 1.46, y, cuisse(y, 1.46) + 0.0005, 14, GOLD(34, { green: 0.5 }), 0.9));
  const over = (y, q) => max(cuisse(y, q) * (abs(q - 0.42) < 1.9 ? 1 : 0), cloth(y, q) - 0.001);
  for (const [y, w, q, seed] of [[0.208, 0.022, 2.75, 35], [0.3, 0.02, 2.9, 37]]) {
    S.push(strap(L, over, y, w, stitches(STRAP(seed + R), { on: { round: 0.09 }, rows: [y - w * 0.33, y + w * 0.33], every: 0.0062, thread: [0.52, 0.44, 0.32] }), 14, { mid: 0.42 + PI, half: 1.5, climb: R ? 0.004 : -0.005, lift: 0.0034 }));
    const a = q + (R ? 0.3 : 0), yy = y + (R ? 0.004 : -0.005) * sin(a - 0.42 - PI);
    Q.push(...buckle(L.at(a, yy, over(yy, a) + 0.0042), L.out(a), V.mul(L.side(a), -1), w, 14, seed, { end: 0.036 }));
  }
  // ── the knee. X is its hinge: angle 0 in front, a quarter turn on above; h runs from the inside (0) to the outside (0.18)
  const J = limbOf([K[0] - 0.09, K[1], K[2]], [K[0] + 0.09, K[1], K[2]], [0, 0, 1], [0, 1, 0]);
  // a bowl turned about the hinge: it closes on the pivots at either side
  const drumOf = (R0, w) => h => R0 * max(0.02, 1 - (abs(h - 0.09) / w) ** 3.1) ** 0.46;
  const under = drumOf(0.0915, 0.0825), cop0 = drumOf(0.0985, 0.0885);
  // the lame of the thigh: most of it is hidden until he kneels
  S.push(bent(J, { r: (h, q) => under(h, q) + 0.004 * max(0, 1 - abs(h - 0.09) / 0.03), mid: 0.16, half: h => 1.25 - 0.25 * (abs(h - 0.09) / 0.09) ** 2, from: 0.011, to: 0.169, roll: [0, 0, 0.0026], thick: 0.0028, corner: 0.02, solid: 0.022, bone: 14 }, { paint: { ...rivets(LIP(38 + R), { on: { round: 0.09 }, r: 0.0036, of: GOLD(8), at: [[0.112, 0.035], [0.112, 0.145]] }), slides: true } }));
  // the cop, keeled, drawn out to a point in the middle; its keel has met many a stone
  const cop = (h, q) => cop0(h, q) + 0.0135 * max(0, 1 - abs(h - 0.09) / 0.036) ** 1.35 * (0.55 + 0.45 * cos(q * 1.35)) + 0.0014 * noise(h * 40, q * 3 + s0, 4, 6) - 0.003 * smooth(0.006, 0, abs(q + 0.25 - s0 * 0.007)) * smooth(0.012, 0.004, abs(h - 0.09));
  K1.push(bent(J, { r: cop, mid: -0.03, half: h => 0.78 + 0.08 * max(0, 1 - abs(h - 0.09) / 0.03) + 0.35 * smooth(0.055, 0.085, abs(h - 0.09)), from: 0.004, to: 0.176, roll: [0, 0, 0.0034], thick: 0.0034, corner: 0.012, solid: 0.012, bone: 15 }, { paint: rivets(stain(LIP(39 + R, { dents: 0.35 }), { kind: 'green', from: [[K[0] + 0.09, K[1] - 0.05, K[2] + 0.03]], long: 0.05, wide: 0.02, amount: 0.5 }), { on: { round: 0.1 }, r: 0.0036, of: GOLD(9), at: [[0.05, 0.03], [-0.055, 0.03], [0.05, 0.15], [-0.055, 0.15]] }) }));
  // the lame of the shin closes the gap to the greave
  const shin = girth([[0.02, 0.092, 0.084, 0.07, 0.078], [0.045, 0.0835, 0.081, 0.07, 0.076], [0.07, 0.0765, 0.0785, 0.07, 0.074], [0.09, 0.0745, 0.0795, 0.07, 0.0755]]);
  K1.push(bent(N, { r: (y, q) => shin(y, q) + 0.0085 * max(0, 1 - abs(q) / 0.45) ** 1.6 + 0.001 * noise(y * 50, q * 3 + s0, 8), mid: 0, half: 1.5, from: 0.03, to: q => 0.088 + 0.01 * cos(q), roll: [0, 0.0038, 0], flare: [0, 0.0035, 0.02], thick: 0.0032, corner: 0.012, solid: 0.014, bone: 15 }, { paint: rivets(PLATE(42 + R, { wear: 0.95 }), { on: { round: 0.08 }, r: 0.0036, of: GOLD(9), at: [[0.085, 0.07], [-0.085, 0.07]] }) }));
  // ── the fan outside: it grows out of the cop, seven ribs like a shell, its rim scalloped, the rose of the order cut into it and half worn away
  const c = [K[0] + 0.0835, K[1] + 0.004, K[2] - 0.012], FAN = [[0, 0, -1], [0, 1, 0], [1, 0, 0]], out = [], lobe = a => abs(cos(a * 1.9));
  for (let i = 0; i < 64; i++) {
    const a = (i / 64) * 2 * PI - PI, behind = smooth(2.5, 1.3, abs(a)), r = lerp(0.043, 0.0485 + 0.0155 * lobe(a) ** 0.6, behind);
    out.push([cos(a) * r, sin(a) * r * 1.04]);
  }
  const ribs = (x, y) => {
    const r = sqrt(x * x + y * y), a = Math.atan2(y, x), behind = smooth(2.5, 1.3, abs(a));
    return 0.0075 - 2.1 * r * r + 0.0055 * (lobe(a) ** 0.7 - 0.6) * behind * smooth(0.037, 0.048, r) + 0.0014 * smooth(0.0032, 0.0012, abs(r - 0.0365));
  };
  K1.push(plate(c, out, 0.0026, { F: FAN, bow: ribs, round: 0.001, ...hard(engrave(BRONZE(44 + R, { wear: 0.85, green: 0.45, polish: 0.6 }), rose({ r: 0.033, pen: 0.0011 }), { on: { c, to: [1, 0, 0], side: [0, 0, -1], turn: 0 }, deep: 0.0011, worn: 0.3, dirt: 1 }), 15) }));
  K1.push(ball(V.add(c, [0.0095, 0, 0]), [0.0046, 0.0075, 0.0075], hard(GOLD(45, { wear: 1 }), 15)));
  // inside, where the knees brush each other, only a flat boss
  K1.push(ball([K[0] - 0.0795, K[1], K[2] + 0.012], [0.0055, 0.034, 0.036], hard(PLATE(48 + R, { wear: 1 }), 15)), ball([K[0] - 0.0855, K[1], K[2] + 0.012], [0.003, 0.007, 0.007], hard(GOLD(45), 15)));
  // the leather that keeps the poleyn on, round the hollow of the knee
  const hollow = (y, q) => max(cloth(y, q), 0.071);
  K1.push(strap(L, hollow, 0.42, 0.018, stitches(STRAP(46 + R), { on: { round: 0.075 }, rows: [0.42 - 0.006, 0.42 + 0.006], every: 0.006, thread: [0.5, 0.42, 0.3] }), 15, { mid: PI, half: 1.55, lift: 0.0032, stiff: false }));
  Q.push(...buckle(L.at(2.35, 0.42, hollow(0.42, 2.35) + 0.004), L.out(2.35), L.side(2.35), 0.018, 15, 47, { end: 0.026 }));
  return [S, K1, Q].map(l => new Group(l, { k: 0.0008 }));
}
export { one };
export const mm = 1.7;
export const bones = B;
export const poses = { kneel: { 14: [-95, 0, 0], 15: [100, 0, 0], 18: [-20, 0, 0], 19: [60, 0, 0] } };
export const cast = [{ name: 'thighs', h: 0.0042, tris: 1520, tris2: 340, waste: 1.05 }, { name: 'knees', h: 0.003, tris: 1940, tris2: 440, waste: 1.35 }, { name: 'buckles', h: 0.0017, tris: 520, tris2: 115, waste: 1, blocks: true }];
export default () => pair(one, cast);

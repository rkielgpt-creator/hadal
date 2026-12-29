// Below the knee: a leg inside its armour instead of a stovepipe. The greave is two plates shaped to the calf, hinged outside, strapped round the back and
// closing on the ankle; under it an oiled leather boot that creases where the foot bends; over the instep a sabaton of five lames and a brass toe cap, all
// of it on the leaden sole of a diver, nailed with brass and shod with iron bars. The sea has never left these: mud below, a tide line under the knee.
import { V, clamp, lerp, smooth, noise, ball, box, plate, curve, cut, Group } from '../../sdf.mjs';
import { n3, f2, rim, shelter, over, lead, rivets, engrave, waves, stain, silt, stitches } from '../../matter.mjs';
import { B, hard, sea, PLATE, LIP, BLACK, GOLD, STRAP, HIDE } from './frame.mjs';
import { limbOf, girth, bent, soft, strap, buckle, hinge, pair } from './armour.mjs';
const { sin, cos, abs, max, min, PI, exp } = Math;

// the outer form of the greave: straight down the shin, deep and wide behind at the calf, drawn in above the ankle bone
export const calf = girth([[0, 0.07, 0.07, 0.076, 0.068], [0.05, 0.068, 0.071, 0.081, 0.069], [0.1, 0.066, 0.077, 0.091, 0.073], [0.15, 0.063, 0.078, 0.0955, 0.074], [0.2, 0.0605, 0.073, 0.0905, 0.07], [0.26, 0.057, 0.062, 0.076, 0.06], [0.32, 0.0545, 0.0525, 0.061, 0.0515], [0.365, 0.055, 0.0495, 0.0545, 0.0485], [0.4, 0.059, 0.0525, 0.056, 0.0515], [0.44, 0.064, 0.058, 0.06, 0.056]]);
// the foot, from the heel to the toe, above the sole: up, outside, down, inside
// it was laid out a size too long, and is drawn in before the ball of the foot: z along the ground, H along the line from the heel
const Z = z => (z < 0.07 ? z : 0.07 + (z - 0.07) * 0.8), H = h => Z(h - 0.1) + 0.1;
const instep = girth([[H(0.02), 0.1, 0.04, 0.03, 0.04], [H(0.07), 0.118, 0.052, 0.03, 0.05], [H(0.11), 0.103, 0.056, 0.03, 0.053], [H(0.15), 0.083, 0.06, 0.03, 0.056], [H(0.19), 0.068, 0.063, 0.03, 0.06], [H(0.23), 0.057, 0.064, 0.03, 0.063], [H(0.27), 0.049, 0.06, 0.03, 0.062], [H(0.3), 0.043, 0.051, 0.03, 0.056], [H(0.325), 0.035, 0.037, 0.02, 0.044], [H(0.345), 0.02, 0.018, 0.012, 0.024]], 2.35);
const dirty = p => silt(p, { up: 0.42, corners: 0.6, below: 0.018, splash: 0.14 });
// round the ankles it has dried on in crusts that thin out up the calf; edges have rubbed themselves clean again
const caked = p => over(dirty(p), {
  look(t) {
    const [X, Y, Z] = t.p, n = f2(X * 30, Y * 19, Z * 30, 611), g = n3(X * 260, Y * 260, Z * 260, 612), k = smooth(0.37, 0.1, Y + 0.06 * n), m = 0.8 * smooth(0.42, 0.8, 0.6 * k + 0.5 * n * k + 0.17 * g + 0.4 * shelter(t) * k) * (1 - 0.8 * clamp(rim(t)));
    if (m <= 0.01) return;
    t.c = V.lerp(t.c, V.lerp([0.21, 0.18, 0.135], [0.45, 0.41, 0.33], clamp(0.45 + 0.7 * n + 0.3 * g)), m);
    t.rough = lerp(t.rough, 0.92, m);
    t.metal = lerp(t.metal, 0, m);
  },
});

function one(R) {
  const K = B[15], A = B[16], L = limbOf(K, A, [0, 0, 1], [1, 0, 0]), S = [], Q = [], q0 = R ? 40 : 0, dent = (y, q) => 0.0018 * noise(y * 26 + q0, q * 1.7, 3 + q0, 7) + 0.0022 * smooth(0.35, 0.75, noise(y * 14, q * 2.2 + q0, 9, 11));
  const run = [0.1, 0.215, 0.33].map(y => L.at(1.62, y + 0.012, calf(y, 1.62) + 0.002)), under = [[0.7, 0.128], [-0.5, 0.128], [2.6, 0.128], [0.4, 0.312], [-2.5, 0.312], [-2.9, 0.13]].map(([q, y]) => L.at(q, y, calf(y, q)));
  const steel = (seed, o) => caked(stain(stain(PLATE(seed, o), { kind: 'green', from: run, long: 0.07, wide: 0.01, amount: 0.7 }), { kind: 'rust', from: under, long: 0.06, wide: 0.011, amount: 0.65 }));
  // ── the boot under it all: seen in the hollow of the knee, at the ankle and over the instep
  const boot = (y, q) => calf(max(y, 0), q) - 0.0045 + 0.0045 * smooth(0.019, 0.015, y) + (y > 0.35 ? 0.0028 * sin((y - 0.35) * 330 + 1.6 * sin(q) + 2 * noise(q * 1.4, y * 30, q0)) * smooth(0.35, 0.385, y) : 0);
  S.push(soft(L, boot, 0.002, 0.445, { k: 0.003, paint: caked(HIDE(61 + R, { wrinkle: 0.7 })), bone: [[15, 0], [15, 0.81], [16, 1]] }));
  // ── back plate, two bellies of the calf under one sheet, cut low behind the knee and high over the tendon
  const back = (y, q) => {
    const a = abs(q) - PI, g = exp(-((a / 0.2) ** 2));
    return calf(y, q) - 0.0012 - 0.0045 * g * smooth(0.05, 0.12, y) * smooth(0.25, 0.17, y) + 0.003 * exp(-((a / 0.13) ** 2)) * smooth(0.2, 0.28, y) + dent(y, q);
  };
  S.push(bent(L, { r: back, mid: PI, half: 1.62, from: q => 0.052 + 0.03 * max(0, -cos(q)) ** 1.5, to: q => 0.373 + 0.004 * max(0, -cos(q)) ** 2, roll: [0.0036, 0.0032, 0], flare: [0.005, 0.0075, 0.03], thick: 0.003, corner: 0.004, solid: 0.02, bone: 15 }, { paint: steel(52 + R, { dents: 0.35 }) }));
  // the two halves of the calf are joined by a strip riveted down the back: it is what he shows whoever follows him
  S.push(bent(L, { r: (y, q) => back(y, q) + 0.0026, mid: PI, half: y => 0.0085 / back(y, PI), from: 0.092, to: 0.372, thick: 0.004, corner: 0.003, solid: 0.008, bone: 15 }, { paint: rivets(LIP(56 + R, { wear: 1 }), { on: { round: 0.09 }, r: 0.0036, high: 0.0018, of: GOLD(5, { wear: 0.9 }), at: Array.from({ length: 11 }, (_, i) => 0.1 + i * 0.026).filter((_, i) => i !== (R ? 8 : 3)).flatMap(y => [[PI * 0.09, y], [-PI * 0.09, y]]) }) }));
  // ── front plate over it, with a keel from knee to instep where a blade is meant to slide off, and a flute to either side of it that runs out at both ends
  const front = (y, q) => calf(y, q) + 0.0022 + 0.0085 * max(0, 1 - abs(q) / 0.55) ** 1.7 + 0.0034 * max(0, 1 - abs(abs(q) - 0.74 + 0.5 * (y - 0.2)) / 0.16) ** 1.3 * smooth(0.07, 0.13, y) * smooth(0.36, 0.28, y) + 0.0016 * smooth(0.06, 0.03, abs(abs(q) - 1.42)) + dent(y, q + 9);
  S.push(bent(L, { r: front, mid: 0, half: 1.6, from: q => 0.044 + 0.016 * (1 - cos(q)), to: q => 0.386 - 0.013 * sin(min(abs(q), 1.57)) ** 2, roll: [0.0036, 0.0036, 0], flare: [0.004, 0.0075, 0.03], thick: 0.0032, corner: 0.004, solid: 0.02, bone: 15 }, { paint: rivets(steel(50 + R), { on: { round: 0.07 }, r: 0.0036, high: 0.0017, of: GOLD(5), at: [[0.098, 0.075], [0.098, 0.17], [0.098, 0.27], [0.085, 0.37], [-0.098, 0.075], [-0.098, 0.17], [-0.098, 0.27], [-0.085, 0.37]] }) }));
  // ── hinges outside, straps round it with their buckles behind
  for (const y of [0.1, 0.215, 0.33]) Q.push(...hinge(L, 1.62, y, front(y, 1.62), 15, GOLD(54, { green: 0.5 }), y > 0.3 ? 0.85 : 1));
  const over = (y, q) => max(front(y, q), back(y, q));
  for (const [y, w, q, seed] of [[0.122, 0.021, 2.45, 63], [0.302, 0.018, 2.3, 65]]) {
    const yy = y + (R ? 0.004 : 0);
    S.push(strap(L, over, yy, w, dirty(stitches(STRAP(seed + R, { salt: 0.5 }), { on: { round: 0.08 }, rows: [yy - w * 0.32, yy + w * 0.32], every: 0.006, thread: [0.5, 0.42, 0.3] })), 15, { climb: R ? -0.004 : 0.005, mid: PI }));
    const a = q + (R ? 0.25 : 0);
    Q.push(...buckle(L.at(a, yy + (R ? -0.004 : 0.005) * sin(a - PI), over(yy, a) + 0.0036), L.out(a), L.side(a), w, 15, seed, { end: 0.04 }));
  }
  // ── the foot
  const F = limbOf([0.143, 0.03, -0.1], [0.152, 0.03, Z(0.245)], [0, 1, 0], [1, 0, 0]), T = [];
  T.push(soft(F, (h, q) => instep(h, q) - 0.004 + 0.002 * sin(h * 300 + 3 * noise(q * 2, h * 20, q0)) * smooth(0.14, 0.1, h), 0.04, H(0.325), { k: 0.006, paint: dirty(HIDE(67 + R, { wrinkle: 0.8 })), bone: [[16, 0.55], [17, 0.75]] }));
  // each lame over the next, down to the toe; the joint of the toes lies between the third and the fourth
  const bow = (y, q) => 0.0045 * max(0, 1 - abs(q) / 0.5) ** 1.6;
  [[0.088, 0.142, 0.0092, 16], [0.126, 0.178, 0.0072, 16], [0.164, 0.214, 0.0054, 16], [0.2, 0.25, 0.0038, 17], [0.236, 0.288, 0.0024, 17]].map(([a, b, ...q]) => [H(a), H(b), ...q]).forEach(([a, b, o, bone], i) =>
    T.push(bent(F, { r: (h, q) => instep(h, q) + o + bow(h, q) + 0.0012 * noise(h * 40, q * 2 + i, q0, 4), mid: 0, half: 1.52, from: q => a - 0.006 * cos(q), to: q => b + 0.009 * cos(q) - 0.004, roll: [0, 0.0026, 0], flare: [-0.002, 0.0036, 0.022], thick: 0.0028, corner: 0.005, solid: 0.012, bone }, { paint: rivets(caked(i % 2 ? PLATE(70 + i + R * 5, { wear: 0.95 }) : LIP(70 + i + R * 5)), { on: { round: 0.055 }, r: 0.0034, high: 0.0016, of: GOLD(6), at: [[0.069, (a + b) / 2 + 0.004], [-0.069, (a + b) / 2 + 0.004]] }) })));
  T.push(bent(F, { r: (h, q) => instep(h, q) + 0.0012 + bow(h, q) * 1.3 - (R ? 0.004 * exp(-(((h - H(0.315)) / 0.014) ** 2) - ((q - 0.5) / 0.4) ** 2) : 0), mid: 0, half: 1.62, from: q => H(0.268) - 0.006 * cos(q), to: () => H(0.3455), roll: [0.0024, 0, 0], thick: 0.02, corner: 0.002, solid: 0.03, bone: 17 }, { paint: dirty(rivets(engrave(GOLD(76 + R, { wear: 0.85, dents: 0.5 }), waves({ size: 0.026 }), { on: { round: 0.05 }, band: [H(0.281), H(0.281) + 0.012], frame: true, worn: 0.5 }), { on: { round: 0.05 }, r: 0.0022, high: 0.001, rows: [H(0.2745)], every: 0.013 })) }));
  // ── a cup of steel round the heel, open above for the tendon, with a stud for the lowest strap
  const C = limbOf([0.142, 0.16, -0.022], [0.143, 0.02, -0.034], [0, 0, 1], [1, 0, 0]), cup = girth([[0, 0.05, 0.05, 0.054], [0.04, 0.055, 0.053, 0.0575], [0.08, 0.066, 0.0555, 0.066], [0.14, 0.07, 0.058, 0.075]]);
  T.push(bent(C, { r: (h, q) => cup(h, q) + 0.004 * max(0, 1 - abs(abs(q) - PI) / 0.4) ** 1.5 + 0.001 * noise(h * 40, q * 2, q0), mid: PI, half: 1.75, from: q => 0.021 - 0.012 * sin(abs(q)) ** 2, to: 0.13, roll: [0.003, 0, 0.0], flare: [0.004, 0, 0.02], solid: 0.02, bone: 16 }, { paint: caked(rivets(PLATE(80 + R, { wear: 0.9 }), { on: { round: 0.06 }, rows: [0.112], every: 0.02, r: 0.0034, of: GOLD(7) })) }));
  // the strap that holds the sole on, over the instep, buckled outside
  T.push(strap(F, (h, q) => instep(h, q) + 0.0105 + bow(h, q), 0.118, 0.017, dirty(STRAP(69 + R)), 16, { half: 1.5, mid: 0, lift: 0.0034 }));
  Q.push(...buckle(F.at(0.95, 0.118, instep(0.118, 0.95) + 0.0165), F.out(0.95), F.side(0.95), 0.017, 16, 68, { end: 0.028 }));
  // ── the sole: lead, thick, a brass welt nailed round it, iron bars across below; heel and tread are two, so that the toes can bend. Worn away where he
  // comes down on it, behind and outside
  const lay = [[1, 0, 0], [0, 0, 1], [0, -1, 0]], x = 0.146, heel = [[-0.054, Z(0.108)], [-0.055, 0.05], [-0.05, -0.02], [-0.052, -0.068], [-0.041, -0.099], [-0.018, -0.115], [0.014, -0.116], [0.041, -0.102], [0.055, -0.072], [0.055, -0.02], [0.062, 0.05], [0.068, Z(0.108)]],
    tread = [[-0.054, 0.113], [-0.06, 0.155], [-0.055, 0.2], [-0.036, 0.236], [-0.006, 0.252], [0.028, 0.246], [0.056, 0.222], [0.071, 0.185], [0.073, 0.145], [0.068, 0.113]].map(([a, b]) => [a, Z(b)]);
  // the same outlines, rounded: the straight cut across the ball of the foot stays straight
  const round = P => P.flatMap((p, i) => (i === P.length - 1 ? [p] : curve([P[max(i - 1, 0)], p, P[i + 1], P[min(i + 2, P.length - 1)]].map(q => [...q, 0]), 6).slice(2, 4).map(q => [q[0], q[1]])));
  const LEADEN = silt(sea(lead({ bloom: 0.55, dents: 0.9, seed: 82 + R }), 82), { up: 0.35, corners: 0.3, below: 0.004, splash: 0.03, c: [0.36, 0.34, 0.3] }), WELT = dirty(GOLD(84 + R, { wear: 0.8, green: 0.5 })), IRON = BLACK(86, { rust: 0.6 });
  const sole = [plate([x, 0.0215, 0], round(heel), 0.0155, { F: lay, round: 0.005, ...hard(LEADEN, 16) }), plate([x, 0.0195, 0], round(tread), 0.0135, { F: lay, round: 0.005, ...hard(LEADEN, 17) })];
  const foot = new Group([...sole, plate([x, 0.0395, 0], round(heel).map(([a, b]) => [a * 1.04, b < 0 ? b * 1.015 : b]), 0.0034, { F: lay, round: 0.0018, ...hard(WELT, 16) }), plate([x, 0.0355, 0], round(tread).map(([a, b]) => [a * 1.05, b > 0.11 ? b * 1.012 : b]), 0.0034, { F: lay, round: 0.0018, ...hard(WELT, 17) }),
    ...[-0.088, -0.045, 0.0, 0.045, 0.082].map(z => box([x + 0.002, 0.0045, z], [0.044, 0.0045, 0.0075], 0.002, hard(IRON, 16))), ...[0.138, 0.176, 0.212].map(Z).map((z, i) => box([x + 0.006, 0.0045, z], [i > 1 ? 0.036 : 0.05, 0.0045, 0.0075], 0.002, hard(IRON, 17))),
    cut(box([x + 0.024, -0.004, -0.126], [0.09, 0.03, 0.016], 0.004, { to: [0.12, 0.72, -0.7], side: [1, 0, 0.18], paint: LEADEN, k: 0.008 }))], { k: 0.0008 });
  T.push(foot);
  const nail = (o, i, bone, y) => {
    const [a, b] = o;
    return (i + R) % 7 === 3 ? null : ball([x + a * 1.02, y, b * 1.008], 0.0052, hard(GOLD(88, { wear: 0.9 }), bone));
  };
  T.push(...heel.slice(1, -1).map((p, i) => nail(p, i, 16, 0.0225)), ...tread.slice(1, -1).map((p, i) => nail(p, i, 17, 0.02)));
  return [S, T, Q].map(l => new Group(l, { k: 0.0008 }));
}
export { one };
export const mm = 1.7;
export const bones = B;
export const poses = { step: { 14: [-40, 0, 0], 15: [50, 0, 0], 16: [15, 0, 0], 17: [-35, 0, 0], 20: [-20, 0, 0], 21: [-30, 0, 0] } };
export const cast = [{ name: 'greaves', h: 0.004, tris: 1880, tris2: 365, waste: 1.06 }, { name: 'feet', h: 0.0032, tris: 2540, tris2: 490, waste: 1.15 }, { name: 'buckles', h: 0.0017, tris: 560, tris2: 120, waste: 1, blocks: true }];
export default () => pair(one, cast);

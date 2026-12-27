// Her arms. They were always long, for reaching up to a lamp, and they have gone on
import { AXES, ELBOW, Group, HANDS, LAY, N, SHOULDER, STAND, TAU, V, WRIST, abs, ball, clamp, cos, field, frame, hash, hypot, lathe, lerp, limb, max, min, mixIn, noise, ring, rope, sin, skin, smooth, nail, only } from './_rig.mjs';
import { make } from '../../mesh.mjs';
import { arm } from '../../anatomy.mjs';
import { CRAPE } from './_maw.mjs';
import { brass } from '../../matter.mjs';

const GOLD = brass({ polish: 0.85, brown: 0.25, green: 0, wear: 0.7, grime: 0.3, seed: 3 }), JET = { c: [0.022, 0.021, 0.026], rough: 0.12, lay: LAY.glass, scl: 6 };
const t_ = s => (s > 0 ? 'L' : 'R'), SLEEVE = CRAPE({ c: [0.06, 0.055, 0.068] });
// sleeves as they were worn then: full at the shoulder, and tight from there on. The fulness has gone out of them
export const puff = s => {
  const S = SHOULDER(s), E = ELBOW(s), d = V.norm(V.sub(E, S)), F = frame(d, [0, 0, 1]), folds = (x, y, z) => { const q = V.sub([x, y, z], S), a = Math.atan2(V.dot(q, F[2]), V.dot(q, F[0])), h = V.dot(q, d); return 0.0085 * abs(sin(a * 6.5 + 1.6 * noise(h * 9, a, s, 3))) * smooth(-0.06, 0.03, h) * smooth(0.27, 0.1, h) - 0.004 + 0.004 * noise(x * 24, y * 24, z * 24, 4); };
  return limb(V.mad(S, d, -0.035), V.mad(S, d, 0.3), [[0, 0.06, 0.064], [0.22, 0.092, 0.095], [0.5, 0.088, 0.09], [0.78, 0.058, 0.06], [1, 0.043, 0.044]], { paint: SLEEVE, bone: [[N.chest, 0], [N['arm' + t_(s)], 0.24]], k: 0.03, bump: folds, amp: 0.013 });
};
export const puffs = () => [puff(1), puff(-1)];
// a lady's mitts: black lace that leaves the fingers bare
const mitt = (t, W, d) => {
  const q = V.sub(t.p, W), h = V.dot(q, d), r = V.mad(q, d, -h), a = Math.atan2(r[0], r[2]), on = smooth(-0.21, -0.2, h) * smooth(0.094, 0.088, h + 0.006 * cos(a * 14));
  if (on <= 0) return;
  const u = a * 3.4, v = h * 44, i = Math.floor(v), f = ((u + (i % 2) * 0.5) % 1 + 1) % 1 - 0.5, g = v - i - 0.5, m = max(smooth(0.33, 0.25, abs(hypot(f * 1.1, g) - 0.3)), 0.75 * smooth(0.36, 0.3, hypot(f * 2, g * 2)), smooth(0.4, 0.46, abs(g)) * 0.6), hem = max(smooth(0.006, 0.002, abs(h + 0.204)), smooth(0.006, 0.002, abs(h - 0.086)));
  mixIn(t, [0.028, 0.026, 0.032], clamp(max(m, hem) + 0.22) * on * 0.93, 0.7);
};
const PALE = skin({ tone: [0.45, 0.4, 0.37], dead: 0.5, wet: 0.7, blue: 0.35, red: 0.4, veins: 1, wrinkles: 1.1, pruned: 1, seed: 6 }), NAILS = nail({ c: [0.3, 0.24, 0.22], dirt: 0.7 });
export const one = s => {
  const S = SHOULDER(s), E = ELBOW(s), W = WRIST(s), t = t_(s), d = V.norm(V.sub(W, E)), up = V.norm(V.sub(E, S)), L = [], stand = STAND(s), fb = i => ['f' + i + 'a' + t, 'f' + i + 'b' + t].map(n => N[n]);
  // the blood of those who walk on their hands goes down into them, and stays there
  const B3 = frame(d, V.norm(V.sub(V.lerp(S, W, 0.5), E))), LF = V.len(V.sub(W, E)), cords = (x, y, z) => {
    const q = V.sub([x, y, z], E), h = V.dot(q, d) / LF, a = Math.atan2(V.dot(q, B3[2]), V.dot(q, B3[0]));
    if (h < -0.05 || h > 1) return 0;
    const near = (b, w) => smooth(w, 0, abs(((a - b + 9.4248) % TAU) - Math.PI)), low = smooth(0.35, 0.8, h), v = abs(noise(cos(a) * 1.7 + h * 3, sin(a) * 1.7, h * 7 + s, 8) + 0.22 * noise(h * 26, a * 3, 2, 9));
    return 0.0052 * near(Math.PI, 0.32) * smooth(0, 0.1, h) * smooth(1, 0.85, h) + low * (0.0036 * near(0.28, 0.17) + 0.003 * near(-0.2, 0.16) + 0.0022 * near(0.8, 0.2)) - 0.0035 * low * near(0.04, 0.2) - 0.004 * near(2.2, 0.5) * smooth(0.1, 0.3, h) + 0.0024 * smooth(0.07, 0.01, v);
  };
  const SK = { ...PALE, fine: (x, y, z, own) => (PALE.fine ? PALE.fine(x, y, z, own) : 0) + cords(x, y, z), look(q, x, y, z, own) {
    PALE.look(q, x, y, z, own);
    const h = q.p[1], n = noise(x * 13, y * 9, z * 13, 5), m = noise(x * 44, y * 44, z * 44, 6), low = smooth(0.62, 0.08, h + 0.16 * n), hol = clamp(-q.form);
    mixIn(q, [0.25, 0.155, 0.2], low * (0.72 + 0.25 * m), 0.34);
    mixIn(q, [0.13, 0.07, 0.1], smooth(0.13, 0.03, h + 0.05 * m) * 0.75, 0.34);
    mixIn(q, [0.3, 0.32, 0.29], 0.4 * hol + 0.3 * smooth(0.0, 0.5, n));
    // marbled: where the blood stood still in the veins it has dyed the skin along them
    const mv = abs(noise(x * 15, y * 9, z * 15, 21) + 0.35 * noise(x * 41, y * 26, z * 41, 22));
    mixIn(q, [0.17, 0.15, 0.2], 0.6 * smooth(0.075, 0.0, mv) * smooth(-0.35, 0.2, noise(x * 6, y * 5, z * 6, 23)), 0.36);
    const c = cords(x, y, z);
    mixIn(q, [0.3, 0.31, 0.36], 0.55 * smooth(0.0012, 0.0024, c) * smooth(0.0032, 0.0026, c));
    mixIn(q, [0.42, 0.36, 0.34], 0.5 * smooth(0.1, -0.4, noise(x * 30, y * 11, z * 30, 12)));
    mitt(q, W, d);
  } };
  const A = arm({ shoulder: S, elbow: E, wrist: W, side: s, fold: V.norm(V.sub(V.lerp(S, W, 0.5), E)), palm: stand.palm, thick: 1.0, gaunt: 0.85, muscle: 0.3, deltoid: false, skin: SK, nails: NAILS, seed: 6 + s, bones: { trunk: N['arm' + t], upper: N['arm' + t], fore: N['fore' + t], hand: N['hand' + t] },
    hand: { ...stand, long: 1.12, claws: 0.42, bones: { hand: N['hand' + t], fingers: [0, 1, 2, 3].map(i => { const [a, b] = fb(i); return [a, b, b]; }), thumb: [N['hand' + t], ...fb(4)] } } });
  // the upper arm goes into its sleeve, and only its elbow comes out
  const [inside, ...rest] = A;
  L.push(new Group([...inside.list, only(field([...E, 0.2], (x, y, z) => -0.1 - V.dot(V.sub([x, y, z], E), up)))], { k: inside.k }), ...rest, puff(s));
  const F = frame(up, [0, 0, 1]), wr = (x, y, z) => {
    const q = V.sub([x, y, z], S), h = V.dot(q, up), a = Math.atan2(V.dot(q, F[2]), V.dot(q, F[0])), n = noise(h * 7, cos(a) * 1.3, sin(a) * 1.3 + s * 5, 5), one = (u, w) => (1 - abs(sin(u))) ** 2 * smooth(-0.15, 0.4, w);
    return 0.0085 * one(h * 21 + 1.1 * sin(a + s) + 2.2 * n, noise(h * 7, cos(a), sin(a) + 3, 6) + 0.1) + 0.0042 * one(h * 37 - 1.7 * sin(a - 1) + 3 * n, noise(h * 9, cos(a), sin(a) + 9, 7) - 0.12) + 0.0016 * noise(x * 40, y * 40, z * 40, 5) - 0.0015;
  };
  L.push(limb(V.mad(S, up, 0.24), V.mad(E, up, -0.05), [[0, 0.047, 0.048], [0.5, 0.0445, 0.0455], [1, 0.047, 0.0475]], { paint: SLEEVE, bone: N['arm' + t], k: 0.012, bump: wr, amp: 0.008 }));
  // where it gave way: a cuff of rags at the elbow
  L.push(lathe(V.mad(E, up, -0.075), [[0.0495, 0], [0.053, 0.03], [0.058, 0.055], [0.068, 0.08]], 0.0032, { to: up, side: [0, 0, 1], paint: SLEEVE, bone: [[N['arm' + t], 0], [N['arm' + t], 0.5], [N['fore' + t], 1.5]], k: 0.003, warp: a => 0.006 * sin(a * 7 + s), lift: a => 0.026 * noise(cos(a) * 2.2, sin(a) * 2.2, s, 6) + 0.014 * noise(cos(a) * 6, sin(a) * 6, s, 7) }));
  // jet at the wrist, one string on the left and three on the right
  const G = frame(d, [1, 0, 0]);
  for (let k = 0; k < (s > 0 ? 1 : 3); k++) for (let i = 0; i < 15; i++) {
    const a = (i / 15) * TAU, r = 0.0335 + 0.0008 * k, h = -0.05 - 0.017 * k + 0.004 * sin(a + k);
    L.push(ball(V.add(V.mad(W, d, h), V.add(V.mul(G[0], cos(a) * r), V.mul(G[2], sin(a) * r))), [0.0068, 0.0068, 0.0068], { paint: JET, bone: N['fore' + t], k: 0.0012 }));
  }
  // and the ring, on the hand where it belongs. The finger has grown round it
  if (s > 0) {
    const a = N['f2a' + t], p = V.lerp([...AXES_AT(a)], AXES_AT(N['f2b' + t]), 0.42), dir = V.norm(V.sub(AXES_AT(N['f2b' + t]), AXES_AT(a)));
    L.push(ring(p, 0.0118, 0.0026, { to: dir, paint: GOLD, bone: a, k: 0.0006, stiff: true }));
  }
  return L;
};
import { bones as B } from './_rig.mjs';
const AXES_AT = b => B[b].slice(0, 3);
export default () => make(new Group([one(1), one(-1)].flat(9), { k: 0.003 }), { h: 0.0044, tris: 5600, tris2: 1000, name: 'widow, arms', edge: 0.045, hue: 0, melt: 0.03 });
export const fine = p => (p[1] < 0.4 ? 1.2 : 0.95);
void AXES; void HANDS; void hash; void lerp; void min; void rope;

// The arms of an empty coat. A diver's quilted sleeves, wide and heavy with water, that crumple at the elbow as if somebody bent them; the left bound with rope
// from the wrist up, the right in what is left of a vambrace: three splints of iron on leather, one hanging by a single rivet. Then nothing, two fingers wide,
// with a rag of cuff across it; and a glove that is closed round a bar of 36 mm through (∓.632, .995, .03) along Z, and has been for years.
// And the collar: the bronze ring a helm is bolted to, with a hinge, a latch, and a tape in it that somebody sewed a name on.
import { TAU, V, clamp, hash, lerp, noise, smooth, ball, bar, box, limb, lathe, cut, drum, mirror, Group } from '../../sdf.mjs';
import { f2, n3, over, quilting, rivets, stain, stitches } from '../../matter.mjs';
import { join } from '../../mesh.mjs';
import { strips } from '../../strips.mjs';
import { B, RIGHT, PLATE, EDGE, GREEN, TRIM, HIDE, WOOL, LINEN, ROPE, hard, limbOf, girth, bent, soft, strap, buckle, forge, pair } from './frame.mjs';
import { sewn } from './maw.mjs';
const { sin, cos, abs, max, min, floor, sqrt, hypot, PI, atan2 } = Math, D = PI / 180;
const turned = q => (q > PI ? q - TAU : q < -PI ? q + TAU : q);

// ───── the sleeve. Angle 0 is up and out, a quarter turn on is the front, where the elbow bends
const [S, E, W] = [B[7], B[8], B[9]].map(b => b.slice(0, 3)), L = limbOf(S, E, [1, 0.95, 0], [0, 0, 1]), M = limbOf(E, W, [1, 0.95, 0], [0, 0, 1]);
// folds are laid by hand: each a crest from [angle, metres] to [angle, metres], so wide, so high; they start in the crook of the elbow and run out round the arm
export const crests = list => (y, q) => {
  let s = 0;
  for (const [q0, y0, q1, y1, w, A] of list) {
    const px = turned(q - q0) * 0.07, py = y - y0, ex = (q1 - q0) * 0.07, ey = y1 - y0, t = clamp((px * ex + py * ey) / (ex * ex + ey * ey)), x = px - ex * t, z = py - ey * t, d = hypot(x, z) * (z > 0 ? 1.25 : 0.85);
    if (d >= w) continue;
    const k = 1 - (d / w) ** 2, v = A * k * k * (0.25 + 0.75 * sin(PI * clamp(0.06 + t * 0.9)) ** 0.7);
    s = max(s, v) + 0.25 * min(s, v);
  }
  return s;
};
const UP = [[1.5, 0.275, 0.1, 0.225, 0.017, 0.0125], [1.6, 0.272, 3.0, 0.215, 0.018, 0.013], [1.4, 0.244, 0.0, 0.172, 0.016, 0.0095], [1.75, 0.24, 3.2, 0.158, 0.019, 0.011], [1.2, 0.205, -0.3, 0.118, 0.017, 0.007], [2.0, 0.19, 3.6, 0.092, 0.019, 0.0095], [-1.9, 0.06, -0.5, 0.17, 0.016, 0.007], [2.7, 0.035, 3.9, 0.14, 0.018, 0.008], [-1.0, 0.02, 0.0, 0.1, 0.015, 0.006], [0.9, 0.01, 1.7, 0.11, 0.016, 0.0065], [-1.7, 0.21, -0.4, 0.262, 0.015, 0.0065]];
const LOW = [[1.5, 0.012, 0.1, 0.05, 0.016, 0.012], [1.62, 0.014, 3.05, 0.056, 0.016, 0.012], [1.45, 0.04, 0.1, 0.098, 0.016, 0.0085], [1.7, 0.043, 3.1, 0.105, 0.016, 0.009], [-1.9, 0.03, -0.5, 0.085, 0.015, 0.0065], [2.2, 0.1, 3.7, 0.155, 0.016, 0.007], [0.9, 0.11, -0.6, 0.15, 0.015, 0.0065]], ENDS = [[-2.6, 0.196, 0.2, 0.187, 0.011, 0.007], [0.4, 0.206, 3.0, 0.2, 0.011, 0.008], [-1.4, 0.215, 1.0, 0.218, 0.01, 0.0065], [1.4, 0.222, 3.6, 0.217, 0.01, 0.0065]];
const upper = girth([[-0.05, 0.062, 0.066, 0.062, 0.064], [0, 0.071, 0.074, 0.071, 0.073], [0.08, 0.0725, 0.0745, 0.0765, 0.074], [0.18, 0.069, 0.071, 0.0745, 0.071], [0.25, 0.065, 0.0655, 0.0675, 0.066], [0.295, 0.0625, 0.062, 0.0625, 0.064]]);
const wide = girth([[-0.03, 0.062, 0.061, 0.062, 0.064], [0.03, 0.0635, 0.063, 0.0645, 0.066], [0.1, 0.061, 0.0605, 0.0635, 0.062], [0.17, 0.055, 0.054, 0.0565, 0.055], [0.235, 0.0525, 0.0515, 0.053, 0.0525]]);
const bound = girth([[-0.03, 0.062, 0.061, 0.062, 0.064], [0.028, 0.0655, 0.065, 0.066, 0.068], [0.052, 0.058, 0.0575, 0.0595, 0.059], [0.075, 0.0515, 0.051, 0.0525, 0.052], [0.17, 0.0475, 0.047, 0.0485, 0.048], [0.208, 0.0465, 0.046, 0.047, 0.0465], [0.222, 0.053, 0.052, 0.0535, 0.0525], [0.235, 0.0545, 0.0535, 0.055, 0.054]]);
const upFold = crests(UP), lowFold = crests([...LOW, ...ENDS]), boundFold = crests([...LOW.slice(0, 2), ...ENDS.map(([a, b, c, d, e, f]) => [a, b + 0.018, c, d + 0.018, e, f])]);
const lie = (y, q, s) => 0.0022 * noise(cos(q) * 1.7 + s, y * 24, 4 + sin(q) * 1.7, 61);
// a form asked a hundred million times is written down once, every two millimetres
export function written(r, y0, y1, step = 0.002, NQ = 160) {
  const NY = Math.ceil((y1 - y0) / step) + 1, T = new Float32Array((NQ + 1) * (NY + 1));
  for (let j = 0; j <= NY; j++) for (let i = 0; i <= NQ; i++) T[j * (NQ + 1) + i] = r(y0 + j * step, (i / NQ) * TAU - PI);
  return (y, q) => {
    const u = clamp((turned(q) + PI) / TAU) * NQ, i = min(floor(u), NQ - 1), f = u - i, v = clamp((y - y0) / step, 0, NY - 0.001), j = floor(v), g = v - j, k = j * (NQ + 1) + i, a = T[k] + (T[k + 1] - T[k]) * f, b = T[k + NQ + 1] + (T[k + NQ + 2] - T[k + NQ + 1]) * f;
    return a + (b - a) * g;
  };
}
const upR = [0, 1].map(R => written((y, q) => sqrt(max(0.0004, 1 - (min(y, 0) / 0.074) ** 2)) * (upper(max(y, 0), q) - 0.0025 + upFold(y, turned(q + R * 0.25)) + lie(y, q, R * 5)), -0.076, 0.3));
export const lowR = [0, 1].map(R => written((y, q) => (R ? wide(y, q) - 0.0025 + lowFold(y, q) : bound(y, q) - 0.002 + boundFold(y, q)) + lie(y, q, 9 + R) + 0.003 * smooth(0.222, 0.232, y), -0.03, 0.24));

// a darn: yarn of another colour woven across a hole, over and under, by somebody with large hands
const darned = (p, list) => {
  const on = (x, y, z) => { for (const [c, X, Y, w, h] of list) { const d = V.sub([x, y, z], c), a = V.dot(d, X), b = V.dot(d, Y); if (V.len(d) < 0.05 && abs(a) < w && abs(b) < h) return [a, b, min(w - abs(a), h - abs(b))]; } return null; };
  const yarn = (a, b) => { const g = 0.0031, i = floor(a / g), j = floor(b / g), u = a / g - i - 0.5, v = b / g - j - 0.5, top = (i + j) & 1; return [top ? sqrt(max(0, 1 - 4 * u * u)) : sqrt(max(0, 1 - 4 * v * v)), top]; };
  return over(p, {
    fine(x, y, z) { const q = on(x, y, z); return q ? (0.0016 * yarn(q[0], q[1])[0] + 0.0006) * smooth(0, 0.004, q[2]) : 0; },
    look(t, x, y, z) { const q = on(x, y, z); if (!q) return; const [h, top] = yarn(q[0], q[1]), k = smooth(0, 0.003, q[2] + 0.002 * n3(x * 400, y * 400, z * 400, 3)); t.c = V.lerp(t.c, V.mul(top ? [0.46, 0.4, 0.28] : [0.4, 0.2, 0.14], 0.35 + 0.8 * h), k * 0.9); t.rough = lerp(t.rough, 0.92, k); },
  });
};
const cloth = (seed, at, r, darns = []) => {
  const line = Array.from({ length: 9 }, (_, i) => at(-1.62 + 0.08 * sin(i * 1.3), -0.03 + i * 0.033, r)), W0 = darned(quilting(WOOL(seed, { c: [0.27, 0.3, 0.28], worn: 0.8, damp: 0.3 }), { on: { round: r }, size: 0.036, puff: 0.0042, kind: 'rows', thread: [0.4, 0.37, 0.3] }), darns), seam = stitches(W0, { on: { line, out: [0, 0, -1] }, rows: [-0.0045, 0.0045], every: 0.0085, long: 0.005, thread: [0.44, 0.38, 0.28], gone: 0.12 });
  return seam;
};
const NIGHT = { c: [0.012, 0.014, 0.016], rough: 1, metal: 0, lay: 5, scl: 12 };
function sleeve(R) {
  const patch = (l, y, q, r, w, h, a = 0) => { const X0 = l.side(q), Y0 = l.D, X = V.add(V.mul(X0, cos(a)), V.mul(Y0, sin(a))), Y = V.add(V.mul(X0, -sin(a)), V.mul(Y0, cos(a))); return [l.at(q, y, r), X, Y, w, h]; };
  const a = cloth(301 + R, L.at, 0.074, R ? [patch(L, 0.13, 0.35, 0.074, 0.021, 0.026, 0.3)] : [patch(L, 0.075, 0.75, 0.076, 0.024, 0.02, -0.25), patch(L, 0.215, -0.9, 0.07, 0.017, 0.021, 0.2)]), b = cloth(303 + R, M.at, 0.06, R ? [patch(M, 0.028, -0.8, 0.066, 0.02, 0.017, 0.15)] : []);
  const r = lowR[R], end = 0.232, mouth = [M.at(0, 0.205, 0), M.at(0, 0.26, 0)];
  return new Group([
    soft(L, upR[R], -0.0735, 0.293, { k: 0.004, paint: a, bone: [[6, 0], [7, 0.34], [7, 0.84], [8, 1]] }),
    ball(E, [0.0625, 0.0625, 0.0635], { k: 0.016, paint: b, bone: 8 }),
    soft(M, r, -0.02, end, { k: 0.016, paint: b, bone: [[7, 0], [8, 0.16], [8, 1]] }),
    // inside there is nobody
    cut(limb(mouth[0], mouth[1], [[0, 0.03], [0.35, 0.043], [1, 0.046]], { k: 0.002, paint: NIGHT, bone: 8 })),
  ], { k: 0.002 });
}

// ───── the left forearm: nine turns of rope, laid on wet and shrunk tight
const RR = 0.0089;
function wound() {
  const r = lowR[0], turns = 8.6, y0 = 0.061, y1 = 0.2125, q0 = -0.6, out = [];
  const way = t => { const k = t * turns, q = q0 + k * TAU, i = floor(k), f = k - i, y = lerp(y0, y1, t) + 0.0026 * noise(k * 1.4, 3, 5, 9), ride = 0.0085 * smooth(0.25, 0.4, f) * smooth(0.75, 0.6, f) * (i === 5 ? 1 : 0); return [q, y + ride * 0.9, r(clamp(y, 0, 0.23), turned(((q + PI) % TAU + TAU) % TAU - PI)) + RR * 0.8 + ride]; };
  const paint = ROPE(311, { r: RR, lay: RR * 7, fray: 0.7, salt: 0.55, wet: 0.35, c: [0.55, 0.49, 0.37] });
  const tie = (t, u, v, side, F) => { t.c = V.mul(t.c, lerp(0.42, 1.08, smooth(0.15, 0.75, t.ao)) * lerp(1, 0.35, smooth(0.1, 0.7, t.near))); };
  const line = (P, nu, nv, from, to, long, o) => {
    const fr = u => { const e = 2e-3, p = P(u), d = V.norm(V.sub(P(min(1, u + e)).p, P(max(0, u - e)).p)), n = V.norm(V.mad(p.n, d, -V.dot(p.n, d))); return { p: p.p, n, b: V.cross(d, n) }; };
    const full = to - from > TAU - 0.01;
    return { nu, nv, under: 0, seed: 1, paint, own: (x, y) => [x / RR, y, RR], flat: (u, v) => [lerp(from, to, v) * RR, u * long], bones: () => [[8, 1]], fine: () => 0, at: (u, v) => { const c = fr(u), a = lerp(from, to, v), k = full && (u < 1e-4 || u > 1 - 1e-4) ? 0.15 : 1; return V.mad(V.mad(c.p, c.n, cos(a) * RR * k), c.b, sin(a) * RR * k); }, last: tie, ...o };
  };
  out.push(line(t => { const [q, y, d] = way(t); return { p: M.at(q, y, d), n: M.out(q) }; }, 96, 2, -1.45, 1.45, turns * TAU * 0.058, { far: 72 }));
  // one turn has sprung loose and hangs from the arm in a bight; its end is stopped with twine and frayed
  const [qa, ya, da] = way(0.004), a = M.at(qa, ya, da), down = [0.05, -1, 0.1], P = [a, V.add(M.at(qa - 0.7, ya - 0.004, da + 0.006), [0, 0, 0]), V.add(M.at(qa - 1.5, ya + 0.002, da + 0.017), V.mul(down, 0.012)), V.add(M.at(qa - 2.5, ya + 0.016, da + 0.03), V.mul(down, 0.024)), V.add(M.at(qa - 3.4, ya + 0.032, da + 0.03), V.mul(down, 0.014)), M.at(qa - 4.3, ya + 0.038, da + 0.0165), M.at(qa - 5.1, ya + 0.03, da + 0.0155), M.at(qa - 5.7, ya + 0.026, da + 0.024)];
  const spline = u => { const m = P.length - 1, x = clamp(u) * m, k = min(floor(x), m - 1), t = x - k, g = j => P[clamp(j, 0, m)], [p, q, s, w] = [g(k - 1), g(k), g(k + 1), g(k + 2)]; return [0, 1, 2].map(i => 0.5 * (2 * q[i] + (s[i] - p[i]) * t + (2 * p[i] - 5 * q[i] + 4 * s[i] - w[i]) * t * t + (3 * q[i] - p[i] - 3 * s[i] + w[i]) * t * t * t)); };
  out.push(line(u => { const p = spline(u), [q] = M.into(...p); return { p, n: M.out(q) }; }, 20, 5, -PI, PI, 0.42, { far: 24, seed: 2 }));
  return out;
}

// ───── the right forearm: leather laced on the inside, three splints of iron on two straps
const eaten = (s, a) => (h, q) => 0.0035 + 0.006 * noise(h * 46, q * 5 + s, 2, 71) + a * smooth(0.3, 0.8, noise(h * 19, q * 2.3 + s, 7, 72));
function vambrace() {
  const r = written((y, q) => wide(y, q) + 0.0035 + 0.35 * lowFold(y, q) + 0.0012 * noise(y * 40, q * 2, 8, 73), 0.03, 0.24), G = [], Q = [];
  const lace = HIDE(321, { kind: 'belt', wear: 0.6, cracks: 0.8, salt: 0.6 });
  G.push(bent(M, { r, mid: 0, from: q => 0.052 + 0.006 * sin(q * 2) + 0.003 * noise(q * 3, 1, 1), to: q => 0.216 + 0.004 * sin(q + 1), thick: 0.004, corner: 0.003, solid: 0.012, flare: [0.003, 0.002, 0.012], bone: 8 }, { paint: stitches(lace, { on: { line: Array.from({ length: 6 }, (_, i) => M.at(3.0, 0.06 + i * 0.03, 0.062)), out: M.out(3.0) }, rows: [0], every: 0.017, long: 0.014, kind: 'cross', thread: [0.42, 0.35, 0.24], gone: 0.15 }) }));
  const nails = (q, a, b) => ({ on: { round: 0.066 }, r: 0.0042, high: 0.0019, of: TRIM(330), at: [[(q - 0.17) * 0.066, a], [(q + 0.17) * 0.066, a], [(q - 0.17) * 0.066, b], [(q + 0.17) * 0.066, b]] });
  const splint = (l, q, s, o) => bent(l, { r: (y, a) => r(y, a) + 0.0038 + 0.0042 * max(0, 1 - abs(turned(a - q)) / 0.4) ** 1.3 + 0.0012 * noise(y * 30, a * 3, s, 74), mid: q, half: y => 0.47 - 0.05 * smooth(0.12, 0.2, y), from: y => 0.062, to: 0.207, thick: 0.0042, corner: 0.007, solid: 0.011, roll: [0.0024, 0.0024, 0], bite: eaten(s, 0.008), bone: 8, ...o }, { paint: rivets(stain(EDGE(323 + s, { rust: 0.3, c: [0.42, 0.43, 0.44], wear: 1, grime: 0.45 }), { kind: 'rust', from: [M.at(q, 0.08, 0.07)], long: 0.08, amount: 0.4 }), nails(q, 0.075, 0.19)) });
  for (const y of [0.0765, 0.1885]) G.push(strap(M, (h, q) => r(h, q) + 0.0008, y, 0.017, HIDE(327, { kind: 'belt', wear: 0.7 }), 8, { lift: 0.0026 }));
  G.push(splint(M, -0.72, 1), splint(M, 0.22, 2));
  // the third swings on its upper rivet
  const p0 = M.at(1.18 + 0.12, 0.076, 0.07), n = M.out(1.18), t = M.side(1.18), spin = (v, ax, a) => V.add(V.add(V.mul(v, cos(a)), V.mul(V.cross(ax, v), sin(a))), V.mul(ax, V.dot(ax, v) * (1 - cos(a)))), move = p => V.add(p0, spin(spin(V.sub(p, p0), n, -0.27), t, 0.17)), M3 = limbOf(move(E), move(W), spin(spin(M.U, n, -0.27), t, 0.17), spin(spin(M.W, n, -0.27), t, 0.17));
  G.push(splint(M3, 1.18, 3, { solid: 0.0075, thick: 0.0055 }));
  Q.push(...buckle(M.at(-1.75, 0.1885, r(0.1885, -1.75) + 0.005), M.out(-1.75), V.mul(M.side(-1.75), -1), 0.017, 8, 329, { end: 0.034, R: 0.058 }));
  return [G, Q].map(g => new Group(g.map(s => mirror(s, RIGHT)), { k: 0.0008 }));
}

// ───── the gloves
const GRIP = [0.632, 0.995, 0.03], HOLE = 0.018;
const Y = V.norm([GRIP[0] - W[0], GRIP[1] - W[1], 0]), K = [-Y[1], Y[0], 0], Z = [0, 0, 1]; // on along the hand, out of the back of it, towards the thumb
const P = (y, b, z) => [W[0] + Y[0] * y + K[0] * b, W[1] + Y[1] * y + K[1] * b, W[2] + z];
const AX = V.dot(V.sub(GRIP, W), Y), MID = GRIP[2] - W[2], about = (a, r, z) => P(AX + sin(a) * r, cos(a) * r, z);
// each finger: where it lies along the bar, how thick, and [angle, distance] of its four points
const FINGERS = [
  { z: 0.0535, r: 0.0128, j: [[14, 0.0365], [96, 0.0405], [156, 0.0355], [216, 0.0302]] },
  { z: 0.0265, r: 0.0132, j: [[19, 0.0385], [101, 0.0412], [160, 0.0355], [219, 0.0302]] },
  { z: -0.0012, r: 0.0127, j: [[15, 0.0375], [99, 0.0402], [160, 0.035], [222, 0.0298]] },
  { z: -0.0272, r: 0.0114, j: [[7, 0.0352], [93, 0.0372], [153, 0.0328], [214, 0.0282]] },
];
const THUMB = [P(0.018, -0.012, 0.04), P(0.0495, -0.0425, 0.065), P(0.082, -0.0535, 0.0535), P(0.1005, -0.052, 0.0255)];
function glove(R) {
  const G = [], skin = (s, o) => HIDE(341 + s + R * 20, { kind: 'glove', c: [0.34, 0.265, 0.185], wear: 0.8, wrinkle: 1, cracks: 0.85, salt: 0.8, ...o }), q0 = R ? 40 : 0;
  // the back of the hand and the palm; its mouth stands open where a wrist should go in
  const O = limbOf(P(-0.02, 0, 0.006), P(0.11, 0, 0.013), K, Z), palm = girth([[0.028, 0.0405, 0.0465, 0.039, 0.0465], [0.045, 0.0375, 0.0425, 0.034, 0.043], [0.07, 0.036, 0.044, 0.027, 0.0445], [0.1, 0.039, 0.0495, 0.016, 0.049], [0.13, 0.038, 0.049, 0.011, 0.0475]], 2.4);
  const body = [
    soft(O, written((y, q) => palm(y, q) + 0.0022 * sin(y * 330 + 1.8 * sin(q) + 2 * noise(cos(q) * 1.4, y * 30, q0)) * smooth(0.075, 0.05, y) + 0.0012 * noise(y * 50, cos(q) * 2, q0 + 3), 0.02, 0.14), 0.026, 0.132, { k: 0.004, paint: skin(0), bone: 9 }),
    limb(P(0.016, -0.012, -0.03), P(0.056, -0.022, -0.028), [[0, 0.02, 0.021], [1, 0.017, 0.018]], { side: Z, k: 0.012, paint: skin(0), bone: 9 }),
    limb(THUMB[0], THUMB[1], [[0, 0.0215, 0.0205], [0.6, 0.019, 0.017], [1, 0.0138, 0.0138]], { side: Z, k: 0.012, paint: skin(1), bone: 9 }),
    cut(limb(P(-0.012, 0, 0.005), P(0.04, 0, 0.008), [[0, 0.04, 0.038], [0.5, 0.037, 0.033], [1, 0.02, 0.018]], { side: Z, k: 0.002, paint: NIGHT, bone: 9 })),
  ];
  G.push(new Group(body, { k: 0.006 }));
  const iron = [];
  FINGERS.forEach((f, i) => {
    const J = f.j.map(([a, r]) => about(a * D, r, f.z)), F = [], r = f.r, out = (a, b) => V.norm(V.sub(V.lerp(a, b, 0.5), about(0, 0, f.z))), T = [1, 0.97, 0.91, 0.82];
    const seam = stitches(skin(2 + i), { on: { line: J.map(q => V.add(q, [0, 0, r])), out: Z }, rows: [0], every: 0.0062, long: 0.004, thread: [0.52, 0.44, 0.31], gone: 0.2 });
    for (let k = 0; k < 3; k++) {
      const u = out(J[k], J[k + 1]);
      F.push(limb(J[k], J[k + 1], [[0, r * T[k], r * T[k] * 0.9], [0.5, r * (T[k] + T[k + 1]) * 0.475, r * (T[k] + T[k + 1]) * 0.42], [1, r * T[k + 1], r * T[k + 1] * 0.88]], { side: Z, k: 0.003, paint: seam, bone: 9 }));
      if (k) F.push(ball(V.mad(J[k], out(J[k], J[k]), 0.0014), r * T[k] * 1.03, { k: 0.004, paint: seam, bone: 9 }));
      else F.push(ball(V.mad(J[0], u, 0.001), r * 1.08, { k: 0.005, paint: seam, bone: 9 }));
    }
    G.push(new Group(F, { k: 0.0025 }));
    // iron on the backs of the fingers: a plate to the long bone, another to the next, riveted through the leather. Some have gone
    const lame = (a, b, y0, y1, k, seed, o = {}) => {
      const l = limbOf(a, b, out(a, b), Z), R0 = r * k + 0.002;
      return bent(l, { r: (y, q) => R0 + 0.0014 * sin(PI * clamp((y - y0) / (y1 - y0))) + 0.0022 * max(0, 1 - abs(q) / 0.55) ** 1.3 + 0.0006 * noise(y * 90, q * 2 + q0, seed), mid: 0, half: 1.45, from: q => y0 + 0.0016 * noise(q * 3, seed, 1), to: q => y1 + 0.002 * cos(q) + 0.0018 * noise(q * 3, seed, 4), thick: 0.0027, corner: 0.0045, solid: 0.007, bite: (h, q) => 0.0022 * smooth(0.1, 0.7, noise(h * 80, q * 3, seed, 75)), bone: 9 }, { paint: rivets(EDGE(seed + R * 31, { rust: 0.3, wear: 1, grime: 0.45 }), { on: { round: r }, r: 0.0021, high: 0.001, of: TRIM(6), at: [[r * 0.95, (y0 + y1) / 2], [-r * 0.95, (y0 + y1) / 2]] }), ...o });
    };
    const l1 = V.len(V.sub(J[1], J[0])), l2 = V.len(V.sub(J[2], J[1]));
    if (!(R ? i === 2 : i === 3)) iron.push(lame(J[1], J[2], -0.001, l2 * 0.97, 1.0, 363 + i));
    if (!(R && i === 0)) iron.push(lame(J[0], J[1], 0.004, l1 * 0.96, 1.1, 357 + i));
  });
  // the thumb over the fingers
  const TG = [], tr = [0.0138, 0.0128, 0.0102], tout = V.norm(V.sub(V.lerp(THUMB[2], THUMB[3], 0.3), about(0, 0, 0.04))), TH = skin(7);
  for (let k = 1; k < 3; k++) TG.push(limb(THUMB[k], THUMB[k + 1], [[0, tr[k - 1], tr[k - 1] * 0.94], [0.5, (tr[k - 1] + tr[k]) * 0.475, (tr[k - 1] + tr[k]) * 0.43], [1, tr[k], tr[k] * 0.88]], { side: V.cross(V.sub(THUMB[k + 1], THUMB[k]), tout), k: 0.003, paint: TH, bone: 9 }));
  TG.push(ball(THUMB[2], 0.0128, { k: 0.004, paint: TH, bone: 9 }), ball(THUMB[1], 0.0134, { k: 0.004, paint: TH, bone: 9 }));
  G.push(new Group(TG, { k: 0.002 }));
  const T2 = limbOf(THUMB[1], THUMB[2], tout, V.cross(V.sub(THUMB[2], THUMB[1]), tout));
  iron.push(bent(T2, { r: (y, q) => 0.0154 + 0.002 * max(0, 1 - abs(q) / 0.55) ** 1.3, mid: 0, half: 1.3, from: 0, to: 0.0335, thick: 0.0027, corner: 0.005, solid: 0.006, bone: 9 }, { paint: PLATE(371 + R, { wear: 0.9 }) }));
  // over the back of the hand one plate, domed, its edge gone to lace
  const back = girth([[0.03, 0.0405, 0.0465, 0.03, 0.0465], [0.06, 0.0405, 0.047, 0.03, 0.047], [0.1, 0.0445, 0.0525, 0.03, 0.052], [0.13, 0.0445, 0.052, 0.03, 0.05]], 2.6);
  iron.push(bent(O, { r: (y, q) => back(y, q) + 0.0028 * max(0, 1 - abs(q + 0.1) / 0.3) ** 1.5 + 0.0011 * noise(y * 45, q * 3 + q0, 3), mid: 0, half: y => 0.98 + 0.12 * smooth(0.04, 0.1, y), from: 0.043, to: q => 0.114 + 0.003 * cos(q * 5), roll: [0.002, 0, 0], flare: [0.002, 0.001, 0.012], thick: 0.003, corner: 0.01, solid: 0.01, bite: (h, q) => 0.005 * smooth(-0.05, 0.6, noise(h * 42, q * 4 + q0, 5, 76)), bone: 9 }, { paint: rivets(stain(PLATE(373 + R, { rust: 0.55, wear: 0.8 }), { kind: 'rust', from: [P(0.03, 0.045, 0.02)], long: 0.05, amount: 0.6 }), { on: { round: 0.045 }, r: 0.0031, high: 0.0015, of: TRIM(7), at: [[-0.03, 0.052], [0.03, 0.052], [-0.034, 0.1], [0.034, 0.1], [0, 0.049]] }) }));
  // a strap that kept it on
  G.push(strap(O, (y, q) => palm(y, q) + 0.0016, 0.05, 0.0135, HIDE(375 + R, { kind: 'belt', wear: 0.7 }), 9, { lift: 0.0026 }));
  G.push(new Group(iron, { k: 0.0006 }));
  G.push(cut(bar(P(AX, 0, MID - 0.12), P(AX, 0, MID + 0.12), HOLE, HOLE, { paint: skin(0) }), { k: 0.001 }));
  return new Group(G, { k: 0.0008 });
}
// what is left of a shirt: a rag that comes out of the sleeve and lies over the edge of the glove
function rags() {
  const out = [], paint = LINEN(381, { c: [0.52, 0.48, 0.4], dirt: 0.8, salt: 0.4 });
  for (const [s, q0, q1, long] of [[1, 0.3, 2.1, 0.05], [-1, -1.9, -0.2, 0.058], [1, -2.2, -1.2, 0.036]]) {
    const m = p => (s > 0 ? p : [-p[0], p[1], p[2]]), nu = 7, nv = 3;
    out.push({ nu, nv, under: 1, turn: s > 0, seed: 3 + out.length, paint, soft: 0.25, bones: p => { const k = smooth(0.0, 0.03, M.into(abs(p[0]), p[1], p[2])[1] - 0.225) * 0.45; return [[s > 0 ? 8 : 12, 1 - k], [s > 0 ? 9 : 13, k]]; }, flat: (u, v) => [u * 0.09, v * long], far: 10,
      at: (u, v) => { const q = lerp(q0, q1, u), tear = 1 - 0.55 * abs(((u * nu * 0.5 + 0.2) % 1) - 0.5) * 2 * hash(floor(u * 3.5), 4, 2, 8) - 0.35 * hash(round7(u), 5, 5, 5), y = 0.218 + long * v * tear; return m(M.at(q, y, lerp(0.0465, 0.053, smooth(0, 0.35, v)) + 0.0035 * sin(u * 11 + v * 2) * v)); },
      last(t, u, v, side) { t.c = V.mul(t.c, lerp(0.35, 1.05, smooth(0.1, 0.7, t.ao)) * lerp(0.5, 1, smooth(0, 0.4, v)) * (side ? 0.6 : 1)); } });
  }
  return out;
}
const round7 = u => Math.round(u * 7);

// ───── the collar: a ring of bronze in two halves
function collar() {
  const c = [0, 0, -0.004], out = q => [sin(q), 0, cos(q)], side = q => [cos(q), 0, -sin(q)], up = [0, 1, 0], at = (q, r, y) => V.add(c, [sin(q) * r, y, cos(q) * r]), S_ = [], HAND = [0.62, -0.75, 2.6];
  // green where nobody touched it, brown where hands took hold to lift the helm out
  const held = over(GREEN(391, { green: 1.22, brown: 1, wear: 0.35, dents: 0.5 }), { look(t) { const a = atan2(t.p[0], t.p[2] + 0.004), k = HAND.reduce((m, h) => max(m, smooth(0.42, 0.12, abs(turned(a - h)))), 0) * smooth(1.49, 1.53, t.p[1] + 0.006 * f2(t.p[0] * 60, t.p[1] * 60, t.p[2] * 60, 5)); t.c = V.lerp(t.c, V.lerp([0.3, 0.19, 0.1], [0.78, 0.56, 0.3], clamp(t.edge * 1.5 + 0.3)), k * 0.8); t.rough = lerp(t.rough, 0.3, k * 0.8); t.metal = lerp(t.metal, 0.95, k * 0.8); } });
  const ringy = lathe(c, [[0.1405, 1.4525], [0.1335, 1.4585], [0.129, 1.468], [0.1275, 1.49], [0.1275, 1.536], [0.1295, 1.548]], [0.0042, 0.003, 0.0028, 0.0028, 0.003, 0.0045], { warp: (a, y) => 0.0011 * noise(sin(a) * 3, cos(a) * 3, y * 30, 81) - 0.0035 * smooth(0.22, 0.02, abs(turned(a - 0.95))) * smooth(1.515, 1.545, y), paint: held, bone: 3, k: 0.001, stiff: true });
  S_.push(ringy);
  // two beads run round it, between them the bolts sit
  for (const [y, r] of [[1.4795, 0.0021], [1.5275, 0.0018]]) S_.push(lathe(c, [[0.1305, y], [0.1306, y + 0.0004]], r, { paint: held, bone: 3, k: 0.0015, stiff: true }));
  for (let i = 0; i < 8; i++) {
    const q = (i + 0.5) * (TAU / 8), F = [side(q), up, out(q)], a = 0.25 + 0.7 * hash(i, 3, 3, 3), F2 = [V.add(V.mul(F[0], cos(a)), V.mul(up, sin(a))), V.add(V.mul(F[0], -sin(a)), V.mul(up, cos(a))), F[2]], P_ = hard(TRIM(392 + i, { green: 0.6, wear: 0.7 }), 3);
    S_.push(drum(at(q, 0.1305, 1.5035), 0.0105, 0.0019, 0.0008, { ...P_, to: out(q), side: up }));
    if (i !== 6) S_.push(box(at(q, 0.1365, 1.5035), [0.0068, 0.0068, 0.0052], 0.0012, { ...P_, F: F2 }), bar(at(q, 0.138, 1.5035), at(q, 0.1445, 1.5035), 0.0032, 0.003, P_));
  }
  // the hinge at his left, the latch at his right: a hasp over a staple, its pin on a bit of chain
  const qh = PI / 2 + 0.03, ql = -PI / 2 + 0.02, X = side(qh), H = hard(TRIM(401, { wear: 0.75 }), 3);
  for (const s of [-1, 1]) S_.push(box(V.mad(at(qh, 0.1315, 1.504), X, s * 0.0125), [0.0105, 0.0185, 0.0018], 0.0012, { ...H, F: [X, up, out(qh)] }));
  for (const [y, h] of [[1.4905, 0.0052], [1.504, 0.0066], [1.5175, 0.0052]]) S_.push(drum(at(qh, 0.1355, y), 0.0049, h, 0.001, H));
  S_.push(bar(at(qh, 0.1355, 1.481), at(qh, 0.1355, 1.527), 0.0024, 0.0024, H));
  const X2 = side(ql);
  S_.push(box(at(ql, 0.1325, 1.504), [0.027, 0.0085, 0.0021], 0.0014, { ...H, F: [X2, up, out(ql)] }), box(V.mad(at(ql, 0.1385, 1.504), X2, 0.0125), [0.0026, 0.0062, 0.0062], 0.001, { ...H, F: [X2, up, out(ql)] }), bar(V.mad(at(ql, 0.1405, 1.494), X2, 0.0125), V.mad(at(ql, 0.1405, 1.518), X2, 0.0125), 0.0021, 0.0021, H), ball(V.mad(at(ql, 0.1405, 1.519), X2, 0.0125), 0.0036, H));
  return S_;
}
// the tape with the name: sewn inside the front of the ring, and one end has come away and hangs out over the edge
const NAME = [[0, 0, 0, 1], [0, 1, 0.8, 1], [0, 0.5, 0.6, 0.5], [0, 0, 0.8, 0], [1.3, 0, 1.3, 1], [1.3, 0, 2.0, 0], [2.6, 0, 3.0, 1], [3.0, 1, 3.4, 0], [2.75, 0.4, 3.25, 0.4], [4.0, 0, 4.0, 1], [4.0, 1, 4.7, 0], [4.7, 0, 4.7, 1], [5.4, 1, 6.2, 1], [5.8, 1, 5.8, 0], [6.9, 0, 6.9, 1], [6.9, 1, 7.5, 0.75], [7.5, 0.75, 6.9, 0.5]];
function tape() {
  const paint = LINEN(403, { c: [0.66, 0.61, 0.5], dirt: 0.55, worn: 0.6 }), wide_ = 0.1, high = 0.043;
  return { nu: 9, nv: 4, vs: [0, 0.42, 0.5, 0.6, 1], under: 1, turn: true, seed: 6, paint, soft: 0.25, bones: () => [[3, 1]], flat: (u, v) => [(u - 0.5) * wide_, v * high], far: 16,
    at: (u, v) => { const q = (u - 0.5) * wide_ / 0.122 + 0.1, loose = smooth(0.45, 1, u), y = v < 0.45 ? lerp(1.531, 1.5525, v / 0.42) : v < 0.55 ? 1.5555 : lerp(1.5535, 1.5325 - 0.006 * loose, (v - 0.6) / 0.4), r = v < 0.45 ? 0.1225 : v < 0.55 ? 0.1305 : lerp(0.1385, 0.1392 + 0.009 * loose + 0.0015 * sin(u * 9), (v - 0.6) / 0.4); return [sin(q) * r, y + 0.0012 * sin(u * 14), cos(q) * r - 0.004]; },
    fine: (x, y, u) => { const e = min(0.05 - abs(x), y, high - y); return -0.0004 * smooth(0.0035, 0.0028, e) * smooth(0.0015, 0.0024, e); },
    last(t, u, v, side, F) {
      const X = (F[0] + 0.036) / 0.0088, Yy = 1 - (F[1] - 0.0275) / 0.0105, g = n3(F[0] * 700, F[1] * 700, 3, 5);
      let d = 9, k = 0;
      NAME.forEach(([a, b, c, e], i) => { const ex = (c - a) * 0.0088, ey = (e - b) * 0.0105, px = (X - a) * 0.0088, py = (Yy - b) * 0.0105, s = clamp((px * ex + py * ey) / (ex * ex + ey * ey)), q = hypot(px - ex * s, py - ey * s); if (q < d) (d = q), (k = (s * hypot(ex, ey)) / 0.0026 + i); });
      // half of it is unpicked: there only the holes of the needle are left
      const kept = X < 3.7 + g * 0.3, on = smooth(0.0011, 0.0006, d), dash = k % 1 < 0.72;
      if (side === 0 && v > 0.5) { if (kept && dash) t.c = V.lerp(t.c, V.mul([0.6, 0.07, 0.06], 0.85 + 0.3 * g), on * 0.95); else if (!kept && k % 1 < 0.22) t.c = V.lerp(t.c, [0.16, 0.1, 0.08], on * 0.8); }
      t.c = V.mul(t.c, lerp(0.4, 1.05, smooth(0.1, 0.7, t.ao)) * (side ? 0.7 : 1));
    } };
}

export const fine = p => (abs(p[0]) > 0.56 ? 1.32 : p[1] > 1.44 && abs(p[0]) < 0.16 ? 1.25 : 1.02), mm = 1.6;
export const bones = B;
export const poses = { bent: { 7: [0, 0, -20], 8: [-100, 0, 0], 12: [-120, 0, 0] }, up: { 7: [0, 0, 70], 11: [-110, 0, 0], 9: [0, 0, 30], 13: [30, 0, 0] } };
export default () => {
  const arms = pair(R => [sleeve(R), glove(R)], [{ name: 'sleeves', h: 0.0042, tris: 760, tris2: 170, edge: 0.034, waste: 1.02 }, { name: 'gloves', h: 0.0027, tris: 1250, tris2: 190, waste: 1.12 }]), [plates, small] = vambrace();
  return join(arms, forge(plates, { name: 'vambrace', h: 0.0032, tris: 400, tris2: 95, waste: 1.2 }), forge(small, { name: 'its buckle', h: 0.0018, tris: 70, tris2: 14, blocks: true, waste: 1 }), forge(new Group(collar(), { k: 0.0008 }), { name: 'collar', h: 0.0026, tris: 400, tris2: 100, waste: 1.15 }), sewn(strips([...wound(), ...rags(), tape()], { solid: (x, y, z) => { const [q, h, p] = M.into(abs(x), y, z); return h > 0 && h < 0.23 ? p - lowR[x > 0 ? 0 : 1](h, q) + 0.004 : 1; } }), 0.7));
};

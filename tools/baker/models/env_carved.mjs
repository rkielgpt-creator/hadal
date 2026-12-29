// Worked stone: the saints who hold the lamps, and what is left of the colonnade. Like env_stone these take the places of older models, box for box.
import { Group, V, ball, bar, box, clamp, curve, cut, drum, fbm, field, hash, lathe, lerp, limb, noise, put, ring, rope, smooth } from '../sdf.mjs';
import { join, make } from '../mesh.mjs';
import { MOSS, REEF, STONE, chips, fit, weather } from './_rock.mjs';
import { laid } from './_parts.mjs';
const { sin, cos, abs, max, min, atan2, hypot, floor, PI, sqrt } = Math;
const TAU = PI * 2, WAX = 18, CUT = 36, M = {};

// a line through [[at, a, b, ...], ...], soft at every point
const line = P => t => {
  let i = 0;
  while (i < P.length - 2 && t > P[i + 1][0]) i++;
  const p = P[max(0, i - 1)], a = P[i], b = P[i + 1], q = P[min(P.length - 1, i + 2)], h = b[0] - a[0], u = clamp((t - a[0]) / h), out = [];
  for (let k = 1; k < a.length; k++) {
    const m0 = ((b[k] - p[k]) / (b[0] - p[0] || 1)) * h, m1 = ((q[k] - a[k]) / (q[0] - a[0] || 1)) * h, u2 = u * u, u3 = u2 * u;
    out.push((2 * u3 - 3 * u2 + 1) * a[k] + (u3 - 2 * u2 + u) * m0 + (3 * u2 - 2 * u3) * b[k] + (u3 - u2) * m1);
  }
  return out;
};
// cloth in stone. n folds round an angle a: broad rounded backs with narrow, deep valleys between, no two alike. 0 in a valley, 1 on a back.
// start(k) → how strongly fold k has set in here, 0..1; one that has not lies flat with its neighbours
const folds = (a, n, s, start = () => 1) => {
  const p = ((a / TAU) % 1 + 1) % 1 * n, at = k => k + 0.55 * (hash(((k % n) + n) % n, 1, 0, s) - 0.5);
  let k = floor(p);
  if (p < at(k)) k--;
  else if (p >= at(k + 1)) k++;
  const l = at(k), r = at(k + 1), t = clamp((p - l) / (r - l)), wide = r - l, sl = start(((k % n) + n) % n), sr = start(((k + 1) % n + n) % n);
  // each valley is as deep as the fold that makes it
  const v = Math.pow(sin(PI * t), 0.62), side = t < 0.5 ? sl : sr;
  return 1 - (1 - v) * side * clamp(0.55 + 0.45 * wide);
};

// ───── the saints: heavier than people, hooded, with a shell of oil held out in both hands. The sea has had their faces for a long time
const LIME = { c: [0.465, 0.47, 0.435], rough: 0.62, lay: CUT, scl: 1.3 }, HAND = { ...LIME, lay: STONE, scl: 2.4 }, DARK = { c: [0.07, 0.075, 0.07], rough: 0.9, lay: STONE, scl: 2.1 };
const BOWL = [0, 2.3, 0.6];
//                        y     half x  half z  middle x, z
const robe = line([[0.5, 0.63, 0.57, 0.0, 0.03], [0.72, 0.575, 0.52, 0.005, 0.03], [1.08, 0.48, 0.435, 0.02, 0.03], [1.5, 0.4, 0.35, 0.03, 0.0], [1.92, 0.315, 0.262, 0.015, -0.01], [2.2, 0.35, 0.29, 0.0, 0.0], [2.46, 0.4, 0.27, -0.01, -0.03], [2.66, 0.27, 0.2, -0.01, -0.05], [2.95, 0.12, 0.12, 0, -0.03]]);
const cloak = line([[0.66, 0.69, 0.64, 0.0, -0.03], [1.0, 0.63, 0.575, 0.01, -0.03], [1.5, 0.55, 0.46, 0.02, -0.04], [2.0, 0.49, 0.37, 0.01, -0.05], [2.36, 0.475, 0.32, 0, -0.045], [2.56, 0.37, 0.265, 0, -0.05], [2.74, 0.2, 0.18, 0, -0.05], [2.95, 0.12, 0.12, 0, -0.04]]);
const egg = (x, z, hx, hz) => {
  const a = x / hx, b = z / hz, k0 = hypot(a, b), k1 = hypot(a / hx, b / hz);
  return k1 < 1e-6 ? -min(hx, hz) : (k0 * (k0 - 1)) / k1;
};
function habit() {
  const under = field([0, 1.6, 0, 1.75], (x, y, z) => {
    const [hx, hz, cx, cz] = robe(y), X = x - cx, Z = z - cz, a = atan2(X / hx, Z / hz), low = smooth(2.0, 0.85, y), sway = 0.16 * noise(sin(a) * 1.3, y * 0.9, cos(a) * 1.3, 61) + 0.1 * sin(y * 1.7 + 2 * a);
    const f = folds(a + sway, 15, 7, k => smooth(1.95 - 0.95 * hash(k, 2, 0, 7), 1.5 - 1.0 * hash(k, 2, 0, 7), y)), fine = folds(a + sway * 1.5, 41, 9);
    let d = egg(X, Z, hx, hz) + lerp(0.014, 0.11, low) * (0.62 - f) + 0.018 * low * (0.6 - fine);
    d -= 0.085 * Math.exp(-(((x + 0.17) / 0.13) ** 2) - ((y - 1.18) / 0.26) ** 2) * smooth(0, 0.2, z); // the knee that is let go
    d -= 0.05 * smooth(0.82, 0.54, y) * (0.5 + noise(sin(a) * 4, y * 5, cos(a) * 4, 63)); // it breaks on the plinth
    return max(d * 0.72, y - 2.96, 0.46 - y);
  }, { k: 0.02, paint: LIME });
  // the cloak hangs from the shoulders, and the arms keep it open
  const open = y => lerp(0.42, 1.12, smooth(2.45, 1.75, y)) - 0.2 * smooth(1.6, 0.6, y);
  const hem = a => 0.68 + 0.47 * smooth(1.9, 0.9, abs(a)) + 0.03 * sin(a * 9);
  const over = field([0, 1.65, 0, 1.72], (x, y, z) => {
    const [hx, hz, cx, cz] = cloak(y), X = x - cx, Z = z - cz, a = atan2(X / hx, Z / hz), low = smooth(2.45, 0.8, y), sway = 0.13 * noise(sin(a) * 1.4, y * 0.8, cos(a) * 1.4, 71) + 0.05 * sin(y * 2.1 + 3 * a);
    const f = folds(a + sway, 13, 17, k => smooth(2.5 - 0.8 * hash(k, 2, 0, 17), 2.1 - 0.9 * hash(k, 2, 0, 17), y));
    const d = egg(X, Z, hx, hz) + lerp(0.006, 0.105, low) * (0.6 - f);
    return max(d * 0.72, (open(y) - abs(a)) * 0.45, (hem(a) - y) * 0.8, y - 2.9);
  }, { k: 0.012, paint: LIME });
  const L = [under, over];
  // the edges of the cloak, turned over
  for (const s of [1, -1]) {
    const P = [];
    for (let i = 0; i <= 9; i++) {
      const y = lerp(2.42, 1.16, i / 9), [hx, hz, cx, cz] = cloak(y), a = s * (open(y) + 0.02 + 0.05 * sin(i * 1.9 + s));
      P.push([cx + sin(a) * hx * 1.0, y, cz + cos(a) * hz * 1.0]);
    }
    L.push(rope(P, [0.03, 0.038, 0.03, 0.04, 0.032], { k: 0.03, n: 27, paint: LIME }));
  }
  // sleeves wide enough to keep a hymn book in. They hang from the forearm, open towards the hands
  for (const s of [1, -1]) {
    const S = [s * 0.36, 2.42, -0.02], E = [s * 0.47, 1.99, 0.13], W = [s * 0.175, 2.16, 0.49], D = V.sub(W, E), len = V.len(D), u = V.mul(D, 1 / len), side = V.norm([u[2], 0, -u[0]]);
    L.push(limb(S, E, [[0, 0.15, 0.17], [0.5, 0.135, 0.15], [1, 0.12, 0.135]], { k: 0.08, paint: LIME, bump: (x, y, z) => 0.014 * sin(y * 34 + 5 * noise(x * 6, y * 5, z * 6, 5) + 2 * atan2(z, x)) * smooth(-0.4, 0.3, noise(x * 5, y * 5, z * 5, 6)), amp: 0.016 }));
    const bag = (grow, from) => (x, y, z) => {
      const p = [x - E[0], y - E[1], z - E[2]], l = V.dot(p, u), t = clamp(l / len), h = V.dot(p, side), v = p[1] - u[1] * len * t, drop = lerp(0.13, 0.56, Math.pow(t, 1.2)) + 0.03 * sin(t * 14 + s), q = clamp(-v / drop);
      const w = folds(t * 2.3 + q * 0.35 * (1 - t) + (s > 0 ? 0 : 0.4), 6, 27 + s), R = lerp(0.112, 0.128, t), r = lerp(R, 0.045, Math.pow(q, 0.8)) - grow - 0.034 * (1 - w) * smooth(0.05, 0.5, q);
      return max(hypot(h + 0.03 * q * sin(t * 9 + s * 2), v + drop * q) - r, l - len * 0.86 - 0.05 * q - 0.015 * sin(q * 7) - (grow ? 0.2 : 0), from - l) * 0.75;
    };
    const mid = V.lerp(E, W, 0.6);
    L.push(field([mid[0], mid[1] - 0.25, mid[2], 0.62], bag(0, -0.02), { k: 0.03, paint: LIME }));
    L.push(cut(field([mid[0], mid[1] - 0.25, mid[2], 0.75], bag(0.046, len * 0.6)), { k: 0.012, paint: DARK }));
  }
  // the cape of the hood, over the shoulders, and what pins it
  L.push(field([0, 2.6, -0.03, 0.75], (x, y, z) => {
    const t = smooth(2.92, 2.3, y), hx = lerp(0.19, 0.56, Math.pow(t, 0.8)), hz = lerp(0.17, 0.41, Math.pow(t, 0.95)), Z = z + 0.045, a = atan2(x / hx, Z / hz), f = folds(a + 0.16 * noise(sin(a) * 2, y * 2.4, cos(a) * 2, 81), 13, 33, k => smooth(2.95 - 0.3 * hash(k, 3, 0, 33), 2.62 - 0.2 * hash(k, 3, 0, 33), y)), g = folds(a * 1.0 + 0.3 * noise(sin(a) * 3, y * 2, cos(a) * 3, 82), 34, 35);
    const foot = 2.32 - 0.09 * cos(a) * smooth(1.4, 0.3, abs(a)) - 0.05 * sin(a * 5.3 + 1) + 0.06 * smooth(1.0, 1.6, abs(a)) * smooth(2.4, 1.7, abs(a));
    return max((egg(x, Z, hx, hz) + 0.085 * t * (0.55 - f) + 0.012 * t * (0.6 - g)) * 0.7, (foot - y) * 0.85, y - 2.9);
  }, { k: 0.01, paint: LIME }));
  L.push(drum([0, 2.63, 0.285], 0.058, 0.016, 0.006, { to: [0, 0.5, 1], k: 0.01, paint: LIME }));
  L.push(ring([0, 2.638, 0.3], 0.047, 0.0075, { to: [0, 0.5, 1], k: 0.004, paint: LIME }));
  L.push(ball([0, 2.638, 0.3], [0.019, 0.019, 0.014], { k: 0.004, paint: LIME }));
  return new Group(L);
}
function hood() {
  const L = [], C = [0, 3.12, -0.05];
  // the hood, drawn up behind into a point that has slumped
  L.push(field([0, 3.12, -0.07, 0.52], (x, y, z) => {
    const X = x, Y = y - C[1], Z = z - C[2] - 0.05 * smooth(0, 0.3, Y), a = atan2(X, Z), f = folds(a + 1.6 * Y + 0.3 * noise(x * 4, y * 4, z * 4, 91), 11, 43);
    const hx = 0.252 - 0.04 * smooth(0.05, 0.36, Y) + 0.03 * smooth(-0.08, -0.36, Y), hz = 0.27 + 0.01 * smooth(-0.05, -0.3, Y), k0 = sqrt((X / hx) ** 2 + (Y / 0.36) ** 2 + (Z / hz) ** 2), k1 = sqrt((X / hx ** 2) ** 2 + (Y / 0.13) ** 2 + (Z / hz ** 2) ** 2);
    return ((k0 * (k0 - 1)) / (k1 || 1) + 0.034 * (0.55 - f) * smooth(0.18, 0.6, abs(a) / PI)) * 0.8;
  }, { paint: LIME }));
  L.push(ball([0, 3.2, -0.29], [0.11, 0.14, 0.1], { k: 0.12, paint: LIME }));
  // the opening, and the dark inside
  L.push(cut(ball([0, 3.075, 0.19], [0.17, 0.262, 0.29], { k: 0.012 }), { k: 0.014, paint: { ...LIME, c: [0.2, 0.205, 0.19] } }));
  const R = [];
  for (let i = 0; i <= 16; i++) {
    const a = lerp(-2.5, 2.5, i / 16), y = 3.075 + cos(a) * 0.272, x = sin(a) * (0.178 + 0.006 * sin(i * 2.3));
    R.push([x, y, 0.135 + 0.03 * sin(a) * sin(a) - 0.075 * smooth(0.55, 1, abs(cos(a))) + (cos(a) < 0 ? 0.075 * smooth(0.5, 1, -cos(a)) : 0)]);
  }
  for (const q of [-1, 1]) R[q < 0 ? 'unshift' : 'push']([q * 0.062, 2.8, 0.196], [q * 0.018, 2.735, 0.222]);
  if (R[0][1] > R[1][1]) R.splice(0, 2, R[1], R[0]);
  L.push(rope(R, [0.012, 0.024, 0.027, 0.027, 0.03, 0.027, 0.027, 0.024, 0.012], { k: 0.03, n: 52, paint: LIME }));
  // and folds that lie round the neck
  for (const [y, rx, rz, w, tilt] of [[2.87, 0.155, 0.15, 0.036, 0.35], [2.81, 0.2, 0.19, 0.034, 0.28]]) {
    const N = [];
    for (let i = 0; i <= 14; i++) {
      const a = lerp(-PI, PI, i / 14);
      N.push([sin(a) * rx, y - tilt * 0.16 * cos(a) + 0.008 * sin(a * 3 + y * 40), -0.02 + cos(a) * rz]);
    }
    L.push(rope(N, t => w * (0.8 + 0.25 * sin(t * 19 + y * 9)), { k: 0.03, n: 36, paint: LIME }));
  }
  return new Group(L);
}
// what is left of a face, bent over the light. Written about its own middle, then set in place
function face() {
  const pale = { ...HAND, c: [0.51, 0.5, 0.45], tone: (x, y, z) => {
    const run = smooth(0.016, 0.004, abs(abs(x) - 0.05 - 0.05 * max(0, -y - 0.02))) * smooth(0.0, -0.03, y) * smooth(-0.17, -0.05, y); // where water has run from the eyes
    return 1 - 0.5 * run;
  } }, F = { paint: pale, bump: (x, y, z) => 0.003 * fbm(x * 26, y * 26, z * 26, 3, 95) + 0.0025 * noise(x * 11, y * 11, z * 11, 97), amp: 0.006 }, deep = { ...pale, c: [0.27, 0.27, 0.245] };
  const A = [
    ball([0, 0.045, -0.02], [0.122, 0.14, 0.145], F),
    ball([0, -0.03, 0.045], [0.096, 0.148, 0.098], { ...F, k: 0.05 }),
    ball([0, -0.108, 0.058], [0.068, 0.068, 0.074], { ...F, k: 0.05 }),
    ball([0, -0.153, 0.104], [0.031, 0.026, 0.027], { ...F, k: 0.03 }),
    rope([[-0.086, 0.028, 0.095], [-0.046, 0.047, 0.129], [0, 0.034, 0.138], [0.046, 0.047, 0.129], [0.086, 0.028, 0.095]], 0.0125, { ...F, k: 0.028 }),
  ];
  for (const q of [1, -1]) {
    A.push(cut(ball([q * 0.05, 0.009, 0.16], [0.037, 0.026, 0.038], F), { k: 0.02, paint: pale }));
    A.push(ball([q * 0.049, 0.004, 0.112], [0.031, 0.0215, 0.0245], { ...F, k: 0.004 })); // the lids are down
    A.push(cut(rope([[q * 0.021, -0.004, 0.13], [q * 0.035, -0.0115, 0.1345], [q * 0.053, -0.0125, 0.1335], [q * 0.076, -0.005, 0.119]], 0.0036), { k: 0.004, paint: deep }));
    A.push(cut(rope([[q * 0.022, 0.016, 0.13], [q * 0.047, 0.0265, 0.1315], [q * 0.076, 0.016, 0.116]], 0.003), { k: 0.007, paint: pale }));
    A.push(ball([q * 0.068, -0.024, 0.094], [0.034, 0.026, 0.034], { ...F, k: 0.035 }));
    A.push(cut(ball([q * 0.092, -0.09, 0.115], [0.022, 0.045, 0.034]), { k: 0.045, paint: pale }));
    A.push(cut(rope([[q * 0.027, -0.044, 0.153], [q * 0.04, -0.066, 0.146], [q * 0.05, -0.095, 0.126]], 0.004), { k: 0.014, paint: pale }));
  }
  A.push(bar([0, 0.032, 0.137], [0, -0.046, 0.169], 0.0115, 0.0185, { ...F, k: 0.014 }));
  for (const q of [1, -1]) A.push(ball([q * 0.0185, -0.05, 0.155], [0.0125, 0.011, 0.0155], { ...F, k: 0.008 }));
  A.push(ball([0, -0.0845, 0.139], [0.037, 0.0088, 0.0175], { ...F, k: 0.009 }));
  A.push(ball([0, -0.1012, 0.136], [0.031, 0.0112, 0.0178], { ...F, k: 0.0025 }));
  // somebody has taken the tip of the nose home
  A.push(cut(box([0.012, -0.05, 0.201], [0.04, 0.03, 0.02], 0.003, { to: [0.3, 1, 0.35] }), { k: 0.002, paint: { ...pale, c: [0.6, 0.59, 0.52] } }));
  const nod = 0.27, turn = [[1, 0, 0], [0, cos(nod), sin(nod)], [0, -sin(nod), cos(nod)]];
  return new Group([put(new Group(A, { k: 0.004 }), [0, 3.115, 0.025], turn), limb([0, 2.72, -0.03], [0, 3.0, 0.0], [[0, 0.1, 0.1], [1, 0.072, 0.072]], { ...F, k: 0.03 })]);
}
// a cord about the waist, and the lead on the end of it
function cord() {
  const L = [], C = [], paint = { ...HAND, c: [0.4, 0.4, 0.365] };
  for (let i = 0; i <= 10; i++) {
    const a = lerp(-1.25, 1.25, i / 10), [hx, hz, cx, cz] = robe(1.93);
    C.push([cx + sin(a) * (hx + 0.012), 1.93 - 0.03 * cos(a), cz + cos(a) * (hz + 0.014)]);
  }
  L.push(...laid(C, 0.026, { turns: 13, k: 0.003, paint }));
  L.push(ball([0.075, 1.9, 0.29], [0.045, 0.05, 0.04], { k: 0.012, paint }));
  L.push(...laid([[0.075, 1.88, 0.3], [0.085, 1.7, 0.352], [0.075, 1.5, 0.4], [0.08, 1.34, 0.432]], 0.017, { turns: 6, k: 0.003, paint }));
  L.push(lathe([0.08, 1.13, 0.435], [[0.0, 0], [0.042, 0.012], [0.048, 0.06], [0.03, 0.15], [0.016, 0.2], [0.0, 0.21]], 0.012, { k: 0.008, paint }));
  return new Group(L);
}
// half a scallop: ribs run from the hinge out to the lip
const SHELL = [[0.0, 0.0], [0.09, 0.006], [0.165, 0.04], [0.222, 0.092], [0.258, 0.155]];
// a point on the outside of the shell, r out from its middle in the direction a, off metres clear of it
const under = (r, a, off = 0) => {
  const y = lerp(0.0, 0.155, Math.pow(clamp((r - 0.02) / 0.24), 1.9)), n = V.norm([sin(a) * 0.55 * (r / 0.26), -1, cos(a) * 0.55 * (r / 0.26)]);
  return V.mad([BOWL[0] + sin(a) * r, BOWL[1] - 0.135 + y - 0.016, BOWL[2] + cos(a) * r], n, off);
};
function lamp() {
  const L = [], c = BOWL, SKIN = { paint: { ...HAND, c: [0.49, 0.48, 0.43] } }, ribs = a => 0.011 * cos(a * 13);
  L.push(lathe([c[0], c[1] - 0.135, c[2]], SHELL, [0.022, 0.018, 0.015, 0.0125], { k: 0.004, paint: { ...HAND, c: [0.5, 0.48, 0.42], scl: 1.8 }, warp: (a, y) => ribs(a) * smooth(0.0, 0.1, y), lift: a => ribs(a) * 0.55, reach: 0.03 }));
  // under it two hands, tired of it
  for (const s of [1, -1]) {
    const wrist = [s * 0.19, 2.15, 0.46], palm = under(0.185, s * 1.72, 0.028);
    L.push(limb([s * 0.235, 2.135, 0.405], wrist, [[0, 0.045, 0.036], [1, 0.042, 0.03]], { ...SKIN, k: 0.02 }));
    L.push(limb(wrist, palm, [[0, 0.042, 0.03], [0.6, 0.058, 0.03], [1, 0.062, 0.024]], { ...SKIN, k: 0.03, side: [s * 0.3, 0, 1] }));
    for (let i = 0; i < 4; i++) {
      const a0 = s * (2.05 - 0.36 * i), a1 = s * (1.95 - 0.52 * i), r = [0.0165, 0.018, 0.0185, 0.0175][i], q = [0.05, 0.02, 0.015, 0.035][i];
      const P = [under(0.2, a0, r * 0.9), under(0.155, lerp(a0, a1, 0.35), r * 1.5), under(0.105 + q, lerp(a0, a1, 0.75), r * 1.05), under(0.062 + q, a1, r * 0.7)];
      L.push(rope(P, [r * 1.12, r * 1.18, r, r * 1.04, r * 0.82], { ...SKIN, k: 0.0045, n: 12 }));
      L.push(ball(P[1], r * 1.24, { ...SKIN, k: 0.006 }));
    }
    // the thumb lies along the lip
    L.push(rope([V.add(wrist, [s * 0.012, 0.03, 0.02]), [s * 0.262, 2.245, 0.5], [s * 0.283, 2.31, 0.552], [s * 0.262, 2.338, 0.61]], [0.023, 0.022, 0.018, 0.0195, 0.015], { ...SKIN, k: 0.016, n: 12 }));
  }
  return new Group(L);
}
// what has burnt down in it. It has gone over the lip in a few places, down the shell, and once in a while past the end of it
function wax() {
  const c = BOWL, W = { paint: { c: [0.6, 0.57, 0.46], rough: 0.42, soft: 0.6, lay: WAX, scl: 3 } }, L = [];
  L.push(field([c[0], c[1] - 0.05, c[2], 0.25], (x, y, z) => {
    const h = y - (c[1] - 0.135), a = atan2(x - c[0], z - c[2]), R = 0.19 + 0.68 * (h - 0.07) + 0.009 * cos(a * 13);
    return max((hypot(x - c[0], z - c[2]) - R) * 0.8, h - 0.112 - 0.006 * noise(x * 14, 0, z * 14, 3), 0.055 - h);
  }, W));
  L.push(limb([0, 2.27, 0.6], [0.004, 2.375, 0.602], [[0, 0.05, 0.05], [0.3, 0.02, 0.02], [1, 0.009, 0.009]], { k: 0.03, paint: { ...W.paint, c: [0.2, 0.17, 0.13] } }));
  [[0, 0.9, 0.014], [1, 0.3, 0.012], [2, 0.55, 0.011], [4, 0.25, 0.011], [6, 0.5, 0.013], [8, 0.3, 0.011], [10, 0.75, 0.013], [12, 1, 0.016]].forEach(([k, l, r], i) => {
    const a = ((2 * k + 1) * PI) / 13; // between two ribs
    const top = [sin(a) * 0.226, c[1] - 0.018, c[2] + cos(a) * 0.226], lip = [sin(a) * 0.258, c[1] + 0.02, c[2] + cos(a) * 0.258], end = lerp(0.24, 0.12, l), w = a + 0.06 * sin(i * 2.4);
    L.push(rope([top, V.lerp(top, lip, 0.6), lip, under(0.262, a, 0.002), under(lerp(0.25, end, 0.5), lerp(a, w, 0.5), 0), under(end, w, 0.001)], [r * 1.5, r * 1.3, r * 1.4, r * 1.15, r * 0.9, r * 1.25], { ...W, k: 0.018, n: 18 }));
    if (l > 0.8) L.push(rope([under(end, w, 0.001), V.add(under(end, w, 0.004), [0, -0.035, 0]), V.add(under(end, w, 0.004), [0, -0.075 - (0.03 * i) / 7, 0])], [r * 0.95, r * 0.4, r * 0.45], { ...W, k: 0.012, n: 8 }), ball(V.add(under(end, w, 0.004), [0, -0.078 - (0.03 * i) / 7, 0]), [r * 0.62, r * 0.95, r * 0.62], { ...W, k: 0.008 }));
  });
  return new Group(L);
}
function plinth() {
  const T = [0.8, 0.7], step = (y0, y1, h, s) => (x, y, z) => {
    const ax = h - abs(x), az = h * 0.985 - abs(z), n = 0.008 * fbm(x * 5, y * 6, z * 5, 3, s);
    const e = max(-ax, -az) + n, top = y - y1 + 0.004 * noise(x * 7, 0, z * 7, s + 1), bev = (e + top) * 0.707 + 0.02 + 0.03 * smooth(0.12, 0.55, noise(x * 3.3, y * 3.3, z * 3.3, s + 2));
    const k = 0.05 + 0.1 * hash((x > 0 ? 1 : 0) + (z > 0 ? 2 : 0), 1, 0, s) ** 2;
    return max(e, top, bev, y0 - y, (k + 0.25 * (y - y0) - ax - az) * 0.7 + chips(x, y, z, 0.16, s + 3) * 0.12) * 0.85;
  };
  const P = { ...HAND, c: [0.42, 0.42, 0.38], scl: 1.7 }, L = [
    field([0, 0.1, 0, 1.25], step(-0.08, 0.215, T[0], 5), { paint: P }),
    field([0, 0.32, 0, 1.15], step(0.12, 0.505, T[1], 9), { k: 0.012, paint: P }),
  ];
  // the panel with a name on it
  L.push(cut(box([0, 0.36, 0.7], [0.41, 0.072, 0.028], 0.004, {}), { k: 0.004, paint: { ...P, c: [0.33, 0.33, 0.3] } }));
  for (let j = 0; j < 2; j++)
    for (let i = 0; i < 13; i++) {
      const w = hash(i, j, 1, 3), x = -0.35 + i * 0.058, y = 0.387 - j * 0.052;
      if (w < 0.16 || (j && i > 9)) continue;
      const up = [[x - 0.012, y + 0.016], [x - 0.012, y - 0.016]], tilt = w > 0.6 ? 0.012 : -0.004;
      L.push(cut(bar([up[0][0] + tilt, up[0][1], 0.672], [up[1][0], up[1][1], 0.672], 0.0065), { k: 0.003, paint: DARK }));
      if (w > 0.35) L.push(cut(bar([x - 0.01, y + (w > 0.7 ? 0.014 : 0), 0.672], [x + 0.012, y + (w > 0.5 ? 0.014 : -0.014), 0.672], 0.006), { k: 0.003, paint: DARK }));
    }
  return new Group(L);
}
// things that settle on whoever stands still
function guests() {
  const L = [], C = { c: [0.46, 0.2, 0.15], rough: 0.8, lay: REEF, scl: 5, tone: (x, y, z) => 1 + 0.5 * fbm(x * 9, y * 9, z * 9, 2, 3) };
  const grow = (p, d, r, n, s) => {
    const q = V.mad(p, d, 0.1 + 0.07 * hash(s, n, 1, 4)), m = V.add(V.lerp(p, q, 0.5), [0.02 * (hash(s, n, 2, 4) - 0.5), 0.015, 0.02 * (hash(s, n, 3, 4) - 0.5)]);
    L.push(rope([p, m, q], [r, r * 0.86, r * 0.74], { k: 0.012, n: 5, paint: { ...C, c: n ? C.c : [0.62, 0.36, 0.27] } }));
    if (!n) return;
    for (const t of [-1, 1]) grow(q, V.norm(V.add(d, [t * (0.35 + 0.4 * hash(s, n, 4, 4)), 0.35, t * (hash(s, n, 5, 4) - 0.5) * 1.3])), r * 0.74, n - 1, s * 2 + (t > 0 ? 1 : 0));
  };
  grow([-0.43, 2.45, -0.1], V.norm([-0.55, 0.85, -0.25]), 0.03, 3, 1);
  grow([-0.35, 2.52, -0.17], V.norm([-0.1, 0.9, -0.6]), 0.024, 2, 5);
  return new Group(L);
}
M.saint = () => {
  const old = weather({ s: 71, base: LIME.c, pale: [0.62, 0.6, 0.53], top: [0.25, 0.31, 0.16], red: 0.15, gold: 0.2, rust: 0.4, low: 0.62, bed: 9 });
  const look = v => {
    const own = v.c.slice(), dim = own[0] / LIME.c[0];
    old(v);
    if (dim < 0.75) v.c = V.mul(v.c, 0.35 + 0.65 * dim);
  }, hard = { deg: 42, flat: 0.25 };
  // hands, face and shell have been touched for so long that they are cleaner than the rest
  const clean = v => {
    const [x, y, z] = v.p, k = 1 + 0.3 * fbm(x * 9, y * 9, z * 9, 3, 77) + clamp(v.edge, -1.4, 1) * 0.34;
    v.c = V.mul(v.c, k);
    v.rough = 0.5 + 0.2 * fbm(x * 14, y * 14, z * 14, 2, 78);
    const g = smooth(0.12, 0.4, fbm(x * 5, y * 5, z * 5, 3, 79) + 0.12 * v.n[1]);
    v.c = v.c.map((c, i) => lerp(c, [0.25, 0.3, 0.17][i], g * 0.55));
  };
  const B = habit(), H = hood(), A = face(), L = lamp(), K = cord(), P = plinth(), pit = { deg: 40, flat: 0.2 };
  const parts = [
    make(B, { name: 'saint, habit', h: 0.0165, tris: 7800, tris2: 640, tris3: 2500, ao: 0.6, hue: 0.25, crisp: hard, shade: [H, L, P], touch: look }),
    make(H, { name: 'saint, hood', h: 0.0095, tris: 1300, tris2: 130, tris3: 440, ao: 0.4, hue: 0.25, crisp: hard, shade: [B, A], touch: look }),
    make(A, { name: 'saint, face', h: 0.0042, tris: 2300, tris2: 90, tris3: 620, ao: 0.3, hue: 0.4, crisp: pit, shade: [H, B], touch: clean }),
    make(L, { name: 'saint, lamp', h: 0.0055, tris: 2700, tris2: 160, tris3: 800, ao: 0.25, hue: 0.2, crisp: pit, shade: [B], touch: clean }),
    make(wax(), { name: 'saint, wax', h: 0.0048, tris: 700, tris2: 36, tris3: 180, ao: 0.15, hue: 0.1, shade: [L] }),
    make(K, { name: 'saint, cord', h: 0.006, tris: 900, tris2: 30, tris3: 240, ao: 0.25, hue: 0.2, crisp: pit, shade: [B], touch: clean }),
    make(P, { name: 'saint, plinth', h: 0.0125, tris: 1000, tris2: 80, tris3: 300, ao: 0.4, hue: 0.3, crisp: { deg: 32, flat: 0.5 }, shade: [B], touch: look }),
    make(guests(), { name: 'saint, coral', h: 0.008, tris: 700, tris2: 60, tris3: 220, ao: 0.2, hue: 0.4, shade: [B] }),
  ];
  return fit(join(...parts), [-0.81138, -0.0764, -0.7504], [0.814, 3.4667, 0.8378]);
};

// ───── the colonnade: eight shafts bound round a core, tied by rings, under a crown of carved wrack. Built in drums, and the drums have shifted
const oct = (x, z) => max(abs(x), abs(z), (abs(x) + abs(z)) * 0.70711); // how far out an eight-sided thing reaches there
const torus = (r, y, R, t) => hypot(r - R, y) - t;
const bump = (y, at, half, high) => high * sqrt(max(0, 1 - ((y - at) / half) ** 2)); // a roll round a shaft
const ASHLAR = { ...LIME, c: [0.44, 0.447, 0.412] };

// rings: heights of the ties. top: where the shafts end. lost: [shaft, from, to]. blows: [angle, height, how near the axis, slope above, slope below].
// stop: broken off at [height, slope in x, slope in z]
function shafts({ s, rings = [], top = 7, lost = [], blows = [], stop = null }) {
  const up = stop ? stop[0] + 0.8 : top, joints = [1.42, ...rings.map(h => h + 0.1), 3.05, 5.1].sort((a, b) => a - b), B = blows.map(([a, y, D, k1, k2]) => [sin(a), cos(a), y, D, k1, k2]);
  // where it snapped: a few faces that meet, so nothing is left standing on its own
  const T = [0, 1, 2, 3].map(k => [sin(1.57 * k + 1.2 * hash(k, 9, 0, s)), cos(1.57 * k + 1.2 * hash(k, 9, 0, s)), 0.35 + 0.65 * hash(k, 8, 0, s), 0.16 * (hash(k, 7, 0, s) - 0.5)]), face = (k, x, z) => (x * T[k][0] + z * T[k][1]) * T[k][2] + T[k][3], snap = (x, z) => min(max(face(0, x, z), face(1, x, z)), max(face(2, x, z), face(3, x, z)), 0.4);
  return field([0, (up + 0.6) / 2, 0, up / 2 + 0.7], (X, y, Z) => {
    let n = 0;
    while (n < joints.length && y > joints[n]) n++;
    const own = n ? 1 : 0, q = 0.05 * (hash(n, 2, 0, s) - 0.5) * own, x0 = X - 0.04 * (hash(n, 3, 0, s) - 0.5) * own, z0 = Z - 0.04 * (hash(n, 4, 0, s) - 0.5) * own;
    const x = x0 * cos(q) - z0 * sin(q), z = x0 * sin(q) + z0 * cos(q), r = hypot(x, z), a = atan2(x, z), k = Math.round(a / (PI / 4)), id = ((k % 8) + 8) % 8, odd = id % 2, w = (k * PI) / 4;
    let tie = max(bump(y, 0.95, 0.06, 0.045), 0.05 * smooth(0.95, 0.84, y));
    for (const h of rings) tie = max(tie, bump(y, h, 0.062, 0.058), bump(y, h - 0.1, 0.036, 0.03), bump(y, h + 0.1, 0.036, 0.03));
    const R = odd ? 0.535 : 0.505, t = (odd ? 0.106 : 0.146) + tie, u = r * cos(a - w) - R, side = r * sin(a - w), rough = fbm(X * 2.6, y * 2.1, Z * 2.6, 3, s + 7);
    let d = hypot(u, side) - t;
    for (const [i, y0, y1, m = 1] of lost) if (i === id) d = max(d, min(y - y0 + m * side + 0.4 * u, y1 - y + m * 0.7 * side - 0.3 * u) * 0.72 + 0.05 * rough);
    d = min(d, r - 0.5 - 0.03 * rough); // the core
    for (const [bx, bz, by, D, k1, k2] of B) {
      const out = X * bx + Z * bz - D + 0.07 * rough;
      d = max(d, min(out - k1 * (y - by), out + k2 * (y - by)) * 0.7);
    }
    if (stop) {
      d = max(d, (y - stop[0] - stop[1] * X - stop[2] * Z - snap(X, Z) + 0.09 * rough) * 0.72);
    }
    return max(d * 0.85, y - up, 0.6 - y);
  }, { paint: ASHLAR });
}
// an eight-sided block, two rolls, and a hollow between them that holds water. Some of its corners are gone
const foot = s => {
  const gone = [0, 1, 2, 3, 4, 5, 6, 7].filter(k => hash(k, 5, 0, s) < 0.5).map(k => [sin((k + 0.5) * PI / 4 + 0.5 * (hash(k, 6, 0, s) - 0.5)), cos((k + 0.5) * PI / 4 + 0.5 * (hash(k, 6, 0, s) - 0.5)), 0.35 + 0.8 * hash(k, 7, 0, s), 1.03 + 0.13 * hash(k, 8, 0, s)]);
  return field([0, 0.3, 0, 1.25], (x, y, z) => {
    const r = hypot(x, z), e = oct(x, z), rough = fbm(x * 2.8, y * 2.8, z * 2.8, 3, s + 21);
    let d = max(e - 0.995, y - 0.235, (e - 0.995 + y - 0.235) * 0.707 + 0.022);
    d = min(d, max(e - 0.925, y - 0.315, (e - 0.925 + y - 0.315) * 0.707 + 0.016));
    for (const [gx, gz, k, D] of gone) d = max(d, (x * gx + z * gz + (y - 0.1) * k - D + 0.05 * rough) / sqrt(1 + k * k));
    d = min(d, torus(r, y - 0.425, 0.8, 0.112) + 0.05 * smooth(0.1, 0.45, rough), max(r - 0.76 + bump(y, 0.59, 0.1, 0.055), y - 0.72), torus(r, y - 0.725, 0.665, 0.07), max(r - 0.66, y - 0.86));
    return max(d, -0.16 - y) * 0.85;
  }, { paint: ASHLAR });
};
// The crown. Two tiers of wrack climb the bell and curl over at the tip, and on them lies a slab that has lost a corner
function crown(s, y0) {
  const L = [], bell = y => 0.585 + 0.4 * Math.pow(clamp((y - y0) / 0.72), 2.1);
  L.push(field([0, y0 + 0.45, 0, 1.4], (x, y, z) => {
    const r = hypot(x, z), e = oct(x, z), rough = fbm(x * 2.4, y * 2.4, z * 2.4, 3, s + 31), t = clamp((y - y0 - 0.66) / 0.1);
    let d = max((r - bell(y)) * 0.8, y0 - y, y - y0 - 0.74);
    d = min(d, torus(r, y - y0, 0.645, 0.056), torus(r, y - y0 - 0.08, 0.612, 0.026));
    const lid = max(e - lerp(0.99, 1.115, Math.pow(t, 0.6)) + (y > y0 + 0.87 ? 0.035 : 0), y0 + 0.655 - y, y - y0 - 0.955);
    return min(d, max(lid, x * 0.62 - z * 0.5 + (y - y0) * 0.6 - 1.27 + 0.1 * rough, -x * 0.7 - z * 0.35 - (y - y0) * 0.5 - 0.42 + 0.08 * rough)) * 0.85;
  }, { paint: ASHLAR }));
  for (let i = 0; i < 16; i++) {
    const high = i > 7, a = ((i % 8) * PI) / 4 + (high ? PI / 8 : 0) + 0.04 * (hash(i, 1, 0, s) - 0.5), ca = cos(a), sa = sin(a), gone = hash(i, 2, 0, s) < 0.16, K = high ? 1 : 0.8, h = high ? 0.12 : 0.05, e = high ? 0.0 : -0.09;
    //                       out from the axis, up from the neck: along the bell, then over
    const P = curve([[0.6, h], [0.63, h + 0.16], [0.7 + e * 0.2, h + 0.31], [0.83 + e * 0.6, h + 0.44], [0.98 + e, h + 0.5 - (1 - K) * 0.1], [1.075 + e, h + 0.45 - (1 - K) * 0.1], [1.075 + e, h + 0.36 - (1 - K) * 0.08], [1.0 + e, h + 0.33 - (1 - K) * 0.08], [0.965 + e, h + 0.375 - (1 - K) * 0.08]].map(([o, v]) => [o, v, 0]), 20);
    const n = P.length - 1, wide = line([[0, 0.085], [0.3, 0.06], [0.5, 0.075], [0.66, 0.135], [0.78, 0.15], [0.9, 0.11], [1, 0.06]]), thick = line([[0, 0.04], [0.45, 0.042], [0.7, 0.036], [0.88, 0.042], [1, 0.05]]);
    L.push(field([sa * 0.85, y0 + h + 0.25, ca * 0.85, 0.5], (x, y, z) => {
      const u = x * sa + z * ca, v = y - y0, side = x * ca - z * sa;
      let best = 9, at = 0;
      for (let q = 0; q < n; q++) {
        const A = P[q], C = P[q + 1], ux = C[0] - A[0], uy = C[1] - A[1], t = clamp(((u - A[0]) * ux + (v - A[1]) * uy) / (ux * ux + uy * uy)), D = hypot(u - A[0] - ux * t, v - A[1] - uy * t);
        if (D < best) [best, at] = [D, (q + t) / n];
      }
      const m = abs(side), W = wide(at)[0] * K * (1 - 0.24 * smooth(0.5, 0.62, at) * smooth(0.45, 1, cos((at - 0.655) * 46))), T = thick(at)[0] * (1 - 0.3 * Math.exp(-((m - W * 0.42) ** 2) / 0.0003) * smooth(0.45, 0.6, at));
      return max(egg(best, side, T, W), gone ? (at - 0.5 + 0.5 * side) * 0.5 : -9) * 0.75;
    }, { k: 0.014, paint: ASHLAR }));
  }
  return new Group(L);
}
const pillar = (name, box, [a, a2, b, b2, c, c2], o) => () => {
  const look = weather({ s: o.s, base: ASHLAR.c, pale: [0.6, 0.59, 0.53], top: [0.25, 0.31, 0.16], red: 0.14, gold: 0.16, rust: 0.3, low: 0.8, bed: 9 }), S = shafts(o), F = foot(o.s), C = o.crown && crown(o.s, o.crown), all = { ao: 0.5, hue: 0.3, touch: look };
  // one that has fallen shows what it stood on, and nothing grew there
  const base = v => {
    look(v);
    if (v.p[1] < -0.1 || (v.n[1] < -0.5 && v.p[1] < 0.1)) [v.c, v.lay] = [V.mul(ASHLAR.c, 0.8), CUT];
  };
  // on the long sides a triangle reaches from one ledge to the next, and moss must not go with it
  const bare = v => {
    look(v);
    if (v.lay === MOSS) v.lay = CUT;
    v.c = V.lerp(v.c, ASHLAR.c, 0.25);
  };
  const mid = (x, y) => Math.round(Math.sqrt(x * y)); // how many triangles at a middle distance
  return fit(join(...[
    make(S, { ...all, touch: bare, name: name + ', shafts', h: 0.021, tris: a, tris2: a2, tris3: mid(a, a2), crisp: { deg: 58, flat: 0.12 }, shade: C ? [F, C] : [F] }),
    make(F, { ...all, touch: base, name: name + ', foot', h: 0.02, tris: b, tris2: b2, tris3: mid(b, b2), edge: 0.42, crisp: { deg: 40, flat: 0.25 }, shade: [S] }),
    C && make(C, { ...all, name: name + ', crown', h: 0.0145, tris: c, tris2: c2, tris3: mid(c, c2), crisp: { deg: 58, flat: 0.12 }, shade: [S] }),
  ].filter(Boolean)), ...box);
};
M.pillarA = pillar('pillarA', [[-1.20131, -0.1432, -1.21708], [1.2122, 7.2141, 1.1904]], [2900, 560, 900, 150, 3300, 620], { s: 201, rings: [2.05, 3.9], top: 6.32, crown: 6.26, lost: [[3, 2.55, 3.5], [6, 5.0, 5.7, -1]], blows: [[0.6, 1.5, 0.5, 1.1, 0.5], [3.9, 4.6, 0.5, 0.7, 1.3], [5.2, 2.9, 0.53, 0.9, 0.6]] });
M.pillarB = pillar('pillarB', [[-1.1272, -0.13926, -1.0912], [1.078, 4.2613, 1.0692]], [3000, 600, 900, 150], { s: 223, rings: [2.05], lost: [[1, 2.75, 9], [2, 3.2, 9, -1], [5, 1.25, 1.75]], blows: [[3.2, 1.6, 0.5, 0.8, 1.2], [5.5, 2.9, 0.5, 0.45, 1.1]], stop: [3.7, -0.45, 0.3] });
M.pillarC = pillar('pillarC', [[-1.1272, -0.1432, -1.0912], [1.0587, 2.5849, 1.0692]], [2300, 460, 900, 150], { s: 241, lost: [[0, 1.3, 9], [7, 1.6, 9, -1], [4, 1.75, 9]], blows: [[1.6, 1.45, 0.52, 0.6, 1.0]], stop: [2.05, 0.4, -0.4] });

export default () => Object.fromEntries(Object.entries(M).filter(([k]) => !process.env.ONLY || process.env.ONLY.split(',').includes(k)).map(([k, f]) => [k, f()]));

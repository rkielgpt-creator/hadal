// What a nurse has by her. On a belt of old eelskin with a buckle of shell, at her right hip, a chatelaine: a silver plate with a worn moon, and from it on five chains a watch that
// stopped long ago and is full of water, bandage scissors, a thimble and a bodkin case, two small bottles, and a ring with six keys, one of them for a child's hand. A spoon is tied on
// with thread. On the other hip a clean cloth with its number from the laundry.
import { V, TAU, clamp, lerp, smooth, LINEN, NACRE, LAY, HIPS, outline } from './frame.mjs';
import { hash } from '../../sdf.mjs';
import { join } from '../../mesh.mjs';
import { over, n3, f3, silver, brass, steel, glass, hemp, horn } from '../../matter.mjs';
import { strips } from '../../strips.mjs';
const { sin, cos, abs, max, min, floor, hypot, atan2, sqrt, PI } = Math;

export const fine = 1.55;
const mixc = (t, c, k, rough, metal) => { k = clamp(k); t.c = V.lerp(t.c, c, k); if (rough !== undefined) t.rough = lerp(t.rough, rough, k); if (metal !== undefined) t.metal = lerp(t.metal, metal, k); };

// ───── the belt goes round over the tabs of the corset and sinks towards the hip that carries
const Q0 = -1.2, off = q => atan2(sin(q - Q0), cos(q - Q0)), line = q => 2.622 - 0.075 * smooth(0.15, 1, cos(off(q) / 2)) ** 1.6, over_ = (y, q = 2) => outline(y) + 0.061 + 0.012 * smooth(0.45, 1.0, abs(atan2(sin(q), cos(q))));
const lie = (q, y, out = 0) => { const r = over_(y, q) + out; return [sin(q) * r, y, cos(q) * r]; };
// a flat place on the gown below the belt: x metres round to her left, d metres down the slope, out metres off it; frame(x, d, turn, out) → a local place in world metres
const skirt = y => outline(y) + 0.07, tilt = 0.46;
const HANG = [Q0, 2.5];
const spot = (x, d) => { const y = HANG[1] - d * cos(tilt), r = skirt(HANG[1]) + d * sin(tilt), q = HANG[0] + x / (skirt(HANG[1]) + d * 0.2); return { c: [sin(q) * r, y, cos(q) * r], F: [[cos(q), 0, -sin(q)], [-sin(q) * sin(tilt), cos(tilt), -cos(q) * sin(tilt)], [sin(q) * cos(tilt), sin(tilt), cos(q) * cos(tilt)]] }; };
const frame = (x, d, turn = 0, out = 0) => { const { c, F } = spot(x, d), X = V.add(V.mul(F[0], cos(turn)), V.mul(F[1], sin(turn))), Y = V.sub(V.mul(F[1], cos(turn)), V.mul(F[0], sin(turn))); return (a, b, n) => V.add(V.add(V.mad(c, X, a), V.mul(Y, b)), V.mul(F[2], n + out)); };

const TIN = o => ({ ...silver({ tarnish: 0.5, ...o }), lay: LAY.brass, scl: 6 }), hung = () => [[HIPS, 1]];
// Four kinds of piece make all of it. A coin: a round thing that looks at you, L = [[radius, height], …] from its rim inwards. A turned thing round its own upright line, L = [[radius, y], …]
// from above. A flat one between two edges, L = [[y, left, right, height], …] from above. A hoop of wire
const coin = (at, L, nu, paint, o = {}) => ({ nu, nv: L.length - 1, closed: true, at: (u, v) => { const [r, h] = L[Math.round(v * (L.length - 1))], a = u * TAU + (o.turn0 || 0); return at(sin(a) * r * (o.wide || 1), cos(a) * r + (o.y || 0), h); }, flat: (u, v) => { const k = v * (L.length - 1), i = min(L.length - 2, floor(k)), r = lerp(L[i][0], L[i + 1][0], k - i), a = u * TAU + (o.turn0 || 0); return [sin(a) * r * (o.wide || 1), cos(a) * r + (o.y || 0)]; }, paint, under: 0, turn: false, bones: hung, seed: 3, ...o.more });
const turned = (at, L, nu, paint, o = {}) => ({ nu, nv: L.length - 1, closed: true, at: (u, v) => { const [r, y] = L[Math.round(v * (L.length - 1))], a = (u - 0.5) * TAU; return at(sin(a) * r + (o.x || 0), y, cos(a) * r + (o.n || 0)); }, flat: (u, v) => { const k = v * (L.length - 1), i = min(L.length - 2, floor(k)); return [(u - 0.5) * TAU * (o.r || L[1][0]), lerp(L[i][1], L[i + 1][1], k - i)]; }, paint, under: 0, turn: false, bones: hung, seed: 4, ...o.more });
const flat = (at, L, paint, o = {}) => ({ nu: o.nu || 2, nv: L.length - 1, at: (u, v) => { const [y, a, b, h] = L[Math.round(v * (L.length - 1))]; return at(lerp(a, b, u), y, (h || 0) + (u > 0 && u < 1 ? (o.ridge === undefined ? 0.003 : o.ridge) : 0)); }, flat: (u, v) => { const k = v * (L.length - 1), i = min(L.length - 2, floor(k)), f = k - i; return [lerp(lerp(L[i][1], L[i + 1][1], f), lerp(L[i][2], L[i + 1][2], f), u), lerp(L[i][0], L[i + 1][0], f)]; }, paint, under: 0, turn: false, bones: hung, seed: 5, ...o.more });
const hoop = (at, c, R, r, paint, nu = 3, nv = 9, wide = 1) => ({ nu, nv, sparse: [[0], [0]], closed: true, at: (u, v) => { const a = v * TAU, b = u * TAU, k = R + cos(b) * r; return at(c[0] + sin(a) * k * wide, c[1] + cos(a) * k, (c[2] || 0) + sin(b) * r); }, flat: (u, v) => [u * TAU * r, v * TAU * R], paint, under: 0, turn: true, bones: hung, seed: 6 });
// links that lie flat and stand on edge in turn, from one place to another
function chain(L, x0, d0, x1, d1, n) {
  const P = TIN({ seed: 3, wear: 0.8 }), a = spot(x0, d0), b = spot(x1, d1), long = V.len(V.sub(b.c, a.c)) / n, Y = V.norm(V.sub(b.c, a.c)), N = V.norm(V.sub(a.F[2], V.mul(Y, V.dot(a.F[2], Y)))), X = V.cross(N, Y), w = 0.0068, h = long * 0.64;
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n, s = spot(lerp(x0, x1, t), lerp(d0, d1, t)), c = V.add(V.mad(s.c, s.F[2], 0.012), V.mul(s.F[1], -0.006 * sin(PI * t))), e = (i & 1 ? 0.95 : 0.35) + 0.3 * sin(i * 5), A = V.add(V.mul(X, cos(e)), V.mul(N, sin(e)));
    L.push({ nu: 1, nv: 1, sparse: [[0], [0]], at: (u, v) => V.add(V.mad(c, A, (u - 0.5) * 2 * w), V.mul(Y, (v - 0.5) * 2 * h)), flat: (u, v) => [(u - 0.5) * 2 * w, (v - 0.5) * 2 * h], paint: P, under: 1, turn: true, bones: hung, seed: i, fine: (x, y) => 0.002 * smooth(0.0042, 0.0014, abs(hypot(x, max(0, abs(y) - h + w)) - w + 0.0022)),
      last(t_, u, v, side, [x, y]) { const d = hypot(x, max(0, abs(y) - h + w)) - w; if (d > 0.0004 || d < -0.0046) { t_.c = [0.012, 0.01, 0.016]; t_.metal = 0; t_.rough = 0.8; } } });
  }
}
const ENGRAVE = [0.05, 0.05, 0.055];

function watch(L, at) { // hands at ten to four, a finger's breadth of water over them, one bubble
  const S = TIN({ seed: 5, wear: 0.9 }), R = 0.0325;
  const dial = { c: [0.86, 0.83, 0.74], rough: 0.09, lay: LAY.glass, scl: 3 }, mark = (x, y) => {
    const r = hypot(x, y), a = (atan2(x, y) + TAU) % TAU, h = (a / TAU) * 12, tick = abs(h - Math.round(h)) * r * TAU / 12, hand = (deg, long, w) => { const b = deg * PI / 180, u = x * sin(b) + y * cos(b), v = abs(x * cos(b) - y * sin(b)); return u > -0.005 && u < long ? smooth(w, w * 0.55, v) : 0; };
    return max(r > 0.0235 && r < 0.0295 ? smooth(0.0026, 0.0014, tick) : 0, hand(115, 0.016, 0.0034), hand(300, 0.0245, 0.0027), smooth(0.0042, 0.003, r));
  };
  L.push(coin(at, [[0.0385, -0.006], [0.0395, 0.0075], [R, 0.009], [0, 0.0145]], 10, S, { more: { last(t, u, v, side, [x, y]) {
    const r = hypot(x, y); if (r > R) { mixc(t, ENGRAVE, smooth(0.0022, 0.0006, r - R) * 0.8, 0.6); return; }
    const m = n3(x * 60, y * 60, 1, 4); t.metal = 0; t.c = V.lerp([0.87, 0.85, 0.77], [0.6, 0.55, 0.41], clamp(0.25 + 0.9 * m)); if (y < 0.0165) mixc(t, [0.24, 0.42, 0.4], 0.5);
    mixc(t, [0.03, 0.03, 0.05], mark(x, y)); if (abs(y - 0.0165) < 0.0013) mixc(t, [0.92, 0.97, 0.95], 0.8); const b = hypot(x - 0.0115, y - 0.0075); if (b < 0.0062) mixc(t, [0.95, 0.99, 0.97], b > 0.0036 ? 0.9 : 0.3); mixc(t, [0.1, 0.09, 0.06], smooth(R - 0.004, R, r) * 0.7); t.rough = 0.07;
  } } }));
  L.push(turned(at, [[0.0052, 0.052], [0.0066, 0.047], [0.0052, 0.038]], 5, S, { n: 0.002 }), hoop(at, [0, 0.0585, 0.003], 0.0095, 0.0022, S, 3, 6));
}
function scissors(L, at) { // the lower blade ends in a flat button, so that it does not hurt who is being cut free
  const S = { ...steel({ rust: 0.3, wear: 0.8, seed: 8 }) }, up = { more: { fine: (x, y) => 0.0007 * n3(x * 90, y * 20, 1, 3), last(t, u, v, side, F) { mixc(t, [0.85, 0.87, 0.88], smooth(0.8, 1, abs(2 * u - 1)) * 0.6, 0.2); } } };
  for (const s of [1, -1]) L.push(hoop(at, [s * 0.021, -0.02, 0.002], 0.0155, 0.0037, S, 3, 7, 0.88));
  L.push(flat(at, [[-0.034, 0.0125, 0.0215, 0.002], [-0.06, 0.0075, 0.0165, 0.003], [-0.09, -0.0075, 0.006, 0.004], [-0.135, -0.013, 0.0005, 0.003], [-0.17, -0.0085, 0.0035, 0.002], [-0.203, 0.006, 0.011, 0.001]], S, up));
  L.push(flat(at, [[-0.034, -0.0215, -0.0125, 0.0], [-0.06, -0.0165, -0.0075, 0.001], [-0.09, -0.006, 0.0075, 0.001], [-0.14, 0.0015, 0.0135, 0.0], [-0.183, 0.0125, 0.0225, 0.0], [-0.198, 0.0165, 0.0315, 0.001], [-0.21, 0.022, 0.031, 0.001]], S, up));
  L.push(coin((a, b, n) => at(a, b - 0.0895, n), [[0.0062, 0.004], [0.0048, 0.0085], [0, 0.0092]], 6, brass({ seed: 2 })));
}
const bottle = (L, at, seed, tall, r) => { // brown glass, a cork, a label with a skull nobody can read any more
  const G = { ...glass({ c: [0.3, 0.14, 0.05], seed }), soft: 0.4, rough: 0.1, metal: 0 };
  const ink = (x, y) => { const a = hypot(x, (y - 0.011) * 0.9); if (a < 0.0085) return hypot(abs(x) - 0.0034, y - 0.0112) < 0.0023 || a > 0.0068 ? 1 : 0; const row = (((y + 0.02) * 190) % 1 + 1) % 1; return y < -0.0005 && row < 0.42 && abs(x) < r * 0.75 && n3(x * 240, floor((y + 0.02) * 190) * 3, seed, 5) > -0.3 ? 0.9 : 0; }, mid = -tall * 0.62, H = tall * 0.255;
  L.push(turned(at, [[0.0062, 0.004], [0.0078, -0.011], [0.0108, -0.0125], [0.0095, -0.022], [r, -0.038], [r, -tall], [0, -tall - 0.003]], 6, G, { r, n: r * 0.6, more: { last(t, u, v, side, [x, y]) {
    if (y > -0.0118) { t.c = V.mul([0.5, 0.35, 0.21], 0.9 + 0.35 * n3(x * 160, y * 160, seed, 2)); t.rough = 0.9; return; }
    mixc(t, [0.62, 0.36, 0.15], smooth(0.35, 0.8, abs(sin(u * TAU))) * 0.4); mixc(t, [0.1, 0.04, 0.02], smooth(-tall * 0.42, -tall * 0.5, y) * 0.6); if (abs(y + tall * 0.42) < 0.0012) mixc(t, [0.7, 0.45, 0.25], 0.6);
    const b = y - mid; if (abs(b) < H && abs(x) < r * 1.12) { const m = n3(x * 90, y * 90, seed, 3); t.c = V.lerp([0.8, 0.74, 0.58], [0.5, 0.39, 0.23], clamp(0.25 + m)); if (abs(b) > H - 0.0022 || abs(x) > r * 1.02) mixc(t, [0.3, 0.2, 0.12], 0.6); mixc(t, [0.1, 0.07, 0.06], ink(x, b) * 0.85); t.rough = 0.85; }
  }, fine: (x, y) => (abs(y - mid) < H && abs(x) < r * 1.12 ? 0.0009 : 0) } }));
};
function key(L, x, d, turn, long, seed, out, small) { // bow, stem, bit
  const I = hash(seed, 1, 1, 1) > 0.45 ? { ...steel({ rust: 0.5, seed }) } : { ...brass({ green: 0.35, seed }) }, at = frame(x, d, turn, out), r = long * 0.175, w = max(0.0042, long * 0.045), b = long * 0.18, y0 = small ? 0.8 : 0.76;
  L.push(coin(at, [[r, 0.002], [r * 0.76, 0.0055], [r * 0.42, 0.001]], 6, I, { y: -r * 0.8, wide: small ? 1 : 1.12, more: { last(t, u, v, side, [a, c]) { mixc(t, [0.02, 0.02, 0.025], smooth(0.75, 0.95, v), 0.8); } } }));
  L.push(flat(at, [[-r * 1.6, -w, w, 0.001], [-long * y0, -w * 0.85, w * 0.85, 0.001], [-long * y0 - 0.0005, -w * 0.85, b, 0.001], [-long * 0.98, -w * 0.8, b, 0.001], [-long, -w * 0.8, w * 0.8, 0.0]], I, { nu: 1, more: { fine: (a, c) => 0.0028 * sqrt(max(0, 1 - (a / (w * 0.95)) ** 2)), last(t, u, v, side, [a, c]) { const q = ((-c / long - y0) / (1 - y0)); if (a > w && (abs(q - 0.34) < 0.09 || (abs(q - 0.7) < 0.09 && a > b * 0.55))) { t.c = [0.012, 0.011, 0.016]; t.metal = 0; t.rough = 0.8; } mixc(t, ENGRAVE, smooth(0.0016, 0.0004, abs(abs(a) - w * 0.95)) * 0.6); } } }));
}

function chatelaine() {
  const L = [], M = TIN({ seed: 21, wear: 0.9 }), at = frame(0, 0, 0, 0.012);
  // the plate: an old moon with a worn face, engraved, a scalloped edge; it hooks over the belt
  const moon = (x, y) => max(hypot(x, y + 0.001) - 0.0235, -(hypot(x - 0.0125, y - 0.003) - 0.0195));
  L.push(flat(at, [[0.088, -0.014, 0.014, 0.0], [0.03, -0.011, 0.011, 0.003]], M, { nu: 1 }));
  L.push(coin(at, [[0.048, -0.003], [0.049, 0.002], [0.036, 0.0075], [0, 0.0105]], 12, M, { wide: 0.88, more: { fine: (x, y) => { const d = moon(x, y), r = hypot(x / 0.88, y); return 0.0026 * smooth(0.0012, -0.0025, d) + 0.0016 * smooth(0.0026, 0.0008, abs(r - 0.0375)) + 0.0012 * max(0, sin(atan2(x, y) * 24)) * smooth(0.039, 0.041, r); },
    last(t, u, v, side, [x, y]) { const d = moon(x, y), r = hypot(x / 0.88, y); mixc(t, ENGRAVE, smooth(0.0034, 0.0006, abs(d - 0.001)) * 0.8 + smooth(0.0024, 0.0006, abs(r - 0.0345)) * 0.65, 0.6); mixc(t, [0.95, 0.95, 0.93], smooth(-0.001, -0.004, d) * 0.6, 0.16); if (d < -0.001 && hypot(x + 0.0105, y - 0.0035) < 0.0024) mixc(t, ENGRAVE, 0.8); } } }));
  L.push(flat(at, [[-0.043, -0.058, 0.058, 0.005], [-0.053, -0.058, 0.058, 0.005]], M, { nu: 1, more: { fine: (x, y) => 0.004 * sqrt(max(0, 1 - ((y + 0.048) / 0.005) ** 2)), last(t, u, v, side, [x, y]) { const h = (x + 0.05) / 0.025, e = abs(h - Math.round(h)) * 0.025; if (e < 0.0028) mixc(t, ENGRAVE, 0.85, 0.7); } } }));
  chain(L, -0.05, 0.052, -0.118, 0.112, 5); watch(L, frame(-0.122, 0.174, 0.12, 0.004));
  chain(L, -0.025, 0.054, -0.036, 0.122, 4); scissors(L, frame(-0.04, 0.122, -0.05, 0.004));
  chain(L, 0.0, 0.054, 0.012, 0.094, 3);
  const T = TIN({ seed: 11, wear: 0.9 }); // a thimble with its dimples, and a case of horn for bodkins
  L.push(turned(frame(0.0, 0.098, -0.12), [[0, 0], [0.0118, -0.003], [0.0152, -0.0285], [0.0168, -0.0315]], 7, T, { n: 0.013, r: 0.013, more: { fine: (x, y) => -0.0013 * max(0, sin(x * 620) * sin(y * 620)) * (y > -0.024 ? 1 : 0), last(t, u, v, side, [x, y]) { if (y > -0.024 && y < -0.002) mixc(t, ENGRAVE, max(0, sin(x * 620) * sin(y * 620)) * 0.9); if (v > 0.9) t.c = [0.03, 0.03, 0.035]; } } }));
  L.push(turned(frame(0.029, 0.094, 0.1), [[0, 0.004], [0.0082, -0.004], [0.0118, -0.034], [0.0118, -0.046], [0.0096, -0.098], [0, -0.108]], 6, horn({ seed: 6, c: [0.66, 0.55, 0.4] }), { n: 0.011, r: 0.011, more: { last(t, u, v, side, [x, y]) { if (y < -0.033 && y > -0.0465) { t.c = [0.62, 0.6, 0.56]; t.metal = 0.9; t.rough = 0.35; if (abs(y + 0.04) < 0.0011) t.c = [0.03, 0.03, 0.03]; } } } }));
  chain(L, 0.025, 0.054, 0.068, 0.116, 4); bottle(L, frame(0.062, 0.124, -0.05), 31, 0.096, 0.0205); bottle(L, frame(0.108, 0.112, 0.14), 32, 0.072, 0.0172);
  chain(L, 0.05, 0.05, 0.152, 0.082, 6); L.push(hoop(frame(0.166, 0.108, 0, 0.006), [0, 0, 0], 0.026, 0.0026, steel({ rust: 0.4, seed: 9 }), 3, 9));
  [[0.128, 0.36, 0], [0.108, 0.12, 0], [0.14, -0.06, 0], [0.066, -0.24, 1], [0.12, -0.42, 0], [0.098, -0.66, 0]].forEach(([l, a, o], i) => key(L, 0.166 + 0.026 * sin(a), 0.108 + 0.018 * cos(a), a, l, 40 + i, 0.002 + 0.0042 * i, o));
  // the spoon: she has fed them with it; tied to the bar with thread
  const S = TIN({ seed: 14, wear: 0.9 }), sp = frame(-0.082, 0.05, 0.1, 0.004);
  L.push(flat(sp, [[0.012, -0.0075, 0.0075, 0.002], [-0.02, -0.0045, 0.0045, 0.003], [-0.078, -0.0036, 0.0036, 0.0035], [-0.088, -0.0105, 0.0105, 0.0025], [-0.102, -0.0165, 0.0165, 0.0035], [-0.122, -0.0155, 0.0155, 0.0035], [-0.136, -0.0065, 0.0065, 0.003]], S, { ridge: 0, more: { fine: (x, y) => (y < -0.086 ? -0.0085 * sqrt(max(0, 1 - (x / 0.0145) ** 2 - ((y + 0.111) / 0.0225) ** 2)) : 0.002 * smooth(0.003, 0.001, abs(x))), last(t, u, v, side, [x, y]) { const e = 1 - (x / 0.0145) ** 2 - ((y + 0.111) / 0.0225) ** 2; if (y < -0.084) mixc(t, [0.16, 0.16, 0.17], smooth(0.25, 0.02, abs(e)) * 0.7); if (y > -0.013 && y < 0.001 && (y * 400) % 1 > -0.55) { t.c = [0.72, 0.66, 0.55]; t.metal = 0; t.rough = 0.85; } } } }));
  return L;
}
function leather() {
  const L = [], w = 0.05, EEL = { c: [0.12, 0.085, 0.09], rough: 0.4, lay: LAY.fishskin, scl: 7, look(t, x, y) { const m = n3(x * 14, y * 60, 1, 5); t.c = V.mul(t.c, 1 + 0.6 * m); } };
  L.push({ nu: 28, nv: 2, sparse: [[0, 3, 7, 11, 14, 17, 21, 25, 28], [0, 2]], at: (u, v) => { const q = u * TAU + PI, y = line(q) + (0.5 - v) * w; return lie(q, y, 0.004 + 0.004 * sin(PI * v) + 0.0016 * sin(q * 7)); }, flat: (u, v) => [u * 2.35, v * w], paint: EEL, turn: false, under: 0, bones: () => [[HIPS, 1]], seed: 1,
    fine: (x, y) => 0.0022 * smooth(0.0045, 0.0065, min(y, w - y)) + 0.0014 * smooth(0.003, 0.001, abs(y - w / 2)) + 0.0008 * n3(x * 60, y * 90, 2, 6) - 0.0013 * smooth(0.25, 0.7, n3(x * 9, y * 25, 3, 7)), last(t, u, v, s, [x, y]) { const e = min(y, w - y); mixc(t, [0.33, 0.24, 0.2], smooth(0.006, 0.002, e) * 0.6 + smooth(0.25, 0.7, n3(x * 9, y * 25, 3, 7)) * 0.4, 0.65); if (abs(e - 0.0085) < 0.0013 && ((x * 120) % 1) < 0.55) mixc(t, [0.62, 0.57, 0.48], 0.85, 0.8); } });
  // the clean cloth, folded over it on the left
  const c = 1.42, q = u => c + (u - 0.5) * 0.36;
  for (const [i, deep, o] of [[0, 0.3, 0], [1, 0.235, 0.01]]) L.push({ nu: 4, nv: 5, sparse: i ? [[0, 4], [1, 5]] : [[0], [0]], at: (u, v) => { const a = q(u) + i * 0.02, t = v * (deep + 0.03) - 0.03, y = line(a) + w / 2 - max(0, t), r = t < 0 ? over_(line(a) + w / 2) - 0.004 : lerp(over_(y), skirt(y) + 0.006, smooth(0, 0.1, t)) + 0.013 + o + 0.0065 * sin(u * 9 + i * 2 + v) * smooth(0, 1, v); return [sin(a) * r, y + 0.012 * sin(PI * clamp((t + 0.03) / 0.06)) * (t < 0.03 ? 1 : 0), cos(a) * r]; }, flat: (u, v) => [(u - 0.5) * 0.145, v * deep], paint: { ...LINEN(91 + i, { dirt: 0.05, c: [0.79, 0.775, 0.725] }), lay: LAY.cloth, scl: 14 }, turn: false, under: i ? 1 : 0, thick: 0.004, bones: () => [[HIPS, 1]], seed: i,
    fine: (x, y) => 0.0013 * smooth(0.0085, 0.007, min(0.0725 - abs(x), deep - y)) + 0.0011 * smooth(0.0016, 0, abs(x + 0.012)) + 0.0012 * n3(x * 22, y * 14, i, 8),
    last(t, u, v, s, [x, y]) { const e = min(0.0725 - abs(x), deep - y); if (abs(e - 0.0085) < 0.0012 && ((x * 150 + y * 150 + 60) % 1) < 0.5) mixc(t, [0.5, 0.48, 0.44], 0.6); if (i) { const k = cross(x + 0.041, y - deep + 0.05); if (k) mixc(t, [0.62, 0.075, 0.08], 0.92, 0.8); } } });
  return strips(L, { tris2: 60, contact: false });
}
// "No 40" in cross-stitch, five stitches high
const ROWS = ['X..X..XX....X.X..XXX', 'XX.X.X..X...X.X..X.X', 'X.XX.X..X...XXX..X.X', 'X..X.X..X.....X..X.X', 'X..X..XX......X..XXX'];
const cross = (x, y) => { const p = 0.0036, i = floor(x / p), j = floor(y / p); if (i < 0 || j < 0 || i > 19 || j > 4 || ROWS[j][i] !== 'X') return 0; const a = x / p - i - 0.5, b = y / p - j - 0.5; return min(abs(a - b), abs(a + b)) < 0.36 ? 1 : 0; };
// the buckle: the hinge plate of a big oyster, ground down, and a tongue of whalebone
const buckle = () => {
  const q = -0.8, y = line(q), o = 0.006, c = lie(q, y, o), dn = V.norm(V.sub(lie(q, y - 0.02, o), lie(q, y + 0.02, o))), X = [cos(q), 0, -sin(q)], up = V.mul(dn, -1), N = V.norm(V.cross(X, up)), at = (a, b, n) => V.add(V.add(V.mad(c, X, a), V.mul(up, b)), V.mul(N, n)), S = { ...NACRE(96), lay: LAY.ivory, scl: 5, c: [0.8, 0.77, 0.73], rough: 0.2 };
  return [coin(at, [[0.0505, 0.0], [0.049, 0.0105], [0.0385, 0.014], [0.029, 0.0045]], 12, S, { wide: 0.92, more: { fine: (x, y) => 0.0014 * sin(hypot(x - 0.02, y + 0.012) * 460) + 0.001 * n3(x * 60, y * 60, 2, 3), last(t, u, v, side, [x, y]) { const m = n3(x * 40, y * 40, 1, 7), w = sin(hypot(x - 0.02, y + 0.012) * 460); mixc(t, [0.56, 0.68, 0.72], smooth(0, 0.6, m) * 0.6); mixc(t, [0.82, 0.6, 0.64], smooth(0, 0.6, -m) * 0.5); mixc(t, [0.35, 0.28, 0.26], smooth(-0.5, -1, w) * 0.45); mixc(t, [0.05, 0.035, 0.04], smooth(0.9, 1, v) * 0.8); } } }),
    flat(at, [[0.004, -0.044, 0.034, 0.0125], [-0.005, -0.044, 0.034, 0.0125]], horn({ seed: 3, c: [0.2, 0.14, 0.12] }), { nu: 1, more: { fine: (x, y) => 0.004 * sqrt(max(0, 1 - (y / 0.0055) ** 2)) } })];
};

export default () => join(strips([...chatelaine(), ...buckle()], { tris2: 130, contact: false }), leather());

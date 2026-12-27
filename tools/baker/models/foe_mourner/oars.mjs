// Two sweeps from the parish boat, cut down to be walked on. Each has been rowed with for years before that: leather where the rowlock was, dents, a blade flaking white with the
// parish's two red bands, a copper tip gone green. Each has been broken at y 1.2 and fished with two battens and cord. That is where they will break again: raw pale wood, long
// splinters, the whipping half undone. The upper half goes with the leg (bone 25), the lower with the blade (26); both ends are closed, for both are seen when it snaps.
// Also what holds him up there: the peg on its iron strap, and three lashings that bite into the calf.
import { Group, PI, TAU, V, ball, bar, box, clamp, cut, drum, fbm, field, hash, lerp, limb, mirror, noise, rope, ridge, smooth, tint } from './_s.mjs';
import { join, make } from '../../mesh.mjs';
import { coarse } from '../../strips.mjs';
import { copper, hemp, iron, leather, over, rivets, stain, stitches, wood } from '../../matter.mjs';
import { RIGHT, hard, sheets } from './frame.mjs';
const { min, max, abs, sin, cos, hypot, floor, sqrt, atan2 } = Math;

const X = 0.205, CUT = 1.2, PEG = 1.86, bow = y => 0.028 * smooth(0.95, 0.05, y) ** 2, wide = y => lerp(0.0335, 0.099, smooth(1.02, 0.52, y)) * (1 - 0.1 * smooth(0.3, 0, y));
const thickAt = y => (y < 1 ? 0.034 : y < 1.9 ? lerp(0.034, 0.041, smooth(1, 1.9, y)) : lerp(0.041, 0.035, smooth(1.9, 2.6, y)));
// how high the wood tore, all round it: long spikes, no two alike
const tear = right => { const S = Array.from({ length: 9 }, (_, i) => ({ a: (i + 0.5 * hash(i, right, 3, 5)) * TAU / 9, h: 0.045 + 0.13 * hash(i, right, 4, 5) ** 1.4, w: 0.42 + 0.3 * hash(i, right, 6, 5) })); return (x, z) => { const a = atan2(x, z), r = hypot(x, z); let h = 0; for (const s of S) { let d = abs(((a - s.a + PI) % TAU + TAU) % TAU - PI); d *= clamp(r / 0.018, 0.25, 1); h = max(h, s.h * (1 - d / s.w)); } return CUT - 0.055 + h + 0.018 * noise(x * 120, 2, z * 120, right); }; };
const RAW = [0.87, 0.77, 0.58], OLD = [0.36, 0.335, 0.285];
export const timber = (right, low) => {
  const T = tear(right), W = wood({ kind: 'drift', worm: 0.35, checks: 0.55, green: 0.12, wear: 0.5, c: OLD, seed: 40 + right }), S = right * 17;
  // how white it still is: the paint has gone from the edges and along the grain
  const white = (x, y, z) => smooth(0.99, 0.95, y + 0.012 * noise(x * 60, 3, z * 60, S)) * smooth(-0.16, 0.02, fbm(x * 26, y * 5.5, z * 26, 3, S + 1) + 0.18 * noise(x * 110, y * 16, z * 110, S + 2) + 0.1 - 0.13 * smooth(0.11, 0.06, abs(y - 0.575)) - 0.55 * smooth(wide(y) - 0.016, wide(y), abs(x - X)) - 0.35 * smooth(0.36, 0.1, y));
  const raw = (x, y, z) => { const p = [x - X, z], d = T(p[0], p[1]); return max(smooth(0.03, 0.006, abs(y - d)), smooth(0.13, 0.075, abs(y - 1.205) + 0.045 * noise(x * 90, y * 7, z * 90, S + 5))); };
  return {
    ...W,
    fine(x, y, z, own) { const w = white(x, y, z), r = raw(x, y, z), g = noise(x * 190, y * 9, z * 190, S + 6); return W.fine(x, y, z, own) * (1 - 0.7 * w) + 0.0008 * w + 0.0014 * g * max(r, 0.35 * (1 - w)) - 0.0011 * w * smooth(0.55, 0.8, ridge(x * 30, y * 9, z * 30, 2, S + 7)); },
    look(t, x, y, z, own) {
      W.look(t, x, y, z, own);
      const w = white(x, y, z), r = raw(x, y, z), n = fbm(x * 14, y * 5, z * 14, 3, S + 8), g = noise(x * 190, y * 9, z * 190, S + 6);
      if (w > 0) {
        const red = max(smooth(0.004, -0.001, abs(y - 0.625 - 0.004 * noise(x * 30, 1, 1, S)) - 0.055), smooth(0.004, -0.001, abs(y - 0.5) - 0.015)), c = V.lerp(V.lerp([0.8, 0.79, 0.72], [0.56, 0.585, 0.52], clamp(0.35 + n)), V.lerp([0.5, 0.125, 0.1], [0.36, 0.14, 0.12], clamp(0.4 + n)), red);
        t.c = V.lerp(t.c, V.mul(c, 1 - 0.55 * smooth(0.55, 0.85, ridge(x * 30, y * 9, z * 30, 2, S + 7))), w);
        t.rough = lerp(t.rough, 0.55, w);
      }
      t.c = V.lerp(t.c, V.mul(RAW, 0.86 + 0.3 * g), r);
      t.rough = lerp(t.rough, 0.85, r);
      // it stands in weed and mud: green to the knee, slick below that
      const wet = smooth(0.95, 0.1, y + 0.2 * n) * (1 - r);
      t.c = V.lerp(t.c, tint(t.c, [0.58, 0.72, 0.5]), wet * (0.5 + 0.9 * clamp(n + 0.3)));
      t.rough = lerp(t.rough, 0.4, wet * 0.6);
      if (low && y < 0.5) { const k = smooth(0.1, 0.4, fbm(x * 40, y * 40, z * 40, 2, S + 9)) * smooth(0.5, 0.2, y); t.c = V.lerp(t.c, [0.13, 0.17, 0.075], k * 0.75); }
    },
  };
};
function shape(right) {
  const S = right * 7 + 3, T = tear(right), long = right ? 0.55 : 0.4;
  const whole = (x, y, z) => {
    const px = x - X, pz = z - bow(y), r = thickAt(y), a = atan2(px, pz);
    let d = hypot(px, pz) - r + (y > 2.585 ? 0.0105 : 0) - 0.0011 * noise(sin(a) * 5, y * 4, cos(a) * 5, S);
    d = max(d, y - 2.78, 0.3 - y);
    d = min(d, hypot(px / 1.0, (y - 2.795) * 1.35, pz) - 0.031);
    if (y < 1.05) {
      const w = wide(y), chip = 0.02 * smooth(0.25, 0.6, noise(px * 6, y * 11, S, 4)) * smooth(0.75, 0.3, y), e = max(abs(px) - w + chip, -y + 0.003 + 0.5 * chip), th = lerp(0.0062, 0.0125, clamp(1 - abs(px) / w)) + 0.004 * smooth(0.012, 0.004, abs(px)) * smooth(0.35, 0.6, y), b = max(e, abs(pz) - th), q = sqrt(max(e + 0.004, 0) ** 2 + max(abs(pz) - th + 0.004, 0) ** 2) - 0.004, B = b > -0.004 ? max(q, b * 0.9) : b, h = max(0.018 - abs(d - B), 0) / 0.018;
      d = min(d, max(B, y - 0.98)) - h * h * 0.0045;
      // split up from the tip
      d = max(d, -max(abs(px - (right ? -0.024 : 0.031) - 0.012 * sin(y * 8 + S)) - 0.0044 * smooth(long, 0.05, y), y - long));
    }
    return d;
  };
  return { whole, T };
}
export function oar(right) {
  const { whole, T } = shape(right), up = timber(right, 0), lo = timber(right, 1), H = (b, paint) => ({ paint, bone: b, k: 0.0006, stiff: true });
  const top = [field([X, 1.97, 0, 0.92], (x, y, z) => max(whole(x, y, z), (T(x - X, z) - y) * 0.45), H(25, up))], low = [field([X, 0.66, 0.012, 0.74], (x, y, z) => max(whole(x, y, z), (y - T(x - X, z) + 0.0015) * 0.45), H(26, lo))];
  // splinters that have sprung out of the break
  for (let i = 0; i < 9; i++) {
    const h = k => hash(i, k, right + 2, 31), a = i * 2.4 + h(1), s = i % 2 ? 1 : -1, L = 0.075 + 0.085 * h(2), base = [X + sin(a) * 0.026, CUT - s * (0.045 + 0.05 * h(3)), cos(a) * 0.026], dir = V.norm([sin(a) * (0.14 + 0.3 * h(4)), s, cos(a) * (0.14 + 0.3 * h(4))]);
    (s > 0 ? low : top).push(limb(base, V.mad(base, dir, L), [[0, 0.0075, 0.0055], [0.45, 0.0058, 0.0042], [1, 0.0012, 0.001]], { side: [cos(a), 0, -sin(a)], ...H(s > 0 ? 26 : 25, up) }));
  }
  // the leather the rowlock ran on, nailed up its back seam
  const HIDE = stitches(leather({ kind: 'belt', wear: 0.9, wrinkle: 0.4, cracks: 0.7, salt: 0.6, c: [0.31, 0.2, 0.13], seed: 43 + right }), { on: { line: [[X, 1.5, -0.045], [X, 1.68, -0.045]], out: [0, 0, -1] }, rows: [-0.005, 0.005], every: 0.011, thread: [0.55, 0.47, 0.33] });
  top.push(drum([X, 1.585, 0], 0.0437, 0.078, 0.003, { ...H(25, HIDE), bump: (x, y, z) => 0.0018 * noise(x * 40, y * 30, z * 40, 8) - 0.0035 * smooth(0.02, 0.0, abs(y - 1.6)), amp: 0.006 }));
  // copper on the foot, in two leaves with clenched nails
  const tip = field([X, 0.045, 0.025, 0.13], (x, y, z) => { const px = x - X, pz = z - bow(y), w = wide(y) + 0.0028; return max(max(abs(px) - w, abs(pz) - lerp(0.0095, 0.0155, clamp(1 - abs(px) / w)), -y), y - 0.074 - 0.011 * sin(px * 40 + right * 2) - (right ? 0.03 * smooth(0.02, 0.09, px) * -1 : 0)); }, { ...H(26, rivets(stain(copper({ green: 0.95, brown: 0.8, wear: 0.5, dents: 0.8, seed: 44 + right }), { kind: 'green', from: 0.07, long: 0.06, amount: 0.5 }), { on: { c: [X, 0.05, 0], to: [0, 0, 1], side: [1, 0, 0] }, r: 0.005, at: [[-0.06, 0.006], [-0.02, 0.008], [0.022, 0.006], [0.062, 0.008]] })) });
  low.push(tip);
  // barnacles stand where the paint has gone
  const SHELL = { c: [0.7, 0.68, 0.61], rough: 0.85, lay: 21, scl: 9, look(t) { t.c = V.mul(t.c, 0.75 + 0.4 * noise(t.p[0] * 120, t.p[1] * 120, t.p[2] * 120, 4) - 0.3 * clamp(-t.edge)); } };
  for (let i = 0; i < 11; i++) { const h = k => hash(i, k, right + 7, 33), y = 0.13 + 0.4 * h(1) ** 1.5, u = (h(2) - 0.5) * 1.7, s = i % 3 ? 1 : -1, x = X + u * wide(y) * 0.95, z = bow(y) + s * lerp(0.0062, 0.0125, 1 - abs(u) * 0.95), r = 0.007 + 0.007 * h(3), n = V.norm([u * 0.3, 0.1, s]); low.push(limb([x, y, z - s * 0.003], V.mad([x, y, z - s * 0.003], n, r * 0.9), [[0, r], [0.6, r * 0.72], [1, r * 0.45]], H(26, SHELL)), cut(ball(V.mad([x, y, z], n, r * 1.05), r * 0.42, { k: 0.0006, bone: 26, paint: { c: [0.12, 0.1, 0.09], rough: 0.9, lay: 21, scl: 9 } }))); }
  return [make(new Group(top, { k: 0.0006 }), { h: 0.0042, tris: 340, tris2: 72, hue: 0, melt: 0, name: 'oar above' }), make(new Group(low, { k: 0.0006 }), { h: 0.0042, tris: 490, tris2: 106, hue: 0, melt: 0, name: 'oar below' })];
}

// ───── battens, whipping, peg and lashings
const STRAW = (seed, o = {}) => hemp({ r: 0.0076, strands: 3, fray: 0.6, tar: 0.12, wet: 0.2, salt: 0.4, seed, c: [0.67, 0.58, 0.42], ...o }), TARRED = seed => hemp({ r: 0.0084, strands: 3, fray: 0.4, tar: 0.22, wet: 0.35, salt: 0.12, seed, c: [0.47, 0.39, 0.28] });
// Cord wound round something solid, as one body without a hole in it: only so can it be thinned for the distance. inside(x, z): metres outside what it is wound about
const bandage = (c, R, inside, turns, pitch, r, o, more) => {
  const H = (turns * pitch) / 2;
  let A = 0, D = 0, Y = 0, I = 0;
  const near = (x, y, z) => {
    A = atan2(x - c[0], z - c[2]); D = inside(x, z) - r * 0.7;
    const q = (y - c[1] + H) / pitch - A / TAU; let m = 9;
    for (let i = floor(q) - 1; i <= floor(q) + 1; i++) { if (i < 0 || i >= turns) continue; const e = y - c[1] + H - (i + 0.5 + A / TAU) * pitch - 0.0016 * sin(A * 2 + i * 5), d = hypot(D, e) - r; if (d < m) { m = d; Y = e; I = i; } }
    return m;
  };
  const f = field([...c, hypot(R, H + 0.012) + 0.012], (x, y, z) => { const m = min(near(x, y, z), max(D + r * 0.7, abs(y - c[1]) - H + r * 0.6)); return more ? min(m, more(x, y - c[1], z, D + r * 0.7)) : m; }, o);
  f.own = (x, y, z) => { const d = near(x, y, z); return [atan2(D, Y), (A + I * TAU) * R, d + r]; };
  return f;
};
const oval = (rx, rz) => (x, z) => (hypot((x - X) / rx, z / rz) - 1) * (rx + rz) * 0.5;
function fished(right) {
  const OAK = over(wood({ kind: 'pine', worm: 0, checks: 0.5, wear: 0.3, c: [0.62, 0.53, 0.39], seed: 46 + right }), { look(t, x, y, z) { t.c = V.lerp(t.c, [0.33, 0.29, 0.22], 0.6 * smooth(0.0, 0.5, fbm(x * 20, y * 6, z * 20, 3, 3))); } }), H = (b, paint, k = 0.0006) => ({ paint, bone: b, k, stiff: true }), top = [], low = [];
  for (const s of [1, -1]) { const c = [X + 0.004 * s, CUT + 0.05 + 0.02 * s, s * 0.0435], lean = 0.035 * s * (right ? -1 : 1); top.push(box(c, [0.0165, 0.232, 0.0078], 0.004, { F: [[cos(lean), sin(lean), 0], [-sin(lean), cos(lean), 0], [0, 0, 1]], ...H(25, OAK), bump: (x, y, z) => 0.0022 * noise(x * 90, y * 9, z * 90, 5) - 0.006 * smooth(0.19, 0.235, abs(y - c[1])) * (0.5 + noise(x * 200, 1, z, 6)), amp: 0.007 })); }
  top.push(bandage([X, 1.365, 0], 0.062, oval(0.0385, 0.0525), 6, 0.0172, 0.0078, H(25, STRAW(47 + right))), bandage([X, 1.468, 0], 0.062, oval(0.0385, 0.0525), 2, 0.0165, 0.0076, H(25, STRAW(49 + right))));
  // the last turn has let go: it hangs down in a loop and ends in a brush of yarn
  const e = [X + 0.03, 1.316, 0.052];
  top.push(rope([e, V.add(e, [0.024, -0.024, 0.012]), V.add(e, [0.034, -0.085, 0.004]), V.add(e, [0.02, -0.15, 0.0]), V.add(e, [0.028, -0.215, 0.006])], t => (t > 0.97 ? 0.0056 : 0.0076), { n: 12, ...H(25, STRAW(47 + right)) }));
  low.push(bandage([X, 1.066, 0], 0.06, oval(0.0375, 0.0505), 4, 0.017, 0.0078, H(26, STRAW(51 + right))));
  return [coarse(make(new Group(top, { k: 0.0008 }), { h: 0.0038, tris: 280, tris2: 160, hue: 0, melt: 0, name: 'fish' }), 0.034, 76, { sticks: true }), make(new Group(low, { k: 0.0008 }), { h: 0.0038, tris: 80, tris2: 26, hue: 0, melt: 0, name: 'whipping' })];
}
function peg(right) {
  const STEP = wood({ kind: 'oak', worm: 0.3, checks: 0.7, wear: 0.9, axis: 'z', c: [0.33, 0.25, 0.17], seed: 53 + right }), I = iron({ rust: 0.7, wear: 0.5, pits: 0.6, seed: 54 + right }), H = (paint, k = 0.0008) => ({ paint, bone: 25, k, stiff: true }), S = [];
  S.push(box([0.133, PEG - 0.021, 0.036], [0.073, 0.0195, 0.112], 0.005, { ...H(STEP), bump: (x, y, z) => -0.004 * smooth(0.1, 0.6, noise(x * 14, y * 40, z * 14, 6)) - 0.004 * smooth(0.05, 0.0, abs(x - 0.113)) * smooth(PEG - 0.01, PEG, y), amp: 0.008 }));
  for (const y of [1.832, 1.672]) S.push(drum([X, y, 0], 0.0462, 0.0175, 0.002, H(I)), ball([X, y, 0.0475], 0.0085, H(I)), ball([X, y, -0.0475], 0.0085, H(I)));
  S.push(rope([[X - 0.036, 1.665, 0.012], [0.135, 1.72, 0.05], [0.09, 1.812, 0.088]], [0.0095, 0.0085, 0.0095], { ...H(I), n: 6 }), rope([[X - 0.036, 1.665, -0.012], [0.135, 1.72, -0.025], [0.09, 1.812, -0.042]], [0.0095, 0.0085, 0.0095], { ...H(I), n: 6 }));
  return make(new Group(S, { k: 0.0008 }), { h: 0.0042, tris: 180, tris2: 44, hue: 0, melt: 0, name: 'peg' });
}
// round leg and oar together: how far outside the two circles and the straight cloth between them
const pair = (ax, az, r1, r2) => { const L = hypot(X - ax, az), u = [(X - ax) / L, -az / L], k = (r1 - r2) / L, a = sqrt(1 - k * k); return (x, z) => { const px = x - ax, pz = z - az, along = px * u[0] + pz * u[1], off = abs(px * u[1] - pz * u[0]), q = -k * off + a * along; return q < 0 ? hypot(off, along) - r1 : q > a * L ? hypot(off, along - L) - r2 : off * a + along * k - r1; }; };
function lashings(right) {
  const S = [];
  [2.075, 2.215, 2.35].forEach((y0, b) => {
    const turns = b === 1 ? 4 : 3, seed = b * 3 + right, r = 0.0084, HH = turns * 0.0084, lean = 0.12 * (b - 1);
    // drawn together between leg and oar by two turns across the others, and an end left over
    const across = (x, y, z, d) => { const e = x - 0.1665 - lean * y; return min(sqrt(max(abs(y) - HH - 0.002, 0) ** 2 + min(abs(e - r), abs(e + r)) ** 2 + (d - r * 1.75) ** 2) - r * 0.95, max(abs(e) - r * 1.2, d - r * 1.7, abs(y) - HH)); };
    S.push(bandage([0.16, y0, -0.01], 0.085, pair(0.1125, y0 > 2.3 ? -0.012 : -0.03, [0.0385, 0.0475, 0.0465][b], 0.0405), turns, 0.0168, r, hard(TARRED(56 + seed), 25), across));
    S.push(rope([[0.17, y0 - 0.02, 0.046], [0.182, y0 - 0.055, 0.058], [0.176, y0 - 0.1 - 0.03 * hash(b, right, 1, 2), 0.052]], [0.008, 0.0075, 0.005], { n: 6, ...hard(TARRED(63 + seed), 25) }));
  });
  return coarse(make(new Group(S, { k: 0.0008 }), { h: 0.004, tris: 310, tris2: 110, hue: 0, melt: 0, name: 'lashings' }), 0.034, 72, { sticks: true });
}
function weed(right) {
  const L = [];
  for (let i = 0; i < 5; i++) {
    const h = k => hash(i, k, right + 4, 37), y = 0.22 + 0.42 * h(1), s = i % 2 ? 1 : -1, x = X + (h(2) - 0.5) * 1.5 * wide(y), z0 = bow(y) + s * 0.012, long = 0.14 + 0.16 * h(3), w = 0.007 + 0.007 * h(4), c = V.lerp([0.2, 0.23, 0.09], [0.32, 0.25, 0.09], h(5));
    L.push({ nu: 1, nv: 4, turn: s < 0, under: 1, sparse: [[0, 1], [0, 4]], seed: i, paint: { c, rough: 0.35, soft: 0.3, lay: 13, scl: 9 }, bones: () => [[26, 1]], flat: (u, v) => [(u - 0.5) * 2 * w, v * long], at: (u, v) => [x + (u - 0.5) * 2 * w * (1 - 0.6 * v * v) + 0.012 * sin(v * 6 + i), y - v * long, z0 + s * (0.004 + 0.012 * sin(v * 5 + h(6) * 6) ** 2)], last(t, u, v) { t.c = V.mul(t.c, (0.7 + 0.5 * v) * (1 - 0.3 * smooth(0.12, 0, abs(u - 0.5)))); } });
  }
  return sheets(L, { contact: false });
}
export const fine = p => (abs(p[1] - 1.2) < 0.14 ? 1.35 : 1);
const side = r => [...oar(r), ...fished(r), peg(r), lashings(r), weed(r)];
// the right one is the mirror of its own measures
const turned = m => {
  const o = { ...m, pos: m.pos.slice(), nrm: m.nrm.slice(), bi: m.bi.slice(), idx: m.idx.slice(), idx2: (m.idx2 || m.idx).slice() };
  for (let i = 0; i < o.pos.length; i += 3) { o.pos[i] *= -1; o.nrm[i] *= -1; }
  for (let i = 0; i < o.bi.length; i++) if (o.bi[i] in RIGHT) o.bi[i] = RIGHT[o.bi[i]];
  for (const k of ['idx', 'idx2']) for (let i = 0; i < o[k].length; i += 3) [o[k][i + 1], o[k][i + 2]] = [o[k][i + 2], o[k][i + 1]];
  const f = p => [-p[0], p[1], p[2]];
  o.ats = (m.ats || []).map(a => (p, N, t, px, v, k, mesh) => { a(f(p), f(N), t, px, v, k, mesh); t.p = f(t.p); t.n = f(t.n); });
  return o;
};
export default () => join(...side(0), ...side(1).map(turned));

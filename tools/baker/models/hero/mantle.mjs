// The mantle: kelp cut green on the reef and sewn blade by blade to a leather yoke with tarred cord, three tiers of it, laid like the feathers of a bird of
// prey. It is what the player looks at all day. Every blade is a strip of triangles that starts at the yoke, lies on what is below it, arches over the
// shoulder and hangs. The longest go down the back over the head of the cape and swing on bones of their own (26, 27, 28). On the lantern's shoulder a
// staghorn coral has taken root, and small things live in between.
import { Group, TAU, V, ball, box, clamp, cut, field, frame, hash, lerp, noise, rope, smooth } from '../../sdf.mjs';
import { join, make } from '../../mesh.mjs';
import { coral, kelp, leather, mussel, n3, over } from '../../matter.mjs';
import { BACK, FRONT, WIDE } from './frame.mjs';
import { area, skin, strips } from '../../strips.mjs';
const { min, max, abs, sin, cos, PI, atan2, hypot, floor, round } = Math;

export const fine = 1.15;

// ───── what it lies on: chest, neck, the tops of both pauldrons, and behind them the cape
// The trunk is as thick as frame.mjs allows and slopes from the neck ring to the shoulders
const SLOPE = [[1.4, 0.226], [1.45, 0.216], [1.48, 0.196], [1.51, 0.162], [1.535, 0.128], [1.555, 0.108], [1.6, 0.1]], slopeX = y => { let i = 1; while (i < SLOPE.length - 1 && SLOPE[i][0] < y) i++; const [a, b] = [SLOPE[i - 1], SLOPE[i]]; return lerp(a[1], b[1], clamp((y - a[0]) / (b[0] - a[0]))); };
const table = (L, y) => { let i = 1; while (i < L.length - 1 && L[i][0] > y) i++; const [p, q] = [L[i - 1], L[i]], t = clamp((y - p[0]) / (q[0] - p[0])); return [lerp(p[1], q[1], t), lerp(p[2], q[2], t)]; };
const HANGS = [[1.46, 0.13, 0.012], [1.4, 0.163, 0.038], [1.34, 0.18, 0.047], [1.27, 0.188, 0.05], [1.19, 0.194, 0.052], [1.1, 0.2, 0.052]], capeAt = (x, y) => { const [b, f] = table(HANGS, y); return -b - f * Math.exp(-(((x - 0.012) / 0.085) ** 2)) + 0.1 * max(0, abs(x - 0.03) - 0.24); };
const GROUND = new Group([
  field([0, 1.32, 0, 0.36], (x, y, z) => {
    const Y = clamp(y, 1.05, 1.58), a = (Y > 1.4 ? slopeX(Y) : WIDE(Y)) + 0.002, b = (z > 0 ? min(FRONT(Y), Y > 1.5 ? 0.15 : 1) : BACK(Y)) + 0.002, q = hypot(x / a, z / b), d = (q - 1) * min(a, b) * 0.8;
    return max(d, y - 1.58, 1.05 - y);
  }, { k: 0.01 }),
  ball([0.25, 1.44, -0.008], [0.122, 0.12, 0.122], { k: 0.04 }),
  ball([-0.25, 1.44, -0.008], [0.122, 0.12, 0.122], { k: 0.04 }),
  // the cape as the game hangs it (measured at rest, in the pose he is sculpted in): flat over the shoulder blades, one deep fold down the middle
  field([0.03, 1.27, -0.1, 0.42], (x, y, z) => max((capeAt(x, y) - z) * 0.8, y - 1.455, 1.0 - y, x - 0.3 - 0.35 * (1.4 - y), -0.19 - 0.25 * (1.45 - y) - x, z - 0.02), { k: 0.025 }),
]);
const E = 0.002, ground = (x, y, z) => GROUND.d(x, y, z), slope = p => V.norm([ground(p[0] + E, p[1], p[2]) - ground(p[0] - E, p[1], p[2]), ground(p[0], p[1] + E, p[2]) - ground(p[0], p[1] - E, p[2]), ground(p[0], p[1], p[2] + E) - ground(p[0], p[1], p[2] - E)]);
const onto = (p, off) => { for (let i = 0; i < 6; i++) p = V.mad(p, slope(p), off - ground(...p)); return p; };
// the way a strip takes that starts at p, sets out along `to` and is as stiff as it is: it lies where it can lie, arches where it cannot, and hangs in the end
function lay(p, to, long, { off = 0.006, heavy = 6, lift = 0, n = 26, sway = 0 } = {}) {
  p = onto(p, off);
  let N = slope(p), d = V.norm(V.mad(to, N, -V.dot(to, N)));
  const S0 = V.norm(V.cross(N, d)), out = [], ds = long / n;
  let S = S0;
  for (let i = 0; i <= n; i++) {
    S = V.norm(V.mad(S, d, -V.dot(S, d)));
    const M = V.norm(V.cross(d, S));
    out.push({ p, d, S, N: M });
    const u = i / n;
    d = V.norm(V.add(d, [S0[0] * sway * ds, -heavy * ds, S0[2] * sway * ds]));
    let q = V.mad(p, d, ds);
    const g = ground(...q), o = off + lift * u * u;
    if (g < o) q = V.mad(q, slope(q), o - g);
    d = V.norm(V.sub(q, p));
    p = q;
  }
  return out;
}
const along = (L, v) => {
  const x = clamp(v) * (L.length - 1), i = min(floor(x), L.length - 2), f = x - i, a = L[i], b = L[i + 1];
  return { p: V.lerp(a.p, b.p, f), S: V.norm(V.lerp(a.S, b.S, f)), N: V.norm(V.lerp(a.N, b.N, f)), d: V.norm(V.lerp(a.d, b.d, f)) };
};
// a row of roots: points for the left half from front to back, both halves laid out by length
const spline = (P, u) => { const m = P.length - 1, x = clamp(u) * m, k = min(floor(x), m - 1), t = x - k, q = j => P[clamp(j, 0, m)], [a, b, c, d] = [q(k - 1), q(k), q(k + 1), q(k + 2)]; return [0, 1, 2].map(i => 0.5 * (2 * b[i] + (c[i] - a[i]) * t + (2 * a[i] - 5 * b[i] + 4 * c[i] - d[i]) * t * t + (3 * b[i] - a[i] - 3 * c[i] + d[i]) * t * t * t)); };
const row = half => { const L = [...half, ...half.slice(0, -1).reverse().map(([x, y, z]) => [-x, y, z])], R = [0], T = []; for (let i = 0; i <= 200; i++) { T.push(spline(L, i / 200)); if (i) R.push(R[i - 1] + V.len(V.sub(T[i], T[i - 1]))); } return { long: R[200], at: s => { let i = 1; while (i < 200 && R[i] < s) i++; return V.lerp(T[i - 1], T[i], (s - R[i - 1]) / (R[i] - R[i - 1])); } }; };

// ───── kelp. Some of it young and bottle green, most olive and brown, a few blades dead
const KIND = {
  young: s => kelp({ c: [0.085, 0.145, 0.07], yellow: 0.18, holes: 0.12, mat: 0.03, wet: 0.95, rib: 1, seed: s, soft: 0.5, width: 0.066 }),
  olive: s => kelp({ c: [0.155, 0.15, 0.062], yellow: 0.3, holes: 0.2, mat: 0.08, wet: 0.88, rib: 1, seed: s, soft: 0.45, width: 0.066 }),
  brown: s => kelp({ c: [0.165, 0.108, 0.052], yellow: 0.35, holes: 0.28, mat: 0.12, wet: 0.82, rib: 1, seed: s, soft: 0.4, width: 0.066 }),
  dead: s => kelp({ c: [0.062, 0.055, 0.045], yellow: 0.15, holes: 0.4, mat: 0.22, wet: 0.65, rib: 0.9, seed: s, soft: 0.2, width: 0.066 }),
};
// young blades are smooth as wax, the others finely wrinkled like a hand kept too long in water, the dead ones cracked
const SKIN = { young: [18, 8], olive: [7, 24], brown: [7, 17], dead: [6, 15] };
const paints = {}, stuff = (k, s) => paints[k + s] || (paints[k + s] = KIND[k](s));

// ───── who moves a point: the chest, the collarbones on the shoulders, the arms where it hangs over their caps, and behind the three that swing
// No bone has more than half of a blade that hangs over an arm or down the breast: what is a bone's by more, tests/clearance.js takes for the hard body itself,
// and kelp gives way to the anchor on his shoulder and to an arm drawn across his chest
const bones = tail => p => {
  const [x, y, z] = p, s = x > 0 ? 0 : 4, a = abs(x), sh = smooth(0.12, 0.26, a) * (1 - 0.5 * smooth(1.4, 1.25, y)), arm = 0.49 * smooth(0.2, 0.37, a) * smooth(1.2, 1.36, y), t = tail * smooth(1.42, 1.2, y) * smooth(-0.02, -0.1, z), W = new Map();
  const add = (b, w) => w > 0 && W.set(b, (W.get(b) || 0) + w), chest = (1 - sh) * (1 - t), more = max(0, chest - 0.48) * smooth(0, 0.05, z), left = smooth(-0.12, 0.12, x);
  add(3, chest - more);
  add(6, more * left);
  add(10, more * (1 - left));
  add(6 + s, (sh - arm * sh) * (1 - t));
  add(7 + s, arm * sh * (1 - t));
  if (t > 0) { const l = smooth(0.02, 0.13, x), r = smooth(0.02, 0.13, -x); add(26, t * (1 - l - r)); add(27, t * l); add(28, t * r); }
  return [...W].filter(q => q[1] > 0.01).sort((a, b) => b[1] - a[1]).slice(0, 4);
};

// ───── one blade
let count = 0;
function blade(root, to, o) {
  const id = ++count, h = k => hash(id, k, 7, 3), { long, wide, nv = 6, roll = 0, off = 0.006, heavy = 6, kind = 'olive', tail = 0, under = 1, lift = 0.01, fold = false } = o;
  const path = lay(root, to, long, { off, heavy, lift, sway: (h(1) - 0.5) * 5 }), W = wide / 2, split = h(2) < (o.split === undefined ? 0.16 : o.split) ? 0.12 + 0.2 * h(3) : 0, nu = split || fold ? 4 : 2, blunt = 0.05 + 0.13 * h(4), curl = lerp(0.1, 0.28, h(5)) * (off < 0.015 && !fold ? 0.65 : 1), tw = (h(6) - 0.5) * 0.5, ph = h(7) * 2, ruff = lerp(0.07, 0.21, h(8)) * W, wave = 0.62 + h(9) * 0.5, tip = (h(10) - 0.35) * 0.35;
  // its outline: a narrow stem, widest a third of the way down, drawn to a tip that is blunt, sharp, or torn in two
  const half = v => W * smooth(-0.3, 0.32, v) * max((1 - max(0, (v - 0.32) / 0.68) ** 1.9) ** 0.8, blunt);
  const at = (u, v, q, j) => {
    const x = u * 2 - 1, e = abs(x), sd = x < 0 ? 0 : 1;
    // bites out of its edge, one here and there
    const bite = q === undefined || (q > 0 && q < nu) || j < 1 || h(20 + j * 2 + sd) > 0.2 ? 1 : 0.55 + 0.25 * h(40 + j);
    let X = x * half(v) * bite, V_ = v;
    if (split) { const t = smooth(0.62, 1, v); X = lerp(X, Math.sign(x) * (0.34 + 0.24 * (e - 0.5) * (1 - t)) * W * smooth(0, 0.3, e), t * 0.9); V_ = v - split * smooth(0.45, 0, e) * smooth(0.5, 1, v); }
    const c = along(path, V_ + (e > 0.6 && v > 0.9 ? -0.03 * h(60 + sd) : 0)), a = roll + tw * v, ca = cos(a), sa = sin(a), z = -curl * W * e * e * (0.4 + v) + ruff * e * e * smooth(0.05, 0.4, v) * sin((v * wave * nv * 0.5 + ph + (sd ? 0.5 : 0)) * PI) + 0.002 * (1 - e) - (fold ? 0.0022 * smooth(0.45, 0, e) * smooth(0.9, 0.5, v) : 0) + tip * long * smooth(0.6, 1, v) ** 2 * 0.3;
    return V.mad(V.mad(c.p, c.S, X * ca - z * sa), c.N, X * sa + z * ca);
  };
  const shade = 0.74 + 0.5 * h(11), dry = h(12);
  return {
    blade: true, nu, nv, at, seed: id % 40, paint: stuff(kind, 1 + (id % 5)), under, bones: bones(tail), soft: undefined,
    us: nu === 4 ? [0, 0.24, 0.5, 0.76, 1] : undefined, vs: Array.from({ length: nv + 1 }, (_, i) => (i === nv ? 1 : i === nv - 1 ? 0.93 : (i / (nv - 1)) * 0.93)), lay: SKIN[kind][0], scl: SKIN[kind][1],
    flat: (u, v) => [(u * 2 - 1) * max(half(v), 0.004) + id * 0.31, v * long + id * 0.17],
    fine: (x, y, u) => 0.00022 * sin(x * 2600 + 5 * noise(x * 60, y * 9, id, 3)) * smooth(0.02, 0.2, abs(u * 2 - 1)) + 0.0011 * noise(x * 75, y * 46, id, 4),
    last(t, u, v, side) {
      const e = abs(u * 2 - 1), deep = 1 - t.ao, g = n3(u * 9 + id, v * 14, id, 5);
      // a rim that has bleached and dried catches the light; the root lies in the dark of the tier above, slimed with tar from the cord
      const rim = smooth(0.84, 0.97, e + g * 0.06) * smooth(0.1, 0.4, v), end = smooth(0.8, 1, v + g * 0.08);
      const lum = (t.c[0] + t.c[1] + t.c[2]) / 3, dark = shade * lerp(1, 0.6, smooth(0.35, 0.8, deep)) * lerp(0.6, 1, smooth(0, 0.3, v)) * lerp(1, 0.16, smooth(0.06, 0.62, t.near));
      t.c = t.c.map((c, i) => lerp(c, lum * [1.12, 1.02, 0.62][i], 0.25) * 0.7 * dark);
      // the midrib, paler than the blade, and rubbed bright where it stands out
      t.c = V.lerp(t.c, kind === 'dead' ? [0.15, 0.12, 0.09] : kind === 'young' ? [0.24, 0.3, 0.12] : [0.36, 0.28, 0.13], 0.75 * smooth(0.075, 0.03, e) * smooth(0.95, 0.55, v) * (1 - 0.8 * t.near));
      t.c = V.lerp(t.c, kind === 'dead' ? [0.2, 0.17, 0.13] : kind === 'young' ? [0.33, 0.41, 0.19] : [0.46, 0.38, 0.19], rim * 0.62 * (1 - 0.7 * t.near));
      if (kind !== 'young') t.c = V.lerp(t.c, [0.2, 0.135, 0.08], end * 0.5 * dry);
      t.rough = clamp(t.rough + deep * 0.1 + t.near * 0.25 + (kind === 'young' ? 0.06 : -0.03), 0.19, 0.9);
      if (side) t.c = t.c.map((c, i) => c * [1.1, 1.25, 1.05][i]);
    },
  };
}

// ───── the tiers
const C = [[0.095, 1.51, 0.105], [0.122, 1.54, 0.055], [0.13, 1.548, -0.012], [0.105, 1.548, -0.075], [0.055, 1.546, -0.112], [0, 1.545, -0.122]],
  M = [[0.13, 1.45, 0.14], [0.19, 1.53, 0.07], [0.205, 1.55, -0.01], [0.175, 1.53, -0.085], [0.09, 1.5, -0.145], [0, 1.495, -0.156]],
  L = [[0.172, 1.375, 0.16], [0.272, 1.48, 0.1], [0.31, 1.535, -0.005], [0.264, 1.478, -0.112], [0.134, 1.42, -0.172], [0, 1.412, -0.182]];
function tier(half, n, o) {
  // closer together on the shoulders, where they spread like fingers
  const r = row(half), out = [], G = [0];
  for (let i = 0; i < 200; i++) { const [x, , z] = r.at((r.long * (i + 0.5)) / 200); G.push(G[i] + 1 + o.dense * smooth(0.55, 1, abs(x) / max(...half.map(q => q[0]))) * smooth(0.13, 0.03, abs(z))); }
  const share = f => { let i = 0; while (i < 199 && G[i + 1] < f * G[200]) i++; return (r.long * (i + (f * G[200] - G[i]) / (G[i + 1] - G[i]))) / 200; };
  for (let i = 0; i < n; i++) {
    const h = k => hash(i, k, o.seed, 11), s = share((i + 0.5 + (h(0) - 0.5) * 0.35) / n), p = onto(r.at(s), 0.004), N = slope(p), side = Math.sign(p[0]) || 1, a = atan2(p[0], p[2] + 0.012);
    // on the shoulders the hinder edge of each lies lower, so that from behind one looks on their faces and not under them
    // outward from the neck, and down; those behind lean to the spine a little less than the back does
    const far = V.norm([sin(a) * 1.0, 0, cos(a)]), to = V.norm(V.add(V.mad(far, [0, 1, 0], -0.75), [side * 0.12 * smooth(-0.05, -0.15, p[2]) + (h(1) - 0.5) * 0.2, 0, (h(2) - 0.5) * 0.2]));
    const kinds = o.kinds, kind = kinds[floor(h(3) * kinds.length)], back = smooth(0.02, -0.12, p[2]), front = smooth(0.06, 0.14, p[2]);
    out.push(blade(p, to, { long: o.long * (1 + (h(4) - 0.5) * 0.34) * (1 + 0.1 * back - 0.3 * front), wide: o.wide * (1 + (h(5) - 0.5) * 0.4), roll: side * (0.2 + 0.12 * h(6)) * lerp(-1, 1, smooth(-0.05, -0.12, p[2])), off: o.off + (i & 1) * 0.0035 + 0.003 * h(7), heavy: lerp(5, 9, h(8)), kind, fold: o.fold && back > 0.5, ...o.more }));
  }
  return out;
}
const MIX = ['olive', 'young', 'olive', 'brown', 'olive', 'young', 'brown', 'olive', 'dead'];
function tails() {
  const out = [], X = [-0.158, -0.112, -0.066, -0.018, 0.032, 0.08, 0.128, 0.168, -0.09, -0.04, 0.008, 0.058, 0.104], K = ['olive', 'brown', 'young', 'olive', 'olive', 'young', 'brown', 'dead', 'dead', 'olive', 'young', 'brown', 'olive'];
  X.forEach((x, i) => {
    const h = k => hash(i, k, 77, 11), low = i > 7, m = abs(x - 0.01) / 0.17;
    out.push(blade([x, 1.36 - 0.4 * x * x, -0.18], [x * 0.55 + (h(1) - 0.5) * 0.1, -1, -0.1], { long: (low ? 0.305 : 0.25) * (1 - 0.42 * m ** 1.6) * (0.92 + 0.18 * h(2)), wide: 0.062 * (0.85 + 0.35 * h(3)), roll: Math.sign(x || 1) * 0.16, off: low ? 0.006 : 0.014, heavy: 9, kind: K[i], tail: 0.95, nv: 8, under: 1, split: 0.4, lift: 0.004 }));
  });
  return out;
}

// where the back turns into the shoulder the rows part: two blades to a side lie across it
const across = () => [1, -1].flatMap(s => [[0.205, 1.495, -0.112, 0.55, -0.45, 0.2, 'brown'], [0.232, 1.505, -0.085, 0.8, -0.28, 0.185, 'olive']].map(([x, y, z, a, b, long, kind], i) => blade([s * x, y, z], [s * a, -0.75, b], { long, wide: 0.058, roll: s * (i ? -0.12 : 0.1), off: 0.0125 + 0.003 * i, heavy: 7, kind: s > 0 ? kind : i ? 'young' : 'olive', nv: 7 })));

// ───── the yoke they are sewn to: closes every gap below them
function yoke() {
  const r = row(C), nu = 20, nv = 3, rays = Array.from({ length: nu + 1 }, (_, i) => { const p = r.at(r.long * (i / nu)), a = atan2(p[0], p[2] + 0.012); return lay(V.mad(p, [sin(a), 0, cos(a)], -0.012), V.norm([sin(a), -0.7, cos(a)]), 0.235, { off: 0.003, heavy: 12, n: 14 }); });
  const PAINT = leather({ kind: 'rotten', c: [0.1, 0.085, 0.065], salt: 0.2, seed: 61 });
  return { nu, nv, sparse: [[0, 2, 4, 6, 8, 10, 12, 14, 16, 18, 20], [0, 3]], under: 0, seed: 3, paint: PAINT, soft: 0.05, bones: bones(0), flat: (u, v) => [u * r.long, v * 0.235], at: (u, v) => along(rays[round(u * nu)], v).p, last(t) { t.c = t.c.map(c => c * lerp(0.35, 1, t.ao)); } };
}

// ───── what lives in it. All of it sits on the blades as they lie, not on the body below them: on(p) finds the skin above a point of the ground
let on = null;
const settle = P => (on = skin(P));
const seat = (p, off = 0) => { const q = onto(p, 0.004), N = slope(q), far = V.mad(q, N, 0.1), h = on(far, V.mul(N, -1)); return h && h.t < 0.1 ? { p: V.mad(h.p, N, off), N, up: 0.1 - h.t } : { p: V.mad(q, N, off), N, up: 0 }; };
// an arm or a stalk that crawls over the blades: it rests on what stands highest and bridges the gaps between
function crawl(p, to, long, n = 18) {
  const L = lay(p, to, long, { off: 0.004, heavy: 2, n }), H = L.map(c => { const h = on(V.mad(c.p, c.N, 0.1), V.mul(c.N, -1)); return h && h.t < 0.11 ? 0.1 - h.t : 0; });
  return L.map((c, i) => ({ ...c, p: V.mad(c.p, c.N, max(...H.map((h, j) => h - 6 * (((j - i) * long) / n) ** 2))) }));
}
// little bladders of gas at the stems, which hold a living blade up: pears closed from strips
function float(p, to, r, id) {
  const s = seat(p, r * 0.75), nu = 5, nv = 4, prof = [0.13, 0.3, 0.98, 0.94, 0.1], at = [0, 0.3, 0.58, 0.84, 1], P = kelp({ c: [0.36, 0.33, 0.1], yellow: 0.4, holes: 0, mat: 0.05, rib: 0, wet: 1, seed: id, soft: 0.6 }), d = V.norm(V.mad(to, s.N, -V.dot(to, s.N) + 0.15)), S = V.norm(V.cross(s.N, d)), long = r * 4.4;
  return { nu, nv, far: 6, closed: true, seed: id, paint: P, lay: 18, scl: 9, soft: 0.6, bones: bones(0), vs: at, flat: (u, v) => [u * r * TAU, v * long],
    at: (u, v, q, j) => { const c = V.mad(s.p, d, (v - 0.5) * long), a = -u * TAU, R = r * (j === undefined ? 1 : prof[j]); return V.mad(V.mad(c, S, cos(a) * R), s.N, sin(a) * R - 0.4 * r * (1 - v)); },
    last(t, u, v) { t.c = V.lerp(t.c, [0.5, 0.45, 0.15], 0.5 * smooth(0.3, 0.6, v)).map(c => c * lerp(0.4, 1, t.ao) * lerp(1, 0.5, t.near)); t.rough = 0.16 + 0.2 * (1 - t.ao); } };
}
// a brittle star that has settled between the shoulder and the spine, five arms feeling their way over the blades
function star(p) {
  const out = [], bone = [0.68, 0.55, 0.42], dark = [0.3, 0.115, 0.07], c = seat(p, 0.004), N = c.N, X = V.norm(V.cross(N, [0, 1, 0])), Y = V.cross(X, N), P = { c: bone, rough: 0.7, lay: 35, scl: 14, soft: 0.15 };
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * TAU + 0.35, h = k => hash(i, k, 5, 21), to = V.add(V.mul(X, cos(a)), V.mul(Y, sin(a))), long = 0.1 + 0.03 * h(1), path = crawl(V.mad(p, to, 0.007), to, long), nu = 3, nv = 7, turn = h(2) > 0.5 ? 1 : -1, ph = h(3) * 6;
    const R = v => lerp(0.0052, 0.0009, v ** 0.75), w = v => 0.011 * sin(v * 6.2 + ph) * smooth(0, 0.35, v) + turn * 0.022 * smooth(0.55, 1, v) ** 2;
    out.push({ nu, nv, far: 6, closed: true, seed: 90 + i, paint: P, bones: bones(0), vs: [0, 0.1, 0.24, 0.4, 0.57, 0.73, 0.88, 1], flat: (u, v) => [u * 0.03, v * long], at: (u, v) => { const k = along(path, v), b = -u * TAU + PI / 2, r = R(v); return V.mad(V.mad(k.p, k.S, cos(b) * r * 1.25 + w(v)), k.N, r * (0.35 + sin(b) * 1.05)); },
      last(t, u, v) { const k = (v * 10) % 1, band = smooth(0.08, 0.2, k) * smooth(0.72, 0.58, k); t.c = V.lerp(dark, bone, 1 - band * 0.85).map(c => c * lerp(0.5, 1, t.ao) * (0.88 + 0.26 * abs(((v * 52) % 1) - 0.5))); t.rough = 0.6; } });
  }
  // the disc: five petals of dark on pale, thick in the middle
  out.push({ nu: 10, nv: 2, far: 6, closed: true, seed: 95, paint: P, bones: bones(0), vs: [0, 0.55, 1], flat: (u, v) => [u * 0.06, v * 0.014], at: (u, v) => { const b = u * TAU, five = cos(5 * (b + 0.35)), r = 0.0148 * (v < 0.01 ? 0.02 : v < 0.9 ? 0.72 : 1 + 0.09 * five); return V.mad(V.mad(V.mad(c.p, X, cos(b) * r), Y, -sin(b) * r), N, 0.0062 - 0.0085 * v ** 2.2); },
    last(t, u, v) { const five = 0.5 + 0.5 * cos(5 * (u * TAU + 0.35)), k = smooth(0.35, 0.6, five * (1.2 - v) + 0.25 * smooth(0.85, 1, v)); t.c = V.lerp(dark, bone, k).map(c => c * lerp(0.55, 1, t.ao)); t.rough = 0.6; } });
  return out;
}
// a mussel: two valves that meet in a sharp edge, straight along the belly, high at the back, drawn to a beak where it holds on
function shell(p, a, k, i, stand = 0.42) {
  const s = seat(p, 0.002), X = V.norm(V.cross([0, 1, 0], s.N)), U = V.cross(s.N, X), flat = V.add(V.mul(U, cos(a)), V.mul(X, sin(a))), to = V.norm(V.mad(V.mul(flat, 1 - stand * 0.5), s.N, stand)), W = V.norm(V.cross(to, V.add(s.N, V.mul(X, 0.5 * sin(i * 2.4))))), T = V.cross(W, to), long = 0.044 * k;
  const PAINT = mussel({ seed: i + 1, worn: 0.45, beak: [0, 0, 0], c: [0.1, 0.115, 0.17] }), vs = [0, 0.22, 0.62, 0.9, 1], front = [0.0008, 0.0052, 0.0078, 0.0062, 0.002], back = [0.0012, 0.0075, 0.0138, 0.0105, 0.003], deep = [0.0008, 0.0062, 0.0086, 0.005, 0.0004];
  return [1, -1].map(side => ({
    nu: 3, nv: 4, far: 2, us: [0, 0.36, 0.72, 1], vs, turn: side < 0, seed: 100 + i * 2 + (side > 0 ? 1 : 0), paint: PAINT, bones: bones(0), flat: (u, v) => [lerp(-0.006, 0.012, u) * k, v * long],
    at: (u, v, q, j) => { const e = u === 0 || u === 1, b = j === undefined ? 2 : j; return V.mad(V.mad(V.mad(s.p, to, v * long - 0.004), W, lerp(-front[b], back[b], u) * k), T, side * (e ? 0 : (q === 1 ? 1 : 0.8) * deep[b] * k)); },
    // blue-black, violet toward the beak and worn white at it, wet: a dark shell among dark leaves is seen by its gloss
    last(t, u, v) { const rim = smooth(0.06, 0, min(u, 1 - u)), ring_ = 0.5 + 0.5 * sin(v * 34 + 3 * u); t.c = V.lerp(V.lerp(V.lerp(t.c, [0.2, 0.235, 0.36], 0.55), [0.42, 0.36, 0.5], 0.7 * smooth(0.5, 0.1, v) + 0.12 * ring_), [0.5, 0.47, 0.4], rim * 0.6).map(c => c * lerp(0.6, 1, t.ao)); t.rough = 0.2 + 0.14 * ring_; },
  }));
}
// goose barnacles: a rubbery stalk and at its end a flat white shell of five plates with dark seams, from which they fish. They hang in bunches
function goose(p, to, long, i) {
  const s = seat(p, 0), h = k => hash(i, k, 13, 41), path = crawl(p, V.mad(to, s.N, 0.2), long).map((c, n, L) => ({ ...c, p: V.mad(V.mad(c.p, c.N, 0.004 + 0.008 * sin((n / L.length) * PI * 0.8)), c.S, 0.012 * (h(1) - 0.5) * (n / L.length) ** 2) })), nu = 4, vs = [0, 0.28, 0.5, 0.58, 0.8, 1], R = 0.0036, tilt = (h(2) - 0.5) * 0.9 + 0.5;
  // half as wide as deep; the foot of the shell is as narrow as the stalk, its end drawn to one corner like an axe
  const wide = [1, 0.8, 0.85, 1.9, 2.3, 0.35].map(q => q * R), deep = [1, 0.8, 0.8, 1.05, 0.95, 0.12].map(q => q * R), skew = [0, 0, 0, 0.1, 0.9, 2.1].map(q => q * R);
  return { nu, nv: 5, far: 6, vs, closed: true, seed: 140 + i, paint: { c: [0.8, 0.79, 0.74], rough: 0.45, lay: 27, scl: 12, soft: 0.12 }, bones: bones(0), flat: (u, v) => [u * 0.03, v * long],
    at: (u, v, q, j) => { const c = along(path, v), b = -u * TAU, J = j === undefined ? 3 : j, S = V.add(V.mul(c.S, cos(tilt)), V.mul(c.N, sin(tilt))), N = V.cross(c.d, S); return V.mad(V.mad(c.p, S, cos(b) * wide[J] + skew[J]), N, sin(b) * deep[J]); },
    last(t, u, v) {
      const plate = smooth(0.535, 0.56, v), side = ((u * 2) % 1) * 2 - 1, line = (d, w) => smooth(w, w * 0.35, abs(d)), g = n3(u * 30 + i, v * 50, i, 6);
      // the seams between its plates: one across its foot, one slanting to the edge, one along the back
      const seam = plate * max(0.9 * smooth(0.6, 0.565, v), 0.45 * line(v - 0.77 - 0.12 * side, 0.035), smooth(0.84, 0.98, abs(side)) * 0.8);
      t.c = V.lerp([0.3, 0.2, 0.15].map(c => c * (0.8 + 0.4 * abs(sin(v * 160 + g)))), [0.8 + g * 0.05, 0.8 + g * 0.05, 0.77], plate);
      t.c = V.lerp(t.c, [0.13, 0.075, 0.05], seam).map(c => c * lerp(0.4, 1, t.ao));
      t.rough = lerp(0.42, 0.36 + 0.3 * seam, plate);
    } };
}
// the upper hem: a roll of leather over the blades' stems, lashed down with tarred line, whose ends run under the first blades in front
function hem() {
  const r = row(C), n = 24, foot = [[0.142, 1.462, 0.128], [0.117, 1.492, 0.118]], P = [foot[0], foot[1], ...Array.from({ length: n + 1 }, (_, i) => r.at(r.long * (i / n))), ...foot.slice().reverse().map(([x, y, z]) => [-x, y, z])].map((p, i, L) => { const a = atan2(p[0], p[2] + 0.012), end = min(i, L.length - 1 - i); return onto(V.mad(p, [sin(a), 0, cos(a)], -0.012), end < 1 ? 0.002 : 0.008); });
  const L = P.map((p, i) => { const d = V.norm(V.sub(P[min(i + 1, P.length - 1)], P[max(i - 1, 0)])), N = slope(p); return { p, d, N, S: V.norm(V.cross(N, d)) }; }), R = [0]; for (let i = 1; i < P.length; i++) R.push(R[i - 1] + V.len(V.sub(P[i], P[i - 1])));
  const long = R[R.length - 1], nv = P.length - 1, HIDE = leather({ kind: 'belt', c: [0.115, 0.072, 0.05], wear: 0.5, salt: 0.35, seed: 62 }), step = 0.0225;
  // every lashing is three turns of line laid side by side
  const lash = (x, y) => { const k = ((((y + x * 0.2) / step) % 1) + 1) % 1 - 0.5; return { on: smooth(0.27, 0.23, abs(k)), turn: abs(sin(((k + 0.27) / 0.54) * PI * 3)), twist: sin((x * 1.4 + k * 0.012) * 1900) }; };
  return { nu: 3, nv, far: 32, turn: true, vs: R.map(q => q / long), under: 0, seed: 97, paint: HIDE, bones: bones(0), flat: (u, v) => [u * 0.036, v * long], at: (u, v) => { const c = along2(L, R, v * long), b = lerp(0.1, 1.12, u) * PI, k = smooth(0, 0.05, v) * smooth(1, 0.95, v); return V.mad(V.mad(c.p, c.S, cos(b) * 0.0098), c.N, sin(b) * 0.0098 * k - 0.001); },
    fine: (x, y) => { const l = lash(x, y); return l.on * (0.0006 + 0.0012 * l.turn + 0.00016 * l.twist) - 0.0012 * smooth(0.34, 0.27, abs(((((y + x * 0.2) / step) % 1) + 1) % 1 - 0.5)) * (1 - l.on); },
    last(t, u, v, side, F) { const l = lash(F[0], F[1]); t.c = V.lerp(t.c, V.mul([0.15, 0.115, 0.075], 0.55 + 0.6 * l.turn + 0.1 * l.twist), l.on * 0.92).map(c => c * lerp(0.3, 1, t.ao) * lerp(1, 0.45, t.near)); t.rough = lerp(t.rough, 0.5, l.on); } };
}
const along2 = (L, R, s) => { let i = 1; while (i < R.length - 1 && R[i] < s) i++; const f = clamp((s - R[i - 1]) / (R[i] - R[i - 1])), a = L[i - 1], b = L[i]; return { p: V.lerp(a.p, b.p, f), S: V.norm(V.lerp(a.S, b.S, f)), N: V.norm(V.lerp(a.N, b.N, f)), d: b.d }; };

// the staghorn: a crust that has run over the pauldron and the kelp, four stems out of it, up and back, each forking and forking again, two broken off short
export function colony() {
  // smaller cups than the library's; dull and overgrown at the foot, where it is oldest, and white at the tips, where it grows
  const pale = p => over({ ...p, scl: 34 }, { look(t) { const far = V.len(V.sub(t.p, [0.262, 1.55, -0.03])); t.c = V.lerp(V.lerp(t.c, [0.85, 0.81, 0.73], 0.35), [0.95, 0.94, 0.9], 0.75 * smooth(0.07, 0.17, far)).map((c, i) => c * lerp([0.7, 0.68, 0.58][i], 1, smooth(0.03, 0.085, far))); } }), PALE = seed => pale(coral({ c: [0.84, 0.78, 0.68], dead: 0.08, tip: 0.95, size: 0.0038, seed })), OLD = pale(coral({ c: [0.74, 0.65, 0.54], dead: 0.42, tip: 0, size: 0.0044, seed: 9 })), BREAK = { c: [0.86, 0.82, 0.73], rough: 0.9, lay: 0, scl: 9 };
  const S = [], root = [0.262, 1.553, -0.032], hold = { bone: 7 };
  let id = 0;
  // a stem, bent a little toward the light, with short twigs standing off it; at its end it forks, and forks again
  const grow = (p, d, r, long, depth) => {
    const n = ++id, h = k => hash(n, k, 31, 5), up = V.norm(V.add(d, [(h(1) - 0.5) * 0.4, 0.22, (h(2) - 0.5) * 0.4])), q = V.mad(p, d, long * 0.5), end = V.mad(q, up, long * 0.5), r2 = r * (depth ? 0.8 : 0.46);
    S.push(rope([p, q, end], [r, lerp(r, r2, 0.4), r2], { n: 4, k: 0.005, mk: 0.002, paint: PALE(1 + (n % 4)), ...hold }));
    const F = V.norm(V.cross(up, [0.31, 0.2, 1])), G = V.cross(up, F), off = (a, lean) => V.norm(V.add(V.mul(up, cos(lean)), V.add(V.mul(F, cos(a) * sin(lean)), V.mul(G, sin(a) * sin(lean)))));
    for (let i = 0; i < (h(3) > 0.3 ? 1 : 0) + (h(4) > 0.72 ? 1 : 0); i++) { const at = V.lerp(p, end, 0.42 + 0.4 * h(5 + i)), o = off(h(7 + i) * TAU, 1.0), l = 0.014 + 0.014 * h(9 + i); S.push(rope([at, V.mad(at, o, l * 0.6), V.add(V.mad(at, o, l), [0, 0.005, 0])], [r * 0.5, r * 0.42, r * 0.28], { n: 2, k: 0.004, mk: 0.002, paint: PALE(1 + (n % 4)), ...hold })); }
    if (!depth) return;
    const a = h(11) * TAU, many = h(12) > 0.66 && depth > 1 ? 3 : 2;
    for (let i = 0; i < many; i++) grow(V.mad(end, up, -r2 * 0.5), off(a + (i / many) * TAU + (h(13 + i) - 0.5) * 0.9, 0.42 + 0.34 * h(16 + i)), r2, long * (0.62 + 0.4 * h(19 + i)), depth - 1);
  };
  grow(root, V.norm([0.06, 1, -0.3]), 0.0135, 0.078, 2); // the tallest, up and back
  grow(V.add(root, [0.03, -0.01, -0.004]), V.norm([0.85, 0.8, -0.22]), 0.012, 0.056, 2); // out over the arm
  grow(V.add(root, [-0.008, -0.014, -0.038]), V.norm([-0.12, 0.75, -0.72]), 0.012, 0.054, 2); // back
  grow(V.add(root, [0.024, -0.004, 0.03]), V.norm([0.42, 0.95, 0.4]), 0.0105, 0.05, 1);
  // two that broke: thick stumps, pale where they snapped
  const broken = (p, d, r, long) => { d = V.norm(d); const e = V.mad(p, d, long), F = frame(V.add(d, [0.25, 0.1, -0.2])); S.push(new Group([rope([p, V.lerp(p, e, 0.5), V.mad(e, d, 0.01)], [r, r * 0.92, r * 0.86], { n: 3, mk: 0.002, paint: OLD, ...hold }), cut(box(V.mad(e, F[1], 0.02), [0.04, 0.02, 0.04], 0.001, { F, k: 0.0006, paint: BREAK, bone: 7 }))], { k: 0.007, mk: 0.002 })); };
  broken(V.add(root, [-0.03, -0.004, 0.018]), [-0.3, 0.95, 0.15], 0.0135, 0.042);
  broken(V.add(root, [0.02, -0.004, 0.036]), [0.35, 0.8, 0.45], 0.012, 0.036);
  // the crust
  const mid = [0.268, 1.55, -0.02];
  S.unshift(field([...mid, 0.115], (x, y, z) => {
    const dx = x - mid[0], dz = z - mid[2], a = atan2(dx, dz), R = 0.058 + 0.02 * sin(a * 3 + 1) + 0.012 * sin(a * 5 + 2.4) + 0.008 * sin(a * 9), r = hypot(dx, dz), t = 0.03 * (1 - (r / R) ** 2) + 0.0045 * noise(x * 60, y * 60, z * 60, 5) + 0.0025 * noise(x * 130, y * 130, z * 130, 6);
    return max(ground(x, y, z) - 0.014 - t, (r - R * 1.15) * 0.7) * 0.75;
  }, { k: 0.004, paint: OLD, ...hold }));
  return new Group(S);
}
export function pieces() {
  count = 0;
  const blades = [yoke(), ...tails(), ...across(), ...tier(L, 32, { seed: 1, dense: 0.9, long: 0.212, wide: 0.068, off: 0.008, kinds: MIX, more: { nv: 7 } }), ...tier(M, 28, { seed: 2, dense: 0.5, long: 0.2, wide: 0.06, off: 0.017, kinds: MIX, more: { nv: 7 } }), ...tier(C, 25, { seed: 3, dense: 0, long: 0.15, wide: 0.05, off: 0.025, kinds: MIX, fold: true, more: { nv: 6 } })];
  settle(blades);
  const pods = [[0.2, 1.5, 0.1], [-0.31, 1.49, 0.03], [-0.22, 1.49, 0.09], [-0.09, 1.44, -0.17], [0.05, 1.47, -0.165], [0.16, 1.45, -0.15], [0.09, 1.39, -0.18], [-0.27, 1.45, -0.1]].map((p, i) => float(p, [p[0], -0.6, p[2]], 0.0085 + 0.003 * hash(i, 1, 1, 1), i));
  // a bed of mussels where the neck runs out into the right shoulder, a few across from it, a pair in front: [where, which way they gape, size]
  const beds = [[-0.166, 1.522, -0.07, 2.4, 1.05], [-0.146, 1.52, -0.09, 1.7, 1], [-0.182, 1.516, -0.05, 3.1, 0.85], [-0.158, 1.51, -0.094, 0.9, 0.82], [-0.2, 1.47, 0.11, 0.3, 0.95], [-0.184, 1.462, 0.124, -0.6, 0.78]].flatMap(([x, y, z, a, k], i) => shell([x, y, z], a, k, i));
  const bunch = [[-0.098, 1.478, -0.15, 0.052], [-0.108, 1.474, -0.146, 0.044], [-0.088, 1.476, -0.153, 0.04], [-0.116, 1.479, -0.14, 0.036], [0.21, 1.452, 0.122, 0.052], [0.196, 1.446, 0.132, 0.036], [0.222, 1.455, 0.113, 0.041]].map(([x, y, z, long], i) => goose([x, y, z], [x + ((i * 2) % 5 - 2) * 0.09, -0.5, z], long, i));
  return [...blades, ...pods, ...star([-0.215, 1.49, -0.09]), ...beds, ...bunch, hem()];
}
function mantle() {
  const all = pieces(), m = strips(all, { tris2: 1449, solid: ground });
  console.log(`  mantle: ${all.filter(s => s.blade).length} blades, ${m.idx.length / 3} → ${m.idx2.length / 3} triangles, the far version keeps ${(100 * area(m, 'idx2') / area(m)).toFixed(1)}% of the area`);
  return m;
}
// The coral stands on the topmost lame, which goes with the collarbone. A third of the arm's turn is enough to say that it grows there; with all of it the
// raised arm would drive the stems into the helm
const perched = m => {
  for (let i = 0; i < m.lay.length; i++) {
    m.bi.set([6, 7, 0, 0], i * 4);
    m.bw.set([0.7, 0.3, 0, 0], i * 4);
  }
  return m;
};
export default () => join(mantle(), perched(make(colony(), { h: 0.003, tris: 1100, tris2: 150, hue: 0, name: 'coral', melt: 0.03 })));

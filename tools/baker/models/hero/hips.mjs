// Everything at his hips. Three turns of rope round a padded girdle, tied with a reef knot in front and to the left; under it a skirt of mail that hangs as mail
// hangs, four narrow tassets of steel lames strapped over it, and what a man takes with him who does not expect to come up again: a pouch, his oilskin
// in a roll, a hank of line, two keys, a stone with a hole in it, a sounding lead, a tag of bone with a name.
import { Group, TAU, V, ball, bar, box, clamp, curve, cut, drum, hash, lathe, lerp, limb, noise, only, plate, ring, rope, smooth } from '../../sdf.mjs';
import { join, make, thin } from '../../mesh.mjs';
import { skirt } from '../../drape.mjs';
import { hemp, ivory, lead, oilskin, over, stitches, stone } from '../../matter.mjs';
import { BACK, BLACK, BRONZE, FRONT, LIP, PADDED, PLATE, RINGS, ROPE, STRAP, WIDE, hard } from './frame.mjs';
import { coarse, strips } from '../../strips.mjs';
const { min, max, abs, sin, cos, sqrt, PI, atan2, hypot, floor, round } = Math;

// small things that are looked at closely get more of the picture
export const fine = p => (p[0] < -0.12 && p[2] > 0.06 && p[1] < 1.03 && hypot(p[0] + 0.193, p[2] - 0.116) < 0.075 ? 1.45 : 1.08);

// a point on the girdle: a radians from the front (+ to his left), y up, out metres off the body
const ROUND = 0.012; // the body is this much thinner than he may be: room for the rope
const waist = (a, y, out = 0) => {
  const X = WIDE(y) - ROUND, Z = (cos(a) > 0 ? FRONT(y) : BACK(y)) - ROUND, s = sin(a), c = cos(a), r = 1 / hypot(s / X, c / Z), n = V.norm([s * r / X ** 2, 0, c * r / Z ** 2]);
  return { p: [s * r + n[0] * out, y, c * r + n[2] * out], n, t: [n[2], 0, -n[0]] };
};
// Who moves the skirt: the hips above, both thighs below. In front it goes nearly all the way with a thigh, and from just under the belt, or he would kneel through it;
// at the sides and behind, where cloth hangs on when a leg goes forward, two thirds as on the old one. The red tab in front lies on it, and the
// game reckons (hem in herobody.js) that the hem below it takes .62 of a thigh: so it does there, or it would come through the tab whenever he bends his knees
const share = (x, y, z) => { const f = smooth(-0.02, 0.1, z), m = smooth(0.05, 0.13, abs(x)); return lerp(0.65, lerp(0.6, 0.88, m), f) * smooth(lerp(0.95, lerp(0.96, 0.985, m), f), lerp(0.71, lerp(0.735, 0.89, m), f), y); };
const go = (k, l) => [[1, 1 - k], [14, k * l], [18, k * (1 - l)]].filter(q => q[1] > 0.004);
export const pull = ([x, y, z]) => go(share(x, y, z), smooth(-0.07, 0.07, x));

// years of salt have taken the yellow out of it
const bleach = c => { const l = (c[0] + c[1] + c[2]) / 3; return V.lerp(c, [l * 1.13, l * 1.03, l * 0.86], 0.6); };

// ───── rope whose strands are cut in triangles: the lines of the grid run along the strands, one in each furrow and one on each back
// path: t (0..1) → { p, n (outward) }. from, to: the angles round it that are made, 0 is outward
function laid(path, long, r, o = {}) {
  const { turn = r * 7.6, from = -1.95, to = 1.95, nv = 3, seed = 1, bone = 1, deep = 0.2, paint = ROPE(seed, { r, lay: turn }) } = o, n = max(2, round((long * 3) / turn)), nu = n * 2, pitch = long / n, lay3 = pitch * 3, full = to - from > TAU - 0.01;
  const at = (u, v) => {
    const a = lerp(from, to, v), s = u * long - (a / TAU) * lay3, f = clamp(s / long), c = path(f), e = 1e-3, d = V.norm(V.sub(path(min(1, f + e)).p, path(max(0, f - e)).p)), b = V.norm(V.cross(d, c.n)), ph = u * n - floor(u * n), R = r * (1 - deep * (0.5 + 0.5 * cos(ph * TAU)));
    return V.mad(V.mad(c.p, c.n, cos(a) * R), b, sin(a) * R);
  };
  const base = paint;
  return { nu, nv, far: o.far, at, seed, closed: false, under: 0, paint: { ...base, fine: (x, y, z, own) => 0.5 * base.fine(x, y, z, own) }, own: (x, y) => [x / r, y, r], flat: (u, v) => { const a = lerp(from, to, v); return [a * r, u * long - (a / TAU) * lay3 + lay3 / 6]; }, bones: typeof bone === 'function' ? bone : () => [[bone, 1]], last: o.last || ((t) => { t.c = V.mul(bleach(t.c), lerp(0.5, 1.08, smooth(0.2, 0.75, t.ao)) * lerp(1, 0.35, smooth(0.1, 0.7, t.near))); }) };
}

const KNOT = 0.62; // where it is tied, radians from the front
function belt() {
  const R = 0.0118, out = [], girth = y => { let L = 0; for (let i = 0; i < 64; i++) L += V.len(V.sub(waist((i / 64) * TAU, y, R).p, waist(((i + 1) / 64) * TAU, y, R).p)); return L; };
  // each turn climbs a little, sags a little where nothing holds it, and two of them cross at the back
  [[1.013, 0.0, 1], [1.037, 0.4, 2], [1.0605, 0.9, 3]].forEach(([y0, k, seed], i) => {
    const y = a => y0 + 0.0035 * sin(a * 2 + k * 5) + 0.002 * sin(a * 5 + k * 9) - 0.004 * smooth(0.6, 0, abs(a - KNOT)) * (i - 1) * -1.6;
    out.push(laid(t => { const a = KNOT + t * TAU, h = y(a - KNOT), w = waist(a, h, R * (0.82 + 0.1 * sin(a * 3 + k * 7))); return { p: w.p, n: w.n }; }, girth(y0), R, { seed: 30 + seed, far: 96, from: i === 2 ? -1.2 : -1.7, to: i === 0 ? 1.2 : 1.7 }));
  });
  return out;
}
// the girdle of quilted linen under it, that the rope has bitten into
function girdle() {
  const P = PADDED(41, { on: { round: 0.17 }, size: 0.03, cloth: { c: [0.44, 0.37, 0.27], dirt: 0.7 } });
  return { nu: 24, nv: 3, sparse: [[0, 2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 22, 24], [0, 3]], turn: true, vs: [0, 0.2, 0.8, 1], seed: 4, paint: P, own: (x, y) => [x / 0.17, y, 0.17], bones: () => [[1, 1]], flat: (u, v) => [u * 1.12, v * 0.13], at: (u, v) => waist(u * TAU, lerp(0.97, 1.095, v), 0.004 * sin(v * PI) + (v === 0.2 || v === 0.8 ? 0.005 : 0) - (v === 0 || v === 1 ? 0.004 : 0)).p, last(t) { t.c = V.mul(t.c, lerp(0.3, 1, t.ao) * lerp(1, 0.3, smooth(0.05, 0.6, t.near))); } };
}

// ───── the tassets: lames hung one below the other, each under the one above, on two leathers that buckle to the belt
function tasset(a, top, lames, wide, seed, flat = 1) {
  const out = [], w0 = waist(a, 0.985), n = w0.n, tan = [n[2], 0, -n[0]], long = 0.077;
  const lean = 0.1, down = V.norm([n[0] * lean, -1, n[2] * lean]), face = V.norm(V.cross(tan, down)), sgn = V.dot(face, n) > 0 ? 1 : -1, N = V.mul(face, sgn);
  const org = waist(a, top, 0.0235 - 0.043 * (1 - flat)).p;
  for (let i = 0; i < lames; i++) {
    const h = k => hash(seed, i, k, 3), W = (wide / 2) * (1 + 0.07 * i) * (1 + 0.03 * (h(1) - 0.5)), last = i === lames - 1, H = long * (last ? 1.25 : 1), y0 = i * long * 0.74, tilt = (h(2) - 0.5) * 0.05, P = (i % 2 ? LIP : PLATE)(seed * 5 + i, { hammer: 0.1, dents: 0.35, rust: 0.34 });
    // across: turned in at both sides; down: from under the lame above to a rolled lip. The last is drawn to a point
    const us = [0, 0.02, 0.5, 0.98, 1], vs = [0, 0.3, 0.86, 0.93, 1];
    const at = (u, v, q, j) => {
      const x = (u * 2 - 1), e = abs(x), inn = u < 0.01 || u > 0.99 ? 1 : 0, drop = last ? 0.02 * (1 - e ** 1.6) * smooth(0.3, 1, v) : 0.004 * (1 - e * e) * v, bow = flat * (0.019 * (1 - e * e) + 0.004 * max(0, 1 - e * 5)), lip = v > 0.999 ? 0.0005 : v > 0.92 ? 0.0052 : v > 0.85 ? 0.0012 : 0;
      const X = x * W * (0.96 + 0.06 * v), Y = y0 + v * H + drop, Z = flat * 0.0055 * (lames - i) + bow + lip - inn * 0.006 + v * 0.006 - 0.004 * (1 - v);
      return V.add(org, V.add(V.add(V.mul(tan, X + tilt * Y), V.mul(down, Y)), V.mul(N, Z)));
    };
    const riv = [[-0.82, 0.24], [0.82, 0.24]];
    out.push({ nu: 4, nv: 4, us, vs, at, under: 0, seed: seed * 7 + i, paint: P, bones: pull2(a), flat: (u, v) => [(u * 2 - 1) * W, y0 + v * H],
      edge: (u, v) => { const e = abs(u * 2 - 1), dx = (1 - e) * W, dy = (1 - v) * H; return [max(smooth(0.004, 0, dx), smooth(0.007, 0.003, abs(dy - 0.005))) * 0.9, max(smooth(0.014, 0, dx), smooth(0.016, 0, dy), 0.55 * smooth(0.12, 0, e))]; },
      fine: (x, y, u, v) => { let q = 0.0012 * smooth(0.0035, 0.0012, abs(x)); for (const [a0, b0] of riv) { const d = hypot(x - a0 * W, (v - b0 - 0.36 * 0) * H - 0.012); q += 0.0022 * sqrt(max(0, 1 - (d / 0.0048) ** 2)); } return q; },
      last(t, u, v) {
        const x = (u * 2 - 1) * W, dy = (1 - v) * H;
        for (const [a0, b0] of riv) { const d = hypot(x - a0 * W, (v - b0) * H - 0.012); if (d < 0.0052) { t.c = V.lerp([0.62, 0.44, 0.24], [0.3, 0.24, 0.16], smooth(0.0036, 0.0052, d)); t.metal = 0.95; t.rough = 0.4; } else if (d < 0.012) t.c = V.mul(t.c, lerp(0.6, 1, smooth(0.005, 0.012, d))); }
        // darker under the lame above, a groove above the rolled lip
        t.c = V.mul(t.c, lerp(0.42, 1, smooth(0.02, 0.42, i ? v : v + 0.3)) * lerp(0.5, 1, smooth(0.001, 0.004, abs(dy - 0.0115))) * lerp(0.5, 1, t.ao) * lerp(1, 0.4, smooth(0.08, 0.6, t.near)));
        if (i && v < 0.3) t.rough = lerp(0.8, t.rough, smooth(0.1, 0.3, v));
      } });
  }
  for (const x of [-1, 1]) out.push(loop(a, x * wide * 0.25, 0.962, 0.0115, seed + x, 0.008));
  return out;
}
// a leather that something hangs by: out from behind the girdle's upper edge, over the three turns of rope and down to y; x metres to the side of angle a
function loop(a, x, y, wide, seed, out = 0) {
  const { n, t: tan } = waist(a, 0.985), S = STRAP(seed + 50, { c: [0.3, 0.145, 0.105] });
  const way = v => V.add(waist(a, lerp(1.079, y, v), 0.0275 + 0.002 * sin(v * PI) - 0.026 * smooth(0.2, 0, v) ** 1.5 + out * smooth(0.6, 1, v)).p, V.mul(tan, x));
  return { nu: 2, nv: 6, vs: [0, 0.09, 0.2, 0.42, 0.62, 0.82, 1], at: (u, v) => V.add(way(v), V.add(V.mul(tan, (u * 2 - 1) * wide), V.mul(n, 0.0022 * (1 - (u * 2 - 1) ** 2)))), under: 0, seed, paint: S, bones: () => [[1, 1]], flat: (u, v) => [(u * 2 - 1) * wide, v * 0.12],
    edge: u => [smooth(0.7, 1, abs(u * 2 - 1)) * 0.7, 0.4], fine: x => -0.0011 * smooth(0.0016, 0.0006, abs(abs(x) - wide * 0.72)), last(t, u, v) { t.c = V.mul(t.c, lerp(0.45, 1, t.ao)); if (abs(abs((u * 2 - 1) * wide) - wide * 0.72) < 0.0009 && (v * 24) % 1 < 0.6) t.c = [0.55, 0.48, 0.36]; } };
}
// stiff across, and going with the skirt it lies on
const pull2 = a => ([, y]) => { const w = waist(a, 0.9); return go(share(w.p[0], y, w.p[2]), smooth(-0.07, 0.07, w.p[0])); };
// [where, height of its upper edge, how many lames, how wide, seed, how much it bows: the one under the red tab lies flat]
const TASSETS = [[1.08, 0.982, 3, 0.1, 1], [1.82, 0.98, 3, 0.1, 2], [-0.46, 0.982, 3, 0.09, 4, 0.55], [-1.62, 0.98, 3, 0.104, 5]];

// ───── mail
// What is strapped over the skirt lies on it: folds are pressed flat there, and rise again beside it. So does the red tab in front, the first of the list: the game
// holds it 20 cm before the spine at the belt and 23 at the hem, and between its few points it sags; what stands closer than 3 cm to it comes through. [angle, half its width, how far out it may come at the belt, lean, down to]
const LYING = [[0, 0.125, -0.01, 0.1, 0], ...TASSETS.map(([a, , , wide, , flat = 1]) => [a, wide / 2, 0.021 - 0.043 * (1 - flat), 0.1, 0]), [PI - 0.36, 0.056, -0.001, 0.02, 0.935], [PI + 0.42, 0.076, -0.001, 0.02, 0.945], [2.36, 0.045, 0.012, 0.05, 0.79]];
function press(m) {
  for (let i = 0; i < m.lay.length; i++) {
    const p = [m.pos[i * 3], m.pos[i * 3 + 1], m.pos[i * 3 + 2]], q = [m.nrm[i * 3], m.nrm[i * 3 + 1], m.nrm[i * 3 + 2]];
    {
      // gathered under the belt: its upper edge is out of sight behind the rope, and the folds open from there
      const w = waist(atan2(p[0], p[2]), 0.985), r = hypot(p[0], p[2]), most = hypot(w.p[0], w.p[2]) + 0.001 + 1.5 * max(0, 0.99 - p[1]) - (V.dot(q, w.n) < 0 ? 0.004 : 0), k = min(1, most / r);
      if (k < 1) { p[0] *= k; p[2] *= k; m.pos.set(p, i * 3); m.nrm.set(V.norm(V.lerp(q, V.mul(w.n, V.dot(q, w.n) < 0 ? -1 : 1), clamp((1 - k) * 4) * 0.5)), i * 3); }
    }
    for (const [a, half, out, lean, foot] of LYING) {
      const w = waist(a, 0.985), d = V.sub(p, w.p), x = abs(V.dot(d, w.t)), h = V.dot(d, w.n), facing = V.dot(q, w.n);
      if (h < 0 || x > half + 0.05 || V.dot(p, w.n) < 0) continue;
      const most = out + lean * (0.985 - p[1]) + 1.3 * max(0, x - half) + 1.1 * max(0, foot - p[1]) - (facing < 0 ? 0.004 : 0), k = h - most;
      if (k <= 0) continue;
      const to = V.mad(p, w.n, -k), N = V.norm(V.lerp(q, V.mul(w.n, facing < 0 ? -1 : 1), clamp(k / 0.02) * 0.8));
      m.pos.set(to, i * 3);
      m.nrm.set(N, i * 3);
      p.splice(0, 3, ...to);
    }
  }
  // the far version once more, for it was made before
  m.idx2 = thin(m.pos, m.idx, 285, { stay: true }).idx;
  return m;
}
function mailSkirt() {
  const body = new Group([
    limb([0, 1.08, 0], [0, 0.86, 0], [[0, 0.165, 0.138], [0.5, 0.19, 0.158], [1, 0.17, 0.14]], { k: 0.02, bone: 1 }),
    ...[1, -1].map(s => limb([s * 0.098, 0.97, 0], [s * 0.122, 0.56, 0.01], [[0, 0.1], [0.4, 0.112, 0.118], [1, 0.1, 0.105]], { k: 0.02, bone: s > 0 ? 14 : 18 })),
  ]);
  const g = skirt({ body, at: [0, 1.0, 0], long: 0.285, full: 1.85, flare: 1.0, slope: 0.05, pipes: 13, uneven: 1, raw: true, cloth: 'wool', stuff: { bend: 0.008, thick: 0.0045, skew: 6 }, fine: 0.0125, levels: 2, seed: 8, gap: 0.004, torn: { long: 0.06, wide: 0.16, gap: 0.012, holes: 0, seed: 4 }, log: false });
  const M = RINGS(71, { rust: 0.22, broken: 0.08, wear: 0.7, grime: 0.8, c: [0.25, 0.26, 0.28] }), H = STRAP(72, { c: [0.2, 0.105, 0.078], wear: 0.55 }), T = {};
  return press(g.mesh({ tris: 1030, tris2: 0, hem: 0, stitch: false, wear: 0, damp: 0, slub: 0, dirt: false, salt: false, fray: false, bones: pull, thick: 0.004, lay: M.lay, scl: 5.5, soft: 0,
    look(t, k) {
      const [x, y, z] = k.p, rim = k.t > 0.12 ? min(k.hem, k.torn) : 9, paint = rim < 0.019 && !k.inside ? H : M, s = k.s, v = k.t;
      Object.assign(T, { p: k.p, n: t.n, ao: k.sky, edge: 0, form: clamp(t.form), px: k.px || 0.002, who: null, c: paint.c.slice(), rough: paint.rough, metal: paint.metal, h: 0 });
      paint.look(T, x, y, z, () => [s, v, 0]);
      t.c = V.mul(T.c, (k.inside ? 0.45 : 1) * lerp(0.4, 1.08, smooth(0.15, 0.8, k.sky)) * (1 - 0.5 * clamp(-t.form * 1.5)));
      t.rough = T.rough;
      t.metal = T.metal;
      t.lay = paint.lay;
      t.scl = paint === M ? 5.5 : paint.scl;
      t.soft = 0;
      if (paint === H) { if (abs(rim - 0.0142) < 0.0012 && (((k.along + k.s * 0.3) * 130) % 1 + 1) % 1 < 0.6) t.c = [0.52, 0.45, 0.33]; } else if (!k.inside) t.c = V.mul(t.c, lerp(0.45, 1, smooth(0.019, 0.024, rim)));
    } }));
}

// ───── the knot: a reef knot, two bights that hold each other, and the end that is left over, whipped with twine
const at3 = (c, X, Y, Z) => ([x, y, z]) => V.add(c, V.add(V.add(V.mul(X, x), V.mul(Y, y)), V.mul(Z, z)));
function knot() {
  const w = waist(KNOT, 1.037, 0.026), T = w.t, S = [], r = 0.0112, to = at3(w.p, T, [0, 1, 0], w.n), P = seed => ROPE(seed, { r, lay: r * 7 });
  const bight = (s, up, rise, top) => [[-0.07, 0.013, -0.014], [-0.044, 0.0112, -0.004], [-0.0225, 0.0108, -0.006], [0, 0.0195, up], [0.0195, 0.0265, rise], [0.0325, 0.011, top], [0.0325, -0.011, top], [0.0195, -0.0265, rise], [0, -0.0195, up], [-0.0225, -0.0108, -0.006], [-0.044, -0.0112, -0.004], [-0.07, -0.013, -0.014]].map(([x, y, z]) => to([x * s, y, z]));
  S.push(rope(bight(1, 0.0085, 0.013, 0.015), r, { n: 34, k: 0.0004, paint: P(35), bone: 1 }));
  S.push(rope([...bight(-1, -0.013, 0.003, 0.015).slice(0, -3), to([0.0225, -0.0108, -0.006]), to([0.046, -0.018, 0.0]), to([0.05, -0.034, 0.012])], r, { n: 34, k: 0.0004, paint: P(36), bone: 1 }));
  // the other end, cut short and whipped
  S.push(rope([to([0.044, 0.0112, -0.004]), to([0.058, 0.017, 0.006]), to([0.07, 0.034, 0.008])], r * 0.98, { n: 6, k: 0.0006, paint: P(37), bone: 1 }), bar(to([0.0665, 0.0275, 0.0078]), to([0.0725, 0.0385, 0.0084]), r * 1.12, r * 1.1, { k: 0.0004, paint: TWINE, bone: 1 }));
  return S;
}
const TWINE = hemp({ r: 0.0125, strands: 1, lay: 0.003, tar: 0.75, salt: 0.3, fray: 0.2, seed: 56, c: [0.36, 0.27, 0.17] });
const TAIL = [[0.1295, 1.014, 0.142], [0.1275, 0.992, 0.162], [0.1215, 0.96, 0.18], [0.1225, 0.9, 0.184], [0.1215, 0.85, 0.186], [0.1235, 0.803, 0.187]];
function tail() {
  const P = curve(TAIL, 24), n = V.norm([0.55, 0, 0.84]);
  return laid(t => { const x = clamp(t) * 24, i = min(floor(x), 23); return { p: V.lerp(P[i], P[i + 1], x - i), n }; }, 0.225, 0.0113, { from: -PI, to: PI, nv: 5, seed: 38, bone: 24 });
}
function tailEnd() {
  const e = TAIL[5], S = [bar([e[0], e[1] + 0.017, e[2]], [e[0], e[1] - 0.006, e[2]], 0.0127, 0.013, { k: 0.0004, paint: TWINE, bone: 24 })], Y = hemp({ r: 0.004, strands: 2, fray: 1, salt: 0.5, seed: 57, c: [0.66, 0.57, 0.42] });
  for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU + 0.4, h = hash(i, 3, 5, 7), o = [sin(a), 0, cos(a)]; S.push(bar(V.add(V.mad(e, o, 0.0062), [0, -0.004, 0]), V.add(V.mad(e, o, 0.0075 + 0.006 * h), [0, -0.016 - 0.012 * h, 0]), 0.0052, 0.0022, { k: 0.002, paint: Y, bone: 24 })); }
  return S;
}

// ───── a hank of line at his left, behind: five turns of an oval, frapped at the neck, hung on the belt
function hank() {
  const a = 2.36, w = waist(a, 0.9, 0.034), r = 0.0062, out = [], P = ROPE(44, { r, c: [0.62, 0.53, 0.38], tar: 0.12 });
  for (let i = 0; i < 5; i++) {
    const h = k => hash(i, k, 9, 9), W = 0.03 + 0.021 * h(1), H = 0.098 + 0.022 * h(2), c = V.add(w.p, V.add(V.mul(w.n, (i - 2) * 0.0075 + 0.006 * h(3)), V.mul(w.t, (h(4) - 0.5) * 0.016))), tilt = (h(5) - 0.5) * 0.22;
    const path = t => { const q = t * TAU, neck = 1 - 0.52 * smooth(0.35, 0.95, cos(q)), x = sin(q) * W * neck * 1.25, y = cos(q) * H - 0.012 * h(6), o = V.norm(V.add(V.mul(w.t, sin(q) * 0.8), V.add([0, cos(q) * 0.6, 0], V.mul(w.n, 1)))); return { p: V.add(c, V.add(V.mul(w.t, x * cos(tilt) - y * sin(tilt)), [0, y * cos(tilt) + x * sin(tilt), 0])), n: o }; };
    out.push(cord(path, 0.48, r, { nu: 14, nv: 2, sparse: [[0, 2, 5, 7, 9, 12, 14], [0, 1, 2]], paint: P, seed: 45 + i, bone: ([, y]) => [[1, 1 - 0.3 * smooth(0.95, 0.8, y)], [14, 0.3 * smooth(0.95, 0.8, y)]] }));
  }
  // the frapping turns
  for (let i = 0; i < 4; i++) { const y = 0.955 + i * 0.0118; out.push(cord(t => { const q = t * TAU, o = V.add(V.mul(w.t, sin(q)), V.mul(w.n, cos(q))); return { p: V.add([w.p[0], y + 0.004 * sin(q + i), w.p[2]], V.add(V.mul(w.t, sin(q) * 0.0265), V.mul(w.n, cos(q) * 0.0255))), n: o }; }, 0.15, r, { nu: 9, nv: 2, far: 6, from: -1.3, to: 1.3, paint: P, seed: 52 + i })); }
  return out;
}
// plain round line without cut strands, for what is thin
function cord(path, long, r, { nu = 12, nv = 3, from = -1.7, to = 1.7, paint, seed = 1, bone = 1, sparse, far }) {
  return { nu, nv, sparse, far, seed, under: 0, paint, own: (x, y) => [x / r, y, r], flat: (u, v) => [lerp(from, to, v) * r, u * long], bones: typeof bone === 'function' ? bone : () => [[bone, 1]],
    at: (u, v) => { const c = path(u), e = 1e-3, d = V.norm(V.sub(path(u + e).p, path(u - e).p)), n = V.norm(V.mad(c.n, d, -V.dot(c.n, d))), b = V.cross(d, n), a = lerp(from, to, v); return V.mad(V.mad(c.p, n, cos(a) * r), b, sin(a) * r); },
    last(t) { t.c = V.mul(t.c, lerp(0.45, 1.1, smooth(0.2, 0.8, t.ao)) * lerp(1, 0.3, smooth(0.1, 0.7, t.near))); } };
}

// ───── behind: the pouch, and the oilskin in its straps
function behind() {
  const S = [], OX = STRAP(81, { c: [0.33, 0.125, 0.09], wear: 0.7, salt: 0.4 }), DARKER = STRAP(82, { c: [0.235, 0.115, 0.08], wear: 0.6 });
  {
    const w = waist(PI - 0.36, 0.985, 0.024), F = [w.t.map(v => -v), [0, 1, 0], w.n].map((v, i) => (i ? v : V.mul(v, 1))), o = { F, bone: 1, k: 0.0006 }, to = at3(w.p, ...F), half = [0.054, 0.046, 0.023];
    const bagged = (x, y, z) => 0.0028 * noise(x * 26, y * 22, z * 26, 7) + 0.0012 * noise(x * 70, y * 60, z * 70, 8);
    S.push(box(w.p, half, 0.013, { ...o, stiff: true, paint: { ...stitches(OX, { rows: [] , every: 0.0065, thread: [0.6, 0.52, 0.38] }), bump: bagged, amp: 0.005 } }));
    // the flap comes over the top and hangs down in front with a round lip
    const L = [], n = 9; for (let i = 0; i <= n; i++) { const a = (i / n) * PI; L.push([-cos(a) * 0.0575, -0.034 - sin(a) * 0.024]); }
    const outline = [[-0.0575, 0.0], ...L, [0.0575, 0.0]].map(([x, y]) => [x, y + 0.04]);
    S.push(plate(to([0, 0.0085, 0.0255]), outline, 0.0021, { ...o, k: 0.0004, stiff: true, bow: (x, y) => 0.0035 * (1 - (x / 0.058) ** 2) - 0.004 * smooth(0.03, 0.042, y), paint: stitches(OX, { on: { outline }, every: 0.0062, rows: [0.005], thread: [0.66, 0.57, 0.4] }) }));
    S.push(box(to([0, 0.0465, 0.002]), [0.0572, 0.0026, 0.0245], 0.002, { ...o, stiff: true, paint: OX }));
    // its strap and buckle
    S.push(box(to([0, 0.012, 0.0312]), [0.0095, 0.036, 0.0017], 0.0012, { ...o, stiff: true, paint: stitches(DARKER, { on: undefined, rows: [0.0066, -0.0066], every: 0.006, thread: [0.6, 0.52, 0.38] }) }), box(to([0, 0.048, 0.006]), [0.0095, 0.0018, 0.0255], 0.0012, { ...o, stiff: true, paint: DARKER }));
    const bk = to([0, -0.0125, 0.0345]);
    S.push(...[[0, 0.0088, 0.0135, 0.0021], [0, -0.0088, 0.0135, 0.0021], [0.0125, 0, 0.0021, 0.0108], [-0.0125, 0, 0.0021, 0.0108]].map(([x, y, a, b]) => box(V.add(bk, V.add(V.mul(F[0], x), [0, y, 0])), [a, b, 0.0021], 0.0009, { ...o, stiff: true, paint: BRONZE(83) })), bar(V.add(bk, [0, 0.0085, 0]), V.add(V.mad(bk, F[2], 0.0022), [0, -0.0098, 0]), 0.0015, 0.0013, { bone: 1, k: 0.0004, stiff: true, paint: BRONZE(84) }));
    S.push(box(to([0, -0.032, 0.0275]), [0.0092, 0.013, 0.0016], 0.0011, { ...o, stiff: true, paint: DARKER }));
  }
  {
    const w = waist(PI + 0.42, 0.982, 0.036), ax = w.t, a = V.mad(w.p, ax, -0.077), b = V.mad(w.p, ax, 0.073), SK = oilskin({ c: [0.4, 0.29, 0.115], cracks: 0.6, wear: 0.5, salt: 0.4, seed: 86 });
    // rolled up: at both ends one sees the turns
    const ROLL = over(SK, { fine: (x, y, z, own) => { const q = own(), g = (q[0] / TAU + q[2] / 0.0048) % 1; return q[1] < 0.004 || q[1] > 0.146 ? -0.0016 * smooth(0.3, 0.05, abs(g - 0.5)) : 0; }, look(t, x, y, z, own) { const q = own(), g = (q[0] / TAU + q[2] / 0.0048) % 1; if ((q[1] < 0.003 || q[1] > 0.147) && abs(g - 0.5) < 0.16) t.c = V.mul(t.c, 0.35); } });
    S.push(limb(a, b, [[0, 0.03, 0.031], [0.13, 0.0325, 0.034], [0.24, 0.0295], [0.5, 0.034, 0.0345], [0.76, 0.0295], [0.88, 0.033, 0.034], [1, 0.0305, 0.031]], { k: 0.0006, side: [0, 1, 0], bone: 1, stiff: true, paint: { ...ROLL, bump: (x, y, z) => 0.002 * noise(x * 40, y * 16, z * 40, 9), amp: 0.004 } }));
    S.push(only(box(w.p, [0.077, 0.06, 0.06], 0.001, { F: [ax, [0, 1, 0], w.n] })));
    const S2 = [];
    for (const t of [-0.036, 0.037]) {
      const c = V.mad(w.p, ax, t);
      S2.push(lathe(c, [[0.0318, -0.0075], [0.0318, 0.0075]], 0.0019, { to: ax, side: [0, 1, 0], k: 0.0006, bone: 1, stiff: true, paint: DARKER }));
      const o = V.norm(V.add(w.n, [0, 0.25, 0])), q = V.mad(c, o, 0.0345), up = V.norm(V.cross(ax, o));
      S2.push(...[[0.0075, 0, 0.0018, 0.0105], [-0.0075, 0, 0.0018, 0.0105]].map(([y, , p, l]) => box(V.mad(q, up, y), [l, p, 0.0018], 0.0008, { F: [ax, up, o], bone: 1, k: 0.0005, stiff: true, paint: BRONZE(87) })), ...[-0.0095, 0.0095].map(x => box(V.mad(q, ax, x), [0.0018, 0.0085, 0.0018], 0.0008, { F: [ax, up, o], bone: 1, k: 0.0005, stiff: true, paint: BRONZE(88) })));
    }
    return [S.slice(0, -2), new Group([S[S.length - 2], S[S.length - 1]], { k: 0.0006 }), S2];
  }
}

// ───── the iron ring the chain is made fast to
function iron() {
  const c = [-0.205, 1.03, -0.075], n = V.norm([-0.92, 0, -0.4]), t = [n[2], 0, -n[0]], base = V.mad(c, n, -0.022), I = hard(BLACK(91, { rust: 0.5 }), 1);
  return [ring(c, 0.0172, 0.0039, { ...I, to: t }), box(base, [0.0125, 0.017, 0.0022], 0.0016, { ...I, F: [t, [0, 1, 0], n] }), ring(V.mad(c, n, -0.0172), 0.0072, 0.003, { ...I, to: [0, 1, 0] }), ...[-1, 1].map(s => ball(V.add(V.mad(base, n, 0.0022), [0, s * 0.0115, 0]), 0.0034, hard(BRONZE(92), 1)))];
}

// ───── what he keeps: hung in a row on one thong at his right, in front. They swing together (22)
function keepsakes() {
  const o = [-0.178, 1.02, 0.105], n = V.norm([-0.8, 0, 0.6]), t = [n[2], 0, -n[0]], S = [], to = (x, y, z) => V.add(o, V.add(V.add(V.mul(t, x), [0, y, 0]), V.mul(n, 0.016 + z - y * 0.05))), F = turn => { const a = turn, X = V.add(V.mul(t, cos(a)), V.mul(n, sin(a))), Z = V.add(V.mul(t, -sin(a)), V.mul(n, cos(a))); return [X, [0, 1, 0], Z]; }, H = p => hard(p, 22);
  const CORD = hemp({ r: 0.0019, strands: 2, tar: 0.5, seed: 93, c: [0.42, 0.33, 0.21] }), KEY = BLACK(94, { rust: 0.55, wear: 0.8, c: [0.33, 0.31, 0.29] }), KEY2 = BRONZE(95, { green: 0.55 });
  const hang = (x, y, z = 0) => S.push(rope([to(x * 0.45, 0.006, -0.004), to(x * 0.85, y * 0.45, z * 0.6 + 0.002), to(x, y, z)], 0.0019, { n: 5, k: 0.0004, paint: CORD, bone: 22 }));
  S.push(ring(to(0, 0.004, -0.004), 0.0135, 0.0026, { ...H(BLACK(96)), to: V.norm(V.add(n, [0, 0.35, 0])) }));
  const key = (x, y, z, k, turn, P, wards) => {
    const f = F(turn), c = to(x, y, z), q = (a, b, e = 0) => V.add(c, V.add(V.add(V.mul(f[0], a * k), [0, b * k, 0]), V.mul(f[2], e * k)));
    S.push(ring(q(0, -0.011), 0.0098 * k, 0.0026 * k, { ...H(P), to: f[2] }), bar(q(0, -0.0215), q(0, -0.066), 0.0029 * k, 0.0027 * k, H(P)), drum(q(0, -0.0235), 0.0046 * k, 0.0018 * k, 0.0006, H(P)), drum(q(0, -0.028), 0.0039 * k, 0.0012 * k, 0.0005, H(P)));
    S.push(box(q(0.0075, -0.0565), [0.0066 * k, 0.0072 * k, 0.0014 * k], 0.0005, { ...H(P), F: f }));
    for (const [a, b] of wards) S.push(cut(box(q(a, b), [0.0016 * k, 0.0014 * k, 0.004], 0.0002, { F: f, k: 0.0003, paint: P })));
    S.push(ball(q(0, -0.0675), 0.0033 * k, H(P)));
  };
  hang(-0.045, -0.026); key(-0.045, -0.024, 0, 1.12, 0.35, KEY, [[0.011, -0.0565], [0.0075, -0.0497], [0.0125, -0.0625]]);
  hang(-0.024, -0.062, 0.006); key(-0.024, -0.06, 0.006, 0.92, -0.5, KEY2, [[0.0115, -0.054], [0.0115, -0.059]]);
  // a stone the sea has bored: lucky, they say
  hang(0.0, -0.09, 0.002);
  { const c = to(0.0005, -0.115, 0.003), f = F(0.1); S.push(ball(c, [0.0195, 0.0225, 0.0085], { ...H({ ...stone({ c: [0.6, 0.57, 0.5], moss: 0.12, cracks: 0.2, seed: 97 }), bump: (x, y, z) => 0.0022 * noise(x * 75, y * 75, z * 75, 11), amp: 0.004 }), F: f }), cut(bar(V.add(V.mad(c, f[2], -0.02), [0, 0.0085, 0]), V.add(V.mad(c, f[2], 0.02), [0.001, 0.0075, 0]), 0.0052, 0.006, { k: 0.002 }))); }
  // the lead he sounded with
  hang(0.026, -0.052, 0.004);
  { const a = to(0.026, -0.05, 0.004), b = to(0.0265, -0.112, 0.004); S.push(limb(a, b, [[0, 0.0048], [0.12, 0.0075], [0.55, 0.0112], [0.93, 0.0135], [1, 0.0125]], { ...H(lead({ seed: 98, bloom: 0.55, c: [0.5, 0.5, 0.52] })) }), ring(V.add(a, [0, 0.004, 0]), 0.0042, 0.0015, { ...H(BLACK(99)), to: t })); }
  // a tag of bone; whose name it is he no longer knows
  hang(0.047, -0.03, -0.001);
  { const c = to(0.048, -0.058, -0.001), f = F(-0.4), outline = [[-0.0105, 0.0185], [-0.0065, 0.0245], [0.006, 0.025], [0.0112, 0.019], [0.0118, -0.021], [0.007, -0.0245], [-0.0072, -0.0238], [-0.0115, -0.0195]], P = ivory({ seed: 100, age: 0.7, cracks: 0.5 }), line = (x, y) => { let d = 9; for (const [k, y0] of [[0, 0.008], [1, -0.0005], [2, -0.009]]) { const u = x + 0.0085, i = floor(u / 0.0038), f0 = u / 0.0038 - i, h = hash(i, k, 13, 2); if (i < 0 || i > (k === 1 ? 3 : 4)) continue; const yy = (y - y0) / 0.0031; if (abs(yy) > 1) continue; d = min(d, abs(f0 - 0.3) * 0.0038, h > 0.35 ? abs((f0 - 0.3) * 0.0038 - (yy * (h - 0.6)) * 0.0045) : 9, h < 0.6 && f0 > 0.3 && f0 < 0.85 ? abs(yy - (h - 0.3) * 1.6) * 0.0031 : 9); } return d; };
    S.push(plate(c, outline, 0.0019, { ...H({ ...P, fine: (x, y, z, own) => { const q = own(); return (P.fine ? P.fine(x, y, z, own) : 0) - 0.0006 * smooth(0.0007, 0.0002, line(q[0], q[1])); }, look(t, x, y, z, own) { P.look(t, x, y, z, own); const q = own(); t.c = V.lerp(t.c, [0.13, 0.09, 0.06], 0.85 * smooth(0.0008, 0.0003, line(q[0], q[1]))); } }), F: f, round: 0.0012 }), cut(bar(V.add(V.mad(c, f[2], -0.01), [0, 0.0185, 0]), V.add(V.mad(c, f[2], 0.01), [0, 0.0185, 0]), 0.0026, 0.0026, { k: 0.0004 }))); }
  return S;
}

const solid = (x, y, z) => { const w = waist(atan2(x, z), clamp(y, 0.75, 1.1)); return hypot(x, z) - hypot(w.p[0], w.p[2]) + 0.004; };
export const straps = () => [girdle(), ...belt(), tail(), ...hank(), ...TASSETS.flatMap(q => tasset(...q)), ...[-0.034, 0.034].map((x, i) => loop(PI - 0.36, x, 1.022, 0.0088, 60 + i, 0.004)), ...[-0.036, 0.037].map((x, i) => loop(PI + 0.42, x, 1.012, 0.0074, 63 + i))];
export const parts = () => {
  const G = L => new Group(L, { k: 0.0006 }), o = { hue: 0, melt: 0 };
  return {
    belt: strips(straps(), { solid }),
    skirt: mailSkirt(),
    knot: coarse(make(G([...knot(), ...tailEnd()]), { ...o, h: 0.0024, tris: 530, tris2: 0, name: 'knot' }), 0.018, 56),
    pouch: coarse(make(G([...behind(), ...iron()]), { ...o, h: 0.0026, tris: 760, tris2: 0, name: 'pouch and roll' }), 0.025, 200),
    keepsakes: coarse(make(G(keepsakes()), { ...o, h: 0.0014, tris: 730, tris2: 0, name: 'keepsakes' }), 0.006, 96),
  };
};
export default () => join(...Object.values(parts()));

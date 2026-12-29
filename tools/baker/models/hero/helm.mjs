// The Fathomer's helm, sculpted from nothing: the severity of a great sallet, the workmanship of a copper diving helmet. A raised skull under a bronze
// scallop comb, a brow band, a visor on two pivots with wing nuts, cut to a slit and hung with lames, a brass keel down its middle; behind, where the player
// looks all day, a barred window in a brass frame; an exhaust valve at the right ear, the stub of his air hose at the left; a leather bellows for a neck.
// Everything follows one egg (H): plates are written as how far they stand off it, so that they lie on each other like tiles.
import { V, clamp, lerp, smooth, ball, box, bar, drum, ring, lathe, plate, cut, only, Group } from '../../sdf.mjs';
import { make } from '../../mesh.mjs';
import { over, stain, rivets, stitches, n3 } from '../../matter.mjs';
import { PLATE, LIP, BLACK, GOLD, BRONZE, STRAP, HIDE, hard } from './frame.mjs';
const { sin, cos, hypot, sqrt, abs, max, min, PI } = Math;

// the helm is the Fathomer's face: in cut scenes it fills the screen, so it is drawn finer than the rest
export const fine = 1.4;

// ───── the egg. Its middle, and half its width, height and depth. Below its middle the walls are drawn in to the jaw and the nape, and flare again at the rim:
// a sallet's tail, as far as the cape behind him leaves room for one
const C = [0, 1.76, 0.006], RX = 0.092, RY = 0.108, RZ = 0.112;
const through = L => y => {
  if (y <= L[0][0]) return L[0][1];
  for (let i = 1; i < L.length; i++) if (y <= L[i][0]) return lerp(L[i - 1][1], L[i][1], smooth(L[i - 1][0], L[i][0], y));
  return L[L.length - 1][1];
};
const wide = through([[1.607, 0.096], [1.636, 0.0855], [1.705, 0.0895], [1.76, RX]]), back = through([[1.607, 0.1172], [1.629, 0.1085], [1.7, 0.1085], [1.76, RZ]]);
const girth = y => sqrt(max(1 - ((y - C[1]) / RY) ** 2, 1e-4));
const H = (a, y) => (y > C[1] ? girth(y) / hypot(sin(a) / RX, cos(a) / RZ) : 1 / hypot(sin(a) / wide(y), cos(a) / (cos(a) < 0 ? back(y) : RZ)));
// the visor is drawn forward into a prow, and in again towards the chin
const prow = a => 0.016 * max(cos(a), 0) ** 4;
const FACE = (a, y) => H(a, y) + prow(a) * lerp(0.45, 1, smooth(1.6, 1.71, y)) - 0.02 * smooth(1.712, 1.6, y) * max(cos(a), 0) ** 2;
// a band round the egg: line is [[metres off it, height], …]
const hoop = (line, thick, o) => {
  const s = lathe([0, 0, C[2]], line, thick, { reach: 0.15, warp: H, ...o }), ys = line.map(l => l[1]), ym = (min(...ys) + max(...ys)) / 2, hh = (max(...ys) - min(...ys)) / 2 + thick + 0.009;
  // a band is no ball: told how far above or below it a point lies, the baker need not ask it everywhere
  s.far = (x, y, z) => max(abs(y - ym) - hh, hypot(x, z - C[2]) - 0.15, 0);
  return s;
};
// where the egg's wall is, at a height and so far round from the front
const wall = (a, y, off = 0) => { const r = H(a, y) + off; return [sin(a) * r, y, C[2] + cos(a) * r]; };
// a flat fin in the plane of the keel: outline [[z, y], …]
const fin = (outline, thick, o) => {
  const c = [0, 1, 2].map(i => (i ? (min(...outline.map(p => p[i - 1])) + max(...outline.map(p => p[i - 1]))) / 2 : 0)), q = [c[0], c[2], c[1]];
  return plate(q, outline.map(p => [p[0] - q[2], p[1] - q[1]]), thick, { to: [0, 1, 0], side: [0, 0, 1], round: 0.0012, reach: 0.02, ...o });
};

// ───── matter
const SKULL = stain(PLATE(11, { polish: 0.82, hammer: 0.12, dents: 0.3 }), { kind: 'green', from: [[-0.03, 1.621, -0.1], [0.004, 1.621, -0.107], [0.031, 1.621, -0.099], [0.094, 1.733, -0.008], [-0.094, 1.733, -0.008], [-0.091, 1.644, -0.034], [0.091, 1.647, -0.034]], long: 0.05, wide: 0.009, amount: 0.75 });
const BAND = rivets(LIP(12, { polish: 0.8 }), { on: { round: 0.1 }, every: 0.0262, rows: [1.809], r: 0.0041, high: 0.0019, of: GOLD(1, { polish: 0.8 }) });
const VISOR = rivets(PLATE(14, { polish: 0.66, dents: 0.34, rust: 0.24 }), { on: { round: 0.12 }, every: 0.0251, rows: [1.7225], r: 0.0027, high: 0.0013, of: GOLD(1) });
const COMB = BRONZE(13, { green: 0.45, wear: 0.9, polish: 0.6 }), KEEL = GOLD(17, { polish: 0.62, wear: 0.8 }), TRIM = GOLD(19);
const FRAME = rivets(GOLD(20, { green: 0.5 }), { on: { round: 0.1 }, at: [-1, 1].flatMap(s => [[s * 0.2768, 1.6265], [s * 0.2768, 1.6755], [s * 0.2962, 1.6265], [s * 0.2962, 1.6755]]), r: 0.0026, high: 0.0012, c: [0.3, 0.3, 0.32], rough: 0.5 });
// the comb's foot is riveted to both halves of the skull: a head every 18 mm, 7 mm either side of the seam
const FOOT = over(GOLD(18, { polish: 0.7, wear: 0.9, green: 0.25 }), (() => {
  const far = (x, y, z) => {
    const u = y > C[1] ? Math.atan2((y - C[1]) / RY, (z - C[2]) / RZ) * 0.11 : PI * 0.11 + (C[1] - y), k = Math.round((u - 0.004) / 0.018);
    return hypot(u - 0.004 - k * 0.018, abs(x) - 0.0072);
  };
  return {
    fine: (x, y, z) => { const d = far(x, y, z) / 0.0028; return d < 1 ? 0.0014 * sqrt(1 - d * d * 0.96) : 0; },
    look(t, x, y, z) {
      const d = far(x, y, z) / 0.0028;
      if (d < 1) { t.c = V.lerp(t.c, [0.86, 0.7, 0.42], 0.8 * smooth(1, 0.5, d)); t.rough = lerp(t.rough, 0.34, 0.7); t.metal = 1; } else if (d < 1.6) t.c = V.mul(t.c, lerp(0.55, 1, (d - 1) / 0.6));
    },
  };
})());
// the cap of the valve: six holes round a boss
const CAP = over(BRONZE(26, { green: 0.6 }), (() => {
  const far = (x, y, z) => { const a = Math.atan2(y - 1.668, z + 0.034), r = hypot(y - 1.668, z + 0.034), k = Math.round(a / (PI / 3)) * (PI / 3); return hypot(r * cos(a - k) - 0.0088, r * sin(a - k)); };
  return {
    fine: (x, y, z) => -0.0012 * smooth(0.0027, 0.0017, far(x, y, z)),
    look(t, x, y, z) { const m = smooth(0.0025, 0.0016, far(x, y, z)); t.c = V.lerp(t.c, [0.015, 0.016, 0.015], m); t.metal *= 1 - m; t.rough = lerp(t.rough, 0.9, m); },
  };
})());
const VOID = { c: [0.016, 0.017, 0.02], rough: 0.95, metal: 0, lay: 24 };
// what looks out: two lights where eyes would be, and the lamp of his own breath behind thick glass
const EYE = { c: [1, 0.71, 0.4], rough: 0.4, metal: 0, glow: 0.99, lay: 18,
  // an ember: brightest in its middle, dying towards its rim
  look(t, x, y) { t.c = V.mul([1, 0.71, 0.4], lerp(1, 0.5, smooth(0.35, 1, hypot((abs(x) - 0.03) / 0.0125, (y - 1.748) / 0.0088)))); } };
const PANE = { c: [1, 0.68, 0.36], rough: 0.16, metal: 0, glow: 0.36, lay: 16, scl: 5,
  fine: (x, y, z) => 0.0006 * n3(x * 60, y * 38, z * 60, 7),
  look(t, x, y) {
    // bottle glass: dark where it is thick at the rim, streaked, with a few seeds in it
    const rim = smooth(0.012, 0.034, abs(x)) * 0.5 + smooth(0.008, 0.02, abs(y - 1.651)) * 0.5, seed = n3(x * 310, y * 310, 3, 9) > 0.72 ? 0.35 : 0;
    t.c = V.mul([1, 0.68, 0.36], clamp(0.94 - rim * 0.6 - seed + 0.14 * n3(x * 45, y * 150, 1, 8)));
    t.rough = 0.14 + rim * 0.3;
  } };
// slots to breathe through, struck into a lame: [angle from the front, …] at a height
const slotted = (paint, at, y0, half = 0.0075) => {
  const far = own => { const q = own(); let d = 9; for (const a of at) d = min(d, max(abs(q[0] - a) * 0.115 - 0.0019, abs(q[1] - y0 - (q[0] - a) * 0.02) - half)); return d; };
  return over(paint, {
    fine: (x, y, z, own) => -0.0016 * smooth(0.0008, -0.0006, far(own)),
    look(t, x, y, z, own) {
      const d = far(own), m = smooth(0.0006, -0.0004, d);
      t.c = V.lerp(t.c, [0.012, 0.012, 0.014], m);
      t.rough = lerp(t.rough, 0.95, m);
      t.metal *= 1 - m;
    },
  });
};

// an old cut across the right of the dome, from a to b: a groove with a bright lip
const scarred = (paint, a, b) => {
  const far = (x, y, z) => { const d = V.sub(b, a), t = clamp(V.dot(V.sub([x, y, z], a), d) / V.dot(d, d)); return V.len(V.sub([x, y, z], V.mad(a, d, t))) / (0.3 + 0.7 * sin(t * PI) ** 0.5); };
  return over(paint, {
    fine: (x, y, z) => -0.0011 * smooth(0.0014, 0.0002, far(x, y, z)) + 0.00035 * smooth(0.004, 0.0015, far(x, y, z)),
    look(t, x, y, z) {
      const d = far(x, y, z), m = smooth(0.003, 0.0012, d) * smooth(0.0003, 0.001, d);
      t.c = V.lerp(t.c, [0.66, 0.68, 0.7], m * 0.6);
      t.rough = lerp(t.rough, 0.28, m * 0.6);
    },
  });
};
// a lame torn long ago, from a to c by way of b, and sewn up with brass wire
const torn = (paint, a, b, c) => {
  const seg = (p, q, x, y, z) => { const d = V.sub(q, p), t = clamp(V.dot(V.sub([x, y, z], p), d) / V.dot(d, d)); return V.len(V.sub([x, y, z], V.mad(p, d, t))); };
  const far = (x, y, z) => min(seg(a, b, x, y, z), seg(b, c, x, y, z)) + 0.0006 * n3(x * 400, y * 400, z * 400, 5);
  return stitches(over(paint, {
    fine: (x, y, z) => -0.0014 * smooth(0.0016, 0.0003, far(x, y, z)) + 0.0005 * smooth(0.006, 0.002, far(x, y, z)),
    look(t, x, y, z) {
      const m = smooth(0.0015, 0.0005, far(x, y, z));
      t.c = V.lerp(t.c, [0.02, 0.018, 0.016], m);
      t.rough = lerp(t.rough, 0.9, m);
      t.metal *= 1 - m;
    },
  }), { on: { line: [a, b, c], out: V.norm([b[0], 0, b[2] - C[2]]) }, kind: 'cross', every: 0.0078, long: 0.0105, r: 0.0011, thread: [0.8, 0.63, 0.36], gone: 0 });
};

export default () => {
  const L = [], S = (...s) => L.push(...s);
  // ── what is inside: darkness, two eyes, and a lining to look at from below
  S(ball([0, 1.745, 0], [0.08, 0.1, 0.1], { k: 0.001, paint: VOID, bone: 5 }));
  for (const s of [-1, 1]) S(box([s * 0.03, 1.748, 0.096], [0.0135, 0.0098, 0.0045], 0.009, { k: 0.001, paint: EYE, bone: 5, side: [1, 0, s * 0.3] }));
  S(ball([0, 1.642, 0.004], [0.079, 0.022, 0.097], { k: 0.001, paint: VOID, bone: 5 }));
  // ── the skull: the dome, and its walls down to a rolled rim, open in front for the face
  S(new Group([
    ball(C, [RX, RY, RZ], hard(scarred(SKULL, [-0.02, 1.862, 0.04], [-0.078, 1.812, -0.035]), 5)),
    cut(ball([0.07, 1.8457, -0.067], 0.035, { k: 0.012 })), // a dent behind the left temple, where something fell on him
    hoop([[-0.003, 1.772], [-0.003, 1.755], [-0.002, 1.67], [0.0035, 1.607]], 0.003, hard(rivets(SKULL, { on: { round: 0.1 }, every: 0.0314, rows: [1.6225], r: 0.0025, high: 0.0012 }), 5)),
    hoop([[0.0052, 1.6055], [0.0052, 1.6075]], 0.0042, hard(LIP(12), 5)),
    cut(box([0, 1.69, 0.112], [0.086, 0.098, 0.094], 0.002, { k: 0.001, paint: VOID })),
  ], { k: 0.0008 }));
  // the brow band
  S(hoop([[0.0014, 1.798], [0.0014, 1.82]], 0.0031, hard(BAND, 5)));
  // ── the comb: a fin from brow to nape, scalloped, on a foot riveted to both halves of the skull
  const crest = [];
  for (let f = 33; f <= 180; f += 2) { const a = (f * PI) / 180, n = V.norm([cos(a) / RZ, sin(a) / RY, 0]); crest.push([C[2] + RZ * cos(a), C[1] + RY * sin(a), n[0], n[1]]); }
  for (let y = C[1] - 0.004; y > 1.69; y -= 0.004) crest.push([C[2] - RZ, y, -1, 0]);
  const N = crest.length - 1, tall = t => smooth(0, 0.09, t) * lerp(0.0295, 0.0138, smooth(0.3, 1, t)) * smooth(1.02, 0.94, t);
  const edge = crest.map(([z, y, nz, ny], i) => { const t = i / N, u = (t * 12.5) % 1, h = 0.003 + tall(t) * (0.6 + 0.4 * sqrt(1 - (2 * u - 1) ** 2)); return [z + nz * h, y + ny * h]; });
  const root = d => crest.map(([z, y, nz, ny]) => [z - nz * d, y - ny * d]).reverse();
  S(fin([...edge, ...root(0.012)], 0.0041, hard(COMB, 5)));
  S(fin([...crest.map(([z, y, nz, ny]) => [z + nz * 0.0032, y + ny * 0.0032]), ...root(0.012)], 0.0105, hard(FOOT, 5)));
  // ── the visor: one plate from the brow to the cheek, drawn to a point at each pivot, with a slit to see through
  S(new Group([
    hoop([[0.0018, 1.804], [0.0048, 1.778], [0.0078, 1.75], [0.0078, 1.73], [0.0053, 1.713]], 0.0039, { warp: FACE, ...hard(VISOR, 5) }),
    cut(box([0, 1.7485, 0.1], [0.076, 0.0054, 0.1], 0.0015, { k: 0.001 })),
    only(ball([0, 1.756, 0.112], [0.3, 0.053, 0.13])),
  ], { k: 0.0008 }));
  // its lower half: four lames, each over the next, a little lower in the middle, riveted at their ends. The second has slots to breathe through,
  // the third was torn across the left cheek long ago and is sewn up with wire
  const lames = [], droop = a => -0.006 * max(cos(a), 0) ** 3, on = (a, y, off) => { const r = FACE(a, y) + off; return [sin(a) * r, y + droop(a), C[2] + cos(a) * r]; };
  for (let i = 0; i < 4; i++) {
    const top = 1.717 - i * 0.0285, p = i % 2 ? PLATE(15 + i, { polish: 0.6 }) : LIP(15 + i);
    const ends = rivets(p, { on: { round: 0.1 }, at: [[0.163, top - 0.012], [0.163, top - 0.026], [-0.163, top - 0.012], [-0.163, top - 0.026]], r: 0.003, high: 0.0014, of: GOLD(1) });
    lames.push(hoop([[0.0003, top], [0.0028, top - 0.02], [0.0061, top - 0.034]], 0.0039, { warp: FACE, lift: droop, ...hard(i === 1 ? slotted(ends, [-0.34, -0.47, -0.6, -0.73, 0.34, 0.47, 0.6], top - 0.0125, 0.0062) : i === 2 ? torn(ends, on(0.4, top - 0.004, 0.0048), on(0.6, top - 0.02, 0.0068), on(0.83, top - 0.03, 0.0096)) : ends, 5) }));
  }
  S(new Group([...lames, only(box([0, 1.66, 0.086], [0.2, 0.09, 0.114], 0.001))], { k: 0.0008 }));
  // the keel: a brass rib from over the brow to under the chin, highest before the mouth
  const stem = [], zf = y => C[2] + FACE(0, y) + (y > 1.805 ? 0.004 : 0.0085);
  for (let y = 1.597; y < 1.846; y += 0.008) stem.push([zf(y) + 0.004 + 0.012 * smooth(1.59, 1.665, y) * smooth(1.85, 1.765, y), y]);
  S(fin([[zf(1.6) - 0.012, 1.589], ...stem, ...stem.map(([, y]) => [zf(y) - 0.014, y]).reverse()], 0.0042, hard(KEEL, 5)));
  // the pivots it swings on, each with its wing nut
  for (const s of [-1, 1]) {
    const p = [s * (RX + 0.004), 1.752, -0.008];
    S(drum(p, 0.018, 0.007, 0.002, { to: [1, 0, 0], ...hard(TRIM, 5) }));
    S(box([s * (RX + 0.0118), 1.752, -0.008], [0.0028, 0.0145, 0.004], 0.0014, { to: [0, 0.8, s * 0.6], side: [1, 0, 0], ...hard(TRIM, 5) }));
    S(ball([s * (RX + 0.0102), 1.752, -0.008], 0.0052, hard(TRIM, 5)));
  }
  // ── behind: the window. A brass frame that follows the skull, thick glass, three bars
  const win = box([0, 1.651, -0.1], [0.0445, 0.04, 0.03], 0.001);
  S(new Group([hoop([[0.0045, 1.622], [0.0045, 1.68]], 0.0036, hard(FRAME, 5)), cut(box([0, 1.651, -0.1], [0.0345, 0.0195, 0.03], 0.0015, { k: 0.001 })), only(win)], { k: 0.0008 }));
  S(new Group([hoop([[0.0012, 1.628], [0.0012, 1.674]], 0.003, { k: 0.0008, paint: PANE, bone: 5, stiff: true }), only(box([0, 1.651, -0.1], [0.037, 0.03, 0.03], 0.001))], { k: 0.0008 }));
  for (const x of [-0.0175, 0, 0.0175]) { const a = PI - Math.asin(x / wide(1.651)) * 0.86; S(bar(wall(a, 1.63, 0.0052), wall(a, 1.672, 0.0052), 0.0027, 0.0027, hard(BLACK(21), 5))); }
  // ── at the right ear the exhaust valve: a drum, a cap, a spout that points down and back
  const E = wide(1.668);
  S(drum([-(E + 0.004), 1.668, -0.034], 0.023, 0.0115, 0.003, { to: [1, 0, 0], ...hard(GOLD(22, { green: 0.55 }), 5) }));
  S(drum([-(E + 0.0155), 1.668, -0.034], 0.0145, 0.0038, 0.0015, { to: [1, 0, 0], ...hard(CAP, 5) }));
  S(bar([-(E + 0.006), 1.654, -0.046], [-(E + 0.007), 1.632, -0.062], 0.0068, 0.0058, hard(GOLD(22), 5)));
  // at the left the union of his air hose, and what is left of the hose
  const dir = V.norm([0, -0.74, -0.67]), u = [E + 0.009, 1.655, -0.044];
  S(drum([E + 0.003, 1.668, -0.034], 0.0205, 0.0095, 0.003, { to: [1, 0, 0], ...hard(GOLD(23), 5) }));
  S(drum(u, 0.0122, 0.0075, 0.002, { to: dir, ...hard(TRIM, 5) }));
  S(drum(V.mad(u, dir, 0.026), 0.0096, 0.02, 0.0012, { to: dir, k: 0.0008, bone: 5, stiff: true, paint: over(HIDE(24), { fine: (x, y, z, own) => 0.0009 * sin(own()[1] * 1150) }) }));
  // ── the bellows: leather in folds, a brass ring in every fold, down into the corselet's neck ring
  const neck = [0, 0, -0.005], turn = [[4, 0], [5, 1]];
  S(lathe(neck, [[0.066, 1.625], [0.076, 1.603], [0.065, 1.588], [0.0705, 1.573], [0.062, 1.558], [0.0665, 1.543], [0.062, 1.53]], 0.004, { k: 0.002, paint: STRAP(25, { kind: 'saddle', wear: 0.7 }), bone: turn }));
  for (const [y, r, b] of [[1.603, 0.0785, 5], [1.573, 0.073, 5], [1.543, 0.069, 4]]) S(ring([0, y, neck[2]], r, 0.003, { k: 0.0008, paint: TRIM, bone: b }));
  return make(new Group(L, { k: 0.0008 }), { h: 0.003, tris: 6000, tris2: 1300, hue: 0, name: 'helm' });
};

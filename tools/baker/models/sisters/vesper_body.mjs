// What Vesper is under her wool: broad, short in the leg, with arms that have wound a light up forty years of nights. And the jersey she knitted herself:
// a cable to the middle, ladders beside it, moss between, and two letters above the welt, by which the drowned are told apart
import { Group, ball, limb, ring } from '../../sdf.mjs';
import { join, make } from '../../mesh.mjs';
import { robe, skirt } from '../../drape.mjs';
import { ARM, CHALK, CHEST, HIPS, LAY, NECK, SKIN, V, WAIST, clamp, drowned, hangs, lerp, noise, skirts, smooth, wool } from './_rig.mjs';
import { WORKS } from './vesper_chains.mjs';
const { abs, max, min, sin, cos, sqrt, hypot, floor, PI } = Math, TAU = PI * 2;

const SHIFT = drowned(wool({ c: [0.4, 0.37, 0.3], worn: 0.6, dirt: 0.6, seed: 4 })), A = { shoulder: [0.19, 1.6, -0.02], elbow: [0.42, 1.36, -0.03], wrist: [0.645, 1.1, 0.01] };
const BARE = SKIN({ seed: 14, raw: (x, y, z) => 0.55 * smooth(0.05, 0.01, hypot(abs(x) - 0.42, y - 1.36, z + 0.03)) });
const trunk = () => [
  limb([0, 0.98, -0.004], [0, 1.63, -0.014], [[0, 0.184, 0.152], [0.2, 0.17, 0.144], [0.5, 0.18, 0.146], [0.82, 0.178, 0.118], [1, 0.09, 0.078]], { paint: SHIFT, k: 0.03, bone: [[HIPS, 0.1], [WAIST, 0.42], [CHEST, 0.75]] }),
  // heavy in front, and bowed behind by what she carries
  ball([0, 1.375, 0.082], [0.135, 0.085, 0.062], { paint: SHIFT, k: 0.05, bone: CHEST }), ball([0, 1.14, 0.075], [0.12, 0.1, 0.07], { paint: SHIFT, k: 0.05, bone: [[HIPS, -1], [WAIST, 1]] }), ball([0, 1.5, -0.075], [0.13, 0.12, 0.06], { paint: SHIFT, k: 0.06, bone: CHEST }),
], arms = low => [1, -1].flatMap(s => {
    const f = ([x, y, z]) => [s * x, y, z], b = ARM(s);
    return low ? [limb(f(A.elbow), f([0.6, 1.152, 0.003]), [[0, 0.049, 0.054], [0.3, 0.053, 0.059], [1, 0.033, 0.039]], { paint: BARE, k: 0.015, bone: b.fore })] : [
      limb(f([0.12, 1.605, -0.018]), f(A.elbow), [[0, 0.074, 0.076], [0.45, 0.063, 0.068], [1, 0.048, 0.053]], { paint: SHIFT, k: 0.03, bone: [[b.cla, 0], [b.up, 0.28], [b.up, 0.85], [b.fore, 1.12]] }),
      limb(f(A.elbow), f([0.6, 1.152, 0.003]), [[0, 0.049, 0.054], [0.3, 0.053, 0.059], [1, 0.033, 0.039]], { paint: BARE, k: 0.015, bone: b.fore }),
    ];
  });
export const flesh = () => new Group([...trunk(), ...arms()], { k: 0.01 });
// what the skirt stands out over: petticoats. Nobody sees them
const petticoats = () => new Group([limb([0, 1.05, -0.004], [0, 0.45, -0.006], [[0, 0.17, 0.14], [0.25, 0.186, 0.165], [1, 0.215, 0.205]], { k: 0.02, bone: HIPS })], { k: 0.01 });
const fast = +process.env.FAST ? { levels: 2 } : {};
export const dressed = () => {
  const body = flesh(), under = new Group([...body.list, ...petticoats().list], { k: 0.01 });
  const sk = skirt({ body: under, at: [0, 1.09, 0], long: 0.86, full: 1.75, flare: 1.12, pipes: 13, cloth: 'wool', stuff: { bend: 0.042, thick: 0.005 }, torn: { long: 0.13, wide: 0.12, gap: 0.012, holes: 0, seed: 9 }, seed: 4, log: false, ...fast });
  // the apron: tied over the skirt, under the wool
  const apron = skirt({ body: under, over: [sk], at: [0, 1.1, 0], from: -1.12, to: 1.12, gap: 0.028, long: 0.72, full: 1.16, flare: 1.2, pipes: 5, slope: 0.2, name: 'apron', cloth: 'sailcloth', stuff: { bend: 0.036 }, torn: { long: 0.09, wide: 0.1, gap: 0.01, holes: 0, seed: 12 }, seed: 7, log: false, ...fast });
  const j = robe({
    body: under, over: [sk, apron], neck: [0, 1.655, -0.02], shoulders: [A.shoulder, [-A.shoulder[0], ...A.shoulder.slice(1)]], elbows: [A.elbow, [-A.elbow[0], ...A.elbow.slice(1)]], wrists: [A.wrist, [-A.wrist[0], ...A.wrist.slice(1)]],
    hem: 0.95, wide: 0.6, flare: 0.62, neckWide: 0.2, neckline: 0.035, armhole: 0.245, cloth: 'wool', stuff: { bend: 0.034, thick: 0.006 }, sleeves: { wide: 0.4, long: 0.375 }, seed: 3, log: false, ...fast,
  });
  return { body, under, sk, apron, j };
};

// ───── what she knitted
// two strands that cross over one another
const cable = (x, y, w, per) => {
  const a = (y / per) * TAU, c = 0.47 * cos(a), h = q => sqrt(max(0, 1 - (q / 0.5) ** 2)), p = h(x / w - c), q = h(x / w + c), up = sin(a) > 0, top = up ? p : q, low = up ? q : p;
  return abs(x) > w ? 0 : top > 0.1 ? 0.3 + 0.7 * top : 0.62 * low;
};
const bump = (s, t, z) => 0.5 + 0.5 * sin((s / z) * PI) * sin((t / z) * PI);
// V and V: whose she is, and whose the wool was
const LETTER = (x, y) => max(abs(abs(x) - 0.62 * y) - 0.2, -y, y - 1);
// relief 0..1 and how deep it lies: for the body and for the sleeves
const knit = k => {
  const sleeve = k.piece.startsWith('sleeve'), s = sleeve ? k.s : abs(k.s), t = k.t, wob = 0.0016 * noise(k.s * 30, t * 30, 4, 3);
  if (k.inside) return [0.4, 0.4];
  const welt = sleeve ? 0 : smooth(0.066, 0.06, k.hem);
  if (welt > 0) return [0.5 + 0.5 * sin((k.s / 0.0125) * TAU), 0.9 * welt];
  const low = sleeve ? 0.2 : 0.36, yoke = smooth(low + 0.004, low - 0.004, t), ridge = t > low && t < low + 0.03 ? 0.5 + 0.5 * cos(((t - low) / 0.01) * TAU) : 0;
  if (ridge > 0) return [1 - ridge, 0.8];
  if (yoke <= 0) {
    // plain below, but for two letters
    if (k.piece === 'front') for (const x0 of [0.075, 0.135]) if (LETTER((k.s - x0) / 0.036, (low + 0.095 - t) / 0.044) < 0) return [0.35 + 0.65 * bump(k.s, t, 0.007), 1.25];
    return [0.45 + 0.1 * noise(k.s * 160, t * 40, 2, 3), 0.25];
  }
  if (sleeve) {
    const a = abs(s);
    if (a < 0.021) return [cable(s + wob, t, 0.019, 0.062), 1];
    if (a < 0.027) return [0, 1];
    if (a < 0.05) return [0.5 + 0.5 * cos((t / 0.0135) * TAU), 0.7];
    if (a < 0.055) return [0, 1];
    return [bump(s, t, 0.0068), 0.7];
  }
  // from the middle outwards
  const P = [[0.024, 'c', 0.0235], [0.031, '-'], [0.057, 'l'], [0.063, '-'], [0.112, 'm'], [0.118, '-'], [0.158, 'c2', 0.0195], [0.165, '-'], [0.19, 'l'], [0.196, '-'], [9, 'm']];
  let from = 0;
  for (const [to, w, z] of P) {
    if (s < to) {
      if (w === 'c') return [cable(k.s + wob, t, z, 0.074), 1];
      if (w === 'c2') return [cable(s - (from + to) / 2 + wob, t + 0.02, z, 0.062), 1];
      if (w === 'l') return [0.5 + 0.5 * cos((t / 0.0145) * TAU), 0.75];
      if (w === '-') return [0, 1];
      // moss, in lozenges
      const m = (from + min(to, 0.25)) / 2, d = abs(s - m) / 0.022 + abs((((t / 0.052) % 1) + 1) % 1 - 0.5) * 2;
      return [d < 1 ? bump(s, t, 0.0066) : 0.35, d < 1 ? 0.9 : 0.4];
    }
    from = to;
  }
  return [0, 0];
};
const relief = k => { const [h, w] = knit(k); return { h: 0.0034 * h * w }; };
export const WOOLLEN = { c: [0.062, 0.086, 0.13], rough: 0.93, lay: LAY.wool, scl: 11, soft: 0.12, look(t, k) {
  const [h, w] = knit(k), [x, y, z] = k.p, n = noise(x * 7, y * 7, z * 7, 5), m = noise(x * 34, y * 34, z * 34, 6), form = k.form || 0;
  // the high stitches have gone pale with salt and rubbing, the low ones hold the dark
  const up = clamp((h - 0.5) * 1.7 * w + form * 0.5 + 0.25 * m), down = clamp((0.45 - h) * 1.8 * w - form * 0.6), faded = clamp(0.32 + 0.5 * n + 0.35 * smooth(1.2, 1.62, y));
  for (let i = 0; i < 3; i++) t.c[i] = lerp(lerp(t.c[i], [0.2, 0.235, 0.285][i], up * (0.35 + 0.4 * faded)), [0.016, 0.02, 0.032][i], down * 0.75);
  // darned at the breast with whatever there was
  const d = hypot(max(0, abs(x + 0.1 + 0.2 * (y - 1.25)) - 0.014), max(0, abs(y - 1.25) - 0.02)) - 0.013 - 0.004 * m;
  if (!k.inside && z > 0.05 && k.piece === 'front' && d < 0.004) {
    const q = 0.5 + 0.5 * sin(x * 620) * sin(y * 620);
    for (let i = 0; i < 3; i++) t.c[i] = lerp(t.c[i], [0.3, 0.075, 0.045][i] * (0.45 + 0.7 * q), 0.85 * smooth(0.004, -0.003, d));
  }
  t.rough = 0.93;
} };
// a collar that stands, and is turned over once
export const collar = () => {
  const RIB = wool({ knit: true, c: [0.07, 0.095, 0.14], worn: 0.7, dirt: 0.5, seed: 8 }), rib = (n, d) => ({ amp: d, bump: (x, y, z) => d * sin(Math.atan2(x, z + 0.024) * n) });
  return [limb([0, 1.6, -0.026], [0, 1.742, -0.024], [[0, 0.108, 0.096], [0.35, 0.086, 0.086], [0.7, 0.0775, 0.08], [1, 0.08, 0.083]], { paint: RIB, k: 0.004, side: [1, 0, 0], bone: [[CHEST, 0], [CHEST, 0.35], [NECK, 0.8]], ...rib(38, 0.0022) }), ring([0, 1.722, -0.024], 0.0785, 0.0165, { to: [0, 1, 0.12], paint: RIB, k: 0.003, bone: NECK, ...rib(38, 0.0024) })];
};
export default () => {
  const { body, sk, j } = dressed(), cuffs = [];
  // the sleeves are rolled below the elbow
  for (const s of [1, -1]) {
    const e = A.elbow, w = A.wrist, d = V.norm(V.sub(w, e)), f = p => [s * p[0], p[1], p[2]];
    for (const [q, r, th] of [[0.098, 0.0615, 0.0135], [0.118, 0.0615, 0.0125]]) cuffs.push(ring(f(V.mad(e, d, q)), r, th, { to: f(V.add(d, [0, 0.06, 0.05])), paint: wool({ knit: true, c: [0.075, 0.1, 0.15], worn: 0.7, dirt: 0.5, seed: 8 }), k: 0.004, bone: ARM(s).fore, bump: (x, y, z) => 0.0014 * sin(Math.atan2(y - e[1] - d[1] * q, z - e[2]) * 26), amp: 0.002 }));
  }
  cuffs.push(...collar());
  return join(
    make(new Group([...arms(true), ...cuffs], { k: 0.01 }), { h: 0.0046, tris: 2500, tris2: 420, name: 'vesper, arms and collar', edge: 0.034, hue: 0 }), make(body, { h: 0.01, tris: 760, tris2: 220, name: 'vesper, under the jersey', edge: 0.12, hue: 0 }),
    j.mesh({ tris: 4400, tris2: 760, edge: 0.095, bones: hangs(j, skirts(WORKS.length), { belt: 1.04, over: 0.12 }), ...WOOLLEN, hem: 0, stitch: false, slub: 0, wear: 0.35, damp: 0.5, dirt: { c: [0.05, 0.055, 0.035], top: 0.2, amount: 0.4 }, salt: false, art: [relief], fray: false, lining: { c: [0.05, 0.07, 0.11], rough: 0.95, lay: LAY.wool } }),
  );
};

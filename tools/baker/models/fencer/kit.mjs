// What the pieces of Captain Sepp share (../foe_fencer.mjs): his bones, the bands in his skin, what he wears
import { cells, field } from '../../sdf.mjs';
import { sheet } from '../../mesh.mjs';
import { LAY, M, V, clamp, fbm, lerp, limb, noise, smooth, stain } from '../_parts.mjs';
const { sin, cos, abs, max, min, atan2, hypot, floor, sqrt } = Math;

const BODY = [[0, 0, 0, -1], [0, 1.1, 0, 0], [0, 1.26, 0, 1], [0, 1.46, -0.01, 2], [0, 1.72, -0.03, 3], [0, 1.86, 0, 4], [0.04, 1.64, -0.01, 3], [0.19, 1.63, -0.02, 6], [0.42, 1.36, -0.03, 7], [0.645, 1.1, 0.01, 8], [-0.04, 1.64, -0.01, 3], [-0.19, 1.63, -0.02, 10], [-0.42, 1.36, -0.03, 11], [-0.645, 1.1, 0.01, 12], [0.095, 1.06, 0, 1], [0.125, 0.58, 0.03, 14], [0.135, 0.12, -0.04, 15], [0.145, 0.035, 0.12, 16], [-0.095, 1.06, 0, 1], [-0.125, 0.58, 0.03, 18], [-0.135, 0.12, -0.04, 19], [-0.145, 0.035, 0.12, 20]];
// 22-49 the mantle, seven strips of four from his left front round the back · 50-61 four arms of the face: the moustache left and right, the beard left and right
// 62-66 what he keeps behind his back · 67 the hat
export const HAT = 67, HAND = [0.645, 1.1, 0.01], OUT = V.norm([0.225, -0.26, 0.04]), reach = d => V.mad(HAND, OUT, d);
const WHISK = [
  [[0.018, 1.938, 0.104], [0.07, 1.927, 0.124], [0.121, 1.944, 0.1]],
  [[-0.018, 1.938, 0.104], [-0.07, 1.927, 0.124], [-0.121, 1.944, 0.1]],
  [[0.012, 1.905, 0.107], [0.017, 1.83, 0.117], [0.014, 1.755, 0.1]],
  [[-0.012, 1.905, 0.107], [-0.017, 1.83, 0.117], [-0.014, 1.755, 0.1]],
];
// strips: where the joints of the mantle are (./mantle.mjs)
export function rig(strips) {
  const B = BODY.map(b => b.slice()), chain = (from, pts) => pts.forEach((p, i) => B.push([...p, i ? B.length - 1 : from]));
  strips.forEach(s => chain(3, s));
  WHISK.forEach(w => chain(5, w));
  chain(9, [0.05, 0.14, 0.23, 0.32, 0.41].map(reach));
  B.push([0, 2.062, -0.03, 5]);
  if (B.length !== HAT + 1) throw new Error(`${B.length} bones`);
  return B;
}

// ───── his skin. s counts the bands, from the hem of the mantle up over the shoulders and down the sword arm: pale from .05 to .43 of each, then dark
export const part = s => s - floor(s), PALE = [0.8, 0.74, 0.63], DARK = [0.27, 0.125, 0.1];
const pale = (f, w) => smooth(0.05 - w, 0.05 + w, f) * smooth(0.43 + w, 0.43 - w, f), GRAIN = 92;
// how much light a band gives there when it is lit
export const lamp = s => (s === s ? smooth(-0.02, 0.2, part(s)) * smooth(0.5, 0.29, part(s)) : 0);
// the border between pale and dark is no line. The colour sits in small sacs that open and close, and at the border some have made up their minds and some have not
export function hide(s, x, y, z, g = GRAIN) {
  const [d, , id] = cells(x * g, y * g, z * g, 31), sac = smooth(0.5, 0.22, d), n = fbm(x * 17, y * 17, z * 17, 3, 5), q = s + 0.05 * (sac - 0.4) * (id < 0.6 ? 1 : -0.7) + 0.045 * noise(x * 46, y * 46, z * 46, 8);
  const f = part(q), w = pale(f, 0.022), rim = max(smooth(0.13, 0.0, abs(f - 0.45)), smooth(0.13, 0.0, abs(f - 0.025 - (f > 0.6 ? 1 : 0)))) * (1 - w);
  // open sacs in the dark, brown, black and here and there an ochre one; in the pale they are shut to points
  const own = id < 0.55 ? [0.1, 0.04, 0.04] : id < 0.82 ? [0.36, 0.15, 0.09] : [0.56, 0.32, 0.12], shut = smooth(0.24, 0.1, d) * smooth(0.35, 0.5, id), fleck = smooth(0.62, 0.8, noise(x * 130, y * 130, z * 130, 12));
  const c = [0, 1, 2].map(i => {
    const dark = lerp(DARK[i] * (0.95 + 0.6 * n), own[i], sac * 0.72) * (1 - 0.5 * rim), light = lerp(lerp(PALE[i] * (0.96 + 0.22 * n), [0.4, 0.23, 0.15][i], shut * 0.62), [0.93, 0.92, 0.88][i], fleck * 0.55);
    return lerp(dark, light, w);
  });
  return { c, w, sac, rough: lerp(0.4, 0.27, w) + 0.1 * n - 0.06 * sac * (1 - w) };
}
// what it is like to the touch: the open sacs stand up a little, the pale bands are plump
export const feel = (s, x, y, z, g = GRAIN) => {
  const [d, , id] = cells(x * g, y * g, z * g, 31), f = part(s + 0.045 * noise(x * 46, y * 46, z * 46, 8));
  return 0.00055 * smooth(0.55, 0.12, d) * (0.4 + id) + 0.0008 * pale(f, 0.05) + 0.0004 * noise(x * 60, y * 60, z * 60, 3);
};
export const live = (S, o = {}) => ({
  c: [0.46, 0.38, 0.33], rough: 0.34, soft: 0.65, lay: LAY.skin, scl: 7, live: S,
  fine: (x, y, z) => feel(S(x, y, z), x, y, z, o.grain) + (o.more ? o.more(x, y, z) : 0),
  look: (t, x, y, z) => {
    const q = hide(S(x, y, z), x, y, z, o.grain), k = 1 - 0.45 * max(0, -t.edge) - 0.2 * max(0, -t.form);
    t.c = q.c.map(v => v * k * lerp(0.8, 1, t.ao));
    t.rough = q.rough;
    if (o.last) o.last(t, x, y, z);
  },
  ...o.also,
});
export const wob = (x, y, z, a = 0.32) => a * noise(x * 13, y * 13, z * 13, 3) + a * 0.4 * noise(x * 31, y * 31, z * 31, 4);
export const FROM = 11; // the number of the band that crosses his shoulders
export const armS = (x, y, z) => FROM + hypot(abs(x) - 0.19, y - 1.63) / 0.072 + wob(x, y, z), headS = (x, y, z) => FROM + (y - 1.66 - 0.35 * z) / 0.052 + wob(x, y, z, 0.4), legS = (x, y, z) => y / 0.064 + wob(x, y, z),
  tenS = (x, y, z) => FROM + 11.4 + V.dot(V.sub([x, y, z], HAND), OUT) / 0.058 + wob(x, y, z, 0.2);

// The number of its band goes with every point of living skin to ../foe_fencer.mjs, which makes the light from it. It travels in the glow, the one number
// of a point that the painter leaves alone
const HERE = process.argv[2] === '--part';
export const count = (S, f) => v => {
  const L = v.who && v.who.paint && v.who.paint.live;
  S.push(L ? L(...v.p) : NaN);
  if (f) f(v);
};
export function mark(m, S) {
  if (HERE) for (let i = 0; i < S.length; i++) if (S[i] === S[i]) m.mat[i * 4 + 2] += 8 * (1 + Math.round(S[i] * 64));
  return m;
}
export const unmark = m =>
  Float32Array.from({ length: m.lay.length }, (_, i) => {
    const q = floor(m.mat[i * 4 + 2] / 8);
    m.mat[i * 4 + 2] -= 8 * q;
    return q ? (q - 1) / 64 : NaN;
  });

// ───── what he wears
// cloth that has been under water for a long time: threadbare where it stands out, dark where it folds, a line of salt, weed and silt from the ground up
export const worn = (thread, k = 0.6) => (t, x, y, z) => {
  const out = smooth(0.08, 0.5, t.edge) * k, deep = smooth(0, 0.5, -t.edge) * 0.4 + smooth(0, 0.7, -t.form) * 0.3, n = fbm(x * 26, y * 26, z * 26, 3, 41), w = smooth(0.17, 0, t.p[1] + 0.09 * n) * 0.55;
  t.c = t.c.map((c, i) => lerp(lerp(c * (1 - deep) * lerp(0.72, 1, t.ao), thread[i], out * (0.6 + 0.8 * n)), [0.075, 0.085, 0.05][i], w));
  t.rough = lerp(t.rough + 0.08 * out, 0.5, w);
};
const metal = (t, x, y, z) => {
  const n = fbm(x * 34, y * 34, z * 34, 3, 21), deep = max(0, -t.edge) + 0.5 * max(0, -t.form), green = smooth(0.12, 0.42, n + deep * 0.35);
  t.c = [lerp(1, 0.4, green), lerp(1, 0.72, green), lerp(1, 1.35, green)].map((q, i) => t.c[i] * q * (1 - 0.6 * deep) * (1 + 0.7 * max(0, t.edge)));
  t.rough = clamp(t.rough + 0.3 * green - 0.14 * max(0, t.edge), 0.12, 1);
  t.metal *= 1 - 0.55 * green;
};
export const GOLD = { c: [0.62, 0.43, 0.15], rough: 0.33, metal: 1, lay: LAY.gilt, scl: 8, look: metal },
  SILVER = { c: [0.72, 0.7, 0.66], rough: 0.27, metal: 1, lay: LAY.silver, scl: 9, tone: stain(0.6, 14, 6), look: metal },
  INDIGO = { c: [0.1, 0.112, 0.225], rough: 0.84, lay: LAY.cloth, scl: 17, tone: (x, y, z) => {
    const k = stain(0.6, 6, 2)(x, y, z), f = smooth(0.24, 0.6, fbm(x * 13, y * 7, z * 13, 4, 33)); // bleached by salt in clouds
    return [k * lerp(1, 1.7, f), k * lerp(1, 1.55, f), k * lerp(1, 1.14, f)];
  }, look: worn([0.36, 0.38, 0.46]) },
  WINE = { c: [0.3, 0.05, 0.075], rough: 0.8, lay: LAY.velvet, scl: 6, tone: stain(0.6, 9, 5), look: worn([0.52, 0.2, 0.19]) },
  PLUM = { c: [0.17, 0.045, 0.085], rough: 0.74, lay: LAY.velvet, scl: 7, tone: stain(0.6, 8, 12), look: worn([0.4, 0.21, 0.24]) },
  LINEN = { c: [0.84, 0.8, 0.71], rough: 0.85, soft: 0.35, lay: LAY.cloth, scl: 8, tone: stain(0.3, 12, 14), look: worn([0.9, 0.88, 0.82], 0.4) },
  SHOE = { c: [0.1, 0.07, 0.068], rough: 0.24, lay: LAY.leather, scl: 7, tone: stain(0.5, 9, 6), look: worn([0.3, 0.2, 0.15]) },
  PEARL = { c: [0.76, 0.72, 0.7], rough: 0.16, soft: 0.6, lay: LAY.nacre, scl: 4 };

// gold lace, as it is sewn along an edge: a cord on either side, a vine between them with a leaf in every bend. u 0..1 across it, v metres along → 0..1 how
// much it stands out
export const lace = (u, v, w = 0.026) => {
  const q = v / (w * 1.5), s = sin(q * 6.2832), cord = max(smooth(0.13, 0.05, abs(u - 0.09)), smooth(0.13, 0.05, abs(u - 0.91))), twist = 0.75 + 0.25 * sin(v * 2600 + u * 40);
  const vine = smooth(0.1, 0.04, abs(u - 0.5 - 0.22 * s) / sqrt(1 + 1.2 * (1 - s * s))), l = part(q * 2) - 0.5, leaf = smooth(0.17, 0.1, hypot((u - 0.5 + 0.2 * s) * 0.9, l * 0.42));
  return max(cord * twist, vine, leaf * 0.9);
};
// lays it over whatever is there. on: 0..1, k: what lace() said
export function gild(t, on, k, x, y, z) {
  if (on <= 0) return;
  const g = { c: lerp3([0.34, 0.22, 0.075], [0.86, 0.62, 0.24], k), rough: lerp(0.5, 0.28, k), metal: lerp(0.75, 1, k), edge: t.edge, form: t.form };
  metal(g, x, y, z);
  t.c = lerp3(t.c, g.c, on);
  t.rough = lerp(t.rough, g.rough, on);
  t.metal = lerp(t.metal, g.metal, on);
}
export const lerp3 = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
// a row of stitches along a line: d metres from it, l metres along it → 0..1
export const stitch = (d, l, step = 0.011, thick = 0.0016) => smooth(thick, thick * 0.4, abs(d)) * smooth(0.36, 0.3, abs(part(l / step) - 0.5));

// ───── his trunk: how wide and deep it is at a height
export const trunk = [[1, 0], [2, 0.32], [3, 0.7]], FORM = [[0, 0.126, 0.1], [0.2, 0.108, 0.089], [0.42, 0.117, 0.097], [0.68, 0.146, 0.114], [0.88, 0.142, 0.096], [1, 0.088, 0.068]], LOW = [0, 1.02, 0], TOP = [0, 1.64, -0.012];
export const waist = y => {
  const t = clamp((y - LOW[1]) / (TOP[1] - LOW[1]));
  let i = 0;
  while (i < FORM.length - 2 && t > FORM[i + 1][0]) i++;
  const u = smooth(FORM[i][0], FORM[i + 1][0], t);
  return [lerp(FORM[i][1], FORM[i + 1][1], u), lerp(FORM[i][2], FORM[i + 1][2], u), -0.012 * t];
}, on = (a, y, d) => {
  const [rx, rz, z] = waist(y);
  return [sin(a) * (rx + d), y, cos(a) * (rz + d) + z];
}, up = (x, y) => clamp((y - LOW[1]) / (TOP[1] - LOW[1])), core = limb(LOW, TOP, FORM, {});

// where a line from outside first meets a shape: for buttons that must sit on it. d: the way out, sink: how deep they sit
export const onto = (s, p, d, sink = 0.002) => {
  let t = 0.08;
  while (t > -0.08 && s.d(...V.mad(p, d, t)) > 0) t -= 0.0006;
  return V.mad(p, d, t - sink);
};
// thin things are made as cloth is. From far away nobody misses them
export const thinner = (...a) => Object.assign(sheet(...a), { idx2: new Uint32Array(0) });
export const near = m => Object.assign(m, { idx2: new Uint32Array(0) });
export { LAY, M, V, field };

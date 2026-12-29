// What burns in the lantern: a compass jellyfish, no bigger than an egg, honey with a light in it. The rose on its back has the eight points of the wind, as the
// order's sign has, and nobody drew it there. Bones 40 bell, 41 rim, then three joints for each of eight arms: the even ones are the frilled arms round the
// mouth, the odd ones the threads that hang from the rim (Jelly in src/actors/herobody.js).
import { V, TAU, clamp, hash, lerp, smooth } from '../../sdf.mjs';
import { sheet, join, thin } from '../../mesh.mjs';
import { f3, n3 } from '../../matter.mjs';
const { abs, max, min, sin, cos, sqrt, floor, pow } = Math;

export const mm = 0.4;
const HONEY = [1, 0.74, 0.42], CREAM = [1, 0.9, 0.7], BLOOD = [0.5, 0.075, 0.035], EMBER = [0.95, 0.42, 0.14];
const near1 = (x, n) => abs(x - Math.round(x / n) * n);

// ───── the bell. a: angle, v: 0 the crown .. 1 the hem, which hangs in sixteen lappets
const lobe = a => sqrt(abs(cos(a * 8)));
const bell = (a, v) => {
  const w = v * 1.62, r = 0.0355 * sin(min(w, 1.5)) * (1 + 0.035 * smooth(0.5, 1, v) * cos(a * 16)) + 0.0012 * smooth(0.93, 1, v), y = 0.0335 * cos(w * 0.965) - 0.001 - 0.0045 * smooth(0.8, 1, v) * lobe(a) + 0.0005 * sin(a * 3 + 1) * v;
  return [cos(a) * r, y, sin(a) * r];
};
const skin = (a, v, inside) => {
  const p = bell(a, v), b = f3(p[0] * 70, p[1] * 70, p[2] * 70, 3), g = n3(p[0] * 420, p[1] * 420, p[2] * 420, 4), d = near1(a, TAU / 8), e = near1(a + TAU / 16, TAU / 8), r = v * 0.055;
  // eight long points and eight short, two strokes to each, that open toward the hem: the rose
  const long = (0.02 + 0.3 * smooth(0.2, 0.95, v)) * 0.62, short = 0.34 * smooth(0.52, 0.95, v) * 0.6, stroke = (x, w, k) => smooth(k, k * 0.35, abs(x - w) * r + 0.0006 * b);
  const rose = max(stroke(d, long * 0.5, 0.0023) * smooth(0.18, 0.26, v), stroke(e, short * 0.5, 0.0016) * smooth(0.5, 0.58, v), smooth(0.0016, 0.0006, abs(r - 0.0095 + 0.0008 * b)), smooth(0.0045, 0.002, r)), hem = smooth(0.9, 0.99, v + 0.03 * b);
  // four pale horseshoes lie under the crown, and fine canals run out from them
  const q = (((a / TAU) * 4) % 1) - 0.5, shoe = smooth(0.0021, 0.0008, abs(Math.hypot(q * TAU * 0.25 * r, r - 0.0155) - 0.0046)) * smooth(0.0105, 0.013, r), canal = smooth(0.0007, 0.0002, near1(a + 0.05 * sin(v * 23 + floor(a * 8)), TAU / 48) * r) * smooth(0.35, 0.5, v);
  let c = V.lerp(CREAM, HONEY, clamp(smooth(0, 0.75, v) + 0.3 * b));
  c = V.lerp(c, CREAM, shoe * 0.75);
  c = V.lerp(c, EMBER, clamp(canal * 0.5 + 0.55 * smooth(0.72, 1, v)));
  c = V.lerp(c, BLOOD, clamp(rose * (0.8 + 0.25 * g) + 0.7 * hem));
  const w = smooth(0.4, 0.98, v);
  return { c: inside ? [c[0] * 0.95, c[1] * 0.72, c[2] * 0.6] : c, rough: 0.2 + 0.1 * rose, metal: 0, soft: 0.8, glow: inside ? 0.95 : lerp(0.66, 0.9, smooth(0.1, 0.8, v)) - 0.3 * clamp(rose) - 0.2 * hem, ao: 1, lay: 33, scl: 9, h: 0.0005 * b + 0.0006 * rose + 0.0005 * shoe - 0.0004 * canal, bones: w <= 0 ? [[40, 1]] : w >= 1 ? [[41, 1]] : [[40, 1 - w], [41, w]] };
};
const BELL = sheet(32, 8, (u, v) => bell(u * TAU, pow(max(v, 0.004), 0.85)), (u, v, s) => skin(u * TAU, pow(max(v, 0.004), 0.85), s === 1), 0.0011);

// ───── who pulls what along an arm that begins at -.004 and has a joint every `step`
const pull = (k, step, y) => {
  const t = (-0.004 - y) / step, j = clamp(floor(t), 0, 2), f = t - j, at = i => (i < 0 ? 40 : 42 + k * 3 + min(i, 2)), w = f < 0.3 ? 0.5 - (f / 0.3) * 0.5 : 0, z = f > 0.7 && j < 2 ? ((f - 0.7) / 0.3) * 0.5 : 0;
  return [[at(j), 1 - max(w, 0) - z], ...(w > 0 ? [[at(j - 1), min(w, 1)]] : []), ...(z > 0 ? [[at(j + 1), z]] : [])].filter(q => q[1] > 0.001);
};
// the arms round the mouth: a ribbon folded along its middle, both hems too long for it
const frill = k => {
  const a = (k / 8) * TAU, out = [cos(a), 0, sin(a)], ac = [-sin(a), 0, cos(a)], at = (u, v) => {
    const x = u * 2 - 1, y = lerp(0.012, -0.0772 + 0.006 * hash(k, 1, 0, 2), v), wide = 0.0078 * smooth(0, 0.16, v) * (1 - 0.82 * v ** 1.5) + 0.0007, wave = sin(v * 25 + k * 1.7 + (x > 0 ? 1.3 : 0)) * abs(x) ** 1.4;
    return V.add([out[0] * 0.012, y + 0.0016 * wave, out[2] * 0.012], V.add(V.mul(out, abs(x) * wide * 0.55 + 0.0042 * wave * (1 - 0.6 * v)), V.mul(ac, x * wide)));
  };
  return sheet(4, 11, at, (u, v) => {
    const p = at(u, v), b = f3(p[0] * 110, p[1] * 60, p[2] * 110, 20 + k), x = abs(u * 2 - 1), edge = smooth(0.78, 0.98, x), c = V.lerp(V.lerp(CREAM, HONEY, clamp(0.35 + b)), EMBER, clamp(v * 0.9 + 0.3 * b));
    return { c: V.lerp(c, BLOOD, clamp(edge * 0.85 + 0.6 * smooth(0.72, 1, v))), rough: 0.25, metal: 0, soft: 0.8, glow: lerp(0.8, 0.3, v) * (1 - 0.35 * edge), ao: 1, lay: 33, scl: 9, h: 0.0005 * b + 0.0004 * edge, bones: pull(k, 0.024, p[1]) };
  }, 0.0007);
};
// the threads: three to a joint, thin as the line of a drawing, with beads on them
const thread = (k, i) => {
  const a = (k / 8) * TAU + (i - 1) * 0.235, R = 0.0292 + 0.0012 * (i & 1), end = lerp(-0.0585, -0.0745, hash(k, i, 1, 2)), at = (u, v) => {
    const y = lerp(0.002, end, v), r = 0.00105 * (1 - 0.72 * v) + 0.0002, q = u * TAU, s = 0.0017 * sin(v * 9 + k + i * 2) * v;
    return [cos(a) * (R + s) + cos(q) * r, y, sin(a) * (R + s) + sin(q) * r];
  };
  return sheet(3, 8, at, (u, v) => {
    const bead = near1(v * 60 + i, 2.6) < 0.5 ? 1 : 0;
    return { c: V.lerp(V.lerp(EMBER, BLOOD, smooth(0.1, 1, v)), CREAM, bead * 0.5 * (1 - v)), rough: 0.3, metal: 0, soft: 0.8, glow: lerp(0.62, 0.24, v), ao: 1, lay: 33, scl: 9, bones: pull(k, 0.02, at(u, v)[1]) };
  });
};

export default () => {
  const m = join(BELL, ...[0, 2, 4, 6].map(frill), ...[1, 3, 5, 7].flatMap(k => [0, 1, 2].map(i => thread(k, i))));
  m.idx2 = thin(m.pos, m.idx, 560, { stay: true }).idx; // from afar
  return m;
};

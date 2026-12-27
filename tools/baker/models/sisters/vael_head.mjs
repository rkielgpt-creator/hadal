// Vael's head: a drum lens has grown round it, where the eyes were. Over it a sou'wester with the cowl of a lamp room on top
import { Group, TAU, ball, bar, box, cut, drum, field, limb, ring, rope } from '../../sdf.mjs';
import { make } from '../../mesh.mjs';
import { head, neck } from '../../anatomy.mjs';
import { BRASS, HEAD, IRON, JAW, LAY, LIPS, NECK, CHEST, OIL, RIM, SKIN, TEETH, V, clamp, lerp, noise, over, smooth, stain } from './_rig.mjs';
const { sin, cos, abs, max, min, atan2, hypot, PI } = Math;

// ───── the lens: a belt that bulges, and three rings of prism above and below it
const LY = 1.99, LX = 0.0925, LZ = 0.108, LC = -0.008, HALF = 0.0465, BELT = 0.0135;
const steps = h => {
  const a = abs(h);
  if (a < BELT) return 0.0085 * (1 - (a / BELT) ** 2 * 0.62);
  const q = ((a - BELT) / 0.011) % 1;
  return 0.001 + 0.0058 * (1 - q);
};
const drumAt = (a, h, out) => [sin(a) * (LX + out), LY + h, LC + cos(a) * (LZ + out)];
const GLASS = { c: [0.5, 0.31, 0.12], rough: 0.08, glow: 1, soft: 0.8, lay: LAY.glass, scl: 6, look(t) {
  const h = t.p[1] - LY, a = atan2(t.p[0] / LX, (t.p[2] - LC) / LZ), k = abs(h), q = ((k - BELT) / 0.011) % 1, belt = k < BELT;
  // each prism is bright along its lower edge and dark where it meets the next; the belt burns in the middle
  let f = belt ? lerp(1.35, 0.8, (k / BELT) ** 2) : lerp(1.05, 0.42, q);
  f *= 1 - 0.75 * smooth(0.0011, 0.0003, abs(k - BELT)) - 0.4 * smooth(0.93, 1, belt ? 0 : q);
  // forty years of salt and soot nobody could wipe off from inside
  f *= 0.8 + 0.3 * noise(a * 7, h * 60, 1, 3) - 0.35 * smooth(0.3, 0.6, noise(a * 3, h * 25, 4, 8));
  f *= lerp(1, 0.55, smooth(1.1, 1.7, abs(a)));
  for (let i = 0; i < 3; i++) t.c[i] *= f;
  t.rough = belt ? 0.06 : 0.14;
} };
function lens() {
  const G = [field([0, LY, LC, 0.16], (x, y, z) => {
    const r = hypot(x / LX, (z - LC) / LZ), h = y - LY;
    return max((r - 1) * 0.1 - steps(h), abs(h) - HALF) * 0.62;
  }, { paint: GLASS, bone: HEAD, k: 0.001 })];
  // the brass it is set in, screwed to the bone
  for (const s of [1, -1]) {
    G.push(field([0, LY + s * 0.05, LC, 0.15], (x, y, z) => {
      const r = (hypot(x / LX, (z - LC) / LZ) - 1) * 0.1 - 0.004, h = y - LY - s * 0.05;
      return (hypot(max(abs(r) - 0.004, 0), max(abs(h) - 0.0035, 0)) - 0.0032) * 0.9;
    }, { paint: RIM, bone: HEAD, k: 0.003 }));
    for (let i = -4; i <= 4; i++) G.push(ball(drumAt(i * 0.4, s * 0.0535, 0.0105), [0.0042, 0.0034, 0.0042], { paint: IRON, bone: HEAD, k: 0.001 }));
  }
  // and the bars across it, slanting both ways, as they do in a lamp room so that none of them ever hides the light
  for (const s of [1, -1]) for (let i = -3; i <= 3; i++) G.push(rope(Array.from({ length: 7 }, (_, j) => drumAt(i * 0.56 + s * 0.27 * (j / 3 - 1), (j / 3 - 1) * 0.049, 0.0088)), 0.0026, { n: 12, paint: BRASS, bone: HEAD, k: 0.0015 }));
  return G;
}

// ───── the face under it: old, thin, and in better spirits than it has any right to be
const TEARS = [-0.9, -0.35, 0.28, 0.75].map(a => drumAt(a, -0.054, 0.0));
const RAW = (x, y, z) => smooth(0.03, 0.008, hypot(x, y - 1.937, z - 0.112)) + 0.6 * smooth(0.02, 0.008, abs(hypot(abs(x) - 0.05, y - 1.925)));
const FACE = over(SKIN({ seed: 3, raw: RAW }), { look(t, x, y, z) {
  // lamp oil weeps from under the ring, and has done so for years
  if (y > LY - 0.04 || y < 1.62) return;
  let k = 0;
  for (const p of TEARS) {
    const d = hypot(x - p[0] - 0.0035 * sin(y * 90 + p[0] * 60), (z - p[2]) * 0.35), l = (p[1] - y) / (0.07 + 0.09 * abs(sin(p[0] * 40)));
    k = max(k, smooth(0.0085, 0.002, d) * smooth(1, 0.25, l));
  }
  k = clamp(k + 0.7 * smooth(LY - 0.075, LY - 0.05, y + 0.006 * noise(x * 60, 3, z * 60)));
  for (let i = 0; i < 3; i++) t.c[i] = lerp(t.c[i], [0.1, 0.05, 0.018][i], k * 0.82);
  t.rough = lerp(t.rough, 0.16, k);
} });
function face() {
  const G = [
    neck({ from: [0, 1.6, -0.028], to: [0, 1.9, -0.026], bones: { neck: NECK, head: HEAD }, gaunt: 0.75, old: 1, thick: 0.74, skin: FACE, seed: 3 }),
    head({ at: [0, 1.985, -0.012], size: 0.236, bones: { head: HEAD, jaw: JAW }, jaw: 0.12, eyes: 'empty', ears: false, gaunt: 0.75, old: 1, skin: FACE, lips: LIPS, teeth: TEETH, seed: 3 }),
  ];
  // lines: what is left of forty years of smiling at somebody who could not see it
  for (const e of [1, -1]) {
    G.push(cut(rope([[e * 0.021, 1.936, 0.1], [e * 0.036, 1.915, 0.09], [e * 0.043, 1.893, 0.079], [e * 0.04, 1.875, 0.074]], [0.0016, 0.0042, 0.0038, 0.0012], { n: 12, k: 0.009 })));
    G.push(cut(rope([[e * 0.047, 1.922, 0.082], [e * 0.06, 1.9, 0.064], [e * 0.06, 1.876, 0.05]], [0.001, 0.0034, 0.001], { n: 10, k: 0.008 })));
    G.push(cut(rope([[e * 0.056, 1.932, 0.075], [e * 0.071, 1.912, 0.05], [e * 0.071, 1.888, 0.034]], [0.001, 0.003, 0.001], { n: 10, k: 0.008 })));
    for (let i = 0; i < 4; i++) G.push(cut(rope([[e * (0.004 + i * 0.0072), 1.921 - i * 0.001, 0.112 - i * 0.0035], [e * (0.0035 + i * 0.0066), 1.909, 0.108 - i * 0.0035]], [0.0014, 0.0008], { n: 3, k: 0.0035 })));
  }
  // the flesh has closed over the foot of the ring and set like wax that ran
  G.push(field([0, LY - 0.058, LC, 0.13], (x, y, z) => {
    const a = atan2(x / LX, (z - LC) / LZ), r = (hypot(x / LX, (z - LC) / LZ) - 1) * 0.1, h = y - LY + 0.058 + 0.004 * sin(a * 7 + 1) + 0.003 * sin(a * 17), in_ = smooth(0.012, -0.03, h);
    return (hypot(max(abs(r + 0.007 + 0.02 * in_) - 0.007, 0), max(abs(h) - 0.007, 0)) - 0.0065) * 0.8;
  }, { paint: FACE, bone: HEAD, k: 0.016, bump: (x, y, z) => 0.0022 * noise(x * 55, y * 30, z * 55, 5) + 0.001 * noise(x * 130, y * 70, z * 130, 6), amp: 0.004 }));
  for (let i = 0; i < 9; i++) {
    const a = -1.35 + i * 0.34 + 0.09 * sin(i * 5), l = 0.012 + 0.016 * (((i * 7) % 5) / 5), p = drumAt(a, -0.062, -0.004);
    G.push(rope([p, V.add(p, [-sin(a) * 0.003, -l * 0.6, -cos(a) * 0.004]), V.add(p, [-sin(a) * 0.008, -l, -cos(a) * 0.009])], [0.0055, 0.0045, 0.0048], { n: 6, paint: FACE, bone: HEAD, k: 0.009 }));
  }
  return G;
}

// ───── the sou'wester: six gores, turned up in front so that the light can get out, long behind. On top the cowl, and a spike for the lightning
const OILS = OIL({ seed: 5 }), CR = [0, 2.035, -0.018];
const SEAM = over(OILS, {
  fine: (x, y, z) => {
    const a = atan2(x, z - CR[2]) / (TAU / 6), q = abs(((a % 1) + 1) % 1 - 0.5) * hypot(x, z - CR[2]);
    return y > 2.05 ? 0.0011 * smooth(0.006, 0.0035, q) - 0.0012 * smooth(0.0016, 0.0004, q) : 0;
  },
});
const brim = a => {
  // how far out it stands and how high, going round: up at the front, down over the nape
  const b = cos(a); // 1 in front
  return [lerp(0.152, 0.062, smooth(-0.75, 0.7, b)) + 0.006 * sin(a * 5 + 1) * smooth(0.6, -0.4, b), lerp(-0.098, 0.03, smooth(-0.75, 0.62, b)) + 0.003 * sin(a * 7)];
};
function hat() {
  const crown = field([...CR, 0.19], (x, y, z) => {
    const X = x / 0.104, Y = (y - CR[1]) / 0.105, Z = (z - CR[2]) / 0.122, k = Math.sqrt(X * X + Y * Y + Z * Z), a = atan2(x, z - CR[2]);
    const gore = 0.0035 * abs(cos(a * 3)) * smooth(0, 0.05, y - CR[1]);
    return max((k - 1) * 0.105 + gore, -(y - CR[1]) - 0.002) * 0.85;
  }, { paint: SEAM, bone: HEAD, k: 0.004, bump: (x, y, z) => 0.0025 * noise(x * 26, y * 26, z * 26, 3), amp: 0.004 });
  const under = field([0, 1.99, -0.03, 0.3], (x, y, z) => {
    // the brim, a sheet that leaves the crown and falls
    const Z = z - CR[2], a = atan2(x / 0.104, Z / 0.122), r0 = 1 / hypot(sin(a) / 0.104, cos(a) / 0.122), r = hypot(x, Z), [w, d] = brim(a), t = clamp((r - r0 * 0.94) / w), h = CR[1] + 0.004 + d * (1 - (1 - t) ** 1.7) + 0.004 * noise(x * 20, 3, z * 20, 6);
    return max(abs(y - h) - 0.0036, r - r0 - w, r0 * 0.9 - r) * 0.6;
  }, { paint: over(OILS, { fine: (x, y, z) => {
    const Z = z - CR[2], a = atan2(x / 0.104, Z / 0.122), r0 = 1 / hypot(sin(a) / 0.104, cos(a) / 0.122), q = (hypot(x, Z) - r0) / brim(a)[0];
    let k = 0;
    for (const l of [0.2, 0.42, 0.64, 0.86]) k += smooth(0.012, 0.004, abs(q - l));
    return -0.0009 * k; // rows of stitching keep it stiff
  } }), bone: HEAD, k: 0.004 });
  const top = V.add(CR, [0, 0.1, -0.004]), G = [crown, under];
  // the band, and the strap with its buckle
  G.push(field([0, 2.044, CR[2], 0.17], (x, y, z) => {
    const k = (hypot(x / 0.104, (z - CR[2]) / 0.122) - 1) * 0.11 + 0.002;
    return (hypot(max(abs(k) - 0.002, 0), max(abs(y - 2.046) - 0.009, 0)) - 0.0022) * 0.9;
  }, { paint: BRASS, bone: HEAD, k: 0.002 }));
  // the cowl: a stem, a cap with slots under it, a ball, a spike
  G.push(drum(V.add(top, [0, 0.012, 0]), 0.021, 0.013, 0.003, { paint: BRASS, bone: HEAD, k: 0.004 }));
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU;
    G.push(bar(V.add(top, [sin(a) * 0.017, 0.02, cos(a) * 0.017]), V.add(top, [sin(a) * 0.017, 0.044, cos(a) * 0.017]), 0.0026, 0.0026, { paint: IRON, bone: HEAD, k: 0.001 }));
  }
  G.push(field([...V.add(top, [0, 0.05, 0]), 0.05], (x, y, z) => {
    const r = hypot(x - top[0], z - top[2]), h = y - top[1] - 0.043, R = 0.034 * Math.sqrt(max(0, 1 - (h / 0.024) ** 2));
    return max(abs(r - R) < 9 ? (hypot(r / 0.034, max(h, 0) / 0.024) - 1) * 0.024 : 1, -h) * 0.8;
  }, { paint: BRASS, bone: HEAD, k: 0.001 }));
  G.push(ball(V.add(top, [0, 0.076, 0]), 0.0115, { paint: RIM, bone: HEAD, k: 0.003 }), bar(V.add(top, [0, 0.08, 0]), V.add(top, [0.004, 0.16, -0.006]), 0.0042, 0.0012, { paint: IRON, bone: HEAD, k: 0.003 }));
  return G;
}
export const fine = p => (p[1] < 2.04 && p[2] > 0.02 ? 1.7 : 1.2);
export default () => make(new Group([face(), lens(), hat()].flat(9), { k: 0.004 }), { h: 0.0032, tris: 12000, tris2: 1400, name: 'vael, head', edge: 0.03, hue: 0 });

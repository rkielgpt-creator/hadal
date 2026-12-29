// The kerchief: a square of wool folded once and tied under the chin, by somebody who has never tied it differently. It has really been laid over her head and
// has fallen as it would, so that its folds run to the knot by themselves
import { Group, ball, limb, ring, rope } from '../../sdf.mjs';
import { join, make } from '../../mesh.mjs';
import { hang } from '../../drape.mjs';
import { CHALK, CHEST, HEAD, JAW, LAY, NECK, RED, V, clamp, lerp, noise, over, smooth, wool } from './_rig.mjs';
import { face, lens } from './vesper_head.mjs';
import { collar, dressed } from './vesper_body.mjs';
const { sin, cos, abs, max, min, atan2, hypot, PI } = Math, fast = +process.env.FAST ? { levels: 2 } : {};

const KNOT = [0, 1.834, 0.088], HALF = 0.372, GATHER = 0.21, DEEP = 0.79, END = 0.105; // half the edge round her face; how much of its depth goes into the knot; to the point behind
const SIDE = [[0.013, 1.83, 0.065], [0.095, 1.8, 0.035], [0.15, 1.765, -0.07], [0.145, 1.66, -0.19], [0.115, 1.53, -0.225]];
const bone = p => {
  // it goes with the head; what lies on her shoulders lies there
  const h = smooth(1.8, 1.9, p[1] + 0.25 * max(0, p[2])), c = smooth(1.8, 1.69, p[1]);
  return [[HEAD, h], [NECK, max(0, 1 - h - c)], [CHEST, c]];
};
export const laid = () => {
  const { body, sk, apron, j } = dressed(), head = new Group([face(), lens()].flat(9), { k: 0.004 }), under = new Group([...body.list, ...collar(), ...head.list, ball([0, 1.985, -0.028], [0.1, 0.124, 0.122], { k: 0.02 })], { k: 0.01 });
  const wide = t => (t < GATHER ? HALF : HALF - ((t - GATHER) * (HALF - END)) / (DEEP - GATHER));
  return hang({
    name: 'kerchief', cloth: 'wool', body: under, over: [j], cell: 0.007, fine: 0.0085, stuff: { bend: 0.017, thick: 0.0032, skew: 9 }, grow: 0.012, seed: 3, log: false, steps: [900, 0, 3200], ...fast,
    pieces: [{
      name: 'kerchief', nu: 22, nv: 20, hem: 1,
      flat: (u, v) => { const t = v * DEEP; return [(u - 0.5) * 2 * wide(t), t]; },
      at: (u, v) => {
        // over the crown and straight down her back; its free edges from the knot, round the neck
        const t = v * DEEP, w = (u - 0.5) * 2, x = w * wide(t), a = w * 2.88 * lerp(1, 0.82, smooth(0, 0.3, t)), f = (62 + min(t / 0.27, 1) * 92) * (PI / 180), R = [0.128, 0.158, 0.158], c = [0, 1.982, -0.024];
        const p = V.lerp([c[0] + R[0] * sin(a) * sin(f), c[1] + R[1] * cos(a) * sin(f), c[2] + R[2] * cos(f)], [x, 2.3 - t, -0.205 + 0.5 * x * x], smooth(0.2, 0.42, t));
        if (t <= GATHER) return p;
        const q = ((t - GATHER) / (DEEP - GATHER)) * (SIDE.length - 1), i = min(Math.floor(q), SIDE.length - 2), e = V.lerp(SIDE[i], SIDE[i + 1], q - i);
        return V.lerp(p, [e[0] * Math.sign(w), e[1], e[2]], smooth(0.4, 1, abs(w)));
      },
      // the point of it is worn round
      gone: (u, v, s, t) => (t > DEEP - 0.19 ? t - DEEP + 0.006 + 5 * s * s + 0.004 * noise(s * 60, t * 60, 2, 4) : -1),
      pin: (u, v) => {
        const t = v * DEEP, s = u < 0.5 ? -1 : 1;
        if ((u > 1e-6 && u < 1 - 1e-6) || t > GATHER + 1e-6) return null;
        // the depth of it folded into a bundle no thicker than a thumb
        const q = t / GATHER;
        return [KNOT[0] + s * (0.0125 + 0.004 * q), KNOT[1] + 0.006 + 0.0075 * cos(q * 19) - 0.004 * q, KNOT[2] - 0.002 - 0.024 * q + 0.004 * sin(q * 19)];
      },
    }],
  });
};
// two bands of red round the edge of it, and a check that has nearly gone
const borders = k => {
  const e = min(k.hem, k.t < 0.2 ? k.t : 1), b = max(smooth(0.0085, 0.0065, abs(e - 0.024)), smooth(0.0034, 0.0022, abs(e - 0.041)), smooth(0.0034, 0.0022, abs(e - 0.0075)) * 0.9), n = 0.75 + 0.3 * noise(k.s * 60, k.t * 60, 3, 4);
  return { a: b * 0.92, c: RED.map(v => v * n) };
};
const check = k => {
  const f = (v, w) => abs((((v / 0.052) % 1) + 1) % 1 - 0.5) * 0.052 - w, a = smooth(0.0012, -0.0012, f(k.s, 0.0085)), b = smooth(0.0012, -0.0012, f(k.t, 0.0085)), n = 0.6 + 0.4 * noise(k.s * 22, k.t * 22, 2, 6);
  return { a: clamp((a + b) * 0.44 * n), c: [0.05, 0.065, 0.11] };
};
export const WOOL = { c: [0.27, 0.295, 0.34], rough: 0.95, lay: LAY.cloth, scl: 13, look(t, k) {
  if (k.inside) return;
  // pale on the crown, where weather comes from; the sea has dried on it
  const [x, y, z] = k.p, n = noise(x * 26, y * 26, z * 26, 3), up = clamp(smooth(1.98, 2.1, y) * 0.55 + 0.35 * n + 0.4 * (k.form || 0));
  for (let i = 0; i < 3; i++) t.c[i] = lerp(t.c[i], CHALK[i], up * 0.35) * (1 - 0.35 * clamp(-(k.form || 0)) );
  t.rough = 0.95;
} };
const CLOTH = (o, d, side) => over(wool({ c: WOOL.c, worn: 0.6, dirt: 0.5, salt: 0.3, seed: 9 }), { look(t, x, y, z) {
  // the border runs out along both edges of each end
  const p = V.sub([x, y, z], o), w = V.dot(p, d), u = abs(V.dot(p, side)), n = noise(x * 60, y * 60, z * 60, 4), b = max(smooth(0.0045, 0.003, abs(u - 0.0125)), smooth(0.0085, 0.0065, abs(w - 0.15)));
  for (let i = 0; i < 3; i++) t.c[i] = lerp(t.c[i], RED[i] * (0.8 + 0.3 * n), b * 0.85);
} });
function knot() {
  const W = { paint: CLOTH(KNOT, [0, -1, 0], [0, 0, 1]), k: 0.005 }, G = [
    ball(KNOT, [0.0195, 0.0175, 0.0165], { ...W, bone: JAW, bump: (x, y, z) => 0.0024 * sin(x * 210 + y * 170), amp: 0.003 }), ring(V.add(KNOT, [0, 0, 0.003]), 0.0145, 0.0072, { to: V.norm([1, 0.3, 0.25]), ...W, k: 0.003, bone: JAW }),
  ];
  // its two ends, one longer. They lie on her breast
  for (const s of [1, -1]) {
    const a = V.add(KNOT, [s * 0.007, -0.005, 0.007]), b = V.add(KNOT, [s * 0.034, -0.05, 0.034]), c = V.add(KNOT, [s * 0.052, -0.115 - 0.012 * s, 0.05]), d = V.add(KNOT, [s * 0.06, -0.165 - 0.026 * s, 0.058]);
    const fold = (x, y, z) => 0.0016 * sin(x * 210 + 2 * noise(x * 30, y * 30, z * 30, 2)), E = { paint: CLOTH(a, V.norm(V.sub(d, a)), V.norm([1, 0.3 * s, 0.1])) };
    G.push(limb(a, b, [[0, 0.0095, 0.0072], [1, 0.0225, 0.0072]], { ...W, ...E, side: V.norm([1, 0.4 * s, 0]), bone: [[JAW, 0], [NECK, 1]], bump: fold, amp: 0.003 }), limb(b, c, [[0, 0.0225, 0.0068], [1, 0.0275, 0.006]], { ...W, ...E, k: 0.008, side: V.norm([1, 0.25 * s, 0.1]), bone: [[NECK, 0], [CHEST, 0.7]], bump: fold, amp: 0.003 }), limb(c, d, [[0, 0.0275, 0.006], [1, 0.0035, 0.0045]], { ...W, ...E, k: 0.008, side: V.norm([1, 0.25 * s, 0.1]), bone: CHEST, bump: fold, amp: 0.003 }));
  }
  return G;
}
export const fine = p => (p[2] > 0 ? 1.25 : 1);
export default () => {
  const g = laid();
  return join(
    g.mesh({ tris: 2500, tris2: 460, edge: 0.06, bones: bone, ...WOOL, hem: 0.008, stitch: false, slub: 1.2, wear: 0.5, damp: 0.55, dirt: false, salt: false, art: [check, borders], fray: false, lining: { c: [0.12, 0.135, 0.165], rough: 0.95 }}),
    make(new Group(knot().flat(9), { k: 0.004 }), { h: 0.0036, tris: 620, tris2: 140, name: 'vesper, the knot', edge: 0.04, hue: 0 }),
  );
};

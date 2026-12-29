// Vael's legs, in stockings knitted by her sister, and sea boots that were never a pair
import { Group, ball, bar, box, cut, limb, mirror, ring, rope } from '../../sdf.mjs';
import { join, make } from '../../mesh.mjs';
import { boot } from '../_parts.mjs';
import { BOOT, BRASS, HEMP, HIPS, IRON, LEG, NAVY, V, clamp, drowned, growth, lerp, noise, over, smooth, wool } from './_rig.mjs';
const { sin, cos, abs, max, min, hypot } = Math;

// hoops of two wools, for she ran out of the first
export const hose = (a, b, wide = 0.052) => over(drowned(wool({ knit: true, c: a, worn: 0.6, dirt: 0.6, seed: 6 })), { look(t, x, y, z) {
  const k = smooth(-0.06, 0.06, sin((y / wide) * Math.PI) + 0.1 * noise(x * 30, y * 30, z * 30, 3)), m = smooth(0.4, 0.05, y);
  for (let i = 0; i < 3; i++) t.c[i] = lerp(t.c[i], t.c[i] * (b[i] / a[i]), k * (1 - 0.6 * m));
} });
export function legs(o) {
  const L = [];
  for (const s of [1, -1]) {
    const b = LEG(s), w = o.w, f = ([x, y, z]) => [s * x, y, z];
    L.push([
      limb(f([0.09, 1.08, 0]), f([0.125, 0.58, 0.03]), [[0, 0.082 * w, 0.094 * w], [0.5, 0.068 * w, 0.075 * w], [0.85, 0.05 * w, 0.055 * w], [1, 0.047 * w, 0.053 * w]], { k: 0.03, paint: o.hose, bone: [[b.thigh, 0], [b.thigh, 0.8], [b.shin, 1.1]] }),
      ball(f([0.125, 0.585, 0.062]), [0.035 * w, 0.042 * w, 0.026 * w], { k: 0.03, paint: o.hose, bone: b.shin }),
      limb(f([0.125, 0.58, 0.03]), f([0.135, 0.12, -0.03]), [[0, 0.045 * w, 0.05 * w], [0.28, 0.049 * w, 0.058 * w], [1, 0.034 * w, 0.038 * w]], { k: 0.03, paint: o.hose, bone: b.shin }),
      // rolls where they have slid down
      ...[0.5, 0.47, 0.435].map((y, i) => ring(f([0.128, y, 0.018 - i * 0.004]), 0.05 * w - i * 0.001, 0.0065, { to: V.norm([s * 0.05, 1, 0.12 - 0.1 * i]), k: 0.008, paint: o.hose, bone: b.shin })),
      boot(f([0.135, 0.12, -0.04]), f([0.145, 0.035, 0.12]), { shin: b.shin, foot: b.foot, toe: b.toe, paint: o.boot, up: s > 0 ? o.up : o.up2, w: w * 1.02 }),
    ].flat(9));
  }
  return L;
}
// ───── breeches: her father's, blue once, cut off short and tied with string. They show when the coat flies open
const SERGE = over(drowned(wool({ c: [0.105, 0.125, 0.155], worn: 0.75, dirt: 0.5, seed: 9 })), {
  // creases run from the fork to the hip, and round the leg where it bends; a seam goes up the middle and down both legs
  fine: (x, y, z) => {
    const s = Math.sign(x) || 1, q = abs(x), fork = hypot(q * 0.8, y - 0.915), a = Math.atan2(y - 0.915, q), bend = noise(q * 9, y * 30, z * 7, 4 + s);
    return 0.0042 * sin(a * 13 + 2 * noise(x * 20, y * 20, z * 20, 5)) * smooth(0.02, 0.05, fork) * smooth(0.16, 0.07, fork) + 0.0042 * bend * smooth(0.95, 0.86, y) + 0.0012 * noise(x * 60, y * 60, z * 60, 6) - 0.002 * smooth(0.0035, 0.001, q) * smooth(0.8, 0.86, y);
  },
  look(t, x, y, z) {
    const u = x - 0.052, v = y - 0.985, e = max(abs(u + 0.006 * noise(v * 40, 1, 2, 3)) - 0.034, abs(v + 0.006 * noise(u * 40, 3, 1, 4)) - 0.031), on = z < -0.03 ? smooth(0.0015, -0.0015, e) : 0, along = abs(u) > abs(v) ? v : u, st = z < -0.03 ? smooth(0.0032, 0.0012, abs(e + 0.004)) * (abs((((along * 90) % 1) + 1) % 1 - 0.5) < 0.3 ? 1 : 0) : 0, seam = smooth(0.0035, 0.001, abs(x)) * smooth(0.8, 0.86, y);
    for (let i = 0; i < 3; i++) t.c[i] = lerp(lerp(lerp(t.c[i], [0.3, 0.255, 0.17][i] * (0.8 + 0.3 * noise(x * 50, y * 50, z * 50, 8)), on), [0.56, 0.5, 0.38][i], st), 0.02, seam * 0.6);
  },
});
const breeches = () => {
  const G = [ball([0, 1.03, -0.006], [0.126, 0.084, 0.1], { k: 0.04, paint: SERGE, bone: [[HIPS, 1]] })];
  for (const s of [1, -1]) {
    const b = LEG(s), f = ([x, y, z]) => [s * x, y, z];
    G.push(
      ball(f([0.058, 0.995, -0.045]), [0.064, 0.064, 0.054], { k: 0.035, paint: SERGE, bone: HIPS }),
      limb(f([0.08, 1.03, -0.006]), f([0.1115, 0.795, 0.0145]), [[0, 0.09, 0.101], [0.4, 0.083, 0.092], [0.72, 0.078, 0.085], [0.9, 0.074, 0.081], [1, 0.0655, 0.0725]], { k: 0.03, paint: SERGE, bone: [[HIPS, 0], [b.thigh, 0.4], [b.thigh, 1]] }),
      // the frill under the string
      limb(f([0.1112, 0.797, 0.0143]), f([0.1145, 0.77, 0.017]), [[0, 0.0655, 0.0725], [0.6, 0.067, 0.074], [1, 0.0695, 0.0765]], { k: 0.005, paint: SERGE, bone: b.thigh }),
      rope(Array.from({ length: 19 }, (_, i) => { const a = (i / 18) * Math.PI * 2 + 0.4; return f([0.1115 + 0.068 * sin(a), 0.794 + 0.004 * sin(a * 2 + s), 0.0145 + 0.075 * cos(a)]); }), 0.0034, { n: 30, k: 0.001, paint: HEMP({ r: 0.0034 }), bone: b.thigh }),
      ...[1, -1].map(e => rope([f([0.15, 0.795, 0.08]), f([0.155 + e * 0.008, 0.773, 0.088]), f([0.153 + e * 0.012, 0.741 - e * 0.009, 0.084])], [0.003, 0.0028, 0.0016], { n: 6, k: 0.001, paint: HEMP({ r: 0.003 }), bone: b.thigh })),
    );
  }
  return make(new Group(G.flat(9), { k: 0.004 }), { h: 0.0046, tris: 1500, tris2: 260, edge: 0.07, hue: 0, name: 'vael, breeches' });
};
export default () => {
  const wet = growth(BOOT, { amount: 0.4, barnacles: 0.5, weed: 0.5, size: 0.013, where: (x, y) => smooth(0.3, 0.05, y) });
  const both = legs({ w: 0.9, hose: hose([0.44, 0.3, 0.12], [0.07, 0.075, 0.09]), boot: wet, up: 0.27, up2: 0.19 });
  // straps round them, and an iron for climbing: she went up and down the ladder in the dark
  const kit = [];
  for (const s of [1, -1]) {
    const b = LEG(s);
    for (const y of s > 0 ? [0.31, 0.17] : [0.22, 0.14]) kit.push(ring([s * 0.133, y, -0.012 - (0.3 - y) * 0.06], 0.054, 0.0052, { to: V.norm([s * 0.04, 1, 0.1]), k: 0.002, paint: BOOT, bone: b.shin }), box([s * 0.133 + s * 0.051, y, 0.008], [0.004, 0.0105, 0.0095], 0.002, { paint: BRASS, k: 0.001, bone: b.shin }));
    for (const z of [0.045, 0.085]) kit.push(...[-0.022, 0, 0.022].map(x => bar([s * 0.14 + x, 0.012, z], [s * 0.14 + x, -0.006, z + 0.004], 0.0052, 0.002, { paint: IRON, k: 0.002, bone: b.foot })));
  }
  const o = { h: 0.0046, tris: 1600, tris2: 300, edge: 0.07, hue: 0 };
  return join(make(new Group([both[0], kit.slice(0, 10)].flat(9), { k: 0.006 }), { ...o, name: 'vael, left leg' }), make(new Group([both[1], kit.slice(10)].flat(9), { k: 0.006 }), { ...o, name: 'vael, right leg' }), breeches());
};

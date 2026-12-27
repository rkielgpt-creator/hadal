// Vael's legs, in stockings knitted by her sister, and sea boots that were never a pair
import { Group, ball, bar, box, cut, limb, mirror, ring, rope } from '../../sdf.mjs';
import { join, make } from '../../mesh.mjs';
import { boot } from '../_parts.mjs';
import { BOOT, BRASS, HIPS, IRON, LEG, NAVY, V, clamp, drowned, growth, lerp, noise, over, smooth, wool } from './_rig.mjs';
const { sin, cos, abs, max, min, atan2 } = Math;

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
  return join(make(new Group([both[0], kit.slice(0, 10)].flat(9), { k: 0.006 }), { ...o, name: 'vael, left leg' }), make(new Group([both[1], kit.slice(10)].flat(9), { k: 0.006 }), { ...o, name: 'vael, right leg' }));
};

// The opened chest: the breast cut down the middle and folded back in two doors, ribs and all, like the case of an organ; the skin hemmed with coarse
// stitches where it was cut; and in the wet dark behind them a small organ of tin with the lungs as its bellows (bone 38, which the game swells by 40%
// from its own point when it sings: nothing stands in their way).
import { Group, V, ball, bar, box, clamp, cut, fbm, lerp, limb, noise, rope, smooth } from '../../sdf.mjs';
import { make } from '../../mesh.mjs';
import { lead, stitches, over } from '../../matter.mjs';
import { B, P, SKIN, BONE, FLESH, LIGHT, LAY } from './frame.mjs';
import { CHEST } from './body.mjs';
const { abs, max, min, sin, cos, sqrt, PI } = Math, TAU = PI * 2;

export const fine = 1.5;
// dull tin, dented, white bloom in the hollows
const TIN = seed => lead({ bloom: 0.6, dents: 0.6, wear: 0.6, c: [0.5, 0.52, 0.52], seed });
// the lungs: pleated like the bellows of a harmonium, dark and wet
const LUNG = { c: [0.4, 0.2, 0.2], rough: 0.3, soft: 0.6, lay: LAY.membrane, scl: 8,
  bump: (x, y, z) => 0.0028 * sin(y * 330 + 1.5 * noise(x * 20, y * 4, z * 20, 3)),
  fine: (x, y, z) => 0.0004 * fbm(x * 120, y * 120, z * 120, 2, 4),
  look(t) {
    t.c = V.mul(V.lerp(t.c, [0.25, 0.1, 0.22], smooth(-0.2, 0.5, fbm(t.p[0] * 20, t.p[1] * 20, t.p[2] * 20, 2, 9))), 1 + 0.6 * min(0, t.edge) + 0.3 * max(0, t.edge));
  } };
// the front of the breast round the hollow
const breast = (x, y) => 0.094 - 1.7 * x * x - 0.5 * (y - 1.47) ** 2;
const THREAD = [0.13, 0.1, 0.07];

export function pipes() {
  const list = [], n = 6, tall = [0.104, 0.138, 0.162, 0.15, 0.124, 0.094];
  for (let i = 0; i < n; i++) {
    const x = (i - (n - 1) / 2) * 0.0205, r = 0.0084 + 0.0014 * sin(i * 2.4 + 1), y0 = 1.39 + 0.004 * sin(i * 1.9), z = 0.07 + 0.005 * cos(i * 1.3), T = TIN(20 + i), o = { paint: T, bone: 3, k: 0.0012, stiff: true }, top = y0 + tall[i];
    // foot, body, and the mouth: a flat cut into it with a lip above
    list.push(bar([x, y0 - 0.03, z], [x, y0, z], 0.0028, r, o), bar([x, y0, z], [x, top, z + 0.004 * sin(i * 3)], r, r, o));
    list.push(cut(box([x, y0 + 0.012, z + r + 0.001], [r * 0.66, 0.005, 0.0045], 0.0008, { paint: { ...LIGHT, glow: 0.8 } }), { k: 0.0008, bone: 3 }));
    list.push(box([x, y0 + 0.019, z + r - 0.0012], [r * 0.72, 0.0013, 0.0024], 0.0006, o));
    // the open end, and light in it
    list.push(ball([x, top + 0.0005, z + 0.004 * sin(i * 3)], [r * 0.78, 0.0022, r * 0.78], { paint: LIGHT, bone: 3, k: 0.0006 }));
  }
  // the stay across them, tied to each with wire, and the board they stand in
  list.push(box([0, 1.482, 0.0815], [0.064, 0.0042, 0.002], 0.001, { paint: TIN(31), bone: 3, k: 0.001, stiff: true }));
  list.push(box([0, 1.368, 0.066], [0.066, 0.0075, 0.014], 0.002, { paint: { c: [0.16, 0.1, 0.065], rough: 0.5, lay: 10, scl: 9 }, bone: 3, k: 0.001, stiff: true }));
  return list;
}

// one door of the breast: s +1 its left. It turns on the gristle at the side of the hollow and stands open, the ribs on its inside
function door(s) {
  const A = 0.86, dir = [s * sin(A), 0, cos(A)], inn = [-s * cos(A), 0, sin(A)], W = 0.05, H = 0.1, hx = 0.066, list = [];
  const at = (u, v, w = 0) => [s * hx + dir[0] * u * W + inn[0] * w, 1.468 + v * H, breast(hx, 1.468 + v * H) - 0.004 + dir[2] * u * W + inn[2] * w];
  const hide = SKIN(21 + (s > 0)), raw = FLESH(5, { c: [0.27, 0.085, 0.08] });
  // skin outside, meat inside
  const LEAF = { ...hide, look(t, x, y, z, own) {
    hide.look(t, x, y, z, own);
    const k = smooth(0.0, 0.5, V.dot(t.n, inn));
    if (k > 0) {
      const q = { ...t, c: raw.c.slice() };
      raw.look(q);
      t.c = V.lerp(t.c, q.c, k);
      t.rough = lerp(t.rough, 0.24, k);
    }
  } };
  list.push(ball(at(0.52, 0), [W * 0.6, H * 1.04, 0.0058], { to: [0, 1, 0], side: dir, paint: LEAF, bone: 3, k: 0.004 }));
  // five ribs, sawn through, each a little further open than the leaf that holds it
  for (let i = 0; i < 5; i++) {
    const v = 0.78 - i * 0.39, q = noise(i * 2.1, s * 3.7, 2, 4), reach = 1.22 + 0.2 * q - 0.3 * abs(v) * abs(v);
    list.push(rope([at(-0.12, v - 0.03, 0.004), at(0.3, v, 0.0062), at(0.75, v + 0.035, 0.0066), at(reach, v + 0.07 + 0.02 * q, 0.004 + 0.006 * q)], [0.0062, 0.0056, 0.0052, 0.0046], { n: 12, paint: BONE(), bone: 3, k: 0.0012 }));
  }
  // the hem: the cut edge rolled over and sewn down with whatever thread there was
  const edge = [];
  for (let i = 0; i <= 10; i++) { const v = -0.98 + i * 0.196; edge.push(at(0.52 + 0.58 * sqrt(max(0, 1 - v * v)), v, -0.003)); }
  list.push(rope(edge, 0.0048, { n: 28, paint: stitches(SKIN(23, { red: 0.9 }), { on: { round: 0.0048 }, every: 0.011, long: 0.012, r: 0.0013, thread: THREAD, kind: 'cross', seed: 3 + (s > 0) }), bone: 3, k: 0.0025 }));
  // the gristle it turns on
  for (let i = 0; i < 5; i++) list.push(ball(at(-0.02, 0.78 - i * 0.39 - 0.03, 0.002), [0.0075, 0.009, 0.0075], { paint: FLESH(4, { c: [0.52, 0.24, 0.2] }), bone: 3, k: 0.005 }));
  return list;
}

export default () => {
  const list = [];
  // above and below the doors the skin is only slit, and laced
  for (const [a, b] of [[0.28, 0.72], [1.28, 1.72]]) {
    const arc = [];
    for (let i = 0; i <= 12; i++) {
      const t = lerp(a, b, i / 12) * PI, x = 0.074 * cos(t), y = CHEST.c[1] + 0.12 * sin(t);
      arc.push([x, y, breast(x, y) + 0.001]);
    }
    list.push(rope(arc, 0.0058, { n: 26, paint: stitches(SKIN(24, { red: 0.9 }), { on: { round: 0.0058 }, every: 0.011, long: 0.013, r: 0.0013, thread: THREAD, kind: 'cross' }), bone: 3, k: 0.005 }));
  }
  list.push(...door(1), ...door(-1));
  // the light that comes from between the pipes
  list.push(ball([0, 1.455, 0.036], [0.036, 0.07, 0.008], { paint: { ...LIGHT, c: [0.28, 0.7, 0.64] }, bone: 3, k: 0.004 }));
  // the bellows: a lobe either side
  for (const s of [1, -1]) list.push(ball([s * 0.046, 1.455, 0.03], [0.018, 0.07, 0.019], { paint: LUNG, bone: 38, k: 0.003, amp: 0.004 }));
  list.push(...pipes());
  return make(new Group(list), { h: 0.003, tris: 2100, tris2: 340, hue: 0, melt: 0.02, name: 'the chest' });
};
export const bones = B;

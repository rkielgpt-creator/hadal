// The Mantle Fencer, Captain Sepp (src/foes/fencer.js): a cuttlefish in what is left of a captain. The mantle that hangs from his shoulders is his own.
//   fencer          all of him. His pieces are in ./fencer, painted onto one picture, fencerMap
//   fencerRig       his bones (./fencer/kit.mjs)
//   fencerBand0-4   the light in his skin, over the paint: every fifth band of colour is in the same mesh, so that they can run over him one after another
import { Group } from '../sdf.mjs';
import { join, make } from '../mesh.mjs';
import { parts } from '../parts.mjs';
import { DARK, FORM, GOLD, HAT, INDIGO, LAY, LINEN, LOW, PALE, PLUM, SHOE, TOP, armS, count, field, headS, lamp, lerp3, part, rig, trunk, unmark } from './fencer/kit.mjs';
import { joints } from './fencer/mantle.mjs';
import { ball, box, clamp, lerp, limb, rope, smooth } from './_parts.mjs';
const { cos, sin, abs, max, min, atan2, hypot, floor } = Math;

// ───── from far away nobody sees a button or a fold: there he is another, simpler shape
const skin = S => ({ c: [1, 1, 1], rough: 0.36, soft: 0.6, lay: LAY.skin, scl: 7, live: S, tone: (x, y, z) => {
  const f = part(S(x, y, z));
  return lerp3(DARK, PALE, smooth(0.0, 0.1, f) * smooth(0.48, 0.38, f));
} });
const SEEN = [], figure = () => {
  const arm = skin(armS), head = skin(headS), fat = FORM.map(([t, x, z]) => [t, x + 0.019, z + 0.019]), silk = { c: [0.72, 0.68, 0.6], rough: 0.7, lay: LAY.cloth, scl: 20 }, wool = { ...INDIGO, tone: (x, y, z) => {
    // open in front, with gold along the edges
    const a = abs(atan2(x, (z + 0.006) * 1.22)), e = lerp(0.6, 0.98, smooth(1.2, 1.0, y)) + 0.12 * smooth(1.42, 1.58, y), k = z > 0 ? smooth(e + 0.03, e - 0.03, a) : 0, g = smooth(0.14, 0.06, abs(a - e - 0.08));
    return lerp3(lerp3(INDIGO.tone(x, y, z), [0.45, 0.3, 0.1].map((q, i) => q / INDIGO.c[i]), g), [0.86, 0.79, 0.66].map((q, i) => q / INDIGO.c[i]), k);
  } };
  const body = [
    limb([0, 1.07, 0], [0, 0.99, -0.004], [[0, 0.112, 0.09], [1, 0.112, 0.094]], { paint: PLUM, k: 0.03, bone: 1 }),
    ...[1, -1].flatMap(s => {
      const b = s > 0 ? 14 : 18;
      return [
        limb([s * 0.077, 1.05, -0.004], [s * 0.125, 0.53, 0.028], [[0, 0.076, 0.09], [0.4, 0.075, 0.085], [0.8, 0.062, 0.069], [1, 0.055, 0.059]], { k: 0.03, paint: PLUM, bone: [[b, 0], [b, 0.8], [b + 1, 1.12]] }),
        limb([s * 0.125, 0.55, 0.028], [s * 0.135, 0.1, -0.036], [[0, 0.05, 0.054], [0.3, 0.05, 0.057], [0.75, 0.036, 0.039], [1, 0.033, 0.038]], { k: 0.006, paint: silk, bone: b + 1 }),
        limb([s * 0.135, 0.05, -0.08], [s * 0.147, 0.03, 0.18], [[0, 0.034, 0.045], [0.5, 0.036, 0.034], [1, 0.016, 0.02]], { side: [1, 0, 0], k: 0.02, paint: SHOE, bone: [[b + 2, 0.5], [b + 3, 0.85]] }),
      ];
    }),
    limb(LOW, TOP, fat, { paint: wool, k: 0.02, bone: trunk }),
    limb([0, 1.64, -0.018], [0, 1.82, -0.02], [[0, 0.084, 0.084], [0.4, 0.072, 0.075], [1, 0.055, 0.06]], { paint: LINEN, k: 0.02, bone: [[3, 0], [4, 0.6]] }),
    box([0, 1.6, 0.1], [0.055, 0.12, 0.018], 0.012, { paint: LINEN, k: 0.02, bone: 3 }),
    limb([-0.155, 1.63, -0.02], [-0.42, 1.36, -0.03], [[0, 0.06, 0.062], [0.4, 0.055, 0.059], [1, 0.039, 0.042]], { paint: arm, k: 0.02, bone: [[10, 0], [11, 0.24], [11, 0.85], [12, 1.15]] }),
    limb([-0.42, 1.36, -0.03], [-0.652, 1.092, 0.011], [[0, 0.039, 0.042], [0.26, 0.045, 0.047], [1, 0.024, 0.03]], { paint: arm, k: 0.018, bone: [[12, 0], [12, 0.8], [13, 1.08]] }),
    ball([-0.19, 1.67, -0.018], [0.066, 0.034, 0.06], { paint: GOLD, k: 0.01, bone: 10 }),
    limb([0.13, 1.62, -0.018], [0.42, 1.36, -0.03], [[0, 0.07, 0.073], [0.5, 0.058, 0.061], [1, 0.05, 0.052]], { paint: INDIGO, k: 0.04, bone: [[6, 0], [7, 0.28], [7, 0.85], [8, 1.15]] }),
    limb([0.42, 1.36, -0.03], [0.62, 1.13, 0.005], [[0, 0.05, 0.053], [0.5, 0.052, 0.055], [0.7, 0.066, 0.07], [0.95, 0.052, 0.055], [1, 0.03, 0.03]], { paint: INDIGO, k: 0.022, bone: 8 }),
  ];
  const face = [
    ball([0, 2.0, -0.02], [0.08, 0.1, 0.1], { paint: head, k: 0.01, bone: 5 }), ball([0, 1.95, 0.03], [0.07, 0.066, 0.08], { paint: head, k: 0.03, bone: 5 }),
    ...[1, -1].map(s => ball([s * 0.066, 1.983, 0.057], 0.031, { paint: { c: [0.7, 0.52, 0.2], rough: 0.2, lay: LAY.glass, scl: 5, glow: 0.4 }, k: 0.002, bone: 5 })),
    limb([0, 1.78, -0.02], [0, 1.92, -0.005], [[0, 0.05, 0.053], [1, 0.056, 0.063]], { paint: head, k: 0.02, bone: [[4, 0.2], [5, 0.9]] }),
    ...[1, -1].flatMap(s => {
      const f = ([x, y, z]) => [s * x, y, z], b = s > 0 ? 50 : 53, c = s > 0 ? 56 : 59, pale = { c: [0.58, 0.45, 0.37], rough: 0.32, soft: 0.6, lay: LAY.skin, scl: 9 };
      return [
        rope([f([0.01, 1.932, 0.1]), f([0.071, 1.92, 0.12]), f([0.13, 1.94, 0.098]), f([0.148, 1.99, 0.074])], [0.016, 0.0155, 0.011, 0.005], { n: 6, k: 0.006, paint: pale, bone: [[5, 0], [b, 0.12], [b + 1, 0.42], [b + 2, 0.72]] }),
        rope([f([0.02, 1.91, 0.09]), f([0.022, 1.82, 0.112]), f([0.006, 1.7, 0.106])], [0.02, 0.018, 0.005], { n: 4, k: 0.006, paint: pale, bone: [[5, 0], [c, 0.16], [c + 1, 0.45], [c + 2, 0.8]] }),
        limb([s * 0.089, 1.955, -0.066], [s * 0.089, 1.945, 0.02], [[0, 0.015, 0.03], [1, 0.015, 0.03]], { side: [1, 0, 0], paint: LINEN, k: 0.004, bone: 5 }),
      ];
    }),
  ];
  const c = [0, 2.062, -0.03], felt = { c: [0.08, 0.075, 0.1], rough: 0.92, lay: LAY.velvet, scl: 5, tone: (x, y, z) => lerp3([1, 1, 1], [5.5, 4, 1.2], smooth(2.1, 2.13, y) * smooth(0.1, 0.13, hypot(x, z + 0.03))) }, hat = [
    // one bowl and three points
    limb([0, 2.055, -0.03], [0, 2.145, -0.036], [[0, 0.1, 0.11], [0.7, 0.088, 0.096], [1, 0.045, 0.05]], { paint: felt, k: 0.01, bone: HAT }),
    field([c[0], c[1] + 0.03, c[2], 0.25], (x, y, z) => {
      const X = x - c[0], Z = (z - c[2]) / 1.1, r = hypot(X, Z), a = atan2(X, Z), k = (0.5 + 0.5 * cos(3 * a)) ** 1.35, t = clamp((r - 0.09) / lerp(0.04, 0.12, k));
      return max(abs(y - c[1] - t * lerp(0.085, 0.03, k)) - 0.012, r - 0.09 - lerp(0.038, 0.12, k)) * 0.6;
    }, { paint: felt, k: 0.01, bone: HAT }),
    rope([[0.12, 2.12, 0.07], [0.15, 2.21, 0.03], [0.17, 2.22, -0.07], [0.16, 2.18, -0.15]], [0.02, 0.026, 0.026, 0.012], { n: 5, k: 0.01, paint: { c: [0.72, 0.55, 0.51], rough: 0.6, lay: LAY.reef, scl: 14 }, bone: HAT }),
  ];
  const steel = { c: [0.76, 0.71, 0.64], rough: 0.3, soft: 0.4, lay: LAY.nacre, scl: 3.2 }, x = -0.723, y = 1.01, blade = [
    limb([x, y, 0.09], [x, y, 1.07], [[0, 0.006, 0.0145], [0.8, 0.005, 0.0105], [1, 0.0015, 0.002]], { side: [1, 0, 0], paint: steel, k: 0.002, bone: 13 }),
    ball([x, y - 0.012, 0.078], [0.056, 0.056, 0.012], { paint: { ...steel, c: [0.75, 0.55, 0.5] }, k: 0.004, bone: 13 }), limb([-0.645, 1.1, 0.01], [x, y, 0.02], [[0, 0.026, 0.032], [1, 0.034, 0.045]], { paint: arm, k: 0.01, bone: 13 }),
    ball([x, y, -0.075], 0.02, { paint: steel, k: 0.004, bone: 13 }),
  ];
  // each by itself, so that what is cut off him from afar comes off whole
  return [[body, 0.0125, 1350, 'the body from afar'], [face, 0.0075, 620, 'the face from afar'], [hat, 0.0095, 260, 'the hat from afar'], [blade, 0.0055, 260, 'the sword from afar']].map(([list, h, tris, name]) => {
    const m = make(new Group(list.flat(9), { k: 0.006 }), { h, tris, tris2: tris, name, touch: count(SEEN) });
    return Object.assign(m, { idx2: m.idx, idx: new Uint32Array(0) });
  });
};

// ───── the light in his skin: what lives, copied, a hair above itself
function light(m, S) {
  const out = {}, glow = (s, k) => (s === s && ((floor(s) % 5) + 5) % 5 === k ? lamp(s) : 0), each = { pos: 3, nrm: 3, col: 4, mat: 4, lay: 1, scl: 1, bi: 4, bw: 4, uv: 2 };
  for (let k = 0; k < 5; k++) {
    const q = Object.fromEntries(Object.keys(each).map(n => [n, []])), map = new Map(), at = v => {
      if (!map.has(v)) {
        map.set(v, map.size);
        for (const n in each) for (let i = 0; i < each[n]; i++) q[n].push(m[n][v * each[n] + i] + (n === 'pos' ? m.nrm[v * 3 + i] * 0.0012 : 0));
        q.mat[q.mat.length - 2] = glow(S[v], k);
      }
      return map.get(v);
    }, lit = idx => {
      const L = [];
      for (let i = 0; i < idx.length; i += 3) {
        const T = [idx[i], idx[i + 1], idx[i + 2]];
        if (max(...T.map(v => glow(S[v], k))) > 0.03) L.push(...T.map(at));
      }
      return Uint32Array.from(L);
    };
    const idx = lit(m.idx), idx2 = lit(m.idx2);
    out['fencerBand' + k] = { ...Object.fromEntries(Object.keys(each).map(n => [n, m[n].constructor.from(q[n])])), idx, idx2, map: m.map };
  }
  console.log('  the light in the bands: ' + Object.values(out).map(b => `${b.idx.length / 3} and ${b.idx2.length / 3}`).join(', ') + ' triangles');
  return out;
}
export default async () => {
  const { fencer, fencerMap } = await parts(import.meta.url, { fencer: ['./fencer/mantle.mjs', './fencer/coat.mjs', './fencer/head.mjs', './fencer/legs.mjs', './fencer/sword.mjs', './fencer/arms.mjs', './fencer/hat.mjs'] }, { name: 'fencerMap', size: 1024 });
  const near = unmark(fencer), far = figure(), m = join(fencer, ...far), S = Float32Array.from([...near, ...SEEN]);
  // the far figure has no picture
  m.uv = new Float32Array(m.lay.length * 2);
  m.uv.set(fencer.uv);
  m.map = 'fencerMap';
  delete m.ats;
  console.log(`  in all: ${m.idx.length / 3} and ${m.idx2.length / 3} triangles, ${m.lay.length} vertices`);
  return { fencer: m, fencerMap, fencerRig: rig(joints), ...light(m, S) };
};

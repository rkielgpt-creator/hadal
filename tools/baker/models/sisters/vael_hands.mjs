// Vael's hands, bare because her sister has the gloves, and the pole that lights a lamp, trims it, hooks it down and puts it out
import { Group, TAU, ball, bar, box, cut, drum, field, lathe, limb, ring, rope } from '../../sdf.mjs';
import { join, make } from '../../mesh.mjs';
import { ARM, BRASS, HEMP, IRON, NAIL, RIM, RUST, SKIN, STEEL, V, clamp, growth, hash, lerp, noise, over, smooth, wood } from './_rig.mjs';
import { GRIP, grasp } from './_grasp.mjs';
import { POLE } from './vael_chains.mjs';
const { sin, cos, abs, max, min, atan2, hypot, PI } = Math;

const RAW = (x, y, z) => smooth(0.05, 0.0, hypot(abs(x) - 0.728, y - 1.012) - 0.018) * 0.8;
const COLD = SKIN({ seed: 8, raw: RAW });
const R = 0.0158, G0 = GRIP(-1), at = d => [G0[0], G0[1], G0[2] + d];
// ash, turned grey, a notch for every night
const ASH = over(wood({ kind: 'drift', axis: 'z', worm: 0.35, checks: 0.5, wear: 0.7, c: [0.4, 0.31, 0.2], seed: 4 }), {
  fine: (x, y, z) => {
    const d = z - G0[2], a = atan2(x - G0[0], y - G0[1]), tally = d > 0.2 && d < 0.58 ? smooth(0.0016, 0.0006, abs((((d - 0.2) / 0.0085) % 1) - 0.5) * 0.0085) * smooth(0.65, 0.5, abs(a - 0.3)) * (((d - 0.2) / 0.0085) % 6 < 5 ? 1 : 0) : 0;
    return -0.0016 * tally;
  },
  look(t, x, y, z) {
    // black from the hand near the grip, and scorched toward the wick
    const d = z - G0[2], k = smooth(0.2, 0.05, abs(d)) * 0.5, b = smooth(0.72, 1.06, d + 0.05 * noise(x * 80, y * 80, z * 30));
    for (let i = 0; i < 3; i++) t.c[i] = lerp(t.c[i] * lerp(1, 0.6, k), [0.03, 0.024, 0.02][i], b * 0.8);
    t.rough = lerp(t.rough, 0.45, k);
  },
});
function pole() {
  const P = { bone: POLE, stiff: true }, G = [
    limb(at(-0.66), at(1.1), [[0, 0.0165, 0.0165], [0.4, R, R], [1, 0.0128, 0.0128]], { ...P, side: [1, 0, 0], paint: ASH, k: 0.002, bump: (x, y, z) => 0.0011 * noise(x * 50, y * 50, z * 8), amp: 0.002 }),
    // brass where it was mended
    ...[-0.645, -0.2, 0.62, 1.075].map((d, i) => lathe(at(d), [[0.0185, -0.024 - 0.01 * (i === 3)], [0.0195, -0.02], [0.018, 0], [0.0195, 0.02], [0.0185, 0.024 + 0.012 * (i === 3)]], 0.0022, { ...P, to: [0, 0, 1], paint: i & 1 ? RIM : BRASS, k: 0.002 })),
    ball(at(-0.675), 0.0235, { ...P, paint: BRASS, k: 0.005 }), limb(at(-0.68), at(-0.74), [[0, 0.011, 0.011], [1, 0.0025, 0.0025]], { ...P, paint: STEEL, k: 0.004 }),
  ];
  // tarred cord where she holds it, and a turn of red wool, for which gloves are missing
  for (const [from, to] of [[-0.13, 0.13], [0.36, 0.5]]) {
    const n = Math.round((to - from) / 0.0092);
    G.push(rope(Array.from({ length: n * 6 + 1 }, (_, i) => V.add(at(lerp(from, to, i / (n * 6))), [sin((i / 6) * TAU) * (R + 0.0022), cos((i / 6) * TAU) * (R + 0.0022), 0])), 0.0048, { ...P, n: n * 6, paint: HEMP({ r: 0.0048, tar: 0.6, seed: from > 0 ? 3 : 8 }), k: 0.0015 }));
  }
  // the pike that pricks up the wick: a leaf of steel with a barb
  G.push(limb(at(1.1), at(1.47), [[0, 0.0125, 0.0125], [0.12, 0.0105, 0.0105], [0.2, 0.024, 0.0088], [0.45, 0.021, 0.0068], [1, 0.0015, 0.0012]], { ...P, side: [0, 1, 0], paint: STEEL, k: 0.004 }));
  // the hook that takes a lamp down
  G.push(rope([at(1.1), V.add(at(1.17), [0.004, -0.052, 0]), V.add(at(1.175), [0.006, -0.098, 0]), V.add(at(1.135), [0.004, -0.135, 0]), V.add(at(1.08), [0, -0.128, 0]), V.add(at(1.056), [0, -0.092, 0])], [0.0115, 0.0105, 0.0098, 0.0088, 0.0068, 0.002], { ...P, n: 26, paint: IRON, k: 0.007 }));
  // the snuffer, on its arm above: a bell of brass, black inside
  const S = V.add(at(1.12), [0, 0.085, 0]);
  G.push(rope([at(1.085), V.add(at(1.07), [0, 0.045, 0]), V.add(at(1.1), [0, 0.085, 0])], [0.0085, 0.0075, 0.0075], { ...P, n: 8, paint: BRASS, k: 0.005 }));
  G.push(lathe(S, [[0.004, -0.018], [0.012, -0.006], [0.0195, 0.022], [0.0275, 0.06], [0.0365, 0.082]], 0.0026, { ...P, to: V.norm([0, 0.12, 1]), paint: BRASS, k: 0.003 }), ball(V.add(S, [0, -0.002, -0.026]), 0.0088, { ...P, paint: RIM, k: 0.003 }));
  // a rag, and a loop of spare wick
  G.push(rope([V.add(at(0.985), [0.013, -0.006, 0]), V.add(at(0.98), [0.02, -0.06, 0.006]), V.add(at(0.975), [0.012, -0.13, -0.004]), V.add(at(0.985), [0.024, -0.19, 0.01])], [0.007, 0.0085, 0.0075, 0.003], { ...P, n: 14, paint: { c: [0.55, 0.47, 0.33], rough: 0.95, lay: 5, scl: 12, look: (t, x, y) => { const k = smooth(0.9, 0.82, y) * 0.8; for (let i = 0; i < 3; i++) t.c[i] *= 1 - k; } }, k: 0.004 }));
  G.push(ring(at(0.985), 0.0185, 0.0052, { ...P, to: [0.1, 0.05, 1], paint: { c: [0.55, 0.47, 0.33], rough: 0.95, lay: 5, scl: 12 }, k: 0.003 }));
  return G;
}
export const wrists = (paint, o = {}) => [1, -1].map(s => limb([s * 0.575, 1.181, 0.0], [s * 0.668, 1.074, 0.01], [[0, 0.027 * (o.w || 1), 0.033 * (o.w || 1)], [0.6, 0.0235 * (o.w || 1), 0.03 * (o.w || 1)], [1, 0.024 * (o.w || 1), 0.031 * (o.w || 1)]], { side: [0.75, 0.65 * s, 0], paint, k: 0.012, bone: [[ARM(s).fore, 0], [ARM(s).fore, 0.35], [ARM(s).hand, 0.85]] }));
export const fine = () => 1.35;
export default () => {
  const build = { gaunt: 0.55, old: 0.9, skin: COLD, nails: NAIL, seed: 4, size: 0.205 };
  return join(
    make(new Group([wrists(COLD), grasp(1, 0.0165, build), grasp(-1, 0.0165, build)].flat(9), { k: 0.004 }), { h: 0.0032, tris: 2400, tris2: 360, name: 'vael, hands', edge: 0.03, hue: 0 }),
    make(new Group(pole().flat(9), { k: 0.003 }), { h: 0.0034, tris: 2200, tris2: 340, name: 'vael, pole', edge: 0.2, hue: 0 }),
  );
};

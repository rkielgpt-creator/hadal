// The same anchor broken off at the length of a forearm, and still in use. Both arms are left, so it guards well. He wound rope over the crack while there was still
// some blade to save, and it broke further on: a stepped, crystalline break, and one long splinter that points the way it went.
import { Group, V, TAU, box, lerp, rope, smooth, noise } from '../../sdf.mjs';
import { join } from '../../mesh.mjs';
import { coarse } from '../../strips.mjs';
import { n3 } from '../../matter.mjs';
import { PLATE, blade, crown, arm, hilt, settle, vein, BLADE, BAND, rimAt, bend, FULL } from './fluke.mjs';
import { ROPE, forge } from './frame.mjs';
const { abs, max, min, sin, cos } = Math;

export const fine = 1;
// where the iron ends, from the one edge to the other: in steps, and a tooth
const STEP = [[-0.06, 0.512], [-0.031, 0.53], [-0.027, 0.566], [-0.009, 0.578], [-0.004, 0.6], [0.012, 0.604], [0.0165, 0.632], [0.029, 0.6335], [0.033, 0.588], [0.05, 0.57], [0.06, 0.565]];
const end = (y, x) => { let i = 0; while (i < STEP.length - 2 && y > STEP[i + 1][0]) i++; const [a, b] = [STEP[i], STEP[i + 1]]; return lerp(a[1], b[1], smooth(a[0], b[0], y)) + 0.0035 * n3(y * 210, x * 180, 1, 4) - 0.25 * abs(x); };
export default () => {
  const iron = new Group([blade({ paint: BLADE }, { end }), ...crown(), ...arm(1, true), ...arm(-1, true)], { k: 0.0008 });
  iron.list.push(box([0, 0, 0.1865], [0.0225, 0.0535, 0.0088], 0.004, { paint: PLATE(208, { wear: 0.8 }), k: 0.0012 }), box([0, 0, 0.208], [0.0205, 0.0515, 0.0062], 0.0035, { paint: BAND, k: 0.0012 }),
    ...settle(iron, [[0.05, 0.126, 1, 0.0098], [0.074, 0.14, 1, 0.0074], [-0.05, 0.13, 1, 0.0105], [-0.075, 0.142, 1, 0.0078], [-0.1, 0.152, 1, 0.006], [-0.045, 0.13, -1, 0.0095], [-0.07, 0.14, -1, 0.0068], [0.095, 0.15, -1, 0.0085], [0.03, 0.145, 1, 0.006]]));
  // eleven turns of line over the crack, not one quite like the last, and the end tucked under
  const LINE = ROPE(211, { r: 0.0063, c: [0.52, 0.46, 0.35], fray: 0.95, wet: 0.5 }), turns = Array.from({ length: 11 }, (_, i) => {
    const z = 0.2275 + i * 0.0119, e = rimAt(z, 1) + 0.0045, x = 0.0205 - i * 0.0002;
    return rope(Array.from({ length: 13 }, (_, k) => { const f = (k / 12) * TAU + 0.3 * i; return [bend(z) + x * Math.sign(sin(f)) * abs(sin(f)) ** 0.6, e * Math.sign(cos(f)) * abs(cos(f)) ** 0.75, z + 0.0026 * sin(f + i) + 0.0018 * noise(f, i * 3, 1, 5)]; }), 0.0062, { n: 26, paint: LINE, k: 0.0008 });
  });
  const coil = new Group([...turns, rope([[0.0245, -0.03, 0.352], [0.029, -0.004, 0.338], [0.0295, 0.02, 0.31], [0.0275, 0.03, 0.286]], 0.006, { n: 12, paint: LINE, k: 0.0008 }), rope([[0.0245, -0.03, 0.352], [0.027, -0.05, 0.362], [0.022, -0.068, 0.357], [0.018, -0.089, 0.365]], [0.006, 0.0058, 0.0058, 0.0072], { n: 10, paint: LINE, k: 0.0008 })], { k: 0.0008 });
  const hand = new Group(hilt(), { k: 0.0008 });
  return join(
    forge(iron, { name: 'stub', h: 0.0034, tris: 880, tris2: 170, shade: new Group([hand, coil], { k: 0.0008 }), ao: 0.12 }),
    coarse(forge(coil, { name: 'coil', h: 0.003, tris: 480, tris2: 80, shade: iron, ao: 0.12 }), 0.026, 70),
    forge(hand, { name: 'hilt', h: 0.0028, tris: 400, tris2: 60, shade: iron, ao: 0.12 }),
    vein(0.352, 0.598, 4),
  );
};

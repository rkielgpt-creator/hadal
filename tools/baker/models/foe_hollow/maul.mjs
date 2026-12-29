// The maul: a whole anchor, carried by its shank and used as a hammer by the only one of them who can. Cast in sand by somebody in a hurry: seams down both sides, a
// foundry mark, blow holes. The crown has been driven flat by what it hit; one palm is chipped. Nothing here is thin.
// It strikes at z 1.031; the fist is at 0, the other hand at -.24.
import { Group, V, TAU, ball, bar, box, clamp, cut, drum, field, hash, lerp, limb, noise, plate, ring, rope, smooth } from '../../sdf.mjs';
import { join } from '../../mesh.mjs';
import { cuts, engrave, f3, growth, n3, over, shelter } from '../../matter.mjs';
import { TRIM, forge } from './frame.mjs';
import { PLATE, EDGE, GRIP, BROKEN, link, settle } from './fluke.mjs';
const { abs, max, min, sin, cos, sqrt, floor, hypot } = Math;

export const fine = 0.95;
const CAST = PLATE(221, { cast: true, rust: 0.55, pits: 1, wear: 1, c: [0.33, 0.335, 0.35] });
// the parting line of the mould, never dressed: a ragged fin of iron in the plane of the arms
const HEAD = over(growth(CAST, { weed: 0.45, barnacles: 1, crust: 0.4, worms: 0.4, size: 0.011, seed: 17, where: (x, y, z) => smooth(0.05, 0.16, abs(y)) * smooth(0.98, 0.9, z) * smooth(-0.02, 0.03, x) * (0.65 + 0.5 * n3(x * 24, y * 24, z * 24, 3)) }), {
  fine: (x, y, z) => 0.0017 * smooth(0.0028, 0.0006, abs(x + 0.0012 * n3(y * 40, z * 40, 1, 5))) * smooth(-0.3, 0.2, n3(y * 22, z * 22, 2, 6) + 0.15) - 0.0016 * smooth(0.0035, 0.001, hypot(((y * 21) % 1 + 1) % 1 - 0.5, ((z * 19) % 1 + 1) % 1 - 0.5) / 20) - 0.0005 * cuts(x * 9, y * 9, z * 9, 71, 0.7, 0.02),
  look(t, x, y, z) {
    // its face is bright from work, and dished
    const k = smooth(0.985, 1.022, z + 0.01 * f3(x * 30, y * 30, z * 30, 7)), r = smooth(0.05, 0.4, f3(x * 26, y * 26, z * 26, 8));
    t.c = V.lerp(t.c, V.lerp([0.62, 0.61, 0.6], [0.35, 0.2, 0.12], r), k * 0.8); t.rough = lerp(t.rough, 0.34 + 0.4 * r, k * 0.8); t.metal = lerp(t.metal, 1 - 0.6 * r, k * 0.8);
  },
});
const HAFT = PLATE(222, { rust: 0.6, pits: 0.9, wear: 0.7, hammer: 0.9 });
export default () => {
  const I = { paint: HEAD, k: 0.016 };
  const arm = s => {
    const P = [[0, 0.03, 0.952], [0, 0.098, 0.944], [0, 0.166, 0.912], [0, 0.222, 0.858], [0, 0.26, 0.79], [0, 0.279, 0.716]].map(([x, y, z]) => [x + s * 0.006 * (y / 0.28) ** 2, s * y, z + (s < 0 ? 0.008 * (y / 0.28) ** 2 : 0)]);
    const chip = s > 0 ? [[-0.062, -0.06], [0.058, -0.062], [0.071, -0.034], [0.066, -0.004], [0.05, 0.03], [0.034, 0.064], [0.012, 0.1], [0, 0.118], [-0.014, 0.1], [-0.026, 0.074], [-0.03, 0.05], [-0.048, 0.044], [-0.056, 0.02], [-0.071, -0.028]] : [[-0.06, -0.06], [0.03, -0.062], [0.038, -0.044], [0.058, -0.04], [0.071, -0.024], [0.065, 0.006], [0.049, 0.038], [0.029, 0.078], [0.009, 0.108], [-0.011, 0.104], [-0.031, 0.068], [-0.054, 0.018], [-0.071, -0.03]];
    return [rope(P, [0.047, 0.045, 0.0395, 0.0335, 0.0265, 0.0135], { n: 18, ...I }),
      // the palm, a shield of iron as thick as a thumb, with a rib down its back
      plate([0, s * 0.236, 0.792], chip.map(([a, b]) => [a, b]), (x, y) => 0.0165 - 0.007 * smooth(0.028, 0.07, abs(x)) - 0.0045 * smooth(0.04, 0.115, y), { F: [[1, 0, 0], [0, s * 0.42, -0.9075], [0, 0.9075 * 1, s * 0.42]], round: 0.0026, bow: (x, y) => -s * 2.6 * x * x, paint: HEAD, k: 0.006 })];
  };
  const head = new Group([
    // the crown: a block, waisted behind, its face spread by blows
    box([0, 0, 0.958], [0.047, 0.062, 0.046], 0.018, { paint: HEAD, k: 0.01 }),
    field([0, 0, 0.993, 0.09], (x, y, z) => { const e = hypot(x / 0.92, y) - lerp(0.052, 0.0655, smooth(0.97, 1.022, z)) - 0.004 * n3(Math.atan2(y, x) * 2.2, z * 60, 1, 4), f = max(z - 1.031 + 0.0055 * smooth(0.055, 0, hypot(x, y)) - 0.0035 * n3(x * 34, y * 34, 1, 5), 0.955 - z); return (min(max(e + 0.004, f + 0.004), 0) + hypot(max(e + 0.004, 0), max(f + 0.004, 0)) - 0.004) * 0.85; }, { paint: HEAD, k: 0.008 }),
    // a corner has flown off the face
    cut(box([0.058, 0.047, 1.036], [0.03, 0.03, 0.022], 0.002, { to: [0.5, 0.62, -0.6], side: [0.7, -0.6, 0], bump: (x, y, z) => 0.004 * noise(x * 90, y * 90, z * 90, 3), amp: 0.008, paint: BROKEN, k: 0.002 })),
    ...arm(1), ...arm(-1),
    // the socket, wedged and pinned to the haft
    limb([0, 0, 0.93], [0, 0, 0.8], [[0, 0.043], [0.35, 0.036], [0.85, 0.0315], [1, 0.0335]], { paint: HEAD, k: 0.012 }),
    bar([-0.0415, 0, 0.862], [0.043, 0, 0.862], 0.0088, 0.0082, { paint: EDGE(223), k: 0.0012 }),
    ring([0, 0, 0.803], 0.0305, 0.0072, { to: [0, 0, 1], side: [1, 0, 0], paint: HAFT, k: 0.002 }),
  ], { k: 0.0008 });
  head.list.push(...settle(head, [[0.13, 0.935, 1, 0.0135], [0.16, 0.918, 1, 0.0105], [0.142, 0.9, 1, 0.0085], [-0.12, 0.94, 1, 0.0125], [-0.15, 0.925, 1, 0.0092], [-0.19, 0.885, 1, 0.0115], [0.2, 0.87, 1, 0.0088], [0.15, 0.925, -1, 0.0095]]));
  const haft = new Group([
    limb([0, 0, -0.41], [0, 0, 0.83], [[0, 0.0178], [0.3, 0.0172], [0.6, 0.0195], [1, 0.0235]], { paint: HAFT, k: 0.0012 }),
    // shrunk-on collars, where a stock once was
    ...[[0.18, 0.0265, 0.011], [0.2075, 0.0245, 0.006], [0.46, 0.0275, 0.012], [0.6875, 0.0295, 0.0125], [0.715, 0.0265, 0.006]].map(([z, r, h], i) => drum([0, 0, z], r, h, 0.0035, { to: [0.02 * (i % 2), 0.03, 1], side: [1, 0, 0], paint: i === 2 ? TRIM(224, { green: 0.7 }) : HAFT, k: 0.0012 })),
    // where hands go: hide over cord
    limb([0, 0, -0.335], [0, 0, 0.125], [[0, 0.0186], [0.12, 0.0198], [0.3, 0.0188], [0.55, 0.0182], [0.72, 0.0192], [1, 0.0198]], { paint: GRIP, k: 0.0008 }),
    ball([0, 0, -0.416], [0.0165, 0.0215, 0.0185], { paint: HAFT, k: 0.005 }), ring([0, 0, -0.4385], 0.0235, 0.0062, { to: [1, 0.15, 0], side: [0, 1, 0], paint: EDGE(225, { wear: 1 }), k: 0.0015 }),
    link([0.002, -0.0135, -0.4605], 0.0165, 0.0105, 0.0038, [0.15, -0.85, -0.5], [1, 0.1, 0.1], { paint: EDGE(226, { rust: 0.6 }) }),
  ], { k: 0.0008 });
  return join(
    forge(head, { name: 'maul', h: 0.0046, tris: 1180, tris2: 235, shade: haft, ao: 0.15 }),
    forge(haft, { name: 'haft', h: 0.0032, tris: 620, tris2: 120, shade: head, ao: 0.12 }),
  );
};

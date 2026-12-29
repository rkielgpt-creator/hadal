// What is left of his line once it has parted: a forearm's length of tarred hemp hanging from the belt behind his right hip, whipped with twine where somebody still
// hoped, and below that three strands gone to yarns. All of it moves with bone 25.
import { Group, TAU, V, ball, hash, lerp, noise, rope, smooth } from '../../sdf.mjs';
import { make } from '../../mesh.mjs';
import { f3, hemp, n3, over } from '../../matter.mjs';
const { sin, cos, floor, abs } = Math;

export const mm = 0.8;
const bone = 25, R = 0.0122, LINE = hemp({ r: R, tar: 0.42, salt: 0.55, wet: 0.35, fray: 0.8, seed: 51, c: [0.5, 0.405, 0.275] }), STRAND = hemp({ r: 0.0058, strands: 4, tar: 0.25, salt: 0.6, fray: 1, seed: 52, c: [0.54, 0.45, 0.31] }), YARN = hemp({ r: 0.0028, strands: 2, tar: 0.1, salt: 0.5, fray: 1, seed: 53, c: [0.6, 0.51, 0.36] });
// pale and washed out toward the ends
const spent = p => over(p, { look(t, x, y, z) {
  const k = smooth(0.9, 0.83, y + 0.012 * f3(x * 60, y * 60, z * 60, 54));
  t.c = [0, 1, 2].map(i => lerp(t.c[i], [0.66, 0.6, 0.47][i] * (1 + 0.14 * n3(x * 500, y * 90, z * 500, 55)), k * 0.28));
} });
const TWINE = over(hemp({ r: 0.0135, strands: 1, lay: 0.0034, tar: 0.7, salt: 0.3, fray: 0.2, seed: 56, c: [0.34, 0.26, 0.17] }), {});
export default function () {
  const top = [-0.0905, 1.0535, -0.19], P = [top, [-0.0915, 1.03, -0.1975], [-0.0935, 0.99, -0.2035], [-0.0965, 0.95, -0.2045], [-0.0985, 0.915, -0.2015], [-0.0992, 0.884, -0.2]], end = P[P.length - 1];
  const list = [
    rope(P, [R * 0.96, R, R, R * 0.98, R, R * 1.02], { n: 16, paint: LINE, bone, k: 0.002 }),
    // the seizing that holds it to the belt, and the whipping
    rope([[-0.0903, 1.0525, -0.1885], [-0.0912, 1.034, -0.196]], 0.0144, { n: 3, paint: TWINE, bone, k: 0.001 }),
    rope([[-0.0984, 0.918, -0.2018], [-0.099, 0.892, -0.2002]], [0.0138, 0.0142], { n: 3, paint: TWINE, bone, k: 0.001 }),
  ];
  // the strands, and the yarns they have gone to: lank with water, no two of a length
  for (let s = 0; s < 3; s++) {
    const a = (s / 3) * TAU + 0.5, at = (l, y, w = 0) => [end[0] + cos(a) * l - sin(a) * w, end[1] + y, end[2] + sin(a) * l + cos(a) * w], turn = 0.005 * (s - 1);
    list.push(rope([at(0.0035, 0.006), at(0.0062, -0.01, 0.003), at(0.0085, [-0.03, -0.021, -0.026][s], 0.004 + turn)], [0.0064, 0.0058, 0.004], { n: 5, paint: spent(STRAND), bone, k: 0.0014 }));
    for (let i = 0; i < 4; i++) {
      const h = k => hash(s, i, k, 6), b = a + (i - 1.5) * 0.62 + 0.4 * (h(5) - 0.5), l = lerp(0.008, 0.0275, h(0) ** 1.4), y = lerp(-0.047, -0.0635, h(1)), q = (r, yy, w = 0) => [end[0] + cos(b) * r - sin(b) * w, end[1] + yy, end[2] + sin(b) * r + cos(b) * w];
      list.push(rope([at(0.0075, -0.014, 0.003), q(lerp(0.0095, l, 0.3), -0.028, 0.003 * (h(2) - 0.5)), q(lerp(0.01, l, 0.85), lerp(-0.028, y, 0.55), 0.007 * (h(3) - 0.5)), q(l, y, 0.016 * (h(4) - 0.5))], [0.0026, 0.0021, 0.0017, 0.0007], { n: 7, paint: spent(YARN), bone, k: 0.0009 }));
    }
  }
  return make(new Group(list), { h: 0.0017, tris: 1000, tris2: 240, hue: 0, ao: 0.05, melt: 0, name: 'lineend' });
}

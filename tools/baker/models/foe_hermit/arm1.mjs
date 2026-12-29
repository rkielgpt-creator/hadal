// The second arm: somebody chained him to something once. He took the wall along for a while. The shackle has rusted shut on the wrist, three links hang from it.
import { part, places, round } from './arm.mjs';
import { smooth, mixc, n3, V, IRON, forge, hard, clamp } from './frame.mjs';
import { ball, bar, box, field, ring, rope, Group } from '../../sdf.mjs';
import { coarse } from '../../strips.mjs';
const { sin, cos, abs, max, min, hypot, sqrt, PI } = Math, P = places(1), T0 = 0.875, AT = P.Lf * T0;
export { fine } from './arm.mjs';
export default () => part(1, {
  look(t, x, y, z, f, s, { g, m }) {
    const d = f - AT, run = n3(round(P, x, y, z)[0] * 5, f * 3, 1, 211);
    mixc(t, [0.42, 0.2, 0.1], smooth(-0.045, -0.01, d) * smooth(0.3, 0.02, d - 0.12 * run) * 0.62 * (0.75 + 0.5 * m), 0.6);
    mixc(t, [0.4, 0.12, 0.1], smooth(0.04, 0.022, abs(d) + 0.006 * m) * 0.75, 0.3);
  },
  with(Q, SK, H, g) {
    const I = hard(IRON(212, { rust: 0.95, pits: 1, wear: 0.35 }), P.fore), c = P.fp(T0, 0.006, -0.004), F = P.FF, at = (a, h, r) => V.add(V.mad(c, F[1], h), V.add(V.mul(F[0], sin(a) * r), V.mul(F[2], cos(a) * r)));
    const cuff = field([...c, 0.09], (x, y, z) => { const p = [x - c[0], y - c[1], z - c[2]], u = V.dot(p, F[0]) / 1.12, v = V.dot(p, F[2]), h = V.dot(p, F[1]) + 0.06 * u; return max(abs(hypot(u, v) - 0.0565) - 0.0062, abs(h) - 0.0185) + 0.0012 * n3(x * 60, y * 60, z * 60, 213); }, { ...I, k: 0.0015 }), S = [cuff];
    // its two lugs with the bolt through them, the hinge opposite, and what is left of the chain
    for (const h of [-0.0085, 0.0085]) S.push(box(at(-PI / 2 - 0.35, 0, 0.073), [0.013, 0.0165, 0.0058], 0.002, { F: [at(-PI / 2 - 0.35, 0, 1).map((v, i) => v - c[i]), F[1], V.cross(at(-PI / 2 - 0.35, 0, 1).map((v, i) => v - c[i]), F[1])], ...I }));
    S.push(bar(at(-PI / 2 - 0.35 - 0.24, 0, 0.076), at(-PI / 2 - 0.35 + 0.24, 0, 0.076), 0.0068, 0.0068, I), bar(at(1.35, -0.021, 0.069), at(1.35, 0.021, 0.069), 0.0088, 0.0088, I));
    let p = V.add(at(PI, 0.004, 0.069), [0, -0.006, 0]);
    S.push(ring(at(PI, 0, 0.069), 0.0165, 0.0052, { to: F[0], ...I }));
    for (let i = 0; i < 3; i++) { const q = V.add(p, V.add([0, -0.04, 0], V.mul(P.R, 0.007 + 0.004 * i))), side = i % 2 ? P.T : V.add(V.mul(P.T, 0.5), V.mul(P.R, 0.86)), d = V.norm(V.sub(q, p)), m = V.lerp(p, q, 0.5), w = V.norm(V.sub(side, V.mul(d, V.dot(side, d)))), L = [[0, 1], [0.7, 0.72], [1, 0], [0.7, -0.72], [0, -1], [-0.7, -0.72], [-1, 0], [-0.7, 0.72], [0, 1]].map(([a, b]) => V.add(V.mad(m, w, a * 0.0135), V.mul(d, b * 0.0275))); S.push(rope(L, 0.0053, { n: 16, ...I, k: 0.0005 })); p = V.add(q, [0, -0.001, 0]); }
    return [coarse(forge(new Group(S, { k: 0.0012 }), { name: 'shackle', h: 0.0029, tris: 420, tris2: 100, reach: 0.005, shade: g }), 0.018, 100)];
  },
});

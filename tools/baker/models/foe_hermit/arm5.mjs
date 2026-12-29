// The sixth arm he uses least. It has stood in one place so long that barnacles have settled on the knuckles and round the elbow.
import { part, places } from './arm.mjs';
import { smooth, mixc, n3, V, forge, hard } from './frame.mjs';
import { ball, bar, cut, land, hash, Group } from '../../sdf.mjs';
import { barnacle, spot } from '../../matter.mjs';
import { coarse } from '../../strips.mjs';
const P = places(5);
export { fine } from './arm.mjs';
export default () => part(5, {
  look(t, x, y, z, f, s, { g, m, e }) { const q = spot(x * 26, y * 26, z * 26, 251) + 0.12 * g; mixc(t, [0.6, 0.58, 0.49], smooth(0.4, 0.3, q) * smooth(0.24, 0.1, e + 0.05 * m) * 0.75, 0.9); },
  with(Q, SK, H, g) {
    const S = [], h = (i, n) => hash(i, n, 9, 252), put = (p, out, r, bone, i) => {
      const q = land(g, p, out, 0.12), n = V.norm(V.add(out, V.mul([h(i, 1) - 0.5, h(i, 2) - 0.5, h(i, 3) - 0.5], 0.7)));
      S.push(bar(V.mad(q, n, -r * 0.25), V.mad(q, n, r * 0.95), r * 1.05, r * 0.52, { ...hard(barnacle({ size: r * 2, seed: 260 + i, c: [0.61, 0.57, 0.49] }), bone), k: 0.0015 }), cut(ball(V.mad(q, n, r * 1.42), [r * 0.42, r * 0.62, r * 0.36], { to: n, k: 0.0008, bone, paint: { c: [0.05, 0.045, 0.04], rough: 0.95, lay: 2, scl: 16 } })));
    };
    // round the elbow, not on top of it: there it is rubbed off
    for (let i = 0; i < 13; i++) { const a = i * 2.4 + h(i, 4), r = 0.075 + 0.05 * h(i, 5), out = V.norm(V.add(V.mul(P.Po, 0.35), V.add(V.mul(P.T, Math.sin(a)), V.mul(P.Yf, Math.cos(a) * 0.45)))), c = V.add(V.mad(P.E, P.Yf, 0.05 + 0.13 * h(i, 6)), V.mul(out, r)); put(c, out, 0.0095 + 0.012 * h(i, 7) ** 2, P.fore, i); }
    const Z = H.F[2]; [0.152, 0.049, -0.055, -0.158].forEach((x, j) => { for (let i = 0; i < 3; i++) put(H.at(x + 0.09 * (h(j * 5 + i, 8) - 0.5), 0.5 - 2.6 * (x - 0.045) ** 2 + 0.11 * (h(j * 5 + i, 9) - 0.6), 0.03), Z, 0.008 + 0.0085 * h(j * 5 + i, 10), P.hand, 20 + j * 5 + i); });
    return [coarse(forge(new Group(S, { k: 0.001 }), { name: 'barnacles on him', h: 0.0033, tris: 420, tris2: 100, reach: 0.005 }), 0.022, 100)];
  },
});

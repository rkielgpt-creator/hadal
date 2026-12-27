// The mouth he swore to keep shut, as far as it is hard or hangs from it: gums, a man's teeth pushed outward by what has grown through them, and the cord it was sewn
// shut with. Tarred twine, eleven stitches; nine have torn out. The holes have healed round.
import { V, clamp, lerp, smooth, TAU, mixc, n3, f3, over, forge, hard } from './frame.mjs';
import { hash, ball, limb, rope, ring, Group } from '../../sdf.mjs';
import { join } from '../../mesh.mjs';
import { hemp } from '../../matter.mjs';
import { tooth } from '../../anatomy.mjs';
import { coarse } from '../../strips.mjs';
import { MOUTH, lipAt, BODY, weigh, pull } from './trunk.mjs';
const { sin, cos, abs, max, min, floor, hypot, sqrt, PI } = Math;
export const fine = 1.5;

export default () => {
  const { c, d, up } = MOUTH, GUM = over(BODY, { look(t, x, y, z) { const m = n3(x * 60, y * 60, z * 60, 181); mixc(t, [0.56, 0.2, 0.21], 0.85, 0.16); mixc(t, [0.33, 0.07, 0.1], smooth(0.1, 0.5, m) * 0.6); } }), TOOTH = tooth({ c: [0.72, 0.62, 0.43], rot: 0.55 }), G = [], N = 26;
  const gumAt = (f, r = 0.8, out = -0.012) => lipAt(f, out, r);
  G.push(rope(Array.from({ length: 33 }, (_, i) => gumAt((i / 32) * TAU)), t => 0.0165 + 0.002 * sin(t * TAU * N), { n: 52, paint: { ...GUM, lay: 15 }, bone: 20, k: 0.004 }));
  // upper teeth and lower teeth, incisors in the middle, and the broad ones pushed out round the corners. Some have gone, one is broken
  for (let i = 0; i < N; i++) {
    const h = n => hash(i, n, 6, 182) - 0.5, f = ((i + 0.5) / N) * TAU + 0.05 * h(1);
    if (h(2) > 0.4 && i > 2) continue;
    const mid = min(abs(sin(f)), 1), front = 1 - mid, lower = cos(f) < 0, w = lerp(lower ? 0.0098 : 0.0135, 0.0125, mid) * (1 + 0.2 * h(3)), p = gumAt(f, 0.79, 0), q = gumAt(f, 1.0, 0), out = V.norm(V.sub(q, p)), l = lerp(0.043, 0.03, mid) * (1 + 0.35 * h(4)) * (i === 4 ? 0.45 : 1);
    // they stood across the opening once; the tongue has leaned them forward and apart
    const dir = V.norm(V.add(V.add(V.mul(d, 0.92), V.mul(out, 0.18 + 0.5 * h(5))), V.mul(V.cross(d, out), 0.45 * h(6)))), side = V.norm(V.cross(d, out));
    G.push(limb(V.mad(p, dir, -0.012), V.mad(p, dir, l), [[0, w * 0.72, w * 0.66], [0.35, w * 0.9, w * 0.72], [0.8, w, w * 0.46], [1, w * 0.9, w * 0.24]], { side, ...hard(TOOTH, 20), k: 0.0015 }));
  }
  const teeth = forge(new Group(G, { k: 0.003 }), { name: 'gums and teeth', h: 0.0034, tris: 860, tris2: 180, reach: 0.006 });
  // ── the stitches
  const TAR = hemp({ r: 0.0046, strands: 3, lay: 0.026, tar: 0.95, fray: 0.5, c: [0.2, 0.15, 0.1], seed: 183 }), S = { paint: TAR, bone: 20, k: 0.0015 }, C = [], HOLE = { paint: over(BODY, { look(t) { mixc(t, [0.6, 0.34, 0.33], 0.5, 0.2); } }), bone: 20, k: 0.006 };
  for (let i = 0; i < 11; i++) {
    const x = (i - 5) / 5, fu = 1.33 * x, fl = PI - 1.33 * x, h = n => hash(i, n, 7, 184) - 0.5, a = lipAt(fu, 0.012, 1.2), b = lipAt(fl, 0.012, 1.24), down = [0, -1, 0];
    // a healed eyelet above and below
    C.push(ring(a, 0.0095, 0.0045, { to: d, ...HOLE }), ring(b, 0.01, 0.005, { to: d, ...HOLE }));
    const thread = (p, n, len, bend) => { const e = V.norm(V.add(V.mul(d, 0.5), n)), L = [V.mad(p, d, -0.016), V.mad(p, d, 0.006), V.add(V.mad(p, e, 0.024), [bend * 0.3, 0, 0]), V.add(V.mad(p, e, 0.03), [bend, -len * 0.5, 0.008]), V.add(V.mad(p, e, 0.026), [bend * 1.2, -len, 0.0])]; C.push(rope(L, [0.0044, 0.0044, 0.0043, 0.0041, 0.0048], { n: 12, ...S })); for (const s of [-1, 1]) C.push(rope([L[4], V.add(L[4], [s * 0.005, -0.012, 0.002]), V.add(L[4], [s * 0.0075, -0.026, s * 0.003])], [0.0026, 0.0022, 0.0013], { n: 3, ...S })); };
    if (i === 0 || i === 10) { // the two at the corners have held
      const m = V.add(V.lerp(a, b, 0.5), V.mul(d, 0.045)); C.push(rope([V.mad(a, d, -0.014), V.mad(a, d, 0.006), V.add(m, [Math.sign(x) * 0.01, 0, 0.0]), V.mad(b, d, 0.006), V.mad(b, d, -0.014)], 0.0046, { n: 14, ...S }), ball(V.mad(b, d, 0.01), [0.0085, 0.007, 0.0085], S));
    } else { thread(a, [0, 0.25, 0], 0.045 + 0.05 * (h(1) + 0.5), h(2) * 0.02); if (i % 3) thread(b, [0, -0.1, 0], 0.055 + 0.085 * (h(3) + 0.5), h(4) * 0.03); }
  }
  const cords = coarse(forge(new Group(C, { k: 0.002 }), { name: 'stitches', h: 0.0034, tris: 880, tris2: 210, reach: 0.005 }), 0.02, 210, { sticks: true });
  const B = m => weigh(m, p => pull(p).filter(q => q[0] === 1 || q[0] > 19));
  return join(B(teeth), B(cords));
};

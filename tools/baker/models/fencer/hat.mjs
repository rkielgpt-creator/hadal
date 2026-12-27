// A tricorn with gold lace, on a bone of its own because it comes off. The feather was lost at sea; a sea pen has taken its place
import { Group } from '../../sdf.mjs';
import { make } from '../../mesh.mjs';
import { GOLD, HAT, LAY, PEARL, V, field, gild, lace, lerp3, near, part, stitch, thinner } from './kit.mjs';
import { TAU, ball, barnacles, clamp, curve, fbm, hash, lerp, noise, rope, smooth, stain } from '../_parts.mjs';
const { sin, cos, abs, max, min, atan2, hypot, PI } = Math;

const FELT = { c: [0.07, 0.066, 0.09], rough: 0.92, lay: LAY.wool, scl: 7, tone: (x, y, z) => stain(0.6, 9, 7)(x, y, z) * lerp(1, 1.9, smooth(0.22, 0.6, fbm(x * 15, y * 15, z * 15, 4, 8))) };
const C = [0, 2.062, -0.03], TILT = V.norm([-0.07, 1, 0.03]), F = [V.norm(V.cross(TILT, [0, 0, 1])), TILT];
F[2] = V.cross(F[0], F[1]);
const place = (a, r, y) => [0, 1, 2].map(i => C[i] + F[0][i] * sin(a) * r + F[1][i] * y + F[2][i] * cos(a) * r * 1.1);
// out to a point at the front and at both sides of the back, folded up against the crown between
const corner = a => (0.5 + 0.5 * cos(3 * a)) ** 1.35, brim = (a, t) => {
  const k = corner(a), w = 0.0035 * sin(a * 7 + 1) + 0.004 * sin(a * 11 + 3);
  return [0.09 + t * lerp(0.03, a > -1 && a < 1 ? 0.118 : 0.106, k) + 0.012 * t * t, t ** 1.25 * lerp(0.088, 0.03, k) - 0.012 * t * (1 - t) * k + w * t];
}, world = (a, t, d = 0) => {
  const [r, y] = brim(a, t);
  return place(a, r + d, y);
}, torn = a => 0.18 * smooth(0.1, 0, abs(a + 1.32)) + 0.12 * smooth(0.06, 0, abs(a - 2.62));
const LACE = 0.79; // from there outward the brim is laced
// t of the brim at which gold begins to be gone, all the way round
const bald = a => max(smooth(0.03, 0, abs(a + 1.42) - 0.3 - 0.05 * sin(a * 40)), smooth(0.03, 0, abs(a - 2.5) - 0.22 - 0.04 * sin(a * 33)));

function felt() {
  const bones = [[HAT, 1]], wear = (p, k, edge) => {
    const n = fbm(p[0] * 40, p[1] * 40, p[2] * 40, 4, 15), salt = smooth(0.12, 0.5, fbm(p[0] * 13, p[1] * 13, p[2] * 13, 4, 27));
    return lerp3(FELT.c.map(q => clamp(q * k * FELT.tone(...p) * (1 + 0.8 * n))), [0.36, 0.36, 0.35], 0.42 * salt + 0.3 * edge);
  };
  const N = 54, flap = (u, v) => world(PI - u * TAU, v * (1 - torn(PI - u * TAU)));
  const brim_ = thinner(N, 5, flap, (u, v, side) => {
    const a = PI - u * TAU, p = flap(u, v), f = (v - LACE) / (1 - LACE), o = { c: wear(p, side ? 1.15 : 0.9, smooth(0.95, 1, v)), rough: 0.92, metal: 0, edge: 0, form: 0 }, L = a * 0.17, gone = clamp(bald(a)), nap = noise(p[0] * 190, p[1] * 190, p[2] * 190, 5);
    let h = 0.0004 * nap;
    // two rows of stitching where the lace has gone
    o.c = lerp3(o.c, [0.5, 0.42, 0.25], gone * max(stitch((f - 0.08) * 0.026, L, 0.008), stitch((f - 0.9) * 0.026, L, 0.008)) * 0.9);
    if (f > 0) {
      const k = lace(f, L, 0.026), on = smooth(0, 0.05, f) * (1 - gone);
      gild(o, on, k, ...p);
      h += on * (0.001 + 0.0009 * k);
    }
    return { c: o.c, metal: o.metal, rough: o.rough, h, ao: side ? 0.78 : lerp(0.45, 1, smooth(0, 0.8, v)), lay: v > LACE + 0.02 ? LAY.gilt : FELT.lay, scl: v > LACE + 0.02 ? 8 : 5, bones };
  }, 0.006);
  const ring = v => (v < 0.8 ? 0.0925 * sin(max((v / 0.8) * 1.5707, 0.02)) : 0.0925), dome = (u, v) => {
    const a = PI - u * TAU, r = ring(v) * (1 + 0.02 * sin(a * 2 + 1));
    return place(a, r, (v < 0.8 ? 0.024 + 0.062 * cos((v / 0.8) * 1.5707) - 0.01 * smooth(0.5, 0, v) : lerp(0.024, -0.006, (v - 0.8) / 0.2)) + 0.004 * sin(a * 3 + v * 4) * smooth(0, 0.4, v));
  }, crown = thinner(24, 6, dome, (u, v, side) => {
    // felt, and a ribbon round the foot of it
    const a = PI - u * TAU, p = dome(u, v), band = smooth(0.8, 0.82, v), c = wear(p, side ? 0.6 : 1, 0);
    return { c: lerp3(c, [0.05, 0.045, 0.06].map(q => q * (0.8 + 0.4 * sin(v * 300))), band), rough: lerp(0.92, 0.45, band), h: 0.0004 * noise(p[0] * 190, p[1] * 190, p[2] * 190, 5) + 0.0014 * band - 0.0016 * smooth(0.05, 0, abs(abs(sin(a)) - 0.2)) * smooth(0.5, 0.1, v), ao: side ? 0.4 : lerp(1, 0.55, smooth(0.7, 1, v)), lay: FELT.lay, scl: 5, bones };
  }, 0.005);
  // gold cord on the edge
  const piping = (u, v) => {
    const q = V.sub(flap(u - 0.004, 1), flap(u + 0.004, 1)), out = V.norm(V.sub(flap(u, 1), flap(u, 0.9))), n = V.norm(V.cross(q, out)), w = v * TAU, r = 0.0056;
    return V.add(V.mad(flap(u, 1), n, -0.003), V.add(V.mul(out, r * cos(w)), V.mul(n, r * sin(w))));
  }, cord = thinner(N, 4, piping, (u, v) => {
    const p = piping(u, v), k = 0.5 + 0.5 * sin(u * 620 + v * TAU), o = { c: [0, 0, 0], rough: 0.4, metal: 1, edge: 0, form: 0 };
    gild(o, 1, k, ...p);
    return { c: o.c, metal: o.metal, rough: o.rough, h: 0.0011 * k, lay: LAY.gilt, scl: 12, bones };
  });
  return [brim_, crown, cord];
}
function dressing() {
  const tip = world(-1.24, 0.94), list = [
    // the end of the lace that has come off it
    rope([world(-1.2, 0.95), tip, V.add(tip, [-0.013, -0.03, 0.006]), V.add(tip, [-0.004, -0.064, 0.012]), V.add(tip, [-0.012, -0.085, 0.016])], [0.0046, 0.0046, 0.0044, 0.004, 0.0052], { n: 9, k: 0.002, paint: GOLD, bone: HAT }),
    // cockade, pearl, and the sea pen
    ...(() => {
      const a = 0.82, p = world(a, 0.66, 0.012), n = V.norm(V.add(V.mul(F[0], sin(a)), V.mul(F[2], cos(a)))), side = V.norm(V.cross([0, 1, 0], n)), up = V.cross(n, side), out = [];
      const polar = (x, y, z, d) => {
        const q = V.sub([x, y, z], V.mad(p, n, d)), X = V.dot(q, side), Y = V.dot(q, up);
        return [hypot(X, Y), atan2(X, Y), V.dot(q, n)];
      };
      const ruff = (r, col, d) => field([...V.mad(p, n, d), r + 0.01], (x, y, z) => {
        const [R, A, Z] = polar(x, y, z, d);
        return max(R - r * (1 + 0.06 * sin(A * 12)), abs(Z - 0.003 * cos(A * 12) * smooth(0, r, R)) - 0.0035) * 0.7;
      }, { paint: { c: col, rough: 0.5, soft: 0.3, lay: LAY.cloth, scl: 16, tone: stain(0.4, 20, 5), fine: (x, y, z) => 0.0009 * cos(polar(x, y, z, d)[1] * 24), look: (t, x, y, z) => {
        // pleated silk
        const [R, A] = polar(x, y, z, d);
        t.c = lerp3(t.c.map(q => q * (0.62 + 0.38 * cos(A * 24)) * lerp(0.55, 1, smooth(0.2 * r, r, R)) * 1.25), [0.7, 0.66, 0.55], 0.35 * smooth(r * 0.93, r, R));
      } }, k: 0.0015, bone: HAT });
      out.push(ruff(0.034, [0.68, 0.64, 0.55], 0.002), ruff(0.0225, [0.4, 0.07, 0.1], 0.0075), ball(V.mad(p, n, 0.013), [0.0088, 0.0088, 0.0066], { to: up, side, paint: PEARL, k: 0.001, bone: HAT }));
      const Q = [V.mad(p, n, 0.004), V.add(p, [0.026, 0.062, -0.028]), V.add(p, [0.044, 0.102, -0.092]), V.add(p, [0.05, 0.103, -0.172]), V.add(p, [0.046, 0.066, -0.236])], P = curve(Q, 60), at = t => P[Math.round(clamp(t) * 60)];
      const pen = { c: [0.74, 0.56, 0.52], rough: 0.5, soft: 0.8, lay: LAY.skin, scl: 14, tone: stain(0.4, 30, 3), look: (t, x, y, z) => {
        // polyps along the leaves, and they are the colour of the inside of a shell
        t.c = lerp3(t.c, [0.93, 0.82, 0.72], smooth(0.1, 0.6, noise(x * 210, y * 210, z * 210, 4)) * 0.8);
        t.c = lerp3(t.c, [0.5, 0.2, 0.24], 0.6 * clamp(-t.edge) + 0.5 * clamp(-t.form));
      }, fine: (x, y, z) => 0.0009 * smooth(0.1, 0.6, noise(x * 210, y * 210, z * 210, 4)) };
      out.push(rope(Q, [0.0056, 0.005, 0.0044, 0.0034, 0.0018], { n: 14, k: 0.002, paint: pen, bone: HAT }));
      for (let i = 0; i < 17; i++) for (const w of [1, -1]) {
        const t = 0.14 + 0.84 * (i / 16), q = at(t), d = V.norm(V.sub(at(t + 0.03), at(t - 0.03))), s = V.norm(V.cross(d, [1, 0.2, 0])), l = 0.049 * sin(PI * (0.16 + 0.8 * t)) ** 0.7 * (0.85 + 0.3 * hash(i, w + 2, 6)), e = V.add(q, V.add(V.mul(s, w * l), V.mul(d, l * 0.75)));
        out.push(rope([q, V.add(V.lerp(q, e, 0.55), V.mul(d, -l * 0.1)), e], [0.0028, 0.005, 0.0024], { n: 3, k: 0.0015, paint: pen, bone: HAT }));
      }
      return out;
    })(),
    barnacles(8, (i, q) => {
      const a = -0.75 - 0.7 * q(1), t = 0.25 + 0.5 * q(2), n = V.norm(V.add(V.mul(F[0], sin(a)), V.mul(F[2], cos(a))));
      return [world(a, t, 0.004), n, HAT];
    }, { r: 0.0095, seed: 12 }),
  ];
  return near(make(new Group(list, { k: 0.004 }), { h: 0.0038, tris: 1500, edge: 0.025, hue: 0, tris2: 0, name: 'what is on the hat' }));
}
export default () => [...felt(), dressing()];
export const fine = 1.15;
export const mm = 2.6;

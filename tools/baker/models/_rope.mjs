// Rope that somebody is made of: a hound has laid itself out of it, a net walks on it. ropework(aged) gives the paints and the ways of laying it.
// aged(t, x, y, z) is what the years have done, by where on the creature a point is (t.p): bleached above, tarred and wet below, green where it stands in the water
import { TAU, V, hash, lerp, limb, noise, rope, smooth } from '../sdf.mjs';
import { LAY, laid } from './_parts.mjs';
import { hemp, over } from '../matter.mjs';
const { floor, max, sin, sqrt } = Math;

export const mixIn = (t, c, k, rough) => {
  for (let i = 0; i < 3; i++) t.c[i] = lerp(t.c[i], c[i], k);
  if (rough !== undefined) t.rough = lerp(t.rough, rough, k);
};
// one yarn in every strand is dyed, so that nobody could steal the rope and say it was his: a rogue's yarn. Whose it was can still be read from it
const rogue = (r, strands, turn, k0) => (t, x, y, z, own) => {
  const q = own(), f = (q[0] / TAU) * strands + (k0 * q[1] * strands) / turn, i = ((floor(f) % strands) + strands) % strands, s = f - floor(f) - 0.5, w = smooth(0.13, 0.05, Math.abs(s - 0.1 + 0.05 * sin(q[1] * 60)));
  if (i === 0 && w > 0) mixIn(t, [0.5, 0.085, 0.05], w * (0.6 + 0.3 * noise(x * 30, y * 30, z * 30, 9)));
};
export function ropework(aged) {
  const HEMP = (r, o = {}) => {
    const strands = o.strands || 3, turn = o.lay || r * 7, p = hemp({ r, strands, lay: turn, fray: 0.5, tar: 0.1, salt: 0.25, wet: 0.2, c: [0.55, 0.455, 0.315], ...o }), dye = o.dye === false ? null : rogue(r, strands, turn, o.left ? -1 : 1);
    return over(p, { look(t, x, y, z, own) { if (dye) dye(t, x, y, z, own); aged(t, x, y, z); } });
  };
  // the yarns of one strand of a bigger rope run against its lay
  const STRAND = (r, o = {}) => HEMP(r, { strands: 7, lay: r * 8, left: true, dye: false, ...o });
  const TARRED = (r, o = {}) => HEMP(r, { tar: 0.9, c: [0.27, 0.2, 0.13], salt: 0.35, dye: false, ...o });
  // served with tarred cord, turn against turn, as is done wherever a rope would chafe
  const SERVED = (pitch = 0.0062, o = {}) => ({
    c: [0.1, 0.082, 0.066], rough: 0.5, lay: LAY.rope, scl: 15.9, soft: 0,
    fine: (x, y, z, own) => { const [a, l] = own(), f = l / pitch + a / TAU, s = f - floor(f) - 0.5; return pitch * 0.3 * sqrt(max(0, 1 - 3.6 * s * s)) + 0.0004 * sin(a * 24 + l * 900); },
    look(t, x, y, z, own) {
      const [a, l] = own(), f = l / pitch + a / TAU, s = f - floor(f) - 0.5, h = sqrt(max(0, 1 - 3.6 * s * s)), n = noise(x * 26, y * 26, z * 26, 12), m = noise(x * 90, y * 90, z * 90, 13), worn = smooth(0.15, 0.6, n + 0.4 * m) * h;
      for (let i = 0; i < 3; i++) t.c[i] = lerp([0.11, 0.09, 0.075][i] * lerp(0.35, 1.25, h), [0.36, 0.3, 0.22][i], worn * 0.55);
      t.rough = lerp(0.42, 0.75, worn);
      aged(t, x, y, z);
    }, ...o,
  });
  const thick = r => (typeof r === 'number' ? r : typeof r === 'function' ? max(r(0), r(0.5), r(1)) : max(...r));
  // a small line, a hawser of three strands that really go round one another, n strands side by side, and a lashing of cord from a to b
  const line = (pts, r, bone, o = {}) => rope(pts, r, { paint: HEMP(thick(r), o.paint), k: 0.0025, bone, ...o, ...(o.paint ? { paint: HEMP(thick(r), o.paint) } : {}) });
  const hawser = (pts, r, bone, o = {}) => laid(pts, r, { paint: STRAND(thick(r) * 0.56, o.paint), k: 0.0025, bone, turns: o.turns, n: o.n });
  // from the line A to the line B, standing `rise` out along `out` on the way: a muscle. thin: how much of its thickness each strand keeps at its ends
  const fan = (A, B, n, r, { out = [0, 0, 0], rise = 0, mid, bone, seed = 1, thin = 0.72, k = 0.003, paint } = {}) => {
    const L = [];
    for (let i = 0; i < n; i++) {
      const u = n > 1 ? i / (n - 1) : 0.5, a = V.lerp(A[0], A[1], u), b = V.lerp(B[0], B[1], u), w = hash(i, seed, 1, 5), m = mid ? V.lerp(mid[0], mid[1], u) : V.lerp(a, b, 0.5), q = r * (0.88 + 0.26 * w), up = rise * (0.8 + 0.4 * hash(i, seed, 2, 5));
      L.push(rope([a, V.mad(V.lerp(a, m, 0.55), out, up * 0.75), V.mad(m, out, up), V.mad(V.lerp(m, b, 0.45), out, up * 0.75), b], [q * thin, q * 0.95, q, q * 0.95, q * thin], { paint: HEMP(q, { seed: 5 + i + seed * 7, tar: 0.05 + 0.5 * (hash(i, seed, 3, 5) > 0.75), ...paint }), k, bone, n: 14 }));
    }
    return L;
  };
  // prof: the limb's own half-widths there, [[t, rx, rz], …]
  const lash = (a, b, prof, bone, o = {}) => limb(a, b, prof, { paint: SERVED(o.pitch), k: 0.0015, bone, side: o.side });
  return { HEMP, STRAND, TARRED, SERVED, line, hawser, fan, lash };
}

// The Vigil. On the night of the dead each house set a light on the water for whoever had not come back: a stub of tallow in a shell, a walnut, the lid of a tin.
// A hundred and sixty-eight of them, each on a bone of its own and each a little different, laid by hand face by face: they are seen by the hundred and must cost nothing.
// Bone 0 is the one in the middle: a jar with a light in it that has never gone out.
import { thin } from '../mesh.mjs';
import { LAY, TAU, V, clamp, fbm, hash, lerp, noise, smooth } from './_parts.mjs';
const { sin, cos, abs, max, min, PI } = Math;

export const N = 168, SPACE = 0.26, WIDE = 14;
export const bones = Array.from({ length: N }, (_, i) => [(i % WIDE - (WIDE - 1) / 2) * SPACE, 0, (Math.floor(i / WIDE) - 5.5) * SPACE, -1]);
export default () => {
  const wick = [], P = [], Nr = [], C = [], A = [], Ly = [], Sc = [], B = [], I = [];
  let bone = 0, at = [0, 0, 0];
  const put = (p, n, c, o = {}) => (P.push(p[0] + at[0], p[1] + at[1], p[2] + at[2]), Nr.push(...V.norm(n)), C.push(...c.map(q => clamp(q)), o.rough ?? 0.6), A.push(o.ao ?? 1, o.metal || 0, o.glow || 0, o.soft || 0), Ly.push(o.lay ?? LAY.wax), Sc.push(o.scl || 7), B.push(bone), Ly.length - 1);
  const tri = (a, b, c) => I.push(a, b, c);
  // a ring of points round the axis, then faces from ring to ring. rows: [[radius, height, look], …]; shape(a): how the ring is out of round
  const turn = (seg, rows, shape = () => 1, c0 = [0, 0], o = {}) => {
    const R = rows.map(([r, y, c, q = {}], j) => Array.from({ length: seg }, (_, k) => {
      const a = (k / seg) * TAU, s = shape(a, j), [r1, y1] = rows[min(rows.length - 1, j + 1)], [r0, y0] = rows[max(0, j - 1)], ny = r0 - r1, nr = y1 - y0;
      return put([c0[0] + sin(a) * r * s, y + (o.jag ? o.jag * (hash(bone, k, j) - 0.5) * (j === rows.length - 1 || o.all ? 1 : 0) : 0), c0[1] + cos(a) * r * s], [sin(a) * nr * (o.in ? -1 : 1), ny * (o.in ? -1 : 1) + 1e-4, cos(a) * nr * (o.in ? -1 : 1)], c, { ...o.look, ...q });
    }));
    for (let j = 0; j + 1 < R.length; j++) for (let k = 0; k < seg; k++) { const [a, b, c, d] = [R[j][k], R[j][(k + 1) % seg], R[j + 1][(k + 1) % seg], R[j + 1][k]]; tri(a, b, c); tri(a, c, d); }
    return R;
  };
  const cap = (ring, p, n, c, q) => { const m = put(p, n, c, q); for (let k = 0; k < ring.length; k++) tri(ring[k], ring[(k + 1) % ring.length], m); };
  for (let i = 0; i < N; i++) {
    bone = i;
    at = bones[i].slice(0, 3);
    const h = k => hash(i, k, 5), big = i ? 1 : 1.75, kind = i ? Math.floor(h(1) * 5) : 0, r = big * lerp(0.05, 0.074, h(2)), T = big * lerp(0.05, 0.125, h(3) ** 1.6), w = big * lerp(0.0165, 0.025, h(4)), d = r * 0.42, lift = 0.02;
    // what it stands in
    const shells = [[0.62, 0.42, 0.33], [0.4, 0.27, 0.15], [0.36, 0.37, 0.33], [0.42, 0.4, 0.36], [0.45, 0.33, 0.2]], c = V.mul(shells[kind], 0.7 + 0.6 * h(5)), dark = V.mul(c, 0.45), q = { lay: [LAY.nacre, LAY.wood, LAY.reef, LAY.iron, LAY.wood][kind], rough: [0.4, 0.7, 0.8, 0.45, 0.7][kind], metal: kind === 3 ? 0.7 : 0, scl: 9 };
    const out = [a => (cos(a) > -0.75 ? 1.12 + 0.1 * cos(a * 7) : 0.72), a => 1 + 0.2 * abs(cos(a)), a => 1 + 0.08 * cos(a * 6 + h(6) * 6), () => 1, a => 0.8 + 0.75 * max(0, cos(a)) ** 3 + 0.12 * abs(cos(a))][kind], seg = 7;
    const bowl = turn(seg, [[r * 0.42, lift, dark, { ao: 0.45 }], [r, lift + d, c, { ao: 0.95 }], [r * 0.8, lift + d * 0.62, dark, { ao: 0.6 }]], out, [0, 0], { look: q });
    void bowl;
    // the tallow, which has run, and the top of it with the light coming down through it
    const wax = i ? [[0.74, 0.62, 0.4], [0.7, 0.63, 0.5], [0.62, 0.5, 0.3], [0.52, 0.2, 0.13], [0.78, 0.7, 0.55]][Math.floor(h(7) * 5)] : [0.72, 0.74, 0.62], y0 = lift + d * 0.35, y1 = y0 + T, ox = [(h(8) - 0.5) * 0.012, (h(9) - 0.5) * 0.012], S = { lay: LAY.wax, soft: 0.95, rough: 0.35 };
    const col = turn(5, [[w * 1.5, y0, V.mul(wax, 0.6), { ao: 0.55 }], [w * 1.04, lerp(y0, y1, 0.45), wax, { glow: 0.04 }], [w, y1, wax, { glow: 0.3 }]], a => 1 + 0.1 * sin(a * 3 + i), ox, { look: S, jag: 0.012 * big });
    cap(col[2], [ox[0], y1 - 0.006 * big, ox[1]], [0, 1, 0], V.mul(wax, 0.9), { ...S, glow: 0.55 });
    const wk = put([ox[0] - 0.0025, y1 - 0.006, ox[1]], [0, 0, 1], [0.02, 0.015, 0.012], { rough: 1 }), wl = put([ox[0] + 0.0025, y1 - 0.006, ox[1]], [0, 0, 1], [0.02, 0.015, 0.012], { rough: 1 }), wt = put([ox[0] + 0.003 * (h(1) - 0.5), y1 + 0.013 * big, ox[1]], [0, 0, 1], [0.9, 0.35, 0.1], { rough: 1, glow: 0.8 });
    tri(wk, wl, wt);
    wick.push([+(y1 + 0.004).toFixed(4)]);
    // It ran over the rim and set, and that is what it walks on
    const legs = i ? 3 + (h(10) > 0.4 ? 1 : 0) : 6;
    for (let k = 0; k < legs; k++) {
      const a = ((k + 0.5 + 0.5 * (hash(i, k, 7) - 0.5)) / legs) * TAU, s = out(a), o = [sin(a), 0, cos(a)], t = [cos(a), 0, -sin(a)], g = r * s, W0 = 0.0085 * big, pts = [[g * 0.7, lift + d * 0.8, W0], [g * 1.06, lift + d * 1.12, W0 * 1.15], [g * (1.3 + 0.25 * hash(i, k, 8)), lift * 0.9, W0 * 0.8], [g * (1.36 + 0.3 * hash(i, k, 8)), 0, W0 * 0.45]];
      let was = null;
      pts.forEach(([x, y, z], j) => {
        const e = V.mul(o, x), n = V.add(V.mul(o, 0.6 + 0.3 * j), [0, 0.8 - 0.2 * j, 0]), now = [put(V.add(V.mad(e, t, -z), [0, y, 0]), n, V.mul(wax, 0.95 - 0.13 * j), { ...S, soft: 0.8 }), put(V.add(V.mad(e, t, z), [0, y, 0]), n, V.mul(wax, 0.95 - 0.13 * j), { ...S, soft: 0.8 })];
        if (was) { tri(was[0], was[1], now[1]); tri(was[0], now[1], now[0]); }
        was = now;
      });
    }
    if (!i) {
      // the jar over it, the twine, and what was tied to the twine
      const G = { lay: LAY.glass, rough: 0.08, soft: 0.9, glow: 0.05 }, gl = [0.16, 0.34, 0.32];
      turn(9, [[0.052, y0, gl], [0.066, y0 + 0.03, gl], [0.064, y0 + 0.13, gl], [0.044, y0 + 0.155, gl], [0.05, y0 + 0.172, V.mul(gl, 1.4)]], () => 1, [0, 0], { look: G });
      const tw = [0.5, 0.4, 0.24];
      turn(9, [[0.052, y0 + 0.15, tw], [0.055, y0 + 0.158, tw], [0.05, y0 + 0.166, tw]], () => 1, [0, 0], { look: { lay: LAY.rope, rough: 0.9 } });
    }
  }
  const n = Ly.length, m = { pos: Float32Array.from(P), nrm: Float32Array.from(Nr), col: Float32Array.from(C), mat: Float32Array.from(A), lay: Uint8Array.from(Ly), scl: Float32Array.from(Sc), idx: Uint32Array.from(I), bi: new Uint8Array(n * 4), bw: new Float32Array(n * 4) };
  for (let i = 0; i < n; i++) (m.bi[i * 4] = B[i]), (m.bw[i * 4] = 1);
  m.idx2 = thin(m.pos, m.idx, 3400, { stay: true, hold: 0.02 }).idx;
  m.far = true;
  console.log(`  vigil: ${I.length / 3} → ${m.idx2.length / 3} triangles, ${n} vertices`);
  return { vigil: m, vigilRig: bones.map(b => b.slice(0, 3)), vigilWick: wick };
};

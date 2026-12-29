// The aureole behind her head, bone 28. Her nurses made it out of the skeletons of the fish that came to die at her door: forty-one spines, each a whole fish that bites the hoop,
// neural and haemal spines swept back, ribs on the long ones, a tail fan at the end; bound on with linen thread and wax, and the names of the dead on small paper tags. A hoop of
// whalebone carries them, a thin one inside it holds small lights, a gilded one with worn letters lies over the spines. At the end of every fourth a drop of glass in a claw.
// Laid by hand, triangle by triangle: it has to be filigree at twelve metres, and a field of distances would make sticks of it.
import { V, clamp, fbm, lerp, noise, smooth } from '../../sdf.mjs';
import { blend, join } from '../../mesh.mjs';
import { coarse } from '../../strips.mjs';
import { B, LAY, P } from './frame.mjs';
import { dome } from './within.mjs';
const { abs, atan2, cos, exp, floor, hypot, max, min, sin, sqrt, PI } = Math;

export const fine = 0.8;
const C = P(28), D = PI / 180;
// a place on the ring: r out from its middle, f round from the top towards her left, up: towards her front. It leans back a little
const put = (r, f, z = 0) => [C[0] + sin(f) * r, C[1] + cos(f) * r, C[2] + z + 0.012 * noise(f * 3, r * 2, 1, 3)];
const BONE = [0.84, 0.79, 0.66], OLD = [0.5, 0.42, 0.31];

// ───── triangles by hand, each corner with its own colour; the picture adds what bone has: pores, stain, a pale edge
class Heap {
  constructor(o) { Object.assign(this, { P: [], N: [], K: [], idx: [], ...o }); }
  tri(a, b, c, ka, kb = ka, kc = ka) { const n = V.cross(V.sub(b, a), V.sub(c, a)); if (V.len(n) < 1e-10) return; const N = V.norm(n), i = this.P.length; this.P.push(a, b, c); this.N.push(N, N, N); this.K.push(ka, kb, kc); this.idx.push(i, i + 1, i + 2); }
  // a flat splinter seen from both sides
  leaf(a, b, c, ...k) { this.tri(a, b, c, ...k); this.tri(a, c, b, k[0], k[2] || k[0], k[1] || k[0]); }
  // a rod through points, r at each, so many sides
  rod(L, r, k, sides = 3, turn = 0) {
    const base = this.P.length, n = L.length;
    let x = null;
    for (let i = 0; i < n; i++) {
      const d = V.norm(V.sub(L[min(i + 1, n - 1)], L[max(i - 1, 0)]));
      x = V.norm(V.sub(x || [0.3, 0.1, 1], V.mul(d, V.dot(x || [0.3, 0.1, 1], d))));
      const y = V.cross(d, x);
      for (let q = 0; q <= sides; q++) { const a = turn + (q / sides) * 2 * PI, e = V.add(V.mul(x, cos(a)), V.mul(y, sin(a))); this.P.push(V.mad(L[i], e, r[i])); this.N.push(e); this.K.push(k(i / (n - 1), q / sides)); }
    }
    for (let i = 0; i + 1 < n; i++) for (let q = 0; q < sides; q++) { const a = base + i * (sides + 1) + q, b = a + 1, c = a + sides + 1, d = c + 1; this.idx.push(a, b, d, a, d, c); }
    if (n > 9) this.shut(L, r, k, sides);
  }
  // its two ends shut
  shut(L, r, k, sides) { const n = this.P.length - L.length * (sides + 1), m = this.P.length - sides - 1; for (let q = 1; q + 1 < sides; q++) { this.tri(this.P[n], this.P[n + q], this.P[n + q + 1], k(0)); this.tri(this.P[m], this.P[m + q + 1], this.P[m + q], k(1)); } }
  mesh() {
    const n = this.P.length, m = { pos: Float32Array.from(this.P.flat()), nrm: Float32Array.from(this.N.flat()), col: new Float32Array(n * 4), mat: new Float32Array(n * 4), lay: new Uint8Array(n).fill(this.lay), scl: new Float32Array(n).fill(this.scl || 8), idx: Uint32Array.from(this.idx), bi: new Uint8Array(n * 4), bw: new Float32Array(n * 4) };
    for (let i = 0; i < n; i++) { m.col.set([...this.K[i], this.rough], i * 4); m.mat.set([0.85, this.metal || 0, 0, this.soft || 0], i * 4); m.bi[i * 4] = 28; m.bw[i * 4] = 1; }
    const look = this.look;
    m.ats = [(p, N, t, px, v, k, mesh) => { const c = [0, 1, 2].map(a => mesh.col[v[0] * 4 + a] * k[0] + mesh.col[v[1] * 4 + a] * k[1] + mesh.col[v[2] * 4 + a] * k[2]); t.p = p; t.n = N; t.c = c; t.rough = this.rough; t.metal = this.metal || 0; t.edge = t.form = t.h = 0; blend(t, p, N, v, k, mesh); if (look) look(t, p); }];
    return m;
  }
}
const stain = (t, p) => { const n = fbm(p[0] * 14, p[1] * 14, p[2] * 14, 3, 5), q = noise(p[0] * 130, p[1] * 130, p[2] * 130, 6); t.c = V.mul(V.lerp(t.c, OLD, clamp(0.25 + n * 1.1)), 1 + 0.16 * q); t.rough = 0.62 + 0.15 * q; };

// ───── one fish, lying along a ray: s runs from its teeth on the hoop to its tail
function fish(H, f, L, kind, seed) {
  const wag = 0.012 * noise(seed * 1.7, 1, 1, 4), at = (s, side = 0, z = 0) => { const r = 0.785 + s * L, b = f + (side + wag * sin(s * 5)) / r; return put(r, b, z + 0.016 * sin(s * PI)); };
  const head = [0.155, 0.17, 0.2][kind], big = [0.086, 0.068, 0.054][kind] * (1 + 0.12 * noise(seed, 3, 1, 4)), n = [3, 2, 1][kind], thick = [0.0105, 0.0092, 0.008][kind];
  // the chain of vertebrae
  const pts = Array.from({ length: n + 1 }, (_, i) => at(lerp(head * 0.8, 0.94, i / n)));
  H.rod(pts, pts.map((_, i) => thick * lerp(1.15, 0.42, i / n)), t => V.mul(BONE, 0.88 + 0.12 * cos(t * n * 40)), 3, seed);
  // spines above and below, swept towards the tail, longest behind the head
  const m = [10, 6, 4][kind];
  for (let i = 0; i < m; i++) for (const e of [1, -1]) {
    const s = lerp(head, 0.86, (i + 0.3 + 0.1 * e) / m), l = big * (1.2 - 0.85 * (i / m) ** 0.8) * (1 + 0.2 * noise(i * 3 + seed, e, 1, 7)), w = 0.0052 / L;
    if (noise(i * 2.3 + seed * 1.3, e, 2, 8) > 0.66) continue; // broken off
    H.leaf(at(s - w), at(s + w), at(s + (l * 0.8) / L, e * l * 0.92, 0.006 * e), BONE, BONE, [0.8, 0.76, 0.65]);
  }
  // ribs that curve forward out of the plane, on the long ones
  if (kind === 0) for (let i = 0; i < 2; i++) for (const e of [1, -1]) { const s = head + 0.03 + i * 0.075, a = at(s - 0.005, 0, 0.004), b = at(s + 0.007, 0, 0.004), c = at(s + 0.03, e * 0.03, 0.03), d = at(s + 0.075, e * 0.026, 0.055); H.leaf(a, d, b, BONE); }
  // the skull, seen from its side, its jaws shut on the hoop
  const h = head * L, S = (u, v, z) => at(((u + 0.0) * head), v * min(big * 0.72, 0.05), z), eye = S(0.52, 0.28, 0.013), dark = [0.12, 0.09, 0.07], O = kind === 2 ? [[-0.1, 0.25], [0.5, 0.66], [1.1, 0.1], [0.5, -0.12]] : [[-0.1, 0.2], [0.42, 0.62], [0.95, 0.56], [1.1, -0.05], [0.5, -0.12]];
  for (let i = 0; i < O.length; i++) { const a = S(...O[i], 0), b = S(...O[(i + 1) % O.length], 0); H.tri(eye, b, a, dark, BONE, BONE); H.tri(S(0.52, 0.28, -0.013), a, b, dark, BONE, BONE); }
  { const j = [S(1.0, -0.18, 0), S(0.45, -0.72, 0.004), S(-0.16, -0.34, 0), S(0.5, -0.36, 0.008)]; if (kind === 2) H.leaf(j[0], j[1], j[2], BONE); else { H.leaf(j[0], j[1], j[3], BONE); H.leaf(j[1], j[2], j[3], BONE); } }
  // the fan of the tail
  const T = at(0.93), w = big * 0.8; for (const [e, l] of kind === 2 ? [[1, 1], [-1, 1]] : [[1, 1], [-1, 1]]) H.leaf(at(0.925, e * 0.003), at(1.0 + 0.02 * l, e * w), at(0.995 + 0.012 * l, e * w * 0.62), BONE, [0.82, 0.78, 0.68], [0.82, 0.78, 0.68]);
}
const LONG = [0.86, 0.36, 0.58, 0.36], kindOf = l => (l > 0.7 ? 0 : l > 0.45 ? 1 : 2);
export default () => {
  const bones = new Heap({ lay: LAY.bone, scl: 9, rough: 0.62, look: stain }), ends = [];
  for (let i = -20; i <= 20; i++) {
    const f = (i * 7.5 + 1.1 * noise(i * 2.1, 1, 1, 9)) * D, k = LONG[((i % 4) + 4) % 4], low = lerp(1, 0.62, smooth(1.2, 2.72, abs(f))), L = k * low * (1 + 0.05 * noise(i * 1.3, 2, 1, 9));
    fish(bones, f, L, kindOf(k), i + 31);
    if (i % 4 === 0) ends.push([f, 0.785 + L * 1.01]);
  }
  // wax that has run from the lights and set, hanging from the hoop
  for (let i = 0; i < 11; i++) { const f = (i - 5) * 0.37 + 0.1 * noise(i * 3.7, 1, 1, 15), a = put(0.77, f, 0.016), l = 0.045 + 0.03 * noise(i * 2.9, 2, 1, 15), t = [cos(f) * 0.009, -sin(f) * 0.009, 0]; bones.leaf(V.sub(a, t), V.add(a, t), V.add(a, [0.004 * noise(i, 3, 1, 15), -l, 0.004]), [0.95, 0.91, 0.8]); }
  const arc = (r, n, z, f0 = -2.72, f1 = 2.72) => Array.from({ length: n + 1 }, (_, i) => put(typeof r === 'function' ? r(i / n) : r, lerp(f0, f1, i / n), z));
  // the main hoop, whalebone, wreathed; the binding at the foot of every fish
  const hoop = new Heap({ lay: LAY.bone, scl: 6, rough: 0.55, look: (t, p) => { const f = atan2(p[0] - C[0], p[1] - C[1]), g = sin(f * 46 + (hypot(p[0] - C[0], p[1] - C[1]) - 0.78) * 90 + p[2] * 60), w = smooth(0.35, 0.5, abs((((f / D) / 7.5) % 1 + 1.5) % 1 - 0.5) * 2 > 0.72 ? 1 : 0); t.c = V.lerp(V.mul([0.5, 0.42, 0.3], 1 + 0.3 * g), OLD, 0.25); stain(t, p); if (w > 0.5) { t.c = V.mul([0.66, 0.6, 0.48], 0.8 + 0.3 * sin(f * 900)); t.rough = 0.85; } } });
  hoop.rod(arc(t => 0.78 + 0.004 * sin(t * 90), 36, 0), Array.from({ length: 37 }, (_, i) => 0.019 + 0.002 * sin(i * 2.1)), () => [0.5, 0.42, 0.3], 3, 0.6);
  const inner = new Heap({ lay: LAY.bone, scl: 8, rough: 0.5, look: stain });
  inner.rod(arc(0.62, 26, 0.02), Array(27).fill(0.0062), () => [0.56, 0.48, 0.36], 3);
  const gold = new Heap({ lay: LAY.gilt, scl: 9, rough: 0.34, metal: 1, look(t, p) { const f = atan2(p[0] - C[0], p[1] - C[1]), n = noise(f * 60, p[2] * 90, 1, 10), g = noise(floor(f * 110), 1, 1, 11) > 0.1 && ((f * 110) % 1 + 1) % 1 < 0.45 ? 1 : 0; t.c = V.lerp([0.86, 0.66, 0.34], [0.3, 0.17, 0.1], clamp(smooth(0.1, 0.5, n) + 0.55 * g)); t.metal = 1 - 0.8 * smooth(0.1, 0.5, n); t.rough = 0.34 + 0.3 * g; } });
  gold.rod(arc(1.02, 32, 0.024), Array(33).fill(0.0085), () => [0.8, 0.6, 0.3], 3, 0.5);
  // tags with names, on threads
  const tags = new Heap({ lay: LAY.cloth, scl: 12, rough: 0.8, look(t, p) { const n = noise(p[0] * 60, p[1] * 60, 1, 12); t.c = V.lerp([0.74, 0.67, 0.5], [0.4, 0.31, 0.2], clamp(0.2 + n)); const l = ((p[1] * 130) % 1 + 1) % 1; if (l < 0.35 && noise(p[0] * 420, floor(p[1] * 130), 1, 13) > -0.15) t.c = V.mul(t.c, 0.4); } });
  for (const [i, l] of [[-13, 0.12], [-9.5, 0.09], [-16.5, 0.1], [8.5, 0.1], [12.5, 0.13], [17, 0.09]]) { const f = i * 7.5 * D, a = put(0.78, f, 0.02), b = V.add(a, [0.01 * noise(i, 1, 1, 14), -l, 0.012]), w = 0.024, h = 0.062, x = V.norm([1, 0.12 * noise(i, 2, 1, 14), 0.3 * noise(i, 3, 1, 14)]), y = [0, -1, 0.05], q = [V.mad(b, x, -w), V.mad(b, x, w), V.mad(V.mad(b, x, w), y, h), V.mad(V.mad(b, x, -w), y, h)], c = [0.7, 0.62, 0.46]; tags.leaf(V.mad(a, x, -0.0014), V.mad(a, x, 0.0014), b, [0.5, 0.45, 0.35]); tags.leaf(q[0], q[1], q[2], c); tags.leaf(q[0], q[2], q[3], c); }
  // the lights: small ones on the inner hoop, a drop in a claw of bone at every fourth end
  const lamps = [];
  for (let i = -10; i <= 10; i++) { const f = i * 0.262; lamps.push(dome(put(0.62, f, 0.024), [0, 0, 1], 0.0115, { c: [0.6, 0.85, 0.95], rough: 0.2, glow: 0.55, edge: 0.5, lay: LAY.glass }, { sides: 4, high: 1, far: 'all', bones: [[28, 1]] })); }
  for (const [f, r] of ends) { const p = put(r + 0.022, f), o = V.norm([sin(f), cos(f), 0]); for (const e of [1, -1]) lamps.push(dome(p, [0, 0, e], 0.021, { c: [0.7, 0.9, 1], rough: 0.12, glow: 0.85, edge: 0.7, lay: LAY.glass }, { sides: 6, high: 1, far: 'all', bones: [[28, 1]] })); for (const e of [-1, 0, 1]) { const s = V.norm([cos(f), -sin(f), 0]), q = V.add(p, V.add(V.mul(s, e * 0.02), [0, 0, e ? 0.004 : -0.02])); bones.leaf(V.mad(p, o, -0.036), V.add(V.mad(p, o, -0.03), V.mul(s, 0.006 * (e || 1))), V.mad(q, o, 0.016), BONE); } }
  const dry = [bones, hoop, inner, gold, tags].map(h => h.mesh());
  coarse(dry[0], 0.05, 450, { sticks: true });
  coarse(dry[1], 0.1, 72, { sticks: true });
  coarse(dry[2], 0.12, 44, { sticks: true });
  coarse(dry[3], 0.14, 48, { sticks: true });
  dry[4].idx2 = dry[4].idx.slice();
  return join(...dry, ...lamps);
};
export const bones = B;

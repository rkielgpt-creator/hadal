// The reef on the bass's back. It began as one barnacle between the shoulder blades of somebody who stood still, and has had thirty years. Great barnacles grow on
// the shells of dead ones, mussels in the gaps, worms in their tubes, weed on all of it; round its foot the hood and the skin have swollen up against it.
// A rope goes over both shoulders and across the breast, above the ribs: he has to carry it.
import { Group, TAU, V, ball, clamp, curve, field, hash, lerp, noise, smooth } from '../../sdf.mjs';
import { join, make } from '../../mesh.mjs';
import { f3, kelp, mussel, n3, tubeworm } from '../../matter.mjs';
import { strips } from '../../strips.mjs';
import { B, LAY } from './frame.mjs';
import { SWOLLEN, asHood, barnacle, cord, knot, lie, mixc, only, tube } from './grown.mjs';
import { hide, under } from './hide.mjs';
import { PIPES } from './bass_pipes.mjs';
const { abs, max, min, sin, cos, sqrt, floor, round, hypot, atan2, PI } = Math;

const H3 = only(3);
// ───── the heap: lobes that have run together
const LOBES = [[0, 1.56, -0.2, 0.2, 0.19, 0.118], [0.115, 1.43, -0.185, 0.135, 0.125, 0.092], [-0.165, 1.6, -0.185, 0.115, 0.125, 0.098], [0.17, 1.655, -0.19, 0.115, 0.1, 0.095], [-0.075, 1.4, -0.18, 0.1, 0.1, 0.08], [0, 1.705, -0.238, 0.24, 0.068, 0.078]];
const HEAP = new Group(LOBES.map(([x, y, z, a, b, c]) => ball([x, y, z], [a, b, c], { k: 0.05 })), { k: 0.05 });
const lumps = (x, y, z) => 0.019 * noise(x * 13, y * 13, z * 13, 21) + 0.008 * noise(x * 31, y * 31, z * 31, 22);
const heap = (x, y, z) => HEAP.d(x, y, z) - lumps(x, y, z);
const HOOD = hide(), wool = (x, y, z) => min(HOOD(x, y, z), under(x, y, z) - 0.012);
const CRUST = { c: [0.34, 0.31, 0.25], rough: 0.9, metal: 0, lay: LAY.barnacle, scl: 7,
  fine: (x, y, z) => 0.0035 * n3(x * 62, y * 62, z * 62, 221) + 0.0018 * n3(x * 150, y * 150, z * 150, 222),
  look(t) { const [x, y, z] = t.p, g = n3(x * 230, y * 230, z * 230, 223), b = f3(x * 16, y * 16, z * 16, 224), k = n3(x * 34, y * 34, z * 34, 225); let c = V.lerp([0.2, 0.185, 0.14], [0.4, 0.365, 0.29], clamp(0.4 + 0.6 * k + 0.3 * g)); c = V.lerp(c, [0.3, 0.165, 0.17], 0.6 * smooth(0.16, 0.42, b)); c = V.lerp(c, [0.085, 0.105, 0.045], 0.85 * smooth(-0.05, 0.3, -b + 0.35 * t.n[1] + 0.25 * k)); c = V.lerp(c, V.lerp([0.4, 0.2, 0.1], [0.27, 0.13, 0.08], clamp(0.5 + k)), 0.72 * smooth(0.2, 0.3, f3(x * 13, y * 13, z * 13, 234) + 0.07 * k)); t.c = V.mul(c, lerp(0.25, 1.05, smooth(0.15, 0.9, t.ao)) * (0.92 + 0.16 * g)); t.rough = 0.88; } };
function ground() {
  // where the heap meets the hood: a rim of wool and skin that has swollen against it, and is raw where they touch
  const S = SWOLLEN(58, p => smooth(0.016, 0.0, heap(...p)) * 0.95), rim = field([0, 1.53, -0.12, 0.36], (x, y, z) => { const a = heap(x, y, z), b = wool(x, y, z); return (hypot(a - 0.004, b * 1.1 - 0.001) - 0.0165 - 0.006 * noise(x * 26, y * 26, z * 26, 23)) * 0.7; }, { paint: { ...S, look(t, ...q) { S.look(t, ...q); const o = smooth(0.012, 0.028, heap(...t.p)); mixc(t, [0.07, 0.09, 0.075], 0.85 * o, 0.85); } }, bone: 3, k: 0.012, mk: 0.006 });
  return make(new Group([field([0, 1.55, -0.2, 0.37], (x, y, z) => max(heap(x, y, z) * 0.75, z + 0.085), { paint: CRUST, bone: 3, k: 0.002 }), rim]), { h: 0.0075, tris: 430, tris2: 200, hue: 0, reach: 0.014, name: 'the heap' });
}
// ───── who has settled where: the greatest first, shoulder to shoulder, the small ones into what is left
const seat = (q, up) => { const d = V.norm([sin(q) * cos(up), sin(up), -cos(q) * cos(up)]); let a = 0.5; const c = [0, 1.56, -0.13]; for (let i = 0; i < 120 && a > 0.02; i++) { const e = heap(...V.mad(c, d, a)); if (e < 0.0008) break; a -= max(e * 0.7, 0.001); } const p = V.mad(c, d, a), e = 0.012, n = V.norm([0, 1, 2].map(i => heap(...p.map((v, k) => v + (k === i ? e : 0))) - heap(...p.map((v, k) => v - (k === i ? e : 0))))); return { p, n }; };
const taken = [];
// two that everybody sees from the front as well, one over either shoulder. No further out: his arms pass there
const first = () => [[1.2, 0.72, 0.055], [-1.2, 0.74, 0.06]].flatMap(([q, up, r], i) => { const s = seat(q, up); taken.push({ ...s, r }); return barnacle(V.mad(s.p, s.n, -0.12 * r), V.norm(V.add(s.n, [0, 0.35, 0.1])), r, 200 + i, { grade: 2, bones: H3, tall: 1.15 }); });
const free = (p, r, close) => p[2] < -0.1 && p[1] < 1.785 && taken.every(q => V.len(V.sub(p, q.p)) > (r + q.r) * close) && PIPES.every(({ root, d }) => { const w = V.sub(p, root), s = max(0, V.dot(w, d)); return V.len(V.sub(w, V.mul(d, s))) > r * 0.86 + 0.02; });
function settle(n, r0, r1, grade, seed, close, tall) { const out = []; for (let i = 0; i < 900 && out.length < n; i++) { const h = k => hash(i, k, seed, 226), r = lerp(r1, r0, out.length / n) * lerp(0.92, 1.08, h(1)), s = seat((h(2) - 0.5) * 3.7, lerp(-0.8, 1.05, h(3))); if (!free(s.p, r, close)) continue; taken.push({ ...s, r }); out.push(barnacle(V.mad(s.p, s.n, -0.12 * r), V.norm(V.add(s.n, [0, 0.12, 0])), r, seed * 40 + i % 40, { grade, bones: H3, tall })); } return out.flat(); }
// ───── mussels: they stand in bunches, beaks down, wherever nobody else could
function shell(p, n, k, id) {
  const h = q => hash(id, q, 6, 227), D = V.norm(V.add(n, [0.8 * (h(1) - 0.5), 0.5 * (h(2) - 0.6), 0.5 * (h(3) - 0.5)])), W = V.norm(V.cross(D, [h(4) - 0.5, 1, h(5) - 0.5])), T = V.cross(D, W), long = 0.068 * k, P = mussel({ seed: id + 1, worn: 0.45, beak: [0, 0, 0], c: [0.075, 0.085, 0.13] }), vs = [0, 0.4, 0.78, 1], a = [0.001, 0.0135, 0.0165, 0.0075], b = [0.001, 0.0075, 0.0092, 0.005], deep = [0.001, 0.0115, 0.0098, 0.0012];
  return [1, -1].map(s => ({ nu: 2, nv: 3, vs, sparse: [[0, 1, 2], [0, 2, 3]], turn: s < 0, under: 0, seed: id, paint: P, bones: H3, at: (u, v) => { const j = round(clamp(vs.findIndex(q => q >= v - 1e-6), 0, 3)); return V.mad(V.mad(V.mad(p, D, v * long - 0.012), W, lerp(-b[j], a[j], u) * k * 1.25), T, s * (u === 0.5 ? deep[j] * k * 1.25 : 0.0003)); }, flat: (u, v) => [lerp(-0.008, 0.012, u) * k, v * long], last(t, u, v) { const r = 0.5 + 0.5 * sin(v * 30 + 3 * u), g = n3(u * 9, v * 14, id, 230); t.c = V.lerp(V.lerp(t.c, [0.07, 0.08, 0.13], 0.6), [0.36, 0.33, 0.4], 0.75 * smooth(0.45, 0.05, v + 0.12 * g) + 0.1 * r); t.c = V.lerp(t.c, [0.3, 0.28, 0.2], 0.6 * smooth(0.1, 0, min(u, 1 - u)) + 0.5 * smooth(0.9, 1, v)); t.c = V.mul(t.c, lerp(0.4, 1.05, t.ao)); t.rough = 0.2 + 0.14 * r; } }));
}
const beds = () => [[-1.0, 0.42, 3], [0.8, -0.3, 3], [0.32, 0.78, 3]].flatMap(([q, up, n], i) => Array.from({ length: n }, (_, k) => { const s = seat(q + 0.12 * (k - n / 2) + 0.05 * hash(k, i, 1, 228), up + 0.12 * ((k % 2) - 0.5)); return shell(s.p, s.n, 0.8 + 0.45 * hash(k, i, 3, 228), i * 7 + k); }).flat());
// ───── worms, and their tubes that have found a way up between the others
const worms = () => [[-0.45, 0.05, 1], [0.62, 0.4, 2], [0.1, -0.5, 3]].map(([q, up, id]) => { const s = seat(q, up), X = V.norm(V.cross(s.n, [0, 1, 0.2])), Y = V.cross(s.n, X), f = id * 2.1, P = Array.from({ length: 7 }, (_, i) => { const u = i / 6; return V.add(V.mad(s.p, s.n, 0.002 + 0.055 * u ** 2.6), V.add(V.mul(X, 0.04 * sin(u * 4 + f) * (1 - 0.3 * u)), V.mul(Y, 0.034 * cos(u * 4 + f) * (1 - 0.3 * u) + 0.03 * u))); }), T = tube(P, v => (v > 0.99 ? 0.0072 : lerp(0.005, 0.0084, v)), { nu: 4, wide: 0.04 }); return { ...T, seed: id, bones: H3, paint: tubeworm({ seed: id, step: 0.006 }), last(t, u, v) { const b = f3(t.p[0] * 40, t.p[1] * 40, t.p[2] * 40, 231); t.c = V.lerp(t.c, V.lerp([0.42, 0.37, 0.29], [0.16, 0.17, 0.08], clamp(0.4 + b)), 0.6); if (v > 0.985) t.c = [0.05, 0.03, 0.03]; t.c = V.mul(t.c, lerp(0.35, 1.0, t.ao)); } }; });
// ───── ribbons of weed, from under the heap mostly: they hang as wet things hang, and swing with the end of the veil
const weed = () => [[-0.85, -0.5, 0.26, 0.05], [-0.42, -0.78, 0.36, 0.06], [-0.2, -0.7, 0.24, 0.045], [0.3, -0.75, 0.33, 0.056], [0.62, -0.6, 0.22, 0.048], [1.15, -0.05, 0.2, 0.044], [-1.3, 0.05, 0.22, 0.046]].map(([q, up, long, wide], id) => {
  const s = seat(q, up), out = V.norm([s.n[0], 0, s.n[2]]), X = V.norm(V.cross([0, 1, 0], out)), P = kelp({ c: id % 3 ? [0.1, 0.105, 0.04] : [0.13, 0.075, 0.04], yellow: 0.12, holes: 0.3, mat: 0.12, wet: 0.95, rib: 1, seed: id + 3, soft: 0.45, width: wide }), W = [0.28, 0.8, 1, 0.9, 0.62, 0.2];
  return { nu: 2, nv: 5, under: 1, blade: true, seed: id, bones: (p, u, v) => (v > 0.35 ? [[3, 0.6], [55, 0.4 * smooth(0.35, 0.9, v)]] : [[3, 1]]), paint: P, lay: 8, scl: 12,
    at: (u, v, a, j) => { const x = u * 2 - 1, w = wide * 0.5 * (j === undefined ? 1 : W[j]) * (1 + 0.25 * x * (hash(id, j || 0, 1, 232) - 0.5)), c = V.add(V.mad(s.p, out, 0.004 + 0.022 * sin(min(1, v * 1.8) * PI * 0.5) + 0.012 * sin(v * 6 + id * 1.7) * v - 0.02 * v), [0, -long * v, 0]), tw = 0.5 * sin(v * 3 + id * 2); return V.mad(V.mad(V.mad(c, X, x * w * cos(tw) + 0.018 * sin(v * 5 + id) * v), out, x * w * sin(tw)), out, 0.006 * (1 - x * x)); },
    flat: (u, v) => [(u - 0.5) * wide, v * long], last(t, u, v) { const e = abs(u * 2 - 1), g = n3(u * 6, v * 20, id, 233); t.c = V.mul(V.lerp(t.c, [0.24, 0.22, 0.085], 0.4 * smooth(0.7, 1, e + 0.2 * g)), lerp(0.4, 1.1, t.ao)); t.rough = 0.2 + 0.2 * (1 - t.ao); } };
});
// ───── the rope he carries it by
function sling() {
  const side = s => [[[0.2, 1.62, -0.1], [0.75, 0.75, -0.35]], [[0.13, 1.6, -0.045], [0.55, 1, -0.1]], [[0.11, 1.6, 0.0], [0.5, 1, 0.55]], [[0.085, 1.6, 0.02], [0.4, 0.35, 1]], [[0.052, 1.63, 0.02], [0.2, 0.0, 1]]].map(([p, d], i) => lie([p[0] * s * (i ? 1 : 0.7), p[1], p[2]], [d[0] * s, d[1], d[2]], 0.0085).p), A = side(1), Z = side(-1).reverse(), a0 = V.add(A[0], [0.012, -0.045, -0.06]), z0 = V.add(Z[4], [-0.012, -0.045, -0.06]);
  return [{ ...cord([a0, ...A, V.add(V.lerp(A[4], Z[0], 0.5), [0, -0.007, 0.004]), ...Z, z0], 0.0118, { n: 16, nu: 4, seed: 14, pitch: 0.07, rows: 9 }), bones: asHood }];
}
export const bones = B;
export default () => { taken.length = 0; const G = ground(), all = [...first(), ...settle(11, 0.043, 0.072, 2, 1, 0.8, 1.35), ...settle(8, 0.026, 0.038, 1, 2, 0.84, 1.2), ...settle(9, 0.014, 0.021, 0, 3, 0.9, 1.1)]; return join(G, strips([...all, ...beds(), ...worms(), ...weed(), ...sling()], { cell: 0.012, tris2: 830, solid: (x, y, z) => heap(x, y, z) + 0.006 })); };

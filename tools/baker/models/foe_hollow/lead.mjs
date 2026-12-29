// What a hard-hat diver wears to stay down: two caps of copper off somebody's diving dress over the shoulders, dented, their lugs still on; and on the breast forty pounds
// of lead on straps that cross his back. The founder cast the anchor of the order into it; those who carried it have scratched in who they were.
// Caps on bones 7 and 11, everything else on 3: it lies on the hull's own barrel (whole.mjs), over whichever of the two he has on.
import { V, TAU, ball, bar, box, clamp, cut, drum, field, hash, lerp, noise, ring, smooth, Group } from '../../sdf.mjs';
import { join } from '../../mesh.mjs';
import { strips } from '../../strips.mjs';
import { cuts, engrave, f3, n3, over, stain, stitches } from '../../matter.mjs';
import { at, facing } from './whole.mjs';
import { B, GREEN, TRIM, LEAD, HIDE, PLATE, limbOf, girth, bent, buckle, hard, forge, pair } from './frame.mjs';
const { sin, cos, hypot, abs, max, min, PI, sqrt } = Math;

export const fine = 1;
const L = limbOf(B[7].slice(0, 3), B[8].slice(0, 3), [0, 0, 1], [1, 1, 0]), MID = PI / 2;
const FORM = girth([[-0.095, 0.046, 0.048, 0.046, 0.046], [-0.075, 0.075, 0.076, 0.075, 0.074], [-0.04, 0.0975, 0.1, 0.0975, 0.091], [0.01, 0.107, 0.112, 0.107, 0.095], [0.06, 0.106, 0.113, 0.106, 0.094], [0.1, 0.1, 0.108, 0.1, 0.09]], 2.1);
const cap = R => {
  const s = R ? -1 : 1, D = R ? [[2.35, 0.02, 0.05, 0.016], [1.1, -0.045, 0.03, 0.008], [0.8, 0.055, 0.03, 0.009]] : [[1.0, 0.0, 0.045, 0.014], [2.4, 0.045, 0.035, 0.011], [1.75, -0.05, 0.028, 0.007]];
  const beat = (y, q) => 0.002 * noise(q * 2.4, y * 24, s * 3, 4) - D.reduce((h, [a, b, w, d]) => h + d * smooth(w, w * 0.1, hypot((q - a) * 0.105, y - b)), 0), r = (y, q) => FORM(y, q) + beat(y, q);
  const skin = stain(GREEN(321 + s, { c: [0.7, 0.44, 0.31], green: 0.75, brown: 0.6, wear: 0.65, dents: 0.5 }), { kind: 'green', from: [0.5, 1.2, 1.95, 2.6].map(q => L.at(q, 0.05, 0.11)), long: 0.07, wide: 0.02, amount: 0.9, seed: 5 });
  const P = TRIM(323 + s, { green: 0.55, wear: 0.95 }), G = [
    bent(L, { r, mid: MID, half: y => 1.62 - 0.35 * smooth(-0.02, -0.09, y), from: -0.092, to: q => 0.088 - 0.012 * smooth(0.8, 1.6, abs(q - MID)), solid: 0.0125, corner: 0.02, roll: [0, 0.0048, 0.0036], bone: 7 }, { paint: skin }),
    // a band brazed on along the rim, bolted
    bent(L, { r: (y, q) => r(y, q) + 0.0038, mid: MID, half: 1.55, from: q => 0.05 - 0.012 * smooth(0.8, 1.6, abs(q - MID)), to: q => 0.07 - 0.012 * smooth(0.8, 1.6, abs(q - MID)), solid: 0.008, corner: 0.004, bone: 7 }, { paint: P }),
  ];
  const bolts = [0.35, 0.95, 1.57, 2.2, 2.8].flatMap((q, i) => { if (R && i === 3) return []; const y = 0.06 - 0.012 * smooth(0.8, 1.6, abs(q - MID)), c = L.at(q, y, r(y, q) + 0.0048), n = L.out(q), F = { to: n, side: L.side(q + 0.3 * i) }; return [drum(c, 0.0095, 0.0018, 0.0006, { ...F, ...hard(P, 7) }), box(V.mad(c, n, 0.0052), [0.0062, 0.0048, 0.0062], 0.0014, { ...F, ...hard(P, 7) })]; });
  // the lug on top, where the corselet was bolted to it
  const t = L.at(MID, -0.052, r(-0.052, MID)), n = V.norm(V.add(L.out(MID), V.mul(L.D, -0.55)));
  bolts.push(drum(V.mad(t, n, 0.002), 0.0165, 0.0042, 0.0015, { to: n, side: [0, 0, 1], ...hard(P, 7) }), bar(t, V.mad(t, n, 0.0165), 0.0072, 0.0066, hard(P, 7)), box(V.mad(t, n, 0.0155), [0.0175, 0.0042, 0.0052], 0.0016, { to: n, side: V.norm([0.4, 0, R ? 1 : 0.6]), ...hard(P, 7) }));
  return [new Group(G, { k: 0.0008 }), new Group(bolts, { k: 0.0008 })];
};
// ───── the lead
const MIDY = 1.3045, FACE = (x, y) => 0.2225 - 2.0 * x * x - 0.35 * (y - MIDY) ** 2;
const seg = (u, w, a, b, c, d) => { const x = c - a, y = d - b, t = clamp(((u - a) * x + (w - b) * y) / (x * x + y * y)); return hypot(u - a - x * t, w - b - y * t); };
// the anchor in its ring, cast proud; under it the weight, struck in with stamps: 40 LB
const anchor = (x, y) => { const v = y - 0.017, a = abs(x); let d = seg(a, v, 0, -0.04, 0, 0.034) - 0.0042; d = min(d, seg(a, v, 0, 0.024, 0.0185, 0.024) - 0.0032, abs(hypot(a, v - 0.0425) - 0.0072) - 0.0026); const r = hypot(a, v + 0.006), q = Math.atan2(a, -(v + 0.006)); d = min(d, q < 1.15 ? abs(r - 0.034) - 0.0042 : 9, seg(a, v, 0.0255, -0.0235, 0.0355, -0.007) - 0.0036, seg(a, v, 0.0405, -0.0225, 0.0355, -0.007) - 0.0032); return min(d, abs(hypot(x, v + 0.0005) - 0.0565) - 0.0016); };
const STAMP = [[-0.03, 0.007, -0.0335, -0.001], [-0.0335, -0.001, -0.0245, -0.001], [-0.027, 0.007, -0.027, -0.007], [-0.0185, 0.007, -0.0115, 0.007], [-0.0115, 0.007, -0.0115, -0.007], [-0.0115, -0.007, -0.0185, -0.007], [-0.0185, -0.007, -0.0185, 0.007], [0.006, 0.007, 0.006, -0.007], [0.006, -0.007, 0.0135, -0.007], [0.0195, 0.007, 0.0195, -0.007], [0.0195, 0.007, 0.0255, 0.0035], [0.0255, 0.0035, 0.0195, 0.0005], [0.0195, 0.0005, 0.0265, -0.0035], [0.0265, -0.0035, 0.0195, -0.007]];
// the names are scratches: short strokes in rows, in as many hands as there were men
const names = (x, y) => { let d = 9; [[-0.066, 0.079, 0.045, 0.1], [0.021, 0.083, 0.046, -0.06], [-0.07, -0.073, 0.04, 0.12], [0.036, -0.079, 0.034, 0.02], [-0.0715, 0.026, 0.026, 1.45], [0.068, -0.02, 0.05, 1.62]].forEach(([a, b, long, turn], i) => { const c = cos(turn), s = sin(turn), u = (x - a) * c + (y - b) * s, w = (y - b) * c - (x - a) * s; if (u < -0.002 || u > long || abs(w) > 0.006) return; const k = Math.floor(u / 0.0052), f = u - k * 0.0052, h = j => hash(k, i, j, 21); if (h(1) < 0.12) return; d = min(d, seg(f, w, 0.0008 + 0.001 * h(2), -0.0036, 0.0012 + 0.002 * h(3), 0.0036), h(4) < 0.7 ? seg(f, w, 0.001, 0.0036 * (h(5) > 0.5 ? 1 : 0), 0.0038, 0.0036 * (h(6) - 0.5) * 2) : 9, h(7) < 0.5 ? seg(f, w, 0.0038, -0.0034, 0.0036, 0.0034) : 9); }); return d; };
const SLAB = over(LEAD(331, { bloom: 0.5, dents: 0.9 }), {
  fine(x, y, z) { const v = y - MIDY; if (z < 0.19) return 0; let s = 9; for (const q of STAMP) s = min(s, seg(x, v + 0.0635, ...q)); return 0.0024 * smooth(0.0012, -0.0012, anchor(x, v)) - 0.002 * smooth(0.0021, 0.0011, s) - 0.0008 * smooth(0.0011, 0.0004, names(x, v)) - 0.0006 * cuts(x * 12, y * 12, z * 12, 7, 0.6, 0.012); },
  look(t, x, y, z) { const v = y - MIDY; if (z < 0.19) return; let s = 9; for (const q of STAMP) s = min(s, seg(x, v + 0.0635, ...q)); const a = anchor(x, v), n = smooth(0.0012, 0.0005, names(x, v)), g = smooth(-0.0006, 0.0008, a) * smooth(0.0055, 0.0008, a); t.c = V.lerp(t.c, [0.13, 0.13, 0.14], max(smooth(0.0022, 0.0012, s), g * 0.75) * 0.85); t.c = V.lerp(t.c, [0.62, 0.63, 0.65], smooth(0.001, -0.001, a) * 0.35 + n * 0.65); t.rough = lerp(t.rough, 0.4, n * 0.8); t.metal = lerp(t.metal, 1, n * 0.6); },
});
// ───── the straps lie on the barrel: from the slab's upper corner over the shoulder, across the back to the other flank, and round to its lower corner
const WAY = [[0.36, 1.392, 0.0215], [0.55, 1.428, 0.0165], [0.95, 1.466, 0.0165], [1.45, 1.486, 0.0185], [2.0, 1.47, 0.017], [2.5, 1.425, 0.015], [2.9, 1.37, 0.015], [3.35, 1.3, 0.017], [3.85, 1.245, 0.0145], [4.4, 1.222, 0.0145], [4.95, 1.213, 0.015], [5.45, 1.216, 0.016], [5.86, 1.225, 0.0215]];
const cat = u => { const n = WAY.length - 1, q = clamp(u) * n, k = min(Math.floor(q), n - 1), t = q - k, p = j => WAY[clamp(j, 0, n)], [a, b, c, d] = [p(k - 1), p(k), p(k + 1), p(k + 2)]; return [0, 1, 2].map(i => 0.5 * (2 * b[i] + (c[i] - a[i]) * t + (2 * a[i] - 5 * b[i] + 4 * c[i] - d[i]) * t * t + (3 * b[i] - a[i] - 3 * c[i] + d[i]) * t * t * t)); };
const spot = (s, u, lift = 0) => { const [a, y, o] = cat(u), f = s * a, p = at(f, y, o + lift + (s < 0 && abs(u - 0.565) < 0.09 ? 0.0052 * smooth(0.09, 0.04, abs(u - 0.565)) : 0)), n = facing(f, y); return [p, n]; };
const BELT = stitches(HIDE(341, { kind: 'belt', c: [0.31, 0.2, 0.13], cracks: 0.8, salt: 0.6, wear: 0.8 }), { rows: [], every: 0.007 });
export default () => {
  const slab = new Group([
    field([0, MIDY, 0.195, 0.14], (x, y, z) => { const f = FACE(x, y) + 0.0014 * n3(x * 30, y * 30, 1, 3), c = 0.005 * n3(x * 16, y * 16, 2, 4), a = abs(x) - 0.0795 + 0.002 * n3(y * 22, 1, 1, 5), b = abs(y - MIDY) - 0.0975 + 0.002 * n3(x * 22, 2, 1, 6), k = (a + b) * 0.7071 + 0.012, d = z - f, e = f - 0.0315 - z, r = 0.004, q = max(a, b, k) + r, w = d + r; return max((min(max(q, w), 0) + hypot(max(q, 0), max(w, 0)) - r) * 0.92, e); }, { paint: SLAB, bone: 3, stiff: true, k: 0.0008 }),
    // a corner that was dropped on stone
    cut(ball([0.092, 1.206, 0.222], [0.03, 0.017, 0.03], { k: 0.006 })),
    ...[1, -1].flatMap(s => [[0.062, 1.386], [0.062, 1.2225]].map(([x, y]) => ring([s * x, y, FACE(x, y) + 0.0035], 0.0135, 0.0036, { to: [0, 0.35, 1], side: [1, 0, 0], ...hard(TRIM(333, { green: 0.6 }), 3) }))),
  ], { k: 0.0008 });
  const N = 36, w = 0.0165, band = s => ({
    nu: 2, nv: N, under: 1, thick: 0, turn: s < 0, far: 44, seed: s, soft: 0.05,
    at: (u, v) => { const [p, n] = spot(s, v), [q] = spot(s, v + 0.01), [o] = spot(s, v - 0.01), d = V.norm(V.sub(q, o)), x = V.norm(V.cross(n, d)), e = (u - 0.5) * 2; return V.add(V.mad(p, x, e * w * -s), V.mul(n, (e ? -0.0036 : 0.0005) + 0.0008 * sin(v * 90 + s))); },
    flat: (u, v) => [(u - 0.5) * w * 2, v * 1.32], paint: BELT, edge: (u) => [smooth(0.12, 0, min(u, 1 - u)) * 0.6, 0],
    last(t, u, v) { const e = min(u, 1 - u) * w * 2, y = v * 1.32, dash = abs(((y / 0.0072) % 1) - 0.5) < 0.3 ? 1 : 0, m = smooth(0.0012, 0.0004, abs(e - 0.0036)); t.c = V.lerp(t.c, [0.62, 0.55, 0.42], m * dash * 0.8); const h = hypot(((y / 0.03) % 1 - 0.5) * 0.03, (u - 0.5) * w * 2); if (v < 0.2 || v > 0.86) t.c = V.lerp(t.c, [0.03, 0.025, 0.02], smooth(0.003, 0.0018, h) * 0.9); }, fine: (x, y, u) => -0.0009 * smooth(0.0016, 0.0006, abs(min(u, 1 - u) * w * 2 - 0.0036)), bones: () => [[3, 1]],
  });
  const straps = strips([band(1), band(-1)], { cell: 0.02, floor: 0.5 });
  const clasps = new Group([[1, 0.125], [-1, 0.13], [1, 0.9], [-1, 0.895]].flatMap(([s, u], i) => { const [p, n] = spot(s, u, 0.0005), [q] = spot(s, u + 0.01), [o] = spot(s, u - 0.01); return buckle(p, n, V.sub(q, o), 0.034, 3, 351 + i, { end: 0.04, R: 0.14, t: 0.003 }); }), { k: 0.0008 });
  const body = new Group([slab], { k: 0.0008 });
  return join(
    pair(cap, [{ name: 'caps', h: 0.0044, tris: 580, tris2: 130 }, { name: 'bolts', h: 0.0026, tris: 330, tris2: 60 }]),
    forge(slab, { name: 'slab', h: 0.0036, tris: 280, tris2: 56 }),
    straps,
    forge(clasps, { name: 'clasps', h: 0.002, tris: 290, tris2: 48, blocks: true, shade: body }),
  );
};

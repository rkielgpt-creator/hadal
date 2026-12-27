// The reef: two pauldrons of three lames. He stood still too long with his left side to the current: staghorn has climbed off that shoulder, orange cups have opened round
// its foot, worms have built their tubes, two anemones hold the place that is warmest, and the splintered end of an oar has grown into it. On the right one it is
// only beginning. Everything lies on the upper arm (bones 7 and 11); what is warm in it is meant to be seen from far off.
import { V, TAU, ball, bar, clamp, cut, field, hash, lerp, limb, noise, rope, smooth, Group } from '../../sdf.mjs';
import { join } from '../../mesh.mjs';
import { strips, coarse } from '../../strips.mjs';
import { barnacle, coral, f3, growth, n3, over, tubeworm } from '../../matter.mjs';
import { B, PLATE, EDGE, TRIM, OAK, HIDE, limbOf, girth, bent, forge } from './frame.mjs';
import { quiet } from './whole.mjs';
const { sin, cos, hypot, abs, max, min, PI } = Math;

export const fine = 1.05;
const L = limbOf(B[7].slice(0, 3), B[8].slice(0, 3), [0, 0, 1], [1, 1, 0]);
// the cap closes over the shoulder; the lames follow the sleeve
const FORM = girth([[-0.092, 0.05, 0.052, 0.05, 0.05], [-0.07, 0.079, 0.079, 0.079, 0.079], [-0.035, 0.0965, 0.097, 0.0965, 0.09], [0.01, 0.1015, 0.1035, 0.1015, 0.09], [0.06, 0.0985, 0.1025, 0.0985, 0.09], [0.13, 0.092, 0.097, 0.092, 0.085]], 2.2);
const MID = PI / 2;
// rivets along the lower edge of a lame
const row = (paint, y0, seed) => over(paint, (() => { const far = own => { const [q, y] = own(), u = (q * 0.1) / 0.027, k = Math.round(u); return [hypot((u - k) * 0.027, y - y0) / 0.0042, hash(k + 50, seed, 2, 9) < 0.15]; }; return { fine: (x, y, z, own) => { const [d, no] = far(own); return no ? -0.0015 * smooth(0.8, 0.3, d) : d < 1 ? 0.0021 * Math.sqrt(1 - d * d * 0.94) : 0; }, look(t, x, y, z, own) { const [d, no] = far(own); if (d < 1 && !no) { t.c = V.lerp(t.c, [0.5, 0.45, 0.4], 0.7 * smooth(1, 0.3, d)); t.rough = lerp(t.rough, 0.42, 0.6); t.metal = lerp(t.metal, 0.9, 0.6); } else if (d < 1.7) t.c = V.lerp(t.c, [0.06, 0.045, 0.036], smooth(1.7, 1, d) * 0.8); } }; })());
const lames = (s, grown) => {
  const sea = (p, k) => growth(p, { amount: 0.4, weed: 0.55, barnacles: 1, crust: 0.7, worms: 0.5, size: 0.0095, seed: 31 + k, where: (x, y, z) => grown * smooth(1.38, 1.5, y + 0.03 * n3(x * 12, y * 12, z * 12, 4)) * (0.8 + 0.4 * n3(x * 22, y * 22, z * 22, 5)) });
  const beat = (y, q) => 0.0035 * noise(q * 2.2, y * 26, s * 7, 3) - 0.011 * smooth(0.034, 0, hypot((q - (s > 0 ? 0.75 : 2.3)) * 0.1, y - (s > 0 ? 0.055 : 0.02)));
  const M = [PLATE(301 + s, { rust: 0.52 }), EDGE(303 + s, { rust: 0.44 }), PLATE(305 + s, { rust: 0.6 })].map(quiet);
  return [[-0.086, 0.052, 0.0058, 1.62], [0.04, 0.092, 0.0018, 1.56], [0.08, 0.131, -0.0022, 1.5]].map(([a, b, off, half], i) => bent(L, {
    r: (y, q) => FORM(y, q) + off + 0.0055 * clamp((y - a) / (b - a)) ** 2 + beat(y, q), mid: MID, half, solid: 0.0125, corner: 0.016,
    from: q => a - (i ? 0 : 0.012 * smooth(0.6, 1.6, abs(q - MID))), to: q => b - 0.007 * smooth(0.7, 1.55, abs(q - MID)) + 0.003 * noise(q * 5, i, s, 6) + (s < 0 && i === 2 ? -0.02 * smooth(0.25, 0, abs(q - 0.7)) : 0), roll: [0, 0.0036, 0], bone: 7,
  }, { paint: row(sea(M[i], i + (s > 0 ? 0 : 4)), b - 0.0125, i + s * 5) }));
};
// where the skin of the cap is, out from the shoulder joint along d
const J = B[7].slice(0, 3), onCap = (d, off = 0) => { const n = V.norm(d); let r = 0.14; for (let i = 0; i < 30; i++) { const [q, y, p] = L.into(...V.mad(J, n, r)); r -= (p - FORM(clamp(y, -0.09, 0.13), q) - 0.006 - off) * 0.8; } return V.mad(J, n, clamp(r, 0.05, 0.14)); };
// ───── staghorn: a stem that forks and forks, each arm bent toward the light, tips pale
const HORN = coral({ kind: 'branch', c: [0.74, 0.6, 0.5], dead: 0.45, tip: 0.95, seed: 41 });
const horn = (p, d, r, long, deep, seed, out = []) => {
  const j = k => hash(seed, k, deep, 11) - 0.5, up = V.norm(V.add(d, [j(1) * 0.7, 0.32 + j(2) * 0.3, j(3) * 0.7])), a = V.mad(V.mad(p, d, long * 0.5), [j(4), j(5), j(6)], long * 0.12), q = V.mad(a, up, long * 0.55), r1 = r * (deep ? 0.74 : 0.42);
  out.push(rope([p, a, q], [r, r * 0.9, r1], { n: 4, k: 0.007, paint: HORN, bone: 7, stiff: true }));
  if (deep) for (let i = 0; i < (deep > 1 ? 3 : 2); i++) { const f = (i / (deep > 1 ? 3 : 2)) * TAU + j(7 + i) * 2.2, s = V.norm(V.cross(up, [0.3, 0.2, 1])), t = V.cross(up, s), w = 0.62 + 0.4 * j(11 + i); horn(i ? V.lerp(a, q, 0.45 + 0.25 * i) : q, V.norm(V.add(up, V.add(V.mul(s, cos(f) * w), V.mul(t, sin(f) * w)))), r1 * 0.94, long * (0.66 + 0.3 * j(15 + i)), deep - 1, seed * 3 + i + 1, out); }
  return out;
};
// ───── orange cups: a wall, a mouth full of plates
const CUP = (seed, c) => over(coral({ kind: 'cup', c, dead: 0.1, seed }), { look(t, x, y, z, own) { const [a] = own(); t.c = V.lerp(t.c, V.mul(c, 1.15), 0.35); t.c = V.mul(t.c, 0.86 + 0.18 * cos(a * 12)); }, fine: (x, y, z, own) => 0.0006 * cos(own()[0] * 12) });
const cup = (d, r, h, seed) => { const c = [0.87, 0.42, 0.11], p = onCap(d, -0.004), n = V.norm(V.add(V.sub(p, J), [0, 0.03, 0])), q = V.mad(p, n, h); return [bar(p, q, r * 0.82, r, { k: 0.004, paint: CUP(seed, c), bone: 7, stiff: true }), cut(ball(V.mad(q, n, r * 0.75), [r * 0.72, r * 0.92, r * 0.72], { to: n, k: 0.0012, paint: { c: [0.5, 0.13, 0.05], rough: 0.4, soft: 0.5, lay: 27, scl: 8 } })), ball(V.mad(q, n, r * 0.22), [r * 0.34, r * 0.24, r * 0.34], { to: n, k: 0.002, paint: { c: [0.95, 0.66, 0.2], rough: 0.4, soft: 0.6, lay: 27, scl: 8 }, bone: 7, stiff: true })]; };
const worm = (d, seed, long) => { const p = onCap(d, -0.003), n = V.norm(V.sub(p, J)), s = V.norm(V.cross(n, [0.2, 1, 0.3])), t = V.cross(n, s), P = Array.from({ length: 7 }, (_, i) => { const u = i / 6, f = u * 5 + seed; return V.add(V.mad(p, n, 0.003 + long * u ** 2.2), V.add(V.mul(s, 0.014 * sin(f) * (1 - u * 0.4)), V.mul(t, 0.014 * cos(f) * (1 - u * 0.4)))); }); return [rope(P, 0.0044, { n: 14, k: 0.0015, paint: tubeworm({ seed }), bone: 7, stiff: true }), cut(ball(V.mad(P[6], V.norm(V.sub(P[6], P[5])), 0.004), 0.0036, { k: 0.0006, paint: { c: [0.1, 0.06, 0.05], rough: 0.9, lay: 2, scl: 15 } }))]; };
export default () => {
  const left = new Group(lames(1, 1), { k: 0.0008 }), right = new Group(lames(-1, 0.55).map(s => s), { k: 0.0008 });
  // ── what has grown
  const wood = OAK(311, { kind: 'drift', c: [0.55, 0.49, 0.4], checks: 1, worm: 0.9 }), O0 = [0.335, 1.395, 0.15], O1 = [0.222, 1.6, -0.2], od = V.norm(V.sub(O1, O0));
  const oar = field([...V.lerp(O0, O1, 0.5), 0.24], (() => { const S = V.norm(V.cross(od, [0, 1, 0])), U = V.cross(S, od), len = V.len(V.sub(O1, O0)); return (x, y, z) => { const d = [x - O0[0], y - O0[1], z - O0[2]], v = V.dot(d, od), a = V.dot(d, S), b = V.dot(d, U), w = lerp(0.0165, 0.034, smooth(0.6, 0.85, v / len)), h = lerp(0.0155, 0.0075, smooth(0.6, 0.85, v / len)), jag = q => 0.055 * abs(n3(a * 130, b * 130, q, 6)) + 0.01 * n3(a * 380, b * 380, q, 7), e = max(jag(1) - v, v - len + jag(2) * 0.7); return max((hypot(a / w, b / h) - 1) * min(w, h) * 0.9, e * 0.8); }; })(), { k: 0.002, paint: wood, bone: 7, stiff: true });
  oar.own = (x, y, z) => { const d = [x - O0[0], y - O0[1], z - O0[2]], S = V.norm(V.cross(od, [0, 1, 0])); return [V.dot(d, S), V.dot(d, od), V.dot(d, V.cross(S, od))]; };
  oar.paint = { ...wood, fine: (x, y, z, own) => wood.fine(...own(), own), look(t, x, y, z, own) { wood.look.call(wood, t, ...own(), own); }, lay: 10 };
  const stems = [[[0.42, 1, -0.12], 0.0145, 0.108, 3, 5], [[0.75, 0.85, 0.32], 0.0112, 0.074, 2, 9], [[0.2, 1, -0.6], 0.0112, 0.076, 2, 14]].flatMap(([d, r, long, deep, seed]) => horn(onCap(d, -0.006), V.norm(d), r, long, deep, seed));
  const reef = new Group([oar, ...stems, ball(onCap([0.5, 1, 0], -0.012), [0.05, 0.022, 0.055], { to: [0.5, 1, 0], k: 0.014, paint: coral({ kind: 'brain', dead: 0.5, c: [0.55, 0.47, 0.36], seed: 44 }), bone: 7, stiff: true }),
    ...[[[0.9, 0.7, 0.62], 0.0135, 0.02], [[1, 0.45, 0.5], 0.0115, 0.017], [[0.72, 0.6, 0.85], 0.012, 0.018], [[1, 0.65, 0.2], 0.0125, 0.021], [[1.05, 0.2, 0.72], 0.0098, 0.014], [[0.52, 0.85, 0.72], 0.0105, 0.015], [[1, 0.3, 0.2], 0.0092, 0.014], [[0.85, 0.35, 0.95], 0.0088, 0.012]].flatMap(([d, r, h], i) => cup(d, r, h, 50 + i)),
    ...worm([0.7, 0.9, -0.75], 1, 0.045), ...worm([1, 0.6, -0.55], 3, 0.036), ...worm([0.35, 0.95, 0.75], 5, 0.032), ...worm([1, 0.35, -0.2], 8, 0.03),
  ], { k: 0.0015 });
  const young = new Group([...cup([0.8, 0.8, 0.55], 0.0105, 0.014, 60), ...cup([0.95, 0.6, 0.42], 0.0088, 0.012, 61), ...worm([0.6, 1, -0.4], 11, 0.03), ...horn(onCap([0.5, 1, -0.35], -0.004), V.norm([0.4, 1, -0.3]), 0.0082, 0.034, 1, 21)], { k: 0.0015 });
  // ── anemones: a fleshy foot, and arms that move with whatever moves
  const anemone = (d, r, seed) => { const p = onCap(d, 0), n = V.norm(V.add(V.sub(p, J), [0, 0.04, 0])), s = V.norm(V.cross(n, [0.2, 0.3, 1])), t = V.cross(n, s), N = 11; return Array.from({ length: N }, (_, i) => { const f = (i / N) * TAU + 0.35 * hash(i, seed, 1, 2), ring = i % 3 ? 1 : 0.62, long = r * (1.5 + 0.7 * hash(i, seed, 2, 2)), o = V.add(V.mul(s, cos(f)), V.mul(t, sin(f))), w = V.cross(n, o); return { nu: 2, nv: 3, closed: false, under: 1, far: 6, soft: 0.6, seed: i, at: (u, v) => { const bow = v * 1.5, c = V.add(V.mad(p, n, r * 0.62 + long * sin(bow) * 0.62), V.mul(o, r * 0.55 * ring + long * (1 - cos(bow)) * 0.8 + 0.003 * sin(v * 7 + i))), q = (u - 0.5) * 2, h = r * 0.17 * (1 - v * 0.55) * (v > 0.99 ? 0.4 : 1); return V.add(V.add(c, V.mul(w, q * h)), V.mul(n, (1 - q * q) * h * 0.9)); }, flat: (u, v) => [u * 0.006, v * long], paint: { c: [0.86, 0.28, 0.16], rough: 0.3, metal: 0, soft: 0.65, lay: 27, scl: 8 }, last(q, u, v) { q.c = V.lerp(V.lerp([0.62, 0.12, 0.1], [0.92, 0.36, 0.17], v), [1, 0.78, 0.5], smooth(0.8, 1, v)); }, bones: () => [[7, 1]] }; }); };
  const foot = (d, r) => { const p = onCap(d, -0.002), n = V.norm(V.add(V.sub(p, J), [0, 0.04, 0])); return bar(p, V.mad(p, n, r * 0.55), r * 0.86, r * 0.7, { k: 0.003, paint: { c: [0.55, 0.13, 0.1], rough: 0.32, metal: 0, soft: 0.6, lay: 27, scl: 7, fine: (x, y, z) => 0.0006 * n3(x * 150, y * 150, z * 150, 3) }, bone: 7, stiff: true }); };
  const A = [[[0.95, 0.85, 0.05], 0.0215], [[0.62, 0.72, 0.98], 0.0165]];
  reef.list.push(...A.map(([d, r]) => foot(d, r)));
  const arms = strips(A.flatMap(([d, r], i) => anemone(d, r, i + 1)), { cell: 0.02, floor: 0.45 });
  // ── the straps they hang by: one round the arm, one up to the collar
  const flip = m => { const n = m.lay.length; for (let i = 0; i < n; i++) { m.pos[i * 3] *= -1; m.nrm[i * 3] *= -1; if (m.bi) for (let c = 0; c < 4; c++) if (m.bi[i * 4 + c] === 7) m.bi[i * 4 + c] = 11; } for (const k of ['idx', 'idx2']) for (let i = 0; i < m[k].length; i += 3) [m[k][i], m[k][i + 1]] = [m[k][i + 1], m[k][i]]; m.ats = m.ats.map(f => (p, N, t, px, v, k, mesh) => { f([-p[0], p[1], p[2]], [-N[0], N[1], N[2]], t, px, v, k, unflipped(mesh)); t.p = [-t.p[0], t.p[1], t.p[2]]; t.n = [-t.n[0], t.n[1], t.n[2]]; }); return m; };
  const seen = new WeakMap(), unflipped = m => { if (!seen.has(m)) { const pos = m.pos.slice(), nrm = m.nrm.slice(); for (let i = 0; i < pos.length; i += 3) { pos[i] *= -1; nrm[i] *= -1; } seen.set(m, { ...m, pos, nrm }); } return seen.get(m); };
  return join(
    forge(left, { name: 'left', h: 0.0044, tris: 360, tris2: 85, shade: reef }),
    coarse(forge(reef, { name: 'reef', h: 0.0032, tris: 860, tris2: 170, shade: left }), 0.0479, 0, { sticks: true }),
    arms,
    flip(forge(right, { name: 'right', h: 0.0044, tris: 310, tris2: 75, shade: young })), flip(forge(young, { name: 'young', h: 0.0032, tris: 150, tris2: 30, shade: right })),
  );
};

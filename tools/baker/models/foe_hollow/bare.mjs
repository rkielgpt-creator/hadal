// The same hull after the wreck. Four strakes hang on yet, none of them whole; the frames and stringers of oak stand open like a basket, a few planks are nailed on
// where somebody still cared, and where the nails gave way there is rope. The keel is bent. Two braces of leather over the shoulders carry what is left.
// One looks right through him: every rib has an inside, and light lies on it. The barrel, its lines and its paints are those of whole.mjs.
import { V, clamp, lerp, smooth, noise, hash, box, bar, rope, plate, field, cut, Group } from '../../sdf.mjs';
import { join } from '../../mesh.mjs';
import { coarse } from '../../strips.mjs';
import { over, n3, f3 } from '../../matter.mjs';
import { at, facing, crew, wall, line, edgeOf, proud, nailed, settled, armhole, neckhole, rimOf, keel, foot, NS } from './whole.mjs';
import { PLATE, EDGE, TRIM, OAK, HIDE, ROPE, buckle, hard, forge } from './frame.mjs';
const { sin, cos, hypot, abs, max, min, floor, atan2, sqrt, round, PI } = Math;

export const fine = (p, n) => (n[0] * p[0] + n[2] * p[2] < -0.02 ? 0.7 : 1.2);

const RIB = (seed, o) => ({ ...OAK(seed, { c: [0.29, 0.235, 0.175], green: 0.5, worm: 0.85, checks: 1, ...o }), glow: 0.26 });
// ───── timber that follows the barrel: P(t) → [angle, height, metres off it], wide across, deep through. It ends in splinters where `snapped` says so
const beam = (P, wide, deep, paint, { n = 12, snapped = [0, 0], up = false } = {}) => {
  const pts = Array.from({ length: n + 1 }, (_, i) => { const [a, y, o] = P(i / n); return at(a, y, o); }), dirs = pts.map((_, i) => V.norm(V.sub(pts[min(i + 1, n)], pts[max(i - 1, 0)]))), outs = Array.from({ length: n + 1 }, (_, i) => { const [a, y] = P(i / n); return facing(a, y); });
  const seg = pts.slice(1).map((p, i) => [pts[i], V.sub(p, pts[i]), V.dot(V.sub(p, pts[i]), V.sub(p, pts[i]))]), c = V.lerp(pts[0], pts[n], 0.5), mid = pts[n >> 1], C = V.lerp(c, mid, 0.5), R = max(...pts.map(p => V.len(V.sub(p, C)))) + wide + 0.01;
  let U = 0, W = 0, D = 0;
  const find = (x, y, z) => {
    let best = 1e9, k = 0, t = 0;
    for (let i = 0; i < n; i++) { const [a, d, l] = seg[i], q = clamp(((x - a[0]) * d[0] + (y - a[1]) * d[1] + (z - a[2]) * d[2]) / l), e = (x - a[0] - d[0] * q) ** 2 + (y - a[1] - d[1] * q) ** 2 + (z - a[2] - d[2] * q) ** 2; if (e < best) (best = e), (k = i), (t = q); }
    const a = V.lerp(pts[k], pts[k + 1], t), o = V.lerp(outs[k], outs[k + 1], t), d = dirs[k], s = V.norm(V.cross(d, o)), q = [x - a[0], y - a[1], z - a[2]];
    U = (k + t) / n; W = V.dot(q, s); D = V.dot(q, o);
    return V.dot(q, d);
  };
  const L = (() => { let s = 0; for (let i = 0; i < n; i++) s += sqrt(seg[i][2]); return s; })();
  const s = field([...C, R], (x, y, z) => {
    const over1 = find(x, y, z);
    let end = max(abs(over1) - 0.0005, 0) * 1;
    // splinters: the wood is gone in long teeth
    const tooth = q => 0.036 * abs(n3(W * 190, D * 160, q * 7, 21)) + 0.012 * n3(W * 420, D * 300, q * 3, 22);
    if (snapped[0]) end = max(end, tooth(1) - U * L);
    if (snapped[1]) end = max(end, tooth(2) - (1 - U) * L);
    const a = abs(W) - wide, b = abs(D) - deep, r = 0.0016;
    return (hypot(max(a + r, 0), max(b + r, 0), max(end, 0)) + min(max(a + r, b + r, end), 0) - r) * 0.85;
  }, { k: 0.0008, paint: up ? paint : { ...paint, lay: paint.lay & 63 }, stiff: true });
  // the grain runs along the beam, whatever way that is
  s.own = (x, y, z) => { find(x, y, z); return [W, U * L, D]; };
  return crew(s);
};
// wood asks for x, y, z where it was written; along a bent beam that is its own length and breadth
const along = p => ({ ...p, fine: p.fine && ((x, y, z, own) => { const q = own(); return p.fine(q[0] + 0.3, q[1], q[2] + 0.2, own); }), look: p.look && ((t, x, y, z, own) => { const q = own(); p.look.call(p, t, q[0] + 0.3, q[1], q[2] + 0.2, own); }) });

export default () => {
  // ── the frames, twelve ribs from keel to stern and back, some of them short of what they were
  const FR = [[0.36, 1.04, 1.215, 0, 1], [0.35, 1.305, 1.45, 1, 0], [0.78, 1.04, 1.445, 0, 0], [1.2, 1.04, 1.365, 0, 0], [1.72, 1.04, 1.37, 0, 0], [2.2, 1.04, 1.44, 0, 0], [2.68, 1.04, 1.46, 0, 0], [-0.36, 1.04, 1.45, 0, 0], [-0.8, 1.04, 1.262, 0, 1], [-0.76, 1.335, 1.445, 1, 0], [-1.22, 1.04, 1.365, 0, 0], [-1.74, 1.04, 1.37, 0, 0], [-2.22, 1.04, 1.19, 0, 1], [-2.18, 1.3, 1.44, 1, 0], [-2.7, 1.04, 1.46, 0, 0], [PI, 1.04, 1.47, 0, 0]];
  const ribs = new Group(FR.map(([a, y0, y1, p, q], i) => beam(t => [a + 0.035 * sin(t * 4 + i * 2) * (y1 - y0) * 2, lerp(y0, y1, t), -0.0165 + 0.002 * sin(i * 3 + t * 5) + (p ? -0.012 * (1 - t) ** 2 : 0) + (q ? 0.016 * t ** 3 : 0)], i === 15 ? 0.015 : 0.0124, 0.0092, along(RIB(121 + (i % 5), i % 4 === 1 ? { green: 0.6 } : {})), { n: 9, snapped: [p, q] })), { k: 0.0008 });
  // ── stringers, bent round outside the ribs from stem to stern, each side by itself; what the strakes were nailed to
  const ST = [[1, 1.068, 0.05, 3.09, 0, 0], [-1, 1.068, 0.05, 3.09, 0, 0], [1, 1.158, 0.06, 0.98, 0, 1], [1, 1.15, 1.66, 3.05, 1, 0], [-1, 1.158, 0.06, 1.46, 0, 1], [-1, 1.166, 1.95, 3.05, 1, 0], [1, 1.244, 0.06, 1.3, 0, 1], [1, 1.25, 1.9, 3.05, 1, 0], [-1, 1.24, 0.06, 0.66, 0, 1], [-1, 1.246, 1.36, 3.05, 1, 0], [1, 1.335, 0.06, 3.05, 0, 0], [-1, 1.33, 0.06, 0.58, 0, 1], [-1, 1.335, 1.02, 3.05, 1, 0], [1, 1.418, 0.06, 1.02, 0, 0], [-1, 1.418, 0.06, 1.02, 0, 0], [1, 1.42, 2.1, 3.05, 0, 0], [-1, 1.42, 2.1, 3.05, 0, 0]];
  const battens = new Group(ST.map(([s, y, a0, a1, p, q], i) => beam(t => { const a = lerp(a0, a1, t); return [s * a, y + 0.03 * max(cos(a), 0) ** 1.6 * smooth(1.05, 1.16, y) * smooth(1.46, 1.36, y) + 0.004 * sin(a * 3 + i) - (q ? 0.016 * t ** 4 : 0) - (p ? 0.012 * (1 - t) ** 4 : 0), -0.0035 + (p ? 0.014 * (1 - t) ** 4 : 0) + (q ? 0.02 * t ** 5 : 0)]; }, 0.0104, 0.0058, along(RIB(131 + (i % 4), i % 3 ? {} : { kind: 'drift', c: [0.5, 0.47, 0.41] })), { n: a1 - a0 > 2 ? 14 : 8, snapped: [p, q] })), { k: 0.0008 });
  // ── planks that are left of the lining, nailed over the ribs inside
  const PL = [[0.55, 1.29, 1.19, 0.6, 0.02], [2.45, 1.36, 0.0, 1.05, -0.03], [-2.55, 1.115, 0, 0.95, 0.05], [-1.5, 1.29, 0, 0.75, -0.06], [1.45, 1.1, 0, 0.85, 0.02]];
  const planks = new Group(PL.map(([a, y, , w, tilt], i) => beam(t => [a + (t - 0.5) * w, y + (t - 0.5) * tilt, -0.0285], 0.0225 - 0.002 * (i % 3), 0.0052, along(RIB(141 + i, { kind: i % 2 ? 'oak' : 'drift', c: i % 2 ? [0.25, 0.2, 0.145] : [0.36, 0.345, 0.3] })), { n: 7, snapped: [1, 1] })), { k: 0.0008 });
  // ── the iron that still hangs on. Each: strake, from and to (angles), how it was torn off
  const jag = (a, y, s, j) => 0.026 * n3(y * 34, j * 3 + s, 1, 31) + 0.012 * n3(y * 95, j + s, 2, 32);
  const piece = (j, a0, a1, o, more = () => 0, low = () => 0) => {
    const off = (a, y) => proud(j, a, y - low(a)) + more(a, y);
    return wall(off, (a, y) => off(a, y) - 0.0116, a => edgeOf(j, a) + low(a), a => edgeOf(j + 1, a) + 0.004 + low(a), line(j, PI) - 0.02 + min(low(a0), low(a1)), line(j + 1, 0) + 0.05, { paint: o, inside: (a, y) => { const b = a < a0 - 0.6 ? a + 2 * PI : a; return min((b - a0) * 0.19 - jag(a, y, 1, j), (a1 - b) * 0.19 - jag(a, y, 2, j)); } });
  };
  const curl = (a1, d, w = 0.35) => a => d * smooth(w, 0, abs(a - a1));
  const hung = a => -0.088 * smooth(-0.12, -1.42, a) ** 1.25;
  const strakes = new Group([
    // the gorget: whole, for the collar sits on it
    piece(NS - 1, -4, 4, nailed(PLATE(151, { rust: 0.62 }), NS - 1)),
    piece(NS - 2, -0.95, 1.05, nailed(EDGE(152, { rust: 0.5 }), NS - 2, { lost: 0.3 }), curl(-0.95, 0.017)),
    // the waist: the belt lies on it
    piece(0, -4, 4, nailed(PLATE(153, { rust: 0.72 }), 0, { lost: 0.25 })),
    piece(1, -0.12, 1.5, nailed(PLATE(154, { rust: 0.6 }), 1, { lost: 0.3 }), curl(1.5, 0.022)),
    // one round the left flank, one torn loose at the back on the right
    piece(3, 0.95, 2.05, nailed(EDGE(155, { rust: 0.55 }), 3, { lost: 0.35 }), curl(0.95, 0.012)),
    piece(4, -2.95, -1.8, nailed(PLATE(156, { rust: 0.7 }), 4, { lost: 0.35 }), a => 0.016 * smooth(-2.3, -1.8, a)),
    // one of the breast on the right: its far end has dropped, and it hangs across the open ribs by what holds it at the keel
    piece(5, -1.42, -0.1, nailed(EDGE(158, { rust: 0.5 }), 5, { lost: 0.4, drop: hung }), a => 0.004 + 0.017 * smooth(-0.7, -1.42, a), hung),
    piece(6, 2.3, 3.6, nailed(PLATE(157, { rust: 0.6 }), 6, { lost: 0.2 })),
    armhole(1), armhole(-1), neckhole(),
  ], { k: 0.0008 });
  // ── brass: the keel, knocked out of true, its foot in two lengths, what is left of the rims
  const bend = y => 0.0085 * smooth(0.075, 0, abs(y - 1.235)) - 0.004 * smooth(1.33, 1.42, y);
  const RIM = TRIM(161, { green: 0.75, wear: 0.8 });
  const rim = (s, i0, i1) => { const P = rimOf(s, 0.004), Q = P.slice(i0, i1 + 1); return crew(rope(Q, Q.map((_, i) => (i < 1 || i > Q.length - 2 ? 0.0045 : 0.0074)), { n: Q.length * 2, k: 0.001, paint: RIM, stiff: true })); };
  const brass = new Group([keel(1.036, 1.43, bend, TRIM(162, { green: 0.62, wear: 0.95 })), foot(1.036, 1.17, 0.02, TRIM(163, { green: 0.8, wear: 0.4 })), foot(1.31, 1.44, 0.02, TRIM(164, { green: 0.7, wear: 0.5 })), rim(1, 0, 11), rim(1, 24, 36), rim(-1, 0, 13), rim(-1, 22, 36)], { k: 0.001 });
  // ── rope where nails gave way: turns round the crossing of a rib and a stringer, pulled tight, and a tail
  const LASH = ROPE(165, { r: 0.0042, c: [0.55, 0.49, 0.37], fray: 0.8, lay: 0.026 });
  const knots = [[0.8, 1.17], [-0.78, 1.25], [2.2, 1.34], [-1.22, 1.342], [-2.7, 1.25]].flatMap(([a, y], i) => {
    const p = at(a, y, -0.008), o = facing(a, y), u = V.norm(V.cross([0, 1, 0], o)), v = V.cross(o, u), q = (x, h, d) => V.add(p, V.add(V.add(V.mul(u, x), V.mul(v, h)), V.mul(o, d)));
    const turn = (s, d) => Array.from({ length: 11 }, (_, k) => { const f = (k / 10) * 2 * PI * 1.0, w = 0.0165 * sin(f), z = 0.0165 * cos(f); return q((w * 0.72 + d) * 1, s * w * 0.72 + d * -s, z); });
    return [...[[1, -0.0046], [1, 0.0046], [-1, 0]].map(([w, d]) => rope(turn(w, d), 0.0047, { n: 14, k: 0.0006, paint: LASH, stiff: true })),
      rope([q(0.004, -0.008, 0.017), q(0.007, -0.024, 0.02), q(0.004, -0.048 - 0.012 * (i % 3), 0.013), q(0.008, -0.066 - 0.016 * (i % 3), 0.0145)], [0.004, 0.0038, 0.0038, 0.0046], { n: 8, k: 0.0006, paint: LASH, stiff: true })].map(crew);
  });
  const lashings = new Group(knots, { k: 0.0008 });
  // ── the braces: from the gorget in front over the shoulder to the gorget behind; bones 6 and 10 take their middle
  const brace = s => {
    const B = s > 0 ? 6 : 10, P = [[0.118, 1.395, 0.162], [0.15, 1.468, 0.142], [0.182, 1.518, 0.09], [0.205, 1.53, 0.012], [0.196, 1.522, -0.062], [0.162, 1.475, -0.118], [0.128, 1.405, -0.146]].map(p => [s * p[0], p[1], p[2]]);
    const R = rope(P, 0.01, { n: 30 }), centre = [s * 0.12, 1.42, 0], w = 0.0195, h = 0.0034;
    const f = field([s * 0.165, 1.46, 0, 0.2], (x, y, z) => { const q = R.own(x, y, z), rr = q[2]; if (rr > 0.045) return rr - 0.03; const c = V.norm(V.sub([x, y, z], centre)); let k = 0, best = 9; return bandAt(x, y, z); }, { k: 0.0008, paint: HIDE(166, { kind: 'belt', c: [0.3, 0.19, 0.12], cracks: 0.9, salt: 0.6, wear: 0.8 }), bone: [[3, 0], [3, 0.12], [B, 0.36], [B, 0.64], [3, 0.88], [3, 1]] });
    // a strap is flat: its breadth lies along X where it goes over the shoulder
    const N = 40, C = Array.from({ length: N + 1 }, (_, i) => { const u = (i / N) * (P.length - 1), k = min(floor(u), P.length - 2), t = u - k, p = j => P[clamp(j, 0, P.length - 1)], a = p(k - 1), b = p(k), c = p(k + 1), d = p(k + 2); return [0, 1, 2].map(q => 0.5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t * t * t)); });
    const F = C.map((c, i) => { const d = V.norm(V.sub(C[min(i + 1, N)], C[max(i - 1, 0)])), o = V.norm(V.sub([c[0], c[1], c[2]], [s * 0.09, 1.38, 0])), oo = V.norm(V.sub(o, V.mul(d, V.dot(o, d)))); return [d, oo, V.cross(d, oo)]; });
    let UU = 0, WW = 0, DD = 0;
    const bandAt = (x, y, z) => { let best = 1e9, k = 0; for (let i = 0; i <= N; i++) { const e = (x - C[i][0]) ** 2 + (y - C[i][1]) ** 2 + (z - C[i][2]) ** 2; if (e < best) (best = e), (k = i); } const q = V.sub([x, y, z], C[k]), [d, o, w1] = F[k]; UU = k / N; WW = V.dot(q, w1); DD = V.dot(q, o) + 0.0; const e = k === 0 || k === N ? abs(V.dot(q, d)) - 0.004 : -1, a = abs(WW) - w, b = abs(DD) - h - 0.0006 * cos(WW * 160), r = 0.0012; return (hypot(max(a + r, 0), max(b + r, 0), max(e, 0)) + min(max(a + r, b + r), 0) - r) * 0.9; };
    f.along = (x, y, z) => { bandAt(x, y, z); return UU; };
    f.own = (x, y, z) => { bandAt(x, y, z); return [WW, UU * 0.42, DD]; };
    return f;
  };
  const straps = new Group([brace(1), brace(-1)], { k: 0.0008 });
  const shells = new Group(settled(strakes, [[-2.5, 1.292, 0.0096], [-2.42, 1.305, 0.0074], [-2.58, 1.306, 0.006], [0.72, 1.115, 0.0092], [0.8, 1.127, 0.007], [0.66, 1.131, 0.0058], [-1.4, 1.068, 0.0082], [-1.32, 1.055, 0.0062]]), { k: 0.0008 });
  const all = [ribs, battens, planks, strakes, brass, lashings, shells], rest = g => new Group(all.filter(q => q !== g), { k: 0.0008 });
  return join(
    coarse(forge(strakes, { name: 'strakes', h: 0.0044, tris: 1230, tris2: 260, shade: rest(strakes) }), 0.0402, 0, { sticks: true }),
    coarse(forge(ribs, { name: 'ribs', h: 0.0038, tris: 520, tris2: 120, shade: rest(ribs) }), 0.0763, 0, { sticks: true }),
    coarse(forge(battens, { name: 'stringers', h: 0.0034, tris: 520, tris2: 120, shade: rest(battens) }), 0.02, 0, { sticks: true }),
    coarse(forge(planks, { name: 'planks', h: 0.0046, tris: 180, tris2: 50, shade: rest(planks) }), 0.0224, 0, { sticks: true }),
    forge(brass, { name: 'keel and rims', h: 0.0034, tris: 430, tris2: 100, shade: rest(brass) }),
    coarse(forge(lashings, { name: 'lashings', h: 0.0021, tris: 360, tris2: 60, shade: rest(lashings) }), 0.0105, 0, { sticks: true }),
    coarse(forge(straps, { name: 'braces', h: 0.0036, tris: 230, tris2: 50 }), 0.0267, 0, { sticks: true }),
    forge(shells, { name: 'barnacles', h: 0.0026, tris: 130, tris2: 20, blocks: true, shade: rest(shells) }),
  );
};

// Stone that has lain under a sea, for every landscape (docs/CLIMES.md). One body has its form in three sizes:
//   large    two to five masses that lean on one another, and a few great breaks where a side of it came away
//   middle   beds and joints, worked out where the water ran, and hollows that it licked
//   small    chips along the breaks. What is finer still is in the picture of the stone (its layer)
// Weather made it round, so its shading runs on without a crease; it is sharp only along the breaks. What has settled on it (moss, turf, salt, pitch) is a body of its own
// that lies on it, thick and with an edge. At its foot are the ground that has gathered there and the pieces that came off.
import { TAU, V, Group, clamp, field, fbm, hash, lerp, noise, smooth, cells } from '../sdf.mjs';
import { make, sheet } from '../mesh.mjs';
import { lump, one } from './_laid.mjs';
import { chips } from './_rock.mjs';
const { abs, exp, floor, hypot, max, min, sin, cos } = Math;
const mixc = (a, b, t) => a.map((v, i) => lerp(v, b[i], clamp(t)));
const smax = (a, b, k) => { const h = max(k - abs(a - b), 0) / k; return max(a, b) + h * h * k * 0.25; }, smin = (a, b, k) => -smax(-a, -b, k);

// one mass: a many-sided thing with all its edges worn
function mass(c, half, s, cuts, round, keep) {
  const P = [];
  for (let i = 0; i < cuts; i++) {
    const y = 1 - (2 * (i + 0.5)) / cuts + (hash(i, 1, 0, s) - 0.5) * 0.4, r = Math.sqrt(max(0, 1 - y * y)), a = i * 2.39996 + (hash(i, 2, 0, s) - 0.5) * 1.1, n = V.norm([r * cos(a), y, r * sin(a)]);
    P.push([...n, hypot(n[0] * half[0], n[1] * half[1], n[2] * half[2]) * lerp(keep, 1.02, hash(i, 3, 0, s))]);
  }
  return (X, Y, Z) => {
    const x = X - c[0], y = Y - c[1], z = Z - c[2];
    let d = -1e9;
    for (const p of P) d = smax(d, p[0] * x + p[1] * y + p[2] * z - p[3], round);
    return d;
  };
}
// The stone as a field. half: half its size · s: which one · masses, spread: how many lean together and how far out · cuts, keep: how many-sided the masses are, how much of a full
// round is left · round: how far their edges are worn (a share of the smallest half) · bed, ledge, dip: how thick the layers are, how far one stands out, how they lie · joint, gape ·
// pit: how deep it is licked out · breaks: how many sides came away · foot: how much wider it is where it goes into the ground · tall: the masses stand like a stack of chimneys
export function rock(half, o = {}) {
  const { s = 1, masses = 3, spread = 0.7, cuts = 12, keep = 0.8, round = 0.42, bed = 0.36, ledge = 0.09, dip = [0.12, 0.07], joint = 0.9, gape = 0.07, pit = 0, breaks = 2, foot = 0.2, tall = 0, gnarl = 1 } = o, m0 = min(...half), base = 0.62 * half[1];
  const list = [mass([0, base, 0], half, s, cuts, round * m0, keep)];
  for (let i = 1; i < masses; i++) {
    const a = hash(s, i, 41) * 1.5 + i * 2.3 + s, k = lerp(0.42, 0.72, hash(s, i, 42)), h = [half[0] * k * 1.08, half[1] * k * lerp(0.75, tall ? 1.7 : 1.15, hash(s, i, 43)), half[2] * k * 1.08];
    list.push(mass([sin(a) * half[0] * spread, h[1] * 0.6, cos(a) * half[2] * spread], h, s + i * 13, cuts - 2, round * m0 * 0.8, keep));
  }
  const B = Array.from({ length: breaks }, (_, i) => {
    const a = hash(s, i, 61) * TAU, n = V.norm([sin(a), lerp(-0.05, 0.6, hash(s, i, 62)), cos(a)]);
    return [...n, hypot(n[0] * half[0], n[1] * half[1], n[2] * half[2]) * lerp(0.5, 0.74, hash(s, i, 63)) + n[1] * base];
  });
  const at = (x, y, z) => {
    let d = 1e9;
    for (const m of list) d = smin(d, m(x, y, z), 0.24 * m0);
    if (d > 0.6 * m0 + 0.3) return [d - ledge - foot, 0];
    const w = (y + dip[0] * x + dip[1] * z + 0.24 * bed * noise(x * 0.9, y * 0.5, z * 0.9, s + 4)) / bed, k = floor(w), t = w - k, out = b => hash(b, 5, 0, s) - 0.5, near = min(t, 1 - t) * bed;
    d += ledge * lerp(out(k), out(k + 1), smooth(0.74, 1, t)) + 0.6 * ledge * exp(-((near / 0.05) ** 2)) * smooth(-0.15, 0.3, noise(x * 0.8, k * 1.7, z * 0.8, s + 6));
    const q = cells((x + 0.3 * y * (hash(s, 1, 0, 2) - 0.5)) / joint + 0.25 * noise(x * 1.3, y * 0.8, z * 1.3, s + 7), floor(k / 3) * 7.3 + 0.5, z / joint, s + 9);
    d += gape * exp(-((((q[1] - q[0]) * joint) / 0.09) ** 2)) * smooth(-0.15, 0.3, noise(x * 0.8, y * 0.8, z * 0.8, s + 11));
    if (pit) d += pit * smooth(0.5, 0.1, cells(x / 0.42, y / 0.34, z / 0.42, s + 13)[0]) * smooth(-0.1, 0.35, noise(x * 0.7, y * 0.7, z * 0.7, s + 14));
    d += gnarl * (0.07 * m0 * fbm(x * 1.5, y * 1.5, z * 1.5, 2, s + 16) + 0.022 * fbm(x * 5, y * 5, z * 5, 2, s + 17));
    let b = -1e9;
    for (const p of B) b = max(b, p[0] * x + p[1] * y + p[2] * z - p[3]);
    b += breaks ? chips(x, y, z, 0.42, s + 20) * 0.075 : 0;
    const flare = foot * smooth(0.5 * half[1], -0.05, y);
    return [max(d, b) - flare, b > d - 0.025 ? 1 : 0];
  };
  const F = field([0, base, 0, V.len(half) * (1 + 0.45 * spread) + foot + 0.1], (x, y, z) => at(x, y, z)[0] * 0.72, { k: 0.02 });
  F.fresh = (x, y, z) => at(x, y, z)[1];
  F.beds = (x, y, z) => floor((y + dip[0] * x + dip[1] * z + 0.24 * bed * noise(x * 0.9, y * 0.5, z * 0.9, s + 4)) / bed);
  return F;
}
// how it looks: base, pale (on what stands out), dark (in the folds), damp (where water runs), fresh (where it broke), soil (at the foot). band: how much its beds differ
export const skin = (F, { s = 1, base = [0.4, 0.41, 0.4], pale, dark, damp, fresh, soil = [0.3, 0.27, 0.22], band = 0.16, dust = 0.2, rough = [0.62, 0.84], lay, broke, low = 0.34 } = {}) => {
  pale = pale || V.mul(base, 1.5); dark = dark || V.mul(base, 0.42); damp = damp || V.mul(base, 0.66); fresh = fresh || V.mul(base, 1.22);
  return v => {
    const [x, y, z] = v.p, up = v.n[1], n = fbm(x * 0.9, y * 0.9, z * 0.9, 3, s + 31), b = F.beds ? hash(F.beds(x, y, z), 8, 0, s) - 0.5 : 0, br = F.fresh ? F.fresh(x, y, z) : 0;
    let c = V.mul(base, 1 + band * 2 * b + 0.3 * n);
    c = mixc(c, damp, 0.5 * smooth(0.08, 0.4, fbm(x * 2.2, y * 0.32, z * 2.2, 3, s + 43)) * (1 - smooth(0.2, 0.6, up)));
    c = mixc(c, pale, 0.62 * clamp(v.edge * 0.9) + dust * smooth(0.35, 0.95, up));
    c = mixc(c, dark, 0.75 * clamp(-v.edge * 1.3));
    c = mixc(c, V.mul(fresh, 1 + 0.3 * n), 0.8 * br);
    c = mixc(c, V.mul(soil, 0.85 + 0.5 * n), 0.75 * smooth(low, 0.02, y + 0.2 * fbm(x * 2, 1, z * 2, 2, s + 50)));
    v.c = c;
    v.rough = lerp(rough[0], rough[1], clamp(0.5 + 0.5 * up + 0.4 * n - 0.3 * br));
    if (br && broke !== undefined) v.lay = broke;
    else if (lay !== undefined) v.lay = lay;
  };
};
// What lies on it: moss, turf, felt, salt, pitch. It is thick, so the stone's own skin is moved out where it lies, and from its edges stands or hangs what it is made of (fringe below).
// f: the stone's distance · much: how much of what faces up it has · thick: metres · steep: how far down the sides it goes · hang: it has run down · lumpy: in cushions
const lies = (f, { s = 1, much = 0.5, thick = 0.09, steep = 0.3, hang = 0, lumpy = 0.45, from = -9 } = {}) => {
  const T = (x, y, z) => { const e = 0.08, u = (f(x, y + e, z) - f(x, y - e, z)) / (2 * e * 0.72); return smooth(0, 0.34, u + 0.55 * fbm(x * 1.2, y * (hang ? 0.22 : 0.7), z * 1.2, 3, s + 71) - lerp(1.02, 0.12, much) + steep * 0.5) * smooth(from - 0.1, from + 0.15, y); };
  return { T, d: (x, y, z) => { const d = f(x, y, z); if (d > thick * 2.2 || d < -0.3) return d; const t = T(x, y, z); return t > 0 ? d - 0.72 * thick * smooth(0, 0.5, t) * (0.8 + lumpy * noise(x * 2.8, y * 2.8, z * 2.8, s + 73) + 0.5 * lumpy * noise(x * 7, y * 7, z * 7, s + 74)) : d; } };
};
// the last word on a corner of the skin where something lies: c: [in its folds, on its cushions]
const covered = (T, { s = 1, c = [[0.12, 0.15, 0.06], [0.3, 0.34, 0.16]], lay = 29, rough = 0.95, soft = 0.12, glow = 0 }) => v => {
  const [x, y, z] = v.p, t = T(x, y, z);
  if (t < 0.04) return;
  const n = fbm(x * 3, y * 3, z * 3, 2, s + 77), k = smooth(0.12, 0.5, t);
  v.c = mixc(V.mul(v.c, 1 - 0.45 * smooth(0, 0.2, t)), mixc(c[0], c[1], clamp(0.42 + 0.9 * n + 0.3 * v.n[1] + 0.35 * v.edge + 0.3 * (t - 0.6))), k);
  v.rough = lerp(v.rough, rough, k);
  v.soft = soft * k;
  if (glow) v.glow = glow * k;
  if (k > 0.5) v.lay = lay;
};
// Blades, strands, needles or drops on what lies there. n: how many bunches, len, wide: of one blade, blades: to a bunch · c: [root, tip] · where: [least, most] of the cover · stand: how far they
// point up rather than out · hang: how far they droop · gleam: light at the tip
export function fringe(m, T, { n = 40, len = [0.14, 0.34], wide = 0.035, blades = 3, c = [[0.1, 0.13, 0.05], [0.4, 0.47, 0.2]], where = [0.15, 0.85], stand = 0.5, hang = 0.45, soft = 0.3, lay = 30, scl = 3, gleam = 0, rough = 0.8, s = 1, round = 0 } = {}) {
  const at = v => [m.pos[v * 3], m.pos[v * 3 + 1], m.pos[v * 3 + 2]], up = v => [m.nrm[v * 3], m.nrm[v * 3 + 1], m.nrm[v * 3 + 2]], L = [];
  let sum = 0;
  for (let i = 0; i < m.idx.length; i += 3) { const [a, b, c_] = [m.idx[i], m.idx[i + 1], m.idx[i + 2]], A = at(a), B = at(b), C = at(c_), g = V.mul(V.add(V.add(A, B), C), 1 / 3), t = T(...g); if (t < where[0] || t > where[1] || g[1] < 0.12) continue; const w = V.len(V.cross(V.sub(B, A), V.sub(C, A))); L.push([(sum += w), a, b, c_]); }
  if (!L.length) return null;
  const pos = [], nrm = [], col = [], mat = [], idx = [];
  for (let i = 0; i < n; i++) {
    const q = hash(i, 1, s + 91) * sum, [, a, b, c_] = L.find(l => l[0] >= q) || L[L.length - 1], r1 = Math.sqrt(hash(i, 2, s + 91)), r2 = hash(i, 3, s + 91), w = [1 - r1, r1 * (1 - r2), r1 * r2], mix3 = f => V.add(V.add(V.mul(f(a), w[0]), V.mul(f(b), w[1])), V.mul(f(c_), w[2])), p = mix3(at), N = V.norm(mix3(up));
    for (let k = 0; k < blades; k++) {
      const h = x => hash(i, k, x, s + 93), z = V.norm(V.add(V.mul(N, 1 - 0.6 * stand), [1.1 * (h(1) - 0.5), stand, 1.1 * (h(2) - 0.5)])), l = lerp(len[0], len[1], h(3)), side = V.norm(V.cross(z, [cos(h(4) * TAU), 0.2, sin(h(4) * TAU)])), o = V.mad(V.mad(p, side, (h(5) - 0.5) * wide * 2.4), N, -0.03), tip = V.mad(o, z, l), M_ = V.norm(V.add(N, [0, 0.8, 0])), v0 = pos.length / 3, tone = 0.8 + 0.4 * h(6);
      tip[1] -= hang * l;
      // three corners, seen from either side
      for (const [q, v] of [[V.mad(o, side, -wide / 2), 0], [V.mad(o, side, wide / 2), 0], [tip, 1]]) { pos.push(...q); nrm.push(...M_); col.push(...V.mul(c[v], tone), rough); mat.push(v ? 1 : 0.55, 0, gleam * v, soft); }
      if (round) { const m_ = V.lerp(o, tip, 0.62); m_[1] += 0.12 * hang * l; pos.push(...V.mad(m_, side, -wide * 0.62), ...V.mad(m_, side, wide * 0.62)); for (let u = 0; u < 2; u++) nrm.push(...M_), col.push(...V.mul(mixc(c[0], c[1], 0.6), tone), rough), mat.push(0.9, 0, gleam * 0.4, soft); idx.push(v0, v0 + 1, v0 + 4, v0, v0 + 4, v0 + 3, v0 + 3, v0 + 4, v0 + 2, v0 + 1, v0, v0 + 4, v0 + 4, v0, v0 + 3, v0 + 4, v0 + 3, v0 + 2); }
      else idx.push(v0, v0 + 1, v0 + 2, v0 + 1, v0, v0 + 2);
    }
  }
  const K = pos.length / 3;
  return { pos: Float32Array.from(pos), nrm: Float32Array.from(nrm), col: Float32Array.from(col), mat: Float32Array.from(mat), lay: new Uint8Array(K).fill(lay), scl: new Float32Array(K).fill(scl), idx: Uint32Array.from(idx) };
}
// the ground that has gathered round the foot of it, and what came off. R: far enough out to be clear of it · soil: [by the stone, further out] · wide, high: metres · n: how many pieces
export function foot(f, R, look, { s = 1, soil = [[0.2, 0.17, 0.13], [0.34, 0.3, 0.23]], lay = 1, scl = 1.6, wide = 0.6, high = 0.16, n = 7, size = [0.07, 0.2], sides = 14, rough = 0.92 } = {}) {
  const r0 = Array.from({ length: sides }, (_, i) => { const a = (i / sides) * TAU; let r = R; while (r > 0.05 && f(sin(a) * r, 0.08, cos(a) * r) > 0) r -= 0.04; return r; }), out = u => { const k = ((u % 1) + 1) % 1 * sides, i = floor(k); return lerp(r0[i % sides], r0[(i + 1) % sides], k - i); };
  const ring = sheet(sides, 3, (u, v) => { const a = -u * TAU, k = 0.75 + 0.6 * noise(sin(a) * 1.6, cos(a) * 1.6, 1, s + 81), row = Math.round(v * 3), r = max(0.05, out(-u) + [-0.16, 0.1 * wide, 0.55 * wide, 1.0 * wide][row] * (row ? k : 1)); return [sin(a) * r, [high * 1.15 * k, high * 0.62 * k, 0.015, -0.55][row], cos(a) * r]; },
    (u, v) => { const a = -u * TAU, n_ = fbm(sin(a) * 2.6, v * 2, cos(a) * 2.6, 3, s + 83); return { c: V.mul(mixc(soil[0], soil[1], v * 1.3), 0.85 + 0.45 * n_), rough, ao: lerp(0.45, 1, clamp(v * 1.8)), lay, scl }; });
  return one(ring, Array.from({ length: n }, (_, i) => { const u = (i + 0.7 * hash(i, 1, s + 85)) / n, a = u * TAU, k = lerp(size[0], size[1], hash(i, 2, s + 85) ** 2), r = out(u) + lerp(-0.02, 0.75 * wide, hash(i, 3, s + 85)) + k * 0.4; return lump([sin(a) * r, k * 0.32, cos(a) * r], k, s * 7 + i, look); }));
}
// All of it. o: the words of rock() and skin(), and h, tris, lay, scl, sharp: how sharp a turn is an edge (degrees), cover: { … of lies() and covered(), fringe: { … } } or none,
// foot_: { … } or null, more(mesh, f): anything else that belongs on it
export function stone(half, o = {}) {
  const F = rock(half, o), s = o.s || 1, base = o.base || [0.4, 0.41, 0.4], R = max(half[0], half[2]) * (1 + (o.spread === undefined ? 0.7 : o.spread)) + 0.5;
  F.paint = { c: base, lay: o.lay || 0, scl: o.scl || 2 };
  return weathered([F], { h: clamp(max(...half) * 0.045, 0.05, 0.2), tris: 1000, foot_: {}, R, F, ao: 0.55 * max(1, max(...half) * 0.5), ...o });
}
// The same for a body that was put together otherwise (cliffs with doors in them, benches of a quarry). g: its shapes, foot_ only where it is asked for
export function weathered(g, o = {}) {
  const G = g instanceof Group ? g : new Group(g), s = o.s || 1, h = o.h || 0.1, f = (x, y, z) => G.d(x, y, z), base = o.base || [0.4, 0.41, 0.4], look = skin(o.F || {}, { ...o, s }), C = o.cover && { s, ...o.cover }, on = C && lies(f, C), last = C && covered(on.T, C), pale = o.fresh || V.mul(base, 1.2);
  const body = on ? new Group([field([...G.around.slice(0, 3), G.around[3] + 0.2], on.d, { paint: { c: base, lay: o.lay || 0, scl: o.scl || 2, tone: (x, y, z) => (on.T(x, y, z) > 0.28 ? 0.45 : 1) } })]) : G;
  const m = make(body, { h, tris: o.tris || 1200, ao: o.ao || 0.7, hold: o.hold, crisp: { deg: o.sharp || 47, flat: 0.1 }, log: false, touch: v => { look(v); if (o.also) o.also(v); if (last) last(v); } });
  return one(m, C && C.fringe ? fringe(m, on.T, { s, ...C.fringe }) : null, o.more ? o.more(m, f, on && on.T) : null,
    o.foot_ ? foot(f, o.R || 6, (p, N) => ({ c: V.mul(pale, 0.72 + 0.4 * hash(floor(N[0] * 9), floor(N[1] * 9), floor(N[2] * 9), s)), rough: 0.8, lay: o.lay || 0, scl: 2 }), { s, soil: o.soil && [V.mul(o.soil, 0.62), o.soil], ...o.foot_ }) : null);
}

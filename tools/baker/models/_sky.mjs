// A skyline (src/core/skyline.js): great shapes all round [0, 0, 0], which are only ever seen from there. So whatever faces away from the middle is left out, and a shape is as
// simple as it can be and keep its outline. Metres; the sea hangs at 44. The landmark of a region stands towards +z.
import { V, TAU, clamp, hash, lerp, noise, smooth } from '../sdf.mjs';
import { decodeRaw, encodeMesh, encodeRaw } from '../pack.mjs';
const { sin, cos, abs, max, min, sqrt, exp } = Math, RAD = TAU / 360;
const SLICES = 24;
const mix = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));
export const AMBER = [1, 0.52, 0.16], TALLOW = [1, 0.72, 0.36], GREEN = [0.24, 0.85, 0.42], RED = [1, 0.13, 0.05];

export class Ring {
  constructor() {
    this.pts = [];
    this.tris = [];
    this.mark = false; // true while the landmark is made: that fades for whoever stands before the real one
    this.at(0, 150);
  }
  // from here on everything is put round this place: a degrees round (to the right, as one sees it), D metres off, y up. x goes right, z away. turn, lean: how the shape stands there
  at(a, D, y = 0, { turn = 0, lean = 0, tip = 0, s = 1 } = {}) {
    const f = -a * RAD, Z = [sin(f), 0, cos(f)], X = [-cos(f), 0, sin(f)], t = turn * RAD, l = lean * RAD, p = tip * RAD;
    let x = V.add(V.mul(X, cos(t)), V.mul(Z, sin(t))), z = V.add(V.mul(Z, cos(t)), V.mul(X, -sin(t))), u = [0, 1, 0];
    [x, u] = [V.add(V.mul(x, cos(l)), V.mul(u, -sin(l))), V.add(V.mul(u, cos(l)), V.mul(x, sin(l)))];
    [z, u] = [V.add(V.mul(z, cos(p)), V.mul(u, -sin(p))), V.add(V.mul(u, cos(p)), V.mul(z, sin(p)))];
    this.F = { o: [Z[0] * D, y, Z[2] * D], x, y: u, z, s };
    this.where = a * 31 + D;
    return this;
  }
  to([x, y, z]) {
    const { o, x: X, y: Y, z: Z, s } = this.F;
    return V.mad(V.mad(V.mad(o, X, x * s), Y, y * s), Z, z * s);
  }
  dir([x, y, z]) {
    const { x: X, y: Y, z: Z } = this.F;
    return V.norm(V.mad(V.mad(V.mul(X, x), Y, y), Z, z));
  }
  // P: [place, normal]…, T: triangles, look(place in the shape, normal in the shape, i) → { c, glow, ao, sway, code }. thin: how many metres across, if that is so little that
  // it is no loss in a mirror
  put(P, T, look, thin = 9) {
    const o = this.pts.length;
    P.forEach(([p, n], i) => this.pts.push({ p: this.to(p), n: this.dir(n), l: look(p, n, i), mark: this.mark }));
    for (const [a, b, c] of T) {
      const A = this.pts[o + a], B = this.pts[o + b], C = this.pts[o + c], f = V.cross(V.sub(B.p, A.p), V.sub(C.p, A.p)), out = V.add(V.add(A.n, B.n), C.n), m = V.dot(f, out) < 0 ? -1 : 1, k = V.len(f);
      if (k < 1e-6 || (V.dot(f, A.p) * m) / k / V.len(A.p) > 0.3) continue; // it turns its back on the middle
      const t = m < 0 ? [o + a, o + c, o + b] : [o + a, o + b, o + c];
      t.thin = max(A.l.glow || 0, B.l.glow || 0) > 0.2 ? 9 : thin * this.F.s;
      this.tris.push(t);
    }
    return this;
  }
  // a net of faces: at(p, q) → [place, normal]
  net(P, Q, at, look, thin) {
    const pts = [], T = [];
    for (let q = 0; q <= Q; q++) for (let p = 0; p <= P; p++) pts.push(at(p, q));
    for (let q = 0; q < Q; q++) for (let p = 0; p < P; p++) { const i = q * (P + 1) + p; T.push([i, i + 1, i + P + 2], [i, i + P + 2, i + P + 1]); }
    return this.put(pts, T, look, thin);
  }
  // a flat shape with a rim: its outline [x, y]… once round, z where its face is, d how deep the rim goes back
  board(line, look, { z = 0, d = 0, up = 0 } = {}) {
    const n = line.length, pts = line.map(([x, y]) => [[x, y, z], [0, up, -1]]), T = ears(line);
    if (d) for (let i = 0; i < n; i++) { const a = line[i], b = line[(i + 1) % n], N = [(b[1] - a[1]) * T.turn, (a[0] - b[0]) * T.turn, 0], o = pts.length; for (const [p, k] of [[a, 0], [b, 0], [b, d], [a, d]]) pts.push([[p[0], p[1], z + k], N]); T.push([o, o + 1, o + 2], [o, o + 2, o + 3]); }
    return this.put(pts, T, look);
  }
  // a square block standing on its middle
  box([x, y, z], [w, h, d], look) {
    const L = [[-w, 0], [w, 0], [w, h], [-w, h]].map(([a, b]) => [x + a, y + b]);
    this.board(L, look, { z: z - d, d: d * 2 });
    return this;
  }
  // a round thing: [height, width]… from the foot up
  turned(line, sides, look, [x, y, z] = [0, 0, 0]) {
    const Q = line.length - 1, slope = i => { const a = line[max(0, i - 1)], b = line[min(Q, i + 1)]; return [b[0] - a[0], a[1] - b[1]]; };
    return this.net(sides, Q, (p, q) => { const a = (p / sides) * TAU, [h, r] = line[q], [o, u] = slope(q); return [[x + sin(a) * r, y + h, z + cos(a) * r], [sin(a) * o, u, cos(a) * o]]; }, look);
  }
  // a spar from a to b, r0 and r1 half as thick as it is there
  pole(a, b, r0, r1, look, sides = 3) {
    const T = V.norm(V.sub(b, a)), X = V.norm(V.cross(T, abs(T[2]) > 0.9 ? [1, 0, 0] : [0, 0, 1])), Y = V.cross(X, T);
    return this.net(sides, 1, (p, q) => { const f = (p / sides) * TAU + 0.5, N = V.add(V.mul(X, cos(f)), V.mul(Y, sin(f))); return [V.mad(q ? b : a, N, q ? r1 : r0), N]; }, look, r0 + r1);
  }
  // a rope from a to b that hangs through by sag: a ribbon with its flat to the middle
  rope(a, b, r, look, sag = 0, n = sag ? 5 : 1) {
    const at = t => V.add(V.lerp(a, b, t), [0, -sag * 4 * t * (1 - t), 0]);
    return this.net(1, n, (p, q) => { const t = q / n, d = V.norm(V.sub(at(min(1, t + 0.05)), at(max(0, t - 0.05)))), s = V.norm([d[1], -d[0], 0]); return [V.mad(at(t), s, p ? r : -r), [0, 0.3, -1]]; }, look, 2 * r);
  }
  // a bent spar, a rib: at(t) its middle, r(t) half its width
  bow(at, r, n, look, flat = 0.6) {
    return this.net(4, n, (p, q) => { const t = q / n, d = V.norm(V.sub(at(min(1, t + 0.02)), at(max(0, t - 0.02)))), X = V.norm(V.cross(d, [0, 0, 1])), Y = V.cross(X, d), f = (p / 4) * TAU, N = V.add(V.mul(X, cos(f)), V.mul(Y, sin(f))); return [V.add(at(t), V.add(V.mul(X, cos(f) * r(t)), V.mul(Y, sin(f) * r(t) * flat))), N]; }, look);
  }
  // a window with light behind it: x, y the middle of its sill
  pane(x, y, w, h, c, { z = -0.05, glow = 1, code = 0, tip = 0.35 } = {}) {
    const k = h * (1 - tip);
    return this.put([[x - w / 2, y], [x + w / 2, y], [x + w / 2, y + k], [x, y + h], [x - w / 2, y + k]].map(([a, b]) => [[a, b, z], [0, 0, -1]]), [[0, 1, 2], [0, 2, 4], [4, 2, 3]], p => ({ c, glow: glow * lerp(1, 0.7, (p[1] - y) / h), code }));
  }
  // rising ground: a from A0 to A1 degrees in n steps, at(a, v) → [how far off, how high], v from 0 at its foot to 1 at its ridge
  land(A0, A1, n, rows, at, look) {
    this.F = { o: [0, 0, 0], x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1], s: 1 };
    const where = (p, q) => { const a = lerp(A0, A1, p / n), [D, y] = at(a, q / rows), f = -a * RAD; return [sin(f) * D, y, cos(f) * D]; };
    return this.net(n, rows, (p, q) => { const x = where(p, q), X = V.sub(where(min(n, p + 1), q), where(max(0, p - 1), q)), Y = V.sub(where(p, min(rows, q + 1)), where(p, max(0, q - 1))); let N = V.cross(X, Y); if (V.dot(N, x) > 0) N = V.mul(N, -1); return [x, N]; }, look);
  }
  // a flat piece of the lamp that the engine moves (0.5 is what says so): made round the middle, seen from -z
  fly(line, c, glow) {
    const T = ears(line), o = this.pts.length;
    for (const p of line) this.pts.push({ p, n: [0, 0, -1], l: { c, glow, code: 0.5 }, mark: true });
    for (const [a, b, d] of T) { const t = T.turn > 0 ? [o + a, o + d, o + b] : [o + a, o + b, o + d]; t.thin = 9; this.tris.push(t); }
    return this;
  }
  mesh() {
    const used = new Map(), order = [...this.tris].sort((a, b) => this.far(b) - this.far(a)), of = t => Uint32Array.from(t.flatMap(t => [...t]).map(i => (used.has(i) || used.set(i, used.size), used.get(i)))), idx = of(order), n = used.size;
    const m = { pos: new Float32Array(n * 3), nrm: new Float32Array(n * 3), col: new Float32Array(n * 4), mat: new Float32Array(n * 4), lay: new Uint8Array(n), scl: new Float32Array(n).fill(4), idx, idx2: of(order.filter(t => t.thin > 0.75)) };
    for (const [i, k] of used) {
      const { p, n: N, l, mark } = this.pts[i];
      m.pos.set(p, k * 3);
      m.nrm.set(N, k * 3);
      m.col.set([...l.c, mark ? 1 : 0.8], k * 4);
      m.mat.set([l.ao === undefined ? 1 : l.ao, l.code || 0, l.glow || 0, l.sway || 0], k * 4);
    }
    return m;
  }
  // as the pack keeps it. The triangles lie in slices of the horizon, so that the engine can draw what is in view and no more (src/core/skyline.js), and in every slice from the far
  // ones to the near ones: that far off, the depth buffer cannot tell apart what lies less than two metres apart. head.sec: where the slices begin,
  // the first of them right behind whoever looks at the landmark; the last one is the lamp
  pack(name) {
    const { head, bin } = encodeMesh(this.mesh()), q = decodeRaw(bin, head), P = (1 << head.pb) - 1, at = (i, k) => head.lo[k] + (q.p[k][i] / P) * head.ext, sec = [], to = new Map();
    const cut = ix => {
      const T = [], from = new Array(SLICES + 2).fill(0);
      for (let i = 0; i < ix.length; i += 3) { const t = [ix[i], ix[i + 1], ix[i + 2]], x = t.reduce((s, v) => s + at(v, 0), 0), z = t.reduce((s, v) => s + at(v, 2), 0); const a = (Math.atan2(x, z) / TAU + 1.5) % 1, k = q.b[5][t[0]] === 128 ? SLICES : (a * SLICES) | 0; if (k < SLICES) for (const v of t) { const d = abs(((Math.atan2(at(v, 0), at(v, 2)) / TAU - (k + 0.5) / SLICES + 2) % 1) - 0.5) * 360 - 180 / SLICES; if (d > 9) throw new Error(`${name}: a triangle at ${Math.round(540 - a * 360) % 360} degrees hangs ${d.toFixed(1)} degrees out of its slice, and would be missing at the edge of the picture. Make it of narrower pieces`); } T.push({ t, k, d: max(...t.map(v => Math.hypot(at(v, 0), at(v, 2)))), i }); }
      T.sort((a, b) => a.k - b.k || (a.k === SLICES ? a.i - b.i : b.d - a.d));
      for (const { k } of T) from[k + 1]++;
      for (let i = 0; i <= SLICES; i++) from[i + 1] += from[i];
      sec.push(from);
      return Uint32Array.from(T.flatMap(({ t }) => t).map(v => (to.has(v) || to.set(v, to.size), to.get(v))));
    };
    const ix = cut(q.ix), ix2 = cut(q.ix2), move = a => { const b = new a.constructor(a.length); for (const [v, k] of to) b[k] = a[v]; return b; };
    const out = encodeRaw({ p: q.p.map(move), lay: move(q.lay), scl: move(q.scl), e: q.e.map(move), b: q.b.map(move), ix, ix2 });
    console.log(`  ${name}: ${ix.length / 3} triangles, ${ix2.length / 3} in a mirror, ${head.v} vertices; in one view about ${Math.round(max(...sec[0].slice(0, SLICES).map((_, i) => [0, 1, 2, 3, 4, 5, 6, 7].reduce((s, j) => { const k = (i + j) % SLICES; return s + sec[0][k + 1] - sec[0][k]; }, 0))))} at the most`);
    return { head: { ...head, sec }, bin: out };
  }
  far(t) {
    if (this.pts[t[0]].l.code === 0.5) return 0;
    return max(...t.map(i => Math.hypot(this.pts[i].p[0], this.pts[i].p[2])));
  }
}
// the triangles of a flat outline, cut off one ear at a time. turn: which way round it goes
function ears(line) {
  const n = line.length, area = line.reduce((s, a, i) => { const b = line[(i + 1) % n]; return s + a[0] * b[1] - b[0] * a[1]; }, 0), turn = area > 0 ? 1 : -1, L = line.map((_, i) => i), T = [];
  const side = (a, b, c) => ((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])) * turn;
  for (let guard = 0; L.length > 3 && guard < 4000; guard++) {
    const k = L.length, i = guard % k, [p, q, r] = [L[(i + k - 1) % k], L[i], L[(i + 1) % k]], [a, b, c] = [line[p], line[q], line[r]];
    if (side(a, b, c) <= 1e-9) { if (abs(side(a, b, c)) <= 1e-9) L.splice(i, 1); continue; }
    if (L.some(j => j !== p && j !== q && j !== r && side(a, b, line[j]) > 0 && side(b, c, line[j]) > 0 && side(c, a, line[j]) > 0)) continue;
    T.push([p, q, r]);
    L.splice(i, 1);
  }
  if (L.length === 3) T.push(L);
  T.turn = turn;
  return T;
}

// ───── shapes that more than one region has
const shade = (c, s = 1) => (p, n, i) => ({ c: c.map(v => v * (0.8 + 0.4 * hash(i, s, 3, 7))), ao: clamp(0.45 + p[1] * 0.12, 0.45) });
export { shade, mix, RAD };
// a boat stood on its stern, with its deck boarded up towards us: h high, w wide. bow: how sharp it runs out
export function boat(R, h, w, c, { bow = 1.7, d = 0.35, rake = 0.07, s = 1 } = {}) {
  const Q = 6, half = v => (w / 2) * (0.78 + 0.22 * sin(min(1, v * 2.2) * 1.57)) * sqrt(max(0, 1 - v ** bow)), T = q => 1 - (1 - q / Q) ** 1.35;
  return R.net(5, Q, (p, q) => {
    const v = T(q), x = half(v), X = [-1, -0.94, 0, 0, 0.94, 1][p], bulge = [0, 0.5, 0, 0, 0.5, 0][p];
    if (p === 0 || p === 5) return [[X * x, v * h, rake * h * v * v], [X, 0.25, -0.2]];
    if (p === 1 || p === 4) return [[X * x, v * h, rake * h * v * v - 0.12 * w], [X * bulge, 0.1, -1]];
    return [[0, v * h, rake * h * v * v - 0.14 * w * (1 - v)], [0, 0.1, -1]];
  }, (p, n, i) => ({ c: c.map(v => v * (0.75 + 0.5 * hash((p[0] * 7) | 0, (p[1] * 0.9) | 0, s, 5))), ao: clamp(0.4 + (p[1] / h) * 1.2, 0.4) }));
}
// a boat upside down: l long, w wide, h high, its keel along x
export function upturned(R, l, w, h, c, { s = 1, wall = 0 } = {}) {
  return R.net(8, 3, (p, q) => {
    const u = (p / 8) * 2 - 1, k = sqrt(max(0, 1 - abs(u) ** 2.6)), f = (q / 3) * 1.45, y = wall + (h - wall) * sin(f) * (0.86 + 0.14 * u * u) * (0.35 + 0.65 * k), z = -(w / 2) * cos(f) * k;
    return [[(u * l) / 2 * (1 + 0.05 * sin(f)), q === 0 ? 0 : y, z], [u * 0.4, sin(f) + 0.1, -cos(f)]];
  }, (p, n, i) => ({ c: c.map(v => v * (0.75 + 0.5 * hash((p[1] * 2) | 0, (p[0] * 0.5) | 0, s, 5))), ao: clamp(0.45 + (p[1] / h) * 0.8, 0.45) }));
}
// three spars as high as the sea with a bell under their crossing: each holds up its own piece of the sea
export function seabell(R, c, metal, { h = 43, foot = 11, s = 1, bell = 1 } = {}) {
  const top = [0, h - 5, 0], wood = shade(c, s), look = (p, n) => ({ c: mix(metal, metal.map(v => v * 0.45), clamp(0.5 - n[1] * 0.3 + 0.4 * noise(p[0], p[1], p[2], s))), ao: 1 });
  for (let i = 0; i < 3; i++) { const f = (i / 3) * TAU + s, g = [sin(f), 0, cos(f)]; R.pole(V.add(V.mul(g, foot), [0, -3, 0]), V.add(V.mul(g, -1.9), [0, h + 3, 0]), 0.95, 0.5, wood); for (const y of [0.22, 0.52]) { const G = [sin(f + TAU / 3), 0, cos(f + TAU / 3)], q = foot * (1 - y) * 1.05; R.pole(V.add(V.mul(g, q), [0, h * y * 0.92, 0]), V.add(V.mul(G, q), [0, h * y * 0.92, 0]), 0.32, 0.32, wood, 3); } }
  R.pole(top, [0, h - 13 * bell, 0], 0.3, 0.3, wood);
  const b = bell * 0.95, y = h - 13 * bell - 7.4 * b;
  R.turned([[0, 4.35], [1, 3.6], [2.7, 2.7], [5.6, 2.2], [6.9, 1.3], [7.4, 0.3]].map(([u, r]) => [u * b, r * b]), 9, look, [0, y, 0]);
  R.turned([[-0.9 * b, 0.05], [-0.4 * b, 0.8 * b]], 5, wood, [0, y, 0]);
  return R;
}
// a ship that lies as it came down: l long, masts broken or not
export function wreck(R, a, D, { l = 34, h = 7, lean = 14, turn = 0, masts = 3, s = 1, y = -2, c = [0.2, 0.17, 0.15], sail = [0.27, 0.27, 0.22] }) {
  const wood = k => shade(c, k);
  R.at(a, D, y, { lean, turn });
  const P = 9, side = v => h * (0.62 + 0.38 * abs(v) ** 2.2 + (v > 0.6 ? 0.25 * (v - 0.6) : 0)), at = i => (i / P) * 2 - 1;
  R.net(P, 2, (p, q) => { const u = at(p), k = sqrt(max(0.02, 1 - abs(u) ** 3.2)), t = q / 2; return [[u * l * 0.5 * (0.9 + 0.1 * t), side(u) * t, -3.2 * k * (0.45 + 0.55 * sin(t * 1.5))], [u * 0.5, 0.25 - 0.5 * (1 - t), -1]]; }, wood(s));
  for (let i = 0; i < masts; i++) {
    const x = l * (-0.27 + 0.27 * i), H = lerp(17, 25, hash(s, i, 31)) * (hash(s, i, 33) > 0.8 ? 0.45 : 1);
    R.pole([x, h * 0.5, 0], [x + 0.4, H, 0], 0.5, 0.24, wood(s + i), 4);
    if (H < 14) continue;
    for (const [v, w] of [[0.55, 6], [0.78, 4.2]]) { const k = 2.4 * (hash(s, i, v * 100) - 0.5); R.pole([x - w, H * v - k, 0], [x + w, H * v + k, 0], 0.22, 0.2, wood(s + 5)); }
    for (const q of [-1, 1]) R.rope([x, H * 0.95, 0], [x + q * l * 0.17, h * 0.66, 0], 0.11, wood(s + 7));
    // what is left of a sail
    if (hash(s, i, 35) > 0.45) { const w = 4.6, v = H * 0.55, r = j => hash(s, i, 40 + j); R.board([[x - w, v], [x - w * 0.8, v - 5 * r(1)], [x - w * 0.3, v - 2.5 - 3 * r(2)], [x + w * 0.1, v - 1.2], [x + w * 0.5, v - 4.5 * r(3) - 1], [x + w, v]].reverse(), p => ({ c: sail, sway: clamp((v - p[1]) / 14, 0, 0.4) }), { z: -0.3 }); }
  }
}
// living rock, or what stands like it: h high and w wide at its foot, top: how much of that is left at its head, ledges: how often it steps back. look(v, i) may add light
export function crag(R, h, w, c, { s = 1, top = 0.45, sides = 7, rows = 5, rough = 0.28, ledges = 0, look = () => null, x = 0, z = 0 } = {}) {
  return R.net(sides, rows + 1, (p, q) => {
    if (q > rows) return [[x + w * top * 0.12 * noise(s, 1, 2, 3), h * 1.03, z], [0, 1, 0]];
    const a = (p / sides) * TAU, v = q / rows, P = p % sides, step = ledges ? (((v * ledges + 0.35 * hash(P, s, 8)) | 0) / ledges) * 0.75 + v * 0.25 : v,
      r = (w / 2) * lerp(1, top, step ** 0.8) * (1 + rough * (1.3 * (hash(P, s, 3) - 0.5) + 1.1 * noise(sin(a) * 1.3 + s, v * 2.6, cos(a) * 1.3, s) + 0.5 * (hash(P, q, s, 3) - 0.5))) * (q === 0 ? 1.25 : 1),
      y = h * v * (1 + 0.34 * v * (hash(P, s, 6) - 0.6) + 0.04 * noise(sin(a) * 2, s, cos(a) * 2, 5));
    return [[x + sin(a) * r, y, z + cos(a) * r], [sin(a), q === rows ? 0.8 : 0.2 + 0.5 * noise(a, v * 7, s, 9), cos(a)]];
  }, (p, n, i) => ({ c: c.map(v => v * (0.72 + 0.5 * hash(i, s, 3, 7))), ao: clamp(0.35 + (p[1] / h) * 0.9, 0.35), ...look(min(1, p[1] / h), i, p) }));
}
// giant kelp far off, that stands up to the sea and streams to one side
export function weed(R, c, { x = 0, z = 0, s = 1, h = 46, n = 11, long = 7 } = {}) {
  const at = v => [x + 2.2 * v + 1.5 * noise(v * 2, s, 1, 3), h * v, z], put = k => p => ({ c: c.map(v => v * k), ao: 0.45 + 0.55 * clamp(p[1] / 20), sway: clamp(p[1] / 44) * 0.9 });
  R.net(1, 5, (p, q) => { const a = at(q / 5); return [[a[0] + (p ? 0.2 : -0.2), a[1], a[2]], [0, 0.2, -1]]; }, put(0.6), 1);
  for (let i = 0; i < n; i++) {
    const v = lerp(0.12, 0.97, (i + 0.6 * hash(i, s, 2)) / n), [a, b] = at(v), l = long * (0.6 + 0.7 * hash(i, s, 3)) * (0.7 + 0.5 * v), m = hash(i, s, 7) < 0.2 ? -0.6 : 1, w = 0.32 + 0.3 * hash(i, s, 4), d = 0.1 + 0.55 * hash(i, s, 5), look = put(0.7 + 0.6 * hash(i, s, 6));
    R.net(1, 2, (p, q) => { const t = q / 2, W = w * [0.4, 1.1, 0.05][q]; return [[a + m * l * t, b + l * (0.32 * t - (0.32 + d) * t * t) + (p ? W : -W) * 0.95, z - 0.2], [0, 0.5, -1]]; }, p => { const g = look(p); return { ...g, sway: min(1, g.sway + 0.12 * abs((p[0] - a) / l)) }; }, i & 1 ? 0.5 : 1);
  }
}
// a pointed arch: w wide and h high inside, t thick, d deep
export function arch(R, w, h, t, c, { y = 0, x = 0, z = 0, d = 3, s = 1 } = {}) {
  const n = 7, foot = h * 0.5, line = [], P = (k, o) => { const r = w / 2 + o, u = k / n, f = u * 1.25; return [(r - (1 - cos(f)) * r * 1.46), foot + (sin(f) / sin(1.25)) * (h - foot + o)]; };
  for (let i = 0; i <= n * 2 + 2; i++) { const j = i <= n + 1 ? i : n * 2 + 2 - i, m = i <= n + 1 ? -1 : 1, [a, b] = j === 0 ? [[w / 2, 0], [w / 2 + t, 0]] : [P(j - 1, 0), P(j - 1, t)]; line.push([a, b].map(([u, v]) => [x + (j === n + 1 ? 0 : m * u), y + v])); }
  const N = line.length - 1, look = shade(c, s);
  R.net(1, N, (p, q) => [[...line[q][p], z], [0, 0.1, -1]], look);
  return R.net(1, N, (p, q) => { const [u, v] = line[q][0], [a, b] = line[q][1], n = V.norm([u - a, v - b, 0]); return [[u, v, z + p * d], n]; }, (p, n, i) => ({ c: c.map(v => v * 0.7), ao: 0.5 }));
}
// one of the hooded ones, as large as a tower, with a light in its hands. arm: it holds the light out to that side instead, -1 left or 1 right
export function colossus(R, h, c, light, { s = 1, turn = 0, arm = 0 } = {}) {
  const k = h / 30, big = h > 20, look = (p, n, i) => ({ c: c.map(v => v * (0.74 + 0.45 * hash(i, s, 5, 7) * (p[1] < 21 * k ? 1 : 0.6))), ao: clamp(0.4 + p[1] / h, 0.4) }), P = big ? 14 : 8, Y = big ? [0, 3, 7, 11, 15, 18.5, 21.2, 22.8, 24, 24.8] : [0, 7, 15, 20, 23, 24.8], W = big ? [6.4, 5.5, 4.7, 4.3, 4.5, 4.7, 4.1, 3, 2.1, 1.7] : [6.4, 4.7, 4.5, 4.4, 2.9, 1.7];
  // the robe in deep folds, the shoulders, the hood drawn forward
  R.net(P, Y.length - 1, (p, q) => {
    const a = (p / P) * TAU + turn, y = Y[q], r = W[q], fold = 1 + (y < 16 ? 0.13 : 0.03) * (p % 2 ? 1 : -1);
    return [[sin(a) * r * fold * k * 1.08, y * k, cos(a) * r * fold * k * 0.8], [sin(a), 0.2, cos(a)]];
  }, look);
  R.net(big ? 10 : 7, 5, (p, q) => {
    const a = (p / (big ? 10 : 7)) * TAU, v = q / 5, y = lerp(23.6, 30.4, v), r = [1.9, 2.75, 2.9, 2.5, 1.55, 0.1][q];
    return [[sin(a) * r * k, y * k, (cos(a) * r * 1.08 - 0.9 * (1 - v)) * k], [sin(a), v - 0.3, cos(a)]];
  }, look);
  // the dark under it
  R.board([[-1.25, 24.6], [1.25, 24.6], [1.7, 26.6], [1.1, 28.4], [0, 29.2], [-1.1, 28.4], [-1.7, 26.6]].map(([x, y]) => [x * k, y * k]), () => ({ c: c.map(v => v * 0.16), ao: 0.2 }), { z: -4.1 * k });
  const flame = (x, y, z, r) => R.put([[-0.9, 0], [0.9, 0], [1.2, 1.5], [0.4, 3.9], [0.1, 6.4], [-0.5, 3.5], [-1.1, 1.4]].map(([u, v]) => [[x + u * r * k, y + v * r * k, z], [0, 0, -1]]), [[0, 1, 2], [0, 2, 6], [6, 2, 3], [6, 3, 5], [5, 3, 4]], (p, n, i) => ({ c: light, glow: i < 2 ? 1 : i === 4 ? 0.5 : 0.85, code: 0.07 }));
  if (arm) {
    // one arm out over the way, its sleeve hanging down in folds, and the bowl on its open hand
    const m = arm, S = [m * 3.4 * k, 21.4 * k, -0.6 * k], H = [m * 13.2 * k, 23.4 * k, -2.4 * k];
    R.pole(S, H, 1.75 * k, 0.8 * k, look, 6);
    R.net(6, 1, (p, q) => { const t = p / 6, a = V.lerp(S, H, t * 0.86), fall = lerp(12.5, 2.6, t ** 0.7) + (p % 2 ? 0.9 : 0); return [[a[0] - m * (q ? 0.7 * t : 0) * k, a[1] - (q ? fall * k : -0.6 * k), a[2] - (p % 2 ? 0.7 : 0.1) * k], [p % 2 ? 0.5 : -0.5, 0.1, -1]]; }, look);
    R.turned([[0, 0.4], [0.7, 1.7], [1.5, 2.2], [1.5, 1.6]].map(([y, r]) => [y * k, r * k]), 8, look, [H[0] + m * 0.9 * k, H[1] + 0.3 * k, H[2]]);
    flame(H[0] + m * 0.9 * k, H[1] + 1.6 * k, H[2] - 0.5 * k, 1.15);
    // the other lies on its breast
    R.pole([-m * 4.3 * k, 20 * k, -0.4 * k], [m * 0.6 * k, 18.2 * k, -5 * k], 1.6 * k, 1.1 * k, look, 6), R.pole([-m * 3 * k, 18.8 * k, -2.4 * k], [-m * 2.6 * k, 10.5 * k, -4 * k], 1.4 * k, 0.6 * k, look, 4);
    return R;
  }
  // two sleeves that meet at a bowl, and the flame in it
  for (const m of [-1, 1]) R.pole([m * 4.3 * k, 20 * k, -0.4 * k], [m * 0.9 * k, 17.6 * k, -5.6 * k], 1.7 * k, 1.05 * k, look, 6), R.pole([m * 3.4 * k, 18.4 * k, -1.6 * k], [m * 2.7 * k, 11.5 * k, -3.6 * k], 1.3 * k, 0.5 * k, look, 4);
  R.turned([[0, 0.5], [0.9, 1.9], [1.5, 2.3], [1.5, 1.7]].map(([y, r]) => [y * k, r * k]), 8, look, [0, 17.3 * k, -6.2 * k]);
  flame(0, 18.6 * k, -6.6 * k, 0.95);
  return R;
}
// a round tower of plates or brick: [height, width]…, with hoops
export function stack(R, line, c, { x = 0, z = 0, s = 1, sides = 10, glow = 0, fire = [1, 0.32, 0.06] } = {}) {
  const H = line[line.length - 1][0];
  return R.turned(line, sides, (p, n, i) => { const v = p[1] / H, h = glow * smooth(0.9, 1, v); return { c: mix(c.map(k => k * (0.75 + 0.45 * hash(i, s, 3, 7))), fire, h), glow: h, ao: clamp(0.4 + v * 0.8, 0.4), code: h ? 0.1 : 0 }; }, [x, 0, z]);
}
// smoke that goes up from [x, y, z] and leans with the current. r0, r1: how wide it is at its foot and up under the sea
export function plume(R, [x, y, z], r0, r1, c, { h = 60, drift = 26, s = 1, fire = 0 } = {}) {
  const Q = 6;
  return R.net(6, Q, (p, q) => {
    const a = (p / 6) * TAU, v = q / Q, r = lerp(r0, r1, v ** 0.8) * (1 + 0.24 * noise(sin(a) + s, v * 5, cos(a), s)), X = x + drift * v ** 1.7 + 2.4 * sin(v * 7 + s) * v;
    return [[X + sin(a) * r, y + h * v, z + cos(a) * r], [sin(a), 0, cos(a)]];
  }, (p, n) => { const v = clamp((p[1] - y) / h); return { c: mix(c, [0.9, 0.3, 0.08], fire * exp(-v * 7)), glow: 0.35 * fire * exp(-v * 8), ao: 1 - 0.75 * smooth(0.45, 1, v), code: 0.6 + 0.08 * hash(s, 3, 5), sway: 0 }; });
}

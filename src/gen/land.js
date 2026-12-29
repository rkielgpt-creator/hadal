// ───────────────────────── the land of a country: one height for every point, from the lay (lay.js) and from what the great forms ask for (forms.js) ─────────────────────────
// Nothing here remembers anything: the same country gives the same height to whoever asks, in whatever order the ground is built.
const DEEP2 = -2.6, // the bed under black water
  RISE = 3; // shelves of the land lie half a storey apart

// ───── shapes: how far a point is from the edge of one, negative inside
// a round or drawn-out patch with an uneven edge
class Round {
  constructor(x, z, r, o = {}) {
    Object.assign(this, { x, z, r, a: 1, yaw: 0, wob: 0.14, f: 0.05, s: 0 }, o);
    this.co = cos(this.yaw);
    this.si = sin(this.yaw);
    const m = r * max(1, this.a) * (1 + this.wob * 1.5);
    this.bb = [x - m, z - m, x + m, z + m];
  }
  d(x, z) {
    const px = x - this.x, pz = z - this.z, u = px * this.co - pz * this.si, v = (px * this.si + pz * this.co) / this.a,
      l = sqrt(u * u + v * v);
    return (l - this.r) * (this.a < 1 ? this.a : 1) + (this.wob ? this.wob * this.r * 1.5 * gnoise(x * this.f + this.s, z * this.f - this.s) : 0);
  }
}
// along a line of points [x, z, half width]
class Band {
  constructor(pts, o = {}) {
    Object.assign(this, { pts, wob: 0, f: 0.07, s: 0 }, o);
    let x0 = 1e9, z0 = 1e9, x1 = -1e9, z1 = -1e9;
    for (const p of pts) {
      const m = p[2] + this.wob * 1.2;
      x0 = min(x0, p[0] - m);
      z0 = min(z0, p[1] - m);
      x1 = max(x1, p[0] + m);
      z1 = max(z1, p[1] + m);
    }
    this.bb = [x0, z0, x1, z1];
  }
  d(x, z) {
    const P = this.pts;
    let best = 1e9;
    for (let i = 1; i < P.length; i++) {
      const a = P[i - 1], b = P[i], bx = b[0] - a[0], bz = b[1] - a[1],
        t = sat(((x - a[0]) * bx + (z - a[1]) * bz) / (bx * bx + bz * bz || 1)), dx = x - a[0] - bx * t, dz = z - a[1] - bz * t,
        d = sqrt(dx * dx + dz * dz) - a[2] - (b[2] - a[2]) * t;
      if (d < best) best = d;
    }
    return best + (this.wob ? this.wob * gnoise(x * this.f + this.s, z * this.f - this.s) : 0);
  }
}
class Block {
  constructor(x, z, w, d, yaw = 0, o = {}) {
    Object.assign(this, { x, z, w, dd: d, yaw, round: 0.6, wob: 0, f: 0.09, s: 0 }, o);
    this.co = cos(yaw);
    this.si = sin(yaw);
    const m = hypot(w, d) + this.wob * 1.2;
    this.bb = [x - m, z - m, x + m, z + m];
  }
  d(x, z) {
    const px = x - this.x, pz = z - this.z;
    return boxD(px * this.co - pz * this.si, px * this.si + pz * this.co, this.w, this.dd, this.round) + (this.wob ? this.wob * gnoise(x * this.f + this.s, z * this.f - this.s) : 0);
  }
}

// ───── what can be done to the land. at(h, x, z, u, v): x, z is the point, u, v the same point pushed about by the blocks of rock it lies in
// level a shape: raise it (m 1), cut it (m -1) or both (0). run: how wide its edge is, so 1.4 for a cliff and 8 for a slope
class Level {
  constructor(shape, y, o = {}) {
    Object.assign(this, { shape, y, run: 1.4, m: 0, tilt: null, k: 1 }, o);
    const b = shape.bb, r = this.run + 1.5;
    this.bb = [b[0] - r, b[1] - r, b[2] + r, b[3] + r];
  }
  at(h, x, z, u, v) {
    const rock = this.run < 3, d = rock ? this.shape.d(u, v) : this.shape.d(x, z);
    if (d >= this.run) return h;
    const t = (d <= 0 ? 1 : 1 - smooth(0, this.run, d)) * this.k, y = this.tilt ? this.y + (x - this.shape.x) * this.tilt[0] + (z - this.shape.z) * this.tilt[1] : this.y;
    if (this.m > 0 ? y <= h : this.m < 0 && y >= h) return h;
    return h + (y - h) * t;
  }
}
// a road: points [x, z, y], level across, falling away steeply where it is cut into a slope or carried over one
class Track {
  constructor(pts, w, o = {}) {
    Object.assign(this, { pts, w, soft: 0 }, o);
    let x0 = 1e9, z0 = 1e9, x1 = -1e9, z1 = -1e9, len = 0;
    pts.forEach((p, i) => {
      if (i) len += hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]);
      x0 = min(x0, p[0]);
      z0 = min(z0, p[1]);
      x1 = max(x1, p[0]);
      z1 = max(z1, p[1]);
    });
    const m = w + 3.4;
    this.len = len;
    this.bb = [x0 - m, z0 - m, x1 + m, z1 + m];
  }
  // how far off its middle line, and how high it is there (this.y)
  d(x, z) {
    const P = this.pts;
    let best = 1e9;
    for (let i = 1; i < P.length; i++) {
      const a = P[i - 1], b = P[i], bx = b[0] - a[0], bz = b[1] - a[1],
        t = sat(((x - a[0]) * bx + (z - a[1]) * bz) / (bx * bx + bz * bz || 1)), dx = x - a[0] - bx * t, dz = z - a[1] - bz * t, d = dx * dx + dz * dz;
      if (d < best) {
        best = d;
        this.y = a[2] + (b[2] - a[2]) * t;
      }
    }
    return sqrt(best);
  }
  at(h, x, z) {
    const d = this.d(x, z) - this.w - 0.25 * gnoise(x * 0.4, z * 0.4), y = this.y,
      soft = this.soft || clamp(0.5 + abs(h - y) * 0.3, 0.9, 2.3);
    if (d >= soft) return h;
    let k = d <= 0 ? 1 : 1 - smooth(0, soft, d);
    if (this.cut) for (const e of [0, 1]) if (this.cut[e]) k *= smooth(0, 1.3, this.past(e, x, z));
    return h + (y - h) * k;
  }
  // only what is walked on, without its shoulders
  bed(h, x, z) {
    const d = this.d(x, z) - this.w;
    if (d >= 0.5) return h;
    let k = 1 - smooth(-0.15, 0.5, d);
    if (this.cut) for (const e of [0, 1]) if (this.cut[e]) k *= smooth(0, 1.3, this.past(e, x, z));
    return h + (this.y - h) * k;
  }
  // how far along it this is, from its beginning (0) or its end (1). Where a ladder or a stair takes over, a road stops short of the edge
  past(e, x, z) {
    const P = this.pts, a = P[e ? P.length - 1 : 0], b = P[e ? P.length - 2 : 1], l = hypot(b[0] - a[0], b[1] - a[1]) || 1;
    return ((x - a[0]) * (b[0] - a[0]) + (z - a[1]) * (b[1] - a[1])) / l;
  }
}
// The land under a floor or a stair, and at the foot of a ladder, stays under it, whatever is laid beside it afterwards: nothing that was built is ever buried
class Clearance {
  constructor(o) {
    const w = o.t === 'strip' ? max(...o.p.map(p => p[3] || 1)) + 5 : 3, P = o.t === 'strip' ? o.p : [[o.x, o.z]];
    let L = 0;
    this.o = o;
    this.s = P.map((p, i) => (i ? (L += hypot(p[0] - P[i - 1][0], p[1] - P[i - 1][1])) : 0));
    this.L = L;
    this.sag = o.t !== 'strip' || o.steps ? 0 : o.sag === undefined ? (o.kind === 'rope' ? 0.055 : 0) : o.sag;
    this.bb = [min(...P.map(p => p[0])) - w, min(...P.map(p => p[1])) - w, max(...P.map(p => p[0])) + w, max(...P.map(p => p[1])) + w];
  }
  static of(d) {
    if (d.o.t !== 'strip' && d.o.t !== 'ladder') return null;
    if (!d.clear || d.clear.s.length !== (d.o.p || [0]).length) d.clear = new Clearance(d.o); // its ends may have been drawn out since (Form.seat)
    return d.clear;
  }
  // would something solid here, so thick, from this height to that, stand in the way of whoever comes along it, or up to it? A step before its ends counts too
  bars(x, z, r, lo, top) {
    const o = this.o, b = this.bb;
    if (x < b[0] || z < b[1] || x > b[2] || z > b[3]) return false;
    if (o.t === 'ladder') {
      const s = sin(o.yaw), c = cos(o.yaw);
      return [[-0.7, o.y0], [1.2, o.y1]].some(([k, y]) => lo < y + 1.8 && top > y + 0.35 && hypot(o.x + s * k - x, o.z + c * k - z) < r + 0.75);
    }
    for (let i = 1; i < o.p.length; i++) {
      const p = o.p[i - 1], q = o.p[i], u = q[0] - p[0], v = q[1] - p[1], l = hypot(u, v) || 1, t = clamp(((x - p[0]) * u + (z - p[1]) * v) / (l * l), i === 1 ? -1.2 / l : 0, i === o.p.length - 1 ? 1 + 1.2 / l : 1),
        k = lerp(this.s[i - 1], this.s[i], sat(t)), y = lerp(p[2], q[2], sat(t)) - (this.sag ? (4 * this.sag * k * (this.L - k)) / this.L : 0);
      if (lo < y + 1.8 && top > y + 0.3 && hypot(p[0] + u * t - x, p[1] + v * t - z) < (p[3] || 1) + r + 0.1) return true;
    }
    return false;
  }
  at(h, x, z) {
    const o = this.o;
    if (o.t === 'ladder') {
      // where one stands before it
      const s = sin(o.yaw), c = cos(o.yaw), a = (x - o.x) * s + (z - o.z) * c, b = abs((x - o.x) * c - (z - o.z) * s);
      if (a < 0.1) return a < -2.2 || b > 1.6 ? h : min(h, o.y0 + 0.04 + 1.5 * max(0, b - 0.7, -a - 1.2));
      // and where one gets off
      return a < 0.7 || a > 2.6 || b > 1.6 ? h : max(h, o.y1 - 0.04 - 1.5 * max(0, b - 0.7, a - 1.6));
    }
    let best = 1e9, y = 0, w = 0;
    for (let i = 1; i < o.p.length; i++) {
      const a = o.p[i - 1], b = o.p[i], u = b[0] - a[0], v = b[1] - a[1], q = u * u + v * v || 1, t = sat(((x - a[0]) * u + (z - a[1]) * v) / q), d = hypot(x - a[0] - u * t, z - a[1] - v * t);
      if (d >= best) continue;
      const r = lerp(this.s[i - 1], this.s[i], t);
      best = d;
      w = a[3] || 1;
      y = a[2] + (b[2] - a[2]) * t - (this.sag ? (4 * this.sag * r * (this.L - r)) / this.L : 0);
    }
    return best > w + 5 ? h : min(h, y - 0.05 + 1.5 * max(0, best - w - 0.15));
  }
}
// wide steps going down one way, their edges winding. levels: [height, where it begins (metres along the slope)], lowest first
class Shelving {
  constructor(shape, yaw, levels, o = {}) {
    Object.assign(this, { shape, levels, wind: 7, f: 0.035, s: 0, run: 1.4, fade: 5, dx: sin(yaw), dz: cos(yaw), x: shape.x, z: shape.z }, o);
    const b = shape.bb, r = this.fade;
    this.bb = [b[0] - r, b[1] - r, b[2] + r, b[3] + r];
  }
  at(h, x, z, u, v) {
    const d = this.shape.d(x, z);
    if (d >= this.fade) return h;
    const L = this.levels, w = this.wind * gnoise(u * this.f + this.s, v * this.f - this.s) + 1.4 * gnoise(u * 0.13, v * 0.13 + this.s),
      s = (u - this.x) * this.dx + (v - this.z) * this.dz + w;
    let y = L[0][0];
    for (let i = 1; i < L.length; i++) y += (L[i][0] - L[i - 1][0]) * smooth(0, this.run, s - L[i][1]);
    return h + (y - h) * (d <= 0 ? 1 : 1 - smooth(0, this.fade, d));
  }
}
// soft open ground: long swells about a height
class Swell {
  constructor(shape, y, amp, o = {}) {
    Object.assign(this, { shape, y, amp, f: 0.024, s: 0, fade: 12 }, o);
    const b = shape.bb, r = this.fade;
    this.bb = [b[0] - r, b[1] - r, b[2] + r, b[3] + r];
  }
  at(h, x, z) {
    const d = this.shape.d(x, z);
    if (d >= this.fade) return h;
    const y = this.y + this.amp * (gfbm(x * this.f + this.s, z * this.f - this.s, 3) * 1.7 + 0.15);
    return h + (y - h) * (d <= 0 ? 1 : 1 - smooth(0, this.fade, d));
  }
}
// blocks with lanes between them, as in a town or a reef. tops(k) gives the height of a block from its own number 0..1
class Maze {
  constructor(shape, size, lane, floor, tops, o = {}) {
    Object.assign(this, { shape, size, lane, floor, tops, s: 0, run: 1.2, fade: 3 }, o);
    const b = shape.bb, r = this.fade;
    this.bb = [b[0] - r, b[1] - r, b[2] + r, b[3] + r];
  }
  at(h, x, z, u, v) {
    const d = this.shape.d(x, z);
    if (d >= this.fade) return h;
    const w = 0.8 * gnoise(x * 0.11 + this.s, z * 0.11);
    gblocks((x + w) / this.size + this.s, (z - w) / this.size - this.s);
    const e = gcE * this.size * 0.5 - this.lane, top = this.tops(gcA), y = this.floor + (top - this.floor) * smooth(0, this.run, e + 0.5 * gnoise(u * 0.5, v * 0.5));
    return h + (y - h) * (d <= 0 ? 1 : 1 - smooth(0, this.fade, d));
  }
}

class Terra {
  constructor(L, realm) {
    this.L = L;
    this.realm = realm;
    this.current = realm.current || (realm.current = new Current(realm));
    const r = new Chance(gmix(realm.salt, 1207)), T = realm.def.terrain || {};
    this.o = [0, 0, 0, 0].map(() => r.rnd(-300, 300));
    this.T = {};
    for (const k in TERRAIN) this.T[k] = TERRAIN[k] && TERRAIN[k].constructor === Object ? { ...TERRAIN[k], ...T[k] } : T[k] === undefined ? TERRAIN[k] : T[k];
    this.T = { ...T, ...this.T };
    // how restless the ground of a cell is of itself
    this.C = L.cells.map(c => {
      const q = new Chance(gmix(gmix(realm.salt, 1301), c.n));
      return { x: c.x, z: c.z, y: c.y, deep: !!c.deep, amp: c.deep ? 0 : c.y < 1.5 ? q.rnd(0.3, 0.8) : q.rnd(1.4, 3.6), step: q.rnd(0.55, 1) };
    });
    this.ties = L.ties.filter(t => t.kind === 'strait' || t.kind === 'ridge').map(t => {
      const e = Lay.edge(L, L.cells[t.a], L.cells[t.b]), m = max(2, e.len / 2 - (t.kind === 'ridge' ? 3 : -4)), q = new Chance(gmix(gmix(realm.salt, 1402), t.a * 64 + t.b));
      return { t, water: t.kind === 'strait', x1: e.x - e.vx * m, z1: e.z - e.vz * m, x2: e.x + e.vx * m, z2: e.z + e.vz * m, w: t.kind === 'strait' ? q.rnd(5.5, 9.5) : q.rnd(1.6, 3), top: q.rnd(5, 9), s: q.rnd(200) };
    });
    this.passes = L.ties.filter(t => t.pass).map(t => this.pass(t));
    const b = realm.nodes && realm.nodes[0];
    this.base = b && b.kind === 'base' ? b : null; // ground made by hand, which stays as it is
  }
  // how high the ground made by hand is: from its own field, where there is one (the page and its worker have it, tests and plans make do with sea level)
  made(x, z) {
    return (this.site || (this.site = new BaseSite(this.realm, this.base))).base(x, z);
  }
  // the road over a border, known to both sides: a saddle at the height of the tie, and the trail across it
  pass(t) {
    const [x, z, yaw] = t.pass, u = sin(yaw), v = cos(yaw), n = 10, pts = [], q = new Chance(gmix(gmix(this.realm.salt, 1503), t.a * 64 + t.b)), bow = q.rnd(-2.4, 2.4);
    for (let i = 0; i <= n; i++) {
      const s = -t.far + (2 * t.far * i) / n, b = bow * sin((i / n) * TAU);
      pts.push([x + u * s + v * b, z + v * s - u * b, t.y]);
    }
    const l = new Track(pts, t.w, { main: true, seed: gmix(gmix(this.realm.salt, 1504), t.a * 64 + t.b) }), narrow = t.kind === 'strait' || t.kind === 'ridge';
    l.tie = t;
    l.saddle = new Level(new Round(x, z, narrow ? q.rnd(5, 8) : q.rnd(9, 13), { a: q.rnd(1.1, 1.5), yaw, wob: 0.2, s: q.rnd(99) }), t.y, { run: 1.5 });
    const b = l.saddle.bb;
    l.bb = [min(l.bb[0], b[0]), min(l.bb[1], b[1]), max(l.bb[2], b[2]), max(l.bb[3], b[3])];
    return l;
  }
  // the land of a box, as quick to ask as it can be made. form: {cell, ops} of the great form that lies there
  patch(x0, z0, x1, z1, form) {
    return new Patch(this, x0, z0, x1, z1, form);
  }
}
const hits = (b, x0, z0, x1, z1) => b[0] < x1 && b[2] > x0 && b[1] < z1 && b[3] > z0;
class Patch {
  constructor(T, x0, z0, x1, z1, form) {
    this.T = T;
    this.form = form;
    const S = T.L.S, mx = (x0 + x1) / 2, mz = (z0 + z1) / 2, reach = hypot(x1 - x0, z1 - z0) / 2 + 14, C = T.C;
    // sites that can matter: no more than two spacings beyond the nearest
    let near = 1e9;
    for (const c of C) near = min(near, hypot(c.x - mx, c.z - mz));
    this.C = C.filter(c => hypot(c.x - mx, c.z - mz) < near + 2 * reach + S * 0.62);
    this.I = this.C.map(c => C.indexOf(c));
    this.D = new Float64Array(this.C.length);
    this.S2 = 1 / (2 * S);
    this.cell = form ? this.I.indexOf(form.cell) : -1;
    if (form && this.cell < 0) this.form = null;
    this.ties = T.ties.filter(t => hits([min(t.x1, t.x2) - 24, min(t.z1, t.z2) - 24, max(t.x1, t.x2) + 24, max(t.z1, t.z2) + 24], x0, z0, x1, z1));
    this.passes = T.passes.filter(p => hits(p.bb, x0, z0, x1, z1));
    const q = T.base && T.base.box;
    this.base = q && hits([q[0] - 60, q[1] - 60, q[2] + 60, q[3] + 60], x0, z0, x1, z1) ? T.base : null;
    this.ops = this.form ? form.ops.filter(o => hits(o.bb, x0 - 2, z0 - 2, x1 + 2, z1 + 2)) : [];
    this.again = this.form && this.passes.length ? (form.ways || []).filter(o => hits(o.bb, x0 - 2, z0 - 2, x1 + 2, z1 + 2)) : [];
    // steps that were cut afterwards (Form.mend), and the floors and roads they must not spoil
    // what the sea may not wash away: the ground of places, and roads
    this.firm = this.form ? form.pads.concat(form.ways || []).filter(o => hits(o.bb, x0 - 6, z0 - 6, x1 + 6, z1 + 6)) : [];
    // where two roads run close by each other at different heights, neither may bury the other under its shoulder
    this.beds = this.form ? (form.ways || []).filter(o => !o.mend && hits(o.bb, x0 - 2, z0 - 2, x1 + 2, z1 + 2)) : [];
    this.under = this.form ? (form.decks || []).map(Clearance.of).filter(o => o && hits(o.bb, x0 - 2, z0 - 2, x1 + 2, z1 + 2)) : [];
    this.late = this.form ? form.mends.filter(o => hits(o.bb, x0 - 2, z0 - 2, x1 + 2, z1 + 2)) : [];
    this.main = this.late.length ? form.pads.concat(form.ways.filter(o => !o.mend)).filter(o => hits(o.bb, x0 - 2, z0 - 2, x1 + 2, z1 + 2)) : [];
  }
  // how high the country lies, without the small roughness underfoot. Ground made by hand lets go of it in a band round its edge
  land(x, z) {
    const b = this.base, d = b ? hullD(b.hull, x, z) : 99, m = d < LOCK + SOFT ? lockAt(b, d, x, z) : 0;
    if (m >= 1) return this.T.made(x, z);
    let h = this.lie(x, z, d - 15);
    if (d < 8) {
      // deep water round it on either hand of the one road that leads out, which begins a few steps within the edge
      const o = b.doors[0], t = (x - o.ex) * o.ux + (z - o.ez) * o.uz, off = t < -6 ? 99 : abs((x - o.ex) * o.uz - (z - o.ez) * o.ux);
      h = lerp(h, min(h, DEEP2), smooth(4.8, 7, off) * (1 - smooth(4, 8, d)));
    }
    return m > 0 ? lerp(h, this.T.made(x, z), m) : h;
  }
  lie(x, z, shore) {
    const { T, C, D, S2 } = this, o = T.o, N = C.length,
      wx = x + 10 * gnoise(x * 0.019 + o[0], z * 0.019 + o[1]) + 2.6 * gnoise(x * 0.061, z * 0.061 + o[2]),
      wz = z + 10 * gnoise(x * 0.019 + o[2], z * 0.019 + o[3]) + 2.6 * gnoise(x * 0.061 + o[3], z * 0.061);
    let da = 1e18, ea = 1e18, a = 0, c0 = 0;
    for (let i = 0; i < N; i++) {
      const c = C[i], dx = wx - c.x, dz = wz - c.z, d = (D[i] = dx * dx + dz * dz), ex = x - c.x, ez = z - c.z, e = ex * ex + ez * ez;
      if (d < da) (da = d), (a = i);
      if (e < ea) (ea = e), (c0 = i);
    }
    // blocks of rock push every steep edge about, so cliffs break along lines and corners
    gblocks(x * 0.34 + 0.3 * gnoise(x * 0.3, z * 0.3), z * 0.34 + 0.3 * gnoise(x * 0.3 + 40, z * 0.3));
    const u = x + (gcA - 0.5) * 2, v = z + (gcB - 0.5) * 2, jig = (gcA - 0.5) * 2;
    let sum = 0, alt = 0, amp = 0, step = 0, coast = 1e9, rim = 1e9, inner = 1e9;
    for (let i = 0; i < N; i++) {
      const c = C[i], b = (D[i] - da) * S2, ex = x - c.x, ez = z - c.z;
      if (c.deep) {
        if (b < coast) coast = b;
        const r = (ex * ex + ez * ez - ea) * S2;
        if (r < rim) rim = r;
        continue;
      }
      if (i !== c0) {
        const r = (ex * ex + ez * ez - ea) * S2;
        if (r < inner) inner = r;
      }
      if (b >= 13) continue;
      const w = i === a ? 1 : 1 - smooth(0, 13, b + jig * 0.8);
      sum += w;
      alt += w * c.y;
      amp += w * c.amp;
      step += w * c.step;
    }
    let h;
    if (!sum) h = DEEP2;
    else {
      alt /= sum;
      amp /= sum;
      step /= sum;
      // its own swells, and shelves cut into them
      const quiet = this.calm(x, z), n = amp * quiet * (gfbm(x * 0.017 + o[1], z * 0.017 - o[0], 3) * 1.9 + 0.1), g = alt + n, q = g / RISE, f = Math.floor(q), t = q - f;
      h = lerp(g, (f + smooth(0.42, 0.58, t + jig * 0.05)) * RISE, step * smooth(1.2, 2.6, alt));
    }
    // what parts it from its neighbours
    for (const t of this.ties) {
      const d = segD(wx, wz, t.x1, t.z1, t.x2, t.z2);
      if (t.water) {
        const w = t.w * (1 + 0.35 * gnoise(x * 0.05 + t.s, z * 0.05)) + jig * 0.7, run = 1.5 + 5 * smooth(2.6, 0.5, h);
        if (d < w + run) h = lerp(DEEP2, h, smooth(w, w + run, d));
      } else {
        const w = t.w * (1 + 0.5 * gnoise(x * 0.09 + t.s, z * 0.09)) + jig * 0.6;
        if (d < w + 2) h += t.top * (0.75 + 0.5 * gnoise(x * 0.13, z * 0.13 + t.s) + 0.3 * jig) * (1 - smooth(w, w + 2, d));
      }
    }
    // the great form that lies here, letting go towards the border
    const F = this.form;
    if (F && c0 === this.cell && inner > 2) {
      let g = h;
      const l = this.ops;
      for (let i = 0; i < l.length; i++) {
        const b = l[i].bb;
        if (x > b[0] && z > b[1] && x < b[2] && z < b[3]) g = l[i].at(g, x, z, u, v);
      }
      h = lerp(h, g, smooth(2, 13, inner));
      // what people walk on does not let go: the floors of places are level and roads run as they were laid, close up to the border
      if (inner < 13) {
        let f = h;
        for (const o of this.firm) {
          const b = o.bb;
          if (x > b[0] && z > b[1] && x < b[2] && z < b[3]) f = o.at(f, x, z, u, v);
        }
        h = lerp(h, f, smooth(1, 4.5, inner));
      }
    }
    // the shore: cliffs where the land is high, with a lower ledge here and there, and beaches where it is low
    if (this.base && shore < coast) coast = shore; // there is water round it
    if (coast < 40) {
      const w = 6 + 5 * gnoise(x * 0.03 + o[3], z * 0.03) + jig * 1.1, high = smooth(1.4, 3.6, h), run = lerp(9, 1.6, high);
      let e = coast - w;
      if (e < run && c0 === this.cell)
        for (const o of this.firm) {
          const b = o.bb;
          if (x < b[0] - 4 || z < b[1] - 4 || x > b[2] + 4 || z > b[3] + 4) continue;
          const d = o.shape ? o.shape.d(x, z) : o.d(x, z) - o.w;
          if (d < 4.5) e = max(e, run * (1 - smooth(0.6, 4.5, d)));
        }
      if (e < run) {
        const ledge = high * smooth(0.02, 0.2, gnoise(x * 0.022 + o[0], z * 0.022 + 9)) * (h > 4 ? 0.45 : 0), low = ledge ? lerp(DEEP2, h * ledge, smooth(-7, -5.4, e)) : DEEP2;
        h = lerp(low, h, smooth(0, run, e));
      }
      if (rim < 5) h = lerp(DEEP2, h, smooth(1.5, 5, rim));
    }
    if (this.late.length && c0 === this.cell) {
      let g = h, on = false;
      for (const l of this.late) {
        const b = l.bb;
        if (x > b[0] && z > b[1] && x < b[2] && z < b[3]) (g = l.at(g, x, z)), (on = true);
      }
      if (on) {
        for (const l of this.main) {
          const b = l.bb;
          if (x > b[0] && z > b[1] && x < b[2] && z < b[3] && (!l.shape || l.shape.d(x, z) < -l.core)) g = l.at(g, x, z, x, z);
        }
        h = lerp(h, g, smooth(0.5, 3, inner));
      }
    }
    if (this.beds.length > 1 && c0 === this.cell && inner > 0.5) {
      let g = h;
      for (const l of this.beds) {
        const b = l.bb;
        if (x > b[0] && z > b[1] && x < b[2] && z < b[3]) g = l.bed(g, x, z);
      }
      if (g !== h) h = lerp(h, g, smooth(0.5, 3, inner));
    }
    for (const l of this.under) {
      const b = l.bb;
      if (x > b[0] && z > b[1] && x < b[2] && z < b[3]) h = l.at(h, x, z);
    }
    let near = false;
    for (const p of this.passes) {
      const b = p.bb;
      if (x > b[0] && z > b[1] && x < b[2] && z < b[3]) (h = p.saddle.at(h, x, z, u, v)), (near = true);
    }
    if (near) {
      // the saddle is level, but roads may climb out of it
      if (this.again.length && c0 === this.cell && inner > 2) {
        let g = h;
        for (const l of this.again) {
          const b = l.bb;
          if (x > b[0] && z > b[1] && x < b[2] && z < b[3]) g = l.at(g, x, z);
        }
        h = lerp(h, g, smooth(2, 5, inner));
      }
      for (const p of this.passes) {
        const b = p.bb;
        if (x > b[0] && z > b[1] && x < b[2] && z < b[3]) h = p.at(h, x, z);
      }
    }
    return h;
  }
  // no swells of its own round the roads over the borders
  calm(x, z) {
    let k = 1;
    for (const p of this.passes) {
      const b = p.bb;
      if (x > b[0] - 8 && z > b[1] - 8 && x < b[2] + 8 && z < b[3] + 8) k = min(k, smooth(1, 14, p.d(x, z)));
    }
    return k;
  }
}

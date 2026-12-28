// ───────────────────────── works: bridges, stairs, galleries, roofs and towers, made of beams and boards (docs/LEVELS.md) ─────────────────────────
// A room asks (c.deck, c.slab, c.stairs, c.ladder, c.lift). Here the wishes become plates to walk on, walls to lean on, and one mesh.
// Runs in the ground worker. Same record, same work.

// ───── what a room can say. Coordinates are the room's own, heights above its level, widths are half widths as everywhere in the room API
Object.assign(RoomCtx.prototype, {
  // a floor along a line of points [x, z, y, w]; the line may climb and turn. Hands back the deck, for c.brink and the like
  deck(line, o = {}) {
    return this.work({ t: 'strip', p: line.map(q => [q[0], q[1], q[2] || 0, q[3] || o.w || 1.3]), ...o });
  },
  // a landing, a storey, a roof: r is a radius or [w, d] (half sizes)
  slab(x, z, r, y, o = {}) {
    return this.work({ t: 'slab', x, z, y, ...(Array.isArray(r) ? { w: r[0], d: r[1] } : { r }), ...o });
  },
  // from a to b ([x, z, y]); steep ones are built as steps
  stairs(a, b, w = 1.2, o = {}) {
    return this.work({ t: 'strip', p: [[...a.slice(0, 3), w], [...b.slice(0, 3), w]], steps: true, ...o });
  },
  // from the floor at y0 up to the one at y1. Whoever climbs it stands at (x, z) and looks along yaw, where the wall is. up: false: it lies folded at the top
  // until somebody kicks it down from there
  ladder(x, z, yaw, y0, y1, o = {}) {
    return this.work({ t: 'ladder', x, z, yaw: +yaw, y0, y1, up: true, ...o });
  },
  // a platform between two floors. It goes when somebody stands on it, and comes when it is called from the other end. w: half its width; at: 1 begins above
  lift(x, z, y0, y1, o = {}) {
    return this.work({ t: 'lift', x, z, y0, y1, w: 1.3, yaw: 0, ...o });
  },
  // a ring over a gap: his anchor bites it, and he swings across to [x, z, y], and back to the other end when he comes from there
  swing(x, y, z, a, b, o = {}) {
    return this.work({ t: 'swing', x, y, z, a, b, ...o });
  },
  work(o) {
    this.works.push(o);
    return o;
  },
});

// what each kind is made of, until its own builder says more: board, beam, rail
const WORK_KIND = {
  // mat: what it is to a blow (MATTER), step: how it sounds underfoot (TREAD in audio/score.js)
  plank: { mat: 'wood', step: 'wood', t: 0.34 },
  hull: { mat: 'wood', step: 'wood', t: 0.4 },
  stone: { mat: 'stone', step: 'stone', t: 0.9 },
  rope: { mat: 'wood', step: 'wood', t: 0.2 },
  root: { mat: 'wood', step: 'wood', t: 0.5 },
  iron: { mat: 'iron', step: 'iron', t: 0.22 },
  bone: { mat: 'bone', step: 'bone', t: 0.45 },
};
const WORK_COL = {
  wood: { l: 10, s: 0.9, r: 0.82, c: '#5d5140' },
  dark: { l: 10, s: 0.8, r: 0.86, c: '#3b342b' },
  stone: { l: 0, s: 0.5, r: 0.88, c: '#5c625c' },
  iron: { l: 3, s: 0.9, r: 0.62, m: 0.7, c: '#4a3a30' },
  rope: { l: 14, s: 2.2, r: 0.92, c: '#6b5c41' },
  bone: { l: 2, s: 0.7, r: 0.7, c: '#a09a84' },
};

// ───── a mesh written part by part. Every part has its own frame, so that the grain of a board runs along it (a_q in core/shaders.js)
class Mason {
  constructor() {
    this.n = this.k = 0;
    this.room(512, 1024);
  }
  room(v, i) {
    const grow = (a, T, n) => {
      const b = new T(n);
      if (a) b.set(a);
      return b;
    };
    this.p = grow(this.p, Float32Array, v * 6); // place, normal
    this.a = grow(this.a, Uint8Array, v * 14); // colour, matter, layer and scale, frame
    this.ix = grow(this.ix, Uint32Array, i);
  }
  // the frame that following corners belong to: columns X, Y (along the grain), Z
  frame(X, Y, Z) {
    const t = X[0] + Y[1] + Z[2];
    let x, y, z, w;
    if (t > 0) {
      const s = sqrt(t + 1) * 2;
      (w = s / 4), (x = (Y[2] - Z[1]) / s), (y = (Z[0] - X[2]) / s), (z = (X[1] - Y[0]) / s);
    } else if (X[0] > Y[1] && X[0] > Z[2]) {
      const s = sqrt(1 + X[0] - Y[1] - Z[2]) * 2;
      (w = (Y[2] - Z[1]) / s), (x = s / 4), (y = (Y[0] + X[1]) / s), (z = (Z[0] + X[2]) / s);
    } else if (Y[1] > Z[2]) {
      const s = sqrt(1 + Y[1] - X[0] - Z[2]) * 2;
      (w = (Z[0] - X[2]) / s), (x = (Y[0] + X[1]) / s), (y = s / 4), (z = (Z[1] + Y[2]) / s);
    } else {
      const s = sqrt(1 + Z[2] - X[0] - Y[1]) * 2;
      (w = (X[1] - Y[0]) / s), (x = (Z[0] + X[2]) / s), (y = (Z[1] + Y[2]) / s), (z = s / 4);
    }
    const f = w < 0 ? -127 : 127;
    this.q = [Math.round(x * f), Math.round(y * f), Math.round(z * f), Math.round(w * f)];
  }
  // paint: a material, a brightness, and how much light gets there
  paint(m, k = 1) {
    if (!m.rgb) m.rgb = hexRGB(m.c);
    this.m = m;
    this.c = m.rgb.map(v => clamp(sqrt(v * k) * 255, 0, 255));
    this.ls = (m.l << 8) | clamp(Math.round(m.s * 16), 1, 255);
  }
  v(x, y, z, nx, ny, nz, ao = 1) {
    if (this.n * 6 + 6 > this.p.length) this.room((this.p.length / 6) * 2, this.ix.length);
    const o = this.n * 6, b = this.n * 14, p = this.p, a = this.a, m = this.m, q = this.q;
    p[o] = x;
    p[o + 1] = y;
    p[o + 2] = z;
    p[o + 3] = nx;
    p[o + 4] = ny;
    p[o + 5] = nz;
    a[b] = this.c[0];
    a[b + 1] = this.c[1];
    a[b + 2] = this.c[2];
    a[b + 3] = m.r * 255;
    a[b + 4] = clamp(ao, 0, 1) * 255;
    a[b + 5] = (m.m || 0) * 255;
    a[b + 6] = (m.e || 0) * 255;
    a[b + 7] = (m.sss || 0) * 255;
    a[b + 8] = this.ls & 255;
    a[b + 9] = this.ls >> 8;
    a[b + 10] = q[0];
    a[b + 11] = q[1];
    a[b + 12] = q[2];
    a[b + 13] = q[3];
    return this.n++;
  }
  tri(a, b, c) {
    if (this.k + 3 > this.ix.length) this.room(this.p.length / 6, this.ix.length * 2);
    this.ix[this.k++] = a;
    this.ix[this.k++] = b;
    this.ix[this.k++] = c;
  }
  // a block round o with half sizes h along X, Y, Z. ao: [top, sides, underside]
  box(o, X, Y, Z, h, ao = [1, 0.85, 0.55]) {
    this.frame(X, Y, Z);
    const A = [X, Y, Z];
    for (let i = 0; i < 3; i++)
      for (const s of [-1, 1]) {
        const N = A[i], U = A[(i + 1) % 3], V = A[(i + 2) % 3], u = h[(i + 1) % 3], v = h[(i + 2) % 3], n = [N[0] * s, N[1] * s, N[2] * s],
          k = n[1] > 0.6 ? ao[0] : n[1] < -0.6 ? ao[2] : ao[1], c = [];
        for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]])
          c.push(this.v(
            o[0] + n[0] * h[i] + U[0] * u * a + V[0] * v * b,
            o[1] + n[1] * h[i] + U[1] * u * a + V[1] * v * b,
            o[2] + n[2] * h[i] + U[2] * u * a + V[2] * v * b,
            n[0], n[1], n[2], k));
        if (s > 0) this.tri(c[0], c[1], c[2]), this.tri(c[0], c[2], c[3]);
        else this.tri(c[0], c[2], c[1]), this.tri(c[0], c[3], c[2]);
      }
  }
  // a timber from a to b, w wide and h high
  beam(a, b, w, h, ao) {
    const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = hypot(...d) || 1, Y = d.map(v => v / l), X = abs(Y[1]) > 0.98 ? [1, 0, 0] : null,
      s = X ? 1 : hypot(Y[2], Y[0]), x = X || [Y[2] / s, 0, -Y[0] / s], Z = [x[1] * Y[2] - x[2] * Y[1], x[2] * Y[0] - x[0] * Y[2], x[0] * Y[1] - x[1] * Y[0]];
    this.box([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], x, Y, Z, [w, l / 2, h], ao);
  }
  // hands over buffers as core/gl.js reads them, 24 bytes a corner
  done() {
    const { n, k, p, a } = this, lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (let i = 0; i < n; i++)
      for (let c = 0; c < 3; c++) {
        const v = p[i * 6 + c];
        if (v < lo[c]) lo[c] = v;
        if (v > hi[c]) hi[c] = v;
      }
    const ab = new ArrayBuffer(n * 24), u16 = new Uint16Array(ab), i16 = new Int16Array(ab), u8 = new Uint8Array(ab),
      ext = max(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2], 0.1) * 1.0001, f = 65535 / ext;
    for (let i = 0; i < n; i++) {
      const o = i * 6, b = i * 14, w = i * 12, y = i * 24;
      for (let c = 0; c < 3; c++) u16[w + c] = (p[o + c] - lo[c]) * f;
      u16[w + 3] = a[b + 8] | (a[b + 9] << 8);
      const x = p[o + 3], v = p[o + 4], z = p[o + 5], s = abs(x) + abs(v) + abs(z) || 1;
      let ex = x / s, ey = v / s;
      if (z < 0) [ex, ey] = [(1 - abs(ey)) * (ex >= 0 ? 1 : -1), (1 - abs(ex)) * (ey >= 0 ? 1 : -1)];
      i16[w + 4] = Math.round(ex * 32767);
      i16[w + 5] = Math.round(ey * 32767);
      for (let c = 0; c < 8; c++) u8[y + 12 + c] = a[b + c];
      for (let c = 0; c < 4; c++) u8[y + 20 + c] = a[b + 10 + c];
    }
    const big = n > 65535;
    return { ab, ix: big ? this.ix.slice(0, k) : new Uint16Array(this.ix.subarray(0, k)), ix2: null, st: 24, q: 1, big, n, k, k2: 0, lo, hi, ext, sk: 0 };
  }
}

class Works {
  constructor(site, lat) {
    this.site = site;
    this.lat = lat;
    this.R = new Chance(gmix(site.n.seed, 401));
    this.M = new Mason();
    this.list = [];
    this.plates = [];
    this.walls = [];
    this.solids = [];
    this.posts = [];
    this.ladders = [];
    this.lifts = [];
    this.swings = [];
    this.heads = []; // where a way comes up through the edge of a floor: no rail there
    this.parts = []; // pieces of the mesh that come or go: a rail that breaks, a ladder that is kicked down
  }
  land(x, z) {
    let g = this.lat.at(x, z);
    if (g !== g) g = this.lat.land.at(x, z);
    return g;
  }
  *run() {
    const c = this.site.c, y0 = this.site.n.y;
    // first everything that can be walked on, so that each knows what it meets
    for (const o of c.works) {
      if (o.t === 'ladder' || o.t === 'lift' || o.t === 'swing') {
        this.way(o, y0);
        continue;
      }
      const K = WORK_KIND[o.kind] || WORK_KIND.plank,
        d = { id: this.list.length, kind: WORK_KIND[o.kind] ? o.kind : 'plank', name: o.name || '', mat: K.mat, step: K.step },
        J = { o, d, t: o.thick || K.t, own: [] };
      this.list.push(d);
      o.k = d.id;
      // o.world: written in the coordinates of the world already, as ways do
      const W = o.world ? (x, z) => [x, z] : (x, z) => [this.site.wx(x, z), this.site.wz(x, z)], h0 = o.world ? 0 : y0;
      J.W = W;
      if (o.t === 'strip') this.strip(J, o.p.map(q => [...W(q[0], q[1]), h0 + q[2], q[3]]));
      else this.floor(J, ...W(o.x, o.z), h0 + o.y, (o.yaw || 0) + (o.world ? 0 : this.site.n.yaw));
      this.jobs = (this.jobs || []).concat(J);
    }
    for (const l of this.ladders) this.lean(l);
    yield;
    for (const J of this.jobs || []) {
      if (J.line) this.buildStrip(J);
      else this.buildFloor(J);
      yield;
    }
    for (const l of this.ladders) this.buildLadder(l);
    for (const l of this.lifts) this.buildLift(l);
    for (const s of this.swings) this.buildSwing(s);
  }
  // ───── ways up and down that are not floors
  way(o, y0) {
    const W = o.world ? (x, z) => [x, z] : (x, z) => [this.site.wx(x, z), this.site.wz(x, z)], h0 = o.world ? 0 : y0, turn = o.world ? 0 : this.site.n.yaw, [x, z] = W(o.x, o.z), kind = WORK_KIND[o.kind] ? o.kind : 'plank';
    if (o.t === 'ladder') {
      const l = { x, z, yaw: wrapA(o.yaw + turn), y0: h0 + o.y0, y1: h0 + o.y1, up: o.up !== false, kind };
      this.ladders.push(l);
    } else if (o.t === 'lift') {
      const l = { x, z, yaw: wrapA(+o.yaw + turn), y0: h0 + o.y0, y1: h0 + o.y1, w: o.w, at: o.at ? 1 : 0, kind, k: this.list.length };
      const d = { id: l.k, kind, name: o.name || '', mat: WORK_KIND[kind].mat, step: WORK_KIND[kind].step, lift: this.lifts.length };
      this.list.push(d);
      const J = { o, d, t: 0.3, own: [] }, co = cos(l.yaw), si = sin(l.yaw), y = o.at ? l.y1 : l.y0;
      this.plate(J, [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => [x + a * l.w * co + b * l.w * si, z - a * l.w * si + b * l.w * co]), [y, 0, 0]);
      l.plate = this.plates.length - 1;
      this.lifts.push(l);
      this.heads.push([x, z, l.y1, l.w + 0.9], [x, z, l.y0, l.w + 0.9]);
    } else {
      const end = q => {
        const [a, b] = W(q[0], q[1]);
        return [a, h0 + q[2], b];
      };
      this.swings.push({ x, y: h0 + o.y, z, a: end(o.a), b: end(o.b), kind });
    }
  }
  // a ladder stands a hand's breadth before the edge it leads to, from the floor that is really there to the one above
  lean(l) {
    const s = sin(l.yaw), c = cos(l.yaw), at = d => this.floorBelow(l.x + s * d, l.z + c * d, l.y1 + 0.2, -1e9);
    let e = null;
    for (let d = -0.6; d < 2.4 && e === null; d += 0.05) if (abs(at(d) - l.y1) < 0.6) e = d;
    if (e === null && abs(this.land(l.x + s, l.z + c) - l.y1) < 1) for (let d = -0.6; d < 2.4 && e === null; d += 0.05) if (this.land(l.x + s * d, l.z + c * d) > l.y1 - 0.4) e = d;
    if (e === null) return void this.site.c.warn.push('a ladder leads nowhere');
    l.x += s * (e - 0.14);
    l.z += c * (e - 0.14);
    const top = this.floorBelow(l.x + s * 0.6, l.z + c * 0.6, l.y1 + 0.2, -1e9);
    l.y1 = max(top, this.land(l.x + s * 0.6, l.z + c * 0.6));
    l.y0 = this.floorBelow(l.x - s * 0.4, l.z - c * 0.4, l.y0 + 0.4, this.land(l.x - s * 0.4, l.z - c * 0.4));
    this.heads.push([l.x + s * 0.2, l.z + c * 0.2, l.y1, 0.9]);
  }
  // two stiles and rungs. The stiles go on above the floor it leads to, to hold on by
  buildLadder(l) {
    const M = this.M, iron = l.kind === 'iron', s = [cos(l.yaw), -sin(l.yaw)], f = [sin(l.yaw), cos(l.yaw)], wood = iron ? WORK_COL.iron : WORK_COL.dark,
      bar = (y0, y1, off, shut) => {
        const k0 = M.k, x = l.x + f[0] * off, z = l.z + f[1] * off;
        for (const e of [-0.24, 0.24]) {
          M.paint(wood, this.R.rnd(0.9, 1.15));
          M.beam([x + s[0] * e, y0, z + s[1] * e], [x + s[0] * e, y1, z + s[1] * e], 0.03, 0.045);
        }
        for (let y = y0 + 0.2; y < y1 - 0.75; y += shut ? 0.09 : 0.3) {
          M.paint(iron ? WORK_COL.iron : WORK_COL.wood, this.R.rnd(0.85, 1.2));
          M.beam([x - s[0] * 0.24, y, z - s[1] * 0.24], [x + s[0] * 0.24, y, z + s[1] * 0.24], 0.022, 0.022);
        }
        return [k0, M.k - k0];
      };
    if (l.up) bar(l.y0 - 0.15, l.y1 + 0.95, 0);
    else {
      l.part = this.parts.length;
      this.parts.push({ r: bar(l.y0 - 0.1, l.y1 + 0.95, 0), off: 1 });
      this.parts.push({ r: bar(l.y1 - 0.5, l.y1 + 0.95, 0.03, true), off: 0 });
    }
  }
  // the frame it runs in stands with the rest of the work. What moves is a mesh of its own, with its floor at height 0
  buildLift(l) {
    const own = this.M, M = (this.M = new Mason()), w = l.w, R = this.R;
    for (let i = 0; i < 9; i++) {
      M.paint(WORK_COL.wood, R.rnd(0.75, 1.15));
      M.box([((i + 0.5) / 9 - 0.5) * 2 * w, -0.04, 0], [1, 0, 0], [0, 0, -1], [0, 1, 0], [w / 9 - 0.01, w, 0.04]);
    }
    M.paint(WORK_COL.iron);
    for (const s of [-1, 1]) {
      M.beam([-w, -0.13, s * w * 0.9], [w, -0.13, s * w * 0.9], 0.06, 0.06);
      M.beam([s * w * 0.96, -0.1, -w], [s * w * 0.96, -0.1, w], 0.05, 0.05);
      for (const e of [-1, 1]) M.beam([s * w * 0.96, -0.1, e * w * 0.9], [s * w * 0.1, 2.7, 0], 0.028, 0.028);
    }
    M.beam([-w * 0.14, 2.72, 0], [w * 0.14, 2.72, 0], 0.09, 0.09);
    l.mesh = M.done();
    this.M = own;
    // two posts and a beam over it, high enough for the yoke
    const top = l.y1 + 3.5, s = [cos(l.yaw), -sin(l.yaw)], foot = this.land(l.x, l.z);
    own.paint(WORK_COL.dark);
    for (const e of [-1, 1]) {
      const x = l.x + s[0] * e * (w + 0.2), z = l.z + s[1] * e * (w + 0.2);
      own.beam([x, min(foot, l.y0) - 0.4, z], [x, top, z], 0.13, 0.13);
      const q = [cm(x), cm(z), 0.16, 99, 'wood'];
      q.top = cm(top);
      q.lo = cm(l.y0 - 1);
      this.solids.push(q);
    }
    own.beam([l.x - s[0] * (w + 0.7), top + 0.1, l.z - s[1] * (w + 0.7)], [l.x + s[0] * (w + 0.7), top + 0.1, l.z + s[1] * (w + 0.7)], 0.14, 0.16);
    l.top = top;
  }
  buildSwing(s) {
    const M = this.M, over = this.site.n.y + 40;
    M.paint(WORK_COL.iron, 1.2);
    // a ring, and what it hangs from: a bracket of the nearest floor above, or a long chain into the dark
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * TAU, b = ((i + 1) / 8) * TAU;
      M.beam([s.x + sin(a) * 0.2, s.y + cos(a) * 0.2, s.z], [s.x + sin(b) * 0.2, s.y + cos(b) * 0.2, s.z], 0.03, 0.03);
    }
    let up = s.y + 9;
    for (const q of this.plates) if (q.lo - q.t > s.y && dkWithin(q.e, s.x, s.z, 0.3)) up = min(up, q.lo - q.t);
    M.beam([s.x, s.y + 0.2, s.z], [s.x, min(up, over), s.z], 0.025, 0.025);
  }
  // ───── plates
  plate(J, pts, g, joined = []) {
    // corners go round so that the outside lies to the right of each edge
    let A = 0;
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length];
      A += a[0] * b[1] - b[0] * a[1];
    }
    if (abs(A) < 0.02) return null;
    const e = [], b = [1e9, 1e9, -1e9, -1e9];
    let lo = 1e9, hi = -1e9;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length], l = hypot(q[0] - p[0], q[1] - p[1]);
      b[0] = min(b[0], p[0]);
      b[1] = min(b[1], p[1]);
      b[2] = max(b[2], p[0]);
      b[3] = max(b[3], p[1]);
      const h = g[0] + g[1] * p[0] + g[2] * p[1];
      lo = min(lo, h);
      hi = max(hi, h);
      if (l < 1e-3) continue;
      const s = (A > 0 ? 1 : -1) / l, nx = (q[1] - p[1]) * s, nz = -(q[0] - p[0]) * s;
      e.push(nx, nz, nx * p[0] + nz * p[1], joined.includes(i) ? 1 : 0);
    }
    const P = { e, g, t: J.t, b, lo, hi, k: J.d.id };
    this.plates.push(P);
    J.own.push(P);
    return P;
  }
  // the plane through three corners [x, z, y]
  plane(a, b, c) {
    const ux = b[0] - a[0], uz = b[1] - a[1], uy = b[2] - a[2], vx = c[0] - a[0], vz = c[1] - a[1], vy = c[2] - a[2], D = ux * vz - uz * vx;
    if (abs(D) < 1e-6) return [a[2], 0, 0];
    const gx = (uy * vz - uz * vy) / D, gz = (ux * vy - uy * vx) / D;
    return [a[2] - gx * a[0] - gz * a[1], gx, gz];
  }
  strip(J, P) {
    const N = P.length, L = [], Q = [], dir = (a, b) => {
      const l = hypot(b[0] - a[0], b[1] - a[1]) || 1;
      return [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
    };
    for (let i = 0; i < N; i++) {
      const a = i ? dir(P[i - 1], P[i]) : dir(P[0], P[1]), b = i < N - 1 ? dir(P[i], P[i + 1]) : a;
      let tx = a[0] + b[0], tz = a[1] + b[1];
      const l = hypot(tx, tz) || 1;
      tx /= l;
      tz /= l;
      const k = P[i][3] / max(0.6, tx * a[0] + tz * a[1]);
      L.push([P[i][0] + tz * k, P[i][1] - tx * k, P[i][2]]);
      Q.push([P[i][0] - tz * k, P[i][1] + tx * k, P[i][2]]);
    }
    J.line = P;
    J.L = L;
    J.Q = Q;
    for (let i = 0; i + 1 < N; i++) {
      const a = L[i], b = Q[i], c = Q[i + 1], d = L[i + 1], g = this.plane(P[i], P[i + 1], [P[i][0] + (P[i + 1][1] - P[i][1]), P[i][1] - (P[i + 1][0] - P[i][0]), P[i][2]]),
        off = max(...[a, b, c, d].map(q => abs(g[0] + g[1] * q[0] + g[2] * q[1] - q[2]))), j = [];
      if (i) j.push(0);
      if (i + 2 < N) j.push(2);
      let q;
      if (off < 0.03) q = [this.plate(J, [a, b, c, d], g, j)];
      else q = [this.plate(J, [a, b, c], this.plane(a, b, c), i ? [0, 2] : [2]), this.plate(J, [a, c, d], this.plane(a, c, d), i + 2 < N ? [0, 1] : [0])];
      const rise = abs(P[i + 1][2] - P[i][2]), run = hypot(P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1]);
      if (J.o.steps && rise > 0.3 && rise / run > 0.2) for (const p of q) if (p) p.n = max(1, Math.round(rise / 0.19));
    }
  }
  floor(J, x, z, y, yaw) {
    const o = J.o, pts = [], co = cos(yaw), si = sin(yaw);
    if (o.r) {
      const N = o.r < 2 ? 8 : o.r < 5 ? 12 : 16;
      for (let i = 0; i < N; i++) pts.push([x + sin(yaw + ((i + 0.5) / N) * TAU) * o.r, z + cos(yaw + ((i + 0.5) / N) * TAU) * o.r, y]);
    } else for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) pts.push([x + a * o.w * co + b * o.d * si, z - a * o.w * si + b * o.d * co, y]);
    J.ring = pts;
    J.at = [x, z, y, yaw];
    let rest = [{ p: pts, j: [] }];
    // a hole cuts the floor into convex pieces round it
    for (const h of o.hole ? (Array.isArray(o.hole[0]) ? o.hole : [o.hole]) : []) {
      const [hx, hz] = J.W(h[0], h[1]), H = [];
      if (Array.isArray(h[2])) for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) H.push([hx + a * h[2][0] * co + b * h[2][1] * si, hz - a * h[2][0] * si + b * h[2][1] * co]);
      else for (let i = 0; i < 8; i++) H.push([hx + sin(yaw + ((i + 0.5) / 8) * TAU) * h[2], hz + cos(yaw + ((i + 0.5) / 8) * TAU) * h[2]]);
      (J.holes = J.holes || []).push(H);
      rest = rest.flatMap(q => cutHole(q, H));
    }
    for (const q of rest) this.plate(J, q.p, [y, 0, 0], q.j);
  }
  // the highest floor not more than a step above y, g if there is none but the land
  floorBelow(x, z, y, g) {
    let top = g;
    for (const q of this.plates) {
      if (x < q.b[0] || z < q.b[1] || x > q.b[2] || z > q.b[3]) continue;
      const h = q.g[0] + q.g[1] * x + q.g[2] * z;
      if (h > top && h <= y + 0.55 && dkWithin(q.e, x, z, 0)) top = h;
    }
    return top;
  }
  // is there another floor at about this height just here?
  meets(x, z, y, k) {
    for (const q of this.plates) {
      if (q.k === k || x < q.b[0] || z < q.b[1] || x > q.b[2] || z > q.b[3]) continue;
      if (abs(q.g[0] + q.g[1] * x + q.g[2] * z - y) < 0.7 && dkWithin(q.e, x, z, 0)) return true;
    }
    return abs(this.land(x, z) - y) < 0.7;
  }
  // ───── the plainest way to build, for whatever has no better one yet
  buildStrip(J) {
    const { line: P, L, Q, o } = J, M = this.M, stone = /stone|bone/.test(J.d.kind), top = stone ? WORK_COL.stone : J.d.kind === 'iron' ? WORK_COL.iron : WORK_COL.wood;
    for (let i = 0; i + 1 < P.length; i++) {
      const a = P[i], b = P[i + 1], run = hypot(b[0] - a[0], b[1] - a[1]), rise = b[2] - a[2], l = hypot(run, rise),
        u = [(b[0] - a[0]) / run, (b[1] - a[1]) / run], S = [u[1], 0, -u[0]], F = [(u[0] * run) / l, rise / l, (u[1] * run) / l], U = [-F[1] * u[0], run / l, -F[1] * u[1]],
        n = J.o.steps && abs(rise) > 0.3 ? max(1, Math.round(abs(rise) / 0.19)) : max(1, Math.round(l / (stone ? 1.4 : 0.3)));
      for (let j = 0; j < n; j++) {
        const t = (j + 0.5) / n, w = lerp(a[3], b[3], t);
        M.paint(top, this.R.rnd(0.72, 1.2));
        if (J.o.steps && abs(rise) > 0.3) {
          const y = a[2] + (rise * (rise > 0 ? j + 1 : j)) / n;
          M.box([lerp(a[0], b[0], t), y - 0.05, lerp(a[1], b[1], t)], [u[0], 0, u[1]], S, [0, 1, 0], [run / n / 2 + 0.02, w, 0.05]);
        } else {
          const h = stone ? J.t / 2 : 0.035;
          M.box([lerp(a[0], b[0], t) - U[0] * h, lerp(a[2], b[2], t) - U[1] * h, lerp(a[1], b[1], t) - U[2] * h], F, S, [U[0], U[1], U[2]], [l / n / 2 - (stone ? 0.01 : 0.012), w, h]);
        }
      }
      if (!stone) {
        M.paint(WORK_COL.dark, this.R.rnd(0.85, 1.1));
        for (const s of [-0.8, 0.8]) M.beam([a[0] + S[0] * s * a[3], a[2] - 0.2, a[1] + S[2] * s * a[3]], [b[0] + S[0] * s * b[3], b[2] - 0.2, b[1] + S[2] * s * b[3]], 0.08, 0.12);
      }
      for (const s of [1, -1]) if (o.rail !== false && (o.rail === undefined || o.rail === true || typeof o.rail === 'number' || (o.rail === 'left') === s > 0)) this.railing(J, s > 0 ? L[i] : Q[i], s > 0 ? L[i + 1] : Q[i + 1], [S[0] * s, S[2] * s]);
    }
    // legs down to the land
    if (o.posts !== false) {
      let len = 0;
      for (let i = 0; i + 1 < P.length; i++) len += hypot(P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1]);
      const n = max(1, Math.round(len / 5));
      for (let j = 0; j <= n; j++) {
        const [x, z, y, w, u] = lineAt(P, (j / n) * len);
        for (const s of [-1, 1]) this.leg(J, x + u[1] * s * (w - 0.12), z - u[0] * s * (w - 0.12), y - 0.1);
      }
    }
  }
  buildFloor(J) {
    const M = this.M, [x, z, y, yaw] = J.at, stone = /stone|bone/.test(J.d.kind), top = stone ? WORK_COL.stone : J.d.kind === 'iron' ? WORK_COL.iron : WORK_COL.wood,
      X = [cos(yaw), 0, -sin(yaw)], Z = [sin(yaw), 0, cos(yaw)];
    for (const q of J.own) {
      const c = cornersOf(q);
      M.paint(top, this.R.rnd(0.85, 1.1));
      M.frame(X, Z, [0, -1, 0]);
      const a = c.map(p => M.v(p[0], y, p[1], 0, 1, 0)), b = c.map(p => M.v(p[0], y - J.t, p[1], 0, -1, 0, 0.5));
      for (let i = 1; i + 1 < c.length; i++) M.tri(a[0], a[i], a[i + 1]), M.tri(b[0], b[i + 1], b[i]);
      for (let i = 0; i < c.length; i++) {
        const p = c[i], r = c[(i + 1) % c.length], l = hypot(r[0] - p[0], r[1] - p[1]) || 1, n = [-(r[1] - p[1]) / l, (r[0] - p[0]) / l];
        const f = [M.v(p[0], y, p[1], n[0], 0, n[1], 0.9), M.v(r[0], y, r[1], n[0], 0, n[1], 0.9), M.v(r[0], y - J.t, r[1], n[0], 0, n[1], 0.6), M.v(p[0], y - J.t, p[1], n[0], 0, n[1], 0.6)];
        M.tri(f[0], f[2], f[1]);
        M.tri(f[0], f[3], f[2]);
      }
    }
    const R = J.ring;
    for (let i = 0; i < R.length; i++) {
      const a = R[i], b = R[(i + 1) % R.length], l = hypot(b[0] - a[0], b[1] - a[1]), mx = (a[0] + b[0]) / 2 - x, mz = (a[1] + b[1]) / 2 - z;
      let n = [(b[1] - a[1]) / l, -(b[0] - a[0]) / l];
      if (n[0] * mx + n[1] * mz < 0) n = [-n[0], -n[1]];
      if (J.o.rail) this.railing(J, a, b, n);
      if (J.o.posts !== false && (R.length < 8 || i % 2 === 0)) this.leg(J, lerp(a[0], x, 0.06), lerp(a[1], z, 0.06), y - J.t);
    }
  }
  // posts and a hand rail from a to b ([x, z, y]), out: the way that leads off. None where it would bar a way
  railing(J, a, b, out) {
    const M = this.M, l = hypot(b[0] - a[0], b[1] - a[1]), n = max(1, Math.round(l / 1.9)), keep = typeof J.o.rail === 'number' ? J.o.rail : 1, H = 1,
      at = t => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
    for (let i = 0; i < n; i++) {
      const p = at(i / n), q = at((i + 1) / n), m = at((i + 0.5) / n);
      if (this.heads.some(h => abs(h[2] - m[2]) < 1 && hypot(h[0] - m[0], h[1] - m[1]) < h[3] + l / n / 2)) continue;
      if ([p, m, q].some(e => this.meets(e[0] + out[0] * 0.35 + (m[0] - e[0]) * 0.2, e[1] + out[1] * 0.35 + (m[1] - e[1]) * 0.2, e[2], J.d.id)) || !this.R.chance(keep)) continue;
      const k0 = M.k;
      M.paint(WORK_COL.dark, this.R.rnd(0.9, 1.2));
      for (const e of [p, q]) M.beam([e[0], e[2] - 0.2, e[1]], [e[0], e[2] + H, e[1]], 0.05, 0.05);
      M.beam([p[0], p[2] + H - 0.05, p[1]], [q[0], q[2] + H - 0.05, q[1]], 0.035, 0.05);
      M.beam([p[0], p[2] + H * 0.5, p[1]], [q[0], q[2] + H * 0.5, q[1]], 0.025, 0.035);
      this.walls.push({ x0: p[0], z0: p[1], x1: q[0], z1: q[1], y0: p[2], y1: q[2], h: H, r: 0.05, k: J.d.id, rail: 1, part: this.parts.length });
      this.parts.push({ r: [k0, M.k - k0], off: 0 });
    }
  }
  leg(J, x, z, y) {
    const g = this.land(x, z);
    if (y - g < 0.6 || y - g > 26) return;
    for (const q of this.plates) if (q.k !== J.d.id && x > q.b[0] - 0.2 && z > q.b[1] - 0.2 && x < q.b[2] + 0.2 && z < q.b[3] + 0.2 && q.lo < y && dkWithin(q.e, x, z, 0.2)) return;
    this.M.paint(WORK_COL.dark, this.R.rnd(0.8, 1.1));
    this.M.beam([x, g - 0.4, z], [x, y, z], 0.11, 0.11);
    const s = [cm(x), cm(z), 0.16];
    s.push(99, 'wood');
    s.top = cm(y);
    s.lo = cm(g - 0.6);
    this.solids.push(s);
  }
  finish() {
    if (!this.list.length && !this.ladders.length && !this.swings.length) return null;
    const f = v => Math.round(v * 1000) / 1000;
    for (const q of this.plates) (q.e = q.e.map((v, i) => (i % 4 < 2 ? v : f(v)))), (q.lo = f(q.lo)), (q.hi = f(q.hi)), (q.b = q.b.map(f));
    const mesh = this.M.n ? this.M.done() : null;
    // what comes and goes keeps its corners at hand
    if (mesh) for (const p of this.parts) p.ix = mesh.ix.slice(p.r[0], p.r[0] + p.r[1]), p.off && mesh.ix.fill(0, p.r[0], p.r[0] + p.r[1]);
    return { list: this.list, plates: this.plates, walls: this.walls, ladders: this.ladders, lifts: this.lifts, swings: this.swings, parts: this.parts, mesh };
  }
}
const dkWithin = (e, x, z, m) => {
  for (let i = 0; i < e.length; i += 4) if (e[i] * x + e[i + 1] * z > e[i + 2] + m) return false;
  return true;
};
// the corners of a plate, from its edges, in the order that faces up
function cornersOf(q) {
  const e = q.e, n = e.length / 4, out = [];
  for (let i = 0; i < n; i++) {
    const a = i * 4, b = ((i + 1) % n) * 4, D = e[a] * e[b + 1] - e[a + 1] * e[b];
    if (abs(D) < 1e-6) continue;
    out.push([(e[a + 2] * e[b + 1] - e[a + 1] * e[b + 2]) / D, (e[a] * e[b + 2] - e[a + 2] * e[b]) / D]);
  }
  let A = 0;
  for (let i = 0; i < out.length; i++) A += out[i][0] * out[(i + 1) % out.length][1] - out[(i + 1) % out.length][0] * out[i][1];
  if (A > 0) out.reverse();
  return out;
}
// the place s metres along a line of [x, z, y, w], with the way it runs there
function lineAt(P, s) {
  for (let i = 0; i + 1 < P.length; i++) {
    const a = P[i], b = P[i + 1], l = hypot(b[0] - a[0], b[1] - a[1]);
    if (s <= l || i + 2 === P.length) {
      const t = min(1, s / (l || 1));
      return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t), lerp(a[3], b[3], t), [(b[0] - a[0]) / (l || 1), (b[1] - a[1]) / (l || 1)]];
    }
    s -= l;
  }
}
// what is left of a convex floor {p, j} round a convex hole, as convex pieces. j: which edges are joints
function cutHole(q, H) {
  const out = [];
  let rest = q, A = 0;
  for (let i = 0; i < H.length; i++) A += H[i][0] * H[(i + 1) % H.length][1] - H[(i + 1) % H.length][0] * H[i][1];
  for (let i = 0; i < H.length && rest; i++) {
    const a = H[i], b = H[(i + 1) % H.length], s = A > 0 ? 1 : -1, nx = (b[1] - a[1]) * s, nz = -(b[0] - a[0]) * s, c = nx * a[0] + nz * a[1], side = [[], []], J = [[], []];
    const P = rest.p, D = P.map(p => nx * p[0] + nz * p[1] - c);
    if (D.every(d => d >= -1e-6)) return out.concat(rest); // the hole lies elsewhere
    // the part beyond this edge of the hole is a piece of its own; its new edge borders the hole only along the hole itself, which is close enough
    for (let k = 0; k < P.length; k++) {
      const m = (k + 1) % P.length, p = P[k], r = P[m], d = D[k], f = D[m];
      for (const [z, on] of [[0, d >= 0], [1, d < 0]]) if (on) side[z].push(p), J[z].push(rest.j.includes(k));
      if (d >= 0 !== f >= 0) {
        const t = d / (d - f), x = [lerp(p[0], r[0], t), lerp(p[1], r[1], t), p[2]];
        // leaving one side, entering the other
        const from = d >= 0 ? 0 : 1;
        side[from].push(x), J[from].push(false);
        side[1 - from].push(x), J[1 - from].push(rest.j.includes(k));
      }
    }
    const mk = z => ({ p: side[z], j: J[z].map((v, k) => (v ? k : -1)).filter(k => k >= 0) });
    if (side[0].length > 2) out.push(mk(0));
    rest = side[1].length > 2 ? mk(1) : null;
  }
  return out;
}
// every floor over a point of a built node, lowest first: [{y, low (its underside), deck}], the land not among them. For tests and planners
const floorsAt = (r, x, z) =>
  !r.decks
    ? []
    : r.decks.plates
        .filter(q => x >= q.b[0] && z >= q.b[1] && x <= q.b[2] && z <= q.b[3] && dkWithin(q.e, x, z, 1e-6))
        .map(q => ({ y: q.g[0] + q.g[1] * x + q.g[2] * z, q }))
        .sort((a, b) => a.y - b.y)
        .map(o => ({ y: o.y, low: o.y - o.q.t, deck: r.decks.list[o.q.k] }));

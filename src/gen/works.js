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
    return this.work({ t: 'slab', x, z, y, ...(Array.isArray(r) ? { w: r[0], d: r[1] } : r.ring ? { ring: r.ring } : { r }), ...o });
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
  // a stair that winds up round a post at (x, z), r wide. One steps onto it at the heading `from` and leaves it at `to`; turn: 1 to the left going up, -1 to the right
  spiral(x, z, r, y0, y1, o = {}) {
    return this.work({ t: 'spiral', x, z, r, y0, y1, from: 0, to: 0, turn: 1, ...o, from: +(o.from || 0), to: +(o.to || 0) });
  },
  // a lantern that hangs from whatever is at (x, z, y), on so much chain
  lantern(x, z, y, drop = 0.5, o = {}) {
    return this.work({ t: 'lantern', x, z, y, drop, ...o });
  },
  // a wall along points [x, z], h high, standing at y. doors, windows: [[how far along it, half as wide], …]; ruin: 0 whole … 1 a few stones
  wall(line, y, h, o = {}) {
    return this.work({ t: 'wall', p: line, y, h, ...o });
  },
  // a tower of n storeys over the floor at y0, with a floor on each and a stair inside. r: a radius or [w, d]. doors: [[storey, heading], …] where one goes in and out,
  // storey 0 at its foot; open: storeys without walls; ruin: how much of its top is gone
  tower(x, z, r, y0, n, o = {}) {
    const h = o.h || 6, box = Array.isArray(r), R = box ? min(r[0], r[1]) : r, yaw = +(o.yaw || 0), N = box ? 4 : R < 4.6 ? 6 : 8, kind = o.kind || 'stone', out = [],
      ring = box
        ? [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => [x + a * r[0] * cos(yaw) + b * r[1] * sin(yaw), z - a * r[0] * sin(yaw) + b * r[1] * cos(yaw)])
        : Array.from({ length: N }, (_, i) => [x + sin(yaw + ((i + 0.5) / N) * TAU) * r, z + cos(yaw + ((i + 0.5) / N) * TAU) * r]);
    // the stair stands to one side, so that there is room on every floor
    const a = o.stair === undefined ? this.rnd(TAU) : +o.stair, sr = min(1.7, R * 0.42), sx = x + sin(a) * (R - sr - 0.55), sz = z + cos(a) * (R - sr - 0.55), turn = this.chance(0.5) ? 1 : -1, stair = o.stair !== false;
    for (let i = 1; i <= n; i++) {
      out.push(this.slab(x, z, box ? r : { ring }, y0 + i * h, { kind, at: [x, z], yaw, rail: i === n ? (o.top === undefined ? 0.7 : o.top) : !!(o.open && o.open.includes(i)), posts: false, hole: stair ? [sx, sz, sr + 0.12] : undefined, name: o.name, tower: true }));
      if (stair) this.spiral(sx, sz, sr, y0 + (i - 1) * h, y0 + i * h, { kind: o.steps || kind, at: [x, z], from: a + PI + turn * -1.2, to: a + PI + turn * 1.2, turn, tower: true });
    }
    for (let i = 0; i < n; i++) {
      // somebody left a light on most floors
      if (o.lamps !== false && this.chance(0.8)) this.lantern(x - sin(a) * R * 0.35, z - cos(a) * R * 0.35, y0 + (i + 1) * h - 0.4, max(0.5, h - 0.4 - this.rnd(2.4, 3)));
      if (o.open && o.open.includes(i)) continue;
      ring.forEach((p, j) => {
        const q = ring[(j + 1) % ring.length], l = hypot(q[0] - p[0], q[1] - p[1]), m = atan2((p[0] + q[0]) / 2 - x, (p[1] + q[1]) / 2 - z), D = (o.doors || []).filter(d => d[0] === i && abs(wrapA(d[1] - m)) < PI / ring.length + 0.02).map(d => {
          // where the heading meets this side
          const w = clamp(Math.tan(wrapA(d[1] - m)) * R * cos(PI / ring.length) + l / 2, 1.1, l - 1.1);
          return [hypot(p[0] - x, p[1] - z) && wrapA(atan2(q[0] - x, q[1] - z) - atan2(p[0] - x, p[1] - z)) > 0 ? w : l - w, 0.95];
        });
        out.push(this.wall([p, q], y0 + i * h, h - 0.35, { kind, at: [x, z], doors: D, windows: D.length || this.chance(0.45) ? [] : [[l / 2, 0.38]], ruin: i === n - 1 ? o.ruin || 0 : 0 }));
      });
    }
    return out;
  },
  // staging round something: floors every 3.6 m, a ladder from each to the next
  scaffold(x, z, w, d, y0, n, o = {}) {
    const yaw = +(o.yaw || 0), at = (u, v) => [x + u * cos(yaw) + v * sin(yaw), z - u * sin(yaw) + v * cos(yaw)], out = [];
    for (let i = 1; i <= n; i++) {
      const g = i & 1 ? 1 : -1, y = y0 + i * (o.h || 3.6), h = at(g * (w - 0.55), 0);
      out.push(this.slab(x, z, [w, d], y, { kind: 'plank', yaw, rail: 0.75, hole: [h[0], h[1], [0.5, min(0.62, d - 0.25)]], ...o, h: undefined }));
      const f = at(g * (w - 0.8), 0);
      this.ladder(f[0], f[1], yaw + (g * PI) / 2 + PI, y - (o.h || 3.6), y, { kind: o.kind });
    }
    return out;
  },
  work(o) {
    this.works.push(o);
    return o;
  },
});

// Plain pieces, for grammars that build for themselves: c.works.beam(…) and so on, all in the room's own coordinates, points as [x, y, z] with y above its level.
// mat: a word of STUFF (wood worn dark stone pale iron rope green weed bone) or a material of your own, tint: how bright. o: options of Mason (jit, soft, taper, ao, up, no),
// far: true if it is to be seen from afar as well, world: true if the points are in the coordinates of the world
const RAW = {
  // a timber or a stone from a to b, w and h half thick
  beam(a, b, w, h, mat = 'wood', tint = 1, o = {}) {
    return this.push({ t: 'raw', f: 'beam', P: [a, b], a: [w, h], mat, tint, o });
  },
  // a block round p with half sizes [across, up, along], turned by yaw
  box(p, h, yaw = 0, mat = 'stone', tint = 1, o = {}) {
    return this.push({ t: 'raw', f: 'box', P: [p], h, yaw, mat, tint, o });
  },
  // something round along points; r: one thickness or one for each point, n sides
  tube(P, r, n = 6, mat = 'dark', tint = 1, o = {}) {
    return this.push({ t: 'raw', f: 'tube', P, a: [r, n], mat, tint, o });
  },
  // a flat piece with corners [[x, z], …] whose top is at y, or slopes from y at its first corners to y2 at its last two (a roof), t thick. walk: one can stand on it
  plate(pts, y, t = 0.2, mat = 'wood', tint = 1, o = {}) {
    return this.push({ t: 'raw', f: 'plate', P: pts.map(p => [p[0], y, p[1]]), y, y2: o.y2, th: t, mat, tint, o });
  },
  // what cannot be walked through, without anything to see: from a to b ([x, z]), standing at y, h high, r half as thick
  wall(a, b, y, h, r = 0.15, o = {}) {
    return this.push({ t: 'raw', f: 'wall', P: [[a[0], y, a[1]], [b[0], y, b[1]]], h, r, o });
  },
  solid(x, z, r, lo, top, mat = 'wood') {
    return this.push({ t: 'raw', f: 'solid', P: [[x, lo, z]], r, top, mat, o: {} });
  },
};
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
  table: { mat: 'stone', step: 'stone', t: 1.1 }, // crafts_table.js
};
// what the people of a region build with, where it is left to the builder (kind: 'auto')
const FOLK = {
  shoal: { plank: 2.4, hull: 1.6, bone: 1.6, rope: 0.8, stone: 0.4 },
  parish: { plank: 2.6, stone: 2.3, hull: 1.6, rope: 0.7, iron: 0.3 },
  kelp: { root: 3, rope: 1.6, plank: 1.5, bone: 0.4 },
  vents: { iron: 3, stone: 2, plank: 0.6, bone: 0.4 },
};
class Works {
  constructor(site, lat) {
    this.site = site;
    this.lat = lat;
    this.R = new Chance(gmix(site.n.seed, 401));
    this.meshes = new Map(); // the place cut into squares, each a mesh
    this.flames = [];
    this.T = STUFF[site.realm.id] || STUFF.parish;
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
      if (o.t === 'raw') {
        this.raw(o, y0);
        continue;
      }
      if (o.t === 'lantern') {
        const [x, z] = o.world ? [o.x, o.z] : [this.site.wx(o.x, o.z), this.site.wz(o.x, o.z)];
        (this.lit = this.lit || []).push([[x, (o.world ? 0 : y0) + o.y, z], o.drop]);
        continue;
      }
      if (o.t === 'wall') {
        (this.masonry = this.masonry || []).push(o);
        continue;
      }
      o.kind = this.kindOf(o);
      const K = WORK_KIND[o.kind],
        d = { id: this.list.length, kind: o.kind, name: o.name || '', mat: K.mat, step: K.step },
        J = { o, d, t: o.thick || K.t, own: [] };
      this.list.push(d);
      o.k = d.id;
      // o.world: written in the coordinates of the world already, as ways do
      const W = o.world ? (x, z) => [x, z] : (x, z) => [this.site.wx(x, z), this.site.wz(x, z)], h0 = o.world ? 0 : y0;
      J.W = W;
      if (o.t === 'spiral') this.wind(J, ...W(o.x, o.z), h0, o.world ? 0 : this.site.n.yaw);
      else if (o.t === 'strip') this.strip(J, this.trace(o, o.p.map(q => [...W(q[0], q[1]), h0 + q[2], q[3]])));
      else this.floor(J, ...W(o.x, o.z), h0 + o.y, (o.yaw || 0) + (o.world ? 0 : this.site.n.yaw));
      this.jobs = (this.jobs || []).concat(J);
    }
    for (const l of this.ladders.slice()) this.lean(l);
    yield;
    for (const J of this.jobs || []) {
      this.steep = !!J.o.steps;
      if (J.o.t === 'spiral') this.buildSpiral(J);
      else if (J.line) this.buildStrip(J);
      else this.buildFloor(J);
      yield;
    }
    this.steep = false;
    for (const o of this.masonry || []) this.buildWall(o, y0);
    for (const [p, d] of this.lit || []) hungLamp(this, p, d);
    for (const l of this.ladders) this.buildLadder(l);
    yield;
    for (const l of this.lifts) this.buildLift(l);
    for (const s of this.swings) this.buildSwing(s);
  }
  // ───── plain pieces somebody else has thought out (RAW)
  raw(o, y0) {
    const w = o.world || o.o.world, X = p => (w ? p : [this.site.wx(p[0], p[2]), y0 + p[1], this.site.wz(p[0], p[2])]), P = o.P.map(X), turn = w ? 0 : this.site.n.yaw, M = this.at(P[0][0], P[0][2]), T = this.T, m = typeof o.mat === 'string' ? T[o.mat] || T.wood : o.mat, dy = w ? 0 : y0,
      deck = kind => {
        const name = o.o.name || '';
        let d = this.list.find(d => d.raw && d.kind === kind && d.name === name);
        const K = WORK_KIND[kind];
        if (!d) this.list.push((d = { id: this.list.length, kind, name, mat: K.mat, step: K.step, raw: 1 }));
        return d;
      }, kind = WORK_KIND[o.o.kind] ? o.o.kind : { stone: 'stone', pale: 'stone', iron: 'iron', bone: 'bone' }[o.mat] || 'plank';
    if (o.f === 'wall') return void this.walls.push({ x0: cm(P[0][0]), z0: cm(P[0][2]), x1: cm(P[1][0]), z1: cm(P[1][2]), y0: cm(P[0][1]), y1: cm(P[1][1]), h: o.h, r: o.r, k: deck(kind).id, wall: 1, firm: 1 });
    if (o.f === 'solid') return void this.solid(P[0][0], P[0][2], o.r, P[0][1], dy + o.top, o.mat);
    const go = () => {
      M.paint(m, o.tint, T.green, o.o.moss || 0);
      if (o.f === 'beam') M.beam(P[0], P[1], ...o.a, o.o.up ? { ...o.o, up: [o.o.up[0] * cos(turn) + o.o.up[2] * sin(turn), o.o.up[1], o.o.up[2] * cos(turn) - o.o.up[0] * sin(turn)] } : o.o);
      else if (o.f === 'tube') M.tube(P, ...o.a, o.o);
      else if (o.f === 'box') {
        const a = o.yaw + turn;
        M.box(P[0], [cos(a), 0, -sin(a)], [sin(a), 0, cos(a)], [0, 1, 0], [o.h[0], o.h[2], o.h[1]], o.o);
      }
    };
    if (o.f === 'plate') {
      const pts = P.map(p => [p[0], p[2]]);
      // a slope goes from the first edge to the one opposite
      let g = [dy + o.y, 0, 0];
      if (o.y2 !== undefined) {
        const n = pts.length, a = v3.mix([...pts[0], 0], [...pts[1], 0], 0.5), b = v3.mix([...pts[n - 1], 0], [...pts[n - 2], 0], 0.5), dx = b[0] - a[0], dz = b[1] - a[1], L = dx * dx + dz * dz || 1, k = (o.y2 - o.y) / L;
        g = [dy + o.y - k * (a[0] * dx + a[1] * dz), k * dx, k * dz];
      }
      const f = (x, z) => g[0] + g[1] * x + g[2] * z;
      if (o.o.walk) this.plate({ t: o.th, d: deck(kind), own: [] }, pts, g);
      if (o.o.seen === false) return;
      const up = this.faceUp(pts), draw = () => (M.paint(m, o.tint, T.green, o.o.moss || 0), M.plate(up, f, o.th, o.o));
      draw();
      if (o.o.far) M.far(draw);
      return;
    }
    go();
    if (o.o.far) M.far(go);
  }
  // One craft for a neighbourhood, now and then another, and never one that could not bear it. Taken from where it stands, so that nothing else changes with it
  kindOf(o) {
    if (WORK_KIND[o.kind]) return o.kind;
    if (o.kind !== 'auto') return 'plank';
    const { n, realm } = this.site, F = FOLK[realm.id] || FOLK.parish, all = Object.keys(F), at = o.at || (o.p ? o.p[o.p.length >> 1] : [o.x, o.z]),
      near = new Chance(gmix(realm.seed, 7919 + (n.form === undefined ? n.id : n.form))), own = new Chance(gmix(Math.round(at[0] * 4) * 7349 + Math.round(at[1] * 4), 977));
    let k = near.weigh(all, q => F[q]);
    if (own.chance(0.3)) k = own.weigh(all, q => F[q]);
    if (!o.p || o.t === 'wall') return k === 'rope' ? all[0] : k;
    let l = 0, w = 0;
    o.p.forEach((q, i) => (i && (l += hypot(q[0] - o.p[i - 1][0], q[1] - o.p[i - 1][1])), (w = max(w, q[3] || 0))));
    // ropes want a long way and no crowd; what nothing carries from below hangs in ropes, or is iron or grown
    if (k === 'rope' && (l < 9 || w > 1.5 || o.steps)) k = all[0];
    if (o.posts === false && l > 8 && w <= 1.5 && (k === 'plank' || k === 'stone' || k === 'bone')) k = 'rope';
    return k;
  }
  // ───── ways up and down that are not floors
  way(o, y0) {
    const W = o.world ? (x, z) => [x, z] : (x, z) => [this.site.wx(x, z), this.site.wz(x, z)], h0 = o.world ? 0 : y0, turn = o.world ? 0 : this.site.n.yaw, [x, z] = W(o.x, o.z), kind = this.kindOf(o);
    if (o.t === 'ladder') {
      const l = { x, z, yaw: wrapA(o.yaw + turn), y0: h0 + o.y0, y1: h0 + o.y1, up: o.up !== false, kind, ...(o.on ? { on: 1 } : {}) };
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
    const s = sin(l.yaw), c = cos(l.yaw), at = d => this.floorBelow(l.x + s * d, l.z + c * d, l.y1 + 0.2, -1e9), G = d => this.land(l.x + s * d, l.z + c * d);
    let e = null, foot = 0, gap = 0;
    l.run = 0; // how far its foot stands out from under its head
    l.in = 0.55; // how far beyond its head one stands when one is up
    for (let d = -0.6; d < 2.4 && e === null; d += 0.05) if (abs(at(d) - l.y1) < 0.6) e = d - 0.14;
    if (e === null) {
      // the face of a cliff is never quite upright: it leans against that, from the foot of the rise to where the land lies down again
      for (let d = -2; d < 4.5 && e === null; d += 0.1) if (G(d) > l.y1 - 0.35 && G(d + 0.6) > l.y1 - 0.7) e = d;
      if (e === null) return this.lose(l, 'a ladder leads nowhere');
      foot = e;
      for (let d = e; d > e - 4; d -= 0.1) {
        if (G(d) < G(foot)) foot = d;
        if (G(d) <= l.y0 + 0.35) break;
      }
      const lo = G(foot), hi = G(e + 0.5);
      if (hi - lo < 1.2 || e - foot > 0.95 * (hi - lo)) return this.lose(l, 'a ladder where one can walk');
      // clear of whatever bulges between
      for (let d = foot; d <= e; d += 0.1) gap = max(gap, foot + (e - foot) * clamp((G(d) - lo) / (hi - lo), 0, 1) - d + 0.07);
      gap = min(gap, 1.7);
      l.run = e - foot;
      l.in = 0.5 + gap;
      e -= gap;
    }
    l.x += s * e;
    l.z += c * e;
    const top = [l.x + s * (l.in + 0.05), l.z + c * (l.in + 0.05)], low = [l.x - s * (l.run + 0.4), l.z - c * (l.run + 0.4)];
    l.y1 = max(this.floorBelow(...top, l.y1 + 0.2, -1e9), this.land(...top));
    if (!l.on) l.y0 = this.floorBelow(...low, l.y0 + 0.4, this.land(...low)); // on: it stands on a floor of another place, as high as it was told
    if (l.y1 - l.y0 < 1.2) return this.lose(l, 'a ladder of a step');
    // no floor may cut through the shaft he climbs in: where one does, that floor is a way up itself
    for (let y = l.y0 + 0.6; y < l.y1 - 0.3; y += 0.25) {
      const k = l.run * (1 - (y - l.y0) / (l.y1 - l.y0)) + 0.4, f = this.floorBelow(l.x - s * k, l.z - c * k, y - 0.55, -1e9);
      if (f > y - 0.3 && f > l.y0 + 0.5) return this.lose(l, 'a ladder through a floor');
    }
    // nor one that is built with the next piece of the same country
    const { realm, n } = this.site, form = realm.forms && realm.forms[n.form];
    for (const { o } of (form && form.decks) || [])
      if (o.t === 'strip')
        for (let i = 1; i < o.p.length; i++) {
          const a = o.p[i - 1], b = o.p[i], dx = b[0] - a[0], dz = b[1] - a[1], px = l.x - s * (l.run * 0.5 + 0.4), pz = l.z - c * (l.run * 0.5 + 0.4),
            t = clamp(((px - a[0]) * dx + (pz - a[1]) * dz) / (dx * dx + dz * dz || 1), 0, 1), y = a[2] + (b[2] - a[2]) * t;
          if (hypot(a[0] + dx * t - px, a[1] + dz * t - pz) < (a[3] || 1) + 0.1 && y > l.y0 + 0.6 && y < l.y1 - 0.15) return this.lose(l, 'a ladder through a floor');
        }
    this.heads.push([l.x + s * 0.2, l.z + c * 0.2, l.y1, 0.9]);
  }
  lose(l, why) {
    this.ladders.splice(this.ladders.indexOf(l), 1);
    this.site.c.warn.push(why);
  }
  // two stiles and rungs. The stiles go on above the floor it leads to, to hold on by
  buildLadder(l) {
    const M = this.at(l.x, l.z), R = this.R, T = this.T, iron = l.kind === 'iron', s = [cos(l.yaw), 0, -sin(l.yaw)], f = [sin(l.yaw), 0, cos(l.yaw)], o = [l.x, 0, l.z], log = !iron && R.chance(0.5),
      side = (e, y, off = 0) => {
        const k = off - l.run * (1 - (y - l.y0) / (l.y1 - l.y0));
        return [o[0] + s[0] * e + f[0] * k, y, o[2] + s[2] * e + f[2] * k];
      },
      bar = (y0, y1, off, shut) => {
        const k0 = M.k, at = (e, y) => side(e, y, off);
        for (const e of [-0.24, 0.24]) {
          M.paint(iron ? T.iron : T.dark, R.rnd(1, 1.3));
          if (log) M.tube([at(e, y0), at(e + R.rnd(-0.015, 0.015), (y0 + y1) / 2), at(e, y1)], [0.036, 0.034, 0.03], 5, { lump: 0.08 });
          else M.beam(at(e, y0), at(e, y1), iron ? 0.018 : 0.026, iron ? 0.03 : 0.042, { up: f });
        }
        for (let y = y0 + 0.2; y < y1 - 0.75; y += shut ? 0.09 : 0.3) {
          const d = shut ? 0 : R.rnd(-0.012, 0.012);
          M.paint(iron ? T.iron : R.chance(0.8) ? T.wood : T.worn, R.rnd(0.85, 1.25));
          if (iron) M.tube([at(-0.24, y), at(0.24, y)], 0.014, 4, { cap: false });
          else M.beam(at(-0.26, y - d), at(0.26, y + d), 0.02, 0.024, { up: f });
        }
        return k0;
      };
    if (l.up) bar(l.y0 - 0.15, l.y1 + 0.95, 0);
    else {
      l.part = this.part(M, bar(l.y0 - 0.1, l.y1 + 0.95, 0), { off: 1 });
      this.part(M, bar(l.y1 - 0.5, l.y1 + 0.95, 0.03, true));
    }
    M.far(() => {
      M.paint(T.dark, 1);
      for (const e of [-0.24, 0.24]) M.beam(side(e, l.up ? l.y0 : l.y1 - 0.5), side(e, l.y1 + 0.9), 0.04, 0.04, { no: 'e', soft: 0 });
    });
  }
  // the frame it runs in stands with the rest of the work. What moves is a mesh of its own, with its floor at height 0
  buildLift(l) {
    const M = new Mason(this.R), w = l.w, R = this.R, T = this.T, iron = l.kind === 'iron';
    for (let i = 0; i < 9; i++) {
      M.paint(iron ? T.iron : R.chance(0.7) ? T.wood : T.worn, R.rnd(0.75, 1.15), T.green, 0.15);
      M.box([((i + 0.5) / 9 - 0.5) * 2 * w, -0.035, 0], [1, 0, 0], [0, 0, -1], [0, 1, 0], [w / 9 - 0.01, w, 0.035], { jit: 0.005 });
    }
    M.paint(T.iron, 1.1);
    for (const g of [-1, 1]) {
      M.beam([-w, -0.12, g * w * 0.86], [w, -0.12, g * w * 0.86], 0.05, 0.05);
      M.beam([g * w * 0.97, -0.06, -w], [g * w * 0.97, -0.06, w], 0.03, 0.075);
      M.beam([-w, -0.06, g * w * 0.97], [w, -0.06, g * w * 0.97], 0.03, 0.075);
      for (const e of [-1, 1]) M.tube([[g * w * 0.94, 0, e * w * 0.94], [g * w * 0.1, 2.7, 0]], 0.02, 5, { cap: false });
    }
    // the yoke, and the hawser that carries it, longer than it will ever need to be seen
    M.tube([[-w * 0.16, 2.72, 0], [w * 0.16, 2.72, 0]], 0.07, 6);
    M.tube([[0, 2.72, 0], [0, 3.3, 0]], 0.035, 5, { cap: false });
    l.mesh = M.done();
    const top = l.y1 + 3.7, s = [cos(l.yaw), 0, -sin(l.yaw)], c = [l.x, 0, l.z], B = this.at(l.x, l.z);
    for (const g of [-1, 1]) {
      const p = v3.add(c, s, g * (w + 0.22)), low = min(this.land(p[0], p[2]), l.y0);
      B.paint(T.dark, R.rnd(0.9, 1.2), T.green, 0.2);
      B.beam([p[0], low - 0.4, p[2]], [p[0], top, p[2]], 0.12, 0.12, { jit: 0.015, ao: [0.8, 0.95, 0.5] });
      B.paint(T.iron, 1);
      for (let y = l.y0 + 0.6; y < top; y += 2.6) B.box([p[0], y, p[2]], [1, 0, 0], [0, 1, 0], [0, 0, 1], [0.135, 0.05, 0.135]);
      B.far(() => (B.paint(T.dark, 1), B.beam([p[0], low, p[2]], [p[0], top, p[2]], 0.12, 0.12, { no: 'e', soft: 0 })));
      this.solid(p[0], p[2], 0.17, l.y0 - 0.5, top, 'wood');
    }
    B.paint(T.dark, 1.05);
    const h = [0, top + 0.08, 0];
    B.beam(v3.add(v3.add(c, h), s, -(w + 0.75)), v3.add(v3.add(c, h), s, w + 0.75), 0.13, 0.15, { jit: 0.015 });
    for (const g of [-1, 1]) B.beam(v3.add(v3.add(c, [0, top - 1.1, 0]), s, g * (w + 0.2)), v3.add(v3.add(c, [0, top, 0]), s, g * (w - 0.8)), 0.05, 0.07);
    // the wheel it runs over
    B.paint(T.iron, 1.2);
    const f = [sin(l.yaw), 0, cos(l.yaw)], R0 = [];
    for (let i = 0; i <= 10; i++) R0.push([c[0] + s[0] * cos((i / 10) * TAU) * 0.26, top - 0.35 + sin((i / 10) * TAU) * 0.26, c[2] + s[2] * cos((i / 10) * TAU) * 0.26]);
    B.tube(R0, 0.035, 4, { cap: false });
    B.tube([v3.add([c[0], top - 0.35, c[2]], f, -0.12), v3.add([c[0], top - 0.35, c[2]], f, 0.12)], 0.05, 6);
    l.top = top - 0.35;
    if (R.chance(0.7)) hungLamp(this, v3.add(v3.add(c, h), s, w + 0.5), 0.6);
  }
  buildSwing(s) {
    const M = this.at(s.x, s.z), T = this.T, d = v3.norm([s.b[0] - s.a[0], 0, s.b[2] - s.a[2]]), P = [];
    M.paint(T.iron, 1.5);
    for (let i = 0; i <= 10; i++) P.push([s.x + d[2] * cos((i / 10) * TAU) * 0.22, s.y + sin((i / 10) * TAU) * 0.22, s.z - d[0] * cos((i / 10) * TAU) * 0.22]);
    M.tube(P, 0.032, 5, { cap: false });
    // what it hangs from: the nearest floor above, or something farther up that nobody has seen
    let up = s.y + 13;
    for (const q of this.plates) if (q.lo - q.t > s.y + 0.4 && dkWithin(q.e, s.x, s.z, 0.3)) up = min(up, q.lo - q.t);
    M.paint(T.rope, 1.05);
    M.tube([[s.x, s.y + 0.2, s.z], [s.x + 0.04, (s.y + up) / 2, s.z - 0.03], [s.x, up, s.z]], [0.03, 0.026, 0.026], 5, { cap: false });
  }
  // the line as it is built: bent smoothly where people had only wood and rope, and sagging where it hangs
  trace(o, P) {
    const kind = this.kindOf(o);
    if (P.length > 2 && o.curve !== false && !/stone|iron/.test(kind) && !o.steps) {
      const out = [], N = P.length;
      for (let i = 0; i + 1 < N; i++) {
        const a = P[max(0, i - 1)], b = P[i], c = P[i + 1], d = P[min(N - 1, i + 2)], l = hypot(c[0] - b[0], c[1] - b[1]), n = max(1, Math.round(l / 2.3));
        for (let k = 0; k < n; k++) {
          const t = k / n, t2 = t * t, t3 = t2 * t, f = q => 0.5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t2 + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t3);
          out.push([f(0), f(1), f(2), lerp(b[3], c[3], t)]);
        }
      }
      out.push(P[N - 1]);
      P = out;
    }
    // what may give way is laid bay by bay, so that a bay can go by itself
    if (o.frail) {
      const out = [], m = min(2.8, (CRAFT[kind] || CRAFT.plank).reach || 4.4);
      for (let i = 0; i + 1 < P.length; i++) {
        const n = max(1, Math.round(hypot(P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1]) / m));
        for (let k = 0; k < n; k++) out.push(P[i].map((v, q) => lerp(v, P[i + 1][q], k / n)));
      }
      P = [...out, P[P.length - 1]];
    }
    const sag = o.sag === undefined && kind === 'rope' && !o.steps ? 0.055 : o.sag || 0;
    if (sag) {
      if (P.length === 2) {
        const n = max(2, Math.round(hypot(P[1][0] - P[0][0], P[1][1] - P[0][1]) / 2.2)), [a, b] = P;
        P = Array.from({ length: n + 1 }, (_, i) => a.map((v, q) => lerp(v, b[q], i / n)));
      }
      let L = 0;
      const S = P.map((p, i) => (i ? (L += hypot(p[0] - P[i - 1][0], p[1] - P[i - 1][1])) : 0));
      P = P.map((p, i) => [p[0], p[1], p[2] - sag * L * 4 * (S[i] / L) * (1 - S[i] / L), p[3]]);
    }
    return P;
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
    J.segs = [];
    for (let i = 0; i + 1 < N; i++) {
      const n0 = this.plates.length;
      const a = L[i], b = Q[i], c = Q[i + 1], d = L[i + 1], g = this.plane(P[i], P[i + 1], [P[i][0] + (P[i + 1][1] - P[i][1]), P[i][1] - (P[i + 1][0] - P[i][0]), P[i][2]]),
        off = max(...[a, b, c, d].map(q => abs(g[0] + g[1] * q[0] + g[2] * q[1] - q[2]))), j = [];
      if (i) j.push(0);
      if (i + 2 < N) j.push(2);
      let q;
      if (off < 0.03) q = [this.plate(J, [a, b, c, d], g, j)];
      else q = [this.plate(J, [a, b, c], this.plane(a, b, c), i ? [0, 2] : [2]), this.plate(J, [a, c, d], this.plane(a, c, d), i + 2 < N ? [0, 1] : [0])];
      const rise = abs(P[i + 1][2] - P[i][2]), run = hypot(P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1]);
      if (J.o.steps && rise > 0.3 && rise / run > 0.2) for (const p of q) if (p) p.n = max(1, Math.round(rise / 0.19));
      J.segs.push(Array.from({ length: this.plates.length - n0 }, (_, k) => n0 + k));
    }
  }
  floor(J, x, z, y, yaw) {
    const o = J.o, pts = [], co = cos(yaw), si = sin(yaw);
    if (o.ring) for (const q of o.ring) pts.push([...J.W(q[0], q[1]), y]);
    else if (o.r) {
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
  // the treads of a winding stair, each a floor of its own
  wind(J, x, z, h0, turn) {
    const o = J.o, rise = o.y1 - o.y0, n = max(3, Math.round(rise / 0.21)), a0 = o.from + turn, want = wrapA(o.to - o.from) * o.turn, round = n * 0.4;
    // as many turns as come nearest to a comfortable tread
    let all = want;
    while (all < round - PI) all += TAU;
    const da = (all / n) * o.turn, r0 = 0.16;
    J.at = [x, z, h0 + o.y0, h0 + o.y1];
    J.d.wind = 1; // the hunt has its own way up such a stair (world/chase.js)
    (this.winds = this.winds || []).push({ x, z, r: o.r, a: a0, da, n, y0: h0 + o.y0, y1: h0 + o.y1 });
    J.treads = [];
    J.t = 0.16;
    for (let i = 0; i < n; i++) {
      const a = a0 + da * i, b = a + da, m = (a + b) / 2, y = h0 + o.y0 + (rise * (i + 1)) / n, c = (q, r) => [x + sin(q) * r, z + cos(q) * r, y], pts = [c(a, r0), c(a, o.r), c(m, o.r * 1.02), c(b, o.r), c(b, r0)];
      this.plate(J, pts, [y, 0, 0], [0, 4]);
      J.treads.push({ a, b, m, y, pts });
    }
    // the ways on and off it are open
    for (const [a, y] of [[a0, h0 + o.y0], [a0 + da * n, h0 + o.y1]]) this.heads.push([x + sin(a) * o.r * 0.8, z + cos(a) * o.r * 0.8, y, 1.25]);
  }
  buildSpiral(J) {
    const C = CRAFT[J.d.kind] || CRAFT.plank, K = J.d.kind, o = J.o, [x, z, y0, y1] = J.at, R = this.R, T = this.T, M = this.at(x, z), top = y1 + (o.tower ? 0.1 : R.rnd(1.2, 2.4)), out = q => [sin(q), 0, cos(q)];
    J.P = [[x, z, y0, o.r]];
    J.y = { ...C.style(J, R), ...(o.style || {}) };
    const wood = K === 'stone' ? T.stone : K === 'iron' ? T.iron : K === 'bone' ? T.bone : T.dark, low = min(y0, max(this.land(x, z), y0 - 1)) - 0.3;
    M.paint(wood, R.rnd(0.95, 1.15), T.green, 0.15);
    if (K === 'stone') for (let y = low; y < y1; y += 0.42) CRAFT.stone.block(this, M, [x, y + 0.21, z], [cos(y * 3), 0, -sin(y * 3)], [sin(y * 3), 0, cos(y * 3)], [0, 1, 0], [0.19, 0.19, 0.208]);
    else M.tube([[x, low, z], [x + 0.02, (low + top) / 2, z - 0.02], [x, top, z]], K === 'iron' ? [0.09, 0.09, 0.09] : [0.17, 0.15, 0.12], 8, { lump: K === 'iron' ? 0 : 0.05 });
    M.far(() => (M.paint(wood, 1), M.beam([x, low, z], [x, top, z], 0.15, 0.15, { no: 'e', soft: 0 })));
    this.solid(x, z, 0.17, low, y1 - 0.2, K === 'iron' ? 'iron' : K === 'stone' ? 'stone' : 'wood');
    J.treads.forEach((t, i) => {
      const f = out(t.m), s = [f[2], 0, -f[0]], l = o.r / 2 + 0.02, c = [x + f[0] * l, t.y, z + f[2] * l], w = abs(t.b - t.a) * o.r * 0.5;
      if (K === 'stone') {
        M.paint(R.chance(0.7) ? T.stone : T.pale, R.rnd(0.8, 1.15), T.green, R.chance(0.3) ? 0.3 : 0);
        M.plate(this.faceUp(t.pts.map(p => [p[0], p[1]])), t.y, 0.2, { in: 0.012, grain: f, ao: [1, 0.9, 0.7] });
      } else if (K === 'iron') {
        M.paint(T.iron, R.rnd(0.9, 1.25));
        M.plate(this.faceUp(t.pts.map(p => [p[0], p[1]])), t.y, 0.03, { grain: f });
        M.beam([x + f[0] * 0.1, t.y - 0.08, z + f[2] * 0.1], [x + f[0] * o.r, t.y - 0.05, z + f[2] * o.r], 0.02, 0.05, { soft: 0.1 });
      } else {
        // two boards that widen outward, on a peg through the post
        M.paint(K === 'bone' ? (R.chance(0.6) ? T.bone : T.worn) : R.chance(0.65) ? T.wood : T.worn, R.rnd(0.72, 1.18), T.green, R.chance(0.3) ? 0.3 : 0);
        M.box([c[0], c[1] - 0.03, c[2]], v3.add(s, [0, 0, 0], 1), f, [0, 1, 0], [w * 0.78, l, 0.03], { taper: 1, jit: 0.01, end: 0.85 });
        M.paint(T.dark, R.rnd(0.9, 1.15));
        M.beam([x + f[0] * 0.05, t.y - 0.12, z + f[2] * 0.05], [x + f[0] * o.r * 0.94, t.y - 0.1, z + f[2] * o.r * 0.94], 0.035, 0.05, { taper: 0.8 });
      }
      if (i % 3 === 0) M.far(() => (M.paint(wood, 0.9), M.plate(this.faceUp([[x, z], ...[0, 1.5, 3].map(k => [x + sin(t.a + (t.b - t.a) * k) * o.r, z + cos(t.a + (t.b - t.a) * k) * o.r])]), t.y + 0.1, 0.3)));
    });
    if (o.rail === false) return;
    // a rail outside, two treads to a length
    const L = [];
    for (let i = 0; i + 1 < J.treads.length; i += 2) {
      const a = J.treads[i], b = J.treads[min(J.treads.length - 1, i + 1)], p = out(a.a), q = out(b.b), m = out((a.a + b.b) / 2);
      L.push([[x + p[0] * o.r, a.y - 0.1, z + p[2] * o.r], [x + q[0] * o.r, b.y + 0.1, z + q[2] * o.r], m]);
    }
    this.rails(J, { ...C, rung: 9 }, L, typeof o.rail === 'number' ? o.rail : 0.96, true);
  }
  // ───── walls
  buildWall(o, y0) {
    const W = o.world ? (x, z) => [x, z] : (x, z) => [this.site.wx(x, z), this.site.wz(x, z)], h0 = (o.world ? 0 : y0) + o.y, P = o.p.map(q => W(q[0], q[1])), kind = o.kind === 'auto' || WORK_KIND[o.kind] ? this.kindOf(o) : 'stone', C = CRAFT[kind], K = WORK_KIND[kind];
    let k = this.list.findIndex(d => d.walls && d.kind === kind);
    if (k < 0) (k = this.list.length), this.list.push({ id: k, kind, name: '', mat: K.mat, step: K.step, walls: 1 });
    for (let i = 0; i + 1 < P.length; i++) {
      const a = P[i], b = P[i + 1], l = hypot(b[0] - a[0], b[1] - a[1]);
      if (l < 0.3) continue;
      const doors = i ? [] : o.doors || [], windows = i ? [] : o.windows || [], ruin = o.ruin || 0, seed = this.R.rnd(0, 99),
        // how much of it still stands at s metres along
        top = s => (ruin ? o.h * clamp(1.15 - ruin * 1.25 + 0.75 * gnoise(s * 0.45 + seed, seed * 3) * min(1, ruin * 3), 0.06, 1) : o.h),
        D = [(b[0] - a[0]) / l, 0, (b[1] - a[1]) / l];
      (C.wall || CRAFT.plank.wall).call(C, this, { a: [a[0], h0, a[1]], b: [b[0], h0, b[1]], l, h: o.h, D, N: [D[2], 0, -D[0]], doors, windows, top, ruin, open: (s, y) => doors.some(d => abs(s - d[0]) < d[1] && y < 2.35) || windows.some(d => abs(s - d[0]) < d[1] && y > 1.1 && y < 2.5) });
      // what cannot be walked through
      const cuts = doors.map(d => [d[0] - d[1], d[0] + d[1]]).sort((p, q) => p[0] - q[0]);
      let s = 0;
      for (const [u, v] of [...cuts, [l, l]]) {
        for (let e = s; e < u - 0.05; e += 2.4) {
          const f = min(u, e + 2.4), h = min(top(e), top((e + f) / 2), top(f));
          if (h > 0.5) this.walls.push({ x0: cm(a[0] + D[0] * e), z0: cm(a[1] + D[2] * e), x1: cm(a[0] + D[0] * f), z1: cm(a[1] + D[2] * f), y0: cm(h0 - 0.1), y1: cm(h0 - 0.1), h: cm(h + 0.1), r: 0.16, k, wall: 1, firm: 1 });
        }
        s = v;
      }
    }
  }
  // is there another floor at about this height just here?
  meets(x, z, y, k, decks) {
    for (const q of this.plates) {
      if (q.k === k || x < q.b[0] || z < q.b[1] || x > q.b[2] || z > q.b[3]) continue;
      if (abs(q.g[0] + q.g[1] * x + q.g[2] * z - y) < 0.7 && dkWithin(q.e, x, z, 0)) return true;
    }
    if (k !== undefined && this.kin().some(o => Works.over(o, x, z, y))) return true;
    return !decks && abs(this.land(x, z) - y) < 0.7;
  }
  // floors of the same country that are built with a neighbouring plot: where they join one of ours, no rail may stand in the way
  kin() {
    if (this.kin_) return this.kin_;
    const { realm, n } = this.site, F = realm.forms && realm.forms[n.form], b = n.box;
    this.kin_ = !F || !F.decks ? [] : F.decks.filter(d => (F.placeAt(...d.mid) || n).id !== n.id && (d.o.p || [[d.o.x, d.o.z]]).some(p => p[0] > b[0] - 24 && p[1] > b[1] - 24 && p[0] < b[2] + 24 && p[1] < b[3] + 24)).map(d => d.o);
    for (const o of this.kin_) if (o.t === 'ladder') this.heads.push([o.x + sin(o.yaw) * 0.6, o.z + cos(o.yaw) * 0.6, o.y1, 1.2]);
    return this.kin_;
  }
  static over(o, x, z, y) {
    if (o.t === 'slab') return abs(o.y - y) < 0.7 && hypot(x - o.x, z - o.z) < (o.r || min(o.w, o.d));
    if (o.t === 'strip')
      for (let i = 1; i < o.p.length; i++) {
        const a = o.p[i - 1], b = o.p[i], dx = b[0] - a[0], dz = b[1] - a[1], q = dx * dx + dz * dz || 1, t = ((x - a[0]) * dx + (z - a[1]) * dz) / q;
        if (t < 0 || t > 1) continue;
        if (abs(a[2] + (b[2] - a[2]) * t - y) < 0.7 && abs((x - a[0]) * dz - (z - a[1]) * dx) / sqrt(q) < a[3]) return true;
      }
    return false;
  }
  // ───── what the crafts ask (crafts.js)
  // the mesh that things at (x, z) are written into. A place is cut into squares of 28 m, each drawn, left out and simplified by itself
  at(x, z) {
    const k = floor(x / 28) + ':' + floor(z / 28);
    let M = this.meshes.get(k);
    if (!M) this.meshes.set(k, (M = new Mason(this.R))), (M.no = this.meshes.size - 1);
    return M;
  }
  // a station of a line: where it is, F the way on, S to its left, U up; w: half as wide as the deck is there, measured along S
  on(a, b, t) {
    const l = hypot(b.x - a.x, b.y - a.y, b.z - a.z) || 1, F0 = [(b.x - a.x) / l, (b.y - a.y) / l, (b.z - a.z) / l], S = v3.norm(v3.mix(a.S, b.S, t)), U = v3.norm(v3.cross(F0, S)), F = v3.cross(S, U);
    return { x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t), z: lerp(a.z, b.z, t), w: lerp(a.w, b.w, t), s: lerp(a.s, b.s, t), F, S, U };
  }
  faceUp(pts) {
    let A = 0;
    for (let i = 0; i < pts.length; i++) A += pts[i][0] * pts[(i + 1) % pts.length][1] - pts[(i + 1) % pts.length][0] * pts[i][1];
    return A > 0 ? pts.slice().reverse() : pts;
  }
  // the stretches of the line through (x, z) along d that lie on the floor J, as [from, to]. whole: through its holes too
  chords(J, x, z, d, whole) {
    const cut = ring => {
      const T = [];
      for (let i = 0; i < ring.length; i++) {
        const a = ring[i], b = ring[(i + 1) % ring.length], ex = b[0] - a[0], ez = b[1] - a[1], D = d[0] * ez - d[2] * ex;
        if (abs(D) < 1e-7) continue;
        const u = ((a[0] - x) * d[2] - (a[1] - z) * d[0]) / -D, t = ((a[0] - x) * ez - (a[1] - z) * ex) / D;
        if (u >= 0 && u < 1) T.push(t);
      }
      return T.sort((p, q) => p - q);
    };
    const T = cut(J.ring);
    if (T.length < 2) return [];
    let out = [[T[0], T[T.length - 1]]];
    if (!whole) for (const h of J.holes || []) {
      const H = cut(h);
      if (H.length < 2) continue;
      const [p, q] = [H[0], H[H.length - 1]];
      out = out.flatMap(([a, b]) => (q <= a || p >= b ? [[a, b]] : [[a, p], [q, b]])).filter(([a, b]) => b - a > 0.12);
    }
    return out.filter(([a, b]) => b - a > 0.05);
  }
  // where something that comes down from (x, y, z) stands: on the land, unless another floor is in between
  foot(J, x, z, y, most = 24) {
    const g = this.land(x, z);
    if (y - g < 0.45 || y - g > most) return null;
    for (const q of this.plates) if (q.k !== J.d.id && x > q.b[0] - 0.25 && z > q.b[1] - 0.25 && x < q.b[2] + 0.25 && z < q.b[3] + 0.25 && q.lo < y - 0.3 && q.hi > g && dkWithin(q.e, x, z, 0.25)) return null;
    return [x, g, z];
  }
  // a post from top down to the ground at foot, r thick, spread outward from the middle by lean. It is in the way of whoever walks there
  post(top, foot, r, o = {}) {
    const R = this.R, h = top[1] - foot[1], M = this.at(top[0], top[2]), T = this.T;
    let out = o.from ? v3.norm([top[0] - o.from[0], 0, top[2] - o.from[1]]) : [0, 0, 0];
    const x = foot[0] + out[0] * h * (o.lean || 0) + R.rnd(-0.04, 0.04) * min(h, 4), z = foot[2] + out[2] * h * (o.lean || 0) + R.rnd(-0.04, 0.04) * min(h, 4), g = this.land(x, z);
    if (top[1] - g > 27) return null;
    const a = [x, g - 0.5, z], m = v3.mix(a, top, 0.5);
    M.paint(o.mat || T.dark, R.rnd(0.8, 1.2), T.green, R.rnd(0, 0.3));
    if (o.log) M.tube([a, [m[0] + R.rnd(-0.06, 0.06), m[1], m[2] + R.rnd(-0.06, 0.06)], top], [r * 1.12, r, r * 0.9], 7, { cap: false, lump: 0.06, ao: [0.55, 1, 0.7] });
    else M.beam(a, top, r * 0.9, r * 0.9, { jit: 0.02, ao: [0.8, 0.95, 0.5], no: 'e' });
    M.far(() => (M.paint(o.mat || T.dark, 0.95), M.beam(a, top, r, r, { no: 'e', soft: 0 })));
    this.solid(x, z, r + 0.05, g, top[1], 'wood');
    return [x, g, z];
  }
  solid(x, z, r, lo, top, mat) {
    const s = [cm(x), cm(z), cm(r), 99, mat];
    s.top = cm(top);
    s.lo = cm(lo - 0.6);
    s.post = this.steep ? 0.75 : 0.3; // what ends this little above somebody's feet carries the floor he is stepping on to, and is no wall. On a stair he comes up to it from farther below
    this.solids.push(s);
  }
  // so many corners written since `from` belong to one part of the mesh, which can be taken out by itself
  part(M, from, more = {}) {
    this.parts.push({ m: M.no, r: [from, M.k - from], off: 0, ...more });
    return this.parts.length - 1;
  }

  // ───── ways: bay by bay
  buildStrip(J) {
    const C = CRAFT[J.d.kind] || CRAFT.plank, R = this.R, { line: P, L, o } = J;
    J.P = P;
    J.y = { ...C.style(J, R), ...(o.style || {}) };
    // stations at every point of the line
    const N = P.length, K = P.map((p, i) => {
      const e = [L[i][0] - p[0], 0, L[i][1] - p[1]], w = hypot(e[0], e[2]) || 1;
      return { x: p[0], y: p[2], z: p[1], w, S: [e[0] / w, 0, e[2] / w], s: 0 };
    });
    for (let i = 1; i < N; i++) K[i].s = K[i - 1].s + hypot(K[i].x - K[i - 1].x, K[i].z - K[i - 1].z);
    K.forEach((k, i) => {
      const p = K[max(0, i - 1)], q = K[min(N - 1, i + 1)], d = v3.norm([q.x - p.x, q.y - p.y, q.z - p.z]);
      k.U = v3.norm(v3.cross(d, k.S));
      k.F = v3.cross(k.S, k.U);
    });
    J.len = K[N - 1].s;
    J.steps = a => o.steps && abs(J.grade(a)) > 0.2;
    J.grade = a => {
      const i = min(N - 2, max(0, K.findIndex(k => k.s > a.s + 1e-3) - 1));
      return (K[i + 1].y - K[i].y) / (K[i + 1].s - K[i].s || 1);
    };
    const bays = [];
    for (let i = 0; i + 1 < N; i++) {
      const l = K[i + 1].s - K[i].s, m = o.frail ? 1 : max(1, Math.round(l / (C.reach || 4.4)));
      let a = K[i];
      for (let j = 1; j <= m; j++) {
        const b = j === m ? K[i + 1] : this.on(K[i], K[i + 1], j / m);
        bays.push([a, b]);
        a = b;
      }
    }
    J.bays = bays;
    if (C.begin) C.begin(this, J);
    const M0 = [...this.meshes.values()];
    // legs first, so that each bay knows what carries it
    let last = -9;
    const E = [];
    if (o.posts !== false && C.legs)
      for (let i = 0; i <= bays.length; i++) {
        const e = i < bays.length ? bays[i][0] : bays[bays.length - 1][1];
        if (e.s - last < (C.reach || 4.4) * 0.62 && i < bays.length) continue;
        const feet = [-1, 1].map(g => this.foot(J, e.x - e.S[0] * g * (e.w - 0.02), e.z - e.S[2] * g * (e.w - 0.02), e.y - 0.4, C.tall || 24));
        if (!feet[0] && !feet[1]) continue;
        last = e.s;
        C.legs(this, J, e, feet);
        E.push(e.s);
      }
    J.held = E;
    if (C.span && o.posts !== false) {
      // long stretches without a leg are carried some other way
      const S = [0, ...E, J.len];
      for (let i = 0; i + 1 < S.length; i++) if (S[i + 1] - S[i] > (C.reach || 4.4) * 1.9) C.span(this, J, S[i], S[i + 1]);
    }
    bays.forEach(([a, b], i) => {
      const M = this.at((a.x + b.x) / 2, (a.z + b.z) / 2), k0 = M.k, kf = M.kf,
        // the ends hold; anything between may be rotten
        weak = !!o.frail && i > 0 && i < bays.length - 1 && R.chance(o.frail === true ? 1 : o.frail), miss = J.y.miss;
      if (weak) J.y.miss = min(0.3, miss * 3 + 0.08);
      C.way(this, J, a, b, i);
      J.y.miss = miss;
      (J.d.bays = J.d.bays || []).push({ part: this.part(M, k0, { f: [kf, M.kf - kf] }), ...(weak ? { weak: 1, on: J.segs[i], a: [cm(a.x), cm(a.y), cm(a.z)], b: [cm(b.x), cm(b.y), cm(b.z)], w: cm(a.w) } : {}) });
    });
    for (const g of [1, -1]) {
      const r = o.rail;
      if (r === false || (r === 'left' && g < 0) || (r === 'right' && g > 0)) continue;
      this.rails(J, C, bays.map(([a, b]) => [this.side(a, g), this.side(b, g), [a.S[0] * g, 0, a.S[2] * g]]), typeof r === 'number' ? r : C.keeps || 0.93, false);
    }
    if (C.end) for (const [e, g] of [[bays[0][0], -1], [bays[bays.length - 1][1], 1]]) C.end(this, J, e, g);
  }
  side(e, g) {
    return [e.x + e.S[0] * g * e.w, e.y, e.z + e.S[2] * g * e.w];
  }
  // a rail along stretches [p, q, out], in lengths of about two metres, with gaps where ways meet, and where it has rotted away
  rails(J, C, list, keep, round) {
    const R = this.R;
    this.kin();
    let up = false; // is there a post at the beginning of this length already?
    for (const [p0, q0, out] of list) {
      const l = hypot(q0[0] - p0[0], q0[2] - p0[2]), n = max(1, Math.round(l / (C.rung || 1.8)));
      for (let i = 0; i < n; i++) {
        const p = v3.mix(p0, q0, i / n), q = v3.mix(p0, q0, (i + 1) / n), m = v3.mix(p, q, 0.5), M = this.at(p[0], p[2]);
        const head = this.heads.some(h => abs(h[2] - m[1]) < 1 && hypot(h[0] - m[0], h[1] - m[2]) < h[3] + l / n / 2),
          way = head || [0.12, 0.5, 0.88].some(t => {
            const e = v3.mix(p, q, t);
            return this.meets(e[0] + out[0] * 0.35, e[2] + out[2] * 0.35, e[1], J.d.id) || this.meets(e[0] - out[0] * 0.2, e[2] - out[2] * 0.2, e[1], J.d.id, true);
          });
        if (way) {
          up = false;
          continue;
        }
        if (!R.chance(keep)) {
          if (C.gap) C.gap(this, J, p, q, out);
          up = false;
          continue;
        }
        const k0 = M.k, kf = M.kf;
        C.rail(this, J, p, q, out, !up);
        // from afar it is a line, or a low wall
        M.far(() => {
          const e = C.firm ? 0.42 : 0.96;
          M.paint(C.firm ? this.T.stone : J.d.kind === 'iron' ? this.T.iron : J.d.kind === 'bone' ? this.T.bone : this.T.dark, 1.1);
          M.beam([p[0], p[1] + e, p[2]], [q[0], q[1] + e, q[2]], C.firm ? 0.13 : 0.028, C.firm ? 0.42 : 0.04, { no: 'e', soft: 0 });
        });
        up = true;
        const w = { x0: cm(p[0]), z0: cm(p[2]), x1: cm(q[0]), z1: cm(q[2]), y0: cm(p[1]), y1: cm(q[1]), h: C.railH || 1, r: C.railR || 0.05, k: J.d.id, rail: 1, part: this.part(M, k0, { f: [kf, M.kf - kf] }) };
        if (C.firm) w.firm = 1;
        this.walls.push(w);
      }
    }
  }
  buildFloor(J) {
    const C = CRAFT[J.d.kind] || CRAFT.plank, R = this.R, o = J.o, [x, z, y] = J.at;
    J.P = [[x, z, y, o.r || min(o.w, o.d)]];
    J.y = { ...C.style(J, R), ...(o.style || {}) };
    J.ring = this.faceUp(J.ring);
    if (o.posts === false) J.hung = true;
    C.slab(this, J);
    if (o.rail) {
      const list = J.ring.map((a, i) => {
        const b = J.ring[(i + 1) % J.ring.length], l = hypot(b[0] - a[0], b[1] - a[1]) || 1;
        return [[a[0], y, a[1]], [b[0], y, b[1]], [-(b[1] - a[1]) / l, 0, (b[0] - a[0]) / l]];
      });
      this.rails(J, C, list, typeof o.rail === 'number' ? o.rail : C.keeps || 0.93, true);
    }
  }
  finish() {
    if (!this.list.length && !this.ladders.length && !this.swings.length && !this.meshes.size) return null;
    const f = v => Math.round(v * 1000) / 1000;
    for (const q of this.plates) (q.e = q.e.map((v, i) => (i % 4 < 2 ? v : f(v)))), (q.lo = f(q.lo)), (q.hi = f(q.hi)), (q.b = q.b.map(f));
    const meshes = [...this.meshes.values()].map(M => M.done());
    // what is not there yet keeps its corners at hand
    for (const p of this.parts) if (p.off) (p.ix = meshes[p.m].ix.slice(p.r[0], p.r[0] + p.r[1])), meshes[p.m].ix.fill(0, p.r[0], p.r[0] + p.r[1]);
    return { list: this.list, plates: this.plates, walls: this.walls, ladders: this.ladders, lifts: this.lifts, swings: this.swings, winds: this.winds || [], parts: this.parts, meshes };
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

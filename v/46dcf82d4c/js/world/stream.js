// ───────────────────────── decided ground in the running game: when to choose, build, show, keep and let go ─────────────────────────
// Realm (src/gen) knows what exists. This file watches the player, asks for ground, turns results into tiles, and answers questions
// about height and walls. The hand-made Shoal keeps its own answers (World.old) and is simply the first piece of its region.
const SQ = 33, // points along the side of a 16 m walking square
  sqKey = (tx, tz) => (tx + 2048) * 4096 + tz + 2048;

Object.assign(World, {
  old: { height: World.height, walk: World.walk },
  realm: null,
  region: null,
  live: new Map(), // node id -> what stands of it
  sq: new Map(), // walking squares
  jobs: new Map(),
  node: null,
  room: null,
  near: { load: 58, drop: 92 },
  nodes: [],

  // ───── questions
  height(x, z) {
    if (this.realm && !this.fixedAt(x, z)) {
      const tx = Math.floor(x / 16),
        tz = Math.floor(z / 16),
        s = this.sq.get(sqKey(tx, tz));
      if (s) {
        const u = (x - tx * 16) * 2,
          v = (z - tz * 16) * 2,
          i = min(Math.floor(u), 31),
          j = min(Math.floor(v), 31),
          a = u - i,
          b = v - j,
          o = j * SQ + i,
          h = s.h,
          y = (h[o] * (1 - a) + h[o + 1] * a) * (1 - b) + (h[o + SQ] * (1 - a) + h[o + SQ + 1] * a) * b;
        if (y === y) return y;
        for (const q of [o, o + 1, o + SQ, o + SQ + 1]) if (h[q] === h[q]) return h[q];
      }
      if (!this.realm.def.base) return SILT;
    }
    return this.h ? this.old.height.call(this, x, z) : SILT;
  },
  // signed distance to the edge of the walkable ground, negative inside
  walk(x, z) {
    let d = this.h && (!this.realm || this.realm.def.base) ? this.old.walk.call(this, x, z) : 99;
    if (this.realm) {
      const tx = Math.floor(x / 16),
        tz = Math.floor(z / 16),
        s = this.sq.get(sqKey(tx, tz));
      if (s) {
        const u = (x - tx * 16) * 2,
          v = (z - tz * 16) * 2,
          i = min(Math.floor(u), 31),
          j = min(Math.floor(v), 31),
          a = u - i,
          b = v - j,
          o = j * SQ + i,
          w = s.w;
        d = min(d, (w[o] * (1 - a) + w[o + 1] * a) * (1 - b) + (w[o + SQ] * (1 - a) + w[o + SQ + 1] * a) * b);
      }
    }
    return d;
  },
  // ground that belongs to the hand-made level
  fixedAt(x, z) {
    const b = this.realm.def.base;
    if (!b) return false;
    const n = this.realm.nodes[0];
    return lockAt(n, hullD(n.hull, x, z), x, z) >= 1;
  },

  // ───── coming and going
  // o: {seed, saved, node, room}. Resolves when the ground under the start stands
  async enter(id, o = {}) {
    this.leave();
    KIT.cache = {};
    this.region = id;
    // a finished level needs no generator (stop-gap until the base join lands)
    const own = Regions.get(id);
    if (own && own.ground && !own.base) {
      const at = { x: 0, z: 0, yaw: 0 };
      Bus.emit('ground', { node: null });
      return at;
    }
    const seed = o.seed === undefined ? (Math.random() * 4294967296) >>> 0 : o.seed;
    this.realm = o.room ? Realm.lone(id, seed, o.room) : new Realm(id, seed, o.saved);
    this.realm.baseField = this.h
      ? { h: this.h, w: this.hd[0], d: this.hd[1], x0: this.hd[2], z0: this.hd[3], sx: this.hd[4], sz: this.hd[5] }
      : null;
    this.nodes = this.realm.nodes;
    this.sizes();
    const at = this.start(o.node);
    this.at0 = [at.x, 0, at.z];
    if (o.room) {
      // one room by itself, all of it decided
      const n = this.nodes[0];
      this.nodes[1] || this.realm.decide(n, n.doors[0], 0, 0);
    }
    await this.settle(this.at0, true);
    Bus.emit('ground', { node: this.nodes[0] });
    return at;
  },
  leave() {
    for (const id of [...this.live.keys()]) this.unbuild(id, true);
    this.sq.clear();
    this.jobs.clear();
    this.realm = null;
    this.node = this.room = null;
    this.nodes = [];
    this.run = (this.run || 0) + 1;
  },
  // where the player stands on arriving
  start(id = 0) {
    const n = this.nodes[id] || this.nodes[0];
    if (n.kind === 'base') return { x: n.x, z: n.z, yaw: 0 };
    const a = n.way ? n.way.b[2] : n.yaw;
    return { x: n.x - sin(a) * n.r * 0.72, z: n.z - cos(a) * n.r * 0.72, yaw: a };
  },
  // the generator needs to know how big every mesh is
  sizes() {
    const z = {};
    for (const n in Assets.all) {
      const m = Assets.all[n];
      if (m && m.lo && m.hi) z[n] = { lo: m.lo, hi: m.hi };
    }
    MESH_BOX = z;
  },
  // builds what is near p now and waits for it (behind a fade)
  async settle(p, quiet) {
    this.pos = p;
    for (const n of this.wanted(p)) await this.build(n.id, quiet ? false : undefined);
    this.windows(p, true);
    await this.air(p, true);
  },
  wanted(p, d = this.near.load) {
    return this.nodes.filter(n => n.kind !== 'base' && this.away(n, p) < d).sort((a, b) => this.away(a, p) - this.away(b, p));
  },
  away(n, p) {
    return hullD(n.hull, p[0], p[2]);
  },

  // ───── building
  build(id, born) {
    if (this.jobs.has(id)) return this.jobs.get(id);
    if (this.live.has(id)) return Promise.resolve();
    const run = this.run,
      j = Gen.build(this.realm, id).then(r => {
        if (run !== this.run) return;
        return Work.add(this.raise(r, born, run), 0);
      });
    this.jobs.set(id, j);
    j.catch(e => console.error('ground', id, e.stack || e)).then(() => run === this.run && this.jobs.delete(id));
    return j;
  },
  // turns what the generator made into things the renderer can draw, a few at a time
  *raise(r, born, run) {
    const n = this.nodes[r.id],
      statics = [],
      bufs = [];
    if (r.terr && r.terr.n) {
      const mesh = new Mesh(r.terr),
        c = [(mesh.lo[0] + mesh.hi[0]) / 2, (mesh.lo[1] + mesh.hi[1]) / 2, (mesh.lo[2] + mesh.hi[2]) / 2];
      const T = this.realm.def.terrain || {};
      statics.push({ name: 'ground', kind: 'terr', mesh, vao: null, m: m4(), c, rad: vdist(mesh.lo, mesh.hi) / 2, rock: T.rock || 'stone', em: 1 });
      bufs.push(mesh);
      yield;
    }
    for (const g of r.inst) {
      const mesh = Assets.all[g.name];
      if (!mesh || !mesh.instanced) continue;
      const I = mesh.instanced(g.data),
        hint = this.hint[g.name] || [];
      bufs.push(I);
      statics.push({
        name: g.name,
        kind: g.kind,
        mesh,
        vao: I.vao,
        vao2: I.vao2,
        n: I.n,
        c: g.c,
        rad: g.rad,
        lod: g.lod || hint[0] || 22,
        far: g.far || hint[1],
        two: g.two,
        shadow: g.shadow,
        noRefl: g.noRefl,
        em: g.em,
        role: g.role,
      });
      yield;
    }
    if (run !== this.run) {
      for (const b of bufs) b.free && b.free();
      return;
    }
    const first = !n.seen;
    n.first = first;
    n.seen = 1;
    const L = { n, r, statics, key: 'n' + r.id };
    this.live.set(r.id, L);
    this.plant(L);
    const p = this.pos || [n.x, 0, n.z];
    R.addTile({
      key: L.key,
      statics,
      born: born === undefined ? (first ? 'new' : 'back') : born,
      from: [p[0], p[2]],
      done: () => bufs.forEach(b => b.free && b.free()),
    });
    this.windows(this.pos || [n.x, 0, n.z]);
    n.world = (x, z) => {
      const a = [n.x + x * cos(n.yaw) + z * sin(n.yaw), 0, n.z - x * sin(n.yaw) + z * cos(n.yaw)];
      a[1] = this.height(a[0], a[2]);
      return a;
    };
    n.local = (x, z) => {
      const dx = x - n.x,
        dz = z - n.z;
      return [dx * cos(n.yaw) - dz * sin(n.yaw), dx * sin(n.yaw) + dz * cos(n.yaw)];
    };
    Object.assign(n, r.node);
    n.outline = r.outline;
    n.flags = n.flags || {};
    if (first) {
      Bus.emit('lit', { node: n });
      this.hook(n, 'onLit');
    }
    Bus.emit('ground', { node: n });
  },
  // walking squares, solids, flames
  plant(L) {
    for (const g of L.r.grids) {
      const k = sqKey(g.tx, g.tz);
      let s = this.sq.get(k);
      if (!s) this.sq.set(k, (s = { from: new Map(), h: null, w: null, tx: g.tx, tz: g.tz }));
      s.from.set(L.n.id, g);
      this.mix(s);
    }
    L.flames = L.r.flames;
    this.flames = this.flames.concat(L.flames);
    FX.flames = FX.flames.concat(L.flames);
    this.solidsAt = null;
  },
  // older pieces fixed their points first; younger ones only fill what was left
  mix(s) {
    const N = SQ * SQ,
      h = new Float32Array(N).fill(NaN),
      w = new Float32Array(N).fill(99);
    for (const [, g] of [...s.from].sort((a, b) => a[0] - b[0]))
      for (let i = 0; i < N; i++) {
        if (h[i] !== h[i]) h[i] = g.h[i];
        if (g.w[i] < w[i]) w[i] = g.w[i];
      }
    for (const g of s.from.values()) if (g.p) for (let i = 0; i < N; i++) if (h[i] !== h[i]) h[i] = g.p[i];
    s.h = h;
    s.w = w;
  },
  unbuild(id, now) {
    const L = this.live.get(id);
    if (!L) return;
    this.live.delete(id);
    now ? R.cutTile(L.key) : R.dropTile(L.key);
    for (const g of L.r.grids) {
      const k = sqKey(g.tx, g.tz),
        s = this.sq.get(k);
      if (!s) continue;
      s.from.delete(id);
      if (s.from.size) this.mix(s);
      else this.sq.delete(k);
    }
    const gone = new Set(L.flames);
    this.flames = this.flames.filter(f => !gone.has(f));
    FX.flames = FX.flames.filter(f => !gone.has(f));
    this.solidsAt = null;
    Bus.emit('unground', { node: L.n });
  },
  hook(n, name, a) {
    const d = n.tpl && Rooms.defs[n.tpl];
    if (d && d[name])
      try {
        d[name](n, a);
      } catch (e) {
        console.error(n.tpl + '.' + name, e.stack || e);
      }
  },

  // ───── windows on the ground for the renderer
  windows(p, now) {
    if (!this.realm) return;
    const S = 128,
      N = S * 2,
      x0 = Math.round(p[0] / 8) * 8 - S / 2,
      z0 = Math.round(p[2] / 8) * 8 - S / 2,
      d = new Float32Array(N * N).fill(DEEP);
    for (const s of this.sq.values()) {
      const ox = (s.tx * 16 - x0) * 2,
        oz = (s.tz * 16 - z0) * 2;
      if (ox <= -32 || oz <= -32 || ox >= N || oz >= N) continue;
      for (let j = 0; j < 32; j++) {
        const zz = oz + j;
        if (zz < 0 || zz >= N) continue;
        for (let i = 0; i < 32; i++) {
          const xx = ox + i;
          if (xx < 0 || xx >= N) continue;
          const v = s.h[j * SQ + i];
          if (v === v) d[zz * N + xx] = v;
        }
      }
    }
    if (this.realm.def.base && this.h)
      for (let j = 0; j < N; j++)
        for (let i = 0; i < N; i++) {
          const x = x0 + i / 2,
            z = z0 + j / 2;
          if (d[j * N + i] === Math.fround(DEEP) && this.fixedAt(x, z)) d[j * N + i] = this.old.height.call(this, x, z);
        }
    // a point of the grid is the middle of its texel
    R.setGround({ data: d, w: N, h: N, x0: x0 - 0.25, z0: z0 - 0.25, sx: S, sz: S, now });
    R.water = [p[0] - 130, p[2] - 130, p[0] + 130, p[2] + 130];
    this.winAt = [x0 + S / 2, z0 + S / 2];
    this.air(p, now);
  },
  // the box of air that knows how much sea light gets in; made in the background, newest wish wins
  air(p, now) {
    const run = (this.airRun = (this.airRun || 0) + 1),
      posts = [];
    for (const L of this.live.values()) posts.push(...L.r.posts);
    const base = this.realm.def.base && this.h;
    if (base && this.baked) for (const s of this.baked) posts.push([s[0], s[1], s[2], this.old.height.call(this, s[0], s[1]) + 4]);
    const g = base ? (x, z) => (this.fixedAt(x, z) ? this.old.height.call(this, x, z) : NaN) : null;
    return Work.add(skyVolume(p[0], p[2], [...this.sq.values()], posts, g), now ? 0 : 1).then(v => {
      if (run === this.airRun && this.realm) R.setSky({ ...v, now });
    });
  },

  // ───── every frame
  update(dt, p) {
    if (!this.realm) return;
    this.pos = p;
    if (!this.solidsAt || hypot(p[0] - this.solidsAt[0], p[2] - this.solidsAt[1]) > 8) this.gather(p);
    if (this.winAt && max(abs(p[0] - this.winAt[0]), abs(p[2] - this.winAt[1])) > 14) this.windows(p);
    this.clock = (this.clock || 0) - dt;
    if (this.clock > 0) return;
    this.clock = 0.15;
    // which piece is he in
    let best = null,
      bd = 0.6;
    for (const n of this.nodes) {
      const d = this.away(n, p) - (n.r && hypot(n.x - p[0], n.z - p[2]) < n.r ? 3 : 0);
      if (d < bd) {
        bd = d;
        best = n;
      }
    }
    if (best && best !== this.node) {
      const old = this.node;
      this.node = best;
      if (old) this.hook(old, 'onLeave');
      this.room = best;
      best.been = 1;
      Bus.emit('room', { node: best });
      this.hook(best, 'onEnter');
    }
    this.choose(p);
    for (const n of this.wanted(p)) if (!this.live.has(n.id) && !this.jobs.has(n.id)) this.build(n.id);
    for (const [id, L] of this.live) if (this.away(L.n, p) > this.near.drop) this.unbuild(id);
  },
  // light decides: an open way becomes the moment the lantern comes near enough
  choose(p) {
    for (const [, L] of this.live)
      for (const o of L.n.doors) {
        if (o.to >= 0) continue;
        const d = hypot(p[0] - o.ex, p[2] - o.ez),
          e = hypot(p[0] - o.x, p[2] - o.z);
        if (o.main ? d < 21 : e < 8.5) this.realm.decide(L.n, o, 0, this.hurt());
      }
  },
  hurt() {
    const p = typeof G !== 'undefined' && G.player;
    return p ? (p.hp < p.maxHp * 0.3 ? 2 : p.hp < p.maxHp * 0.6 || !p.flask ? 1 : 0) : 0;
  },
  // solids near the player, in one list for collisions and the camera
  gather(p) {
    const l = [];
    if (this.realm.def.base && this.baked) for (const s of this.baked) if (hypot(s[0] - p[0], s[1] - p[2]) < 48) l.push(s);
    for (const L of this.live.values())
      if (this.away(L.n, p) < 48) for (const s of L.r.solids) if (abs(s[0] - p[0]) < 48 && abs(s[1] - p[2]) < 48) l.push(s);
    this.solids = l;
    this.solidsAt = [p[0], p[2]];
  },
  // for trying things out: one room by itself
  async jump(room, seed = 1) {
    const d = Rooms.get(room);
    const at = await this.enter(d.region === '*' ? this.region || 'shoal' : d.region, { room, seed });
    return at;
  },
});

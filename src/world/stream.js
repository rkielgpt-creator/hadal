// ───────────────────────── decided ground in the running game: when to choose, build, show, keep and let go ─────────────────────────
// Realm (src/gen) knows what exists. This file watches the player, asks for ground, turns results into tiles, and answers questions
// about height and walls. The hand-made Shoal keeps its own answers (World.old) and is simply the first piece of its region.
const SQ = 33, // points along the side of a 16 m walking square
  sqKey = (tx, tz) => (tx + 2048) * 4096 + tz + 2048;

Object.assign(World, {
  old: { height: World.height, walk: World.walk },
  realm: null,
  live: new Map(), // node id -> what stands of it
  sq: new Map(), // walking squares
  jobs: new Map(),
  uploads: new Set(), // partially uploaded tiles, not yet owned by the renderer
  node: null,
  room: null,
  near: { load: 58, drop: 92 },
  nodes: [],

  // ───── questions about the land alone. levels.js puts the floors above it into the answers
  land(x, z) {
    if (this.realm) {
      const tx = floor(x / 16),
        tz = floor(z / 16),
        s = this.sq.size && this.sq.get(sqKey(tx, tz));
      // With no streamed square the baked answer wins even outside
      // the fixed coast. Only test the seam if both fields exist.
      if (s && !(this.baseNode && this.fixedAt(x, z))) {
        const u = (x - tx * 16) * 2,
          v = (z - tz * 16) * 2,
          i = min(floor(u), 31),
          j = min(floor(v), 31),
          a = u - i,
          b = v - j,
          o = j * SQ + i,
          h = s.h,
          y = (h[o] * (1 - a) + h[o + 1] * a) * (1 - b) + (h[o + SQ] * (1 - a) + h[o + SQ + 1] * a) * b;
        if (y === y) return y;
        for (const q of [o, o + 1, o + SQ, o + SQ + 1]) if (h[q] === h[q]) return h[q];
      }
      if (!this.baseNode) return this.realm.v === 2 && this.realm.deep(x, z) ? DEEP : SILT;
    }
    return this.h ? this.old.height.call(this, x, z) : SILT;
  },
  // signed distance to the edge of the walkable land, negative inside
  shore(x, z) {
    let d = Infinity;
    if (this.realm && this.sq.size) {
      const tx = floor(x / 16),
        tz = floor(z / 16),
        s = this.sq.get(sqKey(tx, tz));
      if (s) {
        const u = (x - tx * 16) * 2,
          v = (z - tz * 16) * 2,
          i = min(floor(u), 31),
          j = min(floor(v), 31),
          a = u - i,
          b = v - j,
          o = j * SQ + i,
          w = s.w;
        d = (w[o] * (1 - a) + w[o + 1] * a) * (1 - b) + (w[o + SQ] * (1 - a) + w[o + SQ + 1] * a) * b;
      }
    }
    if (!this.h || (this.realm && !this.baseNode)) return min(d, 99);
    // The baked outline and the short lane out of its last gate lie
    // inside the base hull. Beyond its box, use the streamed distance
    // alone if even the nearest edge of the box is farther away.
    const base = this.nodes[0];
    if (d < Infinity && base?.kind === 'base') {
      const b = base.box;
      if (max(b[0] - x, b[1] - z, x - b[2], z - b[3]) > max(d, 0)) return d;
    }
    d = min(d, this.old.walk.call(this, x, z));
    if (this.baseNode && !this.baseNode.def.shut()) {
      const o = this.baseNode.doors[0];
      d = min(d, segD(x, z, o.x - o.ux * 3, o.z - o.uz * 3, o.ex, o.ez) - o.w);
    }
    return d;
  },
  // ground that belongs to the hand-made level
  fixedAt(x, z) {
    const n = this.baseNode;
    return !!n && lockAt(n, hullD(n.hull, x, z), x, z) >= 1;
  },
  // the hand-made level as the first piece of its region: what it holds, and where the road leaves it
  baseOf(r) {
    if (!r || !r.base || !r.chain) return null;
    const o = Realm.prototype.door({ ...r.base.door });
    return { hull: flatten(r.base.hull.slice()), doors: [o], def: { shut: () => false, ...r.base } };
  },
  // baked scenery that would stand on decided ground stays away
  unwanted(name, x, z) {
    const n = this.region && (this.baseNode = this.baseNode || this.baseOf(Regions.defs[this.region]));
    if (!n || n.def.keep.test(name)) return false;
    const o = n.doors[0];
    if (name === 'spire') return segD(x, z, o.ex, o.ez, o.ex + o.ux * 80, o.ez + o.uz * 80) < 26;
    return lockAt(n, hullD(n.hull, x, z), x, z) < 0.6 || segD(x, z, o.x - o.ux * 2, o.z - o.uz * 2, o.ex, o.ez) < o.w + 1.2;
  },
  // the spires painted round the hand-made level are its horizon. Open country has one of its own, and one can walk to where they stand
  unpaint() {
    const o = this.baseNode && this.baseNode.doors[0], open = o && this.realm.v === 2;
    if (this.painted) this.statics = R.statics = open ? this.painted.filter(s => s.name !== 'spire' || (s.c[0] - o.ex) * o.ux + (s.c[2] - o.ez) * o.uz < -20) : this.painted;
  },
  // cuts the baked ground where decided ground begins
  trim(r, k) {
    const n = this.baseNode,
      s = this.statics.find(s => s.name === 'terrain');
    if (!n || !s) return;
    const d = decodeMesh(k.bin, k.meta.terrain),
      u16 = new Uint16Array(d.ab),
      h = d.st >> 1,
      on = new Uint8Array(d.n),
      q = d.ext / 65535;
    for (let i = 0; i < d.n; i++) on[i] = this.fixedAt(d.lo[0] + u16[i * h] * q, d.lo[2] + u16[i * h + 2] * q) ? 1 : 0;
    let c = 0;
    for (let i = 0; i < d.k; i += 3)
      if (on[d.ix[i]] && on[d.ix[i + 1]] && on[d.ix[i + 2]]) {
        d.ix[c] = d.ix[i];
        d.ix[c + 1] = d.ix[i + 1];
        d.ix[c + 2] = d.ix[i + 2];
        c += 3;
      }
    d.ix = d.ix.slice(0, c);
    d.k = c;
    const cut = runAll(patchwork(d));
    s.mesh = new Mesh(cut);
    Lying.keep(s.mesh, cut, 'terrain', true);
    s.free = () => s.mesh.free();
  },

  // ───── coming and going. Keel's World.enter puts up hand-made ground if there is any, then calls grow; World.leave calls shrink
  realms: {}, // region id -> its Realm, for as long as this descent lasts
  // o: {node, beacon, seed, room}. Resolves when the ground under the arrival stands
  async grow(r, o = {}) {
    const id = r.id, run = this.run;
    KIT.cache = {};
    Undergrowth.enter(id);
    this.sizes();
    this.realm = o.room
      ? Realm.lone(id, o.seed || 1, o.room)
      : this.realms[id] || (this.realms[id] = Realm.open(id, o.seed === undefined ? this.dice() : o.seed));
    this.realm.sites = null;
    this.realm.baseField =
      this.h && r.ground ? { h: this.h, w: this.hd[0], d: this.hd[1], x0: this.hd[2], z0: this.hd[3], sx: this.hd[4], sz: this.hd[5] } : null;
    this.nodes = this.realm.nodes;
    this.unpaint();
    this.baked = r.ground ? this.solids : null;
    this.solidsAt = null;
    this.node = this.room = null;
    const at = this.start(o.node);
    this.winAt = null;
    if (this.baseNode && this.h && !this.coast) {
      // Sample the fixed shore just once behind the loading screen.
      await Work.add(this.sampleCoast(run), 0);
      if (run !== this.run) return;
    }
    if (this.baseNode && this.h && !Undergrowth.sites.has('home')) Work.add(Undergrowth.home(this, run), 1);
    await this.settle(at.p, false);
    if (run === this.run) this.open = true;
  },
  shrink() {
    this.open = false;
    this.settling = this.winDirty = false;
    this.closeFork();
    if (this.realm) Gen.forget(this.realm);
    this.airRun = (this.airRun || 0) + 1;
    this.run = (this.run || 0) + 1;
    this.clearHaze();
    this.sq.clear(); // none of the mixed squares will survive, so don't recompute them
    for (const release of this.uploads) release();
    for (const id of [...this.live.keys()]) this.unbuild(id, true);
    for (const id of [...this.going.keys()]) this.gone(id);
    this.dropFar();
    R.resetGround();
    this.jobs.clear();
    this.realm = null;
    this.pos = this.baked = this.winAt = this.airBusy = null;
    this.airY0 = undefined;
    if (!this.keepBase) this.baseNode = this.coast = this.h = this.hd = null;
    this.node = this.room = null;
    this.nodes = [];
  },
  dice: () => (Math.random() * 4294967296) >>> 0,
  // the same region again with another history (a new descent, or one read back in) without putting up its hand-made part twice
  async regrow(o) {
    const r = Regions.defs[this.region];
    if (!r || !r.chain || (r.ground && !r.base)) return;
    const baked = this.baked, streamed = this.winAt;
    this.keepBase = true;
    this.shrink();
    this.keepBase = false;
    if (baked) this.solids = baked;
    const run = this.run;
    await this.grow(r, o);
    if (run !== this.run) return;
    // A new descent can start back at the baked Shoal while the water and
    // light textures still cover a distant room from the previous descent.
    if (streamed && this.baseNode && !this.winAt) await this.windows(this.start(o?.node).p, true);
  },
  // where the player stands on arriving
  start(id = 0) {
    const n = this.nodes[id] || this.nodes[0];
    if (!n || n.kind === 'base') return { p: [0, 0, 0], yaw: 0 };
    const a = n.way ? n.way.b[2] : n.yaw;
    return { p: [n.x - sin(a) * n.r * 0.72, n.y, n.z - cos(a) * n.r * 0.72], yaw: a };
  },
  // does ground stand at this place? (a beacon, a saved position, [x, y, z])
  ready(at) {
    if (!this.realm || !at) return true;
    const p = at.p || at;
    // A distant beacon can already be standing while water and lighting
    // still cover the departure point. Refresh them behind the fade.
    if (this.winAt && max(abs(p[0] - this.winAt[0]), abs(p[2] - this.winAt[1])) > 32) return false;
    // On a seam both owners must be present, even if the closest is the
    // baked shore. A room outline may also extend beyond its coarse hull.
    return this.nodes.every(n => n.kind === 'base' || this.live.has(n.id) || this.away(n, p) > 4);
  },
  // the decided piece at a point, or null
  at(x, z) {
    let best = null,
      bd = 0.8;
    for (const n of this.nodes) {
      // Even the 3 m room preference cannot win outside this margin.
      const b = n.box;
      if (x < b[0] - 4 || z < b[1] - 4 || x > b[2] + 4 || z > b[3] + 4) continue;
      const d = hullD(n.hull, x, z) - (n.r && hypot(n.x - x, n.z - z) < n.r ? 3 : 0);
      if (d < bd) {
        bd = d;
        best = n;
      }
    }
    return best;
  },
  // the generator needs to know how big every mesh is
  sizes() {
    const z = {};
    for (const n in Assets.all) {
      const m = Assets.all[n];
      if (m && m.lo && m.hi) z[n] = { lo: m.lo, hi: m.hi, w: round((m.k2 || m.k || 0) / 3) }; // w: triangles of its coarse version
    }
    MESH_BOX = { ...z, ...Climes.SIZES }; // those of the climes are known before they are loaded, and are the same for everybody
  },
  // builds what is near p now and waits for it (behind a fade). born: as for R.addTile; false is simply there
  async settle(p, born) {
    if (!this.realm) return;
    this.pos = p;
    const run = this.run, n = this.at(p[0], p[2]);
    // The landing and its neighbours share one water and sky update.
    this.settling = true;
    try {
      if (n && n.kind !== 'base') await this.build(n.id, born);
      if (run !== this.run) return;
      // whoever arrives on a height sees far at once, so more of it has to stand
      const far = this.realm.v === 2 ? 26 + 40 * this.aloft(p) : 26;
      if (this.realm.v === 2) this.towers(p);
      await Promise.all(this.wanted(p, far).map(m => this.build(m.id, born)));
      if (run !== this.run) return;
      this.gather(p);
      if (!this.live.size && this.h && !this.winAt) return; // the hand-made level brings its own windows
      R.revealFloor(p);
      await this.windows(p, true);
    } finally {
      if (run === this.run) this.settling = false;
    }
  },
  wanted(p, d = this.near.load, missing = false) {
    const close = [];
    for (const n of this.nodes) {
      if (n.kind === 'base' || (missing && (this.live.has(n.id) || this.jobs.has(n.id)))) continue;
      const b = n.box;
      if (p[0] < b[0] - d || p[2] < b[1] - d || p[0] > b[2] + d || p[2] > b[3] + d) continue;
      const distance = this.away(n, p);
      if (distance < d) close.push({ n, distance });
    }
    return close.sort((a, b) => a.distance - b.distance).map(q => q.n);
  },
  away(n, p) {
    return hullD(n.hull, p[0], p[2]);
  },

  // ───── building
  build(id, born) {
    if (this.jobs.has(id)) return this.jobs.get(id);
    if (this.live.has(id)) return Promise.resolve();
    this.gone(id);
    const run = this.run,
      j = Promise.all([Gen.build(this.realm, id, () => run === this.run), Clime.ready(this.nodes[id])]).then(([r]) => {
        if (run !== this.run) return;
        return Work.add(this.raise(r, born, run), 0);
      });
    this.jobs.set(id, j);
    j.catch(e => console.error('ground', id, e.stack || e)).then(() => run === this.run && this.jobs.delete(id));
    return j;
  },
  // turns what the generator made into things the renderer can draw, a few at a time
  *upload(r, statics, bufs, run) {
    if (r.terr && r.terr.n) {
      const mesh = new Mesh(r.terr),
        c = [(mesh.lo[0] + mesh.hi[0]) / 2, (mesh.lo[1] + mesh.hi[1]) / 2, (mesh.lo[2] + mesh.hi[2]) / 2];
      Lying.keep(mesh, r.terr, 'ground', true); // (what comes to rest on it must know how high it lies: core/spill.js)
      const T = Climes.over(this.realm.id, Climes.under(this.realm, this.nodes[r.id])).terrain || {};
      statics.push({ name: 'ground', kind: 'terr', mesh, vao: null, m: m4(), c, rad: vdist(mesh.lo, mesh.hi) / 2, rock: T.rock || 'stone', coat: T.coat, em: 1 });
      bufs.push(mesh);
      yield;
    }
    if (r.decks) {
      r.decks.skins = [];
      for (const d of r.decks.meshes) {
        const mesh = new Mesh(d);
        Lying.keep(mesh, d, 'works');
        r.decks.skins.push(mesh);
        bufs.push(mesh);
        if (d.k) statics.push({ name: 'works', kind: 'plain', mesh, vao: mesh.vao, vao2: mesh.vao2, m: m4(), c: vlerp(d.lo, d.hi, 0.5), rad: vdist(d.lo, d.hi) / 2, lod: 15, shadow: true, em: 1 });
        yield;
      }
      for (const l of r.decks.lifts) bufs.push((l.skin = new Mesh(l.mesh))), (l.mesh = null);
    }
    for (const g of r.inst) {
      if (run !== this.run) return;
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
  },
  *raise(r, born, run) {
    if (run !== this.run) return;
    const n = this.nodes[r.id], first = !n.seen, statics = [], bufs = [], key = 'n' + r.id;
    const release = () => {
      this.uploads.delete(release);
      for (const b of bufs) b.free();
      bufs.length = 0;
    };
    this.uploads.add(release);
    try {
      yield* this.upload(r, statics, bufs, run);
      if (run !== this.run) return;
      // Behind the loading page all of it at once. In play each of these is a piece of its own, and nothing of it is met before it is whole: it lies far off
      const p = this.pos || [n.x, 0, n.z];
      R.addTile({
        key, statics, floor: true,
        born: born === undefined ? (first ? 'new' : 'back') : born,
        from: [p[0], p[2]],
        done: () => (Undergrowth.drop(key), release()),
      });
      this.uploads.delete(release); // R.cutTile owns it now
      R.revealFloor(p);
      yield;
      if (run !== this.run) return;
      if (R.tiles.has(key)) Undergrowth.add(key, r.growth, R.tiles.get(key));
    } finally {
      if (this.uploads.has(release)) release();
    }
    // The GPU owns the mesh and instance buffers. Keep only gameplay data.
    const { grids, solids, posts, flames, smoke, steady, decks } = r;
    const L = { n, r: { grids, solids, posts, flames, smoke, steady, decks }, statics, key };
    if (decks) decks.meshes = null;
    n.first = first;
    n.seen = 1;
    this.live.set(r.id, L);
    for (const _ of this.planting(L)) {
      yield;
      if (run !== this.run) return;
    }
    this.winDirty = true;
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
    yield;
    if (run !== this.run) return;
    if (first) {
      Bus.emit('lit', { node: n });
      this.hook(n, 'onLit');
      yield;
      if (run !== this.run) return;
    }
    yield* Life.settling(n);
    if (run !== this.run) return;
    Bus.emit('ground', { node: n });
  },
  // walking squares, solids, flames
  *planting(L) {
    for (const g of L.r.grids) {
      const k = sqKey(g.tx, g.tz);
      let s = this.sq.get(k);
      if (!s) this.sq.set(k, (s = { from: new Map(), h: null, w: null, tx: g.tx, tz: g.tz }));
      s.from.set(L.n.id, g);
      this.mix(s);
      yield;
    }
    this.raiseDecks(L);
    yield;
    L.flames = L.r.flames;
    this.flames = this.flames.concat(L.flames);
    if (this.open) FX.flames = FX.flames.concat(L.flames); // before that the director hands them all over at once
    this.smoulder();
    this.solidsAt = null;
  },
  smoulder() {
    FX.smoke = [...this.live.values()].flatMap(L => L.r.smoke || []);
    FX.steady = [...this.live.values()].flatMap(L => L.r.steady || []);
  },
  // older pieces fixed their points first; younger ones only fill what was left
  mix(s) {
    s.k = 0;
    for (const g of s.from.values()) if (g.k) s.k = 1;
    if (s.from.size === 1) {
      // A lone owner needs no merged copy. Keep provisional cells separate
      // from its immutable source, so a later neighbour can claim them.
      const g = s.from.values().next().value;
      s.w = g.w;
      s.h = g.p ? g.h.slice() : g.h;
      if (g.p) for (let i = 0; i < s.h.length; i++) if (s.h[i] !== s.h[i]) s.h[i] = g.p[i];
      return;
    }
    const N = SQ * SQ,
      h = new Float32Array(N).fill(NaN),
      w = new Float32Array(N).fill(99);
    const order = [...s.from].sort((a, b) => a[0] - b[0]);
    for (const [, g] of order)
      for (let i = 0; i < N; i++) {
        if (h[i] !== h[i]) h[i] = g.h[i];
        if (g.w[i] < w[i]) w[i] = g.w[i];
      }
    for (const [, g] of order.reverse()) if (g.p) for (let i = 0; i < N; i++) if (h[i] !== h[i]) h[i] = g.p[i];
    s.h = h;
    s.w = w;
  },
  // taken down again: in play one thing a picture, for it lies far behind him; behind a loading page, or when it is wanted again meanwhile, all at once
  unbuild(id, now) {
    const L = this.live.get(id);
    if (!L) return;
    this.live.delete(id);
    const g = this.razing(id, L, now);
    if (now || Work.ms > 16) {
      for (const _ of g);
      return;
    }
    this.going.set(id, g);
    Work.add(function* () {
      yield* g;
      if (World.going.get(id) === g) World.going.delete(id);
    }, 1);
  },
  going: new Map(), // what is being taken down
  gone(id) {
    const g = this.going.get(id);
    if (!g) return;
    this.going.delete(id);
    for (const _ of g);
  },
  *razing(id, L, now) {
    yield* Life.clearing(L.n);
    now ? R.cutTile(L.key) : R.dropTile(L.key);
    yield;
    for (const g of L.r.grids) {
      const k = sqKey(g.tx, g.tz),
        s = this.sq.get(k);
      if (!s) continue;
      s.from.delete(id);
      if (s.from.size) this.mix(s);
      else this.sq.delete(k);
    }
    yield;
    this.cutDecks(L);
    yield;
    const gone = new Set(L.flames);
    this.flames = this.flames.filter(f => !gone.has(f));
    FX.flames = FX.flames.filter(f => !gone.has(f));
    this.smoulder();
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
  *sampleCoast(run) {
    // Every moving water window snaps to the same half-metre grid. A
    // compact rectangle is enough, as lockAt cannot reach beyond this rim.
    const b = this.nodes[0].box, m = LOCK + SOFT,
      x0 = floor(b[0] - m), z0 = floor(b[1] - m),
      w = (Math.ceil(b[2] + m) - x0) * 2, h = (Math.ceil(b[3] + m) - z0) * 2,
      data = new Float32Array(w * h).fill(DEEP);
    for (let j = 0; j < h; j++) {
      if (run !== this.run) return;
      for (let i = 0; i < w; i++) {
        const x = x0 + i / 2, z = z0 + j / 2;
        if (this.fixedAt(x, z)) data[j * w + i] = this.old.height.call(this, x, z);
      }
      if (j % 8 === 7) yield;
    }
    if (run === this.run) this.coast = { x0, z0, w, h, data };
  },
  windows(p, now) {
    if (!this.realm) return;
    const S = 128,
      N = S * 2,
      x0 = Math.round(p[0] / 8) * 8 - S / 2,
      z0 = Math.round(p[2] / 8) * 8 - S / 2,
      d = (this.depth || (this.depth = new Float32Array(N * N))).fill(DEEP),
      deep = Math.fround(DEEP), a = this.coast;
    this.winDirty = false;
    if (a) {
      const x = (x0 - a.x0) * 2, z = (z0 - a.z0) * 2,
        left = max(0, x), right = min(a.w, x + N);
      if (right > left) for (let j = max(0, z); j < min(a.h, z + N); j++)
        d.set(a.data.subarray(j * a.w + left, j * a.w + right), (j - z) * N + left - x);
    }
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
          if (v === v && v !== deep) d[zz * N + xx] = v;
        }
      }
    }
    // a point of the grid is the middle of its texel
    R.setGround({ data: d, w: N, h: N, x0: x0 - 0.25, z0: z0 - 0.25, sx: S, sz: S, now });
    R.water = [p[0] - 130, p[2] - 130, p[0] + 130, p[2] + 130];
    this.winAt = [x0 + S / 2, z0 + S / 2];
    return this.air(now);
  },
  // the box of air that knows how much sea light gets in; made in the background, newest wish wins
  async air(now) {
    const run = this.airRun = (this.airRun || 0) + 1,
      current = () => run === this.airRun,
      cx = this.winAt[0], cz = this.winAt[1];
    // One worker request in flight. Coalesce any intermediate positions.
    if (this.airBusy) await this.airBusy;
    if (!current()) return;
    const posts = [], near = s => abs(s[0] - cx) <= 64 + s[2] && abs(s[1] - cz) <= 64 + s[2];
    for (const L of this.live.values()) for (const s of L.r.posts) if (near(s)) posts.push(s);
    if (this.baseNode && this.h && this.baked)
      for (const s of this.baked) if (near(s) && !s.thing) posts.push([s[0], s[1], s[2], this.old.height.call(this, s[0], s[1]) + 4]);
    const y0 = (this.airY0 = max(AIRBOX.y0, round(((this.pos ? this.pos[1] : 0) - 10) / 2) * 2 + AIRBOX.y0)), task = this.airBusy = Gen.air(cx, cz, this.depth, posts, now ? 0 : 1, current, y0, this.covers(cx, cz));
    try {
      const v = await task;
      if (current()) R.setSky({ ...v, now });
    } finally {
      if (this.airBusy === task) this.airBusy = null;
    }
  },

  // floors in the air within the box, as skyCover wants them
  covers(cx, cz) {
    const l = [];
    for (const L of this.live.values())
      if (L.r.decks)
        for (const q of L.r.decks.plates) {
          const b = q.b;
          if (b[0] > cx + 54 || b[2] < cx - 54 || b[1] > cz + 54 || b[3] < cz - 54 || q.gone) continue;
          l.push(q.e.length / 4, q.g[0] - q.t, q.g[1], q.g[2], b[0], b[1], b[2], b[3]);
          for (let i = 0; i < q.e.length; i += 4) l.push(q.e[i], q.e[i + 1], q.e[i + 2]);
        }
    return l.length ? new Float32Array(l) : null;
  },

  // ───── every frame
  update(dt, p) {
    if (!this.realm) return;
    this.pos = p;
    if (!this.solidsAt || hypot(p[0] - this.solidsAt[0], p[2] - this.solidsAt[1]) > 8) this.gather(p);
    R.revealFloor(p);
    if (!this.settling && (this.winDirty || (this.winAt && max(abs(p[0] - this.winAt[0]), abs(p[2] - this.winAt[1])) > 14))) this.windows(p);
    else if (this.winAt && this.airY0 !== undefined && !this.settling && !this.airBusy && abs(max(AIRBOX.y0, p[1] - 11) - this.airY0) > 7) this.air();
    this.clock = (this.clock || 0) - dt;
    if (this.clock > 0) return;
    this.clock = 0.15;
    // which piece is he in
    const best = this.at(p[0], p[2]);
    if (best && best !== this.node) {
      const old = this.node;
      this.node = this.room = best;
      if (old) this.hook(old, 'onLeave');
      const first = !best.been;
      best.been = 1;
      Bus.emit('room', { node: best, from: old, first });
      this.hook(best, 'onEnter');
    }
    if (this.realm.v === 2) (this.near.load = 58 + 20 * this.aloft(p)), (this.near.drop = this.near.load + 34);
    this.arrive(p);
    this.choose(p);
    this.haze(p);
    for (const n of this.wanted(p, this.near.load, true)) this.build(n.id);
    for (const [id, L] of this.live) if (this.away(L.n, p) > this.near.drop && !this.jobs.has(id)) this.unbuild(id);
  },
  // ways that stay shut for now: out of the hand-made level until its keeper has fallen, and out of a lair likewise
  shut(n) {
    if (n.kind === 'base') return !!Regions.defs.shoal.base?.shut?.();
    return n.kind === 'lair' && !(n.flags && n.flags.fallen);
  },
  // light decides: an open way becomes the moment the lantern comes near enough
  // how high above the low country somebody is, 0 to 1: up there the air is thin (game/light.js), and more of the country is there
  aloft: p => smooth(3.5, 12.5, p[1]),
  choose(p) {
    if (this.realm.v === 2) {
      // open country: the next piece of it is decided when he comes within sight of its border
      // …and from a height he sees farther
      // …and if the plan for it is not ready when he is near, it goes before all other work; only at the border itself does a picture wait for it (it takes 30 ms)
      let c = this.realm.dawn(p[0], p[2], 22);
      if (c >= 0 && this.realm.dawn(p[0], p[2], 8) >= 0) return void this.realm.light(c, this.hurt()); // there is no time left
      if (this.planning) {
        const i = c < 0 ? -1 : Work.q.findIndex(j => j.g === this.plan_);
        if (i >= 0 && Work.q[i].order) {
          const j = Work.q.splice(i, 1)[0];
          j.order = 0;
          Work.put(j);
        }
        return;
      }
      c = this.realm.dawn(p[0], p[2], 54);
      if (c < 0 && this.aloft(p) > 0) c = this.realm.dawn(p[0], p[2], 54 + 130 * this.aloft(p));
      if (c < 0) c = Clime.beckon(p); // …and the great sights from farther still
      if (c < 0) return;
      // a plan takes ten milliseconds and more: a little of it at a time, so that no picture has to wait
      const mine = (this.planning = Work.add((this.plan_ = this.realm.lighten(c, this.hurt())), 1).then(() => 0, e => console.warn('the country ahead: ' + ((e && e.message) || e))).then(() => this.planning === mine && (this.planning = null)));
      return;
    }
    let visible = false;
    const up = [...this.live.values()].map(L => L.n);
    if (this.nodes[0] && this.nodes[0].kind === 'base') up.push(this.nodes[0]);
    for (const n of up) {
      if (this.shut(n)) continue;
      for (const o of n.doors) {
        if (o.to >= 0) continue;
        const d = hypot(p[0] - o.ex, p[2] - o.ez),
          e = hypot(p[0] - o.x, p[2] - o.z);
        if (o.main ? d >= 21 : e >= 8.5) continue;
        if (o.fork && o === this.realm.front()?.[1]) {
          const heads = this.realm.offer(n, o, this.hurt());
          if (heads.length > 1) {
            visible = true;
            this.preview(n, o, heads);
            continue;
          }
        }
        this.realm.decide(n, o, 0, this.hurt());
      }
    }
    if (!visible) this.closeFork();
  },
  hurt() {
    const p = typeof G !== 'undefined' && G.player;
    return p ? (p.hp < p.maxHp * 0.3 ? 2 : p.hp < p.maxHp * 0.6 || !p.flask ? 1 : 0) : 0;
  },
  // solids near the player, in one list for collisions and the camera
  gather(p) {
    const l = [];
    if (this.baked) for (const s of this.baked) if (hypot(s[0] - p[0], s[1] - p[2]) < 48) l.push(s);
    for (const L of this.live.values())
      if (this.away(L.n, p) < 48) for (const s of L.r.solids) if (abs(s[0] - p[0]) < 48 && abs(s[1] - p[2]) < 48) l.push(s);
    this.solids = l;
    this.solidIndex = l.length >= 96 ? { all: l, n: l.length, cells: new Map() } : null;
    this.solidsAt = [p[0], p[2]];
  },
  // the great landmark ahead; comes with a later step
  dropFar() {},
  // for trying things out: one room by itself, the hero at its way in
  async jump(room, seed = 1) {
    const d = Rooms.get(room),
      id = d.region === '*' ? this.region || 'shoal' : d.region;
    this.leave();
    this.region = id;
    await this.grow(Regions.get(id), { room, seed });
    const n = this.nodes[1] || this.realm.decide(this.nodes[0], this.nodes[0].doors[0], 0, 0),
      a = n.way.b[2],
      p = [n.x - sin(a) * n.r * 0.9, n.y, n.z - cos(a) * n.r * 0.9];
    await this.settle(p, false);
    FX.flames = FX.flames.concat(this.flames.filter(f => !FX.flames.includes(f)));
    if (G.player) G.put({ p, yaw: a });
    return { p, yaw: a };
  },
});
Bus.on('frame', f => World.update(f.raw, G.player.pos));
// every region the player has been in, as seeds and choices
Save.part('world', {
  save() {
    const o = {};
    for (const id in World.realms) o[id] = World.realms[id].save();
    return o;
  },
  load(o) {
    World.realms = {};
    for (const id in o) if (Regions.defs[id]) World.realms[id] = Realm.open(id, o[id].seed, o[id]);
    World.regrowing = World.region ? World.regrow({}) : null;
  },
  fresh() {
    World.realms = {};
    if (Number.isInteger(World.nextSeed)) World.realms.shoal = Realm.open('shoal', World.nextSeed);
    World.regrowing = World.region ? World.regrow({}) : null;
  },
});

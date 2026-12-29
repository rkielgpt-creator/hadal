// ───────────────────────── things made while he plays ─────────────────────────
// The land and its bridges are made in the worker, before he comes. What appears, changes or moves in front of him is made here, by the same builders (gen/works.js,
// gen/mason.js), in the materials of the region: a stair out of an undecided place, the frame of a winch, a gate, a bell.
//   const T = new Made({ n, key, p: [x, y, z], yaw, seed, flags }, b => {
//     b.deck(…), b.stairs(…), b.slab(…), b.ladder(…), b.works.beam(…) …  as in a room, but in the thing's own space: +z is its yaw, y is metres above p
//     b.set(mesh, x, y, z, { yaw, s, lean, roll, solid: [[x, z, r], …] })  a piece of the kit;  b.flame(x, y, z, size, { cold });  b.solid(x, z, r, high)
//   })
//   T.show({ born, hold, lines })   it is seen. hold (0 to 1): a half-shape of silt; T.cap(k) moves that, T.whole() ends it
//   T.stand() / T.fall()            it can be walked on and bumped into, or not any more
//   T.part(f, [x, y, z], o)         a piece that moves: f(M, stuff, R) builds it round its own middle (M is a Mason). → { p, q, s, act }: set those and it is drawn so
//   T.free()
class Made {
  constructor(o, f) {
    const n = o.n || World.node || { id: -1, seed: 1 }, [x0, y0, z0] = (this.p = o.p.slice()), yaw = (this.yaw = +o.yaw || 0), s = sin(yaw), c = cos(yaw);
    this.n = n;
    this.key = 'made:' + World.region + '.' + n.id + '.' + o.key;
    this.R = new Chance(o.seed === undefined ? gmix(n.seed || 1, gname(o.key)) : o.seed);
    this.s = s;
    this.c = c;
    this.parts = [];
    this.statics = [];
    this.bufs = [];
    this.solids = [];
    this.flames = [];
    this.up = false;
    this.seen = false;
    const N = (this.N = { id: n.id, seed: n.seed, x: x0, y: y0, z: z0, yaw, flags: o.flags || {} }), realm = World.realm || { id: World.region || 'shoal', seed: 1 }, at = (x, z) => World.land(x, z);
    this.stuff = STUFF[realm.id] || STUFF.parish;
    if (!f) return;
    // o.slow: made in small pieces between pictures; `made` says when it is there. Nobody may show it before
    const G = this.make(f, N, realm, at, y0);
    if (o.slow) this.made = Work.add(G, 0);
    else for (const _ of G);
  }
  *make(f, N, realm, at, y0) {
    const b = Object.create(RoomCtx.prototype);
    Object.assign(b, { realm, node: N, region: realm.id, R0: this.R, level: y0, works: Object.assign([], RAW), flames: [], warn: [], sets: [], bumps: [], T: this });
    b.set = (m, x, y, z, q = {}) => b.sets.push({ m, x, y, z, yaw: 0, s: 1, lean: 0, roll: 0, ...q });
    b.solid = (x, z, r, high = 2, mat) => b.bumps.push([x, z, r, high, mat]);
    f(b);
    yield;
    const W = new Works({ n: N, realm, c: b, wx: (x, z) => this.wx(x, z), wz: (x, z) => this.wz(x, z) }, { at, land: { at } });
    for (const _ of W.run()) yield;
    this.D = W.finish() || (W.meshes.size ? { list: W.list, plates: [], walls: W.walls, ladders: [], lifts: [], swings: [], winds: [], parts: [], meshes: [...W.meshes.values()].map(M => M.done()) } : null);
    if (this.D) {
      this.D.skins = [];
      for (const d of this.D.meshes) {
        yield;
        if (this.gone) return; // let go of while it was being made
        const m = new Mesh(d);
        Lying.keep(m, d, 'works');
        this.D.skins.push(m);
        this.bufs.push(m);
        if (d.k) this.statics.push({ name: 'works', kind: 'plain', mesh: m, vao: m.vao, vao2: m.vao2, m: m4(), c: vlerp(d.lo, d.hi, 0.5), rad: vdist(d.lo, d.hi) / 2, lod: 15, shadow: true, em: 1 });
      }
      for (const l of this.D.lifts) this.bufs.push((l.skin = new Mesh(l.mesh))), (l.mesh = null);
      this.D.meshes = null;
    }
    this.solids.push(...W.solids);
    for (const [x, z, r, high, mat] of b.bumps) {
      const [a, , d] = this.at(x, 0, z), g = World.height(a, d, y0), q = [a, d, r, 99, mat || 'stone'];
      q.top = g + high;
      q.lo = g - 0.6;
      this.solids.push(q);
    }
    this.flames.push(...W.flames, ...b.flames.map(q => ({ p: this.at(q.x, q.y, q.z), s: q.s, cold: q.cold, bowl: q.s > 0.15 ? 1 : 0 })));
    this.pieces(b.sets);
  }
  wx(x, z) {
    return this.p[0] + x * this.c + z * this.s;
  }
  wz(x, z) {
    return this.p[2] - x * this.s + z * this.c;
  }
  at(x, y, z) {
    return [this.wx(x, z), this.p[1] + y, this.wz(x, z)];
  }
  // where a place in the world lies in its own space
  local(p) {
    const x = p[0] - this.p[0], z = p[2] - this.p[2];
    return [x * this.c - z * this.s, p[1] - this.p[1], x * this.s + z * this.c];
  }
  // pieces of the kit, one draw for each mesh
  pieces(sets) {
    const by = new Map();
    for (const q of sets) by.has(q.m) ? by.get(q.m).push(q) : by.set(q.m, [q]);
    for (const [name, L] of by) {
      const mesh = Assets.all[name];
      if (!mesh || !mesh.instanced) continue;
      const d = new Float32Array(L.length * 16), lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9], hint = (World.hint && World.hint[name]) || [];
      L.forEach((q, i) => {
        const o = i * 16, [x, y, z] = this.at(q.x, q.y, q.z);
        standRows(d, o, { ...q, yaw: q.yaw + this.yaw, wx: x, wz: z }, y);
        d[o + 12] = 1;
        d[o + 13] = this.R.next();
        for (let k = 0; k < 8; k++) {
          const v = rowsAt(d, o, [k & 1 ? mesh.hi[0] : mesh.lo[0], k & 2 ? mesh.hi[1] : mesh.lo[1], k & 4 ? mesh.hi[2] : mesh.lo[2]]);
          for (let a = 0; a < 3; a++) (lo[a] = min(lo[a], v[a])), (hi[a] = max(hi[a], v[a]));
        }
        for (const [u, w, r] of q.solid || []) {
          const co = cos(q.yaw + this.yaw), si = sin(q.yaw + this.yaw), S = [x + (co * u + si * w) * q.s, z + (-si * u + co * w) * q.s, r * q.s, 99, MADE[name] || 'stone'];
          S.top = hi[1];
          S.lo = y - 0.6;
          this.solids.push(S);
        }
      });
      const I = mesh.instanced(d);
      this.bufs.push(I);
      this.statics.push({ name, kind: 'inst', mesh, vao: I.vao, vao2: I.vao2, n: I.n, c: vlerp(lo, hi, 0.5), rad: vdist(lo, hi) / 2, lod: hint[0] || 22, far: hint[1], shadow: true, em: 1.2 });
    }
  }
  show(o = {}) {
    if (this.seen || !this.statics.length) return void (this.seen = true);
    this.seen = true;
    const c = this.p, t = R.addTile({ key: this.key, statics: this.statics, born: o.born || false, hold: o.hold, from: o.from || [c[0], c[2]], lines: o.lines === undefined ? 1 : o.lines, reach: 0, done: () => (this.tile = null) });
    if (t.b && o.hold !== undefined) (t.b.r = 1e3), (t.b.end = 1e9);
    this.tile = t;
  }
  // how far it has come out of the silt: 0 nothing, 0.7 a figure of sand, 0.9 the seam of gold runs over it, 2 it is there
  cap(k) {
    const b = this.tile && this.tile.b;
    if (b) b.cap = min(k, 0.999 + 1e3 * (b.goes || 0));
  }
  // now let it go through with it: over so many seconds, from wherever it was. then() when it is whole
  become(secs, then) {
    const b = this.tile && this.tile.b;
    if (!b) return void (then && then());
    this.goes = { t: 0, l: secs, from: b.cap, then };
  }
  step(dt) {
    const g = this.goes, t = this.tile;
    if (g) {
      g.t += dt;
      const b = t && t.b;
      if (b) (b.goes = 1), (b.cap = lerp(g.from, 2.5, sat(g.t / g.l)));
      if (g.t >= g.l || !b) {
        this.goes = null;
        if (b) b.end = -1;
        g.then && g.then();
      }
    }
  }
  // back into silt, so far that it could be anything
  loosen(k) {
    const t = this.tile;
    if (!t || !this.statics.length) return;
    t.b = { x: this.p[0], z: this.p[2], r: 1e3, end: 1e9, age: 0, dir: 1, sd: random(), ...BECOME.new, cap: k };
    if (t.lines !== undefined || BECOME.new.lines !== undefined) (t.b.lines = 1), (t.b.reach = 0);
    R.becoming = true;
  }
  stand() {
    if (this.up) return;
    const L = World.live.get(this.n.id);
    this.up = true;
    if (this.D) World.raiseDecks({ n: this.N, r: { decks: this.D } });
    if (L && this.solids.length) {
      L.r.solids = L.r.solids.concat(this.solids);
      World.solidsAt = null;
    }
    this.burn(true);
    if (typeof Chase !== 'undefined') Chase.forget();
  }
  fall() {
    if (!this.up) return;
    this.up = false;
    const L = World.live.get(this.n.id);
    if (this.D) World.cutDecks({ n: this.N, r: { decks: this.D } });
    if (L && this.solids.length) {
      const S = new Set(this.solids);
      L.r.solids = L.r.solids.filter(s => !S.has(s));
      World.solidsAt = null;
    }
    this.burn(false);
    if (typeof Chase !== 'undefined') Chase.forget();
  }
  // one more thing to bump into, or one less
  bump(x, z, r, high, on = true, mat = 'wood') {
    const L = World.live.get(this.n.id), [a, , d] = this.at(x, 0, z), S = [a, d, r, 99, mat];
    S.top = this.p[1] + high;
    S.lo = this.p[1] - 0.6;
    if (L && on) (L.r.solids = L.r.solids.concat([S])), this.solids.push(S), (World.solidsAt = null);
    return S;
  }
  unbump(S) {
    const L = World.live.get(this.n.id);
    if (L) L.r.solids = L.r.solids.filter(s => s !== S);
    this.solids = this.solids.filter(s => s !== S);
    World.solidsAt = null;
  }
  burn(on) {
    const F = this.flames;
    if (!F.length) return;
    World.flames = World.flames.filter(f => !F.includes(f));
    FX.flames = FX.flames.filter(f => !F.includes(f));
    if (on) World.flames.push(...F), FX.flames.push(...F);
  }
  part(f, at = [0, 0, 0], o = {}) {
    const M = new Mason(this.R);
    f(M, this.stuff, this.R);
    const mesh = new Mesh(M.done()), q = { p: at.slice(), q: Q(), s: 1, ...o, act: { mesh, m: m4(), em: o.em === undefined ? 1 : o.em, rim: 0.05, two: o.two } };
    this.bufs.push(mesh);
    this.parts.push(q);
    q.of = this;
    return q;
  }
  // is what is r wide round p before the eye, or so near that its shadow is? (The last picture's eye. What has no bones is sent whether it is seen or not)
  static seen(p, r = 1) {
    const c = R.cam;
    if (!c) return true;
    const x = p[0] - c.pos[0], y = p[1] - c.pos[1], z = p[2] - c.pos[2], F = c.fwd, l = x * F[0] + y * F[1] + z * F[2], d2 = x * x + y * y + z * z;
    return d2 < 30 || (l > -r && sqrt(max(0, d2 - l * l)) - r * 1.6 < max(l, 0) * 1.35);
  }
  // The body of another thing, built into this one: what stands together is drawn together. b: what the builder of this one was given, p and yaw: the other's own space
  static fold(b, p, yaw, f) {
    const s = sin(yaw), c = cos(yaw), X = q => [p[0] + q[0] * c + q[2] * s, p[1] + q[1], p[2] - q[0] * s + q[2] * c], u = Object.create(b);
    u.works = Object.assign([], RAW);
    u.solid = (x, z, r, high, mat) => {
      const l = b.T.local(X([x, 0, z]));
      b.bumps.push([l[0], l[2], r, high, mat]);
    };
    u.flame = (x, y, z, size, o) => {
      const l = b.T.local(X([x, y, z]));
      b.flame(l[0], l[1], l[2], size, o);
    };
    f(u);
    for (const o of u.works) {
      if (!o.world && !o.o.world) {
        o.P = o.P.map(X);
        o.world = true;
        if (o.f === 'box') o.yaw += yaw;
        if (o.y !== undefined) o.y += p[1];
        if (o.o.y2 !== undefined) o.o.y2 += p[1];
        if (o.f === 'solid') o.top += p[1];
        if (o.o.up) o.o.up = [o.o.up[0] * c + o.o.up[2] * s, o.o.up[1], o.o.up[2] * c - o.o.up[0] * s];
      }
      b.works.push(o);
    }
  }
  // its moving pieces, for this picture
  draw() {
    if (this.hidden) return;
    const Y = this.turn || (this.turn = qaxis(0, 1, 0, this.yaw));
    if (!this.parts.length || !Made.seen(this.p, 2.5)) return;
    for (const q of this.parts) {
      if (q.hide) continue;
      m4trsTo(q.act.m, this.at(q.p[0], q.p[1], q.p[2]), qmul(Y, q.q), q.s);
      if (q.wide !== undefined) for (let k = 0, m = q.act.m; k < 3; k++) (m[k] *= q.wide), (m[8 + k] *= q.wide), (m[4 + k] *= q.high); // stretched, as a bud that opens
      R.actors.push(q.act);
    }
  }
  free() {
    this.fall();
    this.goes = null;
    if (R.tiles.has(this.key)) R.cutTile(this.key);
    this.tile = null;
    for (const b of this.bufs) b.free();
    this.bufs.length = this.statics.length = this.parts.length = 0;
    this.gone = true;
  }
}

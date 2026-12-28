// ───────────────────────── the country in the distance: the shape of land that is not built just now, so that high places look out over something ─────────────────────────
// gen/farland.js makes one bare mesh a cell in the ground worker. Here they come and go, and each leaves out what stands in full.
Object.assign(World, {
  hazy: new Map(), // cell -> {r: what the worker made, sig: which of its places were left out, busy}
  HAZE: { near: 200, drop: 250 },
  *hazeMesh(H, sig) {
    const { r } = H, ix = [];
    for (let i = 0; i < r.own.length; i++) if (r.own[i] < 0 || !this.live.has(r.own[i])) for (let k = 0; k < 6; k++) ix.push(r.ix[i * 6 + k]);
    H.sig = sig;
    const key = 'far' + r.cell;
    if (!ix.length) return R.tiles.has(key) && R.cutTile(key);
    const run = this.run, statics = [], bufs = [], T = Climes.over(this.realm.id, Climes.at(this.realm, r.cell)).terrain || {};
    if (ix.length) {
      const mesh = new Mesh({ ab: r.ab, ix: Uint16Array.from(ix), ix2: null, st: 20, big: false, n: r.n, k: ix.length, k2: 0, lo: r.lo, hi: r.hi, ext: r.ext, sk: 0 });
      bufs.push(mesh);
      statics.push({ name: 'ground', kind: 'terr', mesh, vao: null, m: m4(), c: vlerp(r.lo, r.hi, 0.5), rad: vdist(r.lo, r.hi) / 2, rock: T.rock || 'stone', coat: T.coat, em: 1, shadow: false, noRefl: true });
    }
    yield;
    if (run !== this.run) return bufs.forEach(b => b.free());
    R.addTile({ key, born: false, floor: false, done: () => bufs.forEach(b => b.free()), statics });
  },
  // The giants of a piece of country are there from the moment that it is decided, and stay: they do not come and go with their land, and no light has to reach them
  // first. What is solid about them comes with the land (gen/wilds.js)
  towers(p) {
    for (const F of this.realm.forms || []) if (F.giants && F.giants.length && !R.tiles.has('big' + F.cell) && hypot(F.X - p[0], F.Z - p[2]) < (F.sight ? Clime.SIGHT : this.HAZE.near) && Clime.here(F.cell)) this.tower(F);
  },
  tower(F) {
    const key = 'big' + F.cell, statics = [], bufs = [];
    this.stand(F.giants, F, statics, bufs);
    if (statics.length) R.addTile({ key, born: false, floor: false, done: () => bufs.forEach(b => b.free()), statics });
  },
  stand(giants, F, statics, bufs) {
    const by = new Map();
    for (const g of giants) by.set(g.e, (by.get(g.e) || []).concat(g));
    for (const [e, l] of by) {
      const mesh = Assets.all[e.m];
      if (!mesh || !mesh.instanced) continue;
      const d = new Float32Array(l.length * 16), lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9], sway = e.sway ? (typeof e.sway === 'object' ? e.sway : { loose: 1, spin: 0 }) : null;
      l.forEach((g, i) => {
        const o = i * 16;
        standRows(d, o, { s: g.s, roll: g.roll, lean: g.lean, yaw: g.yaw }, g.y);
        d[o + 12] = sway && typeof e.sway === 'object' ? (sway.stiff ? -1e3 - (sway.hub || 0) * 10 : g.y - F.placeAt(g.x, g.z).y) : 1;
        d[o + 13] = floor(gmix(round(g.x * 100), round(g.z * 100)) / 16777216) / 255;
        d[o + 14] = sway ? sway.loose : 0;
        d[o + 15] = sway ? (sway.spin || 0) + (sway.wakes ? 2 : 0) : 0;
        d[o + 3] = g.x;
        d[o + 7] = g.y;
        d[o + 11] = g.z;
        const h = max(2, mesh.hi[1] * g.s), w = max(mesh.hi[0] - mesh.lo[0], mesh.hi[2] - mesh.lo[2]) * 0.6 * g.s;
        [g.x, g.y, g.z].forEach((v, a) => ((lo[a] = min(lo[a], v - (a === 1 ? 1 : w))), (hi[a] = max(hi[a], v + (a === 1 ? h : w)))));
      });
      const I = mesh.instanced(d);
      bufs.push(I);
      statics.push({ name: e.m, kind: sway ? 'sway' : 'inst', mesh, vao: I.vao, vao2: I.vao2, n: I.n, c: vlerp(lo, hi, 0.5), rad: vdist(lo, hi) / 2 + (sway ? 1.5 : 0), lod: e.lod || 16, two: sway || e.two ? true : undefined, shadow: true, noRefl: true, em: e.em === undefined ? 1.2 : e.em, role: 'giant' });
    }
  },
  // ───── lights on the way: every lamp of a road that is decided can be seen as a point of light, and every fire he has lit as a great one. People find their way by them
  HARK: { from: 38, to: 230, most: 80 },
  lanterns(p) {
    const M = this.realm, l = [], { from, to } = this.HARK, add = (x, y, z, c, s) => {
      const d = hypot(x - p[0], z - p[2]);
      if (d > from - 8 && d < to) l.push({ p: [x, y, z], c, s, d });
    };
    if (!M || M.v !== 2) return (FX.lanterns = null);
    for (const f of this.flames) if (f.bowl || f.s > 0.15) add(f.p[0], f.p[1] + f.s * 0.6, f.p[2], f.col || FLAME_WARM, 1);
    for (const F of M.forms) {
      if (hypot(F.X - p[0], F.Z - p[2]) > to + 70) continue;
      for (const t of F.ways.concat(F.walkers ? F.walkers.P.passes : [])) for (const q of F.lampsOf(t)) {
        const f = q.e.flames && q.e.flames[0], at = F.placeAt(q.x, q.z);
        if (q.out || !f || !at || this.live.has(at.id)) continue;
        add(q.x, q.y + f[1] * q.s, q.z, q.e.col || FLAME_WARM, q.main ? 1 : 0.6);
      }
    }
    for (const F of M.forms) {
      const w = F.watch, d = w ? hypot(w.x - p[0], w.z - p[2]) : 0;
      if (w && d < to && !this.live.has(F.placeAt(w.x, w.z).id)) add(w.x + 0.4, w.y + 1.25, w.z, vmul([0.62, 0.95, 0.85], 1.3 * smooth(66, 96, d)), 0.8);
    }
    // the light on the great sight of a landscape: it calls from farther than any lamp
    for (const F of M.forms) {
      const q = F.sight, d = q && q.light ? hypot(q.x - p[0], q.z - p[2]) : 1e9;
      if (d < Clime.SIGHT) l.push({ p: [q.x, q.y + q.light.h * q.s, q.z], c: q.light.c, s: q.light.s || 3, d: d * 0.2 });
    }
    for (const b of G.beacons || []) if (b.on && b.p) add(b.p[0], b.p[1] + 2.2, b.p[2], vmul(FLAME_WARM, 1.6), 2.6);
    l.sort((a, b) => a.d - b.d);
    FX.lanterns = l.slice(0, this.HARK.most);
  },
  // a few times a second: at most one new piece at a time, and pieces whose places have come or gone
  haze(p) {
    const M = this.realm;
    if (!M || M.v !== 2 || this.settling) return;
    this.beat = (this.beat || 0) + 1;
    this.towers(p);
    if (this.beat % 3 === 0 || !FX.lanterns) this.lanterns(p);
    for (const c of M.lay.cells) {
      if (c.deep) continue;
      const d = hypot(c.x - p[0], c.z - p[2]);
      let H = this.hazy.get(c.n);
      if (d > this.HAZE.drop) {
        if (H && !H.busy) this.hazy.delete(c.n), R.tiles.has('far' + c.n) && R.cutTile('far' + c.n);
        const F = M.form(c.n);
        if (R.tiles.has('big' + c.n) && !(F && F.sight && d < Clime.SIGHT + 30)) R.cutTile('big' + c.n);
        continue;
      }
      if (d > this.HAZE.near || (H && H.busy)) continue;
      if (!H || H.r.decided !== !!M.form(c.n)) {
        if (this.hazing) continue;
        const run = this.run;
        this.hazing = true;
        if (H) H.busy = true;
        Gen.far(M, c.n, () => run === this.run).then(r => {
          if (run !== this.run || !r) return;
          this.hazy.set(c.n, (H = { r, sig: null }));
        }).catch(e => console.warn('the far country: ' + e.message)).then(() => (this.hazing = false));
        continue;
      }
      const F = M.form(c.n), sig = F ? F.places.map(q => (this.live.has(q.id) ? 1 : 0)).join('') : '-';
      if (sig !== H.sig && !H.up) {
        H.up = true;
        Work.add(this.hazeMesh(H, sig), 1).then(() => (H.up = false), () => (H.up = false));
      }
    }
  },
  clearHaze() {
    for (const c of this.hazy.keys()) if (R.tiles.has('far' + c)) R.cutTile('far' + c);
    for (const k of [...R.tiles.keys()]) if (/^big\d/.test(k)) R.cutTile(k);
    this.hazy.clear();
    this.hazing = false;
    this.planning = null;
    FX.lanterns = null;
  },
});

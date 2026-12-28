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
    const run = this.run, mesh = new Mesh({ ab: r.ab, ix: Uint16Array.from(ix), ix2: null, st: 20, big: false, n: r.n, k: ix.length, k2: 0, lo: r.lo, hi: r.hi, ext: r.ext, sk: 0 }), T = this.realm.def.terrain || {};
    yield;
    if (run !== this.run) return mesh.free();
    R.addTile({
      key, born: false, floor: false, done: () => mesh.free(),
      statics: [{ name: 'ground', kind: 'terr', mesh, vao: null, m: m4(), c: vlerp(r.lo, r.hi, 0.5), rad: vdist(r.lo, r.hi) / 2, rock: T.rock || 'stone', coat: T.coat, em: 1, shadow: false, noRefl: true }],
    });
  },
  // a few times a second: at most one new piece at a time, and pieces whose places have come or gone
  haze(p) {
    const M = this.realm;
    if (!M || M.v !== 2 || this.settling) return;
    for (const c of M.lay.cells) {
      if (c.deep) continue;
      const d = hypot(c.x - p[0], c.z - p[2]);
      let H = this.hazy.get(c.n);
      if (d > this.HAZE.drop) {
        if (H && !H.busy) this.hazy.delete(c.n), R.tiles.has('far' + c.n) && R.cutTile('far' + c.n);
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
    this.hazy.clear();
    this.hazing = false;
  },
});

// ───────────────────────── the landscapes of a region in the running game: their models come and go by themselves, and their light and air run into each other as he walks ─────────────────────────
// Where each lies is worked out with the ground (gen/climes.js).
const Clime = {
  NEAR: 230, // metres to its nearest piece of land: what it needs is sent for. Its great pieces are seen from as far as that
  FAR: 300, // and let go of again
  SIGHT: 290, // from here on the great sight of a landscape stands on the horizon, whether anybody has been near its land or not
  MEET: 22, // metres on either side of a border over which the one light becomes the other
  id: undefined, // the landscape he stands in, none in the region's own
  full: new Map(),
  mixed: {},
  clock: 0,
  on: () => !!World.realm && World.realm.v === 2 && !!World.realm.lay.climed,
  // where the landscapes of this country meet, asked for the whole of it
  march() {
    const M = World.realm;
    if (this.of !== M) {
      this.of = M;
      this.map = new Marches(M, -1e4, -1e4, 1e4, 1e4);
      this.lands = new Map();
      for (const c of M.lay.cells) if (c.clime && Climes.of(c.clime)) this.lands.set(c.clime, (this.lands.get(c.clime) || []).concat({ n: c.n, poly: Lay.poly(M.lay, c) }));
    }
    return this.map;
  },
  // ───── its air: a look with every word filled in (core/air.js)
  whole(region, id, wide) {
    const key = region + '/' + (id || '') + (wide ? '~' : '');
    let l = this.full.get(key);
    if (!l) {
      const b = (Regions.defs[region] || {}).look || {}, c = Climes.of(id);
      this.full.set(key, (l = { ...LOOK, airC: null, high: 0.42, ...b, ...(wide ? b.wide : null), ...(c ? c.look : null) }));
      Key.set(l, Climes.ground(region, id).tint);
    }
    return l;
  },
  air(region, wide) {
    if (World.realm && World.realm.lone && World.nodes[1]) return this.whole(region, Climes.under(World.realm, World.nodes[1]), wide); // a room by itself
    if (!wide || !this.on() || !G.player) return this.whole(region, null, wide);
    const p = G.player.pos, m = this.march().at(p[0], p[2], this.MEET), A = this.whole(region, m.a, true), k = m.same ? 0 : m.k;
    if (k < 0.004) return A;
    const B = this.whole(region, m.b, true), o = this.mixed;
    for (const n in A) {
      const a = A[n], b = B[n];
      if (typeof a === 'number') o[n] = a + (b - a) * k;
      else if (Array.isArray(a)) for (let i = 0, t = o[n] && o[n].length === a.length ? o[n] : (o[n] = a.slice()); i < a.length; i++) t[i] = a[i] + ((b[i] === undefined ? a[i] : b[i]) - a[i]) * k;
      else o[n] = a;
    }
    return o;
  },
  // ───── its models
  packs: id => ((Climes.of(id) || {}).packs || []).filter(n => !Assets.absent(n)),
  // do the models stand ready that this piece of country needs?
  here(cell) {
    const id = Climes.at(World.realm, cell);
    return !id || this.packs(id).every(n => Assets.packs[n] && Assets.packs[n].state !== 'loading');
  },
  // for whoever puts up a place: resolves once they are there, or are not to be had
  ready(n) {
    const id = n && World.realm ? Climes.under(World.realm, n) : undefined;
    return id ? Promise.all(this.packs(id).map(k => this.fetch(k, true))) : null;
  },
  fetch: (k, now) => Assets.load(k, { now }).catch(() => {}),
  tend(p) {
    if (!this.on()) return void (this.id = undefined);
    const m = this.march().at(p[0], p[2]), want = new Set(), keep = new Set(), away = [];
    for (const [id, L] of this.lands) {
      let d = 1e9;
      for (const q of L) d = min(d, polyD(q.poly, p[0], p[2]));
      if (d < this.FAR) for (const k of this.packs(id)) keep.add(k), d < this.NEAR && want.add(k);
      else away.push([id, L]);
    }
    for (const k of want) if (!Assets.packs[k]) this.fetch(k);
    for (const [id, L] of away)
      for (const k of this.packs(id)) {
        if (keep.has(k) || !Assets.packs[k]) continue;
        for (const q of L) R.cutTile('big' + q.n); // what stands on the horizon is made of it
        Assets.drop(k);
      }
    const was = this.id;
    this.id = m.k < 0.45 ? m.a : was;
    if (this.id !== was) Bus.emit('clime', { id: this.id, from: was });
  },
  // the next piece of country to be decided because something stands on it that calls from afar, or -1
  beckon(p) {
    const M = World.realm;
    if (this.on()) for (const c of M.lay.cells) if (c.sight && !c.deep && !M.at_[c.n] && hypot(c.x - p[0], c.z - p[2]) < this.SIGHT) return c.n;
    return -1;
  },
  // who may come, where he stands
  table(region = G.region) {
    return (region === G.region ? Climes.over(region, this.id) : Regions.defs[region] || {}).foes || {};
  },
  // whoever has lived there for long has its dust on him
  wears(f, o) {
    const n = World.realm && o.node !== undefined && World.realm.nodes[o.node], c = n && Climes.of(Climes.under(World.realm, n));
    if (c && c.dust) for (const a of f.acts || [f.act]) if (a) a.tint = (a.tint || [1, 1, 1]).map((v, i) => v * c.dust[i]);
  },
  // what the landscape is called that he stands in
  name() {
    const c = Climes.of(this.id);
    return (c && c.name) || (Regions.get(G.region) || {}).name || '';
  },
};
Bus.on('frame', f => {
  if ((Clime.clock -= f.raw) > 0) return;
  Clime.clock = 0.4;
  if (G.player && World.open) Clime.tend(G.player.pos);
});

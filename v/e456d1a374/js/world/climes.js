

const Clime = {
  NEAR: 230,
  FAR: 300,
  SIGHT: 290,
  MEET: 22,
  id: undefined,
  full: new Map(),
  mixed: {},
  clock: 0,
  on: () => !!World.realm && World.realm.v === 2 && !!World.realm.lay.climed,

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
    if (World.realm && World.realm.lone && World.nodes[1]) return this.whole(region, Climes.under(World.realm, World.nodes[1]), wide);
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

  packs: id => ((Climes.of(id) || {}).packs || []).filter(n => !Assets.absent(n)),

  here(cell) {
    const id = Climes.at(World.realm, cell);
    return !id || this.packs(id).every(n => Assets.packs[n] && Assets.packs[n].state !== 'loading');
  },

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
        for (const q of L) R.cutTile('big' + q.n);
        Assets.drop(k);
      }
    const was = this.id;
    this.id = m.k < 0.45 ? m.a : was;
    if (this.id !== was) Bus.emit('clime', { id: this.id, from: was });
  },

  beckon(p) {
    const M = World.realm;
    if (this.on()) for (const c of M.lay.cells) if (c.sight && !c.deep && !M.at_[c.n] && hypot(c.x - p[0], c.z - p[2]) < this.SIGHT) return c.n;
    return -1;
  },

  table(region = G.region) {
    return (region === G.region ? Climes.over(region, this.id) : Regions.defs[region] || {}).foes || {};
  },

  wears(f, o) {
    const n = World.realm && o.node !== undefined && World.realm.nodes[o.node], c = n && Climes.of(Climes.under(World.realm, n));
    if (c && c.dust) for (const a of f.acts || [f.act]) if (a) a.tint = (a.tint || [1, 1, 1]).map((v, i) => v * c.dust[i]);
  },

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

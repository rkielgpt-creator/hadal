// ───────────────────────── climes: the landscapes inside a region (docs/CLIMES.md) ─────────────────────────
// A region is one country with one story; a clime is one landscape of it, two to four cells of its lay wide, with ground, rock, growth, great stones, light, air and
// sound of its own. It says so in the same words as a region (Regions.add); what it leaves out is as in the region round it.
//   Climes.add('kelp.pens', { region, name, sub, packs, weight, fits(q), forms, relief(F, R), underfoot(x, z), terrain, kit, bare, undergrowth, wilds, foes, dust, look, snd })
// foes: who lives there, over the region's own table (0 for whoever does not). dust: what the land does to the colour of whoever does (world/climes.js)
const Climes = Registry('clime'),
  OWN = { weight: 0.4 }; // as gladly a patch stays what the region is anyway
Object.assign(Climes, {
  SIZES: {}, // how big each of their models is (sizes.js), so that the ground can be planned before any of them is loaded
  STAMP: 1,
  laid: {},
  soils: {},
  of(id) {
    return (id && this.defs[id]) || null;
  },
  // the clime of a cell of a country, of a node, or none
  // …and tells the ground what its things are made of and how they are heard (heard.js), in the same words: made: { glass: 'name name' }, heard: { name: […] }, brushed: { name: […] }
  add(id, def) {
    for (const is in def.made || {}) for (const n of def.made[is].split(/\s+/)) MADE[n] = is;
    Object.assign(HEARD, def.heard);
    Object.assign(BRUSHED, def.brushed);
    def.id = id;
    return (this.defs[id] = def);
  },
  at: (M, cell) => (M.lay && M.lay.cells[cell] && M.lay.cells[cell].clime) || undefined,
  under: (M, n) => (n.form !== undefined && M.forms ? Climes.at(M, M.forms[n.form].cell) : M.lone && n.tpl ? [].concat((Rooms.defs[n.tpl] || {}).clime)[0] : undefined),
  // the region as it is in this clime
  over(region, id) {
    const R = Regions.defs[region], C = this.of(id);
    if (!C) return R;
    if (this.laid[id]) return this.laid[id];
    const m = { ...R, ...C, id: region, clime: id };
    m.terrain = { ...R.terrain, ...C.terrain };
    for (const k of ['floor', 'bank', 'wall', 'tint']) m.terrain[k] = { ...(R.terrain || {})[k], ...(C.terrain || {})[k] };
    for (const k of ['wilds', 'dress', 'rooms', 'foes', 'snd']) m[k] = { ...R[k], ...C[k] };
    m.look = { ...R.look, ...(R.look || {}).wide, ...C.look };
    return (this.laid[id] = m);
  },
  // its ground, with whatever nobody says filled in (TERRAIN in ground.js)
  ground(region, id) {
    const key = region + '/' + (id || '');
    if (this.soils[key]) return this.soils[key];
    const D = this.over(region, id).terrain || {}, T = { ...D };
    if (!id) delete T.matScale; // the regions were painted without it
    for (const k in TERRAIN) T[k] = TERRAIN[k] && TERRAIN[k].constructor === Object ? { ...TERRAIN[k], ...D[k] } : D[k] === undefined ? TERRAIN[k] : D[k];
    return (this.soils[key] = T);
  },
  // every kind of undergrowth that can stand anywhere in a region: what the ground writes down is its place in this list
  grows(region) {
    const out = [], add = l => (l || []).forEach(o => out.includes(o.kind) || out.push(o.kind));
    add((Regions.defs[region] || {}).undergrowth);
    for (const c of Object.values(this.defs)) if (c.region === region) add(c.undergrowth);
    return out;
  },
  // ───── which landscape lies where. Drawn once, when a country is drawn, from dice of its own; `decided`: cells that somebody has seen already and that stay as they are
  lay(M, decided = new Set()) {
    const L = M.lay, all = this.where(c => c.region === M.id && c.weight !== 0);
    if (L.climed || !all.length) return;
    L.climed = this.STAMP;
    const R0 = new Chance(gmix(M.salt, 1777)), C = L.cells, last = C.reduce((m, c) => max(m, c.road), 0), ties = C.map(() => []),
      // the first and the last piece, and wherever a place of the story stands, are the region's own
      own = c => c.deep || c.road === 0 || c.road === last || decided.has(c.n) || (c.slots && M.slots.slice(c.slots[0], c.slots[0] + c.slots[1]).some(s => s)),
      left = new Set(C.filter(c => !own(c)).map(c => c.n)), patches = [];
    for (const t of L.ties) ties[t.a].push([t.b, t]), ties[t.b].push([t.a, t]);
    const open = n => ties[n].filter(([m]) => left.has(m)).length;
    while (left.size) {
      // along the road first, then the country beside it
      const on = [...left].filter(n => C[n].road >= 0).sort((a, b) => C[a].road - C[b].road), at = on.length ? on[0] : [...left].sort((a, b) => open(b) - open(a) || a - b)[0], p = [at], want = R0.int(2, 4);
      left.delete(at);
      while (p.length < want) {
        const near = new Map();
        for (const n of p) for (const [m, t] of ties[n]) if (left.has(m)) near.set(m, (near.get(m) || 0) + (t.kind === 'meadow' ? 2 : 0.5) + (abs(C[m].road - C[n].road) === 1 && C[m].road >= 0 ? 1 : 0) - abs(C[m].y - C[n].y) / 9 + R0.rnd(0, 0.6));
        if (!near.size) break;
        const m = [...near].sort((a, b) => b[1] - a[1] || a[0] - b[0])[0][0];
        left.delete(m);
        p.push(m);
      }
      patches.push(p);
    }
    // a single piece beside a patch that is small goes with it
    for (let i = patches.length - 1; i >= 0; i--) {
      if (patches[i].length > 1) continue;
      const n = patches[i][0], j = patches.findIndex((p, k) => k !== i && p.length < 4 && p.some(m => ties[n].some(([q, t]) => q === m && t.kind !== 'scarp')));
      if (j >= 0) (patches[j].push(n), patches.splice(i, 1));
    }
    const had = {}, mark = c => (c.road < 0 ? 1.2 : 0) + c.y / 8 - ties[c.n].filter(([, t]) => !t.pass).length * 0.1;
    patches.sort((a, b) => b.length - a.length || a[0] - b[0]);
    for (const p of patches) {
      const ys = p.map(n => C[n].y), q = { y: ys.reduce((a, b) => a + b, 0) / ys.length, lo: min(...ys), hi: max(...ys), n: p.length, coast: p.filter(n => Climes.coast(L, C[n])).length / p.length },
        beside = new Set(p.flatMap(n => ties[n].map(([m]) => C[m].clime))),
        c = R0.weigh([...all, OWN], c => (c.weight === undefined ? 1 : c.weight) * (c.fits ? c.fits(q) : 1) * (beside.has(c.id) && c.id ? 0.01 : 1) * 0.08 ** (had[c.id] || 0));
      if (!c || (!c.id && !this.force)) continue;
      had[c.id] = (had[c.id] || 0) + 1;
      for (const n of p) C[n].clime = this.force || c.id;
      // one great sight to each, off the road if it can be and high: it is seen from two hundred metres, and whoever walks there finds something at its foot
      p.slice().sort((a, b) => mark(C[b]) - mark(C[a]) || a - b).slice(0, 1).forEach(n => (C[n].sight = 1));
    }
  },
  // does black water lie beside this cell?
  coast: (L, c) => L.cells.some(d => d.deep && hypot(d.x - c.x, d.z - c.z) < L.S * 1.25),
  // the room at the foot of the great sight of this piece of country, if it has one. It goes to the widest place that is still free
  sight(M, F, p) {
    const c = M.lay.cells[F.cell], C = c.sight && this.of(c.clime), d = C && Rooms.defs[c.clime + '.sight'], free = q => !(q.fixed && q.fixed.tpl) && !q.spot && !q.wild;
    return d && free(p) && F.places.filter(free).reduce((a, b) => (b.r > a.r ? b : a)) === p ? d : null;
  },
  // may a room stand in this clime, and how gladly? A room that names a clime goes nowhere else. The region's own come as guests
  room(d, id) {
    const c = this.of(id);
    if (d.clime) return [].concat(d.clime).includes(id) ? 1 : 0;
    if (!c) return 1;
    if (d.region === '*') return c.any === undefined ? 1 : c.any;
    return c.guests ? c.guests(d) : 0.3;
  },
});

// ───── the border of two landscapes: at any point of a box, whose ground it is (a), who comes next (b), and how much of him is in it (k: a half on the border itself,
// nothing ten metres off). It winds, and nobody can see from it where the cells of the lay lie
const MARCH = 10;
class Marches {
  constructor(M, x0, z0, x1, z1) {
    const C = M.lay.cells.filter(c => !c.deep), mx = (x0 + x1) / 2, mz = (z0 + z1) / 2, reach = hypot(x1 - x0, z1 - z0) / 2 + 30;
    let near = 1e9;
    for (const c of C) near = min(near, hypot(c.x - mx, c.z - mz));
    this.C = C.filter(c => hypot(c.x - mx, c.z - mz) < near + 2 * reach);
    this.S2 = 1 / (2 * M.lay.S);
    this.same = this.C.every(c => c.clime === this.C[0].clime);
    this.a = this.b = this.C[0] && this.C[0].clime;
    this.k = 0;
    this.rim = 99; // metres to the straight line between two cells of different climes
  }
  at(x, z, wide = MARCH) {
    if (this.same) return this;
    const { C, S2 } = this, wx = x + 11 * gnoise(x * 0.021 + 60, z * 0.021) + 4 * gnoise(x * 0.075, z * 0.075 + 30), wz = z + 11 * gnoise(x * 0.021, z * 0.021 + 90) + 4 * gnoise(x * 0.075 + 30, z * 0.075);
    let d = 1e18, e = 1e18, a = null, f = null;
    for (const c of C) {
      const p = (wx - c.x) ** 2 + (wz - c.z) ** 2, q = (x - c.x) ** 2 + (z - c.z) ** 2;
      if (p < d) (d = p), (a = c);
      if (q < e) (e = q), (f = c);
    }
    let b = 1e9, g = 1e9, o = null;
    for (const c of C) {
      if (c.clime !== a.clime) {
        const v = ((wx - c.x) ** 2 + (wz - c.z) ** 2 - d) * S2;
        if (v < b) (b = v), (o = c);
      }
      if (c.clime !== f.clime) g = min(g, ((x - c.x) ** 2 + (z - c.z) ** 2 - e) * S2);
    }
    this.a = a.clime;
    this.b = o ? o.clime : a.clime;
    this.k = o ? 0.5 * (1 - smooth(0, wide, b)) : 0;
    this.rim = g;
    return this;
  }
  // how much of this clime is in the ground of the point asked for last
  of(id) {
    return this.same ? (this.a === id ? 1 : 0) : (this.a === id ? 1 - this.k : 0) + (this.b === id && this.b !== this.a ? this.k : 0);
  }
}
// how restless the ground underfoot is there: amp and wet as in terrain.floor, rough as in terrain.wall, and own: what the clime itself makes of it (underfoot(x, z): furrows,
// ripples, plates of salt; metres up or down, small enough that nobody has to climb it). The same from whichever side of a border one asks
class Heave {
  constructor(region, T, march) {
    this.region = region;
    this.march = march && !march.same ? march : null;
    this.f = (march && Climes.of(march.a) && Climes.of(march.a).underfoot) || null;
    this.amp = T.floor.amp;
    this.wet = T.floor.wet;
    this.rough = T.wall.rough;
    this.own = 0;
  }
  at(x, z) {
    const m = this.march;
    if (!m) {
      if (this.f) this.own = this.f(x, z);
      return this;
    }
    m.at(x, z);
    const A = Climes.of(m.a), B = Climes.of(m.b), a = Climes.ground(this.region, m.a), b = Climes.ground(this.region, m.b), k = m.k;
    this.amp = lerp(a.floor.amp, b.floor.amp, k);
    this.wet = lerp(a.floor.wet, b.floor.wet, k);
    this.rough = lerp(a.wall.rough, b.wall.rough, k);
    this.own = (A && A.underfoot ? A.underfoot(x, z) * (1 - k) : 0) + (k > 0 && B && B.underfoot ? B.underfoot(x, z) * k : 0);
    return this;
  }
}
// ───── land that only climes have (for relief: F.op(new Dunes(F.blob(…), y, 4, {…})))
// long waves of sand with a sharp crest: a gentle back and a steep front, slopes that can still be walked. They only ever raise the ground
class Dunes {
  constructor(shape, y, amp, o = {}) {
    Object.assign(this, { shape, y, amp, long: 27, yaw: 0, s: 0, fade: 9 }, o);
    this.u = sin(this.yaw);
    this.v = cos(this.yaw);
    const b = shape.bb, r = this.fade;
    this.bb = [b[0] - r, b[1] - r, b[2] + r, b[3] + r];
  }
  at(h, x, z) {
    const d = this.shape.d(x, z);
    if (d >= this.fade) return h;
    const a = (x * this.u + z * this.v) / this.long + 0.75 * gnoise(x * 0.016 + this.s, z * 0.016 - this.s) + 0.12 * gnoise(x * 0.06, z * 0.06 + this.s), t = a - Math.floor(a),
      p = t < 0.68 ? smooth(0, 1, t / 0.68) * 0.96 + 0.04 * (t / 0.68) : (1 - t) / 0.32, big = 0.55 + 0.75 * gnoise(x * 0.021 - this.s, z * 0.021 + 7), y = this.y + this.amp * max(0.12, big) * p, k = d <= 0 ? 1 : 1 - smooth(0, this.fade, d);
    return y > h ? h + (y - h) * k : h;
  }
}

// ───── ground that cooled in pillars: every six-sided cell of it is level, and as high as the land under its middle, by steps of `rise`. o: size (across a cell, metres), rise, jag: how much a cell
// may differ from its neighbours, s: a seed of its own
class Hexes {
  constructor(shape, o = {}) {
    Object.assign(this, { shape, size: 2.6, rise: 0.55, jag: 0.5, s: 0, fade: 5 }, o);
    const b = shape.bb, r = this.fade;
    this.bb = [b[0] - r, b[1] - r, b[2] + r, b[3] + r];
  }
  at(h, x, z) {
    const d = this.shape.d(x, z);
    if (d >= this.fade) return h;
    // the cell a point lies in: the nearer of two shifted grids
    const a = this.size, b = a * sqrt(3), x0 = Math.round(x / a) * a, z0 = Math.round(z / b) * b, x1 = (Math.floor(x / a) + 0.5) * a, z1 = (Math.floor(z / b) + 0.5) * b, one = (x - x0) ** 2 + (z - z0) ** 2 < (x - x1) ** 2 + (z - z1) ** 2, cx = one ? x0 : x1, cz = one ? z0 : z1,
      big = gnoise(cx * 0.045 + this.s, cz * 0.045 - this.s) * 3.4 + gnoise(cx * 0.31 - this.s, cz * 0.31 + this.s) * this.jag * 2, y = Math.round((h + big * this.rise) / this.rise) * this.rise, k = d <= 0 ? 1 : 1 - smooth(0, this.fade, d);
    return h + (y - h) * k;
  }
}

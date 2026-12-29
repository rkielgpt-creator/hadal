// ───────────────────────── great forms: what a whole piece of country is, 80 to 200 m across, and the places and roads in it ─────────────────────────
// A form is a grammar: it shapes the land (land.js), chooses where places lie and at what height, and says how they hang together. It is drawn from
// its record {c: cell, k: kind, s: seed, p: places} and gives the same country every time, in the page and in the worker.
//
// Its own space is a room's: 0, 0 is the middle of the cell, +z runs from where the road comes in to where it goes on. Heights are in the world's metres.
//   F.ports        the roads over the borders, {lx, lz, y, yaw into the form}; F.in and F.out are those of the main road; F.lo and F.hi the lowest and highest
//   F.level(shape, y, {m, run})  F.op(…)                          land: raise (m 1), cut (m -1) or both; run 1.4 is a cliff, 8 a slope
//   F.place(x, z, y, r, {main, want, set, spot})                  somewhere to be. r: the most room there is for it
//                                                                 lift: 6 puts it on a floor of its own, so far above the land: y is the floor's height
//   F.road(a, b, {main, via, w})  F.bridge  F.stair  F.ladder  F.lift   between places, ports and points [x, z, y]; to a floor of its own a gangway, a stair or a ladder
//   F.deck(pts, o)  F.slab(x, z, r | [w, d], y, o)                floors above the land (docs/LEVELS.md)
const Forms = Registry('form');
const RIMS = { court: 6, open: 4, perch: 1.2 }; // level ground beyond the edge of a place, by its setting: closed in by houses, open, or on a height
const DOOR_GAP = 0.78; // ways out of one place lie at least so far apart (radians, at a radius of 12 m)

class Form {
  // slow: whoever makes it runs route() himself, a little at a time
  constructor(M, rec, slow) {
    const L = M.lay, c = L.cells[rec.c];
    Object.assign(this, { M, L, rec, def: Forms.get(rec.k), cell: rec.c, X: c.x, Z: c.z, y: c.y, S: L.S, R: new Chance(rec.s), road_: c.road, id: M.id });
    for (const k of ['ops', 'pads', 'places', 'links', 'decks', 'mends', 'warn']) this[k] = [];
    this.ports = L.ties.filter(t => t.pass && (t.a === c.n || t.b === c.n)).map(t => {
      const here = t.a === c.n ? -1 : 1, [x, z, a] = t.pass, o = L.cells[here < 0 ? t.b : t.a];
      return { port: true, x: x + sin(a) * t.far * here, z: z + cos(a) * t.far * here, y: t.y, yaw: here < 0 ? wrapA(a + PI) : a, w: t.w, tie: t, to: o.n, road: o.road, doors: [] };
    });
    if (L.start && c.road === 0) this.ports.push({ port: true, x: L.start.x, z: L.start.z, y: L.start.y, yaw: L.start.yaw, w: L.start.w, to: -1, road: -1, doors: [] });
    const on = c.road >= 0, by = this.ports.slice().sort((a, b) => (a.road < 0 ? 99 : a.road) - (b.road < 0 ? 99 : b.road));
    this.in = on ? this.ports.find(p => p.road === c.road - 1 && (c.road > 0 || p.to < 0)) || null : by[0] || null;
    this.out = on ? this.ports.find(p => p.road === c.road + 1) || null : by.length > 1 ? by[by.length - 1] : null;
    const from = this.in || { x: 2 * c.x - this.out.x, z: 2 * c.z - this.out.z }, to = this.out || { x: 2 * c.x - from.x, z: 2 * c.z - from.z };
    this.yaw = mr(atan2(to.x - from.x, to.z - from.z));
    this.co = cos(this.yaw);
    this.si = sin(this.yaw);
    for (const p of this.ports) [p.lx, p.lz] = this.local(p.x, p.z);
    this.gate = this.in || this.out; // where one comes in, or at least out
    this.lo = min(...this.ports.map(p => p.y));
    this.hi = max(...this.ports.map(p => p.y));
    this.mains = c.road >= 0 ? M.slots.slice(c.slots[0], c.slots[0] + c.slots[1]).map((tpl, i) => ({ tpl, slot: c.slots[0] + i, def: tpl && Rooms.defs[tpl] })) : [];
    this.fresh = !rec.p;
    this.rev = rec.v || 1; // the rules it was laid out by: a country that somebody has begun keeps its own
    this.def.plan(this);
    this.clime();
    if (this.fresh && !this.places.length) throw new Error('form: nothing found room');
    this.settle();
    if (!slow) for (const _ of this.route());
  }
  // what the clime of this piece of country adds to its land (climes.js): dunes, pans, pillars, great pieces. It has dice of its own, so nothing that comes after
  // it falls differently, and places, roads and borders keep their height by themselves
  clime() {
    const id = this.L.cells[this.cell].clime, C = id && typeof Climes !== 'undefined' && Climes.of(id);
    if (!C || !C.relief) return;
    const R = this.R;
    this.R = new Chance(gmix(this.rec.s, 1778));
    C.relief(this, this.R);
    this.R = R;
  }
  // ───── its own space and the world
  world(x, z) {
    return [this.X + x * this.co + z * this.si, this.Z - x * this.si + z * this.co];
  }
  local(x, z) {
    const dx = x - this.X, dz = z - this.Z;
    return [dx * this.co - dz * this.si, dx * this.si + dz * this.co];
  }
  s() {
    return this.R.rnd(200);
  }
  // ───── shapes, in the form's own space
  blob(x, z, r, o = {}) {
    return new Round(...this.world(x, z), r, { s: this.s(), ...o, yaw: (o.yaw || 0) + this.yaw });
  }
  band(pts, o = {}) {
    return new Band(pts.map(p => [...this.world(p[0], p[1]), p[2]]), { s: this.s(), ...o });
  }
  block(x, z, w, d, yaw = 0, o = {}) {
    return new Block(...this.world(x, z), w, d, yaw + this.yaw, { s: this.s(), ...o });
  }
  op(o) {
    this.ops.push(o);
    return o;
  }
  level(shape, y, o) {
    return this.op(new Level(shape, y, o));
  }
  // points on a circle, from one bearing to another
  arc(x, z, r, a0, a1, n = Math.max(2, Math.round((abs(a1 - a0) * r) / 7))) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const a = lerp(a0, a1, i / n);
      out.push([x + sin(a) * r, z + cos(a) * r]);
    }
    return out;
  }
  // ───── places
  place(x, z, y, r, o = {}) {
    const [wx, wz] = this.world(x, z), p = { lx: x, lz: z, x: cm(wx), z: cm(wz), y: cm(max(0.12, y)), r, n: this.places.length, doors: [], set: 'open', ...o, small: !!o.spot }; // small: what the plan said; a place too small for a room becomes a spot later on
    if (o.main !== undefined) {
      p.fixed = this.mains[o.main];
      const d = p.fixed.def;
      // a fixed room keeps its size and its two ways; whoever else comes by joins somewhere else
      if (d) (p.r = Array.isArray(d.r) ? d.r[1] : d.r), (p.shy = !!d.ways), (p.set = d.set || (o.set === undefined || o.set === 'open' ? 'court' : o.set));
    }
    // no place may lie across the border, or where a road comes in over it: it moves in until there is room
    if (!this.edge) this.edge = Lay.poly(this.L, this.L.cells[this.cell]);
    const tight = () => polyD(this.edge, p.x, p.z) > -max(p.r + 5.5, 14.5) || this.ports.some(q => hypot(q.x - p.x, q.z - p.z) < p.r + (p.spot ? 3 : 5)),
      // two places on different levels stand well apart
      crush = q => ((p.table || q.table) && abs(p.y - q.y) > 4.6 ? -1e9 : p.lift || q.lift ? p.r + q.r + 2.2 : abs(q.y - p.y) < 0.6 ? 0 : p.r + q.r + 2.4 + 0.25 * abs(q.y - p.y)) - hypot(q.x - p.x, q.z - p.z),
      go = (x, z) => {
        const [u, v] = this.world((p.lx = x), (p.lz = z));
        p.x = cm(u);
        p.z = cm(v);
      };
    for (let k = 0; k < 40; k++) {
      let near = null, c = 0.05;
      for (const q of this.places) if (crush(q) > c) (c = crush(q)), (near = q);
      if (tight()) go(p.lx * 0.95, p.lz * 0.95);
      else if (near) {
        const d = hypot(p.lx - near.lx, p.lz - near.lz) || 1, u = d < 0.5 ? 1 : (p.lx - near.lx) / d, v = d < 0.5 ? 0 : (p.lz - near.lz) / d;
        go(p.lx + u * (c + 0.2), p.lz + v * (c + 0.2));
      } else break;
    }
    if (tight()) {
      if (p.fixed && this.fresh) throw new Error('form: no room for a place of the main road');
      p.lost = !p.fixed;
    }
    // still no room: the smaller of the two gives way
    for (const q of this.places) {
      const c = crush(q);
      if (c < 0.3) continue;
      const w = p.fixed && p.fixed.def ? q : p, r = w.r - c;
      if (w.fixed && w.fixed.def) {
        if (this.fresh) throw new Error('form: two places on one spot');
      } else if (r < 2.6) w.lost = true;
      else w.r = r;
    }
    this.places.push(p);
    return p;
  }
  // the places of the main road, one after the other
  main(i, x, z, y, r, o = {}) {
    return i < this.mains.length ? this.place(x, z, y, r, { ...o, main: i }) : null;
  }
  // ───── what joins them
  link(kind, a, b, o = {}) {
    const l = { kind, a, b, w: this.R.rnd(1.7, 2.5), ...o };
    if (l.main) (l.w = max(l.w, 2)), (l.main = this.road_ >= 0); // off the main road nothing is the main road
    for (const e of [a, b]) if (e.doors) e.doors.push(l);
    l.n = this.links.length;
    this.links.push(l);
    return l;
  }
  road(a, b, o) {
    return this.link('road', a, b, o);
  }
  bridge(a, b, o) {
    return this.link('bridge', a, b, o);
  }
  // the main road through these places in order, from port to port
  through(list, o = {}) {
    const l = [this.in, ...list, this.out].filter(p => p);
    for (let i = 1; i < l.length; i++) this.road(l[i - 1], l[i], { main: true, ...o, ...(o.each ? o.each(i, l[i - 1], l[i]) : null) });
  }
  // Up to n floors of their own hung into a form that has its land already: out over a drop, over black water, beside a crest. Each is a gangway's length from
  // somebody at about its height. keep: lines [x, z, x, z, half width] that shall stay free
  lofts(n, keep = []) {
    this.spread(keep);
    const R = this.R, P = this.M.terra.patch(this.X - 62, this.Z - 62, this.X + 62, this.Z + 62, this), out = [], land = (x, z) => P.land(...this.world(x, z)), gap = (p, q) => hypot(p.lx - q.lx, p.lz - q.lz) - p.r - q.r,
      lines = keep.concat(this.links.filter(l => l.kind === 'bridge').map(l => [l.a.lx, l.a.lz, l.b.lx, l.b.lz, l.w]));
    for (let i = 0; i < n; i++) {
      let best = null;
      for (let k = 0; k < 70; k++) {
        const q = R.pick(this.places);
        if (!q || !q.r || q.shy && !q.lift) continue;
        const r = R.rnd(4.9, 7.4), g = R.rnd(3.4, 11), a = R.rnd(TAU), d = q.r + g + r, me = { lx: q.lx + sin(a) * d, lz: q.lz + cos(a) * d, r }, y = cm(q.y + R.pick([0, 0, -1.4, 1.4, -2.8, 2.8, 4.2]));
        if (abs(y - q.y) > 0.62 * g || y < 4.2 || hypot(me.lx, me.lz) > 47 - r * 0.4) continue;
        if (this.places.some(p => p !== q && gap(p, me) < 2.6) || this.ports.some(p => hypot(p.lx - me.lx, p.lz - me.lz) < r + 8) || lines.some(l => segD(me.lx, me.lz, l[0], l[1], l[2], l[3]) < r + l[4] + 1.6)) continue;
        let top = land(me.lx, me.lz);
        for (let j = 0; j < 6 && top < y - 4.6; j++) top = max(top, land(me.lx + sin(j * 1.05) * (r + 0.6), me.lz + cos(j * 1.05) * (r + 0.6)));
        if (top > y - 4.6) continue;
        const v = min(12, y - top) + R.rnd(0, 5) + r * 0.4 + (q.lift ? 1.5 : 0);
        if (!best || v > best.v) best = { v, me, y, q, top };
      }
      if (!best) break;
      const { me, y, q, top } = best, e = ROUND[this.M.id], k = e && KIT.of(this.M.id).all[e[0]], trunk = k && me.r > 5.7 && top > 0.2 && y - top < 13 && R.chance(0.4), p = this.place(me.lx, me.lz, y, me.r, { lift: cm(y - top), set: 'perch', ...(trunk ? { trunk: k.r * e[1] + 0.4, trunk_: e[1], round: k } : {}) });
      this.road(p, q, { w: R.rnd(1.1, 1.5) });
      const b = this.places.filter(o => o !== p && o !== q && o.r && gap(o, p) < 12 && gap(o, p) > 2 && abs(o.y - y) < 0.6 * gap(o, p)).sort((u, w) => gap(u, p) - gap(w, p))[0];
      if (b && R.chance(0.7)) this.road(p, b, { w: R.rnd(1, 1.4) });
      out.push(p);
    }
    return out;
  }
  // once a form has set out its own places, the great tables come between them, as many as it has room for (tables: [from, to] in its definition). They come before
  // the small floors and before anything is joined. F.keep: lines [x, z, x, z, half width] that stay free
  spread(keep = []) {
    if (this.rev < 3 || this.spread_) return;
    this.spread_ = true;
    this.mouths(keep.concat(this.keep || []));
    const [a, b] = this.def.tables || [3, 5];
    if (b) this.tables(this.R.int(a, b), keep.concat(this.keep || []));
  }
  // the ways into holds that lie in this piece of country (Lay.holds): on the ground, off the roads, with a cliff behind them where there is one
  mouths(keep) {
    (this.L.holds || []).forEach((h, k) => {
      for (const back of [false, true]) if ((back ? h.b : h.c) === this.cell) this.mouth(k, back, keep);
    });
  }
  mouth(k, back, keep) {
    if (!this.edge) this.edge = Lay.poly(this.L, this.L.cells[this.cell]);
    const R = this.R, P = this.M.terra.patch(this.X - 66, this.Z - 66, this.X + 66, this.Z + 66, this), land = (x, z) => P.land(...this.world(x, z)), tried = [], o = { hold: k, ...(back ? { back: true } : {}), set: 'court' };
    for (let i = 0; i < 160; i++) {
      const r = 9 - (i > 60 ? 1 : 0) - (i > 110 ? 1.2 : 0), a = R.rnd(TAU), d = sqrt(R.next()) * 46, x = sin(a) * d, z = cos(a) * d, y = land(x, z);
      if (y < 0.8 || y > 12.4 || polyD(this.edge, ...this.world(x, z)) > -max(r + 5.6, 14.6)) continue;
      if (this.places.some(p => p.r && hypot(p.lx - x, p.lz - z) < p.r + r + 2.5 + 0.25 * abs(p.y - y)) || this.ports.some(p => hypot(p.lx - x, p.lz - z) < r + 9) || keep.some(l => segD(x, z, l[0], l[1], l[2], l[3]) < r + l[4])) continue;
      let lo = y, hi = y, cliff = 0;
      for (let j = 0; j < 8; j++) {
        const s = sin(j * 0.785), c = cos(j * 0.785), h = land(x + s * r * 0.8, z + c * r * 0.8);
        (lo = min(lo, h)), (hi = max(hi, h)), (cliff = max(cliff, land(x + s * (r + 5), z + c * (r + 5)) - y));
      }
      if (lo < 0.3 || hi - lo > 4) continue;
      tried.push({ x, z, r, y: cm(max(0.9, (lo + hi) / 2)), v: min(6, cliff) * 0.7 - (hi - lo) + R.rnd(0, 3) });
    }
    tried.sort((a, b) => b.v - a.v);
    for (const t of tried.slice(0, 12)) {
      const p = this.place(t.x, t.z, t.y, t.r, { ...o });
      if (!p.lost && p.r > t.r - 0.01 && hypot(p.lx - t.x, p.lz - t.z) < 0.05) return;
      this.places.pop();
    }
    // no room for one of its own: it takes a place that is there, the largest that nothing depends on. Every hold has both its doors, whatever happens
    const q = this.places.filter(p => p.r && !p.lift && !p.fixed && !p.lost && p.main === undefined && p.hold === undefined).sort((a, b) => (b.spot ? 0 : 20) + b.r - (a.spot ? 0 : 20) - a.r)[0];
    if (q) Object.assign(q, o, { spot: undefined, want: undefined });
    else this.place(0, 0, max(0.9, this.y), 6.5, o);
  }
  // Great tables of rock or coral (crafts_table.js): room to live on top, and a hollow with a roof for whoever is beneath. One stands beside something of about its
  // height, or by itself over low ground with a stair up to it, and now and then one has grown out over the edge of another
  tables(n, keep = []) {
    if (!this.edge) this.edge = Lay.poly(this.L, this.L.cells[this.cell]);
    const R = this.R, P = this.M.terra.patch(this.X - 66, this.Z - 66, this.X + 66, this.Z + 66, this), out = [], land = (x, z) => P.land(...this.world(x, z)), gap = (p, q) => hypot(p.lx - q.lx, p.lz - q.lz) - p.r - q.r,
      lines = keep.concat(this.links.filter(l => l.kind === 'bridge').map(l => [l.a.lx, l.a.lz, l.b.lx, l.b.lz, l.w]));
    for (let i = 0; i < n; i++) {
      const over = out.filter(q => !q.over && q.y < 13);
      let best = null;
      for (let k = 0; k < 120; k++) {
        const up = over.length && k < 50 && i % 3 === 2, r = up ? R.rnd(6, 8.6) : R.rnd(8.6, 12.8), a = R.rnd(TAU);
        let q = null, x, z, y;
        if (up) {
          q = R.pick(over);
          const d = q.r * R.rnd(0.75, 1) + r * R.rnd(0.35, 0.8);
          (x = q.lx + sin(a) * d), (z = q.lz + cos(a) * d), (y = cm(q.y + R.rnd(4.9, 5.6)));
        } else if (k & 1) {
          q = R.pick(this.places);
          if (!q || !q.r || q.over || (q.shy && !q.lift)) continue;
          const g = R.rnd(2.8, 8.5), d = q.r + g + r;
          (x = q.lx + sin(a) * d), (z = q.lz + cos(a) * d), (y = cm(q.y + R.pick([0, 0, -1.2, 1.2, 2.4])));
          if (abs(y - q.y) > 0.5 * g || y < 5.2) continue;
        } else {
          const d = sqrt(R.next()) * 44;
          (x = sin(a) * d), (z = cos(a) * d), (y = cm(land(x, z) + R.rnd(5.6, 7.6)));
        }
        if (hypot(x, z) > 49 - r * 0.35 || y > 20 || polyD(this.edge, ...this.world(x, z)) > -max(r + 5.6, 14.6)) continue;
        const me = { lx: x, lz: z, r };
        // it may hang over somebody's small place, but over no room; and nothing hangs over a gate
        if (this.places.some(p => p !== q && p.r && gap(p, me) < (p.table && abs(p.y - y) > 4.8 ? -0.7 * min(r, p.r) : p.spot && y - p.y > 5.2 ? -9 : p.lift ? 2.7 : 1.4)) || (up && this.places.some(p => p.r && !p.table && !p.spot && gap(p, me) < 1.4))) continue;
        if (this.ports.some(p => hypot(p.lx - x, p.lz - z) < r + 8) || lines.some(l => segD(x, z, l[0], l[1], l[2], l[3]) < r + l[4] + 1.6)) continue;
        // what lies under it: ground to walk on, low enough. A shoulder of rock may reach in a little way: it is hollowed out
        let top = land(x, z), dry = top > 0.05 ? 1 : 0, high = top > y - 5 ? 9 : 0;
        for (let j = 0; j < 14 && high < 4; j++) {
          const e = j < 6 ? r * 0.55 : r + 0.6, b = j * (j < 6 ? 1.047 : 0.785), h = land(x + sin(b) * e, z + cos(b) * e);
          dry += h > 0.05;
          if (h > y - 5) high += h > y - 2.6 ? 4 : j < 6 ? 2 : 1;
          else top = max(top, h);
        }
        if (high >= 4) continue;
        const v = r * 0.9 + min(7, y - top) * 0.4 + dry * 0.35 + R.rnd(0, 4.5) + (up ? 4 : 0) - high;
        if (!best || v > best.v) best = { v, x, z, y, r, q, up, top };
      }
      if (!best) continue;
      const { x, z, y, r, q, up, top } = best, one = r < 10 || R.chance(0.45), t0 = R.rnd(TAU);
      // its feet do not stand in the middle of a small place beneath it
      if (this.places.some(o => o.small && !o.lift && hypot(o.lx - x, o.lz - z) < o.r * 0.7 + (one ? 2.4 : r * 0.56 + 1.6) && (one || hypot(o.lx - x, o.lz - z) > r * 0.56 - o.r * 0.7 - 1.6))) continue;
      const
        p = this.place(x, z, y, r, { lift: cm(y - top), set: 'perch', table: true, over: !!up });
      // where it would have to give way to something it has no business to be
      if (p.lost || p.r < r - 0.01 || hypot(p.lx - x, p.lz - z) > 0.05) {
        this.places.pop();
        continue;
      }
      p.legs = one ? [[p.x, p.z, cm(0.5 + r * 0.115)]] : [0, 1, 2].map(j => [cm(p.x + sin(t0 + j * 2.09) * r * 0.56), cm(p.z + cos(t0 + j * 2.09) * r * 0.56), cm(0.42 + r * 0.06)]);
      out.push(p);
      if (up) this.road(p, q, { w: 1.2, rung: true });
      else {
        if (q) this.road(p, q, { w: R.rnd(1.2, 1.7) });
        // and down to the ground, or on to something else of its height
        const l = this.places.filter(o => o !== p && o !== q && o.r && !o.over && !o.shy && gap(o, p) > 2 && gap(o, p) < 20 && (o.lift ? abs(o.y - y) < 0.5 * gap(o, p) : true)).sort((u, w) => gap(u, p) + (u.lift ? -3 : 0) - gap(w, p) - (w.lift ? -3 : 0));
        if (l[0] && (!q || R.chance(0.65))) this.road(p, l[0], { w: R.rnd(1.2, 1.7) });
        else if (!q) this.road(p, this.gate, { w: 1.4 });
      }
    }
    return out;
  }
  // Every port that nobody has thought of joins whichever place costs least to reach, near places find each other, and nothing is left hanging by itself.
  // tied: pairs that something else will join later on
  knit(more = 1, tied = []) {
    this.spread();
    const joined = (a, b) => this.links.some(l => (l.a === a && l.b === b) || (l.a === b && l.b === a)),
      cost = (a, b) => {
        const d = hypot(a.x - b.x, a.z - b.z) - (a.r || 0) - (b.r || 0), h = abs(a.y - b.y);
        if (h > d * 0.52 || d < 3) return 1e3 + d;
        for (const c of this.places) if (c !== a && c !== b && segD(c.x, c.z, a.x, a.z, b.x, b.z) < c.r + 2.5) return 1e3 + d;
        return d + 2.6 * h;
      };
    for (const p of this.ports) {
      if (p.doors.length) continue;
      const l = this.places.filter(q => !q.shy).map(q => [cost(p, q), q]).sort((a, b) => a[0] - b[0]);
      if (l.length) this.road(p, l[0][1]);
    }
    for (const p of this.places) {
      if (p.doors.length) continue;
      const l = this.places.filter(q => q !== p).concat(this.ports).map(q => [cost(p, q), q]).sort((a, b) => a[0] - b[0]);
      if (l.length) this.road(l[0][1], p);
    }
    const pairs = [];
    for (const a of this.places) for (const b of this.places) if (a.n < b.n && !a.shy && !b.shy && !joined(a, b)) pairs.push([cost(a, b), a, b]);
    pairs.sort((a, b) => a[0] - b[0]);
    for (const [k, a, b] of pairs) {
      if (more <= 0 || k > 60) break;
      if (a.doors.length > 2 || b.doors.length > 2) continue;
      this.road(a, b);
      more--;
    }
    // whatever hangs together, joined with the rest at the easiest place
    const all = this.ports.concat(this.places), of = new Map(all.map((e, i) => [e, i])), up = all.map((_, i) => i), root = i => (up[i] === i ? i : (up[i] = root(up[i]))), join = (a, b) => of.has(a) && of.has(b) && (up[root(of.get(a))] = root(of.get(b)));
    for (const l of this.links) join(l.a, l.b);
    for (const [a, b] of tied) join(a, b);
    for (let k = 0; k < 6; k++) {
      let best = null;
      for (const a of all) for (const b of all) {
        if (of.get(a) >= of.get(b) || root(of.get(a)) === root(of.get(b)) || (a.port && b.port)) continue;
        let c = cost(a, b) + ((a.doors.length > 2) + (b.doors.length > 2)) * 14 + ((a.shy ? 1 : 0) + (b.shy ? 1 : 0)) * 60;
        if (c >= 1e3) c = c - 1e3 + 40 + 4 * abs(a.y - b.y);
        if (!best || c < best.c) best = { c, a, b };
      }
      if (!best) break;
      this.road(best.a, best.b, { w: 1.9 });
      join(best.a, best.b);
    }
  }
  // ───── who lives where: rooms for the places, chosen by the country, or as they were recorded
  settle() {
    const P = this.places, old = this.rec.p;
    P.forEach((p, i) => {
      if (old) Object.assign(p, this.M.recall(old[i], p));
      else this.M.fill(this, p);
      // a great table stays as large as it has grown; the room lies in the middle of it
      if (p.table) p.room = min(p.r, p.R || p.r);
      else p.r = min(p.r, p.R || p.r);
    });
    if (!old) this.rec.p = P.map(p => ({ tpl: p.tpl, seed: p.seed, R: p.table ? p.room : p.r, rest: p.rest, cost: p.cost, hurt: p.hurt }));
    // level ground under each of them, wider than it needs, for what stands round it
    for (const p of P) {
      if (p.lift) {
        // a place on a floor of its own: nothing of the land may stick out through it
        this.pads.push(new Level(new Round(p.x, p.z, p.r + 2.4, { wob: 0.05, f: 0.12, s: p.n * 9 }), cm(p.y - (p.table ? 5 : 4.6)), { m: -1, run: 1.6, core: 0 }));
        if (p.table) {
          this.decks.push((p.floor = { mid: [p.x, p.z], own: p, o: { t: 'slab', x: p.x, z: p.z, y: p.y, r: cm(p.r + 0.7), kind: 'table', legs: p.legs, rail: 0, name: 'table' } }));
          continue;
        }
        this.decks.push((p.floor = { mid: [p.x, p.z], own: p, o: { t: 'slab', x: p.x, z: p.z, y: p.y, r: cm(p.r + 0.7), kind: 'auto', rail: 0.72, yaw: this.yaw, name: 'floor', ...(p.trunk ? { hole: [p.x, p.z, p.trunk] } : {}) } }));
        continue;
      }
      let rim = p.rim || RIMS[p.set] || 3;
      for (const q of P) if (abs(q.y - p.y) > 0.6 && !q.lift) rim = clamp(hypot(q.x - p.x, q.z - p.z) - p.r - q.r - 0.8 - 0.25 * abs(q.y - p.y), min(0.4, rim), rim);
      this.pads.push(new Level(new Round(p.x, p.z, p.r + rim, { wob: 0.05, f: 0.12, s: p.n * 9 }), p.y, { run: p.set === 'perch' || rim < 2 ? 1.5 : 2.2, core: rim }));
    }
  }
  // ───── the ways: where each leaves its place, how it winds, how it climbs
  *route() {
    const at = (e, q) => atan2(q[0] - e.x, q[1] - e.z),
      point = q => (Array.isArray(q) ? this.world(q[0], q[1]) : [q.x, q.z]);
    for (const l of this.links) {
      l.via = (l.via || []).map(q => [...this.world(q[0], q[1]), q[2]]);
      l.ha = l.a.port ? l.a.yaw : at(l.a, l.via[0] || point(l.b));
      l.hb = l.b.port ? wrapA(l.b.yaw + PI) : wrapA(at(l.b, l.via[l.via.length - 1] || point(l.a)) + PI); // heading on arrival
    }
    for (const p of this.places) {
      const side = l => (l.a === p ? l.ha : wrapA(l.hb + PI)),
        put = (l, a) => (l.a === p ? (l.ha = wrapA(a)) : (l.hb = wrapA(a + PI)));
      const on = p.doors.find(l => l.main && l.a === p); // the way on is never the way in, and nobody comes in where it all begins
      p.inn = p.doors.find(l => l.main && l.b === p) || (p.main === 0 && !this.in ? null : p.doors.find(l => l !== on && l.b === p) || p.doors.find(l => l !== on) || null);
      p.outt = p.doors.find(l => l.main && l !== p.inn) || p.doors.find(l => l !== p.inn) || null;
      const ways = p.tpl && Rooms.defs[p.tpl].ways;
      if (ways && p.inn) {
        // a fixed room turns so that its two ways fit the road as well as they can
        const turn = ((ways[1] - ways[0]) * PI) / 180, a = side(p.inn), b = p.outt ? wrapA(side(p.outt) - turn) : a, m = a + wrapA(b - a) / 2;
        put(p.inn, m);
        if (p.outt) put(p.outt, m + turn);
      }
      // the rest stand clear of them
      const gap = DOOR_GAP * clamp(12 / p.r, 0.85, 1.5);
      for (let k = 0; k < 24; k++) {
        let moved = false;
        for (const l of p.doors) {
          if (ways && (l === p.inn || l === p.outt)) continue;
          for (const m of p.doors) {
            if (m === l) continue;
            const d = wrapA(side(l) - side(m)), g = gap - abs(d);
            if (g > 0.01) {
              put(l, side(l) + (d < 0 ? -1 : 1) * min(g, 0.2) * (l.main ? 0.3 : 1));
              moved = true;
            }
          }
        }
        if (!moved) break;
      }
    }
    // land is shaped first, then ground is made level for the places, then the roads go through: small ones, larger ones, the main road
    this.ops = this.ops.concat(this.pads);
    const order = l => (l.main ? 2 : l.w > 2 ? 1 : 0), roads = this.links.filter(l => l.kind === 'road' && !l.a.lift && !l.b.lift).sort((a, b) => order(b) - order(a)), W = (this.walkers = new Paths(this, true));
    yield* W.fill();
    for (const l of this.links) if (l.a.lift || l.b.lift) l.kind = 'air';
    const base = this.ops, laid = [], lay = l => {
      laid.unshift(l); // the last word has whoever came first
      this.ways = laid.flatMap(m => this.pave(m));
      this.ops = base.concat(this.ways);
      W.renew();
    };
    for (const l of this.links) if (l.kind === 'bridge') this.span(l, W), lay(l), yield;
    const air = this.links.filter(l => l.kind === 'air');
    for (const l of air) {
      yield; // each takes ten milliseconds or more: no picture shall have to wait for several
      const n = this.decks.length;
      yield* this.hanging(l, W);
      l.ok = this.decks.length > n || l.parts.length > 0;
      lay(l);
    }
    this.strand(air);
    this.lobes(W);
    for (const l of roads) {
      yield;
      yield* this.tracing(l, W);
      yield;
      lay(l);
    }
    yield;
    if (this.fresh && roads.some(l => l.main && l.slope > 0.62)) throw new Error('form: the main road is too steep');
    // a side road that would be a ladder is left out. Who has no other gets steps cut into the rock later (Form.mend)
    for (const l of roads.slice()) {
      if (l.main || l.slope < 0.9) continue;
      if ([l.a, l.b].some(e => e.doors && e.doors.length < 2)) {
        W.laid.splice(W.laid.indexOf(l), 1);
        l.parts = [];
        continue;
      }
      for (const e of [l.a, l.b]) if (e.doors) e.doors.splice(e.doors.indexOf(l), 1);
      roads.splice(roads.indexOf(l), 1);
      this.links.splice(this.links.indexOf(l), 1);
      W.laid.splice(W.laid.indexOf(l), 1);
    }
    this.ways = laid.filter(l => this.links.includes(l)).flatMap(l => this.pave(l));
    this.ops = base.concat(this.ways);
    W.renew();
    yield;
    if (this.def.after) this.def.after(this, W), yield;
    for (const p of this.places) if (p.r && !p.lost && !p.lift && this.links.some(l => l.parts.some(P => P.some(q => hypot(q[0] - p.x, q[1] - p.z) < (l.a === p || l.b === p ? p.r - 1 : p.r + l.w * 0.7) && abs(q[2] - p.y) > 0.7)))) {
      if (!p.fixed && p.hold === undefined) p.lost = true;
      else if (this.fresh) throw new Error('form: a road runs over a place that has to be there');
    }
    // where no room was left for somebody, nobody lives
    this.places.forEach((p, i) => p.lost && ((p.tpl = ''), (p.wild = true), (p.kind = ''), (p.r = 0), (p.rest = p.cost = undefined), this.fresh && (this.rec.p[i] = { ...this.rec.p[i], tpl: '', rest: undefined, cost: undefined })));
    if (this.fresh && this.links.some(l => l.main && l.slope > 0.62)) throw new Error('form: a way down of the main road is too steep');
    yield;
    this.giants = this.tall(W);
    yield;
    this.watch = this.watcher(W);
  }
  // its stretches as something that shapes the land
  pave(l) {
    return l.parts.filter(p => p.length > 1).map((p, i) => new Track(p, l.w, { main: !!l.main, mend: l.mend, cut: p.cut && (p.cut[0] || p.cut[1]) ? p.cut : null, seed: gmix(this.rec.s, 60 + l.n * 2 + i) }));
  }
  // where a way begins or ends: at the edge of a place, at a port, at a point
  end(e, h, out, at) {
    return e.port ? [e.x, e.z, e.y] : Array.isArray(e) ? (at ? e : [...this.world(e[0], e[1]), e[2]]) : [e.x + sin(h) * out * e.r, e.z + cos(h) * out * e.r, e.y];
  }
  // a road finds its own way over the land, along the level where it can, and is cut or raised where it has to climb. Where it meets a road that is there
  // already it ends in it; what is left of it on the other side sets out from there
  trace(l, W) {
    for (const _ of this.tracing(l, W));
  }
  // the same a little at a time
  *tracing(l, W) {
    const A = this.end(l.a, l.ha, 1, l.mend), B = this.end(l.b, l.hb, -1, l.mend), T = l.main ? 0.4 : l.mend ? 0.72 : 0.5,
      f0 = l.a.port ? 3.6 : 2, f1 = l.b.port ? 3.6 : 2; // over a border it is level
    let best = null;
    for (const shy of [0, 1]) {
      const P = l.as ? this.drawn(l, A, B) : yield* this.course(l, W, A, B, T, shy);
      yield;
      const on = P.map((p, i) => (P.at[i] > 3 && P.at[i] < P.len - 3 ? W.road(p[0], p[1]) : NaN)), i = on.findIndex(y => y === y), parts = [];
      yield;
      if (i < 0) parts.push(Form.profile(P, A[2], B[2], T, W, f0, f1));
      else {
        let j = P.length - 1;
        while (!(on[j] === on[j])) j--;
        parts.push(Form.profile(P.slice(0, i + 1), A[2], on[i], T, W, f0), Form.profile(P.slice(j), on[j], B[2], T, W, 2, f1));
      }
      yield;
      const m = max(...parts.map(q => (!l.mend && Form.knot(q, l.w) ? max(1.1, q.slope) : q.slope)));
      if (!best || m < best.m - 0.03) best = { m, parts, len: P.len };
      if (m <= T * 1.1) break;
    }
    // no room for a ramp: up the face of the rock then, by stairs or a ladder
    if (best.m > (l.main ? 0.5 : 0.62)) {
      yield;
      const S = this.scale(l, W, A, B);
      if (S) {
        l.parts = S.parts;
        l.climbs = S.climbs;
        l.slope = max(0, ...S.parts.map(p => p.slope));
        l.len = S.parts.reduce((s, p) => s + p.len, 0) + S.climbs.reduce((s, c) => s + c.len, 0);
        l.pts = S.pts;
        for (const c of S.climbs) if (!this.decks.includes(c)) this.decks.push(c, ...(c.more ? [{ mid: c.mid, o: c.more }] : [])), W.guard(c);
        W.tread(l);
        return;
      }
    }
    l.parts = best.parts;
    l.slope = best.m;
    l.len = best.len;
    l.pts = l.parts.length > 1 ? l.parts[0].concat(l.parts[1]) : l.parts[0];
    W.tread(l);
    if (best.m > 0.66) this.warn.push(`steep ${l.main ? 'main ' : ''}road ${best.m < 0.85 ? 'a bit' : best.m < 1.3 ? 'much' : 'far too'}: ${best.m.toFixed(2)} over ${best.len.toFixed(0)} m`);
  }
  // a road whose line its form has drawn itself (o.as, points in the form's own space)
  drawn(l, A, B) {
    const far = (p, q) => hypot(p[0] - q[0], p[1] - q[1]) > 2.5,
      P = Form.curve([A.slice(0, 2), ...l.as.map(q => this.world(q[0], q[1])).filter(q => far(q, A) && far(q, B)), B.slice(0, 2)], 1.7);
    P.at = [0];
    for (let i = 1; i < P.length; i++) P.at.push(P.at[i - 1] + hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
    P.len = P.at[P.length - 1];
    return P;
  }
  // does it run beside itself at another height, too near for both to have room?
  static knot(P, w) {
    for (let i = 0; i < P.length; i++) for (let j = i + 3; j < P.length; j++) if (abs(P[i][2] - P[j][2]) > 0.9 && hypot(P[i][0] - P[j][0], P[i][1] - P[j][1]) < 2 * w + 0.4 && (j - i) * 1.7 > 3.4 * w) return true;
    return false;
  }
  // the line of a road over the land. shy: it keeps off other roads
  *course(l, W, A, B, T, shy) {
    const far = hypot(A[0] - B[0], A[1] - B[1]), lead = l.mend ? 0.4 : clamp(far * 0.25, 1, 5), a = [A[0] + sin(l.ha) * lead, A[1] + cos(l.ha) * lead], b = [B[0] - sin(l.hb) * lead, B[1] - cos(l.hb) * lead],
      rise = abs(A[2] - B[2]), go = via => {
        const stops = [a, ...via, b];
        let P = [A.slice(0, 2)];
        for (let i = 1; i < stops.length; i++) {
          const q = W.find(stops[i - 1], stops[i], l, shy);
          P.push(...(i > 1 ? q.slice(1) : q));
          if (i + 1 < stops.length) W.keepOff(q, l.w + 2.6, stops[i]); // the way back does not run beside the way there
        }
        W.keepOff();
        P.push(B.slice(0, 2));
        P = Form.curve(Form.ease(P), 1.7);
        P.at = [0];
        for (let i = 1; i < P.length; i++) P.at.push(P.at[i - 1] + hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
        P.len = P.at[P.length - 1];
        return P;
      };
    let P = go(l.via.map(q => q.slice(0, 2)));
    // too short for the climb: round by way of somewhere that makes it long enough, on ground that costs little to cut
    for (const k of [0.5, 0.72]) {
      const want = rise / T + 6;
      if (l.via.length || P.len >= want * 0.96) break;
      const h = atan2(b[0] - a[0], b[1] - a[1]), mx = (a[0] + b[0]) / 2, mz = (a[1] + b[1]) / 2, d = sqrt(max(4, (want * k) ** 2 - (hypot(a[0] - b[0], a[1] - b[1]) / 2) ** 2));
      let best = null;
      for (const t of [1.57, -1.57, 1, -1, 2.1, -2.1, 0.4, -0.4, 2.8, -2.8]) {
        const q = [mx + sin(h + t) * d, mz + cos(h + t) * d], c = W.toll(q, l, A[2], B[2]) + 3 * abs(abs(t) - 1.57);
        if (!best || c < best.c) best = { c, q };
      }
      yield;
      const Q = go([best.q]);
      if (Q.len > P.len) P = Q;
    }
    return P;
  }
  // the shortest way there, whatever it has to climb: roads on the level, and stairs or a ladder wherever the land steps up
  scale(l, W, A, B) {
    const down = A[2] > B[2], lo = down ? B : A, hi = down ? A : B, hl = down ? wrapA(l.hb + PI) : l.ha, hh = down ? l.ha : wrapA(l.hb + PI), lead = l.mend ? 0.2 : hypot(A[0] - B[0], A[1] - B[1]) < 9 ? -2.5 : 2, // near neighbours are looked at from a little inside
      a = [lo[0] + sin(hl) * lead, lo[1] + cos(hl) * lead], b = [hi[0] + sin(hh) * lead, hi[1] + cos(hh) * lead],
      P = Form.curve(Form.ease(W.find(a, b, l, 0, 1)), 0.5), H = P.map(p => W.land(p[0], p[1])), parts = [], climbs = [], pts = [];
    let from = lo;
    const road = (p, q) => {
      if (hypot(p[0] - q[0], p[1] - q[1]) < 0.8) return pts.push(p, q);
      const c = Form.curve(Form.ease(W.find(p, q, l)), 1.7);
      c[0] = p.slice(0, 2);
      c[c.length - 1] = q.slice(0, 2);
      const r = Form.profile(c, p[2], q[2], l.main ? 0.4 : 0.55, W);
      r.len = r.reduce((s, v, i) => (i ? s + hypot(v[0] - r[i - 1][0], v[1] - r[i - 1][1]) : 0), 0);
      if (r.slope > 0.72 || Form.knot(r, l.w)) return false;
      r.cut = [p !== lo, q !== hi];
      parts.push(r);
      pts.push(...r);
      return true;
    };
    for (let i = 1; i < P.length; i++) {
      if (H[i] - H[i - 1] < 0.42) continue;
      let k = i;
      while (k + 1 < P.length && (H[k + 1] - H[k] > 0.2 || (k + 2 < P.length && H[k + 2] - H[k] > 0.8))) k++;
      const rise = H[k] - H[i - 1];
      if (rise > (l.mend ? 0.8 : 1.2)) {
        const c = this.climb(l, W, P[i - 1], P[k], H[i - 1], H[k]);
        if (c && c.foot[2] < from[2] - 1.5) (parts.length = climbs.length = pts.length = 0), (from = lo); // whatever was climbed before this was climbed for nothing
        if (!c || climbs.length > 2 || road(from, c.foot) === false) return null;
        climbs.push(c);
        pts.push(c.foot, c.top);
        from = c.top;
      }
      i = k;
    }
    if (!climbs.length || road(from, hi) === false) return null;
    if (down) pts.reverse();
    return { parts, climbs, pts };
  }
  // one step of the land, from its foot p up to its edge q
  climb(l, W, p, q, y0, y1) {
    const e = 0.8, mx = (p[0] + q[0]) / 2, mz = (p[1] + q[1]) / 2;
    let gx = W.land(mx + e, mz) - W.land(mx - e, mz), gz = W.land(mx, mz + e) - W.land(mx, mz - e);
    const g = hypot(gx, gz);
    if (g < 0.4) (gx = q[0] - p[0]), (gz = q[1] - p[1]);
    // where something leads up already, close by, this road goes to it
    const near = (e, r) => hypot(e[0] - r[0], e[1] - r[1]), up = this.decks.filter(d => d.foot && abs(d.foot[2] - y0) < 0.9 && abs(d.top[2] - y1) < 0.9 && near(d.top, q) < 8 && near(d.foot, p) < 8 + (d.o.steps ? d.len || 0 : 0)).sort((a, b) => near(a.top, q) - near(b.top, q))[0];
    if (up) return up;
    const n = hypot(gx, gz) || 1, u = gx / n, v = gz / n, rise = y1 - y0, stairs = l.main || l.stairs || (!l.mend && rise < 7.5 && this.R.chance(0.7)), w = l.main ? 1.5 : 1.15, lax = l.mend ? 1.5 : 0.6;
    for (const t of l.mend ? [0, 1.2, -1.2, 2.4, -2.4, 3.6, -3.6, 5, -5] : [0, 2.5, -2.5, 5, -5, 7.5, -7.5]) {
      // the edge, looked for along this line up the slope
      const at = s => [mx + v * t + u * s, mz - u * t + v * s];
      let s0 = -4, top = null;
      for (let s = -4; s < 5; s += 0.25) if (W.land(...at(s)) > y1 - 0.35) {
        top = s;
        break;
      }
      if (top === null || top < -3.5) continue;
      const T = at(top + 0.5), yt = W.land(...T);
      if (abs(W.land(...at(top + 1.6)) - yt) > lax || abs(yt - y1) > lax + 0.4) continue;
      if (stairs) {
        const run = (yt - y0) / 0.72, F = at(top - 0.1 - run), yf = W.land(...F), r = (yt - yf) / 0.72, G = at(top - 0.1 - r), yg = W.land(...G), kind = 'auto';
        let free = yg >= 0 && !W.within(G, l.main ? 0.6 : 1.6) && abs(yg - yf) <= 0.35 && W.inside(G) && r >= 1.2;
        for (let k = 0.5; k < r && free; k += 0.7) for (const o of [-w - 0.3, 0, w + 0.3]) if (W.land(G[0] + u * k + v * o, G[1] + v * k - u * o) > yg + k * 0.72 + (k > r - 2.2 ? 3 : 0.3)) free = false;
        for (const o of [-1, 0, 1]) if (abs(W.land(G[0] - u * 1.2 + v * o, G[1] - v * 1.2 - u * o) - yg) > 0.5) free = false;
        const head = [cm(T[0]), cm(T[1]), cm(yt)], pt = (q, y, w) => [cm(q[0]), cm(q[1]), cm(y + 0.02), w];
        if (!free) {
          // no room to come straight down: along the face of it then, from a landing that stands out from the edge
          const o = w + 0.55, on = (s, k) => [mx + v * (t + k) + u * (top - s), mz - u * (t + k) + v * (top - s)];
          for (const d of [1, -1]) {
            let r = (yt - y0) / 0.72, H = on(o, d * (r + w)), yh = W.land(...H);
            r = (yt - yh) / 0.72;
            H = on(o, d * (r + w));
            if (r < 1.5 || abs(W.land(...H) - yh) > 0.4 || yh < 0 || !W.inside(H) || W.within(on(o, (d * r) / 2), 1.6)) continue;
            let ok = true;
            for (let k = -w; k < r + w && ok; k += 0.8) for (const e of [0.2, o, o + w]) if (W.land(...on(e + 0.25, d * k)) > yt - 0.72 * max(0, k - w) - (k > r + w - 1.5 ? -0.25 : 0.35)) ok = false;
            for (const e of [o - 0.6, o + 0.6]) if (abs(W.land(...on(e, d * (r + w + 1.2))) - yh) > 0.5) ok = false;
            if (!ok) continue;
            const f = on(o, d * (r + w + 0.6)), c = {
              foot: [cm(f[0]), cm(f[1]), cm(yh)], top: head, len: r, mid: on(o, (d * r) / 2),
              o: { t: 'strip', p: [pt(on(o, -d * w), yt, w), pt(on(o, d * w), yt, w), pt(H, yh, w)], steps: true, rail: true, kind },
              more: { t: 'strip', p: [pt(on(-0.7, 0), yt, w), pt(on(o + w * 0.6, 0), yt, w)], rail: false, kind, posts: false },
            };
            if (!this.low(c.o, c.more)) return c;
          }
          continue;
        }
        const foot = [cm(G[0] - u * 0.6), cm(G[1] - v * 0.6), cm(yg)];
        const c = { foot, top: head, len: r, mid: [(G[0] + T[0]) / 2, (G[1] + T[1]) / 2], o: { t: 'strip', p: [[cm(G[0]), cm(G[1]), cm(yg + 0.02), w], [cm(at(top + 0.15)[0]), cm(at(top + 0.15)[1]), cm(yt + 0.02), w]], steps: true, rail: true, kind } };
        if (this.low(c.o)) continue;
        return c;
      }
      // a ladder: the foot of the wall, as near to the edge as there is level ground to stand on
      for (let s = top - 0.6; s > top - 3.8; s -= 0.25) {
        const F = at(s), yf = W.land(...F);
        if (yt - yf < 1.2 || abs(W.land(...at(s - 0.7)) - yf) > lax * 0.55 || yf < -0.1) continue;
        const e = at(top + 0.9), ye = W.land(...e);
        return { foot: [cm(F[0]), cm(F[1]), cm(yf)], top: [cm(e[0]), cm(e[1]), cm(ye)], len: yt - yf, mid: F, o: { t: 'ladder', x: cm(F[0]), z: cm(F[1]), yaw: mr(atan2(u, v)), y0: cm(yf), y1: cm(yt), up: true } };
      }
    }
    return null;
  }
  // would these floors run so low over or under others that nobody can stand between them?
  low(...L) {
    const points = o => {
      const out = [];
      for (let i = 1; i < o.p.length; i++) {
        const a = o.p[i - 1], b = o.p[i], n = max(1, Math.ceil(hypot(b[0] - a[0], b[1] - a[1]) / 0.9));
        for (let k = 0; k <= n; k++) out.push([lerp(a[0], b[0], k / n), lerp(a[1], b[1], k / n), lerp(a[2], b[2], k / n), a[3]]);
      }
      return out;
    }, P = L.flatMap(points);
    // two stairs may not run into each other at all; other floors may join at one height
    const steps = L.some(o => o.steps);
    return this.decks.some(({ o }) => o.t === 'strip' && points(o).some(q => P.some(p => (abs(p[2] - q[2]) > 0.5 || (steps && o.steps)) && abs(p[2] - q[2]) < 2.4 && hypot(p[0] - q[0], p[1] - q[1]) < p[3] * 0.9 + q[3])));
  }
  // how high a road lies along its line: as near to the lie of the land as one of this slope can be, midway between the highest and the lowest it could run
  static profile(P, y0, y1, T, W, f0 = 2, f1 = 2) {
    const n = P.length, s = [0];
    for (let i = 1; i < n; i++) s.push(s[i - 1] + hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
    const L = s[n - 1], u0 = min(f0, L * 0.06 * f0), u1 = min(f1, L * 0.06 * f1), m = max(T, (1.02 * abs(y1 - y0)) / max(0.5, L - u0 - u1)),
      g = P.map((p, i) => {
        const lo = max(0.12, y0 - m * max(0, s[i] - u0), y1 - m * max(0, L - u1 - s[i])), hi = min(y0 + m * max(0, s[i] - u0), y1 + m * max(0, L - u1 - s[i]));
        return clamp(W.land(p[0], p[1]), lo, max(lo, hi));
      }),
      out = P.map((p, i) => {
        let u = 1e9, v = -1e9;
        for (let k = 0; k < n; k++) {
          const d = m * abs(s[i] - s[k]);
          u = min(u, g[k] + d);
          v = max(v, g[k] - d);
        }
        return [cm(p[0]), cm(p[1]), cm(i === 0 ? y0 : i === n - 1 ? y1 : (u + v) / 2)];
      });
    out.slope = n > 1 ? m : 0;
    return out;
  }
  // the points of a found path, drawn gently straight between its ends
  static ease(P) {
    for (let k = 0; k < 3; k++) {
      const q = P.map(p => p.slice());
      for (let i = 2; i + 2 < P.length; i++) for (const c of [0, 1]) P[i][c] = q[i][c] * 0.5 + (q[i - 1][c] + q[i + 1][c]) * 0.25;
    }
    return P.filter((p, i) => i < 2 || i > P.length - 3 || i % 2 === 0);
  }
  // a bridge from one end to the other: a road as far as the land goes with it, then a floor over whatever falls away, then a road again
  span(l, W) {
    const A = this.end(l.a, l.ha, 1), B = this.end(l.b, l.hb, -1), L = hypot(A[0] - B[0], A[1] - B[1]), n = max(4, Math.round(L / 0.8)), at = t => [lerp(A[0], B[0], t), lerp(A[1], B[1], t), lerp(A[2], B[2], t)];
    let i0 = -1, i1 = -1;
    for (let i = 0; i <= n; i++) {
      const p = at(i / n);
      if (W.land(p[0], p[1]) < p[2] - 0.7) {
        if (i0 < 0) i0 = i;
        i1 = i;
      }
    }
    l.parts = [];
    l.len = L;
    l.slope = abs(A[2] - B[2]) / L;
    if (i0 < 0) {
      l.parts.push(Form.profile(Form.curve([A.slice(0, 2), B.slice(0, 2)], 1.7), A[2], B[2], 0.5, W));
      l.pts = l.parts[0];
      return;
    }
    const t0 = max(0, i0 / n - 1.1 / L), t1 = min(1, i1 / n + 1.1 / L), P = at(t0), Q = at(t1), D = (t1 - t0) * L, m = max(2, Math.round(D / 3.2)), kind = l.of || 'auto', sag = l.sag || 0,
      side = [(Q[1] - P[1]) / D, -(Q[0] - P[0]) / D], bow = (l.bow || 0) * D, line = [];
    for (let i = 0; i <= m; i++) {
      const u = i / m, k = 4 * u * (1 - u), p = at(lerp(t0, t1, u));
      line.push([cm(p[0] + side[0] * bow * k), cm(p[1] + side[1] * bow * k), cm(p[2] - sag * D * k + 0.02), l.w]);
    }
    if (t0 * L > 1.5) l.parts.push(Form.profile(Form.curve([A.slice(0, 2), P.slice(0, 2)], 1.7), A[2], P[2], 0.5, W));
    if ((1 - t1) * L > 1.5) l.parts.push(Form.profile(Form.curve([Q.slice(0, 2), B.slice(0, 2)], 1.7), Q[2], B[2], 0.5, W));
    l.pts = [A, ...line.map(p => p.slice(0, 3)), B];
    this.decks.push({ mid: line[m >> 1].slice(0, 2), len: D, link: l, o: { t: 'strip', p: line, kind, rail: l.rail === undefined ? this.R.pick([true, true, 0.7]) : l.rail, posts: l.posts === undefined ? kind !== 'rope' : l.posts, name: l.name, frail: l.frail } });
    W.tread({ parts: l.parts, w: l.w });
    W.shade(this.decks[this.decks.length - 1].o);
  }
  // a floor that no way has been found to, not even by way of others, is not there at all
  strand(air) {
    const on = new Set(this.places.filter(p => !p.lift).concat(this.ports));
    for (let more = true; more; ) {
      more = false;
      for (const l of air) if (l.ok && on.has(l.a) !== on.has(l.b)) on.add(l.a).add(l.b), (more = true);
    }
    for (const p of this.places) {
      if (!p.lift || on.has(p)) continue;
      p.lost = true;
      this.decks = this.decks.filter(d => d.own !== p && !(d.link && (d.link.a === p || d.link.b === p)));
    }
  }
  // no table is a plain round: one or two smaller ones have grown together with it, a step lower, wherever nothing is in their way
  lobes(W) {
    for (const p of this.places.slice()) if (p.table && p.r && !p.lost && !p.over) {
      const R = new Chance(gmix(this.rec.s, 660 + p.n)), n = R.int(1, 3);
      for (let i = 0, k = 0; i < n && k < 26; k++) {
        const r = R.rnd(3.4, 5.6), a = R.rnd(TAU), d = p.r + r * R.rnd(0.25, 0.5), x = cm(p.x + sin(a) * d), z = cm(p.z + cos(a) * d), y = cm(p.y - R.rnd(0.24, 0.34));
        if (polyD(this.edge, x, z) > -r - 6 || this.ports.some(q => hypot(q.x - x, q.z - z) < r + 7) || (this.keep || []).some(l => segD(...this.local(x, z), l[0], l[1], l[2], l[3]) < r + l[4])) continue;
        if (this.places.some(q => q !== p && q.r && abs(q.y - y) < (q.small ? 5 : 40) && hypot(q.x - x, q.z - z) < q.r + r + 1.6)) continue;
        let high = false;
        for (let j = 0; j < 7 && !high; j++) high = W.land(x + sin(j) * (j ? r : 0), z + cos(j) * (j ? r : 0)) > y - 4.4;
        // nothing that leads up here, or passes, may end up under it
        if (high || this.decks.some(({ own, foot, o }) => o !== p.floor.o && ((foot && hypot(foot[0] - x, foot[1] - z) < r + 2.4) || (o.t === 'strip' ? o.p.some((q, m) => m && segD(x, z, o.p[m - 1][0], o.p[m - 1][1], q[0], q[1]) < r + q[3] + 0.5) : o.t === 'ladder' ? hypot(o.x - x, o.z - z) < r + 1.6 : hypot(o.x - x, o.z - z) < (o.r || 2) + r + (o.kind === 'table' && o.lobe === p.n ? -0.5 : 1.2))))) continue;
        this.decks.push({ mid: [x, z], own: p, o: { t: 'slab', x, z, y, r: cm(r), kind: 'table', legs: [], rail: 0, name: 'table', lobe: p.n } });
        i++;
      }
    }
  }
  // To or from a floor that stands on legs. From floor to floor a gangway, with steps where it climbs; down to the ground a stair wherever there is room for one,
  // straight out, along the edge or round it, and a ladder where there is none. What is left of the way over the ground is a road like any other
  hang(l, W) {
    for (const _ of this.hanging(l, W));
  }
  *hanging(l, W) {
    const up = l.a.lift && (!l.b.lift || l.a.y >= l.b.y) ? l.a : l.b, lo = up === l.a ? l.b : l.a, h = up === l.a ? l.ha : wrapA(l.hb + PI), k = up === l.a ? wrapA(l.hb + PI) : l.ha;
    l.parts = [];
    l.climbs = [];
    l.slope = 0;
    const T = this.end(up, h, 1), w = min(l.w, 1.35);
    if (!lo.lift && lo.r && abs(lo.y - up.y) < min(3, 0.4 * (hypot(lo.x - up.x, lo.z - up.z) - lo.r - up.r))) {
      l.w = min(l.w, 1.5);
      l.sag = hypot(lo.x - up.x, lo.z - up.z) > lo.r + up.r + 9 ? 0.03 : 0;
      return void this.span(l, W);
    }
    if (l.rung && lo.lift) {
      // up from the table beneath to the one that has grown out over its edge
      const c = atan2(lo.x - up.x, lo.z - up.z);
      for (const t of [0, 0.4, -0.4, 0.8, -0.8, 1.2, -1.2, 1.6, -1.6]) {
        const a = c + t, x = up.x + sin(a) * (up.r + 1.95), z = up.z + cos(a) * (up.r + 1.95);
        if (hypot(x - lo.x, z - lo.z) > lo.r - 0.9 || (lo.legs || []).some(g => hypot(g[0] - x, g[1] - z) < g[2] + 1.2)) continue;
        this.rung([x, z], [-sin(a), -cos(a)], lo.y, up.y, l, up, true);
        l.pts = [T, [x, z, lo.y]];
        l.len = 2;
        return void this.turnTo(l, up, a);
      }
      l.pts = [T, this.end(lo, k, 1)];
      return;
    }
    if (lo.lift) {
      const B = this.end(lo, k, 1), L = hypot(T[0] - B[0], T[1] - B[1]) || 1, s = abs(T[2] - B[2]) / L;
      l.len = L;
      l.pts = [T, B];
      if (s < 0.8) return void this.gang(T, B, l, s);
      // too near below: a ladder from floor to floor
      const u = (B[0] - T[0]) / L, v = (B[1] - T[1]) / L;
      this.rung([T[0] + u * 0.7, T[1] + v * 0.7], [-u, -v], B[2], T[2], l, undefined, true);
      return;
    }
    // down to the ground
    const E = this.end(lo, k, 1), y = T[2], free = pts => pts.every(q => {
      if (!W.inside(q)) return false;
      for (const o of [-1, 1]) if (W.land(q[0] + q[3] * o, q[1] + q[4] * o) > q[2] - (q[5] ? 0.35 : 2.4) && !q[5]) return false;
      return !this.places.some(p => p.r && p !== up && p !== lo && hypot(p.x - q[0], p.z - q[1]) < p.r + 1.6 && abs(p.y - q[2]) < 4.4) && !this.decks.some(d => d.o.t === 'strip' && d.o.p.some((a, i) => i && segD(q[0], q[1], d.o.p[i - 1][0], d.o.p[i - 1][1], a[0], a[1]) < a[3] + (d.own === up ? w + 0.1 : 1.6) && abs(a[2] - q[2]) < 3.4)); // nor do two stairs of one table run through each other
    });
    yield;
    let best = null;
    for (const t of [0, 0.5, -0.5, 1, -1, 1.6, -1.6, 2.3, -2.3, 3.1]) for (const turn of [0, 1, -1]) {
      const a = h + t, ex = up.x + sin(a) * (up.r + 0.35), ez = up.z + cos(a) * (up.r + 0.35), b = turn ? a + (turn * PI) / 2 : a, u = sin(b), v = cos(b), off = turn ? [sin(a) * (w + 0.75), cos(a) * (w + 0.75)] : [0, 0], at = s => [ex + off[0] + u * s, ez + off[1] + v * s];
      // where the stair meets the land
      let run = 0;
      for (let i = 0; i < 6; i++) run = clamp((y - W.land(...at(run))) / 0.72, 1.5, 18);
      const F = at(run), yf = W.land(...F);
      if (abs(y - run * 0.72 - yf) > 0.35 || yf < 0.05 || abs(W.land(...at(run + 1.6)) - yf) > 0.6) continue;
      const pts = [];
      for (let s = 0.8; s <= run + 1.2; s += 1.1) pts.push([...at(s), y - 0.72 * min(s, run), v * w, -u * w, s > run - 3.6]);
      if (!free(pts)) continue;
      const c = hypot(F[0] - E[0], F[1] - E[1]) + abs(t) * 2 + (turn ? 1.5 : 0) + run * 0.3;
      if (!best || c < best.c) best = { c, F, yf, line: [...(turn ? [[ex - sin(a) * 0.6, ez - cos(a) * 0.6, y], [ex + off[0], ez + off[1], y]] : [[ex - sin(a) * 0.6, ez - cos(a) * 0.6, y], [ex, ez, y]]), [...F, yf]], turn, head: [u, v] };
    }
    if (best) {
      const q = best.line.map(p => [cm(p[0]), cm(p[1]), cm(p[2] + 0.02), w]);
      // round the corner first, if it leaves along the edge
      if (best.turn) this.decks.push({ mid: q[0].slice(0, 2), own: up, o: { t: 'strip', p: [q[0], [cm(q[1][0] + best.head[0] * w), cm(q[1][1] + best.head[1] * w), q[1][2], w]], kind: 'auto', rail: false, posts: false } });
      const top = best.turn ? [q[1][0] - best.head[0] * w, q[1][1] - best.head[1] * w, q[1][2], w] : q[0];
      this.decks.push({ mid: best.F.slice(), len: 1, foot: [cm(best.F[0] + best.head[0] * 0.8), cm(best.F[1] + best.head[1] * 0.8), cm(best.yf)], top: [up.x, up.z, up.y], own: up, o: { t: 'strip', p: [top, q[1], q[2]], kind: 'auto', steps: true, rail: true } });
      l.foot = [cm(best.F[0] + best.head[0] * 1.2), cm(best.F[1] + best.head[1] * 1.2), cm(best.yf)];
      this.turnTo(l, up, atan2(best.line[1][0] - up.x, best.line[1][1] - up.z));
    } else {
      // a ladder up its side, where there is ground to stand on
      for (const t of [0, 0.6, -0.6, 1.2, -1.2, 1.9, -1.9, 2.6, -2.6, 3.1]) {
        const a = h + t, x = up.x + sin(a) * (up.r + 1.25), z = up.z + cos(a) * (up.r + 1.25), g = W.land(x, z);
        if (g < 0.05 || y - g < 2 || y - g > 15 || abs(W.land(x + sin(a), z + cos(a)) - g) > 0.6 || !W.inside([x, z])) continue;
        this.rung([x, z], [-sin(a), -cos(a)], g, y, l, up);
        l.foot = [cm(x + sin(a) * 0.8), cm(z + cos(a) * 0.8), cm(g)];
        this.turnTo(l, up, a);
        break;
      }
      if (!l.foot) return void (l.pts = [T, E]);
    }
    // the rest of the way
    const r = { ...l, kind: 'road', a: l.foot, b: lo, via: [], mend: false, main: false, w: min(l.w, 1.8), parts: [] };
    if (hypot(l.foot[0] - E[0], l.foot[1] - E[1]) > 1.5) {
      r.ha = atan2(E[0] - l.foot[0], E[1] - l.foot[1]);
      r.hb = lo.port ? wrapA(lo.yaw + PI) : lo.r ? wrapA(k + PI) : r.ha;
      yield;
      yield* this.tracing(r, W);
      l.parts = r.slope < 0.75 ? r.parts : [];
    }
    l.pts = l.parts.length ? l.parts.flat() : [l.foot, E];
    l.len = hypot(l.foot[0] - E[0], l.foot[1] - E[1]);
  }
  // where a way really leaves a place
  turnTo(l, p, a) {
    if (l.a === p) l.ha = wrapA(a);
    else l.hb = wrapA(a + PI);
  }
  // a gangway between two floors
  gang(T, B, l, s) {
    const L = hypot(T[0] - B[0], T[1] - B[1]) || 1, u = (B[0] - T[0]) / L, v = (B[1] - T[1]) / L, m = max(1, Math.round(L / 3.4)), p = [], long = L > 9 && s < 0.3, sag = long ? 0.045 * L : 0, w = min(l.w, long ? 1.15 : 1.4);
    for (let i = 0; i <= m; i++) {
      const t = lerp(-0.45, L + 0.45, i / m), k = sat(t / L);
      p.push([cm(T[0] + u * t), cm(T[1] + v * t), cm(lerp(T[2], B[2], k) - sag * 4 * k * (1 - k) + 0.02), w]);
    }
    this.decks.push({ mid: p[p.length >> 1].slice(0, 2), len: L, link: l, o: { t: 'strip', p, kind: long ? 'rope' : 'auto', steps: s > 0.34, rail: long ? 0.85 : s > 0.34 ? true : this.R.pick([true, 0.7, 0.45]), posts: false, frail: long && this.R.chance(0.22) ? 0.3 : undefined } });
  }
  // on: its foot stands on a floor, which whoever builds it may not know, as it belongs to another place
  rung(p, d, y0, y1, l, own, on) {
    this.decks.push({ mid: [cm(p[0]), cm(p[1])], own, foot: [cm(p[0]), cm(p[1]), cm(y0)], top: [cm(p[0] + d[0] * 1.9), cm(p[1] + d[1] * 1.9), cm(y1)], o: { t: 'ladder', ...(on ? { on: true } : {}), x: cm(p[0]), z: cm(p[1]), yaw: mr(atan2(d[0], d[1])), y0: cm(y0), y1: cm(y1), up: true } });
    l.climbs.push(1);
  }
  // a floor on its own legs, in the form's space and the world's heights: a landing, a platform round a trunk, a roof
  slab(x, z, r, y, o = {}) {
    const [wx, wz] = this.world(x, z), d = { mid: [wx, wz], o: { t: 'slab', x: cm(wx), z: cm(wz), y: cm(y), ...(Array.isArray(r) ? { w: r[0], d: r[1] } : { r }), kind: 'auto', rail: true, ...o, yaw: (o.yaw || 0) + this.yaw } };
    this.decks.push(d);
    return d;
  }
  // a strip of floor through points [x, z, y] of the form
  deck(pts, w, o = {}) {
    const p = pts.map(q => {
      const [x, z] = this.world(q[0], q[1]);
      return [cm(x), cm(z), cm(q[2]), q[3] || w];
    }), d = { mid: p[p.length >> 1].slice(0, 2), o: { t: 'strip', p, kind: 'auto', rail: true, ...o } };
    this.decks.push(d);
    return d;
  }
  // from the floor at y0 to the one at y1, the wall on the far side of a (heading in the form's space)
  ladder(x, z, a, y0, y1, o = {}) {
    const [wx, wz] = this.world(x, z), h = a + this.yaw, d = { mid: [wx, wz], foot: [cm(wx - sin(h) * 0.4), cm(wz - cos(h) * 0.4), y0], top: [cm(wx + sin(h) * 1.1), cm(wz + cos(h) * 1.1), y1], o: { t: 'ladder', x: cm(wx), z: cm(wz), yaw: mr(h), y0: cm(y0), y1: cm(y1), up: true, ...o } };
    this.decks.push(d);
    return d;
  }
  // the floors that are built with a place: those that stand on its land
  worksOf(p) {
    return this.decks.filter(d => (d.own || this.placeAt(...d.mid)) === p).map(d => d.o);
  }
  // does it stand beneath a great table, and is too tall for that?
  roofed(p) {
    if (p.at !== undefined && p.at < 3 && !p.air) return false;
    const h = p.k.h * p.s;
    return h > 1.4 && this.decks.some(({ o }) => o.kind === 'table' && p.gy < o.y - 2 && p.gy + h > o.y - 1.5 && hypot(p.wx - o.x, p.wz - o.z) < o.r + min(1.5, (p.k.r || 0.5) * p.s * 0.7));
  }
  barred(p) {
    const lo = p.gy - 0.6, top = p.gy + p.k.h * p.s;
    return this.decks.some(d => {
      const c = Clearance.of(d);
      return c && p.block.some(b => c.bars(b[0], b[1], b[2], lo, top));
    });
  }
  placeAt(x, z) {
    let best = null, b = 1e18;
    for (const p of this.places) {
      const d = (p.x - x) ** 2 + (p.z - z) ** 2 - p.r * p.r;
      if (d < b) (b = d), (best = p);
    }
    return best;
  }
  // a smooth line through points, a step a point
  static curve(P, step) {
    const out = [P[0]];
    for (let i = 1; i < P.length; i++) {
      const p0 = P[max(0, i - 2)], p1 = P[i - 1], p2 = P[i], p3 = P[min(P.length - 1, i + 1)], l = hypot(p2[0] - p1[0], p2[1] - p1[1]), n = max(1, Math.round(l / step)),
        m1 = [(p2[0] - p0[0]) * 0.5, (p2[1] - p0[1]) * 0.5],
        m2 = [(p3[0] - p1[0]) * 0.5, (p3[1] - p1[1]) * 0.5],
        k1 = min(1, l / (hypot(...m1) || 1)), k2 = min(1, l / (hypot(...m2) || 1));
      for (let j = 1; j <= n; j++) {
        const u = j / n, a = 2 * u ** 3 - 3 * u * u + 1, b = u ** 3 - 2 * u * u + u, c = -2 * u ** 3 + 3 * u * u, d = u ** 3 - u * u;
        out.push([a * p1[0] + b * m1[0] * k1 + c * p2[0] + d * m2[0] * k2, a * p1[1] + b * m1[1] * k1 + c * p2[1] + d * m2[1] * k2]);
      }
    }
    return out;
  }
}

const ROUND_X = [1, -1, 0, 0, 1, 1, -1, -1], ROUND_Z = [0, 0, 1, -1, 1, -1, 1, -1];
// ───── how roads find their way: over a coarse grid of the form's land, along the level if they can, round what lies in the way
// Goes up whenever a plan (Forms) would set its places elsewhere than before. What differs asks for F.rev, so that every country already saved stays as it was. 1: 0.10, 2: 0.10.1 and 0.10.2, 3: floors of their own (lofts)
Form.LAID = 3;
class Paths {
  constructor(F, slow) {
    const g = (this.g = 3), h = F.S * 0.62, n = (this.n = Math.ceil((2 * h) / g) + 1), x0 = (this.x0 = F.X - h), z0 = (this.z0 = F.Z - h), P = (this.P = F.M.terra.patch(x0, z0, x0 + 2 * h, z0 + 2 * h, F));
    const H = (this.H = new Float32Array(n * n)), C = (this.C = new Float32Array(n * n).fill(1)), cell = Lay.poly(F.L, F.L.cells[F.cell]);
    this.F = F;
    this.off = new Uint8Array(n * n);
    this.laid = [];
    this.best = new Float64Array(n * n); // no rounding: a cost that comes back a hair smaller than it went in would be taken for a better way
    this.from = new Int32Array(n * n);
    this.zone = new Int16Array(n * n).fill(-1);
    for (const p of F.places) if (p.r && !p.lift) this.each(p.x, p.z, p.r + 1, o => (this.zone[o] = p.n));
    for (const p of F.places) for (const l of p.legs || []) this.each(l[0], l[1], l[2] + 1.9, o => (this.C[o] = max(this.C[o], 30)));
    this.cell = cell;
    if (!slow) for (const _ of this.fill());
  }
  // the lie of the land, asked for once
  *fill() {
    const { g, n, x0, z0, P, H, C, cell } = this;
    for (let j = 0; j < n; j++) {
      if (j % 9 === 8) yield;
      for (let i = 0; i < n; i++) {
        const x = x0 + i * g, z = z0 + j * g, o = j * n + i;
        let rim = 1e9;
        cell.forEach((a, k) => {
          const b = cell[(k + 1) % cell.length], l = hypot(b[0] - a[0], b[1] - a[1]) || 1;
          rim = min(rim, ((b[0] - a[0]) * (z - a[1]) - (b[1] - a[1]) * (x - a[0])) / l);
        });
        H[o] = rim > -6 ? P.land(x, z) : DEEP2;
        C[o] = rim < 3 ? 9 : H[o] < -0.35 ? 7 : 1; // not along the border, and not through water if it can be helped
      }
    }
    // the roads over the borders lie already
    for (const p of P.passes) this.tread({ parts: [p.pts], w: p.w });
  }
  // ground a road shall keep away from while it is being found, but for the neighbourhood of one point. Nothing: all of it free again
  keepOff(P, r, but) {
    if (!P) this.off.fill(0);
    else for (const p of P) if (hypot(p[0] - but[0], p[1] - but[1]) > r + 1.5) this.each(p[0], p[1], r, o => (this.off[o] = 1));
  }
  each(x, z, r, f) {
    const { g, n } = this;
    for (let j = max(0, Math.ceil((z - r - this.z0) / g)); j <= min(n - 1, floor((z + r - this.z0) / g)); j++)
      for (let i = max(0, Math.ceil((x - r - this.x0) / g)); i <= min(n - 1, floor((x + r - this.x0) / g)); i++) if (hypot(this.x0 + i * g - x, this.z0 + j * g - z) <= r) f(j * n + i);
  }
  land(x, z) {
    return this.P.land(x, z);
  }
  // the land with whatever the form has laid since
  renew() {
    const h = this.F.S * 0.62;
    this.P = this.F.M.terra.patch(this.x0, this.z0, this.x0 + 2 * h, this.z0 + 2 * h, this.F);
  }
  // nobody lays a road over the foot of a ladder
  guard(c) {
    for (const p of [c.foot, c.top, c.mid]) if (p) this.each(p[0], p[1], 2.8, o => (this.C[o] = max(this.C[o], 14)));
  }
  // nor where a floor hangs so low over the land that he would knock his head
  shade(o) {
    if (o.t !== 'strip') return;
    for (let i = 1; i < o.p.length; i++) {
      const a = o.p[i - 1], b = o.p[i], n = max(1, Math.ceil(hypot(b[0] - a[0], b[1] - a[1]) / 1.5));
      for (let k = 0; k <= n; k++) {
        const y = lerp(a[2], b[2], k / n);
        this.each(lerp(a[0], b[0], k / n), lerp(a[1], b[1], k / n), a[3] + 1.6, c => y - this.H[c] > 0.7 && y - this.H[c] < 2.8 && (this.C[c] = max(this.C[c], 14)));
      }
    }
  }
  at(p) {
    return clamp(round((p[1] - this.z0) / this.g), 0, this.n - 1) * this.n + clamp(round((p[0] - this.x0) / this.g), 0, this.n - 1);
  }
  // what a road would have to pay to come by here
  toll(q, l, y0, y1) {
    const o = this.at(q), h = this.H[o], z = this.zone[o];
    return (this.C[o] > 1 ? 60 : 0) + (z >= 0 && z !== l.a.n && z !== l.b.n ? 40 : 0) + 4 * max(0, min(y0, y1) - 1 - h, h - max(y0, y1) - 1);
  }
  // other roads are good to join, and a road once made is level ground
  tread(l) {
    for (const P of l.parts) for (const p of P) {
      this.each(p[0], p[1], l.w + 2.2, o => (this.H[o] = p[2]));
      this.each(p[0], p[1], 1.6, o => (this.C[o] = min(this.C[o], 0.55)));
    }
    this.laid.push(l);
  }
  // how high another road lies here, NaN if there is none
  road(x, z) {
    let best = NaN, near = -0.5;
    for (const l of this.laid) for (const P of l.parts) {
      for (let i = 1; i < P.length; i++) {
        const a = P[i - 1], b = P[i], bx = b[0] - a[0], bz = b[1] - a[1], t = sat(((x - a[0]) * bx + (z - a[1]) * bz) / (bx * bx + bz * bz || 1)), d = hypot(x - a[0] - bx * t, z - a[1] - bz * t) - l.w;
        if (d < near) (near = d), (best = cm(a[2] + (b[2] - a[2]) * t));
      }
    }
    return best;
  }
  // well inside somebody's place?
  within(p, d) {
    return this.F.places.some(q => hypot(q.x - p[0], q.z - p[1]) < q.r - d);
  }
  inside(p) {
    return this.C[this.at(p)] < 8;
  }
  find(p, q, l, shy, climb) {
    const { g, n, H, C, best, from, zone } = this, a = this.at(p), b = this.at(q), own0 = l.a.n, own1 = l.b.n, bi = b % n, bj = (b - bi) / n;
    this.held = 0;
    this.hold(0, a);
    best.fill(1e9);
    best[a] = 0;
    from[a] = -1;
    while (this.held) {
      const f = this.hk[0], o = this.take(), i = o % n, j = (o - i) / n, c = best[o];
      if (o === b) break;
      if (f > c + 0.55 * g * hypot(i - bi, j - bj) + 1e-3) continue;
      for (let e = 0; e < 8; e++) {
        const x = i + ROUND_X[e], z = j + ROUND_Z[e], d = e < 4 ? 1 : 1.414;
        if (x < 0 || z < 0 || x >= n || z >= n) continue;
        const t = z * n + x, h = abs(H[t] - H[o]), k = c + d * g * (shy && C[t] < 1 ? 12 : C[t]) * (zone[t] < 0 ? 1 : zone[t] === own0 || zone[t] === own1 ? 2.5 : l.mend ? 40 : 24) * (this.off[t] ? 9 : 1) + 1.5 * h + (climb ? 0.6 : 9) * max(0, h - 0.4 * d * g);
        if (k >= best[t]) continue;
        best[t] = k;
        from[t] = o;
        this.hold(k + 0.55 * g * hypot(x - bi, z - bj), t);
      }
    }
    const out = [];
    for (let o = b; o >= 0; o = from[o]) out.push([this.x0 + (o % n) * g, this.z0 + floor(o / n) * g]);
    out.reverse();
    if (out.length < 2) return [p.slice(), q.slice()];
    out[0] = p.slice();
    out[out.length - 1] = q.slice();
    return out;
  }
  // the same heap as below, in two flat lists: hundreds of thousands go through it for one form
  hold(k, o) {
    if (!this.hk || this.held === this.hk.length) {
      const K = this.hk, O = this.ho, m = K ? K.length * 2 : 1024;
      this.hk = new Float64Array(m);
      this.ho = new Int32Array(m);
      if (K) this.hk.set(K), this.ho.set(O);
    }
    const K = this.hk, O = this.ho;
    let i = this.held++;
    while (i) {
      const p = (i - 1) >> 1;
      if (K[p] <= k) break;
      K[i] = K[p];
      O[i] = O[p];
      i = p;
    }
    K[i] = k;
    O[i] = o;
  }
  take() {
    const K = this.hk, O = this.ho, top = O[0], n = --this.held, k = K[n], o = O[n];
    if (!n) return top;
    let i = 0;
    for (;;) {
      let c = 2 * i + 1;
      if (c >= n) break;
      if (c + 1 < n && K[c + 1] < K[c]) c++;
      if (K[c] >= k) break;
      K[i] = K[c];
      O[i] = O[c];
      i = c;
    }
    K[i] = k;
    O[i] = o;
    return top;
  }
  static push(h, v) {
    let i = h.length;
    h.push(v);
    while (i) {
      const p = (i - 1) >> 1;
      if (h[p][0] <= v[0]) break;
      h[i] = h[p];
      i = p;
    }
    h[i] = v;
  }
  static pop(h) {
    const top = h[0], v = h.pop(), n = h.length;
    if (!n) return top;
    let i = 0;
    for (;;) {
      let c = 2 * i + 1;
      if (c >= n) break;
      if (c + 1 < n && h[c + 1][0] < h[c][0]) c++;
      if (h[c][0] >= v[0]) break;
      h[i] = h[c];
      i = c;
    }
    h[i] = v;
    return top;
  }
}

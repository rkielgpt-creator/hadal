// ───────────────────────── a country: one region as open land made of great forms, decided piece by piece as the light comes near ─────────────────────────
// The lay (lay.js) is known from the seed: where each piece will lie, how high, and the roads over their borders. What a piece *is* (forms.js), and which
// places it holds, is decided when the player comes near, by what he has seen lately and how he is. Decided once, it never changes.
// To the rest of the game it looks like a Realm: nodes with doors. A node is one place with the land nearest to it.
const WILD_MOST = 2300; // square metres of land one place may look after before a wild one is set beside it

class Country {
  constructor(id, seed, saved) {
    this.id = id;
    this.v = 2;
    this.def = Regions.get(id);
    this.seed = (saved && saved.seed !== undefined ? saved.seed : seed) >>> 0;
    this.nodes = [];
    this.forms = []; // in the order they were decided
    this.at_ = []; // cell -> form
    this.axis = this.def.axis || 0;
    if (saved && saved.slots) this.slots = saved.slots;
    else Realm.prototype.plan.call(this);
    this.lay = saved && saved.lay ? Country.unpack(saved.lay) : Lay.make(this.seed, this.def, this.slots);
    const b = this.def.base;
    if (b) {
      const o = Realm.prototype.door({ ...b.door });
      this.lay.start = { x: o.ex - o.ux * 2, z: o.ez - o.uz * 2, y: o.y, yaw: o.yaw, w: o.w };
    }
    this.terra = new Terra(this.lay, this);
    if (saved && saved.forms) this.adopt(saved);
    else this.begin();
  }
  begin() {
    this.light(0);
  }
  // what stands in a cell, or undefined
  form(c) {
    return this.at_[c];
  }
  // decides one cell. hurt 0..2: how badly off the player is
  light(c, hurt = 0, o = {}) {
    if (this.at_[c] || this.lay.cells[c].deep) return this.at_[c];
    const R0 = new Chance(gmix(gmix(this.seed, 4100 + c), this.forms.length));
    this.hurt = hurt;
    let F = null;
    for (let i = 0; i < 8 && !F; i++) {
      const k = (i === 0 && o.kind) || (i < 7 ? this.kind(c, R0) : 'open'), rec = { c, k, s: R0.int(1, 2e9) };
      try {
        F = new Form(this, rec);
      } catch (e) {
        if (!/^form: /.test(e.message)) throw e;
        F = null;
      }
    }
    if (!F) throw new Error('nothing fits cell ' + c + ' of ' + this.id);
    return this.stand(F);
  }
  // which kind of form: what fits the height of the land and its roads, not what lies next door, and least of all what he has just seen
  kind(c, R0) {
    const cell = this.lay.cells[c], T = this.def.forms || {},
      P = this.lay.ties.filter(t => t.pass && (t.a === c || t.b === c)), ys = P.map(t => t.y),
      q = { y: cell.y, lo: min(...ys), hi: max(...ys), ports: P.length, road: cell.road, mains: cell.slots ? cell.slots[1] : 0, last: cell.road >= 0 && cell.slots[0] + cell.slots[1] === this.slots.length },
      beside = new Set(this.lay.ties.filter(t => t.a === c || t.b === c).map(t => this.at_[t.a === c ? t.b : t.a]).filter(f => f).map(f => f.rec.k)),
      n = this.forms.map(f => f.rec.k), lately = this.lately || [];
    return R0.weigh(Object.keys(Forms.defs), k => {
      const d = Forms.defs[k], w = T[k] === undefined ? (d.region && d.region !== this.id ? 0 : d.weight === undefined ? 1 : d.weight) : T[k], fit = d.fits ? d.fits(q) : 1;
      if (q.last !== !!d.last) return 0;
      return w * fit * (beside.has(k) ? 0.02 : 1) / (1 + 2.2 * n.filter(x => x === k).length) / (lately.includes(k) ? 1.8 : 1);
    });
  }
  // its places become nodes
  stand(F) {
    F.id = this.forms.length;
    this.forms.push(F);
    this.at_[F.cell] = F;
    F.first = this.nodes.length;
    this.share(F);
    F.places.forEach(p => this.node(F, p));
    // roads between places know both their ends, and roads over borders whoever is there already
    for (const p of F.ports) {
      const G = p.to >= 0 && this.at_[p.to], l = p.doors[0];
      if (!G || !l) continue;
      const q = G.ports.find(q => q.tie === p.tie), m = q && q.doors[0];
      if (!m) continue;
      const a = (l.a === p ? l.b : l.a).id, b = (m.a === q ? m.b : m.a).id;
      if (a === undefined || b === undefined) continue;
      for (const [n, to, tie] of [[a, b, p.tie], [b, a, p.tie]]) for (const d of this.nodes[n].doors) if (d.tie === this.lay.ties.indexOf(tie)) d.to = to;
    }
    return F;
  }
  // which land belongs to which place: whatever is nearest, wide places counting for more, and wild ones where nobody is near
  share(F) {
    const cell = Lay.poly(this.lay, this.lay.cells[F.cell]), area = p => abs(p.reduce((s, a, i) => s + a[0] * p[(i + 1) % p.length][1] - p[(i + 1) % p.length][0] * a[1], 0)) / 2;
    for (let k = 0; ; k++) {
      const P = F.places;
      for (const a of P) {
        let g = cell;
        for (const b of P) if (b !== a) g = Lay.clip(g, b.x - a.x, b.z - a.z, (b.x * b.x + b.z * b.z - a.x * a.x - a.z * a.z - b.r * b.r + a.r * a.r) / 2);
        a.poly = g.map(q => [cm(q[0]), cm(q[1])]);
      }
      if (k > 14) break;
      const big = P.filter(p => p.poly.length > 2).map(p => {
        let far = 0, at = null;
        for (const q of p.poly) {
          const d = hypot(q[0] - p.x, q[1] - p.z);
          if (d > far) (far = d), (at = q);
        }
        return { p, far, at, a: area(p.poly) };
      }).filter(q => q.a > WILD_MOST || q.far > 48).sort((a, b) => b.a - a.a)[0];
      if (!big) break;
      const t = 0.56, x = lerp(big.p.x, big.at[0], t), z = lerp(big.p.z, big.at[1], t), [lx, lz] = F.local(x, z);
      F.places.push({ lx, lz, x: cm(x), z: cm(z), y: F.y, r: 0, n: P.length, doors: [], set: 'wild', wild: true, tpl: '', seed: gmix(F.rec.s, 900 + P.length) });
    }
    F.places = F.places.filter(p => p.poly.length > 2 || p.doors.length);
  }
  // a place as the rest of the game knows it
  node(F, p) {
    const t = p.tpl && Rooms.defs[p.tpl], heading = l => (l.a === p ? l.ha : wrapA(l.hb + PI)), other = l => (l.a === p ? l.b : l.a),
      inn = p.inn, out = p.outt,
      a1 = inn ? wrapA(heading(inn) + PI) : F.yaw,
      n = {
        id: this.nodes.length, form: F.id, tpl: p.tpl || '', kind: t ? t.kind : 'wild', seed: p.seed >>> 0, x: p.x, z: p.z, y: p.y, r: p.wild ? 0 : cm(p.r), set: p.set, detail: 1,
        yaw: mr(t && t.ways ? a1 + PI - (t.ways[0] * PI) / 180 : out ? heading(out) : a1), slot: p.fixed ? p.fixed.slot : -1, deep: p.fixed ? 0 : 1, from: -1, fd: 0, way: null, doors: [], far: [],
      };
    p.id = n.id;
    if (p.r) {
      const l = inn, w = l ? l.w : 2.2, x = p.x - sin(a1) * p.r, z = p.z - cos(a1) * p.r, e = l && other(l), far = l ? min(16, hypot(x - e.x, z - e.z) - (e.r || 0)) : 12;
      n.way = { a: [cm(x - sin(a1) * far), cm(z - cos(a1) * far), mr(a1)], b: [cm(x), cm(z), mr(a1)], k: 0.33, w: cm(w), y0: p.y, y1: p.y };
      if (inn && e.id !== undefined) n.from = e.id;
    }
    for (const l of p.doors) {
      if (l === inn) continue;
      const o = this.door(p, l, heading(l), other(l));
      if (l === out && l.main) o.main = true;
      n.doors.push(o);
    }
    if (inn && other(inn).port && p.fixed === undefined) n.doors.push(this.door(p, inn, heading(inn), other(inn)));
    n.hull = [[p.x, p.z, p.x, p.z, max(3, p.r)]];
    n.hull.poly = p.poly;
    let x0 = 1e9, z0 = 1e9, x1 = -1e9, z1 = -1e9;
    for (const q of p.poly) (x0 = min(x0, q[0])), (z0 = min(z0, q[1])), (x1 = max(x1, q[0])), (z1 = max(z1, q[1]));
    n.box = [x0, z0, x1, z1];
    this.nodes.push(n);
    return n;
  }
  door(p, l, yaw, e) {
    const o = Realm.prototype.door({ yaw, x: p.x + sin(yaw) * p.r, z: p.z + cos(yaw) * p.r, w: l.w, y: p.y, len: 5 });
    o.to = e.id === undefined ? -1 : e.id;
    if (e.port) o.tie = this.lay.ties.indexOf(e.tie);
    return o;
  }

  // ───── who lives in a place
  recall(r, p) {
    return { tpl: r.tpl, seed: r.seed, R: r.R };
  }
  fill(F, p) {
    const R0 = F.R.fork(700 + p.n), used = this.used(F);
    p.seed = R0.int(1, 4e9);
    if (p.fixed && p.fixed.tpl) {
      p.tpl = p.fixed.tpl;
      p.R = R0.of(Rooms.defs[p.tpl].r);
      return;
    }
    const t = this.choose(F, p, R0, used);
    p.tpl = t ? t.id : '';
    p.R = t ? min(p.r, R0.of(t.r)) : p.r;
  }
  used(F) {
    return this.nodes.map(n => n.tpl).concat(F.places.map(p => p.tpl)).filter(t => t);
  }
  static wet(t) {
    return t.wet === undefined ? (t.wet = /\bflood\(|c\.level/.test(String(t.build)) || (t.level && t.level[1] < 0.4)) : t.wet;
  }
  choose(F, p, R0, used) {
    const here = Object.values(Rooms.defs).filter(d => (d.region === this.id || d.region === '*') && !d.anchor), want = p.want || KINDS, doors = p.doors.length;
    if (p.spot) {
      const l = here.filter(d => d.kind === 'spot' && (p.spot === true || d.spot === p.spot || d.id.endsWith('.' + p.spot)));
      return R0.weigh(l, d => (d.weight || 1) / (1 + 3 * used.filter(u => u === d.id).length));
    }
    const l = here.filter(d => KINDS.includes(d.kind) && want.includes(d.kind) && (typeof d.r === 'number' ? d.r : d.r[0]) <= p.r + 0.3 && (!Country.wet(d) || p.y < 0.9));
    return R0.weigh(l, d => (d.weight || 1) * (d.region === '*' ? 0.2 : 1) * (this.def.rooms && this.def.rooms[d.kind] !== undefined ? this.def.rooms[d.kind] : 1) / (1 + 40 * used.filter(u => u === d.id).length) * (d.exits && (doors - 1 < d.exits[0] || doors - 1 > d.exits[1]) ? 0.4 : 1));
  }

  // ───── the face it shares with a Realm
  front() {
    return null;
  }
  route() {
    return null;
  }
  adopt(s) {
    for (const r of s.forms) this.stand(new Form(this, r));
  }
  save() {
    return { v: 2, seed: this.seed, slots: this.slots, lay: Country.pack(this.lay), forms: this.forms.map(f => f.rec) };
  }
  static pack(L) {
    return { ...L, start: undefined };
  }
  static unpack(L) {
    return L;
  }
}

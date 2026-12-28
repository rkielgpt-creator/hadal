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
    this.salt = gmix(this.seed, gname(id)); // so that two regions of one seed are two countries
    this.lay = saved && saved.lay ? Country.unpack(saved.lay) : Lay.make(this.salt, this.def, this.slots);
    const decided = new Set(((saved && saved.forms) || []).map(f => f.c));
    Climes.lay(this, decided); // which landscape lies where
    Lay.holds(this.lay, this.salt, decided); // and the ways down
    const b = this.def.base;
    if (b) {
      const o = Realm.prototype.door({ ...b.door });
      this.lay.start = { x: o.ex - o.ux * 2, z: o.ez - o.uz * 2, y: o.y, yaw: o.yaw, w: o.w };
      // ground made by hand comes before the first form. It is a node like any other, but nothing of it is ever built or changed
      Realm.prototype.add.call(this, { tpl: '', kind: 'base', seed: 1, x: b.x, z: b.z, yaw: 0, r: b.r, y: 0, slot: -1, from: -1, fd: 0, way: null, hull: b.hull, far: [], doors: [Realm.prototype.door({ ...b.door, main: true })] });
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
    const g = this.lighten(c, hurt, o);
    for (;;) {
      const r = g.next();
      if (r.done) return r.value;
    }
  }
  // the same a little at a time, for whoever must not hold up a picture. Null if another piece was decided meanwhile: then it has to be asked again
  *lighten(c, hurt = 0, o = {}) {
    if (this.at_[c] || this.lay.cells[c].deep) return this.at_[c];
    const count = this.forms.length, R0 = new Chance(gmix(gmix(this.salt, 4100 + c), count)), no = {}; // no: how often a kind of form would not go here
    let F = null;
    for (let i = 0; i < 24 && !F; i++) {
      const k = o.kind || (c === 0 && i > 15 ? 'landing' : this.kind(c, R0, no)), rec = { c, k, s: R0.int(1, 2e9), v: Form.LAID };
      this.hurt = hurt;
      try {
        F = new Form(this, rec, true);
        yield* F.route();
        this.share(F); // whether everybody gets some land
      } catch (e) {
        if (!/^form: /.test(e.message)) throw e;
        F = null;
        no[k] = (no[k] || 0) + 1;
      }
      yield;
    }
    if (this.at_[c] || this.forms.length !== count) return this.at_[c] || null;
    if (!F) throw new Error('nothing fits cell ' + c + ' of ' + this.id);
    F.rec.n = NAMES.of(this.id, F.rec.k, R0, this.forms.map(f => f.rec.n || ''));
    return this.stand(F);
  }
  // is this out in the black water, in a cell without land?
  deep(x, z) {
    let best = 1e18, d = false;
    for (const c of this.lay.cells) {
      const e = (c.x - x) ** 2 + (c.z - z) ** 2;
      if (e < best) (best = e), (d = !!c.deep);
    }
    return d;
  }
  // the next cell to decide for somebody who stands here, or -1
  dawn(x, z, sight = 54) {
    let best = -1, near = sight;
    for (const c of this.lay.cells) {
      if (c.deep || this.at_[c.n]) continue;
      if (!c.poly) c.poly = Lay.poly(this.lay, c);
      const d = polyD(c.poly, x, z);
      if (d < near) (near = d), (best = c.n);
    }
    return best;
  }
  // which kind of form: what fits the height of the land and its roads, not what lies next door, and least of all what he has just seen
  kind(c, R0, no = {}) {
    const cell = this.lay.cells[c], T = this.def.forms || {},
      P = this.lay.ties.filter(t => t.pass && (t.a === c || t.b === c)), ys = P.map(t => t.y),
      q = { y: cell.y, lo: min(...ys), hi: max(...ys), ports: P.length, road: cell.road, mains: cell.slots ? cell.slots[1] : 0, last: cell.road >= 0 && cell.slots[0] + cell.slots[1] === this.slots.length },
      beside = new Set(this.lay.ties.filter(t => t.a === c || t.b === c).map(t => this.at_[t.a === c ? t.b : t.a]).filter(f => f).map(f => f.rec.k)),
      n = this.forms.map(f => f.rec.k), lately = this.lately || [], likes = (cell.clime && typeof Climes !== 'undefined' && Climes.of(cell.clime) || {}).forms || {};
    return R0.weigh(Object.keys(Forms.defs), k => {
      const d = Forms.defs[k], w = T[k] === undefined ? (d.region && d.region !== this.id ? 0 : d.weight === undefined ? 1 : d.weight) : T[k], fit = d.fits ? d.fits(q) : 1;
      if (q.last !== !!d.last || (c === 0) !== !!d.first) return 0;
      return w * (likes[k] === undefined ? 1 : likes[k]) * max(fit, no[k] === undefined && Object.keys(no).length > 2 ? 0.1 : 0) * (beside.has(k) ? 0.001 : 1) / (1 + 4 * (no[k] || 0)) / (1 + 2.2 * n.filter(x => x === k).length) / (lately.includes(k) ? 1.8 : 1);
    });
  }
  // its places become nodes
  stand(F) {
    F.id = this.forms.length;
    this.forms.push(F);
    this.at_[F.cell] = F;
    F.first = this.nodes.length;
    if (!F.shared) this.share(F);
    F.places.forEach(p => this.node(F, p));
    this.horizon(F);
    // the road out of the ground made by hand
    const base = this.nodes[0], gate = base.kind === 'base' && F.ports.find(p => !p.tie), way = gate && gate.doors[0], next = way && (way.a === gate ? way.b : way.a);
    if (next && next.id !== undefined) (base.doors[0].to = next.id), (this.nodes[next.id].from = 0);
    // roads between places know both their ends, and roads over borders whoever is there already
    for (const p of F.ports) {
      const G = p.to >= 0 && this.at_[p.to], q = G && G.ports.find(q => q.tie === p.tie), t = this.lay.ties.indexOf(p.tie);
      if (!q) continue;
      const ends = e => e.doors.slice().sort((a, b) => (b.main ? 1 : 0) - (a.main ? 1 : 0)).map(l => (l.a === e ? l.b : l.a).id).filter(i => i !== undefined), A = ends(p), B = ends(q);
      for (const [from, to] of [[A, B], [B, A]]) for (const i of from) for (const d of this.nodes[i].doors) if (d.tie === t && to.length) d.to = to[0];
      // whoever is reached over this border comes from the other side of it
      for (const l of p.doors) {
        const e = l.a === p ? l.b : l.a;
        if (e.inn === l && B.length && this.nodes[e.id].from < 0) this.nodes[e.id].from = B[0];
      }
    }
    return F;
  }
  // black shapes out in the water, each kept by the place nearest to it
  horizon(F) {
    if (!KIT.of(this.id).role.spire) return;
    const c = this.lay.cells[F.cell];
    for (const o of this.lay.cells) {
      if (!o.deep || hypot(o.x - c.x, o.z - c.z) > this.lay.S * 1.35) continue;
      const R0 = new Chance(gmix(gmix(this.salt, 6100 + c.n), o.n));
      if (!R0.chance(0.75)) continue;
      const t = R0.rnd(0.72, 0.98), s = cm(R0.rnd(0.9, 1.9)), x = cm(lerp(c.x, o.x, t) + R0.rnd(-22, 22)), z = cm(lerp(c.z, o.z, t) + R0.rnd(-22, 22));
      let best = null, b = 1e9;
      for (const p of F.places) {
        const d = hypot(p.x - x, p.z - z);
        if (d < b) (b = d), (best = p);
      }
      if (best) this.nodes[best.id].far.push([x, z, s]);
    }
  }
  // which land belongs to which place: whatever is nearest, wide places counting for more, and wild ones where nobody is near
  share(F) {
    const cell = Lay.poly(this.lay, this.lay.cells[F.cell]), area = p => abs(p.reduce((s, a, i) => s + a[0] * p[(i + 1) % p.length][1] - p[(i + 1) % p.length][0] * a[1], 0)) / 2;
    // no land without somebody who looks after it
    if (!F.places.length) F.places.push({ lx: 0, lz: 0, x: cm(F.X), z: cm(F.Z), y: F.y, r: 0, n: 0, doors: [], set: 'wild', wild: true, tpl: '', seed: gmix(F.rec.s, 899) });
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
    // who has no land has no name either, and no road counts as leading there
    for (const p of F.places) {
      if (p.poly.length > 2) continue;
      if (p.fixed && F.fresh) throw new Error('form: no land for a place of the main road');
      for (const l of p.doors) {
        const e = l.a === p ? l.b : l.a, D = e.doors || [];
        if (D.includes(l)) D.splice(D.indexOf(l), 1);
        if (e.inn === l) e.inn = D.find(m => m !== e.outt) || null;
        if (e.outt === l) e.outt = D.find(m => m !== e.inn) || null;
      }
    }
    F.places = F.places.filter(p => p.poly.length > 2);
    F.shared = true;
  }
  // a place as the rest of the game knows it
  node(F, p) {
    const t = p.tpl && Rooms.defs[p.tpl], heading = l => (l.a === p ? l.ha : wrapA(l.hb + PI)), other = l => (l.a === p ? l.b : l.a),
      inn = p.inn, out = p.outt,
      a1 = inn ? wrapA(heading(inn) + PI) : F.yaw,
      n = {
        id: this.nodes.length, form: F.id, tpl: p.tpl || '', kind: t ? t.kind : 'wild', seed: p.seed >>> 0, x: p.x, z: p.z, y: p.y, r: p.wild ? 0 : cm(p.table ? p.room : p.r), set: p.set, detail: 1,
        yaw: mr(t && t.ways ? a1 + PI - (t.ways[0] * PI) / 180 : out ? heading(out) : a1), slot: p.fixed ? p.fixed.slot : -1, deep: p.fixed ? 0 : 1, from: -1, fd: 0, way: null, doors: [], far: [],
      };
    p.id = n.id;
    if (p.lift) n.lift = p.lift;
    if (p.table) n.table = p.r;
    if (p.hold !== undefined) (n.hold = p.hold), p.back && (n.back = 1); // the way into a hold, or its second door
    for (const k of ['rest', 'cost', 'hurt']) if (p[k]) n[k] = p[k];
    if (p.r && inn) {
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
    if (e.port && e.tie) o.tie = this.lay.ties.indexOf(e.tie);
    else if (e.port) o.to = 0; // back to the ground made by hand
    return o;
  }

  // ───── who lives in a place
  recall(r, p) {
    return { tpl: r.tpl, seed: r.seed, R: r.R, rest: r.rest, cost: r.cost, hurt: r.hurt };
  }
  fill(F, p) {
    const R0 = F.R.fork(700 + p.n), used = this.used(F);
    p.seed = R0.int(1, 4e9);
    let t = p.fixed && p.fixed.tpl ? Rooms.defs[p.fixed.tpl] : Climes.sight(this, F, p) || this.choose(F, p, R0, used);
    if (!t && !p.spot) (p.spot = true), (t = this.choose(F, p, R0, used)); // too small for a room, or nothing left that fits
    p.tpl = t ? t.id : '';
    p.R = t ? (p.fixed && p.fixed.tpl ? R0.of(t.r) : min(p.r, R0.of(t.r))) : p.r;
    this.pace(F, p, t, R0);
  }
  used(F) {
    return this.nodes.map(n => n.tpl).concat(F.places.map(p => p.tpl)).filter(t => t);
  }
  // is all of a room on one level, so that it could stand on a floor as well?
  static flat(t) {
    return t.flat === undefined ? (t.flat = !/\.(floor|flood|terrace|tower|deck|slab|stairs|ladder|lift|wall|ledge|ramp|hole|swing|scaffold|gate|lie|water|shut|hook|curtain)\(|c\.level|\.wide/.test(String(t.build))) : t.flat;
  }
  // does a room keep water in it? Then it has to lie as low as the sea
  static wet(t) {
    return t.wet === undefined ? (t.wet = /\bflood\(|c\.level/.test(String(t.build)) || !!(t.level && t.level[1] < 0.4)) : t.wet;
  }
  // how far along the road this piece of country lies, 0 to 1
  along(F) {
    const C = this.lay.cells, road = C.filter(c => c.road >= 0), c = C[F.cell], n = c.road >= 0 ? c.road : road.reduce((b, q) => (hypot(q.x - c.x, q.z - c.z) < hypot(b.x - c.x, b.z - c.z) ? q : b)).road;
    return n / max(1, road.length - 1);
  }
  choose(F, p, R0, used) {
    const clime = Climes.at(this, F.cell), glad = d => Climes.room(d, clime), here = Object.values(Rooms.defs).filter(d => (d.region === this.id || d.region === '*') && !d.anchor && !!d.high === !!p.lift && glad(d) > 0), want = p.want || KINDS, doors = p.doors.length, times = id => used.filter(u => u === id).length;
    // the way into a hold, or out of its other end: the hold itself knows which door it has (holds.js). Without one it is a place like any other
    if (p.hold !== undefined) {
      const m = typeof Holds !== 'undefined' && Holds.mouth(this, p.hold, !!p.back, p);
      if (m && Rooms.defs[m]) return Rooms.defs[m];
    }
    // on a great table there is room for any place that does not dig into the ground
    if (p.table) {
      const own = Object.values(Rooms.defs).filter(d => d.region === this.id && !d.high && KINDS.includes(d.kind) && !d.anchor && !d.low && !used.includes(d.id) && glad(d) > 0 && Country.flat(d) && (typeof d.r === 'number' ? d.r : d.r[0]) <= p.r + 0.3);
      if (own.length && R0.chance(0.4)) return R0.weigh(own, d => (d.weight || 1) * glad(d));
    }
    if (p.lift) return R0.weigh(here.filter(d => (typeof d.r === 'number' ? d.r : d.r[0]) <= p.r + 0.3 && !(d.fits && !d.fits(p, F))), d => (d.weight || 1) * glad(d) / (1 + 1.2 * times(d.id)) / (1 + 5 * F.places.filter(q => q.tpl === d.id).length));
    if (p.spot) {
      const l = here.filter(d => d.kind === 'spot' && (p.spot === true || d.id.endsWith('.' + p.spot)) && !(d.fits && !d.fits(p, F)));
      return R0.weigh(l.filter(d => (typeof d.r === 'number' ? d.r : d.r[0]) <= p.r + 0.7), d => (d.weight || 1) * (d.clime ? 2.4 : glad(d)) / (1 + 1.5 * times(d.id)) / (1 + 6 * F.places.filter(q => q.tpl === d.id).length));
    }
    // fights wind up, quiet lets go: what the last places on the way here were
    let t = 0;
    const last = this.nodes.concat(F.places.filter(q => q.kind)).filter(n => n.kind !== 'wild').slice(-4);
    for (const n of last) t = n.kind === 'fight' || n.kind === 'lair' ? t + 1 : n.kind === 'treasure' ? t * 0.7 : t * 0.35;
    const main = p.main !== undefined, W = Climes.over(this.id, clime).rooms || {}, h = this.hurt || 0,
      mood = k => (W[k] === undefined ? 1 : W[k]) * (k === 'fight' ? (t < 0.6 ? 2 : t < 1.6 ? 1 : 0.2) * (1 - 0.3 * h) * (main ? 1 : 0.7) : k === 'quiet' ? (t > 1.4 ? 2.2 : 0.8) * (1 + h) * (main ? 1 : 0.7) : k === 'vista' ? (p.y > 5 ? 2 : 0.8) : main ? 0.15 : 2.6),
      l = here.filter(d => KINDS.includes(d.kind) && want.includes(d.kind) && (typeof d.r === 'number' ? d.r : d.r[0]) <= p.r + 0.3 && (!Country.wet(d) || p.y < 0.95) && !(d.once && used.includes(d.id)));
    const d = R0.weigh(l, d => (d.weight || 1) * (d.clime ? 3 : glad(d)) * (d.region === '*' ? 0 : 1) * mood(d.kind) * (times(d.id) ? 0 : 1) * (d.exits && (doors - 1 < d.exits[0] || doors - 1 > d.exits[1]) ? 0.45 : 1));
    return d;
  }
  // a place to rest, and how much may live here
  pace(F, p, t, R0) {
    p.kind = t ? t.kind : '';
    p.hurt = this.hurt || undefined;
    if (!t) return;
    const main = p.main !== undefined, past = this.nodes.concat(F.places.slice(0, p.n)), next = this.slots[(p.fixed ? p.fixed.slot : -9) + 1];
    let since = 0;
    for (let i = past.length - 1; i >= 0; i--) {
      const q = past[i];
      if (q.rest) break;
      if ((q.slot >= 0 || q.main !== undefined) && q.kind !== 'wild') since++;
    }
    const before = next && Rooms.defs[next] && Rooms.defs[next].kind === 'lair', soft = t.kind === 'quiet' || t.kind === 'vista';
    p.rest = t.kind === 'refuge' || t.kind === 'gate' || (t.kind !== 'lair' && t.kind !== 'spot' && main && (since >= 3 || (since >= 2 && soft) || before)) || undefined;
    const f = t.foes || (t.kind === 'fight' ? [2, 4] : t.kind === 'treasure' ? [1, 2] : [0, 0]);
    p.cost = Math.round(lerp(f[0], f[1], sat(this.along(F) * 0.7 + R0.rnd(0, 0.45))) * 10) / 10 || undefined;
  }

  // ───── the face it shares with a Realm
  // the open end of the main road: [node, door], or null once all of it is decided
  front() {
    const c = this.lay.cells.find(c => c.road > 0 && !this.at_[c.n]), F = c && this.at_[this.lay.cells.find(q => q.road === c.road - 1).n];
    if (!F) return null;
    for (const p of F.ports) {
      if (p.to !== c.n) continue;
      const i = this.lay.ties.indexOf(p.tie), n = this.nodes.slice(F.first, F.first + F.places.length).find(n => n.doors.some(d => d.tie === i));
      if (n) return [n, n.doors.find(d => d.tie === i)];
    }
    return null;
  }
  // what lies beyond a door: the piece of country there is decided as a whole
  decide(n, o, k = 0, hurt = 0) {
    if (o.to < 0 && o.tie !== undefined) {
      const t = this.lay.ties[o.tie], F = this.forms[n.form];
      this.light(t.a === F.cell ? t.b : t.a, hurt);
    }
    return this.nodes[o.to] || null;
  }
  offer(n, o) {
    return o.to >= 0 ? [this.nodes[o.to]] : [];
  }
  route() {
    return null;
  }
  // ───── for the chart: how high the land of a place lies, two metres to a step, worked out once
  relief(n) {
    if (n.relief) return n.relief;
    const S = 2, b = n.box, x0 = Math.floor(b[0] / S) * S - S, z0 = Math.floor(b[1] / S) * S - S, w = Math.ceil((b[2] - x0) / S) + 2, d = Math.ceil((b[3] - z0) / S) + 2, P = this.terra.patch(x0, z0, x0 + w * S, z0 + d * S, this.forms[n.form]), h = new Float32Array(w * d);
    for (let j = 0; j < d; j++) for (let i = 0; i < w; i++) h[j * w + i] = polyD(n.hull.poly, x0 + i * S, z0 + j * S) < 4 ? P.land(x0 + i * S, z0 + j * S) : NaN;
    const at = (x, z) => {
      const u = (x - x0) / S, v = (z - z0) / S, i = Math.floor(u), j = Math.floor(v);
      if (i < 0 || j < 0 || i >= w - 1 || j >= d - 1) return NaN;
      const a = u - i, c = v - j, o = j * w + i;
      return (h[o] * (1 - a) + h[o + 1] * a) * (1 - c) + (h[o + w] * (1 - a) + h[o + w + 1] * a) * c;
    };
    return (n.relief = { x0, z0, w, d, S, h, at });
  }
  // ───── saving: the lay, what was decided, and what happened there. Everything else is worked out again
  save() {
    const been = this.nodes.filter(n => n.seen || n.been || (n.flags && Object.keys(n.flags).length)).map(n => [n.id, n.been ? 2 : 1, n.flags && Object.keys(n.flags).length ? n.flags : undefined]);
    return { v: 2, seed: this.seed, slots: this.slots, lay: Country.pack(this.lay), forms: this.forms.map(f => f.rec), been };
  }
  adopt(s) {
    // Until 0.10 a piece of country in which nothing had found room was left out altogether: it is there now, and whatever comes after it counts on from there
    const late = [];
    for (const r of s.forms) {
      const at = this.nodes.length, bare = !r.p.length && !r.w;
      this.stand(new Form(this, r));
      if (bare) (r.w = 1), late.push([at, this.nodes.length - at]);
    }
    for (const [i, k, flags] of s.been || []) {
      const id = late.reduce((v, [at, more]) => (v >= at ? v + more : v), i), n = this.nodes[id];
      if (!n) continue;
      n.seen = 1;
      if (k > 1) n.been = 1;
      if (flags) n.flags = flags;
    }
  }
  static pack(L) {
    return { ...L, start: undefined, cells: L.cells.map(c => ({ ...c, poly: undefined })) };
  }
  static unpack(L) {
    return { ...L }; // what was kept stays as it was kept
  }
}

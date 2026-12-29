// ───────────────────────── the room API: what a room's build(c) can say (docs/WORLD.md) ─────────────────────────
// Everything here only writes down wishes. ground.js turns them into land, dress.js fills in the rest.
let MESH_BOX = {}; // mesh name -> {lo, hi}, told to the generator by whoever hosts it
const ROLE_FALL = { gate: 'lamp', bank: 'edge', edge: 'bank', grow: '', shore: 'edge', mid: 'bank' };
const KIT = {
  cache: {},
  // the region's kit by role, with every default filled in. In a clime, whatever that has something of its own for is taken from there, and `bare` roles are empty;
  // the region's things keep their names, for rooms that ask for them
  of(id, clime) {
    const key = clime ? id + '/' + clime : id;
    if (this.cache[key]) return this.cache[key];
    const out = { all: {}, role: {} }, C = Climes.of(clime), own = new Set(C ? C.bare || [] : []), put = (k, no) => {
      const e = this.entry(k);
      if (!out.all[k.m]) out.all[k.m] = e;
      for (const r of [].concat(k.role || [])) if (!no || !no.has(r) || (C.keep && C.keep.includes(k.m))) (out.role[r] = out.role[r] || []).push(e);
    };
    if (C) for (const k of C.kit || []) put(k);
    for (const r in out.role) own.add(r);
    for (const k of (Regions.get(id) || {}).kit || []) put(k, own);
    return (this.cache[key] = out);
  },
  entry(k) {
    const z = MESH_BOX[k.m] || { lo: [-0.5, 0, -0.5], hi: [0.5, 1, 0.5] },
      w = max(z.hi[0] - z.lo[0], 0.1),
      d = max(z.hi[2] - z.lo[2], 0.1);
    return {
      weight: 1,
      s: [0.9, 1.1],
      sink: [0, 0.08],
      lean: 0,
      ...k,
      w: k.w || w,
      d: k.d || d,
      h: k.h || z.hi[1],
      r: k.r || (w + d) * 0.25,
      solid: k.solid === undefined ? null : k.solid,
      flames: k.flames || null,
    };
  },
};
// a way in or out; used as a number it is its heading
class Exit {
  constructor(o) {
    Object.assign(this, o);
  }
  valueOf() {
    return this.yaw;
  }
}

// The terrain worker deliberately has no creatures or renderer. Never consult the
// live Bestiary while building a room. Even one extra random draw moves the walls.
const ENCOUNTER_COST = { chorister: 1, hound: 1, mourner: 3, gleaner: 3, widow: 3, penitent: 3, fencer: 3, hollow: 4, hermit: 4, caulker: 2, buoyman: 3, vigil: 3, topman: 4, chapel: 6, wether: 4 };
// Creatures invented after people had saved worlds. They never touch the draws that lay out a room (see foes()): add every new ordinary creature here.
const NEWCOMERS = { gleaner: 1, hound: 1, widow: 1, penitent: 1, fencer: 1, caulker: 1, buoyman: 1, vigil: 1, topman: 1, chapel: 1 };
// who can be met on a narrow floor high up, and how gladly
const ALOFT = { chorister: 1.6, hollow: 1.2, fencer: 1, hound: 0.4, penitent: 0.5, caulker: 2.6, buoyman: 2.2, vigil: 0.7, topman: 1.8 };
class RoomCtx {
  constructor(realm, n) {
    this.realm = realm;
    this.node = n;
    this.region = realm.id;
    this.clime = Climes.under(realm, n); // the landscape it lies in, or none
    this.def = Climes.over(realm.id, this.clime); // and what the region is like there
    this.kitted = KIT.of(realm.id, this.clime);
    this.R0 = new Chance(gmix(n.seed, 3));
    this.r = n.r;
    this.level = n.y;
    this.wide = n.form !== undefined; // it lies in open country
    this.hurt = n.hurt || 0;
    this.rest = !!n.rest;
    this.budget = n.cost || 0;
    this.shapes = [];
    this.floors = [];
    this.opens = [];
    this.puts = [];
    this.paves = [];
    this.clears = [];
    for (const k of ['foes_', 'items', 'signs', 'lights', 'flames', 'sounds', 'triggers', 'beacons', 'npcs', 'curtains', 'hooks', 'works']) this[k] = [];
    if (typeof RAW !== 'undefined') Object.assign(this.works, RAW); // beam, box, plate, wall … for grammars that build for themselves (works.js)
    this.focused = null;
    this.warn = [];
    this.used = {}; // how often each kit piece has been picked, for `every`
    this.exits = [];
    if (n.way && n.r) this.exits.push(new Exit(this.edge(wrapA(n.way.b[2] + PI - n.yaw), n.way.w, 0, { in: true })));
    for (const o of n.doors) this.exits.push(new Exit(this.edge(wrapA(o.yaw - n.yaw), o.w, o.y - n.y, { main: !!o.main, door: o, side: !o.main })));
    this.in = this.exits.find(e => e.in) || new Exit(this.edge(PI, 2.4, 0, { in: true }));
    this.out = this.exits.find(e => e.main) || null;
  }
  edge(yaw, w, y, more) {
    return { yaw, x: sin(yaw) * this.r, z: cos(yaw) * this.r, w, y, ...more };
  }
  // ───── chance
  rnd(a, b) {
    return this.R0.rnd(a, b);
  }
  int(a, b) {
    return this.R0.int(a, b);
  }
  pick(l) {
    return this.R0.pick(l);
  }
  chance(p) {
    return this.R0.chance(p);
  }
  has(m) {
    return !!MESH_BOX[m];
  }
  // one mesh name from the kit by role
  kit(role, tag) {
    const e = this.entry(role, tag);
    return e && e.m;
  }
  entry(role, tag, fits) {
    let l = this.kitted.role[role];
    if (!l || !l.length) {
      const f = ROLE_FALL[role];
      l = (f && this.kitted.role[f]) || [];
    }
    if (tag) {
      const t = l.filter(e => e.tags && e.tags.includes(tag));
      if (t.length) l = t;
    }
    if (fits) l = l.filter(fits);
    const n = (this.picks = (this.picks || 0) + 1),
      e = this.R0.weigh(l, e => (e.every && this.used[e.m] !== undefined && n - this.used[e.m] < e.every ? 0 : e.weight));
    if (e) this.used[e.m] = n;
    return e || (l.length ? this.R0.pick(l) : null);
  }

  // how the land lies round a place in a country: the heading in which it falls away most and by how much, and the one in which it rises
  lie() {
    if (this.lay) return this.lay;
    const n = this.node, M = this.realm, out = { low: PI / 2, drop: 0, high: -PI / 2, rise: 0 };
    if (n.form !== undefined) {
      const R = n.r + 6, P = M.terra.patch(n.x - R, n.z - R, n.x + R, n.z + R, M.forms[n.form]);
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * TAU, w = a + n.yaw, h = d => P.land(n.x + sin(w) * (n.r + d), n.z + cos(w) * (n.r + d)) - n.y, lo = min(h(2.5), h(5)), hi = max(h(2.5), h(5));
        if (-lo > out.drop) (out.drop = -lo), (out.low = wrapA(a));
        if (hi > out.rise) (out.rise = hi), (out.high = wrapA(a));
      }
    }
    return (this.lay = out);
  }

  // ───── ground
  disc(x, z, r) {
    this.shapes.push([0, x, z, r]);
  }
  box(x, z, w, d, yaw = 0) {
    this.shapes.push([1, x, z, w, d, yaw]);
  }
  lane(x1, z1, x2, z2, w) {
    this.shapes.push([2, x1, z1, x2, z2, w]);
  }
  hole(x, z, r) {
    this.shapes.push([3, x, z, r]);
  }
  floor(h, radius, soft = 2, x = 0, z = 0) {
    this.floors.push({ t: 0, h, r: radius, soft, x, z });
  }
  terrace(h, x, z, w, d, yaw = 0, soft = 1) {
    this.floors.push({ t: 1, h, x, z, w, d, yaw, soft });
  }
  ledge(h, x, z, w, d, yaw = 0) {
    this.floors.push({ t: 1, h, x, z, w, d, yaw, soft: 0.5, sheer: true });
  }
  ramp(x1, z1, h1, x2, z2, h2, w = 2) {
    this.floors.push({ t: 2, x1, z1, h1, x2, z2, h2, w, soft: 0.9 });
  }
  flood(depth, radius, soft = 2.5, x = 0, z = 0) {
    this.floors.push({ t: 0, h: -depth, abs: true, r: radius, soft, x, z });
  }
  open(yaw, width = 1) {
    this.opens.push([+yaw, width, 1]);
  }
  shut(yaw, width = 1) {
    this.opens.push([+yaw, width, 0]);
  }

  // ───── things
  place(mesh, x, z, o = {}) {
    if (!mesh) return null;
    if (!MESH_BOX[mesh] && !this.warn.includes('no mesh ' + mesh)) this.warn.push('no mesh ' + mesh);
    const p = {
      m: mesh,
      x,
      z,
      yaw: o.yaw === undefined ? 0 : +o.yaw,
      s: o.s === undefined ? 1 : Array.isArray(o.s) ? this.R0.of(o.s) : o.s,
      ...o,
      role: o.role || 'own',
    };
    p.yaw = o.yaw === undefined ? 0 : +o.yaw;
    if (typeof p.s !== 'number') p.s = 1;
    p.k = this.kitted.all[mesh] || (this.kitted.all[mesh] = KIT.entry({ m: mesh }));
    this.puts.push(p);
    return p;
  }
  // stand a kit entry somewhere with its own scale, sink and lean
  stand(e, x, z, yaw, o = {}) {
    if (!e) return null;
    const l = e.lean || 0;
    return this.place(e.m, x, z, {
      yaw,
      s: this.R0.of(e.s) * (o.k || 1),
      sink: this.R0.of(e.sink),
      lean: l ? this.rnd(-l, l) * 0.01745 : 0,
      roll: l ? this.rnd(-l, l) * 0.01745 : 0,
      ...o,
    });
  }
  landmark(mesh, x, z, o = {}) {
    let p;
    if (mesh) p = this.place(mesh, x, z, { yaw: atan2(this.in.x - x, this.in.z - z), ...o, role: 'landmark' });
    else
      p = this.stand(this.entry('landmark', o.tag), x, z, o.yaw === undefined ? atan2(this.in.x - x, this.in.z - z) : o.yaw, {
        ...o,
        role: 'landmark',
      });
    this.focus(x, z, p);
    return p;
  }
  focus(x, z, p) {
    this.focused = { x, z, r: p ? p.k.r * p.s : 1, h: p ? p.k.h * p.s : 2 };
  }
  // is this heading clear of every way out?
  clearOf(yaw, gap = 0.3) {
    return this.exits.every(e => abs(wrapA(yaw - e.yaw)) > gap);
  }
  ring(mesh, n, radius, o = {}) {
    const { x = 0, z = 0, from = 0, to = TAU, face = 'in', jitter = 0, gap, ...rest } = o,
      full = abs(to - from - TAU) < 1e-3,
      out = [];
    for (let i = 0; i < n; i++) {
      const a = from + ((to - from) * (full ? i : i / max(1, n - 1))) / (full ? n : 1) + (jitter ? this.rnd(-jitter, jitter) : 0),
        px = x + sin(a) * radius,
        pz = z + cos(a) * radius;
      if (gap !== 0 && this.inWay(px, pz, gap === undefined ? 0.9 : gap)) continue;
      const yaw = face === 'in' ? a + PI : face === 'out' ? a : face === 'any' ? this.rnd(TAU) : a + PI;
      out.push(this.place(typeof mesh === 'function' ? mesh(i) : mesh, px, pz, { ...rest, yaw: rest.yaw === undefined ? yaw : yaw + rest.yaw }));
    }
    return out;
  }
  // inside the straight run from a way out towards the middle
  inWay(x, z, more = 0) {
    for (const e of this.exits) {
      const u = sin(e.yaw),
        v = cos(e.yaw),
        s = x * u + z * v;
      if (s > this.r * 0.42 && s < this.r + 12 && abs(x * v - z * u) < e.w + more) return true;
    }
    return false;
  }
  rows(mesh, x1, z1, x2, z2, n, o = {}) {
    const out = [],
      yaw = atan2(x2 - x1, z2 - z1);
    for (let i = 0; i < n; i++) {
      const t = n > 1 ? i / (n - 1) : 0.5;
      out.push(this.place(typeof mesh === 'function' ? mesh(i) : mesh, lerp(x1, x2, t), lerp(z1, z2, t), { yaw, ...o }));
    }
    return out;
  }
  pair(mesh, x, z, yaw, gap, o = {}) {
    const a = +yaw,
      u = cos(a),
      v = -sin(a);
    return [-1, 1].map(s =>
      this.place(mesh, x + u * s * gap, z + v * s * gap, { yaw: a + PI, ...o, yaw2: undefined, ...(o.turn ? { yaw: a + PI - s * o.turn } : {}) }),
    );
  }
  // one big thing, some middling ones leaning round it, small ones at its foot
  cluster(x, z, o = {}) {
    const { r = 2, n = [1, 2, 4], yaw } = o,
      a0 = yaw === undefined ? this.rnd(TAU) : yaw,
      out = [];
    const one = (m, i, d, a, k, size) => {
      const px = x + sin(a) * d,
        pz = z + cos(a) * d;
      if (typeof m === 'string') out.push(this.place(m, px, pz, { yaw: this.rnd(TAU), s: k * this.rnd(0.9, 1.12), role: 'bank', group: true }));
      else {
        const e = this.entry('bank', o.tag, q => (size === 0 ? q.h > 1 : size === 1 ? q.h > 0.4 : q.h <= 1.2)) || this.entry('bank', o.tag);
        if (e)
          out.push(
            this.stand(e, px, pz, this.rnd(TAU), { k: k * (size === 2 && e.h > 0.8 ? 0.45 : size === 1 ? 0.75 : 1.1), role: 'bank', group: true }),
          );
      }
    };
    for (let i = 0; i < n[0]; i++) one(o.big, i, i ? r * 0.4 : 0, a0 + i * 2, 1, 0);
    for (let i = 0; i < n[1]; i++) one(o.mid, i, r * this.rnd(0.5, 0.8), a0 + 0.9 + i * this.rnd(1.6, 2.4), 1, 1);
    for (let i = 0; i < n[2]; i++) one(o.small, i, r * this.rnd(0.75, 1.25), a0 + this.rnd(-1.2, 2.8), 1, 2);
    return out.filter(p => p);
  }
  // a chain, rope or garland: one mesh repeated along a hanging line from a to b ([x, height above the floor, z]); every other link is turned
  strand(mesh, a, b, o = {}) {
    const { s = 1, sag = 0.1, turn = PI / 2, step } = o,
      z = MESH_BOX[mesh],
      L = hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]),
      d = step || (z ? (z.hi[1] - z.lo[1]) * 0.76 * s : 0.6),
      n = max(1, Math.round((L * (1 + sag * sag * 2.6)) / d)),
      at = t => [lerp(a[0], b[0], t), lerp(a[1], b[1], t) - sag * L * 4 * t * (1 - t), lerp(a[2], b[2], t)],
      out = [];
    for (let i = 0; i < n; i++) {
      const p = at(i / n),
        q = at((i + 1) / n),
        dx = q[0] - p[0],
        dy = q[1] - p[1],
        dz = q[2] - p[2];
      out.push(
        this.place(mesh, (p[0] + q[0]) / 2, (p[2] + q[2]) / 2, {
          s,
          y: (p[1] + q[1]) / 2,
          air: true,
          yaw: atan2(dx, dz),
          lean: atan2(hypot(dx, dz), dy),
          spin: i & 1 ? turn : 0,
          solid: false,
          role: 'strand',
        }),
      );
    }
    return out;
  }
  scatter(mesh, n, x, z, radius, o = {}) {
    const out = [],
      e = this.kitted.all[mesh] || KIT.entry({ m: mesh }),
      gap = (o.gap === undefined ? 1.6 : o.gap) * e.r;
    for (let i = 0, t = 0; i < n && t < n * 14; t++) {
      const a = this.rnd(TAU),
        d = radius * sqrt(this.rnd()),
        px = x + sin(a) * d,
        pz = z + cos(a) * d;
      if (this.inWay(px, pz, e.r + 0.3) || this.puts.some(p => p.role !== 'path' && hypot(p.x - px, p.z - pz) < gap + p.k.r * p.s)) continue;
      out.push(this.place(mesh, px, pz, { yaw: this.rnd(TAU), s: this.rnd(0.85, 1.15), ...o }));
      i++;
    }
    return out;
  }
  gate(exit, mesh, o = {}) {
    exit.framed = true;
    const x = sin(exit.yaw) * (this.r + (o.at || 0)),
      z = cos(exit.yaw) * (this.r + (o.at || 0)),
      e = mesh ? this.kitted.all[mesh] || (this.kitted.all[mesh] = KIT.entry({ m: mesh })) : this.entry('gate', o.tag);
    if (!e) return [];
    if (e.span)
      return [this.place(e.m, x, z, { yaw: exit.yaw + PI, s: max(1, (exit.w + 0.35) / e.span), sink: this.R0.of(e.sink), ...o, role: 'gate' })];
    const s = this.R0.of(e.s);
    return this.pair(e.m, x, z, exit.yaw, exit.w + 0.55 + e.r * s * 0.8, { s, sink: this.R0.of(e.sink), ...o, role: 'gate' });
  }
  pave(x1, z1, x2, z2, w = 1.6) {
    this.paves.push({ t: 0, x1, z1, x2, z2, w });
  }
  paveRing(x, z, r0, r1) {
    this.paves.push({ t: 1, x, z, r0, r1 });
  }
  clear(x, z, r) {
    this.clears.push([x, z, r]);
  }

  // ───── life and meaning
  foe(id, x, z, o = {}) {
    // Keep a choir's voices when the room streams out and in again.
    if (id === 'chorister' && !o.part) {
      const parts = ['tenor', 'treble', 'bass'];
      o = { ...o, part: parts[(gmix(this.node.seed, 25) + this.foes_.length) % parts.length] };
    }
    this.foes_.push({ id, x, z, yaw: o.yaw === undefined ? atan2(this.in.x - x, this.in.z - z) : +o.yaw, o: { ...o, yaw: undefined } });
    this.budget -= ENCOUNTER_COST[id] || 1;
  }
  foes(x = 0, z = 0, radius = this.r * 0.6) {
    // on a high floor stands who can stand there
    const high = t => (this.node.lift ? Object.fromEntries(Object.keys(t).map(k => [k, t[k] * (ALOFT[k] || 0)])) : t),
      land = (Regions.defs[this.region] || {}).foes || {},
      first = high(land),
      table = high(this.def.foes || {}),
      ids = Object.keys(table).filter(k => table[k] > 0),
      old = Object.keys(first).filter(k => first[k] > 0 && !NEWCOMERS[k]),
      from = this.foes_.length,
      purse = this.budget,
      spots = this.party(this.R0, first, old, x, z, radius);
    if (old.length === ids.length && !(Climes.of(this.clime) || {}).foes) return;
    // The first cast has laid out the room, as it always did, and as if it lay in no landscape. Who really stands there is drawn apart, so that a new creature, or a
    // landscape with folk of its own, never moves a wall in a saved world.
    const left = this.budget;
    this.foes_.length = from;
    this.budget = purse;
    // (one great one by himself is a better meeting than a pair of small ones, and no harder: in open country he may cost more than there is)
    this.party(new Chance(gmix(this.node.seed, 57 + from)), table, ids, x, z, radius, spots, !this.wide || purse < 1.3 ? 0 : this.clime ? 1.4 : 0.8);
    this.budget = left;
  }
  // As many as the budget runs to, on the spots given and then on spots of its own
  party(R, table, ids, x, z, radius, spots = [], over = 0) {
    const foes = [];
    let left = this.budget,
      last = null;
    for (let i = 0; i < 6 && left > 0.4 && ids.length; i++) {
      const id = R.weigh(ids, k => {
        const c = ENCOUNTER_COST[k] || 1;
        return c <= left + 0.5 + (i ? 0 : over) ? table[k] * (k === last ? (over ? 0.4 : 0.75) : i || !over ? 1 : 0.5 + 0.3 * c) : 0;
      });
      if (!id) break;
      last = id;
      let best = spots[i] || null;
      // stand apart from each other, off the direct line, not right in front of the way in
      for (let t = 0; t < 12 && !spots[i]; t++) {
        const a = R.rnd(TAU),
          d = radius * sqrt(R.rnd()),
          px = x + sin(a) * d,
          pz = z + cos(a) * d,
          di = hypot(px - this.in.x, pz - this.in.z),
          near = foes.concat(this.foes_).reduce((m, f) => min(m, hypot(f.x - px, f.z - pz)), 9),
          s = min(near, 6) + min(di, 11) * 0.8;
        if (!best || s > best.s) best = { s, x: px, z: pz };
      }
      this.foe(id, best.x, best.z, { drawn: true });
      foes.push(best);
      left = this.budget;
    }
    return foes;
  }
  // one of them up there, if the budget runs to it: on the floor nearest below `at`
  aloft(x, z, radius, at) {
    const table = this.def.foes || {}, left = this.budget, R = new Chance(gmix(this.node.seed, 91 + this.foes_.length)),
      id = left > 0.4 && R.weigh(Object.keys(table).filter(k => ALOFT[k]), k => ((ENCOUNTER_COST[k] || 1) <= left + 0.5 ? table[k] * ALOFT[k] : 0));
    if (id) this.foe(id, x + R.rnd(-radius, radius), z + R.rnd(-radius, radius), { drawn: true, at });
  }
  item(id, x, z, o = {}) {
    this.items.push({ id, x, z, ...o });
  }
  nacre(amount, x, z, o = {}) {
    this.items.push({ id: 'nacre', amount, x, z, ...o });
  }
  // o.at in all of these: the floor nearest below that height above the room's level, instead of the land
  beacon(x, z, yaw = 0, o = {}) {
    this.beacons.push({ x, z, yaw: +yaw, at: o.at });
  }
  npc(id, x, z, yaw = 0, o = {}) {
    this.npcs.push({ id, x, z, yaw: +yaw, at: o.at });
  }
  sign(text, x, z, yaw = 0, o = {}) {
    this.signs.push({ text, x, z, yaw: +yaw, at: o.at });
  }
  light(p, c, radius = 6, o = {}) {
    this.lights.push({ p, c, r: radius, at: o.at });
  }
  flame(x, y, z, size = 0.2, o = {}) {
    this.flames.push({ x, y, z, s: size, cold: o.cold ? 1 : 0, at: o.at });
  }
  sound(name, x, y, z) {
    this.sounds.push({ name, x, y, z });
  }
  trigger(x, z, r, fn, o = {}) {
    this.triggers.push({ x, z, r, fn, at: o.at });
  }
  // something to work (src/game/machines.js): o.out the wire it speaks on, o.in the wire it listens to
  machine(id, x, z, o = {}) {
    (this.machs = this.machs || []).push({ ...o, id, x, z, yaw: +(o.yaw || 0) });
  }
  // a chest (src/game/coffer.js). rich: 0 by the way, 1 behind a lock, 2 at the bottom of a hold
  coffer(x, z, o = {}) {
    (this.cofs = this.cofs || []).push({ ...o, x, z, yaw: +(o.yaw || 0) });
  }
  // a gate that only opens to a small problem made of verbs (src/game/locks.js): w half its width, at: spots [x, z, yaw, at] for what works it, on the near side;
  // verbs: which of light cover haul weigh ring pull may be asked for, hard: 0 to 1. +z of the gate's yaw is the side one comes from
  lock(x, z, o = {}) {
    (this.lcks = this.lcks || []).push({ ...o, x, z, yaw: +(o.yaw || 0) });
  }
  // a place that has not made up its mind between these shapes (src/game/undecided.js). yaw: the way it looks, if not to the way in
  undecided(L, x, z, o = {}) {
    (this.maybes = this.maybes || []).push({ L, x, z, yaw: o.yaw === undefined ? undefined : +o.yaw, at: o.at, key: o.key });
  }
  curtain(exit) {
    this.curtains.push({ yaw: exit.yaw, x: exit.x, z: exit.z, w: exit.w, in: !!exit.in });
  }
  hook(x, y, z, o = {}) {
    this.hooks.push({ x, y, z, r: o.r || 0.6, kind: o.kind || 'pull', on: o.on, at: o.at });
  }
}

// ───────────────────────── dressing open country: rooms keep their own things (dress.js); this is what belongs to roads, cliffs, brinks and wild ground ─────────────────────────
// Everything is chosen by where it is, so a piece of land looks the same whoever built its neighbours. In clumps, never evenly: one large thing, some
// that lean on it, small ones at its foot, and then nothing for a while.
const WILDS = { lamps: 12, foot: 0.4, brink: 0.35, grove: 0.4, mass: 0.8, apart: 25, lip: 1.8, along: [0.9, 2.4], court: 1, open: 0.35, bank: 0.5, grow: 0.6, most: 11 },
  SPARED = new Set(['bank', 'wall', 'edge', 'shore', 'mid', 'grow', 'path', 'floor', 'landmark']),
  // in open country far more is in sight than in a lane. How far off each kind of thing is drawn, and up to where in full
  SIGHT = { path: [28, 5.5], floor: [24, 6], edge: [30, 6], bank: [48, 8], mid: [54, 9], shore: [36, 7], grow: [58, 9], way: [54, 9], lamp: [84, 9], over: [84, 10], wall: [105, 11], mass: [125, 17], gate: [105, 13], landmark: [110, 14] };

class Wilds extends Dresser {
  constructor(site, lat) {
    super(site, lat);
    this.much = { ...WILDS, ...(site.c.def.wilds || {}) };
    this.how = { ...this.how };
    this.how.wall *= this.n.set === 'court' ? this.much.court : this.n.set === 'open' ? this.much.open : 0;
    this.how.bank *= this.n.set === 'perch' ? 0.2 : this.much.bank;
    this.how.grow *= this.much.grow;
    this.thin = new Map();
    this.kit_ = new Map();
  }
  put(e, x, z, yaw, o = {}) {
    const s = e && SIGHT[o.role];
    if (s) {
      const key = o.role + e.m;
      let k = this.thin.get(key);
      if (!k) this.thin.set(key, (k = { ...e, far: min(e.far || 1e3, e.h > 1.6 ? s[0] * 1.5 : s[0]), lod: min(e.lod || 22, s[1]) }));
      e = k;
    }
    return super.put(e, x, z, yaw, o);
  }
  // what is light to draw is taken more often than what is heavy
  entries(role) {
    let l = this.kit_.get(role);
    if (!l) this.kit_.set(role, (l = super.entries(role).map(e => ({ ...e, weight: e.weight * clamp(650 / (Wilds.load(e.m) + 180), 0.4, 2) }))));
    return l;
  }
  // triangles of the version that is seen from some way off
  static load(m) {
    const z = MESH_BOX[m];
    return (z && (z.w || z.lod || z.tris)) || 500;
  }
  // No more than so many triangles to the square metre: a phone draws half a dozen of these places at once. What is heavy for its height goes first, never a
  // lamp, nor what a room set down itself
  spare() {
    const most = this.much.most * abs(this.n.hull.poly.reduce((s, a, i, P) => s + a[0] * P[(i + 1) % P.length][1] - P[(i + 1) % P.length][0] * a[1], 0)) * 0.5, l = [];
    let sum = 0;
    for (const p of this.puts) {
      const w = Wilds.load(p.m);
      sum += w;
      if (SPARED.has(p.role) && !p.keep) l.push([(w / (0.6 + min(9, p.k.h * p.s) ** 1.3)) * (0.6 + (0.8 * (gmix(floor(p.wx * 50) >>> 0, floor(p.wz * 50) >>> 0) >>> 0)) / 4294967296), w, p]);
    }
    if (sum <= most) return;
    l.sort((a, b) => b[0] - a[0]);
    const out = new Set();
    for (const [, w, p] of l) {
      if (sum <= most) break;
      sum -= w;
      out.add(p);
    }
    this.puts = this.puts.filter(p => !out.has(p));
  }
  // is the ground level enough for something this wide?
  even(x, z, r, most = 0.5 + r * 0.3) {
    const F = this.lat.F, y = this.lat.sample(F, x, z, NaN);
    let lo = y, hi = y;
    for (let i = 0; i < 6; i++) {
      const v = this.lat.sample(F, x + sin((i / 6) * TAU) * r, z + cos((i / 6) * TAU) * r, NaN);
      lo = min(lo, v);
      hi = max(hi, v);
    }
    return hi - lo < most;
  }
  // would any part of it stand in a road?
  bars(solid, x, z, yaw, s) {
    if (solid) for (const q of solid) {
      const px = x + (cos(yaw) * q[0] + sin(yaw) * q[1]) * s, pz = z + (-sin(yaw) * q[0] + cos(yaw) * q[1]) * s;
      if (this.lat.sample(this.lat.path, px, pz, 99) < q[2] * s + 0.45) return true;
    }
    return false;
  }
  // out of the way of roads and of the rooms' own floors
  clear(x, z, r) {
    const { lat } = this;
    return lat.sample(lat.path, x, z, 99) > r + 0.2 && lat.sample(lat.room, x, z, 99) > r + 0.5;
  }
  // How far anything solid of it reaches toward a neighbour's land: he cannot know of it, and might set his own things so close that somebody is caught between
  crowds(solid, x, z, yaw, s) {
    let most = -9;
    for (const q of solid) most = max(most, polyD(this.n.hull.poly, x + (cos(yaw) * q[0] + sin(yaw) * q[1]) * s, z + (-sin(yaw) * q[0] + cos(yaw) * q[1]) * s) + q[2] * s + 0.52);
    return most;
  }
  stand(e, x, z, yaw, R0, o = {}) {
    if (e && !o.air && e.solid) {
      const s = o.s || 1, d = this.crowds(e.solid, x, z, yaw, s);
      if (d > 0) {
        // a step back from the border, if that is enough
        const D = (a, b) => polyD(this.n.hull.poly, a, b), gx = D(x + 0.1, z) - D(x - 0.1, z), gz = D(x, z + 0.1) - D(x, z - 0.1), l = hypot(gx, gz) || 1;
        x -= (gx / l) * (d + 0.02);
        z -= (gz / l) * (d + 0.02);
        if (d > 1.6 || this.crowds(e.solid, x, z, yaw, s) > 0.05) return null;
      }
    }
    if (e && !o.air && e.h > 0.6) {
      const r = min(e.r, 3.4) * (o.s || 1);
      if ((!o.rock && !this.even(x, z, min(r, 2.6) * 0.8)) || this.bars(e.solid, x, z, yaw, o.s || 1)) return null;
    }
    return super.stand(e, x, z, yaw, R0, o);
  }
  *run() {
    const { c, site, n, how, lat } = this;
    if (n.r) {
      if (how.gate && n.set === 'court') for (const e of c.exits) if (!e.in && !e.framed && c.entry('gate')) c.gate(e);
      if (how.lamp && c.out && !c.puts.some(p => p.role === 'gate' && p.k.flames)) this.lampsAt(c.out);
    }
    for (const p of c.puts) {
      const x = site.wx(p.x, p.z), z = site.wz(p.x, p.z);
      // on a floor of its own a room has nothing beyond the edge, and nothing on the land
      if (n.lift && hypot(p.x, p.z) > c.r + 0.2) continue;
      // what a room sets down beyond its own floor may find a brink there now
      if (!n.lift && !p.air && !(p.y > 3) && hypot(p.x, p.z) > c.r - 0.5) {
        const r = min(p.k.r * p.s, 3.4);
        if (!this.even(x, z, r * 0.75, 1.6) || (p.solid !== false && this.bars(p.solid || p.k.solid, x, z, p.yaw + n.yaw, p.s))) continue;
      }
      const q = this.put(p.k, x, z, p.yaw + n.yaw, { ...p, air: p.air || (p.y > 3 && p.air !== false), at: p.at === undefined && n.lift ? 0.6 : p.at, src: p });
      q.keep = !p.group;
    }
    this.giants();
    this.sights();
    yield;
    lat.use('room');
    if (n.r && !n.lift) {
      if (how.path) this.paving();
      this.bound();
      yield;
      this.banks();
    }
    yield;
    this.roads();
    yield;
    this.edges();
    yield;
    this.masses();
    yield;
    this.groves();
    lat.use('yard');
    this.kerbs();
    this.litter();
    yield;
    this.greens();
    if (n.table) this.tops();
    this.above();
    this.spare();
    for (const f of n.far || []) this.spire(f);
  }
  // on a great table things lie and grow about as they do on the land, round the edge of what the room has made of it
  tops() {
    const { n, c } = this, R0 = this.R(71), r = n.table, had = c.puts.map(p => [this.site.wx(p.x, p.z), this.site.wz(p.x, p.z), min(p.k.r * p.s, 2.6)]);
    for (let k = 0, got = 0; k < 70 && got < 4 + r; k++) {
      const a = R0.rnd(TAU), d = r * R0.rnd(0.45, 0.97), x = n.x + sin(a) * d, z = n.z + cos(a) * d, role = R0.weigh(['bank', 'edge', 'grow', 'floor', 'shore'], q => ({ bank: 2.4, edge: 2, grow: 0.9, floor: 2, shore: 1.4 })[q]),
        e = this.choose(role, R0, q => q.r < 2.6 && !q.flames);
      if (!e) continue;
      const s = R0.of(e.s) * (role === 'bank' ? 0.75 : 0.95), w = min(e.r, 2.6) * s;
      if (d + w * 0.45 > r || (d < (c.r || 0) * 0.8 && w > 0.8) || had.some(q => hypot(q[0] - x, q[1] - z) < q[2] + w * 0.8 + 0.3)) continue;
      had.push([x, z, w]);
      this.put(e, x, z, R0.rnd(TAU), { s, sink: R0.of(e.sink || 0.05), lean: R0.rnd(-0.08, 0.08), roll: R0.rnd(-0.08, 0.08), at: 0.6, role });
      got++;
    }
  }
  spire(f) {
    const R0 = this.R(90 + f[0]), e = this.choose('spire', R0);
    if (e) this.put(e, f[0], f[1], R0.rnd(TAU), { s: f[2] * R0.of(e.s), roll: R0.rnd(-0.07, 0.07), lean: R0.rnd(-0.05, 0.05), role: 'spire', y: -2, abs: true, src: 'far' });
  }
  // the rooms' own paving, without the roads
  paving() {
    const w = this.n.way, d = this.n.doors;
    this.n.way = null;
    this.n.doors = [];
    try {
      super.paving();
    } finally {
      this.n.way = w;
      this.n.doors = d;
    }
  }
  // ───── roads: laid with stones where many went, and lit where the main road runs
  roads() {
    const { lat, site, much } = this, lamp = this.c.kitted.role.lamp || [];
    lat.use('foot');
    for (const l of site.trails) {
      const R0 = new Chance(gmix(l.seed, this.n.id));
      this.course(l.pts, l.w - 0.2, R0, l.main ? 0.2 : 0.66);
      if (!lamp.length || !much.lamps) continue;
      for (const { e, x, z, s, dir, side, out, k } of site.F.lampsOf(l)) {
        if (!lat.mine(x, z) || !this.empty(x, z, e.r * s, 0.3) || lat.dist(x, z) > -0.3 || lat.at(x, z) < -0.2 || lat.sample(lat.room, x, z, 99) < 0.6) continue;
        const yaw = atan2(dir[0], dir[1]) - (side * PI) / 2, q = new Chance(k);
        if (out) this.put(e, x, z, yaw, { s, lean: 1.42, y: 0.12, role: 'lamp', flames: false });
        else super.stand(e, x, z, yaw + q.rnd(-0.2, 0.2), q, { s, role: 'lamp' });
      }
    }
  }
  // the giants of this piece of country that stand on this place's land
  giants() {
    for (const g of this.site.F.giants) if (this.lat.mine(g.x, g.z)) (this.put({ ...g.e, far: undefined }, g.x, g.z, g.yaw, { s: g.s, lean: g.lean, roll: g.roll, y: g.y, solid: g.air ? false : undefined, abs: true, role: 'giant', src: 'giant' }).keep = true);
  }
  static along(P, x, z) {
    let b = 1e9, d = [0, 1];
    for (let i = 1; i < P.length; i++) {
      const v = segD(x, z, P[i - 1][0], P[i - 1][1], P[i][0], P[i][1]);
      if (v < b) {
        const l = hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]) || 1;
        b = v;
        d = [(P[i][0] - P[i - 1][0]) / l, (P[i][1] - P[i - 1][1]) / l];
      }
    }
    return d;
  }
  // ───── where level ground ends: at the foot of a cliff things pile up and people build; at a brink there is little, and it leans out
  edges() {
    const { lat, much } = this, R0 = this.R(23), walls = this.entries('wall'), low = this.c.kitted.role.edge || [];
    lat.use('foot');
    for (const line of contour(lat, -0.8)) {
      const len = line[line.length - 1][4], P = s => line[clamp(Math.round((s / len) * (line.length - 1)), 0, line.length - 1)];
      let s = R0.rnd(0, 3), left = 0;
      while (s < len) {
        const p = P(s), here = lat.at(p[0], p[1]), there = lat.at(p[0] + p[2] * 3.4, p[1] + p[3] * 3.4), up = there - here;
        if (!lat.mine(p[0], p[1]) || there !== there || here < -0.2) {
          s += 1.2;
          continue;
        }
        const wish = gnoise(p[0] * 0.045 + 70, p[1] * 0.045) * 0.9 + 0.5;
        if (up > 1.8) {
          if (left <= 0) {
            left = wish > 1 - much.foot ? R0.int(1, 4) : 0;
            s += left ? 0.4 : R0.rnd(2, 5);
            if (!left) continue;
          }
          const e = this.choose('wall', R0, w => w.h < up * 2.4 + 2) || R0.pick(walls);
          if (!e) return;
          const k = R0.of(e.s) * R0.rnd(0.8, 1.05), q = P(min(len, s + e.w * k * 0.4)), back = 0.8 - e.d * k * 0.42, x = q[0] + q[2] * back, z = q[1] + q[3] * back, r = e.r * k;
          // room to walk past it
          const fx = x - q[2] * (e.d * k * 0.5 + 2.2), fz = z - q[3] * (e.d * k * 0.5 + 2.2);
          if (lat.mine(x, z) && this.clear(x, z, min(r, e.d * k * 0.6)) && this.empty(x, z, r * 0.6) && lat.dist(fx, fz) < -1.2 && !this.cleared(x, z)) {
            const yaw = e.yaw === 'any' ? R0.rnd(TAU) : atan2(-q[2], -q[3]) + (typeof e.yaw === 'number' ? (e.yaw * PI) / 180 : 0) + R0.rnd(-0.14, 0.14);
            this.stand(e, x, z, yaw, R0, { s: k, role: 'wall', rock: true });
            s += e.w * k * R0.rnd(0.65, 0.95);
          } else s += 1.4;
          left--;
          if (!left) s += R0.rnd(2, 7);
        } else if (up < -much.lip && low.length && wish > 1 - much.brink) {
          const e = this.choose('edge', R0), k = R0.of(e.s);
          if (this.clear(p[0], p[1], 0.2) && this.empty(p[0], p[1], e.r * k * 0.6)) super.stand(e, p[0] + p[2] * 0.2, p[1] + p[3] * 0.2, atan2(p[2], p[3]) + R0.rnd(-0.4, 0.4), R0, { s: k, role: 'edge' });
          s += e.w * k * R0.rnd(...much.along);
        } else s += 1.5;
      }
    }
  }
  // ───── the middle distance: every so many paces of open ground something stands that an eye can rest on between the way and the horizon. A high thing, one that leans on
  // it, and to one side a tail of what came off, smaller and smaller. Only where a kit has things for it (role 'mass')
  masses() {
    const { lat, n, much } = this, b = n.box, G = much.apart, high = this.c.kitted.role.mass || [], low = this.entries('bank').filter(e => e.h < 2.8);
    if (!high.length || !much.mass) return;
    lat.use('foot');
    for (let gz = Math.floor(b[1] / G); gz <= b[3] / G; gz++)
      for (let gx = Math.floor(b[0] / G); gx <= b[2] / G; gx++) {
        const q = new Chance(gmix(gmix(this.site.realm.seed, gx + 7000), gz + 3000)), e = q.weigh(high, e => e.weight), t = q.rnd(TAU),
          turn = e => (e.yaw === 'sea' ? (this.site.realm.axis || 0) + 2.6 + q.rnd(-0.3, 0.3) : q.rnd(TAU)); // 'sea': all of them look the way the sea was coming, towards him
        if (q.next() > much.mass) continue;
        const one = (e, x, z, s, role, yaw) => {
          const r = e.r * s;
          if (!lat.mine(x, z) || lat.at(x, z) < 0 || !this.clear(x, z, r + 0.4) || !this.empty(x, z, r * 0.75) || this.blocksView(x, z, r, e.h * s) || this.cleared(x, z) || lat.dist(x, z) > -min(r, 2) - 0.5 || !this.even(x, z, min(r, 2.6))) return null;
          return this.stand(e, x, z, yaw, q, { s, role });
        };
        let top = null, x, z, s;
        for (let i = 0; i < 5 && !top; i++) (x = (gx + q.rnd(0.12, 0.88)) * G), (z = (gz + q.rnd(0.12, 0.88)) * G), (s = q.of(e.s) * q.rnd(0.9, 1.12)), (top = one(e, x, z, s, 'mass', turn(e)));
        if (!top) continue;
        const r = e.r * s, u = sin(t), v = cos(t), f = q.weigh(high.filter(k => k.h * 0.8 < e.h * s), k => k.weight / (1 + k.r));
        if (f && q.chance(0.55)) { const k = q.of(f.s) * 0.62; one(f, x - v * (r + f.r * k * 0.8), z + u * (r + f.r * k * 0.8), k, 'mass', turn(f)); }
        for (let i = 0, d = r * 0.85, m = low.length ? q.int(3, 5) : 0; i < m; i++) {
          const k = q.weigh(low, k => k.weight), w = q.of(k.s) * lerp(1.05, 0.5, i / m), o = q.rnd(-0.55, 0.55) * (1 + i * 0.4);
          d += k.r * w * 0.9;
          one(k, x + u * d + v * o, z + v * d - u * o, w, 'bank', turn(k));
          d += k.r * w * q.rnd(0.5, 1.3);
        }
      }
  }
  // ───── clumps on open ground
  groves() {
    const { lat, n, much } = this, b = n.box, G = 8.5, big = [...this.entries('wall'), ...this.entries('landmark')].filter(e => e.r < 2.2);
    lat.use('foot');
    for (let gz = Math.floor(b[1] / G); gz <= b[3] / G; gz++)
      for (let gx = Math.floor(b[0] / G); gx <= b[2] / G; gx++) {
        const q = new Chance(gmix(gmix(this.site.realm.seed, gx + 5000), gz + 9000)), x = (gx + q.rnd(0.1, 0.9)) * G, z = (gz + q.rnd(0.1, 0.9)) * G,
          wish = gnoise(x * 0.03 + 400, z * 0.03) * 0.8 + 0.45;
        if (!lat.mine(x, z) || q.next() > wish * much.grove * 1.7 || lat.dist(x, z) > -2.2 || lat.at(x, z) < 0) continue;
        const one = (e, px, pz, k) => {
          if (!e) return null;
          const s = q.of(e.s) * k, r = e.r * s;
          if (!lat.mine(px, pz) || !this.clear(px, pz, r + 0.3) || !this.empty(px, pz, r * 0.7) || this.blocksView(px, pz, r, e.h * s) || lat.dist(px, pz) > -r * 0.6 - 0.4 || !this.even(px, pz, min(r, 2.4))) return null;
          return this.stand(e, px, pz, q.rnd(TAU), q, { s, role: 'bank' });
        };
        const a = big.length && q.chance(0.5) ? q.weigh(big, e => e.weight) : q.weigh(this.entries('bank'), e => e.weight * e.h), top = one(a, x, z, q.rnd(0.85, 1.15));
        if (!top) continue;
        const r = a.r * top.s, t = q.rnd(TAU);
        for (let i = q.int(1, 3); i > 0; i--) {
          const e = q.weigh(this.entries('bank'), e => e.weight), d = t + i * q.rnd(0.9, 1.6);
          one(e, x + sin(d) * (r + e.r * 0.7), z + cos(d) * (r + e.r * 0.7), q.rnd(0.6, 0.9));
        }
        for (let i = q.int(2, 4); i > 0; i--) {
          const e = q.weigh(this.entries('bank').filter(e => e.h < 1.5), e => e.weight), d = q.rnd(TAU);
          if (e) one(e, x + sin(d) * (r + q.rnd(0.6, 2.6)), z + cos(d) * (r + q.rnd(0.6, 2.6)), q.rnd(0.4, 0.7));
        }
      }
  }
}

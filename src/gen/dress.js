// ───────────────────────── dressing: everything round a room that would be dull to place by hand ─────────────────────────
// Works outwards from what the room itself placed: frame the ways, pave towards the subject, wall the outline in groups, fill the bank
// with things that belong together, and leave the lines of sight alone.
const DRESS = { wall: 1, bank: 1, edge: 1, floor: 1, grow: 1, hang: 1, shore: 1, gate: true, path: true, lamp: true, over: 1 };

// lines where a lattice value crosses `iso`, only over ground this site owns: [[x, z, outward x, outward z, metres along], …]
function contour(lat, iso) {
  const { w, d, D, by, k, x0, z0 } = lat,
    next = new Map(),
    pt = new Map(),
    out = [];
  // each crossed lattice edge has one key; walk square by square and link the two edges it is crossed on
  const cut = (a, b, key) => {
    if (!pt.has(key)) {
      const t = (iso - D[a]) / (D[b] - D[a]),
        ax = a % w,
        az = (a - ax) / w,
        bx = b % w,
        bz = (b - bx) / w;
      pt.set(key, [x0 + (ax + (bx - ax) * t) * CELL, z0 + (az + (bz - az) * t) * CELL]);
    }
    return key;
  };
  for (let j = 0; j + 1 < d; j++)
    for (let i = 0; i + 1 < w; i++) {
      const a = j * w + i,
        b = a + 1,
        c = a + w,
        e = c + 1;
      if (by[a] !== k || by[b] !== k || by[c] !== k || by[e] !== k) continue;
      const m = (D[a] < iso ? 1 : 0) | (D[b] < iso ? 2 : 0) | (D[e] < iso ? 4 : 0) | (D[c] < iso ? 8 : 0);
      if (m === 0 || m === 15) continue;
      const S = () => cut(a, b, a * 2),
        N = () => cut(c, e, c * 2),
        W = () => cut(a, c, a * 2 + 1),
        E = () => cut(b, e, b * 2 + 1),
        go = (p, q) => next.set(p, q);
      // inside kept on the left
      if (m === 1) go(S(), W());
      else if (m === 2) go(E(), S());
      else if (m === 3) go(E(), W());
      else if (m === 4) go(N(), E());
      else if (m === 6) go(N(), S());
      else if (m === 7) go(N(), W());
      else if (m === 8) go(W(), N());
      else if (m === 9) go(S(), N());
      else if (m === 11) go(E(), N());
      else if (m === 12) go(W(), E());
      else if (m === 13) go(S(), E());
      else if (m === 14) go(W(), S());
      else {
        go(S(), W());
        go(N(), E());
      }
    }
  const heads = new Set(next.keys());
  for (const v of next.values()) heads.delete(v);
  const done = new Set(),
    trace = s => {
      const l = [];
      let p = s,
        len = 0;
      while (p !== undefined && !done.has(p)) {
        done.add(p);
        const q = pt.get(p);
        if (l.length) len += hypot(q[0] - l[l.length - 1][0], q[1] - l[l.length - 1][1]);
        l.push([q[0], q[1], 0, 0, len]);
        p = next.get(p);
      }
      for (let i = 0; i < l.length; i++) {
        // outward normal, smoothed over a few points
        const a = l[max(0, i - 4)],
          b = l[min(l.length - 1, i + 4)],
          dx = b[0] - a[0],
          dz = b[1] - a[1],
          m = hypot(dx, dz) || 1;
        l[i][2] = dz / m;
        l[i][3] = -dx / m;
      }
      if (l.length > 6) out.push(l);
    };
  for (const h of heads) trace(h);
  for (const h of next.keys()) if (!done.has(h)) trace(h);
  // make sure "outward" really is
  for (const l of out) {
    let s = 0;
    for (let i = 0; i < l.length; i += 5)
      s += lat.dist(l[i][0] + l[i][2] * 1.2, l[i][1] + l[i][3] * 1.2) - lat.dist(l[i][0] - l[i][2] * 1.2, l[i][1] - l[i][3] * 1.2);
    if (s < 0) for (const p of l) ((p[2] = -p[2]), (p[3] = -p[3]));
  }
  return out;
}

// A way has its own coordinates: metres along its curve and metres to
// the right. Its scenery uses neither the room's stream nor the planner's.
function roadAt(site, t, off = 0) {
  const a = site.way;
  let i = 3;
  while (i < a.length - 3 && a[i + 2] < t) i += 3;
  const u = sat((t - a[i - 1]) / (a[i + 2] - a[i - 1] || 1)),
    yaw = atan2(a[i] - a[i - 3], a[i + 1] - a[i - 2]);
  return { x: lerp(a[i - 3], a[i], u) + off * cos(yaw), z: lerp(a[i - 2], a[i + 1], u) - off * sin(yaw), yaw };
}
class WayCtx extends Chance {
  constructor(site, def) {
    super(gmix(site.n.seed, 118));
    this.site = site;
    this.def = def;
    this.w = site.n.way.w;
    this.len = min(site.wayLen, 44); // one scene on a long return, with quiet approaches
    this.start = (site.wayLen - this.len) * 0.5;
    this.puts = [];
    this.dress = def.dress || {};
    def.build(this);
  }
  at(t, off = 0) {
    return roadAt(this.site, this.start + t, off);
  }
  open() {
    this.exposed = true;
  }
  place(m, x, z, opts = {}) {
    this.puts.push({ m, x, z, opts });
  }
  // bridges and stairs of a way, in the coordinates of the world: points [x, z, y, w]
  deck(line, o = {}) {
    return this.site.c.deck(line, { ...o, world: true });
  }
}

class Dresser {
  constructor(site, lat) {
    this.site = site;
    this.lat = lat;
    this.c = site.c;
    this.n = site.n;
    this.road = site.road;
    this.how = { ...DRESS, ...(site.realm.def.dress || {}), ...(site.def.dress || {}) };
    this.puts = [];
    this.cells = new Map(); // what stands where, in 3 m squares
    this.sight = [];
    this.lights = [];
  }
  R(k) {
    return new Chance(gmix(this.n.seed, 300 + k));
  }
  entries(role) {
    const K = this.c.kitted.role;
    return K[role] && K[role].length ? K[role] : ROLE_FALL[role] && K[ROLE_FALL[role]] ? K[ROLE_FALL[role]] : [];
  }
  choose(role, R0, f) {
    const l = this.entries(role).filter(e => !f || f(e));
    if (!l.length) return null;
    const u = (this.turn = (this.turn || 0) + 1),
      C = this.c.used,
      e = R0.weigh(l, e => (e.every && C[role + e.m] !== undefined && u - C[role + e.m] < e.every ? 0 : e.weight)) || R0.pick(l);
    C[role + e.m] = u;
    return e;
  }

  // An open causeway can end in a crowded town. Street densities belong
  // only to the way in, never to the destination or its other exits.
  density(role, x, z) {
    const d = this.road && this.road.dress[role],
      n = this.n;
    if (d === undefined || (n.r && hypot(x - n.x, z - n.z) < n.r + 2)) return this.how[role];
    for (const o of n.doors) if (segD(x, z, o.x, o.z, o.ex, o.ez) < o.w + LOCK) return this.how[role];
    return d;
  }
  // ───── what is already there
  key(x, z) {
    return Math.floor(x / 3) * 4096 + Math.floor(z / 3);
  }
  note(p) {
    const r = p.k.r * p.s,
      q = [p.wx, p.wz, r, p];
    for (let i = Math.floor((p.wx - r) / 3); i <= Math.floor((p.wx + r) / 3); i++)
      for (let j = Math.floor((p.wz - r) / 3); j <= Math.floor((p.wz + r) / 3); j++) {
        const k = i * 4096 + j;
        if (!this.cells.has(k)) this.cells.set(k, []);
        this.cells.get(k).push(q);
      }
  }
  // free of other things by `gap` metres? flat things do not count
  empty(x, z, r, gap = 0) {
    const R1 = r + gap;
    for (let i = Math.floor((x - R1) / 3); i <= Math.floor((x + R1) / 3); i++)
      for (let j = Math.floor((z - R1) / 3); j <= Math.floor((z + R1) / 3); j++) {
        const l = this.cells.get(i * 4096 + j);
        if (l)
          for (const q of l) {
            const dx = q[0] - x,
              dz = q[1] - z,
              m = q[2] + R1;
            if (dx * dx + dz * dz < m * m) return false;
          }
      }
    return true;
  }
  // would something this tall stand in a line of sight?
  blocksView(x, z, r, h) {
    if (h < 1.1) return false;
    for (const s of this.sight) if (segD(x, z, s[0], s[1], s[2], s[3]) < s[4] + r) return true;
    return false;
  }
  cleared(x, z) {
    for (const q of this.c.clears) if (hypot(this.site.wx(q[0], q[1]) - x, this.site.wz(q[0], q[1]) - z) < q[2]) return true;
    return false;
  }
  // stand one piece in the world. y is measured from the land unless it hangs
  put(e, x, z, yaw, o = {}) {
    if (!e) return null;
    const p = {
      m: e.m,
      k: e,
      wx: x,
      wz: z,
      yaw,
      s: o.s === undefined ? 1 : o.s,
      y: o.y || 0,
      lean: o.lean || 0,
      roll: o.roll || 0,
      sink: o.sink || 0,
      role: o.role || 'own',
      air: o.air,
      solid: o.solid,
      flames: o.flames,
      em: o.em,
      src: o.src,
      spin: o.spin || 0,
      abs: o.abs,
      at: o.at,
    };
    this.puts.push(p);
    if (!p.air && !o.flat && e.h * p.s > 0.25) this.note(p);
    return p;
  }
  // …with the scale, tilt and sink its kit entry asks for
  stand(e, x, z, yaw, R0, o = {}) {
    if (!e) return null;
    const l = e.lean || 0;
    return this.put(e, x, z, yaw, {
      s: R0.of(e.s) * (o.k || 1),
      lean: R0.rnd(-l, l) * 0.01745,
      roll: R0.rnd(-l, l) * 0.01745,
      sink: R0.of(e.sink),
      ...o,
    });
  }

  *run() {
    const { c, site, n, how } = this;
    // ways out get their frames first, in the room's own terms
    if (n.r) {
      if (how.gate) for (const e of c.exits) if (!e.in && !e.framed && c.entry('gate')) c.gate(e);
      if (how.lamp && c.out && !c.puts.some(p => p.role === 'gate' && p.k.flames)) this.lampsAt(c.out);
    }
    for (const p of c.puts) {
      const q = this.put(p.k, site.wx(p.x, p.z), site.wz(p.x, p.z), p.yaw + n.yaw, { ...p, air: p.air || (p.y > 3 && p.air !== false), src: p });
      q.keep = !p.group;
    }
    this.sights();
    yield;
    if (how.path) this.paving();
    yield;
    if (n.way) this.along();
    this.bound();
    yield;
    this.banks();
    yield;
    this.kerbs();
    this.litter();
    yield;
    this.greens();
    this.above();
    for (const f of n.far || []) {
      const R0 = this.R(90 + f[0]);
      const e = this.choose('spire', R0);
      if (e)
        this.put(e, f[0], f[1], R0.rnd(TAU), {
          s: f[2] * R0.of(e.s),
          roll: R0.rnd(-0.07, 0.07),
          lean: R0.rnd(-0.05, 0.05),
          role: 'spire',
          y: -2,
          abs: true,
          src: 'far',
        });
    }
    // New ground carries the marks of the pilot. Run last, outside the
    // placement streams. Old tiles and already-offered bearings stay as cut.
    if (n.detail === 1) Waymarks.dress(this);
  }
  // Decoration in absolute world space. Even a mesh normally used as a
  // solid wall must leave the shoreline, route checks and contact shade alone.
  trim(m, x, y, z, yaw, s, opts = {}) {
    if (!MESH_BOX[m]) return;
    const k = this.c.kitted.all[m] || KIT.entry({ m });
    return this.put({ ...k, shadow: false }, x, z, yaw, {
      s, y, role: 'way', src: 'waymark', ...opts, air: true, abs: true, solid: false,
    });
  }
  // Flames are stored in room space with their height measured off the floor.
  wick(x, y, z, cold, size = 0.145) {
    const { site, n } = this, dx = x - n.x, dz = z - n.z, floor = this.lat.at(x, z);
    if (Number.isFinite(floor))
      this.c.flame(dx * site.cos - dz * site.sin, y - floor, dx * site.sin + dz * site.cos, size, { cold });
  }
  // a pair of lights just inside the way on
  lampsAt(e) {
    const c = this.c,
      k = c.entry('lamp');
    if (!k) return;
    const s = c.R0.of(k.s),
      gap = e.w + 0.35 + k.r * s,
      at = this.site.kind === 1 ? -1.2 : 0.8,
      u = sin(e.yaw),
      v = cos(e.yaw),
      px = u * (c.r + at - 1.6),
      pz = v * (c.r + at - 1.6);
    for (const q of [-1, 1]) c.place(k.m, px + v * q * gap, pz - u * q * gap, { s, yaw: e.yaw + PI - q * 0.35, sink: c.R0.of(k.sink), role: 'lamp' });
  }
  // from the way in: the subject, the way on, the other ways
  sights() {
    const { c, site } = this;
    if (!this.n.r) return;
    const W = (x, z) => [site.wx(x, z), site.wz(x, z)],
      a = W(c.in.x, c.in.z);
    if (c.focused) this.sight.push([...a, ...W(c.focused.x, c.focused.z), 0.9]);
    for (const e of c.exits) if (!e.in) this.sight.push([...a, ...W(e.x, e.z), e.main ? 1.1 : 0.5]);
    if (c.focused && c.out) this.sight.push([...W(c.focused.x, c.focused.z), ...W(c.out.x, c.out.z), 0.8]);
  }

  // ───── paving
  slab(x, z, yaw, R0, keep) {
    const l = this.entries('path');
    if (!l.length || R0.next() > keep || !this.lat.mine(x, z)) return;
    const D = this.lat.dist(x, z);
    if (D > 0.2 || !this.empty(x, z, 0.1, 0)) return;
    const e = R0.weigh(l, q => q.weight),
      h = this.lat.at(x, z);
    this.put(e, x, z, yaw + R0.rnd(-0.06, 0.06) + (R0.chance(0.5) ? PI : 0), {
      s: R0.of(e.s),
      y: (e.lift === undefined ? -0.045 : e.lift) + R0.rnd(-0.02, 0.02) - (h < 0.05 ? 0.05 : 0),
      lean: R0.rnd(-0.05, 0.05),
      roll: R0.rnd(-0.05, 0.05),
      role: 'path',
      flat: true,
    });
  }
  // rows of stones along a line of points, in broken bond, with whole patches missing
  course(pts, w, R0, worn) {
    const l = this.entries('path');
    if (!l.length) return;
    const pw = l[0].w * 0.98,
      pd = l[0].d * 1.02;
    let go = 0,
      row = 0,
      at = 0;
    for (let i = 1; i < pts.length; i++) {
      const dx = pts[i][0] - pts[i - 1][0],
        dz = pts[i][1] - pts[i - 1][1],
        L = hypot(dx, dz) || 1e-6,
        u = dx / L,
        v = dz / L,
        yaw = atan2(u, v);
      while (at <= go + L) {
        const t = at - go,
          x = pts[i - 1][0] + u * t,
          z = pts[i - 1][1] + v * t,
          N = Math.ceil(w / pw);
        for (let k = -N; k <= N; k++) {
          const o = (k + (row & 1 ? 0.5 : 0)) * pw + R0.rnd(-0.05, 0.05);
          if (abs(o) > w) continue;
          const px = x + v * o,
            pz = z - u * o,
            wear = 0.5 + 0.9 * gnoise(px * 0.21 + 40, pz * 0.21) + 0.25 * gnoise(px * 0.8, pz * 0.8);
          this.slab(px, pz, yaw, R0, 1 - worn - smooth(0.45, 0.95, wear) * 0.85 - (abs(o) / w) * 0.18);
        }
        at += pd;
        row++;
      }
      go += L;
    }
  }
  rounds(x, z, r0, r1, R0, worn) {
    const l = this.entries('path');
    if (!l.length) return;
    const pw = l[0].w * 1.03,
      pd = l[0].d * 1.08;
    let ring = 0;
    for (let r = r0; r <= r1; r += pd, ring++) {
      const N = r < 0.3 ? 1 : max(3, Math.round((TAU * r) / pw));
      for (let i = 0; i < N; i++) {
        const a = ((i + (ring & 1 ? 0.5 : 0)) / N) * TAU,
          px = x + sin(a) * r,
          pz = z + cos(a) * r,
          wear = 0.5 + 0.9 * gnoise(px * 0.21 + 40, pz * 0.21);
        this.slab(px, pz, a, R0, 1 - worn - smooth(0.5, 1, wear) * 0.7 - smooth(0.55, 1, (r - r0) / max(0.1, r1 - r0)) * 0.45);
      }
    }
  }
  paving() {
    const { c, site, n } = this,
      R0 = this.R(1);
    if (!this.entries('path').length) return;
    if (n.way) {
      const w = n.way.w;
      this.course(Realm.line(n), w - 0.25, R0, 0.08);
    }
    for (const o of n.doors)
      this.course(
        [
          [o.x - o.ux * 2, o.z - o.uz * 2],
          [o.ex, o.ez],
        ],
        o.w - 0.25,
        R0,
        0.1,
      );
    if (!n.r) return;
    const W = (x, z) => [site.wx(x, z), site.wz(x, z)];
    if (c.paves.length)
      for (const p of c.paves) {
        if (p.t === 0) this.course([W(p.x1, p.z1), W(p.x2, p.z2)], p.w, R0, 0.06);
        else this.rounds(...W(p.x, p.z), p.r0, p.r1, R0, 0.05);
      }
    else {
      // round the subject, and a worn road past it
      const f = c.focused;
      if (f) this.rounds(...W(f.x, f.z), f.r + 0.5, f.r + 0.5 + min(3.4, c.r * 0.28), R0, 0.05);
      const from = c.in,
        to = c.out || (f ? null : c.exits.find(e => !e.in));
      const bend = (a, b) => {
        // a curve that leaves the subject to one side
        const pts = [];
        let mx = (a[0] + b[0]) / 2,
          mz = (a[1] + b[1]) / 2;
        if (f) {
          const dx = mx - f.x,
            dz = mz - f.z,
            l = hypot(dx, dz) || 1,
            need = f.r + 2.2;
          if (l < need) {
            mx = f.x + (dx / l) * need * 1.5;
            mz = f.z + (dz / l) * need * 1.5;
          }
        }
        for (let i = 0; i <= 10; i++) {
          const t = i / 10,
            k = 1 - t;
          pts.push(W(k * k * a[0] + 2 * k * t * mx + t * t * b[0], k * k * a[1] + 2 * k * t * mz + t * t * b[1]));
        }
        return pts;
      };
      if (to) this.course(bend([from.x, from.z], [to.x, to.z]), 1.5, R0, 0.16);
      else if (f) this.course([W(from.x, from.z), W(f.x, f.z)], 1.4, R0, 0.16);
      for (const e of c.exits) if (!e.in && e !== to) this.course([W(e.x, e.z), W(e.x * 0.45, e.z * 0.45)], 1.1, R0, 0.3);
    }
  }

  // ───── the way that leads here
  along() {
    const { site, n, how } = this,
      R0 = this.R(2),
      W = site.realm.def.way || {},
      step = W.lamps === undefined ? 8.5 : W.lamps,
      L = site.wayLen,
      at = t => {
        const p = roadAt(site, t);
        return [p.x, p.z, p.yaw];
      },
      dress = this.road ? { ...how, ...this.road.dress } : how;
    if (this.road) {
      for (const { m, x, z, opts } of this.road.puts) {
        if (!this.lat.mine(x, z) || this.cleared(x, z) || !MESH_BOX[m]) continue;
        const k = this.c.kitted.all[m] || KIT.entry({ m }),
          e = opts.foot ? { ...k, r: opts.foot } : k, // an arch occupies only a foot on the ground
          r = e.r * (opts.s || 1);
        if (!opts.air && !this.empty(x, z, r * 0.45)) continue;
        const h = this.lat.at(x, z);
        if (!Number.isFinite(h)) continue;
        this.put(e, x, z, opts.yaw || 0, {
          role: 'way',
          ...opts,
          y: (opts.y || 0) + (opts.air ? h - n.y : 0),
          src: this.road.def.id,
        });
      }
    }
    if (dress.lamp && step && this.entries('lamp').length) {
      const both = R0.chance(0.5);
      let side = R0.chance(0.5) ? 1 : -1;
      const e = this.choose('lamp', R0);
      for (let t = 6.5 + R0.rnd(0, 2); t < L - 3; t += step * R0.rnd(0.85, 1.15)) {
        for (const q of both ? [-1, 1] : [side]) {
          const s = R0.of(e.s),
            tt = t + (both && q > 0 ? 0.8 : 0),
            [x, z, yaw] = at(tt),
            o = n.way.w + 0.25 + e.r * s,
            px = x + cos(yaw) * o * q,
            pz = z - sin(yaw) * o * q;
          if (!this.lat.mine(px, pz) || !this.empty(px, pz, e.r * s, 0.4)) continue;
          // now and then one has fallen
          if (e.falls && R0.chance(e.falls))
            this.put(e, px + cos(yaw) * q * 0.8, pz - sin(yaw) * q * 0.8, yaw - (q * PI) / 2 + 0.3, {
              s,
              lean: 1.42,
              y: 0.12,
              role: 'lamp',
              flames: false,
            });
          else this.stand(e, px, pz, yaw - (q * PI) / 2 + R0.rnd(-0.14, 0.14), R0, { s, role: 'lamp' });
        }
        side = -side;
      }
    }
    // things that span the way
    const over = this.entries('over');
    if (dress.over && over.length) {
      let t = R0.rnd(9, 14);
      while (t < L - 6) {
        const e = this.choose('over', R0),
          [x, z, yaw] = at(t),
          s = e.span ? max(e.s[0], (n.way.w + 0.4) / e.span) * R0.rnd(1, 1.08) : R0.of(e.s);
        if (this.lat.mine(x, z)) this.put(e, x, z, yaw, { s, sink: R0.of(e.sink), role: 'over' });
        t += (e.gap || 11) * R0.rnd(0.85, 1.4);
      }
    }
  }

  // ───── the outline: walls in groups of two to four that lean on each other, biggest at the turns, then a gap where the cliff shows
  bound() {
    const { lat, site, how } = this,
      l = this.entries('wall');
    if (!l.length || !how.wall) return;
    const R0 = this.R(3),
      T = site.T,
      at = T.wall.at === undefined ? lerp(T.bank.w[0], T.bank.w[1], 0.4) : T.wall.at,
      cover = (T.wall.cover === undefined ? 0.62 : T.wall.cover) * min(1, how.wall),
      W = e => (e.w * (e.s[0] + e.s[1])) / 2,
      big = max(...l.map(W));
    for (const line of contour(lat, at)) {
      const len = line[line.length - 1][4],
        P = s => line[clamp(Math.round((s / len) * (line.length - 1)), 0, line.length - 1)];
      let s = R0.rnd(0, 3),
        left = 0,
        lead = false;
      while (s < len - 0.8) {
        const p = P(s),
          q = P(min(len, s + 3)),
          b = P(max(0, s - 3)),
          turn = abs(wrapA(atan2(q[2], q[3]) - atan2(b[2], b[3])));
        if (left <= 0) {
          // how far to the next group: nothing at all where a street wants to be closed
          if (cover < 0.99) s += (R0.rnd(3.5, 9) * (1 - cover)) / max(0.15, cover) + (lead ? 0 : 0.01);
          left = R0.int(2, 4);
          lead = true;
          if (cover < 0.99) continue;
        }
        const density = this.density('wall', p[0], p[1]);
        if (lat.sample(lat.O, p[0], p[1], 1) > 0.55 || !density || (density < how.wall && !R0.chance(density / how.wall))) {
          s += 1.2;
          left = 0;
          continue;
        }
        // the first of a group is a large one, and so is any at a corner
        const e = this.choose('wall', R0, w => (lead || turn > 0.5 ? W(w) > big * 0.6 : true)),
          k = R0.of(e.s) * (lead ? 1.08 : R0.rnd(0.72, 1)),
          w = e.w * k,
          c = P(min(len, s + w * 0.42)),
          out = (lead ? R0.rnd(0.3, 1.1) : R0.rnd(-0.5, 0.5)) + e.d * k * 0.25,
          x = c[0] + c[2] * out,
          z = c[1] + c[3] * out,
          inward = atan2(-c[2], -c[3]);
        if (lat.mine(x, z) && lat.dist(x, z) > e.d * k * 0.35 + 0.4 && this.empty(x, z, min(e.r, w * 0.3) * k * 0.5, 0) && !this.cleared(x, z)) {
          const yaw = e.yaw === 'any' ? R0.rnd(TAU) : inward + (typeof e.yaw === 'number' ? (e.yaw * PI) / 180 : 0) + R0.rnd(-0.16, 0.16);
          this.stand(e, x, z, yaw, R0, { s: k, role: 'wall' });
          s += w * R0.rnd(0.6, 0.82);
          left--;
          lead = false;
        } else s += 0.9;
      }
    }
  }

  // ───── the bank: one big, two middling, some small, then nothing for a while
  banks() {
    const { lat, how, site } = this,
      l = this.entries('bank');
    if (!l.length || !how.bank) return;
    const R0 = this.R(4),
      sizes = l.map(e => e.h * (e.s[0] + e.s[1]) * 0.5).sort((a, b) => a - b),
      tall = sizes[Math.floor(sizes.length * 0.6)],
      low = sizes[Math.floor(sizes.length * 0.35)],
      H = e => e.h * (e.s[0] + e.s[1]) * 0.5,
      B = site.T.bank.w;
    const one = (e, x, z, k) => {
      if (!e) return null;
      const s = R0.of(e.s) * k,
        r = e.r * s,
        D = lat.dist(x, z);
      if (D < r * 0.55 + 0.15 || !lat.mine(x, z) || !this.empty(x, z, r * 0.6) || this.blocksView(x, z, r, e.h * s) || this.cleared(x, z))
        return null;
      return this.stand(e, x, z, R0.rnd(TAU), R0, { s, role: 'bank' });
    };
    for (const line of contour(lat, B[0] * 0.55)) {
      const len = line[line.length - 1][4];
      let s = R0.rnd(0, 4);
      while (s < len) {
        const p = line[clamp(Math.round((s / len) * (line.length - 1)), 0, line.length - 1)],
          out = R0.rnd(0.2, B[0] * 0.55),
          x = p[0] + p[2] * out,
          z = p[1] + p[3] * out,
          a0 = atan2(p[2], p[3]);
        const a = this.choose('bank', R0, e => H(e) >= tall),
          rate = this.density('bank', x, z),
          big = rate && one(a, x, z, 1);
        if (big) {
          const r = a.r * big.s;
          for (let i = R0.int(1, 2); i > 0; i--) {
            const e = this.choose('bank', R0, e => H(e) >= low),
              q = a0 + (i % 2 ? 1 : -1) * R0.rnd(0.9, 1.9);
            one(e, x + sin(q) * (r + e.r * 0.45), z + cos(q) * (r + e.r * 0.45), R0.rnd(0.5, 0.75));
          }
          for (let i = R0.int(2, 4); i > 0; i--) {
            const e = this.choose('bank', R0, e => H(e) <= max(low, 0.8)),
              q = a0 + PI + R0.rnd(-1.7, 1.7),
              d = r + e.r * R0.rnd(0.4, 1.5);
            one(e, x + sin(q) * d, z + cos(q) * d, R0.rnd(0.45, 0.9));
          }
        }
        s += (big ? R0.rnd(5, 10.5) : 1.6) / max(0.25, rate);
      }
    }
  }

  // ───── the seam between floor and bank
  kerbs() {
    const { lat, how } = this,
      l = this.c.kitted.role.edge || [],
      R0 = this.R(5);
    if (!l.length || !how.edge) return;
    for (const line of contour(lat, 0.35)) {
      const len = line[line.length - 1][4];
      let s = 0;
      while (s < len) {
        const p = line[clamp(Math.round((s / len) * (line.length - 1)), 0, line.length - 1)],
          here = gnoise(p[0] * 0.19 - 8, p[1] * 0.19 + 50),
          e = this.choose('edge', R0),
          k = R0.of(e.s);
        const rate = this.density('edge', p[0], p[1]);
        if (rate && here > 0.02 && lat.mine(p[0], p[1]) && this.empty(p[0], p[1], e.r * k * 0.6) && !this.cleared(p[0], p[1])) {
          const o = R0.rnd(-0.15, 0.5);
          this.stand(e, p[0] + p[2] * o, p[1] + p[3] * o, e.yaw === 'any' ? R0.rnd(TAU) : atan2(-p[2], -p[3]) + R0.rnd(-0.3, 0.3), R0, {
            s: k,
            role: 'edge',
          });
          s += (e.w * k * R0.rnd(0.9, 1.5)) / max(0.2, rate);
        } else s += 0.8;
      }
    }
  }
  // flat litter gathers in drifts near the edges; small lights gather at the feet of things that matter
  litter() {
    const { lat, how, c, site, n } = this,
      R0 = this.R(6),
      all = this.entries('floor'),
      dull = all.filter(e => !e.flames),
      lit = all.filter(e => e.flames);
    if (how.floor && dull.length) {
      const b = n.box;
      for (let z = b[1]; z < b[3]; z += 1.7)
        for (let x = b[0]; x < b[2]; x += 1.7) {
          const px = x + R0.rnd(-0.8, 0.8),
            pz = z + R0.rnd(-0.8, 0.8),
            v = R0.next(),
            D = lat.dist(px, pz);
          if (D > 1.6 || D < -5 || !lat.mine(px, pz)) continue;
          const drift = gnoise(px * 0.16 + 90, pz * 0.16) + 0.4 * gnoise(px * 0.6, pz * 0.6 + 9),
            rim = smooth(-4.5, -0.6, D);
          if (v > how.floor * rim * smooth(0.05, 0.55, drift) * 0.95) continue;
          const e = this.choose('floor', R0, q => !q.flames);
          if (e && this.empty(px, pz, e.r * 0.5)) this.stand(e, px, pz, R0.rnd(TAU), R0, { role: 'floor', flat: true });
        }
    }
    if (lit.length && n.r) {
      const spots = [];
      if (c.focused) for (let i = R0.int(2, 4); i > 0; i--) spots.push([c.focused.x, c.focused.z, c.focused.r + R0.rnd(0.35, 1)]);
      if (c.out) for (let i = R0.int(1, 3); i > 0; i--) spots.push([c.out.x * 0.93, c.out.z * 0.93, c.out.w + R0.rnd(0.1, 0.7)]);
      for (const p of c.puts) if (p.role === 'gate' && R0.chance(0.4)) spots.push([p.x, p.z, p.k.r * p.s + 0.35]);
      for (const [x, z, r] of spots) {
        const a = R0.rnd(TAU),
          px = site.wx(x + sin(a) * r, z + cos(a) * r),
          pz = site.wz(x + sin(a) * r, z + cos(a) * r),
          e = R0.pick(lit);
        if (lat.dist(px, pz) < 0.9 && !c.inWay(x + sin(a) * r, z + cos(a) * r, -0.9) && this.empty(px, pz, e.r * 0.4))
          this.stand(e, px, pz, R0.rnd(TAU), R0, { role: 'floor', y: 0.02 });
      }
    }
  }
  // soft tall things in stands behind the bank; small life where the ground is just under water
  greens() {
    const { lat, how, n } = this,
      b = n.box,
      M = LOCK,
      R0 = this.R(7),
      g = this.c.kitted.role.grow || [],
      s = this.c.kitted.role.shore || [];
    if (g.length && how.grow)
      for (let z = b[1] - M; z < b[3] + M; z += 2.6)
        for (let x = b[0] - M; x < b[2] + M; x += 2.6) {
          const px = x + R0.rnd(-1.2, 1.2),
            pz = z + R0.rnd(-1.2, 1.2),
            v = R0.next(),
            D = lat.dist(px, pz);
          if (D < 1.9 || D > M - 0.5 || !lat.mine(px, pz)) continue;
          const stand = gnoise(px * 0.085 + 200, pz * 0.085) + 0.25 * gnoise(px * 0.4, pz * 0.4);
          if (v > smooth(0.08, 0.45, stand) * 0.75 * this.density('grow', px, pz) || lat.at(px, pz) < -1.4) continue;
          const e = this.choose('grow', R0);
          if (!this.blocksView(px, pz, e.r * 0.5, 9) && this.empty(px, pz, 0.3) && !this.cleared(px, pz))
            this.stand(e, px, pz, R0.rnd(TAU), R0, { role: 'grow', flat: true });
        }
    if (s.length && how.shore)
      for (let z = b[1] - 6; z < b[3] + 6; z += 1.5)
        for (let x = b[0] - 6; x < b[2] + 6; x += 1.5) {
          const px = x + R0.rnd(-0.7, 0.7),
            pz = z + R0.rnd(-0.7, 0.7),
            v = R0.next(),
            D = lat.dist(px, pz);
          if (D < 0.35 || D > 6.5 || !lat.mine(px, pz)) continue;
          const y = lat.at(px, pz);
          if (y > 0.12 || y < -0.75) continue;
          const bed = gnoise(px * 0.2 + 300, pz * 0.2) + 0.3 * gnoise(px * 0.7, pz * 0.7);
          if (v > smooth(0.0, 0.5, bed) * 0.62 * how.shore) continue;
          const e = this.choose('shore', R0);
          if (e && this.empty(px, pz, e.r * 0.45)) this.stand(e, px, pz, R0.rnd(TAU), R0, { role: 'shore' });
        }
  }
  // what hangs from the sea
  above() {
    const { c, site, n, how } = this,
      l = this.c.kitted.role.hang || [],
      R0 = this.R(8);
    if (!l.length || !how.hang || !n.r) return;
    for (let i = 0; i < 2; i++) {
      if (!R0.chance(0.55 * how.hang)) continue;
      const e = this.choose('hang', R0),
        a = R0.rnd(TAU),
        d = n.r * R0.rnd(0.4, 1.7),
        y = R0.of(e.y || [22, 38]);
      if (site.F && site.F.seen(site.wx(sin(a) * d, cos(a) * d), site.wz(sin(a) * d, cos(a) * d))) continue;
      this.put(e, site.wx(sin(a) * d, cos(a) * d), site.wz(sin(a) * d, cos(a) * d), R0.rnd(TAU), {
        s: R0.of(e.s),
        lean: R0.rnd(-0.06, 0.06),
        roll: R0.rnd(-0.12, 0.12),
        y,
        air: true,
        role: 'hang',
      });
    }
  }
}

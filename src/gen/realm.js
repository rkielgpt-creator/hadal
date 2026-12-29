// ───────────────────────── the graph of one region: which rooms exist, where they lie, what the silt offers next ─────────────────────────
// A node is a room with the way that leads to it. Once decided, its record never changes; everything else is worked out from it.
// Records are rounded to the centimetre, so tiny differences between browsers can never add up to a different world.
const LOCK = 12, // metres of ground round every walkable edge that are fixed together with it
  SOFT = 4, // and the band beyond, where later ground may still blend in
  NOTCH = 18, // half-width of the open cut in that ring at the end of a way out
  DOORLEN = 9.5,
  APRON = 6.4; // where a fork opens out
const cm = v => Math.round(v * 100) / 100,
  // ±3.142 would cross the wrap boundary the next time a save is loaded.
  mr = v => clamp(Math.round(wrapA(v) * 1000), -3141, 3141) / 1000;
const KINDS = ['fight', 'quiet', 'vista', 'treasure'];
// All candidates use the same small rings of clearance samples.
const UNIT_RINGS = new Map();

// distance from a point to the simple outline of a node: discs and lanes, five numbers each [ax, az, bx, bz, radius], as a list of lists
// or, much faster, laid end to end in one array (quick)
function hullD(h, x, z) {
  if (h.poly) return polyD(h.poly, x, z); // a place in a country (country.js)
  if (h.quick) return flatD(h.quick, x, z);
  let d = 1e9;
  for (let i = 0; i < h.length; i++) {
    const s = h[i],
      e = segD(x, z, s[0], s[1], s[2], s[3]) - s[4];
    if (e < d) d = e;
  }
  return d;
}
function flatD(h, x, z) {
  let d = 1e9;
  for (let i = 0; i < h.length; i += 6) {
    const px = x - h[i],
      pz = z - h[i + 1],
      bx = h[i + 2],
      bz = h[i + 3],
      r = h[i + 4];
    let t = (px * bx + pz * bz) * h[i + 5];
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    const dx = px - bx * t,
      dz = pz - bz * t,
      q = dx * dx + dz * dz,
      m = d + r;
    if (m > 0 && q < m * m) d = Math.sqrt(q) - r;
  }
  return d;
}
const flatten = h => {
  const f = new Float64Array(h.length * 6);
  for (let i = 0, j = 0; i < h.length; i++) {
    const s = h[i],
      bx = s[2] - s[0],
      bz = s[3] - s[1],
      l = bx * bx + bz * bz;
    f[j++] = s[0];
    f[j++] = s[1];
    f[j++] = bx;
    f[j++] = bz;
    f[j++] = s[4];
    f[j++] = l > 0 ? 1 / l : 0;
  }
  h.quick = f;
  return h;
};
// how firmly a node holds the ground at a point: 1 fixed for ever, 0 free. d is hullD there
function lockAt(n, d, x, z) {
  if (d >= LOCK + SOFT) return 0;
  let m = 1 - smooth(LOCK, LOCK + SOFT, d);
  for (const o of n.doors) {
    const dx = x - o.ex,
      dz = z - o.ez,
      s = dx * o.ux + dz * o.uz;
    if (s <= -SOFT) continue;
    const t = Math.abs(dx * o.uz - dz * o.ux);
    if (t >= NOTCH + 8) continue;
    // A fork needs a real landing *before* a road is selected. Round
    // off the notch here, blending back to the chosen road within 5 m.
    const rim = o.fork ? smooth(2.5, 5, hypot(x - o.ax, z - o.az)) : 1;
    // A side exit can graze its own incoming road on a hairpin. Keep
    // the interior of the hull fixed outside the throat of this door.
    const flank = n.way ? 1 - smooth(11, 15, t) * (1 - smooth(1.25, 4, d)) : 1;
    m *= 1 - flank * rim * smooth(-SOFT, 0, s) * (1 - smooth(NOTCH, NOTCH + 8, t));
    if (m <= 0) return 0;
  }
  return m;
}
// a smooth way from one point and heading to another, as points about 1.3 m apart
function wayLine(ax, az, aa, bx, bz, ba, k) {
  const L = Math.sqrt((bx - ax) ** 2 + (bz - az) ** 2),
    t = L * k,
    x1 = ax + sin(aa) * t,
    z1 = az + cos(aa) * t,
    x2 = bx - sin(ba) * t,
    z2 = bz - cos(ba) * t,
    n = max(3, Math.ceil(L / 1.3)),
    out = [];
  for (let i = 0; i <= n; i++) {
    const u = i / n,
      v = 1 - u,
      a = v * v * v,
      b = 3 * v * v * u,
      c = 3 * v * u * u,
      d = u * u * u;
    out.push([a * ax + b * x1 + c * x2 + d * bx, a * az + b * z1 + c * z2 + d * bz]);
  }
  return out;
}

class Realm {
  constructor(id, seed, saved) {
    this.id = id;
    this.def = Regions.get(id);
    this.seed = (saved && saved.seed !== undefined ? saved.seed : seed) >>> 0;
    this.nodes = [];
    this.axis = this.def.axis || 0;
    this.plan();
    if (saved) this.restore(saved);
    else this.begin();
  }
  // a region as it was kept, or a new one. Descents begun before there were countries go on as they were
  static open(id, seed, saved) {
    // …but for a Shoal of which nothing beyond the first level was decided yet: nobody has seen any of it, so it can be open country
    if (saved && saved.v !== 2 && Regions.get(id).base && Regions.get(id).land !== false && saved.nodes && saved.nodes.length < 2) (seed = saved.seed), (saved = null);
    return saved ? (saved.v === 2 ? new Country(id, seed, saved) : new Realm(id, seed, saved)) : Regions.get(id).land === false ? new Realm(id, seed) : new Country(id, seed);
  }
  // a tiny region of a plain start and one chosen room, for trying rooms out
  static lone(id, seed, room) {
    const d = Regions.get(id),
      M = Object.create(Realm.prototype);
    Object.assign(M, {
      id,
      lone: true,
      def: { ...d, base: null, fork: 0 },
      seed: seed >>> 0,
      nodes: [],
      axis: 0,
      slots: ['any.start', room, null, null],
    });
    if (Rooms.defs[room] && Rooms.defs[room].kind === 'lair') M.slots.length = 3;
    M.begin();
    return M;
  }
  // the chain written out one entry a room: a template id, or null for a free choice
  plan() {
    const R0 = new Chance(gmix(this.seed, 11)),
      s = [];
    for (const c of this.def.chain || [6])
      if (typeof c === 'string') s.push(c);
      else for (let n = typeof c === 'number' ? c : R0.int(c[0], c[1]); n > 0; n--) s.push(null);
    this.slots = s;
  }
  begin() {
    const b = this.def.base;
    if (b) {
      // a region that starts with hand-made ground: it counts as the first node
      this.add({
        tpl: '',
        kind: 'base',
        seed: 1,
        x: b.x,
        z: b.z,
        yaw: 0,
        r: b.r,
        y: 0,
        slot: -1,
        from: -1,
        fd: 0,
        way: null,
        hull: b.hull,
        far: b.far || [],
        doors: [this.door({ ...b.door, main: true })],
      });
      return;
    }
    const R0 = new Chance(gmix(this.seed, 12)),
      t = Rooms.get(this.slots[0] || 'any.glade'),
      r = cm(R0.of(t.r));
    this.add(
      this.finish(
        {
          tpl: t.id,
          kind: t.kind,
          detail: 1,
          seed: (R0.next() * 4294967296) >>> 0,
          x: 0,
          z: 0,
          yaw: mr(this.axis),
          r,
          y: cm(this.levelFor(t, R0, 0.4, 0, 99)),
          slot: 0,
          from: -1,
          fd: 0,
          way: null,
        },
        t,
        R0,
      ),
    );
  }
  add(n, preview = false) {
    n.id = this.nodes.length;
    for (const o of n.doors) {
      o.ux = sin(o.yaw);
      o.uz = cos(o.yaw);
      if (o.to === undefined) o.to = -1;
    }
    n.hull = flatten(n.hull ? n.hull.slice() : Realm.hull(n));
    let x0 = 1e9,
      z0 = 1e9,
      x1 = -1e9,
      z1 = -1e9;
    for (const s of n.hull) {
      x0 = min(x0, s[0] - s[4], s[2] - s[4]);
      z0 = min(z0, s[1] - s[4], s[3] - s[4]);
      x1 = max(x1, s[0] + s[4], s[2] + s[4]);
      z1 = max(z1, s[1] + s[4], s[3] + s[4]);
    }
    n.box = [x0, z0, x1, z1];
    this.nodes.push(n);
    if (n.slot >= 0 || n.kind === 'base') {
      const k = n.doors.findIndex(o => o.main);
      this.lead = k >= 0 ? [n.id, k] : null;
    }
    if (preview) return n;
    if (n.from >= 0) this.nodes[n.from].doors[n.fd].to = n.id;
    if (n.join) this.nodes[n.join[0]].doors[n.join[1]].to = n.id;
    return n;
  }
  static hull(n) {
    const h = [];
    if (n.r) h.push([n.x, n.z, n.x, n.z, n.r + 0.4]);
    if (n.way) {
      const p = Realm.line(n);
      for (let i = 1; i < p.length; i++) h.push([p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], n.way.w + 0.5]);
    }
    for (const o of n.doors) {
      h.push([o.x, o.z, o.ex, o.ez, o.w + 0.5]);
      if (o.fork) h.push([o.ax, o.az, o.ax, o.az, APRON]);
    }
    return h;
  }
  static line(n) {
    const w = n.way;
    if (n.line) return n.line;
    // A return can start and finish at parallel doors. Run out beyond the
    // apron first, then sweep round the bank between them, tangent at both ends.
    if (w.run) {
      const [x, z, a] = w.a,
        [u, v, b] = w.b,
        p = [x + sin(a) * w.run, z + cos(a) * w.run],
        q = [u - sin(b) * w.run, v - cos(b) * w.run];
      n.line = [
        ...wayLine(x, z, a, ...p, a, 1 / 3).slice(0, -1),
        ...wayLine(...p, a, ...q, b, w.k).slice(0, -1),
        ...wayLine(...q, b, u, v, b, 1 / 3),
      ];
    } else n.line = wayLine(...w.a, ...w.b, w.k);
    return n.line;
  }
  // where the next way sets out from, a little inside the ground already fixed
  static mouth(o) {
    return o.fork ? [o.ax, o.az] : [cm(o.ex - o.ux * (SOFT + 1)), cm(o.ez - o.uz * (SOFT + 1))];
  }
  door(o) {
    const L = o.len || (o.fork ? DOORLEN + 1.5 : DOORLEN);
    o.yaw = mr(o.yaw);
    o.x = cm(o.x);
    o.z = cm(o.z);
    if (o.fork) {
      o.ax = cm(o.x + sin(o.yaw) * L);
      o.az = cm(o.z + cos(o.yaw) * L);
    }
    o.ex = cm(o.x + sin(o.yaw) * (o.fork ? L + 1.5 : L));
    o.ez = cm(o.z + cos(o.yaw) * (o.fork ? L + 1.5 : L));
    o.ux = sin(o.yaw);
    o.uz = cos(o.yaw);
    o.w = cm(o.w);
    o.y = cm(o.y);
    return o;
  }

  // ───── is there room for it? h: outline of the new piece as sample points
  // kin: the nodes it grows out of or joins, which it may touch
  free(pts, ...kin) {
    // Bound the whole group first. A distant room used to be checked once
    // per sample, including all of its spires. A spire can be outside the
    // room's own box, so give it an independent broad-phase test.
    if (!pts.length) return true;
    let x0 = Infinity, z0 = Infinity, x1 = -Infinity, z1 = -Infinity;
    for (const p of pts) {
      x0 = min(x0, p[0]);
      z0 = min(z0, p[1]);
      x1 = max(x1, p[0]);
      z1 = max(z1, p[1]);
    }
    const pad = LOCK + SOFT;
    for (let i = this.nodes.length - 1; i >= 0; i--) {
      const n = this.nodes[i], b = n.box;
      if (x1 >= b[0] - pad && z1 >= b[1] - pad && x0 <= b[2] + pad && z0 <= b[3] + pad) {
        const other = !kin.includes(n.id) && n.kind !== 'base';
        for (const p of pts) {
          const x = p[0], z = p[1];
          if (x < b[0] - pad || z < b[1] - pad || x > b[2] + pad || z > b[3] + pad) continue;
          // At d=0 the lock is maximal (the rim is solid and the flank
          // widest). A clear throat here is open for every true distance.
          if (!other && lockAt(n, 0, x, z) <= 0.002) continue;
          const d = hullD(n.hull, x, z);
          if ((d < 3.4 && other) || lockAt(n, d, x, z) > 0.002) return false;
        }
      }
      for (const s of n.far || []) {
        const r = 7 + 4 * s[2];
        if (x0 - s[0] >= r || s[0] - x1 >= r || z0 - s[1] >= r || s[1] - z1 >= r) continue;
        for (const p of pts) {
          const dx = p[0] - s[0], dz = p[1] - s[1];
          if (dx * dx + dz * dz < r * r) return false;
        }
      }
    }
    return true;
  }
  static ring(x, z, r, n, out = []) {
    let ring = UNIT_RINGS.get(n);
    if (!ring) {
      ring = [];
      for (let i = 0; i < n; i++) ring.push([sin((i / n) * TAU), cos((i / n) * TAU)]);
      UNIT_RINGS.set(n, ring);
    }
    out.push([x, z]);
    for (const p of ring) out.push([x + p[0] * r, z + p[1] * r]);
    return out;
  }
  // where the main line will go next must stay free of side rooms
  reserved(pts, more = 5) {
    const f = this.front();
    if (!f) return false;
    const o = f[1],
      h = [[o.x, o.z, o.ex + o.ux * 54, o.ez + o.uz * 54, 21]];
    return pts.some(p => hullD(h, p[0], p[1]) < more);
  }
  // the open end of the main line: [node, door], or null once the last room exists.
  // A door's own `main` says what it was when its room was decided and never changes; which door leads the line now is kept here
  front() {
    const l = this.lead;
    if (l) {
      const n = this.nodes[l[0]],
        o = n && n.doors[l[1]];
      if (o && o.to < 0) return [n, o];
    }
    return null;
  }

  // ───── pacing: what kind of place comes next
  past(n, k) {
    const out = [];
    while (n && out.length < k) {
      if (n.r) out.push(n);
      n = this.nodes[n.from];
    }
    return out;
  }
  // how wound up the player should be by now: fights add, quiet takes away
  tension(from) {
    let t = 0;
    for (const n of this.past(from, 5).reverse())
      t = n.kind === 'fight' || n.kind === 'lair' ? t + 1 : n.kind === 'base' ? 1 : n.kind === 'treasure' ? t * 0.7 : t * 0.25;
    return t;
  }
  kindWeight(kind, from, side, hurt, t = this.tension(from), last = this.past(from, 4)) {
    const w = (this.def.rooms || { fight: 3, quiet: 2, vista: 1, treasure: 1 })[kind] || 0,
      l0 = last[0] && last[0].kind;
    if (kind === 'fight') return w * (t < 0.6 ? 2.2 : t < 1.5 ? 0.9 : 0.12) * (1 - 0.3 * hurt) * (side ? 0.5 : 1);
    if (kind === 'quiet') return w * (l0 === 'quiet' || l0 === 'refuge' ? 0.04 : t > 1.4 ? 2.4 : 0.8) * (1 + 1.2 * hurt) * (side ? 0.6 : 1);
    if (kind === 'vista') return w * (last.some(n => n.kind === 'vista') ? 0 : this.nodes.length < 3 ? 0.3 : 1) * (side ? 0.7 : 1);
    return w * (l0 === 'treasure' ? 0 : 1) * (side ? 4 : 0.15);
  }
  // The registry is populated at load. Index it once per active region,
  // preserving exact registration order for each seeded weighted draw.
  pool(kind) {
    if (!this.pools) {
      const defs = Object.values(Rooms.defs);
      this.pools = Object.create(null);
      for (const k of KINDS) {
        const here = defs.filter(d => d.region === this.id && d.kind === k && !d.anchor && !d.clime),
          any = defs.filter(d => d.region === '*' && d.kind === k && !d.anchor && (here.length < 3 || d.always));
        this.pools[k] = here.concat(any);
      }
      this.pools.way = defs.filter(d => d.region === this.id && d.kind === 'way');
      this.pools.end = defs.filter(d => d.region === this.id && d.kind === 'end' && !d.anchor);
    }
    return this.pools[kind];
  }
  // Prefer unused places, then the least recent. Check the traveller's ancestry
  // too: taking a detour should not cause a repeat on the very next step.
  choose(from, side, hurt, R0, outs, taken = [], avoidKinds = []) {
    const last = this.past(from, 4),
      recent = last.slice(0, 3),
      tension = this.tension(from),
      history = this.nodes.map(n => n.tpl),
      spine = !side && new Set(this.nodes.filter(n => n.slot >= 0).map(n => n.tpl)),
      deck = KINDS.map(kind => {
        const pool = this.pool(kind).filter(t =>
          t.id !== from.tpl && !taken.includes(t.id) && (!t.once || !history.includes(t.id)) && (side || !t.exits || t.exits[1]),
        );
        const choices = pool.map(t => {
          const at = history.lastIndexOf(t.id),
            ago = history.length - at,
            cold = at < 0 ? 1 : recent.some(n => n.tpl === t.id) || ago < 3 ? 0.01 : ago < 6 ? 0.12 : 0.35,
            rank = spine && spine.has(t.id) ? cold * 0.2 : cold,
            [lo, hi] = t.exits || [0, 3],
            fit = outs >= lo && outs <= hi ? 1 : 0.6;
          return { t, rank, weight: fit * (t.weight === undefined ? 1 : t.weight) * (t.region === '*' ? 0.35 : 1) };
        });
        const rank = max(0, ...choices.map(q => q.rank));
        let w = this.kindWeight(kind, from, side, hurt, tension, last) * rank;
        if (kind === 'fight' && recent.length >= 2 && recent.slice(0, 2).every(n => n.kind === 'fight')) w = 0;
        return { kind, choices: choices.filter(q => q.rank === rank), w, rank };
      });
    // Exhaust the unseen rooms first, preserving distinct choices at a fork.
    // Never let an unused fight overrule a breather after two fights.
    const fresh = deck.filter(q => q.w && !avoidKinds.includes(q.kind)),
      unseen = fresh.filter(q => q.rank === 1),
      k = R0.weigh(unseen.length ? unseen : fresh.length ? fresh : deck, q => q.w) || deck.find(q => q.choices.length),
      pick = k && R0.weigh(k.choices, q => q.weight);
    return pick ? pick.t : null;
  }

  // Scout the same tide channels as the ground renderer, in world space.
  // The Parish streets run along high banks, the Kelp follows the deepest
  // channels, and the Shoal traces their edges. Keep an independent sampler
  // so a preview can never disturb the ground being built.
  course(o, a) {
    const sea = this.sea || (this.sea = new Current(this));
    let best = -Infinity, turn = 0;
    for (const b of [0, -0.52, 0.52, -1, 1]) {
      const dx = sin(a + b), dz = cos(a + b);
      let score = -0.12 * abs(b);
      for (const d of [19, 34, 53]) {
        sea.sample(o.ex + dx * d, o.ez + dz * d);
        score += this.id === 'parish' ? sea.shelf - 0.6 * sea.bed
          : this.id === 'kelp' ? sea.bed - 0.45 * sea.shelf : -abs(sea.bed - 0.38) + 0.35 * sea.shelf;
      }
      if (score > best) {
        best = score;
        turn = b;
      }
    }
    return turn;
  }

  // floor height for a room: some at the water, some in between, some high; never steeper than its way allows
  levelFor(t, R0, u, y0, reach) {
    const L = t.level || (this.def.terrain && this.def.terrain.level) || [-0.1, 5],
      a = L[0],
      b = L[1],
      low = max(a, min(b, 0.16 + 0.16 * u));
    let y = t.level
      ? lerp(a, b, u)
      : u < 0.42
        ? low
        : u < 0.78
          ? lerp(min(b, 0.6), min(b, 2.2), (u - 0.42) / 0.36)
          : lerp(min(b, 2.2), b, (u - 0.78) / 0.22);
    y = clamp(y, y0 - reach, y0 + reach);
    // just above the water looks like a mistake, so be in it or clear of it
    return y > 0.02 && y < 0.14 ? 0.16 : y;
  }

  // ───── one candidate: a room of template t at the end of a way from door o
  propose(n, o, t, R0, opt) {
    const W = this.def.way || {},
      len = opt.len || t.wayLen || W.len || [15, 26],
      width = W.w || [2.0, 2.8],
      bend = W.bend === undefined ? 0.7 : W.bend,
      main = !!opt.main,
      a0 = o.yaw + (opt.turn || 0),
      target = opt.target,
      aim = target && !main ? wrapA(atan2(target.ex + 23 * target.ux - o.ex, target.ez + 23 * target.uz - o.ez) - a0) : 0,
      scout = !this.probing && !this.lone && !t.anchor,
      turn = scout ? this.course(o, a0) : 0,
      S = Realm.mouth(o);
    for (let i = 0; i < (opt.tries || 60); i++) {
      const late = i / (opt.tries || 60),
        r = cm(R0.of(t.r) * (late > 0.7 ? 0.9 : 1)),
        L = R0.rnd(len[0], len[1] * (1 + late * 0.8)) - (o.fork ? -3 : DOORLEN - SOFT - 1); // len counts from room edge to room edge
      let b = R0.rnd(-1, 1) * (0.35 + bend * 1.05);
      if (target && !main) {
        // Leave room on the other bank for the second half of the trip.
        b = clamp(aim + b * (0.35 + late), -1.2, 1.2);
      } else if (scout && late < 0.5) b = lerp(b, turn, (0.5 - late) * 0.95);
      if (main) {
        // Fixed streets (the right turn in the Long Kelp) also have to go
        // forward at their far end. Start steering before entering them.
        if (t.ways && t.ways[1]) {
          const turn = wrapA(PI + ((t.ways[1] - t.ways[0]) * PI) / 180);
          b = clamp(wrapA(this.axis - a0) - 0.5 * turn + 0.4 * b, -1.5, 1.5);
        }
        // keep the main line generally going the region's way
        const e = wrapA(a0 + b - this.axis);
        if (abs(e) > 1.0) b -= (abs(e) - 1.0) * sign(e);
      }
      const a1 = a0 + b,
        ch = a0 + b * R0.rnd(0.4, 0.62),
        ex = S[0] + sin(ch) * L,
        ez = S[1] + cos(ch) * L,
        x = cm(ex + sin(a1) * r),
        z = cm(ez + cos(a1) * r);
      let yaw;
      if (t.ways) yaw = a1 + PI - (t.ways[0] * PI) / 180;
      else {
        let q = R0.rnd(-0.85, 0.85);
        if (main) q = clamp(q - 0.35 * wrapA(a1 + q - this.axis), -0.9, 0.9);
        yaw = a1 + q;
      }
      const w = cm(R0.rnd(width[0], width[1])),
        reach = max(0, L - 4) * 0.27;
      let u = R0.rnd();
      if (scout) {
        this.sea.sample(x, z);
        u = sat(u + this.sea.shelf * 0.36 - this.sea.bed * 0.33 + 0.09);
      }
      const y = cm(this.levelFor(t, R0, u, o.y, reach));
      const c = {
        tpl: t.id,
        kind: t.kind,
        seed: (R0.next() * 4294967296) >>> 0,
        x,
        z,
        yaw: mr(yaw),
        r,
        y,
        slot: main ? (opt.lead ? opt.lead.slot : n.slot) + 1 : -1,
        deep: main ? 0 : (n.deep || 0) + 1,
        from: n.id,
        fd: n.doors.indexOf(o),
        way: { a: [cm(S[0]), cm(S[1]), mr(a0)], b: [cm(ex), cm(ez), mr(a1)], k: cm(R0.rnd(0.3, 0.42)), w, y0: o.y, y1: y },
      };
      // Discard an occupied landing before sampling the whole bezier.
      if (n.kind !== 'base' && hullD(n.hull, x, z) < r + 2.65) continue;
      const ring = Realm.ring(x, z, r + 1.5, 14);
      if (!this.free(ring, n.id)) continue;
      const line = Realm.line(c),
        pts = [],
        inset = o.fork ? 5.5 : 7.5;
      let go = 0;
      for (let k = 1; k < line.length; k++) {
        // Only even samples contribute once we have passed the landing.
        if (go >= inset && k % 2) continue;
        const dx = line[k][0] - line[k - 1][0],
          dz = line[k][1] - line[k - 1][1],
          l = hypot(dx, dz) || 1;
        go += l;
        if (go < inset || k % 2) continue;
        const px = (-dz / l) * (w + 1.5),
          pz = (dx / l) * (w + 1.5);
        pts.push([line[k][0] + px, line[k][1] + pz], [line[k][0] - px, line[k][1] - pz]);
      }
      // A tight bend near a fork can bring the edge of a room back over the landing.
      if (o.fork && pts.some(p => hypot(p[0] - n.x, p[1] - n.z) < n.r + 4)) continue;
      if (!this.free(pts, n.id)) continue;
      // the way must not run back through its own room
      if (line.some((p, k) => k < line.length - 4 && abs(p[0] - x) < r + 2.2 &&
          abs(p[1] - z) < r + 2.2 && hypot(p[0] - x, p[1] - z) < r + 2.2)) continue;
      if (!main && this.reserved(pts.concat(ring))) continue;
      c.line = line;
      const f = this.finish(c, t, R0, late > 0.6, target);
      if (f && (!target || this.rejoins(f, target))) return f;
    }
    return null;
  }
  // ways out, forks, things on the horizon
  finish(c, t, R0, lax, target) {
    const isMain = c.slot >= 0,
      last = isMain && c.slot >= this.slots.length - 1,
      next = isMain && !last ? this.slots[c.slot + 1] : undefined,
      inn = c.way ? c.way.b[2] + PI : c.yaw + PI,
      doors = [],
      W = this.def.way || {},
      width = W.w || [2.0, 2.8],
      rise = t.rise ? cm(R0.of(t.rise) || 0) : 0;
    c.rise = rise;
    const put = (yaw, main, fork) => {
      const f = main ? rise : rise * smooth(-0.6, 0.6, cos(yaw - c.yaw));
      return this.door({
        yaw,
        x: c.x + sin(yaw) * c.r,
        z: c.z + cos(yaw) * c.r,
        w: R0.rnd(width[0], width[1]) + (fork ? 0.4 : 0),
        y: c.y + f,
        main: main || undefined,
        fork: fork || undefined,
      });
    };
    // samples of a way out that must be free, with enough beyond it to go on
    const clearAhead = (o, far, wide) => {
      const e = o.fork ? [o.ax, o.az] : [o.ex, o.ez],
        q = Realm.ring(e[0] + o.ux * far, e[1] + o.uz * far, wide, 8, [e]);
      return this.free(q, c.from);
    };
    const fixed = t.ways && t.ways.map(d => (d * PI) / 180);
    if (isMain && !last) {
      const fork = !this.probing && !t.anchor && next === null && this.forkHere(c, R0) && t.kind !== 'lair';
      const yaw = fixed ? c.yaw + (fixed[1] || 0) : c.yaw,
        o = put(yaw, true, fork);
      const after = next && Rooms.defs[next];
      if (abs(wrapA(yaw - this.axis)) > (after && after.ways && after.ways[1] ? 0.58 : 1.03) || !clearAhead(o, 22, 16)) return null;
      doors.push(o);
    }
    if (this.probing) {
      c.doors = doors;
      c.last = last || undefined;
      c.far = [];
      return c;
    }
    // side ways, if there is ground for them
    const e = t.exits || [0, 3],
      sideP = this.def.side === undefined ? 0.6 : this.def.side;
    let want = fixed ? max(0, fixed.length - 2) : isMain ? (R0.chance(sideP) ? (R0.chance(0.3) ? 2 : 1) : 0) : c.deep < 2 && R0.chance(0.7) ? 1 : 0;
    const taken = [inn].concat(doors.map(o => o.yaw)),
      aims = fixed ? [] : this.aims(c, isMain);
    if (target) {
      want = 1;
      aims.unshift(...[13, 28, 6, 42].map(s => atan2(target.ex + s * target.ux - c.x, target.ez + s * target.uz - c.z)));
    } else if (isMain && aims.length && !want && R0.chance(0.9)) want = 1;
    else if (isMain && !fixed && !aims.length && !want && R0.chance(0.5)) want = 1;
    // Side paths can continue once. Minimum exits apply to the main route only.
    want = last ? 0 : isMain ? clamp(want, max(0, e[0] - doors.length), max(0, e[1] - doors.length)) : c.deep < 2 && e[1] ? want : 0;
    if (fixed) want = min(want, max(0, fixed.length - 2));
    for (let k = 0; k < 16 && want > 0; k++) {
      const yaw = fixed
        ? c.yaw + fixed[2 + (k % max(1, fixed.length - 2))]
        : k < aims.length
          ? aims[k] + R0.rnd(-0.12, 0.12)
          : isMain
            ? c.yaw + (R0.chance(0.5) ? 1 : -1) * (k === 0 ? R0.rnd(1.26, 1.65) : R0.rnd(0.95, 2.3))
            : inn + PI + R0.rnd(-1.5, 1.5);
      if (taken.some(a => abs(wrapA(a - yaw)) < (fixed ? 0.3 : 0.92))) continue;
      const o = put(yaw, false, false);
      if (!clearAhead(o, 13, 8)) continue;
      // two ways out must not run into each other
      if (doors.some(p => hypot(p.ex - o.ex, p.ez - o.ez) < (p.main ? 26 : 21))) continue;
      if (
        !isMain &&
        this.reserved(
          [
            [o.ex, o.ez],
            [o.ex + o.ux * 14, o.ez + o.uz * 14],
          ],
          7,
        )
      )
        continue;
      doors.push(o);
      taken.push(yaw);
      want--;
    }
    if (target && !doors.some(o => !o.main)) return null;
    if (doors.length < e[0] && !last && isMain && !lax) return null;
    c.doors = doors;
    c.last = last || undefined;
    this.pace(c, t, R0);
    this.horizon(c, R0);
    return c;
  }
  // Look into the opening beyond a nearby exit, rather than straight at
  // the room behind it. Pairs of side roads can then meet round the bank.
  aims(c, isMain) {
    const out = [],
      f = this.front();
    for (const n of this.nodes)
      for (const q of n.doors) {
        if (q.to >= 0 || (!isMain && f && q === f[1]) || (n.id === c.from && n.doors[c.fd] === q)) continue;
        const dx = q.ex - c.x,
          dz = q.ez - c.z,
          d = hypot(dx, dz);
        if (d < c.r + 15 || d > c.r + (isMain ? 98 : 76) || (dx * q.ux + dz * q.uz) / d > 0.66) continue;
        // A gap across a bend can cut out several rooms. Prefer that to
        // doubling back to the room we just came from.
        const score = d + (n.id === c.from ? 43 : 0);
        for (const extra of [45, 22, 8]) out.push([score, atan2(dx + q.ux * extra, dz + q.uz * extra)]);
      }
    out.sort((a, b) => a[0] - b[0]);
    const l = out.slice(0, 6).map(a => a[1]);
    if (!isMain) {
      if (f) l.push(atan2(f[1].ex + f[1].ux * 34 - c.x, f[1].ez + f[1].uz * 34 - c.z));
      l.push(this.axis);
    }
    return l;
  }
  forkHere(c, R0) {
    const p = this.def.fork === undefined ? 0.45 : this.def.fork,
      last = this.past(this.nodes[c.from], 1)[0];
    // A single free room between anchors cannot host a choice. Save the
    // last guaranteed fork for a pair of remaining free slots.
    if (p && !this.nodes.some(n => n.doors.some(o => o.fork)) &&
        !this.slots.some((s, i) => i > c.slot && s === null && this.slots[i + 1] === null)) return true;
    return R0.chance(last && last.doors.some(o => o.fork) ? p * 0.35 : p * 1.25);
  }
  // a place to rest, and how much may live here
  pace(c, t, R0) {
    let since = 0;
    for (const n of this.past(this.nodes[c.from], 9)) {
      if (n.rest || n.kind === 'base') break;
      since++;
    }
    const next = this.slots[c.slot + 1],
      before = next && Rooms.defs[next] && Rooms.defs[next].kind === 'lair';
    c.rest =
      t.kind === 'refuge' ||
      t.kind === 'gate' ||
      (t.kind !== 'lair' && c.slot >= 0 && (since >= 4 || (since >= 2 && t.kind === 'quiet') || before)) ||
      undefined;
    const far = this.slots.length > 1 ? max(0, c.slot) / (this.slots.length - 1) : 0,
      f = t.foes || (t.kind === 'fight' ? [2, 4] : t.kind === 'treasure' ? [1, 2] : [0, 0]);
    c.cost = Math.round(lerp(f[0], f[1], sat(far * 0.7 + R0.rnd(0, 0.45))) * 10) / 10;
  }
  // black shapes in the distance, set down where nothing will be built on them
  horizon(c, R0) {
    c.far = [];
    const has = (this.def.kit || []).some(k => k.role === 'spire' || (k.role.includes && k.role.includes('spire')));
    if (!has) return;
    const outline = Realm.hull(c), near = (q, x, z) => {
      const dx = q[0] - x, dz = q[1] - z;
      return abs(dx) < 20 && abs(dz) < 20 && hypot(dx, dz) < 20;
    };
    for (let i = 0; i < 10 && c.far.length < 3; i++) {
      const a = c.yaw + R0.rnd(0.5, TAU - 0.5),
        d = c.r + R0.rnd(26, 42),
        x = cm(c.x + sin(a) * d),
        z = cm(c.z + cos(a) * d),
        s = cm(R0.rnd(0.8, 1.6));
      if (
        hullD(outline, x, z) < 20 ||
        c.doors.some(o => hullD([[o.x, o.z, o.ex + o.ux * 60, o.ez + o.uz * 60, o.main ? 22 : 14]], x, z) < 6 * s)
      )
        continue;
      if (c.far.some(q => near(q, x, z))) continue;
      if (this.nodes.some(n => {
        const b = n.box;
        return (x >= b[0] - 20 && z >= b[1] - 20 && x <= b[2] + 20 && z <= b[3] + 20 && hullD(n.hull, x, z) < 20) ||
          (n.far || []).some(q => near(q, x, z));
      })) continue;
      const f = this.front();
      if (
        f &&
        !(f[0].id === c.from && f[0].doors[c.fd] === f[1]) &&
        hullD([[f[1].ex, f[1].ez, f[1].ex + f[1].ux * 60, f[1].ez + f[1].uz * 60, 22]], x, z) < 6 * s
      )
        continue;
      c.far.push([x, z, s]);
    }
  }

  // a side way may take over the main line, as long as the player has not gone on past the room it branched from:
  // the old way on is then left as a second road to the same place, which is how most loops come about
  leads(n, o) {
    const f = this.front();
    if (!f || f[1] === o || n.slot >= 0) return null;
    // only if it heads the region's way and has not fallen behind, or the line could wind back into itself
    if (abs(wrapA(o.yaw - this.axis)) > 1.1 || (o.ex - f[1].ex) * sin(this.axis) + (o.ez - f[1].ez) * cos(this.axis) < -12) return null;
    for (let m = n, k = 0; m && k < 4; m = this.nodes[m.from], k++) if (m === f[0]) return f[0];
    return null;
  }
  // ───── what the silt offers at an undecided way: one place, or two or three at a fork
  offer(n, o, hurt = 0) {
    if (o.to >= 0) return [this.nodes[o.to]];
    const f = this.front(),
      first = !!f && f[1] === o;
    if (o.heads && o.offeredAt === this.nodes.length) return o.heads;
    const k = n.doors.indexOf(o),
      R0 = new Chance(gmix(gmix(this.seed, 1000 + n.id), 77 + k)),
      lead = this.leads(n, o);
    let out = [];
    if (first || lead) out = this.onward(n, o, hurt, R0, lead).filter(c => c.last || this.route(c));
    if (first && !out.length) {
      // No side road is allowed to consume the last possible route.
      const c = this.route();
      if (c) out.push(c);
      else throw new Error('No onward road in ' + this.id + ' at room ' + n.id);
    }
    if (!out.length) {
      // For two neighbouring rooms a parallel lane buys very little. Try
      // threading it through a third place worth a visit. Keep direct cuts
      // between distant branches, where they can save a long walk.
      const c = this.loop(n, o, R0),
        other = c && this.nodes[c.join[0]],
        adjacent = other && (other.id === n.from || n.id === other.from);
      if (n.slot >= 0 && (!c || adjacent)) {
        const stop = this.detour(n, o, hurt, R0.fork(220));
        if (stop && (!f || this.route(stop))) out.push(stop);
      }
      if (!out.length && c && (!f || this.route(c))) out.push(c);
      if (!out.length) {
        const t = this.choose(n, true, hurt, R0, R0.chance(0.35) ? 1 : 0),
          c = (t && this.propose(n, o, t, R0, { tries: 24 })) || this.nook(n, o, R0);
        out.push(c && (!f || this.route(c)) ? c : this.blind(n, o));
      }
    }
    for (const c of out) {
      // Existing rooms and saved preview heads predate the new scenery.
      // Mark only decisions generated here, never a restored record.
      c.detail = 1;
      c.hurt = hurt || undefined;
      this.wayStyle(c, n);
    }
    o.offeredAt = this.nodes.length;
    o.heads = out;
    return out;
  }
  // Scout a relay between two open banks. A private copy tests the second
  // road against the first, its spires and the onward reserve. Only the
  // first room is offered. Both ends remain ordinary decisions afterwards.
  detour(n, o, hurt, R0) {
    const f = this.front(), banks = [];
    for (const m of this.nodes) {
      if (m === n) continue;
      for (const q of m.doors) {
        if (q.to >= 0 || (f && q === f[1])) continue;
        const dx = q.ex - o.ex, dz = q.ez - o.ez, d = hypot(dx, dz);
        if (d < 18 || d > 96 || dx * o.ux + dz * o.uz < -d * 0.6 || dx * q.ux + dz * q.uz > d * 0.6) continue;
        banks.push({ q, score: d + (m.id === n.from || m.from === n.id ? 36 : 0) });
      }
    }
    if (!banks.length) return null;
    const t = this.choose(n, true, hurt, R0, 1);
    if (!t || t.ways || (t.exits && !t.exits[1])) return null;
    banks.sort((a, b) => a.score - b.score);
    for (const { q } of banks.slice(0, 2)) {
      const c = this.propose(n, o, t, R0, { tries: 14, target: q });
      if (c) return c;
    }
    return null;
  }
  rejoins(c, target) {
    const M = this.survey();
    const probe = M.add({ ...c }, true),
      door = probe.doors.find(q => !q.main),
      back = M.loop(probe, door, new Chance(c.seed), target);
    return back && (!M.front() || M.route(back));
  }
  // Streets have a separate stream of chance. Adding a style never changes
  // which doors exist or what a room contains. Record the selection so an
  // update cannot change an existing road when the player returns to it.
  wayStyle(c, parent) {
    const w = c.way;
    if (!w || c.kind === 'end') return;
    const len = hypot(w.a[0] - w.b[0], w.a[1] - w.b[1]),
      bend = abs(wrapA(w.a[2] - w.b[2])),
      R0 = new Chance(gmix(c.seed, 117));
    if (len < 14.5 || (!c.join && R0.chance(0.2))) return;
    const previous = parent.way && parent.way.tpl,
      match = (v, pair, fall) => pair ? 1 / (1 + abs(v - clamp(v, pair[0], pair[1])) * fall) : 1,
      t = R0.weigh(this.pool('way'), d =>
        (d.weight || 1) * (d.id === previous ? 0.08 : 1) *
        match(len, d.len, 0.22) * match(w.w, d.w, 3.5) * match(bend, d.bend, 3.5),
      );
    if (t) w.tpl = t.id;
  }
  // the next room of the main line, or a choice of them
  onward(n, o, hurt, R0, lead) {
    const slot = this.slots[(lead ? lead.slot : n.slot) + 1];
    if (slot) return [this.force(n, o, Rooms.get(slot) || Rooms.get('any.glade'), R0, lead)].filter(c => c);
    const out = [],
      names = [],
      kinds = [],
      sideP = this.def.side === undefined ? 0.6 : this.def.side,
      want = o.fork ? (R0.chance(0.4) ? 3 : 2) : 1,
      turns = want === 3 ? [-0.78, 0, 0.78] : want === 2 ? [-0.6, 0.6] : [0];
    for (const turn of turns)
      for (let q = 0; q < 3; q++) {
        const t = this.choose(n, false, hurt, R0, 1 + (R0.chance(sideP) ? 1 : 0), names, kinds);
        if (!t) break;
        const opt = { turn: turn + R0.rnd(-0.1, 0.1), tries: 30, lead, main: true },
          // If a branch takes over the main road, leave a way back to
          // the original crossroads whenever both banks permit it.
          back = lead && !t.ways && (!t.exits || t.exits[1] > 1) && this.front()[1],
          c = (back && this.propose(n, o, t, R0.fork(221), { ...opt, tries: 8, target: back })) || this.propose(n, o, t, R0, opt);
        if (!c) continue;
        names.push(t.id);
        kinds.push(t.kind);
        out.push(c);
        break;
      }
    if (!out.length) {
      const t = this.choose(n, false, hurt, R0, 1) || Rooms.get('any.glade');
      out.push(this.force(n, o, t, R0, lead));
    }
    return out.filter(c => c);
  }
  // A private view of the existing pieces, with the same prototype for
  // every probe. The original graph, renderer and preview caches stay out.
  survey() {
    const M = Object.create(Realm.prototype);
    M.id = this.id;
    M.def = this.def;
    M.seed = this.seed;
    M.nodes = this.nodes.slice();
    M.axis = this.axis;
    M.slots = this.slots;
    M.lead = this.lead;
    M.lone = this.lone;
    return M;
  }
  // Check a continuation through *all* remaining story anchors on a private
  // graph. No meshes, side branches, spires or writes to existing doors.
  // Each leg has a stream keyed by slot, so any suffix can be reproduced from
  // a save. Usually the player will choose a different, richer road instead.
  route(candidate) {
    const M = this.survey();
    M.probing = true;
    if (candidate) M.add({ ...candidate }, true);
    let first = null;
    while (M.front()) {
      const [n, o] = M.front(),
        slot = n.slot + 1,
        R0 = new Chance(gmix(M.seed, 510 + slot)),
        t = Rooms.defs[M.slots[slot] || 'any.glade'],
        c = t && M.force(n, o, t, R0);
      if (!c) return null;
      if (!first) {
        // Only this leg can be returned as a fallback. Later probes need
        // geometry alone and start their own independent stream of chance.
        M.pace(c, t, R0);
        first = c;
      } else if (c.last) break; // no further collision tests need its hull
      M.add(c, true);
    }
    return first;
  }
  force(n, o, t, R0, lead) {
    // Don't spend hundreds of tries looking for a path from an optional
    // opening when the original route on the other side is already viable.
    for (const len of [null, [25, 38], [39, 54]]) {
      const c = this.propose(n, o, t, R0, { tries: 32, len, lead, main: true });
      if (c) return c;
    }
    return null;
  }
  // a way that turns out to lead nowhere: a few steps more, and rock
  blind(n, o) {
    const S = Realm.mouth(o),
      end = [2.2, 1.2, 0.2, -1.4].find(e => {
        const x = o.ex + o.ux * (e + o.w + 0.5),
          z = o.ez + o.uz * (e + o.w + 0.5);
        return this.nodes.every(m => m === n || hullD(m.hull, x, z) > 2.6);
      }),
      e = end === undefined ? -2.4 : end;
    return {
      tpl: '',
      kind: 'end',
      seed: gmix(n.seed, 40 + n.doors.indexOf(o)),
      x: cm(o.ex),
      z: cm(o.ez),
      yaw: o.yaw,
      r: 0,
      y: o.y,
      slot: -1,
      deep: 9,
      from: n.id,
      fd: n.doors.indexOf(o),
      way: { a: [S[0], S[1], o.yaw], b: [cm(o.ex + o.ux * e), cm(o.ez + o.uz * e), o.yaw], k: 0.33, w: o.w, y0: o.y, y1: o.y },
      doors: [],
      far: [],
    };
  }
  // a small round end to a way that has no room to lead anywhere
  nook(n, o, R0) {
    const ends = this.pool('end').filter(t => !this.nodes.some(m => m.tpl === t.id)),
      t = R0.pick(ends.length ? ends : [Rooms.defs['any.nook']]);
    // The door has already used the first nine metres of road. A shorter
    // passage would put the whole alcove in the bank we just came out of.
    return t && this.propose(n, o, t, R0, { tries: 16, len: [15, 18] });
  }
  // Bring two open roads together. An arching return can join even
  // parallel roads. The straight section at each end keeps the join level
  // and prevents the bend from cutting into an already built bank.
  loop(n, o, R0, target) {
    const f = this.front();
    let best = null;
    for (const m of this.nodes) {
      if (m === n) continue;
      for (const q of m.doors) {
        if (q.to >= 0 || (f && q === f[1]) || (target && q !== target)) continue;
        const dx = q.ex - o.ex,
          dz = q.ez - o.ez,
          d = hypot(dx, dz);
        if (d < 9 || d > 64 || abs(q.y - o.y) > d * 0.24) continue;
        const f0 = (dx * o.ux + dz * o.uz) / d,
          f1 = -(dx * q.ux + dz * q.uz) / d;
        if (min(f0, f1) < -0.45) continue;
        const w = cm(min(o.w, q.w)),
          c = {
            tpl: '',
            kind: 'loop',
            seed: (R0.next() * 4294967296) >>> 0,
            yaw: 0,
            r: 0,
            y: cm((o.y + q.y) / 2),
            slot: -1,
            deep: 9,
            from: n.id,
            fd: n.doors.indexOf(o),
            join: [m.id, m.doors.indexOf(q)],
            way: { a: [...Realm.mouth(o), o.yaw], b: [...Realm.mouth(q), mr(q.yaw + PI)], k: 0.4, w, y0: o.y, y1: q.y },
            doors: [],
            far: [],
          };
        for (const k of d < 18 ? [0.4] : [0.42, 0.69, 0.93]) {
          c.way.k = k;
          c.way.run = min(9, d * 0.45);
          c.line = null;
          const line = Realm.line(c), pts = [];
          let go = 0, total = 0, ok = true;
          for (let i = 1; i < line.length; i++) total += hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]);
          if (total > 91) break;
          for (let i = 1; i < line.length; i++) {
            const x = line[i][0], z = line[i][1], ax = x - line[i - 1][0], az = z - line[i - 1][1],
              l = hypot(ax, az) || 1;
            go += l;
            if (go < 7.5 || total - go < 7.5) continue;
            if (go > 11.5 && total - go > 11.5 && (hullD(n.hull, x, z) < 2.6 || hullD(m.hull, x, z) < 2.6)) {
              ok = false;
              break;
            }
            const ox = (az / l) * (w + 1.2), oz = (-ax / l) * (w + 1.2);
            pts.push([x - ox, z - oz], [x + ox, z + oz], line[i]);
          }
          if (!ok || !this.free(pts, n.id, m.id) || this.reserved(pts)) continue;
          const mid = line[line.length >> 1];
          c.x = cm(mid[0]);
          c.z = cm(mid[1]);
          const score = total - (m.id === n.from || n.id === m.from ? 0 : 24);
          if (!best || score < best.score) best = { score, c };
          break;
        }
      }
    }
    return best && best.c;
  }
  // make one of the offers real
  decide(n, o, k = 0, hurt = 0) {
    if (o.to >= 0) return this.nodes[o.to];
    const l = this.offer(n, o, hurt),
      c = l[clamp(k, 0, l.length - 1)];
    if (!c) return null;
    // A newly decided road can close a loop, take over the lead, occupy the
    // ground of a preview, or consume a unique room. Invalidate every preview.
    for (const m of this.nodes)
      for (const q of m.doors)
        if (q.heads) {
          delete q.heads;
          delete q.offeredAt;
        }
    return this.add(c);
  }

  // ───── saving: the records themselves, nothing that can be worked out again
  static record(n) {
    const D = o => ({
      yaw: o.yaw,
      x: o.x,
      z: o.z,
      w: o.w,
      y: o.y,
      len: o.len,
      main: o.main,
      fork: o.fork,
      to: o.to,
      offeredAt: o.heads ? o.offeredAt : undefined,
      heads: o.heads ? o.heads.map(Realm.record) : undefined,
    });
    const r = { doors: n.doors.map(D) };
    for (const k of RECORD) if (n[k]) r[k] = n[k];
    return r;
  }
  records(from = 0) {
    return this.nodes.slice(from).map(Realm.record);
  }
  save() {
    return { seed: this.seed, slots: this.slots, lead: this.lead, nodes: this.records() };
  }
  // a kept record made whole again
  whole(r) {
    const c = {
      tpl: '',
      seed: 0,
      x: 0,
      z: 0,
      yaw: 0,
      r: 0,
      y: 0,
      from: 0,
      fd: 0,
      slot: 0,
      ...r, // zeros are left out of a record
      way: r.way || null,
      far: r.far || [],
      doors: r.doors.map(o => this.door({ ...o })),
    };
    if (c.kind === 'base') Object.assign(c, { hull: this.def.base.hull, far: this.def.base.far || [] });
    for (const o of c.doors) if (o.heads) o.heads = o.heads.map(h => this.whole(h));
    return c;
  }
  adopt(list) {
    for (const r of list) {
      const c = this.whole(r),
        to = c.doors.map(o => o.to);
      this.add(c);
      c.doors.forEach((o, i) => (o.to = to[i]));
    }
  }
  restore(s) {
    this.slots = s.slots;
    this.adopt(s.nodes);
    if (s.lead !== undefined) this.lead = s.lead;
  }
}
const RECORD = [
  'tpl',
  'kind',
  'seed',
  'x',
  'z',
  'yaw',
  'r',
  'y',
  'slot',
  'deep',
  'from',
  'fd',
  'join',
  'way',
  'rise',
  'rest',
  'cost',
  'hurt',
  'last',
  'far',
  'flags',
  'seen',
  'been',
  'detail',
];

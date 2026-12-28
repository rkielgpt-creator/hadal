// ───────────────────────── ground: what the land does at any point of a decided node ─────────────────────────
// A Site is a node together with what its room's build() asked for. Its land is a pure function of its own record,
// and where sites meet the older one always wins (lockAt), so nothing already built can move.
const TERRAIN = {
  level: [-0.1, 5],
  floor: { amp: 0.12, freq: 0.12, wet: 0.35 },
  bank: { w: [3, 6], drop: 0.55 },
  wall: { h: [6, 14], steep: 0.9, rough: 0.6 },
  open: 0.35,
  mat: 'sand',
  rock: 'stone',
  tint: { floor: ['#343a37', '#6a6f64'], wet: '#232c28', rock: ['#2c3533', '#5b6661'], growth: '#27392c' },
};
const DEEP = -2.3; // the floor of the black water on open sides
let gD = 0, // signed distance to walkable ground, negative inside
  gF = 0, // floor height
  gO = 0, // 1 where the side is open, 0 where it is walled
  gB = 0; // the level of the country here, whatever steps and pools the room cut into it

const smin = (a, b, k) => {
  const h = max(k - abs(a - b), 0) / k;
  return min(a, b) - h * h * k * 0.25;
};
// signed distance to a box with rounded corners
const boxD = (x, z, w, d, r) => {
  const a = abs(x) - w + r,
    b = abs(z) - d + r;
  return sqrt(max(a, 0) ** 2 + max(b, 0) ** 2) + min(max(a, b), 0) - r;
};
const segD = (x, z, x1, z1, x2, z2) => {
  const bx = x2 - x1,
    bz = z2 - z1,
    t = sat(((x - x1) * bx + (z - z1) * bz) / (bx * bx + bz * bz || 1));
  return hypot(x - x1 - bx * t, z - z1 - bz * t);
};

// height v seen as shelves s metres apart, shifted by k of a shelf
const shelfAt = (v, s, k) => {
  const q = v / s + k,
    f = Math.floor(q);
  return max(0, (f + smooth(0.45, 0.95, q - f) - k) * s);
};

class Site {
  constructor(realm, n) {
    this.n = n;
    this.current = realm.current || (realm.current = new Current(realm));
    this.realm = realm;
    const D = realm.def.terrain || {},
      T = (this.T = {});
    for (const k in TERRAIN)
      T[k] = TERRAIN[k] && TERRAIN[k].constructor === Object ? { ...TERRAIN[k], ...D[k] } : D[k] === undefined ? TERRAIN[k] : D[k];
    this.def = (n.tpl && Rooms.defs[n.tpl]) || {};
    this.cos = cos(n.yaw);
    this.sin = sin(n.yaw);
    const c = (this.c = new RoomCtx(realm, n));
    if (n.r && this.def.build)
      try {
        this.def.build(c);
      } catch (e) {
        c.warn.push('build failed: ' + ((e && e.message) || e));
      }
    this.shape(c);
    this.sides(c);
    if (n.way) this.line(Realm.line(n), n.way);
    this.tune = [gmix(n.seed, 5) % 977, gmix(n.seed, 6) % 977];
  }
  // room space to world
  wx(x, z) {
    return this.n.x + x * this.cos + z * this.sin;
  }
  wz(x, z) {
    return this.n.z - x * this.sin + z * this.cos;
  }
  shape(c) {
    const n = this.n,
      r = n.r;
    this.kind = { blob: 1, round: 2, oval: 3, court: 4, long: 5, none: 0 }[this.def.outline || 'blob'];
    this.r = r;
    this.o1 = c.R0.rnd(TAU);
    this.o2 = c.R0.rnd(TAU);
    this.wide = c.R0.chance(0.5);
    // the straight run from each way out in towards the floor
    this.lanes = c.exits.map(e => {
      const s = sin(e.yaw),
        k = cos(e.yaw);
      let tx = s * r * 0.35,
        tz = k * r * 0.35;
      if (this.kind === 0 && c.shapes.length) {
        let best = 1e9;
        for (const q of c.shapes)
          if (q[0] < 2) {
            const d = hypot(q[1] - e.x, q[2] - e.z);
            if (d < best) {
              best = d;
              tx = q[1];
              tz = q[2];
            }
          }
      }
      return [e.x, e.z, tx, tz, e.w, e.y];
    });
  }
  // which way the room is open to the water, from the region's share, the room's wishes and where the ways lie
  sides(c) {
    const N = 48,
      a = (this.openRing = new Float32Array(N + 1)),
      share = this.n.kind === 'vista' ? max(this.T.open, 0.5) : this.T.open,
      R0 = new Chance(gmix(this.n.seed, 21)),
      v = [],
      p = R0.rnd(100);
    for (let i = 0; i < N; i++) {
      const t = (i / N) * TAU;
      v.push(gnoise(p + sin(t) * 1.15, 40 + cos(t) * 1.15) + (this.n.kind === 'vista' ? 0.55 * cos(t - (c.out ? c.out.yaw + 0.9 : 0)) : 0));
    }
    const sorted = v.slice().sort((x, y) => y - x),
      th = share <= 0 ? 9 : share >= 1 ? -9 : sorted[Math.floor(share * N)];
    for (let i = 0; i < N; i++) a[i] = smooth(th - 0.14, th + 0.14, v[i]);
    for (const [yaw, w, k] of c.opens)
      for (let i = 0; i < N; i++) {
        const d = abs(wrapA((i / N) * TAU - yaw));
        a[i] = lerp(a[i], k, 1 - smooth(w * 0.5, w * 0.5 + 0.35, d));
      }
    a[N] = a[0];
  }
  line(p, w) {
    const N = p.length,
      a = (this.way = new Float64Array(N * 3));
    let s = 0;
    for (let i = 0; i < N; i++) {
      if (i) s += hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]);
      a[i * 3] = p[i][0];
      a[i * 3 + 1] = p[i][1];
      a[i * 3 + 2] = s;
    }
    this.wayLen = s;
    this.w = w;
    const road = w.tpl && Rooms.defs[w.tpl];
    if (road && road.kind === 'way') this.road = new WayCtx(this, road);
    // which side of the way is open: slow changes along it, seldom both
    const R0 = new Chance(gmix(this.n.seed, 22));
    this.wayOpen = [R0.rnd(100), this.n.kind === 'end' ? -9 : (this.realm.def.way && this.realm.def.way.open) || this.T.open];
  }
  outline(x, z) {
    const r = this.r;
    if (this.kind === 2) return hypot(x, z) - r;
    if (this.kind === 1) {
      const d = hypot(x, z),
        s = d > 1e-6 ? x / d : 0,
        k = d > 1e-6 ? z / d : 1;
      return (d - r * (0.87 + 0.17 * gnoise(this.o1 + s * 1.3, this.o2 + k * 1.3))) * 0.93;
    }
    if (this.kind === 3) {
      const a = this.wide ? r * 0.98 : r * 0.72,
        b = this.wide ? r * 0.72 : r * 0.98,
        q = hypot(x / a, z / b);
      return (q - 1) * min(a, b) * 0.95;
    }
    if (this.kind === 4) return this.wide ? boxD(x, z, r * 0.84, r * 0.56, 1.2) : boxD(x, z, r * 0.6, r * 0.82, 1.2);
    if (this.kind === 5) return segD(x, z, 0, -r * 0.56, 0, r * 0.56) - r * 0.42;
    return 1e3;
  }
  // distance to the room's own floor (room space)
  roomD(x, z) {
    let d = this.outline(x, z);
    const S = this.c.shapes;
    for (let i = 0; i < S.length; i++) {
      const s = S[i];
      if (s[0] === 0) d = smin(d, hypot(x - s[1], z - s[2]) - s[3], 1.2);
      else if (s[0] === 1) {
        const a = cos(s[5]),
          b = sin(s[5]),
          px = x - s[1],
          pz = z - s[2];
        d = smin(d, boxD(px * a - pz * b, px * b + pz * a, s[3], s[4], 0.5), 0.8);
      } else if (s[0] === 2) d = smin(d, segD(x, z, s[1], s[2], s[3], s[4]) - s[5], 1);
    }
    const L = this.lanes;
    for (let i = 0; i < L.length; i++) {
      const l = L[i];
      d = smin(d, segD(x, z, l[0], l[1], l[2], l[3]) - l[4], 1.4);
    }
    for (let i = 0; i < S.length; i++) if (S[i][0] === 3) d = max(d, S[i][3] - hypot(x - S[i][1], z - S[i][2]));
    return max(d, hypot(x, z) - this.r - 0.3);
  }
  // floor height above the room's own level (room space)
  roomF(x, z) {
    const n = this.n,
      c = this.c;
    let f = 0;
    if (n.rise && c.out) {
      const u = sin(c.out.yaw) - sin(c.in.yaw),
        v = cos(c.out.yaw) - cos(c.in.yaw),
        l = hypot(u, v) || 1;
      f = n.rise * smooth(-0.62, 0.62, (x * u + z * v) / l / this.r);
    }
    for (const q of c.floors) {
      let d,
        h = q.h;
      if (q.t === 0) d = hypot(x - q.x, z - q.z) - q.r;
      else if (q.t === 1) {
        const a = cos(q.yaw),
          b = sin(q.yaw),
          px = x - q.x,
          pz = z - q.z;
        d = boxD(px * a - pz * b, px * b + pz * a, q.w, q.d, 0.4);
      } else {
        const bx = q.x2 - q.x1,
          bz = q.z2 - q.z1,
          t = sat(((x - q.x1) * bx + (z - q.z1) * bz) / (bx * bx + bz * bz || 1));
        d = hypot(x - q.x1 - bx * t, z - q.z1 - bz * t) - q.w;
        h = lerp(q.h1, q.h2, t);
      }
      // A high tide pool may dry up inland. Never dig a sheer pit to reach sea level.
      if (q.abs) h = max(h - n.y, -min(0.85, q.soft * 0.38));
      const soft = q.sheer ? q.soft : max(q.soft, abs(h - f) * 2.3);
      if (d < soft) f = lerp(f, h, 1 - smooth(0, soft, d));
    }
    // level with each way where it joins
    const L = this.lanes;
    for (let i = 0; i < L.length; i++) {
      const l = L[i],
        d = hypot(x - l[0], z - l[1]) - l[4];
      if (d < 3.6) f = lerp(f, l[5], 1 - smooth(0.3, 3.6, d));
    }
    return f;
  }

  // sets gD, gF, gO for a point in the world
  walk(x, z) {
    const n = this.n;
    let D = 1e3,
      wsum = 0,
      F = 0,
      O = 0,
      B = 0;
    // room
    let dr = 1e3,
      fr = 0,
      or = 0;
    if (n.r) {
      const dx = x - n.x,
        dz = z - n.z,
        lx = dx * this.cos - dz * this.sin,
        lz = dx * this.sin + dz * this.cos;
      dr = this.roomD(lx, lz);
      if (dr < 24) {
        fr = n.y + this.roomF(lx, lz);
        const a = ((atan2(lx, lz) / TAU + 1) % 1) * 48,
          i = Math.floor(a);
        or = lerp(this.openRing[i], this.openRing[i + 1], a - i);
      }
      D = dr;
    }
    // ways out
    let dd = 1e3,
      fd = 0;
    for (let i = 0; i < n.doors.length; i++) {
      const o = n.doors[i];
      let d = segD(x, z, o.x, o.z, o.ex, o.ez) - o.w;
      if (o.fork) d = smin(d, hypot(x - o.ax, z - o.az) - APRON + 0.5, 2);
      if (d < dd) {
        dd = d;
        fd = o.y;
      }
    }
    // the way in
    let dw = 1e3,
      fw = 0,
      ow = 0;
    if (this.way) {
      const a = this.way,
        N = a.length / 3;
      let best = 1e9,
        bs = 0,
        side = 0;
      for (let i = 1; i < N; i++) {
        const x1 = a[i * 3 - 3],
          z1 = a[i * 3 - 2],
          bx = a[i * 3] - x1,
          bz = a[i * 3 + 1] - z1,
          px = x - x1,
          pz = z - z1;
        let t = (px * bx + pz * bz) / (bx * bx + bz * bz || 1);
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ex = px - bx * t,
          ez = pz - bz * t,
          e = ex * ex + ez * ez;
        if (e < best) {
          best = e;
          bs = lerp(a[i * 3 - 1], a[i * 3 + 2], t);
          side = px * bz - pz * bx;
        }
      }
      const L = this.wayLen,
        u = bs / L,
        ends = smooth(0, 6, bs) * smooth(0, 6, L - bs);
      dw = sqrt(best) - this.w.w * (1 + 0.22 * gnoise(bs * 0.16 + this.wayOpen[0], side > 0 ? 3 : 9) * ends);
      const q = sat((u - 0.12) / 0.76);
      fw = lerp(this.w.y0, this.w.y1, q * q * (3 - 2 * q));
      ow = this.road && this.road.exposed ? 1 : smooth(-0.16, 0.16, gnoise(bs * 0.055 + this.wayOpen[0], side > 0 ? 20 : 60) + (this.wayOpen[1] - 0.5) * 1.1);
    }
    D = smin(smin(dr, dd, 1.6), dw, 1.6);
    const m = min(dr, dd, dw);
    // whichever is nearest decides, softly
    for (let i = 0; i < 3; i++) {
      const d = i === 0 ? dr : i === 1 ? dd : dw;
      if (d > 900) continue;
      const w = exp(-(d - m) * 1.1);
      if (w < 0.004) continue;
      wsum += w;
      F += w * (i === 0 ? fr : i === 1 ? fd : fw);
      B += w * (i === 0 ? n.y : i === 1 ? fd : fw);
      O += w * (i === 0 ? or : i === 1 ? 0.3 : ow);
    }
    gD = D;
    gF = wsum ? F / wsum : 0;
    gB = wsum ? B / wsum : 0;
    gO = wsum ? O / wsum : 0;
  }

  // height of the land; also leaves gD, gF, gO set
  height(x, z) {
    this.walk(x, z);
    return this.land(x, z, gD, gF, gO, gB);
  }
  land(x, z, D, F, O, B) {
    const T = this.T,
      fl = T.floor,
      n1 = gfbm(x * fl.freq, z * fl.freq, 3),
      n2 = gnoise(x * 0.62, z * 0.62);
    // underfoot: slow swells, small unevenness, and hollows that hold water where the floor is low
    const sea = this.current;
    sea.sample(x, z);
    const scour = sea.swell * (0.22 * sea.shelf - 0.19 * sea.bed + 0.013 * sea.ripple);
    // Keep the original relief at ramps and ledges. The low, wet channel carries
    // further up the shore when it reaches the mouth of a gully.
    let h = F + fl.amp * (n1 * 1.06 + n2 * 0.2) + scour * (1 - 0.8 * smooth(0, 0.85, abs(F - B)));
    const low = (1 - smooth(0.08, 0.49, max(F, B))) * (1 - smooth(0.01, 0.46, abs(F - B)));
    if (fl.wet > 0 && low > 0) {
      const p = gnoise(x * 0.17 + 31, z * 0.21 - 7) + 0.35 * gnoise(x * 0.5 + 3, z * 0.5),
        th = 0.72 - fl.wet * 1.25 - sea.bed * 0.36,
        k = smooth(th, th + 0.58, p) * low;
      h -= k * (max(h, 0) + 0.095);
    }
    if (D < -1.2) return h;
    // over the edge: down to the bank
    const bw = lerp(T.bank.w[0], T.bank.w[1], sat(0.5 + 0.8 * gnoise(x * 0.09 + 60, z * 0.09))),
      drop = T.bank.drop * (0.75 + 0.7 * sat(0.5 + n2)),
      bank = F - drop * smooth(-1.0, 1.5, D) + 0.35 * n1 * smooth(0, 3, D);
    h = lerp(h, bank, smooth(-1.0, 1.2, D));
    if (D < 0.4) return h;
    const rough = T.wall.rough,
      wob = D + rough * (gnoise(x * 0.23 + 9, z * 0.23) * 1.7 + gnoise(x * 0.7, z * 0.7 + 5) * 0.5);
    // a walled side: cliffs of broken blocks, each with its own shelves
    let hc = h;
    if (T.wall.h[1] > 0 && O < 0.999) {
      const Hw = lerp(T.wall.h[0], T.wall.h[1], sat(0.5 + 0.73 * gnoise(x * 0.05 - 20, z * 0.05 + 13) + sea.shelf * 0.7 - sea.bed * 0.18)),
        run = Hw * (1.28 - T.wall.steep) + 1.4,
        up = smooth(bw, bw + run, wob);
      if (up > 0) {
        gblocks(x * 0.36 + 0.35 * gnoise(x * 0.31, z * 0.31), z * 0.36 + 0.35 * gnoise(x * 0.31 + 40, z * 0.31));
        const s = T.wall.shelf || 2.1,
          v = Hw * up,
          a = shelfAt(v, s, gcA),
          b = gcE < 0.16 ? shelfAt(v, s, gcB) : a,
          tilt = ((gcA - 0.5) * gcX + (gcB - 0.5) * gcZ) * 1.5,
          k = smooth(0, 0.16, gcE);
        hc =
          h +
          lerp(v, lerp((a + b) * 0.5, a, k) + tilt * rough * k, smooth(0, 0.12, up)) +
          (gridge(x * 0.5, z * 0.5, 2) - 0.4) * 0.55 * rough * smooth(0, 0.3, up);
      }
    }
    // an open side: the land lets go and black water begins
    let ho = h;
    if (O > 0.001) {
      const s0 = bw * 0.5 + 0.4,
        k = smooth(s0, s0 + 2.2 + max(0, F) * 0.8, wob);
      ho = lerp(h, DEEP + 0.35 * n1, k) + max(0, F) * 0.35 * (gridge(x * 0.3, z * 0.3, 2) - 0.4) * k * (1 - k) * 4;
    }
    return lerp(hc, ho, O);
  }
}

// ───── the land of several sites together: older ones first, each fixed where it holds the ground
// sites: those with a lower or equal id that could matter here, in order
class Land {
  constructor(sites) {
    this.sites = sites;
    this.D = 1e3;
    this.F = 0;
    this.O = 0;
    this.by = -1; // index into sites of the one that fixes this point, or -1
  }
  // hd: the distance to the last site's outline, if it is known already.
  // Height, floor and walkable edge are all mixed with the same weights, so where an older piece holds the ground its walls hold too
  at(x, z, hd0) {
    let rem = 1,
      h = 0,
      D = 0,
      bF = 0,
      bO = 0,
      by = -1;
    const S = this.sites,
      N = S.length,
      M = LOCK + SOFT;
    for (let i = 0; i < N && rem > 0; i++) {
      const s = S[i],
        n = s.n,
        b = n.box,
        last = i === N - 1;
      if (!last && (x < b[0] - M || z < b[1] - M || x > b[2] + M || z > b[3] + M)) continue;
      const hd = last && hd0 !== undefined ? hd0 : hullD(n.hull, x, z),
        m = lockAt(n, hd, x, z);
      if (m <= 0 && !last) continue;
      const e = s.base ? s.base(x, z) : s.height(x, z),
        w = last ? rem : rem * m;
      h += w * e;
      D += w * min(gD, 24);
      bF += w * gF;
      bO += w * gO;
      // half of an older cliff is no floor either
      if (last && rem < 1) D = max(D, abs(h - gF) - 0.6);
      rem *= 1 - m;
      if (rem <= 1e-9) {
        by = i;
        rem = 0;
      }
    }
    this.D = D;
    this.F = bF;
    this.O = bO;
    this.by = by;
    return h;
  }
}
const SILT = -0.3;

// ───────────────────────── the way to him, over stairs and ledges, for whoever hunts him through a place with several floors ─────────────────────────
// A field of metre squares that runs outward from the hero over every floor it can walk on, in slices, and only while somebody asks. Each square knows the
// next one on the way to him, and whether one has to jump down for it. On level ground without decks nobody ever asks, and nothing here runs.
//   Chase.lead(f)      where creature f should go now: null (straight at him, as ever) or {x, z, y, drop, far, none}
//   Chase.follow(f, w) steers it there. True when it is taken care of for this frame
const Chase = {
  FAR: 70, // metres of way that are looked at, at the most
  asks: new Map(), // creature → [the square it stands on, when it asked]
  LEAP: 7.5, // nobody jumps from higher
  field: null, // {to: Map node → [next node, drop], at: where he stood, t}
  job: null,
  asked: -9,
  fresh: 0, // squares whose floors were worked out since work() last looked: each is as much work as some forty steps of the way
  floors: new Map(), // square of 8 m → its floors and what divides them
  forget() {
    this.floors.clear();
    this.field = this.job = null;
    this.asks.clear();
  },
  key: (i, j, l) => ((i + 8192) * 16384 + j + 8192) * 4 + l,
  // the floors of one square of the world: h[cell × 4 + level], NaN where there is none. wall: bit 1 something stands towards +x, bit 2 towards +z,
  // bit 4 the face of a cliff: nobody walks there (World.cliffs), but one can jump down over it
  square(I, J) {
    const k = (I + 4096) * 8192 + J + 4096, sq = World.sq.get(sqKey(floor(I / 2), floor(J / 2))), rough = !!sq && sq.k;
    let s = this.floors.get(k);
    if (s) return s;
    this.fresh++;
    const h = new Float32Array(256).fill(NaN), wall = new Uint8Array(256), c = World.dk.get(k), P = c ? c.plates : [];
    this.floors.set(k, (s = { h, wall }));
    for (let a = 0; a < 8; a++)
      for (let b = 0; b < 8; b++) {
        const x = I * 8 + a + 0.5, z = J * 8 + b + 0.5, L = [];
        const g = World.land(x, z);
        const face = rough && hypot(World.land(x + 0.4, z) - World.land(x - 0.4, z), World.land(x, z + 0.4) - World.land(x, z - 0.4)) > 1.12;
        if (World.shore(x, z) < -0.15) L.push([g, g]);
        for (const q of P) {
          if (q.d.wind || x < q.b[0] || z < q.b[1] || x > q.b[2] || z > q.b[3] || !dkIn(q.e, x, z)) continue;
          const y = q.g[0] + q.g[1] * x + q.g[2] * z;
          if (y > g) L.push([y, y - q.t]);
        }
        L.sort((u, v) => u[0] - v[0]);
        const S = World.blockers(x, z, 0.3);
        let n = 0;
        for (let i = 0; i < L.length && n < 4; i++) {
          const y = L[i][0];
          if (L.some(o => o[1] > y + 0.1 && o[1] < y + 1.6) || (i + 1 < L.length && L[i + 1][0] - y < 0.3)) continue; // no headroom, or two that are one
          if (S.some(o => hypot(o[0] - x, o[1] - z) < o[2] + 0.12 && !(o.lo !== undefined && (y >= o.top - 0.35 || y + 1.6 <= o.lo)))) continue;
          if (face && y === g) wall[(a * 8 + b) * 4 + n] = 4;
          h[(a * 8 + b) * 4 + n++] = y;
        }
      }
    if (c)
      for (const w of c.walls)
        if (!w.gone)
          for (let a = max(0, floor(min(w.x0, w.x1) - I * 8 - 0.5)); a <= min(7, floor(max(w.x0, w.x1) - I * 8 + 0.5)); a++)
            for (let b = max(0, floor(min(w.z0, w.z1) - J * 8 - 0.5)); b <= min(7, floor(max(w.z0, w.z1) - J * 8 + 0.5)); b++) {
              const x = I * 8 + a + 0.5, z = J * 8 + b + 0.5;
              for (const [bit, dx, dz] of [[1, 1, 0], [2, 0, 1]]) {
                const t = this.cross(x, z, dx, dz, w);
                if (t < 0) continue;
                const foot = w.y0 + (w.y1 - w.y0) * t;
                for (let l = 0; l < 4; l++) {
                  const o = (a * 8 + b) * 4 + l;
                  if (h[o] > foot - 0.8 && h[o] < foot + w.h) wall[o] |= bit;
                }
              }
            }
    return s;
  },
  // how far along wall w the step (dx, dz) from (x, z) meets it, −1 if it does not
  cross(x, z, dx, dz, w) {
    const ex = w.x1 - w.x0, ez = w.z1 - w.z0, D = dx * ez - dz * ex;
    if (abs(D) < 1e-6) return -1;
    const u = ((w.x0 - x) * ez - (w.z0 - z) * ex) / D, v = ((w.x0 - x) * dz - (w.z0 - z) * dx) / D;
    return u >= 0 && u <= 1 && v >= -0.02 && v <= 1.02 ? clamp(v, 0, 1) : -1;
  },
  // the node nearest to somebody at p, or −1. Rather one he can stand on than the face of a cliff
  node(p) {
    let best = -1, bd = 1.6, face = 0;
    for (let r = 0; r < 2 && (best < 0 || face); r++)
      for (let i = -r; i <= r; i++)
        for (let j = -r; j <= r; j++) {
          const x = floor(p[0]) + i, z = floor(p[2]) + j, s = this.square(floor(x / 8), floor(z / 8)), o = ((x & 7) * 8 + (z & 7)) * 4;
          for (let l = 0; l < 4; l++) {
            const c = s.wall[o + l] & 4, d = abs(s.h[o + l] - p[1]) + 0.2 * (abs(i) + abs(j)) + c * 0.2;
            if (d < bd) (bd = d), (best = this.key(x, z, l)), (face = c);
          }
        }
    return best;
  },
  // what a node is: its square of the world, level and height
  of(k) {
    const l = k & 3, q = floor(k / 4), x = floor(q / 16384) - 8192, z = (q % 16384) - 8192, s = this.square(floor(x / 8), floor(z / 8));
    return { x, z, l, s, o: ((x & 7) * 8 + (z & 7)) * 4 + l, y: s.h[((x & 7) * 8 + (z & 7)) * 4 + l] };
  },
  // Where one gets at him from. On a ladder that is its foot, and its head
  spots() {
    const p = G.player, L = p.climb && p.climb.L;
    if (!L) {
      const w = this.onWind(p.pos, this.winds());
      return w ? [w[0].pts[0], w[0].pts[w[0].pts.length - 1]] : [p.pos];
    }
    const s = sin(L.yaw), c = cos(L.yaw);
    const f = Climbs.line(L, L.y0, 0.7);
    return [[f[0], L.y0, f[1]], [L.x + s * (L.in + 0.35), L.y1, L.z + c * (L.in + 0.35)]];
  },
  // Winding stairs are too narrow for metre squares. Each is a way of its own, from the square before its foot to the one at its head
  winds() {
    const l = [];
    for (const L of World.live.values())
      for (const w of (L.r.decks && L.r.decks.winds) || []) {
        if (!w.pts) {
          // along the middle of the treads, a point every half metre or so
          const m = max(4, Math.round((w.n * abs(w.da) * w.r * 0.62) / 0.55)), at = (a, d, y) => [w.x + sin(a) * d, y, w.z + cos(a) * d];
          w.pts = Array.from({ length: m + 1 }, (_, i) => at(w.a + (w.da * w.n * i) / m, w.r * 0.62, lerp(w.y0, w.y1, i / m)));
          w.pts.unshift(at(w.a, w.r + 0.55, w.y0));
          w.pts.push(at(w.a + w.da * w.n, w.r + 0.55, w.y1));
        }
        l.push(w);
      }
    return l;
  },
  // do the squares a and (x, z) at height y lie on one stair or slope, or is there a step between them?
  slopes(a, x, z, y) {
    const up = y > a.y, x0 = up ? a.x : x, z0 = up ? a.z : z, dx = up ? x - a.x : a.x - x, dz = up ? z - a.z : a.z - z;
    let h = min(a.y, y), h0 = 1e9;
    for (let i = 1; i <= 4; i++) {
      const u = x0 + 0.5 + dx * i * 0.25, v = z0 + 0.5 + dz * i * 0.25, e = World.height(u, v, h);
      if (abs(e - h) > 0.52 || (e - h0 > 0.6 && e === World.land(u, v))) return false; // bare land is climbed less steeply than stairs
      h0 = h;
      h = e;
    }
    return abs(h - max(a.y, y)) < 0.2;
  },
  // the square before its foot (e: 0) or its head (1): the nearest that is level floor and not a tread any more
  landing(w, e) {
    const p = w.pts[e ? w.pts.length - 1 : 0], y = e ? w.y1 : w.y0;
    let best = -1, d = 2;
    for (let i = -2; i < 3; i++)
      for (let j = -2; j < 3; j++) {
        const x = floor(p[0]) + i, z = floor(p[2]) + j, far = hypot(x + 0.5 - p[0], z + 0.5 - p[2]);
        if (far > d || hypot(x + 0.5 - w.x, z + 0.5 - w.z) < w.r + 0.05) continue;
        const s = this.square(floor(x / 8), floor(z / 8)), o = ((x & 7) * 8 + (z & 7)) * 4;
        for (let l = 0; l < 4; l++) if (abs(s.h[o + l] - y) < 0.35) (d = far), (best = this.key(x, z, l));
      }
    return best;
  },
  // the stair somebody at p is on, and how far up it: [stair, point], or null
  onWind(p, W) {
    for (const w of W) {
      if (abs(p[0] - w.x) > w.r + 0.2 || abs(p[2] - w.z) > w.r + 0.2 || p[1] < w.y0 + 0.1 || p[1] > w.y1 - 0.1) continue;
      let best = -1, d = 1.3;
      w.pts.forEach((q, i) => {
        const e = hypot(q[0] - p[0], (q[1] - p[1]) * 1.6, q[2] - p[2]);
        if (e < d) (d = e), (best = i);
      });
      if (best >= 0) return [w, best];
    }
    return null;
  },
  begin(p) {
    const K = this.spots().map(q => this.node(q)).filter(k => k >= 0);
    if (!K.length) return;
    // it need not look farther than those who ask
    const need = new Set();
    for (const [f, a] of this.asks) f.gone || f.dead || G.time - a[1] > 1.2 ? this.asks.delete(f) : need.add(a[0]);
    const W = this.winds(), links = new Map();
    for (const w of W) {
      w.k = [this.landing(w, 0), this.landing(w, 1)];
      if (w.k[0] >= 0 && w.k[1] >= 0 && w.k[0] !== w.k[1]) for (const e of [0, 1]) links.set(w.k[e], (links.get(w.k[e]) || []).concat([[w.k[1 - e], w, e]]));
    }
    this.job = { W, links, to: new Map(K.map(k => [k, [k, 0, 0]])), Q: [K], c: 0, i: 0, at: p.slice(), need, end: this.FAR * 2 };
  },
  // looks at so many more squares. From each, back to those from which one could come here
  work(n) {
    const J = this.job, end = performance.now() + 1.5; // and never longer than this: a square is dear while the engine has not yet warmed to it
    while (n > 0) {
      const l = J.Q[J.c];
      if (!l || J.i >= l.length) {
        J.Q[J.c] = null;
        J.i = 0;
        if (++J.c > J.end || J.c >= J.Q.length) {
          this.field = { to: J.to, at: J.at, t: G.time, W: J.W };
          this.job = null;
          return;
        }
        continue;
      }
      const k = l[J.i++], me = J.to.get(k);
      if (me[2] !== J.c) continue;
      n -= 1 + 40 * this.fresh;
      if (this.fresh && performance.now() > end) n = 0;
      this.fresh = 0;
      if (J.need.delete(k) && !J.need.size) J.end = min(J.end, J.c + 8);
      const a = this.of(k), face = a.s.wall[a.o] & 4, down = face ? me[1] : 0, set = (e, drop, c, w, up) => {
        const old = J.to.get(e);
        if (old && old[2] <= c) return;
        J.to.set(e, [k, drop, c, w, up]);
        (J.Q[c] = J.Q[c] || []).push(e);
      };
      let open = 0; // on which sides there is floor to walk on
      for (const [e, w, up] of J.links.get(k) || []) set(e, 0, J.c + 4 + round(w.pts.length * 1.2), w, up);
      for (let d = 0; d < 4; d++) {
        const x = a.x + (d === 0 ? 1 : d === 1 ? -1 : 0), z = a.z + (d === 2 ? 1 : d === 3 ? -1 : 0), s = this.square(floor(x / 8), floor(z / 8)), o = ((x & 7) * 8 + (z & 7)) * 4,
          // rails belong to the square on the lower side
          W = d === 0 ? a.s.wall[a.o] & 1 : d === 2 ? a.s.wall[a.o] & 2 : 0;
        for (let m = 0; m < 4; m++) {
          const y = s.h[o + m];
          if (y !== y) break;
          const dy = y - a.y, brow = face || s.wall[o + m] & 4;
          let cost = 0, drop = 0;
          if (!brow && abs(dy) <= 1.25 && (abs(dy) <= 0.5 || this.slopes(a, x, z, y))) {
            open |= 1 << d;
            if (W || (d === 1 && s.wall[o + m] & 1) || (d === 3 && s.wall[o + m] & 2)) continue;
            cost = 2;
          } else if (dy > (brow ? 0.2 : 0) && dy + down <= this.LEAP) {
            // down from there, if nothing else lies on the way and no rail holds it
            if ((d === 1 && s.wall[o + m] & 1) || (d === 3 && s.wall[o + m] & 2) || (d === 0 && this.railed(a, x, z, y)) || (d === 2 && this.railed(a, x, z, y))) continue;
            let free = true;
            for (let q = a.o - a.l; q < a.o - a.l + 4; q++) if (a.s.h[q] > a.y + 0.3 && a.s.h[q] < y + 1.7) free = false;
            if (!free) continue;
            drop = dy + down;
            cost = 5 + round(dy + (fallHarm(drop) - fallHarm(down)) * 50);
          } else continue;
          set(this.key(x, z, m), drop, J.c + cost);
        }
      }
      for (let d = 0; d < 4; d++) {
        const e = this.corner(a, d, open);
        if (e >= 0) set(e, 0, J.c + 3);
      }
    }
  },
  // A narrow floor that runs askew over the metre squares joins them only at their corners: across one, where neither side has any floor.
  // d: which corner, open: the sides that have floor (bit 0 +x, 1 −x, 2 +z, 3 −z). The square there, or −1
  corner(a, d, open) {
    const i = d & 1, j = d >> 1;
    if (open & (1 << i) || open & (4 << j)) return -1;
    const x = a.x + (i ? -1 : 1), z = a.z + (j ? -1 : 1), s = this.square(floor(x / 8), floor(z / 8)), o = ((x & 7) * 8 + (z & 7)) * 4;
    for (let m = 0; m < 4; m++) {
      const y = s.h[o + m];
      if (y !== y) break;
      if (abs(y - a.y) > 0.9 || (s.wall[o + m] | a.s.wall[a.o]) & 4 || !this.slopes(a, x, z, y)) continue;
      return World.through([a.x + 0.5, a.y + 0.4, a.z + 0.5], [x + 0.5, y + 0.4, z + 0.5], true, true) >= 1 ? this.key(x, z, m) : -1;
    }
    return -1;
  },
  // a rail along the edge of a floor at height y, between the square a and the one at (x, z) it belongs to
  railed(a, x, z, y) {
    const c = World.dk.get(dkKey(x + 0.5, z + 0.5));
    if (c)
      for (const w of c.walls) {
        if (w.gone) continue;
        const t = this.cross(a.x + 0.5, a.z + 0.5, x - a.x, z - a.z, w);
        if (t < 0) continue;
        const f = w.y0 + (w.y1 - w.y0) * t;
        if (y > f - 0.8 && y < f + w.h) return true;
      }
    return false;
  },
  step() {
    if (!this.job && G.time - this.asked > 0.8) return void (this.field && G.time - this.field.t > 6 && (this.field = null));
    const p = G.player, F = this.field;
    if (!this.job && !p.aloft && (!F || G.time - F.t > (dist2(F.at, p.pos) > 1.5 || abs(F.at[1] - p.pos[1]) > 1 ? 0.35 : 3))) return void this.begin(p.pos); // (its first squares are enough for one picture)
    if (this.job) this.work(180);
  },
  // can f go to him as the crow flies: the same floor all the way, no gulf, no rail?
  straight(a, b) {
    const dx = b[0] - a[0], dz = b[2] - a[2], l = hypot(dx, dz), n = Math.ceil(l / 0.5);
    let y = a[1];
    for (let i = 1; i <= n; i++) {
      const e = World.height(a[0] + (dx * i) / n, a[2] + (dz * i) / n, y);
      if (abs(e - y) > 0.52) return false;
      y = e;
    }
    if (abs(y - b[1]) > 0.7) return false;
    return !World.dk.size || World.through([a[0], a[1] + 0.35, a[2]], [b[0], b[1] + 0.35, b[2]], true, true) >= 1;
  },
  lead(f, dt) {
    const p = G.player.pos;
    if (!World.dk.size && !World.uneven(f.pos[0], f.pos[2]) && !World.uneven(p[0], p[2])) return null;
    const m = f.trail_ || (f.trail_ = { t: random() * 0.2, way: null, none: 0 });
    if ((m.t -= dt) > 0) return m.way;
    m.t = 0.16;
    if (G.time < m.shuns) return (m.way = { none: true });
    const F = this.field, W = F ? F.W : [], his = this.onWind(p, W);
    if (dist2(f.pos, p) > 34 || (his ? abs(p[1] - f.pos[1]) < 0.7 && this.straight(f.pos, p) : this.spots().some(q => this.straight(f.pos, q)))) return (m.way = null);
    this.asked = G.time;
    const on = this.onWind(f.pos, W);
    if (on) {
      // on a winding stair: up or down it, whichever end is nearer to him
      const [w, i] = on, both = his && his[0] === w, c = both ? [his[1] - i, i - his[1]] : w.k.map(k => (F.to.get(k) || [0, 0, 1e9])[2]), up = c[1] <= c[0] ? 1 : -1, q = w.pts[clamp(i + up * 2, 0, w.pts.length - 1)];
      if (both && abs(i - his[1]) <= 2) return (m.way = null);
      this.asks.set(f, [w.k ? w.k[up > 0 ? 1 : 0] : -1, G.time]);
      return (m.way = min(...c) < 1e9 ? { x: q[0], y: q[1], z: q[2], drop: 0, far: 3, wind: true } : { none: true });
    }
    let k = this.node(f.pos);
    this.asks.set(f, [k, G.time]);
    if (!F) return m.way;
    if (his) {
      // he is on such a stair, and it stands before one end of it
      const l = his[0].pts, n = l.length - 1, e = vdist(f.pos, l[0]) < 1.5 ? 1 : vdist(f.pos, l[n]) < 1.5 ? n - 1 : 0;
      if (e) return (m.way = f.r > 0.45 ? { none: true } : { x: l[e][0], y: l[e][1], z: l[e][2], drop: 0, far: 3, wind: true });
    }
    const e = F.to.get(k);
    if (!e) {
      m.none += 0.16;
      return (m.way = m.none > 0.5 ? { none: true } : null);
    }
    m.none = 0;
    // a few squares ahead, as far as it can go there in a line; a jump is made where it is
    let q = null;
    const far = e[2] / 2;
    for (let i = 0; i < 4; i++) {
      const [to, drop, , stair, up] = F.to.get(k), o = this.of(to), w = { x: o.x + 0.5, z: o.z + 0.5, y: o.y, drop, far };
      if (to === k) break;
      if (stair) {
        // before the foot or the head of a winding stair: on to it, if it is not too broad for that
        const l = stair.pts, e = up ? l[1] : l[l.length - 2];
        if (!q) q = f.r > 0.45 ? { none: true } : { x: e[0], y: e[1], z: e[2], drop: 0, far, wind: true };
        break;
      }
      if (drop) {
        if (q) break;
        // over the edge. Down the face of a cliff it goes on to where one can stand again
        const a = this.of(k);
        let l = o, n = to;
        for (let e; l.s.wall[l.o] & 4 && (e = F.to.get(n)) && e[1] && e[0] !== n; l = this.of(n)) n = e[0];
        q = { x: l.x + 0.5, z: l.z + 0.5, y: l.y, drop, far, off: [w.x, w.z], dir: atan2(o.x - a.x, o.z - a.z) };
        break;
      }
      if (q && !this.straight(f.pos, [w.x, w.y, w.z])) break;
      q = w;
      k = to;
    }
    return (m.way = q);
  },
  follow(f, w, dt) {
    const p = G.player.pos, W = f.want, d = f.mind;
    if (w.none) {
      // he is where it cannot go: it watches him, and in the end thinks better of it. Who can throw something does that
      if (f.moves && Object.values(f.moves).some(m => m.use && m.use.far > 7) && World.through([f.pos[0], f.pos[1] + 1.4, f.pos[2]], [p[0], p[1] + 1.2, p[2]]) >= 1) return false;
      W.yaw = yawOf(f.pos, p);
      W.turn = 0.8;
      const e = dist2(f.pos, p), to = e > 3.5 ? f.speed.walk : 0;
      W.x = sin(W.yaw) * to;
      W.z = cos(W.yaw) * to;
      d.gone += dt;
      return d.gone < 6.5;
    }
    const gap = hypot(w.x - f.pos[0], w.z - f.pos[2]);
    let y = w.drop && gap < 0.8 ? w.dir : atan2(w.x - f.pos[0], w.z - f.pos[2]); // straight down below it: there is no way that points there
    // caught on a corner, on the flank of a stair: round it, to one side and then to the other
    const m = f.trail_;
    if (w.wind) m.round = f.stuck = f.bent = 0; // between the walls of a winding stair there is no way round
    if (m.round > 0) {
      m.round -= dt;
      y += 1.35 * m.side;
      f.stuck = 0;
    } else if (f.stuck > 0.2 && !w.wind) {
      m.side = -(m.side || (random() < 0.5 ? 1 : -1));
      m.tries = G.time - (m.last || -9) < 2.5 ? (m.tries || 0) + 1 : 0;
      m.last = G.time;
      m.round = 0.35 + 0.25 * min(m.tries, 4);
    }
    const run = w.wind ? min(f.speed.run, f.speed.walk * 1.25) : w.far > 5 ? f.speed.run : lerp(f.speed.walk, f.speed.run, 0.4);
    d.gone = w.far > 52 ? d.gone + dt : 0;
    W.yaw = y;
    W.turn = 1;
    const ahead = sat(1.2 - abs(wrapA(y - f.yaw)) * 0.7);
    W.x = sin(y) * run * ahead;
    W.z = cos(y) * run * ahead;
    if (w.drop) {
      // over the edge after him, if it has the stomach for it
      const harm = fallHarm(w.drop) * 0.7;
      if ((harm > 0 && (harm > 0.45 || harm * f.maxHp > f.hp * 0.5 || (d.te && d.te.bold < 0.25 + harm))) || ((f.mass || 1) > 3.2 && w.drop > 3)) {
        m.shuns = G.time + 7; // and it does not ask itself again with every step
        return this.follow(f, (m.way = { none: true }), dt);
      }
      if (hypot(w.off[0] - f.pos[0], w.off[1] - f.pos[2]) < 1.5 && abs(wrapA(y - f.yaw)) < 0.7) {
        const far = clamp((gap * 15) / (2.4 + sqrt(5.8 + 30 * w.drop)), 2.4, 6);
        f.airs = { v: 2.4, top: f.pos[1], leap: true };
        f.v[0] = sin(y) * far;
        f.v[1] = cos(y) * far;
        if (f.trail_) f.trail_.t = 0;
      }
    }
    return true;
  },
};
Bus.on('frame', () => Chase.step());
Bus.on('ground', () => Chase.forget());
Bus.on('unground', () => Chase.forget());

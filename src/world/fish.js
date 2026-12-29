// ───────────────────────── fish: they never noticed that the sea had gone. How they live; their bodies are in fish_body.js ─────────────────────────
// Nobody can catch one and nothing depends on them. They keep together, make way for whatever walks, bolt from a blow, and come to a light that stands still.
// They will not go near something that lies in wait, and a player can learn to read that.
// A region says what swims in it: fish: [{ kind, n: how many at the middle quality, … }], with whatever differs from SWIM.
// The dice are their own: a seeded game plays the same with them and without. Nothing here is made anew from one picture to the next, and where
// it is done for every fish the distance is written out as a root: a call would put its answer on the heap.
const FISH_KIN = 6, // how many of its neighbours a fish minds
  FISH_WALLS = 24;
const SWIM = {
  n: 130,
  schools: 2,
  cruise: 0.95, // m/s when nothing is the matter
  bolt: 4.6, // and when something is
  agile: 3, // how readily it turns
  room: 1.35, // lengths of itself it keeps free
  wide: 1.5, // how far a school of fifty spreads, in metres
  flat: 0.42, // how much less it spreads upward
  roam: [0.9, 3.7], // how high over the ground
  berth: 0.9, // how far from walls a school goes
  ring: [1.5, 2.7], // how near they circle a light. Without it they do not come to one
  lure: 0.25, // how often a lamp is where they go next
  off: 3.5, // how near to him a place to go may be
  beat: 1.35, // strokes of the tail to a length of way
  pace: 1, // of strokes and glides
  lean: 0.34, // how far it rolls into a turn
  lens: 1.5, // metres it stays off the lens
  over: 0, // how high above the lens it passes, for what is too large to pass beside it
  tilt: 0.7, // how steeply it climbs and dives
  shun: 1, // how much more room than the others it gives a fight
  near: 1, // how far off the finer body is still worth it
};
const Fish = {
  swarms: [],
  mesh: {}, // kind → what the card holds of it
  shy: new Float32Array(24 * 4), // whom to keep away from: x, z, how far, how high
  nShy: 0,
  id: null,
  turn: 0,
  still: 0, // seconds he has stood
  fast: 0, // m/s he goes
  room: 1, // how far they keep from him: a fight gets all the room there is
  seed: 1,
  dice() {
    let t = (this.seed = (this.seed + 0x6d2b79f5) | 0);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  },
  // another region, other fish. The title shows the first shore, and going on from there they are the same ones
  enter(id) {
    if (id === this.id) return;
    this.leave();
    this.id = id;
    this.seed = gname('fish.' + id);
    this.still = this.fast = this.nShy = 0;
    this.was = null;
    this.dark = true;
    for (const o of (Regions.defs[id] || {}).fish || []) if (FISHES[o.kind]) this.swarms.push(new Swarm({ ...SWIM, ...o }));
  },
  leave() {
    for (const s of this.swarms) s.free();
    this.swarms.length = 0;
    for (const k in this.mesh)
      for (const m of this.mesh[k]) {
        gl.deleteBuffer(m.vb);
        gl.deleteBuffer(m.eb);
      }
    this.mesh = {};
  },
  // ───── where a school may be: on open ground, clear of walls, and of whatever waits
  open(x, z, m) {
    if (World.walk(x, z) > -m || World.height(x, z) > G.player.pos[1] + 3.2) return false; // nor up on a cliff he stands under
    for (const s of World.blockers(x, z, 2)) if (hyp(x - s[0], z - s[1]) < s[2] + m * 0.8) return false;
    for (let a = 0, S = this.shy; a < this.nShy * 4; a += 4) if (hyp(x - S[a], z - S[a + 1]) < S[a + 2] + 1) return false;
    return true;
  },
  way(x, z, X, Z) {
    const n = min(14, Math.ceil(hyp(X - x, Z - z) / 1.2));
    for (let i = 1; i < n; i++) if (World.walk(lerp(x, X, i / n), lerp(z, Z, i / n)) > -0.7) return false;
    return true;
  },
  // how high a school goes over a place: near the ground mostly, but where he stands far above it some come up to him
  high: 0,
  level(x, z, d) {
    const h = World.height(x, z),
      up = G.player.pos[1] - h;
    return up > 2.5 && d > 0.2 ? h + up * min(1, 0.3 + d) : h; // over a drop they keep to his height, not to the ground
  },
  heed() {
    const H = G.player.pos,
      S = this.shy;
    let k = 0;
    for (const f of G.foes) {
      if (k >= S.length) break;
      if (f.dead || f.gone || dist2(f.pos, H) > 40) continue;
      const wait = f.dormant || f.state === 'sleep';
      S[k++] = f.pos[0];
      S[k++] = f.pos[2];
      S[k++] = (f.r || 0.5) + (wait ? 2.6 : 1.5);
      S[k++] = f.pos[1] + (f.tall || 2) + (wait ? 3 : 0.9);
    }
    this.nShy = k / 4;
  },
  // something has happened here
  scare(p, r, k = 1) {
    for (const s of this.swarms) s.scare(p[0], p[1], p[2], r, k);
  },
  step(dt) {
    if (!this.swarms.length || !G.player || G.mode === 'away' || G.mode === 'load') return;
    dt = min(dt, 0.05);
    const pl = G.player,
      H = pl.pos,
      W = this.was || (this.was = [H[0], H[2]]),
      way = hyp(H[0] - W[0], H[2] - W[1]);
    W[0] = H[0];
    W[1] = H[2];
    if (way > 5) {
      // set down somewhere else while the screen is black: they are there already when it clears
      this.dark = true;
      this.fast = 0;
      this.high = H[1];
      for (const s of this.swarms) s.lose();
    } else if (dt > 1e-4) this.fast += (min(9, way / dt) - this.fast) * 0.2;
    this.high += (H[1] - this.high) * min(1, dt * 0.4);
    if (this.fast > 2) this.dark = false;
    this.still = this.fast < 0.25 && !pl.dead ? this.still + dt : 0;
    if (pl.flareK > 1.5 && !(this.flare > 1.5)) this.scare(pl.body.flame, 9);
    this.flare = pl.flareK;
    if (G.combat && !this.fight) {
      this.scare(H, 7, 0.75);
      for (const s of this.swarms) for (const g of s.schools) g.t = 0;
    }
    this.fight = G.combat;
    this.room += ((G.combat ? 5.5 : 0.75 + min(1.5, this.fast * 0.32)) - this.room) * (1 - exp(-3 * dt));
    if (this.turn++ % 9 === 0) this.heed();
    for (const s of this.swarms) s.step(dt, this.turn);
  },
  // ───── what the card holds of a kind: a fine body and a coarse one
  body(kind) {
    return (this.mesh[kind] =
      this.mesh[kind] ||
      [true, false].map(fine => {
        const d = fishMesh(FISHES[kind], fine),
          vb = gl.createBuffer(),
          eb = gl.createBuffer();
        gl.bindVertexArray(null);
        gl.bindBuffer(gl.ARRAY_BUFFER, vb);
        gl.bufferData(gl.ARRAY_BUFFER, d.v, gl.STATIC_DRAW);
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, eb);
        gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, d.ix, gl.STATIC_DRAW);
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, null);
        return { vb, eb, k: d.k, reach: fishReach(FISHES[kind], d.v) };
      }));
  },
  // where they are in the moving things' shadow map (ShadowGrid)
  cast(S) {
    for (const s of this.swarms) {
      const B = s.B,
        r = s.vao[1].reach;
      for (let i = 0, o = s.n * 16; i < s.nShade; i++, o += 16) S.ball(B[o], B[o + 1], B[o + 2], B[o + 3] * r);
    }
  },
  draw(pre, VP, eye) {
    if (pre === 'r' && !R.q) return; // a phone that is short of breath does without their reflections
    let p = null;
    for (const s of this.swarms) {
      if (!(pre === 'd' ? s.nShade : pre === 'r' && R.q < 2 ? s.nNear : s.nSeen)) continue;
      if (!p) {
        p = R.P[pre + 'fish'].use();
        p.set('uVP', VP);
        gl.disable(gl.CULL_FACE);
        if (pre !== 'd') {
          R.lit(p, eye);
          if (R.rimD) p.set('uRimD', R.rimD).set('uRimC', R.rimC);
        }
      }
      s.draw(p, pre);
    }
  },
};
// all of one kind in a region: a few schools of them
class Swarm {
  constructor(o) {
    this.o = o;
    this.k = FISHES[o.kind];
    const n = (this.n = o.n < 12 ? o.n : round(o.n * [0.6, 1, 1.35][R.q || 0])),
      f = k => new Float32Array(n * k),
      D = () => Fish.dice();
    this.p = f(3); // where it is
    this.f = f(3); // which way it points, and that is the way it swims
    this.u = f(3); // which way it would rather
    this.v = f(1); // how fast, and how fast it means to
    this.w = f(1);
    this.fear = f(1);
    this.turn = f(1); // radians a second
    this.roll = f(1);
    this.ph = f(1); // where the beat of its tail stands, and how hard it beats
    this.amp = f(1);
    this.low = f(1); // the ground under it, when it last looked
    this.high = f(1); // and a floor over it
    this.own = f(4); // its place in the school (three numbers in a ball), and one for itself
    this.len = f(1);
    this.kin = new Uint16Array(n * FISH_KIN);
    this.D = new Float32Array(FISH_KIN);
    this.B = f(32); // what goes to the card
    this.nNear = this.nSeen = this.nShade = 0;
    this.schools = [];
    // the first school is the biggest
    for (let s = 0, a = 0, S = o.schools; s < S; s++) {
      const b = s === S - 1 ? n : a + round((n * (S - s) * 2) / (S * (S + 1)));
      // x y z: where it is heading as one; tx ty tz: the place it goes to; cx cz, R: a circle round all of it
      this.schools.push({ a, b, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, tx: 0, ty: 0, tz: 0, t: 0, r: o.wide * pow((b - a) / 50, 0.4), spin: s % 2 ? -1 : 1, ring: 0, lamp: null, lost: true, age: 0, cx: 0, cz: 0, R: 0, edge: true, walls: new Float32Array(FISH_WALLS * 4), nw: 0 });
      a = b;
    }
    for (let i = 0; i < n; i++) {
      // even in a ball, denser in the middle
      const y = D() * 2 - 1,
        a = D() * TAU,
        r = pow(D(), 0.45),
        c = sqrt(1 - y * y) * r;
      this.own.set([cos(a) * c, y * r, sin(a) * c, D()], i * 4);
      this.len[i] = this.k.size * (0.84 + 0.34 * D());
      this.ph[i] = D() * TAU;
      this.v[i] = this.w[i] = o.cruise;
      this.amp[i] = 0.6;
    }
    for (const g of this.schools) for (let i = g.a; i < g.b; i++) for (let k = 0; k < FISH_KIN; k++) this.kin[i * FISH_KIN + k] = g.a + floor(D() * (g.b - g.a));
    this.make();
  }
  lose() {
    for (const g of this.schools) {
      g.lost = true;
      g.t = 0;
    }
  }
  // out of the dark ahead, where nobody sees them come. Behind a black screen they may be anywhere
  home(g) {
    const H = G.player.pos,
      c = R.cam,
      o = this.o,
      F = c && c.fwd ? atan2(c.fwd[0], c.fwd[2]) : G.player.yaw,
      D = () => Fish.dice(),
      go = Fish.fast > 2,
      dark = Fish.dark;
    for (let k = 0; k < 12; k++) {
      const a = F + (D() - 0.5) * (dark ? 1.5 : go ? 0.75 : 1.7), // on his way, if he is on his way
        d = dark ? 4.5 + D() * 8 : 17 + D() * 11,
        x = H[0] + sin(a) * d,
        z = H[2] + cos(a) * d;
      if (!Fish.open(x, z, o.berth + 0.2)) continue;
      const y = Fish.level(x, z, D()) + lerp(o.roam[0], o.roam[1], 0.3 + 0.5 * D()),
        w = atan2(H[0] - x, H[2] - z) + (D() - 0.5);
      g.x = x;
      g.y = y;
      g.z = z;
      g.vx = sin(w) * o.cruise;
      g.vz = cos(w) * o.cruise;
      g.vy = g.t = g.ring = 0;
      g.lamp = null;
      g.lost = false;
      g.edge = true;
      g.age = dark ? 9 : 0;
      for (let i = g.a; i < g.b; i++) {
        const e = i * 4,
          j = i * 3;
        this.p[j] = x + this.own[e] * g.r;
        this.p[j + 2] = z + this.own[e + 2] * g.r;
        this.low[i] = World.height(this.p[j], this.p[j + 2], y);
        this.high[i] = 1e9;
        this.p[j + 1] = max(this.low[i] + 0.3, y + this.own[e + 1] * g.r * o.flat);
        this.f[j] = this.u[j] = sin(w);
        this.f[j + 1] = this.u[j + 1] = 0;
        this.f[j + 2] = this.u[j + 2] = cos(w);
        this.fear[i] = this.turn[i] = this.roll[i] = 0;
      }
      this.feel(g);
      return this.pick(g);
    }
    g.t = 0.7; // no room there just now
  }
  // the next place to go: open water, rather where he is looking, and now and then a lamp
  pick(g) {
    const H = G.player.pos,
      c = R.cam,
      F = c && c.fwd ? atan2(c.fwd[0], c.fwd[2]) : G.player.yaw,
      o = this.o,
      D = () => Fish.dice(),
      go = Fish.fast > 2,
      fight = G.combat;
    g.lamp = null;
    if (!fight && World.flames.length && D() < o.lure) {
      const l = World.flames[floor(D() * World.flames.length)].p,
        d = dist2(l, H);
      if (d > 2.5 && d < 17 && this.lone(l) && Fish.way(g.x, g.z, l[0], l[2])) {
        g.lamp = l;
        g.t = 9 + D() * 12;
        return;
      }
    }
    let best = -1e9;
    g.t = 5 + D() * 5;
    for (let k = 0; k < 8; k++) {
      const a = F + (D() - 0.5) * (go ? 1.3 : 3.2),
        d = (fight ? max(8, o.off) : go ? o.off + 3 : o.off) + D() * 9,
        x = H[0] + sin(a) * d,
        z = H[2] + cos(a) * d,
        q = D() * 0.8 - abs(hyp(x - g.x, z - g.z) - 7) * 0.12;
      if (q < best || !Fish.open(x, z, o.berth) || !Fish.way(g.x, g.z, x, z)) continue;
      best = q;
      g.tx = x;
      g.ty = Fish.level(x, z, D()) + lerp(o.roam[0], o.roam[1], D()) + (fight ? 1.3 : 0);
      g.tz = z;
    }
    if (best > -1e9) return;
    g.tx = g.x + (D() - 0.5) * 2;
    g.ty = g.y;
    g.tz = g.z + (D() - 0.5) * 2;
    g.t = 1.5;
  }
  // a flame that can be circled: nothing thicker than its own post close by
  lone(l) {
    for (const s of World.blockers(l[0], l[2], 2)) if (s[2] > 0.4 && hyp(l[0] - s[0], l[2] - s[1]) < s[2] + 0.9) return false;
    return World.walk(l[0], l[2]) < -0.4;
  }
  // the walls round about
  feel(g) {
    const S = g.walls;
    let k = 0;
    for (const s of World.blockers(g.x, g.z, 7)) {
      if (k >= S.length) break;
      if (hyp(s[0] - g.x, s[1] - g.z) > s[2] + 5 + g.r) continue;
      S[k++] = s[0];
      S[k++] = s[1];
      S[k++] = s[2];
      S[k++] = s[3] > 1 ? s[3] : 99;
    }
    g.nw = k;
  }
  // ───── one school's mind
  plan(g, dt) {
    const pl = G.player,
      H = pl.pos,
      o = this.o,
      c = R.cam,
      far = hyp(g.x - H[0], g.z - H[2]),
      back = c && c.fwd ? (g.x - c.pos[0]) * c.fwd[0] + (g.z - c.pos[2]) * c.fwd[2] < -1.5 - g.R : false;
    g.t -= dt;
    if (g.lost) {
      if (g.t < 0) this.home(g);
      return;
    }
    g.age += dt;
    // behind him and out of sight: they are the ones he meets next, and sooner if he is in a hurry
    if (far > 44 || (back && g.age > 4 && far > o.off + (Fish.fast > 2 ? 4.5 : 9.5)) || World.walk(g.x, g.z) > 1.5) {
      g.lost = true;
      return this.home(g);
    }
    const front = G.mode === 'title', // there it is the second school that keeps him company
      calm = o.ring && far < 15 && !G.combat && pl.body.lampOn > 0.25 && (front ? g === this.schools[1] : Fish.still > (g === this.schools[0] ? 2.4 : 6) && !G.cut && G.mode === 'play');
    let tx, ty, tz;
    if (calm) {
      const l = pl.body.flame;
      g.ring = 1;
      g.lamp = null;
      tx = l[0];
      ty = max(l[1] + 0.15, World.height(l[0], l[2]) + 1.2);
      tz = l[2];
    } else if (g.lamp && g.t > 0 && !G.combat) {
      tx = g.lamp[0];
      ty = max(g.lamp[1] - 0.2, World.height(g.lamp[0], g.lamp[2]) + 0.9);
      tz = g.lamp[2];
      g.ring = hyp(tx - g.x, tz - g.z) < 1.2 ? 0.5 : 0;
    } else {
      if (g.ring || g.lamp || g.t < 0 || hyp(g.tx - g.x, g.tz - g.z) < 1.4) this.pick(g);
      g.ring = 0;
      tx = g.tx;
      ty = g.ty;
      tz = g.tz;
    }
    const dx = tx - g.x,
      dy = ty - g.y,
      dz = tz - g.z,
      d = hyp(dx, dy, dz) || 1,
      s = o.cruise * (G.combat ? 1.9 : 1 + (calm ? min(1.8, d * 0.3) : min(1.2, max(0, far - o.off - 5.5) * 0.12))) * min(1, d / 1.2), // to his light they hurry
      q = 1 - exp(-1.4 * dt);
    g.vx += ((dx / d) * s - g.vx) * q;
    g.vy += ((dy / d) * s - g.vy) * q;
    g.vz += ((dz / d) * s - g.vz) * q;
    g.x += g.vx * dt;
    g.y += g.vy * dt;
    g.z += g.vz * dt;
  }
  scare(x, y, z, r, k) {
    for (let i = 0; i < this.n; i++) {
      const j = i * 3,
        dx = this.p[j] - x,
        dy = this.p[j + 1] - y,
        dz = this.p[j + 2] - z,
        d = hyp(dx, dy, dz) || 1e-3,
        q = k * (1 - 0.5 * (d / r));
      if (d < r && q > this.fear[i]) this.bolt(i, q, dx / d, (dy / d) * 0.6 + 0.1, dz / d);
    }
  }
  bolt(i, k, x, y, z) {
    this.fear[i] = min(1, k);
    this.u[i * 3] = x + (Fish.dice() - 0.5) * 0.7;
    this.u[i * 3 + 1] = y + (Fish.dice() - 0.5) * 0.4;
    this.u[i * 3 + 2] = z + (Fish.dice() - 0.5) * 0.7;
  }
  // the air a heavy thing pushes ahead of it reaches them as it does the flames
  gust(g, dt) {
    for (let i = 0; i < this.n; i++) {
      const j = i * 3,
        x = this.p[j] - g.x,
        z = this.p[j + 2] - g.z,
        d = hyp(x, z) || 1;
      if (d < g.r && d > g.r - g.sp * dt * 1.5 && this.fear[i] < 0.6) this.bolt(i, 0.55 + g.k, x / d, 0.25, z / d);
    }
  }
  // which way one fish would rather go. Asked of a third of them in every picture
  think(i, g) {
    const o = this.o,
      P = this.p,
      j = i * 3,
      e = i * 4,
      x = P[j],
      y = P[j + 1],
      z = P[j + 2],
      A = this.own,
      H = G.player.pos;
    let ux, uy, uz, dx, dy, dz, d;
    if (g.ring) {
      // round and round the light, each at a distance of its own, the inner ones higher
      dx = x - g.x;
      dz = z - g.z;
      d = sqrt(dx * dx + dz * dz) || 1e-3;
      const his = g.ring === 1,
        r = lerp(o.ring[0], o.ring[1], 0.5 + 0.7 * A[e]) * (his ? 1 : 0.55),
        k = clamp((r - d) * 1.1, -1.4, 1.4),
        s = o.cruise * (1.05 + 0.4 * A[e + 3]),
        h = g.y + (his ? 0.75 - 0.95 * A[e] : -0.4 * A[e]) + A[e + 1] * 0.75 + 0.25 * sin(G.time * 0.5 + A[e + 3] * 9);
      ux = ((dx / d) * k - (dz / d) * g.spin) * s;
      uz = ((dz / d) * k + (dx / d) * g.spin) * s;
      uy = clamp((h - y) * 0.9, -0.6, 0.6) * s;
    } else {
      dx = g.x + A[e] * g.r - x;
      dy = g.y + A[e + 1] * g.r * o.flat - y;
      dz = g.z + A[e + 2] * g.r - z;
      d = sqrt(dx * dx + dy * dy + dz * dz);
      const s = min(1.1 + d * 0.25, 2.6) / max(d, 0.7);
      ux = g.vx + dx * s;
      uy = g.vy + dy * s * 0.8;
      uz = g.vz + dz * s;
    }
    // its neighbours: the same way as they, but not into them; and their fright is its own
    const own = o.room * this.len[i],
      al = g.b - g.a > FISH_KIN ? 0.36 : 0.1;
    let mx = 0,
      my = 0,
      mz = 0,
      fr = 0;
    for (let k = i * FISH_KIN, K = k + FISH_KIN; k < K; k++) {
      const a = this.kin[k],
        b = a * 3;
      mx += this.f[b] * this.v[a];
      my += this.f[b + 1] * this.v[a];
      mz += this.f[b + 2] * this.v[a];
      if (a === i) continue;
      dx = x - P[b];
      dy = y - P[b + 1];
      dz = z - P[b + 2];
      d = sqrt(dx * dx + dy * dy + dz * dz) || 1e-3;
      if (d < 1.1 && this.fear[a] > fr) fr = this.fear[a];
      if (d > own) continue;
      const s = ((1 - d / own) * 1.5) / d;
      ux += dx * s;
      uy += dy * s * o.flat * 1.5;
      uz += dz * s;
    }
    ux += (mx / FISH_KIN - ux) * al;
    uy += (my / FISH_KIN - uy) * al;
    uz += (mz / FISH_KIN - uz) * al;
    if (fr > 0.45 && fr * 0.88 > this.fear[i]) this.fear[i] = fr * 0.88;
    const fear = this.fear[i];
    if (fear > 0.12) {
      // away, and only slowly back
      const k = min(1, fear * 1.5);
      ux = lerp(ux, this.u[j] * o.bolt, k);
      uy = lerp(uy, this.u[j + 1] * o.bolt * 0.6, k);
      uz = lerp(uz, this.u[j + 2] * o.bolt, k);
    }
    // him: they part before he is there
    dx = x - H[0];
    dz = z - H[2];
    d = sqrt(dx * dx + dz * dz) || 1e-3;
    const near = Fish.room * o.shun;
    if (d < near && y < H[1] + (G.combat ? 3 + o.roam[1] : 2.5)) {
      const s = ((1 - d / near) * (3 + Fish.fast + (G.combat ? 3 : 0))) / d;
      ux += dx * s;
      uz += dz * s;
      if (d < 0.8 && Fish.fast > 2.6 && fear < 0.7) this.fear[i] = 0.75;
    }
    for (let a = 0, S = Fish.shy, n = Fish.nShy * 4; a < n; a += 4) {
      dx = x - S[a];
      dz = z - S[a + 1];
      d = sqrt(dx * dx + dz * dz) || 1e-3;
      if (d > S[a + 2] || y > S[a + 3]) continue;
      const s = (1 - d / S[a + 2]) * 6;
      ux += (dx / d) * s;
      uz += (dz / d) * s;
      uy += s * 0.12;
    }
    // the lens
    const C = R.cam && R.cam.pos;
    if (C) {
      dx = x - C[0];
      dy = y - C[1];
      dz = z - C[2];
      d = sqrt(dx * dx + dy * dy + dz * dz) || 1e-3;
      const m = o.lens + Fish.fast * 0.25;
      if (d < m) {
        const s = ((m - d) * 4) / d;
        ux += dx * s;
        uy += (o.over ? abs(dy) : dy) * s;
        uz += dz * s;
        // it comes on behind him faster than they can stroll out of its way
        if (Fish.fast > 2 && fear < 0.4 && d < o.lens * 0.95) this.bolt(i, 0.5, dx / d, dy / d, dz / d);
      }
      if (dy < o.over && dx * dx + dz * dz < 81) uy += (o.over - dy) * 1.3;
    }
    for (let a = 0, S = g.walls, m = o.berth * 0.67; a < g.nw; a += 4) {
      if (y > S[a + 3] + 0.3) continue;
      dx = x - S[a];
      dz = z - S[a + 1];
      d = sqrt(dx * dx + dz * dz) || 1e-3;
      const q = d - S[a + 2];
      if (q > m) continue;
      const s = ((m - q) * 5) / d;
      ux += dx * s - dz * s * 0.3 * g.spin;
      uz += dz * s + dx * s * 0.3 * g.spin;
    }
    // the ground, the edge of it, and the top
    if (fear > 0.3 || (Fish.turn + i) % 2) {
      this.low[i] = World.height(x, z, y);
      this.high[i] = World.dk.size ? World.ceil(x, z, y) - 0.45 : 1e9;
    }
    const h = this.low[i],
      w = g.edge ? World.walk(x, z) + 0.75 : 0;
    if (w > 0) {
      const q = 0.35,
        gx = World.walk(x + q, z) - World.walk(x - q, z),
        gz = World.walk(x, z + q) - World.walk(x, z - q),
        s = (min(w, 2) * 4.5) / (sqrt(gx * gx + gz * gz) || 1);
      ux -= gx * s;
      uz -= gz * s;
    }
    const low = h + o.roam[0] - 0.35;
    if (y < low) uy += (low - y) * 7;
    const top = max(h, 0, Fish.high) + o.roam[1] + 1.6;
    if (y > top) uy -= (y - top) * 3;
    const l = sqrt(ux * ux + uy * uy + uz * uz) || 1e-3;
    this.w[i] = clamp(l, o.cruise * 0.35, lerp(o.cruise * 2.1, o.bolt, sat(fear * 1.6)));
    this.u[j] = ux / l;
    this.u[j + 1] = clamp(uy / l, -o.tilt, o.tilt);
    this.u[j + 2] = uz / l;
  }
  swim(i, dt) {
    const j = i * 3,
      F = this.f,
      U = this.u,
      o = this.o,
      own = this.own[i * 4 + 3],
      fear = (this.fear[i] = max(0, this.fear[i] - dt * (this.fear[i] > 0.6 ? 0.55 : 0.4))),
      e = (o.agile + 13 * fear) * dt,
      k = e / (1 + e),
      a = F[j],
      c = F[j + 2];
    let x = a + (U[j] - a) * k,
      y = F[j + 1] + (U[j + 1] - F[j + 1]) * k,
      z = c + (U[j + 2] - c) * k;
    // turning right about needs a side to turn to
    if (a * U[j] + c * U[j + 2] < -0.7) {
      const s = own < 0.5 ? k : -k;
      x += c * s;
      z -= a * s;
    }
    const l = sqrt(x * x + y * y + z * z) || 1;
    F[j] = x /= l;
    F[j + 1] = y /= l;
    F[j + 2] = z /= l;
    const come = clamp((c * x - a * z) / max(dt, 1e-4), -9, 9), // how fast it comes about
      q = (o.agile * 0.55 + 9 * fear) * dt,
      v = (this.v[i] += ((this.w[i] - this.v[i]) * q) / (1 + q));
    this.turn[i] += ((come - this.turn[i]) * 9 * dt) / (1 + 9 * dt);
    this.roll[i] += ((clamp(this.turn[i] * o.lean, -1.25, 1.25) - this.roll[i]) * 2 * o.agile * dt) / (1 + 2 * o.agile * dt);
    this.p[j] += x * v * dt;
    this.p[j + 1] = max(min(this.p[j + 1] + y * v * dt, this.high[i]), this.low[i] + 0.12);
    this.p[j + 2] += z * v * dt;
    // a few strokes, then it lets itself glide
    const t = (G.time * (0.55 + 0.35 * own) * o.pace + own * 7) % 1,
      go = fear > 0.1 || this.w[i] > v * 1.12 || abs(this.turn[i]) > 1.2 || (t > 0.05 && t < 0.62) ? 1 : 0,
      b = 9 * o.pace * dt;
    this.amp[i] += ((0.16 + 0.84 * go + 0.5 * fear - this.amp[i]) * b) / (1 + b);
    this.ph[i] = (this.ph[i] + TAU * dt * (0.8 * o.pace + (o.beat * v) / this.len[i]) * (0.35 + 0.65 * go)) % 6283.1853;
  }
  // the nearest of its own school, looked for now and then
  meet(i, g) {
    const P = this.p,
      K = this.kin,
      D = this.D.fill(1e9),
      j = i * 3,
      o = i * FISH_KIN;
    for (let a = g.a; a < g.b; a++) {
      if (a === i) continue;
      const x = P[a * 3] - P[j],
        y = P[a * 3 + 1] - P[j + 1],
        z = P[a * 3 + 2] - P[j + 2],
        d = x * x + y * y + z * z;
      if (d >= D[FISH_KIN - 1]) continue;
      let k = FISH_KIN - 1;
      while (k > 0 && D[k - 1] > d) {
        D[k] = D[k - 1];
        K[o + k] = K[o + k - 1];
        k--;
      }
      D[k] = d;
      K[o + k] = a;
    }
  }
  step(dt, turn) {
    for (const g of Impact.gusts) if (g.r < g.end) this.gust(g, dt);
    for (let s = 0; s < this.schools.length; s++) {
      const g = this.schools[s];
      this.plan(g, dt);
      if (g.lost) continue;
      if ((turn + s * 5) % 14 === 0) {
        this.feel(g);
        g.edge = World.walk(g.cx, g.cz) > -g.R - 1.2; // or none of them is anywhere near it
      }
      for (let i = g.a + (turn % 3); i < g.b; i += 3) this.think(i, g);
      for (let i = g.a + (turn % 23); i < g.b; i += 23) this.meet(i, g);
      let x = 0,
        z = 0,
        r = 0;
      for (let i = g.a; i < g.b; i++) {
        this.swim(i, dt);
        x += this.p[i * 3];
        z += this.p[i * 3 + 2];
      }
      const n = g.b - g.a;
      g.cx = x /= n;
      g.cz = z /= n;
      for (let i = g.a; i < g.b; i++) {
        const a = this.p[i * 3] - x,
          c = this.p[i * 3 + 2] - z;
        r = max(r, a * a + c * c);
      }
      g.R = sqrt(r) + this.k.size;
    }
    this.fill();
  }
  // ───── drawing
  make() {
    const k = this.k,
      Z = [0, 0, 0];
    this.ib = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, this.ib);
    gl.bufferData(gl.ARRAY_BUFFER, this.B.byteLength, gl.DYNAMIC_DRAW);
    // fine near by; coarse behind those, in the sea's light and in the mirror: each has its own beginning in the list, and so a layout of its own
    const [fine, coarse] = Fish.body(this.o.kind);
    this.vao = [fine, coarse, coarse, coarse].map(m => {
      const v = gl.createVertexArray();
      gl.bindVertexArray(v);
      gl.bindBuffer(gl.ARRAY_BUFFER, m.vb);
      [0, 1, 3].forEach((l, i) => {
        gl.enableVertexAttribArray(l);
        gl.vertexAttribPointer(l, 3, gl.FLOAT, false, 36, i * 12);
      });
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, m.eb);
      for (let l = 6; l < 10; l++) {
        gl.enableVertexAttribArray(l);
        gl.vertexAttribDivisor(l, 1);
      }
      gl.bindVertexArray(null);
      return { v, k: m.k, reach: m.reach, from: -1 };
    });
    this.skin = {
      uFc: new Float32Array([k.back, k.flank, k.belly, k.fin, k.glow || Z].flat()),
      uFs: [k.silver, k.rough, k.play, k.scales],
      uFe: [...k.eye, k.gill],
      uFg: [...(k.lit || Z), k.lamps || 24],
      uFb: [...(k.bars || [0, 1]), k.gems || 0],
      uFw: k.womb || [0.1, 5],
    };
    this.gait = k.gait || [0.02, 0.165, 6.1, 0];
  }
  free() {
    for (const m of this.vao) gl.deleteVertexArray(m.v);
    gl.deleteBuffer(this.ib);
  }
  // What the lens can see: near ones first, so that one call draws them finely and the next the rest. Behind those, in the second half,
  // the ones that are near enough to him to throw a shadow, wherever they are
  fill() {
    const B = this.B,
      c = R.cam,
      H = G.player.pos;
    this.nNear = this.nSeen = this.nShade = 0;
    if (!c || !c.right) return;
    const C = c.pos,
      f = c.fwd,
      r = c.right,
      wide = 1 / c.P[0],
      slant = sqrt(1 + wide * wide),
      eyes = R.foeEye || 0, // in a fight (Batches.watch) they keep to what is near
      end = this.k.wings ? 60 : 27 - 7 * eyes, // there the dark has them
      shade = 150 - 80 * eyes,
      fine = [3.5, 5.5, 8][R.q || 0] * this.o.near * (1 - 0.4 * eyes);
    let a = 0,
      b = this.n,
      e = this.n;
    for (const g of this.schools) {
      if (g.lost) continue;
      const s = smooth(0, 1.6, g.age);
      for (let i = g.a; i < g.b; i++) {
        const j = i * 3,
          x = this.p[j] - C[0],
          y = this.p[j + 1] - C[1],
          z = this.p[j + 2] - C[2],
          l = this.len[i],
          deep = x * f[0] + y * f[1] + z * f[2],
          side = x * r[0] + y * r[1] + z * r[2];
        if (deep > -l && deep < end && abs(side) < deep * wide + (l + 0.3) * slant) {
          const d = sqrt(x * x + y * y + z * z);
          // never a wall across the lens, and out of the dark as they came into it
          // (its size is written here and not handed to put: a number given to a function that is not taken in goes on the heap first, for every fish)
          const to = d < fine ? a++ : --b;
          this.put(to, i);
          B[to * 16 + 3] = s * l * clamp((d / max(0.6, l) - 0.5) * 1.6, 0, 1) * min(1, (end - deep) * 0.25);
        }
        const u = this.p[j] - H[0],
          v = this.p[j + 2] - H[2];
        if (u * u + v * v < shade) {
          this.put(e, i);
          B[e++ * 16 + 3] = s * l;
        }
      }
    }
    // close the gap between the near and the far
    if (b < this.n && b > a) B.copyWithin(a * 16, b * 16, this.n * 16);
    this.nNear = a;
    this.nSeen = a + this.n - b;
    this.nShade = e - this.n;
    gl.bindBuffer(gl.ARRAY_BUFFER, this.ib);
    if (this.nSeen) gl.bufferSubData(gl.ARRAY_BUFFER, 0, B, 0, this.nSeen * 16);
    if (this.nShade) gl.bufferSubData(gl.ARRAY_BUFFER, this.n * 64, B, this.n * 16, this.nShade * 16);
  }
  put(to, i) {
    const B = this.B,
      o = to * 16,
      j = i * 3;
    B[o] = this.p[j];
    B[o + 1] = this.p[j + 1];
    B[o + 2] = this.p[j + 2];
    B[o + 4] = this.f[j];
    B[o + 5] = this.f[j + 1];
    B[o + 6] = this.f[j + 2];
    B[o + 7] = this.roll[i];
    B[o + 8] = this.ph[i];
    B[o + 9] = this.amp[i];
    B[o + 10] = clamp(this.turn[i] * 0.13, -0.5, 0.5);
    B[o + 11] = this.own[i * 4 + 3];
    B[o + 12] = clamp(1.3 - this.v[i] / this.o.cruise, 0, 1);
    B[o + 13] = 1;
  }
  run(m, from, n) {
    if (!n) return;
    gl.bindVertexArray(m.v);
    if (m.from !== from) {
      m.from = from;
      gl.bindBuffer(gl.ARRAY_BUFFER, this.ib);
      for (let l = 0; l < 4; l++) gl.vertexAttribPointer(6 + l, 4, gl.FLOAT, false, 64, from * 64 + l * 16);
    }
    gl.drawElementsInstanced(gl.TRIANGLES, m.k, gl.UNSIGNED_SHORT, 0, n);
    Mesh.tris += (m.k / 3) * n;
    Mesh.calls++;
  }
  draw(p, pre) {
    p.set('uGait', this.gait);
    if (pre !== 'd') p.all(this.skin);
    // in the shadow and in the water they are coarse, all of them
    if (pre === 'd') this.run(this.vao[2], this.n, this.nShade);
    else if (pre) this.run(this.vao[3], 0, R.q < 2 ? this.nNear : this.nSeen);
    else {
      this.run(this.vao[0], 0, this.nNear);
      this.run(this.vao[1], this.nNear, this.nSeen - this.nNear);
    }
  }
}
{
  const init = R.init;
  R.init = function (q) {
    const P = this.P;
    P.fish = new Program('fish', VS_FISH, FS_FISH);
    P.rfish = new Program('rfish', VS_FISH, FS_FISH, 'REFL=1');
    P.dfish = new Program('dfish', VS_FISH, FS_FISH_D, 'DEPTH=1');
    init.call(this, q);
    const f = (pre, VP, eye) => Fish.draw(pre, VP, eye);
    f.cast = S => Fish.cast(S);
    this.living.push(f);
  };
}
Bus.on('title', () => Fish.enter(G.region));
Bus.on('region', e => Fish.enter(e.id));
Bus.on('frame', t => Fish.step(t.dt));
Bus.on('hit', e => e.p && Fish.scare(e.p, e.heavy ? 4.5 : 3.2, 0.9));
Bus.on('kill', e => e.foe && Fish.scare(e.foe.pos, 6));
Bus.on('hurt', () => Fish.scare(G.player.pos, 3.5, 0.9));

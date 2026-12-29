// ───────────────────────── the Shroud Topman ─────────────────────────
// He worked aloft, in the tops, where the wind is. When a man died at sea they sewed him into his hammock, put two round shot at his feet, and took the last stitch through
// his nose, to be sure. The shot were to take him down. There is no down any more, and the sea that he was given to is up there. He pulls at them, and he pulls at them.
//   the light in him   stood on the yards before a storm. Everybody aboard knew that it was somebody
//   his shot           goes into the ground, or round your leg. While it is fast he is fast. Strike the chain through and he is where he always wanted to be
//   his wings          a topsail's worth of canvas over arms that have grown. Without one of them he goes on his knuckles
const TOP_LEN = 2.09, // his chain, from his feet to its last joint
  TOP_HIP = 1.1,
  TOP_LAMP = [0.5, 0.46, 1.25],
  TOP_PLANS = { keep: { time: [1, 2.2], want: () => 5, go: () => 0 } };
for (const k of ['close', 'circle', 'hold', 'give', 'bait']) TOP_PLANS[k] = { time: [1, 2], want: () => -9, go: () => 0 };

class Topman extends Beast {
  constructor(assets, row, o) {
    super(assets, row, {
      kind: 'topman',
      hp: 290,
      stanceMax: 112,
      mass: 0.9,
      flinch: 17,
      r: 0.45,
      heft: 0,
      ripR: 1.5,
      coup: { by: 'ripo', far: 1.5, near: 0.6, eye: 3.4 },
      stagger: 3.2,
      noticeT: 3,
      speed: { walk: 1.0, run: 1.7, side: 0.8, back: 0.7, accel: 7, turn: 2.6 },
      mind: { near: 4, ring: 7, react: 0.24, leash: 46, eyes: { range: 17, wide: 3.1, dark: 0.7 }, temper: { bold: 0.6, patient: 0.5, cunning: 0.7, fear: 0.2, tempo: 1.05 }, plans: TOP_PLANS },
      ...o,
      mesh: 'topman',
      bones: 'topmanRig',
      dials: TOP,
      stance: TOP_ON,
      ease: TOP_EASE,
      moves: TOP_MOVES,
      feet: { homes: [[0.92, 0.5], [-0.92, 0.42]], stride: s => 1.0 + 0.3 * s, lift: [0.2, 0.3], reach: 0.3, twist: 0.5, quick: 0.34, toe: 0, turn: [0, 0], max: 0.8, free: 1 },
      loose: { y: [9, 0.6], pitch: [10, 0.55], roll: [8, 0.5], twist: [15, 0.6], nod: [13, 0.5], head: [11, 0.45], fold: [9, 0.62], flap: [17, 0.5], sweep: [13, 0.55], feather: [12, 0.5], lop: [16, 0.55], beat: [5, 1], wave: [5, 1], legs: [11, 0.38], maw: [13, 0.8], glow: [9, 1], ride: [9, 1], chain: [12, 1] },
    });
    const w = 0.9 + 0.2 * abs(n1(this.seed + 2)), K = this.sk, v = floor(abs(n1(this.seed * 1.7 + 5)) * 5) % 3;
    this.act.rim = 0.2;
    this.act.two = false;
    // three of them: plain canvas, canvas dressed with tar and tallow, and a boat's red sail that was all there was that day
    this.act.tint = vmul([[1, 1, 1], [0.58, 0.54, 0.5], [0.86, 0.5, 0.36]][v], w);
    this.size = 0.94 + 0.1 * abs(n1(this.seed + 9));
    this.lies = 3.2;
    this.floats = true;
    this.low = false; // down on the ground
    this.lowT = 0; // and for so long at least
    this.torn = false; // for good
    this.vy = 0;
    this.phase = this.seed;
    this.ringing = true;
    this.keepT = rnd(3, 6);
    this.goes = random() < 0.5 ? 1 : -1; // which way round
    this.high = rnd(3.5, 4.4);
    this.bank = this.dip = 0;
    this.lit = 0.3;
    this.cloth = new Float32Array(16); // how far the after edge lags, row by row
    this.was = new Float32Array(8);
    this.whirl = 0;
    this.sparks_ = [];
    this.aloneT = rnd(4, 12);
    const free = (from, at, first, n, len, o) => new Tail(K, from, at, first, n, len, { rest: true, round: true, dir: [0, -1, 0], ...o });
    this.chain = free(11, [0, 0.06, 0], 36, 12, TOP_LEN, { r: 0.05, grav: -15, drag: 1.1, stir: 0.02 });
    this.lines = [free(23, [2.22, 0.57, -0.02], 50, 6, 1.3, { r: 0.03, grav: -6, drag: 2.4, stir: 0.1 }), free(35, [-2.22, 0.57, -0.02], 56, 6, 1.3, { r: 0.03, grav: -6, drag: 2.4, stir: 0.1 })];
    this.moor();
    this.stand();
  }
  moor() {
    const h = this.home, y = World.height(h.x, h.z, h.y + 0.5);
    this.moored = [h.x, y, h.z];
    this.pos = [h.x, y + 0.55, h.z];
    this.anchor = null;
    this.line = null;
  }
  reset() {
    this.low = this.torn = this.freed = false;
    this.lowT = this.vy = 0;
    this.sparks_.length = 0;
    super.reset();
    this.moor();
  }
  stand() {
    super.stand();
    if (this.chain) this.chain.s.fresh = this.lines[0].s.fresh = this.lines[1].s.fresh = true;
  }
  step(i, f, k) {
    if (this.low && !this.dead) super.step(i, f, k * 0.8), Snd.play('topmanFlap', { p: f.p, v: 0.16, r: rnd(1.3, 1.6) });
  }
  // he does not hide. He stands there, and one takes him for a thing
  update(dt) {
    if (this.dormant) {
      this.dormant = false;
      this.act.hide = false;
      if (this.state === 'idle') this.set('calm');
    }
    super.update(dt);
  }
  floor(x = this.pos[0], z = this.pos[2], y = this.pos[1] + 1.4) {
    return World.height(x, z, y);
  }
  // is there air for a sweep of r metres about you?
  room(r) {
    const p = G.player.pos, a = [p[0], p[1] + 1.5, p[2]];
    for (let i = 0; i < 6; i++) if (World.through(a, [a[0] + sin((i * TAU) / 6) * r, a[1] + 0.3, a[2] + cos((i * TAU) / 6) * r]) < 1) return false;
    return !World.gulf(p[0], p[2], World.land(p[0], p[2])) || p[1] > World.land(p[0], p[2]) + 0.5;
  }
  // ───── the way a move goes
  plot(m, side) {
    const p = G.player.pos, s = this.pos.slice(), d = dist2(s, p), a = d > 0.4 ? yawOf(s, p) : this.yaw;
    let k = m.way;
    if (m.near) {
      const t = m.release, e = m.hit[m.hit.length - 1][1];
      k = [[t * 0.92, -m.near[0], 0, m.near[1]], [e, -m.near[0] + 0.25, 0, m.near[1]], [m.dur, -max(3, m.near[0] + 1.4), 0.6, 1.2]];
    }
    return { k: [[0, 0, 0, 0, 's'], ...k], s, v: [this.v[0], this.vy, this.v[1]], a, u: [sin(a), cos(a)], H: p.slice(), Y: this.floor(p[0], p[2], p[1] + 0.6), side: side || (random() < 0.5 ? 1 : -1) };
  }
  knot(L, k) {
    if (k.p) return k.p;
    const s = k[4] === 's', b = s ? L.s : L.H, x = k[1], z = k[2] * L.side;
    return [b[0] + L.u[0] * x + L.u[1] * z, (s ? L.s[1] : L.Y) + k[3], b[2] + L.u[1] * x - L.u[0] * z];
  }
  along(L, t) {
    const K = L.k, n = K.length;
    let i = 0;
    while (i < n - 2 && t > K[i + 1][0]) i++;
    const a = K[i], b = K[i + 1], A = this.knot(L, a), B = this.knot(L, b), d = b[0] - a[0], f = sat((t - a[0]) / d), f2 = f * f, f3 = f2 * f, P0 = i ? this.knot(L, K[i - 1]) : null, P3 = i + 2 < n ? this.knot(L, K[i + 2]) : null, o = [0, 0, 0];
    for (let c = 0; c < 3; c++) {
      const s = (B[c] - A[c]) / d;
      let u = P0 ? (B[c] - P0[c]) / (b[0] - K[i - 1][0]) : L.v[c], w = P3 ? (P3[c] - A[c]) / (K[i + 2][0] - a[0]) : s * 0.4;
      if (c === 1) {
        // up and down it never overshoots
        if (P0 && (A[c] - P0[c]) * s <= 0) u = 0;
        if (P3 && (P3[c] - B[c]) * s <= 0) w = 0;
        u = clamp(u, -abs(s) * 3, abs(s) * 3);
        w = clamp(w, -abs(s) * 3, abs(s) * 3);
      }
      o[c] = (2 * f3 - 3 * f2 + 1) * A[c] + (f3 - 2 * f2 + f) * u * d + (3 * f2 - 2 * f3) * B[c] + (f3 - f2) * w * d;
    }
    return o;
  }
  // is that way open, on one side or the other?
  open_(m) {
    if (!m.way || m.lifts) return 1;
    for (const side of [this.goes, -this.goes]) {
      const L = this.plot(m, side), end = m.rides ? 2.2 : m.dur, up = [0, 1.1, 0];
      let a = vadd(L.s, up), ok = true;
      for (let t = 0.14; t <= end && ok; t += 0.14) {
        const q = this.along(L, t), b = vadd(q, up), w = World.collide(b[0], b[2], this.r, -1e9, 1e9, b[1] - 0.4, 2, 0.9);
        if (World.through(a, b) < 1 || (hyp(w[0] - b[0], w[1] - b[2]) > 0.1 && q[1] > L.Y + 0.5)) ok = false;
        a = b;
      }
      if (ok) return side;
    }
    return 0;
  }
  perform(name, o) {
    const m = this.moves[name], way = o && o.side;
    super.perform(name, o);
    if (this.move !== name || this.state !== 'attack') return;
    this.anchor = null;
    this.line = m && (m.way || m.near) ? this.plot(m, way) : null;
    if (m.grounds) this.low = true;
    else if (m.way || m.near) this.low = false;
  }
  ready(w) {
    super.ready(w);
    this.line = this.anchor = null;
    if (!this.dead && !this.low && this.roused && this.pos[1] < this.floor() + 0.4 && this.torn) this.low = true;
  }
  // ───── nobody is there
  calm(dt) {
    const w = this.want, M = this.moored, S = this.sway;
    w.turn = 0.12;
    w.yaw = this.home.yaw + 0.8 * S.n(5, 0.05);
    if (this.low) return void (w.x = w.z = 0);
    w.x = (M[0] + 0.16 * S.n(2, 0.11) - this.pos[0]) * 1.2;
    w.z = (M[2] + 0.16 * S.n(3, 0.11) - this.pos[2]) * 1.2;
    w.y = (M[1] + 0.55 + 0.05 * S.n(4, 0.2) - this.pos[1]) * 1.4;
    const far = hyp(w.x, w.z);
    if (far > 1.4) (w.x *= 1.4 / far), (w.z *= 1.4 / far);
    else if (!this.clip && (this.aloneT -= dt) < 0) {
      this.aloneT = rnd(9, 20);
      this.play(this.moves[random() < 0.62 ? 'yearn' : 'spread'], 5);
    } else if (this.clip && this.ct >= this.clip.dur) this.clip = null;
  }
  comesDown() {
    return false;
  }
  reaches() {
    return true; // what he does he does with something that hangs from him
  }
  fight(dt) {
    const p = G.player, m = this.mind, w = this.want;
    if (p.dead || G.cut) {
      w.x = w.z = w.y = 0;
      w.yaw = yawOf(this.pos, p.pos);
      w.turn = 0.3;
      return;
    }
    if ((this.lookT = (this.lookT || 0) - dt) < 0) {
      this.lookT = 0.4;
      this.sees = World.through(vadd(this.pos, [0, 1.2, 0]), [p.pos[0], p.pos[1] + 1.3, p.pos[2]]) >= 1;
      this.blind = this.sees ? 0 : (this.blind || 0) + 0.4;
    }
    let n = m.think(dt);
    if (this.low) this.creep(dt);
    else {
      if ((this.keepT -= dt) < 0) {
        this.ringing = !this.ringing || !this.room(4);
        this.keepT = this.ringing ? rnd(3, 5.5) : rnd(3.5, 6.5);
      }
      this.keep(dt);
    }
    if (n && !this.low) {
      const k = this.moves[n], s = this.open_(k);
      if (!s || (!this.sees && !k.lifts)) n = m.next = null; // something is in the way
      else if (k.way) return this.perform(n, { side: s });
    }
    if (n && this.low && !this.torn && this.lowT <= 0) n = 'rise'; // he does not stay down here a moment longer than he must
    if (n) this.perform(n);
    else if (m.gone > 5) {
      this.roused = false;
      m.reset();
      this.set('calm');
    }
  }
  // round and round, or hanging there and looking
  keep(dt) {
    const p = G.player.pos, q = this.pos, w = this.want, Y = this.floor(p[0], p[2], p[1] + 0.6), a = atan2(q[0] - p[0], q[2] - p[2]), t = G.time;
    let T, top;
    if (this.ringing) {
      const R_ = 6.4 + 0.8 * sin(t * 0.31 + this.seed), b = a + this.goes * 0.6;
      T = [p[0] + sin(b) * R_, Y + this.high + 0.4 * sin(t * 0.8) + min(2, (this.blind || 0) * 0.8), p[2] + cos(b) * R_];
      top = 5.2;
      if (World.through(vadd(q, [0, 1.1, 0]), vadd(T, [0, 1.1, 0])) < 1 && (this.turnT = (this.turnT || 0) - dt) < 0) {
        this.goes = -this.goes;
        this.turnT = 1.6;
        this.high = min(6, this.high + 0.5);
      } else this.high = lerp(this.high, 3.8, dt * 0.05);
    } else {
      const b = a + this.goes * 0.16, R_ = 4.1 + 0.5 * sin(t * 0.5);
      T = [p[0] + sin(b) * R_, Y + 1.15 + 0.25 * sin(t * 0.9 + 1), p[2] + cos(b) * R_];
      top = 3;
    }
    const d = vsub(T, q), l = vlen(d) || 1, k = min(top, l * 1.7) / l;
    w.x = d[0] * k;
    w.y = d[1] * k * 1.1;
    w.z = d[2] * k;
    w.yaw = this.ringing && hyp(this.v[0], this.v[1]) > 1.5 ? atan2(this.v[0], this.v[1]) : yawOf(q, p);
    w.turn = 1;
  }
  // on his knuckles, with the rest of him trailing after
  creep(dt) {
    const w = this.want, m = this.mind, a = yawOf(this.pos, G.player.pos), g = clamp(m.d - 2.1, -0.6, 1);
    this.lowT -= dt;
    w.yaw = a;
    w.turn = 0.7;
    w.x = sin(a) * g;
    w.z = cos(a) * g;
  }
  // ───── how he goes
  travel(dt) {
    if (this.slung || dt <= 0) return;
    const S = this.state, m = this.clip, L = this.line, p = this.pos, x0 = this.v[0], z0 = this.v[1];
    if (S === 'attack' && L) this.follow(m, L, dt);
    else if (this.freed) this.ascend(dt);
    else if (this.low || this.dead || S === 'open' || S === 'spit') {
      const g = this.floor(p[0], p[2], p[1] + 0.6);
      if (World.gulf(p[0], p[2], World.land(p[0], p[2])) && g <= World.land(p[0], p[2]) + 0.05 && p[1] < 0) return this.sinks(); // as he was always meant to
      if (p[1] > g + 0.06) {
        // down he comes
        this.vy -= 15 * dt;
        p[1] = max(g, p[1] + this.vy * dt);
        const [x, z] = World.collide(p[0] + (this.v[0] * 0.8 + this.push[0]) * dt, p[2] + (this.v[1] * 0.8 + this.push[1]) * dt, this.r, -1e9, 1e9, p[1] + 0.2, 2, 1.2);
        p[0] = x;
        p[2] = z;
        if (p[1] <= g + 0.06) {
          if (this.vy < -2.5) Impact.land([p[0], g, p[2]], 1.4, { snd: 'topmanShot' }), Snd.play('topmanFlap', { p, v: 0.8, r: 0.7 });
          this.vy = 0;
          if (this.steps) this.steps.fresh = true;
        }
      } else {
        this.vy = 0;
        super.travel(dt);
      }
    } else this.glide(dt);
    // he leans into his turns, and lies along the way he goes
    const ax = (this.v[0] - x0) / dt, az = (this.v[1] - z0) / dt, side = clamp(ax * cos(this.yaw) - az * sin(this.yaw), -30, 30), h = hyp(this.v[0], this.v[1]);
    this.bank = damp(this.bank, -atan2(side, 9.8), 4, dt);
    this.dip = damp(this.dip, h + abs(this.vy) > 1 ? clamp(atan2(this.vy, max(1.2, h)), -1.2, 1.2) : 0, 6, dt);
  }
  glide(dt) {
    const w = this.want, v = this.v, p = this.pos, top = this.speed.turn * w.turn, e = wrapA(w.yaw - this.yaw), ax = w.x - v[0], az = w.z - v[1], al = hyp(ax, az), k = al > 1e-5 ? min(1, (this.speed.accel * dt) / al) : 0;
    this.w = damp(this.w, clamp(e * 5, -top, top), 7, dt);
    this.yaw += this.w * dt;
    v[0] += ax * k;
    v[1] += az * k;
    const q = exp(-3 * dt);
    this.push[0] *= q;
    this.push[1] *= q;
    this.vy = damp(this.vy, clamp(w.y || 0, -4, 4), 4, dt);
    this.moveBy((v[0] + this.push[0]) * dt, this.vy * dt, (v[1] + this.push[1]) * dt, 0.35);
  }
  moveBy(x, y, z, clear) {
    const p = this.pos, [u, v] = World.collide(p[0] + x, p[2] + z, this.r, -1e9, 1e9, p[1] + 0.7, 2, 0.9), g = this.floor(u, v, p[1] + 1.3), hit = hyp(u - p[0] - x, v - p[2] - z);
    p[0] = u;
    p[2] = v;
    p[1] = max(p[1] + y, (World.gulf(u, v, World.land(u, v)) && g <= World.land(u, v) + 0.05 ? min(g, G.player.pos[1] - 1) : g) + clear);
    return hit;
  }
  follow(m, L, dt) {
    const p = this.pos, t = this.ct, was = p.slice();
    if (t < this.release && !L.fixed) {
      // it is still you that he means
      const e = 1 - exp(-9 * dt), H = G.player.pos;
      for (const c of [0, 2]) L.H[c] = lerp(L.H[c], H[c], e);
      L.Y = this.floor(L.H[0], L.H[2], H[1] + 0.6);
      const d = dist2(L.s, L.H);
      if (d > 0.8) {
        L.a += clamp(wrapA(yawOf(L.s, L.H) - L.a), -3 * dt, 3 * dt);
        L.u = [sin(L.a), cos(L.a)];
      }
    }
    let T = this.along(L, t);
    const r = m.round;
    if (r && t > r[0] - 0.24 && (this.anchor || L.r)) {
      // round the place where his shot is
      if (!L.r) L.r = { a: atan2(p[0] - this.anchor[0], p[2] - this.anchor[2]), d: dist2(p, this.anchor), side: L.side, at: this.anchor };
      const at = L.r.at;
      const f = sat((t - r[0]) / (r[1] - r[0])), a = L.r.a + L.r.side * r[2] * f, d = lerp(L.r.d, 3.05, smooth(r[0] - 0.24, r[0] + 0.3, t));
      if (t < r[1] + 0.05) {
        T = [at[0] + sin(a) * d, at[1] + 0.12, at[2] + cos(a) * d];
        this.yaw += clamp(wrapA(a - this.yaw), -9 * dt, 9 * dt);
        L.last = { p: T.slice(), t };
      } else {
        const q = L.last.p, k = t - L.last.t;
        T = [q[0] + sin(a) * k * 1.4, q[1] + 1.5 * k, q[2] + cos(a) * k * 1.4];
      }
    }
    let d = vsub(T, p), l = vlen(d);
    const most = 24 * dt;
    if (l > most) d = vmul(d, most / l);
    if (this.anchor && !r) {
      // no further than his chain lets him
      const F = this.sk.P[36], e = [F[0] + d[0] - this.anchor[0], F[1] + d[1] - this.anchor[1], F[2] + d[2] - this.anchor[2]], z = vlen(e);
      if (z > 2.2) d = vmad(d, e, -(z - 2.2) / z);
    }
    const flat_ = sat(this.p('pitch') / 1.4), hit = this.moveBy(d[0], d[1], d[2], m.smothers && t > 1.4 && t < 3.1 ? -0.95 : lerp(0.1, -0.3, flat_));
    this.v[0] = (p[0] - was[0]) / dt;
    this.v[1] = (p[2] - was[2]) / dt;
    this.vy = (p[1] - was[1]) / dt;
    // at that speed a wall is a wall
    if (hit > 0.2 && l / dt > 8 && m.rush && t > m.rush[0] && t < m.rush[1]) return this.crash();
    this.w = 0;
    if (r && t > r[0] - 0.24) return;
    const sp = hyp(this.v[0], this.v[1]), Y = m.rides && t > this.release && sp > 2 ? atan2(this.v[0], this.v[1]) : t < this.release ? this.want.yaw : this.yaw;
    this.yaw += clamp(wrapA(Y - this.yaw), -(m.rides ? 5 : 4) * dt, (m.rides ? 5 : 4) * dt);
  }
  crash() {
    const c = this.core();
    Impact.land(this.pos, 1.8, { snd: 'topmanShot' });
    Snd.play('topmanFlap', { p: c, v: 1, r: 0.6 });
    FX.dust(c, 14, 0.6);
    this.v[0] *= -0.25;
    this.v[1] *= -0.25;
    this.breakOpen(3);
  }
  ascend(dt) {
    // nothing holds him. He turns once, slowly, to see where he was, and goes up
    const v = this.v, t = this.deadT;
    this.vy = damp(this.vy, 0.35 + 2.4 * smooth(1.2, 5, t), 1.6, dt);
    v[0] = damp(v[0], sin(this.yaw) * 0.7, 0.8, dt);
    v[1] = damp(v[1], cos(this.yaw) * 0.7, 0.8, dt);
    this.yaw += 0.35 * smooth(0.6, 2, t) * dt;
    for (const c of [0, 1]) this.pos[c ? 2 : 0] += v[c] * dt;
    this.pos[1] += this.vy * dt;
  }
  // ───── what happens in his moves
  over(P, dt) {
    const m = this.clip, t = this.ct, p = G.player;
    if (this.slung) (P[TOP.at('pitch')] = 1.3), (P[TOP.at('legs')] = 0), (P[TOP.at('sweep')] = 0.7);
    if (!m) return;
    if (m.breath) m.breath.forEach((c, i) => this.at(c, 'br' + i, () => Snd.play('topmanBreath', { p: this.sk.P[5], v: 0.8, r: rnd(0.94, 1.05) })));
    if (m.lets) this.at(m.lets, 'lets', () => this.opens());
    if (m.tugs) m.tugs.forEach((c, i) => this.at(c, 'tug' + i, () => Snd.play('topmanSnag', { p: this.moored, v: 0.4, r: rnd(0.8, 1) })));
    if (m.falls) this.at(m.falls, 'fall', () => Snd.play('topmanShot', { p: this.moored, v: 0.3, r: 1.2 }));
    if (m.calls) this.at(m.calls, 'call', () => Snd.play('topmanPipe', { p: this.sk.P[5], v: 0.5, r: 0.86 }));
    if (this.state !== 'attack') return;
    if (m.pipes !== undefined) this.at(m.pipes, 'pipe', () => Snd.play('topmanPipe', { p: this.sk.P[5], v: 1, r: rnd(0.98, 1.03) }));
    if (m.rush && t > m.rush[0] && t < m.rush[1]) Snd.run(this, 'topmanRush', this.pos, 0.9, 1);
    if (m.whirls && t > m.whirls[0] && t < m.whirls[1]) {
      this.whirl += dt * lerp(5, 10.2, smooth(m.whirls[0], m.whirls[0] + 0.7, t)) * (this.line ? this.line.side : 1);
      Snd.run(this, 'topmanWhirl', this.ball(), 0.9, 1);
    }
    if (m.lashes && t > m.lashes[0] && t < m.lashes[1]) Snd.run(this, 'topmanWhirl', this.ball(), 0.7, 1.1);
    if (m.smash) this.at(m.smash, 'smash', () => this.smash(m));
    if (m.stuck) this.at(m.stuck[1], 'free', () => this.loosed());
    if (m.gusts) this.at(m.gusts, 'gust', () => this.gust(m));
    if (m.smothers) this.at(m.smothers, 'fall', () => this.settles(m));
    if (m.thumps) this.at(m.thumps, 'thump', () => (Impact.land(this.pos, 1.3, {}), Collapse.bear(this.pos, 0.3)));
    if (m.sparks) m.sparks.forEach((c, i) => this.at(c, 'spark' + i, () => this.mark(m)));
    if (m.furls) this.at(m.furls[1], 'unfurl', () => Snd.play('topmanFlap', { p: this.pos, v: 1, r: 0.8 }));
    if (m.name === 'smother' && this.holding) {
      Dark.cover(p);
      [0.7, 1.3, 1.9, 2.5].forEach((c, i) =>
        this.at(c, 'breathless' + i, () => {
          Snd.play('topmanBreath', { p: p.pos, v: 0.9, r: 1.15 });
          if (this.holding) p.takeHit({ dmg: 4 * (this.might || 1), kind: 'light', foe: this, parry: false, from: this.pos });
        }),
      );
    }
    if (m.name === 'carry') this.at(2.55, 'let', () => this.letFall());
  }
  // the cloth goes out, all of it
  opens() {
    Snd.play('topmanFlap', { p: this.pos, v: 1.1, r: 0.85 });
    this.vy = 2.2;
    FX.dust([this.pos[0], this.floor(), this.pos[2]], 12, 0.6);
    G.light(this.core(), vmul(TOP_LAMP, 6), 9, 0.35);
  }
  ball(i = 0) {
    const K = this.sk;
    return i ? vadd(K.P[45], qrot(K.R[45], [0, -0.14, 0])) : vadd(K.P[47], qrot(K.R[47], [0, -0.3, 0]));
  }
  // down goes the shot
  smash(m) {
    const L = this.line, a = L ? L.H : G.player.pos, h = World.height(a[0], a[2], a[1] + 0.7), k = m.small ? 0.6 : 1;
    const x = m.small ? a[0] - L.u[0] * 0.5 : a[0], z = m.small ? a[2] - L.u[1] * 0.5 : a[2];
    if (h < a[1] - 1.5) return; // there was nothing there but air
    this.anchor = [x, h, z];
    Impact.land(this.anchor.slice(), m.small ? 1.6 : 3, { snd: 'topmanShot' });
    FX.dust(this.anchor, 16 * k, 0.7 * k);
    for (let i = 0; i < 9 * k * FX.q; i++) Debris.chip('stone', vadd(this.anchor, [rnd(-0.2, 0.2), 0.1, rnd(-0.2, 0.2)]), [rnd(-3, 3), rnd(2, 5), rnd(-3, 3)], [0.3, 0.29, 0.27], 0, rnd(0.03, 0.09), rnd(0.8, 1.6));
    G.shake(m.small ? 0.2 : 0.45);
    if (this.blast(this.anchor, m.small ? 0.75 : 1.3, { dmg: m.dmg * (m.small ? 0.8 : 1) * (this.might || 1), kind: m.small ? 'light' : 'slam' }) === 'hit') this.mind.tell('landed');
  }
  loosed() {
    if (!this.anchor) return;
    Snd.play('topmanSnag', { p: this.anchor, v: 0.9, r: 0.85 });
    FX.dust(this.anchor, 9, 0.45);
    this.anchor = null;
  }
  // a push of air. It does not ask how near the edge is
  gust(m) {
    const p = G.player, c = this.pos, a = yawOf(c, p.pos), d = dist2(c, p.pos), all = m.lifts, f = dirY(this.yaw);
    Snd.play('topmanFlap', { p: c, v: 1.2, r: 0.72 });
    Impact.gusts && FX.dust([c[0] + f[0] * 1.6, this.floor(c[0] + f[0] * 1.6, c[2] + f[2] * 1.6), c[2] + f[2] * 1.6], 18, 0.9);
    for (let i = 0; i < 26 * FX.q; i++) {
      const b = this.yaw + rnd(-0.7, 0.7) * (all ? 4 : 1), v = rnd(4, 9);
      FX.add({ p: [c[0] + sin(b) * rnd(0.3, 1.2), c[1] + rnd(0.2, 2), c[2] + cos(b) * rnd(0.3, 1.2)], v: [sin(b) * v, rnd(-0.6, 0.8), cos(b) * v], t: i % 3 ? 16 : 1, s: i % 3 ? rnd(0.006, 0.016) : 0.1, s1: i % 3 ? undefined : rnd(0.5, 0.9), c: [0.4, 0.42, 0.44], a: i % 3 ? 0.8 : 0.12, l: rnd(0.4, 0.9), g: -1.5, d: 1.6 });
    }
    if (d > (all ? 3.4 : 5.8) || (!all && abs(wrapA(a - this.yaw)) > 0.85) || abs(p.pos[1] - c[1]) > 3 || p.held || p.aloft || p.dead) return;
    if (p.clip && p.clip.iframe && d > 1.2) return;
    if (d < 2.6) p.takeHit({ dmg: m.dmg * (this.might || 1), kind: 'light', foe: this, parry: false, from: c });
    this.shoving = { t: 0.42, a, v: lerp(8, 4, sat(d / 5.8)) };
    if (typeof Place !== 'undefined') Place.over(this, m);
  }
  shoved(dt) {
    const S = this.shoving, p = G.player;
    if (!S) return;
    S.t -= dt;
    if (S.t <= 0 || p.dead || p.held) return void (this.shoving = null);
    const v = S.v * (S.t / 0.42) * dt, [x, z] = World.collide(p.pos[0] + sin(S.a) * v, p.pos[2] + cos(S.a) * v, p.r, G.zMin, G.zMax, p.pos[1], 1, 1.75);
    p.pos[0] = x;
    p.pos[2] = z;
  }
  onLanded(m) {
    if (m.snags) this.snag();
  }
  // round your leg, and up
  snag() {
    const p = G.player, y = p.pos[1], q = this.pos;
    let best = null;
    // where is there nothing under you? That way
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * TAU;
      for (let r = 1.5; r <= 9; r += 1.5) {
        const x = p.pos[0] + sin(a) * r, z = p.pos[2] + cos(a) * r, g = World.height(x, z, y + 0.6);
        if (World.through([p.pos[0], y + 2.6, p.pos[2]], [x, y + 2.6, z]) < 1) break;
        if (g > y - 2.2) continue;
        const s = r + 1.6 * abs(wrapA(a - this.yaw)) + (World.gulf(x, z, World.land(x, z)) ? 5 : 0); // he does not care for black water either: he wants company
        if (!best || s < best.s) best = { s, a, r: r + 0.9, y };
        break;
      }
    }
    const way = !!best, a = way ? best.a : this.yaw, r = way ? best.r : 4.5, to = [p.pos[0] + sin(a) * r, y + (way ? 2.6 : 3.4), p.pos[2] + cos(a) * r];
    Snd.play('topmanSnag', { p: p.pos, v: 1.1 });
    this.perform('carry', { sure: true, hold: 0, wind: 1, rec: 1 });
    this.line = { fixed: true, v: [this.v[0] * 0.5, 0, this.v[1] * 0.5], H: p.pos.slice(), u: [sin(a), cos(a)], side: 1, a, k: [[0, 0, 0, 0], [0.7, 0, 0, 0], [2.4, 0, 0, 0], [3.2, 0, 0, 0]] };
    const K = this.line.k, mid = [lerp(q[0], to[0], 0.25), max(q[1], y + 2.35), lerp(q[2], to[2], 0.25)];
    K[0].p = q.slice();
    K[1].p = mid;
    K[2].p = to;
    K[3].p = vadd(to, [sin(a) * 2.6, 1.3, cos(a) * 2.6]);
    const at = () => {
      const F = this.sk.P[36], h = this.tow || (this.tow = vadd(p.pos, [0, 1.3, 0])), g = World.height(h[0], h[2], h[1]) + 0.85;
      const T = [F[0] - this.v[0] * 0.12, F[1] - 1.55, F[2] - this.v[1] * 0.12];
      for (let c = 0; c < 3; c++) h[c] = lerp(h[c], T[c], 0.16);
      h[1] = max(h[1], g);
      return h.slice();
    };
    this.tow = null;
    if (!this.grips({ at, dur: 3, need: way ? 9 : 7, onFree: broke => ((this.tow = null), broke && this.shaken(34)) })) return;
    this.voice('attack', this.clip);
  }
  letFall() {
    if (!this.holding) return;
    Snd.play('topmanSnag', { p: this.sk.P[40], v: 0.8, r: 1.2 });
    G.player.release(false);
    this.tow = null;
  }
  // he has let himself fall, and there he lies
  settles(m) {
    const p = G.player, c = [this.pos[0], this.pos[1] + 1.1, this.pos[2]], g = this.floor(c[0], c[2], c[1] + 0.6);
    Snd.play('topmanFlap', { p: c, v: 1.1, r: 0.6 });
    Impact.land([c[0], g, c[2]], 1.2, { still: false });
    FX.dust([c[0], g, c[2]], 20, 1.1);
    if (dist2(c, p.pos) > 1.55 || abs(p.pos[1] - g) > 1.2) return;
    const r = p.takeHit({ dmg: m.dmg * (this.might || 1), kind: 'light', foe: this, parry: false, from: c });
    if (r !== 'hit' || p.dead) return;
    // it is dark in there, and there is somebody else
    const H = p.pos.slice(), a = this.yaw;
    this.pos[0] = H[0] - sin(a) * 0.34;
    this.pos[1] = H[1] + 0.12;
    this.pos[2] = H[2] - cos(a) * 0.34;
    this.perform('smother', { sure: true, hold: 0, wind: 1, rec: 1 });
    this.line = null;
    this.mind.tell('landed');
    Snd.play('topmanSmother', { p: H, v: 1 });
    this.grips({ at: () => [H[0] + 0.04 * sin(this.ct * 9), H[1] + 1.3, H[2] + 0.04 * cos(this.ct * 7)], dur: 2.95, need: 9, onFree: broke => broke && !this.dead && ((this.shoving = null), FX.dust(H, 14, 0.8), this.breakOpen(2.6)) });
  }
  // ───── the light that stood on the yards
  mark(m) {
    const p = G.player, v = p.v || [0, 0], k = rnd(0.2, 0.6), x = p.pos[0] + v[0] * k, z = p.pos[2] + v[1] * k, y = World.height(x, z, p.pos[1] + 0.6);
    if (y < p.pos[1] - 2) return;
    this.sparks_.push({ p: [x, y, z], t: 0, dmg: m.dmg, s: random() * 99 });
    Snd.play('topmanSpark', { p: [x, y, z], v: 0.9, r: rnd(0.94, 1.06) });
  }
  sparkle(dt) {
    const p = G.player;
    for (const s of this.sparks_) {
      s.t += dt;
      if (!s.done && s.t < 0.75) {
        // a brush of violet fire, on every point there is
        const k = smooth(0, 0.3, s.t);
        for (let i = 0; i < 5; i++) {
          const a = i * 1.257 + s.s, r = i ? 0.55 : 0;
          this.brush([s.p[0] + sin(a) * r, s.p[1] + 0.04, s.p[2] + cos(a) * r], 0.12 * k, k, s.s + i);
        }
        continue;
      }
      if (s.done) continue;
      s.done = true;
      const a = this.sk.attach(5, [0, 2.24, -0.05]), roof = World.through(vadd(s.p, [0, 0.4, 0]), vadd(a, [0, -0.3, 0])) < 1;
      s.a = a;
      Snd.play('topmanBolt', { p: s.p, v: 1, r: rnd(0.95, 1.06) });
      if (roof) continue;
      FX.flash(s.p, 1.6, [1.2, 1.1, 3.2], 0.12);
      FX.sparks(vadd(s.p, [0, 0.1, 0]), 18, [0, 1, 0], [1.2, 1.1, 3.4], 6);
      G.light(vadd(s.p, [0, 0.8, 0]), [6, 5.4, 15], 10, 0.16);
      G.shake(0.16);
      this.blast(s.p, 0.75, { dmg: s.dmg * (this.might || 1), kind: 'light' });
    }
    // the way it took
    for (const s of this.sparks_) {
      if (!s.a || s.t > 1.0) continue;
      const k = 1 - (s.t - 0.75) / 0.25;
      for (let i = 0; i <= 14; i++) {
        const u = i / 14, w = sin(u * PI) * 0.34, j = floor(G.time * 40);
        FX.glows.push({ p: [lerp(s.a[0], s.p[0], u) + w * n1(i * 3.1 + s.s + j), lerp(s.a[1], s.p[1], u) + w * 0.5 * n1(i * 5.7 + s.s + j), lerp(s.a[2], s.p[2], u) + w * n1(i * 7.3 + s.s + j)], s: 0.34, c: [0.9 * k, 0.85 * k, 2.4 * k] });
      }
    }
    if (this.sparks_.length && this.sparks_[0].t > 1.1) this.sparks_.shift();
    void p;
  }
  brush(p, s, k, sd) {
    const f = 0.7 + 0.5 * n1(G.time * 21 + sd * 7);
    if (k * f > 0.02) FX.glows.push({ p: vadd(p, [0, s * 0.5, 0]), s, c: [0.62 * k * f, 0.55 * k * f, 1.7 * k * f], t: 4, sd });
  }
  // ───── what is done to him
  hurt(d, poise, h) {
    const part = h.part || '', m = this.clip;
    if (this.state === 'attack' && m && m.furls && this.ct > m.furls[0] && this.ct < m.furls[1]) {
      // wet canvas, four times round
      Snd.play('topmanFlap', { p: h.p || this.pos, v: 0.8, r: 1.4 });
      return super.hurt(d * 0.22, poise * 0.15, h);
    }
    if (part === 'tail') (d *= 0.5), (poise *= 0.6);
    const r = super.hurt(d, poise, h);
    if (r === 'flesh' && part !== 'tail') {
      // what is in him wants to go up
      const p = h.p || this.core();
      for (let i = 0; i < 9 * FX.q; i++) FX.add({ p: vadd(p, [rnd(-0.08, 0.08), rnd(-0.08, 0.08), rnd(-0.08, 0.08)]), v: [rnd(-0.7, 0.7), rnd(0.4, 2.2), rnd(-0.7, 0.7)], t: 3, s: rnd(0.006, 0.014), c: [1.0, 0.95, 2.6], l: rnd(0.5, 1.3), g: 2.2, d: 1 });
      this.lit = min(4, this.lit + 0.8);
    }
    return r;
  }
  onLose(part) {
    if (this.dead && part.id !== 'tail') return;
    if (part.id === 'tail') {
      if (this.dead) return;
      // the chain is through. There
      this.freed = true;
      this.nacre = round((this.nacre === undefined ? Bestiary.defs.topman.nacre : this.nacre) * 1.5);
      this.hp = 0;
      this.die({ dir: [0, 1, 0], p: this.core(), up: true });
      return;
    }
    this.torn = true;
    this.low = true;
    this.lowT = 1e9;
    this.stance += 40;
    if (this.state !== 'open' && this.state !== 'spit') this.breakOpen(3.2);
  }
  die(h) {
    if (this.holding) G.player.release(false);
    this.line = this.anchor = null;
    super.die(h);
    if (!this.freed) return void (this.soul = { p: this.core(), t: 0 });
    this.lies = 6;
    this.low = false;
    this.play(TOP_MOVES.freed, 6);
    Snd.play('topmanFree', { p: this.pos, v: 1.2 });
  }
  breakOpen(t) {
    if (this.holding) G.player.release(false);
    this.line = this.anchor = null;
    this.low = true;
    this.lowT = max(this.lowT, 3.5);
    super.breakOpen(t);
  }
  reel(h, f) {
    if (this.holding) G.player.release(false);
    this.line = this.anchor = null;
    super.reel(h, f);
  }
  onHook(h) {
    if (this.holding) G.player.release(false);
    this.line = this.anchor = null;
    const r = super.onHook(h);
    if (r !== 'slip') (this.low = true), (this.lowT = max(this.lowT, 3.2));
    return r === 'slip' ? r : 'come';
  }
  onHaul(dt, o) {
    super.onHaul(dt, o);
    const g = this.floor(this.pos[0], this.pos[2], this.pos[1] + 0.6);
    this.pos[1] = max(g, damp(this.pos[1], max(g, G.player.pos[1]), 5, dt));
    this.vy = 0;
  }
  onSling(o) {
    this.slung = o;
    if (!o) return;
    this.line = this.anchor = null;
    this.pos[0] = o.p[0];
    this.pos[1] = o.p[1] - 1.1;
    this.pos[2] = o.p[2];
    this.yaw = this.want.yaw = atan2(-o.out[0], -o.out[2]);
    this.w = this.vy = 0;
    this.st = 0;
  }
  // ───── the body
  core() {
    return this.sk.P[3].slice();
  }
  headP() {
    return this.sk.P[5];
  }
  lockP() {
    return this.sk.P[3].slice();
  }
  caps() {
    const K = this.sk, P = K.P, L = [
      [P[1], P[3], 0.2, 'body'],
      [P[5], K.attach(5, [0, 1.96, 0.02]), 0.15, 'head'],
      [P[9], P[11], 0.12, 'legs'],
    ];
    for (const [s, b] of [['L', 12], ['R', 24]]) {
      L.push([P[b], P[b + 3], 0.11, 'arm' + s]);
      if (this.lost['wing' + s] || this.p('fold') > 0.7) continue;
      L.push([P[b + 3], P[b + 6], 0.13, 'wing' + s], [P[b + 6], P[b + 9], 0.13, 'wing' + s], [P[b + 4], P[b + 7], 0.2, 'wing' + s]);
    }
    if (!this.lost.tail && !this.dead) L.push([P[36], P[40], 0.07, 'tail'], [P[40], P[44], 0.07, 'tail'], [P[44], P[47], 0.08, 'tail'], [this.ball(), this.ball(), 0.13, 'tail']);
    return L;
  }
  weapon(m, i) {
    const K = this.sk, P = K.P, n = m.name, edge = s => {
      const b = s > 0 ? 12 : 24, tip = K.attach(b + 9, [s * 2.5, 1.32, 0]);
      return [[P[b + 6], P[b + 9], 0.2], [P[b + 9], tip, 0.18]];
    };
    if (n === 'rake' || n === 'tether' || n === 'furl') return [...edge(1), ...edge(-1), ...(n === 'furl' ? [] : [[P[1], P[5], 0.28]])];
    if (n === 'tip') return edge(i ? 1 : -1);
    if (n === 'lash') return [[P[36], P[41], 0.12], [P[41], P[45], 0.12], [P[45], this.ball(), 0.17]];
    if (n === 'drag' || n === 'swing') return [[P[41], P[45], 0.09], [P[45], this.ball(), 0.17]];
    if (n === 'pike' || n === 'scrabble') return [P[3], K.attach(5, [0, n === 'pike' ? 2.3 : 2.0, 0]), n === 'pike' ? 0.24 : 0.3];
    if (n === 'knuckle') return [[P[15], P[18], 0.24], [P[27], P[30], 0.24], [P[18], P[30], 0.22]];
    return [P[3], P[5], 0.3];
  }
  standing(B, dt) {
    const S = this.sway, at = (k, i = 0) => TOP.at(k, i), fly = this.state !== 'calm' && !this.low && this.ringing && this.roused ? smooth(1.5, 3.4, hyp(this.v[0], this.v[1])) : 0;
    this.flying = damp(this.flying || 0, fly, 2.6, dt);
    this.down_ = damp(this.down_ || 0, this.low ? 1 : 0, 6, dt);
    if (this.flying > 0.002) for (let i = 0; i < B.length; i++) B[i] = lerp(B[i], TOP_FLY[i], this.flying);
    if (this.down_ > 0.002) for (let i = 0; i < B.length; i++) B[i] = lerp(B[i], TOP_LOW[i], this.down_);
    const r = this.roused ? 1 : 0.8;
    B[at('roll')] += 0.05 * S.n(3, 0.24) * r;
    B[at('pitch')] += 0.05 * S.n(4, 0.21) * r;
    B[at('nod')] += 0.03 * S.b;
    B[at('head')] += 0.05 * S.n(6, 0.3);
    B[at('head', 1)] += 0.14 * S.n(7, 0.25);
    // he breathes, if that is what it is
    B[at('maw')] += (this.roused ? 0.55 : 0.4) * sin(G.time * (this.roused ? 2.6 : 1.15) + this.seed);
    if (this.weary > 0.1) B[at('nod', 1)] += 0.16 * this.weary;
  }
  shape(P, dt) {
    const K = this.sk, p = (k, i = 0) => P[TOP.at(k, i)], m = this.state === 'attack' ? this.clip : null, t = this.ct, up = G.player.pos, sc = this.size;
    this.shoved(dt);
    this.sparkle(dt);
    let spun = 0;
    if (m && m.spins) spun = (m.spins[2] === undefined ? TAU : m.spins[2] > 7 ? TAU * 1.5 : TAU) * smooth(m.spins[0], m.spins[1], t);
    const pitch = p('pitch') - this.dip * p('ride'), roll = p('roll') * (this.line ? this.line.side : 1) + this.bank * (this.low ? 0 : 0.35 + 0.65 * sat(p('pitch') / 1.4)), q = qmul(qaxis(0, 1, 0, this.yaw + p('twist') + spun), qmul(qaxis(0, 0, 1, roll), qaxis(1, 0, 0, pitch)));
    const o = qrot(q, [0, TOP_HIP, 0]), f = dirY(this.yaw), bob = this.low || this.dead ? 0 : 0.05 * sin(this.phase * 1 + 1.9) * (0.3 + p('beat'));
    K.root([this.pos[0] + f[0] * p('z') - o[0], this.pos[1] + TOP_HIP + p('y') + bob - o[1], this.pos[2] + f[2] * p('z') - o[2]], q);
    K.bend(2, p('nod'));
    K.bend(3, p('nod', 1) + 0.02 * p('maw'));
    // the beat goes through all of him, from the wings to the feet
    const beat = max(0, p('beat')), w = max(0, p('wave')), rate = 2.6 + 4.6 * smooth(0.5, 1.8, beat) + min(1.5, max(0, this.vy) * 0.6);
    this.phase += dt * rate;
    const F = this.phase, swim = 0.1 * beat + 0.05 * this.flying;
    K.bend(1, swim * 0.6 * sin(F + 0.4));
    K.bend(9, -p('legs') + swim * 1.4 * sin(F - 0.5));
    K.bend(10, p('legs', 1) + swim * 2 * max(-0.4, sin(F - 1.3)));
    K.bend(11, 0.1 + swim * 2.2 * sin(F - 2.1));
    K.fk(1, 4);
    // his face, as far as he has one, is always turned to you
    let a = 0, e = 0;
    if (this.roused && !this.dead && this.state !== 'open' && this.state !== 'spit') {
      const d = vsub(vadd(up, [0, 1.4, 0]), K.P[4]), X = vdot(d, qrot(K.R[3], [1, 0, 0])), Y = vdot(d, qrot(K.R[3], [0, 1, 0])), Z = vdot(d, qrot(K.R[3], [0, 0, 1]));
      a = clamp(atan2(X, max(0.2, Z)), -0.8, 0.8);
      e = clamp(-atan2(Y, max(0.4, hyp(X, Z))), -1.0, 0.7);
    }
    this.lookA = damp(this.lookA || 0, a, 5, dt);
    this.lookE = damp(this.lookE || 0, e, 5, dt);
    const nod = this.roused && !this.dead ? lerp(p('head'), this.lookE, 0.55) : p('head'), turn = p('head', 1) + this.lookA * 0.8;
    K.bend(4, nod * 0.5, turn * 0.4);
    K.bend(5, nod * 0.5, turn * 0.6);
    K.T[6] = [0, 0, 0.03 * p('maw') - 0.008];
    K.bend(6);
    const lag = 0.5 * sin(F * 0.5 - 1);
    K.bend(7, 0.2 * lag - nod * 0.3);
    K.bend(8, 0.25 * lag - nod * 0.3);
    K.fk(4, 12);
    this.wing(1, 0, p, F, beat, w, dt);
    this.wing(-1, 1, p, F, beat, w, dt);
    const g = this.floor(K.P[11][0], K.P[11][2], K.P[11][1] + 0.3);
    this.links(p, m, t, g, dt);
    for (const l of this.lines) if (!this.lost['wing' + (l === this.lines[0] ? 'L' : 'R')]) l.step(dt, G.time, g + 0.03);
    void sc;
  }
  wing(s, j, p, F, beat, w, dt) {
    const K = this.sk, b = s > 0 ? 12 : 24, f = sat(p('fold')), n = this.wasF || (this.wasF = [0, 0]);
    // what he does with his shoulders, and what follows from it
    let A = p('flap') + s * p('lop') + 0.42 * beat * sin(F) + (2.05 + 0.1 * s) * f, B = p('flap', 1) * 0.42 + 0.28 * beat * sin(F - 0.6) + 1.85 * f, C = p('flap', 1) * 0.4 + 0.34 * beat * sin(F - 1.25) + 1.75 * f, D = p('flap', 1) * 0.46 + 0.4 * beat * sin(F - 1.9) + 1.8 * f;
    const sw = p('sweep') + s * p('lop', 1), fe = p('feather') + 0.2 * beat * cos(F) * (1 - this.flying), own = 1 + 0.06 * s * n1(F * 0.2 + 3);
    A *= own;
    const joint = (i, fl, z, x) => (K.L[i] = qmul(qmul(qaxis(0, 1, 0, -s * fl), qaxis(0, 0, 1, -s * z)), qaxis(1, 0, 0, x)));
    joint(b, A, sw * 0.7 + 0.36 * f, fe);
    joint(b + 3, B, sw * 0.5 + 0.05 * f, 0);
    joint(b + 6, C, sw * 0.42 + 0.05 * f, fe * 0.4);
    joint(b + 9, D, sw * 0.3 + 0.05 * f, fe * 0.4);
    // the after edge comes later than the fore edge, and what goes through the cloth goes from the one to the other
    const T = [A, A + B, A + B + C, A + B + C + D], v = dt > 0 ? 1 / dt : 0, sp = hyp(this.v[0], this.v[1]);
    for (let i = 0; i < 4; i++) {
      const k = j * 4 + i, om = clamp((T[i] - this.was[k]) * v, -14, 14);
      this.was[k] = T[i];
      const c = clamp(om * 0.075 * (0.7 + 0.2 * i), -0.6, 0.6);
      this.cloth[k] = damp(this.cloth[k], c, 9, dt);
      const y = F * 1.9 + G.time * (1.5 + sp * 0.5) - i * 0.95 + s * 0.4, W = w * (0.05 + 0.035 * i + 0.012 * sp) * (1 - 0.7 * f);
      K.bend(b + i * 3 + 1, this.cloth[k] * 0.5 + W * sin(y) - 0.2 * f);
      K.bend(b + i * 3 + 2, this.cloth[k] * 0.8 + W * 1.7 * sin(y - 1.1) - 0.42 * f);
    }
    K.fk(b, b + 12);
    n[j] = A;
    // brought down, he goes on his knuckles
    const d = this.down_ * (this.lost['wing' + (s > 0 ? 'L' : 'R')] ? 0 : 1) * (this.state === 'attack' && this.clip && this.clip.arms ? 0.0 : 1) * (this.state === 'open' || this.state === 'spit' || this.dead ? 0 : 1);
    this.arms_ = this.arms_ || [0, 0];
    this.arms_[j] = damp(this.arms_[j], d, 9, dt);
    const k = this.arms_[j];
    if (k < 0.01) return;
    const S = this.steps.f[j].p, W = vlerp(K.P[b + 6], [S[0], S[1] + 0.07, S[2]], k);
    K.limb(b, b + 3, b + 6, W, vadd(qrot(qaxis(0, 1, 0, this.yaw), [s * 0.5, 0.9, -0.7]), [0, 0, 0]));
    // what is beyond them is folded up along his arms, as those do it that sleep under roofs
    for (const [i, z] of [[b + 6, 2.05], [b + 9, 0.35]]) K.L[i] = qslerp(K.L[i], qmul(qaxis(0, 1, 0, -s * -0.25), qaxis(0, 0, 1, -s * z)), k);
    K.fk(b + 1, b + 3);
    K.fk(b + 4, b + 6);
    const at = K.P[b + 6].slice();
    K.fk(b + 6, b + 12);
    void at;
  }
  // his chain, and what is on it
  links(p, m, t, g, dt) {
    const K = this.sk, c = this.chain, o = c.o, F = K.attach(11, [0, 0.06, 0]), k = sat(p('chain')), side = this.line ? this.line.side : 1, L = TOP_LEN / 11;
    o.target = null;
    o.pull = 0;
    o.grav = -15;
    if (this.freed || this.lost.tail) return;
    let floor_ = g + 0.09;
    if (this.anchor) {
      const A = this.anchor, d = vsub(A, F), l = vlen(d) || 1, S = min(1, l / (TOP_LEN + 0.25));
      o.target = i => vadd(vlerp(F, A, i / 12), [0, (1 - S) * 0.8 * sin((i / 12) * PI) * 0.4, 0]);
      o.pull = 60;
      floor_ = -99;
    } else if (m && m.whirls && t > m.whirls[0] && t < m.whirls[1] + 0.1) {
      const a = this.whirl, u = lerp(1.2, 0.62, smooth(m.whirls[0], m.whirls[0] + 0.6, t)), d = [sin(a) * cos(u), -sin(u), cos(a) * cos(u)];
      // it bends back against the way it goes
      o.target = i => { const b = a - side * 0.05 * i; return [F[0] + sin(b) * cos(u) * L * i, F[1] + d[1] * L * i, F[2] + cos(b) * cos(u) * L * i]; };
      o.pull = 34;
    } else if (m && m.lashes && t > m.lashes[0] && t < m.lashes[1]) {
      const a = this.yaw + p('twist') + TAU * smooth(m.spins[0], m.spins[1], t) + PI, y = g + 0.36;
      o.target = i => { const b = a - 0.07 * i; return [F[0] + sin(b) * L * i, lerp(F[1], y, min(1, i / 4)), F[2] + cos(b) * L * i]; };
      o.pull = 40;
    } else if (m && m.trails && t > m.trails[0] && t < m.trails[1]) {
      const v = hyp(this.v[0], this.v[1]) || 1, x = -this.v[0] / v, z = -this.v[1] / v, y = g + 0.24, dy = clamp(F[1] - y, 0.2, TOP_LEN * 0.98), r = sqrt(max(0.01, TOP_LEN * TOP_LEN - dy * dy));
      o.target = i => { const u = i / 11; return [F[0] + x * r * u, F[1] - dy * u, F[2] + z * r * u]; };
      o.pull = 26;
    } else if (this.holding && m && m.name === 'carry') {
      const h = G.player.pos;
      o.target = i => vlerp(F, [h[0], h[1] + 0.25, h[2]], min(1, i / 9));
      o.pull = 50;
    } else if (!this.roused && !this.dead && !this.low) {
      // moored: the shot lie where they lie, unless he pulls hard enough
      const M = this.moored, y = max(M[1], F[1] - TOP_LEN - 0.1) + 0.1, h = min(TOP_LEN, F[1] - y), n = 11;
      o.target = i => {
        const u = i * L;
        if (u <= h) return [lerp(F[0], M[0], u / (h || 1)), F[1] - u, lerp(F[2], M[2], u / (h || 1))];
        const a = (u - h) * 2.6 + this.seed, r = 0.12 + 0.13 * (u - h);
        return [M[0] + sin(a) * r, y, M[2] + cos(a) * r];
      };
      o.pull = 14;
      void n;
    } else if (k > 0.05) o.grav = -22;
    c.step(dt, G.time, floor_);
    const e = K.P[47], q = K.R[47], y = qrot(q, [0, -0.19, 0]);
    vset(K.P[48], e[0] + y[0], e[1] + y[1], e[2] + y[2]);
    K.R[48] = q;
    vcopy(K.P[49], K.P[45]);
    K.R[49] = K.R[45];
    if (this.roused && !this.dead) {
      const v = vdist(e, this.wasE || e) / max(dt, 1e-3);
      if (v > 2.5) Snd.run(this, 'topmanChain', e, min(1, v / 14) * 0.7, 0.9 + min(0.3, v * 0.02));
    }
    this.wasE = e.slice();
  }
  // ───── what shines
  glow(dt) {
    super.glow(dt);
    const f = 0.82 + 0.13 * n1(G.time * 7 + this.seed) + 0.1 * n1(G.time * 23 + this.seed * 3), g = max(0, this.p('glow')) * (this.dead && !this.freed ? 1 - smooth(0, 0.8, this.deadT) : 1);
    this.lit = damp(this.lit, g, 5, dt);
    this.act.em = this.lit * f * 1.15 + this.burnV * 20;
    this.act.emc = this.open > 0 ? [2.2, 1.1, 0.5] : [0.62, 0.6, 1.5];
    if (this.gone || this.act.hide) return;
    // a brush of it on the points of him when there is too much to keep in
    const k = sat((this.lit - 1.25) * 0.6) * (1 - (this.disv || 0));
    if (k > 0.02) {
      const K = this.sk;
      this.brush(K.attach(5, [0, 2.26, -0.05]), 0.13, k * 0.9, this.seed);
      if (!this.lost.wingL) this.brush(K.attach(21, [2.54, 1.32, 0]), 0.1, k * 0.7, this.seed + 1);
      if (!this.lost.wingR) this.brush(K.attach(33, [-2.54, 1.32, 0]), 0.1, k * 0.7, this.seed + 2);
    }
    // and when he is done with, it goes home by itself
    const s = this.soul;
    if (s) {
      s.t += dt;
      const e = smooth(0.5, 2, s.t);
      s.p[1] += (0.3 + 3.4 * e * min(3, s.t)) * dt;
      s.p[0] += 0.25 * sin(s.t * 2.1 + this.seed) * dt;
      s.p[2] += 0.25 * cos(s.t * 1.7 + this.seed) * dt;
      const b = smooth(0.1, 0.6, s.t) * (1 - smooth(4, 5.4, s.t));
      FX.glows.push({ p: s.p, s: 0.95 * b, c: vmul([0.5, 0.48, 1.5], b * f) }, { p: s.p, s: 0.2 * b, c: vmul([2, 1.9, 3.2], b * f) });
      if (random() < dt * 24 * FX.q) FX.add({ p: s.p, v: [rnd(-0.1, 0.1), rnd(-0.2, 0.2), rnd(-0.1, 0.1)], t: 3, s: rnd(0.004, 0.01), c: [0.9, 0.85, 2.4], l: rnd(0.6, 1.4), g: 0.6 });
    }
  }
  lights(L) {
    const k = min(2.6, this.lit) * (1 - (this.disv || 0) * 0.7), s = this.soul;
    if (s && s.t < 5) L.push({ p: s.p, c: vmul(TOP_LAMP, 3.4 * (1 - smooth(4, 5, s.t))), r: 9, v: 1 });
    else if (k > 0.05) L.push({ p: this.sk.attach(3, [0, 1.4, 0.35]), c: vmul(TOP_LAMP, 2.3 * k), r: 7 + k, v: 1 });
  }
  voice(what, m, o) {
    if ((what === 'attack' || what === 'wind') && m && /carry|smother|shade|rise|stoop|tether/.test(m.name)) return;
    super.voice(what, m, o);
  }
}
if (typeof Wounds !== 'undefined')
  // what is in there is light, and what is left of somebody
  MATTER.shroud = { ...MATTER.cloth, c: [0.42, 0.37, 0.28], T: 0.005, rag: 0.9, lip: 0.008 };
  Wounds.body('topman', {
    blood: { is: 'light', glow: 1 },
    inside: { is: 'light', like: 'drowned', fat: [0.6, 0.53, 0.4, 0.004], flesh: [0.26, 0.24, 0.5], deep: [0.14, 0.13, 0.46, 0.04], bone: [0.74, 0.66, 0.5, 0.03], glow: [0.55, 0.5, 1.7], own: [0.4, 0.36, 1.1, 0.6], beat: [0.35, 6, 1.4], rough: 0.5 },
    lining: [0.42, 0.37, 0.28],
    where: { layer: { CLOTH: 'shroud' } },
    tough: 1,
    parts: [
      { id: 'wingL', bone: 15, hp: 210 },
      { id: 'wingR', bone: 27, hp: 210 },
      { id: 'tail', bone: 36, hp: 330 },
      { id: 'head', bone: 4, only: 'dead' },
    ],
    cleave: false,
  });
if (typeof Skeleton !== 'undefined') Skeleton.body('topman', { trunk: [1, 2, 3, 4], limbs: [9, 10, 12, 15, 24, 27] });
Bestiary.add('topman', {
  name: 'Shroud Topman',
  cls: Topman,
  packs: ['foe_topman'],
  cost: 4,
  regions: { shoal: 0.6, parish: 1, kelp: 1, vents: 0.8 },
  tags: ['elite'],
  nacre: 120,
});

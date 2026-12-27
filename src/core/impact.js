// ───────────────────────── heavy things land like heavy things ─────────────────────────
// Impact.land(p, m, o): something weighing m comes down at p. m: .3 a dropped helmet, 1 an armoured body, 3 the Hermit's leap, 10 a keeper.
// From that one number follow the sound (dry or in water), the spray or dust, the ripple, the shake, the wind that bows flames and lifts the
// hero's cape, and what the blow shakes loose from above. o: { r: radius of the thing, c: colour of its light, ring: strength, still: no wind,
// snd: a sound of its own, laid over the common one }
// Impact.hold(s): the breath before a great blow. Everything goes quiet for s seconds, or until the next land().
const Impact = {
  gusts: [], // rings of pushed air: {x, z, r, k, sp, end}
  rain: [], // things coming loose overhead: {p, t, r, n}
  hold(s, k = 0.06) {
    if (Snd.hush) Snd.hush(k, s);
  },
  land(p, m = 1, o = {}) {
    const g = World.height(p[0], p[2]),
      wet = g < -0.005,
      y = max(g, 0),
      s = pow(m, 0.42), // how big it looks
      r = o.r || 0.45 * s,
      pl = G.player,
      cam = G.lastCam,
      d = min(pl ? dist2(p, pl.pos) : 99, cam ? dist2(p, cam.pos) : 99),
      near = 1 / (1 + pow(max(0, d - 2 * s) / (5 + 4 * s), 2)),
      q = [p[0], y + 0.02, p[2]];
    this.sound(q, m, wet, o.snd);
    if (Snd.hush) Snd.hush(1, 0);
    if (wet) this.crown(q, r, s, o.c);
    else {
      FX.dust([p[0], y, p[2]], 6 + 9 * s, 0.75 * s);
      this.chips(q, r, s);
    }
    if (m >= 2.5) {
      FX.wave(p[0], p[2], o.ring || 0.27 + 0.18 * s, 2.4 + 1.6 * s); // fainter than those that hurt
      FX.flash([p[0], y + 0.4 * s, p[2]], 1.1 * s, vmul(o.c || vmul(R.ringC || LOOK.ringC, 0.75), 0.5), 0.2 + 0.04 * s, 0);
      if (!o.still) this.gust(p, s);
    }
    if (m >= 6) {
      this.rain.push({ p: p.slice(), t: 0, r: 3.5 * s, n: 1 });
      G.hitstop(0.075);
      G.kick(0.05 * near);
    }
    G.shake(min(1.3, 0.24 * s * s) * near);
    if (near > 0.3 && m > 1.5) Input.buzz(min(220, 30 * s * s));
  },
  sound(p, m, wet, own) {
    if (own) Snd.play(own, { p });
    const small = m < 1,
      n = m >= 6 ? 'landHuge' : m >= 2 ? 'landBig' : 'landBody';
    Snd.play(n, { p, v: small ? 0.35 + 0.65 * m : 1, r: rnd(0.95, 1.05) * (small ? 1.25 - 0.25 * m : 1) });
    if (wet) Snd.play(m >= 2 ? 'waterCrown' : 'plop', { p, v: min(1, 0.4 + 0.2 * m), r: 1.1 / pow(m, 0.12) });
    else if (m >= 6) Snd.play('floorCrack', { p });
  },
  // water thrown up in a ring, leaning outward, some of it hanging before it falls the wrong way
  crown(p, r, s, c) {
    FX.splash(p, 0.9 * s, 12 * s);
    const col = c || [0.16, 0.4, 0.42],
      n = (34 * s * FX.q) | 0;
    FX.column(p, r * 1.1, 2.1 * s, [col[0] * 0.55 + 0.05, col[1] * 0.55 + 0.05, col[2] * 0.55 + 0.05], 0.3 + 0.12 * s);
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU + rnd(-0.12, 0.12),
        k = rnd(0.55, 1.15),
        x = sin(a),
        z = cos(a);
      FX.add({
        p: [p[0] + x * r, 0.03, p[2] + z * r],
        v: [x * 2.1 * s * k, rnd(1.7, 3.9) * s * (1.25 - 0.5 * k), z * 2.1 * s * k],
        t: i % 3 ? 2 : 3,
        s: rnd(0.012, 0.03) * (0.45 + 0.55 * s),
        c: [0.42, 0.74, 0.76],
        l: rnd(0.6, 1.3),
        g: -9.5,
        d: 0.7,
        up: rnd(0.55, 1),
        st: 0.2,
      });
    }
    for (let i = 0; i < 5 + 3 * s; i++) {
      const a = rnd(TAU);
      FX.add({
        p: [p[0] + sin(a) * r, 0.12, p[2] + cos(a) * r],
        v: [sin(a) * rnd(1, 2.4) * s, rnd(0.3, 1.1), cos(a) * rnd(1, 2.4) * s],
        t: 1,
        s: 0.35 * s,
        s1: 1.15 * s,
        c: [0.10, 0.165, 0.165],
        a: 0.34,
        l: rnd(0.7, 1.4),
        d: 2.2,
        fi: 0.12,
      });
    }
  },
  chips(p, r, s) {
    const n = (9 * s * FX.q) | 0;
    for (let i = 0; i < n; i++) {
      const a = rnd(TAU);
      FX.add({
        p: [p[0] + sin(a) * r * 0.7, p[1] + 0.03, p[2] + cos(a) * r * 0.7],
        v: [sin(a) * rnd(0.6, 2.2) * s, rnd(1.2, 3.4) * sqrt(s), cos(a) * rnd(0.6, 2.2) * s],
        t: 7,
        s: rnd(0.012, 0.035) * sqrt(s),
        c: [0.05, 0.062, 0.058],
        a: 0.95,
        l: rnd(0.6, 1.4),
        g: -11,
        d: 0.4,
        fl: p[1],
        w: rnd(-9, 9),
      });
    }
  },
  gust(p, s) {
    this.gusts.push({ x: p[0], z: p[2], r: 0.2, k: min(1, 0.4 * s), sp: 13, end: 7 * s });
    if (this.gusts.length > 4) this.gusts.shift();
  },
  // how far a gust bows a flame standing at p: 1 untouched, 0 out
  flame(p) {
    let k = 1;
    for (const g of this.gusts) {
      const d = hypot(p[0] - g.x, p[2] - g.z),
        q = g.r - d; // seconds since it passed, in metres
      if (q > 0) k *= 1 - g.k * exp(-q * 0.13) * (0.75 + 0.25 * sin(q * 5));
    }
    return max(0, k);
  },
  // ── the light of a blow on the body it struck ──
  // A creature says that it was struck through act.flash (Foe.flashV). Painted over with a colour it would look like clear glass, and hide the wound just when that opens. So here the
  // flash becomes light: it springs up beside the place of contact and runs out over the body in a ring, warm, for a fifth of a second (uFlash in core/shaders.js)
  clock: 0, // it runs on through the stop of a hit, at half speed
  hook() {
    if (this.hooked || typeof Foe === 'undefined') return;
    this.hooked = true;
    const flashV = Foe.prototype.flashV,
      tell = Wounds.tell;
    Foe.prototype.flashV = function () {
      return Impact.glow(this, flashV.call(this));
    };
    // the edge itself knows best where it met the body, which way the skin faces there and what it is made of
    Wounds.tell = function (x, h, e) {
      tell.call(this, x, h, e);
      if (x.foe) Impact.spot(x.foe, h.p, h.n, h.heavy ? 1.25 : 1);
    };
    Bus.on('hit', h => h.foe && h.p && Impact.fresh(h.foe) < 0 && Impact.spot(h.foe, h.p, null, h.heavy ? 1.25 : 1));
  },
  spot(f, p, n, k) {
    const c = f.pos,
      o = n || vnorm([p[0] - c[0], 0.05, p[2] - c[2]]),
      s = f.litAt || (f.litAt = { v: [0, 0, 0, -1, 0, 0, 0, 0], x: 0, y: 0, z: 0, t: 0, k: 1, hit: 0 });
    s.x = p[0] + o[0] * 0.24 - c[0];
    s.y = p[1] + o[1] * 0.24 - c[1];
    s.z = p[2] + o[2] * 0.24 - c[2];
    s.t = this.clock;
    s.k = k;
    s.hit = 1; // more than it will read: this is the hit it is about
    return s;
  },
  // how long ago this one was told of; below 0: not at all, or that is over
  fresh(f) {
    return f.litAt && f.litAt.t === this.clock ? 0 : -1;
  },
  glow(f, v) {
    let s = f.litAt;
    if (v && (!s || f.hitT > s.hit + 0.05)) s = this.spot(f, f.core(), null, 1); // hurt by something that did not say where
    if (!s) return null;
    s.hit = f.hitT;
    const u = (this.clock - s.t) / 0.2;
    if (u >= 1) return null;
    const a = s.v,
      k = 2.6 * s.k * (1 - u) ** 1.4 * (typeof Opt !== 'undefined' && Opt.v && Opt.v.flash !== undefined ? Opt.v.flash : 1);
    a[0] = k;
    a[1] = 0.62 * k;
    a[2] = 0.33 * k;
    a[3] = -1;
    a[4] = f.pos[0] + s.x;
    a[5] = f.pos[1] + s.y;
    a[6] = f.pos[2] + s.z;
    a[7] = 0.36 + 1.7 * (1 - (1 - u) ** 1.6);
    return a;
  },
  step(dt) {
    const pl = G.player;
    this.hook();
    this.clock += G.stop > 0 ? max(dt, G.tock.raw * 0.5) : dt;
    for (const g of this.gusts) {
      const was = g.r;
      g.r += g.sp * dt;
      if (!pl || was > g.end) continue;
      const dx = pl.pos[0] - g.x,
        dz = pl.pos[2] - g.z,
        d = hypot(dx, dz) || 1;
      if (was < d && g.r >= d) this.blown = { t: 0, k: (g.k * 46) / (1 + d * 0.16), x: dx / d, z: dz / d };
    }
    this.gusts = this.gusts.filter(g => g.r < g.end + 34);
    const b = this.blown;
    if (b && pl) {
      b.t += dt;
      const k = b.k * smooth(0, 0.05, b.t) * exp(-b.t * 5);
      for (const c of pl.body.cloths) c.wind = [b.x * k, 0, b.z * k];
      if (b.t > 1.2) {
        this.blown = null;
        for (const c of pl.body.cloths) c.wind = null;
      }
    }
    for (const q of this.rain) {
      q.t += dt;
      if (random() < dt * 46 * FX.q * exp(-q.t * 1.3)) {
        const a = rnd(TAU),
          l = sqrt(random()) * q.r;
        FX.add({
          p: [q.p[0] + sin(a) * l, rnd(6, 12), q.p[2] + cos(a) * l],
          v: [0, -rnd(2, 5), 0],
          t: random() < 0.6 ? 2 : 7,
          s: rnd(0.008, 0.02),
          c: [0.1, 0.15, 0.15],
          a: 0.5,
          l: 1.6,
          g: -9,
          st: 0.05,
        });
      }
    }
    this.rain = this.rain.filter(q => q.t < 3);
  },
};

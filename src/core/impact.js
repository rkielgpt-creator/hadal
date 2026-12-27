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
      FX.dome([p[0], y + 0.3 * s, p[2]], 1.7 * s, vmul(o.c || R.ringC || LOOK.ringC, 0.2), 0.3 + 0.08 * s);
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
  // water thrown up in a ring: a sheet that leans out and tears into fingers, drops off its rim, some of them hanging before they fall the wrong way, and spray
  crown(p, r, s, c) {
    const col = c || [0.16, 0.4, 0.42];
    R.splash(p[0], p[2], 0.9 * s, -0.1 * min(1.4, 1.44 * s));
    FX.crown(p, r, 0.6 * s, 0.36 + 0.18 * s);
    if (s > 1.2) FX.crown(p, r * 0.5, 0.8 * s, 0.5 + 0.2 * s); // and what closes in again behind it goes up higher
    FX.drops(p, r * 1.2, 18 * s, 0.75 + 0.45 * s);
    FX.column(p, r * 1.1, 2.1 * s, [col[0] * 0.55 + 0.05, col[1] * 0.55 + 0.05, col[2] * 0.55 + 0.05], 0.3 + 0.12 * s);
  },
  // grit and splinters of what it came down on
  chips(p, r, s) {
    const n = round(16 * s * FX.q);
    for (let i = 0; i < n; i++) {
      const a = fxr(0, TAU),
        k = fx01(),
        v = fxr(0.5, 2.3) * s,
        vy = fxr(1.1, 3.6) * sqrt(s) * (1.2 - 0.5 * k),
        g = fxr(0.6, 1.25),
        life = fxr(0.7, 1.5);
      FX.put(16, p[0] + sin(a) * r * 0.7, p[1] + 0.03, p[2] + cos(a) * r * 0.7, sin(a) * v, vy, cos(a) * v, life, (0.005 + 0.022 * k * k * k) * sqrt(s), 0.004, -11, 0.4, 0.05 * g, 0.062 * g, 0.058 * g, 1, FX.lands(p[1] + 0.03, vy, -11, 0.4, life, p[1] + 0.01), 0, fxr(0, TAU), 0, 0, 2);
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
  step(dt) {
    const pl = G.player;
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
      if (fx01() < dt * 46 * FX.q * exp(-q.t * 1.3)) {
        const a = fxr(0, TAU),
          l = sqrt(fx01()) * q.r;
        FX.add({
          p: [q.p[0] + sin(a) * l, fxr(6, 12), q.p[2] + cos(a) * l],
          v: [0, -fxr(2, 5), 0],
          t: fx01() < 0.6 ? 13 : 16,
          s: fxr(0.006, 0.016),
          c: [0.1, 0.15, 0.15],
          a: 0.9,
          l: 1.6,
          g: -9,
          st: 0.05,
        });
      }
    }
    this.rain = this.rain.filter(q => q.t < 3);
  },
};

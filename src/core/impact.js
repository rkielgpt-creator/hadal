// ───────────────────────── heavy things land like heavy things ─────────────────────────
// Impact.land(p, m, o): something weighing m comes down at p. m: .3 a dropped helmet, 1 an armoured body, 3 the Hermit's leap, 10 a keeper.
// From that one number follow the sound (dry or in water), the spray or dust, the ripple, the shake, the wind that bows flames and lifts the
// hero's cape, and what the blow shakes loose from above. o: { r: radius of the thing, c: colour of its light, ring: strength, still: no wind,
// snd: a sound of its own, laid over the common one, v: how loud }
// Impact.hold(s): the breath before a great blow. Everything goes quiet for s seconds, or until the next land().
const Impact = {
  gusts: [], // rings of pushed air: {x, z, r, k, sp, end}
  rain: [], // things coming loose overhead: {p, t, r, n}
  hold(s, k = 0.06) {
    if (Snd.hush) Snd.hush(k, s);
  },
  land(p, m = 1, o = {}) {
    const g = World.height(p[0], p[2], p[1]),
      wet = g < -0.005,
      y = max(g, 0),
      s = pow(m, 0.42), // how big it looks
      r = o.r || 0.45 * s,
      pl = G.player,
      cam = G.lastCam,
      d = min(pl ? dist2(p, pl.pos) : 99, cam ? dist2(p, cam.pos) : 99),
      near = 1 / (1 + pow(max(0, d - 2 * s) / (5 + 4 * s), 2)),
      q = [p[0], y + 0.02, p[2]];
    if (m >= 2.2 && typeof Collapse !== 'undefined') Collapse.bear(p, m * 0.13);
    this.sound(q, m, wet, o.snd, o.v);
    if (Snd.hush) Snd.hush(1, 0);
    if (wet) this.crown(q, r, s, o.c);
    else {
      FX.dust([p[0], y, p[2]], 6 + 9 * s, 0.75 * s);
      this.chips(q, r, s); // splinters with a body of their own: Debris.grit, put here by wounds.js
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
  sound(p, m, wet, own, v) {
    if (own) Snd.play(own, { p, v });
    const small = m < 1,
      n = m >= 6 ? 'landHuge' : m >= 2 ? 'landBig' : 'landBody';
    Snd.play(n, { p, v: small ? 0.35 + 0.65 * m : 1, r: rnd(0.95, 1.05) * (small ? 1.25 - 0.25 * m : 1) });
    if (wet) Snd.play(m >= 2 ? 'waterCrown' : 'plop', { p, v: min(1, 0.4 + 0.2 * m), r: 1.1 / pow(m, 0.12) });
    else {
      Snd.lands(p, m);
      if (m >= 6 && Snd.hardAt(p)) Snd.play('floorCrack', { p });
    }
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
  gust(p, s) {
    this.gusts.push({ x: p[0], z: p[2], r: 0.2, k: min(1, 0.4 * s), sp: 13, end: 7 * s });
    if (this.gusts.length > 4) this.gusts.shift();
  },
  // how far a gust bows a flame standing at p: 1 untouched, 0 out
  flame(p) {
    let k = 1;
    for (const g of this.gusts) {
      const d = hyp(p[0] - g.x, p[2] - g.z),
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
      tell = Wounds.tell,
      shed = Blow.prototype.shed;
    Foe.prototype.flashV = function () {
      return Impact.glow(this, flashV.call(this));
    };
    // the edge itself knows best where it met the body, which way the skin faces there and what it is made of
    Wounds.tell = function (x, h, e) {
      tell.call(this, x, h, e);
      if (x.foe) Impact.spot(x.foe, h.p, h.n, h.heavy ? 1.25 : 1);
      Impact.met(x, h, e);
    };
    Blow.prototype.shed = function (k, at) {
      shed.call(this, k, at);
      if (this.m > 1) Impact.answer(this.matter, this.p, this.v, this.n, 0, this.o.power || 1, this.hide.def);
    };
    Bus.on('hit', h => h.foe && h.p && Impact.fresh(h.foe) < 0 && Impact.spot(h.foe, h.p, null, h.heavy ? 1.25 : 1));
  },
  // ── what each stuff answers an edge with, besides its liquid (core/spill.js) and its chips (core/debris.js) ──
  // Light belongs to metal, and a little to stone and shell. thread: loose ends [how many at the first touch, how many at every step the edge takes further, half their length, how
  // thick 0..1]; dust: a cloud of it [likewise]; grit: grains of it [likewise]; ember: [likewise]; hard: it may spark; c: the colour of what flies, if that is not the colour it is cut in
  ANSWER: {
    skin: {},
    flesh: {},
    tar: {},
    cloth: { thread: [9, 0.9, 0.026, 0.1], dust: [1, 0.04], c: [0.46, 0.43, 0.37] },
    leather: { thread: [2, 0.2, 0.011, 0.5], dust: [0, 0], c: [0.3, 0.2, 0.13] },
    rope: { thread: [9, 1, 0.034, 0.6], dust: [2, 0.12], c: [0.46, 0.37, 0.25] },
    wood: { thread: [4, 0.4, 0.017, 0.5], dust: [2, 0.14], grit: [5, 0.4], c: [0.5, 0.36, 0.21] },
    wax: { grit: [7, 0.6], c: [0.8, 0.66, 0.44] },
    shell: { dust: [2, 0.12], grit: [9, 0.8], hard: 1, c: [0.76, 0.72, 0.65] },
    bone: { dust: [2, 0.1], grit: [8, 0.7], c: [0.74, 0.66, 0.52] },
    chalk: { dust: [4, 0.25], grit: [9, 0.8] },
    stone: { dust: [3, 0.18], grit: [10, 0.9], hard: 1, c: [0.42, 0.42, 0.4] },
    glass: { grit: [9, 0.8], hard: 1, c: [0.5, 0.8, 0.74] },
    iron: { hard: 1 },
    bronze: { hard: 1 },
    slag: { dust: [2, 0.12], grit: [5, 0.5], ember: [10, 0.9], hard: 1, c: [0.12, 0.1, 0.09] },
    silt: { dust: [4, 0.3], grit: [8, 0.8], c: [0.34, 0.31, 0.24] },
  },
  last: null, // the blow that was told of last: {p, v (its way), n, hard, t}
  met(x, h, e) {
    const l = this.last || (this.last = { p: [0, 0, 0], v: [0, 0, 0], n: [0, 0, 0], hard: 0, t: -9 }),
      k = vlen(h.v) || 1;
    vcopy(l.p, h.p);
    vcopy(l.n, h.n);
    for (let c = 0; c < 3; c++) l.v[c] = h.v[c] / k;
    l.hard = (this.ANSWER[h.matter] || {}).hard || 0;
    l.t = this.clock;
    const u = min(1, 9 / k);
    this.answer(h.matter, h.p, [h.v[0] * u, h.v[1] * u, h.v[2] * u], h.n, 1, (e.power || 1) * (h.heavy ? 1.2 : 1), x.def);
  },
  // the blow being struck at this very place, if there is one
  at(p) {
    const l = this.last;
    return l && this.clock - l.t < 0.1 && abs(l.p[0] - p[0]) + abs(l.p[1] - p[1]) + abs(l.p[2] - p[2]) < 0.002 ? l : null;
  },
  // first: the first touch, else one step more. v: how fast the edge goes there (no more than 11 m/s), n: the way the skin faces
  answer(matter, p, v, n, first, pw, def) {
    if (Wounds.level === 'none' && !first) return;
    const A = this.ANSWER[matter] || this.ANSWER.skin,
      q = FX.q * (0.55 + 0.45 * pw),
      many = a => {
        const x = a[first ? 0 : 1] * q;
        return x | 0 || (fx01() < x ? 1 : 0);
      },
      c = A.c || MATTER[matter].c,
      lum = 0.42,
      go = k => [v[0] * k + n[0] * 0.9 + fxr(-0.7, 0.7), v[1] * k + n[1] * 0.9 + fxr(-0.4, 0.9), v[2] * k + n[2] * 0.9 + fxr(-0.7, 0.7)];
    if (A.thread)
      for (let i = many(A.thread); i > 0; i--)
        FX.add({ p, v: go(fxr(0.05, 0.42)), t: 17, s: A.thread[2] * (0.5 + 1.1 * fx01() ** 2), s1: A.thread[3] * fxr(0.5, 1.2), c: vmul(c, lum * fxr(0.6, 1.5)), a: 0.95, l: fxr(1.2, 2.8), g: -0.55, d: 3, sw: 1.5, w: fxr(-2.2, 2.2), hold: 1 });
    if (A.grit)
      for (let i = many(A.grit); i > 0; i--)
        FX.add({ p, v: go(fxr(0.08, 0.5)), t: 16, s: fxr(0.0022, 0.0058), c: vmul(c, lum * fxr(0.6, 1.2)), a: 1, l: fxr(0.5, 1.3), g: -7, d: 1.6, st: 0.12, fl: max(0, World.height(p[0], p[2])) + 0.004, hold: 1 });
    if (A.ember) FX.embers(p, many(A.ember), 1.5, [3, 0.9, 0.16]);
    if (A.dust) this.powder(c, p, go, many([A.dust[0] / q, A.dust[1]]), pw);
    // a body full of light sheds it in drops that hang and rise
    if (def && def.blood && SPILLS[def.blood.is || def.blood] === SPILLS.light) {
      const b = spillOf(def.blood),
        g = b.c2 || b.col;
      for (let i = first ? 7 * q : fx01() < 0.5 * q ? 1 : 0; i > 0; i--)
        FX.add({ p, v: go(fxr(0.05, 0.4)), t: 3, s: fxr(0.003, 0.0085), c: [g[0] * 1.1, g[1] * 1.1, g[2] * 1.1], l: fxr(0.8, 2), g: -2.4, d: 2.6, up: fxr(0.15, 0.4), sw: 1.4, hold: 1 });
    }
  },
  // What a thing is made of as fine powder: a few thin wisps in its own colour, drawn out the way the blow went and gone at once. Any thicker it hangs there like a ball of wool (Haze)
  powder(c, p, go, n, pw) {
    if (n < 1) return;
    const key = c.join(),
      K = (this.powders = this.powders || {}),
      s = K[key] || (K[key] = { ...SPILLS.dust, col: c.map(x => x * 1.05) });
    for (let i = 0; i < n; i++) {
      const v = go(fxr(0.12, 0.6));
      Haze.add(Spill.id(s), p, v[0], v[1], v[2], 0.04, fxr(0.14, 0.3) * (0.7 + 0.3 * pw), fxr(0.35, 0.9), fxr(0.07, 0.17) / (0.45 + 1.2 * c[1]), fxr(0.9, 1.5), 0);
    }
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
      k = 1.15 * s.k * (1 - u) ** 1.2 * (typeof Opt !== 'undefined' && Opt.v && Opt.v.flash !== undefined ? Opt.v.flash : 1);
    a[0] = k;
    a[1] = 0.62 * k;
    a[2] = 0.33 * k;
    a[3] = -1;
    a[4] = f.pos[0] + s.x;
    a[5] = f.pos[1] + s.y;
    a[6] = f.pos[2] + s.z;
    a[7] = 0.34 + 0.3 * u; // (it stays by the wound: run over all of him it looked, on a phone, as if the whole body flashed)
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
        d = hyp(dx, dz) || 1;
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

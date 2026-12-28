// ───────────────────────── wild lantern jellyfish ─────────────────────────
// What burns in his lantern is a jellyfish, and there are wild ones. While there is light about they lie shut on the ground like buds. Once it has been dark for a
// moment they open, rise and swim, and gather round whoever stands still. A grown one has a heart of gold: caught, it is one more drink of light. The young ones
// have none yet. Any of them takes fright when somebody runs or strikes close by. Then a wheel of light runs round its bell, all the others go off with it, and foes
// come to see what it was.
// Their bodies are in src/core/medusa.js. This is where they are and what they do.
const WILD = {
  in: { quiet: 0.6, vista: 0.6, end: 0.6, treasure: 0.5, way: 0.35, fight: 0.35 }, // how many of the rooms of each kind have some
  grown: [0.28, 0.35], // how wide the bell of one is, from the middle to the edge, in metres
  young: [0.1, 0.18],
  few: [2, 4], // young ones that go with a grown one
  lamps: 5.5, // metres they keep from every light that stands there
  foes: 3.5, // and from where a foe stands
  wait: [0.9, 3], // seconds of darkness before one dares to come out
  high: [0.95, 1.8], // metres over the ground
  round: 1.75, // metres from him, when they gather round him
  still: 1.2, // seconds he has to have stood
  shy: 3.4, // metres a second. Whoever goes faster than that frightens them
  cold: 9, // seconds before they come out again
  heard: 12, // metres at which a foe sees the wheel of light
  reach: 1.75, // metres at which he can take one
  pearl: 15, // nacre, when neither his flask nor he himself has room for more light
};
const Wild = {
  all: [], // the bands of them: { n, list }
  still: 0, // how long he has stood
  taken: new Set(), // those he has caught since he last rested
  // ───── where they are: worked out from the room's own seed, so that they are there again next time
  of: n => n.tpl === 'kelp.nursery' || (gmix(n.seed, 5209) % 1000) / 1000 < (n.way ? WILD.in[n.kind] || 0 : 0),
  place(n, out) {
    if (!this.of(n)) return;
    const f = k => gmix(gmix(n.seed, 5210), k) / 4294967296,
      many = n.tpl === 'kelp.nursery',
      at = this.dark(n, f);
    if (!at) return;
    const L = World.live.get(n.id).r.solids,
      band = { n, set: [], list: [], out: false, fled: -9 },
      grown = many ? 2 : 1,
      young = many ? 7 : WILD.few[0] + floor(f(90) * (WILD.few[1] - WILD.few[0] + 1));
    for (let i = 0; i < grown + young; i++) {
      const ripe = i < grown,
        a = f(100 + i) * TAU,
        d = i ? 0.7 + 2.1 * f(130 + i) : 0,
        q = Life.clearSpot([at[0] + sin(a) * d, at[1] || 0, at[2] + cos(a) * d], L, 0.3),
        g = max(0, World.height(q[0], q[2], q[1])),
        r = lerp(...(ripe ? WILD.grown : WILD.young), f(160 + i));
      if (hypot(q[0] - at[0], q[2] - at[2]) > 4.5) continue;
      band.set.push({ key: n.id + '.' + i, band, ripe, r, home: [q[0], g + r * 0.14, q[2]], seed: f(190 + i), wait: lerp(...WILD.wait, f(220 + i)) });
    }
    if (!band.set.length) return;
    this.fill(band);
    this.all.push(band);
    out.push(() => {
      listDrop(this.all, band);
      for (const j of band.list) this.drop(j);
    });
  },
  // all of them that he has not caught
  fill(band) {
    for (const o of band.set)
      if (!this.taken.has(o.key) && !band.list.some(j => j.key === o.key)) {
        const j = this.one(o);
        if (j.ripe) j.offer = G.offer({ p: j.p, over: 1, near: p => this.near(j, p), text: 'Catch the jellyfish', run: () => this.take(j) });
        band.list.push(j);
      }
  },
  again() {
    this.taken.clear();
    for (const b of this.all) this.fill(b);
  },
  // the darkest corner of a room that is open enough
  dark(n, f) {
    const { solids, flames } = World.live.get(n.id).r,
      away = [];
    for (const l of n.lights || []) away.push([l.p[0], l.p[2], min(l.r || 5, 7) * 0.75]);
    for (const l of flames || []) away.push([l.p[0], l.p[2], l.bowl ? 3.6 : 2.6]);
    for (const b of n.beacons || []) away.push([b.p[0], b.p[2], WILD.lamps + 1.5]);
    for (const q of n.foes || []) away.push([q.p[0], q.p[2], WILD.foes]);
    let best = null,
      most = 0;
    for (let i = 0; i < 26; i++) {
      const a = f(i) * TAU,
        d = (0.12 + 0.66 * f(i + 30)) * n.r,
        [x, y, z] = n.world(sin(a) * d, cos(a) * d);
      if (y < -0.12 || World.walk(x, z) > -1.1 || solids.some(s => hypot(s[0] - x, s[1] - z) < s[2] + 0.45)) continue;
      let k = 1.3;
      for (const [lx, lz, r] of away) k = min(k, hypot(lx - x, lz - z) / r);
      k += 0.12 * f(i + 60);
      if (k > most) {
        most = k;
        best = [x, y, z];
      }
    }
    return most > 0.8 ? best : null;
  },
  one(o) {
    return {
      ...o,
      p: o.home.slice(),
      v: [0, 0, 0],
      up: [0, 1, 0],
      near: [0, -1, 0],
      far: [0, -1, 0],
      ph: o.seed * 7,
      open: 0,
      glow: 0.3,
      ripe: o.ripe ? 1 : 0,
      fright: 0,
      since: 9,
      lit: [0, 0, 0],
      a: 1,
      spin: o.seed * TAU,
      len: lerp(3.4, 4.6, (o.seed * 13) % 1),
      shut: 0,
      state: 'shut',
      t: 0,
      cold: 0,
      to: null,
      think: 0,
    };
  },
  drop(j) {
    j.gone = true;
    if (j.offer) j.offer.remove();
    if (G.player.catching === j) G.player.catching = null;
  },
  // ───── each frame
  step(dt) {
    const p = G.player,
      L = (Medusa.list.length = 0) || Medusa.list;
    if (!p || !p.body) return;
    this.still = p.sp < 0.4 && p.state === 'move' && !p.dead ? this.still + dt : 0;
    for (const b of this.all) {
      if (dist2([b.n.x, 0, b.n.z], p.pos) > b.n.r + 26) continue;
      b.out = b.list.some(j => j.state !== 'shut');
      for (const j of b.list) {
        if (j.gone || !this.live(j, dt, p)) continue;
        if (dist2(j.p, p.pos) < 30) L.push(j);
      }
      b.list = b.list.filter(j => !j.gone);
    }
  },
  // it lives a little while longer. false: it is not to be seen
  live(j, dt, p) {
    const d = dist2(j.p, p.pos),
      s = j.state;
    j.t += dt;
    j.since += dt;
    j.fright = max(0, 1 - max(0, j.since - 0.55) / 0.9) * (j.since < 1.5 ? 1 : 0);
    j.cold = max(0, j.cold - dt);
    this.lit(j, dt);
    if (s === 'shut') {
      j.ph += dt * 0.14;
      j.open = damp(j.open, 0, 6, dt);
      j.glow = damp(j.glow, 0.26 + 0.1 * sin(j.ph * TAU), 2, dt);
      j.shut = 0;
      if (Dark.k > 0.6 && Dark.on && Dark.since > j.wait && !(j.cold > 0) && d < 22 && !this.bothered(j)) this.set(j, 'rise');
      return d < 17;
    }
    if (s === 'in') return this.goesIn(j, dt, p);
    // the light comes back, or there is a fight: down they go
    if (s !== 'dive' && s !== 'flee' && (!Dark.on || Dark.k < 0.4 || this.bothered(j)) && j !== p.catching) this.set(j, 'dive');
    if (s === 'rise' || s === 'swim') {
      if (this.scared(j, p, d)) this.fright(j, p.pos);
      j.open = damp(j.open, 1, 2.1, dt);
      j.glow = damp(j.glow, 1, 1.4, dt);
      if (s === 'rise' && j.t > 1.6) this.set(j, 'swim');
      this.swim(j, dt, this.goal(j, dt, p));
    } else if (s === 'flee') {
      j.glow = 1;
      this.swim(j, dt, j.to, 2.6);
      if (j.t > 1.25) this.set(j, 'dive');
    } else if (s === 'dive') this.dive(j, dt);
    return true;
  },
  set(j, s) {
    if (s === 'rise') {
      if (!j.band.out) Snd.play('jellyRise', { p: j.p, v: 0.8 });
      Snd.warm('jellyFright', 'jellyIn');
      G.did.wildMet = 1;
      j.band.out = true;
    }
    j.state = s;
    j.t = 0;
    j.think = 0;
    j.to = null;
  },
  // one that he could catch lies shut at his feet, and his light is what keeps it shut
  beside() {
    const p = G.player,
      s = this.all.some(b => b.list.some(j => j.ripe && j.state === 'shut' && !(j.cold > 0) && dist2(j.p, p.pos) < 4.2));
    if (s) G.did.wildMet = 1;
    return s;
  },
  // somebody fights near it
  bothered: j => G.foes.some(f => f.roused && !f.dead && !f.dormant && !f.gone && dist2(f.pos, j.p) < 9),
  scared(j, p, d) {
    if (d < 2.7 && p.sp > WILD.shy && p.state === 'move') return true;
    if (d < 3 && p.state !== 'move' && (p.state === 'roll' || p.state === 'back' || (p.clip && p.clip.atk) || p.cast.on)) return true;
    return G.foes.some(f => !f.dormant && !f.dead && !f.gone && f.v && hypot(f.v[0], f.v[1]) > 2 && dist2(f.pos, j.p) < 1.3 + f.r);
  },
  // from: what it takes fright at, [x, y, z]
  fright(j, from, told = false) {
    if (!/^(rise|swim)$/.test(j.state)) return;
    this.set(j, 'flee');
    j.since = 0;
    j.cold = WILD.cold * (0.8 + 0.4 * j.seed);
    const a = yawOf(from, j.p),
      q = [j.p[0] + sin(a) * 3, j.p[1] + 1.3, j.p[2] + cos(a) * 3];
    j.to = q;
    j.v = vadd(j.v, [sin(a) * 1.5, 0.9, cos(a) * 1.5]);
    // the first of them raises the alarm for all
    if (told || G.time - j.band.fled < 2) return;
    j.band.fled = G.time;
    Snd.play('jellyFright', { p: j.p, r: 1.2 - 0.9 * j.r });
    if (from === G.player.pos) Answer.tell('wildFright', 'You’ve frightened the jellyfish', 'They flash when you run or strike near them, and foes come to look. Wait in the dark, and they come back.');
    Bus.emit('fright', { p: j.p.slice(), j });
    Dark.noise([j.p[0], World.height(j.p[0], j.p[2], j.p[1]), j.p[2]], WILD.heard);
    // and one after the other they all go off
    for (const o of j.band.list) if (o !== j) G.after(0.12 + 0.11 * vdist(o.p, j.p), () => o.gone || this.fright(o, from, true));
  },
  // where it would like to be
  goal(j, dt, p) {
    if ((j.think -= dt) > 0 && j.to) return j.to;
    j.think = fxr(0.5, 1.1);
    const c = p.pos,
      d = dist2(j.home, c),
      ground = (x, z) => max(0, World.height(x, z, j.p[1] - 0.2));
    if (this.still > WILD.still && d < 9 && abs(c[1] + 1 - j.p[1]) < 3.5 && World.walk(c[0], c[2], c[1]) < -0.6) {
      // round him, each at its own place, and none where he hides it from whoever looks on, or it him
      const eye = yawOf(c, R.cam.pos),
        off = wrapA(yawOf(c, j.p) + (j.seed > 0.5 ? 0.45 : -0.45) - eye),
        a = eye + clamp(abs(off), 0.8, PI - 0.55) * (off < 0 ? -1 : 1);
      const r = WILD.round + 0.7 * ((j.seed * 7) % 1) + (j.ripe ? -0.3 : 0.25),
        q = [c[0] + sin(a) * r, 0, c[2] + cos(a) * r];
      if (World.walk(q[0], q[2], c[1]) < -0.2) {
        q[1] = ground(q[0], q[2]) + lerp(1, 1.75, (j.seed * 17) % 1);
        return (j.to = q);
      }
    }
    for (let i = 0; i < 5; i++) {
      const a = fxr(0, TAU),
        r = fxr(0.3, 2.3),
        q = [j.home[0] + sin(a) * r, j.home[1], j.home[2] + cos(a) * r];
      if (World.walk(q[0], q[2], j.home[1]) > -0.5 || !Dark.roomy(q, 0.25)) continue;
      q[1] = ground(q[0], q[2]) + fxr(...WILD.high);
      return (j.to = q);
    }
    return (j.to = [j.home[0], j.home[1] + 1.3, j.home[2]]);
  },
  // It goes where its bell points, one push to a beat, and sinks a little in between. hurry: how much faster it beats
  swim(j, dt, to, hurry = 1) {
    const { p, v, up } = j,
      was = j.ph,
      lazy = lerp(1.3, 0.72, sat(j.r / 0.32)), // small ones beat faster
      k = sat((0.4 + vdist(to, p)) / 1.6);
    j.ph += dt * lazy * lerp(0.62, 1.05, k) * hurry;
    const u = j.ph % 1,
      w = vnorm([(to[0] - p[0]) * 0.75 - v[0] * 0.5, clamp((to[1] - p[1]) * 1.5 + 0.62, -0.35, 1.5), (to[2] - p[2]) * 0.75 - v[2] * 0.5]),
      q = 1 - exp(-1.5 * hurry * dt);
    j.up = vnorm([up[0] + (w[0] - up[0]) * q, up[1] + (w[1] - up[1]) * q, up[2] + (w[2] - up[2]) * q]);
    const push = u > 0.02 && u < 0.22 ? 3.1 * lazy * hurry * lerp(0.75, 1.15, k) : 0,
      slow = exp(-1.25 * dt);
    for (let i = 0; i < 3; i++) v[i] = (v[i] + j.up[i] * push * dt - (i === 1 ? 0.2 * dt : 0)) * slow;
    // what stands there turns it aside
    if (floor(was * 8) !== floor(j.ph * 8)) {
      const [x, z] = World.collide(p[0], p[2], j.r + 0.12, G.zMin, G.zMax, p[1] - 0.4, World.dk.size ? 2 : true, 0.8);
      v[0] += (x - p[0]) * 2;
      v[2] += (z - p[2]) * 2;
    }
    for (let i = 0; i < 3; i++) p[i] += v[i] * dt;
    p[1] = max(p[1], max(0, World.height(p[0], p[2], p[1] - 0.3)) + j.r * 0.3);
    j.spin += dt * 0.12;
    this.trail(j, dt);
    if (u > 0.04 && was % 1 <= 0.04) Stir.water([p[0] - up[0] * j.r, p[1] - up[1] * j.r, p[2] - up[2] * j.r], [-up[0] * 0.5, -up[1] * 0.5, -up[2] * 0.5], j.r * 0.8, 0.35 * j.open, { life: 0.9 });
  },
  // which way the water draws what hangs from it: after where it has been, and down
  trail(j, dt) {
    const w = [-j.v[0] * 2.2 - j.up[0] * 0.25, -j.v[1] * 1.7 - 0.62, -j.v[2] * 2.2 - j.up[2] * 0.25],
      a = 1 - exp(-3.4 * dt),
      b = 1 - exp(-1.2 * dt);
    for (let i = 0; i < 3; i++) {
      j.near[i] += (w[i] - j.near[i]) * a;
      j.far[i] += (w[i] - j.far[i]) * b;
    }
  },
  // straight home, drawn together, and into the silt
  dive(j, dt) {
    const { p, v, home } = j,
      d = [home[0] - p[0], home[1] - p[1], home[2] - p[2]],
      l = vlen(d);
    j.ph += dt * 1.9;
    j.open = damp(j.open, l < 0.6 ? 0 : 0.42, l < 0.6 ? 9 : 4, dt);
    j.glow = damp(j.glow, 0.34, 3.2, dt);
    if (l < 0.09 || j.t > 6) {
      for (let i = 0; i < 3; i++) p[i] = home[i];
      v[0] = v[1] = v[2] = 0;
      j.up = [0, 1, 0];
      j.near = [0, -1, 0];
      j.far = [0, -1, 0];
      this.set(j, 'shut');
      FX.dust([home[0], home[1] - j.r * 0.1, home[2]], 5, 0.35);
      Stir.mark(home[0], home[2], j.r * 2.4, 0.8, { life: 1.6 });
      return;
    }
    const go = min(2.6, 0.5 + 2.4 * j.t, l * 5),
      k = 1 - exp(-5 * dt),
      q = 1 - exp(-3 * dt);
    for (let i = 0; i < 3; i++) {
      v[i] += ((d[i] / l) * go - v[i]) * k;
      p[i] += v[i] * dt;
      // it swims down bell first, and turns over at the end
      j.up[i] += ((l > 0.7 ? d[i] / l : i === 1 ? 1 : 0) - j.up[i]) * q;
    }
    if (vlen(j.up) < 0.05) j.up = [1, 0, 0];
    j.up = vnorm(j.up);
    this.trail(j, dt);
  },
  // what light falls on it
  lit(j, dt) {
    let r = 0.02,
      g = 0.05,
      b = 0.06;
    for (const l of R.lights) {
      if (l.wild) continue;
      const d = vdist(l.p, j.p);
      if (d >= l.r) continue;
      const k = 0.5 * (1 - d / l.r) ** 2;
      r += l.c[0] * k;
      g += l.c[1] * k;
      b += l.c[2] * k;
    }
    const q = 1 - exp(-8 * dt);
    j.lit[0] += (r - j.lit[0]) * q;
    j.lit[1] += (g - j.lit[1]) * q;
    j.lit[2] += (b - j.lit[2]) * q;
  },
  // ───── caught
  near(j, p) {
    return !j.gone && (j.state === 'swim' || j.state === 'rise') && j.open > 0.6 && dist2(j.p, p.pos) < WILD.reach && abs(j.p[1] - p.pos[1]) < 2.3;
  },
  take(j) {
    const p = G.player;
    p.catching = j;
    p.start('catch', 9);
  },
  // the player's side of it, called while he holds the lantern up. c: the move, in: from when to when it goes in
  holds(p, c, t) {
    const j = p.catching;
    if (!j || j.gone) return;
    if (j.state !== 'in') p.yaw = dampA(p.yaw, yawOf(p.pos, j.p), 6, G.tock.dt);
    if (t >= c.in[0] && j.state !== 'in') {
      this.set(j, 'in');
      j.from = j.p.slice();
      j.was = j.r;
      Snd.play('jellyIn', { p: j.p, top: c.in[1] - t });
    }
  },
  goesIn(j, dt, p) {
    const c = p.clip,
      f = p.body.flame;
    if (p.catching !== j || p.state !== 'catch' || !c) {
      // he was struck, or thought better of it
      p.catching = null;
      j.r = j.was;
      j.state = 'swim';
      this.fright(j, p.pos);
      return true;
    }
    const u = sat((p.ct - c.in[0]) / (c.in[1] - c.in[0])),
      e = u * u * (3 - 2 * u),
      a = [j.from[0], j.from[1], j.from[2]],
      lift = 0.3 * sin(PI * e);
    j.ph += dt * lerp(1.2, 3, u);
    for (let i = 0; i < 3; i++) {
      const x = lerp(a[i], f[i], e) + (i === 1 ? lift : 0);
      j.v[i] = (x - j.p[i]) / max(dt, 1e-3);
      j.p[i] = x;
    }
    const to = vsub(f, a);
    j.up = vnorm(vlerp(j.up, vlen(to) > 0.05 ? vnorm(vadd(to, [0, 0.4 * (1 - 2 * e) * vlen(to), 0])) : [0, 1, 0], 1 - exp(-7 * dt)));
    this.trail(j, dt);
    j.r = j.was * lerp(1, 0.16, smooth(0.35, 1, u));
    j.open = lerp(1, 0.55, u);
    j.glow = lerp(1, 2.6, u * u);
    if (u < 1) return true;
    this.caught(j, p);
    return false;
  },
  caught(j, p) {
    this.drop(j);
    this.taken.add(j.key);
    Dark.show(p, 'light');
    p.flareK = max(p.flareK, 2.4);
    const f = p.body.flame;
    FX.flash(f, 1.1, [2.6, 1.4, 0.5], 0.4);
    FX.embers(f, 18, 1.3);
    G.did.wild = 1;
    if (p.flask < p.maxFlask) {
      p.flask++;
      UI.note({ title: 'One more drink of light' });
    } else if (p.hp < p.maxHp - 5) {
      p.healT = 40 * p.mods.heal;
      UI.healPulse();
    } else Growth.earn(WILD.pearl);
    Bus.emit('caught', { j });
  },
  // ───── the light they give. L: the renderer's lights, of which it takes eight
  lights(L) {
    if (!Medusa.list.length) return;
    const p = G.player.pos,
      near = Medusa.list.filter(j => j.open > 0.1 || j.fright > 0).sort((a, b) => vdist(a.p, p) / (0.3 + a.r * 4 + a.fright) - vdist(b.p, p) / (0.3 + b.r * 4 + b.fright));
    for (const j of near.slice(0, min(3, 7 - L.length))) {
      const k = (0.4 + 0.6 * j.open) * j.glow * (0.8 + 0.3 * sin(j.ph * TAU)),
        c = j.ripe ? [0.95 * k, 0.75 * k, 0.55 * k] : vmul(R.stirC, k * j.r * 4);
      L.push({ p: [j.p[0], j.p[1], j.p[2]], c: vadd(c, vmul(R.stirC, 4 * j.fright)), r: j.ripe ? 4.2 : 2.8 + 2.5 * j.fright, v: 0.55, sea: 1, wild: 1 });
    }
  },
};
Bus.on('frame', e => Wild.step(e.dt));
// something breaks, or comes down
Bus.on('burst', e => {
  for (const b of Wild.all) for (const j of b.list) if (dist2(j.p, e.p) < 4.5) return void Wild.fright(j, e.p);
});
Bus.on('rest', () => G.after(0.34, () => Wild.again()));
Bus.on('respawn', () => Wild.again());

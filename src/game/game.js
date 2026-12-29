// ───────────────────────── director: time, input, the shared rules of a fight ─────────────────────────
// The rest of G lies beside this file: foes.js (creatures on the stage), offers.js (beacons, and all that can be used), camera.js,
// light.js (lamps, air, great shadows) and travel.js (regions, dying, saving). What one place does on its own is a script: src/rooms/shoal.js.
const G = {
  time: 0,
  mode: 'load', // load, title, play, away (between two regions), end
  foes: [],
  combat: false,
  token: null, // whose turn it is to strike
  did: {},
  cut: false, // a scene is playing: the hero cannot be steered or hurt
  zMin: -1e9,
  zMax: 1e9,
  easy: 1,
  deaths: 0,
  kills: 0,
  t0: 0,
  later: [],
  stop: 0,
  slowT: 0,
  slowK: 1,
  trauma: 0,
  fovK: 0,
  hurtK: 0,
  fxl: [],
  bossF: null, // the great foe being fought
  script: {}, // hooks of the region being played
  tock: { dt: 0, raw: 0 },
  after(s, f) {
    this.later.push({ t: this.time + s, f });
  },
  // the same as something to wait for, by the game's own clock (G.pause goes by the wall's)
  wait(s) {
    return new Promise(r => this.after(s, r));
  },
  hitstop(s) {
    this.stop = max(this.stop, s);
  },
  slowmo(k, s) {
    this.slowK = k;
    this.slowT = s;
  },
  calm: matchMedia('(prefers-reduced-motion: reduce)').matches ? 0.2 : 1,
  shake(k) {
    this.trauma = min(1.25 * this.calm, this.trauma + k * this.calm);
  },
  kick(k) {
    this.fovK = max(this.fovK, k * this.calm);
  },
  hurtFx() {
    this.hurtK = 1;
  },
  light(p, c, r = 7, l = 0.25) {
    this.fxl.push({ p: p.slice(), c, r, l, t: l });
  },
  // closest approach of a swept blade against capsules
  sweep(a0, b0, a1, b1, caps, r) {
    let best = null;
    // Preserve sample and capsule order so simultaneous contacts, including
    // bells, choose the same hit. Only a winning contact needs a point array.
    const last = a0 === a1 && b0 === b1 ? 0 : 3;
    for (let k = 0; k <= last; k++) {
      const u = k / 3,
        ax = lerp(a0[0], a1[0], u), ay = lerp(a0[1], a1[1], u), az = lerp(a0[2], a1[2], u),
        dx = lerp(b0[0], b1[0], u) - ax,
        dy = lerp(b0[1], b1[1], u) - ay,
        dz = lerp(b0[2], b1[2], u) - az,
        a = dx * dx + dy * dy + dz * dz;
      for (const cap of caps) {
        const p = cap[0], q = cap[1],
          ix = q[0] - p[0], iy = q[1] - p[1], iz = q[2] - p[2],
          rx = ax - p[0], ry = ay - p[1], rz = az - p[2],
          e = ix * ix + iy * iy + iz * iz,
          f = ix * rx + iy * ry + iz * rz,
          c = dx * rx + dy * ry + dz * rz,
          b = dx * ix + dy * iy + dz * iz,
          den = a * e - b * b;
        let s = den > 1e-9 ? sat((b * f - c * e) / den) : 0,
          t = (b * s + f) / (e || 1e-9);
        if (t < 0) {
          t = 0;
          s = sat(-c / (a || 1e-9));
        } else if (t > 1) {
          t = 1;
          s = sat((b - c) / (a || 1e-9));
        }
        const x = p[0] + ix * t, y = p[1] + iy * t, z = p[2] + iz * t,
          vx = ax + dx * s - x, vy = ay + dy * s - y, vz = az + dz * s - z,
          reach = cap[2] + r;
        if (abs(vx) >= reach || abs(vy) >= reach || abs(vz) >= reach) continue;
        const d = hypot(vx, vy, vz);
        if (d < reach) {
          const score = d - cap[2] + (cap[3] === 'bell' ? 0.6 : 0);
          if (!best || score < best.s) {
            const w = min(1, cap[2] / max(d, 1e-3));
            best = { s: score, p: [x + vx * w, y + vy * w, z + vz * w], part: cap[3], cap };
          }
        }
      }
    }
    return best;
  },
  areaHit(p, r, dmg, poise, set) {
    Break.area(p, r * 0.8, { by: this.player, hard: BREAK.heavy[0], wide: BREAK.heavy[1] });
    for (const f of this.foes)
      if (!f.dead && !f.dormant && !set.has(f) && dist2(f.pos, p) < r + f.r && abs(f.pos[1] - p[1]) < 2.4) {
        set.add(f);
        f.hurt(dmg, poise, { p: f.core(), dir: vnorm(vsub(f.pos, p)), heavy: true });
      }
  },
  flarePulse(p, r) {
    for (const f of this.foes) if (f.pop) f.pop(p, r + 0.6);
  },
  dodged() {
    this.did.roll = (this.did.roll || 0) + 1;
    Snd.play('whiff', { p: this.player.pos });
  },
  stanceBroken(f) {
    this.shake(0.4);
    this.slowmo(0.45, 0.35);
    UI.hintOnce('ripo', 5);
  },
  // ───── lock-on
  lockOn(f) {
    this.player.lock = f;
    if (f) {
      this.did.lock = 1;
      Snd.play('lock', { v: 0.5 });
    }
  },
  unlock() {
    this.player.lock = null;
  },
  pickTarget(dir = 0) {
    const p = this.player,
      c = this.cam;
    let best = null,
      bs = 1e9;
    for (const f of this.foes) {
      if (f.dead || f.dormant || f.still || f === (dir ? p.lock : null) || p.cast.swings(f)) continue;
      const d = off3(f.pos, p.pos);
      if (d > 26) continue;
      const a = wrapA(yawOf(p.pos, f.pos) - c.yaw);
      if (dir && a * dir <= 0) continue;
      if (!dir && abs(a) > 1.5) continue;
      const s = d + abs(a) * 6;
      if (s < bs) {
        bs = s;
        best = f;
      }
    }
    return best;
  },
  toggleLock() {
    const p = this.player;
    if (p.lock) {
      this.unlock();
      return;
    }
    const f = this.pickTarget();
    if (f) this.lockOn(f);
    else {
      this.cam.recenter = 0.9;
    }
  },
  // ───── set-up: once, with the hero's pack loaded
  init(assets) {
    this.assets = assets;
    this.cam = EYE();
    this.player = new Player(assets);
    this.player.onKindle = () => this.kindle(this.kb);
    R.transp = [
      c => FX.draw(c),
      c => Medusa.draw(c),
      c => Stir.draw(c),
      c => {
        // what creatures draw for themselves, blended over the finished picture: veils, light, water
        const com = p => {
          p.use();
          R.common(p, c.pos);
          return p.set('uVP', c.VP).set('uZ', R.main.d).set('uNF', c.near, c.far).set('uRes', R.comp.w, R.comp.h);
        };
        for (const f of this.foes)
          if (f.drawExtra && !f.dormant && !f.gone && !f.far) {
            gl.enable(gl.BLEND);
            gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
            gl.disable(gl.CULL_FACE);
            try {
              f.drawExtra(com, c);
            } catch (e) {
              f.drawExtra = null;
              App.fault('what ' + (f.spot ? f.spot.id : f.name) + ' draws', e);
            }
          }
      },
    ];
  },
  // ───── frame
  update(raw) {
    raw = min(raw, 0.05);
    if (this.mode === 'load' || this.mode === 'away') return;
    let k = 1;
    if (this.stop > 0) {
      this.stop -= raw;
      k = 0.035;
    } else if (this.slowT > 0) {
      this.slowT -= raw;
      k = lerp(1, this.slowK, sat(this.slowT * 5));
    }
    const dt = raw * k;
    this.time += dt;
    this.dt = dt;
    this.raw = raw;
    R.t = this.time;
    FX.glows = [];
    if (this.later.length) {
      const now = this.later.filter(l => l.t <= this.time);
      this.later = this.later.filter(l => l.t > this.time);
      for (const l of now) l.f();
    }
    const I = Input.read(raw, this.heading()),
      p = this.player;
    World.ref = p.pos[1]; // which floor is meant by whoever does not say (world/levels.js)
    // Each part stands on its own: what breaks in one is noted (App.fault) and left out, and the rest of the game goes on
    const part = (name, f) => {
      if (App.resting(name)) return;
      try {
        f();
      } catch (e) {
        App.fault(name, e);
      }
    };
    part('steer', () => this.steer(I, p));
    Perf.mark('hero');
    part('hero', () => p.update(dt, I));
    if (this.token && this.token.dead) this.token = null;
    Perf.end(), Perf.mark('foes');
    part('foes', () => this.stepFoes(dt));
    World.ref = p.pos[1];
    Perf.end(), Perf.mark('hero');
    part('body', () => p.body.finish());
    Perf.end(), Perf.mark('fx');
    part('fx', () => FX.step(dt));
    Perf.end();
    part('flow', () => this.flow(dt, raw, I));
    part('lights', () => this.lights(dt));
    part('camera', () => this.camera(raw, dt, I));
    part('atmos', () => this.atmos(dt));
    Perf.mark('page');
    if (!Perf.off.page) part('page', () => UI.update(raw));
    Perf.end();
    this.tock.dt = dt;
    this.tock.raw = raw;
    Bus.emit('frame', this.tock);
  },
  // what the player wants, and whom the hero faces
  steer(I, p) {
    if (this.cut || this.mode !== 'play') {
      Scenes.hands(I);
      I.mag = 0;
      I.run = false;
      I.heavyHeld = I.atkHeld = I.castHeld = I.flareHeld = false;
      if (this.auto) {
        I.mag = this.auto.m;
        I.yaw = this.auto.y;
      }
    } else
      for (const a of Input.take()) {
        if (p.dead) {
          this.hurry();
          continue;
        }
        if (a === 'lock') this.toggleLock();
        else if (a === 'use') this.use();
        else {
          p.press(a);
          if (a === 'atk') this.did.atk = (this.did.atk || 0) + 1;
          if (a === 'heavy') this.did.heavy = 1;
          if (a === 'roll') this.did.rolled = 1;
          if (a === 'flare') this.did.flare = 1;
        }
      }
    this.combat = this.foes.some(f => this.awake(f) && !f.cold && off3(f.pos, p.pos) < 13);
    if (p.lock && (p.lock.dead || dist2(p.lock.pos, p.pos) > 30)) {
      this.unlock();
      if (Input.auto && this.combat) {
        const f = this.pickTarget();
        if (f) this.lockOn(f);
      }
    }
    if (Input.auto && !p.lock && this.combat && !this.cut && !p.dead) {
      // (in the dark he keeps his eyes to himself, until one knows of him)
      const f = this.foes.find(f => this.awake(f) && !f.still && (f.roused || !Dark.on) && f.state !== 'emerge' && off3(f.pos, p.pos) < 7.5 && !p.cast.swings(f));
      if (f && !this.noAuto) this.lockOn(f);
    }
    // somebody is upon him, and he is looking at one far off whom he did not choose
    const far = Input.auto && p.lock && p.lock !== this.bossF && !this.cut && !this.noAuto && (this._sw || 0) + 2.5 < this.time && dist2(p.lock.pos, p.pos) > 4,
      by = far && this.foes.find(f => f !== p.lock && this.awake(f) && f.state !== 'emerge' && f.state !== 'calm' && !f.still && off3(f.pos, p.pos) < 2.4 && !p.cast.swings(f));
    this.jostle = by ? (this.jostle || 0) + this.raw : 0;
    if (this.jostle > 0.45) this.lockOn(by);
  },
  awake: f => !!f && !f.dead && !f.dormant && f.state !== 'sleep',
  // everything that waits for the player to be somewhere
  flow(dt, raw, I) {
    this.stepBeacons(dt);
    this.stepCurtains(dt);
    if (this.mode === 'play') {
      UI.tutor(dt);
      this.stepOffers();
    }
    if (this.script.tick) this.script.tick(dt, raw, I);
  },
};

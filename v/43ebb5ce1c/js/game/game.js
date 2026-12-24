// ───────────────────────── director: time, camera, encounters, tutorial, cinematics ─────────────────────────
const G = {
  time: 0,
  mode: 'load',
  foes: [],
  combat: false,
  token: null,
  did: {},
  cut: false,
  zMin: -5,
  zMax: 70,
  easy: 1,
  deaths: 0,
  t0: 0,
  later: [],
  stop: 0,
  slowT: 0,
  slowK: 1,
  trauma: 0,
  fovK: 0,
  hurtK: 0,
  fxl: [],
  lev: null,
  bossOn: false,
  ckpt: 0,
  bossSeen: false,
  god: false,
  after(s, f) {
    this.later.push({ t: this.time + s, f });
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
    const seg = (p1, q1, p2, q2) => {
      const d1 = vsub(q1, p1),
        d2 = vsub(q2, p2),
        rr = vsub(p1, p2),
        a = vdot(d1, d1),
        e = vdot(d2, d2),
        f = vdot(d2, rr),
        c = vdot(d1, rr),
        b = vdot(d1, d2),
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
      const x = vmad(p1, d1, s),
        y = vmad(p2, d2, t);
      return [vdist(x, y), x, y];
    };
    for (let k = 0; k <= 3; k++) {
      const u = k / 3,
        a = vlerp(a0, a1, u),
        b = vlerp(b0, b1, u);
      for (const c of caps) {
        const [d, x, y] = seg(a, b, c[0], c[1]);
        if (d < c[2] + r) {
          const s = d - c[2] + (c[3] === 'bell' ? 0.6 : 0);
          if (!best || s < best.s) best = { s, p: vlerp(y, x, min(1, c[2] / max(d, 1e-3))), part: c[3] };
        }
      }
    }
    return best;
  },
  areaHit(p, r, dmg, poise, set) {
    for (const f of this.foes)
      if (!f.dead && !f.dormant && !set.has(f) && dist2(f.pos, p) < r + f.r) {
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
  onKill(f) {
    this.kills = (this.kills || 0) + 1;
    if (this.player.lock === f) this.unlock();
    this.slowmo(0.35, 0.5);
    this.shake(0.4);
    if (f.kindName === 'hermit') {
      UI.boss(null);
      UI.banner('The bell is silent', 3.2);
      Snd.music('explore');
      this.hermitDown = true;
      this.bossF = null;
      Snd.play('felled', {});
    }
    if (f.kindName === 'abbess') this.bossEnd(f);
    if (f === this.c1) this.did.c1 = 1;
  },
  onMiniBoss(f) {
    UI.boss(f);
    this.bossF = f;
    Snd.music('hermit');
    if (Input.auto) this.lockOn(f);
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
      if (f.dead || f.dormant || f === (dir ? p.lock : null)) continue;
      const d = dist2(f.pos, p.pos);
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
      this.cam.recenter = 0.4;
    }
  },
  // ───── set-up
  init(assets) {
    this.assets = assets;
    World.meshes = assets;
    this.cam = { yaw: 0, pitch: 0.12, dist: 4.2, f: [0, 1.5, 0], pos: [0, 2, -5], d: 4.2, idle: 0, fov: 0.92, side: 0.34 };
    FX.flames = World.flames.slice();
    this.beacons = [
      { p: [0.62, 0.26, 3.5], on: 0, k: 0 },
      { p: [-3.9, World.height(-3.9, 66) + 0.02, 66], on: 0, k: 0 },
    ];
    let bi = 0;
    for (const s of R.statics)
      if (s.name === 'beacon') {
        const b = this.beacons.reduce((m, q) => (abs(q.p[2] - s.c[2]) < abs(m.p[2] - s.c[2]) ? q : m));
        b.s = s;
        s.em = 0;
        bi++;
      }
    this.gate = { k: 0, m: m4trs([0, 0, 72], Q()), r0: 5.3, r1: 0, h: 6.8, c: [0.24, 0.62, 0.68], t: 0, keep: true, a: 1 };
    FX.surf.push(this.gate);
    for (const b of this.beacons)
      b.beam = [0, 1].map(() => {
        const s = { k: 2, m: m4(), r0: 0.26, r1: 2.6, h: 17, c: [0.85, 0.5, 0.2], t: 0, keep: true, a: 0 };
        FX.surf.push(s);
        return s;
      });
    this.player = new Player(assets);
    this.player.onKindle = () => this.kindle(this.kb);
    R.cloths = this.player.body.cloths;
    this.spawn();
    R.transp = [
      c => FX.draw(c),
      c => {
        if (this.boss && !this.boss.gone) {
          gl.enable(gl.BLEND);
          gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
          gl.disable(gl.CULL_FACE);
          this.boss.drawVeil(p => {
            p.use();
            R.common(p, c.pos);
            return p.set('uVP', c.VP).set('uZ', R.main.d).set('uNF', c.near, c.far).set('uRes', R.comp.w, R.comp.h);
          });
        }
      },
    ];
  },
  spawn() {
    const A = this.assets;
    for (const f of this.foes) {
      for (const t of [f.trail, f.ctrail]) if (t) FX.trails.splice(FX.trails.indexOf(t), 1);
      if (f.cf) FX.flames = FX.flames.filter(x => !f.cf.includes(x));
    }
    this.c1 = new Chorister(A, 1, { x: 1.7, z: 18.5, sleep: 1, trig: 8.0, only: 'reap', slow: 1.5, hp: 88, maxHp: 88 });
    this.c2 = new Chorister(A, 2, { x: -1.3, z: 34.5, sleep: 1, trig: 8.5, only: 'reap', slow: 1.2 });
    this.c3 = new Chorister(A, 3, { x: 2.0, z: 41, sleep: 1, trig: 5.5 });
    this.hermit = new Hermit(A, 4, { x: 0, z: 55.5 });
    this.boss = new Abbess(A, { x: 0, z: 96 });
    this.foes = [this.c1, this.c2, this.c3, this.hermit, this.boss];
  },
  // ───── frame
  update(raw) {
    raw = min(raw, 0.05);
    if (this.mode === 'load') return;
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
    R.t = this.time;
    FX.glows = [];
    if (this.later.length) {
      const now = this.later.filter(l => l.t <= this.time);
      this.later = this.later.filter(l => l.t > this.time);
      for (const l of now) l.f();
    }
    const I = Input.read(raw, this.cam.yaw),
      p = this.player;
    if (this.cut || this.mode !== 'play') {
      I.mag = 0;
      I.run = false;
      I.heavyHeld = false;
      if (this.auto) {
        I.mag = this.auto.m;
        I.yaw = this.auto.y;
      }
    } else
      for (const a of Input.take()) {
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
    this.combat = this.foes.some(f => !f.dead && !f.dormant && f.state !== 'sleep' && dist2(f.pos, p.pos) < 13);
    if (p.lock && (p.lock.dead || dist2(p.lock.pos, p.pos) > 30)) {
      this.unlock();
      if (Input.auto && this.combat) {
        const f = this.pickTarget();
        if (f) this.lockOn(f);
      }
    }
    if (Input.auto && !p.lock && this.combat && !this.cut && !p.dead) {
      const f = this.foes.find(f => !f.dead && !f.dormant && f.state !== 'sleep' && f.state !== 'emerge' && dist2(f.pos, p.pos) < 7.5);
      if (f && !this.noAuto) this.lockOn(f);
    }
    p.update(dt, I);
    this.token = this.token && this.token.dead ? null : this.token;
    const act = [];
    for (const f of this.foes) {
      if (f.gone) continue;
      const far = dist2(f.pos, p.pos) > 46 && !f.dormant;
      if (!far || f.kindName === 'abbess') f.update(dt);
      if (f.kindName === 'abbess') act.push(...f.acts);
      else {
        f.act.hide = f.act.hide || far;
        act.push(f.act);
        if (far) f.act.hide = true;
        else if (!f.dormant) f.act.hide = false;
      }
      if (!f.dead && !f.dormant && p.lock === f && this.mode === 'play' && !this.cut) {
        const q = f.lockP();
        FX.glows.push({ p: q, s: 0.055, c: [2.4, 2.2, 1.8] }, { p: q, s: 0.2, c: [0.35, 0.3, 0.2], t: 6, r: this.time * 0.6 });
      }
      if (f.open > 0 && !f.dead) {
        const q = f.core();
        FX.glows.push({ p: q, s: 0.5 + 0.06 * sin(this.time * 9), c: [0.85, 0.42, 0.12], t: 6, r: this.time * 0.4 });
      }
    }
    p.body.finish();
    if (!this.boss.dormant && !this.boss.gone) this.boss.veil.upload();
    R.actors = p.body.actors.concat(act);
    FX.step(dt);
    this.flow(dt, raw, I);
    this.lights(dt);
    this.camera(raw, dt, I);
    this.atmos(dt);
    UI.update(raw);
  },
  lights(dt) {
    const p = this.player,
      b = p.body,
      L = [];
    const fl = b.lampOn * b.flick,
      k = 1 + (p.flareK || 0) * 0.9;
    L.push({
      p: vadd(b.flame, [0, 0.02, 0]),
      c: [3.0 * fl * k * 0.82, 1.42 * fl * k * 0.82, 0.48 * fl * k * 0.82],
      r: 8.5 + (p.flareK || 0) * 1.2,
      v: 1,
    });
    FX.glows.push({ p: b.flame, s: 0.34 * (1 + (p.flareK || 0) * 0.5), c: vmul([0.62, 0.28, 0.08], fl) });
    const eye = b.rig.attach(5, [0, 1.75, 0.16]);
    if (p.lampK > 0.1) FX.glows.push({ p: eye, s: 0.09, c: vmul([0.5, 0.22, 0.05], p.lampK) });
    for (const f of this.fxl) {
      f.t -= dt;
      const q = sat(f.t / f.l);
      L.push({ p: f.p, c: vmul(f.c, q * q), r: f.r, v: 0.8 });
    }
    this.fxl = this.fxl.filter(f => f.t > 0);
    if (!this.boss.dormant && !this.boss.gone) {
      const B0 = this.boss,
        q = B0.rig.attach(3, [0, 3.9, 0.7]),
        al = (1 + B0.alarm + B0.burnV * 2) * (1 - (B0.disv || 0));
      L.push({ p: vadd(q, vmul(dirY(B0.yaw), 1.1)), c: vmul(vlerp(B0.col, [0.8, 0.85, 0.9], 0.28), 4.6 * al), r: 14, v: 0.45 });
      if (B0.lureP) L.push({ p: B0.lureP, c: vmul(B0.col, 3.0 * al), r: 8, v: 1 });
      FX.glows.push({ p: B0.lureP, s: 0.75, c: vmul(B0.col, 0.55 * al) });
    }
    for (const q of this.beacons)
      if (q.k > 0.01) {
        const y = q.p[1] + 1.66;
        if (dist2(q.p, p.pos) < 34) L.push({ p: [q.p[0], y, q.p[2]], c: [4.4 * q.k, 2.2 * q.k, 0.8 * q.k], r: 11, v: 1 });
      }
    for (const f of this.foes)
      if (f.kindName === 'chorister' && !f.dormant && !f.gone && dist2(f.pos, p.pos) < 12) {
        const e = (f.act.em || 1) * (1 - (f.disv || 0)),
          c = f.act.emc || [1, 1, 1];
        L.push({ p: f.rig.attach(3, [0, 1.46, 0.26]), c: [0.1 * e * c[0], 0.36 * e * c[1], 0.35 * e * c[2]], r: 3.2, v: 0.5 });
      }
    if (!this._near || (this._nt -= dt) < 0) {
      this._nt = 0.4;
      this._near = World.flames
        .filter(f => f.bowl)
        .map(f => [dist2(f.p, p.pos), f])
        .filter(a => a[0] < 15)
        .sort((a, b) => a[0] - b[0])
        .slice(0, 2);
    }
    for (const [, f] of this._near)
      if (L.length < 8)
        L.push({ p: [f.p[0], f.p[1] + 0.25, f.p[2]], c: vmul([0.35, 1.5, 1.65], 0.62 + 0.1 * n1(this.time * 7 + f.p[2])), r: 5.5, v: 0.8 });
    R.lights = L.slice(0, 8);
  },
  atmos(dt) {
    const b = this.boss,
      k = b ? b.p2 * (1 - (b.disv || 0)) : 0;
    const dis = b && b.dead ? smooth(3, 7, b.deadT) : 0,
      m = smooth(73, 80, this.player.pos[2]) * (1 - dis);
    R.LC = vlerp(vlerp([1.9, 3.5, 3.6], [2.9, 1.35, 1.45], k), [3.6, 4.6, 4.2], dis);
    R.fogA = vlerp([0.0032, 0.012, 0.0165], [0.01, 0.0044, 0.007], k);
    R.fogB = vlerp(vlerp([0.03, 0.108, 0.122], [0.072, 0.021, 0.028], k), [0.045, 0.125, 0.125], dis);
    R.ringC = vlerp([0.25, 0.95, 1], [1.25, 0.16, 0.14], k);
    R.ambU = vlerp([0.115, 0.27, 0.285], [0.2, 0.115, 0.135], k);
    R.god = lerp(1, 1.5, dis);
    if (m > 0) {
      R.LC = vmul(R.LC, lerp(1, 0.74, m));
      R.fogB = vmul(R.fogB, lerp(1, 0.38, m));
      R.fogD = lerp(0.0195, 0.0165, m);
      R.fogA = vmul(R.fogA, lerp(1, 0.62, m));
      R.ambU = vmul(R.ambU, lerp(1, 0.6, m));
      R.god *= lerp(1, 1.25, m);
    }
    if (abs(k + m - dis - (this._ek || 0)) > 0.14) {
      this._ek = k + m - dis;
      R.updateEnv();
    }
    if (this.lev) {
      const l = this.lev;
      l.t += dt;
      l.x -= cos(l.h) * l.s * dt;
      l.z -= sin(l.h) * l.s * dt;
      R.lev = [l.x, l.z, l.h, l.k * smooth(0, 3, l.t)];
      if (l.t > l.d) {
        this.lev = null;
        R.lev = [0, 0, 0, 0];
      }
    }
    for (const q of this.beacons) {
      q.k = damp(q.k, q.on, 1.8, dt);
      q.s && (q.s.em = q.k * 1.7 * (1 + 0.05 * n1(this.time * 6)));
      const a = this.time * 0.5 + q.p[2],
        c = [q.p[0], q.p[1] + 1.66, q.p[2]];
      q.beam.forEach((s, i) => {
        s.a = q.k * 0.2;
        const h = a + i * PI;
        s.m = m4trs(c, qmul(qaxis(0, 1, 0, h), qaxis(1, 0, 0, PI / 2 - 0.03)));
      });
      if (q.k > 0.02)
        FX.glows.push(
          { p: c, s: 1.5 * q.k, c: [0.75 * q.k, 0.38 * q.k, 0.12 * q.k] },
          { p: c, s: 2.6 * q.k, c: [0.22 * q.k, 0.11 * q.k, 0.035 * q.k], t: 6, r: a },
        );
    }
    R.hurt = this.hurtK = damp(this.hurtK, this.player.hp < 25 && !this.player.dead ? 0.35 : 0, 3, dt);
    this.gate.a = damp(this.gate.a, this.parting ? 0.15 : 1, 3, dt);
  },
  leviathan(x, z, h, k = 1, s = 7, d = 22) {
    this.lev = { x, z, h, k, s, d, t: 0 };
    Snd.play('leviathan', {});
  },
  // ───── camera
  camera(raw, dt, I) {
    const c = this.cam,
      p = this.player,
      asp = Stage.w / Stage.h,
      port = asp < 1;
    const base = port ? lerp(1.16, 0.96, sat((asp - 0.45) / 0.5)) : 0.9;
    let fov = base;
    const lk = p.lock && !p.lock.dead ? p.lock : null,
      big = lk && lk.kindName !== 'chorister';
    const m = p.rig.P[1];
    const tgt = [lerp(p.pos[0], m[0], 0.5), p.pos[1] + (port ? 1.42 : 1.5), lerp(p.pos[2], m[2], 0.5)];
    c.idle += raw;
    if (abs(I.cx) + abs(I.cy) > 0.001) {
      c.idle = 0;
      this.did.look = (this.did.look || 0) + abs(I.cx);
    }
    const wee = !port && Stage.h < 520;
    let dist = port ? 4.3 : wee ? 3.25 : 3.8,
      side = port ? 0.1 : 0.42,
      pitch; // small screens stand closer
    if (lk) {
      const y = yawOf(p.pos, lk.pos),
        d = dist2(p.pos, lk.pos);
      c.yaw = dampA(c.yaw, y + (port ? 0.05 : 0.27) * (1 - 0.6 * smooth(3, 8, d)), 5.2, raw);
      const tall = lk.kindName === 'abbess' ? 1 : lk.kindName === 'hermit' ? 0.5 : 0;
      dist += tall * (port ? 3.0 : wee ? 2.5 : 2.0) + clamp(d - 3, 0, 8) * 0.1;
      if (!port) fov += tall * 0.08;
      pitch = lerp(0.27, port ? 0.17 : 0.02, tall) + (d < 2.8 ? 0.07 : 0);
      side = port ? 0.05 : lerp(0.66, 0.5, tall);
      const f = port ? tall * 0.1 + 0.06 : tall * 0.2 + 0.1;
      tgt[0] = lerp(tgt[0], lk.pos[0], f);
      tgt[2] = lerp(tgt[2], lk.pos[2], f);
      tgt[1] += tall * (port ? 0.95 : 0.98);
      c.pitch = damp(c.pitch, pitch, 3.5, raw);
      if (!Input.touch) {
        c.yaw += I.cx * 0.3;
        if (abs(I.cx) > 0.2) {
          const n = this.pickTarget(I.cx > 0 ? 1 : -1);
          if (n && (this._sw || 0) < this.time) {
            this._sw = this.time + 0.5;
            this.lockOn(n);
          }
        }
      } else if (abs(I.cxr || 0) > 0.85 && (this._sw || 0) < this.time) {
        const n = this.pickTarget(I.cxr < 0 ? 1 : -1);
        this._sw = this.time + 0.5;
        if (n) this.lockOn(n);
      }
    } else {
      c.yaw += I.cx;
      c.pitch = clamp(c.pitch + I.cy, -0.42, 0.95);
      if (c.idle > 1.0 && p.sp > 1 && !this.cut) {
        const a = wrapA(p.yaw - c.yaw);
        if (abs(a) < 2.4) c.yaw += clamp(a, -1, 1) * (Input.touch ? 1.15 : 0.55) * sin(min(abs(a), PI / 2)) * raw * min(1, p.sp / 3);
        c.pitch = damp(c.pitch, 0.13, 0.6, raw);
      }
      if (c.recenter > 0) {
        c.recenter -= raw;
        c.yaw = dampA(c.yaw, p.yaw, 12, raw);
      }
      if (p.sp > 5) fov += 0.06;
    }
    const kf = 1 - exp(-(p.state === 'roll' ? 6 : 10) * raw);
    c.f = vlerp(c.f, tgt, kf);
    c.dist = damp(c.dist, dist, 3, raw);
    c.side = damp(c.side, side, 3, raw);
    const cp = cos(c.pitch),
      dir = [sin(c.yaw) * cp, -sin(c.pitch), cos(c.yaw) * cp],
      rt = [-cos(c.yaw), 0, sin(c.yaw)];
    const F = vmad(c.f, rt, c.side);
    let dd = c.dist;
    for (const s of World.solids) {
      const ox = F[0] - s[0],
        oz = F[2] - s[1],
        dx = -dir[0],
        dz = -dir[2],
        r = s[2] + 0.22,
        A = dx * dx + dz * dz,
        Bq = ox * dx + oz * dz,
        C = ox * ox + oz * oz - r * r;
      if (C < 0) continue;
      const D = Bq * Bq - A * C;
      if (D <= 0) continue;
      const t = (-Bq - sqrt(D)) / A;
      if (t > 0.3 && t < dd) {
        dd = t;
      }
    }
    c.d = dd < c.d ? damp(c.d, dd, 18, raw) : damp(c.d, dd, 2.5, raw);
    let pos = vmad(F, dir, -c.d);
    const gy = max(World.height(pos[0], pos[2]), 0) + 0.28;
    if (pos[1] < gy) pos[1] = gy;
    let look = vmad(F, dir, 4),
      up = [0, 1, 0],
      dof = 0,
      dofd = 5;
    if (port) look[1] -= 0.46; // keep the hero above the thumbs
    // riposte: swing round to the side for the kill
    if (this.rc) {
      const r = this.rc;
      r.t += dt;
      const w = smooth(0, 0.28, r.t) * (1 - smooth(r.d - 0.5, r.d, r.t)),
        y = p.yaw,
        a = y + r.s * (1.25 - 0.35 * smooth(0, r.d, r.t)),
        h = r.big,
        md = vlerp(p.pos, r.f.pos, h ? 0.55 : 0.42),
        D = (h ? 5.4 : 2.9) * (port ? 1.45 : 1),
        q = [md[0] - sin(a) * D, p.pos[1] + (h ? 1.5 : 1.25), md[2] - cos(a) * D];
      pos = vlerp(pos, q, w);
      look = vlerp(look, [md[0], p.pos[1] + (h ? 1.75 : 1.28), md[2]], w);
      fov = lerp(fov, h ? 0.82 : 0.74, w);
      dof = w * 0.5;
      dofd = D;
      if (r.t >= r.d) this.rc = null;
    }
    if (this.cine) {
      const q = this.cine;
      q.t += raw;
      const s = q.f(q.t, q);
      const w = q.out ? 1 - smooth(q.d - q.out, q.d, q.t) : 1;
      pos = vlerp(pos, s.p, w);
      look = vlerp(look, s.l, w);
      fov = lerp(fov, (s.f || 0.7) * (port ? s.pk || 1.45 : 1), w);
      dof = (s.dof || 0) * w;
      dofd = s.dd || vdist(s.p, s.l);
      if (q.t >= q.d) {
        const e = q.end;
        this.cine = null;
        if (e) e();
      }
    }
    this.trauma = max(0, this.trauma - raw * 1.75);
    const tr = this.trauma * this.trauma,
      st = this.time * 0 + performance.now() * 0.001;
    this.fovK = damp(this.fovK, 0, 9, raw);
    if (tr > 0) {
      const a = 0.11 * tr;
      pos = vadd(pos, [n1(st * 23) * a, n1(st * 27 + 9) * a, n1(st * 21 + 40) * a]);
      look = vadd(look, [n1(st * 25 + 70) * a * 1.6, n1(st * 22 + 31) * a * 1.6, 0]);
      up = vnorm([n1(st * 19 + 5) * 0.05 * tr, 1, 0]);
    }
    R.setCamera(pos, look, up, fov - this.fovK, asp);
    R.dof = [dofd, dofd * 0.35, dof, 1];
    R.rad = [0.5, 0.5, this.fovK * 3.2];
    R.ab = 0.01 + this.fovK * 0.12 + this.hurtK * 0.02;
    Snd.listen(pos, c.yaw);
    this.lastCam = { pos, look };
  },
  cineRiposte(f) {
    this.rc = { t: 0, d: 1.75, f, s: random() < 0.5 ? 1 : -1, big: f.kindName !== 'chorister' };
  },
  // ───── story beats
  title() {
    this.mode = 'title';
    Snd.music('title');
    const p = this.player;
    p.reset([0, 0, 0.9], 0, 'kneel');
    p.pos[2] = 0.9;
    this.cam.yaw = 0;
    UI.title(true);
    this.cine = {
      t: 0,
      d: 1e9,
      f: t => {
        const a = sin(t * 0.06) * 0.34 - 0.12,
          D = 5.0 + 0.5 * sin(t * 0.09),
          asp = Stage.w / Stage.h;
        return asp < 1
          ? { p: [sin(a) * -5.6, 0.95 + 0.1 * sin(t * 0.11), 0.9 - cos(a) * 5.6], l: [sin(a) * 0.4, 2.28, 4.5], f: 0.86, pk: 1.32 }
          : { p: [sin(a) * -D + 0.5, 0.78 + 0.12 * sin(t * 0.11), 0.9 - cos(a) * D], l: [1.35, 2.25, 4.2], f: 0.84, dof: 0.35, dd: 5.5 };
      },
    };
    this.leviathan(48, 40, 0.25, 1.05, 5.5, 30);
  },
  begin() {
    if (this.mode !== 'title') return;
    UI.title(false);
    this.mode = 'play';
    this.cut = true;
    this.t0 = this.time;
    const p = this.player;
    Snd.music('explore');
    const s0 = this.lastCam;
    UI.bars(true);
    this.cam.yaw = 0;
    this.cam.pitch = 0.12;
    this.cam.f = [0, 1.5, 0.9];
    this.cine = {
      t: 0,
      d: 7.4,
      out: 1.9,
      f: t => {
        const u = smooth(0, 3.0, t),
          v = smooth(2.8, 7, t),
          a = lerp(-2.6, -1.9, u) - v * 0.9;
        const P1 = [sin(a) * lerp(2.3, 1.9, u), lerp(1.0, 1.25, u), 0.9 + cos(a) * -lerp(2.3, 1.9, u) * -1];
        const q = p.rig.P[5];
        const w = smooth(0, 1.2, t);
        return {
          p: vlerp(s0.pos, vlerp(P1, [-1.4, 2.0, -3.4], v), w),
          l: vlerp(s0.look, vlerp([q[0], q[1] - 0.02, q[2]], [0, 2.4, 9], v), w),
          f: lerp(0.62, 0.84, v),
          dof: 1 - v,
          dd: 2.1,
        };
      },
      end: () => {
        this.cut = false;
        UI.bars(false);
        UI.hud(true);
        UI.place('The Hanging Sea', 'Shoal of the First Fathom');
        this.stage = 0;
      },
    };
    this.after(0.3, () => UI.say('The sea did not drain.', 2.4));
    this.after(3.0, () => UI.say('It rose.', 2.2));
    this.after(3.3, () => {
      p.start('rise', 8);
    });
    this.after(1.2, () => this.leviathan(40, 34, 0.1, 1.1, 8, 22));
  },
  flow(dt, raw, I) {
    const p = this.player;
    if (this.mode !== 'play') return;
    UI.tutor(dt);
    this.nearB = null;
    let use = null;
    if (!this.cut && !p.dead && p.state === 'move' && !this.combat) {
      for (const b of this.beacons)
        if (dist2(b.p, p.pos) < 2.5) {
          this.nearB = b;
          if (!b.on) use = 'Kindle the beacon';
          else if (p.hp < p.maxHp || p.flask < p.maxFlask) use = 'Rest in the light';
        }
      if (!this.inArena && !this.bossOn && abs(p.pos[2] - 70.6) < 1.7 && abs(p.pos[0]) < 2.6 && p.pos[2] < 72.4 && this.beacons[1].on)
        use = 'Part the water';
      else if (abs(p.pos[2] - 70.6) < 1.5 && !this.beacons[1].on) use = null;
    }
    this.useA = use;
    UI.use(use);
    this.zMax = this.inArena || this.parting ? 111 : this.hermitDown ? 71.2 : 64.6;
    this.zMin = this.inArena ? 77.5 : -4.5;
    if (this.stage === 0 && p.pos[2] > 26 && !this.did.lv) {
      this.did.lv = 1;
      this.leviathan(p.pos[0] + 34, p.pos[2] + 26, 0.2, 1.15, 8, 22);
      this.shake(0.2);
    }
  },
  use() {
    const u = this.useA,
      p = this.player;
    if (!u) return;
    Snd.play('ui', { v: 0.5 });
    if (u === 'Part the water') {
      this.enterArena();
      return;
    }
    const b = this.nearB;
    if (!b) return;
    p.yaw = yawOf(p.pos, b.p);
    this.kb = b;
    if (!b.on) p.start('kindle', 9);
    else {
      this.rest(b);
    }
  },
  kindle(b) {
    if (!b) return;
    b.on = 1;
    this.ckpt = this.beacons.indexOf(b);
    const c = [b.p[0], b.p[1] + 1.66, b.p[2]];
    FX.flash(c, 5, [3, 1.5, 0.5], 0.7);
    FX.dome(c, 6, [1.6, 0.8, 0.25], 0.9);
    FX.embers(c, 50, 3);
    Snd.play('kindle', { p: b.p });
    this.shake(0.25);
    UI.banner('Beacon kindled', 2.6, 1);
    this.rest(b, 1);
    this.did.kindle = 1;
  },
  rest(b, q) {
    const p = this.player;
    p.healT = p.maxHp - p.hp;
    p.flask = p.maxFlask;
    if (!q) {
      Snd.play('kindle', { p: b.p, v: 0.5 });
      FX.embers([b.p[0], b.p[1] + 1.66, b.p[2]], 24, 2);
    }
    UI.healPulse();
  },
  enterArena() {
    const p = this.player;
    this.cut = true;
    this.parting = true;
    UI.bars(true);
    this.inArena = false;
    this.zMax = 111;
    this.unlock();
    Snd.play('part', {});
    this.auto = { m: 0, y: 0 };
    p.yaw = 0;
    const a = p.pos.slice();
    this.hermitDown = true;
    for (let i = 0; i < 26; i++)
      FX.add({
        p: [rnd(-1.6, 1.6), rnd(0.2, 4), 72],
        v: [rnd(-1, 1), rnd(1, 5), rnd(-1, 1)],
        t: 3,
        s: rnd(0.01, 0.03),
        c: [0.3, 0.7, 0.75],
        l: 1.4,
        g: 2,
        d: 0.8,
      });
    this.after(0.35, () => {
      this.auto = { m: 0.5, y: yawOf(p.pos, [0, 0, 80]) };
    });
    this._zm = 1;
    const first = !this.bossSeen;
    this.cine = {
      t: 0,
      d: 2.9,
      f: t => {
        const z = lerp(a[2] - 2.2, 76.5, smooth(0, 2.9, t));
        return {
          p: [lerp(1.6, 2.2, t / 3), 1.5, lerp(a[2] - 3.0, 74.2, smooth(0.2, 2.9, t))],
          l: [0, 1.7 + smooth(1.4, 2.9, t) * 2.0, z + 5],
          f: 0.84,
        };
      },
      end: () => {
        this.parting = false;
        this.auto = null;
        this.inArena = true;
        this.cam.yaw = 0;
        if (first) this.bossIntro();
        else {
          this.bossStart(true);
        }
      },
    };
  },
  bossIntro() {
    const b = this.boss,
      p = this.player;
    this.bossSeen = true;
    this.cut = true;
    UI.bars(true);
    p.yaw = 0;
    Snd.music('silence');
    b.pos = [0, 0, 97];
    b.yaw = PI;
    b.home.x = 0;
    this.after(0.4, () => {
      this.leviathan(38, 104, 0.12, 1.25, 9, 20);
    });
    this.after(1.5, () => {
      b.intro();
      Snd.play('descend', {});
      Snd.music('boss');
      for (let i = 0; i < 5; i++) this.after(i * 0.5, () => FX.column([rnd(-1, 1), 0, 97 + rnd(-1, 1)], rnd(0.4, 1.1), 44, [0.2, 0.5, 0.56], 1.6));
    });
    this.after(6.4, () => {
      FX.splash([0, 0, 97], 3, 50);
      FX.ring(0, 97, 1.2);
      (b.waves = b.waves || []).push({ i: FX.ring(0, 97, 1.2), r: 0.5, x: 0, z: 97, hit: 1 });
      this.shake(0.7);
      Snd.play('wave', {});
    });
    this.after(7.2, () => {
      UI.bossName('Ondrel', 'the Hadal Abbess');
      Snd.play('abbessCry', { v: 1 });
    });
    this.cine = {
      t: 0,
      d: 10.8,
      out: 1.4,
      skip: 1,
      f: t => {
        if (t < 6.4) {
          const u = smooth(0, 6.4, t),
            y = b.dormant ? 34 : b.y + 3.2;
          return { p: [lerp(3.4, 1.6, u), lerp(1.1, 0.9, u), lerp(80, 86.5, u)], l: [0, clamp(y, 3.2, 24), 98], f: lerp(1.0, 0.78, u), pk: 1.35 };
        }
        const v = smooth(6.4, 8.0, t),
          w = smooth(8.4, 10.8, t);
        return {
          p: vlerp(vlerp([1.6, 0.9, 86.5], [0.75, 3.5, 93.2], v), [-0.55, 4.05, 93.6], w),
          l: vlerp([0, 3.6, 97], [0, 4.25, 97], v),
          f: lerp(0.78, 0.58, v),
          dof: v * 0.8,
          dd: 3.7,
          pk: 1.25,
        };
      },
      end: () => this.bossStart(false),
    };
  },
  bossStart(again) {
    const b = this.boss,
      p = this.player;
    this.cut = false;
    UI.bars(false);
    UI.hud(true);
    if (again) {
      b.pos = [0, 0, 99];
      b.yaw = PI;
      b.intro();
      b.ct = 4.4;
      b.y = 0.4;
      Snd.music('boss');
    }
    UI.boss(b);
    this.bossF = b;
    this.bossOn = true;
    if (b.state === 'intro' && !again) {
      b.set('hunt');
      b.y = 0;
      b.cool = 1.4;
      b.blend.switch(4);
    }
    this.cam.yaw = yawOf(p.pos, b.pos);
    this.lockOn(b);
    this.inArena = true;
    if (!again) UI.hintOnce('boss', 6);
  },
  onPhase(b) {
    const p = this.player;
    this.cut = true;
    UI.bars(true);
    this.unlock();
    p.inv = 9;
    if (p.state !== 'move' && !p.dead) p.stop(8);
    Snd.music('hush');
    Snd.play('abbessCry', { v: 0.9, r: 0.8 });
    const y = yawOf(b.pos, p.pos);
    this.after(1.8, () => this.leviathan(b.pos[0] + 34, b.pos[2] + 10, 0.15, 1.35, 10, 18));
    this.after(2.95, () => Snd.music('boss2'));
    this.after(4.6, () => {
      p.healT = max(p.healT || 0, min(45, p.maxHp - p.hp));
      p.flask = min(p.maxFlask, p.flask + 1);
      UI.healPulse();
      FX.embers(p.body.flame || p.pos, 26, 2);
    });
    const s0 = this.lastCam;
    this.cine = {
      t: 0,
      d: 6.6,
      out: 1.3,
      f: t => {
        const u = smooth(0, 1.0, t),
          v = smooth(3.55, 4.35, t),
          f = [sin(y), 0, cos(y)],
          s = [cos(y), 0, -sin(y)],
          H = b.rig.P[5],
          tl = Stage.w < Stage.h,
          c = vadd(
            vadd(b.pos, vmul(f, lerp(3.2, 2.5, smooth(0.6, 2.9, t)) + 0.5 * smooth(2.95, 3.2, t) + (tl ? 0.9 : 0))),
            vmul(s, tl ? -0.45 : 0.55),
          ),
          w = vadd(vadd(b.pos, vmul(f, 9.5)), vmul(s, -1.6));
        return {
          p: vlerp(s0.pos, vlerp([c[0], H[1] - 0.62, c[2]], [w[0], 1.1, w[2]], v), u),
          l: vlerp(s0.look, vlerp([H[0], H[1] - 0.02, H[2]], [b.pos[0], 3.9, b.pos[2]], v), u),
          f: lerp(0.62, 0.86, v),
          dof: (1 - v) * 0.7,
          dd: 3.2,
          pk: 1.3,
        };
      },
      end: () => {
        this.cut = false;
        UI.bars(false);
        if (!p.dead) this.lockOn(b);
      },
    };
  },
  bossEnd(b) {
    const p = this.player;
    this.cut = true;
    p.inv = 99;
    this.later.length = 0;
    UI.bars(true);
    UI.boss(null);
    this.bossOn = false;
    Snd.music('silence');
    Snd.play('abbessDie', {});
    this.slowmo(0.25, 1.2);
    if (p.state !== 'move') this.after(0.5, () => p.stop(6));
    const y = yawOf(b.pos, p.pos),
      s0 = this.lastCam;
    this.after(3.0, () => {
      Snd.play('ascend', {});
      Snd.music('end');
    });
    this.after(6.6, () => {
      UI.victory();
      Snd.play('felled', { v: 1.2 });
    });
    this.after(12.5, () => this.finish());
    this.cine = {
      t: 0,
      d: 1e9,
      f: t => {
        const u = smooth(0, 1.6, t),
          v = smooth(2.5, 9, t),
          H = b.gone ? [b.pos[0], 9, b.pos[2]] : b.rig.P[5],
          f = [sin(y + v * 0.8), 0, cos(y + v * 0.8)],
          c = vadd(b.pos, vmul(f, lerp(4.6, 8.5, v)));
        return {
          p: vlerp(s0.pos, [c[0], lerp(2.4, 1.1, v), c[2]], u),
          l: vlerp(s0.look, [H[0], min(H[1], 9) - 0.3 + v * 1.2, H[2]], u),
          f: lerp(0.72, 0.9, v),
          pk: 1.3,
        };
      },
    };
  },
  finish() {
    this.mode = 'end';
    UI.end({ time: this.time - this.t0, deaths: this.deaths });
  },
  onDeath() {
    this.deaths++;
    this.easy = max(0.5, this.easy * 0.84);
    this.unlock();
    this.cut = false;
    Snd.music('hush');
    this.after(1.7, () => {
      UI.died();
      Snd.play('drown', {});
    });
    this.after(5.4, () => UI.fade(1, 700));
    this.after(6.3, () => this.respawn());
  },
  respawn() {
    const p = this.player,
      c = this.ckpt;
    this.later.length = 0;
    this.cine = null;
    this.rc = null;
    const sp = c === 1 ? [-2.4, 0, 64.2] : [0, 0, 1.2];
    this.zMin = -4.5;
    this.zMax = this.hermitDown ? 71.2 : 64.6;
    this.inArena = false;
    p.reset(sp, c === 1 ? 0.55 : 0);
    this.cam.yaw = c === 1 ? 0.35 : 0;
    this.cam.f = [sp[0], 1.5, sp[2]];
    this.token = null;
    R.rings.fill(0);
    FX.list.length = 0;
    for (const f of this.foes) {
      if (f.dead) continue;
      f.hp = f.ghost = f.maxHp;
      f.stance = 0;
      f.open = 0;
      f.pos = [f.home.x, World.height(f.home.x, f.home.z), f.home.z];
      f.v = [0, 0];
      if (f.kindName === 'chorister') {
        f.dormant = true;
        f.clipSet('emerge');
        f.set('idle');
        f.blend.fresh = true;
      } else if (f.kindName === 'hermit') {
        f.set('sleep');
        f.jump = 0;
        f.hs.x = -0.96;
        f.legs.forEach(l => (l.f = null));
        f.cool = 1.4;
      } else {
        f.dormant = true;
        f.set('wait');
        f.phase2 = 0;
        f.p2 = 0;
        f.maskO = 0;
        f.clear();
        f.spikes.length = 0;
        f.waves = [];
        f.seaDone = 0;
        f.y = 0;
        f.blend.fresh = true;
        f.spk.hide = true;
      }
    }
    this.inArena = false;
    this.bossOn = false;
    this.bossF = null;
    UI.boss(null);
    UI.bars(false);
    UI.hud(true);
    Snd.music('explore');
    UI.fade(0, 900);
    this.mode = 'play';
    this.cut = false;
  },
  restart() {
    UI.fade(1, 500);
    setTimeout(() => {
      this.later.length = 0;
      this.cine = null;
      this.spawn();
      this.beacons.forEach(b => {
        b.on = 0;
        b.k = 0;
      });
      this.hermitDown = false;
      this.ckpt = 0;
      this.did = {};
      this.deaths = 0;
      this.inArena = false;
      this.bossSeen = false;
      this.kills = 0;
      R.rings.fill(0);
      UI.reset();
      this.cut = false;
      this.bossOn = this.parting = false;
      this.bossF = this.auto = this.rc = this.token = null;
      this.slowT = this.stop = 0;
      this.easy = 1;
      UI.boss(null);
      UI.bars(false);
      this.zMin = -4.5;
      this.zMax = 64.6;
      this.player.reset([0, 0, 0.9], 0, 'kneel');
      this.title();
      UI.fade(0, 800);
      Snd.music('title');
    }, 600);
  },
};

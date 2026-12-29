// ───────────────────────── the player: states, combat rules, feel ─────────────────────────
const UPPER = ['ch', 'hd', 'lh', 'la', 'le', 'rh', 'sw'];
class Player {
  constructor(assets) {
    this.body = new HeroBody(assets, 0);
    this.rig = this.body.rig;
    this.body.groundAt = (x, z) => World.height(x, z);
    this.r = 0.36;
    this.maxHp = 100;
    this.maxFlask = 3;
    this.trail = new Trail({ life: 0.2, c: [0.75, 1.35, 1.4], c2: [0.06, 0.3, 0.36] });
    FX.trails.push(this.trail);
    this.pose = new Float32Array(NCH);
    this.base = new Float32Array(NCH);
    this.tmp = new Float32Array(NCH);
    this.blend = new Blender();
    this.reset([0, 0, 0], 0, 'kneel');
  }
  reset(p, yaw, st = 'move') {
    this.pos = [p[0], World.height(p[0], p[2]), p[2]];
    this.yaw = yaw;
    this.v = [0, 0];
    this.hp = this.maxHp;
    this.st = 100;
    this.flask = this.maxFlask;
    this.stT = 0;
    this.phase = 0;
    this.state = 'move';
    this.clip = null;
    this.ct = 0;
    this.combo = 0;
    this.comboT = 0;
    this.buf = null;
    this.lock = null;
    this.dead = false;
    this.inv = 0;
    this.heat = 0;
    this.charge = 0;
    this.cw = 1;
    this.healT = 0;
    this.ghost = 100;
    this.hurtT = 0;
    this.lampK = 1;
    this.blend.fresh = true;
    this.sp = 0;
    this.recoil = { x: 0, v: 0 };
    this.react = [
      { x: 0, v: 0 },
      { x: 0, v: 0 },
    ];
    this.body.tip = null;
    this.body.fresh = 1;
    this.rig.foot.forEach(f => {
      f.lock = null;
      f.off = [0, 0, 0];
    });
    if (st !== 'move') this.start(st);
  }
  get chest() {
    return this.rig.P[3];
  }
  caps() {
    const c = this.rig.P[3],
      h = this.rig.P[5];
    return [
      [[this.pos[0], this.pos[1] + 0.28, this.pos[2]], c, 0.25],
      [c, h, 0.2],
    ];
  }
  start(name, w = 16) {
    this.clip = HC[name];
    this.state = name;
    this.ct = 0;
    this.rootL = 0;
    this.blend.switch(w);
    this.hits = new Set();
    this.ev = {};
    this.buf = null;
    this.moveYaw = this.yaw;
    if (this.clip.stam) {
      this.st = max(-18, this.st - this.clip.stam);
      this.stT = 0.55;
    }
    return this.clip;
  }
  stop(w = 11) {
    this.state = 'move';
    this.clip = null;
    this.blend.switch(w);
  }
  press(a) {
    this.buf = { a, t: G.time };
  }
  can(a) {
    // may action a interrupt what is happening now?
    if (this.dead) return false;
    const s = this.state,
      c = this.clip,
      t = this.ct;
    if (s === 'move') return true;
    if (!c) return false;
    if (/^L|^H|ripo/.test(s))
      return a === 'atk' || a === 'heavy' ? t >= (c.chain || c.cancel) : t >= (a === 'roll' ? min(c.cancel, c.chain + 0.06 || 9) : c.cancel);
    if (s === 'roll' || s === 'back') return t >= (a === 'atk' || a === 'heavy' ? c.cancel - 0.06 : c.cancel);
    if (c.cancel !== undefined) return t >= c.cancel;
    return false;
  }
  tryBuffered(I) {
    const b = this.buf;
    if (!b) return;
    if (G.time - b.t > 0.42) {
      this.buf = null;
      return;
    }
    if (!this.can(b.a) || (this.st <= 0 && b.a !== 'heal')) return;
    const a = b.a;
    if (a === 'atk' || a === 'heavy') {
      const o = G.foes.find(
        f => f.open > 0 && !f.dead && dist2(f.pos, this.pos) < f.ripR + 0.9 && abs(wrapA(yawOf(this.pos, f.pos) - this.yaw)) < 1.5,
      );
      if (o) {
        this.riposte(o);
        return;
      }
      this.aim(I, 1);
      if (a === 'heavy') {
        this.start('H1', 15);
        this.charge = 0;
        this.combo = 0;
        return;
      }
      const run = this.sp > 4.9;
      let n = run
        ? 'L3'
        : /^L[12]$/.test(this.state) || this.comboT > 0
          ? ['L1', 'L2', 'L3'][this.combo % 3]
          : ((this.combo = 0), this.state === 'roll' ? 'L2' : 'L1');
      this.combo = +n[1];
      this.start(n, 17);
      this.comboT = 0;
    } else if (a === 'roll') {
      const m = I.mag > 0.2;
      this.combo = 0;
      if (m) {
        const y = I.yaw;
        this.start('roll', 18);
        this.moveYaw = y;
        this.rollTurn = y;
      } else {
        this.start('back', 18);
        this.moveYaw = this.yaw;
      }
      Snd.play('roll', { p: this.pos });
    } else if (a === 'flare') {
      this.aim(I, 1);
      this.start('flare', 22);
      this.combo = 0;
    } else if (a === 'heal') {
      if (this.flask > 0) {
        this.start('drink', 10);
      } else {
        this.buf = null;
        UI.deny();
        Snd.play('deny', { v: 0.5 });
      }
    }
  }
  aim(I, snap) {
    let y = null;
    if (this.lock && !this.lock.dead) y = yawOf(this.pos, this.lock.pos);
    else {
      if (I.mag > 0.25) y = I.yaw;
      let best = null,
        bs = 1e9;
      for (const f of G.foes) {
        if (f.dead || f.dormant) continue;
        const d = dist2(f.pos, this.pos) - f.r;
        if (d > 4.2) continue;
        const a = abs(wrapA(yawOf(this.pos, f.pos) - (y === null ? this.yaw : y)));
        if (a > 1.15) continue;
        const s = d + a * 2.2;
        if (s < bs) {
          bs = s;
          best = f;
        }
      }
      if (best) y = yawOf(this.pos, best.pos);
    }
    this.aimYaw = y;
  }
  riposte(f) {
    const y = yawOf(this.pos, f.pos);
    this.yaw = y;
    this.start('ripo', 18);
    this.rf = f;
    const d = f.ripR;
    const g = [f.pos[0] - sin(y) * d, 0, f.pos[2] - cos(y) * d];
    this.snap = { a: this.pos.slice(), b: g, t: 0 };
    f.onRiposte(this);
    G.cineRiposte(f);
    Snd.play('ripoStart', { p: this.pos });
    this.inv = 2.2;
  }
  update(dt, I) {
    this.t = G.time;
    this.inv = max(0, this.inv - dt);
    this.stT -= dt;
    this.comboT -= dt;
    this.heat = max(0, this.heat - dt);
    this.hurtT = max(0, this.hurtT - dt);
    if (this.stT <= 0 && !/^H/.test(this.state)) this.st = min(100, this.st + (this.state === 'drink' ? 22 : 46) * dt);
    this.ghost = this.ghost > this.hp ? max(this.hp, this.ghost - (this.hurtT > 0 ? 0 : 38) * dt) : this.hp;
    if (this.healT > 0) {
      const d = min(this.healT, 80 * dt);
      this.healT -= d;
      this.hp = min(this.maxHp, this.hp + d);
    }
    this.tryBuffered(I);
    const c = this.clip,
      P = this.pose;
    let vx = 0,
      vz = 0,
      target = 0;
    const lk = this.lock && !this.lock.dead ? this.lock : null;
    const canMove = this.state === 'move' || this.state === 'drink';
    if (canMove) {
      const sprint = I.run && I.mag > 0.5 && this.st > 0 && this.state === 'move';
      target =
        I.mag < 0.12 ? 0 : this.state === 'drink' ? 1.3 : sprint ? 6.0 : lk ? lerp(1.4, 3.3, smooth(0.3, 0.9, I.mag)) : I.mag < 0.55 ? 1.75 : 4.4;
      if (sprint) {
        this.st -= 11 * dt;
        this.stT = 0.25;
        if (this.st <= 0) this.st = -10;
      }
      const face = lk && !sprint ? yawOf(this.pos, lk.pos) : I.mag > 0.12 ? I.yaw : this.yaw;
      this.yaw = dampA(this.yaw, face, lk ? 13 : 11, dt);
      const k = target > 0 ? 9 : 12;
      const tx = sin(I.yaw || 0) * target,
        tz = cos(I.yaw || 0) * target;
      this.v[0] = damp(this.v[0], target ? tx : 0, k, dt);
      this.v[1] = damp(this.v[1], target ? tz : 0, k, dt);
      vx = this.v[0];
      vz = this.v[1];
    } else {
      this.v[0] = damp(this.v[0], 0, 14, dt);
      this.v[1] = damp(this.v[1], 0, 14, dt);
      vx = this.v[0];
      vz = this.v[1];
    }
    this.sp = hypot(vx, vz);
    const s = sin(this.yaw),
      co = cos(this.yaw),
      lx = co * vx - s * vz,
      lz = s * vx + co * vz;
    if (this.sp > 0.15) {
      const o = this.phase;
      this.phase = (this.phase + (this.sp / strideLen(this.sp, {})) * dt) % 1;
      for (const h of [0, 0.5]) if ((o < h && this.phase >= h) || (h === 0 && this.phase < o)) this.step(h ? 1 : 0);
    }
    // base layer
    const near = G.combat ? 1 : 0;
    this.cw = damp(this.cw, near || lk ? 1 : 0, 5, dt);
    HC.idle.eval(this.t % 4.6, this.tmp);
    const rw = smooth(2.4, 4.4, this.sp),
      B0 = this.base;
    for (let i = 0; i < NCH; i++)
      B0[i] = lerp(
        lerp(lerp(P_WALK[i], this.tmp[i], 0.55 + 0.45 * this.cw), this.tmp[i], 1 - smooth(0.3, 1.5, this.sp)),
        P_RUN[i],
        rw * (lk && this.sp < 5 ? 0.25 : 1),
      );
    {
      const o = GROUPS.sw.o;
      B0[o] = lerp(
        lerp(lerp(P_WALK[o], this.tmp[o], 0.55 + 0.45 * this.cw), this.tmp[o], 1 - smooth(0.3, 1.5, this.sp)),
        P_RUN[o],
        rw * (lk && this.sp < 5 ? 0 : 1),
      );
    }
    locomotion(P, B0, this.phase, lx, lz, {});
    if (c) this.runClip(c, dt, I, P);
    // procedural reaction springs on top
    spring(this.recoil, 0, 26, 0.55, dt);
    spring(this.react[0], 0, 20, 0.42, dt);
    spring(this.react[1], 0, 20, 0.42, dt);
    const g = GROUPS;
    P[g.ch.o] += this.react[0].x;
    P[g.ch.o + 1] += this.react[1].x;
    P[g.hd.o] += this.react[0].x * 0.6;
    P[g.hip.o + 2] -= abs(this.react[0].x) * 0.12;
    P[g.sw.o + 1] += this.recoil.x * 0.5;
    P[g.rh.o + 2] -= this.recoil.x * 0.1;
    this.blend.apply(P, dt);
    // integrate & collide
    let [nx, nz] = World.collide(this.pos[0] + vx * dt, this.pos[2] + vz * dt, this.r, G.zMin, G.zMax);
    for (const f of G.foes)
      if (!f.dead && !f.dormant && f.r && this.state !== 'ripo') {
        const dx = nx - f.pos[0],
          dz = nz - f.pos[2],
          d = hypot(dx, dz),
          m = f.r + this.r;
        if (d < m && d > 1e-4) {
          nx = f.pos[0] + (dx / d) * m;
          nz = f.pos[2] + (dz / d) * m;
        }
      }
    this.pos[0] = nx;
    this.pos[2] = nz;
    this.pos[1] = damp(this.pos[1], World.height(nx, nz), 14, dt);
    const r = this.rig;
    r.pos = this.pos;
    r.yaw = this.yaw;
    r.look = lk ? lk.lockP() : null;
    r.lookW = lk && (this.state === 'move' || this.state === 'drink') ? 0.8 : 0;
    this.lampK = damp(this.lampK, this.dead ? 0.0 : 1, this.dead ? 0.9 : 5, dt);
    this.body.lampOn = this.lampK + (this.flareK || 0);
    this.flareK = damp(this.flareK || 0, 0, 7, dt);
    this.body.frame(P, dt, this.t);
    const heat = max(this.heat > 0 ? min(1, this.heat) : 0, this.charge * 0.9);
    this.body.sword.em = 0.05 + heat * 7 + (this.burnK || 0) * 9;
    this.burnK = damp(this.burnK || 0, 0, 5, dt);
    if (heat > 0.2 && random() < dt * 26) FX.embers(this.body.blade(rnd(0.3, 1.25)), 1, 0.5);
    this.trail.c = heat > 0.15 ? [2.6, 1.35, 0.45] : [0.75, 1.35, 1.4];
    this.trail.c2 = heat > 0.15 ? [0.7, 0.18, 0.03] : [0.06, 0.3, 0.36];
    const fl = this.hurtT > 0 ? sat(this.hurtT * 3) : 0;
    this.body.a.flash = fl > 0 ? [1.0, 0.22, 0.08, fl * 0.11] : null;
    const el = this.maxHp ? 1 : 1;
    this.body.a.em = 5 * el * (0.6 + 0.4 * this.lampK) * this.lampK + 0.01;
  }
  runClip(c, dt, I, P) {
    let t = this.ct + dt;
    const st = this.state;
    if (c.hold && this.ct < c.hold && t >= c.hold && I.heavyHeld && this.charge < 1) {
      t = c.hold - 1e-4;
      this.charge = min(1, this.charge + dt / 0.85);
      this.st = max(this.st, 1);
      if (random() < dt * 40) {
        const b = this.body.blade(rnd(0.2, 1.3));
        FX.add({ p: vadd(b, [rnd(-0.5, 0.5), rnd(-0.5, 0.5), rnd(-0.5, 0.5)]), v: [0, 0.4, 0], t: 0, s: 0.022, c: [2.8, 1.2, 0.3], l: 0.4 });
      }
      if (this.charge >= 1 && !this.ev.full) {
        this.ev.full = 1;
        FX.flash(this.body.blade(0.8), 0.9, [2.2, 1.1, 0.4], 0.22);
        Snd.play('charged', { p: this.pos });
      }
    }
    if (c.loop) t %= c.dur;
    this.ct = t;
    if (st === 'drink') {
      c.eval(t, this.tmp);
      const w = smooth(0, 0.22, t) * smooth(0, 0.3, c.dur - t);
      for (const k of UPPER) {
        const g = GROUPS[k];
        for (let i = 0; i < g.k; i++) P[g.o + i] = lerp(P[g.o + i], this.tmp[g.o + i], w);
      }
    } else c.eval(t, P);
    // facing: free to turn during the wind-up, committed once the blade falls
    if (c.hit && this.aimYaw !== null && t < c.hit[0] - 0.02) {
      if (this.lock && !this.lock.dead) this.aimYaw = yawOf(this.pos, this.lock.pos);
      this.yaw = dampA(this.yaw, this.aimYaw, 15, dt);
      this.moveYaw = this.yaw;
    }
    if (st === 'roll') {
      this.yaw = dampA(this.yaw, this.rollTurn, 24, dt);
      if (t > c.cancel && this.lock) this.yaw = dampA(this.yaw, yawOf(this.pos, this.lock.pos), 10, dt);
    }
    if (st === 'back' || st === 'hit' || st === 'stagger' || st === 'down') this.moveYaw = this.yaw;
    if (c.root) {
      const z = c.rootAt(t);
      let d = z - this.rootL;
      this.rootL = z;
      if (st === 'ripo') {
        this.snap.t = min(1, this.snap.t + dt / 0.22);
        const k = smooth(0, 1, this.snap.t);
        this.pos[0] = lerp(this.snap.a[0], this.snap.b[0], k);
        this.pos[2] = lerp(this.snap.a[2], this.snap.b[2], k);
        d = 0;
      }
      if (d > 0 && c.hit && this.lock && !this.lock.dead) {
        const gap = dist2(this.pos, this.lock.pos) - this.lock.r - this.r;
        const want = c.thrust ? 0.55 : 0.35;
        if (gap < want + 0.5) d *= sat((gap - want) / 0.5);
        else if (gap < 2.6 && gap > 1.0) d *= 1.35;
      }
      const x = sin(this.moveYaw) * d,
        z2 = cos(this.moveYaw) * d;
      this.pos[0] += x;
      this.pos[2] += z2;
    }
    const once = (k, at, f) => {
      if (t >= at && !this.ev[k]) {
        this.ev[k] = 1;
        f();
      }
    };
    if (c.whoosh)
      once('w', c.whoosh, () => Snd.play(st === 'H1' ? 'swingBig' : 'swing', { p: this.pos, r: rnd(0.92, 1.08) * (st === 'L3' ? 1.12 : 1) }));
    if (c.hit)
      once('grunt', c.hit[0] - 0.06, () => {
        if (random() < 0.5) Snd.play('effort', { p: this.pos, v: 0.5, r: rnd(0.94, 1.06) });
      });
    // blade
    if (c.hit) {
      const on = t >= c.hit[0] - 0.05 && t <= c.hit[1] + 0.04;
      this.trail.add(this.body.blade(0.2), this.body.blade(1.3), on ? 0.02 + 0.98 * smooth(c.hit[0] - 0.05, c.hit[0] + 0.035, t) : 0);
      if (t >= c.hit[0] && t <= c.hit[1]) this.strike(c);
    } else this.trail.add(this.body.blade(0.2), this.body.blade(1.3), 0);
    if (c.slam)
      once('slam', c.slam, () => {
        const p = this.body.blade(1.05),
          k = 1 + this.charge * 0.6;
        const g = World.height(p[0], p[2]);
        p[1] = max(g, 0) + 0.02;
        if (g < 0) FX.splash(p, 1.1 * k, 30);
        else {
          FX.dust(p, 14, 1.0 * k);
          FX.sparks(p, 22, [0, 1, 0], [3.4, 1.7, 0.5], 7);
        }
        FX.flash([p[0], p[1] + 0.15, p[2]], 1.5 * k, [1.6, 0.9, 0.4], 0.16);
        if (this.charge > 0.5) {
          FX.dome(p, 3.2 * k, [1.6, 0.7, 0.2], 0.45);
          FX.embers(p, 26, 3);
          G.areaHit(p, 2.6, 18 * this.charge, 30, this.hits);
        }
        G.shake(0.45 * k);
        Snd.play('slam', { p, v: 0.8 + 0.2 * k });
        this.pulse = 1;
      });
    if (st === 'H1' && t > c.hit[1] + 0.1) this.charge = damp(this.charge, 0, 5, dt);
    if (st === 'flare') {
      once('f0', 0.015, () => Snd.play('flareUp', { p: this.pos }));
      once('f', 0.1, () => {
        this.flareK = 5.5;
        const f = this.body.flame;
        FX.flash(f, 1.7, [2.6, 1.35, 0.5], 0.26);
        FX.dome(f, 2.1, [1.5, 0.7, 0.2], 0.34);
        FX.embers(f, 16, 2.2);
        Snd.play('flare', { p: this.pos });
        G.flarePulse(f, 2.8);
      });
    }
    if (st === 'drink') {
      if (t > 0.42 && t < 1.05) {
        this.flareK = max(this.flareK || 0, 0.8);
        const f = this.body.flame,
          h = this.rig.attach(5, [0, 1.75, 0.12]);
        if (random() < dt * 60) {
          const a = vadd(f, [rnd(-0.05, 0.05), rnd(-0.05, 0.05), rnd(-0.05, 0.05)]);
          FX.add({ p: a, v: vmul(vsub(h, a), 4.2), t: 0, s: rnd(0.012, 0.03), c: [2.6, 1.2, 0.35], l: 0.24 });
        }
      }
      once('d0', 0.3, () => Snd.play('drink', { p: this.pos }));
      once('heal', c.heal, () => {
        this.flask--;
        this.healT = 52;
        UI.healPulse();
        FX.flash(this.rig.attach(5, [0, 1.75, 0.1]), 0.7, [2.2, 1.1, 0.35], 0.5, 0);
      });
    }
    if (st === 'ripo') {
      const f = this.rf;
      once('stab', 0.305, () => {
        f.onStab(this);
        G.hitstop(0.1);
        G.shake(0.4);
        Snd.play('stab', { p: this.pos });
        const p = f.core();
        FX.ichor(p, dirY(this.yaw), 26, f.blood);
      });
      once('burn', c.burn, () => {
        this.burnK = 1;
        this.flareK = 4;
        f.onBurn(this, c.dmg * (this.heat > 0 ? 1.2 : 1));
        const p = f.core();
        FX.flash(p, 2.6, [3, 1.5, 0.5], 0.4);
        FX.dome(p, 3, [2, 0.9, 0.25], 0.5);
        FX.embers(p, 40, 4);
        G.hitstop(0.16);
        G.shake(0.8);
        Snd.play('burn', { p });
      });
      once('rip', 1.12, () => {
        Snd.play('rip', { p: this.pos });
        FX.ichor(f.core(), vmul(dirY(this.yaw), -1), 20, f.blood);
        this.heat = 9;
      });
    }
    if (st === 'rise') {
      once('r', 0.45, () => Snd.play('armor', { p: this.pos }));
      once('r2', 1.35, () => {
        Snd.play('draw', { p: this.pos });
        FX.sparks(this.body.blade(1.28), 8, [0, 1, 0], [2, 1.2, 0.5], 3);
      });
    }
    if (st === 'kindle')
      once('k', c.fire, () => {
        if (this.onKindle) this.onKindle();
      });
    if (st === 'die') {
      once('dk', 0.62, () => {
        Snd.play('armor', { p: this.pos });
        FX.splashOrDust(this.pos, 0.6);
      });
      once('df', 2.05, () => {
        Snd.play('fall', { p: this.pos });
        FX.splashOrDust(vmad(this.pos, dirY(this.yaw), 0.8), 1.0);
        G.shake(0.2);
      });
    }
    if (st === 'down')
      once('dg', 0.36, () => {
        Snd.play('fall', { p: this.pos });
        FX.splashOrDust(this.pos, 1.0);
      });
    if (st === 'roll')
      once('rs', 0.2, () => {
        FX.splashOrDust(this.pos, 0.55);
        Snd.play('armor', { p: this.pos, v: 0.5, r: 1.2 });
      });
    if (t >= c.dur && !c.loop && st !== 'die') {
      if (/^L[12]/.test(st)) this.comboT = 0.35;
      const k = st === 'L1' || st === 'L3' || st === 'ripo' ? 9 : 11;
      this.charge = 0;
      this.stop(k);
    }
    if (st !== 'move' && st !== 'die' && c.cancel !== undefined && t > c.cancel && I.mag > 0.35 && !/drink|kindle|rise/.test(st)) {
      this.charge = 0;
      if (/^L[12]/.test(st)) this.comboT = 0.3;
      this.stop(9);
    }
  }
  strike(c) {
    // sweep the blade between frames against every foe's hurt capsules
    const a = this.body.blade(0.12),
      b = this.body.blade(1.32);
    for (const f of G.foes) {
      if (f.dead || f.dormant || this.hits.has(f)) continue;
      const h = G.sweep(this.lastA || a, this.lastB || b, a, b, f.caps(), 0.1);
      if (!h) continue;
      this.hits.add(f);
      const k = (1 + (this.charge || 0) * 0.55) * (this.heat > 0 ? 1.25 : 1);
      const dir = vnorm(vadd(dirY(yawOf(this.pos, f.pos)), [0, 0.15, 0]));
      const res = f.hurt(c.dmg * k * (1.6 - 0.6 * G.easy), c.poise * k, { p: h.p, dir, part: h.part, by: this, heavy: this.state === 'H1' });
      const big = this.state === 'H1' || this.state === 'L3';
      this.recoil.v -= res === 'metal' ? 9 : 3;
      G.hitstop(res === 'metal' ? 0.05 : big ? 0.095 : 0.062);
      G.shake(big ? 0.34 : 0.18);
      G.kick(big ? 0.05 : 0.025);
    }
    this.lastA = a;
    this.lastB = b;
    if (this.ct < c.hit[0] + 0.02) {
      this.lastA = a;
      this.lastB = b;
    }
  }
  step(f) {
    const F = this.rig.feet && this.rig.feet[f];
    if (!F) return;
    const p = F.w,
      wet = F.gy < -0.01;
    if (wet) {
      FX.splash([p[0], 0, p[2]], this.sp > 4 ? 0.36 : 0.22, this.sp > 4 ? 7 : 3);
      Snd.play('stepWet', { p, v: this.sp > 4 ? 0.6 : 0.34, r: rnd(0.9, 1.12) });
    } else {
      if (this.sp > 4) FX.dust([p[0], F.gy, p[2]], 2, 0.22);
      Snd.play('step', { p, v: this.sp > 4 ? 0.55 : 0.3, r: rnd(0.9, 1.12) });
    }
  }
  // h: {dmg, kind:'light'|'heavy'|'slam', foe, parry, from, unblock}
  takeHit(h) {
    if (this.dead || G.cut) return 'none';
    const c = this.clip,
      t = this.ct;
    if (this.inv > 0) return 'none';
    if (c && c.iframe && t >= c.iframe[0] && t <= c.iframe[1]) {
      if (!this.ev.dodged) {
        this.ev.dodged = 1;
        G.dodged(h);
      }
      return 'dodge';
    }
    if (this.state === 'flare' && h.parry && h.foe && t >= c.parry[0] && t <= c.parry[1] && abs(wrapA(yawOf(this.pos, h.foe.pos) - this.yaw)) < 1.6) {
      this.parry(h.foe);
      return 'parry';
    }
    this.hp -= h.dmg * G.easy * (Input.touch ? 0.78 : 0.88);
    this.hurtT = 0.45;
    this.healT = 0;
    const from = h.from || (h.foe && h.foe.pos) || this.pos,
      y = yawOf(this.pos, from),
      rel = wrapA(y - this.yaw);
    this.react[0].v -= cos(rel) * 9;
    this.react[1].v += sin(rel) * 9;
    const cp = this.rig.attach(3, [0, 1.35, 0.1]);
    const d = vmul(dirY(y), -1);
    FX.sparks(cp, 12, d, [3, 1.5, 0.5], 5);
    FX.embers(cp, 18, 2.4, [3, 1.1, 0.25]);
    G.hitstop(0.07);
    G.shake(h.kind === 'light' ? 0.35 : 0.7);
    G.hurtFx();
    Snd.play(h.kind === 'light' ? 'hurt' : 'hurtBig', { p: this.pos });
    Input.buzz(h.kind === 'light' ? 40 : 90);
    if (this.hp <= 0) {
      this.hp = 0;
      this.dead = true;
      this.yaw = y;
      this.start('die', 14);
      Snd.play('death', {});
      G.onDeath();
      return 'hit';
    }
    if (h.kind === 'light' && this.state === 'H1' && t > 0.3) return 'hit';
    this.charge = 0;
    this.combo = 0;
    if (h.kind !== 'light') this.yaw = dampA(this.yaw, y, 30, 0.1);
    this.start(h.kind === 'slam' ? 'down' : h.kind === 'heavy' ? 'stagger' : 'hit', 20);
    this.inv = h.kind === 'light' ? 0.38 : 0.9;
    this.stT = 0.4;
    return 'hit';
  }
  parry(f) {
    this.st = min(100, this.st + 40);
    this.inv = 0.7;
    this.heat = 8;
    const p = vlerp(this.body.flame, f.core(), 0.25);
    FX.flash(p, 3.4, [3.4, 1.9, 0.8], 0.5);
    FX.flash(p, 2.2, [2.4, 2.2, 2.0], 0.22, 0);
    FX.dome(p, 4.5, [2.2, 1.1, 0.4], 0.6);
    FX.sparks(p, 40, vmul(dirY(this.yaw), 0.6), [3.6, 2, 0.8], 10);
    FX.embers(p, 40, 4.5);
    this.flareK = 9;
    G.hitstop(0.14);
    G.slowmo(0.28, 0.55);
    G.shake(0.6);
    G.kick(0.09);
    Snd.play('parry', { p: this.pos, v: 1.1 });
    Input.buzz(60);
    f.parried(this);
    UI.toast('parry');
    G.did.parry = 1;
  }
}
FX.splashOrDust = (p, r) => {
  const g = World.height(p[0], p[2]);
  g < -0.005 ? FX.splash([p[0], 0, p[2]], r, 8 + r * 14) : FX.dust([p[0], g, p[2]], 4 + r * 7, r);
};

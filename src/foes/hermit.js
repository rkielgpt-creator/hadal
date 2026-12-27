// ───────────────────────── the Tolling Hermit ─────────────────────────
// ───────── the Tolling Hermit ─────────
class Hermit extends Foe {
  constructor(assets, row, o) {
    super({
      hp: 400,
      maxHp: 400,
      stanceMax: 125,
      r: 1.05,
      ripR: 3.3,
      name: 'The Tolling Hermit',
      kindName: 'hermit',
      tall: 0.5,
      blood: [0.85, 0.16, 0.2],
      ...o,
    });
    this.row = row;
    this.b = assets.hermitBones;
    this.n = this.b.length;
    this.P = this.b.map(b => b.slice(0, 3));
    this.R = this.b.map(() => Q());
    this.act = { mesh: assets.hermit, skin: 1, row, em: 1.6, rim: 0.45, ds: 0.9 };
    this.cf = assets.hermitFlames.map(p => ({ p: [0, -9, 0], b: p, s: 0.06, cold: 1 }));
    FX.flames.push(...this.cf);
    this.legs = [];
    for (let k = 0; k < 6; k++) {
      const i = 2 + k * 3,
        S = this.b[i],
        E = this.b[i + 1],
        W = this.b[i + 2],
        a = vnorm(vsub(E, S)),
        b = vnorm(vsub(W, E)),
        r = vnorm([S[0], 0, S[2]]),
        n = vnorm(vcross(r, [0, 1, 0])),
        nb = vnorm(vsub(n, vmul(b, vdot(n, b)))),
        na = vnorm(vsub(n, vmul(a, vdot(n, a))));
      this.legs.push({
        i,
        r,
        a: atan2(r[0], r[2]),
        rig: { a, b, qa: qconj(qbasis(a, na, vcross(a, na))), qb: qconj(qbasis(b, nb, vcross(b, nb))) },
        l1: vdist(S, E),
        l2: vdist(E, W),
        wy: W[1],
        f: null,
        t: 1,
        from: null,
        to: null,
        yaw: 0,
      });
    }
    this.tong = new Strand(8, 1.96, { r: 0.13 });
    this.h = 0;
    this.tilt = [0, 0];
    this.hs = { x: 0, v: 0 };
    this.tx = { x: 0, v: 0 };
    this.tz = { x: 0, v: 0 };
    this.dormant = false;
    // it can be killed before it has attacked, and dying reads the beats already played
    this.ev = {};
    this.set('sleep');
    this.ghost = this.hp;
    this.jump = 0;
    this.trail = new Trail({ life: 0.22, c: [1.5, 0.5, 0.35], c2: [0.35, 0.06, 0.05] });
    FX.trails.push(this.trail);
    this.curl = 1;
    this.cool = 1.4;
    this.combo = 0;
  }
  lockP() {
    return [this.pos[0], this.pos[1] + 1.5 + this.h * 0.5 + this.jump, this.pos[2]];
  }
  core() {
    return this.state === 'open' || this.state === 'spit' ? this.P[26].slice() : [this.pos[0], this.pos[1] + 1.2 + this.jump, this.pos[2]];
  }
  caps() {
    const P = this.P,
      b = this.pos,
      y = b[1] + this.h + this.jump,
      c = [
        [[b[0], y + 1.5, b[2]], [b[0], y + 2.7, b[2]], 0.82, 'bell'],
        [[b[0], y + 1.1, b[2]], [b[0], y + 1.35, b[2]], 0.78, 'flesh'],
      ];
    for (const l of this.legs) c.push([P[l.i + 1], P[l.i + 2], 0.16, 'arm']);
    for (let i = 21; i < 27; i += 2) c.push([P[i], P[min(27, i + 2)], 0.22, 'tongue']);
    return c;
  }
  hurt(d, poise, h) {
    this.hitT = 0.5;
    if (this.state === 'sleep') {
      this.wake();
    }
    const bell = h.part === 'bell';
    if (bell) d *= 0.45;
    else poise *= 1.25;
    if (this.open > 0) d *= 1.3;
    this.hp -= d;
    this.stance += poise * (bell ? 0.7 : 1);
    this.toll(bell ? 1 : 0.35, h.heavy ? 0.8 : 1);
    this.tx.v += h.dir[2] * (h.heavy ? 1.4 : 0.7);
    this.tz.v -= h.dir[0] * (h.heavy ? 1.4 : 0.7);
    if (bell) {
      FX.sparks(h.p, h.heavy ? 34 : 20, vmul(h.dir, -1), [3.2, 2.0, 0.8], 7);
      Snd.play('bell', { p: this.pos, v: h.heavy ? 1 : 0.75, r: rnd(0.96, 1.04) });
    } else {
      FX.ichor(h.p, h.dir, h.heavy ? 32 : 18, this.blood);
      Snd.play('hitFlesh', { p: this.pos, r: 0.8 });
      if ((this.ow || 0) < G.time) {
        this.ow = G.time + rnd(0.8, 1.6);
        Snd.play('hermitHurt', { p: this.pos, v: h.heavy ? 1 : 0.8 });
      }
    }
    if (this.hp <= 0) {
      this.hp = 0;
      this.die();
      return bell ? 'metal' : 'flesh';
    }
    if (this.stance >= this.stanceMax && this.state !== 'open' && this.state !== 'spit') this.breakOpen(4.6);
    return bell ? 'metal' : 'flesh';
  }
  toll(k) {
    this.tollK = max(this.tollK || 0, k);
  }
  breakOpen(t) {
    this.stance = 0;
    this.open = t - 0.5;
    this.set('open', t);
    this.jump = 0;
    Snd.play('stance', { p: this.pos });
    Snd.play('hermitCry', { p: this.pos });
    G.stanceBroken(this);
    FX.flash(this.core(), 2.6, [1.6, 0.9, 0.5], 0.35);
    this.hs.v -= 5;
  }
  parried() {
    this.breakOpen(4.8);
    this.tx.v -= 3 * cos(this.yaw);
  }
  onRiposte() {
    this.set('spit', 1.9);
    this.open = 0;
  }
  onStab() {
    this.hs.v -= 2;
    Snd.play('hermitCry', { p: this.pos, r: 1.15 });
  }
  onBurn(p, d) {
    this.hp -= d;
    this.hitT = 0.9;
    this.burnV = 1;
    this.toll(1.5);
    Snd.play('bell', { p: this.pos, r: 0.8 });
    if (this.hp <= 0) {
      this.hp = 0;
      this.die();
    }
  }
  wake() {
    this.set('wake', 2.2);
    Snd.play('hermitWake', { p: this.pos });
    Snd.play('bell', { p: this.pos, r: 0.7, v: 1.1 });
    this.toll(1);
    G.bossBegin(this);
    G.shake(0.3);
    for (let i = 0; i < 14; i++) {
      const a = rnd(TAU);
      FX.dust([this.pos[0] + sin(a) * 1.6, this.pos[1], this.pos[2] + cos(a) * 1.6], 2, 0.8);
    }
  }
  die() {
    if (this.dead) return;
    this.dead = true;
    this.deadT = 0;
    this.set('die');
    this.trail.s.length = 0;
    this.trailOn = 0;
    Snd.play('hermitDie', { p: this.pos });
    Snd.play('bellBreak', { p: this.pos });
    G.onKill(this);
  }
  update(dt) {
    this.tickCommon(dt);
    const p = G.player,
      d = this.dist(),
      S = this.state,
      T = this.st;
    let mx = 0,
      mz = 0,
      hT = 0,
      curl = 0,
      pit = 0,
      rol = 0,
      tip = null,
      k = 7,
      slack = false,
      gripW = 1;
    const fw = dirY(this.yaw),
      rt = [fw[2], 0, -fw[0]],
      at = (f, y, r = 0) => [this.pos[0] + fw[0] * f + rt[0] * r, this.pos[1] + y, this.pos[2] + fw[2] * f + rt[2] * r];
    const t = G.time;
    this.trailOn = 0;
    this.cool -= dt;
    if (S === 'sleep') {
      hT = -0.96 + 0.035 * sin(t * 1.1);
      curl = 1;
      if ((this.say = (this.say === undefined ? 1 : this.say) - dt) < 0) {
        // something breathes in there
        this.say = rnd(4.5, 7.5);
        Snd.play('hermitIdle', { p: this.pos, v: 0.9 });
        this.hs.v += 0.5;
        if (d < 16) FX.dust([this.pos[0], this.pos[1], this.pos[2]], 3, 1.3);
      }
      if (d < 5.5 && !p.dead && !G.cut) this.wake();
    } else if (S === 'wake') {
      hT = T < 0.5 ? -0.9 : lerp(-0.9, 0.12, smooth(0.5, 1.7, T));
      curl = 1 - smooth(0.8, 1.8, T);
      rol = sin(T * 9) * 0.06 * (1 - smooth(0.4, 1.8, T));
      if (T > this.dur) this.set('hunt');
    } else if (S === 'hunt') {
      this.face(2.2, dt);
      hT = 0.06 * sin(t * 1.7);
      if ((this.say = (this.say || 5) - dt) < 0) {
        this.say = rnd(6, 11);
        Snd.play('hermitIdle', { p: this.pos, v: 0.7 });
      }
      const a = yawOf(this.pos, p.pos);
      if (d > 1.9) {
        const s = d > 5 ? 2.5 : 1.7;
        mx = sin(a) * s;
        mz = cos(a) * s;
      } else if (d < 0.7) {
        mx = -sin(a) * 1.0;
        mz = -cos(a) * 1.0;
      }
      if (p.dead) {
        mx = mz = 0;
      }
      tip = at(1.6 + sin(t * 1.3) * 0.3, 0.9 + 0.3 * sin(t * 2.1), 0.7 * sin(t * 0.9));
      if (this.cool <= 0 && !p.dead && !G.cut) {
        const r = random(),
          an = abs(this.ang());
        if (d > 4.2 && d < 9) this.go2('slam');
        else if (an < 0.7 && d < 3.0) this.go2(r < 0.42 ? 'flail' : r < 0.76 ? 'sweep' : 'slam');
        else if (an >= 0.7 && d < 2.6) this.go2(r < 0.6 ? 'sweep' : 'slam');
      }
    } else if (S === 'flail') {
      // rear the tongue up over the bell, whip it down. x2
      const w = 0.82,
        two = this.combo > 0 && this.two;
      const c = T;
      const hitT = [w];
      if (two) hitT.push(w + 0.72);
      let base = 0;
      for (const h of hitT) if (c > h - 0.5) base = h;
      if (!base) base = w;
      const u = c - base;
      if (u < -0.14) {
        tip = at(-0.3, 3.5, 0.5 * sin(c * 3));
        pit = -0.16 * smooth(0, 0.5, c);
        hT = 0.22;
        k = 10;
        this.face(u < -0.3 ? 3.4 : 1, dt);
      } else if (u < 0.1) {
        tip = at(3.35, u < 0 ? lerp(3.4, 0.25, smooth(-0.14, 0.0, u)) : 0.16, 0);
        pit = 0.2;
        hT = -0.05;
        k = 34;
        this.trailOn = 1;
      } else {
        tip = at(3.0, 0.14, 0.1 * sin(c * 14));
        pit = 0.13;
        k = 12;
      }
      hitT.forEach((h, i) => {
        if (c > h - 0.16 && !this.ev['s' + i]) {
          this.ev['s' + i] = 1;
          this.ev.hit = 0;
          Snd.play('swingBig', { p: this.pos, r: 0.85 });
          Snd.play('hermitAtk', { p: this.pos, v: 0.9 });
        }
        if (c > h - 0.1 && c < h + 0.1) this.lash(28, 'heavy', true);
        if (c > h && !this.ev['g' + i]) {
          this.ev['g' + i] = 1;
          const q = this.P[27];
          FX.splashOrDust(q, 1.1);
          FX.sparks([q[0], max(0, World.height(q[0], q[2])) + 0.1, q[2]], 14, [0, 1, 0], [2.6, 1.4, 0.6], 5);
          G.shake(0.4);
          Snd.play('slam', { p: q, v: 0.8 });
          Snd.play('thudFlesh', { p: q, v: 1, r: 0.6 });
        }
      });
      if (c > hitT[hitT.length - 1] + 0.95) this.done(rnd(0.6, 1.2));
    } else if (S === 'sweep') {
      const w = 0.78,
        u = T - w,
        s = this.side;
      if (u < 0) {
        tip = at(0.5, 0.9, 2.3 * s);
        rol = -0.1 * s;
        this.face(2.6, dt);
        k = 9;
        hT = -0.08;
      } else if (u < 0.3) {
        const a = lerp(1.5, -1.6, smooth(0, 0.3, u)) * s;
        tip = at(cos(a) * 2.9, 0.62, sin(a) * 2.9);
        k = 32;
        rol = 0.1 * s;
        this.trailOn = 1;
        this.lash(22, 'light', true);
        if (!this.ev.s) {
          this.ev.s = 1;
          Snd.play('swingBig', { p: this.pos, r: 0.95 });
          Snd.play('hermitAtk', { p: this.pos, v: 0.9, r: 1.08 });
        }
      } else {
        tip = at(1.0, 0.7, -2.0 * s);
        k = 6;
      }
      if (T > w + 0.95) this.done(rnd(0.5, 1.0));
    } else if (S === 'slam') {
      // gather, leap, and drop the whole bell
      const w = 0.85,
        air = 0.62;
      curl = smooth(0, 0.5, T);
      if (T < w) {
        hT = -0.62 * smooth(0, 0.7, T);
        this.face(3, dt);
        rol = sin(T * 30) * 0.015;
        if (!this.ev.a) {
          this.ev.a = 1;
          Snd.play('hermitWind', { p: this.pos });
        }
      } else if (T < w + air) {
        if (!this.ev.j) {
          this.ev.j = 1;
          const pr = G.player;
          const dd = min(6.5, dist2(this.pos, pr.pos));
          const a = yawOf(this.pos, pr.pos);
          this.j0 = this.pos.slice();
          this.j1 = [this.pos[0] + sin(a) * dd, 0, this.pos[2] + cos(a) * dd];
          const c = World.collide(this.j1[0], this.j1[2], this.r);
          this.j1[0] = c[0];
          this.j1[2] = c[1];
          Snd.play('leapHermit', { p: this.pos });
          FX.splashOrDust(this.pos, 1.2);
          Impact.chips([this.pos[0], this.pos[1] + 0.02, this.pos[2]], 1.2, 1.4);
        }
        const u = (T - w) / air;
        this.jump = 3.1 * 4 * u * (1 - u) * (u > 0.5 ? 1 : 1);
        if (u > 0.5) this.jump *= 1 - 0.2 * (u - 0.5);
        this.pos[0] = lerp(this.j0[0], this.j1[0], u);
        this.pos[2] = lerp(this.j0[2], this.j1[2], u);
        hT = u > 0.6 ? -0.9 : 0.1;
        slack = true;
      } else {
        if (!this.ev.l) {
          this.ev.l = 1;
          this.jump = 0;
          this.h = -0.98;
          this.hs.x = -0.98;
          this.hs.v = 0;
          const q = this.pos;
          Snd.play('bellSlam', { p: q, v: 1.2 });
          Snd.play('landBig', { p: q, v: 0.8 });
          Impact.gust(q, 1.6);
          G.shake(1.0);
          G.kick(0.06);
          this.toll(1.6);
          const g = World.height(q[0], q[2]);
          FX.dust([q[0], g, q[2]], 26, 2.2);
          FX.splashOrDust(q, 2);
          FX.dome([q[0], g + 0.3, q[2]], 2.6, [1.2, 0.8, 0.4], 0.35);
          this.ringI = FX.ring(q[0], q[2], 1.3);
          this.ringR = 0.8;
          if (d < 0.8) p.takeHit({ dmg: 34, kind: 'slam', foe: this, from: q });
          this.ringHit = 0;
        }
        hT = T < w + air + 1.25 ? -0.96 : lerp(-0.96, 0, smooth(w + air + 1.25, w + air + 1.8, T));
        if (T > w + air + 1.8) this.done(rnd(0.7, 1.2));
      }
    } else if (S === 'swat') {
      this.done(0.4);
    } else if (S === 'open') {
      hT = -0.42;
      pit = 0.46;
      tip = at(2.3 + 0.08 * sin(t * 5), 0.2, 0.25 * sin(t * 1.7));
      k = 5;
      if (T > this.dur) {
        this.set('hunt');
        this.cool = 0.8;
      }
    } else if (S === 'spit') {
      hT = -0.4;
      pit = 0.42 + sin(T * 40) * 0.02 * (T > 0.3 && T < 1.1 ? 1 : 0);
      tip = at(2.35, 0.34, 0);
      k = 8;
      if (T > this.dur) {
        this.set('hunt');
        this.cool = 1.2;
      }
    } else if (S === 'die') {
      this.deadT += dt;
      const u = this.deadT;
      hT = lerp(0, -1.0, smooth(0.3, 1.3, u));
      pit = 0.55 * smooth(0.2, 1.4, u);
      rol = 0.5 * smooth(0.3, 1.5, u);
      slack = u > 0.5;
      tip = at(1.9, 0.12, 0.5);
      k = 3;
      if (u > 1.2 && !this.ev.f) {
        this.ev.f = 1;
        Impact.land(this.pos, 5, { r: 1.3, snd: 'bellSlam', c: [0.5, 0.42, 0.25] });
      }
      this.disv = smooth(1.9, 4.6, u);
      if (this.disv > 0 && this.disv < 0.97 && random() < dt * 80) FX.dissolve([this.pos[0], this.pos[1] + 1, this.pos[2]], 1.2, 3);
      if (u > 5) this.gone = true;
    }
    this.go(mx, mz, dt);
    if (S === 'slam' && this.jump > 0) this.pos[1] = damp(this.pos[1], World.height(this.pos[0], this.pos[2]), 10, dt);
    if (this.ringI !== undefined && this.ringR < 13) {
      this.ringR += dt * 8.6;
      const A = R.rings,
        i = this.ringI,
        q = [A[i], 0, A[i + 1]];
      A[i + 2] = this.ringR;
      A[i + 3] = 1.3 * (1 - this.ringR / 13);
      const pd = hypot(p.pos[0] - q[0], p.pos[2] - q[2]);
      if (!this.ringHit && abs(pd - this.ringR) < 0.42 && this.ringR < 9.5) {
        const r = p.takeHit({ dmg: 20, kind: 'heavy', foe: this, from: q });
        if (r === 'hit') this.ringHit = 1;
      }
      if (this.ringR >= 13) A[i + 3] = 0;
    }
    this.solve(dt, hT, pit, rol, curl, tip, k, slack);
    this.act.flash = this.flashV();
    this.act.dis = this.disv > 0 ? [this.disv, 1.3, 0, 0] : null;
    this.burnV = damp(this.burnV || 0, 0, 2, dt);
    this.act.em = 1.5 + this.burnV * 14 + (S === 'flail' || S === 'sweep' ? 2.5 * smooth(0, 0.6, T) : 0);
    this.tollK = damp(this.tollK || 0, 0, 2.6, dt);
  }
  go2(s) {
    this.set(s);
    this.ev = {};
    this.side = random() < 0.5 ? 1 : -1;
    this.combo++;
    this.two = random() < 0.5 && this.hp < this.maxHp * 0.7;
  }
  done(c) {
    this.set('hunt');
    this.cool = c;
    this.jump = 0;
  }
  lash(dmg, kind, parry) {
    if (this.ev.hit) return;
    const p = G.player,
      P = this.P;
    for (let i = 22; i < 27; i++) {
      const h = G.sweep(P[i], P[i + 1], P[i], P[i + 1], p.caps(), i > 25 ? 0.3 : 0.16);
      if (h) {
        const r = p.takeHit({ dmg, kind, foe: this, parry, from: this.pos });
        if (r === 'hit' || r === 'parry') {
          this.ev.hit = 1;
        }
        return;
      }
    }
  }
  // an arm gone (docs/WOUNDS.md): the bell sinks and tips to that side, and the stump goes on feeling for the ground
  onLose(q) {
    this.maimed = (this.maimed || 0) + 1;
    this.hs.v -= 3;
    this.stance = min(this.stanceMax - 1, this.stance + 40);
    Snd.play('hermitCry', { p: this.pos, r: 1.2 });
    this.toll(1);
  }
  solve(dt, hT, pit, rol, curl, tip, k, slack) {
    if (this.maimed) {
      hT -= 0.09 * this.maimed;
      this.legs.forEach((l, n) => {
        if (!this.lost['arm' + n]) return;
        pit += cos(l.a) * 0.07;
        rol -= sin(l.a) * 0.07;
      });
    }
    spring(this.hs, hT, 11, 0.62, dt);
    this.h = max(this.hs.x, -1.02);
    spring(this.tx, pit, 9, 0.45, dt);
    spring(this.tz, rol, 9, 0.45, dt);
    const tk = (this.tollK || 0) * 0.02,
      wob = [sin(G.time * 31) * tk, cos(G.time * 27) * tk];
    const base = [this.pos[0], this.pos[1] + this.h + this.jump, this.pos[2]],
      qy = qaxis(0, 1, 0, this.yaw),
      qb = qmul(
        qy,
        qmul(qaxis(1, 0, 0, this.tx.x + wob[0] + sin(G.time * 1.1) * 0.02), qaxis(0, 0, 1, this.tz.x + wob[1] + cos(G.time * 0.9) * 0.02)),
      );
    const P = this.P,
      Rr = this.R,
      B = this.b,
      piv = [0, 1.0, 0],
      bw = v => vadd(base, vadd(piv, qrot(qb, vsub(v, piv))));
    P[0] = this.pos.slice();
    Rr[0] = qy;
    P[1] = bw(B[1]);
    Rr[1] = qb;
    const spd = hypot(this.v[0], this.v[1]);
    let stepping = 0;
    for (const l of this.legs) if (l.t < 1) stepping++;
    this.legs.forEach((l, n) => {
      const a = l.a + this.yaw,
        R0 = 1.98 + 0.1 * (n & 1),
        rest = [this.pos[0] + sin(a) * R0 + this.v[0] * 0.28, 0, this.pos[2] + cos(a) * R0 + this.v[1] * 0.28];
      if (!l.f) {
        l.f = rest.slice();
        l.f[1] = World.height(rest[0], rest[2]);
        l.yaw = this.yaw;
      }
      if (slack || this.jump > 0.1) {
        const q = [this.pos[0] + sin(a) * 1.35, this.pos[1] + this.jump * 0.8, this.pos[2] + cos(a) * 1.35];
        l.f = this.dead ? vlerp(l.f, [rest[0], World.height(rest[0], rest[2]), rest[2]], 1 - exp(-3 * dt)) : vlerp(l.f, q, 1 - exp(-9 * dt));
        l.t = 1;
        l.air = 1;
      } else {
        if (l.air) {
          l.air = 0;
          l.from = l.f.slice();
          l.to = [rest[0], World.height(rest[0], rest[2]), rest[2]];
          l.t = 0.6;
        }
        const e = hypot(rest[0] - l.f[0], rest[2] - l.f[2]),
          ya = abs(wrapA(this.yaw - l.yaw));
        if (l.t >= 1 && (e > 0.5 || ya > 0.5) && stepping < 3 && !(this.legs[(n + 1) % 6].t < 1) && !(this.legs[(n + 5) % 6].t < 1)) {
          l.t = 0;
          l.from = l.f.slice();
          const g = [rest[0] + this.v[0] * 0.12, 0, rest[2] + this.v[1] * 0.12];
          l.to = [g[0], World.height(g[0], g[2]), g[2]];
          l.y0 = l.yaw;
          stepping++;
        }
        if (l.t < 1) {
          l.t = min(1, l.t + dt / (spd > 2 ? 0.24 : 0.32));
          const u = l.t,
            s = u * u * (3 - 2 * u);
          l.f = vlerp(l.from, l.to, s);
          l.f[1] += sin(PI * u) * 0.46;
          l.yaw = lerp(l.y0 === undefined ? this.yaw : l.y0, l.y0 === undefined ? this.yaw : l.y0 + wrapA(this.yaw - l.y0), s);
          if (l.t >= 1 && this.state !== 'sleep') {
            const w = World.height(l.f[0], l.f[2]) < -0.01;
            Snd.play(w ? 'stepWet' : 'handSlap', { p: l.f, v: 0.5, r: rnd(0.75, 0.95) });
            w ? FX.splash([l.f[0], 0, l.f[2]], 0.4, 6) : FX.dust(l.f, 2, 0.3);
          }
        }
      }
      const sW = bw(B[l.i]),
        up = vnorm(vadd(vmul([sin(a), 0, cos(a)], 0.75), [0, 1, 0])),
        hw = [sin(a) * -0.06, l.wy, cos(a) * -0.06],
        W = vadd(l.f, hw);
      if (this.lost['arm' + n] && !this.dead) {
        const q = G.time * 4.3 + n * 2.1;
        W[0] = lerp(W[0], sW[0] + sin(a) * 0.9, 0.7) + sin(q) * 0.1;
        W[1] += 0.55 + 0.16 * sin(q * 1.7) + 0.1 * sin(q * 0.6);
        W[2] = lerp(W[2], sW[2] + cos(a) * 0.9, 0.7) + cos(q * 1.2) * 0.1;
      }
      const w2 = Humanoid.prototype.ik.call(this, sW, W, l.l1, l.l2, up, l.rig, l.i, l.i + 1);
      P[l.i + 2] = w2;
      const hy = l.air || this.dead ? this.yaw : l.yaw;
      Rr[l.i + 2] = l.air
        ? qmul(qaxis(0, 1, 0, hy), qaxis(cos(l.a), 0, -sin(l.a), 0.5))
        : l.t < 1
          ? qmul(qaxis(0, 1, 0, hy), qaxis(cos(l.a), 0, -sin(l.a), sin(PI * l.t) * 0.55))
          : qaxis(0, 1, 0, hy);
    });
    // tongue: pulled along an arc to its aim point
    const root = bw([0, 1.18, 0.16]),
      dir = vnorm(qrot(qb, [0, -0.25, 1]));
    let tg = null;
    if (curl > 0.5 || !tip) {
      const c = bw([0.3, 0.8, 0.55]);
      tg = i => vlerp(root, vadd(c, [sin(i * 1.5) * 0.28, -0.05 * i * 0.3, cos(i * 1.5) * 0.28]), min(1, i / 2.5));
    } else {
      const mid = vadd(vlerp(root, tip, 0.5), [0, tip[1] > 2 ? 0.9 : 0.28, 0]),
        L = vdist(root, tip);
      void L;
      tg = i => {
        const u = i / 7,
          a = vlerp(root, mid, u),
          b = vlerp(mid, tip, u);
        return vlerp(a, b, u);
      };
    }
    this.tong.step(dt, root, dir, tg, k, this.pos[1], -3, 3);
    this.tong.frames([0, -1, 0], (i, q, p) => {
      P[20 + i] = p;
      Rr[20 + i] = qmul(q, [-0.70710678, 0, 0, 0.70710678]);
    });
    for (let i = 0; i < this.n; i++) R.setBone(this.row, i, Rr[i], P[i], B[i]);
    for (const f of this.cf) {
      f.p = bw(f.b);
      f.on = this.dead ? 1 - smooth(0.5, 1.6, this.deadT) : this.state === 'sleep' ? 0.25 : 1;
    }
    this.trail.add(P[25], vadd(P[27], vmul(vsub(P[27], P[26]), 0.9)), this.trailOn ? 1 : 0);
  }
}
Bestiary.add('hermit', {
  name: 'The Tolling Hermit',
  cls: Hermit,
  packs: ['foe_hermit'], // tools/pick.py foe_hermit foes:hermitBones foes:hermitFlames foes:hermit
  cost: 4,
  regions: { shoal: 1 },
  tags: ['elite'],
  nacre: 250,
});

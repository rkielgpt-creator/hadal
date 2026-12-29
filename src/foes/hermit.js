// ───────────────────────── the Tolling Hermit ─────────────────────────
// ───────── the Tolling Hermit ─────────
const HER_PIV = [0, 1, 0]; // what the bell turns about
// the rim of the bell, as it was cast: how high, how wide. out: where an arm from s over e to w comes to be outside of it, how high that is
const HER_RIM = {
  y: 1.3,
  r: 1.01,
  out(s, e, w) {
    for (let k = 0; k < 2; k++) {
      const a = k ? e : s,
        b = k ? w : e;
      if (hyp(b[0], b[2]) <= this.r) continue;
      const x = b[0] - a[0],
        z = b[2] - a[2],
        A = x * x + z * z,
        B = a[0] * x + a[2] * z,
        C = a[0] * a[0] + a[2] * a[2] - this.r * this.r,
        t = C >= 0 ? 0 : (-B + sqrt(max(0, B * B - A * C))) / max(A, 1e-6);
      return max(a[1], a[1] + (b[1] - a[1]) * t);
    }
    return w[1];
  },
};
const HER_LIE = [-0.70710678, 0, 0, 0.70710678], HR6_REST = [0, 0, 0], HR6_Q = [0, 0, 0, 1], HR6_S = [0, 0, 0], HR6_W = [0, 0, 0], HR6_D = [0, 0, 0], HR6_U = [0, 0, 0], HR6_V = [0, 0, 0], HR6_C = [0, 0, 0], HR6_E = [0, 0, 0], HR6_UP = [0, 0, 0]; // Hermit.crook
class Hermit extends Foe {
  constructor(assets, row, o) {
    super({
      hp: 400,
      maxHp: 400,
      stanceMax: 125,
      r: 1.05,
      ripR: 3.3,
      coup: { by: 'ripoD', far: 0.95, near: 0.45, still: 1, eye: 4.4 }, // its head is on the floor by then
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
        n = vnorm(vcross([0, 1, 0], r)), // as limbIK has it. The other way round, every arm was wrung half a turn between shoulder and hand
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
        // where the hand is held off its footing: forward, up, to the side
        paw: [0, 0, 0],
      });
    }
    this.fore = [0, 1, 2, 3, 4, 5].sort((a, b) => cos(this.legs[b].a) - cos(this.legs[a].a)).slice(0, 2);
    this.tong = new Strand(8, 1.96, { r: 0.13 });
    this.h = 0;
    this.tilt = [0, 0];
    this.hs = { x: 0, v: 0 };
    this.tx = { x: 0, v: 0 };
    this.tz = { x: 0, v: 0 };
    this.ty = { x: 0, v: 0 };
    this.sag = [0, 0];
    this.spread = 1;
    this.mood = null;
    this.moodT = 2;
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
      this.wake(true);
    }
    const bell = h.part === 'bell';
    if (bell) d *= 0.45;
    else poise *= 1.25;
    if (this.open > 0) d *= 1.3;
    this.hp -= d;
    this.stance += poise * (bell ? 0.7 : 1);
    this.toll(bell ? 1 : 0.35, h.heavy ? 0.8 : 1);
    // the bell rocks away from the blow, whichever way it is facing, and the hand nearest it is snatched up
    const c = cos(this.yaw),
      s = sin(this.yaw),
      hz = h.dir[2] * c + h.dir[0] * s,
      hx = h.dir[0] * c - h.dir[2] * s,
      hard = h.heavy ? 1.4 : 0.7;
    this.tx.v += hz * hard * 1.6;
    this.tz.v -= hx * hard * 1.6;
    this.ty.v += rnd(-1, 1) * hard;
    if (!bell) {
      let l = this.legs[0];
      for (const q of this.legs) if (sin(q.a) * hx + cos(q.a) * hz < sin(l.a) * hx + cos(l.a) * hz) l = q;
      l.sting = 1;
    }
    if (bell) {
      FX.sparks(h.p, h.heavy ? 34 : 20, vmul(h.dir, -1), [3.2, 2.0, 0.8], 7);
      Snd.play('bell', { p: this.pos, v: h.heavy ? 1 : 0.75, r: rnd(0.96, 1.04) });
    } else {
      FX.ichor(h.p, h.dir, h.heavy ? 32 : 18, this.blood);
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
  // struck: he has been hit before he moved
  wake(struck) {
    if (this.dead) return;
    // a bell lies there. Then something under it moves a hand
    const q = () => vmad([this.pos[0], this.pos[1] + 0.16, this.pos[2]], vnorm([G.player.pos[0] - this.pos[0], 0, G.player.pos[2] - this.pos[2]]), 1.02),
      first = !struck && G.meet(this, {
        omen: q, near: 1.5, omenS: 1.9, high: 2.9, riseS: 2.5, face: () => vadd(this.pos, [0, 1.35, 0]), faceR: 1.25, faceUp: -0.12, broad: 1.6, name: ['The Tolling Hermit', 'under the fallen bell'],
        beats: [[0.35, () => (Snd.play('hermitIdle', { p: this.pos, v: 1.2 }), (this.hs.v += 0.9), FX.dust(q(), 6, 0.7))], [1.25, () => ((this.tx.v += 0.9), this.toll(0.7), FX.dust(q(), 10, 0.9))]],
        stir: () => this.wake(true),
      });
    if (first) return;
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
      twist = 0,
      spread = 1,
      paw = null; // (hand, 1 for its left or -1 for its right, along its length, fore) => [forward, up, out]
    const fw = dirY(this.yaw),
      rt = [fw[2], 0, -fw[0]],
      at = (f, y, r = 0) => [this.pos[0] + fw[0] * f + rt[0] * r, this.pos[1] + y, this.pos[2] + fw[2] * f + rt[2] * r];
    const t = G.time;
    this.trailOn = 0;
    this.cool -= dt;
    if (S === 'sleep') {
      hT = -0.96 + 0.035 * sin(t * 1.1);
      curl = 1;
      spread = 0.8;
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
      // it shakes the silt off, feels for the floor one hand after another, and stands
      rol = sin(T * 9) * 0.1 * (1 - smooth(0.4, 1.8, T));
      twist = sin(T * 7) * 0.22 * (1 - smooth(0.5, 1.9, T));
      pit = -0.2 * smooth(1.1, 1.6, T) * (1 - smooth(1.7, 2.2, T));
      paw = n => {
        const u = sat((T - 0.25 - ((n * 5) % 6) * 0.17) / 0.42);
        return [0, 0.75 * sin(PI * u), 0.35 * sin(PI * u)];
      };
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
      if (p.dead || G.meeting) {
        mx = mz = 0;
      }
      tip = at(1.6 + sin(t * 1.3) * 0.3, 0.9 + 0.3 * sin(t * 2.1), 0.7 * sin(t * 0.9));
      hT += 0.05 * sin(t * 2.3);
      // between blows it does one small thing at a time
      if (!this.mood && (this.moodT -= dt) < 0) this.mood = { k: floor(rnd(5)), t: 0, d: rnd(1.3, 1.9), s: random() < 0.5 ? 1 : -1 };
      if (this.mood) {
        const m = this.mood;
        m.t += dt;
        const u = m.t / m.d,
          e = smooth(0, 0.22, u) * (1 - smooth(0.74, 1, u));
        if (m.k === 0) {
          // drums its fingers
          paw = (n, sd, al, fore) => (fore && sd === m.s ? [0.12 * e, e * (0.16 + 0.3 * abs(sin(m.t * 7.5))), 0] : null);
          pit = 0.06 * e;
        } else if (m.k === 1) {
          // cocks the bell to listen, and the tongue holds quite still
          rol = 0.27 * e * m.s;
          twist = 0.3 * e * m.s;
          tip = vlerp(tip, at(1.75, 0.75, 0.3 * m.s), e);
        } else if (m.k === 2) {
          // tastes the water overhead
          pit = -0.2 * e;
          tip = vlerp(tip, at(1.3, 2.5 + 0.12 * sin(m.t * 17), 0.35 * sin(m.t * 5)), e);
          k = 10;
        } else if (m.k === 3) {
          // smells along the ground for him
          pit = 0.2 * e;
          hT -= 0.2 * e;
          tip = vlerp(tip, at(2.0, 0.16, 1.1 * sin(m.t * 4.2) * m.s), e);
          k = 11;
        } else {
          // a shudder goes through it and the bell hums
          twist = 0.13 * e * sin(m.t * 26);
          hT += 0.1 * e;
          this.toll(0.5 * e);
        }
        if (u >= 1) {
          this.mood = null;
          this.moodT = rnd(1.2, 3.2);
        }
      }
      if (this.cool <= 0 && !p.dead && !G.cut) {
        const n = this.chooses(d, abs(this.ang())); // (hermit_ways.js)
        if (n) this.go2(n);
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
        // everything goes back with it: the bell rears, and both fore hands leave the ground
        const e = smooth(-0.62, -0.3, u);
        pit = -0.16 * smooth(0, 0.5, c) - 0.24 * e;
        hT = 0.22 + 0.1 * e;
        paw = (n, sd, al, fore) => (fore ? [0.1 * e, 1.05 * e, 0.3 * e] : null);
        k = 10;
        this.face(u < -0.3 ? 3.4 : 1, dt);
      } else if (u < 0.1) {
        tip = at(3.35, u < 0 ? lerp(3.4, 0.25, smooth(-0.14, 0.0, u)) : 0.16, 0);
        pit = 0.44;
        hT = -0.24;
        paw = (n, sd, al, fore) => (fore ? [0.35, 0, 0.1] : null);
        k = 34;
        this.trailOn = 1;
      } else {
        tip = at(3.0, 0.14, 0.1 * sin(c * 14));
        const e = 1 - smooth(0.2, 0.75, u);
        pit = 0.13 + 0.2 * e;
        hT = -0.18 * e;
        paw = (n, sd, al, fore) => (fore ? [0.35 * e, 0, 0.1 * e] : null);
        k = 12;
      }
      hitT.forEach((h, i) => {
        // both are loudest as it comes down
        if (c > h - 0.55 && !this.ev['c' + i]) {
          this.ev['c' + i] = 1;
          Snd.play('hermitAtk', { p: this.pos, v: 0.9, top: h - 0.08 - c });
        }
        if (c > h - 0.36 && !this.ev['w' + i]) {
          this.ev['w' + i] = 1;
          Snd.play('swingBig', { p: this.pos, r: 0.85, top: h - 0.06 - c });
        }
        if (c > h - 0.16 && !this.ev['s' + i]) {
          this.ev['s' + i] = 1;
          this.ev.hit = 0;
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
      if (u > -0.45 && !this.ev.c) {
        this.ev.c = 1;
        Snd.play('hermitAtk', { p: this.pos, v: 0.9, r: 1.08, top: 0.04 - u });
      }
      if (u > -0.22 && !this.ev.w) {
        this.ev.w = 1;
        Snd.play('swingBig', { p: this.pos, r: 0.95, top: 0.13 - u }); // loudest halfway round
      }
      if (u < 0) {
        tip = at(0.5, 0.9, 2.3 * s);
        // wound up like a spring, low on the side it will strike from
        const e = smooth(-0.78, -0.25, u);
        rol = -0.1 * s - 0.12 * s * e;
        twist = 0.62 * s * e;
        this.face(2.6, dt);
        k = 9;
        hT = -0.08 - 0.14 * e;
        paw = (n, sd, al, fore) => (fore && sd === s ? [-0.25 * e, 0.5 * e, 0.15 * e] : null);
      } else if (u < 0.3) {
        const a = lerp(1.5, -1.6, smooth(0, 0.3, u)) * s;
        tip = at(cos(a) * 2.9, 0.62, sin(a) * 2.9);
        k = 32;
        rol = 0.2 * s;
        twist = lerp(0.62, -0.75, smooth(0, 0.24, u)) * s;
        paw = (n, sd, al, fore) => (fore && sd === -s ? [0.1, 0.35, 0.35] : null);
        this.trailOn = 1;
        this.lash(22, 'light', true);
      } else {
        // it swings past, and has to catch itself
        const e = 1 - smooth(0.4, 0.95, u);
        tip = at(1.0, 0.7, -2.0 * s);
        twist = -0.55 * s * e;
        rol = 0.16 * s * e;
        k = 6;
      }
      if (T > w + 0.95) this.done(rnd(0.5, 1.0));
    } else if (S === 'slam') {
      // gather, leap, and drop the whole bell
      const w = 0.85,
        air = 0.62;
      curl = smooth(0, 0.5, T);
      if (T < w) {
        hT = -0.7 * smooth(0, 0.7, T);
        this.face(3, dt);
        // hands drawn in under it, straining harder the longer it waits
        const e = smooth(0.25, w, T);
        spread = lerp(1, 0.66, smooth(0, 0.35, T));
        rol = sin(T * 34) * 0.045 * e;
        twist = sin(T * 41) * 0.05 * e;
        pit = 0.14 * smooth(0, 0.6, T);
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
        pit = lerp(-0.42, 0.34, smooth(0.15, 0.6, u)) * (1 - smooth(0.72, 0.95, u));
        this.fall = smooth(0.35, 0.8, u);
        slack = true;
      } else {
        if (!this.ev.l) {
          this.ev.l = 1;
          this.jump = 0;
          this.h = -0.98;
          this.hs.x = -0.98;
          this.hs.v = 0;
          const q = this.pos;
          // it rocks on its rim
          this.tx.v += rnd(1.2, 2);
          this.tz.v += rnd(1.4, 2.4) * (random() < 0.5 ? 1 : -1);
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
        // spent: the hands lie flung out, then pat about for a hold and heave
        const v = T - w - air,
          e = smooth(0.55, 0.8, v) * (1 - smooth(1.2, 1.35, v));
        spread = lerp(1.18, 1, smooth(0.7, 1.3, v));
        paw = n => [0, 0.3 * e * max(0, sin(v * 13 + n * 2.4)), 0];
        twist = 0.1 * e * sin(v * 8);
        pit = -0.16 * smooth(1.25, 1.5, v) * (1 - smooth(1.6, 1.8, v));
        if (T > w + air + 1.8) this.done(rnd(0.7, 1.2));
      }
    } else if (HER_ACTS[S]) {
      // what else it knows is in hermit_ways.js
      const o = HER_ACTS[S].call(this, { T, d, p, dt, t, at, fw }) || {};
      ({ mx, mz, hT, curl, pit, rol, tip, k, slack, twist, spread, paw } = { mx, mz, hT, curl, pit, rol, tip, k, slack, twist, spread, paw, ...o });
    } else if (S === 'open') {
      // stunned: it reels about on its hands, tries to get up, and cannot
      const e = 1 - smooth(this.dur - 0.7, this.dur, T),
        w = (T * 0.62) % 1,
        up = smooth(0.35, 0.6, w) * (1 - smooth(0.62, 0.74, w)) * e;
      hT = -0.42 + 0.17 * up;
      pit = 0.46 - 0.1 * up + 0.05 * sin(T * 2.6);
      rol = 0.15 * sin(T * 1.9) * e;
      twist = 0.16 * sin(T * 1.45 + 1) * e;
      spread = 1.1;
      paw = (n, sd, al, fore) => (fore ? [0.12 * e, e * 0.34 * max(0, sin(T * 3.9 + (sd > 0 ? 0 : 2.4))), 0.1 * e] : null);
      tip = at(2.3 + 0.08 * sin(t * 5), 0.2, 0.25 * sin(t * 1.7));
      k = 5;
      if (T > this.dur) {
        this.set('hunt');
        this.cool = 0.8;
      }
    } else if (S === 'spit') {
      const e = smooth(0.2, 0.4, T) * (1 - smooth(1.0, 1.3, T));
      hT = -0.4;
      pit = 0.42 + sin(T * 40) * 0.05 * e;
      twist = sin(T * 33) * 0.07 * e;
      paw = (n, sd, al, fore) => (fore ? [-0.1 * e, e * (0.45 + 0.15 * sin(T * 21 + n)), 0.3 * e] : null);
      tip = at(2.35, 0.34, 0);
      k = 8;
      if (T > this.dur) {
        this.set('hunt');
        this.cool = 1.2;
      }
    } else if (S === 'die') {
      this.deadT += dt;
      const u = this.deadT;
      // it staggers, its hands go from under it, and the bell comes down on its rim, teeters, and rolls over on its side
      const side = this.ev.side || (this.ev.side = random() < 0.5 ? 1 : -1),
        over = smooth(1.15, 1.75, u);
      hT = u < 0.45 ? 0.12 * sin(PI * sat(u / 0.45)) : lerp(-0.98, -0.24, over);
      pit = -0.2 * sin(PI * sat(u / 0.55)) + 0.22 * smooth(0.5, 0.95, u) * (1 - over);
      rol = side * (-0.22 * smooth(0.6, 1.0, u) * (1 - smooth(1.0, 1.2, u)) + 1.68 * over + 0.1 * sin(5 * max(0, u - 1.75)) * exp(-2.2 * max(0, u - 1.75)));
      twist = 0.3 * side * smooth(1.2, 2.4, u);
      slack = u > 0.5;
      this.fall = 0;
      // and what is left of it draws up, as spiders do
      this.shut = smooth(1.7, 2.7, u);
      tip = at(1.7, 0.12, -0.6 * side);
      k = 3;
      if (u > 0.8 && !this.ev.f) {
        this.ev.f = 1;
        Impact.land(this.pos, 4, { r: 1.2, snd: 'bellSlam', c: [0.5, 0.42, 0.25] });
        this.toll(1.4);
      }
      if (u > 1.7 && !this.ev.o) {
        this.ev.o = 1;
        const q = at(0, 0, -1.1 * side);
        Impact.land(q, 5, { r: 1.3, snd: 'bellSlam', c: [0.5, 0.42, 0.25] });
        Snd.play('bell', { p: q, r: 0.6, v: 0.9 });
        G.shake(0.3);
      }
      this.disv = smooth(2.5, 4.8, u);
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
      const pd = hyp(p.pos[0] - q[0], p.pos[2] - q[2]);
      if (!this.ringHit && abs(pd - this.ringR) < 0.42 && this.ringR < 9.5) {
        const r = p.takeHit({ dmg: 20, kind: 'heavy', foe: this, from: q });
        if (r === 'hit') this.ringHit = 1;
      }
      if (this.ringR >= 13) A[i + 3] = 0;
    }
    this.solve(dt, hT, pit, rol, curl, tip, k, slack, twist, spread, paw);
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
    if (s !== 'slam') Snd.play('hermitWind', { p: this.pos, v: 0.8 }); // before the leap it takes a longer one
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
  // Its shoulders sit under the rim of the bell, so an arm has to come out beneath it, whether the bell stands high, lies on the ground or tips over. The
  // elbow is carried high as long as that is so. When it is not, it is turned down and back until the arm is clear, and in the end lies flat on the floor.
  // Where its elbow points, then: S, W shoulder and wrist, up where it would like to have it, base, qb the bell. All of it is worked out as the bell sees it
  crook(l, S, W, up, base, qb, dt) {
    // (asked for six arms in every frame, and `cut` up to thirty times for each: in lists of its own)
    const q = qconjTo(HR6_Q, qb),
      s = vaddTo(HR6_S, HER_PIV, qrotTo(HR6_S, q, vsubTo(HR6_S, vsubTo(HR6_S, S, base), HER_PIV))),
      w = vaddTo(HR6_W, HER_PIV, qrotTo(HR6_W, q, vsubTo(HR6_W, vsubTo(HR6_W, W, base), HER_PIV))),
      far = vdist(s, w),
      len = clamp(far, abs(l.l1 - l.l2) + 0.02, l.l1 + l.l2 - 0.02),
      d = vmulTo(HR6_D, vsubTo(HR6_D, w, s), 1 / max(far, 1e-4)),
      a = (l.l1 * l.l1 - l.l2 * l.l2 + len * len) / (2 * len),
      h = sqrt(max(0, l.l1 * l.l1 - a * a)),
      u0 = qrotTo(HR6_U, q, up),
      u = vnormTo(HR6_U, vsubTo(HR6_U, u0, vmulTo(HR6_V, d, vdot(u0, d)))),
      v = vmulTo(HR6_V, vcrossTo(HR6_V, d, u), sin(l.a) > 0 ? -1 : 1),
      c = vmadTo(HR6_C, s, d, a),
      // how high above the rim an arm bent that way goes through the wall
      cut = f => {
        const e = HR6_E,
          k = cos(f) * h,
          m = sin(f) * h;
        for (let i = 0; i < 3; i++) e[i] = c[i] + (u[i] * k + v[i] * m);
        return max(HER_RIM.out(s, e, w) - HER_RIM.y, 0);
      };
    // in the leap it hangs down before it has to, or the fall is over before it is there
    const was = l.crook || 0;
    let best = l.air && !this.dead ? (was < 0 ? -2.3 : 2.3) : 0;
    if (cut(best) > 0.09) {
      // either way round, as far as it has to; rather the way it bends already
      const turn = way => {
          let f = 0,
            least = 9;
          for (let i = 1; i <= 15; i++) {
            const y = cut((way * i * PI) / 15);
            if (y < least - 1e-3) {
              least = y;
              f = (way * i * PI) / 15;
            }
            if (y <= 0.09) break;
          }
          return [f, max(least - 0.09, 0) * 4 + 0.35 * abs(f) + abs(wrapA(f - was))];
        },
        x = turn(1),
        y = turn(-1);
      best = x[1] <= y[1] ? x[0] : y[0];
    }
    l.crook = l.crook === undefined ? best : dampA(l.crook, best, 18, dt);
    return qrotTo(HR6_E, qb, vaddTo(HR6_E, vmulTo(HR6_U, u, cos(l.crook)), vmulTo(HR6_V, v, sin(l.crook))));
  }
  solve(dt, hT, pit, rol, curl, tip, k, slack, twist, spread, paw) {
    // it leans on the hands that are down, and droops toward the ones that are not
    pit += this.sag[0];
    rol += this.sag[1];
    this.sag[0] = this.sag[1] = 0;
    this.spread = damp(this.spread, spread, 9, dt);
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
    spring(this.ty, twist, 11, 0.5, dt);
    const tk = (this.tollK || 0) * 0.02,
      wob = [sin(G.time * 31) * tk, cos(G.time * 27) * tk];
    const base = [this.pos[0], this.pos[1] + this.h + this.jump, this.pos[2]],
      qy = qaxis(0, 1, 0, this.yaw),
      qb = qmul(
        qaxis(0, 1, 0, this.yaw + this.ty.x),
        qmul(qaxis(1, 0, 0, this.tx.x + wob[0] + sin(G.time * 1.1) * 0.02), qaxis(0, 0, 1, this.tz.x + wob[1] + cos(G.time * 0.9) * 0.02)),
      );
    const P = this.P,
      Rr = this.R,
      B = this.b,
      // a point of the bell, as it was cast, where it is now: into o
      bwTo = (o, v) => vaddTo(o, base, vaddTo(o, HER_PIV, qrotTo(o, qb, vsubTo(o, v, HER_PIV)))),
      bw = v => bwTo([0, 0, 0], v);
    P[0] = this.pos.slice();
    Rr[0] = qy;
    P[1] = bw(B[1]);
    Rr[1] = qb;
    const spd = hyp(this.v[0], this.v[1]);
    let stepping = 0;
    for (const l of this.legs) if (l.t < 1) stepping++;
    const M = this.mine || ownOf(this); // its bones are written in place
    this.legs.forEach((l, n) => {
      const a = l.a + this.yaw,
        R0 = (1.98 + 0.1 * (n & 1)) * this.spread,
        rest = vset(HR6_REST, this.pos[0] + sin(a) * R0 + this.v[0] * 0.28, 0, this.pos[2] + cos(a) * R0 + this.v[1] * 0.28);
      if (!l.f) {
        l.f = rest.slice();
        l.f[1] = World.height(rest[0], rest[2]);
        l.yaw = this.yaw;
      }
      if (slack || this.jump > 0.1) {
        // going up the hands trail below it, close together; coming down they are flung wide first and then up under the rim, and the air holds them there
        const f = this.fall || 0,
          o = lerp(0.8 + 0.14 * (n & 1), 2.35, smooth(0, 0.55, f)),
          q = [this.pos[0] + sin(a) * o, max(this.pos[1] + 0.1, base[1] + lerp(-1.12 - 0.2 * (n & 1), 1.12, smooth(0.35, 1, f))), this.pos[2] + cos(a) * o];
        if (this.dead) {
          const c = lerp(1.12, 0.62, this.shut || 0),
            x = this.pos[0] + sin(a) * R0 * c,
            z = this.pos[2] + cos(a) * R0 * c;
          l.f = vlerp(l.f, [x, World.height(x, z) + 0.12 * (this.shut || 0), z], 1 - exp(-(3 + (n % 3)) * dt));
        } else l.f = vlerp(l.f, q, 1 - exp(-15 * dt));
        l.t = 1;
        l.air = 1;
      } else {
        if (l.air) {
          l.air = 0;
          l.from = l.f.slice();
          l.to = [rest[0], World.height(rest[0], rest[2]), rest[2]];
          l.t = 0.6;
        }
        const e = hyp(rest[0] - l.f[0], rest[2] - l.f[2]),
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
          vlerpTo(l.f, l.from, l.to, s);
          l.f[1] += sin(PI * u) * 0.46;
          this.sag[0] += cos(l.a) * 0.06 * sin(PI * u);
          this.sag[1] -= sin(l.a) * 0.06 * sin(PI * u);
          if (u >= 1) this.hs.v -= 0.22;
          l.yaw = lerp(l.y0 === undefined ? this.yaw : l.y0, l.y0 === undefined ? this.yaw : l.y0 + wrapA(this.yaw - l.y0), s);
          if (l.t >= 1 && this.state !== 'sleep') {
            const w = World.height(l.f[0], l.f[2]) < -0.01;
            Snd.play(w ? 'stepWet' : 'handSlap', { p: l.f, v: 0.5, r: rnd(0.75, 0.95) });
            w ? FX.splash([l.f[0], 0, l.f[2]], 0.4, 6) : FX.dust(l.f, 2, 0.3);
          }
        }
      }
      const sW = bwTo(M.P[l.i], B[l.i]),
        up = vnormTo(HR6_UP, vaddTo(HR6_UP, vmulTo(HR6_UP, vset(HR6_UP, sin(a), 0, cos(a)), 0.75), V_UP)),
        W = vaddTo(M.P[l.i + 2], l.f, vset(HR6_E, sin(a) * -0.06, l.wy, cos(a) * -0.06));
      const sd = sin(l.a) > 0 ? 1 : -1,
        g = (!this.dead && !slack && paw && paw(n, sd, cos(l.a), this.fore.includes(n))) || null;
      l.sting = max(0, (l.sting || 0) - dt * 2.6);
      const st = l.sting && !this.dead ? sin(PI * l.sting) : 0;
      for (let i = 0; i < 3; i++) l.paw[i] = damp(l.paw[i], g ? g[i] : 0, 13, dt);
      const up1 = l.paw[1] + st * 0.5,
        out = l.paw[2] - st * 0.25;
      W[0] += sin(this.yaw) * l.paw[0] + sin(a) * out;
      W[1] += up1;
      W[2] += cos(this.yaw) * l.paw[0] + cos(a) * out;
      if (this.lost['arm' + n] && !this.dead) {
        const q = G.time * 4.3 + n * 2.1;
        W[0] = lerp(W[0], sW[0] + sin(a) * 0.9, 0.7) + sin(q) * 0.1;
        W[1] += 0.55 + 0.16 * sin(q * 1.7) + 0.1 * sin(q * 0.6);
        W[2] = lerp(W[2], sW[2] + cos(a) * 0.9, 0.7) + cos(q * 1.2) * 0.1;
      }
      const w2 = Humanoid.prototype.ik.call(this, sW, W, l.l1, l.l2, this.crook(l, sW, W, up, base, qb, dt), l.rig, l.i, l.i + 1);
      P[l.i + 2] = w2;
      const hy = l.air || this.dead ? this.yaw : l.yaw;
      const nods = l.air ? 0.5 : l.t < 1 ? sin(PI * l.t) * 0.55 : up1 > 0.02 ? min(1, up1 * 1.1) : null,
        flat = qaxisTo(M.R[l.i + 2], 0, 1, 0, hy);
      Rr[l.i + 2] = nods === null ? flat : qmulTo(flat, flat, qaxisTo(HR6_Q, cos(l.a), 0, -sin(l.a), nods));
      // a wrist bends so far and no further. In the leap the arms fly up past their hands, and then those go with them
      const wr = qmulTo(HR6_Q, qconjTo(HR6_Q, Rr[l.i + 1]), Rr[l.i + 2]),
        bent = 2 * acos(min(1, abs(wr[3])));
      if (bent > 1.35) Rr[l.i + 2] = qslerp(Rr[l.i + 1], Rr[l.i + 2], 1.35 / bent);
    });
    // tongue: pulled along an arc to its aim point
    const root = bw([0, 1.18, 0.16]),
      dir = vnorm(qrot(qb, [0, -0.25, 1]));
    let tg = null;
    if (curl > 0.5 || !tip) {
      const c = bw([0.3, 0.8, 0.55]);
      tg = i => vlerpTo(HR6_E, root, vaddTo(HR6_E, c, vset(HR6_E, sin(i * 1.5) * 0.28, -0.05 * i * 0.3, cos(i * 1.5) * 0.28)), min(1, i / 2.5));
    } else {
      const mid = vadd(vlerp(root, tip, 0.5), [0, tip[1] > 2 ? 0.9 : 0.28, 0]),
        L = vdist(root, tip);
      void L;
      tg = i => {
        const u = i / 7,
          a = vlerpTo(HR6_S, root, mid, u),
          b = vlerpTo(HR6_W, mid, tip, u);
        return vlerpTo(HR6_E, a, b, u);
      };
    }
    this.tong.step(dt, root, dir, tg, k, this.pos[1], -3, 3);
    this.tong.frames([0, -1, 0], (i, q, p) => {
      P[20 + i] = p;
      Rr[20 + i] = qmulTo(M.R[20 + i], q, HER_LIE);
    });
    // all the flesh under the rim hangs on the first of them: it sits in the bell, and rolls over with the bell when he falls
    P[20] = bw(B[20]);
    Rr[20] = qb;
    for (let i = 0; i < this.n; i++) R.setBone(this.row, i, Rr[i], P[i], B[i]);
    for (const f of this.cf) {
      f.p = bwTo(f.at || (f.at = [0, 0, 0]), f.b);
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

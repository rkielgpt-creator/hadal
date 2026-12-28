// ───────────────────────── the player: what each button does, the rules of a fight, and how it feels ─────────────────────────
// Buttons arrive as press('atk' | 'heavy' | 'roll' | 'flare' | 'heal' | 'cast' | 'shove') and wait a moment for their turn.
// Moves are clips (clips.js) with their timing beside them; which move comes next depends on what he was doing. docs/HERO.md has the table.
const HWAIT = { atk: 0.4, heavy: 0.42, roll: 0.34, back: 0.34, flare: 0.28, cast: 0.4, shove: 0.35, heal: 0.55 };
// a value that eases through [time, value] marks
const heroCurve = (k, t) => {
  if (t <= k[0][0]) return k[0][1];
  for (let i = 0; i + 1 < k.length; i++)
    if (t < k[i + 1][0]) {
      const u = (t - k[i][0]) / (k[i + 1][0] - k[i][0]);
      return lerp(k[i][1], k[i + 1][1], k.length === 2 || i === 0 ? u * u * (2 - u) : i === k.length - 2 ? u * (2 - u) : u);
    }
  return k[k.length - 1][1];
};
class Player {
  constructor(assets) {
    Growth.link();
    this.body = new HeroBody(assets, 0);
    this.rig = this.body.rig;
    this.body.groundAt = (x, z) => World.height(x, z);
    this.mo = new HeroMotion(this.body);
    this.mo.steps.on = (k, v) => this.step(k, v);
    this.mo.heft.on = () => Snd.play('armor', { p: this.pos, v: 0.4, r: rnd(0.8, 0.92) }); // the anchor comes down on his shoulder
    this.mo.onBreath = (e, hurt) => Snd.breath(this.rig.P[5], e, hurt, e > 0.5 ? rnd(0.94, 1.06) : 1);
    this.r = 0.36;
    this.trail = new Trail({ life: 0.2, c: [0.75, 1.35, 1.4], c2: [0.06, 0.3, 0.36] });
    this.wake = null; // how strongly the blade leaves one in this frame
    FX.trails.push(this.trail);
    this.cast = new Cast(this);
    this.row = 1;
    this.low = 1;
    this.reset([0, 0, 0], 0, 'kneel');
  }
  get mods() {
    return Growth.m;
  }
  get maxHp() {
    return round(100 * Growth.m.hp);
  }
  get maxFlask() {
    return 3 + Growth.m.flask;
  }
  reset(p, yaw, st = 'move') {
    this.pos = [p[0], World.height(p[0], p[2]), p[2]];
    this.yaw = yaw;
    this.yv = 0;
    this.v = [0, 0];
    this.hp = this.maxHp;
    this.st = 100;
    this.flask = this.maxFlask;
    this.stT = 0;
    this.faltered = -9;
    this.state = 'move';
    this.clip = null;
    this.ct = 0;
    this.last = null;
    this.comboT = 0;
    this.buf = null;
    this.lock = null;
    this.dead = false;
    this.mired = null; // { by, k }: something round his legs. He walks at 1 - k of his pace and cannot run. Whoever put it there takes it off again
    this.inv = 0;
    this.heat = 0;
    this.charge = 0;
    this.healT = 0;
    this.ghost = this.maxHp;
    this.hurtT = 0;
    this.lampK = 1;
    this.flareK = 0;
    this.sp = 0;
    this.gone = 0;
    Answer.clear();
    this.wary = 0;
    this.fallV = 0;
    this.airY = 0;
    this.bite = 0;
    this.piv = 0;
    this.turnT = 0;
    this.push = 0;
    this.want = 0;
    this.dir = yaw;
    this.look = null;
    this.lookT = 0;
    this.row = 1;
    this.ev = {};
    this.hits = new Set();
    this.mo.reset();
    this.cast.drop();
    this.held = null;
    this.body.hang.d = null;
    this.body.fresh = 1;
    this.body.swordFree = null;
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
  // ───── moves
  // as: another clip that plays the same move. Rules go by the name of the move, the body by the clip
  start(name, w = 16, as = name) {
    if (!HC[name]) return null;
    // a blow that was broken off before it came
    if (this.clip && this.clip.win && this.ct < this.clip.win[this.clip.win.length - 1][0]) Snd.broke(this.pos);
    const c = (this.clip = HC[as] || HC[name]);
    this.state = name;
    this.ct = 0;
    this.rootL = 0;
    this.wi = -1;
    this.mo.blend.switch(w);
    this.hits = new Set();
    this.ev = {};
    this.buf = null;
    this.moveYaw = this.rollTurn = this.yaw;
    this.warp = 1;
    this.bite = 0;
    this.lastA = this.lastB = null;
    this.spinL = 0;
    this.key = (this.key || 0) + 1;
    if (c.stam) {
      this.st = max(-18, this.st - c.stam * this.mods.stam);
      this.stT = 0.5;
    }
    if (c.atk) this.wary = 4;
    return c;
  }
  stop(w = 11) {
    this.state = 'move';
    this.clip = null;
    this.charge = 0;
    this.mo.blend.switch(w);
  }
  press(a) {
    if (this.held) {
      // every button is a struggle
      this.held.k++;
      this.held.push = 1;
      this.mo.shove(rnd(-3, 3), rnd(-5, 5), rnd(-3, 3));
      Snd.play('armor', { p: this.pos, v: 0.4, r: rnd(1, 1.3) });
      return;
    }
    this.buf = { a, t: G.time };
  }
  // something has hold of him. at() → where his chest is; yaw() or a number, optional; dur: longest it can last; need: presses that break it;
  // onFree(broke) when it ends. release() ends it early
  hold(o) {
    if (this.dead || this.held) return false;
    this.cast.drop();
    this.lockHeld = this.lock;
    this.held = { need: 9, dur: 3, ...o, t: 0, k: 0, push: 0 };
    this.start('held', 12);
    this.inv = 0;
    return true;
  }
  release(broke = false) {
    const h = this.held;
    if (!h) return;
    this.held = null;
    if (h.onFree) h.onFree(broke);
    if (this.dead) return;
    this.inv = max(this.inv, 0.5);
    if (this.pos[1] - World.height(this.pos[0], this.pos[2]) > 0.3) this.fallOff(broke ? 1.5 : 0);
    else this.start('stagger', 14);
  }
  // may button a interrupt what is happening now?
  can(a) {
    if (this.dead) return false;
    if (this.held) return false;
    const s = this.state,
      c = this.clip,
      t = this.ct,
      blow = a === 'atk' || a === 'heavy' || a === 'shove' || a === 'cast';
    if (s === 'move') return true;
    if (!c) return false;
    if (s === 'fall') return (a === 'atk' || a === 'heavy') && !this.ev.plunge;
    if (this.cast.on) return this.cast.can(a);
    if (c.atk) {
      if (blow) return t >= (c.chain || c.cancel);
      // a blow may be thought better of in its first instant, and rolled out of a little before it is over
      if (a === 'roll') return t >= min(c.cancel, (c.chain || 9) + 0.05) || (t < 0.1 && !c.ripo);
      return t >= c.cancel;
    }
    if (s === 'roll' || s === 'back') return t >= (blow ? c.cancel - 0.08 : c.cancel);
    if (s === 'flare') return t >= (a === 'atk' ? 0.2 : c.cancel);
    return c.cancel !== undefined && t >= c.cancel;
  }
  // which blow answers this button, given what came before it
  pick(a) {
    const s = this.state,
      heavy = a === 'heavy',
      run = s === 'move' && this.sp > 4.7;
    let n = null;
    if (a === 'shove') return 'SH';
    if (s === 'flare') return heavy ? 'H1' : 'SH';
    if (s === 'roll') n = heavy ? 'RH' : 'RO';
    else if (s === 'back') n = heavy ? 'H1' : 'BA';
    else if (run) n = heavy ? 'RH' : 'RA';
    else {
      const c = this.clip && this.clip.atk ? this.clip : this.comboT > 0 ? this.last : null;
      n = c && c.next ? c.next[a] : heavy ? 'H1' : 'L1';
    }
    if (n === 'L3' && HC.L3w && this.crowd() > 1) n = 'L3w';
    return HC[n] ? n : heavy ? 'H1' : 'L1';
  }
  crowd() {
    let n = 0;
    for (const f of G.foes) if (!f.dead && !f.dormant && f.state !== 'sleep' && dist2(f.pos, this.pos) < 3.1 + f.r) n++;
    return n;
  }
  tryBuffered(I) {
    const b = this.buf;
    if (!b) return;
    const left = (HWAIT[b.a] || 0.4) - (G.time - b.t);
    if (left < 0) {
      this.buf = null;
      return;
    }
    if (!this.can(b.a)) return;
    if (this.st <= 0 && b.a !== 'heal') {
      // will he have the strength for it before the wish is over?
      if (max(0, this.stT) - this.st / (46 * this.mods.regen) > left) this.falters();
      return;
    }
    const a = b.a;
    if (this.cast.on) {
      this.cast.press(a, I);
      this.buf = null;
      return;
    }
    if (this.state === 'fall') {
      this.ev.plunge = 1;
      this.aim(I);
      const k = this.airY;
      this.start('PLa', 12);
      this.airY = k;
      return;
    }
    if (a === 'atk' || a === 'heavy') {
      const o = this.openFoe();
      if (o) {
        this.riposte(o);
        return;
      }
      const n = this.pick(a);
      this.aim(I, HC[n].reach);
      this.begin(n, I);
    } else if (a === 'shove') {
      this.aim(I, 0.4);
      this.begin('SH', I);
    } else if (a === 'roll') {
      this.last = null;
      if (I.mag > 0.2) {
        this.start('roll', 18, (this.over = !this.over) ? 'roll' : 'rollL');
        this.moveYaw = this.rollTurn = I.yaw;
      } else this.start('back', 18);
      Snd.play('roll', { p: this.pos });
      Snd.play('clothSnap', { p: this.pos, v: 0.6 });
    } else if (a === 'flare') {
      this.aim(I, 1);
      this.start('flare', 22);
      this.last = null;
      Growth.fire('flare');
      Dark.pressed(this, I);
    } else if (a === 'cast') {
      this.cast.begin(I);
    } else if (a === 'heal') {
      if (this.flask > 0) this.start('drink', 10);
      else {
        this.buf = null;
        UI.deny();
        Snd.play('deny', { v: 0.5 });
      }
    }
  }
  // he means to, and has nothing left to do it with: the anchor comes up a hand's breadth and sinks back
  falters() {
    this.buf = null;
    if (abs(G.time - this.faltered) < 1.1) return;
    this.faltered = G.time;
    this.mo.shove(1.8, 0);
    UI.deny();
    Snd.play('strain', { p: this.pos });
  }
  begin(n, I) {
    const c = HC[n],
      from = this.state;
    this.start(n, c.blend || (from === 'move' ? 17 : 15));
    this.last = c;
    this.comboT = 0;
    if (c.hold) this.charge = 0;
    // reach: stretch or shorten the step so that the blow lands where it should
    const f = this.aimF || this.aimB;
    if (f && c.root && c.hit) {
      const w = c.win[0],
        run = c.rootAt((w[0] + w[1]) * 0.5),
        low = this.aimB && c.heavy ? min(1, this.aimB.low) : 0, // to bring the blade down on what lies before his feet he steps back
        gap = dist2(this.pos, f.pos) - f.r - (c.reach || 0.9) - 0.45 * low;
      if (run > 0.15) this.warp = clamp(gap / run, 0.12 - 0.8 * low, c.stretch || 1.65);
    }
  }
  openFoe() {
    let best = null,
      bd = 1e9;
    for (const f of G.foes) {
      if (!(f.open > 0) || f.dead) continue;
      // one that cannot be turned round is finished where its heart is, so that is where he has to be
      const still = f.coup && f.coup.still,
        at = still ? f.vital() : f.pos,
        d = dist2(at, this.pos);
      if (d < (still ? f.coup.far + 1.9 : f.ripR + 0.95) && d < bd && abs(wrapA(yawOf(this.pos, at) - this.yaw)) < 1.7) {
        bd = d;
        best = f;
      }
    }
    return best;
  }
  // who is this blow for? The one he is locked to; otherwise whoever the stick, or his own shoulders, point at
  aim(I, reach = 1) {
    let y = null,
      best = null;
    if (this.lock && !this.lock.dead) best = this.lock;
    else {
      if (I.mag > 0.25) y = I.yaw;
      let bs = 1e9;
      for (const f of G.foes) {
        if (f.dead || f.dormant) continue;
        const d = dist2(f.pos, this.pos) - f.r;
        if (d > 4.6 + reach) continue;
        const a = abs(wrapA(yawOf(this.pos, f.pos) - (y === null ? this.yaw : y)));
        if (a > (y === null ? 1.25 : 1.0)) continue;
        const s = d + a * 2.4 - (f === this.aimF ? 0.7 : 0);
        if (s < bs) {
          bs = s;
          best = f;
        }
      }
    }
    this.aimF = best;
    this.aimB = best ? null : Break.before(this, y, reach); // nobody is there: something that breaks, if it stands before him
    this.aimYaw = best ? this.lead(best) : this.aimB ? yawOf(this.pos, this.aimB.pos) : y;
  }
  lead(f) {
    const v = f.v || [0, 0];
    return yawOf(this.pos, [f.pos[0] + v[0] * 0.16, 0, f.pos[2] + v[1] * 0.16]);
  }
  // the end of a staggered foe: the way it asks for (Foe.coup), or chosen by its size and by which side of it he stands
  riposte(f) {
    const own = f.coup || {},
      heart = f.vital(),
      at = own.still ? heart : f.pos,
      y = yawOf(this.pos, at),
      side = abs(wrapA(yawOf(f.pos, this.pos) - f.yaw)),
      big = f.heft !== undefined ? f.heft > 0 : f.r > 0.6,
      n = own.by || (big ? 'ripoB' : side > 1.05 ? 'ripoS' : 'ripo'),
      // never the same finish twice running
      by = this.lastRipo && this.lastRipo[n] === n ? { ripo: 'ripoK', ripoS: 'ripoT', ripoB: 'ripoC', ripoD: 'ripoE' }[n] : n,
      c = HC[by];
    (this.lastRipo = this.lastRipo || {})[n] = by;
    const was = this.yaw;
    this.yaw = y; // what follows asks how he will stand
    this.start(n, 18, by);
    this.last = null;
    this.rf = f;
    let d = f.ripR * (c.near || 1);
    if (own.far) {
      // so that he stands that far from its heart when the blade goes in. It turns to him first, if it can be turned
      d = own.far + c.rootAt(c.stab) - c.rootAt(0.22);
      if (!own.still) d += (heart[0] - f.pos[0]) * sin(f.yaw) + (heart[2] - f.pos[2]) * cos(f.yaw);
    }
    this.snap = { a: this.pos.slice(), b: [at[0] - sin(y) * d, 0, at[2] - cos(y) * d], t: 0 };
    f.onRiposte(this);
    G.cineRiposte(f, c);
    if (G.rc) G.rc.d = max(1.4, c.dur);
    Bus.emit('riposte', { foe: f });
    Snd.play('ripoStart', { p: this.pos });
    this.inv = c.dur + 0.5;
    // and he turns to it, quickly, while he steps in
    this.yaw = was;
    this.turnTowards(y, 0.3);
  }
  // where the blade has to go, and how much his pose is bent to take it there: all of it from the thrust until it comes out again (HeroMotion.drive)
  into(c) {
    const f = this.rf,
      k = smooth(c.stab - 0.14, c.stab - 0.015, this.ct) * (1 - smooth(c.rip - 0.03, c.rip + 0.1, this.ct));
    if (!f || k <= 0) return null;
    const o = this.into_ || (this.into_ = {});
    o.p = f.vital();
    o.k = k;
    o.near = (f.coup && f.coup.near) || 0.3;
    return o;
  }
  // ───── each frame
  update(dt, I) {
    const M = this.mods;
    this.t = G.time;
    this.x0 = this.pos[0]; // where he was a frame ago
    this.z0 = this.pos[2];
    this.inv = max(0, this.inv - dt);
    this.stT -= dt;
    this.comboT -= dt;
    this.wary = max(0, this.wary - dt);
    this.heat = max(0, this.heat - dt);
    this.hurtT = max(0, this.hurtT - dt);
    const c0 = this.clip;
    if (this.stT <= 0 && !(c0 && c0.heavy)) this.st = min(100, this.st + (this.state === 'drink' ? 22 : 46) * M.regen * dt);
    const owed = Answer.hold(this, dt); // what striking back would return
    this.ghost = this.ghost > owed ? max(owed, this.ghost - (this.hurtT > 0 ? 0 : 38) * dt) : owed;
    if (this.healT > 0) {
      const d = min(this.healT, 80 * dt);
      this.healT -= d;
      this.hp = min(this.maxHp, this.hp + d);
    }
    this.tryBuffered(I);
    this.travel(dt, I);
    if (this.cast.on) this.cast.step(dt, I);
    if (this.clip) this.runClip(this.clip, dt, I);
    this.settleGround(dt);
    this.present(dt, I);
    Growth.fire('frame', { dt });
  }
  travel(dt, I) {
    const st = this.state,
      free = st === 'move',
      slow = this.clip && this.clip.walk,
      lk = this.lock && !this.lock.dead ? this.lock : null,
      hp = this.hp / this.maxHp,
      weak = 1 - 0.2 * smooth(0.32, 0.16, hp) * (1 - smooth(4, 5, this.sp));
    let want = 0,
      face = this.yaw;
    const sprint = free && I.run && I.mag > 0.5 && this.st > 0 && !this.mired;
    this.dash = sprint;
    if ((free || slow) && I.mag > 0.12) {
      want = slow
        ? slow
        : sprint
          ? 6.0
          : lk
            ? lerp(1.4, 3.3, smooth(0.3, 0.9, I.mag))
            : I.mag < 0.55
              ? lerp(1.15, 1.85, (I.mag - 0.12) / 0.43)
              : lerp(3.7, 4.4, smooth(0.55, 0.92, I.mag));
      if (Dark.on && !sprint) want = min(want, DARK.creep);
      want *= weak * this.mods.speed * (this.mired ? 1 - this.mired.k : 1);
      this.dir = I.yaw;
    }
    if (sprint) {
      this.st -= 11 * this.mods.stam * dt;
      this.stT = 0.25;
      if (this.st <= 0) this.st = -10;
    }
    const s = hypot(this.v[0], this.v[1]);
    // turning round at a run: plant, let the weight go past, come out of it the other way
    if (free && want > 2.5 && s > 3.4 && this.piv <= 0 && abs(wrapA(atan2(this.v[0], this.v[1]) - this.dir)) > 1.95) {
      this.piv = lerp(0.13, 0.2, smooth(3.4, 6, s));
      this.skid(s);
    }
    this.push = want > 0 ? min(1, this.push + dt / 0.16) : 0;
    let k = want > 0 ? lerp(5.5, sprint ? 8 : 10.5, this.push) : s > 4.9 ? 5.2 : s > 2.6 ? 8 : 12,
      tx = sin(this.dir) * want,
      tz = cos(this.dir) * want;
    if (this.piv > 0) {
      this.piv -= dt;
      tx *= 0.12;
      tz *= 0.12;
      k = 13;
    }
    if (!free && !slow) {
      tx = tz = 0;
      k = 14;
      want = 0;
    }
    if (free && this.want > 4.9 && want === 0 && s > 5) this.skid(s);
    this.v[0] = damp(this.v[0], tx, k, dt);
    this.v[1] = damp(this.v[1], tz, k, dt);
    this.want = want;
    if (free || slow) {
      if (lk && !sprint) face = yawOf(this.pos, lk.pos);
      else if (want > 0) {
        face = this.dir;
        if (free) this.turnT = 0; // he has thought better of it
      } else if (free && this.turnT > 0) {
        this.turnT -= dt;
        face = this.turnY;
      }
      const r = lk && !sprint ? 12 : lerp(10.5, 6.5, smooth(3, 6, s)) * (this.piv > 0 ? 1.7 : 1);
      this.turnTo(face, r, dt);
    }
    this.sp = hypot(this.v[0], this.v[1]);
  }
  // comes round like something with weight: a frame or two to get going, a top speed (cap, radians a second), no jump at the start
  turnTo(y, r, dt, cap = 17) {
    this.yv = damp(this.yv || 0, clamp(wrapA(y - this.yaw) * r, -cap, cap), 42, dt);
    this.yaw = wrapA(this.yaw + this.yv * dt);
  }
  // he turns to something, standing: s seconds at the most
  turnTowards(y, s = 0.5) {
    this.turnY = y;
    this.turnT = s;
  }
  skid(s) {
    const g = World.height(this.pos[0], this.pos[2]);
    Snd.play('skid', { p: this.pos, v: 0.35 + s * 0.08 });
    if (g < -0.005) FX.splash([this.pos[0], 0, this.pos[2]], 0.5, 9);
    else FX.dust(vmad(this.pos, dirY(atan2(this.v[0], this.v[1])), 0.3), 7, 0.5);
  }
  // walls, other bodies, and the floor, which may not be there
  settleGround(dt) {
    const h0 = this.held;
    if (h0) {
      h0.t += dt;
      h0.push = damp(h0.push, 0, 6, dt);
      const a = h0.at(),
        y = typeof h0.yaw === 'function' ? h0.yaw() : h0.yaw;
      this.pos[0] = damp(this.pos[0], a[0], 24, dt);
      this.pos[1] = damp(this.pos[1], a[1] - 1.3, 24, dt);
      this.pos[2] = damp(this.pos[2], a[2], 24, dt);
      if (y !== undefined) this.yaw = dampA(this.yaw, y, 14, dt);
      this.v[0] = this.v[1] = 0;
      if (h0.k >= h0.need) this.release(true);
      else if (h0.t >= h0.dur) this.release(false);
      return;
    }
    let [nx, nz] = World.collide(this.pos[0] + this.v[0] * dt, this.pos[2] + this.v[1] * dt, this.r, G.zMin, G.zMax);
    const c = this.clip,
      went = hypot(nx - this.x0, nz - this.z0);
    if (!(c && c.ripo) && !this.cast.flying)
      for (const f of G.foes)
        if (!f.dead && !f.dormant && f.r) {
          const dx = nx - f.pos[0],
            dz = nz - f.pos[2],
            d = hypot(dx, dz),
            m = f.r + this.r;
          if (d < m && d > 1e-4) {
            // what he runs into stops him. What comes down on top of him shoves him aside, and does not put him somewhere else
            const k = min(m - d, went + 5 * dt) / d;
            nx += dx * k;
            nz += dz * k;
          }
        }
    this.pos[0] = nx;
    this.pos[2] = nz;
    // against a wall he does not go on running: his legs slow down to what he really gets on, and along it he keeps his pace
    if (this.state === 'move' && dt > 1e-4) {
      const rx = (nx - this.x0) / dt,
        rz = (nz - this.z0) / dt,
        v = this.v;
      if (hypot(rx, rz) < hypot(v[0], v[1]) * 0.75) {
        v[0] = damp(v[0], rx, 16, dt);
        v[1] = damp(v[1], rz, 16, dt);
      }
    }
    const g = World.height(nx, nz),
      st = this.state,
      air = st === 'fall' || st === 'PLa';
    if (this.cast.flying) return;
    if (air) {
      this.fallV = max(-17, this.fallV - 15 * this.mods.fall * dt * (st === 'PLa' && this.ct > 0.12 ? 1.8 : 1));
      this.pos[1] += this.fallV * dt;
      if (this.pos[1] <= g) this.touchDown(g);
    } else if (this.pos[1] - g > 0.46 && !this.dead && !(c && (c.ripo || c.root))) this.fallOff(0);
    else this.pos[1] = damp(this.pos[1], g, this.pos[1] > g ? 13 : 17, dt);
  }
  fallOff(v) {
    this.airY = this.pos[1];
    this.fallV = v;
    this.start('fall', 9);
  }
  touchDown(g) {
    const h = max(0, this.airY - g),
      hard = -this.fallV;
    this.pos[1] = g;
    this.fallV = 0;
    const plunge = this.state === 'PLa';
    if (plunge) {
      const y = this.yaw;
      this.start('PLb', 26);
      this.moveYaw = y;
      this.drop_ = h;
      this.mo.drop(2.2);
      this.slam(1 + clamp(h * 0.13, 0, 0.7), 34 + h * 11, 2.0 + this.mods.shock);
      Impact.land(this.body.blade(1.2), clamp(1.6 + h * 0.35, 1.6, 4), { snd: 'plunge', still: h < 1.5 });
      return;
    }
    if (hard > 5.5) Impact.land(this.pos, clamp(hard * 0.15, 0.7, 1.6), { snd: 'landHeavy' });
    else {
      FX.splashOrDust(this.pos, clamp(0.35 + hard * 0.06, 0.4, 1.2));
      Snd.play('landLight', { p: this.pos });
    }
    this.mo.drop(clamp(hard * 0.33, 0.8, 3));
    if (h > 7.5) this.hp = max(1, this.hp - (h - 7.5) * 9);
    if (hard > 7.4 && HC.landH) this.start('landH', 22);
    else this.stop(15);
  }
  // hand everything to the body
  present(dt, I) {
    const mo = this.mo,
      lk = this.lock && !this.lock.dead ? this.lock : null,
      hp = this.hp / this.maxHp,
      c = this.clip;
    this.lookAround(dt, lk);
    const m = this.m || (this.m = {});
    m.t = this.t;
    m.pos = this.pos;
    m.yaw = this.yaw;
    m.v = this.v;
    m.want = this.want;
    m.dir = this.dir;
    m.fight = !!(G.combat || lk || this.wary > 0);
    m.foes = !!(G.combat || lk);
    m.won = !m.shed && !m.foes && this.wary > 0 && this.wary < 3 && G.kills > (this.killed || 0);
    if (m.shed || this.wary <= 0) this.killed = G.kills; // once for each fight
    m.shed = false;
    m.hurt = this.dead ? 0 : smooth(0.36, 0.2, hp);
    m.spent = smooth(26, 6, this.st) * (this.dash ? 0 : 1);
    m.dash = this.dash && this.want > 0;
    m.effort = (1 - max(0, this.st) / 100) * 1.1 + (this.dash ? 0.4 : 0);
    m.lock = !!lk;
    m.clip = c;
    m.ct = this.ct;
    m.key = this.state + this.key;
    m.upper = c && c.walk ? smooth(0, 0.22, this.ct) * smooth(0, 0.3, c.dur - this.ct) : 0;
    m.into = c && c.ripo ? this.into(c) : null;
    m.stoop = c && c.hit && this.aimB && this.aimB.low ? (c.heavy ? 0.35 : 1) * this.aimB.low * smooth(0.02, c.win[0][0] - 0.04, this.ct) * (1 - smooth(c.win[0][1] + 0.04, c.win[0][1] + 0.3, this.ct)) : 0;
    m.busy = !!(G.cut || this.cast.on || Dark.on);
    m.dark = Dark.on && !(c && !c.walk) ? 1 : 0;
    m.low = m.dark && Dark.still >= 1 ? 1 : 0;
    this.body.cover = damp(this.body.cover, Dark.on && !this.catching ? 1 : 0, Dark.on && !this.catching ? 8 : 16, dt);
    this.body.low = this.mo.low;
    m.hear = typeof Voice !== 'undefined' && Voice.left ? Voice.left() > 0.4 : false;
    m.above = !!G.lev;
    m.look = c && !c.walk ? (c.eyes ? this.look : null) : this.look;
    m.lookW = lk ? 0.85 : 0.6;
    this.lampK = damp(this.lampK, this.dead ? 0 : Dark.on ? DARK.left : 1, this.dead ? 0.9 : 5, dt);
    this.body.lampOn = this.lampK * lerp(0.72, 1, smooth(0.05, 0.4, hp)) * this.mods.lamp + this.flareK;
    this.body.fear = this.dead ? 0 : max(smooth(0.5, 0.15, hp), this.hurtT > 0 ? 1 : 0, m.fight ? 0.35 : 0);
    this.flareK = damp(this.flareK, 0, 7, dt);
    this.body.wear(Growth.worn);
    if (this.body.end) this.body.end.hide = !(typeof Story !== 'undefined' && Story.flag && Story.flag('cut'));
    mo.frame(m, dt);
    // not before the body has moved, or the wake is always a frame behind the blade
    if (this.wake !== null) this.trail.add(this.body.blade(0.25), this.body.blade(1.3), this.wake);
    this.wake = null;
    this.shine(dt);
    if (Hooks.list.length && FX.glows) this.glints();
  }
  // places the anchor could bite give a glint when they are in reach
  glints() {
    for (const h of Hooks.list) {
      const d = dist2(h.p, this.pos);
      if (d > 15) continue;
      const near = d < this.cast.reach && abs(wrapA(yawOf(this.pos, h.p) - G.cam.yaw)) < 0.62 ? 1 : 0.35,
        k = near * smooth(15, 10, d) * (h.hot ? 1.5 + 0.7 * sin(this.t * 11) : 0.55 + 0.45 * pow(0.5 + 0.5 * sin(this.t * 2.6 + h.p[0]), 3));
      FX.glows.push({ p: h.p, s: (0.07 + 0.05 * near) * (h.hot ? 1.4 : 1), c: [2.2 * k, 1.25 * k, 0.45 * k] }, { p: h.p, s: 0.34, c: [0.3 * k, 0.17 * k, 0.06 * k], t: 6, r: this.t * 0.5 });
    }
  }
  // kneels to rest, and gets up again
  sit() {
    if (this.dead || this.state === 'kneel' || this.state === 'settle') return;
    this.start('settle', 9);
  }
  getUp() {
    if (this.state === 'kneel' || this.state === 'settle') this.start('rise', 10);
  }
  shine(dt) {
    const B0 = this.body,
      heat = max(this.heat > 0 ? min(1, this.heat) : 0, this.charge * 0.9);
    B0.sword.em = 0.05 + heat * 7 + (this.burnK || 0) * 9;
    this.burnK = damp(this.burnK || 0, 0, 5, dt);
    if (heat > 0.2 && random() < dt * 26) FX.embers(B0.blade(rnd(0.3, 1.25)), 1, 0.5);
    this.trail.c = heat > 0.15 ? [2.6, 1.35, 0.45] : [0.75, 1.35, 1.4];
    this.trail.c2 = heat > 0.15 ? [0.7, 0.18, 0.03] : [0.06, 0.3, 0.36];
    const fl = this.hurtT > 0 ? sat(this.hurtT * 3) : 0;
    B0.a.flash = fl > 0 ? [1.0, 0.22, 0.08, fl * 0.11] : null;
    B0.a.em = 5 * (0.6 + 0.4 * this.lampK) * this.lampK + 0.01;
    // the point of the anchor finds the floor
    const gap = this.rig.tipGap;
    if (!B0.swordFree && gap !== undefined && gap < 0.02 && dt > 0) {
      const q = B0.blade(1.28),
        d = this.tipL ? vdist(q, this.tipL) / dt : 0;
      if (d > 1.1 && d < 30 && random() < dt * min(50, d * 9)) {
        const g = World.height(q[0], q[2]);
        if (g > -0.02) FX.sparks([q[0], g + 0.02, q[2]], d > 5 ? 5 : 2, [0, 1, 0], [2.6, 1.4, 0.5], min(5, 1 + d * 0.4));
        else FX.splash([q[0], 0, q[2]], 0.16, 3);
      }
      if (d > 0.6 && d < 8) Snd.run(this, 'scrape', q, 0.18 + d * 0.05, 0.9 + d * 0.03);
      this.tipL = q;
    } else this.tipL = null;
  }
  // his eyes go to what matters: the foe he is watching, or something nearby worth a look
  lookAround(dt, lk) {
    if (lk) {
      this.look = lk.lockP();
      this.lookF = null;
      return;
    }
    if ((this.lookT -= dt) < 0) {
      this.lookT = rnd(1.1, 2.8);
      let best = null,
        bs = 1e9;
      const H = this.rig.P[5],
        see = (p, w, k) => {
          const d = dist2(p, this.pos);
          if (d < 0.8 || d > k) return;
          const a = abs(wrapA(yawOf(this.pos, p) - this.yaw));
          if (a > 1.55) return;
          const s = d * 0.6 + a * 3 - w + (this.lookF && dist2(this.lookF, p) < 0.5 ? 4 : 0);
          if (s < bs) {
            bs = s;
            best = p;
          }
        };
      for (const f of G.foes) if (!f.dead && !f.dormant && !f.gone && f.lockP) see(f.lockP(), 9, 18);
      for (const b of G.beacons || []) see([b.p[0], b.p[1] + 1.6, b.p[2]], b.on ? 0 : 3, 11);
      for (const h of Hooks.list) see(h.p, 3, 12);
      for (const q of G.sights || []) see(q.p || q, 5, q.r || 14);
      if (best && random() < 0.8) this.lookF = best.slice();
      else {
        const a = this.yaw + rnd(-0.7, 0.7);
        this.lookF = random() < 0.5 ? null : [H[0] + sin(a) * 6, H[1] + rnd(-0.8, 1.6), H[2] + cos(a) * 6];
      }
    }
    this.look = this.lookF;
  }
  runClip(c, dt, I) {
    const st = this.state;
    // the blade slows as it passes through something
    let rate = 1;
    if (this.bite > 0) {
      this.bite -= dt;
      rate = 0.32;
    }
    let t = this.ct + dt * rate;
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
    this.turnAndStep(c, st, t, dt);
    this.events(c, st, t, dt, I);
    if (this.clip !== c) return;
    if (t >= c.dur && c.then) {
      this.start(c.then, 8);
      return;
    }
    if (t >= c.dur && this.cast.on) {
      // the hands wait for the anchor
      if (st === 'castW' || st === 'castF') this.start('castT', 14);
      return;
    }
    if (t >= c.dur && !c.loop && !c.end) {
      if (c.next) this.comboT = 0.4;
      this.stop(c.out || 10);
      return;
    }
    // walking off cuts the tail of a move
    if (!c.end && !this.cast.on && c.cancel !== undefined && t > c.cancel && I.mag > 0.35 && !c.stay && !c.walk) {
      if (c.next) this.comboT = 0.34;
      this.stop(c.exit || 9);
    }
  }
  turnAndStep(c, st, t, dt) {
    const lk = this.lock && !this.lock.dead ? this.lock : null;
    // facing: free to turn during the wind-up, committed once the blade falls
    if (c.hit && !c.ripo && this.aimYaw !== null && this.aimYaw !== undefined && t < c.win[0][0] - 0.03) {
      const f = this.aimF && !this.aimF.dead ? this.aimF : null;
      if (f) this.aimYaw = this.lead(f);
      this.turnTo(this.aimYaw, 13, dt);
      this.moveYaw = this.yaw;
    }
    if (st === 'roll') {
      this.turnTo(this.rollTurn, 24, dt, 26);
      if (t > c.cancel && lk) this.yaw = dampA(this.yaw, yawOf(this.pos, lk.pos), 10, dt);
    }
    if (this.turnT > 0) {
      this.turnT -= dt;
      this.turnTo(this.turnY, 22, dt, 24);
    }
    if (c.spin) {
      const a = heroCurve(c.spin, t) * D2R;
      this.yaw += a - (this.spinL || 0);
      this.spinL = a;
    }
    if (st === 'back' || c.reel) this.moveYaw = this.yaw + (c.reel || 0);
    if (!c.root) return;
    const z = c.rootAt(t);
    let d = z - this.rootL;
    this.rootL = z;
    if (c.ripo) {
      this.snap.t = min(1, this.snap.t + dt / 0.22);
      const k = smooth(0, 1, this.snap.t);
      if (this.snap.t < 1) {
        this.pos[0] = lerp(this.snap.a[0], this.snap.b[0], k);
        this.pos[2] = lerp(this.snap.a[2], this.snap.b[2], k);
        d = 0;
      }
    } else if (d > 0 && c.hit) {
      const f = this.aimF ? (this.aimF.dead ? null : this.aimF) : this.aimB;
      if (t < c.win[c.win.length - 1][1]) d *= this.warp;
      if (f && d > 0) {
        const gap = dist2(this.pos, f.pos) - f.r - this.r,
          w = c.near || 0.3;
        if (gap < w + 0.45) d *= sat((gap - w) / 0.45);
      }
    } else if (st === 'roll') d *= this.mods.roll;
    const a = this.moveYaw;
    this.pos[0] += sin(a) * d;
    this.pos[2] += cos(a) * d;
  }
  once(k, at, f) {
    if (this.ct >= at && !this.ev[k]) {
      this.ev[k] = 1;
      f();
    }
  }
  events(c, st, t, dt, I) {
    for (const [at, f] of c.ev || []) this.once('e' + at, at, () => f(this, c));
    if (this.clip !== c) return;
    // it is loudest when the blade is fastest, so it sets out before that
    if (c.whoosh !== undefined)
      []
        .concat(c.whoosh)
        .forEach((w, i) =>
          this.once('w' + i, max(w - 0.2, c.hold ? c.hold + 1e-3 : 0), () =>
            Snd.play(c.heavy ? 'swingBig' : 'swing', {
              p: this.pos,
              r: rnd(0.92, 1.08) * (c.pitch || 1),
              top: (c.win && c.win[i] ? c.win[i][0] + Snd.passing(c, i) : w + 0.06) - this.ct,
            }),
          ),
        );
    // blade
    if (c.hit) {
      const W = c.win;
      this.once('grunt', W[0][0] - 0.06, () => {
        if (random() < 0.5) Snd.play('effort', { p: this.pos, v: 0.5, r: rnd(0.94, 1.06) });
      });
      let glow = 0,
        cut = -1;
      for (let i = 0; i < W.length; i++) {
        if (t >= W[i][0] - 0.05 && t <= W[i][1] + 0.05) glow = max(glow, 0.02 + 0.98 * smooth(W[i][0] - 0.05, W[i][0] + 0.035, t));
        if (t >= W[i][0] && t <= W[i][1]) cut = i;
      }
      this.wake = c.dull ? 0 : glow;
      if (cut >= 0) {
        if (cut !== this.wi) {
          this.wi = cut;
          this.hits = new Set();
        }
        this.strike(c, cut);
      } else this.lastA = null;
    } else this.wake = 0;
    if (c.slam)
      this.once('slam', c.slam, () => {
        const full = this.charge > 0.5;
        this.slam(
          1 + this.charge * 0.6,
          full ? 18 * this.charge * this.mods.dmg * this.mods.heavy : 0,
          full ? 2.6 + this.mods.shock : 0,
          c.slamAt || 1.05,
        );
      });
    if (c.hold && t > c.win[0][1] + 0.1) this.charge = damp(this.charge, 0, 5, dt);
    if (st === 'flare') this.flareEvents(t, I);
    if (st === 'drink') this.drinkEvents(c, t, dt);
    if (st === 'catch') Wild.holds(this, c, t);
    if (c.ripo) this.ripoEvents(c, t);
    if (st === 'kindle')
      this.once('k', c.fire, () => {
        if (this.onKindle) this.onKindle();
      });
  }
  // the point of the anchor meets the floor
  slam(k, dmg = 0, r = 0, u = 1.05) {
    const p = this.body.blade(u),
      g = World.height(p[0], p[2]);
    p[1] = max(g, 0) + 0.02;
    if (g < 0) FX.splash(p, 1.1 * k, 30);
    else {
      FX.dust(p, 14, 1.0 * k);
      FX.sparks(p, 22, [0, 1, 0], [3.4, 1.7, 0.5], 7);
    }
    FX.flash([p[0], p[1] + 0.15, p[2]], 1.5 * k, [1.6, 0.9, 0.4], 0.16);
    if (r > 0) {
      FX.dome(p, (r + 0.6) * k, [1.6, 0.7, 0.2], 0.45);
      FX.embers(p, 26, 3);
      G.areaHit(p, r, dmg, 34 * this.mods.poise, this.hits);
      Growth.fire('slam', { p, r });
    }
    G.shake(0.45 * k);
    this.mo.drop(1.2 * k);
    Snd.play('slam', { p, v: 0.8 + 0.2 * k });
  }
  flareEvents(t, I) {
    this.once('f0', 0.015, () => Snd.play('flareUp', { p: this.pos }));
    if (Dark.waits(this, t, I)) return; // held: he may be about to cover it
    this.once('f', 0.1, () => {
      const f = this.body.flame,
        k = this.mods.flare * Dark.dazzle(this);
      this.flareK = 5.5;
      FX.flash(f, 1.7 * k, [2.6, 1.35, 0.5], 0.26);
      FX.dome(f, 2.1 * k, [1.5, 0.7, 0.2], 0.34);
      FX.embers(f, 16, 2.2);
      Snd.play('flare', { p: this.pos });
      G.flarePulse(f, 2.8 * k);
    });
  }
  drinkEvents(c, t, dt) {
    if (t > 0.42 && t < 1.05) {
      this.flareK = max(this.flareK, 0.8);
      const f = this.body.flame,
        h = this.rig.attach(5, [0, 1.75, 0.12]);
      if (random() < dt * 60) {
        const a = vadd(f, [rnd(-0.05, 0.05), rnd(-0.05, 0.05), rnd(-0.05, 0.05)]);
        FX.add({ p: a, v: vmul(vsub(h, a), 4.2), t: 0, s: rnd(0.012, 0.03), c: [2.6, 1.2, 0.35], l: 0.24 });
      }
    }
    this.once('d0', 0.3, () => Snd.play('drink', { p: this.pos }));
    this.once('heal', c.heal, () => {
      this.flask--;
      this.healT = 52 * this.mods.heal;
      Growth.fire('heal');
      UI.healPulse();
      FX.flash(this.rig.attach(5, [0, 1.75, 0.1]), 0.7, [2.2, 1.1, 0.35], 0.5, 0);
    });
  }
  ripoEvents(c, t) {
    const f = this.rf;
    this.once('stab', c.stab, () => {
      f.onStab(this);
      G.hitstop(0.1);
      G.shake(0.4);
      Snd.play('stab', { p: this.pos });
      FX.ichor(f.core(), dirY(this.yaw), 26, f.blood);
    });
    this.once('burn', c.burn, () => {
      this.burnK = 1;
      this.flareK = 4;
      f.onBurn(this, c.dmg * this.mods.dmg * this.mods.ripo * (this.heat > 0 ? 1.2 : 1));
      Answer.struck(this, 1e3, 'flesh'); // a finish returns all of it
      Growth.fire('riposte', { foe: f });
      const p = f.core();
      FX.flash(p, 2.6, [3, 1.5, 0.5], 0.4);
      FX.dome(p, 3, [2, 0.9, 0.25], 0.5);
      FX.embers(p, 40, 4);
      G.hitstop(0.16);
      G.shake(0.8);
      Snd.play('burn', { p });
    });
    this.once('rip', c.rip, () => {
      Snd.play('rip', { p: this.pos });
      FX.ichor(f.core(), vmul(dirY(this.yaw), -1), 20, f.blood);
      this.heat = 9;
    });
  }
  strike(c, wi) {
    // sweep the blade between frames against every foe's hurt capsules
    const M = this.mods,
      fwd = dirY(this.yaw),
      a = c.body ? vadd(vmad(this.pos, fwd, c.body[0]), [0, c.body[2], 0]) : this.body.blade(c.from === undefined ? 0.12 : c.from),
      b = c.body ? vadd(vmad(this.pos, fwd, c.body[1]), [0, c.body[2], 0]) : this.body.blade(1.32),
      la = this.lastA || a,
      lb = this.lastB || b,
      H = c.heavy ? BREAK.heavy : BREAK.blade;
    if (this.lastB) Snd.passes(c, wi, this.ct - c.win[wi][0], vdist(b, lb));
    Break.felt(Break.sweep(vlerp(la, lb, -0.3), lb, vlerp(a, b, -0.3), b, (c.wide || 0.1) + 0.06 + (this.aimB ? this.aimB.under : 0), { by: this, hard: H[0] * M.dmg * (1 + (this.charge || 0) * 0.6) * (c.big ? 1.25 : 1), wide: H[1] }), c.heavy);
    if (Flail.list.length) Hurled.met(vlerp(la, lb, -0.3), lb, vlerp(a, b, -0.3), b, c.heavy ? 'back' : 'cut', 0.45);
    for (const f of G.foes) {
      if (f.dead || f.dormant || f.far || this.hits.has(f)) continue;
      const h = G.sweep(la, lb, a, b, f.caps(), c.wide || 0.1);
      if (!h) continue;
      this.hits.add(f);
      const counter = Answer.blow(this),
        k =
          counter *
          (1 + (this.charge || 0) * 0.55) *
          (this.heat > 0 ? 1.25 : 1) *
          this.row *
          this.low *
          M.dmg *
          (c.heavy ? M.heavy : M.light) *
          (c.run ? M.run : 1) *
          (this.state === 'castR' ? M.haul : 1), // torn out of one he has hauled in
        w = c.win[wi],
        dir = vnorm(vadd(dirY(yawOf(this.pos, f.pos)), [0, 0.15, 0])),
        sw = vsub(b, lb),
        swing = vlen(sw) > 1e-3 ? vnorm(sw) : dir;
      const res = f.hurt((w[2] || c.dmg) * k * (1.6 - 0.6 * G.easy), c.poise * M.poise * (1 + this.charge) * counter, {
        p: h.p,
        dir,
        swing,
        part: h.part,
        by: this,
        heavy: !!c.heavy,
        move: this.state,
        lift: c.lift || 0,
        shove: c.shove || 0,
      });
      Answer.struck(this, (w[2] || c.dmg) * k, res);
      if (c.shove && f.onShove) f.onShove({ dir, by: this, k: c.shove });
      Bus.emit('hit', { foe: f, dmg: c.dmg * k, heavy: !!c.heavy, part: h.part, p: h.p, move: this.state });
      const big = c.heavy || c.big;
      Growth.fire('hit', { foe: f, dmg: c.dmg * k, heavy: !!c.heavy });
      this.mo.recoil.v -= res === 'metal' ? 9 : 3;
      if (res === 'metal') this.mo.shove(-1.6, wi % 2 ? 2.4 : -2.4);
      else this.bite = c.shove ? 0 : big ? 0.075 : 0.05;
      G.hitstop(res === 'metal' ? 0.05 : c.shove ? 0.06 : big ? 0.095 : 0.055);
      G.shake(big ? 0.3 : 0.14);
      G.kick(big ? 0.05 : 0.025);
      if (G.cam && G.cam.f) G.cam.f = vmad(G.cam.f, swing, (big ? 0.13 : 0.07) * (G.calm === undefined ? 1 : G.calm));
    }
    this.lastA = a;
    this.lastB = b;
  }
  step(f, k = 0.5) {
    const F = this.mo.steps.f[f],
      p = [F.x, F.gy, F.z],
      creep = Dark.on && this.sp < 3,
      v = clamp(0.2 + k * 0.42, 0.2, 0.62) * (creep ? 0.7 : 1),
      soft = k < 0.36; // not a step: he only finds a better place for it
    Stir.mark(F.x, F.z, 0.24, 0.55 + 0.6 * k, { kind: 'sole', yaw: F.yaw, life: 4.5 });
    Stir.water([F.x, F.gy + 0.05, F.z], [0, 0.25, 0], 0.16, 0.3 + 0.5 * k, { out: 0.5 });
    if (F.gy < -0.01) {
      FX.splash([p[0], 0, p[2]], 0.16 + k * 0.2, 2 + ((k * 6) | 0));
      Snd.play('stepWet', { p, v, r: rnd(0.9, 1.12), soft, creep });
    } else {
      if (k > 0.8) FX.dust(p, 2, 0.22);
      Snd.play('step', { p, v: v * 0.9, r: rnd(0.9, 1.12), soft, creep });
    }
  }
  // is his lantern up, and in time, for what comes from there?
  raised(from) {
    const c = this.clip,
      t = this.ct;
    return this.state === 'flare' && t >= c.parry[0] && t <= c.parry[1] + this.mods.parry && abs(wrapA(yawOf(this.pos, from) - this.yaw)) < 1.6;
  }
  // h: {dmg, kind:'light'|'heavy'|'slam', foe, parry, from, unblock}
  takeHit(h) {
    if (this.dead || G.cut) return 'none';
    const c = this.clip,
      t = this.ct,
      M = this.mods;
    if (this.inv > 0) return 'none';
    if (c && c.iframe && t >= c.iframe[0] && t <= c.iframe[1] + (this.state === 'roll' ? M.iframe : 0)) {
      if (!this.ev.dodged) {
        this.ev.dodged = 1;
        Growth.fire('dodge', { foe: h.foe });
        Answer.dodged(this, t - c.iframe[0], h);
        G.dodged(h);
      }
      return 'dodge';
    }
    if (h.parry && h.foe && this.raised(h.foe.pos)) {
      this.parry(h.foe);
      return 'parry';
    }
    let dmg = h.dmg * G.easy * (Input.touch ? 0.78 : 0.88) * M.hurt;
    if (dmg >= this.hp) {
      const d = Growth.fire('dying', { by: h.foe });
      if (d.spare) {
        dmg = max(0, this.hp - 1);
        this.inv = 1.2;
        FX.dome(this.body.flame, 4, [2.2, 1.1, 0.4], 0.7);
        G.flarePulse(this.body.flame, 4);
      }
    }
    this.hp -= dmg;
    this.hurtT = 0.45;
    this.healT = 0;
    Answer.took(this, dmg);
    this.wary = 5;
    const from = h.from || (h.foe && h.foe.pos) || this.pos,
      y = yawOf(this.pos, from),
      rel = wrapA(y - this.yaw),
      small = h.kind === 'light';
    this.mo.shove(-cos(rel) * (small ? 8 : 5), sin(rel) * 8, sin(rel) * 4);
    this.mo.drop(small ? 0.5 : 0.9);
    const cp = this.rig.attach(3, [0, 1.35, 0.1]);
    FX.sparks(cp, 12, vmul(dirY(y), -1), [3, 1.5, 0.5], 5);
    FX.embers(cp, 18, 2.4, [3, 1.1, 0.25]);
    G.hitstop(0.07);
    G.shake(small ? 0.35 : 0.7);
    G.hurtFx();
    Growth.fire('hurt', { dmg, foe: h.foe });
    Bus.emit('hurt', { dmg, by: h.foe || null, kind: h.kind });
    Snd.play(small ? 'hurt' : 'hurtBig', { p: this.pos });
    Input.buzz(small ? 40 : 90);
    if (this.hp <= 0) {
      this.hp = 0;
      this.dead = true;
      if (this.held) this.release();
      this.cast.drop();
      this.turnY = abs(rel) < 1.6 ? y : y + PI;
      this.turnT = 0.25;
      const how = h.kind === 'slam' && abs(rel) < 1.6 ? 'dieB' : 'die';
      this.start(how, 14, how === 'die' && (this.knelt = !this.knelt) ? 'dieK' : how);
      Snd.play('death', {});
      G.onDeath();
      return 'hit';
    }
    if (this.held) return 'hit';
    // iron will: heavy blows, once begun, are not stopped by small ones
    const arm = c && c.atk && ((c.armour && t > c.armour[0] && t < c.armour[1]) || M.armour >= 1);
    if (small && (arm || M.armour >= 2)) return 'hit';
    this.cast.drop();
    this.charge = 0;
    this.last = null;
    const behind = abs(rel) > 1.75;
    let n = h.kind === 'slam' ? 'down' : h.kind === 'heavy' ? 'stagger' : 'hit';
    if (behind && HC[n + 'B']) n += 'B';
    this.start(n, 20, this.flinch(n, rel));
    if (!small || behind) {
      this.turnY = behind && HC[n].reel !== undefined ? y + PI : y;
      this.turnT = 0.16;
    }
    this.inv = small ? 0.38 : 0.9;
    this.stT = 0.4;
    return 'hit';
  }
  // the side a blow came from shows; one from straight ahead lands differently from the last
  flinch(n, rel) {
    if (n === 'stagger') return (this.reeled = !this.reeled) ? 'stagger' : 'staggerT';
    if (n === 'down') return (this.felled = !this.felled) ? 'down' : 'downK';
    if (n !== 'hit') return n;
    if (abs(rel) > 0.55) return rel > 0 ? 'hitL' : 'hitR';
    const l = ['hit', 'hitL', 'hitR', 'hitG'].filter(q => q !== this.felt);
    return (this.felt = pick(l));
  }
  parry(f) {
    this.st = min(100, this.st + 40);
    this.inv = 0.7;
    this.heat = 8;
    const p = vlerp(this.body.flame, f.core(), 0.25);
    FX.dome(p, 4.5, [2.2, 1.1, 0.4], 0.6);
    FX.flash(p, 2.6, [3.6, 2, 0.8], 0.45);
    FX.sparks(p, 48, vmul(dirY(this.yaw), 0.6), [3.6, 2, 0.8], 10, 0.8);
    FX.embers(p, 40, 4.5);
    this.flareK = 9;
    this.mo.shove(-3.5, 1.5);
    G.hitstop(0.14);
    G.slowmo(0.28, 0.55);
    G.shake(0.6);
    G.kick(0.09);
    Snd.play('parry', { p: this.pos, v: 1.1 });
    Input.buzz(60);
    Growth.fire('parry', { foe: f });
    f.parried(this);
    UI.toast('parry');
    G.did.parry = 1;
    Bus.emit('parry', { foe: f });
  }
}
FX.splashOrDust = (p, r) => {
  const g = World.height(p[0], p[2]);
  g < -0.005 ? FX.splash([p[0], 0, p[2]], r, 8 + r * 14) : FX.dust([p[0], g, p[2]], 4 + r * 7, r);
};

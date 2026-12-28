// ───────────────────────── the cast: Fluke thrown on its chain, and what comes of it ─────────────────────────
// Tap, and it flies. Keep the button down and it goes round overhead instead, wider and through everyone near, until it is let go: then it
// flies harder for every turn it made. Each turn after the first takes breath. Walls draw it in, and iron stops it. (RING, in clips.js, has its numbers.)
// Hold it again while a light foe is being hauled in, and he swings the foe instead. (flail.js)
// Hold it again while it is still flying, and it does not break the jar it comes to: he swings that. (wares.js)
// Things in the world the anchor can bite. kind 'pull' brings something down or over; 'go' takes the hero to it (to: where he lands).
// Hooks.add({p:[x,y,z], r:.6, kind:'pull', on(player){…}}) gives back the hook with remove(). once: true removes it after one use.
// bit() is told when the anchor is in it, before it gives; p may be moved from then on. high: it is overhead, and is reached over low things. hot: now!
const Hooks = {
  list: [],
  add(h) {
    h = { r: 0.6, kind: 'pull', ...h };
    h.remove = () => {
      const i = this.list.indexOf(h);
      if (i >= 0) this.list.splice(i, 1);
    };
    this.list.push(h);
    return h;
  },
  clear() {
    this.list.length = 0;
  },
};
// how loud and how fast the chain runs in each part of a cast; in the others it is taut, or in his hand
const CHAIN = { fly: [0.7, 1], come: [0.5, 1.08], go: [0.4, 0.94], back: [0.6, 1.14] };
const heftOf = f => (f.heft !== undefined ? f.heft : f.r > 0.6 ? 1 : 0);
class Cast {
  constructor(p) {
    this.p = p;
    this.phase = '';
  }
  get on() {
    return this.phase !== '';
  }
  get flying() {
    return this.phase === 'go';
  }
  // is this the one going round on the chain? Nobody should be looking at it
  swings(f) {
    return this.phase === 'swing' && this.f === f;
  }
  get reach() {
    return 9.5 * this.p.mods.cast;
  }
  // while the anchor is out, only letting go is possible; the rest waits for the hand to be full again
  can(a) {
    return a === 'roll' && this.phase !== 'wind' && this.phase !== 'go';
  }
  press(a, I) {
    if (a !== 'roll') return;
    this.drop();
    this.p.start(I.mag > 0.2 ? 'roll' : 'back', 18);
    if (I.mag > 0.2) this.p.moveYaw = this.p.rollTurn = I.yaw;
    Snd.play('roll', { p: this.p.pos });
  }
  begin(I) {
    const p = this.p;
    this.choose(I);
    p.start('castW', 15);
    p.last = null;
    this.phase = 'wind';
    this.t = 0;
    this.f = this.h = null;
    this.a0 = null;
    this.turns = 0;
    this.broke = false; // has this throw broken anything yet?
    this.held = I.castHeld;
    Snd.play('castWhirl', { p: p.pos });
    Growth.fire('cast');
  }
  // the lock, or whatever lies nearest the line he is looking along: near things and centred things first.
  // takes: he wants something on the chain, and a jar is as good as a foe
  choose(I, takes) {
    const p = this.p,
      lk = p.lock && !p.lock.dead ? p.lock : null,
      y0 = I.mag > 0.25 ? I.yaw : abs(wrapA(G.cam.yaw - p.yaw)) < 1.9 ? G.cam.yaw : p.yaw;
    let best = null,
      bs = 1e9;
    const see = (at, o, bias) => {
      const d = hypot(dist2(at, p.pos), max(0, abs(at[1] - p.pos[1]) - 3.2));
      if (d > this.reach + 1 || d < 1.2 || (World.dk.size && World.through([p.pos[0], p.pos[1] + 1.4, p.pos[2]], [at[0], at[1] + (o.f ? 1.1 : 0), at[2]], false, true) < 0.97)) return;
      const a = abs(wrapA(yawOf(p.pos, at) - y0)),
        s = a * 7 + d * 0.3 - bias;
      if (a < 0.62 && s < bs) {
        bs = s;
        best = o;
      }
    };
    if (lk && dist2(lk.pos, p.pos) < this.reach + 2.5) {
      // it stands under something heavy: that is the better thing to throw at
      const h = Load.above(lk, p.pos, this.reach);
      best = h ? { h } : { f: lk };
    } else {
      for (const f of G.foes) if (!f.dead && !f.dormant && !f.gone) see(f.pos, { f }, 0.6);
      for (const h of Hooks.list) see(h.p, { h }, h.hot ? 1.9 : 0.9); // whoever stands under it now will not stand there for long
    }
    // he has been thrown at: that comes before whoever threw it
    const air = Hurled.coming(p);
    if (air) best = { air, f: air.by };
    // he looks at one foe, and leans toward something else
    else if (best && best.f && I.mag > 0.6 && abs(wrapA(yawOf(p.pos, best.f.pos) - I.yaw)) > 0.6)
      for (const h of Hooks.list) if (abs(wrapA(yawOf(p.pos, h.p) - I.yaw)) < 0.25 && dist2(h.p, p.pos) < this.reach) best = { h };
    if (takes && !air) best = this.takes(I, best, lk, y0);
    // nobody, and nothing it could bite: something that breaks
    if (!best)
      for (const t of Break.list) {
        const at = t.heart();
        if (at && abs(wrapA(yawOf(p.pos, at) - y0)) < 0.3) see(at, { h: { p: at } }, 0);
      }
    this.want = best;
    this.y0 = y0;
    p.aimF = best && best.f ? best.f : null;
    p.aimYaw = best ? yawOf(p.pos, best.f ? best.f.pos : best.h.p) : y0;
  }
  // the jar or the basket he may have meant instead: where his stick points, or as near the middle of what he sees as the foe there
  takes(I, best, lk, y0) {
    const p = this.p,
      leans = I.mag > 0.5 && (!lk || abs(wrapA(yawOf(p.pos, lk.pos) - I.yaw)) > 0.4);
    if (lk && !leans && best) return best;
    let s = !leans && best && best.f ? abs(wrapA(yawOf(p.pos, best.f.pos) - y0)) + dist2(best.f.pos, p.pos) * 0.04 + (Flail.can(best.f) ? 0 : 0.3) : 9;
    for (const w of Wares.near(p.pos, this.reach)) {
      const a = abs(wrapA(yawOf(p.pos, w.p) - (leans ? I.yaw : y0))),
        q = a + dist2(w.p, p.pos) * 0.04;
      if (a > WARE.sees || q > s) continue;
      s = q;
      best = { h: { p: w.p } };
    }
    return best;
  }
  goal() {
    const w = this.want;
    if (!w) return null;
    if (w.air && !w.air.f.gone && !w.air.done && w.air.by !== this.p) return Hurled.ahead(w.air, this.o || this.p.chest, 25);
    if (w.f) return w.f.dead || w.f.gone ? null : w.f.core();
    return w.h.p;
  }
  step(dt, I) {
    const p = this.p,
      b = p.body,
      hand = p.rig.swordP;
    this.t += dt;
    this.again = I.castHeld;
    if (this.phase === 'wind') this.wind(dt, hand, I);
    else if (this.phase === 'ring') this.ring(dt, hand, I);
    else if (this.phase === 'fly') this.fly(dt, hand);
    else if (this.phase === 'bite') this.bitten(dt);
    else if (this.phase === 'come') this.come(dt);
    else if (this.phase === 'swing') this.swing(dt, hand, I);
    else if (this.phase === 'go') this.go(dt);
    else if (this.phase === 'strain') this.strain(dt);
    else if (this.phase === 'back') this.back(dt, hand);
    if (!this.on) return;
    // the chain is heard while it runs: out after the anchor, and in again over his hand
    const runs = CHAIN[this.phase];
    if (runs && !(this.phase === 'back' && this.t < this.hold)) Snd.run(this, 'chainRun', hand, runs[0], runs[1]);
    if (this.phase !== 'wind' || this.whirl) {
      b.swordFree = b.swordFree && b.swordFree.k === 1 ? b.swordFree : { k: 1 };
      b.swordFree.p = this.o;
      b.swordFree.q = this.q;
      this.rope(dt, hand);
    }
  }
  // once round the head on a short length of chain, and away
  wind(dt, hand, I) {
    const p = this.p,
      c = p.clip,
      t = p.ct;
    if (!c || p.state !== 'castW') {
      this.drop();
      return;
    }
    p.yaw = dampA(p.yaw, p.aimYaw, 13, dt);
    this.held = this.held && I.castHeld; // one press, never let go
    if (t < c.whirl[0]) return;
    if (!this.whirl) {
      this.whirl = 1;
      const d = p.rig.swordD;
      this.a0 = atan2(d[0], d[2]);
      this.o = hand.slice();
      this.q = p.rig.swordQ.slice();
      this.slack = 0;
    }
    const u = sat((t - c.whirl[0]) / (c.throw - c.whirl[0])),
      e = u * u * 0.75 + u * 0.25,
      out = lerp(0, 0.85, smooth(0, 0.55, u)),
      a1 = p.yaw - TAU,
      a = this.a0 + (a1 - this.a0 + (a1 - this.a0 > -3 ? -TAU : 0)) * e,
      d = vnorm([sin(a), 0.22 * sin(PI * u) + 0.05, cos(a)]);
    this.o = vmad(hand, d, 0.35 + out);
    this.d = d;
    this.q = qlookZ(d, [0, 1, 0]);
    if (t < c.throw) return;
    if (this.held && p.st > 0) return this.open(hand);
    if (I.castHeld && !this.held) this.choose(I, true); // let go, and pressed again
    this.release(hand);
  }
  // ───── round and round
  open(hand) {
    const p = this.p;
    this.phase = 'ring';
    this.t = 0;
    this.whirl = 0;
    this.ang = 0; // how far round since it was in front of him
    this.len = 1.2;
    Snd.play('whirlTurn', { p: p.pos, r: 0.92, v: 0.8 });
    this.struck = new Set();
    this.la = this.lb = null;
    this.wave = 0.2;
    p.start('castS', 14);
    p.last = null;
    p.wary = 4;
  }
  ring(dt, hand, I) {
    const p = this.p;
    if (p.state !== 'castS') return this.drop();
    this.held = this.held && I.castHeld;
    p.stT = max(p.stT, 0.3); // no breath comes back while it turns
    const was = this.ang;
    this.ang += (dt / RING.turn) * TAU;
    p.yaw = p.moveYaw = dampA(p.yaw, p.aimYaw, 9, dt);
    const past = floor(this.ang / TAU) > floor(was / TAU);
    if (past) {
      // it comes past the front: let go, or once more
      this.turns++;
      this.struck.clear();
      this.choose(I);
      if (!this.held || this.turns >= RING.max + p.mods.turns || p.st <= RING.stam * p.mods.stam * 0.5) {
        p.start('castF', 24);
        return this.release(hand);
      }
      p.st = max(-18, p.st - RING.stam * p.mods.stam);
      Snd.play('whirlTurn', { p: p.pos, r: 0.92 + 0.08 * this.turns, v: 0.8 + 0.07 * this.turns });
    }
    const a = p.yaw - this.ang,
      flat = [sin(a), 0, cos(a)],
      reach = RING.out * lerp(1, p.mods.cast, 0.5);
    this.len = damp(this.len, reach, 7, dt);
    // out along the chain and a little down, so that the head goes round at the height of a chest
    const at = l => {
      const y = max(p.pos[1] + 1.12, World.height(p.pos[0] + flat[0] * (l + 1.2), p.pos[2] + flat[2] * (l + 1.2)) + 0.45),
        d = vnorm([flat[0], (y - hand[1]) / (l + 1.1), flat[2]]);
      return [vmad(hand, d, l), d];
    };
    let [o, d] = at(this.len);
    for (let k = 0; k < 5; k++) {
      const tip = vmad(o, d, 1.3),
        [cx, cz] = World.collide(tip[0], tip[2], 0.05, -1e4, 1e4, tip[1] - 0.35, true, 0.6);
      if (hypot(cx - tip[0], cz - tip[2]) < 0.05) break;
      if (k === 0 && !this.scrape) {
        this.scrape = 0.16;
        FX.sparks(tip, 8, vmul(flat, -1), [3.2, 1.7, 0.6], 4);
        Snd.play('castMiss', { p: tip, v: 0.4 });
      }
      this.len = max(0.1, this.len * 0.72);
      [o, d] = at(this.len);
    }
    this.scrape = max(0, (this.scrape || 0) - dt);
    this.o = o;
    this.d = d;
    this.q = qlookZ(d, [0, 1, 0]);
    const A = vmad(o, d, 0.1),
      B = vmad(o, d, 1.35);
    p.trail.add(vmad(o, d, 0.85), B, 0.55);
    if (random() < dt * 14 * FX.q && World.height(B[0], B[2]) < -0.01) FX.splashOrDust([B[0], 0, B[2]], 0.18);
    if (this.la) this.reap(this.la, this.lb, A, B, flat);
    this.la = A;
    this.lb = B;
  }
  // everyone it passes through, once a turn
  reap(a0, b0, a1, b1, flat) {
    const p = this.p,
      M = p.mods,
      along = vnorm(vsub(b1, b0));
    Break.sweep(a0, b0, a1, b1, 0.12, { by: p, hard: BREAK.ring[0] * M.dmg, wide: BREAK.ring[1], d: along });
    if (Flail.list.length) Hurled.met(p.rig.swordP, b0, p.rig.swordP, b1, 'cut', 0.32); // nor does a jar get through the chain
    for (const f of G.foes) {
      if (f.dead || f.dormant || f.gone || f.far || this.struck.has(f)) continue;
      const h = G.sweep(a0, b0, a1, b1, f.caps(), 0.16);
      if (!h) continue;
      this.struck.add(f);
      const k = M.dmg * p.row * p.low * (p.heat > 0 ? 1.25 : 1),
        dmg = RING.dmg * k,
        res = f.hurt(dmg * (1.6 - 0.6 * G.easy), RING.poise * M.poise, { p: h.p, dir: vnorm(vadd(flat, [0, 0.12, 0])), swing: along, part: h.part, by: p, move: 'castS' });
      Answer.struck(p, dmg, res);
      Bus.emit('hit', { foe: f, dmg, heavy: false, part: h.part, p: h.p, move: 'castS' });
      Growth.fire('hit', { foe: f, dmg, heavy: false });
      G.hitstop(0.035);
      G.shake(0.16);
      Input.buzz(20);
      if (res === 'metal') {
        FX.sparks(h.p, 24, vmul(along, -1), [3.2, 1.8, 0.8], 7);
        this.miss(h.p, false);
        return;
      }
    }
  }
  release(hand) {
    const p = this.p,
      air = Hurled.coming(p),
      from = vadd(hand, [0, 0.12, 0]);
    if (air) this.want = { air, f: air.by };
    const g = this.goal();
    let d = dirY(p.yaw);
    if (g) {
      const w = vnorm(vsub(g, from));
      if (abs(wrapA(atan2(w[0], w[2]) - p.yaw)) < 0.7) d = w;
    } else d = vnorm([d[0], -0.02 - clamp(G.cam.pitch - 0.12, -0.4, 0.4) * 0.5, d[2]]);
    this.whirl = 0;
    if (!this.turns && !G.did.whirl && (G.did.casts = (G.did.casts | 0) + 1) === 3) {
      G.did.whirl = 1;
      if (Opt.get('hints')) UI.note({ title: 'Swing the anchor first', text: 'Hold the button instead of tapping it. The anchor swings round you and hits everyone near. Then it flies out harder.', secs: 7, wait: 20, again: () => ((G.did.whirl = 0), (G.did.casts = 1)) });
    }
    this.phase = 'fly';
    this.t = 0;
    this.run = 0;
    this.d = d;
    this.roll = 0;
    this.o = vmad(from, d, 0.9);
    this.wave = 1;
    p.moveYaw = p.yaw;
    Snd.play(this.turns ? 'whirlLoose' : 'castThrow', { p: p.pos });
    G.shake(0.12);
  }
  fly(dt, hand) {
    const p = this.p,
      g = this.goal(),
      sp = 25,
      o0 = this.o.slice(),
      d0 = this.d.slice();
    // it leans toward what it was thrown at, but it can be stepped out of
    if (g) {
      const w = vnorm(vsub(g, this.o)),
        a = acos(clamp(vdot(w, this.d), -1, 1));
      if (a > 1e-3 && a < 0.6) this.d = vnorm(vlerp(this.d, w, min(1, (2.4 * dt) / a)));
    } else this.d = vnorm([this.d[0], this.d[1] - 0.25 * dt, this.d[2]]);
    this.o = vmad(this.o, this.d, sp * dt);
    this.run += sp * dt;
    this.roll += dt * 16;
    this.q = qmul(qlookZ(this.d, [0, 1, 0]), qaxis(0, 0, 1, this.roll));
    this.wave = max(0.25, this.wave - dt * 1.6);
    p.trail.add(vmad(this.o, this.d, 0.9), vmad(this.o, this.d, 1.32), 0.5);
    const a0 = vmad(o0, d0, 0.5),
      b0 = vmad(o0, d0, 1.35),
      a1 = vmad(this.o, this.d, 0.5),
      b1 = vmad(this.o, this.d, 1.35);
    // a jar that is on its way to him: held again, the anchor bites it out of the air, and otherwise it goes through it
    const bites = this.again && p.st > 0,
      air = Flail.list.length ? Hurled.met(a0, b0, a1, b1, bites ? 'bite' : 'cut', 0.36) : null;
    if (air && bites) return this.biteWare(air);
    let hit = null;
    for (const f of G.foes) {
      if (f.dead || f.dormant || f.gone || f.far) continue;
      const h = G.sweep(a0, b0, a1, b1, f.caps(), 0.16);
      if (h && (!hit || dist2(f.pos, p.pos) < dist2(hit.f.pos, p.pos))) hit = { f, h };
    }
    if (hit) {
      this.biteFoe(hit.f, hit.h);
      return;
    }
    for (const h of Hooks.list) {
      const u = sat(vdot(vsub(h.p, a0), this.d) / max(0.01, vdist(a0, b1)));
      if (vdist(vlerp(a0, b1, u), h.p) < h.r + 0.22) {
        this.biteHook(h);
        return;
      }
    }
    // held again, it bites what it would have broken
    const ware = this.again && p.st > 0 && Wares.at(a0, b0, a1, b1, this.d, p);
    if (ware) return this.biteWare(ware);
    // what breaks lets it through, unless there is too much of it
    const blow = { by: p, hard: BREAK.cast[0], wide: BREAK.cast[1], d: this.d },
      broke = Break.sweep(a0, b0, a1, b1, 0.12, blow),
      held = broke.some(t => !t.d.light && t.solids.some(s => s.on)),
      tip = b1,
      fl = World.height(tip[0], tip[2], tip[1] - 0.3),
      // the side or the underside of a floor, or a wall, on the way
      deck = World.dk.size > 0 && World.through(a0, b1, false, true) < 1,
      // the edge of the path is nothing that would stop it, and neither is what is lower than it flies
      wall = deck || World.blockers(tip[0], tip[2], 0.08).some(s => !(tip[1] > s[3]) && !(s.lo !== undefined && (tip[1] > s.top || tip[1] < s.lo)) && hypot(s[0] - tip[0], s[1] - tip[2]) < s[2] + 0.08);
    if (wall && !held) Break.against(tip, blow);
    if (broke.length && !this.broke) {
      this.broke = true;
      Wares.wasted(broke);
    }
    if (tip[1] < fl + 0.02 || wall || held || this.run > this.reach) this.miss(tip, wall || held || tip[1] < fl + 0.02);
  }
  miss(tip, struck) {
    const p = this.p;
    if (struck) {
      const g = World.height(tip[0], tip[2], tip[1]);
      if (g < -0.01 && tip[1] < 0.3) FX.splash([tip[0], 0, tip[2]], 0.7, 14);
      else FX.sparks(tip, 20, vmul(this.d, -1), [3.2, 1.7, 0.6], 6);
      G.shake(0.12);
      Load.knock(tip, { v: vmul(this.d, 25), by: p });
      const wall = Snd.stands(tip);
      if (wall) Snd.strikes(wall, { p: tip, v: 0.5, r: 1.08, layer: true });
      else if (g > -0.01) Snd.touches(Clash.under(tip[0], tip[2], g), { p: tip, v: 0.5, r: 1.1, layer: true });
    }
    Snd.play('castMiss', { p: tip });
    this.phase = 'back';
    this.t = 0;
    this.from = this.o.slice();
    this.hold = struck ? 0.16 : 0.07;
    p.start('castB', 14);
  }
  biteFoe(f, h) {
    const p = this.p,
      M = p.mods,
      say = f.onHook ? f.onHook({ by: p, p: h.p, dir: this.d, part: h.part }) : null;
    const force = 1 + RING.force * this.turns;
    const res = f.hurt(9 * M.dmg * p.row * p.low * force, 24 * M.poise * force, {
      p: h.p,
      dir: this.d,
      swing: this.d,
      part: h.part,
      by: p,
      move: 'cast',
      hook: true,
    });
    G.hitstop(0.07);
    G.shake(0.3);
    G.kick(0.03);
    Input.buzz(30);
    this.t = 0;
    this.f = f;
    if (say === 'slip' || (res === 'metal' && !say)) {
      Snd.play('castMiss', { p: h.p });
      FX.sparks(h.p, 24, vmul(this.d, -1), [3.2, 1.8, 0.8], 7);
      this.f = null;
      this.miss(h.p, false);
      return;
    }
    Snd.play('castBite', { p: h.p });
    Growth.fire('bite', { foe: f });
    this.off = vsub(this.o, f.core());
    // drive it in: the point ends inside, the arms outside
    const deep = max(0, vdot(vsub(h.p, this.o), this.d) - 0.85);
    this.off = vmad(this.off, this.d, deep * 0.6);
    this.mode = say || (heftOf(f) ? 'go' : 'come');
    this.phase = 'bite';
    this.wave = 0.2;
    p.start('castH', 16);
  }
  // a jar, a cask, a basket: it comes as a light foe comes
  biteWare(w) {
    const p = this.p,
      at = w.bite();
    this.f = w;
    this.t = 0;
    this.d = vnorm(vsub(at, vmad(this.o, this.d, -0.4)));
    this.mode = 'come';
    this.phase = 'bite';
    this.wave = 0.2;
    p.start('castH', 16);
    Snd.play('castBite', { p: at });
    Snd.play(w.T.d.crack || 'strikeWood', { p: at, v: 0.6, r: rnd(1, 1.12) });
    FX.dust(at, 4, 0.35, w.T.d.chips && vmul(w.T.d.chips, 0.6));
    G.hitstop(0.03);
    G.shake(0.16);
    Input.buzz(25);
  }
  biteHook(h) {
    const p = this.p;
    this.h = h;
    this.o = vmad(h.p, this.d, -1.15);
    this.off = vsub(this.o, h.p); // it may move, once something pulls at it
    if (h.bit) h.bit(p);
    this.t = 0;
    this.wave = 0.2;
    Snd.play('castBite', { p: h.p });
    FX.sparks(h.p, 14, vmul(this.d, -1), [3, 1.6, 0.6], 5);
    G.shake(0.2);
    this.mode = h.kind === 'go' ? 'go' : 'pull';
    this.phase = 'bite';
    p.start('castH', 16);
  }
  hang() {
    // the anchor stays where it bit
    const f = this.f;
    if (f && f.ware) this.o = vmad(f.bite(), this.d, -WARE.deep);
    else if (this.off && (f || this.h)) this.o = vadd(f ? f.core() : this.h.p, this.off);
    const hand = this.p.rig.swordP,
      w = vnorm(vsub(vmad(this.o, this.d, 1), hand));
    this.d = vnorm(vlerp(this.d, w, 0.25));
    this.q = qmul(qlookZ(this.d, [0, 1, 0]), qaxis(0, 0, 1, this.roll || 0));
  }
  bitten(dt) {
    if (this.f && this.f.ware && this.f.drift) this.f.gives(dt);
    this.hang();
    if (this.f && (this.f.dead || this.f.gone)) {
      this.free();
      return;
    }
    if (this.t < 0.17) return;
    const p = this.p;
    this.t = 0;
    Snd.play('haul', { p: p.pos });
    if (!this.f || !this.f.ware) Growth.fire('hauled', { foe: this.f });
    if (this.mode === 'pull') {
      this.phase = 'strain';
      return;
    }
    if (this.mode === 'come') {
      const f = this.f,
        y = yawOf(p.pos, f.pos),
        near = f.r + p.r + 0.72;
      this.phase = 'come';
      // one that has fallen has no feet to stumble on: it is dragged by what is in it
      this.drag = f.fall && f.fall.on ? f.core() : null;
      this.a = f.pos.slice();
      this.b = [p.pos[0] + sin(y) * near, 0, p.pos[2] + cos(y) * near];
      const d = dist2(this.a, this.b);
      this.dur = clamp(d / 12.5, 0.16, 0.55);
      if (dist2(f.pos, p.pos) < near) this.dur = 0.05;
      p.yaw = y;
      return;
    }
    // he goes to it
    this.phase = 'go';
    const to = this.f ? this.f.pos : this.h.to || this.h.p,
      y = yawOf(p.pos, to),
      near = this.f ? this.f.r + p.r + 0.62 : this.h.to ? 0 : 0.5;
    this.a = p.pos.slice();
    this.b = [to[0] - sin(y) * near, 0, to[2] - cos(y) * near];
    const d = dist2(this.a, this.b);
    this.dur = clamp(d / 13, 0.18, 0.72);
    // round a ring, across a gap
    this.swung = !!(this.h && this.h.swing);
    if (this.swung) this.dur = clamp(d / 8, 0.55, 1.7);
    this.arc = this.swung ? -min(0.2 * d, 2.4) : this.h && !this.h.to ? max(0.4, this.h.p[1] - 1.6) : 0.3 + d * 0.085;
    p.yaw = p.moveYaw = y;
    p.start('castG', 20);
    p.inv = max(p.inv, this.dur * 0.7);
    FX.splashOrDust(p.pos, 0.7);
  }
  come(dt) {
    const f = this.f,
      p = this.p,
      u = min(1, this.t / this.dur),
      e = u * u * (2.2 - 1.2 * u),
      x = lerp(this.a[0], this.b[0], e),
      z = lerp(this.a[2], this.b[2], e),
      line = lerp(this.a[1], p.pos[1], e), // from another floor, or over a gulf, it hangs on the chain
      [cx, cz] = f.ware ? [x, z] : World.collide(x, z, f.r, f.zMin || -1e4, f.zMax || 1e4, line, true), // nothing nudges a jar aside: it breaks
      floor_ = max(World.height(cx, cz, line), line - 0.35);
    if (f.dead || f.gone) {
      this.free();
      return;
    }
    if (this.snag(f, dt, this.drag ? lerp(this.drag[0], this.b[0], e) : x, this.drag ? lerp(this.drag[2], this.b[2], e) : z)) return;
    if (this.drag) {
      const at = this.drag;
      Flail.hold(f, [lerp(at[0], this.b[0], e), max(lerp(at[1], floor_ + 0.55, u) + 0.2 * sin(PI * u), floor_ + 0.2), lerp(at[2], this.b[2], e)]);
      if (random() < dt * 40) FX.splashOrDust([f.pos[0], 0, f.pos[2]], 0.3);
      this.hang();
      p.yaw = dampA(p.yaw, yawOf(p.pos, f.pos), 16, dt);
      if (u >= 1) this.reel();
      return;
    }
    const was = [f.pos[0], f.pos[2]];
    f.pos[0] = cx;
    f.pos[2] = cz;
    f.pos[1] = floor_ + 0.16 * sin(PI * u);
    f.airs = null;
    if (f.v) f.v[0] = f.v[1] = 0;
    if (f.onHaul)
      f.onHaul(dt, { dir: vnorm([p.pos[0] - cx, 0, p.pos[2] - cz]), speed: dt > 0 ? hypot(cx - was[0], cz - was[1]) / dt : 0, t: u, by: p });
    if (random() < dt * 40) FX.splashOrDust([cx, 0, cz], 0.25);
    this.hang();
    p.yaw = dampA(p.yaw, yawOf(p.pos, f.pos), 16, dt);
    if (u >= 1) this.reel();
  }
  // drawn straight into something that does not give, on its way to (x, z), it is broken on that and the anchor comes out. What it only brushes it goes round
  snag(f, dt, x, z) {
    const a = this.drag ? f.core() : f.pos,
      d = hypot(x - a[0], z - a[2]),
      way = vnorm([this.b[0] - this.a[0], 0, this.b[2] - this.a[2]]);
    if (!(dt > 0) || d < 1e-3) return false;
    for (let s = min(d, 0.25); ; s = min(d, s + 0.25)) {
      const at = [lerp(a[0], x, s / d), f.core()[1], lerp(a[2], z, s / d)],
        n = Flail.solid(at[0], f.ware ? at[1] : 1e9, at[2], f.r * 0.7, f.T);
      if (n && vdot(n, way) < -0.66) {
        this.free();
        Flail.dash(f, at, n, max(6, d / dt), this.p);
        return true;
      }
      if (s >= d) return false;
    }
  }
  // it has come within reach: swing it, or tear the anchor out of it
  reel() {
    const p = this.p,
      f = this.f;
    // something on the way has held it back, and the anchor comes alone
    if (f.gone || dist2(f.core(), p.pos) > f.r + p.r + 1.6) return this.free();
    // a jar is thrown in any case: let go already, it goes half round him and away
    if (f.ware) return p.st > 0 ? this.sling() : this.free();
    if (this.again && p.st > 0 && Flail.can(f)) return this.sling();
    if (!G.did.flung && Flail.can(f) && (G.did.hauls = (G.did.hauls | 0) + 1) === 3 && Opt.get('hints'))
      UI.note({ title: 'Swing a foe', text: 'While the chain is dragging a light foe to you, hold the button for the anchor again. You swing the foe round you. Let go to throw it.', secs: 7, wait: 20, again: () => (G.did.hauls = 1) });
    this.rip();
  }
  // ───── the foe goes round
  sling() {
    const p = this.p,
      f = this.f;
    Flail.take(f);
    this.phase = 'swing';
    this.t = 0;
    this.turns = 0;
    this.ang = yawOf(p.pos, f.pos);
    this.came = 0;
    this.spin = 3.5;
    this.len = max(0.7, dist2(p.pos, f.pos));
    this.high = f.core()[1] - p.pos[1];
    this.grip = f.ware ? f.grip : clamp(-vdot(this.off, this.d), 0.5, 1.15);
    this.struck = new Set();
    this.la = f.core();
    this.let = false;
    this.wave = 0;
    this.eye = p.lock === f; // the camera would go round with it
    if (this.eye) p.lock = null;
    p.aimF = null;
    p.start('castO', 14);
    p.last = null;
    p.wary = 4;
    p.mo.drop(1);
    this.tire();
    Snd.play('effort', { p: p.pos, v: 0.8 });
    Snd.play('whirlTurn', { p: p.pos, r: 0.72, v: 0.9 });
  }
  tire() {
    const p = this.p;
    p.st = max(-18, p.st - FLAIL.stam * p.mods.stam * lerp(0.75, 1.5, sat((this.f.mass || 1) - 0.6)));
  }
  swing(dt, hand, I) {
    const p = this.p,
      f = this.f;
    if (p.state !== 'castO') return this.drop();
    if (f.gone || (f.dead && !(f.fall && f.fall.on))) {
      p.start('castB', 14);
      return this.free();
    }
    if (!(dt > 0)) return;
    if (!I.castHeld) this.let = true;
    p.stT = max(p.stT, 0.3);
    // heavy things are slow to get going, and slower round
    const M = clamp(f.mass || 1, 0.6, 2.2),
      full = TAU / (FLAIL.turn * (0.75 + 0.25 * M)),
      was = this.came;
    this.spin = damp(this.spin, full, 5.5 / M, dt);
    const da = this.spin * dt;
    this.ang -= da;
    this.came += da;
    this.len = damp(this.len, (f.out || FLAIL.out) * lerp(1, p.mods.cast, 0.5), 5, dt);
    this.high = damp(this.high, FLAIL.high, 6, dt);
    p.yaw = p.moveYaw = wrapA(this.ang);
    const a = this.ang,
      out = [sin(a), 0, cos(a)],
      side = [-out[2], 0, out[0]], // the way it is going
      x = p.pos[0] + out[0] * this.len,
      z = p.pos[2] + out[2] * this.len,
      sp = this.spin * this.len,
      rise = World.height(x, z) - p.pos[1],
      at = [x, max(p.pos[1] + this.high, World.height(x, z) + (rise < 0.9 ? 0.6 : 0)), z],
      n = Flail.solid(x, at[1], z, f.ware ? f.r * 0.9 : 0.26, f.T);
    if (n) {
      // something is in the way of it that does not give
      Flail.dash(f, at, n, sp, p);
      this.f = null;
      this.watch(f);
      Flail.loose(f, [n[0] * 1.6, 0.8, n[2] * 1.6], p);
      p.start('castB', 14);
      return this.free();
    }
    Flail.hold(f, at, vmul(side, sp), out);
    if (floor(this.came / TAU) > floor(was / TAU)) {
      this.turns++;
      this.struck.clear();
      if (this.turns >= FLAIL.turns + p.mods.turns || p.st <= 0) this.let = true;
      else if (!this.let) {
        this.tire();
        Snd.play('whirlTurn', { p: p.pos, r: 0.74 + 0.06 * this.turns, v: 0.95 });
      }
    }
    if (this.came > 0.6)
      Flail.sweep(f, this.la, at, out, this.struck, 0.3, (o, h) => {
        Flail.strike(f, o, h.p, vmul(side, sp), FLAIL.dmg * (0.8 + 0.2 * M), FLAIL.poise * (0.75 + 0.25 * M), 'swung', p);
        this.spin *= 0.6; // it costs the swing something to go through a body
        return !f.gone;
      });
    if (Flail.list.length) Hurled.met(hand, this.la, hand, at, 'cut', 0.34); // nothing gets through that
    this.la = at;
    p.trail.add(vmad(at, out, 0.05), vmad(at, out, 0.8), 0.35);
    if (random() < dt * 22 * FX.q && World.height(x, z) < -0.01) FX.splashOrDust([x, 0, z], 0.22);
    // the anchor stays in it, and the chain is straight
    const w = vnorm(vsub(at, hand));
    this.d = vnorm(vlerp(this.d, w, 1 - exp(-20 * dt)));
    this.o = vmad(at, this.d, -this.grip);
    this.q = qmul(qlookZ(this.d, [0, 1, 0]), qaxis(0, 0, 1, this.roll || 0));
    // let go when it is on its way to where he is looking, and not before it has some speed
    if (this.let && this.came > PI * 0.8) {
      const to = this.mark(I, f),
        way = to ? yawOf(at, to.pos) : this.y0,
        e = wrapA(atan2(side[0], side[2]) - way);
      if (abs(e) < da * 0.75 + 0.06 || this.came > (FLAIL.turns + p.mods.turns + 1.2) * TAU) this.fling(at, to, way, sp);
    }
  }
  watch(f) {
    if (this.eye && !f.dead && !f.gone && !this.p.lock) this.p.lock = f;
    this.eye = false;
  }
  // whom to throw it at: the lock, or whoever is nearest the middle of what he sees
  mark(I, f) {
    const p = this.p,
      lk = p.lock && !p.lock.dead && p.lock !== f ? p.lock : null,
      y0 = (this.y0 = I.mag > 0.25 ? I.yaw : G.cam.yaw);
    if (lk && dist2(lk.pos, p.pos) < 11) return lk;
    let best = null,
      bs = 0.8;
    for (const o of G.foes) {
      if (o === f || o.dead || o.dormant || o.gone) continue;
      const d = dist2(o.pos, p.pos);
      if (d > 10) continue;
      const s = abs(wrapA(yawOf(p.pos, o.pos) - y0)) + d * 0.025;
      if (s < bs) {
        bs = s;
        best = o;
      }
    }
    return best;
  }
  fling(at, to, way, sp) {
    const p = this.p,
      f = this.f,
      v = FLAIL.throw * clamp(sp / 17, 0.65, 1) * (1.12 - 0.12 * (f.mass || 1)) * sqrt(p.mods.haul),
      goal = to ? to.core() : [at[0] + sin(way) * 5.5, 0, at[2] + cos(way) * 5.5];
    if (!to) goal[1] = max(World.height(goal[0], goal[2]), p.pos[1] - 4) + 0.5;
    this.f = null;
    this.watch(f);
    Flail.loose(f, Flail.aim(f, at, goal, v), p, to);
    const did = f.ware ? 'hurled' : 'flung';
    G.did[did] = (G.did[did] | 0) + 1;
    this.d = vnorm([sin(way), 0.05, cos(way)]);
    this.phase = 'back';
    this.t = 0;
    this.hold = 0.16;
    this.thrown = true;
    this.from = this.o.slice();
    this.wave = 0.6;
    p.aimF = null;
    p.aimYaw = p.moveYaw = p.turnY = way;
    p.turnT = 0.3;
    p.start('castF', 22);
    Snd.play('whirlLoose', { p: p.pos, r: 0.85 });
    Snd.play('effort', { p: p.pos, v: 0.9, r: 0.92 });
    G.shake(0.2);
    Input.buzz(25);
  }
  go(dt) {
    const p = this.p,
      u = min(1, this.t / this.dur),
      e = this.swung ? lerp(u, 0.5 - 0.5 * cos(PI * u), 0.7) : u * u * (2 - u) * 0.6 + u * 0.4;
    if (this.f && !this.f.dead) {
      // it may have moved
      const f = this.f,
        y = yawOf(this.a, f.pos),
        n = f.r + p.r + 0.62;
      this.b = [f.pos[0] - sin(y) * n, 0, f.pos[2] - cos(y) * n];
      p.yaw = p.moveYaw = dampA(p.yaw, y, 14, dt);
    }
    p.pos[0] = lerp(this.a[0], this.b[0], e);
    p.pos[2] = lerp(this.a[2], this.b[2], e);
    const g0 = this.a[1],
      g1 = World.height(this.b[0], this.b[2], this.f ? this.f.pos[1] : this.h.to ? this.h.to[1] : this.h.p[1]);
    p.pos[1] = lerp(g0, g1, e) + this.arc * 4 * u * (1 - u);
    p.v[0] = p.v[1] = 0;
    this.hang();
    if (u >= 1) {
      p.pos[1] = g1;
      if (this.f) this.rip();
      else {
        const h = this.h;
        this.phase = 'back';
        this.t = 0;
        this.hold = 0;
        this.from = this.o.slice();
        p.start('landH', 18);
        p.mo.drop(1.6);
        Impact.land(p.pos, 1.1, { snd: 'landHeavy' });
        if (h.on) h.on(p);
        if (h.once) h.remove();
      }
    }
  }
  strain(dt) {
    this.hang();
    if (random() < dt * 30) FX.sparks(this.h.p, 1, [0, 1, 0], [2.4, 1.3, 0.5], 2);
    if (this.t > 0.3) {
      const h = this.h;
      G.shake(0.35);
      if (h.on) h.on(this.p);
      if (h.once) h.remove();
      this.free();
    }
  }
  // the grip is within reach: take it in both hands and tear it out
  rip() {
    const p = this.p,
      f = this.f;
    this.end(0.1);
    p.start('castR', 18);
    p.last = HC.castR;
    p.aimF = f;
    p.aimYaw = yawOf(p.pos, f.pos);
    p.mo.drop(1.3);
    Snd.play('catch', { p: p.pos });
    FX.splashOrDust(p.pos, 0.5);
  }
  free() {
    if (this.f && this.f.fall instanceof Fall) this.f.fall.pin = null; // (some have only a number there)
    if (this.f && this.f.ware) this.letGo(this.f);
    this.phase = 'back';
    this.t = 0;
    this.hold = 0.04;
    this.from = this.o.slice();
    if (this.p.state !== 'landH') this.p.start('castB', 14);
  }
  // a jar that comes off the chain on its way goes on as it went, and falls
  letGo(f) {
    this.f = null;
    if (f.gone) return;
    const l = vlen(f.go);
    Flail.take(f);
    Flail.loose(f, vadd(vmul(f.go, l > 7 ? 7 / l : 1), [0, 0.6, 0]), this.p);
  }
  back(dt, hand) {
    if (this.t < this.hold) {
      this.wave = min(0.7, this.wave + dt * 4);
      return;
    }
    if (this.thrown) {
      this.thrown = false;
      this.p.start('castB', 12);
    }
    const d = vdist(this.from, hand),
      T = clamp(d / 21, 0.14, 0.5),
      u = min(1, (this.t - this.hold) / T),
      e = u * u * 0.6 + u * 0.4,
      q = vlerp(this.from, hand, e);
    q[1] += sin(PI * u) * (0.25 + d * 0.05);
    const g = World.height(q[0], q[2]) + 0.12;
    if (q[1] < g) q[1] = g;
    this.o = q;
    this.roll += dt * 9;
    const w = vnorm(vsub(q, hand));
    this.d = vnorm(vlerp(this.d, vdist(q, hand) > 0.3 ? w : this.p.rig.swordD, 1 - exp(-12 * dt)));
    this.q = qmul(qlookZ(this.d, [0, 1, 0]), qaxis(0, 0, 1, this.roll * (1 - u)));
    this.wave = 0.35 * (1 - u);
    if (u >= 1) {
      this.end(0.07);
      Snd.play('catch', { p: this.p.pos });
      this.p.mo.recoil.v -= 4;
      if (this.p.state === 'castB') this.p.start('castC', 20);
    }
  }
  // give the anchor back to the hand
  end(back) {
    const b = this.p.body,
      f = this.f;
    if (f && f.fall instanceof Fall && this.phase !== 'swing') f.fall.pin = null;
    if (f && f.ware && this.phase !== 'swing') this.letGo(f);
    // struck, or rolled away, with someone still on the chain: it goes where it was going
    if (this.phase === 'swing' && f && !f.gone) {
      this.watch(f);
      Flail.loose(f, vmul([-cos(this.ang), 0.05, sin(this.ang)], min(6, this.spin * this.len * 0.5)), this.p);
    }
    this.phase = '';
    this.thrown = false;
    this.whirl = 0;
    this.f = this.h = null;
    b.line = null;
    if (b.swordFree) {
      b.swordFree.k = 0.999;
      b.swordFree.back = back;
    }
  }
  drop() {
    if (this.on) this.end(0.2);
  }
  // the chain from hand to pommel: it sags when slack, ripples when it runs, and goes straight under load
  rope(dt, hand) {
    const b = this.p.body,
      E = vadd(this.o, qrot(this.q, [0, 0, -0.223])),
      L = vdist(hand, E),
      taut = this.phase === 'bite' || this.phase === 'come' || this.phase === 'go' || this.phase === 'strain' || this.phase === 'swing';
    this.tight = damp(this.tight || 0, taut ? 1 : this.phase === 'fly' ? 0.55 : 0, taut ? 18 : 7, dt);
    const n = 15,
      l = (b.line = b.line || []),
      d = L > 1e-4 ? vmul(vsub(E, hand), 1 / L) : [0, 0, 1],
      s = vnorm(vcross(d, [0, 1, 0])),
      w = vcross(s, d),
      sag = (1 - this.tight) * min(0.5, 0.05 * L),
      A =
        (this.wave || 0) * min(0.28, 0.045 * L) * (1 - this.tight * 0.75) +
        (taut ? 0.012 * (0.5 + 0.5 * sin(this.t * 90)) * exp(-this.t * 7) * L * 0.3 : 0),
      t = this.p.t;
    l.length = n;
    for (let i = 0; i < n; i++) {
      const u = i / (n - 1),
        k = sin(PI * u),
        a = u * (5 + L * 0.5) - t * 34;
      const q = vmad(vlerp(hand, E, u), s, A * k * sin(a));
      q[0] += w[0] * A * k * cos(a * 0.8);
      q[1] += w[1] * A * k * cos(a * 0.8) - sag * k;
      q[2] += w[2] * A * k * cos(a * 0.8);
      l[i] = q;
    }
  }
}

// ───────────────────────── wares: a jar, a cask or a basket on the end of the chain ─────────────────────────
// A tap throws the anchor through whatever can be broken. Pressed again and held while it is on its way, it bites the thing instead, and he hauls it in,
// swings it round and throws it, exactly as he does with a light foe (src/actors/flail.js). It bursts on whoever it meets, and what was in it goes over them.
// To the chain a Ware looks like a foe that can be swung: core(), caps(), mass, onHaul(), onSling(). It is no foe to anybody else. What it is made of are
// the parts of the thing it was (Wreck.lift), so it is the same jar, with the same cracks, that stood there.
//   Break.add(…, { haul: { of: { m, … } } })     which of a thing's things can be taken:
//     m       how heavy, 1 is a grown man · tough  how many bodies it goes through before it bursts (1) · hits  how hard it strikes (1)
//     r       how far about the place where it bursts what is in it reaches (metres past its own size)
//     drips   what runs out of it as it goes round, a word of SPILLS · embers  it trails sparks
//     soaks   what goes over whoever is near when it bursts: 'oil', 'water', 'melt' or 'coals' (src/game/soak.js)
//     shards  how many of its pieces stay in whoever it bursts on (2, src/game/stuck.js) · fine  it is of clay, and goes to splinters round the place
//     loose   that kind of part lies in it, and flies out singly
const WARE = {
  reach: 0.17, // how near the anchor has to pass
  sees: 0.4, // radians beside the way he looks in which one is found
  deep: 1.17, // metres from the head of the anchor to where it has bitten
  soaks: 1.15, // metres round the place where it bursts that oil or water reaches, besides its own size
};
class Ware {
  // T: the thing (breaks.js), of: which of its things, l: its body in the wreck, at: where the anchor is in it
  constructor(T, of, l, at) {
    const o = T.d.haul[of];
    Object.assign(this, { T, of, l, o, w: T.wreck, ware: true, state: 'taken', st: 0, gone: false, dead: false, dormant: false, hides: null, story: '', kindName: 'ware' });
    this.mass = o.m;
    this.left = o.tough || 1;
    this.r = clamp(l.r * 0.7, 0.2, 0.5);
    this.pos = [l.x[0], World.height(l.x[0], l.x[2], l.x[1]), l.x[2]];
    this.up = max(0.1, l.x[1] - this.pos[1]);
    this.v = [0, 0];
    this.push = [0, 0];
    this.go = [0, 0, 0]; // how fast it is going
    this.yaw = 0;
    // what of it a body can meet: its lines, from its middle
    this.lines = T.caps.filter(c => c[3] === of).map(([a, b, r]) => [vsub(a, l.x), vsub(b, l.x), r]);
    this.bitten(at);
    this.by = null; // whoever threw it last
    // the fire it carries goes with it
    this.fires = T.flames.filter(f => !f.out && T.wreck.lot[f.part] === T.wreck.lots.indexOf(l)).map(f => ({ p: f.p, home: f.p.slice(), off: vsub(f.p, l.x) }));
    for (const q of T.lamps) if (this.fires.length) this.fires.push({ p: q.p, home: q.p.slice(), off: vsub(q.p, l.x) });
    this.was = this.caps();
  }
  // the anchor is in it there
  bitten(at) {
    const { l } = this;
    this.near = qrot(qconj(l.q), vsub(at, l.x)); // seen from its middle, as it stood
    this.grip = vlen(this.near) + WARE.deep; // and how much of the chain's end that takes up
    this.out = FLAIL.out - 0.3 + min(1.2, vlen(this.near));
    // it hangs on the chain by that place, the rest of it away from the hand. q: how it was turned when it was bitten
    this.hang = { a: vlen(this.near) > 0.06 ? vnorm(vmul(this.near, -1)) : [0, 1, 0], q: l.q.slice(), yaw: null, k: 0, twist: 0, turn: rnd(-2.4, 2.4) };
    this.spin = null;
  }
  // out of the air, on its way to him. d: the way the anchor went
  snatched(at, d) {
    this.up = max(0.1, this.l.x[1] - World.height(this.l.x[0], this.l.x[2], this.l.x[1]));
    this.bitten(at);
    this.set('taken');
    this.by = G.player;
    this.drift = vmad(vmul(this.go, 0.25), d, 4.5);
  }
  // the anchor has stopped it, and pushes it back a little
  gives(dt) {
    if (!this.on || !(dt > 0)) return;
    this.drift = vmul(this.drift, exp(-9 * dt));
    this.put(vmad(this.l.x, this.drift, dt), this.l.q, dt);
  }
  // ───── what the chain and the camera ask of it
  core() {
    return this.l.x.slice();
  }
  lockP() {
    return this.core();
  }
  caps() {
    const { x, q } = this.l;
    return this.lines.map(([a, b, r]) => [vadd(x, qrot(q, a)), vadd(x, qrot(q, b)), r]);
  }
  // where the anchor is in it now
  bite() {
    return vadd(this.l.x, qrot(this.l.q, this.near));
  }
  set(s) {
    this.state = s;
  }
  get on() {
    // the room it is from may have gone, or he has rested and it stands there again
    return !this.gone && this.T.wreck === this.w && this.w.bones && this.l.held;
  }
  // turned so that it hangs out from the hand, that way (out), after k of the time it takes to swing round to that
  hung(out, k, dt) {
    const h = this.hang,
      yaw = atan2(out[0], out[2]);
    if (h.yaw === null) h.yaw = yaw;
    h.k = max(h.k, k);
    h.twist += h.turn * dt;
    const o = dirY(h.yaw);
    return qmul(qaxis(0, 1, 0, yaw - h.yaw), qmul(qaxis(o[0], o[1], o[2], h.twist * h.k), qslerp(h.q, qmul(qfromTo(qrot(h.q, h.a), o), h.q), h.k)));
  }
  put(x, q, dt) {
    const X = this.l.x.slice();
    if (dt > 0) this.go = vmul(vsub(x, X), 1 / dt);
    this.w.put(this.l, x, q);
    this.pos[0] = x[0];
    this.pos[2] = x[2];
    this.pos[1] = World.height(x[0], x[2], x[1]);
    for (const f of this.fires) vcopy(f.p, vadd(x, qrot(q, f.off)));
    if (dt > 0) this.leak(dt);
  }
  // over the ground to him: it leaves its place with a jerk, and is in the air by the time it is there
  onHaul(dt, { dir, t }) {
    if (!this.on) return this.lost();
    const g = World.height(this.pos[0], this.pos[2], this.pos[1]),
      x = [this.pos[0], g + lerp(this.up, 0.72, t * t) + 0.3 * sin(PI * t) + 0.02, this.pos[2]];
    this.put(x, this.hung(vmul(dir, -1), 0.85 * smooth(0, 0.9, t), dt), dt);
  }
  // on the chain (held), or thrown
  onSling(o) {
    if (!o) return;
    if (!this.on) return this.lost();
    const dt = G.dt;
    if (o.held) {
      this.spin = null;
      this.put(o.p, this.hung(o.out, min(1, this.hang.k + dt * 2.4), dt), dt);
      this.go = o.v;
    } else {
      // it goes on turning as it went round, and tumbles over forwards
      if (!this.spin) {
        const s = hypot(o.v[0], o.v[2]) || 1,
          k = 1 / sqrt(max(0.5, this.mass));
        this.spin = [(o.v[2] / s) * rnd(3, 7) * k + rnd(-1.5, 1.5), -rnd(4, 8) * k, (-o.v[0] / s) * rnd(3, 7) * k + rnd(-1.5, 1.5)];
      }
      const w = this.spin,
        a = vlen(w);
      this.put(o.p, a > 1e-3 ? qnorm(qmul(qaxis(w[0] / a, w[1] / a, w[2] / a, a * dt), this.l.q)) : this.l.q, dt);
      this.go = o.v;
    }
    if (dt > 0) this.rake();
  }
  onHook() {
    return 'come';
  }
  // what stands in its way and can be broken is broken on it. Something firm is as good as a wall
  rake() {
    const now = this.caps(),
      s = vlen(this.go);
    if (s > 3)
      for (const [i, c] of now.entries()) {
        const o = this.was[i],
          met = Break.sweep(o[0], o[1], c[0], c[1], c[2] * 0.8, { by: this, but: this.T, hard: BREAK.body[0] * clamp(s / 9, 0.4, 1.3) * sqrt(this.mass), wide: 0.6, d: vnorm(this.go) });
        if (!met.some(t => !t.d.light)) continue;
        this.was = now;
        return this.worn({ p: vlerp(c[0], c[1], 0.5), dir: vnorm(this.go) });
      }
    this.was = now;
  }
  // the way its lines go while its middle goes from a to b (Flail.sweep)
  paths(a, b) {
    const A = vsub(a, this.l.x),
      B = vsub(b, this.l.x);
    return this.caps().map(([p, q, r]) => [vadd(p, A), vadd(q, A), vadd(p, B), vadd(q, B), r * 0.85]);
  }
  // ───── the end of it
  // it has met somebody or something, and stands so much of that. h: { p, dir, on: the foe, thrown: harder than when it is swung }
  worn(h) {
    if (this.gone) return;
    if ((this.left -= h.thrown ? 2 : 1) <= 0) return this.burst(h);
    // it holds for this once, but not all of it
    const d = this.T.d;
    if (this.on) this.less(h);
    Snd.play(d.crack || 'strikeWood', { p: h.p, v: 0.9, r: rnd(0.9, 1.05) });
    Debris.throwChips(h.p, vnorm(vadd(vmul(h.dir, 0.5), [0, 0.7, 0])), d.matter || 'wood', 7, d.chips, vmul(h.dir, 4));
  }
  // pieces come off it, and what is left hangs as it hung
  less({ p, dir, on }) {
    const { x, q } = this.l,
      there = v => vadd(x, qrot(q, v)),
      near = there(this.near),
      a = qrot(q, this.hang.a),
      L = this.lines.map(([b, c, r]) => [there(b), there(c), r]),
      F = this.fires.map(f => f.p.slice()),
      n = this.w.lots.length;
    this.l.v = this.go.slice();
    this.l = this.w.crack(this.l, p, dir, 1.2 / (this.T.d.tough || 1), 0.42);
    if (on) Stuck.into(on, this.w, this.w.lots.slice(n), { p, d: dir, n: 2 });
    const X = this.l.x;
    if (X === x) return; // nothing did
    this.near = vsub(near, X);
    this.lines = L.map(([b, c, r]) => [vsub(b, X), vsub(c, X), r]);
    this.fires.forEach((f, i) => (f.off = vsub(F[i], X)));
    Object.assign(this.hang, { a, q: Q(), yaw: atan2(a[0], a[2]), twist: 0 });
  }
  hurt(d, poise, h = {}) {
    this.worn({ p: h.p || this.core(), dir: h.dir || [0, 1, 0] });
    return 'wood';
  }
  // p: where · dir: which way it was going · on: whom it met · n: out of the wall it met
  burst(h) {
    if (this.gone) return;
    const { T, of, l, w, o } = this,
      d = T.d,
      dir = vnorm(h.dir || this.go),
      s = min(vlen(this.go), 18),
      p = h.p || this.core(),
      by = this.by || G.player,
      shards = o.shards === undefined ? 2 : o.shards,
      ok = this.on;
    this.gone = true;
    this.state = 'gone';
    if (!ok) return this.quench();
    // it stops where it met something, and what it is made of goes on a little
    const v = h.n ? vadd(vmul(this.go, 0.12), vmul(h.n, 1.6)) : vmul(this.go, h.on ? 0.22 : 0.34),
      x = this.core(),
      at = [x[0], World.height(x[0], x[2], x[1]), x[2]];
    const bits = w.burst(l, { p: vlerp(p, x, 0.4), d: h.n ? vnorm(vadd(h.n, [0, 0.5, 0])) : dir, v, w: this.spin || [0, 0, 0], out: 1.5 + 0.09 * s, fine: o.fine ? 0.8 : 0.55, loose: o.loose, alone: h.on ? shards + 2 : 0 });
    if (h.on) Stuck.into(h.on, w, bits, { p, d: dir, n: shards });
    T.roams = true;
    T.far = max(T.far, dist2(T.p, x) + 1.6);
    Snd.play(d.sound || 'breakCrate', { p, v: 1.05, r: rnd(0.94, 1.06), keep: true });
    Debris.throwChips(p, vnorm(vadd(vmul(dir, h.n ? -0.4 : 0.5), [0, 0.8, 0])), d.matter || 'wood', 16, d.chips, vmul(dir, h.n ? -2 : 5));
    FX.dust(p, 7, 0.6, d.chips && vmul(d.chips, 0.6));
    if (at[1] < -0.03 && x[1] < 0.5) FX.splash([x[0], 0, x[2]], 0.9, 20);
    G.shake(clamp(0.5 - dist2(x, G.player.pos) * 0.03, 0.12, 0.4));
    T.give({ p, d: dir, by, hard: 3, wide: 0.6, at, on: h.on || null, ware: this }, of);
    this.quench();
    T.settle();
    Bus.emit('burst', { ware: this, thing: T, of, p, at, v: this.go, on: h.on || null, r: (o.r === undefined ? WARE.soaks : o.r) + l.r * 0.4 });
  }
  // what burned on it is where it was when somebody puts up another
  quench() {
    for (const f of this.fires) {
      const l = this.T.flames.find(o => o.p === f.p);
      if (l && !l.out && this.T.wreck === this.w) Clash.snuff(l, this.go);
      vcopy(f.p, f.home);
    }
    this.fires.length = 0;
  }
  // its ground has gone from under it, or it stands where it stood again
  lost() {
    if (this.gone) return;
    this.gone = true;
    this.state = 'gone';
    this.l.held = false;
    this.quench();
  }
  // a little of what is in it runs out over the rim as it goes round
  leak(dt) {
    const o = this.o;
    if (o.drips && Wounds.level !== 'none' && (this.drop = (this.drop || 0) - dt * clamp(vlen(this.go) / 6, 0, 1.6)) < 0) {
      this.drop = fxr(0.03, 0.08);
      const u = this.lines[(fx01() * this.lines.length) | 0],
        p = vadd(this.l.x, qrot(this.l.q, vlerp(u[0], u[1], fx01())));
      Spill.bead(Spill.id(o.drips), p[0], p[1], p[2], this.go[0] * 0.5 + fxr(-0.4, 0.4), this.go[1] * 0.4 + fxr(0, 0.8), this.go[2] * 0.5 + fxr(-0.4, 0.4), fxr(0.004, 0.011), 1.4, 2);
    }
    if (o.embers && fx01() < dt * 38 * FX.q) FX.embers(vadd(this.l.x, [0, 0.1, 0]), 1, 0.7, [2.4, 0.9, 0.2]);
  }
}
const Wares = {
  // the anchor has gone through what he could have thrown (Cast.fly). The third time, he is told
  wasted(L) {
    const t = L.find(t => t.d.haul);
    if (!t || G.did.hurled || (G.did.smashed = (G.did.smashed | 0) + 1) !== 3 || !Opt.get('hints')) return;
    const n = t.d.called;
    UI.note({ title: `Throw a ${n}`, text: `Throw your anchor at a ${n}. While it’s flying, press the button again and hold it, and you swing the ${n} round you. Let go to throw it.`, secs: 8, wait: 20, again: () => (G.did.smashed = 1) });
  },
  // can that one be taken off its place? A thing that has lost half of itself has spilt what it held
  whole: (t, of) => !!(t.d.haul && t.d.haul[of] && !t.done.has(of) && !(t.empty && !t.due)),
  // the middle of it
  mid(t, of) {
    const L = t.caps.filter(c => c[3] === of);
    return vmul(L.reduce((a, c) => vadd(a, vadd(c[0], c[1])), [0, 0, 0]), 0.5 / L.length);
  },
  // those that stand within reach of p → [{ t, of, p: the middle of it }]
  near(p, reach) {
    const L = [];
    for (const t of Break.list) {
      if (!t.d.haul || dist2(t.p, p) > reach + t.far) continue;
      for (const of in t.d.haul) {
        if (!this.whole(t, +of)) continue;
        const m = this.mid(t, +of),
          d = dist2(m, p);
        if (d > 1.2 && d < reach + 0.6) L.push({ t, of: +of, p: m });
      }
    }
    return L;
  },
  // the one the anchor meets on its way from a0–b0 to a1–b1 (b: its point), flying along d → a Ware, or null
  at(a0, b0, a1, b1, d, by) {
    const x = b1[0],
      z = b1[2];
    let best = null;
    for (const t of Break.list) {
      if (!t.d.haul || (t.empty && !t.due) || abs(t.p[0] - x) > t.far + 1.8 || abs(t.p[2] - z) > t.far + 1.8) continue;
      const L = (t.wreck ? t.left : t.shell).filter(c => this.whole(t, c[3])),
        // what keeps people out of it is wider than it is, and stops the point first
        stop = World.blockers(x, z, 0.08).some(s => s.thing === t && hypot(s[0] - x, s[1] - z) < s[2] + 0.08),
        h = L.length && G.sweep(a0, b0, a1, stop ? vmad(b1, d, 0.35) : b1, L, stop ? 0.45 : WARE.reach);
      if (h && (!best || h.s < best.h.s)) best = { t, h };
    }
    if (!best) return null;
    const { t, h } = best,
      l = t.lift(h.part, by);
    // the point goes in as deep as half its thickness
    return l && new Ware(t, h.part, l, vlerp(h.p, vmad(h.p, d, 0.2), 0.5));
  },
};

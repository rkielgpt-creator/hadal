










const HURLED = {
  dmg: [5, 11],
  heavy: 0.72,
  light: 1.5,
  back: 14.5,
  late: 0.05,
  front: 1.25,
  beside: 0.45,
  oil: 14,
  fires: [1.8, 2.4],
  share: 0.36,
  crabs: 2,
  rolls: 0.5,
};
const Hurled = {
  him() {
    const p = G.player,
      f = GoreHero.ready(p);
    if (f.caps) return f;

    const of = k => ({ get: () => p[k] });
    Object.defineProperties(f, { v: of('v'), yaw: of('yaw'), dead: of('dead'), hp: of('hp'), state: of('state'), doing: { get: () => (this.rolling(p) ? 'roll' : '') } });
    return Object.assign(f, { hero: true, r: p.r, gone: false, dormant: false, seed: 0, fires: HURLED.fires, caps: () => p.caps(), sear: d => this.sear(d), onSoak: what => what === 'water' && this.wet(p) });
  },
  rolling: p => p.state === 'roll' || p.state === 'back',

  wet(p) {
    if (!(p.heat > 0)) return;
    p.heat = 0;
    for (let i = 0; i < 9; i++) Soak.steam(p.body.blade(fxr(0.2, 1.3)), fxr(0.7, 1.2));
    Snd.play('sizzle', { p: p.body.blade(0.8), v: 0.8 });
  },

  sear(d) {
    const p = G.player;
    if (p.dead || G.cut) return;
    p.hp = max(min(p.hp, 1), p.hp - d * HURLED.share * G.easy * p.mods.hurt);
    p.healT = 0;
    G.hurtK = max(G.hurtK || 0, 0.4);
  },

  coming(p) {
    let best = null,
      bs = 11;
    for (const q of Flail.list) {
      if (!q.f.ware || q.f.gone || q.done || q.by === p) continue;
      const c = q.f.core(),
        d = dist2(c, p.pos);
      if (d < bs && (p.pos[0] - c[0]) * q.v[0] + (p.pos[2] - c[2]) * q.v[2] > 0) {
        bs = d;
        best = q;
      }
    }
    return best;
  },

  ahead(q, o, sp) {
    const c = q.f.core();
    let T = 0;
    for (let k = 0; k < 3; k++) T = vdist(vmad(c, q.v, T), o) / sp;
    const x = vmad(c, q.v, T);
    x[1] -= 4.9 * T * T;
    return x;
  },

  meets(q, c, flat) {
    const p = G.player,
      w = q.f;
    if (p.dead || q.hit.has(p)) return false;
    const off = vdist(c, p.chest) - w.r;
    if (off < HURLED.light && p.raised(c) && flat[0] * (p.pos[0] - c[0]) + flat[2] * (p.pos[2] - c[2]) > 0) return this.flared(q, c, flat), true;

    if (off < 1.1 && (p.cast.phase === 'ring' || p.cast.phase === 'swing')) return this.cut(q, this.skin(w, p.cast.o || p.chest), dirY(p.yaw + PI / 2)), true;

    const k = p.clip;
    if (off < 0.8 && k && k.win && k.atk && k.win.some(h => p.ct > h[0] - HURLED.late && p.ct < h[1] + HURLED.late) && abs(wrapA(yawOf(p.pos, c) - p.yaw)) < HURLED.front) {
      this[k.heavy ? 'back' : 'cut'](q, this.skin(w, p.chest), vsub(p.body.blade(1.3), p.lastB || p.pos));
      return true;
    }
    let h = null;
    for (const [a0, b0, a1, b1, r] of w.paths(q.at, c)) h = h || G.sweep(a0, b0, a1, b1, p.caps(), r * 0.9);
    if (!h) return false;
    q.hit.add(p);
    const r = p.takeHit({ dmg: HURLED.dmg[0] + HURLED.dmg[1] * w.mass, kind: w.mass >= HURLED.heavy ? 'heavy' : 'light', foe: q.by, parry: false, from: vmad(p.pos, flat, -2) });
    if (r === 'none' || r === 'dodge') return false;
    w.burst({ p: h.p, dir: vnorm([flat[0], 0.1, flat[2]]), on: this.him() });
    return true;
  },

  flared(q, c, flat) {
    const p = G.player,
      w = q.f,
      off = vnorm([-flat[0], 0.35, -flat[2]]),
      m = vlerp(p.body.flame, c, 0.6);
    w.go = vmul(flat, 4);
    w.spent = true;
    w.burst({ p: c, dir: flat, n: off });
    FX.dome(m, 2.6, [2.2, 1.1, 0.4], 0.45);
    FX.flash(m, 2, [3.4, 1.8, 0.7], 0.3);
    FX.sparks(m, 26, off, [3.4, 1.9, 0.8], 7);
    FX.embers(m, 16, 3);
    p.flareK = max(p.flareK, 8);
    p.st = min(100, p.st + 20);
    p.mo.shove(-2.4, 1);
    G.hitstop(0.07);
    G.shake(0.4);
    Input.buzz(45);
    Snd.play('parry', { p: p.pos, v: 0.75, r: 1.14 });
    if (w.o.soaks === 'oil') this.blaze(c, off);
    this.answered('light', q, w);
  },

  blaze(c, off) {
    Snd.play('oilCatch', { p: c, v: 1, r: 0.9 });
    FX.flash(c, 2.4, [2.6, 1, 0.24], 0.5);
    for (let i = 0; i < 26 * FX.q; i++) {
      const n = vnorm([fxr(-1, 1), fxr(-0.6, 1), fxr(-1, 1)]),
        h = fxr(0.35, 0.95),
        v = vadd(vmul(off, fxr(0.6, 2.6)), [n[0] * 1.1, fxr(0.1, 1.2), n[2] * 1.1]);
      FX.tongue(vmad(c, n, fxr(0.1, 0.45)), v, vmul(vnorm([v[0] * 0.25, 1, v[2] * 0.25]), h), h * fxr(0.26, 0.4), fxr(0.3, 0.75));
    }
    FX.embers(c, 30, 3, [2.6, 0.95, 0.22]);
    const at = [c[0], World.height(c[0], c[2], c[1]), c[2]];
    for (const t of [0.12, 0.42]) G.after(t, () => Break.kindle(at, 1.1));
  },

  met(a0, b0, a1, b1, how, wide = 0.26) {
    for (const q of Flail.list) {
      const w = q.f;
      if (!w.ware || w.gone || q.done || q.by === G.player) continue;
      const h = G.sweep(a0, b0, a1, b1, w.caps(), wide);
      if (!h) continue;
      if (how === 'bite') this.bitten(q, h.p, vnorm(vsub(b1, a1)));
      else this[how](q, this.skin(w, h.p), vsub(b1, b0));
      return w;
    }
    return null;
  },

  skin(w, p) {
    const c = w.core(),
      d = vsub(p, c),
      l = vlen(d);
    return vmad(c, l > 1e-3 ? vmul(d, 1 / l) : [0, 1, 0], min(l, w.r * 0.8));
  },

  cut(q, p, sw) {
    const w = q.f,
      go = vlen(sw) > 1e-3 ? vnorm(sw) : vnorm(vmul(w.go, -1));
    w.go = vadd(vmul(w.go, 0.12), vmul(go, 6));
    w.spent = true;
    w.burst({ p, dir: vnorm([go[0], 0.25, go[2]]) });
    G.player.mo.recoil.v -= 4;
    G.hitstop(0.06);
    G.shake(0.25);
    Input.buzz(30);
    this.answered('cut', q, w);
  },

  back(q, p) {
    const w = q.f,
      me = G.player,
      to = q.by && !q.by.dead && !q.by.gone ? q.by : null,
      from = w.core(),
      goal = to ? to.core() : vadd(vmad(me.pos, dirY(me.yaw), 7), [0, 0.9, 0]);
    Object.assign(q, { by: me, to, leans: 3.2, t: 0, at: from, hit: new Set([w, me]), saw: new Set(), v: Flail.aim(w, from, goal, HURLED.back) });
    w.by = me;
    w.spin = null;
    w.go = q.v.slice();
    const d = vnorm(q.v);
    Snd.play('batted', { p, r: 1.1 - 0.16 * w.mass });
    Snd.play(w.T.d.crack || 'strikeWood', { p, v: 0.7, r: 0.85 });
    FX.sparks(p, 30, d, [3.2, 2, 0.9], 9);
    FX.flash(p, 1.2, [2.4, 1.6, 0.8], 0.2);
    Debris.throwChips(p, vnorm(vadd(d, [0, 0.5, 0])), w.T.d.matter || 'wood', 6, w.T.d.chips, vmul(d, 5));
    me.mo.recoil.v -= 9;
    G.hitstop(0.11);
    G.slowmo(0.22, 0.45);
    G.shake(0.45);
    G.kick(0.07);
    Input.buzz(60);
    this.answered('back', q, w);
  },

  bitten(q, p, d) {
    const w = q.f;
    Flail.list = Flail.list.filter(o => o !== q);
    w.snatched(p, d);
    this.answered('catch', q, w);
  },
  answered(how, q, ware) {
    G.did.hurledBack = (G.did.hurledBack | 0) + 1;
    Bus.emit('answered', { how, ware, foe: q.by });
  },

  step(dt) {
    const p = G.player,
      f = GoreHero.f,
      rolls = !!p && this.rolling(p);
    if (rolls && !this.was && f && f.soak) this.rolled(f, f.soak);
    this.was = rolls;
    const s = f && f.soak;
    if (!s || !(dt > 0)) return;

    if (s.oil > 0 && World.height(p.pos[0], p.pos[2], p.pos[1]) < -0.12 && p.pos[1] < 0.08) s.oil = max(0, s.oil - dt * 0.8);
  },

  rolled(f, s) {
    const c = f.core();
    if (s.fire > 0) {
      const left = s.fire * (1 - HURLED.rolls) - 0.3;
      if (left < 0.5) return Soak.out(f);
      s.fire = left;
      for (let i = 0; i < 5 * FX.q; i++) Soak.steam(Soak.spot(f)[0], 0.8);
    } else if (s.oil > 0.05) {
      s.oil = max(0, s.oil - HURLED.rolls);
      Spill.burst([c[0], c[1] - 0.6, c[2]], [0, 0.6, 0], { blood: 'oil', amount: 0.7, speed: 2, wide: 1 });
    }
  },
  clean() {
    const s = GoreHero.f && GoreHero.f.soak;
    if (s) s.oil = s.water = s.fire = s.seen = s.hot = 0;
  },
};

Hurled.near = e => (e.ware.by && e.ware.by !== G.player && !e.ware.spent && !G.player.dead ? Hurled.him() : null);
Bus.on('oiled', ({ foe }) => {
  if (foe.hero) Answer.tell('oiledHim', 'You\u2019re covered in oil', 'Don\u2019t raise your lantern now, or the oil on you catches fire. Roll twice to get it off, or walk into the sea.', { now: true, wait: 5 });
});
Bus.on('lifts', () => Answer.tell('lifted', 'It\u2019s about to throw that', 'Strike the foe before it throws, and the thing breaks over its own head. If it\u2019s already flying at you, roll, or strike it out of the air.'));
Bus.on('kicks', () => Answer.tell('booted', 'It\u2019s about to kick that at you', 'Roll, or strike the thing out of the air. A heavy strike sends it back.'));
for (const ev of ['rest', 'respawn', 'title']) Bus.on(ev, () => Hurled.clean());
{
  const { step } = FX;
  FX.step = function (dt) {
    step.call(this, dt);
    Hurled.step(dt);
  };
}

// ───────────────────────── ground that burns ─────────────────────────
// Molten metal on the floor. Scald.pour(x, z, radius, { dmg, foe, time, spread, all, metal }): it spreads for a moment and stays bright for a few seconds, and burns
// the hero if he stands in it. Once a skin has formed on it (it goes red, then dark) it can be walked on. How it looks is Stains' business (src/core/spill.js)
// Foes know where they have put theirs, and burn only when they are thrown down into it. `all`: nobody put it there on purpose, and it burns whoever comes.
// metal: what it is (SPILLS), 'slag' if neither the pour nor its foe says
const Scald = {
  list: [],
  wait: 0,
  pour(x, z, r, o = {}) {
    if (World.height(x, z) < -0.05) {
      // into water: it goes out at once, and the water does not take it kindly
      FX.splash([x, 0, z], r, 14);
      for (let i = 0; i < 6; i++) FX.add({ p: [x + rnd(-r, r), 0.1, z + rnd(-r, r)], v: [rnd(-0.2, 0.2), rnd(0.8, 1.6), rnd(-0.2, 0.2)], t: 1, s: 0.15, s1: rnd(0.5, 0.9), c: [0.4, 0.42, 0.42], a: 0.35, l: rnd(0.8, 1.5), d: 1.2 });
      Snd.play('sizzle', { p: [x, 0, z], v: 1 });
      return null;
    }
    Stains.pool(x, z, r, o.metal || (o.foe && o.foe.metal) || 'slag', o.spread || 1);
    Snd.play('sizzle', { p: [x, 0, z], v: 0.55, r: rnd(0.8, 0.95) });
    if (this.list.length > 23) this.list.shift();
    const s = { x, z, r, t: 0, time: o.time || 3, spread: o.spread || 1, dmg: o.dmg || 7, foe: o.foe || null, all: !!o.all };
    this.list.push(s);
    return s;
  },
  // water runs over it: it is black before one has seen it happen
  douse(x, z, r) {
    let n = 0;
    for (let i = this.list.length - 1; i >= 0; i--) {
      const s = this.list[i];
      if (s.oil || hypot(s.x - x, s.z - z) > r + s.r * 0.6) continue;
      const g = World.height(s.x, s.z);
      for (let j = 0; j < 7 * FX.q; j++) Soak.steam([s.x + fxr(-s.r, s.r), g + 0.05, s.z + fxr(-s.r, s.r)], fxr(0.7, 1.2));
      Snd.play('sizzle', { p: [s.x, g, s.z], v: 0.9 });
      this.list.splice(i, 1);
      n++;
    }
    Stains.quench(x, z, r * 1.25);
    return n;
  },
  // is this place too hot to stand on?
  at(x, z, room = 0) {
    for (const s of this.list) if (s.t > 0.1 && hypot(x - s.x, z - s.z) < s.r * 0.86 * (1 - exp((-3.2 * s.t) / s.spread)) + room) return s;
    return null;
  },
  step(dt) {
    this.wait -= dt;
    if (!this.list.length) return;
    for (let i = this.list.length - 1; i >= 0; i--) if ((this.list[i].t += dt) > this.list[i].time) this.list.splice(i, 1);
    // what grows there burns away
    for (const s of this.list) if (!s.seared && s.t > 0.1) {
      s.seared = true;
      Undergrowth.clear(s.x, s.z, s.r, 2.4);
    }
    this.foes();
    const p = G.player;
    if (!p || p.dead || this.wait > 0 || p.pos[1] > World.height(p.pos[0], p.pos[2]) + 0.25) return;
    const s = this.at(p.pos[0], p.pos[2], 0.04);
    if (!s) return;
    this.wait = 0.55;
    if (p.takeHit({ dmg: s.dmg, kind: 'light', parry: false, foe: s.foe && !s.foe.gone ? s.foe : null, from: [s.x, 0, s.z] }) !== 'hit') return;
    const q = [p.pos[0], p.pos[1] + 0.1, p.pos[2]];
    FX.embers(q, 12, 1.2, [2, 0.5, 0.1]);
    Snd.play('sizzle', { p: q, v: 0.7, r: rnd(0.95, 1.1) });
  },
  FOE: 2.2, // times what it does to the hero, twice a second
  // nothing to those who are made of it
  proof: f => !!Wounds.facts(f).blood.hot,
  foes() {
    for (const f of G.foes) {
      if (f.gone || f.dormant || f.within || f.far || G.time < (f.scaldT || 0)) continue;
      const lies = (f.fall && f.fall.on) || f.state === 'slung',
        q = lies ? f.core() : f.pos,
        s = this.at(q[0], q[2], lies ? 0.25 : f.r * 0.4),
        g = s && World.height(q[0], q[2]);
      if (!s || !(s.all || lies) || q[1] > g + (lies ? 0.5 : 0.3) || this.proof(f)) continue;
      f.scaldT = G.time + 0.5;
      const at = [q[0], g + (lies ? 0.12 : 0.2), q[2]];
      if (!f.dead) f.hurt(s.dmg * this.FOE, 13, { p: at, dir: [0, 1, 0], part: 'leg', by: G.player, move: 'melt' });
      // it chars from the ground up, for as long as it is in it
      Wounds.burn(f, at, lies ? 0.75 : 0.4, 0.85);
      FX.embers(at, 12, 1.5, [2, 0.55, 0.1]);
      for (let i = 0; i < 2; i++) FX.add({ p: at, v: [rnd(-0.2, 0.2), rnd(0.6, 1.2), rnd(-0.2, 0.2)], t: 1, s: 0.12, s1: rnd(0.4, 0.8), c: R.dust[0] > 0 ? vmul(R.dust, 0.6) : [0.05, 0.045, 0.045], a: 0.4, l: rnd(0.9, 1.6), d: 1.1 });
      Snd.play('sizzle', { p: at, v: 0.75, r: rnd(0.8, 0.95) });
    }
  },
};
{
  const { step } = FX;
  FX.step = function (dt) {
    step.call(this, dt);
    Scald.step(dt);
  };
  const wipe = Stains.wipe;
  Stains.wipe = function () {
    wipe.call(this);
    Scald.list.length = 0;
  };
}

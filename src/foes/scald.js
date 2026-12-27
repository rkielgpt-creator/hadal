// ───────────────────────── ground that burns ─────────────────────────
// Molten metal on the floor. Scald.pour(x, z, radius, { dmg, foe, time, spread }): it spreads for a moment and stays bright for a few seconds, and burns
// whoever stands in it. Once a skin has formed on it (it goes red, then dark) it can be walked on. How it looks is Stains' business (src/core/spill.js)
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
    Stains.pool(x, z, r, 'slag', o.spread || 1);
    Snd.play('sizzle', { p: [x, 0, z], v: 0.55, r: rnd(0.8, 0.95) });
    if (this.list.length > 23) this.list.shift();
    const s = { x, z, r, t: 0, time: o.time || 3, spread: o.spread || 1, dmg: o.dmg || 7, foe: o.foe || null };
    this.list.push(s);
    return s;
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

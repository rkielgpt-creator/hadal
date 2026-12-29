// ───────────────────────── being there: the heart when little life is left, fires and falling water you can hear, the lantern waking ─────────────────────────
// Listens to the Bus and asks for nothing. Emits `heart` { k: 0..1 how near the end } on each beat, for whoever wants to beat with it.
const Senses = {
  t: 0, // seconds to the next beat
  here: new Map(), // things that sound where they stand: thing → handle
  look: 0,
  miss: {},
  frame(dt) {
    const p = G.player;
    if (!p || !p.pos) return;
    this.heart(p, dt);
    this.iron(p);
    if ((this.look -= dt) < 0) {
      this.look = 0.35;
      this.listen(p);
    }
  },
  heart(p, dt) {
    const k = p.hp / ((p.maxHp || 100) * 0.27);
    if (G.mode !== 'play' || G.cut || p.dead || p.hp <= 0 || k >= 1) {
      this.t = 0.25;
      return;
    }
    if ((this.t -= dt) > 0) return;
    this.t = 0.6 + 0.5 * k;
    G.hurtK = max(G.hurtK, 0.35 + (0.5 - 0.2 * k) * G.calm); // the dark edge closes a little with each beat
    Bus.emit('heart', { k: 1 - k });
  },
  // a heavy blow held back: the anchor takes the lantern's heat and begins to sing
  iron(p) {
    const on = p.charge > 0 && p.charge < 1 && p.clip && p.clip.hold && p.ct < p.clip.hold + 0.01;
    if (on && !this.sing && !(this.miss.chargeUp > G.time)) {
      const h = Snd.at('chargeUp', p.pos, { v: 0.3, reach: 12 });
      if (h.dead) this.miss.chargeUp = G.time + 5;
      else this.sing = h;
    }
    const h = this.sing;
    if (!h) return;
    if (!on) {
      h.stop(0.05);
      this.sing = null;
      return;
    }
    h.move(p.body.blade(0.8));
    h.vol(0.3 + 0.7 * p.charge);
    h.rate(1 + 0.5 * p.charge * p.charge);
  },
  // the nearest bowls of cold fire and any wall of water near by
  listen(p) {
    const want = new Map(),
      add = (o, name, at, r, v) => {
        const d = dist2(at, p.pos);
        if (d < r) want.set(o, { name, at, v, d });
      };
    if (G.mode === 'play' || G.mode === 'title') {
      const f = World.flames
        .filter(f => f.bowl && (f.on === undefined || f.on > 0.2) && dist2(f.p, p.pos) < 8)
        .sort((a, b) => dist2(a.p, p.pos) - dist2(b.p, p.pos));
      for (const q of f.slice(0, 2)) add(q, q.cold ? 'coldFlame' : 'warmFlame', q.p, 8, 0.8);
      for (const s of FX.surf) if (s.k === 0 && s.keep && (s.a === undefined || s.a > 0.25)) add(s, 'waterWall', [s.m[12], 1.6, s.m[14]], 22, 1);
    }
    for (const [o, h] of this.here)
      if (!want.has(o)) {
        h.stop(0.4);
        this.here.delete(o);
      }
    for (const [o, w] of want) {
      const h = this.here.get(o);
      if (h && !h.dead) h.move(w.at);
      else if (!(this.miss[w.name] > G.time)) {
        const n = Snd.at(w.name, w.at, { v: w.v, reach: w.name === 'waterWall' ? 9 : 3.5, amb: true });
        if (n && !n.dead) this.here.set(o, n);
        else this.miss[w.name] = G.time + 5; // still on its way, or the sound is off
      }
    }
  },
};
Bus.on('frame', e => Senses.frame(e.raw));
// back at the beacon: dark for a moment, one breath, then the lantern takes
Bus.on('respawn', () => {
  const p = G.player;
  p.lampK = 0;
  G.after(0.25, () => Snd.play('breathTired', { p: p.pos, v: 0.45 }));
  G.after(0.6, () => Snd.play('flareUp', { p: p.pos, v: 0.6, r: 0.85 }));
});

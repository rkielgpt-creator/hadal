// ───────────────────────── what is slippery underfoot ─────────────────────────
// Lamp oil that has run out on the ground takes the feet from under whoever runs across it. A foe that comes for him over it goes down on its back, slides on
// and gets up with the oil all over it, and then any flame will do. One that walks is safe, and so is one that has just learnt it: for a while it picks its way.
// The great ones are too heavy to notice. He has lead under his boots and keeps his feet, but a roll across it carries him farther.
//   Slick.at(x, z)      → the pool that is there, or null. One that burns is not slippery any more
//   f.skids(v)          how a creature goes down: v is how it moves over the ground, [x, 0, z] in metres a second. → false if it keeps its feet
const SLICK = {
  runs: 2.2, // metres a second from which a foe can't keep its feet
  warm: 0.35, // seconds until a pool has run out far enough
  wise: 9, // seconds that one who fell picks its way
  oil: 0.55, // of all the oil it can carry, comes off the ground onto it
  rub: 0.018, // how the ground holds a body that slides on it, where it is 0.16 elsewhere
  roll: 1.45, // times as far as he rolls elsewhere
};
const Slick = {
  was: new WeakMap(), // who came near a pool: where they were, how fast they go, and since when they know
  at(x, z, in_ = 0.85) {
    for (const o of Break.oil) if (!o.lit && o.t > SLICK.warm && hypot(o.x - x, o.z - z) < o.r * min(1, o.t) * in_) return o;
    return null;
  },
  step(dt) {
    if (!Break.oil.length || !(dt > 0)) return;
    for (const f of G.foes) {
      if (!f.mind || f.dormant || f.gone || f.keeper || f.heft) continue;
      const near = Break.oil.some(o => hypot(o.x - f.pos[0], o.z - f.pos[2]) < o.r + 2.5),
        w = this.was.get(f);
      if (f.fall) f.fall.rub = near && f.fall.on && this.on(f) ? SLICK.rub : FALL_RUB;
      if (!near) {
        if (w) w.p = null;
        continue;
      }
      if (!w) {
        this.was.set(f, { p: f.pos.slice(), v: [0, 0, 0], wise: -99 });
        continue;
      }
      if (w.p) for (const k of [0, 2]) w.v[k] = damp(w.v[k], (f.pos[k] - w.p[k]) / dt, 22, dt);
      else w.v = [0, 0, 0];
      w.p = f.pos.slice();
      if (f.dead || f.crawling || G.time - w.wise < SLICK.wise || !/^(calm|wary|notice|fight|attack|hit)$/.test(f.state)) continue;
      const v = vlen(w.v);
      if (v < SLICK.runs || v > 16 || !this.at(f.pos[0], f.pos[2])) continue;
      w.wise = G.time;
      if (f.skids(w.v)) this.down(f, v);
    }
  },
  on(f) {
    const c = f.core();
    return !!this.at(c[0], c[2], 1);
  },
  down(f, v) {
    const p = [f.pos[0], max(0, World.height(f.pos[0], f.pos[2])) + 0.04, f.pos[2]];
    Snd.play('skid', { p, v: 0.9, r: rnd(0.72, 0.84) });
    Snd.play('layWet', { p, v: 0.7, r: rnd(0.8, 0.95) });
    G.after(0.3, () => !f.gone && Soak.oil(f, SLICK.oil, f.core())); // it lies in it
    Bus.emit('slick', { foe: f, v });
    Answer.tell('slick', 'It slipped on the oil', 'Foes who run over spilled oil fall down, and the oil sticks to them. Raise your lantern beside them, and they burn.');
  },
  // how far a roll of his goes, against one on dry ground
  far(p) {
    if (!Break.oil.length || !this.at(p.pos[0], p.pos[2], 1)) return 1;
    if (!p.ev.slick) {
      p.ev.slick = 1;
      Snd.play('skid', { p: p.pos, v: 0.6, r: 0.8 });
    }
    return SLICK.roll;
  },
};
Bus.on('frame', e => Slick.step(e.dt));

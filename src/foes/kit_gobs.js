// ───────────────────────── creature kit, part 6: what they throw, spit and cough up ─────────────────────────
// A gob is a handful of something that flies in an arc and shines, so that it is seen in time. It bursts on him, on a wall, or on the floor.
//   Gobs.throw(f, from, { at, speed, up, r, dmg, kind, c, k, slow, wide, onHit, onLand, scald })
// at: where it is meant to come down (his feet, if left out). speed: metres a second over the ground; it takes at least 0.45 s, however near he is.
// c: its colour. k: grams of light. slow: [share of his pace, seconds] for what sticks to him. scald: seconds and metres of burning ground it leaves (Scald).
// His flare throws it out of the air when he looks that way, a roll goes under it.
const Gobs = {
  list: [],
  slow: null,
  throw(f, from, o = {}) {
    const p = G.player, at = (o.at || p.pos).slice(), d = hyp(at[0] - from[0], at[2] - from[2]), g = o.g || 13, t = max(0.45, d / (o.speed || 9)), y = at[1] + (o.up === undefined ? 0.7 : o.up);
    const v = [(at[0] - from[0]) / t, (y - from[1]) / t + (g * t) / 2, (at[2] - from[2]) / t];
    this.list.push({ dmg: 9, kind: 'light', c: [0.5, 1.7, 1.6], k: 1, r: 0.12, g, ...o, by: f, p: from.slice(), v, t: 0, was: from.slice(), seed: random() * 9 });
  },
  step(dt) {
    const P = G.player, S = this.slow;
    if (S && ((S.t -= dt) <= 0 || P.state === 'roll' || P.dead || !P.mired || P.mired.by !== this)) {
      if (P.mired && P.mired.by === this) P.mired = null;
      this.slow = null;
    }
    if (!this.list.length) return;
    this.list = this.list.filter(b => {
      b.t += dt;
      vcopy(b.was, b.p);
      b.v[1] -= b.g * dt;
      for (let i = 0; i < 3; i++) b.p[i] += b.v[i] * dt;
      const w = 1 + 0.18 * sin(b.t * 31 + b.seed), q = b.c;
      FX.glows.push({ p: b.p.slice(), s: b.r * 1.5 * w, c: vmul(q, 1.5 * b.k) }, { p: b.p.slice(), s: b.r * 5, c: vmul(q, 0.22 * b.k), t: 6, r: b.t * 3 + b.seed });
      if (random() < dt * 60 * FX.q) FX.add({ p: vadd(b.p, [rnd(-0.05, 0.05), rnd(-0.05, 0.05), rnd(-0.05, 0.05)]), v: vadd(vmul(b.v, 0.12), [rnd(-0.3, 0.3), rnd(-0.4, 0.2), rnd(-0.3, 0.3)]), t: 3, s: rnd(0.02, 0.05), c: vmul(q, 0.55 * b.k), l: rnd(0.25, 0.5), d: 1.5, sw: 0.3 });
      // him
      if (!P.dead && !G.cut) {
        const near = P.caps().some(c => G.sweep(b.was, b.was, b.p, b.p, [c], b.r + (b.wide || 0)));
        if (near) {
          if (P.raised && P.raised(b.was)) return this.burst(b, true), Snd.play('parry', { p: b.p, v: 0.5, r: 1.3 }), false;
          const r = P.takeHit({ dmg: b.dmg, kind: b.kind, foe: b.by, parry: false, from: vsub(b.p, vmul(b.v, 0.2)) });
          if (r === 'hit') {
            if (b.slow && !P.mired) {
              P.mired = { by: this, k: b.slow[0] };
              this.slow = { t: b.slow[1] };
            }
            if (b.onHit) b.onHit(b);
            return this.burst(b), false;
          }
        }
      }
      const g = World.height(b.p[0], b.p[2], b.was[1]);
      if (b.p[1] <= g + b.r * 0.4) return (b.p[1] = max(g, World.shore(b.p[0], b.p[2]) > 0 ? 0 : g)), this.burst(b), b.onLand && b.onLand(b), false;
      const [x, z] = World.collide(b.p[0], b.p[2], 0.06, -1e9, 1e9, b.p[1] - 0.3, 2, 0.5);
      if (abs(x - b.p[0]) + abs(z - b.p[2]) > 0.02) return this.burst(b), false;
      return b.t < 6;
    });
  },
  burst(b, off) {
    FX.flash(b.p, 0.5 + b.r * 2, vmul(b.c, 0.9 * b.k), 0.16);
    FX.ichor(b.p, off ? vnorm([-b.v[0], 2, -b.v[2]]) : [0, 1, 0], round(7 + b.r * 60), b.c);
    Snd.play(b.snd || 'fleshWet', { p: b.p, v: 0.5, r: rnd(0.9, 1.2) });
    if (b.scald && !off) Scald.pour(b.p[0], b.p[2], b.scald[1], { dmg: b.dmg, foe: b.by, time: b.scald[0] });
  },
  clean() {
    this.list = [];
    if (G.player && G.player.mired && G.player.mired.by === this) G.player.mired = null;
    this.slow = null;
  },
};
Bus.on('frame', e => Gobs.step(e.dt));
for (const ev of ['rest', 'respawn', 'title']) Bus.on(ev, () => Gobs.clean());

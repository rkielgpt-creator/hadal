// ───────────────────────── how much they have noticed ─────────────────────────
// With the lantern covered, an eye over each foe that has seen or heard something. It opens as that one grows surer, looks about while it searches, and is wide
// open for a moment when it knows. Nothing is shown over those that suspect nothing, or by lantern light, where they are watching anyway.
const Wary = {
  most: 4,
  who: [],
  // what is there to show of this one? 0 nothing, up to 1
  of(f) {
    if (f.dead || f.gone || f.dormant || f.far || !f.mind || f.keeper) return 0;
    if (f.roused) return f.knew > G.time ? 1 : 0;
    return f.mind.hunt ? max(0.45, f.mind.alert) : f.mind.alert > 0.05 ? min(0.92, 0.12 + 0.8 * f.mind.alert) : 0;
  },
  frame(dt) {
    const on = Dark.k > 0.3 && G.mode === 'play' && !G.cut && !G.player.dead;
    if (!on && !this.any) return;
    const W = this.who,
      p = G.player.pos;
    for (let i = 0; i < this.most; i++) if (!on || !W[i] || !(this.of(W[i]) > 0) || dist2(W[i].pos, p) > 22) W[i] = null;
    if (on)
      for (const f of G.foes) {
        // the moment it knows is held for a breath
        if (f.mind && f.roused !== f.was_) {
          if (f.roused && f.was_ === false && !f.dead) f.knew = G.time + 0.7;
          f.was_ = f.roused;
        }
        if (!W.includes(f) && this.of(f) > 0 && dist2(f.pos, p) < 20) {
          const i = W.indexOf(null);
          if (i >= 0) W[i] = f;
        }
      }
    this.any = false;
    for (let i = 0; i < this.most; i++) this.show(Marks.eye[i], W[i], dt);
  },
  show(e, f, dt) {
    let on = false;
    if (f) {
      const h = G.headOf(f),
        v = m4pt(R.cam.VP, [h[0], h[1] + 0.42, h[2]]);
      on = v[3] > 0 && abs(v[0]) < 1.05 && abs(v[1]) < 1.05;
      if (on) {
        const k = (e.k = damp(e.k, this.of(f), 12, dt));
        e.z = clamp(1.25 - vdist(R.cam.pos, h) * 0.035, 0.6, 1.1);
        e.x = (v[0] * 0.5 + 0.5) * Stage.w;
        e.y = (0.5 - v[1] * 0.5) * Stage.h - 12 * e.z;
        e.r = 5.2 * smooth(0.12, 0.9, k);
        e.dx = f.mind.hunt && !f.roused ? 3.2 * sin(G.time * 2.4) : 0;
        e.c = f.roused ? 2 : f.mind.hunt || f.mind.alert > 0.32 ? 1 : 0;
        this.any = true;
      }
    }
    if (!on && e.on) e.k = 0;
    e.on = on;
  },
};
Bus.on('frame', e => Perf.off.page || Wary.frame(e.raw));

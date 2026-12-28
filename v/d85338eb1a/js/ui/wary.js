// ───────────────────────── how much they have noticed ─────────────────────────
// With the lantern covered, an eye over each foe that has seen or heard something. It opens as that one grows surer, looks about while it searches, and is wide
// open for a moment when it knows. Nothing is shown over those that suspect nothing, or by lantern light, where they are watching anyway.
const Wary = {
  most: 4,
  E: null,
  who: [],
  make() {
    const box = document.getElementById('hud');
    this.E = Array.from({ length: this.most }, () => {
      const e = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      e.setAttribute('viewBox', '0 0 40 24');
      e.setAttribute('class', 'wary off');
      e.setAttribute('aria-hidden', 'true');
      e.innerHTML = '<path/><circle cx="20" cy="12" r="0"/>';
      box.appendChild(e);
      return e;
    });
  },
  // what is there to show of this one? 0 nothing, up to 1
  of(f) {
    if (f.dead || f.gone || f.dormant || f.far || !f.mind || f.keeper) return 0;
    if (f.roused) return f.knew > G.time ? 1 : 0;
    return f.mind.hunt ? max(0.45, f.mind.alert) : f.mind.alert > 0.05 ? min(0.92, 0.12 + 0.8 * f.mind.alert) : 0;
  },
  frame(dt) {
    const on = Dark.k > 0.3 && G.mode === 'play' && !G.cut && !G.player.dead;
    if (!on && !this.any) return;
    if (!this.E) this.make();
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
    for (let i = 0; i < this.most; i++) this.show(this.E[i], W[i], dt);
  },
  show(e, f, dt) {
    let on = false;
    if (f) {
      const h = G.headOf(f),
        v = m4pt(R.cam.VP, [h[0], h[1] + 0.42, h[2]]);
      on = v[3] > 0 && abs(v[0]) < 1.05 && abs(v[1]) < 1.05;
      if (on) {
        const k = (e._k = damp(e._k || 0, this.of(f), 12, dt)),
          x = f.mind.hunt && !f.roused ? 3.2 * sin(G.time * 2.4) : 0,
          z = clamp(1.25 - vdist(R.cam.pos, h) * 0.035, 0.6, 1.1),
          at = `translate(${((v[0] * 0.5 + 0.5) * Stage.w - 20).toFixed(1)}px,${((0.5 - v[1] * 0.5) * Stage.h - 24).toFixed(1)}px) scale(${z.toFixed(2)})`,
          lid = `M3 12Q20 ${(12 - 21 * k).toFixed(1)} 37 12Q20 ${(12 + 15 * k).toFixed(1)} 3 12Z`;
        if (e._at !== at) e.style.transform = e._at = at;
        if (e._lid !== lid) {
          e._lid = lid;
          e.firstElementChild.setAttribute('d', lid);
          const c = e.lastElementChild;
          c.setAttribute('r', (5.2 * smooth(0.12, 0.9, k)).toFixed(1));
          c.setAttribute('cx', (20 + x).toFixed(1));
        }
        const s = f.roused ? 'knows' : f.mind.hunt || f.mind.alert > 0.32 ? 'looks' : '';
        if (e._s !== s) e.setAttribute('class', 'wary ' + (e._s = s));
        this.any = true;
      }
    }
    if (e._on !== on) {
      e.classList.toggle('off', !(e._on = on));
      if (!on) e._k = 0;
      e._s = null;
    }
  },
};
Bus.on('frame', e => Wary.frame(e.raw));

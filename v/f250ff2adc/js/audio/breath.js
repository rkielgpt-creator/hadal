// ───────────────────────── breath: how much he has left, as it is heard ─────────────────────────
// HeroMotion draws every breath he takes, and calls at the beginning of each (onBreath). Nothing is heard of him while he is rested. Then `breathTired`, and
// `breathHard` when he could not lift the anchor again; `breathPain` when there is little life left in him, rested or not. And when it is over, the one long
// breath that lets go of it all (`breathEase`). He has one throat: a shout or a blow cuts his breath short, and for a moment after it there is none. The dead
// do not breathe; the first one after that is `breathBack` (src/game/senses.js).
const MOUTH = new Set(['effort', 'strain', 'hurt', 'hurtBig', 'drink', 'death']);

Object.assign(Snd, {
  wind: { top: 0, n: 0, src: null }, // the hardest of his last breaths · how many since that were not heard · the one that is
  shout: -1, // when he last used his voice for something else
  // e: how spent he is, 0..1 · hurt: how little life is left, 0..1 · r: pitch
  breath(p, e, hurt = 0, r = 1) {
    if (!this.on() || this.now() < this.shout + 0.4 || G.player.dead || this.held_ > 0) return;
    const q = this.wind;
    q.top = Math.max(q.top * 0.97, e);
    let n = '',
      v = 0.7 + Math.max(0, e - 0.5); // measured: any quieter, and the sea covers it
    if (hurt > 0.5) {
      if (e <= 0.5 && q.n++ % 3) return;
      n = 'breathPain';
      v = Math.max(0.6, v);
    } else if (e > 0.8) n = 'breathHard';
    else if (e > 0.5) n = 'breathTired';
    else if (q.top > 0.75 && !(this.hot > 0.3)) {
      n = 'breathEase';
      v = 0.8;
      q.top = 0;
    }
    if (n) this.play(n, { p, v, r, breath: true });
  },
  // he shouts, or is hit, or drinks
  gasps() {
    const src = this.wind.src;
    this.shout = this.now();
    this.wind.src = null;
    if (src) for (const q of this.live) if (q.src === src) return this.cease(q, 0.05);
  },
});
Bus.on('respawn', () => (Snd.wind.top = 0)); // what he was out of breath from is long ago

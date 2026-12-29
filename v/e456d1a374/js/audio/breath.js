




const MOUTH = new Set(['effort', 'strain', 'hurt', 'hurtBig', 'drink', 'death']);

Object.assign(Snd, {
  wind: { top: 0, n: 0, src: null },
  shout: -1,

  breath(p, e, hurt = 0, r = 1) {
    if (!this.on() || this.now() < this.shout + 0.4 || G.player.dead || this.held_ > 0) return;
    const q = this.wind;
    q.top = Math.max(q.top * 0.97, e);
    let n = '',
      v = 0.7 + Math.max(0, e - 0.5);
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

  gasps() {
    const src = this.wind.src;
    this.shout = this.now();
    this.wind.src = null;
    if (src) for (const q of this.live) if (q.src === src) return this.cease(q, 0.05);
  },
});
Bus.on('respawn', () => (Snd.wind.top = 0));







const RISES = {


  scale: [-12, -9, -7, -5, -2, 0, 3, 5, 7],


  sets: [5, 2],
  more: [2, 1],
  notes: [7, 3],
  far: [52, 36],

  lead: { sets: 1.4, note: 0.3, become: 1.8, becomeBig: 2.5 },
};

Object.assign(Snd, {
  rise: new Map(),

  dealt(name) {
    const n = this.pick(name);
    if (!this.buf[n] && this.folded[n]) this.folded[n]();
    return n;
  },

  rises(n) {
    const t = typeof R !== 'undefined' && R.tiles.get('n' + n.id),
      b = t && t.b;
    if (!this.on() || !b || b.out) return;
    const all = (n.heard && n.heard.sets) || [],
      his = this.pos,
      now = this.now(),
      few = this.lean ? 1 : 0,
      hot = this.hot > 0.3;
    if (!b.gold) {

      const q = all[0];
      if (!q || hot || now - (this.backT || -9) < 6) return;
      this.backT = now;
      const d = Math.hypot(q[0] - his[0], q[2] - his[2]);
      if (d < 45) this.rise.set(t, { b, l: [{ r: Math.hypot(q[0] - b.x, q[2] - b.z) + b.band * 0.5, lead: 0.9, go: top => this.play('groundBack', { p: [q[0], q[1] + 1, q[2]], top, v: 0.9, r: 0.9 + Math.random() * 0.2, reach: 14, amb: true }) }] });
      return;
    }
    const at = b.fan ? b.fan[0] : 0,
      ring = this.place + 'Ring',
      note = this.place + 'Note',
      l = [];

    const alone = now - (this.ringT || -9) > 3.5;
    if (alone) {
      this.ringT = now;
      if (this.has(ring)) this.play(ring, { p: [b.x + Math.sin(at) * 9, 1, b.z + Math.cos(at) * 9], v: hot ? 0.45 : 1, r: 0.94 + Math.random() * 0.12, reach: 16, fix: true, amb: true, keep: true });
    }
    if (hot) return;

    const c = [],
      closes = (x, y, z) => Math.hypot(x - b.x, z - b.z) + 0.35 * max(0, y) + b.band * 0.9;
    for (const [x, y, z, h, g, m] of all) {
      const away = Math.hypot(x - his[0], z - his[2]),
        r = closes(x, y + h * 0.5, z);
      if (away < RISES.far[few] && r > b.r + 2) c.push({ p: [x, y + Math.min(h * 0.5, 2.5), z], g, m, r, k: g / (8 + away) });
    }
    c.sort((p, q) => q.k - p.k);
    const some = (n, apart) => {
        const s = [];
        for (const q of c) if (s.length < n && s.every(a => Math.abs(a.r - q.r) > apart)) s.push(q);
        return s;
      },
      sets = some(alone ? RISES.sets[few] : RISES.more[few], 4);
    for (const q of sets) {
      const name = 'sets' + this.cap(q.m === 'leather' ? 'weed' : q.m === 'glass' ? 'shell' : q.m),
        take = this.dealt(name),
        size = Math.log2(q.g);
      l.push({ r: q.r, lead: RISES.lead.sets, go: top => this.play(name, { p: q.p, take, top, v: clamp(0.62 + 0.17 * size, 0.45, 1.15), r: Math.pow(2, -0.16 * (size - 1.2)) * (0.96 + Math.random() * 0.08), reach: 22, wet: this.lean ? 0 : 1 }) });
    }

    if (alone) {
      const big = /vista|lair|refuge/.test(n.kind || ''),
        name = big ? 'becomeBig' : 'become',
        q = sets[0] || { p: [n.x, 1, n.z], r: closes(n.x, 0, n.z) },
        take = this.dealt(name);
      if (q.r > b.r + 2) l.push({ r: q.r, lead: RISES.lead[name], go: top => this.play(name, { p: q.p, take, top, v: big ? 0.55 : 0.85, reach: 26 }) });
    }
    if (alone && this.has(note)) {
      const tune = some(RISES.notes[few], 2.6),
        great = tune.map(q => q.g).sort((a, b) => b - a),
        step = (RISES.scale.length - 2) / Math.max(1, great.length - 1);
      tune.sort((p, q) => p.r - q.r).forEach((q, i) => {
        const r = Math.pow(2, RISES.scale[i && i === tune.length - 1 ? 0 : Math.round(1 + great.indexOf(q.g) * step)] / 12);
        l.push({ r: q.r + 1.2, lead: RISES.lead.note, go: top => this.play(note, { p: q.p, top, v: 0.9, r, reach: 28, wet: this.lean ? 0.7 : 1.7, amb: true }) });
      });
    }
    this.rise.set(t, { b, l });
  },

  until(b, r) {
    let at = b.r,
      t = 0;
    for (; at < r && b.age + t < 1.2; t += 0.05) at += b.speed * 0.05 * (0.55 + 0.45 * smooth(0, 1.2, b.age + t));
    return max(0, t + (r - at) / b.speed);
  },

  rising() {
    for (const [t, { b, l }] of this.rise) {

      if (t.b !== b || b.out || !l.length || R.tiles.get(t.key) !== t) this.rise.delete(t);
      else
        for (let i = 0; i < l.length; i++) {
          const s = this.until(b, l[i].r);
          if (s < l[i].lead) l.splice(i--, 1)[0].go(s);
        }
    }
  },

  catches(f) {
    if (!this.on() || this.shower('wickCatch', this.lean ? 2.5 : 5)) return;
    const s = clamp(f.s * 5, 0.25, 1.6);
    this.play('wickCatch', { p: f.p, v: 0.45 + 0.6 * s, r: (1.3 - 0.35 * Math.min(s, 1.2)) * (0.92 + Math.random() * 0.16), reach: 7, wet: this.lean ? 0 : 0.8 });
  },
});

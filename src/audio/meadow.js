// ───────────────────────── meadow: what grows on the ground can be heard (docs/UNDERGROWTH.md; the sounds: tools/sound/recipes/growth.mjs) ─────────────────────────
// Every kind of plant is found by its name: thruFern when somebody goes through ferns, treadMussels when a foot comes down on mussels, shyPlumose when it
// draws itself in before him, wakeLampweed when it lights up for him. Whichever of them exist are played. The rest belongs to a region: kelpGrows when it
// all comes up out of new ground, kelpMeadow where it stands thick and the current runs through it. Only what is drawn is heard
Object.assign(Snd, {
  plots: new WeakMap(), // a piece of ground (Undergrowth.sites) → { at: cell → where its line begins, f: the same bytes as numbers, no }
  // all that grows within r metres of a point: f(kind, how far, how large, x, y, z, a number of its own)
  growing(x, z, r, f) {
    if (typeof Undergrowth === 'undefined' || !Undergrowth.list.length) return;
    const U = Undergrowth,
      share = U.much[R.q || 0] * 1.1 * U.thin, // near him so much of it is drawn, and those of low rank are left out
      Z = GROW_BYTES / 4,
      cell = (i, j) => i * 65536 + j,
      i0 = Math.floor((x - r) / GROW_CELL),
      i1 = Math.floor((x + r) / GROW_CELL),
      j0 = Math.floor((z - r) / GROW_CELL),
      j1 = Math.floor((z + r) / GROW_CELL);
    for (const s of U.sites.values()) {
      if (s.wait) continue;
      const C = s.cells;
      let q = this.plots.get(s);
      if (!q) {
        this.plots.set(s, (q = { at: new Map(), f: new Float32Array(s.words.buffer), no: (this.plotNo = ((this.plotNo || 0) + 1) % 4096) }));
        for (let o = 0; o < C.length; o += 5) q.at.set(cell(Math.floor(C[o] / GROW_CELL), Math.floor(C[o + 2] / GROW_CELL)), o);
      }
      for (let i = i0; i <= i1; i++)
        for (let j = j0; j <= j1; j++) {
          const o = q.at.get(cell(i, j));
          if (o === undefined) continue;
          for (let a = C[o + 3], e = a + Math.ceil(C[o + 4] * Math.min(1, share)); a < e; a++) {
            const px = q.f[a * Z],
              pz = q.f[a * Z + 2],
              d = Math.hypot(px - x, pz - z);
            if (d > r || (s.front && Math.hypot(px - s.front.x, pz - s.front.z) > s.front.r - 4)) continue; // it has not come up yet
            const b = a * GROW_BYTES;
            f(Math.floor(s.bytes[b + 14] / UG.forms), d, (s.bytes[b + 13] / 255) * 4, px, q.f[a * Z + 1], pz, q.no * 65536 + a);
          }
        }
    }
  },
  // what the kinds of this region are called when they are heard
  flora() {
    const L = Undergrowth.list;
    if (this.floraOf !== L) {
      this.floraOf = L;
      this.kinds = L.map(o => {
        const [thru, tread, shy, wake] = ['thru', 'tread', 'shy', 'wake'].map(k => k + this.cap(o.kind)).map(n => this.has(n) && n);
        return { thru, tread, meets: shy || wake, n: 0, w: 0, t: 0, x: 0, y: 0, z: 0 };
      });
    }
    for (const k of this.kinds) k.n = k.w = k.t = k.x = k.y = k.z = 0;
    return this.kinds;
  },
  // A leg goes through it, or all of somebody (wide): blades and leaves brush by, and what is hard breaks underfoot. Of the kinds that stand there the one
  // or two are heard that there are most of. True if there was anything
  through(p, v, r = 1, wide = 0.55) {
    if (!p || !this.on() || typeof Undergrowth === 'undefined' || !Undergrowth.list.length || (this.lean && p !== this.his() && this.far2(p) > 36)) return false;
    const K = this.flora();
    this.growing(p[0], p[2], wide, (k, d, s, x, y) => {
      if (Math.abs(y - (p[1] || 0)) > 0.8) return;
      K[k].w += s * (1 - (d / wide) ** 2);
      if (d < wide * 0.5) K[k].t += s;
    });
    const say = (name, k) => this.play_(name, { p, v: v * k, r: r * (0.9 + Math.random() * 0.2), wet: this.lean ? 0 : 0.5, layer: true }),
      best = (w, n) => K.reduce((a, k) => (k[n] && k[w] > 0.3 && (!a || k[w] > a[w]) ? k : a), null),
      a = best('w', 'thru'),
      b = best('t', 'tread');
    if (a) say(a.thru, Math.min(1.7, 0.5 + 0.42 * a.w));
    if (b && !(this.lean && a)) say(b.tread, Math.min(1.1, 0.5 + 0.25 * b.t));
    return !!(a || b);
  },
  // Some of it closes before him, some lights up. Each does so once, and again when he has been gone for a while. What he is set down in has seen him
  known: new Map(), // a number of its own → when he was last near it
  meets(p, comes) {
    if (typeof Undergrowth === 'undefined' || !Undergrowth.list.length) return;
    const t = this.now(),
      K = this.flora(),
      seen = this.known;
    if (!K.some(k => k.meets)) return;
    this.growing(p[0], p[2], 1.6, (k, d, s, x, y, z, id) => {
      const q = K[k],
        was = seen.get(id);
      if (!q.meets || Math.abs(y - p[1]) > 1.2) return;
      if (was !== undefined && t - was < 0.5) seen.set(id, t);
      else if (d < 1.15) {
        seen.set(id, t);
        q.n++;
        q.x += x;
        q.y += y;
        q.z += z;
      }
    });
    if (seen.size > 300) for (const [id, q] of seen) if (t - q > 1) seen.delete(id);
    if (!comes || this.hot > 0.35) return; // it goes on in a fight, but nobody has an ear for it
    for (const q of K)
      if (q.n && !(t < (q.next || 0))) {
        // the first few of them one by one. In the midst of a hundred, now and then one
        q.tired = Math.min(5, Math.max(0, (q.tired || 0) - (t - (q.last || 0)) * 0.35) + 1);
        q.last = t;
        q.next = t + (this.lean ? 0.35 : 0.2) + 0.2 * q.tired;
        this.play_(q.meets, { p: [q.x / q.n, q.y / q.n + 0.1, q.z / q.n], v: Math.min(1.2, 0.72 + 0.15 * q.n), r: /^wake/.test(q.meets) ? 1 : 0.92 + Math.random() * 0.16, reach: 4, wet: this.lean ? 0 : 1, flat: true });
      }
  },
  meadows(dt) {
    this.blown();
    if ((this.thickT = (this.thickT || 0) - dt) > 0) return;
    this.thickT = 0.2;
    this.sprouting();
    this.thicket();
  },
  // a blow has pushed the water away (Impact.gusts), and everything within its reach bows
  gusts: new WeakSet(),
  blown() {
    if (typeof Impact === 'undefined') return;
    for (const g of Impact.gusts) {
      if (this.gusts.has(g)) continue;
      this.gusts.add(g);
      if (typeof Undergrowth === 'undefined' || !Undergrowth.list.length || (g.x - this.pos[0]) ** 2 + (g.z - this.pos[2]) ** 2 > 400) continue;
      const K = this.flora(),
        r = Math.min(4, g.end * 0.6);
      let w = 0;
      this.growing(g.x, g.z, r, (k, d, s) => K[k].thru && (w += s * (1 - d / r)));
      if (w / (r * r) > 0.35) this.play_('gustLeaves', { p: [g.x, World.height(g.x, g.z), g.z], v: g.k * Math.min(1.1, 0.4 + (0.5 * w) / (r * r)), at: this.now() + 0.05, wet: this.lean ? 0 : 1, layer: true });
    }
  },
  // The light runs over new ground, and where it has been everything comes up. It is heard from where most of it stands, when the light gets there
  sprouts: new WeakSet(),
  sprouting() {
    if (typeof Undergrowth === 'undefined') return;
    for (const s of Undergrowth.sites.values()) {
      const f = s.front,
        name = this.place + 'Grows';
      if (!f || this.sprouts.has(f)) continue;
      this.sprouts.add(f);
      if (!f.gold || !this.has(name)) continue;
      const C = s.cells,
        L = [];
      for (let o = 0; o < C.length; o += 5) {
        const d = Math.hypot(C[o] - this.pos[0], C[o + 2] - this.pos[2]);
        if (d < 24 && C[o + 4] > 5) L.push({ o, d, k: C[o + 4] / (6 + d) });
      }
      L.sort((a, b) => b.k - a.k);
      const a = L[0],
        // and once more from somewhere else, if there is room for it
        b = a && !this.lean && L.find(q => Math.hypot(C[q.o] - C[a.o], C[q.o + 2] - C[a.o + 2]) > 9);
      for (const q of [a, b])
        if (q) {
          const p = [C[q.o], C[q.o + 1] + 0.3, C[q.o + 2]],
            late = Math.max(0, Math.hypot(p[0] - f.x, p[2] - f.z) - f.r) / f.speed;
          this.after(late + 0.1, () => this.play(name, { p, v: Math.min(1, 0.4 + C[q.o + 4] / 40) * (1 - 0.6 * Math.min(1, this.hot * 2)), r: 0.92 + Math.random() * 0.16, reach: 9, amb: true, keep: true }));
        }
    }
  },
  // where it stands thick the current is heard in it, as loud as there is much of it round him
  thicket() {
    const name = this.place + 'Meadow';
    let w = 0,
      h = this.meadow;
    if (typeof Undergrowth !== 'undefined' && Undergrowth.list.length && this.has(name)) {
      const K = this.flora();
      this.growing(this.pos[0], this.pos[2], 3.4, (k, d, s) => K[k].thru && (w += s * (1 - d / 3.4)));
    }
    const v = smooth(2, 34, w) * (1 - 0.7 * Math.min(1, this.hot * 2));
    if (h && (h.name !== name || (v < 0.03 && this.thinT++ > 10))) {
      h.stop(0.8);
      h = this.meadow = null;
    }
    if (v >= 0.03) this.thinT = 0;
    if (!h && v > 0.06) (this.meadow = this.at(name, null, { amb: true, air: true, v })), (this.meadowV = v);
    else if (h && Math.abs(v - this.meadowV) > 0.04 + 0.08 * this.meadowV) h.vol((this.meadowV = v));
  },
});

// ───────────────────────── what gives way: rotten bays of a bridge (c.deck(…, { frail: 0.5 })) ─────────────────────────
// Each weak bay bears so much and no more: a landing from high up, the anchor brought down on it, something heavy that runs over it. It creaks first,
// it cracks, and half a second later it goes, with everybody who stands on it. What has fallen stays fallen (node.flags).
const Collapse = {
  bays: [], // { D, d the deck, b its bay, i, n, hp, t: seconds until it goes, −1 while it holds }
  put(n, D) {
    for (const d of D.list) (d.bays || []).forEach((b, i) => {
      if (!b.weak) return;
      const y = { D, d, b, i, n, id: 'g' + d.id + '.' + i, hp: 1, t: -1, creak: 0, m: [(b.a[0] + b.b[0]) / 2, (b.a[1] + b.b[1]) / 2, (b.a[2] + b.b[2]) / 2], r: hypot(b.b[0] - b.a[0], b.b[2] - b.a[2]) / 2 + b.w };
      if (n.flags && n.flags[y.id]) this.clear(y);
      else this.bays.push(y);
    });
  },
  take(n, D) {
    this.bays = this.bays.filter(y => y.D !== D);
  },
  // the bay under p, if there is one
  under(p) {
    for (const y of this.bays) if (abs(p[0] - y.m[0]) < y.r && abs(p[2] - y.m[2]) < y.r && abs(p[1] - y.m[1]) < 1.6 && y.b.on.some(i => dkIn(y.D.plates[i].e, p[0], p[2]))) return y;
    return null;
  },
  bear(p, k) {
    const y = this.bays.length ? this.under(p) : null;
    if (!y || y.t >= 0) return;
    y.hp -= k;
    this.sound(y, k);
    if (y.hp > 0) return;
    y.t = 0.5;
    Snd.play('woodSplit', { p: y.m, v: 1 });
    G.shake(0.25);
    Input.buzz(60);
  },
  sound(y, k) {
    if (G.time < y.creak) return;
    y.creak = G.time + 0.5;
    Snd.play('creakWood', { p: y.m, v: 0.35 + 0.5 * min(1, k * 2), r: rnd(0.85, 1.1) });
    FX.dust([y.m[0], y.m[1] - 0.3, y.m[2]], 3, 0.3);
  },
  // out of the world, without a sound: it had gone before
  clear(y) {
    for (const i of y.b.on) World.unfile(y.D.plates[i], 'plates');
    World.part(y.D, y.b.part, false);
    const a = y.b.a, b = y.b.b, dx = b[0] - a[0], dz = b[2] - a[2], L = dx * dx + dz * dz || 1;
    for (const w of y.D.walls) {
      if (w.k !== y.d.id || w.gone) continue;
      const t = (((w.x0 + w.x1) / 2 - a[0]) * dx + ((w.z0 + w.z1) / 2 - a[2]) * dz) / L;
      if (t < 0 || t > 1) continue;
      w.gone = true;
      World.part(y.D, w.part, false);
    }
    Chase.forget();
  },
  go(y) {
    this.bays = this.bays.filter(o => o !== y);
    (y.n.flags = y.n.flags || {})[y.id] = 1;
    this.clear(y);
    const m = MATTER[y.d.mat] || MATTER.wood, shape = { wood: 'splinter', stone: 'stone', iron: 'splinter', bone: 'shard' }[y.d.mat] || 'splinter', a = y.b.a, b = y.b.b, l = hypot(b[0] - a[0], b[2] - a[2]) || 1, s = [(b[2] - a[2]) / l, -(b[0] - a[0]) / l];
    for (let i = 0; i < round(34 * FX.q); i++) {
      const t = random(), u = rnd(-1, 1) * y.b.w, big = i < 16;
      Debris.chip(shape, [lerp(a[0], b[0], t) + s[0] * u, lerp(a[1], b[1], t) - 0.1, lerp(a[2], b[2], t) + s[1] * u], [rnd(-0.9, 0.9), rnd(-1.6, 0.8), rnd(-0.9, 0.9)], m.c, y.d.mat === 'iron' ? 1 : 0, 0.8, big ? rnd(13, 24) * (shape === 'splinter' ? 1 : 0.5) : rnd(2, 6), 9, y.d.mat);
    }
    FX.dust([y.m[0], y.m[1] - 0.4, y.m[2]], 22, 1.4);
    Impact.land(y.m, 2.4, { snd: 'timberFall', still: true });
    G.shake(0.7);
    Input.buzz(140);
    Bus.emit('collapse', { p: y.m, node: y.n });
    // and sometimes the next one after it
    for (const o of this.bays) if (o.D === y.D && o.d === y.d && abs(o.i - y.i) === 1 && o.t < 0 && random() < 0.35) o.t = rnd(0.25, 0.7);
    const g = World.height(y.m[0], y.m[2], y.m[1] - 1);
    G.after(sqrt(max(0, y.m[1] - g) / 5.5), () => Impact.land([y.m[0], g, y.m[2]], 3, { snd: 'timberFall' }));
    Save.soon && Save.soon('collapse');
  },
  step(dt) {
    if (!this.bays.length) return;
    const p = G.player;
    if (!p.aloft && !p.climb && p.sp > 0.8) {
      const y = this.under(p.pos);
      if (y && y.t < 0) {
        this.sound(y, 0.1);
        if (p.dash || p.state === 'roll') this.bear(p.pos, 0.16 * dt * 6);
      }
    }
    for (const f of G.foes) {
      if (f.dead || f.dormant || f.gone || f.airs || (f.mass || 1) < 1.6) continue;
      const v = f.v ? hypot(f.v[0] + (f.push ? f.push[0] : 0), f.v[1] + (f.push ? f.push[1] : 0)) : 0;
      if (v > 0.6 || f.state === 'attack') this.bear(f.pos, (f.mass || 1) * (0.05 + 0.05 * v) * dt * (f.state === 'attack' ? 2.4 : 1));
    }
    for (const y of this.bays.slice()) {
      if (y.t < 0) continue;
      y.t -= dt;
      if (random() < dt * 30) FX.dust([y.m[0] + rnd(-1, 1), y.m[1] - 0.2, y.m[2] + rnd(-1, 1)], 1, 0.3);
      if (y.t <= 0) this.go(y);
    }
  },
};
Bus.on('frame', t => Collapse.step(t.dt));
// he comes down on it, or brings the anchor down on it, or something else falls there
Bus.on('land', e => e.h > 2.2 && Collapse.bear(G.player.pos, 0.25 + e.h * 0.2));

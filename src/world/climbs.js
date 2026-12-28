// ───────────────────────── ladders, lifts and rings: the ways between floors that are not floors (docs/LEVELS.md) ─────────────────────────
// The generator hands them over with the decks of a node (gen/works.js). Climbing itself is the hero's business (actors/climb.js).
const Climbs = {
  ladders: [], // { x, z, yaw, y0, y1, open, n, D }
  lifts: [], // { x, z, y0, y1, w, y, v, at, to, plate, act }
  acts: [], // what moves and has to be drawn
  // where ladder L is at height y, and out metres in front of it there: against a cliff it leans
  line(L, y, out = 0) {
    const k = L.run * (1 - clamp((y - L.y0) / (L.y1 - L.y0), 0, 1)) + out;
    return [L.x - sin(L.yaw) * k, L.z - cos(L.yaw) * k];
  },
  put(n, D) {
    const F = (n.flags = n.flags || {}), out = (D.out = []);
    D.ladders.forEach((l, i) => {
      const L = { ...l, id: 'l' + i, n, D, open: l.up || !!F['l' + i] };
      if (!l.up && L.open) this.unfold(L);
      this.ladders.push(L);
      const s = sin(l.yaw) * (l.in + 0.15), c = cos(l.yaw) * (l.in + 0.15), ft = this.line(l, l.y0, 0.4), low = G.offer({ p: [ft[0], l.y0, ft[1]], r: 1.15, over: -1, calm: () => true, text: () => (L.open ? 'Climb' : null), run: () => G.player.grab(L, 0) }),
        top = G.offer({
          p: [l.x + s, l.y1, l.z + c],
          r: 1.25,
          calm: () => true,
          text: () => (L.open ? 'Climb down' : 'Kick the ladder down'),
          run: () => (L.open ? G.player.grab(L, 1) : this.kick(L)),
        });
      out.push(() => (low.remove(), top.remove(), listDrop(this.ladders, L)));
    });
    D.lifts.forEach((l, i) => {
      const at = F['e' + i] === undefined ? l.at : F['e' + i],
        T = { ...l, id: 'e' + i, n, D, at, to: at, y: at ? l.y1 : l.y0, v: 0, on: 0, off: true, q: D.plates[l.plate], act: { mesh: l.skin, m: m4(), em: 1, rim: 0.05 } };
      this.place(T);
      this.lifts.push(T);
      // it is called from wherever there is a floor beside it
      const ends = [0, 1].map(e => {
        const y = e ? l.y1 : l.y0;
        let p = null;
        for (let k = 0; k < 4 && !p; k++) {
          const a = l.yaw + (k * PI) / 2, x = l.x + sin(a) * (l.w + 0.8), z = l.z + cos(a) * (l.w + 0.8);
          if (abs(World.height(x, z, y) - y) < 0.5) p = [x, y, z];
        }
        return p && G.offer({ p, r: 1.7, calm: () => true, text: () => (T.to !== e || T.v ? 'Call the lift' : null), run: () => T.to !== e && this.go(T, e) });
      });
      out.push(() => (ends.forEach(o => o && o.remove()), listDrop(this.lifts, T)));
    });
    for (const s of D.swings) {
      const h = Hooks.add({ p: [s.x, s.y, s.z], r: 0.8, kind: 'go', swing: true });
      // to the end he is farther from
      Object.defineProperty(h, 'to', { get: () => (dist2(G.player.pos, s.a) > dist2(G.player.pos, s.b) ? s.a : s.b) });
      out.push(() => h.remove());
    }
  },
  take(n, D) {
    for (const f of D.out || []) f();
    if (G.player && G.player.climb && G.player.climb.L.D === D) G.player.letGo();
  },
  // ───── a ladder that lies folded at the top of its wall
  unfold(L) {
    World.part(L.D, L.part, true);
    World.part(L.D, L.part + 1, false);
  },
  kick(L) {
    const p = G.player;
    p.yaw = L.yaw + PI;
    p.start('SH', 14);
    G.after(0.24, () => {
      if (L.open) return;
      L.open = true;
      L.n.flags[L.id] = 1;
      this.unfold(L);
      const q = [L.x, L.y1, L.z];
      Snd.play('ladderDown', { p: q });
      G.after(0.32, () => {
        const f = this.line(L, L.y0);
        Impact.land([f[0], L.y0, f[1]], 1.6, {});
        G.shake(0.2);
      });
      Bus.emit('shortcut', { node: L.n, p: q });
      Save.soon && Save.soon('ladder');
    });
  },
  // the ladder at whose foot or head somebody at p stands, looking the way of yaw: [ladder, 0 its foot | 1 its head]
  near(p, yaw) {
    for (const L of this.ladders) {
      if (!L.open || abs(L.x - p[0]) > 1.6 + L.run || abs(L.z - p[2]) > 1.6 + L.run) continue;
      const s = sin(L.yaw), c = cos(L.yaw), f = this.line(L, p[1]), dx = p[0] - f[0], dz = p[2] - f[1], on = dx * s + dz * c, off = abs(dx * c - dz * s), a = cos(yaw - L.yaw);
      if (off > 0.5) continue;
      if (a > 0.8 && on > -0.85 && on < 0.1 && p[1] < L.y1 - 1.6 && p[1] > L.y0 - 0.6) return [L, 0];
      if (a < -0.8 && on < 0.45 + L.in && on > 0.05 && abs(p[1] - L.y1) < 0.5) return [L, 1];
    }
    return null;
  },
  // ───── lifts
  go(T, to) {
    if (T.to === to && T.v) return;
    T.to = to;
    T.off = false;
    Snd.play('liftStop', { p: [T.x, T.y + 1, T.z], v: 0.7, r: 1.1 });
    G.shake(0.12);
  },
  place(T) {
    const q = T.q, m = T.act.m, c = cos(T.yaw), s = sin(T.yaw);
    q.g[0] = q.lo = q.hi = T.y;
    m[0] = m[10] = c;
    m[2] = -s;
    m[8] = s;
    m[5] = m[15] = 1;
    m[12] = T.x;
    m[13] = T.y;
    m[14] = T.z;
  },
  step(dt) {
    this.acts.length = 0;
    const p = G.player;
    if (!p) return;
    for (const T of this.lifts) {
      if (T.act.mesh && dist2(p.pos, [T.x, 0, T.z]) < 70) this.acts.push(T.act);
      const here = !p.aloft && !p.climb && abs(p.pos[1] - T.y) < 0.6 && World.deck(p.pos[0], p.pos[2], p.pos[1]) === T.q.d, goal = T.to ? T.y1 : T.y0, far = goal - T.y;
      // he has to have been off it since it came to rest
      if (!here) T.off = true;
      T.on = here && T.off && !T.v ? T.on + dt : 0;
      if (T.on > 0.55) this.go(T, 1 - T.to);
      if (!T.v && abs(far) < 1e-4) continue;
      const top = min(2.8, 0.25 + abs(far) * 1.6), v = clamp(T.v + clamp(sign(far) * top - T.v, -3 * dt, 3 * dt), -2.8, 2.8);
      let dy = v * dt;
      if (abs(dy) >= abs(far)) dy = far;
      T.v = v;
      T.y += dy;
      this.place(T);
      // whoever stands on it goes with it
      const rides = b => abs(b.pos[1] - T.y + dy) < 0.6 && dkIn(T.q.e, b.pos[0], b.pos[2]);
      if (here || rides(p)) (p.pos[1] += dy), (p.floor = T.y);
      for (const f of G.foes) if (!f.airs && rides(f)) f.pos[1] += dy;
      Snd.run(T, 'liftRun', [T.x, T.y + 1.5, T.z], 0.4 + abs(v) * 0.2, 0.74 + abs(v) * 0.1);
      if (T.y === goal || abs(goal - T.y) < 1e-4) {
        T.y = goal;
        T.v = 0;
        T.at = T.to;
        T.n.flags[T.id] = T.at;
        this.place(T);
        Snd.play('liftStop', { p: [T.x, T.y, T.z] });
        G.shake(0.12);
        Chase.forget();
      }
    }
  },
};
Bus.on('frame', t => Climbs.step(t.dt), -1);

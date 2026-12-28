// ───────────────────────── what lives on decided ground: put in when the ground stands, taken away with it ─────────────────────────
// A room only writes down wishes (foes, beacons, lamps, things to pick up or read, triggers). Here they reach the director.
const Life = {
  on: new Map(), // node id → what was put in, each with a way to take it out again
  settle(n) {
    for (const _ of this.settling(n));
  },
  // the same a wish at a time, for ground that comes up while he walks (World.raise)
  *settling(n) {
    if (this.on.has(n.id) || !n.foes || !World.live.has(n.id)) return;
    const id = World.region + '.' + n.id,
      out = [],
      over = () => this.on.get(n.id) !== out; // taken away again in the meantime
    this.on.set(n.id, out);
    // The authored point may be occupied by a prop, or beyond an irregular
    // shoreline. Test the actual generated collision field before placing life.
    const avoid = World.live.get(n.id).r.solids.slice();
    const clear = (p, margin, yaw) => this.clearSpot(p, avoid, margin, yaw);
    for (const [i, q] of n.beacons.entries()) {
      const key = id + '.b' + i, saved = G.lit[key];
      const p = saved?.p || clear(q.p, 1.1);
      avoid.push([p[0], p[2], 1.1]);
      // Facing along the road with a beacon directly behind the player
      // puts its cage between the lens and the hero. Land on the clearer
      // shoulder, with enough room for the camera and the first roll.
      const road = n.doors.find(o => o.main);
      const yaw = road ? atan2(road.x - p[0], road.z - p[2]) : q.yaw;
      const shoulder = side => {
        const start = vadd(p, vmul(dirY(yaw + side * PI / 2), 2.85));
        const at = clear(start, 0.55, yaw);
        let score = -dist2(start, at);
        for (let i = -4; i <= 3; i++) {
          const v = vadd(at, vmul(dirY(yaw), i));
          if (World.walk(v[0], v[2]) > -0.55 || avoid.some(s => hypot(s[0] - v[0], s[1] - v[2]) < s[2] + 0.45)) score -= 4;
        }
        return { at, score };
      };
      const left = shoulder(1), right = shoulder(-1);
      const at = saved?.at || { p: (left.score >= right.score ? left : right).at, yaw };
      const b = G.addBeacon({ id: key, name: this.name(n), p, yaw: q.yaw, node: n.id, at });
      out.push(() => G.removeBeacon(b));
      yield;
      if (over()) return;
    }
    for (const [i, q] of n.foes.entries()) {
      // a keeper who is still on the way can name someone to stand in
      const who = Bestiary.defs[q.id] ? q.id : q.o.stand;
      if (!Bestiary.defs[who]) continue;
      const p = clear(q.p, q.o.keeper ? 1.2 : 0.65);
      avoid.push([p[0], p[2], 0.65]);
      const { at, ...o } = q.o || {}, // at: the floor it was put on, which is in p already
        s = G.spawnFoe(who, { ...o, x: p[0], y: p[1], z: p[2], yaw: q.yaw, seed: gmix(n.seed, i), key: id + '.' + i, node: n.id, once: !!o.keeper });
      out.push(() => G.removeFoe(s));
      yield;
      if (over()) return;
    }
    for (const q of n.curtains) {
      const c = G.addCurtain({ ...q, node: n.id });
      out.push(c.remove);
    }
    for (const t of n.triggers) if (t.fn.startsWith('to_')) G.passage(n, t, out);
    for (const q of n.lights) {
      const l = G.addLamp({ p: q.p, c: q.c, r: q.r });
      out.push(() => l.remove());
    }
    n.items.forEach((q, i) => this.lay(n, { ...q, p: clear(q.p, 0.42) }, 'i' + i, out));
    Logbook.place(n);
    for (const S of [Ferry, Load, Break, Dare, Wild, Roaming]) {
      yield;
      if (over()) return;
      S.place(n, out);
    }
    yield;
    if (over()) return;
    n.signs.forEach((q, i) => {
      const text = q.text === 'parish.pegs' ? 'Examine the low peg' : q.text === 'parish.whistle' ? 'Read the tag' : 'Read';
      const o = G.offer({ p: q.p, r: 1.9, text, run: () => Bus.emit('read', { text: q.text, node: n, i, p: q.p }) });
      out.push(() => o.remove());
    });
    n.npcs.forEach(q => Bus.emit('npc', { id: q.id, p: q.p, yaw: q.yaw, node: n, out }));
    n.hooks.forEach(q => {
      if (typeof Hooks === 'undefined' || q.on === 'drop') return; // that one has something hanging from it (src/game/loads.js)
      const h = Hooks.add({ p: q.p, r: q.r, kind: q.kind, on: () => World.hook(n, q.on) });
      out.push(() => h.remove());
    });
  },
  clearSpot(p, avoid, margin, yaw = 0) {
    // whatever is asked for on a deck stays on that deck, and only what reaches up to there is in its way
    const y = p[1], up = World.deck(p[0], p[2], y);
    if (World.dk.size) avoid = avoid.filter(s => s.lo === undefined || (y < s.top && y + 2 > s.lo));
    for (let k = 0; k <= 180; ++k) {
      const a = yaw + k * 2.399963, d = 0.58 * sqrt(k),
        x = p[0] + sin(a) * d, z = p[2] + cos(a) * d;
      if (up && !World.deck(x, z, y)) continue;
      const g = up ? y : World.land(x, z);
      if (World.walk(x, z, g) > -margin || avoid.some(s => hypot(s[0] - x, s[1] - z) < s[2] + margin)) continue;
      return [x, World.height(x, z, g), z];
    }
    return p;
  },
  // something to pick up: a small light over it until it is taken
  lay(n, q, k, out) {
    if (n.flags[k]) return;
    const page = q.id.startsWith('page.'),
      t = { p: vadd(q.p, [0, page ? 0.68 : 0.35, 0]), s: page ? 0.24 : 0.09, cold: page, still: !page, col: page ? [0.45, 1.3, 2.8] : [1.5, 1.2, 0.7] },
      lamp = page && G.addLamp({ p: t.p, c: [0.25, 0.78, 1.9], r: 4.5 }),
      o = G.offer({
        p: q.p,
        r: 1.7,
        text: page ? 'Take the folded page' : 'Take it up',
        over: page ? 2 : 0,
        run: () => {
          if (n.flags[k]) return;
          n.flags[k] = 1;
          gone();
          if (page) FX.flash(t.p, 4, t.col, 0.65);
          else FX.embers(t.p, 16, 1.4);
          if (q.id === 'nacre') Growth.earn(q.amount || 30);
          if (q.id === 'flask') {
            if (G.player.flask < G.player.maxFlask) {
              G.player.flask++;
              UI.note({ title: 'One more drink of light' });
            } else Growth.earn(35);
          }
          const item = q.id === 'sinker' ? '*' : q.id;
          Bus.emit('pickup', { item, seed: item === '*' ? gmix(n.seed, gname(k)) : undefined, amount: q.amount, node: n, p: q.p });
        },
      }),
      gone = () => {
        o.remove();
        if (lamp) lamp.remove();
        FX.flames = FX.flames.filter(f => f !== t);
      };
    FX.flames.push(t);
    out.push(gone);
  },
  clear(n) {
    for (const _ of this.clearing(n));
  },
  // one thing at a time, for ground that is left behind in play
  *clearing(n) {
    const l = this.on.get(n.id);
    if (!l) return;
    this.on.delete(n.id);
    for (const f of l) {
      try {
        f();
      } catch (e) {
        console.error('clearing ' + n.id, e.stack || e);
      }
      yield;
    }
  },
  name(n) {
    const d = Rooms.defs[n.tpl];
    return (d && d.name) || (Regions.defs[World.region] || {}).name || '';
  },
  // the director has swept the stage (a new descent, a death): put everything back that stands on ground that is still up
  again() {
    for (const L of World.live.values()) this.clear(L.n);
    for (const L of World.live.values()) this.settle(L.n);
  },
  // things that happen when the player steps on a certain spot, once
  step(p) {
    const n = World.node;
    if (!n || !n.triggers) return;
    n.triggers.forEach((t, i) => {
      if (t.fn.startsWith('to_') || n.flags['t' + i] || hypot(t.p[0] - p[0], t.p[2] - p[2]) > t.r || abs(t.p[1] - p[1]) > 3) return;
      n.flags['t' + i] = 1;
      World.hook(n, t.fn, t);
    });
    const d = Rooms.defs[n.tpl];
    if (d && d.onTick) World.hook(n, 'onTick', G.tock.dt);
  },
};
Bus.on('ground', e => Life.settle(e.node));
Bus.on('unground', e => Life.clear(e.node));
Bus.on('region', () => {
  // clean() and resume() clear the stage without moving the ground
  if (
    World.live.size &&
    ![...World.live.values()].every(L => Life.on.has(L.n.id) && (!L.n.beacons || !L.n.beacons.length || G.beacons.some(b => b.node === L.n.id)))
  )
    Life.again();
});
Bus.on('frame', () => Life.step(G.player.pos));

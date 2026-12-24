// ───────────────────────── what lives on decided ground: put in when the ground stands, taken away with it ─────────────────────────
// A room only writes down wishes (foes, beacons, lamps, things to pick up or read, triggers). Here they reach the director.
const Life = {
  on: new Map(), // node id → what was put in, each with a way to take it out again
  settle(n) {
    if (this.on.has(n.id) || !n.foes) return;
    const id = World.region + '.' + n.id,
      out = [],
      f = n.flags;
    this.on.set(n.id, out);
    n.foes.forEach((q, i) => {
      if (!Bestiary.defs[q.id]) return;
      const s = G.spawnFoe(q.id, { x: q.p[0], z: q.p[2], yaw: q.yaw, seed: gmix(n.seed, i), key: id + '.' + i, once: !!q.o.keeper, ...q.o });
      out.push(() => G.removeFoe(s));
    });
    n.beacons.forEach((q, i) => {
      const b = G.addBeacon({ id: id + '.b' + i, name: this.name(n), p: q.p, yaw: q.yaw, node: n.id });
      out.push(() => G.removeBeacon(b));
    });
    for (const q of n.lights) {
      const l = G.addLamp({ p: q.p, c: q.c, r: q.r });
      out.push(() => l.remove());
    }
    n.items.forEach((q, i) => this.lay(n, q, 'i' + i, out));
    n.signs.forEach((q, i) => {
      const o = G.offer({ p: q.p, r: 1.9, text: 'Read', run: () => Bus.emit('read', { text: q.text, node: n, i, p: q.p }) });
      out.push(() => o.remove());
    });
    n.npcs.forEach(q => Bus.emit('npc', { id: q.id, p: q.p, yaw: q.yaw, node: n, out }));
    n.hooks.forEach(q => {
      if (typeof Hooks === 'undefined') return;
      const h = Hooks.add({ p: q.p, r: q.r, kind: q.kind, on: () => World.hook(n, q.on) });
      out.push(() => h.remove());
    });
  },
  // something to pick up: a small light over it until it is taken
  lay(n, q, k, out) {
    if (n.flags[k]) return;
    const t = { p: [q.p[0], q.p[1] + 0.35, q.p[2]], s: 0.09, cold: 0, still: 1, col: [1.5, 1.2, 0.7] },
      o = G.offer({
        p: q.p,
        r: 1.7,
        text: 'Take it up',
        run: () => {
          n.flags[k] = 1;
          gone();
          FX.embers(t.p, 16, 1.4);
          Bus.emit('pickup', { item: q.id, amount: q.amount, node: n, p: q.p });
        },
      }),
      gone = () => {
        o.remove();
        FX.flames = FX.flames.filter(f => f !== t);
      };
    FX.flames.push(t);
    out.push(gone);
  },
  clear(n) {
    const l = this.on.get(n.id);
    if (!l) return;
    this.on.delete(n.id);
    for (const f of l)
      try {
        f();
      } catch (e) {
        console.error('clearing ' + n.id, e.stack || e);
      }
  },
  name(n) {
    const d = Rooms.defs[n.tpl];
    return (d && d.name) || (Regions.defs[World.region] || {}).name || '';
  },
  // the director has swept the stage (a new descent, a death): put everything back that stands on ground that is still up
  again() {
    this.on.clear();
    for (const L of World.live.values()) this.settle(L.n);
  },
  // things that happen when the player steps on a certain spot, once
  step(p) {
    const n = World.node;
    if (!n || !n.triggers) return;
    n.triggers.forEach((t, i) => {
      if (n.flags['t' + i] || hypot(t.p[0] - p[0], t.p[2] - p[2]) > t.r) return;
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

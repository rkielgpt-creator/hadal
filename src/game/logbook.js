// Wick lost three pages. Follow the decisions in the saved graph, never
// the order the worker happens to finish building its rooms in.
const Logbook = {
  // The weighbridge leaf drifted all the way up to the Shoal. Keep its
  // original story key so read, folded and returned all refer to one page.
  leaves: [
    { region: 'shoal', key: 'vents', name: 'The Shoal', short: 'Shoal', refuge: 'shoal.hull' },
    { region: 'parish', key: 'parish', name: 'The Drowned Parish', short: 'Parish', refuge: 'parish.refuge' },
    { region: 'kelp', key: 'kelp', name: 'The Long Kelp', short: 'Kelp', refuge: 'kelp.hand' },
  ],
  count: () => Story.held.back(),
  side: n => n.slot < 0 && n.r > 0 && n.kind !== 'base',
  site(realm) {
    const leaf = this.leaves.find(l => l.region === realm?.id);
    if (!leaf || realm.lone) return;
    const side = realm.nodes.find(this.side);
    if (side) return side;
    // A short descent can have nothing but loops and blind cuts. Only
    // when there can be no more rooms does the tide carry it to his door.
    if (realm.nodes.every(n => n.doors.every(d => d.to >= 0)))
      return realm.nodes.find(n => n.tpl === leaf.refuge);
  },
  // A mark comes off the chart the instant the item leaves the floor.
  // Positions survive eviction. A pre-log save gets an approximate mark
  // until the player returns and the collision field becomes available.
  mark(realm, n) {
    if (Ferry.landings[n.tpl]) return Ferry.mark(n);
    if (!n.been || !n.way || n.flags?.salvaged) return null;
    const page = this.site(realm) === n;
    if (page) {
      const leaf = this.leaves.find(l => l.region === realm.id);
      if (Story.F['page.' + leaf.key]) return null;
    } else if (!this.side(n) || !n.flags?.drift) return null;
    const [x, z] = n.flags?.drift || this.shore(n);
    return { kind: page ? 'page' : 'item', x, z };
  },
  // Just inside the mouth of the room, to one side of the open road.
  shore(n) {
    const [x, z, yaw] = n.way.b,
      side = n.seed & 1 ? 1.05 : -1.05;
    return [lerp(x, n.x, 0.3) + side * cos(yaw), lerp(z, n.z, 0.3) - side * sin(yaw)];
  },
  place(n) {
    const realm = World.realm,
      leaf = this.leaves.find(l => l.region === realm?.id);
    if (!leaf || realm.lone) return;
    const site = this.site(realm);
    if (this.side(n) && n !== site && !n.items.length) this.lay(n);
    // The refuge may already be loaded when the final branch is decided.
    if (site && (site === n || site.slot >= 0) && !Story.F['page.' + leaf.key]) this.lay(site, leaf.key);
  },
  lay(n, key) {
    const out = Life.on.get(n.id);
    if (!out || !n.way || n.flags.salvaged || n.driftUp) return;
    const [x, z] = this.shore(n),
      avoid = World.live.get(n.id).r.solids.slice();
    for (const b of G.beacons) if (b.node === n.id) avoid.push([b.p[0], b.p[2], 1.35]);
    for (const q of [...n.items, ...n.npcs, ...n.signs]) avoid.push([q.p[0], q.p[2], 1.8]);
    const p = Life.clearSpot([x, World.floorOf(n, x, z), z], avoid, 0.6);
    p[0] = cm(p[0]);
    p[2] = cm(p[2]);
    n.flags.drift = [p[0], p[2]];
    n.driftUp = true;
    out.push(() => { n.driftUp = false; });
    // A pocket of nacre, or a spare drink on the rougher roads.
    const id = key ? 'page.' + key : n.kind === 'fight' ? 'flask' : 'nacre';
    Life.lay(n, { id, p, amount: key ? undefined : 35 }, 'salvaged', out);
  },
  // Reward at the same instant as the page changes hands. Setting an
  // answer down and then quitting mid-sentence must not lose the reward.
  handOver(key) {
    if (!Story.held().includes(key)) return;
    Story.set('page.back.' + key);
    const count = this.count();
    let text;
    if (count === 3) {
      Growth.give('dividers');
      text = 'Wick gives you his brass dividers. They’re a sinker, so you can tie them to your rope at a beacon.';
    } else {
      const n = Growth.earn(count === 1 ? 90 : 150);
      text = 'Wick gives you ' + n + ' nacre for the page. ' + (count === 1 ? 'He’s still looking for the other two.' : 'He’s still looking for the last one.');
    }
    Save.soon('log');
    return text;
  },
};

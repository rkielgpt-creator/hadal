// The chart survives tile eviction. Reconstruct the footprint from saved records,
// independent of the 128 m render window. Never build an undecided offer.
World.chart = function (id = this.region) {
  const realm = this.realms[id] || (this.realm?.id === id && this.realm);
  if (!realm) return null;
  const baked = realm.nodes[0]?.kind === 'base',
    D = baked ? Chart.shoal() : {
      name: realm.def.name, sub: realm.def.sub, region: id,
      bounds: [Infinity, Infinity, -Infinity, -Infinity],
      rooms: [], ways: [], open: [], marks: [],
    },
    box = D.bounds,
    stamp = [realm.seed, ...box],
    include = (x, z, r) => {
      box[0] = min(box[0], x - r);
      box[1] = min(box[1], z - r);
      box[2] = max(box[2], x + r);
      box[3] = max(box[3], z + r);
    };
  for (const r of D.rooms) r.id = 'base.' + r.id;
  D.seals = [];
  if (baked) D.bakedBounds = box.slice();
  for (const n of realm.nodes) {
    const base = n.kind === 'base';
    if (!base && !n.seen && !n.been) continue;
    stamp.push(n.id, n.been || 0);
    if (n.r && !base) {
      const def = Rooms.defs[n.tpl], site = new Site(realm, n);
      D.rooms.push({
        id: n.id, kind: n.kind, name: def?.name || '', x: n.x, z: n.z, r: n.r,
        seen: true, side: n.slot < 0, fathom: 1 + round(hypot(n.x, n.z) / 13),
        distance(x, z) {
          const dx = x - n.x, dz = z - n.z;
          return site.roomD(dx * site.cos - dz * site.sin, dx * site.sin + dz * site.cos);
        },
      });
      include(n.x, n.z, n.r + 1);
      if (n.been) {
        for (const [list, kind] of [['signs', 'sign'], ['npcs', 'npc'], ['items', 'item']]) {
          site.c[list].forEach((p, i) => {
            if (kind === 'item' && n.flags?.['i' + i]) return;
            const name = kind === 'npc' && p.id === 'wick' ? 'Wick' : undefined;
            D.marks.push({ kind, name, room: n.id, x: site.wx(p.x, p.z), z: site.wz(p.x, p.z) });
          });
        }
        const mark = Logbook.mark(realm, n);
        if (mark) D.marks.push({ ...mark, room: n.id });
        const up = Restless.mark(realm, n);
        if (up) D.marks.push({ ...up, room: n.id });
      }
    }
    if (n.way) {
      const line = Realm.line(n);
      D.ways.push({ line, w: n.way.w, loop: !!n.join });
      for (const p of line) include(...p, n.way.w);
    }
    for (const o of n.doors) {
      const next = realm.nodes[o.to], joined = next?.seen || next?.been;
      if (this.shut(n)) D.seals.push(o);
      if (base && !joined && (D.bakedBounds[3] < 108 || this.shut(n))) continue;
      D.ways.push({ line: [[o.x, o.z], [o.ex, o.ez]], w: o.w });
      include(o.ex, o.ez, o.w);
      if (o.fork) D.rooms.push({ kind: 'way', x: o.ax, z: o.az, r: APRON - 0.5 });
      if (!joined && !this.shut(n)) D.open.push({
        x: o.ex, z: o.ez, yaw: o.yaw, room: n.id, door: n.doors.indexOf(o), side: !o.main, fork: !!o.fork,
      });
    }
  }
  for (const b of Object.values(G.lit)) {
    if (b.region === id && b.p && b.node != null) D.marks.push({ kind: 'beacon', name: b.name, room: b.node, x: b.p[0], z: b.p[2] });
  }
  const area = (box[2] - box[0] + 30) * (box[3] - box[1] + 30);
  D.cell = max(0.45, sqrt(area / 520000));
  D.stamp = stamp.join('.') + JSON.stringify(D.marks) + JSON.stringify(D.open);
  return D;
};

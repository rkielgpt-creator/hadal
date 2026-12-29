// The chart survives tile eviction. Reconstruct the footprint from saved records,
// independent of the 128 m render window. Never build an undecided offer.
World.chart = function (id = this.region) {
  const realm = this.realms[id] || (this.realm?.id === id && this.realm);
  if (!realm) return null;
  if (realm.v === 2) return this.countryChart(realm, id);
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

// A country is drawn as land: its shore, its cliffs and heights, the roads and bridges, and what each piece of it is called.
World.countryChart = function (realm, id) {
  const D = { name: realm.def.name, sub: realm.def.sub, region: id, bounds: [Infinity, Infinity, -Infinity, -Infinity], rooms: [], ways: [], open: [], marks: [], seals: [], titles: [], country: true },
    box = D.bounds, stamp = [realm.seed], base = realm.nodes[0]?.kind === 'base' ? realm.nodes[0] : null;
  if (base) {
    // ground made by hand lies before it, as far as he has been, and the gate between the two
    const S = Chart.shoal(), o = base.doors[0], next = realm.nodes[o.to], joined = next?.seen || next?.been, shut = this.shut(base);
    S.bounds.forEach((v, i) => (box[i] = v));
    Object.assign(D, { walk: S.walk, bakedBounds: S.bounds.slice(), rooms: S.rooms.map(r => ({ ...r, id: 'base.' + r.id })), marks: S.marks, open: S.open });
    stamp.push(...S.bounds, joined ? 1 : 0);
    if (shut) D.seals.push(o);
    if (joined || (S.bounds[3] >= 108 && !shut)) {
      D.ways.push({ line: [[o.x, o.z], [o.ex, o.ez]], w: o.w });
      (box[2] = max(box[2], o.ex + o.w)), (box[3] = max(box[3], o.ez + o.w));
      if (!joined) D.open.push({ x: o.ex, z: o.ez, yaw: o.yaw, room: 0, door: 0, side: false, fork: false });
    }
  }
  for (const n of realm.nodes) {
    if (n === base || (!n.seen && !n.been)) continue;
    stamp.push(n.id, n.been || 0);
    const poly = n.hull.poly, def = n.tpl && Rooms.defs[n.tpl], b = n.box, cx = (b[0] + b[2]) / 2, cz = (b[1] + b[3]) / 2;
    (box[0] = min(box[0], b[0])), (box[1] = min(box[1], b[1])), (box[2] = max(box[2], b[2])), (box[3] = max(box[3], b[3]));
    D.rooms.push({
      id: n.id, kind: n.kind === 'spot' || n.kind === 'wild' ? 'spot' : n.kind, name: (n.kind !== 'spot' && def?.name) || '', x: n.x, z: n.z, r: n.r || 4, reach: max(b[2] - b[0], b[3] - b[1]) / 2 + 1, cx, cz, seen: true, side: n.slot < 0,
      fathom: n.kind === 'spot' || n.kind === 'wild' ? undefined : 1 + round(max(0, n.y) / 1.83), y: n.y, relief: () => realm.relief(n), inside: (x, z) => polyD(poly, x, z) <= 0.4,
      // below nought on land. A little over its own border it answers too, so that no line runs between neighbours
      distance(x, z) {
        const e = polyD(poly, x, z);
        if (e > 1.6) return e + 1;
        const h = realm.relief(n).at(x, z);
        return h !== h ? 9 : clamp(-(h + 0.35) * 1.6, -3, 12);
      },
    });
    if (!n.been) continue;
    const site = n.tpl ? new Site(realm, n) : null;
    if (site) for (const [list, kind] of [['signs', 'sign'], ['npcs', 'npc'], ['items', 'item']])
      site.c[list].forEach((p, i) => {
        if (kind === 'item' && n.flags?.['i' + i]) return;
        if (kind === 'sign' && n.kind === 'spot') return;
        D.marks.push({ kind, name: kind === 'npc' && p.id === 'wick' ? 'Wick' : undefined, room: n.id, x: site.wx(p.x, p.z), z: site.wz(p.x, p.z) });
      });
    for (const m of [Logbook.mark(realm, n), Restless.mark(realm, n)]) if (m) D.marks.push({ ...m, room: n.id });
  }
  const seen = (x, z) => realm.nodes.some(n => n !== base && (n.seen || n.been) && x > n.box[0] && z > n.box[1] && x < n.box[2] && z < n.box[3] && polyD(n.hull.poly, x, z) < 1);
  for (const F of realm.forms) {
    const L = F.places.filter(p => realm.nodes[p.id] && (realm.nodes[p.id].seen || realm.nodes[p.id].been));
    if (!L.length) continue;
    if (F.rec.n && L.some(p => realm.nodes[p.id].been)) D.titles.push({ t: F.rec.n, x: F.X, z: F.Z });
    const stretch = (pts, w, o) => {
      let run = [];
      for (const p of pts.concat([null])) {
        if (p && seen(p[0], p[1])) run.push([p[0], p[1]]);
        else {
          if (run.length > 1) D.ways.push({ line: run, w, ...o });
          run = [];
        }
      }
    };
    for (const l of F.links) if (!l.mend) for (const q of l.parts || []) stretch(q, l.w, { loop: !l.main });
    for (const { o } of F.decks) if (o.t === 'strip') stretch(o.p, o.p[0][3], { over: o.steps ? 'steps' : 'bridge' });
    for (const p of F.ports) if (p.to >= 0 && !realm.form(p.to) && seen(p.x, p.z)) D.open.push({ x: p.tie.pass[0], z: p.tie.pass[1], yaw: wrapA(p.yaw + PI), room: L[0].id, door: realm.lay.ties.indexOf(p.tie), side: p !== F.out, fork: false });
  }
  for (const p of realm.terra.passes) {
    const run = p.pts.filter(q => seen(q[0], q[1])).map(q => [q[0], q[1]]);
    if (run.length > 1) D.ways.push({ line: run, w: p.w, loop: false });
  }
  for (const b of Object.values(G.lit)) if (b.region === id && b.p && b.node != null) D.marks.push({ kind: 'beacon', name: b.name, room: b.node, x: b.p[0], z: b.p[2] });
  const area = (box[2] - box[0] + 30) * (box[3] - box[1] + 30);
  D.cell = max(0.7, sqrt(area / 420000));
  D.stamp = stamp.join('.') + JSON.stringify(D.marks) + JSON.stringify(D.open);
  return D;
};

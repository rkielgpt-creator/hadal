// node tools/dry.mjs tests/heights.js --seed 112        SEEDS=3 REGION=parish ROOM=any.hoist limits it, SHOW=1 prints every place
// COUNTRY=1 looks at them where they stand in whole countries instead
// Places with floors above floors (src/rooms/heights.js, built.js): whatever lies up there can be got to from the way in, by floors, stairs, ladders, lifts and rings,
// and everybody who was put on a floor stands on it
const check = (ok, what) => {
  if (!ok) throw Error(what);
};
await boot();
Work.ms = 1000;
window.NO_WORKER = 1;
UI.start(true, 0, 112);
await World.regrowing;
step(30);
const p = G.player, lost = [], seeds = +(ENV.SEEDS || 2);
let places = 0, things = 0, ups = 0;
// every square of floor somebody can come to who starts at `from`
const reach = from => {
  const seen = new Set(), Q = [], add = k => k >= 0 && !seen.has(k) && (seen.add(k), Q.push(k)), at = q => Chase.node(q), open = new Set(Climbs.ladders.filter(L => L.open));
  add(at(from));
  while (Q.length) {
    const k = Q.pop(), a = Chase.of(k), px = a.x + 0.5, pz = a.z + 0.5;
    let sides = 0;
    for (let d = 0; d < 4; d++) {
      const x = a.x + (d === 0 ? 1 : d === 1 ? -1 : 0), z = a.z + (d === 2 ? 1 : d === 3 ? -1 : 0), s = Chase.square(floor(x / 8), floor(z / 8)), o = ((x & 7) * 8 + (z & 7)) * 4;
      for (let m = 0; m < 4; m++) {
        const y = s.h[o + m], dy = y - a.y;
        if (y !== y) break;
        if (abs(dy) > 1.25 || (abs(dy) > 0.5 && !Chase.slopes(a, x, z, y))) continue;
        sides |= 1 << d;
        if ((d === 0 && a.s.wall[a.o] & 1) || (d === 2 && a.s.wall[a.o] & 2) || (d === 1 && s.wall[o + m] & 1) || (d === 3 && s.wall[o + m] & 2)) continue;
        add(Chase.key(x, z, m));
      }
    }
    for (let d = 0; d < 4; d++) add(Chase.corner(a, d, sides));
    const near = (q, y, r = 1.5) => abs(a.y - y) < 0.9 && hypot(px - q[0], pz - q[1]) < r;
    for (const L of Climbs.ladders) {
      const f = Climbs.line(L, L.y0, 0.5), s = sin(L.yaw), c = cos(L.yaw), h = [L.x + s * L.in, L.z + c * L.in];
      if (near(h, L.y1) && !open.has(L)) open.add(L);
      if (open.has(L) && near(f, L.y0)) add(at([h[0], L.y1, h[1]]));
      if (open.has(L) && near(h, L.y1)) add(at([f[0], L.y0, f[1]]));
    }
    for (const T of Climbs.lifts)
      for (const [y, to] of [[T.y0, T.y1], [T.y1, T.y0]])
        if (near([T.x, T.z], y, T.w + 1.6)) for (let i = 0; i < 12; i++) add(at([T.x + sin(i * 0.5236) * (T.w + 0.9), to, T.z + cos(i * 0.5236) * (T.w + 0.9)]));
    for (const w of Chase.winds()) for (const e of [0, 1]) if (k === Chase.landing(w, e)) add(Chase.landing(w, 1 - e));
    for (const L of World.live.values()) for (const s of (L.r.decks && L.r.decks.swings) || []) for (const [e, f] of [[s.a, s.b], [s.b, s.a]]) if (near([e[0], e[2]], e[1], 1.8)) add(at(f));
  }
  return seen;
};
if (typeof RoomCtx === 'undefined' || !RoomCtx.prototype.aloft) return 'heights: no open country yet';
const rooms = ENV.ROOM ? ENV.ROOM.split(',') : Object.keys(Rooms.defs).filter(k => Rooms.defs[k].built);
// things and creatures of the place n, when one starts at `from`
const judge = (n, from, who) => {
  Chase.forget();
  const R = reach(from);
  places++;
  if (R.size < 60) lost.push(who + ' nobody gets in: ' + R.size);
  for (const q of n.items || []) {
    const k = Chase.node(q.p);
    things++;
    if (k < 0 || !R.has(k)) lost.push(`${who} ${q.id} at ${n.local(q.p[0], q.p[2]).map(v => v.toFixed(1))}, ${(q.p[1] - n.y).toFixed(1)} up: ${k < 0 ? 'lies nowhere' : 'nobody gets there'}`);
  }
  for (const q of n.foes || []) {
    const y = World.height(q.p[0], q.p[2], q.p[1]);
    if (q.o && q.o.at) ups++;
    if (abs(q.p[1] - y) > 0.4 || (q.o && q.o.at && q.p[1] - n.y < q.o.at - 1.7)) lost.push(`${who} ${q.id} was to stand ${((q.o && q.o.at) || 0).toFixed(1)} up, is at ${(q.p[1] - n.y).toFixed(1)}`);
  }
  return R;
};
if (ENV.COUNTRY) {
  // where they really stand: every such place of whole countries, from the nearest open ground
  for (const id of (ENV.REGION || 'parish,kelp,vents').split(','))
    for (let s = 1; s <= seeds; s++) {
      World.leave();
      World.region = id;
      delete World.realms[id];
      await World.grow(Regions.get(id), { seed: 2000 + s * 13 });
      const M = World.realm;
      for (let c = 0; c < M.lay.cells.length; c++) if (!M.lay.cells[c].deep) M.light(c);
      for (const F of M.forms) F.mend();
      for (const n of M.nodes.slice()) {
        if (!n.tpl || !(Rooms.defs[n.tpl].built || (ENV.ALL && Rooms.defs[n.tpl].kind === 'spot'))) continue;
        await World.settle([n.x, n.y, n.z], false);
        G.clearFoes();
        let from = null;
        for (let r = 0; r < n.r && !from; r += 0.7)
          for (let a = 0; a < 6.2 && !from; a += 0.5) {
            const x = n.x + sin(a) * r, z = n.z + cos(a) * r, y = World.land(x, z);
            if (World.shore(x, z) < -0.5 && abs(y - n.y) < 1.2 && !World.blockers(x, z, 1).some(q => hypot(q[0] - x, q[1] - z) < q[2] + 0.5) && World.ceil(x, z, y) > y + 2) from = [x, y, z];
          }
        const who = `${id} ${2000 + s * 13} node ${n.id} ${n.tpl}`;
        if (!from) lost.push(who + ' has no ground');
        else judge(n, from, who);
      }
    }
  check(lost.length <= +(ENV.MOST || 0), lost.length + ' faults in ' + places + ' places:\n' + lost.slice(0, 24).join('\n'));
  return `heights in open country ok: ${places} places, ${things} things, ${ups} creatures on floors, ${lost.length} out of reach`;
}
for (const id of (ENV.REGION || 'parish,kelp,vents').split(','))
  for (const room of rooms)
    for (let s = 1; s <= seeds; s++) {
      World.region = id;
      await World.jump(room, 30 + s * 17);
      const n = World.nodes[1], L = World.live.get(n.id), D = L && L.r.decks, who = id + ' ' + room + ' ' + (30 + s * 17), a = n.way.b[2];
      if (!D) {
        lost.push(who + ' has no floors');
        continue;
      }
      const R = judge(n, [n.x - sin(a) * n.r * 0.9, n.y, n.z - cos(a) * n.r * 0.9], who);
      if (ENV.SHOW) console.log(who, 'plates', D.plates.length, 'ladders', D.ladders.length, 'lifts', D.lifts.length, 'rings', D.swings.length, 'squares', R.size, 'of them up', [...R].filter(k => Chase.of(k).y > n.y + 2.4).length);
    }
check(!lost.length, lost.length + ' things out of reach:\n' + lost.slice(0, 20).join('\n'));
return `heights ok: ${places} places, ${things} things, ${ups} creatures on floors`;

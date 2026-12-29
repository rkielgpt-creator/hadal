// node tools/dry.mjs tests/levels.js --seed 112
// Floors above floors (docs/LEVELS.md): which floor is under whom, what stops a body, what it may go over.
const check = (ok, what) => {
  if (!ok) throw Error(what);
};
await boot();
Work.ms = 1000;
window.NO_WORKER = 1;
UI.start(true, 0, 112);
await World.regrowing;
step(30);
await World.jump('test.levels', 5);
step(5);
const n = World.nodes[1], W = (x, z) => n.world(x, z), near = (a, b, e = 0.25) => abs(a - b) < e;
// the floor under somebody whose feet are at y over (x, z), above the room's level
const at = (x, z, y) => {
  const p = W(x, z);
  return World.height(p[0], p[2], n.y + y) - n.y;
};
check(near(at(0, 3, 0), 0) && near(at(0, 3, 6.4), 6.4, 0.12), 'bridge and street');
check(near(at(0, 15.4, 12), 12, 0.02) && near(at(0, 15.4, 0), 0) && near(at(0, 15.4, 11), 0), 'the high bridge is nobody\'s floor but its own');
check(near(at(2, -10, 3), 0) && near(at(4.5, -10, 3), 3, 0.02), 'a hole is a hole');
{
  const p = W(0, 3), q = World.under(p[0], p[2], n.y + 6.4), w = W(0, 15.4);
  check(q.kind === 'land' && near(q.y - n.y, 0), 'under the bridge lies the street');
  check(near(World.ceil(p[0], p[2], n.y) - n.y, 6.06, 0.15) && World.ceil(p[0], p[2], n.y + 6.4) === Infinity, 'what is overhead');
  check(World.deck(p[0], p[2], n.y + 6.4).name === 'bridge' && !World.deck(p[0], p[2], n.y) && World.deck(w[0], w[2], n.y + 12).name === 'high', 'which deck');
}
// walks a body straight from one place to another and says where that ended: how far from the goal, how high, and whether it went over an edge
const go = (from, to, y, o = {}) => {
  let p = W(...from);
  p[1] = n.y + y;
  const t = W(...to);
  for (let i = 0; i < 1500; i++) {
    const d = hypot(t[0] - p[0], t[2] - p[2]);
    if (d < 0.2) break;
    const s = min(d, (o.v || 3) / 60),
      [x, z] = World.collide(p[0] + ((t[0] - p[0]) / d) * s, p[2] + ((t[2] - p[2]) / d) * s, o.r || 0.35, -1e9, 1e9, p[1], !!o.over),
      g = World.height(x, z, p[1]);
    if (g < p[1] - 0.7) return { over: true, y: g - n.y, d };
    p = [x, g, z];
  }
  return { d: hypot(t[0] - p[0], t[2] - p[2]), y: p[1] - n.y, at: n.local(p[0], p[2]) };
};
for (const r of [0.35, 0.8]) {
  let e = go([-13, -11], [-13, 1], 0, { r });
  check(e.d < 0.3 && near(e.y, 6, 0.05), 'up the stair ' + JSON.stringify(e));
  e = go([-13, 1], [-13, -11], 6, { r });
  check(e.d < 0.3 && near(e.y, 0), 'and down again ' + JSON.stringify(e));
  e = go([-13, 2], [-4, 3], 6, { r });
  check(e.d < 0.3, 'onto the bridge ' + JSON.stringify(e));
  e = go([-4, 3], [4, 3], 6.4, { r });
  check(e.d < 0.3, 'along it ' + JSON.stringify(e));
  e = go([13, 3], [13, 15], 6, { r });
  check(e.d < 0.3 && near(e.y, 12, 0.05), 'to the second storey ' + JSON.stringify(e));
  e = go([0, 15.4], [0, 9], 12, { r });
  check(!e.over && e.d > 5 && near(e.y, 12, 0.05), 'nobody walks off by accident ' + JSON.stringify(e));
  e = go([0, 15.4], [0, 9], 12, { r, over: true, v: 6 });
  check(e.over, 'who means to, does ' + JSON.stringify(e));
  e = go([-9, -7], [-17, -7], 0, { r });
  check(!e.over && e.d > 4, 'into the flank of the stair ' + JSON.stringify(e));
  e = go([-9, -3.5], [-17, -3.5], 0, { r });
  check(e.d < 0.3, 'under its upper half ' + JSON.stringify(e));
  e = go([6, -10], [15, -10], 0, { r });
  check(e.d > 2.5 && e.y < 2, 'against the shelf ' + JSON.stringify(e));
  e = go([14.5, -11], [8, -9], 3, { r });
  check(!e.over && e.d > 2 && e.y > 2.4, 'not off the shelf ' + JSON.stringify(e));
  e = go([2, -13.4], [2, -10], 3, { r });
  check(!e.over && near(e.y, 3, 0.05), 'not into the hole ' + JSON.stringify(e));
}
// it all goes, and comes back
const size = World.dk.size, L = World.live.get(n.id);
World.unbuild(n.id, true);
check(!World.dk.size, 'decks left behind');
await World.build(n.id);
check(World.dk.size === size, 'decks not back');
return 'levels ok';

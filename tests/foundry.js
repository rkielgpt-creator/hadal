// node tools/dry.mjs tests/foundry.js --seed 112
// The fourth arch of the Stair, the Foundry beyond it, its keeper (or whoever stands in for one) and the way back.
const check = (ok, label) => {
  if (!ok) throw new Error(label + ' in ' + G.region);
};
const visit = async n => {
  const at = { p: [n.x - sin(n.yaw) * 5, n.y, n.z - cos(n.yaw) * 5], yaw: n.yaw };
  await World.settle(at.p, false);
  G.put(at);
  step(2);
  await Promise.all(G.queue.filter(s => s.o.keeper).map(s => s.ready));
  step(14);
  check(World.node === n, 'failed to enter ' + n.tpl);
};
const finish = r => {
  for (let i = 0; r.front() && i < 100; i++) check(r.decide(...r.front()), 'stuck');
};
const gate = (n, to) => G.offers.find(o => o.p === n.triggers.find(t => t.fn === 'to_' + to)?.p);
const arrive = async () => {
  await App.follow;
  step(16);
  const [x, , z] = G.player.pos;
  check(!G.moving && G.mode === 'play' && World.walk(x, z) < 0, 'bad landing');
};
await boot();
Work.ms = 100;
UI.start(true, 0);
step(510);
G.pause = async () => {};
G.kindle(G.beacons.find(b => b.id === 'shoal.first'));
await G.followCurrent();
await arrive();
finish(World.realm);
const stair = World.nodes.find(n => n.tpl === 'shoal.stair');
await visit(stair);
for (const to of ['parish', 'kelp', 'home', 'vents']) check(gate(stair, to)?.text(), 'no passage to ' + to);
const arch = gate(stair, 'vents');
check(/Foundry/.test(arch.text()), 'unnamed arch');
G.put({ p: arch.p, yaw: stair.yaw });
step(8);
check(G.useO === arch, 'arch out of reach');
await arch.run();
await arrive();
check(G.region === 'vents' && World.node.tpl === 'vents.gate', 'not at the works gate');
R.render(G.player.pos);
check(FX.smoke.length > 0 && FX.smoke.every(q => q.p.every(Number.isFinite) && q.s > 0), 'no smoke');

finish(World.realm);
const lair = World.nodes.find(n => n.tpl === 'vents.lair');
await visit(lair);
const keeper = G.foes.find(f => f.spot?.o.keeper);
check(keeper && !lair.flags.fallen && !gate(lair, 'stair').text(), 'missing keeper or unsealed passage');
for (let i = 0; i < 40 && !keeper.dead; i++) {
  keeper.hurt(5000, 80, { heavy: 1, p: keeper.core(), dir: [0, 0, 1] });
  step(20);
}
step(280);
check(keeper.dead && G.did.vents && lair.flags.fallen && Story.F['lead.vents'], 'no weight');
check(!G.bothWeights(), 'the home bell took the wrong weight');
await gate(lair, 'stair').run();
await arrive();
check(World.node.tpl === 'shoal.stair' && /Revisit/.test(gate(World.node, 'vents').text()), 'no way back');
check(!FX.smoke.length, 'smoke followed us home');

// every room of its own has to turn up and to stand in the real game
const rooms = Object.values(Rooms.defs).filter(d => d.region === 'vents' && d.kind !== 'way').map(d => d.id);
for (const room of rooms) {
  check(await G.travel('vents', { seed: 5, room, quiet: true }), 'could not travel to ' + room);
  await App.follow;
  finish(World.realm);
  await visit(World.nodes.find(n => n.tpl === room));
  R.render(G.player.pos);
}
return { foundry: 'ok', keeper: keeper.spot.id, rooms: rooms.length };

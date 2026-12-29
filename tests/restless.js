// node tools/dry.mjs tests/restless.js --seed 112
// The restless: none before the keeper falls; then one at a time after a rest, in a quiet room already walked and never where he stands; on the
// chart; tougher, named, paid once; whole again when left, rested on or lost to; kept by the save and by the ground coming and going.
const check = (ok, why) => {
  if (!ok) throw Error((G.region || 'boot') + ': ' + why);
};
window.STRICT = true;
await boot();
Work.ms = 100;
UI.start(true, 0, 112);
step(510);
G.pause = async () => {};
const p = G.player,
  R0 = Restless,
  kinds = new Set();
const go = async n => {
  check(await G.travel(G.region, { node: n.id, at: { p: [n.x, n.y || 0, n.z - 6], yaw: n.yaw }, quiet: true }), 'no way to ' + n.id);
  await App.follow;
  step(6);
  for (let i = 0; i < 60 && !(R0.spot && R0.spot.foe); i++) {
    await null;
    step(2);
  }
  p.inv = 1e9;
};
const rest = () => {
  Bus.emit('rest', {});
  step(2);
};
for (const region of ['parish', 'kelp', 'vents']) {
  check(await G.travel(region, { land: true, seed: 112 }), 'travel');
  await App.follow;
  step(16);
  for (let k = 0; k < 40; k++)
    for (const n of World.nodes.slice()) if (n && n.doors) n.doors.forEach((d, i) => (d.to === undefined || d.to < 0) && World.nodes.length < 60 && World.realm.decide(n, d, i, 0));
  rest();
  check(!R0.here(), 'up before the keeper fell');
  G.did[region] = 1;
  rest();
  check(!R0.here(), 'up in a room he has not walked');
  for (const n of World.nodes) n.been = n.seen = 1;
  const start = World.node.id;
  for (let turn = 0; turn < 3; turn++) {
    rest();
    const q = R0.here();
    check(q && q.n !== World.node.id, 'nobody rose');
    rest();
    check(R0.here() === q, 'a second one');
    const n = World.nodes[q.n];
    check(/quiet|vista|treasure/.test(n.kind) && !n.rest, 'rose in a ' + n.kind);
    check(World.chart().marks.filter(m => m.kind === 'restless' && m.room === n.id && m.name === RESTLESS[q.name]).length === 1, 'not on the chart');
    kinds.add(q.id);
    await go(n);
    let f = R0.spot && R0.spot.foe;
    check(f, 'nobody there');
    step(2);
    check(f.name === RESTLESS[q.name] && f.trait && f.trait.id === q.trait && f.nacre === R0.pay(q.rank), 'not dressed');
    check(World.walk(f.pos[0], f.pos[2]) < -0.4, 'stands in a wall');
    const full = f.maxHp;
    check(full > 90, 'weak: ' + full);
    // left alone, it is whole again
    p.reset(vadd(f.pos, [0, 0, -3]), 0);
    f.rouse && f.rouse(true);
    f.hp *= 0.5;
    step(3);
    check(G.bossF === f && UI.bf === f, 'no bar');
    const was = p.pos.slice();
    p.pos[2] -= 40;
    R0.tick(0.01);
    check(!G.bossF && f.hp === full, 'did not mend');
    p.pos = was;
    step(1);
    if (turn === 0) {
      // drowned: it is back at its post, and as strong
      p.inv = 0;
      G.home = G.beacons[0] ? G.beacons[0].id : G.home;
      p.takeHit({ dmg: 9999, kind: 'heavy', foe: f });
      check(p.dead, 'lives');
      await G.respawn();
      step(20);
      check(R0.here() === q && !G.bossF, 'gone with him');
      await go(n);
      f = R0.spot.foe;
      step(2);
      check(abs(f.maxHp - full) < 1 && f.hp === f.maxHp, 'another strength');
    }
    // the ground goes and comes back
    const spots = () => G.spots.filter(s => s.q).length;
    check(spots() === 1, 'two of them');
    const funds = Growth.nacre,
      laid = R0.laid;
    f.crust = 0;
    f.hurt(1e6, 1, { p: f.core(), dir: [0, 0, 1], by: p });
    step(5);
    check(f.dead && !R0.here() && R0.laid === laid + 1 && Growth.nacre >= funds + R0.pay(q.rank), 'not laid to rest');
    step(200);
    check(!R0.spot && !G.bossF, 'up again at once');
    check(await G.travel(region, { node: start, at: { p: [World.nodes[start].x, 0, World.nodes[start].z], yaw: 0 }, quiet: true }), 'back');
    await App.follow;
    step(6);
  }
}
check(R0.laid === 9 && Growth.own.includes('manacle') && Growth.own.includes('gravechain'), 'no gifts');
rest();
const q = { ...R0.here() };
await Save.now('test');
await G.restart();
check(Save.resume(0), 'slot');
await G.resume();
await App.follow;
step(20);
check(R0.laid === 9 && R0.here() && JSON.stringify(R0.here()) === JSON.stringify(q), 'forgotten');
await G.restart();
UI.start(true, 1, 7);
step(20);
check(!R0.laid && !Object.keys(R0.now).length, 'leaked into another descent');
if (App.err) throw Error(App.err);
return { restless: 'ok', kinds: [...kinds] };

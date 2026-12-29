// node tools/dry.mjs tests/outset.js --seed 112        TO=kelp only one of them
// Straight into open country (src/game/outset.js): from the screen that asks, to a hero who can go on. In every region: he stands beside a lit beacon, whole and
// grown; the game kept there is the game that comes back; death brings him back there; its keeper falls, and the way leads to the Sounding Stair, where he has
// never been, and through it to the next. At the end he rings the big bell. A descent that was kept before is not touched
const check = (ok, why) => { if (!ok) throw Error(`${to}: ${why} (${G.region}, ${G.home}, ${G.mode})`); };
let to = 'title';
const arrive = async () => {
  await App.follow; step(16);
  check(!G.moving && G.mode === 'play' && !G.cut, 'not playable');
  check(G.lit[G.home]?.region === G.region && !G.lit[G.home].unseen, 'no light to come back to');
  const [x, y, z] = G.player.pos;
  check(Number.isFinite(x + y + z) && World.walk(x, z) < 0 && abs(y - World.height(x, z, y)) < 0.3, 'bad landing');
};
const visit = async n => {
  const at = { p: [n.x - sin(n.yaw) * 5, n.y, n.z - cos(n.yaw) * 5], yaw: n.yaw };
  await World.settle(at.p, false); G.put(at); step(2);
  await Promise.all(G.queue.filter(s => s.o.keeper).map(s => s.ready)); step(14);
  check(World.node === n, 'failed to enter ' + n.tpl);
};
const lair = async () => {
  const r = World.realm;
  for (let i = 0; r.front() && i < 100; i++) check(r.decide(...r.front()), 'stuck');
  const n = r.nodes.find(n => n.kind === 'lair'); check(n, 'no lair'); await visit(n); return n;
};
const cross = async (n, on) => {
  const t = n.triggers.find(t => t.fn === 'to_' + on), gate = t && G.offers.find(o => o.p === t.p); check(gate, 'no passage to ' + on);
  check(gate.text(), 'passage shut to ' + on);
  for (let i = 0; i < 40 && G.cut; i++) step(30);
  G.put({ p: gate.p, yaw: n.yaw }); step(8); check(G.useO === gate, `passage not in reach ${on}: ${G.useA}, ${G.combat ? 'fighting ' + G.foes.filter(f => !f.dead && f.roused).map(f => f.kindName + ' ' + f.state + ' ' + dist2(f.pos, G.player.pos).toFixed(0)) : ''} ${G.player.state}, ${G.player.pos.map(v => v.toFixed(1))} for ${gate.p.map(v => v.toFixed(1))}`);
  const said = gate.text(); await gate.run(); if (on !== 'home') await arrive(); return said;
};
const choose = async (slot, name, seed = '') => {
  UI.descents(); Layer.top.el.querySelectorAll('button.slot')[slot].click();
  const el = Layer.top.el, ways = [...el.querySelectorAll('.way')]; el.querySelector('.seedbox input').value = seed;
  check(ways.length === 1 + Outset.to().length, 'ways offered: ' + ways.length);
  const b = ways.find(b => b.dataset.to === name); check(b, 'not offered'); b.click();
  for (let i = 0; i < 400 && !(G.mode === 'play' && !G.moving); i++) await wait(5);
};
const who = () => G.bossF || G.foes.find(f => f.spot?.o.keeper && !f.dead);
const keepers = async () => {
  if (G.bossF instanceof SaintEbb) { for (let i = 0; i < 3; i++) { G.bossF.onHook(); step(75); } for (let i = 0; i < 900 && !(G.bossF.phase2 && G.bossF.state === 'walk'); i++) step(1); }
  for (let i = 0, f; i < 40 && (f = who()); i++) { f.hurt(9999, 80, { heavy: 1, p: f.core(), dir: [0, 0, 1] }); G.player.hp = G.player.maxHp; step(90); }
  for (let i = 0; i < 3000 && Scenes.now; i++) { step(1); if (Scenes.now && Scenes.now.held) G.skipCine(); } await wait(5); // how it ends: tests/scenes.js
  step(280);
};
await boot(); Work.ms = 100; G.pause = async () => {};
// somebody else's descent, kept before
UI.start(true, 0, 5); step(520); await Save.now('test'); const other = JSON.stringify(Save.slots[0].parts); await G.restart(); step(5);
for (to of ENV.TO ? ENV.TO.split(',') : Outset.to()) {
  await choose(1, to, '4711');
  await arrive();
  const p = G.player, L = Growth.lv, name = World.node.tpl;
  check(G.region === to && World.realms.shoal.seed === 4711, 'wrong place or seed');
  check(p.hp === p.maxHp && p.maxHp > 120 && p.flask === p.maxFlask && p.flask >= 3 && Growth.nacre === Outset.nacre && L.breath === 3, 'not grown');
  const b = G.beacons.find(b => b.id === G.home); check(b && b.on && dist2(b.p, p.pos) < 6, 'no beacon beside him');
  check(Story.task().length > 40 && Story.sofar().length > 2, 'nothing to do');
  const heard = []; const off = Bus.on('line', l => heard.push(l.id));
  p.hp = p.maxHp; for (let i = 0; i < 60 * 50; i++) { p.hp = p.maxHp; step(1); } off && off();
  if (to !== 'shoal') check(heard[0] === 'isa.land.1' && ['isa.land.2', 'isa.land.3', `isa.enter.${to}.1`].every(k => heard.includes(k)) && !heard.includes('isa.begin.1'), 'she said ' + heard.join());
  if (ENV.SHOW) console.log(to, heard.join(' '));
  // it is kept, and he comes back to it, also when he has drowned
  const home = G.home; await Save.now('test'); await G.restart(); step(5);
  check(JSON.stringify(Save.slots[0].parts) === other, 'the other descent was touched');
  check(Save.resume(1), 'not kept'); await G.resume(); await arrive();
  check(G.home === home && G.region === to && Growth.nacre === Outset.nacre && World.nodes[G.lit[home].node].tpl === name, 'came back elsewhere');
  await G.respawn(); await arrive(); check(G.home === home, 'woke elsewhere');
  if (to === 'shoal') { await G.restart(); step(5); await Save.forget(1); continue; }
  if (to === 'kelp') {
    // or by way of the first shore, and from there to the Stair he only knows of
    check(await G.toBeacon('shoal.first'), 'the first shore is out of reach'); await arrive(); check(G.player.pos[2] < 5, 'not on the first shore');
    check(await G.toBeacon('shoal.far'), 'the Stair is out of reach'); await arrive(); check(World.node.tpl === 'shoal.stair' && !G.lit['shoal.far'], 'not on the Stair');
    await G.toBeacon(home); await arrive();
  }
  // and it goes on from here: the keeper, the Stair, the other weight, the bell
  await visit((await lair())); check(who(), 'no keeper'); await keepers(); check(G.did[to] && World.node.flags.fallen, 'the keeper stands');
  check(G.stairLight(), 'no way back');
  await cross(World.node, 'stair'); check(World.node.tpl === 'shoal.stair' && !Object.values(G.lit).some(b => b.unseen), 'not on the Stair: ' + World.node.tpl);
  const stair = World.node; check(await cross(stair, 'home') === 'Go back to the first shore', 'home'); check(G.home === 'shoal.first', 'no first shore');
  step(60); check(!G.slain.ondrel && !Shoal.beyond, 'the first shore is not as it was');
  for (const next of ['parish', 'kelp'].filter(k => !G.did[k])) {
    await G.toBeacon(G.stairLight()); await arrive(); await cross(World.node, next);
    await visit((await lair())); await keepers(); check(G.did[next], next + ' stands'); await cross(World.node, 'stair');
  }
  check(G.bothWeights() && (await cross(World.node, 'home')) === 'Ring the big bell' && G.did.returned, 'the bell');
  for (let i = 0; i < 90 && G.mode === 'play'; i++) step(60);
  check(G.mode === 'end', 'no end'); Layer.top.el.querySelector('#again').click(); step(30);
  await G.restart(); step(5); await Save.forget(1);
}
return 'outset ok';

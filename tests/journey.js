// node tools/dry.mjs tests/journey.js --seed 112
// Exercise real room construction, scripted travel, combat and persistence.
// Walk the graph through its actual decision function, skipping long corridors.
const check = (ok, label) => {
  if (!ok) throw new Error(label + ' in ' + G.region + ' at ' + G.home);
};
const arrive = async () => {
  await App.follow;
  step(16);
  check(!G.moving && G.mode === 'play' && !G.cut, 'not playable');
  check(G.lit[G.home]?.region === G.region, 'return light');
  const [x, y, z] = G.player.pos;
  check(Number.isFinite(x + y + z) && World.walk(x, z) < 0, 'bad landing');
};
const route = async (kind) => {
  const r = World.realm;
  for (let i = 0; r.front() && i < 100; i++) check(r.decide(...r.front()), 'stuck');
  const n = r.nodes.find(n => n.tpl === kind || n.kind === kind);
  check(n, 'missing ' + kind);
  await visit(n);
  return n;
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
const portal = (n, to) => {
  const t = n.triggers.find(t => t.fn === 'to_' + to);
  check(t, 'no passage to ' + to);
  const gate = G.offers.find(o => o.p === t.p);
  check(gate, 'no offer ' + to);
  return gate;
};
const cross = async (n, to) => {
  const gate = portal(n, to);
  check(gate.text(), 'passage shut ' + to);
  G.put({ p: gate.p, yaw: n.yaw });
  step(8);
  check(G.useO === gate, 'passage not in reach ' + to);
  await gate.run();
  if (to !== 'home' || !G.bothWeights()) await arrive();
};
const kill = f => {
  check(f && !f.dead, 'no keeper');
  f.hurt(5000, 80, { heavy: 1, p: f.core(), dir: [0, 0, 1] });
  check(f.dead, 'keeper death');
};
// the scene of a keeper's end is skipped as soon as it can be (tests/scenes.js plays them)
const over = async () => {
  for (let i = 0; i < 3000 && Scenes.now; i++) {
    step(1);
    if (Scenes.now && Scenes.now.held) G.skipCine();
  }
  await wait(5);
};
const reload = async () => {
  const home = G.home, region = G.region;
  await Save.now('test');
  await G.restart();
  check(Save.resume(0), 'save unavailable');
  await G.resume();
  await arrive();
  check(G.home === home && G.region === region, 'lost return light');
};
await boot();
const met = () => { for (let i = 0; i < 80 && (!G.bossF || G.cut); i++) step(15); }; // the first sight of a keeper is a scene (src/game/meeting.js)
Work.ms = 100;
UI.start(true, 0);
step(510);
G.pause = async () => {};
G.kindle(G.beacons.find(b => b.id === 'shoal.first'));
check(await G.followCurrent(), 'current');
await arrive();
const first = G.home;
check(!G.slain.ondrel && first !== 'shoal.first', 'unearned kill');
check(Shoal.jaw.closed, 'unearned crossing');
await G.toBeacon('shoal.first');
await arrive();
check(G.player.pos[2] < 5 && !Shoal.beyond, 'could not go back');
await G.toBeacon(first);
await arrive();
let stair = await route('shoal.stair');
await cross(stair, 'home');
check(G.home === 'shoal.first' && !G.did.returned, 'unfinished return');
await G.toBeacon(G.stairLight());
await arrive();
stair = World.node;
await cross(stair, 'parish');
const nave = await route('lair');
met();
const saint = G.bossF;
check(saint instanceof SaintEbb && !portal(nave, 'stair').text(), 'missing saint or unsealed passage');
check(G.curtains.some(c => c.closed), 'nave is open');
step(300);
R.render(G.player.pos);
check(saint.turn > 0 && !saint.gone, 'saint never attacked');
for (let i = 0; i < 3; i++) {
  saint.onHook();
  step(75);
}
for (let i = 0; i < 900 && !(saint.phase2 && saint.state === 'walk'); i++) step(1); // hauled up, torn loose, and on his own feet
check(saint.phase2 && saint.lines.every(a => a.hide), 'cut three chains');
check(saint.acts.every(a => a.mesh && (a.skin || (a.m && a.m.every(Number.isFinite)))), 'invalid chain pose');
kill(saint);
await over();
step(280);
check(G.did.parish && !G.bossF && nave.flags.fallen, 'no first weight');
await reload();
check(World.node.tpl === nave.tpl && World.node.flags.fallen && !G.bossF, 'saint returned');
await cross(World.node, 'stair');
stair = World.node;
await cross(stair, 'kelp');
const tower = await route('lair');
met();
let pair = G.foes.filter(f => f instanceof Twolight);
const bearer = G.bossF;
check(pair.length === 2 && pair.includes(bearer), 'missing sisters');
step(455);
R.render(G.player.pos);
check(G.bossF !== bearer && G.bossF instanceof Twolight, 'lamp never passed');
kill(G.bossF);
check(!G.did.kelp && !tower.flags.fallen && G.bossF, 'premature defeat');
await G.respawn();
await arrive();
await visit(tower);
pair = G.foes.filter(f => f instanceof Twolight && !f.dead);
check(pair.length === 2, 'retry lost a sister');
kill(pair[1]);
await reload();
check(!G.bossF && !G.did.kelp && World.node.tpl === 'kelp.lead', 'partial fight saved');
await visit(World.nodes[tower.id]);
pair = G.foes.filter(f => f instanceof Twolight && !f.dead);
check(pair.length === 2, 'quit and reload lost a sister');
kill(pair[0]);
kill(pair[1]);
await over();
step(280);
check(G.bothWeights() && !G.bossF && World.node.flags.fallen, 'no second weight');
await cross(World.node, 'stair');
await reload();
check(G.bothWeights() && World.node.tpl === 'shoal.stair', 'lost progress');
// The ending. She hears the bell and asks for three pulls. Two come back, and they are not hers
const heard = [], told = [], say = UI.say;
Bus.on('line', l => heard.push(l.id));
UI.say = function (t, secs) {
  told.push(t);
  return say.call(this, t, secs);
};
const ending = async () => {
  heard.length = told.length = 0;
  check(BigBell.at && G.bothWeights(), 'no bell in the arch');
  await cross(World.node, 'home');
  check(abs(BigBell.at.v) > 0.5, 'the bell hangs still');
  for (let i = 0; i < 60 && (i < 2 || G.cut) && G.mode === 'play'; i++) step(60);
};
await ending();
check(G.did.returned && G.mode === 'end', 'missing ending');
check(heard.join(' ') === 'isa.home.1 isa.home.2 isa.home.3', 'the ending was told as ' + heard);
check(told.join('|') === 'You pull the rope three times.|Two pulls come back.', 'the pulls were told as ' + told.join('|'));
check(/somebody else/.test(Story.task()), 'nothing to do after the ending');
// He may go on exploring. She has thought about it, and ringing again gets the same answer, without another end
Layer.top.el.querySelector('#again').click();
step(30);
check(G.mode === 'play' && Story.subject('tug', {})[0].id === 'isa.talk.rang.1', 'she has forgotten the two pulls');
await ending();
check(G.mode === 'play' && !G.cut && heard.join(' ') === 'isa.home.4' && told.length === 2, 'ringing again: ' + heard);
return { journey: 'ok', regions: Object.keys(World.realms), slain: Object.keys(G.slain), lights: Object.keys(G.lit) };

// node tools/dry.mjs tests/dares.js --seed 112
// Dares in fight rooms: which rooms have one never changes, the lamp stands on open floor away from the foes, each dare can be won and lost,
// is paid once, comes back with the foes, and is put away with the room, a rest, a death or a new descent.
const check = (ok, why) => {
  if (!ok) throw Error((G.region || 'boot') + ': ' + why);
};
window.STRICT = true;
await boot();
Work.ms = 100;
UI.start(true, 0, 112);
step(510);
G.pause = async () => {};
const p = G.player;
// open up the coast a good way and gather the fights
const fights = async region => {
  check(await G.travel(region, { land: true, seed: 112 }), 'travel');
  await App.follow;
  step(16);
  if (World.realm.v === 2) World.realm.lay.cells.forEach((c, i) => c.deep || World.realm.light(i)); // open country: all of it
  else for (let k = 0; k < 40; k++) {
    let more = false;
    for (const n of World.nodes.slice())
      if (n && n.doors) n.doors.forEach((d, i) => {
        if ((d.to === undefined || d.to < 0) && World.nodes.length < 60 && World.realm.decide(n, d, i, 0)) more = true;
      });
    if (!more) break;
  }
  return World.nodes.filter(n => n && n.kind === 'fight');
};
const go = async n => {
  check(await G.travel(G.region, { node: n.id, at: { p: [n.x, n.y || 0, n.z], yaw: n.yaw }, quiet: true }), 'no way to ' + n.id);
  await App.follow;
  step(16);
  check(World.live.has(n.id), 'not there');
  p.inv = 1e9;
};
const calm = () => {
  for (const f of G.foes) f.mind && (f.mind.think = () => null);
};
const seen = {};
let lamps = 0, rooms = 0, room = null, close = 99;
for (const region of ['parish', 'kelp', 'vents']) {
  for (const n of (await fights(region)).slice(0, 9)) {
    await go(n);
    rooms++;
    const t = Dare.of(n);
    check(t === Dare.of(n), 'a changed mind');
    const e = Dare.lamps.find(e => e.n === n);
    check(!!e === !!t, 'lamp and dare differ');
    if (!e) continue;
    lamps++;
    seen[t.id] = (seen[t.id] || 0) + 1;
    check(World.walk(e.p[0], e.p[2]) < -0.6, 'lamp off the floor at ' + n.id);
    for (const s of Dare.mine(n)) close = min(close, hypot(s.o.x - e.p[0], s.o.z - e.p[2]));
    if (region === 'parish') room = room || n;
  }
}
check(rooms > 8 && lamps > 3 && lamps < rooms, `${lamps} lamps in ${rooms} fights`);
check(close > 3.15, 'a lamp among them: ' + close); // Dare.spot keeps 2.5 m from each of them, and 0.7 m for itself

// one room, every dare in turn
check(await G.travel('parish', { land: true, seed: 112 }), 'back');
const pick = Dare.of,
  n = room;
let id = 'unhurt';
Dare.of = q => (q.id === n.id ? Dare.defs[id] : null);
await go(World.nodes[n.id]);
const N = World.nodes[n.id],
  lamp = () => Dare.lamps.find(e => e.n === N);
const ready = async want => {
  id = want;
  N.flags.dare = 0;
  G.restage(true);
  Life.again();
  step(3);
  for (let i = 0; i < 40 && Dare.mine(N).some(s => !s.foe); i++) {
    await null;
    step(2);
  }
  calm();
  Dare.mine(N).forEach(s => s.foe && (s.foe.roused = false));
  p.reset([lamp().p[0] + 0.6, lamp().p[1], lamp().p[2]], N.yaw);
  p.hp = p.maxHp;
  p.flask = p.maxFlask;
  step(4);
  check(/^Dare: /.test(G.useA || ''), want + ': nothing offered, ' + G.useA);
  G.use();
  step(2);
  check(Dare.on && Dare.on.id === want, want + ' not taken');
  check(UI.el.dare.textContent.startsWith(Dare.defs[want].name), 'nothing said');
  return Dare.on.all.map(s => s.foe);
};
const kill = f => (f.dormant && f.wake(), f.hurt(1e6, 1, { p: f.core(), dir: [0, 0, 1], by: p }), check(f.dead, 'it lives'));
const hit = (heavy, move) => Bus.emit('hit', { foe: Dare.on && Dare.on.all[0].foe, heavy, move, dmg: 1 });
const all = L => (L.forEach(kill), step(3));
const outcome = [];
Bus.on('dare', e => outcome.push(e.phase));
const last = () => outcome[outcome.length - 1];
const lost = why => (check(!Dare.on && last() === 'lost' && !N.flags.dare, why), check(!Dare.open(N) || Dare.mine(N).every(Dare.up), 'still open'));
const won = (why, funds) => check(!Dare.on && last() === 'won' && N.flags.dare === 1 && Growth.nacre >= funds, why);
const twist = {
  unhurt: { bad: () => ((p.inv = 0), p.takeHit({ dmg: 1, kind: 'light', from: [0, 0, 0] })), good: () => 0 },
  swift: { bad: () => (kill(Dare.on.all[0].foe), step(60 * (Dare.on.limit + 1))), good: () => 0 },
  dry: { bad: () => (p.flask--, step(2)), good: () => (p.flask = p.maxFlask) },
  turned: { bad: all, good: () => (Bus.emit('slip', {}), Bus.emit('parry', {})) },
  chain: { bad: all, good: L => ((p.cast.phase = 'come'), kill(L[0]), (p.cast.phase = '')) },
  above: { bad: all, good: L => ((Load.striking = true), kill(L[0]), (Load.striking = false)) },
  heavy: { bad: () => hit(false, 'L1'), good: () => (hit(true, 'H1'), hit(false, 'castS'), hit(false, 'SH')) },
  together: { bad: L => (kill(L[0]), step(60 * (Dare.on.limit + 1))), good: L => (kill(L[0]), step(60)) },
};
check(Dare.ids().every(k => twist[k]), 'a dare without a test');
const many = N.foes.length > 1;
if (!Load.in(N)) Dare.defs.above.able = () => true; // tests/loads.js brings a real one down
for (const k of Dare.ids()) {
  if (k === 'together' && !many) continue;
  let L = await ready(k);
  twist[k].bad(L);
  step(2);
  lost(k + ' could not be lost: ' + last());
  L = await ready(k);
  p.inv = 1e9;
  const funds = Growth.nacre;
  twist[k].good(L);
  check(Dare.on, k + ' lost by its own rule');
  all(L.filter(f => !f.dead));
  won(k + ' could not be won: ' + last(), funds + Dare.pay(N, Dare.defs[k]));
  // done for good
  G.restage(true);
  Life.again();
  step(3);
  check(!lamp(), k + ' twice');
}
check(Growth.own.includes('swivel') && Dare.won >= 6, 'no gift');

// walked away from, rested on, drowned in
await ready('dry');
p.pos[0] += 200;
Dare.tick(0.01);
p.pos[0] -= 200;
check(!Dare.on && last() === 'gone', 'followed him away');
await ready('dry');
Bus.emit('rest', {});
check(!Dare.on && last() === 'gone', 'outlived a rest');
await ready('dry');
p.inv = 0;
p.takeHit({ dmg: 9999, kind: 'heavy', foe: { pos: [p.pos[0], 0, p.pos[2] + 1], r: 0.4 } });
check(p.dead && !Dare.on && last() === 'lost', 'outlived him');
await G.respawn();
step(20);

// kept in the save, and out of another descent
const count = Dare.won;
N.flags.dare = 1;
await Save.now('test');
await G.restart();
check(Save.resume(0), 'slot');
await G.resume();
await App.follow;
step(20);
check(Dare.won === count && World.nodes[n.id].flags.dare === 1, 'forgotten');
await G.restart();
UI.start(true, 1, 7);
step(20);
check(Dare.won === 0 && !Dare.on, 'leaked into another descent');
if (App.err) throw Error(App.err);
return { dares: 'ok', rooms, lamps, close: round(close * 10) / 10, seen };

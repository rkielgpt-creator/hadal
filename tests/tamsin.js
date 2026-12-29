// node tools/dry.mjs tests/tamsin.js --seed 112
// The rules of Tamsin's fight, in her own room. Every move of hers runs to its end; her furnace turns a blade shut and takes it open; she fetches metal,
// fills a mould and gets a man out of it, who cools and breaks; the bell comes down on whoever is under it; she is not done until she has reached into
// herself; and when she is gone there is nothing left of hers in the way, in the air or in the ear.
const check = (ok, words) => {
  if (!ok) throw new Error(words);
};
await boot();
Work.ms = 100;
UI.start(true, 0, 112);
step(510);
G.pause = async () => {};
check(await G.travel('vents', { seed: 5, room: 'vents.lair', quiet: true }), 'no way to the Foundry');
await App.follow;
for (let i = 0; World.realm.front() && i < 100; i++) World.realm.decide(...World.realm.front());
const lair = World.nodes.find(n => n.tpl === 'vents.lair'),
  S = sin(lair.yaw),
  C = cos(lair.yaw),
  // the room's own metres
  W = (x, z) => {
    const q = [lair.x + x * C + z * S, 0, lair.z - x * S + z * C];
    return [q[0], World.height(q[0], q[2]), q[2]];
  };
await World.settle(W(0, -8), false);
G.put({ p: W(0, -8), yaw: lair.yaw });
step(2);
await Promise.all(G.queue.map(s => s.ready));
step(20);
const f = G.foes.find(f => f.spot && f.spot.o.keeper),
  p = G.player,
  E = await ear(),
  mine = () => World.solids.filter(s => s.hit).length;
check(f && f.kindName === 'tamsin', 'she is not in');
check(f.moulds.length === 4 && f.moulds.every(m => m.stands) && mine() === 4, 'four moulds should stand in the way: ' + mine());
let hits = [],
  bad = 0;
p.takeHit = o => (hits.push(o), 'hit');
const sound = () => {
    for (let i = 0; i < f.sk.n; i++) if (!f.sk.P[i].every(Number.isFinite) || !f.sk.R[i].every(Number.isFinite)) bad++;
    if (!f.ball.every(Number.isFinite) || !f.peal.pts.every(q => q.every(Number.isFinite))) bad++;
  },
  until = (ok, words, n = 1200) => {
    while (!ok() && n-- > 0) {
      step(1);
      sound();
    }
    check(n > 0, 'waited too long for ' + words);
  },
  set = (x, z, d) => {
    f.ready();
    f.open = f.stance = f.fly = 0;
    f.pos = W(x, z);
    p.reset(W(x, z - d), lair.yaw);
    f.yaw = yawOf(f.pos, p.pos);
    f.v[0] = f.v[1] = f.push[0] = f.push[1] = 0;
    f.stand();
    step(10);
    hits = [];
  },
  go = k => {
    f.perform(k, { sure: true, hold: 0, wind: 1, rec: 1 });
    f.feint = false;
  },
  only = k => (f.men.forEach(g => !g.gone && G.removeFoe(g)), (f.men = []), k);

// she is at work until she sees him
check(!f.roused, 'she should not have seen him yet');
f.rouse(true);
f.mind.think = () => null;
f.mind.sense = () => 0;
f.nextMan = 1e9;
until(() => f.state === 'fight', 'her to turn round');

// every move she has, to its end
const reached = {};
for (const k of Object.keys(TAM_MOVES)) {
  if (['work', 'notice', 'open', 'spit', 'die', 'tap'].includes(k)) continue;
  f.phase = /first|second|third|low2|claw|fling|stream|fissure/.test(k) ? 2 : 1;
  f.held = f.phase === 1;
  f.full = 1;
  f.hp = f.maxHp;
  set(0, 6, /lob|fling|leap|cast|toll|fissure/.test(k) ? 5 : 1.9);
  go(k);
  until(() => f.move !== k || f.state !== 'attack', k + ' to end');
  check(f.pos.every(Number.isFinite) && f.out() < 14.5, k + ' took her out of her room');
  reached[k] = hits.length;
  step(30);
  only();
}
check(!bad, bad + ' places that are no place');
for (const k of ['one', 'two', 'back', 'low', 'stamp', 'pour', 'blast', 'toll', 'first', 'second', 'third', 'claw', 'stream']) check(reached[k], k + ' reached nobody who stood in front of her');
f.phase = 1;
f.held = true;

// her belly is iron, until it is open
const poke = () => {
  const was = f.hp,
    r = f.hurt(10, 1, { p: vadd(f.hearth, vmul(f.maw(), 0.06)), dir: vmul(f.maw(), -1) });
  return [was - f.hp, r];
};
set(0, 6, 3);
const [shut, a] = poke();
go('blast');
until(() => f.ct > 2.6, 'the door');
const [open, b] = poke();
check(shut < 9 && a === 'metal' && open > 14 && b === 'flesh', `the door should make all the difference: ${shut} ${a}, ${open} ${b}`);
until(() => f.state !== 'attack', 'the door to close');

// the ladle is low: to a runner, and under with it
set(0, 6, 9);
f.full = 0.1;
check(f.thirsty, 'she should want more metal');
f.mind.think = () => {
  f.fetch({ f, d: 9 });
  return null;
};
until(() => f.full === 1, 'a full ladle', 2400);
until(() => f.state !== 'attack', 'her to straighten up');

// to a mould, and somebody out of it
f.hp = f.maxHp * 0.8;
f.nextMan = 0;
check(f.short, 'she should want another pair of hands');
f.mind.think = () => {
  if (!f.men.length) f.tend({ f, d: 9 });
  return null;
};
until(() => f.men.length, 'a man', 3000);
f.nextMan = 1e9;
f.mind.think = () => null;
until(() => f.state !== 'attack', 'her to finish');
const m = f.men[0];
until(() => m.state === 'fight', 'him to get up');
check(m.heat > 0.6 && m.kindName === 'casting', 'he should be hot');
m.last = 0.5;
until(() => m.cold, 'him to set');
step(5);
check(!m.dead && m.still && G.pickTarget() !== m, 'nobody need watch a statue');
const kills = G.foes.length;
go('toll');
until(() => m.dead, 'the bell to break him');
until(() => f.state !== 'attack', 'the bell');
only();

// under the bell when it comes down, and out from under it
const under = d => {
  f.hp = f.maxHp * 0.5;
  set(0, 5, 6);
  p.pos = W(d, 0);
  hits = [];
  go('leap');
  until(() => {
    p.pos = W(d, 0);
    return f.move !== 'leap';
  }, 'her to land');
  return hits.map(h => h.dmg);
};
check(under(0).includes(46), 'the bell should have come down on him');
check(!under(7).includes(46), 'the bell reached seven metres');

// what she is known for is seen, even by somebody who never leaves her side
f.hp = f.maxHp * 0.7;
f.mind.used = {};
f.mind.think = () => null;
set(0, 6, 1.9);
f.mind.cool = 0;
until(() => f.move === 'leap' && f.state === 'attack', 'the bell to be seen at all', 300);
until(() => f.state !== 'attack', 'her to land');

// it is not over until she has reached into herself, whatever he puts through her
f.hp = f.maxHp * 0.6;
f.held = true;
f.full = 0;
set(0, 6, 3);
f.breakOpen(3.9);
f.onRiposte({ pos: p.pos, clip: { rip: 1.12 } });
step(50);
f.onBurn(p, 5000);
until(() => f.state !== 'spit', 'the blade to come out');
check(!f.dead && f.hp > f.maxHp * 0.3 && !(f.open > 0) && f.phase === 1, `she should have outlived it: ${f.hp}, open ${f.open}`);
f.hp = f.maxHp;
set(0, 6, 3);
for (let i = 0; i < 30; i++) f.hurt(200, 0, { p: f.headP(), dir: [0, 0, 1], heavy: true });
check(!f.dead && f.hp > f.maxHp * 0.3 && f.phase === 1, 'she went without her second half');
until(() => f.move === 'tap', 'the empty ladle');
until(() => f.phase === 2, 'her hand in the fire');
check(!f.held && !f.glove.hide, 'she should have let go of the ladle');
until(() => f.state !== 'attack', 'her to take hold');
await E.go(0.2);
check([...Snd.held].some(h => (h.in || h).name === 'tamsinFire'), 'there should be a fire in her');

// and the end. She stays where she fell, and her room is his
const g = await new Promise(yes => {
  f.moulds.find(m => m.ready).take(1);
  const wait = () => (f.men.length ? yes(f.men[0]) : (step(1), setTimeout(wait, 0)));
  wait();
});
f.hurt(9999, 0, { p: f.core(), dir: [0, 0, 1], heavy: true });
check(f.dead, 'she would not lie down');
for (let i = 0; i < 3000 && Scenes.now; i++) { step(1); if (Scenes.now && Scenes.now.held) G.skipCine(); } await wait(5); // (the scene of it: tests/scenes.js)
const t = E.t;
until(() => g.dead || g.cold, 'the last of her men to stop', 600);
await E.go(12);
const after = E.log.filter(r => r.t > t + 9 && /^(tamsin|casting|sizzle|hitMetal|land)/.test(r.name) && !(/^land/.test(r.name) && r.v < 0.5)); // (a last crumb of slag may still settle)
check(!after.length, 'somebody is still at work: ' + after.map(r => r.name));
check(f.passed && f.passed.set && !f.gone, 'she did not set');
check(!f.blobs.length && !f.later.length && !Scald.at(f.pos[0], f.pos[2]), 'something of hers is still burning');
check(![...Snd.held].some(h => /tamsin|casting/.test((h.in || h).name)), 'the fire went on without her');
check(!Object.keys(E.lost).length, 'no such sound: ' + Object.keys(E.lost));
G.removeFoe(f);
step(3);
check(mine() === 0, 'her moulds are in the way after her');
return { tamsin: 'ok', reached, shut: +shut.toFixed(1), open: +open.toFixed(1) };

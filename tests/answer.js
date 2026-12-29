// node tools/dry.mjs tests/answer.js --seed 112
// The answers to a blow: last-instant rolls, life won back, and the light a drowned hero leaves behind.
const check = (ok, why) => {
  if (!ok) throw Error(why);
};
const near = (a, b, e = 0.01) => abs(a - b) < e;
window.STRICT = true;
await boot();
UI.start(true, 0, 112);
step(510);
G.pause = async () => {};
const p = G.player, clean = () => {
  p.reset(p.pos, p.yaw);
  G.slowT = G.stop = 0;
};
// a foe made of nothing but a place to hit
const foe = { pos: [p.pos[0], 0, p.pos[2] + 1], r: 0.4 };
const blow = { dmg: 20, kind: 'light', foe };

// ── rolling. The first instant of the safe part opens a counter; later is only a dodge
const roll = t => {
  clean();
  p.start('roll');
  p.ct = HC.roll.iframe[0] + t;
  check(p.takeHit(blow) === 'dodge', 'hit through a roll');
  return Answer.slack > 0;
};
check(roll(0.05), 'no slack water');
check(G.slowT > 0, 'time did not slow');
check(!roll(Answer.EDGE + 0.05), 'any roll will do');
Growth.give('glass');
Growth.tie('glass', 0);
check(roll(Answer.EDGE + 0.05), 'the glass does nothing');
Growth.tie(null, 0);
Growth.give('match');
Growth.tie('match', 0);
roll(0.05);
check(p.heat === 6, 'the match does not light');
Growth.tie(null, 0);
roll(0.05);
p.start('L1');
check(near(Answer.blow(p), 1.4) && !Answer.slack && near(Answer.blow(p), 1.4), 'one swing should carry the counter to all it meets');
p.start('L2');
check(Answer.blow(p) === 1, 'the counter was not spent');

// ── life owed
clean();
p.takeHit(blow);
const low = p.hp, owed = Answer.owed;
check(low < p.maxHp && near(owed, (p.maxHp - low) * Answer.SHARE), 'nothing owed');
step(60);
check(near(p.ghost, p.hp + owed, 0.5), 'the gauge hides what is owed');
check(!Answer.struck(p, 10, 'metal') && p.hp === low, 'won life from armour');
check(Answer.struck(p, 10, 'flesh') > 0 && p.hp > low, 'striking back returned nothing');
Answer.struck(p, 1e3, 'flesh');
check(near(p.hp, low + owed) && Answer.owed < 1e-6, 'more or less than was owed');
clean();
p.takeHit(blow);
step(60 * 5);
check(!Answer.owed && near(p.ghost, p.hp), 'the debt never fades');
clean();
p.takeHit(blow);
p.healT = 5;
step(2);
check(!Answer.owed, 'drinking and winning back both');

// ── a real swing against a real creature
clean();
Shoal.beyond = true;
const at = [p.pos[0], p.pos[1], p.pos[2]];
const s = G.spawnFoe('chorister', { x: at[0], z: at[2] + 1.3, yaw: PI, seed: 5, guest: true });
const f = await s;
check(f, 'no chorister');
const hurtOf = counter => {
  clean();
  p.reset(at, 0);
  f.reset();
  f.pos = [at[0], at[1], at[2] + 1.2];
  f.rouse && f.rouse(true);
  if (counter) Answer.slack = 5;
  p.inv = 9;
  p.press('atk');
  const h = f.hp;
  for (let i = 0; i < 90 && f.hp === h; i++) step();
  return h - f.hp;
};
const plain = hurtOf(false), hard = hurtOf(true);
check(plain > 0 && near(hard / plain, 1.4, 0.03), 'counter ' + plain + ' → ' + hard);
G.removeFoe(s);

// ── the light left behind: kept through a save, taken once
G.kindle(G.beacons.find(b => b.id === 'shoal.first'));
const spot = [at[0], at[1], at[2]];
p.reset(spot, 0);
p.takeHit({ dmg: 9999, kind: 'heavy', foe });
check(p.dead && Answer.fallen && !Answer.owed && dist2(Answer.fallen.p, spot) < 0.1, 'no light left');
step(120);
await G.respawn();
step(10);
check(Answer.fallen, 'the return took it away');
await Save.now('test');
await G.restart();
check(!Answer.fallen || G.mode === 'title', 'strange title');
check(Save.resume(0), 'slot');
await G.resume();
step(5);
check(Answer.fallen, 'a save lost it');
p.reset(Answer.fallen.p, 0);
p.flask = 1;
step(2);
check(!Answer.fallen && p.flask === 2 && p.heat > 10, 'could not take it');
step(5);
check(p.flask === 2, 'taken twice');
await G.restart();
UI.start(true, 1, 7);
step(20);
check(!Answer.fallen && !G.did.slip, 'leaked into another descent');
return { answer: 'ok', plain: +plain.toFixed(1), counter: +hard.toFixed(1), owed: +owed.toFixed(1) };

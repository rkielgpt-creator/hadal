// node tools/dry.mjs tests/penitent.js --seed 112
// The rules of the Slag Penitent: its back turns a blade and its breast does not once it kneels; a wall cracks the ball open; a prayer let finish
// closes it up and sends out a ring that can be rolled through; one that is broken does nothing. Water puts its fire out: then no part of it turns a blade, it has
// nothing to spit, and its prayer only lights it again. It takes all the heat out of a half-made man. And molten ground burns only while it is bright.
const check = (ok, words) => {
  if (!ok) throw new Error(words);
};
await boot();
step(30);
UI.start(true, 0, 112);
step(525);
G.clearFoes();
World.height = () => 0;
World.collide = (x, z) => [x, z];
const p = G.player,
  f = await G.spawnFoe('penitent', { x: 0, z: 4, yaw: PI, seed: 5 });
f.rouse(true);
f.mind.think = () => null;
let hits = [];
p.takeHit = o => (hits.push(o), 'hit');
const set = (d = 4) => {
    f.ready();
    f.open = f.stance = 0;
    f.hp = f.maxHp;
    f.pos = [0, 0, d];
    f.yaw = PI;
    f.v[0] = f.v[1] = f.push[0] = f.push[1] = 0;
    f.stand();
    p.reset([0, 0, 0], 0);
    step(20);
    hits = [];
  },
  go = k => {
    f.perform(k, { sure: true, hold: 0, wind: 1, rec: 1 });
    f.feint = false;
  },
  until = (ok, n = 600) => {
    while (!ok() && n-- > 0) step(1);
    check(n > 0, 'waited too long: ' + ok);
  },
  // a blow of 10 from in front (it looks toward -z) or behind: what it cost, and what the blade met
  blow = (front, poise = 1) => {
    const was = f.hp,
      r = f.hurt(10, poise, { p: f.core(), dir: [0, 0, front ? 1 : -1] });
    return [was - f.hp, r];
  };

// standing: a good part is turned in front, nearly all of it behind
set();
const [front, a] = blow(true),
  [back, b] = blow(false);
check(front > 6 && front < 8 && a === 'flesh', 'in front it should give a little: ' + front + a);
check(back < 4 && b === 'metal', 'its back should turn a blade: ' + back + b);

// curled up it is all back, and it comes a long way past where the hero stood, the right way up, and kneels
set(5);
go('roll');
until(() => f.speedB > 3);
check(f.ball, 'not a ball');
const [ball, c] = blow(true);
check(ball < 1.5 && c === 'metal', 'the ball should turn everything: ' + ball + c);
until(() => f.move !== 'roll');
check(hits.length === 1 && hits[0].kind === 'heavy', 'the ball should strike once: ' + hits.length);
check(f.move === 'pray' && f.pos[2] < -1.5, 'it should pass and kneel: ' + f.move + f.pos[2]);

// a prayer: now is the time. Nobody stops it, so it closes, and the ring goes out
until(() => f.ct > 1.2);
const [breast, d] = blow(true);
check(breast > 11 && d === 'flesh', 'kneeling, its breast is bare: ' + breast + d);
f.hp = f.maxHp * 0.5;
hits = [];
p.pos = [0, 0, f.pos[2] - 3];
until(() => f.state !== 'attack');
check(f.hp > f.maxHp * 0.6, 'the prayer did not mend it');
check(hits.length === 1 && !hits[0].parry, 'the ring should reach three metres, once: ' + hits.length);

// the same prayer, broken
set();
go('pray');
until(() => f.ct > 1.5);
f.hp = f.maxHp * 0.5;
const half = f.hp;
f.hurt(1, 200, { p: f.core(), dir: [0, 0, 1], heavy: true });
check(f.open > 0, 'it should break');
step(240);
check(f.hp < half + 1 && !hits.length, 'a broken prayer should do nothing');

// a wall
set(6);
go('roll');
until(() => f.speedB > 5);
World.collide = (x, z, r) => [x, r === f.r ? max(z, 2) : z]; // only for the ball: the hero stands behind it
until(() => f.state === 'open', 200);
check(f.speedB === 0 && !hits.length, 'a wall should stop it');
World.collide = (x, z) => [x, z];
step(260);

// molten ground
set(9);
const s = Scald.pour(0, 0, 0.6, { foe: f, dmg: 7 });
check(s, 'nothing was poured');
step(80);
check(hits.length >= 1 && hits.length <= 3 && hits[0].dmg === 7, 'it should burn now and then: ' + hits.length);
p.pos = [2, 0, 0];
hits = [];
step(60);
check(!hits.length, 'it burns only those who stand in it');
step(120);
p.pos = [0, 0, 0];
step(60);
check(!hits.length && !Scald.at(0, 0), 'a skin should have formed on it');
World.height = () => -1;
check(!Scald.pour(0, 0, 0.6), 'water should put it out');
World.height = () => 0;

// water
const wet = () => Soak.water(f, 0.6, f.core());
set(3);
check(f.moves.spew.use.when(f.mind), 'it has fire to spit');
wet();
check(f.wetted > 0 && !f.moves.spew.use.when(f.mind), 'water should leave it nothing to spit');
const [wf, e] = blow(true),
  [wb, g] = blow(false);
check(wf > 11 && wb > 9 && e !== 'metal' && g !== 'metal', `wet, it should turn nothing: ${wf} ${e}, ${wb} ${g}`);
step(120);
check(f.act.em < 0.4, 'its fire still shows: ' + f.act.em.toFixed(2));
f.hp = f.maxHp * 0.5;
hits = [];
p.reset([0, 0, 0], 0);
go('pray');
until(() => f.state !== 'attack');
check(!(f.wetted > 0) && f.hp < f.maxHp * 0.51 && !hits.length, 'wet, its prayer should only light it again: ' + [f.wetted, f.hp / f.maxHp, hits.length]);
step(60);
check(f.act.em > 0.5, 'its fire did not come back: ' + f.act.em.toFixed(2));
check(blow(false)[0] < 4, 'and its back should turn a blade again');
// by itself it is dry after a while
set(9);
wet();
step(660 + 30);
check(!(f.wetted > 0), 'it never dries');
// the ball is no ball any more, thrown at or rolled into the sea
for (const sea of [false, true]) {
  set(6);
  if (sea) World.height = (x, z) => (z < 3 ? -0.3 : 0);
  go('roll');
  until(() => f.speedB > 5);
  if (!sea) wet();
  until(() => f.state === 'open', 200);
  check(f.wetted > 0 && f.speedB === 0 && !hits.length, 'water should stop the ball');
  World.height = () => 0;
  step(260);
}
// a half-made man sets where he is
const man = await G.spawnFoe('casting', { x: 3, z: 6, yaw: PI, seed: 5 });
for (let i = 0; i < 600 && man.state === 'emerge'; i++) step(1);
check(!man.cold && man.heat > 0.3, 'he is cold already: ' + man.heat);
Soak.water(man, 0.6, man.core());
step(10);
check(man.cold && man.state === 'cold', 'water should set him: ' + man.state + ' ' + man.heat);
man.hurt(1, 1, { p: man.core(), dir: [0, 0, 1] });
check(man.dead, 'and one blow should be the end of him');
return { penitent: 'ok', front, back, ball, breast, wet: [wf, wb] };

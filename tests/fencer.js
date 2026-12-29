// node tools/dry.mjs tests/fencer.js --seed 112
// The rules of the Mantle Fencer: he fades but is never gone, and a blow or a flare shows him; light runs up him well before anything that hurts;
// his guard turns a light blow from in front and answers it, and nothing else; the flèche ends behind you; the feeler lets go of one who rolls;
// a hat does not bleed, and what is cut off him takes its light along; he can be broken; and dying, his colours run once and go out.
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
Wounds.level = 'full';
const p = G.player,
  f = await G.spawnFoe('fencer', { x: 0, z: 4, yaw: PI, seed: 5 }),
  fight = f.fight;
f.rouse(true);
f.mind.think = () => null;
let hits = [];
p.takeHit = o => (hits.push(o), 'hit');
const set = (d = 4) => {
    f.ready();
    f.open = f.stance = f.fed = 0;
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
  // a blow of 10 from in front (he looks toward -z) or behind: what it cost him, and what the blade met
  blow = (front, o = {}) => {
    const was = f.hp,
      r = f.hurt(10, 1, { p: f.core(), dir: [0, 0, front ? 1 : -1], by: p, ...o });
    return [was - f.hp, r];
  },
  behind = on => (f.yaw = on ? 0 : PI);

// one who has seen nobody yet stands and curls his moustache, and is still there afterwards
const g = await G.spawnFoe('fencer', { x: 0, z: 30, yaw: 0, seed: 6 });
for (let i = 0; i < 720; i++) step(1);
check(G.foes.includes(g) && g.state === 'calm', 'he left before anyone came');
G.foes.splice(G.foes.indexOf(g), 1);

// left to himself he fades until there is little of him, and never nothing
set(5);
f.fight = () => {};
until(() => f.veil > 0.85, 900);
step(120);
check(f.act.dis && f.act.dis[0] > 0.2 && f.act.dis[0] < 0.4 && !f.act.hide, 'he should be hard to see, and no more than that: ' + f.act.dis);
blow(true);
step(25);
check(f.veil < 0.05, 'a blow should show him: ' + f.veil);
until(() => f.veil > 0.85, 1200);
f.pop([f.pos[0], 1, f.pos[2]], 2);
step(20);
check(f.veil < 0.05 && f.shown > 4, 'a flare should show him: ' + f.veil);

// everything that hurts is announced
const warned = {};
for (const k in FEN_MOVES) {
  const m = FEN_MOVES[k];
  if (!m.dmg) continue;
  set(m.use ? (m.use.near + min(m.use.far, 4.5)) / 2 : 1.6); // from where he would begin it
  step(60);
  f.wave.to = 0;
  go(k);
  let lit = -1;
  for (let i = 0; i < 240 && !hits.length && f.move === k && f.state === 'attack'; i++) {
    if (lit < 0 && f.wave.to) lit = f.ct;
    step(1);
  }
  check(hits.length, k + ' missed one who stood still');
  check(lit >= 0, k + ' came out of the dark');
  warned[k] = +(m.hit[0][0] - lit).toFixed(2);
  check(warned[k] > (k === 'riposte' ? 0.28 : 0.36), k + ' is too soon after its light: ' + warned[k]);
}

// the guard
set(1.5);
go('ward');
until(() => f.ct > 0.5);
const [none, a] = blow(true);
check(none === 0 && a === 'metal', 'a light blow from in front should slide off: ' + none + a);
until(() => f.move === 'riposte', 30);
until(() => hits.length, 60);
const guard = (front, o) => {
  set(1.5);
  go('ward');
  until(() => f.ct > 0.5);
  behind(!front);
  const [d, r] = blow(front, o);
  behind(false);
  return d >= 10 && r === 'flesh';
};
check(guard(true, { heavy: true }), 'a heavy blow should go through his guard');
check(guard(false), 'he should have no guard behind him');

// he goes by
set(3);
go('fleche');
until(() => f.state !== 'attack');
check(f.pos[2] < -0.6, 'the flèche should end behind you: ' + f.pos[2]);
check(hits.length < 2, 'the flèche should strike once: ' + hits.length);

// ink, and what fire does to it
set(2);
go('ink');
step(40);
check(f.inks.length === 1 && f.pos[2] > 2.8, 'he should be gone from where the ink is: ' + f.inks.length + f.pos[2]);
f.pop([f.inks[0].p[0], 1, f.inks[0].p[2]], 1);
step(2);
check(!f.inks.length, 'a flare should burn the ink away');

// the feeler: a step and a half, not into his arms, and not one who rolls
const drawn = roll => {
  set(4);
  f.unveiled = true;
  step(30);
  go('whip');
  until(() => f.tug || f.state !== 'attack');
  check(f.tug, 'the feeler should have hold of you');
  if (roll) p.state = 'roll';
  step(40);
  const z = p.pos[2];
  p.state = 'move';
  return z;
};
const near = drawn(false),
  free = drawn(true);
check(near > 0.6 && near < 2 && f.pos[2] - near > 0.8, 'it should draw you in a little: ' + near);
check(free < 0.2, 'it should let go of one who rolls: ' + free);

// his balance: two heavy strikes
set(2);
for (let i = 0; i < 2; i++) f.hurt(1, 60, { p: f.core(), dir: [0, 0, 1], heavy: true });
check(f.open > 0, 'he should break');
until(() => !f.open, 900);

// his hat: off at the first touch, once, and dry
set(3);
const loose = Debris.pieces.length;
for (let i = 0; i < 2; i++) {
  blow(true, { p: f.rig.P[FEN_HAT].slice() });
  step(4);
}
const hat = Debris.pieces[Debris.pieces.length - 1];
check(f.lost.hat && Debris.pieces.length === loose + 1 && !hat.wetT, 'his hat should come off, once, without blood');

// the sword arm: its light goes with it, and he does not fence with an arm he has not got
for (const b of f.bands) b.wnd.draw(null);
const lights = () => f.bands.reduce((n, b) => n + (b.wnd.draw(null), b.wnd.k), 0),
  all = lights();
check(Wounds.sever(f, 'armR'), 'the arm should come off');
const fewer = lights();
check(fewer < all * 0.95 && fewer > all * 0.4, `the light on the arm should go with it: ${all} to ${fewer}`);
check(f.bits.length === 1, 'the arm should be remembered');
f.fight = fight;
delete f.mind.think;
for (let i = 0; i < 1500; i++) {
  f.hp = f.maxHp;
  step(1);
  check(!(f.state === 'attack' && f.clip.uses === 'armR'), 'he struck with an arm he has not got: ' + f.move);
}

// dying: the colours run over him once and go out
set(3);
f.mind.think = () => null;
f.lost = {};
f.hp = 1;
f.hurt(10, 1, { p: f.core(), dir: [0, 0, 1] });
check(f.dead && f.how === 'kneel', 'he should go down as a gentleman');
let most = 0,
  t = 0;
for (let i = 0; i < 60 * 7 && !f.gone; i++) {
  step(1);
  most = max(most, f.lit);
  if (f.lit > 0.05) t = f.deadT;
}
check(most > 0.9 && t > 2.5 && t < 4, `his colours should run once and go out: ${most} until ${t}`);
return { fencer: 'ok', warned, near: +near.toFixed(2), light: [all, fewer] };

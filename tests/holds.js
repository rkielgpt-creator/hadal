// node tools/dry.mjs tests/holds.js --seed 112
// The ways a creature takes hold of the hero, and that each of them lets go when it should.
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
  out = {};
p.takeHit = () => 'hit';
const meet = async (id, d) => {
  G.clearFoes();
  p.reset([0, 0, 0], 0);
  const f = await G.spawnFoe(id, { x: 0, z: d, yaw: PI, seed: 5 });
  step(60);
  f.rouse(true);
  f.mind.think = () => null;
  step(150);
  f.ready();
  f.pos = [0, 0, d];
  f.yaw = PI;
  f.stand();
  return f;
};
const act = (f, k) => f.perform(k, { sure: true, hold: 0, wind: 1, rec: 1 });

// the Widow's lamp draws whoever looks at it, and nobody else
for (const [name, yaw] of [['looking', 0], ['away', PI]]) {
  const f = await meet('widow', 6);
  act(f, 'beckon');
  for (let i = 0; i < 150; i++) {
    p.yaw = yaw;
    step(1);
  }
  out[name] = +p.pos[2].toFixed(2);
}
check(out.looking > 1 && out.looking < 4, 'the lamp drew nobody, or drew too hard: ' + out.looking);
check(abs(out.away) < 0.3, 'the lamp drew somebody who was not looking: ' + out.away);
// it goes out, and it is lit before she strikes and when she is struck
for (const how of ['bite', 'hurt']) {
  const f = await meet('widow', 4);
  act(f, 'douse');
  for (let i = 0; i < 90 && f.dark <= 0; i++) step(1);
  step(20);
  check(f.dark > 0 && f.lampK < 0.2, 'the lamp would not go out');
  if (how === 'bite') act(f, 'bite');
  else f.hurt(5, 5, { p: f.core(), dir: [0, 0, 1] });
  step(20);
  check(f.dark <= 0 && f.lampK > 0.6, 'she struck in the dark: ' + how);
}
// the hound pulls, and lets go of someone who rolls, of whoever hits it, and in the end by itself
for (const how of ['stay', 'roll', 'hurt']) {
  const f = await meet('hound', 1);
  f.onLanded({ name: 'tug' });
  check(f.latched && f.move === 'pull', 'the hound did not hold on');
  step(14);
  if (how === 'hurt') f.hurt(5, 1, { p: f.core(), dir: [0, 0, 1] });
  const z = p.pos[2];
  for (let i = 0; i < 70; i++) {
    if (how === 'roll') p.state = 'roll';
    step(1);
  }
  out[how] = +(p.pos[2] - z).toFixed(2);
  check(!f.latched, 'the hound never let go: ' + how);
}
check(out.stay > 0.4 && out.stay < 2.5, 'the hound pulled nobody, or too far: ' + out.stay);
check(out.stay > abs(out.hurt) + 0.2, 'a blow did not free the hero: ' + out.hurt);
G.clearFoes();
return { holds: 'ok', ...out };

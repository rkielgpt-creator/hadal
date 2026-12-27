// node tools/dry.mjs tests/sisters.js --seed 112
// The lamp crosses between Vael and Vesper, the line is hauled, a flare stops them both, and the last one swings the lamp.
const check = (ok, words) => {
  if (!ok) throw new Error(words);
};
await boot();
step(30);
UI.start(true, 0, 112);
step(525);
await G.travel('kelp', { seed: 112, quiet: true });
await App.follow;
step(16);
for (const s of G.spots.slice()) G.removeFoe(s);
// open, level ground. Between walls they can be kept from getting the hero between them, and then the line is not drawn
World.height = () => 0;
World.collide = (x, z) => [x, z];
const p = G.player,
  at = p.pos.slice(),
  hits = [];
p.takeHit = o => (hits.push(o), 'hit');
const v = await G.spawnFoe('sisters', { x: at[0] - 2, z: at[2] + 3, yaw: PI, part: 'treble', keeper: true }),
  w = await G.spawnFoe('sisters', { x: at[0] + 2, z: at[2] + 3, yaw: PI, part: 'bass', keeper: true });
check(v && w, 'no sisters');
const till = (f, words, n = 2400) => {
  for (let i = 0; i < n; i++) {
    if (f()) return;
    step(1);
    for (const s of [v, w]) if (!s.gone) check(s.rig.P.every(q => q.every(Number.isFinite)), 'a bone without a place');
  }
  throw new Error('never saw ' + words);
};
till(() => G.bossF, 'the fight begin');
const L = v.two,
  first = G.bossF;
check(L === w.two && L.users === 2, 'two lamps');
till(() => first.passing && first.watch > 6.3, 'the lamp cross');
check(L.p[1] > first.hand()[1] + 0.5, 'the lamp did not ride the line');
till(() => G.bossF !== first, 'it arrive');
till(() => L.haul > 1.26, 'the line drawn', 4000);
till(() => L.haul < 0, 'the line let go');
v.pop(vlerp(v.pos, w.pos, 0.5), 30);
check(v.state === 'open' && w.state === 'open', 'a flare did not stop them');
till(() => v.state === 'fight' && w.state === 'fight', 'them recover');
v.hurt(9999, 0, { p: v.core(), dir: [0, 0, 1], heavy: true });
check(v.dead && G.bossF === w && w.alone, 'the lamp was not handed on');
till(() => w.state === 'fight', 'her go on');
hits.length = 0;
p.pos[0] = w.pos[0] + 2.2;
p.pos[2] = w.pos[2];
w.perform('swing', { sure: true, hold: 0, wind: 1, rec: 1 });
till(() => w.ct > 1.4 || w.state !== 'attack', 'the swing');
check(w.swingAt() && dist2(w.swingAt(), w.pos) > 2.5, 'the lamp stayed in her hand');
till(() => w.state !== 'attack', 'the swing end');
check(hits.length, 'the lamp touched nobody');
w.hurt(9999, 0, { p: w.core(), dir: [0, 0, 1], heavy: true });
check(w.dead && !G.bossF, 'she would not lie down');
till(() => v.gone && w.gone, 'them go');
step(2);
check(L.users === 0, 'the lamp was never put away');
return { sisters: 'ok', swings: hits.length };

// node tools/dry.mjs tests/hero_moves.js --seed 112
// Which body a move is given: flinches show the side a blow came from and do not repeat, every flinch has the rules of the first, rolls change
// shoulder, and after the last kill he clears the blade once.
await boot();
step(30);
UI.start(true, 0, 112);
step(525);
G.clearFoes();
const p = G.player,
  need = (ok, t) => {
    if (!ok) throw Error(t);
  },
  same = (a, b, why) => {
    for (const k of ['dur', 'cancel', 'root', 'iframe', 'stam', 'reel']) need(JSON.stringify(HC[a][k]) === JSON.stringify(HC[b][k]), `${b} ${why}: ${k}`);
  },
  now = () => Object.keys(HC).find(k => HC[k] === p.clip);
for (const k of ['hitL', 'hitR', 'hitG']) same('hit', k, 'plays by other rules');
same('stagger', 'staggerT', 'plays by other rules');
same('down', 'downK', 'plays by other rules');
same('roll', 'rollL', 'plays by other rules');
for (const [a, b] of [['ripo', 'ripoK'], ['ripoS', 'ripoT'], ['ripoB', 'ripoC'], ['ripoD', 'ripoE']]) {
  same(a, b, 'plays by other rules');
  for (const k of ['stab', 'burn', 'rip', 'dmg', 'chain', 'hit', 'near']) need(JSON.stringify(HC[a][k]) === JSON.stringify(HC[b][k]), `${b} finishes by other rules: ${k}`);
}
const struck = (rel, kind) => {
  p.reset([1.1, 0, 14.5], 0.1);
  p.hp = 100;
  p.takeHit({ dmg: 1, kind, from: [1.1 + sin(0.1 + rel) * 2, 0, 14.5 + cos(0.1 + rel) * 2] });
  return now();
};
need(struck(1.2, 'light') === 'hitL' && struck(-1.2, 'light') === 'hitR', 'a flinch faces the wrong way');
const seen = new Set();
for (let i = 0, was; i < 60; i++) {
  const k = struck(0, 'light');
  need(k !== was, 'the same flinch twice running');
  seen.add((was = k));
}
need(seen.size === 4, 'only ' + [...seen]);
need(struck(0, 'heavy') !== struck(0, 'heavy'), 'the same stagger twice running');
// two of the same swing: alike to a hair while the blade can bite, and not alike before and after
const swing = () => {
  p.mo.ownKey = null;
  const c = HC.L1,
    at = t => {
      const P = new Float32Array(NCH);
      c.eval(t, P);
      const Q = P.slice();
      p.mo.own(P, { clip: c, ct: t, key: 'swing' });
      return P.reduce((s, x, i) => s + abs(x - Q[i]), 0);
    };
  return [at(c.win[0][0] * 0.5), max(at(c.win[0][0]), at(c.win[0][1])), at(c.win[0][1] + 0.25)];
};
const one = swing(), two = swing();
need(one[1] === 0 && two[1] === 0, 'the blow itself was changed');
need(one[0] !== two[0] && one[2] !== two[2] && one[2] > 0.01, 'every swing is the same');
p.reset([1.1, 0, 14.5], 0.1);
step(60);
const f = await G.spawnFoe('hollow', { x: 1.1, z: 16.5, yaw: 3.2 });
step(20);
p.start('L1');
f.hurt(9999, 999, { p: f.core(), dir: [0, 0, 1], swing: [0, 0, 1] });
need(f.dead, 'the foe lived');
let times = 0,
  was = null;
for (let i = 0; i < 480; i++) {
  step(1);
  const n = p.mo.fid && p.mo.fid.n;
  if (n === 'i_shed' && was !== n) times++;
  was = n;
}
need(times === 1, 'cleared the blade ' + times + ' times');
G.clearFoes();
const e = await G.spawnFoe('hollow', { x: 1.1, z: 16.5, yaw: 3.2 }),
  ends = [];
for (let i = 0; i < 4; i++) {
  e.yaw = yawOf(e.pos, p.pos);
  e.hp = e.maxHp;
  p.riposte(e);
  ends.push(now());
  p.stop();
}
need(ends[0] !== ends[1] && ends[1] !== ends[2] && ends[0] === ends[2] && ends.length === 4, 'the same finish twice running: ' + ends);
// waiting on guard he does small things, not the same one twice running, and an attack comes out of them at once
G.clearFoes();
p.reset([1.1, 0, 14.5], 0.1);
const w = await G.spawnFoe('hollow', { x: 1.1, z: 19, yaw: 3.2 });
w.update = () => {};
const waits = [];
for (let i = 0; i < 60 * 45; i++) {
  p.lock = w;
  p.inv = 9;
  step(1);
  const d = p.mo.fid;
  if (d && d.guard && d.t < 0.02) waits.push(d.n);
}
need(waits.length > 6 && new Set(waits).size > 3, 'stands there like a post: ' + waits);
need(waits.every((n, i) => !i || n !== waits[i - 1]), 'the same thing twice running: ' + waits);
p.mo.startFidget('g_lamp', true);
step(20);
p.start('L1');
step(2);
need(!p.mo.fid, 'still fidgeting in the middle of a blow');
if (App.err) throw Error(App.err);
return 'hero moves ok';

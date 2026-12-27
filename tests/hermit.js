// node tools/dry.mjs tests/hermit.js --seed 112
// The Hermit acts with its whole body: the bell goes back before the tongue comes down, winds up before a sweep, rolls over when it dies;
// hands that are only standing stay where they were put; and none of it moves the moment a blow lands.
const check = (ok, why) => {
  if (!ok) throw Error(why);
};
window.STRICT = true;
await boot();
UI.start(true, 0, 112);
step(525);
G.pause = async () => {};
const p = G.player,
  home = [1.1, 0, 14.5];
const fresh = async (z = 2.6) => {
  G.clearFoes();
  p.reset(home.slice(), 0);
  p.hp = p.maxHp;
  const f = await G.spawnFoe('hermit', { x: home[0], z: home[2] + z, yaw: PI, guest: true, trait: false });
  f.set('hunt');
  f.cool = 1e9;
  f.moodT = 1e9;
  step(40);
  return f;
};
// run one move, keeping what the bell and hands did, and when he was first struck
const watch = async (move, n, set = () => 0, z) => {
  const f = await fresh(z),
    log = [],
    take = p.takeHit;
  let hit = null;
  p.takeHit = function (h) {
    if (hit === null) hit = f.st;
    return 'miss';
  };
  f.go2(move);
  f.two = false;
  set(f);
  for (let i = 0; i < n; i++) {
    step(1);
    for (const P of f.P) check(P.every(Number.isFinite), move + ' broke a bone');
    log.push({ t: f.st, s: f.state, pit: f.tx.x, rol: f.tz.x, twi: f.ty.x, paw: f.legs.map(l => l.paw[1]), y: f.P[1][1] });
  }
  p.takeHit = take;
  return { f, log, hit };
};
const span = (l, a, b, s) => l.filter(q => q.s === s && q.t >= a && q.t < b);

{
  const { f, log, hit } = await watch('flail', 130);
  check(min(...span(log, 0.3, 0.7, 'flail').map(q => q.pit)) < -0.2, 'it does not rear before the blow');
  check(max(...span(log, 0.85, 1.2, 'flail').map(q => q.pit)) > 0.25, 'it does not throw itself into the blow');
  check(f.fore.every(n => max(...log.map(q => q.paw[n])) > 0.6), 'its fore hands stay down');
  check(f.legs.every((l, n) => f.fore.includes(n) || max(...log.map(q => q.paw[n])) < 0.01), 'it has nothing left to stand on');
  check(hit !== null && abs(hit - 0.78) < 0.1, 'the tongue lands at another time: ' + hit);
}
{
  const { f, log, hit } = await watch('sweep', 110);
  const a = span(log, 0.5, 0.78, 'sweep').map(q => q.twi * f.side),
    b = span(log, 0.95, 1.2, 'sweep').map(q => q.twi * f.side);
  check(max(...a) > 0.35 && min(...b) < -0.3, 'it does not turn with the sweep');
  check(hit !== null && hit >= 0.78 && hit < 1.1, 'the sweep lands at another time: ' + hit);
}
{
  const { f, log } = await watch('slam', 220, () => 0, 5);
  const up = log.filter(q => q.s === 'slam' && q.t > 0.85 && q.t < 1.47);
  check(max(...up.map(q => q.y)) > 2, 'it did not leap');
  check(log.some(q => q.s === 'hunt'), 'it never got up');
  const w = f.legs.map(l => vdist(l.f, [f.pos[0], l.f[1], f.pos[2]]));
  check(min(...w) > 1.2 && max(...w) < 3, 'its hands did not come back under it');
}
{
  // struck from either side it rocks away, whichever way it faces
  for (const yaw of [0, PI / 2, PI]) {
    const f = await fresh();
    f.yaw = yaw;
    f.tz.v = f.tx.v = 0;
    const l = [cos(yaw), 0, -sin(yaw)]; // toward its left
    f.hurt(1, 0, { p: f.core(), dir: l, heavy: true });
    check(f.tz.v < -1 && abs(f.tx.v) < 0.2, 'it rocks the wrong way facing ' + yaw);
  }
}
{
  // left to itself it does all of its small things, and stands still in between
  const f = await fresh(4),
    seen = new Set();
  f.moodT = 0;
  for (let i = 0; i < 60 * 60 && seen.size < 5; i++) {
    step(1);
    if (f.mood) seen.add(f.mood.k);
    f.moodT = min(f.moodT, 0.1);
    p.inv = 9;
  }
  check(seen.size === 5, 'it only ever did ' + [...seen]);
}
{
  const f = await fresh();
  f.hp = 0;
  f.die();
  step(150);
  check(abs(f.tz.x) > 1, 'the bell never rolled over');
  check(f.disv < 0.05, 'it was gone before it fell');
  step(170);
  check(!G.foes.includes(f) || f.gone, 'it never went');
}
console.log('hermit ok');

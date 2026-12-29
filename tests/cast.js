// node tools/dry.mjs tests/cast.js --seed 112
// Every ordinary creature: each of its moves is played out, each reaches somebody who stands where it is meant for, nothing leaves its joints,
// a flare, a hook, a broken guard and a killing blow all end the way they should, and everything it borrowed is given back.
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
  out = {},
  used = () => R.rowUsed.reduce((a, b) => a + (b ? 1 : 0), 0) - PieceBones.rows.filter(r => r !== undefined).length - WreckBones.rows.filter(r => r !== undefined).length; // the rows that loose pieces and broken things share are kept for the next one
// the Stilt Mourner chooses a side for these when it begins them, so nobody is under them here
const ASIDE = ['mourner.wash', 'mourner.tread', 'mourner.treadR', 'chapel.tread', 'chapel.verge', 'chapel.rod', 'chapel.jolt', 'chapel.amen', 'wether.kick', 'wether.flock', 'wether.shed']; // (what the chapel does to those on its porch: tests/porch.js; the wether goes round whoever stands still: tests/wether.js)
let hits = [];
p.takeHit = o => (hits.push(o), 'hit');
for (const id of Bestiary.ids().filter(k => !(Bestiary.get(k).tags || []).includes('keeper') && k !== 'hermit')) {
  const rows = used(),
    trails = FX.trails.length;
  p.reset([0, 0, 0], 0);
  const f = await G.spawnFoe(id, { x: 0, z: 4, yaw: PI, seed: 5 });
  check(f, 'no ' + id);
  const bones = (f.rig || f.sk).P,
    tick = n => {
      for (let i = 0; i < n; i++) {
        p.pos[0] = p.pos[2] = 0;
        step(1);
        for (let b = 0; b < bones.length; b++) check(bones[b].every(Number.isFinite), id + ' lost bone ' + b);
        for (const q of bones.slice(1)) check(hypot(q[0] - f.pos[0], q[2] - f.pos[2]) < 7 && q[1] < (f.floats ? 14 : 9) && q[1] > -3, id + ' came apart in ' + (f.move || f.state));
      }
    };
  tick(90);
  if (f.wrong) f.wrong(), f.set('fight'), (f.clip = null), (f.fooled = 2), (f.forgives = () => {}); // (he stands still here, and it would let him be)
  f.rouse(true);
  f.mind.think = () => null;
  tick(60);
  check(f.core().every(Number.isFinite) && f.lockP().every(Number.isFinite) && f.caps().length, id + ' cannot be aimed at');
  const row = {};
  for (const k in f.moves) {
    const m = f.moves[k];
    if (!m.use || !m.hit) continue;
    let ok = false;
    for (const u of [0.35, 0.6, 0.15, 0.85]) {
      f.ready();
      const d = lerp(m.use.near, min(m.use.far, 6), u) + f.r + p.r;
      f.pos = [0, 0, d];
      f.yaw = PI;
      f.v[0] = f.v[1] = 0;
      f.stand();
      tick(20);
      hits = [];
      f.feint = false;
      // a blow that can come from either hand may turn into its twin: it is asked again until it is this one
      for (let n = 0; n < 20; n++) {
        f.ready();
        f.perform(k, { sure: true, hold: 0, wind: 1, rec: 1 });
        if (f.move === k) break;
      }
      f.feint = false;
      for (let i = 0; i < 420 && f.state === 'attack' && f.move === k; i++) tick(1);
      if (hits.length || (m.edge === false && !m.dmg) || !m.dmg) {
        ok = true;
        break;
      }
    }
    row[k] = hits.length;
    if (!ok) row[k] = 'missed';
  }
  f.ready();
  if (f.pop) f.pop(f.pos, 2);
  f.breakOpen(1);
  check(f.open > 0, id + ' did not break');
  tick(120);
  f.onHook({ dir: [0, 0, -1] });
  tick(30);
  f.hurt(20, 10, { p: f.core(), dir: [0, 0, 1], heavy: true });
  tick(30);
  f.hurt(99999, 40, { p: f.core(), dir: [0, 0, 1], heavy: true });
  check(f.dead, id + ' would not die');
  for (let i = 0; i < 900 && !f.gone; i++) tick(1);
  check(f.gone, id + ' would not leave');
  step(3);
  G.clearFoes();
  while (Debris.pieces.length) Debris.pieces.pop().free(); // (what came off it lies about longer, on a row that all pieces share)
  check(used() === rows, id + ' kept a row of bones');
  check(FX.trails.length === trails, id + ' kept a trail');
  out[id] = row;
}
const missed = Object.entries(out).flatMap(([id, r]) => Object.keys(r).filter(k => r[k] === 'missed').map(k => id + '.' + k)).filter(k => !ASIDE.includes(k));
check(!missed.length, 'never reach anybody: ' + missed);
return { cast: 'ok', ...out };

// node tools/dry.mjs tests/traits.js --seed 112
// Traits of ordinary foes: who has them, what each does to every kind of creature, and that a return changes nothing.
const check = (ok, why) => {
  if (!ok) throw Error((G.region || 'boot') + ': ' + why);
};
const near = (a, b, e = 0.01) => abs(a - b) < e;
window.STRICT = true;
await boot();
Work.ms = 100;
UI.start(true, 0, 112);
step(510);
G.pause = async () => {};
const p = G.player;
check(G.foes.length && G.foes.every(f => !f.trait), 'a trait on the first shore');
G.kindle(G.beacons.find(b => b.id === 'shoal.first'));
check(await G.followCurrent(), 'current');
await App.follow;
step(16);

// the seed alone decides, at about the rate asked for
const ask = (seed, o = {}) => Traits.pick({ def: Bestiary.defs.chorister }, { seed, node: 1, ...o });
let n = 0;
const got = new Set();
for (let i = 0; i < 4000; i++) {
  const t = ask(gmix(i, 3));
  check(t === ask(gmix(i, 3)), 'a changed mind');
  if (t) n++, got.add(t.id);
}
check(near(n / 4000, Traits.RATE, 0.03) && got.size === Traits.ids().length, 'rate ' + n / 4000 + ', ' + [...got]);
check(!ask(1, { trait: false }) && !ask(1, { duel: true, seed: gmix(1, 3) }) && Traits.pick({ def: { plain: 1 } }, { trait: true }) === null, 'one that should be plain');

const seen = {};
const up = async (id, trait, x = 1.2) => {
  const s = G.spawnFoe(id, { x: p.pos[0] + x, z: p.pos[2] + 1, yaw: PI, guest: true, seed: 5, trait, ...(id === 'chorister' ? { part: 'tenor' } : {}) });
  const f = await s;
  check(f, 'no ' + id);
  f.rouse && f.rouse(true);
  return f;
};
const blow = (f, d, poise, heavy) => {
  const h = f.hp;
  f.hurt(d, poise, { p: f.core(), dir: [0, 0, 1], heavy: !!heavy });
  return h - f.hp;
};
for (const region of ['shoal', 'parish', 'kelp', 'vents']) {
  if (region !== 'shoal') {
    check(await G.travel(region, { land: true, seed: 112 }), 'travel');
    await App.follow;
    step(16);
  }
  G.put(G.placeOf(G.beacons.find(b => b.on && b.node != null).id));
  step(5);
  for (const id of Toll.who()) {
    const plain = await up(id, false), hp = plain.maxHp, run = plain.speed.run, full = blow(plain, 10, 1);
    check(plain.trait === null && full > 0, id + ' is not plain');
    // a bellwether shelters the others, not itself, and only while it stands
    const bell = await up(id, 'bellwether', -1.2);
    check(near(blow(plain, 10, 1) / full, 0.6, 0.02) && near(blow(bell, 10, 1) / full, 1, 0.02), id + ' bellwether');
    G.removeFoe(bell);
    check(near(blow(plain, 10, 1) / full, 1, 0.02), id + ' still sheltered');
    G.removeFoe(plain);
    // the crust turns a blow until it cracks
    const c = await up(id, 'barnacled');
    check(near(blow(c, 10, 1) / full, 0.4, 0.02), id + ' crust');
    c.crust = 5;
    check(near(blow(c, 10, 4, true) / full, 1, 0.02) && c.crust <= 0, id + ' crust will not crack');
    G.removeFoe(c);
    const r = await up(id, 'riptide');
    check(near(r.maxHp, hp * 0.8, 0.5) && near(r.speed.run, run * 1.25), id + ' riptide');
    G.removeFoe(r);
    const t = await up(id, 'thirsting');
    t.hp = 10;
    p.st = 100;
    t.onLanded(t.clip || { steals: false }, 0);
    check(t.hp > 10 + t.maxHp * 0.17 && p.st <= 75, id + ' thirsting');
    G.removeFoe(t);
    // paid once, and paid more
    const rich = await up(id, 'pearlbearing');
    const funds = Growth.nacre;
    blow(rich, 1e5, 1, true);
    step(2);
    check(Growth.nacre === funds + round((Bestiary.defs[id].nacre ?? 25) * 3.5), id + ' pay ' + (Growth.nacre - funds));
    G.removeFoe(rich);
    // the burst: hurts the hero and its friends, a moment late, and can be walked away from
    for (const close of [true, false]) {
      const d = await up(id, 'lampdrunk'), friend = await up(id, false, -1.4);
      p.hp = p.maxHp;
      p.inv = 0;
      G.slowT = 0;
      friend.dormant = false;
      const was = friend.hp, at = p.pos.slice();
      blow(d, 1e5, 1, true);
      G.slowT = 0;
      if (!close) vcopy(p.pos, Toll.spots(G.beacons.find(b => b.on && b.node != null)).find(s => dist2(s, d.pos) > 6));
      const spot = d.pos.slice();
      friend.pos = [spot[0] - 1, spot[1], spot[2]];
      let hitAt = 0;
      const t0 = G.time, off = Bus.on('hurt', e => { if (!e.by && !hitAt) hitAt = G.time - t0; });
      for (let i = 0; i < 200 && G.time - t0 < 1.5; i++) {
        // it goes off where the body lies, not where it was struck
        if (!d.gone) vcopy(spot, d.pos);
        if (close) p.pos[0] = spot[0] + 0.9, p.pos[2] = spot[2];
        p.inv = 0;
        friend.pos[0] = spot[0] - 2, friend.pos[2] = spot[2];
        if (friend.floats) friend.pos[1] = spot[1]; // over whose head it goes off is another matter
        step(1);
      }
      off();
      check(close ? hitAt > 1 && hitAt < 1.4 : !hitAt, id + ' burst ' + [close, hitAt]);
      check(friend.hp < was, id + ' spared its friend');
      G.removeFoe(d);
      G.removeFoe(friend);
      clearPlayer(at);
    }
    seen[id] = 1;
  }
}
function clearPlayer(at) {
  p.reset(at, p.yaw);
  step(2);
}
// rest: each spot stands up as it was
const list = () => G.spots.filter(s => s.foe && s.o.node != null).map(s => s.o.key + ':' + (s.foe.trait ? s.foe.trait.id : '-')).sort().join();
const before = list();
G.restage(false);
step(5);
check(list() === before, 'changed at a rest');
return { traits: 'ok', kinds: Object.keys(seen), rate: n / 4000 };

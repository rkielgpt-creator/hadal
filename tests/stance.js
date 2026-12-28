// node tools/dry.mjs tests/stance.js --seed 112
// The balance of every creature there is. It is all there when the creature first stands up; one to four heavy strikes break it, and light ones alone take
// more of them and more of its life; left alone it comes back; after the hero has fallen it is as it was; and the line under its life shows it.
// A blow hard enough to throw one that can fall throws it.
// What is printed is [heavy, light]: how many strikes each needs. WHO=penitent,hound for some of them only.
const check = (ok, words) => {
  if (!ok) throw new Error(words);
};
await boot();
step(30);
UI.start(true, 0, 112);
step(525);
World.height = () => 0;
World.collide = (x, z) => [x, z];
Wounds.level = 'off';
const p = G.player,
  told = {},
  strike = { heavy: { ...HC.H1, heavy: true, t: 1.05 }, light: { ...HC.L1, heavy: false, t: 0.5 } }; // and how soon the next one can follow
p.takeHit = () => 'none';
const blow = (f, k) => {
    f.hp = f.maxHp;
    f.hurt(1e-3, k.poise, { p: f.core(), dir: dirY(f.yaw + PI), by: p, heavy: k.heavy, part: 'body' });
  },
  broken = f => f.open > 0 || f.up === false, // one on oars comes down first
  // struck from in front at his pace until it stands open. Its own fighting does not come into it
  strikes = (f, k) => {
    let n = 0;
    while (!broken(f) && n < 40) {
      blow(f, k);
      n++;
      for (let t = 0; t < k.t && !broken(f); t += 1 / 60) step(1);
    }
    check(broken(f), `${f.name}: ${n} ${k.heavy ? 'heavy' : 'light'} strikes did not open it`);
    return n;
  },
  stand = async (id, o) => {
    G.clearFoes();
    p.reset([0, 0, 0], 0);
    const f = await G.spawnFoe(id, { x: 0, z: 3, yaw: PI, seed: 5, fallen: false, trait: false, ...o });
    f.dormant = false;
    calm(f);
    return f;
  },
  calm = f => {
    if (f.wrong && !f.wronged) f.wrong(), f.set('fight'), (f.clip = null); // (it means no harm until then)
    if (f.rouse) f.rouse(true);
    if (f.mind) f.mind.think = () => null;
    f.fight = () => {};
    step(60);
  };
const kinds = Bestiary.ids().flatMap(id => (id === 'chorister' ? ['tenor', 'treble', 'bass'] : id === 'sisters' ? ['treble', 'bass'] : ['']).map(part => [id, part]));
for (const [id, part] of kinds) {
  if (ENV.WHO && !ENV.WHO.split(',').includes(id)) continue;
  const who = part ? id + ' ' + part : id,
    o = part ? { part } : {};
  let f = await stand(id, o);
  check(f.stance === 0, `${who}: its balance is ${f.stance} when it first stands up`);
  const heavy = strikes(f, strike.heavy);
  if (f instanceof Creature) {
    // the hero has fallen, and it is back where it was
    f.reset();
    f.dormant = false;
    calm(f);
    check(f.stance === 0 && strikes(f, strike.heavy) === heavy, `${who}: its second life is not like its first`);
  }
  f = await stand(id, o);
  const light = strikes(f, strike.light);
  check(heavy >= 1 && heavy <= 4 && light >= heavy * 1.7, `${who}: ${heavy} heavy strikes open it, or ${light} light ones`);
  // shaken but not broken, it steadies itself
  f = await stand(id, o);
  blow(f, strike.light);
  step(2);
  const bar = UI.fb.find(e => e._on);
  check(f.stance > 5 && !broken(f), `${who}: a light strike leaves no mark on its balance`);
  if (f instanceof Creature && G.bossF !== f) check(bar && abs(bar.lastElementChild._v - f.stance / f.stanceMax) < 0.02, `${who}: the line under its life says ${bar && bar.lastElementChild._v}`);
  step(60 * 8);
  check(f.stance === 0, `${who}: it is still shaken long after`);
  if (f.topple) {
    // a blow that would break its balance twice over throws it down instead, and it gets up steady
    f.hurt(1e-3, f.topple * f.mass, { p: f.core(), dir: dirY(f.yaw + PI), by: p, heavy: true, part: 'body' });
    check(f.state === 'down' && !f.stance && !(f.open > 0), `${who}: thrown, it is ${f.state}, and its balance is ${f.stance}`);
  }
  told[who] = [heavy, light];
}
G.clearFoes();
return told;

// node tools/dry.mjs tests/wear.js --seed 112
// What a body wears is heard as it moves (src/audio/wear.js): everybody has a sound of his own, it follows his limbs at once, is silent while he keeps still and when he is
// dead, and there are never more of them than a phone can bear. The anchor he carries is heard on its way to his shoulder and from it. LEAN=1 listens as a phone does.
const check = (ok, why) => {
  if (!ok) throw Error(why);
};
await boot();
Work.ms = 100;
UI.start(true, 0, 112);
step(510);
G.pause = async () => {};
Opt.v.hints = 0;
const p = G.player,
  I = { mag: 0, yaw: 0, run: false, heavyHeld: false, atkHeld: false, castHeld: false, cx: 0, cy: 0, cxr: 0 },
  lean = ENV.LEAN === '1',
  report = {};
Input.read = () => ({ ...I });
Input.take = () => [];
await G.travel('kelp', { land: true, seed: 112 });
await App.follow;
const E = await ear({ lean });
await E.go(1);
G.clearFoes();
const come = G.spawnFoe.bind(G);
G.spawnFoe = () => ({ then() {} });
World.height = () => 0;
World.collide = (x, z) => [x, z];
p.reset([0, 0, 0], 0);
const worn = () => E.now().filter(q => /^wear/.test(q.rec.n)),
  alive = () => ((p.hp = p.maxHp), (p.st = 100), (p.inv = 9)),
  // so many seconds of it: how loud, in every picture, was the one that is called n? And how many were there at once?
  hears = async (sec, n, f) => {
    const l = [];
    let most = 0;
    await E.go(sec, () => {
      alive();
      const N = worn(),
        q = N.find(q => q.rec.n === n);
      most = max(most, N.filter(q => q.lv > -60).length);
      l.push(q ? max(-99, q.lv) : -99);
      return f && f();
    });
    check(most <= (lean ? 2 : 5), `${most} of them at once`);
    return l;
  },
  top = l => max(...l),
  mean = l => 10 * Math.log10(l.reduce((s, v) => s + 10 ** (v / 10), 0) / l.length);
// a phone unfolds a sound when it is first wanted
for (const n in Snd.where) if (/^wear/.test(n)) Snd.need(Snd.where[n]).then(() => Snd.warm(n));
await E.go(0.5);

// ───── he himself
await hears(1.5, 'wearHero');
const still = top(await hears(1.5, 'wearHero'));
check(still < -60, `he stands still, and his mail is heard at ${still.toFixed(0)}`);
I.mag = 0.45;
const walks = mean(await hears(2.5, 'wearHero'));
I.mag = 1;
I.run = true;
const runs = mean(await hears(2.5, 'wearHero'));
// the anchor on its way (src/actors/heft.js): he stops, and it goes up on his shoulder; he runs, and it slides off; and if a blow cuts in, it never comes down
{
  let from = 0;
  const go = (mag, run) => ((from = E.log.length), (I.mag = mag), (I.run = run)),
    hefted = () => E.log.slice(from).filter(q => /^heft/.test(q.n)),
    said = l => l.map(q => q.n.replace(/\d+$/, '')).join(' ');
  go(0, false);
  await hears(1.5, 'wearHero');
  const up = hefted();
  check(said(up) === 'heftLift heftLand' && abs(up[1].t - up[0].t - 0.51) < 0.05, `he stops, and of the anchor is heard: ${up.map(q => q.n + ' at ' + (q.t - up[0].t).toFixed(2))}`);
  go(1, true);
  await hears(1, 'wearHero');
  check(said(hefted()) === 'heftSlide heftCatch', 'he sets off, and of the anchor is heard: ' + said(hefted()));
  go(0, false);
  await hears(0.4, 'wearHero');
  p.press('atk');
  await hears(1, 'wearHero');
  check(said(hefted()) === 'heftLift', 'he strikes before it is up, and of the anchor is heard: ' + said(hefted()));
  report.hefts = up.map(q => q.lv.toFixed(0)).join(' ');
}
I.mag = 0;
I.run = false;
await hears(1.5, 'wearHero');
p.press('atk');
const strikes = await hears(0.7, 'wearHero');
check(walks > -70 && runs > walks + 4, `walking it is as loud (${walks.toFixed(0)}) as running (${runs.toFixed(0)})`);
check(top(strikes) > runs + 3 && top(strikes) < -20, `a blow is heard at ${top(strikes).toFixed(0)}, and running at ${runs.toFixed(0)}`);
report.hero = [walks, runs, top(strikes)].map(v => +v.toFixed(0)).join(' ');
await hears(2, 'wearHero');
// a blow that stops the game is not a movement
{
  p.press('heavy');
  await hears(0.45, 'wearHero');
  const before = top(await hears(0.02, 'wearHero'));
  G.hitstop(0.12);
  const l = await hears(0.1, 'wearHero');
  check(top(l) <= before + 1, 'the game stands still, and his mail begins to rattle');
  await hears(2, 'wearHero');
}

// ───── and everybody else
const own = new Set();
for (const [id, part] of [
  ...Object.keys(Bestiary.defs)
    .filter(id => id !== 'sisters')
    .map(id => [id]),
  ['sisters', 'treble'],
  ['sisters', 'bass'],
]) {
  const r = await come(id, { x: 1.8, z: 2.2, yaw: PI, guest: true, trait: false, seed: 4, ...(part ? { part } : {}) }),
    f = r && (r.core ? r : r.foe);
  check(f, 'no ' + id);
  f.dormant = false;
  p.reset([0, 0, 0], 0);
  await hears(0.4);
  const who = f.throat || Snd.kind(f),
    n = Snd.wearing(who),
    q = Snd.bodies.get(f);
  check(Snd.has(n), `what ${who} wears is not heard: ${n} is missing`);
  check(WEAR[who], `how quick ${who} is has to stand in WEAR`);
  check(q && q.name === n, `${who} wears ${q && q.name}`);
  own.add(n);
  if (f.rouse) f.rouse(true);
  if (id === 'abbess') f.intro();
  if (id === 'ebb') f.begin();
  // is it heard when it moves most?
  const quick = [];
  const l = await hears(lean ? 9 : 14, n, () => void quick.push(q.e / q.k));
  check(top(l) > -40, `${who} fights, and what it wears is heard at no more than ${top(l).toFixed(0)}`);
  check(top(l) < -20, `what ${who} wears is as loud as a blow: ${top(l).toFixed(0)}`);
  const i = quick.indexOf(max(...quick)),
    then = top(l.slice(i, i + 5));
  check(then > top(l) - 6, `${who} moves most, and is heard at ${then.toFixed(0)}, but at ${top(l).toFixed(0)} at another time`);
  report[who] = +top(l).toFixed(0);
  // the dead lie still, whatever their remains do
  if (id !== 'sisters' && !lean) {
    f.hp = 0;
    f.die({ p: f.core(), n: [0, 0, 1], dir: [0, 0, 1], v: [0, 0, 1], dmg: 9 });
    await hears(8, n); // a keeper takes its time
    const after = await hears(3, n);
    check(!f.dead || top(after) < -60, `${who} is dead, and is still heard at ${top(after).toFixed(0)}`);
  }
  G.clearFoes();
  await hears(0.7);
  check(!worn().some(q => q.rec.n === n && q.lv > -60), `${who} is gone, and is still heard`);
}
check(own.size === Object.keys(Bestiary.defs).length + 1, 'two of them wear the same: ' + [...own].join(' '));
check(!E.lost.size, 'nothing is called ' + [...E.lost].join(', '));
if (App.err) throw Error(App.err);
console.log(JSON.stringify(report));

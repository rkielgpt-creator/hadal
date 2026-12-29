// node tools/dry.mjs tests/toll.js --seed 112
// The Toll: ring at a beacon in each region, stand through waves, choose, stop, walk away, drown.
const check = (ok, why) => {
  if (!ok) throw Error((G.region || 'boot') + ': ' + why);
};
window.STRICT = true;
await boot();
Work.ms = 100;
UI.start(true, 0, 112);
step(510);
G.pause = async () => {};
const p = G.player, first = G.beacons.find(b => b.id === 'shoal.first');
G.kindle(first);
check(!Toll.can(first), 'the bell rings on the first shore');
check(await G.followCurrent(), 'current');
await App.follow;
step(16);

// stands him by the beacon of this region, kindled
const stand = () => {
  const b = G.beacons.find(b => b.on && b.node != null);
  check(b, 'no light');
  const at = G.placeOf(b.id);
  G.put(at);
  step(5);
  return b;
};
const cardUp = () => Toll.on && Toll.on.card && Layer.top;
// everyone who comes up is put down again, from where the hero stands
const seen = new Set();
let most = 0;
const wave = async () => {
  for (let i = 0; i < 4000 && !cardUp(); i++) {
    p.inv = 9;
    step(1);
    const up = Toll.on.out.filter(Toll.alive);
    most = max(most, up.length);
    check(up.length <= Toll.crowd(Toll.on.n), 'a crowd');
    for (const s of up) {
      const f = s.foe;
      if (!f || f.dormant) continue;
      if (!seen.has(f)) {
        seen.add(f);
        check(World.walk(f.pos[0], f.pos[2]) < 0 && dist2(f.pos, p.pos) > 2.5, 'came up in a bad place');
      }
      if (i % 40 === 39) f.hurt(1e5, 1, { p: f.core(), dir: [0, 0, 1], heavy: true });
    }
    if (i % 200 === 199) await wait(1);
  }
  check(cardUp(), 'wave ' + Toll.on.n + ' never ended');
};
const buttons = () => [...Layer.top.el.querySelectorAll('.acts button')];
const kinds = {};
for (const id of ['shoal', 'parish', 'kelp', 'vents']) {
  if (id !== 'shoal') {
    check(await G.travel(id, { land: true, seed: 112 }), 'travel');
    await App.follow;
    step(16);
  }
  const b = stand();
  check(Toll.can(b), 'cannot ring here');
  UI.beacon(b);
  const ring = [...Layer.top.el.querySelectorAll('.hang button')].find(q => q.textContent.includes('Ring the beacon’s bell'));
  check(ring, 'no bell in the menu');
  ring.click();
  check(Toll.on && !Layer.top && !G.cut, 'did not begin');
  step(2);
  check(!G.useA, 'can rest while the bell rings');
  const funds = Growth.nacre, waves = id === 'shoal' ? 6 : 2;
  let paid = 0;
  for (let n = 1; n <= waves; n++) {
    await wave();
    paid += Toll.pay(n);
    check(Toll.on.n === n && Toll.on.pot === paid && buttons().length === 4 && App.paused, 'wrong choice ' + [n, Toll.on.n, Toll.on.pot, paid, buttons().length, App.paused]);
    if (n < waves) {
      const was = Growth.gifts.length, flask = p.flask, cup = buttons()[0].textContent.includes('second cup');
      buttons()[0].click();
      check(cup ? p.flask >= flask : Growth.gifts.length === was + 1, 'gift lost');
      check(!App.paused && Toll.on.n === n + 1, 'did not go on');
    }
  }
  const earned = Growth.nacre;
  buttons()[3].click();
  check(!Toll.on && !Growth.gifts.length && !Growth.toll && Growth.nacre === earned + paid, 'not paid');
  check(p.hp <= p.maxHp && Growth.m.dmg === 1 && Growth.m.hurt === 1, 'a gift stayed behind');
  check(Toll.best[id] === waves && Toll.tell().includes(waves), 'not remembered');
  check(!G.spots.some(s => s.o.guest && !s.dead), 'somebody stayed behind');
  kinds[id] = Toll.who();
  step(30);
}
check(Growth.own.includes('clapper'), 'nothing for the fifth');

// walking away keeps what was earned; drowning does not
let b = stand();
Toll.start(b);
await wave();
buttons()[1].click();
step(100);
let funds = Growth.nacre;
p.pos[0] += 40;
Toll.frame(0.01);
check(!Toll.on && Growth.nacre === funds + Toll.pay(1), 'left without pay');
b = stand();
Toll.start(b);
await wave();
buttons()[1].click();
step(100);
funds = Growth.nacre;
p.inv = 0;
p.takeHit({ dmg: 9999, kind: 'heavy', foe: { pos: [p.pos[0], 0, p.pos[2] + 1], r: 0.4 } });
check(p.dead && !Toll.on && Growth.nacre === funds, 'paid for drowning');
await G.respawn();
step(20);
check(!G.spots.some(s => s.o.guest), 'still there after the return');

// the record is saved; a run is not
b = stand();
Toll.start(b);
step(200);
await Save.now('test');
await G.restart();
check(!Toll.on, 'rings on the title');
check(Save.resume(0), 'slot');
await G.resume();
await App.follow;
step(20);
check(!Toll.on && Toll.best.shoal === 6 && Growth.own.includes('clapper'), 'record lost');
await G.restart();
UI.start(true, 1, 7);
step(20);
check(!Toll.best.shoal, 'leaked into another descent');
return { toll: 'ok', came: seen.size, most, kinds };

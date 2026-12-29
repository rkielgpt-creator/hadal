// node tools/dry.mjs tests/horizon.js --seed 112
// What stands on the horizon is heard from where it stands (src/audio/horizon.js): the landmark from the end of the road, plainer the nearer that is; the bells that hold up the sea
// one after another; and the sisters' lamp all the way along its line, when it is seen to run.
const check = (ok, why) => {
  if (!ok) throw Error(why);
};
await boot();
Work.ms = 100;
UI.start(true, 0, 112);
step(510);
G.pause = async () => {};
Opt.v.hints = 0;
G.kindle(G.beacons.find(b => b.id === 'shoal.first'));
await G.followCurrent();
await App.follow;
step(16);
G.slain.ondrel = G.slain.ebb = 1;
Input.read = () => ({ mag: 0, yaw: 0, run: false, heavyHeld: false, cx: 0, cy: 0, cxr: 0 });
Input.take = () => [];
const E = await ear({ lean: ENV.LEAN === '1' }),
  turn = a => ((((a + Math.PI) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI)) - Math.PI,
  // from which side is it heard, in degrees to the right of the landmark?
  side = r => (((-turn(Math.atan2(r.p[0] - Snd.pos[0], r.p[2] - Snd.pos[2]) - Skyline.yaw) * 180) / Math.PI) % 360 + 360) % 360,
  off = (a, b) => Math.abs(((((a - b + 180) % 360) + 360) % 360) - 180),
  told = {};
for (const id of ['shoal', 'parish', 'kelp', 'vents']) {
  await G.travel(id, { seed: 5, quiet: true });
  for (const f of G.foes.slice()) G.removeFoe(f);
  await E.go(1);
  check(Skyline.mesh, `there is nothing on the horizon of ${id}`);
  Snd.airOf = () => 'open';
  const far = PLACES[id].events.filter(e => e.at !== undefined || e.round);
  check(far.length > 3, `hardly anything on the horizon of ${id} can be heard`);
  // the landmark says where the road goes, soon after he has come
  const first = far.find(e => e.first);
  check(first && first.first < 15 && first.end, `nothing in ${id} says soon where the road goes`);
  Snd.evs = [];
  for (const e of far) {
    Snd.warm(e.n);
    await E.go(0.2);
    for (const turned of [0, 2]) {
      G.cam.yaw = turned;
      await E.go(0.1);
      const n = E.log.length;
      Snd.afar(e);
      await E.go(e.round ? 14 : 0.1);
      const l = E.log.slice(n).filter(r => r.name === e.n);
      check(l.length >= (e.round ? 2 : 1), `${e.n} is not heard in ${id}`);
      const there = e.round || (Array.isArray(e.at) ? e.at : [e.at]);
      for (const r of l) check(there.some(a => off(a, side(r)) < 6), `${e.n} is heard from ${side(r).toFixed(0)} degrees and stands at ${there}`);
      for (const r of l) check(r.lv > -46 && r.lv < -22, `${e.n} is heard at ${r.lv.toFixed(0)}`);
      if (e.round) check(new Set(l.map(r => Math.round(side(r)))).size === l.length, 'one bell rings twice in a round');
    }
  }
  // …and the numbers are those that the shapes were made with
  const src = await (await fetch(`tools/baker/models/sky_${id}.mjs`)).text(),
    bells = /for \(const \[a, D, s\] of (\[\[[^;]*?\]\])\)[^\n]*seabell/.exec(src);
  check(bells, `the bells of ${id} are not where they were in sky_${id}.mjs`);
  const at = eval(bells[1]).map(q => q[0]),
    round = far.find(e => e.round).round;
  check(at.join() === round.join(), `the bells of ${id} stand at ${at}, and are heard from ${round}`);
  // further along, the landmark is plainer
  const n0 = World.node.slot,
    loud = k => {
      World.node.slot = Math.round(k * (World.realm.slots.length - 1));
      Snd.onRoad = 0;
      Snd.last = {};
      Snd.top = -60;
      const n = E.log.length;
      Snd.afar({ ...first, at: 0 });
      return E.log[n].lv;
    };
  Snd.warm(first.n);
  await E.go(0.2);
  const a = loud(0),
    b = loud(1);
  World.node.slot = n0;
  Snd.onRoad = 0;
  check(b - a > 3 && b - a < 8, `at the end of the road the landmark of ${id} is ${(b - a).toFixed(1)} dB louder than where it begins`);
  Skyline.gone = 1;
  const n = E.log.length;
  Snd.afar({ ...first, at: 0 });
  check(E.log.length === n, 'he stands before the real one, and hears the other');
  Skyline.gone = 0;
  told[id] = far.map(e => e.n).join(' ');
  if (id !== 'kelp') continue;
  // the lamp: heard as it sets out, and it goes over
  G.cam.yaw = Skyline.yaw;
  await E.go(4);
  const dice = Math.random;
  Math.random = () => 0.2;
  const from = E.log.length;
  let ran = [];
  await E.go(3 * (SKYLINE.stay + SKYLINE.cross), t => {
    if (Snd.lampRan) ran.push([R.t, Snd.lamp.o.slice()]);
  });
  Math.random = dice;
  const runs = E.log.slice(from).filter(r => r.name === 'kelpLine');
  check(runs.length >= 2 && runs.length <= 4, `in three turns the lamp is heard ${runs.length} times`);
  const way = ran.map(q => Math.atan2(q[1][0] - Snd.pos[0], q[1][2] - Snd.pos[2]) - Skyline.yaw);
  check(Math.max(...way) - Math.min(...way) > 0.4, 'it does not go from one side to the other');
  G.did.kelp = 1;
  const dark = E.log.length;
  Math.random = () => 0.2;
  await E.go(2 * (SKYLINE.stay + SKYLINE.cross));
  Math.random = dice;
  check(!E.log.slice(dark).some(r => r.name === 'kelpLine'), 'the lamp is out, and its line still sings');
  delete G.did.kelp;
}
check(!E.lost.size, 'nothing is called ' + [...E.lost].join(', '));
console.log(JSON.stringify(told, null, 1));

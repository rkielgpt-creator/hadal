// node tools/dry.mjs tests/wild.js --seed 112
// What is alive out there can be heard, and only when it should be. The real sound engine listens (tools/ear.js): what goes by comes from one side and
// leaves by the other, every kind of room has small things of its own that keep still in a fight, a school of fish flutters round his lamp and bolts
// from a blow, a ray beats its wings as it is drawn, and the ground crunches where something lies on it.
const check = (ok, why) => {
  if (!ok) throw Error((G.region || 'boot') + ': ' + why);
};
await boot();
Work.ms = 100;
UI.start(true, 0, 112);
step(510);
G.pause = async () => {};
Opt.v.hints = 0;
const p = G.player,
  E = await ear({ lean: true }),
  report = {},
  I = { mag: 0, yaw: 0, run: false, heavyHeld: false, cx: 0, cy: 0, cxr: 0 };
Input.read = () => ({ ...I });
Input.take = () => [];
const since = (t, re) => E.log.filter(q => q.t >= t && re.test(q.name));
// nobody is there to fight
for (const s of G.spots.slice()) G.removeFoe(s);

// ───── every kind of air has something that happens in it, except the two that belong to places nobody has reached
for (const k in HALLS) if (!/bone|void/.test(k)) check(HAPPENS[k] && HAPPENS[k].length, 'nothing ever happens in ' + k);
for (const k in HAPPENS) check(HALLS[k], 'HAPPENS names ' + k + ', and there is no such air');
// what a room of a region can hear of them is in a pack that is open there
for (const id of ['shoal', 'parish', 'kelp', 'vents']) {
  const open = new Set(['core', 'moments', 'rare', PLACES[id].pack]),
    here = n => (Snd.vary[n] || [n]).every(q => open.has((Snd.where[q] || '').replace(/^more_/, '')));
  for (const k of [PLACES[id].air, ...Object.keys(AIR_OF[id] || {})]) check(HAPPENS[k].some(e => here(e[0])), `in ${id} nothing that happens in ${k} can be heard`);
  for (const e of PLACES[id].events) check(here(e.n), `${e.n} is not kept with ${id}`);
  const coat = Regions.defs[id].terrain.coat;
  if (coat) check(Snd.has('under' + Snd.cap(coat.m)) && here('under' + Snd.cap(coat.m)), `${coat.m} lies on the ground of ${id} and makes no sound`);
}

// ───── what goes by is nearest halfway, and leaves by the other side
{
  await E.go(1);
  Snd.evs = [];
  Snd.stirs = [];
  const side = [],
    e = PLACES.shoal.events.find(e => e.n === 'shoalHull');
  for (let i = 0; i < 40 && ![...Snd.live].some(q => q.name === 'shoalHull'); i++) {
    if (i % 10 === 0) Snd.afar({ ...e, d: [6, 6] }, 0);
    await E.go(0.1);
  }
  const q = [...Snd.live].find(q => q.name === 'shoalHull');
  check(q && q.go, 'no keel goes by');
  for (let i = 0; i < 7; i++) {
    side.push([q.pan.pan.value, q.g.gain.value]);
    await E.go(1);
  }
  const a = side[1],
    m = side[4],
    z = side[6];
  check(a[0] * z[0] < 0 && Math.abs(a[0]) > 0.2 && Math.abs(z[0]) > 0.2, 'it does not cross over: ' + side.map(s => s[0].toFixed(2)));
  check(m[1] > a[1] * 1.15, 'it does not come nearer: ' + side.map(s => s[1].toFixed(2)));
  report.keel = side.map(s => s[0].toFixed(2)).join(' ');
}

// ───── small things, somewhere in the room and never over a fight
{
  const t0 = E.t;
  Snd.room_('cabin');
  for (const q of Snd.stirs) q.t = 0.5;
  check(Snd.stirs.length > 1, 'a cabin is empty');
  Snd.hot = 0.6;
  Snd.heat(0.6);
  await E.go(1.5);
  check(!since(t0, /^near/).length, 'a mouse in the middle of a fight');
  Snd.told = null;
  Snd.hot = 0;
  Snd.stirring(0.02);
  check(Snd.shy > 2, 'the mice are back before the last blow has died away');
  await E.go(14);
  const l = since(t0, /^near/);
  check(new Set(l.map(q => q.name)).size > 1, 'it stays as quiet as a grave: ' + l.map(q => q.name));
  for (const q of l) check(q.p && dist2(q.p, p.pos) < 14, q.name + ' is not in the room');
  report.small = l.map(q => q.name).join(' ');
}

// ───── a floor of planks does not crunch, and the ground does it only where something lies. The numbers are the picture's own (docs/GROUND.md)
{
  const c = Regions.defs.shoal.terrain.coat,
    at = [];
  for (let x = 0; x < 40; x += 1.3) for (let z = 0; z < 40; z += 1.3) at.push(Snd.lies(c, x, z));
  check(at.some(k => k < 0.1) && at.some(k => k > 0.75), 'it lies about evenly');
  check(at.reduce((a, b) => a + b) / at.length > c.much - 0.05, 'there is less of it than is drawn');
  check(abs(Snd.tile(0.3, 0.7, 8, 5, 31) - Snd.tile(1.3, -0.3, 8, 5, 31)) < 1e-6, 'the noise does not join up with itself');
  I.mag = 1;
  const t0 = E.t;
  await E.go(5);
  I.mag = 0;
  await E.go(1);
  const steps = since(t0, /^stepStone$/).filter(q => dist2(q.p, p.pos) < 40).length,
    under = since(t0, /^underShingle$/);
  check(steps > 6 && under.length > 2, `${steps} steps over the pebbles and ${under.length} of them crunch`);
  check(under.every(q => q.layer), 'a crunch stands in the way of louder things');
  const f = Snd.floor;
  Snd.floor = () => 'wood';
  const t1 = E.t;
  Snd.step(p.pos.slice(), { v: 1 });
  Snd.play('roll', { p: p.pos });
  await E.go(0.6);
  Snd.floor = f;
  check(!since(t1, /^under/).length, 'planks crunch');
  const t2 = E.t,
    l = Snd.lies;
  Snd.lies = () => 0.7;
  Snd.play('roll', { p: p.pos });
  await E.go(0.8);
  Snd.lies = l;
  check(since(t2, /^under/).length > 2, 'he rolls through it without a sound');
  report.crunch = under.length + ' of ' + steps;
}

// ───── fish. They come to his lamp when he stands, and one can hear them go round; a blow drives them off
{
  const loop = () => [...Snd.held].find(h => h.name === 'fishRound' || (h.in && h.in.name === 'fishRound')),
    ring = () => Fish.swarms.some(s => s.schools.some(g => g.ring === 1 && dist2([g.x, 0, g.z], p.pos) < 2.5));
  let k = 0;
  while (!(ring() && loop()) && k++ < 60) {
    await E.go(1);
  }
  check(ring(), 'no fish came to his lamp');
  check(loop(), 'they circle his lamp without a sound');
  await E.go(2);
  const side = [];
  for (let i = 0; i < 16; i++) {
    side.push(Snd.hear(Snd.schoolAt, { reach: 3 }).pan);
    await E.go(0.5);
  }
  check(max(...side) - min(...side) > 0.12, 'they do not go round him: ' + side.map(s => s.toFixed(2)));
  const t0 = E.t;
  Fish.scare(p.pos, 9, 1);
  await E.go(0.5);
  check(since(t0, /^fishDart$/).length, 'they bolt without a sound');
  const n = since(t0, /^fishDart$/).length;
  check(n <= Fish.swarms.reduce((a, s) => a + s.schools.length, 0), 'a school bolts ' + n + ' times');
  report.fish = `came after ${k} s, ${n} schools bolted`;
}

// ───── a ray: a beat of its wings for each that is drawn
{
  const s = Fish.swarms.find(s => s.k.wings);
  check(s, 'no ray over the Shoal');
  const own = Snd.play_,
    beats = [];
  Snd.play_ = function (n, o) {
    if (n === 'rayBeat') beats.push(E.t);
    return own.call(this, n, o);
  };
  const turn0 = s.ph.map(v => v / TAU);
  s.p.set([p.pos[0], p.pos[1] + 5, p.pos[2]], 0);
  for (let i = 0; i < 80; i++) {
    // held over him, wherever it would rather be
    s.p.set([Snd.pos[0] + 2, Snd.pos[1] + 5, Snd.pos[2]], 0);
    s.p.set([Snd.pos[0] + 90, Snd.pos[1] + 5, Snd.pos[2]], 3);
    s.p.set([Snd.pos[0] + 90, Snd.pos[1] + 5, Snd.pos[2]], 6);
    await E.go(0.1);
  }
  Snd.play_ = own;
  const drawn = s.ph[0] / TAU - turn0[0];
  check(abs(beats.length - drawn) < 1.6, `it beats its wings ${drawn.toFixed(1)} times and is heard ${beats.length} times`);
  report.ray = `${beats.length} beats heard, ${drawn.toFixed(1)} drawn`;
}
check(!Snd.missed.size, 'missing: ' + [...Snd.missed]);
return report;

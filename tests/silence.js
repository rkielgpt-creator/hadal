// node tools/dry.mjs tests/silence.js --seed 112
// When it is over it is quiet. The real sound engine listens (tools/ear.js) while creatures are fought and felled: nothing goes on sounding for
// the dead, no drum is struck for nobody, a limb that was cut off lies still, steps a street away are silence, and a phone has every creature's
// sounds in time although it lets go of them again.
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
  report = {};
Input.read = () => ({ mag: 0, yaw: 0, run: false, heavyHeld: false, cx: 0, cy: 0, cxr: 0 });
Input.take = () => [];
// which packs were not there yet when something of theirs was to be played
const late = [];
{
  const need = Snd.need,
    play = Snd.play_;
  let asking = null;
  Snd.play_ = function (n, o) {
    const was = asking;
    asking = n;
    const s = play.call(this, n, o);
    asking = was;
    return s;
  };
  Snd.need = function (k) {
    if (asking && this.ix.packs[k] && !this.packs[k]) late.push(asking);
    return need.call(this, k);
  };
}
const here = () => [p.pos[0], p.pos[1], p.pos[2]];
const strike = (f, dmg) => f.hurt(dmg, 5, { p: f.core(), n: [0, 0, -1], v: [0, 0, 9], dir: [0, 0, 1], swing: [1, 0, 0], heavy: false, by: p, kind: 'slash' });
const since = t => E.log.filter(r => r.t >= t && r.end > r.t);

// ───── how far things carry
const loud = async (name, far) => {
  Snd.warm(name); // a bell stays folded until somebody wants one
  await E.go(0.1);
  const n = E.log.length;
  Snd.last = {};
  Snd.top = -60;
  Snd.play(name, { p: [Snd.pos[0], Snd.pos[1], Snd.pos[2] + far], keep: true, r: 1 });
  return E.log.length > n ? E.log[n].lv : -99;
};
check((await loud('stepStone', 4)) > -36, 'a step beside him cannot be heard');
check((await loud('stepStone', 27)) < -58, 'a step 27 metres away can be heard');
check((await loud('bell', 27)) > -30, 'a bell 27 metres away cannot be heard');

// ───── every creature: its sounds are there in time, it has one throat, and it is silent when it is dead
await G.travel('kelp', { land: true, seed: 112 });
await App.follow;
await E.go(1);
for (const f of G.foes) f.dormant = true;
report.creatures = {};
for (const id of Object.keys(Bestiary.defs)) {
  if (/abbess|hermit|ebb|tamsin/.test(id)) continue; // they belong to their own stages: tests/hermit.js, tests/ebb.js, tests/tamsin.js, tests/journey_shoal.js
  for (const q of Object.keys(Snd.packs)) if (/^(more_)?(foe|in)_/.test(q)) Snd.free(q);
  Snd.lookT = 0;
  const f = await G.spawnFoe(id, { x: p.pos[0] + 3, z: p.pos[2] + 3, yaw: PI, guest: true, trait: false, seed: 5 });
  check(f && f.core, 'no ' + id);
  p.inv = 1e9;
  await E.go(1.6); // it has been near for a moment
  late.length = 0;
  const t0 = E.t;
  f.dormant = false;
  if (f.rouse) f.rouse(true);
  let k = 0,
    mine = [];
  for (let n = 0; n < 16 && (n < 2 || !mine.length); n++) {
    await E.go(3, i => {
      p.hp = p.maxHp;
      if (i % 50 === 20 && !f.dead) {
        f.inv = 0;
        strike(f, 2 + (k++ % 3) * 8);
        f.hp = max(f.hp, 20);
      }
    });
    mine = since(t0).filter(r => r.p && dist2(r.p, f.pos) < 3 && CRY.test(ALIAS[r.name] || r.name) && !r.layer);
  }
  check(mine.length, id + ' has nothing to say');
  for (let i = 1; i < mine.length; i++) check(mine[i - 1].end - mine[i].t < 0.3, `${id} cries ${mine[i - 1].n} and ${mine[i].n} with one throat`);
  for (let i = 0; i < 40 && !f.dead; i++) {
    f.inv = 0;
    f.hp = 1;
    strike(f, 9999);
    await E.go(0.1);
  }
  check(f.dead, id + ' will not die');
  const t1 = E.t,
    over = clamp((f.lies || 0) + 4.5, 5, 8.5); // some take their time about it, and a hat has to land
  if (f.other && !f.other.dead) G.removeFoe(f.other.spot);
  await E.go(12);
  const on = since(t1 + over).filter(r => !r.music && !r.loop && r.name && r.p && dist2(r.p, f.pos) < 9 && dist2(r.p, p.pos) > 0.9 && !/^(sea|shoal|parish|kelp|vents|drip|near|slapFish|fish|ray)/.test(r.name));
  check(on.length < 3, `${id} is dead and ${on.map(r => r.name).join(', ')}`);
  check(!since(t1 + over).some(r => r.drum), 'the drums go on after ' + id);
  check(!late.length, `${id} asked for ${[...new Set(late)].join(', ')} before a phone had it`);
  report.creatures[id] = mine.length;
  G.removeFoe(f.spot);
  while (Debris.pieces.length) Debris.pieces.shift().free();
}

// ───── the music gives way to what is about to strike him, near him, and for a moment only
{
  const f = await G.spawnFoe('hound', { x: p.pos[0] + 2, z: p.pos[2] + 2, yaw: PI, guest: true, trait: false, seed: 5 }),
    mid = () => Snd.mid.into.gain.value; // how much of it goes through the filter that takes out its middle
  f.update = () => {}; // it says only what it is told to
  await E.go(3);
  check(mid() < 0.05, 'the music gives way to nothing');
  Snd.play('houndAtk', { p: f.pos });
  await E.go(0.15);
  check(mid() > 0.7, 'the music covers a hound about to bite');
  await E.go(2.5);
  check(mid() < 0.05, 'the music does not come back');
  G.put({ p: [p.pos[0] + 22, p.pos[1], p.pos[2]], yaw: 0 });
  Snd.pos = [f.pos[0] + 22, f.pos[1], f.pos[2]];
  Snd.play('houndAtk', { p: f.pos });
  await E.go(0.15);
  check(mid() < 0.05, 'the music gives way to a hound across the bay');
  // it draws breath, its cry is ordered for the moment when it bites, and it is struck before that: one throat
  Snd.pos = here();
  G.put({ p: [f.pos[0] - 2, p.pos[1], f.pos[2] - 2], yaw: 0 });
  await E.go(3);
  const t = E.t;
  Snd.play('houndWind', { p: f.pos });
  await E.go(0.06);
  Snd.play('houndAtk', { p: f.pos, top: 1 });
  await E.go(0.06);
  Snd.play('houndHurt', { p: f.pos });
  await E.go(1.5);
  const [wind, atk, hurt] = ['Wind', 'Atk', 'Hurt'].map(k => E.log.find(r => r.t >= t && r.name === 'hound' + k));
  check(wind && atk && hurt, 'the hound was not heard');
  check(wind.end < hurt.t + 0.3 && atk.end < hurt.t + 0.3, `a hound that is struck goes on breathing in for ${(wind.end - hurt.t).toFixed(2)} s`);
  G.put({ p: [f.pos[0] - 2, p.pos[1], f.pos[2] - 2], yaw: 0 });
  G.removeFoe(f.spot);
  await E.go(1);
}

// ───── the wall that a pause puts up stands in the way only while it is wanted, and what is faint does not wake a phone's echo
{
  const share = () => Snd.walls.map(w => [w.past.gain.value, w.into.gain.value]),
    open = () => share().every(([a, b]) => a > 0.99 && b < 0.001);
  await E.go(3);
  check(open(), 'he is behind a wall and nobody has paused: ' + share());
  Snd.pause(true);
  await E.go(0.6);
  check(share().every(([a, b]) => a < 0.001 && b > 0.99) && Snd.walls.every(w => w.f.frequency.value < 600), 'a pause is not behind a wall: ' + share());
  Snd.pause(false);
  await E.go(5);
  check(open(), 'the wall stays when the pause is over: ' + share());
  const seen = [0, 0];
  for (const n of Snd.vary.stepStone) if (!Snd.buf[n] && Snd.folded[n]) await Snd.folded[n](); // (a phone keeps one of them open, and here a dozen are wanted at once)
  for (let far = 3; far < 26; far += 2) {
    Snd.last = {};
    Snd.top = -60;
    const s = Snd.play_('stepStone', { p: [Snd.pos[0], Snd.pos[1], Snd.pos[2] + far], keep: true, r: 1 }),
      lv = s ? [...Snd.live].pop().lv : -99;
    if (!s) continue;
    seen[+(lv > -40)]++;
    check(E.level(s).wet > -90 === lv > -40, `a step of ${lv.toFixed(0)} dB ${lv > -40 ? 'has no echo' : 'wakes the echo'}`);
  }
  check(seen[0] && seen[1], 'no step was near enough, or none far enough');
}

// ───── the drums hold still when they are turned down, and end with the fight
Snd.music('explore');
Snd.vol('music', 0);
let t = E.t;
await E.go(8, () => Snd.heat(0.9));
let beats = E.log.filter(r => r.drum && r.t > t + 1 && r.t < E.t);
check(beats.length > 6, 'there was no fight to listen to');
check(beats.every(r => r.lv < -80), 'drums can be heard with the music turned down');
Snd.vol('music', 1);
await E.go(1, () => Snd.heat(0.9));
Snd.boss('ebb', 'start');
await E.go(2);
Snd.boss('ebb', 'phase'); // ten seconds of strokes are laid out at once
await E.go(3);
check(E.log.some(r => r.drum && r.t > E.t + 2), 'nothing is laid out ahead');
Snd.boss('ebb', 'end');
check(!since(E.t + 0.4).some(r => r.drum), 'the drums outlive the saint');
await E.go(1.5, () => (Snd.hot = 0.9));
t = E.t;
Snd.music('explore');
Snd.track = 'explore';
Snd.told = null;
await E.go(4);
check(!since(t).some(r => r.drum), 'an ordinary fight is struck up over a fallen keeper');

// ───── what was cut off lies still
const parts = [];
for (const id of ['chorister', 'gleaner', 'widow', 'hound']) {
  const f = await G.spawnFoe(id, { x: p.pos[0] + 2, z: p.pos[2] + 2, yaw: 1, guest: true, trait: false, seed: 9 });
  await E.go(0.4);
  for (const q of Wounds.defs[id].parts || []) if (Wounds.sever(f, q.id)) parts.push({ ...Debris.pieces[Debris.pieces.length - 1] });
  G.removeFoe(f.spot);
}
const height = World.height,
  solids = World.solids;
World.solids = [];
let secs = 0,
  knocks = 0,
  most = 0;
for (let i = 0; i < 400; i++) {
  const tilt = (i % 4) * 0.09,
    q = Object.assign(Object.create(BodyPiece.prototype), parts[i % parts.length], {
      x: [0, rnd(0.4, 1.4), 0],
      v: [rnd(-2, 2), rnd(0, 2), rnd(-2, 2)],
      w: [rnd(-6, 6), rnd(-6, 6), rnd(-6, 6)],
      q: [0, 0, 0, 1],
      ...{ t: 0, kt: -1, rest: 0, still_: 0, said: 0, lookT: 0, lay: null, lain: true, sunk: false, wetT: 0, life: 99, tree: null, act: {} },
      pose() {},
    });
  World.height = x => 5 + x * tilt;
  const n = E.log.length;
  while (q.rest <= 0.4 && q.t < 20) {
    q.step(1 / 60);
    E.t += 1 / 60;
  }
  check(q.t < 20, 'a severed part never lies still');
  const heard = E.log.length - n;
  secs += q.t;
  knocks += heard;
  most = max(most, heard);
}
World.height = height;
World.solids = solids;
check(most < 12, `one severed part knocked ${most} times`);
report.limbs = { rest: +(secs / 400).toFixed(1) + ' s', knocks: +(knocks / 400).toFixed(1), most };

// ───── he is somewhere else: what had a place there is not heard here
Snd.play('bell', { p: here(), keep: true });
Snd.play('kindle', {});
await E.go(0.2);
await G.travel('parish', { land: true, seed: 112 });
await E.go(1.8);
check(!E.now().some(q => q.rec.name === 'bell' && max(q.lv, q.wet) > -55), 'the bell came with him');

// ───── every room answers in its own way, and what hangs in the air of one is left behind in the next
for (let r = World.realm, i = 0; r.front() && i < 60; i++) if (!r.decide(...r.front())) break;
const rooms = World.nodes.filter(n => n.r && Snd.hangs(Snd.airOf(n))),
  far = n => rooms.find(m => Snd.airOf(m) !== Snd.airOf(n) && hypot(m.x - n.x, m.z - n.z) > 70),
  one = rooms.find(far);
report.airs = [];
for (const n of [one, far(one), one]) {
  await World.settle([n.x, n.y, n.z], false);
  G.put({ p: [n.x, World.height(n.x, n.z), n.z], yaw: n.yaw });
  for (const f of G.foes) f.dormant = true;
  await E.go(4);
  const kind = Snd.airOf(n),
    hung = E.now().filter(q => /Air[A-Z]/.test(q.rec.n) && q.lv > -60);
  check(Snd.air === kind, `${n.tpl} should be ${kind} and is ${Snd.air}`);
  check(Snd.hall.outs.size === 1, Snd.hall.outs.size + ' rooms answer at once');
  check(hung.length && hung.every(q => q.rec.n === Snd.hangs(kind)), `in ${n.tpl} hangs ${hung.map(q => q.rec.n)}`);
  report.airs.push(n.tpl + ': ' + kind);
}
check(![...E.lost].length, 'nothing is called ' + [...E.lost].join(', '));
return report;

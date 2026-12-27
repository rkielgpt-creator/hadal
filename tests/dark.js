// node tools/dry.mjs tests/dark.js --seed 112
// The lantern covered. A tap of its button flares as it always did, and held it covers the light instead. In the dark he is seen late, from the front less than
// half as far, unless a lamp shines on him or he runs. His first strike out of it staggers whoever had not noticed him, and only then. He can slip away from a
// fight, and what lost him goes to look where it saw him last. A noise draws them, the lantern thrown open blinds them, and a strike, a blow or a drink brings
// it out. The light in the water shows only then.
// And what comes out in the dark: the same jellyfish in the same place every time, up when it is dark and down when it is not. They gather round him when he
// stands still. A grown one is one drink, once until he rests. They take fright when he runs, all of them, foes come to look, and after a while they are back.
const check = (ok, why) => {
  if (!ok) throw Error((G.region || 'boot') + ': ' + why);
};
window.STRICT = true;
await boot();
Work.ms = 100;
UI.start(true, 0, 112);
step(510);
G.pause = async () => {};
const p = G.player,
  I = { mag: 0, yaw: 0, run: false, heavyHeld: false, castHeld: false, flareHeld: false, cx: 0, cy: 0, cxr: 0 },
  out = {},
  told = { dark: [], ambush: [], lost: [], dazzled: [], fright: [], caught: [] };
Input.read = () => ({ ...I });
Input.take = () => [];
for (const k in told) Bus.on(k, e => told[k].push(e));
const go = async room => {
  const region = room.split('.')[0];
  if (G.region !== region) check(await G.travel(region, { land: true, seed: 112 }), 'no way there');
  await App.follow;
  step(16);
  check((await World.jump(room, 112)) !== false, 'no ' + room);
  await App.follow;
  step(40);
  G.clearFoes();
};
const spawn = async (id, x, z, yaw, o = {}) => {
  let f = null;
  G.spawnFoe(id, { x, z, yaw, seed: 5, trait: false, guest: true, ...o }).then(q => (f = q));
  for (let i = 0; i < 3000 && !f; i++) {
    G.serve && G.serve();
    await new Promise(r => setTimeout(r, 4));
  }
  if (f.dormant && f.wake) f.wake();
  f.hp = f.maxHp = 400;
  return f;
};
const put = (x, z, yaw) => {
  p.reset([x, World.height(x, z), z], yaw);
  Object.assign(p, { st: 100, hp: p.maxHp, lock: null, inv: 0, dead: false });
  G.cam.yaw = yaw;
};
const fresh = () => {
  G.clearFoes();
  Dark.on = false;
  Object.assign(I, { mag: 0, run: false, flareHeld: false });
  step(50);
  for (const k in told) told[k].length = 0;
};
const cover = () => {
  Dark.cover(p);
  step(60);
};
const still = f => (f.calm = function () { this.want.x = this.want.z = this.want.turn = 0; });

await go('shoal.choir');
const at = p.pos.slice();

// ───── the button
{
  fresh();
  let flared = 0;
  const pulse = G.flarePulse;
  G.flarePulse = function (q, r) {
    flared = r;
    return pulse.apply(this, arguments);
  };
  p.press('flare');
  let n = 0;
  while (!flared && n < 60) step(1), n++;
  check(n < 9 && !Dark.on, 'a tap no longer raises the lantern at once: ' + n + ' frames');
  const plain = flared;
  step(80);
  // held, with nobody about: no flash, and it is covered in a quarter of a second
  flared = 0;
  I.flareHeld = true;
  p.press('flare');
  n = 0;
  while (!Dark.on && n < 60) step(1), n++;
  check(Dark.on && n < 18 && !flared, `held, it covers the lantern after ${n} frames, flash ${flared}`);
  I.flareHeld = false;
  step(90);
  check(p.lampK < 0.1 && Dark.k > 0.95 && R.lights[0].c[0] < 0.3, 'his light is still seen: ' + p.lampK.toFixed(2));
  // it is slow going, and quick if he runs
  I.mag = 1;
  step(60);
  const creep = p.sp;
  I.run = true;
  step(60);
  check(creep < 2.8 && p.sp > 4.5, `he creeps at ${creep.toFixed(1)} and runs at ${p.sp.toFixed(1)}`);
  Object.assign(I, { mag: 0, run: false });
  step(40);
  // and once more: it is flung open, brighter than ever
  p.press('flare');
  step(12);
  check(!Dark.on && flared > plain * 1.2, `raised out of the dark it reaches ${flared.toFixed(1)}, ${plain.toFixed(1)} otherwise`);
  step(60);
  check(p.lampK > 0.9, 'the lantern stays dim');
  // in a fight the flash comes first, and the cape after it
  const f = still(await spawn('chorister', at[0], at[2], 0)) && G.foes[0];
  put(at[0], at[2] - 5, 0);
  f.rouse(true);
  f.think = () => {};
  flared = 0;
  I.flareHeld = true;
  p.press('flare');
  step(40);
  check(flared && Dark.on, 'in a fight the button parries first and covers after');
  G.flarePulse = pulse;
  out.button = { plain: +plain.toFixed(1), creep: +creep.toFixed(1) };
}

// ───── what brings it out
{
  const by = {};
  for (const [k, does] of Object.entries({
    strike: () => p.press('atk'),
    drink: () => ((p.hp = 40), p.press('heal')),
    hurt: () => ((p.inv = 0), p.takeHit({ kind: 'light', from: vadd(p.pos, [1, 1, 0]), dmg: 8, parry: false })),
    anchor: () => p.press('cast'),
  })) {
    fresh();
    put(at[0], at[2], 0);
    cover();
    check(Dark.on, 'it is not covered');
    does();
    let n = 0;
    while (Dark.on && n < 90) step(1), n++;
    check(!Dark.on, k + ' does not uncover the lantern');
    by[k] = n;
    step(70);
    p.cast.drop();
  }
  // a strike comes out of the dark: the light only a moment before the blade
  check(by.strike >= HC.L1.win[0][0] * 60 - 6, 'the light warns them of a strike: ' + by.strike);
  // walking, rolling and shoving off do not
  fresh();
  cover();
  I.mag = 1;
  p.press('roll');
  step(60);
  check(Dark.on, 'a roll uncovers it');
  out.uncovers = by;
}

// ───── what they notice
{
  let starts = 0; // how far off he was when it first pricked up its ears
  const near = async (id, a, mode, lamp) => {
    fresh();
    const f = await spawn(id, at[0], at[2], 0);
    still(f);
    const y = f.yaw + a;
    put(f.pos[0] + sin(y) * 12, f.pos[2] + cos(y) * 12, y + PI);
    if (mode !== 'lit') cover();
    if (lamp) lamp(f, y);
    Object.assign(I, { mag: mode === 'lit' ? 0.54 : 1, run: mode === 'run' });
    starts = 0;
    for (let n = 0; n < 900 && !f.roused && dist2(p.pos, f.pos) > f.r + p.r + 0.35; n++) {
      I.yaw = yawOf(p.pos, f.pos);
      step(1);
      if (!starts && f.state === 'wary') starts = dist2(p.pos, f.pos);
    }
    Object.assign(I, { mag: 0, run: false });
    return f.roused ? dist2(p.pos, f.pos) : 0;
  };
  const seen = {};
  for (const id of ['chorister', 'hollow', 'hound']) {
    const lit = await near(id, 0, 'lit'),
      dark = await near(id, 0, 'dark'),
      crept = starts,
      run = await near(id, 0, 'run'),
      ran = starts,
      behind = await near(id, PI, 'dark');
    check(lit > 7, `${id} sees his light at ${lit.toFixed(1)}`);
    check(dark > 1.4 && dark < lit * (id === 'hound' ? 0.65 : 0.5), `${id} sees him in the dark at ${dark.toFixed(1)}, and at ${lit.toFixed(1)} in the light`);
    check(ran > crept + 1, `${id} hears him run at ${ran.toFixed(1)}, and creep at ${crept.toFixed(1)}`);
    check(!behind, `${id} hears him creep up behind it at ${behind.toFixed(1)}`);
    seen[id] = [lit, dark, run].map(v => +v.toFixed(1));
  }
  // right before it, and he does not move: it cannot tell him from the ground. A step, and it can
  fresh();
  const f = await spawn('chorister', at[0], at[2], 0),
    { sense } = f.mind;
  still(f);
  f.mind.sense = () => 0;
  put(at[0], at[2] + 4.2, PI);
  cover();
  f.mind.sense = sense;
  step(300);
  check(!f.roused && f.mind.alert < 0.1, 'he stands still, and it sees him all the same: ' + f.mind.alert.toFixed(2));
  Object.assign(I, { mag: 1, yaw: PI / 2 });
  step(20);
  I.yaw = -PI / 2;
  step(20);
  I.mag = 0;
  check(f.mind.alert > 0.32, 'he walks up and down before its eyes, and it does not see him: ' + f.mind.alert.toFixed(2));
  // somebody else's lamp shows him as well
  let lamp = null;
  const under = await near('chorister', 0, 'dark', (f, y) => (lamp = G.addLamp({ p: [f.pos[0] + sin(y) * 5, f.pos[1] + 2, f.pos[2] + cos(y) * 5], c: [4, 3, 2], r: 9 })));
  if (lamp) lamp.remove();
  check(under > seen.chorister[1] + 1, `he walks under a lamp and is seen at ${under.toFixed(1)}`);
  seen.lamp = +under.toFixed(1);
  out.seen = seen;
}

// ───── the first strike
{
  const strike = async (id, dark) => {
    fresh();
    const f = await spawn(id, at[0], at[2], 0);
    still(f);
    f.mind.sense = () => 0;
    put(f.pos[0], f.pos[2] - f.r - 1.25, 0);
    if (dark) cover();
    p.press(id === 'hound' ? 'heavy' : 'atk');
    let n = 0;
    while (n++ < 80 && f.hp === f.maxHp && !f.dead) step(1);
    step(2);
    return f;
  };
  let f = await strike('chorister', true);
  check(f.open > 0 && told.ambush.length === 1 && f.roused, 'a strike out of the dark does not stagger a Chorister');
  check(!Dark.on, 'and he is still in the dark');
  step(26);
  p.press('atk');
  step(20);
  check(p.clip && p.clip.ripo, 'the finishing blow does not follow: ' + p.state);
  f = await strike('chorister', false);
  check(!(f.open > 0) && !told.ambush.length, 'it staggers by lantern light as well');
  f = await strike('penitent', true);
  check(!(f.open > 0) && f.stance > f.stanceMax * 0.6 && told.ambush.length, `a great one is staggered at once, or not shaken: ${(f.stance / f.stanceMax).toFixed(2)}`);
  // one that knows of him is not surprised
  fresh();
  f = await spawn('chorister', at[0], at[2], 0);
  f.rouse(true);
  f.think = () => {};
  put(f.pos[0], f.pos[2] - f.r - 1.25, 0);
  cover();
  p.press('atk');
  step(40);
  check(!told.ambush.length, 'he surprises one that is looking at him');
}

// ───── one that lies in wait
{
  const out_ = async (dark, run) => {
    fresh();
    put(at[0], at[2] - 9.5, 0);
    let f = null;
    G.spawnFoe('chorister', { x: at[0], z: at[2], yaw: PI, seed: 5, trait: false, guest: true, sleep: true, trig: 8 }).then(q => (f = q));
    for (let i = 0; i < 3000 && !f; i++) {
      G.serve && G.serve();
      await new Promise(r => setTimeout(r, 4));
    }
    check(f.dormant, 'it does not lie in wait');
    if (dark) cover();
    Object.assign(I, { mag: dark ? 1 : 0.54, yaw: 0, run });
    for (let i = 0; i < 700 && f.dormant; i++) {
      I.yaw = yawOf(p.pos, f.pos);
      step(1);
    }
    check(!f.dormant, `it does not come out at all, with him ${dist2(f.pos, p.pos).toFixed(1)} metres off`);
    Object.assign(I, { mag: 0, run: false });
    return [f, dist2(f.pos, p.pos)];
  };
  const [a, lit] = await out_(false),
    [b, dark] = await out_(true),
    unsure = !b.roused && !!b.mind.hunt;
  check(lit > 7.5 && a.roused, 'by lantern light it comes out at ' + lit.toFixed(1));
  check(dark < 3.2 && dark > 2.2, 'in the dark it comes out at ' + dark.toFixed(1));
  check(unsure, 'it comes out of hiding, and knows at once where he is');
  for (let i = 0; i < 400 && b.state === 'emerge'; i++) step(1);
  check(/wary|notice|fight/.test(b.state), 'and then it does not look for him: ' + b.state);
  const [c, ran] = await out_(true, true);
  check(ran > 5 && c.roused, 'he runs, and it comes out at ' + ran.toFixed(1));
  out.wait = [lit, dark, ran].map(v => +v.toFixed(1));
}

// ───── slipping away
{
  fresh();
  const f = await spawn('chorister', at[0], at[2], 0);
  put(at[0], at[2] - 6, 0);
  f.rouse(true);
  step(20);
  Dark.cover(p);
  let lost = 0, back = 0, looks = 0;
  for (let i = 0; i < 1500; i++) {
    p.st = 100;
    p.inv = 1; // a blow would uncover the lantern, and that is not the question here
    I.yaw = yawOf(f.pos, p.pos) + 0.3;
    Object.assign(I, { mag: i > 260 ? 0 : 1, run: i < 200 });
    step(1);
    if (told.lost.length && !lost) lost = i;
    if (lost && f.state === 'wary') looks++;
    if (lost && !f.roused && f.state === 'calm' && !back) back = i;
  }
  check(lost > 60 && lost < 700, 'it never loses him: ' + lost);
  check(looks > 120, 'it does not go to look for him');
  check(back || f.roused, 'it goes on looking for ever');
  out.lost = { after: lost, gives_up: back };
  // a keeper does not lose anybody
  const m = { f: { keeper: true, roused: true }, d: 20, dim: 0 };
  check(!Dark.lost(m, 9), 'a keeper loses him');
}

// ───── a noise, and the light in their eyes
{
  fresh();
  const f = await spawn('chorister', at[0], at[2], 0);
  put(at[0], at[2] - 9, 0);
  cover();
  const q = [at[0] + 4, 0, at[2] - 5];
  q[1] = World.height(q[0], q[2]);
  Dark.noise(q);
  let least = 99;
  for (let i = 0; i < 600; i++) {
    step(1);
    least = min(least, dist2(f.pos, q));
  }
  check(least < 1.6, 'nobody goes to see what the noise was: ' + least.toFixed(1));
  // something of theirs that he breaks where it stands is heard as well, and what one of them breaks is not
  for (const by of [p, f]) {
    fresh();
    const h = await spawn('chorister', at[0], at[2], 0);
    still(h);
    put(at[0], at[2] - 9, 0);
    cover();
    Bus.emit('broken', { thing: { p: q }, id: 'jar', p: q, by });
    check((h.state === 'wary') === (by === p), `what ${by === p ? 'he' : 'a foe'} breaks: it is ${h.state}`);
  }
  fresh();
  const g = await spawn('chorister', at[0], at[2], 0);
  still(g);
  g.mind.sense = () => 0;
  put(at[0], at[2] + 3.4, PI);
  cover();
  step(60);
  p.press('flare');
  step(14);
  check(told.dazzled.length === 1 && /reel|hit|stagger/.test(g.state), 'the lantern does not blind it: ' + g.state);
}

// ───── the light in the water shows in the dark alone
{
  fresh();
  Stir.head = [0, 0];
  I.mag = 1;
  I.run = true;
  step(60);
  check(!Stir.head[0] && !Stir.head[1], 'the water sparkles in the light');
  cover();
  step(60);
  check(Stir.head[0] > 8 && Stir.head[1] > 4, 'he runs in the dark and leaves no light behind: ' + Stir.head);
  Object.assign(I, { mag: 0, run: false });
  step(90);
  const n = Stir.head.slice();
  Impact.land(vadd(p.pos, [2, 0, 2]), 3);
  check(Stir.head[0] >= n[0] + 3 && Stir.head[1] > n[1], 'something heavy lands in the dark, and the water shows nothing');
  Object.assign(I, { mag: 0, run: false });
}

// ───── what comes out in the dark
for (const room of ['shoal.choir', 'kelp.nursery']) {
  await go(room);
  fresh();
  const n = [...World.live.values()].map(L => L.n).find(n => n.tpl === room),
    was = Wild.of;
  Wild.of = m => m === n;
  const lay = () => {
    Wild.all.length = 0;
    const off = [];
    Wild.place(n, off);
    return off;
  };
  lay();
  const band = Wild.all[0];
  check(band, 'no place for them in ' + room);
  const homes = JSON.stringify(band.list.map(j => j.home));
  lay();
  check(JSON.stringify(Wild.all[0].list.map(j => j.home)) === homes, 'they are somewhere else the second time');
  const L = Wild.all[0].list,
    j = L[0];
  check(L.length >= 3 && j.ripe, 'too few of them: ' + L.length);
  for (const q of L) check(World.walk(q.home[0], q.home[2]) < 0, 'one lies where nobody can go');
  // three metres off, and a light: they stay shut
  put(j.home[0] + 2.6, j.home[2] + 1, 0);
  step(200);
  check(L.every(q => q.state === 'shut') && !G.useA, 'they come out in the light');
  check(Wild.beside(), 'he is not told of them');
  cover();
  let up = 0;
  for (let i = 0; i < 900 && !up; i++) {
    step(1);
    if (L.every(q => q.state === 'swim')) up = i;
  }
  check(up, 'they do not come out: ' + L.map(q => q.state));
  // they gather round one who stands still, and none of them through the ground
  let took = 0;
  for (let i = 0; i < 2400 && !took; i++) {
    step(1);
    for (const q of L) check(q.p[1] > World.height(q.p[0], q.p[2]) && [...q.p, ...q.up].every(Number.isFinite), 'one swims through the ground');
    if (G.useA === 'Catch the jellyfish') took = i + 1;
  }
  check(took, 'none comes within reach');
  p.flask = 1;
  G.use();
  step(100);
  check(p.flask === 2 && told.caught.length === 1 && !Dark.on, `caught, and he has ${p.flask} drinks`);
  check(!Wild.all[0].list.includes(told.caught[0].j), 'it is still there');
  step(200);
  check(Wild.all[0].list.every(q => q.state === 'shut'), 'the others do not hide from the light');
  // it is back when he has rested, and not before
  Wild.fill(Wild.all[0]);
  check(!Wild.all[0].list.some(q => q.key === told.caught[0].j.key), 'he can catch it again at once');
  Bus.emit('respawn', {});
  check(Wild.all[0].list.some(q => q.key === told.caught[0].j.key), 'it never comes back');
  // fright: he runs, all of them flash, and somebody comes to look
  const M = Wild.all[0].list,
    f = await spawn('chorister', j.home[0] + 9, j.home[2], 0);
  still(f);
  f.mind.sense = () => 0; // it may only come because of the flash
  put(M[0].home[0] + 2, M[0].home[2], -PI / 2);
  cover();
  for (let i = 0; i < 700 && !M.every(q => q.state === 'swim'); i++) step(1);
  told.fright.length = 0;
  p.press('roll');
  step(110);
  check(told.fright.length === 1 && M.every(q => q.state === 'flee' || q.state === 'dive'), 'nothing frightens them: ' + M.map(q => q.state));
  check(f.state !== 'calm', 'nobody comes to see what flashed');
  G.clearFoes();
  Dark.on = true;
  step(200);
  check(M.every(q => q.state === 'shut'), 'they stay out after a fright');
  let again = 0;
  for (let i = 0; i < 1200 && !again; i++) {
    step(1);
    if (M.some(q => q.state === 'swim')) again = i;
  }
  check(again, 'they never come out again');
  out[room] = { band: L.length, up, near: took, again };
  Wild.of = was;
  Dark.on = false;
}

// ───── he drowns in the dark, and wakes up with his lantern lit
fresh();
cover();
p.hp = 1;
p.inv = 0;
p.takeHit({ kind: 'heavy', from: vadd(p.pos, [1, 1, 0]), dmg: 50, parry: false });
step(6);
check(p.dead && !Dark.on, 'the cape stays where it was when he drowns');
step(60);
await G.respawn();
step(200);
check(!p.dead && !Dark.on && p.lampK > 0.8 && Dark.k < 0.1, 'he wakes up in the dark: ' + p.lampK.toFixed(2));
return out;

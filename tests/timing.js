// node tools/dry.mjs tests/timing.js --seed 112
// What is seen and what is heard of it are one thing. The real sound engine listens (tools/ear.js): a weapon is loudest while it can land, a cry is
// loudest just before the blow it belongs to, a blow that never comes is not heard, and a body thuds when it meets the floor.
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
  E = await ear({ lean: false }),
  report = {};
Input.read = () => ({ mag: 0, yaw: 0, run: false, heavyHeld: false, cx: 0, cy: 0, cxr: 0 });
Input.take = () => [];
p.inv = 1e9;
await G.travel('kelp', { land: true, seed: 112 });
await App.follow;
await E.go(1);
for (const f of G.foes) f.dormant = true;

// Nothing can be heard in what the listener plays, so every take is said to be loudest after two fifths of it, or a fifth of a second
const peak = b => min(0.2, b.duration * 0.4),
  CRIES = /(Atk|Heavy)$/,
  SWISH = /[Ss]wing|Whip$|Bite$|Sway$|Whirl$/;
Snd.topOf = s => peak(s.b);
const loudest = r => r.t + (peak(r.src.buffer) - r.off) / r.rate,
  since = n => E.log.slice(n).filter(r => !r.layer && r.name);
const alive = () => (p.hp = p.maxHp);
// plays on for a second. How many decibels under what they began with are the sounds that pass w, at the moment when they should have been loudest?
const lets = async (n, w) => {
  const seen = new Map();
  await E.go(1, () => {
    alive();
    for (const r of since(n))
      if (w(r) && !seen.has(r) && E.t >= loudest(r)) seen.set(r, r.end <= E.t ? 99 : r.lv - max(...Object.values(E.level(r.src))));
  });
  return seen;
};
const comes = async (id, part) => {
  const f = await G.spawnFoe(id, { x: p.pos[0] + 2.4, z: p.pos[2] + 2.4, yaw: PI, guest: true, trait: false, seed: 4, part });
  check(f, 'no ' + id);
  f.dormant = false;
  await E.go(2, alive);
  if (f.rouse) f.rouse(true);
  await E.go(1.5, alive);
  return f;
};
const facing = f => {
  G.put({ p: [f.pos[0] - 2.2, World.height(f.pos[0] - 2.2, f.pos[2]), f.pos[2]], yaw: 0 });
  f.yaw = yawOf(f.pos, p.pos);
  f.hp = f.maxHp;
};
// it does this, and thinks no further
const does = async (f, name, o, until) => {
  const think = f.mind.think,
    m = f.moves[name];
  f.mind.think = () => {};
  facing(f);
  const n = E.log.length;
  f.perform(name, o);
  const t0 = E.t;
  let blow = null,
    last = null;
  await E.go(min(6, m.dur + 1), () => {
    alive();
    if (f.clip !== m || f.state !== 'attack') return false;
    if (blow === null && f.ct >= m.hit[0][0]) blow = E.t - t0;
    if (last === null && f.ct >= m.hit[0][1]) last = E.t - t0;
    if (until && until(E.t - t0)) return false;
  });
  f.mind.think = think;
  if (blow === null) return { L: since(n), blow: null };
  return { L: since(n), blow: blow + t0, last: (last === null ? blow + m.hit[0][1] - m.hit[0][0] : last) + t0 };
};

// ───── every creature, every move that is a blow
report.blows = {};
for (const [id, part] of [
  ...Object.keys(Bestiary.defs)
    .filter(id => id !== 'sisters')
    .map(id => [id]),
  ['sisters', 'treble'],
  ['sisters', 'bass'],
]) {
  if (/abbess|hermit|ebb|tamsin/.test(id)) continue; // keepers: below, and tests/hermit.js, tests/ebb.js, tests/tamsin.js
  const f = await comes(id, part);
  let n = 0,
    cries = 0;
  for (const name of Object.keys(f.moves)) {
    const m = f.moves[name];
    if (!m || !m.hit || !m.hit.length || !m.use || m.swing === false || m.edge === false) continue;
    if (id === 'mourner' && m.use.when && !m.use.when(f.mind)) continue; // on its oars, or off them
    const { L, blow, last } = await does(f, name, { sure: true });
    if (blow === null) continue;
    const near = r => r.p && dist2(r.p, f.pos) < 4,
      own = r => r.name === m.swing || SWISH.test(r.name), // what this weapon sounds like. The hound's is a bark
      s = L.filter(r => near(r) && own(r)),
      c = L.filter(r => near(r) && !own(r) && CRIES.test(ALIAS[r.name] || r.name) && r.t < last + 0.1);
    if (s.length) {
      const off = min(...s.map(r => (loudest(r) < blow ? blow - loudest(r) : max(0, loudest(r) - last))));
      check(off < 0.12, `${id} ${name}: its weapon is heard ${off.toFixed(2)} s away from the blow`);
      n++;
    }
    if (c.length) {
      const off = min(...c.map(r => abs(loudest(r) - blow + 0.05)));
      check(off < 0.11, `${id} ${name}: it cries out ${off.toFixed(2)} s away from the blow`);
      cries++;
    }
    if (f.state === 'attack') f.ready(1);
    await E.go(0.3, alive);
  }
  report.blows[part ? f.name : id] = [n, cries];
  G.removeFoe(f.spot || f);
  await E.go(0.2);
}
check(Object.values(report.blows).reduce((a, b) => a + b[0], 0) > 30, 'too few blows were heard: ' + JSON.stringify(report.blows));
check(Object.values(report.blows).reduce((a, b) => a + b[1], 0) > 30, 'too few cries were heard: ' + JSON.stringify(report.blows));

// ───── blows that never come
{
  const f = await comes('chorister'),
    name = Object.keys(f.moves).find(n => f.moves[n].use && f.moves[n].swing !== false && f.moves[n].hit && f.moves[n].hit[0][0] > 0.7),
    m = f.moves[name];
  check(name, 'the chorister has no slow blow');
  const his = r => r.p && dist2(r.p, f.pos) < 4 && (SWISH.test(r.name) || CRIES.test(ALIAS[r.name] || r.name));
  // broken off a moment before it lands
  let n = E.log.length;
  await does(f, name, { sure: true, wind: 1, hold: 0 }, () => {
    if (f.until(m.hit[0][0]) > 0.2) return false;
    f.breakOpen(2);
    return true;
  });
  const off = await lets(n, his);
  check(off.size > 1, `${name} was broken off too soon to have been heard at all`);
  for (const [r, k] of off) check(k > 15, `${name} was broken off, and ${r.n} is heard all the same`);
  // it thinks better of it, and strikes nothing instead
  f.ready(1);
  await E.go(0.5, alive);
  m.feint = m.feint || {};
  f.mind.turnInto = () => null;
  f.mind.think = () => {};
  n = E.log.length;
  facing(f);
  f.perform(name, { sure: true, wind: 1, hold: 0 });
  f.feint = true;
  for (const [r, k] of await lets(n, his)) check(k > 15, `a feint, and ${r.n} is heard all the same`);
  report.never = name;
  G.removeFoe(f.spot || f);
  await E.go(0.2);
}

// ───── bodies. Clips say when they come down, and with what sound
report.down = {};
for (const id of Object.keys(Bestiary.defs)) {
  if (/abbess|hermit|ebb|tamsin|sisters|mourner/.test(id)) continue;
  const f = await comes(id);
  for (const state of ['open', 'die']) {
    const m = f.moves[state];
    if (!m || !m.lands) continue;
    const n = E.log.length;
    if (state === 'open') f.breakOpen(3);
    else f.die({ p: f.core(), dir: [0, 0, 1] });
    if (f.clip !== m) continue; // it falls some other way
    const when = m.lands.map(() => null);
    await E.go(m.dur + 0.6, () => {
      alive();
      if (f.clip === m) m.lands.forEach(([t], i) => when[i] === null && f.ct >= t && (when[i] = E.t));
    });
    m.lands.forEach(([t, , snd], i) => {
      if (f.gone && when[i] === null) return; // it went over an edge, or into the deep
      const r = since(n).find(r => r.name === snd);
      check(when[i] !== null && r, `${id} comes down (${state}) and ${snd} is not heard`);
      check(abs(r.t - when[i]) < 0.05, `${id} comes down (${state}) ${(r.t - when[i]).toFixed(2)} s away from ${snd}`);
    });
    report.down[id + ' ' + state] = m.lands.length;
    if (state === 'open') {
      f.open = 0;
      f.ready(1);
      await E.go(0.5, alive);
    }
  }
  G.removeFoe(f.spot || f);
  await E.go(0.2);
}
check(Object.keys(report.down).length > 6, 'too few came down: ' + Object.keys(report.down));

// ───── what is heard of a fall before it ends has to end with it: the Stilt Mourner and Saint Ebb
const felt = [],
  shake = G.shake;
G.shake = function (k) {
  felt.push([E.t, k]);
  return shake.apply(this, arguments);
};
const falls = async (id, snd) => {
  const f = id === 'ebb' ? await G.spawnFoe(id, { x: p.pos[0] + 2, z: p.pos[2] + 7, yaw: PI, guest: true, trait: false, seed: 5 }) : await comes(id);
  await E.go(1, alive);
  // a Mourner that has just tripped over its own crutches has to get up first
  if (id === 'mourner') await E.go(9, () => (alive(), !f.up));
  const n = E.log.length;
  felt.length = 0;
  if (id === 'ebb') f.die();
  else f.comeDown(1, 0);
  await E.go(4.5, alive);
  const r = since(n).find(r => r.name === snd);
  check(r, id + ' falls and nothing is heard of it');
  check(felt.length, id + ' falls and the floor does not feel it');
  // that is when the floor feels the most of it
  const at = felt.reduce((a, b) => (b[1] >= a[1] ? b : a))[0];
  check(abs(loudest(r) - at) < 0.12, `${id} is down at ${at.toFixed(2)}, and heard at ${loudest(r).toFixed(2)}`);
  report.down[id] = +(loudest(r) - at).toFixed(3);
  G.removeFoe(f.spot || f);
  await E.go(0.3);
};
await falls('mourner', 'mournerFall');
await falls('ebb', 'ebbFall');
G.shake = shake;

// ───── after a hard blow the game stands still, after a great one it goes slowly: Snd.real() has to know how long that will take
{
  const passes = async () => {
    // how long until the game is half a second further
    const t = E.t,
      g = G.time;
    await E.go(3, () => (alive(), G.time - g < 0.5));
    return E.t - t;
  };
  await E.go(2, alive);
  for (const [what, f] of [
    ['nothing', () => {}],
    ['a hard blow', () => G.hitstop(0.12)],
    ['a great one', () => G.slowmo(0.35, 0.5)],
    ['both', () => (G.hitstop(0.1), G.slowmo(0.4, 0.4))],
  ]) {
    f();
    const said = Snd.real(0.5),
      took = await passes();
    check(abs(said - took) < 0.05, `half a second of the game after ${what} takes ${took.toFixed(2)} s, and the sounds were told ${said.toFixed(2)}`);
    await E.go(2, alive);
  }
}

// ───── two keepers, each for a while: the Abbess's word falls with her blow, and Saint Ebb's arms are heard coming
G.clearFoes();
World.height = () => 0;
World.collide = (x, z) => [x, z];
p.reset([0, 0, 0], 0);
report.keepers = {};
for (const [id, begin, secs] of [
  ['abbess', f => f.intro(), 34],
  ['ebb', f => f.begin(), 28],
]) {
  const f = await G.spawnFoe(id, { x: 0, z: 6, yaw: PI, seed: 1 }),
    n = E.log.length,
    blows = [];
  begin(f);
  let was = '';
  await E.go(secs, () => {
    alive();
    p.inv = 9;
    const c = f.clip;
    // his hands land, or all of him goes by, or his weight goes round
    if (id === 'ebb')
      was === 'wind' && (f.state === 'recover' || f.state === 'strike') && blows.push({ t: E.t, to: f.state === 'strike' ? f.dur : 0, what: f.move });
    else if (f.state === 'attack' && c.hit && f.ct >= c.hit[0] && !f.ev.seen)
      ((f.ev.seen = 1), blows.push({ t: E.t, to: c.hit[1] - c.hit[0], what: f.name_, word: c.voice }));
    was = f.state;
  });
  const L = since(n);
  check(blows.length > 4, id + ' hardly struck at all');
  for (const b of blows.slice(0, -1)) {
    check(
      L.some(r => SWISH.test(r.name) && loudest(r) > b.t - 0.12 && loudest(r) < b.t + b.to + 0.1),
      `${id} ${b.what}: nothing is heard coming`,
    );
    check(
      !b.word || L.some(r => r.name === 'abbessAtk' && abs(loudest(r) - b.t + 0.05) < 0.1),
      `${id} ${b.what}: her word does not come with the blow`,
    );
  }
  report.keepers[id] = blows.length;
  G.clearFoes();
  await E.go(0.5);
}
return JSON.stringify(report);

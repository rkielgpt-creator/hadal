// node tools/dry.mjs tests/gleaner.js --seed 112
// The rules of the Gleaner: for the night it hangs shut from its own floats, and lets itself down when it wakes; hands that are down stay down; no rope of it is
// ever longer than it is; the net it throws comes down where he is going to be, catches who stands there and nobody else, and is off him by a roll or in the end by
// itself; what it gathers in it holds, until he has fought his way out or it has had enough; who walks out from under it is not dropped on; it cannot tie knots while
// it is being cut; without hands it does without the blows that wanted them; and nothing it lends out is left over, whatever becomes of it.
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
Wounds.level = 'full';
const p = G.player,
  real = p.takeHit,
  B = GLB,
  P = f => f.sk.P,
  spawn = (x, z, yaw, seed = 5) => G.spawnFoe('gleaner', { x, z, yaw, seed }),
  until = (ok, words, n = 600) => {
    while (!ok() && n-- > 0) step(1);
    check(n > 0, 'waited too long: ' + words);
  };
let hits = [],
  answer = 'hit';
const deaf = () => (p.takeHit = o => (hits.push(o), answer));

// ───── most of them hang, shut, and none of their hands is on the floor
deaf();
const many = [];
for (let i = 0; i < 10; i++) many.push(await spawn((i % 5) * 4 - 8, 30 + 4 * Math.floor(i / 5), i, i + 1));
step(200);
const hung = many.filter(f => f.rest === 'hung');
check(hung.length >= 7, `only ${hung.length} of 10 hang themselves up`);
for (const f of hung) {
  const low = min(...f.body.ropes.flatMap(r => r.arms.map(a => P(f)[a.k][1])));
  check(low > 0.03, 'one that hangs has a hand on the floor: ' + low.toFixed(2));
  const wide = max(...f.body.ropes.map(r => dist2(P(f)[r.n + 4], f.pos)));
  check(wide < 0.75, `it hangs ${wide.toFixed(2)} m wide`);
}
{
  const f = hung[0];
  f.rouse(true);
  f.mind.think = () => null;
  until(() => f.state === 'fight', 'it wakes');
  const low = f.body.ropes.map(() => 9);
  for (let i = 0; i < 150; i++) {
    step(1);
    f.body.ropes.forEach((r, k) => (low[k] = min(low[k], P(f)[r.arms[0].k][1])));
  }
  check(max(...low.slice(2)) < 0.09, 'woken, it does not come down: ' + low.map(y => y.toFixed(2)));
  check(f.hung < 0.05, 'woken, it is still shut');
}
G.clearFoes();
step(5);

const f = await spawn(0, 4, PI),
  free = R.rowsFree();
f.rouse(true);
f.mind.think = () => null;
f.mind.sense = () => 0;
const set = (d = 4) => {
    if (p.held) p.release();
    f.net.put();
    f.ready();
    f.open = f.stance = f.fed = 0;
    f.hp = f.maxHp = 5000;
    f.pos = [0, 0, d];
    f.yaw = PI;
    f.v[0] = f.v[1] = f.push[0] = f.push[1] = 0;
    f.fight = function () {
      this.want.x = this.want.z = this.want.turn = 0;
      this.want.yaw = this.yaw;
    };
    f.stand();
    p.reset([0, 0, 0], 0);
    p.hp = p.maxHp = 1000;
    step(30);
    hits = [];
    answer = 'hit';
  },
  go = k => f.perform(k, { sure: true, hold: 0, wind: 1, rec: 1 }),
  // what must be true of it at any moment
  sound = words => {
    const K = P(f);
    for (const q of K) check(q.every(Number.isFinite), words + ': part of it is nowhere');
    for (const r of f.body.ropes) {
      const l = vdist(K[r.n], K[r.n + 2]) + vdist(K[r.n + 2], K[r.n + 4]);
      check(l < GLE_LONG * 1.17, `${words}: a rope of it is ${l.toFixed(2)} m long, and not ${GLE_LONG}`);
      for (const a of r.arms) {
        check(K[a.k][1] > -0.03, `${words}: a hand is ${(-K[a.k][1]).toFixed(2)} m under the floor`);
        const e = vdist(K[a.e], K[a.h]);
        check(e < a.len * 1.12, `${words}: a forearm is ${e.toFixed(2)} m long, and not ${a.len.toFixed(2)}`);
      }
    }
  };

// ───── at every pace a hand that is down stays where it was put
let steps = 0;
for (const [name, v] of [['walk', 1.2], ['run', 2.7]]) {
  set(0);
  f.yaw = 0;
  f.fight = function () {
    this.want.x = 0;
    this.want.z = v;
    this.want.yaw = 0;
    this.want.turn = 1;
  };
  step(100);
  const was = [],
    fell = [0, 0, 0, 0, 0, 0];
  let slid = 0,
    down = 6;
  for (let i = 0; i < 180; i++) {
    step(1);
    sound('at a ' + name);
    f.steps.f.forEach((g, k) => {
      const on = g.on && !(k < 2 && f.o.hands[k].w > 0.02),
        q = P(f)[f.body.ropes[k].arms[0].k];
      if (on && was[k]) slid = max(slid, dist2(q, was[k]));
      else if (on) fell[k]++;
      was[k] = on ? q.slice() : null;
    });
    down = min(down, f.steps.f.filter(g => g.on).length);
  }
  check(slid < 0.03, `at a ${name} a hand that is down slides ${slid.toFixed(3)} m in a frame`);
  check(min(...fell.slice(2)) > 1, `at a ${name} one of its ropes took only ${min(...fell)} steps`);
  check(down >= (name === 'walk' ? 3 : 2), `at a ${name} only ${down} of six are down`);
  steps += fell.reduce((a, b) => a + b);
}

// ───── none of its moves takes it apart
for (const k of Object.keys(GLE_MOVES)) {
  if (/^(die|cradle)$/.test(k)) continue;
  set(3);
  answer = 'none';
  if (k === 'open') f.breakOpen(2.5);
  else if (k === 'hit') f.reel({ p: f.core(), dir: [0.6, 0, 0.8] }, 1.5);
  else if (k === 'spit' || k === 'notice') {
    f.set(k);
    f.play(f.moves[k], 12);
  } else go(k);
  for (let i = 0; i < 60 * f.moves[k].dur; i++) {
    step(1);
    sound(k);
  }
}

// ───── its net. Who stands still is caught, whoever is going somewhere is caught on his way, and who has thought better of it is not
const thrown = (d, each) => {
  set(d);
  answer = 'hit';
  go('cast');
  until(() => f.net.how === 'flies', 'the throw');
  let most = 0;
  for (let i = 0; i < 240 && (f.net.how === 'flies' || f.net.t < 0.1); i++) {
    if (each) each(i);
    step(1);
    for (const q of f.net.p) {
      check(q.every(Number.isFinite), 'a knot of the net is nowhere');
      check(q[1] > -0.02, 'the net is under the floor');
      most = max(most, vdist(q, f.net.p[0]));
    }
  }
  check(most > 1.15, `it opens only ${most.toFixed(2)} m`);
  return hits.length;
};
for (const d of [2.6, 3.6, 4.8, 6]) {
  check(thrown(d) === 1 && f.net.has && p.mired, `from ${d} m he stands still, and it misses him`);
  until(() => !f.net.how, 'the net hauled home from ' + d);
  check(!p.mired && !f.net.has, 'the net has gone home and he still drags it');
  check(R.rowsFree() === free, 'a net was not given back');
}
check(thrown(4, () => (p.pos[0] += 0.075)) === 0 && !p.mired, 'he walked out from under it and was caught');
until(() => !f.net.how, 'an empty net hauled home');
// he rolls, and is out of it
thrown(4);
check(f.net.has, 'the net is not on him');
{
  // round his legs, he does not get far
  const from = p.pos[2];
  const read = Input.read;
  Input.read = () => ({ mag: 1, yaw: PI, run: true, heavyHeld: false, castHeld: false, cx: 0, cy: 0, cxr: 0 });
  p.ready && p.ready();
  p.state = 'idle';
  const v = [];
  for (let i = 0; i < 30; i++) {
    step(1);
    if (p.mired) v.push(hypot(p.v[0], p.v[1]));
  }
  check(max(...v) < 2, `with a net round his legs he runs ${max(...v).toFixed(1)} m a second`);
  Input.read = read;
  void from;
}
p.state = 'roll';
step(2);
check(!p.mired && !f.net.has, 'a roll does not get him out of the net');
p.state = 'idle';
until(() => !f.net.how, 'the net hauled home after a roll');
// it dies, is staggered, or is taken away with its net out
for (const how of ['reel', 'open', 'reset']) {
  thrown(4);
  check(p.mired, 'the net is not on him');
  if (how === 'reel') f.reel({ p: f.core(), dir: [0, 0, 1] }, 1.3);
  else if (how === 'open') f.breakOpen(2);
  else f.reset();
  until(() => !f.net.how && !p.mired, 'the net gone after ' + how, 420);
  check(R.rowsFree() === free, 'a net was not given back after ' + how);
  f.rouse(true);
  f.mind.think = () => null;
  until(() => f.state === 'fight' || f.state === 'attack', 'on guard after ' + how);
}
{
  // no room for a net: it does not throw one
  const rows = [];
  while (R.rowsFree() > 0) rows.push(R.takeRow());
  check(!f.net.free && !f.moves.cast.use.when(f.mind), 'it would throw a net that is not there');
  go('cast');
  until(() => f.state !== 'attack', 'a throw without a net');
  rows.forEach(r => R.freeRow(r));
}

// ───── what it gathers in
p.takeHit = real;
for (const how of ['wait', 'press', 'blow', 'die']) {
  set(2.4);
  if (how === 'die') f.hp = f.maxHp = 300;
  p.inv = 0;
  go('gather');
  until(() => p.held, 'he is gathered in', 120);
  const y0 = p.pos[1];
  let t = 0,
    up = 0;
  while (p.held && t < 60 * 5) {
    if (how === 'press' && t > 20 && t % 6 === 0) p.press('atk');
    if (how === 'blow' && t === 30) f.breakOpen(2);
    if (how === 'die' && t === 30) f.hurt(1e5, 1, { p: f.core(), dir: [0, 0, 1], by: p });
    step(1);
    t++;
    up = max(up, p.pos[1] - y0);
  }
  check(t < 60 * 3.4, 'it never lets him go: ' + how);
  check(!f.holds, 'he is gone, and it does not know: ' + how);
  if (how === 'wait') check(t > 120 && up > 0.12, `it held him ${(t / 60).toFixed(1)} s, and lifted him ${up.toFixed(2)} m`);
  if (how === 'press') check(t < 110, `he fought, and it held him ${(t / 60).toFixed(1)} s all the same`);
  if (how === 'die') {
    check(f.dead, 'it lives');
    break;
  }
  step(40);
  check(abs(p.pos[1]) < 0.02, 'let go, he stands in the air');
}
p.hp = p.maxHp;
until(() => !G.foes.includes(f), 'the end of it', 900);
step(5);
// (the pieces that came off it lie about for a while yet, and share a row)
until(() => !Debris.pieces.length, 'the end of what came off it', 60 * 90);
check(R.rowsFree() === free + 1, `gone, it leaves ${R.rowsFree()} rows free, and not ${free + 1}`);

// ───── it lets go of the ground. Whoever stays gets all of it, whoever goes gets nothing
deaf();
const g = await spawn(0, 4, PI, 9);
g.rouse(true);
g.mind.think = () => null;
g.mind.sense = () => 0;
g.maxHp = g.hp = 5000;
for (const goes of [0, 0.07]) {
  g.ready();
  g.pos = [0, 0, 4];
  g.yaw = PI;
  g.stand();
  p.reset([0, 0, 0], 0);
  step(20);
  hits = [];
  g.perform('drop', { sure: true, hold: 0, wind: 1, rec: 1 });
  let high = 0;
  for (let i = 0; i < 60 * 3; i++) {
    if (g.ct > 1.05) p.pos[0] += goes;
    step(1);
    high = max(high, min(...g.body.ropes.map(r => P(g)[r.arms[0].k][1])));
  }
  check(high > 1.2, `it gets only ${high.toFixed(2)} m off the ground`);
  check(goes ? !hits.length : hits.length === 1, goes ? 'he went, and it fell on him' : 'he stayed, and it missed him');
}

// ───── left alone it mends, and cut it does not
g.hp = 2000;
g.perform('mend', { sure: true, hold: 0, wind: 1, rec: 1 });
until(() => g.state !== 'attack', 'its knots');
check(g.hp > 2600, 'it knots, and is none the better for it: ' + g.hp);
g.hp = 2000;
g.perform('mend', { sure: true, hold: 0, wind: 1, rec: 1 });
step(70);
g.hurt(12, 8, { p: g.core(), dir: [0, 0, 1], by: p });
step(200);
check(g.hp < 2000 && g.state !== 'attack', 'it knots while it is cut: ' + g.hp);

// ───── without its hands
for (const k of ['armR', 'hindL', 'legR', 'armL', 'legL']) {
  check(Wounds.sever(g, k), 'it keeps its ' + k);
  step(30);
  for (let i = 0; i < 30; i++) {
    const m = g.mind.choose();
    check(!m || !g.moves[m].uses || !g.lost[g.moves[m].uses], `it strikes with the ${k} it has lost`);
  }
}
check(g.stumps === 5 && g.speed.run < 1.5, 'on one rope it goes as fast as ever');
check(P(g)[B.crown][1] < 1.7, `on one rope it stands ${P(g)[B.crown][1].toFixed(2)} m high`);
G.clearFoes();
return { hung: hung.length + ' of 10', steps, rows: R.rowsFree() };

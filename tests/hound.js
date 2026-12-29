// node tools/dry.mjs tests/hound.js --seed 112
// The rules of the Haul Hound: asleep it is a coil of rope, and gets up; four feet that are down stay down, at a walk, a trot and a gallop; its head goes
// out on a line that is never longer than it can be, and always comes home; what it has bitten is only ever drawn nearer, and is free of it by a roll or
// by a blow; it does not throw through walls; a howl is heard by the others; and no line is left over, whatever becomes of the one who threw it.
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
  K = f => f.sk.P,
  B = HND_B,
  spawn = (x, z, yaw, seed = 5) => G.spawnFoe('hound', { x, z, yaw, seed }),
  until = (ok, words, n = 600) => {
    while (!ok() && n-- > 0) step(1);
    check(n > 0, 'waited too long: ' + words);
  };
let hits = [],
  answer = 'hit';
p.takeHit = o => (hits.push(o), answer);

// ───── most of them lie asleep, and what they are then is a coil
const pack = [];
for (let i = 0; i < 12; i++) pack.push(await spawn((i % 4) * 3 - 5, 30 + 3 * Math.floor(i / 4), i, i + 1));
step(240);
const curled = pack.filter(f => f.rest === 'sleep');
check(curled.length >= 7, `only ${curled.length} of 12 lie asleep`);
for (const f of curled) {
  const P = K(f),
    top = max(P[B.chest][1], P[B.hips][1], P[B.head][1]);
  check(top < 0.4, 'one that sleeps is ' + top.toFixed(2) + ' m high');
  check(dist2(P[B.head], P[B.hips]) < 0.65, 'the coil does not close: from its head to its hips it is ' + dist2(P[B.head], P[B.hips]).toFixed(2) + ' m');
  for (const q of P) check(q[1] > -0.06, 'part of a sleeper is under the floor');
}
{
  const f = curled[0];
  f.rouse(true);
  step(60);
  check(K(f)[B.chest][1] > 0.5 && f.curl < 0.1, 'woken, it does not get up');
}
G.clearFoes();
step(5);

const f = await spawn(0, 4, PI),
  free = R.rowsFree(); // with this one there, and its head on
f.rouse(true);
f.mind.think = () => null;
f.mind.sense = () => 0;
const set = (d = 4) => {
    f.ready();
    f.open = f.stance = f.fed = 0;
    f.hp = f.maxHp = 5000;
    f.pos = [0, 0, d];
    f.yaw = PI;
    f.v[0] = f.v[1] = f.push[0] = f.push[1] = 0;
    f.latched = false;
    f.fight = function () {
      this.want.x = this.want.z = this.want.turn = 0;
      this.want.yaw = this.yaw;
    };
    f.stand();
    p.reset([0, 0, 0], 0);
    step(30);
    hits = [];
    answer = 'hit';
  },
  go = k => f.perform(k, { sure: true, hold: 0, wind: 1, rec: 1 });

// ───── at every pace: a foot that is down is where it was put, and the paw is on it
set(0);
f.yaw = 0;
f.stand();
step(30);
const rest = f.steps.f.map((g, k) => [0, 2].map(c => K(f)[HND_LEGS[k][4]][c] - g.p[c]));
for (const [name, v] of [['walk', 1.2], ['trot', 2.8], ['gallop', 5.6]]) {
  set(0);
  f.yaw = 0;
  f.fight = function () {
    this.want.x = 0;
    this.want.z = v;
    this.want.yaw = 0;
    this.want.turn = 1;
  };
  step(90);
  const was = [],
    fell = [0, 0, 0, 0];
  let slid = 0,
    off = 0,
    most = 0;
  for (let i = 0; i < 150; i++) {
    step(1);
    f.steps.f.forEach((g, k) => {
      if (g.on) {
        if (was[k]) slid = max(slid, dist2(g.p, was[k]));
        else fell[k]++;
        // where the paw is, against where the foot says it is
        const toe = K(f)[HND_LEGS[k][4]];
        off = max(off, hypot(toe[0] - g.p[0] - rest[k][0], toe[2] - g.p[2] - rest[k][1]));
      }
      was[k] = g.on ? g.p.slice() : null;
    });
    most = max(most, was.filter(q => !q).length);
  }
  check(slid < 0.02, `at a ${name} a foot that is down slides ${slid.toFixed(3)} m in a frame`);
  check(off < 0.06, `at a ${name} a paw is ${off.toFixed(2)} m from its footprint`);
  check(min(...fell) > 1, `at a ${name} one leg took only ${min(...fell)} steps`);
  if (name === 'gallop') check(most >= 3, 'it does not gallop: at most ' + most + ' feet are off the ground');
}

// ───── the head goes out, and comes home
const flight = (d, each = () => 0) => {
  set(d);
  go('heave');
  let far = 0,
    out = 0;
  for (let i = 0; i < 60 * 6 && (f.state === 'attack' || f.off.on); i++) {
    step(1);
    far = max(far, f.off.long);
    if (f.off.on) out++;
    const h = K(f)[B.head];
    check(h.every(Number.isFinite) && h[1] > 0.02, 'its head is ' + h);
    if (each(i) === false) break;
  }
  return [far, out / 60];
};
answer = 'hit';
for (const d of [2.8, 3.6, 4.6]) {
  set(d);
  let r;
  {
    const was = p.takeHit;
    p.takeHit = () => 'dodge';
    r = flight(d);
    p.takeHit = was;
  }
  check(r[0] > min(d - 1.4, 2.4), `thrown from ${d} m it gets only ${r[0].toFixed(2)} m far`);
  check(r[0] < HEAVE.long + 0.35, `the line is ${r[0].toFixed(2)} m long`);
  step(60);
  check(!f.off.on && f.line.row < 1 && f.line.hide, 'its head did not come home');
  check(dist2(K(f)[B.head], K(f)[B.poll]) < 0.12, 'its head does not sit on its neck');
  check(R.rowsFree() === free, 'a line was not given back');
}

// ───── what it bites it hauls in, and the line only ever gets shorter
set(3.6);
go('heave');
until(() => f.move === 'haul', 'the haul');
check(hits.length === 1 && hits[0].dmg <= 8, 'the bite');
let near = f.dist(),
  first = near;
until(() => {
  const d = f.dist();
  check(d < near + 0.03, `on the line he got away again, from ${near.toFixed(2)} to ${d.toFixed(2)} m`);
  near = min(near, d);
  return f.move !== 'haul' || !f.latched;
}, 'the end of the haul');
check(near < first - 0.8 && near < 1.7, `from ${first.toFixed(2)} m he was only hauled to ${near.toFixed(2)}`);
check(hits.length === 2, 'hauled in, he was not bitten');
until(() => !f.off.on, 'its head at home after the haul');

// a roll gets him off the line, and so does a blow
for (const how of ['roll', 'blow']) {
  set(3.6);
  go('heave');
  until(() => f.move === 'haul', 'the haul');
  step(8);
  if (how === 'roll') p.state = 'roll';
  else f.hurt(4, 1, { p: f.core(), dir: [0, 0, 1], by: p });
  step(2);
  check(!f.latched, `a ${how} does not get him off the line`);
  const at = p.pos.slice();
  p.state = 'idle';
  step(20);
  check(dist2(at, p.pos) < 0.3, `after a ${how} it goes on pulling`);
  until(() => !f.off.on, 'its head at home after a ' + how);
  check(R.rowsFree() === free, 'a line was not given back after a ' + how);
}

// ───── it does not throw what cannot arrive, nor with nothing to throw it on
set(3.6);
check(f.canHeave(), 'it will not throw its head over an open floor');
World.collide = (x, z, r) => (abs(z - 2) < 0.3 + (r || 0) ? [x, z < 2 ? 1.7 - r : 2.3 + r] : [x, z]);
check(!f.canHeave(), 'it would throw its head at a wall');
World.collide = (x, z) => [x, z];
{
  const rows = [];
  while (R.rowsFree() > 0) rows.push(R.takeRow());
  check(!f.canHeave(), 'it would throw its head without a line');
  // and if the line is gone before the head is, the head still comes home
  go('heave');
  until(() => f.state !== 'attack' && !f.off.on, 'its head at home without a line');
  rows.forEach(r => R.freeRow(r));
}

// ───── killed, or taken away, with its head in the air
for (const t of [0.6, 1.05, 1.3]) {
  set(3.6);
  p.takeHit = () => 'dodge';
  go('heave');
  until(() => f.ct > t, 'the throw');
  check(f.off.on, 'its head is on its neck');
  f.reel({ p: f.core(), dir: [0, 0, 1] }, 1.2);
  until(() => !f.off.on, 'its head at home after a blow', 200);
  check(R.rowsFree() === free, 'a line was not given back');
}
{
  const g = await spawn(3, 3, PI, 9);
  g.rouse(true);
  g.mind.think = () => null;
  step(20);
  g.perform('heave', { sure: true, hold: 0, wind: 1, rec: 1 });
  until(() => g.off.on && g.off.long > 0.4, 'the throw');
  g.hurt(1e5, 1, { p: g.core(), dir: [0, 0, 1], by: p });
  check(g.dead, 'it is not dead');
  until(() => !G.foes.includes(g), 'the end of it', 900);
  step(5);
  check(R.rowsFree() === free, 'one that died with its head out has left its line behind');
  const h = await spawn(3, 3, PI, 9);
  h.rouse(true);
  step(20);
  h.perform('heave', { sure: true, hold: 0, wind: 1, rec: 1 });
  until(() => h.off.on && h.line.row > 0, 'the throw');
  G.clearFoes();
  step(5);
  check(R.rowsFree() === free + 1, `cleared away, two hounds leave ${R.rowsFree()} lines free, and not ${free + 1}`);
}
p.takeHit = o => (hits.push(o), answer);

// ───── the others hear it
{
  const a = await spawn(0, 4, PI, 5),
    b = await spawn(2, 5, PI, 6);
  for (const g of [a, b]) {
    g.rouse(true);
    g.mind.think = () => null;
  }
  step(20);
  b.mind.cool = 9;
  b.mind.drive = 0;
  a.perform('howl', { sure: true, hold: 0, wind: 1, rec: 1 });
  until(() => a.ct > 1, 'the howl');
  check(b.mind.cool < 1 && b.mind.drive > 0.9, 'nobody listens to a howl');

  // on his chain the loose line streams out behind it: it does not stand up
  a.set('slung');
  const o = { p: [0, 1.3, 2], out: [0, 0, 1], held: true };
  a.onSling(o);
  for (let i = 0; i < 90; i++) {
    const t = i * 0.1;
    o.p = [sin(t) * 2, 1.3, cos(t) * 2];
    o.out = [sin(t), 0, cos(t)];
    a.onSling(o);
    step(1);
  }
  const P = K(a);
  check(vdist(P[B.chest], o.p) < 0.1, 'it does not hang where the chain has it');
  check(P[B.end][1] < P[B.neck][1] + 0.35, 'its line stands up');
}
G.clearFoes();
return { asleep: curled.length + ' of 12', hauled: `${first.toFixed(1)} to ${near.toFixed(1)} m`, rows: R.rowsFree() };

// node tools/dry.mjs tests/ebb.js --seed 112
// Saint Ebb, whose body is moved by springs, chains and his own two feet, so this follows him through all of it. In both halves of the fight, the turn between
// them and his death no joint is lost and nothing of him goes under the floor. Every blow is where its mark is when it lands. On his own feet he stands still
// with the foot he stands on. The hero can be taken in his hand, gets out of it by struggling, and is put down when the time is up.
await boot();
window.NOMEET = 1; // the first sight of a keeper has its own test (tests/meeting.js)
step(30);
UI.start(true, 0, 112);
step(525);
G.clearFoes();
World.height = () => 0;
World.collide = (x, z) => [x, z];
const p = G.player,
  bad = [],
  low = {},
  report = {};
p.reset([0, 0, 0], 0);
const f = await G.spawnFoe('ebb', { x: 0, z: 9, yaw: PI, seed: 1 }),
  r2 = x => +x.toFixed(2),
  check = (ok, say) => ok || bad.push(say),
  P = f.rig.P;
let spot = [0, 0, 3],
  slid = 0,
  walking = false;
const as = () => f.state + (/^(wind|strike|recover)$/.test(f.state) ? '.' + f.move : '') + (f.now === f.self ? ' (free)' : '');
// where foot k stands on the floor: on its heel as it comes down, on its toes as it leaves
const stands = (k, toes) => {
  const b = k ? 19 : 16,
    [x, , z] = f.rig.b[b];
  return f.rig.attach(b, [x, 0, z + (toes ? EBB_SOLE.ball : EBB_SOLE.heel)]);
};
const go = n => {
  for (let i = 0; i < n; i++) {
    const feet = walking && f.state === 'walk' ? f.self.steps.f.map((q, k) => q.on && [k, q.pit > 0, stands(k, q.pit > 0)]) : [];
    if (!p.held) {
      p.inv = 9;
      p.pos = spot.slice();
    }
    p.hp = 100;
    step(1);
    if (!G.foes.includes(f) && !f.gone) throw Error('he has left the stage');
    const n = as();
    for (let j = 0; j < P.length; j++)
      if (!P[j].every(isFinite) || !f.rig.R[j].every(isFinite)) throw Error(`Saint Ebb lost joint ${j} in ${n} at ${f.st}`);
    for (const l of [...f.puppet.arms, ...f.puppet.legs]) for (const q of l.p) if (!q.every(isFinite)) throw Error('a limb of his is lost in ' + n);
    for (const b of [5, 9, 13, 15, 16, 18, 19, 21]) if (!(low[n]?.y < P[b][1])) low[n] = { y: P[b][1], b, at: r2(f.st) };
    for (const q of feet) if (q && f.state === 'walk' && f.self.steps.f[q[0]].on) slid = max(slid, vdist(stands(q[0], q[1]), q[2]));
  }
};
const until = (what, most, say) => {
  let n = 0;
  while (!what() && n++ < most * 60) go(1);
  check(what(), `${say} (${as()} after ${most} s)`);
  return n / 60;
};
// he starts every move from the same place, with nothing left of the last one
const ready = () => {
  f.pos = [0, 0, 9];
  f.hub = [0, 9];
  f.vel = [0, 0];
  f.yaw = PI;
  f.yawv = 0;
  f.rest(99);
  for (let i = 0; i < 150; i++) {
    f.pos[0] = 0;
    f.pos[2] = 9;
    f.hub = [0, 9];
    f.pull = 0;
    f.vel[0] = f.vel[1] = 0;
    go(1);
  }
};
// plays one, and says where things were when it landed
const play = m => {
  ready();
  const hits = [];
  p.takeHit = () => (hits.push(f.state), 'dodge');
  f.wind(m);
  let at = null;
  while (f.state !== 'walk') {
    const was = f.state;
    go(1);
    if (was === 'wind' && f.state !== 'wind')
      at = {
        mark: f.mark,
        hand: P[9].slice(),
        weight: f.lead.foot().slice(),
        crown: P[21].slice(),
        chest: P[3][1],
        knee: max(P[15][1], P[18][1]),
        toe: 9,
        hits: 0,
      };
    if (at && f.state === 'strike') at.toe = min(at.toe, ...f.puppet.legs.map(l => l.p[3][1]));
  }
  delete p.takeHit;
  at.hits = hits.length;
  report[m + (f.now === f.self ? ' (free)' : '')] = at;
  return at;
};
const far = (a, b) => hypot(a[0] - b[0], a[2] - b[2]);

// let down
f.begin();
until(() => f.state === 'walk', 4, 'he never came down');
f.maxHp = f.hp = 1e6;
// ───── what the chains do with him
{
  let a = play('left');
  check(far(a.hand, a.mark) < 1 && a.hand[1] < 0.5, `left: his hand comes down ${r2(far(a.hand, a.mark))} m from its mark, at ${r2(a.hand[1])} m`);
  check(a.hits === 1, `left: ${a.hits} blows`);
  a = play('right');
  check(
    far(a.weight, a.mark) < 0.8 && a.weight[1] < 0.8,
    `right: the weight lands ${r2(far(a.weight, a.mark))} m from its mark, at ${r2(a.weight[1])} m`,
  );
  a = play('both');
  check(a.hand[1] < 0.7 && a.weight[1] < 0.8, 'both: neither his hand nor the weight has reached the floor');
  a = play('knees');
  check(a.knee < 0.3, `knees: they are ${r2(a.knee)} m up when they should be down`);
  a = play('bow');
  check(a.crown[1] < 1.2 && far(a.crown, [0, 0, 9]) > 2.4, `bow: his crown is ${r2(a.crown[1])} m up when it should be on the floor in front of him`);
  a = play('swing');
  check(a.toe < 0.25, `swing: his toes never come lower than ${r2(a.toe)} m`);
  check(a.hits > 0, 'swing: he goes through where the hero stands, and nothing happens');
  spot = [4.6, 0, 9];
  a = play('spin');
  check(a.hits > 0, 'spin: the weight never comes round');
  spot = [0, 0, 3];
}
// ───── his chains. Each brings him down, and lies on the floor when it has fallen. A blow cannot end him before he has stood up
for (let i = 0; i < 3; i++) {
  ready();
  f.cool = 0;
  f.onHook();
  check(f.cuts === i + 1 && f.state === 'stun', `chain ${i + 1}: ${f.cuts} cut, and he is in ${f.state}`);
  go(60);
  const h = f.vital();
  check(h[1] < 3 && h[1] > 1.6, `on his knees his heart is ${r2(h[1])} m up`);
  if (i < 2) {
    f.rest(99);
    go(150);
    check(f.lines[i].hide && f.heaps.length === i + 1 && !f.heaps[i].hide, `chain ${i + 1} is not on the floor after four seconds`);
    check(!f.stubs[i].hide, `nothing is left on his wrist of chain ${i + 1}`);
  } else f.hurt(1e9, 0, { p: f.core(), dir: [0, 0, 1] });
}
check(!f.dead && f.hp > f.maxHp * 0.29, 'he died in his chains');
// ───── the turn
until(() => f.state === 'turn', 3, 'the turn never comes');
check(f.phase2, 'the turn has begun, and it is still the first half');
let top = 0;
while (f.state === 'turn') {
  go(1);
  top = max(top, P[5][1]);
}
check(top > 8, `they haul him up only as far as ${r2(top)} m`);
until(() => f.state === 'walk', 6, 'he does not get up');
check(f.now === f.self, 'he is not on his own feet');
check(
  abs(P[16][1] - EBB_SOLE.up) < 0.08 && abs(P[19][1] - EBB_SOLE.up) < 0.08,
  `his soles are ${r2(P[16][1] - EBB_SOLE.up)} and ${r2(P[19][1] - EBB_SOLE.up)} m off the floor`,
);
go(180);
check(f.boat.hide && f.haul.every(h => h.act.hide) && f.heaps.length === 3, 'the boat or one of the chains is still in the air');
// ───── what he does himself
{
  let a = play('left');
  check(far(a.hand, a.mark) < 1.4 && a.hand[1] < 1.8, `his own left: ${r2(far(a.hand, a.mark))} m from its mark, at ${r2(a.hand[1])} m`);
  a = play('right');
  check(far(a.weight, a.mark) < 0.8 && a.weight[1] < 0.8, `his own right: ${r2(far(a.weight, a.mark))} m from its mark, at ${r2(a.weight[1])} m`);
  a = play('both');
  check(a.hand[1] < 0.5, `his own both: his palm is ${r2(a.hand[1])} m up`);
  a = play('drop');
  check(a.chest < 1.6, `drop: his chest is ${r2(a.chest)} m up`);
  spot = [0, 0, 4.2];
  a = play('sweep');
  check(a.hits === 1, `sweep: the weight hits ${a.hits} times`);
  spot = [0, 0, 7.8];
  a = play('stamp');
  check(a.hits > 0, 'stamp: he misses his own feet');
}
// ───── on foot, there and back
f.rest(99);
f.pos = [0, 0, 9];
go(60);
walking = true;
for (const z of [-12, 14, 0]) {
  spot = [z / 3, 0, z];
  go(330);
}
walking = false;
check(slid < 0.012, `the foot he stands on slides ${(slid * 100).toFixed(1)} cm in a sixtieth of a second`);
// ───── he takes the hero, and puts him down
for (const fights of [0, 1]) {
  spot = [0, 0, 3];
  ready();
  f.wind('left');
  while (f.state === 'wind') go(1);
  p.inv = 0;
  if (!p.held) f.seize();
  check(p.held && f.state === 'lamp', 'he closes his hand on nobody');
  let off = 0,
    n = 0;
  for (; p.held && n < 300; n++) {
    if (fights && n % 6 === 0) p.press('atk');
    go(1);
    if (p.held && n > 20) off = max(off, vdist(p.rig.P[3], f.rig.attach(9, EBB.hands[0].fist)));
  }
  check(!p.held, 'he never lets go');
  check(off < 0.9, `the hero is ${r2(off)} m from the hand that holds him`);
  check(fights ? n < 150 : n > 180, `${fights ? 'struggling' : 'without a struggle'} he is held for ${r2(n / 60)} s`);
  until(() => f.state === 'walk', 3, 'he never puts his arm down');
  go(90);
}
// ───── brought to one knee, and the end of him
f.parried();
go(60);
const h = f.vital();
check(h[1] < 3.2 && h[1] > 1.6, `on one knee his heart is ${r2(h[1])} m up`);
until(() => f.state === 'walk', 3, 'he does not get up again');
f.hurt(1e9, 9, { p: f.core(), dir: [0, 0, 1] });
check(f.dead, 'he cannot be killed');
until(() => f.st > 2.9, 9, 'he does not die');
check(P[3][1] < 1.2, `he should be lying on the floor, and his chest is ${r2(P[3][1])} m up`);
until(() => f.gone, 6, 'he is still there');
for (const k in low) check(low[k].y > -0.35, `he is ${r2(-low[k].y)} m under the floor in ${k}: bone ${low[k].b} at ${low[k].at} s`);
G.clearFoes();
if (bad.length) throw Error(bad.length + ' faults\n' + bad.join('\n'));
return JSON.stringify({ ebb: 'ok', slid: +slid.toFixed(4), lowest: Object.fromEntries(Object.entries(low).map(([k, v]) => [k, r2(v.y)])) });

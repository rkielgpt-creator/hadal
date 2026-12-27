// node tools/dry.mjs tests/walkers.js --seed 112
// Every two-legged creature, carried along level ground at each speed it can reach. Its feet must not ask for more than its legs can span:
// when they do, the hips sink to the floor and it goes into the splits. And knocked down, it goes no farther than the blow could send it.
await boot();
step(30);
UI.start(true, 0, 112);
step(525);
G.clearFoes();
World.height = () => 0;
World.collide = (x, z) => [x, z];
const out = [],
  bad = [];
for (const [id, o] of [['hollow', { seed: 1 }], ['hollow', { seed: 4 }], ['hollow', { seed: 9 }], ['chorister', { seed: 2 }], ['chorister', { seed: 5 }], ['chorister', { seed: 8 }]]) {
  G.clearFoes();
  G.player.reset([0, 0, 0], 0);
  const f = await G.spawnFoe(id, { x: 0, z: 9, yaw: 0, ...o });
  const row = [];
  for (const v of [0, 1, 2, 3, 4, 5]) {
    f.pos = [0, 0, 0];
    f.was = null;
    f.yaw = 0;
    f.clip = null;
    f.steps.fresh = true;
    let hips = 0,
      sink = 0,
      n = 0;
    for (let i = 0; i < 240; i++) {
      f.pos[2] += v / 60;
      f.pose(1 / 60);
      if (i < 90) continue;
      n++;
      hips += (f.rig.P[1][1] - f.pos[1]) / f.rig.hipH;
      sink = max(sink, f.drop);
    }
    row.push(`${v}: ${(hips / n).toFixed(2)}/${sink.toFixed(2)}`);
    if (v <= (f.o && f.o.maxRun ? f.o.maxRun : 4) && sink > 0.14) bad.push(`${f.name} at ${v} m/s sinks ${sink.toFixed(2)} m`);
  }
  out.push(`${(id + ' ' + (f.kindName || f.kind || '')).padEnd(20)} leg ${(f.rig.len.th + f.rig.len.sh).toFixed(2)}  speed: hips/sink  ${row.join('  ')}`);
}
// Nobody walks one way for ever: it sets off from any footing in any direction, turns, and changes its mind on the way. A foot left standing
// behind it must come after it in time.
const minds = [];
for (const [id, o] of [['hollow', { who: 'last' }], ['hollow', { who: 'osmund' }], ['chorister', { part: 'tenor' }], ['chorister', { part: 'bass' }]]) {
  G.clearFoes();
  G.player.reset([0, 0, 0], 0);
  const f = await G.spawnFoe(id, { x: 0, z: 9, yaw: 0, seed: 3, trait: false, ...o });
  if (f.dormant) f.wake();
  f.pos = [0, 0, 0];
  f.was = null;
  f.yaw = 0;
  f.clip = null;
  f.steps.fresh = true;
  let v = [0, 0],
    want = [0, 0],
    face = 0,
    next = 0,
    sink = 0;
  for (let i = 0; i < 60 * 90; i++) {
    if (--next < 0) {
      next = 20 + random() * 150;
      const a = random() * TAU,
        s = random() < 0.35 ? 0 : [0.6, 1.2, 1.5, 1.7, 2.2, 3.2, 4][(random() * 7) | 0];
      want = [sin(a) * s, cos(a) * s];
      if (s > 2) face = a; // nobody runs backward
      else if (random() < 0.4) face = f.yaw + rnd(-2, 2);
    }
    v = v.map((q, j) => q + (want[j] - q) * (1 - exp(-7 / 60)));
    f.yaw += clamp(wrapA(face - f.yaw) * 0.1, -0.08, 0.08);
    f.pos[0] += v[0] / 60;
    f.pos[2] += v[1] / 60;
    f.pose(1 / 60);
    sink = max(sink, f.drop);
  }
  minds.push(`${f.kindName || o.who || o.part} ${sink.toFixed(2)}`);
  if (sink > 0.24) bad.push(`${o.who || o.part}, setting off and turning as it likes, sinks ${sink.toFixed(2)} m`);
}
out.push('going as they like, the deepest they sink  ' + minds.join('  '));
// Knocked off its feet it is a thrown stone with limbs: whatever its muscles do, the whole of it can only go where the blow sent it. And it lands
// where a blow could throw somebody, a step or two away, and lies still soon.
const falls = [];
for (const part of ['tenor', 'treble', 'bass'])
  for (const force of [1, 3]) {
    let mean = 0,
      worst = 0;
    const N = 8;
    for (let k = 0; k < N; k++) {
      Math.random.seed(100 + k); // eight falls, and the same eight whatever else in the game draws lots
      G.clearFoes();
      G.player.reset([0, 0, 0], 0);
      const f = await G.spawnFoe('chorister', { x: 0, z: 4, yaw: k * 0.8, part, seed: k + 1, guest: true, trait: false }),
        F = f.fall,
        dir = [sin(k * 2.4), 0.1, cos(k * 2.4)];
      if (f.dormant) f.wake();
      f.mind.think = () => null;
      f.maxHp = f.hp = 1e4;
      step(20 + k * 3);
      // in the air, with nothing under it
      const p0 = F.p.slice(),
        v0 = F.v.slice(),
        mid = () => {
          const c = [0, 0, 0];
          for (let i = 0; i < F.n * 3; i++) c[i % 3] += F.p[i] / F.n;
          return c;
        };
      F.start({ p: f.core(), dir }, 4, { tone: 0.9, fade: 1, up: 0.4, reach: 1 });
      const a = mid(),
        u = F.drift(),
        T = 1;
      for (let t = 0; t < T; t += 1 / 60) F.step(1 / 60, () => -1e3);
      const b = mid(),
        e = (1 - exp(-F.drag * T)) / F.drag,
        off = hypot(b[0] - a[0] - u[0] * e, b[2] - a[2] - u[2] * e);
      if (off > 0.2) bad.push(`${part}: ${off.toFixed(1)} m beside its path after a second in the air`);
      F.on = false;
      F.p.set(p0);
      F.v.set(v0);
      // and over the ground
      const at = f.pos.slice();
      f.fell({ p: f.core(), dir }, force);
      let t = 0;
      for (; t < 3 && !(F.speed < 0.45 && t > 0.3); t += 1 / 60) step(1);
      const d = dist2(at, f.pos);
      mean += d / N;
      worst = max(worst, d);
      if (t > 2.6) bad.push(part + ' does not lie still');
    }
    falls.push(`${part} ${force}: ${mean.toFixed(1)}/${worst.toFixed(1)}`);
    if (mean < 0.5 || worst > 3.2) bad.push(`${part} struck with ${force} goes ${mean.toFixed(1)} m, at most ${worst.toFixed(1)}`);
  }
out.push('knocked down, metres it goes, mean/most  ' + falls.join('  '));
console.log(out.join('\n'));
if (bad.length) throw Error(bad.join('; '));
return 'walkers ok';

// node tools/dry.mjs tests/tremble.js --seed 112
// He walks against the rims and the feet of cliffs all over three countries, and must come to rest there: whatever pushes a body back must not let go of it
// and put it back in turns, or it trembles.
await boot();
Work.ms = 100;
G.pause = async () => {};
UI.start(true, 0, 112);
step(520);
await App.follow;
const p = G.player,
  read = Input.read,
  spawn = G.spawnFoe,
  out = {};
G.spawnFoe = async () => null;
for (const id of ['parish', 'kelp', 'vents']) {
  await G.travel(id, { land: true, seed: 300 });
  await App.follow;
  step(30);
  for (let i = 0; i < 12; i++) {
    step(2);
    await Promise.all([...World.jobs.values()].map(j => j.catch(() => {})));
  }
  G.clearFoes();
  p.inv = 1e9;
  const c = p.pos.slice(),
    n = { rim: 0, foot: 0 };
  let s = 7;
  const dice = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let tries = 0; tries < 60000 && (n.rim < 24 || n.foot < 24); tries++) {
    const a = dice() * TAU,
      r = 6 + 38 * dice(),
      x = c[0] + sin(a) * r,
      z = c[2] + cos(a) * r,
      y = World.land(x, z),
      b = dice() * TAU,
      at = d => World.land(x + sin(b) * d, z + cos(b) * d) - y;
    if (!(y > 0.2) || World.walk(x, z, y) > -1.2 || World.blockers(x, z, 2.5).some(q => hypot(q[0] - x, q[1] - z) < q[2] + 2.5)) continue;
    if (abs(at(0.6)) > 0.2 || abs(at(-0.6)) > 0.2 || abs(World.height(x, z, y + 1) - y) > 0.05) continue;
    const far = at(2.4),
      kind = far < -1.6 ? 'rim' : far > 1.8 ? 'foot' : null;
    if (!kind || n[kind] >= 24) continue;
    n[kind]++;
    G.put({ p: [x, y, z], yaw: b });
    step(6);
    p.hp = p.maxHp;
    G.cam.yaw = b;
    Input.read = () => ({ mag: 1, yaw: b, run: false, heavyHeld: false, atkHeld: false, castHeld: false, cx: 0, cy: 0, cxr: 0 });
    let turns = 0,
      most = 0,
      was = null,
      at_ = p.pos.slice();
    for (let k = 0; k < 130 && !p.aloft; k++) {
      step(1);
      const d = [p.pos[0] - at_[0], p.pos[2] - at_[2]],
        l = was && d[0] * was[0] + d[1] * was[1] < 0 ? min(hypot(...d), hypot(...was)) : 0;
      if (k > 70 && l > 0.004) turns++, (most = max(most, l));
      was = d;
      at_ = p.pos.slice();
    }
    Input.read = read;
    if (turns > 4 && most > 0.03) throw Error(`he trembles by ${(most * 100).toFixed(0)} cm at the ${kind} of a cliff in ${id}, at ${[x, y, z].map(v => v.toFixed(1))}, going ${b.toFixed(2)}`);
  }
  out[id] = `${n.rim} rims, ${n.foot} feet`;
}
G.spawnFoe = spawn;
console.log(JSON.stringify({ tremble: 'ok', out }));

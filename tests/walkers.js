// node tools/dry.mjs tests/walkers.js --seed 112
// Every two-legged creature, carried along level ground at each speed it can reach. Its feet must not ask for more than its legs can span:
// when they do, the hips sink to the floor and it goes into the splits.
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
console.log(out.join('\n'));
if (bad.length) throw Error(bad.join('; '));
return 'walkers ok';

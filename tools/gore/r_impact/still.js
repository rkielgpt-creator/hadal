// how many of N throws of a severed part do not come to rest within 20 s. The same throws in either tree
await boot();
Work.ms = 100;
UI.start(true, 0, 112);
step(60);
G.pause = async () => {};
const p = G.player, parts = [], names = [];
for (const id of ['chorister', 'gleaner', 'widow', 'hound']) {
  Math.random.seed(77);
  const f = await G.spawnFoe(id, { x: p.pos[0] + 2, z: p.pos[2] + 2, yaw: 1, guest: true, trait: false, seed: 9 });
  step(24);
  for (const q of Wounds.defs[id].parts || []) if (Wounds.sever(f, q.id)) { parts.push({ ...Debris.pieces[Debris.pieces.length - 1] }); names.push(id + '.' + q.id); }
  G.removeFoe(f.spot);
}
World.solids = [];
const N = +(ENV.N || 2000), bad = {}, T = [];
let never = 0, secs = 0;
for (let i = 0; i < N; i++) {
  Math.random.seed(1000 + i);
  const tilt = (i % 4) * 0.09,
    q = Object.assign(Object.create(BodyPiece.prototype), parts[i % parts.length], {
      x: [0, rnd(0.4, 1.4), 0], v: [rnd(-2, 2), rnd(0, 2), rnd(-2, 2)], w: [rnd(-6, 6), rnd(-6, 6), rnd(-6, 6)], q: [0, 0, 0, 1],
      ...{ t: 0, kt: -1, rest: 0, still_: 0, said: 0, lookT: 0, lay: null, lain: true, sunk: false, wetT: 0, life: 99, tree: null, act: {} },
      pose() {},
    });
  World.height = x => 5 + x * tilt;
  while (q.rest <= 0.4 && q.t < 20) q.step(1 / 60);
  secs += q.t;
  if (q.t >= 20) { never++; const k = names[i % parts.length] + ' tilt ' + tilt.toFixed(2); bad[k] = (bad[k] || 0) + 1; }
}
return { parts: names.length, N, never, share: +(100 * never / N).toFixed(2) + ' %', mean: +(secs / N).toFixed(2), bad };

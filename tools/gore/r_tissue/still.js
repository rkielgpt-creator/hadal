await boot();
Work.ms = 100;
UI.start(true, 0, 112);
step(510);
G.pause = async () => {};
Opt.v.hints = 0;
const p = G.player;
await G.travel('kelp', { land: true, seed: 112 });
await App.follow;
step(60);
for (const f of G.foes) f.dormant = true;
const parts = [];
for (const id of ['chorister', 'gleaner', 'widow', 'hound']) {
  const f = await G.spawnFoe(id, { x: p.pos[0] + 2, z: p.pos[2] + 2, yaw: 1, guest: true, trait: false, seed: 9 });
  step(24);
  for (const q of Wounds.defs[id].parts || []) if (Wounds.sever(f, q.id)) parts.push({ id: id + '.' + q.id, ...Debris.pieces[Debris.pieces.length - 1] });
  G.removeFoe(f.spot);
}
World.solids = [];
let bad = {}, n = 0, worst = 0;
Math.random.seed(typeof SD === 'undefined' ? 1 : SD);
for (let i = 0; i < 6000; i++) {
  const tilt = (i % 4) * 0.09, P0 = parts[(i >> 2) % parts.length],
    q = Object.assign(Object.create(BodyPiece.prototype), P0, {
      x: [0, rnd(0.4, 1.4), 0], v: [rnd(-2, 2), rnd(0, 2), rnd(-2, 2)], w: [rnd(-6, 6), rnd(-6, 6), rnd(-6, 6)], q: [0, 0, 0, 1],
      ...{ t: 0, kt: -1, rest: 0, still_: 0, said: 0, lookT: 0, lay: null, lain: true, sunk: false, wetT: 0, life: 99, tree: null, act: {} }, pose() {},
    });
  World.height = x => 5 + x * tilt;
  while (q.rest <= 0.4 && q.t < 20) q.step(1 / 60);
  worst = max(worst, q.t);
  if (q.t >= 20) { n++; const k = P0.id + ' tilt ' + tilt.toFixed(2); bad[k] = (bad[k] || 0) + 1; }
}
return { parts: parts.map(q => q.id), throws: 6000, never: n, bad, worst };

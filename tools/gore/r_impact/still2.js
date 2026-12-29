// follow one throw that never rests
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
const out = [];let shown = 0;
for (let i = 0; i < 2000 && shown < 3; i++) {
  if (names[i % parts.length] !== 'widow.armL' || i % 4 !== 3) continue;
  const run = log => { Math.random.seed(1000 + i);
    const tilt = (i % 4) * 0.09, q = Object.assign(Object.create(BodyPiece.prototype), parts[i % parts.length], { x: [0, rnd(0.4, 1.4), 0], v: [rnd(-2, 2), rnd(0, 2), rnd(-2, 2)], w: [rnd(-6, 6), rnd(-6, 6), rnd(-6, 6)], q: [0, 0, 0, 1], ...{ t: 0, kt: -1, rest: 0, still_: 0, said: 0, lookT: 0, lay: null, lain: true, sunk: false, wetT: 0, life: 99, tree: null, act: {} }, pose() {} });
    World.height = x => 5 + x * tilt; let k = 0;
    while (q.rest <= 0.4 && q.t < 20) { q.step(1 / 60); if (log && k++ % 60 === 0) out.push([q.t.toFixed(2), 'x', q.x.map(v => v.toFixed(3)).join(' '), 'v', vlen(q.v).toFixed(4), 'w', vlen(q.w).toFixed(4), 'rest', q.rest.toFixed(2), 'still_', (q.still_ || 0).toFixed(2), 'na', q.na, 'gap', (q.x[1] - World.height(q.x[0], q.x[2])).toFixed(4), 'r', q.r.toFixed(3), 'big', q.big.toFixed(3)].join(' ')); }
    return q; };
  if (run(false).t >= 20) { shown++; out.push('--- throw ' + i); run(true); }
}
return out.join('\n');

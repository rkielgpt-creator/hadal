// Saint Ebb is posed by springs, so this makes sure that it stays in one piece:
// through both halves of its fight and its death no joint is lost, and no hand,
// foot or head goes far under the floor. Prints what it found.
await boot();
step(30);
UI.start(true, 0, 112);
step(525);
G.clearFoes();
World.height = () => 0;
World.collide = (x, z) => [x, z];
const p = G.player;
p.reset([0, 0, 0], 0);
const f = await G.spawnFoe('ebb', { x: 0, z: 9, yaw: PI, seed: 1 }),
  y0 = f.pos[1],
  low = {},
  seen = new Set();
const look = () => {
  const as = f.state + (f.state === 'wind' || f.state === 'recover' ? '.' + f.move : '');
  seen.add(as);
  for (const q of f.rig.P) if (!q.every(isFinite)) throw Error('Saint Ebb lost a joint in ' + as);
  for (const b of [5, 9, 13, 15, 16, 18, 19]) {
    const y = f.rig.P[b][1] - y0;
    if (!(low[as]?.y < y)) low[as] = { y, b, at: +f.st.toFixed(2) };
  }
};
for (let i = 0; i < 60 * 60; i++) {
  p.inv = 9;
  p.hp = 100;
  if (i % 600 === 500) f.onHook();
  step(1);
  look();
}
f.hurt(99999, 9, { p: f.core(), dir: [0, 0, 1] });
for (let i = 0; i < 290; i++) {
  step(1);
  look();
}
for (const k of ['wind.left', 'wind.right', 'wind.both', 'wind.drop', 'stun', 'die']) if (!seen.has(k)) throw Error('never saw ' + k);
for (const k in low) if (low[k].y < -0.35) throw Error(`Saint Ebb is ${(-low[k].y).toFixed(2)} m under the floor in ${k}: bone ${low[k].b} at ${low[k].at} s`);
return JSON.stringify({ ebb: 'ok', lowest: Object.fromEntries(Object.entries(low).map(([k, v]) => [k, +v.y.toFixed(2)])) });

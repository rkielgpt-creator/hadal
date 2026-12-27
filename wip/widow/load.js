await boot();
step(30);
UI.start(true, 0, 112);
step(525);
G.clearFoes();
World.height = () => 0;
World.collide = (x, z) => [x, z];
const p = G.player;
p.takeHit = () => 'hit';
const f = await G.spawnFoe('widow', { x: 0, z: 4, yaw: Math.PI, seed: 5 });
console.log('spawned', f.state, f.sk.P.length);
step(60);
console.log('rest', f.state, f.sk.P[WDB.body].map(v => +v.toFixed(2)), 'pelvis', 'hands', [WDB.armL+2, WDB.armR+2, WDB.hisL+2, WDB.hisR+2].map(b => f.sk.P[b].map(v => +v.toFixed(2)).join(',')).join(' | '));
let bad = 0;
for (const q of f.sk.P) if (!q.every(isFinite)) bad++;
console.log('not finite', bad);
f.rouse(true);
f.mind.think = () => null;
step(240);
console.log('after waking', f.state, f.sk.P[WDB.body].map(v => +v.toFixed(2)), [WDB.armL+2, WDB.armR+2, WDB.hisL+2, WDB.hisR+2].map(b => f.sk.P[b].map(v => +v.toFixed(2)).join(',')).join(' | '));
for (const n of Object.keys(WID_MOVES)) {
  if (['notice','hit','die','open','spit'].includes(n)) continue;
  p.pos[0] = 0; p.pos[2] = f.pos[2] - 2.2; p.hp = 99;
  f.pos[0] = 0; f.pos[2] = 4; f.yaw = Math.PI;
  try {
    f.perform(n, { sure: true });
    let mx = 0;
    for (let i = 0; i < 260 && f.state === 'attack'; i++) step(1);
    bad = 0;
    for (const q of f.sk.P) if (!q.every(isFinite)) bad++;
    console.log(n, 'ok', f.state, 'nonfinite', bad);
  } catch (e) { console.log(n, 'FAILED', e.stack.split('\n').slice(0, 5).join(' / ')); }
}
f.hurt && f.takeHit;
f.hp = 1;
f.takeHit({ dmg: 50, kind: 'light', dir: [0, 0, 1], p: f.core(), from: p.pos });
step(300);
console.log('dead', f.dead, f.state);

// node tools/dry.mjs tests/porch.js --seed 112
// The Chapel of Ease has a floor that walks. Whoever stands on it goes with it, its ladders and an anchor lead up there, its rails hold, its Clerk reaches whoever is there,
// three knocks set it down once he is silent and not before, and when it has gone it takes its floor and its ladders with it.
const bad = [], check = (ok, what) => ok || bad.push(what);
await boot();
Work.ms = 1000;
window.NO_WORKER = 1;
UI.start(true, 0, 112);
await World.regrowing;
step(30);
await World.jump('test.levels', 5);
step(5);
G.clearFoes();
const p = G.player, n = World.nodes[1], I = { mag: 0, yaw: 0, run: false, cx: 0, cy: 0, cxr: 0 }, W = (x, z) => { const q = n.world(x, z); q[1] = World.land(q[0], q[2]); return q; };
Input.read = () => ({ ...I });
const A = W(-60, -54), B = W(-60, -44), y0 = yawOf(B, A), s = sin(y0), c = cos(y0);
p.reset(A, 0);
const f = await G.spawnFoe('chapel', { x: B[0], y: B[1], z: B[2], yaw: y0, seed: 5, lane: [[B[0] - s * 20, B[2] - c * 20], [B[0] + s * 5, B[2] + c * 5]] }), think = f.mind.think, sense = f.mind.sense;
const put = (x, z) => { const d = f.sk.attach(1, [x, 4.3, z]); p.reset(d.slice(), f.yaw); p.pos = d; p.floor = d[1]; };
f.mind.sense = () => 0;
p.maxHp = p.hp = 1e5;
step(60);
put(0.9, 1.4);
step(5);
const l0 = f.local(p.pos), w0 = f.pos.slice();
step(240);
const l1 = f.local(p.pos);
check(dist2(w0, f.pos) > 2.5, 'it does not walk: ' + dist2(w0, f.pos).toFixed(2));
check(f.aboard && hyp(l1[0] - l0[0], l1[1] - l0[1]) < 0.4, 'it leaves him behind: ' + l0 + ' → ' + l1);
f.lane = [f.pos.slice()];
step(60);
for (const L of Climbs.ladders.filter(l => l.D === f.deck_)) {
  const q = [L.x - sin(L.yaw), 0, L.z - cos(L.yaw)];
  q[1] = World.land(q[0], q[2]);
  p.reset(q, L.yaw);
  step(3);
  I.mag = 1;
  I.yaw = L.yaw;
  let t = 0;
  while (!f.aboard && t++ < 480) step(1);
  I.mag = 0;
  check(t < 480, 'no way up its ladder on side ' + L.s);
  step(10);
}
for (const a of [0.6, -0.6]) {
  put(0.9 * sign(a), 2.55);
  I.mag = 0.6;
  I.yaw = f.yaw + a * 2;
  step(80);
  I.mag = 0;
  check(f.aboard, 'its rail does not hold');
}
p.reset([f.pos[0] + s * 8, World.land(f.pos[0] + s * 8, f.pos[2] + c * 8), f.pos[2] + c * 8], y0 + PI);
step(5);
f.mind.sense = sense;
f.mind.think = () => null;
f.onHook({ part: 'house', dir: [0, 0, 1], p: f.core() });
step(70);
check(f.aboard, 'an anchor does not bring him up');
// what the Clerk does to whoever is there
for (const k of ['verge', 'rod', 'jolt', 'amen']) {
  let hit = false;
  for (const [x, z] of [[0.7, 1.9], [-0.9, 1.7], [0.2, 1.7], [1.1, 2.6]]) {
    put(x, z);
    f.ready();
    step(20);
    p.inv = 0;
    const was = p.hp;
    f.perform(k, { sure: true, hold: 0, wind: 1, rec: 1 });
    for (let i = 0; i < 200 && f.state === 'attack'; i++) step(1);
    if (p.hp < was) hit = true;
    if (hit) break;
  }
  check(hit, k + ' reaches nobody on the porch');
}
const strike = (part, i) => f.hurt(20, 10, { part, p: f.sk.P[i], dir: [0, 0, 1], by: p }), knock = () => { for (let i = 0; i < 3; i++) strike('door', 3), step(30); };
put(1.2, 1.5);
f.ready();
knock();
check(!f.still, 'it is set down while its Clerk says otherwise');
for (let i = 0; i < 12 && !f.mute; i++) strike('clerk', 5), step(20);
check(f.mute && !f.dead, 'its Clerk cannot be silenced');
step(280);
put(1.2, 1.5);
knock();
check(f.still && f.dead, 'three knocks do not set it down');
step(660);
check(f.sk.P[1][1] - f.pos[1] < 0.75, 'its floor stays up there: ' + (f.sk.P[1][1] - f.pos[1]).toFixed(2));
for (let i = 0; i < 900 && !f.gone; i++) step(1);
step(5);
check(f.gone && !f.filed && !Climbs.ladders.some(l => l.D === f.deck_), 'it leaves its floor or its ladders behind');
check(p.pos[1] - World.height(p.pos[0], p.pos[2], p.pos[1] + 1) < 0.2, 'he hangs in the air');
void think;
if (bad.length) throw Error(bad.length + ' faults:\n' + bad.join('\n'));
return 'porch ok';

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
const D = [];
for (const S of [1, 2, 3, 4, 5]) for (const part of ['treble']) for (const force of [3]) for (let k = 0; k < 8; k++) {
  Math.random.seed(S * 100 + k);
  G.clearFoes(); G.player.reset([0, 0, 0], 0);
  const f = await G.spawnFoe('chorister', { x: 0, z: 4, yaw: k * 0.8, part, seed: k + 1, guest: true, trait: false }), F = f.fall, dir = [sin(k * 2.4), 0.1, cos(k * 2.4)];
  if (f.dormant) f.wake(); f.mind.think = () => null; f.maxHp = f.hp = 1e4; step(20 + k * 3);
  const at = f.pos.slice(); f.fell({ p: f.core(), dir }, force); let t = 0; for (; t < 3 && !(F.speed < 0.45 && t > 0.3); t += 1 / 60) step(1);
  D.push(+dist2(at, f.pos).toFixed(2));
}
return D.sort((a, b) => a - b).join(' ');

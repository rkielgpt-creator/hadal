await boot();
Work.ms = 100;
UI.start(true, 0, 112);
step(510);
const p = G.player, seen = {}, R0 = Math.random;
Math.random = function () {
  const s = new Error().stack.split('\n').slice(2, 6).filter(l => /src\/core\/tissue/.test(l))[0];
  if (s) { const k = s.trim().replace(/^at /, ''); seen[k] = (seen[k] || 0) + 1; }
  return R0();
};
Math.random.seed = R0.seed;
const was = {}; 
for (const id of ['hermit', 'chorister', 'widow', 'hound', 'mourner']) {
  const f = await G.spawnFoe(id, { x: p.pos[0] + 2, z: p.pos[2] + 2, yaw: 1, guest: true, trait: false, seed: 9 });
  step(24);
  for (let i = 0; i < 6; i++) { f.inv = 0; f.hp = 9999; f.hurt(18, 5, { p: f.core(), n: [0, 0, -1], v: [0, 0, 9], dir: [0, 0, 1], swing: [1, 0.2 * i - 0.5, 0], heavy: i % 2 === 0, by: p, kind: i % 3 ? 'slash' : 'stab' }); step(12); }
  for (const q of Wounds.defs[id].parts || []) Wounds.sever(f, q.id);
  step(30);
  G.removeFoe(f.spot);
}
return { seen, random: typeof random, same: random === Math.random };

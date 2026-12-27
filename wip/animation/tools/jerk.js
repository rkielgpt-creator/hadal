// where does anything on him move faster than a body can? every change from one way of going to another, outside the blows themselves
await boot(); UI.start(true, 0, 112); step(300); World.height = () => 0; World.collide = (x, z) => [x, z]; G.clearFoes();
const p = G.player, g = p.rig, I = { mag: 0, yaw: 0, run: false, heavyHeld: false, atkHeld: false, castHeld: false, cx: 0, cy: 0, cxr: 0 }, out = [];
Input.read = () => ({ ...I }); Input.take = () => [];
const local = v => { const c = cos(p.yaw), s = sin(p.yaw); return [v[0] * c - v[2] * s, v[1], v[0] * s + v[2] * c]; };
const parts = { hand: () => vsub(g.P[13], p.pos), tip: () => vsub(vadd(g.P[13], vmul(g.swordD, 1.25)), p.pos), left: () => vsub(g.P[9], p.pos), head: () => vsub(g.P[5] || g.P[4], p.pos), hip: () => vsub(g.P[1], p.pos) };
const H = {}, rows = [];
let fightOn = false;
const tick = () => { p.st = 100; p.hp = 100; if (fightOn) G.fightT = 1; G.update(1 / 60); const o = {}; for (const k in parts) o[k] = local(parts[k]()); o.clip = p.body.motion ? 0 : 0; return o; };
const go = (name, before, act, n = 40) => { let A = tick(), B; for (let i = 0; i < before; i++) { A = B || A; B = tick(); } act(0); let line = {}; for (const k in parts) line[k] = [0, 0, 0, 0]; for (let i = 0; i < n; i++) { if (i) act(i); const C = tick(); for (const k in parts) { const v = vlen(vsub(C[k], B[k])) * 60, a = vlen(vadd(vsub(C[k], vmul(B[k], 2)), A[k])) * 3600; if (v > line[k][0]) { line[k][0] = v; line[k][1] = i; } if (a > line[k][2]) { line[k][2] = a; line[k][3] = i; } } A = B; B = C; }
  rows.push(name.padEnd(26) + Object.keys(parts).map(k => k + ' ' + line[k][0].toFixed(1) + 'm/s@' + line[k][1] + ' ' + (line[k][2]).toFixed(0) + '@' + line[k][3]).join('  ')); };
const still = () => { I.mag = 0; I.run = false; }, walk = () => { I.mag = .5; I.run = false; }, jog = () => { I.mag = 1; I.run = false; }, run = () => { I.mag = 1; I.run = true; };
const W = { still, walk, jog, run };
for (const a in W) for (const b in W) { if (a === b) continue; I.yaw = 0; W[a](); for (let i = 0; i < 130; i++) tick(); go(a + ' > ' + b, 4, W[b]); }
for (const a of ['jog', 'run', 'walk']) { for (const [n, y] of [['quarter', 1.57], ['round', 3.1]]) { I.yaw = 0; W[a](); for (let i = 0; i < 110; i++) tick(); go(a + ' ' + n, 4, () => { I.yaw = y; }, 50); } }
return rows.join('\n');

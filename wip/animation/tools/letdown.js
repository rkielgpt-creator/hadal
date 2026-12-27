await boot(); UI.start(true, 0, 112); step(300); World.height = () => 0; World.collide = (x, z) => [x, z]; G.clearFoes();
const p = G.player, g = p.rig, I = { mag: 0, yaw: 0, run: false, heavyHeld: false, atkHeld: false, castHeld: false, cx: 0, cy: 0, cxr: 0 }, out = [];
Input.read = () => ({ ...I }); Input.take = () => [];
const local = v => { const c = cos(p.yaw), s = sin(p.yaw); return [v[0] * c - v[2] * s, v[1], v[0] * s + v[2] * c]; }, f = v => v.map(x => x.toFixed(2)).join(',');
for (let i = 0; i < 200; i++) { p.st = 100; G.update(1 / 60); }
const S = GROUPS.sw.o; let was = null;
for (let i = 0; i < 34; i++) { p.st = 100; I.mag = 1; I.run = true; G.update(1 / 60); const d = local(g.swordD), P = p.mo.pose, y = P[S], t = P[S + 1], w = [sin(y) * cos(t), sin(t), cos(y) * cos(t)]; out.push(i + ' pose ' + (y * 57.3).toFixed(0) + '/' + (t * 57.3).toFixed(0) + ' wish ' + f(w) + ' blade ' + f(d) + ' turned ' + (was ? (acos(clamp(vdot(d, was), -1, 1)) * 57.3).toFixed(1) : '') + ' onSh ' + g.onSh.toFixed(2) + ' flat ' + !!g.flat + ' hand ' + f(local(vsub(g.P[13], p.pos)))); was = d; }
return out.join('\n');

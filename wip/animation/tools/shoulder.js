// how fast the blade goes from low to the shoulder and back when he stops and sets off
await boot(); UI.start(true, 0, 112); step(300); World.height = () => 0; World.collide = (x, z) => [x, z]; G.clearFoes();
const p = G.player, g = p.rig, I = { mag: 0, yaw: 0, run: false, heavyHeld: false, atkHeld: false, castHeld: false, cx: 0, cy: 0, cxr: 0 }, out = [];
Input.read = () => ({ ...I }); Input.take = () => [];
const local = v => { const c = cos(p.yaw), s = sin(p.yaw); return [v[0] * c - v[2] * s, v[1], v[0] * s + v[2] * c]; };
const run = (name, n, f) => { let was = null, L = [], tot = 0; for (let i = 0; i < n; i++) { p.st = 100; f(i); G.update(1 / 60); const d = local(g.swordD); if (was) { const a = acos(clamp(vdot(d, was), -1, 1)) * 57.3; L.push(a); tot += a; } was = d; if (ENV.EACH && i % +ENV.EACH === 0) out.push(name + ' ' + i + ' sp ' + hypot(p.v ? p.v[0] : 0, p.v ? p.v[1] : 0).toFixed(2) + ' dir ' + d.map(v => v.toFixed(2)).join(',') + ' hand ' + local(vsub(g.P[13], g.P[0] || p.pos)).map(v => v.toFixed(2)).join(',')); }
  const mx = Math.max(...L); out.push(name + ': turned ' + tot.toFixed(0) + '° in all, fastest ' + mx.toFixed(1) + '° a frame at frame ' + L.indexOf(mx) + ' · ' + L.map((v, i) => [v, i]).filter(q => q[0] > 6).map(q => q[1] + ':' + q[0].toFixed(0)).join(' ')); };
run('stand', 200, () => { I.mag = 0; }); out.length = 0;
run('run', 150, () => { I.mag = 1; I.run = true; }); run('halt', 60, () => { I.mag = 0; I.run = false; }); run('run', 150, () => { I.mag = 1; I.run = true; }); run('to a jog', 60, () => { I.run = false; }); run('to a run', 60, () => { I.run = true; }); run('to a walk', 60, () => { I.run = false; I.mag = .5; }); run('to a run', 60, () => { I.mag = 1; I.run = true; });
return out.join('\n');

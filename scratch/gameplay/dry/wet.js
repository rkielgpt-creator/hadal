window.STRICT = true; await boot(); Work.ms = 100; UI.start(true, 0, 112); step(510); G.pause = async () => {};
await G.travel('vents', { land: true, seed: 112 }); await App.follow; step(16);
const N = Object.keys(Rooms.defs || {}).filter(k => k.startsWith('vents.')); let some = 0, all = 0; const L = [];
for (const r of N) { const ok = await World.jump(r, 112).catch(() => false); if (ok === false) continue; await App.follow; step(5); const p = G.player.pos; let wet = 0, n = 0; for (let x = -11; x <= 11; x += 1) for (let z = -11; z <= 11; z += 1) { if (hypot(x, z) > 11) continue; const [a, b] = World.collide(p[0] + x, p[2] + z, 0.4, G.zMin, G.zMax); if (hypot(a - p[0] - x, b - p[2] - z) > 0.05) continue; n++; if (World.height(p[0] + x, p[2] + z) < -0.1) wet++; } all++; if (wet / n > 0.03) some++; L.push(r.slice(6) + ' ' + (100 * wet / n).toFixed(0)); }
console.log(some, all, L.join(', '));

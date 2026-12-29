step(30); G.pause = async () => {}; UI.start(true, 0, 77); await World.regrowing; step(520); while (G.cine) { G.cine.end(); G.cine = null; } G.cut = false;
const h = hands({ skill: 0.9, clumsy: 0, seed: 77, size: null });
for (let k = 1; k < 10; k++) { for (let i = 0; i < 300; i++) { h.frame(); step(1); if (i % 30 === 0) { G.player.hp = G.player.maxHp; await real(0); } } run(8, 8); await snap(k * 5 + ' s' + (G.cut ? ' (scene)' : '')); while (Layer.top) { Layer.close(Layer.top.el); App.paused = false; } }
return 'ok';

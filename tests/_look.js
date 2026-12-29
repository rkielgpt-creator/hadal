step(30); G.pause = async () => {}; UI.start(true, 0, 77); await World.regrowing; step(520); while (G.cine) { G.cine.end(); G.cine = null; }
const h = hands({ skill: 0.75, clumsy: 0, seed: 77, size: null });
for (let k = 1; k < 7; k++) { for (let i = 0; i < 420; i++) { h.frame(); step(1); if (i % 30 === 0) { G.player.hp = G.player.maxHp; await real(0); } } run(10, 10); await snap(k * 7 + ' s'); while (Layer.top) { Layer.close(Layer.top.el); App.paused = false; } }
return 'ok';

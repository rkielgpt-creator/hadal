step(30); G.pause = async () => {}; UI.start(true, 0, 77); await World.regrowing; step(520); while (G.cine) { G.cine.end(); G.cine = null; }
const h = hands({ skill: 0.75, clumsy: 0, seed: 77, size: null }); let out = [];
for (let i = 0; i < 1500; i++) { h.frame(); step(1); if (i % 30 === 0) { G.player.hp = G.player.maxHp; await real(0); } }
for (let k = 0; k < 24; k++) { for (let i = 0; i < 18; i++) { if (!G.cut) h.frame(); step(1); } out.push((25 + k * 0.3).toFixed(1) + ':' + (G.cut ? 'cut' : '') + (G.cine ? 'cine' : '') + (Layer.top ? 'layer' : '')); run(6, 6); await snap((25 + k * 0.3).toFixed(1) + ' s ' + (G.cut ? 'scene' : '')); }
return out.join(' ');

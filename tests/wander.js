// far -t 30 "python3 tools/manifest.py; node tools/play.mjs tests/wander.js --where parish --size 852x393 --cols 3 --each 560 --out shots/wander_parish"
// Three minutes with somebody who has thumbs and loses his way (tests/kit/hands.js), a picture every fourteen seconds as the player sees it: is there something to see, to do,
// a way one can read, and light enough? He cannot die. --seed for another land. Where he stood is printed: the same place twice in a row, and he was stuck.
const region = window.WHERE || 'parish', seed = window.SEED || 112;
step(30); UI.start(true, 0, seed); await World.regrowing; step(520); await App.follow;
if (region === 'shoal') { G.kindle(G.beacons.find(b => b.id === 'shoal.first')); await G.followCurrent(); } else { await G.travel(region, { land: true, seed }); await App.follow; }
G.pause = async () => {};
const h = hands({ skill: 0.7, clumsy: 0, seed, size: null }), at = [];
for (let k = 1; k < 13; k++) {
  for (let i = 0; i < 840; i++) { h.frame(); step(1); if (i % 30 === 0) { G.player.hp = G.player.maxHp; await real(0); } }
  while (Layer.top) { Layer.close(Layer.top.el); App.paused = false; }
  at.push(G.player.pos.map(v => Math.round(v)).join(','));
  run(14, 14); await snap(region + ' ' + k * 14 + ' s');
}
return at.join('  ') + '  ' + JSON.stringify(h.did || {}).slice(0, 300);

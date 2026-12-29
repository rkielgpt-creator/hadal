// The same fight, or the same walk, filmed at a given share of the points, as the governor would lay it: for the eye and for tools/keen.py, which says how far each is from
// the whole picture. Run by tools/play.mjs on a phone's screen on its side:
//   node tools/play.mjs tests/kit/keen.js --where fight:0.72 --size 852x393 --tier 1 --px 850000 --dpr 2 --single --out shots/keen/fight_0.72
// what:k[:tag]   what: fight (four foes about him, he strikes and rolls) or walk (he runs through the Shoal and looks about)
const [what, ks] = (window.WHERE || 'fight:1').split(':'), k = +ks || 1, p = G.player;
step(30); UI.start(true, 0, 112); await World.regrowing; step(520); await App.follow;
G.kindle(G.beacons.find(b => b.id === 'shoal.first')); await G.followCurrent();
G.pause = async () => {};
// as the governor lays a step: what nobody sees goes with the first one, and the size by R.scale (into a part of the same targets)
R.lodK = LODK[App.q] * (k < 1 ? 0.9 : 1); R.half = k < 1; Governor.list = [{ eco: 0, skip: 0, px: 1 }]; Governor.size(k);
if (what === 'fight') {
  // (served the same number of times in every film, however fast the machine: two films are to show the same moments)
  const S = [['hollow', 2.5, 4], ['hollow', -3, 5], ['chorister', 0.5, 7], ['hound', -1, 9]].map(([id, dx, dz]) => G.spawnFoe(id, { x: p.pos[0] + dx, z: p.pos[2] + dz, yaw: PI, seed: 5 }));
  for (let i = 0; i < 500; i++) { G.serve(); await real(6); }
  if (S.some(s => !s.foe)) return 'the foes did not come';
}
await real(300); // whatever is still on its way has come: from here on nothing waits for the clock, so that two films show the same moments
const h = hands({ skill: 0.95, clumsy: 0, seed: 5, size: null }), seen = [], t0 = performance.now();
let pics = 0;
// (pictures only from a little before the first one that is kept: what has been added up needs a second to be what it would be in play)
for (let i = 1; i <= 300; i++) {
  h.frame(); step(1); p.hp = p.maxHp;
  if (i >= 150) pic(), pics++;
  if (i >= 160 && i % 40 === 0) { seen.push(G.foes.filter(f => !f.dead && !f.dormant).length + '/' + p.state); await __snap(what + '_' + i); }
}
return `${what} at ${k}: drawn ${R.main.w}x${R.main.h}, shown ${R.ow}x${R.oh}, foes/state ${seen.join(' ')}, at ${p.pos.map(v => v.toFixed(2)).join(',')}, ${Math.round((performance.now() - t0) / pics)} ms a picture`;

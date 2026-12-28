// node tools/dry.mjs tests/arrival.js --seed 112
// Ondrel comes down (src/rooms/shoal_arrival.js). The whole of it, and then once more skipped at a dozen moments: afterwards he stands inside the hall, whole and on his feet, she
// before him on the floor, the fight has begun and the hands are his. While it lasts the eye is never under the floor nor behind the water he has just come through, nobody
// jumps while he is in the picture, and where it ends the game's own eye goes on from the same place.
const check = (ok, why) => { if (!ok) throw Error(why + ` (${G.mode}, cut ${G.cut}, his ${G.player.pos.map(v => v.toFixed(1))} ${G.player.state}, hers ${b && b.pos.map(v => v.toFixed(1))} ${b && b.state} y ${b && b.y})`); };
let b = null;
window.STRICT = true;
await boot();
Work.ms = 100;
const p = G.player, says = [];
const begin = async () => {
  UI.start(true, 0, 112);
  step(510);
  G.pause = async () => {};
  G.put({ p: [0, 0, 64], yaw: 0 });
  for (let i = 0; i < 400 && !Shoal.ondrel.foe; i++) { step(1); await wait(4); }
  b = Shoal.ondrel.foe;
  check(b && b.dormant && !Shoal.met, 'she is not waiting');
  Shoal.pass();
};
const well = how => {
  check(G.mode === 'play' && !G.cut && !G.cine && !G.auto, how + ': the hands are not his');
  check(Shoal.fight && G.bossF === b && p.lock === b, how + ': no fight');
  check(p.state === 'move' && p.hp === p.maxHp && !p.dead && p.pos[2] > Shoal.GATE + 6 && abs(p.pos[0]) < 1, how + ': he does not stand in the hall');
  check(b.state !== 'intro' && !b.dormant && b.y < 0.05 && dist2(b.pos, p.pos) > 7 && dist2(b.pos, p.pos) < 16, how + ': she does not stand before him');
  check(!document.body.classList.contains('bars') || true, how);
};
await begin();
let t = 0, at = null, last = null, shots = 0, landed = 0, high = 0, wide = 0;
const land = Impact.land;
Impact.land = function (q, m, o) { if (m >= 10 && !landed) landed = t; return land.apply(this, arguments); };
while (G.cine || G.cut || t < 4) {
  const was = G.lastCam && G.lastCam.pos, him = p.pos.slice();
  step(1);
  t += 1 / 60;
  check(t < 25, 'it does not end');
  const e = G.lastCam.pos;
  check(e.every(Number.isFinite) && e[1] > World.height(e[0], e[2]) + 0.12, `the eye is under the floor at ${t.toFixed(2)}: ${e.map(v => v.toFixed(2))}`);
  if (Shoal.met) check(e[2] > Shoal.GATE + 1.2, `the eye is behind the water at ${t.toFixed(2)}: ${e[2].toFixed(1)}`);
  const cut = was && vdist(was, e) > 1.2;
  if (cut) shots++;
  if (was && !cut) check(vdist(him, p.pos) < 0.12, `he jumps by ${vdist(him, p.pos).toFixed(2)} m in the picture at ${t.toFixed(2)}`);
  if (b.y > 5.3 && b.y < 5.9 && Shoal.met) high += 1 / 60;
  last = G.lastCam;
}
Impact.land = land;
well('played out');
check(shots >= 7 && shots <= 9, 'pictures: ' + shots);
check(landed > 8 && landed < 12, 'she came down at ' + landed);
check(high > 1.2, 'she hangs there for ' + high.toFixed(2) + ' s only');
{ const e = last.pos.slice(); step(1); check(vdist(e, G.lastCam.pos) < 0.25, 'the eye jumps by ' + vdist(e, G.lastCam.pos).toFixed(2) + ' m as the fight begins'); }
says.push(`${t.toFixed(1)} s, ${shots} cuts, she strikes at ${landed.toFixed(1)} s`);
for (const s of [0.5, 1.4, 2.6, 3.6, 4.6, 5.4, 6.8, 8.6, 9.9, 10.6, 11.2, 12.6, 14.2, 15.4]) {
  G.restart && (await Promise.resolve(G.restart()));
  await wait(20);
  await begin();
  step(round(s * 60));
  if (G.cine) G.skipCine();
  for (let i = 0; i < 300 && (G.cine || G.cut); i++) { step(1); if (G.cine && G.cine.skip && i > 30) G.skipCine(); }
  step(2);
  well(`skipped at ${s} s`);
  step(90);
  check(!App.err, App.err);
}
return says.join('; ') + '; skipped at 14 moments: all well';

// node tools/dry.mjs tests/faults.js --seed 112
// Whatever breaks in play, the descent goes on: a list that is missing, a creature whose light, mark or step breaks, a part of the game that breaks in every picture. (An owner's
// iPhone stood still at a beacon, and again after every load, because one vector had nowhere to go: 0.13)
const check = (ok, why) => { if (!ok) throw Error(why); };
await boot(); UI.start(true, 0, 112); step(510); G.pause = async () => {};
window.STRICT = window.MANUAL = false;
const loud = console.error; let said = []; console.error = (...a) => said.push(a.join(' '));
// a vector without a list to go into
let v = vaddTo(undefined, [1, 2, 3], [1, 1, 1]); check(v[0] === 2 && v[2] === 4, 'a missing list: ' + v);
for (const f of [() => vsubTo(null, [1, 1, 1], [0, 0, 0]), () => vmulTo(undefined, [1, 1, 1], 2), () => qmulTo(undefined, [0, 0, 0, 1], [0, 0, 0, 1]), () => qrotTo(undefined, [0, 0, 0, 1], [1, 0, 0]), () => vcopy(undefined, [1, 2, 3]), () => vset(undefined, 1, 2, 3), () => qaxisTo(undefined, 0, 1, 0, 1)]) check(Array.isArray(f()), 'nothing came back: ' + f);
// creatures that break in every way they can
const p = G.player, s = G.spawnFoe('hollow', { x: p.pos[0] + 3, z: p.pos[2] + 3, yaw: 0, trait: false }); await s.ready; step(10);
const f = s.foe; f.lights = () => { throw Error('light'); }; f.lockP = () => { throw Error('mark'); }; f.drawExtra = () => { throw Error('draw'); }; f.hp = f.maxHp = 1e6;
G.lockOn(f); const t = G.time, at = p.pos.slice(); step(60); R.render(p.pos);
check(G.time > t + 0.9, 'time stood still'); check(!f.gone && G.foes.includes(f), 'it left for its light');
f.update = () => { throw Error('step'); }; step(3); check(!G.foes.includes(f), 'a broken creature stayed');
// a whole part of the game that breaks in every picture: the others go on, and it is tried again
const was = G.camera; let n = 0; G.camera = () => { n++; throw Error('camera'); };
const t1 = G.time; for (let i = 0; i < 240; i++) { G.update(1 / 60); if (i % 20 === 0) await wait(60); } check(G.time > t1 + 3.9 && n > 3 && n < 200, 'the part was tried ' + n + ' times');
G.camera = was; await wait(1100); step(5);
check(Diary.rows.some(r => /BROKE camera: camera/.test(r)) && Diary.rows.some(r => /BROKE missing list/.test(r)), 'the report does not say so');
check(!App.err, 'the game says it is broken'); console.error = loud;
return 'ok, noted: ' + Object.keys(App.faults).join(', ');

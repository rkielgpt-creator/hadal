// the wave game, resting, dying, saving and coming back, every body's joints looked at after every step
await boot(); Work.ms = 60; const out = new Map(), region = 'parish', seed = 112, p0 = () => G.player;
const look = w => { for (const f of [...G.foes, G.player]) { if (!f.pos) continue; const g = f.rig || f.sk || f, P = g.P; if (!P || !P[0] || P[0].length !== 3 && !Array.isArray(P[0])) continue; for (const [n, L] of [['P', P], ['R', g.R], ['mineP', g.mine && g.mine.P]]) { if (!L) continue; const a = []; for (let i = 0; i < L.length; i++) if (!L[i]) a.push(i); if (a.length) { const k = `${f === G.player ? 'HERO' : f.spot ? f.spot.id : f.name} ${n} of ${L.length} lacks ${a[0]}..${a[a.length - 1]} (${a.length})`; if (!out.has(k)) out.set(k, `${w} t${G.time.toFixed(1)} dormant ${!!f.dormant} within ${!!f.within} far ${!!f.far} state ${f.state} opts ${JSON.stringify(f.spot && f.spot.o && { ...f.spot.o, x: 0, z: 0 }).slice(0, 120)}`); } } } };
const q = { P: null }, jerk = () => { for (const f of [...G.foes, G.player]) { const P = (f.rig || f.sk || f).P; if (!P || !P[0] || P[0].length !== 3) continue; const n = 3 * Math.min(12, P.length); try { Snd.jerks({ P, at: new Float32Array(n), u: new Float32Array(n), fresh: true, k: 3 }, 1 / 60); } catch (e) { const k = 'SOUND BREAKS ' + (f === G.player ? 'HERO' : f.spot ? f.spot.id : f.name); if (!out.has(k)) out.set(k, `t${G.time.toFixed(1)} dormant ${!!f.dormant} within ${!!f.within} far ${!!f.far} state ${f.state}`); } } };
UI.start(true, 0, seed); step(510); G.pause = async () => {};
G.kindle(G.beacons.find(b => b.id === 'shoal.first')); await G.followCurrent(); await App.follow; step(16);
if (region !== 'shoal') { await G.travel(region, { land: true, seed }); await App.follow; }
const h = eval(await (await fetch('tests/kit/hands.js')).text())({ skill: 0.8, clumsy: 0.1, seed, size: [393, 852] });
const go = async (w, n, f) => { for (let i = 0; i < n; i++) { try { f && f(i); step(1); } catch (e) { const k = 'STEP BREAKS ' + (e.stack || e).split('\n').slice(0, 4).map(l => l.trim().replace(/\(?.*\/(src\/[^)]*)\)?/, '$1')).join(' < '); if (!out.has(k)) out.set(k, w); } look(w); if (i % 3 === 0) jerk(); if (i % 30 === 0) await wait(1); } };
const fight = i => { const p = G.player; p.hp = Math.max(p.hp, 40); h.frame(); if (Layer.top && i % 90 === 0) { Layer.close(Layer.top.el); App.paused = false; } };
for (let round = 0; round < 2; round++) {
  const b = G.beacons.find(b => b.on && b.node != null) || G.beacons.find(b => b.on); if (b) { G.put(G.placeOf(b.id)); await go('at the beacon', 60); G.rest(b); await go('rests', 90); while (Layer.top) { Layer.close(Layer.top.el); App.paused = false; } if (Toll.can(b)) Toll.start(b); }
  await go('waves', 3000, fight); G.player.hp = 1; await go('dies', 700, i => { if (i === 3 && G.player.hurt) try { G.player.hurt(999, 99, {}); } catch (e) {} });
  while (Layer.top) { Layer.close(Layer.top.el); App.paused = false; } await go('wanders', 1800, fight);
  try { await Save.now('x'); await Save.leave(); await G.restart(); if (Save.resume(0)) { await G.resume(); await App.follow; } } catch (e) { out.set('RELOAD ' + e.message, 1); }
  await go('after reload', 400);
}
return `${region} ${seed}: ` + ([...out].map(([k, v]) => k + ' :: ' + v).join('\n') || 'whole');

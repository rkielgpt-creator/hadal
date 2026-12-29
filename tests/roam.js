// MIN=20 REGION=kelp CLUMSY=0.5 SKILL=0.6 node tools/dry.mjs tests/roam.js --seed 7
// Somebody plays for so many minutes on a phone-sized screen with real sticks and buttons (tests/kit/hands.js), and somebody else watches (tests/kit/watch.js).
// AT=lair|toll|ondrel: what he does there. REGION: where he starts (nothing: the opening as it is; shoal: beyond it). GOD=1: he is given his life back. HASTY=1: he taps without reading, twice, and opens and shuts everything. It prints what cannot be, the most frequent first.
const MIN = +(ENV.MIN || 10), SEED = +(ENV.WORLD || ENV.SEED || 112), size = (ENV.SIZE || '393x852').split('x').map(Number);
[document.documentElement.cw, document.documentElement.ch] = size;
await boot(); Work.ms = 100; { const wall = setTimeout; setTimeout = window.setTimeout = (f, ms = 0, ...a) => wall(f, ms / 10, ...a); } // the page's own delays, at the pace at which the game runs here
 Input.device('touch'); G.pause = async () => {};
const W = eval(await (await fetch('tests/kit/watch.js')).text())({ skin: ENV.SKIN !== '0', trace: ENV.TRACE || '' });
const H = eval(await (await fetch('tests/kit/hands.js')).text())({ skill: +(ENV.SKILL || 0.6), clumsy: +(ENV.CLUMSY || 0.4), seed: SEED, size, hasty: !!ENV.HASTY });
W.loud = 1; const log = [], told = new Set(); H.onStuck = (at, to) => W.say('gets stuck on a clear way', World.node?.tpl || G.region, 'at ' + at.map(v => v.toFixed(2)) + ' to ' + (to || []).map(v => (+v).toFixed(1)) + ' walk ' + World.walk(at[0], at[2], at[1]).toFixed(2) + ' speed ' + G.player.sp.toFixed(1) + ' solids ' + World.blockers(at[0], at[2], 1).filter(q => hypot(q[0] - at[0], q[1] - at[2]) < q[2] + 0.6).map(q => q.slice(0, 3).map(v => v.toFixed(1)) + (q.top ? '^' + q.top.toFixed(1) : '')).join(' ') + ' foes ' + G.foes.filter(f => dist2(f.pos, at) < 3).map(f => f.kindName + ':' + f.state + '@' + dist2(f.pos, at).toFixed(1)).join(' ') + ' next ' + (H.path || []).slice(0, 4).map(q => q[0] + ',' + q[2]).join(' '));
UI.start(true, 0, SEED);
if (ENV.REGION) { step(520); await App.follow; if (ENV.REGION === 'shoal') { G.kindle(G.beacons.find(b => b.id === 'shoal.first')); await G.followCurrent(); } else await G.travel(ENV.REGION, { land: true, seed: SEED }); await App.follow; }
// AT=lair: before the keeper of the region. AT=toll: ringing the bell at the landing
if (ENV.AT === 'lair') { const r = World.realm; for (let i = 0; r.front() && i < 100; i++) r.decide(...r.front()); const n = r.nodes.find(n => n.kind === 'lair'), at = { p: [n.x - sin(n.yaw) * n.r * 0.8, n.y, n.z - cos(n.yaw) * n.r * 0.8], yaw: n.yaw }; await World.settle(at.p, false); G.put(at); step(2); await Promise.all(G.queue.filter(s => s.o.keeper).map(s => s.ready)); step(14); }
if (ENV.AT === 'ondrel') { step(520); Shoal.hermit.foe.die(); step(60); for (let i = 0; i < 2500 && Scenes.now; i++) { step(1); if (Scenes.now && Scenes.now.held) G.skipCine(); } G.kindle(Shoal.last); G.put({ p: [0, 0, 70], yaw: 0 }); step(18); G.use(); }
const toll = () => { const b = G.beacons.find(b => b.on && b.node != null); if (b && Toll.can(b) && !Toll.on && !G.player.dead && G.mode === 'play' && !G.cut && !Layer.top) { G.put(G.placeOf(b.id)); step(5); Toll.start(b); } };
// TIME=1 (with --here): how long each frame of the game takes, and what happened in the longest ones
const T = [], slow = []; let news = []; if (ENV.TIME) for (const e of ['kill', 'hit', 'sever', 'riposte', 'ground', 'lit', 'unground', 'room', 'hurt', 'break', 'kindle', 'teach', 'line', 'spill', 'load', 'region']) Bus.on(e, q => news.push(e + (q && q.node ? ' ' + (q.node.tpl || '') : q && q.foe ? ' ' + (q.foe.kindName || '') : '')));
const timed = () => { news = []; const n0 = G.foes.length, t = performance.now(); step(1); const ms = performance.now() - t; T.push(ms); if (ms > 12 && typeof process !== 'undefined' && process.hrtime) (globalThis.WINDOWS = globalThis.WINDOWS || []).push([Number(process.hrtime.bigint() / 1000n) - ms * 1000, ms * 1000]); if (ms > 6) slow.push([ms, `${ms.toFixed(1)} ms  t${G.time.toFixed(1)} ${G.region} ${World.node?.tpl || ''} foes ${n0}->${G.foes.length} ${G.player.state} jobs ${World.jobs.size} ${[...new Set(news)].slice(0, 5).join(', ')}`]); };
const rooms = new Set(), deaths = G.deaths; let quiet = 0, paused = 0, unkept = 0;
for (const e of ['freed', 'kill', 'death', 'room', 'region', 'kindle', 'rest', 'hurt', 'boss', 'sever', 'riposte']) Bus.on(e, () => (H.did['* ' + e] = (H.did['* ' + e] || 0) + 1));
Bus.on('room', e => e.node && rooms.add(G.region + ' ' + e.node.tpl)); const t0 = Date.now();
// PROBE='196.9:js': what that says when the clock of the game gets there
const [pt, ...pj] = (ENV.PROBE || '').split(':'); let probe = pj.length ? pj.join(':') : null;
for (let i = 0; i < MIN * 3600; i++) {
  if (probe && G.time >= +pt) { console.log('PROBE ' + JSON.stringify(eval(probe))); probe = null; }
  H.frame(); if (ENV.GOD && G.player.hp < 40 && !G.player.dead) G.player.hp = G.player.maxHp;
  if (!App.paused) ENV.TIME ? timed() : step(1); if (App.paused && !Layer.top) { await wait(8); if (++paused > 320) { W.say('paused with nothing open', G.region + ' ' + G.mode, H.last || ''); App.paused = false; paused = 0; } } else paused = 0;
  if (i % 20 === 0) await wait(0); if (i % 600 === 0) { await App.follow; await Promise.all([...World.jobs.values()].map(j => j.catch(() => {}))); }
  if (ENV.AT === 'toll' && i % 600 === 60) toll();
  // SAVE=1: every now and then he puts the game down and takes it up again, and has to find himself where he was
  if (G.mode === 'play' && !G.moving && Save.live < 0 && !Layer.top) { if (++unkept === 400) W.say('plays, and nothing is kept', G.region, H.last || ''); } else unkept = 0;
  if (ENV.SAVE && i % 1500 === 1400 && Save.live >= 0 && G.mode === 'play' && !Layer.top && !App.paused && !G.moving) {
    const p = G.player, was = { r: G.region, still: G.still(), pos: p.pos.slice(), hp: p.hp, home: G.home, at: G.lit[G.home], kills: G.kills, nacre: Growth.nacre, need: G.region === 'shoal' && !G.home }, slot = Save.live;
    await Save.now('test'); await G.restart(); await wait(5);
    if (!Save.resume(slot)) W.say('a save that cannot be read', was.r); else { await G.resume(); await App.follow; step(8); await wait(2);
      const d = hypot(p.pos[0] - was.pos[0], p.pos[2] - was.pos[2]);
      if (G.mode !== 'play' || G.cut) W.say('taken up again, and not in play', G.mode + ' ' + was.r); else if (was.still && G.region !== was.r) W.say('taken up in another region', was.r + ' to ' + G.region); else if (was.still && d > 1.5) W.say('taken up in another place', G.region + ' ' + (World.node?.tpl || ''), d.toFixed(1) + ' m from ' + was.pos.map(v => v.toFixed(1)), d);
      if (Growth.nacre !== was.nacre) W.say('nacre changed over a save', was.nacre + ' to ' + Growth.nacre); H.did.resumed = (H.did.resumed || 0) + 1; H.goal = null; } }
  if (G.mode === 'title' || G.mode === 'end') { quiet++; if (quiet > 600) { quiet = 0; UI.start(true, 0, SEED + i); } }
}
T.sort((x, y) => x - y); const at = k => (T[Math.floor(T.length * k)] || 0).toFixed(2);
if (ENV.TIME && globalThis.WINDOWS && typeof require === 'undefined') console.log('WINDOWS ' + JSON.stringify(globalThis.WINDOWS.map(w => w.map(Math.round))));
if (ENV.TIME) console.log(`a frame of the game: half under ${at(0.5)} ms, 95% ${at(0.95)}, 99% ${at(0.99)}, 99.9% ${at(0.999)}, most ${at(0.99999)}; over 6 ms: ${slow.length} of ${T.length}\n` + slow.sort((a, b) => b[0] - a[0]).slice(0, 26).map(q => q[1]).join('\n'));
return [`${MIN} min in ${((Date.now() - t0) / 1000).toFixed(0)} s, ${rooms.size} kinds of room, ${G.deaths - deaths} deaths, ${H.stuck} times stuck, ${G.region}/${G.mode}`, JSON.stringify(H.did), 'sizes ' + JSON.stringify(W.grew.filter((_, i, a) => i === 0 || i === a.length - 1 || i === a.length >> 1)), W.report(+(ENV.MOST || 70))].join('\n');

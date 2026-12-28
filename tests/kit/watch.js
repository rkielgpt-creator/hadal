// Somebody who watches the game being played, frame after frame, and writes down whatever cannot be: jumps, floating, sinking, bodies in walls, skin torn
// out of shape, states that never end, an eye inside things, flickering words, sounds piled up, lists that only grow. For tests/roam.js, tools/play.mjs and any test.
//   const W = eval(await (await fetch('tests/kit/watch.js')).text())({ skin: 1 });    after boot. Then play. W.report() says what was seen, the most frequent first
// It never changes anything of the game.
(({ skin = 1, where = () => '', trace = '' } = {}) => {
  const seen = new Map(), was = new Map(), W = { seen, frames: 0, mute: 0, max: {} };
  const here = () => { const p = G.player.pos, n = World.node; return `${G.region}${n && n.tpl ? ' ' + n.tpl + '#' + n.id : ''} at ${p.map(v => (+v).toFixed(1))} t${G.time.toFixed(1)} ${where()}`; };
  const say = (W.say = (kind, who, detail = '', size = 1) => {
    const k = kind + ' | ' + who; let e = seen.get(k);
    if (!e) seen.set(k, (e = { n: 0, worst: -1e9, detail: '', at: '', last: -9, spells: 0 }));
    e.n++; if (W.frames - e.last > 30) e.spells++; e.last = W.frames;
    if (size > e.worst) (e.worst = size), (e.detail = detail), (e.at = here());
  });
  // trace: a pattern. The first time something fits it, whoever it is about is followed for 40 frames and written down
  const follow = o => { if (W.tr && W.tr.o === o && W.tr.n > 0) { W.tr.n--; const n = v => (+v).toFixed(2); (W.trail = W.trail || []).push(`${G.time.toFixed(3)} ${o.state}${o.move ? '/' + o.move : ''} ${n(o.st ?? o.ct)} p ${o.pos.map(n)} yaw ${n(o.yaw)} v ${(o.v || []).map(n)} push ${(o.push && o.push.map ? o.push : []).map(n)} walk ${n(World.walk(o.pos[0], o.pos[2], o.pos[1]))} want ${o.want ? n(o.want.x) + ',' + n(o.want.z) : ''} stuck ${n(o.stuck || 0)} bent ${n(o.bent || 0)} line ${o.line || ''} goal ${(o.goal || []).map ? (o.goal || []).map(n) : ''} fall ${o.fall && o.fall.on ? 1 : 0}${o.astray ? ' astray' : ''} hero ${G.player.pos.map(n)}`); } };
  const mark = (o, text) => { if (trace && !W.tr && new RegExp(trace).test(text)) W.tr = { o, n: 40 }, (W.trail = [text + '  ' + here()]); };
  const name = f => (f.spot ? f.spot.id : f.kindName || f.name || '?') + (f.o_part || f.part ? ':' + (f.part || '') : '');
  const fin = v => (Array.isArray(v) || ArrayBuffer.isView(v) ? v.every(Number.isFinite) : Number.isFinite(v));
  // ───── what may move by itself
  let moved = 1; // the hero was set down somewhere, or the scene cut: nothing before counts
  { const r = Player.prototype.reset; Player.prototype.reset = function (...a) { moved = 2; return r.apply(this, a); }; }
  const long = new Map();
  const lasts = (who, key, on, s, dt) => { const k = who + key; const v = on ? (long.get(k) || 0) + dt : 0; long.set(k, v); return v > s && v - dt <= s; };
  // ───── is the skin whole? A few edges of a few triangles of one body each frame, as long as they are in the model
  let turn = 0;
  const v3 = (d, i) => { const h = d.st >> 1, a = d._u16 || (d._u16 = new Uint16Array(d.ab)); return [0, 1, 2].map(k => d.lo[k] + (d.ext * a[i * h + k]) / 65535); };
  const put = (d, i, row, off) => {
    const p = v3(d, i), b = d._u8 || (d._u8 = new Uint8Array(d.ab)), o = i * d.st + 20, B = R.bones, out = [0, 0, 0]; let w = 0;
    for (let j = 0; j < 4; j++) { const k = b[o + 4 + j] / 255; if (!k) continue; const q = (row * MAXB + off + b[o + j]) * 12; w += k; for (let c = 0; c < 3; c++) out[c] += k * (B[q + c * 4] * p[0] + B[q + c * 4 + 1] * p[1] + B[q + c * 4 + 2] * p[2] + B[q + c * 4 + 3]); }
    return w ? out.map(v => v / w) : null;
  };
  const cloth = a => a.free || a.cloth;
  const whole = () => {
    const L = R.actors.filter(a => a.mesh && a.mesh.cpu && a.skin && a.row >= 0 && !a.hide); if (!L.length) return;
    const a = L[turn++ % L.length], d = a.mesh.cpu, o = G.foes.find(f => (f.acts || [f.act]).includes(a)), who = o ? name(o) + (o.dead ? ' dead' : '') : G.player.body.actors.includes(a) ? 'hero' : 'thing', nm = a.mesh._name || (a.mesh._name = Object.keys(Assets.all).find(k => Assets.all[k] === a.mesh) || '?');
    for (let n = 0; n < 24; n++) {
      const t = ((Math.imul(W.frames * 31 + n * 7919, 2654435761) >>> 0) % ((d.k / 3) | 0)) * 3, i = [d.ix[t], d.ix[t + 1], d.ix[t + 2]], P = i.map(q => put(d, q, a.row, a.off || 0)), Q = i.map(q => v3(d, q));
      if (P.some(q => !q)) continue;
      if (!P.every(fin)) return say('skin not a number', who + ' ' + nm);
      for (let e = 0; e < 3; e++) { const l = vdist(P[e], P[(e + 1) % 3]), m = vdist(Q[e], Q[(e + 1) % 3]); if (l > m * 3.5 + 0.55) say('skin torn long', who + ' ' + nm, `${l.toFixed(2)} m for ${m.toFixed(3)}, bones ${[i[e], i[(e + 1) % 3]].map(q => { const u = d._u8, o = q * d.st + 20; return [0, 1, 2, 3].filter(j => u[o + 4 + j] > 20).map(j => u[o + j] + ':' + (u[o + 4 + j] / 255).toFixed(1)).join('+'); }).join(' to ')} at ${Q[e].map(v => v.toFixed(2))}${o && o.lost && Object.keys(o.lost).length ? ' LOST ' + Object.keys(o.lost) : ''}${o ? ' ' + o.state + (o.move ? '/' + o.move : '') : ' ' + G.player.state}`, l); }
    }
  };
  // ───── one body on its feet
  const body = (o, id, dt, air) => {
    const say = (k, w, d, z) => (mark(o, k + ' | ' + w), W.say(k, w, d + (o === G.player ? '' : ' (it is at ' + o.pos.map(v => v.toFixed(1)) + ')'), z)); follow(o);
    const b = was.get(o), p = o.pos, r = o.r || 0.36, st = o.state + (o.move && o.state === 'attack' ? '/' + o.move : '');
    if (!fin(p) || !fin(o.yaw) || !fin(o.hp)) return say('not a number', id, st + ' ' + p + ' ' + o.yaw + ' ' + o.hp);
    const h = World.height(p[0], p[2], p[1] + 0.3), up = p[1] - h;
    if (b && !moved) {
      const d = hypot(p[0] - b.p[0], p[2] - b.p[2]), dy = abs(p[1] - b.p[1]), v = d / max(dt, 1e-4);
      if (dt > 1e-3) W.max[id + ' ' + o.state] = max(W.max[id + ' ' + o.state] || 0, round(v * 10) / 10);
      if (d > (o.astray ? 1.2 : air ? 0.6 : o.state === 'attack' ? 0.8 : o === G.player && b.s === 'castG' ? 1.2 : o === G.player && o.clip ? 0.5 : 0.34)) say('jumps', id + ' ' + st, d.toFixed(2) + ' m in a frame from ' + b.s, d);
      if (dy > 0.36 && !air) say('jumps up or down', id + ' ' + st, dy.toFixed(2) + ' m from ' + b.s, dy);
      const t = abs(wrapA(o.yaw - b.y)); if (t > 0.7 && !/^(rise|down)$/.test(o.state) && b.s !== 'down') say('turns round in a frame', id + ' ' + st, t.toFixed(2) + ' rad from ' + b.s, t);
    }
    was.set(o, { p: p.slice(), y: o.yaw, s: st });
    if (air || o.dead || o.astray) return;
    if (up < -0.22) say('sunk', id + ' ' + st, up.toFixed(2) + ' m', -up);
    if (up > 0.5 && !o.airs && lasts(id, 'float', true, 0.35, dt)) say('floats', id + ' ' + st, up.toFixed(2) + ' m over the floor', up); else if (up <= 0.5) lasts(id, 'float', false, 1, dt);
    const w = World.walk(p[0], p[2], p[1]); if (w > 0.25) say('off the ground there is', id + ' ' + st, w.toFixed(2) + ' m out', w);
    for (const s of World.blockers(p[0], p[2], r)) { if (s.lo !== undefined && (p[1] >= s.top || p[1] + 1.7 <= s.lo)) continue; const q = s[2] + r - hypot(p[0] - s[0], p[2] - s[1]); if (q > max(0.16, min(s[2], r) * 0.5) && !(s.top < p[1] + 0.3)) { say('inside something', id + ' ' + st, q.toFixed(2) + ' m deep in a thing of r ' + s[2], q); break; } }
  };
  // ───── how long each state may last (seconds), where nothing else ends it
  const REST = /^(move|calm|fight|wary|idle|sleep|dormant|walk|hunt|kneel|wait|hang|hung|still|perch|stalk|guard)$/;
  const step = dt => {
    const p = G.player, play = G.mode === 'play', free = play && !G.cut;
    if (!play) was.clear();
    if (play) {
      body(p, 'hero', dt, !!p.aloft || !!p.sunk || p.state === 'fall' || p.state === 'PLa' || !!p.held || p.cast.flying || (p.clip && p.clip.ripo) || p.dead);
      if (free && !REST.test(p.state) && !p.dead && lasts('hero', 'state ' + p.state, true, 9, dt)) say('a state that does not end', 'hero ' + p.state);
      for (const k of [...long.keys()]) if (k.startsWith('herostate ') && k !== 'herostate ' + p.state) long.delete(k);
      if (p.hp > p.maxHp + 0.01) say('too much life', 'hero', p.hp + '/' + p.maxHp);
      const lk = p.lock; if (lk && (lk.gone || lk.dead) && lasts('hero', 'lock', true, 2.2, dt)) say('watches one who is gone', name(lk));
      if (!lk) lasts('hero', 'lock', false, 1, dt);
    }
    for (const f of G.foes) {
      if (f.far || f.dormant || f.gone) { was.delete(f); continue; }
      const id = name(f), air = !!(f.air || f.airs || f.aloft || f.sunk || f.flying || f.slung || /slung|thrown|leap|jump|hang|hung|intro|emerge|fly|fall|climb|swing|hauled|spit/.test(f.state)) || !!(f.keeper && f.y > 0.3);
      body(f, id, dt, air);
      if (!f.dead && !REST.test(f.state) && lasts(id + (f.spot ? G.spots.indexOf(f.spot) : ''), 'state ' + f.state, true, 14, dt)) say('a state that does not end', id + ' ' + f.state);
      const wk = 'w' + (f.spot ? G.spots.indexOf(f.spot) : id);
      for (const k of [...long.keys()]) if (k.startsWith(id + (f.spot ? G.spots.indexOf(f.spot) : '') + 'state ') && !k.endsWith('state ' + f.state)) long.delete(k);
      if (free && !f.dead && f.want && f.v) {
        // it wants to go and does not get on
        const wants = hypot(f.want.x, f.want.z), goes = f._w0 ? dist2(f.pos, f._w0.p) : 9; if (!f._w0 || G.time - f._w0.t > 2.5) { if (f._w0 && f._w0.n > 0.85 * f._w0.k && goes < 0.25 && dist2(f.pos, p.pos) - f.r > 1.7) (mark(f, 'walks on the spot | ' + id), say)('walks on the spot', id + ' ' + f.state, goes.toFixed(2) + ' m in 2.5 s, wanted ' + wants.toFixed(1), 1); f._w0 = { p: f.pos.slice(), t: G.time, n: 0, k: 0 }; } f._w0.k++; if (wants > 0.6) f._w0.n++;
        // roused, near, and with its back to him
        if (f.roused && f.state === 'fight' && !p.dead && dist2(f.pos, p.pos) < 7 && abs(f.ang()) > 1.3) { if (lasts(wk, 'away', true, 2.2, dt)) say('turned away from him in a fight', id, f.ang().toFixed(2)); } else lasts(wk, 'away', false, 1, dt);
      }
      if (f.dead && !f.gone && dist2(f.pos, p.pos) < 40 && lasts(wk, 'corpse', true, 90, dt)) say('a body that never goes', id);
    }
    // ───── the eye
    if (play && R.cam && R.cam.pos) {
      const e = R.cam.pos, c = p.rig.P[3];
      if (!fin(e) || !fin(R.cam.VP)) say('not a number', 'eye');
      else {
        const g = World.height(e[0], e[2], e[1] - 0.45); if (e[1] < g + 0.02) say('eye in the ground', G.cine ? 'scene' : p.state, (g - e[1]).toFixed(2) + ' m', g - e[1]);
        for (const s of World.blockers(e[0], e[2], 1)) if (hypot(e[0] - s[0], e[2] - s[1]) < s[2] * 0.85 && s.top !== undefined && e[1] < s.top && !(s.lo > e[1]) && s[2] > 0.25) { say('eye inside a thing', G.cine ? 'scene' : p.lock ? 'fight' : 'walk', 'r ' + s[2] + ' top ' + s.top.toFixed(1), s[2]); break; }
        const n2 = v => (+v).toFixed(2), rc = G.rc; (W.diary = W.diary || []).push(`${G.time.toFixed(3)} eye ${e.map(n2)} yaw ${n2(G.cam.yaw)} spin ${n2(G.cam.spin)} d ${n2(G.cam.d)} side ${n2(G.cam.side)} pitch ${n2(G.cam.pitch)} climb ${n2(G.cam.climb)} tilt ${n2(G.cam.tilt)} f ${G.cam.f.map(n2)} him ${p.pos.map(n2)} ${p.state}${rc ? ' rc ' + n2(rc.t) + ' D ' + n2(rc.D || 0) : ''}${G.cine ? ' cine' : ''}${p.lock ? ' lock ' + name(p.lock) : ''}`); if (W.keep > 0) { if (!--W.keep) (W.eyes = W.diary.slice()), (W.diary = []); } else if (W.diary.length > 34) W.diary.shift();
        const old = W.n_eye || 0; W.n_eye = [...seen].reduce((a, [k, q]) => a + (/^the eye (jumps|spins)|^eye inside|^eye in the|^the hero is out/.test(k) && (!trace || new RegExp(trace).test(k)) ? q.n : 0), 0); if (trace && W.n_eye > old && !(W.keep > 0) && !W.eyes) W.keep = 16;
        if (W.eye && !moved && !G.cine && !W.cine) { const d = vdist(e, W.eye), B = (W.big = W.big || { n: 0, 0.3: 0, 0.45: 0, 0.6: 0 }); B.n++; for (const k of [0.3, 0.45, 0.6]) if (d > k) B[k]++; if (d > 0.7) say('the eye jumps', p.state + (G.rc ? ' finish' : ''), d.toFixed(2) + ' m', d); const t = abs(wrapA(G.cam.yaw - W.yaw)) / max(G.raw, 1e-3); if (t > 9) say('the eye spins', p.state, t.toFixed(1) + ' rad/s', t); }
        if (p.climb && !G.cine) { const q = vdist(e, c), K = (W.rungs = W.rungs || { n: 0, 1: 0, 1.7: 0, aside: 0, out: 0 }); K.n++; if (q < 1) K[1]++; if (q < 1.7) K[1.7]++; if (abs(wrapA(G.cam.yaw - p.climb.L.yaw)) > 1.3) K.aside++; const v = m4pt(R.cam.VP, c); if (v[3] <= 0 || abs(v[0]) > 0.85 || v[1] < -0.45 || v[1] > 0.7) K.out++; }
        W.eye = e.slice(); W.yaw = G.cam.yaw; W.cine = !!G.cine;
        if (free && !p.dead && !G.cine && !G.rc) { const C = (W.close = W.close || { n: 0, 1: 0, 1.5: 0, 2: 0, room: {} }), q = vdist(e, c); C.n++; for (const k of [1, 1.5, 2]) if (q < k) C[k]++; if (q < 1.5) { const r = World.node?.tpl || G.region; C.room[r] = (C.room[r] || 0) + 1; } }
        if (free && !p.dead && !G.cine && !G.rc) { const v = m4pt(R.cam.VP, c), out = v[3] <= 0 || abs(v[0]) > 0.96 || abs(v[1]) > 0.96; if (lasts('hero', 'outside', out, 0.4, dt)) say('the hero is out of the picture', p.state, v.slice(0, 2).map(q => q.toFixed(2)) + ''); }
      }
    }
    // ───── the game stands still, or hides itself, and nothing says why
    const top = Layer.top, held = (k, on, secs, who, d) => { if (lasts('game', k, on, secs, G.raw || 0.016)) say(k, who, d); if (!on) long.delete('game' + k); };
    held('a scene that does not end', play && G.cut && !G.cine && !top && !G.moving && !G.later.length, 4, 'cut', 'nothing is going on');
    held('steered by nobody', play && !G.cut && !top && !!G.auto, 4, 'auto');
    held('no bars and buttons', free && !top && !p.dead && UI.el.hud.classList.contains('off'), 1.5, p.state);
    held('the dark does not lift', free && !top && !p.dead && +(UI.el.fade.style.opacity || 0) > 0.5, 3, p.state);
    held('away for good', G.mode === 'away', 40, G.region || '');
    held('the bar of one who is not here', play && !!UI.bf && (UI.bf !== G.bossF || UI.bf.gone || UI.bf.dead), 2, 'boss');
    held('a keeper far away', free && !!G.bossF && !G.bossF.dead && dist2(G.bossF.pos, p.pos) > 34, 6, 'boss', G.bossF ? dist2(G.bossF.pos, p.pos).toFixed(0) + ' m' : '');
    held('music of a fight that is over', free && !G.bossF && /^(hermit|boss2?|ebb|sisters|tamsin)$/.test(Snd.track || ''), 12, Snd.track || '');
    held('seen through', free && !G.cine && !G.rc && (p.body.a.sheer || 0) > 0.55, 1.2, p.lock ? 'fight' : 'walk', 'sheer ' + (p.body.a.sheer || 0).toFixed(2));
    // ───── words
    const pr = G.useA || ''; if (pr !== W.prompt) { (W.flick = (W.flick || []).filter(q => G.time - q[0] < 2)).push([G.time, `${pr || '-'} ${p.state}${G.combat ? ' fight' : ''}${Layer.top ? ' layer' : ''}${G.cut ? ' cut' : ''}`]); if (W.flick.length > 5) say('the prompt flickers', pr || W.prompt || '', W.flick.map(q => q[1]).join(', '), W.flick.length); W.prompt = pr; }
    const hn = UI.hintNow || ''; if (hn !== W.hint) { (W.hf = (W.hf || []).filter(t => G.time - t < 3)).push(G.time); if (W.hf.length > 7) say('the lesson flickers', hn || W.hint || '', W.hf.length + ' in 3 s'); W.hint = hn; }
    if (UI.notices && UI.notices.length > 4) say('notices pile up', String(UI.notices.length), UI.notices.map(n => n.title).join(', '), UI.notices.length);
    // ───── what only grows
    if (W.frames % 600 === 0) W.sizes = { spots: G.spots.length, offers: G.offers.length, later: G.later.length, foes: G.foes.length, surf: FX.surf.length, trails: FX.trails.length, flames: FX.flames.length, actors: R.actors.length, cloths: R.cloths.length, live: World.live.size, ...(typeof GLN === 'undefined' ? {} : GLN) }, (W.grew = W.grew || []).push(W.sizes);
    for (const [k, n] of [['later', G.later.length], ['glows', (FX.glows || []).length], ['actors', R.actors.length]]) if (n > { later: 60, glows: 700, actors: 260 }[k]) say('too many', k, String(n), n);
    if (moved) moved--;
  };
  const update = G.update;
  G.update = function (raw) { const t = G.time, r = update.call(this, raw); W.frames++; if (!W.mute) { try { step(G.time - t); if (skin && W.frames % 2 === 0) whole(); } catch (e) { say('the watcher stumbled', String(e.message).slice(0, 80), (e.stack || '').split('\n')[1]); } } return r; };
  for (const k of ['error', 'warn']) { const f = console[k]; console[k] = (...a) => { const t = a.map(x => (x && x.stack) || String(x)).join(' '); say(k, t.split('\n')[0].slice(0, 160), t.split('\n').slice(1, 4).join(' ').slice(0, 300)); if (k === 'error' && W.loud) f.apply(console, a); }; }
  W.report = (most = 60) => [...seen].sort((a, b) => b[1].spells - a[1].spells).slice(0, most).map(([k, e]) => `${String(e.spells).padStart(4)}x ${String(e.n).padStart(5)}f  ${k}  ${e.detail}  [${e.at}]`).join('\n');
  // how much of the time the eye stood nearer to him than so many metres, and where most of that was
  W.nearness = () => { const C = W.close || { n: 1, room: {} }; return [1, 1.5, 2].map(k => `under ${k} m ${((100 * (C[k] || 0)) / C.n).toFixed(1)}%`).join(', ') + ' (' + Object.entries(C.room).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([k, v]) => k + ' ' + (v / 60).toFixed(0) + ' s').join(', ') + ')'; };
  const quick = () => { const B = W.big || { n: 1 }; return `, moves over ${[0.3, 0.45, 0.6].map(k => k + ' m in a frame: ' + (1000 * (B[k] || 0) / B.n).toFixed(2)).join(', ')} of 1000`; }, rep = W.report; W.report = n => 'the eye ' + W.nearness() + quick() + (W.rungs ? `; on ladders ${(W.rungs.n / 60).toFixed(0)} s, under 1 m ${(100 * W.rungs[1] / W.rungs.n).toFixed(0)}%, under 1.7 m ${(100 * W.rungs[1.7] / W.rungs.n).toFixed(0)}%, from the side ${(100 * W.rungs.aside / W.rungs.n).toFixed(0)}%, under the thumbs or the words ${(100 * W.rungs.out / W.rungs.n).toFixed(0)}%` : '') + '\n' + rep(n) + (W.trail ? '\nTRACE\n' + W.trail.join('\n') : '') + (W.eyes ? '\nEYE\n' + W.eyes.join('\n') : '');
  return W;
})

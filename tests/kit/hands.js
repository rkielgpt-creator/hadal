// A player with thumbs: he uses the sticks and buttons of the touch screen, finds his way on foot, fights, reads, chooses, and is as clumsy as you like.
//   const H = eval(await (await fetch('tests/kit/hands.js')).text())({ skill: 0.6, clumsy: 0.3 });   after boot; then, for each frame, H.frame() before step(1)
// hasty: he taps before he has read, twice as often as not, and presses whatever opens and shuts things.
// skill: the share of blows he sees coming. clumsy: how much he mashes, runs into walls, pauses, turns the phone and lets go of it.
(({ skill = 0.6, clumsy = 0, seed = 5, size = [393, 852], hasty = false } = {}) => {
  let s = seed; const dice = () => { s = (s + 0x6d2b79f5) | 0; let x = Math.imul(s ^ (s >>> 15), s | 1); x ^= x + Math.imul(x ^ (x >>> 7), x | 61); return ((x ^ (x >>> 14)) >>> 0) / 4294967296; };
  const H = { did: {}, dice, goal: null, path: null, been: new Map(), pressed: [], t: 0, stuck: 0 }, note = k => (H.did[k] = (H.did[k] || 0) + 1);
  const p = () => G.player;
  // ───── sticks and buttons
  const walk = (yaw, mag = 1) => { const L = Input.L; if (!mag) return void ((L.id = null), (L.x = L.y = 0)); const a = yaw - G.heading(); L.id = 1; L.x = -sin(a) * mag; L.y = -cos(a) * mag; };
  const look = (x, y = 0) => { const q = Input.R; if (!x && !y) return void ((q.id = null), (q.x = q.y = 0)); q.id = 2; q.x = x; q.y = y; };
  const press = (a, held = 0.09) => { if (H.pressed.some(q => q.a === a)) return; Input.down(a); H.pressed.push({ a, t: H.t + held }); note(a); };
  const release = () => { H.pressed = H.pressed.filter(q => H.t < q.t || (Input.up(q.a), false)); };
  Object.assign(H, { walk, look, press });
  // ───── the way on foot: a grid of half a metre, only as far as it is asked
  const open = (x, z, r = 0.44) => { if (World.walk(x, z) > -r * 0.55) return false; if (World.cliffs) { const [u, v] = World.collide(x, z, r, -1e9, 1e9, World.height(x, z), true, 1.75); if (hypot(u - x, v - z) > 0.12) return false; } for (const q of World.blockers(x, z, 1)) if (hypot(q[0] - x, q[1] - z) < q[2] + r) return false; for (const b of G.beacons) if (dist2(b.p, [x, 0, z]) < 0.8 + r) return false; return !G.curtains.some(c => c.closed && segD(x, z, c.p[0] - cos(c.yaw) * c.w, c.p[2] + sin(c.yaw) * c.w, c.p[0] + cos(c.yaw) * c.w, c.p[2] - sin(c.yaw) * c.w) < r + 0.3); };
  H.open = open;
  // one stride from (x, z) at height y to (u, v): the game's own collision on the floor he stands on. The height he comes to; null if something stops him, or he would fall
  const shuts = (x, z, r) => { for (const b of G.beacons) if (dist2(b.p, [x, 0, z]) < 0.8 + r) return true; return G.curtains.some(c => c.closed && segD(x, z, c.p[0] - cos(c.yaw) * c.w, c.p[2] + sin(c.yaw) * c.w, c.p[0] + cos(c.yaw) * c.w, c.p[2] - sin(c.yaw) * c.w) < r + 0.3); };
  const pass = (H.pass = (x, z, y, u, v, r = 0.42) => { const c = World.collide(u, v, r, -1e9, 1e9, y, true, 1.75); if (hypot(c[0] - u, c[1] - v) > 0.12) return null; const mx = (x + u) / 2, mz = (z + v) / 2, m = World.collide(mx, mz, r, -1e9, 1e9, y, true, 1.75); if (hypot(m[0] - mx, m[1] - mz) > 0.2) return null; /* not through a rail */ const h = World.height(u, v, y), d = hypot(u - x, v - z); return h - y > max(0.5, 0.05 + 1.25 * d) || y - h > 0.6 + 1.25 * d ? null : h; });
  const way = (H.way = (a, b, far = 9000) => {
    const C = 0.5, i0 = round(a[0] / C), j0 = round(a[2] / C), i1 = round(b[0] / C), j1 = round(b[2] / C), y0 = World.height(a[0], a[2], a[1]), key = (i, j, y) => ((i + 4096) * 8192 + j + 4096) * 64 + clamp(round((y - y0) / 1.3) + 32, 0, 63), s0 = [i0, j0, y0], g = new Map([[key(...s0), 0]]), from = new Map(), heap = [[0, s0]], bar = new Map(); let best = [1e9, s0], n = 0;
    const push = e => { let k = heap.push(e) - 1; while (k) { const q = (k - 1) >> 1; if (heap[q][0] <= e[0]) break; heap[k] = heap[q]; k = q; } heap[k] = e; }, pop = () => { const t = heap[0], e = heap.pop(); if (heap.length) { let k = 0; for (;;) { let c = 2 * k + 1; if (c >= heap.length) break; if (c + 1 < heap.length && heap[c + 1][0] < heap[c][0]) c++; if (heap[c][0] >= e[0]) break; heap[k] = heap[c]; k = c; } heap[k] = e; } return t; };
    const shut = (i, j) => { const k = (i + 4096) * 8192 + j; let v = bar.get(k); if (v === undefined) bar.set(k, (v = shuts(i * C, j * C, 0.42) && hypot(i - i0, j - j0) >= 1.5)); return v; };
    while (heap.length && n++ < far) {
      const [, s] = pop(), [i, j, y] = s, d = hypot(i - i1, j - j1) + (b[1] ? abs(y - b[1]) * 2 : 0); if (d < best[0]) best = [d, s]; if (d < 1.5) break; const c = g.get(key(i, j, y)), x = i ? i * C : i * C, z = j * C, close = hypot(i - i0, j - j0) < 1.5;
      for (const [e, f, w] of [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, 1.414], [1, -1, 1.414], [-1, 1, 1.414], [-1, -1, 1.414]]) { const u = i + e, v = j + f; if (shut(u, v)) continue; let h = pass(x, z, y, u * C, v * C); if (h === null) { if (!close) continue; h = pass(x, z, y, u * C, v * C, 0.2); if (h === null || h - y > 0.3) continue; } const k = key(u, v, h), q = c + w; if (q < (g.get(k) ?? 1e9)) { g.set(k, q); from.set(k, s); push([q + hypot(u - i1, v - j1) * 1.01, [u, v, h]]); } }
    }
    const out = []; let k = best[1], m = 0; while (k && m++ < 4000) { out.unshift([k[0] * C, k[2], k[1] * C]); k = k === s0 ? null : from.get(key(...k)); }
    out.reached = best[0] < 2.5; return out;
  });
  const clear = (a, b) => { const d = dist2(a, b); let x = a[0], z = a[2], y = World.height(a[0], a[2], a[1]); for (let t = 0.25; t < d + 0.2; t += 0.25) { const k = min(1, t / d), u = lerp(a[0], b[0], k), v = lerp(a[2], b[2], k); if (shuts(u, v, 0.4)) return false; y = pass(x, z, y, u, v, 0.38); if (y === null) return false; (x = u), (z = v); } return !b[1] || abs(y - b[1]) < 1; };
  // towards a place, looking for the way again once in a while. true when there
  const toward = (H.toward = (to, near = 1, mag = 1) => {
    const at = p().pos; if (dist2(at, to) < near) return walk(0, 0), true;
    if (!H.path || H.pathTo !== to || H.t > H.pathT) { H.path = way(at, to); H.pathTo = to; H.pathT = H.t + 2.5; H.lost = !H.path.reached; }
    let i = H.path.findIndex((q, k) => k === H.path.length - 1 || dist2(q, at) < 0.9 && !H.path.slice(k + 1, k + 4).some(r => dist2(r, at) < dist2(q, at))); if (i < 0) i = 0;
    let k = min(i + 1, H.path.length - 1); while (k + 1 < H.path.length && k < i + 14 && clear(at, H.path[k + 1])) k++;
    walk(yawOf(at, k === H.path.length - 1 && H.path.reached && clear(at, to) ? to : H.path[k]), mag);
    return false;
  });
  // ───── he does not get on although the way is clear: a hidden wall, a thing nobody sees
  const gets = () => { const at = p().pos, L = Input.L; if (H.dodge > H.t || !H.path || !H.path.reached || p().state !== 'move' || L.id === null || hypot(L.x, L.y) < 0.8 || G.cut || p().held || p().mired || Layer.top) return void (H.w0 = null); if (!H.w0) H.w0 = { p: at.slice(), t: H.t }; if (H.t - H.w0.t > 1.6) { const d = dist2(at, H.w0.p); if (d < 0.35 && !G.foes.some(f => !f.dead && dist2(f.pos, at) < f.r + 0.75)) { H.stuck++; H.onStuck && H.onStuck(at, H.pathTo); H.pathT = 0; H.dodge = H.t + 0.8; H.dodgeA = dice() * TAU; } H.w0 = null; } };
  // ───── a fight
  const about = (m, d) => m + d * sqrt(-2 * Math.log(1 - dice())) * cos(TAU * dice());
  const fight = () => {
    const h = p(); if (h.climb) return false; const L = G.foes.filter(f => !f.dead && !f.gone && !f.dormant && (!H.road || f.keeper || abs(f.pos[1] - h.pos[1]) < 2.6) && (f.roused === undefined || f.roused || dist2(f.pos, h.pos) < 9) && dist2(f.pos, h.pos) < (f.keeper ? 40 : 13)).sort((a, b) => dist2(a.pos, h.pos) - dist2(b.pos, h.pos)), f = L[0]; if (!f) return false;
    for (const o of L) { const at = o.state === 'wind' ? o.st : o.ct, hit = o.state === 'wind' ? o.dur : o.state === 'attack' && o.clip && o.clip.hit && (o.clip.hit.find(q => q[0] > o.ct) || [0])[0]; if (!hit) { o._sees = null; continue; } if (o._sees !== o.move + o.clip) { o._sees = o.move + o.clip; o._lead = dice() < skill ? max(0.02, about(0.17, 0.08)) : -1; o._way = dice(); } if (o._lead > 0 && dist2(o.pos, h.pos) < (o.tall ? 7 : 4.2) && hit - at < o._lead && at < hit) { o._lead = -1; if (o._way < 0.25) press('flare'); else { walk(yawOf(h.pos, o.pos) + (dice() < 0.5 ? 1.4 : -1.4)); press('roll'); } return true; } }
    const d = dist2(f.pos, h.pos) - f.r;
    if (h.hp < h.maxHp * 0.4 && h.flask > 0 && (d > 2.6 || dice() < 0.01) && h.state === 'move') return walk(0, 0), press('heal'), true;
    if (h.st < 22 && d < 3.5) return walk(yawOf(f.pos, h.pos), 0.9), true;
    if (d > 1.3) toward(f.pos, 1.3 + f.r); else walk(0, 0);
    if (d < 1.9 && h.st > 18 && dice() < 0.09) { const q = dice(); q < 0.68 ? press('atk') : q < 0.9 ? press('heavy', dice() < 0.4 ? 1.1 : 0.1) : press('flare'); }
    else if (d > 3 && d < 7 && dice() < 0.006) press('cast', dice() < 0.3 ? 1.6 : 0.1);
    return true;
  };
  // ───── cards, screens, talk
  const layer = () => { const t = Layer.top; if (!t) return void (H.readT = 0); walk(0, 0); look(0); H.readT = (H.readT || 0) + 1 / 60; if (H.readT < (hasty ? 0.1 * dice() : 0.5 + dice())) return; H.readT = 0; const B = [...t.el.querySelectorAll('button')].filter(b => !b.disabled && !b.closest('.off,[hidden]')); if (H.onLayer) H.onLayer(t.el, B); note('layer ' + (t.el.className || '').split(' ').slice(0, 2).join('.')); if (t.back && dice() < (H.stays > 6 ? 1 : 0.35)) return void ((H.stays = 0), t.back()); H.stays = (H.stays || 0) + 1; if (t.keep && (!B.length || dice() < 0.5)) return void t.keep(); if (B.length) { const b = B[(dice() * B.length) | 0]; b.click(); if (hasty && dice() < 0.4) b.click(); } else if (t.back) t.back(); };
  // ───── where to next: an open way out first, else a room he has not seen, else anywhere
  const wander = () => {
    const at = p().pos, here = World.at ? World.at(at[0], at[2]) : null, N = World.nodes || []; let best = null, bs = 1e9;
    for (const n of N) { if (World.shut && World.shut(n)) continue; for (const o of n.doors || []) { const to = o.to >= 0 ? N[o.to] : null, q = to ? (to.kind === 'base' ? [o.ex, 0, o.ez] : [to.x, 0, to.z]) : [o.ex, 0, o.ez], k = n.id + '/' + n.doors.indexOf(o), c = dist2(at, q) + (H.been.get(k) || 0) * 60 + (to && to.been ? 45 : 0) + dice() * 20; if (c < bs) (bs = c), (best = { k, q }); } }
    if (best) H.been.set(best.k, (H.been.get(best.k) || 0) + 1); return best && best.q;
  };
  H.wander = wander;
  // ───── one frame of him
  H.frame = () => {
    H.t += 1 / 60; release();
    if (hasty && dice() < 0.012) { const q = dice(); note('hasty'); if (q < 0.35) UI.key('Escape'); else if (q < 0.5) UI.chart && G.mode === 'play' && !G.cut && UI.chart(); else if (q < 0.62) UI.book && G.mode === 'play' && !G.cut && UI.book(); else if (q < 0.8) UI.pause(dice() < 0.7); else if (q < 0.9) G.use(); else UI.skip(); }
    if (Layer.top) return layer();
    if (G.mode !== 'play' || G.cut) { walk(0, 0); if (G.cine && G.cine.skip && G.cine.t > 1 && dice() < 0.02) UI.skip(); return; }
    const h = p(); if (h.dead) return void (walk(0, 0), dice() < 0.01 && press('atk'));
    if (clumsy && dice() < clumsy / 60) { // something silly, about once a second at 1
      const q = dice(); if (q < 0.55) press(['atk', 'heavy', 'roll', 'flare', 'cast', 'heal', 'lock'][(dice() * 7) | 0], dice() < 0.3 ? 1.5 : 0.08);
      else if (q < 0.75) { H.dodge = H.t + 0.3 + dice() * 1.5; H.dodgeA = dice() * TAU; } else if (q < 0.88) { look(dice() * 2 - 1, dice() * 2 - 1); H.lookT = H.t + dice(); }
      else if (q < 0.91 && size) { note('turn'); const d = document.documentElement; [d.cw, d.ch] = d.cw === size[0] ? [size[1], size[0]] : size; App.fit && App.fit(); } else if (q < 0.94) { note('blur'); Input.let(); H.pressed = []; } else if (q < 0.96) { note('pause'); UI.pause(true); } else if (q < 0.97 && G.useA) G.use(); }
    if (H.lookT && H.t > H.lookT) (H.lookT = 0), look(0);
    if (h.held) return void (dice() < 0.15 && press('roll', 0.04));
    if (H.dodge > H.t) return walk(H.dodgeA), gets();
    if (!H.calm && fight()) return void gets();
    if (G.useA && G.useA !== H.usedA && dice() < 0.03) { H.usedA = G.useA; H.usedT = H.t; note('use ' + G.useA); return G.use(); } if (H.usedA && H.t - H.usedT > 25) H.usedA = null;
    if (H.road) { const w = H.road(h); if (w) { if (w.yaw !== undefined) walk(w.yaw, w.mag || 1); else { toward(w.to, 0.5); if (H.lost) walk(yawOf(h.pos, w.to), 1); } return gets(); } }
    if (!H.goal || H.t > H.goalT) { H.goal = wander(); H.goalT = H.t + 40; }
    if (H.goal && toward(H.goal, 1.2, 1)) H.goal = null; if (H.lost && H.t > H.goalT - 32) { H.goal = null; H.lost = 0; }
    gets();
  };
  return H;
})

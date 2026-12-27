// a foe runs over oil: id= u=frames after the slip … view from the side
export default async ({ ev, args }) => {
  const o = { id: 'chorister', frames: '-8,3,7,11,16,22,30,42,60', cols: 3, w: 520, h: 320, v: 4.6, out: '/tmp/dark/out/slip.jpg', side: 1, dist: 3.4, exp: 1.6, fog: 0.35 };
  for (const a of args) { const [k, ...v] = a.split('='); const w = v.join('='); o[k] = isNaN(+w) || w === '' ? w : +w; }
  const r = await ev(async o => {
    if (!window.BEGUN) { UI.start(true, 0, 112); stepFrame(525); window.BEGUN = 1; }
    if (window.ROOM_ !== 'shoal.choir') { window.ROOM_ = 'shoal.choir'; stepFrame(16); UI.fade(0, 0); Opt.v.hints = false; await World.jump('shoal.choir', 112); await App.follow; stepFrame(60); window.HP0 = G.player.pos.slice(); }
    G.clearFoes(); Break.oil.length = 0; Scald.list.length = 0;
    const pl = G.player, at = HP0; let lane = null;
    for (let a = 0; a < 32 && !lane; a++) for (const [ox, oz] of [[0, 0], [2, 0], [-2, 0], [0, 3], [0, -3], [4, 4], [-4, -4]]) {
      const yaw = (a / 32) * TAU, d = dirY(yaw), q = u => [at[0] + ox + d[0] * u, 0, at[2] + oz + d[2] * u]; let ok = true;
      for (let u = -5; u < 6 && ok; u += 0.5) { const [x, , z] = q(u), [cx, cz] = World.collide(x, z, 0.7, G.zMin, G.zMax); ok = World.height(x, z) > 0.02 && hypot(cx - x, cz - z) < 0.02; }
      if (ok) { lane = { yaw, d, q }; break; }
    }
    const L = lane, y = (x, z) => World.height(x, z), P = u => { const q = L.q(u); q[1] = y(q[0], q[2]); return q; };
    const h = P(5.2); pl.reset(h, L.yaw + PI); pl.inv = 1e9; Opt.v.hints = false;
    const q0 = P(0); Break.pour(q0[0], q0[2], 1.1, 'oil'); 
    let f = null; const s = P(-3.6); G.spawnFoe(o.id, { x: s[0], z: s[2], yaw: L.yaw, seed: 5, trait: false, guest: true }).then(q => (f = q));
    for (let i = 0; i < 3000 && !f; i++) { G.serve && G.serve(); await new Promise(r => setTimeout(r, 5)); }
    if (f.dormant && f.wake) f.wake(true); f.hp = f.maxHp = 400; const V = o.v; let hit = -1, n = 0; Bus.on('slick', e => { if (e.foe === f) hit = n; });
    f.calm = f.fight = f.wary = function () { const w = this.want; if (hit >= 0) { w.x = w.z = 0; return; } w.x = L.d[0] * V; w.z = L.d[2] * V; w.yaw = L.yaw; w.turn = 1; };
    const T = String(o.frames).split(',').map(Number), sheet = document.createElement('canvas'), cx = sheet.getContext('2d'); sheet.width = o.w * o.cols; sheet.height = o.h * Math.ceil(T.length / o.cols); cx.font = '13px monospace';
    const [rw, rh] = [App.cv.width, App.cv.height], rs = App.resize; App.resize = () => {}; App.cv.width = o.w; App.cv.height = o.h; R.resize(o.w, o.h);
    const shot = i => { const c = f.core(), a = L.yaw + PI / 2 * -o.side + 0.35, e = [c[0] + sin(a) * o.dist, 0, c[2] + cos(a) * o.dist]; e[1] = y(e[0], e[2]) + 1.05; const g = y(c[0], c[2]); const was = [R.exp, R.fogD]; R.exp *= o.exp; R.fogD *= o.fog; R.setCamera(e, [c[0], g + 0.7, c[2]], [0, 1, 0], 0.72, o.w / o.h); R.dof = [o.dist, o.dist, 0, 0]; R.fresh = 1; for (let z = 0; z < 4; z++) R.render(pl.pos); [R.exp, R.fogD] = was; cx.drawImage(App.cv, (i % o.cols) * o.w, ((i / o.cols) | 0) * o.h); cx.fillStyle = '#fff'; cx.fillText(o.id + ' ' + T[i], (i % o.cols) * o.w + 6, ((i / o.cols) | 0) * o.h + 15); };
    const need = T.filter(t => t < 0); let k = 0;
    // the first pass finds when it slips, frames before it are taken from where it is expected
    for (; n < 700 && k < T.length; n++) { stepFrame(1); if (hit < 0 && need[k] !== undefined) { const c = f.pos, u = (c[0] - q0[0]) * L.d[0] + (c[2] - q0[2]) * L.d[2]; if (u > -1.35 + need[k] * -0.0) { shot(k); k++; } } else if (hit >= 0 && n - hit >= T[k]) { shot(k); k++; } }
    App.cv.width = rw; App.cv.height = rh; App.resize = rs; R.resize(rw, rh);
    return ['slipped at ' + hit + ' ' + f.state, sheet.toDataURL('image/jpeg', 0.88)];
  }, o);
  if (r[1]) (await import('node:fs')).writeFileSync(o.out, Buffer.from(r[1].split(',')[1], 'base64'));
  return r[0];
};

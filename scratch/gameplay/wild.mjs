// the wild ones in a room, as the player sees them. region= room= frames= act=catch@n,run@n,show@n,cover@n  cam=yaw:dist:h:look:fov
export default async ({ ev, args }) => {
  const o = { region: 'shoal', room: 'shoal.choir', w: 844, h: 390, Q: 1, seed: 112, frames: '30,120,240,420', cols: 2, act: 'cover@1', from: 3, out: '/tmp/dark/out/wild.jpg', cam: '', side: 0, skip: 0, zoom: '' };
  for (const a of args) { const [k, ...v] = a.split('='); const w = v.join('='); o[k] = isNaN(+w) || w === '' ? w : +w; }
  const r = await ev(async o => {
    if (!window.BEGUN) { UI.start(true, 0, 112); stepFrame(525); window.BEGUN = 1; }
    if (Opt.v.q !== o.Q) { Opt.v.q = o.Q; window.FORCE_Q = o.Q; if (R.setQuality) R.setQuality(o.Q); }
    if (G.region !== o.region || window.ROOM_ !== o.room) {
      window.ROOM_ = o.room;
      if (G.region !== o.region) { await G.travel(o.region, { land: true, seed: o.seed }); await App.follow; }
      stepFrame(16); UI.fade(0, 0); Opt.v.hints = false; G.clearFoes();
      await World.jump(o.room, o.seed); await App.follow; stepFrame(60);
    }
    G.clearFoes(); const pl = G.player, n = World.node, was = Wild.of; Wild.of = m => m === n;
    if (window.OUT_) for (const f of OUT_) f(); window.OUT_ = []; Wild.all.length = 0; Wild.taken.clear(); Wild.place(n, OUT_); Wild.of = was;
    const b = Wild.all[0]; if (!b) return ['no band'];
    const j = b.list[0], a0 = yawOf(j.home, pl.pos) + o.side; let at = [j.home[0] + sin(a0) * o.from, 0, j.home[2] + cos(a0) * o.from]; at[1] = World.height(at[0], at[2]);
    const yaw = yawOf(at, j.home); pl.reset(at, yaw); pl.inv = 1e9; pl.st = 100; pl.flask = 1; G.cam.yaw = yaw; G.cam.pitch = 0.1; Dark.on = false; pl.catching = null;
    const inp = { mag: 0, yaw, run: false, heavyHeld: false, castHeld: false, flareHeld: false, cx: 0, cy: 0, cxr: 0 }, rd = Input.read; Input.read = () => ({ ...inp });
    stepFrame(40); R.fresh = 1; G.fresh = true; stepFrame(2);
    const T = String(o.frames).split(',').map(Number), Ev = String(o.act).split(',').filter(Boolean).map(e => { const [k, a] = e.split('@'); return { k, a: +a }; });
    const sheet = document.createElement('canvas'), cx = sheet.getContext('2d'); const rows = Math.ceil(T.length / o.cols); sheet.width = o.w * o.cols; sheet.height = o.h * rows; cx.font = '13px monospace';
    const [rw, rh] = [App.cv.width, App.cv.height], rs = App.resize; App.resize = () => {};
    App.cv.width = o.w; App.cv.height = o.h; R.resize(o.w, o.h);
    const C = o.cam ? String(o.cam).split(':').map(Number) : null; let log = '';
    for (let f = 0; f <= Math.max(...T); f++) {
      for (const e of Ev) if (e.a === f) { if (e.k === 'cover') Dark.cover(pl); if (e.k === 'show') Dark.show(pl); if (e.k === 'run') { inp.mag = 1; inp.run = true; } if (e.k === 'go') { inp.mag = 1; } if (e.k === 'halt') inp.mag = 0; if (e.k === 'catch') { log += ' offered ' + G.useA; Wild.take(j); } if (e.k === 'roll') pl.press('roll'); if (e.k === 'near') { const w = j.p; pl.reset([w[0] + sin(yaw + PI) * 1.3, 0, w[2] + cos(yaw + PI) * 1.3], yaw); pl.pos[1] = World.height(pl.pos[0], pl.pos[2]); } }
      if (inp.mag) inp.yaw = yawOf(pl.pos, j.p);
      stepFrame(1);
      const i = T.indexOf(f); if (i < 0) continue;
      if (C) { const p0 = o.zoom === 'jelly' ? j.p : pl.pos, a = yaw + C[0], e = [p0[0] + sin(a) * C[1], p0[1] + C[2], p0[2] + cos(a) * C[1]]; e[1] = max(e[1], World.height(e[0], e[2]) + 0.2); R.setCamera(e, [p0[0], p0[1] + C[3], p0[2]], [0, 1, 0], C[4] || 0.7, o.w / o.h); R.dof = [C[1], C[1], 0, 0]; }
      R.fresh = 1; for (let z = 0; z < 5; z++) R.render(pl.pos);
      cx.drawImage(App.cv, (i % o.cols) * o.w, ((i / o.cols) | 0) * o.h); cx.fillStyle = '#fff'; cx.fillText(o.room + ' f' + f + ' ' + b.list.map(q => q.state).join(' '), (i % o.cols) * o.w + 6, ((i / o.cols) | 0) * o.h + 15);
    }
    Input.read = rd; App.cv.width = rw; App.cv.height = rh; App.resize = rs; R.resize(rw, rh);
    return ['ok' + log + ' flask ' + pl.flask, sheet.toDataURL('image/jpeg', 0.92)];
  }, o);
  if (r[1]) (await import('node:fs')).writeFileSync(o.out, Buffer.from(r[1].split(',')[1], 'base64'));
  return r[0];
};

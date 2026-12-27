// he walks or runs through a room, as the player sees it. region= room= dark=1 sp=0..1 run=0|1 frames=.. foes=chorister:4:1.2,…  act=atk@60  w= h= cam=yaw:dist:height:look (own camera)
export default async ({ ev, args }) => {
  const o = { region: 'shoal', room: 'shoal.choir', dark: 1, mag: 1, run: 0, frames: '40,60,80,100', cols: 2, w: 844, h: 390, Q: 1, foes: '', act: '', seed: 112, turn: 0, at: '', out: '/tmp/dark/out/run.jpg', cam: '', set: '', wait: 60, roused: 0, hold: 1 };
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
    G.clearFoes(); if (o.set) (0, eval)(o.set);
    const pl = G.player, log = [];
    if (window.HOME_ !== o.room) { window.HOME_ = o.room; window.H0 = [pl.pos.slice(), pl.yaw]; }
    const y0 = H0[1] + (o.at ? +String(o.at).split(':')[0] : 0), d0 = o.at ? +String(o.at).split(':')[1] : 0;
    const at = [H0[0][0] + sin(y0) * d0, 0, H0[0][2] + cos(y0) * d0]; at[1] = World.height(at[0], at[2]);
    const yaw = H0[1] + o.turn; pl.reset(at, yaw); pl.inv = 1e9; pl.st = 100; pl.lock = null; G.cam.yaw = yaw; G.cam.pitch = 0.12;
    const fs = [];
    for (const q of String(o.foes).split(',').filter(Boolean)) {
      const [id, d, a, part] = q.split(':'); let f = null; const x = at[0] + sin(yaw + +a) * d, z = at[2] + cos(yaw + +a) * d;
      G.spawnFoe(id, { x, z, yaw: yaw + +a + (o.back ? 0 : PI), seed: 5 + fs.length, trait: false, guest: true, ...(part ? (id === 'chorister' ? { part } : { who: part }) : {}) }).then(q => (f = q));
      for (let i = 0; i < 3000 && !f; i++) { G.serve && G.serve(); await new Promise(r => setTimeout(r, 5)); }
      if (!f) { log.push('no ' + id); continue; } if (f.dormant && f.wake) f.wake(); fs.push(f); f.hp = f.maxHp = 400; if (o.roused) f.rouse(true); else if (o.hold) f.mind.sense = () => 0;
    }
    window.FS = fs; let Ev0 = [];
    const inp = { mag: 0, yaw: 0, run: false, heavyHeld: false, castHeld: false, flareHeld: false, cx: 0, cy: 0, cxr: 0 }, rd = Input.read; Input.read = () => ({ ...inp });
    Dark.on = !!o.dark && !o.late; if (o.dark) Dark.used = 1; stepFrame(o.wait); if (o.late) Ev0 = [[o.late, 1], [o.off || 1e9, 0]]; else Ev0 = []; R.fresh = 1; G.fresh = true; stepFrame(4);
    const T = String(o.frames).split(',').map(Number), Ev = String(o.act).split('+').filter(Boolean).map(e => { const [k, a] = e.split('@'); return { k, a: +a }; });
    const sheet = document.createElement('canvas'), cx = sheet.getContext('2d'), rows = Math.ceil(T.length / o.cols); sheet.width = o.w * o.cols; sheet.height = o.h * rows; cx.font = '13px monospace';
    const [rw, rh] = [App.cv.width, App.cv.height], rs = App.resize; App.resize = () => {};
    App.cv.width = o.w; App.cv.height = o.h; R.resize(o.w, o.h);
    const CS = o.cam ? String(o.cam).split(',').map(c => c.split(':').map(Number)) : [null]; sheet.height *= CS.length; cx.font = '13px monospace';
    for (let n = 0; n <= Math.max(...T); n++) {
      inp.mag = o.mag; inp.yaw = yaw + (o.curve || 0) * n / 60; inp.run = !!o.run;
      for (const e of Ev) if (e.a === n) pl.press(e.k); for (const [a, on] of Ev0) if (a === n) Dark.on = !!on;
      if (T.includes(n)) for (let z = 0; z < (o.warm === undefined ? 6 : o.warm); z++) { stepFrame(1); R.render(pl.pos); } else stepFrame(1);
      if (T.includes(n)) {
        n += (o.warm === undefined ? 6 : o.warm) - 1;
        CS.forEach((C, j) => {
          const was = [R.exp, R.fogD]; R.exp *= o.lamp || 1; R.fogD *= o.fog === undefined ? 1 : o.fog;
          if (C) { const p0 = pl.pos, a = yaw + C[0]; const e = [p0[0] + sin(a) * C[1], p0[1] + C[2], p0[2] + cos(a) * C[1]]; e[1] = max(e[1], World.height(e[0], e[2]) + 0.25); R.setCamera(e, [p0[0], p0[1] + C[3], p0[2]], [0, 1, 0], C[4] || 0.7, o.w / o.h); R.dof = [C[1], C[1], 0, 0]; R.fresh = 1; for (let z = 0; z < 4; z++) R.render(pl.pos); }
          [R.exp, R.fogD] = was;
          const i = T.indexOf(n + 1 - (o.warm === undefined ? 6 : o.warm)); cx.drawImage(App.cv, (i % o.cols) * o.w, (((i / o.cols) | 0) + j * rows) * o.h); cx.fillStyle = '#fff'; cx.fillText(o.room + ' f' + (n + 1 - (o.warm === undefined ? 6 : o.warm)), (i % o.cols) * o.w + 6, (((i / o.cols) | 0) + j * rows) * o.h + 15);
        });
      }
    }
    Input.read = rd; App.cv.width = rw; App.cv.height = rh; App.resize = rs; R.resize(rw, rh);
    return ['ok ' + log.join(' ') + ' sparks ' + Stir.head + ' alive ' + [Stir.alive(0), Stir.alive(1)] + ' k ' + Dark.k.toFixed(2) + ' exp ' + R.exp.toFixed(2), sheet.toDataURL('image/jpeg', 0.9)];
  }, o);
  if (r[1]) (await import('node:fs')).writeFileSync(o.out, Buffer.from(r[1].split(',')[1], 'base64'));
  return r[0];
};

// jellies laid out by hand, looked at from near. region= room= dark= views=yaw:dist:h:look:fov;.. ph=.. open=.. frames
export default async ({ ev, args }) => {
  const o = { region: 'shoal', room: 'shoal.choir', dark: 1, w: 640, h: 480, Q: 1, seed: 112, ph: '0,0.12,0.25,0.5', open: '1', ripe: 1, r: 0.24, cols: 2, dist: 1.7, el: 0.1, fov: 0.7, out: '/tmp/dark/out/jelly.jpg', fright: 0, exp: 1, up: '0:1:0', drift: '0:-0.6:0', cap: 1, len: 4, yaw: 0, look: -0.35 };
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
    G.clearFoes(); const pl = G.player; pl.inv = 1e9;
    Dark.on = !!o.dark; if (o.dark) Dark.used = 1; stepFrame(60);
    const f = dirY(pl.yaw), at = [pl.pos[0] + f[0] * 3, pl.pos[1] + 1.7, pl.pos[2] + f[2] * 3];
    const PH = String(o.ph).split(',').map(Number), OP = String(o.open).split(',').map(Number), n = Math.max(PH.length, OP.length);
    const sheet = document.createElement('canvas'), cx = sheet.getContext('2d'); sheet.width = o.w * o.cols; sheet.height = o.h * Math.ceil(n / o.cols); cx.font = '13px monospace';
    const [rw, rh] = [App.cv.width, App.cv.height], rs = App.resize; App.resize = () => {};
    App.cv.width = o.w; App.cv.height = o.h; R.resize(o.w, o.h);
    const V = s => String(s).split(':').map(Number);
    Medusa.list = [{ p: at, r: o.r, up: vnorm(V(o.up)), ph: 0, near: vnorm(V(o.drift)), far: vnorm(vadd(V(o.drift), [0, -0.5, 0])), open: 1, seed: 0.37, glow: 1, ripe: o.ripe, fright: o.fright, since: 0.35, lit: [0, 0, 0], a: 1, spin: 0.4, len: o.len, shut: 0 }];
    const was = R.exp;
    for (let i = 0; i < n; i++) {
      const j = Medusa.list[0]; j.ph = PH[i % PH.length]; j.open = OP[i % OP.length];
      const a = pl.yaw + PI + o.yaw, e = [at[0] + sin(a) * o.dist * cos(o.el), at[1] + sin(o.el) * o.dist, at[2] + cos(a) * o.dist * cos(o.el)];
      R.setCamera(e, vadd(at, [0, o.look, 0]), [0, 1, 0], o.fov, o.w / o.h); R.dof = [o.dist, o.dist, 0, 0]; R.fresh = 1; R.exp = was * o.exp;
      for (let z = 0; z < 4; z++) R.render(pl.pos);
      cx.drawImage(App.cv, (i % o.cols) * o.w, ((i / o.cols) | 0) * o.h); cx.fillStyle = '#fff'; cx.fillText('beat ' + j.ph + ' open ' + j.open, (i % o.cols) * o.w + 6, ((i / o.cols) | 0) * o.h + 15);
    }
    R.exp = was; Medusa.list = []; App.cv.width = rw; App.cv.height = rh; App.resize = rs; R.resize(rw, rh);
    return ['ok', sheet.toDataURL('image/jpeg', 0.92)];
  }, o);
  if (r[1]) (await import('node:fs')).writeFileSync(o.out, Buffer.from(r[1].split(',')[1], 'base64'));
  return r[0];
};

// looks at one prop: name= dist= h= yaw=
export default async ({ ev, args }) => {
  const o = { region: 'vents', room: 'vents.moulds', name: 'ven_tub', dist: 3.4, h: 1.7, w: 700, hh: 440, yaws: '0.6,2.4', out: '/tmp/dark/out/tub.jpg', exp: 1.5, fog: 0.4, look: 0.5 };
  for (const a of args) { const [k, ...v] = a.split('='); const w = v.join('='); o[k] = isNaN(+w) || w === '' ? w : +w; }
  const r = await ev(async o => {
    if (!window.BEGUN) { UI.start(true, 0, 112); stepFrame(525); window.BEGUN = 1; }
    if (G.region !== o.region) { await G.travel(o.region, { land: true, seed: 112 }); await App.follow; stepFrame(16); UI.fade(0, 0); Opt.v.hints = false; }
    if (window.ROOM_ !== o.room) { window.ROOM_ = o.room; await World.jump(o.room, 112); await App.follow; stepFrame(60); } G.clearFoes();
    const pl = G.player, all = []; for (const L of [...World.live.values(), World]) for (const s of L.statics || []) if (s.name === o.name) { const I = s.vao && Batches.lists.get(s.vao); if (I) for (let i = 0; i < I.n; i++) all.push([I.source[i * 16 + 3], I.source[i * 16 + 7], I.source[i * 16 + 11]]); }
    all.sort((a, b) => dist2(a, pl.pos) - dist2(b, pl.pos)); if (!all.length) return ['none of ' + [...new Set([...World.live.values()].flatMap(L => (L.statics || []).map(s => s.name)))].join(' ')];
    const c = all[0], Y = String(o.yaws).split(',').map(Number), sheet = document.createElement('canvas'), cx = sheet.getContext('2d'); sheet.width = o.w * Y.length; sheet.height = o.hh;
    const q = [c[0] + 2.2, 0, c[2]]; q[1] = World.height(q[0], q[2]); pl.reset(q, -PI / 2); pl.inv = 1e9; stepFrame(30);
    const [rw, rh] = [App.cv.width, App.cv.height], rs = App.resize; App.resize = () => {}; App.cv.width = o.w; App.cv.height = o.hh; R.resize(o.w, o.hh);
    Y.forEach((a, i) => { const e = [c[0] + sin(a) * o.dist, 0, c[2] + cos(a) * o.dist]; e[1] = World.height(e[0], e[2]) + o.h; const was = [R.exp, R.fogD]; R.exp *= o.exp; R.fogD *= o.fog; R.setCamera(e, [c[0], c[1] + o.look, c[2]], [0, 1, 0], 0.75, o.w / o.hh); R.dof = [o.dist, o.dist, 0, 0]; R.fresh = 1; for (let z = 0; z < 5; z++) R.render(pl.pos); [R.exp, R.fogD] = was; cx.drawImage(App.cv, i * o.w, 0); });
    App.cv.width = rw; App.cv.height = rh; App.resize = rs; R.resize(rw, rh);
    return [all.length + ' of them ' + JSON.stringify(c.map(v => +v.toFixed(2))), sheet.toDataURL('image/jpeg', 0.88)];
  }, o);
  if (r[1]) (await import('node:fs')).writeFileSync(o.out, Buffer.from(r[1].split(',')[1], 'base64'));
  return r[0];
};

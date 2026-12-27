// what drawing costs: the same frozen picture with and without each part. room= region= w= h= Q= n=
export default async ({ ev, args }) => {
  const o = { region: 'kelp', room: 'kelp.nursery', w: 844, h: 390, Q: 1, seed: 112, n: 10 };
  for (const a of args) { const [k, ...v] = a.split('='); const w = v.join('='); o[k] = isNaN(+w) || w === '' ? w : +w; }
  return await ev(async o => {
    if (!window.BEGUN) { UI.start(true, 0, 112); stepFrame(525); window.BEGUN = 1; }
    if (Opt.v.q !== o.Q) { Opt.v.q = o.Q; window.FORCE_Q = o.Q; if (R.setQuality) R.setQuality(o.Q); }
    if (G.region !== o.region) { await G.travel(o.region, { land: true, seed: o.seed }); await App.follow; }
    stepFrame(16); UI.fade(0, 0); Opt.v.hints = false; G.clearFoes();
    await World.jump(o.room, o.seed); await App.follow; stepFrame(60); G.clearFoes();
    const pl = G.player, b = Wild.all.find(b => b.n.tpl === o.room), j = b.list[0];
    pl.reset([j.home[0] + 2.4, World.height(j.home[0] + 2.4, j.home[2]), j.home[2] + 2], 0); pl.inv = 1e9;
    const inp = { mag: 0, yaw: 0, run: false, heavyHeld: false, castHeld: false, flareHeld: false, cx: 0, cy: 0, cxr: 0 }, rd = Input.read; Input.read = () => ({ ...inp });
    const [rw, rh] = [App.cv.width, App.cv.height], rs = App.resize; App.resize = () => {};
    App.cv.width = o.w; App.cv.height = o.h; R.resize(o.w, o.h);
    const px = new Uint8Array(4), time = () => { R.render(pl.pos); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); const L = []; for (let i = 0; i < o.n; i++) { const t = performance.now(); R.render(pl.pos); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); L.push(performance.now() - t); } L.sort((a, b) => a - b); return +L[L.length >> 1].toFixed(1); };
    const out = {};
    stepFrame(30); out.lit = time();
    Dark.cover(pl); stepFrame(420); inp.mag = 1; inp.run = true; for (let i = 0; i < 60; i++) { inp.yaw = i * 0.1; stepFrame(1); } inp.mag = 0; stepFrame(6);
    out.states = b.list.map(q => q.state).join(' ');
    out.marks = Stir.head && Stir.head.slice();
    out.dark = time();
    const list = Medusa.list.slice(); Medusa.list.length = 0; out.noJellies = time(); Medusa.list.push(...list);
    const k = Stir.k; Stir.k = 0; out.noStir = time(); Stir.k = k;
    Medusa.list.length = 0; Stir.k = 0; out.neither = time(); Medusa.list.push(...list); Stir.k = k;
    out.darkAgain = time();
    const m = [Medusa.meshes[0] || Medusa.make(0), Medusa.meshes[1] || Medusa.make(1)]; out.tris = m.map(m => (m.k || m.n || m.count || 0) / 3);
    Input.read = rd; App.cv.width = rw; App.cv.height = rh; App.resize = rs; R.resize(rw, rh); Dark.on = false; Dark.show && 0;
    return out;
  }, o);
};

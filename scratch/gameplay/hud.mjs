// pictures with the signs on the screen
export default async ({ p, ev, args }) => {
  const o = { region: 'shoal', room: 'shoal.choir', n: 4, gap: 26, out: '/tmp/dark/out/hud', foes: 'chorister:5:0.5:bass,hollow:7:-0.45,chorister:8:0.05:tenor', touch: 0 };
  for (const a of args) { const [k, ...v] = a.split('='); const w = v.join('='); o[k] = isNaN(+w) || w === '' ? w : +w; }
  const r = await ev(async o => {
    if (!window.BEGUN) { UI.start(true, 0, 112); stepFrame(525); window.BEGUN = 1; }
    if (G.region !== o.region) { await G.travel(o.region, { land: true, seed: 112 }); await App.follow; }
    stepFrame(16); UI.fade(0, 0); Opt.v.hints = false; G.clearFoes(); await World.jump(o.room, 112); await App.follow; stepFrame(60); G.clearFoes();
    const pl = G.player, yaw = pl.yaw, at = pl.pos.slice(); pl.inv = 1e9; G.cam.yaw = yaw; window.FS = [];
    for (const q of o.foes.split(',')) { const [id, d, a, part] = q.split(':'); let f = null; G.spawnFoe(id, { x: at[0] + sin(yaw + +a) * d, z: at[2] + cos(yaw + +a) * d, yaw: yaw + 2.2, seed: 5 + FS.length, trait: false, guest: true, ...(part ? { part } : {}) }).then(q => (f = q)); for (let i = 0; i < 3000 && !f; i++) { G.serve && G.serve(); await new Promise(r => setTimeout(r, 5)); } FS.push(f); }
    window.RD = Input.read; window.II = { mag: 0, yaw, run: false, heavyHeld: false, castHeld: false, flareHeld: false, cx: 0, cy: 0, cxr: 0 }; Input.read = () => ({ ...II });
    Dark.cover(pl); Dark.used = 1; stepFrame(70); if (o.set) (0, eval)(o.set);
    return FS.map(f => f.state + ' ' + f.mind.alert.toFixed(2)).join(' ');
  }, o);
  const L = [r];
  for (let i = 0; i < o.n; i++) {
    L.push(await ev(o => { stepFrame(o.gap); for (let z = 0; z < 6; z++) { stepFrame(1); R.render(G.player.pos); } return FS.map(f => f.state + ' ' + f.mind.alert.toFixed(2)).join(' '); }, o));
    await p.waitForTimeout(260);
    await p.screenshot({ path: `${o.out}${i}.png` });
  }
  await ev(() => { Input.read = RD; });
  return L.join('\n');
};

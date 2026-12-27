// what the player reads: the prompt to cover the lantern, the prompt for the wild ones, and the touch button in both states
export default async ({ p, ev, args }) => {
  const L = [];
  L.push(await ev(async () => {
    if (!window.BEGUN) { UI.start(true, 0, 112); stepFrame(525); window.BEGUN = 1; }
    stepFrame(16); UI.fade(0, 0); Opt.v.hints = true; G.clearFoes(); await World.jump('shoal.choir', 112); await App.follow; stepFrame(60); G.clearFoes();
    document.documentElement.classList.add('touch'); document.body.classList.add('touch'); if (window.Input) Input.touch = true; if (UI.touch) try { UI.touch(true); } catch (e) {}
    const pl = G.player; window.RD = Input.read; window.II = { mag: 0, yaw: pl.yaw, run: false, heavyHeld: false, castHeld: false, flareHeld: false, cx: 0, cy: 0, cxr: 0 }; Input.read = () => ({ ...II });
    const yaw = pl.yaw, at = pl.pos; let f = null; G.spawnFoe('chorister', { x: at[0] + sin(yaw) * 9, z: at[2] + cos(yaw) * 9, yaw, seed: 5, trait: false, guest: true }).then(q => (f = q)); for (let i = 0; i < 3000 && !f; i++) { G.serve && G.serve(); await new Promise(r => setTimeout(r, 5)); }
    f.mind.sense = () => 0; f.calm = function () { this.want.x = this.want.z = this.want.turn = 0; };
    G.cam.yaw = yaw; delete G.did.cover; stepFrame(200); return 'chance ' + Dark.chance() + ' did ' + Object.keys(G.did).join(' ');
  }));
  await ev(() => { for (let z = 0; z < 5; z++) { stepFrame(1); R.render(G.player.pos); } });
  await p.waitForTimeout(500); await p.screenshot({ path: '/tmp/dark/out/prompt0.png' });
  L.push(await ev(() => { Dark.cover(G.player); stepFrame(80); for (let z = 0; z < 5; z++) { stepFrame(1); R.render(G.player.pos); } return 'on ' + Dark.on; }));
  await p.waitForTimeout(500); await p.screenshot({ path: '/tmp/dark/out/prompt1.png' });
  L.push(await ev(async () => { G.clearFoes(); Dark.show(G.player); const b = Wild.all[0]; if (!b) return 'no band'; const j = b.list[0], pl = G.player, a = yawOf(j.home, pl.pos); pl.reset([j.home[0] + sin(a) * 3, 0, j.home[2] + cos(a) * 3], a + PI); pl.pos[1] = World.height(pl.pos[0], pl.pos[2]); G.cam.yaw = a + PI; delete G.did.wild; stepFrame(260); for (let z = 0; z < 5; z++) { stepFrame(1); R.render(G.player.pos); } return 'beside ' + Wild.beside() + ' did ' + Object.keys(G.did).join(' '); }));
  await p.waitForTimeout(500); await p.screenshot({ path: '/tmp/dark/out/prompt2.png' });
  await ev(() => { Input.read = RD; });
  return L.join('\n');
};

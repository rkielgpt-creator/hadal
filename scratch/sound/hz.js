await boot();
Work.ms = 100;
UI.start(true, 0, 112);
step(510);
G.pause = async () => {};
Opt.v.hints = 0;
G.kindle(G.beacons.find(b => b.id === 'shoal.first'));
await G.followCurrent();
await App.follow;
step(16);
G.slain.ondrel = G.slain.ebb = 1;
Input.read = () => ({ mag: 0, yaw: 0, run: false, heavyHeld: false, cx: 0, cy: 0, cxr: 0 });
Input.take = () => [];
const E = await ear({ lean: ENV.LEAN === '1' });
for (const id of ['shoal', 'parish', 'kelp', 'vents']) {
  await G.travel(id, { seed: 5, quiet: true });
  for (const f of G.foes.slice()) G.removeFoe(f);
  await E.go(1);
  const n = E.log.length;
  let c = 0;
  await E.go(300, () => { for (const f of G.foes.slice()) G.removeFoe(f); });
  const names = {};
  for (const r of E.log.slice(n)) (names[r.name] = names[r.name] || []).push([r.t, r.lv]);
  const far = new Set(PLACES[id].events.map(e => e.n).concat('kelpLine'));
  console.log(id, World.node && World.node.tpl, 'sea', Snd.sea.toFixed(2));
  for (const k of Object.keys(names).sort()) if (far.has(k)) console.log('  ', k.padEnd(14), names[k].length, 'x', 'lv', names[k].map(q => q[1].toFixed(0)).slice(0, 12).join(' '));
}
console.log([...E.lost].join(' '));

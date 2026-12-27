// how near he gets to each creature from behind, from the side and from the front, lit and in the dark, before it knows of him
await go(ENV.R || 'shoal', ENV.ROOM || 'shoal.choir');
const at = p.pos.slice();
const L = (ENV.F || 'chorister,hollow').split(',');
for (const id of L) for (const [name, a] of [['behind', PI], ['side', PI / 2], ['front', 0]]) for (const mode of ['lit walk', 'lit run', 'dark creep', 'dark walk?', 'dark run']) {
  if (mode === 'dark walk?') continue;
  const R = [];
  for (let k = 0; k < 4; k++) {
    clear();
    const f = await spawn(id, at[0], at[2], 0, { seed: 5 + k });
    f.calm = function () { this.want.x = this.want.z = this.want.turn = 0; };
    const y = f.yaw + a, d0 = 12;
    put(f.pos[0] + sin(y) * d0, f.pos[2] + cos(y) * d0, y + PI); World.collide_ = World.collide;
    if (mode.startsWith('dark')) cover();
    I.mag = mode === 'lit walk' ? 0.54 : 1; I.run = /run/.test(mode); let n = 0, wary = 0;
    while (n++ < 900 && !f.roused) { I.yaw = yawOf(p.pos, f.pos); step(1); if (!wary && f.state === 'wary') wary = dist2(p.pos, f.pos); if (dist2(p.pos, f.pos) < f.r + p.r + 0.35) break; }
    R.push((f.roused ? '' : 'TOUCH ') + dist2(p.pos, f.pos).toFixed(1) + (wary ? '(' + wary.toFixed(1) + ')' : ''));
  }
  say(id.padEnd(10), name.padEnd(7), mode.padEnd(11), R.join('  '));
}
return 'ok';

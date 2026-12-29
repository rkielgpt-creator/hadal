// node tools/dry.mjs tests/footwork.js --seed 112
// The hero's feet while he keeps his face to a locked foe: circling either way and backing off, slowly and fast. Fails if a planted sole slides, if
// a foot comes down on the other, if his hips sink, or if his chest turns away from what he is fighting.
await boot();
step(30);
UI.start(true, 0, 112);
step(525);
G.clearFoes();
World.height = () => 0;
World.collide = (x, z) => [x, z];
const p = G.player,
  f = await G.spawnFoe('hollow', { x: 0, z: 4, yaw: PI, seed: 1 }),
  I = { mag: 0, yaw: 0, run: false, heavyHeld: false, atkHeld: false, castHeld: false, cx: 0, cy: 0, cxr: 0 },
  bad = [],
  out = [];
G.spawnFoe = () => ({ then() {} });
Input.read = () => ({ ...I });
f.update = () => {};
for (const [name, turn, mag] of [['left', 1.57, 0.5], ['left fast', 1.57, 1], ['right', -1.57, 0.5], ['right fast', -1.57, 1], ['back', PI, 0.5], ['back fast', PI, 1], ['in', 0, 0.5]]) {
  p.reset([0, 0, 0], 0);
  let slip = 0, near = 9, lo = 9, hi = -9, off = 0, steps = 0, cross = 0, n = 0;
  const was = [null, null];
  for (let i = 0; i < 260; i++) {
    p.inv = 9;
    p.st = 100;
    p.lock = f;
    // the foe is always four metres off, straight ahead
    const a = p.yaw;
    if (/back|in/.test(name)) f.pos = [p.pos[0] + sin(a) * 4, 0, p.pos[2] + cos(a) * 4];
    I.mag = mag;
    I.yaw = yawOf(p.pos, f.pos) + turn;
    G.update(1 / 60);
    if (i < 80) continue;
    n++;
    const F = p.mo.steps.f,
      R = p.rig.P,
      c = cos(p.yaw),
      s = sin(p.yaw);
    lo = min(lo, R[1][1]);
    hi = max(hi, R[1][1]);
    near = min(near, hypot(F[0].x - F[1].x, F[0].z - F[1].z));
    if (c * (F[0].x - F[1].x) - s * (F[0].z - F[1].z) < 0) cross++;
    const l = vsub(R[7], R[11]),
      facing = atan2(-l[2], l[0]);
    off = max(off, abs(wrapA(facing - yawOf(p.pos, f.pos))));
    for (let k = 0; k < 2; k++) {
      if (F[k].air) {
        if (was[k]) steps++;
        was[k] = null;
        continue;
      }
      if (was[k]) slip = max(slip, hypot(F[k].x - was[k][0], F[k].z - was[k][1]));
      was[k] = [F[k].x, F[k].z];
    }
  }
  const r = { name, speed: +p.sp.toFixed(2), perMinute: round((steps * 3600) / n), hips: +((hi + lo) / 2 / p.rig.hipH).toFixed(3), bob: +(hi - lo).toFixed(3), feetApart: +near.toFixed(3),
    crossed: +(cross / n).toFixed(2), chestOff: round(off / D2R), slip: +slip.toFixed(4) };
  out.push(JSON.stringify(r));
  if (r.slip > 0.002) bad.push(name + ': a planted foot slides');
  if (r.feetApart < 0.1) bad.push(name + ': his feet run into each other');
  if (/^(left|right)$/.test(name) && r.crossed > 0.25) bad.push(name + ': crosses his feet');
  if (r.hips < 0.84) bad.push(name + ': hips too low');
  if (r.chestOff > 50) bad.push(name + ': turned away from the foe');
}
console.log(out.join('\n'));
if (App.err) bad.push('' + App.err);
if (bad.length) throw Error(bad.join('; '));
return 'footwork ok';

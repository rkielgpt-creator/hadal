// node tools/dry.mjs tests/gait.js --seed 112
// The hero's stride in numbers, on level ground: how straight the driving leg gets, how high the free heel comes, how far the hips travel, and
// whether a planted sole ever slides. A crouched run or a skating foot fails here before anybody has to notice it.
await boot();
step(30);
UI.start(true, 0, 112);
step(525);
G.clearFoes();
G.spawnFoe = () => ({ then() {} });
World.height = () => 0;
World.collide = (x, z) => [x, z];
const p = G.player,
  I = { mag: 0, yaw: 0, run: false, heavyHeld: false, atkHeld: false, castHeld: false, cx: 0, cy: 0, cxr: 0 },
  out = [],
  bad = [];
Input.read = () => ({ ...I });
const knee = s => {
  const P = p.rig.P,
    t = s ? 18 : 14,
    a = vnorm(vsub(P[t], P[t + 1])),
    b = vnorm(vsub(P[t + 2], P[t + 1]));
  return 180 - acos(clamp(vdot(a, b), -1, 1)) / D2R; // 0 is a straight leg
};
for (const [name, mag, run] of [['stroll', 0.3, false], ['walk', 0.5, false], ['jog', 1, false], ['sprint', 1, true]]) {
  p.reset([0, 0, 0], 0);
  Object.assign(I, { mag, run });
  for (let i = 0; i < 150; i++) (p.st = 100), G.update(1 / 60);
  let hi = -9, lo = 9, off = 180, mid = 0, most = 0, heel = 0, slip = 0, fly = 0, steps = 0;
  const was = [null, null];
  const N = 240;
  for (let i = 0; i < N; i++) {
    p.st = 100;
    G.update(1 / 60);
    const y = p.rig.P[1][1] - p.pos[1],
      F = p.mo.steps.f;
    hi = max(hi, y);
    lo = min(lo, y);
    if (F[0].air && F[1].air) fly++;
    for (let s = 0; s < 2; s++) {
      const k = knee(s);
      most = max(most, k);
      heel = max(heel, p.rig.P[s ? 20 : 16][1]);
      if (F[s].air) {
        if (was[s]) steps++;
        was[s] = null;
        continue;
      }
      const z = F[s].z - p.pos[2];
      if (z < 0) off = min(off, k);
      if (abs(z) < 0.07) mid = max(mid, k);
      if (was[s]) slip = max(slip, hypot(F[s].x - was[s][0], F[s].z - was[s][1]));
      was[s] = [F[s].x, F[s].z];
    }
  }
  const r = { name, speed: +p.sp.toFixed(2), perMinute: round((steps * 3600) / N), hips: +((hi + lo) / 2 / p.rig.hipH).toFixed(3), bob: +(hi - lo).toFixed(3),
    pushOff: round(off), midStance: round(mid), freeKnee: round(most), ankle: +heel.toFixed(2), flight: +(fly / N).toFixed(2), slip: +slip.toFixed(4) };
  out.push(JSON.stringify(r));
  if (r.slip > 0.002) bad.push(name + ': a planted foot slides');
  if (r.pushOff > (name === 'sprint' ? 32 : 28)) bad.push(name + ': the driving leg never straightens');
  if (r.midStance > (name === 'stroll' || name === 'walk' ? 30 : 64)) bad.push(name + ': crouched');
  if (r.hips < 0.87) bad.push(name + ': hips too low');
  if (name === 'sprint' && r.flight < 0.15) bad.push('sprint: never leaves the ground');
}
console.log(out.join('\n'));
if (App.err) bad.push('' + App.err);
if (bad.length) throw Error(bad.join('; '));
return 'gait ok';

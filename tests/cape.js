// node tools/dry.mjs tests/cape.js --seed 112
// What hangs on the hero and on the Hollow: the cape stands in folds and stays outside his body, is back in them and behind him soon after a fall, the
// flap in front does not stand up in the air when he lies on his back, the kelp on his shoulders swings, and the line at a Hollow's belt hangs still
// under his cape while he stands.
await boot();
step(30);
UI.start(true, 0, 112);
step(300);
G.clearFoes();
World.height = () => 0;
World.collide = (x, z) => [x, z];
const p = G.player,
  b = p.body,
  c = b.cape,
  I = { mag: 0, yaw: 0, run: false, heavyHeld: false, atkHeld: false, castHeld: false, cx: 0, cy: 0, cxr: 0 },
  bad = [],
  out = [];
Input.read = () => ({ ...I });
Input.take = () => [];
// of the threads that ought to stand well out or well in, the share that stand on the wrong side
const wrong = c => {
  const { nx, ny, p: P, set } = c;
  let n = 0,
    k = 0;
  for (let i = nx; i < nx * ny; i++) {
    if (set[i] > 8 || abs(set[i]) < 0.012) continue;
    n++;
    if (clothOut(P, i * 3, (i - nx) * 3, (i + nx < nx * ny ? i + nx : i) * 3) * set[i] < 0) k++;
  }
  return k / n;
};
// how far a cloth goes into the bodies it is to keep out of, at worst
const into = c => {
  let d = 0;
  for (const [A, B, r] of c.colliders())
    for (let i = c.nx * c.pr; i < c.nx * c.ny; i++) {
      const q = [c.p[i * 3], c.p[i * 3 + 1], c.p[i * 3 + 2]],
        ab = vsub(B, A),
        u = sat(vdot(vsub(q, A), ab) / (vdot(ab, ab) + 1e-9));
      d = max(d, r - vdist(q, vmad(A, ab, u)));
    }
  return d;
};
// where the middle of the hem is, seen from him: [to his left, ahead]
const hem = c => {
  const o = (c.ny - 1) * c.nx,
    a = p.rig.P[1];
  let x = 0,
    z = 0;
  for (let i = o; i < o + c.nx; i++) {
    x += (c.p[i * 3] - a[0]) / c.nx;
    z += (c.p[i * 3 + 2] - a[2]) / c.nx;
  }
  return [x * cos(p.yaw) - z * sin(p.yaw), x * sin(p.yaw) + z * cos(p.yaw)];
};
const go = (n, each) => {
  for (let i = 0; i < n; i++) {
    p.st = 100;
    p.hp = 100;
    each && each(i);
    G.update(1 / 60);
  }
};
const check = (ok, what) => {
  if (!ok) bad.push(what);
};

// ── the ways he moves
for (const [name, n, f] of [
  ['stands', 150, () => (I.mag = 0)],
  ['walks', 200, () => (I.mag = 0.5)],
  ['runs', 200, () => ((I.mag = 1), (I.run = true))],
  ['turns', 240, i => ((I.run = false), (I.yaw = i % 60 < 30 ? 0 : 3))],
  ['strikes', 300, i => ((I.mag = 0), (p.inv = 9), i % 24 === 5 && p.press(i % 96 === 77 ? 'heavy' : 'atk'))],
]) {
  let w = 0,
    deep = 0,
    m = 0,
    kelp = 0;
  go(n, i => {
    f(i);
    if (i < 60) return;
    m++;
    w += wrong(c);
    deep = max(deep, into(c));
    for (const q of p.rig.sw) if (q.out) kelp = max(kelp, acos(min(1, vdot(vnorm(vsub(q.t, p.rig.P[q.i])), qrot(p.rig.R[q.par], [0, -1, 0])))));
  });
  w /= m;
  out.push(
    `${name}: ${(w * 100).toFixed(0)}% of the folds wrong, ${(deep * 100).toFixed(1)} cm into him at worst, kelp swings ${(kelp * 57.3).toFixed(0)}°`,
  );
  check(w < (name === 'strikes' || name === 'turns' ? 0.15 : 0.04), `${name}: his cape has lost its folds`);
  check(deep < 0.045, `${name}: his cape goes into him`);
  if (name !== 'stands' && name !== 'walks') check(kelp > 0.12, `${name}: the kelp does not stir`);
}

// ── on his back, and up again
let late = 0,
  high = 0,
  side = 0,
  ahead = -9;
for (let k = 0; k < 8; k++) {
  Math.random.seed(100 + k * 17);
  p.reset([0, 0, 0], k);
  go(40 + k * 7);
  p.inv = 0;
  p.takeHit({ dmg: 5, kind: 'slam', from: [p.pos[0] + sin(p.yaw), 0, p.pos[2] + cos(p.yaw)] });
  check(p.state === 'down', `${k}: he did not fall`);
  let flat = 0;
  for (let n = 0; n < 300 && p.state === 'down'; n++) {
    go(1);
    flat = p.rig.P[1][1] < 0.45 ? flat + 1 : 0;
    // a little after he has come down it lies on him, and not much higher than his knees
    if (flat > 24)
      for (let i = 0; i < b.tabF.nx * b.tabF.ny; i++) high = max(high, b.tabF.p[i * 3 + 1] - max(p.rig.P[1][1], p.rig.P[15][1], p.rig.P[19][1]));
  }
  go(60);
  const h = hem(c);
  late = max(late, wrong(c));
  side = max(side, abs(h[0]));
  ahead = max(ahead, h[1]);
}
out.push(
  `a second after a fall: ${(late * 100).toFixed(0)}% of the folds wrong at worst, the hem ${(side * 100).toFixed(0)} cm to one side; the flap stood ${(high * 100).toFixed(0)} cm above his knees`,
);
check(late < 0.12, 'after a fall his cape stays crumpled');
check(side < 0.42 && ahead < 0, 'after a fall his cape stays round to one side');
check(high < 0.25, 'the flap in front stands in the air while he lies there');

// ── the Hollow
for (const who of ['last', 'maud', 'osmund']) {
  G.clearFoes();
  const f = await G.spawnFoe('hollow', { x: 0, z: 9, yaw: 0, seed: 5, trait: false, who });
  f.mind.think = () => null;
  f.mind.sense = () => 0;
  f.roused = false;
  f.set('calm');
  f.calm = function () {
    this.want.x = this.want.z = this.want.yaw = 0;
  };
  p.reset([0, 0, 0], 0);
  let w = 0,
    swing = 0;
  go(300, i => {
    p.inv = 9;
    if (i < 120) return;
    w = max(w, wrong(f.cape));
    const L = f.line.s.p;
    swing = max(swing, acos(clamp((L[0][1] - L[4][1]) / vdist(L[0], L[4]), -1, 1)));
  });
  out.push(`${who} stands: ${(w * 100).toFixed(0)}% of the folds wrong, the line at the belt ${(swing * 57.3).toFixed(0)}° from plumb at worst`);
  check(w < 0.22, `${who}: the cape has lost its folds`);
  check(swing < 0.3, `${who}: the line at the belt goes round by itself`);
}
if (bad.length) throw Error(bad.join('\n') + '\n' + out.join('\n'));
return out.join('\n');

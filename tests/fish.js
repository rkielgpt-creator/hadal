// node tools/dry.mjs tests/fish.js --seed 112
// The fish in every region: they are met on the road, come to a light that stands still, bolt and gather again, and leave a fight its room.
// They keep out of walls, ground and lens, throw no dice but their own, and a region takes what it gave the card back with it.
const check = (ok, why) => {
  if (!ok) throw Error((G.region || 'boot') + ': ' + why);
};
const out = {};
let dice = 0,
  inside = false;
{
  const roll = Math.random;
  Math.random = Object.assign(() => (inside && dice++, roll()), { seed: roll.seed });
}
await boot();
Work.ms = 100;
G.pause = async () => {};
{
  const step = Fish.step;
  Fish.step = function (dt) {
    inside = true;
    step.call(this, dt);
    inside = false;
  };
}
check(G.mode === 'title' && Fish.swarms.length, 'nothing swims behind the title');
const first = Fish.swarms[0];
UI.start(true, 0, 112);
await World.regrowing;
step(510);
check(Fish.swarms[0] === first, 'the title’s fish were not kept');

const p = G.player,
  each = f => {
    for (const s of Fish.swarms) for (const g of s.schools) if (!g.lost) for (let i = g.a; i < g.b; i++) f(s, g, i, s.p[i * 3], s.p[i * 3 + 1], s.p[i * 3 + 2]);
  },
  small = f => each((s, g, i, x, y, z) => s.o.ring && f(s, g, i, x, y, z));
// where they are now, told against walls, ground, its edge and the lens
let seen, bad;
const look = () => {
  const e = R.cam.pos;
  each((s, g, i, x, y, z) => {
    seen++;
    if (!Number.isFinite(x + y + z + s.v[i] + s.roll[i] + s.ph[i])) throw Error('a fish got lost in ' + G.region);
    if (y < World.height(x, z) + 0.08) bad.ground++;
    if (World.walk(x, z) > 1) bad.edge++;
    for (const w of World.blockers(x, z, 1)) if (hypot(x - w[0], z - w[1]) < w[2] * 0.9 && !(w[3] > 1 && y > w[3]) && !(w.top !== undefined && (y > w.top || y < w.lo))) bad.wall++; // over it or under it is not in it
    const d = hypot(x - e[0], y - e[1], z - e[2]);
    if (d < (s.o.over ? 2 : 0.5)) bad.lens++;
  });
};
const clean = what => {
  for (const k in bad) check(bad[k] <= seen * { ground: World.realm.v === 2 ? 0.025 : 0, edge: 0.02, wall: World.realm.v === 2 ? 0.009 : 0.004, lens: 0.0005 }[k], `${what}: ${bad[k]} of ${seen} against ${k}`);
};
// how many small ones he can make out
const inView = () => {
  const { pos: e, fwd: f } = R.cam,
    r = vnorm(vcross(f, [0, 1, 0])),
    u = vcross(r, f),
    t = Math.tan(0.46);
  let n = 0;
  small((s, g, i, x, y, z) => {
    const d = [x - e[0], y - e[1], z - e[2]],
      a = vdot(d, f);
    if (a > 0 && vlen(d) < 14 && abs(vdot(d, r)) < (a * t * 16) / 9 && abs(vdot(d, u)) < a * t) n++;
  });
  return n;
};
const alone = () => {
  for (const s of G.spots.slice()) G.removeFoe(s);
};

const held = { ...GLN };
for (const region of ['shoal', 'parish', 'kelp', 'vents']) {
  check(await G.travel(region, { land: true, seed: 112 }), 'no way there');
  await App.follow;
  alone();
  step(16);
  check(Fish.swarms.length === Regions.defs[region].fish.length, 'not all of its fish are here');
  seen = 0;
  bad = { ground: 0, edge: 0, wall: 0, lens: 0 };

  // he comes along the road at a jog, and there is nearly always something to see
  const M = World.realm;
  for (let i = 0; i < 6 && M.front(); i++) M.decide(...M.front());
  const road = [];
  for (const n of M.nodes) if (n.way && !n.side) {
    await World.build(n.id);
    road.push(...Realm.line(n));
  }
  let k = road.reduce((b, q, i) => (hypot(q[0] - p.pos[0], q[1] - p.pos[2]) < hypot(road[b][0] - p.pos[0], road[b][1] - p.pos[2]) ? i : b), 0),
    met = 0,
    dull = 0,
    long = 0,
    n = 0;
  for (let t = 0; t < 1500 && k < road.length - 1; t++) {
    const q = road[k],
      dx = q[0] - p.pos[0],
      dz = q[1] - p.pos[2],
      d = hypot(dx, dz) || 1;
    if (d < 1) k++;
    p.pos[0] += (dx / d) * 0.073;
    p.pos[2] += (dz / d) * 0.073;
    p.pos[1] = World.height(p.pos[0], p.pos[2]);
    G.cam.yaw += wrapA(atan2(dx, dz) - G.cam.yaw) * 0.05;
    step(1);
    if (t % 10) continue;
    alone();
    look();
    n++;
    if (inView() > 5) met++, (dull = 0);
    else long = max(long, (dull += 1 / 6));
  }
  check(met > n * (M.v === 2 ? 0.2 : 0.4) && long < (M.v === 2 ? 18 : 16), // open country has more room to be alone in
    `met on ${met} of ${n} looks, ${long.toFixed(1)} s without any`);
  clean('on the road');

  // he stands, and they come to his lantern and go round it
  Fish.scare(p.pos, 0);
  let all = 0;
  const lamp = p.body.flame,
    close = () => {
      let n = (all = 0);
      small((s, g, i, x, y, z) => (all++, hypot(x - lamp[0], z - lamp[2]) < (World.realm.v === 2 ? 7.2 : 4.2) && n++));
      return n;
    };
  for (let t = 0; t < 1080; t++) {
    step(1);
    alone();
    if (t % 10 === 0) look();
  }
  const near = close();
  check(near > all * 0.7, `only ${near} of ${all} came to the light`);
  clean('round the light');

  // the flare: gone at once, and back by and by
  const far = () => {
    let d = 0;
    small((s, g, i, x, y, z) => (d += min(9, hypot(x - lamp[0], z - lamp[2]))));
    return d / all;
  };
  const before = far();
  p.flareK = 5.5;
  step(45);
  const fled = far();
  check(fled > before + 0.6, `the flare moved them from ${before.toFixed(1)} to ${fled.toFixed(1)} m`);
  step(780);
  // a school that fled round a corner, and has a wall between itself and him now, stays there. Whoever has a free way to him comes
  let free = 0;
  small((s, g, i, x, y, z) => (hypot(x - lamp[0], z - lamp[2]) < 7.2 || Fish.way(x, z, p.pos[0], p.pos[2])) && free++);
  check(free > all / 2 && close() > free * 0.7 && far() < fled - 0.3, `they did not come back: ${close()} of ${free} that could (${all} in all), ${far().toFixed(1)} m after ${fled.toFixed(1)}`);

  // a foe: they leave him the room to see it by
  await G.spawnFoe('chorister', { x: p.pos[0] + sin(p.yaw) * 4, z: p.pos[2] + cos(p.yaw) * 4, yaw: p.yaw + PI, seed: 5 });
  p.inv = 1e9;
  let crowd = 0,
    looks = 0;
  for (let t = 0; t < 420; t++) {
    step(1);
    if (t < 150 || t % 10) continue;
    looks++;
    each((s, g, i, x, y, z) => y < p.pos[1] + 2.2 && hypot(x - p.pos[0], z - p.pos[2]) < 2.6 && crowd++);
  }
  check(G.combat, 'no fight');
  check(crowd / looks < 5, `${(crowd / looks).toFixed(1)} fish in the thick of the fight`);
  alone();
  out[region] = { met: +(met / n).toFixed(2), without: +long.toFixed(1), came: +(near / all).toFixed(2), fled: +(fled - before).toFixed(1), crowd: +(crowd / looks).toFixed(1) };
}
check(!dice, `they threw ${dice} of the game’s dice`);

// what they hold on the card, they give back
{
  const id = Fish.id,
    full = { ...GLN };
  Fish.leave();
  const none = { ...GLN };
  check(none.Buffer < full.Buffer && none.VertexArray < full.VertexArray, 'nothing was given back');
  Fish.id = null;
  Fish.enter(id);
  check(GLN.Buffer === full.Buffer && GLN.VertexArray === full.VertexArray, 'coming back cost more');
  Fish.leave();
  check(GLN.Buffer === none.Buffer && GLN.VertexArray === none.VertexArray, 'something was kept');
}
check(!App.err, 'an error: ' + App.err);
return out;

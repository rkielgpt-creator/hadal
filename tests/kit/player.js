// For tests that ask what a fight looks like: a scripted player who fights his way through a region's rooms. He goes by where things are and never by
// what the camera shows, and his dice are his own, so that he plays the same whatever the camera does (the foes may not: they know whether they are seen).
//   const hand = eval(await (await fetch('tests/kit/player.js')).text())({ skill: 0.6 });      once the game has begun
//   for (const n of await hand.land('kelp')) { await hand.enter('kelp', n); while (hand.up(n).length) hand.frame(n); }
// skill: the share of blows he sees coming. heavy: how many of his own are heavy ones. step(n): n frames of the game.
(({ skill = 0.6, heavy = 0.25, step: go = step } = {}) => {
  const p = G.player,
    I = { mag: 0, yaw: 0, run: false, heavyHeld: false, cx: 0, cy: 0, cxr: 0 },
    path = { side: 1, till: 0 };
  let seed = 77;
  const dice = () => {
      seed = (seed + 0x6d2b79f5) | 0;
      let x = Math.imul(seed ^ (seed >>> 15), seed | 1);
      x ^= x + Math.imul(x ^ (x >>> 7), x | 61);
      return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
    },
    about = (m, s) => m + s * sqrt(-2 * Math.log(1 - dice())) * cos(TAU * dice());
  // which way to walk to get there: straight, or round what stands in the way, keeping to the side he went round last
  const way = to => {
    const a = yawOf(p.pos, to),
      d = min(2.6, dist2(p.pos, to) - 0.8),
      free = b => {
        for (let s = 0.3; s < d; s += 0.3) {
          const x = p.pos[0] + sin(b) * s, z = p.pos[2] + cos(b) * s;
          if (World.blockers(x, z, p.r).some(q => hypot(q[0] - x, q[1] - z) < q[2] + p.r * 0.9) || (s < 1.3 && World.walk(x, z) > 0)) return false;
        }
        return true;
      };
    if (G.time > path.till && free(a)) return a;
    for (const side of [path.side, -path.side])
      for (let o = 0.35; o < 2.5; o += 0.35)
        if (free(a + o * side)) {
          path.side = side;
          path.till = G.time + 0.35;
          return a + o * side;
        }
    return a;
  };
  // what he does with his hands in this frame: rolls from a blow he sees, else goes up to the nearest and strikes
  const think = goal => {
    I.run = I.heavyHeld = false;
    const L = G.foes.filter(f => !f.dead && !f.gone && !f.dormant && dist2(f.pos, p.pos) < 14).sort((a, b) => dist2(a.pos, p.pos) - dist2(b.pos, p.pos)),
      f = L[0];
    for (const o of L) {
      const hit = o.state === 'attack' && o.clip && o.clip.hit && o.clip.hit[0];
      if (!hit) {
        o._sees = null;
        continue;
      }
      if (o._sees !== o.move + o.clip) {
        o._sees = o.move + o.clip;
        o._lead = dice() < skill ? max(0.02, about(0.17, 0.09)) : -1;
      }
      if (o._lead > 0 && dist2(o.pos, p.pos) < 4.2 && hit[0] - o.ct < o._lead && o.ct < hit[0]) {
        o._lead = -1;
        if (p.st > 5) {
          I.mag = 1;
          I.yaw = yawOf(p.pos, o.pos) + (dice() < 0.5 ? 1.3 : -1.3);
          return p.press('roll');
        }
      }
    }
    const to = f ? f.pos : goal;
    if (!to) return void (I.mag = 0);
    const d = dist2(to, p.pos) - (f ? f.r : 0);
    I.yaw = way(to);
    if (f && p.st < 25 && d < 3) {
      I.mag = 0.8;
      I.yaw += PI;
      return;
    }
    I.mag = d > (f ? 1.35 : 0.4) ? 1 : 0;
    if (f && d < 1.7 && p.st > 20 && !p.buf && dice() < 0.06) p.press(f.open > 0 || dice() >= heavy ? 'atk' : 'heavy');
  };
  Input.read = () => ({ ...I });
  Input.take = () => [];
  G.onDeath = () => {};
  const hand = {
    I,
    think,
    // to a region, with so many of its rooms decided. Gives those that are fights
    async land(id, rooms = 30, seed = 112) {
      if (id === 'shoal') {
        if (G.region !== 'shoal' || !World.realm) {
          G.kindle(G.beacons.find(b => b.id === 'shoal.first'));
          await G.followCurrent();
        }
      } else if (id !== G.region) await G.travel(id, { land: true, seed });
      await App.follow;
      go(16);
      for (let k = 0; k < 40; k++) for (const n of World.nodes.slice()) if (n && n.doors) n.doors.forEach((d, i) => (d.to === undefined || d.to < 0) && World.nodes.length < rooms && World.realm.decide(n, d, i, 0));
      return World.nodes.filter(n => n && n.kind === 'fight');
    },
    // into one of them, by its entrance, with everybody in it up again
    async enter(id, n) {
      await G.travel(id, { node: n.id, at: { p: [n.x, n.y || 0, n.z], yaw: n.yaw }, quiet: true });
      await App.follow;
      go(4);
      n.flags.dare = 0;
      G.later.length = 0;
      G.slowT = G.stop = 0;
      G.restage(true);
      p.reset([n.x, n.y, n.z], n.yaw);
      G.easy = 1;
      go(3);
      Life.again();
      for (let k = 0; k < 60 && Dare.mine(n).some(s => !s.foe); k++) {
        await new Promise(r => setTimeout(r, 1));
        go(1);
      }
      const [x, , z] = n.world(0, -n.r * 0.6);
      p.reset([x, World.height(x, z), z], n.yaw);
      G.cam.yaw = n.yaw;
      G.cam.f = [x, World.height(x, z) + 1.5, z];
      if (Math.random.seed) Math.random.seed(n.id + 5);
      seed = 77 + n.id * 13;
      path.till = 0;
    },
    // who is still up in it
    up: n => Dare.mine(n).filter(Dare.up),
    // one frame. He does not die of it, and he is never quite out of breath
    frame(n) {
      const next = hand.up(n).map(s => (s.foe ? s.foe.pos : [s.o.x, 0, s.o.z])).sort((a, b) => dist2(a, p.pos) - dist2(b, p.pos))[0];
      think(next);
      go(1);
      p.hp = p.maxHp;
      p.st = max(p.st, 30);
    },
  };
  return hand;
})

// ───────────────────────── how the keepers end ─────────────────────────
// Nobody is beaten here. Each of them gets what he wanted for a moment, and it is seen. Scenes.ends(foe) plays it (game/journey.js, rooms/shoal.js) and resolves
// when the player has his hands back; a creature without a scene resolves at once.
Scenes.ends = foe => {
  const id = Story.idOf(foe) + '.end';
  return Scenes.defs[id] && !G.player.dead ? Scenes.play(id, { foe }) : Promise.resolve(false);
};

// ── Saint Ebb. On his knees he looks at the hand that moved. Then he goes forward onto the floor that he never reached in three hundred years. He asks you to go on
// looking. And then he does what a diver does who wants more rope: he pulls once; and all of it comes down to him, the whole chain that was always a hand too short
Scenes.add('ebb.end', function* (s, { foe: f }) {
  const kneels = s.still(f, 1.36), palm = () => f.rig.attach(9, EBB.hands[0].fist), face = () => f.rig.P[5];
  s.music('silence');
  f.whole = 1;
  yield 0.7;
  s.hero.face(f);
  s.hero.look(f);
  s.eye(['hero', f], { from: 70, up: 4, over: 1.2, in: 0.08, tall: { from: 38 } });
  yield 2;
  s.eye(f, { size: 0.6, from: 26, up: -9, in: 0.16, secs: 8, at: [0.2, -0.14] });
  yield s.say('ebb.die.1', f);
  // he falls towards the eye
  s.eye(f, { size: 1.3, from: 30, up: 3, secs: 5, aim: 0.46 });
  yield 0.25;
  kneels();
  yield 2.3;
  s.still(f, 3.9);
  yield 0.9;
  s.hero.put(s.by(f, 3.1, 4.2), 0);
  s.hero.face(face, 0.01);
  s.hero.look(face);
  s.eye({ p: face, h: 1.5, w: 1.9, yaw: f.yaw }, { size: 1.5, from: 38, up: 9, aim: 0.3, in: 0.12, secs: 8 });
  yield 0.4;
  yield s.say('ebb.die.2', f);
  // past the great open hand, and he goes down on one knee behind it
  s.eye({ p: () => { const h = palm(), a = yawOf(G.player.pos, h) + 0.5; return [h[0] + sin(a) * 1.7, h[1] + 0.25, h[2] + cos(a) * 1.7]; }, l: () => vlerp(G.player.rig.P[3], palm(), 0.22), f: 0.6, soft: 0.25, dd: 3.4 }, { pk: 1.5 });
  yield 0.5;
  s.hero.do('settle', 7);
  yield s.say('isa.ebb.end');
  // the end of a chain comes down into his open hand
  f.rests = 1;
  f.clip = EBB_DEEDS.more;
  f.st = 0;
  const wait = s.still(f, 0.4), c = f.haul[2], top = f.pos[1] + 47;
  let y = 9, slack = 0;
  c.gone = -1;
  c.act.hide = false;
  c.own = (dt, h, fl) => {
    const q = palm(), T = [q[0] + 0.5, top, q[2] - 0.4];
    y = damp(y, 0, 1.5, dt);
    h.slack = slack = damp(slack, y < 0.3 ? 0.5 : 0, 2, dt);
    h.lay(dt, [[q[0], max(fl + 0.1, q[1] + y), q[2]]], T, [cos(f.yaw), 0, -sin(f.yaw)], fl);
  };
  s.snd('ebbHaul', palm(), { v: 0.4, r: 1.2 });
  s.eye({ p: palm, h: 1.3, w: 1.6, yaw: f.yaw }, { size: 1.5, from: 12, up: 12, aim: 0.45, in: 0.12, secs: 9, with: f });
  yield 2.2;
  s.snd('lineTug', palm(), { v: 0.7, r: 0.7 });
  yield 0.9;
  wait();
  yield 2.05;
  c.shake = 1;
  s.snd('ebbTaut', palm(), { v: 1 });
  yield 1.5;
  yield s.say('isa.ebb.rope');
  // …and all of it comes down to him
  const heap = [[2.9, 1.3], [-2.9, 2.2], [2.6, 5.6]].map(([x, z]) => s.by(f, x, z, false));
  s.eye({ p: s.by('hero', 1.5, -3.4).map((v, i) => (i === 1 ? v + 0.7 : v)), l: vadd(f.pos, [0, 7.5, 0]), f: 0.95 }, { pk: 1.35, sway: 0.01 });
  for (let i = 0; i < 3; i++) {
    const h = f.haul[i];
    if (i < 2) {
      const at = s.by(f, i ? -1.6 : 1.2, 2.4 + i, false);
      h.lay(0.01, [[at[0], at[1] + 7, at[2]]], [at[0], top, at[2]], [1, 0, 0], at[1]);
    }
    if (h.mound) (h.mound.hide = true), (h.mound = null);
    s.at(0.05 + i * 0.6, () => {
      h.own = null;
      h.act.hide = false;
      h.cut(heap[i]);
      s.snd('ebbChains', heap[i], { top: 2.7 });
    }, true);
  }
  yield 1.9;
  G.shake(0.3);
  s.snd('ebbChainEnd', heap[2]);
  s.light(vadd(f.pos, [0, 5, 0]), [0.9, 1.5, 1.25], 11, { in: 1.5 });
  s.eye(f, { size: 2.7, from: 32, up: 20, aim: 0.3, secs: 9, in: -0.12, rise: 0.6, tall: { size: 3.6, up: 26 } });
  yield 3.4;
  s.music('explore');
  yield 1.2;
  yield s.hero.up();
  f.st = 5;
  s.hero.look(null);
});

// ── the Tolling Hermit. His bell rolls over and hums itself out. Then something moves that has not moved for nineteen years: the sea comes down a little
Scenes.add('hermit.end', function* (s, { foe: f }) {
  yield 1.1;
  const breath = s.say('isa.hermit.end');
  yield 0.9;
  s.music('silence');
  s.hero.look(f);
  s.eye(['hero', f], { from: 62, up: 3, over: 1, in: 0.1, tall: { from: 30 } });
  yield max(2, breath - 0.9);
  // from the floor, past him and up. (Story.great has counted the bell; it is only from here on that the sea may follow)
  const y = 44 - SINKS * (Story.flag('bells') - 1), p = s.by('hero', 0.75, 1.9);
  R.seaY = y;
  G.sinking = 1e-4;
  s.kept.push(() => (G.sinking = 0));
  s.hero.look(vadd(G.player.pos, [0.5, 14, 6]));
  s.hero.idle('i_sky');
  s.eye({ p: [p[0], p[1] + 0.42, p[2]], l: vadd(G.player.pos, [0, 3.1, 0]), f: 0.92 }, { pk: 1.3 });
  yield 0.8;
  s.snd('leviathan', null, { v: 0.9, r: 0.7 });
  yield 0.5;
  G.sinking = 0.62;
  G.shake(0.55);
  const [hx, , hz] = G.player.pos;
  for (let i = 0; i < 16; i++) s.at(0.1 + i * 0.13, () => FX.column([hx + rnd(-9, 9), 0, hz + rnd(-4, 13)], rnd(0.05, 0.16), 40, [0.2, 0.5, 0.56], 1.4));
  s.air((l, k) => ((l.LC = vmul(l.LC, 1 + 0.35 * sin(PI * k))), (l.god *= 1 + 0.6 * k)), 2.4);
  yield 1.1;
  G.shake(0.35);
  const told = s.say('isa.hermit.after');
  yield 3;
  G.sinking = 0;
  s.free(1.6);
  yield max(0, told - 3);
});

// ── Ondrel. She hangs on her crozier and is an old woman. Your lantern reaches the others for the first time: they lie in rows all round the hall, where they have lain
// in the dark all the while. She looks at their faces. Then the sea takes her up, and he puts his cape over the light, as she has asked
Scenes.add('abbess.end', function* (s, { foe: b }) {
  const hangs = [s.still(b, 1.72, 'deadT'), s.still(b, 1.72, 'ct')], p = G.player, C = [0, 0, 95], ring = (a, r, y = 0) => [C[0] + sin(a) * r, y, C[2] + cos(a) * r];
  s.music('silence');
  s.snd('abbessDie');
  p.inv = 99;
  yield 0.9;
  s.hero.look(b);
  s.eye(b, { past: 'hero', size: 1.7, over: 1.3, in: 0.2 });
  yield 1.4;
  yield s.say('ond.die.1', b);
  // The light goes round, and the red goes out of the air. Their heads lie towards the water, their hair in it
  const his = yawOf(C, p.pos), from = [1.75, 2.2, -2.2, -1.6, -0.6].reduce((a, q) => (abs(wrapA(q - his)) < abs(wrapA(a - his)) ? q : a)), lamps = []; // (nobody lies before the doors)
  for (let i = 0; i < 5; i++) lamps.push(s.light(ring(from + (i - 1.4) * 0.3, 16.9, 1.3), [3.4, 1.95, 0.8], 6.5, { in: 2.2 + 0.5 * i }));
  s.air((l, k) => {
    l.LC = vlerp(l.LC, [2.4, 3.6, 3.5], k);
    l.fogA = vlerp(l.fogA, [0.0026, 0.009, 0.012], k);
    l.fogB = vlerp(l.fogB, [0.018, 0.06, 0.066], k);
    l.ringC = vlerp(l.ringC, [0.25, 0.95, 1], k);
    l.ambU = vlerp(l.ambU, [0.09, 0.19, 0.2], k);
  }, 3);
  s.eye({ p: t => ring(from - 0.3 + 0.045 * t, 15.8, 1.45), l: (t, q) => ring(from - 0.17 + 0.045 * t, q.tall ? 17.9 : 17.35, 0.1), f: 0.6, soft: 0.2, dd: 2.6 }, { pk: 1.3 });
  yield 0.8;
  const line = s.say('ond.die.2', b);
  yield max(0, line - 3.6);
  s.eye(b, { size: 0.5, from: 24, up: -10, in: 0.08, secs: 5 });
  yield 3.8;
  s.eye(b, { past: 'hero', size: 1.5 });
  yield s.say('ond.die.3', b);
  // it lifts her out of her own hands
  for (const f of hangs) f();
  s.snd('ascend');
  s.music('end');
  const at = b.pos.slice();
  s.eye({ p: (t, q) => { const a = yawOf(p.pos, at), k = q.tall ? 3 : 2.4, [x, z] = World.collide(p.pos[0] - sin(a) * k + cos(a) * 0.8, p.pos[2] - cos(a) * k - sin(a) * 0.8, 0.4); return [x, p.pos[1] + 0.75, z]; }, l: t => [at[0], lerp(3.2, 8.5, smooth(0.6, 5.2, t)), at[2]], f: 0.86 }, { over: 1.4, pk: 1.3 });
  yield 3.9;
  // …and as she asked
  s.eye('hero', { size: 'whole', from: 22, up: 1, in: 0.06, at: [0.12, 0] });
  s.hero.look(ring(from, 19, 0));
  yield 0.9;
  s.hero.cover();
  for (const l of lamps) l.to(0, 1.6);
  yield 2.9;
  s.hero.cover(false);
});

// ── Vael and Vesper. The lamp stands on the floor between them, and for the first time in forty years it lights them both. Whoever fell first is there again as well:
// the light has decided so. It goes out on the last word
Scenes.add('sisters.end', function* (s, { foe: f }) {
  const L = f.two, p = G.player, m = f.pos.slice(), y = yawOf(m, p.pos), out = [sin(y), 0, cos(y)], left = [cos(y), 0, -sin(y)], floor = (x, z) => [x, World.height(x, z, m[1] + 0.5), z];
  const mark = k => { const q = vmad(vmad(m, left, k * 0.62), out, -0.35); return floor(q[0], q[2]); }, lamp = floor(m[0] + out[0] * 0.42, m[2] + out[2] * 0.42);
  s.music('silence');
  L.stage = { p: vadd(lamp, [0, 0.4, 0]), lit: 1, ends: null };
  yield 1.1;
  s.snd('bell', lamp, { r: 1.7, v: 0.5 });
  const near = floor(m[0] + out[0] * 2.3 + left[0] * 0.7, m[2] + out[2] * 2.3 + left[2] * 0.7);
  s.eye({ p: () => [near[0], near[1] + 0.32, near[2]], l: () => [lamp[0], lamp[1] + 0.3, lamp[2]], f: 0.5, soft: 0.6, dd: 1.9 }, { pk: 1.3 });
  s.air((l, k) => ((l.LC = vmul(l.LC, 1 - 0.55 * k)), (l.ambU = vmul(l.ambU, 1 - 0.45 * k))), 1);
  // the other one: she is put where she belongs while nobody looks
  const spot = G.spawnFoe('sisters', { part: f.vael ? 'bass' : 'treble', x: m[0], z: m[2], yaw: y, seed: 5, guest: true, node: f.spot && f.spot.o.node });
  s.kept.push(() => G.removeFoe(spot));
  yield 0.5;
  yield Object.assign(() => !!spot.foe, { most: 4 });
  const o = spot.foe;
  if (!o) return;
  const vael = f.vael ? f : o, vesper = f.vael ? o : f;
  o.dead = true;
  o.deadT = f.deadT = 1.3; // their lenses are all but dark: the light is the lamp's
  o.cold = f.cold = true;
  // Vael is to the right of her sister, and each looks round to the other
  for (const [q, k] of [[vael, -1], [vesper, 1]]) {
    q.pos = mark(k);
    q.yaw = y + k * 0.16;
    q.stand(); // whoever lies on the ground is lifted out of it
    q.set('act');
    q.play(q.moves.kneel, 60);
    q.ct = 1.6;
    if (q.cloth) q.cloth.fresh = true;
    s.still(q, 2.1, 'ct');
  }
  L.stage.ends = [vael, vesper];
  o.disv = 1;
  let seen = 0;
  s.also(function* () {
    while (seen < 1) {
      seen = min(1, seen + G.raw / 1.9);
      o.disv = 1 - smooth(0, 1, seen);
      if (random() < 0.7) FX.dissolve(o.core(), 0.5, 2);
      yield;
    }
  });
  if (s.fast) o.disv = 0;
  s.light([lamp[0], lamp[1] + 0.5, lamp[2]], [1.9, 1.2, 0.42], 5, { in: 1.6 });
  yield 1.9;
  s.hero.put(floor(m[0] + out[0] * 5.2 - left[0] * 1.4, m[2] + out[2] * 5.2 - left[2] * 1.4), y + PI);
  s.hero.look(lamp);
  s.eye([vael, vesper], { way: y + PI, up: 5, in: 0.12, fill: 0.72, secs: 7 });
  yield 0.8;
  yield s.say('sis.die.1', vael);
  s.eye(vesper, { size: 0.42, way: y + PI + 0.35, up: 2, in: 0.06 });
  yield 0.3;
  yield s.say('sis.die.2', vesper);
  s.eye([vael, vesper], { way: y + PI - 0.25, up: 3, in: 0.12, fill: 0.76, secs: 8 });
  // she begins to get up, out of habit
  vael.play(vael.moves.watch, 5);
  yield 0.7;
  yield s.say('sis.die.3', vael);
  yield 0.4;
  const tale = s.say('sis.die.4', vesper);
  yield max(0, tale * 0.45);
  for (const q of [vael, vesper]) q.play(q.moves.sit, 4);
  yield max(0, tale * 0.55 - 0.5);
  // and now it is nobody's turn
  s.also(function* () {
    let k = 1;
    while (k > 0) {
      k = max(0, k - G.raw / 1.5);
      L.stage.lit = k * k;
      yield;
    }
  });
  for (const l of s.lamps) l.to(0, 1.4);
  s.snd('choirDrone', lamp, { r: 0.7, v: 0.35 });
  yield 1.2;
  s.eye([vael, vesper], { past: null, way: y + PI, up: 7, in: -0.1, fill: 0.34, over: 2.6, secs: 6, tall: { fill: 0.6 } });
  s.also(function* () {
    let k = 0;
    while (k < 1) {
      k = min(1, k + G.raw / 3);
      for (const q of [vael, vesper]) {
        q.disv = smooth(0, 1, k);
        if (random() < 0.5) FX.dissolve(q.core(), 0.5, 2);
      }
      yield;
    }
  });
  yield 3.4;
  L.stage.lit = 0;
  for (const q of [vael, vesper]) q.gone = true;
  s.hero.look(null);
});

// ── Tamsin. She is right about everything, and she hands it over. The last bell rings itself out above her, her fire goes down with it, and the sea comes lower
Scenes.add('tamsin.end', function* (s, { foe: f }) {
  const p = G.player, ear = [s.still(f, 3.3, 'ct'), s.still(f, 3.3, 'deadT')], hung = () => (f.peal.p ? f.peal.p : vadd(f.pos, [0, 9, 0]));
  yield 1.2;
  s.music('silence');
  s.hero.look(f);
  s.eye(['hero', f], { from: 70, up: 3, over: 1.1, in: 0.1, tall: { from: 34 } });
  yield 1.9;
  s.eye(f, { size: 0.5, from: 22, up: -7, in: 0.1, secs: 7, at: [0.16, 0] });
  yield s.say('tam.die.1', f);
  // the weight, off its hook and onto the floor before him
  const to = s.by(f, 0.35, min(2.6, 0.55 * dist2(f.pos, p.pos))), lead = s.prop('sty_lead', vadd(to, [0, 1.2, 0]), f.yaw, { s: 0.42 });
  s.eye(f, { past: 'hero', size: 1.45, side: -1 });
  s.also(function* () {
    let v = 0;
    while (lead.p[1] > to[1]) {
      v += 9.8 * G.raw;
      lead.p[1] = max(to[1], lead.p[1] - v * G.raw);
      yield;
    }
    lead.p[1] = to[1];
    s.snd('thudIron', to, { v: 1, r: 0.7 });
    FX.dust(to, 8, 0.7);
    G.shake(0.18);
  });
  yield 0.75;
  s.eye({ p: to, h: 0.5, w: 0.8 }, { size: 3.6, way: yawOf(to, f.pos) + 0.5, up: 7, aim: 1.7, in: 0.1, secs: 6, with: f, soft: 0.2 });
  yield s.say('tam.die.2', f);
  // the last one she will ever make
  f.peal.toll(1.1);
  s.snd('bell', hung(), { r: 0.5, v: 1 });
  s.eye({ p: () => vadd(f.pos, [sin(f.yaw + 0.5) * 3.4, 0.6, cos(f.yaw + 0.5) * 3.4]), l: () => vadd(f.pos, [0, 7.4, 0]), f: 0.9 }, { pk: 1.3 });
  yield 0.5;
  yield s.say('tam.die.3', f);
  s.eye(['hero', f], { from: 90, up: 4, in: -0.06, fill: 0.66, secs: 9, tall: { from: 40 } });
  const fire = s.air((l, k) => ((l.LC = vmul(l.LC, 1 - 0.4 * k)), (l.ambD = vmul(l.ambD, 1 - 0.7 * k)), (l.ambU = vmul(l.ambU, 1 - 0.3 * k))), 5);
  for (const g of ear) g();
  for (const [t, k] of [[0.9, 0.55], [2.7, 0.4], [4.9, 0.24]]) s.at(t, () => (f.peal.toll(k), s.snd('bell', hung(), { r: 0.5, v: k * 1.3 })));
  yield 6.6;
  // nobody holds it up now
  R.seaY = 44 - SINKS * (Story.flag('bells') - 1);
  G.sinking = 1e-4;
  s.kept.push(() => (G.sinking = 0));
  s.eye({ p: () => s.by('hero', 0.8, 2.1).map((v, i) => (i === 1 ? v + 0.4 : v)), l: () => vadd(p.pos, [0, 3.2, 0]), f: 0.92 }, { pk: 1.3 });
  s.hero.look(vadd(p.pos, [0, 14, 4]));
  s.hero.idle('i_sky');
  yield 0.6;
  s.snd('leviathan', null, { v: 0.9, r: 0.7 });
  G.sinking = 0.6;
  G.shake(0.6);
  const [hx, , hz] = p.pos;
  for (let i = 0; i < 16; i++) s.at(0.1 + i * 0.14, () => FX.column([hx + rnd(-9, 9), 0, hz + rnd(-8, 9)], rnd(0.05, 0.16), 40, [0.4, 0.42, 0.4], 1.4));
  yield 1.2;
  yield s.say('isa.tam.end');
  G.sinking = 0;
  s.hero.look(null);
});

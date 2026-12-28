// ───────────────────────── the Long Kelp: places where something happened already ─────────────────────────
// ── one stalk, one family, and a place kept
Rooms.add('kelp.sleepers', {
  region: 'kelp',
  kind: 'quiet',
  name: 'Seven in a Row',
  r: [10, 12],
  exits: [1, 2],
  build(c) {
    const R = c.r;
    c.floor(0.35, 4.6, 2, 0, R * 0.2);
    c.landmark('kel_trunkb', 0, R * 0.3, { s: 1.2 });
    // eldest highest. They went up together, so the distances never changed
    const F = [[-1.9, 0.1, 8.6, 1], [1.7, 0.4, 7.4, 1], [-2.6, 1.6, 5.2, 0.96], [2.5, -0.5, 4.1, 1.02], [-1.5, -1.5, 2.6, 0.72], [1.2, -1.9, 1.7, 0.58]];
    for (const [x, z, y, s] of F) Kelp.dead(c, x, R * 0.3 + z, y, { yaw: PI + x * -0.12, s });
    // and the place kept
    c.place('kel_sling', 2.9, R * 0.3 - 2.3, { yaw: PI - 0.4 });
    c.place('kel_stump', -2.4, R * 0.3 - 3.7, { s: 0.7, yaw: 1 });
    c.sign('kelp.sleepers', 2.4, R * 0.3 - 3.1, PI - 0.4);
    Kelp.tuft(c, 0.3, R * 0.3 - 2.4, 6, 1.4);
    Kelp.tuft(c, -3.6, R * 0.42, 4, 1);
    if (c.rest) c.beacon(-R * 0.42, -R * 0.12, 0.6);
  },
});

// ── a camp. The washing is on a line that comes from nowhere and is tied to nothing
Rooms.add('kelp.washing', {
  region: 'kelp',
  kind: 'quiet',
  name: 'Washing Day',
  r: [10.5, 12.5],
  exits: [1, 2],
  once: true,
  weight: 1.6,
  build(c) {
    const R = c.r,
      q = c.chance(0.5) ? 1 : -1;
    c.landmark('kel_washing', q * 0.8, R * 0.2, { yaw: q > 0 ? 0.32 : PI - 0.32 });
    c.sign('kelp.washing', q * 1.4, R * 0.2 - 0.9, PI);
    // where they slept: a boat turned over, a fire not long out
    c.place('kel_coracle', -q * 4.6, R * 0.34, { yaw: 0.5, roll: PI - 0.3, y: 0.62, s: 1.15 });
    c.place('kel_things', -q * 3.4, R * 0.02, { yaw: q > 0 ? 0.6 : 2.4 });
    c.place('kel_creel', -q * 6, R * 0.12, { yaw: 1 });
    c.place('kel_rack', q * R * 0.6, -R * 0.24, { yaw: q * 1.2 });
    Kelp.lamp(c, -q * 3.8, R * 0.2, 2.4);
    c.cluster(q * R * 0.62, R * 0.4, { big: 'kel_boulder', small: 'kel_fern' });
    if (c.rest) c.beacon(-q * R * 0.4, -R * 0.3, 0.6);
  },
});

// ── the glass kiln, cold
Rooms.add('kelp.kiln', {
  region: 'kelp',
  kind: 'quiet',
  name: 'Ash to Glass',
  r: [9.5, 11.5],
  exits: [1, 2],
  build(c) {
    const R = c.r,
      q = c.chance(0.5) ? 1 : -1;
    c.floor(-0.22, 4.2, 1.8, q, R * 0.16);
    c.landmark('kel_kiln', q, R * 0.2, { yaw: PI + q * 0.5, s: 1.12 });
    c.rows('kel_rack', -q * R * 0.62, -R * 0.1, -q * R * 0.5, R * 0.46, 2, { yaw: q * 1.35 });
    for (let i = 0; i < 4; i++) c.place('kel_stump', q * (R * 0.42 + (i & 1) * 1.7), -R * 0.32 + i * 1.5, { s: c.rnd(0.6, 1.1), yaw: c.rnd(TAU) });
    c.place('kel_creel', -q * 1.9, R * 0.02, { yaw: 1.2 });
    c.sign('kelp.kiln', q * 0.2, R * 0.2 - 2.6, PI);
    if (c.chance(0.6)) c.nacre(c.int(20, 45), q * 1.1, R * 0.2 - 2.3);
    if (c.rest) c.beacon(-q * R * 0.34, -R * 0.36, 0.6);
  },
});

// ── a gap in the forest: black water, the hung fleet, and the two towers with one light between them
Rooms.add('kelp.window', {
  region: 'kelp',
  kind: 'vista',
  name: 'Gap in the Weed',
  r: [10, 12],
  exits: [1, 2],
  level: [1.4, 3.3],
  dress: { hang: 0, wall: 0.8 },
  build(c) {
    const R = c.r,
      a = Kelp.aside(c, c.out ? -0.75 : 0, 0.8),
      U = (d, s) => [sin(a) * d + cos(a) * s, cos(a) * d - sin(a) * s];
    c.open(a, 2);
    c.place('kel_trunk', ...U(R * 0.86, -4.4), { yaw: 2, s: 1.15 });
    c.place('kel_trunkb', ...U(R * 0.98, 4.6), { yaw: 1, s: 1.1 });
    Kelp.drape(c, ...U(R * 1.02, 2.2), a + 0.2, 1, { s: 0.9, y: 2.2 });
    c.place('kel_log', ...U(R * 0.48, 0), { yaw: a, s: 0.62 });
    c.place('kel_things', ...U(R * 0.5, -3.2), { yaw: a + 2 });
    c.focus(...U(R * 0.9, 0));
    for (let i = 0; i < 5; i++) c.place('kel_coracles', ...U(R + 7 + i * 6.5, c.rnd(-0.5, 0.5) * (12 + i * 7)), { y: c.rnd(4, 13), air: true, yaw: c.rnd(TAU), s: c.rnd(1, 1.4) });
    for (let i = 0; i < 4; i++) c.place('kel_fist', ...U(R + 10 + i * 8, (i & 1 ? 1 : -1) * c.rnd(5, 15)), { y: c.rnd(0.5, 7), air: true, solid: false, yaw: c.rnd(TAU), s: c.rnd(1.1, 1.9) });
    if (c.rest) c.beacon(...U(-R * 0.2, 4), a);
  },
});

// ── a stone held over a hole, and something in the hole. The root is tired
Rooms.add('kelp.heldstone', {
  level: [0.05, 0.36],
  region: 'kelp',
  kind: 'treasure',
  name: 'Held',
  r: [8.5, 10],
  exits: [0, 1],
  foes: [0, 0],
  dress: { hang: 0, lamp: false },
  build(c) {
    const R = c.r,
      z = R * 0.12;
    c.flood(0.35, 1.5, 2.2, 0, z);
    c.place('kel_fist', 0, z, { y: 2.6, s: 1.3, yaw: c.rnd(TAU), solid: false, air: true, live: 'stone' });
    c.focus(0, z);
    c.item('*', 0, z);
    c.trigger(0, z, 1.5, 'creak');
    c.ring('kel_boulder', 7, R * 0.62, { s: 0.75, jitter: 0.3, face: 'any' });
    for (let i = 0; i < 5; i++) Kelp.tuft(c, sin(i * 1.26) * 3.4, z + cos(i * 1.26) * 3.4, 3, 0.8);
    c.place('kel_rounds', c.in.x * 0.55, c.in.z * 0.55, { yaw: 1, solid: false });
  },
});

// ── boats that never went back. Somebody has been living under one
Rooms.add('kelp.boats', {
  region: 'kelp',
  kind: 'treasure',
  name: 'Under the Third One',
  r: [8.5, 10.5],
  exits: [0, 1],
  foes: [0, 2],
  build(c) {
    const R = c.r;
    const spots = [[-3.4, 1.4], [-0.6, 3.1], [2.6, 2.2], [3.9, -0.8], [-4.2, -1.6]];
    const mine = 2;
    spots.forEach(([x, z], i) => {
      if (c.inWay(x, z, 0.3)) return;
      c.place('kel_coracle', x, z, { yaw: c.rnd(TAU), roll: PI + c.rnd(-0.16, 0.16) + (i === mine ? 0.42 : 0), y: i === mine ? 0.8 : 0.56, s: c.rnd(1.05, 1.25) });
    });
    c.focus(2.6, 2.2);
    c.item('*', 2.3, 1.4);
    c.flame(2.5, 0.3, 2.1, 0.07);
    c.light([2.4, 0.5, 1.8], [1.5, 0.9, 0.3], 4);
    c.place('kel_things', 0.6, 0.2, { yaw: 2.6 });
    c.place('kel_coracles', -R * 0.4, R * 0.7, { y: 6, air: true });
    c.sign('kelp.boats', 2, 1, 2.6);
    c.foes(0, 0, R * 0.5);
  },
});

// ── a dead end worth finding: a place kept for somebody who did not come
Rooms.add('kelp.kept', {
  region: 'kelp',
  kind: 'end',
  name: 'Kept',
  r: [5.5, 6.5],
  exits: [0, 0],
  wayLen: [5, 10],
  dress: { lamp: false },
  build(c) {
    c.landmark('kel_sling', 0, c.r * 0.35, {});
    c.place('kel_stump', -1.7, c.r * 0.35 - 1.5, { s: 0.62 });
    Kelp.lamp(c, 0.9, c.r * 0.4, 2.7);
    Kelp.tuft(c, 0.2, c.r * 0.35 - 0.9, 4, 0.8);
    Kelp.drape(c, 0, c.r * 0.9, 0, 1);
    c.sign('kelp.kept', 0.4, c.r * 0.35 - 0.9, PI);
  },
});

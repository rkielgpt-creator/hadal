// ───────────────────────── the Foundry: what its rooms share, and its four fixed places ─────────────────────────
// Nothing here stands idle for want of hands. It was all put down a moment ago, by someone who meant to come back.
const Vents = {
  COAL: [2.6, 0.95, 0.24],
  // a channel of running metal from one place to another. Its pieces are three metres long and meet end to end
  runnel(c, x1, z1, x2, z2) {
    const L = hypot(x2 - x1, z2 - z1), n = max(1, Math.round(L / 3)), yaw = atan2(x2 - x1, z2 - z1), s = L / (n * 3);
    for (let i = 0; i < n; i++) {
      const t = (i + 0.5) / n;
      c.place('ven_runnel', lerp(x1, x2, t), lerp(z1, z2, t), { yaw, s, y: 0.02 });
    }
    c.light([(x1 + x2) / 2, 0.7, (z1 + z2) / 2], [1.9, 0.62, 0.14], 5.5);
    c.sound('ventsPour', (x1 + x2) / 2, 0.3, (z1 + z2) / 2);
  },
  // bells hung on nothing you can see the top of
  hang(c, x, z, y, s = 1, m = 'ven_bell') {
    return c.place(m, x, z, { y, s, yaw: c.rnd(TAU), air: true, solid: false });
  },
  // where somebody works: an anvil, a brazier, whatever they were in the middle of
  bench(c, x, z, yaw) {
    c.place('ven_anvil', x, z, { yaw });
    c.place('ven_lamp', x + sin(yaw + 1.9) * 1.5, z + cos(yaw + 1.9) * 1.5, { yaw });
    c.place('ven_clinker', x + sin(yaw) * 1.1, z + cos(yaw) * 1.1, { yaw: yaw + 1, solid: false });
  },
  // tube worms, as thick as they grow where the rock is warm
  worms(c, x, z, n = 5, r = 1.2) {
    for (let i = 0; i < n; i++) {
      const a = c.rnd(TAU), d = r * sqrt(c.rnd());
      c.place('ven_worms', x + sin(a) * d, z + cos(a) * d, { yaw: c.rnd(TAU), s: c.rnd(0.6, 1.3) });
    }
  },
  // the heading nearest to the one wanted that keeps clear of every way in and out
  aside(c, want, gap = 0.55) {
    for (let i = 0; i < 24; i++) {
      const a = want + (i & 1 ? 1 : -1) * Math.ceil(i / 2) * 0.16;
      if (c.clearOf(a, gap)) return a;
    }
    return want;
  },
};

// ── the way in: through the yard gate, with the whole works lit up in one line behind it
Rooms.add('vents.gate', {
  region: 'vents',
  kind: 'gate',
  name: 'The Works Gate',
  anchor: true,
  r: 19,
  ways: [180, 0],
  outline: 'long',
  level: [0.3, 0.5],
  dress: { hang: 0, wall: 0.9, lamp: false, bank: 0.7 },
  build(c) {
    c.place('ven_gate', 0, -11.4, { s: 1.12 });
    c.place('ven_slagwall', -6.4, -11.6, { yaw: 0.1, s: 1.2 });
    c.place('ven_slagwall', 6.5, -11.2, { yaw: -0.15, s: 1.15 });
    // stacks in pairs down the yard, taller towards the far end
    for (let i = 0; i < 4; i++)
      for (const q of [-1, 1]) {
        if (i === 1 && q < 0) continue;
        c.place(i & 1 ? 'ven_stack' : 'ven_smoker', q * (7.4 + i * 0.3), -5 + i * 6.6 + q * 1.2, { yaw: c.rnd(TAU), s: 0.88 + i * 0.1 });
      }
    c.landmark('ven_furnace', -5.2, 1.6, { yaw: 1.9 });
    Vents.runnel(c, -3.6, 3.4, -3.2, 12.4);
    c.place('ven_tub', 4.4, -2.4, { yaw: 0.25 });
    c.place('ven_tub', 4.9, 1.1, { yaw: 0.16 });
    c.place('ven_crucibles', 5.4, 4.6, { yaw: 1.2, s: 1.1 });
    c.place('ven_lamp', 2.9, -10.2, { yaw: 1 });
    c.place('ven_lamp', -2.9, -10.2, { yaw: 2 });
    for (const [x, z, y, s] of [[-3.4, 6.5, 8.2, 1.2], [4.3, 9.6, 10.4, 1.7], [-1.2, 15.5, 13.6, 2.3], [6.6, 16, 7.6, 1]]) Vents.hang(c, x, z, y, s);
    c.sound('ventsBellows', -5.2, 1, 1.6);
    c.sound('ventsChimney', 8, 7, 8);
    c.sign('vents.noise', 2.4, -8.4, -1.3);
    c.sign('vents.days', 3.4, 8.6, -1.6);
    c.pave(0, -c.r, 0, c.r, 1.5);
    c.beacon(-2.7, -14.6, 0.4);
    c.open(0, 1.1);
    c.focus(0, 12);
    Vents.worms(c, 5.6, -6.4, 4);
  },
});

// ── the canteen. Tea at half past
Rooms.add('vents.canteen', {
  region: 'vents',
  kind: 'refuge',
  name: 'Half Past',
  anchor: true,
  r: 12.5,
  ways: [180, 0],
  outline: 'round',
  level: [0.8, 1.2],
  dress: { hang: 0, lamp: true, wall: 0.9, bank: 0.5 },
  build(c) {
    c.floor(0.22, 6, 2);
    c.landmark('ven_furnace', -5.4, 3.4, { yaw: 1.95, s: 0.86 });
    for (const [x, z, a] of [[4.2, -2.9, 0.12], [4.5, 1, -0.08], [4.1, 4.7, 0.15]]) c.place('ven_table', x, z, { yaw: a });
    c.sound('ventsBellows', -5.4, 1, 3.4);
    c.beacon(-0.4, 0.6, 0);
    c.npc('wick', -2.5, 3.6, 2.4);
    c.place('ven_crucibles', -5.8, -0.4, { yaw: 2.2 });
    c.place('ven_bells', 3.8, 1.2, { y: 3.3, yaw: 1.6, air: true, solid: false });
    c.place('ven_hook', -3.6, -3.4, { y: 2.6, s: 1.1, air: true, solid: false });
    c.sign('vents.tea', 2.6, 3, -1.5);
    c.sign('vents.mam', 2.7, -2.8, -1.6);
    c.sign('vents.resign', -4.3, -2.4, 1.4);
    c.pave(0, -c.r, 0, c.r, 1.6);
    c.light([-3.4, 1.7, 2.2], Vents.COAL, 8);
    c.light([4, 2.6, 1], [1.9, 0.95, 0.35], 7);
    Vents.worms(c, 6.8, -6.2, 6, 1.6);
    Vents.worms(c, -7, -5.4, 5, 1.4);
  },
});

// ── the great view: the bells that hold up the sea, rank on rank, and the furnace that made them
Rooms.add('vents.northface', {
  region: 'vents',
  kind: 'vista',
  name: 'The North Face',
  anchor: true,
  r: 13,
  ways: [180, 72],
  outline: 'none',
  level: [2.8, 3.3],
  dress: { hang: 0, wall: 0.7, grow: 0.5, lamp: true },
  build(c) {
    const a = -0.34, U = (d, s) => [sin(a) * d + cos(a) * s, cos(a) * d - sin(a) * s];
    c.disc(0, -1.2, 9.6);
    c.disc(2.4, 3.4, 5.2);
    c.open(a, 2.5);
    c.shut(2.4, 0.8);
    c.place('ven_crane', ...U(6.2, -5.4), { yaw: a + 0.5, s: 1.15 });
    c.place('ven_tub', ...U(4.4, 4.7), { yaw: a + 0.9 });
    for (let i = -2; i <= 2; i++) c.place('ven_plate', ...U(7.1 - 0.25 * i * i, i * 1.55), { yaw: a, y: 0.02, solid: false });
    c.sign('vents.salvage', ...U(5.7, 1.4), a);
    c.sign('vents.sea', ...U(3.2, -5.6), a - 1);
    c.place('ven_smoker', ...U(7.4, -9.6), { yaw: 1, s: 1.2 });
    const mouth = U(7.4, -9.6);
    c.sound('ventsChimney', mouth[0], 9, mouth[1]);
    c.focus(...U(9, 0));
    // They hang in rows, as they were ordered. Every one carries its own patch, so the rows sag where one has gone
    for (let r = 0; r < 6; r++)
      for (let i = -3 - (r >> 1); i <= 3 + (r >> 1); i++) {
        if (c.chance(0.12)) continue;
        const d = 15 + r * 7.2, w = i * (4.6 + r * 0.7) + c.rnd(-0.5, 0.5), y = 7.5 + r * 2.7 + 1.6 * sin(i * 0.8 + r) + c.rnd(-0.6, 0.6);
        c.place('ven_bell', ...U(d, w), { y, s: c.rnd(1.15, 1.6) + r * 0.17, yaw: c.rnd(TAU), air: true, solid: false });
      }
    for (let i = 0; i < 6; i++) c.place(i & 1 ? 'ven_smoker' : 'ven_smokerb', ...U(19 + i * 6, (i & 1 ? 1 : -1) * (8 + i * 3.4)), { yaw: i * 1.3, y: -2.2, s: 1.25, solid: false, air: true });
  },
});

// ── the lair of Mother Tamsin: a floor swept for the pour, and the nineteen-year weight over it
Rooms.add('vents.lair', {
  region: 'vents',
  kind: 'lair',
  name: 'The Pouring Floor',
  anchor: true,
  r: 17,
  ways: [180, 0],
  outline: 'round',
  level: [0.3, 0.34],
  dress: { hang: 0, wall: 0.85, bank: 0.35, floor: 0, edge: 0.4, lamp: false, path: false, grow: 0.5, gate: false },
  build(c) {
    const R = c.r;
    c.clear(0, 0, 13.2);
    c.paveRing(0, 0, 0, 5.2);
    c.pave(0, -R, 0, -6, 1.5);
    c.pave(0, 6, 0, R, 1.5);
    // four furnaces at the corners, each with its mouth to the middle
    for (const a of [PI / 4, -PI / 4, (3 * PI) / 4, (-3 * PI) / 4]) {
      c.place('ven_furnace', sin(a) * (R + 0.6), cos(a) * (R + 0.6), { yaw: a + PI, s: 1.25 });
      c.light([sin(a) * (R - 3), 1.8, cos(a) * (R - 3)], [2.7, 0.92, 0.2], 11);
    }
    // the runners come in to the edge of the floor and stop
    for (const a of [PI / 2, -PI / 2]) Vents.runnel(c, sin(a) * (R + 1.5), cos(a) * (R + 1.5), sin(a) * 13.4, cos(a) * 13.4);
    for (const a of [PI / 4, (-3 * PI) / 4]) c.sound('ventsBellows', sin(a) * R, 1, cos(a) * R);
    c.place('ven_ladle', 14.6, 5, { yaw: -1.3 });
    c.place('ven_ladle', -14.6, -4.8, { yaw: 1.4 });
    c.place('ven_crane', -13.4, 6.8, { yaw: 1.9, s: 1.3 });
    c.gate(c.in, 'ven_gate', { at: 1 });
    if (c.out) c.gate(c.out, 'ven_gate', { at: 1 });
    // bells all round above, and the great one in the middle of them, higher than she can reach
    c.ring('ven_bell', 12, R + 1.4, { y: 7.4, s: 1.5, gap: 0, air: true, solid: false });
    c.place('ven_bell', 0, 0, { y: 10.5, s: 3.4, air: true, solid: false });
    c.focus(0, 3);
    c.foe('tamsin', 0, 3, { keeper: true, stand: 'hollow' });
    c.curtain(c.in);
    c.trigger(0, 11, 3, 'to_stair');
  },
});

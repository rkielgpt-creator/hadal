// ───────────────────────── the Long Kelp: what its rooms share, and its four fixed places ─────────────────────────
// Everybody here is bound to a stalk of their own. The longer ago, the higher.
const Kelp = {
  // one of the dead, y metres up. They face what they are given, else the middle
  dead(c, x, z, y = 0, o = {}) {
    return c.place('kel_shroud', x, z, { y, yaw: o.yaw === undefined ? atan2(-x, -z) : o.yaw, s: o.s || 1, solid: y > 0.5 ? false : undefined, air: y > 2 });
  },
  // hang a lamp from whatever is above: y is where the cage's ring sits
  lamp(c, x, z, y = 3, o = {}) {
    return c.place('kel_lamp', x, z, { y, yaw: c.rnd(TAU), air: true, solid: false, ...o });
  },
  // leaves let down across a line: n curtains side by side, facing yaw
  drape(c, x, z, yaw, n = 1, o = {}) {
    for (let i = 0; i < n; i++) {
      const k = (i - (n - 1) / 2) * 3.9;
      c.place('kel_curtain', x + cos(yaw) * k, z - sin(yaw) * k, { yaw: yaw + c.rnd(-0.12, 0.12), s: c.rnd(0.95, 1.08), ...o });
    }
  },
  // a patch of low growth, violet to one side
  tuft(c, x, z, n = 5, r = 1.3) {
    for (let i = 0; i < n; i++) {
      const a = c.rnd(TAU),
        d = r * sqrt(c.rnd());
      c.place(i % 3 ? 'kel_fern' : 'kel_palm', x + sin(a) * d, z + cos(a) * d, { yaw: c.rnd(TAU), s: c.rnd(0.6, 1.2) });
    }
  },
  // a heading that keeps clear of every way in and out, nearest to the one wanted
  aside(c, want, gap = 0.55) {
    for (let i = 0; i < 24; i++) {
      const a = want + (i & 1 ? 1 : -1) * Math.ceil(i / 2) * 0.16;
      if (c.clearOf(a, gap)) return a;
    }
    return want;
  },
};

// ── the way in. Out from under a root, and then the whole forest in one line
Rooms.add('kelp.lead', {
  region: 'kelp',
  kind: 'gate',
  name: 'The Lead',
  anchor: true,
  r: 21,
  ways: [180, 0],
  outline: 'long',
  level: [0.3, 0.42],
  dress: { hang: 0, wall: 0.9, lamp: false, bank: 0.8 },
  build(c) {
    // roots close overhead at your back
    c.place('kel_gate', 0, -17.6, { s: 0.94, yaw: 0, flames: false });
    c.place('kel_rootwall', -5.4, -17, { yaw: 1.15, s: 1.3 });
    c.place('kel_rootwall', 5.5, -17.4, { yaw: -1.05, s: 1.25 });
    Kelp.drape(c, -4.6, -13.4, 0.5, 1);
    // the nave: trunks in pairs, a little wider each time, one missing
    for (let i = 0; i < 5; i++) {
      const z = -11 + i * 6.9;
      for (const q of [-1, 1]) {
        if (i === 2 && q > 0) continue;
        c.place(i === 1 || i === 4 ? 'kel_trunkb' : 'kel_trunk', q * (7.3 + i * 0.35 + c.rnd(-0.3, 0.3)), z + q * 1.3, { yaw: c.rnd(TAU), s: c.rnd(0.95, 1.12) + (i === 3 ? 0.12 : 0) });
      }
    }
    // the last of the parish: the first at your elbow, the next higher, and so on up
    Kelp.dead(c, 3.3, -8.6, 0, { yaw: -1.75 });
    Kelp.dead(c, 4.3, -3.2, 1.7, { yaw: -2.1 });
    Kelp.dead(c, -4.6, 3.6, 3.6, { yaw: 2.2, s: 0.66 });
    Kelp.dead(c, 5.2, 8.6, 6.4, { yaw: -2.5 });
    Kelp.dead(c, -5.6, 13.2, 10, { yaw: 2.7 });
    Kelp.dead(c, 4.2, 16.5, 15, { yaw: -2.9 });
    // the register, and what the last people through here put down
    c.place('kel_tally', -3.5, -9.6, { yaw: 1.2 });
    c.sign('kelp.tally', -3, -9.4, 1.2);
    c.place('kel_creel', -4.6, -8, { yaw: 0.7 });
    c.place('kel_coracle', 5.4, 0.6, { yaw: 0.8, roll: 1.05, y: 0.35, s: 1.05 });
    c.place('kel_coracles', -7.8, 6, { y: 8.5, air: true, yaw: 1 });
    c.place('kel_coracles', 8.6, 15, { y: 12.5, air: true, yaw: 3, s: 0.95 });
    Kelp.tuft(c, 4.7, -6.4, 5);
    Kelp.tuft(c, -4.9, 0.8, 4);
    c.place('kel_bull', -5.4, -5.2, { yaw: 2 });
    c.place('kel_bull', 5.9, 11.8, { yaw: 4, s: 1.1 });
    c.pave(0, -c.r, 0, c.r, 1.25);
    c.beacon(-3.2, -13, 0.4);
    c.open(0, 1.1);
    c.focus(0, 13);
    c.sound('kelpCreak', -7, 5, -4);
  },
});

// ── the refuge: a root-fist as large as a chapel, and Wick inside it
Rooms.add('kelp.hand', {
  region: 'kelp',
  kind: 'refuge',
  name: 'The Hand',
  anchor: true,
  r: 13.5,
  ways: [180, 0],
  outline: 'round',
  level: [1.1, 1.5],
  dress: { hang: 0, lamp: true, wall: 0.8, bank: 0.7 },
  build(c) {
    c.floor(0.35, 6.4, 2);
    c.landmark('kel_hollow', 0, 0, { yaw: 0 });
    c.pave(0, -c.r, 0, -1.8, 1.15);
    c.pave(0, 1.8, 0, c.r, 1.15);
    c.beacon(0, 0, 0);
    // the parish's lamps, hung between the fingers at the height of a hand
    for (const [x, z, y] of [[-1.9, -1.5, 3.3], [2.2, -1.9, 3.9], [-2.7, 1.3, 2.7], [1.5, 2.3, 3.1], [3.1, 0.2, 2.5], [-0.8, 2.9, 4.1], [0.7, -3.1, 4.4]]) Kelp.lamp(c, x, z, y);
    // his corner: a cut stalk for a table, mats, a boat to sleep in
    c.place('kel_stump', 2.7, 1.2, { yaw: 0.6, s: 0.92 });
    c.npc('wick', 1.75, 2.15, 3.6);
    c.place('kel_coracle', 3.2, 2.9, { yaw: 1.1, roll: 0.05 });
    for (const [x, z, a] of [[-2.6, -0.5, 1.4], [-2.4, 0.8, 1.7], [1.9, 0.1, 0.1], [2, 1.6, 0.2], [-0.9, 3.1, 0.1]]) c.place('kel_mat', x, z, { yaw: a, s: 1.12, solid: false });
    c.place('kel_things', -3.1, 1.9, { yaw: 1.9 });
    c.place('kel_creel', -3.4, -0.6, { yaw: 2.4 });
    // outside, someone small keeps watch
    Kelp.dead(c, 5.6, -7.2, 0.9, { yaw: -2.4, s: 0.62 });
    c.place('kel_trunkb', -8.6, -5.4, { yaw: 1 });
    c.place('kel_boulder', 7.4, 5.4, { yaw: 2, s: 1.4 });
    Kelp.tuft(c, -7, 4.6, 6, 1.7);
    Kelp.drape(c, 8.6, 2.2, -1.4, 2);
    c.sign('*', -4.6, 4.4, 2);
    c.light([0, 3, 0], [1.6, 1.25, 0.4], 9);
  },
});

// ── the great view: the parish on its way up
Rooms.add('kelp.wayup', {
  region: 'kelp',
  kind: 'vista',
  name: 'The Long Way Up',
  anchor: true,
  r: 13,
  ways: [180, 72],
  outline: 'none',
  level: [2.9, 3.4],
  dress: { hang: 0, wall: 0.7, grow: 0.5, lamp: true },
  build(c) {
    const R = c.r,
      a = -0.34; // the view lies ahead and to the left; the way on goes off to the right
    c.disc(0, -1.2, 9.6);
    c.disc(2.4, 3.4, 5.2);
    c.open(a, 2.5);
    c.shut(2.4, 0.8);
    // the shelf ends at a lip of pale stone where people came to look
    const U = (d, s) => [sin(a) * d + cos(a) * s, cos(a) * d - sin(a) * s];
    for (let i = -2; i <= 2; i++) c.place('kel_rounds', ...U(7.2 - 0.25 * i * i, i * 1.45), { yaw: a + c.rnd(-0.2, 0.2), s: 1.15, solid: false });
    c.place('kel_log', ...U(4.6, -3.3), { yaw: a + 0.1, s: 0.72 });
    c.place('kel_things', ...U(5.6, -5), { yaw: a + 1 });
    c.sign('kelp.wayup', ...U(5.8, 1.2), a);
    // framing: one great trunk close on the left, leaves let down at the right
    c.place('kel_trunk', ...U(6.4, -9.2), { yaw: 1, s: 1.3 });
    Kelp.drape(c, ...U(8.6, 7.4), a + 0.4, 1, { s: 1.15 });
    c.place('kel_bull', ...U(7.4, -6.4), { yaw: 2.2 });
    c.focus(...U(9, 0));
    // and then the dead, thin on the ground, thick towards the light. Families keep together
    let n = 0;
    for (let i = 0; i < 60 && n < 86; i++) {
      const d = 13 + 40 * Math.pow(c.rnd(), 0.8),
        s = c.rnd(-0.62, 0.62) * (d + 8),
        y = -3 + 34 * Math.pow(c.rnd(), 0.72) * smooth(8, 34, d) + 2 * c.rnd(),
        k = c.pick([1, 1, 1, 2, 2, 3]);
      for (let j = 0; j < k; j++, n++) {
        const q = U(d + c.rnd(-1.1, 1.1), s + j * 1.25);
        Kelp.dead(c, q[0], q[1], y + j * c.rnd(-1.6, 1.8) + 0.001, { yaw: atan2(-q[0], -q[1]) + c.rnd(-0.5, 0.5), s: j === 2 ? 0.6 : c.rnd(0.92, 1.06) }).air = true;
      }
    }
    for (let i = 0; i < 7; i++) c.place(i & 1 ? 'kel_trunk' : 'kel_trunkb', ...U(18 + i * 6, (i & 1 ? 1 : -1) * (9 + i * 3.1)), { yaw: i, y: -2.4, s: 1.15, solid: false, air: true });
  },
});

// ── the lair of Vael and Vesper: two towers, one lamp, still water
Rooms.add('kelp.twolight', {
  region: 'kelp',
  kind: 'lair',
  name: 'Twolight',
  anchor: true,
  r: 17,
  ways: [180, 0],
  outline: 'round',
  level: [0.32, 0.36],
  dress: { hang: 0, wall: 0.8, bank: 0.5, floor: 0, edge: 0.6, lamp: false, path: false, grow: 0.7 },
  build(c) {
    const R = c.r;
    // a mirror two fingers deep, with pale stepping rounds to it and a rim to stand on
    c.flood(0.05, 12.6, 2.4);
    c.pave(0, -R, 0, -11.6, 1.2);
    c.pave(0, 11.6, 0, R, 1.2);
    // the towers stand in the ring itself, right and left as you come in
    c.place('kel_tower', -15.4, 1.5, { yaw: PI / 2 });
    c.place('kel_tower', 15.4, 0.4, { yaw: -PI / 2, y: -1.1 });
    c.place('kel_ropewalk', 0, 1, { y: 0, solid: false });
    // the parish has come to watch. Nobody stands in front of a way
    for (let i = 0; i < 34; i++) {
      const a = (i / 34) * TAU + c.rnd(-0.05, 0.05),
        row = i % 3,
        d = R + 1.1 + row * 1.7 + c.rnd(-0.3, 0.3);
      if (!c.clearOf(a, 0.3) || abs(abs(a - PI) - PI / 2) < 0.24) continue;
      Kelp.dead(c, sin(a) * d, cos(a) * d, row * c.rnd(1.3, 2.4) + c.rnd(0, 0.4), { s: c.chance(0.2) ? 0.64 : 1 });
    }
    for (const a of [0.62, 2.5, 3.75, 5.6]) c.place('kel_trunk', sin(a) * (R + 4.4), cos(a) * (R + 4.4), { yaw: a, s: 1.15 });
    c.focus(0, 4);
    c.foe('sisters', -4, 3, { keeper: true, part: 'treble' });
    c.foe('sisters', 4, 3, { keeper: true, part: 'bass' });
    c.curtain(c.in);
    c.trigger(0, 11, 3, 'to_stair');
  },
});

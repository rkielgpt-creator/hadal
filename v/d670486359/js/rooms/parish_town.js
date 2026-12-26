// ───────────────────────── the Drowned Parish: the town that decides itself ─────────────────────────
// Each of these is one thing that happened, or one habit people had. Nobody says it; it is in where the things are.

// The yard where the last boat was being built. Nobody has drowned from her, so nobody can live in her
Rooms.add('parish.keelyard', {
  region: 'parish',
  kind: 'fight',
  name: 'The Keel Yard',
  r: [12.5, 14.5],
  weight: 1,
  outline: 'oval',
  foes: [3, 5],
  build(c) {
    const s = c.pick([-1, 1]);
    c.floor(0.35, 6.4, 1.4, -s * 1.2, 1.6);
    // her bones, set up on the blocks, with a lamp inside as if work stopped for the night
    c.landmark('par_ribs', -s * 1.2, 1.8, { yaw: 0.35 * s, s: 2.05, sink: 0.12 });
    c.place('par_candles', -s * 1.4, 0.2, { yaw: 1.1, s: 1.3 });
    c.light([-s * 1.2, 1.5, 1.4], PAR.WARM, 8);
    // timber stacked down the heavy side, and the shed where the shipwright slept
    PAR.house(c, 'par_ogives', -s * (c.r + 1.6), -2.4, 0, 0, { s: 1.12 });
    c.rows('par_kerb', -s * 7.2, -5, -s * 8.4, 3.6, 4, { s: 1.25, yaw: c.rnd(0.2, 0.5) });
    c.cluster(s * 6.4, -3.6, { big: 'par_cask', mid: 'par_creels', small: 'par_litter', r: 1.7 });
    c.place('par_oar', s * 5.2, 5.4, { lean: 0.12 });
    c.place('par_oar', s * 5.8, 5.9, { lean: -0.2, yaw: 1 });
    c.place('par_lamp', s * 4.6, 1.4, { yaw: s > 0 ? PI : 0 });
    c.sign('*', -s * 6.6, -1.2, s * 1.4);
    c.foes(s * 1.5, 1, 7.5);
  },
});

// The square: the parish bells hang on a mast. They ring for a house that has gone up, not for a man
Rooms.add('parish.square', {
  region: 'parish',
  kind: 'fight',
  name: 'Bell Mast Square',
  r: [14, 16],
  weight: 1.1,
  outline: 'court',
  foes: [4, 6],
  dress: { wall: 1.15 },
  build(c) {
    const s = c.pick([-1, 1]);
    // a stone stage with the mast on it, two ways up
    c.terrace(0.95, s * 1.4, 2.2, 4.4, 3.8, 0.12 * s, 0.7);
    c.ramp(-s * 5.4, 1, 0, -s * 2.4, 1.6, 0.95, 1.7);
    c.ramp(s * 1.2, -5.2, 0, s * 1.4, -1.8, 0.95, 2);
    c.landmark('par_belfry', s * 1.6, 2.8, { yaw: c.rnd(TAU), s: 1.12 });
    c.place('par_lamp', -s * 2.5, -1.2, { yaw: s > 0 ? 0.2 : PI - 0.2 });
    c.place('par_candles', s * 3.9, 0.4, { yaw: 0.6 });
    c.place('par_candles', s * 0.2, 4.9, { yaw: 2.1 });
    // the great houses look at it
    PAR.house(c, 'par_stern', -s * (c.r + 2.2), 4.5, s * 1.5, 2, { s: 1.05 });
    PAR.house(c, 'par_bow', s * (c.r + 3.2), -4.5, 0, -1, { s: 1.02 });
    c.cluster(-s * 8, -5.2, { big: 'par_creels', mid: 'par_cask', small: 'par_litter', r: 1.6 });
    c.place('par_tether', s * 8.6, 7.6);
    c.light([-s * 9, 3.4, 4], [2.4, 1.2, 0.4], 11);
    c.sound('parishBell', s * 1.6, 5, 2.8);
    c.foes(0, 0.5, 9);
  },
});

// Nets hung to dry in rows, one behind another. One of them is not a net
Rooms.add('parish.nets', {
  region: 'parish',
  kind: 'fight',
  name: 'The Drying Ground',
  r: [12, 14.5],
  weight: 1,
  outline: 'blob',
  foes: [3, 5],
  dress: { hang: 0.5, bank: 0.7 },
  build(c) {
    const t = c.rnd(-0.35, 0.35),
      ux = cos(t),
      uz = -sin(t);
    // four lines of poles across the room, with a way through at a different place in each
    let gone = c.rnd() < 0.5 ? -1 : 1;
    for (let i = 0; i < 4; i++) {
      const z = -5.8 + i * 3.7,
        gap = gone * c.rnd(1.2, 3.4);
      gone = -gone;
      for (let k = -2; k <= 2; k++) {
        const u = k * 3.7 + gap,
          x = ux * u,
          zz = z + uz * u;
        if (abs(u - gap) < 1.5 || hypot(x, zz) > c.r - 2.1 || c.inWay(x, zz, 0.4)) continue;
        c.place('par_net', x, zz, { yaw: t + c.rnd(-0.08, 0.08), s: c.rnd(0.98, 1.1), role: 'mid', solid: [[-1.72, 0, 0.18], [1.72, 0, 0.18]] });
      }
    }
    c.focus(0, 1.5);
    c.place('par_lamp', 0.8, 1.4, { yaw: 1.2 });
    c.light([1.2, 1.8, 1.4], [2.2, 1.1, 0.36], 9);
    c.cluster(-c.r * 0.62, c.r * 0.4, { big: 'par_creels', mid: 'par_cask', small: 'par_litter', r: 1.4 });
    c.sign('parish.net', c.r * 0.5, -c.r * 0.42, -1);
    c.foe('chorister', c.rnd(-2, 2), 1.7, { sleep: true, trig: 8, part: 'bass' });
    c.foes(0, 3, 7);
  },
});

// The burying ground. There was nobody to bury, so they planted his oar. Then eleven were found on the flats
Rooms.add('parish.oars', {
  region: 'parish',
  kind: 'quiet',
  name: 'Here Is Not',
  r: [12, 14],
  weight: 1.2,
  outline: 'oval',
  foes: [0, 3],
  dress: { hang: 0.7, wall: 0.55, bank: 0.35, floor: 0.4, grow: 0.5 },
  build(c) {
    const s = c.pick([-1, 1]);
    c.floor(0.5, 5.2, 2.6, s * 4.4, 2.6);
    // the old graves in rows, every blade facing the same way. The Mourners have been here: some are only holes
    for (let i = 0; i < 6; i++)
      for (let k = 0; k < 5; k++) {
        const x = -s * (2.6 + i * 1.35) + c.rnd(-0.12, 0.12),
          z = -5.2 + k * 2.3 + (i & 1 ? 0.5 : 0) + c.rnd(-0.12, 0.12);
        if (hypot(x, z) > c.r - 1.6 || c.inWay(x, z, 0.35) || c.chance(0.22)) continue;
        c.place('par_oar', x, z, { yaw: s * 1.35 + c.rnd(-0.1, 0.1), lean: c.rnd(-0.1, 0.1), roll: c.rnd(-0.12, 0.12), s: c.rnd(0.86, 1.1) });
      }
    // eleven, apart from the rest: two rows of five with a small one in front, as you would sit in a boat
    const gx = s * 4.6,
      gz = 2.2;
    for (let k = 0; k < 5; k++) for (const q of [-1, 1]) c.place('par_oar', gx + q * 0.75, gz - 2.2 + k * 1.15, { yaw: 0, s: 0.98 });
    c.place('par_oar', gx, gz + 4.4, { yaw: 0, s: 0.72 });
    c.place('par_candles', gx, gz + 3.6, { yaw: PI / 2, s: 0.95 });
    c.focus(gx, gz + 1);
    c.light([gx, 1.2, gz + 3.4], [1.5, 0.74, 0.24], 6);
    c.sign('parish.ardle', -s * 3, -1.6, s * 1.4);
    c.sign('parish.tull', -s * 6.6, 1.4, s * 1.4);
    if (c.rest) c.beacon(-s * 0.8, 3.4, s * 0.8);
    c.foes(-s * 3, 3, 6);
  },
});

// Supper for the whole crew, laid and tied down. Nine places. One of them has been used
Rooms.add('parish.supper', {
  region: 'parish',
  kind: 'quiet',
  name: 'Supper',
  r: [8.5, 10],
  weight: 1,
  outline: 'round',
  foes: [0, 0],
  dress: { hang: 0.4, wall: 1.1, bank: 0.6 },
  build(c) {
    const s = c.pick([-1, 1]),
      z = c.out ? 1.2 : 2;
    c.floor(0.3, 5, 1.2, s * 0.8, z);
    c.landmark('par_table', s * 1.4, z, { yaw: s * 0.5, s: 1.08 });
    // the roof they sat under: one length of hull, open at both ends
    c.place('par_arch', s * 1.4 + sin(s * 0.5) * 3.4, z + cos(s * 0.5) * 3.4, { yaw: s * 0.5, s: 0.92, solid: [[-2.7, 0, 0.4], [2.7, 0, 0.4]], role: 'own' });
    c.place('par_arch', s * 1.4 - sin(s * 0.5) * 3.2, z - cos(s * 0.5) * 3.2, { yaw: s * 0.5, s: 0.92, flames: false, solid: [[-2.7, 0, 0.4], [2.7, 0, 0.4]], role: 'own' });
    PAR.votives(c, 5, s * 1.4, z, 1.6, 2, -1.2, 0.4);
    c.light([s * 1.4, 1.9, z], [2.6, 1.3, 0.42], 8.5);
    c.sign('parish.rota', s * 0.4, z - 1.4, 0);
    c.cluster(-s * 5, 2.6, { big: 'par_cask', mid: 'par_creels', small: 'par_litter', r: 1.2 });
    if (c.rest) c.beacon(-s * 3.2, -1.4, s * 0.7);
  },
});

// The quay end: moorings, and what is still on them. One house hangs low enough to reach, with a hook
Rooms.add('parish.loose', {
  region: 'parish',
  kind: 'vista',
  name: 'The Moorings',
  r: [13, 15],
  weight: 1,
  outline: 'blob',
  level: [0.6, 3],
  foes: [2, 4],
  dress: { hang: 0, wall: 0.45, bank: 0.5, grow: 0.4 },
  build(c) {
    const s = c.pick([-1, 1]),
      out = c.out ? c.out.yaw : 0;
    c.open(s * 1.3, 1.1);
    c.open(-s * 2.4, 0.4);
    c.floor(0.7, 4.8, 2.2, s * 3.6, 1.8);
    // the great stone in the middle of it, and the house on the end of its rope just over your head
    c.landmark('par_tether', s * 3.8, 2.2, { yaw: 0.4, s: 1.35 });
    c.place('par_aloft', s * 4.6, 3.4, { yaw: 0.6 * s, s: 1.4, y: 13.6, air: true, solid: false, role: 'hang' });
    // more of them, further out over the water, getting smaller
    for (let i = 0; i < 6; i++) {
      const a = s * (0.7 + i * 0.33) + c.rnd(-0.1, 0.1),
        d = c.r + 4 + i * 5.5;
      PAR.moored(c, sin(a) * d, cos(a) * d, 13 + i * 2.2 + c.rnd(-1.5, 1.5), { s: c.rnd(1, 1.35), drift: c.rnd(TAU) });
    }
    c.place('par_lamp', s * 0.9, 4.8, { yaw: -s });
    c.cluster(-s * 6, -2.4, { big: 'par_cask', mid: 'par_creels', small: 'par_litter', r: 1.4 });
    c.sign('parish.penny', s * 2.3, 0.7, s * 0.9);
    c.light([s * 4.4, 2.2, 2.6], [1.9, 0.95, 0.32], 9);
    c.foes(-s * 2, 1, 6.5);
    void out;
  },
});

// A long low ground where rope was walked. Three lines still stretched, waist high; you fight between them
Rooms.add('parish.ropewalk', {
  region: 'parish',
  kind: 'fight',
  name: 'The Ropewalk',
  r: [15, 17],
  weight: 0.9,
  outline: 'long',
  foes: [4, 5],
  dress: { hang: 0.4, over: 0 },
  build(c) {
    const s = c.pick([-1, 1]),
      L = c.r * 0.78;
    // the frames that held the line up, all the way down, lamps in every other one
    for (let i = 0; i < 5; i++) {
      const z = lerp(-L, L, i / 4);
      c.place('par_arch', s * 0.6, z, { yaw: 0, s: 1.04, flames: i % 2 ? false : undefined, role: 'own', solid: [[-2.95, 0, 0.5], [2.95, 0, 0.5]] });
      if (i % 2 === 0) c.light([s * 0.6, 4.3, z], [2.0, 1.0, 0.33], 8);
    }
    c.focus(s * 0.6, L * 0.5);
    // the winch at the end that never got its hundred fathom back
    c.cluster(-s * 4.6, L * 0.72, { big: 'par_cask', mid: 'par_cask', small: 'par_litter', r: 1.3 });
    c.cluster(s * 5.2, -L * 0.4, { big: 'par_creels', mid: 'par_cask', small: 'par_litter', r: 1.3 });
    c.sign('parish.ropewalk', -s * 3.4, L * 0.6, s * 1.3);
    PAR.house(c, 'par_ogives', -s * 9.4, -2, 0, 0, { s: 1.1 });
    c.foes(0, L * 0.35, 7);
  },
});

// A street of shrines. Every family kept his coat, and stood it where he could see the road
Rooms.add('parish.saintsrow', {
  region: 'parish',
  kind: 'fight',
  name: 'The Row of Coats',
  r: [13, 15],
  weight: 0.8,
  outline: 'long',
  foes: [3, 5],
  dress: { wall: 0.75, lamp: false, hang: 0.5, bank: 0.5 },
  build(c) {
    const n = 3,
      w = 5.4;
    for (let i = 0; i < n; i++)
      for (const s of [-1, 1]) {
        const z = -5.4 + i * 5.2 + (s > 0 ? 1.7 : 0);
        if (i === 1 && s > 0) {
          // one of them has fallen on its face
          c.place('par_shrine', s * (w - 0.7), z, { yaw: -PI / 2, lean: 1.36, y: 0.35, flames: false, solid: [[0, 1.2, 0.8], [0, 2.6, 0.7]] });
          continue;
        }
        c.place('par_shrine', s * w, z, { yaw: s > 0 ? -PI / 2 : PI / 2, s: c.rnd(0.94, 1.08) });
      }
    for (const [x, z] of [
      [-4, -5.2],
      [-4, 5.2],
      [4, -3.6],
    ])
      c.light([x, 1.1, z], [1.8, 0.88, 0.28], 6.5);
    c.focus(0, c.r * 0.55);
    c.pave(0, -c.r, 0, c.r, 1.7);
    c.sign('*', -4.1, 1.2, PI / 2);
    c.foes(0, 1.5, 6);
  },
});

// Where the shingle runs up: a hull half way to being a house, her tackle still made fast. The ground slopes and they are above you
Rooms.add('parish.slip', {
  region: 'parish',
  kind: 'fight',
  name: 'Half Way Up',
  r: [14, 16],
  weight: 1,
  outline: 'oval',
  level: [0.05, 1.6],
  foes: [4, 6],
  dress: { hang: 0.5 },
  build(c) {
    const s = c.pick([-1, 1]);
    c.terrace(1.9, s * 5.2, 5.2, 5, 5.2, 0, 1.6);
    c.ramp(s * 1, -5.6, 0, s * 4, 2.8, 1.9, 3.4);
    // she was being hauled, bow first, and is still looking at the top of the slope
    c.landmark('par_bow', -s * 5.2, 3.4, { yaw: s * 1.05, s: 0.98, sink: 0.5, lean: -0.05, roll: s * 0.1 });
    for (let i = 0; i < 4; i++) c.place('par_kerb', s * (0.4 + i * 1.1), -4.2 + i * 2.3, { yaw: s * 0.3 + c.rnd(-0.1, 0.1), s: 1.2, solid: false });
    c.place('par_lamp', s * 6.4, 2.2, { yaw: s > 0 ? PI : 0 });
    c.place('par_tether', s * 8.2, 7.2);
    c.cluster(s * 7.4, 3.8, { big: 'par_cask', mid: 'par_creels', small: 'par_litter', r: 1.3 });
    c.light([-s * 1.2, 4.6, 5.4], [2.3, 1.15, 0.38], 9);
    c.foes(s * 4.4, 4.6, 4);
  },
});

// The chandler's: he sold rope, lamps and lead, and took letters. A dead end worth finding
Rooms.add('parish.chandler', {
  region: 'parish',
  kind: 'treasure',
  name: 'The Chandler’s',
  r: [8, 9.5],
  weight: 1,
  outline: 'round',
  foes: [0, 3],
  dress: { hang: 0.3, wall: 1.1, bank: 1.2 },
  build(c) {
    const z = 3.2;
    c.floor(0.4, 3.6, 1, 0, z);
    PAR.house(c, 'par_ogives', 0, z + 3.4, 0, -5, { s: 1.25 });
    c.focus(0, z + 1.6);
    c.place('par_garland', 0, z - 1.2, { yaw: 0, s: 0.84, role: 'own' });
    c.cluster(-3.4, z + 0.6, { big: 'par_cask', mid: 'par_cask', small: 'par_litter', r: 1.2, n: [1, 1, 3] });
    c.cluster(3.6, z + 0.2, { big: 'par_creels', mid: 'par_cask', small: 'par_litter', r: 1.2, n: [1, 1, 3] });
    c.place('par_candles', 1.1, z + 0.4, { yaw: 1.3 });
    c.item('*', 0, z + 0.3);
    c.nacre(24, -1.6, z - 1.2);
    c.sign('parish.bottle', 1.9, z + 1.1, PI);
    c.light([0, 2, z + 0.2], PAR.WARM, 8);
    c.foes(0, 0, 4);
  },
});

// The Mourners' lodge. They were bearers once, and kept a book. A whistle on a nail
Rooms.add('parish.lodge', {
  region: 'parish',
  kind: 'treasure',
  name: 'The Bearers’ Lodge',
  r: [8.5, 10],
  weight: 0.9,
  outline: 'oval',
  foes: [0, 2],
  dress: { hang: 0.3, wall: 0.9, bank: 0.7 },
  build(c) {
    const s = c.pick([-1, 1]);
    c.floor(0.3, 4.4, 1, 0, 2.4);
    PAR.house(c, 'par_house', s * 1.2, 7.6, 0, -2, { s: 1.08 });
    // the board where they hung their coats and tallies
    c.place('par_pegs', -s * 3.6, 3.4, { yaw: s * 0.95, solid: [[0, 0, 0.4], [1.5, 0, 0.4], [-1.5, 0, 0.4]] });
    c.place('par_oar', s * 3.6, 1.2, { lean: 0.25, yaw: 1 });
    c.place('par_oar', s * 3.9, 1.7, { lean: 0.32, yaw: 1.2, s: 1.1 });
    c.place('par_oar', s * 3.2, 0.9, { lean: 0.2, yaw: 0.7, s: 0.95 });
    c.place('par_cask', s * 1.6, 3.2, { yaw: 0.8 });
    c.place('par_candles', s * 0.4, 3.8, { yaw: 0.5, s: 1.1 });
    c.focus(0, 3.6);
    c.sign('parish.eleven', s * 0.9, 3, PI);
    c.sign('parish.girl', s * 1.7, 2.6, PI);
    c.sign('parish.whistle', -s * 2.6, 3.4, s * 0.95);
    c.nacre(16, -s * 3.8, 1);
    c.light([0, 1.7, 3], [2.0, 1.0, 0.33], 7.5);
    c.foes(0, -1, 4);
  },
});

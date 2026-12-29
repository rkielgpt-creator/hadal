// ───────────────────────── one large thing per room, seen from the door ─────────────────────────
// Pieces: tools/baker/models/env_shoal2, env_parish2 and env_kelp2. leeFrame is in seaways.js.
const Landmarks = {
  // jellies, hung where lamps would be. The lowest one is nearest the middle
  jellies(c, l) {
    for (const [x, y, z, s = 1] of l) c.place('sho_jelly', x, z, { y, s, yaw: c.rnd(TAU), air: true, solid: false });
  },
  // a house y metres up, on a stalk that runs from the floor to the sea
  nest(c, x, z, y, s = 1, yaw = atan2(-x, -z)) {
    c.place('kel_ladder', x, z, { yaw: c.rnd(TAU), s: 1.15 });
    c.place('kel_nest', x, z, { y, s, yaw, air: true, solid: false });
  },
  // one row of graves along the frame's s axis. A gap is left wherever the road comes through
  graves(c, P, d, n, a) {
    for (let i = 0; i < n; i++) {
      const [x, z] = P(d + c.rnd(-0.2, 0.2), (i - (n - 1) / 2) * 2.15);
      if (c.inWay(x, z, 1.1)) continue;
      c.place(c.chance(0.42) ? 'par_rudder' : 'par_stone', x, z, { yaw: a + PI + c.rnd(-0.12, 0.12), s: c.rnd(0.92, 1.12), lean: c.rnd(-0.09, 0.05), roll: c.rnd(-0.07, 0.07) });
    }
  },
};

// Something the size of a chapel lived in this. The mouth of it is still lit.
Rooms.add('shoal.shell', {
  name: 'The Vacant Shell', region: 'shoal', kind: 'vista',
  r: [13, 15], exits: [1, 3], level: [0.2, 0.7], foes: [0, 0], dress: { bank: 0.35, grow: 0.4 },
  build(c) {
    const { a, P } = leeFrame(c), hand = c.pick([-1, 1]);
    c.flood(0.22, 4.4, 3, ...P(3.4));
    c.floor(0.42, 3.4, 2.4, ...P(6.4));
    c.shut(a, 1.6);
    c.landmark('sho_shell', ...P(6.6), { yaw: a + PI + hand * 0.35, s: 1.45 });
    for (const [d, s, k] of [[3.4, 5.6, 1.2], [6.6, 6.1, 0.9], [1, -6.6, 1.05], [4.6, -6, 0.8]]) {
      const [x, z] = P(d, s * hand);
      if (!c.inWay(x, z, 1.3)) c.place('sho_table', x, z, { yaw: c.rnd(TAU), s: k });
    }
    Landmarks.jellies(c, [[2.6, 4.3, 3.5], [4.6, 5.8, -4.2, 1.3], [0.4, 6.6, 1.2, 0.85], [7, 7.4, 2.4, 1.5]].map(([d, y, s, k]) => { const [x, z] = P(d, s * hand); return [x, y, z, k]; }));
    const [x, z] = P(3.4, hand * 1.4), [u, v] = P(3, -hand * 2.6);
    c.light([x, 2.4, z], [0.62, 2, 2.05], 9);
    c.light([u, 3.6, v], [1.9, 1.3, 0.85], 8); // what the mother-of-pearl gives back
    c.sign('shoal.shell', ...P(1.6, -hand * 2.6), a + PI);
    if (c.rest) c.beacon(...P(-0.6, hand * 2.6), a);
    else c.nacre(c.int(40, 58), ...P(3.1, hand * 0.8));
  },
});

// The sounders kept a model of the sea. The rings still turn, a little, when someone fights beside it.
Rooms.add('shoal.orrery', {
  name: 'The Model of the Sea', region: 'shoal', kind: 'fight',
  r: [13.5, 15.5], exits: [1, 3], level: [0.18, 0.9], outline: 'round', foes: [3, 5],
  build(c) {
    const { a, P } = leeFrame(c), [x, z] = P(1.6), R = c.r * 0.7;
    c.floor(0.4, 2.5, 1.6, x, z);
    c.paveRing(x, z, 2.7, 4.3);
    c.landmark('sho_orrery', x, z, { yaw: a + PI, s: 1.12 });
    for (let i = 0; i < 7; i++) {
      const t = a + (i * TAU) / 7 + 0.22, u = sin(t) * R, v = cos(t) * R;
      if (c.inWay(u, v, 1.4)) continue;
      c.place(i % 3 ? 'pillarC' : 'pillarA', u, v, { yaw: t, lean: c.rnd(-0.05, 0.05) });
      if (i % 2) c.place('candles', u * 0.84, v * 0.84, { yaw: t, s: 1.2 });
    }
    c.light([x, 3.2, z], [0.4, 1.3, 1.35], 9);
    c.sign('shoal.orrery', ...P(-1.5, 1.2), a + PI);
    c.foes(...P(-1.6), 6);
  },
});

// A diving bell on the end of its chain. Whoever was inside left the lamp on and the door the right way up.
Rooms.add('shoal.bell', {
  name: 'The Bell That Was Let Go', region: 'shoal', kind: 'treasure',
  r: [10.5, 12], exits: [0, 1], level: [0.12, 0.5], foes: [0, 0], dress: { bank: 0.35, grow: 0.5 },
  build(c) {
    const { a, P } = leeFrame(c), hand = c.pick([-1, 1]), [x, z] = P(4.4);
    c.floor(-0.22, 3, 2.4, x, z);
    c.shut(a, 2);
    c.landmark('sho_bell', x, z, { yaw: a + PI, s: 1.3 });
    // the chain came down after it, and lies where it fell
    const at = (d, s, y) => { const p = P(d, s * hand); return [p[0], y, p[1]]; };
    c.strand('link', at(5.2, 1.4, 3.1), at(6.6, 4.4, 0.5), { s: 0.8, sag: 0.12 });
    c.strand('link', at(6.6, 4.4, 0.35), at(3.2, 5.6, 0.3), { s: 0.8, sag: 0 });
    for (const [d, s] of [[1.6, 4.4], [6.8, -3.6]]) {
      const q = P(d, s * hand);
      if (!c.inWay(...q, 1.2)) c.place('sho_table', ...q, { yaw: c.rnd(TAU), s: c.rnd(0.6, 0.8) });
    }
    const [u, v] = P(2.3, -hand * 0.6);
    c.light([u, 1.5, v], [2.1, 1.05, 0.4], 7);
    c.item('*', ...P(1.7, -hand * 1.2));
    c.sign('shoal.bell', ...P(2, hand * 2.4), a + PI);
    if (c.rest) c.beacon(...P(-1.9, hand * 2.5), a);
  },
});

// Jellies gather over the road, thickest in the middle.
Rooms.add('shoal.drift', {
  region: 'shoal', kind: 'way',
  len: [17, 28], w: [2.2, 2.8], bend: [0.2, 0.9], dress: { wall: 0.5, lamp: false },
  build(c) {
    const n = clamp(round(c.len / 3.4), 4, 8), l = [];
    for (let i = 0; i < n; i++) {
      const k = i / (n - 1), p = c.at(lerp(4, c.len - 3, k), c.rnd(0.7, 1.7) * (i % 2 ? 1 : -1));
      l.push([p.x, 5.4 - 1.7 * sin(k * PI) + c.rnd(-0.3, 0.3), p.z, 0.8 + 0.6 * sin(k * PI)]);
    }
    Landmarks.jellies(c, l);
    for (const [k, side] of [[0.3, 1], [0.68, -1]]) {
      const p = c.at(c.len * k, side * (c.w + 1.3));
      c.place('sho_table', p.x, p.z, { yaw: p.yaw + c.rnd(-1, 1), s: c.rnd(0.6, 0.85) });
    }
  },
});

// The organ is the after part of the ship it played on. The pews are still turned to it.
Rooms.add('parish.organ', {
  name: 'The Organ', region: 'parish', kind: 'quiet',
  r: [12.5, 14], exits: [1, 3], level: [0.16, 0.5], foes: [0, 0], dress: { hang: 0.4 },
  build(c) {
    const { a, P } = leeFrame(c), hand = c.pick([-1, 1]);
    c.shut(a, 2.3);
    c.terrace(0.42, ...P(7.4), 7.4, 3.2, a, 1.6);
    c.landmark('par_organ', ...P(8), { yaw: a + PI, s: 1.12 });
    for (const s of [-1, 1]) {
      for (let i = 0; i < 3; i++) {
        const [x, z] = P(3 - i * 2.1, s * 3.1);
        if (!c.inWay(x, z, 1.3)) c.place('par_pew', x, z, { yaw: a + c.rnd(-0.06, 0.06) });
      }
      c.place('par_votive', ...P(5.2, s * 2.9), { yaw: a + PI });
      c.place('par_candles', ...P(5.5, s * 4.4), { yaw: a, s: 1.2 });
    }
    c.pave(...P(-3), ...P(5), 1.3);
    const [x, z] = P(5.6);
    c.light([x, 2.5, z], [2.1, 1.1, 0.42], 9);
    c.sign('parish.organ', ...P(4.7, hand * 1.4), a + PI);
    if (c.rest) c.beacon(...P(1.4, 0), a);
    else c.nacre(c.int(28, 42), ...P(4.4, -hand * 1.2));
  },
});

// The only graves here with anybody in them. They are all turned to face the captain's.
Rooms.add('parish.yard', {
  name: 'The Yard', region: 'parish', kind: 'fight',
  r: [13.5, 15.5], exits: [1, 3], level: [0.2, 1.4], foes: [3, 5],
  build(c) {
    const { a, P } = leeFrame(c), hand = c.pick([-1, 1]);
    c.floor(0.46, 2.8, 2.6, ...P(5.6));
    c.landmark('par_tomb', ...P(5.6), { yaw: a + PI, s: 1.25 });
    for (const s of [-1, 1]) c.place('par_candles', ...P(4.4, s * 2.1), { yaw: a, s: 1.3 });
    Landmarks.graves(c, P, 8.9, 5, a);
    Landmarks.graves(c, (d, s) => P(d, s + hand * 7.4), 4.2, 2, a);
    Landmarks.graves(c, (d, s) => P(d, s - hand * 7.4), 1.8, 2, a);
    Landmarks.graves(c, (d, s) => P(d, s + hand * 7), -3.4, 2, a);
    const [x, z] = P(3.6);
    c.light([x, 1.5, z], [1.7, 0.86, 0.32], 7);
    c.sign('parish.yard', ...P(3.6, -hand * 0.9), a + PI);
    c.foes(...P(-1), 5.5);
  },
});

// Everyone in the parish was named over this water.
Rooms.add('parish.font', {
  name: 'The Naming Shell', region: 'parish', kind: 'treasure',
  r: [10, 11.5], exits: [0, 1], level: [0.14, 0.4], foes: [0, 0], outline: 'round',
  build(c) {
    const { a, P } = leeFrame(c), hand = c.pick([-1, 1]), [x, z] = P(3);
    c.floor(0.34, 1.9, 1.2, x, z);
    c.paveRing(x, z, 1.9, 3.1);
    c.landmark('par_font', x, z, { yaw: a + PI, s: 1.2 });
    for (let i = 0; i < 5; i++) {
      const t = a + (i - 2) * 0.62, u = x + sin(t) * 3.7, v = z + cos(t) * 3.7;
      if (!c.inWay(u, v, 0.8)) c.place(i % 2 ? 'par_votive' : 'par_candles', u, v, { yaw: t + PI, s: 1.1 });
    }
    c.pave(c.in.x, c.in.z, ...P(0.6), 1.3);
    c.light([x, 2, z], [0.5, 1.25, 1.05], 6);
    c.item('*', ...P(0.7, hand * 0.9));
    c.sign('parish.font', ...P(1.1, -hand * 1.9), a + PI);
    if (c.rest) c.beacon(...P(-2, -hand * 2.4), a);
  },
});

// It opens for lamps. It has been open since the forest was tied here.
Rooms.add('kelp.bloom', {
  name: 'What the Dark Grows', region: 'kelp', kind: 'vista',
  r: [13.5, 15.5], exits: [1, 3], level: [0.2, 0.6], outline: 'round', foes: [0, 0], dress: { hang: 0.3 },
  build(c) {
    const { a, P } = leeFrame(c), hand = c.pick([-1, 1]), [x, z] = P(2.6);
    c.open(a, 2.2);
    c.flood(0.2, 5.4, 3, x, z);
    c.floor(0.36, 2.2, 2, x, z);
    c.landmark('kel_bloom', x, z, { yaw: a, s: 1.35 });
    for (const [d, s, k] of [[8, 4.6, 1.15], [6.6, -6.4, 1], [-1.6, 8, 0.85]]) {
      const q = P(d, s * hand);
      if (c.inWay(...q, 1.6)) continue;
      c.place('kel_sponge', ...q, { yaw: c.rnd(TAU), s: k });
      Kelp.tuft(c, ...q, 4, 2);
    }
    for (let i = 0; i < 5; i++) Kelp.tuft(c, x + sin(a + i * 1.257) * 4.9, z + cos(a + i * 1.257) * 4.9, 2, 0.8);
    c.light([x, 1.9, z], [1.6, 0.72, 0.95], 8);
    c.sign('kelp.bloom', ...P(-2.8, hand * 1.8), a + PI);
    if (c.rest) c.beacon(...P(-4, -hand * 2.6), a);
    else c.nacre(c.int(44, 62), ...P(-1.8, -hand * 1));
  },
});

// A weaver's place. The cloth is a map of the forest, and it is one house short.
Rooms.add('kelp.loom', {
  name: 'One House Short', region: 'kelp', kind: 'quiet',
  r: [11.5, 13], exits: [1, 3], level: [0.16, 0.4], foes: [0, 0], dress: { hang: 0.3 },
  build(c) {
    const { a, P } = leeFrame(c), hand = c.pick([-1, 1]);
    c.shut(a, 1.4);
    c.floor(0.3, 3, 1.8, ...P(4.6));
    c.landmark('kel_loom', ...P(5), { yaw: a + PI, s: 1.25 });
    Kelp.drape(c, ...P(8.2), a, 2);
    c.place('kel_mat', ...P(2.7), { yaw: a });
    c.place('kel_things', ...P(4.4, hand * 3.6), { yaw: a + hand * 0.7 });
    for (const s of [-1, 1]) Kelp.lamp(c, ...P(3.6, s * 2.5), 3.4 + s * 0.4);
    Landmarks.nest(c, ...P(6.6, -hand * 5), 5.6, 1, a + PI + hand * 0.5);
    const [x, z] = P(3);
    c.light([x, 2.2, z], [1.5, 1.25, 0.45], 7);
    c.sign('kelp.loom', ...P(3, -hand * 1.9), a + PI);
    if (c.rest) c.beacon(...P(-0.4, hand * 1.6), a);
    else c.nacre(c.int(30, 44), ...P(2.2, hand * 1.2));
  },
});

// Lit windows overhead and every ladder drawn up. Nobody up there will call out while you fight.
Rooms.add('kelp.upstairs', {
  name: 'Ladders Up', region: 'kelp', kind: 'fight',
  r: [13.5, 16], exits: [1, 3], level: [0.24, 1.6], foes: [4, 6], dress: { hang: 0.4 },
  build(c) {
    const { a, P } = leeFrame(c), hand = c.pick([-1, 1]);
    c.focus(...P(5));
    [[7.4, 2.2, 4.5, 1.15], [4.6, -6.4, 5.8, 1], [-3.2, 7.4, 5, 0.95], [9.4, -3.2, 8, 1.1], [1.6, 8.6, 8.8, 0.9]].forEach(([d, s, y, k], i) => {
      const [x, z] = P(d, s * hand);
      Landmarks.nest(c, x, z, y, k);
      if (i < 3) {
        // the foot of each house's stalk, with what has been let fall beside it
        c.floor(0.36, 1.5, 2.2, x, z);
        if (!c.inWay(x, z, 1.4)) c.place(i ? 'kel_sponge' : 'kel_boulder', x, z, { yaw: c.rnd(TAU), s: 0.8 });
        Kelp.tuft(c, x, z, 4, 1.7);
        c.light([x, y - 0.6, z], [1.3, 1.1, 0.4], 7);
      }
    });
    c.sign('kelp.upstairs', ...P(3.4, hand * 1.4), a + PI);
    c.foes(...P(-0.6), 6.5);
  },
});

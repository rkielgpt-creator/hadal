// On the return roads. Turn a place's long axis into the widest gap between
// its doors. P(d,s) lies d metres along it and s metres across it.
function leeFrame(c) {
  const a = leeOf(c), u = sin(a), v = cos(a);
  return { a, P: (d, s = 0) => [d * u + s * v, d * v - s * u] };
}

// A sounding line so heavy that it has pulled the capstones inwards.
// The well cuts right through the floor. Either arc reaches the other side.
Rooms.add('shoal.sounding', {
  name: 'The Chain Well', region: 'shoal', kind: 'quiet',
  r: [12.5, 14], exits: [1, 3], outline: 'round', level: [0.45, 1.25],
  build(c) {
    const { a, P } = leeFrame(c), r = c.rnd(2, 2.7), R = c.r * 0.52;
    c.hole(0, 0, r);
    c.floor(0.38, r + 1, 2);
    c.paveRing(0, 0, r + 0.9, r + 3.2);
    c.ring('slab0', 16, r + 0.5, { from: a, to: a + TAU, s: 1.1, y: 0.05 });
    for (const s of [-1, 1]) {
      const [x, z] = P(0, s * R), h = c.rnd(0.96, 1.12);
      c.place('pillarA', x, z, { yaw: a, s: h, lean: -0.04, roll: s * 0.06 });
      c.strand('link', [x, 6.1 * h, z], [0, 4.2, 0], { s: 1.1, sag: 0.09 });
      c.place('candles', ...P(0.9, s * (R - 1.1)), { yaw: a + s, s: 1.2 });
    }
    c.strand('link', [0, 4.4, 0], [0, -c.level - 1.6, 0], { s: 1.48, sag: 0 });
    c.open(a, 1.8);
    c.focus(0, 0);
    const [x, z] = P(r + 1.3);
    c.light([x, 0.55, z], [0.3, 0.95, 1.45], 5.5);
    c.sign('shoal.sounding', ...P(r + 1.4, 0.8), a + PI);
    if (c.rest) c.beacon(...P(R + 0.5, -1.4), a + PI);
    else c.nacre(c.int(22, 39), ...P(R + 0.5, -1.4));
  },
});

// Two weights share the same chain. The smaller one hangs impossibly low.
Rooms.add('shoal.scales', {
  name: 'The Weighing Stone', region: 'shoal', kind: 'treasure',
  r: [10, 11.5], exits: [0, 1], foes: [0, 0], level: [0.16, 0.36], outline: 'none',
  build(c) {
    const { a, P } = leeFrame(c), hand = c.pick([-1, 1]);
    c.disc(0, 0, c.r * 0.58);
    c.box(...P(4), 6.6, 3.2, a);
    c.flood(0.16, 3.5);
    c.terrace(0.55, ...P(4.6), 5.8, 1.9, a, 2.8);
    c.pave(c.in.x, c.in.z, ...P(4.6), 1.25);
    for (const s of [-1, 1]) {
      const [x, z] = P(4.8, s * 4.5), [u, v] = P(4.8, s * 2.5);
      const high = s === hand, y = high ? 4.2 : 2.9, scale = high ? 0.85 : 0.54;
      c.place('pillarA', x, z, { yaw: a, lean: c.rnd(-0.07, 0.07) });
      c.strand('link', [x, 7.15, z], [u, 6.7, v], { sag: 0.06 });
      c.strand('link', [u, 6.7, v], [u, y + scale * 0.82, v], { sag: 0 });
      c.place('rock0', u, v, { air: true, solid: false, y, yaw: a + s, s: scale });
      c.place('candles', ...P(4.5, s * 2.45), { yaw: a + s });
    }
    const [x, z] = P(4.8, -2.5), [u, v] = P(4.8, 2.5);
    c.strand('link', [x, 6.7, z], [u, 6.7, v], { sag: 0.1 });
    c.focus(...P(4.8));
    c.item('*', ...P(4.3, hand * 0.7));
    c.sign('shoal.scales', ...P(3.7, -hand * 2.3), a + PI);
    if (c.rest) c.beacon(...P(-1.7, hand * 3.8), a);
    c.light([x, 1.6, z], [1.7, 0.94, 0.5], 6);
  },
});

// An oar for each hour, with gaps where the roads have come through.
Rooms.add('parish.tideclock', {
  name: 'The Tide Clock', region: 'parish', kind: 'quiet',
  r: [12.5, 14], exits: [1, 3], level: [0.18, 0.4], outline: 'round',
  build(c) {
    const { a, P } = leeFrame(c), R = c.r * 0.54, hour = c.int(0, 11);
    c.flood(0.24, R - 2.4, 2.5);
    c.floor(0.44, 1.75, 1.8);
    c.landmark('par_mast', 0, 0, { yaw: a + hour * TAU / 12, lean: 0.27, solid: [[0, 0, 0.45]] });
    c.paveRing(0, 0, R - 1.35, R + 1);
    for (let i = 0; i < 12; i++) {
      const t = a + i * TAU / 12, x = sin(t) * R, z = cos(t) * R;
      c.pave(x * 0.27, z * 0.27, x, z, i === hour ? 0.85 : 0.42);
      if (c.inWay(x, z, 0.45)) continue;
      c.place('par_oar', x, z, { yaw: t + PI, s: i === hour ? 1.6 : 0.78 + i * 0.046, lean: -0.12 });
      if (!(i % 3)) c.place('par_candles', x * 0.88, z * 0.88, { yaw: t, s: 1.2 });
    }
    c.sign('parish.tideclock', ...P(R - 1.35), a + PI);
    c.place('par_chart', ...P(R + 2.4), { yaw: a + PI, s: 1.18 });
    if (c.rest) c.beacon(...P(3, 2.8), a + PI);
    else c.nacre(36, ...P(3, 2.8));
    c.open(a + PI, 1.5);
  },
});

// The shipping desk still faces seaward. A last cargo has been counted and sealed.
Rooms.add('parish.customs', {
  name: 'The Customs House', region: 'parish', kind: 'treasure',
  r: [10.5, 12], exits: [0, 1], foes: [0, 0], outline: 'none',
  build(c) {
    const { a, P } = leeFrame(c), hand = c.pick([-1, 1]);
    c.disc(0, 0, c.r * 0.55);
    c.box(...P(3.1), 6, 5.1, a);
    c.terrace(0.68, ...P(4.8), 5.4, 2.7, a, 2.7);
    c.shut(a, 2.4);
    c.landmark('par_stern', ...P(7.7), { yaw: a + PI, s: 0.86 });
    c.place('par_table', ...P(4), { yaw: a + PI / 2 });
    for (const s of [-1, 1]) {
      const n = s === hand ? 3 : 2;
      for (let j = 0; j < n; j++) {
        const [x, z] = P(2.1 + 1.53 * j, s * 4.1);
        if (!c.inWay(x, z, 1.2)) c.place(j ? 'par_cask' : 'par_creels', x, z, { yaw: a + s * c.rnd(0.25, 0.6) });
      }
      c.place('par_lamp', ...P(1, s * 2.9), { yaw: a + PI });
    }
    c.pave(c.in.x, c.in.z, ...P(2.6), 1.5);
    c.sign('parish.customs', ...P(2.85, -hand * 0.9), a + PI);
    c.item('*', ...P(2.7, hand * 1.4));
    if (c.rest) c.beacon(...P(-2.1, -hand * 2.7), a);
  },
});

// A seed bed wound from the tallest stalk down to the smallest lamp.
Rooms.add('kelp.nursery', {
  name: 'The Lantern Nursery', region: 'kelp', kind: 'quiet',
  r: [12, 14], exits: [1, 3], level: [0.18, 0.32], outline: 'round', dress: { hang: 0 },
  build(c) {
    const { a, P } = leeFrame(c), hand = c.pick([-1, 1]), R = c.r * 0.68;
    c.open(a, 2.3);
    c.flood(0.18, R - 1, 2.5);
    c.floor(0.54, 2.1, 2.5);
    c.paveRing(0, 0, 2.5, 3.55);
    for (let i = 0; i < 14; i++) {
      const t = a + hand * i * 0.49, r = R - i * 0.36;
      const x = r * sin(t), z = r * cos(t), s = 1.28 - i * 0.055;
      if (c.inWay(x, z, 0.66)) continue;
      c.floor(0.06, 0.65, 1.3, x, z);
      c.place(i < 5 ? 'kel_bull' : 'kel_bullb', x, z, { yaw: t + PI, s });
      Kelp.tuft(c, x, z, i < 5 ? 4 : 2, 1.1);
      if (!(i % 3)) Kelp.lamp(c, x * 0.91, z * 0.91, 8.4 - 0.39 * i);
    }
    c.focus(...P(R));
    c.place('kel_tally', ...P(1.4, -1.2), { yaw: a + PI, s: 0.78 });
    c.sign('kelp.nursery', ...P(0.5, -1.2), a + PI);
    c.light([0, 2.5, 0], [0.52, 1.45, 1.24], 8);
    if (c.rest) c.beacon(...P(0, 1.35), a);
    else c.nacre(31, ...P(0, 1.35));
  },
});

// Four evaporation pans, the last still wet, separated by a dry crosswalk.
Rooms.add('kelp.salt', {
  name: 'The Salt Pans', region: 'kelp', kind: 'treasure',
  r: [10, 11.5], exits: [0, 1], level: [0.22, 0.4], foes: [0, 0], outline: 'none',
  build(c) {
    const { a, P } = leeFrame(c), wet = c.pick([-1, 1]);
    c.box(0, 0, 6.65, 6.65, a);
    c.box(...P(5.7), 3.8, 2.9, a);
    c.pave(...P(-6), ...P(6), 1.12);
    c.pave(...P(0, -6), ...P(0, 6), 1.12);
    c.open(a + PI / 2 * wet, 1.8);
    for (const s of [-1, 1]) {
      for (const h of [-1, 1]) {
        const [x, z] = P(h * 3.4, s * 3.4);
        c.terrace(-0.48, x, z, 1.55, 1.8, a, 1.45);
        if (h < 0 && s === wet) c.place('kel_urchins', x, z, { yaw: a, s: 1.3 });
        else c.place('kel_crust', x, z, { yaw: a + c.rnd(-0.08, 0.08), y: 0.09 });
      }
      c.place('kel_trestle', ...P(3.6, s * 5.3), { yaw: a });
      Kelp.lamp(c, ...P(3.4, s * 3.4), 3.5);
    }
    c.landmark('kel_kiln', ...P(6.2), { yaw: a + PI, s: 0.83 });
    c.terrace(0.3, ...P(5.4), 1.48, 2.6, a, 1.6);
    c.item('*', ...P(2.65));
    c.place('kel_mat', ...P(2.65), { yaw: a });
    c.place('kel_things', ...P(0, 2.4 * wet), { yaw: a });
    c.sign('kelp.salt', ...P(-0.9, 0.95 * wet), a + PI);
    if (c.rest) c.beacon(...P(0, -3.5 * wet), a);
    const [x, z] = P(4);
    c.light([x, 1.1, z], [2.36, 0.88, 0.3], 5);
  },
});

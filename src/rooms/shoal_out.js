// ───────────────────────── rooms of the Shoal, further out: the pilgrim road goes on past the end of the first level ─────────────────────────
// Who came here: pilgrims who followed the lamp-bearing saints down to where the sounders let their line go. The sea rose before the last of
// them arrived. Everything in these rooms was carried here, or set up here, by people who meant to come back.

// a pair of leviathan ribs standing over the line x = 0 at z, k = size (1 is the great nave of the first level)
const ribPair = (c, z, k, o = {}) => {
  const w = o.w === undefined ? 18.6 * k : o.w;
  for (const s of o.only ? [o.only] : [-1, 1]) {
    const broken = o.broken && o.broken * s > 0;
    c.place(broken ? 'ribC' : (o.i || 0) % 2 === (s > 0 ? 1 : 0) ? 'ribA' : 'ribB', (o.x || 0) + s * w, z, {
      s: k,
      yaw: (o.yaw || 0) + (s > 0 ? 0 : PI),
      sink: 0.5,
      lean: c.rnd(-0.03, 0.03),
      solid: [[0.9, 0, 1.45]],
    });
  }
};

Rooms.add('shoal.anchorage', {
  name: 'The Broken Chapel',
  region: 'shoal',
  kind: 'fight',
  r: [12, 14],
  exits: [1, 3],
  level: [0.16, 1.6],
  foes: [2, 4],
  // somebody dropped the great anchor through the roof of a chapel. It held. The chain still goes up.
  build(c) {
    const s = c.chance(0.5) ? 1 : -1,
      ax = s * 1.6,
      az = c.r * 0.3;
    c.floor(-0.34, 3.2, 2.6, ax, az);
    c.landmark('anchor', ax, az, {
      s: 1.95,
      lean: 0.2,
      yaw: s * 0.5,
      sink: 0.45,
      solid: [
        [0, 0.1, 0.75],
        [-1.2, 0, 0.5],
        [1.2, 0, 0.5],
      ],
    });
    c.strand('link', [ax + s * 0.2, 9.2, az + 1.9], [ax - s * 9, 41, az + 13], { s: 1.7, sag: 0.09 });
    // the chapel floor, burst outward
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * TAU + c.rnd(-0.2, 0.2),
        d = c.rnd(2.5, 3.3);
      c.place(c.kit('path'), ax + sin(a) * d, az + cos(a) * d, { yaw: a, lean: -c.rnd(0.35, 0.75), s: c.rnd(1, 1.3), y: 0.12, solid: false });
    }
    // what is left of one wall: three pillars falling away in height
    ['pillarA', 'pillarB', 'pillarC'].forEach((m, i) =>
      c.place(m, -s * (5.4 + i * 0.9), 2.6 - i * 3.6, { yaw: c.rnd(TAU), lean: c.rnd(-0.04, 0.04) }),
    );
    c.place('pillarB', -s * 2.6, -4.6, {
      yaw: 0.9 * s,
      lean: PI / 2 - 0.07,
      y: 0.42,
      sink: 0,
      solid: [
        [0, 0.8, 0.8],
        [0, 2.2, 0.75],
        [0, 3.6, 0.7],
      ],
    });
    c.paveRing(ax, az, 3.6, 7.2);
    c.foes(-s * 2, 0, 5);
  },
});

Rooms.add('shoal.choir', {
  name: 'The Empty Seat',
  region: 'shoal',
  kind: 'quiet',
  r: [9.5, 11],
  outline: 'round',
  exits: [1, 3],
  level: [0.17, 1.2],
  // seven saints round a pool, all looking into it. One place is empty, and somebody has kept it lit
  build(c) {
    const R1 = c.r * 0.66,
      N = 8,
      gone = c.int(2, 5);
    c.flood(0.22, 2.6, 1.5);
    c.focus(0, 0);
    const turn = c.in.yaw + PI / N;
    for (let i = 0; i < N; i++) {
      const a = turn + (i / N) * TAU,
        x = sin(a) * R1,
        z = cos(a) * R1;
      if (c.inWay(x, z, 0.2)) continue;
      if (i === gone) {
        for (let k = 0; k < 5; k++) c.place('candles', x + c.rnd(-0.8, 0.8), z + c.rnd(-0.6, 0.6), { yaw: c.rnd(TAU), s: c.rnd(0.8, 1.25), y: 0.02 });
        c.place('slab0', x, z, { yaw: a, s: 1.25, y: 0.03 });
        c.item('nacre', x * 0.8, z * 0.8);
        continue;
      }
      c.place('saint', x, z, { yaw: a + PI, s: 1.12, sink: 0.08, lean: c.rnd(-0.02, 0.03) });
    }
    c.paveRing(0, 0, 3.0, R1 - 0.6);
    c.place('anemone', 0.5, 0.3, { s: 1.5, y: -0.02 });
    c.place('tubes', -0.7, -0.4, { s: 1.2 });
    c.place('anemone', -0.2, 1.1, { s: 0.9 });
    if (c.rest) c.beacon(sin(c.in.yaw + 0.75) * c.r * 0.36, cos(c.in.yaw + 0.75) * c.r * 0.36);
    c.sign('*', sin(turn + (gone / N) * TAU) * R1 * 0.78, cos(turn + (gone / N) * TAU) * R1 * 0.78);
  },
});

Rooms.add('shoal.wreck', {
  name: 'The Last Mast',
  region: 'shoal',
  kind: 'fight',
  r: [13.5, 15],
  outline: 'oval',
  exits: [1, 2],
  level: [0.15, 0.5],
  foes: [2, 4],
  dress: { wall: 0.7 },
  // a ship that let go of the sea and came down on her side, her masts across the road
  build(c) {
    const s = c.out && abs(wrapA(c.in.yaw + PI)) > 0.05 ? sign(wrapA(c.in.yaw + PI)) || 1 : c.chance(0.5) ? 1 : -1,
      k = 1.32,
      x = -s * c.r * 0.62,
      z = 1.5,
      ya = s > 0 ? 0 : PI;
    // roll lays the masts over the floor; the keel is in the bank
    const S = (px, pz, r) => [px, pz, r];
    c.landmark('ship', x, z, {
      s: k,
      yaw: ya + c.rnd(-0.12, 0.12),
      roll: 1.74,
      y: 2.9,
      air: false,
      sink: 0,
      solid: [
        S(0, -7.5, 1.9),
        S(0.1, -5, 2.1),
        S(0.2, -2, 2.4),
        S(0.2, 1, 2.4),
        S(0.1, 4, 2.2),
        S(0, 6.6, 1.6),
        S(3.1, -4.2, 0.3),
        S(5.6, -4.3, 0.3),
        S(4.1, 0.6, 0.3),
        S(7.4, 0.7, 0.3),
        S(3.2, 5.1, 0.3),
        S(5.7, 5.2, 0.3),
      ],
    });
    c.focus(x * 0.55, z);
    c.shut(-s * PI * 0.5, 1.6);
    c.open(s * PI * 0.5, 1.4);
    // what fell out of her
    c.cluster(-x * 0.55, -c.r * 0.3, { big: 'pillarC', mid: 'rock2', small: 'gravel', n: [1, 1, 3] });
    c.scatter('bones', 4, x * 0.1, z, 5, { s: 1.1 });
    c.strand('link', [x * 0.4, 1.4, z - 9.5], [-x * 0.8, -0.1, -c.r * 0.62], { s: 1.5, sag: 0.05 });
    c.pave(sin(c.in.yaw) * c.r, cos(c.in.yaw) * c.r, s * 2.5, 0, 1.7);
    if (c.out) c.pave(s * 2.5, 0, 0, c.r, 1.7);
    c.foes(s * 2, 1, 6);
  },
});

Rooms.add('shoal.nave', {
  name: 'The Little Nave',
  region: 'shoal',
  kind: 'fight',
  r: [14, 16],
  outline: 'long',
  exits: [1, 2],
  level: [-0.09, -0.05],
  foes: [2.5, 4],
  dress: { wall: 0.5, lamp: false },
  // the leviathan's child, or one of them: you walk up the inside
  build(c) {
    const n = 5,
      k = 0.56;
    for (let i = 0; i < n; i++) {
      const z = lerp(-c.r * 0.62, c.r * 0.62, i / (n - 1));
      ribPair(c, z, k * (1 - 0.1 * abs(i - 2) * 0.5), { i, broken: i === 1 ? 1 : i === 3 ? -1 : 0 });
      c.place('vertebra', 0, z, { s: 0.72, y: 11.6 * (1 - 0.05 * abs(i - 2)), air: true, solid: false });
      if (i < n - 1) c.place('vertebra', 0.1, z + c.r * 0.155, { s: 0.68, y: 11.7, air: true, solid: false });
    }
    // two that have dropped, and the light that gets in where they were
    c.place('vertebra', 2.6, -c.r * 0.12, { s: 1.0, yaw: 0.8, roll: 0.35, sink: 0.15, solid: [[0, 0, 1.25]] });
    c.place('vertebra', -2.9, c.r * 0.28, { s: 0.9, yaw: -0.5, roll: -0.6, sink: 0.1, solid: [[0, 0, 1.1]] });
    c.focus(0, c.r * 0.55);
    if (c.out) for (const s of [-1, 1]) c.place('saint', s * 3.6, c.r * 0.72, { yaw: PI - s * 0.4, s: 1.15 });
    c.paveRing(0, 0, 0, 5.5);
    c.foes(0, 2, 6);
  },
});

Rooms.add('shoal.terraces', {
  name: 'The Procession',
  region: 'shoal',
  kind: 'fight',
  r: [12.5, 14.5],
  outline: 'court',
  exits: [1, 3],
  level: [0.16, 1.8],
  rise: [1.8, 2.2],
  foes: [2, 4],
  // three landings of a processional stair, and the door at the top of it
  build(c) {
    const s = c.chance(0.5) ? 1 : -1,
      w = c.r;
    c.terrace(0.95, 0, c.r * 0.12, w, c.r * 0.24, 0, 0.9);
    c.terrace(c.out ? c.out.y : 1.9, 0, c.r * 0.78, w, c.r * 0.36, 0, 0.9);
    c.floor(0, c.r * 0.5, 2, 0, -c.r * 0.72);
    // the ramps are on opposite hands, so the stair is walked in a zigzag
    c.ramp(s * 4.2, -c.r * 0.34, 0, s * 4.2, -c.r * 0.02, 0.95, 1.8);
    c.ramp(-s * 4.2, c.r * 0.26, 0.95, -s * 4.2, c.r * 0.56, c.out ? c.out.y : 1.9, 1.8);
    // pillars stand at the lips
    for (const x of [-1, 1]) {
      c.place(x === s ? 'pillarB' : 'pillarA', x * c.r * 0.52, -c.r * 0.13, { yaw: c.rnd(TAU) });
      c.place(x === s ? 'pillarA' : 'pillarB', x * c.r * 0.5, c.r * 0.4, { yaw: c.rnd(TAU) });
    }
    c.place('pillarC', -s * 1.4, -c.r * 0.12, { yaw: 1 });
    if (c.out) {
      c.landmark('portal', sin(c.out.yaw) * (c.r - 0.6), cos(c.out.yaw) * (c.r - 0.6), {
        s: 1,
        yaw: c.out.yaw,
        sink: 0.1,
        solid: [
          [-4.7, 0, 1.6],
          [4.7, 0, 1.6],
          [-3.5, 0, 0.6],
          [3.5, 0, 0.6],
        ],
        role: 'gate',
      });
      c.out.framed = true;
    } else c.landmark('saint', 0, c.r * 0.55, { s: 1.7 });
    for (const x of [-1, 1]) c.place('saint', x * 3.2, c.r * 0.48, { yaw: PI - x * 0.3, s: 1.1 });
    c.pave(0, -c.r, 0, c.r, 3.4);
    c.foes(0, 1, 6);
  },
});

Rooms.add('shoal.belvedere', {
  name: 'The Overlook',
  region: 'shoal',
  kind: 'vista',
  r: [10, 12],
  exits: [1, 2],
  level: [2.6, 4.6],
  foes: [0, 1],
  dress: { wall: 0.6, hang: 0 },
  // the road comes out on a height. One saint has turned her back on the pilgrims to look at it
  build(c) {
    const out = c.out ? c.out.yaw : 0,
      side = abs(wrapA(out + 1.25 - c.in.yaw)) > abs(wrapA(out - 1.25 - c.in.yaw)) ? 1 : -1,
      v = out + side * 1.15; // the view: beside the way on
    c.open(v, 2.3);
    c.shut(v + PI, 1.6);
    const X = (a, d) => sin(a) * d,
      Z = (a, d) => cos(a) * d;
    c.landmark('saint', X(v, c.r * 0.72), Z(v, c.r * 0.72), { s: 1.45, yaw: v, sink: 0.08 });
    // a broken parapet along the lip
    c.ring(i => (i % 3 === 1 ? 'pillarB' : 'pillarC'), 7, c.r * 0.9, { from: v - 1.0, to: v + 1.0, face: 'any', s: 0.82, sink: 0.12, gap: 0.6 });
    // the fleet hangs low out here, and one of them is coming down
    c.place('ship', X(v, c.r + 26), Z(v, c.r + 26), { s: 1.7, y: 25, yaw: v + 1.2, lean: 0.35, roll: 0.25, air: true, solid: false });
    c.place('ship', X(v + 0.5, c.r + 44), Z(v + 0.5, c.r + 44), { s: 1.6, y: 34, yaw: v - 0.4, lean: 0.06, air: true, solid: false });
    c.place('ship', X(v - 0.6, c.r + 38), Z(v - 0.6, c.r + 38), { s: 1.4, y: 36, yaw: v + 2.4, roll: 0.1, air: true, solid: false });
    c.paveRing(X(v, c.r * 0.3), Z(v, c.r * 0.3), 0, 4.2);
    if (c.rest) c.beacon(X(v + PI, c.r * 0.35), Z(v + PI, c.r * 0.35));
    c.sound('wind', X(v, c.r), 2, Z(v, c.r));
    c.sign('*', X(v, c.r * 0.55), Z(v, c.r * 0.55), v);
  },
});

Rooms.add('shoal.shrine', {
  name: 'The Tall Saint',
  region: 'shoal',
  kind: 'treasure',
  r: [6.5, 8],
  outline: 'round',
  exits: [0, 1],
  foes: [0, 1],
  dress: { hang: 0 },
  // a saint twice the size of the others, and everything anyone had left to give her
  build(c) {
    const a = c.in.yaw + PI,
      x = sin(a) * c.r * 0.52,
      z = cos(a) * c.r * 0.52;
    c.floor(0.42, 2.1, 0.9, x, z);
    c.shut(a, 2.6);
    c.landmark('saint', x, z, { s: 2.1, yaw: c.in.yaw, sink: 0.05 });
    for (let i = 0; i < 13; i++) {
      const b = c.in.yaw + (i / 12 - 0.5) * 3.6,
        d = 1.9 + (i % 3) * 0.55 + c.rnd(0, 0.25);
      c.place('candles', x + sin(b) * d, z + cos(b) * d, { yaw: c.rnd(TAU), s: c.rnd(0.75, 1.35), y: 0.02, solid: false });
    }
    c.item(c.hurt > 1 ? 'flask' : 'sinker', x + sin(c.in.yaw) * 1.6, z + cos(c.in.yaw) * 1.6);
    c.pave(sin(c.in.yaw) * c.r, cos(c.in.yaw) * c.r, x, z, 1.3);
    c.foes(0, 0, 3);
  },
});

Rooms.add('shoal.spine', {
  name: 'The Crooked Road',
  region: 'shoal',
  kind: 'fight',
  r: [12, 14.5],
  exits: [1, 3],
  level: [0.15, 0.9],
  foes: [2, 4],
  // it lay down across the road and was walked round until there was a road round it
  build(c) {
    const s = c.chance(0.5) ? 1 : -1,
      n = 7,
      R1 = c.r * 0.82;
    let last = null;
    for (let i = 0; i < n; i++) {
      const a = s * lerp(-1.25, 1.2, i / (n - 1)),
        x = sin(a) * R1 - s * R1 * 0.15,
        z = -c.r * 0.42 + cos(a) * R1 * 0.62,
        k = lerp(1.5, 0.75, i / (n - 1));
      if (c.inWay(x, z, 0.4) && i % 2) continue;
      c.place('vertebra', x, z, {
        s: k,
        yaw: a + PI / 2 + c.rnd(-0.12, 0.12),
        roll: s * 0.5 + c.rnd(-0.15, 0.15),
        sink: 0.25,
        solid: [[0, 0, 1.15]],
      });
      last = [x, z];
    }
    c.landmark('ribC', -s * c.r * 0.5, c.r * 0.34, { s: 0.62, yaw: s > 0 ? PI : 0, sink: 0.4, solid: [[0.9, 0, 1.4]] });
    c.place('ribC', -s * c.r * 0.62, -c.r * 0.02, { s: 0.52, yaw: (s > 0 ? PI : 0) + 0.3, sink: 0.4, solid: [[0.9, 0, 1.4]] });
    c.cluster(s * c.r * 0.52, -c.r * 0.4, { n: [1, 2, 3] });
    c.foes(0, -1, 5);
  },
});

Rooms.add('shoal.colonnade', {
  name: 'The Colonnade',
  region: 'shoal',
  kind: 'fight',
  r: [12.5, 14],
  outline: 'court',
  exits: [1, 3],
  level: [0.16, 1.4],
  foes: [2, 4],
  build(c) {
    // two rows of six. On one side they still stand
    const s = c.chance(0.5) ? 1 : -1;
    for (let i = 0; i < 5; i++) {
      const z = lerp(-c.r * 0.6, c.r * 0.6, i / 4);
      if (!c.inWay(s * 4.4, z, 0.6)) c.place('pillarA', s * 4.4, z, { yaw: c.rnd(TAU), s: 1.02 });
      if (!c.inWay(-s * 4.4, z, 0.6))
        c.place(['pillarC', 'pillarB', 'pillarC', 'pillarA', 'pillarB'][i], -s * 4.4, z, {
          yaw: c.rnd(TAU),
          lean: c.rnd(-0.05, 0.05),
          roll: c.rnd(-0.05, 0.05),
        });
    }
    // and one lies where it fell, across the aisle
    c.place('pillarA', -s * 4.0, -c.r * 0.22, {
      yaw: s * 1.75,
      lean: PI / 2 - 0.05,
      y: 0.45,
      sink: 0,
      solid: [
        [0, 1, 0.85],
        [0, 2.5, 0.8],
        [0, 4, 0.8],
        [0, 5.5, 0.85],
      ],
    });
    c.landmark('saint', 0, c.r * (c.out ? 0.38 : 0.6), { s: 1.55 });
    c.pave(0, -c.r, 0, c.r, 3.2);
    c.foes(0, 0, 5);
  },
});

Rooms.add('shoal.pools', {
  name: 'The Pools',
  region: 'shoal',
  kind: 'quiet',
  r: [9.5, 12],
  exits: [1, 3],
  level: [0.2, 0.7],
  dress: { grow: 1.6, shore: 1.6 },
  // the only place on the road where something grew because it wanted to
  build(c) {
    const P = [
      [c.r * 0.42, c.r * 0.12, 2.5],
      [-c.r * 0.45, -c.r * 0.2, 2.1],
      [-c.r * 0.2, c.r * 0.5, 1.7],
    ];
    for (const [x, z, r] of P) {
      c.flood(0.42, r, 1.3, x, z);
      const life = ['anemone', 'tubes', 'branch', 'fan', 'anemone', 'anemone'];
      for (let i = 0; i < 7; i++) {
        const a = c.rnd(TAU),
          d = r * sqrt(c.rnd()) * 0.95;
        c.place(c.pick(life), x + sin(a) * d, z + cos(a) * d, { s: c.rnd(0.7, 1.5), yaw: c.rnd(TAU), lean: c.rnd(-0.1, 0.1), solid: false });
      }
      c.light([x, 0.5, z], [0.25, 0.9, 0.85], 4.5);
    }
    c.focus(P[0][0], P[0][1]);
    c.cluster(P[0][0] + 2.4, P[0][1] + 1.9, { n: [1, 2, 3] });
    if (c.rest) c.beacon(-c.r * 0.05, -c.r * 0.08);
    c.pave(sin(c.in.yaw) * c.r, cos(c.in.yaw) * c.r, 0, 0, 1.2);
    if (c.out) c.pave(0, 0, sin(c.out.yaw) * c.r, cos(c.out.yaw) * c.r, 1.2);
  },
});

Rooms.add('shoal.markers', {
  name: 'The Markers',
  region: 'shoal',
  kind: 'quiet',
  r: [10, 12],
  outline: 'court',
  exits: [1, 2],
  level: [0.18, 1.6],
  foes: [0, 1],
  dress: { path: false },
  // the ones who got this far. The stones are paving, stood on end by the ones who got a little farther
  build(c) {
    const s = c.chance(0.5) ? 1 : -1;
    let k = 0;
    for (let row = 0; row < 5; row++)
      for (let i = -3; i <= 3; i++) {
        const x = i * 2.0 + c.rnd(-0.2, 0.2) + (row % 2) * 0.5,
          z = -c.r * 0.55 + row * 2.5 + c.rnd(-0.25, 0.25);
        if (abs(x - s * 0.6) < 1.5 || hypot(x, z) > c.r * 0.86 || c.inWay(x, z, 0.3) || c.chance(0.13)) continue;
        c.place(c.pick(['slab0', 'slab2']), x, z, {
          s: c.rnd(0.85, 1.1),
          yaw: c.rnd(-0.12, 0.12),
          lean: PI / 2 + c.rnd(-0.14, 0.14),
          roll: c.rnd(-0.1, 0.1),
          y: 0.38,
          sink: 0,
          solid: [[0, 0, 0.4]],
          role: 'own',
        });
        if (c.chance(0.22)) c.place('candles', x + c.rnd(-0.3, 0.3), z - 0.55, { s: c.rnd(0.6, 0.9), yaw: c.rnd(TAU), y: 0.02 });
        else if (c.chance(0.1)) c.place('bones', x, z - 0.7, { yaw: c.rnd(TAU), s: 0.9, y: 0.01 });
        k++;
      }
    c.landmark('saint', s * 0.6, c.r * 0.5, { s: 1.25, lean: 0.05 });
    // the last one is not finished
    c.place('slab1', -s * 3.4, c.r * 0.44, { yaw: 0.7, y: 0.03, s: 1.1 });
    c.sign('*', -s * 3.4, c.r * 0.3, 0);
    if (c.rest) c.beacon(-s * 2.6, -c.r * 0.72);
    c.pave(sin(c.in.yaw) * c.r, cos(c.in.yaw) * c.r, s * 0.6, c.r * 0.4, 0.75);
    c.foes(0, c.r * 0.3, 3);
  },
});

// ───── the fixed places
Rooms.add('shoal.past', {
  name: 'Beyond the Jaw',
  region: 'shoal',
  kind: 'gate',
  anchor: true,
  r: 13,
  outline: 'blob',
  level: [2.4, 2.6],
  dress: { hang: 0, lamp: false, wall: 0.7 },
  // up out of the arena, past the jaw, and the first sight of how far it goes on
  build(c) {
    const v = c.out ? c.out.yaw : 0;
    if (c.wide) {
      // In open country it is a bare table high over the shallows, and her bones stand where they belong (forms_shoal.js). Nothing on it takes from the view
      const X = (a, d) => [sin(v + a) * d, cos(v + a) * d];
      for (const s of [-1, 1]) c.place('saint', sin(v) * c.r * 0.8 + cos(v) * s * 5.6, cos(v) * c.r * 0.8 - sin(v) * s * 5.6, { yaw: v + PI - s * 0.7, s: 1.05 });
      c.beacon(...X(-0.95, 3.35)); // a few steps before whoever comes to himself here (G.followCurrent)
      c.sign('shoal.past', ...X(0.62, c.r * 0.5), v + PI);
      c.place('ship', ...X(0.5, 58), { s: 1.9, y: 27, yaw: v + 1.3, lean: 0.12, air: true, solid: false });
      c.place('ship', ...X(-0.62, 74), { s: 1.6, y: 30, yaw: v - 0.7, roll: 0.1, air: true, solid: false });
      c.pave(sin(c.in.yaw) * c.r, cos(c.in.yaw) * c.r, 0, 0, 1.7);
      c.pave(0, 0, sin(v) * c.r, cos(v) * c.r, 2);
      c.clear(0, 0, 4);
      return;
    }
    c.open(v + 0.75, 1.5);
    c.open(v - 0.85, 1.3);
    c.floor(-0.5, 4.5, 2.4, sin(v) * c.r * 0.62, cos(v) * c.r * 0.62);
    // one rib of the great one lies here, thrown clear, and the road goes under it
    c.landmark('ribA', sin(v + 0.42) * c.r * 0.62, cos(v + 0.42) * c.r * 0.62, { s: 0.6, yaw: v + 0.12, sink: 0.5, solid: [[0.9, 0, 1.45]] });
    c.place('ribC', sin(v - 0.62) * c.r * 0.7, cos(v - 0.62) * c.r * 0.7, { s: 0.6, yaw: v + PI + 0.1, sink: 0.5, solid: [[0.9, 0, 1.45]] });
    for (const s of [-1, 1])
      c.place('saint', sin(v) * c.r * 0.8 + cos(v) * s * 3.5, cos(v) * c.r * 0.8 - sin(v) * s * 3.5, { yaw: v + PI - s * 0.5, s: 1.2 });
    // the fleet, seen from under
    c.place('ship', sin(v + 0.3) * 40, cos(v + 0.3) * 40, { s: 1.7, y: 33, yaw: v + 1.3, lean: 0.1, air: true, solid: false });
    c.place('ship', sin(v - 0.45) * 52, cos(v - 0.45) * 52, { s: 1.5, y: 34, yaw: v - 0.7, roll: 0.1, air: true, solid: false });
    c.beacon(sin(v + PI + 0.75) * c.r * 0.42, cos(v + PI + 0.75) * c.r * 0.42);
    c.pave(sin(c.in.yaw) * c.r, cos(c.in.yaw) * c.r, 0, 0, 1.7);
    c.pave(0, 0, sin(v) * c.r, cos(v) * c.r, 2.2);
    c.clear(0, 0, 3);
    c.sign('shoal.past', sin(v) * c.r * 0.5 + cos(v) * 2.4, cos(v) * c.r * 0.5 - sin(v) * 2.4, v + PI);
  },
});

Rooms.add('shoal.hull', {
  name: 'The Upturned Hull',
  region: 'shoal',
  kind: 'refuge',
  anchor: true,
  r: 12.5,
  outline: 'blob',
  level: [0.32, 0.6],
  dress: { hang: 0, wall: 1 },
  // a boat turned over on the sand, the way you keep one for the winter. Wick lives under it
  build(c) {
    // to one side of the road, broadside on, on whichever side the ways leave free
    const free = q => min(...c.exits.map(e => abs(wrapA(c.in.yaw + PI + q * 1.4 - e.yaw)))),
      s = free(1) > free(-1) ? 1 : -1,
      a = c.in.yaw + PI + s * 1.4,
      x = sin(a) * c.r * 0.6,
      z = cos(a) * c.r * 0.6,
      yaw = a + PI / 2 + s * 0.2; // the wound faces the road
    c.shut(a, 2.6);
    c.floor(0.18, 6, 2.5, x, z);
    c.landmark('ship', x, z, {
      s: 0.92,
      yaw,
      y: -0.12,
      air: false,
      sink: 0,
      solid: [-7, -5, -3, -1, 1, 3, 5, 7].map(q => [0, q, 2.05 - abs(q) * 0.08]),
    });
    // the wound in her side is the door, and there is a light in it
    const wx = x + cos(yaw) * 2.6 + sin(yaw) * 2.0,
      wz = z - sin(yaw) * 2.6 + cos(yaw) * 2.0;
    c.light([wx, 1.1, wz], [2.6, 1.3, 0.5], 7);
    c.flame(wx - cos(yaw) * 0.7, 0.9, wz + sin(yaw) * 0.7, 0.16);
    c.npc('wick', wx + cos(yaw) * 0.9, wz - sin(yaw) * 0.9, yaw + PI / 2);
    c.focus(wx, wz);
    for (let i = 0; i < 6; i++) c.place('candles', wx + c.rnd(-1.6, 1.6), wz + c.rnd(-1.6, 1.6), { s: c.rnd(0.7, 1.1), yaw: c.rnd(TAU), y: 0.02 });
    c.beacon(sin(c.in.yaw) * c.r * 0.12, cos(c.in.yaw) * c.r * 0.12);
    // her anchor, for a doorstep; and a garden
    c.place('anchor', wx + cos(yaw) * 3.2 + sin(yaw) * 2.4, wz - sin(yaw) * 3.2 + cos(yaw) * 2.4, {
      s: 0.75,
      yaw: yaw + 0.7,
      lean: PI / 2 - 0.12,
      y: 0.25,
      sink: 0,
      solid: [
        [0, 0.9, 0.6],
        [0, 2.2, 0.6],
      ],
    });
    c.flood(0.35, 2.2, 1.2, -x * 0.55, -z * 0.55 + 1);
    for (let i = 0; i < 9; i++)
      c.place(c.pick(['anemone', 'fan', 'branch', 'tubes']), -x * 0.55 + c.rnd(-2, 2), -z * 0.55 + 1 + c.rnd(-2, 2), {
        s: c.rnd(0.7, 1.3),
        yaw: c.rnd(TAU),
        solid: false,
      });
    c.pave(sin(c.in.yaw) * c.r, cos(c.in.yaw) * c.r, wx, wz, 1.3);
    if (c.out) c.pave(wx * 0.6, wz * 0.6, sin(c.out.yaw) * c.r, cos(c.out.yaw) * c.r, 1.3);
  },
});

Rooms.add('shoal.stair', {
  name: 'The Sounding Stair',
  region: 'shoal',
  kind: 'gate',
  anchor: true,
  r: 17,
  outline: 'round',
  level: [0.5, 0.5],
  dress: { hang: 0, wall: 0.8, path: true },
  // where the sounders let the line go: four doors round a well, and which one you go through is up to you. The fourth is warm to the touch
  build(c) {
    const f = c.in.yaw + PI;
    c.focus(0, 0);
    c.floor(-1.1, 5.2, 2.6);
    c.flood(0.5, 3.1, 1.6);
    c.place('anchor', 0, 0, { s: 1.5, lean: 0.1, sink: 0.3, solid: [[0, 0, 1.2]] });
    c.strand('link', [0.1, 6.8, 0.4], [0, 43, 1.5], { s: 1.6, sag: 0.0 });
    ['parish', 'kelp', 'home', 'vents'].forEach((to, i) => {
      const a = f + (i - 1) * 0.98,
        x = sin(a) * c.r * 0.9,
        z = cos(a) * c.r * 0.9;
      c.floor(0.5, 3.4, 1.6, x, z);
      c.place('portal', x, z, {
        yaw: a,
        s: 1,
        sink: 0.12,
        solid: [
          [-4.7, 0, 1.5],
          [4.7, 0, 1.5],
          [-3.5, 0, 0.6],
          [3.5, 0, 0.6],
        ],
      });
      for (const s of [-1, 1])
        c.place('saint', x - sin(a) * 2.6 + cos(a) * s * 4.0, z - cos(a) * 2.6 - sin(a) * s * 4.0, { yaw: a + PI - s * 0.4, s: 1.15 });
      c.pave(x * 0.42, z * 0.42, x, z, 1.8);
      // Stand a few paces inside each arch. Crossing is always deliberate.
      c.trigger(x * 0.77, z * 0.77, 4, 'to_' + to);
      c.sound('gate_' + to, x, 2, z);
      // the works show through the fourth arch
      if (to === 'vents') {
        c.light([x * 1.08, 1.5, z * 1.08], [2.6, 0.72, 0.14], 8);
        for (const s of [-1, 1]) c.flame(x + cos(a) * s * 2.5, 0.12, z - sin(a) * s * 2.5, 0.12);
      }
    });
    c.paveRing(0, 0, 5.4, 8.6);
    c.beacon(sin(c.in.yaw + 0.45) * c.r * 0.62, cos(c.in.yaw + 0.45) * c.r * 0.62);
    c.pave(sin(c.in.yaw) * c.r, cos(c.in.yaw) * c.r, sin(c.in.yaw) * 6, cos(c.in.yaw) * 6, 1.8);
  },
});

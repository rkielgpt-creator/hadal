// Places made by the current. Where the roads leave the most open space,
// set a view of the sea or a landmark for the approaching traveller.
function leeOf(c) {
  const a = [c.in, ...c.exits].map(e => e.yaw).sort((x, y) => x - y);
  let gap = 0, at = 0;
  for (let i = 0; i < a.length; i++) {
    const arc = (i ? a[i] : a[0] + TAU) - (i ? a[i - 1] : a[a.length - 1]);
    if (arc > gap) {
      gap = arc;
      at = a[i] - arc / 2;
    }
  }
  return at + c.rnd(-0.07, 0.07);
}

// Follow the vertebrae around the rim or take the shorter way across the pool.
Rooms.add('shoal.sound', {
  region: 'shoal', kind: 'fight', name: 'The Whale Fall',
  r: [13, 15], level: [0.06, 0.23], outline: 'round', foes: [3, 5], exits: [1, 3],
  build(c) {
    const a = leeOf(c), d = c.r * 0.55;
    c.open(a, 2.3);
    c.flood(0.24, d - 3, 2.6);
    c.paveRing(0, 0, d - 1.75, d + 0.65);
    for (let i = -4; i <= 4; i++) {
      const t = a + 0.34 * i, r = d + 1.6 + c.rnd(-0.4, 0.4);
      const x = r * sin(t), z = r * cos(t);
      if (c.inWay(x, z, 1.65)) continue;
      c.place('vertebra', x, z, { yaw: t + PI / 2, s: 0.86 - abs(i) * 0.09, sink: 0.21, roll: 0.1 * i });
      c.place(c.pick(['anemone', 'fan', 'branch']), x * 0.87, z * 0.87, { yaw: t, s: c.rnd(0.55, 1.2), solid: false });
    }
    c.focus(d * sin(a), d * cos(a));
    c.nacre(42, 0, 0);
    c.light([0, 0.6, 0], [0.21, 0.86, 1.1], 6);
    c.foes(0, 1.2, d);
  },
});

// The votives get smaller towards the water. The last one still burns.
Rooms.add('shoal.watch', {
  region: 'shoal', kind: 'treasure', name: 'The Night Watch',
  r: [9, 11], exits: [0, 1], level: [0.2, 1.1], foes: [0, 0], dress: { hang: 0 },
  build(c) {
    const a = leeOf(c), u = sin(a), v = cos(a), x = u * 4, z = v * 4;
    c.disc(x, z, 5);
    c.floor(0.58, 2.2, 2.6, x, z);
    c.open(a, 1.9);
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) {
      const d = i * 2 - 1.8, w = s * (2.9 - 0.28 * i), px = d * u + w * v, pz = d * v - w * u;
      if (c.inWay(px, pz, 0.55)) continue;
      c.place(i ? 'candles' : 'saint', px, pz, { s: 1.15 - i * 0.1, yaw: a - s * PI / 2 });
    }
    c.pave(0, 0, x, z, 1.45);
    c.focus(x, z);
    c.item('*', x, z);
    c.flame(x + u, 0.5, z + v, 0.18);
    c.light([x, 1.4, z], [2.6, 1.4, 0.42], 5.5);
  },
});

// The aisle is a tidal cut. Two raised stone banks and two low crossings.
Rooms.add('parish.aisle', {
  region: 'parish', kind: 'fight', name: 'Low Mass',
  r: [13, 15], exits: [1, 3], outline: 'round', level: [0.02, 0.24], foes: [4, 6],
  build(c) {
    const a = c.in.yaw + PI, u = sin(a), v = cos(a), n = c.int(3, 5);
    c.flood(0.18, 3.1, 2.4);
    for (const s of [-1, 1]) {
      c.terrace(0.54, v * s * 6, -u * s * 6, 2.2, 6, a, 2.5);
      for (let i = 0; i < n; i++) {
        const t = (i - (n - 1) / 2) * 2.65, w = 5.7 * s, x = t * u + w * v, z = t * v - w * u;
        if (!c.inWay(x, z, 1.4)) c.place('par_pew', x, z, { s: 0.88, yaw: a + c.rnd(-0.17, 0.17) });
      }
      const x = s * v * 3.4, z = -s * u * 3.4;
      c.place('par_lamp', x, z, { yaw: a - s * PI / 2 });
      c.pave(-8 * v + s * u * 7, 8 * u + s * v * 7, 8 * v + s * u * 7, -8 * u + s * v * 7, 1.1);
    }
    c.focus(0, 0);
    c.foes(0, 0, 7.5);
  },
});

// An unclaimed offering lies on the stone landing below a broken rose window.
Rooms.add('parish.rose', {
  region: 'parish', kind: 'treasure', name: 'The Widow’s Mite',
  r: [9.5, 11.5], exits: [0, 1], foes: [0, 0], dress: { hang: 0 },
  build(c) {
    const a = leeOf(c), u = sin(a), v = cos(a);
    c.shut(a, 2.5);
    c.landmark('par_rose', u * 7, v * 7, { yaw: a + PI, s: 0.95, solid: false });
    c.floor(0.5, 2.5, 2.5, u * 4.6, v * 4.6);
    for (const s of [-1, 1]) {
      const w = s * 2.3;
      c.place('par_votive', 4 * u + w * v, 4 * v - w * u, { yaw: a + PI - 0.4 * s });
      c.place('par_candles', 2 * u + w * v, 2 * v - w * u, { yaw: c.rnd(TAU) });
    }
    c.light([4 * u, 2.3, 4 * v], [1.9, 0.88, 0.32], 7);
    c.pave(c.in.x, c.in.z, 4 * u, 4 * v, 1.2);
    c.item('*', 3.6 * u, 3.6 * v);
  },
});

// One boat hangs over each of its old moorings. Follow either bank.
Rooms.add('kelp.reel', {
  region: 'kelp', kind: 'vista', name: 'The Turning Pool',
  r: [14, 16], level: [0.26, 0.8], outline: 'round', exits: [1, 3], foes: [0, 0],
  build(c) {
    const a = leeOf(c), r = c.r * 0.59;
    c.open(a, 2.8);
    c.hole(0, 0, 3.3);
    c.paveRing(0, 0, 5.5, 7.4);
    for (let i = 0; i < 3; i++) {
      const t = a + i * TAU / 3, x = r * sin(t), z = r * cos(t);
      c.floor(0.56, 2.3, 2.8, x, z);
      c.place('kel_coracle', x, z, { yaw: t + PI / 2, air: true, solid: false, y: 4 + i * 1.5 });
      Kelp.lamp(c, x, z, 3.2 + i * 1.5);
      Kelp.tuft(c, x * 1.16, z * 1.16);
    }
    c.focus(r * sin(a), r * cos(a));
    c.nacre(64, r * sin(a), r * cos(a));
  },
});

Rooms.add('kelp.shears', {
  region: 'kelp', kind: 'fight', name: 'The Cutting Beds',
  r: [13, 16], level: [0.23, 1.9], exits: [1, 3], foes: [4, 6],
  build(c) {
    const hand = c.pick([-1, 1]), a = c.in.yaw + PI + hand * 0.32;
    for (const s of [-1, 1]) {
      const t = a + s * 0.47, u = sin(t), v = cos(t);
      const x = s * (v * 5 + u * 2.4), z = s * (-u * 5 + v * 2.4);
      c.terrace(0.34, x, z, 1.6, 4.7, t, 2);
      for (let i = -1; i <= 1; i++) {
        const px = x + u * i * 3, pz = z + v * i * 3;
        if (c.inWay(px, pz, 1.35)) continue;
        c.place('kel_stump', px, pz, { s: c.rnd(0.72, 1.04), yaw: c.rnd(TAU) });
        Kelp.tuft(c, px + s * v, pz - s * u, 4, 0.85);
      }
      Kelp.lamp(c, x, z, 3.8);
    }
    c.pave(c.in.x, c.in.z, 0, 0, 1.5);
    c.foes(0, 0, 7);
  },
});


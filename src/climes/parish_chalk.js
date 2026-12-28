// ───────────────────────── the Thousand Doors: white cliffs in broad daylight, and in them a door for everybody who ever lived here. Most have a light behind them. Nobody has ever seen one opened ─────────────────────────
{
  const LAMP = [2.2, 1.35, 0.55], P = Places('parish', 'parish.chalk');
  Climes.add('parish.chalk', {
    region: 'parish',
    name: 'The Thousand Doors',
    packs: ['clm_chalk'],
    folk: { plank: 1.4, stone: 3, rope: 0.5, hull: 0.5, iron: 0.2 },
    foes: { vigil: 2.4, mourner: 1.7, widow: 1.6, chorister: 1.6, fencer: 0.5, gleaner: 0, caulker: 0, topman: 0.3 }, // a light for every door, and those who carried people out of them
    dust: [1.2, 1.17, 1.08],
    fits: q => (q.hi > 5 ? 1.7 : 0.7),
    forms: { gorge: 2, shelves: 1.8, stack: 1.6, ridge: 1.5, viaduct: 1.1, sink: 1.1, warren: 0.25, open: 0.7, bowl: 1.1, skerries: 0.5 },
    relief(F, R) {
      // high tables with sheer sides: walls for doors
      const y = F.lo;
      for (let i = R.int(4, 6); i > 0; i--) {
        const b = R.rnd(TAU), d = R.rnd(18, 48);
        const o = F.blob(sin(b) * d, cos(b) * d, R.rnd(4, 9), { a: R.rnd(1, 2), yaw: R.rnd(TAU), wob: 0.2 }), h = R.pick([4.5, 6, 7.5, 9]) + R.rnd(0, 0.5);
        if (!F.seen(...F.world(sin(b) * d, cos(b) * d))) F.level(o, y + h, { m: 1, run: 1.2 });
      }
    },
    bare: ['hang', 'gate', 'over', 'wall', 'grow', 'floor', 'shore', 'edge', 'bank', 'mid', 'landmark', 'path', 'lamp'],
    kit: [
      { m: 'chk_great', role: [], w: 24, d: 14, h: 24, r: 9, lod: 62, solid: [[0, -3.2, 4.4], [-4.4, -3.6, 4.2], [4.4, -3.6, 4.2], [-7.6, -2.6, 3.4], [7.4, -2.4, 3.2], [-3, 0.6, 1.5], [3, 0.6, 1.5], [0, 0.4, 1.5]] },
      { m: 'chk_needle', role: 'landmark', weight: 0.5, w: 7.6, d: 7.6, h: 17, r: 3.8, lod: 38, solid: [[0, 0, 3.5]] },
      { m: 'chk_arch', role: [], w: 13.6, d: 4, h: 9.4, r: 4, lod: 34, solid: [[-5.2, 0, 1.7], [-3.9, 0, 1.6], [5, 0, 1.5]] },
      { m: 'chk_front', role: ['wall', 'landmark', 'mass'], weight: 0.55, s: [0.95, 1.1], sink: [0.05, 0.15], w: 7.4, d: 2.6, h: 7, r: 3, lod: 26, solid: [[-2.6, 0, 1.2], [-1, 0, 1.1], [1, 0, 1.1], [2.6, 0, 1.2]], every: 6 },
      { m: 'chk_door', role: 'wall', weight: 2, s: [0.95, 1.12], sink: [0.02, 0.1], w: 4.2, d: 2.4, h: 4, r: 1.7, lod: 17, solid: [[-1.2, -0.7, 1.1], [0, -0.7, 1.1], [1.2, -0.7, 1.1]] },
      { m: 'chk_doorb', role: ['wall', 'mass'], weight: 1.7, s: [0.95, 1.12], sink: [0.02, 0.1], w: 3.8, d: 2.4, h: 5.8, r: 1.6, lod: 18, solid: [[-0.9, -0.75, 1.1], [0.9, -0.75, 1.1]] },
      { m: 'chk_doorc', role: ['wall', 'mass'], weight: 1.5, s: [0.95, 1.1], sink: [0.02, 0.1], w: 4.6, d: 2.6, h: 5.4, r: 1.8, lod: 18, solid: [[-1.3, -0.8, 1.15], [0, -0.8, 1.15], [1.3, -0.8, 1.15], [1.05, 1.2, 0.5]] },
      { m: 'chk_fallen', role: ['bank', 'mid'], weight: 0.5, s: [0.9, 1.15], w: 4, d: 2.6, h: 2.8, r: 1.6, lod: 15, solid: [[-1.1, -0.4, 1.1], [0.2, -0.4, 1.2], [1.2, -0.4, 1]], every: 5 },
      { m: 'chk_frame', role: 'mid', weight: 0.5, w: 1.6, d: 1.2, h: 2.9, r: 0.8, lod: 13, solid: [[-0.45, 0, 0.3], [0, 0, 0.3], [0.45, 0, 0.3]], every: 5 },
      { m: 'chk_tor', role: ['mass', 'wall'], weight: 1, s: [0.75, 1.5], sink: [0.1, 0.35], lean: 4, yaw: 'any', w: 6.8, d: 4.7, h: 4.2, r: 2.98, lod: 26, solid: [[-0.48, 0.36, 2.1], [2.04, 0.72, 1.62]] },
      { m: 'chk_rock', role: ['bank', 'mid', 'wall'], weight: 1.6, s: [0.6, 1.6], sink: [0.1, 0.3], lean: 8, yaw: 'any', w: 2.5, d: 1.8, h: 1.6, r: 1.22, lod: 13, solid: [[-0.48, -0.24, 0.9], [0.12, -0.24, 0.9]] },
      { m: 'chk_rockb', role: ['bank', 'wall', 'mass'], weight: 1.2, s: [0.7, 1.6], sink: [0.1, 0.3], lean: 8, yaw: 'any', w: 1.9, d: 1.6, h: 2.3, r: 1.02, lod: 13, solid: [[0.12, 0.12, 0.66], [0.36, 0.24, 0.66]] },
      { m: 'chk_flints', role: ['floor', 'shore', 'bank'], weight: 1, s: [0.8, 1.6], w: 0.9, d: 0.9, h: 0.18, r: 0.35, lod: 8, far: 30 },
      { m: 'chk_boots', role: [], weight: 0.4, w: 1.2, d: 0.6, h: 0.5, r: 0.45, lod: 7, far: 26, every: 5 },
      { m: 'chk_wash', role: 'mid', weight: 0.7, w: 6.6, d: 0.7, h: 2.4, r: 3, sway: { loose: 0, spin: 0 }, lod: 13, solid: [[-3.1, 0, 0.16], [3.1, 0, 0.16]], every: 4 },
      { m: 'chk_lamp', role: 'lamp', s: [0.95, 1.1], lean: 2, r: 0.35, w: 0.5, d: 0.8, h: 2.1, lod: 12, falls: 0.05, col: LAMP, flames: [[0, 1.66, 0.45, 0.13]], solid: [[0, 0, 0.24]] },
      { m: 'chk_slab', role: 'path', weight: 1, s: [0.85, 1.25], lift: -0.02, lod: 9, far: 44 },
    ],
    made: { wood: 'chk_wash chk_frame chk_boots' },
    wilds: { giants: { chk_needle: 1, chk_arch: 0.7 }, scale: { chk_needle: [0.85, 1.3], chk_arch: [0.85, 1.2] }, lamps: 14, foot: 0.72, grove: 0.26, grow: 0, bank: 0.4, open: 0.3, brink: 0.25, court: 0.8, most: 12 },
    folk: { plank: 2, stone: 3, rope: 0.4 },
    terrain: {
      floor: { amp: 0.14, freq: 0.1, wet: 0.12 },
      wall: { rough: 0.75 },
      mat: 36, matScale: 0.4, rock: 'plaster', tread: 'stone',
      coat: { m: 'shingle', s: 0.75, much: 0.3, drift: 1, hues: [['#1d2024', 0.35], ['#7d7f72', 0.6], ['#b8b5a4', 0.7], ['#e2ded0', 0.7]] },
      tint: { floor: ['#6f7a4a', '#c9c5b0'], wet: '#5b6353', rock: ['#a8a596', '#ece8da'], growth: '#6c7d48' },
    },
    undergrowth: [
      { kind: 'turf', n: 9, patch: [0.08, -0.22, 0.2], zone: [0.5, 1, 1], foot: 0.3, y: [0.1, 40], s: [0.7, 1.4], low: 0.6 },
      { kind: 'thrift', n: 2.6, patch: [0.17, 0.05, 0.4], zone: [0.5, 1, 1.2], foot: 0.7, y: [0.1, 40], s: [0.9, 1.7], low: 0.8, keep: 2 },
      { kind: 'mussels', n: 1.6, patch: [0.4, 0.1, 0.4], zone: [0.3, 1, 1.2], foot: 1.8, y: [-0.1, 0.8], s: [0.9, 1.6], keep: 1.4 },
    ],
    look: {
      L: [0.52, 0.7, 0.42],
      LC: [2.8, 3.9, 3.3],
      shaft: [1.05, 1.03, 0.92],
      god: 0.65,
      fogA: [0.01, 0.019, 0.021], // broad daylight
      fogB: [0.055, 0.098, 0.088],
      haze: [0.012, 0.022, 0.03, 0.2, 0.028, 0.052, 0.052, 0.28, 0.055, 0.082, 0.07, 0.34],
      fogD: 0.0102,
      mist: [0.34, 1.7, 0.42],
      high: 0.5,
      ambU: [0.6, 0.9, 0.85],
      ambD: [0.5, 0.62, 0.5],
      ambS: [0.4, 0.62, 0.75],
      ringC: [0.9, 1, 0.9],
      exp: 0.98,
      key: [38, 11],
      sat: 1.02,
      con: 0.6,
      tintS: [-0.004, 0.004, 0.009],
      tintH: [0.012, 0.007, -0.006],
      silt: [0.2, 0.2, 0.175],
      dust: [0.4, 0.39, 0.34],
      bornC: [1, 0.86, 0.55],
      bornD: [0.45, 0.5, 0.45],
      sway: [0.9, 1.1],
      canopy: 0,
      nets: 0.4,
      wet: 0.32,
      motes: 0.5,
      rain: 0.55,
      spores: 0.15,
      airC: { rain: [[0.3, 0.34, 0.34], [0.3, 0.34, 0.34]], motes: [[0.8, 0.85, 0.75], [1, 0.9, 0.65]] },
    },
  });
  P.sight('The Door for Somebody Else', { m: 'chk_great', front: 1, y: -0.35, h: 23, light: { h: 7, c: LAMP, s: 3 }, off: 6, lamp: 'chk_lamp', round: ['chk_flints', 'chk_boots', 'chk_door'], n: 5, says: 'parish.chalk.sight' });
  // ── doors to the top, and nobody has carried the stair any farther
  Rooms.add('parish.chalk.needle', {
    region: 'parish', clime: 'parish.chalk', kind: 'vista', name: 'The Address', r: [12, 15], set: 'open', foes: [0, 2],
    build(c) {
      c.landmark('chk_needle', 0, 1.5, { yaw: atan2(c.in.x, c.in.z - 1.5) });
      for (const q of [-1, 1]) { const a = c.in.yaw + q * 0.55; c.place('chk_lamp', sin(a) * c.r * 0.62, cos(a) * c.r * 0.62, { yaw: a + PI }); }
      c.scatter('chk_flints', 6, 0, 0, c.r * 0.8, { solid: false });
      if (c.chance(0.6)) c.nacre(c.int(10, 30), 0.4, 6.4);
      c.foes(0, -c.r * 0.45, c.r * 0.4);
    },
  });
  // ── a yard with doors on three sides
  Rooms.add('parish.chalk.yard', {
    region: 'parish', clime: 'parish.chalk', kind: 'fight', name: 'The Common Step', r: [12, 15], foes: [3, 5],
    build(c) {
      const R = c.r, far = c.in.yaw + PI, n = 7, l = ['chk_door', 'chk_doorb', 'chk_doorc', 'chk_door', 'chk_doorb', 'chk_front', 'chk_doorc'];
      for (let i = 0; i < n; i++) {
        const a = far + (i - 3) * 0.52, d = R * 0.98;
        if (!c.clearOf(a, 0.34)) continue;
        c.place(i === 3 ? 'chk_front' : l[(i + (c.node.seed % 7)) % 5], sin(a) * d, cos(a) * d, { yaw: a + PI, s: c.rnd(0.97, 1.08), role: i === 3 ? 'landmark' : 'own' });
        if (i % 3 === 1) c.place('chk_boots', sin(a) * (d - 1.9), cos(a) * (d - 1.9), { yaw: a + PI, solid: false });
      }
      c.focus(sin(far) * R * 0.8, cos(far) * R * 0.8);
      const b = c.rnd(TAU);
      c.place('chk_wash', sin(b) * 2.4, cos(b) * 2.4, { yaw: b, s: 1.02 });
      c.foes(0, 0, R * 0.55);
    },
  });
  Rooms.add('parish.chalk.chapel', {
    region: 'parish', clime: 'parish.chalk', kind: 'quiet', name: 'Saint Threshold', r: [10, 13], foes: [0, 2],
    build(c) {
      const a = Math.abs(wrapA(c.in.yaw + PI)) > 9 ? 0 : c.in.yaw + PI, d = c.r * 0.72;
      let b = a;
      for (let i = 0; i < 16 && !c.clearOf(b, 0.5); i++) b = a + (i & 1 ? 1 : -1) * Math.ceil(i / 2) * 0.22;
      c.landmark('chk_front', sin(b) * d, cos(b) * d, { yaw: b + PI, s: 1.12 });
      for (const q of [-1, 1]) c.place('chk_lamp', sin(b) * (d - 3.6) + cos(b) * q * 2.6, cos(b) * (d - 3.6) - sin(b) * q * 2.6, { yaw: b + PI });
      c.sign('*', sin(b) * (d - 2.6), cos(b) * (d - 2.6), b);
      if (c.chance(0.6)) c.nacre(c.int(14, 36), sin(b) * (d - 2.1), cos(b) * (d - 2.1));
      c.foes(0, 0, c.r * 0.5);
    },
  });
  // ── it stands in the open, and there is a light under it on both sides
  Rooms.add('parish.chalk.alone', {
    region: 'parish', clime: 'parish.chalk', kind: 'treasure', name: 'The Door Outside', r: [9, 12], set: 'open', foes: [2, 5],
    build(c) {
      c.floor(0.7, 3, 3);
      const a = c.in.yaw;
      c.landmark('chk_frame', 0, 0, { yaw: a, s: 1.12 });
      c.place('chk_boots', sin(a) * 1.15, cos(a) * 1.15, { yaw: a, solid: false });
      c.nacre(c.int(40, 90), -sin(a) * 1.5, -cos(a) * 1.5);
      c.light([-sin(a) * 1.2, 1, -cos(a) * 1.2], [1.5, 0.95, 0.4], 5);
      for (let i = 0; i < 4; i++) { const b = i * 1.57 + 0.8, d = c.r * 0.75; if (!c.inWay(sin(b) * d, cos(b) * d, 0.8)) c.place(c.pick(['chk_rock', 'chk_rockb']), sin(b) * d, cos(b) * d, { yaw: c.rnd(TAU), s: c.rnd(0.7, 1.1) }); }
      c.foes(-sin(a) * 3, -cos(a) * 3, c.r * 0.45);
    },
  });
  // ── spots
  Rooms.add('parish.chalk.mat', {
    region: 'parish', clime: 'parish.chalk', kind: 'spot', name: '', r: [4, 10], weight: 1.5, foes: [0, 2],
    build(c) {
      const l = c.lie(), a = l.rise > 1.5 ? l.high : c.in.yaw + PI, d = c.r * 0.72;
      if (!c.inWay(sin(a) * d, cos(a) * d, 1.6)) c.place(c.pick(['chk_door', 'chk_doorb', 'chk_doorc']), sin(a) * d, cos(a) * d, { yaw: a + PI });
      c.place('chk_boots', sin(a) * (d - 1.6) + 0.5, cos(a) * (d - 1.6), { yaw: a + PI, solid: false });
      c.focus(sin(a) * d, cos(a) * d);
      if (c.chance(0.45)) c.sign('*', sin(a) * (d - 2), cos(a) * (d - 2), a);
      if (c.chance(0.45)) c.nacre(c.int(8, 24), sin(a) * (d - 1.8) - 0.6, cos(a) * (d - 1.8));
      c.foes(0, 0, c.r * 0.5);
    },
  });
  Rooms.add('parish.chalk.linen', {
    region: 'parish', clime: 'parish.chalk', kind: 'spot', name: '', r: [4.5, 10], weight: 1.2, foes: [0, 2.4],
    build(c) {
      const a = c.rnd(TAU);
      for (let i = 0; i < (c.r > 6.5 ? 2 : 1); i++) c.place('chk_wash', sin(a) * (i * 2.4 - 0.8), cos(a) * (i * 2.4 - 0.8), { yaw: a + c.rnd(-0.1, 0.1), s: c.rnd(0.92, 1.05) });
      c.focus(0, 0);
      if (c.chance(0.4)) c.nacre(c.int(8, 24), sin(a) * -2, cos(a) * -2);
      c.foes(0, 0, c.r * 0.6);
    },
  });
  Rooms.add('parish.chalk.fallen', {
    region: 'parish', clime: 'parish.chalk', kind: 'spot', name: '', r: [4, 9], weight: 0.9, foes: [0.4, 3],
    build(c) {
      c.landmark('chk_fallen', 0, 0.4, { yaw: c.rnd(TAU), s: 1.1 });
      c.scatter(c.pick(['chk_rock', 'chk_flints']), 3, 0, 0, c.r * 0.8, {});
      if (c.chance(0.5)) c.nacre(c.int(12, 34), 0.4, 2.4);
      c.foes(0, 0, c.r * 0.6);
    },
  });
}

// ───────────────────────── the Bell Quarry: green ore in square steps under golden dust. The first bells were not cast, they were found here in the rock and cut out ─────────────────────────
{
  const WICK = [2.3, 1.3, 0.45], P = Places('vents', 'vents.quarry');
  Climes.add('vents.quarry', {
    region: 'vents',
    name: 'The Bell Quarry',
    packs: ['clm_quarry'],
    folk: { plank: 1, stone: 2.8, rope: 0.5, hull: 0.1, iron: 1.6 },
    foes: { penitent: 3.8, gleaner: 1.5, hollow: 1.6, caulker: 1.2, mourner: 1.2, chorister: 1.2, buoyman: 0, topman: 0 }, // those who cut the bells, and never set anything down
    dust: [1.1, 1.1, 0.8],
    fits: q => (q.hi > 4 ? 1.6 : 0.8),
    forms: { sink: 2.2, shelves: 2.2, bowl: 1.8, gorge: 1.4, stack: 1.4, ridge: 0.8, viaduct: 0.8, open: 0.5, warren: 0.3, skerries: 0.2 },
    relief(F, R) {
      // cut in benches, and every corner of them is square
      const a = R.rnd(TAU), y = F.lo;
      for (let i = R.int(2, 4); i > 0; i--) {
        const b = R.rnd(TAU), d = R.rnd(20, 46), x = sin(b) * d, z = cos(b) * d, w = R.rnd(6, 12), l = R.rnd(5, 10), h = R.pick([2, 3]);
        if (F.seen(...F.world(x, z))) continue;
        for (let k = 0; k < 3; k++) F.level(F.block(x + R.rnd(-1, 1) * k, z + R.rnd(-1, 1) * k, w - k * 2.6, l - k * 2.3, a + R.pick([0, PI / 2]), { round: 0.2 }), y + h * (k + 1), { m: 1, run: 1.05 });
      }
    },
    bare: ['hang', 'gate', 'over', 'wall', 'grow', 'floor', 'shore', 'edge', 'bank', 'mid', 'landmark', 'path', 'lamp'],
    kit: [
      { m: 'qry_first', role: [], w: 20, d: 20, h: 45, r: 9, sway: { stiff: 1, loose: 0, spin: 0, hub: 44 }, lod: 66 },
      { m: 'qry_great', role: 'landmark', weight: 0.4, w: 15, d: 14, h: 10.3, r: 6.6, lod: 36, solid: Array.from({ length: 13 }, (_, i) => { const a = 0.3 + (i / 12) * (Math.PI * 2 - 0.6); return [Math.sin(a) * 5.6, Math.cos(a) * 5.6, 1.15]; }) },
      { m: 'qry_niche', role: ['wall', 'landmark', 'mass'], weight: 1.1, s: [0.9, 1.1], sink: [0.05, 0.2], w: 7.4, d: 4, h: 7.6, r: 3, lod: 24, solid: [[-2.7, -0.6, 1.3], [2.7, -0.6, 1.3], [0, -2.6, 1.8]], every: 4 },
      { m: 'qry_crane', role: 'landmark', weight: 0.7, w: 4, d: 8, h: 10.4, r: 2, lod: 32, solid: [[-1.6, -1.2, 0.3], [1.6, -1.2, 0.3], [-1.6, 1.2, 0.3], [1.6, 1.2, 0.3], [0, 0, 1.3]] },
      { m: 'qry_tongues', role: ['wall', 'mid', 'bank', 'mass'], weight: 0.9, s: [0.85, 1.2], w: 3.8, d: 0.9, h: 4, r: 1.5, lod: 16, solid: [[-1.5, 0.2, 0.26], [-0.55, -0.15, 0.28], [0.5, 0.2, 0.26], [1.45, -0.1, 0.28]], every: 3 },
      { m: 'qry_bell', role: ['bank', 'mid'], weight: 1, s: [0.8, 1.5], w: 2.4, d: 2.4, h: 1.75, r: 1.1, lod: 13, solid: [[0, 0, 1.05]] },
      { m: 'qry_bells', role: ['bank', 'mid', 'wall'], weight: 0.9, s: [0.85, 1.25], w: 3, d: 2.6, h: 1.25, r: 1.2, lod: 12, solid: [[0, 0, 0.8], [1.1, 0.35, 0.6], [-0.95, 1, 0.6]], every: 3 },
      { m: 'qry_blocks', role: ['bank', 'mid', 'wall', 'mass'], weight: 1.5, s: [0.85, 1.3], w: 3.4, d: 1.9, h: 2.05, r: 1.4, lod: 14, solid: [[-0.55, 0, 0.8], [0.45, 0, 0.8], [1.7, 0.35, 0.72]] },
      { m: 'qry_block', role: ['bank', 'edge', 'mid'], weight: 1.4, s: [0.7, 1.4], w: 1.9, d: 1.6, h: 0.9, r: 0.85, lod: 11, solid: [[0, 0, 0.72]] },
      { m: 'qry_tor', role: ['mass', 'wall'], weight: 1, s: [0.75, 1.5], sink: [0.1, 0.35], lean: 4, yaw: 'any', w: 5.2, d: 5.3, h: 3.9, r: 2.73, lod: 26, solid: [[-0.24, 0.24, 2.34], [0, 0.6, 2.34]] },
      { m: 'qry_rock', role: ['bank', 'wall', 'shore'], weight: 1.3, s: [0.6, 1.6], sink: [0.1, 0.3], lean: 8, yaw: 'any', w: 2.5, d: 2.2, h: 1.9, r: 1.32, lod: 13, solid: [[-0.36, 0, 0.9], [0.6, 0.24, 0.42]] },
      { m: 'qry_rockb', role: ['bank', 'wall'], weight: 1.2, s: [0.7, 1.7], sink: [0.1, 0.3], lean: 8, yaw: 'any', w: 2.5, d: 2.0, h: 2.3, r: 1.27, lod: 13, solid: [[-0.12, -0.24, 0.9], [-1.44, 0.48, 0.42]] },
      { m: 'qry_sledge', role: 'mid', weight: 0.7, w: 1.7, d: 4.6, h: 1.5, r: 1.4, lod: 13, solid: [[0, -1, 0.75], [0, 0, 0.75], [0, 1, 0.7]], every: 4 },
      { m: 'qry_chips', role: ['floor', 'shore', 'bank'], weight: 1, s: [0.8, 1.7], w: 1, d: 1, h: 0.18, r: 0.35, lod: 8, far: 30 },
      { m: 'qry_lamp', role: 'lamp', s: [0.95, 1.1], lean: 3, r: 0.3, w: 0.5, d: 0.8, h: 2.3, lod: 12, falls: 0.08, col: WICK, flames: [[0, 1.86, 0.42, 0.14]], solid: [[0, 0, 0.24]] },
      { m: 'qry_plate', role: 'path', weight: 1, s: [0.85, 1.25], lift: -0.02, lod: 9, far: 44 },
    ],
    made: { bronze: 'qry_great qry_bell qry_bells qry_sledge', iron: 'qry_tongues qry_lamp', wood: 'qry_crane' },
    heard: { qry_crane: ['ventsHook', 5, 10, 32], qry_bells: ['ventsHook', 1, 16, 46], qry_blocks: ['ventsTick', 1, 8, 26] },
    wilds: { giants: { qry_crane: 1.3, qry_great: 0.8, qry_tongues: 0.6 }, scale: { qry_crane: [0.95, 1.4], qry_great: [0.75, 1.15], qry_tongues: [1.4, 1.9] }, lamps: 14, foot: 0.5, grove: 0.34, grow: 0, bank: 0.42, open: 0.3, brink: 0.28, most: 11 },
    terrain: {
      floor: { amp: 0.1, freq: 0.12, wet: 0.14 },
      wall: { rough: 0.25 },
      mat: 'sand', matScale: 0.5, rock: 'stone',
      coat: { m: 'cinder', s: 0.75, much: 0.4, drift: 1, hues: [['#1c4038', 0.4], ['#458a78', 0.4], ['#8b5a33', 0.42], ['#cdb67f', 0.65]] },
      tint: { floor: ['#5b5136', '#b39c67'], wet: '#26382f', rock: ['#33473a', '#8aa88f'], growth: '#4f7d5e' },
    },
    undergrowth: [
      { kind: 'malachite', n: 6, patch: [0.3, 0.12, 0.46], zone: [0.2, 0.7, 1.2], foot: 1.8, y: [0, 40], s: [0.9, 2.2], low: 0.8, keep: 2 },
      { kind: 'brassgrass', n: 8, patch: [0.13, -0.04, 0.36], zone: [0.4, 1, 1], foot: 0.7, y: [0, 40], s: [0.9, 1.9], low: 0.6 },
    ],
    look: {
      L: [0.56, 0.6, -0.4],
      LC: [4.2, 4, 2.4],
      shaft: [1.15, 0.9, 0.5],
      god: 1.1,
      fogA: [0.016, 0.019, 0.012],
      fogB: [0.105, 0.09, 0.04],
      haze: [0.01, 0.022, 0.016, 0.2, 0.045, 0.046, 0.022, 0.28, 0.11, 0.09, 0.035, 0.34],
      fogD: 0.0115,
      mist: [0.36, 1.9, 0.38],
      low: [0, 0, 0, 0],
      high: 0.5,
      ambU: [0.75, 0.85, 0.7],
      ambD: [0.6, 0.62, 0.42],
      ambS: [0.42, 0.72, 0.5],
      ringC: [1, 0.75, 0.32],
      exp: 1.0,
      key: [31, 10],
      sat: 1.05,
      con: 0.62,
      tintS: [-0.002, 0.005, 0.006],
      tintH: [0.02, 0.01, -0.014],
      silt: [0.17, 0.145, 0.09],
      dust: [0.42, 0.33, 0.18],
      bornC: [1, 0.66, 0.2],
      bornD: [0.2, 0.55, 0.45],
      heat: 0,
      wet: 0.4,
      motes: 1,
      rain: 0.25,
      embers: 0,
      soot: 0,
      bubbles: 0.1,
      airC: { motes: [[1.1, 0.8, 0.3], [0.4, 0.9, 0.7]], rain: [[0.3, 0.27, 0.17], [0.3, 0.27, 0.17]], bubbles: [[0.4, 0.4, 0.3], [0.5, 0.45, 0.3]] },
    },
  });
  P.sight('The One That Was Here First', { m: 'qry_first', air: true, h: 24, light: { h: 9.5, c: WICK, s: 3.4 }, under: true, lamp: 'qry_lamp', round: ['qry_blocks', 'qry_bells', 'qry_sledge'], n: 7, says: 'vents.quarry.sight' });
  // ── they had her free down to the waist. One can go in where they began to hollow her
  Rooms.add('vents.quarry.great', {
    region: 'vents', clime: 'vents.quarry', kind: 'treasure', name: 'The Unrung', r: [13.5, 16], set: 'open', foes: [2, 5],
    build(c) {
      c.landmark('qry_great', 0, 2.5, { yaw: atan2(c.in.x, c.in.z - 2.5) });
      c.nacre(c.int(40, 90), 0, 2.5);
      c.light([0, 1.4, 2.5], [2, 1.1, 0.4], 6);
      for (const q of [-1, 1]) { const a = c.in.yaw + q * 0.6; c.place('qry_lamp', sin(a) * c.r * 0.66, cos(a) * c.r * 0.66, { yaw: a + PI }); }
      c.foes(0, -c.r * 0.5, c.r * 0.45);
    },
  });
  Rooms.add('vents.quarry.crane', {
    region: 'vents', clime: 'vents.quarry', kind: 'fight', name: 'The Long Lift', r: [12, 15], foes: [3, 5],
    build(c) {
      const R = c.r, s = c.pick([-1, 1]);
      c.landmark('qry_crane', s * R * 0.4, R * 0.25, { yaw: s * -1.9 });
      for (let i = 0; i < 6; i++) { const a = i * 1.047 + 0.4, d = R * c.rnd(0.5, 0.78); if (!c.inWay(sin(a) * d, cos(a) * d, 1.2) && hypot(sin(a) * d - s * R * 0.4, cos(a) * d - R * 0.25) > 4) c.place(c.pick(['qry_blocks', 'qry_block', 'qry_bell', 'qry_sledge']), sin(a) * d, cos(a) * d, { yaw: c.rnd(TAU), s: c.rnd(0.9, 1.1) }); }
      c.foes(0, 0, R * 0.55);
    },
  });
  // ── the wall kept the shape of her. It still answers
  Rooms.add('vents.quarry.niche', {
    region: 'vents', clime: 'vents.quarry', kind: 'quiet', name: 'The Shape She Left', r: [10, 13], foes: [0, 2],
    build(c) {
      let b = c.in.yaw + PI;
      for (let i = 0, a = b; i < 16 && !c.clearOf(b, 0.5); i++) b = a + (i & 1 ? 1 : -1) * Math.ceil(i / 2) * 0.22;
      const d = c.r * 0.74;
      c.landmark('qry_niche', sin(b) * d, cos(b) * d, { yaw: b + PI, s: 1.08 });
      c.place('qry_sledge', sin(b + 0.7) * c.r * 0.5, cos(b + 0.7) * c.r * 0.5, { yaw: b + 1.2 });
      c.place('qry_lamp', sin(b - 0.5) * (d - 1.5), cos(b - 0.5) * (d - 1.5), { yaw: b + PI });
      c.sign('*', sin(b) * (d - 2.2), cos(b) * (d - 2.2), b);
      if (c.chance(0.6)) c.nacre(c.int(14, 36), sin(b) * (d - 0.6), cos(b) * (d - 0.6));
      c.foes(0, 0, c.r * 0.5);
    },
  });
  Rooms.add('vents.quarry.tongues', {
    region: 'vents', clime: 'vents.quarry', kind: 'vista', name: 'The Dumb Row', r: [10, 14], set: 'open', foes: [0, 3],
    build(c) {
      const a = c.out ? c.out.yaw : 0, u = sin(a), v = cos(a);
      for (let i = 0; i < 4; i++) for (const q of [-1, 1]) { const t = (i - 1.5) * c.r * 0.36; c.place('qry_tongues', u * t + v * q * 4.6, v * t - u * q * 4.6, { yaw: a + PI / 2, s: c.rnd(0.9, 1.25) }); }
      c.focus(u * c.r * 0.6, v * c.r * 0.6);
      if (c.chance(0.5)) c.nacre(c.int(10, 26), 0, 0);
      c.foes(0, 0, c.r * 0.55);
    },
  });
  Rooms.add('vents.quarry.benches', {
    region: 'vents', clime: 'vents.quarry', kind: 'fight', name: 'The Second Cut', r: [11, 14], foes: [2, 5],
    build(c) {
      const a = c.rnd(TAU), n = 5;
      c.landmark('qry_bells', sin(a) * 2, cos(a) * 2, { s: 1.25 });
      for (let i = 0; i < n; i++) { const b = a + 0.7 + (i / n) * TAU, d = c.r * 0.7; if (!c.inWay(sin(b) * d, cos(b) * d, 1.2)) c.place(i % 2 ? 'qry_blocks' : 'qry_tongues', sin(b) * d, cos(b) * d, { yaw: b + PI / 2, s: c.rnd(0.95, 1.15) }); }
      c.foes(0, 0, c.r * 0.55);
    },
  });
  // ── spots
  Rooms.add('vents.quarry.load', {
    region: 'vents', clime: 'vents.quarry', kind: 'spot', name: '', r: [4, 10], weight: 1.4, foes: [0, 2.4],
    build(c) {
      c.landmark(c.pick(['qry_sledge', 'qry_bell', 'qry_blocks', 'qry_tongues']), 0, 0, { yaw: c.rnd(TAU), s: c.rnd(0.95, 1.2) });
      for (let i = c.int(2, 4); i > 0; i--) { const a = i * 1.9 + c.rnd(-0.4, 0.4), d = c.rnd(2.4, max(2.6, c.r * 0.75)); if (!c.inWay(sin(a) * d, cos(a) * d, 0.7)) c.place(c.pick(['qry_block', 'qry_rock', 'qry_chips']), sin(a) * d, cos(a) * d, { yaw: c.rnd(TAU), s: c.rnd(0.7, 1.1) }); }
      if (c.chance(0.4)) c.nacre(c.int(6, 22), 1.6, 1.4);
      c.foes(0, 0, c.r * 0.6);
    },
  });
  Rooms.add('vents.quarry.wedges', {
    region: 'vents', clime: 'vents.quarry', kind: 'spot', name: '', r: [4, 9], weight: 1.1, foes: [0, 2],
    build(c) {
      const l = c.lie(), a = l.rise > 1.5 ? l.high : c.in.yaw + PI, d = c.r * 0.65;
      if (!c.inWay(sin(a) * d, cos(a) * d, 2)) c.landmark('qry_niche', sin(a) * d, cos(a) * d, { yaw: a + PI, s: 0.85 });
      c.place('qry_lamp', sin(a + 0.8) * 2, cos(a + 0.8) * 2, { yaw: a + PI });
      if (c.chance(0.45)) c.sign('*', sin(a) * (d - 2.4), cos(a) * (d - 2.4), a);
      if (c.chance(0.4)) c.nacre(c.int(8, 24), 0.5, -0.6);
      c.foes(0, 0, c.r * 0.5);
    },
  });
}

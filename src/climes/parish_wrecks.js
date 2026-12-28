// ───────────────────────── the Breakers' Strand: a field of wrecks of every size, under rain that goes up. The parish was built out of what came down here ─────────────────────────
{
  const LAMP = [2.2, 1.3, 0.5], P = Places('parish', 'parish.wrecks');
  Climes.add('parish.wrecks', {
    region: 'parish',
    name: 'The Breakers’ Strand',
    packs: ['clm_wrecks'],
    folk: { plank: 2, stone: 0.5, rope: 1.6, hull: 3, iron: 0.3 },
    foes: { topman: 2.4, gleaner: 2.4, buoyman: 1.6, caulker: 1.3, hound: 1, chorister: 0.8, mourner: 0.3, widow: 0.5, vigil: 0 }, // who sailed them, who came to help, and who took them apart
    dust: [0.95, 0.9, 0.86],
    fits: q => (q.lo < 4 ? 1.5 : 0.6),
    forms: { open: 2.6, shelves: 1.3, skerries: 1.8, ridge: 1.3, viaduct: 1, bowl: 1.2, gorge: 0.8, stack: 0.6, sink: 0.5, warren: 0.15 },
    relief(F, R) {
      // bars of shingle that the current laid side by side
      const a = R.rnd(TAU), u = sin(a), v = cos(a), y = F.lo;
      for (let i = -2; i <= 2; i++) {
        const t = i * R.rnd(15, 20) + R.rnd(-4, 4), s = R.rnd(-14, 14);
        F.level(F.blob(u * t + v * s, v * t - u * s, R.rnd(3.5, 6), { a: R.rnd(2.6, 4), yaw: a + PI / 2, wob: 0.12 }), y + R.rnd(1.2, 2.8), { m: 1, run: R.rnd(6, 9) });
      }
    },
    bare: ['hang', 'gate', 'over', 'wall', 'grow', 'floor', 'shore', 'edge', 'bank', 'mid', 'landmark', 'path', 'lamp'],
    kit: [
      { m: 'wrk_standing', role: [], w: 12, d: 12, h: 48, r: 6, lod: 72, solid: [[0, 0, 4.4], [-2.6, 0, 3], [2.6, 0, 3], [0, -3, 3.4]] },
      { m: 'wrk_ship', role: 'landmark', weight: 0.35, w: 12, d: 34, h: 12, r: 6, lod: 44, solid: [[0.5, -13, 2.6], [0.6, -9.6, 3.2], [0.6, -5.8, 3.4], [0.6, -2.2, 3.2], [0.4, 3, 3], [0.5, 6.6, 2.9], [0.7, 10, 2.3], [1, 13, 1.5]] },
      { m: 'wrk_bow', role: 'landmark', weight: 0.4, w: 8, d: 8, h: 19, r: 3.6, lod: 36, solid: [[0, 0, 3.3]] },
      { m: 'wrk_ribs', role: 'landmark', weight: 0.6, w: 8, d: 21, h: 6.6, r: 3.6, lod: 34, solid: Array.from({ length: 14 }, (_, i) => [(i & 1 ? 1 : -1) * [2.4, 3.3, 3.6, 3.6, 3.2, 2.5, 1.5][i >> 1], -8.4 + (i >> 1) * 2.8, 0.7]) },
      { m: 'wrk_stern', role: ['landmark', 'wall', 'mass'], weight: 0.5, w: 6.6, d: 8, h: 7, r: 3.4, lod: 32, solid: [[-1.8, -0.9, 1.4], [0, -0.9, 1.4], [1.8, -0.9, 1.4], [-2, -3.6, 1.2], [2, -3.6, 1.2], [0, -4.2, 1.6]], every: 6 },
      { m: 'wrk_mast', role: ['wall', 'bank', 'mass'], weight: 0.6, s: [0.8, 1.15], w: 2, d: 2, h: 11, r: 0.7, sway: { stiff: 1, loose: 0, spin: 0 }, lod: 26, solid: [[0, 0, 0.32]], every: 3 },
      { m: 'wrk_boat', role: ['bank', 'mid', 'wall', 'mass'], weight: 1.5, s: [0.8, 1.7], lean: 5, w: 2.2, d: 5.4, h: 1.3, r: 1.5, lod: 15, solid: [[0, -1.7, 0.7], [0, -0.5, 0.95], [0, 0.8, 0.9], [0, 1.9, 0.5]] },
      { m: 'wrk_boatb', role: ['bank', 'mid'], weight: 1.2, s: [0.8, 1.5], lean: 5, w: 2, d: 4.8, h: 1.05, r: 1.4, lod: 14, solid: [[0, -1.4, 0.75], [0, -0.2, 0.9], [0, 1.1, 0.75]] },
      { m: 'wrk_boatc', role: ['bank', 'wall'], weight: 1.2, s: [0.8, 1.6], lean: 6, w: 2, d: 1.6, h: 3.8, r: 0.95, lod: 15, solid: [[0, 0, 0.85]] },
      { m: 'wrk_anchor', role: ['bank', 'mid', 'wall'], weight: 1, s: [0.8, 1.5], w: 3.2, d: 2.4, h: 2.6, r: 1.1, lod: 15, solid: [[-0.4, 0, 0.7], [0.8, 0, 0.5]], every: 3 },
      { m: 'wrk_guns', role: ['mid', 'bank'], weight: 0.7, w: 2.6, d: 2.8, h: 0.6, r: 1, lod: 11, solid: [[0.1, 0.8, 0.6], [0.6, 0, 0.6]], every: 4 },
      { m: 'wrk_casks', role: ['mid', 'bank', 'edge'], weight: 1.3, s: [0.9, 1.15], w: 2, d: 2, h: 1.6, r: 0.8, lod: 11, solid: [[0.1, 0.1, 0.55], [0.85, 0.35, 0.45], [-0.4, 0.9, 0.45]] },
      { m: 'wrk_spars', role: 'bank', weight: 0.9, s: [0.7, 1.2], w: 4.4, d: 2, h: 0.6, r: 1.2, lod: 11, solid: [[-0.9, 0, 0.35], [0, 0, 0.4], [0.9, 0, 0.35]] },
      { m: 'wrk_heads', role: 'mid', weight: 0.5, w: 3, d: 0.8, h: 3, r: 1.3, lod: 14, solid: [[-1.15, 0, 0.28], [0, 0.1, 0.28], [1.2, 0, 0.28]], every: 4 },
      { m: 'wrk_tor', role: ['mass', 'wall'], weight: 1, s: [0.75, 1.5], sink: [0.1, 0.35], lean: 4, yaw: 'any', w: 6.0, d: 4.0, h: 3.6, r: 2.6, lod: 26, solid: [[-0.24, 0.36, 1.74], [-2.52, 0.96, 1.02], [1.32, 1.2, 0.9]] },
      { m: 'wrk_rock', role: ['bank', 'shore', 'wall'], weight: 1.3, s: [0.6, 1.5], sink: [0.1, 0.3], lean: 8, yaw: 'any', w: 2.2, d: 2.2, h: 1.7, r: 1.25, lod: 13, solid: [[-0.36, -0.24, 0.9], [0.12, 0, 0.66], [0.6, 0.48, 0.3]] },
      { m: 'wrk_rockb', role: ['bank', 'wall'], weight: 1, s: [0.7, 1.6], sink: [0.1, 0.3], lean: 8, yaw: 'any', w: 2.4, d: 1.9, h: 2.2, r: 1.22, lod: 13, solid: [[-0.36, -0.24, 0.78], [0.6, 0.24, 0.78]] },
      { m: 'wrk_lamp', role: 'lamp', s: [0.95, 1.12], lean: 4, r: 0.3, w: 0.5, d: 0.7, h: 2.5, lod: 12, falls: 0.1, col: LAMP, flames: [[0.12, 2.03, 0.4, 0.15]], solid: [[0, 0, 0.2]] },
      { m: 'wrk_plank', role: 'path', weight: 1, s: [0.85, 1.25], lift: 0.0, lod: 8, far: 40 },
    ],
    made: { wood: 'wrk_ship wrk_bow wrk_ribs wrk_stern wrk_mast wrk_boat wrk_boatb wrk_boatc wrk_casks wrk_spars wrk_heads wrk_plank wrk_lamp', iron: 'wrk_anchor wrk_guns' },
    wilds: { giants: { wrk_ship: 1.1, wrk_bow: 0.9, wrk_ribs: 1, wrk_mast: 1.2, wrk_stern: 0.5 }, scale: { wrk_ship: [0.85, 1.25], wrk_bow: [0.8, 1.2], wrk_ribs: [0.9, 1.4], wrk_mast: [1, 1.6], wrk_stern: [0.95, 1.2] }, lamps: 14, foot: 0.4, grove: 0.5, grow: 0, bank: 0.5, open: 0.3, brink: 0.35, most: 11 },
    terrain: {
      floor: { amp: 0.18, freq: 0.09, wet: 0.4 },
      mat: 'sand', matScale: 0.55, rock: 'stone',
      coat: { m: 'shingle', s: 0.62, much: 0.72, drift: 0.8, hues: [['#1c2329', 0.35], ['#4e5251', 0.5], ['#7c4a34', 0.65], ['#b7ad98', 0.6]] },
      tint: { floor: ['#3b4147', '#8a8d8a'], wet: '#1c2329', rock: ['#363e45', '#78828a'], growth: '#46503a' },
    },
    undergrowth: [
      { kind: 'wrack', n: 5, patch: [0.17, -0.02, 0.4], zone: [0.4, 1, 1.2], foot: 1.2, y: [-0.1, 6], s: [0.8, 1.6], low: 0.6 },
      { kind: 'mussels', n: 3.4, patch: [0.35, 0.02, 0.4], zone: [0.3, 1, 1.2], foot: 2, y: [-0.1, 12], s: [0.9, 1.8], keep: 1.4 },
      { kind: 'plumose', n: 0.9, patch: [0.3, 0.1, 0.45], zone: [0.3, 1, 1.2], foot: 2, y: [-0.1, 30], s: [0.9, 1.6], keep: 2 },
    ],
    look: {
      L: [-0.5, 0.66, 0.5],
      LC: [2.6, 3.9, 4.4],
      shaft: [0.85, 0.98, 1.15],
      god: 1.0,
      fogA: [0.009, 0.015, 0.024],
      fogB: [0.05, 0.082, 0.108],
      haze: [0.01, 0.014, 0.03, 0.2, 0.022, 0.036, 0.054, 0.28, 0.048, 0.072, 0.088, 0.34],
      fogD: 0.0118,
      mist: [0.36, 2, 0.38],
      high: 0.5,
      ambU: [0.5, 0.75, 1],
      ambD: [0.45, 0.5, 0.55],
      ambS: [0.38, 0.46, 0.9],
      ringC: [0.6, 0.85, 1],
      exp: 1.1,
      key: [31, 9],
      sat: 0.92,
      con: 0.66,
      tintS: [-0.004, 0.002, 0.016],
      tintH: [0.012, 0.004, -0.006],
      silt: [0.09, 0.095, 0.1],
      dust: [0.16, 0.16, 0.16],
      bornC: [1, 0.6, 0.25],
      bornD: [0.2, 0.35, 0.5],
      sway: [0.9, 1.7],
      canopy: 0,
      wet: 0.9,
      motes: 0.4,
      rain: 1.7,
      bubbles: 0.35,
      airC: { rain: [[0.2, 0.26, 0.33], [0.24, 0.3, 0.37]], motes: [[0.4, 0.55, 0.7], [0.9, 0.7, 0.45]] },
    },
  });
  P.sight('The Refusal', { m: 'wrk_standing', y: -2.4, h: 46, light: { h: 40, c: LAMP, s: 3 }, off: 7, lamp: 'wrk_lamp', round: ['wrk_casks', 'wrk_heads', 'wrk_anchor'], n: 6, says: 'parish.wrecks.sight' });
  Rooms.add('parish.wrecks.church', {
    region: 'parish', clime: 'parish.wrecks', kind: 'quiet', name: 'The Oldest Keel', r: [12, 15], outline: 'long', set: 'open', foes: [0, 3],
    build(c) {
      const a = c.out ? c.out.yaw : 0;
      c.landmark('wrk_ribs', 0, 0, { yaw: a, s: 1.12 });
      c.nacre(c.int(16, 40), sin(a) * 5, cos(a) * 5);
      for (const t of [-0.35, 0.35]) c.lantern(sin(a) * c.r * t, cos(a) * c.r * t, 5.4, 1.6);
      c.sign('*', sin(a) * -4 + cos(a) * 1.2, cos(a) * -4 - sin(a) * 1.2, a);
      c.foes(0, 0, c.r * 0.5);
    },
  });
  Rooms.add('parish.wrecks.slip', {
    region: 'parish', clime: 'parish.wrecks', kind: 'fight', name: 'The Taking Apart', r: [12, 15], foes: [3, 5],
    build(c) {
      const R = c.r, l = ['wrk_boat', 'wrk_spars', 'wrk_casks', 'wrk_boatc', 'wrk_guns', 'wrk_boatb', 'wrk_anchor'], a0 = c.rnd(TAU);
      c.landmark('wrk_mast', sin(a0) * 1.8, cos(a0) * 1.8, { yaw: c.rnd(TAU), s: 1.05 });
      for (let i = 0; i < 8; i++) { const a = a0 + 0.6 + i * 0.785, d = R * (i & 1 ? 0.5 : 0.76); if (!c.inWay(sin(a) * d, cos(a) * d, 1.4)) c.place(l[(i + (c.node.seed % 5)) % 7], sin(a) * d, cos(a) * d, { yaw: c.rnd(TAU), s: c.rnd(0.9, 1.25) }); }
      c.foes(0, 0, R * 0.6);
    },
  });
  // ── they face the road, all of them, and somebody dusts them
  Rooms.add('parish.wrecks.choir', {
    region: 'parish', clime: 'parish.wrecks', kind: 'vista', name: 'The Leading Ladies', r: [10, 13], set: 'open', foes: [0, 2],
    build(c) {
      const a = c.out ? c.out.yaw : 0, u = sin(a), v = cos(a);
      for (let i = 0; i < 4; i++) for (const q of [-1, 1]) { const t = (i - 1.5) * c.r * 0.42; c.place('wrk_heads', u * t + v * q * 4.2, v * t - u * q * 4.2, { yaw: a - (q * PI) / 2, s: c.rnd(0.95, 1.1) }); }
      c.focus(u * c.r * 0.5, v * c.r * 0.5);
      if (c.chance(0.6)) c.nacre(c.int(10, 26), 0, 0);
      c.foes(0, 0, c.r * 0.5);
    },
  });
  Rooms.add('parish.wrecks.tenant', {
    region: 'parish', clime: 'parish.wrecks', kind: 'treasure', name: 'The Rent Is Paid', r: [11, 14], foes: [2, 5],
    build(c) {
      let b = c.in.yaw + PI;
      for (let i = 0, a = b; i < 16 && !c.clearOf(b, 0.5); i++) b = a + (i & 1 ? 1 : -1) * Math.ceil(i / 2) * 0.22;
      const d = c.r * 0.52;
      c.landmark('wrk_stern', sin(b) * d, cos(b) * d, { yaw: b + PI, s: 1.1 });
      c.light([sin(b) * (d - 2), 2.4, cos(b) * (d - 2)], [2, 1.2, 0.45], 8);
      c.nacre(c.int(40, 90), sin(b) * (d - 2.6), cos(b) * (d - 2.6));
      for (const q of [-1, 1]) c.place('wrk_casks', sin(b + q * 0.75) * c.r * 0.6, cos(b + q * 0.75) * c.r * 0.6, { yaw: c.rnd(TAU) });
      c.foes(0, 0, c.r * 0.45);
    },
  });
  Rooms.add('parish.wrecks.berth', {
    region: 'parish', clime: 'parish.wrecks', kind: 'spot', name: '', r: [4, 10], weight: 1.6, foes: [0, 2.4],
    build(c) {
      c.landmark(c.pick(['wrk_boat', 'wrk_boatb', 'wrk_boatc', 'wrk_anchor']), 0, 0, { yaw: c.rnd(TAU), s: c.rnd(1, 1.6) });
      for (let i = c.int(2, 4); i > 0; i--) { const a = i * 1.9 + c.rnd(-0.4, 0.4), d = c.rnd(2.8, max(3, c.r * 0.75)); if (!c.inWay(sin(a) * d, cos(a) * d, 0.7)) c.place(c.pick(['wrk_spars', 'wrk_casks', 'wrk_rock', 'wrk_guns']), sin(a) * d, cos(a) * d, { yaw: c.rnd(TAU), s: c.rnd(0.8, 1.1) }); }
      if (c.chance(0.4)) c.nacre(c.int(6, 22), 1.8, 1.6);
      c.foes(0, 0, c.r * 0.6);
    },
  });
  Rooms.add('parish.wrecks.ladies', {
    region: 'parish', clime: 'parish.wrecks', kind: 'spot', name: '', r: [3.5, 9], weight: 1.1, foes: [0, 2],
    build(c) {
      const a = c.in.yaw;
      c.landmark('wrk_heads', -sin(a) * c.r * 0.3, -cos(a) * c.r * 0.3, { yaw: a });
      c.place('wrk_lamp', cos(a) * 2.1, -sin(a) * 2.1, { yaw: a });
      if (c.chance(0.4)) c.sign('*', -sin(a) * (c.r * 0.3 - 1), -cos(a) * (c.r * 0.3 - 1), a + PI);
      if (c.chance(0.4)) c.nacre(c.int(6, 20), 0.6, 0.4);
      c.foes(0, 0, c.r * 0.6);
    },
  });
}

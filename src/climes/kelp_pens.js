// ───────────────────────── the Quill Meadows: open swells under a violet sea, and sea pens on them as high as masts. Whoever wrote the tide-books of the parish came here to cut quills ─────────────────────────
{
  const CYAN = [0.42, 1.25, 1.5], PEN = { sway: { loose: 0.12, spin: 0.35, wakes: 1 }, em: 1.5 }, P = Places('kelp', 'kelp.pens');
  Climes.add('kelp.pens', {
    region: 'kelp',
    name: 'The Quill Meadows',
    packs: ['clm_pens'],
    folk: { plank: 2.2, stone: 1.2, rope: 2.4, hull: 0.6, iron: 0.2 },
    foes: { hound: 3.2, mourner: 1.8, chorister: 2, hollow: 1.3, buoyman: 0.8, fencer: 0.6, topman: 0.4 }, // open ground, for whatever hunts in packs
    dust: [1.02, 0.96, 1.12],
    fits: q => (q.hi - q.lo < 7 ? 1.4 : 0.7),
    forms: { open: 3.2, shelves: 1.3, bowl: 1.6, ridge: 1.1, stack: 0.7, gorge: 0.5, viaduct: 0.5, warren: 0.05, skerries: 0.6 },
    // long swells that all run one way, and a few high backs for the great ones to stand on
    relief(F, R) {
      const a = R.rnd(TAU), y = F.lo;
      for (let i = R.int(4, 6); i > 0; i--) {
        const b = R.rnd(TAU), d = R.rnd(12, 47);
        const o = F.blob(sin(b) * d, cos(b) * d, R.rnd(5, 9), { a: R.rnd(1.5, 2.6), yaw: a, wob: 0.1 }), h = R.rnd(1.6, 4.2), run = R.rnd(8, 12);
        if (!F.seen(...F.world(sin(b) * d, cos(b) * d))) F.level(o, y + h, { m: 1, run });
      }
    },
    bare: ['hang', 'gate', 'over', 'wall', 'grow', 'floor', 'shore', 'edge'],
    kit: [
      { m: 'pen_queen', role: [], w: 9, d: 8, h: 34, r: 2, ...PEN, sway: { loose: 0.05, spin: 0.08, wakes: 1 }, lod: 72, solid: [[0, 0, 0.95], [2.6, 0.8, 0.45], [-2.4, 1.2, 0.4], [0.8, -2.6, 0.4], [-1.6, -2.1, 0.35]] },
      { m: 'pen_mother', role: 'landmark', weight: 0.8, w: 4, d: 4, h: 12, r: 1, ...PEN, lod: 34, solid: [[0, 0, 0.55]] },
      { m: 'pen_grey', role: ['landmark', 'wall', 'mass'], weight: 1, s: [0.9, 1.15], w: 3, d: 3, h: 9, r: 0.9, ...PEN, lod: 30, solid: [[0, 0, 0.45]] },
      { m: 'pen_arch', role: [], w: 11, d: 2, h: 5.3, r: 2, ...PEN, lod: 26, solid: [[-5.5, 0, 0.5], [5.5, 0, 0.3]] },
      { m: 'pen_tall', role: ['bank', 'grow', 'wall', 'mass'], weight: 1.6, s: [0.8, 1.3], lean: 4, w: 1.4, d: 1.4, h: 5.4, r: 0.6, ...PEN, lod: 18, solid: [[0, 0, 0.24]] },
      { m: 'pen_tallb', role: ['bank', 'grow', 'wall'], weight: 1.6, s: [0.8, 1.3], lean: 4, w: 1.4, d: 1.4, h: 4.1, r: 0.6, ...PEN, lod: 16, solid: [[0, 0, 0.24]] },
      { m: 'pen_trio', role: ['bank', 'grow', 'shore', 'mass'], weight: 2.2, s: [0.7, 1.25], lean: 5, w: 1.3, d: 1.3, h: 3.3, r: 0.6, ...PEN, lod: 14, solid: [[0, 0, 0.26]] },
      { m: 'pen_bulbs', role: ['bank', 'edge', 'shore', 'floor'], weight: 1.6, s: [0.6, 1.2], w: 1, d: 1, h: 0.6, r: 0.4, sway: { loose: 0, spin: 0, wakes: 1 }, em: 1.4, lod: 9, far: 40 },
      { m: 'pen_tor', role: ['mass', 'wall'], weight: 1, s: [0.75, 1.5], sink: [0.1, 0.35], lean: 4, yaw: 'any', w: 5.5, d: 4.8, h: 4.0, r: 2.68, lod: 26, solid: [[1.2, -0.24, 1.98], [-0.36, 0.36, 1.5], [2.52, 0, 1.5]] },
      { m: 'pen_rock', role: ['bank', 'mid', 'wall'], weight: 1.1, s: [0.6, 1.5], sink: [0.1, 0.3], lean: 8, yaw: 'any', w: 2.9, d: 2.3, h: 2.0, r: 1.45, lod: 13, solid: [[0.12, 0.36, 1.02], [0.6, 0.12, 0.9], [-0.84, 0.24, 0.54]] },
      { m: 'pen_rockb', role: ['bank', 'wall'], weight: 0.8, s: [0.7, 1.5], sink: [0.1, 0.3], lean: 8, yaw: 'any', w: 2.2, d: 2.2, h: 2.4, r: 1.25, lod: 13, solid: [[-0.24, 0.12, 0.78], [0.12, 0.36, 0.78]] },
      { m: 'pen_slate', role: 'path', weight: 1, s: [0.85, 1.25], lift: -0.02, lod: 9, far: 44 },
      { m: 'pen_lamp', role: 'lamp', s: [0.95, 1.12], lean: 3, r: 0.35, w: 0.8, d: 0.6, h: 2.5, lod: 13, falls: 0.08, col: CYAN, still: true, sway: { loose: 0, spin: 0 }, flames: [[0.74, 1.73, 0, 0.14]], solid: [[0, 0, 0.24]] },
      { m: 'pen_rack', role: 'mid', weight: 1, w: 3.2, d: 1.2, h: 2.2, r: 1.5, sway: { loose: 0, spin: 0 }, lod: 11, solid: [[-1.3, 0, 0.4], [-0.65, 0, 0.3], [0, 0, 0.3], [0.65, 0, 0.3], [1.3, 0, 0.4]], every: 3 },
      { m: 'pen_pages', role: [], w: 6.4, d: 0.9, h: 2.6, r: 3, sway: { loose: 0, spin: 0 }, lod: 13, solid: [[-3, 0, 0.16], [3, 0, 0.16]] },
      { m: 'pen_desk', role: 'mid', weight: 0.7, w: 1.2, d: 1, h: 1.4, r: 0.55, sway: { loose: 0, spin: 0 }, lod: 11, solid: [[0, 0, 0.5]], every: 4 },
      { m: 'pen_well', role: ['mid'], weight: 0.6, w: 1.4, d: 1.4, h: 0.5, r: 0.7, lod: 11, solid: [[0, 0, 0.72]], every: 4 },
    ],
    wilds: { giants: { pen_mother: 0.9, pen_grey: 1.5, pen_tall: 1.4, pen_arch: 0.7 }, scale: { pen_mother: [0.95, 1.35], pen_grey: [0.95, 1.35], pen_tall: [1.3, 1.9], pen_arch: [0.9, 1.2] }, lamps: 15, foot: 0.1, grove: 0.34, grow: 0.5, bank: 0.4, open: 0.2, brink: 0.2, most: 9 },
    terrain: {
      floor: { amp: 0.2, freq: 0.07, wet: 0.24 },
      mat: 'sand', matScale: 0.5, rock: 'slime',
      coat: { m: 'litter', s: 0.7, much: 0.3, drift: 1, hues: [['#17121f', 0.85], ['#453a56', 0.7], ['#8b7f96', 0.6], ['#d8d6d2', 0.5]] },
      tint: { floor: ['#332c46', '#7e748c'], wet: '#1a1628', rock: ['#332c48', '#7f7494'], growth: '#352a48' },
    },
    undergrowth: [
      { kind: 'quill', n: 5.5, patch: [0.11, -0.12, 0.34], zone: [0.7, 1, 1], foot: 0.5, y: [0.02, 30], s: [1, 2.1], low: 0.75, keep: 2 },
      { kind: 'veilgrass', n: 9, patch: [0.09, -0.3, 0.3], zone: [0.6, 1, 1], foot: 0.4, y: [0, 30], s: [0.9, 1.7], low: 0.6 },
      { kind: 'cups', n: 1.2, patch: [0.5, 0.15, 0.5], zone: [0.5, 1, 1], foot: 1.6, y: [0, 30], s: [0.8, 1.4], keep: 1.4 },
    ],
    look: {
      L: [-0.34, 0.72, 0.6],
      LC: [2.6, 2.7, 4.4], // a moon behind the water
      shaft: [0.8, 0.82, 1.25],
      god: 0.9,
      fogA: [0.006, 0.005, 0.018],
      fogB: [0.045, 0.042, 0.12],
      haze: [0.014, 0.006, 0.032, 0.2, 0.02, 0.022, 0.06, 0.28, 0.046, 0.05, 0.105, 0.32],
      fogD: 0.0118,
      mist: [0.38, 2.2, 0.36],
      high: 0.5,
      ambU: [0.5, 0.5, 1],
      ambD: [0.55, 0.3, 0.7],
      ambS: [0.55, 0.33, 1],
      ringC: [0.55, 0.75, 1],
      exp: 1.06,
      key: [25, 9],
      sat: 1.06,
      con: 0.62,
      tintS: [0.002, 0, 0.018],
      tintH: [0.012, 0.008, 0],
      silt: [0.07, 0.06, 0.085],
      bornC: [0.62, 0.72, 1],
      bornD: [0.4, 0.2, 0.7],
      stirC: [0.3, 0.75, 1.2],
      sway: [0.4, 1.15],
      canopy: 0,
      nets: 0.8,
      wet: 0.55,
      motes: 1.1,
      spores: 0.5,
      rain: 0.2,
      airC: { motes: [[0.4, 0.95, 1.1], [1, 0.5, 0.95]], spores: [[0.3, 0.3, 0.62], [0.5, 0.34, 0.62]], rain: [[0.16, 0.14, 0.3], [0.16, 0.14, 0.3]] },
    },
  });
  P.sight('The First Stroke', { m: 'pen_queen', s: 1, y: -0.2, h: 34, light: { h: 25, c: CYAN, s: 3 }, off: 5, lamp: 'pen_lamp', round: ['pen_tall', 'pen_trio', 'pen_well'], n: 6, says: 'kelp.pens.sight' });
  // ── every quill was cut standing on somebody's shoulders. The oldest they left alone
  Rooms.add('kelp.pens.mother', {
    region: 'kelp', clime: 'kelp.pens', kind: 'quiet', name: 'The Uncut', r: [11, 14], set: 'open',
    dress: { grow: 0.7, wall: 0 },
    build(c) {
      c.floor(1.1, c.r * 0.55, c.r * 0.45);
      c.landmark('pen_mother', 0, 1.5, { s: 1.2 });
      c.ring('pen_bulbs', 9, 3.4, { z: 1.5, face: 'any', jitter: 0.2, s: 1.05, solid: false });
      c.place('pen_desk', -2.6, -2.4, { yaw: atan2(2.6, 3.9) });
      for (const q of [-1, 1]) c.place('pen_lamp', q * 4.4, -3.2, { yaw: q > 0 ? PI : 0 });
      if (c.chance(0.6)) c.nacre(c.int(14, 36), 1.4, -0.4);
      c.sign('*', -2.6, -3.1, 0);
      c.foes(0, 0, c.r * 0.7);
    },
  });
  // ── the yard where they hung them to dry, and what they had written beside them
  Rooms.add('kelp.pens.yard', {
    region: 'kelp', clime: 'kelp.pens', kind: 'fight', name: 'The Drying Lines', r: [12, 15], outline: 'oval', foes: [3, 5],
    build(c) {
      const R = c.r, s = c.pick([-1, 1]);
      c.landmark('pen_well', s * 1.5, R * 0.3, {});
      for (let r = 0; r < 4; r++) for (let i = -1; i <= 1; i++) {
        const x = i * 5.4 + (r & 1 ? 1.6 : -1.2), z = -R * 0.5 + r * 3.9, m = (r + i + 5) % 3 === 0 ? 'pen_rack' : 'pen_pages';
        if ((i + r * 2 + 4) % 4 === 0 || c.inWay(x, z, 1) || hypot(x, z) > R * 0.78) continue;
        c.place(m, x, z, { yaw: c.rnd(-0.2, 0.2) + (c.chance(0.5) ? PI : 0), s: c.rnd(0.95, 1.08) });
      }
      c.foes(0, 0, R * 0.62);
    },
  });
  // ── one that leans over the road
  Rooms.add('kelp.pens.stoop', {
    region: 'kelp', clime: 'kelp.pens', kind: 'vista', name: 'The Stoop', r: [9, 13], set: 'open', foes: [0, 2],
    build(c) {
      const a = c.out ? c.out.yaw : 0;
      c.landmark('pen_arch', sin(a) * c.r * 0.35, cos(a) * c.r * 0.35, { yaw: a, s: c.rnd(1.05, 1.25) });
      for (let i = c.int(4, 7); i > 0; i--) {
        const b = c.rnd(TAU), d = c.r * c.rnd(0.55, 0.85);
        if (!c.inWay(sin(b) * d, cos(b) * d, 1)) c.place(c.pick(['pen_trio', 'pen_tallb', 'pen_rock']), sin(b) * d, cos(b) * d, { yaw: c.rnd(TAU), s: c.rnd(0.7, 1.1) });
      }
      if (c.chance(0.5)) c.nacre(c.int(8, 24), 0, 0);
      c.foes(0, 0, c.r * 0.6);
    },
  });
  // ── they sat in a ring and wrote down what one of them called out. He is still calling
  Rooms.add('kelp.pens.dictation', {
    region: 'kelp', clime: 'kelp.pens', kind: 'treasure', name: 'The Dictation', r: [9, 12], foes: [2, 5],
    build(c) {
      const n = c.int(6, 8), r = c.r * 0.6;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * TAU + 0.35;
        if (!c.inWay(sin(a) * r, cos(a) * r, 0.7)) c.place('pen_desk', sin(a) * r, cos(a) * r, { yaw: a, s: c.rnd(0.95, 1.05) });
      }
      c.landmark('pen_tall', 0, 0.6, { s: 1.05 });
      c.nacre(c.int(40, 90), 0.2, -0.8);
      c.light([0, 1, 0], [0.5, 1.2, 1.5], 7);
      c.place('pen_pages', sin(2.4) * c.r * 0.86, cos(2.4) * c.r * 0.86, { yaw: 2.4 + PI });
      c.foes(0, 0, c.r * 0.45);
    },
  });
  Rooms.add('kelp.pens.ring', {
    region: 'kelp', clime: 'kelp.pens', kind: 'fight', name: 'The Nib', r: [11, 14], set: 'open', foes: [2, 5],
    build(c) {
      const n = c.int(6, 9), r = c.r * 0.8;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * TAU + 0.2;
        if (!c.inWay(sin(a) * r, cos(a) * r, 1)) c.place(i % 3 ? 'pen_tallb' : 'pen_tall', sin(a) * r, cos(a) * r, { yaw: a + PI, s: c.rnd(0.95, 1.35), lean: 0.12 });
      }
      c.scatter('pen_bulbs', 5, 0, 0, c.r * 0.55, { solid: false });
      c.focus(0, 0);
      c.foes(0, 0, c.r * 0.6);
    },
  });
  // ── spots
  Rooms.add('kelp.pens.seat', {
    region: 'kelp', clime: 'kelp.pens', kind: 'spot', name: '', r: [3, 9], weight: 1.4, foes: [0, 1.6],
    build(c) {
      const l = c.lie(), a = l.drop > 1 ? l.low : c.in.yaw + PI, d = c.r * 0.3;
      c.place('pen_desk', sin(a) * d, cos(a) * d, { yaw: a });
      c.place('pen_lamp', sin(a) * d + cos(a) * 1.1, cos(a) * d - sin(a) * 1.1, { yaw: a });
      c.focus(sin(a) * d, cos(a) * d);
      c.sign('*', sin(a) * (d - 0.9), cos(a) * (d - 0.9), a);
      if (c.chance(0.5)) c.nacre(c.int(6, 20), sin(a) * (d + 1), cos(a) * (d + 1));
      c.foes(0, 0, c.r * 0.7);
    },
  });
  Rooms.add('kelp.pens.line', {
    region: 'kelp', clime: 'kelp.pens', kind: 'spot', name: '', r: [4.5, 10], weight: 1.3, foes: [0, 2.4],
    build(c) {
      const a = c.rnd(TAU);
      for (let i = 0; i < (c.r > 7 ? 2 : 1); i++) c.place('pen_pages', sin(a) * i * 2.6, cos(a) * i * 2.6, { yaw: a, s: c.rnd(0.9, 1.05) });
      c.place('pen_well', sin(a) * -2.2, cos(a) * -2.2, {});
      c.focus(0, 0);
      if (c.chance(0.4)) c.nacre(c.int(8, 24), sin(a) * -3, cos(a) * -3);
      c.foes(0, 0, c.r * 0.6);
    },
  });
  Rooms.add('kelp.pens.stand', {
    region: 'kelp', clime: 'kelp.pens', kind: 'spot', name: '', r: [4, 10], weight: 1.5, foes: [0, 2.4],
    build(c) {
      c.landmark(c.pick(['pen_grey', 'pen_tall', 'pen_tall']), 0, 0, { s: c.rnd(0.95, 1.3) });
      for (let i = c.int(3, 5); i > 0; i--) { const a = i * 1.9 + c.rnd(-0.4, 0.4), d = c.rnd(1.6, c.r * 0.7); if (!c.inWay(sin(a) * d, cos(a) * d, 0.7)) c.place(c.pick(['pen_trio', 'pen_bulbs', 'pen_rock']), sin(a) * d, cos(a) * d, { yaw: c.rnd(TAU), s: c.rnd(0.6, 1) }); }
      if (c.chance(0.4)) c.nacre(c.int(6, 22), 0.8, 0.8);
      c.foes(0, 0, c.r * 0.6);
    },
  });
}

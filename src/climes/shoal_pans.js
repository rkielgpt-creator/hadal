// ───────────────────────── the Brine Mirrors: white pans that hold the hanging sea a second time, and brine that falls from it in frozen stalks. Whoever raked here went away in a hurry, or did not ─────────────────────────
{
  const ROSY = [2.2, 1.05, 0.62], STILL = { sway: { stiff: 1, loose: 0, spin: 0 } }, P = Places('shoal', 'shoal.pans');
  Climes.add('shoal.pans', {
    region: 'shoal',
    name: 'The Brine Mirrors',
    packs: ['clm_pans'],
    folk: { plank: 3, stone: 0.6, rope: 1, hull: 0.6, iron: 0.4 },
    foes: { vigil: 2.6, gleaner: 1.5, chorister: 1.7, hound: 0.5, topman: 0 }, // candles, which the pans show twice; and those who rake up what is left
    dust: [1.22, 1.2, 1.2],
    fits: q => (q.lo < 1.5 ? 2.4 : q.lo < 4 ? 0.8 : 0.25),
    forms: { open: 3, skerries: 1.4, bowl: 1.2, shelves: 0.9, ridge: 0.6, viaduct: 0.8, stack: 0.4, gorge: 0.3, sink: 0.4, warren: 0.1 },
    relief(F, R) {
      if (F.lo > 1.6) return;
      // pans, dug square and side by side, with a bank to walk on between every two
      const a = R.rnd(TAU), w = R.rnd(6.5, 8.5), d = R.rnd(4.2, 5.6), u = cos(a), v = sin(a), ox = R.rnd(-6, 6), oz = R.rnd(-5, 5);
      for (let i = -3; i <= 3; i++) for (let j = -4; j <= 4; j++) {
        if (!R.chance(0.62)) continue;
        const p = i * (w * 2 + 2.6) + ox, q = j * (d * 2 + 2.2) + oz, x = p * u + q * v, z = -p * v + q * u;
        if (hypot(x, z) < 50) F.level(F.block(x, z, w, d, a, { round: 0.7 }), -R.rnd(0.14, 0.3), { m: -1, run: 1.7 });
      }
    },
    bare: ['hang', 'gate', 'over', 'wall', 'grow', 'floor', 'shore', 'edge', 'bank', 'mid', 'landmark', 'path', 'lamp'],
    kit: [
      { m: 'pan_curtain', role: [], w: 23, d: 13, h: 44, r: 7, ...STILL, lod: 82, em: 1, solid: [[0, 0, 5.4], [-4.4, 0, 4.6], [4.4, 0, 4.6], [-8, 0, 2.8], [8, 0, 2.8]] },
      { m: 'pan_fall', role: [], w: 4, d: 4, h: 40, r: 1.6, ...STILL, lod: 60, em: 1, solid: [[0, 0, 1.15]] },
      { m: 'pan_mill', role: ['landmark', 'mass'], weight: 0.7, w: 5, d: 5, h: 13, r: 1.9, sway: { stiff: 1, loose: 0, spin: 0, hub: 8.6 }, lod: 34, solid: [[-1.15, -1.25, 0.3], [1.15, -1.25, 0.3], [-1.15, 1.2, 0.3], [1.15, 1.2, 0.3], [0, -0.3, 1.1]] },
      { m: 'pan_heap', role: ['bank', 'mid', 'wall', 'edge', 'mass'], weight: 2, s: [0.7, 1.35], w: 2.7, d: 2.7, h: 1.6, r: 1.1, lod: 12, solid: [[0, 0, 0.95]] },
      { m: 'pan_crystal', role: ['wall', 'bank', 'landmark', 'mass'], weight: 1, s: [0.7, 1.3], lean: 6, w: 3.6, d: 3.2, h: 3, r: 1.5, ...STILL, em: 1, lod: 18, solid: [[0, 0, 1.25], [1.35, 0.55, 0.75], [-1.15, 0.75, 0.65]] },
      { m: 'pan_crystals', role: ['bank', 'edge', 'shore', 'floor'], weight: 1.4, s: [0.6, 1.5], lean: 6, w: 1.7, d: 1.7, h: 0.6, r: 0.6, ...STILL, em: 1, lod: 10, far: 40 },
      { m: 'pan_shelf', role: ['bank', 'wall', 'shore', 'mid'], weight: 1.5, s: [0.8, 1.5], lean: 3, w: 3.2, d: 2.4, h: 1.9, r: 1.2, lod: 14, solid: [[0, 0, 0.7], [1.3, 0.5, 0.5], [-0.9, 0.95, 0.4]] },
      { m: 'pan_tor', role: ['mass', 'wall'], weight: 1, s: [0.75, 1.5], sink: [0.1, 0.35], lean: 4, yaw: 'any', w: 5.0, d: 4.3, h: 4.2, r: 2.43, lod: 26, solid: [[-0.24, 0.36, 1.98], [0.84, -0.84, 1.14], [-2.52, -0.36, 0.66]] },
      { m: 'pan_rock', role: ['bank', 'wall'], weight: 0.9, s: [0.7, 1.6], sink: [0.1, 0.3], lean: 8, yaw: 'any', w: 2.5, d: 1.9, h: 1.9, r: 1.25, lod: 13, solid: [[-0.24, 0, 0.78], [0.48, -0.48, 0.54], [0, 0.24, 0.66]] },
      { m: 'pan_rockb', role: ['bank', 'wall'], weight: 0.8, s: [0.7, 1.6], sink: [0.1, 0.3], lean: 6, yaw: 'any', w: 1.7, d: 1.9, h: 2.6, r: 1.0, lod: 13, solid: [[-0.24, 0, 0.66], [0, 0.24, 0.66]] },
      { m: 'pan_wife', role: 'mid', weight: 0.5, s: [0.95, 1.08], w: 1, d: 1, h: 1.87, r: 0.5, lod: 13, solid: [[0, 0, 0.42]], every: 4 },
      { m: 'pan_sluice', role: 'mid', weight: 0.6, w: 4.6, d: 0.5, h: 2.2, r: 1, lod: 12, solid: [[-0.85, 0, 0.22], [0.85, 0, 0.22]], every: 4 },
      { m: 'pan_rack', role: 'mid', weight: 0.7, w: 3.6, d: 1, h: 2, r: 1.4, lod: 12, solid: [[-1.5, 0, 0.36], [1.5, 0, 0.36]], every: 4 },
      { m: 'pan_barrow', role: ['mid', 'bank'], weight: 0.5, w: 0.9, d: 2.2, h: 1, r: 0.8, lod: 10, solid: [[0, 0.1, 0.55]], every: 4 },
      { m: 'pan_lamp', role: 'lamp', s: [0.95, 1.12], lean: 2, r: 0.3, w: 0.5, d: 0.5, h: 1.8, lod: 12, falls: 0.05, col: ROSY, still: true, em: 1.5, flames: [[0, 1.52, 0, 0.14]], solid: [[0, 0, 0.22]] },
      { m: 'pan_board', role: 'path', weight: 1, s: [0.9, 1.2], lift: 0.01, lod: 8, far: 40 },
    ],
    made: { wood: 'pan_mill pan_sluice pan_rack pan_barrow pan_board', glass: 'pan_crystal pan_crystals pan_fall pan_lamp' },
    wilds: { giants: { pan_fall: 1.5, pan_mill: 1.1, pan_crystal: 1.3 }, scale: { pan_fall: [0.98, 1.06], pan_mill: [0.9, 1.25], pan_crystal: [1.8, 3.2] }, lamps: 15, foot: 0.4, grove: 0.26, grow: 0, bank: 0.32, open: 0.22, brink: 0.3, most: 8 },
    terrain: {
      floor: { amp: 0.06, freq: 0.08, wet: 0.42 },
      wall: { rough: 0.5 },
      mat: 44, matScale: 0.3, rock: 'salt', tread: 'reef',
      coat: { m: 'shingle', s: 0.8, much: 0.12, drift: 1, hues: [['#7c8a92', 0.3], ['#b4bcc0', 0.25], ['#e4d2cc', 0.2], ['#fbfaf6', 0.12]] },
      tint: { floor: ['#aeb4b8', '#efebe4'], wet: '#7f939f', rock: ['#8f9aa2', '#e4e0da'], growth: '#d8aea4' },
    },
    undergrowth: [
      { kind: 'glasswort', n: 8, patch: [0.12, 0.05, 0.42], zone: [0.3, 1, 1.2], foot: 0.9, y: [0.0, 1.6], s: [0.8, 1.7], low: 0.6 },
      { kind: 'saltrose', n: 1.8, patch: [0.35, 0.1, 0.45], zone: [0.5, 1, 1.3], foot: 1.6, y: [-0.05, 40], s: [0.8, 1.9], low: 0.8, keep: 2 },
    ],
    look: {
      L: [0.66, 0.5, 0.56],
      LC: [2.8, 3.7, 4],
      shaft: [1.05, 0.96, 0.9],
      god: 0.55,
      fogA: [0.018, 0.027, 0.038],
      fogB: [0.085, 0.125, 0.145],
      haze: [0.022, 0.026, 0.045, 0.18, 0.045, 0.062, 0.082, 0.28, 0.08, 0.108, 0.13, 0.34],
      fogD: 0.0096,
      mist: [0.32, 1.4, 0.42],
      high: 0.55,
      ambU: [0.6, 0.85, 1],
      ambD: [0.55, 0.65, 0.8],
      ambS: [0.5, 0.55, 0.95],
      ringC: [1, 0.86, 0.8],
      exp: 0.94,
      key: [40, 13],
      sat: 0.96,
      con: 0.58,
      tintS: [0, 0.003, 0.012],
      tintH: [0.014, 0.004, 0.001],
      silt: [0.3, 0.3, 0.31],
      dust: [0.55, 0.54, 0.54],
      bornC: [1, 0.8, 0.66],
      bornD: [0.5, 0.55, 0.62],
      sway: [0.9, 1],
      canopy: 0,
      nets: 0.3,
      wet: 0.34,
      motes: 0.4,
      rain: 0.25,
      snow: 0.18,
      airC: { snow: [[0.7, 0.72, 0.74], [0.95, 0.9, 0.86]], rain: [[0.36, 0.37, 0.4], [0.36, 0.37, 0.4]], motes: [[0.9, 0.9, 0.9], [1, 0.8, 0.7]] },
    },
  });
  P.sight('The Long Pour', { m: 'pan_curtain', front: 1, y: -0.25, h: 44, light: { h: 20, c: [1.5, 1.75, 1.9], s: 3 }, off: 9, lamp: 'pan_lamp', round: ['pan_heap', 'pan_wife', 'pan_crystals'], n: 6, says: 'shoal.pans.sight' });
  // which way they looked back: the same all over the country, towards where the road begins
  const back = c => wrapA((c.realm.axis || 0) + PI - c.node.yaw);
  Rooms.add('shoal.pans.mill', {
    region: 'shoal', clime: 'shoal.pans', kind: 'vista', name: 'The Lifting Mill', r: [12, 15], set: 'open', foes: [0, 3],
    build(c) {
      c.landmark('pan_mill', 0, 1.5, { yaw: atan2(c.in.x, c.in.z - 1.5) });
      for (const q of [-1, 1]) c.rows('pan_heap', q * 5.2, -c.r * 0.5, q * 6.4, c.r * 0.55, 4, { yaw: c.rnd(TAU), s: c.rnd(0.85, 1.1), role: 'mid' }).forEach(p => { if (c.inWay(p.x, p.z, 1)) c.puts.splice(c.puts.indexOf(p), 1); });
      if (c.chance(0.6)) c.nacre(c.int(10, 30), 0, -2.4);
      c.foes(0, -c.r * 0.3, c.r * 0.5);
    },
  });
  // ── a crowd, on its way somewhere. Every one of them turned round
  Rooms.add('shoal.pans.wives', {
    region: 'shoal', clime: 'shoal.pans', kind: 'quiet', name: 'The Looking Back', r: [11, 14], set: 'open', foes: [0, 2],
    build(c) {
      const a = back(c), n = c.int(9, 14);
      for (let i = 0, k = 0; i < n && k < 80; k++) {
        const t = c.rnd(-c.r * 0.75, c.r * 0.75), w = c.rnd(-3.6, 3.6), x = sin(a) * t + cos(a) * w, z = cos(a) * t - sin(a) * w;
        if (c.inWay(x, z, 0.3) || c.puts.some(p => hypot(p.x - x, p.z - z) < 1.7)) continue;
        c.place('pan_wife', x, z, { yaw: a + c.rnd(-0.14, 0.14), s: c.rnd(0.86, 1.08), role: 'mid' });
        i++;
      }
      c.focus(0, 0);
      // the one in front carries something
      c.nacre(c.int(20, 46), -sin(a) * c.r * 0.6, -cos(a) * c.r * 0.6);
      c.sign('*', sin(a) * c.r * 0.66, cos(a) * c.r * 0.66, a);
      c.foes(0, 0, c.r * 0.7);
    },
  });
  Rooms.add('shoal.pans.rows', {
    region: 'shoal', clime: 'shoal.pans', kind: 'fight', name: 'The Raked Rows', r: [12, 15], outline: 'court', foes: [3, 5],
    build(c) {
      const R = c.r, a = c.rnd(TAU);
      for (let r = -2; r <= 2; r++) for (let i = -3; i <= 3; i++) {
        const p = i * 3.5 + (r & 1 ? 1.5 : 0), q = r * 4.4, x = p * cos(a) + q * sin(a), z = -p * sin(a) + q * cos(a);
        if (hypot(x, z) > R * 0.86 || c.inWay(x, z, 1.1) || c.chance(0.22)) continue;
        c.place('pan_heap', x, z, { yaw: c.rnd(TAU), s: c.rnd(0.8, 1.2), role: 'mid' });
      }
      c.place('pan_barrow', cos(a) * 1.6, -sin(a) * 1.6, { yaw: a });
      c.focus(0, 0);
      c.foes(0, 0, R * 0.6);
    },
  });
  // ── boards half drawn, and the brine standing on both sides of them
  Rooms.add('shoal.pans.sluices', {
    region: 'shoal', clime: 'shoal.pans', kind: 'fight', name: 'The Four Gates', r: [12, 15], level: [0.1, 0.7], foes: [2, 5],
    build(c) {
      const R = c.r;
      for (let i = 0; i < 4; i++) {
        const a = i * (PI / 2) + 0.785, d = R * 0.55;
        if (!c.clearOf(a, 0.2)) continue;
        c.flood(0.2, R * 0.26, 1.6, sin(a) * d, cos(a) * d);
        c.place('pan_sluice', sin(a) * R * 0.24, cos(a) * R * 0.24, { yaw: a, s: 1.05 });
        c.place(i & 1 ? 'pan_rack' : 'pan_heap', sin(a) * R * 0.86, cos(a) * R * 0.86, { yaw: a + PI });
      }
      c.focus(0, 0);
      c.foes(0, 0, R * 0.5);
    },
  });
  Rooms.add('shoal.pans.hopper', {
    region: 'shoal', clime: 'shoal.pans', kind: 'treasure', name: 'The Hundred Years’ Grain', r: [9, 12], set: 'open', foes: [2, 5],
    build(c) {
      c.landmark('pan_crystal', 0, 1, { s: 1.7, yaw: c.rnd(TAU) });
      c.ring('pan_crystals', 7, c.r * 0.55, { face: 'any', jitter: 0.3, s: 1.2 });
      c.nacre(c.int(40, 90), 0, -2.2);
      c.light([0, 1.4, -1], [1.6, 1, 0.8], 6);
      c.foes(0, -1, c.r * 0.5);
    },
  });
  Rooms.add('shoal.pans.one', {
    region: 'shoal', clime: 'shoal.pans', kind: 'spot', name: '', r: [3, 9], weight: 1.6, foes: [0, 1.6],
    build(c) {
      const a = back(c);
      c.landmark('pan_wife', 0, 0, { yaw: a, s: 1.04 });
      c.place('pan_lamp', cos(a) * 1.3, -sin(a) * 1.3, {});
      if (c.chance(0.5)) c.nacre(c.int(6, 22), -sin(a) * 1.1, -cos(a) * 1.1);
      if (c.chance(0.4)) c.sign('*', sin(a) * 1.4, cos(a) * 1.4, a);
      c.foes(0, 0, c.r * 0.7);
    },
  });
  Rooms.add('shoal.pans.gear', {
    region: 'shoal', clime: 'shoal.pans', kind: 'spot', name: '', r: [4, 10], weight: 1.3, foes: [0, 2.4],
    build(c) {
      const a = c.rnd(TAU);
      c.landmark(c.pick(['pan_rack', 'pan_sluice', 'pan_shelf']), 0, 0, { yaw: a });
      c.place('pan_barrow', sin(a) * 2.3, cos(a) * 2.3, { yaw: a + 0.7 });
      c.place('pan_heap', cos(a) * 2.8, -sin(a) * 2.8, { s: 0.9 });
      if (c.chance(0.4)) c.nacre(c.int(6, 22), -sin(a) * 2, -cos(a) * 2);
      c.foes(0, 0, c.r * 0.6);
    },
  });
}

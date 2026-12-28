// ───────────────────────── the Black Dunes: tar sand under a sulphur sky, and pumps that still nod over it. The flags say where it bears. Somebody has moved a few of them ─────────────────────────
{
  const FIRE = [2.6, 1.7, 0.35], P = Places('vents', 'vents.tar'), NOD = { sway: { stiff: 1, loose: 0, spin: 0, hub: 5.2 } };
  Climes.add('vents.tar', {
    region: 'vents',
    name: 'The Black Dunes',
    packs: ['clm_tar'],
    folk: { plank: 2, stone: 0.4, rope: 0.4, hull: 0.1, iron: 2.6 },
    foes: { caulker: 3, hollow: 2.6, hound: 1.3, topman: 0.9, penitent: 1.2, chorister: 1.2, mourner: 0.5, buoyman: 0 }, // he has all the pitch here that he could ever want
    dust: [0.62, 0.56, 0.5],
    fits: q => (q.hi - q.lo < 6 ? 1.5 : 0.6),
    forms: { open: 3, bowl: 1.6, shelves: 1.2, ridge: 1.2, skerries: 1, viaduct: 0.8, sink: 0.6, gorge: 0.5, stack: 0.4, warren: 0.05 },
    relief(F, R) {
      F.op(new Dunes(F.blob(0, 0, 44, { wob: 0.1 }), F.lo - 0.4, R.rnd(4.2, 5.6), { yaw: R.rnd(TAU), s: R.rnd(90), long: R.rnd(24, 31) }));
    },
    bare: ['hang', 'gate', 'over', 'wall', 'grow', 'floor', 'shore', 'edge', 'bank', 'mid', 'landmark', 'path', 'lamp'],
    kit: [
      { m: 'tar_tower', role: [], w: 8, d: 8, h: 32, r: 4, sway: { stiff: 1, loose: 0, spin: 0 }, em: 2.4, lod: 62, solid: [[-3.35, -3.35, 0.35], [3.35, -3.35, 0.35], [-3.35, 3.35, 0.35], [3.35, 3.35, 0.35], [0, 0, 0.8]] },
      { m: 'tar_pump', role: ['landmark', 'mid', 'mass'], weight: 1, w: 3, d: 8, h: 6.4, r: 1.6, ...NOD, lod: 32, solid: [[-1, -1, 0.35], [1, -1, 0.35], [-1, 1, 0.35], [1, 1, 0.35], [0, 0, 0.7], [0, 3.9, 0.5]], every: 3 },
      { m: 'tar_beast', role: 'landmark', weight: 0.7, w: 11, d: 3.4, h: 5, r: 2.6, lod: 32, solid: [[-2.4, 0, 0.8], [-1, 0, 1.2], [0.6, 0, 1.3], [2.2, 0, 1.2], [3.4, 0, 0.9]] },
      { m: 'tar_cart', role: ['bank', 'mid', 'mass'], weight: 0.7, w: 2.6, d: 4.4, h: 1.8, r: 1.4, lod: 18, solid: [[0, -0.8, 0.95], [0, 0.6, 0.8]], every: 4 },
      { m: 'tar_hands', role: ['bank', 'edge', 'mid'], weight: 0.8, s: [0.9, 1.2], w: 1.2, d: 1.2, h: 1.2, r: 0.5, lod: 11, solid: [[0, 0.1, 0.3]], every: 3 },
      { m: 'tar_vent', role: ['bank', 'wall', 'mass'], weight: 1.4, s: [0.7, 1.5], lean: 4, w: 3, d: 3, h: 2.1, r: 1.3, lod: 15, smoke: [[0, 2.1, 0, 0.4]], solid: [[0, 0, 1.1]] },
      { m: 'tar_vents', role: ['bank', 'edge', 'shore'], weight: 1.5, s: [0.7, 1.4], w: 2, d: 2, h: 0.9, r: 0.8, lod: 10, solid: [[0, 0, 0.5]] },
      { m: 'tar_seep', role: ['floor', 'shore', 'edge'], weight: 2, s: [0.7, 1.8], w: 2.6, d: 2.6, h: 0.15, r: 1.1, lod: 9, far: 44 },
      { m: 'tar_tor', role: ['mass', 'wall'], weight: 1, s: [0.75, 1.5], sink: [0.1, 0.35], lean: 4, yaw: 'any', w: 4.4, d: 4.3, h: 4.4, r: 2.27, lod: 26, solid: [[0.12, 0.12, 1.74], [0.96, -1.08, 0.9], [0.48, 1.8, 0.66]] },
      { m: 'tar_rock', role: ['bank', 'wall'], weight: 1.1, s: [0.7, 1.7], sink: [0.1, 0.3], lean: 8, yaw: 'any', w: 2.9, d: 1.8, h: 1.5, r: 1.32, lod: 13, solid: [[-0.6, 0.24, 0.9], [0.24, 0.12, 0.78]] },
      { m: 'tar_rockb', role: ['bank', 'wall'], weight: 0.9, s: [0.8, 1.9], sink: [0.1, 0.3], lean: 9, yaw: 'any', w: 2.5, d: 2.0, h: 2.5, r: 1.27, lod: 13, solid: [[-0.12, -0.12, 0.9], [0.6, -0.48, 0.54]] },
      { m: 'tar_flag', role: ['edge', 'bank'], weight: 0.8, s: [0.85, 1.15], lean: 9, w: 0.5, d: 0.3, h: 3.3, r: 0.2, sway: { loose: 0, stiff: 1, spin: 0 }, lod: 14, solid: [[0, 0, 0.12]], every: 3 },
      { m: 'tar_drums', role: ['mid', 'bank'], weight: 0.9, w: 2, d: 2, h: 0.95, r: 0.85, lod: 11, solid: [[0, 0, 0.42], [0.85, 0.3, 0.5], [-0.3, 0.85, 0.42]], every: 3 },
      { m: 'tar_torch', role: 'lamp', s: [0.95, 1.12], lean: 3, r: 0.35, w: 0.8, d: 0.8, h: 2.1, lod: 12, falls: 0.08, col: FIRE, flames: [[0, 2.12, 0, 0.26]], smoke: [[0, 2.5, 0, 0.22]], solid: [[0, 0, 0.3]] },
      { m: 'tar_plate', role: 'path', weight: 1, s: [0.85, 1.2], lift: 0.0, lod: 8, far: 40 },
    ],
    made: { iron: 'tar_pump tar_drums tar_torch tar_plate', bone: 'tar_beast', wood: 'tar_cart tar_flag' },
    heard: { tar_pump: ['ventsHook', 5, 6, 14], tar_vent: ['ventsChimney', 2, 0, 0], tar_vents: ['ventsTub', 0.4, 10, 30], tar_seep: ['ventsTub', 0.1, 9, 26] },
    wilds: { giants: { tar_pump: 2, tar_beast: 0.8, tar_vent: 0.7 }, scale: { tar_pump: [1.2, 1.9], tar_beast: [1, 1.7], tar_vent: [1.8, 3] }, lamps: 16, foot: 0.3, grove: 0.26, grow: 0, bank: 0.32, open: 0.2, brink: 0.35, most: 9 },
    terrain: {
      floor: { amp: 0.1, freq: 0.1, wet: 0.34 },
      wall: { rough: 0.5 },
      mat: 'sand', matScale: 0.5, rock: 'slag',
      coat: { m: 'cinder', s: 0.7, much: 0.16, drift: 1, hues: [['#0b0a08', 0.2], ['#2c2518', 0.45], ['#74671f', 0.7], ['#cdbb3c', 0.75]] },
      tint: { floor: ['#1d1915', '#574c39'], wet: '#0a0908', rock: ['#352e24', '#83734c'], growth: '#8f8020' },
    },
    undergrowth: [
      { kind: 'sulphur', n: 7, patch: [0.3, 0.14, 0.46], zone: [0.15, 0.7, 1.1], foot: 1.8, y: [-0.05, 40], s: [0.8, 2], low: 0.8, keep: 1.6 },
      { kind: 'deadgrass', n: 5, patch: [0.12, 0.05, 0.4], zone: [0.4, 1, 1], foot: 0.7, y: [0.1, 40], s: [0.8, 1.8], low: 0.6 },
    ],
    look: {
      L: [-0.62, 0.48, 0.45],
      LC: [3.9, 4, 2.7],
      shaft: [1.05, 0.98, 0.42],
      god: 0.8,
      fogA: [0.012, 0.012, 0.008],
      fogB: [0.086, 0.082, 0.034],
      haze: [0.02, 0.014, 0.014, 0.22, 0.034, 0.03, 0.014, 0.3, 0.072, 0.064, 0.02, 0.36],
      fogD: 0.0122,
      mist: [0.36, 2, 0.36],
      low: [0.05, 0.043, 0.006, 0.3],
      high: 0.5,
      ambU: [0.8, 0.85, 0.5],
      ambD: [0.6, 0.5, 0.25],
      ambS: [0.66, 0.5, 0.46],
      ringC: [1, 0.88, 0.3],
      exp: 1.05,
      key: [25, 8],
      sat: 1.0,
      con: 0.7,
      tintS: [0, 0.002, 0.004],
      tintH: [0.014, 0.012, -0.016],
      silt: [0.05, 0.046, 0.034],
      dust: [0.12, 0.105, 0.06],
      bornC: [1, 0.8, 0.12],
      bornD: [0.5, 0.45, 0.06],
      heat: 0.4,
      wet: 0.8,
      motes: 0.2,
      rain: 0.1,
      embers: 0.1,
      soot: 0.55,
      bubbles: 0.5,
      airC: { bubbles: [[0.3, 0.28, 0.08], [0.42, 0.38, 0.12]], rain: [[0.26, 0.24, 0.1], [0.26, 0.24, 0.1]], motes: [[0.9, 0.8, 0.25], [0.6, 0.6, 0.2]] },
    },
  });
  P.sight('The One That Stayed Lit', { m: 'tar_tower', y: -0.1, h: 32, light: { h: 28, c: [3, 1.4, 0.3], s: 5 }, off: 6, lamp: 'tar_torch', round: ['tar_drums', 'tar_vents', 'tar_hands'], n: 6, says: 'vents.tar.sight' });
  P.avenue('row', 'The Nodding Row', { m: 'tar_pump', n: 3, side: 5.4, step: 0.62, along: true, s: [0.85, 1.05], r: [13, 16] });
  P.middle('beast', 'The Thirst', { m: 'tar_beast', kind: 'treasure', rich: true, round: ['tar_hands', 'tar_vents', 'tar_rockb'], n: 5, lamp: 'tar_torch', light: [1.5, 1.2, 0.3], s: [1.05, 1.3], off: 3 });
  P.rows('drums', 'The Weighing Yard', { m: ['tar_drums', 'tar_drums', 'tar_cart', 'tar_vents'], big: 'tar_pump', gaps: 0.45, any: true });
  P.ring('grasp', 'Everybody Who Went to Help', { m: 'tar_hands', n: [7, 10], big: 'tar_cart', light: [1.4, 1.1, 0.3], s: [1, 1.4] });
  P.middle('vent', 'The Warm Cone', { m: 'tar_vent', kind: 'fight', round: ['tar_rock', 'tar_rockb', 'tar_vents'], n: 7, s: [1.5, 2], foes: [3, 5] });
  P.spot('cart', { m: ['tar_cart', 'tar_drums', 'tar_vent'], round: ['tar_vents', 'tar_hands', 'tar_rock'], lamp: 'tar_torch', gap: 2 });
  P.spot('flag', { m: 'tar_flag', round: ['tar_hands', 'tar_seep', 'tar_rockb'], brink: true, sign: true });
}

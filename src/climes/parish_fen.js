// ───────────────────────── the Toll Fens: wet land where all the old roads met. The roads have sunk, the tolls have not ─────────────────────────
{
  const RUSH = [2.4, 1.6, 0.75], P = Places('parish', 'parish.fen'), SWAY = { sway: { loose: 1.1, spin: 0 } };
  Climes.add('parish.fen', {
    region: 'parish',
    name: 'The Toll Fens',
    packs: ['clm_fen'],
    folk: { plank: 3.4, stone: 0.6, rope: 1.8, hull: 0.9, iron: 0.2 },
    foes: { caulker: 2.8, mourner: 2.6, gleaner: 1.8, hound: 0.9, chorister: 1, widow: 0.5, vigil: 0.4, topman: 0 }, // stilts are for places like this, and so are planks with somebody under them
    dust: [0.86, 0.84, 0.72],
    fits: q => (q.lo < 3 ? 1.6 : 0.5),
    forms: { open: 2.4, sink: 1.6, bowl: 1.4, skerries: 1.4, warren: 0.5, shelves: 0.7, ridge: 0.6, gorge: 0.3, stack: 0.3, viaduct: 1 },
    relief(F, R) {
      // pools and channels, and between them the humps that stay dry. Where the land lies high it has only hollows
      const low = F.lo < 2.4, y = low ? 0 : F.lo - 0.5;
      for (let i = R.int(7, 11); i > 0; i--) {
        const b = R.rnd(TAU), d = R.rnd(8, 50);
        F.level(F.blob(sin(b) * d, cos(b) * d, R.rnd(4, 9), { a: R.rnd(1, 2.4), yaw: R.rnd(TAU), wob: 0.3 }), y - R.rnd(0.18, 0.4), { m: -1, run: R.rnd(4, 7) });
      }
      for (let i = R.int(3, 5); i > 0; i--) {
        const b = R.rnd(TAU), d = R.rnd(10, 46);
        F.level(F.blob(sin(b) * d, cos(b) * d, R.rnd(3, 6), { a: R.rnd(1, 1.8), yaw: R.rnd(TAU), wob: 0.2 }), F.lo + R.rnd(0.7, 1.5), { m: 1, run: R.rnd(5, 8) });
      }
    },
    bare: ['hang', 'gate', 'over', 'wall', 'grow', 'floor', 'shore', 'edge', 'bank', 'mid', 'landmark', 'path', 'lamp'],
    kit: [
      { m: 'fen_post', role: [], w: 15, d: 15, h: 27, r: 7, lod: 74, em: 1.2, solid: [[0, 0, 1.3], ...[0.3, 1.9, 3.5, 5].map(a => [Math.sin(a) * 7.2, Math.cos(a) * 7.2, 0.25])] },
      { m: 'fen_house', role: ['landmark', 'mass'], weight: 0.9, s: [0.92, 1.1], w: 4.6, d: 5, h: 6, r: 2.8, lod: 28, em: 1.2, solid: [-1, 1].flatMap(q => [-1.9, 0, 1.9].map(x => [x, q * 1.6, 0.22])), every: 2 },
      { m: 'fen_houseb', role: 'landmark', weight: 0.5, s: [0.92, 1.1], w: 4.4, d: 4.6, h: 11, r: 2.6, lod: 36, em: 1.2, solid: [-1, 1].flatMap(q => [-1.7, 0, 1.7].map(x => [x, q * 1.5, 0.22])), every: 3 },
      { m: 'fen_willow', role: ['landmark', 'mass', 'wall'], weight: 1.5, s: [0.8, 1.3], w: 5, d: 5, h: 5.2, r: 1.8, ...SWAY, lod: 26, solid: [[0, 0, 0.55]] },
      { m: 'fen_toll', role: ['mid', 'mass'], weight: 0.6, w: 0.9, d: 7, h: 1.6, r: 1.6, sway: { stiff: 1, loose: 0, spin: 0, hub: 1.12 }, em: 1.2, lod: 22, solid: [[-0.2, 0, 0.42], [0, 5.5, 0.16]], every: 3 },
      { m: 'fen_reeds', role: ['wall', 'bank', 'shore', 'grow'], weight: 2.2, s: [0.8, 1.4], w: 2.4, d: 2.4, h: 2.8, r: 0.8, ...SWAY, lod: 15, solid: false },
      { m: 'fen_reedsb', role: ['bank', 'shore', 'grow', 'edge'], weight: 2, s: [0.8, 1.5], w: 1.8, d: 1.8, h: 2, r: 0.6, ...SWAY, lod: 13, solid: false },
      { m: 'fen_rushes', role: ['shore', 'grow', 'edge', 'bank'], weight: 1.5, s: [0.8, 1.3], w: 1.4, d: 1.4, h: 2.3, r: 0.55, ...SWAY, lod: 13, solid: false },
      { m: 'fen_stook', role: ['bank', 'mid', 'mass'], weight: 0.9, s: [0.85, 1.15], w: 2.2, d: 2.2, h: 2.4, r: 1.1, lod: 16, solid: [[0, 0, 0.95]] },
      { m: 'fen_cart', role: ['mid', 'mass'], weight: 0.45, s: [0.95, 1.1], w: 2.2, d: 5.4, h: 2, r: 1.8, lod: 17, em: 1.2, solid: [[0, -0.6, 0.95], [0, 0.7, 0.95]], every: 3 },
      { m: 'fen_punt', role: ['shore', 'mid'], weight: 0.6, w: 1.6, d: 5.4, h: 0.7, r: 1.5, lod: 16, solid: [[0, -1.5, 0.55], [0, -0.4, 0.65], [0, 0.7, 0.65], [0, 1.7, 0.5]], every: 3 },
      { m: 'fen_traps', role: ['mid', 'bank'], weight: 0.6, w: 3.3, d: 0.9, h: 2.5, r: 1.4, lod: 15, solid: [[-1.35, 0, 0.35], [1.35, 0, 0.35]], every: 3 },
      { m: 'fen_mile', role: ['bank', 'edge', 'mid'], weight: 0.8, s: [0.9, 1.25], lean: 9, w: 0.7, d: 0.4, h: 1.1, r: 0.4, lod: 12, solid: [[0, 0, 0.34]] },
      { m: 'fen_crow', role: 'mid', weight: 0.7, lean: 6, w: 1.9, d: 0.7, h: 2.3, r: 0.8, lod: 15, em: 1.3, solid: [[0, 0, 0.32]], every: 3 },
      { m: 'fen_tor', role: ['mass', 'wall'], weight: 0.6, s: [0.7, 1.3], sink: [0.15, 0.4], lean: 4, yaw: 'any', w: 5.6, d: 4.6, h: 3.4, r: 2.6, lod: 26, solid: [[0, 0, 1.9], [1.5, 0.3, 1.3], [-1.5, -0.2, 1.2]] },
      { m: 'fen_rock', role: ['bank', 'wall'], weight: 0.7, s: [0.6, 1.4], sink: [0.1, 0.35], lean: 8, yaw: 'any', w: 2.4, d: 2.1, h: 1.4, r: 1.1, lod: 13, solid: [[0, 0, 1]] },
      { m: 'fen_rockb', role: ['bank', 'wall'], weight: 0.5, s: [0.7, 1.4], sink: [0.1, 0.3], lean: 8, yaw: 'any', w: 1.8, d: 1.7, h: 2.1, r: 0.95, lod: 13, solid: [[0, 0, 0.85]] },
      { m: 'fen_straw', role: ['floor', 'shore'], weight: 1.6, s: [0.8, 1.6], w: 1.4, d: 1.4, h: 0.1, r: 0.4, lod: 7, far: 26 },
      { m: 'fen_lamp', role: 'lamp', s: [0.95, 1.12], lean: 5, r: 0.3, w: 0.5, d: 0.7, h: 2.4, lod: 13, falls: 0.1, col: RUSH, flames: [[0.03, 1.64, 0.38, 0.14]], solid: [[0, 0, 0.14]] },
      { m: 'fen_plank', role: 'path', weight: 1, s: [0.9, 1.3], lift: 0.01, lod: 9, far: 42 },
    ],
    made: { wood: 'fen_post fen_house fen_houseb fen_toll fen_cart fen_punt fen_lamp fen_crow fen_willow', rope: 'fen_stook fen_traps fen_reeds fen_reedsb fen_rushes' },
    wilds: { giants: { fen_houseb: 2, fen_willow: 2.4, fen_house: 1 }, scale: { fen_houseb: [1, 1.35], fen_willow: [1.3, 1.9], fen_house: [1, 1.2] }, lamps: 12, foot: 0.45, grove: 0.62, mass: 0.85, apart: 24, grow: 0.9, bank: 0.55, open: 0.5, brink: 0.7, lip: 0.8, along: [0.8, 1.8], most: 12 },
    terrain: {
      floor: { amp: 0.16, freq: 0.09, wet: 0.85 },
      wall: { rough: 0.75 },
      mat: 'sand', matScale: 0.5, rock: 'stone', tread: 'silt',
      coat: { m: 'wrack', s: 0.7, much: 0.32, drift: 1, hues: [['#2a281c', 0.4], ['#6d6a45', 0.6], ['#a9a06c', 0.6], ['#dcd2a0', 0.55]] },
      tint: { floor: ['#36382a', '#8a8d69'], wet: '#1b2620', rock: ['#50574a', '#989d88'], growth: '#87975a' },
    },
    undergrowth: [
      { kind: 'fenreed', n: 8, patch: [0.09, -0.12, 0.34], zone: [1.3, 1, 0.8], foot: 0.7, y: [-0.35, 40], s: [1.1, 2.6], low: 0.5 },
      { kind: 'kingcup', n: 1.8, patch: [0.2, 0.05, 0.4], zone: [1.2, 1, 0.8], foot: 1, y: [-0.05, 40], s: [0.7, 1.3], low: 0.8, keep: 1.4 },
    ],
    look: {
      L: [0.62, 0.4, 0.56],
      LC: [3.2, 3.8, 2.5],
      shaft: [1.05, 1.1, 0.9],
      god: 1.1,
      fogA: [0.013, 0.021, 0.017],
      fogB: [0.082, 0.106, 0.07],
      haze: [0.011, 0.022, 0.02, 0.24, 0.03, 0.046, 0.032, 0.32, 0.066, 0.082, 0.05, 0.36],
      fogD: 0.0112,
      mist: [0.8, 1.7, 0.3],
      high: 0.5,
      ambU: [0.65, 0.85, 0.68],
      ambD: [0.5, 0.55, 0.38],
      ambS: [0.42, 0.62, 0.42],
      ringC: [0.92, 1, 0.78],
      exp: 0.99,
      key: [29, 10],
      sat: 0.92,
      con: 0.58,
      tintS: [0, 0.006, 0.006],
      tintH: [0.012, 0.012, 0],
      silt: [0.17, 0.18, 0.14],
      bornC: [1, 0.86, 0.5],
      bornD: [0.45, 0.6, 0.4],
      stirC: [0.7, 0.95, 0.55],
      sway: [0.6, 1.25],
      canopy: 0,
      nets: 0.45,
      wet: 0.75,
      motes: 0.7,
      spores: 0.3,
      rain: 0.15,
      airC: { motes: [[0.9, 0.95, 0.7], [1, 0.95, 0.65]], spores: [[0.75, 0.75, 0.55], [0.9, 0.9, 0.7]], rain: [[0.42, 0.47, 0.43], [0.42, 0.47, 0.43]] },
    },
  });
  P.sight('Every Way There Is', { m: 'fen_post', y: -0.1, h: 27, light: { h: 14, c: RUSH, s: 3 }, off: 7, lamp: 'fen_lamp', round: ['fen_mile', 'fen_reeds', 'fen_toll'], n: 6, says: 'parish.fen.sight' });
  P.avenue('tolls', 'The Nine Tolls', { m: 'fen_toll', n: 3, side: 4.2, step: 0.6, s: [0.95, 1.05], kind: 'fight', foes: [2, 4] });
  P.middle('house', 'The Toll House', { m: 'fen_house', kind: 'quiet', round: ['fen_traps', 'fen_punt', 'fen_reeds', 'fen_mile'], n: 5, lamp: 'fen_lamp', sign: true, off: 4, s: [1, 1.08] });
  P.rows('stooks', 'The Cut Reeds', { m: ['fen_stook', 'fen_stook', 'fen_traps', 'fen_reeds'], big: 'fen_willow', gaps: 0.42, any: true, s: [0.9, 1.1], foes: [3, 5] });
  P.ring('miles', 'Where They Counted From', { m: 'fen_mile', n: [7, 10], big: 'fen_crow', light: [1.7, 1.15, 0.5], s: [1, 1.3] });
  P.middle('coach', 'The Last Coach', { m: 'fen_cart', kind: 'quiet', round: ['fen_reeds', 'fen_mile', 'fen_rushes'], n: 6, sign: true, off: 2.8, s: [1.05, 1.15] });
  P.spot('punt', { m: 'fen_punt', round: ['fen_rushes', 'fen_reedsb', 'fen_traps'], brink: true, lamp: 'fen_lamp', gap: 1.9 });
  P.spot('crow', { m: 'fen_crow', round: ['fen_stook', 'fen_reedsb', 'fen_mile'], sign: true });
}

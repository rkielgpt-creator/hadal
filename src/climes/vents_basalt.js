// ───────────────────────── the Organ Steps: lava that stood still in pillars, warm water between them, and every one of them has a note ─────────────────────────
{
  const GAS = [0.62, 1.9, 1.7], P = Places('vents', 'vents.basalt'), GLOW = { sway: { stiff: 1, loose: 0, spin: 0 }, em: 1.2 }, STEP = { sway: { stiff: 1, loose: 0, spin: 0, wakes: 1 }, em: 1.6 };
  Climes.add('vents.basalt', {
    region: 'vents',
    name: 'The Organ Steps',
    packs: ['clm_basalt'],
    folk: { plank: 1.2, stone: 2.8, rope: 0.4, hull: 0.1, iron: 1.6 },
    foes: { chorister: 2.1, penitent: 2.6, hollow: 1.4, vigil: 0.9, mourner: 0.4, caulker: 0.6, buoyman: 0, topman: 0 }, // an organ, a choir, and those who kneel
    dust: [0.84, 0.86, 0.9],
    fits: q => (q.hi - q.lo > 5 ? 1.4 : 0.8),
    forms: { shelves: 2, stack: 1.8, ridge: 1.6, bowl: 1.2, gorge: 1.1, open: 0.9, sink: 0.9, viaduct: 0.6, warren: 0.3 },
    relief(F, R) {
      for (let i = R.int(4, 6); i > 0; i--) {
        const b = R.rnd(TAU), d = R.rnd(14, 46), x = sin(b) * d, z = cos(b) * d;
        F.op(new Hexes(F.blob(x, z, R.rnd(9, 15), { a: R.rnd(1, 1.7), yaw: R.rnd(TAU), wob: 0.2 }), { size: R.rnd(2.8, 3.4), rise: 0.62, jag: 0.8, s: R.rnd(90) }));
      }
    },
    bare: ['hang', 'gate', 'over', 'wall', 'grow', 'floor', 'shore', 'edge', 'bank', 'mid', 'landmark', 'path', 'lamp'],
    kit: [
      { m: 'bas_organ', role: [], w: 20, d: 10, h: 27, r: 8, ...GLOW, lod: 74, solid: [[0, -0.6, 2.9], [3.4, -0.6, 2.9], [-3.4, -0.6, 2.9], [6.8, -0.6, 2.8], [-6.8, -0.6, 2.8], [-5, 2.6, 1.7], [-2.2, 2.6, 1.7], [0.6, 2.6, 1.7], [3.4, 2.6, 1.7], [6, 2.6, 1.7], [-1.6, 5.3, 0.4], [-0.6, 5.35, 0.4], [0.4, 5.35, 0.4], [1.4, 5.3, 0.4]] },
      { m: 'bas_high', role: ['landmark', 'mass'], weight: 1.2, s: [0.8, 1.3], w: 6.6, d: 5, h: 9.2, r: 2.6, lod: 34, solid: [[0, 0, 2.3], [2, 0, 1.4], [-2, 0, 1.4]] },
      { m: 'bas_wall', role: ['wall', 'mass'], weight: 1.4, s: [0.85, 1.2], w: 8.6, d: 3, h: 6, r: 2.4, lod: 28, solid: [[-3.2, -0.4, 1.3], [-1.6, -0.4, 1.4], [0, -0.4, 1.4], [1.6, -0.4, 1.4], [3.2, -0.4, 1.3]] },
      { m: 'bas_stack', role: ['bank', 'wall', 'mass'], weight: 1.3, s: [0.7, 1.4], w: 4.2, d: 3.8, h: 4.8, r: 2, lod: 22, solid: [[0, 0, 1.9]] },
      { m: 'bas_stackb', role: ['bank', 'mid'], weight: 1.5, s: [0.7, 1.4], w: 3.2, d: 3.2, h: 2.8, r: 1.6, lod: 17, solid: [[0.2, 0, 1.5]] },
      { m: 'bas_low', role: ['bank', 'edge', 'shore'], weight: 1.7, s: [0.7, 1.3], w: 3.8, d: 3, h: 1.1, r: 1.6, lod: 14, solid: [[-0.7, 0, 1], [0.7, 0, 1]] },
      { m: 'bas_fan', role: ['landmark', 'mass'], weight: 0.9, s: [0.8, 1.4], w: 9, d: 2.6, h: 6.2, r: 2.4, lod: 28, solid: [[0, 0, 1.3], [1.5, 0, 1.1], [-1.5, 0, 1.1], [3, 0, 0.9], [-3, 0, 0.9]], every: 2 },
      { m: 'bas_pipe', role: ['mid', 'mass', 'landmark'], weight: 0.9, s: [0.8, 1.4], w: 2, d: 2, h: 4.7, r: 1.1, ...GLOW, lod: 20, solid: [[0, 0, 0.95]], every: 2 },
      { m: 'bas_vent', role: ['mid', 'bank', 'shore'], weight: 0.8, s: [0.8, 1.3], w: 3.2, d: 3.2, h: 1.2, r: 1.6, ...GLOW, lod: 16, solid: [[0, 0, 1.5]], every: 3 },
      { m: 'bas_drums', role: ['bank', 'mid', 'edge'], weight: 1, s: [0.8, 1.2], w: 5.2, d: 1.8, h: 0.9, r: 1.3, lod: 14, solid: [[-2, 0, 0.5], [-1, 0.1, 0.5], [0.2, 0, 0.5], [1.5, 0.25, 0.5], [2.5, -0.7, 0.4]] },
      { m: 'bas_mallets', role: 'mid', weight: 0.6, w: 2.3, d: 0.8, h: 2, r: 1.1, lod: 13, solid: [[-0.9, 0.1, 0.25], [0, 0.15, 0.35], [0.9, 0.1, 0.25]], every: 4 },
      { m: 'bas_rock', role: ['bank', 'wall'], weight: 0.8, s: [0.6, 1.5], sink: [0.1, 0.3], lean: 8, yaw: 'any', w: 2.5, d: 2.2, h: 1.5, r: 1.2, lod: 13, solid: [[0, 0, 1.05]] },
      { m: 'bas_rockb', role: ['bank', 'wall'], weight: 0.6, s: [0.7, 1.5], sink: [0.1, 0.3], lean: 8, yaw: 'any', w: 1.9, d: 1.8, h: 2.3, r: 1, lod: 13, solid: [[0, 0, 0.88]] },
      { m: 'bas_chips', role: ['floor', 'shore', 'bank'], weight: 1.5, s: [0.8, 1.6], w: 1.4, d: 1.4, h: 0.1, r: 0.4, lod: 7, far: 26 },
      { m: 'bas_lamp', role: 'lamp', s: [0.95, 1.15], lean: 1, r: 0.6, w: 1.1, d: 1.1, h: 1.6, lod: 13, falls: 0.03, col: GAS, ...GLOW, flames: [[0, 1.4, 0, 0.24]], solid: [[0, 0, 0.55]] },
      { m: 'bas_tile', role: 'path', weight: 1, s: [0.85, 1.25], lift: 0, ...STEP, lod: 10, far: 46 },
    ],
    made: { stone: 'bas_organ bas_high bas_wall bas_stack bas_stackb bas_low bas_fan bas_pipe bas_vent bas_drums bas_lamp bas_tile', wood: 'bas_mallets' },
    wilds: { giants: { bas_high: 3, bas_fan: 1.4, bas_pipe: 1 }, scale: { bas_high: [1.2, 2.2], bas_fan: [1.2, 2], bas_pipe: [1.4, 2.2] }, lamps: 13, foot: 0.55, grove: 0.42, mass: 0.9, apart: 23, grow: 0.35, bank: 0.4, open: 0.3, brink: 0.5, most: 12 },
    terrain: {
      floor: { amp: 0.06, freq: 0.1, wet: 0.35 },
      wall: { rough: 0.5 },
      mat: 'sand', matScale: 0.5, rock: 'stone', tread: 'stone',
      coat: { m: 'cinder', s: 0.75, much: 0.3, drift: 1, hues: [['#0f1518', 0.3], ['#2c3a40', 0.45], ['#5f7377', 0.5], ['#a9c9c4', 0.4]] },
      tint: { floor: ['#323d43', '#77868a'], wet: '#153033', rock: ['#2f3a41', '#6f7e85'], growth: '#3f7f74' },
    },
    undergrowth: [
      { kind: 'zeolite', n: 2, patch: [0.24, 0.06, 0.4], zone: [0.3, 0.8, 1.3], foot: 1.8, y: [-0.05, 40], s: [0.9, 1.9], low: 0.9, keep: 2 },
      { kind: 'inkgrass', n: 5, patch: [0.12, 0, 0.4], zone: [0.5, 1, 1], foot: 0.7, y: [0, 40], s: [0.8, 1.7], low: 0.6 },
    ],
    look: {
      L: [-0.5, 0.7, 0.5],
      LC: [2.6, 3.7, 3.8],
      shaft: [0.7, 1.05, 1.1],
      god: 0.9,
      fogA: [0.005, 0.014, 0.017],
      fogB: [0.045, 0.095, 0.1],
      haze: [0.005, 0.017, 0.023, 0.2, 0.018, 0.042, 0.046, 0.28, 0.06, 0.066, 0.052, 0.3],
      fogD: 0.0118,
      mist: [0.5, 2.0, 0.34],
      high: 0.5,
      ambU: [0.45, 0.8, 0.9],
      ambD: [0.4, 0.6, 0.6],
      ambS: [0.3, 0.62, 0.75],
      ringC: [0.45, 1, 0.92],
      exp: 1.1,
      key: [26, 9],
      sat: 1.02,
      con: 0.6,
      tintS: [0, 0.008, 0.012],
      tintH: [0.006, 0.01, 0.008],
      silt: [0.08, 0.1, 0.105],
      bornC: [0.5, 1, 0.92],
      bornD: [0.15, 0.6, 0.6],
      stirC: [0.3, 1.1, 1.0],
      sway: [0.4, 1.1],
      canopy: 0,
      nets: 0.7,
      wet: 0.6,
      motes: 0.4,
      ash: 0,
      bubbles: 0.7,
      rain: 0,
      airC: { bubbles: [[0.35, 0.6, 0.58], [0.5, 0.8, 0.76]], motes: [[0.5, 1, 0.95], [0.8, 1, 0.95]] },
    },
  });
  P.sight('The Great Organ', { m: 'bas_organ', front: 1, y: -0.2, h: 27, light: { h: 6.4, c: GAS, s: 3.4 }, off: 9, lamp: 'bas_lamp', round: ['bas_mallets', 'bas_low', 'bas_drums'], n: 5, says: 'vents.basalt.sight' });
  P.rows('keys', 'The Practice Yard', { m: ['bas_stackb', 'bas_low', 'bas_stack', 'bas_pipe'], big: 'bas_fan', dx: 5, dz: 4.4, gaps: 0.4, any: true, s: [0.75, 1], foes: [3, 5] });
  P.avenue('nave', 'The Long Chord', { m: ['bas_high', 'bas_high', 'bas_pipe'], n: 3, side: 5.8, step: 0.6, s: [0.8, 1.05], r: [13, 16] });
  P.middle('harp', 'The Harp', { m: 'bas_fan', round: ['bas_low', 'bas_mallets', 'bas_chips'], n: 5, lamp: 'bas_lamp', s: [1.25, 1.6], off: 3.4, sign: true });
  P.ring('breath', 'The Breathing Room', { m: ['bas_vent', 'bas_pipe'], n: [5, 7], big: 'bas_stack', light: [0.5, 1.6, 1.5], s: [0.8, 1.05] });
  P.front('screen', 'The Closed Swell', { m: 'bas_wall', lamp: 'bas_lamp', round: ['bas_low', 'bas_drums', 'bas_mallets'], n: 4, wide: 3.2, s: [1.1, 1.25] });
  P.spot('mallets', { m: 'bas_mallets', round: ['bas_low', 'bas_stackb', 'bas_chips'], sign: true });
  P.spot('vent', { m: ['bas_vent', 'bas_drums', 'bas_pipe'], round: ['bas_low', 'bas_chips', 'bas_rock'], lamp: 'bas_lamp', gap: 2.4 });
}

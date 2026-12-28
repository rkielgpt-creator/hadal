// ───────────────────────── the Bone Terraces: a dead reef that did not stop growing. Steps with a lip, tables, horns and fans, and saints who stood still among them for too long ─────────────────────────
{
  const PEARL = [2.0, 1.5, 0.95], P = Places('shoal', 'shoal.coral');
  Climes.add('shoal.coral', {
    region: 'shoal',
    name: 'The Bone Terraces',
    packs: ['clm_coral'],
    folk: { plank: 0.8, stone: 2.6, rope: 1.4, hull: 0.8, iron: 0.1 },
    foes: { chorister: 2.6, widow: 1.5, buoyman: 0.9, vigil: 0.5, topman: 0.3, hound: 0.3 }, // a lamp deep between the branches, as on any reef
    dust: [1.14, 1.08, 1.0],
    fits: q => (q.hi > 3 ? 1.4 : 0.7),
    forms: { shelves: 3, stack: 2.2, bowl: 1.4, sink: 1.2, ridge: 1.2, gorge: 0.9, open: 0.6, viaduct: 0.5, skerries: 0.8, warren: 0.3 },
    relief(F, R) {
      // basins one below the other, each with a lip
      const a = R.rnd(TAU), y = F.lo;
      for (let i = R.int(3, 4); i > 0; i--) {
        const b = a + i * R.rnd(1.3, 1.9), d = R.rnd(18, 44), x = sin(b) * d, z = cos(b) * d, r = R.rnd(6, 10), n = R.int(2, 3);
        if (F.seen(...F.world(x, z))) continue;
        for (let k = 0; k < n; k++) F.level(F.blob(x + R.rnd(-1.5, 1.5) * k, z + R.rnd(-1.5, 1.5) * k, r * (1 - 0.27 * k), { a: R.rnd(1, 1.4), yaw: R.rnd(TAU), wob: 0.22, f: 0.09 }), y + 1.55 * (k + 1), { m: 1, run: 1.05 });
      }
    },
    bare: ['hang', 'gate', 'over', 'wall', 'grow', 'floor', 'shore', 'edge', 'bank', 'mid', 'landmark', 'path', 'lamp'],
    kit: [
      { m: 'cor_crown', role: [], w: 30, d: 26, h: 23, r: 4, lod: 62, em: 1.4, solid: [[0, 0, 2.1], [0.9, 1.4, 1.2]] },
      { m: 'cor_table', role: ['landmark', 'wall', 'mass'], weight: 0.8, s: [0.8, 1.1], w: 9, d: 9, h: 6.4, r: 3, lod: 30, solid: [[0.1, 0, 0.6]] },
      { m: 'cor_tables', role: ['bank', 'wall', 'mid', 'mass'], weight: 1.5, s: [0.7, 1.4], lean: 4, w: 3.6, d: 3.4, h: 2.6, r: 1.4, lod: 15, solid: [[0, 0, 0.35], [1.1, 0.6, 0.25], [-0.8, 0.75, 0.22]] },
      { m: 'cor_brain', role: ['bank', 'mid', 'wall'], weight: 1.1, s: [0.6, 1.4], w: 4, d: 4, h: 2.2, r: 1.8, lod: 18, solid: [[0, 0, 1.75]] },
      { m: 'cor_brains', role: ['bank', 'edge', 'shore', 'mid'], weight: 1.4, s: [0.7, 1.4], w: 2.6, d: 2.4, h: 1, r: 0.95, lod: 12, solid: [[0, 0, 0.72], [1.1, 0.4, 0.5]] },
      { m: 'cor_horn', role: ['bank', 'edge', 'shore'], weight: 1.8, s: [0.7, 1.4], lean: 4, w: 2.4, d: 2.4, h: 1.4, r: 0.8, lod: 13, solid: [[0, 0, 0.65]] },
      { m: 'cor_hornb', role: ['bank', 'wall'], weight: 1.2, s: [0.8, 1.6], lean: 4, w: 3, d: 3, h: 3, r: 0.9, lod: 17, solid: [[0, 0, 0.6]] },
      { m: 'cor_fan', role: ['wall', 'landmark', 'mass'], weight: 0.7, s: [0.8, 1.1], w: 6, d: 1.6, h: 6, r: 1.2, sway: { loose: 0.05, spin: 0 }, lod: 26, solid: [[0, 0, 0.32]], every: 3 },
      { m: 'cor_fans', role: ['bank', 'shore', 'grow'], weight: 1.4, s: [0.7, 1.4], w: 2.4, d: 1.8, h: 1.8, r: 0.7, sway: { loose: 0.05, spin: 0 }, lod: 12, far: 64, solid: [[0, 0, 0.3]] },
      { m: 'cor_pillar', role: ['bank', 'wall', 'mid', 'mass'], weight: 1, s: [0.7, 1.4], lean: 3, w: 2.6, d: 2.4, h: 4.3, r: 0.95, lod: 18, solid: [[0, 0, 0.85]] },
      { m: 'cor_plate', role: ['bank', 'edge', 'shore'], weight: 1.4, s: [0.6, 1.3], w: 1.9, d: 1.9, h: 1.2, r: 0.75, lod: 11, solid: [[0, 0, 0.6]] },
      { m: 'cor_saint', role: 'mid', weight: 0.5, w: 1.8, d: 2.2, h: 2.4, r: 0.95, lod: 16, col: PEARL, flames: [[0, 1.8, 0.9, 0.16]], solid: [[0, 0, 0.75]], every: 5 },
      { m: 'cor_clam', role: ['mid', 'bank'], weight: 0.7, s: [0.8, 1.3], w: 2.9, d: 2.5, h: 1.3, r: 1.1, lod: 13, em: 1.3, solid: [[0, -0.2, 1]], every: 4 },
      { m: 'cor_tor', role: ['mass', 'wall'], weight: 1, s: [0.75, 1.5], sink: [0.1, 0.35], lean: 4, yaw: 'any', w: 5.9, d: 4.9, h: 4.0, r: 2.8, lod: 26, solid: [[0.24, 0.12, 2.1], [-1.08, -0.36, 1.62], [1.32, 0.84, 1.5]] },
      { m: 'cor_rock', role: ['bank', 'wall'], weight: 1, s: [0.7, 1.6], sink: [0.1, 0.3], lean: 8, yaw: 'any', w: 2.6, d: 2.5, h: 2.3, r: 1.42, lod: 13, solid: [[0, -0.36, 1.02], [0.36, 0.48, 0.66]] },
      { m: 'cor_rockb', role: ['bank', 'wall'], weight: 0.8, s: [0.7, 1.6], sink: [0.1, 0.3], lean: 8, yaw: 'any', w: 1.9, d: 2.5, h: 2.5, r: 1.25, lod: 13, solid: [[-0.12, -0.36, 0.78], [0, 0.36, 0.78], [0.12, -0.24, 0.78]] },
      { m: 'cor_frags', role: ['floor', 'shore'], weight: 1.6, s: [0.8, 1.5], w: 1.4, d: 1.4, h: 0.1, r: 0.4, lod: 7, far: 26 },
      { m: 'cor_lamp', role: 'lamp', s: [0.95, 1.15], lean: 3, r: 0.4, w: 0.8, d: 0.8, h: 1.8, lod: 12, falls: 0.05, col: PEARL, still: true, em: 1.5, flames: [[0.05, 1.64, 0.02, 0.13]], solid: [[0, 0, 0.26]] },
      { m: 'cor_tile', role: 'path', weight: 1, s: [0.85, 1.25], lift: -0.02, lod: 9, far: 42 },
    ],
    made: { shell: 'cor_table cor_tables cor_brain cor_brains cor_horn cor_hornb cor_fan cor_fans cor_pillar cor_plate cor_saint cor_clam cor_lamp cor_frags' },
    wilds: { giants: { cor_table: 2, cor_fan: 1.2, cor_brain: 0.8, cor_pillar: 0.8 }, scale: { cor_table: [1.1, 1.9], cor_fan: [1, 1.6], cor_brain: [1.5, 2.6], cor_pillar: [1.5, 2.4] }, lamps: 14, foot: 0.4, grove: 0.42, grow: 0.3, bank: 0.42, open: 0.3, brink: 0.4, most: 11 },
    terrain: {
      floor: { amp: 0.1, freq: 0.12, wet: 0.36 },
      wall: { rough: 0.8 },
      mat: 'reef', matScale: 0.35, rock: 'reef',
      coat: { m: 'shingle', s: 0.72, much: 0.36, drift: 1, hues: [['#8d6f63', 0.5], ['#cfae98', 0.5], ['#eedfcc', 0.45], ['#fff6ea', 0.35]] },
      tint: { floor: ['#a48f7c', '#ecdcc6'], wet: '#4f7a78', rock: ['#a98a7c', '#f0dfcd'], growth: '#d98d82' },
    },
    undergrowth: [
      { kind: 'featherstar', n: 1.6, patch: [0.3, 0, 0.4], zone: [0.4, 1, 1.2], foot: 1.4, y: [-0.05, 40], s: [1, 1.8], low: 0.8, keep: 2.5 },
      { kind: 'rosefan', n: 1.8, patch: [0.28, 0, 0.42], zone: [0.2, 0.8, 1.4], foot: 1.6, y: [0, 40], s: [1.1, 2.4], keep: 2 },
      { kind: 'anemone', n: 2.2, patch: [0.45, 0.06, 0.42], zone: [0.4, 1, 1], foot: 1.6, y: [-0.05, 40], s: [1, 1.8], low: 0.85, keep: 2 },
      { kind: 'bonegrass', n: 4, patch: [0.13, 0.05, 0.4], zone: [0.4, 1, 1], foot: 0.6, y: [0, 40], s: [0.8, 1.5], low: 0.6 },
    ],
    look: {
      L: [0.36, 0.86, 0.34],
      LC: [2.7, 3.8, 3.8],
      shaft: [0.9, 1.08, 1.02],
      god: 0.85,
      fogA: [0.01, 0.026, 0.032],
      fogB: [0.06, 0.135, 0.145],
      haze: [0.016, 0.022, 0.036, 0.18, 0.03, 0.06, 0.072, 0.28, 0.06, 0.105, 0.118, 0.34],
      fogD: 0.0112,
      mist: [0.34, 1.7, 0.42],
      high: 0.5,
      ambU: [0.5, 0.85, 0.95],
      ambD: [0.5, 0.5, 0.5],
      ambS: [0.55, 0.5, 0.8],
      ringC: [1, 0.72, 0.6],
      exp: 0.98,
      key: [36, 12],
      sat: 1.1,
      con: 0.58,
      tintS: [-0.006, 0.006, 0.01],
      tintH: [0.014, 0.004, -0.004],
      silt: [0.22, 0.2, 0.175],
      dust: [0.45, 0.4, 0.34],
      bornC: [1, 0.62, 0.46],
      bornD: [0.2, 0.6, 0.6],
      sway: [0.9, 1.1],
      canopy: 0,
      nets: 0.45,
      wet: 0.45,
      motes: 0.7,
      rain: 0.35,
      bubbles: 0.4,
      airC: { motes: [[0.5, 0.95, 0.9], [1, 0.75, 0.6]], rain: [[0.24, 0.36, 0.36], [0.24, 0.36, 0.36]] },
    },
  });
  P.sight('The Oldest Shade', { m: 'cor_crown', y: -0.3, h: 22, light: { h: 17, c: PEARL, s: 3 }, off: 6, lamp: 'cor_lamp', round: ['cor_saint', 'cor_brains', 'cor_horn'], n: 7, says: 'shoal.coral.sight' });
  P.avenue('kneelers', 'The Kept Vigil', { m: 'cor_saint', n: 4, side: 4, kind: 'quiet', sign: true });
  P.middle('table', 'The Long Table', { m: 'cor_table', round: ['cor_tables', 'cor_brains', 'cor_plate'], n: 6, lamp: 'cor_lamp', s: [1.05, 1.3] });
  P.rows('brains', 'The Second Thoughts', { m: ['cor_brains', 'cor_plate', 'cor_horn', 'cor_pillar'], gaps: 0.42, any: true, big: 'cor_hornb' });
  P.ring('clams', 'The Closing', { m: 'cor_clam', n: [5, 7], big: 'cor_fan', light: [1.6, 1.3, 1] });
  P.middle('fans', 'The Fan Loft', { m: 'cor_fan', kind: 'fight', round: ['cor_fans', 'cor_hornb', 'cor_brains'], n: 7, foes: [3, 5] });
  P.spot('saint', { m: 'cor_saint', round: ['cor_fans', 'cor_horn', 'cor_plate'], sign: true, brink: true, s: [0.95, 1.05] });
  P.spot('clam', { m: ['cor_clam', 'cor_brain', 'cor_pillar'], round: ['cor_horn', 'cor_plate', 'cor_brains'], lamp: 'cor_lamp', gap: 2 });
}

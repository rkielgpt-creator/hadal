// ───────────────────────── the Tethered Orchard: down here fruit pulls upwards, so every tree is tied to the ground. Some of them have got away ─────────────────────────
{
  const AMBER = [2.5, 1.35, 0.42], P = Places('kelp', 'kelp.orchard'), TREE = { sway: { loose: 0.32, spin: 0 }, em: 1.15 }, LOOSE = { sway: { loose: 0.8, spin: 0.06 }, em: 1.2 };
  Climes.add('kelp.orchard', {
    region: 'kelp',
    name: 'The Tethered Orchard',
    packs: ['clm_orchard'],
    folk: { plank: 2.2, stone: 2.6, rope: 2, hull: 0.4, iron: 0.2 },
    foes: { buoyman: 2.4, topman: 1.8, gleaner: 1.9, chorister: 1.4, hound: 0.9, hollow: 0.8, fencer: 0.3, mourner: 0.5 }, // all that pulls upwards, and the pickers
    dust: [1.12, 1.0, 0.86],
    fits: q => (q.hi - q.lo < 9 ? 1.3 : 0.8),
    forms: { open: 1.7, shelves: 1.6, bowl: 1.5, ridge: 1, sink: 0.8, gorge: 0.4, viaduct: 0.4, stack: 0.5, warren: 0.3 },
    relief(F, R) {
      // terraces, each as wide as a row of trees, and a wall along every one of them
      const a = R.rnd(TAU), u = sin(a), v = cos(a), w = R.rnd(9, 12), y = F.lo, o = R.rnd(-30, -16);
      for (let i = 0, n = R.int(3, 5); i < n; i++) {
        const t = o + i * w + 21, s = R.rnd(-9, 9), x = u * t + v * s, z = v * t - u * s;
        if (!F.seen(...F.world(x, z))) F.level(F.block(x, z, R.rnd(26, 40), 21, a + R.rnd(-0.05, 0.05), { round: 5 }), y + 1.3 * (i + 1), { m: 1, run: 1.15 });
      }
    },
    bare: ['hang', 'gate', 'over', 'wall', 'grow', 'floor', 'shore', 'edge', 'bank', 'mid', 'landmark', 'path', 'lamp'],
    kit: [
      { m: 'orc_great', role: [], w: 21, d: 21, h: 31, r: 10, ...LOOSE, sway: { loose: 0.35, spin: 0 }, lod: 72, solid: Array.from({ length: 7 }, (_, i) => { const a = (i / 7) * Math.PI * 2 + 0.3; return [Math.sin(a) * 9.6, Math.cos(a) * 9.6, 0.62]; }) },
      { m: 'orc_tree', role: ['landmark', 'mid', 'mass'], weight: 1.6, s: [0.85, 1.2], lean: 5, w: 6.4, d: 5.4, h: 8, r: 1.9, ...TREE, lod: 24, solid: [[0, 0, 0.42]] },
      { m: 'orc_treeb', role: ['wall', 'mid', 'mass'], weight: 1.3, s: [0.85, 1.25], lean: 4, w: 5.6, d: 4.4, h: 6.3, r: 1.8, ...TREE, lod: 22, solid: [[0, 0, 0.38]] },
      { m: 'orc_treec', role: ['bank', 'mid', 'grow'], weight: 1.4, s: [0.8, 1.3], lean: 5, w: 3, d: 2.6, h: 5.2, r: 0.9, ...TREE, lod: 16, solid: [[0, 0, 0.24]] },
      { m: 'orc_loose', role: ['landmark', 'mass'], weight: 0.8, s: [0.9, 1.25], w: 7, d: 7, h: 12, r: 2.2, ...LOOSE, lod: 34, every: 3 },
      { m: 'orc_looseb', role: 'landmark', weight: 0.6, s: [0.9, 1.3], w: 4, d: 4, h: 15, r: 1.2, ...LOOSE, lod: 34, every: 3 },
      { m: 'orc_gone', role: ['mid', 'bank'], weight: 0.5, s: [0.8, 1.2], w: 4.8, d: 4.8, h: 1.2, r: 2, sway: { loose: 0.5, spin: 0 }, lod: 13, every: 4 },
      { m: 'orc_wall', role: 'edge', weight: 2.4, s: [0.94, 1.06], sink: [0.04, 0.12], lean: 1, w: 4.2, d: 0.7, h: 1.3, r: 0.8, lod: 15, solid: [[-1.75, 0, 0.32], [-1.05, 0, 0.32], [-0.35, 0, 0.32], [0.35, 0, 0.32], [1.05, 0, 0.32], [1.75, 0, 0.32]] },
      { m: 'orc_wallb', role: ['edge', 'bank'], weight: 1, s: [0.94, 1.06], sink: [0.04, 0.12], lean: 1, w: 4.2, d: 0.7, h: 1, r: 0.8, lod: 14, solid: [[-1.75, 0, 0.32], [-1.05, 0, 0.32], [-0.35, 0, 0.32], [1.7, 0, 0.32]] },
      { m: 'orc_gate', role: [], w: 4, d: 2.4, h: 1.9, r: 1.5, lod: 15, solid: [[-1.35, 0, 0.36], [1.35, 0, 0.36]] },
      { m: 'orc_ladder', role: 'mid', weight: 0.7, w: 1.4, d: 2.1, h: 5, r: 0.9, lod: 16, em: 1.2, solid: [[0, 0.1, 0.5]], every: 4 },
      { m: 'orc_baskets', role: ['mid', 'bank'], weight: 0.9, s: [0.9, 1.15], w: 2, d: 1.9, h: 0.6, r: 0.9, lod: 12, em: 1.3, solid: [[0, 0, 0.4], [0.95, 0.35, 0.34], [0.35, -0.85, 0.32]] },
      { m: 'orc_press', role: [], w: 3, d: 1.6, h: 2.8, r: 1.4, lod: 15, em: 1.1, solid: [[-0.9, 0, 0.35], [0, 0, 0.55], [0.9, 0, 0.35]] },
      { m: 'orc_tor', role: ['mass', 'wall'], weight: 0.7, s: [0.7, 1.3], sink: [0.1, 0.35], lean: 4, yaw: 'any', w: 5.8, d: 3.2, h: 3.9, r: 2.4, lod: 26, solid: [[-0.36, 0.24, 1.62], [1.08, -0.12, 1.26], [-2.64, 0.84, 0.66]] },
      { m: 'orc_rock', role: ['bank', 'wall'], weight: 0.9, s: [0.6, 1.4], sink: [0.1, 0.3], lean: 8, yaw: 'any', w: 2.3, d: 2.5, h: 1.6, r: 1.2, lod: 13, solid: [[0, 0.36, 1.02]] },
      { m: 'orc_rockb', role: ['bank', 'wall'], weight: 0.6, s: [0.7, 1.4], sink: [0.1, 0.3], lean: 8, yaw: 'any', w: 2.3, d: 1.8, h: 2.2, r: 1.1, lod: 13, solid: [[0, 0.12, 0.9]] },
      { m: 'orc_fallen', role: ['floor', 'shore'], weight: 1.4, s: [0.9, 1.6], w: 1.4, d: 1.4, h: 0.1, r: 0.4, lod: 7, far: 26 },
      { m: 'orc_lamp', role: 'lamp', s: [0.95, 1.12], lean: 3, r: 0.35, w: 0.7, d: 0.5, h: 2.5, lod: 13, falls: 0.06, col: AMBER, still: true, em: 1.5, sway: { loose: 1.4, spin: 0 }, flames: [[0.06, 2.1, 0, 0.17]], solid: [[0, 0, 0.16]] },
      { m: 'orc_slab', role: 'path', weight: 1, s: [0.85, 1.3], lift: -0.02, lod: 9, far: 42 },
    ],
    made: { wood: 'orc_tree orc_treeb orc_treec orc_ladder orc_press orc_gate orc_loose orc_looseb', rope: 'orc_baskets orc_lamp' },
    wilds: { giants: { orc_loose: 3, orc_looseb: 2, orc_tree: 1.5 }, scale: { orc_loose: [1.2, 1.9], orc_looseb: [1.2, 1.9], orc_tree: [1.4, 2] }, lamps: 13, foot: 0.3, brink: 1, lip: 0.9, along: [0.96, 1.2], grove: 0.42, mass: 0.95, apart: 20, grow: 0.6, bank: 0.3, open: 0.3, most: 13 },
    terrain: {
      floor: { amp: 0.14, freq: 0.08, wet: 0.2 },
      wall: { rough: 0.7 },
      mat: 'sand', matScale: 0.5, rock: 'stone', tread: 'moss',
      coat: { m: 'litter', s: 0.62, much: 0.34, drift: 1, hues: [['#5c4630', 0.85], ['#c77f8c', 0.6], ['#f0b7bb', 0.5], ['#fbe6df', 0.45]] },
      tint: { floor: ['#4a442b', '#9c9565'], wet: '#2a251a', rock: ['#6b6457', '#b5ab95'], growth: '#76793f' },
    },
    undergrowth: [
      { kind: 'orchgrass', n: 9, patch: [0.1, -0.2, 0.34], zone: [0.6, 1, 1], foot: 0.5, y: [0, 40], s: [0.8, 1.7], low: 0.6 },
      { kind: 'campion', n: 2.2, patch: [0.2, 0.08, 0.4], zone: [0.5, 1, 1.2], foot: 0.8, y: [0, 40], s: [0.9, 1.7], keep: 1.6 },
      { kind: 'windfall', n: 1.6, patch: [0.16, 0.02, 0.4], zone: [0.6, 1, 1], foot: 1.6, y: [0, 40], s: [1, 1.7], keep: 2 },
    ],
    look: {
      L: [0.72, 0.44, -0.34],
      LC: [4.9, 3.9, 2.3],
      shaft: [1.3, 0.85, 0.7],
      god: 1.05,
      fogA: [0.018, 0.012, 0.022],
      fogB: [0.145, 0.095, 0.06],
      haze: [0.02, 0.012, 0.032, 0.2, 0.055, 0.03, 0.042, 0.28, 0.115, 0.07, 0.045, 0.34],
      fogD: 0.0096,
      mist: [0.34, 2.4, 0.4],
      high: 0.5,
      ambU: [0.9, 0.75, 0.85],
      ambD: [0.6, 0.5, 0.5],
      ambS: [0.75, 0.42, 0.9],
      ringC: [1, 0.68, 0.4],
      exp: 1.05,
      key: [29, 10],
      sat: 1.0,
      con: 0.6,
      tintS: [0.004, 0, 0.012],
      tintH: [0.018, 0.008, 0],
      silt: [0.2, 0.125, 0.1],
      bornC: [1, 0.62, 0.28],
      bornD: [0.8, 0.34, 0.42],
      stirC: [1.1, 0.55, 0.4],
      sway: [0.5, 1.05],
      canopy: 0,
      nets: 0.6,
      wet: 0.32,
      motes: 1.2,
      spores: 0.6,
      rain: 0,
      airC: { motes: [[1.2, 0.62, 0.68], [1.25, 0.85, 0.42]], spores: [[0.85, 0.5, 0.52], [0.95, 0.75, 0.68]] },
    },
  });
  P.sight('The Tree That Would Not Stay', { m: 'orc_great', h: 31, light: { h: 21, c: AMBER, s: 3.6 }, under: true, lamp: 'orc_lamp', round: ['orc_baskets', 'orc_treec', 'orc_ladder'], n: 5, says: 'kelp.orchard.sight' });
  P.rows('rows', 'The Long Picking', { m: ['orc_tree', 'orc_treeb', 'orc_treec', 'orc_treec'], gaps: 0.3, dx: 6.2, dz: 5.4, any: true, s: [0.78, 1.02], r: [13, 16], foes: [3, 5] });
  P.avenue('walk', 'The Tied Walk', { m: ['orc_tree', 'orc_treeb'], n: 3, side: 4.8, step: 0.58, s: [0.85, 1.05], r: [12, 15] });
  P.middle('gone', 'Where One Got Away', { m: 'orc_gone', kind: 'quiet', round: ['orc_baskets', 'orc_ladder', 'orc_rock', 'orc_wallb'], n: 5, s: [1.25, 1.6], sign: true, off: 3.4 });
  P.ring('press', 'The Press', { m: ['orc_tree', 'orc_treeb'], n: [5, 7], at: 0.72, big: 'orc_press', light: [2.2, 1.2, 0.45], s: [0.8, 1] });
  P.spot('ladder', { m: 'orc_ladder', round: ['orc_baskets', 'orc_fallen', 'orc_treec'], sign: true });
  P.spot('baskets', { m: 'orc_baskets', round: ['orc_treec', 'orc_rock', 'orc_wallb'], lamp: 'orc_lamp' });
  P.spot('gate', { m: 'orc_gate', round: ['orc_wallb', 'orc_treec', 'orc_fallen'], from: 3, sign: true });
}

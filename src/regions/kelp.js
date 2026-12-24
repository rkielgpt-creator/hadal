// ───────────────────────── the Long Kelp: a forest stretched between the sea and the ground (docs/regions/kelp.md) ─────────────────────────
{
  const FRUIT = [1.45, 1.22, 0.34], // glow of air-bladders: greener and softer than a lantern
    T = 5; // degrees of tilt nobody notices
  // Pieces that go up into the sea spread out forty metres overhead, so their bounds say nothing about the ground they need:
  // w, d, h and r here are what a body on the floor meets.
  const kit = [
    // ── the forest
    { m: 'kel_stand', role: 'wall', weight: 3, s: [0.95, 1.18], sink: [0.06, 0.2], lean: 1.5, w: 6, d: 2.2, h: 9, r: 2.5, sway: { loose: 0 }, lod: 20, solid: [[-2.3, 0, 0.7], [-1.15, 0, 0.75], [0, 0, 0.75], [1.15, 0, 0.75], [2.3, 0, 0.7]] },
    { m: 'kel_standb', role: ['wall', 'grow'], weight: 2, s: [0.95, 1.25], sink: [0.06, 0.2], lean: 2, w: 3.7, d: 2, h: 9, r: 1.5, sway: { loose: 0 }, lod: 18, solid: [[-1.1, 0, 0.65], [0, 0, 0.7], [1.1, 0, 0.65]] },
    { m: 'kel_rootwall', role: ['wall', 'bank'], weight: 1.8, s: [0.9, 1.35], sink: [0.1, 0.3], w: 4.9, d: 2, h: 2.6, r: 2, sway: { loose: 0 }, lod: 16, solid: [[-2, 0, 0.7], [-1, 0, 0.85], [0, 0, 0.9], [1, 0, 0.85], [2, 0, 0.7]] },
    { m: 'kel_trunk', role: ['wall', 'landmark'], weight: 1, s: [0.92, 1.25], sink: [0.05, 0.2], lean: 1.5, w: 3.5, d: 3.3, h: 11, r: 1.6, sway: { loose: 0 }, lod: 22, solid: [[0, 0, 1.3]] },
    { m: 'kel_trunkb', role: ['wall', 'grow'], weight: 0.9, s: [0.9, 1.3], sink: [0.05, 0.2], lean: 2.5, w: 2.7, d: 2.6, h: 11, r: 1.25, sway: { loose: 0 }, lod: 18, solid: [[0, 0, 0.95]] },
    { m: 'kel_ladder', role: 'grow', weight: 3.4, s: [0.9, 1.2], sink: [0.02, 0.1], lean: 1.5, w: 1, d: 1, h: 9, r: 0.5, sway: { loose: 0.15 }, lod: 13, far: 70 },
    { m: 'kel_curtain', role: 'grow', weight: 0.8, s: [0.95, 1.15], lean: 0, w: 4.4, d: 1, h: 7.4, r: 1.4, sway: { loose: 0.1 }, lod: 16, far: 80 },
    { m: 'kel_spire', role: 'spire', s: [0.95, 1.2], w: 16, d: 9, h: 40, r: 7, sway: { loose: 0 }, lod: 30 },
    { m: 'kel_canopy', role: 'hang', weight: 1.4, s: [0.9, 1.3], y: [41.5, 43], sway: { loose: 0, spin: 0.25 }, lod: 40 },
    // ── lower growth
    { m: 'kel_boulder', role: ['bank', 'mid'], weight: 1.6, s: [0.8, 1.7], sink: [0.05, 0.2], lean: T, w: 2.2, d: 1.8, r: 1, sway: { loose: 0.05 }, lod: 13, solid: [[0, 0, 0.92], [0.95, 0.55, 0.3]] },
    { m: 'kel_bull', role: 'grow', weight: 0.9, s: [0.85, 1.15], sink: [0.03, 0.1], w: 1.6, d: 1.6, h: 5, r: 0.7, sway: { loose: 0.5 }, lod: 13, col: FRUIT, still: true, flames: [[0.32, 4.65, 0.17, 0.13], [-0.6, 3.55, 0.33, 0.13], [0.21, 2.71, -0.89, 0.12], [0.82, 1.72, 0.78, 0.1]], solid: [[0, 0, 0.35]] },
    { m: 'kel_bullb', role: ['bank', 'shore'], weight: 0.8, s: [0.8, 1.2], sink: [0.03, 0.08], w: 1.4, d: 1.4, r: 0.6, sway: { loose: 0.6 }, lod: 11, far: 60, col: FRUIT, still: true, flames: [[-0.62, 1.94, -0.24, 0.1], [0.8, 1.31, -0.48, 0.09], [-0.02, 0.84, 1.3, 0.08]] },
    { m: 'kel_palm', role: ['bank', 'edge', 'shore'], weight: 2.4, s: [0.7, 1.25], sink: [0, 0.05], w: 1, d: 1, r: 0.5, sway: { loose: 0.4 }, lod: 9, far: 42 },
    { m: 'kel_fern', role: ['bank', 'edge', 'shore'], weight: 1.8, s: [0.65, 1.3], sink: [0, 0.05], w: 0.9, d: 0.9, r: 0.45, sway: { loose: 0.4 }, lod: 9, far: 42 },
    { m: 'kel_urchins', role: 'shore', weight: 0.5, s: [0.7, 1.2], lod: 7, far: 30 },
    // ── ways and floors
    { m: 'kel_gate', role: 'gate', span: 2.7, weight: 1, sink: [0.05, 0.15], d: 1.6, h: 7, r: 3.4, sway: { loose: 0 }, lod: 20, col: FRUIT, still: true, flames: [[0, 3.92, 0.12, 0.14]], solid: [[-3.25, 0, 0.62], [3.25, 0, 0.62]] },
    { m: 'kel_withy', role: 'lamp', s: [0.95, 1.12], sink: [0.02, 0.06], lean: 4, r: 0.35, w: 0.7, d: 0.6, lod: 13, falls: 0.08, col: FRUIT, still: true, flames: [[0.505, 2.09, 0, 0.13]], solid: [[0, 0, 0.2]] },
    { m: 'kel_line', role: 'over', span: 3.1, gap: 26, s: [1, 1.1], d: 0.7, r: 3.4, sway: { loose: 0 }, lod: 14, solid: [[-3.5, 0, 0.18], [3.55, 0.05, 0.18]] },
    { m: 'kel_rounds', role: 'path', weight: 3, s: [0.92, 1.15], lift: -0.012, lod: 9, far: 50 },
    { m: 'kel_mat', role: 'path', weight: 0.7, s: [0.95, 1.1], lift: 0, lod: 8, far: 34 },
    { m: 'kel_litter', role: 'floor', weight: 3, s: [0.8, 1.3], lod: 8, far: 30 },
    // ── what people left
    { m: 'kel_shroud', role: [], w: 0.7, d: 0.6, h: 2.4, r: 0.4, sway: { loose: 0 }, lod: 13, col: FRUIT, still: true, flames: [[0.05, 2.43, 0.23, 0.1]], solid: [[0, -0.1, 0.34]] },
    { m: 'kel_sling', role: [], w: 0.7, d: 0.6, h: 2.2, r: 0.4, sway: { loose: 0 }, lod: 13, solid: [[0, -0.1, 0.3]] },
    { m: 'kel_lamp', role: [], w: 0.4, d: 0.4, h: 0.1, r: 0.2, sway: { loose: 0.3, spin: 0.5 }, lod: 11, far: 60, col: FRUIT, still: true, flames: [[0, -0.26, 0, 0.13]] },
    { m: 'kel_rack', role: 'mid', weight: 1, w: 3.6, d: 1.5, h: 2.3, r: 1.6, sway: { loose: 0 }, lod: 13, solid: [[-1.6, 0, 0.5], [-0.8, 0.05, 0.36], [0, 0.05, 0.36], [0.8, 0.05, 0.36], [1.6, 0, 0.55]] },
    { m: 'kel_stump', role: ['mid', 'bank'], weight: 0.9, s: [0.85, 1.35], sink: [0, 0.08], w: 1.8, d: 1.8, r: 0.9, sway: { loose: 0 }, lod: 11, solid: [[0, 0, 0.72]], every: 4 },
    { m: 'kel_log', role: 'mid', weight: 0.8, s: [0.9, 1.15], sink: [0.05, 0.15], w: 7.2, d: 1.4, h: 1.2, r: 2, sway: { loose: 0 }, lod: 14, solid: [[-3, -0.2, 0.5], [-2.1, -0.15, 0.52], [-1.2, -0.05, 0.52], [-0.3, 0, 0.52], [0.6, 0.05, 0.52], [1.5, 0.12, 0.52], [2.4, 0.18, 0.52], [3.2, 0.2, 0.5]], every: 5 },
    { m: 'kel_coracle', role: 'bank', weight: 0.5, s: [0.95, 1.1], sink: [0, 0.06], lean: 7, w: 1.9, d: 1.6, r: 0.9, lod: 12, solid: [[0, 0, 0.78]], every: 7 },
    { m: 'kel_coracles', role: 'hang', weight: 1, s: [0.9, 1.15], y: [7.5, 15], sway: { loose: 0.12, spin: 0.5 }, lod: 20, w: 3.4, d: 3, r: 1.7 },
    { m: 'kel_creel', role: 'bank', weight: 0.5, s: [0.95, 1.1], w: 1.2, d: 0.9, r: 0.45, lod: 10, far: 50, solid: [[0, 0, 0.3]], every: 6 },
    { m: 'kel_kiln', role: 'landmark', weight: 0.6, w: 3.2, d: 3.4, h: 1.5, r: 1.8, lod: 16, solid: [[0, 0, 1.62]] },
    { m: 'kel_tally', role: [], w: 1.1, d: 0.5, r: 0.45, lod: 12, solid: [[0, 0, 0.24]] },
    { m: 'kel_things', role: [], w: 2, d: 1.3, r: 0.8, lod: 9, far: 45, solid: [[0, 0, 0.5], [-0.95, -0.15, 0.32]] },
    { m: 'kel_washing', role: [], w: 6.4, d: 0.8, h: 2.3, r: 3, sway: { loose: 0 }, lod: 15, solid: [[-3.1, 0, 0.18], [3.1, 0, 0.18]] },
    { m: 'kel_trestle', role: [], w: 0.9, d: 4, h: 1.3, r: 0.6, lod: 11, solid: [[0, 0, 0.42], [0, 1, 0.34], [0, 2, 0.34], [0, 3, 0.34]] },
    { m: 'kel_crust', role: [], w: 2.8, d: 2.8, h: 0.1, r: 1.4, lod: 12 },
    { m: 'kel_fist', role: [], w: 3.4, d: 3, h: 5, r: 1.5, sway: { loose: 0, spin: 0.2 }, lod: 20 },
    { m: 'kel_hollow', role: [], w: 11, d: 11, h: 11, r: 5.4, sway: { loose: 0 }, lod: 30, solid: [0.62, 1.02, 1.45, 1.92, 2.48, 3.76, 4.26, 4.75, 5.25, 5.7].map(a => [Math.sin(a) * 5.05, Math.cos(a) * 5.05, 0.62]) },
    { m: 'kel_ropewalk', role: [], w: 27, d: 1.2, h: 23, r: 12, sway: { loose: 0 }, lod: 40 },
    { m: 'kel_tower', role: [], w: 5.6, d: 5.6, h: 27, r: 2.9, sway: { loose: 0 }, lod: 40, solid: [[-2.3, -2.3, 0.45], [2.3, -2.3, 0.45], [-2.3, 2.3, 0.45], [2.3, 2.3, 0.45], [0, 0, 1.6]] },
  ];
  Regions.add('kelp', {
    name: 'The Long Kelp',
    sub: 'The last rope between the sea and the ground',
    order: 2,
    packs: ['env_kelp'],
    chain: ['kelp.lead', [2, 3], 'kelp.hand', [2, 3], 'kelp.wayup', [2, 3], 'kelp.twolight'],
    rooms: { fight: 4, quiet: 2.2, vista: 1, treasure: 1 },
    foes: { hound: 4, gleaner: 2, fencer: 1.4 },
    fork: 0.5,
    side: 0.6,
    way: { w: [1.9, 2.6], len: [16, 27], bend: 0.85, lamps: 12.5 },
    terrain: {
      level: [-0.06, 3.4],
      floor: { amp: 0.17, freq: 0.1, wet: 0.3 },
      bank: { w: [3.4, 6.2], drop: 0.42 },
      wall: { h: [1.4, 4.6], steep: 0.7, rough: 0.8, cover: 0.86, at: 2 },
      open: 0.42,
      mat: 29, // moss, by number until terrain.js knows the newer layers by name
      matScale: 0.8,
      rock: 'stone',
      tint: { floor: ['#23241a', '#575433'], wet: '#14130f', rock: ['#28243a', '#57506a'], growth: '#3a4419' },
    },
    kit,
    far: { m: 'kel_twolight', s: 1.6, y: -1 },
    look: {
      L: [0.22, 0.8, 0.56],
      LC: [4.5, 4.7, 2.5],
      shaft: [1.12, 1.05, 0.72],
      god: 2.2,
      fogA: [0.0125, 0.0098, 0.0225],
      fogB: [0.072, 0.095, 0.04],
      fogD: 0.021,
      mist: [0.42, 1.9, 0.36],
      ambU: [0.165, 0.235, 0.135],
      ambD: [0.115, 0.076, 0.16],
      ringC: [0.95, 1, 0.35],
      exp: 1.05,
      sat: 1.06,
      con: 0.58,
      tintS: [0.008, -0.003, 0.018],
      tintH: [0.02, 0.014, -0.02],
      silt: [0.074, 0.07, 0.058],
      sway: [0.4, 1],
      canopy: 1,
      wet: 0.7,
      motes: 0.6,
      rain: 0.25,
      spores: 1,
      airC: { motes: [[0.55, 0.62, 0.22], [0.9, 0.75, 0.3]], spores: [[0.42, 0.46, 0.12], [0.8, 0.6, 0.18]], rain: [[0.2, 0.26, 0.14], [0.2, 0.26, 0.14]] },
    },
    snd: { music: 'kelp', amb: 'kelpAmb' },
  });
  // Until the generator reads d and h from a kit entry itself (asked on the board), take them here.
  if (typeof KIT !== 'undefined' && !KIT.feet) {
    const plain = KIT.entry;
    KIT.feet = true;
    KIT.entry = function (k) {
      const e = plain.call(this, k);
      if (k.d) e.d = k.d;
      if (k.h) e.h = k.h;
      return e;
    };
  }
}

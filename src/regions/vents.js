// ───────────────────────── the Foundry of Black Smokers: a bell works built among vents, between a burning horizon and black water ─────────────────────────
{
  const COAL = [2.6, 0.92, 0.2], // the light of a brazier, redder than a candle
    HOT = [1.9, 0.5, 0.06], // and that of stone with fire in it
    T = 4;
  const kit = [
    // ── what the ground made
    { m: 'ven_smoker', role: ['wall', 'landmark'], weight: 2, s: [0.85, 1.2], sink: [0.1, 0.3], lean: 2, w: 3.4, d: 3.2, h: 8.6, r: 1.6, lod: 20, smoke: [[0.36, 8.4, -0.2, 0.5]], glow: [[1.1, 1.3, 1.5, ...HOT, 7], [-1.5, 1.4, -1.2, ...HOT, 7], [0.4, 5.4, 0, ...HOT, 7]], solid: [[0, 0, 1.35], [0.8, 0.3, 0.7]] },
    { m: 'ven_smokerb', role: ['wall', 'grow', 'landmark'], weight: 2.4, s: [0.85, 1.3], sink: [0.05, 0.25], lean: 3, w: 2.6, d: 2.4, h: 5.3, r: 1.2, lod: 17, smoke: [[-0.76, 5.1, 0.2, 0.36]], glow: [[0.9, 0.9, 1.1, ...HOT, 6], [-1, 1, -0.9, ...HOT, 6]], solid: [[0, 0, 1.05]] },
    { m: 'ven_slagwall', role: ['wall', 'bank'], weight: 2.6, s: [0.9, 1.35], sink: [0.1, 0.3], w: 5, d: 2, h: 2.6, r: 2, lod: 16, solid: [[-2, -0.1, 0.8], [-1, -0.1, 0.9], [0, -0.1, 0.9], [1, -0.1, 0.9], [2, -0.1, 0.8]] },
    { m: 'ven_slag', role: ['bank', 'mid', 'shore'], weight: 2, s: [0.6, 1.4], sink: [0.05, 0.2], lean: T, w: 2, d: 1.8, r: 0.95, lod: 13, solid: [[0, 0, 0.92]] },
    { m: 'ven_crag', role: ['bank', 'grow', 'shore'], weight: 1.8, s: [0.75, 1.4], sink: [0.02, 0.12], lean: T, w: 1.4, d: 1.4, r: 0.65, lod: 12, glow: [[0.1, 0.7, 0.6, ...HOT, 4]], solid: [[0, 0, 0.55]] },
    { m: 'ven_worms', role: ['shore', 'edge', 'grow'], weight: 1.7, s: [0.65, 1.35], sink: [0, 0.05], lean: 5, w: 0.9, d: 0.9, h: 1.3, r: 0.4, sway: { loose: 0.12 }, lod: 9, far: 46 },
    { m: 'ven_clinker', role: ['floor', 'edge'], weight: 3, s: [0.8, 1.5], lod: 8, far: 30 },
    // ── what the bellfounders built
    { m: 'ven_stack', role: ['wall', 'landmark'], weight: 0.9, s: [0.95, 1.15], sink: [0.05, 0.15], w: 2.2, d: 2.2, h: 10.2, r: 1.1, lod: 22, every: 4, smoke: [[0, 10.2, 0, 0.6]], solid: [[0, 0, 1.08]] },
    { m: 'ven_stack', role: 'spire', s: [1.7, 2.6], w: 2.2, d: 2.2, h: 10.2, r: 1.1, lod: 30, smoke: [[0, 10.2, 0, 0.9]] },
    { m: 'ven_furnace', role: 'landmark', weight: 1.4, w: 4.6, d: 4, h: 4.8, r: 2.1, lod: 20, col: COAL, still: true, flames: [[0, 0.95, 1.05, 0.24]], glow: [[0, 1.2, 2.3, 3, 1.1, 0.25, 8]], smoke: [[0, 4.8, 0, 0.6]], solid: [[0, 0, 1.8], [1.9, 0.3, 0.45], [-1.95, -0.2, 0.55], [0, 1.5, 0.75]] },
    { m: 'ven_gate', role: 'gate', span: 2.7, weight: 1, sink: [0.02, 0.08], d: 2, h: 5, r: 3.6, lod: 18, solid: [[-3.3, 0, 0.5], [3.3, 0, 0.5], [-3.3, 0.7, 0.3], [3.3, 0.7, 0.3], [-3.3, -0.7, 0.3], [3.3, -0.7, 0.3]] },
    { m: 'ven_lamp', role: 'lamp', s: [0.95, 1.1], sink: [0, 0.03], r: 0.4, w: 0.8, d: 0.8, lod: 13, col: COAL, flames: [[0, 1.5, 0, 0.2]], solid: [[0, 0, 0.34]] },
    { m: 'ven_plate', role: 'path', weight: 3, s: [0.96, 1.06], lift: 0, lod: 9, far: 48 },
    { m: 'ven_bell', role: 'hang', weight: 1, s: [0.8, 1.5], y: [7, 16], w: 2.2, d: 2.2, r: 1.1, lod: 18, sway: { loose: 0.04 } },
    { m: 'ven_bells', role: 'hang', weight: 0.8, s: [0.9, 1.4], y: [6.5, 13], w: 2, d: 1.2, r: 1, lod: 14, sway: { loose: 0.08 } },
    { m: 'ven_hook', role: 'hang', weight: 1, s: [1, 1.6], y: [5, 10], w: 0.6, d: 0.4, r: 0.4, lod: 13, sway: { loose: 0.12 } },
    { m: 'ven_mould', role: ['mid', 'bank'], weight: 1.1, s: [0.8, 1.15], sink: [0, 0.05], w: 2.5, d: 2.5, h: 2.1, r: 1.1, lod: 13, solid: [[0, 0, 1.1]] },
    { m: 'ven_brokenbell', role: ['mid', 'bank'], weight: 0.8, s: [0.85, 1.25], sink: [0, 0.08], w: 2.5, d: 2, h: 1.7, r: 1.1, lod: 13, every: 4, solid: [[-0.2, 0, 1]] },
    { m: 'ven_crucibles', role: 'bank', weight: 1, s: [0.9, 1.2], w: 1.2, d: 1.1, r: 0.55, lod: 11, far: 60, every: 3, solid: [[0.25, 0.2, 0.55]] },
    { m: 'ven_tub', role: ['mid', 'bank'], weight: 0.8, s: [0.95, 1.1], w: 1.5, d: 3, h: 1.4, r: 0.9, lod: 13, every: 4, solid: [[0, -0.45, 0.62], [0, 0.45, 0.62]] },
    { m: 'ven_crane', role: 'landmark', weight: 0.8, w: 1.6, d: 5.4, h: 6.3, r: 1, lod: 18, solid: [[0, 0, 0.7]] },
    { m: 'ven_ladle', role: ['mid', 'landmark'], weight: 0.6, w: 2.8, d: 1.4, h: 2.1, r: 1.2, lod: 14, every: 5, col: COAL, still: true, flames: [[0, 1.98, 0, 0.2]], solid: [[-0.95, 0, 0.45], [0, 0, 0.6], [0.95, 0, 0.45]] },
    // ── the rest goes only where a room asks for it
    { m: 'ven_anvil', role: [], w: 1, d: 0.7, h: 1, r: 0.42, lod: 11, solid: [[0, 0, 0.42]] },
    { m: 'ven_table', role: [], w: 2.2, d: 1.8, h: 1.1, r: 1, lod: 12, solid: [[-0.7, 0, 0.42], [0, 0, 0.42], [0.7, 0, 0.42]] },
    { m: 'ven_scale', role: [], w: 2.2, d: 2, h: 3, r: 1.1, lod: 14, solid: [[0, -0.85, 0.34]] },
    { m: 'ven_runnel', role: [], w: 1.1, d: 3.05, h: 0.2, r: 0.6, lod: 13, noRefl: true, glow: [[0, 0.45, -0.75, 1.9, 0.62, 0.09, 9], [0, 0.45, 0.75, 1.9, 0.62, 0.09, 9]], solid: [[0, -1.1, 0.5], [0, -0.35, 0.5], [0, 0.35, 0.5], [0, 1.1, 0.5]] },
  ];
  Regions.add('vents', {
    bridge: 'auto', // what bridges and floors are made of: the builder's choice (FOLK in works.js)
    name: 'The Foundry of Black Smokers',
    sub: 'Every bell holds up its own patch of sea',
    order: 3,
    packs: ['env_vents', 'env_smokers', 'env_slag', 'env_works', 'env_yard', 'sky_vents'],
    skyline: { m: 'sky_vents' },
    chain: ['vents.gate', [2, 3], 'vents.canteen', [2, 3], 'vents.northface', [2, 3], 'vents.lair'],
    rooms: { fight: 4, quiet: 2, vista: 0.8, treasure: 1 },
    foes: { chorister: 2.4, hollow: 3.2, mourner: 1.2, penitent: 3.4, caulker: 1.4, buoyman: 0.9, topman: 0.5, chapel: 0 },
    fork: 0.5,
    side: 0.6,
    way: { w: [2, 2.7], len: [15, 26], bend: 0.7, lamps: 12 },
    wilds: { giants: { ven_stack: 2.4, ven_crane: 1, ven_smoker: 0.4 }, foot: 0.18, grove: 0.24, open: 0.24, bank: 0.34, brink: 0.2 },
    terrain: {
      level: [0.1, 3],
      floor: { amp: 0.12, freq: 0.13, wet: 0.22 },
      bank: { w: [3, 5.6], drop: 0.5 },
      wall: { h: [1.8, 5.4], steep: 0.82, rough: 0.95, cover: 0.84, at: 2 },
      open: 0.4,
      mat: 'sand', // black, and rippled like any other
      matScale: 0.5,
      rock: 'slag',
      coat: { m: 'cinder', s: 0.7, much: 0.58, drift: 1, hues: [['#0e0d10', 0.42], ['#3d2620', 0.75], ['#857a74', 0.88], ['#cfa02c', 0.75]] },
      tint: { floor: ['#2e2c33', '#6f605d'], wet: '#17151a', rock: ['#312a30', '#73594f'], growth: '#6b4a1a' },
    },
    undergrowth: [
      { kind: 'filaments', n: 9, patch: [0.19, -0.1, 0.35], zone: [0.4, 1, 0.8], foot: 0.8, s: [1, 2], low: 0.65 },
      { kind: 'tubeworms', n: 5, patch: [0.31, 0.24, 0.52], zone: [0.25, 1, 1], foot: 1.2, s: [0.7, 2.3], low: 0.6, keep: 1.5 },
      { kind: 'sulphur', n: 8, patch: [0.36, 0.25, 0.5], zone: [0.1, 0.55, 1], foot: 1.6, s: [0.8, 2], low: 0.8, keep: 1.6 },
      { kind: 'embers', n: 2.8, patch: [0.3, 0.04, 0.42], zone: [0.5, 1, 1], foot: 0.9, s: [1, 1.8], low: 0.8, keep: 2.5 },
    ],
    kit,
    look: {
      L: [0.42, 0.72, -0.35],
      LC: [2.2, 2.6, 3.2], // cold light from above, which gives the black rock its shape
      shaft: [0.95, 0.62, 0.42], // where it comes through the smoke it takes the colour of the smoke. Bluer or stronger, and every chimney far off stands in a pale blue haze
      god: 0.45,
      fogA: [0.0034, 0.0054, 0.0125],
      fogB: [0.019, 0.025, 0.044],
      haze: [0.022, 0.009, 0.01, 0.2, 0.055, 0.021, 0.01, 0.28, 0.13, 0.05, 0.014, 0.3],
      fogD: 0.0175,
      mist: [0.36, 1.7, 0.4],
      low: [0.32, 0.12, 0.027, 0.95], // and smoke on the ground, lit by a hundred vents out of sight: chimneys stand black against it
      ambU: [0.5, 0.65, 1],
      ambD: [1, 0.4, 0.14],
      ambS: [0.8, 0.42, 0.36],
      ringC: [1, 0.52, 0.16],
      exp: 1.04,
      key: [24, 8],
      sat: 1.05,
      con: 0.6,
      tintS: [-0.004, 0.001, 0.018],
      tintH: [0.02, 0.004, -0.014],
      silt: [0.052, 0.045, 0.045],
      dust: [0.4, 0.19, 0.08], // the silt is grey, and in this light a cloud of it looks blue
      bornC: [1, 0.25, 0.04], // new ground sets like a casting
      bornD: [0.62, 0.3, 0.08],
      heat: 0.6,
      wet: 0.55,
      motes: 0.25,
      rain: 0.12,
      embers: 0.75,
      soot: 0.8,
      bubbles: 0.35,
      airC: { rain: [[0.26, 0.18, 0.13], [0.26, 0.18, 0.13]], bubbles: [[0.42, 0.26, 0.16], [0.55, 0.4, 0.3]] },
    },
    snd: { music: 'vents', amb: 'ventsAmb' },
    fish: [{ kind: 'cinder', n: 120, schools: 4, cruise: 1.15, bolt: 5.2, room: 1.4, roam: [1, 4], lure: 0.4 }],
  });
}

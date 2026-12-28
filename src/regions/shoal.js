// ───────────────────────── the Shoal of the First Fathom: the prologue, built by hand in baker/env.cpp ─────────────────────────
Regions.add('shoal', {
  bridge: 'auto', // what bridges and floors are made of: the builder's choice (FOLK in works.js)
  name: 'The Hanging Sea',
  sub: 'Shoal of the First Fathom',
  order: 0,
  packs: ['env', 'env_shoal1', 'env_shoal2', 'env_stone', 'env_carved', 'env_growth', 'sky_shoal'],
  skyline: { m: 'sky_shoal', end: 'shoal.stair', veil: 0.6, haze: [0.14, 0.0026, 0.24, 0.14] }, // in water as thick as this it stands paler
  ground: 'env', // a finished level in this pack, instead of generated ground
  box: [
    [-26, -2, -14],
    [26, 24, 128],
  ], // what its shadows are drawn from
  water: [-60, -30, 60, 150],
  // Zero weight keeps the prologue packs available without rolling a second boss.
  foes: { chorister: 3, hound: 1, vigil: 0.9, topman: 0.3, hermit: 0, abbess: 0 },
  look: {
    L: [0.3, 0.8, 0.52],
    LC: [1.9, 3.5, 3.6],
    fogA: [0.0032, 0.012, 0.0165],
    fogB: [0.03, 0.108, 0.122],
    fogD: 0.0195,
    ambU: [0.14, 0.32, 0.34],
    ambD: [0.08, 0.115, 0.105],
    ambS: [0.078, 0.112, 0.185],
    ringC: [0.25, 0.95, 1],
    exp: 1,
    sat: 1.06,
    god: 1,
    skyK: 1,
    // beyond the first level (shoal_out.js): deeper, clearer, and the light stands behind what one walks towards
    wide: { LC: [2.3, 4.5, 4.7], fogA: [0.002, 0.0098, 0.0162], fogB: [0.0185, 0.094, 0.125], fogD: 0.0165, ambU: [0.1, 0.27, 0.32], ambD: [0.08, 0.11, 0.1], ambS: [0.062, 0.088, 0.165], god: 1.35, sat: 1.15, exp: 1.02 },
  },
  snd: { music: 'explore', amb: 'amb' },
  fish: [
    { kind: 'sprat', n: 160, schools: 4 },
    { kind: 'ray', n: 3, schools: 1, cruise: 1.55, bolt: 3.2, agile: 1.2, tilt: 0.3, shun: 1.6, lean: 0.75, pace: 0.42, beat: 0.35, room: 1.5, wide: 7, flat: 0.12, roam: [4.3, 6.8], berth: 2.1, lens: 3.4, over: 2, off: 6, ring: null, lure: 0, near: 4 },
  ],
});

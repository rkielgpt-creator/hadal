// ───────────────────────── the Shoal of the First Fathom: the prologue, built by hand in baker/env.cpp ─────────────────────────
Regions.add('shoal', {
  name: 'The Hanging Sea',
  sub: 'Shoal of the First Fathom',
  order: 0,
  packs: ['env', 'env_shoal2', 'env_stone', 'env_carved', 'env_growth'],
  ground: 'env', // a finished level in this pack, instead of generated ground
  box: [
    [-26, -2, -14],
    [26, 24, 128],
  ], // what its shadows are drawn from
  water: [-60, -30, 60, 150],
  // Zero weight keeps the prologue packs available without rolling a second boss.
  foes: { chorister: 3, hound: 1, hermit: 0, abbess: 0 },
  look: {
    L: [0.3, 0.8, 0.52],
    LC: [1.9, 3.5, 3.6],
    fogA: [0.0032, 0.012, 0.0165],
    fogB: [0.03, 0.108, 0.122],
    fogD: 0.0195,
    ambU: [0.115, 0.27, 0.285],
    ambD: [0.03, 0.052, 0.05],
    ringC: [0.25, 0.95, 1],
    exp: 1,
    sat: 1.06,
    god: 1,
    skyK: 1,
  },
  snd: { music: 'explore', amb: 'amb' },
});

// ───────────────────────── the Shoal, further out: decided ground beyond the end of the first level ─────────────────────────
Object.assign(Regions.defs.shoal, {
  // the hand-made level is the first piece. The road leaves the arena between the leviathan's jaw and its last rib
  base: {
    x: 0,
    z: 84,
    r: 20,
    hull: [
      [0, -4, 0, 84, 33],
      [0, 95, 0, 100, 22],
    ],
    door: { x: 8.7, z: 108.3, yaw: 0.535, w: 2.7, y: 0.02, len: 5 },
    shut: () => !(G.slain && G.slain.ondrel), // nothing beyond is decided while Ondrel keeps it
    keep: /rib|skull|vertebra|ship|link/,
    // the baked spires, as [x, z, size]: later rooms keep clear of them
    far: [
      [-41, 60, 1],
      [44, 48, 1.2],
      [-52, 98, 1.4],
      [50, 104, 1.5],
      [-26, 140, 1.5],
      [0, 164, 2.1],
      [-46, 20, 0.9],
      [47, 8, 1],
      [-60, 140, 1.9],
      [62, 146, 1.8],
      [-38, -14, 0.9],
    ],
  },
  axis: 0.42,
  // open country (country.js). What stands on its heights is seen from far off: drowned steeples, ribs, anchors that somebody let go
  forms: { landing: 0 },
  wilds: { giants: { spire: 1.5, ribC: 1.6, anchor: 0.7 }, scale: { spire: [0.55, 0.85], ribC: [0.75, 1.1], anchor: [1.6, 2.2] }, foot: 0.3, grove: 0.3, open: 0.3, bank: 0.4, brink: 0.3, grow: 0.5 },
  chain: ['shoal.past', [2, 3], 'shoal.hull', [2, 3], 'shoal.stair'],
  rooms: { fight: 4, quiet: 2, vista: 1, treasure: 1 },
  fork: 0.5,
  side: 0.6,
  way: { w: [2.1, 2.8], len: [15, 26], bend: 0.7, lamps: 8.2 },
  terrain: {
    level: [-0.08, 4.6],
    floor: { amp: 0.1, freq: 0.12, wet: 0.36 },
    bank: { w: [3.2, 6], drop: 0.55 },
    wall: { h: [5, 11], steep: 0.9, rough: 0.7 },
    open: 0.45,
    coat: { m: 'shingle', s: 0.7, much: 0.4, drift: 1, hues: [['#1f252b', 0.5], ['#49514e', 0.6], ['#a3967c', 0.62], ['#cf7f63', 0.5]] },
  },
  undergrowth: [
    { kind: 'eelgrass', n: 13, patch: [0.13, -0.02, 0.4], zone: [0.35, 1, 0.9], foot: 0.5, s: [1, 1.8], low: 0.5 },
    { kind: 'featherstar', n: 1.4, patch: [0.35, 0.02, 0.4], zone: [0.35, 1, 1.2], foot: 1.4, s: [1, 1.6], low: 0.8, keep: 2.5 },
    { kind: 'anemone', n: 2.4, patch: [0.5, 0.08, 0.45], zone: [0.4, 1, 1], foot: 1.6, s: [1, 1.7], low: 0.85, keep: 2 },
    { kind: 'seafan', n: 1.4, patch: [0.3, 0, 0.45], zone: [0.05, 0.7, 1.5], foot: 1.8, y: [0.03, 9], s: [1.2, 2.6], keep: 2 },
    { kind: 'scallop', n: 1.1, patch: [0.6, -0.1, 0.35], zone: [0.9, 1, 0.6], foot: 0.2, steep: 0.93, s: [0.8, 1.3], low: 1 },
  ],
  kit: [
    { m: 'rock1', role: ['wall', 'bank'], s: [1.5, 2.5], sink: [0.15, 0.4], lean: 10, yaw: 'any', weight: 2, solid: [[0, 0, 0.8]], lod: 20 },
    { m: 'rock0', role: ['wall', 'bank'], s: [1.1, 2.4], sink: [0.1, 0.3], lean: 12, yaw: 'any', weight: 2, solid: [[0, 0, 1.15]], lod: 20 },
    {
      m: 'rock2',
      role: 'bank',
      s: [0.7, 1.6],
      sink: [0.1, 0.25],
      lean: 10,
      yaw: 'any',
      weight: 1.5,
      solid: [
        [-0.6, 0, 1.1],
        [0.7, 0, 1.0],
      ],
      lod: 20,
    },
    { m: 'pillarB', role: ['wall', 'gate', 'mid'], s: [0.92, 1.12], sink: [0.05, 0.15], lean: 3, solid: [[0, 0, 1.0]], lod: 18, weight: 0.8 },
    { m: 'pillarA', role: ['gate', 'wall'], s: [0.95, 1.08], sink: [0.05, 0.15], lean: 1.5, solid: [[0, 0, 1.0]], lod: 20, weight: 0.6 },
    { m: 'pillarC', role: ['mid', 'bank'], s: [0.9, 1.1], sink: [0.05, 0.2], lean: 4, solid: [[0, 0, 1.0]], lod: 16, weight: 0.5 },
    {
      m: 'saint',
      role: 'lamp',
      s: [1.05, 1.15],
      sink: [0.06, 0.12],
      lean: 2.5,
      solid: [[0, 0, 0.85]],
      flames: [[0, 2.42, 0.6, 0.26]],
      cold: true,
      falls: 0.1,
      lod: 15,
    },
    { m: 'anchor', role: 'landmark', s: [1.3, 1.7], sink: [0.2, 0.5], lean: 14, solid: [[0, 0, 1.3]], lod: 16, weight: 1 },
    { m: 'vertebra', role: ['landmark', 'mid'], s: [1.1, 1.5], sink: [0.1, 0.4], lean: 8, solid: [[0, 0, 1.4]], lod: 32, weight: 1 },
    { m: 'slab0', role: 'path', weight: 1, lod: 9, far: 60 },
    { m: 'slab1', role: 'path', weight: 1, lod: 9, far: 60 },
    { m: 'slab2', role: 'path', weight: 1, lod: 9, far: 60 },
    { m: 'gravel', role: 'floor', s: [0.7, 1.4], weight: 3, lod: 7, far: 34 },
    { m: 'bones', role: 'floor', s: [0.8, 1.2], weight: 0.6, lod: 9, far: 45, every: 5 },
    {
      m: 'candles',
      role: 'floor',
      s: [0.8, 1.3],
      lod: 10,
      far: 60,
      cold: true,
      flames: [0, 1, 2, 3, 4, 5, 6, 7, 8].map(q => {
        // the wicks of the baked cluster (see baker/env.cpp)
        const h1 = (x, y) => {
          let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
          h = Math.imul(h ^ (h >>> 13), 1274126177);
          return ((h ^ (h >>> 16)) & 0xffffff) / 0xffffff;
        };
        const an = q * 2.4,
          r = 0.09 + 0.21 * h1(q, 1);
        return [cos(an) * r, 0.15 + 0.32 * h1(q, 2), sin(an) * r, 0.055];
      }),
    },
    { m: 'fan', role: ['shore'], s: [0.6, 1.35], lean: 7, weight: 1, lod: 14, far: 60 },
    { m: 'branch', role: 'shore', s: [0.6, 1.35], lean: 7, weight: 1, lod: 13, far: 55 },
    { m: 'tubes', role: 'shore', s: [0.6, 1.35], lean: 7, weight: 1, lod: 14, far: 55, em: 1.2 },
    { m: 'anemone', role: 'shore', s: [0.6, 1.25], lean: 5, weight: 1.6, lod: 15, far: 55, em: 1.6 },
    { m: 'sho_shell', role: [], w: 4.6, d: 2, h: 4, r: 2, lod: 20, em: 1.4, solid: [[-1.3, 0, 0.85], [-0.4, 0, 0.95], [0.6, 0, 0.95], [1.4, 0, 0.8]] },
    { m: 'sho_orrery', role: [], w: 4.2, d: 4.2, h: 5, r: 1.35, lod: 18, em: 1.8, solid: [[0, 0, 1.32]] },
    { m: 'sho_bell', role: [], w: 2.8, d: 2.4, h: 3, r: 1.3, lod: 16, em: 3, solid: [[0.1, 0, 1.15], [0.7, 0, 0.9]] },
    { m: 'sho_table', role: [], w: 2.6, d: 2.2, h: 1.9, r: 0.8, lod: 13, solid: [[0, 0, 0.62]] },
    { m: 'sho_jelly', role: [], w: 1, d: 1, h: 0.5, r: 0.5, sway: { loose: 0.5, spin: 0.3 }, lod: 12, far: 70, em: 2.2 },
    { m: 'kelp', role: 'grow', s: [0.65, 1.25], sink: [0.05, 0.15], sway: true, lod: 15, far: 85 },
    { m: 'ship', role: 'hang', s: [1.25, 1.7], y: [38.5, 41], lod: 24 },
    { m: 'ribA', role: [], r: 2.4, solid: [[0.9, 0, 1.45]], lod: 13 },
    { m: 'ribB', role: [], r: 2.4, solid: [[0.9, 0, 1.45]], lod: 13 },
    { m: 'ribC', role: [], r: 2, solid: [[0.9, 0, 1.45]], lod: 13 },
    { m: 'spire', role: 'spire', s: [0.9, 1.15], solid: [[0, 0, 3.4]], lod: 52 },
  ],
});

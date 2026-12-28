// ───────────────────────── the Held Breakers: when the sea left, some of its waves did not go. They stand where they were, half over, all of them on their way to the same shore ─────────────────────────
{
  const DROP = [2.3, 2.05, 1.35], P = Places('shoal', 'shoal.waves'),
    // circles under the body of a wave as high as H and as long as L: under its back and up to where its floor begins
    under = (H, L, n = 5) => Array.from({ length: n * 2 }, (_, i) => { const u = (0.14 + (0.62 * (i % n)) / (n - 1)) - 0.5, r = Math.max(0.5, H * 0.3); return [+(u * L).toFixed(2), +((i < n ? -0.62 : -0.12) * H + 0.05 * L).toFixed(2), +(r * (i % n === n - 1 ? 0.75 : 1)).toFixed(2)]; });
  Climes.add('shoal.waves', {
    region: 'shoal',
    name: 'The Held Breakers',
    packs: ['clm_waves'],
    folk: { plank: 2.6, stone: 0.8, rope: 1.6, hull: 2.2, iron: 0.2 },
    foes: { buoyman: 2.4, topman: 1.5, hound: 1.3, chorister: 1.3, vigil: 0 }, // the men who went out for others in weather like this, and their ropes
    dust: [0.94, 1.04, 1.1],
    fits: q => 0.7 + q.coast,
    forms: { open: 2.6, bowl: 1.4, sink: 1, skerries: 1.2, ridge: 0.9, shelves: 0.7, gorge: 0.5, stack: 0.5, viaduct: 0.4, warren: 0.2 },
    relief(F, R) {
      // the sand still lies as the last tide combed it
      F.op(new Dunes(F.blob(0, 0, 46, { wob: 0.12 }), F.lo - 0.12, R.rnd(0.7, 1), { yaw: (F.M.axis || 0) - F.yaw + R.rnd(-0.15, 0.15), s: R.rnd(90), long: R.rnd(9, 12) }));
    },
    bare: ['hang', 'gate', 'over', 'wall', 'grow', 'floor', 'shore', 'edge', 'bank', 'mid', 'landmark', 'path', 'lamp'],
    kit: [
      { m: 'wav_crown', role: [], w: 17, d: 14, h: 33, r: 5.5, lod: 74, em: 1.2, solid: [[0, 0, 4.4], [4.2, 0.4, 2], [-4.2, 0.6, 2], [1.4, 3.4, 1.8], [1.6, -3, 2], [-1.8, -2.4, 2]] },
      { m: 'wav_great', role: [], w: 46, d: 48, h: 25, r: 15, girth: 17, yaw: 'sea', lod: 78, em: 1.15, solid: under(25, 46, 6) },
      { m: 'wav_big', role: ['mass', 'landmark'], weight: 1.1, s: [0.8, 1.15], w: 17, d: 17, h: 7.6, r: 7.4, girth: 7, yaw: 'sea', lod: 40, solid: under(7.4, 17) },
      { m: 'wav_mid', role: ['mass', 'landmark'], weight: 1.4, s: [0.8, 1.2], w: 10.5, d: 10, h: 4.4, r: 4.4, girth: 4.2, yaw: 'sea', lod: 28, solid: under(4.3, 10.5) },
      { m: 'wav_small', role: ['mass', 'wall'], weight: 0.9, s: [0.8, 1.3], w: 6.4, d: 5, h: 2.3, r: 2.6, yaw: 'sea', lod: 17, solid: under(2.2, 6.4) },
      { m: 'wav_swell', role: ['edge', 'bank'], weight: 1.2, s: [0.7, 1.2], w: 9.5, d: 2.4, h: 1.2, r: 1.8, yaw: 'sea', lod: 18, solid: [[-3, -0.3, 0.55], [-1.6, -0.2, 0.6], [-0.2, -0.1, 0.6], [1.2, -0.1, 0.55]] },
      { m: 'wav_hut', role: 'mass', weight: 0.5, s: [0.95, 1.1], w: 14.5, d: 14, h: 6.8, r: 6.6, girth: 6, yaw: 'sea', lod: 34, em: 1.15, solid: [...under(6.6, 14.5), [-2.2, 2, 0.4], [-1.2, 2, 0.4], [1.2, 2, 0.4], [2.2, 2, 0.4], [0, 1.7, 0.6]], every: 3 },
      { m: 'wav_boat', role: ['mass', 'landmark'], weight: 0.5, s: [0.9, 1.15], w: 10, d: 9, h: 5.6, r: 4.2, girth: 4, yaw: 'sea', lod: 26, solid: under(3.6, 10), every: 3 },
      { m: 'wav_spire', role: ['mass', 'mid', 'landmark'], weight: 0.9, s: [0.7, 1.2], w: 4, d: 4, h: 7.6, r: 2, lod: 28, solid: [[0, 0, 1.5]], every: 3 },
      { m: 'wav_splash', role: ['mid', 'bank'], weight: 0.8, s: [0.7, 1.3], w: 3.2, d: 3.2, h: 1.6, r: 1.5, lod: 14, solid: [[0, 0, 1.35]] },
      { m: 'wav_foam', role: ['bank', 'shore', 'grow', 'edge'], weight: 1.4, s: [0.7, 1.7], yaw: 'any', w: 2.2, d: 1.8, h: 1, r: 0.9, lod: 12, solid: [[0, 0, 0.75]] },
      { m: 'wav_gulls', role: ['mid', 'grow'], weight: 0.5, s: [0.95, 1.15], w: 5, d: 4, h: 6, r: 0.8, lod: 20, solid: false, every: 3 },
      { m: 'wav_tor', role: ['mass', 'wall'], weight: 0.8, s: [0.7, 1.4], sink: [0.1, 0.35], lean: 4, yaw: 'any', w: 5.6, d: 4.4, h: 4, r: 2.6, lod: 26, solid: [[0, 0, 1.9], [1.5, 0.3, 1.3], [-1.5, -0.2, 1.2]] },
      { m: 'wav_rock', role: ['bank', 'wall'], weight: 0.8, s: [0.6, 1.5], sink: [0.1, 0.3], lean: 8, yaw: 'any', w: 2.5, d: 2.2, h: 1.5, r: 1.2, lod: 13, solid: [[-0.1, 0, 1]] },
      { m: 'wav_rockb', role: ['bank', 'wall'], weight: 0.6, s: [0.7, 1.5], sink: [0.1, 0.3], lean: 8, yaw: 'any', w: 1.9, d: 1.8, h: 2.3, r: 1, lod: 13, solid: [[0, 0, 0.85]] },
      { m: 'wav_flecks', role: ['floor', 'shore'], weight: 1.5, s: [0.8, 1.6], w: 1.4, d: 1.4, h: 0.1, r: 0.4, lod: 7, far: 26 },
      { m: 'wav_lamp', role: 'lamp', s: [0.95, 1.15], lean: 2, r: 0.4, w: 0.6, d: 0.6, h: 1.9, lod: 13, falls: 0.03, col: DROP, still: true, em: 1.5, flames: [[-0.06, 1.62, -0.03, 0.2]], solid: [[0, 0, 0.26]] },
      { m: 'wav_board', role: 'path', weight: 1, s: [0.9, 1.4], lift: 0, lod: 9, far: 42 },
    ],
    made: { glass: 'wav_crown wav_great wav_big wav_mid wav_small wav_swell wav_hut wav_boat wav_spire wav_splash wav_foam wav_lamp' },
    wilds: { giants: { wav_great: 2.5, wav_big: 3, wav_mid: 1.5, wav_spire: 1, wav_boat: 0.6 }, scale: { wav_great: [0.8, 1.05], wav_big: [1, 1.7], wav_mid: [1.3, 2], wav_spire: [1.3, 2], wav_boat: [1.1, 1.5] }, lamps: 14, foot: 0.35, grove: 0.26, mass: 0.95, apart: 23, grow: 0.35, bank: 0.3, open: 0.3, brink: 0.35, most: 11 },
    terrain: {
      floor: { amp: 0.1, freq: 0.08, wet: 0.5 },
      wall: { rough: 0.75 },
      mat: 'sand', matScale: 0.55, rock: 'stone', tread: 'sand',
      coat: { m: 'shingle', s: 0.7, much: 0.16, drift: 1, hues: [['#7f6a4c', 0.5], ['#c9a679', 0.5], ['#eadcc0', 0.45], ['#fff8ec', 0.3]] },
      tint: { floor: ['#9d8764', '#e9dcbe'], wet: '#4d6a5b', rock: ['#8a785b', '#d6c4a0'], growth: '#5f9c82' },
    },
    undergrowth: [
      { kind: 'jadegrass', n: 5, patch: [0.12, 0.05, 0.42], zone: [0.5, 1, 1], foot: 1, y: [0, 40], s: [0.8, 1.7], low: 0.6 },
      { kind: 'foamcup', n: 2.4, patch: [0.2, 0.04, 0.42], zone: [0.5, 1, 1.2], foot: 1.5, y: [-0.05, 40], s: [0.9, 1.7], low: 0.8, keep: 2 },
    ],
    look: {
      L: [0.34, 0.74, -0.56],
      LC: [3, 3.8, 3.3],
      shaft: [0.95, 1.15, 1.0],
      god: 1.05,
      fogA: [0.008, 0.026, 0.028],
      fogB: [0.05, 0.135, 0.125],
      haze: [0.006, 0.028, 0.032, 0.18, 0.022, 0.062, 0.062, 0.28, 0.05, 0.108, 0.1, 0.34],
      fogD: 0.0094,
      mist: [0.24, 1.8, 0.42],
      high: 0.46,
      ambU: [0.45, 0.85, 0.85],
      ambD: [0.5, 0.55, 0.42],
      ambS: [0.25, 0.75, 0.75],
      ringC: [0.6, 1, 0.85],
      exp: 1.02,
      key: [34, 11],
      sat: 1.04,
      con: 0.6,
      tintS: [0, 0.008, 0.006],
      tintH: [0.016, 0.01, 0],
      silt: [0.2, 0.18, 0.13],
      bornC: [0.75, 1, 0.8],
      bornD: [0.2, 0.7, 0.55],
      stirC: [0.4, 1.1, 0.85],
      sway: [0.7, 1.25],
      canopy: 0,
      nets: 0.8,
      wet: 0.6,
      motes: 0.7,
      rain: 0,
      airC: { motes: [[0.8, 1, 0.85], [1, 0.95, 0.75]], rain: [[0.3, 0.42, 0.38], [0.3, 0.42, 0.38]] },
    },
  });
  P.sight('Where the Last One Broke', { m: 'wav_crown', y: -0.2, h: 33, light: { h: 24.6, c: [2.4, 1.8, 0.8], s: 3.4 }, off: 8, lamp: 'wav_lamp', round: ['wav_foam', 'wav_small', 'wav_splash'], n: 5, says: 'shoal.waves.sight' });
  P.avenue('lane', 'Between Two of Them', { m: 'wav_mid', n: 2, side: 7.6, step: 0.95, s: [0.95, 1.1], r: [13, 16] });
  P.rows('set', 'The Seventh Set', { m: ['wav_small', 'wav_swell', 'wav_small', 'wav_foam'], dx: 7.4, dz: 5.6, gaps: 0.36, big: 'wav_spire', s: [0.8, 1.05], r: [13, 16], foes: [3, 5] });
  P.middle('boat', 'Nearly Over', { m: 'wav_boat', kind: 'quiet', round: ['wav_foam', 'wav_flecks', 'wav_small'], n: 5, lamp: 'wav_lamp', sign: true, off: 6.4, r: [13, 16] });
  P.ring('splash', 'Where Something Fell In', { m: ['wav_spire', 'wav_splash'], n: [5, 7], at: 0.72, big: 'wav_splash', light: [0.6, 1.5, 1.2], s: [0.6, 0.8], turn: 0 });
  P.middle('hut', 'The Lee Side', { m: 'wav_hut', kind: 'quiet', round: ['wav_foam', 'wav_flecks', 'wav_rock'], n: 5, lamp: 'wav_lamp', sign: true, off: 6.8, r: [14, 17], s: [1, 1.05] });
  P.spot('gulls', { m: 'wav_gulls', round: ['wav_foam', 'wav_flecks', 'wav_rock'], sign: true });
  P.spot('drop', { m: ['wav_splash', 'wav_foam'], round: ['wav_flecks', 'wav_foam', 'wav_rock'], lamp: 'wav_lamp', gap: 2.2 });
}

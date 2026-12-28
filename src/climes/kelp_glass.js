// ───────────────────────── the Ringing Wood: glass sponges as high as steeples on ground like white felt. They were tuned, once, so that whoever walked through heard one long chord ─────────────────────────
{
  const G = { sway: { stiff: 1, loose: 0, spin: 0, wakes: 1 }, em: 1.25 }, COLD = [1.05, 1.5, 1.45], P = Places('kelp', 'kelp.glass');
  Climes.add('kelp.glass', {
    region: 'kelp',
    name: 'The Ringing Wood',
    packs: ['clm_glass'],
    folk: { plank: 1, stone: 2.4, rope: 1.6, hull: 0.4, iron: 0.5 },
    foes: { fencer: 3, chorister: 3, hollow: 1.6, vigil: 0.7, mourner: 0.5, hound: 0, buoyman: 0.3, topman: 0.2 }, // nobody is as hard to see among glass, and nothing sings as well there
    dust: [1.0, 1.14, 1.18],
    fits: q => (q.lo > 2 ? 1.4 : 0.8),
    forms: { open: 1.6, shelves: 1.8, bowl: 1.4, ridge: 1.4, stack: 1.3, gorge: 1.2, viaduct: 0.8, warren: 0.2, skerries: 0.4, sink: 1.2 },
    relief(F, R) {
      // tables of rock, pale and level, that the wood stands on in steps
      for (let i = R.int(3, 5); i > 0; i--) {
        const b = R.rnd(TAU), d = R.rnd(16, 47);
        const o = F.blob(sin(b) * d, cos(b) * d, R.rnd(4, 9), { a: R.rnd(1, 1.8), yaw: R.rnd(TAU), wob: 0.26 }), h = R.pick([1.5, 3, 4.5]) + R.rnd(0, 0.4);
        if (!F.seen(...F.world(sin(b) * d, cos(b) * d))) F.level(o, F.lo + h, { m: 1, run: 1.3 });
      }
    },
    bare: ['hang', 'gate', 'over', 'wall', 'grow', 'floor', 'shore', 'edge', 'bank', 'mid', 'landmark'],
    kit: [
      { m: 'gls_crown', role: [], w: 11, d: 11, h: 31, r: 4.5, ...G, lod: 72, solid: [[0, 0, 2.7], [3.6, 0.6, 1.2], [1, 3.6, 1.05], [-2.9, 2.2, 1.25], [-3.1, -2, 1], [0.9, -3.5, 1.15]] },
      { m: 'gls_minster', role: 'landmark', weight: 0.6, w: 4.6, d: 4.6, h: 15.5, r: 2, ...G, lod: 40, solid: Array.from({ length: 11 }, (_, i) => { const a = Math.PI + 0.72 + (i / 10) * (Math.PI * 2 - 1.44); return [Math.sin(a) * 1.82, Math.cos(a) * 1.82, 0.34]; }) },
      { m: 'gls_organ', role: ['landmark', 'wall', 'mass'], weight: 0.8, s: [0.8, 1.1], w: 4, d: 3.4, h: 11, r: 1.7, ...G, lod: 32, solid: [[0, 0, 0.8], [1.15, 0, 0.55], [-1.2, 0.1, 0.6], [-0.2, -0.85, 0.6]] },
      { m: 'gls_spire', role: ['wall', 'bank', 'grow', 'mass'], weight: 1.5, s: [0.75, 1.3], lean: 4, w: 1.8, d: 1.8, h: 7.6, r: 0.8, ...G, lod: 22, solid: [[0, 0, 0.5]] },
      { m: 'gls_vase', role: ['bank', 'grow', 'wall', 'mid'], weight: 1.6, s: [0.7, 1.25], lean: 5, w: 2.4, d: 2.4, h: 3.3, r: 0.9, ...G, lod: 16, solid: [[0, 0, 0.5]] },
      { m: 'gls_vases', role: ['bank', 'grow', 'mid', 'shore', 'mass'], weight: 1.6, s: [0.7, 1.25], lean: 4, w: 2.4, d: 2.2, h: 2.1, r: 0.9, ...G, lod: 13, solid: [[0, 0, 0.45], [1, 0.35, 0.3]] },
      { m: 'gls_fingers', role: ['bank', 'edge', 'shore', 'grow'], weight: 1.8, s: [0.65, 1.35], lean: 5, w: 1.3, d: 1.3, h: 1.7, r: 0.5, ...G, lod: 11, solid: [[0, 0, 0.42]] },
      { m: 'gls_cups', role: ['edge', 'shore', 'floor'], weight: 1.4, s: [0.7, 1.4], w: 1.2, d: 1.2, h: 0.5, r: 0.45, ...G, lod: 9, far: 38 },
      { m: 'gls_broken', role: ['bank', 'mid'], weight: 0.9, s: [0.8, 1.3], w: 3, d: 3, h: 1.7, r: 1.1, ...G, lod: 13, solid: [[0, 0, 0.95]], every: 3 },
      { m: 'gls_shards', role: 'floor', weight: 2.4, s: [0.8, 1.6], ...G, em: 1, lod: 7, far: 26 },
      { m: 'gls_arch', role: [], w: 7.4, d: 1.4, h: 5.2, r: 1.4, ...G, lod: 22, solid: [[-3.3, 0, 0.55], [3.3, 0, 0.55]] },
      { m: 'gls_tor', role: ['mass', 'wall'], weight: 1, s: [0.75, 1.5], sink: [0.1, 0.35], lean: 4, yaw: 'any', w: 6.1, d: 5.3, h: 4.3, r: 2.95, lod: 26, solid: [[0, -0.24, 2.1], [1.92, -0.12, 1.14]] },
      { m: 'gls_rock', role: ['bank', 'mid', 'wall'], weight: 1, s: [0.6, 1.5], sink: [0.1, 0.3], lean: 8, yaw: 'any', w: 2.4, d: 2.4, h: 1.7, r: 1.35, lod: 13, solid: [[0, -0.12, 0.9], [0.24, 0.48, 0.78], [0.24, 0, 0.9]] },
      { m: 'gls_rockb', role: ['bank', 'wall'], weight: 0.8, s: [0.7, 1.5], sink: [0.1, 0.3], lean: 8, yaw: 'any', w: 1.9, d: 1.7, h: 2.4, r: 1.05, lod: 13, solid: [[-0.48, -0.12, 0.78], [0.12, 0, 0.66]] },
      { m: 'gls_slab', role: 'path', weight: 1, s: [0.85, 1.2], lift: -0.02, lod: 9, far: 44 },
      { m: 'gls_lamp', role: 'lamp', s: [0.95, 1.12], lean: 3, r: 0.32, w: 0.7, d: 0.7, h: 1.9, lod: 12, falls: 0.06, col: COLD, still: true, em: 1.6, sway: { stiff: 1, loose: 0, spin: 0 }, flames: [[0, 1.6, 0, 0.14]], solid: [[0, 0, 0.26]] },
      { m: 'gls_chime', role: 'mid', weight: 0.7, w: 3.4, d: 0.8, h: 2.6, r: 1.5, sway: { stiff: 1, loose: 0, spin: 0, wakes: 1 }, em: 1.2, lod: 12, solid: [[-1.4, 0, 0.24], [1.4, 0, 0.24]], every: 4 },
      { m: 'gls_bench', role: 'mid', weight: 0.6, w: 1.6, d: 0.7, h: 1.4, r: 0.7, lod: 10, solid: [[-0.4, 0, 0.36], [0.4, 0, 0.36]], every: 4 },
    ],
    made: { glass: 'gls_minster gls_organ gls_spire gls_vase gls_vases gls_fingers gls_cups gls_broken gls_shards gls_arch gls_lamp', wood: 'gls_chime gls_bench' },
    wilds: { giants: { gls_minster: 1.1, gls_organ: 1.5, gls_spire: 1.6 }, scale: { gls_minster: [0.9, 1.35], gls_organ: [0.9, 1.4], gls_spire: [1.3, 2] }, lamps: 16, foot: 0.24, grove: 0.42, grow: 0.5, bank: 0.42, open: 0.26, brink: 0.3, most: 11 },
    terrain: {
      floor: { amp: 0.13, freq: 0.11, wet: 0.16 },
      mat: 36, matScale: 0.42, rock: 'stone', tread: 'sand',
      coat: { m: 'shingle', s: 0.8, much: 0.22, drift: 1, hues: [['#58666a', 0.3], ['#94a6a6', 0.2], ['#c3d2d0', 0.16], ['#eef8f6', 0.1]] },
      tint: { floor: ['#6d7774', '#c9cec7'], wet: '#39474a', rock: ['#3a4648', '#8b9896'], growth: '#7f9a92' },
    },
    undergrowth: [
      { kind: 'spicules', n: 7, patch: [0.13, -0.15, 0.3], zone: [0.6, 1, 1], foot: 0.9, y: [0, 30], s: [0.8, 1.9], low: 0.7, keep: 1.6 },
      { kind: 'glasscup', n: 2.4, patch: [0.4, 0.05, 0.42], zone: [0.5, 1, 1], foot: 1.5, y: [0, 30], s: [0.8, 1.7], low: 0.8, keep: 2 },
    ],
    look: {
      L: [0.42, 0.84, -0.34],
      LC: [3.3, 4.1, 3.8],
      shaft: [0.95, 1.08, 1.1],
      god: 0.8,
      fogA: [0.008, 0.011, 0.019],
      fogB: [0.055, 0.082, 0.082],
      haze: [0.016, 0.016, 0.034, 0.18, 0.032, 0.048, 0.052, 0.28, 0.066, 0.084, 0.068, 0.32],
      fogD: 0.0138,
      mist: [0.36, 2, 0.4],
      high: 0.5,
      ambU: [0.7, 0.9, 1],
      ambD: [0.6, 0.65, 0.75],
      ambS: [0.6, 0.52, 1],
      ringC: [0.75, 1, 0.98],
      exp: 1.0,
      key: [38, 12],
      sat: 0.92,
      con: 0.68,
      tintS: [-0.004, 0.003, 0.01],
      tintH: [0.004, 0.006, 0.002],
      silt: [0.16, 0.17, 0.17],
      dust: [0.3, 0.32, 0.32],
      bornC: [0.75, 0.95, 1],
      bornD: [0.35, 0.5, 0.55],
      sway: [0.4, 0.7],
      canopy: 0,
      nets: 0.34,
      wet: 0.5,
      motes: 0.7,
      snow: 0.55,
      spores: 0,
      rain: 0.15,
      airC: { motes: [[0.6, 0.85, 0.85], [0.95, 1, 0.9]], snow: [[0.5, 0.58, 0.6], [0.7, 0.75, 0.74]], rain: [[0.2, 0.26, 0.27], [0.2, 0.26, 0.27]] },
    },
  });
  P.sight('The Highest Note', { m: 'gls_crown', y: -0.2, h: 31, light: { h: 22, c: COLD, s: 3 }, off: 7, lamp: 'gls_lamp', round: ['gls_organ', 'gls_vases', 'gls_cups'], n: 6, says: 'kelp.glass.sight' });
  // ── one can stand inside. The one who tuned it is still listening
  Rooms.add('kelp.glass.minster', {
    region: 'kelp', clime: 'kelp.glass', kind: 'treasure', name: 'The Low Note', r: [11, 14], set: 'open', foes: [1, 3],
    build(c) {
      c.floor(0.6, 4.5, 2.5, 0, 1.5);
      c.landmark('gls_minster', 0, 1.5, { s: 1.12, yaw: atan2(c.in.x, c.in.z - 1.5) + PI });
      c.light([0, 1.6, 1.5], [0.9, 1.4, 1.35], 6);
      c.nacre(c.int(40, 90), 0, 1.9);
      const a = c.rnd(TAU);
      for (let i = 0; i < 3; i++) { const b = a + i * 2.1, d = c.r * 0.68; if (!c.inWay(sin(b) * d, cos(b) * d, 1.2)) c.place(['gls_bench', 'gls_vase', 'gls_chime'][i], sin(b) * d, cos(b) * d, { yaw: b + PI }); }
      c.foes(0, -2, c.r * 0.6);
    },
  });
  // ── frames of cut lengths, one behind the other. Nobody gets through without being heard
  Rooms.add('kelp.glass.chimes', {
    region: 'kelp', clime: 'kelp.glass', kind: 'fight', name: 'The Tuning Floor', r: [12, 15], outline: 'oval', foes: [3, 5],
    build(c) {
      const R = c.r;
      for (let r = 0; r < 4; r++) for (let i = -1; i <= 1; i++) {
        const x = i * 4.6 + (r & 1 ? 1.5 : -1), z = -R * 0.5 + r * 3.8;
        if ((i + r * 2 + 4) % 3 === 0 || c.inWay(x, z, 1) || hypot(x, z) > R * 0.76) continue;
        c.place('gls_chime', x, z, { yaw: c.rnd(-0.35, 0.35), s: c.rnd(0.95, 1.1) });
      }
      const s = c.pick([-1, 1]);
      c.landmark('gls_spire', s * R * 0.5, R * 0.55, { s: 1.15 });
      c.place('gls_bench', -s * R * 0.5, R * 0.45, { yaw: s * 0.8 });
      c.foes(0, 0, R * 0.6);
    },
  });
  Rooms.add('kelp.glass.nave', {
    region: 'kelp', clime: 'kelp.glass', kind: 'vista', name: 'The Unison', r: [10, 14], set: 'open', foes: [0, 2],
    build(c) {
      const a = c.out ? c.out.yaw : 0, u = sin(a), v = cos(a);
      for (let i = 0; i < 3; i++) { const t = (i - 1) * c.r * 0.55; for (const q of [-1, 1]) c.place(i === 1 ? 'gls_spire' : 'gls_vase', u * t + v * q * 4.1, v * t - u * q * 4.1, { s: c.rnd(0.95, 1.25), yaw: c.rnd(TAU) }); }
      c.landmark('gls_arch', u * c.r * 0.72, v * c.r * 0.72, { yaw: a, s: 1.05 });
      if (c.chance(0.5)) c.nacre(c.int(10, 26), 0, 0);
      c.foes(0, 0, c.r * 0.6);
    },
  });
  Rooms.add('kelp.glass.fallen', {
    region: 'kelp', clime: 'kelp.glass', kind: 'fight', name: 'The Broken Chord', r: [11, 14], foes: [2, 5],
    build(c) {
      c.landmark('gls_broken', 0, 1, { s: 1.6 });
      for (let i = 0; i < 5; i++) { const a = i * 1.257 + 0.5, d = c.r * c.rnd(0.55, 0.8); if (!c.inWay(sin(a) * d, cos(a) * d, 1)) c.place(i & 1 ? 'gls_broken' : 'gls_vases', sin(a) * d, cos(a) * d, { yaw: c.rnd(TAU), s: c.rnd(0.8, 1.1) }); }
      c.scatter('gls_shards', 10, 0, 0, c.r * 0.7, { solid: false, role: 'floor' });
      c.foes(0, 0, c.r * 0.6);
    },
  });
  Rooms.add('kelp.glass.stool', {
    region: 'kelp', clime: 'kelp.glass', kind: 'spot', name: '', r: [3, 9], weight: 1.3, foes: [0, 1.6],
    build(c) {
      const l = c.lie(), a = l.drop > 1 ? l.low : c.in.yaw + PI, d = c.r * 0.3;
      c.place('gls_bench', sin(a) * d, cos(a) * d, { yaw: a });
      c.place('gls_lamp', sin(a) * d + cos(a) * 1.3, cos(a) * d - sin(a) * 1.3, {});
      c.focus(sin(a) * d, cos(a) * d);
      c.sign('*', sin(a) * (d - 0.9), cos(a) * (d - 0.9), a);
      if (c.chance(0.5)) c.nacre(c.int(6, 20), sin(a) * (d + 1), cos(a) * (d + 1));
      c.foes(0, 0, c.r * 0.7);
    },
  });
  Rooms.add('kelp.glass.frame', {
    region: 'kelp', clime: 'kelp.glass', kind: 'spot', name: '', r: [4, 9], weight: 1.2, foes: [0, 2.4],
    build(c) {
      const a = c.rnd(TAU);
      c.landmark('gls_chime', 0, 0, { yaw: a });
      c.scatter('gls_fingers', 3, 0, 0, c.r * 0.8, {});
      if (c.chance(0.4)) c.nacre(c.int(8, 24), sin(a) * -1.6, cos(a) * -1.6);
      c.foes(0, 0, c.r * 0.6);
    },
  });
  Rooms.add('kelp.glass.stand', {
    region: 'kelp', clime: 'kelp.glass', kind: 'spot', name: '', r: [4, 10], weight: 1.5, foes: [0, 2.4],
    build(c) {
      c.landmark(c.pick(['gls_organ', 'gls_spire', 'gls_vase']), 0, 0, { s: c.rnd(0.85, 1.15) });
      for (let i = c.int(3, 5); i > 0; i--) { const a = i * 1.9 + c.rnd(-0.4, 0.4), d = c.rnd(2.2, max(2.4, c.r * 0.75)); if (!c.inWay(sin(a) * d, cos(a) * d, 0.7)) c.place(c.pick(['gls_vases', 'gls_fingers', 'gls_cups', 'gls_rock']), sin(a) * d, cos(a) * d, { yaw: c.rnd(TAU), s: c.rnd(0.6, 1.1) }); }
      if (c.chance(0.4)) c.nacre(c.int(6, 22), 1.4, 1.4);
      c.foes(0, 0, c.r * 0.6);
    },
  });
}

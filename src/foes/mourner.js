// ───────────────────────── the Stilt Mourner ─────────────────────────
// A pall-bearer on two oars with a jar of old seawater where its head was. docs/foes/mourner.md says who it is.
// mourner_gait.js keeps it (nearly) upright; mourner_jar.js draws the jar and who is asleep in it; this file is the body and the mind.
const MB = {};
'ROOT PEL SP CH NK JAR CLL UAL FAL HNL CLR UAR FAR HNR IL1 IL2 ML1 ML2 TL IR1 IR2 MR1 MR2 TR THL SHL OAL THR SHR OAR POLE'
  .split(' ')
  .forEach((n, i) => (MB[n] = i));
MB.SKIRT = 31; // six chains of four
MB.TAIL = 55; // the long corner of the pall, four
MB.WEEP = 59; // two crape ribbons of four
MB.CRAPE = 67; // on the crutch, two
MB.SHOES = 69;
// the numbers its poses are made of. Hands are metres from the middle of the chest, the spike metres from the ground under the hips
const MOURN = new Dials({
  hip: 3,
  hipR: [3, 'deg'],
  ch: [3, 'deg'],
  jar: [3, 'deg'], // how far it lets the jar go from level
  rh: 3,
  cane: 1, // 1 the crutch stands on the ground and looks after itself; 0 its spike is where `tip` says
  tip: 3,
  lh: 3,
  on: 1, // left hand on the crutch as well
  gap: 1, // how far above the right hand it holds
  la: [3, 'deg'], // left hand when free: fingers' turn and pitch, and the roll of the palm
  curl: 1, // left fingers, 0 straight 1 fist
  point: 1, // left forefinger out
  oar: 1, // left hand on the top of its left oar, to lift it by
  pane: 3, // the flat of its left hand on the jar: how much, how far round (0 in front of the face, 1 at the side), how far up the glass
  lf: 3, // feet: moved from where they stand, y lifts
  rf: 3,
  wide: 1, // how far apart it plants its oars, metres more than usual
});
const MO_STAND = {
  hip: [0, 0, 0],
  hipR: [3, 0, 0],
  ch: [9, 0, 0],
  jar: [0, 0, 0],
  rh: [-0.42, -0.3, 0.3],
  cane: 1,
  tip: [-0.5, 0, 0.55],
  lh: [0.3, -0.52, 0.16],
  on: 0,
  gap: -0.5,
  la: [20, -62, 0],
  curl: 0.35,
  point: 0,
  oar: 1,
  pane: [0, 0.55, 0.2],
  lf: [0, 0, 0],
  rf: [0, 0, 0],
  wide: 0,
};
const P_MO = MOURN.pose(MO_STAND);
// follow-through: how stiffly and how evenly each number is chased. The jar and the free hand are last to arrive
const MO_LOOSE = {
  hip: [15, 0.75],
  hipR: [13, 0.6],
  ch: [12, 0.55],
  jar: [8, 0.5],
  rh: [22, 0.65],
  tip: [30, 0.7],
  lh: [13, 0.55],
  la: [12, 0.6],
  lf: [32, 0.95],
  rf: [32, 0.95],
  cane: [16, 1],
  on: [16, 1],
  gap: [12, 0.9],
  curl: [14, 0.8],
  point: [16, 0.8],
  oar: [11, 1],
  pane: [13, 0.9],
  wide: [8, 1],
};
const MO_REST = MOURN.pose({
  ...MO_STAND,
  hipR: [5, 6, 3],
  ch: [13, 4, 4],
  jar: [5, 0, 0],
  rh: [-0.42, -0.2, 0.26],
  lh: [0.28, -0.56, 0.1],
  la: [10, -78, 0],
  curl: 0.45,
});
// ───────── what it does with them. Times in seconds; a blow whose spike is thrown at a place says so with `aim`
const MO_MOVES = {};
// a crutch that is off the ground stays off it, and a hand that is on the crutch stays on it, for as long as a move says where the spike is;
// the hand goes straight to its own place there or on the glass, and lets go there; and it is not on the oar while it is anywhere else
const kept = keys => {
  const last = {},
    ends = (k, on) => {
      const a = keys.filter(q => on(q[1])).map(q => q[1][k]);
      return t => a[t > 0 ? a.length - 1 : 0];
    },
    gap = ends('gap', p => p.on !== 0 && 'gap' in p),
    pane = ends('pane', p => p.pane && p.pane[0]);
  return keys.map(([t, p, ...o]) => {
    p = { ...p };
    for (const k of ['cane', 'on']) {
      if (k in p) last[k] = p[k];
      else if (p.tip && k in last) p[k] = last[k];
    }
    if (p.on === 0 && gap(t) !== undefined) p.gap = gap(t);
    const [w, ...at] = p.pane || [0];
    if (!w && (p.pane || p.lh) && pane(t)) p.pane = [0, ...pane(t).slice(1)];
    if (!('oar' in p) && (p.lh || p.on || w)) p.oar = 0;
    return [t, p, ...o];
  });
};
{
  const S = MO_STAND,
    K = (n, d, k, o) => (MO_MOVES[n] = MOURN.clip(n, d, P_MO, kept(k), o)),
    tall = m => !m.f.low,
    low = m => m.f.low;
  // the plumb: both hands, the crutch hoisted until its spike hangs over you, a wait, and down. It fishes like a heron
  K(
    'plumb',
    2.5,
    [
      [0, S],
      [0.34, { cane: 0, on: 1, gap: -0.5, tip: [-0.3, 1, 0.95], rh: [-0.39, -0.01, 0.48], ch: [6, -16, 0], hip: [0, 0, -0.06], jar: [6, 0, 0] }],
      [
        0.86,
        { tip: [-0.05, 2.5, 1.5], rh: [-0.59, 0.71, 0.12], gap: -0.8, ch: [-13, -18, 4], hipR: [-6, -12, 0], hip: [0, 0.02, -0.18], jar: [17, 0, 0] },
      ],
      [1.02, { tip: [-0.03, 2.62, 1.52], rh: [-0.63, 0.8, 0.13], ch: [-16, -21, 5], hipR: [-7, -13, 0], hip: [0, 0.02, -0.21], jar: [19, 0, 0] }],
      [1.13, { tip: [0, -0.06, 1.9], rh: [-0.21, 0.13, 0.64], ch: [22, -18, 0], hipR: [14, -8, 0], hip: [0, -0.1, 0.2], jar: [10, 0, 0] }],
      [
        1.24,
        { tip: [0, -0.1, 1.9], rh: [-0.19, 0.06, 0.66], ch: [28, -19, 0], hipR: [17, -8, 0], hip: [0, -0.16, 0.26], jar: [6, 0, 0], gap: -0.52 },
      ],
      [1.72, { rh: [-0.21, 0.05, 0.67], ch: [26, -17, 2], hipR: [16, -7, 0], hip: [0, -0.14, 0.22], on: 1 }],
      [2, { tip: [-0.1, 0.35, 1.5], rh: [-0.4, -0.1, 0.49], ch: [14, -8, 0], hip: [0, 0, 0.05], on: 0.3, cane: 0, lh: [0.37, -0.31, 0.41] }],
      [2.5, S],
    ],
    {
      hit: [[1.05, 1.16]],
      aim: [[1.0, 3.3]],
      nail: [[1.1, 1.74]],
      dmg: 26,
      kind: 'heavy',
      hold: 0.55,
      swing: 'swingBig',
      release: 0.95,
      track: 1.1,
      use: { near: 0.7, far: 3.2, arc: 0.6, w: 1.2, cost: 24, cool: 5, tags: ['patient', 'punish'], when: tall },
      next: { rake: 0.7, wash: 0.7 },
    },
  );
  // three soundings, walking: short, short, long
  K(
    'pace',
    3.1,
    [
      [0, S],
      [0.42, { cane: 0, on: 1, gap: -0.6, tip: [-0.2, 1.5, 1.3], rh: [-0.46, 0.08, 0.27], ch: [-1, -17, 0], hip: [0, 0, -0.06], jar: [10, 0, 0] }],
      [0.6, { tip: [-0.1, 1.7, 1.4], rh: [-0.51, 0.23, 0.08], ch: [-5, -19, 0] }],
      [0.72, { tip: [0.1, -0.05, 1.7], rh: [-0.26, -0.08, 0.71], ch: [18, -16, 0], hip: [0, -0.05, 0.12] }],
      [0.86, { tip: [0.1, -0.05, 1.7], rh: [-0.25, -0.13, 0.77], ch: [20, -16, 0] }],
      [1.06, { tip: [0.2, 1.3, 1.5], rh: [-0.41, 0.02, 0.37], ch: [2, -12, 0], hip: [0, 0, 0] }],
      [1.24, { tip: [0.3, 1.5, 1.5], rh: [-0.45, 0.19, 0.19], ch: [-4, -12, 0] }],
      [1.36, { tip: [-0.1, -0.05, 1.8], rh: [-0.25, -0.08, 0.79], ch: [21, -18, 0], hip: [0, -0.06, 0.14] }],
      [1.5, { tip: [-0.1, -0.05, 1.8], rh: [-0.23, -0.13, 0.86], ch: [22, -18, 0] }],
      [
        1.86,
        { tip: [-0.12, 2.4, 1.4], rh: [-0.6, 0.67, 0.12], gap: -0.8, ch: [-13, -18, 4], hipR: [-6, -12, 0], hip: [0, 0, -0.16], jar: [17, 0, 0] },
      ],
      [2.1, { tip: [-0.1, 2.6, 1.5], rh: [-0.63, 0.8, 0.13], ch: [-16, -21, 5], hipR: [-8, -13, 0], hip: [0, 0, -0.2], jar: [19, 0, 0] }],
      [2.22, { tip: [0, -0.08, 2], rh: [-0.21, 0.11, 0.69], gap: -0.54, ch: [27, -18, 0], hipR: [16, -8, 0], hip: [0, -0.14, 0.24], jar: [8, 0, 0] }],
      [2.62, { tip: [0, -0.08, 2], rh: [-0.21, 0.05, 0.73], ch: [28, -18, 0], hipR: [16, -8, 0], hip: [0, -0.14, 0.22] }],
      [
        2.82,
        { tip: [-0.16, 0.3, 1.5], rh: [-0.41, -0.12, 0.51], ch: [14, -8, 0], hipR: [8, -4, 0], hip: [0, 0, 0.06], on: 0.35, lh: [0.37, -0.32, 0.41] },
      ],
      [3.1, S],
    ],
    {
      hit: [
        [0.66, 0.75],
        [1.3, 1.39],
        [2.14, 2.25],
      ],
      aim: [
        [0.9, 3.0],
        [0.9, 3.0],
        [0.9, 3.3],
      ],
      nail: [
        [0.71, 0.88],
        [1.35, 1.52],
        [2.2, 2.66],
      ],
      dmg: [12, 12, 21],
      kind: ['light', 'light', 'heavy'],
      walk: [
        [0.1, 0.6, 1.3],
        [0.86, 1.26, 1.6],
        [1.5, 1.95, 1.3],
      ],
      swing: 'swing',
      use: { near: 1.4, far: 4.6, arc: 0.6, w: 1, cost: 34, cool: 9, tags: ['chase', 'opener'], when: tall },
    },
  );
  // the wash: the crutch swept low, all the way round. Close in under its coat is the safe place, and it knows it
  // (its left hand has the top of the crutch, its right one is further down, whichever way it goes)
  const wash = s => {
    // one hand has the top of the crutch and the other is further down. Its right hand from the one or the other: whichever side it swings from, that arm is the long one
    const h = (low, top) => (s > 0 ? low : [-top[0], top[1], top[2]]);
    return [
      [0, S],
      [
        0.4,
        {
          cane: 0,
          on: 1,
          gap: 0.42 * s,
          tip: [-2.6 * s, 0.6, 0.85],
          rh: h([-0.55, -0.6, 0.66], [-0.26, -0.31, 0.47]),
          ch: [10, -26 * s, 4 * s],
          hipR: [6, -16 * s, 0],
          wide: 0.3,
        },
      ],
      [
        0.92,
        {
          tip: [-2.5 * s, 0.7, -1.1],
          rh: h([-1, -0.68, 0.08], [-0.52, -0.36, 0.03]),
          ch: [16, -52 * s, 8 * s],
          hipR: [9, -34 * s, 3 * s],
          hip: [0.1 * s, -0.12, -0.04],
          jar: [6, 30 * s, 0],
        },
      ],
      [
        1.08,
        {
          tip: [-2.5 * s, 0.66, -1.35],
          rh: h([-1.08, -0.67, 0.03], [-0.57, -0.36, 0]),
          ch: [17, -56 * s, 9 * s],
          hipR: [9, -37 * s, 3 * s],
          hip: [0.11 * s, -0.13, -0.05],
        },
      ],
      [
        1.18,
        {
          tip: [-2.7 * s, 0.42, 1.0],
          rh: h([-0.73, -0.59, 0.57], [-0.42, -0.33, 0.33]),
          ch: [24, -26 * s, 4 * s],
          hipR: [12, -16 * s, 0],
          hip: [0.04 * s, -0.2, 0.06],
          jar: [8, 10 * s, 0],
        },
      ],
      [
        1.27,
        {
          tip: [-0.7 * s, 0.36, 2.95],
          rh: h([-0.21, -0.47, 0.93], [-0.12, -0.25, 0.56]),
          ch: [28, 4 * s, 0],
          hipR: [13, 3 * s, 0],
          hip: [0, -0.24, 0.1],
          jar: [8, 0, 0],
        },
      ],
      [
        1.36,
        {
          tip: [1.75 * s, 0.4, 2.3],
          rh: h([0.35, -0.51, 1.03], [0.19, -0.27, 0.65]),
          ch: [24, 32 * s, -4 * s],
          hipR: [12, 20 * s, 0],
          hip: [-0.06 * s, -0.2, 0.06],
        },
      ],
      [
        1.46,
        {
          tip: [2.7 * s, 0.6, 0.5],
          rh: h([0.82, -0.6, 0.76], [0.34, -0.33, 0.66]),
          ch: [18, 50 * s, -8 * s],
          hipR: [9, 32 * s, -3 * s],
          hip: [-0.1 * s, -0.12, 0],
          jar: [4, -20 * s, 0],
        },
      ],
      [1.72, { tip: [2.6 * s, 0.9, -0.3], rh: h([0.84, -0.61, 0.33], [0.32, -0.34, 0.38]), ch: [14, 54 * s, -10 * s], cane: 0, on: 1 }],
      [
        2.05,
        {
          tip: [0.8 * s - 0.2, 0.5, 1.1],
          rh: h([0.0, -0.44, 0.69], [0.12, -0.25, 0.6]),
          ch: [12, 28 * s, -4 * s],
          hipR: [6, 14 * s, 0],
          hip: [0, 0, 0],
          cane: 0,
          on: 0.5,
          gap: 0.42 * s,
          lh: [0.36, -0.36, 0.5],
        },
      ],
      [2.5, S],
    ];
  };
  for (const s of [1, -1])
    K(s > 0 ? 'wash' : 'backwash', 2.5, wash(s), {
      hit: [[1.12, 1.44]],
      dmg: 22,
      kind: 'heavy',
      sweep: true,
      spin: s,
      hold: 0.45,
      track: 0.9,
      release: 0.98,
      swing: 'swingBig',
      use: { near: 1.3, far: 3.3, arc: 1.3, w: 0.9, cost: 26, cool: 7, tags: ['answer'], when: tall },
      next: { [s > 0 ? 'backwash' : 'wash']: 0.5, plumb: 0.5 },
    });
  // for whoever hides under its coat: the spike dragged round its own feet
  K(
    'rake',
    1.75,
    [
      [0, S],
      [
        0.32,
        {
          cane: 0,
          on: 1,
          gap: 0.45,
          tip: [-0.95, 0.7, 0.2],
          rh: [-0.49, -0.32, 0.51],
          ch: [6, -14, 6],
          hip: [0.08, 0, 0],
          wide: 0.35,
          jar: [16, 0, 0],
        },
      ],
      [0.56, { tip: [-1.05, 0.62, -0.35], rh: [-0.6, -0.31, 0.47], ch: [8, -26, 10], hip: [0.12, 0, 0] }],
      [0.68, { tip: [-0.5, 0.18, 0.85], rh: [-0.35, -0.37, 0.66], ch: [18, -4, 0], jar: [20, 0, 0] }],
      [0.77, { tip: [0.45, 0.16, 0.95], rh: [-0.05, -0.39, 0.69], ch: [18, 12, -4] }],
      [0.86, { tip: [1.05, 0.3, 0.1], rh: [0.24, -0.36, 0.62], ch: [12, 24, -8], hip: [-0.1, 0, 0] }],
      [1.1, { tip: [1.1, 0.5, -0.2], rh: [0.24, -0.33, 0.54], ch: [12, 26, -8] }],
      [1.42, { tip: [0.3, 0.3, 0.8], rh: [-0.24, -0.25, 0.51], ch: [10, 8, 0], hip: [0, 0, 0], on: 0.25, lh: [0.38, -0.35, 0.43], jar: [8, 0, 0] }],
      [1.75, S],
    ],
    {
      hit: [[0.61, 0.88]],
      dmg: 15,
      kind: 'light',
      sweep: true,
      short: true,
      hold: 0.25,
      use: { near: -0.4, far: 1.5, arc: 9, w: 1.1, cost: 16, cool: 4, when: tall },
      next: { tread: 0.8, stile: 0.6 },
    },
  );
  // a foot lifted, and put down on you
  for (const s of [1, -1]) {
    const q = s > 0 ? 'lf' : 'rf';
    K(
      s > 0 ? 'tread' : 'treadR',
      1.7,
      [
        [0, S],
        [
          0.3,
          {
            [q]: [0.05 * s, 0.5, 0.2],
            hip: [-0.16 * s, 0, 0],
            hipR: [0, 0, 7 * s],
            ch: [6, 0, -10 * s],
            jar: [14, 0, 0],
            lh: [0.62, -0.08, 0.1],
            la: [80, 0, 0],
          },
        ],
        [
          0.66,
          { [q]: [0, 1.02, 0.55], hip: [-0.2 * s, 0, -0.08], hipR: [-6, 0, 10 * s], ch: [4, 0, -14 * s], jar: [20, 0, 0], lh: [0.72, 0.06, 0.06] },
        ],
        [0.78, { [q]: [0, 1.06, 0.6], hip: [-0.2 * s, 0, -0.1], hipR: [-7, 0, 11 * s] }],
        [0.87, { [q]: [0, 0, 0.7], hip: [0, -0.06, 0.1], hipR: [8, 0, -2 * s], ch: [20, 0, 2 * s], jar: [12, 0, 0] }],
        [1.15, { [q]: [0, 0, 0.62], hip: [0, -0.05, 0.1], hipR: [8, 0, -2 * s], ch: [20, 0, 2 * s] }],
        [1.7, S],
      ],
      {
        hit: [[0.82, 0.92]],
        dmg: 20,
        kind: 'heavy',
        foot: s > 0 ? 0 : 1,
        hold: 0.3,
        track: 0.8,
        swing: 'mournerSwing',
        use: { near: -0.4, far: 1.3, arc: 1.1, w: 1, cost: 18, cool: 5, when: tall },
        next: { plumb: 0.4, rake: 0.5 },
      },
    );
  }
  // one long stroke, as you would send a boat along: a foot goes back, comes through low, and throws a sheet of whatever it is standing in
  for (const s of [1, -1]) {
    const q = s > 0 ? 'lf' : 'rf';
    K(
      s > 0 ? 'row' : 'rowR',
      2.3,
      [
        [0, S],
        [
          0.36,
          {
            [q]: [0.06 * s, 0.4, -0.55],
            hip: [-0.18 * s, 0, 0.04],
            hipR: [9, 0, 6 * s],
            ch: [15, -8 * s, -8 * s],
            jar: [10, 0, 0],
            lh: [0.62, -0.06, 0.12],
            la: [70, 0, 0],
          },
        ],
        [
          0.84,
          {
            [q]: [0.16 * s, 0.95, -1.6],
            hip: [-0.22 * s, 0, 0.2],
            hipR: [27, -13 * s, 8 * s],
            ch: [13, -12 * s, -11 * s],
            jar: [18, 0, 0],
            lh: [0.72, 0.12, 0.2],
          },
        ],
        [1.0, { [q]: [0.17 * s, 1.0, -1.7], hip: [-0.22 * s, 0, 0.23], hipR: [29, -15 * s, 8 * s] }],
        [1.11, { [q]: [0.02 * s, 0.07, 0.1], hip: [-0.2 * s, -0.06, 0.02], hipR: [2, 0, 6 * s], ch: [8, 4 * s, -6 * s], jar: [8, 0, 0] }],
        [
          1.2,
          {
            [q]: [-0.06 * s, 0.7, 1.75],
            hip: [-0.18 * s, 0, -0.2],
            hipR: [-20, 13 * s, 6 * s],
            ch: [-12, 12 * s, -5 * s],
            jar: [-8, 0, 0],
            lh: [0.74, 0.1, -0.2],
          },
        ],
        [1.42, { [q]: [-0.05 * s, 0.86, 1.62], hip: [-0.18 * s, 0, -0.18], hipR: [-18, 12 * s, 7 * s], ch: [-8, 10 * s, -7 * s] }],
        [1.72, { [q]: [0, 0.3, 0.5], hip: [-0.1 * s, 0, 0], hipR: [2, 0, 3 * s], ch: [10, 0, -3 * s], jar: [8, 0, 0] }],
        [2.3, S],
      ],
      {
        hit: [[1.06, 1.33]],
        dmg: 21,
        kind: 'heavy',
        foot: s > 0 ? 0 : 1,
        kick: 1.17,
        hold: 0.4,
        track: 0.9,
        release: 1.04,
        swing: 'mournerSwing',
        use: { near: 1.1, far: 6, arc: 0.5, w: 0.95, cost: 26, cool: 8, tags: ['opener', 'chase', 'answer'], when: tall },
        next: { pace: 0.6, timber: 0.4 },
      },
    );
  }
  // the long fall: it leans back, creaking, and then simply lets itself go forward like a tree, and catches itself on the spike. Four metres nearer than you thought
  K(
    'timber',
    3.5,
    [
      [0, S],
      [
        0.5,
        {
          cane: 0,
          on: 1,
          gap: -0.6,
          tip: [-0.4, 1.4, 0.5],
          rh: [-0.53, 0.07, 0.3],
          ch: [-10, -10, 0],
          hipR: [-8, -5, 0],
          hip: [0, 0, -0.3],
          jar: [6, 0, 0],
          wide: 0.35,
        },
      ],
      [
        1.05,
        { tip: [-0.3, 2.3, 0.6], rh: [-0.67, 0.74, -0.04], gap: -0.8, ch: [-20, -14, 0], hipR: [-12, -8, 0], hip: [0, 0, -0.52], jar: [2, 0, 0] },
      ],
      [1.22, { tip: [-0.3, 2.4, 0.7], rh: [-0.68, 0.8, -0.04], ch: [-21, -14, 0], hipR: [-12, -8, 0], hip: [0, 0, -0.5] }],
      [1.55, { tip: [-0.1, 2.3, 2.2], rh: [-0.56, 0.61, -0.23], ch: [0, -14, 0], hipR: [18, -6, 0], hip: [0, 0, 0.55], jar: [4, 0, 0] }],
      [1.78, { tip: [0, 0.6, 4.1], rh: [-0.24, 0.41, 0.89], gap: -0.54, ch: [24, -12, 0], hipR: [44, -4, 0], hip: [0, 0, 1.85], jar: [6, 0, 0] }],
      [1.88, { tip: [0, -0.08, 4.2], rh: [-0.24, 0.29, 0.95], ch: [28, -12, 0], hipR: [50, -4, 0], hip: [0, 0, 2.05], jar: [10, 0, 0] }],
      [2.05, { tip: [0, -0.08, 4.2], rh: [-0.25, 0.29, 0.83], ch: [32, -12, 0], hipR: [52, -4, 0], hip: [0, -0.06, 2.12], jar: [16, 0, 0] }],
      [2.62, { tip: [0, -0.08, 4.2], rh: [-0.27, 0.22, 0.89], ch: [28, -10, 3], hipR: [50, -3, -2], hip: [0, -0.02, 2.06], jar: [14, 0, 0] }],
      [3, { tip: [0, 0.1, 3.1], rh: [-0.38, -0.06, 0.67], gap: -0.36, ch: [14, -8, 0], hipR: [24, -2, 0], hip: [0, 0, 0.9], on: 1 }],
      [
        3.24,
        {
          tip: [-0.25, 0.3, 1.6],
          rh: [-0.43, -0.2, 0.51],
          hip: [0, 0, 0.2],
          hipR: [8, 0, 0],
          ch: [12, -4, 0],
          on: 0.3,
          lh: [0.37, -0.33, 0.39],
          jar: [6, 0, 0],
        },
      ],
      [3.5, S],
    ],
    {
      hit: [[1.7, 1.92]],
      aim: [[2.4, 4.7]],
      nail: [[1.87, 2.72]],
      long: true,
      dmg: 34,
      kind: 'slam',
      hold: 0.4,
      release: 1.36,
      peak: 1.2,
      track: 0.8,
      swing: 'mournerCreak',
      use: { near: 2.4, far: 5.6, arc: 0.45, w: 0.9, cost: 38, cool: 13, tags: ['chase', 'patient'], when: tall },
    },
  );
  // two fingers for a wick: it bends right down, the jar level, and pinches out your lantern
  K(
    'snuff',
    2.8,
    [
      [0, S],
      [0.34, { lh: [0.42, 0.06, 0.42], la: [10, 10, 0], curl: 0.6, point: 0.6, ch: [2, -14, 0], hip: [0, 0, -0.08], jar: [10, 0, 0], wide: 2.3 }],
      [0.9, { lh: [0.46, 0.22, 0.34], la: [6, 34, 0], ch: [-4, -22, 0], hip: [0, 0, -0.12], wide: 2.9, jar: [14, 0, 0] }],
      [1.08, { lh: [0.46, 0.24, 0.32], la: [6, 36, 0], ch: [-5, -23, 0], wide: 2.9 }],
      [
        1.3,
        {
          lh: [0.16, -0.72, 0.62],
          rh: [-0.6, 0.2, 0.12],
          la: [0, -44, 0],
          ch: [52, 16, 0],
          hipR: [70, 8, 0],
          hip: [0, 0, 0.12],
          wide: 2.9,
          jar: [4, 0, 0],
          curl: 0.45,
          point: 0.7,
        },
      ],
      [
        1.42,
        {
          lh: [0.08, -0.86, 0.58],
          la: [-6, -50, 0],
          ch: [58, 20, 0],
          hipR: [78, 10, 0],
          hip: [0, 0, 0.18],
          wide: 2.9,
          jar: [6, 0, 0],
          curl: 0.75,
          point: 0.3,
        },
      ],
      [
        1.85,
        {
          lh: [0.1, -0.8, 0.54],
          rh: [-0.62, 0.22, 0.1],
          la: [-6, -50, 0],
          ch: [56, 18, 2],
          hipR: [76, 9, 0],
          hip: [0, 0, 0.14],
          wide: 2.9,
          jar: [8, 0, 0],
          curl: 0.8,
          point: 0.2,
        },
      ],
      [2.8, S],
    ],
    {
      hit: [[1.22, 1.5]],
      dmg: 9,
      kind: 'light',
      hand: true,
      snuff: true,
      hold: 0.35,
      release: 1.1,
      track: 1,
      swing: 'mournerReach',
      use: { near: 0.7, far: 2.6, arc: 0.6, w: 0.8, cost: 16, cool: 18, tags: ['punish'], when: m => tall(m) && !m.f.dark },
      next: { plumb: 1.2, pace: 0.5 },
    },
  );
  // awake: the sleeper cries out, and what is left of the sea answers
  K(
    'cry',
    3.2,
    [
      [0, S],
      [0.4, { pane: [1, 0.55, 0.21], lh: [0.5, 0.3, 0.3], ch: [26, 0, 0], hipR: [10, 0, 0], jar: [10, 0, 0], hip: [0, -0.04, -0.08], wide: 1.0 }],
      [1.06, { pane: [1, 0.4, 0.25], lh: [0.55, 0.4, 0.2], ch: [48, 0, 6], hipR: [22, 0, 0], jar: [20, 0, 8], hip: [0, -0.16, -0.16], wide: 1.5 }],
      [
        1.2,
        { lh: [0.7, 0.42, -0.12], la: [84, 40, 0], curl: 0.05, ch: [-26, 0, 0], hipR: [-14, 0, 0], jar: [-22, 0, 0], hip: [0, 0, -0.2], wide: 1.5 },
      ],
      [2.0, { lh: [0.72, 0.36, -0.14], la: [86, 30, 0], curl: 0.05, ch: [-24, 0, -4], hipR: [-12, 0, 0], jar: [-19, 0, -5], hip: [0, 0, -0.2] }],
      [2.44, { pane: [1, 0.55, 0.21], lh: [0.5, 0.3, 0.2], ch: [22, 0, 0], hipR: [8, 0, 0], jar: [12, 0, 0], wide: 0.8 }],
      [2.66, { pane: [1, 0.5, 0.22], ch: [21, 0, 0], jar: [13, 0, 3] }],
      [3.2, S],
    ],
    {
      hit: [[1.2, 1.24]],
      dmg: 16,
      kind: 'heavy',
      cry: 1.2,
      parry: false,
      trail: false,
      swing: false,
      hold: 0,
      track: 0.4,
      use: { near: 0, far: 7, arc: 9, w: 1.3, cost: 30, cool: 15, tags: ['escape', 'answer'], when: m => tall(m) && m.f.jar.awake > 0.5 },
    },
  );
}

// ───────── from the ground. Its hips are half a metre up, its oars trail, and it holds the jar out of the wet with its left hand
const MO_LOW = {
  ...MO_STAND,
  hipR: [0, 0, 0],
  ch: [-12, 0, 0],
  rh: [-0.52, -0.12, 0.2],
  tip: [-0.5, 0, 0.75],
  lh: [0.42, -0.3, 0.34],
  la: [10, -40, 0],
  curl: 0.3,
  oar: 0,
};
const P_LOW = MOURN.pose(MO_LOW);
{
  const S = MO_LOW,
    K = (n, d, k, o) => (MO_MOVES[n] = MOURN.clip(n, d, P_LOW, kept(k), o)),
    low = m => m.f.low;
  // hauls itself at you along the ground and puts the spike in at the end of it
  K(
    'haul',
    2.0,
    [
      [0, S],
      [
        0.3,
        { cane: 0, on: 1, gap: -0.6, tip: [-0.32, 0.6, 1.2], rh: [-0.48, -0.08, 0.06], ch: [0, -20, 0], hipR: [-4, -12, 0], hip: [0, 0.04, -0.08] },
      ],
      [
        0.62,
        { tip: [-0.3, 0.72, 1.15], rh: [-0.6, -0.08, -0.04], gap: -0.62, ch: [2, -32, 0], hipR: [-8, -20, 0], hip: [0, 0.05, -0.18], jar: [8, 0, 0] },
      ],
      [
        0.76,
        { tip: [-0.05, 0.55, 2.4], rh: [-0.28, 0.1, 0.46], gap: -0.38, ch: [16, -8, 0], hipR: [16, -4, 0], hip: [0, -0.06, 0.12], jar: [2, 0, 0] },
      ],
      [0.88, { tip: [0, 0.5, 2.7], rh: [-0.27, 0.24, 0.66], gap: -0.27, ch: [22, -2, 0], hipR: [22, 0, 0], hip: [0, -0.08, 0.16] }],
      [1.2, { tip: [0, 0.35, 2.55], rh: [-0.26, 0.1, 0.66], gap: -0.3, ch: [20, -4, 0], hipR: [20, -2, 0], hip: [0, -0.08, 0.12] }],
      [
        1.6,
        {
          tip: [-0.35, 0.18, 1.35],
          rh: [-0.42, -0.13, 0.45],
          ch: [2, -8, 0],
          hipR: [8, -2, 0],
          hip: [0, -0.02, 0.04],
          on: 0.3,
          lh: [0.38, -0.08, 0.34],
        },
      ],
      [2, S],
    ],
    {
      hit: [[0.7, 0.92]],
      slide: [[0.6, 0.98, 5.2]],
      long: true,
      dmg: 24,
      kind: 'heavy',
      hold: 0.35,
      release: 0.6,
      track: 1.3,
      swing: 'swingBig',
      use: { near: 1.0, far: 4.4, arc: 0.6, w: 1.2, cost: 22, cool: 4, tags: ['chase', 'punish'], when: low },
      next: { jabs: 0.5, scythe: 0.5 },
    },
  );
  // short stabs from the elbow, one after another, faster than anything that size should
  K(
    'jabs',
    2.25,
    [
      [0, S],
      [0.36, { cane: 0, tip: [-0.38, 0.95, 1], rh: [-0.57, -0.1, -0.2], ch: [0, -20, 0], hipR: [-2, -6, 0] }],
      [0.48, { tip: [-0.1, 0.82, 1.92], rh: [-0.41, 0.07, 0.48], ch: [12, 12, 0], hipR: [6, 4, 0], hip: [0, 0, 0.08] }],
      [0.72, { tip: [-0.34, 1, 1.1], rh: [-0.52, -0.07, -0.06], ch: [2, -14, 0], hipR: [0, -4, 0], hip: [0, 0, 0] }],
      [0.9, { tip: [-0.2, 0.76, 1.95], rh: [-0.44, 0.06, 0.49], ch: [13, 10, 0], hipR: [6, 4, 0], hip: [0, 0, 0.1] }],
      [1.1, { tip: [-0.38, 1.05, 0.95], rh: [-0.57, -0.04, -0.09], ch: [-6, -24, 0], hipR: [-6, -10, 0], hip: [0, 0.02, -0.04] }],
      [1.34, { tip: [-0.4, 1.12, 0.86], rh: [-0.61, -0.01, -0.11], ch: [-8, -28, 0], hipR: [-8, -12, 0], hip: [0, 0.03, -0.06] }],
      [1.46, { tip: [0, 0.78, 2.2], rh: [-0.44, 0.23, 0.61], ch: [20, 16, 0], hipR: [12, 8, 0], hip: [0, -0.04, 0.14] }],
      [1.7, { tip: [0, 0.6, 2.05], rh: [-0.41, 0.08, 0.55], ch: [18, 14, 0], hipR: [12, 6, 0], hip: [0, -0.04, 0.12] }],
      [2.25, S],
    ],
    {
      hit: [
        [0.42, 0.51],
        [0.84, 0.93],
        [1.4, 1.51],
      ],
      slide: [
        [0.4, 0.5, 2.2],
        [0.82, 0.92, 2.2],
        [1.38, 1.52, 3.4],
      ],
      lap: true, // the other hand stays with the jar
      dmg: [10, 10, 17],
      kind: ['light', 'light', 'heavy'],
      hold: 0.2,
      track: 1.4,
      use: { near: 0, far: 2.4, arc: 0.7, w: 1, cost: 24, cool: 5, tags: ['answer'], when: low },
      next: { chop: 0.4, grasp: 0.6 },
    },
  );
  // the whole length of the crutch, brought over and down in a line
  K(
    'chop',
    2.35,
    [
      [0, S],
      [
        0.36,
        { cane: 0, on: 1, gap: 0.5, tip: [-0.2, 1.9, 1.5], rh: [-0.43, 0.24, 0.57], ch: [-6, -10, 0], hipR: [-8, -4, 0], hip: [0, 0.06, -0.06] },
      ],
      [0.8, { tip: [-0.38, 3.56, -0.3], rh: [-0.41, 0.49, 0.56], ch: [-14, -14, 3], hipR: [-16, -8, 0], hip: [0, 0.14, -0.16], jar: [10, 0, 0] }],
      [0.96, { tip: [-0.38, 3.5, -0.65], rh: [-0.4, 0.51, 0.58], ch: [-17, -16, 4], hipR: [-18, -8, 0], hip: [0, 0.15, -0.18] }],
      [1.07, { tip: [-0.2, 2.3, 2.65], rh: [-0.35, 0.47, 0.58], gap: 0.3, ch: [2, -10, 0], hipR: [0, -4, 0], hip: [0, 0.04, -0.02], jar: [6, 0, 0] }],
      [
        1.15,
        { tip: [-0.04, 0.02, 3.1], rh: [-0.24, 0.29, 0.73], gap: 0.22, ch: [20, -6, 0], hipR: [15, -2, 0], hip: [0, -0.07, 0.06], jar: [4, 0, 0] },
      ],
      [1.55, { tip: [-0.04, 0, 3.05], rh: [-0.24, 0.22, 0.73], gap: 0.22, ch: [20, -6, 0], hipR: [15, -2, 0], hip: [0, -0.07, 0.05] }],
      [
        1.95,
        { tip: [-0.36, 0.3, 1.6], rh: [-0.46, -0.04, 0.44], ch: [4, -8, 0], hipR: [6, -2, 0], hip: [0, 0, 0.02], on: 0.3, lh: [0.4, -0.08, 0.34] },
      ],
      [2.35, S],
    ],
    {
      hit: [[1.0, 1.17]],
      long: true,
      slam: 1.15,
      dmg: 27,
      kind: 'slam',
      hold: 0.5,
      track: 1.1,
      swing: 'swingBig',
      use: { near: 0.6, far: 3.2, arc: 0.4, w: 0.9, cost: 28, cool: 7, tags: ['patient', 'punish'], when: low },
    },
  );
  // rolls onto its hip and brings a trailing oar round like a scythe
  K(
    'scythe',
    2.2,
    [
      [0, S],
      [0.4, { cane: 1, ch: [4, 20, 10], hipR: [-4, 24, 8], hip: [0, -0.04, 0], lh: [0.5, -0.4, 0.2], jar: [6, -20, 0] }],
      [0.74, { ch: [8, 34, 14], hipR: [-6, 40, 12], hip: [0, -0.08, 0], jar: [8, -30, 0] }],
      [0.98, { ch: [10, -30, -10], hipR: [0, -44, -10], hip: [0, -0.1, 0], jar: [8, 24, 0] }],
      [1.2, { ch: [8, -44, -12], hipR: [0, -60, -12], hip: [0, -0.1, 0] }],
      [2.2, S],
    ],
    {
      hit: [[0.78, 1.14]],
      // where the leg is: angle from its own front, and height. Behind, round the side, across the front, and let go
      flail: t =>
        t < 0.5
          ? null
          : t < 0.76
            ? [lerp(2.9, 2.5, smooth(0.5, 0.76, t)), 0.5]
            : t < 1.16
              ? [lerp(2.5, -1.7, smooth(0.76, 1.16, t)), 0.34]
              : t < 1.4
                ? [lerp(-1.7, -2.3, smooth(1.16, 1.4, t)), 0.2]
                : null,
      dmg: 20,
      kind: 'heavy',
      parry: false,
      hold: 0.3,
      track: 0.5,
      swing: 'swingBig',
      use: { near: 0, far: 2.3, arc: 9, w: 1, cost: 24, cool: 6, tags: ['answer', 'behind'], when: low },
      next: { haul: 0.5, chop: 0.4 },
    },
  );
  // a hand, in a white glove, at your ankle
  K(
    'grasp',
    1.5,
    [
      [0, S],
      [0.26, { rh: [-0.45, -0.12, 0.41], lh: [0.57, 0.24, 0.18], la: [30, 10, 0], curl: 0.1, ch: [0, -18, 0], hip: [0, 0, -0.06] }],
      [
        0.44,
        {
          rh: [-0.42, -0.17, 0.44],
          lh: [0.59, 0.26, -0.04],
          la: [34, 24, 0],
          curl: 0.05,
          ch: [-4, -28, 0],
          hipR: [-4, -6, 0],
          hip: [0, 0.02, -0.08],
        },
      ],
      [
        0.55,
        { rh: [-0.6, -0.03, -0.09], lh: [-0.24, 0.26, 1.31], la: [-4, -14, 0], curl: 0.1, ch: [34, 22, 0], hipR: [18, 10, 0], hip: [0, -0.08, 0.22] },
      ],
      [0.7, { lh: [-0.3, 0.26, 1.31], la: [-4, -10, 0], curl: 0.95, ch: [36, 24, 0], hipR: [18, 12, 0], hip: [0, -0.08, 0.22] }],
      [0.98, { rh: [-0.52, -0.08, 0.38], lh: [0.26, -0.23, 0.68], la: [6, -20, 0], curl: 0.95, ch: [10, 0, 0], hipR: [2, 0, 0], hip: [0, 0, -0.02] }],
      [1.5, S],
    ],
    {
      hit: [[0.5, 0.68]],
      slide: [[0.48, 0.64, 3.4]],
      hand: true,
      drag: true,
      dmg: 11,
      kind: 'light',
      hold: 0.15,
      use: { near: 0, far: 1.7, arc: 0.7, w: 0.9, cost: 12, cool: 6, tags: ['punish'], when: low },
      next: { chop: 1, scythe: 0.7 },
    },
  );
  // get away from me: shoves itself off backward with the crutch, raking as it goes
  K(
    'shoveoff',
    1.7,
    [
      [0, S],
      [0.24, { cane: 0, tip: [-1.25, 0.55, 0.95], rh: [-0.4, -0.02, 0.62], ch: [8, -24, 0], hip: [0, -0.04, 0.04] }],
      [0.42, { tip: [-1.52, 0.48, 0.72], rh: [-0.38, -0.05, 0.74], ch: [8, -36, 0], hipR: [0, -10, 0], hip: [0, -0.03, 0.02] }],
      [0.54, { tip: [0.1, 0.5, 2], rh: [-0.1, -0.08, 0.76], ch: [6, 0, 0], hipR: [-8, 0, 0] }],
      [0.64, { tip: [1.6, 0.6, 1.3], rh: [-0.05, -0.12, 0.82], ch: [0, 28, 0], hipR: [-12, 10, 0], hip: [0, 0.02, -0.1] }],
      [1, { tip: [1.5, 0.7, 1.05], rh: [-0.01, -0.08, 0.7], ch: [0, 28, 0], hipR: [-10, 8, 0] }],
      [1.32, { tip: [0, 0.3, 1.4], rh: [-0.43, -0.11, 0.5], ch: [-4, 2, 0], hipR: [-4, 0, 0], hip: [0, 0, 0] }],
      [1.7, S],
    ],
    {
      hit: [[0.46, 0.66]],
      slide: [[0.5, 0.95, -4.6]],
      sweep: true,
      lap: true,
      dmg: 14,
      kind: 'light',
      hold: 0.1,
      use: { near: 0, far: 1.6, arc: 1.4, w: 0.8, cost: 14, cool: 8, tags: ['escape', 'answer'], when: low },
      next: { haul: 0.8 },
    },
  );
  K(
    'cryLow',
    3.0,
    [
      [0, S],
      [0.4, { pane: [1, 0.55, 0.21], lh: [0.5, 0.3, 0.3], ch: [16, 0, 0], jar: [8, 0, 0], hip: [0, -0.06, 0] }],
      [1.02, { pane: [1, 0.4, 0.25], lh: [0.55, 0.4, 0.2], ch: [42, 0, 6], hipR: [18, 0, 0], jar: [18, 0, 8], hip: [0, -0.12, 0] }],
      [1.16, { lh: [0.68, 0.4, -0.1], la: [84, 40, 0], curl: 0.05, ch: [-30, 0, 0], hipR: [-22, 0, 0], jar: [-24, 0, 0], hip: [0, 0.14, -0.1] }],
      [1.9, { lh: [0.7, 0.34, -0.12], la: [86, 30, 0], curl: 0.05, ch: [-27, 0, -5], hipR: [-20, 0, 0], jar: [-20, 0, -5], hip: [0, 0.12, -0.08] }],
      [2.3, { pane: [1, 0.55, 0.21], lh: [0.5, 0.3, 0.2], ch: [16, 0, 0], jar: [12, 0, 0] }],
      [3.0, S],
    ],
    {
      hit: [[1.16, 1.2]],
      cry: 1.16,
      dmg: 16,
      kind: 'heavy',
      parry: false,
      trail: false,
      swing: false,
      hold: 0,
      track: 0.4,
      use: { near: 0, far: 7, arc: 9, w: 1.3, cost: 30, cool: 14, tags: ['escape', 'answer'], when: m => low(m) && m.f.jar.awake > 0.5 },
    },
  );
}
// ───────── small things it does. No blow in any of these
{
  const S = MO_STAND,
    L = MO_LOW,
    K = (n, d, k, o) => (MO_MOVES[n] = MOURN.clip(n, d, P_MO, kept(k), { plant: true, ...o })),
    G_ = (n, d, k, o) => (MO_MOVES[n] = MOURN.clip(n, d, P_LOW, kept(k), o));
  // down out of the fog, the jar level all the way, and one finger over the sleeper's mouth
  K(
    'hush',
    4.8,
    [
      [0, S],
      [
        0.55,
        { ch: [16, 0, 0], hipR: [12, 0, 0], wide: 1.7, pane: [1, 0.55, 0.21], lh: [0.5, 0.2, 0.3], curl: 0.8, point: 1, rh: [-0.46, -0.1, 0.34] },
      ],
      [
        1.55,
        {
          ch: [46, 0, 0],
          hipR: [70, 0, 0],
          hip: [0, 0, -0.24],
          wide: 3.2,
          pane: [1, 0, 0.29],
          curl: 0.95,
          point: 1,
          jar: [6, 0, 0],
          rh: [-0.54, 0.42, 0.4],
        },
      ],
      [
        3.2,
        {
          ch: [49, 0, 4],
          hipR: [73, 0, 0],
          hip: [0, 0, -0.24],
          wide: 3.3,
          pane: [1, 0, 0.29],
          jar: [8, 0, 0],
          curl: 0.95,
          point: 1,
          rh: [-0.54, 0.42, 0.4],
        },
      ],
      [
        4.0,
        {
          ch: [28, 0, 0],
          hipR: [34, 0, 0],
          hip: [0, 0, -0.06],
          wide: 1.8,
          pane: [1, 0.5, 0.22],
          lh: [0.5, 0.2, 0.3],
          curl: 0.6,
          point: 0.3,
          rh: [-0.48, 0.1, 0.38],
        },
      ],
      [4.8, S],
    ],
    { hush: true },
  );
  // two fingers for a wick again, but slowly. You kept still when you were asked, and it was a lamplighter's boy once, or his father was
  K(
    'tend',
    5.0,
    [
      [0, S],
      [0.8, { lh: [0.44, 0.0, 0.4], la: [10, 10, 0], curl: 0.5, point: 0.5, ch: [20, -10, 0], hipR: [18, 0, 0], wide: 1.8, jar: [8, 0, 0] }],
      [
        1.9,
        {
          lh: [0.14, -0.6, 0.6],
          la: [0, -44, 0],
          ch: [50, 10, 0],
          hipR: [74, 6, 0],
          hip: [0, 0, 0],
          wide: 3.5,
          jar: [6, 0, 0],
          curl: 0.5,
          point: 0.75,
          rh: [-0.54, 0.42, 0.4],
        },
      ],
      [
        3.3,
        {
          lh: [0.12, -0.62, 0.6],
          ch: [52, 11, 2],
          hipR: [76, 6, 0],
          hip: [0, 0, 0],
          wide: 3.6,
          jar: [10, 0, 4],
          curl: 0.7,
          point: 0.4,
          rh: [-0.54, 0.42, 0.4],
        },
      ],
      [4.1, { lh: [0.3, -0.3, 0.42], ch: [28, 6, 0], hipR: [32, 0, 0], wide: 1.6, curl: 0.5, point: 0.2, jar: [10, 0, 0] }],
      [5.0, S],
    ],
    { tend: 2.45 },
  );
  G_(
    'hushLow',
    2.6,
    [
      [0, L],
      [0.5, { lh: [0.22, 0.3, 0.42], la: [-40, 80, 0], curl: 0.95, point: 1, ch: [2, 0, 0], jar: [8, 0, 0] }],
      [1.9, { lh: [0.22, 0.3, 0.42], la: [-40, 80, 0], curl: 0.95, point: 1, ch: [6, 0, 4], jar: [12, 0, 4] }],
      [2.6, L],
    ],
    { hush: true },
  );
  // it knows. The jar is drawn back out of your light
  K('notice', 1.05, [
    [0, S],
    [
      0.22,
      {
        ch: [-14, 10, 0],
        hipR: [-6, 0, 0],
        hip: [0, 0, -0.12],
        lh: [0.52, 0.16, 0.34],
        curl: 0.15,
        jar: [-8, 0, 0],
        cane: 0.2,
        tip: [-0.5, 0.5, 0.8],
        rh: [-0.42, 0.02, 0.26],
      },
    ],
    [0.36, { pane: [1, 0.36, 0.27], lh: [0.5, 0.3, 0.3] }],
    [0.62, { ch: [-10, 8, 0], pane: [1, 0.32, 0.28], cane: 0, tip: [-0.5, 0.7, 0.8], jar: [-6, 0, 0] }],
    [1.05, S],
  ]);
  // sounding: tap, tap, then it puts its weight on the pole and listens
  K('sound', 4.2, [
    [0, S],
    [0.4, { cane: 0, tip: [-0.2, 0.4, 1.0], rh: [-0.34, -0.1, 0.4], ch: [14, -8, 0], jar: [10, 0, 0] }],
    [0.62, { tip: [-0.2, 0.0, 1.05], rh: [-0.34, -0.22, 0.42] }],
    [0.86, { tip: [-0.1, 0.35, 1.2], rh: [-0.32, -0.1, 0.44] }],
    [1.06, { tip: [-0.1, 0.0, 1.25], rh: [-0.32, -0.22, 0.46] }],
    [1.5, { tip: [-0.1, 0.0, 1.25], rh: [-0.3, -0.26, 0.46], ch: [26, -10, 6], hipR: [10, 0, 0], hip: [0, 0, 0.14], jar: [14, -18, 14] }],
    [3.1, { tip: [-0.1, 0.0, 1.25], rh: [-0.3, -0.27, 0.46], ch: [28, -10, 7], hipR: [11, 0, 0], hip: [0, 0, 0.16], jar: [15, -20, 16] }],
    [3.6, { tip: [-0.3, 0.3, 0.9], cane: 0, ch: [14, 0, 0], jar: [4, 0, 0] }],
    [4.2, S],
  ]);
  // the flat of its glove, round and round, on the glass
  K('wipe', 3.6, [
    [0, S],
    [0.6, { pane: [1, 0.5, 0.2], lh: [0.5, 0.2, 0.3], ch: [12, -6, 0], jar: [6, 16, 0] }],
    [0.9, { pane: [1, 0.3, 0.19] }],
    [1.2, { pane: [1, 0.16, 0.28] }],
    [1.5, { pane: [1, 0.32, 0.38] }],
    [1.8, { pane: [1, 0.56, 0.29], ch: [13, -4, 2] }],
    [2.1, { pane: [1, 0.34, 0.2] }],
    [2.4, { pane: [1, 0.16, 0.28], jar: [8, 18, 0] }],
    [2.7, { pane: [1, 0.33, 0.37] }],
    [3.0, { pane: [1, 0.55, 0.26], ch: [14, 0, 0], jar: [12, 0, 0] }],
    [3.6, S],
  ]);
  // from the knees, as you would with a child
  K('rock', 6.4, [
    [0, S],
    [0.8, { pane: [1, 0.55, 0.2], lh: [0.5, 0.2, 0.3], hip: [0.1, 0, 0], ch: [8, 0, 7], jar: [6, 0, 0] }],
    [1.8, { hip: [-0.1, 0, 0], ch: [8, 0, -7] }],
    [2.8, { hip: [0.1, 0, 0], ch: [8, 0, 7] }],
    [3.8, { hip: [-0.1, 0, 0], ch: [9, 0, -7] }],
    [4.8, { hip: [0.08, 0, 0], ch: [9, 0, 6], pane: [1, 0.5, 0.22], lh: [0.5, 0.2, 0.3] }],
    [6.4, S],
  ]);
  // it lifts its coat clear of a puddle four metres below it
  K('hem', 3.2, [
    [0, S],
    [0.7, { ch: [30, 14, -4], hipR: [12, 0, 0], lh: [0.3, -0.72, 0.34], la: [20, -70, 0], curl: 0.2, jar: [12, 10, 0] }],
    [1.0, { curl: 0.95, lh: [0.3, -0.74, 0.34] }],
    [1.5, { ch: [10, 6, 0], hipR: [3, 0, 0], lh: [0.36, -0.44, 0.3], curl: 0.95, jar: [14, 0, 0] }],
    [2.5, { ch: [12, 4, 0], lh: [0.36, -0.44, 0.28], curl: 0.95, jar: [14, 0, 0] }],
    [3.2, S],
  ]);
  // in its lap, as you would
  G_(
    'lull',
    7.2,
    [
      [0, L],
      [0.9, { ch: [6, 0, 8], hipR: [4, 0, 3], hip: [0.05, -0.04, 0], jar: [10, 6, 5] }],
      [2.0, { ch: [6, 0, -8], hipR: [4, 0, -3], hip: [-0.05, -0.04, 0], jar: [10, -4, -5] }],
      [3.1, { ch: [7, 0, 8], hipR: [4, 0, 3], hip: [0.05, -0.04, 0], jar: [11, 6, 5] }],
      [4.2, { ch: [7, 0, -8], hipR: [4, 0, -3], hip: [-0.05, -0.04, 0], jar: [11, -4, -5] }],
      [5.4, { ch: [12, 0, 4], hipR: [6, 0, 2], hip: [0, -0.06, 0], jar: [16, 0, 3] }],
      [7.2, L],
    ],
    { lap: true },
  );
  // its shoes
  G_('shoes', 1.5, [
    [0, L],
    [0.4, { ch: [18, 40, 10], hipR: [0, 20, 0], jar: [16, 30, 0], lh: [0.4, -0.4, -0.1], la: [140, -30, 0], curl: 0.1 }],
    [0.95, { ch: [20, 44, 12], jar: [20, 34, 0], lh: [0.4, -0.42, -0.16] }],
    [1.5, L],
  ]);
  // run through
  G_('spit', 1.7, [
    [0, { ...L, cane: 0, tip: [-0.7, 0.3, 0.4] }],
    [0.3, { ch: [26, 0, 0], hipR: [10, 0, 0], hip: [0, 0.05, 0.05], rh: [-0.5, -0.3, 0.1], jar: [10, 0, 0] }],
    [0.8, { ch: [-10, 6, 8], hipR: [-6, 0, 0], hip: [0, 0.12, 0], rh: [-0.6, -0.1, 0.1], jar: [-10, 0, 8] }],
    [1.12, { ch: [-16, 0, -4], jar: [-12, 0, -4] }],
    [1.7, L],
  ]);
  // guard broken on the ground: it folds over the jar
  G_('open', 3.0, [
    [0, L],
    [0.16, { ch: [-22, 10, 6], hipR: [-10, 0, 0], hip: [0, 0.06, -0.1], rh: [-0.7, -0.1, 0.1], cane: 0, tip: [-1.3, 0.1, 0.6], jar: [-8, 0, 0] }],
    [0.6, { ch: [30, 0, -6], hipR: [22, 0, 0], hip: [0, -0.14, 0], rh: [-0.62, -0.5, 0.2], tip: [-1.5, 0.03, 1.0], jar: [6, 0, 0] }],
    [2.4, { ch: [34, 0, -8], hipR: [24, 0, 0], hip: [0, -0.15, 0], rh: [-0.62, -0.52, 0.2], tip: [-1.5, 0.03, 1.0], jar: [8, 0, 0] }],
    [3.0, L],
  ]);
  // up, as high as it can reach, in both hands
  G_(
    'offer',
    2.6,
    [
      [0, { ...L, cane: 0, tip: [-1.0, 0.05, 0.6] }],
      [0.45, { ch: [24, 0, 0], hipR: [10, 0, 0], hip: [0, -0.06, 0], rh: [-0.3, -0.1, 0.4], lh: [0.3, -0.1, 0.4], jar: [6, 0, 0] }],
      [1.25, { ch: [-14, 0, 0], hipR: [-26, 0, 0], hip: [0, 0.12, 0], rh: [-0.24, 0.6, 0.1], lh: [0.24, 0.6, 0.1], jar: [-3, 0, 0] }],
      [2.6, { ch: [-16, 0, 2], hipR: [-28, 0, 0], hip: [0, 0.14, 0], jar: [-4, 0, 0] }],
    ],
    { dead: true },
  );
  // its hands stay up a moment after there is nothing in them. Then there is nothing in the coat either
  G_(
    'empty',
    2.4,
    [
      [
        0,
        {
          ...L,
          cane: 0,
          ch: [-16, 0, 2],
          hipR: [-28, 0, 0],
          hip: [0, 0.14, 0],
          rh: [-0.24, 0.72, 0.08],
          lh: [0.24, 0.74, 0.08],
          la: [-8, 78, 0],
          curl: 0.25,
        },
      ],
      [0.35, { rh: [-0.18, 0.86, 0.04], lh: [0.18, 0.88, 0.04], la: [-6, 84, 0], curl: 0.1, ch: [-20, 0, 0], hipR: [-30, 0, 0], hip: [0, 0.17, 0] }],
      [0.8, { rh: [-0.2, 0.8, 0.08], lh: [0.2, 0.82, 0.08], curl: 0.3 }],
      [
        1.3,
        { ch: [24, 0, 8], hipR: [14, 0, 4], hip: [0, -0.12, 0.05], rh: [-0.46, -0.3, 0.4], lh: [0.42, -0.24, 0.46], la: [20, -40, 0], curl: 0.5 },
      ],
      [
        1.75,
        { ch: [64, 6, 14], hipR: [46, 4, 8], hip: [0, -0.36, 0.2], rh: [-0.5, -0.5, 0.3], lh: [0.46, -0.44, 0.4], la: [30, -60, 0], curl: 0.55 },
      ],
      [2.4, { ch: [70, 8, 16], hipR: [54, 4, 10], hip: [0, -0.46, 0.26], rh: [-0.52, -0.52, 0.26], lh: [0.48, -0.46, 0.36], curl: 0.6 }],
    ],
    { dead: true },
  );
}
// ───────── what it wants between blows, besides what every mind wants
const MO_PLANS = {
  // stand on three points and wait for you to be a fool
  hold: {
    time: [0.9, 2.6],
    want: m => (m.f.low ? 0.1 : 0.75) + 0.4 * m.te.patient - (m.d < 1.0 ? 0.9 : 0) - (m.d > 4 ? 0.5 : 0),
    go(m) {
      m.step(0, 0);
    },
  },
  // you are under its coat, where it cannot see you: it simply walks on over you, and turns
  stile: {
    time: [1.1, 1.6],
    want: m => (!m.f.low && m.d < 1.2 ? 1.5 * m.te.cunning + 0.4 : -1),
    start(m) {
      m.over = yawOf(m.f.pos, G.player.pos);
    },
    go(m) {
      const f = m.f;
      f.want.x = sin(m.over) * f.speed.run;
      f.want.z = cos(m.over) * f.speed.run;
      f.want.yaw = m.over;
    },
    until: m => m.d > 2.6 && m.pt > 0.6,
  },
};

// which way somebody turned like q faces, whether they stand, lie on their back, on their face or on one side
const facing = q => {
  const f = qrot(q, [0, 0, 1]),
    u = qrot(q, [0, 1, 0]),
    k = u[1] + abs(qrot(q, [1, 0, 0])[1]);
  return atan2(f[0] * k - u[0] * f[1], f[2] * k - u[2] * f[1]);
};
// ───────── loose things: the coat's skirts, the pall's long corner, crape, a dead man's shoes. One small solver over flat arrays
function looseMove(X, Y, from, to, W, hx, hz, g, dr, h2, t, sd) {
  // X now, Y before, W how free each point is
  for (let i = from; i < to; i++) {
    if (W[i] === 0) continue;
    const k = i * 3,
      a = X[k],
      b = X[k + 1],
      c = X[k + 2],
      u = Math.sin(t * 1.7 + i * 1.3 + sd + a) * W[i],
      w = Math.cos(t * 1.3 + i * 2.1 + sd + c) * W[i];
    X[k] = a + (a - Y[k]) * dr + (hx + u * 0.55) * h2;
    X[k + 1] = b + (b - Y[k + 1]) * dr + (g + w * 0.35) * h2;
    X[k + 2] = c + (c - Y[k + 2]) * dr + (hz + w * 0.55) * h2;
    Y[k] = a;
    Y[k + 1] = b;
    Y[k + 2] = c;
  }
}
function looseHold(X, n, P, L, S, T, W, k) {
  // keep lengths to the parent P, and lean a little (S) toward the shape T it was cut to
  for (let i = 0; i < n; i++) {
    if (W[i] === 0) continue;
    const a = i * 3,
      b = P[i] * 3,
      s = S[i] * k;
    X[a] += (T[a] - X[a]) * s;
    X[a + 1] += (T[a + 1] - X[a + 1]) * s;
    X[a + 2] += (T[a + 2] - X[a + 2]) * s;
    const dx = X[a] - X[b],
      dy = X[a + 1] - X[b + 1],
      dz = X[a + 2] - X[b + 2],
      d = Math.sqrt(dx * dx + dy * dy + dz * dz) + 1e-9,
      f = L[i] / d;
    X[a] = X[b] + dx * f;
    X[a + 1] = X[b + 1] + dy * f;
    X[a + 2] = X[b + 2] + dz * f;
  }
}
function loosePush(X, from, to, C, nc, gy) {
  // out of the legs, and off the floor
  for (let i = from; i < to; i++) {
    const k = i * 3;
    for (let c = 0; c < nc; c++) {
      const o = c * 7,
        px = X[k] - C[o],
        py = X[k + 1] - C[o + 1],
        pz = X[k + 2] - C[o + 2],
        bx = C[o + 3],
        by = C[o + 4],
        bz = C[o + 5],
        r = C[o + 6];
      let u = (px * bx + py * by + pz * bz) / (bx * bx + by * by + bz * bz + 1e-9);
      u = u < 0 ? 0 : u > 1 ? 1 : u;
      const dx = px - bx * u,
        dy = py - by * u,
        dz = pz - bz * u,
        d2 = dx * dx + dy * dy + dz * dz;
      if (d2 < r * r && d2 > 1e-9) {
        const f = r / Math.sqrt(d2) - 1;
        X[k] += dx * f;
        X[k + 1] += dy * f;
        X[k + 2] += dz * f;
      }
    }
    if (X[k + 1] < gy + 0.02) X[k + 1] = gy + 0.02;
  }
}
// wet cloth is heavy: it swings out so far and no further (wide: radians from straight down, for its end; its beginning a little less)
function looseHang(X, at, n, L, wide) {
  for (let i = 1; i < n; i++) {
    const a = (at + i) * 3,
      b = a - 3,
      e = wide * (0.72 + (0.28 * i) / (n - 1)),
      top = -Math.cos(e) * L[at + i];
    if (X[a + 1] - X[b + 1] <= top) continue;
    const dx = X[a] - X[b],
      dz = X[a + 2] - X[b + 2],
      f = (Math.sin(e) * L[at + i]) / (Math.sqrt(dx * dx + dz * dz) + 1e-6);
    X[a] = X[b] + dx * f;
    X[a + 1] = X[b + 1] + top;
    X[a + 2] = X[b + 2] + dz * f;
  }
}
const MF_A = [0, 0, 0],
  MF_B = [0, 0, 0],
  MF_Q = [0, 0, 0, 1],
  MF_Q2 = [0, 0, 0, 1], // Mourner.fill and fingers work in these
  ML_W = [0, 0, 0],
  ML_N = [0, 0, 0],
  ML_Q = [0, 0, 0, 1]; // Loose.step works in these
class Loose {
  // chains: [{ from: bone it hangs from, first, n, free: [first point, last], hold: how much it keeps its cut, grav, drag, wide: how far it may swing out }]
  constructor(bones, chains) {
    this.b = bones;
    this.ch = chains;
    let n = 0;
    for (const c of chains) {
      c.at = n;
      n += c.n;
    }
    this.n = n;
    this.X = new Float32Array(n * 3);
    this.Y = new Float32Array(n * 3);
    this.T = new Float32Array(n * 3);
    this.P = new Int32Array(n);
    this.L = new Float32Array(n);
    this.S = new Float32Array(n);
    this.W = new Float32Array(n);
    this.bone = new Int32Array(n);
    this.C = [new Float32Array(7 * 6), new Float32Array(7 * 6)]; // 0 the legs, 1 the trunk
    this.nc = [0, 0];
    for (const c of chains)
      for (let i = 0; i < c.n; i++) {
        const k = c.at + i,
          B = bones[c.first + i];
        this.bone[k] = c.first + i;
        this.P[k] = k - 1;
        if (i) {
          this.L[k] = vdist(B, bones[c.first + i - 1]);
          const u = i / (c.n - 1);
          this.W[k] = lerp(0.6, 1.4, u);
          this.S[k] = (c.hold === undefined ? 0.1 : c.hold) * (1 - 0.75 * u);
        }
      }
    this.Q = Array.from({ length: this.n }, () => [0, 0, 0, 1]); // which way each link has turned: its own list, written over
    this.fresh = true;
    this.sd = random() * 40;
  }
  capsule(k, a, b, r) {
    const o = this.nc[k]++ * 7,
      C = this.C[k];
    C[o] = a[0];
    C[o + 1] = a[1];
    C[o + 2] = a[2];
    C[o + 3] = b[0] - a[0];
    C[o + 4] = b[1] - a[1];
    C[o + 5] = b[2] - a[2];
    C[o + 6] = r;
  }
  step(dt, t, sk, gy) {
    const { X, Y, T, b } = this,
      N = 2,
      h = min(dt, 0.033) / N;
    for (const c of this.ch) {
      const P = sk.P[c.from],
        q = sk.R[c.from],
        o = b[c.from];
      for (let i = 0; i < c.n; i++) {
        const k = (c.at + i) * 3,
          w = qrotTo(ML_W, q, vsubTo(ML_W, b[c.first + i], o));
        T[k] = P[0] + w[0];
        T[k + 1] = P[1] + w[1];
        T[k + 2] = P[2] + w[2];
      }
    }
    if (this.fresh || hyp(T[0] - X[0], T[1] - X[1], T[2] - X[2]) > 2.5) {
      X.set(T);
      Y.set(T);
      this.fresh = false;
    }
    for (let s = 0; s < N; s++) {
      for (const c of this.ch) {
        const k = c.at * 3,
          f = (s + 1) / N;
        for (let a = 0; a < 3; a++) Y[k + a] = X[k + a] = lerp(X[k + a], T[k + a], f);
      }
      for (const c of this.ch)
        looseMove(X, Y, c.at, c.at + c.n, this.W, 0, 0, c.grav || -9.2, Math.exp(-(c.drag || 2.4) * h), h * h, t, this.sd + c.at);
      for (let i = 0; i < 2; i++) {
        looseHold(X, this.n, this.P, this.L, this.S, T, this.W, 0.5);
        for (const c of this.ch) loosePush(X, c.at + 1, c.at + c.n, this.C[c.by || 0], this.nc[c.by || 0], gy);
      }
      looseHold(X, this.n, this.P, this.L, this.S, T, this.W, 0);
      for (const c of this.ch) {
        if (!c.wide) continue;
        // where there is no room to hang, on the ground, it lies as it likes
        looseHang(X, c.at, c.n, this.L, lerp(1.9, c.wide, smooth(0.5, 0.95, X[c.at * 3 + 1] - gy)));
        for (let i = 1; i < c.n; i++) X[(c.at + i) * 3 + 1] = max(X[(c.at + i) * 3 + 1], gy + 0.02);
      }
    }
    // points to bones: each turns only as far as it must from the bone it hangs on
    for (const c of this.ch) {
      const R0 = sk.R[c.from];
      let q = R0;
      for (let i = 0; i < c.n; i++) {
        const k = (c.at + i) * 3,
          j = c.first + i;
        if (i < c.n - 1) {
          const rest = vnormTo(ML_W, qrotTo(ML_W, R0, vsubTo(ML_W, b[j + 1], b[j]))),
            now = vnormTo(ML_N, vset(ML_N, X[k + 3] - X[k], X[k + 4] - X[k + 1], X[k + 5] - X[k + 2]));
          q = qmulTo(this.Q[c.at + i], qfromToTo(ML_Q, rest, now), R0);
        }
        const p = sk.P[j];
        p[0] = X[k];
        p[1] = X[k + 1];
        p[2] = X[k + 2];
        sk.R[j] = q;
      }
    }
    this.nc[0] = this.nc[1] = 0;
  }
}

class Mourner extends Beast {
  constructor(assets, row, o) {
    super(assets, row, {
      kind: 'mourner',
      mesh: 'mourner',
      bones: 'mournerBones',
      dials: MOURN,
      stance: P_MO,
      ease: MO_REST,
      moves: MO_MOVES,
      hp: 400,
      stanceMax: 130,
      r: 0,
      ripR: 1.5,
      mass: 2.2,
      flinch: 60,
      blood: [0.12, 0.7, 0.62],
      speed: { walk: 1.15, run: 2.3, side: 0.8, back: 1.0, accel: 3, turn: 1.7 },
      loose: MO_LOOSE,
      mind: { ring: 3.3, near: 2.2, leash: 26, temper: { bold: 0.42, patient: 0.75, cunning: 0.5, fear: 0.3, tempo: 0.92 }, plans: MO_PLANS },
      ...o,
    });
    const J = this.sk.b,
      s = this.seed;
    this.own = MO_LOOSE;
    this.rigd = assets.mournerRig;
    this.up = true; // on its oars
    this.low = false; // never again
    this.broke = [false, false];
    this.oar = [70, 70]; // what each will take before the old break goes again
    this.leg = new Stilts((x, z) => World.sole(x, z), { onStep: (i, f, v) => this.stamp(i, f, v) });
    this.F = null; // the fall it is in the middle of
    this.falls = 0;
    this.lying = false;
    this.bp = [this.pos[0], this.pos[1] + 0.5, this.pos[2]]; // hips, when it is down
    this.bq = Q();
    this.tips = [
      [0, 0, 0],
      [0, 0, 0],
    ]; // and where its oars trail
    this.bits = [null, null, null]; // pieces of oar lying about, and at the end the crutch
    this.even = 0; // how hard it is trying to hold its shoulders level
    this.cradle = 0; // left hand on the glass
    this.hipY = this.pos[1] + J[1][1];
    this.cane = { p: [0, 0, 0], from: [0, 0, 0], u: 1, dur: 0.4, on: true, up: 0 };
    this.ax = [0, 1, 0];
    this.kn = [null, null]; // which way its knees point, when it is down
    this.leash = [0, 0]; // and how far off its oars may trail
    this.hop = [0, 0]; // how far its hips have bounced off the ground, and how fast
    this.brace = 0; // how much the crutch is thrown out against the ground that is coming, and where
    this.braced = null;
    this.laid = 0; // how much the crutch lies on the ground beside it, and where
    this.layby = null;
    this.climb = 0; // how much it is hauling itself up the crutch, back on to its oars; and how far through that it is
    this.heave = 0;
    this.flung = 0; // to which side its balance is going: the arm it throws out goes up or down with that
    this.rowing = 0; // how much it is rowing itself along with the crutch, on the ground, and how far ahead that is: 1 set down, -1 left behind
    this.pull = 0;
    this.nail = null; // the spike, stuck in the ground here
    this.mark = null; // where the spike has made up its mind to come down
    this.stepOn = null; // the foot it is about to put on you, and where
    this.waves = [];
    this.sheets = []; // water it has kicked up
    this.dark = 0; // seconds of darkness left, once it has put out your lantern
    this.toldT = -99; // when it last told you to hush
    this.stilled = 0; // and for how long you did
    this.peace = 0; // seconds for which it has no more to say to you
    this.loud = 0;
    this.wander = null;
    this.tl = new Springs(6, 9, 0.55); // trunk leaning side and fore, jar swinging side and fore, hips hitched and turned by the walk
    this.loose = new Loose(J, [
      ...[0, 1, 2, 3, 4, 5].map(i => ({ from: MB.PEL, first: MB.SKIRT + i * 4, n: 4, hold: 0.014, wide: 1.15 })),
      { from: MB.CH, first: MB.TAIL, n: 4, hold: 0.0008, by: 1, drag: 4, wide: 1.3 },
      { from: MB.JAR, first: MB.WEEP, n: 4, hold: 0.0004, by: 1, drag: 5, grav: -10 },
      { from: MB.JAR, first: MB.WEEP + 4, n: 4, hold: 0.0004, by: 1, drag: 5, grav: -10 },
    ]);
    // hands as they were modelled: how to lay a rotation on them
    this.hand = ['L', 'R'].map(q => {
      const h = this.rigd[q];
      return {
        ...h,
        basis: qconj(qbasis(h.d, h.l, h.n)),
        grip: vsub(vmul(h.d, 0.088 * h.s), vmul(h.n, 0.03 * h.s)),
        pad: vadd(h.w, vmad(vmad(vmul(h.d, 0.202 * h.s), h.n, -0.077 * h.s), h.l, -0.015 * h.s)), // under its middle finger, when the hand lies on something
        way: vmad(vmul(h.d, 0.19 * h.s), h.n, -0.03 * h.s),
        side: q === 'L' ? 1 : -1,
      };
    });
    this.limbs = new Arms(
      this.sk,
      this.hand.map(h => [vadd(h.w, h.grip), vmul(h.l, -h.side)]),
      0.24,
    );
    this.hold = this.holdTo = 0; // where along the crutch its left hand has it, from the right one, and where the move wants it
    this.give = [0, 0, 0]; // how far its right hand stands aside so that the crutch clears its own body
    this.jar = new Jar(s);
    this.tall = 0.85;
    this.act.rim = 0.3;
    // no two alike. Who is in the jar (six people), the salt and rust on the coat, whether it was ever paid, whether the pall has lost its corner;
    // and one in four came down long before you got here, and has been sitting there holding the jar up out of the wet ever since
    const v = floor(s * 1.7) % 5;
    this.act.tint = [
      [1, 1, 1],
      [1.16, 1.02, 0.86],
      [0.84, 0.96, 1.06],
      [1.05, 1.08, 1.02],
      [0.92, 0.88, 0.86],
    ][v];
    this.hide = [...(v === 1 || v === 4 ? [MB.SHOES] : []), ...(v === 2 || v === 4 ? [MB.TAIL, MB.TAIL + 1, MB.TAIL + 2, MB.TAIL + 3] : [])];
    this.fallen = o.fallen !== undefined ? !!o.fallen : floor(s * 3.1) % 4 === 3;
    this.mind.sense = dt => this.listen(dt);
    const m = this.mind;
    this.whole = {
      stanceMax: this.stanceMax,
      mass: this.mass,
      flinch: this.flinch,
      speed: { ...this.speed },
      ring: m.o.ring,
      near: m.o.near,
      te: { ...m.te },
    };
    this.leg.place(this.pos[0], this.pos[2], this.yaw);
    if (this.fallen) this.kneel();
  }
  // found on its knees: one oar long broken, a piece of it lying about, the jar a third empty
  kneel() {
    const i = floor(this.seed) & 1,
      a = this.yaw + 2.2 + (this.seed % 1.3),
      at = (d, w) => [this.pos[0] + sin(a) * d + cos(a) * w, 0, this.pos[2] + cos(a) * d - sin(a) * w],
      p = at(1.5, -0.5),
      q = at(2.3, 0.32);
    for (const o of [p, q]) o[1] = World.height(o[0], o[2]) + 0.035;
    this.up = false;
    this.broke[i] = true;
    this.bits[i] = { a: p, b: q, a0: p.slice(), b0: q.slice(), l: vdist(p, q), t: 99 };
    this.grounded();
    this.wept = 1;
    this.maxHp = this.hp = this.ghost = 260;
    this.jar.dry = 0.7;
    this.jar.full = 0.7;
    this.r = 0.5;
    this.tall = 0.15;
    this.bp = [this.pos[0], this.pos[1] + 0.53, this.pos[2]];
    this.bq = qaxis(0, 1, 0, this.yaw);
    this.tips = [1, -1].map(sd => this.toW(sd * 0.5, 0.03, -2.6));
  }
  // what being on the ground makes of it
  grounded() {
    this.low = true;
    this.guard = this.ease = P_LOW;
    this.stanceMax = 60;
    this.mass = 1.6;
    this.flinch = 34;
    this.speed = { walk: 0.95, run: 1.7, side: 0.7, back: 0.8, accel: 5, turn: 2.6 };
    Object.assign(this.mind.o, { ring: 2.5, near: 1.2 });
    this.mind.te.bold = min(1, this.mind.te.bold + 0.35);
    this.mind.te.patient *= 0.5;
    this.mind.next = null;
  }
  // put its feet and loose parts in place
  stand() {
    super.stand();
    if (!this.leg) return;
    this.leg.place(this.pos[0], this.pos[2], this.yaw);
    this.loose.fresh = true;
    this.cane.on = false;
    this.cane.u = 1;
    this.hipY = this.pos[1] + this.sk.b[1][1];
  }
  reset() {
    Object.assign(this, {
      up: true,
      low: false,
      broke: [false, false],
      oar: [70, 70],
      bits: [null, null, null],
      F: null,
      lying: false,
      nail: null,
      dark: 0,
      even: 0,
      cradle: 0,
      tall: 0.85,
      spilt: 0,
      disv: 0,
      waves: [],
      sheets: [],
    });
    this.guard = P_MO;
    this.ease = MO_REST;
    const w = this.whole;
    if (w) {
      Object.assign(this, {
        stanceMax: w.stanceMax,
        mass: w.mass,
        flinch: w.flinch,
        speed: { ...w.speed },
        falls: 0,
        woke: 0,
        wept: 0,
        creaked: 0,
        held: 0,
        toldT: -99,
        stilled: 0,
        peace: 0,
        wander: null,
        r: 0,
      });
      Object.assign(this.mind.o, { ring: w.ring, near: w.near });
      Object.assign(this.mind.te, w.te);
    }
    this.jar.full = 1;
    this.jar.awake = this.jar.anger = this.jar.fade = 0;
    this.jar.ck.fill(0);
    super.reset();
    if (this.fallen) this.kneel();
  }
  // from its own space (+x its left, +z its front, y above the ground under it) to the world, and a place in the world to its own
  toW(x, y, z) {
    const s = sin(this.yaw),
      c = cos(this.yaw);
    return [this.pos[0] + c * x + s * z, this.pos[1] + y, this.pos[2] - s * x + c * z];
  }
  toMe(q) {
    const s = sin(this.yaw),
      c = cos(this.yaw),
      x = q[0] - this.pos[0],
      z = q[2] - this.pos[2];
    return [c * x - s * z, q[1] - this.pos[1], s * x + c * z];
  }
  voice(what, m, o) {
    const p = this.jar.p,
      say = (n, v = 1, r = 1) => Snd.play('mourner' + n, { p, v, r: r * (0.94 + 0.12 * ((this.seed * 7) % 1)), of: this.pos, ...o });
    if (what === 'notice') say('Notice');
    else if (what === 'wind') {
      say('Wind');
      Snd.play('mournerCreak', { p: this.pos, v: 0.7, r: rnd(0.85, 1.1) });
    } else if (what === 'attack') {
      if (!m.cry) say(Creature.heavy(m, o && o.i) ? 'Heavy' : 'Atk', 0.85);
    } else if (what === 'hurt') say('Hurt', 0.8);
    else if (what === 'open') say('Stagger');
    else if (what === 'die') say('Die', 1.1);
    else if (what === 'stab') say('Hurt', 1, 1.1);
  }
  // ───── each frame
  update(dt) {
    super.update(dt);
    if (this.dormant || this.gone) return;
    this.stride(dt);
    this.surge(dt);
    this.sheet(dt);
    this.drift(dt);
    this.asleep(dt);
    // the wick you lost: it comes back by itself, slowly
    if (this.dark > 0) {
      this.dark -= dt;
      const p = G.player;
      p.lampK = min(p.lampK, smooth(1.2, 0, this.dark) * 0.9);
      if (this.dark <= 0) this.dark = 0;
    }
  }
  // it is walking on oars, and you are only as tall as its shoes: you can go between them, but not through them
  stride(dt) {
    const p = G.player;
    if (!this.up || p.dead || this.dead) return;
    for (const f of this.leg.f) {
      if (f.up > 0.5) continue;
      const dx = p.pos[0] - f.p[0],
        dz = p.pos[2] - f.p[2],
        d = hyp(dx, dz),
        m = 0.13 + p.r * 0.8;
      if (d < m && d > 1e-3) {
        p.pos[0] += (dx / d) * (m - d);
        p.pos[2] += (dz / d) * (m - d);
      }
    }
  }
  // a foot has come down
  stamp(i, f, k) {
    const wet = f.p[1] < -0.01;
    if (wet) FX.splash([f.p[0], 0, f.p[2]], 0.26 + 0.2 * k, 5 + ((6 * k) | 0));
    else FX.dust(f.p, 2 + ((2 * k) | 0), 0.25 + 0.2 * k);
    Snd.play('mournerStep', { p: f.p, v: 0.35 + 0.4 * k, r: rnd(0.9, 1.08) });
    if (this.leg.wild > 0.4 || this.leg.hurry > 0.4) Snd.play('mournerCreak', { p: this.pos, v: 0.5, r: rnd(0.9, 1.2) });
    // it does not look where it treads when it is angry
    const p = G.player;
    if (this.roused && !this.dead && hyp(this.leg.v[0], this.leg.v[1]) > 0.8 && dist2(f.p, p.pos) < 0.42 && this.state !== 'attack')
      p.takeHit({ dmg: 9, kind: 'light', foe: this, parry: false, from: f.p });
  }
  // ───── getting about
  travel(dt) {
    this.mild = !this.roused; // it does not mean you any harm yet
    if (this.state === 'wary' || this.state === 'wakes') this.hushing(dt);
    if (!this.clip && !this.dead) this.around(dt);
    if (!this.up) return this.crawl(dt);
    const L = this.leg,
      w = this.want,
      e = wrapA(w.yaw - this.yaw),
      top = this.speed.turn * w.turn;
    this.w = damp(this.w, clamp(e * 3.2, -top, top), 5, dt);
    this.yaw += this.w * dt;
    const still = hyp(w.x, w.z) < 0.08 && (this.state === 'attack' || this.planted || (this.clip && this.clip.plant)),
      x0 = L.c[0],
      z0 = L.c[1];
    if (still) {
      L.halt();
      const s = sin(this.yaw),
        c = cos(this.yaw),
        W = L.o.width / 2 + this.p('wide') / 2,
        so = this.stepOn,
        home = [1, -1].map((sd, i) => {
          const q = i ? 'rf' : 'lf',
            y = this.p(q, 1);
          if (so && so.i === i) return [so.p[0], so.p[2], this.yaw, y];
          const x = sd * W + this.p(q, 0),
            z = this.p(q, 2);
          return [L.goal[0] + c * x + s * z, L.goal[1] - s * x + c * z, this.yaw, y];
        });
      L.stand(dt, this.yaw, home, lerp(0.7, 1, this.cane.on || this.nail ? 1 : 0));
    } else {
      L.go();
      L.tread(dt, this.yaw, this.w, w.x + this.push[0], w.z + this.push[1]);
    }
    L.feel(dt, this.yaw);
    const q = exp(-5 * dt);
    this.push[0] *= q;
    this.push[1] *= q;
    // the ground under it goes where its weight goes; walls and other bodies push the weight back
    const mx = L.c[0] - x0,
      mz = L.c[1] - z0,
      a = this.pos[0] + mx,
      b = this.pos[2] + mz;
    this.go2(mx, mz, dt);
    L.c[0] += this.pos[0] - a;
    L.c[1] += this.pos[2] - b;
    this.v[0] = L.v[0];
    this.v[1] = L.v[1];
    // past saving
    if (L.lost > 0.55 && !this.dead) this.comeDown(L.v[0], L.v[1]);
  }
  // go2 pushes out of walls with this.r; on its oars it has none of its own for you to bump into
  go2(mx, mz, dt) {
    const r = this.r;
    this.r = this.up ? 0.42 : 0.5;
    super.go2(mx, mz, dt);
    this.r = r;
  }
  // on the ground: it rows itself along with the crutch. Reach, plant, haul, and slide
  crawl(dt) {
    const w = this.want,
      F = this.F;
    if (F && F.on) return this.falling(dt);
    const e = wrapA(w.yaw - this.yaw),
      top = this.speed.turn * w.turn;
    this.w = damp(this.w, clamp(e * 5, -top, top), 7, dt);
    if (!this.lying) this.yaw += this.w * dt;
    const m = this.clip,
      hit = this.state === 'attack',
      k = hit || this.lying ? 1 : this.cane.on ? 1.75 : 0.25;
    this.v[0] = damp(this.v[0], w.x * k, hit ? 14 : this.cane.on ? 9 : 3.2, dt);
    this.v[1] = damp(this.v[1], w.z * k, hit ? 14 : this.cane.on ? 9 : 3.2, dt);
    this.go2((this.v[0] + this.push[0]) * dt, (this.v[1] + this.push[1]) * dt, dt);
    const q = exp(-6 * dt);
    this.push[0] *= q;
    this.push[1] *= q;
    const sp = hyp(this.v[0], this.v[1]);
    if (sp > 0.9 && random() < dt * 9) FX.splashOrDust([this.pos[0] + rnd(-0.3, 0.3), this.pos[1], this.pos[2] + rnd(-0.3, 0.3)], 0.3);
    void m;
  }
  // ───── falling, four metres
  // (dx, dz): which way it is thrown. About whatever it still stands on, starting from how it really leans just now
  comeDown(dx, dz, hard = 1) {
    if (!this.up) return;
    const L = this.leg,
      l = hyp(dx, dz) || 1,
      ok = [0, 1].filter(i => !this.broke[i]),
      on = ok.length === 2 && !L.f[L.sup].own && L.mode === 'tread' ? [L.sup] : ok,
      p = [0, 0, 0],
      h = this.sk.P[1];
    for (const i of on) for (let a = 0; a < 3; a++) p[a] += L.f[i].p[a] / on.length;
    const ox = h[0] - p[0],
      oz = h[2] - p[2],
      oh = hyp(ox, oz),
      len = hyp(oh, h[1] - p[1]),
      th = atan2(oh, h[1] - p[1]);
    this.F = {
      on: true,
      p,
      L: len,
      L0: len,
      t: oh > 0.01 ? [(ox / oh) * th, (oz / oh) * th] : [0, 0],
      v: [L.v[0] / len + (dx / l) * 0.42 * hard, L.v[1] / len + (dz / l) * 0.42 * hard],
      s: 0,
      rise: 0,
    };
    this.tips = L.f.map(f => f.p.slice());
    this.up = false;
    this.lying = true;
    this.nail = this.stepOn = null;
    this.struck = true;
    this.clip = null;
    this.stance = 0;
    if (G.token === this) G.token = null;
    if (!this.dead) this.set('fall', 9);
    this.blend.switch(8);
    this.planted = false;
    this.voice('open');
    Snd.play('mournerCreak', { p: this.pos, v: 1.1, r: 0.7 });
    const at = this.where();
    Snd.play('mournerFall', { p: at.p, v: 1.2, top: at.T });
  }
  // a moment of going over. Its knees give on the way down
  topples(F, h) {
    const m = hyp(F.t[0], F.t[1]),
      a = m > 1e-3 ? (4.1 * sin(min(m, 1.5))) / m : 0;
    for (let k = 0; k < 2; k++) {
      F.v[k] += a * F.t[k] * h;
      F.t[k] += F.v[k] * h;
    }
    F.L = lerp(F.L0, min(F.L0, 2.7), smooth(0.35, 1.3, hyp(F.t[0], F.t[1])));
  }
  // The same fall gone through beforehand: how long it will take, and where its body comes down. What is heard of it has to set out in time
  where() {
    const F = { ...this.F, t: this.F.t.slice(), v: this.F.v.slice() },
      low = this.pos[1] + 0.3 - F.p[1];
    let T = 0,
      m = 0;
    while (T < 4 && cos(m) * F.L >= low) {
      this.topples(F, 0.016);
      T += 0.016;
      m = hyp(F.t[0], F.t[1]);
    }
    const r = (sin(min(m, 1.55)) * F.L) / (m || 1);
    return { T, p: [F.p[0] + F.t[0] * r, this.pos[1], F.p[2] + F.t[1] * r] };
  }
  falling(dt) {
    const F = this.F,
      n = max(1, Math.ceil(dt / 0.008)),
      h = dt / n;
    F.s += dt;
    if (F.rise) {
      // the other way about: it is stepped like a mast. Two heaves on the crutch, a doubtful moment, and up
      const u = F.s / F.rise,
        e = 0.42 * smooth(0.12, 0.45, u) + 0.58 * smooth(0.58, 1, u),
        m = F.th0 * (1 - e) + 0.03 * sin(F.s * 9) * (1 - u);
      F.t = [F.d[0] * m, F.d[1] * m];
      if (u >= 1) return this.risen();
    } else
      for (let i = 0; i < n; i++) this.topples(F, h);
    const m = hyp(F.t[0], F.t[1]) || 1e-6;
    // its knees are the last thing to straighten on the way up
    if (F.rise) F.L = lerp(F.L0, 2.88, smooth(0.62, 1, F.s / F.rise));
    const r = sin(min(m, 1.55)) * F.L,
      x = F.p[0] + (F.t[0] / m) * r,
      z = F.p[2] + (F.t[1] / m) * r;
    this.go2(x - this.pos[0], z - this.pos[2], dt);
    // a wall in the way: the feet skid out from under it instead
    F.p[0] += this.pos[0] - x;
    F.p[2] += this.pos[2] - z;
    this.v[0] = F.v[0] * F.L;
    this.v[1] = F.v[1] * F.L;
    if (!F.rise && F.p[1] + cos(m) * F.L < this.pos[1] + 0.3) this.thud();
  }
  // and down
  thud() {
    const F = this.F,
      p = G.player,
      k = this.sk;
    F.on = false;
    this.v[0] = this.v[1] = 0;
    this.lieQ = this.bq;
    const at = [this.pos[0], this.pos[1], this.pos[2]],
      j = k.P[MB.JAR],
      body = [this.bp[0], this.bp[1], this.bp[2]];
    G.shake(0.85);
    G.kick(0.04);
    FX.splashOrDust(at, 1.7);
    for (let i = 1; i < 6; i++) FX.splashOrDust(vlerp(at, this.tips[i & 1], i / 6), 0.6);
    if (Debris.land) Debris.land(at, 3);
    this.jar.knock([rnd(-0.1, 0.1), 0.2, rnd(-0.1, 0.1)], 1.6);
    // its hips come up off the ground again, once, and its shoulders go on after the rest of it has stopped
    this.hop = [0, 1.7];
    const s = sin(this.yaw),
      c = cos(this.yaw);
    this.tl.kick(0, (s * F.v[1] - c * F.v[0]) * 2.4);
    this.tl.kick(1, (s * F.v[0] + c * F.v[1]) * 2.4);
    // whoever is underneath
    const low = q => [q[0], this.pos[1] + 0.4, q[2]];
    if (!p.dead && G.sweep(low(body), low(j), low(body), low(j), p.caps(), 0.42))
      p.takeHit({ dmg: 28, kind: 'slam', foe: this, parry: false, from: at });
    else
      for (const t of this.tips)
        if (!p.dead && G.sweep(low(body), low(t), low(body), low(t), p.caps(), 0.12))
          p.takeHit({ dmg: 12, kind: 'light', foe: this, parry: false, from: at });
    this.tall = 0.15;
    this.r = 0.5;
    if (this.dead) return this.spill();
    // the first time it is up again before you have your breath. An old break does not stand that twice
    if (!this.low && (this.falls++ > 0 || min(this.oar[0], this.oar[1]) < 24))
      this.snap(this.oar[0] < this.oar[1] ? 0 : 1, { dir: vnorm([F.v[0], 0.2, F.v[1]]) });
    this.breakOpen(this.low ? 3.1 : 2.05);
  }
  // getting back on its oars, while it still has two
  mount() {
    const T = this.tips,
      p = vlerp(T[0], T[1], 0.5),
      h = this.bp,
      ox = h[0] - p[0],
      oz = h[2] - p[2],
      oh = max(0.2, hyp(ox, oz));
    this.set('mount', 2.5);
    this.clip = null;
    this.blend.switch(5);
    this.F = {
      on: true,
      p: [p[0], World.height(p[0], p[2]), p[2]],
      L0: hyp(oh, h[1] - p[1]),
      t: [0, 0],
      v: [0, 0],
      s: 0,
      rise: 2.4,
      d: [ox / oh, oz / oh],
      th0: atan2(oh, max(0.05, h[1] - p[1])),
    };
    this.F.L = this.F.L0;
    this.F.t = [this.F.d[0] * this.F.th0, this.F.d[1] * this.F.th0];
    // the crutch stands up where it lies for the first heave; and for the second it goes half way in
    const o = this.side(ox, oz),
      s = sin(this.yaw),
      c = cos(this.yaw),
      l = hyp(o[0], o[1]),
      a = p[0] + ((c * o[0] + s * o[1]) / l) * 1.7,
      b = p[2] + ((c * o[1] - s * o[0]) / l) * 1.7;
    this.F.foot = [this.cane.p.slice(), [a, World.height(a, b), b]];
    this.heave = 0;
    Snd.play('mournerCreak', { p: this.pos, v: 1, r: 0.8 });
  }
  // which side of itself to put the crutch down on when it is going, or lying, that way: to its right or in front, never behind its left arm
  side(x, z) {
    const s = sin(this.yaw),
      c = cos(this.yaw),
      l = hyp(x, z) || 1,
      a = (c * x - s * z) / l,
      b = (s * x + c * z) / l;
    return [0.9 * a - 0.45 * (1 - max(0, a)), 0.9 * b + 0.6 * max(0, a)];
  }
  risen() {
    const F = this.F;
    this.F = null;
    this.up = true;
    this.lying = false;
    this.r = 0;
    this.tall = 0.85;
    this.leg.place(F.p[0], F.p[2], this.yaw);
    this.leg.f.forEach((f, i) => (f.p = this.tips[i].slice()));
    this.leg.v = [rnd(-0.3, 0.3), rnd(-0.3, 0.3)];
    this.pos[0] = F.p[0];
    this.pos[2] = F.p[2];
    this.hipY = F.p[1] + F.L;
    this.mind.cool = 0.3;
    this.ready(6);
  }
  // an oar goes at the old break
  snap(i, h) {
    const k = this.sk,
      sd = i ? -1 : 1,
      sh = i ? MB.SHR : MB.SHL,
      tip = k.P[sh + 1].slice(),
      top = k.attach(sh, [sd * 0.205, 1.2, 0]),
      kick = vadd(vmul(h.dir, 2.6), [rnd(-0.5, 0.5), 1.6, rnd(-0.5, 0.5)]);
    this.broke[i] = true;
    // two points and the stick between them
    this.bits[i] = { a: tip, b: top, a0: vmad(tip, kick, -1 / 60), b0: vmad(top, vmul(kick, 0.4), -1 / 60), l: vdist(tip, top), t: 0 };
    FX.sparks(top, 10, h.dir, [1.4, 1.1, 0.7], 4);
    if (Debris.throwChips) Debris.throwChips(top, h.dir, 'wood', 16, [0.55, 0.42, 0.24]);
    FX.dust(top, 6, 0.4, [0.12, 0.1, 0.07]);
    Snd.play('mournerBreak', { p: top, v: 1.2 });
    G.hitstop(0.13);
    G.shake(0.6);
    G.slowmo(0.4, 0.5);
    this.grounded();
    Bus.emit('mourner', { what: 'broken', foe: this });
    // toward the side that has gone, as the blow helps it
    if (!this.up) return;
    const s = sin(this.yaw),
      c = cos(this.yaw);
    this.comeDown(c * sd + h.dir[0] * 0.9, -s * sd + h.dir[2] * 0.9, 1.5);
  }
  // it lets go of the crutch
  letGo() {
    if (this.bits[2]) return;
    const a = this.sk.P[MB.POLE].slice(),
      b = vmad(a, this.ax, 3.4),
      v = [rnd(-0.2, 0.2) - cos(this.yaw) * 0.9, 0.2, rnd(-0.2, 0.2) + sin(this.yaw) * 0.9];
    this.bits[2] = { a, b, a0: vmad(a, v, -0.2 / 60), b0: vmad(b, v, -1 / 60), l: 3.4, t: 0 };
  }
  // pieces of oar: fall, clatter, float
  drift(dt) {
    for (const q of this.bits) {
      if (!q) continue;
      const n = 2,
        h = min(dt, 0.033) / n;
      q.t += dt;
      if (q.t > 6 && !q.moved) continue;
      q.moved = q.t < 6;
      for (let s = 0; s < n; s++) {
        for (const [A, B] of [
          [q.a, q.a0],
          [q.b, q.b0],
        ]) {
          const g = max(World.height(A[0], A[2]), -0.03) + 0.035,
            v = vsub(A, B),
            on = A[1] < g + 0.01;
          vcopy(B, A);
          const f = on ? 0.86 : 0.998;
          A[0] += v[0] * f;
          A[1] += v[1] * 0.998 - 9.8 * h * h;
          A[2] += v[2] * f;
          if (A[1] < g) {
            A[1] = g;
            if (v[1] < -0.02) {
              B[1] = g + v[1] * 0.3;
              Snd.play('hitWood', { p: A, v: min(0.7, -v[1] * 9), r: 0.8 });
              FX.splashOrDust(A, 0.25);
            }
          }
        }
        const d = vsub(q.b, q.a),
          L = vlen(d) || 1,
          e = ((L - q.l) / L) * 0.5;
        for (let k = 0; k < 3; k++) {
          q.a[k] += d[k] * e;
          q.b[k] -= d[k] * e;
        }
      }
    }
  }
  // ───── blows
  attack(dt) {
    const m = this.clip;
    super.attack(dt);
    if (this.state !== 'attack' || this.clip !== m) return; // it has gone on to something else
    const t = this.ct,
      w = this.want,
      p = G.player,
      d = dist2(this.pos, p.pos);
    // which blow of the move this is about
    let i = 0;
    while (i + 1 < m.hit.length && t > (m.nail ? m.nail[i][1] : m.hit[i][1])) i++;
    if (m.aim && t < m.hit[i][0] - 0.1) {
      // the spike makes up its mind a moment before it falls, and not after
      const [a, b] = m.aim[i],
        r = clamp(d, a, b),
        y = this.yaw + clamp(wrapA(yawOf(this.pos, p.pos) - this.yaw), -0.4, 0.4),
        q = this.mark || (this.mark = [0, 0, 0]),
        k = this.markI === i ? 1 - exp(-12 * dt) : 1;
      q[0] = lerp(q[0], this.pos[0] + sin(y) * r, k);
      q[2] = lerp(q[2], this.pos[2] + cos(y) * r, k);
      q[1] = World.height(q[0], q[2]);
      this.markI = i;
      // drops run off the spike and fall where it is going to
      if (this.up && t > m.hit[i][0] * 0.45 && random() < dt * 16) {
        const P = this.sk.P[MB.POLE];
        if (P[1] > this.pos[1] + 1.2)
          FX.add({
            p: [lerp(P[0], q[0], 0.85), P[1], lerp(P[2], q[2], 0.85)],
            v: [0, -1, 0],
            t: 2,
            s: 0.013,
            st: 0.3,
            c: [0.5, 0.95, 0.9],
            l: 0.7,
            g: -9,
            fl: q[1] + 0.02,
          });
        if (random() < 0.4) R.splash(q[0], q[2], 0.16, -0.04);
      }
    }
    if (m.nail) {
      const n = m.nail[i];
      if (t >= n[0] && t <= n[1]) {
        if (!this.nail) {
          this.nail = [this.mark[0], World.height(this.mark[0], this.mark[2]) - 0.05, this.mark[2]];
          this.pierce(this.nail, m, i);
        }
      } else this.nail = null;
    }
    const go = m.walk || m.slide;
    if (go)
      for (const [a, b, v] of go)
        if (t >= a && t < b) {
          const near = m.slide ? 0.7 : 1.4,
            k = v < 0 ? v : v * sat((d - near) / 0.8);
          w.x = sin(this.yaw) * k;
          w.z = cos(this.yaw) * k;
        }
    this.leg.quick = m.kick ? 34 : 16;
    if (m.kick) {
      // heard from when the oar comes off the ground, loudest as the water flies
      if (t > this.peak) this.at(0, 'rows', () => Snd.play('mournerRow', { p: this.leg.f[m.foot].p, v: 1, top: m.kick - t, of: this.pos }));
      this.at(m.kick, 'row', () => {
        // what the blade throws: a low sheet of it, straight out, as wide as a door
        const q = this.leg.f[m.foot].p,
          s = sin(this.yaw),
          c = cos(this.yaw);
        this.sheets.push({
          x: q[0],
          z: q[2],
          yaw: clamp(wrapA(yawOf(q, p.pos) - this.yaw), -0.3, 0.3) + this.yaw,
          r: 0.5,
          hit: 0,
          wet: World.height(q[0] + s * 1.5, q[2] + c * 1.5) < -0.01,
        });
        FX.splashOrDust(q, 1.4);
        G.shake(0.25);
        // and that is all its weight on one oar
        this.leg.shove(s * 0.35, c * 0.35, -1);
        this.unsteady = 1.4;
      });
    } else if (m.foot !== undefined) {
      // over you, then where you were
      const j = m.foot,
        up = this.p(j ? 'rf' : 'lf', 1);
      if (!this.stepOn && up > 0.05 && t < m.hit[0][0]) this.stepOn = { i: j, p: this.leg.f[j].p.slice() };
      if (this.stepOn && t < m.hit[0][0] - 0.12) {
        const f = this.toMe(p.pos),
          r = hyp(f[0], f[2]),
          k = min(1, 1.35 / max(r, 0.01)),
          q = this.toW(f[0] * k, 0, max(-0.4, f[2] * k)),
          e = 1 - exp(-7 * dt);
        this.stepOn.p[0] = lerp(this.stepOn.p[0], q[0], e);
        this.stepOn.p[2] = lerp(this.stepOn.p[2], q[2], e);
      }
      this.at(m.hit[0][0] + 0.03, 'tread', () => {
        const f = this.leg.f[j].p;
        FX.splashOrDust(f, 1.1);
        G.shake(0.3);
        Snd.play('mournerStilt', { p: f, v: 1 });
      });
      if (t > m.hit[0][1] + 0.35) this.stepOn = null;
    }
    // a great swing carries it round with it, and that is when it can be tipped
    if (m.spin)
      this.at(m.hit[0][0], 'spin', () => {
        const s = sin(this.yaw),
          c = cos(this.yaw);
        this.leg.shove(c * m.spin * 0.5, -s * m.spin * 0.5, -1);
        this.unsteady = 1.3;
      });
    if (m.cry) {
      this.jar.say = t > m.cry - 0.1 && t < m.cry + 0.85 ? 1 : t > m.cry - 0.5 ? 0.12 : 0;
      this.at(m.cry, 'cry', () => this.wail());
    }
    if (m.flail && this.low) this.lash = { i: this.broke[0] ? 1 : 0, k: m.flail(t) };
  }
  perform(name, o) {
    // it has two feet, and uses whichever is nearer you
    if (name === 'tread' && this.toMe(G.player.pos)[0] < 0) name = 'treadR';
    if (name === 'wash' && random() < 0.5) name = 'backwash';
    if (name === 'row' && random() < 0.5) name = 'rowR';
    this.mark = this.nail = this.stepOn = this.lash = null;
    this.jar.say = 0;
    this.planted = false;
    super.perform(name, o);
  }
  ready(w) {
    this.mark = this.nail = this.stepOn = this.lash = null;
    this.jar.say = 0;
    super.ready(w);
  }
  // the spike goes in
  pierce(q, m, i) {
    const big = (Array.isArray(m.kind) ? m.kind[i] : m.kind) !== 'light';
    FX.splashOrDust(q, big ? 0.95 : 0.5);
    G.shake(big ? 0.34 : 0.16);
    Snd.play('mournerStab', { p: q, v: big ? 1 : 0.6, r: rnd(0.93, 1.07) });
    if (big && Debris.land) Debris.land(q, 0.8);
    vcopy(this.cane.p, q);
    this.cane.on = true;
    this.cane.u = 1;
  }
  weapon(m, i) {
    const k = this.sk,
      P = k.P;
    if (m.cry) return null;
    if (m.hand) return [P[MB.HNL], k.attach(MB.HNL, this.hand[0].tip), 0.24];
    if (m.foot !== undefined) {
      const j = m.foot ? MB.OAR : MB.OAL;
      return [P[j], vlerp(P[j], P[j - 1], 0.4), 0.24];
    }
    if (m.flail) {
      const j = (this.lash && this.lash.i ? MB.THR : MB.THL) + 1,
        a = P[j],
        b = P[j + 1];
      return [vlerp(a, b, 0.25), this.broke[j === MB.SHL ? 0 : 1] ? vlerp(a, b, 0.5) : b, 0.15];
    }
    const t = P[MB.POLE],
      a = this.ax;
    if (m.sweep) return [vmad(t, a, 0.05), vmad(t, a, m.short ? 1.3 : 2.1), 0.13];
    if (m.long) return [t, vmad(t, a, 2.3), 0.16];
    return [t, vmad(t, a, 1.1), 0.17];
  }
  onLanded(m) {
    if (!m.snuff) return;
    // two wet fingers, and it is dark
    this.dark = 4.6;
    const f = G.player.body.flame;
    Snd.play('mournerSnuff', { p: f });
    FX.flash(f, 0.8, [0.5, 1.2, 1.1], 0.25);
    for (let i = 0; i < 8; i++)
      FX.add({
        p: f,
        v: [rnd(-0.3, 0.3), rnd(0.4, 1), rnd(-0.3, 0.3)],
        t: 1,
        s: 0.05,
        s1: 0.3,
        c: [0.05, 0.07, 0.07],
        a: 0.4,
        l: rnd(0.6, 1.3),
        d: 2,
      });
  }
  // the pose bent to this one time: the spike goes where it decided to, the fall reaches as far as it has to
  over(P, dt) {
    const m = this.clip,
      at = (n, i = 0) => MOURN.G[n].o + i;
    this.holdTo = P[at('gap')];
    if (!m || this.state !== 'attack') return;
    const t = this.ct;
    if (m.aim && this.mark) {
      let i = 0;
      while (i + 1 < m.hit.length && t > m.nail[i][1]) i++;
      const h = m.hit[i][0],
        k = smooth(h - 0.14, h - 0.01, t) * (1 - smooth(m.nail[i][1], m.nail[i][1] + 0.2, t)),
        q = this.toMe(this.mark);
      P[at('tip')] = lerp(P[at('tip')], q[0], k);
      P[at('tip', 2)] = lerp(P[at('tip', 2)], q[2], k);
      if (m.long) {
        // how far it leans out is how far away you are
        const z = at('hip', 2);
        if (P[z] > 0) P[z] *= clamp(hyp(q[0], q[2]) / 4.2, 0.45, 1.08);
      }
    }
    // it leans out over you as far as you are away
    if (m.snuff)
      P[at('hip', 2)] +=
        clamp(dist2(this.pos, G.player.pos) - 1.35, 0, 1) *
        smooth(m.hit[0][0] - 0.22, m.hit[0][0], t) *
        (1 - smooth(m.hit[0][1] + 0.2, m.hit[0][1] + 0.8, t));
    // once it has let go nothing drags behind
    let fast = 0;
    for (const h of m.hit) fast = max(fast, smooth(h[0] - 0.16, h[0] - 0.08, t) * (1 - smooth(h[1], h[1] + 0.12, t)));
    for (const n of ['tip', 'rh', 'lh', 'lf', 'rf', 'hip', 'ch', 'hipR']) {
      const g = MOURN.G[n];
      this.lag.tune(g.o, g.o + g.k, lerp(this.own[n][0], n === 'tip' ? 90 : 46, fast), lerp(this.own[n][1], 0.9, fast));
    }
    const v = this.vary,
      u = smooth(0, this.peak * 0.7, t) * (1 - smooth(this.release - 0.02, m.hit[0][0], t)),
      sh = this.strain;
    // no two alike: the wind-up wanders, and shakes if it is held
    P[at('ch')] += (v[0] * 0.05 + sh * 0.02 * sin(t * 90 + this.sway.t * 41)) * u;
    P[at('ch', 1)] += v[1] * 0.09 * u;
    P[at('ch', 2)] += v[2] * 0.08 * u;
    P[at('rh')] += v[3] * 0.05 * u;
    P[at('rh', 1)] += (v[4] * 0.06 + sh * 0.05) * u;
    P[at('tip')] += v[5] * 0.22 * u;
    P[at('tip', 1)] += (v[6] * 0.16 + sh * 0.12) * u;
    P[at('jar', 1)] += v[7] * 0.2 * u;
  }
  // awake: a ring of old sea goes out from under it
  wail() {
    const q = this.pos,
      j = this.jar;
    this.waves.push({ i: FX.ring(q[0], q[2], 1.2), r: 0.6, x: q[0], z: q[2], hit: 0 });
    j.stir = 1.4;
    FX.dome(vadd(j.p, [0, 0.28, 0]), 2.4, [1.5, 0.25, 0.15], 0.5);
    FX.dome([q[0], q[1] + 0.3, q[2]], 3.4, [0.5, 0.9, 0.85], 0.5);
    FX.splashOrDust(q, 1.8);
    G.shake(0.55);
    Snd.play('mournerCry', { p: j.p, v: 1.2 });
    // it hurts the one who carries it more than anybody
    if (this.up) this.unsteady = 1.8;
  }
  // what the oar has thrown, on its way
  sheet(dt) {
    const p = G.player;
    for (const w of this.sheets) {
      const v = lerp(11, 5, w.r / 6.6);
      w.r += v * dt;
      const s = sin(w.yaw),
        c = cos(w.yaw),
        wide = 0.3 + w.r * 0.17,
        low = 1 - w.r / 7;
      for (let i = 0; i < 5; i++)
        if (random() < dt * 60 * FX.q) {
          const u = rnd(-1, 1),
            q = [w.x + s * w.r + c * u * wide, 0, w.z + c * w.r - s * u * wide],
            gy = World.height(q[0], q[2]);
          q[1] = max(gy, 0) + rnd(0.05, 0.3);
          if (gy < -0.01) {
            FX.add({
              p: q,
              v: [s * v * 0.75 + c * u, rnd(1, 3.4) * low + 0.4, c * v * 0.75 - s * u],
              t: random() < 0.6 ? 3 : 8,
              s: rnd(0.02, 0.07),
              c: [0.3, 0.42, 0.42],
              l: rnd(0.35, 0.8),
              g: -9,
              d: 0.8,
              st: 0.12,
              fl: 0.01,
            });
            if (random() < 0.3) R.splash(q[0], q[2], 0.35, -0.12 * low);
          } else
            FX.add({
              p: q,
              v: [s * v * 0.6 + c * u, rnd(0.4, 1.6) * low, c * v * 0.6 - s * u],
              t: 1,
              s: rnd(0.1, 0.2),
              s1: rnd(0.5, 0.9),
              c: [0.13, 0.14, 0.13],
              a: 0.34 * low,
              l: rnd(0.5, 1.1),
              g: -0.6,
              d: 3,
            });
        }
      const dx = p.pos[0] - w.x,
        dz = p.pos[2] - w.z,
        f = s * dx + c * dz,
        a = c * dx - s * dz;
      if (!w.hit && !p.dead && w.r > 1.1 && abs(f - w.r) < 0.45 && abs(a) < wide + p.r * 0.7) {
        w.hit = 1;
        p.takeHit({ dmg: 11, kind: 'light', foe: this, parry: false, from: [w.x, 0, w.z] });
      }
    }
    if (this.sheets.length) this.sheets = this.sheets.filter(w => w.r < 6.4);
  }
  surge(dt) {
    const p = G.player,
      A = R.rings;
    for (const w of this.waves) {
      w.r += dt * 7.6;
      A[w.i + 2] = w.r;
      A[w.i + 3] = 1.2 * max(0, 1 - w.r / 9);
      const d = hyp(p.pos[0] - w.x, p.pos[2] - w.z);
      if (!w.hit && !p.dead && abs(d - w.r) < 0.4 && w.r < 7.5 && abs(p.pos[1] - this.pos[1]) < 1.7) {
        w.hit = 1;
        p.takeHit({ dmg: 16, kind: 'heavy', foe: this, parry: false, from: [w.x, 0, w.z] });
      }
    }
    if (this.waves.length) this.waves = this.waves.filter(w => w.r < 9);
  }
  // ───── being hurt
  hurt(d, poise, h) {
    if (this.dormant || this.dead) return 'none';
    poise = poise || 0;
    if (this.state === 'spit') return 'flesh'; // run through: what that costs it is told by onStab and onBurn
    const part = h.part,
      i = part === 'oarL' ? 0 : part === 'oarR' ? 1 : -1,
      loose = this.up && (!this.cane.on || this.unsteady > 0) ? 1 : 0; // on two points, or none
    let kind = 'flesh';
    if (i >= 0) {
      // wood. It hardly feels it; but it is standing on it
      kind = 'wood';
      FX.sparks(h.p, h.heavy ? 12 : 7, vmul(h.dir, -1), [1.1, 0.85, 0.5], 4);
      if (Debris.throwChips) Debris.throwChips(h.p, h.dir, 'wood', h.heavy ? 9 : 5, [0.5, 0.4, 0.26]);
      if (this.up) {
        const k = h.heavy ? 1.7 : 1;
        this.oar[i] -= d;
        this.leg.shove(h.dir[0] * 0.26 * k * (1 + loose), h.dir[2] * 0.26 * k * (1 + loose), i, h.dir[0] * 0.13 * k, h.dir[2] * 0.13 * k);
        d *= 0.3;
        poise *= 1 + 0.7 * loose;
        if (this.oar[i] <= 22 && !(this.creaked & (1 << i))) {
          this.creaked |= 1 << i;
          Snd.play('mournerCreak', { p: h.p, v: 1.2, r: 0.75 });
        }
      } else d *= 0.4;
    } else if (part === 'jar') {
      kind = 'glass';
      d *= 1.35;
      this.jar.crack(h.p, h.heavy ? 1.3 : 0.8);
      Snd.play('mournerCrack', { p: h.p, v: h.heavy ? 1.1 : 0.8, r: rnd(0.92, 1.1) });
      FX.sparks(h.p, 10, vmul(h.dir, -1), [1.6, 2.6, 2.5], 4);
      this.leak = 1;
    } else {
      this.jar.knock(qrot(qconj(this.jar.q), vmul(h.dir, 0.12)), h.heavy ? 1.1 : 0.6);
      if (this.up) this.leg.shove(h.dir[0] * 0.3, h.dir[2] * 0.3, -1);
    }
    const was = this.dead;
    super.hurt(d, poise, h);
    this.jar.full = max(0.05, (this.hp / this.maxHp) * (this.jar.dry || 1));
    // some of the sea goes home with every blow
    this.shed(h.heavy ? 14 : 7, part === 'jar' ? h.p : null);
    if (!was && !this.dead && i >= 0 && this.up && this.oar[i] <= 0) this.snap(i, h);
    return kind === 'flesh' ? 'flesh' : 'metal';
  }
  bleed(h) {
    if (h.part === 'oarL' || h.part === 'oarR' || h.part === 'jar') return;
    super.bleed(h);
  }
  // thrown off balance rather than back
  shove(h, f) {
    if (!this.sk || !h.p) return;
    if (!this.up) {
      const k = (f * 1.7) / this.mass;
      this.push[0] += h.dir[0] * k;
      this.push[1] += h.dir[2] * k;
    }
    const y = (h.p[1] - this.pos[1]) / 3.5;
    this.add.kick(MOURN.at('ch'), -2.2 * f * (this.up ? y : 1));
    this.add.kick(MOURN.at('ch', 1), rnd(-2, 2) * f);
    this.add.kick(MOURN.at('ch', 2), rnd(-1.6, 1.6) * f);
    this.add.kick(MOURN.at('lh', 1), 1.6 * f);
    this.add.kick(MOURN.at('jar'), rnd(-0.6, 0.6) * f);
  }
  onShove(o) {
    if (this.up && !this.dead && !this.dormant) {
      if (!this.roused) this.rouse(true);
      this.leg.shove(o.dir[0] * 1.1, o.dir[2] * 1.1, -1);
      this.stance += 34;
      if (this.stance >= this.stanceMax) this.comeDown(o.dir[0], o.dir[2]);
      return;
    }
    super.onShove(o);
  }
  onHook(h) {
    // the anchor round an oar: that is how you fell one of these
    if (this.up && !this.dead && !this.dormant) {
      if (!this.roused) this.rouse(true);
      const d = dirY(yawOf(this.pos, G.player.pos));
      this.leg.shove(d[0] * 1.5, d[2] * 1.5, random() < 0.5 ? 0 : 1, d[0] * 0.4, d[2] * 0.4);
      this.stance += 40;
      if (this.stance >= this.stanceMax || !this.cane.on) this.comeDown(d[0], d[2]);
      return 'slip';
    }
    return super.onHook(h);
  }
  breakOpen(t) {
    // broken on its oars it does not kneel: it comes down
    if (this.up) {
      const d = dirY(yawOf(G.player.pos, this.pos));
      this.comeDown(d[0] + rnd(-0.6, 0.6), d[2] + rnd(-0.6, 0.6));
      G.stanceBroken(this);
      return;
    }
    super.breakOpen(t);
  }
  parried() {
    this.mind.tell('parried');
    this.nail = null;
    const d = dirY(yawOf(G.player.pos, this.pos)),
      s = random() < 0.5 ? 1 : -1;
    if (this.up) {
      this.comeDown(d[0] * 0.4 + d[2] * s, d[2] * 0.4 - d[0] * s, 1.3);
      G.stanceBroken(this);
    } else super.breakOpen(this.stagger);
  }
  // it bows as it is run through, and its glass comes down in front of it. On its knees it is turned to face him; on its back it is not
  get coup() {
    return this.lying ? { by: 'ripoD', far: 1.05, still: 1 } : { by: 'ripo', far: 1.3, near: 0.55 };
  }
  // how far from its hips the hero must stand to have the blade in its heart, whichever side of it he is on
  get ripR() {
    if (!this.sk || this.up) return 1.5;
    const h = this.core(),
      p = G.player.pos,
      x = p[0] - this.pos[0],
      z = p[2] - this.pos[2],
      l = hyp(x, z) || 1,
      a = h[0] - this.pos[0],
      b = h[2] - this.pos[2],
      k = (a * x + b * z) / l;
    return max(0.6, k + sqrt(max(0, 1.75 * 1.75 - (a * a + b * b - k * k))));
  }
  set ripR(v) {}
  onRiposte(p) {
    super.onRiposte(p);
    if (this.lying) this.about = null; // it is not going to turn round for him
  }
  onStab() {
    this.jar.knock([0, 0.2, 0.1], 1.4);
    this.voice('stab');
    this.shed(12);
  }
  onBurn(p, d) {
    super.onBurn(p, d);
    this.jar.full = max(0.05, (this.hp / this.maxHp) * (this.jar.dry || 1));
    this.jar.stir = 1.4;
    this.shed(30);
  }
  // hit, open, spit, and what is its own: fall, mount, gather
  other(dt, S) {
    if (S === 'fall') return;
    if (S === 'mount') {
      this.want.yaw = this.yaw;
      return;
    }
    if (S === 'open') {
      if (this.st > this.dur) {
        this.mind.cool = 0.4;
        this.open = 0;
        if (this.low) this.gather();
        else this.mount();
      }
      return;
    }
    if (S === 'gather') {
      this.want.yaw = yawOf(this.pos, G.player.pos);
      this.want.turn = smooth(0.5, 1.1, this.st);
      if (this.st > 0.45) this.lying = false;
      if (this.st > this.dur) this.ready(8);
      return;
    }
    if (S === 'spit') {
      this.brought();
      if (this.diePend && this.st > this.pulled) this.die();
      else if (this.st > 1.75) {
        this.diePend = false;
        this.stance = 0;
        if (this.low) this.gather();
        else this.mount();
      }
      return;
    }
    super.other(dt, S);
  }
  // it draws its shoes up out of the wet, too late, and then it remembers you
  gather() {
    this.set('gather', this.wept ? 0.8 : 1.5);
    if (this.moves.shoes && !this.wept) this.play(this.moves.shoes, 7);
    this.wept = 1;
  }
  // ───── the sea leaving
  shed(n, from) {
    n = (n * FX.q) | 0;
    const j = this.jar;
    for (let i = 0; i < n; i++) {
      const p = from && i % 3 ? from : j.at(rnd(TAU), rnd(0.05, 0.42), 0.01);
      FX.add({
        p,
        v: [rnd(-0.7, 0.7), rnd(-0.8, 0.6), rnd(-0.7, 0.7)],
        t: i % 4 ? 3 : 8,
        s: rnd(0.008, 0.026),
        c: [0.16, 0.6, 0.56],
        l: rnd(1.2, 2.6),
        g: 3.4,
        d: 0.7,
        sw: 1.2,
        st: 0.16,
      });
    }
  }
  drip(dt) {
    // a cracked jar leaks upward, in a thread
    const J = this.jar;
    if (this.spilt || !J.nc) return;
    this.lk = (this.lk || 0) + dt * (9 + 8 * min(4, J.nc)) * (0.35 + 0.65 * J.level) * FX.q;
    while (this.lk > 1) {
      this.lk -= 1;
      const i = floor(rnd(min(4, J.nc))) * 4,
        q = J.at(J.ck[i] + rnd(-0.05, 0.05), J.ck[i + 1] + rnd(0.01), 0.008);
      FX.add({
        p: q,
        v: [rnd(-0.05, 0.05), rnd(0.35, 0.6), rnd(-0.05, 0.05)],
        t: random() < 0.7 ? 2 : 3,
        s: rnd(0.005, 0.011),
        c: [0.2, 0.72, 0.66],
        l: rnd(1.4, 2.2),
        g: 2.4,
        d: 0.25,
        st: 0.14,
        sw: 0.35,
      });
    }
  }
  // ───── whoever is in the jar
  asleep(dt) {
    const J = this.jar,
      p = G.player,
      f = this.hp / this.maxHp;
    this.unsteady = max(0, (this.unsteady || 0) - dt);
    this.drip(dt);
    // where the player is, for eyes that may open
    const l = qrot(qconj(J.q), vsub([p.pos[0], p.pos[1] + 1.4, p.pos[2]], J.p));
    J.gaze[0] = damp(J.gaze[0], clamp(atan2(l[0], l[2]) * 0.8, -1, 1), 3, dt);
    J.gaze[1] = damp(J.gaze[1], clamp(atan2(l[1], hyp(l[0], l[2])), -1, 1), 3, dt);
    if (f < 0.4 && !this.woke && !this.dead && this.state === 'fight') {
      this.woke = 1;
      this.wakes();
    }
    if (this.woke && !this.dead) {
      J.awake = min(1, J.awake + dt * 0.9);
      J.anger = min(1, J.anger + dt * 0.45);
    }
    const a = J.anger;
    J.glow = [lerp(0.13, 0.62, a), lerp(0.55, 0.13, a), lerp(0.5, 0.09, a)];
    if (this.spilt) J.fade = min(1, J.fade + dt * 1.6);
  }
  // from here on it is not the bearer you are fighting
  wakes() {
    const e = this.mind.te;
    e.tempo *= 1.22;
    e.bold = min(1, e.bold + 0.25);
    e.patient *= 0.5;
    this.stance = 0;
    Snd.play('mournerWake', { p: this.jar.p, v: 1.1 });
    this.set('wakes', 1.9);
    this.play(this.moves[this.low ? 'hushLow' : 'hush'], 8);
    Bus.emit('mourner', { what: 'awake', foe: this });
  }
  // ───── dying
  die(h) {
    if (this.dead) return;
    const up = this.up;
    super.die(h);
    this.jar.full = 0.05;
    this.nail = this.stepOn = this.lash = null;
    if (up) {
      const d = h && h.dir ? h.dir : dirY(yawOf(G.player.pos, this.pos));
      this.comeDown(d[0], d[2], 1.4);
    } else {
      // it gets up on its knees the way it lies, away from its oars
      if (this.lying) this.yaw = yawOf(vlerp(this.tips[0], this.tips[1], 0.5), this.bp);
      this.lying = false;
      this.guard = this.ease = P_LOW;
      this.play(this.moves.offer, 6);
      this.letGo();
    }
    this.jar.awake = 1;
  }
  dying(dt) {
    this.deadT += dt;
    const t = this.deadT,
      J = this.jar;
    if (this.F && this.F.on) return;
    if (!this.spilt) {
      // it holds the jar up to the sea, as high as it can reach
      if (this.clip) {
        if (t > 1.0 && !this.ev.a) {
          this.ev.a = 1;
          J.crack(J.at(0.4, 0.4), 1.6);
          Snd.play('mournerCrack', { p: J.p, v: 1 });
        }
        if (t > 1.35 && !this.ev.b) {
          this.ev.b = 1;
          J.crack(J.at(-0.7, 0.25), 1.8);
          Snd.play('mournerCrack', { p: J.p, v: 1.1, r: 0.9 });
        }
        if (t > 1.95) {
          this.spill();
          this.play(this.moves.empty, 9);
        }
      } else this.spill();
      return;
    }
    const u = (this.spilt += dt);
    this.disv = smooth(1.3, 3.8, u);
    if (random() < dt * 60 && this.disv > 0 && this.disv < 0.95) FX.dissolve(this.sk.P[3], 0.6, 2);
    if (u < 2.4) {
      // up it goes
      const q = this.gone0;
      for (let i = 0; i < 2; i++)
        if (random() < dt * 90 * FX.q)
          FX.add({
            p: [q[0] + rnd(-0.12, 0.12), q[1] + u * 3.2 + rnd(-0.4, 0.8), q[2] + rnd(-0.12, 0.12)],
            v: [rnd(-0.15, 0.15), rnd(2.4, 4), rnd(-0.15, 0.15)],
            t: random() < 0.5 ? 3 : 8,
            s: rnd(0.012, 0.045),
            c: [0.22, 0.8, 0.74],
            l: rnd(1, 2),
            g: 2,
            d: 0.4,
            sw: 1.6,
            st: 0.1,
          });
    }
    if (u > 4) this.gone = true;
  }
  // the glass goes, and the old sea goes up to the rest of it, and takes the sleeper along
  spill() {
    const J = this.jar,
      q = vadd(J.p, qrot(J.q, [0, 0.28, 0]));
    this.spilt = 1e-3;
    this.gone0 = q;
    Snd.play('mournerSpill', { p: q, v: 1.3 });
    G.shake(0.35);
    G.slowmo(0.35, 0.6);
    FX.flash(q, 2.6, [0.6, 2.2, 2.0], 0.4);
    FX.dome(q, 1.8, [0.4, 1.4, 1.3], 0.5);
    FX.column([q[0], 0, q[2]], 0.24, 40, [0.16, 0.62, 0.58], 2.4);
    G.light(q, [0.8, 3.2, 3.0], 9, 1.2);
    if (Debris.throwChips) Debris.throwChips(q, [0, 0.4, 0], 'glass', 22, [0.5, 0.75, 0.72]);
    FX.sparks(q, 26, [0, 0.6, 0], [1.4, 2.6, 2.5], 5);
    this.shed(60);
    Bus.emit('mourner', { what: 'spilt', foe: this });
  }
  // ───── nobody about: it goes on looking for the tide
  calm(dt) {
    const w = this.want,
      W = this.wander || (this.wander = { t: 0, do: 'rest', to: null, n: 0 });
    this.planted = false;
    w.x = w.z = 0;
    W.t -= dt;
    if (this.clip) {
      // in the middle of some small thing
      this.planted = true;
      if (this.ct >= this.clip.dur) {
        this.clip = null;
        this.blend.switch(5);
      }
      return;
    }
    if (W.t < 0) {
      const r = random();
      if (W.do !== 'walk' && r < (this.low ? 0.18 : 0.62)) {
        const a = rnd(TAU),
          d = rnd(1.5, 4.5);
        W.do = 'walk';
        W.to = [this.home.x + sin(a) * d, 0, this.home.z + cos(a) * d];
        W.t = 9;
      } else {
        W.do = 'rest';
        W.t = rnd(2.5, 6);
        const k = pick(this.low ? ['lull', 'lull', 'shoes'] : ['sound', 'sound', 'wipe', 'rock', 'hem']);
        if (k !== W.last || random() < 0.3) this.play(this.moves[k], 5);
        W.last = k;
      }
      if (random() < 0.35) this.jar.stir = max(this.jar.stir, 0.3);
      if (random() < 0.5) Snd.play('mournerSleep', { p: this.jar.p, v: 0.6 });
      else Snd.play('mournerIdle', { p: this.pos, v: 0.6 });
    }
    if (W.do === 'walk' && W.to) {
      const d = dist2(W.to, this.pos),
        a = yawOf(this.pos, W.to);
      w.yaw = a;
      w.turn = 0.5;
      const k = this.speed.walk * 0.72 * sat(d) * (1 - 0.7 * sat(abs(wrapA(a - this.yaw)) - 0.4));
      w.x = sin(a) * k;
      w.z = cos(a) * k;
      if (d < 0.5 || this.stuck > 0.5) W.t = min(W.t, 0);
    } else this.planted = true;
  }
  // something is there: what it does about you is Creature's business; how it looks while it does it is ours
  told() {
    return G.time - this.toldT < 45;
  }
  // it pinches the snuff off your wick, and the lantern burns as it did when it was new
  trim() {
    const p = G.player,
      f = p.body.flame;
    if (p.dead || vdist(this.sk.attach(MB.HNL, this.hand[0].tip), f) > 0.7) return;
    p.healT = max(p.healT || 0, 34);
    if (UI.healPulse) UI.healPulse();
    FX.flash(f, 1.1, [2.6, 1.5, 0.55], 0.7);
    G.light(f, [3.2, 1.9, 0.8], 7, 2.4);
    FX.embers(f, 14, 0.9, [2.6, 1.3, 0.4]);
    Snd.play('mournerTend', { p: f, v: 0.9 });
    Bus.emit('mourner', { what: 'tended', foe: this });
  }
  // and then you are none of its business
  leave() {
    const a = yawOf(G.player.pos, this.pos) + rnd(-0.7, 0.7);
    this.peace = 60;
    this.mind.alert = 0;
    this.set('calm');
    this.wander = { t: 9, do: 'walk', to: [this.pos[0] + sin(a) * 5, 0, this.pos[2] + cos(a) * 5], n: 0 };
  }
  hushing(dt) {
    const S = this.state;
    if (S === 'wary') {
      const p = G.player,
        w = this.want,
        d = dist2(this.pos, p.pos),
        a = abs(this.ang()),
        c = this.clip,
        y = yawOf(this.pos, p.pos);
      this.planted = true;
      w.turn = 0.7;
      // it comes to you, no faster than it would to a bedside
      const near = to => {
        if (d < to) return true;
        this.planted = false;
        const v = 1.05 * sat((d - to + 0.35) / 0.8) * smooth(0.6, 1.4, this.st);
        w.x = sin(y) * v;
        w.z = cos(y) * v;
        return false;
      };
      if (c && !c.hush && !c.tend) {
        this.clip = null; // whatever it was at, it leaves
        this.blend.switch(4);
      } else if (c) {
        w.yaw = c.hush && this.ct > 1.2 ? this.yaw : y;
        if (c.hush) {
          this.at(1.45, 'hush', () => {
            Snd.play('mournerHush', { p: this.jar.p, v: 1 });
            this.stilled = 0;
          });
          if (this.ct > 1.45) this.stilled += p.state === 'move' && p.sp < 0.5 ? dt : -dt * 2;
          if (this.ct > 2.6) this.toldT = G.time;
        } else {
          w.yaw = this.ct < 1.2 ? y : this.yaw;
          this.at(c.tend, 'tend', () => this.trim());
        }
        if (this.ct >= c.dur) {
          this.clip = null;
          this.blend.switch(4);
          this.st = 0;
          if (c.tend) this.leave();
        }
      } else if (!this.told()) {
        if (this.low ? d < 5 : near(3.5))
          if (a < 0.45) {
            this.play(this.moves[this.low ? 'hushLow' : 'hush'], 6);
            Bus.emit('mourner', { what: 'hush', foe: this });
          }
      } else if (this.stilled > 1.5 && !this.low && d < 6) {
        if (p.sp > 0.6) this.stilled -= dt * 3;
        else if (near(2.05) && a < 0.3) {
          this.stilled = 0;
          this.play(this.moves.tend, 5);
        }
      }
    } else if (S === 'wakes') {
      this.planted = true;
      this.want.x = this.want.z = 0;
      if (this.st > this.dur) {
        this.clip = null;
        this.mind.cool = 0;
        this.mind.used.cry = this.mind.used.cryLow = null;
        this.ready(7);
        this.perform(this.low ? 'cryLow' : 'cry', { hold: 0 });
      }
    } else if (S === 'fight') {
      // between blows, if it has time, it leans on the crutch
      this.planted = this.mind.plan === 'hold' && this.mind.d < 4.5;
      if (this.planted) this.want.x = this.want.z = 0;
    }
  }
  fight(dt) {
    super.fight(dt);
    if (this.state === 'fight') this.hushing(dt);
  }
  // ───── the pose, turned into bones
  shape(P, dt) {
    const k = this.sk,
      p = (n, i = 0) => P[MOURN.G[n].o + i],
      T = this.tl,
      L = this.leg;
    if (!this.dead || this.F) {
      // the jar is carried level, and swings a very little, late, like something on gimbals
      const s = sin(this.yaw),
        c = cos(this.yaw),
        vx = this.up ? L.v[0] : this.v[0],
        vz = this.up ? L.v[1] : this.v[1];
      const d = dt > 0 ? 1 / dt : 0,
        a = (this.acc = this.acc || [0, 0, 0, 0]);
      a[0] = damp(a[0], clamp((vx - a[2]) * d, -9, 9), 12, dt);
      a[1] = damp(a[1], clamp((vz - a[3]) * d, -9, 9), 12, dt);
      a[2] = vx;
      a[3] = vz;
      T.t[2] = clamp(-(c * a[0] - s * a[1]) * 0.03, -0.12, 0.12);
      T.t[3] = clamp((s * a[0] + c * a[1]) * 0.03, -0.12, 0.12);
      T.w[2] = T.w[3] = 5;
      T.z[2] = T.z[3] = 0.28;
    }
    if (this.up) this.hipsUp(p, dt);
    else this.hipsDown(p, dt);
    this.trunk(p, dt);
    this.crown(p, dt);
    this.arms(p, dt);
    // ── what hangs
    const H = this.loose,
      gy = this.pos[1];
    for (const i of [MB.THL, MB.THR]) {
      H.capsule(0, k.P[i], k.P[i + 1], 0.115);
      const kn = k.P[i + 1];
      H.capsule(0, kn, vlerp(kn, k.P[i + 2], 0.24), 0.105);
      H.capsule(1, k.P[i], k.P[i + 1], 0.2);
    }
    H.capsule(1, k.P[1], k.P[2], 0.2);
    H.capsule(1, k.P[2], k.P[4], 0.175);
    H.step(dt, this.sway.t, k, gy);
    this.crape(dt);
    // the parts this one was made without are drawn into the seam they would hang from
    k.without = this.hide;
    for (const j of this.hide) k.P[j] = (j >= MB.TAIL && j < MB.WEEP ? k.P[MB.TAIL] : k.P[k.par[j] < 0 ? MB.PEL : k.par[j]]).slice();
    // pieces that are no longer part of it
    for (let i = 0; i < 3; i++) {
      const q = this.bits[i],
        j = [MB.OAL, MB.OAR, MB.POLE][i];
      if (!q) continue;
      const ax = vnorm(vsub(q.b, q.a));
      k.P[j] = q.a.slice();
      k.R[j] = qlookY(ax, abs(ax[1]) > 0.9 ? [0, 0, 1] : [0, 1, 0]);
    }
  }
  hipsUp(p, dt) {
    const k = this.sk,
      b = k.b,
      L = this.leg,
      T = this.tl,
      s = sin(this.yaw),
      c = cos(this.yaw),
      A = L.f[0],
      B = L.f[1],
      qy = qaxis(0, 1, 0, this.yaw);
    // hitched up on the side of the oar that is in the air, turned with the step, the trunk leaning against the fall
    const air = A.on ? (B.on ? 0 : -1) : 1,
      u = A.on ? B.u : A.u,
      hitch = air * sin(PI * u),
      go = sat(hyp(L.vd[0], L.vd[1]));
    T.t[0] = clamp(L.off[0] * 0.62, -0.38, 0.38);
    T.t[1] = clamp(-L.off[1] * 0.36, -0.26, 0.3);
    T.t[4] = -hitch * 0.13;
    T.t[5] = air * (u - 0.5) * 0.34 * go;
    T.step(dt);
    this.even = damp(this.even, 0, 5, dt);
    const qP = qmul(qy, qeuler(p('hipR') + T.x[1] * 0.5, p('hipR', 1) + T.x[5], p('hipR', 2) + T.x[4] + T.x[0] * 0.45));
    vcopy(k.P[0], this.pos);
    k.R[0] = qy;
    // how high the hips can be with both planted oars reaching the ground: so they ride up and over each step
    const hx = L.c[0] + c * p('hip') + s * p('hip', 2),
      hz = L.c[1] - s * p('hip') + c * p('hip', 2),
      need = 2.885;
    let top = Infinity;
    for (let i = 0; i < 2; i++) {
      const f = L.f[i],
        j = qrot(qP, vsub(b[i ? MB.THR : MB.THL], b[1])),
        lift = (f.on ? 0 : f.up) + max(0, p(i ? 'rf' : 'lf', 1)),
        dx = hx + j[0] - f.p[0],
        dz = hz + j[2] - f.p[2],
        r = f.p[1] + lift + sqrt(max(0.5, need * need - dx * dx - dz * dz)) - j[1];
      top = min(top, r + (f.on ? 0 : 0.25 * sin(PI * f.u)));
    }
    const want = top + min(0, p('hip', 1));
    this.hipY = min(damp(this.hipY, want, want < this.hipY ? 18 : 7, dt), top + 0.004);
    k.P[1] = [hx, this.hipY, hz];
    k.R[1] = qP;
    this.bp = k.P[1].slice();
    this.bq = qP;
    // the knee goes the way the blade faces
    for (let i = 0; i < 2; i++) {
      const f = L.f[i],
        th = i ? MB.THR : MB.THL,
        sd = f.side,
        fs = sin(f.yaw),
        fc = cos(f.yaw),
        ly = max(0, p(i ? 'rf' : 'lf', 1));
      k.P[th] = vadd(k.P[1], qrot(qP, vsub(b[th], b[1])));
      const tip = [f.p[0] + c * f.out * sd, f.p[1] + f.up + ly, f.p[2] - s * f.out * sd];
      if (f.jolt > 0.02) tip[1] += 0.03 * f.jolt * sin(f.jolt * 30);
      k.limb(th, th + 1, th + 2, tip, [fs + fc * sd * 0.35, 0.2, fc - fs * sd * 0.35]);
      k.R[th + 2] = k.R[th + 1];
      vcopy(this.tips[i], tip);
    }
  }
  hipsDown(p, dt) {
    const k = this.sk,
      b = k.b,
      T = this.tl,
      F = this.F,
      S = this.sway,
      s = sin(this.yaw),
      c = cos(this.yaw),
      qy = qaxis(0, 1, 0, this.yaw),
      gy = this.pos[1];
    for (const i of [0, 1, 4, 5]) T.t[i] = 0;
    T.step(dt);
    vcopy(k.P[0], this.pos);
    k.R[0] = qy;
    let fly = false;
    if (F && F.on) {
      // all of a piece, about its feet, and the shoulders fighting it
      const m = hyp(F.t[0], F.t[1]),
        a = m > 1e-5 ? sin(min(m, 1.56)) / m : 1,
        up = [F.t[0] * a, cos(min(m, 1.56)), F.t[1] * a],
        q = qmul(qfromTo([0, 1, 0], up), qy);
      this.bp = [this.pos[0], F.p[1] + up[1] * F.L, this.pos[2]];
      this.bq = qslerp(this.bq, q, 1 - exp(-14 * dt));
      this.even = damp(this.even, 0.2 + 0.6 * smooth(0.3, 1.3, m), 6, dt);
      fly = true;
      if (F.rise) {
        // its feet come in under it
        const e = smooth(0, 0.5, F.s / F.rise),
          w = this.leg.o.width / 2;
        for (let i = 0; i < 2; i++) {
          const sd = i ? -1 : 1,
            q = this.tips[i],
            r = 1 - exp(-6 * e * dt);
          q[0] = lerp(q[0], F.p[0] + c * sd * w, r);
          q[2] = lerp(q[2], F.p[2] - s * sd * w, r);
          q[1] = World.height(q[0], q[2]);
        }
      }
    } else {
      const lie = this.lying,
        row = this.cane.on ? 1 : 0,
        go = sat(hyp(this.v[0], this.v[1])),
        y = lie ? 0.27 : 0.53 + p('hip', 1) + 0.012 * S.b - 0.05 * go * row,
        q = lie
          ? this.lieQ
          : qmul(qy, qeuler(0.34 + p('hipR') + go * (row ? -0.16 : 0.2), p('hipR', 1) + 0.05 * S.side, p('hipR', 2) + 0.05 * S.side)),
        r = 1 - exp(-(lie ? 9 : this.state === 'gather' ? 3.4 : 8) * dt);
      this.bp[0] = this.pos[0] + c * p('hip') + s * p('hip', 2);
      this.bp[2] = this.pos[2] - s * p('hip') + c * p('hip', 2);
      const hop = this.hop;
      this.bp[1] = lerp(this.bp[1] - hop[0], gy + y, r);
      if (hop[0] > 0 || hop[1] > 0) {
        hop[1] -= 9.8 * dt;
        hop[0] += hop[1] * dt;
        if (hop[0] < 0) {
          hop[0] = 0;
          hop[1] = hop[1] < -1.2 ? -0.35 * hop[1] : 0;
        }
      }
      this.bp[1] += hop[0];
      this.bq = qslerp(this.bq, q, r);
      this.even = damp(this.even, lie ? 0.72 : 0, 4, dt);
    }
    k.P[1] = this.bp.slice();
    k.R[1] = this.bq;
    // the oars trail behind like something it was tied to
    const back = [-s, 0, -c],
      lash = this.lash;
    for (let i = 0; i < 2; i++) {
      const th = i ? MB.THR : MB.THL,
        sd = i ? -1 : 1,
        H = (k.P[th] = vadd(k.P[1], qrot(this.bq, vsub(b[th], b[1])))),
        t = this.tips[i];
      if (fly) {
        this.leash[i] = max(2.72, vdist(t, H));
        if (this.broke[i]) {
          const q = vadd(k.P[1], qrot(this.bq, vsub(b[th + 2], b[1]))),
            r = 1 - exp(-9 * dt);
          for (let a = 0; a < 3; a++) t[a] = lerp(t[a], q[a], r);
        }
      } else {
        let want = 2.72;
        if (lash && lash.i === i && lash.k !== null) {
          // swung round from the hip
          const a = this.yaw + lash.k[0],
            r = 1 - exp(-26 * dt);
          t[0] = lerp(t[0], H[0] + sin(a) * 2.7, r);
          t[2] = lerp(t[2], H[2] + cos(a) * 2.7, r);
          t[1] = lerp(t[1], gy + lash.k[1], r);
          want = 2.8;
        } else {
          const g = World.height(t[0], t[2]) + 0.03,
            hx = H[0] + back[0] * 2.65 + c * sd * 0.5,
            hz = H[2] + back[2] * 2.65 - s * sd * 0.5,
            e = this.lying ? 0 : 1 - exp(-1.1 * dt);
          t[0] = lerp(t[0], hx, e);
          t[2] = lerp(t[2], hz, e);
          t[1] = t[1] > g ? max(g, t[1] - dt * (3 + 9 * (t[1] - g))) : g;
        }
        this.leash[i] = damp(this.leash[i], want, 5, dt); // straight as it lands, and its knees give little by little
        const d = vsub(t, H),
          l = vlen(d) || 1;
        if (l > this.leash[i]) for (let a = 0; a < 3; a += 2) t[a] = H[a] + (d[a] / l) * this.leash[i];
        else if (l < want - 0.25) for (let a = 0; a < 3; a += 2) t[a] += (d[a] / l) * min(1.6 * dt, want - 0.25 - l);
      }
      const pole = fly
          ? qrot(this.bq, [sd * 0.3, 0, 1])
          : this.lying
            ? vadd(qrot(this.bq, [sd * 0.2, 0, 0.7]), [0, 0.5, 0])
            : lash && lash.i === i && lash.k !== null
              ? [s * 0.3, 1, c * 0.3]
              : [s * 0.35 + c * sd * 0.25, -1, c * 0.35 - s * sd * 0.25],
        kn = swing(this.kn[i] || pole, pole, 1 - exp(-14 * dt));
      k.limb(th, th + 1, th + 2, t.slice(), kn);
      this.kn[i] = vnorm(k.raise(th, th + 1, th + 2, gy + 0.06) || kn);
      k.R[th + 2] = k.R[th + 1];
    }
  }
  trunk(p, dt) {
    const k = this.sk,
      T = this.tl,
      S = this.sway,
      fk = (i, q) => {
        const a = k.par[i];
        k.P[i] = vadd(k.P[a], qrot(k.R[a], k.off[i]));
        k.R[i] = q;
      };
    const cn = p('ch') + T.x[1] + (S.b - 0.4) * 0.03 + this.rowing * (0.1 + 0.16 * this.pull),
      ct = p('ch', 1) - T.x[5] * 1.5 + this.rowing * this.pull * 0.3,
      cr = p('ch', 2) + T.x[0] - T.x[4] * 0.9 + S.n(1, 0.3) * 0.03;
    let a = qmul(k.R[1], qeuler(cn * 0.45, ct * 0.45, cr * 0.45)),
      b = qmul(a, qeuler(cn * 0.55, ct * 0.55, cr * 0.55));
    if (this.even > 0.01) {
      // whatever its hips are doing its shoulders try to stay the right way up
      const lv = qeuler(0.25 + T.x[1], facing(b), T.x[0]);
      a = qslerp(a, lv, this.even * 0.5);
      b = qslerp(b, lv, this.even);
    }
    fk(2, a);
    fk(3, b);
  }
  // neck and jar: whatever the rest is doing, the jar is level
  crown(p, dt) {
    const k = this.sk,
      b = k.b,
      T = this.tl,
      up = qrot(k.R[3], [0, 1, 0]),
      // it faces where the chest faces
      hy = this.up ? this.yaw : facing(k.R[3]);
    const pl = G.player.pos,
      see = this.roused || this.state === 'wary' ? clamp(wrapA(yawOf(this.pos, pl) - this.yaw), -0.9, 0.9) * 0.6 : this.sway.n(5, 0.13) * 0.25;
    this.lookY = damp(this.lookY || 0, this.dead ? 0 : see, 3, dt);
    this.headY = dampA(this.headY === undefined ? hy : this.headY, hy, this.up ? 30 : 7, dt);
    const flat = qmul(qaxis(0, 1, 0, this.headY + this.lookY + p('jar', 1)), qeuler(p('jar') + T.x[3], 0, p('jar', 2) + T.x[2])),
      np = vadd(k.P[3], qrot(k.R[3], vsub(b[4], b[3]))),
      bent = 1 - sat(up[1]);
    k.P[4] = np;
    k.R[4] = qslerp(k.R[3], flat, 0.45);
    const ax = vnorm(vadd(vmul(up, 0.7), qrot(flat, [0, 0.8, 0]))),
      L = b[5][1] - b[4][1] + 0.13 * bent;
    let q = vmad(np, ax, L);
    // held up to the sea; and when there is nothing to hold, what it stood on drops back
    const o = (this.held = this.spilt
      ? max(0, (this.held || 0) - dt * (1 + 9 * this.spilt))
      : damp(this.held || 0, this.dead && !this.up && !(this.F && this.F.on) && this.clip ? smooth(0.35, 1.25, this.deadT) : 0, 8, dt));
    if (o > 0.001) q = vadd(q, [0, 0.62 * o, 0]);
    k.P[5] = q;
    k.R[5] = flat;
    // the glass has the root bone to itself, so that it can go and leave the rest
    k.R[0] = flat;
    k.P[0] = this.spilt ? [q[0], -60, q[2]] : vsub(q, qrot(flat, b[5]));
    if (!this.spilt) this.jar.step(dt, q, flat);
    else this.jar.t += dt;
  }
  // what its arms and its crutch go round: itself, the jar, its thighs, and what its shins are lashed to
  fill() {
    const k = this.sk,
      B = this.limbs.bulk,
      // (a line of the bulk is six numbers: `put` takes what it needs at once)
      a = MF_A,
      b = MF_B;
    B.clear();
    B.put(k.attachTo(a, MB.PEL, vset(a, 0, 2.94, 0)), k.attachTo(b, MB.CH, vset(b, 0, 3.5, 0)), 0.135);
    B.put(b, k.P[MB.JAR], 0.11);
    if (!this.spilt)
      B.put(
        vaddTo(a, k.P[MB.JAR], qrotTo(a, k.R[MB.JAR], vset(a, 0, 0.12, 0))),
        vaddTo(b, k.P[MB.JAR], qrotTo(b, k.R[MB.JAR], vset(b, 0, 0.36, 0))),
        JAR.R + 0.012,
      );
    for (let i = 0; i < 2; i++) {
      const th = i ? MB.THR : MB.THL,
        x = i ? -1 : 1;
      B.put(k.P[th], k.P[th + 1], 0.075);
      B.put(k.attachTo(a, th + 1, vset(a, x * 0.15, 2.34, 0)), k.attachTo(b, th + 1, vset(b, x * 0.15, 1.86, 0)), 0.125);
      B.put(k.attachTo(a, th + 1, vset(a, x * 0.205, 2.4, 0)), k.attachTo(b, th + 1, vset(b, x * 0.205, 2.8, 0)), 0.035);
    }
    // and its shoulders and upper arms, as they were a moment ago, for the crutch only: an arm cannot very well go round itself
    for (let i = 0; i < 2; i++) {
      const u = i ? MB.UAR : MB.UAL,
        S = k.attachTo(a, MB.CH, k.b[u]);
      B.put(k.attachTo(b, MB.CH, vset(b, i ? -0.1 : 0.1, 3.53, -0.01)), S, 0.085);
      B.put(S, vmadTo(b, S, vsubTo(b, k.P[u + 1], k.P[u]), 0.8), 0.06);
    }
  }
  // curl a hand: a knuckles, b further joints, 0 straight 1 closed; f and g the same for the forefinger; t thumb
  fingers(i, a, b2, f, g, t) {
    const k = this.sk,
      b = k.b,
      h = i ? MB.HNR : MB.HNL,
      q = k.R[h],
      o = i ? MB.IR1 : MB.IL1,
      l = this.hand[i].l,
      d = this.hand[i].d,
      set = (j, par, turn) => {
        vaddTo(k.P[j], k.P[par], qrotTo(MF_A, k.R[par], vsubTo(MF_A, b[j], b[par])));
        k.R[j] = qmulTo(k.own[j], q, turn);
      },
      bend = v => qaxisTo(MF_Q, l[0], l[1], l[2], v);
    set(o, h, bend(f * 1.45));
    set(o + 1, o, bend(f * 1.45 + g * 1.7));
    set(o + 2, h, bend(a * 1.45));
    set(o + 3, o + 2, bend(a * 1.45 + b2 * 1.7));
    set(o + 4, h, qmulTo(MF_Q, qaxisTo(MF_Q, d[0], d[1], d[2], t * 0.9 * this.hand[i].side), qaxisTo(MF_Q2, l[0], l[1], l[2], t * 0.5)));
  }
  arms(p, dt) {
    const k = this.sk,
      A = this.limbs,
      L = this.leg,
      C = this.cane,
      s = sin(this.yaw),
      c = cos(this.yaw),
      rot = (x, y, z) => [c * x + s * z, y, -s * x + c * z],
      ch = k.P[3],
      ride = this.up ? 0.35 : 0.55,
      // hands ride on the chest, and turn a little with it
      from = (x, y, z) => vadd(ch, vlerp(rot(x, y, z), qrot(k.R[3], [x, y, z]), ride)),
      // and so does the way its elbows point: out and down, and as it bows, out and up
      wing = (x, y, z) => vlerp(rot(x, y, z), qrot(k.R[3], [x, y, z]), 0.6),
      F = this.F,
      falling = F && F.on && !F.rise ? 1 : 0,
      rising = F && F.on && F.rise ? 1 : 0;
    A.yaw = this.yaw;
    A.floor = this.pos[1];
    this.fill();
    // ── the crutch. When it looks after itself it is planted beside the way it is going, and moved on with the left foot; or, on the ground, reached out ahead to row with
    this.brace = clamp(this.brace + dt * (falling ? 3 : -2.2), 0, 1);
    this.climb = clamp(this.climb + dt * (rising ? 1.8 : -2.2), 0, 1);
    if (rising) this.heave = F.s / F.rise;
    // while it lies there the crutch lies by it under its right hand, slanting away from its legs
    const abed = this.lying && !falling && !rising && !this.bits[2];
    this.laid = clamp(this.laid + dt * (abed || (rising && this.climb < 1) ? 2.6 : -3), 0, 1);
    if (abed) {
      const f = vlerp(this.tips[0], this.tips[1], 0.5),
        d = vnorm([this.bp[0] - f[0], 0, this.bp[2] - f[2]]),
        m = (c * d[2] + s * d[0]) * 0.8 + (c * d[0] - s * d[2]) * 0.6 > 0 ? 1 : -1, // its right, or before it if it lies on its side
        n = [-d[2] * m, 0, d[0] * m],
        at = (a, b, y) => {
          const x = ch[0] + n[0] * a + d[0] * b,
            z = ch[2] + n[2] * a + d[2] * b;
          return [x, World.height(x, z) + y, z];
        };
      this.layby = [at(0.6, 0.65, 0), at(0.7, -0.03, 0.085)];
    }
    const cane = (rising ? 1 : max(p('cane'), this.laid, this.climb)) * (1 - this.brace),
      out = L.off,
      flail = (this.fl = damp(this.fl || 0, this.up ? max(L.wild, L.hurry * 0.8, this.unsteady > 0 ? 0.5 : 0) : falling * 0.8, 7, dt));
    let GR = from(p('rh') - 0.1 * flail, p('rh', 1), p('rh', 2));
    // (rowing it is set down ahead of the way it goes, and pulled or pushed until it is that far behind)
    const w = this.want,
      sp = hyp(w.x, w.z),
      pace = this.up ? 1 : sat(sp),
      ux = sp > 0.01 ? (c * w.x - s * w.z) / sp : 0,
      uz = sp > 0.01 ? (s * w.x + c * w.z) / sp : 1,
      hm = this.up
        ? this.toW(p('tip') - 0.06 - 0.1 * flail, 0, p('tip', 2) - 0.05)
        : rising
          ? F.foot[this.heave < 0.43 ? 0 : 1]
          : abed
            ? this.layby[0]
            : vadd(this.toW(-0.5 + 0.3 * ux * pace, 0, 0.67 + (0.2 + 0.48 * uz) * pace), [ch[0] - this.pos[0], 0, ch[2] - this.pos[2]]),
      vx = this.up ? L.vd[0] : 0,
      vz = this.up ? L.vd[1] : 0;
    if (!C.on) {
      C.u = min(1, C.u + dt / C.dur);
      const e = C.u * C.u * (3 - 2 * C.u);
      C.p[0] = lerp(C.from[0], hm[0] + vx * 0.45, e);
      C.p[2] = lerp(C.from[2], hm[2] + vz * 0.45, e);
      C.p[1] = lerp(C.from[1], World.height(C.p[0], C.p[2]), e);
      C.up = (this.up ? 0.16 : 0.3) * sin(PI * C.u);
      if (C.u >= 1 && cane > 0.6) {
        C.on = true;
        C.up = 0;
        C.p[1] = World.height(C.p[0], C.p[2]);
        Snd.play(this.up ? 'mournerTap' : 'mournerStilt', { p: C.p, v: this.up ? 0.35 : 0.6, r: rnd(0.92, 1.1) });
        FX.splashOrDust(C.p, this.up ? 0.12 : 0.3);
      }
    } else if (cane < 0.4 && !this.nail) {
      C.on = false;
      C.u = 1;
      vcopy(C.from, C.p);
    } else if (!this.nail) {
      const d = hyp(C.p[0] - hm[0], C.p[2] - hm[2]),
        sync = !L.f[0].on || L.mode === 'stand' || !this.up,
        far = this.up ? 0.42 : lerp(0.35, 0.6 + 0.34 * abs(uz), pace);
      if ((d > far && sync) || d > (this.up ? 0.95 : 1.25)) {
        C.on = false;
        C.u = 0;
        C.dur = this.up || rising ? 0.4 : 0.34;
        vcopy(C.from, C.p);
      }
    }
    let tip = [C.p[0], C.p[1] + C.up, C.p[2]];
    if (this.nail) tip = this.nail;
    else if (cane < 0.999) {
      const w = this.toW(p('tip'), p('tip', 1), p('tip', 2));
      if (w[1] < this.pos[1] - 0.06) w[1] = this.pos[1] - 0.06;
      tip = vlerp(w, tip, smooth(0, 1, cane));
    }
    // going over, it throws the crutch out to the side it is going, for all the good that does; and draws it in again once it is down
    if (falling) {
      const o = this.side(F.t[0] + 0.4 * F.v[0], F.t[1] + 0.4 * F.v[1]),
        q = rot(o[0], 0, o[1]);
      this.braced = [[ch[0] + q[0], World.height(ch[0] + q[0], ch[2] + q[2]), ch[2] + q[2]], rot(0.2 * o[0], 0.05, 0.25 * o[1])];
    }
    if (this.brace > 0) {
      const e = smooth(0, 1, this.brace);
      tip = vlerp(tip, this.braced[0], e);
      GR = vadd(GR, vmul(this.braced[1], e));
    }
    if (this.laid > 0) {
      const e = smooth(0, 1, this.laid);
      tip[1] += 0.05 * e; // the spike lies on its side
      GR = vlerp(GR, this.layby[1], e);
    }
    // getting up, its hand keeps its hold on the crutch until the arm is straight, and between the heaves takes a new one higher up
    if (this.climb > 0) {
      const S = k.attach(MB.CH, k.b[MB.UAR]),
        e = smooth(0.45, 0.62, this.heave),
        along = max(lerp(1.1, 2.4, e), vdist(S, tip) - A.arms[1].far * 0.97);
      GR = vlerp(GR, vmad(tip, vnorm(vsub(from(-0.64, 0.42, 0.18 * e), tip)), along), smooth(0, 1, this.climb));
    }
    // then the crutch lies over its shoulder and its hand keeps to one place on it: arm out, pull, and out again
    this.rowing = damp(this.rowing, this.up || falling || this.lying || cane < 0.6 || this.nail ? 0 : pace, 7, dt);
    if (this.rowing > 0.01) {
      const m = this.toMe(tip);
      this.pull = damp(this.pull, clamp((m[2] - 0.95) / 0.48, -1, 1), 14, dt);
      GR = vlerp(GR, vmad(tip, vnorm(vsub(from(-0.54, 0.42, -0.12), tip)), 0.86), smooth(0, 1, this.rowing));
    }
    // a hand that holds nothing: which way the fingers run, and how it is turned about them. Back of the hand up and out while they point ahead, and
    // carried along from there as they point elsewhere
    const bare = (i, at, pi, roll) => {
        const sd = this.hand[i].side,
          a = [0.78 * cos(roll) + 0.625 * sin(roll), 0.625 * cos(roll) - 0.78 * sin(roll)],
          z = -a[1] * sin(pi),
          dir = rot(sd * sin(at) * cos(pi), sin(pi), cos(at) * cos(pi)),
          nn = rot(sd * (a[0] * cos(at) + z * sin(at)), a[1] * cos(pi), z * cos(at) - a[0] * sin(at));
        return qmul(qbasis(dir, vcross(nn, dir), nn), this.hand[i].basis);
      },
      // laid on the jar, fingers up and toward the front of it: where the pads of them are, and the hand. u: how far round, 0 in front of the face and 1 at the side; y: how far up
      glass = (i, u, y) => {
        const J = this.jar,
          sd = this.hand[i].side,
          x = sin((u * PI) / 2),
          z = cos((u * PI) / 2),
          n = vnorm([x * sd, 0.12, z]),
          d = across([-0.55 * z * sd, 0.8, 0.55 * x], n);
        return [
          vadd(J.p, qrot(J.q, [JAR.R * x * sd, y, JAR.R * z])),
          qmul(qbasis(qrot(J.q, d), qrot(J.q, vcross(n, d)), qrot(J.q, n)), this.hand[i].basis),
        ];
      },
      // an open hand: its wrist to W and turned as q has it, as far as arm and wrist will go. pin [place, point of the hand as modelled, how much]: that point is at that place.
      // held: shafts it closes round, one after the other: [how much, where on it, which way it runs]
      open = (i, W, q, pole, pin, held = []) => {
        const h = this.hand[i];
        let at = vadd(W, qrot(q, h.grip)),
          dir = qrot(q, vmul(h.l, -h.side)),
          free = 1;
        for (const [e, G, d] of held) {
          if (e < 0.001) continue;
          at = vlerp(at, G, e);
          dir = swing(dir, d, e);
          free *= 1 - e;
        }
        A.reach(i, at, dir, pole, dt, 1 - free);
        if (free > 0.01) {
          const [to, point, e] = pin || [null, null, 0];
          A.lay(i, q, { most: lerp(0.9, 1.35, e) * free, at: to, p: point, k: e * free, way: h.way, r: 0.034 * free * (1 - e) });
        }
        return 1 - free;
      },
      lost = this.bits[2],
      grab = this.dead && !this.spilt && !(this.F && this.F.on) && this.clip ? 1 : 0;
    this.cradleR = damp(this.cradleR || 0, grab, 5, dt);
    let ax = vnorm(vsub(GR, tip));
    if (lost) {
      // the crutch has gone, and both hands are for the jar
      const [w1, q1] = glass(1, 0.55, 0.2),
        g = this.hand[1],
        e = smooth(0, 1, this.cradleR);
      ax = vnorm(vsub(lost.b, lost.a));
      this.ax = ax;
      open(
        1,
        vlerp(from(p('rh'), p('rh', 1), p('rh', 2)), vsub(w1, qrot(q1, vsub(g.pad, g.w))), e),
        qslerp(bare(1, p('la'), p('la', 1), p('la', 2)), q1, e),
        rot(-0.8, -0.5, -0.4),
        e > 0.01 ? [w1, g.pad, e] : null,
      );
      const cu = lerp(p('curl'), 0.12, e);
      this.fingers(1, cu, cu, cu, cu, cu);
    } else {
      // the spike stays where it is, and the hand gives way until the rest of the crutch is clear of jar and body
      const LONG = 3.44,
        o = [0, 0, 0];
      let U = vmad(tip, ax, LONG);
      for (let n = 0; n < 3 && A.bulk.press(tip, vadd(U, o), 0.03, o); n++);
      A.bulk.n -= 4;
      const g = this.give;
      for (let n = 0; n < 3; n++) g[n] = damp(g[n], o[n], 22, dt);
      GR = vmad(GR, g, min(1, vdist(GR, tip) / LONG));
      ax = vnorm(vsub(GR, tip));
      const got = A.reach(1, GR, ax, wing(-0.75, -0.55, -0.45), dt);
      // if the arm was too short the pole comes with the hand
      if (C.on || this.nail) ax = vnorm(vsub(got, tip));
      const along = min(3.32, max(0.35, vdist(got, tip)));
      if (!C.on && !this.nail) {
        // neither end of it goes through the floor
        const hy = max(0.03, got[1] - this.pos[1] - 0.03),
          y = clamp(ax[1], -hy / max(0.1, LONG - along), hy / along);
        if (y !== ax[1]) {
          const r = hyp(ax[0], ax[2]) || 1,
            m = sqrt(max(0, 1 - y * y)) / r;
          ax = [ax[0] * m, y, ax[2] * m];
        }
      }
      k.P[MB.POLE] = vmad(got, ax, -along);
      k.R[MB.POLE] = qlookY(ax, [s + c * 0.5, 0, c - s * 0.5]);
      this.ax = ax;
      this.got = got;
      this.fingers(1, 0.95, 0.95, 0.9, 0.95, 0.9);
    }
    // ── the left hand: on the pole, on the glass, or free. When the balance goes it flies out
    const J = this.jar,
      keep = this.dead ? falling || grab : falling || this.lying || (!this.up && (!this.clip || this.clip.lap)) || this.state === 'spit';
    this.cradle = clamp(this.cradle + dt * (keep ? 2.8 : -2.8), 0, 1);
    const on = lost ? 0 : p('on') * (1 - this.cradle),
      wild = flail * (1 - p('on')) * (1 - this.cradle),
      sg = (this.flung = damp(this.flung, clamp(out[0] * 7, -1, 1), 7, dt));
    const at = p('la') + 0.5 * wild,
      pi = lerp(p('la', 1), 0.1, wild),
      h = this.hand[0];
    let WL = from(lerp(p('lh'), 0.72, wild), lerp(p('lh', 1), 0.1 + 0.25 * sg * wild, wild), lerp(p('lh', 2), 0.05 - out[1] * 0.4, wild)),
      ql = bare(0, at, pi, p('la', 2)),
      pin = null;
    // the hand like that, and this point of it there; over whatever it was doing already
    const go = (to, q, point, e) => {
      WL = vlerp(WL, vsub(to, qrot(q, vsub(point, h.w))), e);
      ql = qslerp(ql, q, e);
      const all = pin ? 1 - (1 - pin[2]) * (1 - e) : e;
      pin = pin && all > 0 ? [vlerp(pin[0], to, e / all), vlerp(pin[1], point, e / all), all] : [to, point, e];
    };
    // the flat of it on the glass
    if (p('pane') > 0.001) {
      const [w3, q3] = glass(0, p('pane', 1), p('pane', 2));
      go(w3, q3, h.pad, smooth(0, 1, p('pane')));
    }
    // a finger over the sleeper's mouth
    const hush = this.clip && this.clip.hush ? smooth(0.6, 1.2, this.ct) * (1 - smooth(this.clip.dur - 1.5, this.clip.dur - 0.7, this.ct)) : 0;
    if (hush > 0.001) {
      const d = qrot(J.q, vnorm([0.12, 0.98, 0.05])),
        n = qrot(J.q, vnorm([0.98, -0.12, 0.25])),
        q3 = qmul(qbasis(d, vcross(n, d), n), h.basis),
        // the finger's tip lands beside the lips. It comes to them, and leaves them, from in front
        lips = vadd(J.p, qrot(J.q, [0.018, 0.262, JAR.R + 0.016 + 0.13 * sin(PI * hush)]));
      go(lips, q3, h.tip, hush);
    }
    // finger and thumb to your wick
    const m = this.clip,
      t = this.ct,
      pinch =
        !m || this.dead
          ? 0
          : m.tend
            ? smooth(1.1, 1.9, t) * (1 - smooth(3.0, 3.7, t))
            : (m.snuff || m.plucks) && this.state === 'attack'
              ? smooth(m.hit[0][0] - (m.plucks ? 0.34 : 0.2), m.hit[0][0] + 0.04, t) * (1 - smooth(m.hit[0][1] + 0.05, m.hit[0][1] + 0.35, t))
              : 0;
    if (pinch > 0.001) {
      const f = m.plucks ? G.player.rig.attach(3, [0, 1.5, -0.1]) : vadd(G.player.body.flame, [0, 0.03, 0]), // or a whole hand to the harness between your shoulders
        d = vnorm(vadd(vsub(f, k.P[MB.UAL]), [0, -0.5, 0])),
        n0 = rot(0.55, 0.8, -0.2),
        n = vnorm(vsub(n0, vmul(d, vdot(n0, d)))),
        q3 = qmul(qbasis(d, vcross(n, d), n), h.basis);
      go(f, q3, h.tip, pinch);
    }
    if (this.cradle > 0.01) {
      const [w3, q3] = glass(0, 0.55, 0.2);
      go(w3, q3, h.pad, smooth(0, 1, this.cradle));
    }
    // where along the crutch: it takes hold where the move has it, and after that can only slide
    this.hold = on < 0.02 ? this.holdTo : damp(this.hold, this.holdTo, 18, dt);
    // on the top of its oar, or on the crutch: there as far from the other hand as the pose has it, if the arm goes there
    const lift = p('oar') * (1 - wild) * (1 - this.cradle),
      held = [];
    if (this.up && lift > 0.01) held.push([smooth(0.3, 1, lift), k.attach(MB.SHL, [0.205, 2.765, 0]), qrot(k.R[MB.SHL], [0, 1, 0])]);
    if (on > 0.01) {
      const S = k.attach(3, k.b[MB.UAL]),
        near = vdot(vsub(S, this.got), ax),
        far = A.arms[0].far * 0.97,
        w = sqrt(max(0.0004, far * far - vdist(S, vmad(this.got, ax, near)) ** 2)),
        g = clamp(this.hold, near - w, near + w);
      held.push([smooth(0, 1, on), vmad(this.got, ax, abs(g) < 0.17 ? 0.17 * (this.hold < 0 ? -1 : 1) : g), ax]);
    }
    const shut = open(0, WL, ql, wing(0.8, -0.5, -0.4), pin, held),
      flat = max(this.cradle, p('pane') * (1 - hush)),
      cu = lerp(lerp(p('curl'), 0.12, flat), 0.9, shut) * (1 - wild * 0.8),
      pt = p('point') * (1 - shut) * (1 - flat);
    this.fingers(0, cu, cu, cu * (1 - pt), cu * (1 - pt), lerp(cu, 0.9, pt));
  }
  // crape and shoes on the crutch
  crape(dt) {
    const k = this.sk,
      b = k.b,
      j = MB.CRAPE,
      q = k.R[MB.POLE],
      P0 = k.P[MB.POLE],
      knot = vadd(P0, qrot(q, vsub(b[j + 1], b[MB.POLE]))),
      sh = vadd(P0, qrot(q, vsub(b[MB.SHOES], b[MB.POLE])));
    if (!this.cr) this.cr = [new Strand(2, 0.42, { r: 0.03 }), new Strand(2, 0.42, { r: 0.03 })];
    const [a, e] = this.cr,
      dn = [0, -1, 0],
      ud = vmul(qrot(q, [0, 1, 0]), -1),
      f = d => qmul(qfromTo(ud, d), q);
    // it is wound round the wood and tied (there is no wood under it), and only the ends hang and blow about
    a.step(dt, knot, vnorm(vadd(vmul(ud, 0.5), dn)), null, 0, this.pos[1], -7, 3);
    e.step(dt, sh, dn, null, 0, this.pos[1], -9, 1.2);
    k.P[j] = vadd(P0, qrot(q, vsub(b[j], b[MB.POLE])));
    k.R[j] = q.slice();
    k.P[j + 1] = knot;
    k.R[j + 1] = f(vnorm(vsub(a.p[1], a.p[0])));
    k.P[MB.SHOES] = sh;
    k.R[MB.SHOES] = f(vnorm(vsub(e.p[1], e.p[0])));
  }
  glow(dt) {
    super.glow(dt);
    this.act.em = 1 + this.burnV * 12;
    this.jar.seen = !this.act.hide;
  }
  lights(L) {
    const J = this.jar,
      e = 0.9 + 0.1 * n1(G.time * 2.3);
    if (L.length < 8 && !this.spilt)
      L.push({ p: vadd(J.p, qrot(J.q, [0, 0.2, 0.34])), c: vmul(J.glow, 2.1 * e * (0.45 + 0.55 * J.level)), r: 6.5, v: 0.5 });
  }
  dispose() {
    super.dispose();
    this.jar.free();
  }
  // ───── what it can hear. Walking past quietly is allowed, and it asks you once before it does anything about you
  listen(dt) {
    const p = G.player,
      m = this.mind,
      d = dist2(this.pos, p.pos),
      q = Watch.at(0.15);
    this.peace = max(0, this.peace - dt);
    if (!q || p.dead) return (m.alert = max(0, m.alert - dt * 0.4));
    m.at = [q.x, q.y, q.z];
    const near = smooth(13, 5, d),
      told = this.told(),
      sees = this.peace > 0 ? 0 : smooth(11.5, 8, d) * 0.5, // your lantern, on the glass
      rude = { roll: 1.1, swing: 2.4, charge: 1.6, flare: 4 }[q.act] || 0,
      steps = q.act === 'run' ? 1.2 : q.act === 'walk' && p.sp > 2.4 ? 0.5 : q.act === 'hurt' ? 0.8 : 0;
    this.loud = damp(this.loud, (rude + steps) * near, 4, dt);
    let a = max(m.alert - dt * (m.alert > 0.55 ? 0.1 : 0.22), sees) + this.loud * dt * (d < 9 ? 1 : 0.5);
    if (rude * near < 0.9) a = min(a, this.peace > 0 ? 0.3 : told ? 1 : 0.85);
    m.alert = clamp(a, 0, 1);
    this.jar.stir = max(this.jar.stir, sat((m.alert - 0.4) * 1.6));
    return m.alert;
  }
  // ───── what the director asks
  // while it is up there, what you look at is the old break in the nearer oar: that is the way in
  lockP() {
    const k = this.sk,
      P = k.P;
    if (this.up && P[3][1] > this.pos[1] + 2.5) {
      const a = k.attach(MB.SHL, [0.205, 1.28, 0.05]),
        b = k.attach(MB.SHR, [-0.205, 1.28, 0.05]),
        w = dist2(a, G.player.pos) + this.oar[0] * 0.012 < dist2(b, G.player.pos) + this.oar[1] * 0.012 ? 1 : 0;
      this.pickd = damp(this.pickd === undefined ? w : this.pickd, w, 5, G.dt || 0.016);
      return vlerp(b, a, this.pickd > 0.5 ? 1 : 0);
    }
    return [P[3][0], P[3][1] + 0.1, P[3][2]];
  }
  headP() {
    const p = this.up ? this.sk.P[1] : this.jar.p;
    return [p[0], p[1] + (this.up ? 0 : 0.7), p[2]];
  }
  core() {
    return this.sk.attach(3, [0, 3.34, 0.06]);
  }
  caps() {
    const P = this.sk.P,
      m = (a, b, u) => vlerp(P[a], P[b], u),
      c = [
        [P[1], P[3], 0.21, 'body'],
        [P[3], P[4], 0.21, 'body'],
      ];
    if (!this.spilt) c.push([vadd(P[5], qrot(this.jar.q, [0, 0.1, 0])), vadd(P[5], qrot(this.jar.q, [0, 0.38, 0])), 0.2, 'jar']);
    if (this.up)
      c.push(
        [P[MB.OAL], P[MB.SHL], 0.11, 'oarL'],
        [P[MB.OAR], P[MB.SHR], 0.11, 'oarR'],
        [P[MB.SHL], P[MB.THL], 0.1, 'body'],
        [P[MB.SHR], P[MB.THR], 0.1, 'body'],
      );
    else
      c.push(
        [P[MB.THL], P[MB.SHL], 0.1, 'body'],
        [P[MB.THR], P[MB.SHR], 0.1, 'body'],
        [P[MB.SHL], m(MB.SHL, MB.OAL, this.broke[0] ? 0.45 : 0.95), 0.07, 'oarL'],
        [P[MB.SHR], m(MB.SHR, MB.OAR, this.broke[1] ? 0.45 : 0.95), 0.07, 'oarR'],
      );
    return c;
  }
}
Bestiary.add('mourner', {
  name: 'Stilt Mourner',
  cls: Mourner,
  packs: ['foe_mourner'],
  cost: 3,
  regions: { parish: 2, shoal: 1 },
  tags: ['tall'],
  nacre: 90,
});
Wounds.body('mourner', {
  blood: 'sea',
  inside: { is: 'drowned', own: [0.1, 0.78, 0.9, 0.6], beat: [0.8, 0.5, 0.02] },
  lining: [0.4, 0.42, 0.46],
  parts: [
    { id: 'armL', bone: 8, hp: 90 },
    { id: 'armR', bone: 12, hp: 90 },
    // the tails of the pall
    ...[32, 36, 40, 44, 48, 52, 57].map((bone, i) => ({ id: 'tail' + i, bone, hp: 22 })),
  ],
  tough: 0.8,
  where: { bone: { [MB.ROOT]: 'glass' } },
});

// ───────────────────────── Captain Sepp, the Mantle Fencer ─────────────────────────
// A Walker (kit_walker.js) with a duellist's feet, and most of the habits of a cuttlefish. The sculpture is tools/baker/models/foe_fencer.mjs.
//   the veil       left alone, he takes the colour of the water behind him. His own blow, a hit, a parry or the lantern's flare brings him out of it
//   the bands      light runs up him, from the hem to the point of the sword, before every blow that is meant: gold for a thrust, red for a lunge,
//                  blue while he waits for you to strike first. A feint carries no light. He is a gentleman, even to people he intends to kill
//   the mantle     seven strands of cloth that is alive (FencerMantle)
//   the left hand  stays behind his back until he has lost half his blood, or his sword arm. It is not a hand
//   ink            when he is pressed. The flare burns it away

// ───── how he stands
const FEN_GUARD = {
  hip: [0, -0.13, -0.03],
  hipR: [3, 42, 0],
  ch: [3, 22, -3],
  hd: [-5, -52, 3],
  rh: [-0.15, -0.14, 0.47],
  sw: [2, 7],
  lh: [-0.09, -0.33, -0.14],
  la: [0, 84],
  lf: [0.07, 0, -0.27],
  lfR: [80, 14],
  rf: [-0.05, 0, 0.27],
  rfR: [2, 8],
  re: [30],
  le: [16],
  x1: [0],
  x2: [0],
};
// nobody is looking: heels together, the point of the sword resting near the ground like a walking stick
const FEN_EASE = {
  hip: [0.03, -0.025, -0.02],
  hipR: [0, 12, 2],
  ch: [-4, 5, -2],
  hd: [-2, -8, 3],
  rh: [-0.31, -0.4, 0.2],
  sw: [6, -44],
  lh: [0.03, -0.34, -0.18],
  la: [0, 84],
  lf: [0.09, 0, -0.07],
  lfR: [34, 0],
  rf: [-0.09, 0, 0.09],
  rfR: [-14, 0],
  re: [8],
  le: [14],
  x1: [0],
  x2: [0],
};
const FEN_HUES = { gold: [2.8, 1.7, 0.42], red: [3.2, 0.32, 0.2], blue: [0.16, 1.05, 3.3], rose: [1.7, 0.42, 2.8] };

const P_FEN = mkPose(FEN_GUARD),
  P_FEN_EASE = mkPose(FEN_EASE),
  FEN_MOVES = {};
{
  const all = FEN_GUARD,
    K = (n, d, keys, o) => {
      const c = (FEN_MOVES[n] = new Clip(n, d, P_FEN, keys, o));
      c.left = c.tr.some(t => t.c === GROUPS.lh.o); // it has its own idea of where the left arm goes
      return c;
    };

  // he comes to attention, brings the hilt to his lips, sweeps the point down and away, and stamps once
  K('notice', 1.95, [
    [0, all],
    [0.34, { hip: [0, -0.015, -0.01], hipR: [0, 8, 0], ch: [-7, 5, 0], hd: [2, -8, 0], lf: [0.075, 0, -0.045], lfR: [38, 0], rf: [-0.055, 0, 0.03], rfR: [-10, 0], rh: [-0.13, 0.02, 0.33], sw: [0, 76] }],
    [0.56, { ch: [-8, 4, 0], hd: [4, -6, 0], rh: [-0.05, 0.13, 0.29], sw: [2, 87] }],
    [0.9, { ch: [-4, 4, 0], hd: [13, -5, 0], rh: [-0.05, 0.12, 0.28], sw: [2, 87], hip: [0, -0.02, -0.01], hipR: [0, 8, 0] }],
    [1.16, { ch: [1, -4, 2], hd: [-1, 0, -4], rh: [-0.56, -0.4, 0.26], sw: [-34, -34], lf: [0.075, 0, -0.05], rf: [-0.055, 0, 0.04] }],
    [1.36, { ch: [0, 0, 1], rh: [-0.52, -0.36, 0.28], sw: [-28, -26], hip: [0, -0.05, -0.05], hipR: [1, 20, 0], rf: [-0.05, 0.11, 0.2], rfR: [0, -16], lf: [0.07, 0, -0.2], lfR: [70, 4], hd: [-3, -24, 0] }],
    [1.5, { hip: [0, -0.18, -0.02], hipR: [4, 38, 0], ch: [8, 18, 0], rf: [-0.05, 0, 0.27], rfR: [2, 0], rh: [-0.2, -0.16, 0.44], sw: [0, 2], hd: [-8, -48, 0] }],
    [1.95, all],
  ]);

  // ── the arm first, then the foot
  K(
    'thrust',
    1.2,
    [
      [0, all],
      [0.24, { rh: [-0.24, -0.1, 0.2], sw: [3, 9], ch: [2, 8, -5], hipR: [3, 34, 0], hip: [0, -0.17, -0.09], hd: [-6, -36, 3], re: [18] }],
      [0.36, { rh: [-0.25, -0.09, 0.17], sw: [3, 8], ch: [2, 5, -5], hip: [0, -0.18, -0.1] }],
      [0.47, { rh: [-0.07, -0.02, 0.88], sw: [0, 1], ch: [13, 44, 0], hipR: [8, 47, 0], hip: [0, -0.2, 0.12], hd: [-17, -80, 0], rf: [-0.05, 0, 0.48], rfR: [0, 0], lfR: [82, 30], re: [40] }],
      [0.56, { rh: [-0.07, -0.03, 0.9], ch: [15, 46, 0], hip: [0, -0.21, 0.13] }],
      [0.82, { rh: [-0.13, -0.11, 0.58], sw: [1, 6], ch: [6, 28, -2], hip: [0, -0.17, 0.03], hd: [-8, -60, 2], rf: [-0.05, 0, 0.36] }],
      [1.2, all],
    ],
    {
      root: [[0, 0], [0.36, -0.06], [0.48, 0.62], [0.62, 0.64], [1.05, 0.3]],
      reach: 1.62,
      least: 0,
      most: 1.7,
      hit: [[0.41, 0.54]],
      peak: 0.36,
      dmg: 13,
      thrust: true,
      hue: 'gold',
      hold: 0.45,
      feint: { disengage: 0.9, '': 0.3 },
      use: { near: 0.4, far: 2.65, arc: 0.45, w: 1.25, cost: 13, cool: 2.6, tags: ['punish', 'answer', 'finish'] },
      next: { again: 0.6, lunge: 0.35, disengage: 0.3 },
      link: 0.74,
    },
  );
  // over the top, without going back first
  K(
    'again',
    1.15,
    [
      [0, { ...all, hip: [0, -0.18, 0.04], rh: [-0.12, -0.08, 0.6], rf: [-0.05, 0, 0.36] }],
      [0.26, { rh: [-0.1, 0.12, 0.3], sw: [6, -8], ch: [4, 14, -7], hip: [0, -0.16, -0.05], hd: [-8, -42, 4], rf: [-0.05, 0, 0.3], re: [70] }],
      [0.36, { rh: [-0.1, 0.13, 0.27], sw: [6, -9], ch: [3, 12, -7], hip: [0, -0.17, -0.06] }],
      [0.47, { rh: [-0.03, 0.04, 0.87], sw: [2, -13], ch: [17, 46, -2], hipR: [9, 46, 0], hip: [0, -0.23, 0.14], hd: [-20, -80, 0], rf: [-0.05, 0, 0.54], lfR: [82, 34], re: [60] }],
      [0.57, { rh: [-0.03, 0.02, 0.89], ch: [19, 48, -2], hip: [0, -0.24, 0.15] }],
      [1.15, all],
    ],
    {
      root: [[0, 0], [0.36, 0.05], [0.48, 0.8], [0.62, 0.82], [1.0, 0.5]],
      reach: 1.62,
      least: 0,
      most: 1.6,
      hit: [[0.41, 0.55]],
      peak: 0.36,
      dmg: 13,
      thrust: true,
      hue: 'gold',
      hold: 0.2,
      next: { lunge: 0.4, disengage: 0.3, hop: 0.3 },
      link: 0.72,
    },
  );
  // the first thrust is a lie, and carries no light. The point goes under your blade, and the second is not
  K(
    'disengage',
    1.95,
    [
      [0, all],
      [0.16, { rh: [-0.22, -0.1, 0.26], ch: [2, 12, -4], hip: [0, -0.16, -0.06] }],
      [0.3, { rh: [-0.09, -0.04, 0.78], sw: [5, 3], ch: [9, 36, 0], hipR: [6, 44, 0], hip: [0, -0.19, 0.08], hd: [-12, -70, 0], rf: [-0.05, 0.05, 0.36], rfR: [2, -10] }],
      [0.42, { rh: [-0.09, -0.05, 0.76], sw: [5, 2], ch: [9, 35, 0], hip: [0, -0.19, 0.07], rf: [-0.05, 0, 0.38], rfR: [2, 0] }],
      [0.55, { rh: [-0.12, -0.16, 0.6], sw: [-7, -17], ch: [6, 28, -2], hip: [0, -0.2, 0], re: [20] }],
      [0.68, { rh: [-0.24, -0.08, 0.42], sw: [-15, -2], ch: [4, 14, -5], hip: [0, -0.22, -0.07], hd: [-9, -44, 4] }],
      [0.84, { rh: [-0.28, 0, 0.2], sw: [-11, 5], ch: [4, 4, -7], hipR: [4, 30, 0], hip: [0, -0.25, -0.12], hd: [-9, -32, 5], rf: [-0.05, 0, 0.32], x1: [0.4] }],
      [0.97, { rh: [0.02, 0.03, 0.92], sw: [5, -1], ch: [20, 50, 0], hipR: [12, 48, 0], hip: [0, -0.28, 0.18], hd: [-21, -84, 0], rf: [-0.05, 0, 0.7], lf: [0.08, 0, -0.44], lfR: [84, 36], re: [45] }],
      [1.08, { rh: [0.01, 0.01, 0.93], ch: [22, 51, 0], hip: [0, -0.3, 0.2] }],
      [1.45, { rh: [-0.1, -0.1, 0.66], ch: [12, 36, 0], hip: [0, -0.25, 0.1], hd: [-12, -66, 0], rf: [-0.05, 0, 0.56], lf: [0.08, 0, -0.38], lfR: [82, 26] }],
      [1.95, all],
    ],
    {
      root: [[0, 0], [0.3, 0.28], [0.42, 0.3], [0.84, 0.2], [0.98, 1.6], [1.12, 1.62], [1.7, 1.1]],
      reach: 1.62,
      least: 0,
      most: 1.5,
      hit: [[0.91, 1.05]],
      peak: 0.84,
      release: 0.88,
      dmg: 17,
      thrust: true,
      hue: 'gold',
      show: 0.52,
      hold: 0.35,
      use: { near: 0.6, far: 3.2, arc: 0.4, w: 0.9, cost: 20, cool: 6, tags: ['patient'] },
      next: { hop: 0.3 },
      link: 1.4,
    },
  );
  // everything he has, in one straight line. The back foot comes up to the front one, and that is the moment to be somewhere else. Then the long way back up
  const LONG = { rh: [-0.03, 0.01, 0.94], sw: [0, -1], ch: [22, 50, 0], hipR: [12, 47, 0], hip: [0, -0.33, 0.2], hd: [-24, -86, 0], rf: [-0.05, 0, 0.8], rfR: [0, 0], lf: [0.09, 0, -0.52], lfR: [88, 40], re: [45], x1: [0.1] };
  K(
    'lunge',
    2.15,
    [
      [0, all],
      [0.17, { lf: [0.075, 0.07, -0.2], lfR: [80, 24], hip: [0, -0.16, 0], rh: [-0.2, -0.08, 0.3], ch: [3, 12, -4], x1: [0.2] }],
      [0.33, { rh: [-0.27, -0.02, 0.02], sw: [4, 7], ch: [5, 0, -6], hipR: [5, 24, 0], hip: [0, -0.27, -0.03], hd: [-9, -22, 4], lf: [0.09, 0, -0.12], lfR: [80, 6], rf: [-0.05, 0, 0.13], rfR: [2, 0], re: [14], x1: [0.5] }],
      [0.56, { rh: [-0.31, 0.03, -0.15], sw: [3, 5], ch: [7, -10, -7], hipR: [6, 18, 0], hip: [0, -0.34, -0.06], hd: [-11, -7, 4], lf: [0.09, 0, -0.17], rf: [-0.05, 0.02, 0.05], rfR: [2, -14], x1: [0.8] }],
      [0.69, LONG],
      [0.84, { rh: [-0.03, -0.01, 0.95], ch: [25, 51, 0], hip: [0, -0.37, 0.23], hd: [-27, -86, 0] }],
      [1.2, { rh: [-0.05, -0.06, 0.9], sw: [0, -4], ch: [24, 48, 2], hip: [0, -0.36, 0.2], hd: [-24, -82, 0], rf: [-0.05, 0, 0.79], lf: [0.09, 0, -0.52] }],
      [1.55, { rh: [-0.16, -0.18, 0.6], sw: [2, 4], ch: [15, 34, -1], hipR: [8, 44, 0], hip: [0, -0.28, 0.05], hd: [-13, -66, 2], rf: [-0.05, 0, 0.58], lf: [0.08, 0, -0.4], lfR: [82, 24] }],
      [1.8, { rf: [-0.05, 0.07, 0.42], rfR: [2, -8], hip: [0, -0.2, -0.02] }],
      [2.15, all],
    ],
    {
      root: [[0, 0], [0.17, 0.05], [0.33, 0.2], [0.56, 0.28], [0.7, 1.78], [0.9, 1.84], [1.35, 1.8], [1.85, 1.25]],
      reach: 1.6,
      least: 0.12,
      most: 1.4,
      hit: [[0.61, 0.76]],
      peak: 0.56,
      dmg: 22,
      kind: 'heavy',
      thrust: true,
      hue: 'red',
      drag: [0.6, 0.86],
      hold: 0.55,
      feint: { disengage: 0.7, balestra: 0.3, '': 0.3 },
      use: { near: 1.4, far: 4.1, arc: 0.35, w: 1.15, cost: 24, cool: 5, tags: ['chase', 'punish', 'opener'] },
    },
  );
  // a hop to take the measure, both heels down at once, and the lunge comes out of it
  K(
    'balestra',
    2.5,
    [
      [0, all],
      [0.17, { hip: [0, -0.27, 0.02], ch: [9, 18, 0], rh: [-0.18, -0.18, 0.4] }],
      [0.33, { hip: [0, 0.02, 0.05], ch: [2, 14, -3], rf: [-0.05, 0.2, 0.36], rfR: [2, -14], lf: [0.07, 0.15, -0.2], lfR: [78, 30], rh: [-0.22, -0.02, 0.3], sw: [3, 14] }],
      [0.48, { hip: [0, -0.33, -0.03], ch: [8, 4, -5], rf: [-0.05, 0, 0.2], rfR: [2, 0], lf: [0.07, 0, -0.2], lfR: [82, 4], rh: [-0.28, -0.04, 0.02], sw: [4, 7], hd: [-8, -28, 4], x1: [0.4] }],
      [0.72, { hip: [0, -0.34, -0.09], ch: [6, -10, -7], hipR: [5, 18, 0], rh: [-0.31, 0.03, -0.15], sw: [3, 5], hd: [-10, -8, 4], rf: [-0.05, 0.03, 0.12], rfR: [2, -14], x1: [0.8] }],
      [0.85, LONG],
      [1.02, { rh: [-0.03, -0.01, 0.95], ch: [25, 51, 0], hip: [0, -0.37, 0.23], hd: [-27, -86, 0] }],
      [1.42, { rh: [-0.05, -0.06, 0.9], sw: [0, -4], ch: [24, 48, 2], hip: [0, -0.36, 0.2], rf: [-0.05, 0, 0.79], lf: [0.09, 0, -0.52] }],
      [1.85, { rh: [-0.16, -0.18, 0.6], sw: [2, 4], ch: [15, 34, -1], hipR: [8, 44, 0], hip: [0, -0.28, 0.05], hd: [-13, -66, 2], rf: [-0.05, 0, 0.58], lf: [0.08, 0, -0.4], lfR: [82, 24] }],
      [2.12, { rf: [-0.05, 0.07, 0.42], rfR: [2, -8], hip: [0, -0.2, -0.02] }],
      [2.5, all],
    ],
    {
      root: [[0, 0], [0.17, 0.02], [0.48, 1.35], [0.72, 1.36], [0.86, 3.05], [1.06, 3.1], [1.55, 3.05], [2.15, 2.45]],
      reach: 1.6,
      least: 0.35,
      most: 1.45,
      hit: [[0.77, 0.92]],
      peak: 0.72,
      dmg: 23,
      kind: 'heavy',
      thrust: true,
      hue: 'red',
      show: 0.36,
      stamp: 0.47,
      drag: [0.76, 1.02],
      hold: 0.3,
      use: { near: 3, far: 6.2, arc: 0.3, w: 1, cost: 30, cool: 10, tags: ['opener'] },
    },
  );
  // running at you behind the point, past you, and round
  K(
    'fleche',
    2.35,
    [
      [0, all],
      [0.26, { hip: [0, -0.2, 0.08], ch: [14, 14, 0], rh: [-0.2, -0.1, 0.28], sw: [2, 6], hd: [-14, -44, 0] }],
      [0.58, { hip: [0, -0.33, -0.12], hipR: [8, 22, 0], ch: [12, -6, -6], rh: [-0.3, 0.02, -0.08], sw: [3, 5], hd: [-16, -14, 4], lfR: [70, 34], x1: [0.7] }],
      [0.72, { hip: [0, -0.24, 0.3], hipR: [22, 34, 0], ch: [30, 44, 0], rh: [-0.02, 0.02, 0.93], sw: [0, 0], hd: [-44, -70, 0], lf: [0.05, 0.16, 0.1], lfR: [20, 50], rf: [-0.06, 0, 0.1], rfR: [0, 50], x1: [0.2] }],
      [0.88, { hip: [0, -0.2, 0.26], hipR: [22, 14, 0], ch: [28, 48, 0], rh: [0, 0.03, 0.9], sw: [2, 0], lf: [0.05, 0, 0.52], lfR: [6, 0], rf: [-0.06, 0.2, -0.42], rfR: [0, 70] }],
      [1.05, { hip: [0, -0.2, 0.18], hipR: [16, 24, 0], ch: [20, 26, 0], rh: [-0.34, 0, 0.6], sw: [-24, 6], hd: [-30, -40, 0], lf: [0.05, 0, -0.3], lfR: [6, 40], rf: [-0.06, 0, 0.46], rfR: [-10, 0] }],
      [1.3, { hip: [0, -0.3, -0.04], hipR: [6, 30, 0], ch: [14, 8, 6], rh: [-0.42, -0.14, 0.24], sw: [-26, 8], hd: [-12, -30, 0], lf: [0.12, 0, -0.34], lfR: [76, 20], rf: [-0.1, 0, 0.3], rfR: [0, 0] }],
      [1.7, { hip: [0, -0.24, -0.04], ch: [8, 14, 0], rh: [-0.24, -0.16, 0.38] }],
      [2.35, all],
    ],
    {
      root: [[0, 0], [0.56, -0.12], [0.74, 1.9], [0.95, 4.1], [1.15, 5.2], [1.4, 5.6]],
      reach: 1.35,
      least: 0.5,
      most: 1.15,
      stop: -9,
      pass: true,
      hit: [[0.64, 0.95]],
      peak: 0.58,
      release: 0.62,
      dmg: 20,
      kind: 'heavy',
      thrust: true,
      hue: 'red',
      hold: 0.35,
      use: { near: 1.8, far: 5.2, arc: 0.3, w: 0.85, cost: 30, cool: 11, tags: ['chase', 'patient', 'opener'] },
    },
  );
  // under the swing and up again: for people who swing
  K(
    'sotto',
    1.75,
    [
      [0, all],
      [0.2, { hip: [0, -0.34, 0], hipR: [8, 40, 0], ch: [22, 18, 0], hd: [-26, -46, 0], rh: [-0.24, -0.22, 0.24], sw: [2, 4] }],
      [0.36, { hip: [0.02, -0.55, 0.02], hipR: [18, 34, 0], ch: [42, 12, 4], hd: [-52, -34, 0], rh: [-0.28, -0.3, 0.12], sw: [2, 10], lf: [0.12, 0, -0.72], lfR: [86, 56], rf: [-0.07, 0, 0.32], rfR: [2, 4], x1: [0.5] }],
      [0.48, { hip: [0, -0.5, 0.18], ch: [38, 40, 0], hipR: [18, 42, 0], hd: [-54, -70, 0], rh: [-0.05, 0.02, 0.84], sw: [0, 21], rf: [-0.06, 0, 0.5] }],
      [0.62, { hip: [0, -0.5, 0.2], ch: [38, 42, 0], rh: [-0.05, 0.03, 0.86], sw: [0, 21] }],
      [1.0, { hip: [0, -0.44, 0.1], ch: [30, 34, 0], rh: [-0.14, -0.14, 0.56], sw: [1, 12], lf: [0.1, 0, -0.56], rf: [-0.06, 0, 0.46], hd: [-30, -60, 0] }],
      [1.75, all],
    ],
    {
      root: [[0, 0], [0.36, 0.2], [0.49, 0.85], [0.7, 0.9], [1.4, 0.5]],
      reach: 1.5,
      least: 0,
      most: 1.5,
      hit: [[0.42, 0.57]],
      peak: 0.34,
      dmg: 17,
      thrust: true,
      hue: 'gold',
      hold: 0,
      use: { near: 0.4, far: 2.3, arc: 0.5, w: 0.75, cost: 20, cool: 7, tags: ['answer', 'punish'] },
    },
  );
  // somebody has got behind him: about, and the edge comes round with him
  K(
    'volte',
    1.45,
    [
      [0, all],
      [0.2, { rh: [-0.44, 0.06, 0.06], sw: [-88, 10], ch: [4, -16, 6], hipR: [4, 14, 0], hip: [0, -0.18, 0], hd: [-5, 0, 0], lf: [0.12, 0.06, -0.2], rf: [-0.1, 0, 0.14] }],
      [0.4, { rh: [-0.5, 0.12, -0.12], sw: [-128, 14], ch: [4, -34, 9], hipR: [4, 6, 0], hip: [0, -0.22, 0], hd: [-6, 20, -4], lf: [0.13, 0, -0.22], rf: [-0.12, 0, 0.18] }],
      [0.51, { rh: [-0.24, 0.02, 0.56], sw: [-22, 1], ch: [10, 14, 0], hipR: [5, 28, 0], hip: [0, -0.24, 0.06], hd: [-10, -34, 0] }],
      [0.6, { rh: [0.2, -0.05, 0.52], sw: [58, -7], ch: [13, 48, -5], hipR: [6, 40, 0], hd: [-12, -78, 0] }],
      [0.74, { rh: [0.26, -0.1, 0.4], sw: [86, -12], ch: [12, 54, -6] }],
      [1.45, all],
    ],
    {
      root: [[0, 0], [0.4, 0], [0.56, 0.45]],
      reach: 1.1,
      least: 0,
      most: 1.4,
      hit: [[0.45, 0.62]],
      peak: 0.4,
      dmg: 14,
      hue: 'gold',
      track: 2.1,
      hold: 0.2,
      cut: true,
      use: { near: 0, far: 1.7, arc: 3.2, w: 1, cost: 14, cool: 3, tags: ['behind', 'answer'], score: m => (abs(m.a) > 0.9 ? 1.5 : 0.35) },
      next: { hop: 0.4, thrust: 0.3 },
      link: 0.9,
    },
  );
  // ── after you. The blade is upright, the blue goes round and round, and whoever swings at him now has it turned and gets the point back
  K(
    'ward',
    2.1,
    [
      [0, all],
      [0.24, { hip: [0, -0.07, -0.06], hipR: [2, 30, 0], ch: [-3, 20, -2], hd: [1, -44, -6], rh: [0.03, -0.1, 0.42], sw: [18, 66], re: [20], lf: [0.07, 0, -0.2], rf: [-0.05, 0, 0.2], rfR: [2, 16], x1: [0.12] }],
      [0.9, { hip: [0, -0.06, -0.06], ch: [-4, 21, -2], hd: [2, -46, -9], rh: [0.03, -0.08, 0.41], sw: [20, 70] }],
      [1.6, { hip: [0, -0.07, -0.06], ch: [-3, 20, -2], hd: [1, -44, -4], rh: [0.03, -0.1, 0.42], sw: [17, 65] }],
      [2.1, all],
    ],
    {
      hit: [[1.72, 1.73]],
      edge: false,
      swing: false,
      trail: false,
      peak: 0.12,
      release: 1.7,
      win: [0.16, 1.66],
      uses: 'armR',
      track: 0.9,
      hold: 0,
      dmg: 0,
      hue: 'blue',
      use: { near: 0.5, far: 3.4, arc: 0.6, w: 0.75, cost: 8, cool: 8, tags: ['answer'], score: m => (Watch.greed > 0.8 ? 1.3 : 0.7) },
      next: { lunge: 0.3, thrust: 0.3 },
      link: 1.85,
    },
  );
  K(
    'riposte',
    1.35,
    [
      [0, { ...all, hip: [0, -0.08, -0.06], ch: [-3, 20, -2], rh: [0.03, -0.09, 0.42], sw: [18, 66] }],
      [0.13, { rh: [0.12, -0.02, 0.4], sw: [52, 40], ch: [2, 34, -4], hip: [0, -0.14, -0.08] }],
      [0.27, { rh: [-0.2, 0.0, 0.3], sw: [6, 4], ch: [4, 12, -5], hip: [0, -0.22, -0.11], hd: [-8, -40, 3] }],
      [0.38, { rh: [-0.03, 0.02, 0.92], sw: [0, 0], ch: [19, 50, 0], hipR: [11, 47, 0], hip: [0, -0.27, 0.17], hd: [-21, -84, 0], rf: [-0.05, 0, 0.66], rfR: [0, 0], lf: [0.08, 0, -0.42], lfR: [84, 34] }],
      [0.52, { rh: [-0.03, 0.01, 0.93], ch: [21, 50, 0], hip: [0, -0.29, 0.19] }],
      [0.85, { rh: [-0.1, -0.1, 0.62], ch: [12, 34, 0], hip: [0, -0.26, 0.1], hd: [-12, -64, 0], rf: [-0.05, 0, 0.56], lf: [0.08, 0, -0.4] }],
      [1.35, all],
    ],
    {
      root: [[0, 0], [0.26, -0.05], [0.39, 1.4], [0.6, 1.42], [1.1, 1.0]],
      reach: 1.62,
      least: 0,
      most: 1.6,
      hit: [[0.33, 0.48]],
      peak: 0.27,
      dmg: 19,
      thrust: true,
      hue: 'blue',
      hold: 0,
      track: 1.6,
    },
  );
  // ── away. With `ink`, and there is something in the water where he was
  const back = {
    root: [[0, 0], [0.1, 0.03], [0.4, -2.2], [0.5, -2.3]],
    hit: [[0.78, 0.79]],
    edge: false,
    swing: false,
    trail: false,
    track: 0.9,
    release: 0.7,
    peak: 0.05,
    hold: 0,
    dmg: 0,
    iframe: [0.06, 0.34],
  };
  const away = [
    [0, all],
    [0.09, { hip: [0, -0.3, 0.05], ch: [16, 18, 0] }],
    [0.24, { hip: [0, 0.03, -0.08], ch: [8, 20, 0], rf: [-0.05, 0.16, 0.24], rfR: [2, -16], lf: [0.07, 0.2, -0.3], lfR: [70, 30], rh: [-0.16, -0.06, 0.54], sw: [0, 4], hd: [-10, -50, 0] }],
    [0.42, { hip: [0, -0.32, -0.04], ch: [14, 22, 0], rf: [-0.05, 0, 0.3], rfR: [2, 0], lf: [0.07, 0, -0.32], lfR: [82, 8] }],
    [0.85, all],
  ];
  K('hop', 0.85, away, { ...back, use: { near: 0, far: 1.2, arc: 2, w: 0.55, cost: 9, cool: 3.4, tags: ['escape'] }, next: { lunge: 0.7, balestra: 0.3 }, link: 0.62 });
  K('ink', 0.85, away, { ...back, ink: 0.08, use: { near: 0, far: 2, arc: 2.4, w: 1.3, cost: 12, cool: 14, tags: ['escape'], when: m => m.f.pressed() } });
  // ── what he had behind his back
  K(
    'unveil',
    2.0,
    [
      [0, all],
      [0.3, { hip: [0, -0.04, -0.05], hipR: [0, 34, 0], ch: [-7, 30, 0], hd: [8, -46, -6], rh: [-0.34, -0.34, 0.26], sw: [-26, -24], x1: [0.4] }],
      [0.62, { lh: [0.36, -0.28, -0.12], la: [60, 40], ch: [-4, 16, 0], hd: [4, -30, 0] }],
      [0.95, { lh: [0.42, 0.14, 0.3], la: [20, 70], ch: [-6, -6, 3], hipR: [0, 18, 0], hd: [2, -4, 4], x1: [1], x2: [1] }],
      [1.45, { lh: [0.44, 0.2, 0.28], la: [20, 74], ch: [-8, -8, 3], hd: [5, 0, 6], x1: [0.9], x2: [1] }],
      [2.0, { ...all, lh: [0.34, 0.12, -0.3], la: [150, 60], x2: [0.3] }],
    ],
    { hit: [[1.9, 1.91]], edge: false, swing: false, trail: false, peak: 0.1, release: 1.85, hold: 0, dmg: 0, armour: true, track: 0.6, next: { whip: 3 }, link: 1.55 },
  );
  K(
    'whip',
    1.75,
    [
      [0, { ...all, lh: [0.34, 0.12, -0.3], la: [150, 60], x2: [0.3] }],
      [0.3, { lh: [0.46, 0.18, -0.3], la: [150, 50], ch: [-1, 44, -5], hipR: [2, 48, 0], hip: [0, -0.17, -0.09], hd: [-5, -68, 0], rh: [-0.24, -0.2, 0.32], sw: [-14, -6], x1: [0.4], x2: [0.9] }],
      [0.54, { lh: [0.5, 0.24, -0.36], la: [150, 40], ch: [-3, 50, -7], hip: [0, -0.18, -0.11], hd: [-5, -74, 0], x1: [0.6], x2: [1] }],
      [0.66, { lh: [0.2, 0.06, 0.6], la: [0, 4], ch: [16, -22, 0], hipR: [6, 6, 0], hip: [0, -0.24, 0.14], hd: [-14, 18, 0], rh: [-0.42, -0.2, 0.06], sw: [-46, -8], lf: [0.12, 0, -0.32], lfR: [70, 26], x2: [0] }],
      [0.84, { lh: [0.2, 0.04, 0.58], ch: [15, -20, 0], hip: [0, -0.24, 0.12] }],
      [1.1, { lh: [0.32, 0, 0.3], la: [20, 10], ch: [6, 6, 0], hip: [0, -0.2, 0], hd: [-8, -20, 0], rh: [-0.3, -0.16, 0.3], sw: [-20, 2], x2: [0.5] }],
      [1.75, { ...all, lh: [0.34, 0.12, -0.3], la: [150, 60], x2: [0.3] }],
    ],
    {
      hit: [[0.62, 0.78]],
      peak: 0.54,
      dmg: 11,
      hue: 'rose',
      feeler: true,
      swing: 'fencerWhip',
      fast: 0,
      trail: false,
      uses: 'armL',
      hold: 0.4,
      use: { near: 1.5, far: 4.4, arc: 0.4, w: 1.2, cost: 18, cool: 6, tags: ['chase', 'opener', 'punish'], when: m => m.f.bare > 0.9 && !m.f.lost.feeler },
      next: { thrust: 0.9, lunge: 0.4 },
      link: 0.98,
    },
  );
  for (const k in FEN_MOVES) if (FEN_MOVES[k].hit && !FEN_MOVES[k].uses && FEN_MOVES[k].dmg) FEN_MOVES[k].uses = 'armR';

  // ── the worse part of the evening
  K(
    'open',
    3.0,
    [
      [0, all],
      [0.13, { hip: [0, -0.12, -0.2], ch: [-26, -8, 8], hd: [24, 14, 0], rh: [-0.6, 0.28, -0.04], sw: [-84, 48], x1: [1] }],
      [0.55, { hip: [0, -0.52, -0.06], hipR: [12, 14, 0], ch: [27, 6, -6], hd: [22, -4, 8], rh: [-0.2, -0.04, 0.42], sw: [6, -61], lf: [0.12, 0, -0.36], lfR: [16, 64], rf: [-0.12, 0, 0.22], rfR: [-6, 0], x1: [0.7] }],
      [1.5, { hip: [0, -0.54, -0.06], ch: [31, 4, -4], hd: [27, 4, 5], rh: [-0.2, -0.06, 0.42], sw: [6, -61], x1: [0.45] }],
      [2.4, { hip: [0, -0.5, -0.06], ch: [24, 6, -3], hd: [6, -8, 0], rh: [-0.2, -0.05, 0.42], sw: [6, -59], x1: [0.2] }],
      [3.0, all],
    ],
    { root: [[0, 0], [0.26, -0.75]] },
  );
  // he looks at what you have done to him, comes to attention, salutes it, and goes down on one knee
  K('kneel', 3.35, [
    [0, all],
    [0.2, { hip: [0.01, -0.2, -0.12], ch: [26, 6, 6], hd: [16, 0, 4], rh: [-0.42, -0.44, 0.2], sw: [-20, -30], lh: [0.12, -0.2, 0.2], la: [90, 20], x1: [0.8] }],
    [0.75, { hip: [0, -0.14, -0.1], ch: [22, 2, 3], hd: [30, 6, 0], lh: [0.08, -0.12, 0.19], rh: [-0.4, -0.46, 0.22], sw: [-14, -36], lf: [0.09, 0, -0.16], lfR: [50, 0], rf: [-0.08, 0, 0.1] }],
    [1.3, { hip: [0, -0.02, -0.02], hipR: [0, 8, 0], ch: [-6, 4, 0], hd: [1, -6, 0], rh: [-0.06, 0.12, 0.3], sw: [2, 86], lf: [0.075, 0, -0.045], lfR: [38, 0], rf: [-0.055, 0, 0.03], rfR: [-10, 0], x1: [0.05] }],
    [1.9, { ch: [-7, 4, 0], hd: [4, -5, 0], rh: [-0.06, 0.12, 0.3], sw: [2, 87], hip: [0, -0.02, -0.02] }],
    [2.2, { ch: [4, -4, 2], hd: [10, 0, 0], rh: [-0.5, -0.42, 0.26], sw: [-30, -36], hip: [0, -0.1, -0.02], lh: [0.14, -0.3, 0.12] }],
    [2.75, { hip: [0, -0.54, 0], hipR: [8, 8, 0], ch: [26, 4, 3], hd: [28, 0, 6], rh: [-0.42, -0.66, 0.24], sw: [-20, -10], lf: [0.12, 0, -0.34], lfR: [14, 66], rf: [-0.11, 0, 0.18] }],
    [3.35, { hip: [0, -0.56, 0.02], ch: [38, 2, 5], hd: [36, 0, 10], rh: [-0.44, -0.7, 0.2], sw: [-24, -8] }],
  ]);
}

// ───── the mantle: seven strands of four, from the left of his chest round his back to the right shoulder blade. It hangs like a cape and drags through the
// water like one, but it is his skin: it remembers its shape, can be spread, and the fin along its hem is never still
const FEN_CAPE = 22,
  FEN_FACE = 50,
  FEN_FEELER = 62,
  FEN_HAT = 67;
class FencerMantle {
  constructor(rig) {
    const n = (this.n = 7),
      m = (this.m = 4),
      N = n * m;
    this.g = rig;
    this.p = new Float32Array(N * 3); // where it is, and was
    this.q = new Float32Array(N * 3);
    this.d = new Float32Array(N * 3); // where it is drawn: with the ripple
    this.l = new Float32Array(N); // to the joint above
    this.s = new Float32Array(N); // to the strand beside
    this.C = new Float32Array(8 * 8);
    this.W = new Float32Array(n * 3);
    this.out = [];
    this.rest = [];
    this.home = [];
    this.ph = random() * TAU;
    this.yaw = rig.yaw || 0;
    const b = rig.b,
      c = b[3];
    for (let i = 0; i < n; i++) {
      const o = FEN_CAPE + i * m;
      this.out.push(vnorm([b[o + 1][0], 0, b[o + 1][2]]));
      for (let k = 0; k < m; k++) {
        const a = b[o + k],
          up = k ? b[o + k - 1] : null;
        if (up) this.l[i * m + k] = vdist(up, a);
        if (i + 1 < n) this.s[i * m + k] = vdist(a, b[o + m + k]);
        this.rest.push(qconj(qlookY(vnorm(k < m - 1 ? vsub(b[o + k + 1], a) : vsub(a, up)), this.out[i])));
        this.home.push(vsub(a, c));
      }
    }
    this.fresh = true;
  }
  // flare 0..1 spreads it, lively 0..1 is how hard the fin works, hold how well it remembers its shape (0 once he is dead)
  step(dt, t, floor, flare, lively, hold) {
    const { g, p, q, d, l, n, m, C, W } = this,
      P = g.P,
      N = n * m;
    // it hangs from the shoulders, so it faces where they do
    const u = qrot(g.R[3], [0, 0, 1]),
      e = hyp(u[0], u[2]);
    if (e > 0.35) this.yaw = atan2(u[0], u[2]);
    const sy = sin(this.yaw),
      cy = cos(this.yaw);
    for (let i = 0; i < n; i++) {
      const o = i * m * 3,
        r = g.attach(3, g.bind[FEN_CAPE + i * m]);
      if (this.fresh || abs(r[0] - p[o]) + abs(r[2] - p[o + 2]) > 2.5)
        for (let k = 0; k < m; k++) {
          const a = g.attach(3, g.bind[FEN_CAPE + i * m + k]);
          for (let c = 0; c < 3; c++) p[o + k * 3 + c] = q[o + k * 3 + c] = a[c];
        }
      p[o] = r[0];
      p[o + 1] = r[1];
      p[o + 2] = r[2];
    }
    this.fresh = false;
    const cap = (c, a, b, r) => {
      const o = c * 8,
        x = P[b][0] - P[a][0],
        y = P[b][1] - P[a][1],
        z = P[b][2] - P[a][2];
      C[o] = P[a][0];
      C[o + 1] = P[a][1];
      C[o + 2] = P[a][2];
      C[o + 3] = x;
      C[o + 4] = y;
      C[o + 5] = z;
      C[o + 6] = r;
      C[o + 7] = 1 / (x * x + y * y + z * z + 1e-9);
    };
    cap(0, 14, 15, 0.135);
    cap(1, 18, 19, 0.135);
    cap(2, 15, 16, 0.085);
    cap(3, 19, 20, 0.085);
    cap(4, 1, 3, 0.17);
    cap(5, 7, 8, 0.105);
    cap(6, 8, 9, 0.1);
    const wx = drift(t * 0.31 + 3) * 1.5,
      wz = drift(t * 0.27 + 9) * 1.5;
    for (let i = 0; i < n; i++) {
      W[i * 3] = wx + 0.9 * drift(t * 0.55 + i * 0.8);
      W[i * 3 + 1] = 0.9 * drift(t * 0.4 + i * 0.7 + 40);
      W[i * 3 + 2] = wz + 0.9 * drift(t * 0.5 + i * 0.9 + 80);
    }
    const n2 = dt > 0.021 ? 2 : 1,
      h = min(dt, 0.04) / n2;
    if (h > 0)
      for (let z = 0; z < n2; z++) {
        drownedMove(p, q, n, m, h, exp(-3.2 * h), -3.6, W);
        if (hold > 0)
          for (let i = 0; i < N; i++) {
            const k = i % m;
            if (!k) continue;
            // back toward the shape it has when he stands still, more firmly near the shoulder
            const f = 1 - exp(-hold * (k === 1 ? 5 : k === 2 ? 2.6 : 1.5) * (1 + 3 * flare) * h),
              a = this.home[i],
              w = 1 + flare * 0.17 * k,
              x = a[0] * w,
              zz = a[2] * w,
              o = i * 3;
            p[o] += (P[3][0] + cy * x + sy * zz - p[o]) * f;
            p[o + 1] += (P[3][1] + a[1] + flare * 0.02 * k * k - p[o + 1]) * f;
            p[o + 2] += (P[3][2] - sy * x + cy * zz - p[o + 2]) * f;
          }
        this.span();
        drownedHold(p, l, n, m);
        drownedPush(p, n, m, C, 5);
        this.over(5, sy, cy);
        this.over(6, sy, cy);
        this.over(0, sy, cy);
        drownedHold(p, l, n, m);
      }
    for (let i = 0; i < N; i++) if (i % m && p[i * 3 + 1] < floor + 0.03) p[i * 3 + 1] = floor + 0.03;
    // the fin: a wave that runs round the hem, and down both edges
    this.ph = (this.ph + dt * (4.2 + 6 * lively)) % (TAU * 100);
    d.set(p);
    const A = (0.03 + 0.036 * lively) * (0.25 + 0.75 * sat(hold)),
      G_ = g.R;
    for (let i = 0; i < n; i++) {
      const u = this.out[i],
        x = cy * u[0] + sy * u[2],
        z = cy * u[2] - sy * u[0],
        o = i * m * 3,
        a = this.ph - i * 1.3,
        edge = i === 0 || i === n - 1 ? 0.75 : 0;
      for (let k = 1; k < m; k++) {
        const w = k === 3 ? A * sin(a) : k === 2 ? A * (0.38 * sin(a + 1) + edge * sin(this.ph + 2)) : A * edge * 0.6 * sin(this.ph + 4);
        d[o + k * 3] += x * w;
        d[o + k * 3 + 2] += z * w;
        if (k === 3) d[o + 10] += A * 0.3 * cos(a);
      }
      const z0 = qrot(G_[3], u);
      let f = z0;
      for (let k = 0; k < m; k++) {
        const j = o + k * 3,
          e = k < m - 1 ? j : j - 3;
        let v = vnorm([d[e + 3] - d[e], d[e + 4] - d[e + 1], d[e + 5] - d[e + 2]]);
        if (k === m - 1) {
          const c = 0.55 * (0.4 + 0.6 * lively) * cos(a) * (0.25 + 0.75 * sat(hold));
          v = vnorm([v[0] + x * c, v[1], v[2] + z * c]);
        }
        const r = qlookY(v, f);
        g.P[FEN_CAPE + i * m + k] = [d[j], d[j + 1], d[j + 2]];
        g.R[FEN_CAPE + i * m + k] = qmul(r, this.rest[i * m + k]);
        f = vlerp(z0, qrot(r, [0, 0, 1]), 0.75);
      }
    }
  }
  // the left arm and the left thigh are under it whatever happens: the cloth goes to the outside of them, even if it had got behind. Asked at the joints
  // and half-way between them, or an elbow or a knee comes through where two strands are far apart
  over(c, sy, cy) {
    const { p, C, n, m, out } = this,
      e = c * 8,
      r = C[e + 6],
      row = m * 3;
    for (let i = 0; i < 2 * n - 1; i++) {
      const i0 = i >> 1,
        si = i & 1,
        u = out[i0],
        v = out[i0 + si],
        ux = (u[0] + v[0]) / 2,
        uz = (u[2] + v[2]) / 2,
        ul = 1 / (hyp(ux, uz) || 1),
        x = (cy * ux + sy * uz) * ul,
        z = (cy * uz - sy * ux) * ul;
      for (let k = 1; k < 2 * m - 1; k++) {
        const k0 = k >> 1,
          sk = k & 1,
          o = i0 * row + k0 * 3,
          A = si * row,
          B = sk * 3,
          a = (p[o] + p[o + A] + p[o + B] + p[o + A + B]) / 4 - C[e],
          b = (p[o + 1] + p[o + A + 1] + p[o + B + 1] + p[o + A + B + 1]) / 4 - C[e + 1],
          d = (p[o + 2] + p[o + A + 2] + p[o + B + 2] + p[o + A + B + 2]) / 4 - C[e + 2],
          w = clamp((a * C[e + 3] + b * C[e + 4] + d * C[e + 5]) * C[e + 7], 0, 1),
          X = a - C[e + 3] * w,
          Y = b - C[e + 4] * w,
          Z = d - C[e + 5] * w,
          s = X * x + Z * z, // how far outside the arm it is, and how far to one side of it
          l = X * X + Y * Y + Z * Z - s * s;
        if (l > r * r || s < -0.3) continue;
        const to = Math.sqrt(r * r - l) - s;
        if (to <= 0) continue;
        for (let q = 0; q < 1 + si; q++)
          for (let j = 0; j < 1 + sk; j++) {
            if (!(k0 + j)) continue; // the shoulder holds still
            const g = o + q * A + j * 3;
            p[g] += x * to;
            p[g + 2] += z * to;
          }
      }
    }
  }
  // the strands are one skin: they cannot come far apart, and do not fold flat on each other
  span() {
    const { p, s, n, m } = this;
    for (let i = 0; i + 1 < n; i++)
      for (let k = 1; k < m; k++) {
        const a = (i * m + k) * 3,
          b = a + m * 3,
          x = p[b] - p[a],
          y = p[b + 1] - p[a + 1],
          z = p[b + 2] - p[a + 2],
          D = Math.sqrt(x * x + y * y + z * z) + 1e-9,
          R0 = s[i * m + k],
          to = clamp(D, R0 * 0.5, R0 * 1.22);
        if (to === D) continue;
        const f = ((D - to) / D) * 0.45;
        p[a] += x * f;
        p[a + 1] += y * f;
        p[a + 2] += z * f;
        p[b] -= x * f;
        p[b + 1] -= y * f;
        p[b + 2] -= z * f;
      }
  }
}

// ───── the light in his bands is a skin over his skin, one mesh for every fifth band. A cut in him goes through it, what is cut off him takes its light along,
// and far off it is as coarse as he is. The renderer asks it as it would ask a Hide (core/wounds.js)
class FencerLight {
  constructor(f, mesh) {
    this.f = f;
    this.mesh = mesh;
    this.of = null; // whose triangles are left out of `vao`, and how many he had left then
    this.left = 0;
  }
  get on() {
    const h = this.f.hides && this.f.hides[0];
    return !!h && h.line >= 0 && !!(h.on || this.f.act._lo || R.lodK < 0.5);
  }
  bind(p) {
    this.f.hides[0].bind(p);
  }
  draw(v, n) {
    const h = this.f.hides[0],
      m = this.mesh;
    gl.vertexAttrib4f(10, 0, 0, 0, 0);
    gl.vertexAttrib4f(11, 0, 0, 0, 0);
    if (!h.k) return m.draw(null, n, h.on ? 0 : this.f.act._lo);
    if (this.of !== h || this.left !== h.k) this.trim(h);
    if (!this.k) return;
    gl.bindVertexArray(this.vao);
    Mesh.tris += this.k / 3;
    Mesh.calls++;
    gl.drawElements(gl.TRIANGLES, this.k, m.itype, 0);
  }
  trim(h) {
    const d = this.mesh.cpu,
      gone = Uint8Array.from(this.under(h), i => h.gone[i]),
      ix = new d.ix.constructor(d.k);
    this.of = h;
    this.left = h.k;
    this.k = carveKeep(d.ix, d.k, gone, ix);
    if (!this.vao) {
      this.vao = this.mesh.mkvao(null, null, 0);
      this.ib = gl.createBuffer();
    }
    gl.bindVertexArray(this.vao);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.ib);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, ix.subarray(0, max(3, this.k)), gl.STATIC_DRAW);
    gl.bindVertexArray(null);
  }
  // which corner of the body lies under each of these: the nearest one as he stands in his first pose. (The place in the picture told it before, but the light body of a phone
  // has lost many of those corners: one in six was told another, and where an arm had been cut off, bits of its light stayed hanging in the water)
  under(h) {
    const m = this.mesh;
    if (m.under) return m.under;
    const d = m.cpu, u = new Uint16Array(d.ab), st = d.st >> 1, k = d.ext / 65535, P = h.an.pos, S = 0.05,
      cells = (h.mesh.cells = h.mesh.cells || new Map()), key = (x, y, z) => (floor(x / S) + 64) * 16384 + (floor(y / S) + 64) * 128 + floor(z / S) + 64;
    if (!cells.size)
      for (let i = 0; i < h.an.n; i++) {
        const c = key(P[i * 3], P[i * 3 + 1], P[i * 3 + 2]), l = cells.get(c);
        l ? l.push(i) : cells.set(c, [i]);
      }
    m.under = new Uint32Array(m.n);
    for (let i = 0; i < m.n; i++) {
      const x = d.lo[0] + u[i * st] * k, y = d.lo[1] + u[i * st + 1] * k, z = d.lo[2] + u[i * st + 2] * k;
      let b = 0, best = 1e9;
      for (let r = 1; r < 5 && best > (r - 1) * S * (r - 1) * S; r++)
        for (let a = -r; a <= r; a++) for (let e = -r; e <= r; e++) for (let c = -r; c <= r; c++) {
          if (r > 1 && max(abs(a), abs(e), abs(c)) < r) continue; // looked into before
          const l = cells.get(key(x + a * S, y + e * S, z + c * S));
          if (l) for (const v of l) {
            const q = (P[v * 3] - x) ** 2 + (P[v * 3 + 1] - y) ** 2 + (P[v * 3 + 2] - z) ** 2;
            if (q < best) (best = q), (b = v);
          }
        }
      m.under[i] = b;
    }
    return m.under;
  }
  free() {
    if (this.vao) gl.deleteVertexArray(this.vao);
    if (this.ib) gl.deleteBuffer(this.ib);
    this.vao = this.ib = this.of = null;
  }
}
// ───── the arms round his mouth: a moustache (50 left, 53 right) and a pointed beard (56 left, 59 right), three joints each, always a little late
class FencerWhiskers {
  constructor(rig) {
    this.g = rig;
    this.S = new Springs(24, 15, 0.42);
    for (let i = 0; i < 24; i++) this.S.w[i] = [17, 13, 10][(i >> 1) % 3];
    this.at = null;
    this.v = [0, 0, 0];
    this.f = [0, 0, 0];
  }
  // open: how far they part to show the beak. curl: how pleased he is with himself. limp: there is nobody in them any more
  step(dt, t, open, curl, limp) {
    const g = this.g,
      S = this.S,
      q = g.R[5],
      b = g.bind,
      p = g.attach(5, [0, 1.92, 0.12]);
    if (this.at && dt > 1e-4) {
      const v = vmul(vsub(p, this.at), 1 / dt);
      if (vlen(v) < 14) {
        const a = qrot(qconj(q), vmul(vsub(v, this.v), clamp(1 / dt, 0, 60)));
        for (let i = 0; i < 3; i++) this.f[i] = damp(this.f[i], clamp(a[i] * 0.012, -0.8, 0.8), 18, dt);
      }
      this.v = v;
    }
    this.at = p;
    const [ax, ay, az] = this.f,
      live = 1 - limp;
    for (let j = 0; j < 4; j++) {
      const s = j % 2 ? -1 : 1;
      for (let k = 0; k < 3; k++) {
        const i = (j * 3 + k) * 2,
          w = live * (0.05 + 0.035 * k) * sin(t * (1.15 + 0.13 * j) - k * 0.9 + j * 2.1);
        if (j < 2) {
          // up and down, then forward and back
          S.t[i] = open * [0.5, 0.4, 0.35][k] + curl * [0.06, 0.2, 0.42][k] - limp * [0.75, 0.5, 0.35][k] + w - ay * 0.5;
          S.t[i + 1] = open * [0.35, 0.25, 0.2][k] + 0.7 * w - az * 0.55 + s * ax * 0.3;
        } else {
          // forward and back, then apart
          S.t[i] = open * [0.55, 0.45, 0.3][k] - curl * [0, 0.05, 0.3][k] + 0.8 * w - az * 0.7;
          S.t[i + 1] = open * [0.62, 0.3, 0.1][k] + 0.6 * w - s * ax * 0.6;
        }
      }
    }
    S.step(dt);
    for (let j = 0; j < 4; j++) {
      const s = j % 2 ? -1 : 1;
      for (let k = 0; k < 3; k++) {
        const i = (j * 3 + k) * 2,
          a = FEN_FACE + j * 3 + k,
          up = k ? a - 1 : 5,
          u = clamp(S.x[i], -1.3, 1.4),
          v = clamp(S.x[i + 1], -1.2, 1.2);
        g.P[a] = g.attach(up, b[a]);
        g.R[a] = qmul(g.R[up], j < 2 ? qmul(qaxis(0, 0, 1, s * u), qaxis(0, 1, 0, -s * v)) : qmul(qaxis(1, 0, 0, -u), qaxis(0, 0, 1, s * v)));
      }
    }
  }
}

// ───── how he keeps his distance
const FEN_PLANS = {
  // forward and back along one line, never twice the same
  measure: {
    time: [1.2, 2.6],
    want: m => (m.f.role === 'press' ? 0.95 : 0.3) - sat((m.d - 4.5) / 2) * 1.2,
    start(m) {
      m.beat = rnd(TAU);
      m.pace = rnd(0.95, 1.5);
    },
    go(m) {
      const f = m.f,
        e = m.d - m.ring() + 0.6 * sin((m.pt * TAU) / m.pace + m.beat);
      m.step(clamp(e * 2.2, -1, 1) * (e > 0 ? f.speed.walk : f.speed.back), m.way * f.speed.side * 0.22);
    },
  },
  // nobody can see him: he goes round, faster than he would let you see
  stalk: {
    time: [1.5, 3],
    want: m => (m.f.veil > 0.5 && m.d < 7 ? 1.15 + 0.4 * m.te.cunning : -1),
    start(m) {
      // toward your back, whichever way that is
      const p = G.player,
        a = wrapA(yawOf(p.pos, m.f.pos) - p.yaw);
      m.way = a > 0 ? 1 : -1;
    },
    go(m) {
      const f = m.f;
      m.step(clamp((m.d - m.ring() - 0.5) * 1.2, -1, 1) * f.speed.walk, m.way * f.speed.side * 1.3);
    },
    until: m => m.f.shown > 0.4,
  },
  // two steps back, and the colour goes out of him
  fade: {
    time: [0.7, 1.3],
    want: m => (m.f.shown < 0.6 && m.f.veil < 0.5 && m.d < 3 ? 0.9 + 0.4 * m.te.patient : -1),
    go(m) {
      m.step(-m.f.speed.back, m.way * m.f.speed.side * 0.4);
    },
    until: m => m.d > 3.8,
  },
};

class Fencer extends Walker {
  constructor(assets, row, o) {
    super(assets, row, {
      kind: 'fencer',
      mesh: 'fencer',
      bones: 'fencerRig',
      hp: 148,
      stanceMax: 96,
      r: 0.34,
      mass: 0.95,
      flinch: 13,
      blood: [0.05, 0.03, 0.09],
      speed: { walk: 1.8, run: 4.1, side: 1.4, back: 1.75, accel: 9.5, turn: 5.2 },
      stance: P_FEN,
      ease: P_FEN_EASE,
      moves: FEN_MOVES,
      gripR: [-0.723, 1.01, 0.024],
      gripL: [0.7, 1.036, 0.02],
      blade: [0.12, 1.04],
      gait: { stride: 0.72, lift: 0.7, width: 0.055, toe: 0.05, lurch: 0, sway: 0.2 },
      life: 0.75,
      trail: { life: 0.15, c: [1.5, 1.4, 1.25], c2: [0.4, 0.3, 0.32] },
      fall: { ends: [{ b: 13, p: [-0.723, 1.01, 1.06], r: 0.02, firm: 1 }] },
      noticeT: 1.95,
      ...o,
      mind: { temper: { bold: 0.5, patient: 0.6, cunning: 0.75, fear: 0.35, tempo: 1.04 }, near: 1.5, ring: 2.7, react: 0.26, eyes: { range: 12, wide: 1.25 }, plans: FEN_PLANS, ...(o.mind || {}) },
    });
    this.mantle = new FencerMantle(this.rig);
    this.face = new FencerWhiskers(this.rig);
    this.act.rim = 0.34;
    // the light in the bands: every fifth band is one mesh, so that it can run
    this.bands = Array.from({ length: 5 }, (_, i) => ({ mesh: assets['fencerBand' + i], skin: 1, row, em: 0, emc: [1, 1, 1], rim: 0.34, hide: true, copies: 1, stride: 0, noShadow: true, noRefl: true }));
    for (const b of this.bands) b.wnd = new FencerLight(this, b.mesh);
    this.acts = [this.act, ...this.bands];
    this.wave = { c: FEN_HUES.gold.slice(), k: 0, to: 0, ph: 0, rate: 2.4, all: 0 };
    this.hueT = null;
    this.veil = 0; // 0 plain to see .. 1 as good as gone
    this.shown = 0; // seconds before he can fade again
    this.pale = 0; // the start a blow gives him
    this.flareK = 0; // how far the mantle is spread
    this.bare = 0; // how much of his left hand he has stopped hiding
    this.inks = [];
    this.bits = []; // what has been cut off him
    this.lies = 2.5;
    this.fp = null; // the feeler's joints
    this.tail = 0;
    this.outAx = vnorm(vsub(this.rig.bind[FEN_FEELER + 4], this.rig.bind[FEN_FEELER]));
    this.outRest = qconj(qlookY(this.outAx, [0, 0, 1]));
    this.sawT = 0;
    this.dodged = -9;
  }
  dispose() {
    super.dispose();
    for (const b of this.bands) b.wnd.free();
  }
  stand() {
    super.stand();
    if (!this.mantle) return;
    this.mantle.fresh = true;
    this.fp = null;
  }
  reset() {
    super.reset();
    this.shown = this.veil = this.bare = this.pale = 0;
    this.unveiled = this.bowed = false;
    this.half = 0;
    this.inks.length = 0;
    this.wave.to = this.wave.k = 0;
    this.hat = null;
  }
  // it has gone badly, and he would rather be somewhere else
  pressed() {
    return this.fed > 1.5 || this.mind.fright > 0.5 || this.stance > this.stanceMax * 0.5;
  }
  show(s) {
    this.shown = max(this.shown, s);
  }
  // ───── fighting
  calm(dt) {
    super.calm(dt);
    // alone he stands a good deal, and now and then curls his moustache
    this.vain = (this.vain === undefined ? rnd(1, 5) : this.vain) - dt;
    if (this.vain < 0) this.at(0, 'hm', () => Snd.voice(this, 'idle'));
    if (this.vain < -1.6) {
      this.vain = rnd(4, 10);
      this.ev.hm = 0;
    }
  }
  fight(dt) {
    const m = this.mind,
      p = G.player;
    if (p.dead && !this.bowed && this.st > 0.8 && this.dist() < 9 && !this.crawling) {
      // it was well fought
      this.bowed = true;
      this.set('notice', FEN_MOVES.notice.dur);
      this.play(this.moves.notice, 9);
      return;
    }
    if (!p.dead && !G.cut && !this.crawling) {
      if (!this.unveiled && (this.hp < this.maxHp * 0.5 || this.lost.armR) && !this.lost.armL && !this.lost.feeler) {
        // he likes room for it
        this.half = (this.half || 0) + dt;
        if (this.dist() > 2.1 || this.half > 6) {
          this.unveiled = true;
          return this.perform('unveil');
        }
      }
      const n = this.watch();
      if (n) return this.perform(n, { sure: true, hold: 0 });
    }
    super.fight(dt);
  }
  // you have begun to swing. He sees it when a person would, and may not be there when it lands
  watch() {
    const p = G.player,
      c = p.clip,
      m = this.mind;
    if (c && c.hit && (c !== this.pc || p.ct < this.pct - 0.02)) this.sawT = G.time + 0.19 * rnd(0.9, 1.35);
    this.pc = c;
    this.pct = c ? p.ct : 0;
    if (!this.sawT || G.time < this.sawT) return null;
    this.sawT = 0;
    if (this.dist() > 2.2 || abs(wrapA(yawOf(p.pos, this.pos) - p.yaw)) > 1 || m.breath < 22 || G.time - this.dodged < 2.8) return null;
    const greed = sat(Watch.greed / 4),
      r = random();
    if (r < 0.24 + 0.2 * m.te.cunning) {
      this.dodged = G.time;
      return this.pressed() ? this.away() : 'hop';
    }
    if (r < 0.4 + 0.4 * greed && !this.lost.armR) {
      this.dodged = G.time;
      return 'sotto';
    }
    return null;
  }
  // out of reach: in a cloud, if he has it in him
  away() {
    const u = this.mind.used.ink;
    return !u || G.time - u.t > 11 ? 'ink' : 'hop';
  }
  other(dt, S) {
    // one or two he takes as anybody would. He does not stand still for a third
    if (S === 'hit' && this.fed > 1.2 && this.st > 0.16 && this.mind.breath > 14 && !this.crawling && G.time - this.dodged > 1.5) {
      this.dodged = G.time;
      return this.perform(this.away(), { sure: true, hold: 0 });
    }
    super.other(dt, S);
  }
  onMove(name, m) {
    this.wave.to = 0;
    this.hueT = m.hue && !this.feint ? m.show || 0 : null; // a feint has no light in it
    if (m.pass) {
      // he goes by on the side where there is more room
      const a = yawOf(this.pos, G.player.pos),
        q = G.player.pos,
        free = s => World.collide(q[0] + sin(a + s * 1.2) * 1.3, q[2] + cos(a + s * 1.2) * 1.3, this.r, -1e9, 1e9);
      const gap = s => {
        const [x, z] = free(s);
        return hyp(x - q[0] - sin(a + s * 1.2) * 1.3, z - q[2] - cos(a + s * 1.2) * 1.3);
      };
      const l = gap(1),
        r = gap(-1);
      this.pass = abs(l - r) > 0.05 ? (l < r ? 1 : -1) : random() < 0.5 ? 1 : -1;
    }
  }
  attack(dt) {
    super.attack(dt);
    const m = this.clip;
    if (this.state !== 'attack' || !m || !m.pass) return;
    const p = G.player,
      w = this.want;
    if (this.ct < this.release) {
      w.yaw += this.pass * atan2(0.74, max(1, dist2(this.pos, p.pos)));
      this.mark = null;
    } else if (this.ct < m.hit[0][1]) {
      // the body goes by; the point does not. It goes where you stood when he let go, whichever side he passes, and hardly follows you from there
      const A = this.aim,
        g = this.rig,
        q = (this.mark = this.mark || p.pos.slice());
      for (const i of [0, 2]) q[i] = damp(q[i], p.pos[i], 3, dt);
      A.yaw = clamp(A.yaw + wrapA(yawOf(g.swordP, q) - atan2(g.swordD[0], g.swordD[2])) * (1 - exp(-16 * dt)), -1.1, 1.1);
    } else if (this.ct > 1.02) {
      w.yaw = yawOf(this.pos, p.pos);
      w.turn = 1.7;
    }
  }
  // the light begins to run
  run(c, rate = 2.4) {
    const w = this.wave;
    w.c = FEN_HUES[c].slice();
    w.to = 1;
    w.rate = rate;
    w.all = 0;
    this.show(1.4);
    Snd.play('fencerPulse', { p: this.pos, r: { gold: 1.12, red: 0.86, blue: 1.3, rose: 1 }[c] * rnd(0.97, 1.03) });
  }
  over(P, dt) {
    const m = this.clip,
      g = GROUPS,
      S = this.state;
    if (S === 'notice' && m) {
      this.show(3.5);
      this.at(0.3, 'run', () => this.run('blue', 1.6));
      this.at(0.88, 'swish', () => Snd.play('fencerSwing', { p: this.pos, r: 0.85, v: 0.6, top: 0.2 })); // the salute
      this.at(1.2, 'dim', () => (this.wave.to = 0));
      this.at(1.49, 'stamp', () => this.stamp(0.7));
    }
    if (S === 'attack' && m) {
      if (this.hueT !== null && this.ct >= this.hueT) {
        this.hueT = null;
        this.run(m.hue, m.win ? 1.3 : 2.6);
      }
      if (m.dmg) {
        // every band at once: now
        this.at(this.release, 'now', () => {
          if (this.wave.to) this.wave.all = 1;
        });
        this.at(m.hit[m.hit.length - 1][1] + 0.05, 'dim', () => (this.wave.to = 0));
      } else if (m.win) this.at(m.win[1], 'dim', () => (this.wave.to = 0));
      if (m.drag && this.ct > m.drag[0] && this.ct < m.drag[1]) {
        const q = this.steps.f[0].p;
        FX.dust([q[0], q[1], q[2]], 2, 0.5);
      }
      if (m.stamp) this.at(m.stamp, 'stamp', () => this.stamp(1));
      if (m.ink) this.at(m.ink, 'ink', () => this.squirt());
      if (m.name === 'unveil') {
        this.bare = max(this.bare, smooth(0.35, 0.9, this.ct));
        this.at(0.85, 'rose', () => this.run('rose', 1.8));
        this.at(1.5, 'dim', () => (this.wave.to = 0));
      }
    }
    if (this.unveiled) this.bare = damp(this.bare, 1, 4, dt);
    // clips that say nothing about the left arm leave it where he keeps it now
    if (m && !m.left && this.bare > 0.01) this.leftUp(P, this.bare);
    if (!this.roused && this.vain < 0 && S === 'calm') P[g.x2.o] = max(P[g.x2.o], sin(clamp(-this.vain / 1.6, 0, 1) * PI));
  }
  // nothing left to hide: the other arm goes up behind him, as a fencing master would have it, only that it does not end where an arm ends
  leftUp(P, k) {
    const g = GROUPS,
      L = [0.34, 0.12, -0.3];
    for (let i = 0; i < 3; i++) P[g.lh.o + i] = lerp(P[g.lh.o + i], L[i], k);
    P[g.la.o] = lerp(P[g.la.o], 2.6, k);
    P[g.la.o + 1] = lerp(P[g.la.o + 1], 1.05, k);
  }
  standing(B, dt) {
    const g = GROUPS,
      t = this.sway.t,
      k = this.mood;
    if (this.bare > 0.01) this.leftUp(B, this.bare * k);
    // on his toes, and the point draws small circles in front of your face
    B[g.hip.o + 1] += 0.014 * k * abs(sin(t * 3.1));
    B[g.sw.o] += 0.05 * k * sin(t * 2.7);
    B[g.sw.o + 1] += 0.045 * k * cos(t * 2.7);
  }
  stamp(k) {
    const f = this.steps.f[1].p;
    Snd.play('fencerStep', { p: f, v: 1.5 * k, r: 0.72 });
    Snd.play('clatter', { p: f, v: 0.16 * k, r: 1.5 });
    FX.dust([f[0], f[1], f[2]], 5, 0.4 * k);
  }
  step(i, f, k) {
    super.step(i, f, k);
    if (f.p[1] > -0.01) {
      if (this.veil > 0.35) FX.dust(f.p, 3, 0.3 + 0.12 * k); // that much of him can always be seen
    }
  }
  // ───── being fought
  ghostly() {
    const m = this.clip;
    return this.state === 'attack' && m && m.iframe && this.ct > m.iframe[0] && this.ct < m.iframe[1];
  }
  caps() {
    if (this.ghostly()) return [];
    return super.caps();
  }
  hurt(d, poise, h) {
    if (this.ghostly()) return 'none';
    const m = this.clip;
    if (this.state === 'attack' && m && m.win && this.ct > m.win[0] && this.ct < m.win[1] && !this.ev.met && !h.hook && h.by && abs(this.ang()) < 1.5) {
      if (!h.heavy) return this.turned(h);
      poise *= 1.6; // a parry is no use against a thing like that
    }
    this.show(4.5);
    this.pale = max(this.pale, 0.3); // (the blood goes out of his skin, and comes back: no flash, one long breath)
    if (h.bone === FEN_HAT || (h.bone === 5 && h.heavy)) this.hat = h.v || [0, 0, 0];
    return super.hurt(d, poise, h);
  }
  // his hat is only put on: a blow that touches it takes it, and so does the ground. There is nothing of him in it, so nothing runs out of it
  doff(v) {
    const h = Wounds.ready(this)[0];
    this.hat = null;
    if (this.lost.hat || !h) return;
    this.lost.hat = true;
    const side = Float32Array.from(h.an.dom, b => (b === FEN_HAT ? 1 : -1)),
      q = BodyParts.part(this, h, side, { n: null, matter: 'cloth', seed: random(), v, id: 'hat' });
    if (q) Object.assign(q, { sound: 'clothSnap', blood: SPILLS.water, floats: 1.12 });
  }
  // your blade on his: it slides off, and he is already coming back along it
  turned(h) {
    this.ev.met = 1;
    this.hitT = 0.1;
    this.wave.all = 1;
    FX.sparks(h.p, 16, vmul(h.dir, -1), [2.2, 2.1, 1.8], 5);
    FX.flash(h.p, 0.8, [0.5, 1.2, 2], 0.18);
    Snd.play('fencerClash', { p: this.pos, v: 1.1 });
    this.mind.tell('landed');
    G.after(0.08, () => {
      if (this.state === 'attack' && this.move === 'ward' && !this.dead && !G.player.dead) this.perform('riposte', { sure: true, wind: 1, hold: 0 });
    });
    return 'metal';
  }
  parried() {
    super.parried();
    this.show(6);
  }
  breakOpen(t) {
    super.breakOpen(t);
    this.show(t + 1);
  }
  // a flare: there he is
  pop(p, r) {
    if (this.inks.length) this.clear(p, r + 1.5);
    if (this.dead || dist2(this.pos, p) > r + 1.6) return;
    const hid = this.veil > 0.4;
    this.show(6);
    if (!hid) return;
    this.veil = 0.25;
    this.pale = 1.4;
    this.mind.cool = max(this.mind.cool, 0.9);
    Snd.voice(this, 'hurt');
    if (this.state === 'fight') this.reel({ dir: dirY(yawOf(p, this.pos)), p: this.core() }, 0.9);
  }
  onLose(part, h) {
    super.onLose(part, h);
    this.show(6);
    this.bits.push({ a: Debris.pieces[Debris.pieces.length - 1].act, t: 0 });
    this.mind.next = null; // whatever he had in mind, he had it in mind with that arm
    if (part.id === 'feeler' || part.id === 'armL') this.unveiled = true;
  }
  // ───── the feeler has you: a step and a half nearer than you were
  onLanded(m) {
    if (!m.feeler) return;
    this.tug = { t: 0 };
    if (!this.lost.armR) this.mind.next = 'thrust';
  }
  pull(dt) {
    const p = G.player,
      T = this.tug;
    T.t += dt;
    if (T.t > 0.34 || p.dead || p.state === 'roll' || this.state !== 'attack') return (this.tug = null);
    const a = yawOf(p.pos, this.pos),
      v = 5.4 * sin((T.t / 0.34) * PI) * sat((this.dist() - 0.9) * 1.4) * dt,
      [x, z] = World.collide(p.pos[0] + sin(a) * v, p.pos[2] + cos(a) * v, p.r, -1e9, 1e9);
    p.pos[0] = x;
    p.pos[2] = z;
  }
  // ───── ink
  squirt() {
    const p = this.rig.attach(1, [0, 1.15, 0.1]),
      y = World.height(p[0], p[2]);
    Snd.play('fencerInk', { p });
    this.show(0.3);
    this.shown = min(this.shown, 0.3);
    this.inks.push({ p: [p[0], y + 0.9, p[2]], t: 0, T: 4.6, n: 0 });
    // something his own height, for as long as it takes to be fooled by it
    for (let i = 0; i < 20 * FX.q; i++) {
      const u = random(),
        a = rnd(TAU),
        r = 0.2 * rnd(0.3, 1);
      this.sepia([p[0] + sin(a) * r, y + 0.2 + 1.6 * u, p[2] + cos(a) * r], [sin(a) * rnd(0.3, 1.1), rnd(-0.1, 0.4), cos(a) * rnd(0.3, 1.1)], rnd(0.2, 0.32), rnd(0.65, 1), rnd(1.8, 3.2), 0.96);
    }
    this.fingers([p[0], y + 1, p[2]], 7, 1.5, 0.75);
  }
  // one puff of it: black where it is thick, brown where it thins
  sepia(p, v, s, s1, l, a) {
    const k = rnd(0.7, 1.5);
    FX.add({ p, v, t: 1, s, s1, c: [0.016 * k, 0.0085 * k, 0.0065 * k], a, l, d: 2.3, w: rnd(-0.5, 0.5), sw: 0.5, fi: 0.04 });
  }
  // and the fingers it goes out in: each a row of puffs of which the smallest goes furthest, bending as it slows
  fingers(p, n, v, tall) {
    for (let i = 0; i < n * FX.q; i++) {
      const a = rnd(TAU),
        up = rnd(-0.35, 0.6),
        bend = rnd(-0.22, 0.22),
        y = p[1] + rnd(-1, 1) * tall;
      for (let k = 0; k < 5; k++) {
        const b = a + bend * k,
          w = v * (0.55 + 0.42 * k);
        this.sepia([p[0] + sin(a) * 0.2, y, p[2] + cos(a) * 0.2], [sin(b) * w, (up + 0.05 * k * k * bend) * w, cos(b) * w], 0.17 - 0.026 * k, 0.4 - 0.062 * k, rnd(1.1, 1.6) - 0.09 * k, 0.94);
      }
    }
  }
  // the ink he had left when he died
  drain(k) {
    const p = this.core();
    Snd.play('fencerInk', { p, v: 0.6 + 0.4 * k, r: 0.8 });
    this.inks.push({ p: [p[0], World.height(p[0], p[2]) + 0.35, p[2]], t: 3.4 - 1.6 * k, T: 6, n: 0 });
    for (let i = 0; i < 14 * k * FX.q; i++) {
      const d = vnorm([rnd(-1, 1), rnd(-0.1, 1), rnd(-1, 1)]);
      this.sepia(vmad(p, d, 0.12), vmul(d, rnd(0.4, 2.2)), rnd(0.14, 0.24), rnd(0.45, 0.8), rnd(1.4, 2.6), 0.9);
    }
    this.fingers(p, 5 * k, 1.4, 0.2);
  }
  clear(p, r) {
    for (const k of this.inks)
      if (dist2(k.p, p) < r + 1.4) {
        k.t = k.T;
        FX.embers(k.p, 26, 1.8, [1.6, 0.75, 0.3]);
        for (let i = 0; i < 8 * FX.q; i++) FX.add({ p: vadd(k.p, [rnd(-0.6, 0.6), rnd(-0.6, 0.6), rnd(-0.6, 0.6)]), v: [rnd(-1.4, 1.4), rnd(0.2, 1.2), rnd(-1.4, 1.4)], t: 1, s: 0.3, s1: 1, c: [0.09, 0.07, 0.06], a: 0.3, l: 0.8, d: 2 });
      }
  }
  cloud(dt) {
    for (const k of this.inks) {
      k.t += dt;
      const u = k.t / k.T;
      k.n += dt * 15 * FX.q * (1 - u * u);
      while (k.n > 1) {
        k.n--;
        const a = rnd(TAU),
          r = (0.35 + 0.85 * sat(k.t * 1.2)) * sqrt(random());
        this.sepia([k.p[0] + sin(a) * r, k.p[1] + rnd(-0.75, 0.75), k.p[2] + cos(a) * r], [rnd(-0.12, 0.12), rnd(0, 0.16), rnd(-0.12, 0.12)], rnd(0.32, 0.5), rnd(0.8, 1.2), rnd(1.2, 2.1), 0.85 * (1 - u * 0.6));
      }
    }
    this.inks = this.inks.filter(k => k.t < k.T);
  }
  // ───── dying
  die(h) {
    this.show(99);
    this.wave.to = 0;
    const calm = !(h && h.heavy) && !this.crawling && !this.lost.armR && !this.fall.on && !/^(open|down|rise)$/.test(this.state);
    if (!calm) {
      this.colours = 0.35;
      return super.die(h);
    }
    // he will not be hurried
    Creature.prototype.die.call(this, h);
    this.how = 'kneel';
    this.play(this.moves.kneel, 12);
    this.kneelT = 3.2;
    this.lies = 3.9;
    this.colours = 1.35;
  }
  dying(dt) {
    super.dying(dt);
    if (this.how === 'kneel' && !this.fall.on) this.at(1.88, 'swish', () => Snd.play('fencerSwing', { p: this.pos, r: 0.75, v: 0.5, top: 0.22 }));
  }
  weapon(m) {
    if (m.feeler) return this.fp ? [this.rig.P[9], this.fp[4], 0.15] : null;
    return [this.along(m.cut ? 0.1 : -0.05), this.along(this.blade[1]), m.cut ? 0.1 : 0.085];
  }
  look() {
    // he watches the hand he is showing you
    if (this.state === 'attack' && this.move === 'unveil' && this.ct > 0.7 && this.ct < 1.35 && this.fp) return this.fp[3];
    return super.look();
  }
  // ───── bones past the first twenty-two
  extras(P, dt) {
    const g = this.rig,
      G_ = GROUPS,
      S = this.state,
      m = this.clip,
      hot = S === 'attack' && m && m.dmg ? 1 : this.roused ? 0.55 : 0.12,
      floor = g.ground(this.pos[0], this.pos[2]);
    this.flareK = damp(this.flareK, S === 'attack' && m && (m.win || m.name === 'unveil') ? 0.85 : S === 'notice' && this.ct > 0.3 && this.ct < 1.2 ? 0.5 : 0, 5, dt);
    this.live = damp(this.live || 0, this.dead ? 0 : hot, 4, dt);
    this.mantle.step(dt, G.time, floor, this.flareK, this.live, this.dead ? (this.fall.on ? 0 : 0.7) : this.fall.on ? 0.25 : 1);
    const cry = this.hitT > 0.2 ? 0.8 : S === 'open' || S === 'spit' ? 0.5 : 0;
    this.face.step(dt, G.time + this.seed, clamp(P[G_.x1.o] + cry, 0, 1), clamp(P[G_.x2.o], 0, 1), this.dead ? smooth(0.4, 2, this.deadT) : 0);
    g.P[FEN_HAT] = g.attach(5, g.bind[FEN_HAT]);
    g.R[FEN_HAT] = g.R[5];
    this.feeler(dt, floor);
  }
  // what his left arm ends in: five joints. Coiled flat on his back while it is a secret; after that it stands up behind him and looks at you
  feeler(dt, floor) {
    const g = this.rig,
      H = g.P[9],
      q = g.R[9],
      f = qrot(q, this.outAx),
      n = qrot(q, [0, 0, 1]),
      m = this.clip,
      t = G.time + this.seed,
      out = this.bare,
      lash = this.state === 'attack' && m && m.feeler ? this.ct : -1,
      L = 0.09,
      T = [];
    // each joint turns the way on: a coil, or a question mark that sways
    let p = vmad(H, f, 0.05),
      a = 0,
      b = 0;
    const down = vmul(n, -1),
      side = vcross(f, n);
    T.push(p);
    for (let i = 1; i < 5; i++) {
      a += lerp(1.02 + 0.06 * sin(t * 0.9 + i), 0.42 * sin(t * 1.3 - i * 0.8) + 0.16 + (lash >= 0 ? 0.35 : 0), out);
      b += out * 0.3 * sin(t * 0.9 - i * 0.9);
      const d = vnorm(vadd(vadd(vmul(f, cos(a)), vmul(down, sin(a) * lerp(1, -1, out))), vmul(side, sin(b))));
      p = vmad(p, d, L * lerp(1, 1.12, out));
      T.push(p);
    }
    let fast = 0;
    if (lash > 0.54 && lash < 1.2) {
      if (lash < this.release || !this.lashTo) {
        const e = G.player.pos;
        this.lashTo = [e[0], e[1] + 1.18, e[2]];
      }
      const to = vsub(this.lashTo, H),
        D = vnorm(to),
        far = min(vlen(to) + 0.12, 5.2),
        e = smooth(0.55, 0.66, lash) * (1 - smooth(0.86, 1.18, lash)),
        up = 0.22 * (1 - smooth(0.6, 0.7, lash)) + 0.1 * sin(lash * 40) * (lash > 0.68 ? exp(-(lash - 0.68) * 9) : 0);
      for (let i = 0; i < 5; i++) {
        const u = (i + 1) / 5,
          w = vmad(H, D, (far - 0.1) * u);
        w[1] += up * sin(u * PI);
        T[i] = vlerp(T[i], w, e);
      }
      fast = 1;
    } else this.lashTo = null;
    if (!this.fp || vdist(this.fp[0], T[0]) > 1.5) this.fp = T.map(x => x.slice());
    const F = this.fp;
    for (let i = 0; i < 5; i++) {
      const k = 1 - exp(-(fast ? 60 : [60, 34, 24, 18, 14][i]) * dt);
      F[i] = i ? vlerp(F[i], T[i], this.dead ? k * 0.4 : k) : T[0];
      if (this.dead && i) F[i][1] -= 1.6 * dt * i * 0.4;
      if (i) {
        const d = vsub(F[i], F[i - 1]),
          l = vlen(d),
          c = clamp(l, 0.055, fast ? 9 : 0.13);
        if (l > 1e-5 && c !== l) F[i] = vmad(F[i - 1], d, c / l);
        F[i][1] = max(F[i][1], floor + 0.03);
      }
    }
    for (let i = 0; i < 5; i++) {
      const d = i < 4 ? vsub(F[i + 1], F[i]) : vsub(F[4], F[3]);
      g.P[FEN_FEELER + i] = F[i];
      g.R[FEN_FEELER + i] = qmul(qlookY(vlen(d) > 1e-4 ? vnorm(d) : f, side), this.outRest);
    }
  }
  // ───── colour
  glow(dt) {
    super.glow(dt);
    const w = this.wave,
      a = this.act,
      S = this.state;
    this.shown = max(0, this.shown - dt);
    this.cloud(dt);
    for (const b of this.bits) if (b.t < 4) this.twitch(b, dt);
    if (this.tug) this.pull(dt);
    if (this.hat && !Wounds.blows.some(b => b.on && b.foe === this)) this.doff(this.hat);
    // what lies under his light is worked out before he can lose a limb, one mesh a picture
    if (this.hides && this.hides.length && this.known !== 5) (this.known = this.known || 0), this.bands[this.known++].wnd.under(this.hides[0]);
    if (this.fall.on && !this.lost.hat && this.rig.P[5][1] < World.height(this.pos[0], this.pos[2]) + 0.26) this.doff([this.push[0] * 2, 1, this.push[1] * 2]);
    // the veil comes down slowly and goes up at once
    const hid = !this.dead && !this.crawling && !this.fall.on && this.shown <= 0 && w.to === 0 && (S === 'calm' || S === 'wary' || S === 'fight' || (S === 'attack' && this.clip && this.clip.ink)) && !G.player.dead;
    this.veil = damp(this.veil, hid ? (S === 'calm' ? 1 : 0.92) : 0, hid ? 1.5 : 11, dt);
    if (this.veil < 0.004) this.veil = 0;
    const v = this.veil,
      open = this.open > 0;
    this.pale = damp(this.pale, 0, this.pale > 0.35 ? 5 : 1.1, dt);
    w.k = damp(w.k, w.to, w.to > w.k ? 10 : 4.5, dt);
    w.all = damp(w.all, 0, 3.2, dt);
    w.ph = (w.ph + dt * w.rate) % 1000;
    let k = w.k,
      c = w.c;
    if (this.dead) {
      // every colour he has, once
      const u = (this.deadT - this.colours) / 1.9;
      k = u > 0 && u < 1 ? sin(PI * min(1, u * 1.25)) ** 0.7 * (u > 0.8 ? 1 - (u - 0.8) * 5 : 1) : 0;
      w.ph = this.deadT * 1.7;
      this.last = u;
    }
    for (let i = 0; i < 5; i++) {
      const b = this.bands[i],
        run = max(0, cos(TAU * (i / 5 - w.ph))) ** 3,
        e = k * lerp(run, 1, min(1, w.all)) * (1 + 0.6 * w.all);
      b.hide = a.hide || e < 0.015 || v > 0.6;
      if (b.hide) continue;
      if (this.dead) {
        const h = TAU * (this.last * 1.15 + i * 0.07);
        c = [1.5 + 1.5 * cos(h), 1.5 + 1.5 * cos(h - 2.1), 1.5 + 1.5 * cos(h - 4.2)];
      }
      b.em = e * 1.5;
      b.emc = c;
      b.tint = a.tint;
      b.flash = a.flash;
      b.dis = a.dis;
      b.rim = a.rim;
    }
    this.lit = k;
    // the line along the fin
    const out = this.dead ? 1 - smooth(this.colours + 1.2, this.colours + 2, this.deadT) : 1;
    a.em = (lerp(0.55 + 0.12 * sin(this.sway.t * 2.2), 0.12, v) + 0.7 * k) * out + this.burnV * 20;
    if (!open) a.emc = [lerp(1, c[0] * 0.5, k * 0.6), lerp(1, c[1] * 0.5, k * 0.6), lerp(1, c[2] * 0.5, k * 0.6)];
    // struck, he goes white; dead, he stays so
    const white = this.dead ? 0.55 * smooth(this.colours + 1.1, this.colours + 2.4, this.deadT) : 0.5 * sat(this.pale);
    let T = [1 + white * 0.7, 1 + white * 0.68, 1 + white * 0.6];
    if (v > 0) {
      const F = R.fogB,
        s = 1.35 + 0.25 * sin(this.sway.t * 5.1) * sin(this.sway.t * 1.7);
      T = [lerp(T[0], 0.34, v), lerp(T[1], 0.42, v), lerp(T[2], 0.26, v)];
      if (!a.flash) a.flash = [F[0] * s, F[1] * s, F[2] * s, v * 0.9];
      a.rim = lerp(0.34, 0.06, v);
      if (!a.dis) a.dis = [0.33 * v, 0, 0, 0];
    } else a.rim = 0.34;
    a.tint = T;
  }
  // a piece of him does not know yet that it is one: for a few seconds the colours go on, in fits, and then it is as white as the rest of him will be
  twitch(b, dt) {
    const t = (b.t += dt),
      w = exp(-t * 0.9) * (0.5 + 0.5 * sin(t * 2.1 + 1.2)), // (slow: a quick flicker at his feet, after every blow, is all one would see of the fight)
      white = 0.42 * smooth(0.6, 3.6, t) + 0.75 * w,
      h = t * 2.6;
    b.a.tint = [1 + white * 0.7, 1 + white * 0.68, 1 + white * 0.6];
    b.a.em = 1.7 * w + 0.35 * (1 - smooth(1.5, 3.6, t));
    b.a.emc = [1.2 + cos(h), 1.2 + cos(h - 2.1), 1.2 + cos(h - 4.2)];
  }
  lights(L) {
    const k = this.lit || 0,
      c = this.wave.c;
    if (k > 0.05 && !this.dead) L.push({ p: this.rig.attach(3, [-0.1, 1.5, 0.4]), c: [c[0] * k * 0.5, c[1] * k * 0.5, c[2] * k * 0.5], r: 3.6, v: 0.4 });
  }
}
if (typeof Wounds !== 'undefined')
  Wounds.body('fencer', {
    blood: 'ink',
    // pale meat like a cuttlefish's, wound in rings, and a plate of chalk where a man has ribs
    inside: { is: 'mantle', bone: [0.88, 0.86, 0.78, 0.055], own: [0.42, 0.2, 1.1, 0.5], beat: [0.9, 1.2, 0.02] },
    tough: 0.95,
    parts: [
      { id: 'armR', bone: 11, hp: 46 },
      { id: 'armL', bone: 7, hp: 40 },
      { id: 'legL', bone: 15, hp: 42 },
      { id: 'legR', bone: 19, hp: 42 },
      { id: 'feeler', bone: FEN_FEELER + 1, hp: 16 },
      { id: 'head', bone: 4, hp: 60, only: 'dead' },
    ],
    cleave: true,
  });
// no bone in him but that plate
if (typeof Skeleton !== 'undefined')
  Skeleton.body('fencer', { limbs: [], trunk: [], more: [-2, -1, 0, 1, 2].map(i => ({ bone: 3, a: [i * 0.045, 1.16 + 0.015 * i * i, 0.078 - 0.005 * i * i], b: [i * 0.034, 1.6 - 0.012 * i * i, 0.066 - 0.004 * i * i], ra: 0.02, rb: 0.014, is: 'chalk' })) });
Bestiary.add('fencer', {
  name: 'Mantle Fencer',
  cls: Fencer,
  packs: ['foe_fencer'],
  cost: 3,
  regions: { kelp: 1 },
  tags: ['elite', 'duel'],
  nacre: 60,
});

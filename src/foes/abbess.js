// ───────────────────────── Ondrel, the Hadal Abbess ─────────────────────────
const AB = {
    hip: [0, 0.1, 0],
    hipR: [3, 0, 0],
    ch: [5, 0, 0],
    hd: [12, 0, 0],
    rh: [-1.02, -0.62, 0.62],
    sw: [-12, 77],
    lh: [0.98, -0.78, 0.58],
    la: [70, -10],
    lf: [0.2, 0, 0],
    rf: [-0.2, 0, 0],
    x1: [0],
    x2: [0],
  },
  P_ABB = mkPose(AB),
  AC = {};
{
  const K = (n, d, k, o) => (AC[n] = new Clip(n, d, P_ABB, k, { lag: 1.6, ...o })),
    B0 = AB,
    all = { hip: B0.hip, hipR: B0.hipR, ch: B0.ch, hd: B0.hd, rh: B0.rh, sw: B0.sw, lh: B0.lh, la: B0.la },
    // where the first sweep ends, and the second one starts from
    OVER = {
      hip: [-0.12, -0.28, 0.42],
      hipR: [8, 44, 0],
      ch: [24, 62, -8],
      hd: [2, -46, 0],
      rh: [1.16, -1.06, 0.72],
      sw: [128, -4],
      lh: [0.6, -0.7, 0.9],
      la: B0.la,
    };
  AC.idle = new Clip(
    'idle',
    6.2,
    P_ABB,
    [
      [0, all],
      [1.6, { hip: [0.03, 0.2, 0], ch: [3, -4, 2], hd: [10, -6, 4], rh: [-1.05, -0.56, 0.6], lh: [1.02, -0.66, 0.62], sw: [-14, 75] }],
      [3.1, { hip: [0, 0.06, 0.02], ch: [7, 0, -1], hd: [14, 2, -3], rh: [-1.0, -0.66, 0.64], lh: [0.94, -0.84, 0.56], sw: [-10, 78] }],
      [4.6, { hip: [-0.03, 0.18, 0], ch: [4, 5, -2], hd: [11, 8, -5], rh: [-1.04, -0.6, 0.62], lh: [1.0, -0.7, 0.6] }],
      [6.2, all],
    ],
    { loop: true, lag: 0 },
  );
  // The heavy blows are given with both hands (x2): the left takes hold of the staff behind the right one. For a sweep she lets it run through her hands until
  // she has it by its foot (slide), and they go before it, or the rest of it would go through her
  K(
    'sweep',
    2.35,
    [
      [0, all],
      [0.24, { rh: [-1.12, -0.5, 0.62], sw: [-30, 62], lh: [0.35, -0.62, 0.95], ch: [8, 8, -2], hipR: [5, 6, -1], hip: [0.05, -0.08, 0.08] }],
      [0.5, { rh: [-1.38, -0.34, 0.2], sw: [-88, 30], ch: [2, -28, 4], hipR: [2, -18, 2], hip: [0, 0.12, -0.12], x2: [1] }],
      [
        0.88,
        {
          rh: [-1.36, -0.46, -0.44],
          sw: [-150, 12],
          ch: [-2, -58, 9],
          hipR: [1, -40, 3],
          hip: [0.12, 0.14, -0.34],
          hd: [8, 62, 0],
          lh: [-0.2, -0.5, 0.8],
        },
      ],
      [0.97, { rh: [-1.3, -0.82, 0.3], sw: [-116, -2], ch: [8, -34, 5], hipR: [4, -20, 1], hip: [0.09, 0, -0.06], hd: [7, 36, 0] }],
      [1.04, { rh: [-0.72, -1.12, 1.0], sw: [-72, -9], ch: [18, -8, 1], hipR: [6, 0, 0], hip: [0.05, -0.14, 0.18], hd: [5, 8, 0] }],
      [1.1, { rh: [0.06, -1.24, 1.26], sw: [-28, -13], ch: [26, 14, -3], hipR: [8, 13, 0], hip: [0, -0.27, 0.4], hd: [1, -4, 0] }],
      [1.15, { rh: [0.68, -1.24, 1.16], sw: [12, -14], ch: [30, 30, -5], hipR: [9, 24, 0], hip: [-0.05, -0.32, 0.5], hd: [0, -16, 0] }],
      [1.21, { rh: [1.18, -1.18, 0.92], sw: [56, -13], ch: [30, 45, -7], hipR: [9, 34, 0], hip: [-0.08, -0.34, 0.52], hd: [1, -28, 0] }],
      [1.28, { rh: [1.38, -1.12, 0.7], sw: [94, -10], ch: [28, 56, -8], hipR: [9, 41, 0], hip: [-0.11, -0.33, 0.5], hd: [2, -38, 0] }],
      [1.42, { ...OVER, x2: [1] }],
      [1.72, { rh: [1.1, -1.0, 0.86], sw: [114, -4], ch: [21, 50, -6], hipR: [7, 36, 0], hip: [-0.05, -0.24, 0.36], x2: [1] }],
      [2.02, { rh: [0.1, -0.7, 1.24], sw: [36, 44], ch: [12, 20, -2], hipR: [4, 14, 0], lh: [0.6, -0.7, 0.9], x2: [0] }],
      [2.35, all],
    ],
    {
      root: [
        [0, 0],
        [0.88, -0.5],
        [1.22, 1.3],
        [1.6, 2.0],
      ],
      slide: [
        [0.1, 0],
        [0.48, 0.95],
        [1.6, 0.95],
        [2.15, 0],
      ],
      grip2: -0.65,
      hit: [1.01, 1.27],
      dmg: 30,
      kind: 'heavy',
      chain: 1.42,
      next: 'sweep2',
      voice: true,
      whoosh: 0.98,
    },
  );
  K(
    'sweep2',
    1.95,
    [
      [0, { ...OVER, x2: [1] }],
      [0.36, { rh: [1.3, -0.74, 0.3], sw: [158, 8], ch: [12, 72, -8], hipR: [4, 52, 0], hip: [-0.12, -0.05, 0.1], hd: [4, -62, 0] }],
      [0.46, { rh: [1.2, -0.98, 0.86], sw: [118, -4], ch: [18, 48, -4], hipR: [5, 32, 0], hip: [-0.07, -0.18, 0.2], hd: [3, -46, 0] }],
      [0.54, { rh: [0.58, -1.18, 1.24], sw: [70, -11], ch: [23, 24, 0], hipR: [6, 12, 0], hip: [-0.02, -0.29, 0.34], hd: [2, -24, 0] }],
      [0.61, { rh: [-0.3, -1.24, 1.32], sw: [24, -14], ch: [26, 2, 2], hipR: [7, 0, 0], hip: [0.03, -0.34, 0.46], hd: [1, -4, 0] }],
      [0.67, { rh: [-0.86, -1.18, 1.1], sw: [-16, -13], ch: [25, -18, 4], hipR: [7, -13, 0], hip: [0.06, -0.33, 0.5], hd: [0, 14, 0] }],
      [0.74, { rh: [-1.26, -1.08, 0.78], sw: [-62, -10], ch: [22, -36, 6], hipR: [6, -26, 0], hip: [0.09, -0.3, 0.48], hd: [0, 32, 0] }],
      [0.84, { rh: [-1.4, -0.96, 0.44], sw: [-108, -5], ch: [18, -51, 7], hipR: [6, -37, 0], hip: [0.11, -0.25, 0.42], hd: [1, 45, 0] }],
      [0.96, { rh: [-1.4, -0.84, 0.2], sw: [-132, 0], ch: [14, -58, 8], hipR: [5, -42, 0], hd: [2, 52, 0], hip: [0.12, -0.2, 0.34] }],
      [1.2, { rh: [-1.38, -0.78, 0.32], sw: [-118, 8], ch: [13, -48, 6], hipR: [5, -34, 0], hip: [0.08, -0.16, 0.28], x2: [1] }],
      [1.55, { rh: [-1.2, -0.66, 0.58], sw: [-56, 52], ch: [8, -20, 3], hipR: [4, -14, 0], hip: [0, 0, 0.1], lh: [0.4, -0.6, 0.85], x2: [0] }],
      [1.95, { ...all, x2: [0] }],
    ],
    {
      root: [
        [0, 0],
        [0.4, -0.1],
        [0.75, 1.4],
        [1.1, 1.8],
      ],
      slide: [
        [0, 0.95],
        [1.1, 0.95],
        [1.7, 0],
      ],
      grip2: -0.65,
      hit: [0.52, 0.77],
      dmg: 28,
      kind: 'heavy',
      whoosh: 0.5,
    },
  );
  K(
    'slam',
    3.05,
    [
      [0, all],
      [
        0.36,
        { rh: [-0.92, -0.42, 0.82], sw: [-6, 88], ch: [12, -4, 0], hipR: [8, 0, 0], hip: [0, -0.34, 0.08], hd: [2, 0, 0], lh: [0.1, -0.7, 1.0] },
      ],
      [0.62, { rh: [-0.72, 0.4, 0.68], sw: [-2, 98], ch: [-4, -12, 0], hipR: [2, -4, 0], hip: [0, 0.2, -0.08], hd: [14, 6, 0], x2: [1] }],
      [1.05, { rh: [-0.46, 1.22, 0.2], sw: [4, 110], ch: [-22, -12, 0], hipR: [-6, -4, 0], hip: [0, 0.85, -0.35], hd: [28, 0, 0] }],
      [1.24, { rh: [-0.44, 1.34, 0.06], sw: [4, 118], ch: [-26, -12, 0], hipR: [-8, -4, 0], hip: [0, 0.92, -0.42], hd: [30, 0, 0] }],
      [1.35, { rh: [-0.48, 0.32, 1.4], sw: [7, 46], ch: [14, 2, 0], hipR: [4, 0, 0], hip: [0, 0.12, 0.3], hd: [0, 0, 0] }],
      [1.43, { rh: [-0.5, -1.16, 1.5], sw: [9, -12], ch: [42, 6, 0], hipR: [16, 4, 0], hip: [0, -0.56, 0.55], hd: [-22, 0, 0] }],
      [1.51, { rh: [-0.5, -1.0, 1.5], sw: [9, -7], ch: [37, 6, 0], hipR: [14, 4, 0], hip: [0, -0.46, 0.5], hd: [-14, 0, 0] }],
      [1.66, { rh: [-0.5, -1.14, 1.46], sw: [9, -12], ch: [41, 6, 2], hipR: [15, 4, 0], hip: [0, -0.54, 0.5], hd: [-20, 0, 0] }],
      [2.12, { rh: [-0.52, -1.12, 1.42], sw: [8, -12], ch: [39, 4, 2], hipR: [14, 3, 0], hip: [0, -0.5, 0.46], hd: [-18, 4, 0], x2: [1] }],
      [
        2.55,
        {
          rh: [-0.8, -0.86, 1.06],
          sw: [-2, 26],
          ch: [20, -2, 0],
          hipR: [8, 0, 0],
          hip: [0, -0.16, 0.2],
          hd: [2, 0, 0],
          lh: [0.5, -0.7, 0.95],
          x2: [0],
        },
      ],
      [3.05, all],
    ],
    {
      root: [
        [0, 0],
        [1.2, 0.3],
        [1.44, 1.6],
      ],
      hit: [1.3, 1.47],
      dmg: 38,
      kind: 'slam',
      slam: 1.43,
      voice: true,
      whoosh: 1.28,
      grip2: -0.95,
    },
  );
  K(
    'glide',
    2.3,
    [
      [0, all],
      [
        0.48,
        {
          lh: [1.52, 0.05, -0.42],
          la: [60, 30],
          ch: [12, 42, -7],
          hipR: [10, 26, 0],
          hip: [0, -0.05, -0.45],
          hd: [6, -34, 0],
          rh: [-1.05, -0.5, 0.35],
          sw: [-40, 66],
        },
      ],
      [0.8, { lh: [1.55, 0.12, -0.55], ch: [12, 48, -8], hip: [0, -0.02, -0.55], hd: [6, -40, 0] }],
      [0.98, { lh: [0.95, -0.75, 1.55], la: [90, 0], ch: [34, 6, 0], hip: [0, -0.5, 0.5], hd: [-10, 0, 0] }],
      [
        1.09,
        {
          lh: [-0.75, -1.2, 1.3],
          la: [140, -20],
          ch: [38, -44, 7],
          hipR: [14, -26, 0],
          hip: [0, -0.55, 0.55],
          hd: [-10, 34, 0],
          rh: [-1.3, -0.4, -0.3],
          sw: [-90, 60],
        },
      ],
      [1.45, { lh: [-0.75, -1.12, 1.3], ch: [34, -46, 7], hipR: [14, -28, 0], hip: [0, -0.45, 0.45], hd: [-8, 36, 0] }],
      [1.8, { lh: [0.25, -0.95, 1.5], la: [100, -10], ch: [22, -16, 3], hipR: [8, -10, 0], hip: [0, -0.22, 0.25], hd: [4, 14, 0] }],
      [2.3, all],
    ],
    {
      root: [
        [0, 0],
        [0.8, -0.9],
        [1.08, 5.6],
        [1.4, 6.0],
      ],
      hit: [0.9, 1.13],
      dmg: 26,
      kind: 'heavy',
      claw: true,
      voice: true,
      whoosh: 0.92,
    },
  );
  K(
    'cast',
    2.3,
    [
      [0, all],
      [0.55, { lh: [0.62, 1.2, 0.85], la: [80, 40], ch: [-10, -18, 0], hd: [-6, 10, 0], hip: [0, 0.35, -0.1] }],
      [1.6, { lh: [0.6, 1.28, 0.82], ch: [-12, -20, 0], hd: [-8, 12, 0], hip: [0, 0.4, -0.1] }],
      [2.3, all],
    ],
    { ev: 0.7 },
  );
  K(
    'plunge',
    4.3,
    [
      [0, all],
      [0.4, { hip: [0, 0.5, 0], ch: [-14, 0, 0], hd: [0, 0, 0], rh: [-1.4, 0.3, 0.2], sw: [-40, 86], lh: [1.45, 0.4, 0.2] }],
      [
        0.78,
        { hip: [0, -0.85, 0.1], ch: [36, 0, 0], hd: [14, 0, 0], rh: [-1.35, -0.75, 0.55], sw: [-34, 58], lh: [1.35, -1.05, 0.5], la: [90, -30] },
      ],
      [3.4, { hip: [0, -0.8, 0.1], ch: [34, 0, 0], hd: [10, 0, 0], rh: [-1.35, -0.72, 0.55], sw: [-34, 60], lh: [1.35, -1.0, 0.5] }],
      [4.3, all],
    ],
    { ev: 0.8 },
  );
  K(
    'sea',
    5.2,
    [
      [0, all],
      [
        0.95,
        { hip: [0, 1.45, -0.2], ch: [-18, 0, 0], hd: [-26, 0, 0], rh: [-1.36, 0.95, 0.25], sw: [-24, 82], lh: [1.42, 1.15, 0.25], la: [80, 50] },
      ],
      [4.3, { hip: [0, 1.65, -0.2], ch: [-20, 0, 0], hd: [-30, 0, 0], rh: [-1.36, 1.0, 0.25], sw: [-24, 84], lh: [1.42, 1.22, 0.25] }],
      [5.2, all],
    ],
    { ev: 1.0, cry: 0.8 },
  );
  K(
    'nova',
    3.3,
    [
      [0, all],
      [0.6, { hip: [0, 0.1, -0.2], ch: [28, 0, 0], hd: [26, 0, 0], rh: [-0.55, -0.75, 1.0], sw: [30, 64], lh: [0.4, -0.55, 1.05] }],
      [1.35, { hip: [0, -0.05, -0.25], ch: [36, 0, 0], hd: [34, 0, 0], rh: [-0.5, -0.8, 0.95], lh: [0.36, -0.6, 1.0] }],
      [1.52, { hip: [0, 0.6, 0], ch: [-28, 0, 0], hd: [-24, 0, 0], rh: [-1.62, 0.35, 0.1], sw: [-70, 66], lh: [1.7, 0.4, 0.1], la: [70, 40] }],
      [2.3, { hip: [0, 0.5, 0], ch: [-24, 0, 0], hd: [-20, 0, 0], rh: [-1.6, 0.25, 0.12], sw: [-66, 68], lh: [1.66, 0.3, 0.12] }],
      [3.3, all],
    ],
    { ev: 1.48, cry: 1.3 },
  );
  K(
    'reel',
    1.9,
    [
      [0, all],
      [0.14, { hip: [0, 0.25, -0.6], ch: [-26, 12, 8], hd: [-10, -20, 10], rh: [-1.55, 0.55, -0.1], sw: [-70, 96], lh: [1.6, 0.55, 0.0], x1: [0.3] }],
      [0.7, { hip: [0, -0.15, -0.35], ch: [22, 4, -4], hd: [18, 0, -6], rh: [-1.25, -0.6, 0.4], sw: [-30, 60], lh: [1.1, -0.8, 0.5], x1: [0] }],
      [1.9, all],
    ],
    {
      root: [
        [0, 0],
        [0.5, -1.6],
      ],
    },
  );
  K(
    'open',
    5.4,
    [
      [0, all],
      [0.16, { hip: [0, 0.3, -0.5], ch: [-30, 0, 6], hd: [-16, 0, 0], rh: [-1.6, 0.6, -0.1], sw: [-70, 96], lh: [1.65, 0.6, 0] }],
      [
        0.42,
        {
          hip: [0.1, -0.5, -0.3],
          ch: [10, 12, 8],
          hipR: [8, 4, 4],
          hd: [20, -10, 8],
          rh: [-1.2, 0.5, 0.5],
          sw: [-20, 84],
          lh: [1.5, -0.2, 0.5],
          la: [80, -20],
        },
      ],
      [
        0.85,
        {
          hip: [-0.1, -1.36, -0.1],
          ch: [44, -8, -10],
          hipR: [16, -4, -6],
          hd: [30, 4, -8],
          rh: [-1.0, 0.5, 0.72],
          sw: [0, 86],
          lh: [0.95, -1.36, 0.6],
          la: [90, -40],
        },
      ],
      [1.15, { hip: [-0.06, -1.24, -0.1], ch: [38, -6, -7], hd: [20, 2, -4], rh: [-1.0, 0.44, 0.74] }],
      // she gets halfway up it, and her hand slips
      [1.9, { hip: [-0.02, -1.1, -0.05], ch: [30, -10, -4], hipR: [12, -6, -4], hd: [4, 6, 2], rh: [-0.98, 0.34, 0.78], lh: [0.95, -1.3, 0.66] }],
      [2.2, { hip: [-0.1, -1.38, -0.12], ch: [48, -2, -10], hipR: [17, -2, -6], hd: [32, 0, -8], rh: [-1.02, 0.62, 0.68], lh: [1.0, -1.42, 0.55] }],
      [3.4, { hip: [-0.08, -1.32, -0.1], ch: [44, -4, -8], hipR: [16, -3, -5], hd: [24, -4, -4], rh: [-1.02, 0.56, 0.7], lh: [1.02, -1.4, 0.55] }],
      [4.5, { hip: [-0.06, -1.26, -0.1], ch: [42, -4, -6], hipR: [15, -3, -4], hd: [20, 0, -2], rh: [-1.02, 0.5, 0.7], lh: [1.02, -1.36, 0.58] }],
      [5.4, { ...all, hipR: B0.hipR }],
    ],
    {
      root: [
        [0, 0],
        [0.4, -1.0],
      ],
    },
  );
  // the blade is in her, and she still hangs on the crozier
  K(
    'spit',
    1.9,
    [
      [0, { hip: [0, -1.28, -0.1], hipR: [16, 0, 0], ch: [46, 0, 0], hd: [22, 0, 0], rh: [-1.02, 0.52, 0.7], sw: [0, 86], lh: [1.02, -1.4, 0.55] }],
      [0.34, { ch: [20, 0, 0], hd: [-20, 0, 0], hip: [0, -1.15, -0.25], rh: [-1.06, 0.6, 0.6], lh: [0.7, -0.6, 0.95] }],
      [0.84, { ch: [4, 6, 6], hd: [-36, 8, 0], hip: [0, -1.02, -0.35], rh: [-1.12, 0.64, 0.5], lh: [1.6, 0.0, 0.3] }],
      [1.9, { ch: [-10, 0, 0], hd: [-10, 0, 0], hip: [0, -0.4, -0.9], rh: [-1.16, 0.05, 0.46], sw: [-14, 82], lh: [1.4, 0.1, 0.2], hipR: [6, 0, 0] }],
    ],
    { root: [[0, 0]] },
  );
  K(
    'phase',
    7.2,
    [
      [0, all],
      [0.3, { hip: [0, -0.2, -0.5], ch: [16, 10, 6], hd: [10, -10, 8], lh: [0.22, 0.42, 0.62], la: [80, 60], rh: [-1.0, -0.8, 0.4], sw: [-30, 60] }],
      [1.2, { hip: [0, -0.28, -0.52], ch: [20, 4, -8], hd: [16, 14, -10], lh: [0.21, 0.38, 0.62], rh: [-0.95, -0.85, 0.45] }],
      [2.1, { hip: [0, -0.35, -0.55], ch: [22, -6, 5], hd: [20, -8, 9], lh: [0.2, 0.34, 0.62], rh: [-0.9, -0.9, 0.5] }],
      [2.75, { hip: [0, -0.4, -0.5], ch: [25, 0, 0], hd: [24, 0, 0], x1: [0.06], lh: [0.22, 0.3, 0.6] }],
      [3.02, { hip: [0, -0.1, -0.2], ch: [2, 0, 0], hd: [-4, 0, 0], x1: [0.8], lh: [0.62, 0.55, 0.5], rh: [-1.1, -0.4, 0.4] }],
      [
        3.4,
        { hip: [0, 0.7, 0], ch: [-14, 0, 0], hd: [-6, 0, 0], rh: [-1.66, 0.75, 0.1], sw: [-40, 88], lh: [1.72, 0.85, 0.1], la: [80, 50], x1: [1] },
      ],
      [
        4.1,
        { hip: [0, 1.1, 0], ch: [-26, 0, 0], hd: [-22, 0, 0], rh: [-1.66, 0.75, 0.1], sw: [-40, 88], lh: [1.72, 0.85, 0.1], la: [80, 50], x1: [1] },
      ],
      [5.6, { hip: [0, 1.25, 0], ch: [-28, 0, 0], hd: [-24, 0, 0], rh: [-1.64, 0.7, 0.12], sw: [-38, 88], lh: [1.7, 0.8, 0.12], x1: [1] }],
      [7.2, { ...all, x1: [1] }],
    ],
    { crack: 2.95 },
  );
  K(
    'descend',
    7.5,
    [
      [0, { hip: [0, 0.2, 0], ch: [-14, 0, 0], hd: [26, 0, 0], rh: [-1.55, 0.45, 0.15], sw: [-14, 86], lh: [1.65, 0.5, 0.15], la: [70, 40] }],
      [4.6, { hip: [0, 0.2, 0], ch: [-8, 0, 0], hd: [24, 0, 0], rh: [-1.5, 0.3, 0.2], sw: [-14, 85], lh: [1.6, 0.32, 0.2] }],
      [5.6, { ch: [10, 0, 0], hd: [16, 0, 0], hip: [0, -0.2, 0] }],
      [7.5, all],
    ],
    { lag: 0 },
  );
  // She catches herself on the crozier with both hands and goes down along it, and hangs there. Then the sea takes her back: it lifts her out of her own hands
  // (drop: when they let go)
  K(
    'die',
    8,
    [
      [0, all],
      [0.16, { hip: [0, 0.25, -0.5], ch: [-26, 6, 6], hd: [-12, 0, 8], rh: [-1.2, 0.2, 0.3], sw: [-20, 85], lh: [1.5, 0.5, 0.1] }],
      [
        0.55,
        {
          hip: [0.06, -0.45, -0.3],
          hipR: [8, 4, 3],
          ch: [20, 10, 6],
          hd: [22, -8, 6],
          rh: [-1.0, 0.3, 0.7],
          sw: [-6, 86],
          lh: [0.2, -0.3, 0.95],
          x2: [0.6],
        },
      ],
      [1.1, { hip: [-0.04, -0.95, -0.1], hipR: [15, -2, -4], ch: [42, -4, -6], hd: [34, 4, -6], rh: [-0.98, 0.5, 0.72], x2: [1] }],
      [1.75, { hip: [-0.02, -1.02, -0.08], ch: [46, -2, -4], hd: [40, 0, -4], x2: [1] }],
      [2.3, { hip: [0, -0.74, -0.05], hipR: [9, 0, -2], ch: [28, 0, -2], hd: [6, 0, 0], rh: [-0.98, 0.42, 0.7], lh: [0.5, -0.3, 0.95], x2: [0] }],
      [2.9, { hip: [0, 0.1, 0], hipR: [2, 0, 0], ch: [2, 4, 0], hd: [-26, 4, 0], rh: [-1.1, 0.6, 0.6], lh: [1.0, 0.9, 0.7] }],
      [4.2, { hip: [0, 1.1, 0], ch: [-18, 0, 2], hd: [-36, 0, 0], rh: [-1.3, 1.0, 0.45], sw: [-60, 40], lh: [1.35, 1.3, 0.45], la: [80, 60] }],
      [6, { hip: [0, 2.2, 0], ch: [-26, 3, -2], hd: [-40, 0, 0], rh: [-1.5, 0.8, 0.2], lh: [1.5, 0.95, 0.2] }],
      [8, { hip: [0, 3.0, 0], ch: [-30, 0, 0], hd: [-44, 0, 0], rh: [-1.55, 0.45, 0], sw: [-100, 10], lh: [1.55, 0.5, 0] }],
    ],
    { drop: 2.62, grip2: -0.62 },
  );
  // over somebody who does not get up any more
  K(
    'bless',
    5.6,
    [
      [0, all],
      [1.1, { hip: [0, -0.1, 0.1], ch: [16, -8, 0], hd: [22, 0, 0], lh: [0.42, 0.5, 0.95], la: [60, 70] }],
      [1.9, { hip: [0, -0.16, 0.16], ch: [20, -6, 0], hd: [24, 0, 0], lh: [0.4, 0.62, 1.05] }],
      [2.6, { hip: [0, -0.24, 0.2], ch: [25, -4, 0], hd: [26, 0, 0], lh: [0.36, -0.55, 1.3], la: [80, 40] }],
      [3.1, { lh: [0.9, -0.05, 1.05], ch: [22, 6, 0] }],
      [3.7, { lh: [-0.1, -0.08, 1.2], ch: [22, -10, 0] }],
      [4.5, { hip: [0, -0.1, 0.1], lh: [0.2, -0.3, 0.8], ch: [16, -4, 0], hd: [24, 0, 0] }],
      [5.6, all],
    ],
    {},
  );
}
// what the hem of her veil is worked out in and handed on to be read at once: never kept
const AB_T = [0, 0, 0],
  AB_PR = [0.004, 0.215, 0.325, 0.375],
  AB_PY = [4.835, 4.775, 4.625, 4.43];
class Abbess extends Foe {
  constructor(assets, row, o) {
    super({
      hp: 860,
      maxHp: 860,
      stanceMax: 190,
      r: 0.95,
      ripR: 2.35,
      coup: { by: 'ripoB', far: 1.25, near: 0.5, still: 1 },
      name: 'Ondrel, the Hadal Abbess',
      kindName: 'abbess',
      tall: 1,
      blood: [0.35, 0.75, 1.1],
      ...o,
    });
    this.row = row;
    this.rowT = R.takeRow(); // her skirt of tentacles
    this.rowS = R.takeRow(); // and the ones that burst from the floor
    const J = assets.abbessBones;
    this.J = J;
    // she wears no shoes: nothing below the hips is hers but the gown
    this.rig = new Humanoid(J, {
      ground: () => this.gy,
      gripR: assets.abbessGrip,
      gripL: [2.09, 1.9, 0.06],
      held: true,
      bulk: { size: 1, fist: 0.07, fore: 0.07, arm: 0.09, blade: 0.05 },
    });
    Object.assign(this.rig, {
      long: 3.43,
      butt: 2.12,
      dig: 0.02,
      fill: () => this.fill(),
      ext: [1, -1].map(() => ({ p: [0, 0, 0], up: 0, yaw: 0, pit: 0 })),
    });
    this.act = { mesh: assets.abbess, skin: 1, row, em: 1.4, rim: 0.4, ds: 0.9 };
    this.staff = { mesh: assets.crozier, m: m4(), em: 5, rim: 0.3 };
    this.ten = { mesh: assets.tentacle, skin: 1, row: this.rowT, copies: 12, stride: 9, glow: 1.6, rim: 0.4, em: 1 };
    this.spk = { mesh: assets.tentacle, skin: 1, row: this.rowS, copies: 5, stride: 9, glow: 2.4, rim: 0.15, em: 1, hide: true };
    this.acts = [this.act, this.staff, this.ten, this.spk];
    this.lureL = assets.lure;
    this.pose = new Float32Array(NCH);
    this.tmp = new Float32Array(NCH);
    this.blend = new Blender();
    this.vel = [0, 0]; // how fast she really goes, over the ground
    this.at0 = null;
    this.gown = new Gown((x, z) => {
      R.splash(x, z, 0.24, -0.03);
      if (random() < 0.3) Snd.play('dripWet', { p: [x, this.gy, z], v: 0.3, r: rnd(0.7, 1) });
    });
    this.orison = new Orison(this.rig);
    this.beads = new Rosary(this.rig);
    // the crozier, while she only goes about: its foot on the floor, u through a step of it (1: it stands), w how much of this holds
    this.cro = { p: null, from: [0, 0], u: 1, dur: 0.6, w: 0, hold: 0, two: -1.05 };
    this.crownS = [0, 1].map(() => ({ x: 0, v: 0 })); // how far the ring behind her head is thrown from its place: forward, and round
    this.ringB = 0; // and how far it has moved back
    this.flick = { x: 0, v: 0 };
    this.phase2 = 0;
    this.p2 = 0;
    this.maskO = 0;
    this.spikes = [];
    this.pearls = [];
    this.cols = [];
    this.trail = new Trail({ life: 0.26, c: [0.7, 1.4, 1.6], c2: [0.1, 0.28, 0.5] });
    this.ctrail = new Trail({ life: 0.22, c: [0.7, 1.2, 1.5], c2: [0.1, 0.2, 0.45] });
    FX.trails.push(this.trail, this.ctrail);
    this.dormant = true;
    this.y = 0; // how high she hangs over the ground, or over the water if that is higher
    this.gy = max(0, this.pos[1]);
    this.alarm = 0;
    this.haloA = 0;
    this.col = [0.25, 0.75, 1];
    this.set('wait');
    const g = this.rig,
      self = this,
      NX = 21;
    this.veil = new Cloth({
      nx: NX,
      ny: 17,
      w: 1,
      h: 3.5,
      pr: 4,
      wj: j => (5.06 * lerp(0.02, 0.44 + max(0, j - 3) * 0.072, min(1, j / 3))) / (NX - 1),
      pin: (i, j) => {
        const a = PI + ((i / (NX - 1)) * 2 - 1) * 2.53,
          pu = 1 + 0.05 * sin(G.time * 2.4) * (j / 3),
          r = AB_PR[j] * pu,
          y = AB_PY[j] + 0.02 * sin(G.time * 2.4 + 1);
        AB_T[0] = sin(a) * r;
        AB_T[1] = y;
        AB_T[2] = cos(a) * r * 1.08 - 0.035;
        return g.attach(5, AB_T);
      },
      colliders: () => {
        const P = g.P,
          at = (b, p) => g.attach(b, p);
        return [
          [at(3, [0, 3.62, 0]), at(2, [0, 2.9, 0]), 0.36],
          [at(3, [0.42, 3.7, -0.02]), at(3, [-0.42, 3.7, -0.02]), 0.24],
          [at(1, [0, 2.4, 0]), at(1, [0, 1.5, 0]), 0.74],
          [P[7], P[8], 0.13],
          [P[11], P[12], 0.13],
          [at(5, [0, 4.42, 0]), at(4, [0, 3.95, 0]), 0.24],
        ];
      },
      layer: 7,
      cl: [1, 1, 0, 0],
      it: 4,
      grav: -3.2,
      drag: 2.6,
      sub: 3,
    });
    this.veil.anchor = () => [g.P[3][0], g.P[3][1], g.P[3][2], g.yaw];
    this.veil.inh = 0.5;
  }
  dispose() {
    R.freeRow(this.rowT);
    R.freeRow(this.rowS);
  }
  // her own light, and the lure on the crozier
  lights(L) {
    const q = this.rig.attach(3, [0, 3.9, 0.7]),
      al = (1 + this.alarm + this.burnV * 2) * (1 - (this.disv || 0));
    L.push({ p: vadd(q, vmul(dirY(this.yaw), 1.1)), c: vmul(vlerp(this.col, [0.8, 0.85, 0.9], 0.28), 4.6 * al), r: 14, v: 0.45 });
    if (!this.lureP) return;
    L.push({ p: this.lureP, c: vmul(this.col, 3.0 * al), r: 8, v: 1 });
    FX.glows.push({ p: this.lureP, s: 0.75, c: vmul(this.col, 0.55 * al) });
  }
  clipSet(n, w = 7) {
    this.clip = AC[n];
    this.ct = 0;
    this.rootL = 0;
    this.blend.switch(w);
    this.ev = {};
  }
  lockP() {
    const a = this.rig.P[3];
    return [a[0], a[1] - 0.5, a[2]];
  }
  core() {
    return this.rig.attach(3, [0, 3.35, 0.25]);
  }
  caps() {
    const g = this.rig,
      P = g.P,
      b = this.pos;
    return [
      [g.attach(1, [0, 0.55, 0]), g.attach(1, [0, 2.3, 0]), 0.78, 'robe'],
      [P[1], P[3], 0.36, 'body'],
      [P[3], P[5], 0.34, 'body'],
      [P[8], P[9], 0.12, 'arm'],
    ];
  }
  hurt(d, poise, h) {
    if (this.dormant || this.state === 'phase' || this.state === 'intro') return 'none';
    this.hitT = 0.5;
    if (this.open > 0) d *= 1.35;
    this.hp -= d;
    this.stance += poise;
    this.alarm = 1;
    FX.ichor(h.p, h.dir, h.heavy ? 34 : 20, this.phase2 ? [1.3, 0.16, 0.2] : [0.35, 0.85, 1.2]);
    if (random() < 0.4)
      for (let i = 0; i < 4; i++)
        FX.add({ p: h.p, v: [rnd(-2, 2), rnd(1, 3), rnd(-2, 2)], t: 3, s: rnd(0.02, 0.035), c: [1.1, 1.0, 1.1], l: 1.4, g: -9, d: 0.6, fl: 0.03 });
    if ((this.ow || 0) < G.time) {
      this.ow = G.time + rnd(0.9, 2);
      Snd.play('abbessHurt', { p: this.pos, v: h.heavy ? 1 : 0.8 });
    }
    this.jar(h, h.heavy ? 1.8 : 1);
    if (this.check()) return 'flesh';
    if (this.stance >= this.stanceMax && this.open <= 0 && this.state !== 'spit') this.breakOpen();
    return 'flesh';
  }
  // She is tall and moored only at the foot, so a blow bends her away from it: over the side it was struck on, round with the swing, and back
  jar(h, f) {
    const s = sin(this.yaw),
      c = cos(this.yaw),
      on = h.dir[0] * s + h.dir[2] * c,
      over = h.dir[0] * c - h.dir[2] * s,
      arm = c * (h.p[0] - this.pos[0]) - s * (h.p[2] - this.pos[2]),
      b = this.bent || (this.bent = [0, 1, 2, 3].map(() => ({ x: 0, v: 0 })));
    b[0].v += on * 4.2 * f;
    b[1].v -= over * 4.2 * f;
    b[2].v += (over * 1.6 - clamp(arm, -0.8, 0.8) * on * 3) * f;
    b[3].v -= 1.7 * f;
  }
  check() {
    if (!this.phase2 && this.hp <= this.maxHp * 0.5) {
      this.hp = this.maxHp * 0.5;
      if (this.state !== 'spit') this.toPhase();
      return true;
    }
    if (this.hp <= 0) {
      this.hp = 0;
      this.die();
      return true;
    }
    return false;
  }
  breakOpen() {
    this.stance = 0;
    this.open = 4.6;
    this.set('open');
    this.clipSet('open', 10);
    this.clear();
    Snd.play('stance', { p: this.pos });
    Snd.play('abbessCry', { p: this.pos, r: 0.9 });
    FX.flash(this.core(), 3, [0.8, 1.6, 1.7], 0.4);
    G.stanceBroken(this);
  }
  parried() {
    this.stance += 105;
    if (this.stance >= this.stanceMax) {
      this.breakOpen();
      return;
    }
    this.set('reel');
    this.clipSet('reel', 14);
    Snd.play('abbessCry', { p: this.pos, r: 1.1 });
  }
  onRiposte() {
    this.set('spit');
    this.clipSet('spit', 10);
    this.open = 0;
  }
  onStab() {
    this.rk = { x: 0, v: 6 };
    Snd.play('abbessCry', { p: this.pos, r: 1.12 });
  }
  onBurn(p, d) {
    this.hp -= d * 1.15;
    this.hitT = 1;
    this.burnV = 1;
    this.alarm = 1;
    if (this.hp <= 0) this.pend = 'die';
    else if (!this.phase2 && this.hp <= this.maxHp * 0.5) {
      this.hp = this.maxHp * 0.5;
      this.pend = 'phase';
    }
  }
  clear() {
    for (const q of this.pearls) FX.dissolve(q.p, 0.1, 4);
    this.pearls.length = 0;
    this.cols.length = 0;
  }
  toPhase() {
    this.clear();
    this.open = 0;
    this.stance = 0;
    this.set('phase');
    this.clipSet('phase', 6);
    G.bossPhase(this);
  }
  die() {
    if (this.dead) return;
    this.dead = true;
    this.deadT = 0;
    this.clear();
    this.set('die');
    this.clipSet('die', 5);
    G.onKill(this);
  }
  // wait: for how long she hangs over the floor before she lets go
  intro(wait = 0) {
    this.wait = wait;
    this.dormant = false;
    this.set('intro');
    this.clipSet('descend', 40);
    this.blend.fresh = true;
    this.y = 34;
    this.veil.reset();
    this.gown.fresh();
    this.beads.fresh();
  }
  attack(n, w = 6) {
    this.set('attack');
    this.name_ = n;
    this.clipSet(n, w);
    this.last = n;
  }
  think(d) {
    const p2 = this.phase2,
      r = random(),
      L = this.last;
    let n;
    const opts = [];
    const add = (k, w) => {
      if (k !== L) opts.push([k, w]);
      else opts.push([k, w * 0.25]);
    };
    if (d < 3.4) {
      add('sweep', 3);
      add('slam', 2.2);
      if (p2) add('nova', 1.6);
      add('glide', 0.6);
    } else if (d < 6.5) {
      add('slam', 2);
      add('glide', 2.2);
      add('sweep', 1.6);
      add('plunge', 1.6);
      add('cast', 1.1);
    } else {
      add('glide', 2.4);
      add('cast', 2);
      add('plunge', 2.2);
      if (p2) add('sea', 2.2);
    }
    if (p2 && !this.seaDone) {
      n = 'sea';
      this.seaDone = 1;
    }
    if (!n) {
      let s = 0;
      for (const o of opts) s += o[1];
      let q = r * s;
      for (const o of opts) {
        q -= o[1];
        if (q <= 0) {
          n = o[0];
          break;
        }
      }
    }
    this.attack(n || 'slam');
  }
  update(dt) {
    if (this.dormant) {
      for (const a of this.acts) a.hide = true;
      return;
    }
    for (const a of this.acts) a.hide = false;
    this.tickCommon(dt);
    const S = this.state,
      p = G.player,
      P = this.pose,
      d = this.dist(),
      t = G.time;
    let mx = 0,
      mz = 0,
      clip = null,
      mode = 'rest',
      yT = 0;
    this.cool -= dt;
    this.p2 = damp(this.p2, this.phase2, 1.6, dt);
    this.alarm = damp(this.alarm, 0, 1.4, dt);
    this.burnV = damp(this.burnV || 0, 0, 2.4, dt);
    if (S === 'intro') {
      clip = this.clip;
      if (this.wait > 0 && this.ct > 3.95) {
        this.wait -= dt;
        this.ct = 3.95;
      }
      const u = this.ct,
        H = 4.2, // she hangs there, and lets go
        L = 4.9; // the ground
      yT = null;
      this.y = u < H ? 5.6 + 28.4 * pow(1 - smooth(0.2, 3.9, u), 1.5) - 0.3 * smooth(3.7, H, u) : max(0, 5.3 * (1 - pow((u - H) / (L - H), 2)));
      mode = u < L ? 'trail' : u < L + 0.3 ? 'splat' : 'rest';
      if (u > H - 0.35 && !this.ev.hold) {
        this.ev.hold = 1;
        Impact.hold(1.2);
      }
      if (u >= L && !this.ev.land) {
        this.ev.land = 1;
        this.dip = { x: 0, v: -9 };
        this.rk = { x: 0, v: -7 };
        this.alarm = 1.5;
        Impact.land([this.pos[0], 0, this.pos[2]], 10, { r: 1.5, c: [0.35, 0.95, 1.05], ring: 1.5 });
        (this.waves = this.waves || []).push({ i: FX.ring(this.pos[0], this.pos[2], 1.3), r: 0.5, x: this.pos[0], z: this.pos[2], hit: 1 });
        G.light([this.pos[0], 1.2, this.pos[2]], [2.2, 6, 6.6], 13, 0.7);
      }
      if (this.ct >= clip.dur) {
        this.set('hunt');
        this.cool = 0.9;
        this.y = 0;
      }
    } else if (S === 'hunt') {
      this.face(3.2, dt);
      if ((this.say = (this.say || 2.5) - dt) < 0) {
        // she prays under her breath between blows
        this.say = rnd(8, 12);
        Snd.play('abbessIdle', { p: this.core(), v: 0.9, r: this.phase2 ? 1.12 : 1 });
      }
      const a = yawOf(this.pos, p.pos),
        s = sin(t * 0.45) > 0 ? 1 : -1;
      if (d > 4.4) {
        mx = sin(a) * 2.6;
        mz = cos(a) * 2.6;
      } else if (d < 1.6) {
        mx = -sin(a) * 1.5;
        mz = -cos(a) * 1.5;
      }
      mx += cos(a) * s * 0.9;
      mz -= sin(a) * s * 0.9;
      const go = 0.72 + 0.56 * this.stroke(t);
      mx *= go;
      mz *= go;
      if (p.dead) {
        mx *= 0.2;
        mz *= 0.2;
      }
      if (G.cine && G.cut) mx = mz = 0; // she lets herself be looked at
      if (this.cool <= 0 && !p.dead && !G.cut && (abs(this.ang()) < 0.8 || this.hemmed(d))) this.think(d); // (abbess_rites.js)
      if (p.dead && !this.blessed && d < 9 && this.st > 0.8) {
        this.blessed = 1;
        this.set('bless');
        this.clipSet('bless', 4);
        clip = this.clip;
      }
    } else if (S === 'attack') {
      clip = this.clip;
      const c = clip,
        T = this.ct,
        n = this.name_;
      if (c.hit) {
        if (T < c.hit[0] - 0.16) this.face(n === 'glide' ? 5 : 3.6, dt);
      } else if (n !== 'nova') this.face(2, dt);
      if (c.cry && T > c.cry && !this.ev.cry) {
        this.ev.cry = 1;
        Snd.play(n === 'nova' ? 'abbessNova' : 'abbessAtk', { p: this.pos, r: rnd(0.95, 1.05) });
      }
      // before a blow she hums as she draws back, louder and louder, and the word itself comes with it
      if (c.voice && T > c.hit[0] - 1 && !this.ev.hum) {
        this.ev.hum = 1;
        Snd.play('abbessWind', { p: this.pos, r: rnd(0.95, 1.05), top: c.hit[0] - 0.33 - T });
      }
      if (c.voice && T > c.hit[0] - 0.6 && !this.ev.word) {
        this.ev.word = 1;
        Snd.play('abbessAtk', { p: this.pos, r: rnd(0.95, 1.05), top: c.hit[0] - 0.05 - T });
      }
      if (c.whoosh && T > c.whoosh - 0.25 && !this.ev.s) {
        this.ev.s = 1;
        Snd.play('swingBig', { p: this.pos, r: 0.8, v: 1.1, top: c.hit[0] + Snd.passing(c, 0) - T }); // loudest when it goes past
      }
      if (c.whoosh && T > c.whoosh && !this.ev.w) {
        this.ev.w = 1;
        Snd.play('clothSnap', { p: this.pos, r: 0.65, v: 0.9 });
      }
      if (c.hit && T >= c.hit[0] && T <= c.hit[1]) this.bite(c);
      if (c.slam && T >= c.slam && !this.ev.slam) {
        this.ev.slam = 1;
        const q = this.staffAt(1.9);
        q[1] = 0.02;
        FX.splash(q, 1.8, 46);
        FX.column(q, 0.5, 3.2, this.phase2 ? [0.5, 0.07, 0.09] : [0.18, 0.5, 0.56], 0.6);
        FX.flash([q[0], 0.4, q[2]], 2.6, this.phase2 ? [2, 0.35, 0.3] : [0.7, 1.7, 1.9], 0.25);
        G.shake(0.95);
        Snd.play('slam', { p: q, v: 1.2 });
        Snd.play('wave', { p: q });
        const w = { i: FX.ring(q[0], q[2], 1.4), r: 0.6, x: q[0], z: q[2], hit: 0 };
        (this.waves = this.waves || []).push(w);
        if (this.phase2)
          G.after(0.42, () => {
            if (!this.dead) {
              FX.splash(q, 1.2, 20);
              this.waves.push({ i: FX.ring(q[0], q[2], 1.3), r: 0.6, x: q[0], z: q[2], hit: 0 });
              Snd.play('wave', { p: q, r: 1.15 });
            }
          });
      }
      if (c.ev && T >= c.ev && !this.ev.go) {
        this.ev.go = 1;
        this.special(n);
      }
      if (c.does) c.does(this, T, dt);
      if (c.gown) mode = c.gown(T);
      if (n === 'plunge') {
        mode = T > 0.6 && T < 3.6 ? 'plunge' : 'rest';
        // her skirts go into the floor, one after another
        for (let i = 0; i < 6; i++)
          if (T > 0.66 + i * 0.055 && !this.ev['in' + i]) {
            this.ev['in' + i] = 1;
            const a = this.yaw + i * 2.4,
              q = [this.pos[0] + sin(a) * 1.25, 0, this.pos[2] + cos(a) * 1.25];
            FX.splash(q, 0.7, 9);
            if (!(i % 2)) {
              Snd.play('thudFlesh', { p: q, v: 0.9, r: rnd(0.55, 0.7) });
              Snd.play('plop', { p: q, v: 0.9, r: rnd(0.65, 0.85) });
            }
            if (i === 2) G.shake(0.3);
          }
      }
      if (n === 'sea') {
        mode = 'trail';
      }
      if (n === 'nova') {
        mode = T < 1.45 ? 'gather' : 'spread';
        if (T < 1.4) {
          const q = this.core();
          for (let i = 0; i < 2; i++)
            if (random() < dt * 90) {
              const a = rnd(TAU),
                b = rnd(-1, 1),
                s = rnd(2, 4),
                o = vadd(q, [sin(a) * s, b * 2, cos(a) * s]);
              FX.add({ p: o, v: vmul(vsub(q, o), 1.9), t: 2, s: 0.016, c: [2, 0.28, 0.3], l: 0.5, st: 0.12 });
            }
        }
      }
      if (n === 'glide') mode = T > 0.7 && T < 1.2 ? 'trail' : 'rest';
      if (c.next && this.ct > c.chain && !this.ev.nx) {
        this.ev.nx = 1;
        if (random() < (this.phase2 ? 0.8 : 0.55) && d < 5.5 && !p.dead) {
          this.attack(c.next, 16);
          clip = this.clip;
        }
      }
      if (clip === c && this.ct >= c.dur) {
        this.set('hunt');
        this.blend.switch(5);
        this.cool = rnd(0.5, 1.3) * (this.phase2 ? 0.55 : 1);
      }
    } else if (S === 'bless') {
      clip = this.clip;
      this.face(2, dt);
      if (this.ct >= clip.dur) {
        this.set('hunt');
        this.blend.switch(5);
      }
    } else if (S === 'reel') {
      clip = this.clip;
      if (this.ct >= clip.dur) {
        this.set('hunt');
        this.blend.switch(5);
        this.cool = 0.3;
      }
    } else if (S === 'open') {
      clip = this.clip;
      mode = 'limp';
      if (this.ct >= clip.dur) {
        this.set('hunt');
        this.blend.switch(4);
        this.cool = 0.4;
      }
    } else if (S === 'spit') {
      clip = this.clip;
      mode = 'limp';
      if (this.ct >= clip.dur) {
        const q = this.pend;
        this.pend = null;
        if (q === 'phase') {
          this.toPhase();
          clip = this.clip;
        } else if (q === 'die') {
          this.die();
          clip = this.clip;
        } else {
          this.set('hunt');
          this.blend.switch(4);
          this.cool = 0.8;
        }
      }
    } else if (S === 'phase') {
      clip = this.clip;
      mode = this.ct < 2.9 ? 'limp' : 'spread';
      if (this.ct > clip.crack - 0.3 && !this.ev.c0) {
        this.ev.c0 = 1;
        Snd.play('crack', { top: clip.crack - this.ct }); // it starts to give a moment before
      }
      if (this.ct > clip.crack && !this.ev.cr) {
        this.ev.cr = 1;
        this.phase2 = 1;
        const q = this.rig.attach(5, [0, 4.42, 0.3]);
        FX.flash(q, 3.0, [1.25, 0.22, 0.2], 0.45);
        FX.dome(q, 9, [0.62, 0.06, 0.07], 1.0);
        for (let i = 0; i < 40; i++)
          FX.add({
            p: q,
            v: [rnd(-4, 4), rnd(-2, 4), rnd(-4, 4)],
            t: 2,
            s: rnd(0.02, 0.05),
            c: [1.6, 1.4, 1.6],
            l: rnd(0.6, 1.6),
            g: -5,
            d: 1.2,
            st: 0.1,
          });
        G.shake(1.3);
        Snd.play('abbessScream', { v: 1.2 });
        FX.splash([this.pos[0], 0, this.pos[2]], 3, 40);
        const w = FX.ring(this.pos[0], this.pos[2], 1.5);
        (this.waves = this.waves || []).push({ i: w, r: 0.5, x: this.pos[0], z: this.pos[2], hit: 1 });
      }
      if (this.ct >= clip.dur) {
        this.set('hunt');
        this.cool = 0.2;
      }
    } else if (S === 'die') {
      clip = this.clip;
      this.deadT += dt;
      mode = this.deadT < 2.4 ? 'limp' : 'trail';
      this.disv = smooth(3.6, 7.6, this.deadT);
      if (this.deadT > 2.6 && this.disv < 0.97 && random() < dt * 160) {
        const g = this.rig;
        FX.dissolve(g.P[(random() * 14) | 0], 0.6, 2);
      }
      if (this.deadT > 7.8) this.gone = true;
    }
    this.go(mx, mz, dt);
    this.gy = max(0, this.pos[1]);
    if (yT !== null) this.y = damp(this.y, 0, 4, dt);
    if (clip) {
      this.ct = min(this.ct + dt, clip.dur + 0.01);
      clip.eval(this.ct, P);
      if (clip.root) {
        const z = clip.rootAt(this.ct);
        let dz = z - this.rootL;
        this.rootL = z;
        if (dz > 0 && S === 'attack') {
          const g = this.dist();
          if (g < 1.3) dz *= sat(g / 1.3);
        }
        const [x, zz] = World.collide(this.pos[0] + sin(this.yaw) * dz, this.pos[2] + cos(this.yaw) * dz, this.r);
        this.pos[0] = x;
        this.pos[2] = zz;
      }
    } else {
      AC.idle.eval(t % 6.2, P);
      const s = sin(this.yaw),
        c = cos(this.yaw),
        lx = c * this.v[0] - s * this.v[1],
        lz = s * this.v[0] + c * this.v[1];
      P[GROUPS.ch.o] += lz * 0.05;
      P[GROUPS.hipR.o] += lz * 0.05;
      P[GROUPS.ch.o + 2] -= lx * 0.05;
      if (this.phase2) P[GROUPS.x1.o] = 1;
    }
    if (this.phase2 && S !== 'phase') P[GROUPS.x1.o] = 1;
    if (this.rk) {
      spring(this.rk, 0, 13, 0.4, dt);
      P[GROUPS.ch.o] -= this.rk.x;
      P[GROUPS.hd.o] -= this.rk.x * 0.7;
    }
    let dip = 0;
    if (this.bent) {
      const [n, l, w, d] = this.bent,
        q = GROUPS;
      spring(n, 0, 10.5, 0.36, dt);
      spring(l, 0, 9.5, 0.34, dt);
      spring(w, 0, 11, 0.4, dt);
      spring(d, 0, 9, 0.5, dt);
      for (const v of this.bent) v.x = clamp(v.x, -0.5, 0.5);
      // the waist goes first, the head is left behind, and the free arm is thrown out for balance
      P[q.hipR.o] += n.x * 0.35;
      P[q.hipR.o + 2] += l.x * 0.4;
      P[q.ch.o] += n.x;
      P[q.ch.o + 1] += w.x;
      P[q.ch.o + 2] += l.x;
      P[q.hd.o] -= n.x * 0.9 + n.v * 0.03;
      P[q.hd.o + 1] -= w.x * 0.6;
      P[q.hd.o + 2] -= l.x * 0.5 + l.v * 0.03;
      P[q.lh.o] += abs(n.x) * 0.5;
      P[q.lh.o + 1] += abs(n.x) * 0.7 + abs(l.x) * 0.4;
      dip += d.x * 0.6;
    }
    if (!clip) {
      // she rises and sinks with every stroke
      const push = this.stroke(t);
      dip += (push - 0.45) * 0.16;
      P[GROUPS.ch.o] += (0.5 - push) * 0.07;
      P[GROUPS.hd.o] -= (0.5 - push) * 0.06;
      P[GROUPS.lh.o + 1] += (push - 0.5) * 0.12;
      P[GROUPS.lh.o] += (0.5 - push) * 0.08;
    }
    // and her free hand goes with everything she sends
    spring(this.flick, 0, 11, 0.5, dt);
    P[GROUPS.lh.o] -= this.flick.x * 0.25;
    P[GROUPS.lh.o + 1] -= this.flick.x;
    P[GROUPS.lh.o + 2] += this.flick.x * 0.7;
    P[GROUPS.ch.o] += this.flick.x * 0.16;
    this.blend.apply(P, dt);
    if (dt > 0) {
      const a = this.at0 || this.pos;
      for (const [i, j] of [
        [0, 0],
        [1, 2],
      ])
        this.vel[i] = damp(this.vel[i], clamp((this.pos[j] - a[j]) / dt, -25, 25), 20, dt);
      this.at0 = this.pos.slice();
    }
    this.lift = damp(this.lift || 0, dip, 14, dt);
    dip = this.lift;
    const g = this.rig;
    if (this.dip) {
      spring(this.dip, 0, 8.5, 0.42, dt);
      dip += max(-0.95, this.dip.x);
      if (abs(this.dip.x) + abs(this.dip.v) < 0.004) this.dip = null;
    }
    g.pos = [this.pos[0], this.gy + this.y + dip, this.pos[2]];
    g.yaw = this.yaw;
    g.look = S === 'hunt' || S === 'attack' ? [p.pos[0], p.pos[1] + 1.4, p.pos[2]] : null;
    g.lookW = 0.8;
    // broken open, she saves herself with it, and hangs from it
    const leans = !clip || S === 'bless' || S === 'spit' || (S === 'open' && this.ct > 0.3) || (S === 'die' && this.ct > 0.2 && this.ct < clip.drop);
    this.crook(dt, P, leans, clip && clip.slide ? clip.along(clip.slide, this.ct) : 0);
    g.two = clamp(P[GROUPS.x2.o], 0, 1);
    this.cro.two = damp(this.cro.two, (clip && clip.grip2) || -1.05, 12, dt);
    g.grip2 = this.cro.two - g.slide;
    for (const e of g.ext) {
      e.p[0] = g.pos[0];
      e.p[1] = g.pos[1];
      e.p[2] = g.pos[2];
      e.yaw = g.yaw;
    }
    g.solve(P, dt);
    if (this.rod || (S === 'die' && this.ct > clip.drop)) this.letGo(dt);
    else this.roll(dt, S === 'attack' && clip && clip.hit && !clip.claw && this.ct < clip.hit[1] + 0.3 ? (this.ct < clip.hit[0] - 0.13 ? -1 : 1) : 0);
    this.maskO = damp(this.maskO, clamp(P[GROUPS.x1.o], 0, 1), 9, dt);
    this.crown(dt);
    this.pray(dt, S, clip, this.front(0.12));
    this.beads.step(dt, this.gy, this.front());
    this.gown.wide = damp(this.gown.wide, S === 'attack' && clip && clip.slam && this.ct > 0.4 && this.ct < 2.3 ? 1.24 : 1, 5, dt); // she braces herself
    this.gown.step(dt, { g, row: this.rowT, gy: this.gy, y: this.y, vel: this.vel, mode, look: S === 'hunt' && !p.dead ? p.pos : null });
    this.veil.step(dt, t, 0.05);
    if (this.inEye !== false) this.veil.upload();
    g.upload(this.row);
    this.staff.m = m4trs(g.swordP, g.swordQ);
    const lu = this.staffAt(0, this.lureL);
    this.lureP = lu;
    const on = S === 'attack' && clip && clip.hit && !clip.claw && this.ct > clip.hit[0] - 0.06 && this.ct < clip.hit[1] + 0.04;
    const tp = this.staffAt(3.2),
      sv = this.tp0 ? vlen(vsub(tp, this.tp0)) / max(dt, 1e-3) : 0;
    this.tp0 = tp;
    this.tsp = lerp(this.tsp || 0, sv, 0.5);
    this.trail.add(this.staffAt(1.25), tp, on ? 0.02 + 0.98 * smooth(5, 19, this.tsp) : 0);
    const con = S === 'attack' && clip && clip.claw && this.ct > clip.hit[0] - 0.04 && this.ct < clip.hit[1] + 0.04;
    const cp = g.attach(9, [2.45, 1.42, 0.1]),
      cv = this.cp0 ? vlen(vsub(cp, this.cp0)) / max(dt, 1e-3) : 0;
    this.cp0 = cp;
    this.csp = lerp(this.csp || 0, cv, 0.5);
    this.ctrail.add(g.attach(9, [2.0, 2.0, 0.06]), cp, con ? 0.02 + 0.98 * smooth(4, 15, this.csp) : 0);
    // colour of her light: abyssal blue, then the alarm red of a dying jellyfish
    const k = this.p2,
      pu = 0.75 + 0.25 * sin(t * (2 + 4 * k));
    this.col = vlerp([0.22, 0.78, 1.05], [1.3, 0.115, 0.155], k);
    const emc = vlerp([1, 1, 1], [6, 0.2, 0.26], k),
      al = 1 + this.alarm * 2.2 + this.burnV * 5;
    const wind = S === 'attack' && clip && clip.hit && this.ct < clip.hit[0] ? smooth(0.2, clip.hit[0], this.ct) : 0;
    this.act.em = (1.0 + 0.5 * pu) * al;
    this.act.emc = emc;
    this.staff.em = 3.5 * al + wind * 9;
    this.staff.emc = emc;
    this.ten.glow = 1.1 * al + wind * 1.6;
    this.ten.emc = emc;
    this.spk.emc = emc;
    this.act.flash = this.staff.flash = this.ten.flash = this.flashV();
    this.act.dis = this.ten.dis = this.staff.dis = this.disv > 0 ? [this.disv, 1.6, 0, 0] : null;
    this.trail.c = vmul(this.col, 1.5);
    this.trail.c2 = vmul(this.col, 0.35);
    this.ctrail.c = this.trail.c;
    this.ctrail.c2 = this.trail.c2;
    this.hazards(dt);
    if (random() < dt * 5 && this.y < 1 && !this.dead) {
      const a = rnd(TAU);
      const q = [this.pos[0] + sin(a) * 1.3, 0, this.pos[2] + cos(a) * 1.3];
      FX.splash(q, 0.35, 3);
      if (random() < 0.4 + 0.3 * hyp(this.v[0], this.v[1])) Snd.play('dripWet', { p: q, v: 0.5, r: rnd(0.6, 0.9) });
    }
  }
  staffAt(z, l) {
    const g = this.rig;
    return vadd(g.swordP, qrot(g.swordQ, l || [0, 0, z]));
  }
  bite(c) {
    if (c.bites) return c.bites(this, c);
    if (this.ev.hit) return;
    const p = G.player,
      a = c.claw ? this.rig.P[8] : this.staffAt(-0.3 - this.rig.slide),
      b = c.claw ? this.rig.attach(9, [2.45, 1.42, 0.1]) : this.staffAt(3.15);
    const h = G.sweep(this.la || a, this.lb || b, a, b, p.caps(), c.claw ? 0.32 : 0.2);
    if (this.lb && this.ct > c.hit[0] + 0.02) Snd.passes(c, 0, this.ct - c.hit[0], vdist(b, this.lb));
    this.la = a;
    this.lb = b;
    if (this.ct < c.hit[0] + 0.02) {
      this.la = a;
      this.lb = b;
    }
    if (h) {
      const r = p.takeHit({ dmg: c.dmg, kind: c.kind, foe: this, parry: true, from: this.pos });
      if (r === 'hit' || r === 'parry') this.ev.hit = 1;
    }
  }
  special(n) {
    const p = G.player;
    if (n === 'cast') {
      const N = this.phase2 ? 7 : 5;
      for (let i = 0; i < N; i++)
        this.pearls.push({ a: (i / N) * TAU, t: 0, go: 0.75 + i * (this.phase2 ? 0.24 : 0.34), p: this.core(), v: [0, 0, 0], s: 0 });
      Snd.play('pearls', { p: this.pos });
    }
    if (n === 'plunge') {
      const N = this.phase2 ? 5 : 4;
      for (let i = 0; i < N; i++)
        G.after(i * 0.52, () => {
          if (this.dead || this.state !== 'attack') return;
          const l = 0.3,
            q = [p.pos[0] + p.v[0] * l, 0, p.pos[2] + p.v[1] * l];
          this.spikes.push({ x: q[0], z: q[2], t: 0, i, hit: 0, a: rnd(TAU) });
          Snd.play('gurgle', { p: q });
        });
    }
    if (n === 'sea') {
      const N = 13;
      for (let i = 0; i < N; i++)
        G.after(i * 0.27, () => {
          if (this.dead || this.state !== 'attack') return;
          const a = rnd(TAU),
            r = i % 3 === 0 ? 0 : rnd(1.5, 6.5);
          let x = p.pos[0] + sin(a) * r + p.v[0] * 0.4,
            z = p.pos[2] + cos(a) * r + p.v[1] * 0.4;
          const w = hyp(x, z - 95);
          if (w > 15.5) {
            x = (x / w) * 15;
            z = 95 + ((z - 95) / w) * 15;
          }
          this.cols.push({ x, z, t: 0, hit: 0 });
          this.flick.v += i % 2 ? 4 : 2;
          Snd.play('columnWarn', { p: [x, 3, z], v: 0.9 });
        });
    }
    if (n === 'nova') {
      const q = this.core();
      FX.dome(q, 7.5, [1.7, 0.16, 0.18], 0.55);
      FX.flash(q, 4, [2.6, 0.5, 0.42], 0.28);
      FX.splash([this.pos[0], 0, this.pos[2]], 3.2, 40);
      G.shake(0.9);
      this.waves = this.waves || [];
      this.waves.push({
        i: FX.ring(this.pos[0], this.pos[2], 1.5),
        r: 0.5,
        x: this.pos[0],
        z: this.pos[2],
        hit: 0,
        sp: 13,
        mx: 7.2,
        dmg: 32,
        kind: 'slam',
      });
    }
  }
  hazards(dt) {
    const p = G.player,
      A = R.rings;
    if (this.waves) {
      for (const w of this.waves) {
        w.r += dt * (w.sp || 8.2);
        A[w.i + 2] = w.r;
        const mx = w.mx || 16;
        A[w.i + 3] = max(0, 1.4 * (1 - w.r / mx));
        const d = hyp(p.pos[0] - w.x, p.pos[2] - w.z);
        if (!w.hit && abs(d - w.r) < 0.44 && w.r < mx * 0.85) {
          const r = p.takeHit({ dmg: w.dmg || 20, kind: w.kind || 'heavy', foe: this, from: [w.x, 0, w.z] });
          if (r === 'hit') w.hit = 1;
        }
      }
      this.waves = this.waves.filter(w => {
        const k = w.r < (w.mx || 16);
        if (!k) A[w.i + 3] = 0;
        return k;
      });
    }
    const c = this.col,
      core = this.core();
    for (const q of this.pearls) {
      q.t += dt;
      q.s = damp(q.s, 1, 5, dt);
      const a = q.a + G.time * 1.3;
      if (q.t < q.go) {
        const h = this.rig.attach(28, [0, 4.55, -0.34]),
          o = vadd(h, [cos(a) * 1.75 * cos(this.yaw), sin(a) * 1.1 + 0.3, -cos(a) * 1.75 * sin(this.yaw)]);
        q.p = vlerp(q.p, o, 1 - exp(-6 * dt));
        q.v = [0, 0, 0];
      } else {
        if (!q.f) {
          q.f = 1;
          this.flick.v += 9;
          Snd.play('pearlShot', { p: q.p, r: rnd(0.9, 1.1) });
          const T = vadd(p.pos, [0, 1.1, 0]),
            dir = vnorm(vsub(T, q.p));
          q.v = vmul(dir, 9.5);
          FX.flash(q.p, 0.8, vmul(c, 1.6), 0.2);
        }
        const T = vadd(p.pos, [0, 1.1, 0]),
          dir = vnorm(vsub(T, q.p)),
          sp = vlen(q.v),
          ho = max(0, 1 - (q.t - q.go) * 0.9) * 2.4;
        q.v = vmul(vnorm(vlerp(vmul(q.v, 1 / sp), dir, sat(ho * dt))), sp + 4 * dt);
        q.p = vmad(q.p, q.v, dt);
        if (random() < 0.8)
          FX.add({ p: q.p, v: [rnd(-0.3, 0.3), rnd(-0.3, 0.3), rnd(-0.3, 0.3)], t: 0, s: rnd(0.05, 0.1), s1: 0.01, c: vmul(c, 0.9), l: 0.35 });
        const d = vdist(q.p, T);
        if (d < 0.55) {
          const r = p.takeHit({ dmg: 14, kind: 'light', foe: null, from: vsub(q.p, q.v) });
          if (r === 'hit') {
            q.dead = 1;
            FX.flash(q.p, 1.2, vmul(c, 2), 0.2);
          }
        }
        if (q.p[1] < 0.1 || q.t > q.go + 3) {
          q.dead = 1;
          FX.splash([q.p[0], 0, q.p[2]], 0.5, 8);
          FX.flash(q.p, 0.9, vmul(c, 1.5), 0.15);
          Snd.play('pop', { p: q.p });
        }
      }
      FX.glows.push({ p: q.p, s: 0.15 * q.s, c: [1.7, 1.6, 1.75], t: 8 }, { p: q.p, s: 0.45 * q.s, c: vmul(c, 0.9) });
    }
    this.pearls = this.pearls.filter(q => !q.dead);
    // tentacles that burst from the floor
    let any = false;
    for (const s of this.spikes) {
      s.t += dt;
      const W = 0.82;
      if (s.t < W) {
        const k = s.t / W;
        FX.glows.push({ p: [s.x, 0.04, s.z], s: 1.15, c: vmul(c, 0.5 + 0.5 * k), t: 5, r: 0 });
        if (random() < dt * 40) FX.splash([s.x + rnd(-0.5, 0.5), 0, s.z + rnd(-0.5, 0.5)], 0.25, 2);
      } else {
        any = true;
        if (!s.e) {
          s.e = 1;
          this.flick.v += 5;
          for (const r of this.gown.arms) if (random() < 0.4) r.jerk = rnd(0.2, 0.6);
          FX.splash([s.x, 0, s.z], 1.2, 30);
          FX.column([s.x, 0, s.z], 0.35, 2.4, vmul(c, 0.35), 0.45);
          G.shake(0.35);
          Snd.play('erupt', { p: [s.x, 0, s.z] });
        }
        if (s.t < W + 0.22 && !s.hit && hyp(p.pos[0] - s.x, p.pos[2] - s.z) < 0.95) {
          const r = p.takeHit({ dmg: 22, kind: 'heavy', foe: this, from: [s.x, 0, s.z] });
          if (r === 'hit') s.hit = 1;
        }
      }
    }
    this.spikes = this.spikes.filter(s => s.t < 2.1);
    this.spk.hide = !any;
    if (any)
      for (let k = 0; k < 5; k++) {
        const s = this.spikes.find(q => q.i === k && q.t > 0.82),
          H = s ? 2.85 * (smooth(0.82, 1.0, s.t) - smooth(1.55, 2.05, s.t)) : 0;
        for (let i = 0; i < 9; i++) {
          const L = (i / 8) * 2.85,
            y = L - 2.85 + H,
            u = max(0, y) / 2.85,
            b = s ? s.a : 0,
            w = s ? sin(s.t * 9 - i * 0.6) * 0.22 * u : 0,
            bend = u * u * 0.9;
          const P = s ? [s.x + sin(b) * bend + cos(b) * w, y, s.z + cos(b) * bend - sin(b) * w] : [0, -9, 0];
          const q = qmul(qlookY([sin(b) * u * 0.7, 1, cos(b) * u * 0.7], [sin(b), 0, cos(b)]), [-1, 0, 0, 0]);
          R.setBone(this.rowS, k * 9 + i, q, P, [0, (-i / 8) * 2.85, 0]);
        }
      }
    // the sea lets go of a column of itself
    for (const q of this.cols) {
      q.t += dt;
      const W = 1.05;
      if (q.t < W) {
        const k = q.t / W;
        FX.glows.push({ p: [q.x, 0.05, q.z], s: 1.35, c: vmul(c, 0.35 + 0.8 * k), t: 5 }, { p: [q.x, 0.08, q.z], s: 1.1 * k, c: vmul(c, 0.1) });
        if (random() < dt * 24)
          FX.add({ p: [q.x + rnd(-1, 1), rnd(5, 12), q.z + rnd(-1, 1)], v: [0, -14, 0], t: 2, s: 0.012, c: vmul(c, 0.8), l: 0.5, st: 0.06 });
      } else if (!q.e) {
        q.e = 1;
        FX.column([q.x, 0, q.z], 0.78, 44, vmul(vadd(c, [0.12, 0.16, 0.17]), 0.4), 0.75);
        FX.splash([q.x, 0, q.z], 1.7, 30);
        FX.flash([q.x, 0.5, q.z], 2.4, vmul(c, 1.8), 0.25);
        G.shake(0.4);
        Snd.play('column', { p: [q.x, 0, q.z] });
      }
      if (q.e && q.t < W + 0.2 && !q.hit && hyp(p.pos[0] - q.x, p.pos[2] - q.z) < 1.2) {
        const r = p.takeHit({ dmg: 24, kind: 'slam', foe: this, from: [q.x, 0, q.z] });
        if (r === 'hit') q.hit = 1;
      }
    }
    this.cols = this.cols.filter(q => q.t < 2);
  }
  pop(p, r) {
    for (const q of this.pearls)
      if (q.f && vdist(q.p, p) < r) {
        q.dead = 1;
        FX.flash(q.p, 1.3, [2.2, 1.6, 1], 0.25);
        FX.sparks(q.p, 16, [0, 1, 0], [2, 1.8, 1.6], 5);
        Snd.play('pop', { p: q.p, v: 1.2 });
        G.player.st = min(100, G.player.st + 12);
      }
  }
  // what her hands and her staff go round. The second pair of arms is in front of her, and the gown is as wide as a table below
  fill() {
    const g = this.rig,
      B = g.bulk,
      at = (b, x, y, z) => g.attach(b, [x, y, z]);
    B.clear();
    B.put(at(1, 0, 2.45, 0), at(3, 0, 3.55, 0), 0.34);
    B.put(at(5, 0, 4.2, 0), at(5, 0, 4.5, -0.02), 0.27);
    B.put(at(1, 0, 2.25, 0), at(1, 0, 1.9, 0), 0.56);
    B.put(at(1, 0, 1.75, 0), at(1, 0, 1.45, 0), 0.72);
    if (!this.orison) return;
    for (const h of this.orison.hands) {
      B.put(g.P[h.u], g.P[h.f], 0.1);
      B.put(g.P[h.f], h.tip, 0.09);
    }
  }
  // the front of her, for the beads to lie on. Hands that hang down are long, and keep further away from the gown
  front(away = 0) {
    const g = this.rig;
    return [
      [g.attach(1, [0, 2.3, 0]), g.attach(3, [0, 3.5, 0.06]), 0.36],
      [g.attach(1, [0, 2.4, 0.02]), g.attach(1, [0, 2.15, 0.02]), 0.5 + away],
      [g.attach(1, [0, 2.0, 0.02]), g.attach(1, [0, 1.6, 0.02]), 0.64 + away],
    ];
  }
  // the way the bells go: a slow gathering, a push, and a long glide on it
  stroke(t) {
    const u = (t * 0.42) % 1;
    return u < 0.3 ? smooth(0, 0.3, u) : 1 - smooth(0.3, 1, u);
  }
  // Between blows she goes in procession: the crozier is set down, she comes up to it and past it, and it is lifted and set down again
  // hold: how far along it her hand has let it run in a blow
  crook(dt, P, on, hold) {
    const g = this.rig,
      c = this.cro,
      G_ = GROUPS;
    c.w = on ? min(1, c.w + dt * 1.6) : max(0, c.w - dt * 4.5);
    g.slide = c.hold = damp(c.hold, hold, 18, dt);
    if (c.w <= 0) return (c.p = null);
    const J = g.b[3][1],
      H = vadd(g.toW([P[G_.rh.o], J + P[G_.rh.o + 1], P[G_.rh.o + 2]]), vmul(g.sway, 0.85)),
      s = sin(this.yaw),
      k = cos(this.yaw),
      want = [H[0] - k * 0.24 + s * 0.12 + this.vel[0] * 0.42, H[2] + s * 0.24 + k * 0.12 + this.vel[1] * 0.42],
      sp = hyp(this.vel[0], this.vel[1]);
    if (!c.p) {
      const b = g.swordP ? this.staffAt(-g.butt) : H;
      c.p = [b[0], b[2]];
      c.u = 0;
      c.from = c.p.slice();
      c.dur = 0.5;
    }
    if (c.u < 1) {
      c.u = min(1, c.u + dt / c.dur);
      const e = c.u * c.u * (3 - 2 * c.u);
      c.p = [lerp(c.from[0], want[0], e), lerp(c.from[1], want[1], e)];
      if (c.u === 1 && on) {
        R.splash(c.p[0], c.p[1], 0.3, -0.05);
        Snd.play('hitWood', { p: [c.p[0], this.gy, c.p[1]], v: 0.22, r: rnd(0.62, 0.72) });
      }
    } else if (hyp(c.p[0] - want[0], c.p[1] - want[1]) > (sp > 0.6 ? 0.75 : 0.5)) {
      c.u = 0;
      c.from = c.p.slice();
      c.dur = clamp(0.75 - sp * 0.1, 0.4, 0.75);
    }
    const F = [c.p[0], this.gy + 0.26 * sin(PI * c.u), c.p[1]],
      d = vnorm(vsub(H, F)),
      far = clamp(vdist(H, F), 2.2, 3.1),
      l = [k * d[0] - s * d[2], d[1], s * d[0] + k * d[2]],
      yw = atan2(l[0], l[2]),
      pt = Math.asin(clamp(l[1], -1, 1)),
      a = P[G_.sw.o],
      b = P[G_.sw.o + 1],
      A = [sin(a) * cos(b), sin(b), cos(a) * cos(b)],
      m = c.w * c.w * (3 - 2 * c.w),
      D = swing(A, [sin(yw) * cos(pt), sin(pt), cos(yw) * cos(pt)], m);
    P[G_.sw.o] = atan2(D[0], D[2]);
    P[G_.sw.o + 1] = Math.asin(clamp(D[1], -1, 1));
    g.slide = lerp(c.hold, g.butt - far, m);
  }
  // Which way the crook of it looks. While she leans on it, away from her head; in a blow it goes before the staff (to: 1), and is turned that way as she
  // draws back for it (-1)
  roll(dt, to) {
    const g = this.rig,
      d = g.swordD,
      flat = v => vmad(v, d, -vdot(v, d)),
      h = this.staffAt(3),
      s = sin(this.yaw),
      c = cos(this.yaw);
    let e = flat([-0.85 * c + 0.5 * s, 0.1, 0.85 * s + 0.5 * c]),
      k = 5;
    if (vlen(e) < 0.2) e = flat([0, 1, 0]);
    if (to) {
      e = dt > 0 && this.head0 ? flat(vmul(vsub(h, this.head0), to / dt)) : [0, 0, 0];
      const sp = vlen(e);
      k = sp < 90 ? 12 * smooth(2.5, 8, sp) : 0;
    }
    this.head0 = h;
    const o = vnorm(flat(this.edge || e)),
      a = atan2(vdot(vcross(o, e), d), vdot(o, e));
    this.edge = qrot(qaxis(d[0], d[1], d[2], clamp(a * (1 - exp(-k * dt)), -15 * dt, 15 * dt)), o);
    g.swordQ = qlookZ(d, this.edge);
  }
  // She has let go of it. It stands a moment longer, and then goes over like a tree
  letGo(dt) {
    const g = this.rig,
      f = (this.rod ||= {
        at: this.staffAt(-g.butt),
        d: g.swordD.slice(),
        v: [-0.16 * cos(this.yaw), 0, 0.16 * sin(this.yaw)],
        e: this.edge,
        hit: 0,
      }),
      lies = 0.015;
    for (let i = 0; i < 3; i++) f.v[i] = f.v[i] * exp(-0.25 * dt) - 2.1 * dt * ((i === 1 ? 1 : 0) - f.d[1] * f.d[i]);
    f.d = vnorm(vmad(f.d, f.v, dt));
    if (f.d[1] < lies) {
      const hard = min(1, -f.v[1] / 2);
      f.d[1] = lies;
      f.d = vnorm(f.d);
      if (hard > 0.15) {
        const at = z => [f.at[0] + f.d[0] * z, this.gy, f.at[2] + f.d[2] * z];
        for (const z of [1, 2.4, 4.2, 5.3]) {
          const q = at(z);
          FX.splash(q, 0.4 + 0.9 * hard, (8 + 12 * hard) | 0);
          R.splash(q[0], q[2], 0.5, -0.12 * hard);
        }
        Snd.play('hitWood', { p: at(4), v: hard, r: 0.55 });
        if (!f.hit++) {
          Snd.play('thudFlesh', { p: at(4), v: 0.6, r: 0.5 });
          G.shake(0.25);
        }
      }
      f.v = [f.v[0] * 0.4, -f.v[1] * 0.2, f.v[2] * 0.4];
    }
    f.v = vmad(f.v, f.d, -vdot(f.v, f.d));
    // the crook of it comes to lie flat
    let e = vnorm([f.d[2], 0, -f.d[0]]);
    if (vdot(f.e, e) < 0) e = vmul(e, -1);
    e = vlerp(f.e, e, smooth(0.95, 0.15, f.d[1]));
    g.swordD = f.d;
    g.swordQ = qlookZ(f.d, vnorm(vmad(e, f.d, -vdot(e, f.d))));
    g.swordP = vmad(f.at, f.d, g.butt);
  }
  // the mask, and the ring that stands behind it
  crown(dt) {
    const g = this.rig,
      P = g.P,
      Rr = g.R,
      J = g.b,
      t = G.time,
      o = this.maskO,
      sh = o > 0.02 && o < 0.98 ? sin(t * 60) * 0.03 : 0,
      ride = (i, to, q) => {
        P[i] = vadd(P[to], qrot(Rr[to], vsub(J[i], J[to])));
        Rr[i] = q;
      };
    ride(26, 5, qmul(Rr[5], qmul(qaxis(0, 1, 0, o * 1.75 + sh), qaxis(0, 0, 1, -o * 0.25))));
    ride(27, 5, qmul(Rr[5], qmul(qaxis(0, 1, 0, -o * 1.75 - sh), qaxis(0, 0, 1, o * 0.25))));
    this.haloA += dt * (0.05 + this.p2 * 0.5 + this.alarm * 0.8);
    // it is heavy, and it hangs in the water more than it is fixed to her: it comes after her head, and goes on when that has stopped
    const [n, w] = this.crownS,
      q = qconj(Rr[3]),
      v = this.at0 && dt > 0 ? qrot(q, vmul(vsub(P[4], this.neck0 || P[4]), 1 / dt)) : [0, 0, 0];
    this.neck0 = P[4].slice();
    if (vlen(v) < 40) {
      n.v -= clamp(v[2] - (this.neckV || v)[2], -3, 3) * 0.16;
      w.v += clamp(v[0] - (this.neckV || v)[0], -3, 3) * 0.16;
    }
    this.neckV = v;
    spring(n, 0, 7.5, 0.22, dt);
    spring(w, 0, 6.5, 0.22, dt);
    // it gives way to an arm that is raised before it
    let back = 0;
    for (const i of [8, 9, 12, 13]) {
      const p = qrot(q, vsub(P[i], g.attach(3, [0, 4.55, -0.34])));
      back = max(back, (0.3 - p[2]) * smooth(1.9, 1.6, hyp(p[0], p[1])));
    }
    this.ringB = damp(this.ringB, min(back, 0.8), 9, dt);
    ride(
      28,
      4,
      qmul(
        qslerp(Rr[3], Rr[5], 0.5),
        qmul(
          qaxis(1, 0, 0, sin(t * 0.8) * 0.03 + clamp(n.x, -0.35, 0.35)),
          qaxis(0, 0, 1, sin(this.haloA) * 0.35 * (1 - this.p2) + this.haloA * this.p2 + clamp(w.x, -0.4, 0.4)),
        ),
      ),
    );
    P[28] = vsub(P[28], qrot(Rr[3], [0, 0, this.ringB]));
  }
  // what the hands that pray are doing
  pray(dt, S, clip, front) {
    const o = this.orison,
      T = this.ct,
      n = clip ? clip.name : '';
    let to = this.phase2 ? 'reach' : 'pray',
      fret = this.phase2 ? 1 : 0;
    o.quick = 9;
    if (S === 'open') to = T < 0.5 ? 'wide' : 'hang';
    else if (S === 'spit') to = T < 0.9 ? 'clutch' : 'wide';
    else if (S === 'reel') to = T < 0.35 ? 'wide' : 'clutch';
    else if (S === 'die') to = T < 0.3 ? 'wide' : T < 2.2 ? 'clutch' : T < 4 ? 'lift' : 'pray';
    else if (S === 'phase') {
      to = T < 0.25 ? 'clutch' : T < 2.9 ? 'hide' : T < 3.6 ? 'wide' : 'lift';
      fret = T < 2.9 ? smooth(0.8, 2.8, T) * 0.8 : 0.6;
    } else if (S === 'intro') to = T < 4.2 ? 'lift' : T < 5.3 ? 'part' : 'pray';
    else if (n === 'sea') to = T < 4.3 ? 'lift' : 'part';
    else if (n === 'cast') to = 'part';
    else if (n === 'nova') to = T < 1.42 ? 'clutch' : T < 2.6 ? 'wide' : 'part';
    else if (n === 'plunge') to = T < 0.7 ? 'part' : 'close';
    else if (S === 'attack') to = 'close';
    else if (this.hitT > 0.2) to = 'clutch';
    if (n === 'nova' || S === 'phase') o.quick = 13;
    if (to !== this.orison.want && (to === 'wide' || to === 'clutch')) o.jolt(1.5);
    o.want = to;
    o.step(dt, G.time, fret, front);
  }
  drawExtra(com) {
    if (this.disv > 0.85) return;
    const p = com(R.P.veil),
      k = this.p2;
    p.set('uCol', vmul(this.col, 1 + this.alarm))
      .set('uCol2', vlerp([0.55, 0.45, 1.1], [1.7, 0.35, 0.12], k))
      .set('uA', 1 - smooth(0, 0.5, this.disv || 0))
      .set('uPul', 1 + this.alarm * 1.5 + this.burnV * 2)
      .set('uEnv', R.env)
      .set('uLay', 0);
    this.veil.draw();
  }
}
Bestiary.add('abbess', {
  name: 'Ondrel, the Hadal Abbess',
  cls: Abbess,
  packs: ['abbess'],
  cost: 10,
  regions: {},
  tags: ['keeper'],
  nacre: 1500,
});

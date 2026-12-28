// ───────────────────────── Saint Ebb's moves ─────────────────────────
// Two tables of them. What the chains do with him (EBB_MOVES), and after that what he does himself (EBB_DEEDS). hit: when it lands. at: how far from the place
// it is meant for he has to be by then, and how far to one side. fly: when he sets out for there. r: how wide it lands. own: it lands where he is himself

// ───────── the first half: what the chains do with him. Metres are counted from where he hangs when they leave him alone
const EBB_HUNG = new Dials({
  up: 1, // how far they have him above that
  fore: 1, // and out in front of it
  tip: [3, 'deg'], // he and his boat are one piece: over to the front, round to his left, and up on his left side
  back: [3, 'deg'], // how far his chest gives in its straps
  hip: [2, 'deg'], // his legs: to the front, to his left
  head: [3, 'deg'],
  lw: 3, // his wrists, from the heart of him, whichever way he is tipped: they hang from the roof as well
  rw: 3,
  curl: 2, // his fingers: 0 flat, 1 a fist. The right hand is closed round the chain of the weight
  flat: 2, // 1: that hand lies on the floor
  slack: 5, // of each chain
  kneel: 1,
});
const EBB_HANG = {
  up: 0,
  fore: 0,
  tip: [3, 0, 0],
  back: [0, 0, 0],
  hip: [0, 0],
  head: [17, 0, 0],
  lw: [2.05, -0.62, 0.55],
  rw: [-2, -0.85, 0.5],
  curl: [0.3, 0.8],
  flat: [0, 0],
  slack: [0, 0, 0.12, 0, 0.2],
  kneel: 0,
};
const EBB_H = EBB_HUNG.pose(EBB_HANG);
// how stiffly and how evenly each of them is chased. Tons of wood on chain: it is late, goes past, and comes back
const EBB_LOOSE = {
  up: [8.5, 0.42],
  fore: [7, 0.6],
  tip: [6, 0.4],
  back: [8, 0.45],
  hip: [4.2, 0.3],
  head: [7, 0.34],
  lw: [10, 0.5],
  rw: [9, 0.5],
  curl: [10, 0.5],
  flat: [14, 1],
  slack: [9, 0.9],
  kneel: [9, 1],
};
const EBB_MOVES = {};
{
  const H = EBB_HANG,
    K = (n, d, k, o) => (EBB_MOVES[n] = EBB_HUNG.clip(n, d, EBB_H, k, o));
  // the empty hand, the one that used to bless. They haul it up until he hangs from it, and let go
  K(
    'left',
    2.85,
    [
      [0, H],
      [0.14, { up: -0.14, tip: [7, 3, -4], lw: [2.1, -0.7, 0.6] }],
      [0.5, { up: 0.42, tip: [-7, 12, 14], lw: [1.55, 2.75, 0.1], rw: [-1.95, -1.25, 0.5], head: [2, 8, -12], curl: [0.1, 0.8], back: [-4, 0, 4] }],
      [0.82, { up: 0.6, tip: [-11, 17, 17], lw: [1.45, 2.88, 0], head: [-2, 10, -14], hip: [10, -8], curl: [0.02, 0.8] }],
      [0.93, { up: 0.6, tip: [-9, 15, 15], lw: [1.45, 2.88, 0.1], fore: -0.2, slack: [0, 0, 0.1, 0, 0.1] }],
      [1.35, { up: -3.02, fore: 0.7, tip: [63, -7, -7], lw: [0.72, -1.84, 2.25], head: [-26, 0, 6], hip: [-18, 0], flat: [1, 0], curl: [0, 0.8], back: [6, 0, 0], kneel: 0.55, slack: [0.3, 0, 0.5, 0.9, 0] }],
      [1.52, { up: -3.16, fore: 0.85, tip: [65, -4, -10], lw: [0.72, -1.72, 2.1], rw: [-2.2, -0.2, 0.2], head: [-10, 0, 10], flat: [1, 0], slack: [0.85, 0.1, 0.9, 1.2, 0], kneel: 0.7 }],
      [1.95, { up: -3.05, fore: 0.8, tip: [62, -2, -8], lw: [0.74, -1.8, 2.12], rw: [-2.2, -0.4, 0.3], head: [6, 0, 8], flat: [1, 0], slack: [0.5, 0.05, 0.6, 0.7, 0], kneel: 0.7 }],
      [2.3, { up: -1.5, fore: 0.35, tip: [38, 5, 6], lw: [1.5, -0.1, 1.35], flat: [0, 0], curl: [0.35, 0.8], head: [20, 0, -4], slack: [0, 0, 0.1, 0, 0.3], kneel: 0.1 }],
      [2.85, H],
    ],
    { hit: 1.35, at: [3.15, 0.72], fly: 0.72, r: 2.15 },
  );
  // the other one, with the weight. The hand goes up with a jerk, the weight goes on past it, over, and down
  K(
    'right',
    2.85,
    [
      [0, H],
      [0.14, { up: -0.12, tip: [6, -3, 4] }],
      [0.48, { up: 0.3, tip: [-6, -12, -12], rw: [-1.85, 2.6, 0], lw: [2, -1.1, 0.5], head: [2, -8, 12], back: [-4, 0, -4] }],
      [0.85, { up: 0.5, tip: [-13, -20, -15], rw: [-1.8, 2.72, -0.3], head: [-4, -10, 14], hip: [12, 8] }],
      [0.98, { up: 0.48, tip: [-10, -18, -12], rw: [-1.75, 2.72, 0], fore: -0.3 }],
      [1.35, { up: -1.75, fore: 0.55, tip: [47, 9, 6], rw: [-0.8, -1.3, 2.25], lw: [2.3, 0.2, -0.1], head: [-16, 0, -4], hip: [-16, 0], slack: [0, 0.4, 0.3, 0.4, 0] }],
      [1.52, { up: -1.95, fore: 0.7, tip: [53, 11, 9], rw: [-0.85, -1.5, 2.15], head: [4, 0, -8], slack: [0.05, 0.8, 0.6, 0.6, 0], kneel: 0.15 }],
      [1.95, { up: -1.8, fore: 0.6, tip: [48, 8, 7], rw: [-0.95, -1.4, 2.1], head: [16, 0, -6], slack: [0, 0.4, 0.4, 0.3, 0] }],
      [2.35, { up: -0.6, fore: 0.1, tip: [18, -2, -3], rw: [-1.7, -0.5, 1.2], lw: [2.1, -0.5, 0.5], slack: [0, 0, 0.1, 0, 0.3] }],
      [2.85, H],
    ],
    { hit: 1.35, at: [4.9, -0.9], fly: 0.75, r: 2.15 },
  );
  // both at once. He is lifted by them, his head goes down between his shoulders, and all of it comes down round him: the only safe place is at his feet
  K(
    'both',
    3.2,
    [
      [0, H],
      [0.18, { up: -0.18, tip: [6, 0, 0] }],
      [0.7, { up: 0.8, tip: [-5, 0, 3], lw: [1.75, 2.6, 0.1], rw: [-1.9, 2.5, 0.1], head: [30, 0, 0], curl: [0.1, 0.8], back: [-3, 0, 0] }],
      [1.2, { up: 1.15, tip: [-11, 0, -2], lw: [1.6, 2.75, -0.1], rw: [-1.85, 2.65, -0.15], head: [18, 0, 4], hip: [12, 0], curl: [0.02, 0.8] }],
      [1.42, { up: 1.18, tip: [-10, 0, 0], lw: [1.6, 2.78, 0], rw: [-1.85, 2.68, -0.05] }],
      [1.75, { up: -2.78, fore: 0.5, tip: [64, 0, 0], lw: [1.75, -2.08, 1.75], rw: [-1.75, -1.6, 1.6], head: [-24, 0, 0], hip: [-14, 0], flat: [1, 0.4], kneel: 0.5, slack: [0.3, 0.4, 0.4, 0.8, 0] }],
      [1.93, { up: -3, fore: 0.6, tip: [70, 0, 3], lw: [1.75, -1.86, 1.7], rw: [-1.75, -1.5, 1.55], head: [2, 0, 0], flat: [1, 0.4], kneel: 0.7, slack: [0.7, 0.8, 0.9, 1.1, 0] }],
      [2.35, { up: -2.85, fore: 0.55, tip: [66, 0, 0], lw: [1.78, -1.98, 1.72], rw: [-1.78, -1.55, 1.6], head: [10, 0, 0], flat: [1, 0.3], kneel: 0.6, slack: [0.4, 0.4, 0.5, 0.6, 0] }],
      [2.7, { up: -1.1, fore: 0.2, tip: [26, 0, 0], lw: [1.9, -0.2, 1.1], rw: [-1.95, -0.4, 1.1], flat: [0, 0], kneel: 0 }],
      [3.2, H],
    ],
    { hit: 1.75, own: 1, r: 3.3 },
  );
  // hauled up in two pulls, held, and dropped on his knees
  K(
    'knees',
    3.95,
    [
      [0, H],
      [0.14, { up: -0.18 }],
      [0.55, { up: 1.25, tip: [-5, 0, 4], lw: [1.85, 0.6, 0.4], rw: [-1.95, 0.4, 0.4], head: [26, 0, 0] }],
      [0.74, { up: 1.12, tip: [-3, 0, 1] }],
      [1.2, { up: 2.75, tip: [-6, 0, -4], lw: [1.75, 1.7, 0.3], rw: [-1.9, 1.5, 0.3], head: [30, 0, 4], hip: [6, 0] }],
      [1.38, { up: 2.62, tip: [-3, 0, -1] }],
      [1.58, { up: 2.7, tip: [-2, 0, 0], lw: [1.75, 1.7, 0.3], rw: [-1.9, 1.5, 0.3], kneel: 0 }],
      [1.95, { up: -2.28, tip: [7, 0, 0], lw: [1.8, 1.55, 0.2], rw: [-1.95, 1.3, 0.2], head: [-20, 0, 0], kneel: 1, slack: [0.3, 0.3, 0.2, 0.7, 0.2] }],
      [2.14, { up: -2.52, fore: 0.15, tip: [27, 0, 0], lw: [1.35, -1.6, 1.5], rw: [-1.6, -1.35, 1.35], head: [46, 0, 0], kneel: 1, flat: [0.8, 0], slack: [0.7, 0.6, 0.6, 1, 0.3], back: [8, 0, 0] }],
      [2.55, { up: -2.42, fore: 0.1, tip: [23, 0, 3], lw: [1.4, -1.45, 1.45], rw: [-1.65, -1.2, 1.35], head: [40, 0, 6], kneel: 1, flat: [0.8, 0], slack: [0.5, 0.4, 0.5, 0.7, 0.3], back: [5, 0, 0] }],
      [3.05, { up: -2.35, tip: [17, 0, -2], lw: [1.75, -0.4, 1], rw: [-1.85, -0.6, 0.9], head: [34, 0, -4], kneel: 1, flat: [0, 0], slack: [0, 0, 0.2, 0.1, 0.3], back: [0, 0, 0] }],
      [3.45, { up: -0.5, tip: [1, 0, 3], kneel: 0.1 }],
      [3.95, H],
    ],
    { hit: 1.95, own: 1, r: 2.7 },
  );
  // the chain at the stern of his boat goes up, the one at the bow is let go of: he goes over on his face, and the boat comes down over him like a lid
  K(
    'bow',
    3.75,
    [
      [0, H],
      [0.2, { up: -0.12, tip: [7, 0, 0] }],
      [0.72, { up: 0.3, tip: [-13, 0, 0], head: [-12, 0, 0], lw: [2.15, -0.3, 0.7], rw: [-2.1, -0.5, 0.65], fore: -0.15, back: [-4, 0, 0] }],
      [1.12, { up: 0.34, tip: [-16, 0, 2], head: [-16, 0, 0], hip: [12, 0], fore: -0.2 }],
      [1.7, { up: -3.58, fore: 1.2, tip: [94, 0, 0], head: [12, 0, 0], lw: [2, 1.15, -0.55], rw: [-2, 0.95, -0.5], hip: [-10, 0], kneel: 1, slack: [0, 0, 1.4, 1.6, 0] }],
      [1.86, { up: -3.66, fore: 1.25, tip: [96, 0, 0], head: [27, 0, 3], lw: [2.05, 0.8, -0.3], rw: [-2.05, 0.6, -0.3], kneel: 1, slack: [0.1, 0.1, 1.8, 2, 0] }],
      [2.55, { up: -3.6, fore: 1.2, tip: [94, 0, 1], head: [24, 0, 6], lw: [2.05, 0.6, -0.1], rw: [-2.05, 0.4, -0.1], kneel: 1, slack: [0, 0, 1.4, 1.6, 0] }],
      [3.1, { up: -1.5, fore: 0.4, tip: [40, 0, 0], head: [20, 0, 0], lw: [2.05, -0.2, 0.6], rw: [-2, -0.5, 0.5], kneel: 0.25, slack: [0, 0, 0.2, 0.1, 0.6] }],
      [3.75, H],
    ],
    { hit: 1.7, own: 1, strip: [0.4, 5.6, 1.5] },
  );
  // hauled back to the edge of the floor, and let go: he goes through the whole room like the clapper of a bell. `pass` seconds from end to end
  K(
    'swing',
    4.7,
    [
      [0, H],
      [0.3, { up: 0.1, tip: [-16, 0, 3], lw: [2, -0.1, -0.2], rw: [-1.95, -0.4, -0.2], head: [30, 0, 0] }],
      [0.9, { up: 0.7, tip: [-20, 0, -3], lw: [1.9, 0.3, -0.5], rw: [-1.9, 0, -0.5], head: [34, 0, 0], hip: [16, 0] }],
      [1.5, { up: 1.7, tip: [24, 0, 2], lw: [1.8, 1.1, 0.4], rw: [-1.85, 0.8, 0.4], head: [6, 0, 0], hip: [-14, 0] }],
      [1.72, { up: 1.75, tip: [30, 0, 0], lw: [1.75, 1.3, 0.6], rw: [-1.8, 1, 0.6], head: [-6, 0, 0], hip: [-20, 0] }],
      [2.3, { up: -0.4, tip: [6, 0, 0], lw: [2.2, 0.5, -0.4], rw: [-2.1, 0.2, -0.4], head: [-14, 0, 0], hip: [-24, 0] }],
      [2.95, { up: 1.2, tip: [-30, 0, 0], lw: [2, 0.7, 0.6], rw: [-1.95, 0.4, 0.7], head: [30, 0, 0], hip: [30, 0] }],
      [3.5, { up: 0.1, tip: [8, 0, 6], lw: [2.1, -0.5, 0.4], rw: [-2, -0.7, 0.4], head: [24, 0, -6], hip: [-10, 0] }],
      [4.1, { up: 0, tip: [0, 0, -4], hip: [8, 0] }],
      [4.7, H],
    ],
    { hit: 1.72, pass: 1.24, wide: 1.3 },
  );
  // they twist him up, and let him unwind, with the weight out at the end of his arm
  K(
    'spin',
    6.1,
    [
      [0, H],
      [0.35, { up: 0.15, tip: [2, 0, 3], lw: [1.7, -0.9, 0.3], rw: [-1.7, -1.05, 0.3] }],
      [1.45, { up: 0.75, tip: [4, 0, -3], lw: [1.2, -0.8, 0.75], rw: [-1.3, -1, 0.75], head: [28, 0, 0], hip: [6, 0] }],
      [1.75, { up: 0.78, tip: [4, 0, -4], lw: [1.15, -0.8, 0.8], rw: [-1.3, -1, 0.8] }],
      [2.25, { up: 0.1, tip: [2, 0, -17], lw: [2.75, 0.5, -0.4], rw: [-2.75, -0.85, -0.5], head: [12, -10, 16], hip: [0, 14] }],
      [3.7, { up: 0, tip: [3, 0, -19], lw: [2.8, 0.55, -0.4], rw: [-2.8, -0.95, -0.4], head: [14, -8, 18], hip: [0, 16] }],
      [4.35, { up: 0, tip: [4, 0, -8], lw: [2.5, -0.1, 0.1], rw: [-2.4, -0.9, 0.2], head: [30, 0, -12], hip: [0, 4] }],
      [5, { up: -0.1, tip: [5, 0, 7], head: [38, 0, 14], lw: [2.2, -0.7, 0.4], rw: [-2.1, -0.9, 0.4] }],
      [6.1, H],
    ],
    { hit: 1.75, turn: 2.6, turns: 3 },
  );
  // brought down: a chain is cut, or a blow has been turned, and what is left of them lets him down on his knees. Played to `stay`, held, and then the rest of it
  K(
    'sag',
    1.9,
    [
      [0, H],
      [0.16, { up: 0.1, tip: [-7, 0, 4], head: [-14, 0, 0] }],
      [0.52, { up: -2.3, tip: [12, 0, 5], lw: [1.75, 1, 0.35], rw: [-1.85, 0.8, 0.35], head: [40, 0, 6], kneel: 1, slack: [0, 0, 0.5, 0.6, 0.3] }],
      [0.68, { up: -2.46, tip: [21, 0, 7], lw: [1.7, 1.15, 0.45], rw: [-1.8, 0.95, 0.45], head: [54, 0, 10], kneel: 1, slack: [0, 0, 0.9, 0.8, 0.3] }],
      [1, { up: -2.38, tip: [17, 0, 4], lw: [1.7, 1.05, 0.4], rw: [-1.8, 0.85, 0.4], head: [48, 0, 12], kneel: 1, slack: [0, 0, 0.6, 0.6, 0.3] }],
      [1.4, { up: -2.2, tip: [8, 0, 1], head: [30, 0, 4], kneel: 1 }],
      [1.62, { up: 0.12, tip: [-3, 0, -2], kneel: 0 }],
      [1.9, H],
    ],
    { stay: 1 },
  );
  // up in the vault, waiting to be let down
  K('sleep', 9, [[0, { ...H, head: [40, 0, 8], lw: [1.7, -1.2, 0.35], rw: [-1.7, -1.4, 0.35] }]], {});
  K('hang', 9, [[0, H]], {});
  // what is left of the chains hauls him up, and stops. Then he finds out that a hand is his, and gets himself out of the boat with it.
  // wake: the hand. tear: when the straps begin to go. free: when they have gone
  K(
    'turn',
    4.32,
    [
      [0, H],
      [0.16, { up: -0.16, tip: [8, 0, 2] }],
      [0.5, { up: 1.35, tip: [2, 0, -3], lw: [1.3, -1.6, 0.3], rw: [-1.3, -1.7, 0.3], head: [44, 0, 8], hip: [8, 0] }],
      [0.64, { up: 1.2 }],
      [1.12, { up: 3, tip: [6, 0, 4], head: [30, 0, 4] }],
      [1.22, { up: 2.86, tip: [-3, 0, 3] }],
      [1.85, { up: 2.9, tip: [3, 0, -1], head: [46, 0, 10], lw: [1.15, -1.7, 0.35], rw: [-1.2, -1.75, 0.3], curl: [0.3, 0.8] }],
      [2.02, { curl: [1, 0.8], head: [44, 0, 6] }],
      [2.2, { curl: [0.05, 0.8] }],
      [2.62, { lw: [1, 0.5, 1.2], curl: [0.25, 0.8], head: [18, 26, -8], tip: [2, 0, 1] }],
      [2.86, { curl: [0.95, 0.8], head: [14, 24, -4] }],
      [3.12, { curl: [0, 0.8], head: [16, 26, -14] }],
      [3.42, { lw: [0.96, 0.68, 1.16], curl: [0.35, 0.8], head: [8, 22, -18], rw: [-1.25, -1.6, 0.35] }],
      [3.72, { lw: [0.95, 0.1, 0.65], rw: [-0.95, 0.1, 0.65], curl: [1, 0.8], head: [22, 0, 0], back: [12, 0, 0], tip: [6, 0, 0] }],
      [3.92, { back: [-14, 0, 6], tip: [-7, 0, 5], head: [-16, 0, 0], lw: [1.25, 0.4, 0.75], rw: [-1.25, 0.4, 0.75] }],
      [4.08, { back: [16, 0, -5], tip: [7, 0, -5], head: [24, 0, 0], lw: [1, 0.2, 0.7], rw: [-1, 0.2, 0.7] }],
      [4.32, { up: 2.9, back: [-22, 0, 0], tip: [-9, 0, 0], head: [-28, 0, 0], lw: [1.7, 0.9, 0.6], rw: [-1.7, 0.7, 0.6], hip: [-10, 0] }],
    ],
    { up: 0, wake: 2.6, tear: 3.2, free: 4.32 },
  );
}

const EBB_SOLE = { up: 0.42, ball: 0.5, heel: -0.25 }; // his ankle's height, and from it to where a foot rolls: over its toes, and over its heel
// where his ankle is when the heel is up by a: how far in front of where it stands otherwise, and how high above the floor
const ebbAnkle = a => {
  const c = cos(a),
    s = sin(a),
    r = a > 0 ? EBB_SOLE.ball : EBB_SOLE.heel;
  return [r - r * c + EBB_SOLE.up * s, EBB_SOLE.up * c + r * s];
};
// ───────── the second half: what he does by himself. Metres are counted from the spot on the floor where he stands, to his left, up, and to his front
const EBB_FREE = new Dials({
  hip: 3, // from where his hips are when he stands up straight
  pel: [3, 'deg'],
  wst: [3, 'deg'],
  chs: [3, 'deg'],
  head: [3, 'deg'],
  lh: 3, // the middle of each hand
  rh: 3,
  lz: 3, // which way its thumb is
  rz: 3,
  el: 2, // his elbows: 0 down at his sides, 1 up and out
  lc: 3, // his fingers: the first, the others, the thumb
  rc: 3,
  flat: 2, // 1: that palm is on the floor
  lf: 3, // the floor under each ankle as it is when that foot is flat, and how the foot is turned: toes to his left, heel up
  rf: 3,
  lt: [2, 'deg'],
  rt: [2, 'deg'],
  face: 1, // how far the two halves of his face stand open
});
const EBB_STAND = {
  hip: [0, -0.16, 0],
  pel: [5, 0, 0],
  wst: [4, 0, 0],
  chs: [6, 0, 0],
  head: [-3, 0, 0],
  lh: [1.5, 2.5, 0.75],
  rh: [-1.55, 2.95, 0.7],
  lz: [-0.3, 0.1, 1],
  rz: [0.1, 0.7, 0.7],
  el: [0.05, 0.12],
  lc: [0.18, 0.28, 0.2],
  rc: [1, 1, 0.9],
  flat: [0, 0],
  lf: [0.62, 0, 0.14],
  rf: [-0.62, 0, -0.14],
  lt: [9, 0],
  rt: [-11, 0],
  face: 0.55,
};
const EBB_S = EBB_FREE.pose(EBB_STAND);
// nobody holds him up now. He is as heavy as ever, but it is he who stops it
const EBB_SURE = {
  hip: [9.5, 0.8],
  pel: [9, 0.6],
  wst: [9, 0.5],
  chs: [9.5, 0.46],
  head: [7.5, 0.4],
  lh: [13, 0.62],
  rh: [12, 0.6],
  lz: [12, 0.8],
  rz: [12, 0.8],
  el: [9, 0.8],
  lc: [14, 0.6],
  rc: [14, 0.8],
  flat: [16, 1],
  lf: [24, 1],
  rf: [24, 1],
  lt: [20, 1],
  rt: [20, 1],
  face: [9, 0.4],
};
const EBB_DEEDS = {};
{
  const S = EBB_STAND,
    OPEN = [-0.1, -0.06, 0],
    FIST = [1, 1, 1],
    // a foot is written down by where its ankle is. What stands on the floor is the rest of it: with its heel up it stands further back
    foot = k => {
      let l = 0,
        r = 0;
      return k.map(([t, p, h]) => {
        const o = { ...p };
        if (p.lt) l = p.lt[1] * D2R;
        if (p.rt) r = p.rt[1] * D2R;
        if (p.lf) o.lf = [p.lf[0], p.lf[1], p.lf[2] - ebbAnkle(l)[0]];
        if (p.rf) o.rf = [p.rf[0], p.rf[1], p.rf[2] - ebbAnkle(r)[0]];
        return [t, o, h];
      });
    },
    K = (n, d, k, o) => (EBB_DEEDS[n] = EBB_FREE.clip(n, d, EBB_S, foot(k), o));
  K('stand', 9, [[0, S]], {});
  // out of the boat, seven metres down, and onto the floor on his hands and knees. After that he does what he has never done: he gets up.
  // land: when he is down. first: when his foot is under him. The key at 0 is replaced by where he was
  K(
    'loose',
    4.6,
    [
      [0, { ...S, hip: [0, 3.6, 0], pel: [-6, 0, 0], wst: [-6, 0, 0], chs: [-14, 0, 0], head: [-22, 0, 0], lh: [1.9, 8.2, 0.7], rh: [-1.9, 8, 0.7], lc: OPEN, lf: [0.5, 3.9, -0.5], rf: [-0.5, 3.8, -0.2], lt: [0, 40], rt: [0, 50], face: 0.2, el: [0.5, 0.5] }],
      [0.22, { hip: [0, 3.27, 0], lh: [2.6, 8.4, 0.6], rh: [-2.5, 8.2, 0.5], pel: [2, 0, 5] }],
      [0.44, { hip: [0, 2.26, 0], lh: [2.4, 7.2, 1.3], rh: [-2.4, 6.9, 1.2], pel: [16, 0, -3], wst: [2, 0, 0], chs: [0, 0, 0], lf: [0.55, 2.6, -0.4], rf: [-0.55, 2.4, 0] }],
      [0.66, { hip: [0, 0.6, 0], lh: [1.7, 3.9, 1.9], rh: [-1.75, 3.8, 1.8], pel: [34, 0, 0], chs: [4, 0, 0], head: [-34, 0, 0], lf: [0.6, 1, -0.8], rf: [-0.6, 0.9, -0.6], lt: [0, 60], rt: [0, 60] }],
      [0.88, { hip: [0, -1.5, 0], lh: [1.2, 0.3, 2.1], rh: [-1.25, 0.42, 2], pel: [56, 0, 0], wst: [10, 0, 0], chs: [4, 0, 0], head: [-26, 0, 0], flat: [1, 0], lc: [0, 0, 0.1], lf: [0.6, 0, -1.15], rf: [-0.6, 0, -1.05], lt: [4, 80], rt: [-4, 80], el: [0.6, 0.6] }],
      [1.02, { hip: [0, -1.78, 0.06], pel: [60, 0, 0], wst: [14, 0, 0], chs: [20, 0, 4], head: [22, 0, 6], el: [0.95, 0.95] }],
      [1.5, { hip: [0, -1.62, 0], pel: [58, 0, 0], wst: [12, 0, 0], chs: [12, 0, -3], head: [30, 0, -6], face: 0.2 }],
      [2.05, { hip: [0, -1.55, -0.05], chs: [2, 0, 0], head: [-34, 0, 6], face: 0.75, lh: [1.2, 0.3, 2.05], rh: [-1.25, 0.42, 1.95], flat: [1, 0], lc: [0, 0, 0.1], el: [0.5, 0.5] }],
      [2.5, { hip: [0.12, -1.15, -0.15], pel: [38, 0, 4], wst: [14, 0, 0], chs: [8, 0, -4], head: [-14, 0, 0], lh: [1.25, 0.32, 1.7], rh: [-1.4, 1.3, 1.5], flat: [1, 0], lf: [0.62, 0, -1.05], lt: [4, 74], rf: [-0.62, 0, 0.35], rt: [-10, 0] }],
      [2.95, { hip: [-0.2, -0.5, 0.05], pel: [18, 0, -6], wst: [12, 0, 4], chs: [10, 0, 5], head: [2, 0, 0], lh: [2.3, 2.6, 0.9], rh: [-2.3, 3, 0.7], flat: [0, 0], lc: [0.05, 0.08, 0], lf: [0.72, 0, -0.35], lt: [12, 34], rf: [-0.68, 0, 0.32], el: [0.6, 0.6] }],
      [3.3, { hip: [0.22, -0.1, 0], pel: [2, 0, 6], wst: [0, 0, -4], chs: [-4, 0, -6], head: [6, 0, 8], lh: [2.75, 4.1, 0.3], rh: [-2.6, 3.7, 0.4], lf: [0.8, 0, 0.05], lt: [14, 0], rf: [-0.7, 0, 0.1], face: 0.7 }],
      [3.62, { hip: [-0.14, -0.12, 0.02], pel: [4, 0, -4], wst: [2, 0, 3], chs: [0, 0, 5], head: [26, 14, -8], lh: [1.15, 4.3, 1.75], lz: [1, 0.3, 0.1], rh: [-2.4, 3.4, 0.4], lc: [0.3, 0.4, 0.3], el: [0.2, 0.4] }],
      [3.84, { lc: FIST }],
      [4.02, { hip: [0, -0.24, 0.02], chs: [10, 0, 0], head: [24, 10, -6], lh: [1.05, 4.1, 1.8], lc: OPEN }],
      [4.22, { hip: [0, -0.02, -0.06], pel: [0, 0, 0], wst: [-6, 0, 0], chs: [-17, 0, 0], head: [-24, 0, 0], lh: [2.5, 3.8, 0.1], rh: [-2.3, 3.7, 0.1], lz: S.lz, face: 1, el: [0.5, 0.5] }],
      [4.6, S],
    ],
    { land: 0.88, first: 2.42, roar: 4.16 },
  );
  // he wants your lantern, and reaches for it as a child would, with all of his arm
  K(
    'left',
    2.6,
    [
      [0, S],
      [0.36, { hip: [0.12, -0.32, -0.35], pel: [2, 14, 0], wst: [-2, 14, 3], chs: [-4, 22, 6], head: [4, -34, -4], lh: [2.75, 3.7, -0.35], lz: [-0.2, 1, 0.3], el: [0.9, 0.2], lc: OPEN, rh: [-1.3, 2.9, 1.05], lf: [0.84, 0, -0.4], lt: [28, 0], rf: [-0.6, 0, 0.5], rt: [0, 0], face: 0.8 }],
      [0.68, { hip: [0.14, -0.38, -0.42], chs: [-6, 27, 7], wst: [-3, 17, 3], lh: [2.85, 3.5, -0.65], rf: [-0.58, 0.35, 0.9] }],
      [0.86, { hip: [0.02, -0.62, 0.1], pel: [10, 0, 0], wst: [10, 0, 0], chs: [12, 2, 2], lh: [2.45, 1.8, 1.9], lz: [0, 1, 0.2], el: [0.5, 0.2], rf: [-0.52, 0.12, 1.5] }],
      [1, { hip: [-0.06, -1, 0.55], pel: [18, -10, 0], wst: [20, -12, 0], chs: [26, -18, -4], head: [-36, 22, 0], lh: [0.7, 0.72, 3.15], lz: [0.1, 1, 0], lc: [0.1, 0.1, 0.05], rh: [-1.95, 2.6, -0.3], rf: [-0.5, 0, 1.6], lf: [0.8, 0, -0.75], lt: [30, 40], el: [0.2, 0.3] }],
      [1.13, { hip: [-0.1, -1.08, 0.62], chs: [27, -24, -5], lh: [-0.3, 0.78, 3.2], lc: [0.9, 1, 0.95] }],
      [1.5, { hip: [-0.02, -0.88, 0.5], pel: [15, -8, 0], wst: [16, -10, 0], chs: [20, -16, -2], head: [-6, 12, 0], lh: [0.05, 1.05, 2.95], lc: FIST, lf: [0.8, 0, -0.6], lt: [24, 26] }],
      [1.95, { hip: [0, -0.35, 0.15], pel: [7, 0, 0], wst: [6, 0, 0], chs: [8, -4, 0], head: [28, 6, -10], lh: [0.8, 3.75, 1.85], lz: [1, 0.25, 0.15], lc: [0.1, 0.15, 0.1], el: [0.15, 0.12], rh: [-1.7, 2.8, 0.4], rf: [-0.62, 0, 0.5], lf: [0.7, 0, -0.1], lt: [12, 0], rt: [-8, 0] }],
      [2.6, S],
    ],
    { hit: 1, at: [3.2, -0.05], fly: 0.42, r: 2.15 },
  );
  // he has you, and holds you up like a lantern, to look for them. Low over the floor, from one side to the other
  K(
    'lamp',
    3.9,
    [
      [0, { ...S, hip: [-0.1, -1.08, 0.62], pel: [18, -10, 0], wst: [20, -12, 0], chs: [27, -24, -5], head: [-20, 16, 0], lh: [-0.3, 0.78, 3.2], lz: [0.1, 1, 0], lc: FIST, rf: [-0.5, 0, 1.6], lf: [0.8, 0, -0.75], lt: [30, 40], rh: [-1.95, 2.6, -0.3], face: 0.8 }],
      [0.5, { hip: [0, -0.4, 0.2], pel: [6, 0, 0], wst: [2, 0, 0], chs: [0, 0, 4], head: [14, 4, 12], lh: [0.75, 5.05, 2.05], lz: [0, 1, 0.15], el: [0.5, 0.15], rh: [-1.7, 3, 0.4], lf: [0.72, 0, -0.1], lt: [12, 0], rf: [-0.62, 0, 0.5] }],
      [1.05, { hip: [0, -0.45, 0.2], head: [8, 4, 16], lh: [0.7, 5.2, 2.1], face: 1 }],
      [1.6, { hip: [0.16, -0.95, 0.25], pel: [22, 14, 0], wst: [16, 14, 0], chs: [16, 16, 3], head: [18, 18, 4], lh: [2.6, 3.2, 2], el: [0.8, 0.15] }],
      [2.3, { hip: [0, -1, 0.35], pel: [24, 0, 0], wst: [18, 0, 0], chs: [18, 0, 0], head: [22, 0, -4], lh: [0.75, 2.9, 3] }],
      [2.95, { hip: [-0.16, -0.95, 0.25], pel: [20, -16, 0], wst: [15, -14, 0], chs: [15, -18, -3], head: [18, -18, -6], lh: [-1.1, 3.1, 2.6], el: [0.6, 0.15] }],
      [3.3, { hip: [0, -0.4, 0.1], pel: [8, -4, 0], wst: [6, 0, 0], chs: [6, -4, 0], head: [16, -4, -12], lh: [0.35, 3.6, 2.5], lc: [0.9, 0.9, 0.8] }],
      [3.45, { lc: OPEN }],
      [3.9, S],
    ],
    { free: 3.4 },
  );
  // the weight, once round over his head, because he can, and down
  K(
    'right',
    2.6,
    [
      [0, S],
      [0.26, { hip: [-0.1, -0.34, 0], wst: [8, -8, 0], chs: [10, -14, 0], rh: [-1.9, 2.3, 0.4], lh: [1.5, 2.9, 1.1] }],
      [0.52, { hip: [-0.14, -0.06, -0.1], pel: [0, -12, 0], wst: [-6, -10, 0], chs: [-10, -16, -6], head: [6, 26, 6], rh: [-1.7, 6.7, 0], rz: [0.3, 0.3, 0.9], el: [0.2, 0.7], lh: [2.1, 3.2, 1], lc: OPEN, rf: [-0.8, 0, -0.45], rt: [-26, 0], lf: [0.6, 0, 0.5] }],
      [0.8, { hip: [-0.1, -0.12, -0.2], chs: [-12, -22, -6], rh: [-1.5, 6.9, -0.3], lf: [0.56, 0.3, 0.9] }],
      [1.05, { hip: [0.06, -0.72, 0.55], pel: [14, 10, 0], wst: [18, 12, 0], chs: [24, 18, 4], head: [-28, -18, 0], rh: [-0.8, 2.15, 2.55], rz: [0.2, 0.9, -0.3], el: [0.1, 0.35], lh: [2.3, 2.9, -0.5], lf: [0.55, 0, 1.4], lt: [2, 0], rf: [-0.8, 0, -0.7], rt: [-28, 36] }],
      [1.22, { hip: [0.08, -0.9, 0.62], chs: [28, 20, 4], rh: [-0.75, 1.5, 2.45], head: [-14, -14, 0] }],
      [1.65, { hip: [0.04, -0.7, 0.5], pel: [12, 8, 0], wst: [15, 10, 0], chs: [20, 14, 2], rh: [-0.9, 1.7, 2.2], head: [4, -8, 4] }],
      [2.1, { hip: [0, -0.35, 0.1], pel: [6, 0, 0], wst: [6, 0, 0], chs: [4, -4, -2], rh: [-1.5, 3, 1.1], lf: [0.62, 0, 0.4], rf: [-0.66, 0, -0.2], rt: [-12, 0], lh: [1.7, 2.8, 0.5] }],
      [2.6, S],
    ],
    { hit: 1.05, at: [4.85, -0.75], fly: 0.4, r: 2.15 },
  );
  // both palms on the floor, as they slap the water who have just found out about water
  K(
    'both',
    3,
    [
      [0, S],
      [0.2, { hip: [0, -0.42, -0.05], wst: [12, 0, 0], chs: [12, 0, 0], head: [2, 0, 0], lh: [1.6, 2.1, 1], rh: [-1.65, 2.4, 1], lc: OPEN }],
      [0.62, { hip: [0, 0.02, -0.12], pel: [-4, 0, 0], wst: [-6, 0, 0], chs: [-14, 0, 0], head: [2, 0, 0], lh: [1.35, 7.1, 0.3], rh: [-1.4, 7, 0.3], lz: [-1, 0.2, 0.3], rz: [1, 0.2, 0.3], el: [0.8, 0.8], lt: [9, 14], rt: [-11, 14], face: 0.85 }],
      [1.12, { hip: [0, 0.06, -0.2], chs: [-19, 0, 0], head: [-4, 0, 0], lh: [1.3, 7.2, -0.05], rh: [-1.35, 7.1, -0.05], lt: [9, 24], rt: [-11, 24] }],
      [1.35, { hip: [0, -1.45, 0.2], pel: [30, 0, 0], wst: [22, 0, 0], chs: [24, 0, 0], head: [-34, 0, 0], lh: [1.65, 0.28, 2.55], rh: [-1.65, 0.45, 2.45], flat: [1, 0], el: [0.4, 0.4], lc: [0, 0, 0], lf: [1, 0, 0.1], rf: [-1, 0, 0.05], lt: [24, 0], rt: [-24, 0] }],
      [1.52, { hip: [0, -1.72, 0.28], chs: [31, 0, 0], head: [2, 0, 0], el: [0.7, 0.7] }],
      [2, { hip: [0, -1.5, 0.2], pel: [28, 0, 0], wst: [20, 0, 0], chs: [22, 0, 3], head: [-16, 0, -8], flat: [1, 0], lh: [1.65, 0.28, 2.5], rh: [-1.65, 0.45, 2.4], lf: [1, 0, 0.1], rf: [-1, 0, 0.05] }],
      [2.45, { hip: [0, -0.7, 0.05], pel: [14, 0, 0], wst: [10, 0, 0], chs: [8, 0, 0], head: [0, 0, 0], lh: [1.8, 2, 1.5], rh: [-1.8, 2.4, 1.4], flat: [0, 0], lf: [0.8, 0, 0.12], rf: [-0.8, 0, -0.05] }],
      [3, S],
    ],
    { hit: 1.35, own: 1, r: 3.3 },
  );
  // one step too long. His arms go round, and he comes down on you with all of himself
  K(
    'drop',
    4,
    [
      [0, S],
      [0.22, { hip: [0, -0.34, 0.05], wst: [14, 0, 0], chs: [8, 0, 0], lh: [1.9, 2.4, -0.4], rh: [-1.9, 2.6, -0.4] }],
      [0.52, { hip: [0.28, 0.02, 0], pel: [-7, 0, 10], wst: [-4, 0, -6], chs: [-8, 0, -6], head: [8, 0, 8], lh: [2.7, 5.3, 0.4], rh: [-2.6, 4.1, -0.5], lc: OPEN, el: [0.6, 0.6], rf: [-0.6, 1, 0.75], rt: [0, -16], lt: [9, 10], face: 1 }],
      [0.76, { hip: [-0.24, 0, 0.1], pel: [3, 0, -11], wst: [2, 0, 7], chs: [-4, 0, 8], head: [4, 0, -10], lh: [2.3, 3.4, -1.1], rh: [-2.6, 5.7, 0.6], rf: [-0.5, 0.4, 0.95], lt: [9, 26] }],
      [0.98, { hip: [0.1, -0.06, 0.35], pel: [22, 0, 4], wst: [8, 0, -3], chs: [6, 0, -4], head: [-20, 0, 6], lh: [2.6, 5.6, 0.9], rh: [-2.5, 4.4, -0.2], rf: [-0.55, 0.05, 0.6], rt: [0, 10], lf: [0.62, 0, -0.75], lt: [9, 46] }],
      [1.4, { hip: [0, -2.32, 0.75], pel: [80, 0, 0], wst: [4, 0, 0], chs: [2, 0, 0], head: [-42, 0, 0], lh: [1.75, 0.28, 3.6], rh: [-1.85, 0.45, 3.4], flat: [1, 0], el: [0.9, 0.9], lf: [0.6, 0, -1.75], lt: [4, 84], rf: [-0.6, 0, -1.4], rt: [-4, 78] }],
      [1.55, { hip: [0, -2.18, 0.78], pel: [76, 0, 3], chs: [6, 0, 4], head: [4, 0, 6] }],
      [1.76, { hip: [0, -2.36, 0.78], pel: [81, 0, 0], chs: [4, 0, 0], head: [20, 0, 14], face: 0.3 }],
      [2.3, { hip: [0, -2.34, 0.76], head: [12, 0, 18], lh: [1.75, 0.28, 3.5], rh: [-1.85, 0.45, 3.3], flat: [1, 0], el: [0.95, 0.95] }],
      [2.85, { hip: [0, -1.6, 0.02], pel: [60, 0, 0], wst: [10, 0, 0], chs: [0, 0, 0], head: [-26, 0, 0], lh: [1.2, 0.28, 2.1], rh: [-1.25, 0.42, 2], flat: [1, 0], el: [0.4, 0.4], lf: [0.6, 0, -1.2], rf: [-0.6, 0, -1.1], lt: [4, 80], rt: [-4, 80], face: 0.6 }],
      [3.3, { hip: [0.1, -1.05, -0.15], pel: [34, 0, 4], wst: [14, 0, 0], chs: [8, 0, -3], head: [-10, 0, 0], lh: [1.2, 0.4, 1.7], flat: [0.6, 0], rh: [-1.5, 1.6, 1.4], lf: [0.62, 0, -1], lt: [4, 70], rf: [-0.62, 0, 0.35], rt: [-10, 0] }],
      [3.65, { hip: [-0.1, -0.45, 0], pel: [16, 0, -4], wst: [8, 0, 3], chs: [8, 0, 3], head: [0, 0, 0], lh: [2.1, 2.6, 0.9], rh: [-2, 3, 0.8], flat: [0, 0], lf: [0.7, 0, -0.3], lt: [10, 26], rf: [-0.64, 0, 0.25] }],
      [4, S],
    ],
    {
      hit: 1.4,
      own: 1,
      r: 3.3,
      ahead: 1.9,
      root: [
        [0, 0],
        [0.3, 0],
        [0.98, 0.7],
        [1.4, 1.7],
        [4, 1.7],
      ],
    },
  );
  // the weight round the floor, from behind his right side to his left. It goes over whoever is at his feet, and through everybody further out
  K(
    'sweep',
    3.2,
    [
      [0, S],
      [0.4, { hip: [-0.2, -0.5, -0.2], pel: [4, -16, 0], wst: [6, -18, -3], chs: [8, -26, -4], head: [-2, 44, 0], rh: [-2.7, 2, -1], rz: [0, 0.6, 0.8], el: [0.3, 0.3], lh: [0.9, 3, 1.7], lc: OPEN, rf: [-0.92, 0, -0.45], rt: [-30, 0], lf: [0.78, 0, 0.45] }],
      [1.05, { hip: [-0.3, -0.85, -0.3], pel: [8, -22, 0], wst: [10, -22, 0], chs: [12, -33, -4], head: [-8, 56, 0], rh: [-2.55, 1.75, -1.6], lh: [0.75, 3.1, 1.85] }],
      [1.2, { hip: [-0.2, -0.9, -0.15], pel: [10, -14, 0], wst: [12, -14, 0], chs: [14, -24, -2], rh: [-2.7, 1.5, -0.6] }],
      [1.45, { hip: [0.12, -0.95, 0.3], pel: [13, 6, 0], wst: [15, 6, 0], chs: [19, 10, 0], head: [-20, 0, 0], rh: [-0.8, 1.3, 2.55], lh: [2.4, 3, 0.1], el: [0.4, 0.2] }],
      [1.75, { hip: [0.36, -0.75, 0.2], pel: [8, 24, 0], wst: [9, 22, 4], chs: [12, 30, 6], head: [-10, -30, 0], rh: [1.7, 1.5, 1.9], lh: [2.6, 3.4, -0.9], rf: [-0.85, 0, -0.35], rt: [-10, 34] }],
      [2.15, { hip: [0.3, -0.5, 0.1], pel: [6, 20, 0], wst: [5, 18, 3], chs: [6, 26, 4], head: [-4, -26, 0], rh: [1.5, 2.3, 1.7] }],
      [2.65, { hip: [0, -0.4, 0], pel: [6, 4, 0], wst: [5, 3, 0], chs: [6, 6, 0], head: [2, -6, 0], rh: [-1.2, 2.9, 1.2], lh: [1.8, 2.8, 0.5], rf: [-0.7, 0, -0.2], rt: [-11, 0], lf: [0.66, 0, 0.2] }],
      [3.2, S],
    ],
    { hit: 1.15, last: 0.62, round: [-2.3, 1.95], wide: 5 },
  );
  // you are at his feet, and he has feet
  K(
    'stamp',
    2.3,
    [
      [0, S],
      [0.42, { hip: [0.34, -0.12, -0.2], pel: [-7, 0, 8], wst: [-4, 0, -6], chs: [-2, 0, -4], head: [30, 0, 0], lh: [2.6, 4.2, 0.4], rh: [-2.4, 4, 0.3], lc: OPEN, el: [0.6, 0.6], rf: [-0.5, 1.55, 0.9], rt: [0, -14] }],
      [0.8, { hip: [0.38, -0.06, -0.28], pel: [-9, 0, 10], head: [36, 0, 0], lh: [2.7, 4.5, 0.2], rf: [-0.48, 1.9, 1], rt: [0, -20] }],
      [0.98, { hip: [-0.02, -0.7, 0.35], pel: [12, 0, -3], wst: [12, 0, 2], chs: [14, 0, 2], head: [22, 0, 0], lh: [1.9, 3, -0.5], rh: [-1.95, 3.2, -0.3], rf: [-0.5, 0, 1.15], rt: [0, 0], lt: [9, 24] }],
      [1.12, { hip: [-0.1, -0.84, 0.42], chs: [18, 0, 3], lh: [1.8, 2.6, -0.6] }],
      [1.55, { hip: [0, -0.5, 0.25], pel: [8, 0, 0], wst: [6, 0, 0], chs: [8, 0, 0], head: [26, 0, 8], lh: [1.7, 2.8, 0.3], rh: [-1.7, 3, 0.4], rf: [-0.55, 0, 0.7] }],
      [2.3, S],
    ],
    { hit: 0.98, own: 1, r: 1.9, ahead: 1.25 },
  );
  // a blow of his has been turned, or he has taken too much of it. One knee, and one hand on the floor. Played to `stay`, held, and then the rest
  K(
    'buckle',
    2.3,
    [
      [0, S],
      [0.15, { hip: [0, -0.1, -0.4], pel: [-8, 0, 3], wst: [-4, 0, 0], chs: [-14, 0, 4], head: [-20, 0, 0], lh: [2.4, 4.6, 0.2], rh: [-2.3, 4.2, 0.2], lc: OPEN, el: [0.6, 0.6], lf: [0.62, 0, -0.5] }],
      [0.52, { hip: [0, -1.52, 0.05], pel: [18, 0, 0], wst: [16, 0, 0], chs: [16, 0, 0], head: [18, 0, 0], lh: [1.15, 0.28, 1.75], flat: [1, 0], lc: [0, 0, 0.1], rh: [-1.55, 1.7, 1], el: [0.3, 0.2], lf: [0.6, 0, -1.2], lt: [4, 80], rf: [-0.62, 0, 0.45], rt: [-8, 0], face: 0.2 }],
      [0.7, { hip: [0, -1.68, 0.08], chs: [23, 0, 3], head: [36, 0, 6] }],
      [1.05, { hip: [0, -1.6, 0.06], pel: [18, 0, 0], wst: [16, 0, 0], chs: [20, 0, 0], head: [32, 0, 8], lh: [1.15, 0.28, 1.72], rh: [-1.55, 1.75, 1], flat: [1, 0], el: [0.3, 0.2], lf: [0.6, 0, -1.2], lt: [4, 80], rf: [-0.62, 0, 0.45], face: 0.2 }],
      [1.6, { hip: [-0.1, -1, 0.05], pel: [18, 0, -3], wst: [12, 0, 2], chs: [10, 0, 2], head: [6, 0, 0], lh: [1.5, 1.4, 1.3], rh: [-1.7, 2.4, 0.9], flat: [0, 0], lf: [0.66, 0, -0.7], lt: [8, 52], rf: [-0.64, 0, 0.35] }],
      [2.3, S],
    ],
    { stay: 1.05 },
  );
  // the end of him. Down on both knees, the weight set aside, a look at the hand that was his, and then forward onto the floor that he wanted to reach
  K(
    'die',
    5,
    [
      [0, S],
      [0.2, { hip: [0, -0.2, -0.2], pel: [-6, 0, 0], chs: [-10, 0, 3], head: [-12, 0, 0], lh: [2.1, 3.8, 0.4], rh: [-2, 3.4, 0.4], lc: OPEN }],
      [0.72, { hip: [0, -1.55, -0.05], pel: [10, 0, 0], wst: [8, 0, 0], chs: [8, 0, 0], head: [16, 0, 0], lh: [1.6, 2.2, 0.8], rh: [-1.5, 1.25, 0.95], rc: [0.6, 0.7, 0.5], lf: [0.6, 0, -1.2], rf: [-0.6, 0, -1.15], lt: [4, 80], rt: [-4, 80], face: 0.6 }],
      [0.86, { hip: [0, -1.74, -0.1], chs: [14, 0, -2], head: [26, 0, 4], rh: [-1.55, 0.7, 1.1], rc: [0.1, 0.1, 0] }],
      [1.32, { hip: [0, -1.7, -0.08], pel: [8, 0, 0], wst: [6, 0, 0], chs: [4, 0, 0], head: [30, 8, -10], lh: [0.75, 2.6, 1.5], lz: [1, 0.3, 0.1], lc: [0.25, 0.35, 0.2], rh: [-1.55, 0.55, 1.1] }],
      [1.72, { hip: [0, -1.62, 0.15], pel: [26, 0, 2], wst: [10, 0, 0], chs: [8, 0, 0], head: [18, 4, -6], lh: [1.2, 1.2, 2.3], lz: S.lz, rh: [-1.7, 0.5, 1.5] }],
      [2.06, { hip: [0, -1.75, 0.5], pel: [54, 0, 4], wst: [8, 0, 0], chs: [6, 0, -3], head: [-6, 0, 0], lh: [1.35, 0.26, 3], flat: [1, 0], lc: [0, 0, 0], el: [0.7, 0.6], rh: [-1.8, 0.45, 2.3], face: 0.3 }],
      [2.42, { hip: [0, -2.36, 0.75], pel: [82, 0, 0], wst: [4, 0, 0], chs: [2, 0, 0], head: [-4, 22, 0], lh: [1.7, 0.24, 3.3], rh: [-1.9, 0.36, 2.9], el: [1, 1], lf: [0.6, 0, -1.7], rf: [-0.6, 0, -1.6], lt: [4, 88], rt: [-4, 88] }],
      [2.56, { hip: [0, -2.24, 0.76], pel: [79, 0, 0], head: [8, 26, 0] }],
      [2.75, { hip: [0, -2.38, 0.76], pel: [83, 0, 0], head: [6, 34, 4], face: 0 }],
      [3.6, { lh: [1.7, 0.24, 3.55], lc: [0.1, 0.2, 0.1] }],
      [5, { lh: [1.7, 0.24, 3.6], lc: [0.2, 0.3, 0.1] }],
    ],
    { last: 1 },
  );
  // lying there: a chain has come down into that hand. It closes, one finger after the other, and pulls once, which means: more rope
  const LIES = { hip: [0, -2.38, 0.76], pel: [83, 0, 0], wst: [4, 0, 0], chs: [2, 0, 0], head: [6, 34, 4], face: 0, lh: [1.7, 0.24, 3.6], rh: [-1.9, 0.36, 2.9], lc: [0.2, 0.3, 0.1], el: [1, 1], flat: [1, 0], lf: [0.6, 0, -1.7], rf: [-0.6, 0, -1.6], lt: [4, 88], rt: [-4, 88] };
  K(
    'more',
    6,
    [
      [0, LIES],
      [0.5, { lc: [0.05, 0.1, 0], lh: [1.7, 0.3, 3.6] }],
      [1.3, { lc: [0.75, 0.85, 0.7], lh: [1.7, 0.34, 3.6], head: [2, 38, 4] }],
      [1.9, { lc: [1, 1, 1], lh: [1.7, 0.36, 3.58], head: [0, 40, 4] }],
      [2.15, { lc: [1, 1, 1], lh: [1.62, 0.3, 3.05], chs: [4, 0, -3], head: [4, 36, 6] }],
      [2.6, { lc: [1, 1, 1], lh: [1.64, 0.28, 3.15], chs: [2, 0, 0], head: [6, 34, 4] }],
      [4.2, { lc: [0.5, 0.6, 0.4], lh: [1.68, 0.26, 3.4] }],
      [6, LIES],
    ],
    { last: 1 },
  );
}

// ───────────────────────── how a Haul Hound stands, runs and bites ─────────────────────────
// The numbers a hound is posed with, and its moves. What they mean to its bones is in hound.js; its gaits are in kit_paws.js.
const HND = new Dials({
  front: 1, // metres the withers, and the hips, are above where they rest
  rear: 1,
  x: 1,
  z: 1,
  roll: [1, 'deg'], // + over onto its right side
  arch: [1, 'deg'], // + back up, - stretched
  side: [1, 'deg'], // the spine bent round to its left
  neck: [2, 'deg'], // + down, + to its left
  head: [3, 'deg'], // nod, turn and tilt, from where it is looking
  aim: 1, // 1: it looks at what it is after. 0: its head goes where its neck goes
  jaw: [1, 'deg'],
  tongue: 1,
  ears: [2, 'deg'], // + laid back, + up
  tail: [2, 'deg'], // + up, + to its left
  bristle: 1,
  lf: 3, // where each paw goes from where it rests: out, up, forward. Up, and the pose has it in the air
  rf: 3,
  lh: 3,
  rh: 3,
  paw: [2, 'deg'], // fore and hind paws folded further back
  hang: 2, // fore and hind: 1 and the legs are the body's, not the ground's
  air: 1,
  slip: 1, // how far its head has come off its neck, metres of line
});
const HND_GUARD = { front: -0.055, rear: -0.03, arch: 4, neck: [33, 0], aim: 1, jaw: 9, ears: [34, -4], tail: [-14, 0], bristle: 0.6 };
const HND_ON = HND.pose(HND_GUARD),
  // nobody there: head up, ears up, pleased about nothing
  HND_EASE = HND.pose({ neck: [4, 0], jaw: 4, ears: [2, 14], tail: [14, 0], tongue: 0.4 }),
  // on its haunches, waiting to be called
  HND_SIT = HND.pose({ front: 0.02, rear: -0.43, z: -0.05, arch: 12, neck: [-6, 0], jaw: 6, ears: [-6, 24], tail: [-20, 0], tongue: 0.6, paw: [0, -46], lf: [0, 0, -0.02], rf: [0, 0, 0.03] }),
  // asleep it is a coil of rope, and has to be looked at twice
  HND_COIL = HND.pose({ front: -0.53, rear: -0.53, x: -0.14, z: 0.12, roll: 46, arch: 98, side: 78, neck: [62, 88], head: [-14, 40, -26], ears: [30, -10], tail: [-6, 205], hang: [1, 1], lf: [-0.02, 0.42, 0], rf: [0, 0.4, 0.06], lh: [-0.02, 0.4, 0.34], rh: [0, 0.38, 0.4], paw: [70, 0] });

const HND_MOVES = {};
{
  // every dial, so that whatever a move begins from it comes back here
  const all = { x: 0, z: 0, roll: 0, side: 0, head: [0, 0, 0], tongue: 0, lf: [0, 0, 0], rf: [0, 0, 0], lh: [0, 0, 0], rh: [0, 0, 0], paw: [0, 0], hang: [0, 0], air: 0, slip: 0, ...HND_GUARD },
    K = (n, d, keys, o) => (HND_MOVES[n] = HND.clip(n, d, HND_ON, keys, o));

  // it stops, and every hair of it listens. Then it knows
  K('notice', 0.95, [
    [0, { front: 0, rear: 0, arch: 0, neck: [4, 0], head: [0, 0, 0], ears: [2, 14], tail: [14, 0], bristle: 0, jaw: 3, aim: 0.3 }],
    [0.13, { front: 0.022, rear: 0.006, arch: -5, neck: [-15, 0], head: [-4, 0, 0], ears: [-18, 38], tail: [44, 0], bristle: 0.1, jaw: 0, aim: 1 }],
    [0.34, { neck: [-15, 0], head: [-4, 0, -17], ears: [-18, 34] }],
    [0.52, { neck: [-13, 0], head: [-3, 0, 14], ears: [-16, 38], tail: [48, 0], bristle: 0.35 }],
    [0.7, { front: -0.115, rear: 0, arch: 11, neck: [43, 0], head: [7, 0, 0], ears: [64, -16], tail: [-4, 0], bristle: 1, jaw: 36 }],
    [0.95, all],
  ]);
  // which way it is knocked is added in `over`
  K('hit', 0.52, [
    [0, all],
    [0.05, { front: -0.1, rear: -0.08, arch: 22, neck: [-4, 0], head: [-16, 0, 20], aim: 0.15, jaw: 48, ears: [84, -10], tail: [-60, 0], bristle: 1 }],
    [0.17, { front: -0.15, rear: -0.11, arch: 19, neck: [12, 0], head: [2, 0, -14], jaw: 30, tail: [-64, 0] }],
    [0.3, { front: -0.1, rear: -0.07, arch: 9, neck: [34, 0], head: [6, 0, 5], aim: 0.7, jaw: 12 }],
    [0.52, all],
  ]);

  // ───── teeth
  K('snap', 0.94, [
    [0, all],
    [0.2, { front: -0.02, rear: -0.085, z: -0.07, arch: 13, neck: [6, 0], head: [-6, 0, 9], jaw: 20, ears: [66, -10], tail: [-30, 0], rf: [0, 0.04, 0.02] }],
    [0.32, { front: -0.005, rear: -0.1, z: -0.12, arch: 16, neck: [-6, 0], head: [-9, 0, 11], jaw: 46, rf: [0, 0.1, 0.06] }],
    [0.4, { front: -0.09, rear: -0.01, z: 0.1, arch: -13, neck: [46, 0], head: [-2, 0, -4], jaw: 56, rf: [0, 0.05, 0.28], lf: [0, 0, 0.05], tail: [6, 0] }],
    [0.45, { front: -0.1, rear: 0, z: 0.14, neck: [50, 0], head: [2, 0, -6], jaw: 0, rf: [0, 0, 0.3] }],
    [0.56, { front: -0.085, z: 0.09, neck: [42, 13], head: [0, 8, 17], jaw: 3 }],
    [0.65, { z: 0.05, neck: [38, -11], head: [0, -7, -13], rf: [0, 0, 0.16], lf: [0, 0, 0.02] }],
    [0.94, all],
  ], { paws: true, root: [[0, 0], [0.32, -0.12], [0.44, 0.75], [0.6, 0.62]], swing: 'houndBite', fast: 0.08, reach: 0.75, hit: [[0.37, 0.47]], dmg: 9, hold: 0.25,
    use: { near: 0, far: 1.5, arc: 0.6, w: 1.1, cost: 12, cool: 2, tags: ['punish', 'answer'] }, next: { back: 0.8, snaptwo: 0.8, lash: 0.35 }, link: 0.62, cues: [{ at: 0.44, snd: 'houndSnap', v: 0.7 }] });
  // and again, from the other side, before the first has been thought about
  K('snaptwo', 0.84, [
    [0, all],
    [0.16, { front: -0.03, rear: -0.07, x: 0.05, z: -0.09, arch: 10, side: -18, neck: [2, -30], head: [-6, -10, -20], jaw: 46, ears: [66, -10], tail: [-20, -26], lf: [0.02, 0.09, 0.06] }],
    [0.27, { front: -0.085, rear: -0.01, x: -0.02, z: 0.11, arch: -10, side: 14, neck: [42, 14], head: [0, 6, 14], jaw: 56, lf: [0.02, 0.04, 0.26], rf: [0, 0, 0.06], tail: [4, 24] }],
    [0.32, { z: 0.14, neck: [48, 18], head: [2, 6, 20], jaw: 0, lf: [0.02, 0, 0.28] }],
    [0.46, { z: 0.08, neck: [38, 4], head: [0, 0, 6], side: 6, jaw: 4 }],
    [0.84, all],
  ], { paws: true, root: [[0, 0], [0.18, -0.05], [0.32, 0.7], [0.5, 0.62]], swing: 'houndBite', fast: 0.08, reach: 0.75, hit: [[0.24, 0.35]], dmg: 9, next: { back: 1, skip: 0.4 }, link: 0.48, cues: [{ at: 0.31, snd: 'houndSnap', v: 0.7, r: 1.08 }] });
  // from a long way off, at the throat
  K('leap', 1.52, [
    [0, all],
    [0.26, { front: -0.13, rear: -0.2, z: -0.09, arch: 18, neck: [30, 0], head: [0, 0, 0], ears: [62, -10], tail: [-26, 0], jaw: 0, lh: [0.02, 0, 0.12], rh: [0.02, 0, 0.09], bristle: 1 }],
    [0.52, { front: -0.18, rear: -0.29, z: -0.17, arch: 24, neck: [34, 0], head: [3, 0, 0], ears: [74, -14], tail: [-34, 0], jaw: 14, lf: [0.02, 0, 0.02], rf: [0.02, 0, 0.05], lh: [0.03, 0, 0.15], rh: [0.03, 0, 0.12] }],
    [0.6, { front: 0.12, rear: -0.08, z: 0.02, arch: -14, neck: [12, 0], jaw: 42, lf: [0, 0.34, 0.16], rf: [0, 0.28, 0.22], lh: [0, 0, -0.12], rh: [0, 0, -0.1], paw: [30, 0], air: 0.05, tail: [-10, 0] }],
    [0.74, { front: 0.09, rear: 0.03, z: 0.06, arch: -24, neck: [22, 0], jaw: 58, lf: [0, 0.3, 0.42], rf: [0.02, 0.33, 0.36], lh: [0, 0.14, -0.38], rh: [0, 0.18, -0.32], paw: [10, 30], air: 0.46, tail: [22, 0] }],
    [0.86, { front: -0.04, rear: 0.09, arch: -8, neck: [38, 0], jaw: 4, lf: [0, 0.1, 0.38], rf: [0.02, 0.15, 0.3], lh: [0, 0.24, -0.24], rh: [0, 0.27, -0.16], paw: [-8, 46], air: 0.27 }],
    [0.99, { front: -0.18, rear: 0.05, z: 0, arch: 20, neck: [14, 0], jaw: 9, lf: [0.03, 0, 0.12], rf: [0.03, 0, 0.22], lh: [0.02, 0.16, 0.12], rh: [0.02, 0.09, 0.2], paw: [0, 20], air: 0, tail: [40, 0] }],
    [1.14, { front: -0.11, rear: -0.13, arch: 15, neck: [24, 0], lf: [0.02, 0, 0.05], rf: [0.02, 0, 0.1], lh: [0.02, 0, 0.09], rh: [0.02, 0, 0.13], paw: [0, 0], tail: [-24, 0] }],
    [1.52, all],
  ], { paws: true, root: [[0, 0], [0.52, -0.25], [0.6, 0.05], [0.96, 3.1], [1.12, 3.4]], swing: 'houndHeavy', reach: 0.55, least: 0.4, most: 1.45, stop: 0.1, hit: [[0.66, 0.92]], dmg: 14, peak: 0.52, release: 0.58, hold: 0.45,
    use: { near: 1.6, far: 4.8, arc: 0.4, w: 1.2, cost: 24, cool: 5, tags: ['chase', 'opener', 'punish'] }, next: { back: 0.5, lash: 0.5 }, link: 1.16, cues: [{ at: 0.84, snd: 'houndSnap' }, { at: 0.97, snd: 'houndLand' }] });
  // in under your guard, for the hem or the ankle, and then it holds on
  K('tug', 1.25, [
    [0, all],
    [0.26, { front: -0.17, rear: -0.07, z: -0.04, arch: 9, neck: [44, 0], head: [2, 0, 18], jaw: 10, ears: [70, -10], tail: [-24, 0], lh: [0.02, 0, 0.06], rh: [0.02, 0, 0.03] }],
    [0.4, { front: -0.22, rear: -0.1, z: -0.12, arch: 14, neck: [44, 0], head: [2, 0, 24], jaw: 38, lh: [0.02, 0, 0.1], rh: [0.02, 0, 0.06] }],
    [0.52, { front: -0.22, rear: -0.03, z: 0.12, arch: -15, neck: [54, 0], head: [6, 0, 30], jaw: 56, lf: [0.03, 0.05, 0.26], rf: [0.03, 0.03, 0.16] }],
    [0.6, { z: 0.16, neck: [58, 0], head: [6, 0, 34], jaw: 6, lf: [0.03, 0, 0.26], rf: [0.03, 0, 0.18] }],
    [0.8, { z: 0.08, neck: [50, -10], head: [2, -6, 10] }],
    [1.25, all],
  ], { paws: true, root: [[0, 0], [0.4, -0.15], [0.6, 1.9], [0.75, 2.0]], swing: 'houndBite', fast: 0.12, reach: 0.6, least: 0.3, most: 1.4, stop: 0.05, hit: [[0.48, 0.66]], dmg: 5, parry: true,
    use: { near: 0.4, far: 2.9, arc: 0.5, w: 1, cost: 22, cool: 9, tags: ['answer', 'patient', 'group'] }, link: 1, cues: [{ at: 0.59, snd: 'houndSnap', v: 0.6, r: 0.9 }] });
  // braced on all four, backward, in jerks
  K('pull', 1.7, [
    [0, { front: -0.2, rear: -0.05, z: 0.1, neck: [54, 0], head: [4, 0, 28], jaw: 6, ears: [70, -12], lf: [0.05, 0, 0.2], rf: [0.05, 0, 0.16], lh: [0.04, 0, 0], rh: [0.04, 0, 0.02], aim: 0.7, bristle: 1 }],
    [0.16, { front: -0.16, rear: -0.24, z: -0.2, arch: 20, neck: [16, 0], head: [-6, 0, 0], ears: [80, -16], tail: [-20, 24], lf: [0.05, 0, 0.27], rf: [0.05, 0, 0.23], lh: [0.05, 0, 0.12], rh: [0.05, 0, 0.09] }],
    [0.4, { rear: -0.2, z: -0.13, neck: [22, 30], head: [-4, 12, 18], side: 13, tail: [-16, -28] }],
    [0.6, { rear: -0.26, z: -0.23, neck: [14, -30], head: [-4, -12, -18], side: -13, tail: [-20, 28] }],
    [0.84, { rear: -0.2, z: -0.14, neck: [22, 32], head: [-4, 12, 18], side: 13, tail: [-16, -28] }],
    [1.04, { rear: -0.27, z: -0.26, neck: [12, -32], head: [-4, -12, -18], side: -13, jaw: 6 }],
    [1.16, { front: -0.03, rear: -0.12, z: -0.1, neck: [-10, 0], head: [8, 0, 0], side: 0, jaw: 46 }],
    [1.7, all],
  ], { paws: true, hit: [[1.1, 1.14]], edge: false, dmg: 5, parry: false, swing: false, hold: 0, track: 0, peak: 0.05, release: 0.1 });

  // ───── the line
  // Its head comes off its neck, goes round over its shoulders, and is thrown, the way a line is thrown to a quay. What the head does is in Hound.heaving
  K('heave', 2.75, [
    [0, all],
    [0.22, { front: 0.03, rear: -0.13, z: -0.08, arch: 12, neck: [-6, 0], head: [-6, 0, 0], jaw: 0, ears: [70, 0], tail: [18, 0], bristle: 1, lf: [0.05, 0, 0.11], rf: [0.05, 0, 0.07], lh: [0.05, 0, 0.04], rh: [0.05, 0, 0] }],
    [0.36, { front: 0.05, rear: -0.16, z: -0.1, neck: [-14, 0], slip: 0.34, jaw: 12 }],
    [0.94, { front: 0.05, rear: -0.2, z: -0.14, arch: 14, neck: [-22, 0], slip: 0.46, jaw: 34, tail: [30, 0], lh: [0.06, 0, 0.08], rh: [0.06, 0, 0.05] }],
    [1.06, { front: -0.1, rear: -0.02, z: 0.12, arch: -14, neck: [40, 0], jaw: 62, slip: 1, tail: [-8, 0], rf: [0.05, 0, 0.24], lf: [0.05, 0, 0.12] }],
    [1.34, { front: -0.09, rear: -0.05, z: 0.08, arch: -8, neck: [36, 0], jaw: 40 }],
    [1.56, { front: -0.03, rear: -0.24, z: -0.13, arch: 18, neck: [10, 0], lf: [0.06, 0, 0.24], rf: [0.06, 0, 0.24], lh: [0.06, 0, 0.12], rh: [0.06, 0, 0.09], jaw: 16 }],
    [1.8, { rear: -0.18, z: -0.06, neck: [22, 16], side: 8 }],
    [2.0, { rear: -0.25, z: -0.15, neck: [6, -16], side: -8, slip: 1 }],
    [2.2, { front: 0.02, rear: -0.12, z: -0.06, neck: [-16, 0], side: 0, slip: 0, jaw: 6, lf: [0.03, 0, 0.1], rf: [0.03, 0, 0.1] }],
    [2.75, all],
  ], { paws: true, hit: [[1.04, 1.3]], dmg: 6, peak: 0.93, release: 0.99, hold: 0, track: 1.2, swing: false, line: true,
    use: { near: 2, far: 4.2, arc: 0.4, w: 1, cost: 26, cool: 11, tags: ['opener', 'patient', 'punish'], when: m => m.f.canHeave() } });
  // what it has got hold of it hauls in, hand over hand, if it had hands
  K('haul', 2.3, [
    [0, { front: -0.09, rear: -0.05, z: 0.06, arch: -8, neck: [36, 0], slip: 1, jaw: 40, ears: [70, 0], bristle: 1, lf: [0.06, 0, 0.16], rf: [0.06, 0, 0.2], lh: [0.05, 0, 0], rh: [0.05, 0, 0] }],
    [0.2, { front: -0.06, rear: -0.28, z: -0.2, arch: 22, neck: [6, 0], tail: [-24, 20], lf: [0.07, 0, 0.27], rf: [0.07, 0, 0.27], lh: [0.06, 0, 0.13], rh: [0.06, 0, 0.1] }],
    [0.42, { front: -0.1, rear: -0.15, z: 0, arch: 4, neck: [32, 14], side: 8, tail: [-14, -20] }],
    [0.6, { front: -0.05, rear: -0.28, z: -0.2, arch: 22, neck: [4, -14], side: -8, tail: [-24, 20] }],
    [0.84, { front: -0.1, rear: -0.15, z: 0, arch: 4, neck: [32, -14], side: -8, tail: [-14, -20] }],
    [1.02, { front: -0.05, rear: -0.28, z: -0.2, arch: 22, neck: [4, 14], side: 8, tail: [-24, 20] }],
    [1.26, { front: -0.1, rear: -0.15, z: 0, arch: 4, neck: [32, 10], side: 0 }],
    [1.44, { front: -0.05, rear: -0.27, z: -0.18, arch: 20, neck: [2, 0], slip: 1 }],
    [1.6, { front: 0, rear: -0.14, z: -0.04, neck: [-8, 0], slip: 0, jaw: 30 }],
    [2.3, all],
  ], { paws: true, hit: [[1.5, 1.54]], edge: false, dmg: 0, parry: false, swing: false, hold: 0, track: 0.8, peak: 0.05, release: 1.48, line: true });
  // round once on the spot, and the line nobody is holding goes round after it
  K('lash', 1.36, [
    [0, all],
    [0.2, { front: -0.1, rear: -0.06, arch: 8, side: 24, neck: [22, 34], head: [0, 0, 10], aim: 0.6, jaw: 0, ears: [64, 0], tail: [-14, 40] }],
    [0.42, { front: -0.15, rear: -0.1, arch: 10, side: 32, neck: [16, 46], head: [0, 0, 14], tail: [-10, 56] }],
    [0.54, { front: 0, rear: -0.05, arch: 0, side: -26, neck: [6, -30], head: [-6, 0, -16], aim: 0, jaw: 30, tail: [30, -50], lf: [0.03, 0.05, 0.02], rf: [0.03, 0.08, 0.06], lh: [0.02, 0, 0], rh: [0.02, 0, 0.02], paw: [24, 0], air: 0.03 }],
    [0.72, { front: 0.03, rear: 0, side: -34, neck: [2, -36], head: [-8, 0, -20], tail: [36, -70], lf: [0.05, 0.1, 0.04], rf: [0.05, 0.05, 0.1], lh: [0.04, 0.03, 0.04], rh: [0.04, 0.05, 0], paw: [34, 20], air: 0.13 }],
    [0.9, { front: -0.12, rear: -0.12, arch: 14, side: 8, neck: [30, 12], head: [0, 0, 0], aim: 1, jaw: 14, tail: [-20, 30], lf: [0.05, 0, 0.04], rf: [0.05, 0, 0.08], lh: [0.04, 0, 0.02], rh: [0.04, 0, 0.05], paw: [0, 0], air: 0 }],
    [1.36, all],
  ], { paws: true, spin: [[0, 0], [0.42, 38], [0.86, -330], [1.0, -360]], hit: [[0.5, 0.84]], dmg: 7, track: 0.5, peak: 0.42, release: 0.46, hold: 0.2, swing: 'houndLash', kind: 'light', cues: [{ at: 0.88, snd: 'houndLand', v: 0.6 }],
    use: { near: 0, far: 1.15, arc: 3.2, w: 0.7, cost: 18, cool: 8, tags: ['behind', 'answer'] }, next: { back: 0.6, leap: 0.4 }, link: 1.0 });

  // ───── its feet
  K('back', 0.66, [
    [0, all],
    [0.11, { front: -0.13, rear: -0.1, arch: 14, neck: [24, 0], tail: [-24, 0], lf: [0, 0, 0.08], rf: [0, 0, 0.1] }],
    [0.25, { front: 0.03, rear: -0.02, arch: -9, neck: [22, 0], lf: [0, 0.16, 0.1], rf: [0, 0.12, 0.16], lh: [0, 0.07, -0.05], rh: [0, 0.1, 0.02], paw: [34, 20], air: 0.14, jaw: 26, tail: [30, 0] }],
    [0.4, { front: -0.09, rear: -0.15, arch: 15, neck: [34, 0], lf: [0.02, 0, 0.06], rf: [0.02, 0, 0.1], lh: [0.03, 0, 0.05], rh: [0.03, 0, 0.09], paw: [0, 0], air: 0, tail: [-26, 0] }],
    [0.66, all],
  ], { paws: true, root: [[0, 0], [0.1, 0], [0.4, -1.9], [0.5, -2]], hit: [[0.62, 0.63]], edge: false, dmg: 0, swing: false, hold: 0, track: 1, peak: 0.03, release: 0.55,
    use: { near: 0, far: 1.2, arc: 2.5, w: 0.5, cost: 6, cool: 3, tags: ['escape'] }, next: { leap: 0.7, heave: 0.45 }, link: 0.54, cues: [{ at: 0.38, snd: 'houndLand', v: 0.6 }] });
  // out from under what is coming down on it. Which way is chosen as it goes
  K('skip', 0.56, [
    [0, all],
    [0.08, { front: -0.12, rear: -0.12, arch: 12, neck: [30, 0] }],
    [0.2, { front: 0, rear: 0, arch: -6, neck: [26, 0], lf: [0.02, 0.1, 0.04], rf: [0.02, 0.12, 0.02], lh: [0.02, 0.1, 0], rh: [0.02, 0.08, -0.02], paw: [30, 24], air: 0.1, tail: [26, 0] }],
    [0.32, { front: -0.13, rear: -0.13, arch: 14, neck: [36, 0], lf: [0.04, 0, 0.02], rf: [0.04, 0, 0.04], lh: [0.04, 0, 0.02], rh: [0.04, 0, 0], paw: [0, 0], air: 0, jaw: 24, tail: [-22, 0] }],
    [0.56, all],
  ], { paws: true, hit: [[0.52, 0.53]], edge: false, dmg: 0, swing: false, hold: 0, track: 1.2, peak: 0.03, release: 0.5, next: { snap: 1, snaptwo: 0.6, leap: 0.3 }, link: 0.4, cues: [{ at: 0.31, snd: 'houndLand', v: 0.6, r: 1.08 }] });
  // all of them hear it
  K('howl', 2.4, [
    [0, all],
    [0.36, { front: -0.01, rear: -0.34, z: -0.08, arch: 12, neck: [18, 0], head: [6, 0, 0], jaw: 0, ears: [40, 0], tail: [-18, 0], paw: [0, -34], lh: [0.03, 0, 0.05], rh: [0.03, 0, 0.08] }],
    [0.74, { front: 0.05, rear: -0.42, z: -0.1, arch: 8, neck: [-34, 0], head: [-34, 0, 0], aim: 0, jaw: 26, ears: [84, -10], bristle: 1, paw: [0, -44], tail: [-30, 0] }],
    [1.16, { front: 0.055, neck: [-38, 5], head: [-38, 0, 5], jaw: 34 }],
    [1.6, { front: 0.05, rear: -0.42, neck: [-37, -5], head: [-36, 0, -5], jaw: 27, paw: [0, -44] }],
    [1.86, { front: 0, rear: -0.3, neck: [-6, 0], head: [-10, 0, 0], aim: 0.4, jaw: 12, paw: [0, -24] }],
    [2.4, all],
  ], { hit: [[0.9, 0.91]], edge: false, dmg: 0, swing: false, hold: 0, track: 0.3, peak: 0.6, release: 0.6,
    use: { near: 3.0, far: 9, arc: 3.2, w: 0.75, cost: 8, cool: 18, tags: ['group', 'opener'], score: m => (m.f.role === 'press' ? 0.4 : 1.2) } });

  // ───── undone
  // every strand of it goes slack at once. Its head comes off its neck and lies there on a foot of line
  K('open', 3, [
    [0, all],
    [0.1, { front: 0.04, rear: -0.08, arch: 22, side: 14, neck: [-24, 20], head: [-10, 0, 24], aim: 0, jaw: 52, ears: [80, 0], tail: [-46, 20], bristle: 0 }],
    [0.4, { front: -0.32, rear: -0.17, arch: 10, side: -8, roll: 5, neck: [74, 12], head: [-20, 6, 14], slip: 0.2, jaw: 22, ears: [40, -30], tail: [-58, 0], lf: [0.12, 0, 0.12], rf: [0.13, 0, 0.03], lh: [0.08, 0, -0.04], rh: [0.06, 0, 0.1] }],
    [0.62, { front: -0.29, rear: -0.15, neck: [70, 8] }],
    [1.3, { front: -0.32, rear: -0.18, arch: 14, side: -6, roll: 3, neck: [74, -4], slip: 0.24, jaw: 28, tail: [-60, 0] }],
    [2.3, { front: -0.31, rear: -0.17, arch: 12, side: -7, roll: 4, neck: [72, 6], head: [-20, 6, 10], slip: 0.22, jaw: 22, tail: [-58, 0], lf: [0.12, 0, 0.12], rf: [0.13, 0, 0.03], lh: [0.08, 0, -0.04], rh: [0.06, 0, 0.1] }],
    [2.56, { front: -0.14, rear: -0.1, arch: 14, side: 0, roll: 0, neck: [20, 0], head: [-6, 0, -20], slip: 0, jaw: 6, lf: [0.06, 0, 0.06], rf: [0.06, 0, 0.02] }],
    [3, all],
  ], { paws: true, cues: [{ at: 0.06, snd: 'houndCoil', v: 0.9, r: 0.9 }], lands: [[0.4, 0.3, 'houndFall', 0.6]] });
  // run through from above, and lifted off its fore feet by it
  K('spit', 1.6, [
    [0, { front: -0.3, rear: -0.17, arch: 10, neck: [70, 0], slip: 0.2, jaw: 20, aim: 0, lf: [0.1, 0, 0.1], rf: [0.1, 0, 0.04], lh: [0.07, 0, -0.02], rh: [0.06, 0, 0.06], tail: [-50, 0] }],
    [0.26, { front: -0.12, rear: -0.24, arch: 26, neck: [-24, 6], head: [-24, 0, 14], slip: 0, jaw: 60, ears: [84, 0], lf: [0.04, 0.14, 0.1], rf: [0.05, 0.1, 0.05], paw: [50, 0], tail: [-20, 30], bristle: 1 }],
    [0.62, { front: -0.14, rear: -0.26, arch: 22, neck: [-14, -12], head: [-18, 0, -16], jaw: 46, lf: [0.05, 0.1, 0.05], rf: [0.05, 0.13, 0.1], tail: [-26, -26] }],
    [1.0, { front: -0.13, rear: -0.25, arch: 24, neck: [-20, 10], head: [-18, 0, 12], jaw: 54, lf: [0.05, 0.13, 0.1], rf: [0.05, 0.1, 0.05], tail: [-30, 20] }],
    [1.3, { front: -0.3, rear: -0.24, arch: 14, neck: [50, 0], head: [-10, 0, 8], jaw: 26, lf: [0.1, 0, 0.12], rf: [0.1, 0, 0.04], paw: [0, 0] }],
    [1.6, { front: -0.33, rear: -0.24, arch: 14, neck: [70, 0], slip: 0.12, jaw: 16 }],
  ], { paws: true });
  // It goes round once, the way it would have by a stove, and lies down; and then it is a coil of rope again
  K('die', 2.6, [
    [0, { ...all, aim: 0.4 }],
    [0.16, { front: -0.14, rear: -0.06, arch: 16, side: 12, neck: [30, 14], head: [0, 0, 22], aim: 0, jaw: 40, ears: [76, -20], tail: [-46, 0], bristle: 0 }],
    [0.5, { front: -0.2, rear: -0.15, arch: 14, side: 30, neck: [52, 30], head: [-10, 6, 0], jaw: 10, tail: [-40, 40] }],
    [0.9, { front: -0.27, rear: -0.3, x: -0.04, z: 0.04, roll: 8, arch: 30, side: 40, neck: [54, 44], head: [-14, 14, -8], hang: [0, 0], tail: [-34, 90] }],
    [1.26, { front: -0.5, rear: -0.52, x: -0.11, z: 0.1, roll: 40, arch: 84, side: 68, neck: [44, 66], head: [-10, 28, -20], hang: [1, 1], lf: [-0.02, 0.42, 0], rf: [0, 0.4, 0.06], lh: [-0.02, 0.4, 0.34], rh: [0, 0.38, 0.4], paw: [70, 0], tail: [-14, 180], jaw: 4 }],
    [1.6, { front: -0.54, rear: -0.54, roll: 48, arch: 98, side: 78, neck: [40, 80], head: [-10, 36, -24], ears: [40, -20] }],
    [2.0, { neck: [62, 88], head: [-14, 40, -26], jaw: 0 }],
    [2.6, { front: -0.545, rear: -0.545, x: -0.12, z: 0.1, roll: 48, arch: 100, side: 80, neck: [62, 88], head: [-14, 40, -26], tail: [-8, 205], ears: [36, -20], hang: [1, 1], paw: [70, 0], jaw: 0 }],
  ], { dead: true, spin: [[0.12, 0], [1.05, 290]], cues: [{ at: 0.92, snd: 'houndCoil', r: 0.84 }], lands: [[1.24, 0.4, 'houndFall', 0.8]] });
  // or it is thrown on its side by what killed it, and comes undone where it lands
  K('fall', 2.4, [
    [0, all],
    [0.12, { front: 0.02, rear: 0, roll: 26, arch: 22, side: 16, neck: [-20, 24], head: [-10, 0, 26], aim: 0, jaw: 56, ears: [80, 0], tail: [-40, 30], lf: [0, 0.12, 0.06], rf: [0, 0.05, 0], bristle: 0, hang: [0.3, 0] }],
    [0.4, { front: -0.4, rear: -0.32, roll: 70, arch: 16, side: 4, neck: [20, 8], head: [6, 0, 10], jaw: 30, hang: [1, 1], lf: [0.02, 0.16, 0.18], rf: [0.02, 0.1, 0.1], lh: [0.02, 0.12, -0.02], rh: [0.02, 0.08, 0.06], paw: [30, 20] }],
    [0.54, { front: -0.6, rear: -0.58, roll: 90, arch: 8, side: -6, neck: [16, -6], head: [4, 0, 4], jaw: 14, lf: [0.04, 0.1, 0.24], rf: [0, 0.06, 0.14], lh: [0.04, 0.06, -0.12], rh: [0, 0.06, 0] }],
    [0.66, { front: -0.56, rear: -0.55, roll: 84 }],
    [0.8, { front: -0.61, rear: -0.59, roll: 88, neck: [20, -4], jaw: 20, lf: [0.03, 0.2, 0.1], lh: [0.03, 0.18, 0.06], paw: [50, 30] }],
    [1.1, { roll: 87, arch: 14, lf: [0.03, 0.08, 0.26], lh: [0.03, 0.08, -0.14], paw: [16, 10], jaw: 12 }],
    [1.4, { arch: 20, neck: [30, -8], lf: [0.03, 0.22, 0.12], lh: [0.03, 0.18, 0.04], paw: [50, 26], tail: [-20, 20] }],
    [2.4, { front: -0.615, rear: -0.6, roll: 88, arch: 26, side: -4, neck: [36, -6], head: [10, 0, 0], slip: 0.1, jaw: 4, lf: [0.02, 0.26, 0.08], rf: [0, 0.2, 0.04], lh: [0.02, 0.24, 0.08], rh: [0, 0.18, 0.1], paw: [60, 34], hang: [1, 1], tail: [-14, 24], ears: [30, -20] }],
  ], { dead: true, paws: true, lands: [[0.5, 0.6, 'houndFall']] });
}

// ───────────────────────── the Chapel of Ease: its dials and moves ─────────────────────────
// Four towers of three people carry it: 0 before on its left, 1 before on its right, 2 and 3 behind. `lift`, `reach` and `roll` are for the tower, or the side, that a move is
// about (this.pick, this.hand). It does not turn round for anybody: it was never meant to be a thing that fights
const CHA = new Dials({
  sink: 4, // how far each tower is down: 0 stands, 1 crouches as low as three people one on the other can
  all: 1, // and all of them
  lift: 1, // the tower that is meant: how high its feet are
  reach: 1, // and how far its people reach out
  roll: [1, 'deg'], // towards the side that is meant
  pitch: [1, 'deg'],
  y: 1,
  shift: 1, // the house over its feet, towards that side
  lean: [2, 'deg'], // the Clerk: forward, and round
  staff: [3, 'deg'], // tilted forward, aside, and swung about him
  knock: 1, // how high he has it
  out: 1, // and how far it is thrust
  palm: 1, // his left hand: 0 on the book, 1 raised over them
  bag: 1, // how far out the bag for the collection is
  bell: 1, // how hard it is rung
  faces: 1, // how many of them look at you
  lit: 1, // the windows
});
const CHA_ALL = { sink: [0, 0, 0, 0], all: 0.04, lift: 0, reach: 0, roll: 0, pitch: 0, y: 0, shift: 0, lean: [6, 0], staff: [0, 0, 0], knock: 0, out: 0, palm: 0, bag: 0, bell: 0, faces: 1, lit: 1 };
const CHA_ON = CHA.pose(CHA_ALL),
  CHA_EASE = CHA.pose({ ...CHA_ALL, all: 0, faces: 0, lean: [10, 0] }),
  CHA_MOVES = {};
{
  const all = CHA_ALL, off = { hold: 0, swing: false, edge: false, trail: false, peak: 0.1, release: 0.2, track: 0 },
    K = (n, d, keys, o) => (CHA_MOVES[n] = CHA.clip(n, d, CHA_ON, keys, { ...off, ...o })), below = m => !m.f.aboard && !m.f.still, clerk = m => !m.f.mute, up = m => m.f.aboard && !m.f.mute && !m.f.still;
  // One knock. They stop singing in the middle of a word. Then they look, all twelve
  K('notice', 2.6, [
    [0, { faces: 0, lean: [10, 0] }],
    [0.4, { faces: 0, lean: [-2, 0], knock: 0.34 }],
    [0.52, { faces: 0, lean: [10, 0], knock: 0, all: 0.12, y: -0.02 }],
    [0.9, { faces: 0.2, lean: [16, 0], all: 0.05 }],
    [1.5, { faces: 1, lean: [18, 0], palm: 0.2 }],
    [2.6, all],
  ], { knocks: [0.52], hushes: true });
  // up with it, and down
  K('stamp', 2.5, [
    [0, all],
    [0.3, { roll: -3, all: 0.1, faces: 1 }],
    [0.85, { roll: -6, lift: 1, shift: -0.12, all: 0.06 }],
    [1.05, { roll: -7, lift: 1.12, shift: -0.14, all: 0.06 }],
    [1.2, { roll: 5, lift: 0, shift: 0.08, all: 0.16, y: -0.06 }],
    [1.5, { roll: 2, all: 0.1 }],
    [2.5, all],
  ], { hit: [[1.17, 1.19]], dmg: 14, stamps: 1.18, peak: 1.02, release: 1.06, hold: 0.35, use: { near: 0, far: 4.6, arc: 3.2, w: 1.4, cost: 18, cool: 3.4, tags: ['opener', 'punish', 'answer'], when: below } });
  // left, right: the whole weight of it goes over you
  K('tread', 4.2, [
    [0, all],
    [0.5, { all: 0.14, pitch: -3, knock: 0.3, lean: [-4, 0] }],
    [0.62, { all: 0.16, pitch: 4, knock: 0, lean: [18, 0] }],
    [0.8, { all: 0.1, pitch: 5, knock: 0.26, lean: [4, 0] }],
    [0.9, { all: 0.12, pitch: 6, knock: 0, lean: [18, 0] }],
    [3.3, { all: 0.1, pitch: 5, lean: [16, 0] }],
    [4.2, all],
  ], { hit: [[1.0, 3.3]], dmg: 12, knocks: [0.62, 0.9], treads: [0.95, 3.3, 3.3], peak: 0.55, release: 0.9, use: { near: 2.6, far: 11, arc: 3.2, w: 1.1, cost: 20, cool: 6, tags: ['chase', 'opener'], when: m => below(m) && clerk(m) && m.f.ahead() } });
  // Let us kneel. Those before go down, and what they carry comes after them
  K('kneel', 5.2, [
    [0, all],
    [0.5, { all: 0.06, pitch: -4, knock: 0.36, lean: [-10, 0], palm: 0.6 }],
    [1.0, { all: 0.04, pitch: -7, knock: 0.42, lean: [-14, 0], palm: 1 }],
    [1.12, { all: 0.06, pitch: -6, knock: 0, lean: [4, 0], palm: 1 }],
    [1.34, { sink: [1, 1, 0.16, 0.16], pitch: 6, lean: [30, 0], palm: 0.6 }],
    [1.5, { sink: [0.94, 0.94, 0.16, 0.16], pitch: 4, lean: [26, 0], palm: 0.4 }],
    [3.9, { sink: [0.97, 0.97, 0.18, 0.18], pitch: 4, lean: [24, 0], palm: 0.6, faces: 0.4 }],
    [4.6, { sink: [0.3, 0.3, 0.1, 0.1], pitch: -2, lean: [0, 0] }],
    [5.2, all],
  ], { hit: [[1.32, 1.34]], dmg: 22, knocks: [1.12], bows: 1.33, peak: 0.96, release: 1.05, hold: 0.4, use: { near: 1.6, far: 7, arc: 0.75, w: 1.2, cost: 24, cool: 9, tags: ['opener', 'punish'], when: m => below(m) && clerk(m) } });
  // There is always room for one more
  K('reach', 2.2, [
    [0, all],
    [0.35, { reach: 0.3, faces: 1, roll: 2 }],
    [0.65, { reach: 0.2, faces: 1, roll: 3, all: 0.1 }],
    [0.86, { reach: 1, faces: 1, roll: 4, shift: 0.1, all: 0.14 }],
    [1.2, { reach: 1, faces: 1, roll: 4, shift: 0.1, all: 0.14 }],
    [2.2, all],
  ], { hit: [[0.84, 1.2]], dmg: 5, takes: true, peak: 0.62, release: 0.7, hold: 0.25, use: { near: 0, far: 4.4, arc: 3.2, w: 0.9, cost: 18, cool: 13, tags: ['opener', 'answer', 'patient'], when: below } });
  K('bear', 3.6, [
    [0, { reach: 1, all: 0.14, roll: 4 }],
    [0.4, { reach: 1, all: 0.3, roll: 6, faces: 1 }],
    [3.1, { reach: 1, all: 0.42, roll: 8, faces: 0.4 }],
    [3.6, all],
  ], { holds: true, hit: [[3.3, 3.31]], dmg: 0, armour: true });
  // Lamp oil. There were always two bottles under the back pew
  K('oil', 2.8, [
    [0, all],
    [0.5, { roll: 3, lean: [2, 10], palm: 0.7 }],
    [0.8, { roll: 5, lean: [12, 0], palm: 0.2 }],
    [2.8, all],
  ], { hit: [[0.9, 0.91], [1.5, 1.51]], dmg: 9, throws: [0.85, 1.4], use: { near: 3.2, far: 14, arc: 3.2, w: 1, cost: 14, cool: 7, tags: ['chase', 'patient', 'opener'], when: below } });
  // three times, and one feels it in one's teeth
  K('toll', 5.4, [
    [0, all],
    [0.5, { roll: 4, bell: 0.4, lean: [0, 0], palm: 0.8 }],
    [1.0, { roll: -7, bell: 1, palm: 1 }],
    [2.0, { roll: 7, bell: 1, palm: 1 }],
    [3.0, { roll: -7, bell: 1, palm: 1 }],
    [4.0, { roll: 3, bell: 0.5, palm: 0.4 }],
    [5.4, all],
  ], { hit: [[1.1, 1.11], [2.1, 2.11], [3.1, 3.11]], dmg: 6, tolls: [1.05, 2.05, 3.05], peak: 0.9, release: 1.0, use: { near: 0, far: 10, arc: 3.2, w: 0.7, cost: 26, cool: 17, tags: ['patient', 'opener'], when: below } });
  // For the poor of this parish
  K('collect', 3.0, [
    [0, all],
    [0.55, { bag: 0.12, lean: [14, 0], palm: 0.3 }],
    [0.8, { bag: 0.05, lean: [10, 0], palm: 0.5 }],
    [1.02, { bag: 1, lean: [20, 0], palm: 0.2 }],
    [1.7, { bag: 1, lean: [20, 0] }],
    [2.4, { bag: 0.1 }],
    [3.0, all],
  ], { hit: [[0.96, 1.5]], dmg: 3, collects: true, peak: 0.76, release: 0.9, hold: 0.3, use: { near: 3.4, far: 8.2, arc: 0.6, w: 1.1, cost: 10, cool: 8, tags: ['opener', 'chase', 'patient'], when: m => below(m) && clerk(m) } });
  // to one side with all of it
  K('sway', 2.6, [
    [0, all],
    [0.5, { shift: -0.3, roll: -5, all: 0.1 }],
    [0.8, { shift: -0.36, roll: -6, all: 0.12 }],
    [1.0, { shift: 0.4, roll: 8, all: 0.16 }],
    [1.4, { shift: 0.3, roll: 5, all: 0.12 }],
    [2.6, all],
  ], { hit: [[0.84, 1.12]], dmg: 14, sways: [0.8, 1.15, 2.1], peak: 0.76, release: 0.82, hold: 0.25, use: { near: 1.2, far: 4.8, arc: 3.2, w: 0.9, cost: 16, cool: 6, tags: ['answer', 'opener'], when: m => below(m) && m.f.beside_() } });
  // ───── when you are where the congregation goes in
  K('verge', 1.7, [
    [0, { ...all, lean: [4, 0] }],
    [0.4, { ...all, lean: [-6, 14], knock: 0.5, staff: [30, 0, 0], out: -0.3 }],
    [0.6, { ...all, lean: [-8, 18], knock: 0.55, staff: [84, 0, 0], out: -0.45 }],
    [0.74, { ...all, lean: [22, -14], knock: 0.5, staff: [90, 0, 0], out: 0.75 }],
    [0.95, { ...all, lean: [18, -10], knock: 0.5, staff: [90, 0, 0], out: 0.6 }],
    [1.7, all],
  ], { edge: undefined, hit: [[0.66, 0.86]], dmg: 12, kind: 'light', parry: true, peak: 0.58, release: 0.62, track: 1, hold: 0.3, pokes: true, swing: 'chapelStaff', met: 'metWood', use: { near: 0, far: 9, arc: 3.2, w: 1.2, cost: 12, cool: 2, tags: ['opener', 'punish'], when: up }, next: { rod: 0.7 }, link: 1.2 });
  K('rod', 2.1, [
    [0, { ...all, lean: [4, 0] }],
    [0.45, { ...all, lean: [0, 40], knock: 0.42, staff: [84, 0, 80], out: 0.2 }],
    [0.68, { ...all, lean: [0, 50], knock: 0.42, staff: [86, 0, 100], out: 0.25 }],
    [0.98, { ...all, lean: [14, -40], knock: 0.4, staff: [88, 0, -100], out: 0.35 }],
    [1.25, { ...all, lean: [10, -30], knock: 0.4, staff: [80, 0, -110], out: 0.2 }],
    [2.1, all],
  ], { edge: undefined, hit: [[0.72, 1.02]], dmg: 13, kind: 'light', parry: true, peak: 0.66, release: 0.7, track: 0.6, hold: 0.3, shoves: 5, swing: 'chapelStaff', met: 'metWood', use: { near: 0, far: 9, arc: 3.2, w: 1, cost: 14, cool: 3, tags: ['opener', 'answer'], when: up } });
  // knock, knock: and the floor is a hillside
  K('lurch', 3.6, [
    [0, all],
    [0.35, { knock: 0.34, lean: [-4, 0] }],
    [0.45, { knock: 0 }],
    [0.65, { knock: 0.34, lean: [-4, 0] }],
    [0.75, { knock: 0, lean: [12, 0] }],
    [1.15, { roll: 15, all: 0.14, lean: [4, 0] }],
    [1.7, { roll: 16, all: 0.16 }],
    [2.2, { roll: -15, all: 0.16 }],
    [2.75, { roll: -16, all: 0.14 }],
    [3.6, all],
  ], { hit: [[1.0, 1.01], [2.0, 2.01]], dmg: 0, knocks: [0.45, 0.75], tips: [0.95, 2.9], use: { near: 0, far: 9, arc: 3.2, w: 0.9, cost: 16, cool: 7, tags: ['patient', 'opener'], when: up } });
  // one knock, and all of them bend their knees at once
  K('jolt', 2.0, [
    [0, all],
    [0.4, { knock: 0.5, lean: [-10, 0], palm: 0.8, all: 0, y: 0.04 }],
    [0.6, { knock: 0.56, lean: [-12, 0], palm: 1, all: 0, y: 0.05 }],
    [0.7, { knock: 0, lean: [16, 0], all: 0.5, y: 0 }],
    [1.0, { all: 0.4, lean: [14, 0] }],
    [2.0, all],
  ], { hit: [[0.74, 0.75]], dmg: 6, knocks: [0.7], jolts: 0.75, peak: 0.56, release: 0.6, hold: 0.25, use: { near: 0, far: 9, arc: 3.2, w: 0.9, cost: 14, cool: 6, tags: ['opener', 'punish'], when: up } });
  // and all the people said
  K('amen', 2.4, [
    [0, all],
    [0.6, { palm: 1, lean: [-16, 0], lit: 1.6 }],
    [0.9, { palm: 1.1, lean: [-20, 0], lit: 2.2 }],
    [1.04, { palm: 0, lean: [26, 0], lit: 3 }],
    [1.4, { palm: 0, lean: [20, 0], lit: 1.4 }],
    [2.4, all],
  ], { hit: [[1.04, 1.05]], dmg: 10, amens: 1.04, peak: 0.86, release: 0.92, hold: 0.3, use: { near: 0, far: 9, arc: 3.2, w: 0.8, cost: 18, cool: 9, tags: ['answer', 'opener'], when: m => up(m) && m.f.close_() } });
  // ─────
  K('hit', 0.4, [[0, all], [0.08, { roll: -3, all: 0.08, lean: [0, 10] }], [0.4, all]], {});
  // nobody knows what comes next
  K('open', 4.4, [
    [0, all],
    [0.4, { all: 0.3, roll: 6, pitch: 3, lean: [20, 10], staff: [16, 10, 0], faces: 0 }],
    [0.9, { all: 0.92, roll: -3, pitch: 5, lean: [34, 8], staff: [24, 14, 0], faces: 0, lit: 0.5 }],
    [3.6, { all: 0.96, roll: 2, pitch: 4, lean: [34, 8], staff: [24, 14, 0], faces: 0, lit: 0.5 }],
    [4.4, { all: 0.4, faces: 0.4 }],
  ], {});
  K('spit', 1.6, [[0, { all: 0.94, pitch: 4, faces: 0, lit: 0.5 }], [0.3, { all: 1, pitch: 6, roll: 6, faces: 0, lit: 2 }], [1.6, { all: 0.94, pitch: 4, faces: 0, lit: 0.6 }]], {});
  // It comes down. One side first
  K('die', 3.2, [
    [0, all],
    [0.5, { all: 0.3, roll: 9, pitch: 2, lean: [-10, 20], staff: [20, 20, 0], faces: 0, lit: 1.6, bell: 0.4 }],
    [1.05, { all: 1.1, sink: [0.2, 0, 0.2, 0], roll: 14, pitch: 6, lean: [40, 10], staff: [70, 30, 0], faces: 0, lit: 0.8, bell: 1 }],
    [1.5, { all: 1.28, roll: 9, pitch: 5, lean: [50, 10], staff: [84, 30, 0], faces: 0, lit: 0.2, bell: 0.3 }],
    [3.2, { all: 1.3, roll: 9, pitch: 5, lean: [50, 10], staff: [84, 30, 0], faces: 0, lit: 0 }],
  ], {});
  // Set it down. Set it down
  K('rest', 10, [
    [0, { ...all, faces: 0 }],
    [1.0, { ...all, faces: 0, all: 0.02 }],
    [4.2, { ...all, all: 0.95, faces: 0, lean: [30, 0] }],
    [5.4, { ...all, all: 0.97, faces: 0, lean: [34, 0], lit: 1.4 }],
    [8.4, { ...all, all: 1.37, faces: 0, lean: [36, 0], lit: 1.6 }],
    [10, { ...all, all: 1.38, faces: 0, lean: [36, 0], lit: 1.2 }],
  ], {});
}

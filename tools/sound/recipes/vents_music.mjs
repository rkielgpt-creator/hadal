// The Vents, a bell foundry under the sea. Iron and brass in E, with a low second (f) and a bent fifth (bb) for the heat. Everybody here has a
// job on: the pulse is a hammer's, and the tunes are work songs that have lost most of their singers.
// Tamsin casts bells. Her second act peals them, in rows, the way ringers do: each time round two neighbours change places.
import { mix, thump, strike, burst, litter, whoosh } from '../dsp.mjs';

const rep = (s, n) => Array(n).fill(s).join(' ');
const each = (l, d) => l.split(' ').map(n => n + ':' + d).join(' ');
const say = (bpm, beats, parts, hall = 3.4) => ({ bpm, beats, tail: 3.6, hall, lufs: -24.5, parts });
const fight = (bpm, parts, lufs) => ({ bpm, beats: 16, bar: 4, tail: 2.4, hall: 1.7, lufs, parts });
// the engine under a fight: eighths, one bar to a harmony
const RUN = 'e2 e2 e3 e2 f2 e2 d3 e2 e2 e2 e3 e2 bb2 a2 g2 f2';
const RUN2 = 'g2 g2 g3 g2 a2 g2 f3 g2 f2 f2 f3 f2 bb2 bb2 b2 b2';
const STAB = 'e3+b3+e4:0.5 -:1 e3+b3+e4:0.5 -:1 f3+c4+f4:1 | e3+b3+e4:0.5 -:1.5 e3+bb3+e4:1 d3+a3+d4:1';
const STAB2 = 'g3+d4+g4:0.5 -:1 g3+d4+g4:0.5 -:1 f3+c4+a4:1 | f3+c4+f4:0.5 -:1.5 bb3+d4+f4:1 b3+d#4+f#4:1';
// eight bells, and the order they ring in: plain hunting
const BELLS = ['e5', 'd5', 'c5', 'b4', 'a4', 'g4', 'f#4', 'e4'];
const hunt = rows => {
  const l = [];
  let r = BELLS.slice();
  for (let k = 0; k < rows; k++) {
    l.push(...r);
    r = r.slice();
    for (let i = k % 2; i + 1 < 8; i += 2) [r[i], r[i + 1]] = [r[i + 1], r[i]];
  }
  return l;
};
const ROWS = hunt(8);

export const cells = {
  vents_bed: {
    bpm: 60, beats: 28, tail: 3.6, hall: 4.2, lufs: -33.8,
    parts: [
      { on: 'bow', v: 0.34, a: 2.6, cut: 800, tilt: 1.4, notes: 'e2+b2:10 f2+c3:6 e2+b2:12' },
      { on: 'horn', v: 0.2, a: 2.2, cut: 900, pan: -0.35, send: 1, notes: '-:4 b3:6 c4:5 -:3 bb3:4 b3:6' },
      { on: 'horn', v: 0.15, a: 2.4, cut: 800, pan: 0.4, send: 1, notes: '-:6 e3+g3:6 f3+a3:5 -:3 e3+g3:8' },
      { on: 'anvil', v: 0.09, ring: 1.4, pan: 0.55, send: 1.4, notes: '-:7 e4:1 -:6 f4:1 -:7 e4:1 -:3 bb3:2' },
    ],
  },
  vents_lean: {
    bpm: 72, beats: 18, tail: 2.6, hall: 3, lufs: -26.3,
    parts: [
      { on: 'bow', v: 0.34, a: 0.8, cut: 1300, trem: 7.2, pan: -0.3, notes: 'e2+f3:6 e2+e3:6 e2+bb3:6' },
      { on: 'horn', v: 0.17, a: 1.4, cut: 1300, swell: 0.8, pan: 0.35, send: 0.8, notes: '-:3 f3+b3:3 -:3 e3+bb3:3 -:3 f3+c4:3' },
      { on: 'drum', v: 0.4, notes: rep('e2:1 -:2 e2:0.5 e2:1 -:1.5', 3) },
    ],
  },
  // somebody whistling through a pipe while the metal heats
  vents_say1: say(66, 18, [
    { on: 'horn', v: 0.34, a: 0.12, cut: 1300, pan: 0.1, send: 0.9, notes: 'e4:2 g4:1 f4:2 e4:1 | b3:4 -:2 | e4:1 g4:1 bb4:2 a4:1 g4:1' },
    { on: 'bow', v: 0.16, a: 1.4, cut: 900, notes: 'e2+b2+g3:6 e2+b2+g3:6 c3+g3:3 a2+e3:3' },
    { on: 'anvil', v: 0.1, pan: -0.5, send: 1.1, notes: '-:3 b3:1 -:5 b3:1 -:1 b3:1 -:3 e4:3' },
  ]),
  // the shift bell, and men answering it
  vents_say2: say(60, 18, [
    { on: 'bell', v: 0.3, pan: 0.3, send: 0.9, notes: 'e4:6 e4:6 b3:6' },
    { on: 'sing', v: 0.26, voices: 3, pan: -0.25, send: 0.8, from: 'mm', to: 'oh', notes: '-:1.5 e3+b3:1.5 g3+d4:1 f3+c4:2 | -:1.5 e3+b3:1.5 a3+e4:1 g3+d4:2 | -:1 f3+c4:1 e3+b3:4' },
  ], 4),
  vents_say3: say(84, 24, [
    { on: 'pluck', v: 0.42, t60: 1.8, pan: -0.15, strum: 0.03, notes: 'e3:1 b3:1 e4:1 f4:1 e4:1 b3:1 | g3:1 d4:1 g4:1 a4:1 g4:1 d4:1 | f3:1 c4:1 a4:1 c5:1 bb4:1 a4:1 | e3:1 b3:1 g4:1 f4:1 e4:2' },
    { on: 'horn', v: 0.18, a: 0.6, cut: 800, pan: 0.35, send: 0.9, notes: '-:6 b3+d4:6 c4+f4:6 b3+e4:6' },
    { on: 'anvil', v: 0.06, pan: 0.6, send: 1.2, notes: '-:5 e5:1 -:5 d5:1 -:5 c5:1 -:4 b4:2' },
  ]),
  // one of them still knows the tune
  vents_say4: say(58, 16, [
    { on: 'sing', v: 0.34, voices: 1, pan: -0.1, send: 0.9, notes: 'b3:1.5 c4:0.5 b3:1 g3:1 | a3:2 e3:2 | b3:1.5 d4:0.5 e4:1 f4:1 | e4:4' },
    { on: 'bow', v: 0.15, a: 1.2, cut: 1000, notes: 'e2+b2:4 a2+e3:4 g2+d3:2 f2+c3:2 e2+b2:4' },
  ]),
  vents_f1: fight(108, [
    { on: 'bow', v: 0.36, a: 0.012, cut: 1300, legato: 0.6, send: 0.1, notes: rep(each(RUN, 0.5), 2) },
    { on: 'pluck', v: 0.55, t60: 0.7, send: 0.1, notes: rep(each(RUN, 0.5), 2) },
    { on: 'horn', v: 0.2, a: 0.02, cut: 2400, pan: -0.3, legato: 0.8, send: 0.3, notes: rep(STAB, 2) },
    { on: 'anvil', v: 0.1, pan: 0.5, send: 0.4, notes: rep('-:1 e4:1 -:1 e4:0.5 b4:0.5', 4) },
  ], -18.5),
  vents_f2: fight(108, [
    { on: 'bow', v: 0.36, a: 0.012, cut: 1500, legato: 0.6, send: 0.1, notes: each(RUN2 + ' ' + RUN, 0.5) },
    { on: 'pluck', v: 0.55, t60: 0.7, send: 0.1, notes: each(RUN2 + ' ' + RUN, 0.5) },
    { on: 'horn', v: 0.2, a: 0.02, cut: 2700, pan: -0.3, legato: 0.8, send: 0.3, notes: STAB2 + ' ' + STAB },
    { on: 'anvil', v: 0.1, pan: 0.5, send: 0.4, notes: rep('-:1 e4:1 -:0.5 b4:0.5 e4:0.5 b4:0.5', 4) },
  ], -18.5),
  vents_h1: fight(108, [
    { on: 'horn', v: 0.4, a: 0.05, cut: 2600, swell: 0.2, pan: 0.15, send: 0.5, notes: 'e4:1.5 f4:0.5 e4:1 b3:1 | e4:1 g4:1 bb4:2 | b4:1.5 a4:0.5 g4:1 f4:1 | e4:1 d4:1 f4:1 d#4:1' },
    { on: 'horn', v: 0.2, a: 0.06, cut: 1700, pan: -0.35, send: 0.5, notes: 'b3:3 g3:1 | b3:2 d4:2 | e4:3 c4:1 | b3:1 a3:1 a3:1 b3:1' },
  ], -18),
  vents_h2: fight(108, [
    { on: 'sing', v: 0.4, voices: 3, pan: -0.1, send: 0.6, from: 'oh', to: 'ah', notes: 'd4+g4:2 b3+g4:1 d4+a4:1 | c4+a4:2 d4+bb4:1 d#4+b4:1 | e4+b4:2 c4+a4:1 b3+g4:1 | b3+e4:1 bb3+f4:1 a3+d4:1 g3+b3:1' },
    { on: 'horn', v: 0.24, a: 0.05, cut: 1900, pan: 0.35, send: 0.5, notes: '-:3 b3:0.5 d4:0.5 | -:3 f4:0.5 f#4:0.5 | -:3 e4:0.5 f4:0.5 | e4:2 d4:1 d#4:1' },
  ], -18),
  // a hammer song: she calls it, and the iron answers
  tamsin_1a: fight(96, [
    { on: 'horn', v: 0.34, a: 0.03, cut: 1500, send: 0.2, legato: 0.75, notes: rep('e2:1.5 e2:0.5 g2:1 b2:1 | a2:1.5 a2:0.5 g2:1 f#2:1', 2) },
    { on: 'pluck', v: 0.5, t60: 0.9, send: 0.15, notes: rep(each('e2 e3 b2 e3 g2 g3 b2 d3 a2 a3 e3 a3 g2 g3 f#2 d3', 0.5), 2) },
    { on: 'sing', v: 0.46, voices: 2, pan: -0.3, send: 0.5, from: 'oh', to: 'ah', notes: 'e4:1 e4:0.5 g4:0.5 b4:2 | -:4 | a4:1 b4:0.5 a4:0.5 g4:1 e4:1 | -:4' },
    { on: 'horn', v: 0.28, a: 0.04, cut: 2200, pan: 0.35, send: 0.4, notes: '-:4 | e3+c4:1 e3+c4:0.5 d3+b3:0.5 d3+a3:2 | -:4 | c4+e4:1 b3+d4:1 a3+d4:1 b3+d#4:1' },
  ], -17),
  tamsin_1b: fight(96, [
    { on: 'horn', v: 0.34, a: 0.03, cut: 1500, send: 0.2, legato: 0.75, notes: 'c3:1.5 c3:0.5 g2:1 c3:1 | g2:1.5 g2:0.5 b2:1 d3:1 | a2:1.5 a2:0.5 c3:1 e3:1 | b2:1.5 b2:0.5 a2:1 f#2:1' },
    { on: 'pluck', v: 0.5, t60: 0.9, send: 0.15, notes: each('c3 e3 g3 e3 g2 e3 c3 e3 g2 g3 d3 g3 b2 g3 d3 g3 a2 a3 e3 a3 c3 a3 e3 a3 b2 b3 f#3 b3 a2 b3 f#2 b3', 0.5) },
    { on: 'sing', v: 0.46, voices: 2, pan: -0.3, send: 0.5, from: 'oh', to: 'ah', notes: 'g4:1 g4:0.5 a4:0.5 c5:2 | b4:1 a4:0.5 g4:0.5 d4:2 | c5:1 b4:0.5 a4:0.5 e4:1 a4:1 | b4:3 -:1' },
    { on: 'horn', v: 0.24, a: 0.04, cut: 2200, pan: 0.35, send: 0.4, notes: '-:2 e4:1 g4:1 | -:2 d4:1 g4:1 | -:2 c4:1 e4:1 | d#4:1 f#4:1 b4:2' },
  ], -17),
  // the pour, and every bell she ever cast
  tamsin_2a: fight(112, [
    { on: 'horn', v: 0.3, a: 0.015, cut: 1800, send: 0.15, legato: 0.6, notes: each('e2 e2 g2 e2 b2 e2 a2 g2 c3 c3 g2 c3 e3 c3 d3 c3 a2 a2 e2 a2 c3 a2 b2 a2 b2 b2 f#2 b2 d#3 b2 a2 f#2', 0.5) },
    { on: 'pluck', v: 0.55, t60: 0.7, send: 0.1, notes: each('e2 e3 e2 e3 e2 e3 e2 e3 c3 c4 c3 c4 c3 c4 c3 c4 a2 a3 a2 a3 a2 a3 a2 a3 b2 b3 b2 b3 b2 b3 b2 b3', 0.5) },
    { on: 'bell', v: 0.15, pan: 0.35, send: 0.5, notes: ROWS.slice(0, 32).map(n => n + ':0.5').join(' ') },
    { on: 'sing', v: 0.46, voices: 3, pan: -0.25, send: 0.6, from: 'oh', to: 'ah', notes: 'e4+b4:3 e4+g4:1 | e4+c5:3 d4+b4:1 | c4+a4:2 e4+c5:2 | f#4+b4:4' },
  ], -16),
  tamsin_2b: fight(112, [
    { on: 'horn', v: 0.3, a: 0.015, cut: 1800, send: 0.15, legato: 0.6, notes: each('g2 g2 d3 g2 b2 g2 a2 b2 c3 c3 g2 c3 e3 c3 d3 e3 a2 a2 e3 a2 c3 a2 g2 a2 b2 b2 f#3 b2 a2 a2 f#2 d#2', 0.5) },
    { on: 'pluck', v: 0.55, t60: 0.7, send: 0.1, notes: each('g2 g3 g2 g3 g2 g3 g2 g3 c3 c4 c3 c4 c3 c4 c3 c4 a2 a3 a2 a3 a2 a3 a2 a3 b2 b3 b2 b3 b2 b3 b2 b3', 0.5) },
    { on: 'bell', v: 0.15, pan: 0.35, send: 0.5, notes: ROWS.slice(32).map(n => n + ':0.5').join(' ') },
    { on: 'horn', v: 0.36, a: 0.04, cut: 2800, swell: 0.2, pan: -0.2, send: 0.5, notes: 'b3+g4:1.5 b3+g4:0.5 d4+b4:2 | e4+c5:1.5 d4+b4:0.5 c4+g4:2 | c4+a4:1 e4+c5:1 g4+d5:1 a4+e5:1 | f#4+d#5:4' },
  ], -16),
};

// a hammer, an anvil, sand, chain and a sheet of iron
export default {
  kit_forge: {
    kit_forge_d: { n: 3, lufs: -13, make: r => mix(0.9, [thump(0.85, 112, 52 * r.wob(0.02), 0.6, 0.03), 0, 1.4], [strike('plate', 190, r, { sec: 0.6, ring: 0.7, ms: 2.4 }), 0, 0.5]) },
    kit_forge_h: { n: 4, lufs: -12, make: r => mix(1.5, [strike('beam', 415 * r.wob(0.012), r, { sec: 1.4, ring: 0.6, ms: 0.7 }), 0, 0.8], [strike('plate', 260, r, { sec: 0.8, ring: 0.6, ms: 1.6 }), 0, 0.5], [thump(0.6, 130, 60, 0.35, 0.02), 0, 1.3], [burst(0.05, r, 3400, 0.8, 0.02, 0.0005), 0, 0.4]) },
    kit_forge_a: { n: 4, lufs: -19, make: r => mix(0.9, [strike('beam', 830 * r.wob(0.012), r, { sec: 0.85, ring: 0.35, ms: 0.5 }), 0, 1], [strike('plate', 900, r, { sec: 0.3, ring: 0.25 }), 0, 0.25]) },
    kit_forge_s: { n: 4, lufs: -24, make: r => mix(0.32, [whoosh(0.28, r, { at: 0.08, f: [900, 4200], q: 0.7 }), 0, 1], [litter(0.3, r, { kind: 'plate', f: [1800, 5200], n: 9, to: 0.12, each: 0.05, ring: 0.15 }), 0, 0.5]) },
    kit_forge_t: { n: 3, lufs: -17, make: r => mix(0.5, [thump(0.45, 190, 104 * r.wob(0.02), 0.32, 0.025), 0, 1.2], [strike('pot', 230, r, { sec: 0.4, ring: 0.9, ms: 1.4 }), 0, 0.6]) },
  },
};

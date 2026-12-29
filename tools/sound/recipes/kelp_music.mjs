// The Long Kelp. Everything in it grows upward and sways: seven eighths to the bar (two, two, three), in D with a low second (eb) that never
// quite settles. Its instruments are what a drowned village would have: gut, a reed cut from a stalk, bowed wire, singers.
// The two keepers waltz, each finishing the other's line.
import { mix, thump, strike, burst, litter } from '../dsp.mjs';

const rep = (s, n) => Array(n).fill(s).join(' ');
// the ground under everything: four bars, two harmonies each
const LOW = 'd2:2 d3:2 a2:3 | d2:2 d3:2 a2:3 | eb2:2 eb3:2 bb2:3 | c2:2 c3:2 g2:3';
const LOW2 = 'd2:2 d3:2 a2:3 | f2:2 f3:2 c3:3 | g2:2 g3:2 bb2:3 | a2:2 eb3:2 a2:3';
const WEAVE = 'd4:1 a4:1 f4:1 a4:1 d4:1 f4:1 a4:1 | d4:1 a4:1 e4:1 a4:1 d4:1 e4:1 a4:1 | eb4:1 bb4:1 g4:1 bb4:1 eb4:1 g4:1 bb4:1 | c4:1 g4:1 e4:1 g4:1 c4:1 eb4:1 g4:1';
const WEAVE2 = 'd4:1 a4:1 f4:1 a4:1 d4:1 f4:1 a4:1 | f4:1 c5:1 a4:1 c5:1 f4:1 a4:1 c5:1 | g4:1 d5:1 bb4:1 d5:1 g4:1 bb4:1 d5:1 | a4:1 eb5:1 c5:1 eb5:1 a4:1 c5:1 eb5:1';
const STAB = 'd3+a3+f4:2 -:2 d3+a3+f4:1 -:2 | -:4 d3+a3+e4:3 | eb3+bb3+g4:2 -:2 eb3+bb3+g4:1 -:2 | c3+g3+e4:4 c3+g3+eb4:3';
const STAB2 = 'd3+a3+f4:2 -:2 d3+a3+f4:1 -:2 | f3+c4+a4:4 f3+c4+a4:3 | g3+d4+bb4:2 -:2 g3+d4+bb4:1 -:2 | a3+eb4+c5:4 a3+e4+c#5:3';
const say = (bpm, beats, parts, hall = 3.2) => ({ bpm, beats, tail: 3.4, hall, lufs: -24.5, parts });
const fight = (parts, lufs = -18.5) => ({ bpm: 336, beats: 56, bar: 7, tail: 2.2, hall: 1.6, lufs, parts });
const waltz = (bpm, parts, lufs) => ({ bpm, beats: 48, bar: 3, tail: 2.6, hall: 2.3, lufs, parts });
const W = (b, c) => `${b}:1 ${c}:1 ${c}:1`;
const WALTZ = [['d2', 'f3+a3'], ['d2', 'f3+a3'], ['eb2', 'g3+bb3'], ['eb2', 'g3+bb3'], ['c2', 'e3+g3'], ['c2', 'eb3+g3'], ['d2', 'f3+a3'], ['a1', 'e3+a3'], ['bb1', 'd3+f3'], ['bb1', 'd3+f3'], ['g1', 'd3+bb3'], ['g1', 'd3+bb3'], ['eb2', 'g3+bb3'], ['c2', 'e3+g3'], ['d2', 'f3+a3'], ['d2', 'e3+a3']].map(([b, c]) => W(b, c)).join(' ');
const WALTZ_B = [['g1', 'd3+bb3'], ['g1', 'd3+bb3'], ['c2', 'e3+g3'], ['c2', 'e3+bb3'], ['f2', 'a3+c4'], ['f2', 'a3+c4'], ['bb1', 'f3+d4'], ['bb1', 'f3+d4'], ['eb2', 'g3+bb3'], ['eb2', 'g3+bb3'], ['a1', 'e3+c#4'], ['a1', 'e3+g3'], ['d2', 'f3+a3'], ['eb2', 'g3+bb3'], ['a1', 'e3+a3'], ['a1', 'e3+c#4']].map(([b, c]) => W(b, c)).join(' ');
// one sister, and the other finishing for her
const TREBLE = 'a4:2 d5:1 | f5:3 | eb5:2 d5:1 | bb4:3 | -:12 | f5:2 e5:1 | d5:3 | bb4:2 d5:1 | g5:3 | -:9 | a4:1 d5:1 e5:1';
const LOWER = '-:12 | g4:2 c5:1 | e5:2 eb5:1 | d5:3 | a4:3 | -:12 | g4:2 bb4:1 | c5:2 g4:1 | a4:3 | -:3';
const TREBLE_B = 'd5:2 bb4:1 | g4:3 | c5:2 e5:1 | g5:3 | f5:1 e5:1 f5:1 | a5:3 | f5:3 | d5:3 | -:12 | f5:2 d5:1 | eb5:2 bb4:1 | c#5:3 | e5:3';
const LOWER_B = 'bb4:3 | d4:3 | g4:3 | bb4:3 | a4:3 | c5:3 | d5:2 c5:1 | bb4:3 | g4:2 bb4:1 | eb5:3 | c#5:2 a4:1 | g4:3 | a4:3 | g4:3 | e4:3 | a4:3';

export const cells = {
  kelp_bed: {
    bpm: 60, beats: 28, tail: 3.4, hall: 4, lufs: -33.8,
    parts: [
      { on: 'bow', v: 0.24, a: 2.4, cut: 1100, tilt: 1.3, pan: -0.2, notes: 'd2+a2:7 d2+a2:7 d2+bb2:7 c2+g2:7' },
      { on: 'bow', v: 0.27, a: 3, cut: 2400, pan: 0.35, notes: 'f3+a3:7 e3+a3:7 eb3+g3:7 e3+g3:7' },
      { on: 'bow', v: 0.17, a: 3.4, cut: 2800, pan: -0.45, send: 0.9, notes: '-:2 d4+a4:5 -:2 e4+a4:5 -:2 eb4+bb4:5 -:2 e4+g4:5' },
      { on: 'sing', v: 0.24, pan: -0.4, from: 'mm', to: 'oh', send: 0.9, notes: '-:3 a3:4 -:3 a3:4 -:3 bb3:4 -:3 g3:4' },
      { on: 'glass', v: 0.06, pan: 0.5, send: 0.9, notes: '-:5 a5:1 -:7 e5:1 -:4 bb5:1 -:6 g5:3' },
    ],
  },
  kelp_lean: {
    bpm: 84, beats: 21, tail: 2.4, hall: 3, lufs: -26.3,
    parts: [
      { on: 'bow', v: 0.28, a: 0.7, cut: 1900, trem: 9, pan: -0.3, notes: 'd2+eb3:7 d2+d3:7 c2+eb3:7' },
      { on: 'bow', v: 0.2, a: 1.2, cut: 2800, trem: 11, pan: 0.4, notes: '-:2 a4+bb4:5 -:2 a4+bb4:5 -:2 g4+ab4:5' },
      { on: 'drum', v: 0.36, notes: 'd2:1 -:1 d2:1 -:4 d2:1 -:1 d2:1 -:4 d2:1 -:1 d2:1 -:1 d2:3' },
    ],
  },
  kelp_say1: say(72, 21, [
    { on: 'reed', v: 0.34, pan: 0.15, send: 0.8, notes: '-:1 a4:2 d5:1 e5:1 f5:3 e5:1 d5:1 eb5:4 -:1 d5:1 bb4:1 a4:4' },
    { on: 'pluck', v: 0.4, pan: -0.25, strum: 0.05, notes: 'd3+a3+d4:7 eb3+bb3+eb4:7 d3+a3+f4:7' },
  ]),
  kelp_say2: say(66, 18, [
    { on: 'pluck', v: 0.5, pan: -0.1, notes: 'd3:1 a3:1 d4:1 f4:1 e4:2 | c3:1 g3:1 e4:1 g4:1 eb4:2 | bb2:1 f3:1 d4:1 a4:1 g4:1 f4:1' },
    { on: 'pluck', v: 0.3, pan: 0.4, notes: '-:4 a4:1 e5:1 -:4 g4:1 bb4:1 -:4 d5:2' },
    { on: 'bow', v: 0.14, a: 1.4, cut: 1200, notes: 'd3+a3:6 c3+g3:6 bb2+f3:6' },
  ]),
  kelp_say3: say(60, 16, [
    { on: 'sing', v: 0.3, pan: -0.2, send: 0.9, notes: 'd4:2 f4:1 eb4:3 -:1 d4:1 c4:2 e4:1 d4:5' },
    { on: 'sing', v: 0.2, pan: 0.3, send: 0.9, from: 'mm', to: 'oh', notes: '-:1 a3:3 bb3:2 -:1 bb3:1 g3:3 a3:5' },
    { on: 'glass', v: 0.09, pan: 0.5, send: 0.8, notes: '-:5 bb5:1 -:5 g5:1 -:2 a5:2' },
  ], 4),
  kelp_say4: say(76, 24, [
    { on: 'reed', v: 0.3, pan: -0.35, send: 0.8, notes: 'd5:1 c5:1 bb4:2 a4:3 -:5 eb5:1 d5:1 bb4:2 g4:3 -:5' },
    // and somebody further in answers
    { on: 'reed', v: 0.17, pan: 0.5, send: 1.5, notes: '-:7 d5:1 c5:1 bb4:1 a4:2 -:7 eb5:1 d5:1 bb4:1 a4:2' },
    { on: 'pluck', v: 0.34, strum: 0.06, notes: 'g2+d3+bb3:6 d3+a3+f4:6 eb3+bb3+g4:6 d3+a3+e4:6' },
  ]),
  kelp_f1: fight([
    { on: 'pluck', v: 0.75, t60: 1, send: 0.12, notes: rep(LOW, 2) },
    { on: 'bow', v: 0.26, a: 0.02, cut: 1100, send: 0.1, legato: 0.5, notes: rep(LOW, 2) },
    { on: 'pluck', v: 0.3, t60: 0.9, pan: 0.35, send: 0.25, notes: rep(WEAVE, 2) },
    { on: 'bow', v: 0.2, a: 0.025, cut: 2600, pan: -0.35, legato: 0.6, notes: rep(STAB, 2) },
  ]),
  kelp_f2: fight([
    { on: 'pluck', v: 0.75, t60: 1, send: 0.12, notes: rep(LOW2, 2) },
    { on: 'bow', v: 0.28, a: 0.02, cut: 1200, send: 0.1, legato: 0.5, notes: rep(LOW2, 2) },
    { on: 'pluck', v: 0.3, t60: 0.9, pan: 0.35, send: 0.25, notes: rep(WEAVE2, 2) },
    { on: 'bow', v: 0.22, a: 0.025, cut: 2900, pan: -0.35, legato: 0.6, notes: rep(STAB2, 2) },
  ]),
  kelp_h1: fight([
    { on: 'reed', v: 0.42, pan: 0.12, send: 0.5, notes: 'a4:4 d5:3 | f5:2 e5:2 d5:3 | eb5:4 g5:3 | e5:2 eb5:2 c5:3 | a4:2 d5:2 f5:3 | a5:4 f5:3 | g5:2 f5:2 eb5:3 | e5:4 c5:3' },
    { on: 'sing', v: 0.22, voices: 2, pan: -0.25, send: 0.7, notes: 'd4+a4:14 eb4+bb4:7 c4+g4:7 d4+a4:14 eb4+bb4:7 c4+g4:7' },
  ], -18),
  kelp_h2: fight([
    { on: 'sing', v: 0.36, voices: 2, pan: -0.1, send: 0.6, to: 'ah', from: 'oh', notes: 'd5:4 a4:3 | c5:4 f5:3 | d5:2 bb4:2 g4:3 | eb5:4 c5:3 | f5:4 d5:3 | c5:2 a4:2 f5:3 | g5:4 d5:3 | eb5:4 c#5:3' },
    { on: 'reed', v: 0.22, pan: 0.4, send: 0.5, notes: '-:4 f5:1 e5:1 d5:1 | -:4 a5:1 g5:1 f5:1 | -:4 bb5:1 a5:1 g5:1 | -:4 a5:1 g5:1 eb5:1 | -:4 f5:1 e5:1 d5:1 | -:4 a5:1 g5:1 f5:1 | -:4 bb5:1 a5:1 g5:1 | a5:4 c#5:3' },
  ], -18),
  sisters_1a: waltz(138, [
    { on: 'pluck', v: 0.55, t60: 1.6, send: 0.25, notes: WALTZ },
    { on: 'sing', v: 0.42, voices: 1, pan: -0.45, send: 0.6, notes: TREBLE },
    { on: 'reed', v: 0.34, pan: 0.45, send: 0.55, notes: LOWER },
    { on: 'bow', v: 0.12, a: 0.6, cut: 1500, notes: 'd3+a3:6 eb3+bb3:6 c3+g3:6 d3+a3:6 bb2+f3:6 g2+d3:6 eb3+bb3:3 c3+g3:3 d3+a3:6' },
  ], -17),
  sisters_1b: waltz(138, [
    { on: 'pluck', v: 0.55, t60: 1.6, send: 0.25, notes: WALTZ_B },
    { on: 'sing', v: 0.42, voices: 1, pan: -0.45, send: 0.6, notes: TREBLE_B },
    { on: 'reed', v: 0.3, pan: 0.45, send: 0.55, notes: LOWER_B },
    { on: 'bow', v: 0.13, a: 0.6, cut: 1700, notes: 'g2+d3:6 c3+g3:6 f3+c4:6 bb2+f3:6 eb3+bb3:6 a2+e3:6 d3+a3:3 eb3+bb3:3 a2+e3:6' },
  ], -17),
  // the second act: one of them is alone, and sings both parts
  sisters_2a: waltz(156, [
    { on: 'pluck', v: 0.6, t60: 1.2, send: 0.2, notes: WALTZ },
    { on: 'bow', v: 0.3, a: 0.03, cut: 3000, pan: 0.3, trem: 10.4, notes: 'd4+f4:6 eb4+g4:6 c4+e4:3 c4+eb4:3 d4+f4:3 c#4+e4:3 d4+f4:6 d4+g4:6 eb4+g4:3 c4+e4:3 d4+f4:3 d4+e4:3' },
    { on: 'sing', v: 0.5, voices: 2, pan: -0.15, send: 0.6, from: 'oh', to: 'ah', notes: TREBLE.replace('-:12', 'g5:2 e5:1 | c5:3 | d5:2 f5:1 | a5:3').replace('-:9', 'eb5:3 | e5:2 c5:1 | d5:3') },
    { on: 'bow', v: 0.3, a: 0.02, cut: 900, legato: 0.45, notes: 'd2:1 d2:1 d2:1 d2:1 d2:1 d2:1 eb2:1 eb2:1 eb2:1 eb2:1 eb2:1 eb2:1 c2:1 c2:1 c2:1 c2:1 c2:1 c2:1 d2:1 d2:1 d2:1 a1:1 a1:1 a1:1 bb1:1 bb1:1 bb1:1 bb1:1 bb1:1 bb1:1 g1:1 g1:1 g1:1 g1:1 g1:1 g1:1 eb2:1 eb2:1 eb2:1 c2:1 c2:1 c2:1 d2:1 d2:1 d2:1 d2:1 d2:1 d2:1' },
  ], -16),
  sisters_2b: waltz(156, [
    { on: 'pluck', v: 0.6, t60: 1.2, send: 0.2, notes: WALTZ_B },
    { on: 'bow', v: 0.3, a: 0.03, cut: 3200, pan: 0.3, trem: 10.4, notes: 'd4+g4:6 e4+g4:6 f4+a4:6 f4+bb4:6 eb4+g4:6 c#4+e4:6 d4+f4:3 eb4+g4:3 c#4+e4:6' },
    { on: 'sing', v: 0.5, voices: 2, pan: -0.15, send: 0.6, from: 'oh', to: 'ah', notes: TREBLE_B.replace('-:12', 'bb4:2 eb5:1 | g5:3 | e5:2 c#5:1 | a4:3') },
    { on: 'reed', v: 0.2, pan: 0.5, send: 0.9, notes: LOWER_B },
    { on: 'bow', v: 0.3, a: 0.02, cut: 900, legato: 0.45, notes: ['g1', 'g1', 'c2', 'c2', 'f2', 'f2', 'bb1', 'bb1', 'eb2', 'eb2', 'a1', 'a1', 'd2', 'eb2', 'a1', 'a1'].map(n => rep(n + ':1', 3)).join(' ') },
  ], -16),
};

// reed bundles, a hollow float for a drum, a rattle of dried bladders
export default {
  kit_reed: {
    kit_reed_d: { n: 3, lufs: -13, make: r => mix(0.8, [thump(0.75, 118, 58 * r.wob(0.02), 0.5, 0.03), 0, 1.4], [strike('wood', 145 * r.wob(0.03), r, { sec: 0.3, ring: 1.3, ms: 2 }), 0, 0.5]) },
    kit_reed_k: { n: 4, lufs: -22, make: r => mix(0.22, [strike('wood', r.in(520, 620), r, { sec: 0.2, ring: 1.2, ms: 0.5 }), 0, 1], [thump(0.1, 240, 170, 0.05), 0, 0.4]) },
    kit_reed_s: { n: 4, lufs: -25, make: r => mix(0.26, [litter(0.24, r, { kind: 'shell', f: [2600, 7600], n: 40, to: 0.17, lean: 1.4, each: 0.03 }), 0, 1], [burst(0.2, r, 5200, 0.8, 0.09, 0.015), 0, 0.5]) },
    kit_reed_t: { n: 3, lufs: -17, make: r => mix(0.45, [thump(0.42, 210, 128 * r.wob(0.02), 0.3, 0.025), 0, 1.2], [strike('wood', 260, r, { sec: 0.2, ring: 1, ms: 1.2 }), 0, 0.4]) },
    kit_reed_h: { n: 2, lufs: -13, make: r => mix(1.1, [thump(1, 130, 50, 0.8, 0.04), 0, 1.4], [strike('wood', 120, r, { sec: 0.5, ring: 1.8, ms: 1.2 }), 0, 0.9], [litter(0.7, r, { kind: 'shell', f: [1500, 6000], n: 60, to: 0.5, each: 0.04 }), 0, 0.4]) },
  },
};

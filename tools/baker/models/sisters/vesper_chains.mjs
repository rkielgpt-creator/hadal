// what swings on Vesper: the plait over her left shoulder, a lock that got out, the keys, the pot, and the strings of her apron behind
import { CHEST, HEAD, HIPS } from './_rig.mjs';
export const HAIR = [
  [CHEST, [[0.128, 1.655, 0.075], [0.142, 1.5, 0.178], [0.138, 1.32, 0.2], [0.13, 1.14, 0.212]]],
  [HEAD, [[-0.078, 1.92, 0.055], [-0.09, 1.78, 0.082], [-0.094, 1.66, 0.1], [-0.094, 1.56, 0.108]]],
  [HIPS, [[-0.236, 0.985, 0.085], [-0.256, 0.915, 0.094], [-0.262, 0.845, 0.098], [-0.264, 0.775, 0.1]]], // the keys
  [HIPS, [[0.222, 0.99, -0.05], [0.238, 0.92, -0.054], [0.243, 0.85, -0.056], [0.243, 0.78, -0.056]]], // the pot
];
export const BEHIND = [[0, 1.0, -0.225], [0.004, 0.86, -0.248], [0.006, 0.72, -0.262], [0.006, 0.58, -0.272]];
// 61 the great wheel, and the barrel the chain winds on · 62 the second · 63 the spindle of the governor · 64 and 65 its arms · 66 the third wheel.
// The wheels turn about z, the spindle about y. Each wheel drives the pinion of the next, so they stand as far apart as a wheel and a pinion are wide
export const WHEEL = [-0.03, 1.42, -0.322], SECOND = [0.0807, 1.5355, -0.306], THIRD = [0.0, 1.607, -0.292], SPIN = [-0.168, 1.675, -0.225];
export const TEETH = { great: [0.13, 48], second: [0.083, 34], third: [0.047, 24], pinion: [0.027, 10] };
// how high above its foot the arms of the governor hang, and how far they stand out at rest
export const FLY = { up: 0.205, out: 0.012, long: 0.122, rest: 0.5 };
export const WORKS = [[...WHEEL, CHEST], [...SECOND, CHEST], [...SPIN, CHEST], [SPIN[0] + FLY.out, SPIN[1] + FLY.up, SPIN[2], 63], [SPIN[0] - FLY.out, SPIN[1] + FLY.up, SPIN[2], 63], [...THIRD, CHEST]];
// where the chain leaves the barrel, and the ring at her hip that it runs through on its way to her hand
export const SPOOL = [WHEEL[0] - 0.066, WHEEL[1] - 0.01, -0.258], RING = [-0.278, 1.075, -0.035];

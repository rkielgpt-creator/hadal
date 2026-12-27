// what swings on Vesper: the plait over her left shoulder, the string of letters, two thin locks, and the loose end of the chain behind
import { CHEST, HEAD, HIPS } from './_rig.mjs';
export const HAIR = [
  [CHEST, [[0.128, 1.655, 0.075], [0.142, 1.5, 0.178], [0.138, 1.32, 0.2], [0.13, 1.14, 0.212]]],
  [HEAD, [[-0.078, 1.92, 0.055], [-0.09, 1.78, 0.082], [-0.094, 1.66, 0.1], [-0.094, 1.56, 0.108]]],
  [HIPS, [[-0.205, 1.09, 0.03], [-0.212, 0.99, 0.034], [-0.214, 0.9, 0.034], [-0.214, 0.82, 0.032]]], // the keys
  [HIPS, [[0.205, 1.085, -0.06], [0.215, 0.99, -0.064], [0.216, 0.9, -0.066], [0.216, 0.82, -0.066]]], // the pot
];
export const BEHIND = [[0.085, 1.27, -0.335], [0.092, 1.08, -0.345], [0.094, 0.89, -0.35], [0.094, 0.7, -0.352]];
// 61 the great wheel · 62 the second · 63 the spindle of the governor · 64 and 65 its arms · 66 the drum. The wheels turn about z, the spindle about y
export const WHEEL = [-0.035, 1.43, -0.318], SECOND = [0.104, 1.575, -0.306], SPIN = [-0.168, 1.675, -0.215], BARREL = [0.085, 1.33, -0.24];
export const WORKS = [[...WHEEL, CHEST], [...SECOND, CHEST], [...SPIN, CHEST], [SPIN[0] + 0.012, SPIN[1] + 0.205, SPIN[2], 63], [SPIN[0] - 0.012, SPIN[1] + 0.205, SPIN[2], 63], [...BARREL, CHEST]];

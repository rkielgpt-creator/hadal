// what swings on Vael: hair, over the rail of the gallery in front and behind, and the back of the cape. And her pole, which runs through her hand
import { ARM, CHEST } from './_rig.mjs';
export const HAIR = [
  [CHEST, [[0.135, 1.8, 0.125], [0.142, 1.62, 0.175], [0.135, 1.42, 0.185], [0.13, 1.22, 0.19]]],
  [CHEST, [[-0.14, 1.8, 0.115], [-0.15, 1.64, 0.165], [-0.142, 1.46, 0.178], [-0.138, 1.29, 0.182]]],
  [CHEST, [[0.165, 1.805, -0.165], [0.182, 1.6, -0.208], [0.18, 1.4, -0.222], [0.172, 1.2, -0.226]]],
  [CHEST, [[-0.15, 1.808, -0.178], [-0.168, 1.6, -0.218], [-0.165, 1.38, -0.232], [-0.156, 1.14, -0.236]]],
];
export const POLE = 61, WORKS = [[-0.723, 1.01, 0.024, ARM(-1).hand]];
export const BEHIND = [[0, 1.5, -0.17], [0, 1.27, -0.2], [0, 1.05, -0.21], [0, 0.83, -0.22]];

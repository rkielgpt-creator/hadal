// Her lap: the jaw that lies under the apron. Pleated like good cloth, and it is not cloth
import { Group, JAW, N, abs, clamp, limb, mixIn, noise, sin, smooth } from './_rig.mjs';
import { make } from '../../mesh.mjs';
import { GUM, HIDE, lower, pleats } from './_maw.mjs';
import { lips } from './_lips.mjs';

const SKIN = HIDE({ look(t, x, y, z) {
  // between the pleats it is as pale as the inside of a shell, and further back it is a fish's belly
  const g = pleats(x, y, z), n = noise(x * 18, y * 18, z * 18, 51);
  mixIn(t, [0.42, 0.3, 0.3], smooth(0.62, 0.95, g) * 0.75, 0.24);
  mixIn(t, [0.17, 0.155, 0.17], (1 - g) * 0.35, 0.3);
  mixIn(t, [0.36, 0.34, 0.33], clamp(-t.n[1]) * 0.35 * smooth(-0.1, 0.5, n) * smooth(0.2, -0.1, z), 0.3);
} });
const under = [[N.low, 0], [N.low, 1]];
export default () => {
  // a tongue, broad and rough, with a furrow down it, and a root as thick as a thigh
  const T = GUM({ c: [0.27, 0.115, 0.125], look(t, x, y, z) {
    mixIn(t, [0.47, 0.33, 0.31], 0.55 * clamp(t.n[1]) * smooth(0.1, 0.45, noise(x * 85, y * 85, z * 85, 5)), 0.2);
    // under it: pale, with two veins as blue as a drowned man's
    const u = smooth(0.1, -0.5, t.n[1]);
    mixIn(t, [0.4, 0.2, 0.2], 0.8 * u, 0.18);
    mixIn(t, [0.14, 0.06, 0.14], 0.8 * u * smooth(0.014, 0.004, abs(abs(x) - 0.03 - 0.012 * sin(z * 21))), 0.18);
  } });
  const L = [lower(SKIN, 1, { bone: under }), lower(GUM(), -1, { bone: N.low, k: 0.0012 }), ...lips(JAW, N.low, 0.021, -1, 8)];
  L.push(limb([0, 0.43, -0.16], [0, 0.445, 0.37], [[0, 0.17, 0.09], [0.35, 0.155, 0.066], [0.65, 0.125, 0.048], [0.88, 0.075, 0.034], [1, 0.036, 0.02]], { paint: T, bone: [[N.low, 0], [N.tongue1, 0.25], [N.tongue2, 0.6], [N.tongue3, 0.94]], k: 0.014, bump: (x, y, z) => -0.016 * smooth(0.034, 0, abs(x + 0.01 * sin(z * 14))) + 0.004 * noise(x * 40, y * 40, z * 40, 6), amp: 0.02 }));
  return make(new Group(L, { k: 0.004 }), { h: 0.0072, tris: 3000, tris2: 500, name: 'widow, lap', edge: 0.055, hue: 0 });
};

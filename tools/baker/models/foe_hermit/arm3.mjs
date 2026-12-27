// The fourth arm is simply the oldest: blotched like the back of a trout, bruised wherever it has touched anything.
import { part } from './arm.mjs';
import { smooth, mixc, n3, V } from './frame.mjs';
import { spot } from '../../matter.mjs';
export { fine } from './arm.mjs';
export default () => part(3, {
  spots: 0.75, skin: { tone: [0.67, 0.6, 0.5], wrinkles: 1 },
  look(t, x, y, z, f, s, { g, m }) {
    const b = n3(x * 6.5, y * 5, z * 6.5, 231) + 0.25 * m, q = spot(x * 15, y * 15, z * 15, 232) + 0.1 * g;
    mixc(t, [0.6, 0.53, 0.28], smooth(0.22, 0.36, b) * 0.4); mixc(t, [0.33, 0.2, 0.32], smooth(0.32, 0.55, b) * 0.62); // bruises, yellow at the rim
    mixc(t, [0.43, 0.29, 0.18], smooth(0.34, 0.24, q) * smooth(-0.25, 0.2, n3(x * 4, y * 4, z * 4, 233)) * 0.68);
  },
});

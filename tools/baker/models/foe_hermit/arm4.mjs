// The fifth arm belonged to a sailor before there was any talk of vows: a line of small waves goes round it, gone blue and blurred.
import { part, places, round } from './arm.mjs';
import { smooth, mixc, n3, V } from './frame.mjs';
const { sin, cos, abs, max, min, floor, hypot, PI } = Math, P = places(4);
// one little wave after another, each with a curl that falls forward
const wave = (u, v, L) => { const q = u / L, x = q - floor(q), h = L * 0.52 * (x < 0.68 ? (x / 0.68) ** 1.7 : 1 - ((x - 0.68) / 0.32) ** 0.6 * 0.98), curl = abs(hypot((x - 0.8) * L, v - L * 0.36) - L * 0.12); return min(abs(v - h) * 0.8, x > 0.66 && v > L * 0.24 ? curl : 1); };
export { fine } from './arm.mjs';
export default () => part(4, {
  look(t, x, y, z, f, s, { g, m }) {
    const w = f - 0.71; if (abs(w) > 0.1) return;
    const [a] = round(P, x, y, z), u = a * 0.0525, n = 0.0016 * n3(x * 60, y * 60, z * 60, 241), L = (2 * PI * 0.0525) / 8;
    const d = min(wave(u + n, -w + n, L), wave(u + L * 0.45, -w - 0.034 + n, L), abs(w + 0.052 + n) - 0.0006, abs(w - 0.0135 + n) - 0.0004);
    mixc(t, [0.12, 0.19, 0.25], smooth(0.0052, 0.0014, d) * (0.72 + 0.2 * m)); mixc(t, [0.33, 0.39, 0.42], smooth(0.011, 0.003, d) * 0.35); // the ink has crept
  },
});

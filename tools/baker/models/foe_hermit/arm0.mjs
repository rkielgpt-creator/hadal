// The first arm, his left in front. For years the bell rope went round this wrist, so that he would wake if somebody rang: it has burnt a bracelet into the skin.
import { part, places, round } from './arm.mjs';
import { smooth, mixc, n3, V } from './frame.mjs';
const { sin, abs } = Math, P = places(0), AT = P.Lf - 0.075;
const band = (f, a) => { const d = f - AT - 0.006 * sin(a * 2 + 1) - 0.003 * n3(a * 2, 1, 1, 201); return [d, abs(d + 0.011) < abs(d - 0.017) ? d + 0.011 : d - 0.017]; };
export { fine } from './arm.mjs';
export default () => part(0, {
  fine(x, y, z, f) { if (abs(f - AT) > 0.07) return 0; const [a] = round(P, x, y, z), [d, e] = band(f, a); return -0.0042 * smooth(0.0125, 0.006, abs(e)) + 0.0014 * smooth(0.012, 0.005, abs(e)) * sin((a * 0.055 + e * 1.3) * 420) + 0.0022 * smooth(0.012, 0.02, abs(d)) * smooth(0.045, 0.024, abs(d)); },
  look(t, x, y, z, f, s, { g, m }) {
    if (abs(f - AT) > 0.1) return;
    const [a] = round(P, x, y, z), [d, e] = band(f, a), k = smooth(0.013, 0.007, abs(e) + 0.003 * m);
    mixc(t, [0.62, 0.3, 0.28], smooth(0.075, 0.02, abs(d) + 0.01 * m) * 0.6, 0.35);
    mixc(t, [0.3, 0.075, 0.07], k * 0.88, 0.24);
    mixc(t, [0.68, 0.52, 0.32], k * smooth(0.2, 0.5, n3(x * 80, y * 80, z * 80, 202)) * 0.7, 0.4); // crusts
    mixc(t, [0.13, 0.05, 0.045], k * smooth(0.4, 0.95, sin((a * 0.055 + e * 1.3) * 420)) * 0.6);
  },
});

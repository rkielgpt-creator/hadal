import { sheet } from '../../mesh.mjs';
import { settle, hangs, outline, TAU } from './frame.mjs';
const f = (u, v) => { const a = u * TAU, y = 2.56 - 1.95 * v, r = outline(y) * (1 + 0.04 * Math.sin(a * 24) * v); return [Math.sin(a) * r, y, Math.cos(a) * r]; };
export default () => settle(sheet(96, 30, f, (u, v) => ({ c: v > 0.95 ? [0.8, 0.3, 0.4] : [0.15, 0.08, 0.2 + 0.2 * (Math.floor(u * 12) & 1)], rough: 0.5, lay: 33, scl: 6, bones: hangs(f(u, v)) }), 0.012));

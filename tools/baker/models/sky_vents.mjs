// The horizon of the Foundry of Black Smokers: the great works, where the largest bell of all hangs over the pit it was cast in, among kilns and chimneys as high as the
// sea; and all round, the ridge of smokers that heats them, with the frames of the bells that are done standing off into the smoke.
import { TAU, clamp, hash, lerp, noise, smooth } from '../sdf.mjs';
import { Ring, crag, mix, plume, seabell, shade, stack } from './_sky.mjs';
const { sin, cos, abs, max, min, sqrt } = Math;
const IRON = [0.17, 0.15, 0.16], BRICK = [0.24, 0.17, 0.14], SLAG = [0.16, 0.14, 0.15], BRONZE = [0.42, 0.32, 0.18], FIRE = [1, 0.34, 0.06], HOT = [1, 0.62, 0.2], SMOKE = [0.12, 0.1, 0.11];
const iron = (s = 1, c = IRON) => shade(c, s);

// a kiln like a bottle, with its mouth towards us
function kiln(R, a, D, y, h, s) {
  R.at(a, D, y);
  const w = h * 0.42;
  stack(R, [[0, w], [h * 0.16, w * 0.97], [h * 0.34, w * 0.8], [h * 0.52, w * 0.52], [h * 0.66, w * 0.34], [h * 0.97, w * 0.27], [h, w * 0.33]], BRICK, { s, sides: 12, glow: 0.8 });
  for (const v of [0.17, 0.35]) R.turned([[0, 0.01], [0.01, 0.35], [0.7, 0.35], [0.71, 0.01]].map(([u, r]) => [h * v + u, w * lerp(0.98, 0.8, (v - 0.17) / 0.18) + r]), 12, iron(s));
  const z = -w * 0.99;
  R.board([[-w * 0.36, 0], [w * 0.36, 0], [w * 0.36, h * 0.15], [w * 0.2, h * 0.23], [-w * 0.2, h * 0.23], [-w * 0.36, h * 0.15]], iron(s + 2), { z: z - 0.5, d: 1.4 });
  R.pane(0, 0, w * 0.5, h * 0.19, FIRE, { z: z - 0.6, glow: 1, code: 0.05 + 0.02 * (s % 5), tip: 0.45 });
  R.pane(0, 0, w * 0.3, h * 0.12, HOT, { z: z - 0.7, glow: 1, code: 0.05 + 0.02 * (s % 5), tip: 0.45 });
  // light out of its joints
  for (let i = 0; i < 9; i++) { const f = (hash(i, s, 1) - 0.5) * 1.7, v = 0.2 + 0.24 * hash(i, s, 2), r = w * lerp(0.95, 0.66, (v - 0.16) / 0.3) + 0.12, u = 0.05 + 0.1 * hash(i, s, 3); R.put([[f - u, v], [f + u, v], [f + u, v + 0.008], [f - u, v + 0.008]].map(([g, k]) => [[sin(g) * r, k * h, -cos(g) * r], [sin(g), 0, -cos(g)]]), [[0, 1, 2], [0, 2, 3]], () => ({ c: FIRE, glow: 0.8, code: 0.12 })); }
}
// a chimney, hooped, and what comes out of it
function chimney(R, a, D, h, s, { smoke = true, y = -2 } = {}) {
  R.at(a, D, y);
  const w = 1.5 + h * 0.028;
  stack(R, [[0, w * 1.5], [h * 0.07, w * 1.45], [h * 0.09, w * 1.12], [h * 0.5, w * 0.94], [h * 0.93, w * 0.8], [h * 0.94, w * 1.02], [h, w * 1.06]], hash(s, 1, 9) < 0.5 ? BRICK : IRON, { s, sides: 9, glow: 0.45 });
  for (let i = 1; i < 6; i++) R.turned([[0, 0.02], [0, 0.22], [0.5, 0.22], [0.5, 0.02]].map(([u, r]) => [h * i * 0.155 + u, w * lerp(1.1, 0.82, i / 6) + r]), 9, iron(s + i));
  for (const q of [-1, 1]) R.rope([q * w * 0.8, h * 0.72, 0], [q * h * 0.32, 0, 0], 0.12, iron(3));
  if (smoke) plume(R, [0, h - 1, 0], w * 0.95, w * 4.6, SMOKE, { h: 30, drift: 20, s, fire: 0.7 });
}
// a jib of lattice work from a mast: h high, l long
function crane(R, a, D, h, l, s) {
  R.at(a, D, -1);
  const k = Math.sign(l), L = abs(l), tip = [l, h * 1.06, 0];
  for (const x of [-1.6, 1.6]) R.pole([x, 0, 0], [x * 0.7, h * 0.92, 0], 0.36, 0.3, iron(s));
  for (let i = 0; i < 6; i++) R.pole([i & 1 ? 1.5 : -1.5, (h * 0.9 * i) / 6, -0.2], [i & 1 ? -1.4 : 1.4, (h * 0.9 * (i + 1)) / 6, -0.2], 0.17, 0.17, iron(s + 1));
  for (const u of [0, 2.2]) R.pole([-k * L * 0.28, h * 0.92 + u, 0], [l, h * 1.04 + u * 0.35, 0], 0.27, 0.22, iron(s + 2));
  for (let i = 0; i < 9; i++) { const u = i / 9, v = (i + 1) / 9, P = (q, up) => [lerp(-k * L * 0.28, l, q), lerp(h * 0.92, h * 1.04, q) + up * lerp(2.2, 0.77, q), -0.2]; R.pole(P(u, i & 1), P(v, i & 1 ? 0 : 1), 0.13, 0.13, iron(s + 3)); }
  R.rope([0, h * 1.32, 0], tip, 0.12, iron(4)), R.rope([0, h * 1.32, 0], [-k * L * 0.28, h * 0.95, 0], 0.12, iron(4)), R.pole([0, h * 0.9, 0], [0, h * 1.33, 0], 0.3, 0.2, iron(s));
  R.box([-k * L * 0.26, h * 0.8, 0], [1.6, 2.6, 1.2], iron(s + 5));
  return tip;
}
// the largest bell there is, still hot at its lip, in a frame of girders over the pit
function great(R, a, D, y) {
  R.at(a, D, y);
  const H = 39, W = 17, B = 1.95;
  for (const s of [-1, 1]) {
    for (const x of [W, W + 5.4]) R.pole([s * (x + 1.6), -4, 0], [s * x, H, 0], 0.78, 0.62, iron(1), 4);
    for (let i = 0; i < 7; i++) { const u = (H * i) / 7, v = (H * (i + 1)) / 7, p = i & 1; R.pole([s * (W + (p ? 5.6 : 0.4)), u, -0.4], [s * (W + (p ? 0.4 : 5.6)), v, -0.4], 0.3, 0.3, iron(2)); R.pole([s * W, v, 0], [s * (W + 5.5), v, 0], 0.26, 0.26, iron(3)); }
    R.pole([s * (W + 5), H - 9, 0], [s * 5, H + 0.6, 0], 0.4, 0.4, iron(4));
  }
  for (const u of [0, 3.6]) R.pole([-W - 6.5, H + u, 0], [W + 6.5, H + u, 0], 0.62, 0.62, iron(5), 4);
  for (let i = 0; i < 12; i++) R.pole([lerp(-W - 6, W + 6, i / 12), H + (i & 1 ? 0 : 3.6), -0.3], [lerp(-W - 6, W + 6, (i + 1) / 12), H + (i & 1 ? 3.6 : 0), -0.3], 0.24, 0.24, iron(6));
  for (const x of [-3.2, 0, 3.2]) R.rope([x, H, 0], [x * 0.35, H - 7.5, 0], 0.3, iron(7));
  const prof = [[0, 9.6], [0.7, 9.7], [1.7, 9], [3.4, 7.4], [6, 6.1], [9.4, 5.3], [12.6, 4.8], [14.6, 3.6], [15.6, 1.4], [16.6, 1]], foot = H - 7.8 - 16.6 * (B / 1.95);
  R.turned(prof, 18, (p, n, i) => {
    const v = (p[1] - foot) / 16, h = clamp(1.15 - v * 3.4 + 0.3 * noise(p[0] * 0.5, p[1] * 0.5, p[2] * 0.5, 3));
    return { c: mix(mix(BRONZE, BRONZE.map(k => k * 0.55), 0.5 + 0.5 * noise(p[0] * 0.3, p[1] * 0.25, p[2] * 0.3, 7)), mix(FIRE, HOT, clamp(h * 1.6 - 0.8)), h), glow: 0.95 * h, code: 0.02 };
  }, [0, foot, 0]);
  // the bands round it
  for (const [u, r] of [[4.6, 6.75], [11.4, 5.05]]) R.turned([[0, 0.01], [0.1, 0.32], [0.9, 0.32], [1, 0.01]].map(([p, q]) => [u + p, r + q]), 18, p => ({ c: BRONZE.map(v => v * 1.15) }), [0, foot, 0]);
  // the pit under it, and the light that comes up out of it
  R.net(16, 1, (p, q) => { const f = (p / 16) * TAU, r = q ? 13.5 : 11.5; return [[sin(f) * r, q ? -1 : 2.2, cos(f) * r], [sin(f), 0.6, cos(f)]]; }, iron(8, BRICK));
  R.net(12, 2, (p, q) => { const x = (p / 12) * 2 - 1; return [[x * 11, 2 + [0, 1.6, 4.2][q] * sqrt(1 - x * x * 0.92) * (1 + 0.3 * noise(p * 0.8, q, 1, 3)), -1], [0, 0, -1]]; }, (p, n, i) => ({ c: i < 26 ? HOT : FIRE, glow: [1, 0.55, 0.04][(i / 13) | 0], code: 0.03 + 0.01 * (i % 4) }));
}

const M = {};
M.sky_vents = () => {
  const R = new Ring(), rock = shade(SLAG, 2);
  const ridge = (a, k = 0) => 5 + 5 * noise(a * 0.055, 2 + k, 1, 7) + 3 * noise(a * 0.16, 5 + k, 2, 8) + 1.2 * noise(a * 0.5, 1 + k, 3, 9);
  // two ridges of slag all round, the near one lower before the works
  R.land(0, 360, 120, 2, (a, v) => [lerp(214, 238, v), v === 0 ? -8 : lerp(1, 6 + ridge(a > 180 ? a - 360 : a, 9) * 1.15, v)], rock);
  R.land(-30, 34, 44, 2, (a, v) => [lerp(140, 166, v), v === 0 ? -7 : lerp(-2, 3.4 + 1.1 * noise(a * 0.3, 4, 1, 5), v)], rock);
  R.land(56, 300, 110, 2, (a, v) => [lerp(166, 190, v), v === 0 ? -8 : lerp(0, max(0.5, ridge(a) * smooth(54, 78, a) * smooth(304, 276, a)), v)], rock);
  great(R, 1, 176, 1);
  for (const [a, D, h, s] of [[-13.5, 168, 25, 3], [-19.5, 176, 21, 4], [14, 166, 22, 5], [20.5, 174, 27, 6], [27.5, 186, 20, 7]]) kiln(R, a, D, 1, h, s);
  for (const [a, D, h, s, smoke] of [[-9.4, 190, 41, 1, 1], [-16.6, 194, 46, 2, 1], [-23, 184, 33, 3, 1], [-27.5, 200, 47, 4, 0], [10.6, 192, 47, 5, 1], [17.5, 196, 38, 6, 0], [24.5, 200, 48, 7, 1], [32, 190, 35, 8, 1], [-34, 214, 40, 9, 1], [39, 212, 44, 10, 0]]) chimney(R, a, D, h, s, { smoke: !!smoke });
  // sheds with their lights on, and the launder that carries the metal between them
  let i = 0;
  for (let a = -32; a < 36; a += 2.3) { i++; if (abs(a - 1) < 7) continue; const h = 4 + 5 * hash(i, 1, 3), w = 3 + 2.4 * hash(i, 2, 3); R.at(a + hash(i, 3, 3), 158 + 14 * hash(i, 4, 3), 1.5); R.board([[-w, 0], [w, 0], [w, h], [-w * 0.1, h * 1.34], [-w * 0.1, h], [-w, h * 1.34]].map(([x, y]) => [x, y]), iron(i, SLAG), { d: 6 }); for (let k = 0; k < 4; k++) if (hash(i, k, 5) < 0.5) R.pane((k - 1.5) * w * 0.46, h * (k & 1 ? 0.2 : 0.55), 0.7, 1.1, hash(i, k, 6) < 0.6 ? FIRE : HOT, { glow: 0.9, code: 0.04 + 0.14 * hash(i, k, 7), tip: 0.1 }); }
  for (const s of [-1, 1]) {
    // it runs down on trestles from a kiln to the pit
    const P = [s * 40, 15, -6], Q = [s * 11.5, 5, -4];
    R.at(1, 172, 1);
    R.pole(P, Q, 0.62, 0.62, iron(3), 4);
    R.rope([P[0], P[1] + 0.8, P[2] - 0.3], [Q[0], Q[1] + 0.8, Q[2] - 0.3], 0.26, () => ({ c: HOT, glow: 1, code: 0.06 }));
    R.rope([Q[0], Q[1] + 0.8, Q[2] - 0.3], [Q[0] - s * 0.8, 1, Q[2] - 0.3], 0.3, () => ({ c: HOT, glow: 1, code: 0.06 }));
    for (let k = 0; k < 4; k++) { const u = (k + 0.4) / 4, x = lerp(P[0], Q[0], u), y = lerp(P[1], Q[1], u); for (const w of [-1.4, 1.4]) R.pole([x + w * (y / 9), -2, P[2]], [x, y, P[2]], 0.24, 0.22, iron(k)); }
  }
  crane(R, -6.2, 162, 27, 13, 2);
  crane(R, 8.8, 160, 22, -11, 5);
  crane(R, 35.5, 182, 25, 15, 8);
  // the smokers on the ridge: they burn at their heads, and down their cracks
  const smoker = (a, D, h, s, y = 0) => { R.at(a, D, y - 3); const hot = (v, k) => { const g = clamp(smooth(0.82, 1, v) * 0.9 + (hash(k, s, 21) > 0.84 ? 0.55 * smooth(0.95, 0.2, v) : 0)); return { glow: g, code: 0.02 + 0.03 * (s % 6), ...(g > 0.02 ? { c: mix(SLAG, FIRE, g) } : {}) }; }; crag(R, h, h * 0.3, SLAG, { s, top: 0.3, rows: 8, sides: 7, rough: 0.34, look: hot }); if (hash(s, 5, 3) < 0.75) crag(R, h * 0.6, h * 0.2, SLAG, { s: s + 40, top: 0.35, rows: 5, sides: 6, x: h * 0.17 * (s % 2 ? 1 : -1), look: hot }); if (hash(s, 7, 3) < 0.6) plume(R, [0, h - 4, 0], h * 0.05, h * 0.26, SMOKE, { h: 34, drift: 16, s, fire: 1 }); };
  i = 0;
  for (let a = 46; a < 322; a += 7.5) { i++; const k = hash(i, 1, 13); if (k < 0.18) continue; smoker(a + 5 * hash(i, 2, 13), 172 + 46 * hash(i, 3, 13), lerp(14, 36, hash(i, 4, 13) ** 1.6), i, 2); }
  // a mountain of slag that is still being poured, with the metal running down it
  R.at(136, 232, -4);
  const side = (f, v) => 47 * (1 - v) ** 1.35 + 4.4 + (1 - v * 0.8) * (3.4 * noise(sin(f) * 2.2, v * 3, cos(f) * 2.2, 5) + 2 * abs(noise(sin(f) * 5, v * 1.5, cos(f) * 5, 6))), on = (f, v, up) => [sin(f) * (side(f, v) + up), 35 * v, -cos(f) * (side(f, v) + up)];
  R.net(34, 9, (p, q) => { const f = (p / 34) * TAU; return [on(f, q / 9, 0), [sin(f), 0.75, -cos(f)]]; }, (p, n, i) => { const v = p[1] / 35, h = smooth(0.88, 1, v); return { c: mix(SLAG.map(k => k * (0.75 + 0.5 * hash(i, 4, 5))), FIRE, h), glow: h, ao: 0.55 + 0.45 * v, code: 0.09 }; });
  // rivers: from where they rise, how far they come, how they wind
  const river = (f0, v0, v1, w, s, bend = 0.5) => R.net(1, 16, (p, q) => { const v = lerp(v0, v1, q / 16), k = q / 16, f = f0 + bend * (noise(s, v * 3.4, 1, 3) - noise(s, v0 * 3.4, 1, 3)), r = side(f, v), W = (w * (0.5 + 0.9 * k) * (q === 16 ? 0.25 : 1) * (1 + 0.5 * noise(s, v * 11, 2, 4))) / r; return [on(f + (p ? W : -W), v, 3.2), [sin(f), 0.75, -cos(f)]]; }, (p, n, i) => { const k = ((i / 2) | 0) / 16; return { c: mix(HOT, [1, 0.2, 0.03], smooth(0.1, 0.85, k)), glow: lerp(1, 0.3, k), code: 0.02 + 0.05 * (s % 3) }; });
  river(-0.02, 0.985, 0.16, 0.62, 1, 0.9), river(-0.62, 0.96, 0.44, 0.45, 2, 0.8), river(0.55, 0.97, 0.3, 0.5, 3, 0.9), river(0.16, 0.6, 0.24, 0.34, 4, 1.2), river(-0.24, 0.72, 0.4, 0.3, 5, 1.2);
  plume(R, [0, 33, 0], 4.4, 13, SMOKE, { h: 38, drift: 30, s: 3, fire: 1 });
  // a viaduct for the ore, and three tubs on it with a lamp each
  for (let k = 0; k < 14; k++) { const a = 196 + k * 3.9, D = 158, w = (3.9 / 360) * TAU * D; R.at(a, D, -3); for (const s of [-1, 1]) R.pole([s * 1.9, 0, 0], [s * 0.7, 14, 0], 0.34, 0.28, iron(k)); R.pole([-1.5, 5, 0], [1.1, 10, 0], 0.18, 0.18, iron(k + 2)); if (k < 13) { R.pole([0, 14.2, 0], [w, 14.2, 0], 0.4, 0.4, iron(k + 3), 4); R.rope([0, 13.6, 0], [w, 13.6, 0], 0.16, iron(4), -1.5, 4); } if ([5, 6, 7].includes(k)) { R.board([[-2, 15], [2, 15], [2.7, 17.4], [-2.7, 17.4]], iron(k + 6), { z: -1.4, d: 2.6 }); if (k === 7) R.pane(3.2, 15.6, 0.8, 1, HOT, { glow: 1, code: 0.05 }); else R.board([[-2.2, 17.4], [2.2, 17.4], [0.4, 18.8]], () => ({ c: FIRE, glow: 0.7, code: 0.08 }), { z: -1 }); } }
  // the bells that are done
  for (const [a, D, s] of [[52, 226, 1], [84, 186, 2], [168, 206, 3], [258, 196, 4], [286, 222, 5], [330, 206, 6]]) { R.at(a, D, 0); seabell(R, [0.19, 0.17, 0.17], BRONZE, { s, bell: 1.1 }); }
  const m = R.mesh();
  console.log(`  sky_vents: ${m.idx.length / 3} triangles, ${m.lay.length} vertices`);
  return m;
};
export default () => Object.fromEntries(Object.entries(M).map(([k, f]) => [k, f()]));

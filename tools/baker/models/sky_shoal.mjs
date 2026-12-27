// The horizon of the Shoal of the First Fathom: the Sounding Stair with its great arches between two of the hooded ones, sea stacks and wrecks, the leviathan's ribs,
// and behind the first beacon the cliff above the old harbour, which goes up through the sea. A cut rope hangs down there.
import { TAU, clamp, hash, lerp, noise, smooth } from '../sdf.mjs';
import { Ring, arch, boat, colossus, crag, mix, seabell, shade, stack, upturned, wreck } from './_sky.mjs';
const { sin, cos, abs, max, min, sqrt, PI } = Math;
const STONE = [0.4, 0.45, 0.42], ROCK = [0.22, 0.27, 0.27], WOOD = [0.25, 0.21, 0.17], BONE = [0.6, 0.6, 0.52], BRONZE = [0.42, 0.36, 0.2], TEAL = [0.3, 1, 0.82], WEED = [0.3, 0.3, 0.1];

// a wheel of stone tracery, open between its spokes
function wheel(R, x, y, r, n, look, z = 0) {
  const ring = (a, b) => R.net(n * 2, 1, (p, q) => { const f = (p / (n * 2)) * TAU, k = q ? b : a; return [[x + sin(f) * k, y + cos(f) * k, z], [0, 0, -1]]; }, look);
  ring(r * 0.82, r), ring(r * 0.2, r * 0.36);
  for (let i = 0; i < n; i++) { const f = ((i + 0.5) / n) * TAU, s = [cos(f), -sin(f)], P = (k, w) => [[x + sin(f) * r * k + s[0] * w, y + cos(f) * r * k + s[1] * w, z], [0, 0, -1]]; R.put([P(0.3, -0.05 * r), P(0.3, 0.05 * r), P(0.84, 0.07 * r), P(0.84, -0.07 * r)], [[0, 1, 2], [0, 2, 3]], look); }
}
// a pillar with a spike on it
function pinnacle(R, x, h, w, s, z = 0, y = 0) {
  R.turned([[0, w * 1.35], [h * 0.05, w * 1.3], [h * 0.07, w], [h * 0.66, w * 0.92], [h * 0.67, w * 1.3], [h * 0.71, w * 1.3], [h * 0.73, w * 0.8], [h, 0.05]], 6, shade(STONE, s), [x, y, z]);
}
// giant kelp far off, that stands up to the sea
function weed(R, x, z, s, h = 45) {
  const at = v => [x + 1.6 * noise(v * 2.4, s, 1, 3), h * v, z], put = (l, k) => (p, n) => ({ c: l.map(c => c * k), ao: 0.8, sway: clamp(p[1] / 44) * 0.9 });
  R.net(1, 7, (p, q) => { const a = at(q / 7); return [[a[0] + (p ? 0.3 : -0.3), a[1], a[2]], [0, 0.2, -1]]; }, put(WEED, 0.7));
  for (let i = 0; i < 9; i++) { const v = 0.16 + 0.09 * i, [a, b] = at(v), m = i & 1 ? 1 : -1, l = 4.6 * (0.7 + 0.6 * hash(i, s, 3)), d = 0.2 + 0.5 * hash(i, s, 4); R.put([[a, b], [a + m * l * 0.45, b + l * 0.16], [a + m * l, b - l * d], [a + m * l * 0.4, b - l * 0.12]].map(([u, w]) => [[u, w, z - 0.2], [0, 0.4, -1]]), [[0, 1, 2], [0, 2, 3]], put(WEED, 0.85 + 0.5 * hash(i, s, 5))); }
}

const M = {};
M.sky_shoal = () => {
  const R = new Ring(), rock = shade(ROCK, 2), stone = (s = 1) => shade(STONE, s), wood = (s = 1) => shade(WOOD, s);
  const ridge = (a, k = 0) => 3 + 3.4 * noise(a * 0.06, 2 + k, 1, 7) + 1.6 * noise(a * 0.2, 5 + k, 2, 8) + 0.8 * noise(a * 0.55, 1 + k, 3, 9);
  R.land(0, 360, 120, 2, (a, v) => [lerp(196, 224, v), v === 0 ? -8 : lerp(0, 1.5 + ridge(a > 180 ? a - 360 : a, 9), v)], rock);
  R.land(-30, 30, 46, 3, (a, v) => [lerp(140, 178, v), v === 0 ? -8 : lerp(-2, 5.4 * smooth(30, 12, abs(a)) + 1.2 * noise(a * 0.3, v * 3, 1, 5), v)], rock);

  // ── the Sounding Stair
  R.at(0, 184, 4);
  const top = 9;
  for (let i = 0; i < 9; i++) { const w = lerp(17, 8.4, i / 8); R.board([[-w, 0], [w, 0], [w, i + 1], [-w, i + 1]], (p, n, k) => ({ c: STONE.map(c => c * (0.55 + 0.45 * (p[1] / (i + 1)) ** 2) * (0.9 + 0.2 * hash(i, 1, 2))), ao: 0.4 + 0.6 * (p[1] / top) }), { z: -26 + i * 2 }); }
  R.board([[-34, -4], [34, -4], [34, top - 0.6], [35, top - 0.6], [35, top], [-35, top], [-35, top - 0.6], [-34, top - 0.6]], stone(3), { z: -6, d: 3 });
  for (let i = -4; i <= 4; i++) if (abs(i) > 1) R.board([[i * 7.4 - 2.2, -4], [i * 7.4 + 2.2, -4], [i * 7.4 + 2.2, 4], [i * 7.4 + 1.3, 5.9], [i * 7.4, 6.8], [i * 7.4 - 1.3, 5.9], [i * 7.4 - 2.2, 4]], () => ({ c: STONE.map(c => c * 0.3), ao: 0.4 }), { z: -6.3 });
  for (const m of [-1, 1]) for (let i = 0; i < 5; i++) { const x = m * lerp(18.4, 9.6, i / 4), y = i * 2, z = -26 + i * 4; R.box([x, y - 3, z], [0.8, 5.4, 0.8], stone(i)); R.pane(x, y + 2.6, 0.9, 1.9, TEAL, { z: z - 0.9, tip: 0.8, code: 0.03 + 0.03 * i }); }
  // the arches, the tall one in the middle, and the ones that stand behind
  for (const [x, w, h, t, s] of [[-24.6, 6, 14, 1.5, 4], [24.6, 6, 14, 1.5, 5], [-14.2, 7, 19, 1.7, 2], [14.2, 7, 19, 1.7, 3], [0, 10.5, 25, 2.1, 1]]) arch(R, w, h, t, STONE, { x, y: top, s, d: 3 });
  for (const [x, h, s] of [[-19.4, 21, 1], [19.4, 21, 2], [-8.4, 29, 3], [8.4, 29, 4], [-29.4, 16, 5], [29.4, 16, 6]]) pinnacle(R, x, h, 1.25, s, 1, top);
  wheel(R, 0, top + 30.6, 3.7, 8, stone(7), 0), wheel(R, -14.2, top + 23.5, 2.5, 6, stone(8), 0), wheel(R, 14.2, top + 23.5, 2.5, 6, stone(9), 0);
  for (const [x, w, h, s] of [[-19, 9, 22, 6], [19, 9, 22, 7], [-7.5, 9, 25, 8], [7.5, 9, 25, 9]]) arch(R, w, h, 1.6, STONE.map(c => c * 0.8), { x, y: top, z: 24, s, d: 2 });
  // the big bell, and the chain that it hangs on, down from the sea
  R.turned([[0, 4.3], [0.4, 4.35], [1, 3.8], [2.4, 3], [5, 2.55], [6.6, 2], [7.4, 0.8], [8.4, 0.5]], 14, (p, n, i) => ({ c: BRONZE.map(c => c * (0.75 + 0.5 * hash(i, 3, 3))), ao: 0.9 }), [0, top + 7, 1.5]);
  for (let i = 0; i < 11; i++) { const y = top + 15 + i * 2, w = i & 1 ? 0.22 : 0.72; R.board([[-w, 0], [w, 0], [w * 1.2, 1.2], [w, 2.5], [-w, 2.5], [-w * 1.2, 1.2]].map(([a, b]) => [a, y + b]), shade([0.2, 0.2, 0.18], i), { z: 1.5 - (i & 1) * 0.2 }); }
  // and the two who stand by it with their lights
  for (const m of [-1, 1]) { R.at(m * 16.2, 172, 1, { turn: m * -9 }); R.box([0, -4, 1], [7, 5.4, 6], stone(11)); R.at(m * 16.2, 172, 2.2, { turn: m * -9 }); colossus(R, 33, STONE, TEAL, { s: 3 + m }); }
  for (const [a, D, h, s] of [[-7.6, 150, 9, 6], [7.9, 148, 9, 7], [-24.5, 160, 12, 8], [27, 164, 12, 9]]) { R.at(a, D, 0, { turn: a * -0.8 }); colossus(R, h, STONE, TEAL, { s }); }

  // ── sea stacks. Some go up through the sea
  for (const [a, D, h, w, s, t] of [[37, 176, 31, 13, 1, 0.42], [41.5, 188, 19, 10, 2, 0.4], [47, 204, 52, 20, 3, 0.62], [57, 198, 24, 12, 4, 0.4], [94, 204, 52, 24, 5, 0.6], [112, 196, 30, 13, 6, 0.4], [122, 208, 22, 12, 7, 0.45], [292, 178, 27, 12, 8, 0.4], [297, 192, 52, 19, 9, 0.6], [306, 202, 34, 15, 10, 0.42], [317, 188, 20, 10, 11, 0.4], [326, 206, 40, 15, 12, 0.35], [254, 204, 25, 14, 13, 0.45]]) { R.at(a, D, -3); crag(R, h, w, ROCK, { s, top: t, rows: 7, sides: 8, rough: 0.34 }); }
  // two that lean together: a natural arch
  R.at(103, 184, -3);
  crag(R, 25, 13, ROCK, { s: 21, top: 0.55, rows: 6, x: -14 }), crag(R, 21, 11, ROCK, { s: 22, top: 0.6, rows: 5, x: 13 });
  R.net(5, 9, (p, q) => { const t = q / 9, f = (p / 5) * PI - PI / 2, r = lerp(4.6, 3.8, t) * (1 + 0.3 * noise(t * 6, p, 1, 4)), c = [lerp(-14, 13, t), 19 + 7.4 * sin(t * PI) - 1.4 * t]; return [[c[0], c[1] + sin(f) * r, -cos(f) * r], [0, sin(f), -cos(f)]]; }, rock);

  // ── the cliff above the old harbour. The winch-house stands on it, out of sight above the sea
  const cliff = a => 60 * smooth(134, 149, a) * smooth(238, 222, a) * (1 + 0.12 * noise(a * 0.3, 3, 1, 4));
  R.land(134, 238, 92, 8, (a, v) => { const u = v ** 0.85, crack = 4.2 * noise(a * 0.42, v * 1.4, 2, 11) + 2.2 * noise(a * 1.1, v * 2.2, 5, 12); return [lerp(196, 211, u) + crack - 5 * smooth(0.12, 0, v), v === 0 ? -8 : cliff(a) * v - 1]; }, (p, n, i) => ({ c: mix(ROCK, [0.34, 0.36, 0.3], 0.5 + 0.5 * noise(p[1] * 0.42, i * 0.002, 1, 5)).map(c => c * (0.72 + 0.5 * hash(i, 2, 7))), ao: clamp(0.35 + p[1] / 60, 0.35) }));
  // the mole, with the stump of its light
  for (let k = 0; k < 15; k++) { const a = 160 + k * 2.05; R.at(a, 172 - 10 * sin((k / 14) * PI), -3); R.board([[-3.3, 0], [3.3, 0], [3.3, 6.6 + 0.7 * hash(k, 1, 3)], [-3.3, 6.6 + 0.7 * hash(k, 2, 3)]], (p, n, i) => ({ c: [0.27, 0.29, 0.28].map(c => c * (0.7 + 0.5 * hash(k, i, 5))), ao: clamp(0.3 + p[1] * 0.1) }), { d: 5 }); }
  R.at(189.4, 171, 2);
  stack(R, [[0, 3.6], [2, 3], [11, 2.2], [11.4, 2.9], [12.2, 2.9], [12.3, 1.5], [15, 1.5], [15.2, 2.1], [17, 0.2]], [0.34, 0.36, 0.33], { s: 3, sides: 9 });
  // jetties on their piles, and the boats that lay at them
  for (const [a, D, n, s] of [[153, 176, 6, 1], [198.5, 168, 7, 2], [209, 178, 5, 3]]) { R.at(a, D, -2, { turn: s === 2 ? 24 : -14 }); for (let i = 0; i < n; i++) { const x = (i - n / 2) * 4.4; for (const z of [0, 3]) R.pole([x, 0, z], [x + 0.3 * (hash(i, s, 3) - 0.5), 8 + 3 * hash(i, s, z), z], 0.36, 0.28, wood(i)); if (i < n - 1 && hash(i, s, 8) > 0.2) R.box([x + 2.2, 7, 0], [2.4, 0.6, 1.6], wood(i + s)); } }
  for (const [a, D, l, h, lean, turn, s, masts] of [[164, 160, 15, 3.4, 22, 20, 1, 1], [177.5, 158, 19, 4, -16, -30, 2, 2], [203.5, 158, 14, 3, 26, 40, 3, 1], [216, 170, 24, 5, -12, 10, 4, 2]]) wreck(R, a, D, { l, h, lean, turn, s, masts, y: -1, c: WOOD });
  R.at(171, 154, -1); upturned(R, 11, 5, 3, WOOD, { s: 9 });
  // a hundred fathoms of rope, and somebody has cut it
  R.at(186, 178, 0);
  R.net(1, 12, (p, q) => { const v = q / 12; return [[(p ? 0.17 : -0.17) + 0.9 * sin(v * 2.2), lerp(9, 46, v), 0], [0, 0.2, -1]]; }, p => ({ c: [0.55, 0.5, 0.38], ao: 1, sway: clamp((46 - p[1]) / 44) }));
  for (const x of [-0.5, 0.05, 0.6]) R.rope([0, 9.1, 0], [x, 7.6 - abs(x), 0], 0.07, () => ({ c: [0.55, 0.5, 0.38], sway: 0.85 }));

  // ── the leviathan, on its side in the sand
  const spine = t => [lerp(-31, 24, t), 2.2 + 3.4 * sin(t * PI * 0.9), 4], bone = (p, n, i) => ({ c: BONE.map(c => c * (0.7 + 0.45 * hash(i, 4, 9))), ao: clamp(0.35 + p[1] * 0.1, 0.35) });
  R.at(273, 168, -1.5);
  for (let i = 0; i < 13; i++) { const t = (i + 0.4) / 13, [x, y, z] = spine(t), h = 17.5 * sin(0.35 + t * 2.3) * (0.86 + 0.28 * hash(i, 5, 3)), broken = hash(i, 6, 3) < 0.2 ? 0.55 : 1; for (const m of [-1, 1]) R.bow(u => { const f = u * 2.5 * (m > 0 ? broken : 1); return [x + 1.6 * u, y + h * 0.5 * (1 - cos(f)) * 1.05, z + m * h * 0.46 * sin(f) * -1]; }, u => 0.62 * (1 - 0.62 * u), 7, bone, 0.7); }
  for (let i = 0; i < 17; i++) { const [x, y, z] = spine(i / 17); R.box([x, y - 1.4, z], [1.15, 2, 1], bone); if (i % 2) R.pole([x, y, z], [x - 0.9, y + 2.7, z], 0.4, 0.12, bone); }
  R.net(8, 5, (p, q) => { const v = q / 5, f = (p / 8) * TAU, r = lerp(5.4, 1.1, v ** 0.8) * (1 + 0.12 * cos(f * 2)); return [[25 + v * 19, 3.4 + sin(f) * r * 0.78 + 0.6 * v, 2 + cos(f) * r], [0.2, sin(f), cos(f)]]; }, bone);
  R.board([[0, -1.3], [1.5, -0.6], [1.7, 0.7], [0.3, 1.5], [-1.4, 0.8], [-1.5, -0.7]].map(([x, y]) => [30 + x, 5 + y]), () => ({ c: [0.08, 0.1, 0.1], ao: 0.2 }), { z: -3.2 });

  // ── wrecks, the kelp of these waters, and the bells that hold up the sea
  wreck(R, 71, 176, { l: 40, h: 9, lean: 13, turn: 14, s: 5, masts: 3, c: WOOD });
  wreck(R, 244, 176, { l: 27, h: 7, lean: -19, turn: -20, s: 6, masts: 2, c: WOOD });
  wreck(R, 345, 188, { l: 30, h: 7, lean: 9, turn: 30, s: 7, masts: 3, c: WOOD });
  let i = 0;
  for (const [A, B, n] of [[29, 36, 5], [60, 68, 5], [79, 92, 7], [114, 132, 8], [246, 262, 7], [300, 313, 7], [329, 341, 6]]) for (let k = 0; k < n; k++) { i++; R.at(lerp(A, B, (k + 0.8 * hash(i, 1, 3)) / n), lerp(150, 200, hash(i, 2, 3)), -1); weed(R, 0, 0, i); }
  for (const [a, D, s] of [[53, 226, 1], [84, 214, 2], [129, 216, 3], [241, 218, 4], [286, 226, 5], [334, 226, 6]]) { R.at(a, D, 0); seabell(R, [0.24, 0.24, 0.22], BRONZE, { s, bell: 1 }); }
  const m = R.mesh();
  console.log(`  sky_shoal: ${m.idx.length / 3} triangles, ${m.lay.length} vertices`);
  return m;
};
export default () => Object.fromEntries(Object.entries(M).map(([k, f]) => [k, f()]));

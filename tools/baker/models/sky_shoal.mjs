// The horizon of the Shoal of the First Fathom: the Sounding Stair with its great arches between two of the hooded ones, sea stacks and wrecks, the leviathan's ribs,
// and behind the first beacon the cliff above the old harbour, which goes up through the sea. A cut rope hangs down there.
import { TAU, clamp, hash, lerp, noise, smooth } from '../sdf.mjs';
import { Ring, arch, colossus, crag, mix, seabell, shade, stack, upturned, weed, wreck } from './_sky.mjs';
const { sin, cos, abs, max, min, sqrt, PI } = Math;
const STONE = [0.4, 0.44, 0.44], ROCK = [0.2, 0.24, 0.27], WOOD = [0.24, 0.21, 0.19], BONE = [0.7, 0.74, 0.72], BRONZE = [0.42, 0.36, 0.2], TEAL = [0.3, 1, 0.82], WEED = [0.3, 0.3, 0.1];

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
// a group of sea stacks: the tall one, and what has come off it
function stacks(R, a, D, h, w, s, top = 0.4) {
  R.at(a, D, -3);
  crag(R, h, w, ROCK, { s, top, rows: 6, sides: 8, ledges: 4, rough: 0.3 });
  crag(R, h * (0.42 + 0.2 * hash(s, 1, 4)), w * 0.62, ROCK, { s: s + 30, top: 0.35, rows: 4, sides: 6, ledges: 3, rough: 0.34, x: w * (s % 2 ? 0.72 : -0.72), z: -3 });
  crag(R, h * (0.2 + 0.14 * hash(s, 2, 4)), w * 0.5, ROCK, { s: s + 60, top: 0.4, rows: 2, sides: 6, rough: 0.4, x: w * (s % 2 ? -0.75 : 0.8), z: -5 });
}
// a house of the old harbour, with its roof fallen in
function ruin(R, a, D, y, w, h, s) {
  R.at(a, D, y, { turn: 30 * (hash(s, 1, 2) - 0.5) });
  const k = hash(s, 2, 2), wall = [0.3, 0.32, 0.31], L = k < 0.4 ? [[-w, 0], [w, 0], [w, h], [0, h * 1.75], [-w, h]] : k < 0.75 ? [[-w, 0], [w, 0], [w, h * 0.6], [w * 0.4, h * 0.75], [w * 0.1, h * 1.6], [-w, h]] : [[-w, 0], [w, 0], [w, h], [w * 0.5, h * 1.35], [w * 0.2, h * 0.8], [-w * 0.6, h * 0.7], [-w, h * 0.4]];
  R.board(L, shade(wall, s), { d: 4 });
  for (const x of [-0.45, 0.4]) if (hash(s, x, 5) < 0.75) R.pane(x * w, h * 0.35, w * 0.26, h * 0.36, wall.map(c => c * 0.2), { glow: 0, tip: 0.1 });
  if (hash(s, 7, 5) < 0.5) R.box([w * 0.7, h * 0.7, 1.4], [0.5, h * 0.95, 0.5], shade(wall, s + 3));
}

const M = {};
M.sky_shoal = () => {
  const R = new Ring(), rock = shade(ROCK, 2), stone = (s = 1) => shade(STONE, s), wood = (s = 1) => shade(WOOD, s);
  const ridge = (a, k = 0) => 3 + 3.4 * noise(a * 0.06, 2 + k, 1, 7) + 1.6 * noise(a * 0.2, 5 + k, 2, 8) + 0.8 * noise(a * 0.55, 1 + k, 3, 9);
  R.land(0, 360, 90, 2, (a, v) => [lerp(196, 224, v), v === 0 ? -8 : lerp(0, 1.5 + ridge(a > 180 ? a - 360 : a, 9), v)], rock);
  R.land(-36, 36, 50, 3, (a, v) => [lerp(106, 134, v), v === 0 ? -8 : lerp(-2, 5.4 * smooth(36, 16, abs(a)) + 1.2 * noise(a * 0.3, v * 3, 1, 5), v)], rock);

  // ── the Sounding Stair
  R.mark = true;
  R.at(0, 142, 4);
  const top = 7;
  for (let i = 0; i < 9; i++) { const w = lerp(17, 8.4, i / 8), y = ((i + 1) * top) / 9; R.board([[-w, 0], [w, 0], [w, y], [-w, y]], (p, n, k) => ({ c: STONE.map(c => c * (0.55 + 0.45 * (p[1] / y) ** 2) * (0.9 + 0.2 * hash(i, 1, 2))), ao: 0.4 + 0.6 * (p[1] / top) }), { z: -26 + i * 2 }); }
  for (let i = -2; i < 3; i++) { const x = i * 14; R.board([[x - 7, -4], [x + 7, -4], [x + 7, top - 0.6], [x - 7, top - 0.6]], stone(3), { z: -6 }), R.board([[x - 7, top - 0.6], [x + 7, top - 0.6], [x + 7, top], [x - 7, top]], stone(4), { z: -7 }); }
  for (let i = -4; i <= 4; i++) if (abs(i) > 1) R.board([[i * 7.4 - 2.2, -4], [i * 7.4 + 2.2, -4], [i * 7.4 + 2.2, 4], [i * 7.4 + 1.3, 5.9], [i * 7.4, 6.8], [i * 7.4 - 1.3, 5.9], [i * 7.4 - 2.2, 4]], () => ({ c: STONE.map(c => c * 0.3), ao: 0.4 }), { z: -6.3 });
  for (const m of [-1, 1]) for (let i = 0; i < 5; i++) { const x = m * lerp(18.4, 9.6, i / 4), y = (i * top) / 4.5, z = -26 + i * 4; R.box([x, y - 3, z], [0.8, 5.4, 0.8], stone(i)); R.pane(x, y + 2.6, 0.9, 1.9, TEAL, { z: z - 0.9, tip: 0.8, code: 0.03 + 0.03 * i }); }
  // the arches, the tall one in the middle, and the ones that stand behind
  for (const [x, w, h, t, s] of [[-24.6, 6, 14, 1.5, 4], [24.6, 6, 14, 1.5, 5], [-14.2, 7, 19, 1.7, 2], [14.2, 7, 19, 1.7, 3], [0, 10.5, 23, 2.1, 1]]) arch(R, w, h, t, STONE, { x, y: top, s, d: 3 });
  for (const [x, h, s] of [[-19.4, 21, 1], [19.4, 21, 2], [-8.4, 28, 3], [8.4, 28, 4], [-29.4, 16, 5], [29.4, 16, 6]]) pinnacle(R, x, h, 1.25, s, 1, top);
  wheel(R, 0, top + 28.3, 3.3, 8, stone(7), 0), wheel(R, -14.2, top + 23.5, 2.5, 6, stone(8), 0), wheel(R, 14.2, top + 23.5, 2.5, 6, stone(9), 0);
  for (const [x, w, h, s] of [[-19, 9, 22, 6], [19, 9, 22, 7], [-7.5, 9, 25, 8], [7.5, 9, 25, 9]]) arch(R, w, h, 1.6, STONE.map(c => c * 0.8), { x, y: top, z: 24, s, d: 2 });
  // the big bell, and the chain that it hangs on, down from the sea
  R.turned([[0, 4.3], [0.4, 4.35], [1, 3.8], [2.4, 3], [5, 2.55], [6.6, 2], [7.4, 0.8], [8.4, 0.5]], 14, (p, n, i) => ({ c: BRONZE.map(c => c * (0.75 + 0.5 * hash(i, 3, 3))), ao: 0.9 }), [0, top + 7, 1.5]);
  for (let i = 0; i < 11; i++) { const y = top + 15 + i * 2, w = i & 1 ? 0.22 : 0.72; R.board([[-w, 0], [w, 0], [w * 1.2, 1.2], [w, 2.5], [-w, 2.5], [-w * 1.2, 1.2]].map(([a, b]) => [a, y + b]), shade([0.2, 0.2, 0.18], i), { z: 1.5 - (i & 1) * 0.2 }); }
  // and the two who hold their lights out over the way to it
  for (const m of [-1, 1]) { R.at(m * 21.5, 130, 1, { turn: m * -10 }); R.box([0, -4, 1], [7.4, 6.4, 6.4], stone(11)); R.at(m * 21.5, 130, 3.2, { turn: m * -10 }); colossus(R, 34, STONE, TEAL, { s: 3 + m, arm: -m }); }
  for (const [a, D, h, s] of [[-9.5, 112, 7.5, 6], [9.8, 110, 7.5, 7], [-31, 124, 10, 8], [33, 128, 10, 9]]) { R.at(a, D, 1.5, { turn: a * -0.8 }); colossus(R, h, STONE, TEAL, { s }); }
  R.mark = false;

  // ── sea stacks. Some go up through the sea
  for (const [a, D, h, w, s, t] of [[44, 170, 33, 15, 1, 0.34], [52.5, 214, 60, 30, 3, 0.62], [66, 190, 27, 13, 4, 0.36], [92, 198, 58, 26, 5, 0.6], [116, 190, 34, 15, 6, 0.38], [291, 176, 31, 14, 8, 0.36], [299, 200, 60, 27, 9, 0.62], [310, 186, 36, 16, 10, 0.34], [326, 206, 40, 17, 12, 0.36], [256, 204, 27, 15, 13, 0.42]]) stacks(R, a, D, h, w, s, t);
  // two that lean together: a natural arch
  R.at(103, 184, -3);
  crag(R, 25, 13, ROCK, { s: 21, top: 0.55, rows: 6, x: -14 }), crag(R, 21, 11, ROCK, { s: 22, top: 0.6, rows: 5, x: 13 });
  R.net(5, 9, (p, q) => { const t = q / 9, f = (p / 5) * PI - PI / 2, r = lerp(4.6, 3.8, t) * (1 + 0.3 * noise(t * 6, p, 1, 4)), c = [lerp(-14, 13, t), 19 + 7.4 * sin(t * PI) - 1.4 * t]; return [[c[0], c[1] + sin(f) * r, -cos(f) * r], [0, sin(f), -cos(f)]]; }, rock);

  // ── the cliff above the old harbour, in headlands. The winch-house stands on it, out of sight above the sea
  const far = a => 196 + 34 * noise(a * 0.052, 4, 1, 21) + 13 * noise(a * 0.17, 5, 2, 22), high = a => 64 * smooth(128, 146, a) * smooth(244, 226, a) * (1 + 0.2 * noise(a * 0.3, 3, 1, 4));
  const face = (a, v) => { const f = noise(a * 0.5, v * 0.9, 2, 11), g = abs(noise(a * 1.25, v * 1.3, 5, 12)), step = (v * 7 + 1.4 * noise(a * 0.2, 1, 1, 6)) % 1; return far(a) + 15 * v + 7 * f + 7 * g + 2.6 * smooth(0.55, 1, step) - 11 * smooth(0.16, 0, v); };
  R.land(128, 244, 104, 8, (a, v) => [face(a, v), v === 0 ? -8 : high(a) * v ** 1.1 - 1], (p, n, i) => { const g = hash(i, 2, 7), d = Math.hypot(p[0], p[2]); return { c: mix(ROCK, [0.3, 0.33, 0.34], clamp(0.5 + 0.9 * noise(p[1] * 0.3, i * 0.003, 1, 5))).map(c => c * (0.62 + 0.5 * g) * lerp(1.15, 0.8, clamp((d - 170) / 60))), ao: clamp(0.3 + p[1] / 50, 0.3) }; });
  // the path down from it, there and back across the rock, with a piece gone here and there
  for (let k = 0; k < 9; k++) { const y0 = 3 + k * 4.6, y1 = y0 + 4.6, A = k & 1 ? 196.5 : 190.5, B = k & 1 ? 190.5 : 196.5; for (let j = 0; j < 4; j++) { if (hash(k, j, 6) < 0.16) continue; const P = u => { const a = lerp(A, B, u), y = lerp(y0, y1, u), v = clamp((y + 1) / high(a)) ** (1 / 1.1), D = face(a, v) - 2.4, f = -a * (PI / 180); return [sin(f) * D, y, cos(f) * D]; }; const a = P(j / 4), b = P((j + 1) / 4); R.F = { o: [0, 0, 0], x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1], s: 1 }; R.put([[a, 0], [b, 0], [b, 0.6], [a, 0.6]].map(([p, u]) => [[p[0], p[1] + u, p[2]], [-p[0] / 200, 0.5, -p[2] / 200]]), [[0, 1, 2], [0, 2, 3]], shade([0.28, 0.31, 0.32], k * 7 + j)); } }
  // what is left of the harbour at its foot
  for (let k = 0; k < 16; k++) { const a = 150 + k * 5 + 3 * hash(k, 1, 8); if (a > 188 && a < 199) continue; ruin(R, a, face(a, 0.06) - 15 - 9 * hash(k, 2, 8), 1.5 + 3 * hash(k, 4, 8), 2.6 + 1.5 * hash(k, 3, 8), 4.4 + 2.4 * hash(k, 5, 8), k); }
  // the mole, with the stump of its light
  for (let k = 0; k < 15; k++) { const a = 160 + k * 2.05; R.at(a, 142 - 10 * sin((k / 14) * PI), -2); R.board([[-2.8, 0], [2.8, 0], [2.8, 6.6 + 0.7 * hash(k, 1, 3)], [-2.8, 6.6 + 0.7 * hash(k, 2, 3)]], (p, n, i) => ({ c: [0.27, 0.29, 0.28].map(c => c * (0.7 + 0.5 * hash(k, i, 5))), ao: clamp(0.3 + p[1] * 0.1) }), { d: 5 }); }
  R.at(189.4, 141, 4);
  stack(R, [[0, 3.6], [2, 3], [11, 2.2], [11.4, 2.9], [12.2, 2.9], [12.3, 1.5], [15, 1.5], [15.2, 2.1], [17, 0.2]], [0.34, 0.36, 0.33], { s: 3, sides: 9 });
  // jetties on their piles, and the boats that lay at them
  for (const [a, D, n, s] of [[153, 150, 6, 1], [198.5, 140, 7, 2], [209, 146, 5, 3]]) { R.at(a, D, 0, { turn: s === 2 ? 24 : -14 }); for (let i = 0; i < n; i++) { const x = (i - n / 2) * 4.4; for (const z of [0, 3]) R.pole([x, 0, z], [x + 0.3 * (hash(i, s, 3) - 0.5), 8 + 3 * hash(i, s, z), z], 0.36, 0.28, wood(i)); if (i < n - 1 && hash(i, s, 8) > 0.2) R.box([x + 2.2, 7, 0], [2.4, 0.6, 1.6], wood(i + s)); } }
  for (const [a, D, l, h, lean, turn, s, masts] of [[164, 134, 15, 4, 22, 20, 1, 1], [177.5, 128, 19, 5, -16, -30, 2, 2], [203.5, 130, 14, 4, 26, 40, 3, 1], [216, 144, 26, 7, -12, 10, 4, 2]]) wreck(R, a, D, { l, h, lean, turn, s, masts, y: 2, c: WOOD });
  R.at(171, 128, 1); upturned(R, 11, 5, 3, WOOD, { s: 9 });
  // a hundred fathoms of rope, and somebody has cut it
  R.at(183.5, 126, 0);
  R.net(1, 12, (p, q) => { const v = q / 12; return [[(p ? 0.17 : -0.17) + 0.9 * sin(v * 2.2), lerp(9, 46, v), 0], [0, 0.2, -1]]; }, p => ({ c: [0.55, 0.5, 0.38], ao: 1, sway: clamp((46 - p[1]) / 44) }));
  for (const x of [-0.5, 0.05, 0.6]) R.rope([0, 9.1, 0], [x, 7.6 - abs(x), 0], 0.07, () => ({ c: [0.55, 0.5, 0.38], sway: 0.85 }));

  // ── the leviathan, on its side in the sand
  const spine = t => [lerp(-31, 24, t), 2.2 + 3.4 * sin(t * PI * 0.9), 4], bone = (p, n, i) => ({ c: BONE.map(c => c * (0.7 + 0.45 * hash(i, 4, 9))), ao: clamp(0.35 + p[1] * 0.1, 0.35) });
  R.land(258, 290, 20, 2, (a, v) => [lerp(118, 146, v), v === 0 ? -8 : (1 + 4.6 * smooth(258, 266, a) * smooth(290, 282, a) + 0.7 * noise(a * 0.4, 3, 1, 9)) * v], rock);
  R.at(273, 150, 4, { turn: 40 });
  for (let i = 0; i < 13; i++) { const t = (i + 0.4) / 13, [x, y, z] = spine(t), h = 17.5 * sin(0.35 + t * 2.3) * (0.86 + 0.28 * hash(i, 5, 3)), broken = hash(i, 6, 3) < 0.2 ? 0.55 : 1; for (const m of [-1, 1]) R.bow(u => { const f = u * 2.5 * (m > 0 ? broken : 1); return [x + 1.6 * u, y + h * 0.5 * (1 - cos(f)) * 1.05, z + m * h * 0.46 * sin(f) * -1]; }, u => 0.95 * (1 - 0.6 * u), 6, bone, 0.8); }
  for (let i = 0; i < 17; i++) { const [x, y, z] = spine(i / 17); R.box([x, y - 1.4, z], [1.15, 2, 1], bone); if (i % 2) R.pole([x, y, z], [x - 0.9, y + 2.7, z], 0.4, 0.12, bone); }
  R.net(8, 5, (p, q) => { const v = q / 5, f = (p / 8) * TAU, r = lerp(5.4, 1.1, v ** 0.8) * (1 + 0.12 * cos(f * 2)); return [[25 + v * 19, 3.4 + sin(f) * r * 0.78 + 0.6 * v, 2 + cos(f) * r], [0.2, sin(f), cos(f)]]; }, bone);
  R.board([[0, -1.3], [1.5, -0.6], [1.7, 0.7], [0.3, 1.5], [-1.4, 0.8], [-1.5, -0.7]].map(([x, y]) => [30 + x, 5 + y]), () => ({ c: [0.08, 0.1, 0.1], ao: 0.2 }), { z: -3.2 });

  // ── wrecks, the kelp of these waters, and the bells that hold up the sea
  wreck(R, 77, 160, { l: 46, h: 13, lean: 15, turn: 14, s: 5, masts: 3, y: 1, c: WOOD });
  wreck(R, 247, 158, { l: 30, h: 10, lean: -19, turn: -20, s: 6, masts: 2, y: 1, c: WOOD });
  wreck(R, 339, 164, { l: 34, h: 10, lean: 11, turn: 30, s: 7, masts: 3, y: 1, c: WOOD });
  let i = 0;
  for (const [A, B, n] of [[33, 40, 6], [57, 63, 4], [82, 89, 6], [120, 133, 9], [249, 256, 4], [284, 288, 3], [302, 307, 4], [315, 323, 6], [331, 335, 3]]) for (let k = 0; k < n; k++) { i++; R.at(lerp(A, B, (k + 0.8 * hash(i, 1, 3)) / n), lerp(140, 205, hash(i, 2, 3)), -1); weed(R, WEED, { s: i, n: 9 + ((hash(i, 4, 3) * 5) | 0) }); }
  for (const [a, D, s] of [[56, 230, 1], [84, 214, 2], [127, 222, 3], [241, 218, 4], [282, 230, 5], [320, 226, 6]]) { R.at(a, D, 0); seabell(R, [0.24, 0.24, 0.22], [0.27, 0.32, 0.27], { s, bell: 1 }); }
  return R.pack('sky_shoal');
};
export default () => Object.fromEntries(Object.entries(M).map(([k, f]) => [k, f()]));

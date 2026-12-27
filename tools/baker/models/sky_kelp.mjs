// The horizon of the Long Kelp: trunks upon trunks, up to the sea, with the dead tied to them on their way there. In the one gap two lighthouses, and a line between them that
// their only lamp goes to and fro on (src/core/skyline.js moves it, and lights whichever has it).
import { TAU, clamp, hash, lerp, noise, smooth } from '../sdf.mjs';
import { AMBER, Ring, TALLOW, crag, mix, seabell, shade, upturned, weed, wreck } from './_sky.mjs';
const { sin, cos, abs, max, min, sqrt, PI } = Math;
const BARK = [0.25, 0.21, 0.12], LEAF = [0.33, 0.35, 0.11], STONE = [0.42, 0.42, 0.38], DARK = [0.16, 0.15, 0.14], ROCK = [0.2, 0.2, 0.19], LINEN = [0.62, 0.58, 0.46], WOOD = [0.24, 0.19, 0.14], LAMP = [1, 0.8, 0.42];
export const lamp = []; // both ends of the line and how far it hangs through: what `skyline.lamp` in src/regions/kelp.js has to say

// a trunk on its stilts, with its leaves hanging off it
function trunk(R, a, D, w, s, leaves = 6, stilts = true) {
  R.at(a, D, 0);
  const bend = v => [(6 * noise(s, v * 1.6, 1, 3) + 2) * v, 2 * noise(s, v * 1.8, 2, 3) * v], tone = k => (p, n, i) => ({ c: BARK.map(c => c * k * (0.75 + 0.5 * hash(i, s, 3))), ao: 0.45 + 0.55 * clamp(p[1] / 30) });
  R.net(5, 5, (p, q) => { const f = (p / 5) * TAU, v = [0, 0.1, 0.32, 0.62, 1, 1.02][q], b = bend(v), r = w * (1.02 - 0.42 * v) * (1 + 0.7 * max(0, 1 - v * 5)); return [[b[0] + sin(f) * r, 3 + 45 * v, b[1] + cos(f) * r], [sin(f), 0.1, cos(f)]]; }, tone(1));
  // its stilts, as flat as they look from here
  if (stilts) for (let i = 0; i < 5; i++) { const m = (i - 2) / 2 + 0.2 * (hash(i, s, 5) - 0.5), r = w * 3.4 * m, u = w * 0.34; R.net(1, 3, (p, q) => { const t = [0, 0.4, 0.75, 1][q]; return [[lerp(w * 0.8 * m, r, t ** 0.65) + (p ? u : -u) * (1 - 0.3 * t), 8 - 10 * t ** 2.1, -w * (1 + 0.7 * t * (1 - abs(m)))], [m * 0.7, 0.4, -1]]; }, tone(0.8 + 0.3 * hash(i, s, 11))); }
  for (let i = 0; i < leaves; i++) {
    const v = lerp(0.3, 0.98, (i + 0.7 * hash(i, s, 6)) / leaves), b = bend(v), m = hash(i, s, 7) < 0.5 ? -1 : 1, l = lerp(7, 18, hash(i, s, 8)), W = lerp(0.45, 1, hash(i, s, 9)), y = 3 + 45 * v, k = 0.65 + 0.7 * hash(i, s, 10);
    R.net(1, 3, (p, q) => { const t = [0, 0.3, 0.7, 1][q], u = W * [0.3, 1, 0.9, 0.05][q]; return [[b[0] + m * (w * 0.6 + l * 0.42 * sqrt(t)) + (p ? u : -u), y + l * (0.1 * sin(t * PI) - 0.92 * t * t), b[1] - 0.6], [m * 0.4, 0.4, -1]]; }, p => ({ c: LEAF.map(c => c * k), ao: 0.7, sway: clamp(0.05 + ((y - p[1]) / l) * 0.4) }), i % 3 ? 1 : 0.5);
  }
  // where it reaches the sea it spreads out under it, further to the side that the current goes to
  const n = stilts ? 6 : 4, b = bend(0.9);
  for (let i = 0; i < n; i++) {
    const m = i % 3 ? 1 : -1, l = (m > 0 ? 13 : 8) * (0.6 + 0.7 * hash(i, s, 14)), W = 0.6 + 0.6 * hash(i, s, 15), y = 38.6 + 3 * hash(i, s, 16), z = 8 * (hash(i, s, 17) - 0.6), k = 0.5 + 0.6 * hash(i, s, 18);
    R.net(1, 3, (p, q) => { const t = [0, 0.3, 0.75, 1][q]; return [[b[0] + m * l * t, y + 2.6 * sin(t * 2.4) - 2.2 * t * t + (p ? W : -W) * [0.4, 1, 0.8, 0.05][q], z * t], [0, -0.3, -1]]; }, p => ({ c: LEAF.map(c => c * k), ao: 0.6, sway: clamp(0.1 + (abs(p[0] - b[0]) / l) * 0.35) }), i % 2 ? 1 : 0.5);
  }
}
// one of the dead on the way up: wound in linen, tied to a young stem, with a light by the head
function sleeper(R, x, y, z, s) {
  const l = 3.1, t = 0.12 * (hash(s, 1, 2) - 0.5), P = v => [x + (v - 0.5) * l * t, y + v * l, z];
  R.net(4, 3, (p, q) => { const f = (p / 4) * TAU + 0.6, r = [0.14, 0.52, 0.5, 0.14][q], a = P(q / 3); return [[a[0] + sin(f) * r, a[1], a[2] + cos(f) * r], [sin(f), 0.2, cos(f)]]; }, (p, n, i) => ({ c: LINEN.map(c => c * (0.75 + 0.35 * hash(i, s, 4))), sway: 0.25 }), 1);
  R.pane(x + (s & 1 ? 0.75 : -0.75), y + l * 0.86, 0.5, 0.8, TALLOW, { z: z - 0.3, code: 0.02 + 0.16 * hash(s, 3, 3), tip: 0.7 });
}
// a tower with a room for a lamp on top, and its house. [height, width]…, banded
function light(R, a, D, y, line, code, s, dark) {
  R.at(a, D, y);
  const [H, W] = line[line.length - 1];
  crag(R, 8, 34, ROCK, { s, top: 0.62, rows: 3, sides: 12, rough: 0.35, z: 2 }), crag(R, 5, 17, ROCK, { s: s + 4, top: 0.5, rows: 3, sides: 8, rough: 0.4, x: s & 1 ? 17 : -18, z: -3 });
  R.at(a, D, y + 7);
  const rows = []; // every band is a ring of its own, so that its edge is sharp
  for (let h = 0; h < H; h += 4.4) rows.push([h, min(H, h + 4.4)]);
  const wide = h => { for (let i = 1; i < line.length; i++) if (h <= line[i][0]) return lerp(line[i - 1][1], line[i][1], (h - line[i - 1][0]) / (line[i][0] - line[i - 1][0])); return W; };
  rows.forEach(([a, b], i) => R.turned([[a, wide(a)], [b, wide(b)]], 11, (p, n, j) => ({ c: (i & 1 ? (dark ? STONE : DARK) : dark ? DARK : STONE).map(c => c * (0.85 + 0.3 * hash(j, i, s))), ao: clamp(0.5 + p[1] / 40) })));
  for (let i = 1; i < 5; i++) R.pane((i & 1 ? -0.3 : 0.35) * W, H * 0.19 * i, 0.7, 1.3, i === 2 ? AMBER : DARK.map(c => c * 0.4), { z: -wide(H * 0.19 * i) * 0.96 - 0.1, glow: i === 2 ? 0.9 : 0, code: 0.05, tip: 0.2 });
  // the gallery, the room with its glass, the roof
  R.turned([[H - 0.8, W], [H - 0.1, W + 1.3], [H + 0.4, W + 1.4], [H + 0.4, W]], 11, shade(DARK, s));
  for (let i = 0; i < 12; i++) { const f = (i / 12) * TAU; R.pole([sin(f) * (W + 1.25), H + 0.4, cos(f) * (W + 1.25)], [sin(f) * (W + 1.25), H + 1.6, cos(f) * (W + 1.25)], 0.09, 0.09, shade(DARK, s)); }
  R.turned([[H + 1.55, W + 1.18], [H + 1.75, W + 1.32]], 11, shade(DARK, s));
  const G = W * 0.86, K = 4.3;
  R.net(12, 1, (p, q) => { const f = (p / 12) * TAU; return [[sin(f) * G, H + 0.5 + q * K, cos(f) * G], [sin(f), 0, cos(f)]]; }, () => ({ c: LAMP, glow: 0.8, code }));
  R.net(12, 1, (p, q) => { const f = (p / 12) * TAU; return [[sin(f) * G * 0.985, H + 0.5 + q * K, cos(f) * G * 0.985], [sin(f), 0, cos(f)]]; }, () => ({ c: [0.13, 0.13, 0.1] }));
  for (let i = 0; i < 12; i++) { const f = ((i + 0.5) / 12) * TAU; R.pole([sin(f) * G * 1.02, H + 0.4, cos(f) * G * 1.02], [sin(f) * G * 1.02, H + K + 0.6, cos(f) * G * 1.02], 0.13, 0.13, shade(DARK, 3)); }
  const T = H + K + 0.5;
  R.turned([[0, G + 0.1], [0.05, G + 0.75], [0.5, G + 0.7], [1.7, G * 0.66], [2.6, G * 0.24], [3, 0.42], [3.5, 0.45], [3.9, 0.05]], 11, shade(DARK, s + 2), [0, T, 0]);
  R.pole([0, T + 3.6, 0], [0, T + 6, 0], 0.1, 0.06, shade(DARK, 1)), R.board([[0.1, 5.2], [1.7, 5.5], [1.7, 4.7], [0.1, 4.9]].map(([x, y]) => [x * (s & 1 ? 1 : -1), T + y]), shade(DARK, 1));
  lamp.push(R.to([0, H + 2.7, 0]));
  // the keeper's house, with somebody in it
  const m = s & 1 ? 1 : -1, x = m * 7.4;
  R.board([[x - 3.6, -1], [x + 3.6, -1], [x + 3.6, 3], [x, 5.6], [x - 3.6, 3]], shade(STONE.map(c => c * 0.8), s), { z: -2.5, d: 5 });
  R.box([x + 2, 3.6, 0], [0.5, 2.8, 0.5], shade(STONE, s + 5));
  for (const u of [-1.7, 1.5]) R.pane(x + u, 0.9, 1, 1.3, AMBER, { z: -2.65, code: 0.09 + 0.02 * u, tip: 0.1 });
}

const M = {};
M.sky_kelp = () => {
  const R = new Ring(), ground = shade([0.18, 0.17, 0.12], 2);
  const gap = a => { const u = ((a + 540) % 360) - 180; return smooth(28, 18, abs(u)); }; // where the view goes out to the lights
  R.land(0, 360, 96, 2, (a, v) => [lerp(206, 232, v), v === 0 ? -8 : lerp(0, (3 + 3 * noise(a * 0.06, 3, 1, 7) + 1.2 * noise(a * 0.3, 5, 2, 8)) * (1 - 0.8 * gap(a)), v)], ground);
  R.mark = true;
  light(R, -13.4, 132, -3, [[0, 4.6], [3, 3.9], [12, 3.2], [23, 2.7], [26, 2.7]], 0.3, 1, false);
  light(R, 14, 142, -3, [[0, 6], [4, 5.2], [10, 4.5], [18, 3.9], [21, 3.8]], 0.4, 2, true);
  // their line, and what hangs on it: made round the middle, for the engine to move
  const [A, B] = lamp, sag = 5.4;
  lamp.push(sag);
  R.F = { o: [0, 0, 0], x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1], s: 1 };
  { const at = t => [lerp(A[0], B[0], t), lerp(A[1], B[1], t) - sag * 4 * t * (1 - t) + 1.7, lerp(A[2], B[2], t)]; for (const k of [0, 1.1]) R.net(1, 12, (p, q) => { const a = at(q / 12); return [[a[0], a[1] - k + (p ? 0.14 : -0.14), a[2]], [0, 0.4, -1]]; }, () => ({ c: DARK }), 0.3); }
  { // it faces the middle from wherever on the line it is, so it is drawn flat, towards -z
    const P = (l, c, glow, z) => R.fly(l.map(([x, y]) => [x, y, z]), c, glow);
    P([[-0.8, -1.6], [0.8, -1.6], [1.25, -0.3], [0.9, 1.2], [0, 1.9], [-0.9, 1.2], [-1.25, -0.3]], LAMP, 1, 0);
    P([[-1, 1.2], [1, 1.2], [0.5, 2.1], [-0.5, 2.1]], DARK, 0, -0.4), P([[-1, -1.5], [1, -1.5], [0.8, -2], [-0.8, -2]], DARK, 0, -0.4);
    for (const x of [-1.2, -0.05, 1.1]) P([[x * 0.8, -1.6], [x * 0.8 + 0.12, -1.6], [x + 0.12, -0.2], [x * 0.8 + 0.12, 1.3], [x * 0.8, 1.3], [x, -0.2]], DARK, 0, -0.4);
  }
  R.mark = false;
  // the forest: thin where the lights are, and otherwise three rows deep
  let i = 0;
  for (const [n, D0, D1, w0, w1, k] of [[32, 126, 156, 1.9, 3.1, 7], [38, 164, 194, 1.7, 2.8, 5], [46, 198, 236, 1.5, 2.6, 2]]) for (let j = 0; j < n; j++) { i++; const a = ((j + 0.75 * hash(i, 1, 2)) / n) * 360; if (gap(a) > 0.05) continue; trunk(R, a, lerp(D0, D1, hash(i, 2, 2)), lerp(w0, w1, hash(i, 3, 2) ** 1.5), i, k, D0 < 190); }
  // young kelp between them, some of it with its passengers
  for (let j = 0; j < 40; j++) { const a = 22 + ((j + 0.8 * hash(j, 1, 5)) / 40) * 316; R.at(a, lerp(118, 176, hash(j, 2, 5)), 0); weed(R, LEAF, { s: j + 50, n: 7 + ((hash(j, 3, 5) * 4) | 0), long: 5.5 }); if (hash(j, 4, 5) < 0.55) for (let k = 0; k < 3; k++) if (hash(j, k, 6) < 0.75) { const y = 7 + k * 12 + 4 * hash(j, k, 7); sleeper(R, 1.6 * (y / 44) + 0.5, y, -0.8, j * 3 + k); } }
  // huts that somebody has slung between the stems
  for (const [a, D, y, s] of [[36, 126, 15, 1], [73, 132, 22, 2], [112, 128, 12, 3], [148, 136, 19, 4], [204, 130, 14, 5], [236, 128, 24, 6], [277, 134, 17, 7], [322, 128, 20, 8]]) {
    R.at(a, D, y);
    upturned(R, 7.5, 5, 3.6, WOOD, { s, wall: 1.7 }), R.box([0, -0.7, 0], [4.4, 0.6, 2.2], shade(WOOD, s));
    for (const x of [-4.2, 4.2]) R.rope([x, -0.6, 0], [x * 0.72, 30, 0.5], 0.1, shade(WOOD, 3)), R.pole([x * 0.8, -0.6, 0], [x * 0.75, -y - 2, 0], 0.2, 0.2, shade(WOOD, s));
    for (const u of [-1.5, 0.4, 2]) if (hash(s, u, 3) < 0.8) R.pane(u, 0.35, 0.8, 1, AMBER, { z: -2.7, code: 0.03 + 0.14 * hash(s, u, 4), tip: 0.1 });
  }
  // and the frames of the bells
  for (const [a, D, s] of [[-24, 206, 1], [28.5, 212, 2], [92, 178, 3], [171, 170, 4], [262, 176, 5]]) { R.at(a, D, 0); seabell(R, [0.22, 0.19, 0.15], [0.42, 0.34, 0.18], { s, bell: 1 }); }
  wreck(R, 22.5, 150, { l: 26, h: 8, lean: 17, turn: 20, s: 3, masts: 2, y: 0, c: WOOD });
  console.log(`  lamp: ${JSON.stringify(lamp.map(p => (p.map ? p.map(v => +v.toFixed(1)) : p)))}`);
  return R.pack('sky_kelp');
};
export default () => Object.fromEntries(Object.entries(M).map(([k, f]) => [k, f()]));

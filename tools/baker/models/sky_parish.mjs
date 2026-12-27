// The horizon of the Drowned Parish: the old town on its hill, every house a boat on end, and over it the cathedral, which is the largest boat they had. All round it
// lie the fleet that never came home, the harbour wall, and the three-legged frames of the bells that hold up the sea.
import { TAU, clamp, hash, lerp, noise, smooth } from '../sdf.mjs';
import { AMBER, GREEN, RED, Ring, TALLOW, boat, mix, seabell, shade, upturned } from './_sky.mjs';
const { sin, cos, abs, max, min, floor, sqrt } = Math;
const TARRED = [0.2, 0.17, 0.15], PALE = [0.3, 0.27, 0.22], ROCK = [0.21, 0.23, 0.21], BRONZE = [0.34, 0.42, 0.3];
const wood = (s = 1, c = TARRED) => shade(c, s);

// how high the hill stands a degrees round and D metres off
const hill = (a, D) => {
  const w = smooth(-44, -8, a) * smooth(46, 12, a), n = 1.3 * noise(a * 0.16, D * 0.05, 2, 5) + 0.7 * noise(a * 0.5, D * 0.11, 7, 6);
  return -4 + 19 * w * smooth(126, 186, D) + n * smooth(120, 150, D) * (0.4 + w);
};
const house = (R, a, D, i) => {
  const h = lerp(7.5, 12.5, hash(i, 1, 3)), w = h * lerp(0.36, 0.46, hash(i, 2, 3)), k = hash(i, 3, 3), c = mix(TARRED, PALE, 0.7 * hash(i, 4, 3)), y = hill(a, D) - 0.7;
  if (k < 0.66) {
    R.at(a, D, y, { lean: 7 * (hash(i, 5, 3) - 0.5), turn: 34 * (hash(i, 6, 3) - 0.5) });
    boat(R, h, w, c, { s: i });
    windows(R, i, (n, j) => [w * 0.5 * (hash(i, j, 11) - 0.5) * (n > 1.8 ? 0.5 : 1.1), h * (0.08 + 0.21 * n)], 3, w);
  } else if (k < 0.88) {
    const l = h * lerp(0.95, 1.35, hash(i, 7, 3)), wall = h * 0.22;
    R.at(a, D, y, { turn: 50 * (hash(i, 6, 3) - 0.5) });
    R.box([0, 0, 0.6], [l * 0.43, wall + 0.3, w * 0.36], wood(i, c));
    upturned(R, l, w, h * 0.52, c, { s: i, wall });
    for (let j = 0; j < 4; j++) if (hash(i, j, 13) < 0.55) R.pane((j - 1.5) * l * 0.19, 0.45, 0.6, wall * 0.8, tone(i + j), { z: 0.55 - w * 0.36, glow: lerp(0.6, 1, hash(i, j, 14)), code: 0.08 + 0.1 * hash(i, j, 15) });
    if (hash(i, 8, 3) < 0.6) R.pole([l * 0.22, h * 0.4, 0], [l * 0.22, h * 0.86, 0], 0.4, 0.34, wood(i), 4);
  } else {
    // a loft on legs, with a roof of oars
    R.at(a, D, y, { turn: 40 * (hash(i, 6, 3) - 0.5) });
    for (const x of [-0.42, 0.42]) R.pole([x * w, 0, 0], [x * w * 0.8, h * 0.5, 0], 0.24, 0.22, wood(i));
    R.box([0, h * 0.45, 0], [w * 0.46, h * 0.24, 1.5], wood(i, c));
    R.board([[-w * 0.62, h * 0.66], [w * 0.62, h * 0.66], [0.2, h * 1.02]], wood(i + 1, TARRED), { z: -1.8, d: 3 });
    windows(R, i, (n, j) => [w * 0.24 * (j * 2 - 1), h * 0.5], 1, w, -1.56);
  }
};
const tone = i => { const k = hash(i, 9, 21); return k < 0.5 ? AMBER : k < 0.8 ? TALLOW : k < 0.92 ? GREEN : RED; };
function windows(R, i, where, floors, w, z) {
  for (let n = 0; n < floors; n++)
    for (let j = 0; j < 2; j++) {
      if (hash(i, n * 2 + j, 17) > 0.52 - n * 0.06) continue;
      const [x, y] = where(n, j), k = lerp(0.75, 1.15, hash(i, j, 19));
      R.pane(x, y, 0.5 * k, 1.1 * k, tone(i * 3 + n), { z: z === undefined ? -0.17 * w : z, glow: lerp(0.55, 1, hash(i, n, 20)), code: 0.05 + 0.13 * hash(i, n * 2 + j, 22) });
    }
}

function cathedral(R, a, D, y) {
  const put = (x, z = 0, o) => { const f = Math.atan2(x, D) * (360 / TAU); return R.at(a + f, D + z, y, o); }, dark = [0.17, 0.15, 0.14];
  // the apse and the long roof behind, the two towers, the great hull itself
  for (const s of [-1, 1]) {
    put(s * 13.4, 3, { lean: -s * 1.5 });
    boat(R, 25, 7.4, dark, { s: 7 + s, bow: 2, rake: 0.02 });
    for (let q = 0; q < 4; q++) for (const x of q < 3 ? [-1.25, 1.25] : [0]) R.pane(x, 3 + q * 4.6, 0.8, 2.9, q === 1 ? GREEN : AMBER, { z: -1.3, glow: 0.6, code: 0.05 + 0.02 * q });
    // its spire: a mast with two yards, stayed to the walls
    R.pole([0, 23, 0], [0, 41, 0], 0.62, 0.26, wood(3), 4);
    for (const [h, l] of [[29, 4.2], [35, 2.8]]) R.pole([-l, h - 0.4 * s, 0], [l, h + 0.4 * s, 0], 0.22, 0.22, wood(4));
    R.rope([0, 40, 0], [-4.6, 17, 0], 0.13, wood(5)), R.rope([0, 40, 0], [4.6, 17, 0], 0.13, wood(5));
    put(s * 6.8, 0);
    boat(R, 17, 7, dark, { s: 9 + s, bow: 2.2, rake: 0.03 });
    for (const x of [-1.2, 1.2]) R.pane(x, 2.2, 0.8, 4.6, AMBER, { z: -1.25, glow: 0.7, code: 0.09 });
    R.pane(0, 9, 0.9, 3.2, RED, { z: -1.25, glow: 0.7, code: 0.12 });
    // oars lean on the walls and hold them up
    for (let q = 0; q < 4; q++) { const x = s * (18.5 + q * 3.1), h = 15.5 - q * 2.6; put(0, 5), R.pole([x + s * 3.4, -1, -2], [s * 15.5, h, 0], 0.42, 0.34, wood(q + 11)); }
  }
  put(0, -2);
  boat(R, 34, 15, [0.19, 0.165, 0.15], { s: 5, bow: 2.1, rake: 0.02, d: 0.4 });
  // the rose: a ring of ribs, and twelve panes in it
  const c = [0, 15.4], z = -2.3, rad = 4.6;
  for (let i = 0; i < 12; i++) {
    const f = q => ((i + q) / 12) * TAU, ring = (r0, r1, g, k, glow) => R.board([[r0, g], [r1 * 0.96, g], [r1, 0.5], [r1 * 0.96, 1 - g], [r0, 1 - g]].map(([r, q]) => [c[0] + sin(f(q)) * r, c[1] + cos(f(q)) * r]), () => ({ c: k, glow, code: 0.04 + 0.01 * i }), { z });
    ring(2.5, rad, 0.12, i % 4 === 2 ? [0.1, 0.5, 0.26] : [0.85, 0.1, 0.045], 0.75);
    if (i % 2 === 0) { const g = q => ((i + 1 + q * 2) / 12) * TAU; R.board([[0.75, -0.36], [2.05, -0.38], [2.2, 0], [2.05, 0.38], [0.75, 0.36]].map(([r, q]) => [c[0] + sin(g(q)) * r, c[1] + cos(g(q)) * r]), () => ({ c: AMBER, glow: 1, code: 0.05 }), { z }); }
  }
  R.net(24, 1, (p, q) => { const f = (p / 24) * TAU, r = q ? rad + 0.75 : rad + 0.05; return [[c[0] + sin(f) * r, c[1] + cos(f) * r, z - 0.1], [sin(f) * (q ? 1 : -1) * 0.6, cos(f) * (q ? 1 : -1) * 0.6, -1]]; }, wood(6, [0.13, 0.11, 0.1]));
  // the door under it, open, and lancets above
  R.pane(0, 0.4, 3, 7.2, AMBER, { z: -2.2, glow: 0.85, code: 0.03, tip: 0.5 });
  for (const x of [-4.4, 4.4]) R.pane(x, 3, 1, 6, AMBER, { z: -2, glow: 0.7, code: 0.11 });
  for (const x of [-1.7, 0, 1.7]) R.pane(x, 22 - abs(x) * 0.5, 0.8, 3.6, x ? GREEN : TALLOW, { z: -2.1, glow: 0.6, code: 0.07 });
  // the great mast: it goes through the sea
  R.pole([0, 31, 1], [0, 60, 1], 1, 0.6, wood(8), 5);
  for (const [h, l] of [[35.5, 8], [40.5, 5.6]]) R.pole([-l, h, 0.4], [l, h + 0.5, 0.4], 0.36, 0.36, wood(9));
  for (const s of [-1, 1]) for (const [h, x, u] of [[43, 13.4, 24], [40, 9, 15], [42.5, 25, 6]]) R.rope([0, h, 0.6], [s * x, u, 2], 0.14, wood(10), 0.6, 3);
  // two bells between the yards
  for (const s of [-1, 1]) R.pole([s * 5.2, 35.5, 0.4], [s * 5.2, 33.6, 0.4], 0.12, 0.12, wood(12)), R.turned([[0, 1.35], [0.3, 1.25], [1.1, 0.95], [2, 0.8], [2.5, 0.2]], 8, () => ({ c: [0.52, 0.42, 0.22] }), [s * 5.2, 31.1, 0.4]);
}

// a ship that lies as it came down: l long, masts broken or not
function wreck(R, a, D, { l = 34, h = 7, lean = 14, tip = 0, turn = 0, masts = 3, s = 1, y = -2 }) {
  R.at(a, D, y, { lean, turn });
  const P = 9, side = v => h * (0.62 + 0.38 * abs(v) ** 2.2 + (v > 0.6 ? 0.25 * (v - 0.6) : 0)), at = i => (i / P) * 2 - 1;
  R.net(P, 2, (p, q) => { const u = at(p), k = sqrt(max(0.02, 1 - abs(u) ** 3.2)), t = q / 2; return [[u * l * 0.5 * (0.9 + 0.1 * t), side(u) * t, -3.2 * k * (0.45 + 0.55 * sin(t * 1.5))], [u * 0.5, 0.25 - 0.5 * (1 - t), -1]]; }, wood(s));
  for (let i = 0; i < masts; i++) {
    const x = l * (-0.27 + 0.27 * i), H = lerp(17, 25, hash(s, i, 31)) * (hash(s, i, 33) > 0.8 ? 0.45 : 1);
    R.pole([x, h * 0.5, 0], [x + 0.4, H, 0], 0.5, 0.24, wood(s + i), 4);
    if (H < 14) continue;
    for (const [v, w] of [[0.55, 6], [0.78, 4.2]]) { const k = 2.4 * (hash(s, i, v * 100) - 0.5); R.pole([x - w, H * v - k, 0], [x + w, H * v + k, 0], 0.22, 0.2, wood(s + 5)); }
    for (const q of [-1, 1]) R.rope([x, H * 0.95, 0], [x + q * l * 0.17, h * 0.66, 0], 0.11, wood(s + 7));
    // what is left of a sail
    if (hash(s, i, 35) > 0.45) { const w = 4.6, v = H * 0.55, r = j => hash(s, i, 40 + j); R.board([[x - w, v], [x - w * 0.8, v - 5 * r(1)], [x - w * 0.3, v - 2.5 - 3 * r(2)], [x + w * 0.1, v - 1.2], [x + w * 0.5, v - 4.5 * r(3) - 1], [x + w, v]].reverse(), p => ({ c: [0.27, 0.27, 0.22], sway: clamp((v - p[1]) / 14, 0, 0.4) }), { z: -0.3 }); }
  }
}

const M = {};
M.sky_parish = () => {
  const R = new Ring(), rock = shade(ROCK, 2);
  // the hill, and a lower one behind it
  R.land(-44, 46, 60, 6, (a, v) => { const D = lerp(128, 200, v); return [D, v ? hill(a, D) : -8]; }, (p, n, i) => ({ c: ROCK.map(v => v * (0.75 + 0.4 * hash(i, 3, 5))), ao: 0.8 }));
  R.land(-78, -14, 26, 2, (a, v) => [232, v ? lerp(-3, 11 * smooth(-80, -52, a) * smooth(-8, -34, a) + 2.4 * noise(a * 0.21, 3, 1, 9), v) : -8], rock);
  R.land(30, 84, 24, 2, (a, v) => [240, v ? lerp(-3, 9 * smooth(28, 48, a) * smooth(88, 60, a) + 2.2 * noise(a * 0.23, 5, 1, 9), v) : -8], rock);
  // the town, row above row
  let i = 0;
  for (const [D, n, A0, A1] of [[138, 13, -27, 33], [151, 16, -30, 36], [163, 17, -29, 34], [174, 15, -26, 31], [184, 10, -22, 27]])
    for (let k = 0; k < n; k++) { i++; const a = lerp(A0, A1, (k + 0.5 + 0.7 * (hash(i, 1, 51) - 0.5)) / n); if (D < 178 || abs(a - 2) > 9) house(R, a, D + 6 * (hash(i, 2, 51) - 0.5), i); }
  for (const [A0, A1, n] of [[-62, -34, 7], [44, 70, 7]]) for (let k = 0; k < n; k++) { i++; const a = lerp(A0, A1, (k + 0.5 + 0.6 * (hash(i, 1, 51) - 0.5)) / n); R.at(a, 226, 4 + 4 * hash(i, 2, 53)); boat(R, 11, 4.6, TARRED, { s: i }); if (hash(i, 5, 53) < 0.7) R.pane(0, 2.4, 0.9, 1.9, tone(i), { z: -0.9, glow: 0.9, code: 0.1 }); }
  cathedral(R, 2, 188, hill(2, 186) - 1);
  // the harbour wall: arches of stone, half of them down, a lamp on every pier that stands
  for (let k = 0; k < 11; k++) {
    const a = 72 + k * 6.2, D = 176 + 22 * sin(k * 0.45), h = 9.5 - 1.1 * hash(k, 1, 61), gone = [4, 7].includes(k);
    R.at(a, D, -3);
    R.board(gone ? [[-2.2, 0], [2.2, 0], [2, h * 0.45], [0.4, h * 0.6], [-1.9, h * 0.52]] : [[-2.3, 0], [2.3, 0], [1.9, h], [-1.9, h]], shade(ROCK, k), { d: 4 });
    if (!gone && ![3, 6, 10].includes(k)) { const w = (6.2 / 360) * TAU * D; R.board([[1.8, h - 2.6], [w * 0.28, h - 1.1], [w * 0.5, h - 0.6], [w * 0.72, h - 1.1], [w - 1.8, h - 2.6], [w - 1.8, h + 1], [1.8, h + 1]], shade(ROCK, k + 20), { d: 3 }); }
    if (!gone && k % 2 === 0) R.pole([0, h, 0], [0, h + 4.4, 0], 0.2, 0.16, wood(k)), R.pane(0, h + 3.4, 0.9, 1.3, TALLOW, { glow: 1, code: 0.1, z: -0.3 });
  }
  // the fleet
  wreck(R, 118, 206, { lean: -16, s: 3, l: 40, h: 8 });
  wreck(R, 141, 172, { lean: 11, s: 5, l: 30, turn: 24 });
  wreck(R, 162, 236, { lean: 22, s: 7, l: 44, h: 9 });
  wreck(R, 187, 188, { lean: -9, s: 9, l: 32, turn: -20 });
  wreck(R, 214, 222, { lean: 17, s: 11, l: 38 });
  wreck(R, -56, 168, { lean: -12, s: 13, l: 30, turn: 18 });
  // gallows where they dried the nets
  for (const [a, D] of [[232, 160], [238, 171], [246, 163], [252, 178]]) { R.at(a, D, -2); for (const x of [-7, 0, 7]) R.pole([x, 0, 0], [x + 0.3, 11, 0], 0.32, 0.26, wood(x + 9)); R.pole([-8.5, 10.6, 0], [8.5, 11.2, 0], 0.28, 0.28, wood(3)); R.net(6, 3, (p, q) => { const x = (p / 6) * 14 - 7; return [[x, 10.7 - q * (1.9 + 0.5 * sin(p * 2.1)), 0.2 * sin(p + q)], [0, 0.2, -1]]; }, (p, n) => ({ c: [0.2, 0.2, 0.17], sway: 0.02 * (11 - p[1]) })); }
  // the frames of the sea's bells, one behind another
  for (const [a, D, s] of [[-32, 212, 1], [97, 232, 2], [203, 168, 3], [262, 214, 4], [292, 186, 5]]) { R.at(a, D, 0); seabell(R, [0.2, 0.19, 0.17], BRONZE, { s, bell: 1 + 0.15 * (s % 3) }); }
  const m = R.mesh();
  console.log(`  sky_parish: ${m.idx.length / 3} triangles, ${m.lay.length} vertices`);
  return m;
};
export default () => Object.fromEntries(Object.entries(M).map(([k, f]) => [k, f()]));

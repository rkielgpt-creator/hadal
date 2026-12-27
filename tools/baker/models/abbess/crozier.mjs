// Ondrel's staff: the tusk of a narwhal, five metres of it, and for a crook the shell of a nautilus a metre and a quarter across, sliced on both sides like a
// specimen, so that one looks between its walls into the fog. +Z is the head, x = 0 the plane of the crook. In its middle hangs the night-light, and the little tube
// that runs through every wall of the shell carries its light outward from chamber to chamber. Everything on it that could make a noise has been wrapped.
import { Group, ball, cut, hash, limb, ring, rope } from '../../sdf.mjs';
import { join, make } from '../../mesh.mjs';
import { f3, ivory, felt, linen, n3, o3, silver, spot } from '../../matter.mjs';
import { strips } from '../../strips.mjs';
import { LAY, LURE, NACRE, TAU, V, clamp, lerp, smooth } from './frame.mjs';
const { PI, abs, atan2, cos, exp, floor, hypot, max, min, round, sin, sqrt } = Math;

// ───── the true spiral of the shell. s: how far round it has come, from the knop inward
const C = [0, LURE[1], LURE[2]], S0 = PI + 0.53, R0 = 0.742, GROW = 0.152, END = 11.2, LAMP = 0.088;
const rad = s => R0 * exp(-GROW * s), at = (s, r, x = 0) => [x, C[1] + cos(S0 - s) * r, C[2] + sin(S0 - s) * r], half = s => 0.054 * (rad(s) / R0) ** 0.6, wall = s => 0.03 * (rad(s) / R0) ** 0.75;
const none = () => [[0, 1]], PEARL = NACRE(4), SILVER = (s => ({ ...s, metal: 0.72, lay: LAY.brass, scl: 5, look(t, x, y, z) { s.look(t, x, y, z); t.metal *= 0.72; t.rough = max(t.rough, 0.3); } }))(silver({ tarnish: 0.1, wear: 0.9, seed: 5 })), IVORY = ivory({ age: 0.7, cracks: 0.4, seed: 3 });
// a face between two edges: out says which way it looks
const facing = (q, out) => { const p = q.at(0.5, 0.5), a = V.sub(q.at(0.52, 0.5), p), b = V.sub(q.at(0.5, 0.52), p); return { ...q, turn: V.dot(V.cross(b, a), out) < 0 }; };
// a flat bar along a line of places: its four sides, each with an edge of its own. path(v) → { p, n: across its thickness, x half its width, t half its thickness }
function bar4(path, nv, long, o) {
  const X = [1, 0, 0], side = (f, out, k) => facing({ nu: 1, nv, bones: none, seed: o.seed + k, at: f, flat: (u, v) => [(u - 0.5) * (k < 2 ? 2 * path(v).x : 2 * path(v).t), v * long], under: 0, sparse: o.sparse, ...o.of(k) }, out(path(0.5)));
  return [
    side((u, v) => { const q = path(v); return V.add(V.mad(q.p, q.n, q.t), V.mul(X, (u * 2 - 1) * q.x)); }, q => q.n, 0),
    side((u, v) => { const q = path(v); return V.add(V.mad(q.p, q.n, -q.t), V.mul(X, (u * 2 - 1) * q.x)); }, q => V.mul(q.n, -1), 1),
    side((u, v) => { const q = path(v); return V.add(V.mad(q.p, q.n, (u * 2 - 1) * q.t), V.mul(X, q.x)); }, () => X, 2),
    side((u, v) => { const q = path(v); return V.add(V.mad(q.p, q.n, (u * 2 - 1) * q.t), V.mul(X, -q.x)); }, () => [-1, 0, 0], 3),
  ];
}
// ───── the outer wall, wound twice about the lamp
const NW = 46, turnAt = v => END * v ** 0.93, pearly = (t, x, y, s) => { const g = n3(x * 300, y * 300, s, 81), m = f3(x * 18, y * 9, s, 82); t.c = V.lerp(t.c, [0.5, 0.42, 0.34], 0.3 * smooth(0.1, 0.5, m)); t.c = V.mul(t.c, (0.95 + 0.1 * g) * lerp(0.6, 1.05, t.ao)); };
function shell() {
  const path = v => { const s = turnAt(v), p = at(s, rad(s)), a = S0 - s; return { p, n: [0, cos(a), sin(a)], x: half(s), t: wall(s) / 2 }; }, long = 6.6;
  const edge = (t, y) => { const claw = smooth(0.3, 0.42, abs(((y / 0.115) % 1) - 0.5)); return claw; };
  return bar4(path, NW, long, { seed: 1, sparse: [[0, 1], Array.from({ length: 16 }, (_, i) => round((i / 15) * NW))], of: k => ({
    paint: k === 1 ? PEARL : k === 0 ? { c: [0.84, 0.78, 0.68], rough: 0.32, soft: 0.25, lay: LAY.ivory, scl: 5 } : SILVER,
    last(t, u, v, side, [x, y]) {
      const s = turnAt(v), e = (0.5 - abs(u - 0.5)) * 2 * half(s);
      if (k === 0) {
        // the skin of the shell: flames of brown that run in from both sides, and growth lines
        const f = n3(y * 9, 1, 2, 83), z = o3(y * 13 + 2.2 * (u - 0.5) + f, u * 2.2, 3, 84), flame = smooth(-0.05, 0.16, z + 0.25 * abs(u - 0.5) - 0.1);
        t.c = V.lerp([0.86, 0.79, 0.68], [0.47, 0.19, 0.08], flame * 0.9);
        t.c = V.lerp(t.c, [0.95, 0.9, 0.82], 0.25 * smooth(0.2, 0.9, sin(y * 380 + 4 * f)));
        t.rough = 0.26 + 0.14 * n3(x * 90, y * 40, 4, 85);
        const claw = edge(t, y), band = 0.009 + 0.016 * claw;
        if (e < band) { t.c = [0.74, 0.74, 0.72]; t.metal = 0.45; t.rough = 0.36; } else if (e < band + 0.004) t.c = V.mul(t.c, 0.35);
      } else if (k === 1) pearly(t, x, y, 1);
      t.c = V.mul(t.c, lerp(0.7, 1, t.ao));
    },
  }) });
}
// ───── the walls between the chambers, each a shallow bowl that opens outward
const SEPTA = []; for (let s = 1.15, i = 0; s < END - 0.35; i++) { SEPTA.push(s); s += lerp(0.43, 0.36, i / 28); }
const inner = s => max(rad(s + TAU) + wall(s + TAU) / 2, LAMP + 0.028);
const septum = (s, u) => { const a = rad(s) - wall(s) / 2, b = inner(s), r = lerp(a, b, u); return at(s + (0.55 * sin(u * PI) - 0.1 * u) * 0.42 * ((a - b) / rad(s)) * 1.15, r); };
function septa() {
  return SEPTA.flatMap((s, i) => {
    const nv = rad(s) > 0.3 ? 5 : 3, th = lerp(0.0062, 0.0034, i / 28), long = rad(s) - inner(s), path = v => { const p = septum(s, v), d = V.norm(V.sub(septum(s, min(1, v + 0.02)), septum(s, max(0, v - 0.02)))); return { p, n: V.cross([1, 0, 0], d), x: half(s) * lerp(0.96, 0.86, v), t: th }; };
    return bar4(path, nv, long, { seed: 10 + i * 4, of: k => ({ sparse: [[0, 1], k > 1 ? [0] : [0, nv]], paint: PEARL, last(t, u, v, side, [x, y]) { pearly(t, x, y, i); t.c = V.lerp(t.c, [0.36, 0.2, 0.12], 0.7 * smooth(0.12, 0.0, min(v, 1 - v))); if (k > 1) { t.c = V.mul(t.c, 0.92); t.rough = 0.4; } } }) });
  });
}
// ───── the little tube: its light goes out from the lamp and fades
const siph = s => septum(s, 0.52), POINTS = [...SEPTA, END - 0.12].reverse();
function siphuncle() {
  const L = [], glow = i => lerp(1, 0.1, (i / (POINTS.length - 1)) ** 0.7);
  POINTS.forEach((s, i) => {
    const p = siph(s), r = lerp(0.0095, 0.02, i / POINTS.length), q = i + 1 < POINTS.length ? siph(POINTS[i + 1]) : null, d = V.norm(V.sub(q || p, q ? p : siph(POINTS[i - 1]))), n = V.cross([1, 0, 0], d);
    L.push({ nu: 4, nv: 2, closed: true, bones: none, seed: 200 + i, lit: glow(i), sparse: [[0, 1], [0]], lay: LAY.glass, scl: 4, paint: { c: [0.75, 0.95, 1], rough: 0.15 }, at: (u, v) => { const a = u * TAU, z = (v - 0.5) * 2, e = sqrt(max(0, 1 - z * z)); return V.add(V.mad(p, d, z * r * 1.35), V.mul(V.add(V.mul([1, 0, 0], cos(a)), V.mul(n, sin(a))), e * r)); }, flat: (u, v) => [u * 0.05, v * 0.03], last(t, u, v) { t.c = V.lerp([0.4, 0.75, 0.9], [0.9, 1, 1], 1 - abs(v - 0.5) * 2); t.rough = 0.12; } });
    if (q) L.push({ nu: 3, nv: 1, closed: true, bones: none, seed: 240 + i, lit: glow(i) * 0.45, sparse: [[0, 1], [0]], lay: LAY.glass, scl: 4, paint: { c: [0.5, 0.75, 0.85], rough: 0.2 }, at: (u, v) => { const a = u * TAU; return V.add(V.lerp(p, q, v), V.mul(V.add(V.mul([1, 0, 0], cos(a)), V.mul(n, sin(a))), r * 0.3)); }, flat: (u, v) => [u * 0.02, v * 0.1], last(t) { t.c = [0.55, 0.8, 0.88]; } });
  });
  return L;
}
// ───── thorns, as a murex has them: hollow, bent back
function thorns() {
  const L = [], LONGS = [0.16, 0.1, 0.19, 0.075, 0.21, 0.14, 0.2, 0.09, 0.15, 0.11];
  LONGS.forEach((len, i) => {
    const s = 0.62 + i * 0.47, broken = i === 3 || i === 7, p = at(s, rad(s) + wall(s) * 0.2, (hash(i, 1, 1, 90) - 0.5) * 0.03), a = S0 - s, out = [0, cos(a), sin(a)], back = [0, -sin(a) * -1, cos(a) * -1], r = 0.024 * (0.7 + len * 2), nv = broken ? 2 : 3;
    const line = v => V.add(V.add(p, V.mul(out, len * v * (1 - 0.18 * v))), V.mul(back, -0.42 * len * v * v));
    L.push({ nu: 5, nv, closed: true, bones: none, seed: 300 + i, far: 4, paint: { c: [0.8, 0.74, 0.64], rough: 0.4, soft: 0.2, lay: LAY.ivory, scl: 6 }, at: (u, v) => { const w = v * (broken ? 0.55 : 1), q = line(w), d = V.norm(V.sub(line(w + 0.02), line(w - 0.02))), n = V.cross([1, 0, 0], d), A = u * TAU, k = r * lerp(1, 0.04, w ** 0.8); return V.add(q, V.mul(V.add(V.mul([1, 0, 0], cos(A) * 0.85), V.mul(n, sin(A))), k)); }, flat: (u, v) => [u * r * 5, v * len], fine: (x, y, u) => 0.0012 * abs(sin(u * TAU * 3)) + 0.0006 * n3(x * 200, y * 60, i, 91), last(t, u, v) { const w = v * (broken ? 0.55 : 1); t.c = V.lerp([0.5, 0.24, 0.13], [0.9, 0.84, 0.74], smooth(0.05, 0.6, w)); t.c = V.lerp(t.c, [0.36, 0.15, 0.1], 0.6 * smooth(0.4, 0, abs(sin(u * TAU * 1.5)))); t.rough = 0.36; } });
  });
  return L;
}
// ───── the lamp: thick old glass in a net of cord, and in it the lure of a deep-sea fish
function lamp() {
  const NU = 10, NV = 7;
  return [{ nu: NU, nv: NV, closed: true, bones: none, seed: 400, lit: 0.9, far: 40, lay: LAY.glass, scl: 3, paint: { c: [0.7, 0.92, 0.95], rough: 0.12 }, at: (u, v) => { const a = u * TAU, b = v * PI; return V.add(C, [cos(a) * sin(b) * LAMP, sin(a) * sin(b) * LAMP, cos(b) * LAMP]); }, flat: (u, v) => [u * TAU * LAMP, v * PI * LAMP],
    last(t, u, v) {
      const d = V.norm(V.sub(t.p, C)), w = atan2(d[1], d[0]), h = d[2], m = abs(sin(w * 4 + h * 5)), k = abs(sin(w * 4 - h * 5)), cord = max(smooth(0.2, 0.07, m), smooth(0.2, 0.07, k));
      const side = min(hypot(d[1], d[2] * 0.62 + 0.12), 1), flame = smooth(0.62, 0.1, side);
      t.c = V.lerp([0.2, 0.42, 0.5], [0.95, 1, 1], flame); t.c = V.lerp(t.c, [0.2, 0.14, 0.08], cord * 0.95); t.rough = lerp(0.1, 0.8, cord);
    }, fine: (x, y, u, v) => { const w = u * TAU, h = cos(v * PI); return 0.0016 * max(smooth(0.24, 0.05, abs(sin(w * 4 + h * 5))), smooth(0.24, 0.05, abs(sin(w * 4 - h * 5)))); } }];
}
// ───── the tusk
const TOP = 2.16, FOOT = -2.02, round_ = z => 0.0385 + 0.0009 * n3(z * 1.7, 1, 1, 92), WORN = z => smooth(-0.75, -0.45, z) * smooth(1.1, 0.8, z), COLLARS = [-1.28, 1.12, 1.86];
// five ridges, no two as broad as each other, that wind to the left, once round in a metre: that is how a narwhal's tusk grows
const RIDGES = [0, 0.17, 0.41, 0.6, 0.83, 1], groove = (a, z) => { const q = ((((a + (z / 1.02) * TAU + 0.16 * n3(z * 2.2, 1, 1, 93)) / TAU) % 1) + 1) % 1; let i = 0; while (q > RIDGES[i + 1]) i++; const w = (RIDGES[i + 1] - RIDGES[i]) * 0.24, d = min(q - RIDGES[i], RIDGES[i + 1] - q) * 0.24; return [d, w / 2]; };
const crack = (x, y) => smooth(0.045, 0.01, abs(o3(x * 24, y * 1.5, 2, 95))) * smooth(0.05, 0.3, n3(x * 8, y * 1.7, 3, 96));
function tusk() {
  const NV = 9, L = TOP - FOOT;
  return [{ nu: 10, nv: NV, closed: true, bones: none, seed: 500, sparse: [Array.from({ length: 11 }, (_, i) => i), [0, NV]], paint: { ...IVORY, lay: LAY.wax + 128, scl: 4 }, at: (u, v) => { const a = -u * TAU, z = FOOT + L * v, r = round_(z); return [cos(a) * r, sin(a) * r, z]; }, flat: (u, v) => [u * TAU * 0.0385, v * L],
    fine: (x, y, u, v) => {
      const z = FOOT + L * v, w = WORN(z), c = COLLARS.find(c => abs(z - c) < 0.05);
      if (c !== undefined) return 0.0008 * abs(sin(u * TAU * 4 + sin((z - c) * 120) * 1.4)) * smooth(0.036, 0.03, abs(z - c)) + 0.0012 * smooth(0.004, 0.001, abs(abs(z - c) - 0.041));
      const [d, half] = groove(-u * TAU, z);
      return lerp(1, 0.3, w) * (0.0042 * smooth(0, 0.0085, d) + 0.0012 * smooth(0, half, d) + 0.0005 * n3(x * 150, y * 14, 1, 94)) - 0.0012 * crack(x, y);
    },
    last(t, u, v, side, [x, y]) {
      const z = FOOT + L * v, w = WORN(z), g = n3(x * 300, y * 300, 5, 97), m = f3(x * 20, y * 3, 6, 98), c = COLLARS.find(c => abs(z - c) < 0.05);
      if (c !== undefined) { const d = abs(z - c), k = abs(sin(u * TAU * 4 + sin((z - c) * 120) * 1.4)); t.metal = 0.6; t.c = V.mul([0.84, 0.83, 0.8], lerp(0.45, 1.05, clamp(k * 1.4 + 0.3 * m))); t.rough = 0.3 + 0.2 * m; if (d > 0.045) { t.metal = 0; t.c = [0.09, 0.07, 0.05]; t.rough = 0.7; } return; }
      const [d] = groove(-u * TAU, z), low = smooth(0.0075, 0.0005, d);
      let q = V.lerp([0.88, 0.86, 0.8], [0.72, 0.67, 0.58], clamp(0.3 + 0.9 * m));
      q = V.lerp(q, [0.56, 0.49, 0.39], 0.5 * smooth(0.011, 0.003, d) * (1 - 0.5 * w));
      q = V.lerp(q, [0.3, 0.23, 0.17], low * lerp(0.86, 0.45, w));
      q = V.lerp(q, [0.94, 0.91, 0.84], 0.4 * w * smooth(0.004, 0.012, d));
      q = V.lerp(q, [0.34, 0.24, 0.16], 0.45 * crack(x, y));
      t.c = V.mul(q, 0.95 + 0.1 * g); t.rough = clamp(lerp(0.6, 0.2, max(w, smooth(0.006, 0.016, d) * 0.6)) + 0.1 * g + 0.2 * low, 0.12, 0.85); t.metal = 0;
    } }];
}
// ───── bells with their tongues wrapped in linen
function bells() {
  const L = [];
  [[4.05, 0.11], [4.48, 0.15], [4.95, 0.1]].forEach(([s, drop], i) => {
    const top = at(s, rad(s) + wall(s) * 0.5), c = V.add(top, [0, 0, -drop]), r = 0.026 + 0.004 * (i % 2), prof = [[0.12, 0], [0.5, -0.12], [0.72, -0.6], [0.86, -1.2], [1.12, -1.62]];
    L.push({ nu: 6, nv: prof.length - 1, closed: true, bones: none, seed: 600 + i, far: 5, paint: SILVER, at: (u, v) => { const q = min(v * (prof.length - 1), prof.length - 1.001), k = floor(q), [a, z] = V.lerp([...prof[k], 0], [...prof[k + 1], 0], q - k), w = -u * TAU; return V.add(c, [cos(w) * a * r, sin(w) * a * r, z * r]); }, flat: (u, v) => [u * r * 6, v * r * 2], last(t, u, v) { t.c = V.mul(t.c, lerp(0.55, 1, smooth(0, 0.3, v))); } });
    L.push({ nu: 4, nv: 2, closed: true, bones: none, seed: 610 + i, far: 2, paint: { c: [0.74, 0.7, 0.6], rough: 0.9, lay: LAY.cloth, scl: 14 }, at: (u, v) => { const w = -u * TAU, a = [0.35, 0.62, 0.05][round(v * 2)], z = [-1.2, -1.75, -2.35][round(v * 2)]; return V.add(c, [cos(w) * a * r, sin(w) * a * r, z * r]); }, flat: (u, v) => [u * 0.1, v * 0.05], last(t, u, v) { t.c = V.lerp(t.c, [0.4, 0.33, 0.24], 0.5 * smooth(0.3, 0.05, abs(sin(v * 9 + u * 6)))); } });
    for (const q of [0, 1]) L.push({ nu: 1, nv: 1, bones: none, seed: 620 + i * 2 + q, under: 1, far: 2, paint: SILVER, at: (u, v) => V.add(V.lerp(top, c, v), V.mul(q ? [1, 0, 0] : [0, 1, 0], (u - 0.5) * 0.008)), flat: (u, v) => [u * 0.008, v * drop], last(t, u, v, side, [x, y]) { const k = abs(sin(y * 190 + (q ? 1.57 : 0))); t.c = V.mul([0.7, 0.69, 0.67], lerp(0.15, 1, k)); t.metal = 1; t.rough = 0.4; } });
  });
  return L;
}
// ───── the knop: cast silver, leaves of kelp, and four faces asleep
function knop() {
  const z0 = 2.17, G = [limb([0, 0, z0 - 0.105], [0, 0, z0 + 0.1], [[0, 0.041], [0.12, 0.05], [0.3, 0.052], [0.55, 0.066], [0.8, 0.05], [1, 0.044]], { side: [1, 0, 0], paint: SILVER, k: 0.004 }), ring([0, 0, z0 - 0.09], 0.044, 0.007, { to: [0, 0, 1], paint: SILVER, k: 0.002 }), ring([0, 0, z0 + 0.085], 0.046, 0.007, { to: [0, 0, 1], paint: SILVER, k: 0.002 })];
  for (let i = 0; i < 4; i++) {
    const a = (i + 0.5) * TAU / 4, o = [cos(a), sin(a), 0], s = [-sin(a), cos(a), 0], p = (x, z, d) => V.add(V.add(V.mul(o, d), V.mul(s, x)), [0, 0, z0 + 0.005 + z]);
    G.push(ball(p(0, 0, 0.056), [0.025, 0.034, 0.024], { to: [0, 0, 1], side: s, paint: SILVER, k: 0.004 }), ring(p(0, 0.001, 0.064), 0.031, 0.0055, { to: o, paint: SILVER, k: 0.003 }), ball(p(0, -0.002, 0.0805), [0.0042, 0.0105, 0.0055], { to: [0, 0, 1], side: s, paint: SILVER, k: 0.003 }), ball(p(0, -0.0175, 0.076), [0.0085, 0.003, 0.0045], { to: [0, 0, 1], side: s, paint: SILVER, k: 0.002 }));
    // the lids are down
    for (const q of [-1, 1]) G.push(ball(p(q * 0.0105, 0.0045, 0.0752), [0.0078, 0.0052, 0.0055], { to: [0, 0, 1], side: s, paint: SILVER, k: 0.0015 }));
    const b = a + TAU / 8, O = [cos(b), sin(b), 0], T = [-sin(b), cos(b), 0];
    for (const q of [-1, 0, 1]) G.push(rope([V.add(V.mul(O, 0.05), [0, 0, z0 - 0.09]), V.add(V.add(V.mul(O, 0.06), V.mul(T, q * 0.01)), [0, 0, z0 - 0.045]), V.add(V.add(V.mul(O, 0.066), V.mul(T, q * 0.017)), [0, 0, z0 + 0.02 - 0.014 * abs(q)]), V.add(V.add(V.mul(O, 0.074), V.mul(T, q * 0.021)), [0, 0, z0 + 0.075 - 0.028 * abs(q)])], [0.006, 0.009, 0.0085, 0.003], { n: 9, paint: SILVER, k: 0.002 }));
  }
  return make(new Group(G), { h: 0.0034, tris: 420, tris2: 44, hue: 0, name: 'knop' });
}
// ───── the foot: a ferrule of horn, a piece of felt folded round it and tied with a ribbon, so that nobody wakes
function foot() {
  const z = -2.12, FELT = felt({ c: [0.4, 0.37, 0.36], dirt: 0.5, seed: 8 }), RIB = { c: [0.55, 0.2, 0.24], rough: 0.55, lay: LAY.cloth, scl: 14 };
  const G = [limb([0, 0, z + 0.04], [0, 0, z + 0.29], [[0, 0.038], [0.1, 0.05], [0.45, 0.05], [0.68, 0.046], [0.78, 0.041], [0.87, 0.05], [1, 0.058]], { side: [1, 0, 0], paint: FELT, k: 0.004, bump: (x, y, q) => 0.003 * sin(atan2(y, x) * 9 + 2 * n3(x * 30, y * 30, q * 20, 99)) * smooth(z + 0.02, z + 0.1, q) + 0.002 * n3(x * 60, y * 60, q * 60, 100), amp: 0.006 })];
  G.push(ring([0, 0, z + 0.229], 0.0425, 0.005, { to: [0, 0, 1], paint: RIB, k: 0.002 }));
  for (const s of [-1, 1]) G.push(rope([[0.044, 0, z + 0.229], [0.058, s * 0.022, z + 0.243], [0.056, s * 0.04, z + 0.233], [0.05, s * 0.018, z + 0.223], [0.044, 0, z + 0.229]], 0.0042, { n: 14, paint: RIB, k: 0.002 }), rope([[0.045, 0, z + 0.229], [0.056, s * 0.012, z + 0.2], [0.059, s * 0.02, z + 0.165], [0.056, s * 0.018, z + 0.135]], [0.004, 0.0045, 0.004, 0.0035], { n: 9, paint: RIB, k: 0.002 }));
  return make(new Group(G), { h: 0.0036, tris: 260, tris2: 34, hue: 0, name: 'foot' });
}
export const fine = (p, n) => (p[2] > 2.29 ? 1.4 : p[2] > 2.06 && hypot(p[0], p[1]) < 0.1 ? 2.8 : p[2] > 2.02 ? 1.4 : p[2] < -1.8 ? 1.6 : 1);
export const mm = 4.5;
export default () => {
  const L = [...shell(), ...septa(), ...siphuncle(), ...thorns(), ...lamp(), ...tusk(), ...bells()], m = strips(L, { cell: 0.012, far: 0.2, amount: 0.75, contact: false });
  for (let i = 0; i < m.lay.length; i++) { const q = L[round(m.par[i * 3 + 2]) & 4095]; if (q.lit) { m.mat[i * 4 + 2] = q.lit; m.mat[i * 4] = 1; } }
  // from afar the string of lights is one bright ribbon from bead to bead
  const side = {}, line = []; for (let i = 0; i < m.lay.length; i++) { const q = L[round(m.par[i * 3 + 2]) & 4095], k = q.seed - 200; if (k >= 0 && k < 40 && abs(m.par[i * 3 + 1] - 0.5) < 0.01) (side[k] ||= {})[round(m.par[i * 3] * 4)] = i; }
  for (let k = 0; k + 1 < POINTS.length; k++) { const [a, b, c, d] = [side[k][1], side[k][3], side[k + 1][1], side[k + 1][3]]; line.push(a, b, c, c, b, d, a, c, b, c, d, b); }
  m.idx2 = Uint32Array.from([...m.idx2, ...line]);
  delete m.bi; delete m.bw;
  // what the far version leaves out are the thin edges of the chamber walls, which nobody sees from there: far: true answers for that (parts.mjs would have to pass it on)
  const all = Object.assign(join(m, knop(), foot()), { far: true });
  console.log(`  crozier: ${all.idx.length / 3} → ${all.idx2.length / 3} triangles, ${SEPTA.length} chambers`);
  return all;
};

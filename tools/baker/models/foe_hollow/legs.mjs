// Trousers with the sea still in them, and the boots that keep him down. The wool is a size too large and hangs in bags over the knees and in rings over the
// boots. His right shin was broken once: it is splinted with two slats and wound in linen. On the left an eaten greave of three lames, and over the knee, for
// want of a cop, the shell of a great scallop, tied on. Boots of a helmet diver: a laced shaft, a brass cap gone green, a lead sole with an edge to it.
import { TAU, V, clamp, hash, lerp, noise, smooth, ball, box, plate, cut, curve, mirror, Group } from '../../sdf.mjs';
import { f2, n3, over, quilting, rivets, shellfish, silt, stain, stitches } from '../../matter.mjs';
import { join } from '../../mesh.mjs';
import { strips } from '../../strips.mjs';
import { B, RIGHT, PLATE, EDGE, GREEN, TRIM, LEAD, HIDE, WOOL, LINEN, ROPE, OAK, hard, sea, limbOf, girth, bent, soft, strap, buckle, forge } from './frame.mjs';
import { sewn } from './maw.mjs';
import { written, crests } from './arms.mjs';
const { sin, cos, abs, max, min, floor, sqrt, hypot, PI, exp } = Math;

const [H, K, A] = [B[14], B[15], B[16]].map(b => b.slice(0, 3)), L = limbOf(H, K, [0, 0, 1], [1, 0, 0]), N = limbOf(K, A, [0, 0, 1], [1, 0, 0]); // angle 0 in front, a quarter turn on outside
const swap = s => mirror(s, RIGHT);

// ───── trousers
const THIGH = girth([[-0.03, 0.084, 0.084, 0.086, 0.07], [0.02, 0.097, 0.099, 0.104, 0.08], [0.1, 0.104, 0.108, 0.112, 0.085], [0.2, 0.102, 0.107, 0.107, 0.085], [0.29, 0.105, 0.105, 0.099, 0.086], [0.355, 0.111, 0.103, 0.094, 0.087], [0.41, 0.107, 0.098, 0.089, 0.084], [0.45, 0.095, 0.09, 0.087, 0.078], [0.48, 0.088, 0.085, 0.085, 0.074]]);
const SHIN = girth([[-0.03, 0.09, 0.086, 0.084, 0.074], [0.015, 0.095, 0.0905, 0.089, 0.079], [0.041, 0.092, 0.088, 0.088, 0.078], [0.057, 0.0755, 0.0755, 0.0835, 0.0695], [0.11, 0.0705, 0.076, 0.087, 0.071], [0.18, 0.068, 0.073, 0.083, 0.069], [0.26, 0.066, 0.066, 0.071, 0.063], [0.33, 0.062, 0.06, 0.063, 0.057]]);
// from the fork down and out; the bag over the knee, that has slid down on itself; and the crush behind it
const FALL = [[-1.3, 0.025, 0.35, 0.2, 0.027, 0.016], [-1.45, 0.07, -0.25, 0.27, 0.025, 0.013], [-1.5, 0.045, -2.9, 0.2, 0.027, 0.0155], [1.85, 0.02, 0.55, 0.19, 0.027, 0.0125], [2.5, 0.03, 1.55, 0.265, 0.027, 0.0135], [-1.15, 0.292, 1.05, 0.338, 0.026, 0.0175], [-1.25, 0.352, 0.85, 0.386, 0.022, 0.0175], [-0.8, 0.404, 1.3, 0.424, 0.02, 0.0145], [3.0, 0.425, 1.35, 0.352, 0.021, 0.0175], [3.2, 0.425, 4.85, 0.357, 0.021, 0.0175], [2.9, 0.382, 1.55, 0.278, 0.023, 0.0135], [3.3, 0.377, 4.65, 0.27, 0.023, 0.0135], [0.45, 0.14, 1.35, 0.3, 0.025, 0.0105]];
const HEAP = [[3.0, 0.016, 1.4, 0.05, 0.017, 0.013], [3.2, 0.018, 4.8, 0.052, 0.017, 0.013], [-1.5, 0.022, 0.9, 0.034, 0.018, 0.0125], [-0.6, 0.044, 1.6, 0.03, 0.015, 0.0095], [1.0, 0.1, 3.4, 0.125, 0.015, 0.009]];
const loose = (y, q, s) => 0.004 * noise(cos(q) * 1.6 + s, y * 17, sin(q) * 1.6, 62);
const thighR = [0, 1].map(R => { const c = crests(FALL.map(f => [f[0] + R * 0.22, f[1] + R * 0.008, f[2] + R * 0.12, ...f.slice(3)])); return written((y, q) => (y < -0.005 ? sqrt(max(0.001, 1 - ((-0.005 - y) / 0.03) ** 2)) : 1) * (THIGH(y, q) - 0.003 + c(y, q) + loose(y, q, R * 7)), -0.04, 0.49); });
const shinR = [0, 1].map(R => { const c = crests(HEAP); return written((y, q) => SHIN(y, q) - 0.002 + c(y, q) * (R ? 0.6 : 1) + loose(y, q, 4 + R * 7), -0.04, 0.36); });
// round the ankles silt has dried in the wool, and higher up salt
const muddy = p => silt(p, { up: 0.16, corners: 0.34, below: 0.012, splash: 0.13 });
const wool = (seed, l, r) => muddy(stitches(WOOL(seed, { c: [0.32, 0.29, 0.235], worn: 0.75, damp: 0.35, salt: 0.45 }), { on: { line: Array.from({ length: 11 }, (_, i) => l.at(PI / 2 + 0.04 * sin(i), i * 0.045, r)), out: [1, 0, 0] }, rows: [-0.004, 0.004], every: 0.009, long: 0.0052, thread: [0.42, 0.37, 0.28], gone: 0.15 }));

// ───── linen, wound from the ankle up and not very well: every turn is a step
const WRAP = girth([[0.03, 0.072, 0.074, 0.082, 0.069], [0.1, 0.07, 0.078, 0.086, 0.073], [0.18, 0.0655, 0.0715, 0.078, 0.0675], [0.27, 0.0605, 0.0625, 0.066, 0.059], [0.33, 0.06, 0.06, 0.063, 0.057]]), TURN = 0.037;
const turnAt = (y, q) => { const k = y / TURN + q / TAU + 0.16 * noise(cos(q) * 1.3, sin(q) * 1.3, y * 9, 63); return [floor(k), k - floor(k)]; };
const wrapR = written((y, q) => { const [i, f] = turnAt(y, q); const splint = 0.0055 * (smooth(0.3, 0.18, abs(q - 1.75)) + smooth(0.3, 0.18, abs(q + 1.35))); return WRAP(y, q) + splint + 0.0042 * (1 - f) * smooth(0, 0.1, f) + 0.0016 * noise(i * 7.1, q * 2.4, 3, 64) + 0.0011 * sin(q * 9 + i * 2 + f * 5) * f; }, 0.0, 0.36, 0.0016);
const bandaged = seed => { const p = LINEN(seed, { c: [0.62, 0.575, 0.47], dirt: 0.55, worn: 0.6, salt: 0.5 }); return muddy(over(p, { look(t, x, y, z) { const [q, h] = N.into(-x, y, z), [i, f] = turnAt(h, q), n = f2(x * 45, y * 45, z * 45, 65), g = n3(i * 3.3, 1, 1, 66); t.c = V.mul(t.c, lerp(0.42, 1, smooth(0.0, 0.16, f)) * (1 - 0.35 * smooth(0.75, 1, f)) * (0.86 + 0.24 * g)); const old = smooth(0.1, 0.5, n + 0.6 - abs(h - 0.14) * 8); t.c = V.lerp(t.c, V.mul([0.4, 0.27, 0.17], 0.75 + 0.4 * n), old * 0.4); } })); };

// ───── the greave: three lames that overlap downward
const GREAVE = girth([[0.03, 0.08, 0.077, 0.083, 0.072], [0.1, 0.0785, 0.083, 0.0915, 0.077], [0.16, 0.0755, 0.082, 0.092, 0.0765], [0.22, 0.072, 0.0765, 0.085, 0.0715], [0.3, 0.0715, 0.0695, 0.0735, 0.0665]]);
// iron so near the ground sees only dark ground: it has to be told that there is a sea above it
const gleam = p => over(p, { look(t) { if (t.metal > 0.3) { t.c = V.mul(t.c, 1.4); t.rough = min(t.rough, 0.42); } else t.c = V.mul(t.c, 1.12); } });
function greave() {
  const S = [], Q = [], keel = q => 0.0065 * max(0, 1 - abs(q) / 0.5) ** 1.5;
  const HOLE = [[0, -0.7, 0.115, 0.012], [2, 0.95, 0.268, 0.014], [2, -0.35, 0.292, 0.012]];
  [[0.052, 0.143, 0.0058], [0.128, 0.226, 0.003], [0.21, 0.303, 0.0002]].forEach(([a, b, o], i) => {
    const nail = [-1.05, -0.4, 0.4, 1.05].flatMap(q => [[q * 0.08, a + 0.011]]), dent = (y, q) => 0.0026 * noise(y * 22, q * 1.6, i + 3, 67) - 0.005 * smooth(0.45, 0.8, noise(y * 14, q * 2, i * 3 + 9, 68));
    S.push(bent(N, { r: (y, q) => GREAVE(y, q) + o + keel(q) + dent(y, q), mid: 0.12, half: y => 1.72 - 0.2 * smooth(a + 0.05, b, y), from: q => a + 0.01 * (1 - cos(q)), to: q => b + 0.008 * cos(q) - 0.004, flare: [0.001, 0.0045, 0.02], roll: [i ? 0 : 0.0028, 0.0028, 0], thick: 0.0036, corner: 0.012, solid: 0.011, bone: 15,
      bite: (h, q) => 0.0045 + 0.011 * noise(h * 34 + i * 3, q * 3.2, 5, 69) + 0.012 * smooth(0.35, 0.75, noise(h * 17, q * 2.1, i + 6, 70)),
      edge: (h, q) => HOLE.reduce((m, [k, q0, y0, r]) => (k === i ? min(m, hypot((q - q0) * 0.08, (h - y0) * 0.8) - r * (0.8 + 0.5 * noise(q * 14, h * 160, k, 71))) : m), 1) },
    { paint: gleam(rivets(stain(EDGE(421 + i, { rust: 0.24, c: [0.42, 0.43, 0.44], wear: 1, pits: 0.55, grime: 0.4 }), { kind: 'rust', from: nail.map(([u]) => N.at(u / 0.08, a + 0.012, 0.085)), long: 0.07, amount: 0.45 }), { on: { round: 0.08 }, r: 0.0044, high: 0.002, of: TRIM(426), at: nail })) }));
  });
  const all = (y, q) => max(GREAVE(y, q) * (abs(q - 0.12) < 1.7 ? 1.06 : 0.93), shinR[0](y, q));
  for (const [y, w, q, seed] of [[0.092, 0.019, 2.5, 431], [0.247, 0.018, 2.35, 433]]) {
    S.push(strap(N, all, y, w, muddy(HIDE(seed, { kind: 'belt', wear: 0.7, cracks: 0.7 })), 15, { climb: y > 0.2 ? 0.005 : -0.004, lift: 0.003 }));
    Q.push(...buckle(N.at(q, y + (y > 0.2 ? 0.005 : -0.004) * sin(q), all(y, q) + 0.0046), N.out(q), N.side(q), w, 15, seed, { end: 0.036, R: 0.08 }));
  }
  return [S, Q];
}

// ───── the boot. h runs from the heel (0) to the toe (.31) along the ground; angle 0 is up
const F = limbOf([0.143, 0.03, -0.1], [0.153, 0.03, 0.21], [0, 1, 0], [1, 0, 0]);
const SHAFT = girth([[0.2, 0.069, 0.069, 0.074, 0.0665], [0.24, 0.068, 0.068, 0.072, 0.0655], [0.3, 0.063, 0.0615, 0.0655, 0.059], [0.36, 0.062, 0.0565, 0.0585, 0.054], [0.41, 0.069, 0.0565, 0.06, 0.054], [0.445, 0.078, 0.0575, 0.066, 0.055]]);
const FOOT = girth([[0.0, 0.07, 0.034, 0.02, 0.034], [0.03, 0.106, 0.0485, 0.02, 0.047], [0.07, 0.12, 0.0545, 0.02, 0.052], [0.11, 0.104, 0.0565, 0.02, 0.0545], [0.15, 0.083, 0.0605, 0.02, 0.0575], [0.19, 0.0705, 0.0655, 0.02, 0.0615], [0.23, 0.0645, 0.0665, 0.02, 0.062], [0.27, 0.0605, 0.0615, 0.02, 0.058], [0.297, 0.0515, 0.0495, 0.02, 0.047], [0.314, 0.036, 0.031, 0.012, 0.03], [0.3205, 0.014, 0.012, 0.008, 0.012]], 2.5);
const lay = [[1, 0, 0], [0, 0, 1], [0, -1, 0]], SX = 0.147;
const HEEL = [[-0.056, 0.098], [-0.056, 0.045], [-0.051, -0.02], [-0.053, -0.068], [-0.043, -0.101], [-0.018, -0.118], [0.014, -0.118], [0.042, -0.102], [0.056, -0.07], [0.056, -0.02], [0.062, 0.045], [0.067, 0.098]], TREAD = [[-0.056, 0.1], [-0.061, 0.135], [-0.057, 0.175], [-0.041, 0.206], [-0.012, 0.223], [0.022, 0.221], [0.052, 0.203], [0.069, 0.172], [0.074, 0.135], [0.068, 0.1]];
const round = P => P.flatMap((p, i) => (i === P.length - 1 ? [p] : curve([P[max(i - 1, 0)], p, P[i + 1], P[min(i + 2, P.length - 1)]].map(q => [...q, 0]), 6).slice(2, 4).map(q => [q[0], q[1]])));
function boot(R) {
  const S = [], Q = [], s0 = R ? 30 : 0, hide = (s, o) => muddy(HIDE(441 + s + R * 20, { kind: 'boiled', c: [0.2, 0.135, 0.095], wear: 0.65, cracks: 0.8, salt: 0.7, wrinkle: 0.8, ...o }));
  const crease = (h, q) => 0.0028 * sin(h * 250 + 2.4 * noise(cos(q) * 1.4, h * 18, s0)) * smooth(0.21, 0.17, h) * smooth(0.075, 0.1, h) * smooth(1.6, 0.6, abs(q));
  // the shaft has sagged round the ankle; it is laced in front over a tongue
  const sag = (y, q) => 0.0042 * sin(y * 150 + 1.5 * sin(q + 0.6) + 2 * noise(cos(q) * 1.2, y * 14, s0 + 2)) * smooth(0.29, 0.33, y) * smooth(0.425, 0.4, y) + 0.0042 * smooth(R ? 0.243 : 0.214, R ? 0.234 : 0.206, y);
  const front = Array.from({ length: 7 }, (_, i) => { const u = i / 6; return u < 0.5 ? N.at(0, 0.225 + u * 0.36, 0.068) : F.at(0, lerp(0.075, 0.165, (u - 0.5) * 2), lerp(0.12, 0.08, (u - 0.5) * 2)); });
  const laced = p => over(p, {
    // eyelets to both sides of the slit, and cord that crosses between them; on the way up it has missed a few
    fine(x, y, z) { const [a, d, on] = slit(x, y, z); return on ? (abs(a) < 0.007 ? -0.0012 : 0) + 0.0026 * cord(a, d) : 0; },
    look(t, x, y, z) { const [a, d, on] = slit(x, y, z); if (!on) return; const c = cord(a, d), e = hypot(abs(a) - 0.0155, ((d / 0.0165) % 1 - 0.5) * 0.0165); if (abs(a) < 0.0065) t.c = V.mul(t.c, 0.4); if (e < 0.0032) { t.c = e < 0.0016 ? [0.03, 0.025, 0.02] : [0.42, 0.5, 0.38]; t.metal = e < 0.0016 ? 0 : 0.6; } if (c > 0) { t.c = V.lerp(t.c, V.mul([0.5, 0.43, 0.3], 0.5 + 0.6 * c), 0.95); t.rough = 0.85; t.metal = 0; } },
  });
  const slit = (x, y, z) => { const p = [R ? abs(x) : x, y, z], [qn, h, rn] = N.into(...p), [qf, g, rf] = F.into(...p), low = h > 0.37 || g > 0.085; const a = low ? sin(qf) * rf : sin(qn) * rn, d = low ? 0.16 + g : h - 0.2, on = (low ? cos(qf) > 0.3 && g > 0.06 && g < 0.165 : cos(qn) > 0.3 && h > 0.215) ? 1 : 0; return [a, d, on]; };
  const cord = (a, d) => { if (abs(a) > 0.0175) return 0; const k = d / 0.0165, i = floor(k), f = k - i, u = a / 0.0175, b = min(abs(f - 0.5 - u * 0.5), abs(f - 0.5 + u * 0.5)); return hash(i, 3 + s0, 1, 9) < 0.16 ? 0 : sqrt(max(0, 1 - (b * 0.0165 / 0.0019) ** 2)); };
  const shaft = (y, q) => SHAFT(y, q) + (R ? 0.0095 * smooth(0.335, 0.25, y) + 0.004 * smooth(0.262, 0.236, y) * abs(sin(q * 1.5 + 0.6)) : 0);
  S.push(soft(N, written((y, q) => shaft(y, q) + sag(y, q) + 0.0014 * noise(y * 30, cos(q) * 2, s0 + 5), 0.19, 0.45), R ? 0.232 : 0.205, 0.44, { k: 0.004, paint: over(laced(HIDE(441 + R * 20, { kind: 'boiled', c: [0.2, 0.135, 0.095], wear: 0.65, cracks: 0.8, salt: 0.5, wrinkle: 0.8 })), { look(t, x, y, z) { const h = N.into(R ? -x : x, y, z)[1], in_ = smooth(R ? 0.2385 : 0.2115, R ? 0.2335 : 0.2065, h); t.c = V.lerp(t.c, [0.045, 0.03, 0.022], in_ * 0.9); t.rough = lerp(t.rough, 0.95, in_); } }), bone: [[15, 0], [15, 0.66], [16, 0.98]] }));
  S.push(soft(F, written((h, q) => FOOT(h, q) + crease(h, q) + 0.0012 * noise(h * 34, cos(q) * 2, s0 + 6), -0.002, 0.322), 0.002, 0.32, { k: 0.01, paint: laced(hide(1)), bone: [[16, 0], [16, 0.56], [17, 0.74], [17, 1]] }));
  // a heel cap sewn on, and the brass over the toes: dented, green, with a row of nails
  S.push(bent(F, { r: (h, q) => FOOT(h, q) + 0.0036 - (R ? 0.007 : 0.004) * exp(-(((h - 0.292) / 0.016) ** 2) - ((q - (R ? -0.4 : 0.6)) / 0.42) ** 2) + 0.0008 * noise(h * 60, q * 3, s0), mid: 0, half: 1.62, from: q => 0.232 - 0.008 * cos(q * 2), to: 0.3245, roll: [0.0026, 0, 0], thick: 0.02, corner: 0.002, solid: 0.03, bone: 17 }, { paint: muddy(rivets(GREEN(451 + R, { green: 0.9, wear: 0.75, polish: 0.4 }), { on: { round: 0.062 }, r: 0.0026, high: 0.0012, rows: [0.2425], every: 0.0135, of: TRIM(455) })) }));
  S.push(strap(F, (h, q) => FOOT(h, q) + 0.0016, 0.117, 0.019, hide(4, { kind: 'belt', c: [0.26, 0.18, 0.125] }), 16, { half: 1.55, mid: 0, lift: 0.0034 }), strap(N, (y, q) => shaft(y, q) + 0.002, R ? 0.268 : 0.236, 0.017, hide(5, { kind: 'belt', c: [0.26, 0.18, 0.125] }), 15, { lift: 0.0034 }));
  Q.push(...buckle(F.at(0.92, 0.117, FOOT(0.117, 0.92) + 0.0072), F.out(0.92), F.side(0.92), 0.019, 16, 457 + R, { end: 0.03, R: 0.07 }), ...buckle(N.at(1.9, R ? 0.268 : 0.236, shaft(R ? 0.268 : 0.236, 1.9) + 0.0066), N.out(1.9), N.side(1.9), 0.017, 15, 459 + R, { end: 0.03, R: 0.07 }));
  // the sole: heel and tread are cast apart, so that the toes can bend. Walked down behind and outside
  const LEADEN = silt(LEAD(461 + R, { bloom: 0.6, dents: 0.95, c: [0.42, 0.42, 0.44] }), { up: 0.3, corners: 0.35, below: 0.004, splash: 0.02 }), WELT = hide(6, { wear: 0.8 }), base = HEEL.map(([a, b]) => [a, b]);
  S.push(new Group([
    plate([SX, 0.0125, 0], round(base), 0.0125, { F: lay, round: 0.0035, ...hard(LEADEN, 16) }), plate([SX, 0.0125, 0], round(TREAD), 0.0125, { F: lay, round: 0.0035, ...hard(LEADEN, 17) }),
    plate([SX, 0.0285, 0], round(base).map(([a, b]) => [a * 0.965, b < 0.09 ? b * 0.975 : b]), 0.0042, { F: lay, round: 0.0016, ...hard(WELT, 16) }), plate([SX, 0.0285, 0], round(TREAD).map(([a, b]) => [a * 0.965, b > 0.105 ? b * 0.985 : b]), 0.0042, { F: lay, round: 0.0016, ...hard(WELT, 17) }),
    cut(box([SX + 0.03, -0.006, -0.128], [0.09, 0.022, 0.016], 0.004, { to: [0.14, 0.72, -0.7], side: [1, 0, 0.2], paint: LEADEN, k: 0.006 })), cut(box([SX, 0.0, 0.232], [0.09, 0.012, 0.02], 0.003, { to: [0, 0.94, 0.34], side: [1, 0, 0], paint: LEADEN, k: 0.006 })),
  ], { k: 0.0008 }));
  for (const [P_, bone] of [[HEEL, 16], [TREAD, 17]]) P_.slice(1, -1).forEach(([a, b], i) => (i + R) % 4 !== 2 && S.push(ball([SX + a * 1.005, 0.0135, b * 1.004], 0.0046, hard(TRIM(463, { wear: 0.8 }), bone))));
  return [S, Q];
}

// ───── the scallop on the left knee: beak up, eleven ribs, its lip as wavy as they are; and the cord it hangs by
const SHELL = shellfish({ kind: 'scallop', worn: 0.5, beak: [0, 0, 0], seed: 9, c: [0.62, 0.36, 0.27] }), RIBS = 11, SPAN = 1.18;
function scallop() {
  const c = [K[0] + 0.004, K[1] + 0.064, K[2] + 0.106], reach = f => 0.128 * (0.7 + 0.3 * cos(f * 1.05)) * (1 + 0.03 * cos((f / SPAN) * RIBS * PI)), chip = f => 1 - 0.13 * smooth(0.16, 0.02, abs(f - 0.72)) - 0.07 * smooth(0.1, 0.0, abs(f + 0.45)), out = [];
  const rib = f => cos((f / SPAN) * RIBS * PI), dome = (x, y) => -0.004 + 0.033 * sqrt(max(0, 1 - ((x / 0.082) ** 2) - ((y + 0.052) / 0.088) ** 2)) - 0.012 * smooth(0.03, 0.0, -y);
  const at = (u, v) => { const f = lerp(-SPAN, SPAN, u), r = reach(f) * chip(f) * v, x = sin(f) * r, y = -cos(f) * r, z = dome(x, y) + 0.0024 * rib(f) * smooth(0.12, 0.5, v); return V.add(c, [x, y, z]); };
  out.push({ nu: 22, nv: 5, vs: [0, 0.16, 0.4, 0.66, 0.88, 1], under: 1, seed: 1, paint: { ...SHELL, soft: 0.2 }, at, bones: () => [[15, 1]], far: 40, flat: (u, v) => { const f = lerp(-SPAN, SPAN, u), r = reach(f) * v; return [sin(f) * r, -cos(f) * r]; }, fine: (x, y, u, v) => { const r = hypot(x, y); return 0.0006 * sin(r * 700 + 3 * n3(x * 40, y * 40, 1, 81)) * smooth(0.02, 0.05, r) + 0.0007 * n3(x * 160, y * 160, 2, 82); },
    last(t, u, v, side, F_) {
      const f = lerp(-SPAN, SPAN, u), r = hypot(F_[0], F_[1]), g = n3(F_[0] * 300, F_[1] * 300, 3, 83), n = f2(F_[0] * 40, F_[1] * 40, 3, 84), ring = 0.5 + 0.5 * sin(r * 330 + 2.5 * n), valley = smooth(0.2, -0.7, rib(f));
      let k = V.lerp([0.74, 0.6, 0.49], [0.55, 0.255, 0.18], clamp(0.35 + 0.5 * ring * smooth(0.02, 0.08, r) + 0.5 * n));
      k = V.lerp(k, [0.84, 0.79, 0.7], smooth(0.05, 0.0, r) * 0.8);
      k = V.lerp(k, [0.24, 0.2, 0.14], valley * 0.6 * smooth(0.02, 0.06, r));
      k = V.lerp(k, [0.2, 0.24, 0.12], smooth(0.12, 0.55, n3(F_[0] * 22, F_[1] * 22, 7, 85)) * 0.55);
      t.c = V.mul(k, (1 + 0.1 * g) * lerp(0.45, 1.08, smooth(0.15, 0.75, t.ao)) * (side ? 0.4 : 1)); t.rough = clamp(0.42 + 0.2 * n + 0.1 * g, 0.25, 0.8);
    } });
  // the ears beside its beak, bored for the cord
  for (const s of [1, -1]) out.push({ nu: 2, nv: 1, under: 1, turn: s < 0, seed: 2, paint: { ...SHELL, soft: 0.2 }, bones: () => [[15, 1]], flat: (u, v) => [u * 0.04, v * 0.03], far: 4, at: (u, v) => V.add(c, [s * lerp(0.0, 0.041, u), lerp(0.006, -0.026 * (0.35 + 0.65 * u), v), lerp(0.002, -0.012, u) + 0.003 * v]), last(t, u, v, side) { t.c = V.mul([0.66, 0.5, 0.4], (0.7 + 0.3 * sin(u * 30)) * lerp(0.45, 1, t.ao) * (side ? 0.4 : 1)); if (hypot((u - 0.55) * 0.04, (v - 0.45) * 0.025) < 0.0032) t.c = [0.05, 0.04, 0.03]; } });
  // cord, twice round the hollow of the knee
  const r = 0.0042, P_ = ROPE(471, { r, lay: r * 8, tar: 0.25, c: [0.5, 0.42, 0.29] });
  [[0.043, 0.02], [0.03, -0.004]].forEach(([up, dn], i) => out.push(cordRound(u => { const q = lerp(0.42, TAU - 0.42, u), y = up - 0.03 * sin(PI * u) + dn * sin(u * 9) * 0.2, p = L.at(q, L.len - y, 1); const R_ = 0.099 + 0.011 * max(0, cos(q)) - 0.006 * max(0, -cos(q)) - 0.012 * max(0, -sin(q)) + 0.003 * sin(q * 3 + i); return { p: V.lerp(L.at(q, L.len - y, R_), V.add(c, [(u < 0.5 ? 1 : -1) * 0.024, -0.008, 0.004]), smooth(0.07, 0.0, min(u, 1 - u))), n: L.out(q) }; }, 0.46, r, P_, 16, i)));
  return out;
}
const cordRound = (path, long, r, paint, nu, seed) => ({ nu, nv: 2, under: 0, seed, paint, far: 10, own: (x, y) => [x / r, y, r], flat: (u, v) => [lerp(-1.6, 1.6, v) * r, u * long], bones: () => [[15, 0.7], [14, 0.3]],
  at: (u, v) => { const c = path(u), e = 2e-3, d = V.norm(V.sub(path(min(1, u + e)).p, path(max(0, u - e)).p)), n = V.norm(V.mad(c.n, d, -V.dot(c.n, d))), b = V.cross(d, n), a = lerp(-1.6, 1.6, v); return V.mad(V.mad(c.p, n, cos(a) * r), b, sin(a) * r); }, last(t) { t.c = V.mul(t.c, lerp(0.45, 1.1, smooth(0.2, 0.8, t.ao))); } });
// the end of the bandage, that he drags along
function trail() {
  const p0 = N.at(2.2, 0.212, 0.0735), paint = LINEN(481, { c: [0.6, 0.55, 0.44], dirt: 0.75, salt: 0.5 }), T = N.side(2.2), O = N.out(2.2);
  return { nu: 2, nv: 7, under: 1, seed: 4, paint, soft: 0.25, far: 12, flat: (u, v) => [u * 0.036, v * 0.24], bones: p => { const k = smooth(0.28, 0.15, p[1]); return [[19, lerp(1, 0.46, k)], [20, 0.32 * k], [18, 0.22 * k]]; },
    at: (u, v) => { const w = 0.036 * (1 - 0.25 * v) * (v > 0.99 ? 0.35 + 0.4 * u : 1), tw = 1.5 * smooth(0.1, 0.9, v), X = V.add(V.mul(T, cos(tw)), V.mul(O, sin(tw) * 0.9)), p = V.add(V.add(p0, V.mul(O, 0.003 + 0.019 * smooth(0, 0.2, v) + 0.014 * sin(v * 2.6))), [0, -0.235 * v, 0]), q = V.mad(V.mad(p, X, (u - 0.5) * w), T, 0.016 * sin(v * 5)); return [-q[0], q[1], q[2]]; },
    last(t, u, v, side) { t.c = V.mul(t.c, lerp(0.4, 1.02, smooth(0.1, 0.7, t.ao)) * lerp(1, 0.55, smooth(0.4, 1, v))); } };
}
// barnacles in the left instep: truncated cones of six plates with a dark mouth
function barnacles() {
  const out = [];
  for (let i = 0; i < 7; i++) {
    const h = k => hash(i, k, 9, 91), g = 0.128 + 0.055 * h(1), q = -1.1 + 0.62 * (h(2) - 0.5) + 0.12 * i / 7, r = 0.0065 + 0.0055 * h(3), c = F.at(q, g, FOOT(g, q)), n = F.out(q), X = F.side(q), Y = F.D, H_ = r * (0.95 + 0.4 * h(4)), rows = [[1.12, -0.1], [0.62, 0.92], [0.4, 0.98], [0.05, 0.45]];
    out.push({ nu: 6, nv: 3, closed: true, under: 0, turn: true, seed: 5 + i, far: 3, paint: { c: [0.72, 0.68, 0.6], rough: 0.85, lay: 21, scl: 9, soft: 0.1 }, bones: () => [[16, 1]], flat: (u, v) => [u * r * 6, v * r * 2.4],
      at: (u, v) => { const x = clamp(v) * 3, j = min(floor(x), 2), f = x - j, R_ = lerp(rows[j][0], rows[j + 1][0], f) * r * (1 + 0.16 * sin(u * TAU * 2 + i) * (v < 0.5 ? 1 : 0)), z = lerp(rows[j][1], rows[j + 1][1], f) * H_, a = u * TAU + i; return V.mad(V.mad(V.mad(c, n, z), X, cos(a) * R_), Y, sin(a) * R_); },
      last(t, u, v) { const plate_ = smooth(0.1, 0.0, abs(((u * 6) % 1) - 0.5) - 0.38), g_ = n3(u * 60, v * 30, i, 92); t.c = V.mul(v > 0.62 ? V.lerp([0.5, 0.46, 0.4], [0.05, 0.045, 0.04], smooth(0.66, 0.85, v)) : V.lerp([0.4, 0.37, 0.3], [0.76, 0.72, 0.64], plate_), (1 + 0.16 * g_) * lerp(0.5, 1.05, t.ao)); t.rough = 0.88; } });
  }
  return out;
}

export const fine = p => (p[1] < 0.19 ? 1.12 : p[0] > 0.04 && abs(p[1] - 0.53) < 0.1 && p[2] > 0.06 ? 1.2 : 0.98), mm = 1.7;
export const bones = B;
export const poses = { step: { 14: [-45, 0, 0], 15: [60, 0, 0], 16: [15, 0, 0], 17: [-35, 0, 0], 18: [15, 0, 0], 19: [30, 0, 0], 20: [-20, 0, 0], 21: [-30, 0, 0] }, kneel: { 14: [-95, 0, 0], 15: [105, 0, 0], 18: [-20, 0, 0], 19: [95, 0, 0], 20: [-10, 0, 0] } };
export default () => {
  const cloth = R => { const a = wool(411 + R, L, 0.09), b = wool(413 + R, N, 0.07); return [soft(L, thighR[R], -0.03, 0.47, { k: 0.004, paint: a, bone: [[14, 0], [14, 0.8], [15, 1]] }), ball(K, [0.082, 0.084, 0.085], { k: 0.016, paint: b, bone: 15 }), soft(N, shinR[R], -0.02, 0.3, { k: 0.016, paint: b, bone: [[14, 0], [15, 0.12], [15, 1]] })]; };
  const linen = [soft(N, wrapR, 0.048, 0.275, { k: 0.0012, paint: bandaged(415), bone: 15 }), ...[[1.75, 0.04, 0.252], [-1.35, 0.062, 0.25]].map(([q, a, b]) => box(N.at(q, (a + b) / 2, WRAP((a + b) / 2, q) + 0.0005), [0.0135, (b - a) / 2, 0.0034], 0.0012, { F: [N.side(q), N.D, N.out(q)], k: 0.0008, paint: OAK(417, { green: 0.5 }), bone: 15, stiff: true }))];
  const wear = new Group([...cloth(0), ...[...cloth(1), ...linen].map(swap)], { k: 0.0008 }), [g, gb] = greave(), [b0, q0] = boot(0), [b1, q1] = boot(1), boots = new Group([...b0, ...b1.map(swap)], { k: 0.0008 }), iron = new Group(g, { k: 0.0008 });
  return join(
    forge(wear, { name: 'trousers', h: 0.0046, tris: 1130, tris2: 236, edge: 0.036, waste: 1.02, shade: iron }),
    forge(iron, { name: 'greave', h: 0.0036, tris: 360, tris2: 80, waste: 1.25, shade: wear }),
    forge(boots, { name: 'boots', h: 0.0036, tris: 1130, tris2: 205, waste: 1.12, shade: wear }),
    forge(new Group([...gb, ...q0, ...q1.map(swap)], { k: 0.0008 }), { name: 'leg buckles', h: 0.0019, tris: 250, tris2: 32, blocks: true, waste: 1 }),
    sewn(strips([...scallop(), trail(), ...barnacles()], {}), 0.5),
  );
};

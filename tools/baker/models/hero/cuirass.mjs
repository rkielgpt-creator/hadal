// The Fathomer's cuirass, sculpted from nothing: a deep chest over a drawn-in waist. In front a bronze breastplate with a keel, struck from one sheet and
// carried up over the shoulders into a diver's corselet, a heavy brass ring with eight studs clamping the helm's bellows; under it steel lames, each over the
// next, down to the belt; a back plate in two halves; a strap from the right shoulder to the left hip with what a seaman hangs on one; mail in the armholes.
// Everything is written as how far it stands off one body (T), so that plates lie on each other like tiles and nothing comes through the cape behind.
import { V, clamp, lerp, smooth, ball, box, bar, drum, ring, lathe, plate, field, cut, Group } from '../../sdf.mjs';
import { make, join } from '../../mesh.mjs';
import { stain, rivets, stitches, engrave, sign, waves, lines } from '../../matter.mjs';
import { PLATE, LIP, BLACK, GOLD, BRONZE, STRAP, HIDE, RINGS, PADDED, hard } from './frame.mjs';
const { sin, cos, hypot, abs, max, min, exp, atan2, PI } = Math;

export const fine = 1.2;

// ───── the body under it all: half its width, how far it stands before the spine and behind it, at every height; a curve through these
const through = L => y => {
  let i = 0;
  while (i < L.length - 2 && y > L[i + 1][0]) i++;
  const p0 = L[max(i - 1, 0)][1], p1 = L[i][1], p2 = L[i + 1][1], p3 = L[min(i + 2, L.length - 1)][1], t = clamp((y - L[i][0]) / (L[i + 1][0] - L[i][0]));
  return 0.5 * (2 * p1 + (p2 - p0) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (3 * p1 - p0 - 3 * p2 + p3) * t * t * t);
};
const W = through([[1.03, 0.168], [1.07, 0.162], [1.1, 0.152], [1.15, 0.137], [1.2, 0.15], [1.25, 0.172], [1.3, 0.192], [1.35, 0.206], [1.4, 0.21], [1.45, 0.2], [1.5, 0.172], [1.55, 0.12]]);
const F = through([[1.03, 0.14], [1.07, 0.137], [1.1, 0.133], [1.15, 0.134], [1.2, 0.15], [1.25, 0.168], [1.3, 0.18], [1.35, 0.184], [1.4, 0.177], [1.45, 0.152], [1.5, 0.126], [1.55, 0.08]]);
const K = through([[1.03, 0.135], [1.07, 0.13], [1.1, 0.122], [1.15, 0.1], [1.2, 0.124], [1.25, 0.145], [1.3, 0.16], [1.35, 0.167], [1.4, 0.166], [1.45, 0.146], [1.5, 0.12], [1.55, 0.09]]);
const NN = 2.3;
// how far out the body reaches at an angle from the front and a height; and the same as a height over the chest, or the back, at x
const T = (a, y) => ((abs(sin(a)) / W(y)) ** NN + (abs(cos(a)) / (cos(a) >= 0 ? F(y) : K(y))) ** NN) ** (-1 / NN);
const over1 = (x, y, d) => d * (1 - min(abs(x) / W(y), 0.985) ** NN) ** (1 / NN);
const zf = (x, y) => over1(x, y, F(y)), zb = (x, y) => over1(x, y, K(y));
// a piece of that body, standing so far off it (a number, or (angle, height) → metres), between two heights; lift(angle) lowers its ends in front,
// top(angle) is its upper edge where that is not level, clip(x, y, z) whatever else bounds it
const solid = (off, y0, y1, o = {}) => {
  const f = typeof off === 'function' ? off : () => off, lift = o.lift || (() => 0), ym = (y0 + y1) / 2, hh = (y1 - y0) / 2 + 0.02;
  const s = field([0, ym, 0, 0.34], (x, y, z) => {
    const a = atan2(x, z), v = y + lift(a);
    return max((hypot(x, z) - T(a, y) - f(a, v)) * 0.8, y0 - v, o.top ? y - o.top(a) : v - y1, o.clip ? o.clip(x, y, z) : -1);
  }, o, (x, y) => clamp((y - y0) / (y1 - y0)));
  s.far = (x, y, z) => max(abs(y - ym) - hh, hypot(x, z) - 0.27, 0);
  s.own = (x, y, z) => [atan2(x, z), y, hypot(x, z)];
  return s;
};
// a plate that turns with the waist and the chest both: so much of it the chest's
const mixed = w => [[2, -w * 1e3], [3, (1 - w) * 1e3]];
// the breastplate's keel: a ridge down its middle that dies out under the collar; and what the strap lies on, breastplate and lames alike
const keel = (x, y) => (0.021 * max(1 - abs(x) / 0.13, 0) ** 1.4 + 0.003 * exp(-abs(x) / 0.0045)) * smooth(1.5, 1.42, y) * lerp(0.45, 1, smooth(1.2, 1.32, y));
const dressed = (x, y) => zf(x, y) + lerp(0.0072, 0.0065 + keel(x, y), smooth(1.212, 1.25, y));
// a place on the dressed chest: where, which way it faces, and the two ways along it
const seat = (x, y, d, lift = 0, Z = dressed, s = 1) => {
  const e = 0.004, n = V.norm([-s * (Z(x + e, y) - Z(x - e, y)) / (2 * e), -s * (Z(x, y + e) - Z(x, y - e)) / (2 * e), s]), along = V.norm(V.sub(d, V.mul(n, V.dot(d, n))));
  return { p: V.mad([x, y, Z(x, y)], n, lift), n, along, across: V.cross(along, n) };
};
const behind = (x, y) => -zb(x, y) - 0.0065;
const both = half => [...half, ...half.slice(1, -1).reverse().map(([x, y]) => [-x, y])];

// ───── matter
const BREAST = stain(engrave(BRONZE(31, { polish: 0.56, green: 0.5, wear: 0.7, dents: 0.4 }), sign({ size: 0.15, pen: 0.0021 }), { on: { c: [0, 1.372, 0.2], to: [0, 0, 1], side: [1, 0, 0] }, deep: 0.0009, worn: 0.75, reach: 0.12 }),
  { kind: 'green', from: [[-0.07, 1.5, 0.11], [0.058, 1.502, 0.115], [0.02, 1.508, 0.125], [-0.11, 1.48, 0.09]], long: 0.1, wide: 0.012, amount: 0.7 });
const COLLAR = engrave(GOLD(32, { polish: 0.62, wear: 0.8, green: 0.3 }), waves({ size: 0.03, pen: 0.001 }), { on: { round: 0.09 }, band: [1.5535, 1.5745], frame: true, deep: 0.0007 });
const SPINE = rivets(LIP(42), { at: [1.21, 1.25, 1.29, 1.33, 1.37, 1.41, 1.45].flatMap(y => [[-0.0075, y - 1.34], [0.0075, y - 1.34]]), r: 0.0032, high: 0.0015, of: GOLD(1) });
const BALDRIC = STRAP(44, { wear: 0.75, salt: 0.4 });

function plates() {
  const L = [], S = (...s) => L.push(...s);
  // ── what he wears under it: a padded coat, and mail over it where the plates leave him bare. Closed above by the suit's collar
  S(solid(-0.006, 1.045, 1.3, { k: 0.004, paint: PADDED(51), bone: [[2, 0.3], [3, 1]] }));
  S(solid(-0.003, 1.28, 1.505, { k: 0.01, paint: RINGS(52), bone: 3 }));
  for (const s of [-1, 1]) S(ball([s * 0.17, 1.432, -0.008], [0.053, 0.066, 0.072], { k: 0.02, paint: RINGS(52), bone: s > 0 ? 6 : 10 }));
  S(drum([0, 1.534, -0.005], 0.081, 0.012, 0.003, { k: 0.002, paint: HIDE(53), bone: 3 }));
  // ── the lames: five hoops of steel from under the breastplate to the belt, each with a rolled lower edge, each a little more the waist's than the last.
  // They dip in front, as the breastplate's point does
  const dip = a => 0.013 * max(cos(a), 0) ** 3;
  // where something heavy struck him: [angle, height, how wide, how deep]
  const DENTS = [[0.62, 1.176, 0.03, 0.0052], [-0.95, 1.105, 0.024, 0.004], [2.6, 1.14, 0.034, 0.0045], [-0.3, 1.215, 0.02, 0.003]];
  const dent = (a, y) => DENTS.reduce((h, [b, v, w, d]) => h + d * smooth(w, 0, hypot((a - b) * 0.15, y - v)), 0);
  for (let i = 0; i < 5; i++) {
    const top = 1.284 - i * 0.041, low = i === 4 ? 1.07 : top - 0.05, p = i % 2 ? LIP(33 + i, { dents: 0.3 + 0.1 * i }) : PLATE(33 + i, { dents: 0.5 - 0.06 * i, polish: 0.5 });
    S(solid((a, y) => lerp(0.0026, 0.0088, clamp((top - y) / (top - low))) + 0.0022 * smooth(low + 0.009, low + 0.0035, y) - dent(a, y), low, top, { lift: dip, ...hard(stain(rivets(p, { on: { round: 0.15 }, every: 0.0524, rows: [low + 0.014], r: 0.003, high: 0.0014, of: GOLD(1) }), { kind: 'rust', from: low + 0.012, long: 0.02, wide: 0.009, amount: 0.4, seed: 60 + i }), mixed([1, 0.8, 0.5, 0.25, 0][i])) }));
  }
  // ── the breastplate: one sheet of bronze, cut round the arms and to a point over the belly, its edge turned out
  const BP = [0, 1.36, 0.15], front = both([[0, 1.207], [0.07, 1.228], [0.138, 1.252], [0.169, 1.277], [0.167, 1.305], [0.153, 1.35], [0.149, 1.4], [0.158, 1.445], [0.14, 1.488], [0.085, 1.512], [0, 1.52]]);
  const edge = front.map(([x, y]) => [x, y - BP[1]]), BORDER = rivets(engrave(BREAST, lines({ at: [0.0045, 0.0155], pen: 0.0008 }), { on: { outline: edge }, deep: 0.0006, worn: 0.3 }), { on: { outline: edge }, every: 0.0262, rows: [0.01], r: 0.003, high: 0.0015, of: GOLD(1) });
  S(plate(BP, edge, (x, y) => 0.0055 + keel(x, y + BP[1]) / 2, { bow: (x, y) => zf(x, y + BP[1]) + 0.001 + keel(x, y + BP[1]) / 2 + 0.004 * smooth(1.262, 1.215, y + BP[1]) - 0.0045 * smooth(0.034, 0, hypot(x + 0.085, y + BP[1] - 1.292)) - BP[2], reach: 0.09, round: 0.0018, ...hard(BORDER, 3) }));
  // the same sheet goes on round the flank, under the arm, to meet the back plate's flank in a seam at the side
  const under = a => 1.365 - 0.05 * sin(a) ** 2;
  S(solid(0.0046, 1.2, 1.37, { top: under, clip: (x, y, z) => -z - 0.0015, ...hard(BRONZE(31, { polish: 0.5, green: 0.55, wear: 0.6, dents: 0.4 }), 3) }));
  S(solid(0.0046, 1.2, 1.37, { top: under, clip: (x, y, z) => z + 0.0045, ...hard(PLATE(41, { dents: 0.45 }), 3) }));
  // the corselet: the same bronze carried over the shoulders, and the brass ring that takes the helm
  const yoke = (a, y) => smooth(1.555, 1.488, y) * (0.05 * sin(a) ** 2 - 0.016 * max(-cos(a), 0) ** 2);
  S(lathe([0, 0, -0.0055], [[0.0905, 1.553], [0.099, 1.535], [0.121, 1.511], [0.139, 1.487]], 0.0056, { reach: 0.07, warp: yoke, ...hard(stain(rivets(BRONZE(36, { green: 0.55, wear: 0.65 }), { on: { round: 0.15 }, every: 0.0393, rows: [1.4985], r: 0.0036, high: 0.0017, of: GOLD(1) }), { kind: 'green', from: [0, 1, 2, 3, 4, 5, 6, 7].map(i => [sin(((i + 0.5) * PI) / 4) * 0.097, 1.549, -0.0055 + cos(((i + 0.5) * PI) / 4) * 0.097]), long: 0.05, wide: 0.01, amount: 0.8 }), 3) }));
  S(lathe([0, 0, -0.005], [[0.0865, 1.5515], [0.0865, 1.5765]], 0.0062, hard(COLLAR, 3)));
  // ── the back plate: two halves, lapped and riveted down the spine
  const BK = [0, 1.34, -0.13], rear = both([[0, 1.172], [0.09, 1.19], [0.15, 1.216], [0.169, 1.25], [0.171, 1.3], [0.158, 1.36], [0.155, 1.41], [0.165, 1.45], [0.13, 1.488], [0.07, 1.51], [0, 1.515]]);
  S(plate(BK, rear.map(([x, y]) => [x, y - BK[1]]), 0.0055, { bow: (x, y) => -zb(x, y + BK[1]) - 0.001 - BK[2], reach: 0.09, round: 0.0018, ...hard(PLATE(41, { dents: 0.45 }), 3) }));
  S(plate(BK, [[-0.0125, 1.18], [0.0125, 1.18], [0.0125, 1.5], [-0.0125, 1.5]].map(([x, y]) => [x, y - BK[1]]), 0.0065, { bow: (x, y) => -zb(x, y + BK[1]) - 0.004 - BK[2], reach: 0.09, ...hard(SPINE, 3) }));
  // ── the strap: ox-blood leather from the right shoulder to the left hip, sewn along both edges
  const a = [-0.118, 1.492], b = [0.112, 1.118], d = V.norm([b[0] - a[0], b[1] - a[1], 0]), w = 0.0165, SP = [0, 1.3, 0.15];
  const rim = [[a[0] - d[1] * w, a[1] + d[0] * w], [b[0] - d[1] * w, b[1] + d[0] * w], [b[0] + d[1] * w, b[1] - d[0] * w], [a[0] + d[1] * w, a[1] - d[0] * w]].map(([x, y]) => [x, y - SP[1]]);
  S(plate(SP, rim, 0.005, { bow: (x, y) => dressed(x, y + SP[1]) - 0.0008 - SP[2], reach: 0.1, round: 0.001, k: 0.0008, paint: stitches(BALDRIC, { on: { outline: rim }, rows: [0.0032], every: 0.006 }), bone: [[2, 0.15], [3, 0.55]] }));
  return new Group(L, { k: 0.0008 });
}

// what is too small for the plates' coarse net: buckles, loops, studs, what hangs from the strap
function fittings() {
  const L = [], S = (...s) => L.push(...s), a = [-0.118, 1.492], b = [0.112, 1.118], d = V.norm([b[0] - a[0], b[1] - a[1], 0]), on = t => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];
  const TRIM = GOLD(45), IRON = BLACK(46);
  // two buckles on the strap: a frame, its tongue, and a keeper below
  for (const [t, bone] of [[0.3, 3], [0.82, mixed(0.3)]]) {
    const q = seat(...on(t), d, 0.0066), F = { to: q.along, side: q.across };
    S(new Group([box(q.p, [0.0225, 0.0145, 0.0026], 0.0018, { ...F, ...hard(TRIM, bone) }), cut(box(q.p, [0.0165, 0.0085, 0.01], 0.001, { ...F, k: 0.001 }))], { k: 0.0008 }));
    S(bar(V.mad(V.mad(q.p, q.along, -0.011), q.n, 0.0012), V.mad(V.mad(q.p, q.along, 0.012), q.n, 0.0018), 0.002, 0.0016, hard(IRON, bone)));
    const k = seat(...on(t + 0.075), d, 0.0052);
    S(box(k.p, [0.0185, 0.0042, 0.002], 0.0012, { to: k.along, side: k.across, k: 0.0008, paint: STRAP(47), bone }));
  }
  // a row of brass loops between them; from one hangs his marlinspike, from another the bosun's call
  [0.56, 0.6, 0.64, 0.68, 0.72].forEach((t, i) => {
    const q = seat(...on(t), d, 0.0012), c = V.mad(q.p, q.across, 0.004);
    S(ring(c, 0.0068, 0.0019, { to: q.along, ...hard(TRIM, mixed(0.7)) }));
    if (i === 1) {
      const top = V.add(c, [0.002, -0.01, 0.0015]), y = top[1] - 0.118, end = [top[0] + 0.006, y, dressed(top[0] + 0.006, y) + 0.0045];
      S(bar(top, end, 0.005, 0.0012, hard(LIP(48, { polish: 0.8 }), mixed(0.6))), ball(V.add(top, [0, 0.003, 0]), 0.0056, hard(LIP(48), mixed(0.6))));
    }
    if (i === 3) {
      const top = V.add(c, [0.002, -0.009, 0.0015]), y = top[1] - 0.05, end = [top[0] + 0.003, y, dressed(top[0] + 0.003, y) + 0.006];
      S(bar(top, end, 0.0028, 0.0034, hard(TRIM, mixed(0.5))), ball(V.add(end, [0, -0.004, 0]), 0.0068, hard(TRIM, mixed(0.5))));
    }
  });
  // eight studs round the collar, a wing nut on each
  for (let i = 0; i < 8; i++) {
    const f = ((i + 0.5) * PI) / 4, c = [sin(f) * 0.0865, 1.5825, -0.005 + cos(f) * 0.0865];
    S(bar(c, V.add(c, [0, 0.0105, 0]), 0.0034, 0.003, hard(TRIM, 3)));
    S(box(V.add(c, [0, 0.0085, 0]), [0.0095, 0.0042, 0.0019], 0.0012, { to: [0, 1, 0], side: [cos(f + 0.5), 0, -sin(f + 0.5)], ...hard(TRIM, 3) }));
  }
  // a strap and its buckle at each side, where front and back meet, and two at the small of the back that hold the lames up
  for (const s of [-1, 1]) {
    const y = 1.268, r = T(PI / 2, y) + 0.0058, p = [s * r, y, -0.003];
    S(box(p, [0.0024, 0.0095, 0.034], 0.0014, { k: 0.0008, paint: STRAP(49), bone: 3 }));
    S(new Group([box(V.add(p, [s * 0.0028, 0, 0.011]), [0.0026, 0.0148, 0.0125], 0.0016, hard(IRON, 3)), cut(box(V.add(p, [s * 0.0028, 0, 0.011]), [0.01, 0.0102, 0.0072], 0.001, { k: 0.001 }))], { k: 0.0008 }));
    S(bar(V.add(p, [s * 0.0042, 0, 0.0005]), V.add(p, [s * 0.0046, 0, 0.0225]), 0.0018, 0.0015, hard(IRON, 3)));
    const q = seat(s * 0.078, 1.222, [0, -1, 0], 0.0022, behind, -1), F = { to: q.along, side: q.across }, f = V.mad(q.p, q.along, 0.014);
    S(box(V.mad(q.p, q.along, 0.012), [0.009, 0.036, 0.0022], 0.0012, { ...F, k: 0.0008, paint: STRAP(54 + s), bone: mixed(0.8) }));
    S(new Group([box(V.mad(f, q.n, 0.0024), [0.0145, 0.0115, 0.0024], 0.0015, { ...F, ...hard(IRON, 3) }), cut(box(V.mad(f, q.n, 0.0024), [0.0098, 0.0066, 0.01], 0.001, { ...F, k: 0.001 }))], { k: 0.0008 }));
    S(bar(V.mad(V.mad(f, q.along, -0.009), q.n, 0.0036), V.mad(V.mad(f, q.along, 0.0095), q.n, 0.004), 0.0017, 0.0014, hard(IRON, 3)));
  }
  // the two brooches that hold his cape, at its upper corners
  for (const [x, y, z, bone] of [[0.203, 1.468, -0.062, 6], [-0.186, 1.478, -0.07, 10]]) {
    const n = V.norm([x * 0.5, 0.35, -1]);
    S(drum([x, y, z], 0.019, 0.004, 0.002, { to: n, ...hard(GOLD(50, { polish: 0.7 }), bone) }), ball(V.mad([x, y, z], n, 0.003), 0.0075, hard(BRONZE(50), bone)));
  }
  return new Group(L, { k: 0.0008 });
}

export default () => join(make(plates(), { h: 0.005, tris: 4900, tris2: 1060, hue: 0, name: 'cuirass' }), make(fittings(), { h: 0.0025, tris: 1600, tris2: 330, hue: 0, name: 'cuirass fittings' }));

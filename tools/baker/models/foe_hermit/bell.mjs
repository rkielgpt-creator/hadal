// The house: a church bell of two and a half tons, cast by a master, drowned for a lifetime, and lived in since. Thick at the lip where the tongue strikes, thin at the
// waist, real metal with a black inside. It cracked once, from the lip up past the waist; he has closed that himself, with three staples and a pan of lead, and
// at night one sees by it that somebody is in.
import { V, clamp, lerp, smooth, TAU, ARMS, wrap, wall, onBell, WALL, HOLLOW, CRACK, crackAt, gape, BRONZE, IRON, mixc, n3, f3, over, forge, hard } from './frame.mjs';
import { relief, gold, days, FEET, TALL } from './relief.mjs';
import { hash, ball, bar, box, field, cut, rope, Group } from '../../sdf.mjs';
import { make, join } from '../../mesh.mjs';
import { runs, barnacle, tubeworm, lead, spot, o3, shelter } from '../../matter.mjs';
import { strips, coarse } from '../../strips.mjs';
const { sin, cos, abs, max, min, floor, hypot, atan2, sqrt, exp, PI } = Math;

export const fine = (p, n) => (n[0] * p[0] + n[2] * p[2] < -0.05 || p[1] < 1.4 ? 0.3 : p[1] > 1.56 ? 1.3 : 1);

// which side lies to the weather: lime, worms and barnacles have it to themselves
const lee = a => smooth(1.15, 0.35, abs(wrap(a + 1.95)));
// where the tongue has struck the lip, inside and out, and where a cliff once scraped along the house
const struck = (a, y) => smooth(0.2, 0.03, abs(a - 0.02)) * smooth(1.5, 1.4, y) * smooth(1.33, 1.36, y);
const scrape = (a, y) => { const x = wrap(a - 2.62) * 0.75, z = y - 1.74 + x * 0.35; return smooth(0.3, 0.12, abs(x)) * smooth(0.13, 0.02, abs(z)); };
const bent = (a, y) => 0.0045 * n3(sin(a) * 1.7, y * 1.6, cos(a) * 1.7, 11) - 0.005 * struck(a, y) - 0.0025 * scrape(a, y);

const GREENS = [[0.04, 0.072, 0.064], [0.08, 0.172, 0.152], [0.175, 0.305, 0.268], [0.4, 0.51, 0.45]], GOLD = [0.9, 0.66, 0.27], out = [0, 0];
const base = BRONZE(5, { green: 0.42, brown: 0.95, wear: 0.3, polish: 0.32 });
const HOUSE = over(base, {
  fine(x, y, z) {
    const a = atan2(x, z), r = hypot(x, z);
    if (r < WALL(y) - 0.025 || y > 2.66) return 0.0016 * n3(x * 60, y * 60, z * 60, 21) + 0.0009 * n3(x * 170, y * 170, z * 170, 22);
    days(a, y, out);
    const g = f3(x * 26, y * 26, z * 26, 23);
    // the scratches with their burr, the crust of the oldest green, and long scores where stone went by
    return -0.0017 * out[0] + 0.0007 * smooth(0.1, 0.4, g) * (1 - out[0]) + 0.00035 * n3(x * 190, y * 190, z * 190, 24) - 0.0012 * scrape(a, y) * smooth(0.55, 0.95, n3((y + wrap(a - 2.62) * 0.26) * 150, a * 3, 1, 25) + 0.5);
  },
  look(t, x, y, z) {
    const a = atan2(x, z), r = hypot(x, z), g = n3(x * 230, y * 230, z * 230, 31), dark = shelter(t);
    if (r < WALL(y) - 0.025 && y < 2.7) { // inside: as it came from the pit, burnt loam and soot, and what has run down since
      const k = f3(x * 9, y * 5, z * 9, 32);
      t.c = V.mul([0.05, 0.052, 0.05], 1 + 0.5 * k + 0.25 * g); t.rough = 0.78 + 0.1 * g; t.metal = 0.25;
      mixc(t, [0.09, 0.16, 0.14], smooth(0.15, 0.5, k + runs(t, 0.05, 0.6, 5) * 0.5) * 0.7, 0.85, 0);
      const w = smooth(0.22, 0.04, abs(a)) * smooth(1.52, 1.42, y); mixc(t, [0.88, 0.66, 0.4], w * smooth(-0.3, 0.2, g + n3(x * 30, y * 30, z * 30, 33)), 0.28, 1);
      return;
    }
    // ── the green, in its ages. First what covers all of it, nearly black; then the blue green in clouds; then chalk, where water stands and runs
    const big = f3(x * 2.1, y * 1.5, z * 2.1, 34), mid = f3(x * 8, y * 6, z * 8, 35), ran = runs(t, 0.05, 0.62, 6), thin = runs(t, 0.017, 0.3, 7), up = clamp(t.n[1]);
    mixc(t, GREENS[0], 0.62 + 0.25 * mid, 0.62 + 0.1 * g, 0.35);
    mixc(t, GREENS[1], smooth(-0.2, 0.22, big + mid * 0.55 + ran * 0.35 + 0.1 * g) * 0.88, 0.74 + 0.08 * g, 0.08);
    mixc(t, GREENS[2], smooth(0.12, 0.5, big * 0.8 + mid * 0.8 + ran * 0.5 + 0.13 * g) * 0.75, 0.86, 0);
    mixc(t, GREENS[3], smooth(0.42, 0.95, ran * 0.85 + thin * 0.5 + mid * 0.5 + big * 0.2 + up * (y > 2.58 ? 0.02 : 0.35) + 0.16 * g) * 0.7, 0.92, 0);
    mixc(t, [0.1, 0.105, 0.09], smooth(2.6, 2.7, y) * smooth(-0.3, 0.3, mid + 0.3 * g) * 0.75, 0.85, 0.1); // silt lies on top
    // brown skin where hands have been: round the crack, at the crown, and above each arm where he steadies the house
    const near = abs(wrap(a - crackAt(y))) * WALL(y);
    let hands = smooth(0.2, 0.06, near) * smooth(2.25, 2.05, y) * 0.7 + smooth(2.62, 2.7, y) * 0.55;
    for (const A of ARMS) hands = max(hands, smooth(0.17, 0.05, hypot(wrap(a - A.a) * 0.8, (y - 1.74) * 0.6)) * 0.85);
    mixc(t, [0.33, 0.215, 0.12], hands * smooth(-0.35, 0.25, mid + 0.4 * g), 0.4, 0.95);
    // ── gold leaf, where weather could not get at it: in the hollows of the mourners and round the feet of the letters
    const d = gold(a, y), e = relief(a, y);
    if (d > -0.012) {
      const low = y > 2.3 || y < 1.9, k = smooth(-0.0105, -0.003, d) * smooth(0.013, 0.004, d) * smooth(low ? -0.32 : 0.05, low ? 0.12 : 0.4, n3(x * 21, y * 21, z * 21, 36) + 0.35 * n3(x * 70, y * 70, z * 70, 37) + 0.3 * dark + 0.12 * n3(x * 3, y * 3, z * 3, 38));
      mixc(t, V.mul(GOLD, 0.9 + 0.2 * g), k * 0.94, 0.34, 1);
      // and the tops of them rubbed to brown metal
      mixc(t, [0.5, 0.35, 0.18], smooth(0.004, 0.012, d) * smooth(0.0, 0.45, mid + 0.3 * g + 0.15) * 0.55, 0.42, 0.9);
    }
    // the tops of the mouldings, bare where the arms go over them
    mixc(t, [0.62, 0.45, 0.24], smooth(0.05, 0.4, t.edge + 0.25 * g + 0.45 * mid) * smooth(0.0045, 0.01, e) * 0.7, 0.34, 1);
    // ── the days, through all of that to the metal. The old ones have gone brown and then green again
    days(a, y, out);
    if (out[0] > 0) { const k = out[0] * (0.42 + 0.58 * out[1]) * (e > 0.004 || d < -0.008 ? 1 : 0.6); mixc(t, V.lerp([0.42, 0.31, 0.16], [1, 0.82, 0.5], out[1]), k, 0.27, 1); }
    // ── bright metal: the lip where the tongue strikes it, its lower edge that he sets down on stone, the scrape
    const lip = max(smooth(1.366, 1.342, y) * smooth(-0.5, 0.35, n3(x * 11, 1, z * 11, 39) + 0.4 * g), struck(a, y) * smooth(-0.5, 0.1, n3(x * 40, y * 40, z * 40, 40)), scrape(a, y) * smooth(0.1, 0.6, n3((y + wrap(a - 2.62) * 0.26) * 150, a * 3, 1, 25) + 0.35 + 0.3 * mid));
    mixc(t, [0.9, 0.68, 0.4], lip * 0.9, 0.27, 1);
    let worn = 0; // the hollows the arms have worn into the lip
    for (const A of ARMS) worn = max(worn, smooth(0.16, 0.09, abs(wrap(a - A.a)) * 1.02) * smooth(1.47, 1.41, y));
    mixc(t, [0.7, 0.5, 0.27], worn * smooth(-0.45, 0.2, n3(x * 24, y * 24, z * 24, 45) + 0.25 * g), 0.3, 1);
    // ── the crack is black inside and has bled green and rust on both sides
    if (y < 2.24) { const u = smooth(2.24, 2.06, y + 0.05 * mid); mixc(t, [0.02, 0.022, 0.02], smooth(0.006, 0.0, near - gape(y)) * 0.95 * u, 0.9, 0); mixc(t, GREENS[3], smooth(0.045, 0.012, near + 0.03 * n3(x * 30, y * 9, z * 30, 46)) * 0.4 * u, 0.92, 0); }
    // ── lime on the side that lies to the weather: flat crusts with pale rims
    const w = lee(a) * smooth(2.6, 2.1, y);
    if (w > 0) { const s = spot(x * 7.5, y * 7.5, z * 7.5, 47) + 0.18 * n3(x * 34, y * 34, z * 34, 48), k = smooth(0.42, 0.33, s) * smooth(0.25, 0.7, w); mixc(t, V.mul([0.62, 0.62, 0.55], 0.8 + 0.2 * g + 0.25 * smooth(0.2, 0.4, s)), k * 0.8, 0.94, 0); }
    // dirt in every corner
    mixc(t, [0.022, 0.026, 0.022], smooth(0.5, 1.15, dark + 0.2 * mid) * 0.8, 0.93, 0);
  },
});
HOUSE.scl = 6;

// ───── the metal
const bellField = field([0, 2.05, 0, 1.3], (x, y, z) => { const r = hypot(x, z); return wall(r, y); }, { paint: HOUSE, bone: 1, stiff: true, amp: 0.026, bump: (x, y, z) => {
  const r = hypot(x, z), R = WALL(y), a = atan2(x, z);
  if (r < R - 0.035) return 0;
  // one lip of the crack stands proud of the other
  const w = wrap(a - crackAt(y)) * R, step = w > 0 && y < 2.3 ? 0.0095 * exp(-w / 0.07) * smooth(2.25, 1.9, y) : 0;
  return bent(a, y) + step + relief(a, y) * (1 - 0.55 * struck(a, y)) * smooth(R - 0.03, R - 0.012, r);
} });
bellField.far = (x, y, z) => wall(hypot(x, z), y) - 0.03;
const crack = cut(field([sin(CRACK) * 0.85, 1.75, cos(CRACK) * 0.85, 0.62], (x, y, z) => { const r = hypot(x, z); return max((abs(wrap(atan2(x, z) - crackAt(y))) * r - gape(y)) * 0.85, y - 2.24, 0.3 - r); }), { k: 0.0015 });
const chip = (a, y, off, r) => { const q = onBell(a, y, off); return cut(ball(q.p, r, { k: 0.003 })); };

export default () => {
  const metal = new Group([
    bellField, crack,
    chip(CRACK - 0.012, 1.325, 0.012, 0.062), chip(CRACK + 0.06, 1.318, 0.02, 0.05), chip(2.75, 1.318, 0.03, 0.058), chip(-1.2, 1.32, 0.03, 0.05),
    // a hollow over every arm: sixty years of leaning on the same place
    ...ARMS.map(A => { const d = V.sub(A.E, A.S), p = q => V.add(V.mad(A.S, d, q), [0, -0.07, 0]); return cut(bar(p(0.28), p(0.75), 0.101, 0.101, { k: 0.02 })); }),
  ], { k: 0.0015 });
  const house = make(metal, { name: 'bell', h: 0.0085, tris: 6650, tris2: 1250, hue: 0, reach: 0.02, ao: 0.35, log: true });

  // ── his mending: staples of flat iron with their ends turned in, lead run round them
  const IR = IRON(61, { rust: 0.85, wear: 0.5 }), LD = over(lead({ bloom: 0.7, dents: 0.9, seed: 62, c: [0.36, 0.375, 0.38] }), {}), mend = [];
  for (const [y, tilt, len] of [[1.545, 0.16, 0.098], [1.775, -0.1, 0.088], [2.02, 0.24, 0.074]]) {
    const a = crackAt(y), q = s => { const v = y + s * len * tilt, r = WALL(v); return onBell(a + (s * len) / r, v, relief(a + (s * len) / r, v) * 0.6 + 0.0085); };
    const L = q(-1), M = q(0), R = q(1), side = V.cross(M.n, V.norm(V.sub(R.p, L.p)));
    mend.push(...[[L, M], [M, R]].map(([A, C]) => box(V.lerp(A.p, C.p, 0.5), [V.len(V.sub(A.p, C.p)) / 2 + 0.006, 0.0135, 0.0065], 0.002, { F: [V.norm(V.sub(C.p, A.p)), side, V.norm(V.cross(V.norm(V.sub(C.p, A.p)), side))], ...hard(IR, 1), k: 0.002 })));
    for (const E of [L, R]) mend.push(ball(E.p, [0.018, 0.02, 0.012], { F: [V.norm(V.sub(R.p, L.p)), side, M.n], ...hard(IR, 1), k: 0.004 }), ball(V.mad(E.p, E.n, -0.012), [0.036, 0.034, 0.0125], { F: [V.norm(V.sub(R.p, L.p)), side, M.n], ...hard(LD, 1), k: 0.004 }));
    // the lead has gone into the crack and stood in it as it cooled
    for (const [v, w, h] of [[-0.03, 0.017, 0.03], [0.012, 0.021, 0.036], [0.05, 0.013, 0.026]]) { const e = onBell(crackAt(y + v), y + v, -0.004); mend.push(ball(e.p, [w, h, 0.0115], { F: [V.norm([cos(a), 0, -sin(a)]), V.norm(V.cross(e.n, [cos(a), 0, -sin(a)])), e.n], ...hard(LD, 1), k: 0.008 })); }
  }
  const mended = forge(new Group(mend, { k: 0.002 }), { name: 'staples', h: 0.0035, tris: 500, tris2: 110, reach: 0.008 });

  // ── somebody is in: a wall of light behind the crack, no wider than it must be
  const LAMP = { c: [1, 0.62, 0.24], rough: 1, lay: 24, scl: 8, glow: 0.62, look(t) { const y = t.p[1], a = atan2(t.p[0], t.p[2]), e = abs(wrap(a - crackAt(y))) * 0.6; t.c = V.mul([1, 0.62, 0.24], (0.45 + 0.4 * smooth(0.06, 0, e)) * smooth(2.3, 1.7, y) * (0.85 + 0.3 * n3(y * 9, a * 6, 1, 71))); } };
  const light = make(new Group([field([sin(CRACK) * 0.62, 1.86, cos(CRACK) * 0.62, 0.56], (x, y, z) => { const r = hypot(x, z), a = atan2(x, z), d = HOLLOW(y) - 0.012 - r; return max(abs(d) - 0.007, abs(wrap(a - CRACK - 0.05 * sin((y - 1.42) * 9))) * r - 0.062, y - 2.26, 1.47 - y) * 0.8; }, { paint: LAMP, bone: 1, stiff: true })]), { name: 'window', h: 0.0068, tris: 160, tris2: 100, hue: 0, ao: 0, log: false });

  // ── what has settled on the weather side
  const crust = [];
  let n = 0;
  for (let i = 0; i < 60 && n < 17; i++) {
    const a = -1.95 + (hash(i, 1, 2, 81) - 0.5) * 1.9, y = 1.5 + 0.75 * hash(i, 2, 2, 82) ** 1.4, size = 0.017 + 0.026 * hash(i, 3, 2, 83) ** 2;
    if (hash(i, 4, 2, 84) > lee(a) * 1.1) continue;
    n++;
    const q = onBell(a, y, relief(a, y) * 0.5 - 0.004), lean = V.norm(V.add(q.n, [0, 0.35 * (hash(i, 5, 2, 85) - 0.2), 0])), P = hard(barnacle({ size: size * 2, seed: 90 + i, c: [0.6, 0.57, 0.49] }), 1);
    crust.push(bar(q.p, V.mad(q.p, lean, size * 0.95), size * 1.05, size * 0.5, { ...P, k: 0.003 }), cut(ball(V.mad(q.p, lean, size * 1.4), [size * 0.4, size * 0.62, size * 0.34], { to: lean, k: 0.001, paint: { c: [0.05, 0.05, 0.045], rough: 0.95, lay: 2, scl: 16 } })));
  }
  const WORM = hard(tubeworm({ seed: 7 }), 1);
  for (const [a, y, da, dy] of [[-2.2, 1.98, 0.2, 0.09], [-1.55, 1.79, -0.17, 0.12], [-2.5, 1.76, 0.12, -0.08], [-1.75, 2.24, 0.16, 0.05]]) {
    const P = Array.from({ length: 7 }, (_, i) => { const u = i / 6, b = a + da * u + 0.05 * sin(u * 7 + a), v = y + dy * u + 0.03 * sin(u * 5 + a * 3); return onBell(b, v, 0.006 + relief(b, v) + 0.018 * smooth(0.7, 1, u)).p; });
    crust.push(rope(P, [0.0045, 0.0085], { n: 14, ...WORM }));
  }
  const reef = coarse(forge(new Group(crust, { k: 0.0012 }), { name: 'barnacles', h: 0.0042, tris: 800, tris2: 180, reach: 0.006 }), 0.03, 180);
  return join(house, mended, light, reef);
};

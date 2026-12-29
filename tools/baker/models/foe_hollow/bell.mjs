// The bell: a diver's hard hat, beaten from one sheet of copper and drowned with its owner. Dents, soldered seams, green running down from every bolt; a broad flange
// that sat on his breast; two side lights behind grilles, one of them full of barnacles; a front light on a hinge, which is the lamprey's door now, its
// glass broken in a star; and what is left of the hose that somebody up there stopped pumping into.
import { V, clamp, lerp, smooth, noise, hash, ball, box, bar, drum, ring, lathe, rope, curve, field, cut, Group } from '../../sdf.mjs';
import { join } from '../../mesh.mjs';
import { over, stain, barnacle, glass, n3, f3, shelter } from '../../matter.mjs';
import { strips, coarse } from '../../strips.mjs';
import { GREEN, TRIM, HIDE, PLATE, LEAD, hard, forge } from './frame.mjs';
import { neckOf } from './prow.mjs';
const { sin, cos, hypot, abs, max, min, floor, atan2, sqrt, round, PI } = Math;

export const fine = (p, n) => (p[1] < 1.57 && hypot(p[0], p[2]) < 0.09 ? 0.6 : n[0] * p[0] + n[2] * p[2] + n[1] * (p[1] - 1.68) < -0.02 ? 0.55 : 1.5);

// ───── the bowl, from the flange to the crown: [metres from the axis, height]
const BOWL = [[0.1165, 1.578], [0.1155, 1.592], [0.1185, 1.61], [0.1265, 1.636], [0.132, 1.664], [0.1338, 1.694], [0.1318, 1.724], [0.1255, 1.754], [0.1145, 1.782], [0.0985, 1.806], [0.077, 1.8255], [0.05, 1.8395], [0.024, 1.8465], [0, 1.848]];
// where it was struck, and where it lay on a stone for years: [angle, height, how wide, how deep]
const DENTS = [[0.62, 1.79, 0.034, 0.014], [-0.85, 1.745, 0.03, 0.011], [2.1, 1.75, 0.045, 0.016], [-2.3, 1.68, 0.05, 0.013], [2.75, 1.64, 0.03, 0.009], [-0.42, 1.805, 0.02, 0.008], [-1.75, 1.8, 0.036, 0.012], [0.8, 1.625, 0.022, 0.006]];
const beaten = (a, y) => {
  let h = 0.0016 * noise(a * 3, y * 26, 1, 4);
  for (const [b, v, w, d] of DENTS) { let q = a - b; if (q > PI) q -= 2 * PI; if (q < -PI) q += 2 * PI; const e = hypot(q * 0.128, y - v); if (e < w) h -= d * smooth(w, w * 0.08, e); }
  return h;
};
const reach = y => { let i = 0; while (i < BOWL.length - 2 && y > BOWL[i + 1][1]) i++; const [a, b] = [BOWL[i], BOWL[i + 1]]; return lerp(a[0], b[0], clamp((y - a[1]) / (b[1] - a[1]))); };
const on = (a, y, off = 0) => { const r = reach(y) + beaten(a, y) + 0.0045 + off; return [sin(a) * r, y, cos(a) * r]; };

// ───── matter
const COPPER = (seed, o) => GREEN(seed, { c: [0.7, 0.44, 0.31], green: 0.78, brown: 0.62, wear: 0.55, dents: 0.5, ...o });
const BOLTS = Array.from({ length: 8 }, (_, i) => ((i + 0.5) / 8) * 2 * PI);
// two seams where the sheet was closed, run full of solder; it stands a little proud and has stayed grey
const SEAMS = over(COPPER(91), (() => {
  const seam = (x, y, z) => { const a = atan2(x, z), r = hypot(x, z); return min(abs(a - 1.02 - 0.03 * sin(y * 40)), abs(a + 2.12 - 0.02 * sin(y * 37))) * max(r, 0.02) + (y < 1.6 ? 1 : 0); };
  return {
    fine: (x, y, z) => { const d = seam(x, y, z); return d < 0.006 ? 0.0014 * smooth(0.0046, 0.0018, d + 0.0009 * n3(x * 160, y * 160, z * 160, 3)) - 0.0007 * smooth(0.0011, 0.0058, d) * smooth(0.006, 0.0052, d) : 0; },
    look(t, x, y, z) { const d = seam(x, y, z), k = smooth(0.0046, 0.0032, d + 0.0009 * n3(x * 160, y * 160, z * 160, 3)); if (k > 0) { t.c = V.lerp(t.c, V.mul([0.5, 0.52, 0.52], 1 + 0.25 * n3(x * 90, y * 90, z * 90, 5)), k * 0.85); t.rough = lerp(t.rough, 0.5, k); t.metal = lerp(t.metal, 0.75, k); } else t.c = V.mul(t.c, 1 - 0.45 * smooth(0.0085, 0.0046, d)); },
  };
})());
const RINGLIT = TRIM(92, { green: 0.6, wear: 0.9, polish: 0.4 }), DOOR = TRIM(93, { green: 0.5, wear: 0.95, polish: 0.5 });
const DRIPS = [...BOLTS.map(a => [sin(a) * 0.128, 1.604, cos(a) * 0.128]), [0.137, 1.665, 0.01], [-0.137, 1.665, 0.01], [0.1, 1.7, 0.09], [-0.1, 1.7, 0.09], [0.03, 1.8, -0.1], [-0.02, 1.795, -0.105], [0.055, 1.64, 0.12], [-0.055, 1.64, 0.12]];
const SKIN = stain(SEAMS, { kind: 'green', from: DRIPS, long: 0.09, wide: 0.02, amount: 0.95, seed: 12 });
const VOID = { c: [0.03, 0.034, 0.034], rough: 0.95, metal: 0, lay: 24 };
const DARK = HIDE(95, { c: [0.09, 0.08, 0.066], salt: 0.3 });
const PANE = glass({ c: [0.17, 0.28, 0.25], salt: 0.35, scratches: 0.8, seed: 9 });
const HOSE = over(HIDE(96, { c: [0.29, 0.16, 0.115], cracks: 0.9, salt: 0.6 }), {});

export default () => {
  const B5 = p => hard(p, 5);
  const bowl = lathe([0, 0, 0], BOWL, 0.0047, { warp: beaten, reach: 0.02, ...B5(SKIN) });
  bowl.far = (x, y, z) => { const r = hypot(x, z), d = hypot(r, y < 1.7 ? 0 : (y - 1.7) * 0.92); return max(d - 0.146, 1.565 - y, y - 1.862, 0); };
  // the lights: a pipe through the wall, then what is set on it
  const W = [0, 1.69, 0.128], side = s => { const a = s * 1.5, n = V.norm([sin(a), 0.03, cos(a)]); return { c: V.mad([0, 1.697, 0], n, 0.131), n, s }; }, sides = [side(1), side(-1)];
  const body = new Group([
    bowl,
    cut(bar([0, W[1], 0.05], [0, W[1], 0.2], 0.0465, 0.0465, { k: 0.0008 })),
    ...sides.map(q => cut(bar(V.mad(q.c, q.n, -0.05), V.mad(q.c, q.n, 0.05), 0.0335, 0.0335, { k: 0.0008 }))),
  ], { k: 0.0008 });
  // the flange: broad, turned down, hammered up again where it caught on something
  const lipped = (a, y) => 0.004 * noise(a * 1.6, 1, 2, 6) - 0.013 * smooth(0.32, 0, abs(a - 0.95)) * smooth(0.13, 0.17, 0.17);
  const flange = new Group([
    lathe([0, 0, 0], [[0.1155, 1.59], [0.121, 1.583], [0.142, 1.5765], [0.158, 1.568], [0.1655, 1.561]], 0.0043, { warp: lipped, lift: a => 0.0075 * smooth(0.4, 0, abs(a - 0.95)) + 0.0025 * sin(a * 2 + 1), reach: 0.02, ...B5(stain(COPPER(97, { green: 0.85 }), { kind: 'green', from: BOLTS.map(a => [sin(a) * 0.148, 1.576, cos(a) * 0.148]), long: 0.05, wide: 0.024, amount: 1, seed: 14 })) }),
    lathe([0, 0, 0], [[0.1668, 1.5605], [0.1668, 1.5625]], 0.0052, { warp: lipped, lift: a => 0.0075 * smooth(0.4, 0, abs(a - 0.95)) + 0.0025 * sin(a * 2 + 1), reach: 0.02, ...B5(TRIM(98, { green: 0.7 })) }),
    // the belt of brass where bowl and flange are clamped together
    lathe([0, 0, 0], [[0.1205, 1.593], [0.1215, 1.609]], 0.0058, { warp: (a, y) => beaten(a, y) * 0.4, reach: 0.01, ...B5(TRIM(99, { green: 0.65, wear: 0.8 })) }),
  ], { k: 0.0012 });
  const bolts = new Group(BOLTS.flatMap((a, i) => {
    const up = 0.0075 * smooth(0.4, 0, abs(a - 0.95)) + 0.0025 * sin(a * 2 + 1), c = [sin(a) * 0.1475, 1.579 + up, cos(a) * 0.1475], out = [sin(a), 0, cos(a)], t = 0.4 * (hash(i, 1, 2, 3) - 0.5), F = { to: V.norm([out[0] * 0.3, 1, out[2] * 0.3]), side: [cos(a + t), 0, -sin(a + t)] }, P = B5(TRIM(100 + (i % 3), { green: 0.6, wear: 0.95 }));
    return i === 5 ? [drum(c, 0.0062, 0.0012, 0.0006, { ...F, ...P })] : [drum(c, 0.0118, 0.0018, 0.0008, { ...F, ...P }), box(V.add(c, [0, 0.0055, 0]), [0.0078, 0.0052, 0.0078], 0.0016, { ...F, ...P })];
  }), { k: 0.0008 });
  // ── the side lights: a turned ring, a pane, a grille of three bars and one across
  const eyes = new Group(sides.flatMap(({ c, n, s }) => {
    const up = V.norm(V.sub([0, 1, 0], V.mul(n, n[1]))), x = V.cross(up, n), P = B5(RINGLIT), p = (u, v, w) => V.add(c, V.add(V.add(V.mul(x, u), V.mul(up, v)), V.mul(n, w)));
    return [
      lathe(c, [[0.0325, -0.006], [0.0325, 0.0125]], 0.0042, { to: n, side: x, ...P }), ring(p(0, 0, 0.0135), 0.0375, 0.0058, { to: n, side: x, ...P }), ring(p(0, 0, 0.002), 0.0405, 0.0048, { to: n, side: x, ...P }),
      ...[-0.0155, 0, 0.0155].map(u => bar(p(u, -0.034, 0.017 + 0.004 * (u ? 0 : 1)), p(u + (s > 0 && u > 0 ? 0.004 : 0), 0.034, 0.017 + 0.004 * (u ? 0 : 1)), 0.0028, 0.0028, P)), bar(p(-0.036, 0.001, 0.016), p(0.036, 0.001, 0.016), 0.0026, 0.0026, P),
      drum(p(0, 0, 0.001), 0.032, 0.0025, 0.0008, { to: n, side: x, ...B5(s > 0 ? PANE : { ...VOID, c: [0.16, 0.16, 0.12] }) }),
      // what has made its house behind the right one
      ...(s < 0 ? [[-0.012, 0.01, 0.0098], [0.007, 0.0125, 0.0088], [0.016, -0.004, 0.0082], [-0.003, -0.006, 0.0105], [-0.0195, -0.0085, 0.0074], [0.0065, -0.0195, 0.0086], [-0.0115, -0.0215, 0.007], [0.0215, 0.0115, 0.006], [-0.0225, 0.004, 0.0056]].flatMap(([u, v, r], i) => { const lean = V.norm(V.add(n, V.add(V.mul(x, u * 14), V.mul(up, v * 14)))), q = p(u, v, 0.0025); return [bar(q, V.mad(q, lean, r * 0.95), r * 1.02, r * 0.55, { ...B5(barnacle({ size: r * 2, seed: 40 + i })), k: 0.0008 }), cut(ball(V.mad(q, lean, r * 1.42), [r * 0.5, r * 0.62, r * 0.36], { to: lean, k: 0.0006, paint: { c: [0.09, 0.08, 0.07], rough: 0.9, lay: 2, scl: 16 } }))]; }) : []),
    ];
  }), { k: 0.0008 });
  // ── the front light: its seat, which stays (a brass rim and the dark behind it), and its door
  const Z = [0, 0, 1], P5 = B5(RINGLIT);
  const seat = new Group([
    lathe([0, W[1], 0], [[0.0505, 0.098], [0.0505, 0.1325]], 0.0055, { to: Z, side: [1, 0, 0], ...P5 }), ring([0, W[1], 0.116], 0.0565, 0.0062, { to: Z, side: [1, 0, 0], ...P5 }),
    // the lug the door hangs on, and the one its wing nut pulls against
    box([0.0655, W[1], 0.121], [0.0085, 0.0155, 0.008], 0.002, P5), box([-0.0645, W[1], 0.123], [0.0075, 0.0075, 0.0075], 0.002, P5),
  ], { k: 0.0008 });
  const B22 = p => hard(p, 22), PD = B22(DOOR);
  const door = new Group([
    lathe([0, W[1], 0], [[0.0445, 0.1385], [0.0565, 0.1385]], 0.0045, { to: Z, side: [1, 0, 0], ...PD }), ring([0, W[1], 0.1435], 0.0585, 0.005, { to: Z, side: [1, 0, 0], ...PD }), ring([0, W[1], 0.1445], 0.0445, 0.0036, { to: Z, side: [1, 0, 0], ...PD }),
    // eight screws in its face
    ...Array.from({ length: 8 }, (_, i) => { const a = (i + 0.5) * (PI / 4); return drum([sin(a) * 0.0515, W[1] + cos(a) * 0.0515, 0.1435], 0.0034, 0.0022, 0.0008, { to: Z, side: [1, 0, 0], ...PD }); }),
    // hinge: a knuckle and its leaf; opposite, the swing bolt with its wing nut
    bar([0.066, W[1] - 0.0215, 0.1295], [0.066, W[1] + 0.0215, 0.1295], 0.0058, 0.0058, PD), box([0.0605, W[1], 0.1375], [0.0085, 0.0085, 0.0038], 0.0016, PD),
    bar([-0.0575, W[1] - 0.001, 0.1375], [-0.0745, W[1] - 0.001, 0.1385], 0.0048, 0.0044, PD), box([-0.0755, W[1] - 0.001, 0.1385], [0.003, 0.0145, 0.0052], 0.0018, { ...PD, to: [0.1, 0.94, 0.34] }),
  ], { k: 0.0008 });
  // ── inside: hide gone black, stuffed with felt once; seen when the door is open
  const inner = lathe([0, 0, 0], BOWL.slice(1).map(([r, y]) => [max(r - 0.011, 0), y - (y > 1.8 ? 0.011 : 0.004)]), 0.0072, { warp: beaten, reach: 0.02, ...B5(DARK) });
  const lined = new Group([inner, cut(bar([0, W[1], 0.05], [0, W[1], 0.2], 0.048, 0.048, { k: 0.0008 }))], { k: 0.0008 });
  // ── the union on the crown for the hose
  const U = [[0.002, 1.79, -0.098], [0.004, 1.806, -0.121]];
  const union = new Group([bar(...U, 0.0205, 0.0205, B5(RINGLIT)), ring(U[0], 0.0245, 0.0055, { to: V.sub(U[1], U[0]), ...B5(RINGLIT) }), drum(U[1], 0.0238, 0.0062, 0.002, { to: V.sub(U[1], U[0]), ...B5(RINGLIT) })], { k: 0.001 });

  // the hose: canvas and rubber over a wire, bitten off
  const path = curve([U[1], [0.008, 1.822, -0.15], [0.016, 1.81, -0.186], [0.022, 1.755, -0.2015], [0.021, 1.69, -0.199], [0.015, 1.625, -0.1975], [0.008, 1.583, -0.2]], 60), at = t => { const u = clamp(t) * 60, i = min(floor(u), 59); return V.lerp(path[i], path[i + 1], u - i); };
  const len = 0.31, N = 38, bitten = u => 1 - 0.07 * (0.5 + 0.5 * sin(u * 2 * PI * 2 + 1)) - 0.045 * abs(sin(u * 17));
  const tube = (r0, turn, dark) => ({
    nu: 8, nv: dark ? 3 : N, closed: true, turn, far: dark ? 6 : 70,
    at: (u, v) => { const t = dark ? lerp(0.86, bitten(u), v) : v * lerp(1, bitten(u), v ** 6), c = at(t), T = V.norm(V.sub(at(t + 0.01), at(t - 0.01))), X = V.norm(V.cross(T, [1, 0, 0.1])), Y = V.cross(T, X), a = u * 2 * PI, k = round(v * N) % 2, r = r0 + (dark ? 0 : k ? 0.0032 : -0.0016) * (1 - smooth(0.96, 1, v)) + 0.0016 * noise(a, t * 9, 3, 7) - (dark ? 0 : 0.004 * smooth(0.06, 0, abs(t - 0.44)) * max(cos(a), 0)); return V.add(c, V.add(V.mul(X, cos(a) * r), V.mul(Y, sin(a) * r))); },
    flat: (u, v) => [u * 0.11, v * len], paint: dark ? { ...VOID, look: undefined } : HOSE, seed: 3,
    last: dark ? undefined : (t, u, v) => { const k = abs(((v * N) / 2) % 1 - 0.5) * 2, e = smooth(0.965, 1, v); t.c = V.mul(t.c, lerp(0.42, 1.1, k)); t.c = V.lerp(t.c, [0.62, 0.55, 0.43], e * 0.8); t.rough = lerp(t.rough, 0.9, e); t.n = t.n; },
    bones: () => [[5, 1]],
  });
  const hose = strips([tube(0.0172, false, false), tube(0.0148, true, true)], { cell: 0.02 });
  // the glass: what the frame has held on to. Struck once, below and to the left of the middle, and picked at since: [from, to round the rim, where its point stands
  // (right, up, in radii of the pane), and a second point where it has broken twice]
  const PIECES = [[0.01, 0.085, 0.16, 0.5], [0.095, 0.21, 0.42, 0.52, 0.66, 0.3], [0.215, 0.268, 0.82, -0.02], [0.275, 0.4, 0.3, -0.34, 0.62, -0.16], [0.405, 0.47, 0.22, -0.72], [0.475, 0.6, -0.2, -0.46, 0.03, -0.63], [0.606, 0.66, -0.66, -0.52], [0.665, 0.79, -0.42, -0.12, -0.62, -0.32], [0.86, 0.985, -0.18, 0.36, -0.42, 0.55]];
  const shards = strips(PIECES.map(([f0, f1, x, y, x2, y2], i) => ({
    nu: 2, nv: 2, turn: false, under: 2, thick: 0.003, far: 4, seed: i,
    at: (u, v) => {
      const a = lerp(f0, f1, u) * 2 * PI, X = sin(a), Y = cos(a), q = x2 === undefined ? [x, y] : V.lerp([x, y, 0], [x2, y2, 0], u), k = v + 0.09 * sin(v * PI) * (hash(i, round(u * 2), 1, 1) - 0.5);
      return [0.0445 * lerp(X, q[0], k), W[1] + 0.0445 * lerp(Y, q[1], k), 0.1395 + 0.003 * (hash(i, 1, 1, 1) - 0.5) * v];
    },
    flat: (u, v) => [u * 0.02, v * 0.03], paint: PANE, last(t, u, v) { const e = max(smooth(0.1, 0, u), smooth(0.9, 1, u), smooth(0.9, 1, v)), c = smooth(0.05, 0.0, abs(n3(u * 3 + i * 7, v * 2.4, i, 19))); t.c = V.lerp(V.mul(t.c, 0.55), [0.66, 0.84, 0.77], max(e * 0.85, c * 0.6)); t.rough = lerp(t.rough, 0.3, e); }, soft: 0.5, bones: () => [[22, 1]],
  })), { shade: false, contact: false });
  const all = [body, flange, bolts, eyes, seat, door, lined, union], rest = g => new Group(all.filter(q => q !== g), { k: 0.0008 });
  return join(
    forge(body, { name: 'bowl', h: 0.0042, tris: 720, tris2: 180, shade: rest(body) }),
    forge(lined, { name: 'lining', h: 0.0062, tris: 180, tris2: 50, shade: rest(lined) }),
    forge(flange, { name: 'flange', h: 0.0036, tris: 420, tris2: 84, shade: rest(flange) }),
    coarse(forge(bolts, { name: 'bolts', h: 0.0022, tris: 260, tris2: 80, blocks: true, shade: rest(bolts) }), 0.016, 60),
    coarse(forge(eyes, { name: 'side lights', h: 0.0022, tris: 600, tris2: 90, shade: rest(eyes) }), 0.02, 90),
    forge(seat, { name: 'seat', h: 0.0028, tris: 170, tris2: 40, shade: rest(seat) }),
    forge(door, { name: 'door', h: 0.0022, tris: 420, tris2: 70, shade: new Group([seat], { k: 0.0008 }) }),
    forge(union, { name: 'union', h: 0.003, tris: 90, tris2: 24, shade: rest(union) }),
    neckOf(1.63, 0.0715, 220), hose, shards,
  );
};

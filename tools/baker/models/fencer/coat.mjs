// What is left of a captain's coat, and what he wears under it. The right sleeve was torn off at the shoulder; the epaulette stayed
import { Group } from '../../sdf.mjs';
import { make } from '../../mesh.mjs';
import { FORM, GOLD, INDIGO, LAY, LINEN, LOW, M, OUT, PEARL, TOP, V, WINE, core, field, gild, lace, lerp3, near, on, part, stitch, thinner, trunk, up, waist, worn } from './kit.mjs';
import { TAU, ball, bar, barnacles, box, clamp, cut, fbm, hung, lathe, lerp, limb, noise, ring, rope, rumple, smooth, stain } from '../_parts.mjs';
const { sin, cos, abs, max, min, atan2, hypot, floor, PI } = Math;

// how far round from the front the coat's edge stands, and where a point lies on him: how far round, how far from that edge in metres
const edge = y => lerp(lerp(0.66, 0.56, smooth(1.4, 1.24, y)), 1.16, smooth(1.21, 1.02, y)) + 0.12 * smooth(1.42, 1.58, y), wide = y => lerp(0.1, 0.42, smooth(1.26, 1.5, y));
const round = (x, y, z) => {
  const [rx, , cz] = waist(y), a = atan2(x, (z - cz) * 1.22);
  return [a, (abs(a) - edge(y)) * rx * 0.85, rx];
};
// it was cut to stand out over the hips
const skirt = y => 0.012 * smooth(1.12, 1.05, y);

// ───── the coat
const BUTTON = [1.09, 1.17, 1.25, 1.33, 1.41, 1.485], buttonAt = (s, y) => s * (edge(y) + 0.2 + (y > 1.28 ? 0.12 * smooth(1.28, 1.45, y) : 0));
// a loop of gold cord from every button to the edge. → 0..1
const loops = (a, u, y, rx) => {
  let k = 0;
  for (const b of BUTTON) {
    if (abs(y - b) > 0.02) continue;
    const l = (buttonAt(1, b) - edge(b)) * rx * 0.85, d = abs(hypot(max(0, -(u - 0.006)), max(0, u - l), 0) + abs(y - b) - 0.0062);
    if (u > 0.002 && u < l + 0.012) k = max(k, smooth(0.0036, 0.0016, d));
  }
  return k;
};
const seams = (a, y, rx) => {
  // down the middle of the back, and from under each arm round to the skirts
  const back = (PI - abs(a)) * rx, side = (abs(a) - 2.0 - 0.42 * smooth(1.16, 1.5, y)) * rx;
  return [back, side];
};
const COAT = {
  ...INDIGO,
  fine: (x, y, z) => {
    const [a, u, rx] = round(x, y, z), [b, s] = seams(a, y, rx), w = 0.024, k = u > 0.003 && u < 0.003 + w && y < 1.262 ? 0.0012 + 0.0009 * lace((u - 0.003) / w, y, w) : 0;
    return k - 0.0012 * (smooth(0.0028, 0.0006, abs(b)) + smooth(0.0028, 0.0006, abs(s))) + 0.0011 * loops(a, u, y, rx) * (y < 1.27 ? 1 : 0) + 0.0005 * noise(x * 60, y * 40, z * 60, 5);
  },
  look: (t, x, y, z) => {
    INDIGO.look(t, x, y, z);
    const [a, u, rx] = round(x, y, z), [b, s] = seams(a, y, rx), w = 0.024, thread = max(stitch(abs(b) - 0.006, y), stitch(abs(s) - 0.006, y)) * 0.5;
    t.c = lerp3(t.c, [0.34, 0.33, 0.36], thread);
    const f = (u - 0.003) / w;
    if (y < 1.262 && f > 0 && f < 1) gild(t, smooth(0, 0.06, f) * smooth(1, 0.94, f), lace(f, y, w), x, y, z);
    else if (y < 1.27) gild(t, loops(a, u, y, rx), 1, x, y, z);
  },
}, FACE = {
  // the facings: wine velvet with lace along the fold and loops across
  ...WINE,
  fine: (x, y, z) => {
    const [a, u, rx] = round(x, y, z), w = 0.017, f = (u - 0.004) / w, q = (wide(y) * rx * 0.85 - u - 0.004) / w;
    return (f > 0 && f < 1 ? 0.001 + 0.0008 * lace(f, y, w) : 0) + (q > 0 && q < 1 ? 0.001 + 0.0008 * lace(q, y, w) : 0) + 0.0011 * loops(a, u, y, rx);
  },
  look: (t, x, y, z) => {
    WINE.look(t, x, y, z);
    const [a, u, rx] = round(x, y, z), w = 0.017, f = (u - 0.004) / w, q = (wide(y) * rx * 0.85 - u - 0.004) / w;
    if (f > 0 && f < 1) gild(t, 1, lace(f, y, w), x, y, z);
    else if (q > 0 && q < 1) gild(t, 1, lace(q, y, w), x, y, z);
    else gild(t, loops(a, u, y, rx), 1, x, y, z);
  },
};

// ───── the waistcoat: ivory satin, worked with silk by somebody who was fond of him
const hem = a => 1.05 - 0.05 * smooth(0.32, 0.0, abs(a - 0.21)) - 0.02 * smooth(1.1, 1.5, a);
const flower = (u, v, id) => {
  // five petals, a heart and two leaves, in a cell a few centimetres wide. → [petal, heart, leaf]
  const r = hypot(u, v), a = atan2(u, v) + id * 6, p = smooth(0.5, 0.42, r / (0.62 + 0.38 * abs(cos(a * 2.5)))), h = smooth(0.17, 0.12, r), l = smooth(0.13, 0.07, hypot((abs(u) - 0.52) * 0.55, v + 0.38 + 0.35 * abs(u) * (id - 0.3)));
  return [p, h, l * (1 - p)];
};
const SILK = (x, y, z) => {
  const cz = waist(y)[2], a = atan2(x, z - cz), rx = 0.115, X = a * rx, out = { c: null, k: 0, h: 0 };
  const put = (c, k, h) => {
    if (k > 0.02) {
      out.c = out.c ? lerp3(out.c, c, k) : c;
      out.k = max(out.k, k);
      out.h = max(out.h, h * k);
    }
  };
  // along both front edges and round the hem: a running stem with flowers in its bends
  const border = min(abs(X) > 0.004 ? abs(X) - 0.004 : 1, max(0, y - hem(abs(a)))), run = abs(X) - 0.004 < y - hem(abs(a)) ? y : X;
  if (border < 0.036 && z > 0) {
    const u = border / 0.034, v = run / 0.052, s = sin(v * TAU), stem = smooth(0.1, 0.04, abs(u - 0.5 - 0.24 * s) / 1.5), i = floor(v * 2), w = part(v * 2) - 0.5, [p, q, l] = flower((u - 0.5 + 0.24 * (i & 1 ? -1 : 1)) * 2.1, w * 1.7, abs(sin(i * 7.7)));
    put([0.4, 0.46, 0.24], max(stem, l), 0.0005);
    put(i & 1 ? [0.72, 0.3, 0.33] : [0.36, 0.46, 0.66], p, 0.0008);
    put([0.85, 0.66, 0.28], q, 0.001);
    put([0.8, 0.64, 0.32], max(smooth(0.05, 0.02, abs(u - 0.03)), smooth(0.05, 0.02, abs(u - 0.99))), 0.0005);
  } else if (z > -0.02) {
    const g = 0.045, j = floor(y / g), X2 = X + (j & 1 ? g / 2 : 0), i = floor(X2 / g), u = part(X2 / g) - 0.5, v = part(y / g) - 0.5, [p, q, l] = flower(u * 2.9, v * 2.9, part(sin(i * 12.9 + j * 78.2) * 43.7));
    put([0.45, 0.5, 0.3], l * 0.8, 0.0004);
    put([0.78, 0.45, 0.42], p * 0.8, 0.0006);
    put([0.85, 0.7, 0.36], q, 0.0008);
  }
  return out;
};
const SATIN = {
  c: [0.93, 0.86, 0.72], rough: 0.4, soft: 0.25, lay: LAY.cloth, scl: 15, tone: stain(0.34, 7, 9),
  fine: (x, y, z) => {
    const X = x, shut = X > 0 ? 1 : 0;
    return SILK(x, y, z).h - 0.0022 * smooth(0.004, 0.0008, abs(X - 0.001)) * smooth(0, 0.05, z) + 0.0004 * shut + 0.0006 * sin(y * 170 + 5 * noise(x * 14, y * 9, z * 14, 2)) * smooth(1.3, 1.1, y);
  },
  look: (t, x, y, z) => {
    worn([0.98, 0.94, 0.84], 0.3)(t, x, y, z);
    // brine has crept up it, and there is a darn that is not embroidery
    const n = fbm(x * 11, y * 11, z * 11, 4, 77), tide = smooth(0.05, 0.0, abs(y - 1.17 - 0.09 * n)) * 0.35 + smooth(1.2, 1.02, y + 0.08 * n) * 0.3, s = SILK(x, y, z);
    t.c = lerp3(t.c, [0.52, 0.44, 0.27], tide);
    if (s.c) {
      t.c = lerp3(t.c, s.c.map(q => q * (0.82 + 0.3 * n)), s.k * 0.85);
      t.rough = lerp(t.rough, 0.5, s.k);
    }
    // buttonholes, all of them on his right
    for (const b of [1.13, 1.195, 1.26, 1.325, 1.39, 1.455]) if (abs(y - b) < 0.006) t.c = lerp3(t.c, [0.42, 0.33, 0.2], smooth(0.0026, 0.001, abs(y - b)) * smooth(0.024, 0.02, abs(x + 0.018)) * smooth(0.0, 0.04, z) * 0.8);
  },
};

// the sleeve he has left: a darn at the elbow, sewn with sail thread
const patch = (x, y, z) => {
  const c = [0.455, 1.325, -0.075], d = V.norm([0.72, -0.69, 0.06]), u = V.dot(V.sub([x, y, z], c), d), v = (z - c[2]) * 0.3 + V.dot(V.sub([x, y, z], c), V.norm([0.69, 0.72, 0]));
  return max(abs(u + 0.15 * v) - 0.034, abs(v - 0.1 * u) - 0.027);
};
const SLEEVE = {
  ...INDIGO,
  fine: (x, y, z) => {
    const p = z < 0 ? patch(x, y, z) : 1;
    return p < 0.004 ? 0.0011 * smooth(0.001, -0.001, p) + 0.0012 * stitch(p + 0.003, x + y * 1.3 + z, 0.012, 0.003) : 0;
  },
  look: (t, x, y, z) => {
    INDIGO.look(t, x, y, z);
    const p = z < 0 ? patch(x, y, z) : 1;
    if (p < 0.004) {
      t.c = t.c.map((q, i) => lerp(q, q * [1.55, 1.2, 0.72][i], smooth(0.001, -0.001, p)));
      t.c = lerp3(t.c, [0.66, 0.6, 0.48], stitch(p + 0.003, x + y * 1.3 + z, 0.012, 0.003) * 0.9);
    }
  },
};
const CUFF = [0.533, 1.23, -0.01], CUFFED = {
  ...WINE,
  fine: (x, y, z) => {
    const d = V.dot(V.sub([x, y, z], CUFF), OUT), f = (d - 0.004) / 0.02;
    return f > 0 && f < 1 ? 0.0011 + 0.0009 * lace(f, atan2(z, y - 1.2) * 0.07, 0.02) : 0;
  },
  look: (t, x, y, z) => {
    WINE.look(t, x, y, z);
    const d = V.dot(V.sub([x, y, z], CUFF), OUT), f = (d - 0.004) / 0.02;
    if (f > 0 && f < 1) gild(t, 1, lace(f, atan2(z, y - 1.2) * 0.07, 0.02), x, y, z);
  },
};
const ragged = (x, y, z) => 0.012 * noise(x * 38, y * 38, z * 38, 8) + 0.022 * noise(x * 15, y * 15, z * 15, 4);

function body() {
  const sleeve = rumple(0.0066, 44), list = [
    // the waistcoat and its two points
    field([0, 1.32, 0, 0.42], (x, y, z) => max(core.at(x, y, z) - 0.0035, hem(abs(atan2(x, z - waist(y)[2]))) - y, y - 1.66), { paint: SATIN, k: 0.003, bone: trunk, bump: (x, y, z) => {
      // drawn tight between the buttons
      const pull = [1.13, 1.195, 1.26, 1.325, 1.39, 1.455].reduce((s, b) => s + smooth(0.03, 0, abs(y - b)) * 0.5, 0);
      return 0.0024 * noise(x * 22, y * 15, z * 22, 3) + 0.0018 * pull * smooth(0.09, 0.0, abs(x)) * smooth(0, 0.05, z) - 0.0022 * smooth(0.009, 0.002, abs(x - 0.001)) * smooth(0, 0.05, z);
    }, amp: 0.006 }, up),
    field([0, 1.33, 0, 0.42], (x, y, z) => max(core.at(x, y, z), 1.062 - y), { paint: SATIN, k: 0.003, bone: trunk }, up),
    ...[1.13, 1.195, 1.26, 1.325, 1.39, 1.455].map((y, i) => ball(on(0.03, y, 0.0068), [0.0082, 0.0082, 0.0052], { k: 0.0012, paint: PEARL, bone: i < 1 ? 1 : i < 3 ? 2 : 3 })),
    // a watch chain, and no watch
    rope([on(0.42, 1.185, 0.007), on(0.3, 1.145, 0.0105), on(0.16, 1.14, 0.0105), on(0.03, 1.195, 0.009)], 0.0032, { n: 14, k: 0.0015, paint: GOLD, bone: 2, bump: (x, y) => 0.0009 * sin((x * 1.0 + y * 0.6) * 1500), amp: 0.0015 }),
    // the coat, open in front
    field([0, 1.32, 0, 0.44], (x, y, z) => {
      const d = core.at(x, y, z), [, u] = round(x, y, z);
      return max(d - 0.0197 - skirt(y), -u, y - 1.655, 1.045 - y);
    }, { paint: COAT, k: 0.003, bone: trunk, bump: (x, y, z) => 0.0036 * noise(x * 15, y * 10, z * 15, 6) + 0.0024 * sin(y * 58 + 4 * noise(x * 7, y * 5, z * 7)) * smooth(1.32, 1.14, y), amp: 0.007 }, up),
    // turned-back facings, wide at the top
    field([0, 1.42, 0.03, 0.26], (x, y, z) => {
      const d = core.at(x, y, z), [a, u, rx] = round(x, y, z);
      return max(d - 0.0275, 0.001 - u, u - wide(y) * rx * 0.85, y - 1.575 + (abs(a) - edge(y)) * 0.05, 1.255 - y);
    }, { paint: FACE, k: 0.002, bone: trunk, bump: (x, y, z) => 0.002 * noise(x * 24, y * 18, z * 24, 4), amp: 0.003 }, up),
    // buttons nobody has done up for years
    ...[1, -1].flatMap(s => BUTTON.map((y, i) => {
      const a = buttonAt(s, y), p = on(a, y, (y > 1.27 ? 0.031 : 0.0225) + skirt(y)), n = V.norm([sin(a), 0, cos(a)]);
      return s > 0 && i === 3 ? null : ball(p, [0.012, 0.0066, 0.012], { to: n, k: 0.0015, paint: GOLD, bone: i < 1 ? 1 : i < 3 ? 2 : 3, bump: (x, q, z) => 0.0007 * sin(V.len(V.sub([x, q, z], p)) * 900), amp: 0.001 }); // one is lost
    })).filter(Boolean),
    // its collar
    lathe([0, 1.64, -0.018], [[0.09, -0.012], [0.08, 0.02], [0.086, 0.085]], [0.007, 0.0065, 0.005], { paint: { ...WINE, look: (t, x, y, z) => {
      WINE.look(t, x, y, z);
      const f = (1.722 - y) / 0.02;
      if (f > 0 && f < 1) gild(t, 1, lace(f, atan2(x, z + 0.018) * 0.086, 0.02), x, y, z);
    }, fine: (x, y, z) => {
      const f = (1.722 - y) / 0.02;
      return f > 0 && f < 1 ? 0.001 + 0.0008 * lace(f, atan2(x, z + 0.018) * 0.086, 0.02) : 0;
    } }, k: 0.012, bone: [[3, 0], [3, 0.4], [4, 1.2]], warp: a => 0.006 * sin(a * 3), reach: 0.03 }),
    cut(box([0, 1.7, 0.09], [0.046, 0.075, 0.075], 0.01), { k: 0.006 }),
    // the sleeve was torn off: a stump of it, and the lining
    field([-0.19, 1.6, -0.02, 0.15], (() => {
      const l = limb([-0.115, 1.615, -0.017], [-0.29, 1.475, -0.026], [[0, 0.074, 0.078], [0.45, 0.073, 0.079], [1, 0.07, 0.076]]), d = V.norm([-0.175, -0.14, -0.009]);
      return (x, y, z) => max(l.at(x, y, z), V.dot(V.sub([x, y, z], [-0.115, 1.615, -0.017]), d) - 0.118 - 1.5 * ragged(x, y, z));
    })(), { paint: { ...INDIGO, look: (t, x, y, z) => {
      INDIGO.look(t, x, y, z);
      // threads, where it gave way
      const e = V.dot(V.sub([x, y, z], [-0.115, 1.615, -0.017]), V.norm([-0.175, -0.14, -0.009])) - 0.118 - 1.5 * ragged(x, y, z), k = smooth(-0.02, -0.001, e);
      t.c = lerp3(t.c, [0.46, 0.46, 0.5], k * (0.35 + 0.65 * smooth(0.1, 0.5, noise(x * 160, y * 30, z * 160, 3))));
    } }, k: 0.012, bone: [[10, 0]], bump: (x, y, z) => 0.003 * noise(x * 30, y * 22, z * 30, 4), amp: 0.004 }),
    ball([-0.186, 1.688, -0.018], [0.059, 0.0135, 0.052], { to: [-0.36, 1, 0], paint: GOLD, k: 0.005, bone: 10, bump: (x, y, z) => {
      const r = hypot(x + 0.186, z + 0.018), a = atan2(x + 0.186, z + 0.018);
      return r > 0.03 ? 0.0016 * sin(a * 40 + r * 500) : 0.002 * smooth(0.02, 0.012, r * (1 + 0.35 * sin(a * 5))); // cord round it, and a star
    }, amp: 0.0025 }),
    box([-0.118, 1.695, -0.019], [0.05, 0.007, 0.024], 0.004, { to: [-0.22, 1, 0], paint: { ...GOLD, fine: (x, y, z) => 0.0008 * lace((z + 0.045) / 0.052, x, 0.05) }, k: 0.004, bone: [[3, 0.2], [10, 0.8]] }),
    // the other sleeve, with the cuff of a man who took his gloves off for dinner
    limb([0.13, 1.62, -0.018], [0.42, 1.36, -0.03], [[0, 0.072, 0.075], [0.5, 0.058, 0.061], [1, 0.05, 0.052]], { paint: SLEEVE, k: 0.035, bone: [[6, 0], [7, 0.28], [7, 0.85], [8, 1.15]], bump: sleeve, amp: 0.012 }),
    limb([0.42, 1.36, -0.03], [0.58, 1.175, -0.001], [[0, 0.05, 0.053], [0.5, 0.047, 0.05], [1, 0.044, 0.048]], { paint: SLEEVE, k: 0.04, bone: 8, bump: sleeve, amp: 0.012 }),
    limb([0.532, 1.231, -0.01], [0.603, 1.149, 0.003], [[0, 0.069, 0.073], [0.2, 0.066, 0.071], [1, 0.055, 0.059]], { paint: CUFFED, k: 0.0025, bone: 8 }), cut(bar([0.585, 1.17, 0], [0.64, 1.106, 0.008], 0.046, 0.05), { k: 0.004, paint: LINEN, bone: 8 }),
    ...[0, 1, 2].map(i => {
      // three buttons across it
      const x = V.norm(V.cross(OUT, [0, 0, 1])), z = V.cross(x, OUT), a = 1.1 + i * 0.42, n = V.add(V.mul(x, cos(a)), V.mul(z, sin(a)));
      return ball(V.mad(V.mad(CUFF, OUT, 0.052), n, 0.064), [0.0098, 0.0056, 0.0098], { to: n, k: 0.0015, paint: GOLD, bone: 8 });
    }),
    // the cravat, and the pearl that holds its lace
    limb([0, 1.655, -0.02], [0, 1.8, -0.022], [[0, 0.06, 0.062], [0.45, 0.068, 0.07], [0.8, 0.062, 0.066], [1, 0.054, 0.058]], { paint: LINEN, k: 0.005, bone: [[3, 0], [4, 0.6]], bump: (x, y, z) => {
      // linen wound twice round, and pulled tight
      const a = atan2(x, z + 0.02), p = y * 92 + 1.5 * sin(a + 0.6) + 0.7 * sin(2 * a + 1) + 2.2 * noise(x * 13, y * 10, z * 13, 2);
      return 0.0046 * (abs(sin(p)) ** 0.55 - 0.75) + 0.0016 * sin(p * 3.1 + 2 * noise(x * 22, y * 22, z * 22, 7));
    }, amp: 0.006 }),
    ball([0, 1.706, 0.077], [0.0115, 0.0135, 0.009], { paint: PEARL, k: 0.002, bone: 3 }), ring([0, 1.706, 0.077], 0.0135, 0.0024, { to: [0, 0, 1], paint: GOLD, k: 0.001, bone: 3 }),
    // an order of chivalry, and it is a starfish
    box(on(0.62, 1.5, 0.033), [0.013, 0.021, 0.004], 0.002, { to: [0, 1, 0], side: [cos(0.62), 0, -sin(0.62)], paint: { c: [0.16, 0.3, 0.4], rough: 0.5, lay: LAY.cloth, scl: 12, look: (t, x, y, z) => {
      const [u] = V.sub([x, y, z], on(0.62, 1.5, 0.033)), k = smooth(0.0035, 0.0025, abs(u * 1.2));
      t.c = lerp3(t.c, [0.75, 0.7, 0.6], k);
    } }, k: 0.0015, bone: 3 }),
    ...(() => {
      const c = on(0.62, 1.452, 0.038), n = V.norm([sin(0.62), 0, cos(0.62)]), u = [n[2], 0, -n[0]], star = { c: [0.62, 0.23, 0.1], rough: 0.7, soft: 0.3, lay: LAY.reef, scl: 12, fine: (x, y, z) => 0.0011 * smooth(0.2, 0.7, noise(x * 330, y * 330, z * 330, 5)), look: (t, x, y, z) => {
        t.c = lerp3(t.c, [0.9, 0.62, 0.4], smooth(0.25, 0.7, noise(x * 330, y * 330, z * 330, 5)) * 0.8 + 0.3 * max(0, t.edge));
      } };
      return Array.from({ length: 5 }, (_, i) => {
        const a = (i / 5) * TAU + 0.12, d = V.add(V.mul(u, sin(a)), [0, cos(a), 0]), d2 = V.add(V.mul(u, sin(a + 0.22)), [0, cos(a + 0.22), 0]);
        return rope([c, V.mad(c, d, 0.017), V.mad(V.mad(c, d2, 0.034), n, -0.003)], [0.0105, 0.0078, 0.0032], { n: 4, k: 0.004, paint: star, bone: 3 });
      });
    })(),
    // his mantle has a clasp and a chain, as if it could be taken off
    ...[[0.105, 1.622, 0.078], [-0.1, 1.63, 0.068]].map(p => ball(p, [0.02, 0.022, 0.011], { to: [0, 1, 0], side: [1, 0, -p[0] * 4], paint: GOLD, k: 0.003, bone: 3, bump: (x, y) => 0.002 * sin(atan2(x - p[0], y - p[1] + 0.02) * 16), amp: 0.0025 })),
    ...Array.from({ length: 15 }, (_, i) => {
      const t = i / 14, u = 2 * t - 1, p = [0.105 - 0.205 * t, 1.626 - 0.06 * (1 - u * u), 0.081 + 0.062 * (1 - u * u) ** 0.8 - 0.011 * t], q = i & 1 ? [0, 0.3, 1] : [0, 1, 0.1];
      return ring(p, 0.0062, 0.0024, { to: q, paint: GOLD, k: 0.001, bone: 3 });
    }),
    barnacles(9, (i, q) => {
      const a = 3.3 + q(1) * 1.4, y = 1.5 + 0.1 * q(2);
      return [on(a, y, 0.019), V.norm([sin(a), 0.3, cos(a)]), 3];
    }, { r: 0.012, seed: 4 }),
  ];
  return near(make(new Group(list, { k: 0.005 }), { h: 0.0052, tris: 4900, edge: 0.036, hue: 0, tris2: 0, name: 'the coat' }));
}

// ───── thin things: lace, fringe, tails
const linen = (p, k = 1) => {
  const t = LINEN.tone(...p);
  return LINEN.c.map(q => clamp(q * k * t));
};
function trimmings() {
  const out = [];
  // four falls of lace, each lying on the next: a scalloped edge, and a pattern of shells and holes worked into it
  const work = (x, d) => {
    // x metres across, d metres from the edge → [thread 0..1]
    const s = (part(x / 0.021) - 0.5) * 0.021, r = hypot(s, d - 0.0115), shell = max(smooth(0.0022, 0.001, abs(r - 0.0083)), smooth(0.0028, 0.0014, r)), rib = smooth(0.0022, 0.001, abs(d - 0.0245)), hole = smooth(0.0036, 0.0022, hypot((part(x / 0.0105) - 0.5) * 0.0105, d - 0.031));
    return d < 0.022 ? max(shell, 0.12) : d < 0.027 ? max(rib, 0.4) : 1 - 0.8 * hole;
  };
  // gathered at the top, and only the edge of it ruffles
  [[1.536, 0.074, 0.121, 0.104, 6], [1.592, 0.07, 0.117, 0.098, 4], [1.645, 0.061, 0.105, 0.092, 2], [1.696, 0.047, 0.083, 0.084, 0]].forEach(([y0, w, z0, l, k]) => {
    const ruff = (x, v) => sin(x * 268 + k * 1.9 + 0.9 * sin(x * 61 + k)) * smooth(0.12, 1, v), f = (u, v) => {
      const h = lerp(w * 0.42, w, smooth(0, 0.7, v)), x = (1 - 2 * u) * h, r = ruff(x, v);
      return [x + 0.0025 * v * sin(x * 268 + k * 1.9 + 1.4), y0 - l * v * (1 - 0.2 * (x / w) ** 2) - 0.0045 * v * r, z0 - 0.006 + 0.026 * smooth(0, 0.8, v) + 0.0068 * r - x * x * 3.6];
    };
    out.push(thinner(22, 3, f, (u, v, side) => {
      const p = f(u, v), h = lerp(w * 0.42, w, smooth(0, 0.7, v)), x = (1 - 2 * u) * h, deep = 0.5 + 0.5 * ruff(x, v), t = work(x, (1 - v) * l), pleat = 0.5 + 0.5 * sin(x * 760 * lerp(1, 0.55, v) + k), c = linen(p, (side ? 0.8 : 1.22) * lerp(0.86, 1, deep) * lerp(1, 0.84 + 0.2 * pleat, smooth(0.75, 0.2, v)));
      return { c: c.map((q, i) => q * lerp([0.44, 0.37, 0.31][i], 1, t)), rough: 0.8, soft: 0.6, h: 0.0011 * t + 0.0012 * pleat * smooth(0.8, 0.2, v), ao: (side ? 0.5 : 1) * lerp(0.8, 1, deep) * lerp(0.62, 1, smooth(0, 0.45, v)), lay: LAY.cloth, scl: 20, bones: [[3, 1]] };
    }, 0.0025));
  });
  // bullion on the epaulette: every cord twisted
  const N = 21, fringe = (u, v) => {
    const a = 2.05 - 4.1 * u, k = 1 + 0.2 * v + 0.05 * abs(sin(a * (N / 4.1) * PI)), l = 0.058 + 0.012 * noise(a * 3, 4, 1);
    return [-0.186 - cos(a) * 0.057 * k, 1.684 - 0.021 * cos(a) - l * v, -0.018 + sin(a) * 0.051 * k];
  };
  out.push(thinner(N * 2, 2, fringe, (u, v) => {
    const a = 2.05 - 4.1 * u, w = a * (N / 4.1) * PI, d = abs(sin(w)), tw = 0.5 + 0.5 * sin(v * 46 + cos(w) * 1.6), p = fringe(u, v), green = smooth(0.1, 0.5, fbm(p[0] * 30, p[1] * 30, p[2] * 30, 3, 21)), k = (0.3 + 0.7 * d) * (0.65 + 0.5 * tw);
    return { c: [0.66 * lerp(1, 0.5, green) * k, 0.46 * lerp(1, 0.8, green) * k, 0.16 * lerp(1, 1.3, green) * k], rough: 0.32 + 0.2 * green, metal: 1 - 0.4 * green, h: 0.0009 * tw * d, ao: 0.35 + 0.65 * d, lay: LAY.gilt, scl: 11, bones: [[10, 1]] };
  }));
  // what shows of his shirt
  const [X, Y, Z] = [V.norm(V.cross(OUT, [0, 0, 1])), OUT, V.norm(V.cross(V.norm(V.cross(OUT, [0, 0, 1])), OUT))], cuff = (u, v) => {
    const a = -u * TAU, r = lerp(0.037, 0.066, v ** 1.4) + 0.0075 * v * sin(a * 9), d = -0.026 + 0.06 * v + 0.004 * v * cos(a * 9);
    return [0, 1, 2].map(i => [0.612, 1.139, 0.004][i] + X[i] * sin(a) * r + Y[i] * d + Z[i] * cos(a) * r);
  };
  out.push(thinner(27, 3, cuff, (u, v, side) => {
    const t = work(u * 0.378, (1 - v) * 0.06), k = 0.6 + 0.4 * sin(-u * TAU * 9) * v;
    return { c: linen(cuff(u, v), (side ? 0.75 : 1.08) * lerp(0.75, 1, k)).map((q, i) => q * lerp([0.4, 0.33, 0.27][i], 1, t)), rough: 0.8, soft: 0.6, h: 0.001 * t, ao: (side ? 0.45 : 1) * k, lay: LAY.cloth, scl: 20, bones: [[8, 1]] };
  }, 0.0025));
  // rags of the lost sleeve
  [[0.3, 0.05, 0.017], [1.2, 0.075, 0.021], [2.2, 0.038, 0.016], [3.3, 0.082, 0.024], [4.4, 0.05, 0.018], [5.3, 0.06, 0.02]].forEach(([a, l, w], i) => {
    const d = V.norm([-0.175, -0.14, -0.009]), s = V.norm(V.cross(d, [0, 0, 1])), z = V.cross(s, d), c = V.mad([-0.115, 1.615, -0.017], d, 0.105 + 1.2 * ragged(-0.21, 1.53 + 0.05 * cos(a), 0.06 * sin(a)));
    const rag = (u, v) => {
      const q = a + ((u - 0.5) * w * (1 - 0.75 * v * v)) / 0.066, r = 0.0765 - 0.002 * v + 0.004 * sin(v * 5 + i), g = V.add(V.mul(s, cos(q) * r), V.mul(z, sin(q) * r));
      return V.add(V.add(V.mad(c, d, l * v * 0.75), g), [0, -l * v * v * 0.62, 0]);
    };
    out.push(thinner(3, 4, rag, (u, v, side) => {
      const p = rag(u, v), t = INDIGO.tone(...p), th = smooth(0.0, 0.5, noise(u * 9, v * 2, i, 3)) * smooth(0.35, 1, v);
      return { c: lerp3(INDIGO.c.map((q, k) => q * t[k] * (side ? 0.7 : 1)), [0.42, 0.42, 0.47], th * 0.8), rough: 0.88, h: 0.0006 * noise(u * 14, v * 3, i, 3), ao: side ? 0.5 : 0.9, lay: LAY.cloth, scl: 17, bones: [[10, 1 - 0.6 * v], [11, 0.6 * v + 1e-3]] };
    }, 0.002));
  });
  return out;
}
// what is left of the tails of the coat
const TAIL = [[0.75, 14, 15], [2.4, 14, 14], [-2.4, 18, 18], [-0.75, 18, 19]].map(([a, t, s]) => ({ a, bones: [1, t, t, s], ys: [1.05, 0.9, 0.72, 0.5] }));
const tails = side => {
  const A0 = side > 0 ? 1.02 : PI + 0.07, A1 = side > 0 ? PI - 0.07 : TAU - 1.02, m = hung({
    strands: TAIL, root: 1, top: 1.08, foot: 0.6, from: A0, to: A1, nu: 15, nv: 8, belt: 0.09,
    radius: v => [lerp(0.1475, 0.232, max(v, 0) ** 0.72), lerp(0.1235, 0.205, max(v, 0) ** 0.72)], folds: (a, v) => (0.013 * sin(a * 8 + 0.6) + 0.007 * sin(a * 15 + 2)) * smooth(0.05, 0.8, v),
    hem: a => 0.09 * noise(a * 2.4, side * 3, 1) + 0.055 * abs(noise(a * 9, 2, 5)) - 0.03,
    look: (u, v, s, a) => {
      const p = [sin(a) * 0.2, 1.08 - v * 0.5, cos(a) * 0.2], t = INDIGO.tone(...p), fray = smooth(0.93, 1, v + 0.05 * noise(u * 60, 1, side, 4)), off = (side > 0 ? 1 - u : u) * (A1 - A0) * 0.2, f = (off - 0.003) / 0.024, fold = smooth(-0.8, 0.6, sin(a * 8 + 0.6)), n = fbm(p[0] * 26, p[1] * 26, p[2] * 26, 3, 41);
      let c = s ? WINE.c.map(q => q * 0.72 * (0.8 + 0.5 * n)) : INDIGO.c.map((q, i) => q * t[i] * lerp(0.7, 1, fold)), rough = 0.86, metal = 0, h = 0.0005 * noise(u * 80, v * 50, side, 4);
      const salt = smooth(0.42, 0.9, v + 0.25 * n) * 0.3; // the tide has been at the hem
      c = lerp3(c, [0.42, 0.42, 0.36], salt);
      if (!s && f > 0 && f < 1 && v < 0.9) {
        const k = lace(f, v * 0.48, 0.024), gone = smooth(0.0, 0.05, v - (side > 0 ? 0.74 : 0.36) - 0.05 * noise(u * 120, v * 40, 1, 3) - 0.09 * f); // and some of the lace has come off
        c = lerp3(c, lerp3([0.34, 0.22, 0.075], [0.82, 0.59, 0.23], k), 1 - gone);
        metal = (1 - gone) * lerp(0.7, 1, k);
        rough = lerp(0.36, 0.86, gone);
        h = (0.001 + 0.0008 * k) * (1 - gone);
      }
      c = lerp3(c, [0.36, 0.37, 0.42], fray * 0.6);
      return { c, metal, rough, h, ao: s ? 0.35 : 0.72 + 0.28 * fold, lay: s ? LAY.velvet : LAY.cloth, scl: s ? 7 : 17 };
    },
  }), far = [];
  for (const s of [0, 1]) for (let j = 0; j < 8; j += 4) for (let i = 0; i < 15; i += 3) {
    const o = s * 16 * 9, a = o + j * 16 + i, b = a + 3, c = b + 4 * 16, d = a + 4 * 16;
    far.push(...(s ? [a, c, b, a, d, c] : [a, b, c, a, c, d]));
  }
  m.idx2 = Uint32Array.from(far);
  return m;
};
export default () => [body(), ...trimmings(), tails(1), tails(-1)];
export const fine = (p, n) => (p[2] > 0.02 && n[2] > -0.2 ? 1.25 : p[2] < -0.06 && abs(p[0]) < 0.17 && p[1] > 1.08 ? 0.5 : 0.9);
export const mm = 2.6;

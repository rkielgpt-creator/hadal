// The clay again, broken: seven pieces to a half, and the hoops that held them. It is raw inside, yellow, full of straw and dung, and burnt from the middle
// outward. The first three bones of a mould are the whole of it (mould.mjs); these are the ones after them
import { Group, cut, recast } from '../../sdf.mjs';
import { join, make } from '../../mesh.mjs';
import { LAY, abs, cells, clamp, fbm, field, hypot, lerp, max, min, noise, smooth, stain } from './_rig.mjs';
import { half, him, irons, parting, warm } from './mould.mjs';

const FIRST = 3,
  // where each piece has its middle: x is out from the seam
  CUT = [
    [[0.17, 0.16, 0.2], [0.26, 0.24, -0.17], [0.33, 0.55, 0.14], [0.2, 0.66, -0.2], [0.13, 0.9, 0.22], [0.25, 1.1, -0.05], [0.09, 1.5, 0.02]],
    [[0.24, 0.14, 0.16], [0.13, 0.27, -0.23], [0.2, 0.52, 0.22], [0.33, 0.68, -0.08], [0.19, 0.99, 0.15], [0.17, 1.13, -0.16], [0.1, 1.45, -0.02]],
  ],
  HOOPS = [0.28, 0.7, 1.03];
export const SHARDS = CUT.flatMap((L, k) => L.map(([x, y, z]) => ({ p: [k ? -x : x, y, z], s: k ? -1 : 1 })));
const RAW = {
  c: [0.44, 0.31, 0.19], rough: 0.97, glow: 1, lay: LAY.stone, scl: 7, tone: stain(0.4, 12, 3),
  fine: (x, y, z) => {
    const [p] = cells(x * 30, y * 30, z * 30, 41);
    return 0.003 * noise(x * 60, y * 60, z * 60, 6) + 0.0018 * noise(x * 160, y * 160, z * 160, 7) - 0.006 * smooth(0.2, 0.06, p);
  },
  look: (t, x, y, z) => {
    const d = him.d(x, y, z) + 0.02 * noise(x * 15, y * 15, z * 15, 4), red = smooth(0.13, 0.03, d), hot = smooth(0.035, 0.002, d), straw = smooth(0.62, 0.8, noise(x * 30 + y * 90, y * 40, z * 30 - x * 60, 19)), hole = smooth(0.2, 0.08, cells(x * 30, y * 30, z * 30, 41)[0]);
    for (let i = 0; i < 3; i++) t.c[i] = lerp(lerp(lerp(lerp(t.c[i], [0.4, 0.13, 0.06][i], red * 0.85), [0.68, 0.55, 0.33][i], straw * 0.6 * (1 - red)), [0.08, 0.05, 0.035][i], hole * 0.6), [0.95, 0.36, 0.07][i], hot);
  },
};
const bend = (x, y, z) => [x + 0.05 * noise(x * 6, y * 6, z * 6, 3) + 0.012 * noise(x * 27, y * 27, z * 27, 4), y + 0.05 * noise(x * 6, y * 6, z * 6, 13) + 0.012 * noise(x * 27, y * 27, z * 27, 14), z + 0.04 * noise(x * 6, y * 6, z * 6, 23)];
const outside = i => {
  const s = SHARDS[i].p, O = SHARDS.filter((q, k) => k !== i && q.s === SHARDS[i].s).map(({ p: q }) => ({ q, l: 2 * hypot(q[0] - s[0], q[1] - s[1], q[2] - s[2]) })), sq = (p, q) => (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2 + (p[2] - q[2]) ** 2;
  return (x, y, z) => {
    const p = bend(x, y, z), a = sq(p, s);
    let m = -9;
    for (const o of O) m = max(m, (a - sq(p, o.q)) / o.l);
    return m;
  };
};
// the room each piece takes up, as [lo, hi]
const halves = { 1: half(1, false), [-1]: half(-1, false) };
const boxes = SHARDS.map(() => [[9, 9, 9], [-9, -9, -9]]);
{
  const st = 0.03;
  for (const s of [1, -1])
    for (let x = st / 2; x < 0.5; x += st)
      for (let y = 0; y < 1.75; y += st)
        for (let z = -0.45; z < 0.46; z += st) {
          if (halves[s].d(s * x, y, z) > 0.012) continue;
          const p = bend(s * x, y, z);
          let b = 0, m = 9;
          SHARDS.forEach((q, i) => {
            if (q.s !== s) return;
            const d = (p[0] - q.p[0]) ** 2 + (p[1] - q.p[1]) ** 2 + (p[2] - q.p[2]) ** 2;
            if (d < m) (m = d), (b = i);
          });
          [s * x, y, z].forEach((v, a) => ((boxes[b][0][a] = min(boxes[b][0][a], v)), (boxes[b][1][a] = max(boxes[b][1][a], v))));
        }
}
const HALFHOOPS = HOOPS.flatMap(y => [1, -1].map(s => ({ y, s })));
// [x, y, z, which half: 1 or 2, half its width, height and depth, 1 for iron]
export const shards = [
  ...boxes.map(([a, b], i) => [...[0, 1, 2].map(c => +((a[c] + b[c]) / 2).toFixed(3)), SHARDS[i].s > 0 ? 1 : 2, ...[0, 1, 2].map(c => +((b[c] - a[c]) / 2).toFixed(3)), 0]),
  ...HALFHOOPS.map(({ y, s }) => [s * 0.21, y, 0, s > 0 ? 1 : 2, 0.2, 0.03, 0.32, 1]),
];
export const fine = 0.7;
export default () => join(
  ...SHARDS.map((q, i) => {
    const o = outside(i), b = FIRST + i, g = new Group([recast(halves[q.s], { bone: b }), cut(field([0, 0.8, 0, 3], (x, y, z) => -(o(x, y, z) + 0.002) * 0.8, { k: 0.004, paint: RAW, bone: b }))], { k: 0.003 });
    g.lo = boxes[i][0].map(v => v - 0.04);
    g.hi = boxes[i][1].map(v => v + 0.04);
    return make(g, { h: 0.0125, tris: 380, tris2: 90, name: 'shard ' + i, edge: 0.1, hue: 0.05, ao: 0.4, touch: v => {
      if (v.who && v.who.paint === RAW) v.glow = clamp(0.03 + smooth(0.075, 0, him.d(...v.p)));
      else warm(v);
    } });
  }),
  ...HALFHOOPS.map(({ y, s }, i) => make(new Group([...irons(s, FIRST + SHARDS.length + i, [y]), parting(s, FIRST + SHARDS.length + i)], { k: 0.003 }), { h: 0.0075, tris: 260, tris2: 70, name: 'hoop ' + i, edge: 0.05, hue: 0.03, ao: 0.4 })),
);

// The chain between the ring of his weapon and the ring in his belt: short links with a stud across them, as an anchor's has, forged one by one and shut with a weld.
// There are three of them, lying in each other at the origin along Z, on the bones 70, 71 and 72; things.mjs threads twenty-six out of these, two by two a quarter
// turn apart, so that they all share three places in the picture.
import { Group, TAU, V, ball, bar, lerp, noise, rope, smooth } from '../../sdf.mjs';
import { make, sheet, join, thin } from '../../mesh.mjs';
import { barnacle, f3, n3, over, shelter, steel } from '../../matter.mjs';
const { abs, sin, cos, PI, hypot } = Math;

export const mm = 0.6, LINKS = 26, KINDS = 3;
// half the length and half the width of the line its middle follows
const LONG = 0.0239, WIDE = 0.0122;
// round the end of the link where its neighbours ride, the iron is thin and bright; the last weld shows as a lump on one side
const IRON = i => over(steel({ polish: 0.35, rust: [0.38, 0.62, 0.3][i], pits: 0.4, hammer: 0.9, wear: 0.9, grime: 0.6, seed: 41 + i, lay: 3, scl: 8, c: [0.47, 0.465, 0.455] }), { look(t, x, y, z) {
  const b = f3(x * 130, y * 130, z * 130, 40 + i), ride = smooth(0.0142, 0.0205, abs(z)) * smooth(0.0095, 0.004, abs(x)) * smooth(0.024, 0.0215, hypot(x * 0.4, z) + 0.001 * b), g = n3(x * 60, y * 900, z * 60, 44);
  t.c = [0, 1, 2].map(k => lerp(t.c[k], [0.8, 0.79, 0.765][k] * (1 + 0.12 * g), ride * 0.9));
  t.rough = lerp(t.rough, 0.2, ride);
  t.metal = lerp(t.metal, 1, ride);
  // slime where the stud meets the side
  const s = smooth(0.25, 0.8, shelter(t) + 0.4 * b) * (1 - ride);
  t.c = [0, 1, 2].map(k => lerp(t.c[k], [0.1, 0.085, 0.06][k], s * 0.7));
} });
// where the middle of the iron runs, v once round: out along one side, round the end, back along the other. With the way out of it
const way = v => {
  const s = (((v % 1) + 1) % 1) * 8, k = Math.floor(s), f = s - k, up = LONG - WIDE;
  if (k === 3) return [[-WIDE, 0, lerp(up, -up, f)], [-1, 0, 0]];
  if (k === 7) return [[WIDE, 0, lerp(-up, up, f)], [1, 0, 0]];
  const a = ((k < 3 ? s : s - 1) / 3) * PI, c = cos(a), n = sin(a);
  return [[WIDE * c, 0, (k < 3 ? up : -up) + WIDE * n], [c, 0, n]];
};
const thick = v => 0.0049 - 0.0007 * smooth(0.55, 1, abs(way(v)[1][2]));
const link = i => {
  const paint = IRON(i), bone = 70 + i, P = Array.from({ length: 33 }, (_, k) => V.add(way(k / 32)[0], [0.0004 * noise(k * 0.4, i, 0, 3), 0.0003 * noise(k * 0.4, i, 1, 4), 0]));
  const S = [rope(P, t => thick(t) + 0.0003 * noise(t * 14, i, 2, 5), { n: 32, paint, k: 0.002 }),
    bar([-WIDE, 0, 0], [WIDE, 0, 0], 0.0036, 0.0036, { paint, k: 0.0035 }),
    ball([WIDE + 0.0004, 0.0002, i === 1 ? -0.006 : 0.007], [0.0052, 0.0054, 0.0062], { paint, k: 0.003 })];
  if (i === 1) S.push(...[[0.0142, 0.0036, -0.0125, 0.0036], [0.0112, 0.0047, -0.0165, 0.0026]].map(([x, y, z, r]) => bar([x, y - r * 0.4, z], [x * 1.02, y + r * 0.8, z], r * 1.1, r * 0.55, { paint: barnacle({ size: r * 1.7, c: [0.5, 0.47, 0.4] }), k: 0.0008 })));
  // the sculpture is only asked how it looks: what is drawn is a ring of eight pieces with four sides, and a stud with three
  const { ats } = make(new Group(S), { h: 0.0016, tris: 900, tris2: 0, hue: 0, ao: 0, name: 'link ' + (i + 1) }), look = ao => () => ({ c: [0.45, 0.44, 0.42], rough: 0.5, metal: 1, ao, lay: 3, scl: 8, bones: [[bone, 1]] });
  const ring = sheet(4, 8, (u, v) => {
    const [p, n] = way(v), a = u * TAU, r = thick(v) * 1.12;
    return [p[0] + n[0] * cos(a) * r, sin(a) * r, p[2] + n[2] * cos(a) * r];
  }, look(0.95)), stud = sheet(3, 1, (u, v) => [lerp(-WIDE, WIDE, v), 0.0044 * cos(u * TAU), 0.0044 * sin(u * TAU)], look(0.7));
  const m = join(ring, stud);
  m.ats = m.ats.map(() => ats[0]);
  m.idx2 = thin(m.pos, m.idx, 26, { stay: true }).idx; // from afar
  return m;
};
export default () => join(...[0, 1, 2].map(link));

// twenty-six links from the three
const ORDER = [0, 2, 0, 1, 2, 0, 0, 2, 2, 0, 1, 0, 2, 0, 2, 1, 0, 0, 2, 0, 2, 2, 0, 1, 2, 0];
export function thread(m) {
  const kind = Array.from({ length: KINDS }, (_, i) => {
    const at = new Map(), idx = q => [...q].filter((_, t) => m.bi[q[t - (t % 3)] * 4] === 70 + i).map(v => at.get(v) ?? (at.set(v, at.size), at.size - 1));
    const a = idx(m.idx), b = idx(m.idx2);
    return { from: [...at.keys()], a, b };
  });
  const n = ORDER.reduce((s, k) => s + kind[k].from.length, 0), out = { map: m.map }, idx = [], idx2 = [];
  for (const [k, w] of Object.entries({ pos: 3, nrm: 3, col: 4, mat: 4, lay: 1, scl: 1, uv: 2, bi: 4, bw: 4 })) if (m[k]) out[k] = new m[k].constructor(n * w);
  let o = 0;
  ORDER.forEach((k, j) => {
    const { from, a, b } = kind[k];
    from.forEach((v, i) => {
      for (const [q, w] of Object.entries({ pos: 3, nrm: 3, col: 4, mat: 4, lay: 1, scl: 1, uv: 2, bw: 4 })) if (m[q]) for (let c = 0; c < w; c++) out[q][(o + i) * w + c] = m[q][v * w + c];
      for (let c = 0; c < 4; c++) out.bi[(o + i) * 4 + c] = m.bw[v * 4 + c] > 0 ? 70 + j : 0;
    });
    idx.push(...a.map(v => v + o));
    idx2.push(...b.map(v => v + o));
    o += from.length;
  });
  return { ...out, idx: Uint32Array.from(idx), idx2: Uint32Array.from(idx2) };
}

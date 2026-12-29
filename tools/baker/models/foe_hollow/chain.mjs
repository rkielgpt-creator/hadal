// The chain his weapon is thrown on: long open links without a stud, cut from bar iron and shut with a weld, all rusted into their own shape. Two stretches of
// three links, one behind the other from the origin along +Z, on the bones 60 and 61; thread() lays thirty-six of them in a row, so that all share the same six
// places in the picture.
import { Group, TAU, V, ball, bar, lerp, noise, rope, smooth } from '../../sdf.mjs';
import { make, sheet, join } from '../../mesh.mjs';
import { barnacle, f3, n3, over, shelter } from '../../matter.mjs';
import { PLATE } from './frame.mjs';
const { abs, sin, cos, PI, floor } = Math;

export const mm = 0.9;
const LINKS = 3, STRETCH = 0.2, STEP = STRETCH / LINKS, THICK = 0.0056;
// half the length and half the width of the line the middle of the iron follows: two links pull at each other iron to iron
const LONG = STEP / 2 + THICK * 0.96, WIDE = 0.0146;
// where the neighbours ride the iron is thin and bright, and the rust that comes off there runs down the sides
const IRON = i => over(PLATE(230 + i * 7, { rust: [0.7, 0.55, 0.85, 0.6, 0.9, 0.5][i], pits: 0.85, wear: 0.55, hammer: 0.8, scl: 15.6 }), { look(t, x, y, z) {
  const b = f3(x * 95, y * 95, z * 95, 60 + i), ride = smooth(LONG * 0.72, LONG * 0.95, abs(z)) * smooth(0.0115, 0.005, abs(x)) * smooth(0.55, 1, 1 - abs(b) * 0.5), g = n3(x * 60, y * 700, z * 60, 61);
  const run = smooth(0.02, 0.4, b + 0.25 * sin(z * 190 + i)) * smooth(LONG, LONG * 0.4, abs(z));
  t.c = V.lerp(t.c, [0.36, 0.19, 0.095], run * 0.5);
  t.c = [0, 1, 2].map(k => lerp(t.c[k], [0.7, 0.69, 0.66][k] * (1 + 0.14 * g), ride * 0.88));
  t.rough = lerp(t.rough, 0.24, ride);
  t.metal = lerp(t.metal, 1, ride);
  const s = smooth(0.35, 0.9, shelter(t) + 0.4 * b) * (1 - ride);
  t.c = V.lerp(t.c, [0.07, 0.066, 0.045], s * 0.7);
} });
// where the middle of the iron runs, v once round: out along one side, round the end, back along the other. With the way out of it
const way = v => {
  const s = (((v % 1) + 1) % 1) * 8, k = floor(s), f = s - k, up = LONG - WIDE;
  if (k === 3) return [[-WIDE, 0, lerp(up, -up, f)], [-1, 0, 0]];
  if (k === 7) return [[WIDE, 0, lerp(-up, up, f)], [1, 0, 0]];
  const a = ((k < 3 ? s : s - 1) / 3) * PI, c = cos(a), n = sin(a);
  return [[WIDE * c, 0, (k < 3 ? up : -up) + WIDE * n], [c, 0, n]];
};
const thick = (v, i) => THICK * (1 - 0.14 * smooth(0.6, 1, abs(way(v)[1][2])) + 0.07 * noise(v * 9, i, 1, 63));
function link(i) {
  const paint = IRON(i), turned = i % 2, at = [0, 0, STEP * (i + 0.5)], tip = 0.09 * (noise(i * 3.1, 1, 0, 64) - 0.1);
  // every second one stands on its edge; and none lies quite true
  const put = p => { const [x, y] = [p[0] * cos(tip) - p[1] * sin(tip), p[0] * sin(tip) + p[1] * cos(tip)]; return turned ? [-y, x, p[2] + at[2]] : [x, y, p[2] + at[2]]; }, back = p => { const [a, b] = turned ? [p[1], -p[0]] : [p[0], p[1]]; return [a * cos(tip) + b * sin(tip), -a * sin(tip) + b * cos(tip), p[2] - at[2]]; };
  const P = Array.from({ length: 41 }, (_, k) => { const [p] = way(k / 40); return [p[0] + 0.0006 * noise(k * 0.3, i, 0, 65), 0.0006 * noise(k * 0.3, i, 1, 66), p[2]]; });
  const S = [rope(P, t => thick(t, i), { n: 40, paint, k: 0.002 }), ball([WIDE + 0.0004, 0.0003, i % 3 === 1 ? -0.008 : 0.006], [0.0062, 0.0064, 0.0078], { paint, k: 0.004 })];
  if (i === 2) S.push(...[[0.0162, 0.0042, -0.0125, 0.0044], [0.0128, 0.0054, -0.0185, 0.0032], [0.0186, 0.0024, -0.0045, 0.0028]].map(([x, y, z, r]) => bar([x, y - r * 0.4, z], [x * 1.02, y + r * 0.8, z], r * 1.1, r * 0.55, { paint: barnacle({ size: r * 1.7, c: [0.5, 0.47, 0.4] }), k: 0.0008 })));
  // the sculpture is only asked how it looks: what is drawn is a ring of eight pieces with four sides
  const { ats } = make(new Group(S), { h: 0.0021, tris: 900, tris2: 0, hue: 0, ao: 0, name: 'link ' + (i + 1) });
  const m = sheet(4, 8, (u, v) => { const [p, n] = way(v), a = u * TAU + PI, r = thick(v, i) * 1.12; return put([p[0] + n[0] * cos(a) * r, sin(a) * r, p[2] + n[2] * cos(a) * r]); }, () => ({ c: [0.27, 0.2, 0.15], rough: 0.7, metal: 0.6, ao: 0.9, lay: 3, scl: 15.6, bones: [[60 + floor(i / LINKS), 1]] }));
  // it is drawn where it lies in the chain, and looked at where it was made
  const ask = ats[0];
  m.ats = m.ats.map(() => (p, N, t, px, ...rest) => {
    ask(back(p), back(V.add(N, at)), t, px, ...rest);
    t.p = p;
    t.n = V.norm(V.sub(put(t.n), at));
  });
  // from afar: a flat ring of four pieces
  const far = [], g = (j, q) => j * 5 + q;
  for (const j of [0, 2, 4, 6]) for (const q of [0, 2]) far.push(g(j, q), g(j, q + 2), g(j + 2, q + 2), g(j, q), g(j + 2, q + 2), g(j + 2, q));
  m.idx2 = Uint32Array.from(far);
  return m;
}
export default () => join(...Array.from({ length: LINKS * 2 }, (_, i) => link(i)));

// thirty-six stretches out of the two, every second pair turned over
export function thread(m, n = 36) {
  const kind = [60, 61].map(b => {
    const at = new Map(), of = I => [...I].filter((_, t) => m.bi[I[t - (t % 3)] * 4] === b).map(v => at.get(v) ?? (at.set(v, at.size), at.size - 1)), a = of(m.idx), far = of(m.idx2);
    return { from: [...at.keys()], a, far };
  });
  const out = { map: m.map }, W = { pos: 3, nrm: 3, col: 4, mat: 4, lay: 1, scl: 1, uv: 2, bi: 4, bw: 4 }, idx = [], idx2 = [], all = Array.from({ length: n }, (_, s) => kind[s % 2]), v = all.reduce((s, k) => s + k.from.length, 0);
  for (const k in W) out[k] = new m[k].constructor(v * W[k]);
  let o = 0;
  all.forEach(({ from, a, far }, s) => {
    const turn = floor(s / 2) % 2 ? -1 : 1;
    from.forEach((v, i) => {
      for (const k in W) for (let c = 0; c < W[k]; c++) out[k][(o + i) * W[k] + c] = m[k][v * W[k] + c] * ((k === 'pos' || k === 'nrm') && c < 2 ? turn : 1);
      out.pos[(o + i) * 3 + 2] += (s - (s % 2)) * STRETCH;
      for (let c = 0; c < 4; c++) out.bi[(o + i) * 4 + c] = m.bw[v * 4 + c] > 0 ? 60 + s : 0;
    });
    idx.push(...a.map(v => v + o));
    idx2.push(...far.map(v => v + o));
    o += from.length;
  });
  return { ...out, idx: Uint32Array.from(idx), idx2: Uint32Array.from(idx2) };
}

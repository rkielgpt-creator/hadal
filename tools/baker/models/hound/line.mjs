// The line its head is thrown on: 28 joints along z, a metre long in all, one bone to each. The game says where every joint is
import { TAU, hash, smooth } from '../../sdf.mjs';
import { LAY } from '../_parts.mjs';
const { sin, cos } = Math;
export const JOINTS = 28;
export function heaving() {
  const n = JOINTS, r = 0.0125, sides = 7, m = { pos: [], nrm: [], col: [], mat: [], lay: [], scl: [], bi: [], bw: [], idx: [], idx2: [] };
  for (let j = 0; j < n; j++) for (let i = 0; i <= sides; i++) {
    const a = (i / sides) * TAU, k = 0.72 + 0.42 * hash(j, i % sides, 2, 1), w = 1 + 0.16 * sin(3 * a + j * 2.1);
    m.pos.push(cos(a) * r * w, sin(a) * r * w, j / (n - 1));
    m.nrm.push(cos(a), sin(a), 0);
    m.col.push(...[0.5, 0.4, 0.26].map(v => v * k), 0.88);
    m.mat.push(1, 0, 0, 0.1);
    m.lay.push(LAY.rope);
    m.scl.push(12);
    m.bi.push(j, 0, 0, 0);
    m.bw.push(1, 0, 0, 0);
    if (i < sides && j < n - 1) { const p = j * (sides + 1) + i, q = p + sides + 1; m.idx.push(p, p + 1, q, p + 1, q + 1, q); }
  }
  void smooth;
  for (let j = 0; j + 3 < n; j += 3) for (const [i, k] of [[0, 2], [2, 5], [5, 7]]) { const p = j * (sides + 1), q = (j + 3) * (sides + 1); m.idx2.push(p + i, p + k, q + i, p + k, q + k, q + i); }
  const F = Float32Array, B = Uint8Array;
  return { pos: F.from(m.pos), nrm: F.from(m.nrm), col: F.from(m.col), mat: F.from(m.mat), lay: B.from(m.lay), scl: F.from(m.scl), bi: B.from(m.bi), bw: F.from(m.bw), idx: Uint32Array.from(m.idx), idx2: Uint32Array.from(m.idx2) };
}

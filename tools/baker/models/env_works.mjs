// What the bellfounders built: their stacks of riveted plate, and the furnace of cut stone. The fire inside is a skin of its own behind the stones, and it shows wherever two of
// them do not quite meet.
import { Group, V, TAU, ball, clamp, fbm, hash, lerp, noise, smooth } from '../sdf.mjs';
import { join, make, sheet } from '../mesh.mjs';
import { distant } from '../far.mjs';
import { far, stalk } from './_growth.mjs';
import { chips } from './_rock.mjs';
import { FE, FIRE, OX, block, clasp, grain, hoop, iron, lump, mix, nearby, net, one, plated, rivets, rod, round, sawn, stave, stone, turned } from './_laid.mjs';
const { sin, cos, abs, max, min, exp, asin, sqrt, PI } = Math;
const STONE = 0, IRON = 3, LEATHER = 6, WOOD = 10, ROPE = 14, SLAG = 23, SOOT = 24, PLASTER = 34;
// clinker raked out of a grate, some of it still alight
const ASH = (s, warm = 1) => {
  const heat = (x, y, z) => warm * smooth(0.12, 0.42, noise(x * 5, y * 5, z * 5, s + 3));
  return { c: [0.13, 0.112, 0.112], rough: 0.8, lay: SLAG, scl: 2.4, amp: 0.05, bump: (x, y, z) => 0.05 * chips(x, y, z, 0.13, s) + 0.02 * noise(x * 9, y * 9, z * 9, s), glow: (x, y, z) => 0.8 * heat(x, y, z), tone: (x, y, z) => { const h = heat(x, y, z); return [1 + 6 * h, 1 + 2 * h, 1]; } };
};
// a heap of it: n lumps round c, W and D how far it reaches, hot how much of it still burns
const heap = (c, W, D, n, s, hot, size = 0.085) => Array.from({ length: n }, (_, i) => {
  const a = i * 2.39996 + s, q = sqrt((i + 0.4) / n), k = size * lerp(1.25, 0.5, q) * lerp(0.8, 1.25, hash(i, 1, s)), p = [c[0] + sin(a) * q * W, c[1] + k * 0.45 + (1 - q) * size * 1.3, c[2] + cos(a) * q * D], h = clamp(hot * smooth(1 - hot, 1.15 - 0.4 * hot, hash(i, 2, s)) * lerp(1, 0.6, q));
  return (i * 3 > n ? nearby : m => m)(lump(p, k, i * 7 + s, (x, N, f) => { const g = hash(i, f, s); return { c: mix(mix([0.06, 0.055, 0.065], [0.2, 0.15, 0.13], g * g), mix([0.8, 0.1, 0.02], [1, 0.45, 0.1], h), clamp(h * 1.4) * (0.6 + 0.4 * g)), rough: 0.35 + 0.4 * g, glow: h * (0.55 + 0.45 * g), ao: clamp(0.6 + (x[1] - p[1]) / k * 0.6, 0.35), lay: STONE, scl: 3 }; }));
});
const say = (name, m) => (console.log(`  ${name}: ${m.idx.length / 3} → ${m.idx3.length / 3} → ${m.idx2.length / 3} triangles, ${m.lay.length} vertices`), m);

export const M = {};
// ───── a stack: seven courses of plate, and the fire shows between the lowest of them
{
  const Y = [0.78, 2.12, 3.44, 4.74, 6.02, 7.28, 8.52, 9.62], wide = y => lerp(0.85, 0.6, clamp((y - 0.78) / 8.84) ** 0.9);
  // it has begun to lean, and somebody has driven something into it
  const lean = y => [0.13 * (y / 10) ** 2 + 0.02 * sin(y * 0.9), -0.07 * (y / 10) ** 1.5];
  const dent = (a, y) => -0.07 * exp(-((((a - 2.1 + 9.42) % TAU) - 3.14) ** 2 / 0.16 + (y - 5.3) ** 2 / 0.35)) + 0.022 * noise(sin(a) * 1.7, y * 0.9, cos(a) * 1.7, 5);
  const { on, paint, heads, ring, courses } = plated({ wide, lean, dent, soot: [6.2, 9.6] });
  M.ven_stack = () => {
    const nail = [], L = courses(Y, nail, { hot: 4.2 });
    // patches, where it burnt through
    [[0.9, 3.0, 0.34, 0.3], [4.3, 1.5, 0.3, 0.36], [2.6, 6.7, 0.26, 0.3], [5.4, 5.2, 0.32, 0.26]].forEach(([a, y, w, h], i) => {
      const R = wide(y), out = 0.045, tilt = 0.12 * (hash(i, 5) - 0.5), U = [-1.04, -1, 0, 1, 1.04], W = [-1.05, -1, 1, 1.05];
      L.push(net(4, 3, (p, q) => {
        const b = a + ((U[p] * w) / 2 + tilt * W[q] * h) / R, t = [-1, -0.2, 0, 0.2, 1][p], rim = p % 4 === 0 || q % 3 === 0;
        return [on(b, y + (W[q] * h) / 2, rim ? 0 : out), [sin(b) + t * cos(b), [-1, -0.2, 0.2, 1][q], cos(b) - t * sin(b)]];
      }, (p, q) => ({ ...paint(a + p * 0.1, y + q * 0.1, 0.2 + q * 0.1, 40 + i * 3), ao: p % 4 === 0 || q % 3 === 0 ? 0.5 : 1 }), null, [[0, 2, 4], [0, 1, 2, 3]]));
      for (const [u, v] of [[-0.8, -0.78], [0, -0.78], [0.8, -0.78], [-0.8, 0.78], [0, 0.78], [0.8, 0.78]]) nail.push([a + ((u * w) / 2) / R, y + (v * h) / 2, out, 0.034]);
    });
    // the band the stays were made fast to, and the crown
    L.push(ring([[0.02, 7.7, -2], [0.065, 7.72, -0.3], [0.07, 7.84, 0.3], [0.02, 7.86, 2]], (a, [, y]) => { const q = paint(a, y, 0.25, 61); return { ...q, c: q.c.map(v => v * 1.15) }; }, [0, 1, 2, 3]));
    nail.push(...round(12, a => [a + 0.13, 7.78, 0.068, 0.045]));
    L.push(ring([[0.02, 9.5, -1], [0.05, 9.56, 0], [0.05, 9.68, -0.4], [0.1, 9.76, -1], [0.215, 10.02, -0.9], [0.24, 10.08, -0.3], [0.24, 10.2, 0.4], [0.2, 10.24, 2], [0.02, 10.22, 2], [-0.03, 9.9, 0.2, 1], [-0.05, 9.0, 0, 1]], (a, [, y], i) => {
      const q = paint(a, y, 0.25, 63), deep = i > 8 ? smooth(10.25, 9.0, y) : 0;
      return { ...q, c: mix(q.c, [0.9, 0.2, 0.03], deep), metal: i > 7 ? 0 : q.metal, glow: 0.75 * deep, ao: i === 3 ? 0.55 : i > 7 ? 0.5 : 1, lay: SOOT, scl: 2 };
    }, [0, 4, 6, 7, 8, 10], [0, 2, 3, 5, 6, 7, 8, 10]));
    L.push(...round(12, (a, i) => net(3, 2, (p, q) => {
      const y = [9.7, 9.87, 10.04][q], b = a + 0.13 + ([-1, -1, 1, 1][p] * 0.035) / 0.65, side = p % 3 === 0, t = side ? (p ? 1 : -1) : 0;
      return [on(b, y, lerp(0.06, 0.2, [0, 0.5, 1][q]) + (side ? 0 : 0.05)), [sin(b) * (side ? 0.1 : 1) + t * cos(b), -0.5, cos(b) * (side ? 0.1 : 1) - t * sin(b)]];
    }, (p, q) => ({ ...paint(a, 9.8, 0.2, 65 + i), ao: 0.6 + 0.2 * q }), null, [[0, 1, 2, 3], [0, 2]])));
    L.push(ring([[-0.05, 9.0, 9], [-0.61, 9.0, 9]], () => ({ c: [1, 0.27, 0.04], rough: 0.9, glow: 0.85, lay: SOOT, scl: 2 }), [0, 1]));
    // rungs, two of them gone, one hanging
    const A = 0.62, foot = (s, y) => on(A + (s * 0.17) / wide(y), y, 0.12), wet = (s, y) => () => paint(A, y, 0.3, s);
    for (const s of [-1, 1]) L.push(stalk(v => foot(s, lerp(0.7, 9.7, v)), () => 0.02, 8, (u, v) => ({ ...paint(A, lerp(0.7, 9.7, v), 0.2, 71), scl: 4 })));
    for (let i = 0; i < 20; i++) {
      const y = 1.0 + i * 0.44;
      if (i !== 6 && i !== 13) L.push(rod(foot(-1, y), foot(1, i === 14 ? y - 0.26 : y), 0.014, wet(73, y), 3));
    }
    for (let i = 0; i < 5; i++) for (const s of [-1, 1]) { const y = 1.4 + i * 2; L.push(rod(on(A + (s * 0.17) / wide(y), y), foot(s, y), 0.012, wet(74, y), 3)); }
    // two of its stays: one still holds, one has parted and hangs
    const rope = (at, m) => stalk(at, () => 0.018, m, () => ({ c: [0.17, 0.12, 0.1], rough: 0.75, metal: 0.4, lay: ROPE, scl: 7 }));
    { const a = on(3.7, 7.78, 0.07); L.push(rope(v => V.add(V.lerp(a, [-0.72, 0, -0.74], v), [0, -0.1 * sin(v * 3.14), 0]), 4)); }
    { const a = on(5.6, 7.78, 0.07); L.push(rope(v => { const y = 7.78 - 4.6 * v, p = on(5.6 + 0.22 * sin(v * 4), y, 0.05 + 0.1 * v * (1 - v) * 4 * (0.4 + 0.6 * v)); return v < 0.02 ? a : p; }, 9)); }
    L.push(heads(nail));
    // what it stands on: two rounds of cut stone, black with a hundred years of ash, and the door they feed it through
    const gap = 0.3;
    for (const [y0, y1, R, n, s] of [[-0.2, 0.33, 1.04, 9, 0], [0.33, 0.8, 0.95, 8, 40]]) {
      let a = gap;
      const w = (TAU - gap * 2) / n;
      for (let i = 0; i < n; i++) {
        const e = i === n - 1 ? TAU - gap : gap + (i + 1) * w + 0.12 * (hash(i, s, 35) - 0.5);
        L.push(stone(a, e, y0, y1, [R, R], s + i, { mid: true, ledge: 0.27, ao: (a, y) => lerp(0.6, 1, smooth(-0.05, 0.3, y)) }));
        a = e;
      }
    }
    // the arch over it, the coals, and three bars
    const arch = v => { const t = v * 2.7 - 0.85, x = t < 0 ? -0.27 : t > 1 ? 0.27 : -0.27 * cos(t * 3.1416), y = t < 0 ? 0.4 + t * 0.62 : t > 1 ? 0.4 - (t - 1) * 0.62 : 0.4 + 0.27 * sin(t * 3.1416); return [x, y, 0.985 - (y > 0.36 ? 0.03 : 0)]; };
    const cast = q => ({ c: mix(FE, OX, q).map(v => v * 0.8), rough: 0.6, metal: 0.6, lay: IRON, scl: 3 });
    L.push(stalk(arch, () => 0.05, 12, (u, v) => ({ ...cast(0.3 + 0.4 * noise(v * 9, 3, 1)), ao: 0.9 })));
    L.push(far(sheet(6, 5, (u, v) => { const x = (u - 0.5) * 0.62, y = -0.12 + 0.86 * v; return [x, y, 0.86 - 0.32 * v * v - 0.02 * noise(x * 9, y * 9, 7)]; }, (u, v) => { const h = smooth(0.75, 0.1, v + 0.35 * noise(u * 5, v * 5, 37)); return { c: mix([0.06, 0.035, 0.03], [1, 0.42, 0.09], h), rough: 0.85, glow: 0.95 * h, lay: SLAG, scl: 4.5 }; }), 6, [0, 3, 6], [0, 2, 5], [0, 2, 4, 6], [0, 2, 5]));
    for (const x of [-0.13, 0, 0.13]) L.push(rod([x, -0.1, 0.96], [x, 0.64, 0.94], 0.018, () => cast(0.5), 3));
    // the wall that shows between its stones
    L.push(net(16, 1, (p, q) => { const a = gap * 0.8 + (p / 16) * (TAU - gap * 1.6); return [[sin(a) * 0.89, q ? 0.79 : -0.2, cos(a) * 0.89], [sin(a), 0, cos(a)]]; }, () => ({ c: [0.06, 0.055, 0.055], rough: 0.95, ao: 0.4, lay: STONE, scl: 3 }), [[0, 8, 16], [0, 1]], [[0, 4, 8, 12, 16], [0, 1]]));
    const base = make(new Group([ball([0.02, -0.06, 1.0], [0.4, 0.13, 0.2], { paint: ASH(15) }), ball([-0.28, -0.05, 1.02], [0.2, 0.1, 0.16], { k: 0.05, paint: ASH(17) })]), { name: 'ven_stack, ash', h: 0.025, tris: 160, tris2: 40, tris3: 80, ao: 0.2 });
    return say('ven_stack', join(base, one(L)));
  };
}

// ───── the furnace
{
  const LINE = [[0.2, 1.68], [0.42, 1.66], [1.0, 1.64], [1.6, 1.58], [2.0, 1.42], [2.6, 1.12], [3.1, 0.86], [3.34, 0.8]];
  const wide = y => { let i = 0; while (i < LINE.length - 2 && y > LINE[i + 1][0]) i++; const [a, r] = LINE[i], [b, s] = LINE[i + 1]; return lerp(r, s, clamp((y - a) / (b - a))); };
  const ROWS = [0.4, 0.68, 0.96, 1.24, 1.52, 1.8, 2.07, 2.33, 2.58, 2.82, 3.06, 3.3], COUNT = [15, 16, 15, 16, 15, 14, 14, 12, 11, 9, 9];
  // its mouth: a round arch, IN wide on either hand, OUT with the stones it is built of, and how far out that porch stands
  const YA = 1.4, IN = 0.5, OUT = 0.8, FRONT = 1.86, SILL = 0.44;
  // how far round the porch hides the wall
  const behind = y => { const w = y < YA ? OUT : sqrt(max(0, OUT * OUT - (y - YA) ** 2)); return w > 0 ? asin(min(0.98, (w - 0.04) / wide(y))) : 0; };
  // the two stones that have fallen out
  const GONE = [[5, 4], [7, 8]], gap = (r, i) => GONE.some(g => g[0] === r && g[1] === i);
  // how hot the wall is behind a joint
  const heat = (a, y) => smooth(0.35, 0.85, y) * smooth(2.75, 1.5, y) * smooth(-0.3, 0.32, noise(sin(a) * 2.1, y * 1.7, cos(a) * 2.1, 51) + 0.1 * cos(a));
  const black = (a, y) => { const x = sin(a) * wide(y); return clamp(cos(a) > 0 ? exp(-((x / 0.55) ** 2)) * smooth(1.8, 2.3, y) * smooth(3.5, 2.4, y) : 0) + 0.7 * smooth(2.7, 3.4, y); };
  const glowing = (h, s = 1) => ({ c: mix([0.09, 0.02, 0.012], mix([0.9, 0.13, 0.02], [1, 0.5, 0.12], smooth(0.55, 1, h)), smooth(0.05, 0.6, h)), rough: 0.95, glow: h * s, lay: STONE, scl: 2.4 });
  const N = a => [sin(a), 0, cos(a)], all = (n, k) => Array.from({ length: k + 1 }, (_, i) => Math.round((i * n) / k));

  // the way round the mouth: up one jamb, over, down the other. s: metres along the jambs, radians round the arch
  const JAMB = YA - SILL, ALONG = JAMB * 2 + PI;
  const way = s => (s < JAMB ? [[1, 0], [0, 1], [0, SILL + s]] : s > JAMB + PI ? [[-1, 0], [0, -1], [0, YA - (s - JAMB - PI)]] : [[cos(s - JAMB), sin(s - JAMB)], [-sin(s - JAMB), cos(s - JAMB)], [0, YA]]);
  const place = (s, r, z) => { const [n, , o] = way(s); return [o[0] + n[0] * r, o[1] + n[1] * r, z]; };
  // one of the stones of it. out: how far from the middle it reaches, z: how far forward
  const voussoir = (s0, s1, i, out = OUT, z = FRONT) => {
    const b = 0.035, rim = 0.03, S = [s0 + 0.012, s0 + 0.012 + b, s1 - 0.012 - b, s1 - 0.012];
    const path = [[out, 1.0, 1, 0], [out, z - b, 1, 0], [out - b, z, 0, 1], [IN + b, z, 0, 1], [IN, z - b, -1, 0], [IN, 1.25, -1, 0]];
    return net(3, 5, (p, q) => {
      const [r, y, nr, nz] = path[q], side = p === 0 ? -1 : p === 3 ? 1 : 0, k = side ? rim : 0, [n, t] = way(S[p]), w = 0.012 * (hash(i, 5, 7) - 0.5);
      return [place(S[p], r - nr * k + (nr > 0 ? w : 0), y - nz * k + (nz ? w * 2 : 0)), [n[0] * nr + t[0] * side * 0.9, n[1] * nr + t[1] * side * 0.9, nz]];
    }, (p, q, x) => {
      const edge = p % 3 === 0, lick = q > 3 ? 1 : q > 2 ? 0.45 : 0, over = way(S[p])[0][1] > 0.3 ? 1 : 0.4;
      const c = grain(x, i + 200, q > 1 ? lick * 0.6 * over + 0.55 * over * smooth(0.95, 0.5, abs(x[0])) * smooth(1.5, 2.1, x[1]) : 0, q < 2 && way(S[p])[0][1] > 0.6 ? 0.35 : 0);
      return { c: q > 4 ? mix(c, FIRE, 0.5) : c, rough: 0.86, glow: q > 4 ? 0.3 : 0, ao: edge ? 0.55 : 1, lay: STONE, scl: 2.6 };
    }, [[0, 3], [0, 2, 3, 5]], [[0, 1, 2, 3], [0, 2, 3, 5]]);
  };

  M.ven_furnace = () => {
    const L = [], nail = [], HOLES = {};
    // what it stands on
    for (const [y0, y1, R, n, s] of [[-0.22, 0.2, 1.95, 15, 60], [0.2, 0.43, 1.88, 17, 80]])
      for (let i = 0; i < n; i++) { const w = TAU / n, j = k => k * w + 0.12 * (hash(((k % n) + n) % n, s, 35) - 0.5); L.push(stone(j(i), j(i + 1), y0, y1, [R, R], s + i, { mid: true, ledge: 0.3, ao: (a, y) => lerp(0.6, 1, smooth(-0.05, 0.2, y)) })); }
    L.push(net(20, 3, (p, q) => { const a = (p / 20) * TAU, [R, y] = [[1.88, -0.22], [1.88, 0.18], [1.81, 0.2], [1.81, 0.41]][q]; return [[sin(a) * R, y, cos(a) * R], N(a)]; }, () => ({ c: [0.06, 0.052, 0.05], rough: 0.95, ao: 0.4, lay: STONE, scl: 3 }), [[0, 5, 10, 15, 20], [0, 3]], [all(20, 10), [0, 1, 2, 3]]));
    // the wall, eleven rows of it
    for (let r = 0; r < ROWS.length - 1; r++) {
      const y0 = ROWS[r], y1 = ROWS[r + 1], n = COUNT[r], b = min(behind(y0), behind(y1)), w = (TAU - b * 2) / n, open = b > 0;
      const j = k => open ? (k === 0 ? b : k === n ? TAU - b : b + (k + 0.36 * (r & 1 ? 1 : -1) * 0.5) * w + 0.1 * (hash(k, r, 35) - 0.5)) : k * w + (r & 1) * w * 0.5 + 0.1 * (hash(k % n, r, 35) - 0.5);
      for (let i = 0; i < n; i++) {
        const a0 = j(i), a1 = j(i + 1), R0 = wide(y0), R1 = wide(y1);
        if (!gap(r, i)) L.push(stone(a0, a1, y0, y1, [R0, R1], r * 20 + i, { hot: heat, black, bold: true }));
        else {
          // the hole it left goes right through to the fire
          const at = (a, y, q) => { const R = lerp(R0, R1, (y - y0) / (y1 - y0)) - q; return [sin(a) * R, y, cos(a) * R]; }, T = a => [cos(a), 0, -sin(a)], DEPTH = [0.02, 0.1, 0.42];
          const side = (A, B, n) => net(1, 2, (p, q) => [at(...(p ? B : A), DEPTH[q]), n], (p, q) => (q ? glowing([0, 0.3, 0.85][q]) : { ...glowing(0.12), glow: 0.05 }), [[0, 1], [0, 1, 2]]);
          L.push(side([a0, y1], [a0, y0], T(a0)), side([a1, y0], [a1, y1], V.mul(T(a1), -1)), side([a0, y0], [a1, y0], [0, 1, 0]), side([a1, y1], [a0, y1], [0, -1, 0]));
          L.push(net(1, 1, (p, q) => [at(p ? a1 : a0, q ? y1 : y0, 0.42), N((a0 + a1) / 2)], (p, q) => glowing(1 - 0.2 * q), [[0, 1], [0, 1]]));
          HOLES[r] = [a0, a1];
          // what ran out of it before it set
          const m = (a0 + a1) / 2 + 0.05, run = [[y0 + 0.07, -0.04], [y0 + 0.03, 0.045], [y0 - 0.12, 0.075], [y0 - 0.34, 0.065], [y0 - 0.56, 0.07], [y0 - 0.66, 0.03]];
          L.push(net(2, 5, (p, q) => { const [y, o] = run[q], u = 1 - p, a = m + (u * [0.16, 0.14, 0.08, 0.055, 0.07, 0.03][q] + 0.03 * sin(q * 2.2)) / wide(y), R = wide(y) + (u ? o - 0.05 : o); return [[sin(a) * R, y, cos(a) * R], [sin(a) + u * cos(a), 0.3, cos(a) - u * sin(a)]]; }, (p, q) => ({ c: mix([1, 0.46, 0.09], [0.13, 0.06, 0.055], smooth(0, 4, q)), rough: 0.5, glow: 0.95 - 0.17 * q, lay: SLAG, scl: 3 }), [[0, 1, 2], [0, 2, 4]]));
        }
      }
    }
    // the fire behind them
    const core = (a0, a1, YY, n, f, f3) => net(n, YY.length - 1, (p, q) => { const a = lerp(a0, a1, p / n), y = YY[q], R = wide(y) - 0.1; return [[sin(a) * R, y, cos(a) * R], N(a)]; }, (p, q) => ({ ...glowing(heat(lerp(a0, a1, p / n), YY[q]) * 0.9), ao: 0.8 }), [all(n, n >> 1), f], [all(n, n >> 1), f3]);
    L.push(core(0.36, TAU - 0.36, [0.4, 0.8, 1.2, 1.6, ROWS[5]], 22, [0, 2, 4], [0, 1, 2, 3, 4]), core(0.36, HOLES[5][0], ROWS.slice(5, 7), 6, [0, 1], [0, 1]), core(HOLES[5][1], TAU - 0.36, ROWS.slice(5, 7), 16, [0, 1], [0, 1]), core(0, TAU, ROWS.slice(6, 8), 20, [0, 1], [0, 1]), core(HOLES[7][1], HOLES[7][0] + TAU, ROWS.slice(7, 9), 16, [0, 1], [0, 1]), core(0, TAU, [ROWS[8], 2.9, 3.3], 16, [0, 1, 2], [0, 1, 2]));

    // its mouth
    [0, 0.36, 0.68, JAMB].forEach((s, i, S) => { if (i < 3) L.push(voussoir(s, S[i + 1], i, OUT + (i & 1 ? 0 : 0.07)), voussoir(ALONG - S[i + 1], ALONG - s, i + 10, OUT + (i & 1 ? 0.07 : 0))); });
    for (let i = 0; i < 9; i++) L.push(voussoir(JAMB + (i * PI) / 9, JAMB + ((i + 1) * PI) / 9, 20 + i, i === 4 ? 0.92 : OUT + 0.02 * (hash(i, 9) - 0.5), i === 4 ? FRONT + 0.05 : FRONT));
    // what shows between them
    {
      const path = [[OUT - 0.07, 1.0, 1, 0], [OUT - 0.07, FRONT - 0.07, 1, 0], [OUT - 0.07, FRONT - 0.07, 0, 1], [IN + 0.06, FRONT - 0.07, 0, 1], [IN + 0.06, FRONT - 0.07, -1, 0], [IN + 0.06, 1.25, -1, 0]], S = [0, 0.32, 0.64, ...all(9, 9).map(i => JAMB + (i * PI) / 9), ALONG - 0.64, ALONG - 0.32, ALONG];
      L.push(net(S.length - 1, 5, (p, q) => { const [r, z, nr, nz] = path[q], [n] = way(S[p]); return [place(S[p], r, z), [n[0] * nr, n[1] * nr, nz]]; }, (p, q) => (q > 3 ? glowing(0.75) : { c: [0.07, 0.045, 0.04], rough: 0.95, ao: 0.45, lay: STONE, scl: 3 }), [[0, 3, 5, 7, 9, 12, 15], [0, 1, 3, 5]], [all(15, 15), [0, 1, 3, 5]]));
    }
    // the vault inside it, white hot at the back
    const deep = [[IN + 0.05, 1.5], [IN + 0.02, 0.95], [IN * 0.9, 0.6], [0.001, 0.42]], col = 12;
    L.push(net(col, 3, (p, q) => { const s = (p / col) * ALONG, [r, z] = deep[q], [n, , o] = way(s); return [[n[0] * r, q === 3 ? SILL - 0.04 : s < 0.001 || s > ALONG - 0.001 ? SILL - 0.04 : o[1] + n[1] * r, z], [-n[0], -n[1], q * 0.6]]; }, (p, q, x) => glowing(lerp(0.22 + 0.06 * q, 1, smooth(1.8, 0.7, x[1]) * [0.5, 0.75, 0.95, 1][q]), 0.95), [[0, 3, 6, 9, 12], [0, 2, 3]], [[0, 2, 4, 6, 8, 10, 12], [0, 2, 3]]));
    // its sill, worn hollow, and the bars of the grate
    L.push(block([0.02, 0.36, 1.66], [0.82, 0.1, 0.27], (x, n) => ({ c: grain(x, 240, 0.35, n[1] > 0.5 ? 0.2 : 0), rough: 0.86, lay: STONE, scl: 2.6 }), { knocked: 0.05, bare: ['-y', '-z'], s: 5, bev: 0.05 }));
    for (let i = 0; i < 6; i++) { const x = -0.4 + i * 0.16; L.push(nearby(rod([x, 0.47, 1.62], [x * 0.96, 0.72 + 0.03 * hash(i, 3), 1.42], 0.022, (x, q) => ({ c: q ? [0.42, 0.075, 0.02] : [0.13, 0.05, 0.035], rough: 0.8, metal: 0.2, glow: q ? 0.3 : 0.03, lay: IRON, scl: 4 }), 4))); }
    L.push(rod([-0.5, 0.52, 1.58], [0.5, 0.52, 1.58], 0.026, () => ({ c: [0.13, 0.05, 0.035], rough: 0.8, metal: 0.3, glow: 0.03, lay: IRON, scl: 4 })));

    // one leaf of its door still hangs, folded back against the porch; of the other there are the pins
    {
      const t = 2.86, H = [0.62, 1.915], X = [-cos(t), sin(t)], Z = [-sin(t), -cos(t)], to = (d, y, z) => [H[0] + X[0] * d + Z[0] * z, y, H[1] + X[1] * d + Z[1] * z], face = V.sub(to(0, 0, 1), to(0, 0, 0));
      const plate = (x, n, s) => ({ ...iron(x, { s: 81, d: 0.5, soot: s < 0 ? 0.1 : 0.45 }), ao: s ? 1 : 0.7 });
      L.push(sawn([[0, 0.5], [0.5, 0.5], [0.5, 1.9], [0.36, 1.875], [0.22, 1.81], [0.1, 1.7], [0.03, 1.57], [0, 1.42]], 0.035, to, plate));
      for (const y of [0.72, 1.36]) for (const s of [1, -1]) {
        L.push(sawn([[-0.05, y - 0.04], [0.36, y - 0.035], [0.44, y], [0.36, y + 0.035], [-0.05, y + 0.04]], 0.022, (d, h, z) => to(d, h, z + s * 0.026), x => ({ ...iron(x, { s: 83, dry: 0.1 }), ao: 0.95 })));
        for (const d of [0.05, 0.17, 0.29]) nail.push([to(d, y, s * 0.037), V.mul(face, s), 0.024]);
      }
      for (const y of [0.72, 1.36]) {
        for (const s of [1, -1]) L.push(rod([s * 0.62, y - 0.1, 1.915], [s * 0.62, y + 0.1, 1.915], 0.024, x => iron(x, { s: 85 })));
        L.push(nearby(block([-0.66, y - 0.05, 1.88], [0.08, 0.035, 0.035], x => iron(x, { s: 86 }), { bev: 0.008, bare: ['-z'] })));
      }
    }

    // four hoops hold it together, and staves run down it from one to the next
    const bound = s => x => iron(x, { s, d: 0.4, soot: 0.6 * smooth(2.6, 3.4, x[1]) });
    for (const [y, b, n] of [[0.8, 0.5, 20], [1.64, 0.5, 20], [2.46, 0, 20], [3.1, 0, 16]]) L.push(hoop(wide, y, bound(87), { a0: b, a1: TAU - b, n }), clasp(b ? 3.5 : 0.9 + y, y, wide(y) + 0.06, bound(88)));
    for (const a of [1.12, 2.0, 2.86, 3.72, 4.42, 5.2]) {
      L.push(stave(wide, a, [0.72, 1.0, 1.6, 2.0, 2.6, 3.16], (x, d) => iron(x, { s: 91, d: d * 0.5, soot: 0.5 * smooth(2.4, 3.3, x[1]) })));
      for (const y of [0.8, 1.64, 2.46, 3.1]) nail.push([V.mad([0, y, 0], N(a), wide(y) + 0.072), N(a), 0.045]);
      for (const y of [1.2, 2.04, 2.78]) nail.push([V.mad([0, y, 0], N(a), wide(y) + 0.072), V.add(N(a), [0, 0.4 * (y > 1.4), 0]), 0.03]);
    }
    L.push(rivets(nail, x => iron(x, { s: 93, soot: 0.5 * smooth(2.4, 3.3, x[1]) })));

    // the neck: plate again
    {
      const { heads, ring, courses } = plated({ wide: y => lerp(0.77, 0.6, clamp((y - 3.2) / 1.5)), dent: (a, y) => 0.012 * noise(sin(a) * 2, y * 1.4, cos(a) * 2, 7), soot: [3.0, 4.7], sides: 18 }), pins = [], paint = (a, y, b = 0) => { const q = iron([sin(a), y, cos(a)], { s: 95, soot: clamp(smooth(3.0, 4.7, y) + b) }); return q; };
      L.push(...courses([3.36, 3.92, 4.52], pins, { seams: 4, laps: 14, nv: 3, hot: 4 }));
      L.push(ring([[0.15, 3.24, -2], [0.17, 3.27, 0], [0.17, 3.33, 0.3], [0.13, 3.36, 2], [0.02, 3.38, 1]], (a, [, y]) => paint(a, y), [0, 2, 3, 4]));
      pins.push(...round(12, a => [a, 3.36, 0.1, 0.04]));
      L.push(ring([[0.0, 4.46, -1], [0.05, 4.5, -0.3], [0.05, 4.58, -0.4], [0.11, 4.72, -0.9], [0.16, 4.82, -0.3], [0.16, 4.9, 0.4], [0.12, 4.93, 2], [0.02, 4.92, 2], [-0.03, 4.75, 0.3, 1], [-0.04, 4.3, 0, 1]], (a, [, y], i) => { const h = i > 7 ? smooth(4.95, 4.3, y) : 0, q = paint(a, y, 0.3); return { ...q, c: mix(q.c, [0.9, 0.2, 0.03], h), metal: i > 6 ? 0 : q.metal, glow: 0.8 * h, ao: i === 2 ? 0.6 : 1, lay: SOOT, scl: 2 }; }, [0, 3, 5, 6, 7, 9], [0, 2, 3, 4, 6, 7, 9]));
      L.push(ring([[-0.04, 4.3, 9], [-0.6, 4.3, 9]], () => ({ c: [1, 0.3, 0.05], rough: 0.9, glow: 0.9, lay: SOOT, scl: 2 }), [0, 1]));
      L.push(heads(pins));
    }

    // where it is tapped: a stone lip, the metal in it, and the mould it runs into
    {
      const lip = v => [lerp(1.4, 2.2, v), lerp(0.86, 0.72, v), 0.3], U = [[-0.21, -0.12, -1, 0], [-0.21, 0.05, -1, 0], [-0.19, 0.075, -0.4, 1], [-0.12, 0.075, 0.4, 1], [-0.1, 0.0, 1, 0.6], [0.1, 0.0, -1, 0.6], [0.12, 0.075, -0.4, 1], [0.19, 0.075, 0.4, 1], [0.21, 0.05, 1, 0], [0.21, -0.12, 1, 0]].reverse();
      const rock = x => ({ c: grain(x, 250, 0.35), rough: 0.86, lay: STONE, scl: 2.6 });
      L.push(net(9, 2, (p, q) => { const c = lip(q / 2), [z, y, nz, ny] = U[p]; return [[c[0], c[1] + y - (q === 2 && p > 2 && p < 7 ? 0.02 : 0), c[2] + z], [0.15, ny, nz]]; }, (p, q, x) => ({ ...rock(x), ao: p > 2 && p < 7 ? 0.7 : 1 }), [[0, 2, 4, 5, 7, 9], [0, 2]]));
      L.push(net(3, 1, (p, q) => { const [z, y] = [[0.21, -0.12], [0.21, 0.07], [-0.21, 0.07], [-0.21, -0.12]][p]; return [[2.2, 0.72 + (q ? (p === 1 || p === 2 ? -0.0 : y) : -0.12), 0.3 + z * (p === 0 || p === 3 ? 1 : 0.48)], [1, 0, 0]]; }, (p, q, x) => rock(x), null));
      L.push(block([1.9, 0.1, 0.3], [0.17, 0.28, 0.2], rock, { bare: ['+y', '-y', '-x'], knocked: 0.05, s: 9 }), block([1.88, 0.5, 0.3], [0.2, 0.12, 0.17], rock, { bare: ['+y', '-y', '-x'], knocked: 0.06, s: 11 }));
      const melt = (k = 1) => ({ c: [1, 0.5, 0.12], rough: 0.4, glow: k, lay: SLAG, scl: 1.6 });
      L.push(net(2, 4, (p, q) => { const c = lip(q / 4); return [[c[0], c[1] + 0.035 + (p === 1 ? 0.012 : 0), c[2] + (p - 1) * 0.1], [0, 1, 0.2 * (p - 1)]]; }, () => melt(), [[0, 2], [0, 4]]));
      // the thread that falls
      const fall = [[2.2, 0.755, 0.075], [2.235, 0.71, 0.05], [2.25, 0.5, 0.022], [2.25, 0.16, 0.016]];
      L.push(net(5, 3, (p, q) => { const [x, y, r] = fall[q], f = (-p / 5) * TAU; return [[x + 0.6 * r * sin(f), y, 0.3 + r * cos(f)], [sin(f), 0.1, cos(f)]]; }, () => melt(1), [[0, 2, 3, 5], [0, 1, 3]]));
      const pig = x => iron(x, { s: 97, soot: 0.3 });
      for (const [c, h, bare] of [[[2.12, 0.1, 0.3], [0.2, 0.05, 0.25], ['-y']], [[2.12, 0.17, 0.09], [0.2, 0.05, 0.035], ['-y']], [[2.12, 0.17, 0.51], [0.2, 0.05, 0.035], ['-y']], [[1.95, 0.17, 0.3], [0.035, 0.05, 0.18], ['-y']], [[2.29, 0.17, 0.3], [0.035, 0.05, 0.18], ['-y']]]) L.push(block(c, h, pig, { bev: 0.012, bare }));
      L.push(net(4, 3, (p, q) => [[1.98 + (p / 4) * 0.28, 0.19 + 0.006 * sin(p * 3 + q * 2), 0.48 - (q / 3) * 0.36], [0, 1, 0]], (p, q) => melt(1 - 0.35 * hash(p, q, 3)), [[0, 4], [0, 3]]));
    }

    // the bellows that blow it, on a trestle
    {
      const long = 0.86, O = [-1.56, 0.6, -0.2], pear = [[0, 0.07], [0.16, 0.12], [0.36, 0.33], [0.56, 0.41], [0.76, 0.38], [long, 0.24]], line = [...pear, ...pear.slice().reverse().map(([d, w]) => [d, -w])];
      const board = tilt => (d, w, z) => [O[0] - d * cos(tilt) + z * sin(tilt), O[1] + d * sin(tilt) + z * cos(tilt), O[2] + w], low = board(-0.13), high = board(0.42);
      const wood = s => (x, n, t) => ({ c: [0.27, 0.18, 0.12].map(v => v * (0.75 + 0.5 * noise(x[0] * 1.2, s, x[2] * 9, s))), rough: 0.75, ao: t ? 1 : 0.8, lay: WOOD, scl: 2.4 });
      L.push(sawn(line, 0.05, low, wood(3)), sawn(line, 0.05, high, wood(5)));
      // leather in five folds, drawn in where it is tied
      const n = line.length, edge = (i, v) => { const [d, w] = line[i % n], tuck = 0.86, p = low(d * tuck + 0.06, w * tuck, 0.02), q = high(d * tuck + 0.06, w * tuck, -0.02); return V.lerp(p, q, v); }, mid = [O[0] - long * 0.5, 0, O[2]], F = 5;
      for (let k = 0; k < F * 2; k++) {
        const out = k & 1;
        L.push(net(n, 1, (i, q) => { const v = (k + q) / (F * 2), p = edge(i, v), o = V.norm([p[0] - mid[0], 0, p[2] - mid[2]]), t = (k + q) & 1 ? 0.045 : -0.02; return [V.mad(p, o, t), V.add(o, [0, out ? 0.9 : -0.9, 0])]; }, (i, q) => ({ c: [0.2, 0.1, 0.065].map(v => v * (0.8 + 0.5 * hash(i, k, 3))), rough: 0.62, ao: (k + q) & 1 ? 1 : 0.45, lay: LEATHER, scl: 3 }), k % 4 === 0 ? [all(n, n >> 1), [0, 1]] : null, [all(n, n >> 1), [0, 1]]));
      }
      const fe = s => x => iron(x, { s, dry: 0.05 });
      // its snout goes into the wall
      L.push(net(6, 2, (p, q) => { const f = (p / 6) * TAU, [x, r] = [[-1.72, 0.1], [-1.56, 0.085], [-1.3, 0.05]][q]; return [[x, 0.61 + r * sin(f), O[2] + r * cos(f)], [-0.1, sin(f), cos(f)]]; }, (p, q, x) => fe(99)(x), [[0, 2, 4, 6], [0, 2]]));
      // a stone to bring it down, and the handle to lift it by
      const w = high(0.58, 0, 0.12), X = V.sub(high(1, 0, 0), high(0, 0, 0)), Y = V.sub(high(0, 0, 1), high(0, 0, 0));
      L.push(block(w, [0.15, 0.09, 0.17], (x, n) => ({ c: grain(x, 260, 0.1, n[1] > 0.5 ? 0.35 : 0), rough: 0.86, lay: STONE, scl: 2.6 }), { F: [X, Y, V.cross(X, Y)], knocked: 0.12, bare: ['-y'], s: 3 }));
      L.push(rod(high(long - 0.06, 0, 0.02), high(long + 0.16, 0, 0.02), 0.022, wood(7)));
      for (const z of [-0.24, 0.24]) L.push(block([-2.02, 0.26, O[2] + z], [0.035, 0.24, 0.035], wood(9), { bev: 0.01, bare: ['-y', '+y'] }), block([-2.32, 0.24, O[2] + z], [0.035, 0.22, 0.035], wood(10), { bev: 0.01, bare: ['-y', '+y'] }));
      L.push(block([-2.17, 0.1, O[2]], [0.04, 0.035, 0.27], wood(11), { bev: 0.01 }));
    }

    // a rake and a poker, left leaning on the porch
    {
      const fe = x => iron(x, { s: 101, dry: 0.05 }), a = [-1.02, 0.43, 1.52], b = [-0.7, 1.98, 1.72], c = [-1.16, 0.43, 1.36], d = [-0.86, 1.62, 1.7];
      L.push(rod(a, b, 0.017, fe), rod(c, d, 0.014, fe), nearby(rod(b, V.add(b, [0.1, 0.04, 0.05]), 0.015, fe)), nearby(block(V.add(b, [0.1, 0.02, 0.06]), [0.07, 0.05, 0.012], fe, { bev: 0.006 })));
    }
    // the one that fell, and the other that rolled as far as the step
    for (const [c, y, s] of [[[-1.15, 0.52, -1.28], 0.7, 1], [[1.38, -0.02, -1.62], 1.9, 2]]) L.push(block(c, [0.22, 0.12, 0.13], (x, n) => ({ c: grain(x, 270 + s, 0.05, n[1] > 0.5 ? 0.4 : 0), rough: 0.86, lay: STONE, scl: 2.6 }), { F: [[cos(y), 0.1, -sin(y)], [0, 1, 0], [sin(y), 0, cos(y)]].map(V.norm), knocked: 0.16, bare: ['-y'], s }));

    // what was raked out of the mouth, what fell at the tap, and what nobody swept up
    L.push(heap([0.12, 0, 2.02], 0.62, 0.2, 26, 1, 0.9), heap([0.16, 0.46, 1.72], 0.3, 0.12, 9, 2, 1, 0.06), heap([1.86, 0, 0.84], 0.3, 0.26, 12, 3, 0.5), heap([-1.72, 0, 1.1], 0.34, 0.26, 12, 4, 0.35));
    L.push(heap([0, 0.38, 1.06], 0.5, 0.5, 42, 5, 1.7, 0.13));
    return say('ven_furnace', one(L));
  };
}

// ───── a mould: loam a hand thick, bound with iron, round a bell that was cast an hour ago. Its broken twin is made of MADE.mould in env_vents.mjs, which has the same outline
{
  const LINE = [[0.1, 1.135], [0.3, 1.115], [0.56, 1.075], [0.86, 0.995], [1.12, 0.925], [1.36, 0.838], [1.56, 0.75], [1.69, 0.63], [1.78, 0.47], [1.86, 0.375], [1.98, 0.335], [2.06, 0.35], [2.1, 0.31], [2.08, 0.225], [1.94, 0.18]];
  const out = (a, y) => 0.016 * noise(sin(a) * 2.2, y * 1.8, cos(a) * 2.2, 61) - 0.02 * smooth(0.1, 0.4, noise(sin(a) * 1.3, y * 1.1, cos(a) * 1.3, 63));
  const wide = (y, a) => { let i = 0; while (i < 10 && y > LINE[i + 1][0]) i++; const [p, r] = LINE[i], [q, s] = LINE[i + 1]; return lerp(r, s, (y - p) / (q - p)) + (a === undefined ? 0 : out(a, y)); };
  const DRY = [0.45, 0.33, 0.245], BAKED = [0.42, 0.2, 0.125], SALT = [0.6, 0.54, 0.46], N = a => [sin(a), 0, cos(a)];
  // the bell inside is still hot, and it shows in the cracks
  const heat = (a, y) => smooth(0.02, 0.36, noise(sin(a) * 1.9, y * 1.5, cos(a) * 1.9, 65)) * smooth(1.62, 0.7, y) * smooth(0.05, 0.3, y);
  const loam = ([x, y, z], a) => {
    const n = fbm(x * 1.6, y * 1.6, z * 1.6, 3, 67), run = noise(x * 5, y * 0.5, z * 5, 69), h = heat(a, y), band = noise(3, y * 9, 1, 71), k = 0.86 + 0.16 * band + 0.24 * noise(x * 4, y * 4, z * 4, 73);
    const soot = clamp(smooth(1.45, 2.0, y + 0.25 * run) + 0.55 * smooth(0.12, 0.42, run) * smooth(0.9, 1.9, y));
    let c = mix(mix(DRY, BAKED, clamp(smooth(-0.15, 0.3, n) * 0.75 + h * 0.5)), SALT, 0.55 * smooth(0.16, 0.4, -n) * smooth(1.6, 0.6, y));
    for (const b of [0.28, 0.86, 1.36]) c = mix(c, [0.24, 0.12, 0.07], 0.6 * smooth(0.02, 0.35, run) * smooth(b - 0.42, b - 0.05, y) * (y < b)); // rust below every band
    return { c: mix(mix(c, [0.06, 0.052, 0.05], soot * 0.85).map(v => v * k), [1, 0.36, 0.06], h * 0.6), rough: 0.92, glow: h, ao: smooth(-0.3, 0.35, y), lay: PLASTER, scl: 1.05 };
  };
  const fe = (s, k = 0) => x => iron(x, { s, soot: k, dry: 0.02 });
  const wood = s => (x, n, t) => ({ c: [0.27, 0.18, 0.12].map(v => v * (0.75 + 0.5 * noise(x[0] * 9, s, x[2] * 1.2, s))), rough: 0.78, ao: 0.85, lay: WOOD, scl: 2.2 });

  M.ven_mould = () => {
    const L = [], nail = [], P = 28;
    L.push(turned(LINE, P, (x, a, q) => {
      if (q < 12) return loam(x, a);
      const h = [0.35, 0.8, 1][q - 12];
      return { c: mix([0.09, 0.03, 0.02], [1, 0.42, 0.09], h), rough: 0.8, glow: h, lay: STONE, scl: 3 };
    }, { off: (a, y) => (y < 1.95 ? out(a, y) : 0.4 * out(a, y)), far: [0, 3, 6, 8, 10, 12, 14], mid: [0, 1, 3, 5, 6, 7, 8, 9, 10, 11, 12, 14] }));
    // what is left of the metal in its mouth, and what ran over
    const melt = k => ({ c: mix([0.12, 0.05, 0.045], [1, 0.5, 0.12], k), rough: 0.42, glow: k, lay: SLAG, scl: 2.4 });
    L.push(net(8, 1, (p, q) => { const f = (p / 8) * TAU, r = q ? 0.001 : 0.2; return [[sin(f) * r, 1.98 + 0.012 * sin(p * 2.1), cos(f) * r], [0, 1, 0]]; }, (p, q) => melt(q ? 1 : 0.8), [[0, 2, 4, 6, 8], [0, 1]]));
    const run = [[2.02, 0.2, 0.05], [2.11, 0.3, 0.075], [2.05, 0.375, 0.09], [1.9, 0.4, 0.07], [1.76, 0.545, 0.1], [1.62, 0.735, 0.085], [1.48, 0.815, 0.05], [1.4, 0.83, 0.02]];
    L.push(net(3, run.length - 1, (p, q) => { const [y, R, w] = run[q], u = 1 - (p * 2) / 3, a = 0.62 + (u * w + 0.025 * sin(q * 1.9)) / R, r = R + (p % 3 ? 0.028 : -0.03), t = u * 1.3; return [[sin(a) * r, y, cos(a) * r], [sin(a) + t * cos(a), q < 2 ? 1.2 : 0.5, cos(a) - t * sin(a)]]; }, (p, q) => melt(smooth(7.5, 0.5, q)), [[0, 1, 2, 3], [0, 2, 4, 7]]));
    // two pipes the air went out by
    for (const [a, h] of [[2.3, 0.3], [4.5, 0.22]]) {
      const o = [sin(a) * 0.52, 1.66, cos(a) * 0.52], m = turned([[0, 0.085], [h, 0.07], [h + 0.02, 0.055], [h - 0.05, 0.04]], 7, (x, b, q) => (q < 2 ? { ...loam(V.add(x, o), a), ao: q ? 1 : 0.6 } : { c: mix([0.2, 0.06, 0.03], [1, 0.4, 0.08], q - 2), rough: 0.8, glow: q - 2 ? 1 : 0.3, lay: STONE, scl: 3 }), { far: [0, 1, 3] });
      for (let i = 0; i < m.pos.length; i++) m.pos[i] += o[i % 3];
      L.push(m);
    }
    // iron round it and up it
    for (const [y, a] of [[0.28, 0.3], [0.86, 5.9], [1.36, 0.95]]) L.push(hoop(wide, y, fe(75), { n: 22, half: 0.045, out: 0.042 }), clasp(a, y, wide(y) + 0.045, fe(77)));
    for (let i = 0; i < 6; i++) {
      const a = 0.05 + (i * TAU) / 6 + 0.1 * sin(i * 2.7);
      L.push(stave(wide, a, [0.1, 0.5, 0.9, 1.3, 1.6], (x, d) => iron(x, { s: 79, d: 0.2 + d * 0.4, soot: 0.5 * smooth(1.2, 1.7, x[1]) }), { w: 0.034, out: 0.062, taper: 0 }));
      for (const y of [0.28, 0.86, 1.36]) nail.push([V.mad([0, y, 0], N(a), wide(y, a) + 0.064), N(a), 0.036]);
    }
    L.push(rivets(nail, fe(81)));
    // the mark of whoever ordered it: a bell in a ring, pressed on while the loam was wet
    {
      const a = 0.62 - 0.28, y0 = 1.12, R = wide(y0) + 0.012, tip = 0.32, T = [cos(a), 0, -sin(a)], O = V.norm([sin(a), tip, cos(a)]), U = V.cross(O, T), c = V.mad([0, y0, 0], N(a), R), to = (x, y, z) => V.mad(V.mad(V.mad(c, T, x), U, y), O, z), clay = k => x => ({ ...loam(x, a), c: [0.4, 0.27, 0.19].map(v => v * k), glow: 0, scl: 3 });
      L.push(nearby(net(14, 2, (p, q) => { const f = (-p / 14) * TAU, [r, h, up, o] = [[0.155, -0.004, 0.3, 1], [0.137, 0.026, 1, 0], [0.118, -0.004, 0.3, -1]][q]; return [to(sin(f) * r, cos(f) * r, h), V.add(V.mul(O, up), V.add(V.mul(T, o * sin(f)), V.mul(U, o * cos(f))))]; }, (p, q, x) => clay(q === 1 ? 1.25 : 0.7)(x))));
      L.push(nearby(sawn([[-0.075, -0.06], [0.075, -0.06], [0.052, -0.02], [0.044, 0.04], [0.022, 0.07], [-0.022, 0.07], [-0.044, 0.04], [-0.052, -0.02]], 0.03, to, clay(1.2))), nearby(block(to(0, -0.078, 0.004), [0.014, 0.014, 0.012], clay(1.2), { F: [T, U, O], bev: 0.005 })));
    }
    // it stands on planks, and the planks on two beams
    for (let i = 0; i < 5; i++) { const x = -1.02 + i * 0.51, z = 0.05 * (hash(i, 3, 7) - 0.5); L.push(block([x, 0.055, z], [0.238, 0.05, 1.25 - 0.06 * hash(i, 5, 7)], wood(83 + i), { bev: 0.014, knocked: 0.03, bare: ['-y'], s: i + 3 })); }
    for (const z of [-0.8, 0.8]) L.push(block([0, -0.05, z], [1.28, 0.06, 0.09], x => ({ ...wood(91)([x[2], 0, x[0]]), ao: 0.6 }), { bev: 0.014, bare: ['-y'] }));
    // and is wedged there
    for (let i = 0; i < 5; i++) { const a = 0.75 + (i * TAU) / 5, X = N(a), Z = [cos(a), 0, -sin(a)]; L.push(nearby(block(V.add(V.mul(X, 1.17), [0, 0.135, 0]), [0.1, 0.032, 0.055], wood(95), { F: [V.norm([X[0], -0.35, X[2]]), V.norm([X[0] * 0.35, 1, X[2] * 0.35]), Z], bev: 0.008, bare: ['-y'] }))); }
    return say('ven_mould', one(L));
  };
}

export default () => {
  const want = (process.env.ONLY || '').split(',').filter(Boolean), out = {};
  for (const k in M) if (!want.length || want.includes(k)) out[k] = M[k]();
  return out;
};

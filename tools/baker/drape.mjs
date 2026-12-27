// Cloth that has really hung. A pattern is cut flat, sewn, put round a body made of distance fields, and let fall until it lies still: a cloth solver
// (threads, skew, bending, friction, layers that lie on one another) runs in the baker, coarse first, then finer. What comes out is a settled garment;
// its mesh(…) is a closed mesh with bones that knows how to be painted by atlas.mjs, seams, hems and stitches included. The same source gives the same bytes.
//
//   import { robe, stole, stolePath, girdle, band, strands } from '../drape.mjs';
//   const body = new Group([ … ]);                                              what it hangs on: limbs and balls will do, bones on them if you like
//   const habit = robe({ body, neck: [0, 1.5, 0], shoulders: [[.19, 1.45, 0], [-.19, 1.45, 0]], elbows: […], wrists: […], waist: 1.06, cloth: 'wool' });
//   export default () => join(make(body, …), habit.mesh({ tris: 4000, c: [.2, .16, .13] }));
//
// GARMENTS. Metres, Y up, the figure faces +Z, left is +X. All take `body` (a Group), `cloth`, `size`, `over`, `torn`, and whatever hang() takes
//   robe({ neck, shoulders: [left, right], elbows, wrists, waist, hem: height of its foot, wide, flare, neckline, sleeves: { wide, long, torn } | false, belt: { pipes, deep, blouse } })
//        wide is one panel at the chest (.72), flare the same at the foot. Without waist it hangs free. blouse: how much of it is pulled up over the belt
//   skirt({ at: [x, y, z] middle of the belt, long, full: 2 is twice the belt's length of cloth, flare, pipes, pleat: true for flat knife pleats, from, to })
//        from and to in radians (0 front, + to the left) make an apron. raw: true leaves its edges unhemmed
//   loincloth({ at, long, half: radians either side, before: { … }, behind: { … } }) → [front, back]
//   cape({ neck, long, round: degrees of the circle it is cut from (230), open: degrees it stands open in front, collar: radius at the neck, clasp: metres | false, hood: true | { high, wide, deep, point }, head: [x, y, z] })
//   shawl({ … })   a short cape, nearly closed
//   veil({ top: [x, y, z] highest point under it, wide, long, forward, turn: degrees, round: true })       net({ top, … }) or net({ from, to, … })
//   sleeve({ arm: [shoulder, elbow, wrist], from: metres down the arm, long, top, wide: girth at both ends })
//   stole({ path: [[x, y, z], …], wide, slack })   path: stolePath({ body, over, neck, foot: [height, height], x }) finds the way round the neck over what is worn below
//   banner({ from, to: ends of its upper edge, long, rings: held at so many points, slack, current })
//   hang({ pieces, sew, … })   anything else, see below
//
// CLOTH: wool linen silk velvet oilskin sailcloth felt wetlinen net, or an object like those in CLOTH. stuff: { bend: .05 } changes one thing.
//   bend sets the size of the folds: metres that stick out over an edge before they hang. Below 1.2 × the distance of the points (fine) it cannot get finer.
// ALL TAKE
//   size     1 for a grown man. A giant twice as tall: 2. Everything not given in metres grows with it: thickness, folds, distance of the points, stitches
//   fine     metres between points at the end (.0125 × size). 10,000 to 25,000 points take 3 to 15 seconds
//   over     [garments] already settled that lie below this one: it lies on them and never sinks in
//   torn     { long: how far tears climb, wide: of a strip, gap, holes: to the square metre, size, seed }, or gone: (u, v, s, t) → more than 0 where there is no cloth
//   current  [x, y, z] a steady stream, in parts of the cloth's weight: [0, 0, -.4] blows a cape back · gravity, down · floor: height of the ground it may lie on
//   belts    [{ p: [x, y, z], wide, gap, on: [names of pieces] }] draw it in · ties [{ a: [piece, u, v], b: [piece, u, v] | nail: [x, y, z], len }] cords
//   levels   3. Use 2 while you try things out: four times as fast, coarser folds
//   log      false to be quiet
//
// THE MESH: garment.mesh({ … })
//   tris 3000 front, back and rim together (1,500 to 5,000) · tris2 for the distance · edge longest side · thick metres
//   c, rough, lay, scl, soft   its colour as seen on screen, and the detail layer
//   lining   { c, rough, lay, sky } the inside (sky: how much of the open sky it takes when it swings up, 0..1; dark cloth looks like tin with 1) · hem metres turned over (.017, 0 for none) · stitch { c } or false
//   wear, damp 0..1: how pale its ridges are rubbed, how dark and wet its valleys lie · slub 0..2: uneven threads
//   dirt     { c, top: metres it climbs, amount } or false · salt { c, at: [heights above the foot], amount } or false
//   art      layers sewn or woven on: band({ at, wide, motif, c, metal, ground }), stripes({ list, every }), embroider({ at: [s, t], size, shape, c, metal, on: [pieces] }),
//            or your own (k, px) → { a, c, h, rough, metal }. k holds s, t (metres on the flat piece, s from its middle, t from its top), hem, seam, torn (metres to the nearest),
//            along (metres along the hem), piece, inside, form (+ ridge, - valley), p, n
//   look(t, k)   the last word on a point, as in sdf.mjs
//   bones    left out: from the shapes of `body` that lie below, spread along the cloth over `melt` metres (.07). Or a bone, or (p, u, v, piece) → [[bone, weight], …],
//            or strands([[[bone, [x, y, z]], …], …], { root, hold }) for skirts that hang on chains of their own: chains from the top down
//   fringe   { every: metres, long, wide, c, metal, on: [pieces], all: true for upright edges too }: threads along the hems, eight triangles each · fray the same for tears (false for none)
// ALSO: garment.at(piece, u, v) → { p, n } where a point of it came to lie, to pin a brooch on or hang a weight from
//       girdle({ body, over: [garment] }, height, radius) → points round a dressed waist for rope() of sdf.mjs
//       pieces are front, back, sleeveL, sleeveR (robe), skirt, before, behind, cape, hood, veil, sleeve, stole, banner
//
// EXAMPLES
//   robe      const habit = robe({ body, neck, shoulders, elbows, wrists, waist: 1.06, sleeves: { wide: 1 }, belt: { blouse: .08 } });
//             rope(girdle({ body, over: [habit] }, 1.06, .012), .012, { paint: … })                          its rope, as a shape for make()
//   shawl     shawl({ body, neck: [0, 1.5, 0], hood: true, head: [0, 1.7, .02], cloth: 'wool' }).mesh({ tris: 3000, art: [band({ at: .05, wide: .03, motif: 'wave', c: [.6, .55, .45] })] })
//   skirt     skirt({ body, at: [0, 1.04, 0], long: .9, full: 2.2, cloth: 'wetlinen' }).mesh({ tris: 3500, bones: strands(chains, { root: 1 }) })
//   stole     stole({ body, over: [habit], path: stolePath({ body, over: [habit], neck, foot: [.42, .5] }), cloth: 'velvet' })
//               .mesh({ tris: 1600, art: [band({ from: 's', at: .045, wide: .012, motif: 'plain', c: [.75, .58, .25], metal: .8 }), embroider({ at: [0, .15], size: .09, shape: 'sun', c: [.8, .62, .28], metal: .8 })] })
//   torn cape cape({ body, neck, long: 1.15, round: 200, open: 60, torn: { long: .6, wide: .12, holes: 6, size: .05 } })
//   loincloth loincloth({ body, at: [0, 1, 0], torn: { long: .25 } }).map(g => g.mesh({ tris: 1200 }))
//   veil      veil({ body, top: [0, 1.82, 0], wide: 1.5, turn: 45, cloth: 'silk' })
//   banner    banner({ from: [-.45, 1.9, 0], to: [.45, 1.9, 0], long: 1.4, rings: 5, slack: .08, torn: { long: .5 } }).mesh({ bones: 0 })
//
// A PATTERN OF YOUR OWN: hang({ body, cloth, pieces: [ … ], sew: [ … ] })
//   piece     { name, nu, nv: squares across and down at the coarsest (they are halved twice: 16 × 30 ends as 64 × 120), flat: (u, v) → [s, t] its true shape in metres,
//               at: (u, v, s, t) → [x, y, z] where it starts, outside the body, pin: (u, v) → true to stay there, or a place, or nothing, gone, weigh: (u, v) → how heavy (a weighted hem) }
//   sew       [[piece, side, from, to], [piece, side, from, to]]: side left right top bottom, from and to in coarse squares along it. Both must count as many.
//             A tube is [['p', 'left', 0, nv], ['p', 'right', 0, nv]]. The pattern may be longer on one side of a seam than on the other: it gathers
//   The start need not be tidy, only on the right side of things: limbs inside their sleeves. grow: the body starts so many metres thinner and swells into the cloth.
// It prints how calm the cloth is at each fineness: below 10 it lies still, 100 it still creeps by hundredths of a millimetre a step.
import { Group, V, ball, clamp, fbm, hash, lerp, noise, rope, smooth } from './sdf.mjs';
import { blend, thin } from './mesh.mjs';
const { min, max, abs, sqrt, floor, ceil, round, sin, cos, atan2, hypot, PI } = Math;
const TAU = PI * 2;

// ───── what cloth is made of
// bend   metres of it that stand out from a table's edge before it hangs: the size of its folds
// thick  metres from side to side: how close two layers lie
// skew   how hard it is to pull askew (metres of its own weight). Woven cloth gives, felt does not
// rub    friction · cling: how it sticks to what it touches, in its own weight · set: how much of a sharp fold stays
export const CLOTH = {
  wool: { bend: 0.028, thick: 0.0036, skew: 14, rub: 0.5, c: [0.3, 0.27, 0.24], rough: 0.94, lay: 5, scl: 13, weave: 'twill' },
  linen: { bend: 0.021, thick: 0.002, skew: 12, rub: 0.4, set: 0.35, c: [0.62, 0.57, 0.47], rough: 0.88, lay: 5, scl: 15, weave: 'plain' },
  silk: { bend: 0.0135, thick: 0.0012, skew: 22, rub: 0.22, c: [0.45, 0.42, 0.4], rough: 0.42, lay: 5, scl: 15.8, weave: 'none' },
  velvet: { bend: 0.024, thick: 0.0032, skew: 16, rub: 0.5, c: [0.3, 0.05, 0.08], rough: 0.95, lay: 25, scl: 6, weave: 'none' },
  oilskin: { bend: 0.042, thick: 0.0022, skew: 60, rub: 0.35, set: 0.5, c: [0.42, 0.25, 0.07], rough: 0.4, lay: 31, scl: 3.4, weave: 'none' },
  sailcloth: { bend: 0.046, thick: 0.0026, skew: 40, rub: 0.45, set: 0.4, c: [0.6, 0.55, 0.44], rough: 0.9, lay: 5, scl: 9, weave: 'plain' },
  felt: { bend: 0.05, thick: 0.006, skew: 60, rub: 0.6, c: [0.25, 0.25, 0.27], rough: 0.97, lay: 24, scl: 5, weave: 'none' },
  wetlinen: { bend: 0.0125, thick: 0.0014, skew: 14, rub: 0.7, cling: 5, set: 0.2, c: [0.5, 0.47, 0.4], rough: 0.42, lay: 5, scl: 15, soft: 0.25, weave: 'plain' },
  net: { bend: 0.012, thick: 0.004, skew: 3, rub: 0.5, c: [0.35, 0.3, 0.22], rough: 0.9, lay: 22, scl: 6, weave: 'none' },
};

// ───── the body as cloth meets it: its distance field on a grid, worked out only where cloth comes
const T8 = 729;
class Flesh {
  constructor(g, cell) {
    this.g = g;
    this.cell = cell;
    this.reach = cell * 5;
    const s = cell * 8;
    this.lo = g.lo.map(v => floor((v - g.amp - this.reach) / s));
    this.m = g.hi.map((v, a) => ceil((v + g.amp + this.reach) / s) - this.lo[a]);
    this.map = new Int32Array(this.m[0] * this.m[1] * this.m[2]).fill(-1);
    this.val = new Float32Array(T8 * 512);
    this.used = 0;
    this.nx = this.ny = this.nz = 0;
  }
  block(at, bx, by, bz) {
    const c = this.cell, s = c * 8, x = (this.lo[0] + bx) * s, y = (this.lo[1] + by) * s, z = (this.lo[2] + bz) * s, q = this.g.prune(x + s / 2, y + s / 2, z + s / 2, s * 0.8661, this.reach);
    if (!q) return (this.map[at] = -2);
    const f = new Float32Array(T8);
    let any = false;
    for (let k = 0, o = 0; k < 9; k++) for (let j = 0; j < 9; j++) for (let i = 0; i < 9; i++, o++) if ((f[o] = min(q.d(x + i * c, y + j * c, z + k * c), this.reach)) < this.reach) any = true;
    if (!any) return (this.map[at] = -2);
    const o = this.used++ * T8;
    if (o + T8 > this.val.length) {
      const g = new Float32Array(this.val.length * 2);
      g.set(this.val);
      this.val = g;
    }
    this.val.set(f, o);
    return (this.map[at] = o);
  }
  // metres to the body, never more than reach; the slope is left in nx, ny, nz
  d(x, y, z) {
    const c = this.cell, X = x / c - this.lo[0] * 8, Y = y / c - this.lo[1] * 8, Z = z / c - this.lo[2] * 8, i = floor(X), j = floor(Y), k = floor(Z), a = i >> 3, b = j >> 3, e = k >> 3, m = this.m;
    this.nx = this.ny = this.nz = 0;
    if (a < 0 || b < 0 || e < 0 || a >= m[0] || b >= m[1] || e >= m[2]) return this.reach;
    const at = (e * m[1] + b) * m[0] + a;
    let o = this.map[at];
    if (o === -1) o = this.block(at, a, b, e);
    if (o < 0) return this.reach;
    o += ((k & 7) * 9 + (j & 7)) * 9 + (i & 7);
    const v = this.val, fx = X - i, fy = Y - j, fz = Z - k, a0 = v[o], a1 = v[o + 1], a2 = v[o + 9], a3 = v[o + 10], a4 = v[o + 81], a5 = v[o + 82], a6 = v[o + 90], a7 = v[o + 91];
    const x0 = a0 + (a1 - a0) * fx, x1 = a2 + (a3 - a2) * fx, x2 = a4 + (a5 - a4) * fx, x3 = a6 + (a7 - a6) * fx, y0 = x0 + (x1 - x0) * fy, y1 = x2 + (x3 - x2) * fy;
    const gx = ((a1 - a0) * (1 - fy) + (a3 - a2) * fy) * (1 - fz) + ((a5 - a4) * (1 - fy) + (a7 - a6) * fy) * fz, gy = (x1 - x0) * (1 - fz) + (x3 - x2) * fz, gz = y1 - y0, l = sqrt(gx * gx + gy * gy + gz * gz);
    if (l > c * 0.05) {
      this.nx = gx / l;
      this.ny = gy / l;
      this.nz = gz / l;
    }
    return y0 + gz * fz;
  }
}

// ───── one fineness of the whole garment: points, threads between them, and who touches whom
const SIDES = ['left', 'right', 'top', 'bottom'];
const rim = (g, side, a, b) => {
  const L = [], s = a <= b ? 1 : -1;
  for (let i = a; ; i += s) {
    L.push(side === 'left' ? [0, i, 1, i] : side === 'right' ? [g.I, i, g.I - 1, i] : side === 'top' ? [i, 0, i, 1] : [i, g.J, i, g.J - 1]);
    if (i === b) return L;
  }
};
class Weave {
  constructor(G, k) {
    this.G = G;
    this.k = k;
    const grids = (this.grids = []);
    let N = 0;
    for (const p of G.pieces) {
      const I = p.nu * k, J = p.nv * k;
      grids.push({ p, I, J, S: I + 1, at: N });
      N += (I + 1) * (J + 1);
    }
    this.N = N;
    const flat = (this.flat = new Float64Array(N * 2)), up = new Int32Array(N);
    for (let i = 0; i < N; i++) up[i] = i;
    const root = i => {
      while (up[i] !== i) i = up[i] = up[up[i]];
      return i;
    };
    for (const g of grids) {
      const { I, J, S, p } = g;
      for (let j = 0, o = g.at; j <= J; j++)
        for (let i = 0; i <= I; i++, o++) {
          const f = p.flat(i / I, j / J);
          flat[o * 2] = f[0];
          flat[o * 2 + 1] = f[1];
        }
      g.cell = new Uint8Array(I * J).fill(1);
      if (p.gone)
        for (let j = 0; j < J; j++)
          for (let i = 0; i < I; i++) {
            const u = (i + 0.5) / I, v = (j + 0.5) / J;
            if (p.gone(u, v, ...p.flat(u, v)) > 0) g.cell[j * I + i] = 0;
          }
    }
    // scraps that hang on nothing fall away
    for (const g of grids) {
      if (!g.p.gone || G.scraps) continue;
      const { I, J, cell } = g, mark = new Int32Array(I * J).fill(-1), size = [];
      for (let q = 0; q < I * J; q++) {
        if (!cell[q] || mark[q] >= 0) continue;
        const todo = [q];
        mark[q] = size.length;
        let m = 0;
        while (todo.length) {
          const c = todo.pop(), i = c % I, j = (c / I) | 0;
          m++;
          for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
            const e = (j + b) * I + i + a;
            if (i + a < 0 || j + b < 0 || i + a >= I || j + b >= J || !cell[e] || mark[e] >= 0) continue;
            mark[e] = size.length;
            todo.push(e);
          }
        }
        size.push(m);
      }
      const most = max(...size);
      for (let q = 0; q < I * J; q++) if (cell[q] && size[mark[q]] < most * 0.2) cell[q] = 0;
      g.kept = cell;
    }
    // seams: the points of both sides become one
    this.seams = [];
    for (const [a, b] of G.sew) {
      const ga = grids[a[0]], gb = grids[b[0]], A = rim(ga, a[1], a[2] * k, a[3] * k), B = rim(gb, b[1], b[2] * k, b[3] * k);
      if (A.length !== B.length) throw new Error(`A seam between ${A.length} and ${B.length} points: ${ga.p.name} ${a[1]} and ${gb.p.name} ${b[1]}`);
      this.seams.push({ ga, gb, a, b, A, B });
      A.forEach((q, i) => {
        const x = root(ga.at + q[1] * ga.S + q[0]), y = root(gb.at + B[i][1] * gb.S + B[i][0]);
        if (x !== y) up[max(x, y)] = min(x, y);
      });
    }
    // points that hold at least one square of cloth
    const own = (this.own = new Int32Array(N).fill(-1)), live = new Uint8Array(N);
    for (const g of grids) for (let j = 0; j < g.J; j++) for (let i = 0; i < g.I; i++) if (g.cell[j * g.I + i]) for (const o of [0, 1, g.S, g.S + 1]) live[root(g.at + j * g.S + i + o)] = 1;
    let n = 0;
    const rep = [];
    for (let i = 0; i < N; i++) {
      const r = root(i);
      if (!live[r]) continue;
      if (r === i) {
        own[i] = n++;
        rep.push(i);
      } else own[i] = own[r];
    }
    this.n = n;
    this.rep = Int32Array.from(rep);
    this.fs = Float64Array.from(rep, i => flat[i * 2]);
    this.ft = Float64Array.from(rep, i => flat[i * 2 + 1]);
    this.gridOf = new Uint8Array(n);
    this.gi = new Int32Array(n);
    this.gj = new Int32Array(n);
    grids.forEach((g, q) => {
      for (let j = 0, o = g.at; j <= g.J; j++)
        for (let i = 0; i <= g.I; i++, o++)
          if (own[o] >= 0 && this.rep[own[o]] === o) {
            this.gridOf[own[o]] = q;
            this.gi[own[o]] = i;
            this.gj[own[o]] = j;
          }
    });
    this.threads();
  }
  // a piece's point that exists only if some square beside it does
  has(g, i, j) {
    const { I, J, cell } = g;
    return (i > 0 && j > 0 && cell[(j - 1) * I + i - 1]) || (i < I && j > 0 && cell[(j - 1) * I + i]) || (i > 0 && j < J && cell[j * I + i - 1]) || (i < I && j < J && cell[j * I + i]);
  }
  threads() {
    const { G, flat, own, n, grids, k } = this, E = [], B = [], D = [], Q = [], area = new Float64Array(n), seamed = new Map(), dist = (a, b) => hypot(flat[a * 2] - flat[b * 2], flat[a * 2 + 1] - flat[b * 2 + 1]);
    // no cloth that has been wet and worn is flat any more: its threads have shrunk and stretched unlike each other, and that is where small folds begin
    const warp = G.stuff.warp === undefined ? 0.014 : G.stuff.warp, z = G.size;
    let across = false;
    const onSeam = new Uint8Array(n);
    for (const s of this.seams) for (const q of s.A) onSeam[own[s.ga.at + q[1] * s.ga.S + q[0]]] = 1;
    this.onSeam = onSeam;
    for (const g of grids) {
      const { I, J, S, at, cell, p } = g, C = (i, j) => i >= 0 && j >= 0 && i < I && j < J && cell[j * I + i];
      const edge = (a, b) => {
        const x = own[a], y = own[b];
        let l = dist(a, b);
        if (x === y) return;
        if (warp && k > 1) l *= 1 + warp * (noise(flat[a * 2] * 9 / z, flat[a * 2 + 1] * 9 / z, across ? 1 : 2, 71) + 0.8 * noise(flat[a * 2] * 24 / z, flat[a * 2 + 1] * 24 / z, across ? 3 : 4, 71));
        if (onSeam[x] && onSeam[y]) {
          const key = min(x, y) * n + max(x, y), was = seamed.get(key);
          if (was !== undefined) {
            E[was + 2] = (E[was + 2] + l) * 0.5 * (1 - (G.pucker || 0));
            return;
          }
          seamed.set(key, E.length);
        }
        E.push(x, y, l);
      };
      for (let j = 0; j < J; j++) for (let i = 0; i <= I; i++) if (C(i, j) || C(i - 1, j)) edge(at + j * S + i, at + (j + 1) * S + i);
      across = true;
      for (let j = 0; j <= J; j++) for (let i = 0; i < I; i++) if (C(i, j) || C(i, j - 1)) edge(at + j * S + i, at + j * S + i + 1);
      across = false;
      const bend = (a, b, c, f) => {
        const h1 = dist(a, b), h2 = dist(b, c);
        if (h1 > 1e-7 && h2 > 1e-7) B.push(own[a], own[b], own[c], (2 * h2) / (h1 + h2), ((h1 + h2) / 2) ** 4 / f);
      };
      const hem = p.hem === undefined ? 0 : p.hem;
      for (let j = 0; j <= J; j++)
        for (let i = 0; i <= I; i++) {
          const o = at + j * S + i, lower = hem && j === J ? 3 : 1;
          if (i > 0 && i < I && (C(i - 1, j) || C(i - 1, j - 1)) && (C(i, j) || C(i, j - 1))) bend(o - 1, o, o + 1, (onSeam[own[o]] && (j === 0 || j === J) ? 2.5 : 1) * lower);
          if (j > 0 && j < J && (C(i, j - 1) || C(i - 1, j - 1)) && (C(i, j) || C(i - 1, j))) bend(o - S, o, o + S, onSeam[own[o]] && (i === 0 || i === I) ? 2.5 : 1);
        }
      for (let j = 0; j < J; j++)
        for (let i = 0; i < I; i++) {
          if (!cell[j * I + i]) continue;
          const a = at + j * S + i, b = a + 1, c = a + S + 1, d = a + S, ar = abs((flat[c * 2] - flat[a * 2]) * (flat[d * 2 + 1] - flat[b * 2 + 1]) - (flat[c * 2 + 1] - flat[a * 2 + 1]) * (flat[d * 2] - flat[b * 2])) / 2;
          D.push(own[a], own[c], dist(a, c), own[b], own[d], dist(b, d));
          if (p.turn) Q.push(own[b], own[a], own[d], own[c]);
          else Q.push(own[a], own[b], own[c], own[d]);
          for (const v of [a, b, c, d]) area[own[v]] += ar / 4;
        }
    }
    // across a seam cloth bends as it does elsewhere, only a little harder
    for (const { ga, gb, A, B: O } of this.seams)
      A.forEach((q, i) => {
        const r = O[i], a = ga.at + q[3] * ga.S + q[2], b = ga.at + q[1] * ga.S + q[0], b2 = gb.at + r[1] * gb.S + r[0], c = gb.at + r[3] * gb.S + r[2];
        if (own[a] < 0 || own[b] < 0 || own[c] < 0 || own[a] === own[c]) return;
        const h1 = dist(a, b), h2 = dist(b2, c);
        if (h1 > 1e-7 && h2 > 1e-7) B.push(own[a], own[b], own[c], (2 * h2) / (h1 + h2), ((h1 + h2) / 2) ** 4 / 1.5);
      });
    const take = (L, w, i) => Int32Array.from({ length: L.length / w }, (_, q) => L[q * w + i]), real = (L, w, i) => Float64Array.from({ length: L.length / w }, (_, q) => L[q * w + i]);
    this.ea = take(E, 3, 0);
    this.eb = take(E, 3, 1);
    this.el = real(E, 3, 2);
    this.da = take(D, 3, 0);
    this.db = take(D, 3, 1);
    this.dl = real(D, 3, 2);
    this.ba = take(B, 5, 0);
    this.bb = take(B, 5, 1);
    this.bc = take(B, 5, 2);
    this.bw = real(B, 5, 3);
    this.bh = real(B, 5, 4);
    this.quads = Int32Array.from(Q);
    let sum = 0;
    for (const l of this.el) sum += l;
    this.h = sum / this.el.length;
    let mean = 0;
    for (const a of area) mean += a / n;
    this.area = mean * n;
    this.M = Float64Array.from(area, a => clamp(a / mean, 0.3, 3));
  }
  // points close along the cloth never push each other apart; across seams that has to be looked up
  kin() {
    const { n, ea, eb, onSeam } = this, deg = new Int32Array(n + 1);
    for (let i = 0; i < ea.length; i++) {
      deg[ea[i] + 1]++;
      deg[eb[i] + 1]++;
    }
    for (let i = 0; i < n; i++) deg[i + 1] += deg[i];
    const at = deg.slice(0, n), adj = new Int32Array(ea.length * 2);
    for (let i = 0; i < ea.length; i++) {
      adj[at[ea[i]]++] = eb[i];
      adj[at[eb[i]]++] = ea[i];
    }
    const at2 = deg.slice(0, n), len = new Float32Array(ea.length * 2);
    for (let i = 0; i < ea.length; i++) {
      len[at2[ea[i]]++] = this.el[i];
      len[at2[eb[i]]++] = this.el[i];
    }
    // everybody within r metres along the threads (which run square, so that r is meant generously)
    const near = new Map(), rings = (v, r) => {
      const s = new Map([[v, 0]]);
      let front = [v];
      while (front.length) {
        const next = [];
        for (const q of front)
          for (let e = deg[q], d0 = s.get(q); e < deg[q + 1]; e++) {
            const d = d0 + len[e], was = s.get(adj[e]);
            if (d > r || (was !== undefined && was <= d + 1e-9)) continue;
            s.set(adj[e], d);
            next.push(adj[e]);
          }
        front = next;
      }
      return s;
    };
    const mark = new Set(), h = this.h;
    this.kinTo = 3.6 * h;
    for (let i = 0; i < n; i++) if (onSeam[i] && !mark.has(i)) for (const q of rings(i, 3.7 * h).keys()) mark.add(q);
    for (const q of mark) near.set(q, rings(q, 4.6 * h));
    this.near = near;
    this.adj = adj;
    this.deg = deg;
  }
}

// ───── one step of falling, each of its parts a loop of its own
function fall(n, X, P, W, A, keep, vmax) {
  let e = 0;
  const v2 = vmax * vmax;
  for (let i = 0, o = 0; i < n; i++, o += 3) {
    if (W[i] === 0) {
      P[o] = X[o];
      P[o + 1] = X[o + 1];
      P[o + 2] = X[o + 2];
      continue;
    }
    let x = (X[o] - P[o]) * keep, y = (X[o + 1] - P[o + 1]) * keep, z = (X[o + 2] - P[o + 2]) * keep;
    const s = x * x + y * y + z * z;
    if (s > v2) {
      const q = sqrt(v2 / s);
      x *= q;
      y *= q;
      z *= q;
      e += v2;
    } else e += s;
    P[o] = X[o];
    P[o + 1] = X[o + 1];
    P[o + 2] = X[o + 2];
    X[o] += x + A[o];
    X[o + 1] += y + A[o + 1];
    X[o + 2] += z + A[o + 2];
  }
  return e / n;
}
// threads. Pulled, they do not give at all; pushed together they give a little, as if they crumpled finer than the points can show. Without that the points
// would jump from one zigzag to the next for ever
const CRUMPLE = 14;
function hold(m, a, b, L, soft, X, W) {
  for (let k = 0; k < m; k++) {
    const i = a[k], j = b[k], wi = W[i], wj = W[j], w = wi + wj;
    if (w === 0) continue;
    const o = i * 3, p = j * 3, x = X[p] - X[o], y = X[p + 1] - X[o + 1], z = X[p + 2] - X[o + 2], l = sqrt(x * x + y * y + z * z);
    if (l < 1e-9) continue;
    const s = (l - L[k]) / (l * (w + (soft > 0 ? soft : l < L[k] ? CRUMPLE : 0))), si = s * wi, sj = s * wj;
    X[o] += x * si;
    X[o + 1] += y * si;
    X[o + 2] += z * si;
    X[p] -= x * sj;
    X[p + 1] -= y * sj;
    X[p + 2] -= z * sj;
  }
}
function flex(m, a, b, c, wa, soft, rest, X, W) {
  for (let k = 0; k < m; k++) {
    const i = a[k] * 3, j = b[k] * 3, l = c[k] * 3, u = wa[k], v = 2 - u, w1 = W[a[k]], w2 = W[b[k]], w3 = W[c[k]];
    const x = u * X[i] + v * X[l] - 2 * X[j], y = u * X[i + 1] + v * X[l + 1] - 2 * X[j + 1], z = u * X[i + 2] + v * X[l + 2] - 2 * X[j + 2];
    let f = 1 / (w1 * u * u + w3 * v * v + 4 * w2 + soft[k]);
    if (rest !== null && rest[k] > 0) {
      const d = sqrt(x * x + y * y + z * z);
      if (d <= rest[k]) continue;
      f *= (d - rest[k]) / d;
    }
    const s1 = f * u * w1, s3 = f * v * w3, s2 = f * 2 * w2;
    X[i] -= x * s1;
    X[i + 1] -= y * s1;
    X[i + 2] -= z * s1;
    X[l] -= x * s3;
    X[l + 1] -= y * s3;
    X[l + 2] -= z * s3;
    X[j] += x * s2;
    X[j + 1] += y * s2;
    X[j + 2] += z * s2;
  }
}
// two layers keep their distance, and rub
function apart(m, a, b, N, T, wide2, rub, X, P, W, n, T2, wide3) {
  // n and beyond: garments worn below this one, which stay where they are; T2 off them, wide3 how far each of their points covers
  for (let k = 0; k < m; k++) {
    const i = a[k], j = b[k], o = i * 3, p = j * 3, x = X[o] - X[p], y = X[o + 1] - X[p + 1], z = X[o + 2] - X[p + 2], nx = N[k * 3], ny = N[k * 3 + 1], nz = N[k * 3 + 2], s = x * nx + y * ny + z * nz;
    const D = j < n ? T : T2;
    if (s >= D || x * x + y * y + z * z - s * s > (j < n ? wide2 : wide3)) continue;
    const wi = W[i], wj = W[j], w = wi + wj;
    if (w === 0) continue;
    const g = min((D - s) * 0.7, T * 0.25), f = g / w;
    let vx = X[o] - P[o] - X[p] + P[p], vy = X[o + 1] - P[o + 1] - X[p + 1] + P[p + 1], vz = X[o + 2] - P[o + 2] - X[p + 2] + P[p + 2];
    const vn = vx * nx + vy * ny + vz * nz;
    vx -= nx * vn;
    vy -= ny * vn;
    vz -= nz * vn;
    const vl = sqrt(vx * vx + vy * vy + vz * vz), r = vl > 1e-12 ? min(1, (rub * g) / vl) / w : 0;
    X[o] += (nx * f - vx * r) * wi;
    X[o + 1] += (ny * f - vy * r) * wi;
    X[o + 2] += (nz * f - vz * r) * wi;
    X[p] -= (nx * f - vx * r) * wj;
    X[p + 1] -= (ny * f - vy * r) * wj;
    X[p + 2] -= (nz * f - vz * r) * wj;
    // being put right is no push: nothing flies apart that was only moved out of the way
    const e = min(g, vn + g) / w;
    if (e > 0) {
      P[o] += nx * e * wi;
      P[o + 1] += ny * e * wi;
      P[o + 2] += nz * e * wi;
      P[p] -= nx * e * wj;
      P[p + 1] -= ny * e * wj;
      P[p + 2] -= nz * e * wj;
    }
  }
}
function facing(n, Q, X, N) {
  N.fill(0, 0, n * 3); // beyond them lie the garments below, whose own must stay
  for (let q = 0; q < Q.length; q += 4) {
    const a = Q[q] * 3, b = Q[q + 1] * 3, c = Q[q + 2] * 3, d = Q[q + 3] * 3, ux = X[c] - X[a], uy = X[c + 1] - X[a + 1], uz = X[c + 2] - X[a + 2], vx = X[d] - X[b], vy = X[d + 1] - X[b + 1], vz = X[d + 2] - X[b + 2];
    const x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx;
    N[a] += x;
    N[a + 1] += y;
    N[a + 2] += z;
    N[b] += x;
    N[b + 1] += y;
    N[b + 2] += z;
    N[c] += x;
    N[c + 1] += y;
    N[c + 2] += z;
    N[d] += x;
    N[d + 1] += y;
    N[d + 2] += z;
  }
  for (let i = 0; i < n * 3; i += 3) {
    const l = sqrt(N[i] * N[i] + N[i + 1] * N[i + 1] + N[i + 2] * N[i + 2]) || 1;
    N[i] /= l;
    N[i + 1] /= l;
    N[i + 2] /= l;
  }
}
// who lies near whom but not beside him in the cloth. Each pair gets the direction that parts it, and keeps its sides for as long as it lasts
class Touch {
  constructor(C, R, others) {
    this.C = C;
    this.R = R;
    const m = others.reduce((s, g) => s + g.n, 0), n = C.n + m;
    this.n = n;
    this.bits = 1 << ceil(Math.log2(n * 2));
    this.head = new Int32Array(this.bits + 1);
    this.list = new Int32Array(n);
    this.cx = new Int32Array(n);
    this.cy = new Int32Array(n);
    this.cz = new Int32Array(n);
    this.start = new Int32Array(C.n + 1);
    this.a = new Int32Array(1 << 14);
    this.b = new Int32Array(1 << 14);
    this.N = new Float64Array(3 << 14);
    this.m = 0;
  }
  find(X, N) {
    const { C, R, n, bits, head, list, cx, cy, cz } = this, { gridOf, fs: FS, ft: FT, near } = C, alike = C.kinTo ** 2, mask = bits - 1, R2 = R * R, key = (x, y, z) => (Math.imul(x, 73856093) ^ Math.imul(y, 19349663) ^ Math.imul(z, 83492791)) & mask;
    head.fill(0);
    for (let i = 0; i < n; i++) {
      cx[i] = floor(X[i * 3] / R);
      cy[i] = floor(X[i * 3 + 1] / R);
      cz[i] = floor(X[i * 3 + 2] / R);
      head[key(cx[i], cy[i], cz[i]) + 1]++;
    }
    for (let i = 0; i < bits; i++) head[i + 1] += head[i];
    for (let i = n - 1; i >= 0; i--) list[--head[key(cx[i], cy[i], cz[i]) + 1]] = i;
    // after that every head has moved down to where its own entries begin
    const oa = this.a, ob = this.b, oN = this.N, os = this.start, start = new Int32Array(C.n + 1);
    let a = new Int32Array(oa.length), b = new Int32Array(oa.length), D = new Float64Array(oa.length * 3), m = 0;
    for (let i = 0; i < C.n; i++) {
      start[i] = m;
      const most = m + 40; // a knot of cloth need not know all of itself
      const o = i * 3, x = X[o], y = X[o + 1], z = X[o + 2], ci = cx[i], cj = cy[i], ck = cz[i], kin = near.get(i);
      for (let u = -1; u < 2; u++)
        for (let v = -1; v < 2; v++)
          for (let w = -1; w < 2; w++) {
            const h = key(ci + u, cj + v, ck + w);
            for (let e = head[h + 1], end = h + 2 <= bits ? head[h + 2] : n; e < end; e++) {
              const j = list[e];
              if (j <= i || cx[j] !== ci + u || cy[j] !== cj + v || cz[j] !== ck + w) continue;
              const p = j * 3, dx = x - X[p], dy = y - X[p + 1], dz = z - X[p + 2], d2 = dx * dx + dy * dy + dz * dz;
              if (d2 > R2 || m >= most) continue;
              let nx = N[p], ny = N[p + 1], nz = N[p + 2], old = -1;
              if (j < C.n) {
                if (kin !== undefined ? kin.has(j) : gridOf[i] === gridOf[j] && (FS[i] - FS[j]) ** 2 + (FT[i] - FT[j]) ** 2 < alike) continue;
                for (let q = os[i]; q < os[i + 1]; q++)
                  if (ob[q] === j) {
                    old = q;
                    break;
                  }
                const s = nx * N[o] + ny * N[o + 1] + nz * N[o + 2];
                if (abs(s) > 0.25) {
                  const t = s < 0 ? -1 : 1;
                  nx = nx * t + N[o];
                  ny = ny * t + N[o + 1];
                  nz = nz * t + N[o + 2];
                } else {
                  nx = dx;
                  ny = dy;
                  nz = dz;
                }
                const l = sqrt(nx * nx + ny * ny + nz * nz) || 1;
                nx /= l;
                ny /= l;
                nz /= l;
                let side = nx * dx + ny * dy + nz * dz;
                if (old >= 0) side = nx * oN[old * 3] + ny * oN[old * 3 + 1] + nz * oN[old * 3 + 2];
                else if (side * side < 0.02 * d2) continue; // side by side, not one on the other
                if (side < 0) {
                  nx = -nx;
                  ny = -ny;
                  nz = -nz;
                }
              }
              if (m === a.length) {
                const g = new Int32Array(m * 2), h2 = new Int32Array(m * 2), f = new Float64Array(m * 6);
                g.set(a);
                h2.set(b);
                f.set(D);
                a = g;
                b = h2;
                D = f;
              }
              a[m] = i;
              b[m] = j;
              D[m * 3] = nx;
              D[m * 3 + 1] = ny;
              D[m * 3 + 2] = nz;
              m++;
            }
          }
    }
    start[C.n] = m;
    this.a = a;
    this.b = b;
    this.N = D;
    this.m = m;
    this.start = start;
  }
}

// ───── a piece's points as a net with a ring beyond its rims: across a seam what hangs on there, elsewhere the line carried on
function lattice(C, q, X) {
  const g = C.grids[q], { I, J, S, at } = g, w = I + 3, h = J + 3, out = new Float64Array(w * h * 3), got = new Uint8Array(w * h), put = (i, j, v) => {
    const o = (j + 1) * w + i + 1;
    if (v < 0 || got[o]) return;
    got[o] = 1;
    out[o * 3] = X[v * 3];
    out[o * 3 + 1] = X[v * 3 + 1];
    out[o * 3 + 2] = X[v * 3 + 2];
  };
  for (let j = 0; j <= J; j++) for (let i = 0; i <= I; i++) put(i, j, C.own[at + j * S + i]);
  for (const s of C.seams)
    for (const [ga, gb, A, B] of [[s.ga, s.gb, s.A, s.B], [s.gb, s.ga, s.B, s.A]])
      if (ga === g) A.forEach((r, k) => put(2 * r[0] - r[2], 2 * r[1] - r[3], C.own[gb.at + B[k][3] * gb.S + B[k][2]]));
  for (let ring = 0; ring < 4; ring++) {
    const add = [];
    for (let j = 0; j < h; j++)
      for (let i = 0; i < w; i++) {
        const o = j * w + i;
        if (got[o]) continue;
        let m = 0, x = 0, y = 0, z = 0;
        for (let b = -1; b < 2; b++)
          for (let a = -1; a < 2; a++) {
            const i1 = i + a, j1 = j + b, i2 = i1 + a, j2 = j1 + b;
            if ((!a && !b) || i2 < 0 || j2 < 0 || i2 >= w || j2 >= h) continue;
            const p = j1 * w + i1, r = j2 * w + i2;
            if (!got[p] || !got[r]) continue;
            const k = a && b ? 0.25 : 1;
            m += k;
            x += (2 * out[p * 3] - out[r * 3]) * k;
            y += (2 * out[p * 3 + 1] - out[r * 3 + 1]) * k;
            z += (2 * out[p * 3 + 2] - out[r * 3 + 2]) * k;
          }
        if (m) add.push([o, x / m, y / m, z / m]);
      }
    if (!add.length) break;
    for (const [o, x, y, z] of add) {
      got[o] = 1;
      out.set([x, y, z], o * 3);
    }
  }
  return { I, J, w, x: out };
}
// the smooth sheet the points stand for (a cubic B-spline): place and both slopes at u, v
const Bu = new Float64Array(4), Bv = new Float64Array(4), Du = new Float64Array(4), Dv = new Float64Array(4);
function basis(f, w, d) {
  const g = 1 - f;
  w[0] = (g * g * g) / 6;
  w[1] = (3 * f * f * f - 6 * f * f + 4) / 6;
  w[2] = (-3 * f * f * f + 3 * f * f + 3 * f + 1) / 6;
  w[3] = (f * f * f) / 6;
  d[0] = -(g * g) / 2;
  d[1] = (3 * f * f - 4 * f) / 2;
  d[2] = (-3 * f * f + 2 * f + 1) / 2;
  d[3] = (f * f) / 2;
}
function bent(n, u, v, r) {
  const { I, J, w, x } = n, a = clamp(u) * I, b = clamp(v) * J, i = min(floor(a), I - 1), j = min(floor(b), J - 1);
  basis(a - i, Bu, Du);
  basis(b - j, Bv, Dv);
  for (let c = 0; c < 9; c++) r[c] = 0;
  for (let q = 0; q < 4; q++)
    for (let p = 0; p < 4; p++) {
      const o = ((j + q) * w + i + p) * 3, k = Bu[p] * Bv[q], s = Du[p] * Bv[q] * I, t = Bu[p] * Dv[q] * J;
      for (let c = 0; c < 3; c++) {
        r[c] += x[o + c] * k;
        r[3 + c] += x[o + c] * s;
        r[6 + c] += x[o + c] * t;
      }
    }
  return r;
}
// a finer weave takes its places from the coarser one
function refine(C, D, X) {
  const Y = new Float64Array(D.n * 3), cnt = new Uint8Array(D.n);
  D.grids.forEach((g, q) => {
    const m = lattice(C, q, X), { w, x } = m, at4 = (o, s, c) => (-x[(o - s) * 3 + c] + 9 * x[o * 3 + c] + 9 * x[(o + s) * 3 + c] - x[(o + 2 * s) * 3 + c]) / 16;
    for (let j = 0, o = g.at; j <= g.J; j++)
      for (let i = 0; i <= g.I; i++, o++) {
        const v = D.own[o];
        if (v < 0) continue;
        const i0 = i >> 1, j0 = j >> 1, b = (j0 + 1) * w + i0 + 1;
        for (let c = 0; c < 3; c++) {
          let p;
          if (i & 1 && j & 1) {
            const r = [-1, 0, 1, 2].map(k => at4(b + k * w, 1, c));
            p = (-r[0] + 9 * r[1] + 9 * r[2] - r[3]) / 16;
          } else p = i & 1 ? at4(b, 1, c) : j & 1 ? at4(b, w, c) : x[b * 3 + c];
          Y[v * 3 + c] += p;
        }
        cnt[v]++;
      }
  });
  for (let v = 0; v < D.n; v++) for (let c = 0; c < 3; c++) Y[v * 3 + c] /= cnt[v];
  return Y;
}

// ───── letting it fall
function settle(G, C, Y, level, last, log) {
  const { n, h } = C, { stuff, flesh, others } = G, m = others.reduce((s, g) => s + g.n, 0), X = new Float64Array((n + m) * 3), P = new Float64Array((n + m) * 3), N = new Float64Array((n + m) * 3), W = new Float64Array(n + m), A = new Float64Array(n * 3);
  X.set(Y);
  let o = n;
  for (const g of others) {
    X.set(g.X.subarray(0, g.n * 3), o * 3);
    N.set(g.N.subarray(0, g.n * 3), o * 3);
    o += g.n;
  }
  P.set(X);
  // gravity a step: as much as lets the longest thread stretch by `give` where it hangs. Time does not matter here, only where it ends
  const give = 0.02, g = (give * h * h) / (2 * G.drop), T = max(stuff.thick * 1.05, h * 0.12), off = G.gap + T * 0.5, vmax = T * 0.33, K = 8, down = V.mul(G.down, g), wind = V.mul(G.current, g);
  for (let i = 0; i < n; i++) W[i] = 1 / C.M[i];
  C.grids.forEach((q, qi) => {
    const { p, I, J, S, at } = q;
    if (!p.pin && !p.weigh) return;
    for (let j = 0; j <= J; j++)
      for (let i = 0; i <= I; i++) {
        const v = C.own[at + j * S + i];
        if (v < 0) continue;
        const u = i / I, w = j / J, f = p.flat(u, w);
        if (p.weigh && W[v]) W[v] = 1 / (C.M[v] * p.weigh(u, w, ...f));
        const to = p.pin && p.pin(u, w, ...f);
        if (!to) continue;
        const x = to === true ? p.at(u, w, ...f) : to;
        W[v] = 0;
        X.set(x, v * 3);
        P.set(x, v * 3);
      }
  });
  const c = max(stuff.bend * G.size, h * 1.15), soft = Float64Array.from(C.bh, q => q / (c ** 3 * g)), skew = (2 * h * h) / (stuff.skew * g), rest = level && stuff.set ? new Float64Array(C.bh.length) : null;
  const under = others.reduce((a, g) => max(a, g.h), 0), T2 = T * 0.5 + G.over + others.reduce((a, g) => max(a, g.thick), 0) / 2, wide3 = (0.85 * under) ** 2, touch = new Touch(C, max(0.8 * h, under ? hypot(0.85 * under, T2) : 0) + vmax * K * 1.1, others), wait = new Uint16Array(n), wide2 = (0.75 * h) ** 2;
  const belts = G.belts.map(b => ({ ...b, n: V.norm(b.n || [0, 1, 0]), list: null })), ties = G.ties.map(t => ({ ...t, a: C.point(t.a), b: t.nail || C.point(t.b) }));
  const first = level === 0, grow = first ? G.grow : 0, t0 = first ? G.steps[0] : 0, tb = first && belts.length ? G.steps[1] : 0, most = round(G.steps[2] / (1 + level * 0.8)), least = first ? 300 : 120;
  let peak = 0, still = 0, it = 0, e = 0, calm = 1e9;
  for (; it < t0 + tb + most; it++) {
    const shrink = it < t0 ? grow * (1 - it / t0) : 0;
    if (it % K === 0) {
      facing(n, C.quads, X, N);
      touch.find(X, N);
      for (let i = 0, q = 0; i < n; i++, q += 3) {
        const p = wind[0] * N[q] + wind[1] * N[q + 1] + wind[2] * N[q + 2], k = it < t0 ? 0 : 1; // nothing weighs anything until the body is there to carry it
        A[q] = (down[0] + N[q] * p) * k;
        A[q + 1] = (down[1] + N[q + 1] * p) * k;
        A[q + 2] = (down[2] + N[q + 2] * p) * k;
      }
      if (rest && it % 64 === 0 && it > 200)
        for (let i = 0; i < rest.length; i++) {
          const a = C.ba[i] * 3, b = C.bb[i] * 3, d = C.bc[i] * 3, u = C.bw[i], l = hypot(u * X[a] + (2 - u) * X[d] - 2 * X[b], u * X[a + 1] + (2 - u) * X[d + 1] - 2 * X[b + 1], u * X[a + 2] + (2 - u) * X[d + 2] - 2 * X[b + 2]);
          if (l > h * 0.5) rest[i] = max(rest[i], l * stuff.set);
        }
    }
    e = fall(n, X, P, W, A, it < t0 ? 0.8 : 0.9985, vmax);
    // whenever it swings through its lowest point, the swing is taken out of it: so it comes to rest where it wants to, and soon
    if (it > t0 + tb) {
      if (e > peak) peak = e;
      else if (e < peak * 0.85) {
        P.set(X);
        calm = sqrt(peak) / g;
        peak = 0;
        still++;
        if (it > t0 + tb + least && calm < G.calm) break;
      }
    }
    hold(C.ea.length, C.ea, C.eb, C.el, 0, X, W);
    hold(C.da.length, C.da, C.db, C.dl, skew, X, W);
    flex(C.ba.length, C.ba, C.bb, C.bc, C.bw, soft, rest, X, W);
    apart(touch.m, touch.a, touch.b, touch.N, T, wide2, stuff.rub, X, P, W, n, T2, wide3);
    for (const t of ties) pull(t, X, W);
    for (const b of belts) if (it >= t0) gird(C, b, X, P, W, flesh, first ? clamp((it - t0) / (tb * 0.7)) : 1, first ? clamp((it - t0 - tb * 0.7) / (tb * 0.3)) : 1, T, h, first);
    if (flesh) press(n, X, P, W, flesh, off, shrink, stuff.rub, (stuff.cling || 0) * g, wait, vmax);
    if (G.floor !== undefined)
      for (let q = 1; q < n * 3; q += 3)
        if (X[q] < G.floor + off) {
          X[q] = G.floor + off;
          X[q - 1] -= (X[q - 1] - P[q - 1]) * 0.6;
          X[q + 1] -= (X[q + 1] - P[q + 1]) * 0.6;
        }
  }
  if (log) console.log(`    ${n} points ${(h * 1000).toFixed(1)} mm apart, ${it} steps, ${touch.m} touching, calm ${calm.toFixed(1)}`);
  facing(n, C.quads, X, N);
  C.X = X.slice(0, n * 3);
  C.Nn = N.slice(0, n * 3);
  C.T = T;
}
// against the body, with friction
function press(n, X, P, W, flesh, off, shrink, rub, cling, wait, vmax) {
  for (let i = 0, o = 0; i < n; i++, o += 3) {
    if (W[i] === 0) continue;
    if (wait[i] > 0 && shrink === 0) {
      wait[i]--;
      continue;
    }
    const d = flesh.d(X[o], X[o + 1], X[o + 2]) + shrink - off, nx = flesh.nx, ny = flesh.ny, nz = flesh.nz;
    if (d >= 0) {
      if (cling > 0 && d < 0.02 && shrink === 0) {
        const s = min(cling, d * 0.5) * (1 - d / 0.02);
        X[o] -= nx * s;
        X[o + 1] -= ny * s;
        X[o + 2] -= nz * s;
      } else if (shrink === 0) wait[i] = min(200, floor(d / (vmax * 1.5)));
      if (cling === 0 || d > 0.004) continue;
    }
    const s = d < 0 ? min(-d, vmax * 2) : 0;
    X[o] += nx * s;
    X[o + 1] += ny * s;
    X[o + 2] += nz * s;
    let x = X[o] - P[o], y = X[o + 1] - P[o + 1], z = X[o + 2] - P[o + 2];
    const a = x * nx + y * ny + z * nz;
    x -= nx * a;
    y -= ny * a;
    z -= nz * a;
    if (a > 0) {
      P[o] += nx * a;
      P[o + 1] += ny * a;
      P[o + 2] += nz * a;
    }
    const l = sqrt(x * x + y * y + z * z), f = l > 1e-12 ? min(1, (rub * (s + cling)) / l) : 0;
    X[o] -= x * f;
    X[o + 1] -= y * f;
    X[o + 2] -= z * f;
  }
}
// a belt or a rope: whatever lies under it is drawn in to `gap` from the body and held at its height; then it is pulled up by `blouse`
function gird(C, b, X, P, W, flesh, shut, lift, T, h, first) {
  const { n } = C;
  const [nx, ny, nz] = b.n, p = V.mad(b.p, b.n, first ? (b.blouse || 0) * lift : b.blouse || 0), half = b.wide / 2;
  if (!b.list || (first && lift === 0 && ++b.age % 16 === 0)) {
    const on = b.on && new Set(b.on.map(q => C.G.pieces.findIndex(p => p.name === q)));
    b.age = 0;
    b.list = [];
    b.at = [];
    for (let i = 0, o = 0; i < n; i++, o += 3) {
      const x = X[o] - p[0], y = X[o + 1] - p[1], z = X[o + 2] - p[2], a = x * nx + y * ny + z * nz, r = sqrt(max(0, x * x + y * y + z * z - a * a));
      if (W[i] === 0 || (on && !on.has(C.gridOf[i])) || abs(a) > max(half, first ? h * 0.55 : 0) || r > b.reach) continue;
      b.list.push(i);
      b.at.push(a);
    }
  }
  const gap = b.gap === undefined ? T * 2.2 : max(b.gap, T), pullIn = T * 0.3;
  for (let q = 0; q < b.list.length; q++) {
    const o = b.list[q] * 3, x = X[o] - p[0], y = X[o + 1] - p[1], z = X[o + 2] - p[2], a = x * nx + y * ny + z * nz, up = (b.at[q] - a) * 0.5;
    X[o] += nx * up;
    X[o + 1] += ny * up;
    X[o + 2] += nz * up;
    const d = flesh ? flesh.d(X[o], X[o + 1], X[o + 2]) : 1, far = !flesh || d >= flesh.reach * 0.999;
    if (d > gap) {
      const s = min(d - gap, pullIn) * min(1, shut * 2 + 0.2);
      if (far) {
        const rx = x - nx * a, ry = y - ny * a, rz = z - nz * a, r = sqrt(rx * rx + ry * ry + rz * rz) || 1;
        X[o] -= (rx / r) * s;
        X[o + 1] -= (ry / r) * s;
        X[o + 2] -= (rz / r) * s;
      } else {
        X[o] -= flesh.nx * s;
        X[o + 1] -= flesh.ny * s;
        X[o + 2] -= flesh.nz * s;
      }
    }
    for (let c = 0; c < 3; c++) P[o + c] += (X[o + c] - P[o + c]) * 0.15;
  }
}
// a cord between two points of the cloth, or from one to a nail: never longer than len
function pull(t, X, W) {
  const nail = Array.isArray(t.b), o = t.a * 3, q = nail ? 0 : t.b * 3, B = nail ? t.b : [X[q], X[q + 1], X[q + 2]], x = B[0] - X[o], y = B[1] - X[o + 1], z = B[2] - X[o + 2], l = sqrt(x * x + y * y + z * z), wa = W[t.a], wb = nail ? 0 : W[t.b];
  if (l <= t.len || wa + wb === 0) return;
  const s = (l - t.len) / (l * (wa + wb));
  X[o] += x * s * wa;
  X[o + 1] += y * s * wa;
  X[o + 2] += z * s * wa;
  if (nail) return;
  X[q] -= x * s * wb;
  X[q + 1] -= y * s * wb;
  X[q + 2] -= z * s * wb;
}
Weave.prototype.point = function ([q, u, v]) {
  const g = this.grids[q];
  return this.own[g.at + round(v * g.J) * g.S + round(u * g.I)];
};

// to what lies on top, a sharp fold is blunt: its crest faces out and not to either side, or it would cut through
function blunt(C) {
  if (C.Nb) return C.Nb;
  const { n, Nn, deg, adj } = C, N = new Float64Array(n * 3);
  let A = Nn;
  for (let r = 0; r < 5; r++) {
    const B = new Float64Array(n * 3);
    for (let i = 0; i < n; i++)
      for (let c = 0; c < 3; c++) {
        let s = A[i * 3 + c];
        for (let e = deg[i]; e < deg[i + 1]; e++) s += A[adj[e] * 3 + c];
        B[i * 3 + c] = s / (deg[i + 1] - deg[i] + 1);
      }
    A = B;
  }
  for (let i = 0; i < n; i++) {
    const a = [A[i * 3], A[i * 3 + 1], A[i * 3 + 2]], l = V.len(a), own = [Nn[i * 3], Nn[i * 3 + 1], Nn[i * 3 + 2]], w = l > 0.02 ? smooth(0.9, 0.6, V.dot(a, own)) : 0;
    N.set(w ? V.norm(V.lerp(own, V.mul(a, 1 / l), w)) : own, i * 3);
  }
  return (C.Nb = N);
}
// the points of garments, found by place → [garment, point, metres] of the nearest within r, or null
function finder(list, r) {
  const M = new Map(), at = (a, b, c) => (a * 4093 + b) * 4093 + c;
  list.forEach((g, q) => {
    const { X, n } = g.C;
    for (let i = 0; i < n; i++) {
      const k = at(floor(X[i * 3] / r), floor(X[i * 3 + 1] / r), floor(X[i * 3 + 2] / r));
      M.has(k) ? M.get(k).push([q, i]) : M.set(k, [[q, i]]);
    }
  });
  return (x, y, z) => {
    let best = null, d = r * r;
    for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) for (let c = -1; c < 2; c++)
      for (const [q, i] of M.get(at(floor(x / r) + a, floor(y / r) + b, floor(z / r) + c)) || []) {
        const { X } = list[q].C, e = (X[i * 3] - x) ** 2 + (X[i * 3 + 1] - y) ** 2 + (X[i * 3 + 2] - z) ** 2;
        if (e < d) {
          d = e;
          best = [list[q], i];
        }
      }
    return best && [...best, sqrt(d)];
  };
}

// ───── the whole of it: pieces cut, sewn, hung on a body, fallen
export function hang(o) {
  const t0 = Date.now(), stuff = { ...(typeof o.cloth === 'string' || !o.cloth ? CLOTH[o.cloth || 'wool'] : o.cloth), ...o.stuff };
  if (!stuff.bend) throw new Error('No such cloth: ' + o.cloth);
  const names = o.pieces.map(p => p.name), at = e => {
    const q = typeof e[0] === 'number' ? e[0] : names.indexOf(e[0]);
    if (q < 0 || !o.pieces[q]) throw new Error(`No piece called ${e[0]}. There are ${names.join(', ')}`);
    return [q, ...e.slice(1)];
  };
  const pieces = o.pieces.map(p => ({ ...p })), size = o.size || 1, levels = o.levels || 3;
  const G = {
    pieces, stuff, size, sew: (o.sew || []).map(([a, b]) => [at(a), at(b)]), belts: o.belts || [], ties: (o.ties || []).map(t => ({ len: t.len || 0, a: at(t.a), b: t.b && at(t.b), nail: t.nail })), others: (o.over || []).flat().map(g => ({ n: g.C.n, X: g.C.X, N: blunt(g.C), h: g.C.h, thick: g.stuff.thick * g.size })), over: (o.clear === undefined ? 0.004 : o.clear) * size,
    current: o.current || [0, 0, 0], down: V.mul(o.down || [0, -1, 0], o.gravity === undefined ? 1 : o.gravity), floor: o.floor, grow: o.grow === undefined ? 0.08 * size : o.grow, gap: (o.gap === undefined ? 0.002 : o.gap) * size, pucker: o.pucker === undefined ? 0.02 : o.pucker,
    steps: o.steps || [500, 700, 2600], calm: o.calm || 9, scraps: o.scraps,
  };
  for (const b of G.belts) {
    b.reach = b.reach || 0.45 * size;
    b.wide = b.wide || 0.03 * size;
  }
  const body = o.body && (o.body instanceof Group ? o.body : new Group([o.body]));
  G.flesh = body ? new Flesh(body, o.cell || 0.01 * size) : null;
  let len = 0;
  for (const p of pieces) for (let i = 0; i <= 4; i++) len = max(len, hypot(...V.sub([...p.flat(i / 4, 1), 0], [...p.flat(i / 4, 0), 0])));
  G.drop = o.drop || len;
  let C = null;
  for (let l = 0; l < levels; l++) {
    // which side is outside? The one that looks away from the body
    const D = new Weave(G, 2 ** l);
    let Y;
    if (!C) {
      Y = new Float64Array(D.n * 3);
      const cnt = new Uint8Array(D.n);
      for (const g of D.grids)
        for (let j = 0, i0 = g.at; j <= g.J; j++)
          for (let i = 0; i <= g.I; i++, i0++) {
            const v = D.own[i0];
            if (v < 0) continue;
            const u = i / g.I, w = j / g.J, p = g.p.at(u, w, ...g.p.flat(u, w));
            for (let c = 0; c < 3; c++) Y[v * 3 + c] += p[c];
            cnt[v]++;
          }
      for (let v = 0; v < D.n; v++) for (let c = 0; c < 3; c++) Y[v * 3 + c] /= cnt[v];
      if (body) {
        const N = new Float64Array(D.n * 3), sum = pieces.map(() => 0);
        facing(D.n, D.quads, Y, N);
        for (let v = 0; v < D.n; v += 3) {
          const p = [Y[v * 3], Y[v * 3 + 1], Y[v * 3 + 2]], e = 0.02 * size, d = body.d(...p);
          if (d > 100) continue;
          for (let c = 0; c < 3; c++) {
            const q = p.slice();
            q[c] += e;
            sum[D.gridOf[v]] += ((body.d(...q) - d) / e) * N[v * 3 + c];
          }
        }
        let any = false;
        pieces.forEach((p, i) => {
          if (sum[i] < 0 && p.out === undefined) any = p.turn = true;
        });
        if (any) D.threads();
      }
    } else Y = refine(C, D, C.X);
    D.kin();
    settle(G, D, Y, l, l === levels - 1, o.log !== false);
    C = D;
  }
  if (o.log !== false) console.log(`  ${o.name || 'cloth'}: ${C.n} points, ${C.area.toFixed(2)} m² of cloth, ${((Date.now() - t0) / 1000).toFixed(1)} s`);
  return new Garment(o, G, C, stuff, body);
}

// ───── the settled garment, and the mesh made of it
const RAYS = Array.from({ length: 18 }, (_, i) => {
  const u = (i + 0.5) / 18, r = sqrt(u), a = i * 2.399963;
  return [r * cos(a), sqrt(1 - u), r * sin(a)];
});
class Garment {
  constructor(o, G, C, stuff, body) {
    Object.assign(this, { o, G, C, stuff, body, size: G.size });
    this.nets = C.grids.map((_, q) => lattice(C, q, C.X));
    this.fields();
  }
  piece(name) {
    const q = typeof name === 'number' ? name : this.C.grids.findIndex(g => g.p.name === name);
    if (q < 0) throw new Error(`No piece called ${name}`);
    return q;
  }
  // where a point of the cloth lies and which way it faces
  at(name, u, v) {
    const q = this.piece(name), r = bent(this.nets[q], u, v, []), n = V.norm(V.cross(r.slice(3, 6), r.slice(6, 9)));
    return { p: r.slice(0, 3), n: this.C.grids[q].p.turn ? V.mul(n, -1) : n };
  }
  // what the painter wants to know at every point of the weave: metres to the nearest hem, seam and tear, how it bends, how much sky it sees
  fields() {
    const { C, G } = this, { n, h, flat } = C, F = (this.F = C.grids.map(g => ({ hem: new Float32Array((g.I + 1) * (g.J + 1)).fill(9), seam: new Float32Array((g.I + 1) * (g.J + 1)).fill(9), torn: new Float32Array((g.I + 1) * (g.J + 1)).fill(9), form: new Float32Array((g.I + 1) * (g.J + 1)), sky: new Float32Array((g.I + 1) * (g.J + 1)), under: new Float32Array((g.I + 1) * (g.J + 1)) })));
    // which of the rim's points are sewn
    const sewn = C.grids.map(g => new Uint8Array((g.I + 1) * (g.J + 1)));
    for (const s of C.seams) for (const [g, L] of [[s.ga, s.A], [s.gb, s.B]]) for (const [i, j] of L) {
      const q = C.grids.indexOf(g);
      sewn[q][j * g.S + i] = 1;
      if (!s.a[4] && !G.pieces[q].quiet) F[q].seam[j * g.S + i] = 0;
    }
    C.grids.forEach((g, q) => {
      const { I, J, S, p } = g, raw = p.raw || [];
      for (const side of SIDES)
        for (const [i, j] of rim(g, side, 0, side === 'left' || side === 'right' ? J : I)) {
          const o = j * S + i;
          if (C.own[g.at + o] < 0) continue;
          // the ends of a seam belong to the hem too, unless the whole side is sewn
          const next = side === 'left' || side === 'right' ? [(j ? j - 1 : 0) * S + i, min(j + 1, J) * S + i] : [j * S + max(i - 1, 0), j * S + min(i + 1, I)];
          if (sewn[q][o] && sewn[q][next[0]] && sewn[q][next[1]]) continue;
          F[q][raw === true || raw.includes(side) ? 'torn' : 'hem'][o] = 0;
        }
      if (p.gone)
        for (let j = 0; j <= J; j++)
          for (let i = 0; i <= I; i++) {
            const f = (a, b) => p.gone(a / I, b / J, ...p.flat(a / I, b / J)) > 0;
            if (f(i, j)) {
              F[q].torn[j * S + i] = 0;
              continue;
            }
            for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
              const i2 = i + a, j2 = j + b;
              if (i2 < 0 || j2 < 0 || i2 > I || j2 > J || !f(i2, j2)) continue;
              let lo = 0, hi = 1;
              for (let k = 0; k < 7; k++) f(i + (a * (lo + hi)) / 2, j + (b * (lo + hi)) / 2) ? (hi = (lo + hi) / 2) : (lo = (lo + hi) / 2);
              F[q].torn[j * S + i] = min(F[q].torn[j * S + i], lo * hypot(flat[(g.at + j * S + i) * 2] - flat[(g.at + j2 * S + i2) * 2], flat[(g.at + j * S + i) * 2 + 1] - flat[(g.at + j2 * S + i2) * 2 + 1]));
            }
          }
      // distances run through the weave, there and back
      const L = (a, b) => hypot(flat[(g.at + a) * 2] - flat[(g.at + b) * 2], flat[(g.at + a) * 2 + 1] - flat[(g.at + b) * 2 + 1]);
      for (const D of [F[q].hem, F[q].seam, F[q].torn])
        for (let r = 0; r < 4; r++)
          for (let z = 0; z < (I + 1) * (J + 1); z++) {
            const o = r & 1 ? (I + 1) * (J + 1) - 1 - z : z, i = o % S, j = (o / S) | 0;
            for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]]) {
              const i2 = i + a, j2 = j + b;
              if (i2 < 0 || j2 < 0 || i2 > I || j2 > J) continue;
              const w = D[j2 * S + i2];
              if (w < 0.12 * G.size && w < D[o]) D[o] = min(D[o], w + L(o, j2 * S + i2));
            }
          }
    });
    // how it bends: + on ridges seen from outside, metres⁻¹
    const { X, Nn: N, ea, eb } = C, lap = new Float64Array(n), deg = new Uint8Array(n);
    for (let e = 0; e < ea.length; e++) {
      const a = ea[e], b = eb[e], x = X[b * 3] - X[a * 3], y = X[b * 3 + 1] - X[a * 3 + 1], z = X[b * 3 + 2] - X[a * 3 + 2], l2 = x * x + y * y + z * z || 1e-9;
      lap[a] -= (x * N[a * 3] + y * N[a * 3 + 1] + z * N[a * 3 + 2]) / l2;
      lap[b] += (x * N[b * 3] + y * N[b * 3 + 1] + z * N[b * 3 + 2]) / l2;
      deg[a]++;
      deg[b]++;
    }
    let form = Float64Array.from(lap, (v, i) => v / (deg[i] || 1));
    for (let r = 0; r < 2; r++) {
      const s = new Float64Array(n), c = new Uint8Array(n);
      for (let e = 0; e < ea.length; e++) {
        s[ea[e]] += form[eb[e]];
        s[eb[e]] += form[ea[e]];
        c[ea[e]]++;
        c[eb[e]]++;
      }
      form = form.map((v, i) => v * 0.5 + (s[i] / (c[i] || 1)) * 0.5);
    }
    // sky: rays through a grid of small boxes that remember where cloth is, and into the body
    const a = h * 1.25, lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (let i = 0; i < n * 3; i++) {
      lo[i % 3] = min(lo[i % 3], X[i]);
      hi[i % 3] = max(hi[i % 3], X[i]);
    }
    const m = [0, 1, 2].map(c => ceil((hi[c] - lo[c]) / a) + 1), box = new Uint8Array(m[0] * m[1] * m[2]), key = (x, y, z) => {
      const i = floor((x - lo[0]) / a), j = floor((y - lo[1]) / a), k = floor((z - lo[2]) / a);
      return i < 0 || j < 0 || k < 0 || i >= m[0] || j >= m[1] || k >= m[2] ? -1 : (k * m[1] + j) * m[0] + i;
    };
    for (let i = 0; i < n; i++) box[key(X[i * 3], X[i * 3 + 1], X[i * 3 + 2])] = 1;
    const far = 0.3 * G.size, sky = (i, s) => {
      const nx = N[i * 3] * s, ny = N[i * 3 + 1] * s, nz = N[i * 3 + 2] * s, t = V.norm(V.cross([nx, ny, nz], abs(ny) < 0.9 ? [0, 1, 0] : [1, 0, 0])), b = V.cross([nx, ny, nz], t);
      let sum = 0;
      for (const D of RAYS) {
        const x = t[0] * D[0] + nx * D[1] + b[0] * D[2], y = t[1] * D[0] + ny * D[1] + b[1] * D[2], z = t[2] * D[0] + nz * D[1] + b[2] * D[2];
        let open = 1;
        for (let r = a * 1.9; r < far; r += a * (1 + r * 4)) {
          const px = X[i * 3] + x * r, py = X[i * 3 + 1] + y * r, pz = X[i * 3 + 2] + z * r, k = key(px, py, pz);
          if ((k >= 0 && box[k]) || (G.flesh && G.flesh.d(px, py, pz) < 0)) {
            open = (r / far) ** 0.8;
            break;
          }
        }
        sum += open;
      }
      return sum / RAYS.length;
    };
    const up = new Float32Array(n), down = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      up[i] = sky(i, 1);
      down[i] = sky(i, -1);
    }
    C.grids.forEach((g, q) => {
      for (let o = 0; o < (g.I + 1) * (g.J + 1); o++) {
        const v = C.own[g.at + o];
        F[q].form[o] = v < 0 ? 0 : form[v];
        F[q].sky[o] = v < 0 ? 0.7 : up[v];
        F[q].under[o] = v < 0 ? 0.4 : down[v];
      }
    });
  }
  // everything known about a point of the cloth, for the painter
  know(q, u, v, k) {
    const g = this.C.grids[q], { I, J, S } = g, a = clamp(u) * I, b = clamp(v) * J, i = min(floor(a), I - 1), j = min(floor(b), J - 1), x = a - i, y = b - j, o = j * S + i, w0 = (1 - x) * (1 - y), w1 = x * (1 - y), w2 = (1 - x) * y, w3 = x * y, F = this.F[q], f = this.C.flat, z = (g.at + o) * 2, mix = A => A[o] * w0 + A[o + 1] * w1 + A[o + S] * w2 + A[o + S + 1] * w3;
    k.u = u;
    k.v = v;
    k.s = f[z] * w0 + f[z + 2] * w1 + f[z + S * 2] * w2 + f[z + S * 2 + 2] * w3;
    k.t = f[z + 1] * w0 + f[z + 3] * w1 + f[z + S * 2 + 1] * w2 + f[z + S * 2 + 3] * w3;
    k.hem = mix(F.hem);
    k.seam = mix(F.seam);
    k.torn = mix(F.torn);
    // metres along the hem and along the seam: whichever of s and t runs beside them here
    k.along = abs(F.hem[o + 1] - F.hem[o]) * J > abs(F.hem[o + S] - F.hem[o]) * I ? k.t : k.s;
    k.run = abs(F.seam[o + 1] - F.seam[o]) * J > abs(F.seam[o + S] - F.seam[o]) * I ? k.t : k.s;
    if (k.all) {
      k.form = mix(F.form);
      k.sky = mix(k.inside ? F.under : F.sky);
      // how s and t run along u and v
      const e = I * ((f[z + 2] - f[z]) * (1 - y) + (f[z + S * 2 + 2] - f[z + S * 2]) * y), c = I * ((f[z + 3] - f[z + 1]) * (1 - y) + (f[z + S * 2 + 3] - f[z + S * 2 + 1]) * y), d = J * ((f[z + S * 2] - f[z]) * (1 - x) + (f[z + S * 2 + 2] - f[z + 2]) * x), l = J * ((f[z + S * 2 + 1] - f[z + 1]) * (1 - x) + (f[z + S * 2 + 3] - f[z + 3]) * x), D = e * l - c * d || 1e-9;
      k.us = l / D;
      k.vs = -c / D;
      k.ut = -d / D;
      k.vt = e / D;
    }
    return k;
  }
  mesh(o = {}) {
    const t0 = Date.now(), { C, G, nets, stuff } = this, { n, own } = C, pos = [], opt = [], idx = [], R = [], add = (q, u, v) => {
      bent(nets[q], u, v, R);
      pos.push(R[0], R[1], R[2]);
      opt.push([[q, u, v]]);
      return opt.length - 1;
    };
    for (let i = 0; i < n; i++) {
      const g = C.grids[C.gridOf[i]];
      add(C.gridOf[i], C.gi[i] / g.I, C.gj[i] / g.J);
    }
    const tag = [];
    C.seams.forEach((s, k) => {
      for (const [g, L] of [[s.ga, s.A], [s.gb, s.B]])
        L.forEach(([i, j], e) => {
          const q = C.grids.indexOf(g), v = own[g.at + j * g.S + i];
          if (v < 0) return;
          const u = i / g.I, w = j / g.J;
          if (!opt[v].some(p => p[0] === q && abs(p[1] - u) + abs(p[2] - w) < 1e-9)) opt[v].push([q, u, w]);
          tag[v] = (tag[v] && tag[v] !== k + 1) || e === 0 || e === L.length - 1 ? -1 : k + 1;
        });
    });
    // triangles, cut along the edge of what is gone
    C.grids.forEach((g, q) => {
      const { I, J, S, at, cell, p } = g, extra = new Map(), gone = p.gone && ((u, v) => p.gone(u, v, ...p.flat(u, v)) > 0), dead = gone && Uint8Array.from({ length: (I + 1) * (J + 1) }, (_, o) => (gone((o % S) / I, ((o / S) | 0) / J) ? 1 : 0));
      const point = (i, j) => {
        const k = j * S + i, v = own[at + k];
        if (v >= 0) return v;
        if (!extra.has(k)) extra.set(k, add(q, i / I, j / J));
        return extra.get(k);
      }, cuts = new Map(), slit = (a, b) => {
        // a is there, b is gone: [vertex, i, j]
        const key = a[0] * 1e7 + b[0];
        if (!cuts.has(key)) {
          let lo = 0, hi = 1;
          for (let k = 0; k < 10; k++) {
            const m = (lo + hi) / 2;
            if (gone(lerp(a[1], b[1], m) / I, lerp(a[2], b[2], m) / J)) hi = m;
            else lo = m;
          }
          lo = max(lo, 0.04);
          cuts.set(key, [add(q, lerp(a[1], b[1], lo) / I, lerp(a[2], b[2], lo) / J), lerp(a[1], b[1], lo), lerp(a[2], b[2], lo)]);
        }
        return cuts.get(key);
      }, put = (a, b, c) => {
        if (a[0] !== b[0] && b[0] !== c[0] && a[0] !== c[0]) p.turn ? idx.push(b[0], a[0], c[0]) : idx.push(a[0], b[0], c[0]);
      }, tri = (a, b, c) => {
        if (!gone) return put(a, b, c);
        const T = [a, b, c], D = T.map(t => dead[t[2] * S + t[1]]), m = D[0] + D[1] + D[2];
        if (m === 3) return;
        if (!m) return put(a, b, c);
        const k = D.indexOf(m === 1 ? 1 : 0), x = T[k], y = T[(k + 1) % 3], z = T[(k + 2) % 3];
        if (m === 2) put(x, slit(x, y), slit(x, z));
        else {
          const e = slit(y, x), f = slit(z, x);
          put(e, y, z);
          put(e, z, f);
        }
      };
      for (let j = 0; j < J; j++)
        for (let i = 0; i < I; i++) {
          if (!cell[j * I + i] && !(gone && dead[j * S + i] + dead[j * S + i + 1] + dead[j * S + S + i] + dead[j * S + S + i + 1] < 4)) continue;
          const a = [point(i, j), i, j], b = [point(i + 1, j), i + 1, j], c = [point(i + 1, j + 1), i + 1, j + 1], d = [point(i, j + 1), i, j + 1], L = (p, r) => (pos[p * 3] - pos[r * 3]) ** 2 + (pos[p * 3 + 1] - pos[r * 3 + 1]) ** 2 + (pos[p * 3 + 2] - pos[r * 3 + 2]) ** 2;
          if (L(a[0], c[0]) <= L(b[0], d[0])) tri(a, b, c), tri(a, c, d);
          else tri(a, b, d), tri(b, c, d);
        }
    });
    // slivers that the cut has left hanging on nothing
    if (G.pieces.some(p => p.gone) && !G.scraps) {
      const up = Int32Array.from(opt, (_, i) => i), root = i => {
        while (up[i] !== i) i = up[i] = up[up[i]];
        return i;
      }, size = new Map();
      for (let t = 0; t < idx.length; t += 3) for (const k of [1, 2]) up[root(idx[t])] = root(idx[t + k]);
      for (let t = 0; t < idx.length; t += 3) size.set(root(idx[t]), (size.get(root(idx[t])) || 0) + 1);
      const most = max(...size.values()), keep = [];
      for (let t = 0; t < idx.length; t += 3) if (size.get(root(idx[t])) > most * 0.02) keep.push(idx[t], idx[t + 1], idx[t + 2]);
      idx.length = 0;
      for (const v of keep) idx.push(v);
    }
    // fewer of them. Seams keep their line: their points go only into one another
    const hid = o.under ? this.hides([o.under].flat()) : null, spot = (P, T, t, w) => [0, 1, 2].map(c => P[T[t] * 3 + c] * w[0] + P[T[t + 1] * 3 + c] * w[1] + P[T[t + 2] * 3 + c] * w[2]);
    let shown = 1;
    if (hid) {
      let a = 0;
      for (let t = 0; t < idx.length; t += 12) if (!hid(spot(pos, idx, t, [0.33, 0.33, 0.34]))) a++;
      shown = clamp((a * 12) / idx.length, 0.15, 1);
    }
    const cost = (a, b) => (tag[a] === tag[b] ? (tag[a] === -1 ? 1e6 : 0) : tag[a] || tag[b] ? 1e6 : 0), lines = this.loose(o, idx, opt, pos), goal = max(60, (o.tris || 3000) / 2 - 40 - lines.many * 4) / shown, T0 = idx.length / 3, low = thin(pos, idx, goal, { stay: true, edge: o.edge || 0.16 * G.size, cost });
    // a flat triangle cuts the corner where the body is round: lift its points until it clears
    if (G.flesh) {
      const P = low.pos, clear = max(0.0015 * G.size, stuff.thick * G.size * 0.5 + 0.0008 * G.size);
      for (let r = 0; r < 5; r++) {
        const up = new Map(), T = low.idx, at = [0, 0, 0];
        for (let t = 0; t < T.length; t += 3)
          for (const w of [[0.5, 0.5, 0], [0, 0.5, 0.5], [0.5, 0, 0.5], [0.34, 0.33, 0.33]]) {
            for (let c = 0; c < 3; c++) at[c] = P[T[t] * 3 + c] * w[0] + P[T[t + 1] * 3 + c] * w[1] + P[T[t + 2] * 3 + c] * w[2];
            const d = clear - G.flesh.d(...at);
            if (d <= 0 || d > 0.03 * G.size) continue;
            const n = [G.flesh.nx, G.flesh.ny, G.flesh.nz];
            for (let k = 0; k < 3; k++) {
              if (!w[k]) continue;
              const v = T[t + k], u = up.get(v);
              if (!u || u[3] < d) up.set(v, [...n, d]);
            }
          }
        if (!up.size) break;
        for (const [v, [x, y, z, d]] of up) {
          P[v * 3] += x * d;
          P[v * 3 + 1] += y * d;
          P[v * 3 + 2] += z * d;
        }
      }
      for (const v of low.idx) for (let c = 0; c < 3; c++) pos[v * 3 + c] = P[v * 3 + c];
    }
    // and off the garments below it
    const below = [this.o.over || []].flat();
    if (below.length) {
      const P = low.pos, T = low.idx, h = max(...below.map(g => g.C.h)), near = finder(below, h * 1.6);
      for (let r = 0; r < 4; r++) {
        const up = new Map();
        for (let t = 0; t < T.length; t += 3) {
          const L = max(...[0, 1, 2].map(k => V.len(V.sub(spot(P, T, t, [+(k === 0), +(k === 1), +(k === 2)]), spot(P, T, t, [+(k === 2), +(k === 0), +(k === 1)]))))), m = clamp(ceil(L / (h * 1.5)), 1, 9);
          for (let a = 0; a <= m; a++) for (let b = 0; a + b <= m; b++) {
            const w = [a / m, b / m, 1 - (a + b) / m], x = spot(P, T, t, w), f = near(...x);
            if (!f) continue;
            const [g, i] = f, { X, Nb } = g.C, n = [Nb[i * 3], Nb[i * 3 + 1], Nb[i * 3 + 2]], d = (stuff.thick * G.size + g.stuff.thick * g.size) / 2 + 0.003 * G.size - V.dot(V.sub(x, [X[i * 3], X[i * 3 + 1], X[i * 3 + 2]]), n);
            if (d > 0 && d < 0.05 * G.size) for (let k = 0; k < 3; k++) if (w[k] > 0.12 && (up.get(T[t + k]) || [0, 0, 0, 0])[3] < d) up.set(T[t + k], [...n, d]);
          }
        }
        if (!up.size) break;
        for (const [v, [x, y, z, d]] of up) {
          P[v * 3] += x * d;
          P[v * 3 + 1] += y * d;
          P[v * 3 + 2] += z * d;
        }
      }
      for (const v of T) for (let c = 0; c < 3; c++) pos[v * 3 + c] = P[v * 3 + c];
    }
    if (hid) {
      const T = low.idx, keep = [];
      for (let t = 0; t < T.length; t += 3) if (![[1, 0, 0], [0, 1, 0], [0, 0, 1], [0.5, 0.5, 0], [0, 0.5, 0.5], [0.5, 0, 0.5], [0.33, 0.33, 0.34]].every(w => hid(spot(low.pos, T, t, w)))) keep.push(T[t], T[t + 1], T[t + 2]);
      low.idx = Uint32Array.from(keep);
    }
    const face = L => {
      const N = new Float64Array(pos.length);
      for (let t = 0; t < L.length; t += 3) {
        const q = [0, 1, 2].map(k => [pos[L[t + k] * 3], pos[L[t + k] * 3 + 1], pos[L[t + k] * 3 + 2]]), f = V.cross(V.sub(q[1], q[0]), V.sub(q[2], q[0]));
        for (let k = 0; k < 3; k++) for (let c = 0; c < 3; c++) N[L[t + k] * 3 + c] += f[c];
      }
      return N;
    }, N = face(low.idx);
    const out = [], seen = new Map(), thick = (o.thick || stuff.thick * G.size) / 2, flatOf = ([q, u, v]) => C.grids[q].p.flat(u, v);
    const vertex = (v, e, side, m) => {
      const key = (v * 16 + e) * 4 + side;
      if (!seen.has(key)) {
        seen.set(key, out.length);
        const [q, u, w] = opt[v][e], M = V.norm([N[v * 3], N[v * 3 + 1], N[v * 3 + 2]]), p = [pos[v * 3], pos[v * 3 + 1], pos[v * 3 + 2]];
        out.push({ p, n: M, u, v: w, q, side });
      }
      return seen.get(key);
    };
    // which of its places in the pattern a corner has in this triangle: those that lie closest together
    const pick = t => {
      let best = null, top = 1e9;
      for (let a = 0; a < opt[t[0]].length; a++)
        for (let b = 0; b < opt[t[1]].length; b++)
          for (let c = 0; c < opt[t[2]].length; c++) {
            const A = opt[t[0]][a], Q = opt[t[1]][b], E = opt[t[2]][c];
            if (A[0] !== Q[0] || Q[0] !== E[0]) continue;
            const x = flatOf(A), y = flatOf(Q), z = flatOf(E), l = hypot(x[0] - y[0], x[1] - y[1]) + hypot(y[0] - z[0], y[1] - z[1]) + hypot(z[0] - x[0], z[1] - x[1]);
            if (l < top) {
              top = l;
              best = [a, b, c];
            }
          }
      return best;
    };
    let lost = 0;
    const dress = (L, rims) => {
      const I = [], edges = new Map();
      for (let t = 0; t < L.length; t += 3) {
        const v = [L[t], L[t + 1], L[t + 2]], e = pick(v);
        if (!e) {
          lost++;
          continue;
        }
        const f = [0, 1, 2].map(k => vertex(v[k], e[k], 0)), b = [0, 1, 2].map(k => vertex(v[k], e[k], 1));
        I.push(...f, b[0], b[2], b[1]);
        for (let k = 0; k < 3; k++) {
          const p = v[k], q = v[(k + 1) % 3], key = min(p, q) * 1e7 + max(p, q);
          edges.set(key, edges.has(key) ? null : [p, q, e[k], e[(k + 1) % 3]]);
        }
      }
      if (rims) {
        const M = (out.M = new Map());
        out.rim = [...edges.values()].filter(Boolean);
        for (const E of edges.values()) {
          if (!E) continue;
          const [p, q] = E, d = [0, 1, 2].map(c => pos[q * 3 + c] - pos[p * 3 + c]), n = V.norm([N[p * 3] + N[q * 3], N[p * 3 + 1] + N[q * 3 + 1], N[p * 3 + 2] + N[q * 3 + 2]]), m = V.cross(d, n);
          for (const v of [p, q]) M.set(v, V.add(M.get(v) || [0, 0, 0], m));
        }
        for (const E of edges.values()) {
          if (!E) continue;
          const [p, q, a, b] = E, V4 = [[p, a, 2], [q, b, 2], [p, a, 3], [q, b, 3]].map(([v, e, s]) => {
            const i = vertex(v, e, s);
            out[i].n = V.norm(M.get(v));
            out[i].up = V.norm([N[v * 3], N[v * 3 + 1], N[v * 3 + 2]]);
            return i;
          });
          I.push(V4[0], V4[2], V4[3], V4[0], V4[3], V4[1]);
        }
      }
      return Uint32Array.from(I);
    };
    const cloth1 = dress(low.idx, true), tails = this.tails(lines, out, opt, pos), I1 = tails.length ? Uint32Array.from([...cloth1, ...tails]) : cloth1, I2 = o.tris2 === 0 ? null : dress(thin(low.pos, low.idx, (o.tris2 || (o.tris || 3000) / 4) / 2, { stay: true, cost }).idx, false);
    // the mesh as pack.mjs wants it
    const k = out.length, m = { pos: new Float32Array(k * 3), nrm: new Float32Array(k * 3), col: new Float32Array(k * 4), mat: new Float32Array(k * 4), lay: new Uint8Array(k), scl: new Float32Array(k), par: new Float32Array(k * 3), idx: I1 }, look = this.painter(o), K = { all: true }, t = {};
    if (I2) m.idx2 = I2;
    const bones = o.bones === undefined ? (this.body && this.body.list.some(s => s.bone !== undefined || s instanceof Group) ? this.pulls(o.melt) : null) : typeof o.bones === 'function' ? o.bones : () => (typeof o.bones === 'number' ? [[o.bones, 1]] : o.bones);
    if (bones) {
      m.bi = new Uint8Array(k * 4);
      m.bw = new Float32Array(k * 4);
    }
    out.forEach((v, i) => {
      const side = v.side, up = v.up || v.n, th = thick * (side > 1 ? 1 : 1), p = V.mad(v.p, up, side === 1 || side === 3 ? -th : th), n = side === 1 ? V.mul(v.n, -1) : v.n;
      m.pos.set(v.free ? v.p : p, i * 3);
      m.nrm.set(n, i * 3);
      m.par.set([v.u, v.v, v.q * 4 + side], i * 3);
      K.inside = side === 1 || side === 3;
      this.know(v.q, v.u, v.v, K);
      m.mat.set([clamp(K.sky * 1.15) * (K.inside && o.lining && o.lining.sky !== undefined ? o.lining.sky : 1), 0, 0, stuff.soft || 0], i * 4);
      t.metal = 0;
      look(t, v.q, v.u, v.v, side, p, n, 0.006 * G.size);
      if (v.c) {
        t.c = V.mul(v.c, 0.8 + 0.4 * hash(i >> 1, 3, 1, 8));
        t.rough = 0.92;
        t.metal = v.metal || 0;
      } else if (v.free) t.c = V.lerp(t.c, V.mul(t.c, 1.35), 0.5);
      m.col.set([...t.c.map(c => clamp(c)), clamp(t.rough, 0.04, 1)], i * 4);
      m.mat[i * 4 + 1] = clamp(t.metal || 0);
      m.mat[i * 4 + 2] = clamp(t.glow || 0);
      m.mat[i * 4 + 3] = clamp(t.soft === undefined ? stuff.soft || 0 : t.soft);
      m.lay[i] = t.lay;
      m.scl[i] = t.scl;
      if (bones) {
        const L = bones(v.p, v.u, v.v, C.grids[v.q].p.name, v.q).filter(b => b[1] > 0.004).sort((a, b) => b[1] - a[1]).slice(0, 4), s = L.reduce((a, b) => a + b[1], 0);
        if (!s) throw new Error('A point of the cloth that no bone moves at ' + v.p.map(x => x.toFixed(3)));
        L.forEach(([b, w], c) => {
          m.bi[i * 4 + c] = b;
          m.bw[i * 4 + c] = w / s;
        });
      }
    });
    m.ats = [
      (p, N, t, px, v, s, mesh) => {
        const P = mesh.par, a = P[v[0] * 3] * s[0] + P[v[1] * 3] * s[1] + P[v[2] * 3] * s[2], b = P[v[0] * 3 + 1] * s[0] + P[v[1] * 3 + 1] * s[1] + P[v[2] * 3 + 1] * s[2], c = round(P[v[0] * 3 + 2]), side = c & 3;
        t.metal = 0;
        look(t, c >> 2, a, b, side, p, N, px);
        t.edge = t.edge || 0;
        blend(t, p, N, v, s, mesh);
        const f = V.dot(t.n, N);
        if (f < 0.1) t.n = V.norm(V.mad(t.n, N, 0.12 - f));
      },
    ];
    if (tails.length) {
      // the threads carry the colour of their own corners
      m.src = new Uint8Array(I1.length / 3).fill(1, cloth1.length / 3);
      m.ats.push((p, N, t, px, v, s, mesh) => {
        const mix = i => mesh.col[v[0] * 4 + i] * s[0] + mesh.col[v[1] * 4 + i] * s[1] + mesh.col[v[2] * 4 + i] * s[2];
        t.p = p;
        t.n = N;
        t.c = [mix(0), mix(1), mix(2)];
        t.rough = mix(3);
        t.metal = mesh.mat[v[0] * 4 + 1];
        t.edge = t.form = t.h = 0;
        blend(t, p, N, v, s, mesh);
      });
    }
    if (o.log !== false) console.log(`  ${o.name || this.o.name || 'cloth'}: ${T0} → ${I1.length / 3} → ${I2 ? I2.length / 3 : 0} triangles, ${k} vertices${lost ? `, ${lost} lost at seams` : ''}, ${((Date.now() - t0) / 1000).toFixed(1)} s`);
    return m;
  }
  // is a place covered by garments worn above, well inside their edges?
  hides(list) {
    const z = this.G.size, near = finder(list, 0.05 * z), K = {}, inside = new Map(list.map(g => [g, new Int8Array(g.C.n)]));
    return p => {
      const f = near(...p);
      if (!f) return false;
      const [g, i] = f, L = inside.get(g);
      if (!L[i]) {
        const q = g.C.gridOf[i], G = g.C.grids[q];
        g.know(q, g.C.gi[i] / G.I, g.C.gj[i] / G.J, K);
        L[i] = min(K.hem, K.torn) > 0.045 * z ? 1 : -1;
      }
      return L[i] > 0;
    };
  }
  // loose threads at the tears, a fringe at the hems: narrow ribbons of eight triangles that hang from the rim
  // how many there will be, first: at most a third of all triangles go into them
  loose(o, idx, opt, pos) {
    const { G, C } = this, z = G.size, K = {}, rim = new Map(), fringe = o.fringe && { every: 0.012 * z, long: 0.07 * z, wide: 0.004 * z, ...o.fringe }, fray = o.fray === false ? null : { every: 0.06 * z, long: 0.07 * z, wide: 0.0018 * z, ...o.fray };
    const kind = (a, b) => {
      const A = opt[a][0], B = opt[b].find(e => e[0] === A[0]) || A, at = this.know(A[0], (A[1] + B[1]) / 2, (A[2] + B[2]) / 2, K), F = at.torn < 0.006 * z ? fray : at.hem < 0.012 * z ? fringe : null;
      return !F || (F.on && !F.on.includes(C.grids[A[0]].p.name)) ? null : F;
    };
    let many = 0;
    for (let t = 0; t < idx.length; t += 3) for (let k = 0; k < 3; k++) {
      const a = idx[t + k], b = idx[t + ((k + 1) % 3)], key = min(a, b) * 1e7 + max(a, b);
      rim.set(key, rim.has(key) ? null : [a, b, idx[t + ((k + 2) % 3)]]);
    }
    for (const e of rim.values()) {
      const F = e && kind(e[0], e[1]);
      if (!F) continue;
      const [a, b, c] = e.map(v => [pos[v * 3], pos[v * 3 + 1], pos[v * 3 + 2]]), d = V.sub(b, a), l = V.len(d), w = V.sub(a, c), out = V.norm(V.mad(w, d, -V.dot(w, d) / (l * l || 1)));
      if (F === fray || F.all || V.dot(out, V.norm(G.down)) > 0.35) many += l / F.every;
    }
    const thin = max(1, (many * 8) / ((o.tris || 3000) * 0.34));
    return { many: many / thin, thin, kind, fray, fringe, seed: (o.seed || 0) + 40 };
  }
  tails(o, out, opt, pos) {
    const { G } = this, z = G.size, I = [], { seed, fray, thin } = o;
    let id = 0;
    for (const [a, b, ea, eb] of out.rim) {
      const F = o.kind(a, b), A = opt[a][ea], B = opt[b][eb], torn = F === fray;
      if (!F) continue;
      const pa = [0, 1, 2].map(c => pos[a * 3 + c]), pb = [0, 1, 2].map(c => pos[b * 3 + c]), m = V.norm(V.add(out.M.get(a), out.M.get(b))), d = V.sub(pb, pa), L = V.len(d), dw = V.norm(G.down), many = L / F.every / thin;
      if (!F.all && !torn && V.dot(m, dw) < 0.35) continue;
      const n = floor(many) + (hash(id, 1, seed, 2) < many - floor(many) ? 1 : 0);
      for (let i = 0; i < n; i++) {
        id++;
        const r = q => hash(id, q, seed, 6), f = clamp((i + 0.5 + (r(1) - 0.5) * (torn ? 0.9 : 0.25)) / n), long = F.long * (torn ? 0.3 + 1.1 * r(2) ** 2 : 0.82 + 0.3 * r(2)), w = (F.wide / 2) * (0.7 + 0.6 * r(3)), p0 = V.mad(V.lerp(pa, pb, f), m, -0.002 * z);
        const go = (t, k) => {
          const p = V.add(p0, V.add(V.mul(m, long * 0.32 * smooth(0, 0.5, t) * (1 - 0.3 * t)), V.add(V.mul(dw, long * t * (torn ? 0.8 : 0.94)), V.mul(V.norm(d), long * (r(k) - 0.5) * (torn ? 0.7 : 0.16) * t)))), q = G.flesh ? G.flesh.d(...p) : 1;
          return q < 0.003 * z ? V.add(p, V.mul([G.flesh.nx, G.flesh.ny, G.flesh.nz], 0.003 * z - q)) : p;
        }, P = [p0, go(0.5, 4), go(1, 5)], side = V.norm(d), N = V.norm(V.cross(side, V.norm(V.add(m, dw)))), u = lerp(A[1], B[1], f), v = lerp(A[2], B[2], f);
        for (const s of [1, -1]) {
          const at = out.length, put = (p, q) => out.push({ p: V.mad(p, side, q), n: V.mul(N, s), u, v, q: A[0], side: 2, free: true, c: F.c, metal: F.metal });
          put(P[0], w);
          put(P[0], -w);
          put(P[1], w);
          put(P[1], -w);
          put(P[2], w * 0.5);
          put(P[2], -w * 0.5);
          for (const k of [0, 2]) s > 0 ? I.push(at + k, at + k + 1, at + k + 2, at + k + 1, at + k + 3, at + k + 2) : I.push(at + k, at + k + 2, at + k + 1, at + k + 1, at + k + 2, at + k + 3);
        }
      }
    }
    return I;
  }
  // ───── the painter: colour, wear, damp, seams and stitches at any point of the cloth
  painter(o) {
    const { C, G, stuff, nets } = this, z = G.size, R = [], K = { all: true }, K2 = {}, seed = o.seed || 0, D = (d, e) => (d === false || d === 0 ? null : { ...e, ...(d === true || d === undefined ? {} : d) });
    const outer = { c: o.c || stuff.c, rough: o.rough || stuff.rough }, inner = { ...outer, c: V.mul(outer.c, 0.8), ...o.lining }, hemW = (o.hem === undefined ? 0.017 : o.hem) * z, mm = 0.001 * z;
    const lines = o.stitch === false ? null : { c: V.lerp(outer.c, [0.75, 0.7, 0.6], 0.35), ...o.stitch }, wear = o.wear === undefined ? 0.5 : o.wear, damp = o.damp === undefined ? 0.5 : o.damp, slub = o.slub === undefined ? { plain: 1, twill: 0.7, none: 0 }[stuff.weave] || 0 : o.slub, art = [o.art || []].flat();
    // how high the sea and the ground have climbed. In metres of height, from the lowest point of the garment
    let low = 1e9;
    for (let i = 1; i < C.n * 3; i += 3) low = min(low, C.X[i]);
    const dirt = D(o.dirt, { c: [0.13, 0.115, 0.09], top: 0.45 * z, amount: 0.75, from: low }), salt = D(o.salt, { c: [0.56, 0.56, 0.5], at: [0.33 * z, 0.47 * z], amount: 0.5, from: low });
    const dash = (x, every, share) => {
      const f = x / every - floor(x / every);
      return smooth(0, 0.12, f) * smooth(share + 0.12, share, f);
    };
    // metres of relief at a point
    const high = (k, px) => {
      let h = 0;
      if (slub && px < 4 * mm) h += slub * 0.00016 * z * smooth(4 * mm, 2 * mm, px) * (noise((k.s * 11) / z, (k.t * 230) / z, 1, seed) + noise((k.s * 230) / z, (k.t * 11) / z, 2, seed));
      if (hemW && k.hem < hemW * 2.6) {
        h += 1.1 * mm * smooth(hemW + px * 0.6, hemW - px * 0.6, k.hem) + 0.8 * mm * noise((k.along * 60) / z, 3, seed) * smooth(hemW * 2.4, hemW * 0.8, k.hem);
        if (lines && k.hem < hemW) h -= 0.8 * mm * smooth(2.2 * mm, 0, abs(k.hem - hemW * 0.8)) * (0.55 + 0.45 * dash(k.along, 9 * mm, 0.6));
      }
      if (k.seam < 0.034 * z) {
        h += 1 * mm * noise((k.run * 46) / z, (k.seam * 22) / z, 5, seed) * smooth(0.034 * z, 0.004 * z, k.seam) - 1.9 * mm * smooth(3.4 * mm, 0, k.seam) + 0.7 * mm * smooth(12 * mm, 9 * mm, k.seam);
        if (lines) h -= 0.6 * mm * smooth(2 * mm, 0, abs(k.seam - 7 * mm)) * (0.55 + 0.45 * dash(k.run, 8 * mm, 0.6));
      }
      if (k.torn < 0.02 * z) h -= 0.7 * mm * smooth(0.02 * z, 0, k.torn) * (0.6 + 0.6 * noise((k.s * 260) / z, (k.t * 260) / z, 4, seed));
      for (const f of art) {
        const a = f(k, px, true);
        if (a && a.h) h += a.h * (a.a === undefined ? 1 : a.a);
      }
      return h;
    };
    const kn = (q, u, v, k, side, p) => {
      this.know(q, u, v, k);
      k.piece = C.grids[q].p.name;
      k.inside = side === 1 || side === 3;
      k.p = p;
      return k;
    };
    return (t, q, u, v, side, p, N, px) => {
      K.inside = side === 1 || side === 3;
      const k = kn(q, u, v, K, side, p), g = C.grids[q];
      bent(nets[q], u, v, R);
      const f = g.p.turn ? -1 : 1, s = side === 1 ? -f : f;
      const X = [R[3] * k.us + R[6] * k.vs, R[4] * k.us + R[7] * k.vs, R[5] * k.us + R[8] * k.vs], Y = [R[3] * k.ut + R[6] * k.vt, R[4] * k.ut + R[7] * k.vt, R[5] * k.ut + R[8] * k.vt];
      let n = side > 1 ? N : V.norm(V.mul(V.cross(R.slice(3, 6), R.slice(6, 9)), s));
      const e = max(px * 0.6, 0.0004), h0 = high(k, px), M = K.inside ? inner : outer;
      if (side < 2) {
        const hs = high(kn(q, u + k.us * e, v + k.vs * e, K2, side, p), px), ht = high(kn(q, u + k.ut * e, v + k.vt * e, K2, side, p), px);
        n = V.norm(V.mad(V.mad(n, V.norm(X), -(hs - h0) / e), V.norm(Y), -(ht - h0) / e));
      }
      k.n = t.n = n;
      k.px = px;
      t.p = p;
      t.h = h0;
      const bow = clamp(k.form * 0.022 * z * (side === 1 ? -1 : 1), -1, 1), y = p[1], wob = fbm((k.s * 6) / z, (k.t * 6) / z, 3.7 + q * 9.1, 3, seed + 11);
      t.form = bow;
      let c = M.c, rough = M.rough === undefined ? outer.rough : M.rough, m = (0.9 + 0.34 * wob) * (0.8 + 0.28 * clamp(k.sky * 1.3));
      if (slub) m *= 1 + 0.055 * slub * (noise((k.s * 7) / z, (k.t * 150) / z, 8, seed) + noise((k.s * 150) / z, (k.t * 7) / z, 9, seed));
      c = [c[0] * m, c[1] * m, c[2] * m];
      for (const f of art) {
        const a = f(k, px, false);
        if (!a) continue;
        const w = a.a === undefined ? 1 : a.a;
        if (a.c) c = V.lerp(c, a.c, w);
        if (a.rough !== undefined) rough = lerp(rough, a.rough, w);
        if (a.metal !== undefined) t.metal = lerp(t.metal || 0, a.metal, w);
      }
      // rubbed bright where it stands out, dark and wet where it lies deep
      const out = wear * smooth(0.12, 0.75, bow + 0.25 * wob), deep = damp * smooth(0.08, 0.7, -bow + 0.2 * wob);
      c = V.lerp(c, [min(c[0] * 1.45 + 0.02, 0.9), min(c[1] * 1.42 + 0.02, 0.9), min(c[2] * 1.38 + 0.02, 0.9)], out * 0.8);
      c = V.mul(c, 1 - 0.45 * deep);
      rough = clamp(rough - 0.22 * deep - 0.08 * out, 0.1, 1);
      if (hemW && k.hem < hemW * 1.2) c = V.mul(c, 1 - 0.22 * smooth(2.5 * mm, 0, abs(k.hem - hemW)) + 0.12 * smooth(4 * mm, 0, k.hem));
      if (k.seam < 0.02 * z) c = V.mul(c, 1 - 0.4 * smooth(3.5 * mm, 0, k.seam));
      if (lines && px < 5 * mm) {
        const a = k.hem < hemW ? smooth(1.6 * mm + px * 0.4, 0, abs(k.hem - hemW * 0.8)) * dash(k.along, 9 * mm, 0.6) : 0, b = k.seam < 0.02 * z ? smooth(1.5 * mm + px * 0.4, 0, abs(k.seam - 7 * mm)) * dash(k.run, 8 * mm, 0.6) : 0;
        c = V.lerp(c, lines.c, max(a, b) * 0.6);
      }
      if (k.torn < 0.03 * z) {
        const a = smooth(0.026 * z, 0, k.torn + 0.01 * z * noise((k.s * 90) / z, (k.t * 90) / z, 2, seed));
        c = V.lerp(c, [min(c[0] * 1.5 + 0.05, 0.85), min(c[1] * 1.46 + 0.05, 0.85), min(c[2] * 1.4 + 0.045, 0.85)], a * 0.55 * (0.6 + 0.5 * noise((k.s * 300) / z, (k.t * 300) / z, 6, seed)));
        rough = lerp(rough, 0.97, a);
      }
      if (dirt) {
        const w = dirt.amount * smooth(dirt.top, dirt.top * 0.05, y - dirt.from + 0.3 * z * wob) * (0.75 + 0.25 * noise((k.s * 40) / z, (k.t * 40) / z, 1, seed));
        c = V.lerp(c, V.mul(dirt.c, 0.8 + 0.6 * (wob + 0.5)), clamp(w));
        rough = lerp(rough, 0.92, clamp(w * 0.8));
      }
      if (salt)
        for (const a of [salt.at].flat()) {
          // it dries in lines: sharp above, fading below
          const d = y - salt.from - a + 0.11 * z * fbm((k.s * 4) / z, (k.t * 2) / z, a * 9, 3, seed + 5), l = smooth(0.004 * z, -0.002 * z, d) * smooth(-0.05 * z, -0.002 * z, d) ** 2, w = salt.amount * l * (0.45 + 0.55 * noise((k.s * 9) / z, (k.t * 9) / z, 7, seed)) * (0.75 + 0.5 * noise((k.s * 70) / z, (k.t * 70) / z, 9, seed));
          c = V.lerp(c, salt.c, clamp(w));
          rough = lerp(rough, 0.95, clamp(w));
        }
      t.c = c;
      t.rough = rough;
      t.metal = t.metal || 0;
      t.lay = K.inside && inner.lay !== undefined ? inner.lay : o.lay === undefined ? stuff.lay : o.lay;
      t.scl = o.scl || stuff.scl;
      t.soft = o.soft;
      t.glow = 0;
      if (o.look) o.look(t, k);
    };
  }
  // ───── what moves it: the shapes of the body nearest to it, their pull spread along the cloth
  pulls(melt) {
    const { C, body } = this, { n, X } = C, W = new Array(n), r = (melt === undefined ? 0.07 : melt) * this.size;
    const boneAt = p => {
      const L = body.who(...p), W = new Map();
      for (const [s, w] of L) {
        if (s.bone === undefined) continue;
        const B = Array.isArray(s.bone) ? s.bone : [[s.bone, 0]];
        if (B.length === 1) {
          W.set(B[0][0], (W.get(B[0][0]) || 0) + w);
          continue;
        }
        const t = s.along(...p), up = B[0][1] <= B[B.length - 1][1] ? B : B.slice().reverse();
        let i = 0;
        while (i < up.length - 2 && t > up[i + 1][1]) i++;
        const u = clamp((t - up[i][1]) / (up[i + 1][1] - up[i][1] || 1));
        W.set(up[i][0], (W.get(up[i][0]) || 0) + w * (1 - u));
        W.set(up[i + 1][0], (W.get(up[i + 1][0]) || 0) + w * u);
      }
      return W;
    };
    // asked at every third point, for asking is slow; the ones between lean on them
    const asked = new Uint8Array(n);
    for (let i = 0; i < n; i++)
      if ((C.gi[i] % 3 === 0 && C.gj[i] % 3 === 0) || C.near.has(i)) {
        if (C.near.has(i) && (C.gi[i] + C.gj[i]) % 2) continue;
        const w = boneAt([X[i * 3], X[i * 3 + 1], X[i * 3 + 2]]);
        if (w.size) {
          W[i] = w;
          asked[i] = 1;
        }
      }
    const rounds = clamp(round((r / C.h) ** 2 * 0.8), 6, 60);
    let now = W;
    for (let k = 0; k < rounds; k++) {
      const next = new Array(n);
      for (let i = 0; i < n; i++) {
        const m = new Map();
        let s = 0;
        const eat = (w, q) => {
          if (!w) return;
          s += q;
          for (const [b, x] of w) m.set(b, (m.get(b) || 0) + x * q);
        };
        eat(now[i], 1);
        for (let e = C.deg[i]; e < C.deg[i + 1]; e++) eat(now[C.adj[e]], 0.6);
        if (s) {
          for (const [b, x] of m) x / s < 0.002 ? m.delete(b) : m.set(b, x / s);
          next[i] = m;
        }
      }
      now = next;
    }
    return (p, u, v, name, q) => {
      const g = C.grids[q], o = own4(C, g, u, v);
      return [...(now[o] || boneAt(p))];
    };
  }
}
const own4 = (C, g, u, v) => {
  const i = round(clamp(u) * g.I), j = round(clamp(v) * g.J);
  let o = C.own[g.at + j * g.S + i];
  for (let r = 1; o < 0 && r < 6; r++) for (let b = -r; b <= r && o < 0; b++) for (let a = -r; a <= r && o < 0; a++) if (i + a >= 0 && j + b >= 0 && i + a <= g.I && j + b <= g.J) o = C.own[g.at + (j + b) * g.S + i + a];
  return o;
};

// ───── patterns
// a point on a line through points, a metres along it, going straight on past its ends → [place, direction]
function along(P, a) {
  let i = 0, l = 0;
  for (; i < P.length - 1; i++) {
    l = V.len(V.sub(P[i + 1], P[i]));
    if (a <= l || i === P.length - 2) break;
    a -= l;
  }
  const d = V.norm(V.sub(P[i + 1], P[i]));
  return [V.mad(P[i], d, a), d];
}
const upTo = (d, up = [0, 1, 0]) => {
  const u = V.sub(up, V.mul(d, V.dot(up, d)));
  return V.len(u) > 0.05 ? V.norm(u) : V.norm(V.sub([0, 0, 1], V.mul(d, d[2])));
};
// a robe: front, back and sleeves cut straight, as habits are, and tied with a rope
//   neck [x, y, z], shoulders, elbows, wrists [left, right] as points of the body · waist the height of the belt (leave it out for none) · hem height of its foot
//   wide of a panel at the chest, flare at the hem · sleeves { wide girth at the cuff, long } or false · belt { pipes, deep, blouse } · neckline how far it dips in front
export function robe(o) {
  const z = o.size || 1, h = (o.fine || 0.0125 * z) * 4, [nx, ny, nz] = o.neck, [L, R] = o.shoulders, arms = [[L, ...(o.elbows ? [o.elbows[0], o.wrists[0]] : [])], [R, ...(o.elbows ? [o.elbows[1], o.wrists[1]] : [])]], foot = o.hem === undefined ? 0.02 * z : o.hem;
  const wide = o.wide || 0.72 * z, flare = o.flare || wide * 1.75, arm = o.armhole || 0.28 * z, neck = o.neckWide || 0.2 * z, dip = o.neckline === undefined ? 0.07 * z : o.neckline, belt = o.belt === false || o.waist === undefined ? null : { blouse: 0.05 * z, deep: 0.024 * z, wide: 0.026 * z, ...o.belt };
  const tb = belt ? ny - o.waist + 0.04 * z + belt.blouse : 0, long = o.long || (belt ? tb + o.waist - foot : ny - foot + 0.03 * z);
  const nu = 2 * max(4, round(((wide + flare) / 2) / h / 2)), ra = max(3, round(arm / h)), rb = belt ? ra + max(2, round((tb - arm) / h)) : ra, nv = rb + max(4, round((long - (belt ? tb : arm)) / h)), ni = clamp(round(nu / 2 - (neck / 2 / wide) * nu * 1.15), 1, nu / 2 - 1), half = belt ? belt.wide / 2 / h / 4 : 0;
  // metres from the middle of a panel, for each of its columns: at the top the neck has its own
  const col = (u, w, v) => {
    const a = abs(u - 0.5) * 2, k = (nu / 2 - ni) / (nu / 2), top = a < k ? (a / k) * (neck / wide) : lerp(neck / wide, 1, (a - k) / (1 - k));
    return Math.sign(u - 0.5) * lerp(top, a, smooth(0, 0.4, v)) * (w / 2);
  }, row = v => {
    const j = v * nv;
    return j < ra ? (j / ra) * arm : j < rb ? lerp(arm, tb, (j - ra) / (rb - ra)) : lerp(belt ? tb : arm, long, (j - rb) / (nv - rb));
  }, across = t => lerp(wide, flare, clamp((t - arm) / (long - arm)));
  // under the belt the cloth goes round in pipes, shared out evenly, as whoever ties it would do
  const tied = belt && [1, -1].map(side => {
    const line = side > 0 ? waist(o, [nx, o.waist, nz], -PI / 2, PI / 2, 48, 0.005 * z) : waist(o, [nx, o.waist, nz], PI * 1.5, PI / 2, 48, 0.005 * z), run = [0], pipes = belt.pipes ? round(belt.pipes / 2) : nu / 2;
    for (let i = 0; i < 48; i++) run.push(run[i] + V.len(V.sub(line[i + 1], line[i])));
    return u => {
      const e = u + 0.35 / nu * noise(u * pipes * 1.3, side * 5, 1, o.seed || 1) * (1 - (2 * u - 1) ** 6), a = clamp(e) * run[48];
      let i = 0;
      while (i < 47 && run[i + 1] < a) i++;
      const p = V.lerp(line[i], line[i + 1], (a - run[i]) / (run[i + 1] - run[i] || 1)), d = V.sub(line[i + 1], line[i]), n = V.mul(V.norm([-d[2], 0, d[0]]), side), k = 0.6 + 0.8 * hash(floor(u * pipes), side, o.seed || 1, 4);
      return { p, n, r: belt.deep * k * (0.5 - 0.5 * cos(TAU * u * pipes)) };
    };
  });
  const panel = side => ({
    name: side > 0 ? 'front' : 'back', nu, nv, hem: 1,
    flat: (u, v) => {
      const t = row(v), s = col(u, across(t), v), n = neck / 2;
      return [s, t + (side > 0 ? dip : dip * 0.3) * max(0, 1 - (s / n) ** 2) * (1 - v) ** 3 + (o.train || 0) * (side < 0 ? 1 : 0) * smooth(0.5, 1, v) * (1 - (2 * u - 1) ** 2)];
    },
    at: (u, v) => {
      const t = row(v), w = across(t), s = col(u, w, v), a = abs(s), q = a / (w / 2), P = s >= 0 ? arms[0] : arms[1], line = [[nx, ny, nz], ...P], [c, d] = along(line, abs(col(u, wide, 0))), up = upTo(d), rr = arm / PI;
      const pipe = (1 - cos((s / (0.115 * z)) * TAU + 1.4 * sin((s * 9) / z + side))) * 0.012 * z;
      const bag = [nx + s * 0.9, c[1] + 0.05 * z - t, nz + side * (0.17 * z * smooth(0, 0.16 * z, t) * sqrt(max(0, 1 - q * q * 0.98)) + (belt ? 0 : pipe * smooth(arm * 0.7, arm * 1.8, t)))];
      // round the arm
      const th = PI * min(t / arm, 1), rim = V.add(V.mad(c, up, cos(th) * rr), [0, -max(0, t - arm), side * sin(th) * rr]), free = V.lerp(bag, rim, smooth(0.45, 1, q));
      if (!belt) return free;
      const g = tied[side > 0 ? 0 : 1](u);
      if (t >= tb) return V.add(V.mad(g.p, g.n, g.r + (t - tb) * 0.24), [0, tb - t, 0]);
      const f = smooth(arm * 0.6, tb, t), top = V.mad(g.p, g.n, g.r + 0.16 * z * sin(PI * min(f, 1)) * 0.6);
      top[1] = lerp(free[1], g.p[1], f);
      return V.lerp(free, top, f);
    },
    pin: belt ? (u, v) => {
      if (abs(v * nv - rb) > half + 1e-6) return null;
      const g = tied[side > 0 ? 0 : 1](u);
      return V.add(V.mad(g.p, g.n, g.r), [0, (rb - v * nv) * h, 0]);
    } : undefined,
    gone: o.torn && torn(long, { w: flare, ...o.torn, seed: ((o.torn.seed || 1) * 2 + side) | 0 }),
    ...(side > 0 ? o.front : o.back),
  });
  const pieces = [panel(1), panel(-1)], sew = [[['front', 'top', 0, ni], ['back', 'top', 0, ni]], [['front', 'top', nu - ni, nu], ['back', 'top', nu - ni, nu]], [['front', 'left', ra, nv], ['back', 'left', ra, nv]], [['front', 'right', ra, nv], ['back', 'right', ra, nv]]];
  if (o.sleeves !== false && o.elbows) {
    const S = { wide: 0.85 * z, long: null, ...o.sleeves };
    arms.forEach((P, q) => {
      const from = wide / 2 - V.len(V.sub(P[0], o.neck)), reach = V.len(V.sub(P[1], P[0])) + V.len(V.sub(P[2], P[1])), len = S.long || reach - from + 0.08 * z, ns = 2 * ra, nl = max(3, round(len / h)), name = q ? 'sleeveR' : 'sleeveL', edge = q ? 'left' : 'right';
      const girth = v => lerp(2 * arm, S.wide, v ** 1.3);
      pieces.push({
        name, nu: ns, nv: nl, hem: 1,
        flat: (u, v) => [(u - 0.5) * girth(v), v * len],
        at: (u, v) => {
          const [c, d] = along(P, from + min(v * len, (reach - from + 0.05 * z) * v)), up = upTo(d), out = V.cross(d, up), r = girth(v) / TAU, a = (u - 0.5) * TAU, m = V.mad(c, up, -max(0, r - 0.09 * z)), f = q ? -1 : 1;
          return V.mad(V.mad(m, up, cos(a) * r), out, (out[2] * f > 0 ? 1 : -1) * f * sin(a) * r);
        },
        gone: S.torn && torn(len, { w: S.wide, seed: q + 3, ...S.torn }),
      });
      sew.push([[name, 'left', 0, nl], [name, 'right', 0, nl]], [[name, 'top', 0, ra], ['back', edge, ra, 0]], [[name, 'top', ra, ns], ['front', edge, 0, ra]]);
    });
  }
  // the neck may shift on the shoulders by a finger's breadth, no more: whoever wears it would pull it straight
  const flesh = solid(o.body), held = o.slip || !flesh ? [] : [ni, nu - ni].map(i => {
    const x = nx + (i > nu / 2 ? 1 : -1) * neck * 0.54;
    return { a: ['front', i / nu, 0], nail: [x, ny + 0.5 * z - meets(flesh, null, [x, ny + 0.5 * z, nz], [0, -1, 0]) + 0.004 * z, nz], len: 0.016 * z };
  });
  return hang({ name: 'robe', cloth: 'wool', ...o, pieces: [...pieces, ...(o.pieces || [])], sew: [...sew, ...(o.sew || [])], ties: [...held, ...(o.ties || [])] });
}

// how far it is from p along d to the first thing met, body or cloth (metres, 9 if nothing)
export function meets(body, over, p, d, skip) {
  let best = 9;
  if (body) for (let t = 0, k = 0; t < 6 && k < 200; k++) {
    const q = body.d(p[0] + d[0] * t, p[1] + d[1] * t, p[2] + d[2] * t);
    if (q < 0.001) {
      best = t;
      break;
    }
    t += max(q * 0.8, 0.001);
  }
  for (const g of [over || []].flat()) {
    const { X, n, h, gridOf } = g.C, r2 = (h * 1.3) ** 2, no = skip && g.C.grids.map(q => skip.test(q.p.name));
    for (let i = 0; i < n; i++) {
      if (no && no[gridOf[i]]) continue;
      const x = X[i * 3] - p[0], y = X[i * 3 + 1] - p[1], z = X[i * 3 + 2] - p[2], t = x * d[0] + y * d[1] + z * d[2];
      if (t > 0 && t < best && x * x + y * y + z * z - t * t < r2) best = t;
    }
  }
  return best;
}
const solid = b => b && (b instanceof Group ? b : new Group([b]));
// the line a cord takes round a dressed body at height y: points for rope() in sdf.mjs. r: the cord's radius. c: the middle [x, z]
export function girdle(o, y, r = 0.01, c = [0, 0], n = 40) {
  // the body from the inside out, so that arms beside it do not count, and neither do sleeves
  const far = o.reach || 0.32 * (o.size || 1), L = waist({ body: o.body, size: o.size }, [c[0], y, c[1]], 0, TAU, n, 0.001).slice(0, n).map(p => (o.body ? min(hypot(p[0] - c[0], p[2] - c[1]), far) : 0.02));
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU, d = [sin(a), 0, cos(a)];
    for (const u of [-0.4, 0, 0.4]) L[i] = max(L[i], far - meets(null, o.over, [c[0] + d[0] * far, y + u * r, c[1] + d[2] * far], V.mul(d, -1), /^(sleeve|hood)/));
  }
  // a taut cord spans the hollows between folds
  for (let k = 0; k < 12; k++) for (let i = 0; i < n; i++) L[i] = max(L[i], (L[(i + 1) % n] + L[(i + n - 1) % n]) / 2 - 0.0004);
  const P = L.map((q, i) => [c[0] + sin((i / n) * TAU) * (q + r * 0.55), y, c[1] + cos((i / n) * TAU) * (q + r * 0.55)]);
  return [...P, P[0]];
}
// a rope belt, tied: its turns, a knot, two ends that hang down over the cloth. Shapes for a Group of its own, or among the body's
//   r its thickness (radius) · turns · side where the knot sits, radians from the front · ends how long they hang, metres · paint, bone as in sdf.mjs
export function cords(o, y, r = 0.011, { turns = 2, side = 0.12, ends = [0.62, 0.5], c = [0, 0], paint, bone } = {}) {
  const z = o.size || 1, body = solid(o.body), e = { k: r * 0.15, paint, bone }, all = [], n = [sin(side), 0, cos(side)], t = [n[2], 0, -n[0]];
  let k = null;
  for (let i = 0; i < turns; i++) {
    const L = girdle(o, y - (i - (turns - 1) / 2) * r * 1.8, r, c, 48);
    all.push(rope(L, r, { ...e, n: 96 }));
    const f = max(...L.map(p => (abs((p[0] - c[0]) * t[0] + (p[2] - c[1]) * t[2]) < 0.03 * z ? (p[0] - c[0]) * n[0] + (p[2] - c[1]) * n[2] : 0)));
    k = max(k || 0, f);
  }
  const on = (a, b, h) => [c[0] + t[0] * a + n[0] * (k + b), y + h, c[1] + t[2] * a + n[2] * (k + b)];
  // the knot: over the turns, down behind them, and out between
  all.push(rope([on(-r * 1.5, r * 0.2, -r * 3), on(-r * 1.7, r * 1.9, 0), on(-r * 0.2, r * 1.9, r * 2.7), on(r * 1.7, r * 1.7, r * 0.6), on(r * 1.2, r * 1.5, -r * 2.6), on(-r * 0.6, r * 2.3, -r * 1.4), on(-r * 1.1, r * 2.4, r * 1.2)], r, { ...e, n: 36 }));
  ends.forEach((l, q) => {
    const x = (q ? -1 : 1) * r * 1.25, P = [on(x * 0.3, r * 1.6, -r * 1.6)];
    let f = k + r * 0.7;
    for (let d = r * 5; d < l; d += 0.03 * z) {
      const a = x * (1 + d * 1.6 / z), p = [c[0] + t[0] * a + n[0] * (k + 0.4 * z), y - d, c[1] + t[2] * a + n[2] * (k + 0.4 * z)];
      f = max(f, k + 0.4 * z - meets(body, o.over, p, [-n[0], 0, -n[2]]) + r * 0.9);
      P.push([c[0] + t[0] * a + n[0] * f, y - d, c[1] + t[2] * a + n[2] * f]);
    }
    const w = P[P.length - 1], d = V.norm(V.sub(w, P[P.length - 2] || k));
    all.push(rope(P, r, { ...e, n: P.length * 4 }), ball(w, r * 1.75, e), rope([w, V.mad(w, d, r * 7)], [r * 1.1, r * 1.8], { ...e, n: 4 }));
  });
  return all;
}
// the way of a stole: up the front, round the neck, down the front again, just clear of all that is worn below it
//   neck [x, y, z] · x how far each half hangs from the middle · foot height of its two ends, a number or [left, right]
export function stolePath(o) {
  const z = o.size || 1, body = solid(o.body), [nx, ny, nz] = o.neck, x = o.x || 0.09 * z, out = 0.012 * z, half = s => {
    const L = [], y0 = Array.isArray(o.foot) ? o.foot[s > 0 ? 0 : 1] : o.foot || 0.5 * z;
    for (let y = y0; y < ny - 0.06 * z; y += 0.05 * z) {
      let f = 0;
      for (const e of [-0.58, -0.3, 0, 0.3, 0.58]) f = max(f, 2 * z - meets(body, o.over, [nx + s * x + e * (o.wide || 0.12 * z), y, nz + 2 * z], [0, 0, -1]));
      L.push([nx + s * x, y, nz + f + out]);
    }
    for (let k = 0; k < 6; k++) for (let i = 0; i < L.length; i++) L[i][2] = max(L[i][2], ((L[i - 1] || L[i])[2] + (L[i + 1] || L[i])[2]) / 2);
    const w = min(x, 0.085 * z) * s;
    for (const q of [0.035, -0.02]) L.push([nx + w, ny + 1 - meets(body, o.over, [nx + w, ny + 1, nz + q * z], [0, -1, 0]) + out, nz + q * z]);
    return L;
  }, back = [nx, ny + 0.015 * z, nz - 2 * z + meets(body, o.over, [nx, ny + 0.015 * z, nz - 2 * z], [0, 0, 1]) - out];
  return [...half(1), back, ...half(-1).reverse()];
}
// what is missing from a piece of cloth w × l metres that has been out in it. long: how far up tears climb from the hem, wide: a strip between two tears,
// holes: how many to the square metre, size: of a hole. ends: true leaves strips of unlike length. → gone(u, v, s, t), s and t in metres, t from the top
export function torn(l, o = {}) {
  const { long = 0.35, wide = 0.09, gap = 0.016, holes = 0, size = 0.035, seed = 1, sides = 0 } = o, R = (k, n) => hash(k, n, seed, 77);
  return (u, v, s, t) => {
    const wob = 0.012 * noise(s * 14, t * 14, 3, seed) + 0.005 * noise(s * 47, t * 47, 5, seed), x = s + wob * 0.8 + 0.02 * noise(t * 5, 1, 9, seed), k = floor(x / wide + 0.5);
    let g = -1;
    if (long > 0) {
      // the tears: narrow at the top, open at the hem
      for (const q of [k - 1, k, k + 1]) {
        const c = (q + (R(q, 1) - 0.5) * 0.5) * wide, top = l - long * (0.15 + 0.85 * R(q, 2) ** 1.6), w = gap * (0.55 + R(q, 3)) * clamp((t - top) / (l - top + 1e-6)) ** 0.6;
        if (t > top) g = max(g, w - abs(x - c));
      }
      const e = floor(x / wide), f = x / wide - e, end = l - long * 0.55 * R(e, 5) ** 1.4 - long * 0.16 * abs(f - 0.2 - 0.6 * R(e, 6)) - 0.004;
      g = max(g, t + wob - end);
    }
    if (sides) g = max(g, sides * (0.4 + 0.6 * noise(t * 9, u > 0.5 ? 3 : 8, 1, seed)) - min(u, 1 - u) * o.w);
    if (holes > 0) {
      const c = 1 / sqrt(holes), i = floor(s / c), j = floor(t / c);
      for (let a = -1; a < 2; a++)
        for (let b = -1; b < 2; b++) {
          const X = i + a, Y = j + b, r = size * (0.35 + 0.65 * hash(X, Y, seed, 5)) * (hash(X, Y, seed, 6) < 0.75 ? 1 : 0), dx = s - (X + 0.15 + 0.7 * hash(X, Y, seed, 7)) * c, dy = (t - (Y + 0.15 + 0.7 * hash(X, Y, seed, 8)) * c) * 0.75;
          if (r > 0) g = max(g, r - hypot(dx, dy) + wob * 1.4);
        }
    }
    return g;
  };
}
// the line a belt takes round the body at a height: n points, `out` metres off it, from angle a0 to a1 (0 in front, + to its left)
function waist(o, c, a0, a1, n, out, up = 0) {
  const body = o.body && (o.body instanceof Group ? o.body : new Group([o.body])), L = [];
  for (let i = 0; i <= n; i++) {
    const a = lerp(a0, a1, i / n), d = [sin(a), 0, cos(a)];
    let r = o.reach || 0.6 * (o.size || 1);
    if (o.radius) r = typeof o.radius === 'function' ? o.radius(a) : hypot(sin(a) * o.radius[0], cos(a) * o.radius[1]) || o.radius;
    else if (body) {
      // from the inside to the first way out, so that a hand beside the hip does not count
      const at = r => body.d(c[0] + d[0] * r, c[1] + up, c[2] + d[2] * r) - out;
      if (at(0) < 0) for (r = 0; at(r) < -0.0005 && r < 9; ) r += max(-at(r) * 0.7, 0.0008);
      else for (let k = 0; k < 60 && at(r) > 0.0008 && r > 0.02; k++) r -= at(r) * 0.8;
    }
    L.push([c[0] + d[0] * r, c[1] + up, c[2] + d[2] * r]);
  }
  return L;
}
// a skirt, an apron, one half of a loincloth: cloth gathered or pleated into a belt line
//   at the middle of the belt [x, y, z] · from, to the angles it covers (all round) · long · full how much more cloth than belt · flare how much wider at the hem
//   pipes how many folds · pleat true: flat knife pleats, all lying one way, instead of round pipes
export function skirt(o) {
  const z = o.size || 1, h = (o.fine || 0.0125 * z) * 4, from = o.from === undefined ? -PI : o.from, to = o.to === undefined ? PI : o.to, closed = to - from > TAU - 0.01, long = o.long || 0.8 * z, full = o.full || 2, flare = o.flare || 1.15;
  const line = waist(o, o.at, from, to, 96, (o.gap || 0.006) * z), run = [0];
  for (let i = 0; i < 96; i++) run.push(run[i] + V.len(V.sub(line[i + 1], line[i])));
  const girth = run[96], w = girth * full, pipes = o.pipes || max(2, round(w / (o.pleat ? 0.13 : 0.1) / z)), per = o.pleat ? 3 : 2, seed = o.seed || 1;
  const on = a => {
    a = clamp(a, 0, girth);
    let i = 0;
    while (i < 95 && run[i + 1] < a) i++;
    const f = (a - run[i]) / (run[i + 1] - run[i] || 1), p = V.lerp(line[i], line[i + 1], f), d = V.sub(line[i + 1], line[i]);
    return [p, V.norm([-d[2], 0, d[0]])]; // outward
  };
  // pipes of unlike width; each is a wave as deep as its share of cloth needs
  const W = Array.from({ length: pipes }, (_, i) => (full > 1.05 ? 1 + (o.uneven === undefined ? 0.7 : o.uneven) * (hash(i, seed, 3, 9) - 0.5) : 1)), sum = W.reduce((a, b) => a + b, 0), at = [0];
  W.forEach((x, i) => at.push(at[i] + x / sum));
  const wave = (lam, ratio) => {
    // the depth of a cosine wave `lam` long whose line is ratio × lam
    let lo = 0, hi = lam * ratio;
    const len = A => {
      let s = 0;
      for (let i = 0; i < 24; i++) s += hypot(lam / 24, (A / 2) * (cos((TAU * (i + 1)) / 24) - cos((TAU * i) / 24)));
      return s;
    };
    for (let k = 0; k < 24; k++) len((lo + hi) / 2) < lam * ratio ? (lo = (lo + hi) / 2) : (hi = (lo + hi) / 2);
    return lo;
  };
  const deep = W.map(x => wave((x / sum) * girth, full)), thick = 0.004 * z;
  const top = u => {
    const i = min(floor(u * pipes), pipes - 1), f = u * pipes - i, lam = (at[i + 1] - at[i]) * girth, a0 = at[i] * girth;
    if (o.pleat) {
      // out, back under, out again
      const x = [0, 1 + (full - 1) / 2, (3 - full) / 2 + (full - 1) / 2 - (full - 1) / 2 + 0, 1], k = min(floor(f * 3), 2), g = f * 3 - k, X = [0, min(1.9, (full + 1) / 2), max(-0.9, (full + 1) / 2 - (full - 1) / 2), 1];
      return [a0 + lerp(X[k], X[k + 1], g) * lam, [0.012 * z * 0 + thick * 2.2, thick * 2.2, thick * 0.6, thick * 2.2][k] * (1 - g) + [thick * 2.2, thick * 2.2, thick * 0.6, thick * 2.2][k + 1] * g];
    }
    // even steps along the wave's own length
    let s = 0;
    const goal = f * lam * full, A = deep[i];
    for (let q = 0; q < 48; q++) {
      const a = q / 48, b = (q + 1) / 48, d = hypot(lam / 48, (A / 2) * (cos(TAU * b) - cos(TAU * a)));
      if (s + d >= goal || q === 47) {
        const x = lerp(a, b, clamp((goal - s) / d));
        return [a0 + x * lam, (A / 2) * (1 - cos(TAU * x))];
      }
      s += d;
    }
  };
  const nu = pipes * per * max(1, round(w / pipes / per / h)), nv = max(3, round(long / h)), slope = o.slope || 0.16;
  const piece = {
    name: o.name || 'skirt', nu, nv, hem: 1, raw: o.raw,
    flat: (u, v) => {
      const i = min(floor(u * pipes), pipes - 1), f = u * pipes - i, s = lerp(at[i], at[i + 1], f) - 0.5;
      return [s * w * lerp(1, flare, v), v * long * (1 + (o.dip ? o.dip(lerp(from, to, u)) : 0))];
    },
    at: (u, v) => {
      const [a, r] = top(u), [p, n] = on(a), d = r * (1 - 0.3 * v) + v * long * slope;
      return [p[0] + n[0] * d, p[1] - v * long * 0.985, p[2] + n[2] * d];
    },
    pin: (u, v) => v < 1e-6,
    gone: o.gone || (o.torn && torn(long, { w, ...o.torn })),
    ...o.piece,
  };
  return hang({ name: 'skirt', cloth: 'linen', grow: 0.05 * z, ...o, pieces: [piece, ...(o.pieces || [])], sew: [...(closed ? [[[0, 'left', 0, nv], [0, 'right', 0, nv]]] : []), ...(o.sew || [])] });
}
// a front and a back of cloth hanging from one belt
export const loincloth = o => [0, PI].map((a, i) => skirt({ full: 1.7, long: 0.62 * (o.size || 1), flare: 1.05, slope: 0.1, name: i ? 'behind' : 'before', ...o, from: a - (o.half || 0.85), to: a + (o.half || 0.85), seed: (o.seed || 1) + i, ...(i ? o.behind : o.before) }));

// a cape or a shawl: a piece of a ring, laid round the neck, with a hood sewn to it if you like
//   neck [x, y, z] · long from the neck to the hem · round how much of a circle it is cut from, in degrees · open how wide it stands open in front, in degrees
//   collar how far its upper edge lies from the neck's middle · clasp metres between its front corners, or false · hood { deep, high, wide }
export function cape(o) {
  const z = o.size || 1, h = (o.fine || 0.0125 * z) * 4, long = o.long || 0.7 * z, A = ((o.round || 230) * PI) / 180, W = ((360 - (o.open === undefined ? 40 : o.open)) * PI) / 180, r0 = o.collar || 0.13 * z, k = min(A / W, 0.98), fall = sqrt(1 - k * k), r1 = r0 / k;
  // r0 is measured in the world, r1 on the flat cloth
  const nu = 2 * max(6, round(((r1 + long * 0.75) * A) / h / 2)), nv = max(3, round(long / h)), c = o.neck, tilt = o.lean || 0, clasp = o.clasp === undefined ? 0.02 * z : o.clasp;
  const cone = (u, v, up) => {
    const a = PI + (u - 0.5) * W, r = (r1 + v * long) * k;
    return [c[0] + sin(a) * r, c[1] + up - v * long * fall + tilt * cos(a) * r0, c[2] + cos(a) * r];
  };
  // it starts just high enough to be clear of the shoulders
  const body = o.body && (o.body instanceof Group ? o.body : new Group([o.body]));
  let lift = o.lift === undefined ? 0.03 * z : o.lift;
  if (o.lift === undefined && body)
    search: for (; lift < 0.6 * z; lift += 0.01 * z) {
      for (let i = 0; i <= 32; i++) for (let j = 0; j <= 10; j++) if (body.d(...cone(i / 32, j / 10, lift)) < 0.012 * z) continue search;
      break;
    }
  if (o.lift === undefined)
    for (const g of [o.over || []].flat())
      for (let i = 0; i < g.C.n; i++) {
        const x = g.C.X[i * 3] - c[0], y = g.C.X[i * 3 + 1] - c[1], q = g.C.X[i * 3 + 2] - c[2], r = hypot(x, q);
        if (r > r0 * 0.9 && r < (r1 + long) * k) lift = max(lift, y + 0.014 * z + (r / k - r1) * fall - (r ? (tilt * r0 * q) / r : 0));
      }
  const pieces = [{
    name: 'cape', nu, nv, hem: 1, raw: o.raw,
    flat: (u, v) => {
      const a = (u - 0.5) * A, r = r1 + v * long * (1 + (o.dip ? o.dip((u - 0.5) * W + PI) : 0));
      return [r * sin(a), r * cos(a)];
    },
    at: (u, v) => cone(u, v, lift),
    gone: o.gone || (o.torn && (q => (u, v) => q(u, v, (u - 0.5) * A * (r1 + long), v * long))(torn(long, { w: A * (r1 + long), ...o.torn }))),
    weigh: o.weigh, pin: o.pin, ...o.piece,
  }], sew = [...(o.sew || [])], ties = [...(o.ties || [])];
  if (clasp !== false) for (const v of o.clasps || [0, 0.5 / nv]) ties.push({ a: ['cape', 0, v], b: ['cape', 1, v], len: clasp });
  if (o.hood) {
    const H = { high: 0.39 * z, wide: 0.72 * z, deep: 0.14 * z, ...(o.hood === true ? {} : o.hood) }, m = max(4, round(H.high / h)), r = H.wide / 2 - H.deep, R = (r * 2) / PI, head = o.head || V.add(c, [0, 0.2 * z, 0.02 * z]), top = head[1] + (H.over || 0.15 * z);
    pieces.push({
      name: 'hood', nu, nv: m, hem: 1,
      flat: (u, v) => {
        const s = (u - 0.5) * H.wide;
        // the crown is rounded off behind, so that it does not end in a horn
        return [s, v * H.high + (H.point ? 0 : 0.05 * z) * smooth(0.12 * z, 0, abs(s)) * (1 - v) ** 2];
      },
      at: (u, v) => {
        const s = (u - 0.5) * H.wide, b = abs(s), f = s < 0 ? 1 : -1, over = min((v * H.high) / (R * 1.57), 1) * (PI / 2), neck = smooth(0.55, 1, v);
        // a section through it: round behind, straight along the cheeks
        const X = b < r ? R * sin(b / R) : R, Z = b < r ? -R * cos(b / R) : b - r, w = sin(over), y = top - R * (1 - cos(over)) - max(0, v * H.high - R * 1.57);
        const p = [head[0] + f * X * w, y, head[2] - 0.01 * z + Z];
        return V.lerp(p, cone(u, 0, lift), neck);
      },
    });
    sew.push([['hood', 'top', 0, nu / 2], ['hood', 'top', nu, nu / 2]], [['hood', 'bottom', 0, nu], ['cape', 'top', 0, nu]]);
  }
  return hang({ name: 'cape', cloth: 'wool', grow: 0, steps: [100, 0, 3200], ...o, pieces: [...pieces, ...(o.pieces || [])], sew, ties });
}
export const shawl = o => cape({ name: 'shawl', long: 0.48 * (o.size || 1), round: 250, open: 24, ...o });

// a cloth thrown over something: it starts flat above it and falls. top: the highest point [x, y, z] · wide, long (front to back) · forward: how far its middle lies before that point
// turn: degrees about the vertical, 45 lets a corner hang in front · round: true cuts it to a disc
export function veil(o) {
  const z = o.size || 1, h = (o.fine || 0.0125 * z) * 4, w = o.wide || 1.2 * z, l = o.long || w, nu = max(4, round(w / h)), nv = max(4, round(l / h)), c = o.top, a = ((o.turn || 0) * PI) / 180, f = o.forward || 0, r = min(w, l) / 2;
  return hang({
    name: 'veil', cloth: 'silk', grow: 0, steps: [0, 0, 3400], ...o,
    pieces: [{
      name: 'veil', nu, nv, hem: 1, raw: o.raw, turn: o.turned, out: 1,
      flat: (u, v) => [(u - 0.5) * w, (v - 0.5) * l],
      at: (u, v, s, t) => {
        const q = hypot(s, t);
        return [c[0] + s * cos(a) + t * sin(a), c[1] + 0.012 * z - (q * q * 0.5) / z * 0.35, c[2] + f - s * sin(a) + t * cos(a)];
      },
      gone: o.gone || (o.round || o.torn ? (q => (u, v, s, t) => max(o.round ? hypot(s, t) - r + 0.004 : -1, q ? q(u, v, s, t + l / 2) : -1))(o.torn && torn(l, { w, ...o.torn })) : undefined),
      pin: o.pin, ...o.piece,
    }],
  });
}
// a sleeve on its own, bound at its top: arm [shoulder, elbow, wrist] · from metres down the arm · long · top, wide its girth at both ends
export function sleeve(o) {
  const z = o.size || 1, h = (o.fine || 0.011 * z) * 4, P = o.arm, from = o.from || 0, arm = o.arm.reduce((s, p, i) => (i ? s + V.len(V.sub(p, o.arm[i - 1])) : 0), 0), long = o.long || arm - from + 0.05 * z, top = o.top || 0.4 * z, wide = o.wide || 0.6 * z, nu = 2 * max(4, round((top + wide) / 2 / h / 2)), nv = max(4, round(long / h)), hold = o.hold || top / TAU;
  return hang({
    name: 'sleeve', cloth: 'linen', grow: 0.04 * z, ...o,
    pieces: [{
      name: 'sleeve', nu, nv, hem: 1, raw: o.raw,
      flat: (u, v) => [(u - 0.5) * lerp(top, wide, v ** 1.2), v * long],
      at: (u, v) => {
        const [c, d] = along(P, from + (v * long * (arm - from + 0.03 * z)) / max(long, arm - from + 0.03 * z)), up = upTo(d), out = V.cross(d, up), r = lerp(hold, lerp(top, wide, v) / TAU, smooth(0, 0.25, v)), a = (u - 0.5) * TAU, m = V.mad(c, up, -max(0, r - 0.07 * z));
        return V.mad(V.mad(m, up, cos(a) * r), out, sin(a) * r);
      },
      pin: (u, v) => v < 1e-6, gone: o.gone || (o.torn && torn(long, { w: wide, ...o.torn })), ...o.piece,
    }],
    sew: [[[0, 'left', 0, nv], [0, 'right', 0, nv]]],
  });
}
// a long narrow cloth along a line (see stolePath): a stole over the shoulders, a sash, a baldric. path: the line of its middle, end to end, outside of what it lies on
// wide · face(t) which way its outer side looks (away from the body's middle) · slack: how much longer than the line it is
export function stole(o) {
  const z = o.size || 1, wide = o.wide || 0.12 * z, h = (o.fine || 0.01 * z) * 4, P = o.path;
  const pts = [];
  for (let i = 0; i < P.length - 1; i++) for (let k = 0; k < 8; k++) pts.push(V.lerp(P[i], P[i + 1], k / 8));
  pts.push(P[P.length - 1]);
  // round its corners off
  for (let r = 0; r < 6; r++) for (let i = 1; i < pts.length - 1; i++) pts[i] = V.lerp(pts[i], V.lerp(pts[i - 1], pts[i + 1], 0.5), 0.5);
  let L = 0;
  for (let i = 0; i < pts.length - 1; i++) L += V.len(V.sub(pts[i + 1], pts[i]));
  const long = o.long || L * (1 + (o.slack || 0.01)), nu = max(2, round(wide / h)), nv = max(6, round(long / h)), mid = o.middle || [0, 1.2 * z, 0];
  return hang({
    name: 'stole', cloth: 'silk', grow: 0, steps: [0, 0, 2600], ...o,
    pieces: [{
      name: 'stole', nu, nv, hem: 1, raw: o.raw,
      flat: (u, v) => [(u - 0.5) * (typeof o.shape === 'function' ? o.shape(v) : wide), v * long],
      at: (u, v, s) => {
        const [p, d] = along(pts, v * L), q = V.sub(p, [mid[0], min(p[1], mid[1]), mid[2]]), n = o.face ? o.face(v) : V.norm(V.sub(q, V.mul(d, V.dot(q, d)))), x = V.norm(V.cross(d, n));
        return V.mad(p, x, s);
      },
      gone: o.gone || (o.torn && torn(long, { w: wide, ...o.torn })), pin: o.pin, weigh: o.weigh, ...o.piece,
    }],
  });
}
// a cloth hung up by its upper edge. from, to: the ends of the edge · long · rings: held at so many points (default: all along) · slack: cloth to spare between them
export function banner(o) {
  const z = o.size || 1, h = (o.fine || 0.0125 * z) * 4, a = o.from, b = o.to, w0 = V.len(V.sub(b, a)), w = w0 * (1 + (o.slack || 0)), long = o.long || w * 1.5, rings = o.rings || 0, nu = max(4, rings ? (rings - 1) * max(1, round(w / h / (rings - 1))) : round(w / h)), nv = max(4, round(long / h)), d = V.norm(V.sub(b, a));
  return hang({
    name: 'banner', cloth: 'linen', grow: 0, steps: [0, 0, 3000], current: [0.12, 0, 0.25], ...o,
    pieces: [{
      name: 'banner', nu, nv, hem: 1, raw: o.raw, out: 1, turn: o.turned,
      flat: (u, v) => [(u - 0.5) * w, v * long],
      at: (u, v) => V.add(V.lerp(a, b, u), V.add([0, -v * long, 0], V.mul(V.norm(V.cross([0, 1, 0], d)), -0.03 * z * sin(v * 3 + u * 5)))),
      pin: (u, v) => v < 1e-6 && (!rings || abs(u * (rings - 1) - round(u * (rings - 1))) < 1e-6),
      gone: o.gone || (o.torn && torn(long, { w, ...o.torn })), ...o.piece,
    }],
  });
}
export const net = o => (o.top ? veil : banner)({ name: 'net', ...o, cloth: 'net' });

// ───── what is woven, sewn and stitched on: layers for mesh({ art: [ … ] }). Each is asked at every point: (k, px) → { a how much of it, c, rough, metal, h metres }
// k: s, t metres on the flat piece · u, v · piece · hem, seam, torn metres to the nearest of each · along, run metres along the hem, the seam · inside · form · sky · p · n
const thread = (d, x, y, o, px) => {
  // satin stitch: d metres inside its outline, x along its threads, y across them
  const a = smooth(-px * 0.5, px * 0.5, d);
  if (a <= 0) return null;
  const f = smooth(2.6e-3, 0.8e-3, px), q = noise(y * 620, x * 40, 3, 5), dome = sqrt(clamp(d / 0.0035)), worn = o.worn ? smooth(0.62, 0.8, 0.5 + fbm(x * 30, y * 30, 7, 2, 9)) * o.worn : 0, m = 0.86 + 0.24 * q * (0.4 + 0.6 * f) + 0.12 * dome;
  return { a: a * (1 - worn), c: V.mul(o.c, m), rough: o.rough === undefined ? (o.metal ? 0.36 : 0.55) : o.rough, metal: o.metal || 0, h: (o.high || 0.0014) * (dome + 0.28 * f * sin(y * 5200) * smooth(1.1e-3, 0.5e-3, px) + 0.16 * q) };
};
const tri = x => abs(x - floor(x) - 0.5) * 2;
// patterns that repeat along a band: (x in repeats, y −1..1 across) → > 0 inside, in halves of the band
const MOTIF = {
  plain: () => 1,
  wave: (x, y) => 0.3 - abs(y - 0.62 * sin(x * TAU)),
  zigzag: (x, y) => 0.28 - abs(y - (tri(x) * 1.4 - 0.7)),
  diamond: (x, y) => 0.72 - abs(y) - abs(x - floor(x) - 0.5) * 2.2,
  key: (x, y) => {
    const f = (x - floor(x)) * 6, g = (y + 1) * 3, on = [[0, 5, 0], [0, 5, 5], [0, 1, 5], [1, 4, 5]], w = 0.42;
    return max(w - max(abs(g - 5.4) , 0), w - max(abs(f - 0.6), g > 0.6 && g < 5.4 ? 0 : 1), w - max(abs(g - 0.6), f > 0.6 && f < 4.4 ? 0 : 1), w - max(abs(f - 4.4), g > 0.6 && g < 3.4 ? 0 : 1), w - max(abs(g - 3.4), f > 2.5 && f < 4.4 ? 0 : 1)) * 0.6;
  },
  leaf: (x, y) => {
    const s = floor(x * 2) & 1 ? 1 : -1, f = x * 2 - floor(x * 2) - 0.5;
    return max(0.09 - abs(y - 0.16 * sin(x * TAU)), 0.34 - hypot((f - 0.05) * 1.1 + (y * s - 0.5) * 0.4, (y * s - 0.5) * 1.05) * 1.05);
  },
  braid: (x, y) => max(0.24 - abs(y - 0.55 * sin(x * TAU)), 0.24 - abs(y + 0.55 * sin(x * TAU))),
};
// a band along the hem. at: metres from the edge to its middle · wide · motif one of plain wave zigzag diamond key leaf braid, or a function · every: metres to a repeat
// ground: the colour under the pattern · edges: true for a cord along both sides · on: names of the pieces · from 't' | 's' : measured from the middle line of the piece instead
export function band(o) {
  const w = (o.wide || 0.04) / 2, ev = o.every || w * 3, f = typeof o.motif === 'function' ? o.motif : MOTIF[o.motif || 'wave'];
  if (!f) throw new Error('No motif called ' + o.motif);
  return (k, px) => {
    if (o.on && !o.on.includes(k.piece)) return null;
    const y = (o.from === 's' ? abs(k.s) : o.from === 't' ? k.t : k.hem) - (o.at || 0.05), x = o.from === 's' ? k.t : o.from === 't' ? k.s : k.along;
    if (abs(y) > w * 1.25 || (k.inside && !o.through)) return null;
    let r = null;
    if (o.edges !== false && abs(abs(y) - w * 1.06) < w * 0.16) r = thread(w * 0.12 - abs(abs(y) - w * 1.06), y, x + y, { ...o, high: 0.0016 }, px);
    if (!r && abs(y) < w) r = thread(f(x / ev, y / w) * w, y, x, o, px);
    if (!r && o.ground && abs(y) < w * 1.06) r = { a: 0.95, c: o.ground, h: 0.0005 };
    return r;
  };
}
// stripes woven in. list: [[metres, width, colour], …], repeated `every` metres · along 't' runs down the cloth, 's' across it
export const stripes = o => (k, px) => {
  if (o.on && !o.on.includes(k.piece)) return null;
  const x = o.along === 's' ? k.t : k.s, y = o.every ? x - floor(x / o.every) * o.every : x;
  for (const [at, wide, c] of o.list) {
    const a = smooth(px * 0.5, -px * 0.5, abs(y - at) - wide / 2);
    if (a > 0) return { a: a * (0.86 + 0.14 * noise(k.s * 300, k.t * 300, 4)), c };
  }
  return null;
};
// a figure in satin stitch. at: [s, t] of its middle on the piece · size metres · shape(x, y) → > 0 inside, for −1..1 (y down), or one of cross, sun, eye, star, drop, ring
const FIGURE = {
  cross: (x, y) => max(0.13 + 0.1 * smooth(0.6, 1, abs(y)) - max(abs(x), abs(y) - 1), 0.13 + 0.1 * smooth(0.35, 0.65, abs(x)) - max(abs(y + 0.3), abs(x) - 0.62)),
  ring: (x, y) => 0.14 - abs(hypot(x, y) - 0.82),
  star: (x, y) => {
    const a = atan2(x, -y), r = hypot(x, y), q = tri((a / TAU) * 8 + 0.5);
    return (0.28 + 0.7 * q ** 2 * ((floor((a / TAU) * 8 + 0.5) & 1) ? 0.55 : 1) - r) * 0.5;
  },
  sun: (x, y) => {
    const a = atan2(x, -y), r = hypot(x, y);
    return max(0.3 - r, 0.07 - abs(r - 0.42), r > 0.5 ? (0.16 * (1.05 - r) * 1.4 - abs(((a / TAU) * 16 - round((a / TAU) * 16)) * r * 0.39)) : -1);
  },
  eye: (x, y) => max(min(0.075, 0.55 - 0.55 * x * x * 1.05 - abs(y) + 0.02) * (0.55 - 0.55 * x * x - abs(y) < 0.09 ? 1 : -1), 0.2 - hypot(x, y)),
  drop: (x, y) => (y < 0.25 ? 0.42 * smooth(-1, 0.25, y) - abs(x) : 0.42 - hypot(x, y - 0.25)),
};
export function embroider(o) {
  const f = typeof o.shape === 'function' ? o.shape : FIGURE[o.shape || 'cross'], z = (o.size || 0.1) / 2, a = ((o.turn || 0) * PI) / 180, C = cos(a), S = sin(a);
  if (!f) throw new Error('No figure called ' + o.shape);
  return (k, px) => {
    if ((o.on && !o.on.includes(k.piece)) || k.inside) return null;
    const x = (k.s - o.at[0]) / z, y = (k.t - o.at[1]) / z, X = x * C + y * S, Y = y * C - x * S;
    if (abs(X) > 1.25 || abs(Y) > 1.25) return null;
    const d = f(X, Y) * z;
    return d > -0.0045 && d < 0 ? thread(0.002 - abs(d + 0.0022), k.s + k.t, k.s - k.t, { ...o, c: o.line || V.mul(o.c, 0.55), metal: 0, high: 0.0016 }, px) : thread(d, k.s + k.t * 0.3, k.t - k.s * 0.3, o, px);
  };
}

// ───── bones: weights shared out between hanging chains. chains: [[[bone, [x, y, z]], …], …], each from the top down. root: what holds the cloth above them, hold: over how many metres it lets go
export function strands(chains, o = {}) {
  const L = chains.map(c => c.map(([b, p]) => ({ b, p }))), { root, hold = 0.12, top = max(...L.map(c => c[0].p[1])) } = o;
  // nearest place on a chain: [metres to it, joint, share of the next]
  const near = (c, p) => {
    let best = [1e9, 0, 0];
    for (let i = 0; i < c.length; i++) {
      const a = c[i].p, b = i + 1 < c.length ? c[i + 1].p : V.add(a, i ? V.sub(a, c[i - 1].p) : [0, -0.1, 0]), d = V.sub(b, a), t = clamp(V.dot(V.sub(p, a), d) / (V.dot(d, d) || 1)), q = V.len(V.sub(p, V.mad(a, d, t)));
      if (q < best[0]) best = [q, i, i + 1 < c.length ? t : 0];
    }
    return best;
  };
  return p => {
    const N = L.map((c, i) => [i, ...near(c, p)]).sort((a, b) => a[1] - b[1] || a[0] - b[0]), d3 = N.length > 2 ? N[2][1] : 1e9, W = new Map(), add = (b, w) => w > 0 && W.set(b, (W.get(b) || 0) + w), k = N.slice(0, 2).map(n => max(1 / (n[1] + 1e-4) - 1 / d3, 0)), s = k.reduce((a, b) => a + b, 0) || 1, up = root === undefined ? 0 : smooth(top - hold, top, p[1]);
    if (up) add(root, up);
    N.slice(0, 2).forEach(([i, , j, t], q) => {
      const w = (s > 1e-9 ? k[q] / s : q ? 0 : 1) * (1 - up);
      add(L[i][j].b, w * (1 - t));
      if (t) add(L[i][j + 1].b, w * t);
    });
    return [...W].sort((a, b) => b[1] - a[1]);
  };
}

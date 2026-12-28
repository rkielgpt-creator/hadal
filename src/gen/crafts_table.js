// ───────────────────────── tables: rock or coral that has grown out over the ground, on one foot or on three ─────────────────────────
// Room to live on top, and a hollow with a roof for whoever is beneath. The one craft that is cheap by the square metre (one or two triangles instead of forty):
// it is what lets a third of the country lie over the rest (docs/LEVELS.md). Its walkable top is a plain round floor; the mesh rounds off a little beyond it.
// what it is made of, by region: [stuff of the crafts, how bright, mixed with which colour, how much]. dots: what glimmers on its underside
const TABLES = {
  shoal: { top: ['stone', 1.2, '#9c8a70', 0.4], rim: ['pale', 1.3, '#c58a80', 0.5], under: ['stone', 0.85, '#4a4668', 0.45], dots: '#63e0cf' },
  parish: { top: ['stone', 1.1, '#5d6a4c', 0.35], rim: ['pale', 1.05, '#7c8468', 0.35], under: ['stone', 0.75, '#2f3a3c', 0.4], dots: '#8fe3a0' },
  kelp: { top: ['stone', 1.05, '#6c6a3c', 0.45], rim: ['pale', 1.1, '#a89a52', 0.45], under: ['stone', 0.75, '#3b3f2a', 0.45], dots: '#ffd27a' },
  vents: { top: ['stone', 1.15, '#4a3a33', 0.3], rim: ['stone', 0.8, '#2a2320', 0.4], under: ['stone', 0.6, '#3a1d12', 0.35], dots: '#ff8a3c' },
};
CRAFT.table = {
  style: (J, R) => ({ lobes: R.int(3, 5), ph: R.rnd(TAU), q: R.rnd(TAU), gills: R.int(6, 9), deep: R.rnd(0.9, 1.5), foot: R.rnd(0.9, 1.15) }),
  // how far out its edge is at a bearing: never short of the floor, and never so far beyond that one could take it for floor
  edge: (y, r, a) => r + 0.14 + min(0.62, r * 0.05) * (0.5 + 0.32 * sin(a * y.lobes + y.ph) + 0.18 * sin(a * (2 * y.lobes + 1) + y.q)),
  slab(W, J) {
    const { T, R } = W, y = J.y, [cx, cz, h] = J.at, o = J.o, r = o.r, Z = TABLES[W.site.realm.id] || TABLES.shoal, M = W.at(cx, cz), legs = (o.legs || []).map(l => ({ x: l[0], z: l[1], r: l[2], g: W.land(l[0], l[1]) })), one = legs.length === 1 && hypot(legs[0].x - cx, legs[0].z - cz) < 1;
    const stuff = {}, paint = (k, v) => {
      const [m, b, c, much] = Z[k];
      M.paint(T[m], b * v, stuff[k] || (stuff[k] = { c }), much);
    };
    // rings of n points, each { s: how far out, 0 to 1 of the edge, or a radius; y; ao; k: which paint; up: how much its normal looks up }
    const skin = (n, rings, at, face) => {
      let last = null;
      M.frame([1, 0, 0], [0, 0, 1], [0, 1, 0]);
      for (const q of rings) {
        const now = [];
        for (let i = 0; i < n; i++) {
          const a = (i / n) * TAU, [x, z, d] = at(q, a), v = gnoise(x * 0.35 + 9, z * 0.35), nx = sin(a) * (1 - abs(q.up)), nz = cos(a) * (1 - abs(q.up)), l = hypot(nx, q.up, nz) || 1;
          paint(q.k, 1 + v * 0.35);
          now.push(M.v(x, q.y + d, z, (nx + v * 0.12) / l, q.up / l, (nz - v * 0.12) / l, q.ao));
        }
        if (last) for (let i = 0; i < n; i++) {
          const j = (i + 1) % n;
          face > 0 ? M.quad(last[i], now[i], now[j], last[j]) : M.quad(last[i], last[j], now[j], now[i]);
        }
        last = now;
      }
      return last;
    };
    const build = (n, far) => {
      const E = a => this.edge(y, r, a), top = far ? [0, 0.6, 0.93, 1] : [0, 0.3, 0.58, 0.8, 0.94, 1], low = (far ? [1, 0.7, 0.25] : [1, 0.88, 0.66, 0.42, 0.24]).concat(one ? [] : [0]);
      // its top: level where one walks, rounded where it ends
      skin(n, top.map(s => ({ s, y: h - (s >= 1 ? 0.36 : s > 0.9 ? 0.05 : 0), ao: 1, up: s >= 1 ? 0.35 : s > 0.9 ? 0.86 : 1, k: s > 0.9 ? 'rim' : 'top' })), (q, a) => {
        const e = E(a) * q.s, x = cx + sin(a) * e, z = cz + cos(a) * e;
        return [x, z, q.s < 0.9 ? 0.03 * gnoise(x * 0.6, z * 0.6) - 0.015 : 0];
      }, 1);
      // underneath it hangs in folds, thickest over its foot
      const D = s => h - 0.36 - (s >= 1 ? 0 : 0.42 + (one ? 0.75 : 0.45) * (1 - s) + (one && s < 0.3 ? y.deep : 0));
      skin(n, low.map(s => ({ s, y: D(s), ao: s >= 1 ? 0.8 : 0.34 + 0.3 * s, up: s >= 1 ? -0.1 : -0.92, k: s >= 1 ? 'rim' : 'under' })), (q, a) => {
        const e = one && q.s < 0.3 ? legs[0].r * 1.5 : E(a) * q.s;
        return [cx + sin(a) * e, cz + cos(a) * e, q.s < 1 && q.s > 0.3 ? 0.2 * cos(a * y.gills + y.q) * sin(PI * q.s) : 0];
      }, 1);
      // its feet
      for (const l of legs) {
        if (h - l.g > 26) continue;
        const t = D(one ? 0.24 : 0.5) + 0.15, b = l.g - 0.5, H = t - b, m = far ? max(5, n >> 1) : one ? n : max(7, n >> 1);
        skin(m, (far ? [[0, 1.5], [0.5, 0.9], [1, 1.55]] : [[0, 1.5], [0.16, 1.08], [0.45, 0.88], [0.76, 1.06], [1, 1.7]]).map(([u, w]) => ({ s: w, y: t - H * u, ao: 0.42 + 0.4 * u, up: u < 0.2 ? -0.4 : u > 0.8 ? 0.35 : 0, k: 'under' })), (q, a) => {
          const e = l.r * q.s * y.foot * (1 + 0.13 * sin(a * 3 + l.x) + 0.08 * sin(a * 5 + l.z + q.y));
          return [l.x + sin(a) * e, l.z + cos(a) * e, 0];
        }, 1);
      }
    };
    build(clamp(Math.round(r * 2.1), 14, 28), false);
    M.far(() => build(11, true));
    for (const l of legs) W.solid(l.x, l.z, l.r * 1.12, l.g, h - 1.3, 'stone');
    // small lights that have settled on its underside
    M.paint({ l: 16, s: 1, r: 0.4, c: Z.dots, e: 0.55 });
    for (let i = 0; i < 9; i++) {
      const a = R.rnd(TAU), d = r * R.rnd(0.35, 0.93), s = R.rnd(0.035, 0.085);
      M.box([cx + sin(a) * d, h - 1.02 - R.rnd(0, 0.25), cz + cos(a) * d], [1, 0, 0], [0, 1, 0], [0, 0, 1], [s, s * 1.6, s], { ao: [1, 1, 1], soft: 0.5 });
    }
  },
  way: (W, J, a, b, i) => CRAFT.stone.way.call(CRAFT.stone, W, J, a, b, i),
  legs: null,
  rail() {},
  keeps: 0,
};

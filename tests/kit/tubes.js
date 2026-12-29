// For tests that ask what is inside what: a body as a few tubes, each as thick at every height and on every side as its mesh is there.
//   const { keep, vertices, some, through, tube } = eval(await (await fetch('tests/kit/tubes.js')).text());
(() => {
  const ROUND = 24,
    TALL = 0.02;
  return {
    // call it before boot(): meshes are let go of once they are on the GPU, and this keeps what they were made of
    keep() {
      const Mesh0 = Mesh;
      Mesh = class extends Mesh0 {
        constructor(d) {
          super(d);
          this.data = d;
        }
      };
    },
    // [x, y, z, bone, how much of it is that bone's]
    vertices(mesh) {
      const d = mesh.data,
        at = new Uint16Array(d.ab),
        by = new Uint8Array(d.ab),
        h = d.st >> 1;
      return Array.from({ length: d.n }, (_, i) => {
        const v = [0, 1, 2].map(a => d.lo[a] + (d.ext * at[i * h + a]) / 65535);
        if (!d.sk) return [...v, -1, 1];
        const o = i * d.st + 20;
        let k = 0;
        for (let j = 1; j < 4; j++) if (by[o + 4 + j] > by[o + 4 + k]) k = j;
        return [...v, by[o + k], by[o + 4 + k] / 255];
      });
    },
    // n of them, taken evenly
    some: (V, n) => Array.from({ length: min(n, V.length) }, (_, i) => V[Math.floor(((i + 0.5) * V.length) / min(n, V.length))]),
    // a point through a matrix
    through: (m, v) => [0, 1, 2].map(i => m[i] * v[0] + m[4 + i] * v[1] + m[8 + i] * v[2] + m[12 + i]),
    // the skin that belongs to one bone, whose joint is at `from`, as far as `to`. most: which share of the vertices at a place is taken to be inside its skin.
    // It gives a function: how deep in there a point is that is so far from the joint, turned as the model was made. Less than nothing is outside
    tube(skin, bone, from, to, most = 0.8) {
      const a = vsub(to, from),
        len = vlen(a),
        ax = vmul(a, 1 / len),
        x = across(abs(ax[2]) < 0.8 ? [0, 0, 1] : [1, 0, 0], ax, [1, 0, 0]),
        y = vcross(ax, x),
        n = Math.ceil(len / TALL),
        cells = Array.from({ length: n * ROUND }, () => []),
        off = q => hypot(vdot(q, x), vdot(q, y)),
        cell = q => {
          const u = vdot(q, ax);
          if (u < 0 || u >= len) return -1;
          return min(n - 1, (u / TALL) | 0) * ROUND + ((((atan2(vdot(q, y), vdot(q, x)) / (2 * PI) + 1) % 1) * ROUND) | 0);
        };
      for (const v of skin) {
        if (v[3] !== bone || v[4] < 0.5) continue;
        const q = vsub(v, from),
          c = cell(q);
        if (c >= 0) cells[c].push(off(q));
      }
      const thick = cells.map(c => (c.length < 3 ? 0 : c.sort((i, j) => i - j)[(c.length * most) | 0]));
      // a cell without vertices is as thick as those beside it
      for (let pass = 0; pass < 4; pass++)
        for (let i = 0; i < n; i++)
          for (let k = 0; k < ROUND; k++) {
            const c = i * ROUND + k;
            if (thick[c] > 0.02) continue;
            const by = [-1, 1].map(e => thick[i * ROUND + ((k + e + ROUND) % ROUND)]).filter(q => q > 0.02);
            thick[c] = by.length ? (by[0] + by[by.length - 1]) / 2 : max(thick[c - ROUND] || 0, thick[c + ROUND] || 0);
          }
      return q => {
        const c = cell(q);
        return c < 0 ? -1 : thick[c] - off(q);
      };
    },
  };
})();

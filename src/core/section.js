// ───────────────────────── the inside of a body, laid open by a cut ─────────────────────────
// Carve parts the skin; this builds what is seen in the opening, on the body and on the piece. The edges that Carve cut are laid end to end into outlines
// and sorted by what they are of: the body itself, cloth and rope that hang over it, hard things it wears. The body gets a face: bones where Skeleton has
// them, muscles in bundles, vessels and organs set round them from the seed of the cut (`plan`), as a landscape of triangles and a painted picture
// (section_glsl.js) that both sides share, for they were one. Cloth and rope end in threads, hard things in a clean new surface.
const SEC_SEG = 6000, // edges one cut may have
  SEC_GRID = 76, // places along one side of the net a face is laid on
  SEC_EDGE = 220; // edges of the outline the painter is told of, at most
// which matters are the body itself, by what is inside it (INSIDE); all it wears is cloth or hard things
const SEC_OWN = {
  wood: { wood: 1, skin: 1, flesh: 1 },
  stone: { stone: 1, skin: 1, flesh: 1 },
  slag: { slag: 1, stone: 1, skin: 1, flesh: 1 },
  marrow: { bone: 1, skin: 1, flesh: 1 },
  wax: { wax: 1, skin: 1, flesh: 1 },
  silt: { silt: 1, skin: 1, flesh: 1 },
  hollow: { skin: 1, flesh: 1, rope: 1 },
  rope: { rope: 1, skin: 1, flesh: 1 },
};
const SEC_FLESH = { skin: 1, flesh: 1, tar: 1, wax: 1 };
// one row of a frayed edge (fringe)
const FR_O = [0, 0, 0], FR_N = [0, 0, 0], FR_G = [0, 0, 0];
const SEC_FRAY = { cloth: 1, leather: 2, rope: 3 }; // what ends in threads when it is parted, and how the shader draws them
const Section = {
  none: null, // what is bound when nothing is cut
  made: 0,
  init() {
    const P = R.P;
    P.section = new Program('section', FSV, FS_SECTION);
    P.section2 = new Program('section2', FSV, FS_SECTION2);
    this.none = R.noPic;
    this.data = new Float32Array(SEC_W * SEC_H * 4);
    this.tab = texture({ w: SEC_W, h: SEC_H, ifmt: gl.RGBA32F, filter: gl.NEAREST });
    this.fbo = gl.createFramebuffer();
    // all faces that are seen lie in one picture, two layers each, so that no draw has to bind one of its own
    this.side = [256, 320, 512][R.q];
    this.slots = new Array([10, 14, 20][R.q]).fill(null);
    this.all = texture({ w: this.side, h: this.side, d: this.slots.length * 2, target: gl.TEXTURE_2D_ARRAY, ifmt: gl.RGBA8, mips: true, aniso: 4 });
    this.info = new Array(62).fill(null); // cuts that are drawn: the number each vertex carries (tell) leads to its line in GoreTable
    this.tmp = [0, 1].map(() => texture({ w: this.side, h: this.side, ifmt: gl.RGBA8, filter: gl.NEAREST }));
  },
  // ───── the edges, as Carve finds them. a, b, c: the triangle; e, f: the ends of the new edge in what stays, g, k: the same two in what goes
  open() {
    const E = this.E || (this.E = { p: new Float32Array(SEC_SEG * 9), v: new Int32Array(SEC_SEG * 5), n: 0 });
    E.n = 0;
    return E;
  },
  add(E, src, a, b, c, A, e, f, g, k) {
    if (E.n >= SEC_SEG) return;
    const W = CarveMesh.w16(src),
      o = E.n * 9,
      i = E.n * 5,
      P = E.p;
    A.where(e, P, o);
    A.where(f, P, o + 3);
    a *= 14;
    b *= 14;
    c *= 14;
    const ux = W[b] - W[a],
      uy = W[b + 1] - W[a + 1],
      uz = W[b + 2] - W[a + 2],
      vx = W[c] - W[a],
      vy = W[c + 1] - W[a + 1],
      vz = W[c + 2] - W[a + 2];
    P[o + 6] = uy * vz - uz * vy;
    P[o + 7] = uz * vx - ux * vz;
    P[o + 8] = ux * vy - uy * vx;
    E.v[i] = a / 14;
    E.v[i + 1] = e;
    E.v[i + 2] = f;
    E.v[i + 3] = g;
    E.v[i + 4] = k;
    E.n++;
  },
  // what a vertex is made of, as the creature says it
  matter(h, v) {
    const an = h.an,
      w = h.def.where,
      l = LAYERS[an.u8[v * 28 + 7] & 63];
    if (w && w.bone && w.bone[an.dom[v]]) return w.bone[an.dom[v]];
    if (w && w.layer && w.layer[l]) return w.layer[l];
    return LAYER_IS[l] || 'skin';
  },
  own(h) {
    return SEC_OWN[typeof h.def.inside === 'string' ? h.def.inside : (h.def.inside || {}).is] || SEC_FLESH;
  },
  // what there is to know of each separate skin of a body: how many of its points are its own stuff and how many are cloth or rope, how large it is, and whether it is one
  // of the two sides of a sheet (they are as like as twins, and open all round: a net, a veil, a skirt)
  skins(h) {
    const an = h.an;
    if (an.skins) return an.skins;
    const I = an.islands(),
      own = this.own(h),
      { wo, wl, pos: P } = an,
      L = (an.skins = Array.from({ length: an.ni + 1 }, () => ({ n: 0, own: 0, soft: 0, rim: 0, lo: [9, 9, 9], hi: [-9, -9, -9], size: 0, twin: false })));
    for (let v = 0; v < an.n; v += 2) {
      const q = L[I[v]],
        m = this.matter(h, v);
      q.n++;
      if (own[m]) q.own++;
      else if (SEC_FRAY[m]) q.soft++;
      for (let k = 0; k < 3; k++) {
        const x = P[v * 3 + k];
        if (x < q.lo[k]) q.lo[k] = x;
        if (x > q.hi[k]) q.hi[k] = x;
      }
      if (!wo) continue;
      // inside a skin every neighbour is met twice, once from either side
      let x = 0;
      for (let j = wo[v]; j < wo[v + 1]; j++) x ^= wl[j];
      if (x) q.rim++;
    }
    for (const q of L) q.size = q.n ? vdist(q.lo, q.hi) : 0;
    const open = L.map((q, i) => i).filter(i => L[i].n > 40 && L[i].rim > L[i].n * 0.04);
    for (const i of open)
      for (const j of open) if (j > i && abs(L[i].n - L[j].n) < 2 && abs(an.thick[i] - an.thick[j]) < an.thick[i] * 0.1 && vdist(L[i].lo, L[j].lo) + vdist(L[i].hi, L[j].hi) < L[i].size * 0.1) L[i].twin = L[j].twin = true;
    return L;
  },
  // Which skins of a body are mere sheets: rags of hide, veils, nets. A body has thick skins, one of it all or one to a limb; what hangs on them is thin.
  // A hand is thin too, all fingers as it is, but it is small, and closed
  rags(h) {
    const an = h.an;
    if (an.rag) return an.rag;
    const L = this.skins(h),
      N = L.length,
      T = an.thick,
      rag = (an.rag = new Uint8Array(N));
    let main = 0;
    for (let i = 0; i < N; i++) if (L[i].own > L[i].n * 0.5 && L[i].n > an.n * 0.01 && !L[i].twin) main = max(main, T[i]);
    an.main = main;
    for (let i = 0; i < N; i++) {
      const q = L[i];
      rag[i] = T[i] < main * 0.5 && q.own + q.soft > q.n * 0.5 && !(q.own > q.n * 0.5 && T[i] > 0.012 && T[i] > q.size * 0.024 && q.rim < q.n * 0.15) ? 1 : 0;
    }
    return rag;
  },
  // Which skins only hang on it when it falls. x: the body h itself, or a mesh of its own that it wears, which is measured by that body
  hangs(x, h) {
    if (x.an.hang) return x.an.hang;
    const rag = this.rags(h),
      T = x.an.thick;
    return (x.an.hang = Uint8Array.from(this.skins(x), (q, i) => (q.twin ? (q.own + q.soft > q.n * 0.5 ? 1 : 0) : x === h ? rag[i] : q.soft > q.n * 0.5 && T[i] < h.an.main * 0.5 ? 1 : 0)));
  },
  // ───── everything that is seen in the cut, on both sides of it. A stays, B goes. Returns the plan (where its vessels lie: the bleeding asks), or null.
  // In steps, for a cut may be rehearsed (BodyParts.ahead)
  *close(E, h, A, B, o) {
    const m = E.n;
    if (m < 3) return null;
    const n = o.n,
      U = vnorm(abs(n[1]) < 0.9 ? vcross([0, 1, 0], n) : vcross([1, 0, 0], n)),
      V = vcross(n, U),
      c = o.c,
      S = { U, V, n, c, o, h, E, A, B, m, rnd: this.dice(o.seed), tear: o.tear || 0 },
      X = (this.X = this.X || new Float32Array(SEC_SEG * 8)),
      P = E.p,
      W = E.v;
    S.X = X;
    const g = h.turnBind(o.bone || 0, [0, -1, 0]);
    S.gv = [vdot(g, U), vdot(g, V)];
    // seen in the plane of the cut, each edge turned so that the outside lies to its right
    for (let i = 0; i < m; i++) {
      const s = i * 9,
        d = i * 8;
      for (let j = 0; j < 2; j++) {
        const x = P[s + j * 3] - c[0],
          y = P[s + j * 3 + 1] - c[1],
          z = P[s + j * 3 + 2] - c[2];
        X[d + j * 3] = x * U[0] + y * U[1] + z * U[2];
        X[d + j * 3 + 1] = x * V[0] + y * V[1] + z * V[2];
        X[d + j * 3 + 2] = x * n[0] + y * n[1] + z * n[2];
      }
      const ox = P[s + 6] * U[0] + P[s + 7] * U[1] + P[s + 8] * U[2],
        oy = P[s + 6] * V[0] + P[s + 7] * V[1] + P[s + 8] * V[2],
        l = hyp(ox, oy) || 1;
      X[d + 6] = ox / l;
      X[d + 7] = oy / l;
      if ((X[d + 4] - X[d + 1]) * ox - (X[d + 3] - X[d]) * oy < 0) {
        for (let j = 0; j < 3; j++) {
          const t = X[d + j];
          X[d + j] = X[d + 3 + j];
          X[d + 3 + j] = t;
        }
        const w = i * 5;
        let t = W[w + 1];
        W[w + 1] = W[w + 2];
        W[w + 2] = t;
        t = W[w + 3];
        W[w + 3] = W[w + 4];
        W[w + 4] = t;
      }
    }
    yield;
    this.link(S);
    this.ease(S);
    yield;
    const own = this.chain(S, 0),
      soft = this.chain(S, 1),
      hard = this.chain(S, 2),
      cloak = o.kin ? this.chain(S, 3) : [];
    yield;
    this.choose(S, own, soft);
    if (o.dry) return this.shut(S, own, soft, hard);
    const face = S.loops.length > 0;
    S.dl = this.dl || (this.dl = new Float32Array(SEC_SEG * 2));
    S.dl.fill(0, 0, m * 2);
    if (face && S.fleshy && !S.clad && !o.bowl) this.shrink(S, own);
    if (face) {
      yield;
      this.grid(S);
      yield;
      S.shown = hard.filter(l => l.closed && l.area > 1.2e-5 && l.area < 0.004 && this.most(S, l) === 'bone' && abs(l.x - S.cx) < S.hs * 0.94 && abs(l.y - S.cy) < S.hs * 0.94);
      this.plan(S);
      yield;
      this.relief(S);
      yield;
      this.paint(S);
    }
    for (const sg of [1, -1]) {
      const M = sg > 0 ? A : B,
        i0 = M.ni;
      M.ends = true;
      yield;
      if (face) this.face(S, M, sg);
      yield;
      for (const l of S.lips) S.turns ? this.fringe(S, M, sg, l) : this.lip(S, M, sg, l);
      yield;
      for (const l of S.plugs) this.plug(S, M, sg, l, S.fleshy ? 'raw' : S.outer);
      for (const l of cloak) if (l.area > l.len * 0.002) this.plug(S, M, sg, l, 'raw');
      for (const l of soft) if (!l.used) this.fringe(S, M, sg, l);
      for (const l of hard) this.plug(S, M, sg, l, null);
      if (face) {
        this.tell(M, i0, S.map);
        M.parts.push({ from: i0, to: M.ni, map: this.hold(S.map) });
      }
    }
    return face ? S : null;
  },
  // Something worn had to be parted from what wears it: no flesh, no blood. Where it was, a plain end in the colour of the thing; the thing itself is a shell
  shut(S, own, soft, hard) {
    S.dl = this.dl || (this.dl = new Float32Array(SEC_SEG * 2));
    S.dl.fill(0, 0, S.m * 2);
    for (const sg of [1, -1]) for (const L of [own, soft, hard]) for (const l of L) this.plug(S, sg > 0 ? S.A : S.B, sg, l, 'dry');
    S.A.ends = S.B.ends = true;
    return null;
  },
  dice(s) {
    let a = (s * 4294967296) >>> 0;
    return (lo = 0, hi = 1) => {
      a = (a + 1831565813) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return lo + (((t ^ (t >>> 14)) >>> 0) / 4294967296) * (hi - lo);
    };
  },
  // lay the edges end to end where they truly meet. Each strand of them is the body, something soft, or something hard, by what most of it is made of
  link(S) {
    const { h, E, m, o, X } = S,
      isl = h.an.islands(),
      cls = (S.cls = new Uint8Array(m)),
      mat = (S.mat = new Array(m)),
      off = new Uint8Array(m), // a cloak or a wing grown into the limb: it hangs on bones that have nothing to do with this one, and swings away from it
      nx = (S.nx = new Int32Array(m).fill(-1)),
      pv = (S.pv = new Int32Array(m).fill(-1)),
      same = new Int32Array(m).fill(-1),
      at = new Map(),
      Q = 3000,
      key = (x, y) => x * 262147 + y;
    let own = SEC_OWN[o.inside.is] || SEC_FLESH,
      some = false;
    const len = {};
    S.isl = new Int32Array(m);
    S.br = new Uint8Array(m);
    for (let i = 0; i < m; i++) {
      const v = E.v[i * 5],
        q = key(Math.round(X[i * 8] * Q), Math.round(X[i * 8 + 1] * Q)),
        w = at.get(q);
      mat[i] = this.matter(h, v);
      if (o.kin && !o.kin[h.an.dom[v]]) off[i] = 1;
      if (own[mat[i]]) some = true;
      len[mat[i]] = (len[mat[i]] || 0) + hyp(X[i * 8 + 3] - X[i * 8], X[i * 8 + 4] - X[i * 8 + 1]);
      S.isl[i] = isl[v];
      if (w !== undefined) same[i] = w;
      at.set(q, i);
    }
    // none of the usual kinds of hide: then it is what most of it is made of (a shell of iron, of glass)
    if (!some && SEC_OWN[o.inside.is]) {
      const k = Object.keys(len).reduce((a, b) => (len[b] > len[a] ? b : a));
      if (k !== 'cloth' && k !== 'leather') own = { [k]: 1 };
    }
    for (let i = 0; i < m; i++) {
      const x = X[i * 8 + 3],
        y = X[i * 8 + 4],
        z = X[i * 8 + 5],
        kx = Math.round(x * Q),
        ky = Math.round(y * Q);
      let b = -1,
        bd = 2.5e-7;
      for (let u = -1; u <= 1; u++)
        for (let v = -1; v <= 1; v++) {
          let j = at.get(key(kx + u, ky + v));
          for (; j !== undefined && j >= 0; j = same[j]) {
            if (pv[j] >= 0 || j === i || S.isl[j] !== S.isl[i] || off[j] !== off[i]) continue;
            const e = X[j * 8] - x,
              f = X[j * 8 + 1] - y,
              g = X[j * 8 + 2] - z,
              d = e * e + f * f + g * g;
            if (d < bd) {
              bd = d;
              b = j;
            }
          }
        }
      if (b >= 0) {
        nx[i] = b;
        pv[b] = i;
      }
    }
    const seen = new Uint8Array(m),
      q = [0, 0, 0];
    for (let i = 0; i < m; i++) {
      if (seen[i]) continue;
      let j = i;
      while (pv[j] >= 0 && pv[j] !== i) j = pv[j];
      q[0] = q[1] = q[2] = 0;
      for (let u = j; u >= 0 && !seen[u]; u = nx[u]) {
        seen[u] = 1;
        q[own[mat[u]] ? 0 : SEC_FRAY[mat[u]] ? 1 : 2]++;
      }
      const c = q[0] > (q[0] + q[1] + q[2]) * 0.3 ? (off[j] ? 3 : 0) : q[1] >= q[2] ? 1 : 2;
      for (let u = j; u >= 0 && seen[u] === 1; u = nx[u]) {
        seen[u] = 2;
        cls[u] = c;
      }
    }
  },
  // The skin is made of flat triangles, and a plane through them leaves a zigzag. A blade does not: the edge is drawn towards an even line, on both sides alike
  ease(S) {
    const { X, m, cls, nx, pv, A, B, E, U, V, n } = S,
      seen = new Uint8Array(m),
      big = clamp(S.tear ? 0.004 : 0.011, 0, 1);
    for (let i = 0; i < m; i++) {
      if (cls[i] || seen[i]) continue;
      let j = i;
      while (pv[j] >= 0 && pv[j] !== i) j = pv[j];
      const s = [];
      for (let t = j; t >= 0 && !seen[t]; t = nx[t]) {
        seen[t] = 1;
        s.push(t);
      }
      const k = s.length,
        ring = nx[s[k - 1]] === s[0];
      if (k < 5) continue;
      // the corners: where each edge begins, and of an open strand its end
      const c = ring ? k : k + 1,
        P = new Float64Array(c * 3),
        Q = new Float64Array(c * 3),
        O = new Float64Array(c * 3);
      for (let q = 0; q < c; q++) for (let e = 0; e < 3; e++) P[q * 3 + e] = O[q * 3 + e] = q < k ? X[s[q] * 8 + e] : X[s[k - 1] * 8 + 3 + e];
      for (let pass = 0; pass < 5; pass++) {
        for (let q = 0; q < c; q++) {
          const a = ((ring ? q + c - 1 : max(0, q - 1)) % c) * 3,
            b = ((ring ? q + 1 : min(c - 1, q + 1)) % c) * 3,
            o = q * 3,
            // the nearer neighbour counts for more, so that where the edges are short little moves
            la = hyp(P[o] - P[a], P[o + 1] - P[a + 1]) + 1e-5,
            lb = hyp(P[o] - P[b], P[o + 1] - P[b + 1]) + 1e-5,
            w = la / (la + lb),
            f = !ring && (q === 0 || q === c - 1) ? 0 : pass & 1 ? -0.34 : 0.62; // (out again a little each time, or a round limb would shrink)
          for (let e = 0; e < 3; e++) Q[o + e] = P[o + e] + (P[a + e] + (P[b + e] - P[a + e]) * w - P[o + e]) * f;
        }
        P.set(Q);
      }
      for (let q = 0; q < c; q++) {
        const o = q * 3,
          d = [P[o] - O[o], P[o + 1] - O[o + 1], P[o + 2] - O[o + 2]],
          l = hyp(d[0], d[1], d[2]),
          f = l > big ? big / l : 1;
        for (let e = 0; e < 3; e++) d[e] *= f;
        const mv = (t, e) => {
          for (let u = 0; u < 3; u++) X[t * 8 + e * 3 + u] += d[u];
          for (const [M, v] of [
            [A, E.v[t * 5 + 1 + e]],
            [B, E.v[t * 5 + 3 + e]],
          ])
            for (let u = 0; u < 3; u++) M.u16[v * 14 + u] = clamp(M.u16[v * 14 + u] + (U[u] * d[0] + V[u] * d[1] + n[u] * d[2]) * M.k, 0, 65535);
        };
        if (q < k) mv(s[q], 0);
        if (ring) mv(s[(q + k - 1) % k], 1);
        else if (q) mv(s[q - 1], 1);
      }
    }
  },
  // the strands of one kind, joined into outlines
  chain(S, k) {
    const { X, m, cls, nx, pv, br } = S,
      rag = this.rags(S.h);
    let some = 0,
      lo = 1e9,
      hi = -1e9;
    for (let i = 0; i < m; i++) {
      if (cls[i] !== k) continue;
      some++;
      lo = min(lo, X[i * 8], X[i * 8 + 1]);
      hi = max(hi, X[i * 8], X[i * 8 + 1]);
    }
    if (!some) return [];
    // The baker leaves out skin that is hidden inside another part, so an outline has gaps where one part dips into the next: join the ends that lie nearest,
    // first those of one shell, then of different ones
    const join = (lim, one) => {
      // open strands, the longest of them: scraps are left as they are
      const O = [];
      for (let i = 0; i < m; i++) {
        if (cls[i] !== k || pv[i] >= 0) continue;
        let j = i,
          len = 0;
        for (; ; j = nx[j]) {
          len += hyp(X[j * 8 + 3] - X[j * 8], X[j * 8 + 4] - X[j * 8 + 1]);
          if (nx[j] < 0) break;
        }
        O.push([len, i, j]);
      }
      if (!O.length) return;
      O.sort((a, b) => b[0] - a[0]);
      if (O.length > 60) O.length = 60;
      // the nearest first; whoever finds his place taken looks again
      for (let pass = 0; pass < 9; pass++) {
        const L = [];
        for (const [, , t] of O) {
          if (nx[t] >= 0) continue;
          let b = -1,
            bd = lim * lim;
          for (const [, w] of O) {
            if (pv[w] >= 0 || (S.isl[t] !== S.isl[w] && (one || rag[S.isl[t]] !== rag[S.isl[w]]))) continue;
            const x = X[t * 8 + 3] - X[w * 8],
              y = X[t * 8 + 4] - X[w * 8 + 1],
              z = (X[t * 8 + 5] - X[w * 8 + 2]) * 0.5,
              d = x * x + y * y + z * z;
            if (d < bd && (t !== w || d < 1.6e-5)) {
              bd = d;
              b = w;
            }
          }
          if (b >= 0) L.push([bd, t, b]);
        }
        if (!L.length) break;
        L.sort((a, b) => a[0] - b[0]);
        for (const [d, t, w] of L)
          if (nx[t] < 0 && pv[w] < 0) {
            nx[t] = w;
            pv[w] = t;
            br[t] = d > 6.4e-7 ? 1 : 0;
          }
      }
    };
    join((hi - lo) * (k === 3 ? 0.3 : k ? 0.1 : 0.45), true);
    if (!k) join((hi - lo) * 0.42, false);
    const seen = new Uint8Array(m),
      out = [];
    for (let i = 0; i < m; i++) {
      if (cls[i] !== k || seen[i]) continue;
      let j = i;
      while (pv[j] >= 0 && pv[j] !== i) j = pv[j];
      const s = [];
      let t = j,
        ar = 0,
        len = 0,
        cx = 0,
        cy = 0,
        cz = 0;
      do {
        seen[t] = 1;
        s.push(t);
        const a = t * 8,
          l = hyp(X[a + 3] - X[a], X[a + 4] - X[a + 1]) + 1e-7;
        len += l;
        cx += (X[a] + X[a + 3]) * 0.5 * l;
        cy += (X[a + 1] + X[a + 4]) * 0.5 * l;
        cz += (X[a + 2] + X[a + 5]) * 0.5 * l;
        t = nx[t];
      } while (t >= 0 && !seen[t]);
      let miss = 0,
        gaps = 0,
        off = 0;
      cz /= len;
      for (let q = 0; q < s.length; q++) {
        const a = s[q] * 8,
          b = s[(q + 1) % s.length] * 8;
        ar += X[a] * X[b + 1] - X[b] * X[a + 1];
        off += abs(X[a + 2] - cz) / s.length;
        if (br[s[q]] && (t === j || q < s.length - 1)) {
          gaps++;
          miss += hyp(X[b] - X[a + 3], X[b + 1] - X[a + 4]);
        }
      }
      // miss: how much of it was not there; off: how far it strays from a plane
      out.push({ s, closed: t === j, area: ar / 2, len, x: cx / len, y: cy / len, z: cz, isl: S.isl[j], k, miss, gaps, off: off + abs(cz) * 0.5 });
    }
    return out;
  },
  // which outlines make the face, which are only bits of skin, and what is sleeves and hems
  choose(S, own, soft) {
    const { o, h } = S,
      is = o.inside.is || 'meat',
      rag = this.rags(h);
    let big = null,
      bw = 0;
    // a rag of hide that hangs over the limb is not the limb: it counts only where there is nothing better
    const solid = own.filter(l => l.closed && !rag[l.isl] && l.area > 2.4e-4);
    if (solid.length) own = own.filter(l => !rag[l.isl]);
    for (const l of own) {
      if (!l.closed) continue;
      // of a limb it is the one that goes round its axis; of a trunk the largest. It lies in the plane of the cut, and most of it is there
      const w = ((l.area * (o.whole ? 1 : 1 / (0.12 + pow(hyp(l.x, l.y) / 0.09, 2)))) / (1 + pow(l.off / 0.012, 2))) * pow(l.len / (l.len + l.miss), 1.5);
      if (l.area > 1.6e-4 && w > bw) {
        bw = w;
        big = l;
      }
    }
    S.outer = null;
    S.clad = 0;
    S.solid = S.turns = false;
    S.T = 0.003;
    if ((!big || big.area < 1.6e-4) && !o.gear) {
      // nothing but clothes was cut: if a garment is as thick as a limb, the limb is in it
      const per = new Map();
      for (const l of soft) {
        if (!l.closed) continue;
        const q = per.get(l.isl) || per.set(l.isl, { a: 0, len: 0, l: [] }).get(l.isl);
        q.a += l.area;
        q.len += l.len;
        q.l.push(l);
      }
      let best = null;
      for (const q of per.values()) if ((2 * q.a) / q.len > 0.011 && q.a > 6e-4 && (!best || q.a > best.a)) best = q;
      if (best) {
        big = null;
        for (const l of best.l) {
          if (!big || l.area > big.area) big = l;
          l.used = 1;
        }
        const a = this.most(S, big);
        own = own.concat(best.l);
        S.outer = a;
        if (is !== 'hollow' && is !== 'rope') S.clad = 0.003; // under it there is a skin of its own
      }
    }
    S.lips = [];
    S.plugs = [];
    S.loops = [];
    if (!big) return;
    if (!S.outer) S.outer = this.most(S, big);
    S.big = big;
    // what is made of rope is made of many turns, each a shell of its own: all of them that were cut are the face
    const r = Math.sqrt(abs(big.area) / PI),
      turns = (S.turns = S.outer === 'rope' && (is === 'hollow' || is === 'rope'));
    for (const l of own) {
      const far = hyp(l.x - big.x, l.y - big.y),
        thick = (2 * abs(l.area)) / l.len; // rags are all edge: they have no inside to show
      if (l === big || (l.closed && (turns || l.isl === big.isl) && l.off < (turns ? 0.06 : 0.03) && abs(l.area) > max(2e-4, big.area * (turns ? 0.01 : 0.05)) && far < r * 3 && thick > 0.007 && (l.area > 0 || far < r * 1.2))) {
        S.loops.push(l);
        // its inner side was cut too: then what lies between the two is the wall, and the hollow is really there
        if (turns && l.area < -big.area * 0.1) S.solid = true;
      } else if (l.closed && l.area > 6e-6 && l.miss < l.len * 0.2 && l.off < 0.03) S.plugs.push(l);
      if (!l.used || S.clad) S.lips.push(l);
    }
    if (big.area < 1.2e-4) {
      S.plugs.push(big);
      S.loops = [];
    }
    S.fleshy = !['hollow', 'wood', 'rope', 'stone', 'silt', 'marrow'].includes(is);
  },
  // skin is stretched over a body: once it is cut it draws back from the cut, here more and there less, and what it covered stands bare
  shrink(S, own) {
    const { A, B, E, X, n, dl } = S,
      r = S.rnd,
      R_ = Math.sqrt(max(S.big.area, 1e-5) / PI),
      amp = clamp(R_ * 0.075, 0.0012, 0.0058) * (1 + S.tear * 2),
      a = 1.5 / R_,
      f = [r(TAU), r(TAU), r(TAU), r(TAU)],
      push = (M, v, k) => {
        const u = v * 14;
        for (let c = 0; c < 3; c++) M.u16[u + c] = clamp(M.u16[u + c] + n[c] * k * M.k, 0, 65535);
      };
    for (const l of own)
      for (const i of l.s)
        for (let e = 0; e < 2; e++) {
          const x = X[i * 8 + e * 3],
            y = X[i * 8 + e * 3 + 1],
            q = 0.5 + 0.3 * Math.sin(x * a + y * a * 0.7 + f[0]) + 0.24 * Math.sin(y * a * 1.7 - x * a * 1.1 + f[1]) + 0.14 * Math.sin(x * a * 3.7 + y * a * 2.9 + f[2]) + 0.08 * Math.sin(x * a * 7.3 - y * a * 6.1 + f[3]),
            d = (dl[i * 2 + e] = amp * clamp(q, 0.03, 1.2));
          push(A, E.v[i * 5 + 1 + e], -d);
          push(B, E.v[i * 5 + 3 + e], d);
        }
  },
  most(S, l) {
    const n = {};
    let b = null;
    for (const s of l.s) {
      const a = S.mat[s];
      n[a] = (n[a] || 0) + 1;
      if (!b || n[a] > n[b]) b = a;
    }
    return b;
  },
  // ───── a net over the face: how far each place in it is from the outline, and which edge is nearest
  grid(S) {
    const { X, loops } = S,
      F = (this.F = this.F || new Float32Array((SEC_EDGE + 8) * 8)),
      total = loops.reduce((a, l) => a + l.len, 0);
    for (const l of loops) l.bulge = S.o.whole ? 0 : 0.42 * smooth(0.12, 0.3, l.miss / (l.len + l.miss));
    let ne = 0,
      x0 = 1e9,
      y0 = 1e9,
      x1 = -1e9,
      y1 = -1e9,
      za = 0,
      zl = 0;
    S.F = F;
    S.src = new Int32Array(SEC_EDGE + 8);
    // the outline in few enough edges: a corner is kept, a nearly straight run is one edge
    const add = (a, b, da, db, i) => {
      if (ne >= SEC_EDGE) return;
      const e = ne * 8,
        l2 = hyp(b[0] - a[0], b[1] - a[1]);
      if (l2 < 1e-5) return;
      for (let c = 0; c < 3; c++) {
        F[e + c] = a[c];
        F[e + 3 + c] = b[c];
      }
      F[e + 6] = da;
      F[e + 7] = db;
      S.src[ne++] = i;
      x0 = min(x0, a[0]);
      x1 = max(x1, a[0]);
      y0 = min(y0, a[1]);
      y1 = max(y1, a[1]);
      za += ((a[2] + b[2]) / 2) * l2;
      zl += l2;
    };
    for (const l of loops) {
      const room = max(8, floor(([90, 140, SEC_EDGE][R.q] * l.len) / total) - min(l.gaps * (l.bulge ? 5 : 1), 24) - 1),
        s = l.s,
        m = s.length,
        at = i => s[i % m] * 8;
      let K = null;
      for (let tol = 0.0005; !K || K.length > room; tol *= 1.6) {
        K = [0];
        for (let i = 0, j = 1; j < m; j++) {
          // may the run that starts at i go on past j?
          const a = at(i),
            b = at(j + 1),
            dx = X[b] - X[a],
            dy = X[b + 1] - X[a + 1],
            ll = hyp(dx, dy) || 1e-6;
          let ok = !S.br[s[j - 1]] && !S.br[s[j]] && j - i < 40;
          for (let q = i + 1; ok && q <= j; q++) ok = abs((X[at(q)] - X[a]) * dy - (X[at(q) + 1] - X[a + 1]) * dx) / ll < tol && (X[at(q)] - X[a]) * dx + (X[at(q) + 1] - X[a + 1]) * dy > 0;
          if (!ok) K.push((i = j));
        }
        if (tol > 0.05) {
          K.length = min(K.length, room);
          break;
        }
      }
      for (let i = 0; i < K.length; i++) {
        const p = s[K[i]],
          q = s[(K[(i + 1) % K.length] + m - 1) % m], // the last edge of the run
          n_ = s[K[(i + 1) % K.length]],
          a = [X[p * 8], X[p * 8 + 1], X[p * 8 + 2]],
          b = [X[q * 8 + 3], X[q * 8 + 4], X[q * 8 + 5]],
          c = [X[n_ * 8], X[n_ * 8 + 1], X[n_ * 8 + 2]],
          gap = S.br[q] ? hyp(c[0] - b[0], c[1] - b[1]) : 0;
        if (gap < 0.0015) add(a, c, S.dl[p * 2], S.dl[n_ * 2], p);
        else {
          add(a, b, S.dl[p * 2], S.dl[q * 2 + 1], p);
          // here skin was missing. If much of a limb was hidden, what is missing is as round as what is there
          const h = l.bulge && gap > 0.01 ? gap * l.bulge : 0,
            N = h ? 5 : 1;
          let u = b,
            du = S.dl[q * 2 + 1];
          for (let k = 1; k <= N; k++) {
            const f = k / N,
              o = (h * Math.sin(f * PI)) / gap,
              w = k === N ? c : [lerp(b[0], c[0], f) + (c[1] - b[1]) * o, lerp(b[1], c[1], f) - (c[0] - b[0]) * o, lerp(b[2], c[2], f)],
              dw = k === N ? S.dl[n_ * 2] : 0;
            add(u, w, du, dw, k * 2 > N ? n_ : q);
            u = w;
            du = dw;
          }
        }
      }
    }
    S.ne = ne;
    S.zm = za / (zl || 1);
    S.cx = (x0 + x1) / 2;
    S.cy = (y0 + y1) / 2;
    const w = x1 - x0,
      t = y1 - y0,
      size = max(w, t);
    S.hs = size / 2 + max(0.004, size * 0.02);
    const st = (S.st = max(size / [22, 32, 46][R.q], [0.004, 0.0028, 0.0021][R.q], max(w, t) / (SEC_GRID - 5))),
      nx = (S.nx = min(SEC_GRID, Math.ceil(w / st) + 3)),
      ny = (S.ny = min(SEC_GRID, Math.ceil(t / st) + 3)),
      gx = (S.gx = S.cx - ((nx - 1) / 2) * st),
      gy = (S.gy = S.cy - ((ny - 1) / 2) * st),
      G = this.G || (this.G = { D: new Float32Array(SEC_GRID * SEC_GRID), N: new Int16Array(SEC_GRID * SEC_GRID), W: new Int8Array(SEC_GRID * SEC_GRID), T: new Float32Array(SEC_GRID * SEC_GRID), B: new Float32Array(SEC_GRID * SEC_GRID), Hs: new Float32Array(SEC_GRID * SEC_GRID), Hf: new Float32Array(SEC_GRID * SEC_GRID), Z: new Uint8Array(SEC_GRID * SEC_GRID) }),
      { D, N, W, T } = G,
      all = nx * ny;
    S.G = G;
    D.fill(1e9, 0, all);
    N.fill(-1, 0, all);
    W.fill(0, 0, all);
    const try_ = (k, x, y, e) => {
      const a = e * 8,
        bx = F[a + 3] - F[a],
        by = F[a + 4] - F[a + 1],
        px = x - F[a],
        py = y - F[a + 1],
        u = clamp((px * bx + py * by) / (bx * bx + by * by || 1), 0, 1),
        d = (px - bx * u) * (px - bx * u) + (py - by * u) * (py - by * u);
      if (d < D[k]) {
        D[k] = d;
        N[k] = e;
        T[k] = u;
      }
    };
    for (let e = 0; e < ne; e++) {
      const a = e * 8,
        ax = (F[a] - gx) / st,
        ay = (F[a + 1] - gy) / st,
        bx = (F[a + 3] - gx) / st,
        by = (F[a + 4] - gy) / st,
        j0 = max(0, floor(min(ay, by) - 1.3)),
        j1 = min(ny - 1, Math.ceil(max(ay, by) + 1.3)),
        i0 = max(0, floor(min(ax, bx) - 1.3)),
        i1 = min(nx - 1, Math.ceil(max(ax, bx) + 1.3));
      for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) try_(j * nx + i, gx + i * st, gy + j * st, e);
      // how often the outline goes round a place: each row counts the edges it has crossed
      if (ay === by) continue;
      const up = by > ay ? 1 : -1;
      for (let j = max(0, Math.ceil(min(ay, by))); j < ny && j < max(ay, by); j++) {
        const x = ax + ((j - ay) / (by - ay)) * (bx - ax),
          i = max(0, Math.ceil(x));
        if (i < nx) W[j * nx + i] += up;
      }
    }
    for (let j = 0; j < ny; j++) {
      let w = 0;
      for (let i = 0; i < nx; i++) W[j * nx + i] = w = w + W[j * nx + i];
    }
    // the outline runs so that the inside is to its left: a row that has crossed it going down is in
    for (let k = 0; k < all; k++) W[k] = W[k] < 0 ? 1 : 0;
    for (let pass = 0; pass < 2; pass++) {
      for (let j = 0; j < ny; j++)
        for (let i = 0; i < nx; i++) {
          const k = j * nx + i,
            x = gx + i * st,
            y = gy + j * st;
          if (i && N[k - 1] >= 0) try_(k, x, y, N[k - 1]);
          if (j && N[k - nx] >= 0) try_(k, x, y, N[k - nx]);
          if (i && j && N[k - nx - 1] >= 0) try_(k, x, y, N[k - nx - 1]);
        }
      for (let j = ny - 1; j >= 0; j--)
        for (let i = nx - 1; i >= 0; i--) {
          const k = j * nx + i,
            x = gx + i * st,
            y = gy + j * st;
          if (i < nx - 1 && N[k + 1] >= 0) try_(k, x, y, N[k + 1]);
          if (j < ny - 1 && N[k + nx] >= 0) try_(k, x, y, N[k + nx]);
          if (i && j < ny - 1 && N[k + nx - 1] >= 0) try_(k, x, y, N[k + nx - 1]);
        }
    }
    let area = 0,
      deep = 0,
      mx = 0,
      my = 0;
    for (let j = 0; j < ny; j++)
      for (let i = 0; i < nx; i++) {
        const k = j * nx + i;
        D[k] = Math.sqrt(D[k]) * (W[k] ? 1 : -1);
        if (W[k]) {
          area++;
          mx += i;
          my += j;
          if (D[k] > deep) deep = D[k];
        }
      }
    S.area = area * st * st;
    S.R = Math.sqrt(S.area / PI);
    S.deep = max(deep, 0.002);
    S.mx = area ? gx + (mx / area) * st : S.cx;
    S.my = area ? gy + (my / area) * st : S.cy;
  },
  // how far inside a place of the plane is
  din(S, x, y) {
    const i = (x - S.gx) / S.st,
      j = (y - S.gy) / S.st;
    if (i < 0 || j < 0 || i >= S.nx - 1 || j >= S.ny - 1) return -1;
    const a = i | 0,
      b = j | 0,
      u = i - a,
      v = j - b,
      k = b * S.nx + a,
      D = S.G.D;
    return lerp(lerp(D[k], D[k + 1], u), lerp(D[k + S.nx], D[k + S.nx + 1], u), v);
  },
  // move a round thing until it lies inside with room to spare; false if it cannot
  tuck(S, q, room) {
    for (let i = 0; i < 14; i++) {
      const d = this.din(S, q.x, q.y);
      if (d >= room) return true;
      const e = S.st,
        gx = this.din(S, q.x + e, q.y) - this.din(S, q.x - e, q.y),
        gy = this.din(S, q.x, q.y + e) - this.din(S, q.x, q.y - e),
        l = hyp(gx, gy);
      if (l < 1e-6) {
        q.x = lerp(q.x, S.mx, 0.3);
        q.y = lerp(q.y, S.my, 0.3);
        continue;
      }
      const k = min((room - d) * 0.8 + e * 0.2, S.R * 0.4) / l;
      q.x += gx * k;
      q.y += gy * k;
    }
    return this.din(S, q.x, q.y) >= room * 0.7;
  },
  // ───── what lies where. Everything is in metres in the plane of the cut
  plan(S) {
    const { h, o, U, V, n, c, rnd: r } = S,
      I = (S.I = { ...(INSIDE[o.inside.is] || INSIDE.meat), ...o.inside }),
      I0 = INSIDE[o.inside.is] || INSIDE.meat,
      look = (S.look = S.solid ? 6 : I.look),
      M = MATTER[S.outer] || MATTER.skin,
      R_ = S.R,
      flesh = (S.fleshy = look <= 2 || look === 13 || (look === 10 && (I.fibre || 0) > 0.3)),
      bony = (flesh && look !== 13) || !!o.inside.bone; // what is wood, wax or stone all through has none, whatever carries it when it walks
    S.T = flesh ? (S.outer === 'skin' || S.outer === 'flesh' ? clamp(M.T, 0.0016, 0.004) * lerp(0.5, 0.74, sat(R_ / 0.09)) : 0.003) : look === 4 ? clamp(M.T, 0.008, 0.06) : M.T > 0.2 ? 0.002 : M.T;
    S.fat = min((I.fat[3] === undefined ? I0.fat[3] : I.fat[3]) * clamp(R_ / 0.055, 0.35, 1.5), S.deep * 0.5);
    const im = vec => [vdot(vec, U), vdot(vec, V), vdot(vec, n)],
      bones = [],
      all = bony ? Skeleton.of(h) : [],
      rods = o.bowl ? [] : all,
      zm = S.zm;
    if (o.bowl) this.bared(S, all);
    let ribs = 0,
      spine = null;
    for (const q of rods) {
      const a = im(vsub(q.a, c)),
        b = im(vsub(q.b, c));
      let t;
      if (a[2] > zm !== b[2] > zm) t = (a[2] - zm) / (a[2] - b[2]);
      else if (abs(a[2] - zm) < (q.spine ? 0.022 : 0.006)) t = 0;
      else if (abs(b[2] - zm) < (q.spine ? 0.022 : 0.006)) t = 1;
      else continue;
      const x = lerp(a[0], b[0], t),
        y = lerp(a[1], b[1], t);
      if (this.din(S, x, y) < -max(0.012, lerp(q.ra, q.rb, t) * 1.6) || (q.spine && spine)) continue; // it goes through something else
      const ax = vnorm(vsub(b, a)),
        e = { x, y, r: lerp(q.ra, q.rb, t), ax: ax[2] < 0 ? vmul(ax, -1) : ax, k: q.spine ? 3 : q.rib ? 2 : abs(q.ra / q.rb - 1) > 0.2 && (q.ra > q.rb ? t < 0.6 : t > 0.4) ? 1 : 0, sd: r() };
      // one that lies along the cut would show its whole length
      const flat = hyp(e.ax[0], e.ax[1]),
        up = e.k === 3 ? 0.92 : e.k === 2 ? 0.66 : 0.5;
      if (e.ax[2] < up) e.ax = vnorm([e.ax[0], e.ax[1], (flat * up) / Math.sqrt(1 - up * up)]);
      if (q.spine) spine = e;
      if (q.rib) ribs++;
      bones.push(e);
    }
    const trunk = (S.trunk = flesh && (o.whole || ribs > 2) ? 1 : 0),
      neck = (S.neck = flesh && !trunk && o.id === 'head' ? 1 : 0);
    // two joints of one limb meet here: one bone is enough
    bones.sort((a, b) => b.k - a.k || b.r - a.r);
    for (let i = 0; i < bones.length; i++) for (let j = bones.length - 1; j > i; j--) if (hyp(bones[i].x - bones[j].x, bones[i].y - bones[j].y) < (bones[i].r + bones[j].r) * 0.85) bones.splice(j, 1);
    const bk = Skeleton.defs[h.foe && h.foe.kindName],
      w = im((bk && bk.back) || [0, 0, -1]),
      wl = hyp(w[0], w[1]);
    // a creature with bones in it has one here too, even if the rig says nothing of it. In a trunk that is the spine, and it runs down the back
    if (flesh && !(trunk ? spine : bones.some(b => b.k !== 2)) && rods.length && R_ > 0.012) {
      const e = { x: S.mx + r(-0.12, 0.12) * R_, y: S.my + r(-0.12, 0.12) * R_, r: clamp(R_ * (trunk ? 0.2 : neck ? 0.24 : 0.26), 0.004, 0.036), ax: [0, 0, 1], k: neck || trunk ? 3 : 0, sd: r() };
      if (neck || trunk) spine = e;
      if (trunk && wl > 0.3)
        for (let i = 0; i < 60 && this.din(S, e.x + (w[0] / wl) * 0.004, e.y + (w[1] / wl) * 0.004) > e.r * 1.9 + S.T; i++) {
          e.x += (w[0] / wl) * 0.004;
          e.y += (w[1] / wl) * 0.004;
        }
      bones.unshift(e);
    }
    S.back = [0, 0];
    if (spine) {
      // the side the spine is on is the back
      const d = hyp(spine.x - S.mx, spine.y - S.my);
      S.back = wl > 0.3 ? [w[0] / wl, w[1] / wl] : d > 0.005 ? [(spine.x - S.mx) / d, (spine.y - S.my) / d] : [0, -1];
      if (neck) spine.r = min(spine.r, S.deep * 0.42);
    }
    const lay = S.T + S.fat * 0.6;
    S.bones = bones.filter(b => {
      const lim = b.k === 3 ? S.deep * 0.45 : b.k === 2 ? S.deep * 0.3 : S.deep * 0.5;
      b.r = min(b.r, lim);
      for (const l of S.shown) if (b.k === 2 && hyp(l.x - b.x, l.y - b.y) < b.r * 2.5) return false; // that rib is there to be seen already
      return b.r > 0.0015 && this.tuck(S, b, b.k === 2 ? b.r + lay + 0.002 : min(S.deep * 0.97, b.r * (b.k === 3 ? 1.7 : 1.25) + lay));
    });
    if (S.bones.length > 40) S.bones.length = 40;
    // bone that is part of the body's own surface is painted where it is, and its end shows the picture
    for (const l of S.shown) S.bones.push({ x: l.x, y: l.y, r: Math.sqrt(l.area / PI) * 1.04, ax: [0, 0, 1], k: 2, sd: r(), own: 1 });
    for (const l of S.shown) l.pic = 1;
    S.wall = trunk ? lay + clamp(R_ * 0.17, 0.012, 0.045) : 0;
    S.bundles = [];
    S.vessels = [];
    S.organs = [];
    if (flesh) {
      trunk ? this.trunk(S, spine, ribs) : this.limb(S, neck, spine);
    } else if (look === 6 || (look === 4 && (S.outer === 'rope' || S.outer === 'cloth'))) this.ropes(S, look === 4);
  },
  // a place in the face where `ok` holds and that lies furthest from what is there already
  far(S, L, ok, tries, w = 0) {
    const r = S.rnd;
    let b = null,
      bd = -1e9;
    for (let i = 0; i < tries; i++) {
      const x = S.cx + r(-1, 1) * S.hs,
        y = S.cy + r(-1, 1) * S.hs,
        d = this.din(S, x, y);
      if (d <= 0 || !ok(x, y, d)) continue;
      let q = min(d * 1.7, S.R);
      for (const p of L) q = min(q, hyp(p.x - x, p.y - y) - (p.r || 0) * 0.8 - w);
      if (q > bd) {
        bd = q;
        b = { x, y, d, gap: q };
      }
    }
    return b;
  },
  bundle(S, x, y, size, a, long, back) {
    const r = S.rnd;
    S.bundles.push({ x, y, size, a, long, tint: r(0.15, 0.95), back, grain: r(0.75, 1.4) * clamp(S.R / 0.045, 0.7, 1.15), turn: r(-1.2, 1.2) });
  },
  limb(S, neck, spine) {
    const r = S.rnd,
      R_ = S.R;
    if (S.look === 13) {
      // the arm of a squid: one thick cord of nerve down its middle, a vessel beside it, and fine ones further out
      const x = S.mx + r(-0.08, 0.08) * R_,
        y = S.my + r(-0.08, 0.08) * R_,
        a = r(TAU);
      S.vessels.push({ x, y, r: R_ * r(0.15, 0.19), ty: 2, sd: r(0.02, 0.98) }, { x: x + cos(a) * R_ * 0.24, y: y + sin(a) * R_ * 0.24, r: R_ * 0.055, ty: 0, sd: r(0.02, 0.98) });
      for (let i = 0; i < 5; i++) S.vessels.push({ x: x + cos(a + 0.9 + i * 1.05) * R_ * r(0.42, 0.56), y: y + sin(a + 0.9 + i * 1.05) * R_ * r(0.42, 0.56), r: R_ * r(0.016, 0.03), ty: r() < 0.5 ? 1 : 2, sd: r(0.02, 0.98) });
      return;
    }
    const in_ = S.T + S.fat,
      K = S.bones.filter(b => b.k !== 2),
      cnt = clamp(round(4.6 + R_ * 92 + r(-1.2, 2.2)), 4, neck ? 16 : 15),
      L = K.map(b => ({ x: b.x, y: b.y, r: b.r * 1.15 })),
      pull = clamp(R_ * 0.11, 0.0012, 0.0085) * (1 + S.tear * 1.2);
    for (let i = 0; i < cnt; i++) {
      const p = this.far(S, L, (x, y, d) => d > in_ + R_ * 0.12 && !K.some(b => hyp(b.x - x, b.y - y) < b.r * 1.25), 26);
      if (!p) break;
      const a = atan2(p.y - S.my, p.x - S.mx) + PI / 2 + r(-0.6, 0.6);
      // the outer ones have further to draw back than those that hold on to the bone
      this.bundle(S, p.x, p.y, r(0.72, 1.3), a, r(1.05, 1.95), -pull * (0.25 + 1.1 * r() * (1 - 0.55 * sat(p.d / (S.deep || 1)))));
      L.push({ x: p.x, y: p.y, r: 0 });
    }
    // vessels keep together, beside the bone and between the bundles
    const b0 = K[0] || { x: S.mx, y: S.my, r: R_ * 0.1 },
      ok = (x, y, d) => d > in_ + R_ * 0.18 && !K.some(b => hyp(b.x - x, b.y - y) < b.r * 1.3 + R_ * 0.07),
      put = (x, y, q, ty, m = 1) => S.vessels.push({ x, y, r: q * m, ty, sd: r(0.02, 0.98) }),
      vr = clamp(R_ * 0.05, 0.0011, 0.0036);
    for (let i = 0; i < (R_ > 0.02 ? (R_ > 0.055 ? 3 : 2) : 1); i++) {
      let best = null,
        bs = -1e9;
      for (let t = 0; t < 22; t++) {
        const a = r(TAU),
          q = b0.r * 1.3 + r(0.12, 0.6) * (S.deep - b0.r),
          x = b0.x + cos(a) * q,
          y = b0.y + sin(a) * q;
        if (!ok(x, y, this.din(S, x, y))) continue;
        const s = -this.border(S, x, y) * 3 + min(...S.vessels.map(v => hyp(v.x - x, v.y - y)), R_) * 0.6;
        if (s > bs) (bs = s), (best = [x, y, a]);
      }
      if (!best) break;
      const [x, y, a] = best,
        k = i ? 0.62 : 1,
        t = a + PI / 2;
      put(x, y, vr * k, 0);
      put(x + cos(t) * vr * 2.7 * k, y + sin(t) * vr * 2.7 * k, vr * r(1.15, 1.6) * k, 1);
      if (i || r() < 0.4) put(x - cos(t) * vr * 2.2 * k, y - sin(t) * vr * 2.2 * k, vr * r(0.8, 1.2) * k, 1);
      put(x + cos(a) * vr * 2.2 * k, y + sin(a) * vr * 2.2 * k, vr * r(0.6, 0.95) * k, 2);
    }
    // a few small veins under the skin, and a sinew or two
    for (let i = 0, k = round(r(2, 5)); i < k; i++) {
      const p = this.far(S, S.vessels, (x, y, d) => d > S.T * 1.4 && d < S.T + S.fat * 0.9 + 0.0015, 18);
      if (p) put(p.x, p.y, clamp(R_ * 0.022, 0.0007, 0.0014) * r(0.8, 1.4), 1);
    }
    for (let i = 0, k = round(r(0, 2.4)); i < k; i++) {
      const p = this.far(S, S.vessels, ok, 18);
      if (p) put(p.x, p.y, vr * r(1, 1.9), 3);
    }
    if (neck && spine) {
      // the windpipe before the spine, the gullet between them
      const f = [-S.back[0], -S.back[1]],
        q = { x: spine.x + f[0] * (spine.r * 1.2 + R_ * 0.36), y: spine.y + f[1] * (spine.r * 1.2 + R_ * 0.36) };
      if (this.tuck(S, q, R_ * 0.24)) put(q.x, q.y, R_ * 0.19, 4);
      put(lerp(q.x, spine.x, 0.52), lerp(q.y, spine.y, 0.52), R_ * 0.085, 5);
      for (const s of [-1, 1]) {
        put(q.x + s * f[1] * R_ * 0.42, q.y - s * f[0] * R_ * 0.42, R_ * 0.062, 0);
        put(q.x + s * f[1] * R_ * 0.58, q.y - s * f[0] * R_ * 0.55, R_ * 0.085, 1);
      }
    }
  },
  // the border between two bundles: how far off it is. The painter works it out in the same way
  border(S, x, y) {
    let f1 = 1e3,
      f2 = 1e3,
      ax = 0,
      ay = 0,
      bx = 0,
      by = 0,
      id = -1;
    for (let i = 0; i < S.bundles.length; i++) {
      const b = S.bundles[i],
        c = b.c === undefined ? (b.c = Math.cos(b.a)) : b.c,
        s = b.s === undefined ? (b.s = Math.sin(b.a)) : b.s,
        px = x - b.x,
        py = y - b.y,
        u = c * px + s * py,
        v = (-s * px + c * py) * b.long,
        l = Math.sqrt(u * u + v * v) + 1e-6,
        f = l / b.size,
        gx = (u * c - v * b.long * s) / (l * b.size),
        gy = (u * s + v * b.long * c) / (l * b.size);
      if (f < f1) {
        f2 = f1;
        bx = ax;
        by = ay;
        f1 = f;
        ax = gx;
        ay = gy;
        id = i;
      } else if (f < f2) {
        f2 = f;
        bx = gx;
        by = gy;
      }
    }
    this.bid = id;
    return f2 > 999 ? 1 : (f2 - f1) / max(hyp(bx - ax, by - ay), 1e-3);
  },
  trunk(S, spine, ribs) {
    const r = S.rnd,
      R_ = S.R,
      in_ = S.T + S.fat,
      mid = (in_ + S.wall) / 2,
      F = S.F,
      gap = S.wall * 1.9;
    // the wall: flat muscles, one beside the other, all the way round
    let acc = gap * r(0.2, 0.9);
    for (let e = 0; e < S.ne && S.bundles.length < 30; e++) {
      const a = e * 8,
        dx = F[a + 3] - F[a],
        dy = F[a + 4] - F[a + 1],
        l = hyp(dx, dy);
      acc += l;
      if (acc < gap || l < 1e-5) continue;
      acc = 0;
      const q = { x: F[a + 3] - (dy / l) * mid, y: F[a + 4] + (dx / l) * mid };
      if (this.din(S, q.x, q.y) < in_) continue;
      this.bundle(S, q.x, q.y, r(0.8, 1.2), atan2(dy, dx) + r(-0.2, 0.2), r(1.5, 2.6), -r(0.001, 0.006));
    }
    const b = S.back,
      s = [-b[1], b[0]],
      put = (x, y, q, ty) => S.vessels.length < 30 && S.vessels.push({ x, y, r: q, ty, sd: r(0.02, 0.98) });
    if (spine) {
      // the thick cords of the back on both sides of it
      for (const k of [-1, 1])
        for (const [u, v, z] of [
          [0.9, 1.9, 1.3],
          [-0.35, 1.75, 1],
        ]) {
          const q = { x: spine.x + b[0] * spine.r * u + s[0] * k * spine.r * v, y: spine.y + b[1] * spine.r * u + s[1] * k * spine.r * v };
          if (this.din(S, q.x, q.y) > in_) this.bundle(S, q.x, q.y, z, atan2(b[1], b[0]) + r(-0.4, 0.4), r(1.1, 1.5), -r(0.001, 0.004));
        }
    }
    // the hollow of it, measured across and from front to back
    const { D } = S.G;
    let u0 = 1e9,
      u1 = -1e9,
      v0 = 1e9,
      v1 = -1e9;
    for (let j = 0; j < S.ny; j++)
      for (let i = 0; i < S.nx; i++) {
        if (D[j * S.nx + i] < S.wall) continue;
        const x = S.gx + i * S.st,
          y = S.gy + j * S.st,
          u = x * s[0] + y * s[1],
          v = x * b[0] + y * b[1];
        u0 = min(u0, u);
        u1 = max(u1, u);
        v0 = min(v0, v);
        v1 = max(v1, v);
      }
    if (u1 <= u0) return;
    const ex = (u1 - u0) / 2,
      ey = (v1 - v0) / 2,
      um = (u0 + u1) / 2,
      vm = (v0 + v1) / 2,
      org = (u, v, a, c, ty, turn = 0) => {
        // u across, v towards the back, in shares of the hollow
        const q = { x: s[0] * (um + u * ex) + b[0] * (vm + v * ey), y: s[1] * (um + u * ex) + b[1] * (vm + v * ey) },
          rm = min(a * ex, c * ey);
        if (!this.tuck(S, q, S.wall + rm * 0.45)) return;
        S.organs.push({ x: q.x, y: q.y, a: a * ex, b: c * ey, turn: atan2(s[1], s[0]) + turn, ty, tint: r(), sd: r() });
      },
      roe = S.I.roe || 0,
      chest = ribs > 3;
    S.chest = chest;
    if (chest) {
      const k = r() < 0.5 ? 1 : -1;
      org(-0.56, r(-0.05, 0.1), r(0.4, 0.46), r(0.72, 0.86), 0, r(-0.2, 0.2));
      org(0.56, r(-0.05, 0.1), r(0.4, 0.46), r(0.72, 0.86), 0, r(-0.2, 0.2));
      org(0.12 * k, -0.42, r(0.3, 0.36), r(0.34, 0.42), 1, r(-0.6, 0.6));
      org(r(-0.1, 0.1), 0.2, 0.12, 0.13, 3);
      if (roe) org(-0.4 * k, -0.62, 0.24, 0.2, 5);
    } else {
      const k = r() < 0.5 ? 1 : -1;
      org(0.5 * k, r(-0.2, 0), 0.5, r(0.55, 0.7), 2, r(-0.3, 0.3));
      org(-0.45 * k, r(-0.45, -0.25), r(0.36, 0.44), r(0.3, 0.38), 4, r(-0.5, 0.5));
      org(-0.55 * k, 0.45, 0.2, 0.27, 6, r(-0.4, 0.4));
      org(0.6 * k, 0.6, 0.18, 0.24, 6, r(-0.4, 0.4));
      if (roe) org(r(-0.2, 0.2), -0.72, 0.3, 0.24, 5);
      for (let i = 0, m = round(r(5, 9)); i < m; i++) {
        const q = r(0.13, 0.19);
        org(r(-0.75, 0.75), r(-0.75, 0.5), q, (q * ex) / ey, 3, r(TAU));
      }
    }
    if (S.organs.length > 24) S.organs.length = 24;
    // the great vessels run down before the spine
    if (spine) {
      const q = clamp(R_ * 0.062, 0.003, 0.012),
        f = spine.r * 1.15 + q;
      put(spine.x - b[0] * f + s[0] * q * 0.9, spine.y - b[1] * f + s[1] * q * 0.9, q, 0);
      put(spine.x - b[0] * f - s[0] * q * 1.7, spine.y - b[1] * f - s[1] * q * 1.7, q * 1.25, 1);
    }
    // small ones under each rib
    for (const e of S.bones) if (e.k === 2 && r() < 0.6) put(e.x + r(-1, 1) * e.r * 1.4, e.y + r(-1, 1) * e.r * 1.4, 0.0012, r() < 0.5 ? 0 : 1);
  },
  // a thing made of rope: the turns of it that were cut through, side by side along the wall, or filling it
  ropes(S, wall) {
    const r = S.rnd,
      F = S.F,
      q = clamp(S.R * 0.28, 0.008, 0.026);
    if (wall) S.T = q * 2.05;
    let acc = 0;
    for (let e = 0; e < S.ne && S.bundles.length < 48; e++) {
      const a = e * 8,
        dx = F[a + 3] - F[a],
        dy = F[a + 4] - F[a + 1],
        l = hyp(dx, dy);
      for (let t = 0; t < l; t += 0.002) {
        acc += 0.002;
        if (acc < q * 2) continue;
        acc = 0;
        const x = F[a] + (dx * t) / l - (dy / l) * q,
          y = F[a + 1] + (dy * t) / l + (dx / l) * q;
        if (this.din(S, x, y) < q * 0.7 || S.bundles.some(b => hyp(b.x - x, b.y - y) < q * 1.5)) continue;
        S.bundles.push({ x, y, size: q * r(0.94, 1.06), a: r(TAU), long: 1, tint: r(), back: 0, grain: 1, turn: r() });
      }
    }
    if (!wall)
      for (let i = 0; i < 40 && S.bundles.length < 60; i++) {
        const p = this.far(S, S.bundles, (x, y, d) => d > q * 2.4, 16);
        if (!p || p.gap < q * 1.5) break;
        S.bundles.push({ x: p.x, y: p.y, size: q * r(0.9, 1.08), a: r(TAU), long: 1, tint: r(), back: 0, grain: 1, turn: r() });
      }
  },
  // ───── the lie of the land. B: the surface the edge went along. What stands above it: Hs as the light is told (the wide shape), Hf where the vertices go.
  // Z: what lies there (0 nothing, 1 skin, 2 fat, 3 muscle, 4 organs, 5 a hollow, 6 bone)
  relief(S) {
    const { D, N, T, W, B, Hs, Hf, Z } = S.G,
      { nx, ny, st, F } = S,
      r = S.rnd,
      in_ = S.T + S.fat,
      hollow = S.look === 4,
      // the skin has drawn back furthest, the outer muscles less, the deep ones least: a stump is a low cone
      cone = S.o.bowl ? 0 : S.trunk ? 0.004 : clamp(S.R * r(0.06, 0.13), 0.0012, 0.012) * (1 + S.tear),
      deep = hollow ? clamp(S.R * 0.9, 0.03, 0.14) : 0,
      bare = 0.004 + S.R * 0.05,
      jag = S.look === 5 || S.look === 9 ? clamp(S.R * 0.12, 0.002, 0.012) : 0,
      wv = r(TAU);
    for (let j = 0; j < ny; j++)
      for (let i = 0; i < nx; i++) {
        const k = j * nx + i,
          near = !W[k] && ((i && W[k - 1]) || (i < nx - 1 && W[k + 1]) || (j && W[k - nx]) || (j < ny - 1 && W[k + nx]) || (i && j && W[k - nx - 1]) || (i < nx - 1 && j && W[k - nx + 1]) || (i && j < ny - 1 && W[k + nx - 1]) || (i < nx - 1 && j < ny - 1 && W[k + nx + 1]));
        Z[k] = 0;
        if (!W[k] && !near) continue;
        const d = max(0, D[k]),
          e = N[k] * 8,
          x = S.gx + i * st,
          y = S.gy + j * st,
          ze = lerp(F[e + 2], F[e + 5], T[k]);
        B[k] = S.o.bowl ? this.bowl(S, x, y, ze, d) : lerp(ze, S.zm, smooth(0, max(S.deep * 0.8, 0.01), d));
        let z = cone * smooth(S.T, S.deep * 0.9, d) - 0.0016 * (1 - smooth(0, S.T * 1.3 + 0.0006, d)) - lerp(F[e + 6], F[e + 7], T[k]) * (1 - smooth(0, bare, d)),
          f = 0,
          q = 1;
        if (d > in_ && S.bundles.length && S.fleshy) {
          const b = this.border(S, x, y);
          f = S.bundles[this.bid].back * smooth(0, 0.0045, min(b, d - in_ + 0.002));
          q = 3;
        } else if (d > S.T) q = 2;
        if (jag) f += jag * (Math.sin(x * 170 + wv) * Math.sin(y * 190 - wv) * 0.6 + Math.sin(x * 410 + y * 230) * 0.4) * smooth(0, 0.01, d);
        if (S.wall && d > S.wall) {
          // the hollow of the body, and the domes of what lies in it
          let g = -0.012;
          for (const p of S.organs) {
            const px = x - p.x,
              py = y - p.y,
              c = Math.cos(p.turn),
              s = Math.sin(p.turn),
              u = (c * px + s * py) / p.a,
              v = (-s * px + c * py) / p.b,
              l = 1 - Math.sqrt(u * u + v * v);
            if (l > 0) g = max(g, -0.010 + 0.011 * Math.sqrt(min(1, l * 2.2)) * min(1, min(p.a, p.b) / 0.03));
          }
          z += g * smooth(0, 0.012, d - S.wall);
          f = 0;
          q = 4;
        }
        if (hollow) {
          z -= deep * smooth(0, 0.6, (d - S.T) / max(S.deep - S.T, 0.004)) + (d > S.T ? 0.004 : 0);
          if (d > S.T) q = 5;
        }
        for (const b of S.bones) {
          const l = hyp(x - b.x, y - b.y);
          if (l < b.r * 1.1) {
            f = lerp(f, 0, 0.8);
            q = 6;
          }
        }
        Hs[k] = z;
        Hf[k] = z + f;
        Z[k] = q;
      }
  },
  // the floor of a place that was hewn out (wounds_hew.js), at x, y of the plane; at its edge it is the skin itself
  bowl(S, x, y, ze, d) {
    const E = S.o.bowl,
      p = [S.U[0] * x + S.V[0] * y, S.U[1] * x + S.V[1] * y, S.U[2] * x + S.V[2] * y];
    return lerp(ze, min(ze, Hew.floor(E, vdot(p, E.s), vdot(p, E.t))), smooth(0, 0.007, d));
  },
  // the bones that run through what was hewn out are left standing in it: from where each comes out of the wall to where it goes in again
  bared(S, rods) {
    const E = S.o.bowl,
      L = (S.rods = []);
    for (const q of rods) {
      if (L.length > 7) break;
      let a = -1,
        b = -1;
      const K = 14;
      for (let i = 0; i <= K; i++) {
        const p = vlerp(q.a, q.b, i / K);
        if (Hew.in(E, p[0], p[1], p[2]) > 0.001) {
          if (a < 0) a = i;
          b = i;
        }
      }
      if (a < 0) continue;
      // only what lies under the skin that was there
      const m = vlerp(q.a, q.b, (a + b) / 2 / K),
        r = lerp(q.ra, q.rb, (a + b) / 2 / K);
      if (vdot(vsub(m, E.c), E.n) > -r * 0.4) continue;
      L.push({ a: vlerp(q.a, q.b, max(0, a - 1.6) / K), b: vlerp(q.a, q.b, min(K, b + 1.6) / K), r, rib: q.rib });
    }
  },
  rod(S, M, q, bone) {
    const K = [6, 7, 10][R.q],
      ax = vnorm(vsub(q.b, q.a)),
      u = vnorm(vcross(ax, abs(ax[1]) < 0.8 ? [0, 1, 0] : [1, 0, 0])),
      v = vcross(ax, u),
      col = S.I.bone || [0.7, 0.62, 0.48],
      rows = [];
    for (let j = 0; j < 4; j++) {
      const f = j / 3,
        c = vlerp(q.a, q.b, f),
        r = q.r * (1 + 0.12 * Math.sin(f * 7 + S.o.seed * 40)),
        w = [];
      for (let i = 0; i < K; i++) {
        const a = (i / K) * TAU,
          n = vadd(vmul(u, Math.cos(a)), vmul(v, Math.sin(a))),
          o = M.put(vmad(c, n, r), n, col, 0.35, 0.95, 0, 0, 0.35, max(0, LAYERS.indexOf('IVORY')), 9, bone);
        this.mark(M, o, ((a * q.r) % 1 + 1) % 1, f, 5, 0.5);
        w.push(o);
      }
      rows.push(w);
    }
    for (let j = 0; j < 3; j++)
      for (let i = 0; i < K; i++) {
        const e = (i + 1) % K;
        M.tri(rows[j][i], rows[j][e], rows[j + 1][e]);
        M.tri(rows[j][i], rows[j + 1][e], rows[j + 1][i]);
      }
  },
  // ───── the picture of it
  paint(S) {
    const t = (this.data.fill(0), this.data),
      put = (r, i, a, b, c, d) => {
        const o = (r * SEC_W + i) * 4;
        t[o] = a;
        t[o + 1] = b;
        t[o + 2] = c;
        t[o + 3] = d;
      },
      { I, F, A, E, h, o } = S,
      fl = h.def.blood || {},
      hs = S.hs,
      side = this.side,
      vel = o.v ? h.turnBind(o.bone || 0, o.v) : [S.rnd(-1, 1), S.rnd(-1, 1), S.rnd(-1, 1)];
    let tx = vdot(vel, S.U),
      ty = vdot(vel, S.V);
    const tl = hyp(tx, ty) || 1;
    tx /= tl;
    ty /= tl;
    const e3 = (r, i, v, w) => put(r, i, v[0], v[1], v[2], w || 0);
    put(0, 0, hs, (o.seed || 0) % 1, S.tear, S.look);
    put(0, 1, S.ne, S.bones.length, S.bundles.length, S.vessels.length);
    put(0, 2, S.organs.length, S.T, S.fat, S.wall);
    put(0, 3, S.gv[0], S.gv[1], S.R, (2 * hs) / side);
    // what is drowned is livid, yet meat must be known for meat: some of the way to red, as bright as it was
    const meat = v => {
      if (S.look > 2) return v;
      const l = v[0] * 0.25 + v[1] * 0.68 + v[2] * 0.07;
      return [lerp(v[0], l * 2.0, 0.6), lerp(v[1], l * 0.36, 0.62), lerp(v[2], l * 0.34, 0.7)];
    };
    const J = S.bundles.length && !S.fleshy ? INSIDE.rope : I; // (a wall of rope is of rope, whatever it holds)
    e3(0, 4, J.fat, I.fibre || 0);
    e3(0, 5, meat(J.flesh), I.sss);
    e3(0, 6, meat(I.deep), 0);
    e3(0, 7, I.bone || [0.7, 0.62, 0.48], 0);
    e3(0, 8, I.organ || I.deep, I.roe || 0);
    e3(0, 9, I.glow || [0, 0, 0], 0);
    e3(0, 10, I.eggs || [0.9, 0.6, 0.3], 0);
    e3(0, 11, fl.col || [0.1, 0.005, 0.004], fl.hot || 0);
    put(0, 12, tx, ty, S.clad, S.look === 4 && S.bundles.length ? 1 : 0);
    put(0, 13, S.back[0], S.back[1], 0, 0);
    const X = S.cx,
      Y = S.cy;
    for (let i = 0; i < S.ne; i++) {
      const a = i * 8,
        v = E.v[S.src[i] * 5 + 1] * 28,
        b = A.b,
        k = x => (b[v + x] / 255) ** 2;
      put(1, i, F[a] - X, F[a + 1] - Y, F[a + 3] - X, F[a + 4] - Y);
      put(2, i, k(12), k(13), k(14), S.T);
    }
    S.bones.forEach((b, i) => {
      put(3, i * 2, b.x - X, b.y - Y, b.r, b.k);
      put(3, i * 2 + 1, b.ax[0], b.ax[1], b.ax[2], b.sd);
    });
    S.bundles.forEach((b, i) => {
      put(4, i * 2, b.x - X, b.y - Y, b.size, b.a);
      put(4, i * 2 + 1, b.long, b.tint, b.grain, b.turn);
    });
    S.vessels.forEach((b, i) => put(5, i, b.x - X, b.y - Y, b.r, b.ty + b.sd));
    S.organs.forEach((b, i) => {
      put(6, i * 2, b.x - X, b.y - Y, b.a, b.b);
      put(6, i * 2 + 1, b.turn, b.ty, b.tint, b.sd);
    });
    // a free pair of layers, or that of the oldest cut
    let at = this.slots.indexOf(null);
    if (at < 0) {
      at = 0;
      for (let i = 1; i < this.slots.length; i++) if (this.slots[i].born < this.slots[at].born) at = i;
    }
    const map = (S.map = { at, refs: 0, born: G.time, hot: fl.hot ? 1 : 0, neu: { blood: 0.62, brine: 0.55, water: 0.35, tar: 0.4, wax: 0.6, oil: 0.6 }[fl.is] || 0.2 });
    this.slots[at] = map;
    const on = [gl.BLEND, gl.DEPTH_TEST, gl.CULL_FACE].filter(k => gl.isEnabled(k)),
      FB = gl.FRAMEBUFFER,
      C0 = gl.COLOR_ATTACHMENT0,
      C1 = gl.COLOR_ATTACHMENT1,
      T2 = gl.TEXTURE_2D;
    for (const k of on) gl.disable(k);
    gl.activeTexture(gl.TEXTURE15);
    gl.bindTexture(T2, this.tab.t);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4);
    gl.texSubImage2D(T2, 0, 0, 0, SEC_W, SEC_H, gl.RGBA, gl.FLOAT, t);
    gl.bindFramebuffer(FB, this.fbo);
    gl.framebufferTexture2D(FB, C0, T2, this.tmp[0].t, 0);
    gl.framebufferTexture2D(FB, C1, T2, this.tmp[1].t, 0);
    gl.drawBuffers([C0, C1]);
    gl.viewport(0, 0, side, side);
    R.P.section.use().set('uSD', this.tab);
    fsTri();
    gl.framebufferTextureLayer(FB, C0, this.all.t, 0, at * 2);
    gl.framebufferTextureLayer(FB, C1, this.all.t, 0, at * 2 + 1);
    R.P.section2.use().set('uSD', this.tab).set('uA', this.tmp[0]).set('uH', this.tmp[1]).set('uN', side);
    fsTri();
    gl.framebufferTextureLayer(FB, C0, null, 0, 0);
    gl.framebufferTextureLayer(FB, C1, null, 0, 0);
    gl.bindFramebuffer(FB, null);
    for (const k of on) gl.enable(k);
    gl.activeTexture(gl.TEXTURE15);
    gl.bindTexture(gl.TEXTURE_2D_ARRAY, this.all.t);
    gl.generateMipmap(gl.TEXTURE_2D_ARRAY);
  },
  hold(m) {
    if (m) m.refs++;
    return m;
  },
  drop(m) {
    if (!m || --m.refs > 0) return;
    if (this.slots[m.at] === m) this.slots[m.at] = null;
    if (this.info[m.no - 1] === m) this.info[m.no - 1] = null;
  },
  // The corners of the triangles from `from` on in M belong to the cut m: each carries its number, between the numbers of the kinds (mark). The line in the table: when it was
  // made by the picture's clock, how hot, how much of the light is taken as white on it, which layers show it
  tell(M, from, m) {
    if (!m.no) {
      let i = this.info.indexOf(null);
      if (i < 0) {
        i = 0;
        for (let k = 1; k < this.info.length; k++) if (this.info[k].born < this.info[i].born) i = k;
      }
      this.info[i] = m;
      m.no = i + 1;
      GoreTable.put(GORE_LINES + 1, m.no, R.t || 0, m.hot, m.neu, m.at === undefined ? -1 : m.at);
      GoreTable.touch(GORE_LINES + 1);
    }
    for (let i = from, z = M.sc; i < M.ni; i++) {
      const o = M.ix[i] * 4 + 2;
      if (z[o] > 2000) z[o] = (z[o] & 0xf000) + m.no * 32;
    }
  },
  // ───── triangles
  // the colour, layer and so on of things that the wound shader works out for itself: what mirrors, shadows and plain programs see
  zone(S, q) {
    const I = S.I;
    return q === 6 ? I.bone || [0.7, 0.62, 0.48] : q === 5 ? [0.004, 0.004, 0.004] : q === 4 ? I.organ || I.deep : q === 2 ? I.fat : q === 1 ? [0.6, 0.48, 0.4] : I.flesh;
  },
  face(S, M, sg) {
    const { nx, ny, st, gx, gy, F, c, U, V, n, E } = S,
      { D, N, T, W, B, Hs, Hf, Z } = S.G,
      id = this.id || (this.id = new Int32Array(SEC_GRID * SEC_GRID)),
      hs2 = 2 * S.hs,
      at = sg > 0 ? 1 : 3,
      o = S.o,
      lay = max(0, LAYERS.indexOf(S.I.tex)),
      b0 = sg > 0 ? (o.sbone === undefined ? o.bone : o.sbone) : o.bone;
    id.fill(-1, 0, nx * ny);
    const vert = k => {
      if (id[k] >= 0) return id[k];
      const i = k % nx,
        j = (k / nx) | 0,
        e = N[k] * 8;
      let x = gx + i * st,
        y = gy + j * st;
      if (!W[k]) {
        // just outside: on to the outline itself
        x = lerp(F[e], F[e + 3], T[k]);
        y = lerp(F[e + 1], F[e + 4], T[k]);
      }
      // both faces rise towards whoever looks at them
      const at_ = q => B[q] + sg * Hs[q],
        hx = at_(i < nx - 1 && Z[k + 1] ? k + 1 : k) - at_(i && Z[k - 1] ? k - 1 : k),
        hy = at_(j < ny - 1 && Z[k + nx] ? k + nx : k) - at_(j && Z[k - nx] ? k - nx : k),
        a = -hx / (2 * st),
        b = -hy / (2 * st),
        l = 1 / Math.sqrt(1 + a * a + b * b),
        w = B[k] + sg * Hf[k],
        q = W[k] ? Z[k] : 1,
        d = max(0, D[k]);
      const v = M.put(
        [c[0] + U[0] * x + V[0] * y + n[0] * w, c[1] + U[1] * x + V[1] * y + n[1] * w, c[2] + U[2] * x + V[2] * y + n[2] * w],
        [(U[0] * a + V[0] * b + n[0]) * l * sg, (U[1] * a + V[1] * b + n[1]) * l * sg, (U[2] * a + V[2] * b + n[2]) * l * sg],
        this.zone(S, q),
        0.3,
        0.9,
        0,
        0,
        0.4,
        lay,
        8,
        b0,
      );
      this.mark(M, v, (x - S.cx) / hs2 + 0.5, (y - S.cy) / hs2 + 0.5, 1, S.hs / 2);
      // near the skin it moves as the skin does, or it would stand off from it when a joint bends
      const k1 = smooth(S.T, S.T + max(0.02, S.R * 0.5), d);
      if (k1 < 1) this.lean(M, v, E.v[S.src[N[k]] * 5 + at], b0, k1);
      return (id[k] = v);
    };
    for (let j = 0; j < ny - 1; j++)
      for (let i = 0; i < nx - 1; i++) {
        const k = j * nx + i;
        if (!(W[k] | W[k + 1] | W[k + nx] | W[k + nx + 1])) continue;
        const a = vert(k),
          b = vert(k + 1),
          e = vert(k + nx + 1),
          f = vert(k + nx),
          // along the shorter fold, so that ridges are not cut across
          sw = abs(Hf[k] - Hf[k + nx + 1]) > abs(Hf[k + 1] - Hf[k + nx]);
        if (sg > 0) sw ? (M.tri(a, b, f), M.tri(b, e, f)) : (M.tri(a, b, e), M.tri(a, e, f));
        else sw ? (M.tri(a, f, b), M.tri(b, f, e)) : (M.tri(a, e, b), M.tri(a, f, e));
      }
    if (sg > 0) for (const q of S.rods || []) this.rod(S, M, q, b0);
    for (const b of S.bones) if (b.r > 0.0028 && !b.own && b.k !== 3) this.stub(S, M, sg, b, b0); // (a vertebra lies level with what is round it)
  },
  mark(M, v, x, y, k, w) {
    const o = v * 4,
      s = M.sc;
    s[o] = clamp(x, 0, 1) * 65535;
    s[o + 1] = clamp(y, 0, 1) * 65535;
    s[o + 2] = k * 4096; // (and under that the number of the cut: tell)
    s[o + 3] = clamp(w, 0, 1) * 65535;
  },
  // v moves with the bones of vertex u of the same mesh, and by share k with bone b
  lean(M, v, u, b, k) {
    const B = M.b,
      a = v * 28 + 20,
      s = u * 28 + 20;
    let at = -1,
      lo = 0;
    for (let i = 0; i < 4; i++) {
      B[a + i] = B[s + i];
      B[a + 4 + i] = B[s + 4 + i] * (1 - k);
      if (B[s + i] === b && B[s + 4 + i]) at = i;
      if (B[s + 4 + i] < B[s + 4 + lo]) lo = i;
    }
    if (at < 0) {
      at = lo;
      B[a + at] = b;
      B[a + 4 + at] = 0;
    }
    let t = 0;
    for (let i = 0; i < 4; i++) if (i !== at) t += B[a + 4 + i];
    B[a + 4 + at] = 255 - t;
  },
  // a bone stands out of what has drawn back from it: its side is true geometry, its end shows the picture
  stub(S, M, sg, b, bone) {
    const K = S.tear ? [12, 20, 32][R.q] : [8, 11, b.r > 0.012 ? 22 : 16][R.q] - (b.k === 2 ? 3 : 0),
      { c, U, V, n } = S,
      r = b.r,
      an = Math.atan2(b.ax[1], b.ax[0]),
      ca = Math.cos(an),
      sa = Math.sin(an),
      long = 1 / max(0.35, b.ax[2]),
      k = this.din(S, b.x, b.y),
      z0 = this.high(S, b.x, b.y, sg),
      out = clamp(r * (0.14 + 0.4 * b.sd) + S.R * 0.02, 0.001, b.k === 2 ? 0.0045 : 0.009) * (1 + S.tear * 1.6),
      jag = S.tear * r,
      // A bone that was broken and not cut parts aslant, with a long splinter or two on the high side, and fits what it broke from
      f0 = b.sd * 40,
      lean = 0.35 + 0.5 * ((b.sd * 7) % 1),
      f1 = f0 + 0.7 * Math.sin(b.sd * 90),
      f2 = f0 + 2 + 2 * ((b.sd * 13) % 1),
      bump = (f, a, w) => {
        const d = Math.atan2(Math.sin(f - a), Math.cos(f - a)) / w;
        return Math.exp(-d * d);
      },
      snap = f => sg * jag * (lean * Math.cos(f - f0) + (0.5 + 0.9 * ((b.sd * 17) % 1)) * bump(f, f1, 0.34) - 0.55 * bump(f, f1 + 0.75, 0.3) + 0.45 * bump(f, f2, 0.22) + 0.07 * Math.sin(f * 9 + f0) + 0.05 * Math.sin(f * 17 - f0)),
      hs2 = 2 * S.hs,
      I = S.I,
      col = S.look === 10 ? [0.12, 0.1, 0.09] : I.bone || [0.7, 0.62, 0.48],
      pt = (f, m, h) => {
        // round the ellipse, h above the plane along the bone
        const u = Math.cos(f) * r * long * m,
          v = Math.sin(f) * r * m,
          x = b.x + u * ca - v * sa,
          y = b.y + u * sa + v * ca,
          g = (h * sg) / max(0.35, b.ax[2]);
        return [x, y, x + b.ax[0] * g, y + b.ax[1] * g, z0 + sg * h];
      },
      wob = f => 1 + 0.08 * Math.sin(f * 2 + b.sd * 40) + 0.08 * Math.sin(f * 3 + b.sd * 90),
      add = (q, nr, kind, x, y, w) => {
        const v = M.put([c[0] + U[0] * q[2] + V[0] * q[3] + n[0] * q[4], c[1] + U[1] * q[2] + V[1] * q[3] + n[1] * q[4], c[2] + U[2] * q[2] + V[2] * q[3] + n[2] * q[4]], nr, col, 0.4, 0.9, 0, 0, 0.35, LAYERS.indexOf('BONE'), 9, bone);
        this.mark(M, v, x, y, kind, w);
        return v;
      };
    if (k < 0) return;
    const side = [],
      cap = [],
      foot = -0.005 - S.R * 0.05;
    for (let i = 0; i < K; i++) {
      const f = (i / K) * TAU,
        w = wob(f + an), // the painter reckons its shape from the same angle
        nr = vadd(vmul(U, Math.cos(f) * ca - Math.sin(f) * sa), vmul(V, Math.cos(f) * sa + Math.sin(f) * ca)),
        t = out + snap(f),
        t2 = out + (snap(f - 0.25) + snap(f + 0.25) + snap(f)) * 0.22 - jag * 0.25; // the splinters are thin: inside, the marrow has stayed back
      side.push([add(pt(f, w * 1.02, foot), nr, 5, (f * r) % 1, 0, 0), add(pt(f, w, t - 0.0005), nr, 5, (f * r) % 1, 0, 1)]);
      const nn = vmul(n, sg),
        q = pt(f, w * 0.965, t),
        p = pt(f, w * 0.965, 0),
        q2 = pt(f, w * 0.6, jag ? t2 : t - 0.0004 - r * 0.03),
        p2 = pt(f, w * 0.6, 0);
      cap.push([add(q, vnorm(vadd(nn, vmul(nr, 0.35))), 1, (p[0] - S.cx) / hs2 + 0.5, (p[1] - S.cy) / hs2 + 0.5, S.hs / 2), add(q2, nn, 1, (p2[0] - S.cx) / hs2 + 0.5, (p2[1] - S.cy) / hs2 + 0.5, S.hs / 2)]);
    }
    const mid = add(pt(0, 0, out - 0.0006 - r * 0.05 - jag * 0.4), vmul(n, sg), 1, (b.x - S.cx) / hs2 + 0.5, (b.y - S.cy) / hs2 + 0.5, S.hs / 2),
      tri = (p, q, w) => (sg > 0 ? M.tri(p, q, w) : M.tri(p, w, q));
    for (let i = 0; i < K; i++) {
      const j = (i + 1) % K;
      tri(side[i][0], side[j][0], side[j][1]);
      tri(side[i][0], side[j][1], side[i][1]);
      tri(side[i][1], side[j][1], cap[j][0]);
      tri(side[i][1], cap[j][0], cap[i][0]);
      tri(cap[i][0], cap[j][0], cap[j][1]);
      tri(cap[i][0], cap[j][1], cap[i][1]);
      tri(cap[i][1], cap[j][1], mid);
    }
  },
  // how high the land is at a place
  high(S, x, y, sg) {
    const i = clamp(round((x - S.gx) / S.st), 0, S.nx - 1),
      j = clamp(round((y - S.gy) / S.st), 0, S.ny - 1),
      k = j * S.nx + i;
    return S.G.Z[k] ? S.G.B[k] + sg * S.G.Hs[k] : S.zm;
  },
  // one end of an edge, in the pose the body was made in
  spot(S, i, e) {
    const X = S.X,
      a = i * 8 + e * 3,
      { c, U, V, n } = S;
    return [c[0] + U[0] * X[a] + V[0] * X[a + 1] + n[0] * X[a + 2], c[1] + U[1] * X[a] + V[1] * X[a + 1] + n[1] * X[a + 2], c[2] + U[2] * X[a] + V[2] * X[a + 1] + n[2] * X[a + 2]];
  },
  // the cut edge of the skin: a thin rounded lip, here swollen and there not, turned out a little, that hides the seam between skin and face
  lip(S, M, sg, l) {
    const { X, E, n, U, V, dl } = S,
      s = l.s,
      m = s.length,
      at = sg > 0 ? 1 : 3,
      wide = S.o.bowl ? 3.2 : 1.5, // (true to life they could not be seen from where he stands)
      T = S.clad ? 0.002 : clamp(min(S.T, (abs(l.area) / l.len) * 0.9), 0.0008, 0.0045),
      hard = !S.fleshy && S.look !== 7,
      look = (MATTER[S.outer] || MATTER.skin).look / 16,
      f = S.o.seed * 60;
    if (T < 0.0009 && l.len < 0.02) return;
    let was = null,
      first = null,
      along = 0;
    const ring = (i, w, e) => {
      // at the start (e = 0) or the end of edge i, between it and edge w
      const a = i * 8,
        b = w * 8;
      let ox = X[a + 6] + X[b + 6],
        oy = X[a + 7] + X[b + 7];
      const lo = hyp(ox, oy) || 1;
      ox /= lo;
      oy /= lo;
      const O = vadd(vmul(U, ox), vmul(V, oy)),
        v0 = E.v[i * 5 + at + e],
        x = X[a + e * 3],
        y = X[a + e * 3 + 1],
        p0 = vmad(this.spot(S, i, e), n, -sg * dl[i * 2 + e]),
        q = [],
        j = sat(0.5 + 0.34 * Math.sin(x * 120 + y * 90 + f) * Math.sin(y * 150 - x * 60 - f) + 0.3 * Math.sin(x * 47 - y * 61 + f * 2) + 0.16 * Math.sin(x * 330 + y * 290 - f)),
        w1 = T * (0.35 + 0.75 * j),
        low = hard ? 0 : 0.5 + (0.5 * (x * S.gv[0] + y * S.gv[1])) / Math.sqrt(max(S.big.area, 1e-5) / PI), // the wet gathers at the bottom of it
        // out over the skin, and up
        g = [0, hard ? 0.0003 : (0.0002 + 0.0017 * j * j) * wide, -w1 * wide, -w1 * wide - 0.0018],
        z = [0, hard ? 0.0008 : (0.0003 + 0.0012 * j) * wide, 0.0002, -0.003 * wide];
      for (let r = 0; r < 4; r++) {
        const nr = r === 0 ? O : r === 1 ? vnorm(vadd(vmul(n, sg), vmul(O, 0.7))) : r === 2 ? vnorm(vadd(vmul(n, sg), vmul(O, -0.5))) : vnorm(vadd(vmul(n, sg * 0.5), vmul(O, -1)));
        const v = M.twin(v0, vadd(p0, vadd(vmul(O, g[r]), vmul(n, sg * z[r]))), nr);
        this.mark(M, v, (along % 2) / 2, low, hard ? 4 : 3, hard ? look : r / 3);
        q.push(v);
      }
      return q;
    };
    for (let i = 0; i < m; i++) {
      const a = s[i],
        p = s[(i + m - 1) % m],
        b = s[(i + 1) % m],
        joined = i > 0 ? !S.br[p] : l.closed && !S.br[p],
        q0 = was && joined ? was : ring(a, joined ? p : a, 0);
      along += hyp(X[a * 8 + 3] - X[a * 8], X[a * 8 + 4] - X[a * 8 + 1]);
      const q1 = i === m - 1 && l.closed && !S.br[a] && first && along % 2 < 0.0001 ? first : ring(a, i < m - 1 || l.closed ? (S.br[a] ? a : b) : a, 1);
      if (!first && !(l.closed && S.br[p])) first = q0;
      for (let r = 0; r < 3; r++) {
        // the outside lies to the right of the edge
        if (sg > 0) {
          M.tri(q0[r], q1[r], q1[r + 1]);
          M.tri(q0[r], q1[r + 1], q0[r + 1]);
        } else {
          M.tri(q0[r], q1[r + 1], q1[r]);
          M.tri(q0[r], q0[r + 1], q1[r + 1]);
        }
      }
      was = q1;
    }
  },
  // cloth, leather and rope: threads that hang on past the cut, each a different length
  fringe(S, M, sg, l) {
    const { X, E, n, U, V } = S,
      s = l.s,
      m = s.length,
      at = sg > 0 ? 1 : 3,
      mt = this.most(S, l),
      lk = SEC_FRAY[mt] || 1,
      len = [0, 0.02, 0.007, 0.034][lk] * lerp(0.8, 1.25, S.rnd()),
      dn = S.h.turnBind(S.o.bone || 0, [0, -1, 0]);
    if (l.len < 0.012 || (lk === 3 && l.len > 0.16 && !S.turns)) return; // (a rope that was split along its length does not end here)
    let along = S.rnd() * 0.5,
      was = null;
    for (let i = 0; i < m; i++) {
      const a = s[i],
        joined = i > 0 && !S.br[s[i - 1]],
        row = e => {
          const v0 = E.v[a * 5 + at + e],
            p0 = this.spot(S, a, e),
            O = FR_O,
            N = FR_N,
            w = Math.sin(along * 47) * 0.45 + Math.sin(along * 131 + 2) * 0.35,
            long = len * (0.72 + 0.28 * Math.sin(along * 71 + l.x * 90) + 0.2 * Math.sin(along * 193)),
            q = [];
          for (let c = 0; c < 3; c++) {
            O[c] = U[c] * X[a * 8 + 6] + V[c] * X[a * 8 + 7];
            N[c] = O[c] + n[c] * (sg * 0.15);
          }
          vnormTo(N, N);
          for (let r = 0; r < 3; r++) {
            const t = r / 2,
              k1 = sg * long * t,
              k2 = long * t * (w * t - (r ? 0.12 : 0)),
              k3 = long * 0.55 * t * t,
              g = FR_G;
            for (let c = 0; c < 3; c++) g[c] = p0[c] + (n[c] * k1 + O[c] * k2 + dn[c] * k3);
            const v = M.twin(v0, g, N);
            this.mark(M, v, (along % 4) / 4, t, 2, lk / 16);
            q.push(v);
          }
          return q;
        },
        q0 = joined && was ? was : row(0);
      along += hyp(X[a * 8 + 3] - X[a * 8], X[a * 8 + 4] - X[a * 8 + 1]);
      const q1 = row(1);
      for (let r = 0; r < 2; r++) {
        M.tri(q0[r], q1[r], q1[r + 1]);
        M.tri(q0[r], q1[r + 1], q0[r + 1]);
        M.tri(q0[r], q1[r + 1], q1[r]);
        M.tri(q0[r], q0[r + 1], q1[r + 1]);
      }
      was = q1;
    }
  },
  // a small thing cut through, or something hard: closed with a flat end of what it is made of. 'raw': the end of a bit of the body itself
  plug(S, M, sg, l, mt) {
    if (!l.closed || l.area < 4e-6) return; // (one that runs the other way round is the inside of a ring: its outside closes it)
    const { X, E, n, dl } = S,
      s = l.s,
      at = sg > 0 ? 1 : 3,
      raw = mt === 'raw',
      dry = mt === 'dry',
      own = raw ? 'flesh' : dry ? this.most(S, l) : mt || this.most(S, l),
      Mt = MATTER[own] || MATTER.skin,
      st = max(1, Math.ceil(s.length / 44)),
      P = [],
      size = Math.sqrt(l.area / PI);
    for (let i = 0; i < s.length; i += st) P.push(s[i]);
    if (P.length < 3) return;
    const col = raw ? (S.I || INSIDE[S.o.inside.is] || INSIDE.meat).flesh : Mt.c,
      set = (v, x, y, q) => {
        if (!dry) M.tint(v, col, max(0, LAYERS.indexOf(Mt.tex)), Mt.s, Mt.rough, Mt.metal || 0);
        if (l.pic) this.mark(M, v, (x - S.cx) / (2 * S.hs) + 0.5, (y - S.cy) / (2 * S.hs) + 0.5, 1, S.hs / 2);
        else this.mark(M, v, x * 0.25 + 0.5, y * 0.25 + 0.5, raw ? 6 : 4, raw ? q : Mt.look / 16);
        return v;
      },
      vs = P.map(a => set(M.twin(E.v[a * 5 + at], vmad(this.spot(S, a, 0), n, -sg * dl[a * 2]), vmul(n, sg)), X[a * 8], X[a * 8 + 1], 0)),
      // cut the corners off one after another until nothing is left
      ix = P.map((_, i) => i),
      x = i => X[P[i] * 8],
      y = i => X[P[i] * 8 + 1],
      cr = (a, b, e) => (x(b) - x(a)) * (y(e) - y(a)) - (x(e) - x(a)) * (y(b) - y(a)),
      tri = (a, b, e) => (sg > 0 ? M.tri(a, b, e) : M.tri(a, e, b));
    // most are round enough to be closed from their middle, which stands out a little
    if (raw || dry || l.pic) {
      let ok = true,
        z = 0;
      for (let i = 0; i < P.length; i++) {
        const j = (i + 1) % P.length;
        z += X[P[i] * 8 + 2] / P.length;
        if ((x(i) - l.x) * (y(j) - l.y) - (x(j) - l.x) * (y(i) - l.y) < 0) ok = false;
      }
      if (ok) {
        const { c, U, V } = S,
          h = z + sg * (raw ? size * 0.12 : dry ? (sg > 0 ? size * 0.15 : -size * 0.8) : 0.0006),
          q = set(M.twin(vs[0], [0, 1, 2].map(k => c[k] + U[k] * l.x + V[k] * l.y + n[k] * h), vmul(n, sg)), l.x, l.y, min(1, size / 0.03));
        if (dry && sg < 0) M.tint(q, [0.004, 0.004, 0.004], 0, 8, 0.95, 0); // looking up into it, it is dark
        for (let i = 0; i < P.length; i++) tri(vs[i], vs[(i + 1) % P.length], q);
        return;
      }
    }
    let guard = 0;
    while (ix.length > 2 && guard++ < 200) {
      let done = false;
      for (let i = 0; i < ix.length; i++) {
        const a = ix[(i + ix.length - 1) % ix.length],
          b = ix[i],
          e = ix[(i + 1) % ix.length];
        if (cr(a, b, e) <= 0) continue;
        let in_ = false;
        for (const q of ix) if (q !== a && q !== b && q !== e && cr(a, b, q) > 0 && cr(b, e, q) > 0 && cr(e, a, q) > 0) in_ = true;
        if (in_) continue;
        tri(vs[a], vs[b], vs[e]);
        ix.splice(i, 1);
        done = true;
        break;
      }
      if (!done) break;
    }
  },
};

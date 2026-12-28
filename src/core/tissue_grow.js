// ───────────────────────── tissue: what grows out of which wound ─────────────────────────
// Little, and each thing because of how the blow fell: how long and how deep it cut, which way it slanted and travelled, how hard it was, what kind of blow,
// what it met, and which way is down. One good flap beats ten scraps. tissue.js has the pieces themselves and what moves them; here is where each is put, how
// large, how stiff and what it is made of. Everything comes from the wound's own seed.
// ───── the shapes of what is stiff, laid out in the frame of the tie it stands in: x across the wound, y along it, z out of the skin
// a curved leaf that grows from its root: a petal of torn plate, a flake of shell, a slab of wood split off, a shell of wax. o: org, dir (the way it grows at
// its root), up (which way its outer face looks there), len, wide, w(f): how wide it is along it as a share of that, bend(f): how far it has turned towards
// its outer face by there, cup: how hollow it is across, th(f): how thick, end(g): how much of its length is left at g across it, side(f): how far its middle
// strays, nf nc: how finely it is divided, top under: what its two faces are painted with, grain: only its end is broken, not its sides, rough: how uneven
// its raw face is, in metres
function tisLeaf(sh, o, rnd) {
  const nf = o.nf || 8,
    nc = o.nc || 6,
    dir = vnorm(o.dir),
    up = vnorm(vmad(o.up, dir, -vdot(o.up, dir))),
    sd = vcross(up, dir),
    M = 24,
    line = [],
    cup = o.cup || 0,
    end = o.end || (() => 1),
    P = [],
    c = o.org.slice();
  let a = o.bend ? o.bend(0) : 0;
  for (let i = 0; i <= M; i++) {
    const f = i / M,
      b = o.bend ? o.bend(f) : 0,
      m = (a + b) / 2;
    if (i) for (let k = 0; k < 3; k++) c[k] += (dir[k] * cos(m) + up[k] * sin(m)) * (o.len / M);
    a = b;
    line.push([c[0], c[1], c[2], b]);
  }
  // the place at g across (0 to 1) and f along it, and which way its outer face looks there
  const at = (g, f0) => {
    const f = f0 * end(g),
      k = min(M - 0.001, f * M),
      i = k | 0,
      t = k - i,
      b = lerp(line[i][3], line[i + 1][3], t),
      s = g * 2 - 1,
      hw = (o.wide / 2) * (o.w ? o.w(f) : 1),
      q = cup * s,
      x = (cup ? (hw * sin(q)) / cup : hw * s) + (o.side ? o.side(f) * o.len : 0),
      z = cup ? (hw * (cos(q) - 1)) / cup : 0,
      p = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
    for (let v = 0; v < 3; v++) {
      const nr = up[v] * cos(b) - dir[v] * sin(b);
      p[v] = lerp(line[i][v], line[i + 1][v], t) + sd[v] * x + nr * z;
      p[3 + v] = nr * cos(q) + sd[v] * sin(q);
    }
    p[6] = x;
    p[7] = f * o.len;
    p[8] = o.grain ? (1 - f0) * end(g) * o.len : min((1 - f0) * end(g) * o.len, (1 - abs(s)) * hw);
    p[9] = o.th(f) / 2;
    return p;
  };
  for (let i = 0; i <= nf; i++) for (let j = 0; j <= nc; j++) P.push(at(j / nc, i / nf));
  const n = P.length,
    v0 = sh.nv,
    rg = o.rough || 0;
  for (const s of [1, -1])
    for (let i = 0; i < n; i++) {
      const p = P[i],
        h = p[9] * s + (s < 0 && rg ? rg * (rnd() - 0.5) : 0);
      sh.put(p[0] + p[3] * h, p[1] + p[4] * h, p[2] + p[5] * h, p[6], p[7], s > 0 ? o.top : o.under, 1, p[6], p[7], s, p[8]);
    }
  const W = nc + 1;
  for (let i = 0; i < nf; i++)
    for (let j = 0; j < nc; j++) {
      const a = v0 + i * W + j,
        b = a + n;
      sh.quad(a, a + W, a + W + 1, a + 1);
      sh.quad(b, b + 1, b + W + 1, b + W);
    }
  // the broken edge, all the way round but for the root, with corners of its own
  const E = [];
  for (let i = 0; i <= nf; i++) E.push(i * W);
  for (let j = 1; j <= nc; j++) E.push(nf * W + j);
  for (let i = nf - 1; i >= 0; i--) E.push(i * W + nc);
  const r0 = sh.nv;
  let run = 0;
  for (let k = 0; k < E.length; k++) {
    const p = P[E[k]],
      q = P[E[max(0, k - 1)]];
    run += hyp(p[0] - q[0], p[1] - q[1], p[2] - q[2]);
    for (const s of [1, -1]) {
      const v = v0 + E[k] + (s > 0 ? 0 : n);
      sh.put(sh.lp[v * 3], sh.lp[v * 3 + 1], sh.lp[v * 3 + 2], run, s * p[9], o.under, 1, o.grain ? p[6] + s * p[9] : run, p[7], -1, o.grain ? p[8] : (1 - s) * p[9] + 0.0002);
    }
    if (k) sh.quad(r0 + k * 2 - 2, r0 + k * 2 - 1, r0 + k * 2 + 1, r0 + k * 2);
  }
}
// a round-ended spike with K sides: a splinter, the end of a broken bone
function tisSpike(sh, o, rnd) {
  const K = o.K || 6,
    Rn = o.rings || 6,
    d = vnorm(o.dir),
    e1 = vnorm(vcross(d, abs(d[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0])),
    e2 = vcross(d, e1),
    a0 = rnd() * TAU,
    cr = [],
    bend = o.bend || [0, 0, 0],
    fl = o.flat || 1,
    v0 = sh.nv;
  for (let j = 0; j < K; j++) cr.push(0.8 + 0.4 * rnd());
  for (let i = 0; i < Rn; i++) {
    const f = i / (Rn - 1),
      r = lerp(o.r0, o.r1 || 0.0003, pow(f, o.tp || 1)),
      g = o.len * f;
    for (let j = 0; j <= K; j++) {
      const a = a0 + (j / K) * TAU,
        cx = cos(a) * r * cr[j % K],
        sy = sin(a) * r * cr[j % K] * fl;
      sh.put(o.base[0] + d[0] * g + bend[0] * f * f + e1[0] * cx + e2[0] * sy, o.base[1] + d[1] * g + bend[1] * f * f + e1[1] * cx + e2[1] * sy, o.base[2] + d[2] * g + bend[2] * f * f + e1[2] * cx + e2[2] * sy, (j / K) * o.r0 * TAU, g, o.paint(f, j), 1, (j / K) * o.r0 * TAU, g, o.sd || -1, o.len - g + 0.0004);
      if (i && j) {
        const v = sh.nv - 1;
        sh.quad(v - K - 2, v - K - 1, v, v - 1);
      }
    }
  }
}
// a lobe of something that lay close packed and has pushed out through the hole: narrow where the lips hold it, swelling over them outside, and hanging over
// the lower one. a b: half its size across and along at the neck, up: how far it stands out, down: how far it goes in, over: how much wider it is outside,
// sag: how far (and to which side) its weight has carried it, notch: how deep its border is cut in, P: its paint, nr na: how finely it is divided
function tisLobe(sh, o, rnd) {
  const { a, b, up, down, over, sag, na, nr } = o,
    w = [0, 0, 0, 0, 0, 0].map(() => rnd() * TAU),
    v0 = sh.nv,
    sd = sign(sag || 1),
    // from deep inside up through the neck, out over the lips, and round to the top: how wide, and how high
    K = [[0.55, -down], [0.78, -down * 0.4], [0.9, -0.001], [1.0, up * 0.08], [over, up * 0.32], [over * 0.97, up * 0.58], [over * 0.78, up * 0.84], [over * 0.42, up * 0.98], [0, up * 1.02]],
    at = (v, c) => {
      const x = min(K.length - 1.001, v * (K.length - 1)),
        i = x | 0,
        t = x - i,
        p = K[max(0, i - 1)][c],
        q = K[i][c],
        r = K[i + 1][c],
        s = K[min(K.length - 1, i + 2)][c];
      return q + 0.5 * t * (r - p + t * (2 * p - 5 * q + 4 * r - s + t * (3 * (q - r) + s - p)));
    };
  for (let i = 0; i <= nr; i++) {
    const v = i / nr,
      k = max(0, at(v, 0)),
      z = at(v, 1),
      out = smooth(0, 0.35, z / up);
    for (let j = 0; j <= na; j++) {
      const t = (j / na) * TAU,
        c = cos(t),
        q = sin(t),
        lo = c * sd, // 1 on the side it hangs over
        // never quite round: two slow swellings, a cleft on one side, heavier below
        n = (1 + 0.1 * sin(2 * t + w[0]) + 0.05 * sin(3 * t + w[1] + z * 90) - o.notch * exp(-pow(sin((t - w[2]) / 2) * 3.2, 2)) * out) * (1 + out * (0.22 * max(0, lo) - 0.3 * max(0, -lo))),
        x = c * a * k * n + sag * pow(max(0, z / up), 1.3),
        y = q * b * k * n,
        h = z * (1 - 0.22 * max(0, lo) * k * out) + out * up * 0.07 * (sin(x * 130 + w[3]) + sin(y * 95 + w[4])) * k;
      // dark where it comes out from between the lips, and there blood stands round it
      sh.put(x, y, h, 0, 0, o.P, 0.3 + 0.7 * smooth(-0.1, 0.6, z / up), x + h * 0.75, y + h * 0.75, o.round ? 0 : 1, z / up);
      if (i && j) {
        const m = sh.nv - 1;
        sh.quad(m - na - 2, m - na - 1, m, m - 1);
      }
    }
  }
  // what is painted on it must not be drawn out down its sides: places are told by the way there from its top
  if (o.round)
    for (let j = 0, P = sh.lp, t = 0; j <= na; j++, t = (j / na) * TAU)
      for (let i = nr, l = 0; i >= 0; i--) {
        const v = v0 + i * (na + 1) + j,
          p = v * 3,
          r = p + (na + 1) * 3;
        if (i < nr) l += hyp(P[p] - P[r], P[p + 1] - P[r + 1], P[p + 2] - P[r + 2]);
        sh.vt[v * 4] = cos(t) * l;
        sh.vt[v * 4 + 1] = sin(t) * l;
      }
  sh.normals();
  // where its two ends meet round it, and at its top, it is one surface
  const N = sh.ln;
  for (let i = 0; i <= nr; i++) {
    const p = (v0 + i * (na + 1)) * 3,
      r = p + na * 3;
    for (let c = 0; c < 3; c++) N[p + c] = N[r + c] = (N[p + c] + N[r + c]) / 2;
  }
  for (let j = 0; j <= na; j++) {
    const p = (v0 + nr * (na + 1) + j) * 3,
      r = p - (na + 1) * 3;
    for (let c = 0; c < 3; c++) N[p + c] = N[r + c];
  }
}
// clear beads of roe: small balls (the shader puts an eye in each). at: their middles, and how big
function tisBeads(sh, at, P, fine) {
  if (!tisBeads.v) {
    // an octahedron, each side cut in four (and in sixteen), blown up to a ball
    const V = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]],
      cut = F => {
        const M = {},
          mid = (a, b) => (M[min(a, b) + '_' + max(a, b)] ??= V.push(vnorm(vadd(V[a], V[b]))) - 1);
        return F.flatMap(([a, b, c]) => [[a, mid(a, b), mid(c, a)], [b, mid(b, c), mid(a, b)], [c, mid(c, a), mid(b, c)], [mid(a, b), mid(b, c), mid(c, a)]]);
      },
      F1 = cut([[0, 2, 4], [2, 1, 4], [1, 3, 4], [3, 0, 4], [2, 0, 5], [1, 2, 5], [3, 1, 5], [0, 3, 5]]),
      n1 = V.length,
      F2 = cut(F1);
    tisBeads.v = V;
    tisBeads.f = [F1, F2];
    tisBeads.n = [n1, V.length];
  } // prettier-ignore
  const V = tisBeads.v,
    F = tisBeads.f[fine ? 1 : 0],
    n = tisBeads.n[fine ? 1 : 0];
  for (let k = 0; k < at.length; k++) {
    const [x, y, z, r] = at[k],
      v0 = sh.nv;
    if (v0 + n > sh.cap || sh.ni + F.length * 3 > sh.icap) return;
    for (let i = 0; i < n; i++) {
      const p = V[i];
      sh.put(x + p[0] * r, y + p[1] * r, z + p[2] * r, 0, 0, P, 1, p[0], p[1], k + 1, p[2]);
      sh.ln[(v0 + i) * 3] = p[0];
      sh.ln[(v0 + i) * 3 + 1] = p[1];
      sh.ln[(v0 + i) * 3 + 2] = p[2];
    }
    for (const [a, b, c] of F) sh.tri(v0 + a, v0 + b, v0 + c);
  }
}
// where the skin lies at each of a row of places Q ([x, y] of the wound's plane), going out from place `from` both ways; l: the skin where it starts. Where it
// ends, or drops to another skin below, it is taken to go on as it did
function tisLay(sh, Q, from = 0, l = null) {
  const B = [],
    go = (k, p, q) => {
      const dx = q ? Q[k][0] - q[0] : 0,
        dy = q ? Q[k][1] - q[1] : 0,
        d = hyp(dx, dy);
      return (B[k] = sh.at(Q[k][0], Q[k][1], p[6], 0.004 + 1.4 * d) || [p[0] + dx, p[1] + dy, p[2], p[3], p[4], p[5], p[6]]);
    };
  go(from, l || [0, 0, 0, 0, 0, 1, sh.h], null);
  for (let k = from + 1; k < Q.length; k++) go(k, B[k - 1], Q[k - 1]);
  for (let k = from - 1; k >= 0; k--) go(k, B[k + 1], Q[k + 1]);
  return B;
}
// the edge of a hole in something thin and stiff, bent up and rolled back all along it. at(g): the edge at g (0 to 1), in the wound's plane, side: which lip,
// h(g): how much of it stands there, r: how tightly it is rolled, th: how thick, thin: how
// much of that is lost by its end, top under: what its two faces are painted with
function tisRim(sh, o) {
  const { nc, nf, th, side } = o,
    lip = [];
  for (let j = 0; j <= nc; j++) lip.push(o.at(j / nc));
  const B = tisLay(sh, lip, nc >> 1),
    C = [],
    run = [0],
    rows = nf + 1;
  for (let j = 0; j <= nc; j++) {
    const g = j / nc,
      p = B[j],
      up = vnorm([p[3], p[4], p[5]]),
      along = vsub(B[min(nc, j + 2)], B[max(0, j - 2)]);
    let away = vcross(along, up);
    if (vlen(away) < 1e-7) away = [side, 0, 0];
    away = vnorm(away);
    if (away[0] * side < 0) away = vmul(away, -1);
    if (j) run.push(run[j - 1] + hyp(p[0] - B[j - 1][0], p[1] - B[j - 1][1], p[2] - B[j - 1][2]));
    const h = o.h(g),
      r = o.r(g),
      // it starts under the skin, just outside the hole, comes a little way over that and rolls up and back. What stands further has rolled over further
      c = [0, 1, 2].map(k => p[k] + away[k] * 0.0022 - up[k] * (th * 0.5 + 0.001)),
      ang = f => 0.3 + (f * h) / r,
      col = [];
    for (let i = 0; i <= nf; i++) {
      const a = ang(i / nf),
        m = ang((i - 0.5) / nf);
      if (i) for (let k = 0; k < 3; k++) c[k] += (up[k] * sin(m) - away[k] * cos(m)) * (h / nf);
      // (numbers only: a list in the list, and V8 keeps every number in a box of its own from here on, in whatever is worked out with the same functions)
      col.push([c[0], c[1], c[2], up[0] * cos(a) + away[0] * sin(a), up[1] * cos(a) + away[1] * sin(a), up[2] * cos(a) + away[2] * sin(a), (i / nf) * h, h * (1 - i / nf)]);
    }
    C.push(col);
  }
  const v0 = sh.nv,
    put = (j, q, s, b, e, P) => {
      const w = (s * th * (1 - (o.thin || 0) * (q[6] / (q[6] + q[7] + 1e-6)))) / 2;
      return sh.put(q[0] + q[3] * w, q[1] + q[4] * w, q[2] + q[5] * w, run[j], b, P, 1, run[j], q[6], s, e);
    };
  for (const s of [1, -1]) for (let j = 0; j <= nc; j++) for (const q of C[j]) put(j, q, s, q[6], q[7], s > 0 ? o.top : o.under);
  const m = nc >> 1,
    a0 = C[m][1],
    flip = vdot(vcross(vsub(C[m][2], a0), vsub(C[m + 1][1], a0)), [a0[3], a0[4], a0[5]]) < 0,
    quad = (a, b, c, d) => (flip ? sh.quad(a, d, c, b) : sh.quad(a, b, c, d)),
    n1 = (nc + 1) * rows;
  for (let j = 0; j < nc; j++)
    for (let i = 0; i < nf; i++) {
      const a = v0 + j * rows + i;
      quad(a, a + 1, a + rows + 1, a + rows);
      quad(a + n1, a + n1 + rows, a + n1 + rows + 1, a + n1 + 1);
    }
  // the broken edge itself
  for (let j = 0; j <= nc; j++)
    for (const s of [1, -1]) {
      put(j, C[j][nf], s, s * th, 0.0003, o.under);
      sh.vt[(sh.nv - 1) * 4 + 2] = -1;
      if (j && s < 0) {
        const v = sh.nv - 1;
        quad(v - 3, v - 2, v, v - 1);
      }
    }
}
// a piece of something hard that has cracked loose along the lip and is levered up there, while its far side still holds: it follows the skin it was part of,
// and shows how thick it is where it broke. at(g): the lip at g (0 to 1), in the wound's plane, side: which lip, cut: its far border as corners [g, how far
// out], th: how thick, tilt: how steeply it is raised, bow: how much more it bends as it goes, top(x, y): what it wears outside, under: what it is made of,
// bed: what is seen in the place it came out of
function tisTile(sh, o) {
  const { side, nt, th, tilt, cut } = o,
    G_ = [];
  // a column of points at each corner, and more between them
  for (let k = 0; k < cut.length - 1; k++) {
    const n = max(1, round((cut[k + 1][0] - cut[k][0]) * o.nc));
    for (let j = 0; j < n; j++) G_.push([lerp(cut[k][0], cut[k + 1][0], j / n), lerp(cut[k][1], cut[k + 1][1], j / n)]);
  }
  G_.push(cut[cut.length - 1]);
  const nc = G_.length - 1,
    rows = nt + 1,
    P = [],
    Q = [],
    lip = G_.map(q => o.at(q[0])),
    B = tisLay(sh, lip, nc >> 1);
  for (let j = 0; j <= nc; j++) {
    const [g, d] = G_[j],
      R_ = [];
    for (let i = 0; i <= nt; i++) R_.push([lip[j][0] + (side * d * i) / nt, lip[j][1] + ((o.slant || 0) * d * i) / nt]);
    const C = tisLay(sh, R_, 0, B[j]);
    for (let i = 0; i <= nt; i++) Q.push([C[i], R_[i][0], R_[i][1], (1 - i / nt) * d, g, (i / nt) * d]);
  }
  for (let j = 0; j <= nc; j++)
    for (let i = 0; i <= nt; i++) {
      const [b, x, y, k, g, t] = Q[j * rows + i],
        f = Q[j * rows + nt][0],
        up = vnorm([b[3], b[4], b[5]]),
        // turned about its far border: up, and a little back over that
        a = tilt * (1 + (o.bow || 0) * k * 40),
        aw = vnorm([f[0] - b[0] + side * 1e-6, f[1] - b[1], f[2] - b[2]]),
        h = sin(a) * k - 0.0006,
        s = (1 - cos(a)) * k,
        n = vnorm([up[0] * cos(a) + aw[0] * sin(a), up[1] * cos(a) + aw[1] * sin(a), up[2] * cos(a) + aw[2] * sin(a)]);
      P.push([b[0] + up[0] * h + aw[0] * s, b[1] + up[1] * h + aw[1] * s, b[2] + up[2] * h + aw[2] * s, n, x, y, min(t, min(g, 1 - g) * o.long + 0.0004), h, b, up, k]);
    }
  const v0 = sh.nv,
    n1 = P.length;
  for (const p of P) sh.put(p[0], p[1], p[2], p[4], p[5], o.top(p[4], p[5]), 1, p[4], p[5], 1, p[6]);
  for (const p of P) sh.put(p[0] - p[3][0] * th, p[1] - p[3][1] * th, p[2] - p[3][2] * th, p[4], p[5], o.under, 0.6, p[4], p[5], -1, p[6]);
  // where it was: dark, the more so the closer the piece still lies over it. It ends where the piece has come up far enough to hide its border
  for (let j = 0; j <= nc; j++) {
    const d = max(1e-4, G_[j][1]),
      m = clamp(1 - (0.0022 + th * 0.5) / (sin(tilt) * d), 0.02, 1) * nt;
    for (let i = 0; i <= nt; i++) {
      const f = (i / nt) * m,
        k = min(nt - 1, f | 0),
        p = P[j * rows + k],
        q = P[j * rows + k + 1],
        l = c => lerp(p[8][c] + p[9][c] * 0.0005, q[8][c] + q[9][c] * 0.0005, f - k),
        x = lerp(p[4], q[4], f - k),
        y = lerp(p[5], q[5], f - k);
      sh.put(l(0), l(1), l(2), x, y, o.bed, clamp(0.06 + lerp(p[7], q[7], f - k) * 26, 0.06, 0.5), x, y, -3, 1);
    }
  }
  const c = (nc >> 1) * rows,
    at = k => [P[k][0], P[k][1], P[k][2]], // (numbers alone, for the same reason as in tisRim)
    flip = vdot(vcross(vsub(at(c + 1), at(c)), vsub(at(c + rows), at(c))), P[c][3]) < 0,
    quad = (a, b, c, d) => (flip ? sh.quad(a, d, c, b) : sh.quad(a, b, c, d));
  for (let j = 0; j < nc; j++)
    for (let i = 0; i < nt; i++) {
      const a = v0 + j * rows + i,
        b = a + n1,
        c = b + n1;
      quad(a, a + 1, a + rows + 1, a + rows);
      quad(b, b + rows, b + rows + 1, b + 1);
      quad(c, c + 1, c + rows + 1, c + rows);
    }
  // the broken edge: down one side, along the lip, and up the other
  const E = [];
  for (let i = nt; i > 0; i--) E.push(i);
  for (let j = 0; j <= nc; j++) E.push(j * rows);
  for (let i = 1; i <= nt; i++) E.push(nc * rows + i);
  let run = 0;
  for (let k = 0; k < E.length; k++) {
    const p = P[E[k]],
      q = P[E[max(0, k - 1)]];
    run += hyp(p[0] - q[0], p[1] - q[1], p[2] - q[2]);
    // it does not break square: a hollow runs along it between its two faces
    for (let s = 0; s < 3; s++) {
      const z = s * 0.5 * th,
        inw = s === 1 ? th * 0.22 : 0,
        c = P[(nc >> 1) * rows + (nt >> 1)],
        d = inw ? vmul(vnorm(vsub([c[0], c[1], c[2]], [p[0], p[1], p[2]])), inw) : [0, 0, 0];
      sh.put(p[0] - p[3][0] * z + d[0], p[1] - p[3][1] * z + d[1], p[2] - p[3][2] * z + d[2], run, z, o.under, 1, run, z, -2, z);
      if (k && s) {
        const v = sh.nv - 1;
        quad(v - 4, v - 3, v, v - 1);
      }
    }
  }
}
// the end of a broken bone: a thick-walled pipe, snapped off at a slant in long teeth, with marrow standing in it. r: how thick, th: its wall, P Q: what it
// is painted with outside and within
function tisBone(sh, o, rnd) {
  const { base, dir, len, r, th, K, P, Q } = o,
    d = vnorm(dir),
    e1 = vnorm(vcross(d, abs(d[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0])),
    e2 = vcross(d, e1),
    a0 = rnd() * TAU,
    nt = 2 + ((rnd() * 2) | 0),
    slant = r * (0.9 + 0.9 * rnd()),
    // how far up it stands at each side: one long point, a few teeth, each steep on one side
    top = a => len - slant * (0.5 - 0.5 * cos(a - a0)) - r * 0.55 * (((a - a0) / TAU + 9) * nt % 1) - r * 0.16 * sin(a * 7 + a0),
    // ring by ring: up its outside, over the break, down its inside to the marrow
    Z = [[1.12, 0, 1, 0], [1, 0.4, 1, 0], [0.97, 0.75, 1, 0], [1, 1, 1, 0], [1, 1, -1, 0], [1 - th / r, 1, -1, 0.0008], [1 - th / r, 1, -1, 0.0008], [0.9 - th / r, 1, -1, r * 0.9], [0.02, 1, -1, r * 0.8]],
    v0 = sh.nv; // prettier-ignore
  for (let i = 0; i < Z.length; i++)
    for (let j = 0; j <= K; j++) {
      const a = (j / K) * TAU,
        t = top(a),
        [rk, f, sd, dn] = Z[i],
        g = i > 6 ? lerp(t, len - slant * 0.6, 0.7) - dn : t * f - dn,
        cx = cos(a) * r * rk,
        sy = sin(a) * r * rk * 0.86;
      sh.put(base[0] + d[0] * g + e1[0] * cx + e2[0] * sy, base[1] + d[1] * g + e1[1] * cx + e2[1] * sy, base[2] + d[2] * g + e1[2] * cx + e2[2] * sy, a * r, g, i > 6 ? Q : P, i > 6 ? 0.5 : 1, a * r, g, sd, i < 3 ? t - g + 0.0004 : i < 7 ? 0.0001 : 0.02);
      if (i && j && i !== 4 && i !== 6) {
        const v = sh.nv - 1;
        sh.quad(v - K - 2, v - K - 1, v, v - 1);
      }
    }
  sh.normals();
  const N = sh.ln;
  for (let i = 0; i < Z.length; i++) {
    const p = (v0 + i * (K + 1)) * 3,
      q = p + K * 3;
    for (let c = 0; c < 3; c++) N[p + c] = N[q + c] = (N[p + c] + N[q + c]) / 2;
  }
}
// ───── the rules
Object.assign(Tissue, {
  // a hinge along one lip, from u0 to u1 of the wound's length. The sheet lay towards the middle of the wound from there. drag: how far its free edge
  // was carried along the cut, the way the blade went
  lip(site, o, u0, u1, side, lenAt, drag = 0) {
    const nu = o.nu;
    o.hx = [];
    o.hy = [];
    o.dx = [];
    o.dy = [];
    o.len = [];
    o.shut = [];
    o.skew = [];
    for (let i = 0; i < nu; i++) {
      const g = i / (nu - 1),
        u = lerp(u0, u1, g),
        hw = site.half(u);
      o.skew.push(side * ((g - 0.5) * (u1 - u0) * site.L * (o.taper === undefined ? 0.55 : o.taper) - drag)); // narrower at its free edge than at its root
      o.hx.push(site.edge(u, side) + side * 0.0004);
      o.hy.push(u * site.L);
      o.dx.push(-side);
      o.dy.push(0);
      o.len.push(max(0.003, lenAt(g, hw)));
      o.shut.push(hw);
    }
    return o;
  },
  // ── what grows out of wound w, in steps (Tissue.tend). mute: it is only a rehearsal
  *grow(w, pw, mute) {
    const lvl = Wounds.level;
    if (lvl === 'none') return;
    for (const s of this.sites) if (s.on && s.w === w && !s.gone) s.gone = 1; // torn wider: what grew before goes, and it grows again
    if (!mute) this.room();
    const site = this.sites.find(s => !s.on);
    if (!site || !(yield* site.open(w))) return;
    site.n = 0;
    site.born = ++this.clock;
    if (mute) site.mute = site.gone = 1;
    // it may have healed, been torn wider or gone with its body in the meantime
    const over = () => !site.on || site.w !== w || (!mute && (site.gone || w.seed !== site.seed));
    const rnd = tisRand(w.seed),
      h = w.h,
      In = this.inside(h),
      I = In.I,
      inn = In.is,
      m = site.matter,
      M = MATTER[m],
      q = R.q,
      wetIn = inn === 'meat' || inn === 'drowned' || inn === 'blubber' || inn === 'jelly' || inn === 'light' || inn === 'mantle' || inn === 'marrow',
      kind = w.kind,
      L = site.L,
      W = site.W,
      D = site.D,
      rr = (a, b) => a + (b - a) * rnd(),
      pick = () => (rnd() < 0.5 ? -1 : 1);
    // wounds that lie on one another: what the first grew stands in the way of the rest, and a place hacked again and again is pulp, not a row of flaps
    let crowd = 0;
    for (const o of this.sites) if (o.on && o !== site && o.h === h && !o.gone && hyp(o.c[0] - site.c[0], o.c[1] - site.c[1], o.c[2] - site.c[2]) < (o.L + L) * 0.8) crowd++;
    const g = {
      w, site, rnd, rr, pick, h, In, I, inn, m, M, q, wetIn, kind, L, W, D, crowd,
      full: lvl === 'full',
      fleshy: (m === 'skin' || m === 'flesh') && wetIn,
      long: 2 * L,
      sz: clamp(max(L, W) / 0.05, 0.35, 1.25), // small wounds grow small things
      // He sees them from four metres off, on a screen as wide as a hand: what is to be read there has to be a hand long and a finger thick. So a wound grows
      // a few large things and, where nobody could see them, none of the small ones (fine)
      big: [2.3, 2.1, 1.5][q],
      fine: q > 1,
      heavy: pw >= 1.5,
      pw,
      lean: w.lean || 0,
      belly: null, // from where to where along the wound something has pushed out of it: nothing else stands across the hole there
      clear: (u, by = 0.05) => !g.belly || u < g.belly[0] - by || u > g.belly[1] + by,
      laps: [], // where hide hangs over a lip: which lip, about where along the wound, how far to either side
      burnt: clamp(max(w.char || 0, (w.heat || 0) * 0.6), 0, 1),
      glow: inn === 'jelly' || inn === 'light' ? 0.3 : 0,
      reach: w.reach || {},
      // which of its sides is the lower one as the body stands now, and how much lower; and which of its ends. What hangs, hangs from there
      dn: site.S[1] > 0 ? -1 : 1,
      steep: abs(site.S[1]),
      low: site.T[1] > 0 ? -1 : 1,
      // which way the meat runs, in the wound's own plane
      gx: vdot(w.grain || [0, 1, 0], site.s),
      gy: vdot(w.grain || [0, 1, 0], site.t),
      sheet: o => this.add(site, 0, x => x.make(site, o, rnd)),
      film: o => this.add(site, 3, x => x.make(site, o, rnd)),
      chain: o => this.add(site, 1, x => x.make(site, o, rnd)),
      web: gut => gut && this.add(site, 3, x => x.web(site, gut, rnd)),
      bit: (x, y, shut, o, build) => this.add(site, 2, b => b.make(site, x, y, shut, build, o)),
      // half the width of the hole at u of its length, dep of its depth down
      gap: (u, dep) => site.half(u) * (1 - pow(dep, (WOUND_KIND[kind] || WOUND_KIND.cut).wall)),
      // a place on a lip: [x, y, half width there]
      onLip: (side, u = rr(-0.85, 0.85), k = 1) => [site.mid(u) + side * site.half(u) * k, u * L, site.half(u)],
    }; // prettier-ignore
    // a piece of it at a time, for as long as there is a wound
    const wet = g.full && wetIn && crowd < 2;
    for (const part of [g.full && crowd < 2 && h.def.grow && 'growSign', g.fleshy && g.full && crowd < 2 && 'growHide', wet && (g.fine || !Gash.wants(h, w)) && 'growGuts', wet && D > 0.008 && g.long >= 0.03 && !Gash.wants(h, w) && !w.gash && 'growFlesh', 'growDry', 'growHot', !mute && 'growOut']) {
      if (!part) continue;
      for (const it = this[part](g); !it.next().done; ) {
        yield;
        if (over()) return;
      }
    }
    if (!site.n) site.on = false;
  },
  // ── what comes out of this body and no other (body.grow), large enough to be read from where he stands
  *growSign(g) {
    const { site, rr, rnd, I, L, D, q, heavy, h, dn } = g;
    if (h.def.grow !== 'roe' || D < 0.012 || g.long < 0.04 || g.kind === 'stab') return;
    // skeins of roe slide out over the lower lip and hang there, each egg as big as the stone of a plum, with the light still in it
    const egg = tisPaint(I.eggs || [0.95, 0.55, 0.2], { rough: 0.08, coat: 1, sss: 1 }),
      n = min(q ? 3 : 2, 1 + round(L * 11 * rr(0.5, 1.3)) + (heavy ? 1 : 0));
    for (let i = 0; i < n; i++) {
      const u = n > 1 ? lerp(-0.62, 0.62, (i + 0.5) / n) + rr(-0.12, 0.12) : rr(-0.3, 0.3),
        c = 3 + ((rnd() * 4) | 0),
        r0 = rr(0.0075, 0.0115) * (q > 1 ? 0.85 : 1),
        nk = min(TIS_CN, c * 2 + 1),
        len = (nk - 1) * r0 * 1.02,
        ph = rnd() * 9;
      yield;
      g.chain({
        n: nk, K: q > 1 ? 9 : 6, sub: 2, is: 7, p2: 0.011, hole: true, flesh: true, grav: 1, damp: 3, drag: 0.6, tip: 0.6, oval: 0.05,
        a: [site.mid(u) + dn * site.half(u) * 0.6, u * L, site.deep(u) * 0.3, site.half(u)], len,
        r: (f, k) => (k & 1 ? r0 * (0.84 + 0.32 * ((ph * (k + 3)) % 1)) : r0 * 0.3),
        paint: () => egg, stiff: () => 0.03,
        rest: (k, f) => [dn * (0.012 + 0.3 * f * len), sin(f * 5 + ph) * 0.12 * len, 0.012 * sin(PI * min(1, f * 2))],
      }); // prettier-ignore
    }
  },
  // ── hide that hangs. A nick grows nothing, or at most one soft lip. A cut lifts one tongue of it, where it can fall open: gravity draws the lower lip away
  // from the wound, and lays the upper one back over it. Only a long gash or a heavy blow lifts a second. A blow that burst the skin folds petals of it outward
  *growHide(g) {
    const { site, rr, pick, rnd, In, L, W, D, kind, lean, heavy, crowd, burnt, q, long, dn, steep } = g,
      th0 = clamp(In.ft * 0.42 + 0.0052, 0.005, 0.011) * (1 - 0.3 * burnt),
      soft = In.soft,
      kf = lerp(0.2, 0.09, min(1, soft)) * (1 + 3 * burnt),
      base = { th0, th1: th0 * 0.5, is: 1, flesh: true, top: null, soft, coarse: !q, grav: 1, damp: lerp(4.5, 3.5, min(1, soft)), k0: kf, k1: kf * 0.35, rag: 0.07, ragS: 0.03, taper: 0.35 },
      nuB = q ? 7 : 5,
      nvB = q ? 6 : 5,
      // a tongue of hide rooted on the lip about uc: as wide as wd metres at its root, len long. lop: how far its tip lies to one side
      hide = (u0, wd, side, len, o, lop = 0) => {
        const p1 = rnd() * TAU,
          p2 = rnd() * TAU,
          a = 0.62 * (1 + lop),
          b = 0.62 * (1 - lop),
          top = pow(a / (a + b), a) * pow(b / (a + b), b),
          drag = g.kind === 'cut' || g.kind === 'tear' ? clamp(0.012 * g.pw, 0, 0.03) * rr(-0.3, 1.2) : 0;
        // where the skin ends under it (the blade ran out over a rim) it cannot hang: then a little further along
        for (let t = 0; t < 3; t++) {
          const uc = t ? (t < 2 ? -0.55 : 0.3) * (abs(u0) < 0.2 ? sign(u0 || 1) * 0.6 : u0) : u0,
            us = min(wd / (2 * L), 0.93 - abs(uc)),
            x = g.sheet(this.lip(site, { ...base, ...o }, uc - us, uc + us, side, x => (len * (0.12 + 0.88 * pow(0.05 + 0.9 * x, a) * pow(0.95 - 0.9 * x, b)) * (1 + 0.1 * sin(x * 5 + p1) + 0.05 * sin(x * 11 + p2))) / top, drag));
          if (x) {
            g.laps.push([side, uc, us]);
            return x;
          }
        }
      };
    if (kind === 'crush') {
      if (max(L, W) < 0.016) return;
      const n = (q ? 2 : 1) + (heavy && q > 1 ? 1 : 0),
        a0 = rnd() * TAU;
      for (let p = 0; p < n; p++) {
        const nu = q ? 6 : 4,
          o = { ...base, nu, nv: nvB, sub: q > 1 ? 3 : 2, hx: [], hy: [], dx: [], dy: [], len: [], skew: [], open: rr(1.7, 2.5), curl: rr(-0.1, 0.25), pop: 1.2, rag: 0.14, ragS: 0.05 },
          aw = (TAU / max(3, n)) * rr(0.5, 0.75);
        for (let i = 0; i < nu; i++) {
          const x = i / (nu - 1),
            a = a0 + ((p + rr(-0.05, 0.05)) / n) * TAU + (x - 0.5) * aw,
            cx = sin(a) * W * 0.96,
            cy = cos(a) * L * 0.96,
            l = hyp(cx, cy) || 1;
          o.hx.push(cx);
          o.hy.push(cy);
          o.dx.push(-cx / l);
          o.dy.push(-cy / l);
          o.len.push(max(0.007, min(l * 0.8, 0.045) * (0.25 + 0.75 * pow(sin(PI * (0.08 + 0.84 * x)), 0.7)) * rr(0.9, 1.05)));
          o.skew.push(-(x - 0.5) * aw * l * 0.55);
        }
        g.sheet(o);
        yield;
      }
      return;
    }
    if (long < 0.035 || kind === 'stab') {
      // a nick, or the mouth of a thrust: one small soft lip, and that not always
      if (D > 0.006 && rnd() < (heavy ? 0.7 : 0.4)) hide(rr(-0.2, 0.2), long * rr(0.5, 0.75), steep > 0.3 ? dn : pick(), clamp(W * 0.9 + 0.005, 0.006, 0.013), { nu: 5, nv: 5, sub: 2, open: rr(1.4, 2.2), curl: rr(0, 0.2), th0: th0 * 0.7, th1: th0 * 0.4, k0: 0.4, k1: 0.2 }, rr(-0.3, 0.3));
      return;
    }
    const under = abs(lean) > 0.25, // the blade went in under one lip: it is undercut, and hangs further
      side = steep > 0.3 ? dn : abs(lean) > 0.1 ? sign(lean) : pick(),
      // a heavy blow on a big body skins a hand's breadth of it, or nobody would see from across the room that anything hangs there
      len = min(0.55 * long, clamp(W * (heavy ? 1.5 : 0.85) + 0.012 + (under && sign(lean) === side ? abs(lean) * D * 0.4 : 0), 0.015, heavy ? 0.085 : 0.065) * (0.4 + 0.6 * g.big)) * rr(0.9, 1.2) * (kind === 'tear' ? 1.2 : 1),
      uc = rr(-0.4, 0.4),
      shape = rnd();
    if (crowd ? rnd() < 0.4 : under || heavy || long > 0.13 || rnd() < 0.7) {
      // a broad tongue, or a leaf that hangs by one corner of its root, or a long strip
      if (shape < 0.5 || kind === 'tear') hide(uc, len * rr(1.5, 2.3), side, len, { nu: nuB, nv: nvB, sub: q > 1 ? 3 : 2, open: rr(1.9, 2.6), curl: rr(-0.1, 0.18), pop: 0.8, rag: kind === 'tear' ? 0.16 : 0.07 }, rr(-0.25, 0.25));
      else if (shape < 0.82) hide(uc, len * rr(1.9, 2.8), side, len * 1.1, { nu: nuB, nv: nvB, sub: q > 1 ? 3 : 2, open: rr(1.7, 2.4), curl: rr(-0.05, 0.25), pop: 0.8, taper: 0.5 }, pick() * rr(0.4, 0.65));
      else hide(uc, len * rr(0.6, 0.8), side, len * 1.6, { nu: 5, nv: nvB, sub: q > 1 ? 3 : 2, open: rr(1.7, 2.5), curl: rr(-0.15, 0.3), pop: 1, taper: 0.45, th0: th0 * 0.8, th1: th0 * 0.45 }, rr(-0.3, 0.3));
    }
    if (long > 0.09 && q && !crowd && (heavy || rnd() < 0.45)) {
      yield;
      // the second, always smaller, further along; over the wound it only lifts, and shows its red side
      const l2 = len * rr(0.42, 0.6),
        s2 = rnd() < 0.6 ? side : -side;
      hide(clamp(uc + (uc > 0 ? -1 : 1) * rr(0.6, 0.85), -0.7, 0.7), l2 * rr(1.4, 2.4), s2, l2, { nu: 5, nv: 5, sub: 2, open: s2 === side ? rr(1.5, 2.4) : rr(1.9, 2.5), curl: rr(0, 0.25), pop: 0.5, th0: th0 * 0.8, th1: th0 * 0.4, k0: s2 === side ? kf : 0.5, k1: s2 === side ? kf * 0.4 : 0.3 }, rr(-0.4, 0.4));
    }
  },
  // ── what still holds the two sides together, and what has let go: films and strings of it where the gape is narrow, and in a wide deep gash the ends of the
  // bundles that were cut through, sprung apart
  *growFlesh(g) {
    const { site, rr, rnd, In, L, W, D, kind, q, long, I } = g,
      F = In.F,
      str = tisPaint(tisMix3(F, I.fat, 0.35), { rough: 0.2, coat: 1, sss: 0.6 }),
      meat = tisPaint(F, { rough: 0.25, coat: 1, sss: 0.5 });
    if (kind !== 'stab' && W > 0.006) {
      // towards the ends of the wound, where the lips run together, a film still spans it
      const ends = rnd() < 0.5 ? [1, -1] : [-1, 1],
        nf = D > 0.014 && W > 0.009 ? min(q, 1 + (long > 0.1 ? 1 : 0)) : 0;
      for (let i = 0; i < max(1, nf); i++) {
        const e = ends[i],
          u = e * rr(0.42, 0.62);
        if (i < nf && g.clear(u, 0.16)) g.film({ u0: u - rr(0.12, 0.18), u1: u + rr(0.12, 0.18), dep: rr(0.07, 0.2), slack: rr(0.86, 1.02), waist: rr(0.3, 0.55), tear: rr(0.38, 0.72), in: rr(0.35, 0.6), thick: rr(1, 1.4), nu: 7, nv: 6, sub: q > 1 ? 3 : 2 });
        // and beside it a few strings, one of which parts
        const n = g.fine ? (i ? 2 : 3) : 0;
        for (let k = 0; k < n; k++) {
          const v = clamp(u - e * rr(-0.12, 0.26), -0.86, 0.86),
            dep = rr(0.06, 0.3),
            hw = g.gap(v, dep),
            mx = lerp(site.mid(v), site.floorX(v), dep),
            r0 = rr(0.0006, 0.0013),
            parts = k === n - 1 && rnd() < 0.7,
            ph = rnd() * 9,
            nk = q ? 9 : 7,
            wa = rr(1.2, 2.4);
          if (site.half(v) > 0.036 || hw < 0.003 || !g.clear(v)) continue;
          yield;
          g.chain({
            n: nk, K: q ? 5 : 4, sub: 2, is: 2,
            a: [mx - hw - 0.003, v * L, site.deep(v) * dep, site.half(v)],
            b: [mx + hw + 0.003, v * L + rr(-0.014, 0.014), site.deep(v) * dep * rr(0.6, 1.5), site.half(v)],
            len: 2 * hw * (parts ? rr(0.5, 0.8) : rr(1.03, 1.16)),
            // broad where it comes off the wall, drawn thin between, and never quite even
            r: f => r0 * (0.6 + wa * pow(abs(f * 2 - 1), 4)) * (1 + 0.25 * sin(f * 17 + ph)),
            wide: f => 0.45 * pow(abs(f * 2 - 1), 4),
            paint: () => str, brk: parts ? rr(1.05, 1.5) : 0, weak: 2 + ((rnd() * (nk - 4)) | 0), grav: 0.8, damp: 8, drag: 0.85, hole: true, flesh: true, thin: 0.45,
          }); // prettier-ignore
        }
      }
    }
    // a cut artery stands a little out of the meat, a pale tube with a dark mouth that beats while it pours; a sinew hangs out as a flat white cord
    if (kind !== 'crush' && D > 0.016 && W > 0.007) {
      if (this.what === 'artery' || (g.reach.artery && rnd() < 0.85)) yield* this.vessel(g, 0);
      if (this.what === 'sinew' || g.reach.tendon || (D > 0.03 && rnd() < 0.3)) yield* this.vessel(g, 1);
    }
    // the bundles of muscle a blade went through draw back, each as far as it likes. Their blunt ends stand up out of the wall, close together, and beside
    // them a few cords that were pulled out of the meat hang limp over the lower lip
    const lean = (MATTER[g.m].T + (I.fat[3] || 0.008) * 1.45 + 0.004) / D; // where the meat begins, under hide and fat, as a share of the depth
    if (W > 0.013 && lean < 0.55 && lean * D < 0.66 * W && kind !== 'stab' && (g.inn === 'meat' || g.inn === 'drowned' || g.inn === 'blubber')) {
      const side = rnd() < 0.75 || g.steep < 0.6 ? g.dn : -g.dn, // only from a wall that stands over it does a bundle hang across the hole
        uc = rr(-0.32, 0.32),
        k = sqrt(clamp(W / 0.028, 0.4, 1.4)),
        cords = q ? 3 : 2,
        base = { is: 4, hole: true, flesh: true, damp: 7, drag: 0.9, paint: () => meat },
        at = (u, dep) => {
          const x = lerp(site.mid(u), site.floorX(u), dep) + side * g.gap(u, dep);
          return [x + side * 0.004, u * L, site.deep(u) * dep, site.half(u)];
        };
      // the bundles hang side by side in one slab, torn off each at its own length: from the upper wall they fall limp across the hole, from the lower they
      // lean out over the lip
      if (W > 0.03) {
        // a gash as wide as that tears them: some still run right across it, drawn out thin in the middle, others have come out of the lower wall and
        // hang from the upper one
        const n = q > 1 ? 5 : q ? 4 : 2;
        for (let i = 0; i < n; i++) {
          const v = clamp(uc + ((i + 0.5) / n - 0.5) * 0.75 + rr(-0.05, 0.05), -0.7, 0.7),
            dep = clamp(lean * rr(0.9, 1.5), 0.1, 0.6),
            hw = g.gap(v, dep),
            mx = lerp(site.mid(v), site.floorX(v), dep),
            r0 = (0.0011 + 0.0018 * rnd() * rnd()) * k,
            parts = i !== 1 && rnd() < 0.55,
            slack = parts ? rr(0.8, 1) : rr(0.98, 1.05),
            ph = rnd() * 9,
            nk = q ? 12 : 9;
          if (hw < 0.006 || !g.clear(v)) continue;
          yield;
          g.chain({
            ...base, damp: 5, n: nk, K: q > 1 ? 9 : q ? 7 : 5, sub: 2, p1: 0.004,
            a: [mx - hw - 0.011, v * L, site.deep(v) * dep, site.half(v)],
            b: [mx + hw + 0.011, v * L + rr(-0.02, 0.02), site.deep(v) * clamp(dep * rr(0.7, 1.4), 0.1, 0.75), site.half(v)],
            len: 2 * (hw + 0.011) * slack,
            r: f => r0 * (0.75 + 1.25 * pow(abs(f * 2 - 1), 3)) * (1 + 0.16 * sin(f * 15 + ph) + 0.1 * sin(f * 31 + ph * 2)),
            wide: f => 0.12 + 0.3 * pow(abs(f * 2 - 1), 3),
            brk: parts ? rr(0.76, 0.93) / slack : 0, weak: g.dn > 0 ? nk - 2 : 0, grav: 1, stiff: f => 0.24 * pow(abs(f * 2 - 1), 3),
          }); // prettier-ignore
        }
        return;
      }
      if (g.belly) return;
      yield;
      const nb = 2 + ((rnd() * 2) | 0),
        wd = clamp(nb * 0.0095 * k, 0.014, 0.045),
        us = min(wd / (2 * L), 0.4),
        up = side !== g.dn,
        o = { nu: q ? 7 : 5, nv: q ? 6 : 5, sub: q > 1 ? 3 : 2, coarse: !q, is: 4, hole: true, flesh: true, top: () => meat, under: meat, p1: 0.006, p2: 1.5, th0: 0.0075 * k, th1: 0.0036 * k, open: up ? rr(0, 0.35) : rr(1.1, 1.5), curl: up ? rr(-0.1, 0.05) : lerp(0.62, 0.25, g.steep) * rr(0.8, 1.25), k0: up ? 0.12 : 0.24, k1: 0.05, damp: 7, drag: 0.8, ragS: 0.05, soft: 0.3, hx: [], hy: [], dx: [], dy: [], len: [], shut: [], skew: [], dep: [] },
        cut = Array.from({ length: nb }, () => rr(0.1, 0.5));
      cut[(rnd() * nb) | 0] = 0;
      // each end is blunt and round, and runs over into its neighbour's
      o.bite = g => {
        const x = clamp(g * nb - 0.5, 0, nb - 1.001),
          b = x | 0;
        return min(0.8, lerp(cut[b], cut[b + 1], smooth(0.2, 0.8, x - b)) + 0.16 * pow(0.5 + 0.5 * cos(g * nb * TAU), 3) + 0.22 * pow(abs(g * 2 - 1), 7));
      };
      for (let i = 0; i < o.nu; i++) {
        const x = i / (o.nu - 1),
          u = uc + (x * 2 - 1) * us,
          p = at(u, lean);
        o.hx.push(p[0]);
        o.hy.push(p[1]);
        o.dx.push(-side);
        o.dy.push(0);
        o.len.push((up ? 0.6 * site.half(u) + 0.012 : site.deep(u) * lean) + rr(0.013, 0.02) * k);
        o.shut.push(p[3]);
        o.skew.push(side * (x - 0.5) * wd * -0.32);
        o.dep.push(p[2]);
      }
      g.sheet(o);
      for (let i = 0; i < cords; i++) {
        // no two alike: one thick and short, one that was drawn out long
        const v = clamp(uc + rr(-0.32, 0.32), -0.78, 0.78),
          dep = min(0.6, lean * rr(0.9, 1.5)),
          r = rr(0.0008, 0.0019) * k,
          len = site.deep(v) * dep + (0.006 + 0.036 * pow(rnd(), 1.6)) * k,
          w = rr(0.1, 0.45),
          oy = rr(-0.55, 0.55),
          ph = rnd() * 9,
          ph2 = rnd() * 9;
        yield;
        g.chain({ ...base, n: q ? 9 : 7, K: q ? 5 : 4, sub: 2, p1: 0.004, lump: 0.6, a: at(v, dep), len, r: f => r * (1.35 + 1.3 * pow(1 - f, 7) - 0.55 * f + 0.18 * sin(f * 13 + ph) + 0.12 * sin(f * 29 + ph2)), wide: f => w * (1 - 0.6 * f), rest: (k, f) => [side * len * (f * f * 0.9 - 0.25 * f), len * f * (oy + 0.22 * sin(f * 5 + ph2)), len * f * (1 - 0.6 * f)], stiff: f => 0.3 * pow(1 - f, 3), grav: 1, damp: 5, tip: 0.6, thin: 0.45, feed: rr(0.15, 0.35) });
      } // prettier-ignore
    }
  },
  // cord 0: the end of an artery, 1: of a sinew. Both come out of the wall just under the fat. The tube stands up out of the hole and leans across it; the
  // sinew lies out over the lip, or falls across the hole where it hangs from its upper wall: a flat ribbon, and a thread or two beside it torn from the same end
  *vessel(g, cord) {
    const { site, rr, rnd, L, W, D, q, w, I } = g,
      // where the blood of it leaps from, if it does already; else anywhere but under a flap
      q0 = !cord && Spill.pours.find(p => p.w === w && p.pulse && p.u),
      lap = !q0 && g.laps.find(l => l[0] === g.dn),
      u = q0 ? clamp(q0.u[0], -0.7, 0.7) : lap ? clamp(lap[1] + (lap[1] > 0 ? -1 : 1) * (lap[2] + rr(0.12, 0.3)), -0.7, 0.7) : rr(-0.45, 0.45),
      dep = clamp(((MATTER[g.m].T + (I.fat[3] || 0.008) * 1.15 + 0.001) / D) * rr(1, 1.2), 0.12, 0.6),
      side = rnd() < 0.8 ? g.dn : -g.dn,
      k = clamp(W / 0.024, 0.55, 1.25),
      P = tisPaint([0.6, 0.4, 0.35], { rough: 0.22, coat: 1, sss: 0.6 }),
      down = site.deep(u) * dep,
      root = (u, deep) => [lerp(site.mid(u), site.floorX(u), dep) + side * (g.gap(u, dep) + deep), u * L, site.deep(u) * dep, site.half(u)],
      base = { sub: 2, is: 8, paint: () => P, hole: true, flesh: true, feed: 0.25 };
    if (!g.clear(u)) return;
    yield;
    if (!cord) {
      const r = 0.003 * k * rr(0.85, 1.2),
        len = down + r * rr(1.5, 3.2),
        oy = rr(-0.35, 0.35);
      return g.chain({ ...base, n: 6, K: q > 1 ? 12 : 8, p1: 0, tube: true, beat: true, a: root(u, r * 0.6), len, r: f => r * (0.92 + 0.14 * f), oval: 0.1, rest: (j, f) => [-side * (0.004 * f + len * 0.35 * f * f), len * f * oy, len * (0.95 * f - 0.1 * f * f)], stiff: f => 0.42 - 0.3 * f, grav: 0.8, damp: 6, tip: 1 }); // prettier-ignore
    }
    const fall = side !== g.dn && g.steep > 0.25,
      way = fall ? -side * 0.9 : side;
    for (let i = 0; i < (q ? 3 : 1); i++) {
      const r = (i ? 0.00042 : 0.00105) * k * rr(0.85, 1.2),
        len = (fall ? 1.4 * site.half(u) : down) + rr(0.016, 0.036) * k * (i ? 0.8 : 1),
        oy = rr(-0.4, 0.4),
        ph = rnd() * 9,
        cu = rr(0.05, 0.13) * len,
        fw = (i ? 0.15 : 0.42) + 0.1 * rnd();
      if (i) yield;
      // drawn tight all its life it springs back when it is cut: its end curls a little
      g.chain({ ...base, n: 10, K: q > 1 && !i ? 8 : 5, p1: 1, a: root(clamp(u + (i ? rr(-0.004, 0.004) / L : 0), -0.9, 0.9), 0.003), len, r: f => r * (1.2 - 0.25 * f + 0.08 * sin(f * 9 + ph)), wide: f => fw * (1 - 0.3 * f), lump: 0.4, oval: 0.1, rest: (j, f) => [way * len * (f * f * 0.9 - (fall ? 0 : 0.25) * f) + cu * sin(f * 5.5 + ph) * f * f, len * f * oy + cu * cos(f * 6.5 + ph) * f * f, len * f * (1 - 0.6 * f) * (fall ? 0.6 : 1)], stiff: f => 0.3 * pow(1 - f, 4) + 0.035 * f * f, grav: 1, damp: 5, tip: 0.85, thin: i ? 0.4 : 0 }); // prettier-ignore
    }
  },
  // ── a belly or a chest laid open: what lay packed inside pushes out into the hole and settles there. One thing, or two of a kind: a loop of gut that slides
  // out and hangs over the lower lip, a lobe of liver or lung that swells between the lips, or the clear roe of a drowned body. Not every time, and hardly
  // ever twice on one body
  *growGuts(g) {
    const { w, site, rr, rnd, In, I, inn, L, W, D, kind, q, heavy, h, reach, dn } = g,
      trunk = this.trunk(w),
      forced = /gut|roe|liver|lung/.test(this.what || '') && this.what,
      open = reach.organ || (trunk && D > 0.045) || forced;
    if (!open || W < 0.0125 || D < 0.022 || L < 0.045 || kind === 'stab') return;
    let odds = (reach.organ ? 0.5 : 0.25) * (heavy ? 1.6 : 1) * this.rare;
    for (const s of this.sites) if (s.on && s !== site && s.h.foe === h.foe && s.guts) odds *= 0.2;
    if (rnd() > odds && !forced) return;
    site.guts = true;
    const ribs = !!(w.bones && w.bones.some(b => b.rib)),
      roll = rnd(),
      what = forced || (inn === 'drowned' ? (roll < 0.45 ? 'roe' : roll < 0.75 ? 'gut' : 'liver') : inn === 'meat' || inn === 'blubber' ? (ribs ? (roll < 0.65 ? 'lung' : 'liver') : roll < 0.65 ? 'gut' : 'liver') : 'liver'),
      uc = rr(-0.22, 0.22),
      hw = site.half(uc),
      soft = { coat: 1, tex: 'FLESH', s: 8 };
    if (what === 'gut') {
      const gut = tisPaint(tisMix3(inn === 'drowned' ? [0.3, 0.16, 0.165] : [0.37, 0.15, 0.125], I.flesh, 0.15), { ...soft, rough: 0.16, sss: 0.5, em: g.glow }),
        r = clamp(hw * 0.52, 0.0075, 0.0125),
        loop = (u0, u1, len, r) => {
          const dep = 1.12, // out of the floor of the hole, where it is dark
            ph = rnd() * 9,
            x0 = lerp(site.mid(u0), site.floorX(u0), dep),
            x1 = lerp(site.mid(u1), site.floorX(u1), dep),
            d = site.deep(uc) * dep,
            far = max(0.02, (len - 2 * d) * 0.5);
          return g.chain({
            n: TIS_CN, K: q > 1 ? 12 : q ? 9 : 7, sub: q > 1 ? 3 : 2, is: 6, p1: r, p2: len, oval: 0.04,
            a: [x0, u0 * L, d, 0], b: [x1, u1 * L, d, 0], len,
            // it is tied off here and there, never quite even
            r: f => r * (1 + 0.1 * sin(f * 15 + ph) + 0.06 * sin(f * 37 + ph * 2)) * (1 - 0.16 * exp(-pow((f - 0.36 - 0.03 * ph) * 26, 2))),
            paint: () => gut,
            // up out of the hole, over the lower lip and back
            rest: (k, f) => {
              const s = sin(PI * f);
              return [dn * far * pow(s, 1.3) + 0.004 * sin(f * 11 + ph), 0.25 * r * sin(f * 9 + ph), (d + r * 1.1) * min(1, s * 2.3)];
            },
            stiff: () => 0.3, push: true, feed: rr(0.55, 0.85), apart: true, grav: 1, damp: 4.5, drag: 0.8, hole: true, flesh: true,
          }); // prettier-ignore
        },
        gap = (r * 1.35) / L;
      g.belly = [uc - gap - (r * 1.4) / L, uc + (q && L > 0.075 ? 2.6 : 1) * gap + (r * 1.4) / L];
      const one = loop(uc - gap, uc + gap, rr(0.17, 0.27) * clamp(L / 0.1, 0.7, 1.1), r);
      if (q) {
        yield;
        g.web(one);
        yield;
      }
      if (q && L > 0.075) loop(uc + gap * rr(1.8, 2.6), uc + gap * rr(-0.6, 0.2), rr(0.1, 0.16) * clamp(L / 0.1, 0.7, 1.1), r * 0.94);
    } else if (what === 'roe') {
      // a skein of it, heavy and close packed in its thin skin, slumps out over the lower lip. Its beads are painted on a soft lobe, hundreds of them; real
      // ones stand here and there out of it, so its outline is one of beads, and a few have come loose and stick to the lip
      const egg = tisPaint(I.eggs || [0.9, 0.55, 0.25], { rough: 0.08, coat: 1, sss: 1, em: I.eggGlow || 0 }),
        r0 = clamp(hw * 0.2, 0.0024, 0.0038),
        a = hw * rr(0.84, 0.94),
        b = min(L * rr(0.3, 0.4), max(a * 1.5, 0.026)),
        up = a * rr(0.75, 0.95),
        soft = { a, b, up, down: D * 0.5, over: rr(1.06, 1.16), sag: dn * a * rr(0.5, 0.8) * (0.35 + 0.65 * g.steep), notch: rr(0.05, 0.22), P: egg, round: true, na: q > 1 ? 30 : q ? 22 : 16, nr: q > 1 ? 20 : q ? 14 : 10 },
        x0 = dn * hw * 0.12;
      g.belly = [uc - b / L, uc + b / L];
      g.bit(site.mid(uc) + x0, uc * L, 0, { is: 7, hole: true, flesh: true, normals: true, p2: r0, rise: min(D * 0.7, 0.03), grow: rr(0.55, 0.8), soft: 0.0035 }, sh => {
        tisLobe(sh, soft, rnd);
        const at = [],
          n0 = sh.nv,
          far = (x, y, z, r) => at.every(p => hyp(p[0] - x, p[1] - y, p[2] - z) > (p[3] + r) * 0.9),
          most = q > 1 ? 24 : q ? 20 : 12;
        for (let t = 0; t < 400 && at.length < most * 0.7; t++) {
          const v = ((soft.nr * rr(0.42, 0.93)) | 0) * (soft.na + 1) + ((rnd() * soft.na) | 0),
            r = r0 * rr(0.85, 1.12),
            [x, y, z] = [0, 1, 2].map(c => sh.lp[v * 3 + c] - sh.ln[v * 3 + c] * r * 0.3);
          if (v < n0 && z > r * 0.6 && far(x, y, z, r)) at.push([x, y, z, r]);
        }
        for (let t = 0; t < 80 && at.length < most; t++) {
          const y = (rnd() + rnd() - 1) * b * 1.1,
            u = uc + y / L,
            x = dn * (site.half(u) + rr(0.001, 0.016)),
            r = r0 * rr(0.85, 1.12),
            s = sh.at(site.mid(u) + x, u * L, sh.h, 0.02);
          if (s && far(s[0], s[1], s[2] + r * 0.8, r)) at.push([s[0] + s[3] * r * 0.8, s[1] + s[4] * r * 0.8, s[2] + s[5] * r * 0.8, r]);
        }
        tisBeads(sh, at, egg, q > 1);
      });
    } else {
      const lung = what === 'lung',
        c = inn === 'jelly' || inn === 'light' ? tisMix3(I.flesh, I.fat, 0.4) : lung ? tisMix3([0.4, 0.17, 0.155], I.organ || I.flesh, 0.25) : tisMix3([0.115, 0.016, 0.014], tisRed(I.organ || I.flesh, I.look, 0.1), 0.3),
        P = tisPaint(c, { ...soft, rough: 0.16, sss: 0.5, em: g.glow * 0.6 }),
        a = hw * rr(0.68, 0.78),
        b = min(L * rr(0.3, 0.4), a * rr(1.7, 2.3)),
        up = a * rr(0.95, 1.2);
      g.belly = [uc - b / L, uc + b / L];
      if (!lung) {
        // the thick tongue of a liver slides out over the lower lip and lies there, heavy and slippery, its edge round, with a cleft or two in it
        const k = clamp(W / 0.024, 0.7, 1.35),
          wd = clamp(L * rr(0.32, 0.42), 0.022, 0.056),
          us = wd / (2 * L),
          dep = 0.42,
          cleft = rr(0.28, 0.72),
          p = rnd() * TAU,
          o = { nu: q ? 7 : 5, nv: q ? 6 : 5, sub: q > 1 ? 3 : 2, coarse: !q, is: 9, hole: true, flesh: true, top: () => P, under: P, p1: 0, p2: 1, th0: 0.015 * k, th1: 0.0065 * k, body: g => 0.25 + 0.75 * sqrt(max(0, 1 - pow(g * 2 - 1, 2))), open: rr(0.85, 1.1), curl: -rr(0.2, 0.3), k0: 0.18, k1: 0.02, damp: 5, drag: 0.8, ragS: 0, rag: 0, soft: 0.5, hx: [], hy: [], dx: [], dy: [], len: [], shut: [], skew: [], dep: [] }; // prettier-ignore
        o.bite = g => min(0.8, 0.75 * (1 - sqrt(max(0, 1 - pow(g * 2 - 1, 2)))) + 0.05 + 0.04 * sin(g * 7 + p) + 0.16 * exp(-pow((g - cleft) * 13, 2)));
        for (let i = 0; i < o.nu; i++) {
          const x = i / (o.nu - 1),
            u = uc + (x * 2 - 1) * us;
          o.hx.push(lerp(site.mid(u), site.floorX(u), dep) + dn * site.half(u) * 0.3);
          o.hy.push(u * L);
          o.dx.push(dn);
          o.dy.push(0);
          o.len.push(site.deep(u) * dep + (0.03 + 0.55 * W) * k);
          o.shut.push(site.half(u));
          o.skew.push(dn * (x - 0.5) * wd * 0.35); // wider at its end than where it comes out
          o.dep.push(site.deep(u) * dep);
        }
        g.sheet(o);
        if (h.spill) Spill.burst(site.X.slice(), site.N.slice(), { blood: h.spill, amount: 0.5, speed: 1, wide: 0.6 });
        return;
      }
      // it lies against the lower lip and leaves the upper part of the hole open and dark
      g.bit(site.mid(uc) + dn * hw * 0.2, uc * L, 0, { is: 9, hole: true, flesh: true, normals: true, p1: lung ? 1 : 0, rise: min(D * 0.7, 0.03), grow: rr(0.5, 0.8), soft: 0.0035 }, sh => tisLobe(sh, { a, b, up, down: D * 0.6, over: rr(1.16, 1.3), sag: dn * a * rr(0.45, 0.75) * (0.35 + 0.65 * g.steep), notch: rr(0.05, 0.3), P, na: q > 1 ? 28 : q ? 20 : 14, nr: q > 1 ? 18 : q ? 13 : 9 }, rnd));
    }
    if (h.spill) Spill.burst(site.X.slice(), site.N.slice(), { blood: h.spill, amount: 0.5, speed: 1, wide: 0.6 });
  },
  // ── what is dry breaks dry: woven stuff hangs in frayed strips, rope springs open, wood splits along its grain, plate is bent out, shell and stone flake
  *growDry(g) {
    const { site, rr, pick, rnd, m, M, L, W, D, kind, q, long, sz, heavy, onLip, h } = g,
      few = long < 0.035,
      fresh = tisPaint(M.c, { rough: M.rough, metal: M.metal || 0, tex: M.tex, s: M.s, sss: m === 'wax' ? 1 : 0 }),
      soak = g.wetIn || g.inn === 'rope' || g.inn === 'hollow' ? rr(0.012, 0.03) : 0,
      // which way along the wound the grain runs (wood, plate that was drawn): most of the way along it
      along = abs(g.gy) > 0.2 ? sign(g.gy) : pick();
    const woven = m === 'cloth' || m === 'silt' || m === 'hem';
    if (woven || m === 'leather') {
      const hide = m === 'leather',
        n = few ? (rnd() < 0.6 ? 1 : 0) : min(hide ? 2 : q ? 3 : 2, 1 + round(L * 12 * rr(0.5, 1.2)));
      for (let i = 0; i < n; i++) {
        const uc = n > 1 ? lerp(-0.6, 0.6, i / (n - 1)) + rr(-0.15, 0.15) : rr(-0.4, 0.4),
          wd = (hide ? rr(0.03, 0.055) : rr(0.022, 0.05)) * sz * g.big,
          us = min(wd / (2 * L), 0.9 - abs(uc)),
          side = g.steep > 0.3 && rnd() < 0.7 ? g.dn : pick(),
          len = (hide ? rr(0.022, 0.045) : rr(0.045, 0.11)) * sz * g.big * (kind === 'stab' ? 0.6 : 1),
          bp = site.paintAt(...onLip(side, uc)),
          a = rr(0.55, 1),
          ph = rnd() * TAU,
          // a strip tears along its threads: straight sides, and an end that runs off at a slant
          sl = rr(-0.45, 0.45),
          waves = clamp(wd / 0.016, 1.1, 3) * rr(0.8, 1.2);
        yield;
        g.sheet(
          this.lip(
            site,
            hide
              ? { nu: q ? 6 : 4, nv: 5, sub: 2, coarse: !q, is: 0, th0: 0.0045, th1: 0.0032, open: rr(1, 1.9), curl: rr(0.02, 0.2), k0: 0.7, k1: 0.45, under: tisPaint(vmul(M.c, 1.4), { rough: 0.95, tex: 'LEATHER', s: 6 }), damp: 3, pop: 0.6, rag: 0.1, taper: 0.3 }
              : { nu: q ? 7 : 5, nv: q ? 6 : 5, sub: q > 1 ? 3 : 2, coarse: true, is: 3, th0: 0.0016, th1: 0.001, open: rr(1.2, 2.6), curl: rr(-0.15, 0.25), k0: 0.12, k1: 0.015, under: h.def.lining ? tisPaint(h.def.lining, { rough: 0.9, tex: M.tex, s: M.s }) : tisMix(bp, fresh, 0.25), damp: 2.6, drag: 0.6, pop: 0.6, rag: 0, ragS: 0.03, taper: rr(-0.1, 0.3), p1: soak, p2: 1.6, folds: 1 + 0.2 * a, fold: ((0.17 * wd) / waves) * a, fw: (TAU * waves) / (q ? 6 : 4), grav: 0.9 },
            uc - us, uc + us, side, x => len * (1 + sl * (x * 2 - 1) + 0.08 * sin(x * 6 + ph)), 0),
        ); // prettier-ignore
      }
    }
    // threads and yarns that have come out of the lay
    if (woven) {
      for (let i = !g.fine ? 0 : few ? 1 : min(4, 1 + round(L * 16)); i > 0; i--) {
        const side = pick(),
          p = onLip(side, undefined, 0.98),
          bp = site.paintAt(p[0], p[1]),
          len = rr(0.018, 0.06),
          tw = rr(-7, 7),
          ph = rnd() * TAU,
          ox = side * rr(0.3, 1),
          oy = rr(-0.6, 0.6);
        yield;
        g.chain({ n: 8, K: 3, sub: 2, is: 10, p2: 0.0006, a: [p[0], p[1], 0.001, p[2]], len, r: f => 0.00036 * (1 + 0.3 * sin(f * 21 + ph)), paint: () => bp, thin: 0.45, tip: 1, grav: 0.35, damp: 6, rest: (k, f) => [(ox * f + sin(f * tw + ph) * 0.22 * f) * len, (oy * f + cos(f * tw + ph) * 0.22 * f) * len, f * (1 - 0.5 * f) * len * 0.8], stiff: f => 0.14 * (1 - f) });
      }
    }
    if (m === 'rope') {
      // each strand the blade went through springs open like a brush: on both sides of the cut the yarns fly apart, with the turns of the lay still in them
      // near the cut, and from there on each goes its own way and droops
      const nb = few ? 1 : min(q ? 3 : 2, 1 + round(L * 14 * rr(0.6, 1.2))),
        each = q ? (q > 1 ? 6 : 4) : 3;
      for (let b = 0; b < nb; b++) {
        const side = b === 1 ? -g.dn : g.dn,
          u = nb > 1 ? lerp(-0.6, 0.6, b / (nb - 1)) + rr(-0.15, 0.15) : rr(-0.3, 0.3),
          p = onLip(side, u, 0.9),
          bp = site.paintAt(p[0], p[1]),
          P = tisMix(bp, fresh, 0.75),
          len0 = rr(0.05, 0.1) * (0.6 + 0.4 * sz) * g.big * (heavy ? 1.3 : 1),
          a0 = rnd() * TAU,
          hand = rnd() < 0.85 ? 1 : -1;
        for (let i = 0; i < each; i++) {
          const a = a0 + (i / each) * TAU + rr(-0.3, 0.3),
            r = rr(0.0013, 0.0026) * g.big,
            len = len0 * rr(0.45, 1.25),
            tw = rr(1.8, 3.6) * hand,
            sp = rr(0.12, 0.62), // how far it leans out of the bunch
            ph = rnd() * 9,
            y0 = cos(a) * 0.0035 * g.big,
            x0 = sin(a) * 0.0026 * g.big;
          yield;
          g.chain({
            n: 9, K: q > 1 ? 6 : 5, sub: 2, is: 10, p1: soak * 0.7, p2: r,
            a: [p[0] + x0, p[1] + y0, 0.0015, p[2] * 0.95], len,
            r: f => r * (1.1 - 0.4 * f + 0.08 * sin(f * 17 + ph)),
            paint: () => P, thin: 0.6, tip: 0.45, grav: 0.7, damp: 3.5,
            rest: (k, f) => {
              const t = a + tw * (1 - pow(1 - f, 2)), // most of its turns are near the cut
                o = sp * f + 0.05 * sin(f * 9 + ph) * f;
              return [(side * (0.2 * f + 0.5 * f * f) + sin(t) * o * 0.7) * len, cos(t) * o * len, (0.95 * f - 0.45 * f * f) * len];
            },
            stiff: f => 0.32 * pow(1 - f, 1.5) + 0.03,
          }); // prettier-ignore
        }
      }
    }
    if (m === 'wood') {
      // splinters: long, thin, along the grain, each still fast at one end, where it runs out into the whole surface, and lifted at the other, where it has torn
      // into needles. A few large, the rest small
      const n = few ? 2 : min(q ? (q > 1 ? 7 : 5) : 3, 3 + round(L * 18 * rr(0.4, 1.2))),
        pale = tisPaint(vmul(M.c, 1.15), { rough: 0.8, tex: 'WOOD', s: 3 });
      for (let i = 0; i < n; i++) {
        const side = i & 1 ? -1 : 1,
          big = i < 2 ? rr(0.6, 1) : pow(rnd(), 1.4) * 0.6,
          p = onLip(side, rr(-0.8, 0.8), rr(1, 1.25)),
          bp = site.paintAt(p[0], p[1]),
          len = lerp(0.022, 0.1, big) * (kind === 'crush' ? 0.7 : 1) * sz * (0.35 + 0.65 * g.big),
          th = lerp(0.0011, 0.0034, big),
          lift = rr(0.14, 0.42),
          bow = rr(-0.1, 0.3),
          a = along * (i % 3 === 2 ? -1 : 1),
          nc = q > 1 ? (big > 0.4 ? 9 : 6) : big > 0.4 ? 6 : 4,
          peak = rr(0.2, 0.8) * nc,
          wide = lerp(0.0036, 0.013, big) * sz * (0.35 + 0.65 * g.big),
          root = f => (0.12 + 0.88 * smooth(0, 0.42, f)) * (1 - 0.2 * f * f),
          slant = (rr(-0.5, 0.5) * wide) / len,
          E = [];
        // every other line across it is the point of a needle, the ones between are the clefts
        for (let j = 0; j <= nc; j++) E.push(clamp(1 - 0.5 * pow(abs(j - peak) / nc, 0.8) - (j & 1 ? rr(0, 0.16) : rr(0.22, 0.46)), 0.12, 1));
        yield;
        g.bit(p[0], p[1], p[2], { is: 11 }, sh =>
          tisLeaf(sh, { org: [side * 0.001, 0, -th * 0.9], dir: [side * rr(-0.2, 0.1), a, sin(lift)], up: [0, 0, 1], len, wide, w: root, side: f => slant * (1 - root(f)), bend: f => bow * f, cup: 0.7, th: f => th * (1 - 0.7 * f), end: x => E[round(x * nc)], nf: big > 0.5 ? 9 : 6, nc, grain: true, rough: 0.0007, top: bp, under: pale }, rnd),
        ); // prettier-ignore
      }
      for (let i = few || !q ? 1 : 2; i > 0; i--) {
        const side = pick(),
          p = onLip(side, undefined, rr(0.8, 1)),
          len = rr(0.012, 0.03) * sz;
        yield;
        g.bit(p[0], p[1], p[2], { is: 11 }, sh => tisSpike(sh, { base: [side * 0.002, 0, -0.004], dir: [side * rr(-0.4, 0.3), along * rr(0.6, 1), rr(0.2, 0.6)], len, r0: rr(0.0011, 0.002), K: 6, rings: 6, flat: rr(0.4, 0.8), tp: 0.8, bend: [0, 0, len * rr(0, 0.25)], paint: () => pale }, rnd));
      }
    } else if (M.metal) {
      // torn plate: the edge is bent up and rolled back all along, in a few long teeth where it gave way, high where the blade pulled hardest and nothing at
      // the ends
      for (let i = 0; i < (few || !q ? 1 : 2); i++) {
        const side = i ? -g.dn : g.dn,
          uc = rr(-0.2, 0.2) * (i ? 2 : 1),
          us = min(i ? rr(0.4, 0.6) : rr(0.65, 0.85), 0.94 - abs(uc)),
          p = onLip(side, uc, 1),
          bp = site.paintAt(p[0] + side * 0.004, p[1]),
          H = rr(0.011, 0.021) * sz * (i ? 0.75 : 1) * (heavy ? 1.25 : 1) * (0.3 + 0.7 * g.big),
          th = clamp(M.T * 0.3, 0.0013, 0.0026),
          nc = clamp(round(us * L * 2 * (q > 1 ? 460 : 260)), 12, q > 1 ? 52 : 26),
          // it has gone in a few places, and what stands between two such clefts is one tongue: where that ends, how high it stands, how it slants, how it is rolled
          Z = [];
        for (let x = 0; x < 1; ) {
          const e = x + rr(0.6, 1.5) * clamp(0.034 / (us * L * 2), 0.2, 0.7);
          Z.push([x, e > 0.88 ? 1.001 : e, rr(0.7, 1), rr(-0.35, 0.35), rr(0.0045, 0.0085)]);
          x = Z[Z.length - 1][1];
        }
        const ph = rnd() * 9,
          tongue = x => Z.find(z => x < z[1]) || Z[Z.length - 1],
          high = x => {
            const z = tongue(x),
              t = ((x - z[0]) / (z[1] - z[0])) * 2 - 1;
            return z[2] * (0.28 + 0.72 * pow(1 - pow(abs(t), 3.5), 0.7)) * (1 + z[3] * t) * (1 + 0.06 * sin(x * 31 + ph) + 0.05 * sin(x * 83 + ph * 2));
          };
        yield;
        g.bit(p[0], p[1], p[2], { is: 13, p2: m === 'bronze' || m === 'bellskin' ? 1 : 0 }, sh =>
          tisRim(sh, { side, nc, nf: q > 1 ? 8 : 5, th, r: x => tongue(x)[4] * sz, top: bp, under: fresh, at: x => [site.edge(uc + (x * 2 - 1) * us, side), (uc + (x * 2 - 1) * us) * L], h: x => 0.0015 + H * pow(sin(PI * clamp(x, 0.001, 0.999)), 0.6) * high(x) }),
        ); // prettier-ignore
      }
    } else if (m === 'wax' || m === 'tar') {
      const n = few ? (rnd() < 0.5 ? 1 : 0) : min(q ? 3 : 2, 1 + round(L * 9));
      for (let i = 0; i < n; i++) {
        const side = pick(),
          p = onLip(side, undefined, 1),
          bp = site.paintAt(p[0], p[1]);
        if (m === 'tar') {
          // tar does not break: it lets go in a thick string that sags
          const len = rr(0.03, 0.06),
            r = rr(0.0014, 0.0026);
          yield;
          g.chain({ n: 9, K: 6, sub: 2, is: 0, a: [p[0], p[1], 0.002, p[2]], len, r: f => r * (1.7 - 1.3 * sin(PI * min(1, f * 1.1)) + 0.9 * f * f), paint: () => fresh, tip: 1, damp: 8, drag: 0.9, st: 0.7, feed: 0.8 });
          continue;
        }
        // wax comes up before the edge in a thick shaving that rolls itself over, thin and clear at its end
        const uc = clamp(p[1] / L, -0.6, 0.6),
          us = min(rr(0.016, 0.03) * sz / L, 0.9 - abs(uc)),
          H = rr(0.015, 0.026) * sz * (0.3 + 0.7 * g.big),
          bnd = rr(0.35, 0.65),
          roll = rr(0.0052, 0.0075) * sz,
          ph = rnd() * 9;
        yield;
        g.bit(...onLip(side, uc, 1), { is: 14 }, sh =>
          tisRim(sh, { side, nc: q > 1 ? 22 : 12, nf: q > 1 ? 12 : 7, th: 0.0034, thin: 0.7, r: () => roll, top: bp, under: fresh, at: x => [site.edge(uc + (x * 2 - 1) * us, side), (uc + (x * 2 - 1) * us) * L], h: x => 0.002 + H * pow(sin(PI * pow(clamp(x, 0.001, 0.999), Math.log(0.5) / Math.log(bnd))), 0.55) * (1 + 0.07 * sin(x * 11 + ph) + 0.03 * sin(x * 29 + ph)) }),
        ); // prettier-ignore
      }
    } else if (m === 'slag') {
      // the crust has cracked into plates; where one is levered up, what has not cooled looks out from under it
      yield* this.tiles(g, { is: 15, p1: rr(0.55, 0.9) }, rr(0.004, 0.0065), fresh);
    } else if (M.hard && m === 'glass') {
      for (let i = few ? 1 : min(q ? 4 : 2, 1 + round(L * 14 * rr(0.6, 1.2))); i > 0; i--) {
        const side = pick(),
          p = onLip(side, undefined, rr(0.85, 1.1)),
          tilt = rr(0.4, 1.25),
          P = tisPaint(M.c, { rough: 0.05, coat: 1, thr: 0.5, tex: M.tex, s: M.s });
        yield;
        g.bit(p[0], p[1], p[2], {}, sh => tisSpike(sh, { base: [0, 0, -0.003], dir: [side * cos(tilt), rr(-0.6, 0.6), sin(tilt)], len: rr(0.015, 0.045) * sz, r0: rr(0.004, 0.009) * sz, K: 4, rings: 3, flat: 0.22, sd: 1, paint: () => P }, rnd));
      }
    } else if (M.hard && m !== 'stone') {
      // shell, bone, the leaves of a cuttlebone: a piece or two broken loose and levered up along the lip, the broken edge showing its layers
      yield* this.tiles(g, { is: 12, p2: m === 'chalk' ? 1500 : m === 'bone' ? 500 : 1100 }, clamp(M.T * 0.28, 0.0024, 0.0052), fresh);
    }
    // and chips of it lie in the hole
    if (M.hard && D > 0.01 && W > 0.006 && m !== 'glass' && !M.metal)
      for (let i = few ? 1 : q ? 4 : 2; i > 0; i--) {
        const u = rr(-0.6, 0.6),
          dep = rr(0.35, 0.8),
          r = rr(0.0022, 0.0055) * clamp(W / 0.02, 0.6, 1.4),
          x = lerp(site.mid(u), site.floorX(u), dep) + rr(-0.6, 0.6) * g.gap(u, dep),
          z = -site.deep(u) * dep;
        yield;
        g.bit(x, u * L, 0, { is: m === 'wood' ? 11 : 12, hole: true, p2: 0 }, sh => tisSpike(sh, { base: [0, 0, z], dir: [rr(-1, 1), rr(-1, 1), rr(-0.2, 0.4)], len: r * rr(1.6, 3), r0: r * 0.9, r1: r * 0.35, K: 5, rings: 3, flat: rr(0.45, 0.8), paint: () => fresh }, rnd));
      }
  },
  // pieces of something hard, cracked loose along the lips. o: is, p1, p2, th: how thick, fresh: what it is made of
  *tiles(g, o, th, fresh) {
    const { site, rr, rnd, q, L, long, sz, heavy } = g,
      few = long < 0.035,
      n = few ? (rnd() < 0.6 ? 1 : 0) : min(q ? 3 : 2, 1 + round(L * 9 * rr(0.6, 1.2)));
    for (let i = 0; i < n; i++) {
      const side = i & 1 ? -1 : 1,
        big = i ? rr(0.45, 0.8) : 1,
        uc = n > 1 ? lerp(-0.5, 0.5, (i * 0.618 + rnd() * 0.3) % 1) : rr(-0.35, 0.35),
        us = min((rr(0.014, 0.025) * sz * big * g.big) / L, 0.92 - abs(uc)),
        D = rr(0.013, 0.026) * sz * big * g.big,
        c1 = rr(0.16, 0.42),
        c2 = rr(0.58, 0.84),
        at = x => [site.edge(uc + (x * 2 - 1) * us, side) + side * 0.0012 * (0.5 + 0.5 * sin(x * 23 + ph) * sin(x * 9 + ph)), (uc + (x * 2 - 1) * us) * L],
        ph = rnd() * 9,
        out = site.paintAt(...at(0.5));
      yield;
      g.bit(site.edge(uc, side), uc * L, site.half(uc), o, sh =>
        tisTile(sh, { side, at, th: th * lerp(0.8, 1, big), tilt: rr(0.2, 0.42) * (heavy ? 1.25 : 1), slant: rr(-0.35, 0.35), long: us * L * 2, nt: q > 1 ? 4 : 3, nc: q > 1 ? 11 : 6, cut: [[0, D * rr(0.15, 0.55)], [c1, D * rr(0.7, 1.05)], [c2, D * rr(0.65, 1)], [1, D * rr(0.12, 0.5)]], top: q ? (x, y) => site.paintAt(x, y) : () => out, under: fresh, bed: fresh }),
      ); // prettier-ignore
    }
  },
  // ── what is molten inside runs out in a thread that sags, crusts over from its skin and its end, and is gone in a breath or two
  *growHot(g) {
    const { site, rr, rnd, inn, q, L, D, long, heavy, low, In } = g;
    if (!(inn === 'slag' || In.bl.hot) || long < 0.03 || D < 0.006) return;
    const hotP = tisPaint([1, 0.4, 0.08], { rough: 0.4, em: 1, tex: 'SLAG', s: 3 });
    for (let i = 0; i < 1 + (heavy && q ? 1 : 0); i++) {
      const u = low * rr(0.35, 0.85),
        len = rr(0.05, 0.12) * (i ? 0.6 : 1),
        r0 = rr(0.0016, 0.0026);
      yield;
      if (g.m !== 'dough') g.chain({ n: 9, K: q ? 6 : 4, sub: 2, is: 5, a: [site.mid(u), u * L, 0.002, 0], len, r: f => r0 * (1 - 0.7 * f + (f > 0.8 ? 2.2 * (f - 0.8) : 0)), paint: () => hotP, tip: 1, grav: 1, damp: 6, drag: 0.8, st: 0.6, thin: 0.5, cool: rr(1.1, 1.7), life: rr(1.5, 2.2), feed: 0.35, rest: (k, f) => [0, 0, f * 0.004], stiff: () => 0 });
    }
    if (g.m !== 'dough') return;
    // a body that is itself still soft with heat does not break and does not tear: its lips are drawn up thick and round, and between them strings of it hang,
    // sag, crust over and part
    const crust = tisPaint(MATTER.dough.c, { rough: 0.5, em: 1, tex: 'SLAG', s: 3 }),
      sz = g.sz;
    for (let i = 0; i < (q ? 2 : 1); i++) {
      const side = i ? -g.dn : g.dn,
        uc = rr(-0.25, 0.25) * (i ? 2 : 1),
        us = min(i ? rr(0.35, 0.5) : rr(0.6, 0.8), 0.92 - abs(uc)),
        H = rr(0.012, 0.019) * sz * (i ? 0.7 : 1),
        ph = rnd() * 9;
      yield;
      g.bit(...g.onLip(side, uc, 1), { is: 5, p1: 0.78, cool: rr(9, 13), grow: 0.3, flesh: false }, sh =>
        tisRim(sh, { side, nc: q > 1 ? 30 : 16, nf: q > 1 ? 9 : 6, th: 0.0062 * sz, thin: 0.35, r: () => 0.0085 * sz, top: crust, under: crust, at: x => [site.edge(uc + (x * 2 - 1) * us, side), (uc + (x * 2 - 1) * us) * L], h: x => 0.002 + H * pow(sin(PI * clamp(x, 0.001, 0.999)), 0.7) * (1 + 0.28 * sin(x * 13 + ph) + 0.12 * sin(x * 29 + ph * 2)) }),
      ); // prettier-ignore
    }
    for (let i = q > 1 ? 5 : q ? 4 : 2; i > 0; i--) {
      const u = rr(-0.75, 0.75),
        e0 = site.edge(u, -1),
        e1 = site.edge(u, 1),
        r0 = rr(0.002, 0.0036) * clamp(site.half(u) / 0.012, 0.5, 1.2),
        ph = rnd() * 9;
      if (e1 - e0 < 0.006) continue;
      yield;
      g.chain({ n: 10, K: q > 1 ? 9 : q ? 7 : 5, sub: 2, is: 5, a: [e0 - 0.002, u * L, 0.004, site.half(u)], b: [e1 + 0.002, u * L + rr(-0.012, 0.012), 0.004, site.half(u)], len: (e1 - e0 + 0.004) * rr(1.05, 1.5), r: f => r0 * (0.6 + 0.9 * pow(abs(f * 2 - 1), 2.5)) * (1 + 0.15 * sin(f * 14 + ph)), wide: f => 0.3 * pow(abs(f * 2 - 1), 3), paint: () => hotP, brk: rnd() < 0.5 ? 1.25 : 0, weak: 3 + ((rnd() * 4) | 0), grav: 1, damp: 7, drag: 0.85, st: 0.7, thin: 0.5, cool: rr(5, 9), life: rr(9, 14) });
    }
  },
  // ── what a heavy blow knocks loose: a lump of hide with what was under it, flung away; the end of a bone it broke; and out of something that is not flesh
  // what it was stuffed with, or what had made its home in the dark of it
  *growOut(g) {
    const { w, site, rr, rnd, In, I, inn, m, L, W, D, kind, q, long, heavy, full, h } = g,
      what = this.what;
    if (!full || kind === 'stab') return;
    if ((g.fleshy && heavy && long >= 0.04) || what === 'lump')
      for (let i = kind === 'crush' && q && rnd() < 0.6 ? 2 : 1; i > 0; i--) {
        const c = this.chunks.find(c => !c.on),
          P = G.player && G.player.pos,
          away = P ? vnorm([site.X[0] - P[0], 0, site.X[2] - P[2]]) : [0, 0, 0],
          a = clamp(W * rr(0.7, 1.4), 0.012, 0.036) * (i > 1 ? 0.7 : 1),
          sd = rr(-2.2, 2.2);
        if (!c) break;
        yield;
        c.make(site, { a, b: a * rr(1.1, 1.8), c: a * rr(0.45, 0.75), skin: site.paintAt(0, 0), blood: In.bl, u: In.u, v: [site.N[0] * rr(1, 2.4) + site.T[0] * sd + away[0] * rr(0, 1.2), rr(1.6, 3.4) + site.N[1], site.N[2] * rr(1, 2.4) + site.T[2] * sd + away[2] * rr(0, 1.2)] }, rnd); // prettier-ignore
      }
    if ((g.wetIn && I.bone && heavy && w.bones && w.bones.length && D > 0.04 && W > 0.012 && !site.guts && rnd() < 0.35) || what === 'bone') {
      const u = rr(-0.3, 0.3),
        r = clamp(site.half(u) * 0.42, 0.005, 0.0095),
        P = tisPaint(tisMix3(vmul(I.bone, 0.5), I.flesh, 0.15), { rough: 0.5, sss: 0.2 });
      yield;
      g.bit(site.mid(u) - g.dn * site.half(u) * 0.2, u * L, 0, { is: 12, hole: true, flesh: true, normals: true, p1: D * 0.65 + 0.028, p2: 420, rise: 0.012, grow: 0.12 }, sh =>
        tisBone(sh, { base: [0, 0, -D * 0.65], dir: [g.dn * rr(0.1, 0.45), rr(-0.5, 0.5), 1], len: D * 0.65 + rr(0.006, 0.016), r, th: r * 0.34, K: q > 1 ? 18 : q ? 14 : 10, P, Q: tisPaint(vmul(I.flesh, 0.45), { rough: 0.3, coat: 1 }) }, rnd),
      ); // prettier-ignore
    }
    if (!q || !(inn === 'hollow' || inn === 'rope') || !((heavy && D >= 0.04 && L >= 0.05 && this.trunk(w) && rnd() < 0.3 * this.rare) || what === 'eel' || what === 'wool')) return;
    const loop = o => g.chain({ n: TIS_CN, K: TIS_CK, sub: q > 1 ? 3 : 2, a: [site.mid(-0.2), -0.2 * L, D * 0.6, 0], rest: (k, f) => [sin(f * 9) * 0.012, cos(f * 7) * 0.012, f * 0.05 - D * 0.3], grav: 1, damp: 2.6, drag: 0.7, hole: true, tip: 0.7, feed: 0.7, ...o });
    site.guts = true;
    if (what ? what === 'wool' : m === 'rope' || m === 'cloth') {
      const wool = tisPaint([0.3, 0.255, 0.185], { rough: 1, fuzz: 2, tex: 'WOOL', s: 6 });
      for (let i = 0; i < 2; i++) {
        const u = rr(-0.4, 0.4),
          r = rr(0.011, 0.017),
          ph = rnd() * 9;
        yield;
        loop({ n: 7, sub: 4, grav: 0.6, damp: 4, lump: 0.6, a: [site.mid(u), u * L, D * 0.4, 0], len: rr(0.05, 0.1), r: f => r * (1 - 0.35 * f + 0.22 * sin(f * 11 + ph)), wide: () => 0.25, oval: 0.2, paint: () => wool });
      }
    } else {
      // its tail hangs out: flat, and drawn out to a point
      const eel = f => tisPaint([0.022 + 0.02 * f, 0.026 + 0.014 * f, 0.018 + 0.006 * f], { rough: 0.3, coat: 0.7, tex: 'FLESH', s: 9 });
      loop({ len: rr(0.18, 0.28), r: f => 0.0115 * (1 - 0.86 * pow(f, 1.7)), wide: f => 0.75 * f * f, tip: 1, paint: eel });
      Spill.burst(site.X.slice(), site.N.slice(), { blood: 'water', amount: 0.8, speed: 1.2, wide: 0.5 });
    }
  },
});

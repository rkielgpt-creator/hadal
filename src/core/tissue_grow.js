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
    run += hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);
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
        sh.quad(v - K - 2, v - 1, v, v - K - 1);
      }
    }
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
      o.hx.push(site.mid(u) + side * (hw + 0.0004));
      o.hy.push(u * site.L);
      o.dx.push(-side);
      o.dy.push(0);
      o.len.push(max(0.003, lenAt(g, hw)));
      o.shut.push(hw);
    }
    return o;
  },
  // ── what grows out of wound w
  grow(w, pw, blow) {
    const lvl = Wounds.level;
    if (lvl === 'none') return;
    w.tis = w.seed;
    w.tisL = w.L;
    for (const s of this.sites) if (s.on && s.w === w && !s.gone) s.gone = 1; // torn wider: what grew before goes, and it grows again
    this.room();
    const site = this.sites.find(s => !s.on);
    if (!site || !site.open(w)) return;
    site.n = 0;
    site.born = ++this.clock;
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
    for (const o of this.sites) if (o.on && o !== site && o.h === h && !o.gone && hypot(o.c[0] - site.c[0], o.c[1] - site.c[1], o.c[2] - site.c[2]) < (o.L + L) * 0.8) crowd++;
    const g = {
      w, blow, site, rnd, rr, pick, h, In, I, inn, m, M, q, wetIn, kind, L, W, D, crowd,
      full: lvl === 'full',
      fleshy: (m === 'skin' || m === 'flesh') && wetIn,
      long: 2 * L,
      sz: clamp(max(L, W) / 0.05, 0.35, 1.25), // small wounds grow small things
      heavy: pw >= 1.5,
      pw,
      lean: w.lean || 0,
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
      bit: (x, y, shut, o, build) => this.add(site, 2, b => b.make(site, x, y, shut, build, o)),
      // a place on a lip: [x, y, half width there]
      onLip: (side, u = rr(-0.85, 0.85), k = 1) => [site.mid(u) + side * site.half(u) * k, u * L, site.half(u)],
    }; // prettier-ignore
    if (g.fleshy && g.full && crowd < 2) this.growHide(g);
    if (g.full && wetIn && D > 0.008 && g.long >= 0.03 && crowd < 2) this.growFlesh(g);
    this.growDry(g);
    this.growHot(g);
    if (!site.n) site.on = false;
  },
  // ── hide that hangs. A nick grows nothing, or at most one soft lip. A cut lifts one tongue of it, where it can fall open: gravity draws the lower lip away
  // from the wound, and lays the upper one back over it. Only a long gash or a heavy blow lifts a second. A blow that burst the skin folds petals of it outward
  growHide(g) {
    const { site, rr, pick, rnd, In, L, W, D, kind, lean, heavy, crowd, burnt, q, long, dn, steep } = g,
      th0 = clamp(In.ft * 0.42 + 0.0052, 0.005, 0.011) * (1 - 0.3 * burnt),
      soft = In.soft,
      kf = lerp(0.2, 0.09, min(1, soft)) * (1 + 3 * burnt),
      base = { th0, th1: th0 * 0.5, is: 1, flesh: true, top: null, soft, coarse: !q, grav: 1, damp: lerp(3, 2, min(1, soft)), k0: kf, k1: kf * 0.35, rag: 0.07, ragS: 0.03, taper: 0.35 },
      nuB = q ? 7 : 5,
      nvB = q ? 6 : 5,
      // a tongue of hide rooted on the lip about uc: as wide as wd metres at its root, len long. lop: how far its tip lies to one side
      hide = (uc, wd, side, len, o, lop = 0) => {
        const us = min(wd / (2 * L), 0.93 - abs(uc)),
          p1 = rnd() * TAU,
          p2 = rnd() * TAU,
          a = 0.62 * (1 + lop),
          b = 0.62 * (1 - lop),
          top = pow(a / (a + b), a) * pow(b / (a + b), b);
        return g.sheet(this.lip(site, { ...base, ...o }, uc - us, uc + us, side, x => (len * (0.12 + 0.88 * pow(0.05 + 0.9 * x, a) * pow(0.95 - 0.9 * x, b)) * (1 + 0.1 * sin(x * 5 + p1) + 0.05 * sin(x * 11 + p2))) / top, g.kind === 'cut' || g.kind === 'tear' ? clamp(0.012 * g.pw, 0, 0.03) * rr(-0.3, 1.2) : 0));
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
            l = hypot(cx, cy) || 1;
          o.hx.push(cx);
          o.hy.push(cy);
          o.dx.push(-cx / l);
          o.dy.push(-cy / l);
          o.len.push(max(0.007, min(l * 0.8, 0.045) * (0.25 + 0.75 * pow(sin(PI * (0.08 + 0.84 * x)), 0.7)) * rr(0.9, 1.05)));
          o.skew.push(-(x - 0.5) * aw * l * 0.55);
        }
        g.sheet(o);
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
      len = clamp(W * 0.7 + 0.012 + (under && sign(lean) === side ? abs(lean) * D * 0.4 : 0), 0.015, 0.05) * rr(0.9, 1.2) * (heavy ? 1.2 : 1) * (kind === 'tear' ? 1.2 : 1),
      uc = rr(-0.4, 0.4),
      shape = rnd();
    if (crowd ? rnd() < 0.4 : under || heavy || rnd() < 0.7) {
      // a broad tongue, or a leaf that hangs by one corner of its root, or a long strip
      if (shape < 0.5 || kind === 'tear') hide(uc, len * rr(1.5, 2.3), side, len, { nu: nuB, nv: nvB, sub: q > 1 ? 3 : 2, open: rr(1.9, 2.6), curl: rr(-0.1, 0.18), pop: 0.8, rag: kind === 'tear' ? 0.16 : 0.07 }, rr(-0.25, 0.25));
      else if (shape < 0.82) hide(uc, len * rr(1.9, 2.8), side, len * 1.1, { nu: nuB, nv: nvB, sub: q > 1 ? 3 : 2, open: rr(1.7, 2.4), curl: rr(-0.05, 0.25), pop: 0.8, taper: 0.5 }, pick() * rr(0.4, 0.65));
      else hide(uc, len * rr(0.6, 0.8), side, len * 1.6, { nu: 5, nv: nvB, sub: q > 1 ? 3 : 2, open: rr(1.7, 2.5), curl: rr(-0.15, 0.3), pop: 1, taper: 0.45, th0: th0 * 0.8, th1: th0 * 0.45 }, rr(-0.3, 0.3));
    }
    if (long > 0.09 && q && !crowd && (heavy || rnd() < 0.45)) {
      // the second, always smaller, further along; over the wound it only lifts, and shows its red side
      const l2 = len * rr(0.42, 0.6),
        s2 = rnd() < 0.6 ? side : -side;
      hide(clamp(uc + (uc > 0 ? -1 : 1) * rr(0.6, 0.85), -0.7, 0.7), l2 * rr(1.4, 2.4), s2, l2, { nu: 5, nv: 5, sub: 2, open: s2 === side ? rr(1.5, 2.4) : rr(1.9, 2.5), curl: rr(0, 0.25), pop: 0.5, th0: th0 * 0.8, th1: th0 * 0.4, k0: s2 === side ? kf : 0.5, k1: s2 === side ? kf * 0.4 : 0.3 }, rr(-0.4, 0.4));
    }
  },
  // ── what still holds the two sides together, and what has let go: films and strings of it where the gape is narrow, and in a wide deep gash the ends of the
  // bundles that were cut through, sprung apart
  growFlesh(g) {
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
        if (i < nf) g.film({ u0: u - rr(0.12, 0.18), u1: u + rr(0.12, 0.18), dep: rr(0.07, 0.2), slack: rr(0.86, 1.02), waist: rr(0.3, 0.55), tear: rr(0.38, 0.72), in: rr(0.35, 0.6), thick: rr(1, 1.4), nu: 7, nv: 6, sub: q > 1 ? 3 : 2 });
        // and beside it a few strings, one of which parts
        const n = q ? (i ? 2 : 3) : 2;
        for (let k = 0; k < n; k++) {
          const v = clamp(u - e * rr(-0.12, 0.26), -0.86, 0.86),
            dep = rr(0.06, 0.3),
            hw = site.half(v) * (1 - pow(dep, 0.85)),
            mx = lerp(site.mid(v), site.floorX(v), dep),
            r0 = rr(0.0006, 0.0013),
            parts = k === n - 1 && rnd() < 0.7,
            ph = rnd() * 9,
            nk = q ? 9 : 7,
            wa = rr(1.2, 2.4);
          if (site.half(v) > 0.036 || hw < 0.003) continue;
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
    // the bundles of muscle a blade went through draw back, each as far as it likes. Their blunt ends stand up out of the wall, close together, and beside
    // them a few cords that were pulled out of the meat hang limp over the lower lip
    const lean = (MATTER[g.m].T + (I.fat[3] || 0.008) * 1.15 + 0.002) / D; // where the meat begins, under hide and fat, as a share of the depth
    if (W > 0.013 && lean < 0.55 && kind !== 'stab' && (g.inn === 'meat' || g.inn === 'drowned' || g.inn === 'blubber')) {
      const side = rnd() < 0.75 ? g.dn : -g.dn,
        uc = rr(-0.32, 0.32),
        k = sqrt(clamp(W / 0.028, 0.4, 1.4)),
        cords = q ? (q > 1 ? 4 : 3) : 2,
        base = { is: 4, hole: true, flesh: true, damp: 7, drag: 0.9, paint: () => meat },
        at = (u, dep) => {
          const x = lerp(site.mid(u), site.floorX(u), dep) + side * site.half(u) * (1 - pow(dep, 0.85));
          return [x + side * 0.004, u * L, site.deep(u) * dep, site.half(u)];
        };
      // the bundles hang side by side in one slab, torn off each at its own length: from the upper wall they fall limp across the hole, from the lower they
      // lean out over the lip
      const nb = 3 + ((rnd() * 3) | 0),
        wd = clamp(nb * 0.0068 * k, 0.012, 0.045),
        us = min(wd / (2 * L), 0.4),
        up = side !== g.dn,
        o = { nu: q ? 7 : 5, nv: q ? 6 : 5, sub: q > 1 ? 3 : 2, coarse: !q, is: 4, hole: true, flesh: true, top: () => meat, under: meat, p1: 0.006, p2: 1.5, th0: 0.0075 * k, th1: 0.0036 * k, open: up ? rr(0, 0.35) : rr(1.1, 1.5), curl: up ? rr(-0.1, 0.05) : rr(0.1, 0.35), k0: up ? 0.12 : 0.24, k1: 0.05, damp: 4, drag: 0.8, ragS: 0.05, soft: 0.3, hx: [], hy: [], dx: [], dy: [], len: [], shut: [], skew: [], dep: [] },
        cut = Array.from({ length: nb + 1 }, () => rr(0.05, 0.55));
      cut[(rnd() * nb) | 0] = 0;
      o.bite = g => {
        const x = g * nb - 1e-4,
          b = max(0, x | 0);
        return min(0.8, cut[b] + 0.24 * pow(abs((x - b) * 2 - 1), 2));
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
        o.skew.push(side * (x - 0.5) * wd * -0.12);
        o.dep.push(p[2]);
      }
      g.sheet(o);
      for (let i = 0; i < cords; i++) {
        const v = clamp(uc + rr(-0.32, 0.32), -0.78, 0.78),
          dep = min(0.6, lean * rr(0.9, 1.5)),
          r = rr(0.0007, 0.0016) * k,
          len = site.deep(v) * dep + rr(0.014, 0.042) * k,
          w = rr(0.1, 0.35),
          oy = rr(-0.3, 0.3),
          ph = rnd() * 9;
        g.chain({ ...base, n: q ? 9 : 7, K: q ? 5 : 4, sub: 2, p1: 0.004, lump: 0.5, a: at(v, dep), len, r: f => r * (1.5 - 0.8 * f + 0.22 * sin(f * 13 + ph)), wide: f => w * (1 - 0.6 * f), rest: (k, f) => [side * len * (f * f * 0.9 - 0.25 * f), len * f * oy, len * f * (1 - 0.6 * f)], stiff: f => 0.3 * pow(1 - f, 3), grav: 1, damp: 5, tip: 0.45, thin: 0.45, feed: rr(0.15, 0.35) });
      }
    }
  },
  // ── what is dry breaks dry: woven stuff hangs in frayed strips, rope springs open, wood splits along its grain, plate is bent out, shell and stone flake
  growDry(g) {
    const { site, rr, pick, rnd, m, M, L, W, D, kind, q, long, sz, heavy, onLip } = g,
      few = long < 0.035,
      fresh = tisPaint(M.c, { rough: M.rough, metal: M.metal || 0, tex: M.tex, s: M.s, sss: m === 'wax' ? 1 : 0 }),
      soak = g.wetIn || g.inn === 'rope' || g.inn === 'hollow' ? rr(0.012, 0.03) : 0,
      // which way along the wound the grain runs (wood, plate that was drawn): most of the way along it
      along = abs(g.gy) > 0.2 ? sign(g.gy) : pick();
    if (m === 'cloth' || m === 'leather' || m === 'silt') {
      const hide = m === 'leather',
        n = few ? (rnd() < 0.6 ? 1 : 0) : min(hide ? 2 : q ? 3 : 2, 1 + round(L * 12 * rr(0.5, 1.2)));
      for (let i = 0; i < n; i++) {
        const uc = n > 1 ? lerp(-0.6, 0.6, i / (n - 1)) + rr(-0.15, 0.15) : rr(-0.4, 0.4),
          wd = (hide ? rr(0.03, 0.055) : rr(0.02, 0.05)) * sz,
          us = min(wd / (2 * L), 0.9 - abs(uc)),
          side = g.steep > 0.3 && rnd() < 0.7 ? g.dn : pick(),
          len = (hide ? rr(0.022, 0.045) : rr(0.035, 0.09)) * sz * (kind === 'stab' ? 0.6 : 1),
          bp = site.paintAt(...onLip(side, uc)),
          a = rr(0.55, 1),
          ph = rnd() * TAU,
          // a strip tears along its threads: straight sides, and an end that runs off at a slant
          sl = rr(-0.3, 0.3);
        g.sheet(
          this.lip(
            site,
            hide
              ? { nu: q ? 6 : 4, nv: 5, sub: 2, coarse: !q, is: 0, th0: 0.0045, th1: 0.0032, open: rr(1, 1.9), curl: rr(0.02, 0.2), k0: 0.7, k1: 0.45, under: tisPaint(vmul(M.c, 1.4), { rough: 0.95, tex: 'LEATHER', s: 6 }), damp: 3, pop: 0.6, rag: 0.1, taper: 0.3 }
              : { nu: q ? 7 : 5, nv: q ? 6 : 5, sub: q > 1 ? 3 : 2, coarse: true, is: 3, th0: 0.0016, th1: 0.001, open: rr(1.2, 2.6), curl: rr(-0.15, 0.25), k0: 0.16, k1: 0.02, under: tisMix(bp, fresh, 0.25), damp: 3.5, drag: 0.6, pop: 0.8, rag: 0, ragS: 0.015, taper: rr(-0.1, 0.12), p1: soak, p2: 1.6, folds: 1 + 0.35 * a, grav: 0.8 },
            uc - us, uc + us, side, x => len * (1 + sl * (x * 2 - 1) + 0.08 * sin(x * 6 + ph)), 0),
        ); // prettier-ignore
      }
    }
    // threads and yarns that have come out of the lay
    if (m === 'cloth' || m === 'silt') {
      for (let i = few ? 1 : min(q ? 5 : 2, 2 + round(L * 16)); i > 0; i--) {
        const side = pick(),
          p = onLip(side, undefined, 0.98),
          bp = site.paintAt(p[0], p[1]),
          len = rr(0.018, 0.06),
          tw = rr(-7, 7),
          ph = rnd() * TAU,
          ox = side * rr(0.3, 1),
          oy = rr(-0.6, 0.6);
        g.chain({ n: 8, K: 3, sub: 2, is: 0, a: [p[0], p[1], 0.001, p[2]], len, r: () => 0.00042, paint: () => bp, thin: 0.55, tip: 1, grav: 0.35, damp: 6, rest: (k, f) => [(ox * f + sin(f * tw + ph) * 0.22 * f) * len, (oy * f + cos(f * tw + ph) * 0.22 * f) * len, f * (1 - 0.5 * f) * len * 0.8], stiff: f => 0.14 * (1 - f) });
      }
    }
    if (m === 'rope') {
      // each strand the blade went through springs open like a brush: on both sides of the cut the yarns fly apart, untwisting
      const nb = few ? 1 : min(q ? 3 : 2, 1 + round(L * 14 * rr(0.6, 1.2))),
        each = q ? (q > 1 ? 5 : 4) : 3;
      for (let b = 0; b < nb; b++) {
        const side = b === 1 ? -g.dn : g.dn,
          u = nb > 1 ? lerp(-0.6, 0.6, b / (nb - 1)) + rr(-0.15, 0.15) : rr(-0.3, 0.3),
          p = onLip(side, u, 0.9),
          bp = site.paintAt(p[0], p[1]),
          P = tisMix(bp, fresh, 0.35),
          len0 = rr(0.035, 0.07) * (0.6 + 0.4 * sz),
          a0 = rnd() * TAU;
        for (let i = 0; i < each; i++) {
          const a = a0 + (i / each) * TAU,
            r = rr(0.0017, 0.0027),
            len = len0 * rr(0.6, 1.15),
            tw = rr(3.5, 7) * (rnd() < 0.85 ? 1 : -1),
            sp = rr(0.35, 0.8),
            y0 = cos(a) * 0.004,
            x0 = sin(a) * 0.003;
          g.chain({
            n: 9, K: q > 1 ? 6 : 5, sub: 2, is: 10, p1: soak * 0.7, p2: r,
            a: [p[0] + x0, p[1] + y0, 0.0015, p[2] * 0.95], len,
            r: f => r * (1 - 0.35 * f),
            paint: () => P, thin: 0.6, tip: 0.55, grav: 0.5, damp: 3.5,
            // out of the cut and over, spreading, with the turns of the lay still in it
            rest: (k, f) => [(-side * 0.25 * f + sin(a + f * tw) * sp * f * 0.55 + side * f * f * 0.55) * len, (cos(a + f * tw) * sp * f * 0.8) * len, (f * 0.95 - 0.35 * f * f) * len],
            stiff: f => 0.34 * (1 - f) + 0.05,
          }); // prettier-ignore
        }
      }
    }
    if (m === 'wood') {
      // splinters lie along the grain, lifted at one end and still fast at the other
      const n = few ? 1 : min(q ? 4 : 2, 2 + round(L * 12 * rr(0.4, 1.2))),
        pale = tisPaint(vmul(M.c, 1.15), { rough: 0.8, tex: 'WOOD', s: 3 });
      for (let i = 0; i < n; i++) {
        const side = i & 1 ? -1 : 1,
          p = onLip(side, rr(-0.75, 0.75), rr(0.95, 1.25)),
          bp = site.paintAt(p[0], p[1]),
          len = rr(0.04, 0.1) * (kind === 'crush' ? 0.7 : 1) * sz,
          th = rr(0.0026, 0.0048),
          lift = rr(0.18, 0.62),
          a = along * (i % 3 === 2 ? -1 : 1),
          nt = rr(0.3, 0.7);
        g.bit(p[0], p[1], p[2], { is: 11 }, sh =>
          tisLeaf(sh, { org: [side * 0.002, 0, th * 0.2], dir: [side * rr(-0.12, 0.2), a, sin(lift)], up: [0, 0, 1], len, wide: rr(0.007, 0.018) * sz, w: f => 1 - 0.45 * f * f, bend: f => -0.1 * f + lift * 0.25 * f, th: f => th * (1 - 0.7 * f), end: x => 1 - 0.42 * pow(abs(x - nt) / max(nt, 1 - nt), 0.8) - 0.1 * (0.5 + 0.5 * sin(x * 19 + i)), nf: 8, nc: q > 1 ? 7 : 5, grain: true, rough: 0.0006, top: bp, under: pale }, rnd),
        );
      }
      for (let i = few ? 1 : q ? 4 : 2; i > 0; i--) {
        const side = pick(),
          p = onLip(side, undefined, rr(0.5, 1)),
          len = rr(0.015, 0.045) * sz;
        g.bit(p[0], p[1], p[2], { is: 11 }, sh => tisSpike(sh, { base: [0, 0, -0.003], dir: [side * rr(-0.4, 0.5), along * rr(0.5, 1), rr(0.25, 0.8)], len, r0: rr(0.0011, 0.0024), K: 5, rings: 5, flat: rr(0.4, 0.8), tp: 0.9, bend: [0, 0, len * rr(0, 0.25)], paint: () => pale }, rnd));
      }
    } else if (M.metal) {
      // torn plate: the lip is bent out, scraped bright along its edge
      const n = few ? (heavy ? 1 : 0) : min(q ? 3 : 2, 1 + round(L * 8 * rr(0.4, 1.2)));
      for (let i = 0; i < n; i++) {
        const side = i === 1 ? -g.dn : g.dn,
          p = onLip(side, n > 1 ? lerp(-0.6, 0.6, i / (n - 1)) + rr(-0.12, 0.12) : rr(-0.4, 0.4), 1),
          bp = site.paintAt(p[0], p[1]),
          wide = rr(0.02, 0.045) * sz,
          len = rr(0.012, 0.028) * sz,
          turn = rr(0.9, 2),
          ph = rnd() * 9,
          sk = rr(-0.3, 0.3);
        g.bit(p[0], p[1], p[2], { is: 13, p2: m === 'bronze' || m === 'bellskin' ? 1 : 0 }, sh =>
          tisLeaf(sh, { org: [side * 0.0012, 0, -0.0012], dir: [-side * 0.25, 0, 1], up: [side, 0, 0.1], len, wide, w: f => 1 - 0.25 * f, side: f => sk * f * f, bend: f => turn * (1 - pow(1 - f, 1.6)), cup: rr(-0.25, 0.25), th: f => clamp(M.T * 0.3, 0.0014, 0.003) * (1 - 0.35 * f), end: x => 0.62 + 0.38 * pow(sin(PI * (0.06 + 0.88 * x)), 0.6) - 0.16 * (0.5 + 0.5 * sin(x * 13 + ph)) - 0.08 * (0.5 + 0.5 * sin(x * 31 + ph * 2)), nf: 8, nc: q > 1 ? 14 : 8, top: bp, under: fresh }, rnd),
        );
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
          g.chain({ n: 9, K: 6, sub: 2, is: 0, a: [p[0], p[1], 0.002, p[2]], len, r: f => r * (1.7 - 1.3 * sin(PI * min(1, f * 1.1)) + 0.9 * f * f), paint: () => fresh, tip: 1, damp: 8, drag: 0.9, st: 0.7, feed: 0.8 });
          continue;
        }
        const wide = rr(0.016, 0.034) * sz,
          len = rr(0.016, 0.036) * sz,
          turn = rr(0.9, 2.1),
          ph = rnd() * 9;
        g.bit(p[0], p[1], p[2], { is: 14 }, sh => tisLeaf(sh, { org: [side * 0.001, 0, -0.001], dir: [-side * 0.3, rr(-0.2, 0.2), 1], up: [side, 0, 0.1], len, wide, w: f => 1 - 0.3 * f, bend: f => turn * f, cup: rr(0.3, 0.8), th: f => 0.0026 * (1 - 0.55 * f), end: x => 0.6 + 0.4 * pow(sin(PI * (0.08 + 0.84 * x)), 0.7) - 0.1 * (0.5 + 0.5 * sin(x * 8 + ph)), nf: 8, nc: q > 1 ? 10 : 7, top: bp, under: fresh }, rnd));
      }
    } else if (m === 'slag') {
      const n = few ? 1 : min(q ? 3 : 2, 1 + round(L * 9));
      for (let i = 0; i < n; i++) {
        const side = i & 1 ? -1 : 1,
          p = onLip(side, undefined, 1.02),
          bp = site.paintAt(p[0], p[1]),
          lift = rr(0.3, 0.75);
        this.flake(g, p, side, lift, { is: 15, p1: rr(0.5, 0.85) }, { len: rr(0.014, 0.03) * sz, wide: rr(0.018, 0.04) * sz, th: rr(0.004, 0.0065), top: bp, under: fresh });
      }
    } else if (M.hard && m === 'glass') {
      for (let i = few ? 1 : min(q ? 4 : 2, 1 + round(L * 14 * rr(0.6, 1.2))); i > 0; i--) {
        const side = pick(),
          p = onLip(side, undefined, rr(0.85, 1.1)),
          tilt = rr(0.4, 1.25),
          P = tisPaint(M.c, { rough: 0.05, coat: 1, thr: 0.5, tex: M.tex, s: M.s });
        g.bit(p[0], p[1], p[2], {}, sh => tisSpike(sh, { base: [0, 0, -0.003], dir: [side * cos(tilt), rr(-0.6, 0.6), sin(tilt)], len: rr(0.015, 0.045) * sz, r0: rr(0.004, 0.009) * sz, K: 4, rings: 3, flat: 0.22, sd: 1, paint: () => P }, rnd));
      }
    } else if (M.hard && m !== 'stone') {
      // shell, bone, the leaves of a cuttlebone: a flake or two that lifted, its broken edge showing its layers
      const n = few ? (rnd() < 0.6 ? 1 : 0) : min(q ? 3 : 2, 1 + round(L * 9 * rr(0.6, 1.2)));
      for (let i = 0; i < n; i++) {
        const side = i & 1 ? -1 : 1,
          p = onLip(side, n > 1 ? lerp(-0.6, 0.6, i / (n - 1)) + rr(-0.15, 0.15) : rr(-0.4, 0.4), 1.02),
          bp = site.paintAt(p[0], p[1]);
        this.flake(g, p, side, rr(0.28, 0.7), { is: 12, p2: m === 'chalk' ? 1500 : m === 'bone' ? 500 : 1100 }, { len: rr(0.014, 0.034) * sz, wide: rr(0.018, 0.042) * sz, th: clamp(M.T * 0.28, 0.0024, 0.0052), top: bp, under: fresh });
      }
    }
    // and chips of it lie in the hole
    if (M.hard && D > 0.01 && W > 0.006 && m !== 'glass' && !M.metal)
      for (let i = few ? 1 : q ? 4 : 2; i > 0; i--) {
        const u = rr(-0.6, 0.6),
          dep = rr(0.35, 0.8),
          r = rr(0.0022, 0.0055) * clamp(W / 0.02, 0.6, 1.4),
          x = lerp(site.mid(u), site.floorX(u), dep) + rr(-0.6, 0.6) * site.half(u) * (1 - pow(dep, 0.85)),
          z = -site.deep(u) * dep;
        g.bit(x, u * L, 0, { is: m === 'wood' ? 11 : 12, hole: true, p2: 0 }, sh => tisSpike(sh, { base: [0, 0, z], dir: [rr(-1, 1), rr(-1, 1), rr(-0.2, 0.4)], len: r * rr(1.6, 3), r0: r * 0.9, r1: r * 0.35, K: 5, rings: 3, flat: rr(0.45, 0.8), paint: () => fresh }, rnd));
      }
  },
  // a flake that has lifted along its broken side. lift: how steeply it stands (radians)
  flake(g, p, side, lift, o, s) {
    const { rr, rnd, q } = g,
      ph = rnd() * 9,
      sk = rr(-0.35, 0.35);
    // rooted a little way out on the whole surface, it leans up towards the hole
    return g.bit(p[0] + side * s.len * 0.75, p[1], p[2], o, sh =>
      tisLeaf(sh, { org: [0, 0, -s.th * 0.35], dir: [-side * cos(lift), sk * 0.5, sin(lift)], up: [side * sin(lift), 0, cos(lift)], len: s.len * 1.15, wide: s.wide, w: f => 0.72 + 0.42 * f - 0.3 * f * f, side: f => sk * 0.3 * f, bend: f => 0.12 * f, cup: rr(0.1, 0.45), th: f => s.th * (1 - 0.25 * f * f), end: x => 0.7 + 0.3 * pow(sin(PI * (0.04 + 0.92 * x)), 0.7) - 0.14 * (0.5 + 0.5 * sin(x * 7 + ph)) - 0.05 * (0.5 + 0.5 * sin(x * 23 + ph * 3)), nf: 7, nc: q > 1 ? 12 : 8, rough: s.th * 0.2, top: s.top, under: s.under }, rnd),
    );
  },
  // ── what is molten inside runs out in a thread that sags, crusts over from its skin and its end, and is gone in a breath or two
  growHot(g) {
    const { site, rr, rnd, inn, q, L, D, long, heavy, low, In } = g;
    if (!(inn === 'slag' || In.bl.hot) || long < 0.03 || D < 0.006) return;
    const hotP = tisPaint([1, 0.4, 0.08], { rough: 0.4, em: 1, tex: 'SLAG', s: 3 });
    for (let i = 0; i < 1 + (heavy && q ? 1 : 0); i++) {
      const u = low * rr(0.35, 0.85),
        len = rr(0.05, 0.12) * (i ? 0.6 : 1),
        r0 = rr(0.0016, 0.0026);
      g.chain({ n: 9, K: q ? 6 : 4, sub: 2, is: 5, a: [site.mid(u), u * L, 0.002, 0], len, r: f => r0 * (1 - 0.7 * f + (f > 0.8 ? 2.2 * (f - 0.8) : 0)), paint: () => hotP, tip: 1, grav: 1, damp: 6, drag: 0.8, st: 0.6, thin: 0.5, cool: rr(1.1, 1.7), life: rr(1.5, 2.2), feed: 0.35, rest: (k, f) => [0, 0, f * 0.004], stiff: () => 0 });
    }
  },
});

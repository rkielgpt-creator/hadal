// ───────────────────────── what is under the skin: bones where bones would be, worked out from the rig and the shape of the body ─────────────────────────
// Skeleton.of(hide) gives a list of tapering rods in the bind pose, each {bone: the joint that moves it, a, b: its ends, ra, rb: how thick, is: what it is made of}.
// Skeleton.near(hide, p, reach, n) gives the few of them near p, Skeleton.along(hide, wound, n) those a wound could lay bare. A limb gets its bone by
// itself. A trunk gets a spine, and ribs that follow the inside of its own surface. Skeleton.plate(hide, joint) is how deep under the skin a flat bone lies there (skull, pelvis), or 0.
// A creature says how it differs with Skeleton.body(id, {…}):
//   none: true              nothing in it (a coil of rope, an empty suit)
//   is: 'bone'              the words of MATTER
//   thick: 1                how stout they are
//   trunk: [1, 2, 3, 4]     the joints the spine runs through, from the hips up
//   back: [0, 0, -1]        which way its back faces in the bind pose
//   ribs: {from, to, n, slope, round, deep, r, gone: k}   how far up the trunk (0 to 1), how many pairs, how far round, how far under the skin; gone: a share of them missing
//   plates: {5: 0.012}      joint: depth
//   limbs: [6, 7, 8]        the joints that have a bone running out of them. Left out: arms and legs for a rig like ours, everything for any other
//   skip: [22, 23]          joints with no bone in them
//   more: [{bone, a, b, ra, rb, is}]
const Skeleton = {
  defs: {},
  body(id, o) {
    this.defs[id] = o;
    return o;
  },
  rig(f) {
    return (f.rig && f.rig.b) || (f.sk && f.sk.b) || f.b || null;
  },
  of(h) {
    if (!h.bones) for (const _ of this.ahead(h));
    return h.bones;
  },
  // the same in steps, for a body that has only just come near (Tissue.rehearse): all of it at once takes longer than a picture has
  *ahead(h) {
    if (h.bones) return;
    const f = h.foe,
      d = this.defs[f && f.kindName] || {},
      an = h.an,
      first = !f || !f.hides || !f.hides.length || f.hides[0] === h,
      key = 'bones_' + (f ? f.kindName : ''),
      L = [];
    if (d.none || !f || (!first && !d.all) || !this.rig(f)) h.bones = [];
    else if (!an[key]) {
      yield* this.make(an, this.rig(f), d, L);
      an[key] = an[key] || L;
    }
    h.bones = h.bones || an[key];
  },
  plate(h, bone) {
    const d = this.defs[h.foe && h.foe.kindName];
    if (d) return (d.plates && d.plates[bone]) || 0;
    return this.human(this.rig(h.foe) || []) && bone === 5 ? 0.013 : 0;
  },
  // the rigs that go hips, waist, chest, neck, head, arm, arm, leg, leg
  human: b => b.length > 21 && b[4] && b[4][3] === 3 && b[5][3] === 4 && b[6][3] === 3 && b[10][3] === 3,
  *make(an, b, d, L) {
    const is = d.is || 'bone',
      k = d.thick || 1,
      man = this.human(b),
      trunk = d.trunk || (man ? [1, 2, 3, 4] : []),
      limbs = d.limbs || (man ? [6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21] : null),
      skip = new Set(d.skip || []),
      P = j => [b[j][0], b[j][1], b[j][2]];
    // limbs. Each has a shaft, and is stouter at both ends
    for (let j = 2; j < b.length; j++) {
      const p = b[j][3];
      if (p < 1 || (limbs && !limbs.includes(p)) || skip.has(j) || skip.has(p) || (trunk.includes(j) && trunk.includes(p))) continue;
      if (p >= an.nb || an.to[p + 1] - an.to[p] < 40) continue;
      const a = P(p),
        e = P(j),
        l = vdist(a, e);
      if (l < 0.045) continue;
      yield;
      const m = this.girth(an, p, a, e),
        r = clamp(m * 0.3, 0.005, 0.07) * k,
        A = vlerp(a, e, 0.04),
        E = vlerp(a, e, 0.96),
        u = vlerp(a, e, 0.2),
        v = vlerp(a, e, 0.8);
      if (!(m > 0.008)) continue;
      L.push({ bone: p, a: A, b: u, ra: r * 1.4, rb: r, is }, { bone: p, a: u, b: v, ra: r, rb: r * 0.92, is }, { bone: p, a: v, b: E, ra: r * 0.95, rb: r * 1.35, is });
    }
    if (trunk.length > 1) yield* this.trunk(an, b, d, trunk, is, k, L);
    for (const q of d.more || []) L.push({ rb: q.ra, is, ...q });
  },
  // how far the skin lies from the line a-e, for the skin that joint moves
  girth(an, j, a, e) {
    const d = vsub(e, a),
      l2 = vdot(d, d) || 1,
      R = [];
    for (let i = 0, o = 0; i < an.n; i++, o += 3) {
      if (an.dom[i] !== j) continue;
      const x = an.pos[o] - a[0],
        y = an.pos[o + 1] - a[1],
        z = an.pos[o + 2] - a[2],
        t = (x * d[0] + y * d[1] + z * d[2]) / l2;
      if (t < 0.2 || t > 0.8) continue;
      R.push(hyp(x - d[0] * t, y - d[1] * t, z - d[2] * t));
    }
    if (R.length < 6) return 0;
    R.sort((x, y) => x - y);
    return R[(R.length * 0.4) | 0];
  },
  *trunk(an, b, d, T, is, k, L) {
    const back = vnorm(d.back || [0, 0, -1]),
      P = T.map(j => [b[j][0], b[j][1], b[j][2]]),
      set = new Set(T),
      A = P[0],
      B = P[P.length - 1],
      ax = vnorm(vsub(B, A)),
      len = vdist(A, B),
      sd = vnorm(vcross(back, ax)),
      bk = vnorm(vcross(ax, sd)),
      N = 24,
      H = 20,
      R = new Float32Array(N * H),
      at = u => {
        // the line through the joints, at u of the way up it
        const x = clamp(u, 0, 1) * len;
        let s = 0;
        for (let i = 1; i < P.length; i++) {
          const l = vdist(P[i - 1], P[i]);
          if (x <= s + l || i === P.length - 1) return { p: vlerp(P[i - 1], P[i], clamp((x - s) / (l || 1), 0, 1)), j: T[i - 1] };
          s += l;
        }
      };
    // the outline of the trunk: how far out the skin is, by height and by direction. Loose things lie outside it, so not the furthest but most of the way
    const bin = Array.from({ length: N * H }, () => []);
    for (let i = 0, o = 0; i < an.n; i++, o += 3) {
      if (!(i & 2047)) yield;
      if (!set.has(an.dom[i])) continue;
      const q = [an.pos[o] - A[0], an.pos[o + 1] - A[1], an.pos[o + 2] - A[2]],
        y = vdot(q, ax) / len;
      if (y < -0.03 || y > 1.03) continue;
      const c = vsub([an.pos[o], an.pos[o + 1], an.pos[o + 2]], at(y).p),
        x = vdot(c, sd),
        z = vdot(c, bk);
      bin[clamp((y * H) | 0, 0, H - 1) * N + (((atan2(x, z) / TAU + 1) * N + 0.5) | 0) % N].push(hyp(x, z));
    }
    let all = 0,
      n = 0;
    for (let i = 0; i < N * H; i++) {
      const l = bin[i].sort((p, q) => p - q);
      R[i] = l.length ? l[(l.length * (d.inner === undefined ? 0.6 : d.inner)) | 0] : 0;
      if (R[i]) (all += R[i]), n++;
    }
    if (!n) return;
    all /= n;
    yield;
    const F = R.slice();
    for (let pass = 0; pass < 3; pass++)
      for (let y = 0; y < H; y++)
        for (let x = 0; x < N; x++) {
          let s = 0,
            w = 0;
          for (let dy = -1; dy <= 1; dy++)
            for (let dx = -1; dx <= 1; dx++) {
              const yy = y + dy;
              if (yy < 0 || yy >= H) continue;
              const v = F[yy * N + ((x + dx + N) % N)];
              if (v) (s += v * (dx || dy ? 1 : 3)), (w += dx || dy ? 1 : 3);
            }
          R[y * N + x] = w ? s / w : all;
          if (x === N - 1 && y === H - 1) F.set(R);
        }
    const skin = (u, a) => {
      const y = clamp(u * H - 0.5, 0, H - 1),
        x = (((a / TAU) % 1) + 1) * N,
        y0 = y | 0,
        y1 = min(H - 1, y0 + 1),
        x0 = (x | 0) % N,
        x1 = (x0 + 1) % N,
        fx = x - (x | 0),
        fy = y - y0;
      return lerp(lerp(R[y0 * N + x0], R[y0 * N + x1], fx), lerp(R[y1 * N + x0], R[y1 * N + x1], fx), fy);
    };
    const deep = (d.deep || 0.02) * (all / 0.16);
    yield;
    // the spine lies just inside the back
    const M = max(6, round(len / 0.05)),
      sp = u => {
        const c = at(u);
        return { p: vmad(c.p, bk, max(0, skin(u, 0) - deep * 1.6)), j: c.j };
      },
      sr = clamp(all * 0.15, 0.01, 0.09) * k;
    for (let i = 0; i < M; i++) {
      const p = sp(i / M),
        q = sp((i + 0.78) / M);
      L.push({ bone: p.j, a: p.p, b: q.p, ra: sr, rb: sr * 0.9, is, spine: 1 });
    }
    const q = d.ribs === undefined ? {} : d.ribs;
    if (!q) return;
    const from = q.from === undefined ? 0.36 : q.from,
      to = q.to === undefined ? 0.94 : q.to,
      cnt = q.n || 9,
      slope = q.slope === undefined ? 0.16 : q.slope,
      rr = (q.r || 0.0085) * (all / 0.16) * k,
      dp = (q.deep || 0.014) * (all / 0.16),
      S = 7;
    for (let i = 0; i < cnt; i++) {
      const u0 = lerp(from, to, (i + 0.5) / cnt),
        // the lowest are short and end in the flesh
        round_ = (q.round || 0.86) * (i < 2 ? 0.55 + 0.18 * i : 1);
      for (const s of [-1, 1]) {
        const no = Math.abs(sin(i * 12.99 + s * 4.1) * 43758.5) % 1;
        if (q.gone && no < q.gone) continue;
        let was = null;
        for (let j = 0; j <= S; j++) {
          const t = j / S,
            a = s * t * PI * round_,
            u = u0 - slope * sin(t * PI * 0.62) * (len > 0 ? all / len : 1) * 1.6,
            c = at(u),
            r = max(0.01, skin(u, a) - dp - rr),
            p = vadd(c.p, vadd(vmul(sd, sin(a) * r), vmul(bk, cos(a) * r)));
          if (was) L.push({ bone: c.j, a: was, b: p, ra: rr * (1.1 - 0.25 * t), rb: rr * (1.05 - 0.25 * t), is, rib: i + 1 });
          was = p;
        }
      }
    }
  },
  // the bones a hole at p (bind space) could reach, nearest first
  near(h, p, reach, n = 6) {
    const L = this.of(h),
      out = [];
    for (const s of L) {
      const d = this.gap(s, p);
      if (d < reach) out.push({ s, d });
    }
    out.sort((x, y) => x.d - y.d);
    if (out.length > n) out.length = n;
    return out.map(x => x.s);
  },
  // the bones a wound could lay bare: those nearest to the line it runs along, from the skin down to its floor
  along(h, w, n = 8) {
    const L = this.of(h),
      out = [],
      P = this.line || (this.line = Array.from({ length: 15 }, () => [0, 0, 0])),
      reach = max(w.W, 0.012) + 0.012;
    if (!L.length) return out;
    for (let i = -2, k = 0; i <= 2; i++) for (let e = 0; e < 3; e++) w.floor(i * 0.45, P[k++], e / 2);
    for (const s of L) {
      let d = 1e9;
      for (const p of P) d = min(d, this.gap(s, p));
      if (d < reach) out.push({ s, d });
    }
    out.sort((x, y) => x.d - y.d);
    if (out.length > n) out.length = n;
    return out.map(x => x.s);
  },
  gap(s, p) {
    // (a hundred bones and more are asked for each wound: plain numbers)
    const a = s.a,
      b = s.b,
      d0 = b[0] - a[0],
      d1 = b[1] - a[1],
      d2 = b[2] - a[2],
      t = clamp(((p[0] - a[0]) * d0 + (p[1] - a[1]) * d1 + (p[2] - a[2]) * d2) / (d0 * d0 + d1 * d1 + d2 * d2 || 1), 0, 1);
    return hypot(p[0] - (a[0] + d0 * t), p[1] - (a[1] + d1 * t), p[2] - (a[2] + d2 * t)) - lerp(s.ra, s.rb, t);
  },
};
// ropes that learnt to come when they are called, a net, and an empty suit
// The rest have the bones they need where the rig says too little, or too much, about them
Skeleton.body('mourner', { limbs: [6, 7, 8, 10, 11, 12, 24, 25, 26, 27, 28, 29], plates: { 5: 0.012 } });
Skeleton.body('ebb', { is: 'wood', limbs: [6, 7, 8, 10, 11, 12, 14, 15, 16, 17, 18, 19], plates: { 5: 0.02 } });
Skeleton.body('abbess', { limbs: [6, 7, 8, 10, 11, 12], ribs: { n: 10, slope: 0.2 }, plates: { 5: 0.012 } });
Skeleton.body('widow', { trunk: [22, 2, 1, 3], back: [0, 1, 0], thick: 0.7, limbs: [10, 11, 13, 14, 16, 17, 19, 20, 25, 26, 27, 28], ribs: { from: 0.3, to: 0.95, n: 9, r: 0.006, round: 0.7 } });
Skeleton.body('hermit', { limbs: [2, 3, 5, 6, 8, 9, 11, 12, 14, 15, 17, 18] });
for (const id of ['hound', 'gleaner', 'hollow', 'hero']) Skeleton.body(id, { none: true });

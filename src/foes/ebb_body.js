// ───────────────────────── Saint Ebb's body ─────────────────────────
// A wooden saint of seven metres, lashed into his boat and let down through the roof on five chains: one to each wrist, one to the hook on his head, and
// two to the boat, by its bow and by its stern. The chains go first, what they hold goes after them, and everything else about him only hangs.
const EBB = {
  heart: 4.4, // the height in him, as modelled, about which he tips
  air: 0.62, // so much higher than he would stand do they let him hang: a hand too high
  // what each chain holds: a bone, and a place on it as modelled
  held: [
    [8, [2.46, 3.27, 0]],
    [12, [-2.46, 3.27, 0]],
    [5, [0, 6.97, 0.33]],
    [20, [0, 8.3, 0.88]],
    [20, [0, 0.42, 0.1]],
  ],
  keel: [
    [0.42, 0.1],
    [1.05, -0.42],
    [2, -0.94],
    [3.1, -1.3],
    [4.3, -1.46],
  ], // up along his boat's keel, height and depth: the last chain lies round it
  arm: [1.245, 1.217, 0.72],
  leg: [1.34, 1.34, 0.7],
  // his hands, the left and the right: how the fingers lie and which way the palm looks, as modelled, and the middle of the fist
  hands: [
    { d: [0.648, -0.758, 0.07], n: [-0.72, -0.69, 0], fist: [2.71, 2.84, 0.03] },
    { d: [-0.648, -0.758, 0.07], n: [0.72, -0.69, 0], fist: [-2.71, 2.84, 0.03] },
  ],
  rope: [-2.76, 2.86, 0.02], // where the chain of the weight comes out of the right one
  slots: 24, // where the chains' bones begin in the second row he has. The boat's own is 20 there, as in the first
};
const EBB_UP = [0, 1, 0],
  EBB_DOWN = [0, -1, 0],
  EBB_AT = [0, 0, 0], // where a link was modelled: read at once, never kept
  // what the sums are done on in here. Hundreds of links and joints move in every frame, and none of them makes a list of its own
  EBB_V = Array.from({ length: 8 }, () => [0, 0, 0]),
  EBB_DOWNS = [0, 1, 2].map(() => [0, 0, 0]),
  EBB_R = [0, 0, 0, 1],
  EBB_T = [0, 0, 0, 1],
  EBB_LOW = [0.17, 0.2, 0.07],
  EBB_FOLD = [0.5, 1.75];

// ───────── a pose that is asked for, and a body of tons that gets there late, goes past it and comes back
class EbbHeft {
  // D: its dials. at: the pose it begins in. loose: { dial: [how quickly it follows, how evenly] }.
  // will: how much of the effort that a move takes it makes beforehand, by itself. 0: it is dragged into everything
  constructor(D, at, loose, will = 0) {
    const n = D.n;
    this.D = D;
    this.P = new Float32Array(at); // what is asked of it
    this.was = new Float32Array(at);
    this.x = new Float32Array(at); // how far it has got
    this.v = new Float32Array(n);
    this.w = new Float32Array(n);
    this.z = new Float32Array(n);
    this.go = new Float32Array(n);
    this.will = will;
    for (const k in loose) {
      const g = D.G[k];
      this.w.fill(loose[k][0], g.o, g.o + g.k);
      this.z.fill(loose[k][1], g.o, g.o + g.k);
    }
    this.blend = new Blender(n, []);
    this.first = true;
  }
  d(k, i = 0) {
    return this.x[this.D.G[k].o + i];
  }
  add(k, i, v) {
    this.P[this.D.G[k].o + i] += v;
  }
  kick(k, v, i = 0) {
    this.v[this.D.G[k].o + i] += v;
  }
  // clip m as it is at time t. more(): what is added to that
  step(m, t, dt, more) {
    const { P, was, x, v, w, z, go, will } = this,
      n = P.length,
      most = will ? 60 : 22;
    m.eval(t, P);
    more();
    this.blend.apply(P, dt);
    if (this.first) {
      this.first = false;
      x.set(P);
      v.fill(0);
    } else if (dt > 0) {
      const k = max(1, Math.ceil(dt / 0.009)),
        h = dt / k;
      for (let i = 0; i < n; i++) {
        const o = w[i],
          c = 2 * z[i] * o,
          g = clamp((P[i] - was[i]) / dt, -most, most), // it knows how fast it is asked to go, so it is there on time all the same
          a = will * clamp((g - go[i]) / dt, -900, 900);
        go[i] = g;
        for (let s = 1; s <= k; s++) {
          v[i] += ((lerp(was[i], P[i], s / k) - x[i]) * o * o + c * (g - v[i]) + a) * h;
          x[i] += v[i] * h;
        }
      }
    }
    was.set(P);
  }
}

// ───────── one of the five. It does not stretch. What is paid out and not needed hangs beside him in a loop, a jerk runs up it, and when it is cut it
// springs up, and then all of it comes down out of the vault
class EbbChain {
  // y: how far along it each of its bones is, at: where they begin in the row
  constructor(mesh, row, at, y) {
    this.y = y;
    this.row = row;
    this.at = at;
    this.act = { mesh, skin: 1, row, off: at, b0: at, numb: true, noShadow: true, noRefl: true };
    this.P = Array.from(y, () => [0, 0, 0]);
    this.slack = 0; // metres of it that nobody needs
    this.shake = 0;
    this.ph = random() * 9;
    this.gone = -1; // seconds since it was cut
  }
  // way: the points it lies along before it goes up to T, the first of them what it holds. side: where a loop of it hangs
  lay(dt, way, T, side, floor) {
    const { y, P } = this,
      e = this.slack,
      r = clamp(e * 0.13, 0.02, 0.22),
      dn = max(0, (e - PI * r) / 2),
      B = way[0];
    this.shake *= exp(-2.4 * dt);
    this.ph += dt;
    let k = 0, // which piece of the way we are on, and how much chain lay before it
      run = 0,
      A = B,
      C = null,
      u = null,
      l = 0;
    const next = () => {
      C = ++k < way.length ? way[k] : T;
      l = vdist(A, C);
      u = vmul(vsub(C, A), 1 / (l + 1e-9));
    };
    if (e > 0.03) A = [B[0] + side[0] * 2 * r, B[1] - dn, B[2] + side[2] * 2 * r];
    next();
    for (let i = 0; i < y.length; i++) {
      const p = P[i];
      let s = y[i];
      if (e > 0.03) {
        if (s < dn) {
          p[0] = B[0];
          p[1] = max(B[1] - s, floor + 0.07);
          p[2] = B[2];
          continue;
        }
        s -= dn;
        if (s < PI * r) {
          const c = r * (1 - cos(s / r));
          p[0] = B[0] + side[0] * c;
          p[1] = max(B[1] - dn - r * sin(s / r), floor + 0.07);
          p[2] = B[2] + side[2] * c;
          continue;
        }
        s -= PI * r;
      }
      while (s - run > l && k < way.length) {
        run += l;
        A = C;
        next();
      }
      const w = this.shake * 0.16 * smooth(0, 1.2, s) * exp(-s * 0.09) * sin(s * 1.9 - this.ph * 19);
      p[0] = A[0] + u[0] * (s - run) + side[2] * w;
      p[1] = max(A[1] + u[1] * (s - run), floor + 0.07);
      p[2] = A[2] + u[2] * (s - run) - side[0] * w;
    }
    this.turn();
  }
  // each link turns only as far as it must from the one below
  turn() {
    const { y, P, row, at } = this,
      n = y.length;
    const d = vcopy(EBB_V[0], EBB_UP),
      f = EBB_V[1],
      r = qset(EBB_R, 0, 0, 0, 1);
    for (let i = 0; i < n; i++) {
      if (i < n - 1) {
        vsubTo(f, P[i + 1], P[i]);
        const l = vlen(f);
        if (l > 1e-5) {
          vmulTo(f, f, 1 / l);
          qmulTo(r, qfromToTo(EBB_T, d, f), r);
          vcopy(d, f);
        }
      }
      EBB_AT[1] = y[i];
      R.setBone(row, at + i, r, P[i], EBB_AT);
    }
  }
  // heap: where it comes to lie
  cut(heap) {
    this.gone = 0;
    this.heap = heap;
    this.low = this.P[0].slice();
    this.lean = vnorm(vsub(this.P[this.y.length - 3], this.P[0]));
  }
  // it falls. Returns how much of it is down, 0 to 1. What has come to the floor goes on through it, under the heap that hides that
  drop(dt, floor) {
    const { y, P, low, lean, heap } = this,
      t = (this.gone += dt),
      f = max(0, t - 0.2),
      f1 = 1.67,
      down = f < f1 ? 9 * f * f : 9 * f1 * f1 + 30 * (f - f1),
      up = 1.5 * smooth(0, 0.17, t) - down,
      n = y.length,
      over = smooth(0, 1.1, f);
    for (let i = 0; i < n; i++) {
      const s = y[i],
        p = P[i],
        h = low[1] + s + up,
        // it writhes as it comes, and most at the end that was torn off
        w = (0.55 * exp(-s * 0.35) * exp(-t * 0.8) + 0.2 * over * smooth(0, 4, h - floor)) * smooth(0, 0.12, t);
      p[0] = lerp(low[0] + lean[0] * s, heap[0], over) + w * sin(s * 0.8 - t * 9 + this.ph);
      p[1] = h;
      p[2] = lerp(low[2] + lean[2] * s, heap[2], over) + w * cos(s * 0.65 - t * 7.4 + this.ph);
    }
    this.turn();
    const left = low[1] + y[n - 1] + up - floor;
    if (left < 0) this.act.hide = true;
    return sat(1 - left / y[n - 1]);
  }
}

// ───────── a leg or an arm that nobody holds up: three pieces on a string, with a joint in the middle that gives one way only
class EbbLimb {
  // l: the length of each piece. rest: the way each points when it hangs still, as he was modelled. bend: 1 for a knee, which goes to the front, -1 for an elbow
  constructor(l, rest, bend) {
    this.l = l;
    this.rest = rest.map(vnorm);
    this.bend = bend;
    this.p = l.map(() => [0, 0, 0]).concat([[0, 0, 0]]);
    this.w = this.p.map(p => p.slice());
    this.pole = [0, 0, bend];
    this.fresh = true;
  }
  // at: the joint it hangs from, q: how the body there is turned. k: how much it keeps to its rest, a few a second.
  // o: pin: where something has its end; to: where its joints want to be, [middle, end, tip], and how hard, by; low: how near the floor each may come; tip: how far the last piece folds, [least, most]
  step(dt, at, q, floor, k, o = {}) {
    const { l, p, w } = this,
      f = qrotTo(EBB_V[0], q, vset(EBB_V[0], 0, 0, this.bend)),
      side = qrotTo(EBB_V[1], q, vset(EBB_V[1], 1, 0, 0)),
      was = EBB_V[2],
      d = EBB_V[3],
      hang = EBB_DOWNS; // which way each piece would hang
    for (let i = 0; i < 3; i++) qrotTo(hang[i], q, this.rest[i]);
    if (this.fresh || vdist(at, p[0]) > 3) {
      this.fresh = false;
      vcopy(p[0], at);
      for (let i = 1; i < 4; i++) vmadTo(p[i], p[i - 1], hang[i - 1], l[i - 1]);
      for (let i = 0; i < 4; i++) vcopy(w[i], p[i]);
    }
    const n = clamp(Math.ceil(dt * 125), 1, 4),
      h = min(dt, 0.04) / n,
      dr = exp(-(o.drag || 1.5) * h),
      stay = 1 - exp(-k * h),
      low = o.low || EBB_LOW,
      fold = o.tip || EBB_FOLD;
    if (h < 1e-6) return;
    vcopy(was, p[0]);
    for (let s = 1; s <= n; s++) {
      for (let i = 1; i < 4; i++)
        for (let c = 0; c < 3; c++) {
          const v = (p[i][c] - w[i][c]) * dr;
          w[i][c] = p[i][c];
          p[i][c] += v - (c === 1 ? 8.6 * h * h : 0);
        }
      vlerpTo(p[0], was, at, s / n);
      if (o.to)
        for (let i = 1; i < 4; i++) {
          const t = o.to[i - 1],
            e = t ? 1 - exp(-o.by * h) : 0;
          for (let c = 0; c < 3 && e; c++) p[i][c] += (t[c] - p[i][c]) * e;
        }
      for (let it = 0; it < 3; it++) {
        if (o.pin) vcopy(p[2], o.pin);
        for (let i = 1; i < 4; i++) {
          const a = p[i - 1],
            b = p[i],
            t = hang[i - 1];
          vsubTo(d, b, a);
          if (stay && !(o.pin && i < 3)) for (let c = 0; c < 3; c++) d[c] += (t[c] * l[i - 1] - d[c]) * stay;
          const x = 1 - l[i - 1] / (vlen(d) + 1e-9);
          // the one nearer the body gives way less, and what is held does not give way at all
          const g = i === 1 ? 0 : i === 2 ? (o.pin ? 1 : 0.4) : o.pin ? 0 : 0.2;
          for (let c = 0; c < 3; c++) {
            const e = d[c] * x;
            b[c] = a[c] + d[c] - e * (1 - g);
            a[c] += e * g;
          }
        }
        this.hinge(f, side);
        this.fold(f, fold);
        for (let i = 1; i < 4; i++) {
          const m = floor + low[i - 1];
          if (p[i][1] >= m) continue;
          p[i][1] = m;
          w[i][0] = lerp(w[i][0], p[i][0], 0.3);
          w[i][2] = lerp(w[i][2], p[i][2], 0.3);
        }
      }
    }
    // and last of all every piece is as long as it is
    if (o.pin) {
      const far = l[0] + l[1] - 0.004,
        m = vlen(vsubTo(d, o.pin, p[0]));
      if (m > far) vmadTo(p[2], p[0], d, far / m);
      else vcopy(p[2], o.pin);
      this.elbow();
    } else {
      this.even(1);
      this.even(2);
    }
    this.even(3);
    // which way the middle joint points. When it is all but straight that is no longer to be seen, and then it is as he was made
    const e = vsubTo(EBB_V[4], p[1], p[0]),
      g = this.pole;
    vnormTo(d, vsubTo(d, p[2], p[0]));
    vmulTo(g, vmadTo(g, f, d, -vdot(f, d)), 0.1);
    vaddTo(g, vmadTo(e, e, d, -vdot(e, d)), g);
  }
  // joint i as far from the one before it as its piece is long
  even(i) {
    const a = this.p[i - 1],
      b = this.p[i],
      d = EBB_V[4];
    vmadTo(b, a, vnormTo(d, vsubTo(d, b, a)), this.l[i - 1]);
  }
  // the middle joint of a limb held at both ends, on the ring where it can be
  elbow() {
    const { l, p } = this,
      u = vsubTo(EBB_V[4], p[2], p[0]),
      L = max(vlen(u), 0.05),
      a = clamp((l[0] * l[0] - l[1] * l[1] + L * L) / (2 * L), -l[0], l[0]),
      x = vsubTo(EBB_V[5], p[1], p[0]);
    vmulTo(u, u, 1 / L);
    vnormTo(x, vmadTo(x, x, u, -vdot(x, u)));
    vmadTo(p[1], vmadTo(p[1], p[0], u, a), x, sqrt(max(0, l[0] * l[0] - a * a)));
  }
  hinge(f, side) {
    const p = this.p,
      b = p[1],
      u = vsubTo(EBB_V[4], p[2], p[0]),
      x = vsubTo(EBB_V[5], b, p[0]),
      F = EBB_V[6];
    vmulTo(u, u, 1 / (vlen(u) + 1e-9));
    vmadTo(x, x, u, -vdot(x, u));
    const gl = vlen(vmadTo(F, f, u, -vdot(f, u)));
    if (gl < 0.2) return;
    vmulTo(F, F, 1 / gl);
    const on = vdot(x, F),
      over = vdot(x, side),
      give = max(0.03, on) - on;
    for (let i = 0; i < 3; i++) {
      const m = F[i] * give - side[i] * over * 0.22;
      b[i] += m;
      this.w[1][i] += m * 0.6;
    }
  }
  // foot or hand against what it hangs from: from lying along it (0) to square with it and beyond, always to the front
  fold(f, room) {
    const p = this.p,
      s = EBB_V[4],
      e = EBB_V[5],
      F = EBB_V[6],
      x = EBB_V[7];
    vnormTo(s, vsubTo(s, p[2], p[1]));
    vnormTo(e, vsubTo(e, p[3], p[2]));
    const gl = vlen(vmadTo(F, f, s, -vdot(f, s)));
    if (gl < 0.2) return;
    vmulTo(F, F, this.bend / gl);
    vcrossTo(x, s, F);
    const a = atan2(vdot(e, F), vdot(e, s)),
      m = clamp(a, room[0], room[1]),
      o = vdot(e, x) * 0.6;
    if (m === a && abs(o) < 0.02) return;
    vaddTo(s, vaddTo(s, vmulTo(s, s, cos(m)), vmulTo(F, F, sin(m))), vmulTo(x, x, o));
    vmadTo(p[3], p[2], vnormTo(s, s), this.l[2]);
  }
}

// ───────── the sounding weight, a ton of lead on two metres of chain. It is never where the hand wants it, only where it was going
class EbbWeight {
  constructor(assets, row) {
    this.row = row;
    this.chain = { mesh: assets.ebb_lchain, skin: 1, row, b0: 122, numb: true };
    this.act = { mesh: assets.ebb_lead, m: m4() };
    // the hand, six places along the chain, the ring at the end of it, and the foot of the weight
    this.at = [0, 0.3, 0.6, 0.9, 1.2, 1.5, 1.8, 1.99, 2.94];
    this.give = [0, 1, 1, 1, 1, 1, 1, 0.1, 0.05]; // how little each of them weighs
    this.p = this.at.map(() => [0, 0, 0]);
    this.w = this.at.map(() => [0, 0, 0]);
    this.q = Q();
    this.d = EBB_DOWN;
    this.fresh = true;
    this.speed = 0;
    this.struck = 0; // how hard it has just come down
    this.low = false;
  }
  // H: the hand that has it. aim: where the foot of it is wanted, and lead: how badly, 0 to 1. by: [a, b, r] lines it does not go through
  step(dt, H, floor, lead = 0, aim = null, by = []) {
    const { at, give, p, w } = this,
      n = at.length,
      B = p[n - 1];
    if (this.fresh || vdist(H, p[0]) > 4) {
      this.fresh = false;
      for (let i = 0; i < n; i++) {
        p[i] = [H[0], max(H[1] - at[i], floor + 0.3), H[2]];
        w[i] = p[i].slice();
      }
    }
    this.struck = 0;
    const m = clamp(Math.ceil(dt * 150), 1, 5),
      h = min(dt, 0.04) / m,
      dr = exp(-0.5 * h),
      was = vcopy(EBB_V[0], p[0]),
      foot = vcopy(EBB_V[1], B),
      d = EBB_V[2],
      e = EBB_V[3],
      pull = aim ? 1 - exp(-(lead > 0.98 ? 60 : 30 * lead) * h) : 0;
    if (h > 1e-6)
      for (let s = 1; s <= m; s++) {
        for (let i = 1; i < n; i++)
          for (let c = 0; c < 3; c++) {
            const v = (p[i][c] - w[i][c]) * dr;
            w[i][c] = p[i][c];
            p[i][c] += v - (c === 1 ? 10.5 * h * h : 0);
          }
        vlerpTo(p[0], was, H, s / m);
        for (let c = 0; c < 3 && pull; c++) B[c] += (aim[c] - B[c]) * pull;
        for (let it = 0; it < 9; it++) {
          for (let i = 1; i < n; i++) {
            const a = p[i - 1],
              b = p[i],
              l = at[i] - at[i - 1],
              x = b[0] - a[0],
              y = b[1] - a[1],
              z = b[2] - a[2],
              L = sqrt(x * x + y * y + z * z) + 1e-9;
            if (L < l && i < n - 1) continue; // a chain can be pushed together
            const f = (L - l) / L / (give[i - 1] + give[i]),
              g = f * give[i - 1],
              j = f * give[i];
            a[0] += x * g;
            a[1] += y * g;
            a[2] += z * g;
            b[0] -= x * j;
            b[1] -= y * j;
            b[2] -= z * j;
          }
          // nor is any of it further from his hand than there is chain
          for (let i = 1; i < n; i++) {
            const L = vlen(vsubTo(d, p[i], p[0]));
            if (L > at[i]) vmadTo(p[i], p[0], d, at[i] / L);
          }
        }
        const last = p[n - 1],
          ring = p[n - 2],
          up = sat((ring[1] - last[1]) / 0.95),
          rest = floor + lerp(0.32, 0.27, up * up);
        this.low = last[1] < rest + 0.015;
        if (last[1] < rest) {
          const v = (last[1] - w[n - 1][1]) / h;
          if (v < -2.5) this.struck = max(this.struck, -v);
          last[1] = rest;
          w[n - 1][1] = rest;
          const g = 1 - exp(-9 * h);
          for (let c = 0; c < 3; c += 2) w[n - 1][c] += (last[c] - w[n - 1][c]) * g;
        }
        for (let i = 1; i < n - 1; i++) {
          const r = floor + (i === n - 2 ? 0.12 : 0.05);
          if (p[i][1] >= r) continue;
          p[i][1] = r;
          for (let c = 0; c < 3; c += 2) w[i][c] = lerp(w[i][c], p[i][c], 0.4);
        }
        if (!pull)
          for (let q = 0; q < by.length; q++) {
            const a = by[q][0];
            vsubTo(e, by[q][1], a);
            for (let i = n - 1; i > 3; i -= i < n - 1 ? 3 : 1) {
              // the weight, the ring over it, and the middle of the chain
              const u = sat(vdot(vsubTo(d, p[i], a), e) / (vdot(e, e) + 1e-9)),
                L = vlen(vmadTo(d, d, e, -u)),
                R_ = by[q][2] + (i < 5 ? 0.06 : i === n - 1 ? 0.32 : 0.2);
              if (L < R_ && L > 1e-4) vmadTo(p[i], p[i], d, (R_ - L) / L);
            }
          }
      }
    this.speed = dt > 1e-4 ? damp(this.speed, vdist(foot, p[n - 1]) / dt, 30, dt) : this.speed;
  }
  foot() {
    return this.p[this.p.length - 1];
  }
  // into the row, once the rest of him is there
  draw() {
    const { p, row } = this,
      n = p.length,
      d = vnorm(vsub(p[n - 1], p[n - 2]));
    this.q = qnorm(qmul(qfromTo(this.d, d), this.q));
    this.d = d;
    this.act.m = m4trs(p[n - 2], this.q);
    const f = vcopy(EBB_V[0], EBB_DOWN),
      e = EBB_V[1],
      r = qset(EBB_R, 0, 0, 0, 1);
    for (let i = 0; i < 8; i++) {
      const a = i < 7 ? p[i] : vmadTo(EBB_V[2], p[7], d, 0.11),
        l = vlen(vsubTo(e, i < 6 ? p[i + 1] : i === 6 ? p[7] : p[8], a));
      if (l > 1e-4) {
        vmulTo(e, e, 1 / l);
        qmulTo(r, qfromToTo(EBB_T, f, e), r);
        vcopy(f, e);
      }
      EBB_AT[1] = -0.3 * i;
      R.setBone(row, 122 + i, r, a, EBB_AT);
    }
  }
}

// ───────── twelve candles on an iron crown. The flames lean away from where he goes, gutter when he is jerked, and some of them go out and catch again
class EbbCandles {
  constructor(wicks) {
    this.l = Array.from(wicks, p => ({ p, on: 1, out: 0, was: null, lean: [0, 0, 0], sd: random() * 90 }));
    this.k = 1; // how brightly they burn, all of them
  }
  // a gust: this many of them out of twelve go out, for a while
  gust(k) {
    for (const c of this.l) if (random() < k) c.out = rnd(0.5, 2.6);
  }
  step(dt, rig, t, col) {
    const w = dt > 0 ? 1 / dt : 0;
    for (const c of this.l) {
      const p = rig.attach(5, c.p),
        v = c.was ? vmul(vsub(p, c.was), w) : [0, 0, 0];
      c.was = p;
      c.out -= dt;
      const up = c.out > 0 || this.k < c.sd / 90 ? 0 : 1;
      if (up && c.on < 0.05) FX.glows.push({ p, s: 0.34, c: vmul(col, 1.4) });
      c.on = damp(c.on, up, up ? 5 : 16, dt);
      const f = c.on * (0.86 + 0.16 * drift(t * 6 + c.sd) + 0.1 * drift(t * 17 + c.sd * 3)) * (1 - 0.35 * smooth(2, 7, vlen(v)));
      for (let i = 0; i < 3; i++) c.lean[i] = damp(c.lean[i], clamp(-v[i] * 0.045, -0.16, 0.16), 9, dt);
      if (f < 0.06) continue;
      FX.glows.push(
        { p: vadd(p, vmul(c.lean, 0.5)), s: 0.2 * (0.7 + 0.3 * f), c: vmul(col, f) },
        { p: vadd(p, [c.lean[0], 0.09 + c.lean[1] * 0.5, c.lean[2]]), s: 0.09, c: vmul(col, f * 0.8) },
      );
    }
  }
}

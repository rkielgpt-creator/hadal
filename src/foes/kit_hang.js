// ───────────────────────── what hangs from a body ─────────────────────────
// Skirts, coat tails, hair, a plait, a bunch of keys: chains of bones that hang from one bone of a rig and come late. A chain remembers a little of the
// shape it was modelled in, falls, drags behind, and lies over whatever is under it. Chains that stand round the body are strips of one cloth: they are
// tied to their neighbours, so that the cloth can fold between them and billow, but not come apart like the petals of a flower.
//   new Hangings(rig, [{ from: 1, chains: [39, 43], g: 8 }, …])
//     from    the bone it hangs from      chains  the first bone of each, going round one way when they are strips      m  bones in each (4)
//     ties    [[strip, strip, from which joint down (1)], …]
//     g       how heavy it is             air     how much whatever is round it holds it back
//     hold    how well each joint remembers its shape: one number for every joint after the first, 0 not at all
//     tilt    0: it hangs down whatever that bone does, 1: its shape turns with the bone
//     rise    how far up a piece of it may point: the sine of the angle. Cloth that is flung does not stand up like a board
//     flap    how much it flutters when it moves      out  which way each chain faces, when it is not away from the middle of the body
//     limbs   [[bone, bone, radius], …]: what it lies on. A fourth number of 1: the cloth is over this one, whatever becomes of `over`
//     over    true: that goes behind it, whichever side it had got to. Otherwise it slides off to the nearer side. One for all of them, or a list
//   step(dt, t, { floor, hold: 0..1, loose: 0..1 })
//     loose   1: it is not standing any more. Nothing is remembered then, and nothing is too high
// A skirt is asked for sixty times a second and has fifty joints: nothing here makes a list while it runs. These are what it does its sums on.
const HANG_D = [0, 0, 0],
  HANG_E = [0, 0, 0],
  HANG_N = [0, 0, 0],
  HANG_Z = [0, 0, 0],
  HANG_OUT = [0, 0, 0],
  HANG_UP = [0, 0, 0, 1],
  HANG_FRONT = [0, 0, 1];
class Hangings {
  constructor(rig, groups) {
    this.g = rig;
    const S = (this.S = []),
      b = rig.b;
    this.caps = [];
    let n = 0;
    for (const G of groups) {
      const m = G.m || 4,
        at = S.length;
      G.hold = G.hold || [0, 0, 0];
      G.c0 = this.caps.length;
      this.caps.push(...(G.limbs || []));
      G.c1 = this.caps.length;
      G.chains.forEach((first, i) => {
        const c = b[first],
          out = G.out ? G.out[i] : [c[0], 0, c[2]];
        S.push({
          G,
          from: G.from === undefined ? c[3] : G.from,
          first,
          m,
          o: n,
          out: hypot(out[0], out[2]) > 1e-3 ? vnorm(out) : [0, 0, 1],
          over: Array.isArray(G.over) ? G.over[i] : !!G.over,
          prev: -1,
          next: -1,
          tie: 9,
          ph: i * 2.6 + at,
          rest: [],
          back: [],
          r0: [0, 0, 0],
          r1: [0, 0, 0],
          F: [0, 0, 0, 1],
          fx: 0,
          fz: 1,
        });
        n += m;
      });
      // who is beside whom, from which joint down
      G.t = (G.ties || []).map(([i, j, k = 1]) => {
        const A = S[at + i],
          B = S[at + j];
        A.next = at + j;
        B.prev = at + i;
        A.tie = min(A.tie, k);
        B.tie = min(B.tie, k);
        return [A, B, k];
      });
    }
    this.p = new Float32Array(n * 3);
    this.v = new Float32Array(n * 3);
    this.w = new Float32Array(n * 3); // where it was
    this.l = new Float32Array(n);
    this.d = new Float64Array(n * 3); // from the joint above to this one, as it was modelled, the way its chain is turned now
    this.P = Array.from({ length: n }, () => [0, 0, 0]);
    this.R = Array.from({ length: n }, () => [0, 0, 0, 1]);
    this.top = new Uint8Array(n); // 1: it is sewn on here
    this.C = new Float32Array(this.caps.length * 8);
    this.under = Uint8Array.from(this.caps, q => q[3] || 0);
    this.yaw = 0;
    const at = (s, k) => b[s.first + k],
      A = [], // where all of them were modelled
      t = [];
    for (const s of S) {
      this.top[s.o] = 1;
      s.rest = [[0, 0, 0]];
      for (let k = 1; k < s.m; k++) {
        const d = vsub(at(s, k), at(s, k - 1));
        s.rest.push(d);
        this.l[s.o + k] = vlen(d);
      }
      for (let k = 0; k < s.m; k++) A.push(...at(s, k).slice(0, 3));
    }
    for (const G of groups) for (const [A, B, k0] of G.t) for (let k = k0; k < A.m; k++) t.push([A.o + k, B.o + k, vdist(at(A, k), at(B, k)), k]);
    this.ti = Uint16Array.from(t.flatMap(([i, j]) => [i * 3, j * 3])); // which two joints are tied
    this.td = Float64Array.from(t.flatMap(([, , d, k]) => [d, 1.12 + 0.12 * k])); // how far apart they were, and how much more it may be
    for (const s of S) {
      this.faces(s, s.out, A);
      s.back = this.R.slice(s.o, s.o + s.m).map(qconj);
    }
    this.fresh = true;
  }
  // how every joint of a chain is turned, from where they all are (A): down its own length, and facing across its strips if it has neighbours there
  faces(s, out, A) {
    const { S, R } = this,
      d = HANG_D,
      z = vcopy(HANG_Z, out);
    for (let k = 0; k < s.m; k++) {
      const j = (s.o + (k < s.m - 1 ? k : k - 1)) * 3,
        r = R[s.o + k];
      vset(d, A[j + 3] - A[j], A[j + 4] - A[j + 1], A[j + 5] - A[j + 2]);
      if (k >= s.tie) {
        const e = ((s.prev < 0 ? s.o : S[s.prev].o) + k) * 3,
          f = ((s.next < 0 ? s.o : S[s.next].o) + k) * 3,
          n = vcrossTo(HANG_N, d, vset(HANG_E, A[f] - A[e], A[f + 1] - A[e + 1], A[f + 2] - A[e + 2])),
          l = vlen(n);
        if (l > 1e-6) {
          const q = (vdot(n, z) < 0 ? -0.65 : 0.65) / l;
          vmadTo(z, vmulTo(z, z, 0.35), n, q);
        }
      }
      qlookYTo(r, d, z);
      // and from joint to joint the way it faces is carried along
      qrotTo(HANG_E, r, HANG_FRONT);
      vmadTo(z, vmulTo(z, out, 0.35), HANG_E, 0.65);
    }
  }
  step(dt, t, o) {
    const { g, S, p, v, C } = this,
      P = g.P,
      loose = o.loose || 0,
      keep = (o.hold === undefined ? 1 : o.hold) * (1 - loose),
      u = qrotTo(HANG_E, g.R[1], HANG_FRONT);
    if (hypot(u[0], u[2]) > 0.35) this.yaw = atan2(u[0], u[2]);
    const up = qaxisTo(HANG_UP, 0, 1, 0, this.yaw);
    for (const s of S) {
      const r = g.attachTo(s.r1, s.from, g.bind[s.first]),
        e = s.o * 3;
      if (s.G.tilt) qslerpTo(s.F, up, g.R[s.from], s.G.tilt);
      else qset(s.F, up[0], up[1], up[2], up[3]);
      const f = qrotTo(HANG_OUT, s.F, s.out),
        l = 1 / (hypot(f[0], f[2]) + 1e-9);
      s.fx = f[0] * l;
      s.fz = f[2] * l;
      for (let k = 1; k < s.m; k++) {
        const q = qrotTo(HANG_E, s.F, s.rest[k]);
        for (let c = 0; c < 3; c++) this.d[e + k * 3 + c] = q[c];
      }
      if (this.fresh || abs(r[0] - p[e]) + abs(r[1] - p[e + 1]) + abs(r[2] - p[e + 2]) > 2.6) {
        const a = vcopy(HANG_D, r);
        for (let k = 0; k < s.m; k++)
          for (let c = 0; c < 3; c++) {
            if (k) a[c] += this.d[e + k * 3 + c];
            p[e + k * 3 + c] = a[c];
            v[e + k * 3 + c] = 0;
          }
      }
      for (let c = 0; c < 3; c++) s.r0[c] = p[e + c];
    }
    this.fresh = false;
    for (let i = 0; i < this.caps.length; i++) {
      const q = this.caps[i],
        e = i * 8,
        r = q[2],
        A = P[q[0]],
        B = P[q[1]],
        x = B[0] - A[0],
        y = B[1] - A[1],
        z = B[2] - A[2];
      C[e] = A[0];
      C[e + 1] = A[1];
      C[e + 2] = A[2];
      C[e + 3] = x;
      C[e + 4] = y;
      C[e + 5] = z;
      C[e + 6] = r;
      C[e + 7] = 1 / (x * x + y * y + z * z + 1e-9);
    }
    const N = dt > 0.012 ? 2 : 1,
      h = min(dt, 0.04) / N;
    if (h > 1e-5) for (let z = 1; z <= N; z++) this.sub(h, t + z * h, z / N, keep, loose, o.floor);
    else for (const s of S) for (let c = 0; c < 3; c++) p[s.o * 3 + c] = s.r1[c];
    for (const s of S) {
      this.faces(s, qrotTo(HANG_OUT, s.F, s.out), p);
      for (let k = 0; k < s.m; k++) {
        const i = s.o + k,
          j = i * 3;
        g.P[s.first + k] = vset(this.P[i], p[j], p[j + 1], p[j + 2]);
        g.R[s.first + k] = qmulTo(this.R[i], this.R[i], s.back[k]);
      }
    }
  }
  sub(h, t, a, keep, loose, floor) {
    const { S, p, v, w, d, top, ti, td } = this,
      wx = drift(t * 0.31 + 3),
      wz = drift(t * 0.27 + 9);
    w.set(p);
    for (const s of S) {
      const G = s.G,
        e = s.o * 3,
        dr = exp(-(G.air === undefined ? 3 : G.air) * h),
        gy = -(G.g || 7) * h,
        flap = G.flap || 0;
      for (let c = 0; c < 3; c++) p[e + c] = lerp(s.r0[c], s.r1[c], a);
      for (let k = 1; k < s.m; k++) {
        const j = e + k * 3,
          // the faster it goes the more it flutters, every strip at another time
          f = flap ? flap * min(hypot(v[j], v[j + 1], v[j + 2]), 5) * sin(t * (11 + 1.3 * s.ph) + s.ph * 2 - k * 1.3) * h : 0,
          q = (k / s.m) * h * 0.9;
        v[j] = v[j] * dr + (wx + 0.7 * drift(t * 0.55 + s.ph)) * q + s.fx * f;
        v[j + 1] = v[j + 1] * dr + gy + 0.6 * drift(t * 0.4 + s.ph + 40) * q;
        v[j + 2] = v[j + 2] * dr + (wz + 0.7 * drift(t * 0.5 + s.ph + 80)) * q + s.fz * f;
        p[j] += v[j] * h;
        p[j + 1] += v[j + 1] * h;
        p[j + 2] += v[j + 2] * h;
        const m = G.hold[k - 1] * keep;
        if (m > 0) {
          const x = 1 - exp(-m * h);
          p[j] += (p[j - 3] + d[j] - p[j]) * x;
          p[j + 1] += (p[j - 2] + d[j + 1] - p[j + 1]) * x;
          p[j + 2] += (p[j - 1] + d[j + 2] - p[j + 2]) * x;
        }
      }
    }
    for (let z = 0; z < 2; z++) {
      // no farther from the next strip than there is cloth between them, and no nearer than its folds are thick
      for (let i = 0; i < ti.length; i += 2) {
        const a = ti[i],
          b = ti[i + 1],
          x = p[b] - p[a],
          y = p[b + 1] - p[a + 1],
          q = p[b + 2] - p[a + 2],
          m = hypot(x, y, q) + 1e-9,
          to = clamp(m, td[i] * 0.45, td[i] * td[i + 1]);
        if (to === m) continue;
        const f = ((m - to) / m) * 0.5;
        p[a] += x * f;
        p[a + 1] += y * f;
        p[a + 2] += q * f;
        p[b] -= x * f;
        p[b + 1] -= y * f;
        p[b + 2] -= q * f;
      }
      this.reach(loose);
      this.off();
    }
    this.reach(loose);
    const ih = 1 / h;
    for (let k = 0; k < top.length; k++) {
      const j = k * 3;
      if (p[j + 1] < floor + 0.02) p[j + 1] = floor + 0.02;
      for (let c = j; c < j + 3; c++) v[c] = clamp((p[c] - w[c]) * ih, -11, 11);
    }
  }
  // every piece keeps its length, from the top down, and does not stand up
  reach(loose) {
    const { S, p, l } = this;
    for (const s of S) {
      const most = lerp(s.G.rise === undefined ? 0.1 : s.G.rise, 1, loose);
      for (let k = 1; k < s.m; k++) {
        const j = (s.o + k) * 3,
          d = l[s.o + k];
        let x = p[j] - p[j - 3],
          y = p[j + 1] - p[j - 2],
          z = p[j + 2] - p[j - 1];
        const f = d / (hypot(x, y, z) + 1e-9);
        x *= f;
        y *= f;
        z *= f;
        if (y > most * d) {
          const c = Math.sqrt((d * d * (1 - most * most)) / (x * x + z * z + 1e-9));
          y = most * d;
          x *= c;
          z *= c;
        }
        p[j] = p[j - 3] + x;
        p[j + 1] = p[j - 2] + y;
        p[j + 2] = p[j - 1] + z;
      }
    }
  }
  // out of the limbs under it. Asked at the joints, between them, and half-way to the next strip, or a knee comes through where two strips are far apart
  off() {
    const { S } = this;
    for (const s of S) {
      if (s.G.c1 === s.G.c0) continue;
      const n = s.next < 0 ? -1 : S[s.next].o;
      for (let k = 1; k < 2 * s.m - 1; k++) {
        const a = k >> 1,
          b = a + (k & 1);
        this.push(s, s.o + a, s.o + b, -1, -1);
        if (n >= 0 && a >= s.tie) this.push(s, s.o + a, s.o + b, n + a, n + b);
      }
    }
  }
  // the middle of two or four joints
  push(s, a, b, c, d) {
    const { p, C, under } = this,
      two = c >= 0,
      A = a * 3,
      B = b * 3,
      D = c * 3,
      E = d * 3;
    let x = (p[A] + p[B]) / 2,
      y = (p[A + 1] + p[B + 1]) / 2,
      z = (p[A + 2] + p[B + 2]) / 2;
    if (two) {
      x = x / 2 + (p[D] + p[E]) / 4;
      y = y / 2 + (p[D + 1] + p[E + 1]) / 4;
      z = z / 2 + (p[D + 2] + p[E + 2]) / 4;
    }
    for (let i = s.G.c0; i < s.G.c1; i++) {
      const e = i * 8,
        r = C[e + 6],
        X = x - C[e],
        Y = y - C[e + 1],
        Z = z - C[e + 2],
        u = clamp((X * C[e + 3] + Y * C[e + 4] + Z * C[e + 5]) * C[e + 7], 0, 1),
        dx = X - C[e + 3] * u,
        dy = Y - C[e + 4] * u,
        dz = Z - C[e + 5] * u,
        d2 = dx * dx + dy * dy + dz * dz;
      let mx, my, mz;
      if (s.over || under[i]) {
        const n = dx * s.fx + dz * s.fz,
          side = d2 - n * n;
        if (side > r * r || n < -0.24) continue;
        const to = Math.sqrt(r * r - side) - n;
        if (to <= 0) continue;
        mx = s.fx * to;
        my = 0;
        mz = s.fz * to;
      } else {
        if (d2 >= r * r || d2 < 1e-9) continue;
        const f = r / Math.sqrt(d2) - 1;
        mx = dx * f;
        my = dy * f;
        mz = dz * f;
      }
      x += mx;
      y += my;
      z += mz;
      this.shove(a, mx, my, mz);
      if (b !== a) this.shove(b, mx, my, mz);
      if (two) this.shove(c, mx, my, mz);
      if (two && d !== c) this.shove(d, mx, my, mz);
    }
  }
  // moved, not thrown: most of the speed that would give it is taken out again
  shove(i, x, y, z) {
    if (this.top[i]) return;
    const { p, w } = this,
      j = i * 3;
    p[j] += x;
    p[j + 1] += y;
    p[j + 2] += z;
    w[j] += x * 0.85;
    w[j + 1] += y * 0.85;
    w[j + 2] += z * 0.85;
  }
}

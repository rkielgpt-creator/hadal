// ───────────────────────── animation: control-rig channels, splined clips, IK solve, cloth, strands ─────────────────────────
// Channels. Character space: +Z forward, +X the character's left, angles in degrees when authored, radians at runtime.
const CH = {};
let NCH = 0;
const GROUPS = {};
[
  ['hip', 3],
  ['hipR', 3, 1],
  ['ch', 3, 1],
  ['hd', 3, 1],
  ['rh', 3],
  ['sw', 2, 1],
  ['lh', 3],
  ['la', 2, 1],
  ['lf', 3],
  ['lfR', 2, 1],
  ['rf', 3],
  ['rfR', 2, 1],
  ['re', 1, 1],
  ['le', 1, 1],
  ['body', 1, 1],
  ['cy', 1],
  ['air', 1],
  ['x1', 1],
  ['x2', 1],
].forEach(([n, k, ang]) => {
  GROUPS[n] = { o: NCH, k, ang };
  NCH += k;
});
// hip: offset from stand; ch: spine bend (pitch,yaw,roll); rh/lh: grip centre relative to chest; sw: blade yaw,pitch; la: lantern grip yaw,pitch
// lf/rf: ankle-sole position on ground; lfR/rfR: yaw,heel pitch; re/le: elbow swing; body: whole-body pitch; cy: body centre drop; air: feet follow pelvis; x1,x2 spare (jaw, hood)
const D2R = PI / 180;
const mkPose = o => {
  const a = new Float32Array(NCH);
  for (const k in o) {
    const g = GROUPS[k],
      v = [].concat(o[k]);
    for (let i = 0; i < g.k; i++) a[g.o + i] = (v[i] || 0) * (g.ang ? D2R : 1);
  }
  return a;
};
// each group leads or lags a little so the hips start a move and the blade finishes it
const LAG = { hip: -0.03, hipR: -0.04, ch: -0.012, hd: -0.03, rh: 0, sw: 0.022, lh: 0.02, la: 0.03, re: 0, le: 0 };
class Clip {
  constructor(name, dur, base, keys, o = {}) {
    this.name = name;
    this.dur = dur;
    Object.assign(this, o);
    this.tr = [];
    const by = {};
    for (const [t, p, hold] of keys) for (const k in p) (by[k] = by[k] || []).push([t, [].concat(p[k]), hold]);
    this.base = base;
    const Gs = o.dials ? o.dials.G : GROUPS;
    for (const k in by) {
      const g = Gs[k];
      if (!g) throw 'bad channel ' + k;
      const lag = (LAG[k] || 0) * (o.lag === undefined ? 1 : o.lag);
      for (let i = 0; i < g.k; i++) {
        const T = [],
          Y = [],
          M = [];
        by[k].forEach(([t, v, h]) => {
          const tt = t <= 0 || t >= dur ? t : clamp(t + lag, 0.001, dur - 0.001);
          T.push(tt);
          Y.push((v[i] === undefined ? 0 : v[i]) * (g.ang ? D2R : 1));
          M.push(h ? 0 : null);
        });
        const n = T.length;
        for (let j = 0; j < n; j++)
          if (M[j] === null) {
            if (j === 0 || j === n - 1) M[j] = 0;
            else {
              const a = (Y[j] - Y[j - 1]) / max(1e-4, T[j] - T[j - 1]),
                b = (Y[j + 1] - Y[j]) / max(1e-4, T[j + 1] - T[j]),
                ha = T[j] - T[j - 1],
                hb = T[j + 1] - T[j];
              M[j] = a * b <= 0 ? (a + b) * 0.12 : (a * hb + b * ha) / (ha + hb);
              const lim = 3 * min(abs(a), abs(b));
              if (a * b > 0) M[j] = clamp(M[j], -lim, lim);
            }
          }
        this.tr.push({ c: g.o + i, T, Y, M });
      }
    }
  }
  eval(t, out) {
    if (this.base) out.set(this.base);
    if (this.loop) t = t % this.dur;
    else t = clamp(t, 0, this.dur);
    for (const { c, T, Y, M } of this.tr) {
      const n = T.length;
      if (t <= T[0]) {
        out[c] = Y[0];
        continue;
      }
      if (t >= T[n - 1]) {
        out[c] = Y[n - 1];
        continue;
      }
      let i = 0;
      while (T[i + 1] < t) i++;
      const h = T[i + 1] - T[i],
        s = (t - T[i]) / h,
        s2 = s * s,
        s3 = s2 * s;
      out[c] = (2 * s3 - 3 * s2 + 1) * Y[i] + (s3 - 2 * s2 + s) * h * M[i] + (3 * s2 - 2 * s3) * Y[i + 1] + (s3 - s2) * h * M[i + 1];
    }
    return out;
  }
  // forward root displacement at time t: root:[[t,z],...] smooth
  rootAt(t) {
    return this.along(this.root, t);
  }
  // how far it has turned by then, degrees: spin:[[t,deg],...]
  spinAt(t) {
    return this.along(this.spin, t);
  }
  along(r, t) {
    if (!r) return 0;
    if (t <= r[0][0]) return r[0][1];
    for (let i = 0; i + 1 < r.length; i++)
      if (t < r[i + 1][0]) {
        const u = (t - r[i][0]) / (r[i + 1][0] - r[i][0]);
        return lerp(r[i][1], r[i + 1][1], u * u * (3 - 2 * u));
      }
    return r[r.length - 1][1];
  }
}
// continues whatever motion was happening when the target changes, and lets it die away (critically damped)
class Blender {
  // n: how many numbers in a pose. turns: which of them are angles that may wrap round
  constructor(n = NCH, turns = ['sw', 'la', 'lfR', 'rfR'].map(g => GROUPS[g].o)) {
    this.n = n;
    this.turns = turns;
    this.off = new Float32Array(n);
    this.vel = new Float32Array(n);
    this.last = new Float32Array(n);
    this.lv = new Float32Array(n);
    this.w = 14;
    this.fresh = true;
  }
  switch(w = 14) {
    this.w = w;
    this.pend = true;
  }
  apply(p, dt) {
    if (this.fresh) {
      this.fresh = false;
      this.last.set(p);
      this.pend = false;
      this.off.fill(0);
      this.vel.fill(0);
    }
    if (this.pend) {
      this.pend = false;
      for (let i = 0; i < this.n; i++) {
        this.off[i] = this.last[i] - p[i];
        this.vel[i] = clamp(this.lv[i], -14, 14);
      }
      for (const o of this.turns) this.off[o] = wrapA(this.off[o]);
    }
    const w = this.w,
      e = exp(-w * dt);
    for (let i = 0; i < this.n; i++) {
      const x = this.off[i],
        v = this.vel[i],
        a = (v + w * x) * dt;
      this.off[i] = (x + a) * e;
      this.vel[i] = (v - w * a) * e;
      const y = p[i] + this.off[i];
      this.lv[i] = dt > 0 ? (y - this.last[i]) / dt : 0;
      this.last[i] = y;
      p[i] = y;
    }
    return p;
  }
}
const B = {
  ROOT: 0,
  PEL: 1,
  SP: 2,
  CH: 3,
  NK: 4,
  HD: 5,
  CLL: 6,
  UAL: 7,
  FAL: 8,
  HNL: 9,
  CLR: 10,
  UAR: 11,
  FAR: 12,
  HNR: 13,
  THL: 14,
  SHL: 15,
  FTL: 16,
  TOL: 17,
  THR: 18,
  SHR: 19,
  FTR: 20,
  TOR: 21,
};
// The same bones and the same mesh with other proportions: long thin arms, a broad back, short legs. o: multipliers, all 1 unless given:
// arm leg spine neck (lengths), girth (body, sideways and through), thick (limbs), shoulder (width), head hand tool foot (sizes; tool is the right hand and what it holds)
function proportion(bones, o) {
  const n = bones.length,
    k = { arm: 1, leg: 1, spine: 1, neck: 1, girth: 1, thick: 1, shoulder: 1, head: 1, hand: 1, foot: 1, ...o },
    S = new Float32Array(n * 6),
    put = (i, a, along, across) => {
      // stretch `along` in direction a and `across` in the others
      const d = along - across;
      S.set([across + d * a[0] * a[0], d * a[0] * a[1], d * a[0] * a[2], across + d * a[1] * a[1], d * a[1] * a[2], across + d * a[2] * a[2]], i * 6);
    },
    to = (a, b) => vnorm(vsub(bones[b], bones[a])),
    up = [0, 1, 0];
  if (k.tool === undefined) k.tool = k.hand;
  put(0, up, 1, 1);
  for (const i of [1, 2, 3]) put(i, up, k.spine, k.girth);
  put(4, up, k.neck, lerp(1, k.girth, 0.4));
  put(5, up, k.head, k.head);
  for (const i of [6, 10]) put(i, [1, 0, 0], k.shoulder, k.girth);
  put(7, to(7, 8), k.arm, k.thick);
  put(8, to(8, 9), k.arm, k.thick);
  put(9, up, k.hand, k.hand);
  put(11, to(11, 12), k.arm, k.thick);
  put(12, to(12, 13), k.arm, k.thick);
  put(13, up, k.tool, k.tool);
  for (const i of [14, 18]) {
    put(i, to(i, i + 1), k.leg, k.thick);
    put(i + 1, to(i + 1, i + 2), k.leg, k.thick);
    put(i + 2, up, k.foot, k.foot);
    put(i + 3, up, k.foot, k.foot);
  }
  for (let i = 22; i < n; i++) S.set(S.subarray(bones[i][3] * 6, bones[i][3] * 6 + 6), i * 6);
  const b = bones.map(q => q.slice());
  for (let i = 1; i < n; i++) {
    const p = bones[i][3],
      d = symTo(S, p, vsub(bones[i], bones[p]));
    for (let c = 0; c < 3; c++) b[i][c] = b[p][c] + (i === 1 ? bones[1][c] : d[c]);
  }
  // stand it on the ground again
  const dy = bones[16][1] * k.foot - b[16][1];
  for (let i = 1; i < n; i++) b[i][1] += dy;
  return { bones: b, S };
}
const symTo = (S, i, v) => {
  const o = i * 6;
  return [
    S[o] * v[0] + S[o + 1] * v[1] + S[o + 2] * v[2],
    S[o + 1] * v[0] + S[o + 3] * v[1] + S[o + 4] * v[2],
    S[o + 2] * v[0] + S[o + 4] * v[1] + S[o + 5] * v[2],
  ];
};
// two-bone reach from S to W; returns where the wrist or ankle really got to
// where joint i is when it rides on bone `par`: P[par] + R[par] turned (J[i] − J[par]), in one list instead of three
function boneRide(P, Rr, J, par, i) {
  const a = J[i],
    b = J[par],
    o = P[par],
    q = Rr[par],
    x = q[0],
    y = q[1],
    z = q[2],
    w = q[3],
    v0 = a[0] - b[0],
    v1 = a[1] - b[1],
    v2 = a[2] - b[2],
    tx = 2 * (y * v2 - z * v1),
    ty = 2 * (z * v0 - x * v2),
    tz = 2 * (x * v1 - y * v0);
  return [o[0] + (v0 + w * tx + y * tz - z * ty), o[1] + (v1 + w * ty + z * tx - x * tz), o[2] + (v2 + w * tz + x * ty - y * tx)];
}
// Four limbs of every figure come through here each frame, so it works in plain numbers: the sums are those of the vector helpers, in their
// order, and only what is kept (elbow, the two turns, a wrist that had to be pulled in) is made anew.
const IKX = [0, 0, 0],
  IKY = [0, 0, 0],
  IKZ = [0, 0, 0];
function limbIK(body, S, W, l1, l2, pole, rig, iu, il) {
  let d0 = W[0] - S[0],
    d1 = W[1] - S[1],
    d2 = W[2] - S[2],
    L = sqrt(d0 * d0 + d1 * d1 + d2 * d2);
  const mx = (l1 + l2) * 0.9985;
  if (L > mx) {
    const k = mx / L;
    W = [S[0] + d0 * k, S[1] + d1 * k, S[2] + d2 * k];
    d0 = W[0] - S[0];
    d1 = W[1] - S[1];
    d2 = W[2] - S[2];
    L = mx;
  }
  L = max(L, abs(l1 - l2) + 0.02);
  const k = 1 / max(sqrt(d0 * d0 + d1 * d1 + d2 * d2), 1e-6),
    n0 = d0 * k,
    n1_ = d1 * k,
    n2 = d2 * k,
    a = (l1 * l1 - l2 * l2 + L * L) / (2 * L),
    h = sqrt(max(0, l1 * l1 - a * a)),
    pd = pole[0] * n0 + pole[1] * n1_ + pole[2] * n2;
  let p0 = pole[0] - n0 * pd,
    p1 = pole[1] - n1_ * pd,
    p2 = pole[2] - n2 * pd,
    l = sqrt(p0 * p0 + p1 * p1 + p2 * p2);
  if (l > 1e-9) {
    p0 /= l;
    p1 /= l;
    p2 /= l;
  } else {
    p0 = 0;
    p1 = 1;
    p2 = 0;
  }
  const E = [S[0] + n0 * a + p0 * h, S[1] + n1_ * a + p1 * h, S[2] + n2 * a + p2 * h];
  body.P[il] = E;
  // upper bone: along S→E, with the pole's far side for its second axis
  let a0 = E[0] - S[0],
    a1 = E[1] - S[1],
    a2 = E[2] - S[2];
  l = sqrt(a0 * a0 + a1 * a1 + a2 * a2);
  if (l > 1e-9) {
    a0 /= l;
    a1 /= l;
    a2 /= l;
  } else {
    a0 = 0;
    a1 = 1;
    a2 = 0;
  }
  let b0 = W[0] - E[0],
    b1 = W[1] - E[1],
    b2 = W[2] - E[2];
  l = sqrt(b0 * b0 + b1 * b1 + b2 * b2);
  if (l > 1e-9) {
    b0 /= l;
    b1 /= l;
    b2 /= l;
  } else {
    b0 = 0;
    b1 = 1;
    b2 = 0;
  }
  const m0 = p0 * -1,
    m1 = p1 * -1,
    m2 = p2 * -1;
  let c0 = a1 * m2 - a2 * m1,
    c1 = a2 * m0 - a0 * m2,
    c2 = a0 * m1 - a1 * m0;
  l = sqrt(c0 * c0 + c1 * c1 + c2 * c2);
  if (l > 1e-9) {
    c0 /= l;
    c1 /= l;
    c2 /= l;
  } else {
    c0 = 0;
    c1 = 1;
    c2 = 0;
  }
  const cb = c0 * b0 + c1 * b1 + c2 * b2;
  let e0 = c0 - b0 * cb,
    e1 = c1 - b1 * cb,
    e2 = c2 - b2 * cb;
  l = sqrt(e0 * e0 + e1 * e1 + e2 * e2);
  if (l > 1e-9) {
    e0 /= l;
    e1 /= l;
    e2 /= l;
  } else {
    e0 = 0;
    e1 = 1;
    e2 = 0;
  }
  IKX[0] = a0;
  IKX[1] = a1;
  IKX[2] = a2;
  IKY[0] = c0;
  IKY[1] = c1;
  IKY[2] = c2;
  IKZ[0] = a1 * c2 - a2 * c1;
  IKZ[1] = a2 * c0 - a0 * c2;
  IKZ[2] = a0 * c1 - a1 * c0;
  body.R[iu] = qmul(qbasis(IKX, IKY, IKZ), rig.qa);
  IKX[0] = b0;
  IKX[1] = b1;
  IKX[2] = b2;
  IKY[0] = e0;
  IKY[1] = e1;
  IKY[2] = e2;
  IKZ[0] = b1 * e2 - b2 * e1;
  IKZ[1] = b2 * e0 - b0 * e2;
  IKZ[2] = b0 * e1 - b1 * e0;
  body.R[il] = qmul(qbasis(IKX, IKY, IKZ), rig.qb);
  body.P[iu] = S;
  return W;
}
// The grip axis is constant in the model's bind pose.
function bindGrip(arm, hand, grip) {
  arm.offset = vsub(grip, hand);
  const axis = vnorm([arm.offset[0], arm.offset[1], 0]), z = [0, 0, 1];
  arm.inverse = qconj(qbasis(axis, vcross(z, axis), z));
}
// ───── an arm with something in its hand
// A wrist bends only so far and a forearm turns through about half a circle, whatever the pose asks. So a shaft that points along the arm lies across the
// palm at a slant, as in any real grip; the elbow swings out or in to where the forearm can follow, never far from where the pose wants it; and neither
// fist nor elbow may jump from one frame to the next, even when the shaft swings through the line of the arm and the hand has to come round it.
// An arm marked fused has its tool sculpted as part of the hand (a chorister's blade): that hand points exactly where the pose says, at any cost to the wrist.
// Every armed figure does this twice a frame, so the arithmetic is written out: no arrays made in the loops.
const ELBOWS = 7,
  ELBOW1 = 25 * D2R, // seven places to try for the elbow, this far apart, the middle one where the pose wants it
  ELBOWC = new Float64Array(ELBOWS),
  ELBOWS_ = new Float64Array(ELBOWS),
  ELBOWP = new Float64Array(ELBOWS);
for (let i = 0; i < ELBOWS; i++) {
  ELBOWC[i] = cos((i - 3) * ELBOW1);
  ELBOWS_[i] = sin((i - 3) * ELBOW1);
}
const slant = b => (0.9 * b) / (0.9 + abs(b)); // how far the shaft leans in the fist when it is b out of square with the forearm
// where the elbow does best. n: from shoulder to wrist; p, m: where the pose wants it, and square to that; now: how far round from there it is at present.
// Everything it must not do has a price: turn the forearm or bend the wrist too far, leave the pose, hurry, dig into the ribs or stick up like a wing
function elbowFor(P, S, W, l1, l2, n, along, off, p, m, dir, now, care, wrist) {
  const Ax = P[1][0], Ay = P[1][1], Az = P[1][2],
    bx = P[3][0] - Ax, by = P[3][1] - Ay, bz = P[3][2] - Az,
    bb = 1 / (bx * bx + by * by + bz * bz + 1e-9),
    cx = S[0] + n[0] * along, cy = S[1] + n[1] * along, cz = S[2] + n[2] * along,
    px = p[0], py = p[1], pz = p[2], mx = m[0], my = m[1], mz = m[2],
    dx = dir[0], dy = dir[1], dz = dir[2],
    i2 = 1 / l2, room = l1 * 0.78, top = max(S[1], W[1]), i1 = 1 / l1;
  let best = 1e9, at = 0;
  for (let i = 0; i < ELBOWS; i++) {
    const a = (i - 3) * ELBOW1, c = ELBOWC[i], s = ELBOWS_[i],
      ux = px * c + mx * s, uy = py * c + my * s, uz = pz * c + mz * s,
      ex = cx + ux * off, ey = cy + uy * off, ez = cz + uz * off;
    let q = 0.4 * a * a + 0.8 * (a - now) * (a - now);
    if (care > 0) {
      const fx = (W[0] - ex) * i2, fy = (W[1] - ey) * i2, fz = (W[2] - ez) * i2,
        lean = fx * dx + fy * dy + fz * dz,
        l = min(1, abs(lean)),
        b = PI / 2 - acos(l),
        zf = ux * fx + uy * fy + uz * fz,
        zx = fx * zf - ux, zy = fy * zf - uy, zz = fz * zf - uz,
        t = abs(atan2(dx * (zy * fz - zz * fy) + dy * (zz * fx - zx * fz) + dz * (zx * fy - zy * fx), dx * zx + dy * zy + dz * zz)) - 1,
        w = b - slant(b) - 0.3;
      if (t > 0) q += care * 2.9 * t * t * (1 - l * l);
      if (w > 0) q += wrist * 5.8 * w * w;
    }
    const gx = ex - Ax, gy = ey - Ay, gz = ez - Az,
      u = sat((gx * bx + gy * by + gz * bz) * bb),
      hx = gx - bx * u, hy = gy - by * u, hz = gz - bz * u,
      h2 = hx * hx + hy * hy + hz * hz;
    if (h2 < room * room) q += 60 * (1 - sqrt(h2) / room) ** 2;
    if (ey > top) q += 12 * ((ey - top) * i1) ** 2;
    ELBOWP[i] = q;
    if (q < best) {
      best = q;
      at = i;
    }
  }
  if (at === 0 || at === ELBOWS - 1) return (at - 3) * ELBOW1;
  // between the three nearest, where it is cheapest
  const l = ELBOWP[at - 1], r = ELBOWP[at + 1];
  return (at - 3 + (l - r) / (2 * (l - 2 * best + r) + 1e-6)) * ELBOW1;
}
// v without the part of it that lies along the unit vector n, made a unit again; other: what to use if nothing is left
const across = (v, n, other) => {
  const k = v[0] * n[0] + v[1] * n[1] + v[2] * n[2],
    x = v[0] - n[0] * k, y = v[1] - n[1] * k, z = v[2] - n[2] * k,
    l = sqrt(x * x + y * y + z * z);
  return l > 0.02 ? [x / l, y / l, z / l] : other;
};
// the unit vector v, square to the unit axis n, turned about it
const roll = (v, n, a) => {
  const c = cos(a), s = sin(a);
  return [
    v[0] * c + (n[1] * v[2] - n[2] * v[1]) * s,
    v[1] * c + (n[2] * v[0] - n[0] * v[2]) * s,
    v[2] * c + (n[0] * v[1] - n[1] * v[0]) * s,
  ];
};
// from one direction to another by the arc between them: along the straight line, two that are nearly opposite snap over half-way
function swing(a, b, k) {
  return qrot(qslerp(Q(), qfromTo(a, b), k), a);
}
// S: shoulder; G: where the middle of the fist belongs; dir: which way the shaft in it points; pole: where the pose would have the elbow.
// loose: 1 for a fist that only has something hanging from it, and may turn as it likes. Returns where the fist really got to
function reachGrip(body, s, G, S, dir, pole, dt, loose = 0) {
  const rig = body.arms[s],
    ua = s ? 11 : 7,
    fa = ua + 1,
    { ua: l1, fa: l2 } = body.len,
    near = l1 * 0.68,
    yaw = body.yaw,
    was = rig.was || (rig.was = { d: null, r: null, p: null, turn: 0, share: 0 }),
    fresh = !was.d || !(dt < 0.2),
    side = s ? -1 : 1,
    of = rig.offset;
  // where fist and elbow were a moment ago, carried along by the body, and by the shaft
  const d0 = fresh ? null : rotY(was.d, yaw),
    r1 = fresh ? null : rotY(was.r, yaw),
    p0 = fresh ? null : rotY(was.p, yaw),
    carry = d => (fresh ? across(vsub(G, S), d, across(pole, d, [0, 1, 0])) : across(qrot(qfromTo(d0, d), r1), d, r1));
  let d = dir,
    r0 = carry(d),
    p = p0,
    q,
    r = r0;
  // no elbow folds so far that the fist comes to the shoulder: it goes round
  const h = hypot(of[0], of[1]),
    room = near + h * 0.7,
    reach = vdist(G, S);
  if (reach < room) G = vmad(S, reach > 0.01 ? vsub(G, S) : dirY(yaw), (room * (0.8 + (0.2 * reach * reach) / (room * room))) / max(reach, 0.01));
  let W = [G[0] - r0[0] * h, G[1] - r0[1] * h, G[2] - r0[2] * h];
  // twice round is enough, unless the hand is up against the shoulder, where a little way is a long way round
  for (let it = 0, more = true; more; it++) {
    let nx = W[0] - S[0], ny = W[1] - S[1], nz = W[2] - S[2],
      L = sqrt(nx * nx + ny * ny + nz * nz) || 1e-6;
    const n = [nx / L, ny / L, nz / L];
    L = clamp(L, abs(l1 - l2) + 0.02, (l1 + l2) * 0.9985);
    const along = (l1 * l1 - l2 * l2 + L * L) / (2 * L),
      off = sqrt(max(0, l1 * l1 - along * along));
    W = vmad(S, n, L);
    if (it === 0) {
      const a = across(pole, n, p0 ? across(p0, n, [0, 1, 0]) : across([0, -1, 0], n, [0, 0, -1])),
        m = vcross(n, a);
      let now = 0;
      if (p0) now = atan2(vdot(p0, m), vdot(p0, a));
      const to = elbowFor(body.P, S, W, l1, l2, n, along, off, a, m, d, clamp(now, -1.3, 1.3), 1 - loose, rig.fused ? 0 : 1 - loose);
      p = roll(a, n, fresh ? to : now + clamp(wrapA(to - now) * (1 - exp(-16 * dt)), -17 * dt, 17 * dt));
    } else p = across(p, n, p);
    // along the forearm
    const f = [
      (n[0] * (L - along) - p[0] * off) / l2,
      (n[1] * (L - along) - p[1] * off) / l2,
      (n[2] * (L - along) - p[2] * off) / l2,
    ];
    if (loose > 0) {
      // a lantern does not mind how it is held: thumb forward when the arm hangs, palm down when it is held out, and never further round than a forearm goes
      const fw = dirY(yaw),
        e = side * max(0, vdot(f, fw)),
        k = smooth(0.25, 0.8, abs(vdot(f, dir))) * loose,
        z = across([-p[0], -p[1], -p[2]], f, fw),
        y = vcross(z, f);
      let w = across(fw, f, fw);
      w = vnorm([w[0] - f[2] * e, w[1], w[2] + f[0] * e]);
      w = vnorm(vlerp(dir, w, k));
      const l = vdot(w, f),
        c = lerp(l, clamp(l, -0.45, 0.45), loose),
        g = atan2(vdot(w, y), vdot(w, z)),
        g1 = lerp(g, clamp(g, -1.35, 1.35), loose),
        x = sqrt(1 - c * c),
        zk = cos(g1) * x, yk = sin(g1) * x,
        to = [f[0] * c + z[0] * zk + y[0] * yk, f[1] * c + z[1] * zk + y[1] * yk, f[2] * c + z[2] * zk + y[2] * yk];
      if (fresh) d = to;
      else {
        const t = acos(clamp(vdot(d0, to), -1, 1)),
          go = max(1 - loose, min(1 - exp(-18 * dt), (16 * dt) / max(t, 1e-4)));
        d = t > 1e-3 && go < 1 ? qrot(qslerp(Q(), qfromTo(d0, to), go), d0) : to;
      }
      r0 = carry(d);
    }
    // the hand comes straight off the forearm, as nearly as the shaft allows
    const lean = clamp(vdot(f, d), -1, 1);
    r = r0;
    if (abs(lean) < 0.995) {
      const to = across(f, d, r0);
      if (fresh) r = to;
      else {
        const x = r0[0] * to[0] + r0[1] * to[1] + r0[2] * to[2],
          y = d[0] * (r0[1] * to[2] - r0[2] * to[1]) + d[1] * (r0[2] * to[0] - r0[0] * to[2]) + d[2] * (r0[0] * to[1] - r0[1] * to[0]);
        r = roll(r0, d, clamp(atan2(y, x) * (1 - exp(-26 * dt)), -24 * dt, 24 * dt));
      }
    }
    const k = rig.fused ? 0 : slant(PI / 2 - acos(lean)),
      c = cos(k), z = sin(k);
    let a = [r[0] * c + d[0] * z, r[1] * c + d[1] * z, r[2] * c + d[2] * z];
    // coming round the shaft, the fist opens for an instant sooner than the wrist breaks
    const x = acos(clamp(vdot(a, f), -1, 1));
    if (x > 0.9 && !rig.fused) a = qrot(qslerp(Q(), qfromTo(a, f), 1 - (0.9 + (0.4 * (x - 0.9)) / (1.1 + x)) / x), a);
    const t = across(d, a, vnorm(vcross(a, p)));
    q = qmul(qbasis(a, vcross(t, a), t), rig.inverse);
    const to = vsub(G, qrot(q, of));
    more = it < 1 || (it < 6 && vdist(to, W) > l1 * 0.08 && vdist(to, S) < l1 + l2);
    W = to;
  }
  W = limbIK(body, S, W, l1, l2, p, rig, ua, fa);
  // half of what the hand turns, the forearm turns with it
  const o = qmul(qconj(body.R[fa]), q),
    b = rig.b,
    tw = 2 * atan2(o[0] * b[0] + o[1] * b[1] + o[2] * b[2], o[3]);
  let turn = fresh ? wrapA(tw) : was.turn + wrapA(tw - was.turn);
  if (abs(turn) > 3.6) turn = wrapA(turn);
  const half = clamp(turn * 0.5, -1.1, 1.1),
    share = fresh ? half : was.share + clamp((half - was.share) * (1 - exp(-22 * dt)), -14 * dt, 14 * dt);
  body.R[fa] = qmul(body.R[fa], qaxis(b[0], b[1], b[2], share));
  was.d = rotY(d, -yaw);
  was.r = rotY(r, -yaw);
  was.p = rotY(p, -yaw);
  was.turn = turn;
  was.share = share;
  body.P[ua + 2] = W;
  body.R[ua + 2] = q;
  return vadd(W, qrot(q, of));
}
class Humanoid {
  // o.shape: proportions, see above; o.held: what is in the right hand is a thing by itself, not part of the sculpture
  constructor(bones, o = {}) {
    this.bind = bones; // as modelled
    this.S = null;
    if (o.shape) {
      const w = proportion(bones, o.shape);
      this.S = w.S;
      bones = w.bones;
    }
    this.b = bones;
    this.n = bones.length;
    this.P = bones.map(b => [b[0], b[1], b[2]]);
    this.R = bones.map(() => Q());
    this.pos = [0, 0, 0];
    this.yaw = 0;
    this.o = o;
    this.scale = o.scale || 1;
    this.gripR = this.rest(13, o.gripR || [-0.632, 0.995, 0.03]);
    this.gripL = this.rest(9, o.gripL || [0.632, 0.995, 0.03]);
    const J = i => [bones[i][0], bones[i][1], bones[i][2]],
      d = (a, b) => vsub(J(b), J(a));
    this.len = { ua: vlen(d(7, 8)), fa: vlen(d(8, 9)), th: vlen(d(14, 15)), sh: vlen(d(15, 16)) };
    this.hipH = bones[1][1];
    const arm = (u, f, h) => {
      const a = vnorm(d(u, f)),
        b = vnorm(d(f, h)),
        n = vnorm(vcross(a, [0, 0, 1]));
      return {
        a,
        b,
        qa: qconj(qbasis(a, n, vcross(a, n))),
        qb: qconj(qbasis(b, vnorm(vsub(n, vmul(b, vdot(n, b)))), vcross(b, vnorm(vsub(n, vmul(b, vdot(n, b))))))),
      };
    };
    const leg = (u, f, h) => {
      const a = vnorm(d(u, f)),
        b = vnorm(d(f, h)),
        n = vnorm(vcross(a, [0, 0, -1])),
        nb = vnorm(vsub(n, vmul(b, vdot(n, b))));
      return { a, b, qa: qconj(qbasis(a, n, vcross(a, n))), qb: qconj(qbasis(b, nb, vcross(b, nb))) };
    };
    this.arms = [arm(7, 8, 9), arm(11, 12, 13)];
    this.arms[1].fused = !o.held;
    bindGrip(this.arms[0], bones[9], this.gripL);
    bindGrip(this.arms[1], bones[13], this.gripR);
    this.legs = [leg(14, 15, 16), leg(18, 19, 20)];
    this.edge = [0, 1, 0];
    this.swordQ = Q();
    this.swordP = [0, 0, 0];
    this.lampP = [0, 0, 0];
    this.foot = [
      { lock: null, off: [0, 0, 0] },
      { lock: null, off: [0, 0, 0] },
    ];
    this.ground = o.ground || ((x, z) => 0);
    this.react = { q: Q(), p: [0, 0, 0] };
    this.look = null;
    this.lookW = 0;
    this.lookYaw = 0;
    this.lookPit = 0;
  }
  bind(i) {
    return this.b[i];
  }
  toW(p) {
    const s = sin(this.yaw),
      c = cos(this.yaw);
    return [this.pos[0] + c * p[0] + s * p[2], this.pos[1] + p[1], this.pos[2] - s * p[0] + c * p[2]];
  }
  // The Hermit also borrows this method for its walking legs.
  ik(S, W, l1, l2, pole, rig, iu, il) {
    return limbIK(this, S, W, l1, l2, pole, rig, iu, il);
  }
  solve(p, dt) {
    const g = GROUPS,
      at = (k, i = 0) => p[g[k].o + i],
      qy = qaxis(0, 1, 0, this.yaw),
      J = this.b,
      P = this.P,
      Rr = this.R,
      H = this.hipH;
    const air = clamp(at('air'), 0, 1),
      bp = at('body');
    // body frame: pitch the whole figure about its centre (rolls, falls)
    const C0 = [0, H, 0],
      cy = H - at('cy'),
      qb = qaxis(1, 0, 0, bp),
      body = v => {
        const r = abs(bp) > 1e-4 ? qrot(qb, vsub(v, C0)) : vsub(v, C0);
        return this.toW([r[0], r[1] + cy, r[2]]);
      },
      qB = qmul(qy, qb);
    const rq = this.react.q,
      rp = this.react.p,
      qA = qmul(rq, qB);
    let gl_ = 0;
    const F = [],
      X = this.ext && air < 0.02 && abs(bp) < 0.02 ? this.ext : null;
    // feet first, so the pelvis can settle onto uneven ground
    for (let s = 0; s < 2; s++) {
      const k = s ? 'rf' : 'lf',
        sx = s ? -1 : 1,
        f = this.foot[s];
      if (X) {
        // feet placed by somebody else (creatures use Steps): world places, already on the ground
        const e = X[s];
        f.lock = null;
        f.off = [0, 0, 0];
        gl_ += (e.p[1] - this.pos[1]) * 0.5;
        F.push({ w: [e.p[0], e.p[1] + e.up, e.p[2]], gy: e.p[1], lift: e.up, yaw: e.yaw - this.yaw, pit: e.pit });
        continue;
      }
      const loc = [at(k, 0), at(k, 1), at(k, 2)];
      let w = this.toW(loc);
      const planted = loc[1] < 0.012 && air < 0.02 && abs(bp) < 0.02;
      if (planted) {
        if (!f.lock) f.lock = [w[0] + f.off[0], 0, w[2] + f.off[2]];
        const ex = f.lock[0] - w[0],
          ez = f.lock[2] - w[2],
          e = hypot(ex, ez),
          M = this.o.slack || 0.2;
        if (e > M * 2.6) {
          f.lock = null;
          f.off = [0, 0, 0];
        } else {
          if (e > M) {
            f.lock[0] = w[0] + (ex / e) * M;
            f.lock[2] = w[2] + (ez / e) * M;
          }
          f.off = [f.lock[0] - w[0], 0, f.lock[2] - w[2]];
        }
      } else {
        f.lock = null;
        const k2 = exp(-15 * dt);
        f.off[0] *= k2;
        f.off[2] *= k2;
      }
      w[0] += f.off[0];
      w[2] += f.off[2];
      const gy = this.ground(w[0], w[2]);
      w[1] = gy + loc[1];
      gl_ += (gy - this.pos[1]) * 0.5;
      if (air > 0) w = vlerp(w, body(loc), air);
      F.push({ w, gy, lift: loc[1], yaw: at(k + 'R', 0), pit: at(k + 'R', 1) });
    }
    const hip = [at('hip', 0), H + at('hip', 1) + clamp(gl_, -0.25, 0.25) * (1 - air), at('hip', 2)];
    P[1] = vadd(body(hip), rp);
    Rr[1] = qmul(rq, qmul(qB, qeuler(at('hipR', 0), at('hipR', 1), at('hipR', 2))));
    P[0] = this.pos.slice();
    Rr[0] = qy;
    const fk = (i, par, q) => {
      P[i] = boneRide(P, Rr, J, par, i);
      Rr[i] = q;
    };
    const sp = [at('ch', 0), at('ch', 1), at('ch', 2)];
    fk(2, 1, qmul(Rr[1], qeuler(sp[0] * 0.42, sp[1] * 0.42, sp[2] * 0.42)));
    fk(3, 2, qmul(Rr[2], qeuler(sp[0] * 0.58, sp[1] * 0.58, sp[2] * 0.58)));
    // head: authored pose plus a smoothed look-at
    let ly = 0,
      lp = 0;
    if (this.look) {
      const hp = boneRide(P, Rr, J, 3, 5),
        dl = vsub(this.look, hp),
        l = qrot(qconj(Rr[3]), dl);
      ly = clamp(atan2(l[0], l[2]), -1.15, 1.15);
      lp = clamp(-atan2(l[1], hypot(l[0], l[2])), -0.6, 0.6);
      if (abs(atan2(l[0], l[2])) > 2.2) ly = lp = 0;
    }
    this.lookYaw = damp(this.lookYaw, ly * this.lookW, 7, dt);
    this.lookPit = damp(this.lookPit, lp * this.lookW, 7, dt);
    const hq = qeuler((at('hd', 0) + this.lookPit) * 0.5, (at('hd', 1) + this.lookYaw) * 0.5, at('hd', 2) * 0.5);
    fk(4, 3, qmul(Rr[3], hq));
    fk(5, 4, qmul(Rr[4], hq));
    // arms: targets ride on the chest position but keep the character's heading, so blade arcs stay exactly as authored
    const chN = body([0, J[3][1], 0]),
      chD = vsub(P[3], chN);
    for (let s = 0; s < 2; s++) {
      const R_ = s === 1,
        k = R_ ? 'rh' : 'lh',
        cl = R_ ? 10 : 6,
        ua = cl + 1,
        rig = this.arms[s],
        sx = R_ ? -1 : 1;
      let G = body([at(k, 0), J[3][1] + at(k, 1), at(k, 2)]);
      G = vadd(G, vmul(chD, 0.85));
      if (rq[3] < 0.99999) G = vadd(P[1], qrot(rq, vsub(G, P[1])));
      const an = R_ ? 'sw' : 'la',
        ay = at(an, 0),
        ap = at(an, 1);
      let dir = [sin(ay) * cos(ap), sin(ap), cos(ay) * cos(ap)];
      dir = qrot(qA, dir);
      // shoulder rises and rolls toward where the hand goes
      const S0 = boneRide(P, Rr, J, 3, ua),
        aim = vnorm(vsub(G, S0)),
        bindA = qrot(Rr[3], rig.a),
        qs = qslerp(Q(), qfromTo(bindA, aim), 0.24);
      P[cl] = boneRide(P, Rr, J, 3, cl);
      Rr[cl] = qmul(qs, Rr[3]);
      const S = boneRide(P, Rr, J, cl, ua);
      const el = at(R_ ? 're' : 'le');
      let pole = [sx * (0.55 + 0.5 * sin(el)), -0.75 * cos(el), -0.62 + 0.3 * sin(el)];
      pole = qrot(qA, pole);
      const Ga = reachGrip(this, s, G, S, dir, pole, dt);
      if (R_) {
        // blade: edge turns into the direction of travel
        const od = this._pd || dir,
          v = vsub(dir, od);
        this._pd = dir;
        let e = vsub(v, vmul(dir, vdot(v, dir)));
        const sp_ = vlen(e) / max(dt, 1e-3);
        let e0 = this.edge;
        if (sp_ > 0.4) {
          e = vnorm(e);
          if (vdot(e, e0) < 0) e = vmul(e, -1);
          e0 = vlerp(e0, e, 1 - exp(-min(sp_ * 3, 30) * dt));
        } else {
          let u = [0, 1, 0];
          if (abs(dir[1]) > 0.9) u = qrot(qy, [1, 0, 0]);
          if (vdot(u, e0) < 0) u = vmul(u, -1);
          e0 = vlerp(e0, u, 1 - exp(-2.5 * dt));
        }
        e0 = vsub(e0, vmul(dir, vdot(e0, dir)));
        this.edge = vnorm(e0);
        this.swordQ = qlookZ(dir, this.edge);
        this.swordP = Ga;
        this.swordD = dir;
      } else {
        this.lampP = Ga;
        this.lampD = dir;
      }
    }
    // legs
    for (let s = 0; s < 2; s++) {
      const th = s ? 18 : 14,
        sh = th + 1,
        ft = th + 2,
        to = th + 3,
        f = F[s],
        sx = s ? -1 : 1;
      const fq0 = qaxis(0, 1, 0, this.yaw + f.yaw),
        pq = qaxis(1, 0, 0, f.pit);
      let fq = qmul(fq0, pq);
      if (air > 0) fq = qslerp(fq, qmul(qmul(qB, qaxis(0, 1, 0, f.yaw)), pq), air);
      // pivot heel-lift about the ball of the foot
      const ball = [J[to][0], 0, J[to][2]],
        ank = J[ft];
      const cx = [J[ft][0], 0, J[ft][2]];
      const bw = vadd(f.w, qrot(fq0, vsub(ball, cx)));
      let A = f.pit > 0 ? vadd(bw, qrot(fq, vsub(ank, ball))) : vadd(f.w, qrot(fq, [0, ank[1], 0]));
      if (air > 0) A = vlerp(A, f.w, air);
      const T = boneRide(P, Rr, J, 1, th);
      let pole = qrot(fq0, [sx * 0.16, 0.12, 1]);
      if (air > 0) pole = vlerp(pole, qrot(qB, [sx * 0.3, 0.1, 1]), air);
      A = this.ik(T, A, this.len.th, this.len.sh, pole, this.legs[s], th, sh);
      P[ft] = A;
      Rr[ft] = fq;
      P[to] = vadd(A, qrot(fq, vsub(J[to], J[ft])));
      Rr[to] = f.pit > 0 ? qmul(fq0, qaxis(1, 0, 0, f.pit * 0.15)) : fq;
      f.a = A;
    }
    this.feet = F;
  }
  upload(row) {
    if (this.S) for (let i = 0; i < this.n; i++) setBoneShaped(row, i, this.R[i], this.P[i], this.bind[i], this.S);
    else for (let i = 0; i < this.n; i++) R.setBone(row, i, this.R[i], this.P[i], this.b[i]);
  }
  // world position of a point of the model (as it was sculpted) riding on bone i
  attach(i, p) {
    // asked for every hanging bone, pin and collider of every figure in every frame: one list (the answer) instead of four, the same sums
    const b = this.bind[i],
      S = this.S,
      P = this.P[i],
      q = this.R[i],
      x = q[0],
      y = q[1],
      z = q[2],
      w = q[3];
    let v0 = p[0] - b[0],
      v1 = p[1] - b[1],
      v2 = p[2] - b[2];
    if (S) {
      const o = i * 6,
        s0 = S[o] * v0 + S[o + 1] * v1 + S[o + 2] * v2,
        s1 = S[o + 1] * v0 + S[o + 3] * v1 + S[o + 4] * v2,
        s2 = S[o + 2] * v0 + S[o + 4] * v1 + S[o + 5] * v2;
      v0 = s0;
      v1 = s1;
      v2 = s2;
    }
    const tx = 2 * (y * v2 - z * v1),
      ty = 2 * (z * v0 - x * v2),
      tz = 2 * (x * v1 - y * v0);
    return [P[0] + (v0 + w * tx + y * tz - z * ty), P[1] + (v1 + w * ty + z * tx - x * tz), P[2] + (v2 + w * tz + x * ty - y * tx)];
  }
  // where a point of the model on bone i is in this figure's own rest pose
  rest(i, p) {
    return this.S ? vadd(this.b[i], symTo(this.S, i, vsub(p, this.bind[i]))) : p.slice();
  }
}
// R.setBone for bones that are also stretched
function setBoneShaped(row, i, q, p, b, S) {
  R.setBone(row, i, q, p, b);
  const o = (row * MAXB + i) * 12,
    s = i * 6,
    B = R.bones,
    a = S[s],
    c = S[s + 1],
    d = S[s + 2],
    e = S[s + 3],
    f = S[s + 4],
    g = S[s + 5];
  for (let r = 0; r < 12; r += 4) {
    const x = B[o + r],
      y = B[o + r + 1],
      z = B[o + r + 2],
      X = x * a + y * c + z * d,
      Y = x * c + y * e + z * f,
      Z = x * d + y * f + z * g;
    B[o + r] = X;
    B[o + r + 1] = Y;
    B[o + r + 2] = Z;
    B[o + r + 3] = p[r >> 2] - (X * b[0] + Y * b[1] + Z * b[2]);
  }
}
// ───────── locomotion: feet follow the real ground speed so they never slide
function locomotion(out, st, phase, vx, vz, o) {
  const s = hypot(vx, vz),
    G = GROUPS,
    W = smooth(0.05, 0.5, s);
  out.set(st);
  if (W <= 0) return out;
  const L = strideLen(s, o),
    duty = lerp(0.62, o.dutyRun || 0.38, smooth(1.8, 4.6, s)),
    A = L * duty * 0.5,
    run = smooth(2.2, 4.6, s),
    dx = vx / (s || 1),
    dz = vz / (s || 1),
    back = dz < -0.3 ? 1 : 0;
  const lift = lerp(0.075, 0.2, run) * (o.lift || 1),
    wd = lerp(o.width || 0.125, 0.085, run);
  for (let f = 0; f < 2; f++) {
    const ph = (phase + (f ? 0.5 : 0)) % 1,
      k = f ? 'rf' : 'lf',
      sx = f ? -1 : 1;
    let a, y, pit;
    if (ph < duty) {
      const u = ph / duty;
      a = lerp(A, -A, u);
      y = 0;
      pit = u > 0.62 ? pow((u - 0.62) / 0.38, 1.5) * lerp(0.55, 0.85, run) : u < 0.14 ? (-(0.14 - u) / 0.14) * 0.22 : 0;
      if (back) pit = u < 0.3 ? (0.3 - u) * 1.6 : 0;
    } else {
      const u = (ph - duty) / (1 - duty),
        e = u * u * (3 - 2 * u) * 0.62 + u * 0.38;
      a = lerp(-A, A, e);
      y = lift * pow(sin(PI * pow(u, 0.82)), 1.15) + 0.013;
      pit = lerp(lerp(0.55, 1.15, run), -0.22, smooth(0, 0.8, u));
      if (back) pit = lerp(-0.1, 0.5, u);
    }
    const O = G[k].o;
    out[O] = lerp(st[O], sx * wd + dx * a, W);
    out[O + 1] = y * W;
    out[O + 2] = lerp(st[O + 2], dz * a + run * 0.02, W);
    const r = G[k + 'R'].o;
    out[r] = lerp(st[r], sx * 0.1 + clamp(dx * dz, -1, 1) * 0.35 * (1 - back), W);
    out[r + 1] = pit * W;
  }
  const c2 = cos(phase * 2 * TAU),
    s1 = sin(phase * TAU),
    c1 = cos(phase * TAU),
    hp = G.hip.o,
    hr = G.hipR.o,
    ch = G.ch.o,
    hd = G.hd.o;
  out[hp] += -s1 * lerp(0.022, 0.012, run) * W;
  out[hp + 1] += (lerp(-0.028, -0.045, run) + lerp(-0.016, 0.03, run) * cos((phase - duty * 0.5) * 2 * TAU) * -1) * W;
  out[hp + 2] += run * 0.03 * W;
  const lean = lerp(0.05, o.leanRun || 0.2, run) * dz,
    side = lerp(0.03, 0.1, run) * dx;
  out[hr] += lean * 0.55 * W;
  out[hr + 1] += (c1 * lerp(0.1, 0.17, run) + dx * 0.3 * (1 - run * 0.3)) * W;
  out[hr + 2] += (-s1 * lerp(0.045, 0.03, run) - side) * W;
  out[ch] += (lean * 0.75 + 0.03 * c2 * run) * W;
  out[ch + 1] += (-c1 * lerp(0.16, 0.3, run) - dx * 0.3) * W;
  out[ch + 2] += (s1 * 0.035 - side * 0.3) * W;
  out[hd] -= lean * 1.0 * W;
  out[hd + 1] += c1 * lerp(0.05, 0.1, run) * W;
  const rh = G.rh.o,
    lh = G.lh.o,
    sw = lerp(0.035, 0.1, run);
  out[rh + 2] += -c1 * sw * W;
  out[rh + 1] += (abs(c1) * 0.02 + 0.025 * c2 * run) * W;
  out[lh + 2] += c1 * sw * 0.7 * W;
  out[lh + 1] += 0.022 * c2 * run * W;
  out[G.sw.o + 1] += (c2 * 0.05 * run + s1 * 0.03) * W;
  return out;
}
const strideLen = (s, o) => (s < 1.8 ? lerp(0.9, 1.5, smooth(0.3, 1.8, s)) : lerp(1.5, o.strideRun || 3.0, smooth(1.8, 5.2, s))) * (o.stride || 1);
// ───────────────────────── cloth: verlet sheet with body colliders, drawn as a refined mesh ─────────────────────────
// The solver's inner loops stand alone and stay small: WebKit only compiles them well that way, and the cape is the busiest code in the game.
function clothMove(p, q, n0, n, NX, ny, dr, wx, wz, g, h2, t) {
  for (let i = n0; i < n; i++) {
    const k = i * 3,
      r = floor(i / NX) / ny,
      x = p[k],
      y = p[k + 1],
      z = p[k + 2],
      vx = (x - q[k]) * dr,
      vy = (y - q[k + 1]) * dr,
      vz = (z - q[k + 2]) * dr,
      gu = n1(t * 1.1 + x * 1.3 + y * 0.9 + i * 0.02);
    q[k] = x;
    q[k + 1] = y;
    q[k + 2] = z;
    p[k] = x + vx + (wx + gu * 0.8) * r * h2 * 3.2;
    p[k + 1] = y + vy + (g + gu * 1.2 * r) * h2;
    p[k + 2] = z + vz + (wz + gu * 0.6) * r * h2 * 3.2;
  }
}
function clothSolve(p, a, b, l, w, u, m) {
  // w, u: how far each end of a thread may move (0 when pinned)
  for (let c = 0; c < m; c++) {
    const i = a[c],
      j = b[c],
      ix = p[i], iy = p[i + 1], iz = p[i + 2],
      jx = p[j], jy = p[j + 1], jz = p[j + 2],
      dx = jx - ix, dy = jy - iy, dz = jz - iz,
      d = sqrt(dx * dx + dy * dy + dz * dz) + 1e-9,
      f = (d - l[c]) / d,
      fi = f * w[c],
      fj = f * u[c];
    p[i] = ix + dx * fi;
    p[i + 1] = iy + dy * fi;
    p[i + 2] = iz + dz * fi;
    p[j] = jx - dx * fj;
    p[j + 1] = jy - dy * fj;
    p[j + 2] = jz - dz * fj;
  }
}
// Threads that share no point do not care which of them is pulled first, so the list may be dealt out in rounds: a thread waits only for the
// earlier threads at its own two points. The numbers come out the same to the last bit, and a processor can then work on several threads at
// once instead of waiting for each one's square root before it may start the next.
function clothOrder(c) {
  const { a, b, l, wa, wb } = c,
    m = a.length,
    round = new Int32Array(m),
    last = new Map();
  for (let i = 0; i < m; i++) {
    const r = max(last.get(a[i]) || 0, last.get(b[i]) || 0) + 1;
    round[i] = r;
    last.set(a[i], r);
    last.set(b[i], r);
  }
  const to = Array.from(round, (_, i) => i).sort((x, y) => round[x] - round[y] || x - y);
  for (const k of ['a', 'b', 'l', 'wa', 'wb']) {
    const from = c[k].slice();
    for (let i = 0; i < m; i++) c[k][i] = from[to[i]];
  }
}
function clothPush(p, q, n0, n, C, nc) {
  // keep the cloth outside the body's capsules
  for (let c = 0; c < nc; c++) {
    const o = c * 8,
      ax = C[o],
      ay = C[o + 1],
      az = C[o + 2],
      bx = C[o + 3],
      by = C[o + 4],
      bz = C[o + 5],
      r = C[o + 6],
      il = C[o + 7],
      r2 = r * r,
      low = min(0, by) - r, high = max(0, by) + r;
    for (let k = n0 * 3, e = n * 3; k < e; k += 3) {
      // A shoulder cannot touch the hem, or an ankle the collar.
      const py = p[k + 1] - ay;
      if (py < low || py > high) continue;
      const px = p[k] - ax, pz = p[k + 2] - az;
      let u = (px * bx + py * by + pz * bz) * il;
      u = u < 0 ? 0 : u > 1 ? 1 : u;
      const dx = px - bx * u,
        dy = py - by * u,
        dz = pz - bz * u,
        d2 = dx * dx + dy * dy + dz * dz;
      if (d2 < r2 && d2 > 1e-10) {
        const f = r / sqrt(d2) - 1;
        p[k] += dx * f;
        p[k + 1] += dy * f;
        p[k + 2] += dz * f;
        q[k] += (p[k] - q[k]) * 0.12;
        q[k + 1] += (p[k + 1] - q[k + 1]) * 0.12;
        q[k + 2] += (p[k + 2] - q[k + 2]) * 0.12;
      }
    }
  }
}
function clothFloor(p, q, n0, n, gy) {
  // false when a value has gone bad
  let ok = true;
  for (let k = n0 * 3, e = n * 3; k < e; k += 3) {
    if (p[k + 1] < gy) {
      p[k + 1] = gy;
      q[k] += (p[k] - q[k]) * 0.5;
      q[k + 2] += (p[k + 2] - q[k + 2]) * 0.5;
    }
    if (p[k] !== p[k]) ok = false;
  }
  return ok;
}
// Refine the horizontal curves once per simulated row. Four rows suffice
// for every vertical spline. Keep the intermediates at Number precision so
// the only rounding is still the final vertex write, before the normals.
function clothSpline(a, b, c, d, t) {
  return 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
}
function clothRefine(p, vd, rows, nx, ny, rx, ry, sub) {
  const pitch = rx * 3;
  let source = 0;
  for (let j = 0; j < ry; j++) {
    const v = j / sub, b = min(floor(v), ny - 2), t = v - b,
      first = (max(b - 1, 0) & 3) * pitch,
      second = (b & 3) * pitch,
      third = ((b + 1) & 3) * pitch,
      end = min(b + 2, ny - 1),
      fourth = (end & 3) * pitch;
    for (; source <= end; source++) {
      const base = source * nx * 3;
      let to = (source & 3) * pitch;
      for (let i = 0; i < rx; i++) {
        const u = i / sub, a = min(floor(u), nx - 2), f = u - a,
          k = base + a * 3, left = a ? k - 3 : k, right = a + 2 < nx ? k + 6 : k + 3;
        for (let c = 0; c < 3; c++)
          rows[to++] = clothSpline(p[left + c], p[k + c], p[k + 3 + c], p[right + c], f);
      }
    }
    for (let k = 0, o = j * rx * 11; k < pitch; o += 11)
      for (let c = 0; c < 3; c++, k++)
        vd[o + c] = clothSpline(rows[first + k], rows[second + k], rows[third + k], rows[fourth + k], t);
  }
}
// Shift both time samples by the same fraction of their wearer's motion.
function clothCarry(p, q, from, L, ca, sa, kx, ky, kz) {
  for (let frame = 0; frame < 2; frame++) {
    const A = frame ? q : p;
    for (let i = from * 3; i < A.length; i += 3) {
      const X = A[i] - L[0], Z = A[i + 2] - L[2];
      A[i] = L[0] + ca * X + sa * Z + kx;
      A[i + 1] += ky;
      A[i + 2] = L[2] - sa * X + ca * Z + kz;
    }
  }
}
class Cloth {
  constructor(o) {
    // {nx,ny,w,h, pin(i)->world pos, flare, layer, cl:[w,h,seed,_], colliders()->[[a,b,r]], stiff}
    Object.assign(this, o);
    const n = o.nx * o.ny;
    this.p = new Float32Array(n * 3);
    this.q = new Float32Array(n * 3);
    this.sub = o.sub || 2;
    this.rx = (o.nx - 1) * this.sub + 1;
    this.ry = (o.ny - 1) * this.sub + 1;
    this.pr = o.pr || 1;
    this.pins = new Array(this.pr * o.nx);
    this.C = [];
    const id = (i, j) => j * o.nx + i,
      W = o.wj || (j => (o.w + ((o.flare || 0) * j) / (o.ny - 1)) / (o.nx - 1)),
      hh = o.h / (o.ny - 1);
    this.hh = hh;
    for (let j = 0; j < o.ny; j++)
      for (let i = 0; i < o.nx; i++) {
        if (i + 1 < o.nx) this.C.push([id(i, j), id(i + 1, j), W(j), 1]);
        if (j + 1 < o.ny) this.C.push([id(i, j), id(i, j + 1), hh, 1]);
        if (i + 1 < o.nx && j + 1 < o.ny) {
          const d = hypot(W(j), hh);
          this.C.push([id(i, j), id(i + 1, j + 1), d, 0.35], [id(i + 1, j), id(i, j + 1), d, 0.35]);
        }
        if (i + 2 < o.nx) this.C.push([id(i, j), id(i + 2, j), W(j) * 2, 0.1]);
        if (j + 2 < o.ny) this.C.push([id(i, j), id(i, j + 2), hh * 2, 0.14]);
      }
    {
      const np = o.nx * this.pr,
        C = this.C.filter(c => c[0] >= np || c[1] >= np),
        m = C.length;
      this.a = new Int32Array(m);
      this.b = new Int32Array(m);
      this.l = new Float32Array(m);
      this.wa = new Float32Array(m);
      this.wb = new Float32Array(m);
      C.forEach((c, i) => {
        const wi = c[0] < np ? 0 : 1,
          wj = c[1] < np ? 0 : 1;
        this.a[i] = c[0] * 3;
        this.b[i] = c[1] * 3;
        this.l[i] = c[2];
        this.wa[i] = (c[3] * wi) / (wi + wj);
        this.wb[i] = (c[3] * wj) / (wi + wj);
      });
      this.C = null;
      clothOrder(this);
      this.cb = new Float32Array(8 * 24);
    }
    this.reset();
    this.vd = new Float32Array(this.rx * this.ry * 11);
    this.rows = new Float64Array(4 * this.rx * 3);
    // UVs depend only on the cutting pattern.
    for (let j = 0; j < this.ry; j++)
      for (let i = 0; i < this.rx; i++) {
        const o = (j * this.rx + i) * 11;
        this.vd[o + 9] = i / (this.rx - 1);
        this.vd[o + 10] = 1 - j / (this.ry - 1);
      }
    const ix = [];
    for (let j = 0; j + 1 < this.ry; j++)
      for (let i = 0; i + 1 < this.rx; i++) {
        const a = j * this.rx + i;
        ix.push(a, a + this.rx, a + 1, a + 1, a + this.rx, a + this.rx + 1);
      }
    this.ni = ix.length;
    this.vb = gl.createBuffer();
    this.vao = gl.createVertexArray();
    gl.bindVertexArray(this.vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.vb);
    gl.bufferData(gl.ARRAY_BUFFER, this.vd.byteLength, gl.DYNAMIC_DRAW);
    [
      [0, 3, 0],
      [1, 3, 12],
      [2, 3, 24],
      [3, 2, 36],
    ].forEach(([l, n, o]) => {
      gl.enableVertexAttribArray(l);
      gl.vertexAttribPointer(l, n, gl.FLOAT, false, 44, o);
    });
    const ib = (this.ib = gl.createBuffer());
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(ix), gl.STATIC_DRAW);
    gl.bindVertexArray(null);
  }
  free() {
    gl.deleteVertexArray(this.vao);
    gl.deleteBuffer(this.vb);
    gl.deleteBuffer(this.ib);
    this.vao = this.vb = this.ib = null;
  }
  reset() {
    this.la = null;
    for (let j = 0; j < this.ny; j++)
      for (let i = 0; i < this.nx; i++) {
        const a = this.pin(i, min(j, this.pr - 1)),
          k = (j * this.nx + i) * 3;
        if (j < this.pr) {
          for (let c = 0; c < 3; c++) this.p[k + c] = this.q[k + c] = a[c];
          continue;
        }
        const y = this.anchor ? this.anchor()[3] : 0,
          bk = (this.bk === undefined ? 0.1 : this.bk) * min(1, (j - this.pr + 1) * 0.5) + j * 0.012;
        this.p[k] = this.q[k] = a[0] - sin(y) * bk;
        this.p[k + 1] = this.q[k + 1] = a[1] - (j - this.pr + 1) * this.hh * 0.96;
        this.p[k + 2] = this.q[k + 2] = a[2] - cos(y) * bk;
      }
  }
  packColliders(col, nc) {
    const cb = this.cb;
    for (let c = 0; c < nc; c++) {
      const A = col[c][0],
        B = col[c][1],
        o = c * 8,
        bx = B[0] - A[0],
        by = B[1] - A[1],
        bz = B[2] - A[2];
      cb[o] = A[0];
      cb[o + 1] = A[1];
      cb[o + 2] = A[2];
      cb[o + 3] = bx;
      cb[o + 4] = by;
      cb[o + 5] = bz;
      cb[o + 6] = col[c][2];
      cb[o + 7] = 1 / (bx * bx + by * by + bz * bz + 1e-9);
    }
  }
  step(dt, t, ground) {
    const { p, q, ny } = this,
      NX = this.nx,
      nx = NX * this.pr,
      n = NX * ny,
      N = 2,
      h = min(dt, 0.033) / N,
      G = this.grav || -9,
      dr = exp(-(this.drag || 3.2) * h);
    const col = this.colliders();
    const pins = this.pins;
    for (let j = 0; j < this.pr; j++) for (let i = 0; i < NX; i++) pins[j * NX + i] = this.pin(i, j);
    // most of the wearer's own travel is inherited, so the cloth trails instead of whipping
    const an = this.anchor ? this.anchor() : null;
    if (an) {
      const L = this.la || an;
      const kx = (an[0] - L[0]) * this.inh,
        ky = (an[1] - L[1]) * this.inh,
        kz = (an[2] - L[2]) * this.inh,
        da = wrapA(an[3] - L[3]) * this.inh,
        ca = cos(da),
        sa = sin(da);
      this.la = an;
      if (hypot(kx, kz) < 1) clothCarry(p, q, nx, L, ca, sa, kx, ky, kz);
    }
    // teleport guard
    if (hypot(pins[0][0] - p[0], pins[0][2] - p[2]) > 1.5) {
      this.reset();
      return;
    }
    const cb = this.cb,
      nc = min(24, col.length);
    this.packColliders(col, nc);
    const its = this.it || 4,
      wd = this.wind,
      m = this.a.length;
    for (let s = 0; s < N; s++) {
      clothMove(p, q, nx, n, NX, ny, dr, n1(t * 0.43 + 7) * 0.9 + (wd ? wd[0] : 0), n1(t * 0.37 + 31) * 0.9 + (wd ? wd[2] : 0), G, h * h, t);
      const f = (s + 1) / N;
      for (let i = 0; i < nx; i++) {
        const k = i * 3,
          a = pins[i];
        q[k] = p[k] = lerp(p[k], a[0], f);
        q[k + 1] = p[k + 1] = lerp(p[k + 1], a[1], f);
        q[k + 2] = p[k + 2] = lerp(p[k + 2], a[2], f);
      }
      for (let it = 0; it < its; it++) {
        clothSolve(p, this.a, this.b, this.l, this.wa, this.wb, m);
        if (it >= its - 2) clothPush(p, q, nx, n, cb, nc);
      }
      if (!clothFloor(p, q, nx, n, ground + 0.015)) {
        this.reset();
        return;
      }
    }
  }
  upload() {
    const { p, nx, ny, sub, rx, ry, vd } = this;
    clothRefine(p, vd, this.rows, nx, ny, rx, ry, sub);
    for (let j = 0; j < ry; j++)
      for (let i = 0; i < rx; i++) {
        const o = (j * rx + i) * 11,
          l = (j * rx + max(i - 1, 0)) * 11,
          r = (j * rx + min(i + 1, rx - 1)) * 11,
          u = (max(j - 1, 0) * rx + i) * 11,
          d = (min(j + 1, ry - 1) * rx + i) * 11;
        const tx = vd[r] - vd[l],
          ty = vd[r + 1] - vd[l + 1],
          tz = vd[r + 2] - vd[l + 2],
          bx = vd[d] - vd[u],
          by = vd[d + 1] - vd[u + 1],
          bz = vd[d + 2] - vd[u + 2];
        vd[o + 3] = by * tz - bz * ty;
        vd[o + 4] = bz * tx - bx * tz;
        vd[o + 5] = bx * ty - by * tx;
        vd[o + 6] = tx;
        vd[o + 7] = ty;
        vd[o + 8] = tz;
      }
    gl.bindBuffer(gl.ARRAY_BUFFER, this.vb);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, vd);
  }
  draw() {
    gl.bindVertexArray(this.vao);
    gl.drawElements(gl.TRIANGLES, this.ni, gl.UNSIGNED_SHORT, 0);
  }
}
// ───────────────────────── strands: chains for tentacles, straps, trailing flesh ─────────────────────────
class Strand {
  constructor(n, len, o = {}) {
    this.n = n;
    this.l = len / (n - 1);
    this.p = [];
    this.q = [];
    for (let i = 0; i < n; i++) {
      this.p.push([0, -i * this.l, 0]);
      this.q.push([0, -i * this.l, 0]);
    }
    this.o = o;
    this.fresh = true;
  }
  // root position and direction, plus target curve function(i)->world point the muscles pull toward
  step(dt, root, dir, target, k, ground, grav = -4, drag = 3) {
    const { n, l, p, q } = this;
    if (this.fresh || vdist(root, p[0]) > 3) {
      this.fresh = false;
      for (let i = 0; i < n; i++) {
        p[i] = vmad(root, dir, i * l);
        q[i] = p[i].slice();
      }
    }
    const N = 2,
      h = min(dt, 0.033) / N,
      dr = exp(-drag * h),
      pull = target ? 1 - exp(-k * h) : 0;
    for (let s = 0; s < N; s++) {
      for (let i = 1; i < n; i++) {
        const a = p[i],
          b = q[i],
          vx = (a[0] - b[0]) * dr,
          vy = (a[1] - b[1]) * dr,
          vz = (a[2] - b[2]) * dr;
        vcopy(b, a);
        a[0] += vx;
        a[1] += vy + grav * h * h;
        a[2] += vz;
        if (target) {
          const t = target(i);
          a[0] += (t[0] - a[0]) * pull;
          a[1] += (t[1] - a[1]) * pull;
          a[2] += (t[2] - a[2]) * pull;
        }
      }
      vcopy(p[0], root);
      if (n > 1) {
        const g = vmad(root, dir, l);
        p[1] = vlerp(p[1], g, 0.5);
      }
      for (let it = 0; it < 3; it++)
        for (let i = 1; i < n; i++) {
          const a = p[i - 1],
            b = p[i],
            dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2],
            L = sqrt(dx * dx + dy * dy + dz * dz) || 1e-6,
            f = (L - l) / L;
          if (i === 1) {
            b[0] -= dx * f;
            b[1] -= dy * f;
            b[2] -= dz * f;
          } else {
            a[0] += dx * f * 0.35;
            a[1] += dy * f * 0.35;
            a[2] += dz * f * 0.35;
            b[0] -= dx * f * 0.65;
            b[1] -= dy * f * 0.65;
            b[2] -= dz * f * 0.65;
          }
        }
      vcopy(p[0], root);
      for (let i = 1; i < n; i++) {
        const r = this.o.r ? this.o.r * (1 - i / n) + 0.02 : 0.03;
        if (p[i][1] < ground + r) {
          p[i][1] = ground + r;
          q[i][0] = lerp(q[i][0], p[i][0], 0.15);
          q[i][2] = lerp(q[i][2], p[i][2], 0.15);
        }
      }
    }
  }
  // bone frames along the chain: local +Y runs along the strand (bind pose: straight up from bind root)
  frames(hint, cb) {
    const { n, p } = this;
    let z = hint;
    for (let i = 0; i < n; i++) {
      const d = i + 1 < n ? vsub(p[i + 1], p[i]) : vsub(p[i], p[i - 1]),
        e = i > 0 && i + 1 < n ? vsub(p[i + 1], p[i - 1]) : d,
        qn = qlookY(vnorm(e), z);
      z = qrot(qn, [0, 0, 1]);
      cb(i, qn, p[i]);
    }
  }
}

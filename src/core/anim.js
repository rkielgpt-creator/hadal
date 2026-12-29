// ───────────────────────── animation: control-rig channels, splined clips, IK solve, cloth, strands ─────────────────────────
// The same sums as the plain helpers of math.js, to the bit, written into a list the caller already has (o) instead of a new one: for what is made and thrown away
// many times a frame. o may be one of the things read from. What is kept anywhere must not be made this way: use the plain helper for that.
// Each stores for itself and hands its numbers to no other function: taken into a long function, a call left inside it would put every one of them on the heap.
// (They stand here and not with the plain ones: tests/animation.mjs plays this file against the mathematics of an old release.)
// A list to write into that does not exist: whoever asked gets one of his own, and where it happened is noted once (App.fault). It must not end the descent; the tests want it loud
const missing = () => {
  App.fault('missing list', Error('nothing to write into'));
  return [0, 0, 0, 1];
};
const vset = (o, x, y, z) => {
  if (!o) o = missing();
  o[0] = x;
  o[1] = y;
  o[2] = z;
  return o;
};
const vaddTo = (o, a, b) => {
    const o0 = a[0] + b[0],
      o1 = a[1] + b[1],
      o2 = a[2] + b[2];
    if (!o) o = missing();
    o[0] = o0;
    o[1] = o1;
    o[2] = o2;
    return o;
  },
  vsubTo = (o, a, b) => {
    const o0 = a[0] - b[0],
      o1 = a[1] - b[1],
      o2 = a[2] - b[2];
    if (!o) o = missing();
    o[0] = o0;
    o[1] = o1;
    o[2] = o2;
    return o;
  },
  vmulTo = (o, a, s) => {
    const o0 = a[0] * s,
      o1 = a[1] * s,
      o2 = a[2] * s;
    if (!o) o = missing();
    o[0] = o0;
    o[1] = o1;
    o[2] = o2;
    return o;
  },
  vmadTo = (o, a, b, s) => {
    const o0 = a[0] + b[0] * s,
      o1 = a[1] + b[1] * s,
      o2 = a[2] + b[2] * s;
    if (!o) o = missing();
    o[0] = o0;
    o[1] = o1;
    o[2] = o2;
    return o;
  },
  vlerpTo = (o, a, b, t) => {
    const o0 = a[0] + (b[0] - a[0]) * t,
      o1 = a[1] + (b[1] - a[1]) * t,
      o2 = a[2] + (b[2] - a[2]) * t;
    if (!o) o = missing();
    o[0] = o0;
    o[1] = o1;
    o[2] = o2;
    return o;
  },
  vcrossTo = (o, a, b) => {
    const o0 = a[1] * b[2] - a[2] * b[1],
      o1 = a[2] * b[0] - a[0] * b[2],
      o2 = a[0] * b[1] - a[1] * b[0];
    if (!o) o = missing();
    o[0] = o0;
    o[1] = o1;
    o[2] = o2;
    return o;
  };
const vnormTo = (o, a) => {
  const l = vlen(a);
  if (l > 1e-9) {
    const o0 = a[0] / l,
      o1 = a[1] / l,
      o2 = a[2] / l;
    if (!o) o = missing();
    o[0] = o0;
    o[1] = o1;
    o[2] = o2;
  } else {
    o[0] = 0;
    o[1] = 1;
    o[2] = 0;
  }
  return o;
};
const rotYTo = (o, v, y) => {
  const s = sin(y),
    c = cos(y);
  const o0 = c * v[0] + s * v[2],
    o1 = v[1],
    o2 = -s * v[0] + c * v[2];
  if (!o) o = missing();
  o[0] = o0;
  o[1] = o1;
  o[2] = o2;
  return o;
};
const qset = (o, x, y, z, w) => {
  if (!o) o = missing();
  o[0] = x;
  o[1] = y;
  o[2] = z;
  o[3] = w;
  return o;
};
const qaxisTo = (o, x, y, z, a) => {
  const s = sin(a / 2);
  const o0 = x * s,
    o1 = y * s,
    o2 = z * s,
    o3 = cos(a / 2);
  if (!o) o = missing();
  o[0] = o0;
  o[1] = o1;
  o[2] = o2;
  o[3] = o3;
  return o;
};
const qmulTo = (o, a, b) => {
  const o0 = a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1],
    o1 = a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0],
    o2 = a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3],
    o3 = a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2];
  if (!o) o = missing();
  o[0] = o0;
  o[1] = o1;
  o[2] = o2;
  o[3] = o3;
  return o;
};
// m4trs into a matrix the caller has
const m4trsTo = (m, p, q, s = 1) => {
  const x = q[0],
    y = q[1],
    z = q[2],
    w = q[3];
  m[0] = (1 - 2 * (y * y + z * z)) * s;
  m[1] = 2 * (x * y + w * z) * s;
  m[2] = 2 * (x * z - w * y) * s;
  m[3] = 0;
  m[4] = 2 * (x * y - w * z) * s;
  m[5] = (1 - 2 * (x * x + z * z)) * s;
  m[6] = 2 * (y * z + w * x) * s;
  m[7] = 0;
  m[8] = 2 * (x * z + w * y) * s;
  m[9] = 2 * (y * z - w * x) * s;
  m[10] = (1 - 2 * (x * x + y * y)) * s;
  m[11] = 0;
  m[12] = p[0];
  m[13] = p[1];
  m[14] = p[2];
  m[15] = 1;
  return m;
};
const qconjTo = (o, q) => {
  const o0 = -q[0],
    o1 = -q[1],
    o2 = -q[2],
    o3 = q[3];
  if (!o) o = missing();
  o[0] = o0;
  o[1] = o1;
  o[2] = o2;
  o[3] = o3;
  return o;
};
const qrotTo = (o, q, v) => {
  const x = q[0],
    y = q[1],
    z = q[2],
    w = q[3],
    tx = 2 * (y * v[2] - z * v[1]),
    ty = 2 * (z * v[0] - x * v[2]),
    tz = 2 * (x * v[1] - y * v[0]);
  const o0 = v[0] + w * tx + y * tz - z * ty,
    o1 = v[1] + w * ty + z * tx - x * tz,
    o2 = v[2] + w * tz + x * ty - y * tx;
  if (!o) o = missing();
  o[0] = o0;
  o[1] = o1;
  o[2] = o2;
  return o;
};
const qslerpTo = (o, a, b, t) => {
  let d = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3],
    s = 1;
  if (d < 0) {
    d = -d;
    s = -1;
  }
  let u, v;
  if (d > 0.9995) {
    u = 1 - t;
    v = t * s;
  } else {
    const k = acos(d),
      so = sin(k);
    u = sin((1 - t) * k) / so;
    v = (s * sin(t * k)) / so;
  }
  const x = a[0] * u + b[0] * v,
    y = a[1] * u + b[1] * v,
    z = a[2] * u + b[2] * v,
    w = a[3] * u + b[3] * v,
    l = hyp(x, y, z, w) || 1;
  const o0 = x / l,
    o1 = y / l,
    o2 = z / l,
    o3 = w / l;
  if (!o) o = missing();
  o[0] = o0;
  o[1] = o1;
  o[2] = o2;
  o[3] = o3;
  return o;
};
const qfromToTo = (o, a, b) => {
  const d = vdot(a, b);
  if (d < -0.99999) {
    const x = qfromTo(a, b); // nearly never: opposite ways
    return qset(o, x[0], x[1], x[2], x[3]);
  }
  const x = a[1] * b[2] - a[2] * b[1],
    y = a[2] * b[0] - a[0] * b[2],
    z = a[0] * b[1] - a[1] * b[0],
    w = 1 + d,
    l = hyp(x, y, z, w) || 1;
  const o0 = x / l,
    o1 = y / l,
    o2 = z / l,
    o3 = w / l;
  if (!o) o = missing();
  o[0] = o0;
  o[1] = o1;
  o[2] = o2;
  o[3] = o3;
  return o;
};
const qbasisTo = (o, x, y, z) => {
  const t = x[0] + y[1] + z[2];
  let s;
  if (t > 0) {
    s = sqrt(t + 1) * 2;
    const o0 = (y[2] - z[1]) / s,
      o1 = (z[0] - x[2]) / s,
      o2 = (x[1] - y[0]) / s,
      o3 = s / 4;
    if (!o) o = missing();
    o[0] = o0;
    o[1] = o1;
    o[2] = o2;
    o[3] = o3;
    return o;
  }
  if (x[0] > y[1] && x[0] > z[2]) {
    s = sqrt(1 + x[0] - y[1] - z[2]) * 2;
    const o0 = s / 4,
      o1 = (y[0] + x[1]) / s,
      o2 = (z[0] + x[2]) / s,
      o3 = (y[2] - z[1]) / s;
    if (!o) o = missing();
    o[0] = o0;
    o[1] = o1;
    o[2] = o2;
    o[3] = o3;
    return o;
  }
  if (y[1] > z[2]) {
    s = sqrt(1 + y[1] - x[0] - z[2]) * 2;
    const o0 = (y[0] + x[1]) / s,
      o1 = s / 4,
      o2 = (z[1] + y[2]) / s,
      o3 = (z[0] - x[2]) / s;
    if (!o) o = missing();
    o[0] = o0;
    o[1] = o1;
    o[2] = o2;
    o[3] = o3;
    return o;
  }
  s = sqrt(1 + z[2] - x[0] - y[1]) * 2;
  const o0 = (z[0] + x[2]) / s,
    o1 = (z[1] + y[2]) / s,
    o2 = s / 4,
    o3 = (x[1] - y[0]) / s;
  if (!o) o = missing();
  o[0] = o0;
  o[1] = o1;
  o[2] = o2;
  o[3] = o3;
  return o;
};
const LK_X = [0, 0, 0],
  LK_Y = [0, 0, 0],
  LK_Z = [0, 0, 0];
// the two looks, into o
const qlookYTo = (o, y, z) => {
  let l = sqrt(y[0] * y[0] + y[1] * y[1] + y[2] * y[2]),
    y0 = 0,
    y1 = 1,
    y2 = 0;
  if (l > 1e-9) {
    y0 = y[0] / l;
    y1 = y[1] / l;
    y2 = y[2] / l;
  }
  let x0 = y1 * z[2] - y2 * z[1],
    x1 = y2 * z[0] - y0 * z[2],
    x2 = y0 * z[1] - y1 * z[0];
  if (sqrt(x0 * x0 + x1 * x1 + x2 * x2) < 1e-4) {
    x0 = y1 * 0 - y2 * 0;
    x1 = y2 * 1 - y0 * 0;
    x2 = y0 * 0 - y1 * 1;
  }
  l = sqrt(x0 * x0 + x1 * x1 + x2 * x2);
  if (l > 1e-9) {
    x0 /= l;
    x1 /= l;
    x2 /= l;
  } else {
    x0 = 0;
    x1 = 1;
    x2 = 0;
  }
  LK_X[0] = x0;
  LK_X[1] = x1;
  LK_X[2] = x2;
  LK_Y[0] = y0;
  LK_Y[1] = y1;
  LK_Y[2] = y2;
  LK_Z[0] = x1 * y2 - x2 * y1;
  LK_Z[1] = x2 * y0 - x0 * y2;
  LK_Z[2] = x0 * y1 - x1 * y0;
  return qbasisTo(o, LK_X, LK_Y, LK_Z);
};
const qlookZTo = (o, z, y) => {
  let l = sqrt(z[0] * z[0] + z[1] * z[1] + z[2] * z[2]),
    z0 = 0,
    z1 = 1,
    z2 = 0;
  if (l > 1e-9) {
    z0 = z[0] / l;
    z1 = z[1] / l;
    z2 = z[2] / l;
  }
  let x0 = y[1] * z2 - y[2] * z1,
    x1 = y[2] * z0 - y[0] * z2,
    x2 = y[0] * z1 - y[1] * z0;
  if (sqrt(x0 * x0 + x1 * x1 + x2 * x2) < 1e-4) {
    x0 = 0 * z2 - 0 * z1;
    x1 = 0 * z0 - 1 * z2;
    x2 = 1 * z1 - 0 * z0;
  }
  l = sqrt(x0 * x0 + x1 * x1 + x2 * x2);
  if (l > 1e-9) {
    x0 /= l;
    x1 /= l;
    x2 /= l;
  } else {
    x0 = 0;
    x1 = 1;
    x2 = 0;
  }
  LK_X[0] = x0;
  LK_X[1] = x1;
  LK_X[2] = x2;
  LK_Y[0] = z1 * x2 - z2 * x1;
  LK_Y[1] = z2 * x0 - z0 * x2;
  LK_Y[2] = z0 * x1 - z1 * x0;
  LK_Z[0] = z0;
  LK_Z[1] = z1;
  LK_Z[2] = z2;
  return qbasisTo(o, LK_X, LK_Y, LK_Z);
};
// yaw * pitch * roll, as qeuler
const qeulerTo = (o, p, y, r) => {
  const sy = sin(y / 2),
    sp = sin(p / 2),
    sr = sin(r / 2),
    a0 = 0 * sy,
    a1 = 1 * sy,
    a2 = 0 * sy,
    a3 = cos(y / 2),
    b0 = 1 * sp,
    b1 = 0 * sp,
    b2 = 0 * sp,
    b3 = cos(p / 2),
    c0 = a3 * b0 + a0 * b3 + a1 * b2 - a2 * b1,
    c1 = a3 * b1 - a0 * b2 + a1 * b3 + a2 * b0,
    c2 = a3 * b2 + a0 * b1 - a1 * b0 + a2 * b3,
    c3 = a3 * b3 - a0 * b0 - a1 * b1 - a2 * b2,
    d0 = 0 * sr,
    d1 = 0 * sr,
    d2 = 1 * sr,
    d3 = cos(r / 2);
  const o0 = c3 * d0 + c0 * d3 + c1 * d2 - c2 * d1,
    o1 = c3 * d1 - c0 * d2 + c1 * d3 + c2 * d0,
    o2 = c3 * d2 + c0 * d1 - c1 * d0 + c2 * d3,
    o3 = c3 * d3 - c0 * d0 - c1 * d1 - c2 * d2;
  if (!o) o = missing();
  o[0] = o0;
  o[1] = o1;
  o[2] = o2;
  o[3] = o3;
  return o;
};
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
  // and how far to its left: side:[[t,x],...]
  sideAt(t) {
    return this.along(this.side, t);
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
// the same into o, for a place that is only looked at and not kept
function boneRideTo(o, P, Rr, J, par, i) {
  const a = J[i],
    b = J[par],
    c = P[par],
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
  const o0 = c[0] + (v0 + w * tx + y * tz - z * ty),
    o1 = c[1] + (v1 + w * ty + z * tx - x * tz),
    o2 = c[2] + (v2 + w * tz + x * ty - y * tx);
  if (!o) o = missing();
  o[0] = o0;
  o[1] = o1;
  o[2] = o2;
  return o;
}
// the same for any point p, as it was modelled, on a bone modelled at b that now is at P and turned to q
function boneAt(o, P, q, p, b) {
  const x = q[0],
    y = q[1],
    z = q[2],
    w = q[3],
    v0 = p[0] - b[0],
    v1 = p[1] - b[1],
    v2 = p[2] - b[2],
    tx = 2 * (y * v2 - z * v1),
    ty = 2 * (z * v0 - x * v2),
    tz = 2 * (x * v1 - y * v0),
    o0 = P[0] + (v0 + w * tx + y * tz - z * ty),
    o1 = P[1] + (v1 + w * ty + z * tx - x * tz),
    o2 = P[2] + (v2 + w * tz + x * ty - y * tx);
  if (!o) o = missing();
  o[0] = o0;
  o[1] = o1;
  o[2] = o2;
  return o;
}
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
// The bones of a figure are written in place: P[i] and R[i] are lists of its own (this), the same ones in every frame. Whoever wants to know tomorrow where a bone was
// today takes a copy
const ownOf = b => b.mine || (b.mine = { P: b.P.map(() => [0, 0, 0]), R: b.R.map(() => [0, 0, 0, 1]) });
// Four limbs of every figure come through here each frame, so it works in plain numbers: the sums are those of the vector helpers, in their
// order, and only what is kept (elbow, the two turns, a wrist that had to be pulled in) is made anew.
const IKX = [0, 0, 0],
  IKY = [0, 0, 0],
  IKZ = [0, 0, 0],
  IKQ = [0, 0, 0, 1];
function limbIK(body, S, W, l1, l2, pole, rig, iu, il) {
  const M = body.mine || ownOf(body);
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
  const E = M.P[il],
    E0 = S[0] + n0 * a + p0 * h,
    E1 = S[1] + n1_ * a + p1 * h,
    E2 = S[2] + n2 * a + p2 * h;
  E[0] = E0;
  E[1] = E1;
  E[2] = E2;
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
  body.R[iu] = qmulTo(M.R[iu], qbasisTo(IKQ, IKX, IKY, IKZ), rig.qa);
  IKX[0] = b0;
  IKX[1] = b1;
  IKX[2] = b2;
  IKY[0] = e0;
  IKY[1] = e1;
  IKY[2] = e2;
  IKZ[0] = b1 * e2 - b2 * e1;
  IKZ[1] = b2 * e0 - b0 * e2;
  IKZ[2] = b0 * e1 - b1 * e0;
  body.R[il] = qmulTo(M.R[il], qbasisTo(IKQ, IKX, IKY, IKZ), rig.qb);
  body.P[iu] = S;
  return W;
}
// How a shaft lies in the fist is constant in the model's bind pose. z: which way it runs there, out past the thumb, if that is not straight ahead
function bindGrip(arm, hand, grip, z) {
  const o = (arm.offset = vsub(grip, hand)),
    axis = z ? across(o, z) : vnorm([o[0], o[1], 0]);
  arm.palm = z ? vdot(o, axis) : hyp(o[0], o[1]); // from the wrist to the middle of the fist
  z = z || [0, 0, 1];
  arm.inverse = qconj(qbasis(axis, vcross(z, axis), z));
}
// ───── the room a body takes up
// Thick lines from joint to joint, laid out afresh every frame. His own arms go round them, and so does whatever he carries: no pose, and nothing between two
// poses, can put a fist in his helmet or a lantern in his belly.
// Nothing meets it with a jolt: soft gives how far to move something that is x clear of it, beginning a little before they touch.
const soft = (x, w) => (x >= w ? 0 : x <= -w ? -x : ((w - x) * (w - x)) / (4 * w));
class Bulk {
  constructor() {
    this.n = 0;
    this.a = []; // eight numbers to a line: one end, the way to the other end, one over its length squared, how thick
  }
  clear() {
    this.n = 0;
  }
  put(A, B, r) {
    const a = this.a,
      o = this.n++ * 8,
      x = B[0] - A[0], y = B[1] - A[1], z = B[2] - A[2];
    a[o] = A[0];
    a[o + 1] = A[1];
    a[o + 2] = A[2];
    a[o + 3] = x;
    a[o + 4] = y;
    a[o + 5] = z;
    a[o + 6] = 1 / (x * x + y * y + z * z + 1e-9);
    a[o + 7] = r;
  }
  // how far p is from the middle of line o
  gap(o, x, y, z) {
    const a = this.a,
      qx = x - a[o], qy = y - a[o + 1], qz = z - a[o + 2],
      u = sat((qx * a[o + 3] + qy * a[o + 4] + qz * a[o + 5]) * a[o + 6]),
      dx = qx - a[o + 3] * u, dy = qy - a[o + 4] * u, dz = qz - a[o + 5] * u;
    return sqrt(dx * dx + dy * dy + dz * dz);
  }
  // a ball of radius r at p, moved to where it only touches. fw: the way out for one that is deep inside
  off(p, r, fw, ease = 0.03) {
    const a = this.a;
    let x = p[0], y = p[1], z = p[2], hit = false;
    for (let o = 0, e = this.n * 8; o < e; o += 8) {
      let qx = x - a[o], qy = y - a[o + 1], qz = z - a[o + 2];
      const u = sat((qx * a[o + 3] + qy * a[o + 4] + qz * a[o + 5]) * a[o + 6]),
        n = a[o + 7] + r;
      qx -= a[o + 3] * u;
      qy -= a[o + 4] * u;
      qz -= a[o + 5] * u;
      const l = sqrt(qx * qx + qy * qy + qz * qz),
        go = soft(l - n, ease);
      if (go === 0) continue;
      const k = 0.4 * go;
      qx += fw[0] * k;
      qy += fw[1] * k;
      qz += fw[2] * k;
      const m = (l + go) / (sqrt(qx * qx + qy * qy + qz * qz) + 1e-6);
      x = a[o] + a[o + 3] * u + qx * m;
      y = a[o + 1] + a[o + 4] * u + qy * m;
      z = a[o + 2] + a[o + 5] * u + qz * m;
      hit = true;
    }
    return hit ? [x, y, z] : p;
  }
  // how a rod from A to B, r thick, has to move at its end B to come clear of all this: added to out. True if it touches anything
  press(A, B, r, out) {
    const a = this.a,
      dx = B[0] - A[0], dy = B[1] - A[1], dz = B[2] - A[2],
      dd = dx * dx + dy * dy + dz * dz + 1e-9;
    let hit = false;
    for (let o = 0, e = this.n * 8; o < e; o += 8) {
      const ex = a[o + 3], ey = a[o + 4], ez = a[o + 5], ee = a[o + 6],
        wx = A[0] - a[o], wy = A[1] - a[o + 1], wz = A[2] - a[o + 2],
        b = dx * ex + dy * ey + dz * ez,
        dw = dx * wx + dy * wy + dz * wz,
        ew = ex * wx + ey * wy + ez * wz,
        q = dd / ee - b * b;
      let s = q > 1e-9 ? sat((b * ew - dw / ee) / q) : 1;
      const t = sat((b * s + ew) * ee);
      s = sat((b * t - dw) / dd);
      const vx = wx + dx * s - ex * t, vy = wy + dy * s - ey * t, vz = wz + dz * s - ez * t,
        l = sqrt(vx * vx + vy * vy + vz * vz),
        go = soft(l - a[o + 7] - r, 0.02);
      if (go === 0 || l < 1e-5) continue;
      const k = go / (l * max(s, 0.4));
      out[0] += vx * k;
      out[1] += vy * k;
      out[2] += vz * k;
      hit = true;
    }
    return hit;
  }
  // a shaft held at G and running along d, from s0 to s1 metres out, leans aside for what it would cut into. Where it goes clean through the middle neither
  // side is the better one, and it is left alone: in a blow that is over within a frame
  lean(G, d, s0, s1, r) {
    const a = this.a;
    let x = d[0], y = d[1], z = d[2], hit = false;
    for (let o = 0, e = this.n * 8; o < e; o += 8) {
      const ex = a[o + 3], ey = a[o + 4], ez = a[o + 5], ee = a[o + 6],
        wx = G[0] - a[o], wy = G[1] - a[o + 1], wz = G[2] - a[o + 2],
        b = x * ex + y * ey + z * ez,
        dw = x * wx + y * wy + z * wz,
        ew = ex * wx + ey * wy + ez * wz,
        q = 1 / ee - b * b;
      let s = clamp(q > 1e-6 ? (b * ew - dw / ee) / q : 0, s0, s1);
      const t = sat((b * s + ew) * ee);
      s = clamp(b * t - dw, s0, s1);
      if (abs(s) < 0.06) continue;
      const vx = wx + x * s - ex * t, vy = wy + y * s - ey * t, vz = wz + z * s - ez * t,
        l = sqrt(vx * vx + vy * vy + vz * vz),
        n = a[o + 7] + r;
      if (l >= n + 0.03 || l < 1e-5) continue;
      const k = (soft(l - n, 0.03) * smooth(0.1, 0.5, l / n) * smooth(0.06, 0.4, abs(s))) / (l * s);
      x += vx * k;
      y += vy * k;
      z += vz * k;
      const m = 1 / sqrt(x * x + y * y + z * z);
      x *= m;
      y *= m;
      z *= m;
      hit = true;
    }
    return hit ? [x, y, z] : d;
  }
}
const NOBULK = new Bulk();
// ───── a weight that hangs from a fist by a wire
// The wire drags in the grip, and the hand gives a little with every jerk. Without both, a lantern whose own swing takes about as long as one of his steps climbs
// higher with each of them until it goes round over his hand
const PD_V = [0, 0, 0],
  PD_J = [0, 0, 0],
  PD_D = [0, 0, 0],
  PD_C = [0, 0, 0],
  PD_N = [0, 0, 0],
  V_FWD0 = [0, 0, 1]; // what it is worked out in, and straight ahead
class Pendant {
  // len: from the fist to its foot; belly: where else it is as thick as there, and how thick that is
  constructor(len, belly, thick) {
    this.len = len;
    this.belly = belly;
    this.thick = thick;
    this.d = null; // which way it hangs
    this.w = [0, 0, 0]; // how fast its foot moves, as the fist sees it
    this.h = null;
    this.v = [0, 0, 0]; // the fist
  }
  // the foot of it
  get tip() {
    return this.d && vmad(this.h, this.d, this.len);
  }
  // h: the fist; floor: how high the ground is; bulk: what it knocks against; free: 1 when it is being swung on purpose
  step(h, dt, floor, bulk = NOBULK, free = 0) {
    if (!this.d || vdist(h, this.h) > 1) {
      this.d = [0, -1, 0];
      this.w = [0, 0, 0];
      this.v = [0, 0, 0];
      this.h = h;
    }
    const T = min(dt, 0.05),
      N = 3,
      s = T / N,
      L = this.len,
      w = this.w;
    let d = this.d;
    if (T > 0) {
      const give = lerp(0.55, 0.9, free) / N,
        drag = exp(-lerp(3, 0.6, free) * s),
        v = vmulTo(PD_V, vsubTo(PD_V, h, this.h), 1 / T),
        j = vsubTo(PD_J, v, this.v);
      for (let i = 0; i < N; i++) {
        w[0] -= j[0] * give;
        w[1] -= j[1] * give + 9.8 * s;
        w[2] -= j[2] * give;
        // past level the wire comes up against the fist
        const stop = d[1] > 0 && free < 1 ? drag * exp(-30 * d[1] * s) : drag,
          a = vdot(w, d);
        for (let k = 0; k < 3; k++) w[k] = (w[k] - d[k] * a) * stop;
        d = vnormTo(PD_D, vmadTo(PD_D, d, w, s / L));
        for (let e = 0; e < 2; e++) {
          const c = vmadTo(PD_C, h, d, e ? L : this.belly),
            o = bulk.off(c, this.thick, V_FWD0);
          if (o === c) continue;
          const n = vnormTo(PD_N, vsubTo(PD_N, o, c)),
            into = vdot(w, n);
          d = vnormTo(PD_D, vsubTo(PD_D, o, h));
          if (into < 0) for (let k = 0; k < 3; k++) w[k] -= n[k] * into * 1.2;
        }
        if (h[1] + d[1] * L < floor) {
          const y = clamp((floor - h[1]) / L, -1, 0.95),
            k = sqrt(1 - y * y) / (hyp(d[0], d[2]) || 1);
          d = d[0] || d[2] ? vset(PD_D, d[0] * k, y, d[2] * k) : vset(PD_D, sqrt(1 - y * y), y, 0);
          if (w[1] < 0) w[1] = 0;
        }
      }
      vcopy(this.v, v);
    }
    // (a copy of the fist's place: whoever holds it may write it in place)
    this.h = [h[0], h[1], h[2]];
    return (this.d = [d[0], d[1], d[2]]);
  }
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
  ELBOWP = new Float64Array(ELBOWS),
  NEAR = []; // which lines of a body are within reach of the arm in hand
for (let i = 0; i < ELBOWS; i++) {
  ELBOWC[i] = cos((i - 3) * ELBOW1);
  ELBOWS_[i] = sin((i - 3) * ELBOW1);
}
const slant = b => (0.9 * b) / (0.9 + abs(b)); // how far the shaft leans in the fist when it is b out of square with the forearm
// where the elbow does best, as an angle about the line from the shoulder. n, along, off: that line, how far down it the elbow is and how far off it; p, m: where
// the pose wants the elbow, and square to that; say: how sure the pose is; now: how far round from there it is at present.
// Everything it must not do has a price: turn the forearm or bend the wrist too far, leave the pose, hurry, dig into the ribs or stick up like a wing.
// The arm is judged as it would be with the elbow there: the hand comes round the shaft and takes the wrist along. Judged by the wrist as it happens to be, every
// step the elbow takes changes its mind, and a man standing still never comes to rest. room: how near his spine it likes to be
function elbowFor(P, S, G, h, l1, l2, n, along, off, p, m, dir, now, say, care, wrist, bulk, room) {
  const Ax = P[1][0], Ay = P[1][1], Az = P[1][2],
    bx = P[3][0] - Ax, by = P[3][1] - Ay, bz = P[3][2] - Az,
    bb = 1 / (bx * bx + by * by + bz * bz + 1e-9),
    Sx = S[0], Sy = S[1], Sz = S[2], Gx = G[0], Gy = G[1], Gz = G[2],
    cx = Sx + n[0] * along, cy = Sy + n[1] * along, cz = Sz + n[2] * along,
    px = p[0], py = p[1], pz = p[2], mx = m[0], my = m[1], mz = m[2],
    dx = dir[0], dy = dir[1], dz = dir[2],
    i2 = 1 / l2, i1 = 1 / l1, ll = l1 * l1 - l2 * l2, lo = abs(l1 - l2) + 0.02, hi = (l1 + l2) * 0.9985;
  let best = 1e9, at = 0, close = 0;
  if (bulk) {
    const x = (Sx + Gx) * 0.5, y = (Sy + Gy) * 0.5, z = (Sz + Gz) * 0.5;
    for (let o = 0; o < bulk.n * 8; o += 8) if (bulk.gap(o, x, y, z) < bulk.a[o + 7] + 0.06 + l1) NEAR[close++] = o;
  }
  for (let i = 0; i < ELBOWS; i++) {
    const a = (i - 3) * ELBOW1, c = ELBOWC[i], s = ELBOWS_[i];
    let ux = px * c + mx * s, uy = py * c + my * s, uz = pz * c + mz * s,
      ex = cx + ux * off, ey = cy + uy * off, ez = cz + uz * off;
    // the hand on that side of the shaft (a loose one simply goes on from the forearm), and the arm that goes to it
    const gx = Gx - ex, gy = Gy - ey, gz = Gz - ez,
      gd = (gx * dx + gy * dy + gz * dz) * care,
      qx = gx - dx * gd, qy = gy - dy * gd, qz = gz - dz * gd,
      qk = h / max(sqrt(qx * qx + qy * qy + qz * qz), 0.01);
    let wx = Gx - qx * qk - Sx, wy = Gy - qy * qk - Sy, wz = Gz - qz * qk - Sz;
    const wl = 1 / (sqrt(wx * wx + wy * wy + wz * wz) || 1e-6),
      L = clamp(1 / wl, lo, hi),
      al = (ll + L * L) / (2 * L),
      of = sqrt(max(0, l1 * l1 - al * al));
    wx *= wl;
    wy *= wl;
    wz *= wl;
    const uw = ux * wx + uy * wy + uz * wz;
    ux -= wx * uw;
    uy -= wy * uw;
    uz -= wz * uw;
    const ul = 1 / (sqrt(ux * ux + uy * uy + uz * uz) || 1);
    ux *= ul;
    uy *= ul;
    uz *= ul;
    const rx = wx * al + ux * of, ry = wy * al + uy * of, rz = wz * al + uz * of,
      fx = (wx * L - rx) * i2, fy = (wy * L - ry) * i2, fz = (wz * L - rz) * i2;
    ex = Sx + rx;
    ey = Sy + ry;
    ez = Sz + rz;
    let q = 0.4 * say * a * a + 0.8 * (a - now) * (a - now);
    if (care > 0) {
      const lean = fx * dx + fy * dy + fz * dz,
        l = min(1, abs(lean)),
        b = PI / 2 - acos(l),
        zf = ux * fx + uy * fy + uz * fz,
        zx = fx * zf - ux, zy = fy * zf - uy, zz = fz * zf - uz,
        t = abs(atan2(dx * (zy * fz - zz * fy) + dy * (zz * fx - zx * fz) + dz * (zx * fy - zy * fx), dx * zx + dy * zy + dz * zz)) - 1,
        w = b - slant(b) - 0.3;
      if (t > 0) q += care * 2.9 * t * t * (1 - l * l);
      if (w > 0) q += wrist * 5.8 * w * w;
    }
    const jx = ex - Ax, jy = ey - Ay, jz = ez - Az,
      u = sat((jx * bx + jy * by + jz * bz) * bb),
      hx = jx - bx * u, hy = jy - by * u, hz = jz - bz * u,
      h2 = hx * hx + hy * hy + hz * hz;
    if (h2 < room * room) q += 60 * (1 - sqrt(h2) / room) ** 2;
    // the forearm goes round whatever is in its way
    for (let j = 0; j < close; j++) {
      const o = NEAR[j],
        k = bulk.a[o + 7] + 0.06;
      for (let u = 0.2; u < 1; u += 0.3) {
        const g = 1 - bulk.gap(o, ex + fx * l2 * u, ey + fy * l2 * u, ez + fz * l2 * u) / k;
        if (g > 0) q += 25 * g * g;
      }
    }
    const top = max(0, wy * L);
    if (ry > top) q += 12 * ((ry - top) * i1) ** 2;
    ELBOWP[i] = q;
    if (q < best) {
      best = q;
      at = i;
    }
  }
  // between the three nearest, where it is cheapest
  const k = clamp(at, 1, ELBOWS - 2),
    l = ELBOWP[k - 1], r = ELBOWP[k + 1],
    b = l - 2 * ELBOWP[k] + r;
  return clamp(b > 1e-6 ? k - 3 + (l - r) / (2 * b) : at - 3, -3, 3) * ELBOW1;
}
// v without the part of it that lies along the unit vector n, made a unit again; other: what to use if nothing is left
const across = (v, n, other) => {
  const k = v[0] * n[0] + v[1] * n[1] + v[2] * n[2],
    x = v[0] - n[0] * k, y = v[1] - n[1] * k, z = v[2] - n[2] * k,
    l = sqrt(x * x + y * y + z * z);
  return l > 0.02 ? [x / l, y / l, z / l] : other;
};
// the same into o (which may be v), where the answer is not kept
const acrossTo = (o, v, n, other) => {
  const k = v[0] * n[0] + v[1] * n[1] + v[2] * n[2],
    x = v[0] - n[0] * k, y = v[1] - n[1] * k, z = v[2] - n[2] * k,
    l = sqrt(x * x + y * y + z * z);
  if (!(l > 0.02)) return other;
  o[0] = x / l;
  o[1] = y / l;
  o[2] = z / l;
  return o;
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
const QID = [0, 0, 0, 1], // no turn at all: read, never written
  SWQ = [0, 0, 0, 1];
function swing(a, b, k) {
  return qrot(qslerpTo(SWQ, QID, qfromToTo(SWQ, a, b), k), a);
}
const rollTo = (o, v, n, a) => {
  const c = cos(a), s = sin(a);
  const o0 = v[0] * c + (n[1] * v[2] - n[2] * v[1]) * s,
    o1 = v[1] * c + (n[2] * v[0] - n[0] * v[2]) * s,
    o2 = v[2] * c + (n[0] * v[1] - n[1] * v[0]) * s;
  if (!o) o = missing();
  o[0] = o0;
  o[1] = o1;
  o[2] = o2;
  return o;
};
// S: shoulder; G: where the middle of the fist belongs; dir: which way the shaft in it points; pole: where the pose would have the elbow.
// hold: 1 for a fist closed round a shaft, 0 for one that only has something hanging from it and may turn as it likes (hang: which way the pose turns that
// one); between 0 and 1 it is on its way from the one to the other. Returns where the fist really got to.
// The elbow is settled first, by the line from shoulder to shaft; then the fist, by where the elbow is; then the wrist. Each looks only at what was settled
// before it. When they were let to look at one another they ran in circles, and a man standing still never came to rest
// what it works with and throws away, one list each for all arms: none of these is ever kept, and G, dir and pole are only read
const RG_D0 = [0, 0, 0], RG_R0 = [0, 0, 0], RG_P0 = [0, 0, 0], RG_H0 = [0, 0, 0], RG_G = [0, 0, 0], RG_U = [0, 0, 0], RG_W = [0, 0, 0], RG_N = [0, 0, 0],
  RG_ST = [0, 0, 0], RG_ST2 = [0, 0, 0], RG_A = [0, 0, 0], RG_M = [0, 0, 0], RG_P = [0, 0, 0], RG_E = [0, 0, 0], RG_F = [0, 0, 0], RG_Z = [0, 0, 0],
  RG_Y = [0, 0, 0], RG_D = [0, 0, 0], RG_R = [0, 0, 0], RG_G2 = [0, 0, 0], RG_PW = [0, 0, 0], RG_T = [0, 0, 0], RG_T2 = [0, 0, 0], RG_TO = [0, 0, 0],
  RG_OUT = [0, 0, 0], RG_R2 = [0, 0, 0], RG_Q = [0, 0, 0, 1], RG_QQ = [0, 0, 0, 1],
  V_DOWN = [0, -1, 0], V_BACK = [0, 0, -1], V_UP = [0, 1, 0]; // read, never written
function reachGrip(body, s, G, S, dir, pole, dt, hold = 1, hang = dir) {
  const rig = body.arms[s],
    ua = s ? 11 : 7,
    fa = ua + 1,
    { ua: l1, fa: l2 } = body.len,
    lo = abs(l1 - l2) + 0.02,
    hi = (l1 + l2) * 0.9985,
    yaw = body.yaw,
    was = rig.was || (rig.was = { d: null, r: null, p: null, h: null, turn: 0, share: 0 }),
    fresh = !was.d || !(dt < 0.2),
    side = s ? -1 : 1,
    of = rig.offset,
    h = rig.palm;
  // where fist and elbow were a moment ago, carried along by the body
  const d0 = fresh ? null : rotYTo(RG_D0, was.d, yaw),
    r0 = fresh ? null : rotYTo(RG_R0, was.r, yaw),
    p0 = fresh ? null : rotYTo(RG_P0, was.p, yaw);
  // no elbow folds so far that the fist comes to the shoulder: it goes round
  const room = l1 * 0.68 + h * 0.7,
    reach = vdist(G, S);
  if (reach < room) G = vmad(S, reach > 0.01 ? vsub(G, S) : dirY(yaw), (room * (0.8 + (0.2 * reach * reach) / (room * room))) / max(reach, 0.01));
  let d = dir, p, e; // the shaft; from the line of the arm to the elbow; from the elbow to the shaft
  {
    const g = vsubTo(RG_G, G, S),
      u = vmadTo(RG_U, g, d, -vdot(g, d) * hold),
      w = vmadTo(RG_W, g, u, -h / max(vlen(u), 0.02)),
      wl = max(vlen(w), 1e-3),
      n = vmulTo(RG_N, w, 1 / wl),
      L = clamp(wl, lo, hi),
      along = (l1 * l1 - l2 * l2 + L * L) / (2 * L),
      off = sqrt(max(0, l1 * l1 - along * along)),
      // where the pose points the elbow straight along the arm it has nothing to say, and the elbow stays about where it is
      stay = acrossTo(RG_ST, p0 || V_DOWN, n, acrossTo(RG_ST2, V_DOWN, n, V_BACK)),
      l = vdot(pole, n) / (vlen(pole) || 1),
      say = smooth(0.05, 0.35, sqrt(max(0, 1 - l * l))),
      a = acrossTo(RG_A, say < 1 ? vmadTo(RG_A, pole, stay, 0.3 * (1 - say)) : pole, n, stay),
      m = vcrossTo(RG_M, n, a),
      now = p0 ? atan2(vdot(p0, m), vdot(p0, a)) : 0,
      to = elbowFor(body.P, S, G, h, l1, l2, n, along, off, a, m, d, clamp(now, -1.3, 1.3), say, hold, rig.fused ? 0 : hold, body.bulk, body.room || l1 * 0.78);
    p = rollTo(RG_P, a, n, fresh ? to : now + clamp(wrapA(to - now) * (1 - exp(-16 * dt)), -17 * dt, 17 * dt));
    e = RG_E;
    e[0] = g[0] - n[0] * along - p[0] * off;
    e[1] = g[1] - n[1] * along - p[1] * off;
    e[2] = g[2] - n[2] * along - p[2] * off;
  }
  if (hold < 1) {
    // a lantern does not mind how it is held. Where the pose has it lie along the arm, the thumb is away from the elbow while the arm hangs, and the palm
    // comes down as it is held out. No forearm goes further round than a forearm goes
    RG_Z[0] = -p[0];
    RG_Z[1] = -p[1];
    RG_Z[2] = -p[2];
    RG_T[0] = sin(yaw);
    RG_T[1] = 0;
    RG_T[2] = cos(yaw);
    const f = vnormTo(RG_F, e),
      l = vdot(f, hang),
      k = smooth(0.25, 0.8, abs(l)),
      z = acrossTo(RG_Z, RG_Z, f, RG_T),
      y = vcrossTo(RG_Y, z, f),
      h0 = fresh ? null : rotYTo(RG_H0, was.h || was.d, yaw),
      g0 = h0 ? atan2(vdot(h0, y), vdot(h0, z)) : 0,
      g = clamp(lerp(g0 + wrapA(atan2(vdot(hang, y), vdot(hang, z)) - g0), -side * 1.2 * smooth(0.2, 0.85, hyp(f[0], f[2])), k), -1.35, 1.35),
      c = clamp(l * (1 - k), -0.45, 0.45),
      x = sqrt(1 - c * c),
      zk = cos(g) * x, yk = sin(g) * x;
    d = RG_D;
    d[0] = f[0] * c + z[0] * zk + y[0] * yk;
    d[1] = f[1] * c + z[1] * zk + y[1] * yk;
    d[2] = f[2] * c + z[2] * zk + y[2] * yk;
    if (h0) d = qrotTo(RG_D, qslerpTo(RG_Q, QID, qfromToTo(RG_Q, h0, d), min(1 - exp(-18 * dt), (16 * dt) / max(acos(clamp(vdot(h0, d), -1, 1)), 1e-4))), h0);
    was.h = rotYTo(was.h || [0, 0, 0], d, -yaw);
    // on its way to a shaft, it goes over evenly
    if (hold > 0) d = qrotTo(RG_D, qslerpTo(RG_Q, QID, qfromToTo(RG_Q, d, dir), hold), d);
  } else was.h = null;
  // the hand comes straight off the forearm, as nearly as the shaft allows; where the shaft points at the elbow, one side of it is as good as another.
  // r: across the shaft, from the wrist's side to the fist's
  let r = fresh ? acrossTo(RG_R, e, d, acrossTo(RG_R2, pole, d, V_UP)) : acrossTo(RG_R, qrotTo(RG_R, qfromToTo(RG_Q, d0, d), r0), d, r0);
  if (!fresh) {
    const ed = e[0] * d[0] + e[1] * d[1] + e[2] * d[2],
      qx = e[0] - d[0] * ed, qy = e[1] - d[1] * ed, qz = e[2] - d[2] * ed,
      k = smooth(0.01, 0.06, sqrt(qx * qx + qy * qy + qz * qz));
    if (k > 0) {
      const x = r[0] * qx + r[1] * qy + r[2] * qz,
        y = d[0] * (r[1] * qz - r[2] * qy) + d[1] * (r[2] * qx - r[0] * qz) + d[2] * (r[0] * qy - r[1] * qx);
      r = rollTo(RG_R, r, d, clamp(atan2(y, x) * (1 - exp(-26 * dt)), -24 * dt, 24 * dt) * k);
    }
  }
  // where the forearm still lies against thigh or ribs, the hand makes room for it, unless it has to be where it is told (firm)
  const by = rig.by || (rig.by = [0, 0, 0]);
  if (body.bulk) G = vmadTo(RG_G2, G, rotYTo(RG_G2, by, yaw), 1 - (rig.firm || 0));
  let W = RG_W,
    pw = p,
    q;
  W[0] = G[0] - r[0] * h;
  W[1] = G[1] - r[1] * h;
  W[2] = G[2] - r[2] * h;
  // twice round is enough, unless the hand is up against the shoulder, where a little way is a long way round
  for (let it = 0, more = true; more; it++) {
    let nx = W[0] - S[0], ny = W[1] - S[1], nz = W[2] - S[2],
      L = sqrt(nx * nx + ny * ny + nz * nz) || 1e-6;
    const n = RG_N,
      f = RG_F,
      a = RG_A;
    n[0] = nx / L;
    n[1] = ny / L;
    n[2] = nz / L;
    L = clamp(L, lo, hi);
    const along = (l1 * l1 - l2 * l2 + L * L) / (2 * L),
      off = sqrt(max(0, l1 * l1 - along * along));
    W = vmadTo(RG_W, S, n, L);
    pw = acrossTo(RG_PW, p, n, pw);
    // along the forearm
    f[0] = (n[0] * (L - along) - pw[0] * off) / l2;
    f[1] = (n[1] * (L - along) - pw[1] * off) / l2;
    f[2] = (n[2] * (L - along) - pw[2] * off) / l2;
    const lean = clamp(vdot(f, d), -1, 1),
      k = rig.fused ? 0 : slant(PI / 2 - acos(lean)),
      c = cos(k), z = sin(k);
    a[0] = r[0] * c + d[0] * z;
    a[1] = r[1] * c + d[1] * z;
    a[2] = r[2] * c + d[2] * z;
    // coming round the shaft, the fist opens for an instant sooner than the wrist breaks
    const x = acos(clamp(vdot(a, f), -1, 1));
    if (x > 0.9 && !rig.fused) qrotTo(RG_A, qslerpTo(RG_Q, QID, qfromToTo(RG_Q, a, f), 1 - (0.9 + (0.4 * (x - 0.9)) / (1.1 + x)) / x), a);
    const t = acrossTo(RG_T, d, a, vnormTo(RG_T2, vcrossTo(RG_T2, a, pw)));
    q = qmulTo(RG_QQ, qbasisTo(RG_QQ, a, vcrossTo(RG_M, t, a), t), rig.inverse);
    const to = vsubTo(RG_TO, G, qrotTo(RG_TO, q, of));
    more = it < 1 || (it < 6 && vdist(to, W) > l1 * 0.08 && vdist(to, S) < l1 + l2);
    W = vcopy(RG_W, to);
  }
  // the hand's place and its turn
  const M = body.mine || ownOf(body);
  q = qset(M.R[ua + 2], q[0], q[1], q[2], q[3]);
  W = limbIK(body, S, vcopy(M.P[ua + 2], W), l1, l2, pw, rig, ua, fa);
  // half of what the hand turns, the forearm turns with it
  const o = qmulTo(RG_Q, qconjTo(RG_Q, body.R[fa]), q),
    b = rig.b,
    tw = 2 * atan2(o[0] * b[0] + o[1] * b[1] + o[2] * b[2], o[3]);
  let turn = fresh ? wrapA(tw) : was.turn + wrapA(tw - was.turn);
  if (abs(turn) > 3.6) turn = wrapA(turn);
  const half = clamp(turn * 0.5, -1.1, 1.1),
    share = fresh ? half : was.share + clamp((half - was.share) * (1 - exp(-22 * dt)), -14 * dt, 14 * dt);
  qmulTo(body.R[fa], body.R[fa], qaxisTo(RG_Q, b[0], b[1], b[2], share)); // limbIK has just made that one
  if (body.bulk) {
    const out = vset(RG_OUT, 0, 0, 0),
      k = body.bulk.press(body.P[fa], W, 0.055, out) ? 1 - exp(-20 * dt) : 0,
      keep = exp(-3 * dt),
      v = rotYTo(RG_OUT, out, -yaw);
    for (let i = 0; i < 3; i++) by[i] = clamp(by[i] * keep + v[i] * k, -0.16, 0.16);
  }
  was.d = rotYTo(was.d || [0, 0, 0], d, -yaw);
  was.r = rotYTo(was.r || [0, 0, 0], r, -yaw);
  was.p = rotYTo(was.p || [0, 0, 0], p, -yaw);
  was.turn = turn;
  was.share = share;
  body.P[ua + 2] = W;
  body.R[ua + 2] = q;
  return vadd(W, qrotTo(RG_T, q, of));
}
// dir, tilted so far that a shaft held at G, long metres of it, ends at height y
const tilt = (G, dir, long, y) => {
  const s = clamp((y - G[1]) / long, -0.985, 0.6),
    c = sqrt(1 - s * s),
    h = hyp(dir[0], dir[2]) || 1;
  return [(dir[0] / h) * c, s, (dir[2] / h) * c];
};
// and tilted only if the end of it would go lower than that. air: it is tumbling, and what points straight down then has no side to be tilted to
const above = (G, dir, long, y, air) => {
  if (G[1] + dir[1] * long >= y) return dir;
  const t = tilt(G, dir, long, y);
  return air > 0.5 ? vnorm(vlerp(dir, t, smooth(0.2, 0.5, hyp(dir[0], dir[2])))) : t;
};
// A shaft held at G lies along d on a shoulder whose top is A: it may come up off it, but does not sink in, whatever hand and shoulder are doing.
// k: how much of its weight is on there
function perch(G, d, A, k) {
  const h = hyp(d[0], d[2]) || 1e-6,
    out = ((A[0] - G[0]) * d[0] + (A[2] - G[2]) * d[2]) / h; // how far away the shoulder is, along the shaft
  if (out < 0.08) return d;
  const at = atan2(d[1], h),
    off = abs((A[0] - G[0]) * d[2] - (A[2] - G[2]) * d[0]) / h, // and how far to one side of it
    p = at + soft(at - atan2(A[1] - G[1], out), 0.05) * k * smooth(0.08, 0.24, out) * (1 - smooth(0.12, 0.24, off)),
    c = cos(p) / h;
  return [d[0] * c, sin(p), d[2] * c];
}
// Which way the arms of the anchor point, or the edge of a blade: into the direction it travels, upright when it rests, and along g.flat (body space)
// while it lies on a shoulder. g: whose hand it is in
const TE_V = [0, 0, 0], TE_E = [0, 0, 0], TE_U = [0, 0, 0], TE_E0 = [0, 0, 0]; // thrown away again: only the edge itself is made anew
function turnEdge(g, dir, dt, qy) {
  const v = vsubTo(TE_V, dir, g._pd || dir);
  g._pd = dir;
  let e = vsubTo(TE_E, v, vmulTo(TE_E, dir, vdot(v, dir))),
    e0 = g.edge;
  const sp = vlen(e) / max(dt, 1e-3);
  if (g.flat) {
    const u = qrotTo(TE_U, qy, g.flat);
    if (vdot(u, e0) < 0) vmulTo(u, u, -1);
    e0 = vlerpTo(TE_E0, e0, u, 1 - exp(-16 * dt));
  } else if (sp > 0.4) {
    vnormTo(e, e);
    if (vdot(e, e0) < 0) vmulTo(e, e, -1);
    e0 = vlerpTo(TE_E0, e0, e, 1 - exp(-min(sp * 3, 30) * dt));
  } else {
    const u = abs(dir[1]) > 0.9 ? qrotTo(TE_U, qy, vset(TE_U, 1, 0, 0)) : vset(TE_U, 0, 1, 0);
    if (vdot(u, e0) < 0) vmulTo(u, u, -1);
    e0 = vlerpTo(TE_E0, e0, u, 1 - exp(-2.5 * dt));
  }
  g.edge = vnorm(vsubTo(TE_E0, e0, vmulTo(TE_V, dir, vdot(e0, dir))));
  g.swordQ = qlookZ(dir, g.edge);
}
// how thick a figure of the hero's build is; o.bulk of a Humanoid may differ from it, and size multiplies all of it
const BUILD = { size: 1, trunk: 0.185, head: 0.135, thigh: 0.095, shin: 0.08, arm: 0.07, fore: 0.062, fist: 0.055, blade: 0.03 };
// what solve makes and throws away again within the one call (T0, T1, Q0: within a few lines). None of these is ever kept by anybody
const HS_T0 = [0, 0, 0], HS_T1 = [0, 0, 0], HS_G = [0, 0, 0], HS_CHD = [0, 0, 0], HS_FW = [0, 0, 0],
  HS_Q0 = [0, 0, 0, 1], HS_Q1 = [0, 0, 0, 1], HS_Q2 = [0, 0, 0, 1], HS_QB0 = [0, 0, 0, 1], HS_QB = [0, 0, 0, 1], HS_QA = [0, 0, 0, 1];
const HS_F = [0, 1].map(() => ({ w: [0, 0, 0], yaw: 0, pit: 0 })); // and its two feet: where, turned how, the heel lifted how far
class Humanoid {
  // o.shape: proportions, see above; o.held: what is in the right hand is a thing by itself, not part of the sculpture; o.left: it is in the left one.
  // o.bulk: how thick it is where it is not built like BUILD ({} if it is). Then its arms, and what it holds, go round it and stay out of the floor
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
    this.main = o.left ? 0 : 1; // the hand its weapon is in: swordP, swordD and swordQ are that one's, lampP and lampD the other's
    this.arms[this.main].fused = !o.held;
    this.bulk = null;
    if (o.bulk) {
      const w = (this.build = { ...BUILD, ...o.bulk });
      for (const k in w) if (k !== 'size') w[k] *= w.size;
      this.bulk = new Bulk();
    }
    this.long = 1.3; // from the middle of the fist to the point of what it holds
    this.butt = 0.35; // and to the other end
    this.wide = 0; // and how thick it is there
    this.belly = 0; // or, where the end of it is thin, how far along it is that thick
    this.guard = null; // [u, r, w]: u metres along it something stands out from it, r metres on the edge and w to the flat side
    this.dig = 0.05; // how deep that may go into the floor
    this.slip = 0; // how far it has slid through a hand that let go, toward its point
    this.slide = 0; // and how far the hand has shifted its hold on purpose: this much of it more is out in front, or, less than 0, behind
    this.two = 0; // 1: the other hand is closed on the same shaft, grip2 metres further along it
    this.grip2 = -0.17;
    this.loose = !!o.loose; // that other hand is closed round nothing that has a direction: it turns as it likes
    this.prop = 0; // 1: it leans on what it holds, and the hand is as high as that makes it
    this.bob = 0; // and as much higher as it has lifted that to knock with it
    this.flat = null; // it carries that on its shoulder: which way the arms of it point then
    this.shoulder = [this.main ? -0.24 : 0.24, 1.59, 0]; // the top of that shoulder, at rest
    this.onSh = 0;
    this.breath = 0;
    this.sway = [0, 0, 0];
    bindGrip(this.arms[0], bones[9], this.gripL);
    bindGrip(this.arms[1], bones[13], this.gripR);
    for (const a of this.arms) a.far = this.len.ua + this.len.fa + a.palm;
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
      M = this.mine || ownOf(this),
      at = (k, i = 0) => p[g[k].o + i],
      qy = qaxisTo(M.R[0], 0, 1, 0, this.yaw),
      J = this.b,
      P = this.P,
      Rr = this.R,
      H = this.hipH;
    const air = clamp(at('air'), 0, 1),
      bp = at('body');
    // body frame: pitch the whole figure about its centre (rolls, falls)
    const cy = H - at('cy'),
      qb = qaxisTo(HS_QB0, 1, 0, 0, bp),
      ys = sin(this.yaw),
      yc = cos(this.yaw),
      pos = this.pos,
      // the place in o, which is not kept, pitched about the centre and put into the world
      body = o => {
        o[1] -= H;
        if (abs(bp) > 1e-4) qrotTo(o, qb, o);
        const rx = o[0],
          ry = o[1] + cy,
          rz = o[2];
        const o0 = pos[0] + yc * rx + ys * rz,
          o1 = pos[1] + ry,
          o2 = pos[2] - ys * rx + yc * rz;
        if (!o) o = missing();
        o[0] = o0;
        o[1] = o1;
        o[2] = o2;
        return o;
      },
      qB = qmulTo(HS_QB, qy, qb);
    const rq = this.react.q,
      rp = this.react.p,
      qA = qmulTo(HS_QA, rq, qB);
    let gl_ = 0;
    const F = HS_F,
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
        f.off[0] = f.off[1] = f.off[2] = 0;
        gl_ += (e.p[1] - this.pos[1]) * 0.5;
        vset(F[s].w, e.p[0], e.p[1] + e.up, e.p[2]);
        F[s].yaw = e.yaw - this.yaw;
        F[s].pit = e.pit;
        continue;
      }
      const loc = HS_T0;
      loc[0] = at(k, 0);
      loc[1] = at(k, 1);
      loc[2] = at(k, 2);
      let w = this.toW(loc);
      const planted = loc[1] < 0.012 && air < 0.02 && abs(bp) < 0.02;
      if (planted) {
        if (!f.lock) f.lock = [w[0] + f.off[0], 0, w[2] + f.off[2]];
        const ex = f.lock[0] - w[0],
          ez = f.lock[2] - w[2],
          e = hyp(ex, ez),
          M = this.o.slack || 0.2;
        if (e > M * 2.6) {
          f.lock = null;
          f.off[0] = f.off[1] = f.off[2] = 0;
        } else {
          if (e > M) {
            f.lock[0] = w[0] + (ex / e) * M;
            f.lock[2] = w[2] + (ez / e) * M;
          }
          f.off[0] = f.lock[0] - w[0];
          f.off[1] = 0;
          f.off[2] = f.lock[2] - w[2];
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
      if (air > 0) vlerpTo(w, w, body(loc), air);
      vcopy(F[s].w, w);
      F[s].yaw = at(s ? 'rfR' : 'lfR', 0);
      F[s].pit = at(s ? 'rfR' : 'lfR', 1);
    }
    HS_T0[0] = at('hip', 0);
    HS_T0[1] = H + at('hip', 1) + clamp(gl_, -0.25, 0.25) * (1 - air);
    HS_T0[2] = at('hip', 2);
    P[1] = vaddTo(M.P[1], body(HS_T0), rp);
    Rr[1] = qmulTo(M.R[1], rq, qmulTo(HS_Q0, qB, qeulerTo(HS_Q0, at('hipR', 0), at('hipR', 1), at('hipR', 2))));
    P[0] = vcopy(M.P[0], this.pos);
    Rr[0] = qy;
    const fk = (i, par, q) => {
      P[i] = boneRideTo(M.P[i], P, Rr, J, par, i);
      Rr[i] = qmulTo(M.R[i], Rr[par], q);
    };
    const sp = HS_T0;
    sp[0] = at('ch', 0);
    sp[1] = at('ch', 1);
    sp[2] = at('ch', 2);
    fk(2, 1, qeulerTo(HS_Q0, sp[0] * 0.42, sp[1] * 0.42, sp[2] * 0.42));
    fk(3, 2, qeulerTo(HS_Q0, sp[0] * 0.58, sp[1] * 0.58, sp[2] * 0.58));
    // head: authored pose plus a smoothed look-at
    let ly = 0,
      lp = 0;
    if (this.look) {
      const hp = boneRideTo(HS_T0, P, Rr, J, 3, 5),
        dl = vsubTo(HS_T0, this.look, hp),
        l = qrotTo(HS_T0, qconjTo(HS_Q0, Rr[3]), dl);
      ly = clamp(atan2(l[0], l[2]), -1.15, 1.15);
      lp = clamp(-atan2(l[1], hyp(l[0], l[2])), -0.6, 0.6);
      if (abs(atan2(l[0], l[2])) > 2.2) ly = lp = 0;
    }
    this.lookYaw = damp(this.lookYaw, ly * this.lookW, 7, dt);
    this.lookPit = damp(this.lookPit, lp * this.lookW, 7, dt);
    const hq = qeulerTo(HS_Q0, (at('hd', 0) + this.lookPit) * 0.5, (at('hd', 1) + this.lookYaw) * 0.5, at('hd', 2) * 0.5);
    fk(4, 3, hq);
    fk(5, 4, hq);
    // legs
    for (let s = 0; s < 2; s++) {
      const th = s ? 18 : 14,
        sh = th + 1,
        ft = th + 2,
        to = th + 3,
        f = F[s],
        sx = s ? -1 : 1;
      const fq0 = qaxisTo(HS_Q1, 0, 1, 0, this.yaw + f.yaw),
        pq = qaxisTo(HS_Q2, 1, 0, 0, f.pit);
      let fq = qmulTo(M.R[ft], fq0, pq);
      if (air > 0) fq = qslerpTo(fq, fq, qmul(qmul(qB, qaxis(0, 1, 0, f.yaw)), pq), air);
      // pivot heel-lift about the ball of the foot
      const ank = J[ft];
      let A;
      if (f.pit > 0) {
        HS_T0[0] = J[to][0] - J[ft][0];
        HS_T0[1] = 0;
        HS_T0[2] = J[to][2] - J[ft][2];
        HS_T1[0] = ank[0] - J[to][0];
        HS_T1[1] = ank[1];
        HS_T1[2] = ank[2] - J[to][2];
        A = vaddTo(M.P[ft], vaddTo(HS_T0, f.w, qrotTo(HS_T0, fq0, HS_T0)), qrotTo(HS_T1, fq, HS_T1));
      } else {
        HS_T0[0] = HS_T0[2] = 0;
        HS_T0[1] = ank[1];
        A = vaddTo(M.P[ft], f.w, qrotTo(HS_T0, fq, HS_T0));
      }
      if (air > 0) vlerpTo(A, A, f.w, air);
      const T = boneRideTo(M.P[th], P, Rr, J, 1, th);
      HS_T1[0] = sx * 0.16;
      HS_T1[1] = 0.12;
      HS_T1[2] = 1;
      let pole = qrotTo(HS_T1, fq0, HS_T1);
      if (air > 0) pole = vlerp(pole, qrot(qB, [sx * 0.3, 0.1, 1]), air);
      A = this.ik(T, A, this.len.th, this.len.sh, pole, this.legs[s], th, sh);
      P[ft] = A;
      Rr[ft] = fq;
      P[to] = vaddTo(M.P[to], A, qrotTo(HS_T0, fq, vsubTo(HS_T0, J[to], J[ft])));
      Rr[to] = f.pit > 0 ? qmulTo(M.R[to], fq0, qaxisTo(HS_Q2, 1, 0, 0, f.pit * 0.15)) : fq;
    }
    // arms: targets ride on the chest position but keep the character's heading, so blade arcs stay exactly as authored
    HS_CHD[0] = HS_CHD[2] = 0;
    HS_CHD[1] = J[3][1];
    const chN = body(HS_CHD),
      chD = vsubTo(HS_CHD, P[3], chN),
      B = this.bulk,
      fw = B && qrotTo(HS_FW, qA, vset(HS_FW, 0, 0, 1));
    vcopy(this.sway, chD); // how far the chest is from its place: the hands go with it
    if (B) this.fill();
    // the armed one first: the other may have hold of the same shaft
    for (let i = 0; i < 2; i++) {
      const s = this.main ? 1 - i : i,
        R_ = s === 1,
        armed = s === this.main,
        k = R_ ? 'rh' : 'lh',
        cl = R_ ? 10 : 6,
        ua = cl + 1,
        rig = this.arms[s],
        sx = R_ ? -1 : 1;
      // G is only worked with here, never kept: where the fist really gets to is made by reachGrip
      let G = HS_G;
      G[0] = at(k, 0);
      G[1] = J[3][1] + at(k, 1);
      G[2] = at(k, 2);
      body(G);
      vaddTo(G, G, vmulTo(HS_T0, chD, 0.85));
      if (rq[3] < 0.99999) vaddTo(G, P[1], qrotTo(HS_T0, rq, vsubTo(HS_T0, G, P[1])));
      const an = R_ ? 'sw' : 'la',
        ay = at(an, 0),
        ap = at(an, 1);
      HS_T0[0] = sin(ay) * cos(ap);
      HS_T0[1] = sin(ap);
      HS_T0[2] = cos(ay) * cos(ap);
      let dir = qrot(qA, HS_T0);
      const own = dir;
      let hold = 1;
      if (B) {
        // no farther than the arm goes, or what it holds would be aimed from where the hand is not
        const S1 = boneRideTo(HS_T0, P, Rr, J, 3, ua),
          far = vdist(G, S1);
        if (far > rig.far) vlerpTo(G, S1, G, rig.far / far);
        G = B.off(G, this.build.fist, fw);
        // and a hand it leans on is on the floor, not in it
        if (G[1] < this.pos[1] + 0.5) G[1] = max(G[1], this.ground(G[0], G[2]) + this.build.fist);
        if (armed) {
          if (this.prop > 0) {
            // whichever end of it points down stands on the floor
            const u = dir[1] < 0 ? this.long + this.slide : this.slide - this.butt;
            G[1] = lerp(G[1], this.ground(G[0] + dir[0] * u, G[2] + dir[2] * u) - dir[1] * u - 0.01 + this.bob, this.prop);
          }
          const back = this.butt - this.slide;
          dir = B.lean(G, dir, rig.fused ? 0 : back > 0.4 ? -0.9 * back : -0.24 * this.build.size, this.long + this.slide, this.build.blade); // a long shaft is in the way behind the hand too
          if (this.belly) dir = vnorm(vsubTo(HS_T0, B.off(vmadTo(HS_T0, G, dir, this.belly), this.wide * 0.85, fw), G));
          if ((this.onSh = damp(this.onSh, this.flat ? 1 : 0, 12, dt)) > 0.01) dir = perch(G, dir, vaddTo(HS_T0, P[3], qrotTo(HS_T0, Rr[3], vsubTo(HS_T0, this.shoulder, J[3]))), this.onSh);
          dir = this.clear(G, dir, air);
        } else {
          if (this.two > 0) G = vlerpTo(HS_G, G, vmadTo(HS_T0, this.swordP, this.swordD, this.grip2), this.two);
          if (this.loose) {
            hold = this.two;
            dir = this.swordD;
          } else if (this.two > 0) dir = swing(dir, this.swordD, this.two);
        }
      }
      // shoulder rises and rolls toward where the hand goes
      const S0 = boneRideTo(HS_T0, P, Rr, J, 3, ua),
        aim = vnormTo(HS_T0, vsubTo(HS_T0, G, S0)),
        bindA = qrotTo(HS_T1, Rr[3], rig.a),
        qs = qslerpTo(HS_Q0, QID, qfromToTo(HS_Q0, bindA, aim), B ? 0.22 + 0.16 * sat(aim[1] * 1.4) : 0.24);
      P[cl] = boneRideTo(M.P[cl], P, Rr, J, 3, cl);
      Rr[cl] = qmulTo(M.R[cl], qs, Rr[3]);
      if (this.breath) qmulTo(Rr[cl], Rr[cl], qaxisTo(HS_Q0, 0, 0, 1, sx * this.breath * 0.05));
      const S = boneRideTo(M.P[ua], P, Rr, J, cl, ua);
      const el = at(R_ ? 're' : 'le');
      HS_T1[0] = sx * (0.55 + 0.5 * sin(el));
      HS_T1[1] = -0.75 * cos(el);
      HS_T1[2] = -0.62 + 0.3 * sin(el);
      const pole = qrotTo(HS_T1, qA, HS_T1);
      let Ga = reachGrip(this, s, G, S, dir, pole, dt, hold, hold < 1 ? own : undefined);
      if (armed) {
        turnEdge(this, dir, dt, qy);
        if (this.slip > 1e-3) Ga = vmad(Ga, dir, (this.slip *= exp(-7 * dt)));
        if (this.slide) Ga = vmad(Ga, dir, this.slide);
        this.swordP = Ga;
        this.swordD = dir;
        if (this.guard) this.lay(dir);
      } else {
        this.lampP = Ga;
        this.lampD = hold < 1 ? swing(own, dir, hold) : dir;
      }
    }
    if (B) this.fillArms();
  }
  // what is in the way of its hands: trunk, head and brow, thighs, shins
  fill() {
    const { P, R: Rr, bulk: b, build: w } = this,
      m = w.size,
      on = (o, i, y, z) => {
        o[0] = 0;
        o[1] = y * m;
        o[2] = z * m;
        return vaddTo(o, P[i], qrotTo(o, Rr[i], o));
      };
    b.clear();
    b.put(on(HS_T0, 1, -0.05, 0), on(HS_T1, 3, 0.1, 0.01), w.trunk);
    b.put(on(HS_T0, 5, 0.1, 0), on(HS_T1, 5, 0.14, 0.07), w.head);
    b.put(P[14], P[15], w.thigh);
    b.put(P[15], P[16], w.shin);
    b.put(P[18], P[19], w.thigh);
    b.put(P[19], P[20], w.shin);
  }
  // and its arms are in the way of what hangs from them
  fillArms() {
    const { P, bulk: b, build: w } = this;
    b.put(P[7], P[8], w.arm);
    b.put(P[8], P[9], w.fore);
    b.put(P[11], P[12], w.arm);
    b.put(P[12], P[13], w.fore);
  }
  // what it holds at G does not go into the floor, but for as deep as it may bite
  clear(G, dir, air) {
    const L = this.long + this.slide,
      gy = this.ground(G[0] + dir[0] * L * 0.8, G[2] + dir[2] * L * 0.8),
      m = this.belly,
      y = gy - this.dig + (m ? 0.08 : this.wide) * hyp(dir[0], dir[2]);
    dir = above(G, dir, L, y, air);
    if (m) dir = above(G, dir, m, gy - this.dig + this.wide * hyp(dir[0], dir[2]), air);
    // nor does the other end
    const e = this.butt - this.slide;
    if (e < 0.2 || G[1] - dir[1] * e > y) return dir;
    return vmul(above(G, vmul(dir, -1), e, this.ground(G[0] - dir[0] * e, G[2] - dir[2] * e) - this.dig, air), -1);
  }
  // what stands out from it on the edge is not in the floor either: down there it lies flat, and turns upright as it is lifted
  lay(d) {
    const [u, r] = this.guard,
      p = vmad(this.swordP, d, u),
      h = hyp(d[0], d[2]) + 1e-6,
      most = max(0, p[1] - this.ground(p[0], p[2]) + this.dig) / (r * h),
      up = [(-d[1] * d[0]) / h, h, (-d[1] * d[2]) / h],
      s = vdot(this.edge, up);
    if (abs(s) <= most) return;
    const side = [d[2] / h, 0, -d[0] / h],
      c = sqrt(1 - most * most) * (vdot(this.edge, side) < 0 ? -1 : 1);
    this.edge = vadd(vmul(up, most * sign(s)), vmul(side, c));
    this.swordQ = qlookZ(d, this.edge);
  }
  // its bones were moved by something else than solve: it has fallen, or is getting up. What it holds goes with the hands, and points along d.
  // limp: the hand has let go of the pose too, and turns with the shaft; the blade comes to lie flat
  keep(d, dt, limp) {
    const { P, R: Rr } = this,
      h = this.main ? 13 : 9,
      o = 22 - h,
      rig = this.arms[this.main];
    if (limp) {
      const f = vnorm(vsub(P[h], P[h - 1])),
        t = across(d, f, qrot(Rr[h], [0, 0, 1]));
      Rr[h] = qmul(qbasis(f, vcross(t, f), t), rig.inverse);
    }
    let S = vadd(P[h], qrot(Rr[h], rig.offset));
    if (this.bulk) {
      // it lies on the floor, and not in it. Where its other end meets that first the hand slides down the shaft, and up again when it is lifted
      const gy = this.ground(S[0], S[2]);
      S[1] = max(S[1], gy + 0.02);
      if (!limp) this.slip *= exp(-3 * dt);
      if (d[1] > 0.15) this.slip = max(this.slip, min(this.butt * 0.94, this.butt - (S[1] - gy) / d[1]));
      if (this.slip > 1e-3) S = vmad(S, d, this.slip);
      d = limp ? above(S, d, this.long, gy + (this.guard && this.guard[2] ? this.guard[2] : 0.015), 1) : this.clear(S, d, 1);
    }
    if (limp) {
      const u = across([d[2], 0, -d[0]], d, this.edge);
      this.edge = vlerp(this.edge, vdot(u, this.edge) < 0 ? vmul(u, -1) : u, 1 - exp(-5 * dt));
    }
    this.edge = across(this.edge, d, [0, 1, 0]);
    this.swordP = S;
    this.swordD = this._pd = d;
    this.swordQ = qlookZ(d, this.edge);
    if (this.guard) this.lay(d);
    this.lampP = vadd(P[o], qrot(Rr[o], this.arms[1 - this.main].offset));
    if (this.bulk) {
      this.fill();
      this.fillArms();
    }
  }
  // the same for one whose weapon is part of its hand: that turns until none of it is in the floor
  unearth() {
    if (!this.bulk) return;
    const R_ = this.R,
      h = this.main ? 13 : 9,
      d = qrot(R_[h], [0, 0, 1]),
      e = this.clear(vadd(this.P[h], qrot(R_[h], this.arms[this.main].offset)), d, 1);
    if (vdot(d, e) < 0.99999) R_[h] = qmul(qfromTo(d, e), R_[h]);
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
  // the same into o, a list the caller has for nothing else (it may be p, never this.P[i]): for a place that is read at once, or that is the caller's alone
  attachTo(o, i, p) {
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
    o[0] = P[0] + (v0 + w * tx + y * tz - z * ty);
    o[1] = P[1] + (v1 + w * ty + z * tx - x * tz);
    o[2] = P[2] + (v2 + w * tz + x * ty - y * tx);
    return o;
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
  const s = hyp(vx, vz),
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
const CLOTH_DEEP = 28; // a fold of three and a half centimetres is as dark as folds get (tools/cloth/cloth.c has it too)
const CLOTH_MM = 4000; // steps to the metre: eight metres to every side
function clothPack(vd, vs, n, x, y, z) {
  for (let i = 0, a = 0, b = 0; i < n; i++, a += 11, b += 10) {
    vs[b] = (vd[a] - x) * CLOTH_MM;
    vs[b + 1] = (vd[a + 1] - y) * CLOTH_MM;
    vs[b + 2] = (vd[a + 2] - z) * CLOTH_MM;
    vs[b + 4] = vd[a + 3] * 10000;
    vs[b + 5] = vd[a + 4] * 10000;
    vs[b + 6] = vd[a + 5] * 10000;
    const u = vd[a + 6], v = vd[a + 7], w = vd[a + 8], k = 32000 / (sqrt(u * u + v * v + w * w) + 1e-9);
    vs[b + 7] = u * k;
    vs[b + 8] = v * k;
    vs[b + 9] = w * k;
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
          const d = hyp(W(j), hh);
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
    // On the card a corner is twenty bytes: where it is, in quarters of a millimetre from the middle of the cloth (CLOTH_MM), its normal and its thread. Where it lies in the
    // pattern never changes and is a buffer of its own
    const N = this.rx * this.ry,
      at = new Uint16Array(N * 2);
    for (let i = 0; i < N * 2; i++) at[i] = this.vd[(i >> 1) * 11 + 9 + (i & 1)] * 65535;
    this.vs = new Int16Array(N * 10);
    this.o = new Float32Array(4);
    gl.bufferData(gl.ARRAY_BUFFER, this.vs.byteLength, gl.DYNAMIC_DRAW);
    for (const [l, norm, o] of [[0, false, 0], [1, false, 8], [2, true, 14]]) {
      gl.enableVertexAttribArray(l);
      gl.vertexAttribPointer(l, 3, gl.SHORT, norm, 20, o);
    }
    this.ub = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, this.ub);
    gl.bufferData(gl.ARRAY_BUFFER, at, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(3);
    gl.vertexAttribPointer(3, 2, gl.UNSIGNED_SHORT, true, 4, 0);
    const ib = (this.ib = gl.createBuffer());
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(ix), gl.STATIC_DRAW);
    gl.bindVertexArray(null);
  }
  free() {
    gl.deleteVertexArray(this.vao);
    gl.deleteBuffer(this.vb);
    gl.deleteBuffer(this.ib);
    gl.deleteBuffer(this.ub);
    this.vao = this.vb = this.ib = this.ub = null;
  }
  reset() {
    this.la = null;
    const at = [0, 0, 0]; // a pin is written here, or comes in a list of its own
    for (let j = 0; j < this.ny; j++)
      for (let i = 0; i < this.nx; i++) {
        const a = this.pin(i, min(j, this.pr - 1), at),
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
    for (let j = 0; j < this.pr; j++) for (let i = 0; i < NX; i++) pins[j * NX + i] = this.pin(i, j, pins[j * NX + i] || [0, 0, 0]);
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
      if (hyp(kx, kz) < 1) clothCarry(p, q, nx, L, ca, sa, kx, ky, kz);
    }
    // teleport guard
    if (hyp(pins[0][0] - p[0], pins[0][2] - p[2]) > 1.5) {
      this.reset();
      return;
    }
    const cb = this.cb,
      nc = min(24, col.length);
    this.packColliders(col, nc);
    const its = this.it || 4,
      wd = this.wind,
      m = this.a.length,
      wx = n1(t * 0.43 + 7) * 0.9 + (wd ? wd[0] : 0),
      wz = n1(t * 0.37 + 31) * 0.9 + (wd ? wd[2] : 0),
      done = typeof Loom === 'undefined' ? -1 : Loom.step(this, nc, dr, wx, wz, G, h * h, t, ground + 0.015); // the loops below, elsewhere
    if (!done) this.reset();
    if (done >= 0) return;
    for (let s = 0; s < N; s++) {
      clothMove(p, q, nx, n, NX, ny, dr, wx, wz, G, h * h, t);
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
    if (typeof Loom === 'undefined' || !Loom.refine(this)) this.refine();
    const { vd, vs, o } = this,
      n = this.rx * this.ry,
      c = (n >> 1) * 11;
    o[0] = vd[c];
    o[1] = vd[c + 1];
    o[2] = vd[c + 2];
    o[3] = 1 / CLOTH_MM;
    clothPack(vd, vs, n, o[0], o[1], o[2]);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.vb);
    gl.bufferData(gl.ARRAY_BUFFER, vs, gl.DYNAMIC_DRAW);
  }
  refine() {
    const { p, nx, ny, sub, rx, ry, vd } = this,
      w = sub + 1;
    this.box = null; // the room it takes up, if somebody knows (Loom)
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
          bz = vd[d + 2] - vd[u + 2],
          x = by * tz - bz * ty,
          y = bz * tx - bx * tz,
          z = bx * ty - by * tx,
          // how deep in a fold it lies: the cloth on both sides of it stands further out. The normal carries that along as its length, 1 on a ridge to 3
          a = (j * rx + max(i - w, 0)) * 11,
          b = (j * rx + min(i + w, rx - 1)) * 11,
          L = sqrt(x * x + y * y + z * z) + 1e-12,
          deep = ((vd[a] + vd[b]) * 0.5 - vd[o]) * x + ((vd[a + 1] + vd[b + 1]) * 0.5 - vd[o + 1]) * y + ((vd[a + 2] + vd[b + 2]) * 0.5 - vd[o + 2]) * z,
          k = (2 + clamp((deep / L) * CLOTH_DEEP, -1, 1)) / L;
        vd[o + 3] = x * k;
        vd[o + 4] = y * k;
        vd[o + 5] = z * k;
        vd[o + 6] = tx;
        vd[o + 7] = ty;
        vd[o + 8] = tz;
      }
  }
  draw() {
    Program.cur.set('uCo', this.o);
    gl.bindVertexArray(this.vao);
    gl.drawElements(gl.TRIANGLES, this.ni, gl.UNSIGNED_SHORT, 0);
  }
}
// ───────────────────────── strands: chains for tentacles, straps, trailing flesh ─────────────────────────
const SF_E = [0, 0, 0], SF_Z = [0, 0, 0], SF_Q = [0, 0, 0, 1], SF_FW = [0, 0, 1]; // what a strand's frames are worked out in (never kept), and the way forward (only read)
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
  // root position and direction (none: it hangs there and turns as it likes), plus target curve function(i)->world point the muscles pull toward.
  // k: how hard, one number or one for each joint
  step(dt, root, dir, target, k, ground, grav = -4, drag = 3) {
    const { n, l, p, q } = this;
    if (this.fresh || vdist(root, p[0]) > 3) {
      this.fresh = false;
      for (let i = 0; i < n; i++) {
        p[i] = vmad(root, dir || [0, -1, 0], i * l);
        q[i] = p[i].slice();
      }
    }
    const N = 2,
      h = min(dt, 0.033) / N,
      dr = exp(-drag * h),
      all = target && !k.length ? 1 - exp(-k * h) : 0;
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
          const t = target(i),
            pull = k.length ? 1 - exp(-k[i] * h) : all;
          a[0] += (t[0] - a[0]) * pull;
          a[1] += (t[1] - a[1]) * pull;
          a[2] += (t[2] - a[2]) * pull;
        }
      }
      vcopy(p[0], root);
      if (n > 1 && dir) {
        const g = vmadTo(SF_E, root, dir, l);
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
  // (the turn handed to cb is only lent: all of it is worked out in SF_E, SF_Z and SF_Q, before the class)
  frames(hint, cb) {
    const { n, p } = this;
    let z = hint;
    for (let i = 0; i < n; i++) {
      const e = i + 1 < n ? vsubTo(SF_E, p[i + 1], p[i > 0 ? i - 1 : i]) : vsubTo(SF_E, p[i], p[i - 1]),
        qn = qlookYTo(SF_Q, vnormTo(e, e), z);
      z = qrotTo(SF_Z, qn, SF_FW);
      cb(i, qn, p[i]);
    }
  }
}

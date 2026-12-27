'use strict';
// ───────────────────────── maths ─────────────────────────
const PI = Math.PI,
  TAU = PI * 2,
  { sin, cos, abs, sqrt, min, max, floor, exp, pow, atan2, acos, random, sign, round } = Math;
// Math.hypot itself takes any number of arguments, which costs it a list on the heap at every call, and it is called for every distance in the game.
// This is the same sum for two to four numbers, step for step (largest taken out, compensated sum, one root): every result is the same to the bit.
const hypot = function (a, b, c, d) {
  const n = arguments.length;
  if (n < 2 || n > 4) return Math.hypot.apply(Math, arguments);
  a = +a;
  b = +b;
  let nan = a !== a || b !== b,
    m = 0;
  a = abs(a);
  b = abs(b);
  if (a > m) m = a;
  if (b > m) m = b;
  if (n > 2) {
    c = +c;
    if (c !== c) nan = true;
    c = abs(c);
    if (c > m) m = c;
    if (n > 3) {
      d = +d;
      if (d !== d) nan = true;
      d = abs(d);
      if (d > m) m = d;
    }
  }
  if (m === Infinity) return Infinity;
  if (nan) return NaN;
  if (m === 0) return 0;
  let q = a / m,
    s = q * q,
    e = 0,
    t = 0,
    u = 0;
  q = b / m;
  t = q * q - e;
  u = s + t;
  e = u - s - t;
  s = u;
  if (n > 2) {
    q = c / m;
    t = q * q - e;
    u = s + t;
    e = u - s - t;
    s = u;
    if (n > 3) {
      q = d / m;
      t = q * q - e;
      u = s + t;
      s = u;
    }
  }
  return sqrt(s) * m;
};
const clamp = (x, a, b) => (x < a ? a : x > b ? b : x),
  sat = x => (x < 0 ? 0 : x > 1 ? 1 : x),
  lerp = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, x) => {
  const t = sat((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const damp = (a, b, k, dt) => b + (a - b) * exp(-k * dt); // frame-rate independent approach
const wrapA = a => {
  a = (a + PI) % TAU;
  return (a < 0 ? a + TAU : a) - PI;
};
const dampA = (a, b, k, dt) => a + wrapA(b - a) * (1 - exp(-k * dt));
const turnTo = (a, b, m) => a + clamp(wrapA(b - a), -m, m);
const rnd = (a = 1, b) => (b === undefined ? random() * a : a + random() * (b - a));
const pick = a => a[(random() * a.length) | 0];
const V = (x = 0, y = 0, z = 0) => [x, y, z];
const vadd = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]],
  vsub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const vmul = (a, s) => [a[0] * s, a[1] * s, a[2] * s],
  vmad = (a, b, s) => [a[0] + b[0] * s, a[1] + b[1] * s, a[2] + b[2] * s];
const vdot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
  vlen = a => sqrt(a[0] * a[0] + a[1] * a[1] + a[2] * a[2]);
const vcross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const vnorm = a => {
  const l = vlen(a);
  return l > 1e-9 ? [a[0] / l, a[1] / l, a[2] / l] : [0, 1, 0];
};
const vlerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const vdist = (a, b) => hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]),
  dist2 = (a, b) => hypot(a[0] - b[0], a[2] - b[2]);
const vcopy = (o, a) => {
  o[0] = a[0];
  o[1] = a[1];
  o[2] = a[2];
  return o;
};
const yawOf = (a, b) => atan2(b[0] - a[0], b[2] - a[2]);
const dirY = y => [sin(y), 0, cos(y)];
const rotY = (v, y) => {
  const s = sin(y),
    c = cos(y);
  return [c * v[0] + s * v[2], v[1], -s * v[0] + c * v[2]];
};
// quaternions [x,y,z,w]
const Q = () => [0, 0, 0, 1];
const qaxis = (x, y, z, a) => {
  const s = sin(a / 2);
  return [x * s, y * s, z * s, cos(a / 2)];
};
const qmul = (a, b) => [
  a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1],
  a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0],
  a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3],
  a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2],
];
const qconj = q => [-q[0], -q[1], -q[2], q[3]];
const qrot = (q, v) => {
  const x = q[0],
    y = q[1],
    z = q[2],
    w = q[3],
    tx = 2 * (y * v[2] - z * v[1]),
    ty = 2 * (z * v[0] - x * v[2]),
    tz = 2 * (x * v[1] - y * v[0]);
  return [v[0] + w * tx + y * tz - z * ty, v[1] + w * ty + z * tx - x * tz, v[2] + w * tz + x * ty - y * tx];
};
const qnorm = q => {
  const l = hypot(q[0], q[1], q[2], q[3]) || 1;
  return [q[0] / l, q[1] / l, q[2] / l, q[3] / l];
};
// The longer recipes below work in plain numbers and three scratch vectors, and make one list each (their answer) where they used to make
// up to five. Every sum is the one it was, in the order it was.
const _x = [0, 0, 0],
  _y = [0, 0, 0],
  _z = [0, 0, 0];
const qslerp = (a, b, t) => {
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
    const o = acos(d),
      so = sin(o);
    u = sin((1 - t) * o) / so;
    v = (s * sin(t * o)) / so;
  }
  const x = a[0] * u + b[0] * v,
    y = a[1] * u + b[1] * v,
    z = a[2] * u + b[2] * v,
    w = a[3] * u + b[3] * v,
    l = hypot(x, y, z, w) || 1;
  return [x / l, y / l, z / l, w / l];
};
// yaw * pitch * roll
const qeuler = (p, y, r) => {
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
  return [
    c3 * d0 + c0 * d3 + c1 * d2 - c2 * d1,
    c3 * d1 - c0 * d2 + c1 * d3 + c2 * d0,
    c3 * d2 + c0 * d1 - c1 * d0 + c2 * d3,
    c3 * d3 - c0 * d0 - c1 * d1 - c2 * d2,
  ];
};
const qfromTo = (a, b) => {
  const d = vdot(a, b);
  if (d < -0.99999) {
    let x = vcross([1, 0, 0], a);
    if (vlen(x) < 1e-3) x = vcross([0, 1, 0], a);
    x = vnorm(x);
    return [x[0], x[1], x[2], 0];
  }
  const x = a[1] * b[2] - a[2] * b[1],
    y = a[2] * b[0] - a[0] * b[2],
    z = a[0] * b[1] - a[1] * b[0],
    w = 1 + d,
    l = hypot(x, y, z, w) || 1;
  return [x / l, y / l, z / l, w / l];
};
const qbasis = (x, y, z) => {
  const t = x[0] + y[1] + z[2];
  let s;
  if (t > 0) {
    s = sqrt(t + 1) * 2;
    return [(y[2] - z[1]) / s, (z[0] - x[2]) / s, (x[1] - y[0]) / s, s / 4];
  }
  if (x[0] > y[1] && x[0] > z[2]) {
    s = sqrt(1 + x[0] - y[1] - z[2]) * 2;
    return [s / 4, (y[0] + x[1]) / s, (z[0] + x[2]) / s, (y[2] - z[1]) / s];
  }
  if (y[1] > z[2]) {
    s = sqrt(1 + y[1] - x[0] - z[2]) * 2;
    return [(y[0] + x[1]) / s, s / 4, (z[1] + y[2]) / s, (z[0] - x[2]) / s];
  }
  s = sqrt(1 + z[2] - x[0] - y[1]) * 2;
  return [(z[0] + x[2]) / s, (z[1] + y[2]) / s, s / 4, (x[1] - y[0]) / s];
};
// orientation taking +Y to `y` with local +Z as close as possible to `z`
const qlookY = (y, z) => {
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
  _x[0] = x0;
  _x[1] = x1;
  _x[2] = x2;
  _y[0] = y0;
  _y[1] = y1;
  _y[2] = y2;
  _z[0] = x1 * y2 - x2 * y1;
  _z[1] = x2 * y0 - x0 * y2;
  _z[2] = x0 * y1 - x1 * y0;
  return qbasis(_x, _y, _z);
};
// orientation taking +Z to `z` with local +Y as close as possible to `y`
const qlookZ = (z, y) => {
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
  _x[0] = x0;
  _x[1] = x1;
  _x[2] = x2;
  _y[0] = z1 * x2 - z2 * x1;
  _y[1] = z2 * x0 - z0 * x2;
  _y[2] = z0 * x1 - z1 * x0;
  _z[0] = z0;
  _z[1] = z1;
  _z[2] = z2;
  return qbasis(_x, _y, _z);
};
// The same sums as the helpers above, to the bit, written into a list the caller already has (o) instead of a new one: for what is made and thrown away
// many times a frame. o may be one of the things read from. What is kept anywhere must not be made this way: use the plain helper for that.
const vset = (o, x, y, z) => {
  o[0] = x;
  o[1] = y;
  o[2] = z;
  return o;
};
const vaddTo = (o, a, b) => vset(o, a[0] + b[0], a[1] + b[1], a[2] + b[2]),
  vsubTo = (o, a, b) => vset(o, a[0] - b[0], a[1] - b[1], a[2] - b[2]),
  vmulTo = (o, a, s) => vset(o, a[0] * s, a[1] * s, a[2] * s),
  vmadTo = (o, a, b, s) => vset(o, a[0] + b[0] * s, a[1] + b[1] * s, a[2] + b[2] * s),
  vlerpTo = (o, a, b, t) => vset(o, a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t),
  vcrossTo = (o, a, b) => vset(o, a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]);
const vnormTo = (o, a) => {
  const l = vlen(a);
  return l > 1e-9 ? vset(o, a[0] / l, a[1] / l, a[2] / l) : vset(o, 0, 1, 0);
};
const rotYTo = (o, v, y) => {
  const s = sin(y),
    c = cos(y);
  return vset(o, c * v[0] + s * v[2], v[1], -s * v[0] + c * v[2]);
};
const qset = (o, x, y, z, w) => {
  o[0] = x;
  o[1] = y;
  o[2] = z;
  o[3] = w;
  return o;
};
const qaxisTo = (o, x, y, z, a) => {
  const s = sin(a / 2);
  return qset(o, x * s, y * s, z * s, cos(a / 2));
};
const qmulTo = (o, a, b) =>
  qset(
    o,
    a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1],
    a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0],
    a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3],
    a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]
  );
const qconjTo = (o, q) => qset(o, -q[0], -q[1], -q[2], q[3]);
const qrotTo = (o, q, v) => {
  const x = q[0],
    y = q[1],
    z = q[2],
    w = q[3],
    tx = 2 * (y * v[2] - z * v[1]),
    ty = 2 * (z * v[0] - x * v[2]),
    tz = 2 * (x * v[1] - y * v[0]);
  return vset(o, v[0] + w * tx + y * tz - z * ty, v[1] + w * ty + z * tx - x * tz, v[2] + w * tz + x * ty - y * tx);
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
    l = hypot(x, y, z, w) || 1;
  return qset(o, x / l, y / l, z / l, w / l);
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
    l = hypot(x, y, z, w) || 1;
  return qset(o, x / l, y / l, z / l, w / l);
};
const qbasisTo = (o, x, y, z) => {
  const t = x[0] + y[1] + z[2];
  let s;
  if (t > 0) {
    s = sqrt(t + 1) * 2;
    return qset(o, (y[2] - z[1]) / s, (z[0] - x[2]) / s, (x[1] - y[0]) / s, s / 4);
  }
  if (x[0] > y[1] && x[0] > z[2]) {
    s = sqrt(1 + x[0] - y[1] - z[2]) * 2;
    return qset(o, s / 4, (y[0] + x[1]) / s, (z[0] + x[2]) / s, (y[2] - z[1]) / s);
  }
  if (y[1] > z[2]) {
    s = sqrt(1 + y[1] - x[0] - z[2]) * 2;
    return qset(o, (y[0] + x[1]) / s, s / 4, (z[1] + y[2]) / s, (z[0] - x[2]) / s);
  }
  s = sqrt(1 + z[2] - x[0] - y[1]) * 2;
  return qset(o, (z[0] + x[2]) / s, (z[1] + y[2]) / s, s / 4, (x[1] - y[0]) / s);
};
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
  _x[0] = x0;
  _x[1] = x1;
  _x[2] = x2;
  _y[0] = y0;
  _y[1] = y1;
  _y[2] = y2;
  _z[0] = x1 * y2 - x2 * y1;
  _z[1] = x2 * y0 - x0 * y2;
  _z[2] = x0 * y1 - x1 * y0;
  return qbasisTo(o, _x, _y, _z);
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
  _x[0] = x0;
  _x[1] = x1;
  _x[2] = x2;
  _y[0] = z1 * x2 - z2 * x1;
  _y[1] = z2 * x0 - z0 * x2;
  _y[2] = z0 * x1 - z1 * x0;
  _z[0] = z0;
  _z[1] = z1;
  _z[2] = z2;
  return qbasisTo(o, _x, _y, _z);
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
  return qset(
    o,
    c3 * d0 + c0 * d3 + c1 * d2 - c2 * d1,
    c3 * d1 - c0 * d2 + c1 * d3 + c2 * d0,
    c3 * d2 + c0 * d1 - c1 * d0 + c2 * d3,
    c3 * d3 - c0 * d0 - c1 * d1 - c2 * d2
  );
};
// column-major 4x4
const m4 = () => {
  const m = new Float32Array(16);
  m[0] = m[5] = m[10] = m[15] = 1;
  return m;
};
const m4mul = (a, b, o = new Float32Array(16)) => {
  for (let c = 0; c < 4; c++) {
    const x = b[c * 4],
      y = b[c * 4 + 1],
      z = b[c * 4 + 2],
      w = b[c * 4 + 3];
    for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * x + a[4 + r] * y + a[8 + r] * z + a[12 + r] * w;
  }
  return o;
};
const m4persp = (fy, as, n, f) => {
  const t = 1 / Math.tan(fy / 2),
    m = new Float32Array(16);
  m[0] = t / as;
  m[5] = t;
  m[10] = (f + n) / (n - f);
  m[11] = -1;
  m[14] = (2 * f * n) / (n - f);
  return m;
};
const m4ortho = (l, r, b, t, n, f) => {
  const m = m4();
  m[0] = 2 / (r - l);
  m[5] = 2 / (t - b);
  m[10] = -2 / (f - n);
  m[12] = -(r + l) / (r - l);
  m[13] = -(t + b) / (t - b);
  m[14] = -(f + n) / (f - n);
  return m;
};
const m4look = (e, c, u) => {
  const z = vnorm(vsub(e, c)),
    x = vnorm(vcross(u, z)),
    y = vcross(z, x),
    m = m4();
  m[0] = x[0];
  m[4] = x[1];
  m[8] = x[2];
  m[1] = y[0];
  m[5] = y[1];
  m[9] = y[2];
  m[2] = z[0];
  m[6] = z[1];
  m[10] = z[2];
  m[12] = -vdot(x, e);
  m[13] = -vdot(y, e);
  m[14] = -vdot(z, e);
  return m;
};
const m4trs = (p, q, s = 1) => {
  const [x, y, z, w] = q,
    m = new Float32Array(16);
  m[0] = (1 - 2 * (y * y + z * z)) * s;
  m[1] = 2 * (x * y + w * z) * s;
  m[2] = 2 * (x * z - w * y) * s;
  m[4] = 2 * (x * y - w * z) * s;
  m[5] = (1 - 2 * (x * x + z * z)) * s;
  m[6] = 2 * (y * z + w * x) * s;
  m[8] = 2 * (x * z + w * y) * s;
  m[9] = 2 * (y * z - w * x) * s;
  m[10] = (1 - 2 * (x * x + y * y)) * s;
  m[12] = p[0];
  m[13] = p[1];
  m[14] = p[2];
  m[15] = 1;
  return m;
};
const m4inv = m => {
  const a = m,
    o = new Float32Array(16),
    b00 = a[0] * a[5] - a[1] * a[4],
    b01 = a[0] * a[6] - a[2] * a[4],
    b02 = a[0] * a[7] - a[3] * a[4],
    b03 = a[1] * a[6] - a[2] * a[5],
    b04 = a[1] * a[7] - a[3] * a[5],
    b05 = a[2] * a[7] - a[3] * a[6],
    b06 = a[8] * a[13] - a[9] * a[12],
    b07 = a[8] * a[14] - a[10] * a[12],
    b08 = a[8] * a[15] - a[11] * a[12],
    b09 = a[9] * a[14] - a[10] * a[13],
    b10 = a[9] * a[15] - a[11] * a[13],
    b11 = a[10] * a[15] - a[11] * a[14];
  let d = b00 * b11 - b01 * b10 + b02 * b09 + b03 * b08 - b04 * b07 + b05 * b06;
  d = 1 / d;
  o[0] = (a[5] * b11 - a[6] * b10 + a[7] * b09) * d;
  o[1] = (a[2] * b10 - a[1] * b11 - a[3] * b09) * d;
  o[2] = (a[13] * b05 - a[14] * b04 + a[15] * b03) * d;
  o[3] = (a[10] * b04 - a[9] * b05 - a[11] * b03) * d;
  o[4] = (a[6] * b08 - a[4] * b11 - a[7] * b07) * d;
  o[5] = (a[0] * b11 - a[2] * b08 + a[3] * b07) * d;
  o[6] = (a[14] * b02 - a[12] * b05 - a[15] * b01) * d;
  o[7] = (a[8] * b05 - a[10] * b02 + a[11] * b01) * d;
  o[8] = (a[4] * b10 - a[5] * b08 + a[7] * b06) * d;
  o[9] = (a[1] * b08 - a[0] * b10 - a[3] * b06) * d;
  o[10] = (a[12] * b04 - a[13] * b02 + a[15] * b00) * d;
  o[11] = (a[9] * b02 - a[8] * b04 - a[11] * b00) * d;
  o[12] = (a[5] * b07 - a[4] * b09 - a[6] * b06) * d;
  o[13] = (a[0] * b09 - a[1] * b07 + a[2] * b06) * d;
  o[14] = (a[13] * b01 - a[12] * b03 - a[14] * b00) * d;
  o[15] = (a[8] * b03 - a[9] * b01 + a[10] * b00) * d;
  return o;
};
const m4pt = (m, p) => {
  const w = m[3] * p[0] + m[7] * p[1] + m[11] * p[2] + m[15];
  return [
    (m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12]) / w,
    (m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13]) / w,
    (m[2] * p[0] + m[6] * p[1] + m[10] * p[2] + m[14]) / w,
    w,
  ];
};
// Nearby cloth points interpolate the same integer noise samples over
// and over. Preserve the signed keys and double precision values. Only
// slot zero could otherwise match its empty key on the first lookup.
const noiseKeys = new Int32Array(256), noiseValues = new Float64Array(256);
noiseKeys[0] = -1;
function noiseSample(n) {
  const i = n & 255;
  if (noiseKeys[i] === n) return noiseValues[i];
  noiseKeys[i] = n;
  n = Math.imul(n ^ (n >>> 15), 0x2c1b3c6d);
  n = Math.imul(n ^ (n >>> 12), 0x297a2d39);
  return (noiseValues[i] = ((n ^ (n >>> 15)) >>> 0) / 2147483648 - 1);
}
// Smooth 1D noise for shake, sway and flicker
const n1 = x => {
  const i = floor(x),
    f = x - i,
    u = f * f * (3 - 2 * f);
  return lerp(noiseSample(i | 0), noiseSample((i + 1) | 0), u);
};
// critically damped spring on a scalar {x,v}
const spring = (s, target, w, z, dt) => {
  const n = max(1, Math.ceil(dt / 0.008)),
    h = dt / n;
  for (let i = 0; i < n; i++) {
    s.v += (-(s.x - target) * w * w - 2 * z * w * s.v) * h;
    s.x += s.v * h;
  }
  return s.x;
};

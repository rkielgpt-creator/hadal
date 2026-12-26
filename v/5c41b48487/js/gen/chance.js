// ───────────────────────── seeded chance and noise: integer arithmetic, so every browser gives the same world ─────────────────────────
const gmix = (a, b) => {
  let h = Math.imul(a ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul((b + 0x7f4a7c15) | 0, 0xc2b2ae35);
  h = Math.imul(h ^ (h >>> 15), 0x2c1b3c6d);
  h = Math.imul(h ^ (h >>> 12), 0x297a2d39);
  return (h ^ (h >>> 15)) >>> 0;
};
const gname = s => {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
};
class Chance {
  constructor(seed) {
    this.s = seed >>> 0;
  }
  next() {
    const a = (this.s = (this.s + 0x6d2b79f5) | 0);
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  // rnd() 0..1, rnd(b) 0..b, rnd(a, b)
  rnd(a, b) {
    const v = this.next();
    return a === undefined ? v : b === undefined ? v * a : a + v * (b - a);
  }
  int(a, b) {
    return a + Math.floor(this.next() * (b - a + 1));
  }
  of(range) {
    return typeof range === 'number' ? range : this.rnd(range[0], range[1]);
  }
  pick(l) {
    return l[Math.floor(this.next() * l.length)];
  }
  chance(p) {
    return this.next() < p;
  }
  // one of a list, by the weight w(item) gives it; null when all weigh nothing
  weigh(l, w) {
    let sum = 0;
    const k = l.map(x => {
      const v = max(0, w(x) || 0);
      sum += v;
      return v;
    });
    let v = this.next() * sum;
    if (sum <= 0) return null;
    for (let i = 0; i < l.length; i++) if ((v -= k[i]) < 0) return l[i];
    return l[l.length - 1];
  }
  shuffle(l) {
    for (let i = l.length - 1; i > 0; i--) {
      const j = Math.floor(this.next() * (i + 1));
      [l[i], l[j]] = [l[j], l[i]];
    }
    return l;
  }
  fork(k) {
    return new Chance(gmix(this.s, k));
  }
}
// gradient noise over the plane, about -1 to 1
const GN = new Uint8Array(514);
{
  const c = new Chance(90210),
    p = c.shuffle(Array.from({ length: 256 }, (_, i) => i));
  for (let i = 0; i < 514; i++) GN[i] = p[i & 255];
}
const GX = new Float32Array([1, -1, 1, -1, 1.4142135, -1.4142135, 0, 0]),
  GZ = new Float32Array([1, 1, -1, -1, 0, 0, 1.4142135, -1.4142135]);
function gnoise(x, z) {
  const fx = Math.floor(x),
    fz = Math.floor(z),
    X = fx & 255,
    Z = fz & 255,
    a = x - fx,
    b = z - fz,
    u = a * a * a * (a * (a * 6 - 15) + 10),
    v = b * b * b * (b * (b * 6 - 15) + 10),
    A = GN[X] + Z,
    B = GN[X + 1] + Z,
    g0 = GN[A] & 7,
    g1 = GN[B] & 7,
    g2 = GN[A + 1] & 7,
    g3 = GN[B + 1] & 7,
    n0 = GX[g0] * a + GZ[g0] * b,
    n1 = GX[g1] * (a - 1) + GZ[g1] * b,
    n2 = GX[g2] * a + GZ[g2] * (b - 1),
    n3 = GX[g3] * (a - 1) + GZ[g3] * (b - 1),
    p = n0 + (n1 - n0) * u,
    q = n2 + (n3 - n2) * u;
  return (p + (q - p) * v) * 1.1;
}
function gfbm(x, z, o) {
  let a = 0.5,
    r = 0;
  for (let i = 0; i < o; i++) {
    r += a * gnoise(x, z);
    x = x * 2.03 + 17.3;
    z = z * 2.03 - 9.1;
    a *= 0.5;
  }
  return r;
}
// 0..1, sharp along the crests
function gridge(x, z, o) {
  let a = 0.5,
    r = 0;
  for (let i = 0; i < o; i++) {
    const n = 1 - Math.abs(gnoise(x, z));
    r += a * n * n;
    x = x * 2.07 + 11.7;
    z = z * 2.07 + 5.3;
    a *= 0.5;
  }
  return r;
}
// broken ground: which block of rock a point belongs to. Leaves its random number, the neighbour's, and how near the crack is
let gcA = 0,
  gcB = 0,
  gcE = 1,
  gcX = 0,
  gcZ = 0;
function gblocks(x, z) {
  const X = Math.floor(x),
    Z = Math.floor(z);
  let d1 = 9,
    d2 = 9,
    a = 0,
    b = 0;
  for (let j = -1; j <= 1; j++)
    for (let i = -1; i <= 1; i++) {
      const A = GN[(X + i) & 255] + ((Z + j) & 255),
        h = GN[A],
        h2 = GN[h + 1],
        px = X + i + 0.12 + (h / 255) * 0.76,
        pz = Z + j + 0.12 + (h2 / 255) * 0.76,
        dx = x - px,
        dz = z - pz,
        d = dx * dx + dz * dz;
      if (d < d1) {
        d2 = d1;
        b = a;
        d1 = d;
        a = GN[h2 + 1];
        gcX = dx;
        gcZ = dz;
      } else if (d < d2) {
        d2 = d;
        b = GN[h2 + 1];
      }
    }
  gcA = a / 255;
  gcB = b / 255;
  gcE = Math.sqrt(d2) - Math.sqrt(d1);
}

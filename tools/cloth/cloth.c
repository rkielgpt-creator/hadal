// The cloth's inner loops (src/core/anim.js, src/actors/cape.js) for WebAssembly with 128-bit vectors. Every sum is the one the JavaScript makes,
// in its order and in double precision, rounded where a Float32Array would round it: a sheet comes out the same to the last bit, and tests/loom.js
// holds the two against each other. Change one and the other has to follow. build.py turns this into src/core/loom.js; that is where it is called.
#include <wasm_simd128.h>
#define N __attribute__((noinline))
#define I static inline __attribute__((always_inline))
typedef v128_t v;
extern unsigned char __heap_base;
typedef struct {
  int nx, ny, np, last, pairs, nc, back, its;
  float *p, *q;       // as JavaScript sees them: three numbers a point
  int *links;
  double *pins;
  float *cols, *F;
  float *vd, *set;    // set: how each thread stands in its folds, if it has any
  double dr, wx, wz, g, h2, t, gy, spare1;
  float box[8] __attribute__((aligned(4)));
  double mx, mz, sn, cs, kh; // the way home (clothHome): the middle of the pins, the way he faces, how fast
  float *home;
} Sheet;
#define MAXP 1024
static float P[MAXP * 4] __attribute__((aligned(16))), Q[MAXP * 4] __attribute__((aligned(16)));

I double noise(int n) {
  unsigned u = (unsigned)n;
  u = (u ^ (u >> 15)) * 0x2c1b3c6du;
  u = (u ^ (u >> 12)) * 0x297a2d39u;
  return (double)(u ^ (u >> 15)) / 2147483648.0 - 1.0;
}
I double n1(double x) {
  double i = __builtin_floor(x), f = x - i, u = f * f * (3 - 2 * f), a = noise((int)i), b = noise((int)(i + 1));
  return a + (b - a) * u;
}
I v lo(v a) { return wasm_f64x2_promote_low_f32x4(a); }
I v hi(v a) { return wasm_f64x2_promote_low_f32x4(wasm_i64x2_shuffle(a, a, 1, 1)); }
I v xyz(v a, v b) { return wasm_i64x2_shuffle(wasm_f32x4_demote_f64x2_zero(a), wasm_f32x4_demote_f64x2_zero(b), 0, 2); }

static void move(const Sheet *s) {
  const int n = s->nx * s->ny, nx = s->nx;
  const double dr = s->dr, h2 = s->h2, t = s->t, wx = s->wx, wz = s->wz, g = s->g;
  int i = s->np;
  for (int row = i / nx; row < s->ny; row++) {
    const double r = (double)row / s->ny;
    for (int e = (row + 1) * nx; i < e; i++) {
      float *a = P + i * 4, *b = Q + i * 4;
      const double x = a[0], y = a[1], z = a[2],
        vx = (x - b[0]) * dr, vy = (y - b[1]) * dr, vz = (z - b[2]) * dr,
        gu = n1(t * 1.1 + x * 1.3 + y * 0.9 + i * 0.02);
      wasm_v128_store(b, wasm_v128_load(a));
      a[0] = x + vx + (wx + gu * 0.8) * r * h2 * 3.2;
      a[1] = y + vy + (g + gu * 1.2 * r) * h2;
      a[2] = z + vz + (wz + gu * 0.6) * r * h2 * 3.2;
    }
  }
}
// two threads at a time, which share no point: {i, i', j, j'} in bytes, then both lengths and what each end may move
static void solve(const int *l, int pairs) {
  char *B = (char *)P;
  const v eps = wasm_f64x2_const_splat(1e-9);
  for (; pairs; pairs--, l += 10) {
    float *pa = (float *)(B + l[0]), *pb = (float *)(B + l[1]), *pc = (float *)(B + l[2]), *pd = (float *)(B + l[3]);
    v a = wasm_v128_load(pa), b = wasm_v128_load(pb), c = wasm_v128_load(pc), d = wasm_v128_load(pd);
    v iu = wasm_i32x4_shuffle(a, b, 0, 4, 1, 5), ju = wasm_i32x4_shuffle(c, d, 0, 4, 1, 5),
      ix = lo(iu), iy = hi(iu), iz = lo(wasm_i32x4_shuffle(a, b, 2, 6, 3, 7)),
      jx = lo(ju), jy = hi(ju), jz = lo(wasm_i32x4_shuffle(c, d, 2, 6, 3, 7)),
      dx = wasm_f64x2_sub(jx, ix), dy = wasm_f64x2_sub(jy, iy), dz = wasm_f64x2_sub(jz, iz),
      dd = wasm_f64x2_add(wasm_f64x2_add(wasm_f64x2_mul(dx, dx), wasm_f64x2_mul(dy, dy)), wasm_f64x2_mul(dz, dz)),
      len = wasm_f64x2_add(wasm_f64x2_sqrt(dd), eps),
      f = wasm_f64x2_div(wasm_f64x2_sub(len, lo(wasm_v128_load64_zero(l + 4))), len),
      fi = wasm_f64x2_mul(f, lo(wasm_v128_load64_zero(l + 6))), fj = wasm_f64x2_mul(f, lo(wasm_v128_load64_zero(l + 8)));
    ix = wasm_f64x2_add(ix, wasm_f64x2_mul(dx, fi)); iy = wasm_f64x2_add(iy, wasm_f64x2_mul(dy, fi)); iz = wasm_f64x2_add(iz, wasm_f64x2_mul(dz, fi));
    jx = wasm_f64x2_sub(jx, wasm_f64x2_mul(dx, fj)); jy = wasm_f64x2_sub(jy, wasm_f64x2_mul(dy, fj)); jz = wasm_f64x2_sub(jz, wasm_f64x2_mul(dz, fj));
    v x = wasm_f32x4_demote_f64x2_zero(ix), y = wasm_f32x4_demote_f64x2_zero(iy), z = wasm_f32x4_demote_f64x2_zero(iz), xy = wasm_i32x4_shuffle(x, y, 0, 4, 1, 5);
    wasm_v128_store(pa, wasm_i32x4_shuffle(xy, z, 0, 1, 4, 6));
    wasm_v128_store(pb, wasm_i32x4_shuffle(xy, z, 2, 3, 5, 7));
    x = wasm_f32x4_demote_f64x2_zero(jx); y = wasm_f32x4_demote_f64x2_zero(jy); z = wasm_f32x4_demote_f64x2_zero(jz); xy = wasm_i32x4_shuffle(x, y, 0, 4, 1, 5);
    wasm_v128_store(pc, wasm_i32x4_shuffle(xy, z, 0, 1, 4, 6));
    wasm_v128_store(pd, wasm_i32x4_shuffle(xy, z, 2, 3, 5, 7));
  }
}
// out of the body's capsules. A row that is nowhere near one is passed over whole
static void push(const Sheet *s) {
  const int nx = s->nx, r0 = s->np / nx, ny = s->ny;
  v box[64][2];
  for (int j = r0; j < ny; j++) {
    const float *a = P + j * nx * 4;
    v l = wasm_v128_load(a), h = l;
    for (int i = 1; i < nx; i++) { v p = wasm_v128_load(a + i * 4); l = wasm_f32x4_pmin(l, p); h = wasm_f32x4_pmax(h, p); }
    box[j][0] = l; box[j][1] = h;
  }
  const v pad = wasm_f32x4_const(0.002f, 0.002f, 0.002f, 1e9f);
  for (int c = 0; c < s->nc; c++) {
    const float *C = s->cols + c * 8;
    const double ax = C[0], ay = C[1], az = C[2], bx = C[3], by = C[4], bz = C[5], r = C[6], il = C[7], r2 = r * r,
      low = (by < 0 ? by : 0) - r, high = (by > 0 ? by : 0) + r;
    const v A = wasm_v128_load(C), E = wasm_f32x4_add(A, wasm_f32x4_make(C[3], C[4], C[5], 0)), R = wasm_f32x4_add(wasm_f32x4_splat(C[6]), pad),
      cl = wasm_f32x4_sub(wasm_f32x4_min(A, E), R), ch = wasm_f32x4_add(wasm_f32x4_max(A, E), R);
    for (int j = r0; j < ny; j++) {
      if (wasm_v128_any_true(wasm_v128_or(wasm_f32x4_gt(box[j][0], ch), wasm_f32x4_lt(box[j][1], cl)))) continue;
      for (int i = j * nx, e = i + nx; i < e; i++) {
        float *p = P + i * 4;
        const v o = wasm_v128_load(p);
        if (wasm_v128_any_true(wasm_v128_or(wasm_f32x4_gt(o, ch), wasm_f32x4_lt(o, cl)))) continue;
        const double py = p[1] - ay;
        if (py < low || py > high) continue;
        const double px = p[0] - ax, pz = p[2] - az;
        double u = (px * bx + py * by + pz * bz) * il;
        u = u < 0 ? 0 : u > 1 ? 1 : u;
        const double dx = px - bx * u, dy = py - by * u, dz = pz - bz * u, d2 = dx * dx + dy * dy + dz * dz;
        if (d2 < r2 && d2 > 1e-10) {
          const double f = r / __builtin_sqrt(d2) - 1;
          float *q = Q + i * 4;
          p[0] = p[0] + dx * f;
          p[1] = p[1] + dy * f;
          p[2] = p[2] + dz * f;
          q[0] = q[0] + ((double)p[0] - q[0]) * 0.12;
          q[1] = q[1] + ((double)p[1] - q[1]) * 0.12;
          q[2] = q[2] + ((double)p[2] - q[2]) * 0.12;
          const v w = wasm_v128_load(p);
          box[j][0] = wasm_f32x4_pmin(box[j][0], w); box[j][1] = wasm_f32x4_pmax(box[j][1], w);
        }
      }
    }
  }
}
static void behind(const Sheet *s, double k) {
  const int nx = s->nx, n = nx * s->ny;
  const float *F = s->F + (s->np / nx) * 14;
  for (int i = s->np; i < n; F += 14)
    for (int e = i + nx; i < e; i++) {
      float *p = P + i * 4, *q = Q + i * 4;
      const double x = (double)p[0] - F[0], y = (double)p[1] - F[1], z = (double)p[2] - F[2],
        a = __builtin_fabs(x * F[3] + z * F[4]),
        u = x * F[5] + y * F[6] + z * F[7] - F[11],
        w = x * F[8] + y * F[9] + z * F[10] - F[12] - (a > F[13] ? (a - F[13]) * 1.6 : 0);
      if (u > 0) {
        const double f = u * k;
        p[0] = p[0] - F[5] * f;
        p[1] = p[1] - F[6] * f;
        p[2] = p[2] - F[7] * f;
        q[0] = q[0] + ((double)p[0] - q[0]) * 0.2;
        q[1] = q[1] + ((double)p[1] - q[1]) * 0.2;
        q[2] = q[2] + ((double)p[2] - q[2]) * 0.2;
      }
      if (w > 0) {
        const double f = w * k;
        p[0] = p[0] - F[8] * f;
        p[1] = p[1] - F[9] * f;
        p[2] = p[2] - F[10] * f;
      }
    }
}
// clothSet and clothHome of cape.js, thread by thread: each leans on the one before it
static void folds(const Sheet *s, double k) {
  const int nx = s->nx, n = nx * s->ny;
  for (int i = s->np; i < n; i++) {
    const double set = s->set[i];
    if (set > 8) continue;
    float *o = P + i * 4, *l = o - 4, *r = o + 4;
    const float *u = o - nx * 4, *d = i + nx < n ? o + nx * 4 : o;
    const double tx = (double)r[0] - l[0], ty = (double)r[1] - l[1], tz = (double)r[2] - l[2],
      vx = (double)d[0] - u[0], vy = (double)d[1] - u[1], vz = (double)d[2] - u[2],
      x = vy * tz - vz * ty, y = vz * tx - vx * tz, z = vx * ty - vy * tx,
      q = 1 / (__builtin_sqrt(x * x + y * y + z * z) + 1e-9),
      out = ((o[0] - ((double)l[0] + r[0]) * 0.5) * x + (o[1] - ((double)l[1] + r[1]) * 0.5) * y + (o[2] - ((double)l[2] + r[2]) * 0.5) * z) * q,
      f = (set - out) * k * q, g = f * 0.5;
    o[0] = o[0] + x * f; o[1] = o[1] + y * f; o[2] = o[2] + z * f;
    l[0] = l[0] - x * g; l[1] = l[1] - y * g; l[2] = l[2] - z * g;
    r[0] = r[0] - x * g; r[1] = r[1] - y * g; r[2] = r[2] - z * g;
  }
}
static void home(const Sheet *s) {
  for (int i = s->np, n = s->nx * s->ny; i < n; i++) {
    float *p = P + i * 4, *q = Q + i * 4;
    const double f = (s->home[i] - (p[0] - s->mx) * s->cs + (p[2] - s->mz) * s->sn) * s->kh, x = s->cs * f, z = s->sn * f;
    p[0] = p[0] + x; q[0] = q[0] + x;
    p[2] = p[2] - z; q[2] = q[2] - z;
  }
}
static int ground(const Sheet *s) {
  int ok = 1;
  const double gy = s->gy;
  for (int i = s->np, n = s->nx * s->ny; i < n; i++) {
    float *p = P + i * 4, *q = Q + i * 4;
    if (p[1] < gy) {
      p[1] = gy;
      q[0] = q[0] + ((double)p[0] - q[0]) * 0.5;
      q[2] = q[2] + ((double)p[2] - q[2]) * 0.5;
    }
    if (p[0] != p[0]) ok = 0;
  }
  return ok;
}
__attribute__((export_name("step"))) int step(const Sheet *s) {
  const int n = s->nx * s->ny;
  for (int i = 0; i < n; i++) for (int k = 0; k < 3; k++) { P[i * 4 + k] = s->p[i * 3 + k]; Q[i * 4 + k] = s->q[i * 3 + k]; }
  int ok = 1;
  for (int h = 1; h <= 2 && ok; h++) {
    move(s);
    const double f = h / 2.0;
    for (int i = 0; i < s->np; i++) for (int k = 0; k < 3; k++) { const double a = P[i * 4 + k]; Q[i * 4 + k] = P[i * 4 + k] = a + (s->pins[i * 3 + k] - a) * f; }
    if (s->home) home(s);
    if (s->set) {
      // with folds to be put right between the pulls, every pull is made by itself
      for (int it = 0; it < s->its; it++) {
        solve(s->links + s->pairs * 10, s->last);
        if (it < 2) folds(s, 0.25);
        if (it >= s->its - 2) push(s);
        if (s->back && it == s->its - 2) behind(s, 0.55);
      }
    } else {
      solve(s->links, s->pairs);
      push(s);
      if (s->back) behind(s, 0.55);
      solve(s->links + s->pairs * 10, s->last);
      push(s);
    }
    ok = ground(s);
  }
  for (int i = 0; i < n; i++) for (int k = 0; k < 3; k++) { s->p[i * 3 + k] = P[i * 4 + k]; s->q[i * 3 + k] = Q[i * 4 + k]; }
  return ok;
}
// ---- the refined sheet, two vertices to a thread space each way
#define MAXR 128
#define CLOTH_DEEP 28 // as in anim.js
static double K[3][MAXR + 4] __attribute__((aligned(16))), W[4][3][MAXR + 4] __attribute__((aligned(16))), V[3][3][MAXR + 4] __attribute__((aligned(16)));
I double sp(double a, double b, double c, double d, double t) {
  return 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
}
I v half(v a, v b, v c, v d) {
  const v two = wasm_f64x2_const_splat(2), three = wasm_f64x2_const_splat(3), four = wasm_f64x2_const_splat(4), five = wasm_f64x2_const_splat(5), h = wasm_f64x2_const_splat(0.5);
  v x = wasm_f64x2_add(wasm_f64x2_mul(two, b), wasm_f64x2_mul(wasm_f64x2_sub(c, a), h));
  v y = wasm_f64x2_sub(wasm_f64x2_add(wasm_f64x2_sub(wasm_f64x2_mul(two, a), wasm_f64x2_mul(five, b)), wasm_f64x2_mul(four, c)), d);
  v z = wasm_f64x2_add(wasm_f64x2_sub(wasm_f64x2_sub(wasm_f64x2_mul(three, b), a), wasm_f64x2_mul(three, c)), d);
  x = wasm_f64x2_add(x, wasm_f64x2_mul(y, wasm_f64x2_const_splat(0.25)));
  return wasm_f64x2_mul(h, wasm_f64x2_add(x, wasm_f64x2_mul(z, wasm_f64x2_const_splat(0.125))));
}
// one row of knots, refined along itself
static void along(const float *p, int nx, double (*w)[MAXR + 4]) {
  for (int c = 0; c < 3; c++) {
    double *k = K[0] + 1, *o = w[c];
    for (int i = 0; i < nx; i++) k[i] = p[i * 3 + c];
    k[-1] = k[0]; k[nx] = k[nx - 1];
    int i = 0;
    for (; i < nx - 1; i += 2) {
      v b = wasm_v128_load(k + i), m = half(wasm_v128_load(k + i - 1), b, wasm_v128_load(k + i + 1), wasm_v128_load(k + i + 2));
      wasm_v128_store(o + i * 2, wasm_i64x2_shuffle(b, m, 0, 2));
      wasm_v128_store(o + i * 2 + 2, wasm_i64x2_shuffle(b, m, 1, 3));
    }
    for (i = 0; i < nx - 1; i++) if (k[i] == 0) o[i * 2] = sp(k[i - 1], k[i], k[i + 1], k[i + 2], 0);
    o[nx * 2 - 2] = sp(k[nx - 3 < 0 ? -1 : nx - 3], k[nx - 2], k[nx - 1], k[nx - 1], 1);
  }
}
#define SOA(a, i) wasm_v128_load((a) + (i))
__attribute__((export_name("refine"))) void refine(Sheet *s) {
  const int nx = s->nx, ny = s->ny, rx = nx * 2 - 1, ry = ny * 2 - 1;
  float *vd = s->vd;
  v low = wasm_f32x4_const_splat(__builtin_inff()), high = wasm_f32x4_const_splat(-__builtin_inff());
  int source = 0;
  for (int j = 0; j <= ry; j++) {
    if (j < ry) {
      const int b = j == ry - 1 ? ny - 2 : j >> 1, end = b + 2 < ny ? b + 2 : ny - 1;
      for (; source <= end; source++) along(s->p + source * nx * 3, nx, W[source & 3]);
      double (*A)[MAXR + 4] = W[(b ? b - 1 : 0) & 3], (*B)[MAXR + 4] = W[b & 3], (*C)[MAXR + 4] = W[(b + 1) & 3], (*D)[MAXR + 4] = W[end & 3], (*O)[MAXR + 4] = V[j % 3];
      for (int c = 0; c < 3; c++) {
        double *a = A[c], *k = B[c], *e = C[c], *d = D[c], *o = O[c] + 1;
        if (j == ry - 1) for (int i = 0; i < rx; i++) o[i] = (float)sp(a[i], k[i], e[i], d[i], 1);
        else if (j & 1) for (int i = 0; i < rx; i += 2) wasm_v128_store(o + i, lo(wasm_f32x4_demote_f64x2_zero(half(SOA(a, i), SOA(k, i), SOA(e, i), SOA(d, i)))));
        else for (int i = 0; i < rx; i++) o[i] = (float)(k[i] != 0 ? k[i] : sp(a[i], k[i], e[i], d[i], 0));
        o[-1] = o[0]; o[rx] = o[rx - 1];
      }
    }
    if (!j) continue;
    // the row before has both its neighbours now
    const int at = j - 1;
    double (*U)[MAXR + 4] = V[(at ? at - 1 : 0) % 3], (*M)[MAXR + 4] = V[at % 3], (*L)[MAXR + 4] = V[(j < ry ? j : at) % 3];
    float *o = vd + at * rx * 11;
    for (int i = 0; i < rx; i += 2, o += 22) {
      const double *mx = M[0] + 1 + i, *my = M[1] + 1 + i, *mz = M[2] + 1 + i;
      const v x = SOA(mx, 0), y = SOA(my, 0), z = SOA(mz, 0),
        tx = wasm_f64x2_sub(SOA(mx, 1), SOA(mx, -1)), ty = wasm_f64x2_sub(SOA(my, 1), SOA(my, -1)), tz = wasm_f64x2_sub(SOA(mz, 1), SOA(mz, -1)),
        bx = wasm_f64x2_sub(SOA(L[0] + 1, i), SOA(U[0] + 1, i)), by = wasm_f64x2_sub(SOA(L[1] + 1, i), SOA(U[1] + 1, i)), bz = wasm_f64x2_sub(SOA(L[2] + 1, i), SOA(U[2] + 1, i)),
        px = wasm_f64x2_sub(wasm_f64x2_mul(by, tz), wasm_f64x2_mul(bz, ty)), py = wasm_f64x2_sub(wasm_f64x2_mul(bz, tx), wasm_f64x2_mul(bx, tz)), pz = wasm_f64x2_sub(wasm_f64x2_mul(bx, ty), wasm_f64x2_mul(by, tx)),
        // how deep in a fold it lies, by the cloth three vertices to both sides of it, goes along as the length of the normal (Cloth.refine)
        len = wasm_f64x2_add(wasm_f64x2_sqrt(wasm_f64x2_add(wasm_f64x2_add(wasm_f64x2_mul(px, px), wasm_f64x2_mul(py, py)), wasm_f64x2_mul(pz, pz))), wasm_f64x2_const_splat(1e-12));
      const int l0 = i > 3 ? i - 3 : 0, l1 = i > 2 ? i - 2 : 0, r0 = i + 3 < rx ? i + 3 : rx - 1, r1 = i + 4 < rx ? i + 4 : rx - 1;
#define SIDES(c, o) wasm_f64x2_sub(wasm_f64x2_mul(wasm_f64x2_add(wasm_f64x2_make(M[c][l0 + 1], M[c][l1 + 1]), wasm_f64x2_make(M[c][r0 + 1], M[c][r1 + 1])), wasm_f64x2_const_splat(0.5)), o)
      const v deep = wasm_f64x2_add(wasm_f64x2_add(wasm_f64x2_mul(SIDES(0, x), px), wasm_f64x2_mul(SIDES(1, y), py)), wasm_f64x2_mul(SIDES(2, z), pz)),
        dark = wasm_f64x2_pmin(wasm_f64x2_const_splat(1), wasm_f64x2_pmax(wasm_f64x2_const_splat(-1), wasm_f64x2_mul(wasm_f64x2_div(deep, len), wasm_f64x2_const_splat(CLOTH_DEEP)))),
        k = wasm_f64x2_div(wasm_f64x2_add(wasm_f64x2_const_splat(2), dark), len), ux = wasm_f64x2_mul(px, k), uy = wasm_f64x2_mul(py, k), uz = wasm_f64x2_mul(pz, k);
#define F32(a) wasm_f32x4_demote_f64x2_zero(a)
      const v
        xy = wasm_i32x4_shuffle(F32(x), F32(y), 0, 4, 1, 5), zn = wasm_i32x4_shuffle(F32(z), F32(ux), 0, 4, 1, 5),
        nn = wasm_i32x4_shuffle(F32(uy), F32(uz), 0, 4, 1, 5), tt = wasm_i32x4_shuffle(F32(tx), F32(ty), 0, 4, 1, 5), t3 = F32(tz),
        a = wasm_i64x2_shuffle(xy, zn, 0, 2), b = wasm_i64x2_shuffle(xy, zn, 1, 3);
      wasm_v128_store(o, a);
      wasm_v128_store(o + 4, wasm_i64x2_shuffle(nn, tt, 0, 2));
      wasm_v128_store32_lane(o + 8, t3, 0);
      low = wasm_f32x4_pmin(low, a); high = wasm_f32x4_pmax(high, a);
      if (i + 1 == rx) break;
      wasm_v128_store(o + 11, b);
      wasm_v128_store(o + 15, wasm_i64x2_shuffle(nn, tt, 1, 3));
      wasm_v128_store32_lane(o + 19, t3, 1);
      low = wasm_f32x4_pmin(low, b); high = wasm_f32x4_pmax(high, b);
    }
  }
  wasm_v128_store(s->box, low);
  wasm_v128_store(s->box + 4, high);
}

// The Long Kelp: everything the forest is made of. The place itself is described in docs/regions/kelp.md.
// Tall pieces run from the floor (y=0) to the hanging sea (y=44) and ride the region's one current ("The current" in that file).
// In leaves, sss above .4 is also how loosely a vertex flutters, so it grows from stem to tip.
// usage: baker/mk.sh env_kelp [-d] [only=trunk,stand]   (with only=, writes build/env_kelp_t.* and leaves the real pack alone)
#include "core.h"
#include "mats.h"
#include <map>
using std::map;
bool gDraft = false;
static const F SEA = 44;
static const V3 Y(0, 1, 0);

// ───────────── solids: distance fields, meshed and shaded by core.h
static vector<Part> P;
static Part &part(const string &n, function<F(V3)> f, PaintFn pt, V3 lo, V3 hi, F h, int tris, int layer, F scale, bool sharp = true) {
  Part a;
  a.name = n, a.f = f, a.paint = pt, a.lo = lo, a.hi = hi, a.h = h, a.tris = tris, a.layer = layer, a.scale = scale, a.sharp = sharp, a.err = .05f, a.skin = rigid(0);
  P.push_back(a);
  return P.back();
}
static Mesh solid(const string &n, F ao, bool ground = true) {
  Mesh m = buildParts(n, P, ao, 96, ground, ground ? 1 : 0);
  m.skinned = false;
  P.clear();
  return m;
}
static void append(Mesh &A, const Mesh &B) {
  uint32_t b = (uint32_t)A.p.size();
  auto add = [](auto &x, const auto &y) { x.insert(x.end(), y.begin(), y.end()); };
  add(A.p, B.p), add(A.n, B.n), add(A.c, B.c), add(A.ao, B.ao), add(A.sk, B.sk), add(A.layer, B.layer), add(A.scale, B.scale), add(A.cv, B.cv);
  for (auto i : B.idx) A.idx.push_back(i + b);
}

// ───────────── leaves, thin stalks and bladders: built point by point
struct Geo {
  Mesh M;
  vector<char> shut; // 1 where the surface is closed (stalk, fruit), 0 for a leaf
  Geo() { M.skinned = false; }
  uint32_t at() { return (uint32_t)M.p.size(); }
  void v(V3 p, V3 n, const Paint &c, int layer, F scale) {
    M.p.push_back(p), M.n.push_back(n), M.c.push_back(c), M.ao.push_back(1), M.sk.push_back(Skin()), M.cv.push_back(0);
    M.layer.push_back(c.layer >= 0 ? c.layer : layer), M.scale.push_back(c.scale > 0 ? c.scale : scale);
    shut.push_back(0);
  }
  void close(uint32_t from) { std::fill(shut.begin() + from, shut.end(), 1); }
  void tri(uint32_t a, uint32_t b, uint32_t c) {
    V3 n = M.n[a] + M.n[b] + M.n[c];
    if (dot(cross(M.p[b] - M.p[a], M.p[c] - M.p[a]), n) < 0) std::swap(b, c);
    M.idx.insert(M.idx.end(), {a, b, c});
  }
  // rows of points: n across, m along. wrap joins the last column to the first
  void grid(uint32_t base, int across, int along, bool wrap) {
    for (int i = 0; i + 1 < along; i++)
      for (int k = 0; k < (wrap ? across : across - 1); k++) {
        uint32_t a = base + i * across + k, b = base + i * across + (k + 1) % across, c = a + across, d = b + across;
        tri(a, b, c), tri(b, d, c);
      }
  }
};
// a stalk or rope as a plain tube
static void tube(Geo &g, const vector<V3> &p, const vector<F> &r, int sides, PaintFn pt, int layer, F scale, bool cap = false) {
  int n = (int)p.size();
  uint32_t b = g.at();
  V3 hint(0, 0, 1);
  for (int i = 0; i < n; i++) {
    V3 t = norm(p[min(i + 1, n - 1)] - p[max(i - 1, 0)]), x = norm(cross(t, hint)), z = cross(x, t);
    hint = z;
    for (int s = 0; s < sides; s++) {
      F a = s * TAU / sides;
      V3 N = x * cosf(a) + z * sinf(a), q = p[i] + N * r[i];
      g.v(q, N, pt(Ctx{q, N, 1, 0, 0, 1}), layer, scale);
    }
  }
  g.grid(b, sides, n, true);
  if (cap) {
    V3 t = norm(p[n - 1] - p[n - 2]), q = p[n - 1] + t * r[n - 1] * .5f;
    uint32_t c = g.at();
    g.v(q, t, pt(Ctx{q, t, 1, 0, 0, 1}), layer, scale);
    for (int s = 0; s < sides; s++) g.tri(b + (n - 1) * sides + s, b + (n - 1) * sides + (s + 1) % sides, c);
  }
  g.close(b);
}
struct Leaf {
  F L = 1.6f, W = .2f;          // length, half width
  F up = .5f, droop = 2.4f;     // how it leaves the stem, how fast it falls
  F ruf = .3f, twist = .8f, side = .5f; // frill of the edge, turning about itself, wandering sideways
  int seg = 7, acr = 3;
  F old = .2f;                  // 0 fresh green, 1 last year's
  F f0 = .42f, f1 = .95f;       // flutter at stem and tip
  F torn = .25f;
  F strap = 0;                  // 0 lance, 1 long parallel sides
};
static Paint leafPaint(V3 p, F t, F u, F old, F k) {
  Paint o;
  F n = fbm(p * 1.7f + V3(k)), n2 = noise(p * 7.f + V3(k * 3, 1, 5));
  V3 green = mix(hex(0x1f2e12), hex(0x66802c), sat(.42f + n * 1.1f + n2 * .25f)), brown = mix(hex(0x2b2212), hex(0x806a2a), sat(.45f + n * 1.2f + n2 * .3f));
  o.col = mix(green, brown, sat(old * .8f + ss(.6f, 1.f, t) * .35f + n * .5f));
  o.col = mix(o.col, hex(0xa39a48), ss(.55f, 1.f, fabsf(u)) * .28f);       // the frill is thin: honey
  o.col = mix(o.col, hex(0x20200f), ss(.22f, .0f, fabsf(u)) * .45f);       // midrib
  o.col = mix(o.col, hex(0x1a1a0e), ss(.12f, .0f, t) * .8f);               // dark where it joins the stem
  o.rough = .40f + .1f * n2;
  return o;
}
// returns the tip
static V3 leaf(Geo &g, V3 root, V3 dir, const Leaf &o, int id) {
  dir = norm(V3(dir.x, 0, dir.z));
  V3 d = norm(dir * cosf(o.up) + Y * sinf(o.up)), S = norm(cross(Y, dir)), p = root;
  F ph = h1(id, 3) * TAU, k = h1(id, 9) * 20;
  int m = o.seg + 1;
  vector<V3> q(m * o.acr);
  for (int i = 0; i < m; i++) {
    F t = i / (F)o.seg;
    F lance = sinf(PI * powf(min(t * .94f + .06f, 1.f), .62f)) + .05f, strap = .16f + .84f * ss(.0f, .22f, t) * (1 - ss(.72f, 1.02f, t));
    F w = o.W * mix(lance, strap, o.strap) * (1 + o.torn * noise(V3(t * 5, k, 1.3f)) * ss(.2f, .8f, t) * 2);
    F a = o.twist * (t * (h1(id, 4) - .5f) * 2.f + .35f * sinf(t * 4.f + ph));
    V3 s = S * cosf(a) + cross(d, S) * sinf(a), n = cross(s, d);
    for (int j = 0; j < o.acr; j++) {
      F u = o.acr == 1 ? 0 : j / (F)(o.acr - 1) * 2 - 1;
      F lift = w * (.30f * fabsf(u) + o.ruf * sinf(t * o.L * 7.5f + ph + u * 1.1f) * powf(fabsf(u), 1.5f));
      q[i * o.acr + j] = p + s * (u * w) + n * lift;
    }
    F st = o.L / o.seg;
    p += d * st;
    d = norm(d + V3(0, -o.droop * st / max(o.L, .5f) * (1.f + .4f * h1(id, i, 2)), 0) + S * ((noise(V3(t * 3 + k, 2, k)) * o.side) * st));
    S = norm(S - d * dot(S, d));
  }
  uint32_t b = g.at();
  for (int i = 0; i < m; i++)
    for (int j = 0; j < o.acr; j++) {
      auto Q = [&](int a, int c) { return q[clamp(a, 0, m - 1) * o.acr + (int)clamp(c, 0, o.acr - 1)]; };
      V3 n = norm(cross(Q(i + 1, j) - Q(i - 1, j), Q(i, j + 1) - Q(i, j - 1)));
      F t = i / (F)o.seg, u = j / (F)(o.acr - 1) * 2 - 1;
      Paint c = leafPaint(q[i * o.acr + j], t, u, o.old, k);
      c.sss = mix(o.f0, o.f1, powf(t, .8f));
      g.v(q[i * o.acr + j], n, c, L_LEAF, 1.1f);
    }
  g.grid(b, o.acr, m, false);
  return p;
}
// an air-bladder: a drop with its neck at c, pointing along up. ripe 0 green .. 1 honey; glow 0 dead
static void bladder(Geo &g, V3 c, V3 up, F r, F glow, F ripe, int rings = 5, int sides = 7, F flex = .0f) {
  up = norm(up);
  V3 x = norm(fabsf(up.y) < .9f ? cross(up, Y) : cross(up, V3(1, 0, 0))), z = cross(x, up);
  uint32_t b = g.at();
  F L = r * 2.9f;
  for (int i = 0; i <= rings; i++) {
    F t = i / (F)rings, w = r * (i == 0 ? .16f : i == rings ? .05f : powf(sinf(PI * powf(t, 1.35f)), .75f));
    F nt = i == 0 ? -.3f : i == rings ? 1.f : -cosf(PI * powf(t, 1.35f)) * .8f;
    for (int s = 0; s < sides; s++) {
      F a = s * TAU / sides;
      V3 R = x * cosf(a) + z * sinf(a), n = norm(R * sqrtf(max(0.f, 1 - nt * nt)) + up * nt), p = c + up * (t * L) + R * w;
      Paint o;
      F v = noise(p * 26.f);
      o.col = mix(mix(hex(0x9fb542), hex(0xc8dc55), sat(.5f + v)), mix(hex(0xd99a35), hex(0xffcf62), sat(.5f + v)), ripe);
      o.col = mix(o.col, hex(0x4a4a1a), ss(.28f, .0f, t) * .85f);
      o.col = mix(o.col, hex(0x6b4a1a), ss(.86f, 1.f, t) * .6f);
      o.emis = glow * ss(.05f, .40f, t) * (1 - .6f * ss(.70f, 1.f, t)) * (.72f + .9f * sat(.5f + noise(p * V3(31, 9, 31) + V3((F)rings))));
      if (glow <= 0) o.col = o.col * V3(.5f, .45f, .4f);
      o.rough = .22f, o.sss = max(.38f, flex);
      g.v(p, n, o, L_WAX, 3.f);
    }
  }
  g.grid(b, sides, rings + 1, true);
  g.close(b);
}
// soft shadow on built geometry, both faces averaged, against everything in the piece
static void shade(Mesh &M, size_t from, const vector<char> &shut, F dist, bool ground, F deep = 1) {
  BVH b;
  b.build(M.p, M.idx);
  int R = gDraft ? 14 : 40;
#pragma omp parallel for schedule(dynamic, 256)
  for (int i = (int)from; i < (int)M.p.size(); i++) {
    F s = 0;
    int sides = shut[i - from] ? 1 : 2;
    for (int f = 0; f < sides; f++) {
      V3 n = f ? -M.n[i] : M.n[i];
      for (int r = 0; r < R; r++) {
        V3 d = cosDir(n, r, R, i), o = M.p[i] + n * (dist * .012f);
        F t = b.hit(o, d, dist);
        if (ground && d.y < 0 && o.y > 0) t = min(t, -o.y / d.y);
        s += min(1.f, t / dist);
      }
    }
    M.ao[i] = powf(s / (sides * R), 1.15f * deep);
  }
}
// a piece is a solid with grown parts added to it
static Mesh join(const string &name, Mesh solidPart, const Geo &g, F ao, bool ground = true) {
  size_t k = solidPart.p.size();
  Mesh m = solidPart;
  m.name = name, m.skinned = false;
  append(m, g.M);
  shade(m, k, g.shut, ao, ground);
  return m;
}

// ───────────── paints of the place
static Paint mStalk(const Ctx &c, F moss = 1) { // wet, nearly black, ridges worn to honey, shade gone violet
  Paint o;
  F n = fbm(c.p * V3(5, .8f, 5)), n2 = fbm(c.p * V3(17, 2.4f, 17) + V3(4));
  o.col = mix(hex(0x17150c), hex(0x453d20), sat(.42f + n * 1.4f + n2 * .5f));
  o.col = mix(o.col, hex(0x46501f), ss(.05f, .4f, fbm(c.p * 1.3f + V3(9))) * .55f);
  o.col = mix(o.col, hex(0x84703a), edgeW(c, .04f, .5f) * .6f);
  o.col = mix(o.col, hex(0x2a2038), cav(c) * .65f);
  o.rough = .46f + .2f * n2, o.sss = .10f;
  if (moss > 0) o = mossOn(c, o, moss * ss(3.2f, .1f, c.p.y + fbm(c.p * 1.1f) * 1.6f), 1.5f);
  return o;
}
static Paint mSlate(const Ctx &c, F moss = 1) { // the rock here: violet slate under moss
  Paint o;
  F n = fbm(c.p * 1.7f), n2 = fbm(c.p * 6.f + V3(3)), e = ss(.05f, .5f, c.cv2 + noise(c.p * 9) * .2f);
  o.col = mix(hex(0x2c2836), hex(0x5e586a), sat(.45f + n * 1.1f + n2 * .5f));
  o.col = mix(o.col, hex(0x8f8a92), e * .5f);
  o.col = mix(o.col, hex(0x1c1c18), ss(.1f, .42f, fbm(c.p * V3(5, .7f, 5) + V3(9))) * .5f);
  o.col = mix(o.col, hex(0x0f0b16), cav(c) * .75f);
  o.rough = .74f;
  return moss > 0 ? mossOn(c, o, moss, 1.4f) : o;
}
static Paint mCord(const Ctx &c) { // kelp rope, twice boiled, pale where it is dry
  Paint o = mRope(c);
  o.col = mix(o.col, hex(0xb7a06c), .35f + .3f * fbm(c.p * 7));
  o.col = mix(o.col, hex(0x2a2038), cav(c) * .5f);
  return o;
}
// slate: an egg broken along flat faces, bedded in thin layers. r = half sizes
static F slab(V3 p, V3 r, int seed) {
  F R = min(r.x, min(r.y, r.z)), d = sEll(p, r);
  if (d > R * 1.2f) return d * .8f;
  for (int i = 0; i < 9; i++) {
    V3 n = norm(h3(i, seed, 3) - V3(.5f)), e(n.x * r.x, n.y * r.y, n.z * r.z);
    d = smax(d, dot(p, n) - len(e) * mix(.60f, .88f, h1(i, seed, 4)), R * .07f);
  }
  V3 b = norm(V3(.35f * (h1(seed, 5) - .5f), 1, .5f * (h1(seed, 6) - .5f)));
  F y = dot(p, b) / R * 3.4f + 1.1f * noise(p * (1.1f / R) + V3((F)seed)), f = fract(y);
  d += R * .045f * (ss(.0f, .16f, f) - ss(.70f, 1.f, f)) * ss(-.25f, .35f, noise(p * (1.7f / R) + V3(seed + 9.f)));
  return (d - R * .06f * fbm(p * (2.6f / R) + V3((F)seed), 3)) * .8f;
}
static F barn(V3 p, F s, F keep) { // barnacles as bumps: size, how many
  Vor v = voro(p * (1 / s));
  if (h1(v.id & 1023, 5) > keep) return 0;
  return s * .42f * (1 - ss(.10f, .42f, v.f1)) - s * .26f * (1 - ss(.05f, .15f, v.f1));
}

// ───────────── the giant stalk: a twisted bundle that fans out into the sea like a vault
struct Bundle {
  int n, seed;
  F R, r, tw, fan, h0, wob;
  V3 axis(F y) const { return V3(wob * sinf(y * .23f + seed) * ss(0, 5, y), 0, wob * .8f * sinf(y * .19f + seed * 2.3f) * ss(0, 5, y)); }
  V3 at(int k, F y) const {
    F a = k * TAU / n + tw * min(y, 16.f) + seed + .5f * (h1(k, seed, 1) - .5f);
    F q = R * (.85f + .3f * h1(k, seed, 6)) * (1 + .9f * expf(-max(y, 0.f) * 1.1f)) + fan * powf(sat((y - h0) / (SEA - h0)), 1.9f) * (.55f + .9f * h1(k, seed, 2));
    return axis(y) + V3(cosf(a) * q, y, sinf(a) * q);
  }
  F rad(int k, F y) const {
    F b = r * (.78f + .44f * h1(k, seed, 3));
    return mix(b, b * .42f, ss(4, 34, y)) * (1 + .35f * expf(-max(y, 0.f) * 1.4f)) * (1 + .06f * sinf(y * 2.1f + k * 1.7f));
  }
};
struct Root {
  Tube t;
};
// a hand of roots: from the stem at height hs out to radius re, toes in the ground
static vector<Tube> hand(int m, int seed, F r0_, F hs0, F hs1, F re0, F re1, F thick, F sx = 1) {
  vector<Tube> T;
  for (int j = 0; j < m; j++) {
    F a = (j + .5f * h1(j, seed, 1)) * TAU / m, hs = mix(hs0, hs1, h1(j, seed, 2)), re = mix(re0, re1, powf(h1(j, seed, 3), .8f)), b = a + (h1(j, seed, 4) - .5f) * .9f;
    F th = thick * mix(.65f, 1.25f, h1(j, seed, 5));
    auto D = [&](F an, F q) { return V3(cosf(an) * q * sx, 0, sinf(an) * q); };
    V3 s = D(a, r0_) + Y * hs, m1 = D(mix(a, b, .3f), mix(r0_, re, .42f)) + Y * (hs * .74f + .10f), m2 = D(mix(a, b, .7f), mix(r0_, re, .80f)) + Y * (hs * .30f + .06f), e = D(b, re) - Y * .02f;
    T.push_back(spline({s, m1, m2, e, D(b + .06f, re * 1.12f) - Y * .16f}, {th * 1.1f, th, th * .86f, th * .66f, th * .4f}, 5));
    for (int q = 0; q < 2; q++) { // toes
      F c = b + (q ? .22f : -.24f) * (1.1f - .2f * re) + (h1(j, seed, 7 + q) - .5f) * .2f, le = re * mix(1.02f, 1.22f, h1(j, seed, 9 + q));
      T.push_back(spline({m2, mix(m2, D(c, le), .55f) + Y * .05f, D(c, le) - Y * .03f, D(c, le * 1.08f) - Y * .14f}, {th * .62f, th * .52f, th * .40f, th * .24f}, 4));
    }
  }
  return T;
}
static F tubes(const vector<Tube> &T, V3 p, F k) {
  F d = 9;
  for (auto &t : T) {
    F x = t(p);
    d = d > 8 ? x : smin(d, x, k);
  }
  return d;
}
// leaves and fruit up a stalk whose line is given by at(y)
static void dress(Geo &g, function<V3(F)> at, function<F(F)> rad, F y0, F y1, F step, F L, F W, F fruit, int seed, F glow, int seg = 5) {
  int i = 0;
  for (F y = y0 + step * h1(seed, 1); y < y1; i++) {
    F a = i * 2.39996f + seed * 1.7f + (h1(seed, i, 2) - .5f), up = y / SEA;
    V3 c = at(y), d(cosf(a), 0, sinf(a));
    bool hi = y > 13;
    Leaf o;
    o.L = L * mix(.7f, 1.35f, h1(seed, i, 3)) * mix(1.f, 1.15f, up), o.W = W * mix(.75f, 1.25f, h1(seed, i, 4)) * mix(1.f, 1.35f, up), o.up = mix(.2f, .75f, h1(seed, i, 5)), o.droop = mix(2.2f, 3.6f, h1(seed, i, 6)), o.seg = hi ? 3 : seg;
    o.old = mix(.32f, .0f, up) + (h1(seed, i, 7) - .5f) * .6f;
    V3 s = c + d * (rad(y) * .8f);
    F r = fruit * mix(.75f, 1.25f, h1(seed, i, 8));
    if (r > 0 && (!hi || i % 2)) {
      V3 u = norm(d * .8f + Y * .9f);
      bladder(g, s, u, r, h1(seed, i, 9) < glow ? mix(.55f, 1.f, h1(seed, i, 10)) : 0, h1(seed, i, 11), hi ? 2 : 5, hi ? 4 : 7);
      s = s + u * r * 1.2f;
    }
    leaf(g, s, d, o, seed * 131 + i);
    y += step * mix(.65f, 1.4f, h1(seed, i, 12)) * (hi ? 1.35f : 1);
  }
}

static vector<string> only;
static bool want(const string &n) {
  if (only.empty()) return true;
  for (auto &o : only)
    if (o == n) return true;
  return false;
}
static Pack *pk;
static int total = 0;
static bool look = false; // look: also ray-trace each piece to shots/p_NAME.png, no browser needed
static map<string, vector<View>> eyes;
static void out(Mesh m, F lod = .28f, int bits = 14) {
  m.skinned = false;
  V3 lo(1e9), hi(-1e9);
  for (auto &p : m.p)
    for (int a = 0; a < 3; a++) lo[a] = min(lo[a], p[a]), hi[a] = max(hi[a], p[a]);
  total += (int)m.p.size();
  printf("== %-14s %6d verts %6d tris  %.1f x %.1f x %.1f\n", m.name.c_str(), (int)m.p.size(), (int)m.idx.size() / 3, hi.x - lo.x, hi.y - lo.y, hi.z - lo.z);
  writeMesh(*pk, m, bits, 9, lod);
  if (look) {
    V3 a(max(lo.x, -7.f), max(lo.y, -1.5f), max(lo.z, -7.f)), b(min(hi.x, 7.f), min(hi.y, 7.f), min(hi.z, 7.f)), c = (a + b) * .5f;
    F d = len(b - a) * 1.55f;
    vector<View> v = eyes.count(m.name) ? eyes[m.name] : vector<View>{{.5f, .12f, d, c}, {2.6f, .2f, d, c}};
    preview(m, "shots/p_" + m.name + ".png", v, 420, 420, (int)v.size());
  }
}

// ═════════════ the pieces
typedef vector<V3> Path;
static PaintFn stalkUp(F y0, F y1) { // a stalk far overhead: honey comes into it as light does
  return [=](const Ctx &c) {
    Paint o = mStalk(c, 0);
    o.col = mix(o.col, hex(0x5d5230), .18f), o.col = mix(o.col, hex(0x666a2c), ss(y0, y1, c.p.y) * .6f), o.sss = .3f;
    return o;
  };
}
static void hang(Geo &g, V3 at, F ang, F L, F W, F old, int id, int seg = 9, int acr = 3, F strap = .8f) { // a leaf that simply hangs
  Leaf o;
  o.L = L, o.W = W, o.up = .35f, o.droop = 7.f, o.seg = seg, o.acr = acr, o.old = old, o.side = .35f, o.f1 = 1, o.strap = strap, o.ruf = .32f, o.twist = .55f;
  leaf(g, at, V3(sinf(ang), 0, cosf(ang)), o, id);
}
static function<F(V3)> stones(const vector<V3> &at, const vector<F> &r, int seed) {
  return [=](V3 p) {
    F d = 9;
    for (size_t i = 0; i < at.size(); i++) {
      V3 q = ry(p - at[i], i * 1.9f + seed);
      F R = r[i], bd = len(q) - R * 1.45f;
      d = min(d, bd > .25f ? bd : slab(q, V3(R * 1.25f, R * .82f, R), seed * 10 + (int)i));
    }
    return d;
  };
}
static Paint slateMoss(const Ctx &c) { return mSlate(c, .95f); }

static void trunk(const string &name, int seed, F size, int stems, F reach, bool rope) {
  Bundle B{stems, seed, .41f * size, .235f * size, .095f, 5.4f, 9, .34f};
  auto T = hand((int)(9 * size) + 4, seed, .36f * size, .6f, 2.7f * size, 1.1f * reach, 2.2f * reach, .125f * size);
  auto T2 = hand(9, seed + 50, .40f * size, .25f, 1.2f * size, .9f * reach, 1.7f * reach, .055f * size); // hair roots between
  vector<V3> rk;
  vector<F> rr;
  for (int i = 0; i < 5; i++) {
    F a = i * 1.37f + seed, q = reach * mix(.8f, 1.5f, h1(i, seed, 21));
    rk.push_back(V3(cosf(a) * q, .10f, sinf(a) * q)), rr.push_back(mix(.30f, .55f, h1(i, seed, 22)) * size);
  }
  F E = 2.55f * reach, top = 7.4f;
  auto stem = [=](V3 p) {
    F d = 9;
    for (int k = 0; k < B.n; k++) {
      V3 c = B.at(k, p.y);
      F f = k == 0 ? 1.25f : k == 2 ? .62f : 1, x = (len(V2(p.x - c.x, p.z - c.z)) - B.rad(k, p.y) * f) * .97f;
      d = d > 8 ? x : smin(d, x, .045f);
    }
    V3 a = B.axis(p.y);
    d = smin(d, len(V2(p.x - a.x, p.z - a.z)) - B.R * .72f * (1 - 1.3f * ss(5.2f, 7.f, p.y)), .06f);
    for (int k = 0; k < 2; k++) { // two thin ones climb the other way round
      F an = seed + k * 2.6f - .42f * p.y + .3f * sinf(p.y * .8f + k), q = (B.R + B.r * 1.02f) * (1 + .5f * expf(-max(p.y, 0.f) * 1.3f));
      V3 c = a + V3(cosf(an) * q, 0, sinf(an) * q);
      d = smin(d, (len(V2(p.x - c.x, p.z - c.z)) - (k ? .045f : .062f) * size * (1 - 1.4f * ss(5.6f, 7.2f, p.y))) * .9f, .02f);
    }
    return d;
  };
  part("stem", [=](V3 p) {
    F d = stem(p);
    if (p.y < 3.4f) d = smin(smin(d, tubes(T, p, .06f), .13f), tubes(T2, p, .02f), .05f);
    d -= (.020f * ridge(p * V3(3.1f, .5f, 3.1f) + V3(seed), 3) + .010f * noise(p * V3(11, 1.6f, 11))) * (1 - .8f * ss(6.2f, 7.3f, p.y));
    for (int k = 0; k < 7; k++) { // scars where leaves were cut
      F y = 1.f + k * .93f + h1(k, seed, 31) * .5f;
      V3 c = B.at((k * 3) % B.n, y), o = norm(c - B.axis(y)) * (B.rad((k * 3) % B.n, y) * .9f);
      F e = len((p - c - o) * V3(1, .75f, 1)) - .10f * size;
      if (e < .3f) d = smin(d, max(e, -(len(p - c - o * 2.f) - .085f * size)), .05f);
    }
    if (p.y < 1.5f) d -= barn(p, .10f, .34f * (1 - ss(.2f, 1.5f, p.y)));
    return smax(d * .85f, p.y - top, .02f);
  }, [](const Ctx &c) { return barnOn(c, mStalk(c), ss(1.3f, .1f, c.p.y) * .85f); }, V3(-E, -.15f, -E), V3(E, top + .1f, E), .038f * size, (int)(5200 * size), L_KELP, .8f);
  part("stones", stones(rk, rr, seed), slateMoss, V3(-E, -.15f, -E), V3(E, 1.1f, E), .045f, 640, L_STONE, .9f);
  if (rope) part("girdle", [=](V3 p) {
    F b = stem(p) - .012f, d = 9;
    for (int i = 0; i < 5; i++) d = min(d, len(V2(b, p.y - 2.75f - .052f * i - .016f * sinf(atan2f(p.x, p.z) * 2 + i * .6f))) - .026f);
    V3 k = norm(V3(.5f, 0, -1)) * (B.R + B.r + .02f) + B.axis(2.85f) + Y * 2.86f;
    d = smin(d, sEll(p - k, V3(.07f, .085f, .07f)), .03f);
    d = min(d, min(sCap(p, k, k + V3(.05f, -.62f, -.05f), .021f), sCap(p, k, k + V3(-.10f, -.38f, -.02f), .021f)));
    return d - .004f * sinf((p.y * 1.4f + p.x + p.z) * 90);
  }, mCord, V3(-1.1f, 2.1f, -1.1f), V3(1.1f, 3.15f, 1.1f), .021f, 900, L_ROPE, 3.f, false);
  Mesh m = solid(name, 1.5f);
  Geo g;
  for (int k = 0; k < B.n; k++) {
    F f = k == 0 ? 1.25f : k == 2 ? .62f : 1;
    Path p;
    vector<F> r;
    for (F y = top - .5f; y < SEA + .6f; y += y < 14 ? 1.6f : 2.9f) p.push_back(B.at(k, y)), r.push_back(B.rad(k, y) * f * (y < top ? .8f : 1.03f));
    tube(g, p, r, 6, stalkUp(14, 42), L_KELP, .8f);
    dress(g, [&](F y) { return B.at(k, y); }, [&](F y) { return B.rad(k, y) * f; }, 8.5f + k * .7f, SEA - .5f, 3.3f, 2.5f, .24f, .085f, seed * 17 + k, .75f);
  }
  for (int i = 0; i < 7; i++) { // long ones let down over the stem
    F y = mix(3.6f, 7.6f, h1(i, seed, 33)), a = i * 2.1f + seed;
    hang(g, B.axis(y) + V3(sinf(a), 0, cosf(a)) * (B.R + B.r * .8f) + Y * y, a, mix(1.6f, 3.2f, h1(i, seed, 34)), mix(.13f, .24f, h1(i, seed, 35)), h1(i, seed, 36) * .8f, 700 + seed * 20 + i, 7);
  }
  out(join(name, m, g, 2.2f));
}

// a wall of thin stalks out of one bank of roots, leaves hanging between them
static void stand(const string &name, int N, F W, int seed, int leaves) {
  auto foot = [=](int i) { return V3(mix(-W, W, (i + .5f) / (F)N) + (h1(i, seed, 41) - .5f) * .55f, 0, (h1(i, seed, 42) - .5f) * 1.35f); };
  auto at = [=](int i, F y) {
    F l = (h1(i, seed, 43) - .5f) * .075f, m = (h1(i, seed, 44) - .5f) * .06f, q = powf(sat((y - 6) / 38.f), 1.6f);
    return foot(i) + V3(l * y + .13f * sinf(y * .5f + i * 2.f) + q * (h1(i, seed, 45) - .5f) * 7.f, y, m * y + .12f * sinf(y * .43f + i * 1.3f) + q * (h1(i, seed, 46) - .5f) * 7.f);
  };
  auto rad = [=](int i, F y) { return mix(.075f, .29f, powf(h1(i, seed, 47), 1.7f)) * mix(1.f, .45f, ss(3, 30, y)) * (1 + .7f * expf(-max(y, 0.f) * 1.3f)); };
  vector<Tube> T;
  vector<V3> rk;
  vector<F> rr;
  for (int i = 0; i < N; i++) { // roots stride from stalk to stalk
    V3 f = foot(i);
    for (int k = 0; k < 4; k++) {
      F s = k & 1 ? 1 : -1, w = mix(.45f, 1.2f, h1(i, k, seed + 48)), hh = mix(.45f, 1.5f, h1(i, k, seed + 49)), z = (h1(i, k, seed + 50) - .5f) * 1.9f, th = mix(.04f, .11f, h1(i, k, seed + 51));
      V3 e = f + V3(s * w, -.1f, z);
      T.push_back(spline({f + Y * hh, f + V3(s * w * .35f, hh * .86f, z * .3f), f + V3(s * w * .8f, hh * .38f, z * .8f), e, e + V3(s * .15f, -.2f, z * .1f)}, {th, th, th * .9f, th * .75f, th * .5f}, 5));
    }
  }
  for (int i = 0; i < N - 1; i++) rk.push_back(V3(mix(-W, W, (i + h1(i, seed, 52)) / (N - 1.f)), .12f, (h1(i, seed, 53) - .5f) * 1.6f)), rr.push_back(mix(.25f, .58f, h1(i, seed, 54)));
  F top = 5.6f, X = W + 1.15f;
  part("stems", [=](V3 p) {
    F d = 9;
    for (int i = 0; i < N; i++) {
      V3 c = at(i, p.y);
      F x = len(V2(p.x - c.x, p.z - c.z)) - rad(i, p.y);
      if (x > .5f) { d = min(d, x); continue; }
      F a = atan2f(p.x - c.x, p.z - c.z);
      x -= (.016f * sinf(a * 3 + p.y * 1.6f + i) + .012f * sinf(a * 5 - p.y * 2.2f)) * (1 - ss(4.4f, 5.5f, p.y)) - .010f;
      d = smin(d, x, .06f);
    }
    if (p.y < 1.9f) d = smin(d, tubes(T, p, .05f), .10f);
    d -= .010f * noise(p * V3(9, 1.8f, 9));
    if (p.y < 1.f) d -= barn(p, .08f, .30f * (1 - ss(.2f, 1.f, p.y)));
    return smax(d * .86f, p.y - top, .02f);
  }, [](const Ctx &c) { return barnOn(c, mStalk(c, 1.15f), ss(1.f, .1f, c.p.y) * .8f); }, V3(-X, -.15f, -1.75f), V3(X, top + .1f, 1.75f), .036f, 500 * N, L_KELP, .9f);
  part("stones", stones(rk, rr, seed), slateMoss, V3(-X, -.15f, -1.5f), V3(X, 1.1f, 1.5f), .045f, 95 * N, L_STONE, .9f);
  Mesh m = solid(name, 1.6f);
  Geo g;
  for (int i = 0; i < N; i++) {
    Path p;
    vector<F> r;
    for (F y = top - .5f; y < SEA + .6f; y += y < 12 ? 2.f : 4.f) p.push_back(at(i, y)), r.push_back(rad(i, y) * (y < top ? .72f : 1.f));
    tube(g, p, r, 5, stalkUp(10, 40), L_KELP, .9f);
    dress(g, [&](F y) { return at(i, y); }, [&](F y) { return rad(i, y); }, 7.5f + h1(i, 55) * 3, SEA - 1, 5.4f, 3.f, .27f, .08f, 300 + seed * 30 + i, .7f);
    for (int k = 0; k < 2; k++) hang(g, at(i, top + .12f), i + k * 2.6f, mix(.7f, 2.4f, h1(i, k, 62)), mix(.10f, .17f, h1(i, k, 63)), h1(i, k, 64) * .7f, 960 + seed * 40 + i * 2 + k, 6);
  }
  for (int i = 0; i < leaves; i++) { // these close the gaps at eye level, more to one side
    int k = (int)(powf(h1(i, seed, 56), 1.25f) * (N - .01f));
    F y = mix(2.8f, 7.4f, h1(i, seed, 57));
    hang(g, at(k, y), (i & 1 ? 0 : PI) + (h1(i, 58) - .5f) * 2.f, min(y - .3f, mix(2.f, 5.4f, h1(i, 59))), mix(.13f, .30f, h1(i, 60)), h1(i, 61) * .8f, 900 + seed * 40 + i, 9);
  }
  out(join(name, m, g, 1.6f));
}

// a low wall: roots over boulders, no stalks, moss along the top
static void rootwall() {
  vector<Tube> T;
  vector<V3> rk;
  vector<F> rr;
  for (int i = 0; i < 34; i++) {
    F x = mix(-2.1f, 2.1f, h1(i, 101)), H = mix(.8f, 2.6f, powf(h1(i, 102), .8f)) * (1 - .30f * fabsf(x) / 2.1f), w = mix(.5f, 1.35f, h1(i, 103)) * (i & 1 ? 1 : -1), z = (h1(i, 104) - .5f) * .7f, z2 = z + (h1(i, 105) - .5f) * 1.9f, th = mix(.05f, .22f, powf(h1(i, 106), 1.9f));
    T.push_back(spline({V3(x - w * .75f, -.15f, z - (z2 - z) * .6f), V3(x - w * .52f, H * .55f, z - (z2 - z) * .3f), V3(x, H, z), V3(x + w * .55f, H * .62f, mix(z, z2, .6f)), V3(x + w, -.15f, z2)}, {th * .7f, th * .95f, th * 1.1f, th * .9f, th * .55f}, 7));
  }
  for (int i = 0; i < 7; i++) rk.push_back(V3(mix(-2.1f, 2.1f, (i + .5f) / 7.f) + (h1(i, 107) - .5f) * .4f, mix(.25f, 1.15f, h1(i, 108)), (h1(i, 109) - .5f) * .6f)), rr.push_back(mix(.5f, .95f, h1(i, 110)));
  part("roots", [=](V3 p) {
    F d = tubes(T, p, .06f) - .016f * ridge(p * 2.3f, 3) - .010f * noise(p * 8.f);
    if (p.y < 1.2f) d -= barn(p, .09f, .3f * (1 - ss(.2f, 1.2f, p.y)));
    return d * .85f;
  }, [](const Ctx &c) { return barnOn(c, mStalk(c, 1.4f), ss(1.1f, .1f, c.p.y) * .8f); }, V3(-3.5f, -.15f, -1.7f), V3(3.5f, 2.75f, 1.7f), .036f, 3400, L_KELP, 1.f);
  part("stones", stones(rk, rr, 4), slateMoss, V3(-3.4f, -.15f, -1.6f), V3(3.4f, 2.2f, 1.6f), .048f, 1000, L_STONE, .8f);
  Mesh m = solid("kel_rootwall", 1.4f);
  Geo g;
  for (int i = 0; i < 16; i++) {
    F x = mix(-2.2f, 2.2f, h1(i, 111)), y = mix(1.3f, 2.4f, h1(i, 112)) * (1 - .25f * fabsf(x) / 2.2f);
    hang(g, V3(x, y, (i & 1 ? .25f : -.25f)), (i & 1 ? 0 : PI) + (h1(i, 113) - .5f), y * mix(.5f, .9f, h1(i, 114)), mix(.08f, .16f, h1(i, 115)), h1(i, 116), 1700 + i, 6);
  }
  out(join("kel_rootwall", m, g, 1.2f));
}

// a boulder held in a fist of roots
static void boulder() {
  auto T = hand(8, 131, .12f, 1.02f, 1.12f, .72f, 1.02f, .085f, 1.2f);
  auto rk = [](V3 p) { return slab(ry(p - V3(0, .42f, 0), .6f), V3(.92f, .62f, .74f), 13); };
  part("stone", [=](V3 p) { return min(rk(p), slab(p - V3(.95f, .10f, .55f), V3(.34f, .24f, .3f), 14)); }, slateMoss, V3(-1.35f, -.1f, -1.1f), V3(1.45f, 1.15f, 1.15f), .036f, 900, L_STONE, 1.f);
  part("fist", [=](V3 p) { return smin(tubes(T, p, .05f), sEll(p - V3(0, 1.08f, 0), V3(.2f, .13f, .17f)), .1f) * .85f - .008f * noise(p * 9); }, [](const Ctx &c) { return mStalk(c, 1.3f); }, V3(-1.6f, -.1f, -1.4f), V3(1.6f, 1.45f, 1.4f), .034f, 1000, L_KELP, 1.3f, false);
  Mesh m = solid("kel_boulder", .9f);
  Geo g;
  tube(g, {V3(0, 1.1f, 0), V3(.06f, 1.5f, .02f), V3(.02f, 1.95f, .05f)}, {.055f, .04f, .02f}, 6, stalkUp(9, 10), L_KELP, 2.f, true);
  for (int i = 0; i < 7; i++) hang(g, V3(.03f, mix(1.2f, 1.9f, h1(i, 132)), .02f), i * 2.4f, mix(.5f, 1.0f, h1(i, 133)), .07f, h1(i, 134) * .7f, 1750 + i, 6);
  out(join("kel_boulder", m, g, .8f));
}

// broad leaves let down from the sea on three stalks, from seven and a half metres up to a hand above the floor
static void curtain() {
  Geo g;
  auto at = [](int k, F y) { return V3((k - 1) * 1.55f + .25f * sinf(y * .3f + k * 2), y, .18f * sinf(y * .4f + k)); };
  for (int k = 0; k < 3; k++) {
    Path p;
    vector<F> r;
    for (F y : {-.6f, .5f, 2.f, 5.f, 9.f, 15.f, 22.f, 30.f, 37.5f}) p.push_back(at(k, y)), r.push_back(mix(.055f, .035f, sat(y / 30)));
    tube(g, p, r, 5, stalkUp(-5, 25), L_KELP, 2.f, false);
    dress(g, [&](F y) { return at(k, y); }, [](F) { return .04f; }, 2.5f + k, 34, 4.2f, 2.8f, .24f, .08f, 180 + k, .7f);
  }
  for (int i = 0; i < 12; i++) {
    F u = (i + .5f) / 12.f;
    hang(g, V3(mix(-2.1f, 2.1f, u) + (h1(i, 141) - .5f) * .2f, mix(-.35f, .35f, h1(i, 142)), (h1(i, 143) - .5f) * .35f), (i & 1 ? 0 : PI) + (h1(i, 144) - .5f) * .8f, mix(5.6f, 7.4f, h1(i, 145)), mix(.24f, .38f, h1(i, 146)), h1(i, 147) * .7f, 1800 + i, 11, i % 3 ? 3 : 5, .9f);
  }
  for (int i = 0; i < 6; i++) hang(g, V3(mix(-1.9f, 1.9f, h1(i, 148)), .1f, i & 1 ? .4f : -.4f), i & 1 ? 0 : PI, mix(2.4f, 5.f, h1(i, 149)), mix(.10f, .2f, h1(i, 150)), .3f + h1(i, 151) * .7f, 1830 + i, 9);
  for (auto &p : g.M.p) p.y += 7.45f;
  Mesh m;
  out(join("kel_curtain", m, g, 1.2f), .3f);
}

// lantern-kelp: whips with a glowing bulb and a head of ribbons
static void bull(const string &name, const vector<F> &H, int seed, F spread) {
  auto T = hand(9, 77 + seed, .07f, .12f, .34f, .28f, .52f, .034f);
  part("foot", [=](V3 p) { return smin(tubes(T, p, .03f), sSphere(p - V3(0, .26f, 0), .085f), .06f) * .9f - .004f * noise(p * 22); }, [](const Ctx &c) { return mStalk(c, .8f); }, V3(-.75f, -.08f, -.75f), V3(.75f, .5f, .75f), .020f, 700, L_KELP, 2.f, false);
  part("stone", [=](V3 p) { return slab(p - V3(.05f, .05f, -.02f), V3(.44f, .24f, .36f), 40 + seed); }, slateMoss, V3(-.6f, -.08f, -.5f), V3(.65f, .35f, .5f), .026f, 260, L_STONE, 1.6f);
  Mesh m = solid(name, .5f);
  Geo g;
  int n = (int)H.size();
  for (int i = 0; i < n; i++) {
    F a = i * 2.2f + .5f + seed, l = spread * (.16f + .10f * i), big = sat(H[i] / 3.2f);
    Path p;
    vector<F> r;
    for (int s = 0; s <= 9; s++) {
      F t = s / 9.f, y = .2f + (H[i] - .2f) * t;
      p.push_back(V3(cosf(a) * (.05f + l * t * t * 2.2f) + .05f * sinf(t * 5 + i), y, sinf(a) * (.05f + l * t * t * 2.2f) + .05f * cosf(t * 4 + i * 2)));
      r.push_back(mix(.030f, .020f, t) * (1 + 1.2f * powf(t, 9.f)) * mix(.7f, 1.f, big));
    }
    tube(g, p, r, 6, [](const Ctx &c) { Paint o = mStalk(c, .3f); o.sss = .35f; return o; }, L_KELP, 2.5f);
    V3 u = norm(p[9] - p[8] + Y * .4f);
    F R = mix(.085f, .165f, big);
    bladder(g, p[9] - u * .02f, u, R, .85f, h1(i, seed, 70), 8, 11);
    V3 c = p[9] + u * (R * 2.75f), f = p[9] + u * R * 1.5f;
    printf("   fruit [%.2f, %.2f, %.2f, %.2f]\n", f.x, f.y, f.z, R);
    int nl = big > .5f ? 10 : 6;
    for (int k = 0; k < nl; k++) {
      F b = k * TAU / nl + h1(i, k, 72) * .5f;
      Leaf o;
      o.L = mix(1.1f, 2.0f, h1(i, k, seed + 73)) * mix(.5f, 1.f, big), o.W = mix(.045f, .085f, h1(i, k, 74)), o.up = mix(.35f, 1.1f, h1(i, k, 75)), o.droop = mix(3.6f, 5.2f, h1(i, k, 76)), o.seg = 8, o.ruf = .5f, o.old = .1f + .4f * h1(i, k, 77), o.f1 = 1, o.side = 1.2f;
      leaf(g, c, V3(cosf(b), 0, sinf(b)), o, 1200 + seed * 100 + i * 20 + k);
    }
  }
  out(join(name, m, g, .7f));
}

// ladder-kelp: a few thin stalks from the floor to the sea, leaf and fruit all the way
static void ladder() {
  Geo g;
  auto at = [](int k, F y) { F q = powf(sat(y / 44), 1.3f); return V3((h1(k, 161) - .5f) * .5f + (h1(k, 162) - .5f) * 5.f * q + .15f * sinf(y * .4f + k * 2), y, (h1(k, 163) - .5f) * .5f + (h1(k, 164) - .5f) * 5.f * q + .15f * cosf(y * .35f + k)); };
  for (int k = 0; k < 2; k++) {
    Path p;
    vector<F> r;
    for (F y = -.1f; y < SEA + .6f; y += y < 8 ? 1.6f : 4.f) p.push_back(at(k, y)), r.push_back(mix(.040f, .022f, sat(y / 30)));
    tube(g, p, r, 4, stalkUp(8, 36), L_KELP, 2.f);
    dress(g, [&](F y) { return at(k, y); }, [](F) { return .03f; }, .5f + k * .3f, 11, .95f, 1.75f, .17f, .05f, 200 + k, .6f, 5);
    dress(g, [&](F y) { return at(k, y); }, [](F) { return .03f; }, 11.5f, SEA, 3.6f, 2.9f, .27f, .07f, 220 + k, .7f, 4);
  }
  Mesh m;
  out(join("kel_ladder", m, g, 1.2f), .3f);
}

// sea-palm: knee-high, stiff stalk, mop of straps
static void palm() {
  Geo g;
  for (int i = 0; i < 5; i++) {
    F a = i * 2.4f, q = i ? mix(.22f, .5f, h1(i, 171)) : 0, H = mix(.18f, .62f, h1(i, 172)) * (i ? 1 : 1.15f);
    V3 b(cosf(a) * q, -.04f, sinf(a) * q), l((h1(i, 173) - .5f) * .3f, 0, (h1(i, 174) - .5f) * .3f), t = b + Y * H + l * H;
    tube(g, {b, mix(b, t, .5f) + l * .05f, t}, {.030f, .020f, .024f}, 5, [](const Ctx &c) { Paint o = mStalk(c, .5f); o.sss = .3f; return o; }, L_KELP, 3.f);
    int n = i ? 9 : 12;
    for (int k = 0; k < n; k++) {
      Leaf o;
      o.L = mix(.26f, .46f, h1(i, k, 175)) * (.7f + H), o.W = .026f, o.up = mix(.1f, 1.25f, h1(i, k, 176)), o.droop = mix(2.6f, 4.4f, h1(i, k, 177)), o.seg = 5, o.ruf = .5f, o.old = .15f + .3f * h1(i, 178), o.strap = .6f, o.torn = .1f;
      F c = k * TAU / n + i;
      leaf(g, t, V3(cosf(c), 0, sinf(c)), o, 2000 + i * 20 + k);
    }
  }
  Mesh m;
  out(join("kel_palm", m, g, .4f), .4f, 13);
}

// feather-weed: the violet one
static void fern() {
  Geo g;
  for (int i = 0; i < 9; i++) {
    F a = i * 2.4f, L = mix(.42f, .92f, h1(i, 181)) * (i < 3 ? 1.15f : 1), lean = mix(.35f, 1.0f, h1(i, 182));
    V3 d(cosf(a), 0, sinf(a)), g0 = norm(Y + d * lean * .5f), p = d * mix(.02f, .12f, h1(i, 183)) - Y * .03f, S = norm(cross(Y, d));
    const int N = 11;
    Path sp;
    for (int s = 0; s <= N; s++) sp.push_back(p), p += g0 * (L / N), g0 = norm(g0 + d * lean * .11f - Y * .035f * s / 4.f + S * (noise(V3(s * .4f, (F)i, 2)) * .22f));
    auto pt = [&](V3 q, F t) { Paint o; F n = noise(q * 9.f + V3((F)i)); o.col = mix(mix(hex(0x1f1430), hex(0x43285a), sat(.5f + n)), mix(hex(0x6f468a), hex(0xb58ab8), sat(.5f + n)), t); o.rough = .5f, o.sss = mix(.4f, .9f, t); return o; };
    vector<F> r;
    for (int s = 0; s <= N; s++) r.push_back(mix(.011f, .003f, s / (F)N));
    tube(g, sp, r, 3, [&](const Ctx &c) { return pt(c.p, .15f); }, L_KELP, 4);
    for (int s = 2; s <= N; s++)
      for (int sd = -1; sd <= 1; sd += 2) {
        F t = s / (F)N, w = L * .30f * sinf(PI * powf(t, .75f)) + .02f;
        V3 T = norm(sp[s] - sp[s - 1]), o = norm(S * (F)sd + T * .75f + cross(T, S) * .25f), n = norm(cross(o, T)), q = sp[s - 1], e = q + o * w - Y * (w * w * .5f), h = (T * .5f + n * .15f) * (L / N * .62f);
        uint32_t b = g.at();
        g.v(q - T * .002f, n, pt(q, .2f), L_KELP, 4), g.v(mix(q, e, .5f) + h, n, pt(e, .55f), L_KELP, 4), g.v(mix(q, e, .5f) - h * .6f, n, pt(e, .55f), L_KELP, 4), g.v(e, n, pt(e, 1), L_KELP, 4);
        g.tri(b, b + 1, b + 2), g.tri(b + 1, b + 3, b + 2);
      }
  }
  Mesh m;
  out(join("kel_fern", m, g, .35f), .4f, 13);
}

// ───────────── the dead. +z is the way they face
static const F BY[7] = {.60f, .84f, 1.10f, 1.33f, 1.50f, 1.70f, 1.955f};
static F figure(V3 p) { // a person standing asleep: feet together, arms crossed, head a little bowed
  V3 q(p.x, p.y, p.z * 1.18f), s(fabsf(p.x), p.y, p.z);
  F d = sCone(q, V3(0, .50f, .05f), V3(0, .62f, .0f), .062f, .078f);               // feet, toes down
  d = smin(d, sCone(q, V3(0, .62f, 0), V3(0, .98f, .040f), .080f, .125f), .06f);   // shins to knees
  d = smin(d, sCone(q, V3(0, .98f, .040f), V3(0, 1.27f, -.015f), .125f, .172f), .09f);
  d = smin(d, sEll(p - V3(0, 1.27f, -.02f), V3(.182f, .16f, .135f)), .08f);        // hips
  d = smin(d, sEll(p - V3(0, 1.62f, -.01f), V3(.192f, .27f, .132f)), .09f);        // ribs
  d = smin(d, sCap(p, V3(-.175f, 1.815f, -.02f), V3(.175f, 1.815f, -.02f), .076f), .075f);
  d = smin(d, sCone(s, V3(.232f, 1.79f, -.01f), V3(.252f, 1.50f, .035f), .068f, .058f), .045f);
  d = smin(d, sCone(p, V3(.252f, 1.50f, .035f), V3(-.075f, 1.645f, .150f), .056f, .042f), .035f);
  d = smin(d, sCone(p, V3(-.252f, 1.50f, .035f), V3(.095f, 1.575f, .160f), .056f, .042f), .035f);
  return smin(d, sCone(p, V3(0, 1.84f, -.03f), V3(0, 2.02f, .015f), .070f, .062f), .06f);
}
static F skull(V3 p) {
  V3 q = rx(p - V3(0, 2.115f, .035f), -.20f), s(fabsf(q.x), q.y, q.z);
  F h = sEll(q - V3(0, .025f, -.01f), V3(.092f, .120f, .112f));
  h = smin(h, sEll(q - V3(0, -.065f, .038f), V3(.062f, .068f, .066f)), .05f);
  h = smin(h, sCone(q, V3(0, .045f, .104f), V3(0, -.018f, .128f), .008f, .015f), .022f); // nose
  h = smin(h, sCap(s, V3(.012f, .050f, .100f), V3(.056f, .044f, .078f), .008f), .022f); // brow
  h = smax(h, -(len((s - V3(.036f, .018f, .118f)) * V3(.8f, 1.15f, 1)) - .024f), .026f); // sockets
  h = smin(h, sEll(s - V3(.034f, .016f, .088f), V3(.017f, .010f, .012f)), .014f);        // closed lids
  h = smin(h, sEll(q - V3(0, -.052f, .100f), V3(.024f, .010f, .012f)), .016f);           // lips
  return h;
}
static F wrapU(V3 p) { return fract(p.y * 3.3f + (p.x > 0 ? 1.f : -1.f) * p.x * 1.7f + .5f * p.z + .16f * noise(p * 3.f)); }
static F wrapped(V3 p) {
  F b = figure(p), y = p.y;
  for (int i = 0; i < 7; i++) b += .013f * expf(-powf((y - BY[i] - .03f * p.x) / .036f, 2.f));
  F u = wrapU(p), u2 = fract(y * 2.3f - p.x * 2.4f + .4f + .2f * noise(p * 2.3f + V3(4)));
  b -= .017f * (1 - u) * ss(.0f, .10f, u) + .009f * (1 - u2) * ss(.0f, .12f, u2);
  b -= .005f * sinf(atan2f(p.x, p.z) * 9 + y * 10 + 4 * noise(p * 3.f)) * ss(1.5f, .8f, y);
  // the hood: one leaf brought up over the crown and drawn in at the neck
  F hd = fabsf(sEll(p - V3(0, 2.125f, -.012f), V3(.128f, .180f, .150f)) - .006f * sinf(atan2f(p.x, p.z) * 8 + y * 9)) - .010f;
  hd = smax(hd, .118f - len((p - V3(0, 2.095f, .20f)) * V3(1.05f, .74f, .62f)), .016f);
  hd = smax(hd, 1.955f - y, .03f);
  return smin(b, hd, .03f);
}
static void shroud() {
  part("wrap", [](V3 p) { F r = figure(p); return r > .2f && p.y < 1.9f ? r - .05f : (wrapped(p) - .002f * noise(p * 30)) * .78f; }, [](const Ctx &c) {
    Paint o = mLeaf(c, V3(.050f, .050f, .017f));
    o.col = mix(o.col, hex(0x3f2c16), ss(-.15f, .3f, fbm(c.p * 3.1f + V3(5))) * .7f);
    o.col = mix(o.col, hex(0xb49d62), ss(.90f, 1.f, wrapU(c.p)) * .5f + edgeW(c, .15f, .6f) * .25f);
    o.col = mix(o.col, hex(0x241b30), cav(c) * .75f);
    o.rough = .46f, o.sss = .22f;
    return o;
  }, V3(-.40f, .40f, -.26f), V3(.40f, 2.34f, .28f), .0115f, 4300, L_LEAF, .8f);
  part("face", skull, [](const Ctx &c) { // a thin dry leaf drawn over the face, pale
    Paint o = mWax(c, V3(.46f, .38f, .22f));
    o.col = mix(o.col, hex(0x5c4c2c), ss(.0f, .35f, fbm(c.p * 14.f)) * .45f);
    o.col = mix(o.col, hex(0x2a1c22), cav(c) * .85f);
    o.rough = .55f, o.sss = .5f;
    return o;
  }, V3(-.12f, 1.95f, -.12f), V3(.12f, 2.28f, .22f), .0068f, 1000, L_CLOTH, 5.f);
  part("cord", [](V3 p) {
    F b = figure(p) - .017f, st = len(V2(p.x, p.z + .205f)) - .052f, w = smin(b, st, .06f), d = 9;
    for (int i = 0; i < 7; i++)
      for (int k = 0; k < 2; k++) {
        F y = BY[i] + (k ? .30f : -.06f) * p.x * (i < 6 ? 1 : 0) + (k ? .016f : 0) + .005f * noise(p * 7 + V3(i));
        d = min(d, len(V2(w, p.y - y)) - .0105f);
      }
    V3 s(fabsf(p.x), p.y, p.z);
    d = min(d, sCap(s, V3(.022f, .60f, .02f), V3(.10f, .30f, .02f), .0095f)); // the stone's sling
    d = min(d, sTorus(p - V3(0, .245f, .01f), .150f, .0105f));
    for (F y : {1.33f, 1.70f}) d = smin(d, sEll(p - V3(.03f, y, .178f), V3(.024f, .018f, .017f)), .01f);
    return d;
  }, [](const Ctx &c) { Paint o = mCord(c); o.col = mix(o.col, hex(0xc9b684), .5f); return o; }, V3(-.36f, .1f, -.30f), V3(.36f, 2.05f, .30f), .0092f, 1900, L_ROPE, 6.f, false);
  part("weight", [](V3 p) {
    V3 q = p - V3(0, .17f, .01f);
    F d = sEll(q, V3(.158f, .195f, .138f)) - .010f * fbm(q * 6, 3);
    return smax(d, -(fabsf(len(V2(q.x, q.y + .02f)) - .072f) - .008f + (q.z < 0 ? 1 : 0)), .008f) * .85f; // one ring cut in it: a sounding
  }, [](const Ctx &c) { Paint o = mSlate(c, .5f); o.col = mix(o.col, hex(0xa79c84), .5f); return o; }, V3(-.25f, -.1f, -.2f), V3(.25f, .42f, .22f), .016f, 420, L_STONE, 2.f);
  Mesh m = solid("kel_shroud", .5f, false);
  Geo g;
  auto line = [](F y) { return V3(.05f * sinf(y * .7f), y, -.205f + .03f * sinf(y * .9f + 1)); };
  Path p; // the stalk they ride: down into the ground wherever they hang, up into the sea
  vector<F> r;
  for (F y : {-26.f, -13.f, -5.f, -1.5f, 0.f, .8f, 1.6f, 2.4f, 3.4f, 5.f, 8.f, 13.f, 20.f, 29.f, SEA + .5f}) p.push_back(line(y)), r.push_back(y > 3 ? mix(.052f, .026f, sat(y / 44)) : .052f);
  tube(g, p, r, 6, [](const Ctx &c) { Paint o = mStalk(c, .25f); o.sss = .25f; return o; }, L_KELP, 2.2f);
  dress(g, line, [](F) { return .04f; }, 3.f, 20, 1.6f, 1.35f, .13f, .055f, 61, .45f);
  for (int i = 0; i < 8; i++) { // loose ends of the wrapping
    F a = i * 2.4f + .7f, y = mix(.66f, 1.75f, h1(i, 81));
    V3 d(sinf(a), 0, cosf(a)), s = V3(0, y, 0) + d * (y > 1.4f ? .17f : .11f);
    Leaf o;
    o.L = mix(.30f, .70f, h1(i, 82)), o.W = mix(.035f, .065f, h1(i, 83)), o.up = -.5f, o.droop = 4.f, o.old = .8f, o.seg = 5, o.ruf = .4f;
    leaf(g, s, d, o, 1500 + i);
  }
  // the breath: a thread from the lips, and it tugs upward
  Path np = {V3(0, 2.050f, .160f), V3(.004f, 2.060f, .185f), V3(.018f, 2.12f, .222f), V3(.036f, 2.24f, .238f), V3(.046f, 2.36f, .232f)};
  tube(g, np, {.0075f, .0055f, .0042f, .0042f, .006f}, 5, [](const Ctx &c) { Paint o; o.col = hex(0xb09a4a); o.rough = .4f; o.sss = .35f; return o; }, L_WAX, 3);
  bladder(g, V3(.046f, 2.355f, .232f), V3(.05f, 1, -.05f), .046f, 1.3f, .75f, 8, 12);
  printf("   breath [%.3f, %.3f, %.3f]\n", .05f, 2.43f, .229f);
  out(join("kel_shroud", m, g, .5f, false), .22f, 15);
}

// ───────────── things made by people
static const F LT = .020f; // a lath
static F cage(V3 p, F R, F H) { // a wicker lamp: hangs from its ring at the origin
  V3 q = p + V3(0, H * .5f + .09f, 0);
  F r = len(V2(q.x, q.z)), a = atan2f(q.x, q.z), y = q.y / (H * .5f), w = R * sqrtf(max(.04f, 1 - .72f * y * y)), d = 9;
  F k = TAU / 9, c = (floorf(a / k) + .5f) * k;
  V3 s = ry(q, -c);
  d = max(len(V2(s.x, (r - w) * .9f)) - .0088f, fabsf(q.y) - H * .5f);
  for (F h : {-.98f, -.42f, .18f, .72f}) d = min(d, len(V2(r - R * sqrtf(max(.04f, 1 - .72f * h * h)), q.y - h * H * .5f - .004f * sinf(a * 9))) - .0105f);
  d = min(d, max(fabsf(r - R * .50f + (q.y - H * .5f) * .9f) - .012f, fabsf(q.y - H * .5f - .025f) - .03f));
  return min(d, len(V2(len(V2(p.x, p.y + .025f)) - .028f, p.z)) - .0075f);
}
static Paint mWicker(const Ctx &c) {
  Paint o = mTimber(c, V3(.13f, .085f, .040f));
  o.col = mix(o.col, hex(0x2a2038), cav(c) * .4f);
  return o;
}
static Paint mDrift(const Ctx &c, F moss = .5f) { // driftwood: silver on top, dark in the grain
  Paint o = mTimber(c, V3(.12f, .085f, .055f));
  o.col = mix(o.col, hex(0x9a907a), ss(.1f, .8f, c.n.y * .5f + fbm(c.p * 3.f)) * .45f);
  o.col = mix(o.col, hex(0x2a2038), cav(c) * .5f);
  return moss > 0 ? mossOn(c, o, moss, 2.f) : o;
}
static void lampFruit(Geo &g, V3 ring, F R, F H, F r) { bladder(g, ring - Y * (H * .5f + .09f + r * 1.35f), Y, r, 1.1f, .85f, 8, 11); }

static void withy() {
  static const Tube pole = spline({V3(0, -.1f, 0), V3(.05f, .7f, .03f), V3(-.04f, 1.4f, -.02f), V3(.03f, 2.1f, .02f), V3(.16f, 2.62f, .0f), V3(.42f, 2.72f, .0f), V3(.52f, 2.56f, .0f)}, {.055f, .046f, .040f, .034f, .029f, .024f, .015f}, 8);
  part("pole", [](V3 p) { return (pole(p) - .006f * noise(p * V3(14, 3, 14)) - .012f * ss(.3f, .7f, noise(p * 3.1f))) * .9f; }, [](const Ctx &c) { return mDrift(c, .6f); }, V3(-.2f, -.05f, -.2f), V3(.65f, 2.85f, .2f), .017f, 700, L_WOOD, 2.5f, false);
  part("bind", [](V3 p) {
    F b = pole(p) - .004f, d = 9;
    for (int i = 0; i < 4; i++) d = min(d, len(V2(b, p.y - 1.62f - .026f * i)) - .013f);
    d = min(d, sCap(p, V3(.52f, 2.56f, 0), V3(.505f, 2.33f, 0), .007f));
    return min(d, sCap(p, V3(.03f, 1.62f, .05f), V3(.06f, 1.30f, .07f), .010f));
  }, mCord, V3(-.15f, 1.2f, -.12f), V3(.6f, 2.65f, .14f), .010f, 420, L_ROPE, 5.f, false);
  part("cage", [](V3 p) { return cage(p - V3(.505f, 2.33f, 0), .135f, .33f) * .9f; }, mWicker, V3(.33f, 1.86f, -.18f), V3(.68f, 2.36f, .18f), .0085f, 1500, L_WOOD, 6.f, false);
  part("stones", stones({V3(.16f, .06f, .10f), V3(-.15f, .05f, .08f), V3(.02f, .05f, -.17f)}, {.17f, .14f, .15f}, 6), slateMoss, V3(-.5f, -.05f, -.5f), V3(.5f, .3f, .5f), .022f, 330, L_STONE, 2.f);
  Mesh m = solid("kel_withy", .45f);
  Geo g;
  lampFruit(g, V3(.505f, 2.33f, 0), .135f, .33f, .075f);
  for (int i = 0; i < 3; i++) hang(g, V3(.10f + .05f * i, 2.50f + .06f * i, 0), i * 2.f, mix(.5f, .85f, h1(i, 191)), .045f, .8f, 2100 + i, 6);
  out(join("kel_withy", m, g, .5f));
}

// two living stalks bent together over the way and bound; the way out of a place
static void gate() {
  auto arch = [](int s) {
    F m = (F)s;
    return spline({V3(m * 3.25f, -.2f, -.05f * m), V3(m * 3.2f, 1.2f, 0), V3(m * 2.95f, 2.6f, .06f * m), V3(m * 2.1f, 3.95f, .10f * m), V3(m * .7f, 4.85f, .13f * m), V3(-m * .75f, 5.6f, .06f * m), V3(-m * 1.5f, 6.6f, 0), V3(-m * 1.75f, 7.6f, 0)}, {.36f, .27f, .24f, .215f, .19f, .175f, .165f, .16f}, 8);
  };
  static Tube A = arch(1), B = arch(-1);
  vector<Tube> T;
  for (int s = -1; s <= 1; s += 2)
    for (int i = 0; i < 9; i++) {
      F a = i * TAU / 9 + s, hs = mix(.35f, 1.35f, h1(i, s + 2, 201)), re = mix(.65f, 1.15f, h1(i, s + 2, 202)), th = mix(.045f, .095f, h1(i, s + 2, 203));
      V3 c(s * 3.22f, 0, 0), d(cosf(a), 0, sinf(a) * .85f);
      if (d.x * s < 0) re *= .62f; // keep the way clear
      T.push_back(spline({c + d * .2f + Y * hs, c + d * (re * .45f) + Y * (hs * .8f), c + d * (re * .85f) + Y * (hs * .28f), c + d * re - Y * .05f, c + d * (re * 1.12f) - Y * .2f}, {th, th, th * .85f, th * .7f, th * .45f}, 5));
    }
  part("stalks", [=](V3 p) {
    F d = smin(A(p), B(p), .05f);
    V3 q = p;
    if (p.y < 1.7f) d = smin(d, tubes(T, p, .05f), .10f);
    d -= .016f * ridge(p * 1.9f, 3) + .008f * noise(q * V3(8, 5, 8));
    if (p.y < 1.f) d -= barn(p, .08f, .3f * (1 - ss(.2f, 1.f, p.y)));
    return smax(d * .86f, p.y - 7.4f, .02f);
  }, [](const Ctx &c) { return barnOn(c, mStalk(c, 1.2f), ss(1.f, .1f, c.p.y) * .8f); }, V3(-4.5f, -.15f, -1.3f), V3(4.5f, 7.45f, 1.3f), .040f, 3200, L_KELP, 1.f);
  part("binding", [](V3 p) {
    F b = min(A(p), B(p)) - .012f, d = 9;
    V3 q = p - V3(0, 5.23f, 0);
    for (int i = 0; i < 5; i++) d = min(d, len(V2(b, q.x * .92f + (i - 2) * .062f + q.y * .25f)) - .030f), d = min(d, len(V2(b, q.x * .92f - (i - 2) * .062f - q.y * .3f)) - .028f);
    d = max(d, len(q) - .62f);
    d = min(d, sCap(p, V3(0, 5.0f, .15f), V3(0, 4.18f, .12f), .012f));
    return d - .004f * sinf((p.y + p.x + p.z) * 80);
  }, mCord, V3(-.7f, 4.1f, -.5f), V3(.7f, 5.9f, .5f), .021f, 800, L_ROPE, 3.f, false);
  part("cage", [](V3 p) { return cage(p - V3(0, 4.2f, .12f), .17f, .40f) * .9f; }, mWicker, V3(-.22f, 3.65f, -.1f), V3(.22f, 4.22f, .34f), .011f, 1100, L_WOOD, 5.f, false);
  Mesh m = solid("kel_gate", 1.3f);
  Geo g;
  lampFruit(g, V3(0, 4.2f, .12f), .17f, .40f, .095f);
  for (int s = -1; s <= 1; s += 2) {
    Path p;
    vector<F> r;
    for (F y = 7.0f; y < SEA + .6f; y += y < 12 ? 1.6f : 3.6f) p.push_back(V3(-s * (1.68f + .9f * sinf((y - 7) * .11f) + (y - 7) * .02f), y, .25f * sinf(y * .3f + s) * ss(7, 12, y))), r.push_back(mix(.135f, .07f, sat((y - 7) / 30)) * (y < 7.4f ? .85f : 1.08f));
    tube(g, p, r, 6, stalkUp(10, 38), L_KELP, 1.f);
    auto at = [&](F y) { F f = 0; for (size_t i = 0; i + 1 < p.size(); i++) if (y >= p[i].y && y <= p[i + 1].y) { f = (y - p[i].y) / (p[i + 1].y - p[i].y); return mix(p[i], p[i + 1], f); } return p.back(); };
    dress(g, at, [](F) { return .08f; }, 7.8f, SEA - 1, 3.6f, 2.4f, .22f, .08f, 240 + s, .75f);
  }
  for (int i = 0; i < 14; i++) { // fringe along the arch, longer at the sides
    F u = (i + .5f) / 14.f, x = mix(-2.75f, 2.75f, u), y = 5.05f - .235f * x * x + .10f;
    hang(g, V3(x, y - .12f, (i & 1 ? .12f : -.10f)), i & 1 ? 0 : PI, mix(.45f, .8f, h1(i, 204)) + .42f * fabsf(x), mix(.06f, .13f, h1(i, 205)), h1(i, 206) * .8f, 2200 + i, 6);
  }
  out(join("kel_gate", m, g, 1.2f));
}

// a rope across the way with washing on it: leaf, rag, shell, cork
static void line() {
  static Tube pa = spline({V3(-3.55f, -.1f, 0), V3(-3.42f, 1.6f, .05f), V3(-3.5f, 3.3f, -.04f), V3(-3.62f, 5.0f, 0)}, {.075f, .062f, .052f, .036f}, 6), pb = spline({V3(3.6f, -.1f, .1f), V3(3.5f, 1.5f, 0), V3(3.46f, 3.1f, .08f), V3(3.68f, 4.8f, .05f)}, {.070f, .060f, .050f, .034f}, 6);
  auto rp = [](F x) { F u = x / 3.6f; return V3(x, 4.02f + .66f * u * u, .05f * sinf(x * 1.3f)); };
  part("poles", [](V3 p) { return (min(pa(p), pb(p)) - .007f * noise(p * V3(12, 2.5f, 12)) - .014f * ss(.3f, .7f, noise(p * 2.6f))) * .9f; }, [](const Ctx &c) { return mDrift(c, .7f); }, V3(-3.8f, -.05f, -.3f), V3(3.85f, 5.1f, .3f), .025f, 900, L_WOOD, 2.f, false);
  part("feet", stones({V3(-3.4f, .08f, .25f), V3(-3.7f, .07f, -.2f), V3(-3.25f, .06f, -.15f), V3(3.75f, .08f, .3f), V3(3.45f, .07f, -.22f)}, {.24f, .2f, .15f, .25f, .19f}, 8), slateMoss, V3(-4.2f, -.05f, -.6f), V3(4.2f, .4f, .7f), .032f, 520, L_STONE, 1.6f);
  Mesh m = solid("kel_line", .8f);
  Geo g;
  PaintFn cord = [](const Ctx &c) { return mCord(c); };
  Path q;
  for (int i = 0; i <= 12; i++) q.push_back(rp(mix(-3.58f, 3.6f, i / 12.f)));
  tube(g, q, vector<F>(13, .019f), 5, cord, L_ROPE, 5);
  for (int s = 0; s < 2; s++) tube(g, {rp(s ? 3.6f : -3.58f), V3(s ? 4.7f : -4.7f, 2.2f, .3f), V3(s ? 5.4f : -5.4f, -.1f, .5f)}, {.016f, .016f, .016f}, 4, cord, L_ROPE, 5);
  for (int i = 0; i < 17; i++) {
    F x = mix(-3.2f, 3.2f, (i + .3f + .4f * h1(i, 211)) / 17.f);
    V3 a = rp(x);
    if (i % 5 == 3) { // a dead bladder or a cork, for noise
      bladder(g, a - Y * .28f, V3(0, 1, 0), .055f, 0, .5f, 5, 7);
      tube(g, {a, a - Y * .14f}, {.006f, .006f}, 3, cord, L_ROPE, 5);
    } else
      for (int k = 0; k < 2; k++) hang(g, a + V3(0, .01f, 0), k ? 0 : PI, mix(.45f, .85f, h1(i, k, 212)), mix(.08f, .15f, h1(i, 213)), mix(.3f, 1.f, h1(i, 214)), 2300 + i * 2 + k, 5);
  }
  out(join("kel_line", m, g, .9f));
}

// drying rack
static void rack() {
  static vector<Tube> T;
  T.clear();
  auto pole = [&](V3 a, V3 b, F r) { V3 m = mix(a, b, .5f) + V3(.03f, .02f, -.03f); T.push_back(spline({a, m, b}, {r, r * .92f, r * .7f}, 6)); };
  for (int s = -1; s <= 1; s += 2) pole(V3(s * 1.62f, -.1f, .62f), V3(s * 1.52f, 2.28f, -.12f), .048f), pole(V3(s * 1.60f, -.1f, -.62f), V3(s * 1.50f, 2.25f, .13f), .045f), pole(V3(s * 1.58f, .78f, .42f), V3(s * 1.56f, .74f, -.42f), .030f);
  pole(V3(-2.0f, 2.10f, 0), V3(2.05f, 2.06f, .0f), .046f), pole(V3(-1.85f, 1.22f, .27f), V3(1.8f, 1.26f, .28f), .030f), pole(V3(1.95f, -.05f, .85f), V3(1.25f, 2.65f, .18f), .034f);
  part("poles", [](V3 p) { return (tubes(T, p, .01f) - .006f * noise(p * 13.f) - .010f * ss(.3f, .7f, noise(p * 3.f))) * .9f; }, [](const Ctx &c) { return mDrift(c, .5f); }, V3(-2.15f, -.08f, -.8f), V3(2.2f, 2.8f, 1.f), .021f, 1500, L_WOOD | GRAIN_X, 2.f, false);
  part("lash", [](V3 p) {
    F b = tubes(T, p, .03f) - .008f, d = 9;
    for (V3 c : {V3(-1.51f, 2.1f, 0), V3(1.5f, 2.08f, 0)}) for (int i = 0; i < 4; i++) d = min(d, max(len(V2(b, p.x - c.x + (i - 1.5f) * .035f)) - .017f, len(p - c) - .17f)), d = min(d, max(len(V2(b, p.y - c.y + .03f + (i - 1.5f) * .035f)) - .016f, len(p - c) - .17f));
    // the head of a long rake
    return d;
  }, mCord, V3(-1.8f, 1.85f, -.3f), V3(1.8f, 2.35f, .3f), .016f, 700, L_ROPE, 4.f, false);
  part("rake", [](V3 p) { V3 q = p - V3(1.25f, 2.65f, .18f); F d = sCap(q, V3(-.26f, 0, 0), V3(.26f, 0, 0), .020f); for (int i = -3; i <= 3; i++) { V3 a(i * .08f, 0, 0); d = min(d, sCone(q, a, a + V3(0, .02f, .14f), .010f, .004f)); d = min(d, sCone(q, a + V3(0, .02f, .14f), a + V3(0, -.08f, .19f), .006f, .003f)); } return d * .9f; }, [](const Ctx &c) { return mIronRust(c); }, V3(.9f, 2.5f, .1f), V3(1.6f, 2.75f, .42f), .012f, 420, L_IRON, 3.f, false);
  Mesh m = solid("kel_rack", .7f);
  Geo g;
  for (int i = 0; i < 11; i++) {
    F x = mix(-1.38f, 1.38f, (i + .5f) / 11.f) + (h1(i, 221) - .5f) * .1f;
    if (i == 7) continue; // one is gone
    for (int k = 0; k < 2; k++) hang(g, V3(x, 2.12f, k ? .03f : -.03f), k ? 0 : PI, mix(.9f, 1.75f, h1(i, k, 222)), mix(.09f, .16f, h1(i, 223)), mix(.15f, 1.f, h1(i, 224)), 2400 + i * 2 + k, 6);
  }
  for (int i = 0; i < 5; i++) hang(g, V3(mix(-1.4f, 1.3f, h1(i, 225)), 1.25f, .29f), 0, mix(.5f, .85f, h1(i, 226)), .07f, .8f, 2440 + i, 4);
  out(join("kel_rack", m, g, .8f));
}

// a round boat of hide over laths
static F boat(V3 p, F th) { // rim at y=.56, th half the thickness of the shell
  F a = atan2f(p.x, p.z), y = p.y;
  V3 r(.98f, .60f, .80f);
  F o = sEll(p - V3(0, .60f, 0), r), sh = fabsf(o + .016f) - th;
  F lath = ss(.75f, .97f, cosf(p.x * 24)) + ss(.75f, .97f, cosf(p.z * 24));
  sh -= (o > 0 ? .003f : .008f) * sat(lath) - .003f * noise(p * 9);
  sh = smax(sh, y - .57f, .01f);
  F R = 1 / sqrtf(powf(sinf(a) / .98f, 2) + powf(cosf(a) / .80f, 2)), rr = len(V2(p.x, p.z));
  F rim = len(V2(rr - R + .01f, y - .57f)) - .036f - .010f * sinf(a * 34 + atan2f(y - .57f, rr - R) * 2);
  F seat = smax(sBox(p - V3(.05f, .47f, .0f), V3(.13f, .016f, .80f), .01f), rr - R + .03f, .01f);
  return min(sh, min(rim, seat));
}
static Paint mHide(const Ctx &c) { // tarred outside, bare laths inside
  bool in = sEll(c.p - V3(0, .60f, 0), V3(.96f, .58f, .78f)) < -.006f;
  Paint o = in ? mTimber(c, V3(.12f, .078f, .040f)) : mixP(mTar(c), mOilskin(c, V3(.075f, .045f, .022f)), .35f + .5f * fbm(c.p * 3.f));
  if (!in && c.p.y < .5f) o = mossOn(c, o, .7f, 2.f);
  if (c.p.y > .53f) o = mCord(c), o.layer = L_ROPE, o.scale = 3;
  else if (in) o.layer = L_WOOD, o.scale = 2;
  return o;
}
static Mesh boatMesh(F h, int tris, F th) {
  part("boat", [=](V3 p) { return boat(p, th) * .85f; }, mHide, V3(-1.1f, -.06f, -.95f), V3(1.1f, .66f, .95f), h, tris, L_OILSKIN, 1.6f);
  return solid("boat", .6f, false);
}
static void coracle() {
  Mesh b = boatMesh(.019f, 2300, .016f);
  b.name = "kel_coracle";
  out(b, .25f, 13);
}
static void coracles() { // four of them caught on one line like bells. origin at the mouth of the lowest
  Mesh b = boatMesh(.046f, 420, .036f), m;
  const F AT[5][5] = {{0, 0, 0, .10f, 1.25f}, {.95f, 2.0f, .35f, -.22f, 1.05f}, {-.90f, 3.5f, -.2f, .18f, 1.15f}, {.45f, 5.6f, -.75f, -.12f, .95f}, {-.45f, 7.2f, .6f, .25f, 1.0f}};
  for (int i = 0; i < 4; i++) {
    Mesh q = b;
    for (size_t k = 0; k < q.p.size(); k++) {
      auto T = [&](V3 v) { return ry(rx(rz(v, PI + AT[i][3]), .12f * (i - 2)), i * 1.9f); };
      q.p[k] = T(q.p[k] * AT[i][4]) + V3(AT[i][0], AT[i][1] + .58f, AT[i][2]), q.n[k] = T(q.n[k]);
    }
    append(m, q);
  }
  Geo g;
  PaintFn cord = [](const Ctx &c) { return mCord(c); };
  Path p;
  for (F y : {.5f, 2.f, 4.f, 6.f, 8.5f, 12.f, 18.f, 26.f, 34.f, SEA}) p.push_back(V3(.10f * sinf(y), y, .08f * cosf(y * 1.3f)));
  tube(g, p, vector<F>(p.size(), .030f), 5, cord, L_ROPE, 4);
  for (int i = 0; i < 4; i++) { V3 c(AT[i][0], AT[i][1] + .6f, AT[i][2]); tube(g, {c + Y * .02f, mix(c, V3(0, c.y + 1.2f, 0), .5f) + Y * .1f, V3(.10f * sinf(c.y + 1.2f), c.y + 1.2f, 0)}, {.016f, .016f, .016f}, 4, cord, L_ROPE, 5); }
  for (int i = 0; i < 12; i++) hang(g, V3(.1f * sinf(i), mix(1.f, 11.f, h1(i, 231)), 0), i * 2.4f, mix(.8f, 2.2f, h1(i, 232)), mix(.07f, .14f, h1(i, 233)), h1(i, 234), 2500 + i, 6);
  out(join("kel_coracles", m, g, 1.f, false), .3f);
}

// the kiln where they burned leaf to ash and ash to glass
static void kiln() {
  auto wall = [](V3 p) {
    F a = atan2f(p.x, p.z), r = len(V2(p.x, p.z)), H = 1.12f + .16f * sinf(a * 2 + 1) - .35f * ss(.6f, .0f, fabsf(a)) + .10f * noise(V3(a * 2, 3, 1)), y = p.y;
    F R = 1.42f - .20f * y, th = .27f;
    int row = (int)floorf(y / .165f);
    F u = a * R / .46f + row * .5f + h1(row, 241), f = fract(u) - .5f, v = fract(y / .165f) - .5f;
    int id = (int)floorf(u) * 31 + row * 7;
    F j = .04f * (h1(id, 242) - .5f), st = smax(fabsf(r - R - j) - th, max(y - H, -y - .1f), .04f);
    st += .032f * ss(.40f, .5f, fabsf(f)) + .032f * ss(.36f, .5f, fabsf(v)) - .02f * fbm(p * 4.f + V3((F)(id % 9)), 3);
    return smax(st, -(max(fabsf(p.x) - .40f, .0f - p.z) - 0.f), .06f); // the mouth
  };
  part("ring", [=](V3 p) { return wall(p) * .8f; }, [](const Ctx &c) { Paint o = mSlate(c, .8f); F in = ss(1.35f, 1.05f, len(V2(c.p.x, c.p.z))); o = sootOn(c, o, in * 1.3f + ss(.9f, .3f, fabsf(c.p.x)) * ss(.3f, 1.2f, c.p.z) * .6f); return o; }, V3(-1.95f, -.1f, -1.95f), V3(1.95f, 1.5f, 1.95f), .034f, 2600, L_STONE, 1.1f);
  part("ash", [](V3 p) { F r = len(V2(p.x, p.z)); return (p.y - .34f * (1 - ss(.3f, 1.25f, r)) - .10f - .06f * fbm(p * 3.f, 3)) * .7f + max(0.f, r - 1.25f); }, [](const Ctx &c) { Paint o = mSoot(c); o.col = mix(o.col, hex(0xb9b2a0), ss(-.2f, .3f, fbm(c.p * 4.f)) * .75f); return o; }, V3(-1.3f, -.05f, -1.3f), V3(1.3f, .6f, 1.3f), .05f, 420, L_SAND, 1.5f, false);
  part("glass", [](V3 p) { // what ran out of the mouth and set
    static Tube t1 = spline({V3(-.05f, .34f, .75f), V3(.02f, .22f, 1.3f), V3(.10f, .07f, 1.8f), V3(-.02f, .04f, 2.3f), V3(.22f, .02f, 2.75f)}, {.20f, .17f, .15f, .13f, .05f}, 6), t2 = spline({V3(.1f, .1f, 1.6f), V3(.40f, .04f, 1.95f), V3(.68f, .02f, 2.15f)}, {.12f, .10f, .04f}, 6);
    F d = smin(t1(V3(p.x, p.y * 1.5f, p.z)), t2(V3(p.x, p.y * 1.5f, p.z)), .08f) * .7f;
    for (int i = 0; i < 6; i++) d = smin(d, sSphere(p - V3((h1(i, 243) - .5f) * 1.1f, .03f, mix(1.6f, 2.8f, h1(i, 244))), mix(.03f, .08f, h1(i, 245))), .03f);
    return d - .012f * sinf(p.z * 26 + 4 * noise(p * 4.f));
  }, [](const Ctx &c) { Paint o = mGlass(c, V3(.010f, .020f, .008f)); o.col = mix(o.col, hex(0x3d4c22), ss(.05f, .5f, c.cv2) * .5f); o.sss = .12f; return o; }, V3(-.75f, -.03f, .5f), V3(.95f, .6f, 2.95f), .022f, 700, L_GLASS, 2.f, false);
  static vector<Tube> h;
  h.clear();
  for (int i = 0; i < 3; i++) h.push_back(spline({V3(-1.75f + .3f * i, -.05f, -.95f - .2f * i), V3(-1.45f + .28f * i, 1.4f, -.9f - .1f * i), V3(-1.05f + .16f * i, 3.3f - .5f * i, -.8f)}, {.027f, .024f, .02f}, 5));
  part("rakes", [](V3 p) { F d = tubes(h, p, .0f); for (int i = 0; i < 3; i++) { V3 e(-1.05f + .16f * i, 3.3f - .5f * i, -.8f); d = min(d, sCap(p, e + V3(-.22f, .02f, 0), e + V3(.22f, -.02f, .04f), .020f)); for (int k = -2; k <= 2; k++) d = min(d, sCone(p, e + V3(k * .1f, 0, 0), e + V3(k * .1f, -.05f, .17f), .010f, .004f)); } return d * .9f; }, [](const Ctx &c) { return mDrift(c, .3f); }, V3(-1.95f, -.05f, -1.6f), V3(-.4f, 3.45f, -.5f), .019f, 1000, L_WOOD, 2.5f, false);
  Mesh m = solid("kel_kiln", 1.f);
  out(m, .25f);
}

// ───────────── the great ones
static void fist() { // a boulder that came up with its root. origin under the stone
  auto rk = [](V3 p) { return slab(p - V3(0, 1.15f, 0), V3(1.42f, 1.16f, 1.22f), 21); };
  vector<Tube> T;
  for (int j = 0; j < 11; j++) {
    F a = (j + .5f * h1(j, 251)) * TAU / 11, th = mix(.085f, .19f, h1(j, 252)), dn = mix(.15f, 1.2f, h1(j, 253));
    auto D = [&](F an, F q, F y) { return V3(cosf(an) * q * 1.12f, y, sinf(an) * q); };
    F b = a + (h1(j, 254) - .5f) * .6f;
    T.push_back(spline({D(a, .22f, 3.1f), D(a, .62f, 2.62f), D(mix(a, b, .4f), 1.22f, 2.0f), D(mix(a, b, .7f), 1.46f, 1.30f), D(b, 1.18f, .55f + dn * .3f), D(b + .1f, .78f, .10f + dn * .35f)}, {th * 1.2f, th * 1.15f, th, th * .85f, th * .6f, th * .28f}, 7));
  }
  part("stone", [=](V3 p) { return rk(p); }, [](const Ctx &c) { Paint o = mSlate(c, 1.f); F u = ss(.35f, -.6f, c.n.y); o.col = mix(o.col, mix(hex(0x2a2119), hex(0x574a35), sat(.5f + fbm(c.p * 5.f))), u * .8f); return o; }, V3(-1.8f, -.2f, -1.6f), V3(1.8f, 2.6f, 1.6f), .055f, 1300, L_STONE, .8f);
  Bundle B{4, 9, .26f, .20f, .2f, 3.f, 12, .2f};
  part("hand", [=](V3 p) {
    F d = tubes(T, p, .06f);
    for (int k = 0; k < 4; k++) { V3 c = B.at(k, p.y - 2.6f); if (p.y > 2.3f) d = smin(d, len(V2(p.x - c.x, p.z - c.z)) - B.rad(k, p.y - 2.6f), .08f); }
    d = smin(d, sEll(p - V3(0, 2.75f, 0), V3(.52f, .42f, .48f)), .16f);
    d -= .02f * ridge(p * 2.2f, 3) + .008f * noise(p * 9.f);
    return smax(d * .85f, p.y - 5.4f, .02f);
  }, [](const Ctx &c) { return mStalk(c, c.p.y < 3 ? .8f : 0); }, V3(-2.f, -.1f, -1.8f), V3(2.f, 5.5f, 1.8f), .042f, 3000, L_KELP, 1.f);
  Mesh m = solid("kel_fist", 1.5f, false);
  Geo g;
  for (int k = 0; k < 4; k++) {
    Path p;
    vector<F> r;
    for (F y = 5.f; y < SEA + .6f; y += y < 12 ? 2.f : 4.f) p.push_back(V3(B.at(k, y - 2.6f).x, y, B.at(k, y - 2.6f).z)), r.push_back(B.rad(k, y - 2.6f) * (y < 5.4f ? .8f : .96f));
    tube(g, p, r, 6, stalkUp(12, 40), L_KELP, 1.f);
    dress(g, [&](F y) { V3 q = B.at(k, y - 2.6f); return V3(q.x, y, q.z); }, [](F) { return .12f; }, 6.5f + k, SEA - 1, 4.6f, 2.4f, .23f, .08f, 260 + k, .7f);
  }
  for (int i = 0; i < 26; i++) { // hair roots, still holding crumbs of the floor
    F a = i * 2.4f, q = mix(.1f, 1.0f, sqrtf(h1(i, 255))), L = mix(.25f, 1.05f, powf(h1(i, 256), 2.f));
    V3 s(cosf(a) * q, .32f + .25f * q * q, sinf(a) * q), e = s + V3((h1(i, 257) - .5f) * .3f, -L - .3f, (h1(i, 258) - .5f) * .3f);
    tube(g, {s, mix(s, e, .5f) + V3(.05f * sinf(i), 0, .05f * cosf(i)), e}, {.014f, .009f, .004f}, 3, stalkUp(9, 10), L_KELP, 3);
  }
  for (int i = 0; i < 9; i++) hang(g, V3(cosf(i * 2.4f) * .9f, mix(1.9f, 2.6f, h1(i, 259)), sinf(i * 2.4f) * .85f), PI / 2 - i * 2.4f, mix(.9f, 2.4f, h1(i, 260)), mix(.09f, .18f, h1(i, 261)), h1(i, 262) * .8f, 2600 + i, 7);
  out(join("kel_fist", m, g, 1.3f, false));
}

// the Hand: a root-fist as large as a chapel, hollow. Ways in at -z and +z
static void hollow() {
  vector<Tube> T;
  static const F FA[10] = {.62f, 1.02f, 1.45f, 1.92f, 2.48f, 3.76f, 4.26f, 4.75f, 5.25f, 5.70f}; // headings of the fingers; the gaps at 0 and PI are the doors
  for (int j = 0; j < 10; j++) {
    F a = FA[j] + (h1(j, 271) - .5f) * .1f, th = mix(.30f, .46f, h1(j, 272)), re = mix(4.7f, 5.5f, h1(j, 273)), k = mix(-.10f, .10f, h1(j, 274));
    auto D = [&](F an, F q, F y) { return V3(sinf(an) * q, y, cosf(an) * q); };
    T.push_back(spline({D(a, .9f, 6.9f), D(a, 2.5f, 6.35f), D(a + k, 4.05f, 5.0f), D(a + k * 1.6f, 4.85f, 3.1f), D(a + k, 4.95f, 1.4f), D(a, re, .1f), D(a, re + .55f, -.35f)}, {th * 1.5f, th * 1.25f, th * 1.0f, th * 1.08f, th * .86f, th * .95f, th * .5f}, 8));
    for (int q = -1; q <= 1; q += 2) T.push_back(spline({D(a, 4.95f, 1.3f), D(a + q * .06f, re + .1f, .45f), D(a + q * .14f, re + .55f, .02f), D(a + q * .18f, re + .95f, -.3f)}, {th * .5f, th * .42f, th * .3f, th * .15f}, 5));
    if (j < 9 && j != 4) T.push_back(spline({D(a, 4.8f, 3.4f), D(mix(a, FA[j + 1], .5f), 5.0f, 2.5f + h1(j, 275)), D(FA[j + 1], 4.95f, 1.5f)}, {th * .22f, th * .2f, th * .26f}, 6)); // one finger reaches over the next
  }
  Bundle B{8, 3, 1.05f, .58f, .06f, 6.f, 14, .3f};
  part("hand", [=](V3 p) {
    F d = tubes(T, p, .16f);
    F pl = sEll(p - V3(0, 7.0f, 0), V3(2.5f, 1.15f, 2.4f));
    if (p.y > 5.2f) {
      for (int k = 0; k < 8; k++) { V3 c = B.at(k, p.y - 7); pl = smin(pl, (len(V2(p.x - c.x, p.z - c.z)) - B.rad(k, max(p.y - 7, 0.f))) + max(0.f, 6.6f - p.y), .14f); }
    }
    d = smin(d, pl, .5f);
    d -= .045f * ridge(p * V3(1.1f, .5f, 1.1f), 3) + .02f * noise(p * V3(4, 1.4f, 4));
    if (p.y < 1.6f) d -= barn(p, .14f, .3f * (1 - ss(.2f, 1.6f, p.y)));
    return smax(d * .82f, p.y - 11.4f, .03f);
  }, [](const Ctx &c) { Paint o = mStalk(c, c.p.y > 6.5f ? .9f : 1.1f); o.col = mix(o.col, hex(0x5b4a26), ss(2.f, 5.f, c.p.y) * ss(-.2f, -.8f, c.n.y) * .4f); return barnOn(c, o, ss(1.6f, .1f, c.p.y) * .85f); }, V3(-6.9f, -.2f, -6.9f), V3(6.9f, 11.5f, 6.9f), .088f, 7000, L_KELP, .7f);
  Mesh m = solid("kel_hollow", 3.2f);
  Geo g;
  for (int k = 0; k < 8; k++) {
    Path p;
    vector<F> r;
    for (F y = 11.f; y < SEA + .6f; y += y < 16 ? 2.f : 4.f) { V3 c = B.at(k, y - 7); p.push_back(V3(c.x, y, c.z)), r.push_back(B.rad(k, y - 7) * (y < 11.4f ? .85f : .97f)); }
    tube(g, p, r, 7, stalkUp(16, 42), L_KELP, .7f);
    dress(g, [&](F y) { V3 q = B.at(k, y - 7); return V3(q.x, y, q.z); }, [](F) { return .3f; }, 13.f + k * .5f, SEA - 1, 4.2f, 3.4f, .3f, .09f, 270 + k, .75f);
  }
  for (int i = 0; i < 22; i++) { // drapes between the fingers, none across the doors
    F a = mix(.75f, 5.55f, (i + h1(i, 276)) / 22.f);
    if (fabsf(a - PI) < .5f) continue;
    F y = mix(3.4f, 5.4f, h1(i, 277));
    hang(g, V3(sinf(a) * 4.7f, y, cosf(a) * 4.7f), a, y * mix(.5f, .92f, h1(i, 278)), mix(.18f, .34f, h1(i, 279)), h1(i, 280) * .8f, 2700 + i, 8);
  }
  out(join("kel_hollow", m, g, 2.5f), .25f);
}

// a lamp tower: four masts, braces, a gallery, a lamp-house. H to the gallery
static function<F(V3)> tower(F H, bool fine, F hk) {
  return [=](V3 p) {
    F y = p.y, W1 = .95f * mix(1.f, hk, .6f), w = mix(2.35f, W1, sat(y / H)), d = 9;
    V3 s(fabsf(p.x), y, fabsf(p.z));
    d = smax(len(V2(s.x - w, s.z - w)) * .99f - mix(.26f, .17f, sat(y / H)) * mix(1.f, hk, .5f), y - H - .4f, .05f);
    F st = H / 5.f, v = fract(y / st), lw = mix(2.35f, W1, sat(floorf(y / st) * st / H)), uw = mix(2.35f, W1, sat((floorf(y / st) + 1) * st / H));
    if (y < H) { // braces: a cross and a rail on each face of each stage
      F ff = min(s.x, s.z), gg = max(s.x, s.z), qx = s.x > s.z ? p.z : p.x, qy = v * st, L = len(V2(st, lw + uw)), side = gg - w;
      F l1 = fabsf((qx + lw) * st - qy * (lw + uw)) / L, l2 = fabsf((qx - lw) * st + qy * (lw + uw)) / L;
      d = min(d, max(len(V2(min(l1, l2), side)) - (hk > 1 ? .22f : .085f), ff - w));
      d = min(d, max(len(V2(side, min(v, 1 - v) * st)) - (hk > 1 ? .24f : .115f), ff - w));
    }
    F Y0 = H, oct = max(max(s.x, s.z), (s.x + s.z) * .7071f) / hk, h = (y - Y0) / hk;
    F k = d;
    d = smax(oct - 1.9f, fabsf(h) - .10f, .02f);                               // gallery floor
    d = min(d, max(fabsf(oct - 1.82f) - .035f, fabsf(h - .95f) - .035f));       // its rail
    F hs = smax(oct - 1.05f, fabsf(h - 1.25f) - 1.2f, .04f), an = atan2f(p.x, p.z), kk = TAU / 8, c = roundf(an / kk) * kk;
    V3 z = ry(p, -c);
    hs = smax(hs, -max(max(fabsf(z.x) / hk - .27f, fabsf(h - 1.45f) - .55f), oct - 1.3f), .03f); // eight windows
    hs = smax(hs, -(smax(oct - .92f, fabsf(h - 1.25f) - 1.1f, .02f)), .02f);
    d = min(d, hs);
    d = min(d, smax((oct - 1.42f * (1 - sat((h - 2.45f) / 1.7f))) * .72f, max(2.42f - h, h - 4.1f), .03f)); // roof
    d = min(d, sCone(V3(p.x / hk, h, p.z / hk), V3(0, 3.9f, 0), V3(0, 5.1f, 0), .07f, .02f)) * hk;
    d = min(d, k);
    if (fine) d -= .012f * noise(p * V3(7, 1.6f, 7)) + .02f * ss(.3f, .7f, noise(p * 1.7f));
    return d * .8f;
  };
}
static Paint mTower(const Ctx &c) {
  Paint o = mDrift(c, .55f);
  o.col = mix(o.col, hex(0x15120f), ss(.0f, .4f, fbm(c.p * V3(1.7f, .3f, 1.7f))) * .6f);
  return tarOn(c, o, .5f);
}
static void towers() {
  const F H = 21;
  part("masts", tower(H, true, 1.f), mTower, V3(-3.f, -.2f, -3.f), V3(3.f, H + 5.3f, 3.f), .085f, 5200, L_WOOD, .8f);
  Mesh m = solid("kel_tower", 2.2f);
  Geo g;
  for (int k = 0; k < 3; k++) { // the forest has grown up through it
    F s = k * 2.1f + .6f;
    auto at = [=](F y) { return V3(cosf(s + y * .10f) * mix(2.6f, 1.6f, sat(y / 21)), y, sinf(s + y * .10f) * mix(2.6f, 1.6f, sat(y / 21))); };
    Path p;
    vector<F> r;
    for (F y = -.2f; y < SEA + .6f; y += y < 26 ? 1.7f : 4.f) p.push_back(at(y)), r.push_back(mix(.17f, .07f, sat(y / 40)) * (1 + 1.2f * expf(-max(y, 0.f) * 1.5f)));
    tube(g, p, r, 6, stalkUp(10, 40), L_KELP, 1.f);
    dress(g, at, [](F) { return .12f; }, 3.f, SEA - 1, 2.6f, 2.6f, .22f, .08f, 290 + k, .7f);
  }
  PaintFn cord = [](const Ctx &c) { return mCord(c); };
  for (int s = -1; s <= 1; s += 2) tube(g, {V3(s * .22f, -.1f, 2.62f), V3(s * .22f, 10, 1.92f), V3(s * .22f, H + .1f, 1.62f)}, {.028f, .028f, .028f}, 4, cord, L_ROPE, 4); // rope ladder up one face
  for (int i = 0; i < 34; i++) { F y = .5f + i * .61f, z = mix(2.62f, 1.62f, y / H); tube(g, {V3(-.23f, y, z), V3(.23f, y - .02f, z)}, {.022f, .022f}, 4, [](const Ctx &c) { return mDrift(c, 0); }, L_WOOD, 4); }
  out(join("kel_tower", m, g, 1.8f), .22f);
}
static void twolight() { // the pair from far away, what is left of the rope walk between them. black against the light
  const F H = 30, W = 12;
  auto t = tower(H, false, 1.9f);
  part("pair", [=](V3 p) {
    F s = p.x < 0 ? -1.f : 1.f, d = t(V3(p.x - s * W, p.y + (s > 0 ? 2.2f : 0.f), p.z)); // one stands a little lower
    F u = p.x / W;
    if (fabsf(u) < 1) { // sagging walk with hangers, parted near the middle
      F sag = 1 - u * u, y = H - 1.4f - 5.5f * sag, y2 = H + 2.2f - 4.2f * sag, gap = -(fabsf(p.x - 1.8f) - 1.7f - .3f * noise(p * 1.3f));
      d = min(d, max(len(V2(p.y - y, p.z)) - .34f, gap)), d = min(d, len(V2(p.y - y2, p.z)) - .16f);
      d = min(d, max(max(len(V2(fabsf(fract(p.x / 1.7f) - .5f) * 1.7f, p.z)) - .10f, max(y - p.y, p.y - y2)), gap));
      F dl = p.y - y; // the parted end hangs
      d = min(d, max(len(V2(p.x - 3.6f - .06f * dl, p.z)) - .26f, max(dl, -dl - 5.5f)));
    }
    return d * .8f;
  }, [](const Ctx &c) { Paint o = mTower(c); o.col = o.col * .55f; return o; }, V3(-W - 5.f, -.3f, -4.5f), V3(W + 5.f, H + 11.f, 4.5f), .20f, 3800, L_WOOD, .3f);
  Mesh m = solid("kel_twolight", 3.f);
  Geo g;
  static const F X[6] = {-W - 7.5f, -W - 4.4f, -W + 3.6f, W - 4.f, W + 3.6f, W + 8.f};
  for (int i = 0; i < 6; i++) {
    F x = X[i], z = (h1(i, 302) - .3f) * 9;
    auto at = [=](F y) { return V3(x + 1.1f * sinf(y * .11f + i), y, z + sinf(y * .13f + i * 2)); };
    Path p;
    vector<F> r;
    for (F y = -.3f; y < 47; y += 5.2f) p.push_back(at(y)), r.push_back(mix(.62f, .25f, sat(y / 44)) * mix(.6f, 1.2f, h1(i, 304)) * (1 + 1.5f * expf(-max(y, 0.f) * .8f)));
    tube(g, p, r, 5, stalkUp(20, 44), L_KELP, .4f);
    dress(g, at, [](F) { return .3f; }, 8, 44, 6.5f, 5.f, .6f, 0, 310 + i, 0, 3);
  }
  printf("   lamps at [%.1f, %.1f, 0] [%.1f, %.1f, 0]\n", -W, H + 1.45f * 1.9f, W, H - 2.2f + 1.45f * 1.9f);
  out(join("kel_twolight", m, g, 3.f), .4f);
}
// near view of the same walk, for the lair: spans x -13.6 to 13.6 at gallery height, parted in the middle, both ends hanging
static void ropewalk() {
  Geo g;
  PaintFn cord = [](const Ctx &c) { return mCord(c); }, wood = [](const Ctx &c) { return mDrift(c, .2f); };
  const F H = 21.f, X = 13.6f;
  auto deck = [=](F x, F z) { // where the walk is at x; past the break it hangs
    F s = x < 0 ? -1.f : 1.f, u = fabsf(x) / X, brk = s < 0 ? .20f : .15f, y0 = H - 3.6f * (1 - u * u) - (s > 0 ? 1.1f * u : 0);
    if (u >= brk) return V3(x, y0, z);
    F d = (brk - u) * X * 1.25f; // metres past the break
    return V3(s * brk * X - s * .18f * d + .10f * sinf(d * 2), H - 3.6f * (1 - brk * brk) - d, z * (1 + .1f * sinf(d * 3)));
  };
  for (int s = -1; s <= 1; s += 2) {
    for (int z = -1; z <= 1; z += 2)
      for (int hand = 0; hand < 2; hand++) {
        Path p;
        for (int i = 0; i <= 13; i++) { F x = s * mix(X, .02f, i / 13.f), up = hand * (.95f - .5f * ss(.3f, .0f, fabsf(x) / X)); V3 q = deck(x, z * .42f); p.push_back(q + Y * up + V3(0, 0, hand * z * .05f)); }
        tube(g, p, vector<F>(14, hand ? .022f : .034f), 4, cord, L_ROPE | GRAIN_X, 4);
      }
    for (int i = 0; i < 30; i++) { // planks, some gone
      if (h1(i, s + 2, 521) < .16f) continue;
      F x = s * mix(X - .3f, .05f, i / 29.f), t = (h1(i, s + 2, 522) - .5f) * .16f;
      V3 a = deck(x, -.55f), b = deck(x + t, .55f);
      tube(g, {a, b}, {.075f, .070f}, 4, wood, L_WOOD | GRAIN_Z, 2);
      if (i % 3 == 0) for (int z = -1; z <= 1; z += 2) { V3 q = deck(x, z * .42f); tube(g, {q, q + Y * .92f}, {.010f, .010f}, 3, cord, L_ROPE, 5); }
    }
  }
  // the lamp line runs unbroken above it, there and back round two blocks, and in the middle an empty hook
  for (int z = -1; z <= 1; z += 2) { Path p; for (int i = 0; i <= 12; i++) { F u = i / 6.f - 1; p.push_back(V3(u * X, H + 2.2f - 1.9f * (1 - u * u) - (u > 0 ? 1.1f * u : 0), z * .14f)); } tube(g, p, vector<F>(13, .018f), 4, cord, L_ROPE | GRAIN_X, 4); }
  V3 c(.4f, H + .28f, .14f);
  tube(g, {c, c - Y * .25f, c + V3(.05f, -.42f, 0), c + V3(.14f, -.40f, 0), c + V3(.15f, -.30f, 0)}, {.014f, .016f, .018f, .015f, .008f}, 5, [](const Ctx &c) { return mIronRust(c); }, L_IRON, 4, true);
  Mesh m;
  out(join("kel_ropewalk", m, g, 1.f, false), .4f);
}
static void spire() { // the forest further off: five trunks as black shapes
  Geo g;
  for (int i = 0; i < 6; i++) {
    F x = mix(-8.f, 8.f, (i + .5f * h1(i, 321)) / 5.5f), z = (h1(i, 322) - .5f) * 8, R = mix(.5f, 1.35f, powf(h1(i, 323), 1.5f));
    auto ax = [=](F y) { return V3(x + .8f * sinf(y * .1f + i), y, z + .7f * sinf(y * .12f + i * 2)); };
    Path p;
    vector<F> r;
    for (F y : {-.5f, .6f, 1.8f, 4.f, 8.f, 14.f, 20.f}) p.push_back(ax(y)), r.push_back(R * (1 + 1.6f * expf(-max(y, 0.f) * .9f)));
    tube(g, p, r, 6, stalkUp(16, 40), L_KELP, .4f);
    for (int k = 0; k < 3; k++) {
      F a = k * TAU / 3 + i, f = 5.f * mix(.5f, 1.3f, h1(i, k, 324));
      auto br = [=](F y) { return ax(y) + V3(cosf(a), 0, sinf(a)) * (R * .5f + f * powf(sat((y - 18) / 26), 1.7f)); };
      Path q;
      vector<F> s;
      for (F y : {18.5f, 24.f, 31.f, 38.f, 44.6f}) q.push_back(br(y)), s.push_back(R * mix(.5f, .16f, (y - 18) / 27));
      tube(g, q, s, 4, stalkUp(16, 40), L_KELP, .4f);
      dress(g, br, [](F) { return .2f; }, 21, 44, 6.f, 4.4f, .55f, 0, 340 + i * 5 + k, 0, 3);
    }
    dress(g, ax, [=](F) { return R; }, 5, 19, 4.5f, 4.f, .4f, 0, 370 + i, 0, 4);
  }
  Mesh m;
  out(join("kel_spire", m, g, 3.f), .4f);
}
static void canopy() { // rosettes of leaf lying on the sea's underside. origin at the sea, everything hangs below
  Geo g;
  for (int i = 0; i < 9; i++) {
    F a = i * 2.39996f, q = 5.2f * sqrtf(i / 9.f), S = mix(.75f, 1.35f, h1(i, 331));
    V3 c(cosf(a) * q, -.25f - .3f * h1(i, 332), sinf(a) * q);
    int n = 7 + (i & 1);
    for (int k = 0; k < n; k++) {
      F b = k * TAU / n + i + (h1(i, k, 333) - .5f) * .5f;
      Leaf o;
      o.L = S * mix(1.6f, 2.9f, h1(i, k, 334)), o.W = S * mix(.26f, .42f, h1(i, k, 335)), o.up = .12f, o.droop = mix(.3f, 1.3f, h1(i, k, 336)), o.seg = 6, o.old = h1(i, k, 337) * .5f, o.side = .6f, o.strap = .3f, o.f0 = .5f, o.f1 = .9f;
      leaf(g, c, V3(cosf(b), 0, sinf(b)), o, 2800 + i * 10 + k);
    }
    if (i % 3) bladder(g, c, V3(0, -1, 0), .15f * S, .9f, h1(i, 338), 4, 7);
  }
  Mesh m;
  out(join("kel_canopy", m, g, .8f, false), .4f);
}

// ───────────── underfoot
// the pale face of a cut stalk: rings, checks, bark turned down behind. c centre, up the way it faces
static void disc(Geo &g, V3 c, V3 up, F R, int nr, int ns, int id, F skirt, F tilt = 0) {
  up = norm(up);
  V3 X = norm(fabsf(up.y) < .9f ? cross(up, Y) : V3(1, 0, 0) - up * up.x), Z = cross(X, up);
  F crack = h1(id, 93) * TAU;
  uint32_t b = g.at();
  for (int r = 0; r <= nr + 2; r++)
    for (int s = 0; s < ns; s++) {
      F a = s * TAU / ns, t = min(r / (F)nr, 1.f), e = R * (1 + .07f * sinf(a * 2 + id * 2.f) + .045f * sinf(a * 5 + id) + .02f * sinf(a * 9 + id * 3)), q = e * (r > nr ? 1.03f : t * .985f);
      F x = sinf(a) * q, z = cosf(a) * q, y = (x * (h1(id, 91) - .5f) + z * (h1(id, 92) - .5f)) * tilt;
      F ck = ss(.30f, .0f, fabsf(remainderf(a - crack - .25f * t, TAU))) + ss(.2f, .0f, fabsf(remainderf(a - crack - 2.3f, TAU))) * ss(.7f, .3f, t), rg = r & 1 ? 1.f : 0.f;
      F nn = fbm(V3(x, (F)id, z) * 5.f);
      Paint o;
      o.col = mix(hex(0x7a6a42), hex(0xc4b688), sat(.25f + .55f * rg + nn * .9f));
      o.col = mix(o.col, hex(0x5d4d2a), ss(.86f, 1.f, t) * .6f);
      o.col = mix(o.col, hex(0x2b2118), sat(sat(ck) * .75f * ss(.02f, .2f, t) + ss(.09f, .0f, t) * .8f));
      o.col = mix(o.col, hex(0x38421c), ss(.10f, .42f, fbm(V3(x, 7, z) * 3.4f + V3((F)id))) * .7f);
      o.rough = .60f, o.sss = .1f;
      y += rg * .004f - sat(ck) * .014f;
      V3 n = up;
      int L = L_IVORY;
      F sc = 2.2f;
      if (r > nr) n = norm((X * sinf(a) + Z * cosf(a)) + up * .15f), y = r == nr + 1 ? y - .008f : -skirt;
      V3 w = c + X * x + Z * z + up * y;
      if (r > nr) o = mStalk(Ctx{w, n, 1, 0, 0, 1}, .8f), L = L_KELP;
      g.v(w, n, o, L, sc);
    }
  g.grid(b, ns, nr + 3, true);
}
static void rounds() { // slices of a giant stalk to step on
  static const F D[4][5] = {{-.30f, .05f, .40f, 12, 20}, {.41f, .25f, .28f, 9, 16}, {.36f, -.35f, .20f, 7, 13}, {-.04f, -.50f, .12f, 5, 10}};
  Geo g;
  for (int i = 0; i < 4; i++) disc(g, V3(D[i][0], .042f, D[i][1]), Y, D[i][2], (int)D[i][3], (int)D[i][4], i, .14f, .14f);
  Mesh m;
  out(join("kel_rounds", m, g, .3f), .30f, 12);
}
static void mat() { // plaited straps laid over soft ground
  Geo g;
  auto strap = [&](bool warp, int i, int n, F half, F len_, F w) {
    F c = mix(-half, half, (i + .5f) / n) + (h1(i, warp, 351) - .5f) * .02f, e0 = len_ * mix(.88f, 1.12f, h1(i, warp, 352)), e1 = len_ * mix(.88f, 1.12f, h1(i, warp, 353));
    int seg = warp ? 14 : 18;
    uint32_t b = g.at();
    for (int s = 0; s <= seg; s++)
      for (int k = -1; k <= 1; k += 2) {
        F t = mix(-e0, e1, s / (F)seg), y = .030f + .018f * sinf(t * (warp ? 7 : 8) / (warp ? half * 0 + .70f : .5f) * PI * .5f + (i & 1 ? PI : 0)) + .012f * noise(V3(t * 2, c * 2, 5)), end = ss(len_ * .8f, len_ * 1.05f, fabsf(t));
        F ww = w * (1 - .55f * end), o = c + .05f * noise(V3(t * 1.5f, (F)i, warp ? 3.f : 9.f)) * (1 + end * 2);
        V3 p = warp ? V3(t, y - end * .02f, o + k * ww) : V3(o + k * ww, y - end * .02f, t);
        Paint q = leafPaint(p, .4f, k * .6f, .75f, (F)i + (warp ? 9.f : 0.f));
        q.col = mix(q.col, hex(0x7d7048), .25f + .35f * h1(i, warp, 354)), q.col = q.col * (.12f + .50f * ss(.012f, .045f, y)), q.rough = .7f, q.sss = 0;
        g.v(p, norm(Y + (warp ? V3(0, 0, .35f * k) : V3(.35f * k, 0, 0))), q, L_LEAF, 2.f);
      }
    g.grid(b, 2, seg + 1, false);
  };
  for (int i = 0; i < 8; i++) strap(true, i, 8, .50f, .72f, .052f);
  for (int i = 0; i < 11; i++) strap(false, i, 11, .68f, .54f, .050f);
  Mesh m;
  out(join("kel_mat", m, g, .2f), .5f, 12);
}
static void litter() { // what falls
  Geo g;
  for (int i = 0; i < 13; i++) {
    F a = h1(i, 361) * TAU, q = .8f * sqrtf(h1(i, 362)), b = h1(i, 363) * TAU, L = mix(.35f, .85f, h1(i, 364)), W = mix(.035f, .075f, h1(i, 365));
    V3 c(cosf(a) * q, .012f, sinf(a) * q), d(cosf(b), 0, sinf(b)), s(-d.z, 0, d.x);
    uint32_t v = g.at();
    for (int k = 0; k <= 6; k++) {
      F t = k / 6.f, w = W * (sinf(PI * powf(min(t * .94f + .06f, 1.f), .62f)) + .05f), bend = .35f * (h1(i, 366) - .5f) * t * t * L;
      for (int j = -1; j <= 1; j++) {
        V3 p = c + d * ((t - .4f) * L) + s * (j * w + bend) + Y * (.010f + .022f * fabsf(sinf(t * 9 + i + j)) + .02f * fabsf((F)j));
        Paint o = leafPaint(p, t, (F)j, .45f + .8f * h1(i, 367), (F)i);
        o.col = o.col * .62f, o.sss = .3f;
        g.v(p, norm(Y + s * (j * .4f)), o, L_LEAF, 1.6f);
      }
    }
    g.grid(v, 3, 7, false);
  }
  for (int i = 0; i < 3; i++) bladder(g, V3((h1(i, 368) - .5f) * 1.2f, .035f, (h1(i, 369) - .5f) * 1.2f), V3(cosf(i * 2.f), .12f, sinf(i * 2.f)), .036f, 0, h1(i, 370), 4, 6);
  Mesh m;
  out(join("kel_litter", m, g, .25f), .5f, 12);
}
static void urchins() {
  Geo g;
  for (int i = 0; i < 9; i++) {
    F a = i * 2.39996f, q = .62f * sqrtf((i + .3f) / 9.f), R = mix(.055f, .115f, h1(i, 381));
    V3 c(cosf(a) * q, R * .62f, sinf(a) * q);
    uint32_t b = g.at();
    auto pt = [&](F t) { Paint o; o.col = mix(hex(0x120a18), mix(hex(0x4a2a5e), hex(0xa06a9a), h1(i, 382)), t); o.rough = .35f; return o; };
    for (int r = 0; r <= 3; r++) for (int s = 0; s < 7; s++) { F ph = mix(.0f, 2.1f, r / 3.f), th = s * TAU / 7; V3 n(sinf(ph) * cosf(th), cosf(ph), sinf(ph) * sinf(th)); g.v(c + n * (R * .55f), n, pt(.05f), L_SLIME, 5); }
    g.grid(b, 7, 4, true);
    int N = 20;
    for (int k = 0; k < N; k++) {
      F y = 1 - 1.25f * (k + .5f) / N, r = sqrtf(max(0.f, 1 - y * y)), th = k * 2.39996f + i;
      V3 n = norm(V3(r * cosf(th), y, r * sinf(th)) + (h3(k, i, 5) - V3(.5f)) * .25f), x = norm(cross(n, V3(.3f, .9f, .1f))), z = cross(x, n);
      F L = R * mix(1.1f, 1.7f, h1(k, i, 383));
      uint32_t v = g.at();
      for (int s = 0; s < 3; s++) { V3 o = x * cosf(s * TAU / 3) + z * sinf(s * TAU / 3); g.v(c + n * (R * .5f) + o * (R * .075f), norm(o + n * .2f), pt(.25f), L_SLIME, 5); }
      g.v(c + n * (R * .5f + L), n, pt(1), L_SLIME, 5);
      for (int s = 0; s < 3; s++) g.tri(v + s, v + (s + 1) % 3, v + 3);
    }
  }
  Mesh m;
  out(join("kel_urchins", m, g, .2f), .4f, 12);
}

// ───────────── cut wood and small things
static void stump() {
  auto T = hand(9, 401, .42f, .30f, .62f, .85f, 1.35f, .105f);
  part("stump", [=](V3 p) {
    F a = atan2f(p.x, p.z), r = len(V2(p.x, p.z)), R = .50f * (1 + .07f * sinf(a * 2 + 14) + .045f * sinf(a * 5 + 7) + .02f * sinf(a * 9 + 21)) + .16f * expf(-max(p.y, 0.f) * 3.2f);
    F d = smin(smax(r - R - .010f * sinf(a * 23 + p.y * 3), p.y - .70f, .02f), tubes(T, p, .05f), .10f);
    return d * .85f - .006f * noise(p * V3(12, 3, 12));
  }, [](const Ctx &c) { return mStalk(c, 1.2f); }, V3(-1.7f, -.1f, -1.7f), V3(1.7f, 1.0f, 1.7f), .030f, 1500, L_KELP, 1.f);
  Mesh m = solid("kel_stump", .9f);
  Geo g;
  disc(g, V3(0, .72f, 0), Y, .53f, 13, 24, 7, .06f, .10f);
  for (int i = 0; i < 4; i++) { Leaf o; o.L = mix(.4f, .8f, h1(i, 402)), o.W = .06f, o.up = 1.1f, o.droop = 3.f, o.seg = 5; F a = i * 1.9f; leaf(g, V3(sinf(a) * .5f, .45f, cosf(a) * .5f), V3(sinf(a), 0, cosf(a)), o, 2900 + i); }
  out(join("kel_stump", m, g, .7f), .28f, 13);
}
static void logg() { // a giant one that fell. lies along x
  part("log", [](V3 p) {
    F x = p.x, yy = p.y - .52f - .06f * sinf(x * .7f), zz = p.z - .22f * sinf(x * .45f), d = 9;
    for (int k = 0; k < 5; k++) { F a = k * TAU / 5 + x * .22f, q = .26f; d = smin(d, len(V2(yy - sinf(a) * q, zz - cosf(a) * q)) - mix(.20f, .27f, h1(k, 411)), .05f); }
    d = smin(d, len(V2(yy, zz)) - .3f, .05f);
    d -= .018f * ridge(p * V3(.5f, 2.6f, 2.6f), 3) + .008f * noise(p * V3(1.5f, 10, 10));
    F e = max(-3.4f - x, x - 3.7f - .5f * noise(p * 1.6f) - .3f * yy);
    return smax(d * .85f, e * .8f, .03f);
  }, [](const Ctx &c) { return barnOn(c, mStalk(c, 1.5f), .55f); }, V3(-3.6f, -.1f, -1.f), V3(4.4f, 1.25f, 1.f), .040f, 1700, L_KELP | GRAIN_X, 1.f);
  part("chocks", stones({V3(-2.2f, .10f, .62f), V3(1.4f, .08f, -.60f), V3(2.7f, .10f, .55f)}, {.3f, .26f, .32f}, 9), slateMoss, V3(-2.8f, -.1f, -1.1f), V3(3.3f, .6f, 1.1f), .04f, 320, L_STONE, 1.2f);
  Mesh m = solid("kel_log", 1.f);
  Geo g;
  disc(g, V3(-3.42f, .475f, -.22f), V3(-1, 0, 0), .50f, 12, 22, 8, .10f);
  for (int i = 0; i < 9; i++) { F x = mix(-3.f, 3.3f, h1(i, 412)); if (i < 4) hang(g, V3(x, 1.0f, .25f), 0, .85f, .11f, .7f, 2920 + i, 5); else { Leaf o; o.L = mix(.5f, 1.1f, h1(i, 413)), o.W = .08f, o.up = 1.2f, o.droop = 2.6f, o.seg = 5, o.old = .1f; leaf(g, V3(x, 1.0f, 0), V3(cosf(i), 0, sinf(i)), o, 2920 + i); } }
  out(join("kel_log", m, g, .9f), .26f);
}
static void creel() { // a back-basket, a sickle, a coil
  part("basket", [](V3 p) {
    V3 q = rz(p - V3(0, .0f, 0), .10f);
    F a = atan2f(q.x, q.z), r = len(V2(q.x, q.z * 1.12f)), y = q.y, R = mix(.19f, .30f, powf(sat(y / .62f), .7f));
    int row = (int)floorf(y / .042f);
    F wv = .006f * sinf(a * 12 + (row & 1 ? PI : 0)) - .005f * ss(.3f, .5f, fabsf(fract(y / .042f) - .5f));
    F sh = fabsf(r - R - wv) - .021f;
    sh = smax(sh, max(y - .62f, -y), .01f);
    sh = min(sh, smax(r - R, fabsf(y - .02f) - .02f, .01f));
    return min(sh, len(V2(r - R, y - .625f)) - .022f - .006f * sinf(a * 28)) * .8f;
  }, mWicker, V3(-.42f, -.03f, -.36f), V3(.40f, .72f, .36f), .017f, 1100, L_WOOD | GRAIN_X, 4.f);
  part("coil", [](V3 p) { V3 q = p - V3(.62f, .0f, .22f); F d = 9; for (int i = 0; i < 4; i++) d = min(d, sTorus(q - V3(.015f * sinf(i * 2), .035f + .055f * i, .02f * cosf(i * 3)), .22f - .012f * i, .032f)); return d - .003f * sinf(atan2f(q.x, q.z) * 34 + q.y * 50); }, mCord, V3(.3f, -.03f, -.1f), V3(.95f, .3f, .55f), .016f, 620, L_ROPE, 4.f, false);
  part("sickle", [](V3 p) { V3 q = p - V3(-.52f, .05f, .30f); F d = sCap(q, V3(-.1f, 0, .22f), V3(.0f, .0f, -.05f), .018f); V3 c = q - V3(.17f, .0f, -.09f); F r = len(V2(c.x, c.z)), a = atan2f(c.z, -c.x); F b = smax(fabsf(c.y) - .006f, fabsf(r - .175f) - .026f * ss(2.7f, .0f, fabsf(a - .9f) + .8f), .002f); if (a < -.45f || a > 2.6f) b = max(b, .02f); return min(d, b); }, [](const Ctx &c) { Paint o = c.p.z > .28f && c.p.x < -.48f ? mDrift(c, 0) : mIronRust(c); return o; }, V3(-.75f, -.02f, -.0f), V3(-.1f, .14f, .6f), .0105f, 420, L_IRON, 3.f, false);
  Mesh m = solid("kel_creel", .4f);
  Geo g;
  for (int i = 0; i < 12; i++) { Leaf o; F a = i * 2.4f; o.L = mix(.35f, .75f, h1(i, 421)), o.W = mix(.05f, .08f, h1(i, 422)), o.up = mix(.6f, 1.3f, h1(i, 423)), o.droop = 4.4f, o.seg = 5, o.old = h1(i, 424); leaf(g, V3(cosf(a) * .16f - .05f, .56f, sinf(a) * .14f), V3(cosf(a), 0, sinf(a)), o, 2950 + i); }
  out(join("kel_creel", m, g, .4f), .28f, 13);
}
static void tally() { // the parish register: a post hung with cork tags, one for everybody who went up
  static const Tube post = spline({V3(0, -.1f, 0), V3(.03f, .8f, .02f), V3(-.02f, 1.6f, 0), V3(.05f, 2.35f, .03f)}, {.10f, .085f, .075f, .06f}, 6);
  part("post", [](V3 p) { F d = post(p) - .008f * noise(p * V3(12, 2.5f, 12)); d = min(d, sBox(rz(p - V3(.01f, 1.95f, .0f), .05f), V3(.55f, .045f, .035f), .012f)); d = min(d, sBox(rz(p - V3(0, 1.42f, .01f), -.04f), V3(.42f, .04f, .03f), .012f)); return d * .9f; }, [](const Ctx &c) { return mDrift(c, .6f); }, V3(-.62f, -.05f, -.15f), V3(.62f, 2.45f, .15f), .017f, 800, L_WOOD, 2.f);
  part("feet", stones({V3(.17f, .07f, .09f), V3(-.16f, .06f, .06f), V3(.0f, .06f, -.2f)}, {.18f, .15f, .16f}, 12), slateMoss, V3(-.5f, -.05f, -.5f), V3(.5f, .3f, .5f), .024f, 300, L_STONE, 2.f);
  Mesh m = solid("kel_tally", .5f);
  Geo g;
  for (int i = 0; i < 34; i++) {
    bool up = i < 20;
    F x = (h1(i, 431) - .5f) * (up ? 1.04f : .78f), y0 = up ? 1.93f + .05f * x : 1.40f - .04f * x, L = mix(.07f, .42f, h1(i, 432)), z = (i & 1 ? .05f : -.05f), R = mix(.026f, .040f, h1(i, 433)), tw = (h1(i, 434) - .5f) * 1.6f;
    V3 c(x, y0 - L, z), X(cosf(tw), 0, sinf(tw)), Z = cross(X, Y);
    tube(g, {V3(x, y0 + .03f, z), c + Y * R}, {.0035f, .0035f}, 3, [](const Ctx &c) { return mCord(c); }, L_ROPE, 6);
    uint32_t b = g.at();
    Paint o;
    o.col = mix(hex(0x7a5c38), hex(0xc7a672), h1(i, 435)), o.rough = .85f;
    Paint k = o;
    k.col = k.col * .35f;
    for (int f = 0; f < 2; f++) for (int r = 0; r < 3; r++) for (int s = 0; s < 6; s++) { F a = s * TAU / 6, q = r == 0 ? 0 : r == 1 ? R * .55f : R; V3 d = X * cosf(a) + Y * sinf(a); g.v(c + d * q + Z * ((f ? 1 : -1) * .007f), norm(Z * (f ? 1.f : -1.f) + d * (r == 2 ? .8f : 0)), r == 1 ? k : o, L_LEATHER, 5); }
    g.grid(b, 6, 3, true), g.grid(b + 18, 6, 3, true);
    for (int s = 0; s < 6; s++) { uint32_t p0 = b + 12 + s, p1 = b + 12 + (s + 1) % 6; g.tri(p0, p1, p0 + 18), g.tri(p1, p1 + 18, p0 + 18); }
  }
  out(join("kel_tally", m, g, .4f), .3f, 13);
}

// any surface given as a function of (across, along), both 0..1
static void sheet(Geo &g, int nx, int ny, function<V3(F, F)> f, function<Paint(V3, F, F)> pt, int layer, F scale) {
  uint32_t b = g.at();
  for (int j = 0; j <= ny; j++)
    for (int i = 0; i <= nx; i++) {
      F u = i / (F)nx, v = j / (F)ny, e = .02f;
      V3 p = f(u, v), n = norm(cross(f(u, v + e) - f(u, v - e), f(u + e, v) - f(u - e, v)));
      g.v(p, n, pt(p, u, v), layer, scale);
    }
  g.grid(b, nx + 1, ny + 1, false);
}
static Paint linen(V3 p, F v, V3 col, int id) {
  Paint o;
  F n = fbm(p * 3.f + V3((F)id)), n2 = noise(p * 11.f + V3(id * 3.f));
  o.col = mix(col * .55f, col * 1.2f, sat(.5f + n * 1.2f + n2 * .2f));
  o.col = mix(o.col, hex(0x3a3420), ss(.12f, .42f, fbm(p * 2.2f + V3(id * 5.f))) * .5f);
  o.col = mix(o.col, hex(0x2a2038), ss(.8f, 1.f, v) * .35f); // still wet at the bottom
  o.rough = .9f, o.sss = mix(.42f, .85f, v);
  return o;
}
// cloth pegged at a and b, hanging L; at the bottom w1 times as wide as at the top
static void pegged(Geo &g, V3 a, V3 b, F L, F w1, V3 col, int layer, F scale, int id, int nx = 7, int ny = 6, F fold = .035f) {
  V3 d = b - a, m = (a + b) * .5f, N = norm(cross(d, Y));
  sheet(g, nx, ny, [=](F u, F v) {
    F s = (u - .5f) * mix(1.f, w1, v);
    return m + d * s - Y * (L * v * (1 + .05f * sinf(u * 5 + id)) + .035f * (1 - powf(2 * u - 1, 2.f)) * (1 - v)) + N * (fold * (.35f + v) * sinf(u * (7 + id % 3 * 2) + id * 1.7f + v * 1.1f) + .03f * sinf(v * 3 + id));
  }, [=](V3 p, F u, F v) { return linen(p, v, col, id); }, layer, scale);
}
// a fruit in its cage. origin at the ring; three metres of cord go up from it
static void lamp() {
  part("cage", [](V3 p) { return cage(p, .150f, .36f) * .9f; }, mWicker, V3(-.19f, -.53f, -.19f), V3(.19f, .02f, .19f), .0092f, 1000, L_WOOD, 6.f, false);
  Mesh m = solid("kel_lamp", .4f, false);
  Geo g;
  tube(g, {V3(0, 3.f, 0), V3(.015f, 1.5f, .01f), V3(0, -.005f, 0)}, {.011f, .010f, .012f}, 4, [](const Ctx &c) { return mCord(c); }, L_ROPE, 5);
  lampFruit(g, V3(0, 0, 0), .150f, .36f, .085f);
  for (int i = 0; i < 2; i++) hang(g, V3(0, -.01f, 0), i * 2.6f, mix(.35f, .6f, h1(i, 501)), .035f, .8f, 3000 + i, 5);
  out(join("kel_lamp", m, g, .4f, false), .3f, 12);
}
// a camp's washing on a line that comes from nowhere and goes nowhere: the sounding line, though nobody here knows it
static void washing() {
  static vector<Tube> T;
  T.clear();
  for (int s = -1; s <= 1; s += 2) {
    F x = s * 3.05f;
    T.push_back(spline({V3(x + s * .10f, -.1f, .05f), V3(x, .9f, 0), V3(x + .03f, 1.75f, .02f)}, {.055f, .046f, .044f}, 5));
    T.push_back(spline({V3(x + .03f, 1.7f, .02f), V3(x + .10f, 2.0f, .02f), V3(x + .20f, 2.32f, .05f)}, {.040f, .030f, .020f}, 4));
    T.push_back(spline({V3(x + .03f, 1.7f, .02f), V3(x - .07f, 2.0f, .02f), V3(x - .15f, 2.28f, -.03f)}, {.038f, .028f, .018f}, 4));
  }
  part("props", [](V3 p) { return (tubes(T, p, .03f) - .006f * noise(p * V3(12, 3, 12))) * .9f; }, [](const Ctx &c) { return mDrift(c, .5f); }, V3(-3.45f, -.05f, -.2f), V3(3.45f, 2.4f, .2f), .021f, 700, L_WOOD, 2.5f, false);
  part("feet", stones({V3(-3.0f, .06f, .2f), V3(-3.3f, .06f, -.12f), V3(3.3f, .06f, .18f), V3(2.95f, .05f, -.16f)}, {.16f, .19f, .2f, .15f}, 15), slateMoss, V3(-3.7f, -.05f, -.5f), V3(3.7f, .3f, .5f), .026f, 240, L_STONE, 2.f);
  Mesh m = solid("kel_washing", .6f);
  Geo g;
  auto top = [](F x) { F u = x / 3.05f; return V3(x, 1.93f + .20f * u * u, .02f); };
  Path p = {V3(-8.6f, .02f, 2.3f), V3(-7.7f, .02f, 1.7f), V3(-6.9f, .02f, 1.75f), V3(-6.0f, .02f, 1.0f), V3(-5.1f, .02f, .75f), V3(-4.2f, .03f, .28f), V3(-3.55f, 1.2f, .10f), V3(-3.02f, 2.05f, .02f)};
  for (int i = 1; i < 9; i++) p.push_back(top(mix(-3.05f, 3.05f, i / 9.f)));
  for (V3 q : {V3(3.06f, 2.06f, .02f), V3(3.6f, 1.1f, -.08f), V3(4.25f, .03f, -.25f), V3(5.2f, .02f, -.55f), V3(6.1f, .02f, -.4f), V3(7.0f, .02f, -1.05f), V3(8.1f, .02f, -1.2f), V3(9.1f, .02f, -2.0f)}) p.push_back(q);
  tube(g, p, vector<F>(p.size(), .0165f), 5, [](const Ctx &c) { Paint o = mCord(c); o.col = mix(o.col, hex(0xcdbf96), .55f); return o; }, L_ROPE, 5); // paler and better laid than anything else here
  V3 pale = hex(0xb0a68c), blue = hex(0x3f5060), ochre = hex(0x8a6a34), grey = hex(0x7d7f78);
  auto shirt = [&](F x, F w, F L, V3 col, int id) { // pegged at the shoulders, sleeves hanging
    V3 a = top(x - w / 2), b = top(x + w / 2);
    pegged(g, a, b, L, 1.22f, col, L_CLOTH, 5, id);
    for (int s = -1; s <= 1; s += 2) { V3 q = (s < 0 ? a : b); pegged(g, q + V3(s < 0 ? -.13f : .0f, -.02f, .015f), q + V3(s < 0 ? .0f : .13f, -.02f, .015f), L * .72f, .85f, col, L_CLOTH, 5, id + 7 + s, 3, 5, .018f); }
  };
  pegged(g, top(-2.62f), top(-1.55f), 1.12f, .94f, pale, L_CLOTH, 4, 3, 11, 7, .05f);  // a sheet, one corner slipped
  shirt(-.98f, .46f, .72f, grey, 21);
  shirt(-.22f, .27f, .42f, pale, 34);                                                       // a child's
  for (int i = 0; i < 2; i++) pegged(g, top(.18f + .17f * i), top(.27f + .17f * i), i ? .52f : .47f, .8f, blue, L_WOOL, 4, 41 + i, 2, 5, .012f); // stockings
  shirt(1.02f, .50f, .80f, ochre, 52);
  pegged(g, top(1.62f), top(2.52f), .88f, .98f, blue, L_WOOL, 2.5f, 63, 9, 6, .04f);       // a blanket
  pegged(g, V3(-6.45f, .03f, 1.38f), V3(-6.36f, .03f, 1.30f), .02f, 1, hex(0x7a2f22), L_WOOL, 5, 70, 1, 1, .0f);
  // marks worked into the line: a leather with a hole, a scrap of red flannel. Fathoms, to those who can read them
  for (int i = 0; i < 2; i++) { V3 a = i ? top(2.82f) : top(-1.32f); pegged(g, a - V3(.02f, 0, 0), a + V3(.02f, 0, 0), i ? .10f : .13f, 1.2f, i ? hex(0x4a3422) : hex(0x7a2f22), i ? L_LEATHER : L_WOOL, 5, 80 + i, 2, 3, .004f); }
  out(join("kel_washing", m, g, .7f), .4f, 14);
}
// what people who are hiding own: two bowls, one used; boots set side by side; a blanket folded on a stone
static void things() {
  part("stones", [](V3 p) {
    F d = 9;
    for (int i = 0; i < 6; i++) { F a = i * TAU / 6 + .3f; d = min(d, slab(p - V3(.42f * sinf(a), .05f, .42f * cosf(a)), V3(.15f, .11f, .12f), 60 + i)); }
    return min(d, slab(p - V3(-.95f, .06f, -.15f), V3(.36f, .13f, .28f), 70));
  }, [](const Ctx &c) { return sootOn(c, mSlate(c, .6f), ss(.42f, .25f, len(V2(c.p.x, c.p.z)))); }, V3(-1.4f, -.05f, -.65f), V3(.65f, .28f, .65f), .021f, 800, L_STONE, 2.f);
  part("ash", [](V3 p) { return (p.y - .035f * (1 - ss(.1f, .36f, len(V2(p.x, p.z)))) - .012f * noise(p * 14)) * .8f + max(0.f, len(V2(p.x, p.z)) - .36f); }, [](const Ctx &c) { Paint o = mSoot(c); o.col = mix(o.col, hex(0x9a9484), ss(-.1f, .3f, fbm(c.p * 9.f)) * .6f); return o; }, V3(-.4f, -.03f, -.4f), V3(.4f, .1f, .4f), .025f, 120, L_SAND, 3.f, false);
  part("bowls", [](V3 p) {
    auto bowl = [](V3 q, bool down) { if (down) q.y = .075f - q.y; F o = sSphere(q - V3(0, .115f, 0), .118f); return smax(max(o, -(sSphere(q - V3(0, .118f, 0), .104f))), q.y - .078f, .004f); };
    F d = min(bowl(p - V3(.62f, .0f, .42f), false), bowl(p - V3(.88f, .0f, .30f), true));
    d = min(d, sCap(p, V3(.60f, .035f, .44f), V3(.76f, .12f, .54f), .007f));                                   // the spoon in the used one
    return smin(d, sEll(p - V3(.60f, .035f, .435f), V3(.022f, .010f, .016f)), .008f);
  }, [](const Ctx &c) { Paint o = mTimber(c, V3(.16f, .10f, .05f)); o.rough = .5f; return o; }, V3(.45f, -.01f, .1f), V3(1.02f, .16f, .6f), .0105f, 620, L_WOOD, 4.f);
  part("boots", [](V3 p) {
    F d = 9;
    for (int i = 0; i < 2; i++) {
      V3 q = ry(p - V3(-.42f + .15f * i, 0, .70f), .25f + .06f * i);
      F lean = .02f * i, s = sCone(q, V3(lean, .10f, -.05f), V3(lean * 2 + (i ? .03f : 0), .34f, -.06f), .058f, .062f);
      s = smin(s, sEll(q - V3(0, .055f, .05f), V3(.050f, .055f, .125f)), .05f);
      s = smax(s, -q.y, .006f), s = smax(s, -sCap(q, V3(lean, .22f, -.055f), V3(lean * 2, .40f, -.06f), .048f), .006f);
      d = min(d, s);
    }
    return d - .004f * noise(p * 22);
  }, [](const Ctx &c) { return mLeather(c); }, V3(-.58f, -.01f, .5f), V3(-.12f, .42f, .92f), .0125f, 640, L_LEATHER, 5.f);
  part("blanket", [](V3 p) { V3 q = ry(p - V3(-.95f, .235f, -.15f), .2f); F d = 9; for (int i = 0; i < 3; i++) d = min(d, sBox(q - V3(.012f * sinf(i * 3), -.045f + .042f * i, 0), V3(.25f - .008f * i, .019f, .18f), .018f)); return (d - .006f * noise(p * 9)) * .9f; }, [](const Ctx &c) { return mWool(c, V3(.045f, .055f, .085f)); }, V3(-1.3f, .14f, -.45f), V3(-.6f, .36f, .15f), .0145f, 420, L_WOOL | GRAIN_Z, 2.5f);
  Mesh m = solid("kel_things", .3f);
  out(m, .3f, 12);
}
// a place kept for somebody: the stalk, the stone, the wrapping open like a coat on a peg, no breath in the bladder
static void sling() {
  part("weight", [](V3 p) { V3 q = p - V3(.02f, .16f, .05f); F d = sEll(q, V3(.158f, .185f, .138f)) - .010f * fbm(q * 6, 3); return smax(d, -(fabsf(len(V2(q.x, q.y + .02f)) - .072f) - .008f + (q.z < 0 ? 1 : 0)), .008f) * .85f; }, [](const Ctx &c) { Paint o = mSlate(c, .3f); o.col = mix(o.col, hex(0xa79c84), .5f); return o; }, V3(-.22f, -.05f, -.15f), V3(.24f, .4f, .26f), .016f, 380, L_STONE, 2.f);
  Mesh m = solid("kel_sling", .5f);
  Geo g;
  auto line = [](F y) { return V3(.05f * sinf(y * .7f), y, -.205f + .03f * sinf(y * .9f + 1)); };
  Path p;
  vector<F> r;
  for (F y : {-.2f, .8f, 1.6f, 2.4f, 3.4f, 5.f, 8.f, 13.f, 20.f, 29.f, SEA + .5f}) p.push_back(line(y)), r.push_back(y > 3 ? mix(.052f, .026f, sat(y / 44)) : .052f);
  tube(g, p, r, 6, [](const Ctx &c) { Paint o = mStalk(c, .25f); o.sss = .25f; return o; }, L_KELP, 2.2f);
  dress(g, line, [](F) { return .04f; }, 3.f, 20, 1.6f, 1.35f, .13f, .055f, 71, .45f);
  PaintFn cord = [](const Ctx &c) { return mCord(c); };
  for (int i = 0; i < 4; i++) { // the bindings hang loose, ready
    Path q;
    F y = 1.95f - .34f * i;
    for (int k = 0; k <= 9; k++) { F t = k / 9.f, a = mix(-2.7f, 2.7f, t), w = .16f + .03f * i; q.push_back(V3(sinf(a) * w, y - .16f * sinf(PI * t) - .05f * i * t, -.19f + w * .62f * (1 + cosf(a)))); }
    tube(g, q, vector<F>(10, .0085f), 4, cord, L_ROPE, 6);
  }
  tube(g, {V3(.02f, .34f, .05f), V3(.0f, .75f, -.05f), V3(.02f, 1.05f, -.15f)}, {.009f, .009f, .009f}, 4, cord, L_ROPE, 6);
  sheet(g, 14, 9, [](F u, F v) { // open in front, slack at the shoulders, ragged at the foot
    F a = mix(-2.55f, 2.55f, u), e = fabsf(a) / 2.55f, w = mix(.115f, .215f, powf(v, .6f)) * (1 + .16f * sinf(a * 5 + v * 2.2f) * v), L = 1.32f + .16f * sinf(u * 23) * v - .12f * e;
    return V3(sinf(a) * w * 1.15f, 2.02f - .07f * powf(e, 2.f) - L * v, -.165f - cosf(a) * w * .85f + .10f + .03f * v);
  }, [](V3 p, F u, F v) { Paint o = leafPaint(p, v, u * 2 - 1, .5f, 3); o.col = mix(o.col, hex(0x4a3a20), .3f), o.sss = mix(.40f, .85f, v); return o; }, L_LEAF, 1.2f);
  for (int i = 0; i < 4; i++) { F a = -1.9f + 1.25f * i; hang(g, V3(sinf(a) * .12f, 2.03f, -.12f - cosf(a) * .09f), PI - a, mix(.45f, .95f, h1(i, 512)), .07f, .7f, 3100 + i, 6); } // the hood, fallen back
  bladder(g, V3(.06f, 2.05f, -.02f), V3(.3f, -1, .4f), .040f, 0, .5f, 5, 7);
  out(join("kel_sling", m, g, .5f), .35f, 14);
}
// one length of a rope walk: a post with pegs, three strands running on to the next (four metres, along z)
static void trestle() {
  part("post", [](V3 p) {
    F d = sBox(p - V3(0, .55f, 0), V3(.055f, .68f, .05f), .015f);
    d = min(d, sBox(rz(p - V3(0, 1.12f, 0), .03f), V3(.40f, .05f, .045f), .015f));
    d = min(d, sCap(V3(fabsf(p.x), p.y, p.z), V3(.05f, .62f, 0), V3(.30f, 1.08f, 0), .024f));
    for (int i = -2; i <= 2; i++) d = min(d, sCap(p, V3(i * .165f, 1.15f, 0), V3(i * .165f + .01f, 1.30f, 0), .014f));
    return d * .9f - .004f * noise(p * V3(14, 4, 14));
  }, [](const Ctx &c) { return mDrift(c, .6f); }, V3(-.48f, -.05f, -.1f), V3(.48f, 1.36f, .1f), .0165f, 620, L_WOOD, 2.5f);
  part("feet", stones({V3(.13f, .05f, .10f), V3(-.14f, .05f, .07f), V3(.02f, .05f, -.15f)}, {.15f, .13f, .13f}, 16), slateMoss, V3(-.4f, -.04f, -.4f), V3(.4f, .25f, .4f), .024f, 180, L_STONE, 2.f);
  Mesh m = solid("kel_trestle", .5f);
  Geo g;
  for (int k = 0; k < 3; k++) {
    F x = (k - 1) * .25f + (k == 1 ? .04f : 0);
    Path p;
    vector<F> r;
    for (int i = 0; i <= 8; i++) { F t = i / 8.f; p.push_back(V3(x + .02f * sinf(t * 5 + k), 1.185f - (.07f + .05f * k) * sinf(PI * t), t * 4)), r.push_back(k == 1 ? .030f : .020f); }
    tube(g, p, r, 5, [](const Ctx &c) { return mCord(c); }, L_ROPE | GRAIN_Z, 4);
  }
  out(join("kel_trestle", m, g, .5f), .35f, 13);
}
// pink-white crust on bare rock, where the urchins have eaten everything else
static void crust() {
  Geo g;
  const int A = 26, R = 7;
  uint32_t b = g.at();
  for (int r = 0; r <= R; r++)
    for (int s = 0; s < A; s++) {
      F a = s * TAU / A, t = r / (F)R, e = 1.35f * (1 + .22f * sinf(a * 2 + 1) + .14f * sinf(a * 5 + 2) + .07f * sinf(a * 11)), q = e * powf(t, .85f), x = sinf(a) * q, z = cosf(a) * q;
      F n = fbm(V3(x * 1.7f, 3, z * 1.7f)), y = r == R ? -.03f : .030f + .035f * n + .02f * ss(.6f, .9f, t);
      Paint o;
      o.col = mix(hex(0x8f8298), hex(0xddd3cf), sat(.55f + n * 1.4f + .3f * noise(V3(x, 1, z) * 9.f)));
      o.col = mix(o.col, hex(0xb98f9f), ss(.0f, .35f, fbm(V3(x * 1.2f, 8, z * 1.2f))) * .6f);
      o.col = mix(o.col, hex(0x3b3046), ss(.9f, 1.f, t) * .7f);
      o.rough = .78f;
      g.v(V3(x, y, z), norm(V3(sinf(a) * (r == R ? .8f : .25f * n), 1, cosf(a) * (r == R ? .8f : .25f * n))), o, L_REEF, 1.6f);
    }
  g.grid(b, A, R + 1, true);
  Mesh m;
  out(join("kel_crust", m, g, .2f), .4f, 12);
}

int main(int ac, char **av) {
  for (int i = 1; i < ac; i++) {
    if (!strcmp(av[i], "-d")) gDraft = true;
    if (!strcmp(av[i], "look")) look = true;
    if (!strncmp(av[i], "only=", 5)) {
      string s = av[i] + 5;
      for (size_t a = 0; a <= s.size();) {
        size_t b = min(s.find(',', a), s.size());
        only.push_back(s.substr(a, b - a)), a = b + 1;
      }
    }
  }
  eyes["kel_shroud"] = {{.35f, .05f, 4.6f, V3(0, 1.3f, 0)}, {1.7f, .05f, 4.6f, V3(0, 1.3f, 0)}, {.25f, .02f, 1.5f, V3(0, 2.08f, .05f)}, {-.5f, .1f, 2.2f, V3(0, 1.6f, .05f)}};
  eyes["kel_washing"] = {{.3f, .12f, 11.f, V3(0, 1.2f, 0)}, {.1f, .05f, 5.f, V3(-1.f, 1.4f, 0)}};
  eyes["kel_sling"] = {{.4f, .06f, 5.f, V3(0, 1.2f, 0)}, {1.8f, .06f, 5.f, V3(0, 1.2f, 0)}};
  eyes["kel_lamp"] = {{.4f, .1f, 1.7f, V3(0, -.25f, 0)}};
  eyes["kel_things"] = {{.4f, .5f, 4.6f, V3(-.2f, .15f, .1f)}, {-.3f, .35f, 2.2f, V3(.4f, .1f, .4f)}};
  eyes["kel_twolight"] = {{.0f, .02f, 96.f, V3(0, 22, 0)}, {.0f, .05f, 34.f, V3(-12, 32, 0)}};
  eyes["kel_ropewalk"] = {{.0f, -.3f, 40.f, V3(0, 18, 0)}, {.4f, -.2f, 18.f, V3(0, 18, 0)}};
  eyes["kel_curtain"] = {{.2f, .05f, 15.f, V3(0, 4, 0)}, {1.4f, .05f, 15.f, V3(0, 4, 0)}};
  Pack pack(only.empty() ? "build/env_kelp" : "build/env_kelp_t");
  pk = &pack;
  struct { const char *n; function<void()> f; } all[] = {
    {"trunk", [] { trunk("kel_trunk", 1, 1.f, 7, 1.f, true); }}, {"trunkb", [] { trunk("kel_trunkb", 5, .72f, 5, .8f, false); }},
    {"stand", [] { stand("kel_stand", 9, 2.5f, 0, 13); }}, {"standb", [] { stand("kel_standb", 5, 1.35f, 7, 8); }}, {"rootwall", rootwall}, {"boulder", boulder}, {"curtain", curtain},
    {"bull", [] { bull("kel_bull", {4.4f, 3.3f, 2.5f, 1.55f}, 0, 1); }}, {"bullb", [] { bull("kel_bullb", {1.75f, 1.15f, .7f}, 3, 1.5f); }}, {"ladder", ladder}, {"palm", palm}, {"fern", fern},
    {"shroud", shroud}, {"withy", withy}, {"gate", gate}, {"line", line}, {"rack", rack}, {"coracle", coracle}, {"coracles", coracles}, {"kiln", kiln},
    {"fist", fist}, {"hollow", hollow}, {"tower", towers}, {"twolight", twolight}, {"ropewalk", ropewalk}, {"spire", spire}, {"canopy", canopy},
    {"rounds", rounds}, {"mat", mat}, {"litter", litter}, {"urchins", urchins}, {"stump", stump}, {"log", logg}, {"creel", creel}, {"tally", tally},
    {"lamp", lamp}, {"washing", washing}, {"things", things}, {"sling", sling}, {"trestle", trestle}, {"crust", crust}};
  for (auto &a : all)
    if (want(a.n)) a.f();
  printf("all pieces: %d vertices\n", total);
  pack.close();
  return 0;
}

// The Hollow Fathomer: one body kit, fourteen people (docs/foes/hollow.md says who wears what).
// The skeleton is the hero's (bones 0..21, the same joints), then the helm's doors, a lamprey, and things that hang.
//   baker/mk.sh foe_hollow [-d]                 the whole pack, build/foe_hollow
//   baker/mk.sh foe_hollow -d -o hol_maw,hol_prow   only these, into build/foe_hollow_t, for looking at
#include "core.h"
#include "mats.h"
bool gDraft = false;
enum {
  ROOT, PEL, SP, CH, NK, HD, CLL, UAL, FAL, HNL, CLR, UAR, FAR_, HNR, THL, SHL, FTL, TOL, THR, SHR, FTR, TOR_,
  DOL, DOR_, MW0, MW1, MW2, LIP, TNG = LIP + 8, LN, CK = LN + 5, KB = CK + 5, KL, KR, BOOK, LEAD, SPL, SPR, EEL, NB = EEL + 4
};
static const V3 jUa(.205f, 1.45f, -.01f), jFa(.405f, 1.24f, -.02f), jHn(.580f, 1.055f, .015f), jTh(.10f, .96f, 0), jSh(.125f, .53f, .015f), jFt(.14f, .10f, -.02f),
    jTo(.15f, .035f, .13f);
static const V3 mC(0, 1.665f, .085f); // centre of the mouth
static V3 J[NB];
static int Par[NB];
static void bones() {
  const V3 b[22] = {{0, 0, 0}, {0, 1, 0}, {0, 1.14f, 0}, {0, 1.3f, -.005f}, {0, 1.53f, -.015f}, {0, 1.6f, 0}, {.05f, 1.47f, 0}, jUa, jFa, jHn, {-.05f, 1.47f, 0}, mx(jUa), mx(jFa), mx(jHn), jTh, jSh, jFt, jTo, mx(jTh), mx(jSh), mx(jFt), mx(jTo)};
  const int p[22] = {-1, 0, 1, 2, 3, 4, 3, 6, 7, 8, 3, 10, 11, 12, 1, 14, 15, 16, 1, 18, 19, 20};
  for (int i = 0; i < 22; i++) J[i] = b[i], Par[i] = p[i];
  auto set = [](int i, V3 v, int pa) { J[i] = v; Par[i] = pa; };
  set(DOL, V3(.110f, 1.66f, .018f), HD), set(DOR_, V3(-.110f, 1.66f, .018f), HD);
  set(MW0, V3(0, 1.650f, -.045f), HD), set(MW1, V3(0, 1.658f, .025f), MW0), set(MW2, mC, MW1);
  for (int i = 0; i < 8; i++) {
    F a = i * TAU / 8;
    set(LIP + i, mC + V3(sinf(a) * .052f, cosf(a) * .055f, -.004f), MW2);
  }
  set(TNG, mC + V3(0, 0, -.035f), MW2);
  for (int i = 0; i < 5; i++) set(LN + i, V3(-.205f, 1.035f - .15f * i, -.015f), i ? LN + i - 1 : PEL);
  const V3 ck[5] = {{.185f, 1.535f, -.05f}, {.105f, 1.545f, -.115f}, {.0f, 1.54f, -.145f}, {-.105f, 1.545f, -.115f}, {-.185f, 1.535f, -.05f}};
  for (int i = 0; i < 5; i++) set(CK + i, ck[i], CH);
  set(KB, V3(0, 1.50f, -.13f), CH), set(KL, V3(.17f, 1.50f, -.10f), CH), set(KR, V3(-.17f, 1.50f, -.10f), CH);
  set(BOOK, V3(.192f, 1.035f, .020f), PEL), set(LEAD, V3(-.178f, 1.02f, .105f), PEL);
  set(SPL, V3(.215f, 1.50f, -.01f), CLL), set(SPR, V3(-.215f, 1.50f, -.01f), CLR);
  for (int i = 0; i < 4; i++) set(EEL + i, V3(0, 1.50f + .115f * i, -.004f), i ? EEL + i - 1 : CH);
}
// ───────── helpers
static V3 ab(V3 p) { return V3(fabsf(p.x), p.y, p.z); }
static F saw(F f, F s = .11f) { return (1 - f) * ss(0, s, f); }
static F rivet(F u, F v, F r, F h) { F d = sqrtf(u * u + v * v); return h * (1 - ss(r * .45f, r, d)); }
static F ang(V3 p) { return atan2f(p.x, p.z); }
static F wrapF(F a) { a = fract(a / TAU + .5f) - .5f; return a * TAU; }
static vector<Part> P;
typedef function<F(V3)> SDF;
typedef function<Skin(V3)> SkinFn;
static Part &add(const string &n, SDF f, PaintFn pt, V3 lo, V3 hi, F h, int tris, int layer, F scale, SkinFn sk, bool sharp = true) {
  Part a;
  a.name = n, a.f = f, a.paint = pt, a.lo = lo, a.hi = hi, a.h = h, a.tris = tris, a.layer = layer, a.scale = scale, a.skin = sk, a.sharp = sharp;
  P.push_back(a);
  return P.back();
}
static SkinFn mir(SkinFn s) {
  return [s](V3 p) {
    Skin k = s(mx(p));
    for (int i = 0; i < 4; i++) {
      int &b = k.b[i];
      if ((b >= CLL && b <= HNL) || (b >= THL && b <= TOL)) b += 4;
      else if (b == DOL || b == SPL) b++;
    }
    return k;
  };
}
// the same part on the character's right
static Part &addR(const string &n, SDF f, PaintFn pt, V3 lo, V3 hi, F h, int tris, int layer, F scale, SkinFn sk, bool sharp = true) {
  return add(n, [f](V3 p) { return f(mx(p)); }, pt, V3(-hi.x, lo.y, lo.z), V3(-lo.x, hi.y, hi.z), h, tris, layer, scale, mir(sk), sharp);
}
static Skin two(int a, int b, F w) { // w of a, the rest of b
  Skin s;
  s.b[0] = a, s.w[0] = w, s.b[1] = b, s.w[1] = 1 - w;
  return s;
}
// ───────── the shapes the hero is built on, so that the two could be mistaken for each other
static F cuir(V3 p) { F d = sEll(p - V3(0, 1.315f, .006f), V3(.208f, .21f, .158f)); return smin(d, sEll(p - V3(0, 1.09f, .002f), V3(.166f, .15f, .13f)), .09f); }
static F hull2(F x, F z, F w, F f, F b) {
  x = fabsf(x);
  if (z > 0) {
    F k = z / f, lim = w * (1 - powf(min(k, 1.6f), 1.75f)), sl = w * 1.75f * powf(min(k, 1.3f), .75f) / f;
    return (x - lim) / sqrtf(1 + sl * sl);
  }
  F k0 = len(V2(x / w, z / b)), k1 = len(V2(x / (w * w), z / (b * b)));
  return k1 < 1e-6f ? -w : k0 * (k0 - 1) / k1;
}
static F bowD(V3 p) { F t = sat((p.y - 1.555f) / .18f), e = powf(t, .8f); return hull2(p.x, p.z, mix(.080f, .116f, e), mix(.108f, .188f, e), mix(.095f, .118f, t)); }
static F bowTop(V3 p) { return 1.727f + .020f * sat(p.z / .18f) * sat(p.z / .18f) + .035f * ss(-.02f, -.09f, p.z); }
static F skullD(V3 p) { return sEll(p - V3(0, 1.735f, -.004f), V3(.101f, .142f, .124f)); }
static F brow(V3 p) { return 1.768f - .07f * ss(.03f, -.06f, p.z); }
static vector<Seg> bodyS;
static Skin bodySk(V3 p) { return blendSkin(p, bodyS, 38); }
static Skin chestSk(V3 p) { return two(CH, SP, ss(1.08f, 1.24f, p.y)); }
static Skin hipSk(V3 p, F y0, F y1, F k) {
  Skin s;
  F w = ss(y0, y1, p.y), l = ss(-.07f, .07f, p.x);
  s.b[0] = PEL, s.w[0] = mix(k, 1, w), s.b[1] = THL, s.w[1] = (1 - s.w[0]) * l, s.b[2] = THR, s.w[2] = (1 - s.w[0]) * (1 - l);
  return s;
}
// fingers wrapped round the z axis at hand H
struct Hand {
  V3 H, w, out;
  vector<Tube> fg;
  Tube th;
  Hand(V3 h, V3 wrist, F gr) {
    H = h, w = wrist;
    V3 f = norm(H - w);
    out = norm(V3(f.x, f.y, 0));
    V3 up = norm(cross(V3(0, 0, 1), out));
    F fr = .0118f;
    for (int i = 0; i < 4; i++) {
      F z = (i - 1.5f) * .0238f + .004f;
      vector<V3> k;
      vector<F> r;
      F R = gr + fr;
      for (int s = 0; s <= 7; s++) {
        F a = mix(2.35f, -2.2f, s / 7.f) + .05f * i, rr = R * (s == 0 ? 1.5f : 1.f);
        k.push_back(H + out * (cosf(a) * rr * 1.05f) + up * (sinf(a) * rr) + V3(0, 0, z + .003f * s));
        r.push_back(fr * mix(1.1f, .80f, s / 7.f) * (1 + .10f * ((s == 2) + (s == 5))));
      }
      fg.push_back(spline(k, r, 4));
    }
    F R = gr + .012f;
    vector<V3> k;
    vector<F> r;
    for (int s = 0; s <= 4; s++) {
      F a = mix(-2.6f, -5.6f, s / 4.f);
      k.push_back(H + out * (cosf(a) * R * 1.1f) + up * (sinf(a) * R) + V3(0, 0, mix(.036f, .062f, s / 4.f)));
      r.push_back(.0125f * mix(1.15f, .85f, s / 4.f));
    }
    th = spline(k, r, 4);
  }
  F operator()(V3 p) const {
    F d = th(p);
    for (auto &t : fg) d = smin(d, t(p), .004f);
    Frame f = frame(w, H, V3(0, 0, 1));
    V3 q = f.to(p);
    F m = sBox(q - V3(0, f.L * .52f, .004f), V3(.017f, f.L * .52f, .043f), .016f);
    m = smin(m, sEll(q - V3(0, f.L * .05f, 0), V3(.030f, .035f, .034f)), .02f);
    return smin(d, m, .006f);
  }
};
// ───────── paints of its own
// iron that has been under too long: rust, salt, crust where it faces up or back
static Paint drowned(const Ctx &c, F crust = 1) {
  Paint o = mIronRust(c);
  F s = ss(-.05f, .4f, fb2n(c, 5, 11) + c.n.y * .18f);
  o.col = mix(o.col, hex(0x76827b), s * .34f), o.metal *= 1 - s * .5f, o.rough = mix(o.rough, .85f, s * .7f);
  F k = ss(.05f, .34f, fb2n(c, 5, 21) + c.n.y * .14f - c.p.z * .55f + c.p.x * .35f) * crust;
  return k > .02f ? barnOn(c, o, k) : o;
}
// light finds its way out here when there is any inside. Dark brown when there is none
static Paint leak(Paint o, F g) { g = sat(g); o.col = mix(o.col, hex(0x6a3310), g), o.emis = max(o.emis, g), o.metal *= 1 - g, o.rough = mix(o.rough, .9f, g); return o; }
static Paint black(const Ctx &) { Paint o; o.col = V3(.004f), o.rough = .95f; return o; }
// the lamprey's back: slate and olive, marbled, wet; pale underneath
static Paint eelSkin(const Ctx &c) {
  Paint o;
  F n = fb2n(c, 9), m = ss(-.06f, .06f, fb2n(c, 13, 4) + .55f * fb2n(c, 31, 6));
  o.col = mix(hex(0x5b5d50), hex(0x7f7c66), sat(.5f + n * 1.4f));
  o.col = mix(o.col, hex(0x191c19), m * .88f);
  o.col = mix(o.col, hex(0x9c9484), ss(.0f, -.7f, c.n.y) * .5f);
  o.col = mix(o.col, hex(0x0c0c0b), cav(c) * .85f);
  o.rough = .27f + .12f * m, o.sss = .3f, o.layer = L_SLIME, o.scale = 6;
  return o;
}
// ───────────────────────── the mouth ─────────────────────────
static const F mR = .128f;
static F cupZ(F r) { return -.040f + .078f * powf(r / mR, 1.7f); }
struct Tooth { V3 b, m, t; F r; };
static vector<Tooth> teeth;
static Skin mawSk(V3 p) {
  V3 q = p - mC;
  F r = len(V2(q.x, q.y / 1.05f)), a = atan2f(q.x, q.y);
  Skin s;
  F lip = ss(.036f, .090f, r) * ss(-.050f, -.012f, q.z);
  if (lip > .003f) {
    F u = fract(a / TAU + 1) * 8;
    int i = (int)floorf(u);
    F f = u - i;
    f = f * f * (3 - 2 * f);
    s.b[0] = LIP + i % 8, s.w[0] = lip * (1 - f), s.b[1] = LIP + (i + 1) % 8, s.w[1] = lip * f, s.b[2] = MW2, s.w[2] = 1 - lip;
    return s;
  }
  if (q.z > -.03f) { s.b[0] = MW2; return s; }
  F u = clamp((q.z + .13f) / .100f, 0, 1) * 2; // along the neck: root, middle, mouth
  if (u < 1) return two(MW1, MW0, ss(0, 1, u));
  return two(MW2, MW1, ss(1, 2, u));
}
static void maw() {
  teeth.clear();
  // horn teeth in rings, each ring turned a little further than the last, so that they run in curves toward the throat
  const F rr[7] = {.0245f, .0400f, .0560f, .0720f, .0870f, .1000f, .1110f};
  const int nn[7] = {7, 11, 14, 17, 21, 26, 32};
  for (int k = 0; k < 7; k++)
    for (int i = 0; i < nn[k]; i++) {
      F a = (i + (h1(k, i, 3) - .5f) * .22f) / nn[k] * TAU + k * .23f, r = rr[k] + (h1(k, i, 5) - .5f) * .003f;
      F big = mix(1.f, .36f, powf(k / 6.f, .8f)) * mix(.82f, 1.18f, h1(k, i, 7));
      if (h1(k, i, 9) < .05f) continue; // some are missing
      V3 o(sinf(a), cosf(a) * 1.05f, 0), b = mC + o * r + V3(0, 0, cupZ(r) - .003f);
      F L = .0310f * big;
      V3 g = norm(o * -.45f + V3(0, 0, 1)), g2 = norm(o * -1.25f + V3(0, 0, .55f));
      teeth.push_back({b, b + g * (L * .58f), b + g * (L * .58f) + g2 * (L * .60f), .0112f * mix(1.f, .42f, k / 6.f)});
    }
  static Tube nk = spline({V3(0, 1.640f, -.085f), V3(0, 1.648f, -.045f), V3(0, 1.656f, .005f), V3(0, 1.663f, .036f), mC + V3(0, 0, -.034f)}, {.050f, .057f, .058f, .059f, .066f}, 6);
  add("oral", [](V3 p) {
    V3 q = p - mC;
    F r = len(V2(q.x, q.y / 1.05f)), a = atan2f(q.x, q.y);
    F fr = fract(a / TAU * 84), fringe = 1 - powf(fabsf(fr * 2 - 1), 2.f);
    F R = mR * (1 + .018f * sinf(a * 3 + 1) + .012f * sinf(a * 8 + 2)) + .0045f * fringe;
    F t = mix(.0150f, .0045f, ss(.05f, .105f, r)), z = cupZ(min(r, R)) + .0011f * sinf(a * 34 + r * 60) * ss(.03f, .06f, r) * ss(R, .1f, r);
    F d = smax((fabsf(q.z - z + t) - t) * .74f, r - R, .005f);
    /*rolled lip*/ d = smin(d, len(V2(r - mR * .965f, q.z - cupZ(mR * .965f) + .003f)) - .0068f - .0012f * sinf(a * 42), .006f);
    F tb = nk(p);
    tb -= .0026f * sinf(p.z * 230 + 2.2f * sinf(a * 3)) * ss(-.02f, -.05f, q.z) + .0016f * noise(p * 60);
    d = smin(d, smax(tb, q.z + .026f, .004f), .040f);
    return smax(d, -sCap(q, V3(0, 0, -.085f), V3(0, 0, -.010f), .0165f + .002f * sinf(a * 8)), .006f);
  }, [](const Ctx &c) {
    V3 q = c.p - mC;
    F r = len(V2(q.x, q.y / 1.05f)), a = atan2f(q.x, q.y);
    if (q.z < cupZ(min(r, mR)) - .0055f && r < mR) return mixP(eelSkin(c), mWetFlesh(c, V3(.27f, .20f, .17f)), ss(.095f, .128f, r) * .85f);
    V3 in = mix(V3(.105f, .018f, .016f), V3(.30f, .175f, .150f), ss(.018f, .060f, r));
    Paint o = mWetFlesh(c, mix(in, V3(.42f, .345f, .275f), ss(.055f, .118f, r)));
    /*bruised round each tooth*/ F m = 9;
    for (auto &t : teeth) m = min(m, len(V2(c.p.x - t.b.x, c.p.y - t.b.y)) - t.r);
    o.col = mix(o.col, hex(0x3a1518), ss(.008f, .000f, m) * .75f);
    o.col = mix(o.col, hex(0x5d4a52), ss(.2f, 1.f, sinf(a * 17 + r * 30)) * .25f);
    o.scale = 5, o.rough = .20f;
    F g = ss(.024f, .010f, r);
    o.col = mix(o.col, hex(0xc8661f), g), o.emis = g;
    return o;
  }, V3(-.150f, 1.51f, -.12f), V3(.150f, 1.82f, .140f), .0030f, 6400, L_MEMBRANE, 5, mawSk, false);
  add("teeth", [](V3 p) {
    F d = .03f;
    for (auto &t : teeth) {
      V3 q = p - t.m;
      if (dot(q, q) > (d + .028f) * (d + .028f)) continue;
      d = min(d, min(sCone(p, t.b, t.m, t.r, t.r * .58f), sCone(p, t.m, t.t, t.r * .58f, .0006f)));
    }
    return d;
  }, [](const Ctx &c) {
    Paint o;
    F d = 9, u = 0;
    for (auto &t : teeth) { F e = min(len(c.p - t.m), min(len(c.p - t.b), len(c.p - t.t))); if (e < d) d = e, u = segT(c.p, t.b, t.t); }
    o.col = mix(hex(0xd8b777), hex(0xa3682c), ss(.1f, .7f, u));
    o.col = mix(o.col, hex(0x3b1a0a), ss(.70f, 1.f, u));
    o.col = mix(o.col, hex(0x54291c), ss(.22f, .0f, u) * .7f);
    o.rough = .20f, o.sss = .5f;
    return o;
  }, V3(-.135f, 1.53f, .030f), V3(.135f, 1.80f, .145f), .0021f, 6600, L_IVORY, 6, mawSk).err = .05f;
  add("tongue", [](V3 p) {
    V3 q = p - (mC + V3(0, 0, -.030f));
    F d = sCone(q, V3(0, 0, -.03f), V3(0, 0, .008f), .0105f, .0125f);
    d = smax(d, -sCap(q, V3(0, .03f, .022f), V3(0, -.03f, .022f), .0045f), .003f);
    for (int s = -1; s <= 1; s += 2)
      for (int i = 0; i < 4; i++) { V3 b(s * .0065f, (i - 1.5f) * .0058f, .012f); d = min(d, sCone(q, b, b + V3(s * -.002f, 0, .010f), .0028f, .0006f)); }
    return d;
  }, [](const Ctx &c) {
    Paint o = mWetFlesh(c, V3(.42f, .10f, .08f));
    F k = ss(-.016f, -.010f, c.p.z - mC.z);
    o.col = mix(o.col, hex(0xe0a24a), k), o.rough = .25f, o.scale = 6;
    return o;
  }, V3(-.018f, 1.645f, .015f), V3(.018f, 1.685f, .085f), .0018f, 700, L_MEMBRANE, 6, rigid(TNG));
}
// seven holes down each side of the throat. Nothing looks out of them
static F gills(V3 p, F y0, F dy, int n, F r, F cx = 0, F cz = 0) {
  F d = 9;
  for (int i = 0; i < n; i++) {
    F y = y0 - dy * i, a = 1.15f + .06f * i;
    V3 q = V3(fabsf(p.x - cx), p.y, p.z - cz) - V3(sinf(a) * r, y, cosf(a) * r);
    d = min(d, len(V3(q.x, q.y * .75f, q.z)) - .0100f);
  }
  return d;
}
static void throat() { // the short neck between collar and helm
  static Tube nk = spline({V3(0, 1.44f, -.012f), V3(0, 1.50f, -.010f), V3(0, 1.56f, -.010f), V3(0, 1.62f, -.020f), V3(0, 1.66f, -.045f)}, {.075f, .066f, .060f, .060f, .058f}, 5);
  auto g = [](V3 p) { return gills(p, 1.606f, .0265f, 4, .064f, 0, -.012f); };
  add("throat", [=](V3 p) { F d = nk(p); d -= .0022f * sinf(p.y * 190 + sinf(ang(p) * 3) * 2) + .0015f * noise(p * 50); F h = g(p); d = smin(d, h - .0045f, .006f); return smax(d, -h, .003f); },
      [=](const Ctx &c) { Paint o = eelSkin(c); return leak(o, ss(.0015f, -.004f, g(c.p))); }, V3(-.09f, 1.43f, -.12f), V3(.09f, 1.66f, .07f), .0036f, 1300, L_SLIME, 5, [](V3 p) { return two(HD, CH, ss(1.49f, 1.61f, p.y)); }, false);
}
static void neck() { // Hester's: no helm, only this
  static Tube nk = spline({V3(0, 1.42f, -.004f), V3(0, 1.50f, -.004f), V3(0, 1.62f, -.004f), V3(0, 1.74f, -.004f), V3(0, 1.86f, -.004f), V3(0, 1.96f, -.004f)}, {.088f, .078f, .066f, .060f, .058f, .058f}, 6);
  auto g = [](V3 p) { return gills(p, 1.905f, .040f, 7, .061f, 0, -.004f); };
  add("longneck", [=](V3 p) { F d = nk(p); F a = ang(p); d -= .0035f * sinf(p.y * 130 + sinf(a * 2) * 1.6f) + .0018f * noise(p * 45); /*the fin along its back*/ F fin = smax(fabsf(p.x) - .0028f, fabsf(p.z + .070f) - .030f * ss(1.62f, 1.74f, p.y) * (1 + .15f * sinf(p.y * 160)), .003f); d = smin(d, fin, .012f); F h = g(p); d = smin(d, h - .0055f, .007f); return smax(d, -h, .003f); },
      [=](const Ctx &c) { return leak(eelSkin(c), ss(.0015f, -.004f, g(c.p))); }, V3(-.11f, 1.40f, -.14f), V3(.11f, 1.96f, .11f), .0040f, 4200, L_SLIME, 4, [](V3 p) {
        F u = clamp((p.y - 1.50f) / .115f, 0, 3.999f);
        int k = (int)u;
        F f = u - k;
        f = f * f * (3 - 2 * f);
        if (p.y < 1.50f) return two(EEL, CH, ss(1.45f, 1.52f, p.y));
        return k >= 3 ? rigid(EEL + 3)(p) : two(EEL + k + 1, EEL + k, f);
      }, false);
  // what is left of a helm: a torn iron rim she wears like a collar
  add("rim", [](V3 p) {
    F a = ang(p), r = len(V2(p.x, p.z * 1.02f)), top = 1.560f + .035f * noise(V3(a * 2.2f, 3, 1)) + .030f * fabsf(noise(V3(a * 6, 1, 7)));
    F d = smax(fabsf(r - .104f - .10f * sat((p.y - 1.50f) / .1f) * .22f) - .0034f, max(1.500f - p.y, p.y - top), .002f);
    F u = a * .104f / .034f;
    return d - rivet((fract(u) - .5f) * .034f, p.y - 1.518f, .0062f, .0040f);
  }, [](const Ctx &c) { return drowned(c); }, V3(-.16f, 1.49f, -.16f), V3(.16f, 1.62f, .16f), .0032f, 1500, L_IRON, 4, rigid(CH));
}
// ───────────────────────── helms ─────────────────────────
// an eye at the port, round and pale. It does not turn
static void eyes(V3 c0, F r) {
  auto f = [=](V3 q) { return sEll(ab(q) - c0, V3(r * .62f, r, r)); };
  add("eyes", f, [=](const Ctx &c) {
    Paint o;
    V3 q = ab(c.p) - c0;
    F e = len(V2(q.y, q.z)) / r;
    o.col = mix(hex(0xcfd6cf), hex(0x6f8a8c), ss(.45f, .85f, e));
    o.col = mix(V3(.003f), o.col, ss(.30f, .36f, e));
    o.col = mix(o.col, hex(0x33302a), ss(.8f, 1.f, e));
    o.rough = .07f, o.sss = .4f, o.emis = .10f * ss(.36f, .5f, e) * ss(.9f, .7f, e);
    return o;
  }, V3(-c0.x - r, c0.y - r - .003f, c0.z - r - .003f), V3(c0.x + r, c0.y + r + .003f, c0.z + r + .003f), .0026f, 420, L_MEMBRANE, 5, rigid(HD), false);
}
static const F HZ = .018f; // the helm opens along here
static F bowPlank(V3 p) { F k = sat(p.z / .17f); return (p.y - 1.545f) / .0375f - .95f * k * k; }
static F bowShell(V3 p, bool nails = true) {
  F d0 = bowD(p), v = bowPlank(p), f = fract(v), th = .0030f + .0072f * saw(f, .13f) + .0009f * noise(p * 30);
  F u = ang(p) * .115f / .029f;
  if (nails && h1((int)floorf(u), (int)floorf(v), 5) > .16f) th += rivet((fract(u) - .5f) * .029f, (f - .30f) * .0375f, .0052f, .0034f);
  F d = smax(d0 - th, -(d0 + .0040f), .0015f);
  d = smax(d, p.y - bowTop(p), .002f);
  F k = sat(p.z / .17f);
  return smax(d, 1.548f - .03f * k - p.y, .004f);
}
static Paint bowPaint(const Ctx &c) {
  F d0 = bowD(c.p), k = ss(.0f, -.0025f, d0); // inside the doors
  F f = fract(bowPlank(c.p));
  Paint o = drowned(c, .8f);
  o = leak(o, (1 - ss(.02f, .07f, f)) * ss(-.1f, .25f, fb2n(c, 22, 3)) * (1 - k) * .9f);
  if (k > 0) {
    // the inner side: slime, and somebody's tally of days
    Paint q = mWetFlesh(c, V3(.060f, .034f, .028f));
    F tu = (c.p.z - .035f) / .0105f, tv = (c.p.y - 1.60f) / .030f, m = fabsf(fract(tu) - .5f) * .0105f;
    if (tu > 0 && tu < 9 && tv > 0 && tv < 3 && fract(tv) < .72f && (int)floorf(tu) % 5 != 4) q.col = mix(q.col, hex(0xa39a84), ss(.0024f, .0010f, m)), q.rough = .7f;
    q.emis = .22f, q.layer = L_SLIME, q.scale = 6;
    o = mixP(o, q, k);
  }
  return o;
}
static void helmProw() {
  // the two leaves of the bow
  auto leaf = [](V3 p, F side) { // side 1: his left leaf, which kept the stem
    F d = bowShell(p);
    d = smax(d, HZ - p.z + .002f, .002f);
    if (side < 0) { /*the bare edge, chewed*/ F t = sat((p.y - 1.555f) / .18f); d = smax(d, p.z - mix(.108f, .188f, powf(t, .8f)) + .011f + .010f * fabsf(noise(V3(p.y * 55, 5, 2))), .0015f); }
    return smax(d, .0010f - p.x * side, .0015f);
  };
  V3 lo(-.002f, 1.50f, .012f), hi(.13f, 1.765f, .205f);
  add("leafL", [=](V3 p) { return leaf(p, 1); }, bowPaint, lo, hi, .0021f, 3300, L_IRON, 4, rigid(DOL));
  add("leafR", [=](V3 p) {
    F d = leaf(p, -1);
    for (int i = 0; i < 4; i++) { // the breaths
      V3 c(-.072f + .0125f * i, 1.632f + .004f * i, .078f + .019f * i), q = p - c, dir = norm(V3(-.8f, 0, .6f));
      F al = dot(q, dir);
      V3 pr = q - dir * al;
      d = sub(d, smax(sCap(pr, V3(0, -.016f, 0), V3(0, .016f, 0), .0032f), fabsf(al) - .03f, .001f), .0015f);
    }
    return d;
  }, bowPaint, V3(-.13f, lo.y, lo.z), V3(.002f, hi.y, hi.z), .0021f, 3500, L_IRON, 4, rigid(DOR_));
  // the back of the bow stays with the skull
  add("bowBack", [](V3 p) { return smax(bowShell(p), p.z - HZ, .002f); }, bowPaint, V3(-.135f, 1.53f, -.135f), V3(.135f, 1.785f, .024f), .0024f, 2400, L_IRON, 4, rigid(HD));
  // brass: gunwales on each leaf and round the back, and the stem, snapped, on the left one
  auto rail = [](V3 p) { F d0 = bowD(p), y = p.y - bowTop(p), d = len(V2(d0 - .004f, y)) - .0075f; return smin(d, smax(fabsf(d0 - .006f) - .0035f, fabsf(y + .011f) - .006f, .001f), .002f) - .0008f * noise(p * 60); };
  static Tube st = spline({V3(.003f, 1.512f, .098f), V3(.003f, 1.555f, .112f), V3(.003f, 1.60f, .136f), V3(.003f, 1.65f, .158f), V3(.003f, 1.70f, .176f), V3(.003f, 1.728f, .187f), V3(.004f, 1.744f, .197f)}, {.0055f, .0085f, .0092f, .0095f, .0095f, .0092f, .0070f}, 5);
  auto brass = [](const Ctx &c) { return mBrass(c); };
  add("railL", [=](V3 p) { F d = smax(rail(p), HZ - p.z, .002f); d = smax(d, .001f - p.x, .001f); F s = st(p); s = smax(s, p.y - 1.742f - .3f * p.x + .010f * noise(p * 90), .001f); return smin(d, s, .003f); }, brass, V3(-.012f, 1.50f, .010f), V3(.135f, 1.775f, .215f), .0023f, 1300, L_BRASS, 5, rigid(DOL));
  add("railR", [=](V3 p) { F d = smax(rail(p), HZ - p.z, .002f); d = smax(d, .001f + p.x, .001f); return smax(d, p.z - .150f - .012f * noise(p * 70), .002f); }, brass, V3(-.135f, 1.70f, .010f), V3(.004f, 1.775f, .175f), .0023f, 600, L_BRASS, 5, rigid(DOR_));
  add("railB", [=](V3 p) { return smax(rail(p), p.z - HZ, .002f); }, brass, V3(-.14f, 1.70f, -.14f), V3(.14f, 1.785f, .024f), .0025f, 800, L_BRASS, 5, rigid(HD));
  // skull, dented, one band sprung
  add("skull", [](V3 p) {
    V3 dent = p - V3(-.060f, 1.845f, .055f);
    F d0 = skullD(p) + .016f * expf(-dot(dent, dent) / .0011f), th = .0035f + .0011f * noise(p * 28), bz = fabsf(p.z + .012f);
    th += .0034f * (1 - ss(.0105f, .0125f, bz)) + rivet(p.z + .012f, (fract((p.y - 1.70f) / .030f) - .5f) * .030f, .0045f, .0024f);
    F by = p.y - brow(p), u = ang(p) * .11f / .022f;
    th += .0045f * (1 - ss(.0115f, .0135f, by)) + rivet((fract(u) - .5f) * .022f, by - .0065f, .0036f, .0020f);
    F d = smax(d0 - th, -(d0 + .0038f), .0015f);
    /*a split running up from the brow*/ F cr = fabsf(p.x - .038f - .010f * noise(V3(p.y * 40, 1, 1)) - .25f * (p.y - 1.80f)) - .0035f * ss(1.862f, 1.775f, p.y);
    if (p.z > 0) d = smax(d, -cr, .001f);
    return smax(d, -by, .0015f);
  }, [](const Ctx &c) { F in = ss(-.001f, -.003f, skullD(c.p)); return mixP(drowned(c, .9f), black(c), in); }, V3(-.125f, 1.66f, -.15f), V3(.125f, 1.90f, .15f), .0022f, 3300, L_IRON, 4, rigid(HD));
  add("crest", [](V3 p) {
    F d0 = skullD(p), a = atan2f(p.y - 1.735f, p.z + .004f), t = sat((a - .45f) / (PI * .98f - .45f));
    if (p.y < 1.735f && p.z < 0) t = 1;
    F H = .052f * powf(sinf(PI * powf(t, .62f)), .8f) + .004f, sc = fract(t * 11);
    int id = (int)floorf(t * 11);
    H *= (.80f + .20f * (1 - powf(fabsf(sc * 2 - 1), 2.f))) * (id == 4 || id == 5 ? .30f : id == 8 ? .55f : 1.f); // three spines broken off
    F w = .0032f + .0022f * (1 - ss(.10f, .22f, min(sc, 1 - sc))) - .018f * max(d0, 0.f);
    F d = smax(fabsf(p.x) - max(w, .0012f), d0 - H - .004f * noise(p * 80), .0025f);
    d = smax(d, -(d0 + .001f), .001f), d = smax(d, (.40f - a) * .12f, .002f);
    if (p.y < 1.735f) d = smax(d, 1.700f - p.y, .003f);
    F b = smax(smax(fabsf(p.x) - .0085f, d0 - .0085f, .003f), -d0, .001f);
    b = smax(b, (.30f - a) * .12f, .002f);
    if (p.y < 1.735f) b = smax(b, 1.69f - p.y, .002f);
    return min(d, b);
  }, brass, V3(-.02f, 1.66f, -.20f), V3(.02f, 1.95f, .17f), .0026f, 1500, L_BRASS, 5, rigid(HD));
  auto port = [](V3 q) {
    V3 l = q - V3(.112f, 1.694f, -.018f), c(l.y, l.x, l.z);
    F d = sTorus(c, .0285f, .0068f);
    for (int i = 0; i < 6; i++) { F a = i * TAU / 6 + .3f; d = smin(d, sSphere(l - V3(.0065f, cosf(a) * .0285f, sinf(a) * .0285f), .0048f), .001f); }
    return d;
  };
  add("portL", port, brass, V3(.095f, 1.655f, -.06f), V3(.130f, 1.735f, .025f), .0021f, 520, L_BRASS, 5, rigid(HD));
  addR("portR", port, brass, V3(.095f, 1.655f, -.06f), V3(.130f, 1.735f, .025f), .0021f, 520, L_BRASS, 5, rigid(HD));
  eyes(V3(.099f, 1.694f, -.018f), .0235f);
  add("inner", [](V3 p) { return smax(sEll(p - V3(0, 1.705f, -.015f), V3(.086f, .120f, .088f)), p.z - .020f, .01f); }, black, V3(-.09f, 1.58f, -.11f), V3(.09f, 1.83f, .03f), .0055f, 420, L_LEATHER, 5, rigid(HD), false);
  throat();
}
// the old diver's bonnet: beaten copper, one round window, and the window is a door
static void helmBell() {
  static const V3 c(0, 1.700f, -.002f), W(0, 1.690f, .122f);
  auto ball = [](V3 p) { V3 q = p - c; return smin(sEll(q, V3(.138f, .146f, .138f)), sCone(p, V3(0, 1.545f, -.002f), V3(0, 1.62f, -.002f), .125f, .118f), .05f); };
  add("bonnet", [=](V3 p) {
    F b = ball(p), a = ang(p - c), th = .0032f + .0010f * noise(p * 26) + .0016f * noise(p * 9);
    V3 q = p - c;
    /*riveted seams*/ F s1 = fabsf(q.x) * (p.z < 0 ? 1.f : 9.f), s2 = fabsf(p.y - 1.640f);
    th += .0030f * (1 - ss(.0085f, .0105f, s1)) + .0034f * (1 - ss(.0095f, .0115f, s2));
    th += rivet((fract(a * .132f / .030f) - .5f) * .030f, p.y - 1.640f, .0048f, .0030f);
    if (p.z < 0) th += rivet(q.x, (fract((p.y - 1.65f) / .030f) - .5f) * .030f, .0048f, .0030f);
    /*a blow from above*/ V3 dn = p - V3(.075f, 1.815f, -.03f);
    F d0 = b + .020f * expf(-dot(dn, dn) / .0016f);
    F d = smax(d0 - th, -(d0 + .0035f), .0015f);
    d = smax(d, 1.552f - p.y, .002f);
    d = sub(d, sCap(p, W, W + V3(0, 0, .1f), .0560f), .002f);
    /*neck flange and its bolts*/ F r = len(V2(p.x, p.z + .002f)), fl = smax(fabsf(r - .148f) - .024f, fabsf(p.y - 1.556f) - .0065f, .003f), k = TAU / 12, ca = (floorf(a / k) + .5f) * k;
    fl = smin(fl, sCyl(p - V3(sinf(ca) * .158f, 1.566f, cosf(ca) * .158f - .002f), .009f, .0078f, .002f), .002f);
    if (a > 2.1f && a < 2.75f) fl = .02f;
    return min(d, fl);
  }, [=](const Ctx &cx) {
    Paint o = mixP(mVerdigris(cx), mBellMetal(cx), ss(-.30f, .06f, fb2n(cx, 6, 9) + cx.n.y * .10f));
    o.col = o.col * .72f;
    F e = ss(.0f, .5f, cx.cv) * .5f, k = ss(-.0005f, -.003f, ball(cx.p));
    o.col = mix(o.col, hex(0x7c4b2c), e), o.metal = max(o.metal, e);
    F b = ss(.08f, .36f, fb2n(cx, 5, 21) - cx.p.z * .9f + cx.p.x * .25f);
    if (b > .02f) o = barnOn(cx, o, b);
    return mixP(o, black(cx), k);
  }, V3(-.18f, 1.54f, -.18f), V3(.18f, 1.86f, .16f), .0030f, 6200, L_SILVER, 3, rigid(HD));
  auto br = [](const Ctx &cx) { return mBrass(cx); };
  add("window", [](V3 p) { V3 q = p - (W + V3(0, 0, .006f)); F d = sTorus(V3(q.x, q.z, q.y), .0595f, .0085f); for (int i = 0; i < 8; i++) { F a = (i + .5f) * TAU / 8; d = smin(d, sSphere(q - V3(sinf(a) * .0605f, cosf(a) * .0605f, .008f), .0055f), .002f); } return d; }, br, V3(-.075f, 1.615f, .110f), V3(.075f, 1.765f, .148f), .0024f, 1000, L_BRASS, 5, rigid(HD));
  add("pane", [](V3 p) {
    V3 q = p - (W + V3(0, 0, .018f));
    F r = len(V2(q.x, q.y)), d = sTorus(V3(q.x, q.z, q.y), .0505f, .0075f);
    F g = smax(r - .050f, fabsf(q.z) - .0030f, .001f); /*glass, starred and holed*/
    V3 h = q - V3(-.012f, .010f, 0);
    F a = atan2f(h.x, h.y), st = len(V2(h.x, h.y)) - .013f - .012f * powf(fabsf(sinf(a * 2.5f + .4f)), 3.f);
    d = min(d, smax(g, -st, .0008f));
    d = smin(d, sCap(q, V3(.058f, -.012f, 0), V3(.066f, -.012f, 0), .006f), .003f), d = smin(d, sCap(q, V3(.058f, .012f, 0), V3(.066f, .012f, 0), .006f), .003f); /*hinge*/
    return smin(d, sCap(q, V3(-.056f, 0, .002f), V3(-.072f, .002f, .008f), .0045f), .003f); /*latch*/
  }, [](const Ctx &cx) { V3 q = cx.p - (W + V3(0, 0, .018f)); if (len(V2(q.x, q.y)) < .0445f) { Paint o = mGlass(cx, V3(.020f, .050f, .046f)); o.layer = L_GLASS, o.scale = 5; return o; } return mBrass(cx); }, V3(-.080f, 1.63f, .120f), V3(.080f, 1.75f, .162f), .0021f, 1700, L_BRASS, 5, rigid(DOL));
  auto side = [](V3 q) {
    V3 l = q - V3(.134f, 1.700f, -.012f), t(l.y, l.x, l.z);
    F d = sTorus(t, .040f, .0080f);
    for (int i = -1; i <= 1; i++) d = min(d, max(sCap(l, V3(.004f, -.04f, i * .020f), V3(.004f, .04f, i * .020f), .0033f), len(V2(l.y, l.z)) - .04f));
    return d;
  };
  add("sideL", side, br, V3(.112f, 1.645f, -.066f), V3(.150f, 1.755f, .042f), .0024f, 800, L_BRASS, 5, rigid(HD));
  addR("sideR", side, br, V3(.112f, 1.645f, -.066f), V3(.150f, 1.755f, .042f), .0024f, 800, L_BRASS, 5, rigid(HD));
  // the air pipe, torn off short
  static Tube hose = spline({V3(-.055f, 1.795f, -.105f), V3(-.066f, 1.815f, -.150f), V3(-.075f, 1.790f, -.190f), V3(-.085f, 1.715f, -.205f), V3(-.080f, 1.640f, -.200f)}, {.0185f, .0180f, .0165f, .0160f, .0165f}, 6);
  add("hose", [](V3 p) { F t; F d = hose(p, &t); d -= .0022f * fabsf(sinf(t * 70)); d = smax(d, -(hose(p) + .0055f), .001f); d = smax(d, 1.642f + .012f * noise(p * 80) - p.y, .001f); return smin(d, sCyl(rx(p - V3(-.055f, 1.793f, -.103f), .9f), .010f, .024f, .003f), .002f); }, [](const Ctx &cx) { return cx.p.z > -.125f && cx.p.y > 1.76f ? mBrass(cx) : tarOn(cx, mLeather(cx), .8f); }, V3(-.115f, 1.625f, -.235f), V3(-.025f, 1.845f, -.075f), .0027f, 1300, L_LEATHER, 6, rigid(HD));
  eyes(V3(.124f, 1.700f, -.012f), .030f);
  add("inner", [](V3 p) { return smax(sEll(p - V3(0, 1.70f, -.010f), V3(.118f, .125f, .115f)), p.z - .060f, .01f); }, black, V3(-.12f, 1.57f, -.13f), V3(.12f, 1.83f, .07f), .0065f, 420, L_LEATHER, 5, rigid(HD), false);
  throat();
}
// a sou'wester and a turned-up collar, and the dark between them
static void helmHood() {
  auto crown = [](V3 p) { return sEll(p - V3(0, 1.752f, -.008f), V3(.113f, .112f, .126f)); };
  auto oil = [](const Ctx &c) { Paint o = mOilskin(c, V3(.060f, .046f, .026f)); F s = ss(.1f, .45f, fb2n(c, 6, 5) + c.n.y * .15f); o.col = mix(o.col, hex(0x8b8d80), s * .5f); return o; };
  add("souwester", [=](V3 p) {
    F d0 = crown(p), a = ang(p), u = fract(a / TAU * 6 + .5f) - .5f, seam = .0030f * (1 - ss(.0015f, .0045f, fabsf(u) * .113f * TAU / 6));
    F d = smax(d0 - .0030f - seam, -(d0 + .0030f), .002f);
    d = smax(d, 1.748f - p.y, .002f);
    /*brim: short over the face, long down the back*/ F r = len(V2(p.x / .113f, (p.z + .008f) / .126f)), bk = ss(.2f, -1.f, cosf(a)), R = mix(1.42f, 2.45f, bk);
    F y = 1.752f - (r - 1) * mix(.018f, .085f, bk) - .030f * powf(max(r - 1.f, 0.f), 2.f) * bk + .010f * sinf(a * 5 + 1) * (r - 1) + .008f * noise(p * 14);
    F rim = smax((fabsf(p.y - y) - .0036f - .0030f * ss(R - .10f, R - .04f, r)) * .75f, max(r - R - .05f * noise(V3(a * 3, 1, 2)), .97f - r) * .1f, .003f);
    return smin(d, rim, .010f) - .0010f * noise(p * 50);
  }, oil, V3(-.29f, 1.55f, -.36f), V3(.29f, 1.88f, .20f), .0038f, 4200, L_OILSKIN, 3, rigid(HD));
  // the collar, two flaps that part in front
  auto col = [](V3 p, F s) {
    F a = ang(p - V3(0, 0, -.012f)), t = sat((p.y - 1.50f) / .20f), R = mix(.118f, .126f, t) + .014f * sinf(t * PI) + .006f * sinf(a * 5 + t * 4);
    F r = len(V2(p.x, (p.z + .012f) * mix(1.f, .86f, t))), top = 1.695f + .028f * cosf(a) + .012f * sinf(a * 3) + .006f * noise(p * 40);
    F d = smax(fabsf(r - R) - .0040f, max(1.485f - p.y, p.y - top), .003f);
    return smax(d, .012f * (s > 0 ? 1 : -.4f) - p.x * s, .002f);
  };
  auto skin = [](V3 p) { F f = ss(-.02f, .10f, p.z) * ss(1.53f, 1.62f, p.y); Skin s; s.b[0] = CH, s.w[0] = (1 - f) * ss(1.62f, 1.52f, p.y), s.b[1] = p.x > 0 ? DOL : DOR_, s.w[1] = f, s.b[2] = HD, s.w[2] = 1 - s.w[0] - f; return s; };
  add("collarL", [=](V3 p) { return col(p, 1); }, oil, V3(-.01f, 1.47f, -.19f), V3(.19f, 1.75f, .18f), .0034f, 2000, L_OILSKIN, 3, skin);
  add("collarR", [=](V3 p) { return col(p, -1); }, oil, V3(-.19f, 1.47f, -.19f), V3(.01f, 1.75f, .18f), .0034f, 2000, L_OILSKIN, 3, skin);
  // knotted cord round the crown: prayers, or days
  add("cord", [=](V3 p) { F y = p.y - 1.772f - .010f * sinf(ang(p) * 2 + 1), d = len(V2(crown(p) - .007f, y)) - .0058f, u = ang(p) / TAU * 17; F k = (fract(u) - .5f) * TAU / 17 * .118f; return smin(d, len(V3(crown(p) - .009f, y, k)) - .0098f, .004f); }, [](const Ctx &c) { Paint o = mRope(c); o.col = mix(o.col, hex(0xc9bf9f), .45f); return o; }, V3(-.14f, 1.74f, -.15f), V3(.14f, 1.80f, .14f), .0028f, 1500, L_ROPE, 7, rigid(HD));
  add("inner", [](V3 p) { return smax(sEll(p - V3(0, 1.690f, -.030f), V3(.095f, .120f, .080f)), p.z - .010f, .01f); }, black, V3(-.1f, 1.56f, -.12f), V3(.1f, 1.82f, .02f), .0065f, 380, L_LEATHER, 5, rigid(HD), false);
  eyes(V3(.082f, 1.722f, .038f), .0150f);
  throat();
}
// ───────────────────────── the body everybody shares ─────────────────────────
static Paint linen(const Ctx &c) { Paint o; F n = fb2n(c, 7), st = ss(.0f, .35f, fb2n(c, 5, 6) + (.45f - c.p.y) * .5f); o.col = mix(hex(0x7f7867), hex(0xb0a78f), sat(.5f + n * 1.3f)); o.col = mix(o.col, hex(0x3d3a2c), st * .7f); o.col = mix(o.col, hex(0x14130f), cav(c) * .75f); o.rough = .93f; return o; }
static F ropeR(F tw, F r) { return r * (1 + .15f * fabsf(sinf(tw))); }
static void core() {
  auto cloth = [](const Ctx &c) { return siltOn(c, tarOn(c, mWool(c, V3(.030f, .026f, .021f)), .35f), .5f); };
  add("trousers", [](V3 p) {
    V3 q = ab(p);
    F d = sEll(p - V3(0, .975f, -.005f), V3(.166f, .10f, .120f));
    static const Frame th = frame(jTh, jSh), sh = frame(jSh, jFt);
    V3 a = th.to(q), b = sh.to(q);
    F t = a.y / th.L, t2 = b.y / sh.L, l = sCone(q, jTh, jSh, .092f, .064f), s = sCone(q, jSh, jFt, .062f, .050f);
    l -= .005f * powf(fabsf(sinf(atan2f(a.x, a.z) * 5)), .6f) + .008f * sinf(t * 46 + noise(p * 15) * 3) * ss(.6f, 1, t);
    s -= .004f + .006f * sinf(t2 * 40 + noise(p * 17) * 3) * (1 - ss(.0f, .35f, t2));
    return smin(d, smin(l, s, .03f), .05f) - .0012f * noise(p * 50);
  }, cloth, V3(-.26f, .09f, -.16f), V3(.26f, 1.06f, .16f), .0058f, 1700, L_WOOL, 3.2f, bodySk, false);
  add("sleeves", [](V3 p) {
    V3 q = ab(p);
    static const Frame ua = frame(jUa, jFa), fa = frame(jFa, jHn);
    V3 a = ua.to(q), b = fa.to(q);
    F t1 = a.y / ua.L, t2 = b.y / fa.L, sd = p.x > 0 ? 0 : 40;
    F ra = sCone(q, jUa - ua.y * .03f, jFa, .073f, .053f), rb = sCone(q, jFa, jHn, .053f, .040f);
    ra -= .0045f * powf(fabsf(sinf(atan2f(a.x, a.z) * 4)), .6f) + .007f * sinf(t1 * 40 + noise(p * 18 + V3(sd)) * 3) * ss(.35f, 1.f, t1);
    rb -= .004f * powf(fabsf(sinf(atan2f(b.x, b.z) * 4)), .6f) + .005f * sinf(t2 * 38 + noise(p * 20) * 2);
    F d = smin(ra, rb, .03f) - .0014f * noise(p * 55);
    /*open at the shoulder, and nothing in it*/ d = smax(d, -sCone(q, jUa - ua.y * .10f, jUa + ua.y * .10f, .068f, .050f), .004f);
    return smax(d, -.055f - a.y + .012f * noise(p * 30), .004f);
  }, [](const Ctx &c) { return siltOn(c, mWool(c, V3(.046f, .042f, .036f)), .4f); }, V3(-.62f, .98f, -.13f), V3(.62f, 1.56f, .13f), .0048f, 2800, L_WOOL, 3.4f, bodySk, false);
  add("mail", [](V3 p) {
    F a = ang(p), t = sat((1.00f - p.y) / .29f), R = mix(.170f, .234f, powf(t, .85f)) + .014f * t * sinf(a * 7 + 1.2f * sinf(a * 2)) + .006f * t * sinf(a * 13 + 2);
    F d = fabsf((len(V2(p.x, p.z * 1.16f)) - R) * .86f) - .0052f, hem = .700f + .070f * fabsf(noise(V3(sinf(a) * 2.4f, cosf(a) * 2.4f, 4))) + .016f * sinf(a * 9);
    d = smax(smax(d, hem - p.y, .004f), p.y - 1.02f, .004f);
    /*two rents*/ for (F c : {.62f, -2.35f}) { F w = fabsf(wrapF(a - c - .10f * noise(V3(p.y * 14, c, 1)))) * R - .052f * ss(.955f, .72f, p.y); d = smax(d, -w, .004f); }
    return d;
  }, [](const Ctx &c) { Paint o = mMail(c); F r = ss(-.1f, .3f, fb2n(c, 8, 7) + (.86f - c.p.y) * 1.2f); o.col = mix(o.col, hex(0x5a3018), r * .6f), o.metal *= 1 - r * .5f; return saltOn(c, o, .5f); }, V3(-.28f, .65f, -.24f), V3(.28f, 1.03f, .24f), .0044f, 2700, L_MAIL, 7, [](V3 p) { return hipSk(p, .70f, .97f, .35f); });
  // right forearm still plated, left one bound in tarred line
  addR("vambrace", [](V3 q) {
    static const Frame f = frame(jFa, jHn);
    V3 l = f.to(q);
    F t = l.y / f.L, R = mix(.061f, .048f, t), r = len(V2(l.x, l.z)), v = (t - .16f) * 4.6f, fr = fract(v), th = .0036f + .0062f * saw(1 - fr, .14f) + .0010f * noise(q * 30), b = r - R;
    F d = smax(b - th, -(b + .0012f), .0015f);
    d = smax(smax(d, (.17f - t) * f.L, .002f), (t - .93f) * f.L, .002f);
    F u = atan2f(l.x, l.z) * R / .036f;
    d -= rivet((fract(u) - .5f) * .036f, (fr - .70f) * f.L / 5.4f, .0062f, .0038f);
    V3 bit = l - V3(.03f, f.L * .28f, .05f); /*a mouthful gone*/
    return smax(d, -(len(bit) - .030f - .010f * noise(q * 50)), .002f);
  }, [](const Ctx &c) { return drowned(c); }, V3(.36f, 1.03f, -.09f), V3(.62f, 1.28f, .09f), .0025f, 1700, L_IRON, 4, rigid(FAL));
  add("wrapL", [](V3 q) {
    static const Frame f = frame(jFa, jHn);
    V3 l = f.to(q);
    F t = l.y / f.L, R = mix(.060f, .049f, t), r = len(V2(l.x, l.z)) - R, a = atan2f(l.x, l.z), N = 8.5f, ph = fract(t * N / .72f - a / TAU) - .5f, pit = .72f * f.L / N;
    F d = (len(V2(r, ph * pit)) - ropeR(a * 9 + t * 60, .0108f)) * .8f;
    return smax(smax(d, (.16f - t) * f.L, .004f), (t - .90f) * f.L, .004f);
  }, [](const Ctx &c) { return tarOn(c, mRope(c), .75f); }, V3(.36f, 1.03f, -.10f), V3(.62f, 1.28f, .10f), .0030f, 2000, L_ROPE, 6, rigid(FAL));
  static const Hand hL(V3(.632f, .995f, .030f), jHn, .013f), hR(V3(-.632f, .995f, .030f), mx(jHn), .0165f);
  auto glove = [](const Ctx &c) { return saltOn(c, mLeather(c), .45f); };
  add("gloveL", [](V3 p) { return hL(p); }, glove, V3(.55f, .92f, -.05f), V3(.70f, 1.09f, .12f), .0029f, 1300, L_LEATHER, 7, rigid(HNL), false);
  add("gloveR", [](V3 p) { return hR(p); }, glove, V3(-.70f, .92f, -.05f), V3(-.55f, 1.09f, .12f), .0029f, 1300, L_LEATHER, 7, rigid(HNR), false);
  // the line round the waist: three turns, a knot, and an end that was cut
  add("belt", [](V3 p) {
    F d = 9;
    for (int i = 0; i < 3; i++) {
      V3 q = p - V3(0, 1.060f + .0225f * (i - 1), 0);
      q.y -= (i - 1) * .06f * p.x;
      F a = atan2f(q.x, q.z * 1.15f), R = .188f + .003f * (i == 1), r = (len(V2(q.x, q.z * 1.17f)) - R) * .92f, ph = atan2f(q.y, r);
      d = min(d, (len(V2(r, q.y)) - ropeR(a * 30 + ph + i, .0130f)) * .8f);
    }
    V3 k = p - V3(-.198f, 1.050f, -.015f);
    k = ry(k, 1.5f);
    F kn = min(sTorus(rx(k, .5f), .020f, .0115f), min(sTorus(rz(k - V3(0, -.008f, -.004f), 1.2f), .018f, .0110f), sCap(k, V3(.028f, .012f, .01f), V3(-.030f, -.014f, -.004f), .0115f)));
    return min(d, kn - .0012f * sinf(len(k) * 500));
  }, [](const Ctx &c) { return saltOn(c, mRope(c), .4f); }, V3(-.23f, .99f, -.23f), V3(.23f, 1.12f, .21f), .0034f, 3000, L_ROPE, 6, rigid(PEL));
  add("line", [](V3 p) {
    V3 q = p - V3(-.205f, .250f, -.015f);
    F r = len(V2(q.x, q.z)), a = atan2f(q.x, q.z), d = (r - ropeR(p.y * 130 + a * 1.5f, .0112f)) * .85f;
    d = smax(d, max(.080f - q.y, p.y - 1.045f), .003f);
    for (int i = 0; i < 9; i++) { F b = i * 2.4f, R = .010f + .022f * h1(i, 3); V3 u(sinf(b), 0, cosf(b)); d = min(d, sCone(q, u * .005f + V3(0, .088f, 0), u * R + V3(0, .020f + .030f * h1(i, 5), 0), .0036f, .0014f)); }
    return d;
  }, [](const Ctx &c) { Paint o = mRope(c); F e = ss(.41f, .31f, c.p.y); o.col = mix(o.col, hex(0xb7a987), e * .6f); return o; }, V3(-.255f, .255f, -.065f), V3(-.155f, 1.06f, .035f), .0028f, 1500, L_ROPE, 7, [](V3 p) {
    F u = clamp((1.035f - p.y) / .15f, 0, 4.999f);
    int k = (int)u;
    F f = u - k;
    f = f * f * (3 - 2 * f);
    return k >= 4 ? rigid(LN + 4)(p) : two(LN + k + 1, LN + k, f);
  });
  // left leg as it was issued; the right shin bandaged with somebody's sheet
  add("greave", [](V3 q) {
    static const Frame f = frame(jSh, jFt);
    V3 l = f.to(q);
    F t = l.y / f.L, R = mix(.066f, .056f, t) + .010f * sinf(PI * sat(t * 1.15f)) * (l.z < 0 ? .9f : .35f), kee = .016f * expf(-l.x * l.x / .0002f) * (l.z > 0), r = len(V2(l.x, l.z)) - R - kee * .6f;
    F v = (t - .08f) * 5.6f + .6f * expf(-l.x * l.x / .0016f) * ss(-.01f, .03f, l.z), fr = fract(v), th = .0036f + .0066f * saw(1 - fr, .14f) + .0010f * noise(q * 28);
    F d = smax(r - th, -(r + .0012f), .0015f);
    d = smax(smax(d, (.10f - t) * f.L, .002f), (t - .94f) * f.L, .002f);
    d = smax(d, -smax(fabsf(l.x) - .018f, l.z, .002f), .002f);
    return d - rivet((fract(atan2f(l.x, l.z) * R / .040f) - .5f) * .040f, (fr - .70f) * f.L / 5.6f, .0068f, .0042f);
  }, [](const Ctx &c) { return drowned(c, 1.2f); }, V3(.05f, .12f, -.11f), V3(.23f, .52f, .13f), .0027f, 2000, L_IRON, 4, rigid(SHL));
  add("knee", [](V3 q) {
    V3 l = q - (jSh + V3(.002f, .004f, .058f));
    F r = len(V2(l.x, l.y * .90f)), a = atan2f(l.x, l.y), R = .064f * (1 + .035f * cosf(a * 17)), h = .050f * (1 - powf(sat(r / .066f), 1.35f)) - .022f, rid = .0026f * cosf(a * 17) * ss(.006f, .03f, r);
    return min(smax(fabsf(l.z - h - rid) * .68f - .0034f, r - R, .003f), sTorus(V3(l.x, l.z + .022f, l.y * .90f), .063f, .0055f));
  }, mShell, V3(.045f, .44f, .0f), V3(.21f, .62f, .13f), .0029f, 1100, L_BONE, 6, [](V3) { return two(SHL, THL, .55f); });
  addR("bandage", [](V3 q) {
    static const Frame f = frame(jSh, jFt);
    V3 l = f.to(q);
    F t = l.y / f.L, a = atan2f(l.x, l.z), R = mix(.069f, .056f, t) + .010f * sinf(PI * sat(t * 1.15f)) * (l.z < 0 ? .9f : .3f), ph = fract(t * 7.5f - a / TAU + .25f * noise(q * 9)), r = (len(V2(l.x, l.z)) - R - .0050f * saw(1 - ph, .2f) - .0015f * noise(q * 40)) * .9f;
    r = smax(smax(r, (.03f - t) * f.L, .004f), (t - .90f) * f.L, .004f);
    /*and its loose end*/ V3 e = l - V3(.045f, f.L * .30f, .050f);
    return min(r, smax(sBox(rz(e, .35f) - V3(.012f, .055f, .006f + .010f * sinf(e.y * 40)), V3(.016f, .060f, .0022f), .002f), -1.f, 0));
  }, linen, V3(.03f, .11f, -.12f), V3(.26f, .55f, .15f), .0036f, 1700, L_CLOTH, 5, rigid(SHL));
  auto boot = [](V3 q) {
    F d = sCone(q, V3(.137f, .20f, -.018f), V3(.140f, .095f, -.022f), .060f, .058f);
    d = smin(d, sEll(q - V3(.143f, .075f, .02f), V3(.052f, .055f, .105f)), .03f), d = smin(d, sEll(q - V3(.150f, .052f, .112f), V3(.050f, .040f, .068f)), .03f), d = smax(d, .020f - q.y, .006f);
    F fo = .0035f * sinf(q.y * 150 + noise(q * 24) * 3) * ss(.07f, .12f, q.y) * (1 - ss(.17f, .2f, q.y));
    for (int k = 0; k < 2; k++) fo += .0045f * (1 - ss(-.0015f, .0012f, fabsf(q.y - (.095f + .055f * k + q.z * .25f)) - .009f));
    return smax(d - fo, q.y - .215f, .004f);
  };
  auto bootSk = [](V3 p) { Skin s; F t = ss(.085f, .14f, p.z) * (1 - ss(.09f, .13f, p.y)), u = ss(.12f, .19f, p.y); s.b[0] = FTL, s.w[0] = (1 - t) * (1 - u), s.b[1] = TOL, s.w[1] = t, s.b[2] = SHL, s.w[2] = (1 - t) * u; return s; };
  auto sole = [](V3 q) {
    auto fp = [](V3 q, F g) { F x = q.x - .146f - .02f * q.z, z = q.z - .045f, w = mix(.043f, .056f, ss(-.08f, .09f, z)); return len(V2(max(fabsf(x) - w + .035f, 0.f), max(fabsf(z) - .133f + .045f, 0.f))) - .040f - g; };
    F d = smax(fp(q, .006f), fabsf(q.y - .017f) - .017f, .005f), cap = smax(sEll(q - V3(.150f, .048f, .112f), V3(.057f, .048f, .077f)), max(.085f - q.z, .018f - q.y), .004f);
    cap = smax(cap, -sEll(q - V3(.150f, .048f, .112f), V3(.050f, .041f, .070f)), .002f);
    d = min(d, cap);
    F fr = fract(atan2f(q.x - .146f, q.z - .045f) * 9 / PI) - .5f;
    return d - rivet(fr * .034f, q.y - .018f, .0055f, .0032f) * (fp(q, 0) > -.01f ? 1 : 0);
  };
  auto soleSk = [](V3 p) { return two(TOL, FTL, ss(.085f, .14f, p.z)); };
  auto bootP = [](const Ctx &c) { return saltOn(c, mLeather(c), .6f); };
  auto soleP = [](const Ctx &c) { return mLead(c); };
  add("bootL", boot, bootP, V3(.06f, .0f, -.11f), V3(.23f, .23f, .21f), .0036f, 1000, L_LEATHER, 6, bootSk, false);
  addR("bootR", boot, bootP, V3(.06f, .0f, -.11f), V3(.23f, .23f, .21f), .0036f, 1000, L_LEATHER, 6, bootSk, false);
  add("soleL", sole, soleP, V3(.06f, -.01f, -.12f), V3(.23f, .11f, .22f), .0032f, 1000, L_IRON, 6, soleSk);
  addR("soleR", sole, soleP, V3(.06f, -.01f, -.12f), V3(.23f, .11f, .22f), .0032f, 1000, L_IRON, 6, soleSk);
  // collar ring, wrenched and short of two bolts
  add("collar", [](V3 p) {
    V3 q = rz(rx(p - V3(0, 1.505f, .004f), -.20f), .05f);
    F r = len(V2(q.x, q.z * 1.04f)), a = ang(q), d = smax(fabsf(r - .128f) - .013f, fabsf(q.y) - .021f, .007f);
    d = smin(d, sTorus(V3(q.x, q.y + .021f, q.z * 1.04f), .136f, .0095f), .003f), d = smin(d, sTorus(V3(q.x, q.y - .021f, q.z * 1.04f), .130f, .0085f), .003f);
    F k = TAU / 10;
    int id = (int)floorf(a / k);
    V3 b = ry(q, -(id + .5f) * k);
    if (id != 2 && id != -4) { F bx = sBox(b - V3(0, 0, .146f), V3(.0125f, .0125f, .010f), .003f); bx = min(bx, smax(len(V2(b.x, b.y)) - .0068f, fabsf(b.z - .160f) - .008f, .002f)); d = smin(d, bx, .003f); }
    else d = sub(d, sCap(b, V3(0, 0, .12f), V3(0, 0, .2f), .0075f), .001f);
    F cr = fabsf(wrapF(a + 2.35f) * .13f + .012f * noise(p * 50)) - .010f;
    return smax(d, -cr, .002f) - .0014f * noise(p * 40);
  }, [](const Ctx &c) { return mixP(mBrass(c), mVerdigris(c), ss(.0f, .3f, fb2n(c, 6, 3))); }, V3(-.20f, 1.43f, -.20f), V3(.20f, 1.58f, .20f), .0029f, 3000, L_BRASS, 5, rigid(CH));
  // the sounding book on its cord, and the lead
  add("book", [](V3 p) {
    V3 q = ry(p - V3(.224f, .928f, .022f), -1.50f);
    F cv = sBox(q, V3(.041f, .056f, .0150f), .004f), pg = sBox(q - V3(-.0035f, 0, 0), V3(.040f, .0525f, .0115f), .001f);
    cv = smax(cv, -sBox(q - V3(-.012f, 0, 0), V3(.042f, .070f, .0112f), .001f), .001f);
    pg += .0009f * sinf(q.z * 1500);
    F st = smax(fabsf(sBox(q, V3(.043f, .058f, .0165f), .004f)) - .0014f, fabsf(q.x - .008f) - .006f, .001f);
    F cord = sCap(p, V3(.224f, .983f, .022f), V3(.200f, 1.055f, .018f), .0036f);
    return min(min(cv, pg), min(st, cord));
  }, [](const Ctx &c) {
    V3 q = ry(c.p - V3(.224f, .928f, .022f), -1.50f);
    if (c.p.y > .987f) return mRope(c);
    if (fabsf(q.z) < .0118f && (q.x < -.030f || fabsf(q.y) > .050f) && fabsf(q.y) < .0535f) { Paint o = linen(c); o.col = mix(o.col, hex(0xb9a880), .5f); return o; }
    return mLeather(c);
  }, V3(.17f, .855f, -.05f), V3(.27f, 1.06f, .09f), .0022f, 1000, L_LEATHER, 8, rigid(BOOK));
  add("lead", [](V3 p) {
    V3 q = rz(p - V3(-.178f, .905f, .105f), .10f);
    F r = len(V2(q.x, q.z)), t = sat((q.y + .075f) / .15f), d = smax(r - mix(.026f, .011f, powf(t, 1.4f)), fabsf(q.y) - .075f, .006f) - .0016f * (1 - ss(.001f, .003f, fabsf(fract(q.y / .030f) - .5f) * .030f));
    V3 k = q - V3(0, .086f, 0);
    d = smin(d, sTorus(V3(k.x, k.z, k.y), .011f, .0040f), .002f);
    return min(d, sCap(q, V3(0, .092f, 0), V3(.010f, .150f, .0f), .0042f));
  }, [](const Ctx &c) { return mLead(c); }, V3(-.22f, .81f, .06f), V3(-.13f, 1.08f, .15f), .0027f, 700, L_IRON, 6, rigid(LEAD));
}
// ───────────────────────── hulls ─────────────────────────
static F hullV(V3 p) { F a = ang(p); return (p.y - 1.05f) / .058f - .85f * expf(-a * a * 2.6f) + .10f * noise(p * 5); }
static F armHoles(V3 p) { return sCap(ab(p), V3(.19f, 1.435f, -.004f), V3(.5f, 1.42f, 0), .092f); }
static F neckHole(V3 p) { return sCap(p, V3(0, 1.44f, 0), V3(0, 1.7f, .02f), .098f); }
static F planks(V3 p, F lift = 0) {
  F b = cuir(p) - lift, v = hullV(p), f = fract(v), th = .0062f + .0118f * saw(f) + .0010f * noise(p * 22) + .0020f * noise(p * 7), u = ang(p) * .19f / .046f;
  if (h1((int)floorf(u), (int)floorf(v), 8) > .14f) th += rivet((fract(u) - .5f) * .046f, (f - .27f) * .058f, .0078f, .0046f);
  F d = smax(b - th, -(b + .0025f), .002f);
  return smax(smax(d, 1.045f - p.y, .003f), p.y - 1.485f, .004f);
}
static F ribs(V3 p) { // the frames a hull is built on
  F b = cuir(p) + .0095f, a = ang(p), v = (p.y - 1.075f + .030f * cosf(a)) / .054f, fr = fabsf(fract(v) - .5f) * .054f;
  return smax(smax(fabsf(b) - .0070f, fr - .0085f, .004f), max(1.05f - p.y, p.y - 1.46f), .004f) - .0008f * noise(p * V3(20, 80, 20));
}
static F keelD(V3 p) {
  F b = cuir(p), t = ss(1.05f, 1.44f, p.y), d = smax(fabsf(p.x) - mix(.010f, .017f, t) + b * .28f, b - (.036f + .006f * sinf(t * PI)), .003f);
  d = smax(smax(smax(d, -(b - .004f), .002f), 1.035f - p.y, .004f), p.y - 1.40f, .004f);
  return smax(d - rivet(p.x, (fract((p.y - 1.05f) / .066f) - .5f) * .066f, .006f, .003f), .05f - p.z, .002f);
}
static Paint hullPaint(const Ctx &c) {
  F b = cuir(c.p), in = ss(-.0005f, -.0020f, b), f = fract(hullV(c.p));
  Paint o = drowned(c);
  o = leak(o, (1 - ss(.02f, .06f, f)) * ss(-.12f, .22f, fb2n(c, 16, 3)) * (1 - in) * .95f);
  if (in > 0) { Paint q = mIronRust(c); q.col = q.col * .35f, q.metal = .2f, q.rough = .9f; o = mixP(o, leak(q, .45f), in); }
  return o;
}
static Paint ribPaint(const Ctx &c) { Paint o = tarOn(c, mTimber(c), .35f); F in = ss(.0f, -.4f, dot(c.n, norm(V3(c.p.x, 0, c.p.z)))); return leak(o, in * .40f); }
static void hullWhole() {
  // something went through it, front to back, and the edges still stand open like petals
  static const V3 e0(.066f, 1.285f, .150f), e1(.035f, 1.235f, -.150f);
  auto hole = [](V3 p) {
    V3 q = rz(p - e0, .45f), r = p - e1;
    F a = sEll(q, V3(.046f, .078f, .085f)), b = sEll(r, V3(.028f, .040f, .06f)), n = .026f * noise(p * 26) + .012f * noise(p * 61);
    return min(a, b) - n;
  };
  add("planks", [=](V3 p) { F h = hole(p), d = planks(p, .013f * ss(.030f, .0f, h) * (p.z > 0 ? 1.f : .6f)); d = smax(d, -h, .002f); d = sub(sub(d, armHoles(p), .006f), neckHole(p), .006f); return d; }, hullPaint, V3(-.24f, 1.03f, -.20f), V3(.24f, 1.5f, .22f), .0026f, 7600, L_IRON, 4, chestSk);
  add("frames", [=](V3 p) { F d = ribs(p); return sub(sub(d, armHoles(p), .006f), neckHole(p), .006f); }, ribPaint, V3(-.23f, 1.03f, -.18f), V3(.23f, 1.48f, .18f), .0046f, 1500, L_WOOD | GRAIN_X, 3, chestSk);
  add("keel", [=](V3 p) { return smax(keelD(p), -(hole(p) + .004f), .002f); }, [](const Ctx &c) { return mBrass(c); }, V3(-.03f, 1.02f, .08f), V3(.03f, 1.47f, .22f), .0027f, 900, L_BRASS, 5, chestSk);
  auto trim = [](V3 q) { return len(V2(cuir(q) - .010f, armHoles(q) + .001f)) - .0068f; };
  add("trimL", trim, [](const Ctx &c) { return mBrass(c); }, V3(.08f, 1.30f, -.16f), V3(.24f, 1.52f, .16f), .0032f, 480, L_BRASS, 5, chestSk);
  addR("trimR", trim, [](const Ctx &c) { return mBrass(c); }, V3(.08f, 1.30f, -.16f), V3(.24f, 1.52f, .16f), .0032f, 480, L_BRASS, 5, chestSk);
}
static void hullBare() {
  // most of the planking gone: the frames of a boat, and you can see through her
  auto gone = [](V3 p, int i, F a) { // some frames are broken
    if (i == 2) return fabsf(wrapF(a + .75f)) * .16f - .055f;
    if (i == 4) return fabsf(wrapF(a - 1.0f)) * .16f - .040f;
    if (i == 5) return fabsf(wrapF(a + 2.4f)) * .16f - .060f;
    return 9.f;
  };
  add("frames", [=](V3 p) {
    F a = ang(p);
    int i = (int)floorf((p.y - 1.075f + .030f * cosf(a)) / .054f);
    F d = ribs(p) - .0012f;
    d = smax(d, -(gone(p, i, a) + .012f * noise(p * 60)), .002f);
    /*keelson and back timber*/ F b = cuir(p) + .010f, bk = smax(fabsf(p.x) - .0135f, fabsf(b) - .013f, .004f);
    d = smin(d, smax(bk, max(1.04f - p.y, p.y - 1.46f), .004f), .006f);
    return sub(sub(d, armHoles(p), .006f), neckHole(p), .006f);
  }, ribPaint, V3(-.24f, 1.02f, -.19f), V3(.24f, 1.49f, .20f), .0036f, 5200, L_WOOD | GRAIN_X, 3, chestSk);
  add("strakes", [=](V3 p) {
    F a = ang(p), v = hullV(p);
    int i = (int)floorf(v);
    // which stretches of which strakes are left: middle and half width, in radians
    F c = 9;
    auto keep = [&](F m, F w) { c = min(c, (fabsf(wrapF(a - m)) - w) * .17f); };
    if (i <= 0) c = -1;
    if (i == 1) keep(-1.5f, 1.05f), keep(1.9f, .5f);
    if (i == 2) keep(2.9f, .55f);
    if (i == 3) keep(1.25f, .62f);
    if (i == 4) keep(-2.1f, .7f);
    if (i == 5) keep(-.62f, .5f), keep(2.3f, .45f);
    if (i >= 6) c = -1;
    F d = smax(planks(p), c + .020f * noise(V3(p.x * 40, p.y * 70, p.z * 40)), .002f);
    return sub(sub(d, armHoles(p), .006f), neckHole(p), .006f);
  }, hullPaint, V3(-.24f, 1.03f, -.20f), V3(.24f, 1.5f, .20f), .0027f, 3800, L_IRON, 4, chestSk);
  add("keel", keelD, [](const Ctx &c) { return mBrass(c); }, V3(-.03f, 1.02f, .08f), V3(.03f, 1.47f, .22f), .0027f, 900, L_BRASS, 5, chestSk);
  // the sleeves hang from her by straps
  auto strap = [](V3 q) {
    F d = 9;
    for (int i = 0; i < 2; i++) { static const Tube t[2] = {spline({V3(.085f, 1.488f, .070f), V3(.150f, 1.520f, .045f), V3(.225f, 1.505f, .030f), V3(.285f, 1.435f, .035f)}, {.010f, .010f, .010f, .010f}, 5), spline({V3(.085f, 1.490f, -.080f), V3(.150f, 1.522f, -.060f), V3(.225f, 1.505f, -.050f), V3(.285f, 1.430f, -.050f)}, {.010f, .010f, .010f, .010f}, 5)}; d = min(d, t[i](q)); }
    return d;
  };
  auto ssk = [](V3 p) { return two(CLL, CH, ss(.10f, .20f, p.x)); };
  add("strapL", strap, [](const Ctx &c) { return mLeather(c); }, V3(.07f, 1.40f, -.10f), V3(.31f, 1.54f, .09f), .0034f, 700, L_LEATHER, 7, ssk);
  addR("strapR", strap, [](const Ctx &c) { return mLeather(c); }, V3(.07f, 1.40f, -.10f), V3(.31f, 1.54f, .09f), .0034f, 700, L_LEATHER, 7, ssk);
}
// ───────────────────────── shoulders ─────────────────────────
static const V3 sC(.222f, 1.462f, -.006f);
static F lames(V3 q, int n, F grow) {
  static const V3 aD = norm(jFa - jUa), t = norm(cross(aD, V3(0, 0, 1))), lo = norm(V3(.66f, .75f, 0));
  F d = 9;
  for (int i = 0; i < n; i++) {
    V3 l = q - (sC + aD * (.036f * i) + V3(.004f * i, .004f, 0));
    F R = .112f + grow - .004f * i, s = len(V3(l.x, l.y, l.z * .93f)) - R, th = .0040f + .0011f * noise(q * 24), a = dot(l, aD), e = i == n - 1 ? .012f : 0;
    F f = smax(fabsf(s) - th, max(-(a - (i == 0 ? -.090f : -.030f)), a - (.030f + e)), .002f);
    f -= .0030f * (1 - ss(.004f, .0075f, fabsf(a - (.021f + e)))) * (s > 0);
    f = smax(f, -(dot(l, lo) + .052f), .004f);
    f -= rivet((fract(atan2f(l.z, dot(l, t)) * R / .040f) - .5f) * .040f, a - (.006f + e), .0070f, .0042f) * (s > 0);
    d = min(d, f);
  }
  return d;
}
static Skin padSk(V3) { return two(UAL, CLL, .62f); }
static void shoulderReef() {
  struct Bn { V3 c, n, u, w; F r, h; };
  static vector<Bn> bn;
  static vector<Tube> cor;
  bn.clear(), cor.clear();
  static const V3 aD = norm(jFa - jUa);
  for (int i = 0; i < 90; i++) {
    V3 dir = norm(V3(mix(-.2f, 1.1f, h1(i, 1)), mix(-.1f, 1.2f, h1(i, 2)), mix(-1.f, .9f, h1(i, 3)))), c = sC + V3(dir.x, dir.y, dir.z / .93f) * .130f;
    if (dot(c - sC, aD) > .085f) continue;
    F r = mix(.010f, .027f, h1(i, 4) * h1(i, 5));
    V3 u = norm(cross(dir, V3(.3f, .2f, .9f)));
    bn.push_back({c, dir, u, cross(dir, u), r, r * mix(.8f, 1.6f, h1(i, 6))});
  }
  for (int i = 0; i < 13; i++) { // antlers of coral, gone further than yours
    F a = mix(-2.6f, .8f, i / 12.f), L = mix(.10f, .24f, h1(i, 13)) * (i > 3 && i < 9 ? 1.15f : .8f);
    V3 p = sC + norm(V3(.30f + .30f * h1(i, 11), .95f, sinf(a) * .85f)) * .118f, g = norm(V3(.40f + .5f * (h1(i, 12) - .35f), 1.f, sinf(a) * .8f - .15f));
    vector<V3> k;
    vector<F> r;
    for (int s = 0; s < 6; s++) k.push_back(p), r.push_back(mix(.0120f, .0046f, s / 5.f)), g = norm(g + (h3(i * 7 + s, 3, 5) - V3(.5f)) * .95f + V3(.03f, .10f, 0)), p += g * (L / 5);
    cor.push_back(spline(k, r, 3));
    for (int c = 0; c < 4; c++) { V3 q = k[1 + c], g2 = norm(g + (h3(i * 31 + c, 9, 2) - V3(.5f)) * 2.4f + V3(0, .4f, 0)); cor.push_back(spline({q, q + g2 * (L * .20f), q + (g2 + V3(0, .3f, 0)) * (L * .36f)}, {.0075f, .0060f, .0040f}, 3)); }
  }
  add("padL", [](V3 p) { return lames(p, 3, .016f); }, [](const Ctx &c) { return drowned(c, 1.4f); }, V3(.11f, 1.26f, -.15f), V3(.44f, 1.62f, .15f), .0029f, 2600, L_IRON, 4, padSk);
  add("reef", [](V3 p) {
    F d = 9;
    for (auto &b : bn) {
      V3 q = p - b.c;
      F bd = len(q) - b.r * 2.2f;
      if (bd > d && bd > .012f) continue;
      F y = dot(q, b.n), r = len(q - b.n * y), a = atan2f(dot(q, b.u), dot(q, b.w)), t = sat(y / b.h), R = mix(b.r, b.r * .52f, powf(t, .7f)) + b.r * .09f * sinf(a * 7) * (1 - t * .3f);
      F f = smax((r - R) * .8f, y - b.h, .002f);
      f = sub(f, smax(r - b.r * .36f, -(y - b.h * .35f), .001f), .002f);
      d = smin(d, f, .004f);
    }
    F c = 9;
    for (auto &t : cor) c = smin(c, t(p), .006f);
    return smin(d, c - .0014f * noise(p * 130), .004f);
  }, [](const Ctx &c) { Paint o = mReef(c); F h = ss(1.56f, 1.74f, c.p.y); o.col = mix(o.col, hex(0xd9cfbb), h * .55f); return o; }, V3(.03f, 1.32f, -.22f), V3(.48f, 1.88f, .22f), .0034f, 7000, L_REEF, 8, padSk);
  addR("padR", [](V3 p) { return lames(p, 3, 0); }, [](const Ctx &c) { return drowned(c); }, V3(.12f, 1.28f, -.14f), V3(.44f, 1.60f, .14f), .0029f, 2400, L_IRON, 4, padSk);
}
// a diver's weights: two slabs of lead on a yoke of straps, and plain copper caps
static void shoulderLead() {
  auto slab = [](V3 q, F y, F z, F rr) {
    V3 l = rx(q - V3(0, y, z), rr);
    F d = sBox(l, V3(.082f, .098f, .017f), .010f) - .0012f * noise(q * 30) + .002f * noise(q * 9);
    /*stamped: a line with a weight on it*/ F m = min(max(fabsf(l.x) - .0035f, fabsf(l.y) - .055f), fabsf(len(V2(l.x, l.y + .045f)) - .022f) - .0035f);
    m = min(m, max(fabsf(l.y - .045f) - .0035f, fabsf(l.x) - .028f));
    return d + .0045f * (1 - ss(-.001f, .0015f, m)) * (l.z * z > 0);
  };
  auto lead = [](const Ctx &c) { return saltOn(c, mLead(c), .8f); };
  add("slabF", [=](V3 p) { return slab(p, 1.305f, .198f, -.06f); }, lead, V3(-.10f, 1.19f, .165f), V3(.10f, 1.42f, .232f), .0030f, 1100, L_IRON, 4, rigid(CH));
  static const Tube st = spline({V3(.060f, 1.375f, .205f), V3(.085f, 1.455f, .165f), V3(.118f, 1.520f, .070f), V3(.120f, 1.525f, -.050f), V3(.092f, 1.465f, -.160f), V3(.060f, 1.360f, -.198f)}, {.012f, .012f, .012f, .012f, .012f, .012f}, 6);
  add("yoke", [](V3 p) { V3 q = ab(p); F d = st(q); d = smax(d, fabsf(st(q) + .007f) - .0045f, .002f); V3 r = q - V3(.086f, 1.455f, .168f); return min(d, sTorus(rx(r, .8f), .018f, .0040f)); }, [](const Ctx &c) { return mLeather(c); }, V3(-.15f, 1.33f, -.22f), V3(.15f, 1.55f, .23f), .0034f, 1700, L_LEATHER, 7, rigid(CH));
  auto cap = [](V3 q) {
    V3 l = q - (sC + V3(.012f, .010f, 0));
    F s = len(V3(l.x, l.y, l.z * .92f)) - .118f + .010f * expf(-dot(l - V3(.09f, .06f, .05f), l - V3(.09f, .06f, .05f)) / .0010f), a = dot(l, norm(V3(.72f, .69f, 0)));
    F d = smax(fabsf(s) - .0036f - .0008f * noise(q * 25), .020f - a, .003f);
    d = smin(d, len(V2(s, a - .022f)) - .0068f, .003f);
    V3 k = l - norm(V3(.72f, .69f, 0)) * .126f;
    return smin(d, sSphere(k, .015f), .006f) - rivet((fract(atan2f(l.z, dot(l, norm(V3(-.69f, .72f, 0)))) * 3.2f) - .5f) * .038f, a - .040f, .006f, .0035f);
  };
  auto cu = [](const Ctx &c) { Paint o = mixP(mBellMetal(c), mVerdigris(c), ss(.02f, .30f, fb2n(c, 6, 3) + cav(c) * .3f) * .6f); o.col = o.col * .7f; return saltOn(c, o, .9f); };
  add("capL", cap, cu, V3(.13f, 1.36f, -.15f), V3(.38f, 1.62f, .15f), .0032f, 1500, L_SILVER, 3, padSk);
  addR("capR", cap, cu, V3(.13f, 1.36f, -.15f), V3(.38f, 1.62f, .15f), .0032f, 1500, L_SILVER, 3, padSk);
}
// ───────────────────────── what they wear over it ─────────────────────────
static F drape(V3 p) { V3 q = ab(p); F d = cuir(p) - .018f; d = smin(d, sSphere(q - sC, .121f), .05f); return smin(d, sCap(q, V3(0, 1.49f, -.01f), V3(.1f, 1.49f, -.01f), .10f), .05f); }
static Skin drapeSk(V3 p) {
  F k = ss(.12f, .26f, fabsf(p.x)) * .55f, h = ss(1.46f, 1.20f, p.y) * .75f; // the lower it hangs the looser it is
  int side = p.x > .09f ? KL : p.x < -.09f ? KR : KB;
  Skin s;
  s.b[0] = CH, s.w[0] = (1 - k) * (1 - h), s.b[1] = p.x > 0 ? UAL : UAR, s.w[1] = k * (1 - h), s.b[2] = side, s.w[2] = h;
  return s;
}
static void mantleKelp() {
  struct Leaf { vector<V3> c, s, n; F w, ph; V3 bc; F br; };
  static vector<Leaf> lv;
  lv.clear();
  int id = 0;
  for (int r = 0; r < 3; r++) {
    int N = 19 - r * 3;
    for (int i = 0; i < N; i++, id++) {
      F a = ((i + .5f * (r & 1) + .3f * (h1(id, 1) - .5f)) / N) * TAU, da = fabsf(atan2f(sinf(a), cosf(a)));
      if (da < .70f + .10f * r || h1(id, 2) < .12f) continue;
      F L = (r == 0 ? .56f : r == 1 ? .40f : .26f) * mix(.65f, 1.30f, h1(id, 3)) * (da > 2.2f ? 1.15f : 1.f) * (da < 1.3f ? .75f : 1);
      V3 dir(sinf(a), 0, cosf(a)), p = V3(sinf(a) * .118f, 1.532f + .012f - .024f * r, cosf(a) * .112f);
      Leaf l;
      l.w = mix(.018f, .034f, h1(id, 5)), l.ph = h1(id, 6) * 6;
      V3 g = norm(dir + V3((h1(id, 7) - .5f) * .45f, -.10f, (h1(id, 8) - .5f) * .45f));
      const int S = 8;
      for (int s = 0; s <= S; s++) {
        V3 nn = grad(drape, p, .004f);
        F off = .008f + .0105f * r + .034f * powf(s / (F)S, 2) * h1(id, 9) + .005f * h1(id, 2);
        p = p - nn * (drape(p) - off);
        l.c.push_back(p), l.n.push_back(nn);
        l.s.push_back(norm(cross(nn, g)));
        g = norm(g - nn * dot(g, nn) + V3(0, -.18f, 0));
        p += g * (L / S);
      }
      V3 m(0);
      for (auto &c : l.c) m += c;
      l.bc = m / (F)l.c.size(), l.br = 0;
      for (auto &c : l.c) l.br = max(l.br, len(c - l.bc));
      l.br += l.w + .01f;
      lv.push_back(l);
    }
  }
  add("kelp", [](V3 p) {
    F best = .05f;
    for (auto &l : lv) {
      if (len(p - l.bc) - l.br > best) continue;
      int n = (int)l.c.size();
      for (int i = 0; i + 1 < n; i++) {
        V3 ba = l.c[i + 1] - l.c[i], pa = p - l.c[i];
        F h = clamp(dot(pa, ba) / dot(ba, ba), i == 0 ? -.2f : 0, 1), t = (i + h) / (n - 1);
        V3 c = l.c[i] + ba * h, tg = norm(ba), s = mix(l.s[i], l.s[i + 1], h);
        s = norm(s - tg * dot(s, tg));
        V3 nn = cross(tg, s), q = p - c;
        if (dot(nn, l.n[i]) < 0) nn = -nn;
        F u = dot(q, s), v = dot(q, nn), al = fabsf(dot(q, tg));
        if (i > 0 && i + 2 < n && al < .006f) al = 0;
        F w = max(.004f, l.w * (.55f + .75f * sinf(PI * powf(sat(t), .75f))) * (1 - powf(sat(t), 5.f) * .92f) + .0045f * sinf(t * 26 + l.ph + (u > 0 ? 1.5f : 0)));
        F wave = .0060f * sinf(t * 15 + l.ph) * (u / l.w) + .0042f * (1 - powf(min(1.f, fabsf(u) / l.w), 2.f)), TH = .0038f + .0018f * (1 - ss(.001f, .005f, fabsf(u)));
        F in = box2(V2(u, v - wave), V2(w, TH), .0030f), dd = len(V2(max(in, 0.f), al));
        best = min(best, in > 0 || al > 1e-4f ? dd : in);
      }
    }
    return best;
  }, [](const Ctx &c) {
    Paint o = mKelp(c);
    F t = ss(1.40f, 1.02f, c.p.y) + .8f * fb2n(c, 7, 4); // drying out from the ends
    o.col = mix(o.col, mix(hex(0x6e6a4a), hex(0xa39a78), sat(.5f + fb2n(c, 19, 2))), sat(t) * .55f);
    o.rough = mix(o.rough, .8f, sat(t) * .6f);
    return o;
  }, V3(-.48f, .84f, -.40f), V3(.48f, 1.64f, .32f), .0042f, 8000, L_KELP, 6, drapeSk);
}
static void mantleNet() {
  add("net", [](V3 p) {
    F a = ang(p), r = len(V2(p.x, p.z)), d0 = drape(p) - .030f - .024f * ss(1.40f, 1.0f, p.y);
    d0 -= .011f * sinf(a * 8 + 2.f * sinf(p.y * 9)) * ss(1.50f, 1.25f, p.y) + .010f * noise(p * 11);
    F hem = 1.030f + .05f * sinf(a * 3 + 1) + .035f * sinf(a * 7), d = (fabsf(d0) - .0026f) * .8f;
    d = smax(d, max(hem - p.y, p.y - 1.545f), .002f);
    d = smax(d, .098f - r, .002f);
    F open = .60f + .55f * ss(1.45f, 1.1f, p.y); /*hangs open in front*/
    return smax(d, (open - fabsf(a)) * max(r, .05f), .003f);
  }, [](const Ctx &c) { return saltOn(c, mNet(c, V3(.21f, .185f, .125f)), .7f); }, V3(-.46f, .92f, -.42f), V3(.46f, 1.56f, .34f), .0050f, 3400, L_NET, 2.6f, drapeSk);
  // a tarred rope along its edge, with leads
  add("hem", [](V3 p) {
    F a = ang(p), d0 = drape(p) - .030f - .024f * ss(1.40f, 1.0f, p.y);
    d0 -= .011f * sinf(a * 8 + 2.f * sinf(p.y * 9)) * ss(1.50f, 1.25f, p.y) + .010f * noise(p * 11);
    F hem = 1.030f + .05f * sinf(a * 3 + 1) + .035f * sinf(a * 7), r = len(V2(p.x, p.z)), open = .60f + .55f * ss(1.45f, 1.1f, p.y);
    F e = len(V2(d0, p.y - hem)), k = fract(a * 4.2f) - .5f;
    F d = (e - ropeR(a * 60, .0085f) - .0075f * ss(.16f, .12f, fabsf(k))) * .8f;
    return smax(d, (open - fabsf(a)) * max(r, .05f), .003f);
  }, [](const Ctx &c) { F k = fract(ang(c.p) * 4.2f) - .5f; return fabsf(k) < .14f ? mLead(c) : tarOn(c, mRope(c), .6f); }, V3(-.46f, .90f, -.42f), V3(.46f, 1.16f, .34f), .0040f, 1900, L_ROPE, 7, drapeSk);
  // corks. What used to float still wants to
  add("corks", [](V3 p) {
    F d = 9;
    for (int i = 0; i < 5; i++) {
      F L = .26f + .16f * h1(i, 3);
      V3 q = p - J[CK + i];
      d = min(d, sCap(q, V3(0), V3(0, L, 0), .0030f));
      V3 k = rz(q - V3(0, L + .030f, 0), .35f * (h1(i, 5) - .5f));
      F c = sEll(k, V3(.036f, .031f, .036f)) - .0030f * noise(p * 60);
      c = smax(c, -(fabsf(k.y) - .0045f) + 0.f * c, 0) < -9 ? c : c;
      d = min(d, smax(c, .0f - (len(V2(k.x, k.z)) - .0035f), .001f));
    }
    return d;
  }, [](const Ctx &c) {
    int b = 0;
    for (int i = 0; i < 5; i++) if (len(V2(c.p.x - J[CK + i].x, c.p.z - J[CK + i].z)) < .045f) b = i;
    F L = .26f + .16f * h1(b, 3);
    if (c.p.y < J[CK + b].y + L) return mRope(c);
    Paint o = mTimber(c, V3(.30f, .185f, .095f));
    F band = 1 - ss(.0045f, .0065f, fabsf(c.p.y - J[CK + b].y - L - .030f));
    o.col = mix(o.col, b & 1 ? hex(0x8f2f22) : hex(0xc9c2a8), band * .85f);
    o.layer = L_REEF, o.scale = 9;
    return o;
  }, V3(-.24f, 1.53f, -.20f), V3(.24f, 2.05f, .0f), .0040f, 1700, L_ROPE, 8, [](V3 p) { int b = 0; F m = 9; for (int i = 0; i < 5; i++) { F d = len(V2(p.x - J[CK + i].x, p.z - J[CK + i].z)); if (d < m) m = d, b = i; } return rigid(CK + b)(p); });
}
// ───────────────────────── what they carry. Local space: grip at the origin, blade along +Z, its edges along Y ─────────────────────────
static SkinFn r0 = rigid(0);
static F edgeOf(V3 p) {
  F z = p.z, t = sat((z - .16f) / 1.12f), w = mix(.056f, .041f, t), tip = ss(1.13f, 1.30f, z);
  w *= 1 - tip * .98f;
  F side = p.y > 0 ? 3.f : 9.f, nick = .0055f * max(0.f, noise(V3(z * 30, side, 1)) - .12f) * 6 + .020f * ss(.30f, .55f, noise(V3(z * 9, side, 7)));
  return w - nick * (1 - tip);
}
static F bladeD(V3 p) {
  F w = edgeOf(p), y = fabsf(p.y), e = w - y, th = min(.0092f, .0016f + e * .33f);
  th = min(th, .0092f - .0042f * (1 - ss(.007f, .0095f, y)) * ss(.20f, .24f, p.z) * (1 - ss(.98f, 1.06f, p.z))) + .0011f * noise(p * V3(36, 36, 14)) + .0010f * noise(p * 70);
  F k = fract((p.z - .28f) / .075f);
  int id = (int)floorf((p.z - .28f) / .075f);
  if (id >= 0 && id < 9) th -= .0021f * (1 - ss(-.0006f, .0006f, max(fabsf(k - .5f) * .075f - .0021f, y - (id % 3 == 2 ? .026f : .017f))));
  F d = smax((fabsf(p.x) - th) * .9f, -e * .9f, .0006f);
  return smax(smax(d, .12f - p.z, .002f), p.z - 1.302f, .001f);
}
static Paint bladeP(const Ctx &c) {
  Paint o = mIronRust(c);
  F y = fabsf(c.p.y), ed = 1 - ss(.003f, .010f, edgeOf(c.p) - y);
  o.col = mix(o.col, hex(0x9fa6a2), ed * .6f), o.rough = mix(o.rough, .32f, ed * .6f), o.metal = mix(o.metal, 1.f, ed * .8f);
  F k = fract((c.p.z - .28f) / .075f);
  int id = (int)floorf((c.p.z - .28f) / .075f);
  if (id >= 0 && id < 9) o = leak(o, 1 - ss(-.0004f, .0012f, max(fabsf(k - .5f) * .075f - .0028f, y - (id % 3 == 2 ? .026f : .017f))));
  o = leak(o, (1 - ss(.0045f, .0065f, y)) * ss(.21f, .25f, c.p.z) * (1 - ss(.97f, 1.04f, c.p.z)) * .9f);
  F b = ss(.0f, .34f, fb2n(c, 7, 5) + ss(.62f, .16f, c.p.z) * .30f - ed * .2f);
  return b > .02f ? barnOn(c, o, b * .9f) : o;
}
static void gripD(F len_ = .125f) {
  add("grip", [=](V3 p) { F t = (p.z + len_) / (2 * len_), R = mix(.0145f, .0165f, sinf(PI * sat(t))) + .0018f * fabsf(sinf(p.z * 150 + atan2f(p.y, p.x))); return smax(len(V2(p.x, p.y * .92f)) - R, fabsf(p.z) - len_, .003f) - .0008f * noise(p * 70); }, [](const Ctx &c) { return tarOn(c, mLeather(c), .5f); }, V3(-.03f, -.03f, -len_ - .02f), V3(.03f, .03f, len_ + .02f), .0026f, 900, L_LEATHER, 8, r0, false);
}
static F links(V3 p, F z, int n) { F d = 9; for (int i = 0; i < n; i++) { V3 c = p - V3(0, 0, z - .038f * i); d = min(d, i & 1 ? sLink(V3(c.y, c.z, c.x), .011f, .013f, .0050f) : sLink(V3(c.x, c.z, c.y), .011f, .013f, .0050f)); } return d; }
static void pommel() {
  add("pommel", [](V3 p) { F d = sEll(p - V3(0, 0, -.142f), V3(.024f)) - .0015f * cosf(atan2f(p.y, p.x) * 8); V3 q = p - V3(0, 0, -.193f); d = smin(d, sTorus(V3(q.y, q.x, q.z), .030f, .0078f), .003f); return min(d, links(p, -.245f, 3)); }, [](const Ctx &c) { return mIronRust(c); }, V3(-.05f, -.05f, -.36f), V3(.05f, .05f, -.11f), .0028f, 1000, L_IRON, 6, r0);
}
static Tube armT, armM;
static F palmD(V3 p, V3 at, F rot_, F s) { // the spade on the end of an anchor's arm
  V3 c = p - at;
  V2 u = rot(V2(c.y, c.z), rot_);
  F s1 = (u.y / s + .062f) / .124f, wd = mix(.054f, .0f, powf(sat(s1), 1.25f)) * ss(-.02f, .10f, s1) * s;
  F pl = smax((fabsf(p.x) - wd) * .85f, fabsf(u.x + .010f * s + p.x * p.x * 4.f / s) - .0056f * s, .003f);
  return smax(pl, max(-.062f * s - u.y, u.y - .066f * s), .004f) - .0022f * (1 - ss(.0f, .009f, fabsf(p.x)));
}
static void guardD(bool whole) {
  add("guard", [=](V3 p) {
    V3 q(p.x, fabsf(p.y), p.z);
    F tt, d = armT(q, &tt);
    d -= .0014f * (1 - ss(.001f, .003f, fabsf(fract(tt * 9) - .5f) * .03f)) * ss(.15f, .3f, tt);
    d = smin(d, palmD(q, V3(0, .176f, .232f), .36f, 1), .008f);
    if (!whole && p.y < 0) d = smax(d, -p.y - .098f - .016f * noise(p * 60), .002f); // one arm snapped short
    d = smin(d, sBox(p - V3(0, 0, .135f), V3(.021f, .034f, .026f), .010f), .010f);
    d = smin(d, sTorus(V3(p.x, p.z - .166f, p.y * .62f), .026f, .0058f), .003f);
    return d - .0016f * noise(p * 45);
  }, [](const Ctx &c) { F b = ss(.02f, .34f, fb2n(c, 7, 8) + c.p.y * .5f); return barnOn(c, mIronRust(c), b); }, V3(-.07f, -.26f, .09f), V3(.07f, .26f, .33f), .0031f, 3400, L_IRON, 5, r0);
}
static void fluke() {
  add("blade", bladeD, bladeP, V3(-.022f, -.07f, .11f), V3(.022f, .07f, 1.31f), .0029f, 3800, L_IRON, 3, r0);
  guardD(false), gripD(), pommel();
}
static void stub() {
  add("blade", [](V3 p) { F d = bladeD(p); return smax(d, p.z - .600f - .55f * p.y - .020f * noise(V3(p.y * 90, 1, 1)) - .012f * noise(V3(p.y * 210, 4, 1)), .0012f); }, bladeP, V3(-.022f, -.07f, .11f), V3(.022f, .07f, .70f), .0026f, 2400, L_IRON, 3, r0);
  add("binding", [](V3 p) { F w = .056f, e = box2(V2(p.y, p.x), V2(w, .0105f), .009f), ph = fract((p.z - .22f) / .0165f + atan2f(p.x * 5, p.y) / TAU) - .5f; F d = (len(V2(e, ph * .0165f)) - .0088f) * .8f; return smax(d, max(.225f - p.z, p.z - .352f), .003f); }, [](const Ctx &c) { return tarOn(c, mRope(c), .5f); }, V3(-.035f, -.08f, .21f), V3(.035f, .08f, .37f), .0028f, 1500, L_ROPE, 7, r0);
  guardD(true), gripD(), pommel();
}
static void maul() {
  // the anchor itself on a haft: shank, crown, both arms
  add("shank", [](V3 p) {
    F r = len(V2(p.x, p.y)), a = atan2f(p.y, p.x), d = smax(r - .0165f * (1 + .05f * cosf(a * 6)) - .0012f * noise(p * 40), fabsf(p.z - .30f) - .62f, .004f);
    for (F z : {.22f, .52f, .80f}) d = smin(d, smax(r - .0235f, fabsf(p.z - z) - .012f, .003f), .003f);
    V3 q = p - V3(0, 0, -.352f);
    return min(smin(d, sTorus(V3(q.y, q.x, q.z), .032f, .0082f), .004f), links(p, -.405f, 2));
  }, [](const Ctx &c) { return drowned(c, .5f); }, V3(-.05f, -.05f, -.48f), V3(.05f, .05f, .94f), .0034f, 1900, L_IRON, 5, r0);
  add("head", [](V3 p) {
    V3 q(p.x, fabsf(p.y), p.z);
    F tt, d = armM(q, &tt);
    d = smin(d, sBox(p - V3(0, 0, .945f), V3(.040f, .060f, .050f), .016f), .020f);
    d = smin(d, sEll(p - V3(0, 0, 1.000f), V3(.030f, .036f, .030f)), .012f);
    d = smin(d, palmD(V3(p.x, q.y, 2 * .905f - p.z), V3(0, .238f, .985f), .30f, 1.45f), .010f);
    return d - .0022f * noise(p * 34) - .0016f * noise(p * 70);
  }, [](const Ctx &c) { F b = ss(.0f, .3f, fb2n(c, 6, 8) + (.95f - c.p.z) * .8f); return barnOn(c, mIronRust(c), b); }, V3(-.10f, -.36f, .70f), V3(.10f, .36f, 1.05f), .0040f, 4600, L_IRON, 4, r0);
  gripD(.30f);
}
static void pike() {
  add("pole", [](V3 p) { F r = len(V2(p.x, p.y)) - .0125f - .0022f * noise(V3(p.x * 20, p.y * 20, p.z * 3)) - .0010f * noise(p * 60); r = smax(r, max(-.70f - p.z, p.z - 1.50f), .003f); return smin(r, smax(len(V2(p.x, p.y)) - mix(.022f, .016f, sat((p.z + .72f) / .12f)), max(-.725f - p.z, p.z + .60f), .005f), .003f); }, [](const Ctx &c) { return c.p.z < -.60f ? mLead(c) : tarOn(c, mTimber(c, V3(.15f, .11f, .07f)), .3f); }, V3(-.03f, -.03f, -.74f), V3(.03f, .03f, 1.52f), .0036f, 1700, L_WOOD | GRAIN_Z, 3, r0);
  static Tube barb = spline({V3(0, 0, 1.555f), V3(0, .045f, 1.560f), V3(0, .092f, 1.530f), V3(0, .118f, 1.470f), V3(0, .120f, 1.425f)}, {.0125f, .0115f, .0095f, .0065f, .0012f}, 6);
  add("iron", [](V3 p) {
    F t = sat((p.z - 1.50f) / .36f), w = mix(.024f, .001f, powf(t, 1.3f)), d = (max(fabsf(p.y) + fabsf(p.x) * 2.6f, 0.f) - w) * .38f;
    d = smax(d, max(1.50f - p.z, p.z - 1.86f), .002f);
    d = smin(d, smax(len(V2(p.x, p.y)) - .0195f, max(1.42f - p.z, p.z - 1.545f), .003f), .004f);
    d = smin(d, smax(barb(p), -9, 0), .006f);
    V3 c = p - V3(0, .100f, 1.505f);
    V2 u = rot(V2(c.y, c.z), -.45f);
    F pl = smax(smax(fabsf(u.x) - .0045f, fabsf(p.x) - .030f * sat((u.y + .055f) / .10f), .002f), fabsf(u.y) - .050f, .003f);
    return smin(d, pl, .004f) - .0009f * noise(p * 60);
  }, [](const Ctx &c) { return drowned(c, .6f); }, V3(-.04f, -.04f, 1.40f), V3(.04f, .14f, 1.87f), .0026f, 2200, L_IRON, 6, r0);
  // the marks of a sounding line: leather, white rag, red rag
  add("marks", [](V3 p) {
    F d = 9;
    for (int i = 0; i < 6; i++) {
      F z = .30f + .20f * i, r = len(V2(p.x, p.y));
      d = min(d, smax(fabsf(r - .0160f) - .0035f, fabsf(p.z - z) - .0085f, .002f));
      int n = 1 + i % 3;
      for (int k = 0; k < n; k++) { F a = -1.6f + .55f * k + .4f * i; V3 u(cosf(a), sinf(a), 0), s(-u.y, u.x, 0), q = p - V3(0, 0, z); F x = dot(q, u), y = dot(q, s) + .010f * sinf(x * 60 + i); d = min(d, smax(smax(fabsf(y) - .0016f, fabsf(q.z + .012f * sinf(x * 40)) - .0085f, .001f), max(.012f - x, x - .070f - .02f * h1(i, k)), .002f)); }
    }
    return d;
  }, [](const Ctx &c) { int i = (int)roundf((c.p.z - .30f) / .20f); if (i % 3 == 0) return mLeather(c); Paint o = linen(c); if (i % 3 == 2) o.col = mix(hex(0x4c1410), hex(0x7f2c22), sat(.5f + fb2n(c, 12))); return o; }, V3(-.10f, -.10f, .27f), V3(.10f, .10f, 1.33f), .0025f, 2000, L_CLOTH, 7, r0);
  gripD(.16f);
}
// your lantern after the light has left it. Hangs from its ring, along -Y
static void lamp() {
  auto hexd = [](V3 p, F R) { F a = ang(p), k = TAU / 6, c = (floorf(a / k) + .5f) * k; return len(V2(p.x, p.z)) * cosf(a - c) - R; };
  add("frame", [=](V3 p) {
    V3 q = p - V3(0, -.17f, 0);
    F lean = ss(-.02f, .10f, q.y); /*wrung to one side*/
    q.x -= .010f * lean, q.z += .006f * lean;
    F b = smax(hexd(q, .054f), fabsf(q.y + .078f) - .010f, .004f);
    b = smin(b, smax(hexd(q, .044f), fabsf(q.y + .094f) - .010f, .004f), .004f), b = smin(b, sEll(q - V3(0, -.112f, 0), V3(.016f, .018f, .016f)), .006f);
    F t = smax(hexd(q, .052f), fabsf(q.y - .062f) - .007f, .003f), rf = smax(hexd(q, mix(.058f, .014f, powf(sat((q.y - .066f) / .062f), .65f))) * .7f, max(.066f - q.y, q.y - .128f), .003f);
    V3 dn = q - V3(.036f, .100f, .02f);
    rf += .012f * expf(-dot(dn, dn) / .0006f);
    F a = ang(q), k = TAU / 6, c = (floorf(a / k) + .5f) * k, d = min(b, smin(t, rf, .003f)), c2 = roundf(a / k) * k;
    rf = c;
    V3 s = ry(q, -c2);
    F po = sCap(s, V3(0, -.074f, .056f), V3(.004f * sinf(c2 * 3), .060f, .054f), .0042f);
    if (fabsf(c2 - k) < .1f) po = smax(po, -(fabsf(s.y - .018f) - .020f), .001f); // one post broken out
    d = smin(d, po, .003f), d = smin(d, smax(smax(fabsf(hexd(q, .055f)) - .0026f, fabsf(q.y + .006f) - .0034f, .001f), .03f - fabsf(wrapF(a - 1.0f)) * .05f, .001f), .002f);
    d = smin(d, sCyl(q - V3(0, .134f, 0), .010f, .012f, .003f), .004f);
    V3 h = p; /*ring at the hand*/
    d = smin(d, sTorus(V3(h.y, h.x, h.z), .027f, .0052f), .004f);
    d = smin(d, sCap(ry(q, -c2), V3(0, -.094f, .044f), V3(0, -.112f, .058f), .0050f), .004f);
    return d - .0008f * noise(p * 70);
  }, [](const Ctx &c) { Paint o = mixP(mBrass(c), sootOn(c, mVerdigris(c), .9f), ss(-.15f, .2f, fb2n(c, 14, 3) + (c.p.y + .15f) * 1.2f)); return o; }, V3(-.08f, -.31f, -.08f), V3(.08f, .04f, .08f), .0026f, 3000, L_BRASS, 6, r0);
  // panes: what is left of them, smoked
  add("panes", [=](V3 p) {
    V3 q = p - V3(0, -.17f, 0);
    F a = ang(q), k = TAU / 6;
    int i = (int)floorf(a / k);
    V3 s = ry(q, -(i + .5f) * k);
    F d = smax(fabsf(s.z - .0465f) - .0016f, max(fabsf(s.x) - .0250f, fabsf(q.y + .008f) - .064f), .001f), hol = 9;
    if (i == 0 || i == -2) hol = len(V2(s.x - .004f, s.y - .012f)) - .024f - .014f * powf(fabsf(sinf(atan2f(s.x, s.y) * 2.5f + i)), 2.f);
    if (i == 2) hol = -(s.y + .030f + .018f * noise(V3(s.x * 60, 1, 4)));
    if (i == -1) hol = s.y * 0 - 1;
    return smax(d, -hol, .0008f);
  }, [](const Ctx &c) { Paint o = mGlass(c, V3(.030f, .036f, .028f)); return sootOn(c, o, .55f); }, V3(-.06f, -.26f, -.06f), V3(.06f, -.10f, .06f), .0022f, 1100, L_GLASS, 6, r0);
  // what lived in it, dried on. It takes light again if there is any
  add("husk", [](V3 p) {
    V3 q = p - V3(.004f, -.176f, 0);
    F a = ang(q), k = 1 + .10f * cosf(a * 8) + .08f * noise(q * 60), d = smax(fabsf(sEll(q - V3(0, .002f, 0), V3(.031f * k, .026f, .031f * k))) - .0026f, -(q.y + .006f + .008f * noise(q * 40)), .002f);
    for (int i = 0; i < 9; i++) { F b = i * TAU / 9, L = .024f + .040f * h1(i, 4); V3 o(cosf(b), 0, sinf(b)), g = o * .026f; d = smin(d, sCone(q, g, g * (.8f - .3f * h1(i, 6)) + V3(.006f * sinf(i * 2.f), -L, .006f * cosf(i * 3.f)), .0030f, .0012f), .003f); }
    return smin(d, sCap(q, V3(0, .02f, 0), V3(-.004f, .062f, 0), .0018f), .003f);
  }, [](const Ctx &c) { Paint o; F k = ss(-.24f, -.15f, c.p.y); o.col = mix(hex(0x5c2a10), hex(0x7a4a22), k), o.emis = 1, o.rough = .7f, o.sss = .3f; return o; }, V3(-.045f, -.265f, -.045f), V3(.045f, -.10f, .045f), .0023f, 1100, L_SKIN, 8, r0, false);
}
// the anchor's chain: thirty-six short lengths, a bone to each, laid end to end by the game
static void chain() {
  add("chain", [](V3 p) {
    int i = (int)floorf(p.z / .05f);
    F d = 9;
    for (int k = i - 1; k <= i + 1; k++) {
      if (k < 0 || k >= 144) continue;
      V3 c = p - V3(0, 0, k * .05f + .025f);
      d = min(d, k & 1 ? sLink(V3(c.y, c.z, c.x), .017f, .0135f, .0052f) : sLink(V3(c.x, c.z, c.y), .017f, .0135f, .0052f));
    }
    return d;
  }, [](const Ctx &c) { return mIronRust(c); }, V3(-.022f, -.022f, 0), V3(.022f, .022f, 7.2f), .0045f, 9500, L_IRON, 6, [](V3 p) { return rigid(60 + (int)clamp(floorf(p.z / .2f), 0, 35))(p); });
}
// ───────────────────────── output ─────────────────────────
static string boneJson() {
  string s = "[";
  char t[90];
  for (int i = 0; i < NB; i++) snprintf(t, 90, "[%.4f,%.4f,%.4f,%d]%s", J[i].x, J[i].y, J[i].z, Par[i], i + 1 < NB ? "," : "]"), s += t;
  return s;
}
int main(int ac, char **av) {
  string only;
  for (int i = 1; i < ac; i++) {
    if (!strcmp(av[i], "-d")) gDraft = true;
    if (!strcmp(av[i], "-o") && i + 1 < ac) only = "," + string(av[++i]) + ",";
  }
  bones();
  bodyS = {{UAL, jUa, jFa, .055f}, {FAL, jFa, jHn, .045f}, {UAR, mx(jUa), mx(jFa), .055f}, {FAR_, mx(jFa), mx(jHn), .045f}, {PEL, V3(0, .96f, 0), V3(0, 1.06f, 0), .13f}, {THL, jTh + V3(0, -.05f, 0), jSh, .07f}, {SHL, jSh, jFt, .05f}, {THR, mx(jTh) + V3(0, -.05f, 0), mx(jSh), .07f}, {SHR, mx(jSh), mx(jFt), .05f}, {CLL, V3(.10f, 1.45f, 0), V3(.17f, 1.45f, 0), .05f}, {CLR, V3(-.10f, 1.45f, 0), V3(-.17f, 1.45f, 0), .05f}};
  // built beside the old one and swapped in when whole, so that nobody loads half a pack
  const string base = only.empty() ? "build/foe_hollow" : "build/foe_hollow_t";
  Pack pk(base + ".new");
  pk.raw("holBones", boneJson());
  struct M { const char *n; void (*f)(); F ao; bool skin; };
  armT = spline({V3(0, .0f, .135f), V3(0, .055f, .132f), V3(0, .115f, .150f), V3(0, .165f, .193f), V3(0, .195f, .250f), V3(0, .206f, .292f)}, {.026f, .024f, .021f, .0175f, .0135f, .006f}, 6);
  armM = spline({V3(0, .0f, .945f), V3(0, .085f, .955f), V3(0, .170f, .925f), V3(0, .238f, .860f), V3(0, .275f, .785f), V3(0, .285f, .730f)}, {.036f, .033f, .028f, .023f, .017f, .007f}, 6);
  const M all[] = {{"hol_core", core, .40f, true}, {"hol_maw", maw, .25f, true},
      {"hol_prow", helmProw, .30f, true}, {"hol_bell", helmBell, .30f, true}, {"hol_hood", helmHood, .30f, true}, {"hol_neck", neck, .30f, true},
      {"hol_whole", hullWhole, .35f, true}, {"hol_bare", hullBare, .35f, true},
      {"hol_reef", shoulderReef, .30f, true}, {"hol_lead", shoulderLead, .30f, true},
      {"hol_kelp", mantleKelp, .30f, true}, {"hol_net", mantleNet, .30f, true},
      {"hol_fluke", fluke, .25f, false}, {"hol_stub", stub, .25f, false}, {"hol_maul", maul, .25f, false}, {"hol_pike", pike, .25f, false},
      {"hol_lamp", lamp, .10f, false}, {"hol_chain", chain, .05f, true}};
  for (auto &m : all) {
    if (!only.empty() && only.find("," + string(m.n) + ",") == string::npos) continue;
    P.clear(), m.f();
    Mesh a = buildParts(m.n, P, m.ao);
    a.skinned = m.skin;
    writeMesh(pk, a);
  }
  pk.close();
  for (const char *e : {".bin", ".json"}) rename((base + ".new" + e).c_str(), (base + e).c_str());
  return 0;
}

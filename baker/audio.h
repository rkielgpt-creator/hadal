// HADAL sound kit. Everything the game plays is made with this: oscillators, noise, resonators and physical models, no samples.
// Order: numbers, stereo buffers, filters, FFT and convolution, places (reverbs), struck things, strings, pipes and brass,
// voices, water and cloth, finishing, output. Each sound is a small function registered with SOUND(name) and baked on its own.
#pragma once
#include <algorithm>
#include <cmath>
#include <complex>
#include <cstdint>
#include <cstdio>
#include <cstdlib>
#include <cstring>
#include <functional>
#include <map>
#include <string>
#include <sys/stat.h>
#include <vector>
using namespace std;
typedef float F;
typedef vector<F> Buf;
typedef complex<float> C;
typedef function<F(F)> Fn;
static const int SR = 44100, CT = 64; // control values change every 64 samples
static const F TAU = 6.28318530718f;

// ───────────── numbers
static uint32_t rs = 1;
static inline F rn() { rs ^= rs << 13; rs ^= rs >> 17; rs ^= rs << 5; return (rs >> 8) * (1.f / 16777216); }
static inline F wn() { return rn() * 2 - 1; }
static F rr(F a, F b) { return a + (b - a) * rn(); }
static F lr(F a, F b) { return a * powf(b / a, rn()); } // even in octaves
static F gs() { return (rn() + rn() + rn() + rn() + rn() + rn() - 3) * 1.414f; } // about normal, spread 1
static int ri(int n) { return min(n - 1, (int)(rn() * n)); }
static void seed(const string &s) { uint32_t h = 2166136261u; for (char c : s) h = (h ^ (uint8_t)c) * 16777619u; rs = h ? h : 1; for (int i = 0; i < 8; i++) rn(); }
static F clampf(F x, F a, F b) { return x < a ? a : x > b ? b : x; }
static F mixf(F a, F b, F t) { return a + (b - a) * t; }
static F ss(F a, F b, F x) { F t = clampf((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }
static F m2f(F m) { return 440 * powf(2, (m - 69) / 12); }
static F cents(F c) { return powf(2, c / 1200); }
static F db(F d) { return powf(10, d / 20); }
static size_t N(F s) { return s <= 0 ? 0 : (size_t)(s * SR); }
// slow wandering value about 0, spread about 1
struct Drift { F a, b, k; Drift(F hz = 1) { k = min(.4f, 1 - expf(-TAU * hz * CT / SR)); a = b = gs(); } F t() { a += gs() * sqrtf(2 * k) - a * k; b += (a - b) * 2 * k; return b * 1.22f; } };

// ───────────── shapes over time
static Fn K(F v) { return [=](F) { return v; }; }
static Fn dec(F d, F at = .001f) { return [=](F t) { return ss(0, at, t) * expf(-6.91f * t / d); }; } // d = time to fall 60 dB
static Fn asr(F a, F dur, F r) { return [=](F t) { return ss(0, a, t) * (1 - ss(dur - r, dur, t)); }; }
static Fn hump(F peak, F dur, F p = 1) { return [=](F t) { F x = clampf(t / dur, 0, 1), y = x < peak ? x / peak : 1 - (x - peak) / (1 - peak); return powf(ss(0, 1, y), p); }; }
static Fn sweep(F a, F b, F d, F p = 1) { return [=](F t) { return a * powf(b / a, powf(clampf(t / d, 0, 1), p)); }; }
struct Pt { F t, v; };
// a curve through points, eased between them
static Fn pts(vector<Pt> p) { return [=](F t) { if (t <= p[0].t) return p[0].v; for (size_t i = 1; i < p.size(); i++) if (t < p[i].t) return mixf(p[i - 1].v, p[i].v, ss(p[i - 1].t, p[i].t, t)); return p.back().v; }; }
static Fn operator*(Fn a, F k) { return [=](F t) { return a(t) * k; }; }

// ───────────── buffers
struct St {
  Buf l, r;
  St(F s = 0) : l(N(s)), r(N(s)) {}
  size_t n() const { return l.size(); }
  F dur() const { return n() / (F)SR; }
  void fit(size_t k) { if (l.size() < k) { l.resize(k); r.resize(k); } }
  // mono in at a place left to right; ears are 18 cm apart, so the far one also hears it later and duller
  void put(const Buf &b, F g = 1, F at = 0, F pan = 0) {
    F a = cosf((pan + 1) * .7854f) * g, c = sinf((pan + 1) * .7854f) * g; size_t k = N(at), d = (size_t)(fabsf(pan) * 13); fit(k + b.size() + 16);
    Buf &nr = pan > 0 ? r : l, &fr = pan > 0 ? l : r; F gn = pan > 0 ? c : a, gf = pan > 0 ? a : c, z = 0, kk = 1 - .55f * fabsf(pan);
    for (size_t i = 0; i < b.size(); i++) { nr[k + i] += b[i] * gn; z += (b[i] - z) * kk; fr[k + d + i] += z * gf; }
  }
  void put(const St &o, F g = 1, F at = 0) { size_t k = N(at); fit(k + o.n()); for (size_t i = 0; i < o.n(); i++) { l[k + i] += o.l[i] * g; r[k + i] += o.r[i] * g; } }
  St &gain(F g) { for (auto &x : l) x *= g; for (auto &x : r) x *= g; return *this; }
  Buf mono() const { Buf m(n()); for (size_t i = 0; i < n(); i++) m[i] = (l[i] + r[i]) * .7071f; return m; }
};
static St st(const Buf &b, F pan = 0) { St s; s.put(b, 1, 0, pan); return s; }
static void addb(Buf &o, const Buf &x, F g = 1, F at = 0) { size_t k = N(at); if (o.size() < k + x.size()) o.resize(k + x.size()); for (size_t i = 0; i < x.size(); i++) o[k + i] += x[i] * g; }
static Buf cut(const Buf &b, F from, F to, F fade = .01f) { size_t a = N(from), z = min(b.size(), N(to)); Buf o; if (z > a) o.assign(b.begin() + a, b.begin() + z); size_t f = min(o.size(), N(fade)); for (size_t i = 0; i < f; i++) { F k = i / (F)f; if (from > 0) o[i] *= k; o[o.size() - 1 - i] *= k; } return o; }
static Buf shape(Buf b, Fn e) { for (size_t i = 0; i < b.size(); i++) b[i] *= e(i / (F)SR); return b; }
static Buf rev(Buf b) { reverse(b.begin(), b.end()); return b; }
static St rev(St s) { reverse(s.l.begin(), s.l.end()); reverse(s.r.begin(), s.r.end()); return s; }
static F peak(const Buf &b) { F p = 0; for (F x : b) p = max(p, fabsf(x)); return p; }
static F peak(const St &s) { return max(peak(s.l), peak(s.r)); }
static Buf norm(Buf b, F p = 1) { F k = p / max(peak(b), 1e-9f); for (auto &x : b) x *= k; return b; }
static St norm(St s, F p = 1) { s.gain(p / max(peak(s), 1e-9f)); return s; }

// ───────────── filters
struct SVF { F a = 0, b = 0, lp = 0, bp = 0, hp = 0; void t(F x, F f, F q) { F g = tanf(3.14159f * clampf(f, 12.f, SR * .47f) / SR), k = 1 / q, a1 = 1 / (1 + g * (g + k)), a2 = g * a1, a3 = g * a2, v3 = x - b, v1 = a1 * a + a2 * v3, v2 = b + a2 * a + a3 * v3; a = 2 * v1 - a; b = 2 * v2 - b; lp = v2; bp = v1 * k; hp = x - k * v1 - v2; } };
struct OP { F z = 0; F lp(F x, F f) { z += (x - z) * (1 - expf(-TAU * f / SR)); return z; } F hp(F x, F f) { return x - lp(x, f); } };
struct Bq { // RBJ shapes
  F b0 = 1, b1 = 0, b2 = 0, a1 = 0, a2 = 0, x1 = 0, x2 = 0, y1 = 0, y2 = 0;
  F t(F x) { F y = b0 * x + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2; x2 = x1; x1 = x; y2 = y1; y1 = y; return y; }
  void set(double B0, double B1, double B2, double A0, double A1, double A2) { b0 = B0 / A0; b1 = B1 / A0; b2 = B2 / A0; a1 = A1 / A0; a2 = A2 / A0; }
  static Bq peakq(F f, F q, F g) { Bq o; double w = TAU * f / SR, al = sin(w) / (2 * q), A = pow(10, g / 40), c = cos(w); o.set(1 + al * A, -2 * c, 1 - al * A, 1 + al / A, -2 * c, 1 - al / A); return o; }
  static Bq shelf(F f, F g, bool hi) { Bq o; double w = TAU * f / SR, A = pow(10, g / 40), c = cos(w), al = sin(w) / 2 * sqrt(2.0), s = 2 * sqrt(A) * al, h = hi ? -1 : 1; o.set(A * ((A + 1) - h * (A - 1) * c + s), h * 2 * A * ((A - 1) - h * (A + 1) * c), A * ((A + 1) - h * (A - 1) * c - s), (A + 1) + h * (A - 1) * c + s, h * -2 * ((A - 1) + h * (A + 1) * c), (A + 1) + h * (A - 1) * c - s); return o; }
  static Bq lp(F f, F q = .707f) { Bq o; double w = TAU * f / SR, al = sin(w) / (2 * q), c = cos(w); o.set((1 - c) / 2, 1 - c, (1 - c) / 2, 1 + al, -2 * c, 1 - al); return o; }
  static Bq hp(F f, F q = .707f) { Bq o; double w = TAU * f / SR, al = sin(w) / (2 * q), c = cos(w); o.set((1 + c) / 2, -(1 + c), (1 + c) / 2, 1 + al, -2 * c, 1 - al); return o; }
  static Bq bp(F f, F q) { Bq o; double w = TAU * f / SR, al = sin(w) / (2 * q), c = cos(w); o.set(al, 0, -al, 1 + al, -2 * c, 1 - al); return o; }
};
static Buf &run(Buf &b, Bq q) { for (auto &x : b) x = q.t(x); return b; }
static St &run(St &s, Bq q) { run(s.l, q); run(s.r, q); return s; }
static Buf &lpf(Buf &b, F f) { run(b, Bq::lp(f)); return b; }
static Buf &hpf(Buf &b, F f) { run(b, Bq::hp(f)); return b; }
static St &lpf(St &s, F f) { return run(s, Bq::lp(f)); }
static St &hpf(St &s, F f) { return run(s, Bq::hp(f)); }
static Buf &peq(Buf &b, F f, F q, F g) { return run(b, Bq::peakq(f, q, g)); }
static St &peq(St &s, F f, F q, F g) { return run(s, Bq::peakq(f, q, g)); }
static St &shelf(St &s, F f, F g, bool hi) { return run(s, Bq::shelf(f, g, hi)); }
static Buf &shelf(Buf &s, F f, F g, bool hi) { return run(s, Bq::shelf(f, g, hi)); }

// ───────────── FFT, convolution, spectral smear
struct FFT {
  int n; vector<C> w; vector<int> rv;
  FFT(int n) : n(n), w(n / 2), rv(n) { for (int i = 0; i < n / 2; i++) w[i] = C((F)cos(-2 * M_PI * i / n), (F)sin(-2 * M_PI * i / n)); int lg = __builtin_ctz(n); for (int i = 0; i < n; i++) { int r = 0; for (int b = 0; b < lg; b++) if (i >> b & 1) r |= 1 << (lg - 1 - b); rv[i] = r; } }
  void run(C *a, bool inv) const {
    for (int i = 0; i < n; i++) if (i < rv[i]) swap(a[i], a[rv[i]]);
    for (int len = 2; len <= n; len <<= 1) { int h = len / 2, st = n / len; for (int i = 0; i < n; i += len) for (int k = 0; k < h; k++) { C t = w[k * st]; F wr = t.real(), wi = inv ? -t.imag() : t.imag(); C &x = a[i + k], &y = a[i + k + h]; F yr = y.real() * wr - y.imag() * wi, yi = y.real() * wi + y.imag() * wr, xr = x.real(), xi = x.imag(); x = C(xr + yr, xi + yi); y = C(xr - yr, xi - yi); } }
    if (inv) { F k = 1.f / n; for (int i = 0; i < n; i++) a[i] *= k; }
  }
  static const FFT &of(int n) { static map<int, FFT *> m; auto &p = m[n]; if (!p) p = new FFT(n); return *p; }
};
static int pow2(size_t n) { int k = 1; while ((size_t)k < n) k <<= 1; return k; }
// two real signals through two real responses at once
static void conv2(const Buf &xl, const Buf &xr, const Buf &hl, const Buf &hr, Buf &ol, Buf &orr) {
  size_t hn = max(hl.size(), hr.size()), xn = max(xl.size(), xr.size()); int n = pow2(max<size_t>(hn * 2, min<size_t>(hn + xn, 1 << 16))); size_t bl = n - hn; const FFT &f = FFT::of(n);
  vector<C> h(n), a(n); for (size_t i = 0; i < hl.size(); i++) h[i] += hl[i]; for (size_t i = 0; i < hr.size(); i++) h[i] += C(0, hr[i]); f.run(h.data(), 0);
  vector<C> HL(n), HR(n); for (int i = 0; i < n; i++) { C p = h[i], q = conj(h[(n - i) & (n - 1)]); HL[i] = (p + q) * .5f; HR[i] = (p - q) * C(0, -.5f); }
  ol.assign(xn + hn, 0); orr.assign(xn + hn, 0);
  for (size_t o = 0; o < xn; o += bl) {
    bool any = false; for (size_t i = o; i < min(o + bl, xn) && !any; i++) any = (i < xl.size() && fabsf(xl[i]) > 1e-9f) || (i < xr.size() && fabsf(xr[i]) > 1e-9f); if (!any) continue; // silence in, silence out
    for (int i = 0; i < n; i++) a[i] = C((size_t)i < bl && o + i < xl.size() ? xl[o + i] : 0, (size_t)i < bl && o + i < xr.size() ? xr[o + i] : 0); f.run(a.data(), 0);
    for (int i = 0; i <= n / 2; i++) { int j = (n - i) & (n - 1); C p = a[i], q = conj(a[j]), L = (p + q) * .5f, R = (p - q) * C(0, -.5f); L *= HL[i]; R *= HR[i]; a[i] = L + C(0, 1) * R; if (j != i) a[j] = conj(L) + C(0, 1) * conj(R); }
    f.run(a.data(), 1); for (int i = 0; i < n && o + i < ol.size(); i++) { ol[o + i] += a[i].real(); orr[o + i] += a[i].imag(); }
  }
}
static Buf conv(const Buf &x, const Buf &h) { Buf a, b; conv2(x, Buf(), h, Buf(1), a, b); return a; }
// stretch a sound into a still, breathing cloud by throwing away its phases
static Buf smear(const Buf &x, F dur, F win = .18f) {
  int n = pow2(N(win)), hop = n / 4; const FFT &f = FFT::of(n); Buf o(N(dur) + n), w(n); for (int i = 0; i < n; i++) w[i] = powf(sinf(3.14159f * (i + .5f) / n), 1.25f); vector<C> a(n);
  for (size_t k = 0; k * hop < N(dur); k++) { F at = k * hop / (F)N(dur) * max<F>(0, (F)x.size() - n); for (int i = 0; i < n; i++) { size_t j = (size_t)at + i; a[i] = j < x.size() ? x[j] * w[i] : 0; } f.run(a.data(), 0); a[0] = a[n / 2] = 0; for (int i = 1; i < n / 2; i++) { a[i] = polar(abs(a[i]), rr(0, TAU)); a[n - i] = conj(a[i]); } f.run(a.data(), 1); for (int i = 0; i < n; i++) o[k * hop + i] += a[i].real() * w[i] * .6f; }
  return o;
}
// play at a changing speed (1 = as is)
static Buf varispeed(const Buf &x, Fn rate) { Buf o; double p = 0; while (p < (double)x.size() - 3) { size_t i = (size_t)p; F t = p - i, a = i ? x[i - 1] : 0, b = x[i], c = x[i + 1], d = x[i + 2]; o.push_back(b + .5f * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a)))); p += max(.02f, rate(o.size() / (F)SR)); } return o; }
static St varispeed(const St &x, Fn rate) { St o; o.l = varispeed(x.l, rate); o.r = varispeed(x.r, rate); return o; }

// ───────────── loudness, as broadcasters measure it (K-weighted), and levels
static void kw(Buf &b) { Bq s = Bq::shelf(1500, 4, true), h = Bq::hp(38, .5f); run(b, s); run(b, h); }
// loudest `win` seconds, in dB; win 0 = the whole thing, silence left out
static F loud(const St &s, F win = .4f) {
  Buf a = s.l, b = s.r; kw(a); kw(b); size_t w = win > 0 ? N(win) : N(.4f), h = max<size_t>(1, w / 4); vector<double> e; double best = 0;
  for (size_t i = 0; i < a.size(); i += h) { double q = 0; size_t z = min(a.size(), i + w); for (size_t k = i; k < z; k++) q += a[k] * a[k] + b[k] * b[k]; q /= win > 0 ? w : max<size_t>(1, z - i); e.push_back(q); best = max(best, q); }
  if (win > 0) return -.691f + 10 * log10(best + 1e-12); double q = 0; int c = 0; for (double v : e) if (v > best * .01) { q += v; c++; } return -.691f + 10 * log10(q / max(1, c) + 1e-12);
}
static F loud(const Buf &b, F win = .4f) { St s; s.l = s.r = b; return loud(s, win); } // one voice through two speakers
static St level(St s, F lufs, F win = 0) { s.gain(db(lufs - loud(s, win))); return s; } // bring to a loudness

// ───────────── places. How a sound comes back from a room tells you the room.
struct Place { F t60[4]; F pre, size, first, dens, width; const char *how; }; // decay in lows, low mids, high mids, highs; first echo gap; size in metres; early strength
static Place placeOf(const string &p) {
  if (p == "room") return {{.35f, .32f, .26f, .16f}, .003f, 4, .9f, 1, .7f, ""};
  if (p == "open") return {{1.5f, 1.3f, .9f, .5f}, .02f, 24, .55f, .4f, .95f, "sea"};    // the Shoal: open ground, the sea answers from above
  if (p == "nave") return {{2.6f, 3.1f, 2.2f, 1.0f}, .018f, 16, .7f, .8f, .9f, "wood"};  // the Parish: timber eats the lows
  if (p == "forest") return {{1.1f, 1.0f, .75f, .42f}, .008f, 9, .5f, 1.6f, 1.f, "soft"}; // the Kelp: a thousand soft leaves
  if (p == "foundry") return {{2.9f, 2.4f, 2.0f, 1.3f}, .014f, 13, .9f, .7f, .8f, "iron"};
  if (p == "bone") return {{4.2f, 4.8f, 3.4f, 1.5f}, .026f, 19, .7f, .9f, .9f, "pipe"};
  if (p == "void") return {{7.5f, 7.f, 5.f, 2.4f}, .11f, 60, .15f, .5f, 1.f, "back"};
  if (p == "hall") return {{2.7f, 2.5f, 1.9f, 1.0f}, .024f, 17, .7f, .8f, .9f, ""};
  return {{4.6f, 4.4f, 3.0f, 1.4f}, .034f, 28, .55f, .8f, 1.f, ""}; // cathedral
}
static St irOf(const string &name) {
  Place p = placeOf(name); uint32_t keep = rs; seed("place " + name); F len = 0; for (F t : p.t60) len = max(len, t); len *= 1.05f; St h(p.pre + len + .1f); size_t P = N(p.pre); static const F ed[3] = {260, 1100, 4200};
  for (int c = 0; c < 2; c++) {
    Buf &o = c ? h.r : h.l; for (int b = 0; b < 4; b++) { Buf x(o.size()); for (size_t i = P; i < x.size(); i++) { F t = (i - P) / (F)SR; if (p.t60[b] * 1.2f < t) break; F u = rn() < .25f + p.dens * .5f ? wn() : 0; F e = powf(10, -3 * t / p.t60[b]); if (string(p.how) == "back") e *= ss(0, .55f, t); x[i] = u * e * ss(0, .006f + .0012f * p.size, t); }
      if (b > 0) { run(x, Bq::hp(ed[b - 1])); } if (b < 3) { run(x, Bq::lp(ed[b])); } F g = b == 0 ? .8f : b == 1 ? 1 : b == 2 ? .85f : .6f; for (size_t i = 0; i < x.size(); i++) o[i] += x[i] * g; }
  }
  // first reflections: walls at about the size of the place, one pair of ears
  for (int k = 0; k < 18; k++) { F d = p.size * rr(.25f, 1.f) * (1 + k * .13f), t = d * 2 / 343, g = p.first * 1.9f / (1 + k * .45f) * (rn() < .5f ? -1 : 1), pan = wn() * p.width; size_t i = P / 3 + N(t); F cu = mixf(9000, 2200, k / 18.f), zl = 0; OP a; for (int j = 0; j < 40 && i + j < h.n(); j++) { zl = a.lp(j == 0 ? 1.f : 0.f, cu); h.l[i + j] += zl * g * (1 - pan) * 1.3f; h.r[i + j] += zl * g * (1 + pan) * 1.3f; } }
  if (string(p.how) == "sea") for (int k = 1; k < 4; k++) { size_t i = N(.158f * k); OP a, b; for (int j = 0; j < 400 && i + j < h.n(); j++) { F v = a.lp(j == 0 ? 1.f : wn() * .05f * expf(-j * .01f), 1500.f / k) * 5.f / (k * k); h.l[i + j] += v; h.r[i + j] += b.lp(v, 3000); } }
  if (string(p.how) == "iron") for (int c = 0; c < 2; c++) { Buf &o = c ? h.r : h.l; for (int k = 0; k < 9; k++) { F f = lr(340, 2900), d = rr(.5f, 1.4f), w = TAU * f / SR, ph = rr(0, TAU); for (size_t i = P; i < o.size(); i++) { F t = (i - P) / (F)SR; o[i] += sinf(w * i + ph) * expf(-6.9f * t / d) * .05f * ss(0, .03f, t); } } }
  if (string(p.how) == "pipe") for (int c = 0; c < 2; c++) { Buf &o = c ? h.r : h.l; for (int k = 0; k < 8; k++) { F f = m2f(42 + (int[]){0, 7, 12, 19, 24, 28, 31, 36}[k]) * cents(rr(-9, 9)), d = rr(1.4f, 3.6f), w = TAU * f / SR, ph = rr(0, TAU); for (size_t i = P; i < o.size(); i++) { F t = (i - P) / (F)SR; o[i] += sinf(w * i + ph) * expf(-6.9f * t / d) * .035f * ss(0, .05f, t); } } }
  if (string(p.how) == "wood") { peq(h.l, 240, 1.2f, 4); peq(h.r, 270, 1.2f, 4); peq(h.l, 3200, .9f, -4); peq(h.r, 3000, .9f, -4); }
  hpf(h, 90); double e = 0; for (size_t i = 0; i < h.n(); i++) e += h.l[i] * h.l[i] + h.r[i] * h.r[i]; h.gain(1 / sqrt(e / 2)); rs = keep; return h;
}
static const St &IR(const string &n) { static map<string, St> m; auto it = m.find(n); return it != m.end() ? it->second : (m[n] = irOf(n)); }
static St verb(const St &x, const string &place, F wet, F dry = 1) { const St &h = IR(place); St o; conv2(x.l, x.r, h.l, h.r, o.l, o.r); o.gain(wet); for (size_t i = 0; i < x.n(); i++) { o.l[i] += x.l[i] * dry; o.r[i] += x.r[i] * dry; } return o; }

// ───────────── noise and plain tones
static Buf nz(F dur, Fn env, Fn fc, F q, int mode = 1) { Buf o(N(dur)); SVF f; F e = 0, c = 0; for (size_t i = 0; i < o.size(); i++) { F t = i / (F)SR; if (i % 8 == 0) { e = env(t); c = fc(t); } f.t(wn(), c, q); o[i] = (mode == 0 ? f.lp : mode == 1 ? f.bp : f.hp) * e; } return o; }
static Buf tone(F dur, Fn env, Fn fr, F h2 = 0, F h3 = 0) { Buf o(N(dur)); double p = 0; F e = 0, f = 0; for (size_t i = 0; i < o.size(); i++) { F t = i / (F)SR; if (i % 8 == 0) { e = env(t); f = fr(t); } p += f / SR; F a = TAU * (F)fmod(p, 1.0); o[i] = (sinf(a) + h2 * sinf(2 * a) + h3 * sinf(3 * a)) * e; } return o; }
static Buf pink(F dur) { Buf o(N(dur)); F b0 = 0, b1 = 0, b2 = 0; for (auto &x : o) { F w = wn(); b0 = .99765f * b0 + w * .0990460f; b1 = .963f * b1 + w * .2965164f; b2 = .57f * b2 + w * 1.0526913f; x = (b0 + b1 + b2 + w * .1848f) * .22f; } return o; }
static void sat(Buf &b, F g) { for (auto &x : b) x = tanhf(x * g); }
static void sat(St &s, F g) { sat(s.l, g); sat(s.r, g); }
// hard drive at four times the rate, so what it adds stays in tune with itself
static Buf drive(const Buf &x, F g, F bias = 0) {
  int n = pow2(x.size() + 64); vector<C> a(n * 4); for (size_t i = 0; i < x.size(); i++) a[i] = x[i]; const FFT &f = FFT::of(n), &f4 = FFT::of(n * 4); vector<C> s(a.begin(), a.begin() + n); f.run(s.data(), 0); fill(a.begin(), a.end(), C(0)); for (int i = 0; i < n / 2; i++) a[i] = s[i] * 4.f; for (int i = 1; i < n / 2; i++) a[n * 4 - i] = s[n - i] * 4.f;
  f4.run(a.data(), 1); F b0 = tanhf(bias); for (auto &c : a) c = C(tanhf(c.real() * g + bias) - b0, 0); f4.run(a.data(), 0); for (int i = 0; i < n / 2; i++) s[i] = a[i] * .25f; s[n / 2] = 0; for (int i = 1; i < n / 2; i++) s[n - i] = a[n * 4 - i] * .25f; f.run(s.data(), 1); Buf o(x.size()); for (size_t i = 0; i < o.size(); i++) o[i] = s[i].real(); return o;
}

// ───────────── struck things: a bank of decaying modes, driven by whatever touches them
struct Mode { F f, d, a; }; // Hz, seconds to fall 60 dB, strength
typedef vector<Mode> Modes;
static Buf bank(const Buf &x, const Modes &m, F dur) {
  size_t n = N(dur), k = m.size(), pad = (k + 7) & ~7; Buf o(n); alignas(32) vector<F> c(pad), r(pad), g(pad), y1(pad), y2(pad);
  for (size_t i = 0; i < k; i++) { F f = min(m[i].f, SR * .46f), w = TAU * f / SR, q = expf(-6.91f / (m[i].d * SR)); c[i] = 2 * q * cosf(w); r[i] = -q * q; g[i] = m[i].f > SR * .46f ? 0 : m[i].a * sinf(w); }
  F *C_ = c.data(), *R_ = r.data(), *G_ = g.data(), *A = y1.data(), *B = y2.data();
  for (size_t i = 0; i < n; i++) { F in = i < x.size() ? x[i] : 0, s = 0; for (size_t j = 0; j < pad; j++) { F y = C_[j] * A[j] + R_[j] * B[j] + G_[j] * in; B[j] = A[j]; A[j] = y; s += y; } o[i] = s; if ((i & 1023) == 0) for (size_t j = 0; j < pad; j++) if (fabsf(A[j]) < 1e-15f) A[j] = B[j] = 0; }
  return o;
}
// a blow: hard things touch for a moment, soft things linger and so sound dull. Contact in seconds; rough adds grit
static Buf blow(F contact, F rough = 0) { size_t n = max<size_t>(2, N(contact)); Buf b(n); F s = 0; for (size_t i = 0; i < n; i++) { b[i] = sinf(3.14159f * (i + .5f) / n) * (1 + rough * wn()); s += b[i]; } for (auto &x : b) x /= max(s, .5f); return b; }
static Modes pairup(const Modes &m, F split) { Modes o; for (auto &k : m) { F s = split * rr(.4f, 1.6f); o.push_back({k.f * (1 + s), k.d, k.a * .55f}); o.push_back({k.f * (1 - s), k.d * rr(.85f, 1.1f), k.a * .5f}); } return o; } // nothing cast is perfectly round, so partials come in close pairs and beat
static Modes bellM(F f, F d, F bright = 1) {
  static const F R[] = {.5f, 1, 1.19f, 1.5f, 2, 2.51f, 2.66f, 3.01f, 3.34f, 4.17f, 5.43f, 6.79f, 8.21f, 9.7f, 11.2f}, D[] = {1.7f, 1.1f, .85f, .5f, .62f, .36f, .33f, .27f, .24f, .17f, .12f, .085f, .06f, .045f, .035f}, G[] = {.30f, .36f, .5f, .2f, 1, .36f, .3f, .78f, .25f, .62f, .46f, .34f, .25f, .18f, .12f};
  Modes m; for (int i = 0; i < 15; i++) m.push_back({f * R[i] * cents(rr(-6, 6)), d * D[i], G[i] * (i > 7 ? bright : 1)}); return m;
}
static Buf bell(F f, F d, F hard = .00035f, F split = .0009f, F bright = 1.5f) { Modes m = pairup(bellM(f, d, bright), split); Buf b = bank(blow(hard, .15f), m, min(d * 1.5f, 9.f)); addb(b, nz(.04f, dec(.025f, .0003f), K(f * 9), .8f), peak(b) * .25f); return b; }
// plates, sheets, anvils, hulls: modes crowd together upward
static Modes plateM(F f0, int n, F aspect, F d, F damp, F spread = 1) { Modes m; for (int i = 0; i < 40 && (int)m.size() < n * 3; i++) for (int j = 0; j < 40; j++) if (i + j > 0) { F f = f0 * (i * i * aspect + j * j / aspect + .6f * i * j * .3f); if (f > 15000 || f < f0 * .3f) continue; m.push_back({f * (1 + spread * rr(-.03f, .03f)), d / (1 + powf(f / damp, 1.1f)), rr(.25f, 1) / sqrtf(1 + f / (f0 * 9))}); } sort(m.begin(), m.end(), [](const Mode &a, const Mode &b) { return a.f < b.f; }); while ((int)m.size() > n) m.erase(m.begin() + 1 + ri(m.size() - 1)); return m; }
// big gongs and sheets: the blow falls into the low modes and then climbs into the high ones
static Buf gong(F f0, F dur, F bloom, int n = 120, F top = 9000) { Buf o(N(dur)); for (int i = 0; i < n; i++) { F f = f0 * powf(top / f0, powf(i / (F)n, .8f)) * rr(.97f, 1.03f), d = dur * (.95f / (1 + f / 1800)), tau = bloom * powf(f / top, .7f) + .002f, a = rr(.3f, 1) / powf(f / f0, .42f), w = TAU * f / SR, ph = rr(0, TAU), dc = expf(-6.91f / (d * SR)), e = a; C z = polar(1.f, ph), q = polar(1.f, w); F up = 0, uk = 1 - expf(-1 / (tau * SR)); for (size_t k = 0; k < o.size() && e > 1e-5f; k++) { up += (1 - up) * uk; o[k] += z.imag() * e * up; e *= dc; z *= q; if ((k & 511) == 0) z /= abs(z); } } return o; }
// drum: the skin tightens when it is hit, so the note falls as it dies
static Buf drum(F f, F d, F slap, F glide = .5f, F body = .5f) {
  static const F R[] = {1, 1.593f, 2.136f, 2.296f, 2.653f, 2.918f, 3.156f, 3.5f, 3.6f, 4.06f}, G[] = {1, .5f, .32f, .3f, .2f, .16f, .14f, .1f, .09f, .07f}; Buf o(N(d * 1.25f)); F dt = rr(.985f, 1.015f);
  for (int i = 0; i < 10; i++) { double p = rr(0, 1); F fi = f * dt * (i ? R[i] * rr(.97f, 1.03f) : 1), dd = d / (1 + i * .75f), a = G[i] * (i ? slap * 1.4f + .25f : 1); for (size_t k = 0; k < o.size(); k++) { F t = k / (F)SR, e = expf(-6.91f * t / dd); if (e < 1e-4f) break; p += fi * (1 + glide * expf(-t * 30)) / SR; o[k] += sinf(TAU * (F)fmod(p, 1.0)) * e * a * ss(0, .0012f, t); } }
  addb(o, nz(.09f, dec(.05f, .0005f), K(f * 14 + 500), .7f), slap * .9f); addb(o, nz(.02f, dec(.012f, .0002f), K(4200), .7f), slap * .6f); addb(o, nz(d * .6f, dec(d * .4f, .003f), K(f * 2.6f), 2.2f), body); sat(o, 1.2f); return o;
}
static Buf glass(F f, F d, F soft = .0016f) { return bank(blow(soft), pairup({{f, d, .8f}, {f * 2.76f, d * .5f, .22f}, {f * 5.4f, d * .24f, .1f}, {f * 8.93f, d * .11f, .05f}}, .0007f), d * 1.2f); }
// small objects by what they are made of; s = size (1 = a fist)
static Modes matter(const string &w, F s) {
  Modes m; auto put = [&](int n, F f0, F f1, F d0, F d1, F tilt) { for (int i = 0; i < n; i++) { F f = lr(f0, f1) / s; m.push_back({f, mixf(d0, d1, clampf(log(f * s / f0) / log(f1 / f0), 0, 1)) * sqrtf(s) * rr(.7f, 1.3f), rr(.3f, 1) * powf(f * s / f0, -tilt)}); } };
  if (w == "stone") put(14, 420, 6500, .05f, .012f, .35f); else if (w == "wood") put(14, 190, 3600, .11f, .016f, .55f); else if (w == "hollow") put(14, 95, 2200, .24f, .03f, .6f); else if (w == "iron") put(18, 520, 8800, .42f, .09f, .18f); else if (w == "brass") put(16, 640, 9000, .9f, .16f, .3f); else if (w == "shell") put(14, 1500, 9500, .045f, .012f, .1f); else if (w == "bone") put(14, 480, 5200, .085f, .014f, .32f); else if (w == "glass") put(14, 1800, 11000, .35f, .05f, .2f); else if (w == "slag") put(16, 700, 7600, .12f, .03f, .2f); else put(12, 90, 900, .07f, .02f, .7f); // flesh
  return m;
}
static Buf knock(const string &w, F s, F hard = .0008f, F dur = .5f) { return bank(blow(hard, .4f), matter(w, s), dur); }
// many small knocks: gravel, chain, shells, harness. dens says how busy over 0..1
static Buf rattle(const string &w, F dur, int n, F s0, F s1, Fn dens, F hard = .0005f) { Buf o; for (int i = 0; i < n; i++) { F t = 0; for (int k = 0; k < 30; k++) { t = rn(); if (rn() < dens(t)) break; } addb(o, knock(w, lr(s0, s1), hard * rr(.6f, 1.8f), .3f), powf(rn(), 1.6f) * .9f + .1f, t * dur); } return o; }
static Buf grains(F dur, int n, F f0, F f1, F q, Fn dens, F d0 = .004f, F d1 = .02f) { Buf o(N(dur + .1f)); for (int i = 0; i < n; i++) { F t = 0; for (int k = 0; k < 20; k++) { t = rn(); if (rn() < dens(t)) break; } F f = lr(f0, f1), d = rr(d0, d1); addb(o, nz(d * 3, dec(d * 2, .0004f), K(f), q), rr(.2f, 1), t * dur); } return o; }

// ───────────── things under strain: stick, slip, stick. rate = slips a second over time, chaos = how uneven
static Buf slip(F dur, Fn rate, Fn force, F chaos, F bite = .0006f) { Buf o(N(dur)); F t = 0, m = 1; while (t < dur) { F r = max(1.f, rate(t)), a = force(t); m = mixf(m, exp(gs() * chaos), .6f); if (a > 0) { Buf b = blow(bite * rr(.6f, 1.6f), .5f); size_t k = N(t); F g = a * rr(.55f, 1.1f) * (rn() < .5f ? 1 : -.7f); for (size_t i = 0; i < b.size() && k + i < o.size(); i++) o[k + i] += b[i] * g; } t += m / r; } return o; }
static Buf creak(F dur, F size, Fn rate, Fn force, F chaos = .10f) { Modes m = matter("wood", size); for (auto &k : m) k.a *= .6f; for (int i = 0; i < 9; i++) m.push_back({lr(210, 2600) / sqrtf(size), rr(.025f, .10f), rr(.7f, 1.6f)}); Buf x = slip(dur, rate, force, chaos, .00035f), o = bank(x, m, dur + .3f); addb(o, x, .7f); hpf(o, 150 / sqrtf(size)); return o; }
static Buf rope(F dur, Fn rate, Fn force) { Modes m; for (int i = 0; i < 14; i++) m.push_back({lr(260, 3800), rr(.012f, .04f), rr(.3f, 1)}); Buf x = slip(dur, rate, force, .45f, .0004f), o = bank(x, m, dur + .15f); hpf(o, 240); return o; }

// ───────────── plucked string
static Buf pluck(F f, F dur, F bright = .5f, F pos = .18f, F damp = 0) {
  size_t n = N(dur); F per = SR / f - .5f; int L = (int)per; F fr = per - L; Buf d(L + 2), o(n); OP a; for (int i = 0; i < L; i++) d[i] = a.lp(wn(), 1200 + 9000 * bright); int c = max(1, (int)(pos * L)); Buf e(L); for (int i = 0; i < L; i++) e[i] = d[i] - (i >= c ? d[i - c] : d[i - c + L]); for (int i = 0; i < L; i++) d[i] = e[i];
  F z = 0, x1 = 0, y1 = 0, lo = expf(-6.91f / (max(.05f, dur * (1 - damp)) * f)), k = (1 - fr) / (1 + fr); int p = 0; for (size_t i = 0; i < n; i++) { F x = d[p]; z = (x + z * (1 - bright * .8f - .1f) * .9f) / (1 + (1 - bright * .8f - .1f) * .9f) * lo; F y = k * z + x1 - k * y1; x1 = z; y1 = y; d[p] = y; p = (p + 1) % L; o[i] = x; } return o;
}

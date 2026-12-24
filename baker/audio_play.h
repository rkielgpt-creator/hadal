// HADAL sound kit, second half: things that are played, sung, poured and worn. Then finishing and output.
#pragma once
#include "audio.h"

// ───────────── written music.  "mf d4/2 ~a3/1 g3/1! r/2 d4/1=sol"   note / beats, ~ joined to the last, ! accent, =word, dynamics pp..ff
struct Note { F t, d, m, v; bool slur, acc; string w; };
typedef vector<Note> Line;
static Line score(const string &s, F bpm, F at = 0) {
  Line o; F b = 60 / bpm, t = at, v = .5f; size_t i = 0; auto dyn = [](const string &w) { return w == "pp" ? .18f : w == "p" ? .32f : w == "mp" ? .44f : w == "mf" ? .56f : w == "f" ? .74f : w == "ff" ? .95f : -1.f; };
  while (i < s.size()) {
    while (i < s.size() && (s[i] == ' ' || s[i] == '|' || s[i] == '\n')) i++; size_t j = i; while (j < s.size() && s[j] != ' ' && s[j] != '|' && s[j] != '\n') j++; if (j == i) break; string k = s.substr(i, j - i); i = j; if (dyn(k) >= 0) { v = dyn(k); continue; }
    Note n{t, 0, 0, v, false, false, ""}; if (k[0] == '~') { n.slur = true; k = k.substr(1); } size_t e = k.find('='); if (e != string::npos) { n.w = k.substr(e + 1); k = k.substr(0, e); } if (k.back() == '!') { n.acc = true; k.pop_back(); } size_t sl = k.find('/'); F len = sl == string::npos ? 1 : atof(k.c_str() + sl + 1); if (sl != string::npos) k = k.substr(0, sl); n.d = len * b;
    if (k[0] != 'r') { static const int P[] = {9, 11, 0, 2, 4, 5, 7}; int p = P[k[0] - 'a']; size_t q = 1; if (k.size() > 2 && k[q] == '#') { p++; q++; } else if (k.size() > 2 && k[q] == 'b') { p--; q++; } n.m = 12 * (atoi(k.c_str() + q) + 1) + p; if (n.acc) n.v = min(1.f, n.v * 1.3f); o.push_back(n); } t += len * b;
  }
  return o;
}
static F endOf(const Line &l) { F e = 0; for (auto &n : l) e = max(e, n.t + n.d); return e; }
static Line up(Line l, F semis, F dt = 0, F dv = 1) { for (auto &n : l) { n.m += semis; n.t += dt; n.v *= dv; } return l; }
static Line late(Line l, F dt) { for (auto &n : l) n.t += dt; return l; }
static Line join(Line a, const Line &b) { a.insert(a.end(), b.begin(), b.end()); return a; }
static Line held(F m, F t, F d, F v, const string &w = "") { return {Note{t, d, m, v, false, false, w}}; }

// nobody needs simulating before they play: start half a second ahead of the first note, and pad
static F startOf(const Line &l) { return l.empty() || l[0].t < .9f ? 0 : floorf((l[0].t - .5f) * SR / CT) * CT / SR; }
static Buf padded(const Buf &x, F t0) { if (t0 <= 0) return x; Buf o((size_t)roundf(t0 * SR) + x.size()); copy(x.begin(), x.end(), o.end() - x.size()); return o; }

// pitch of a line over time, sliding between joined notes, with a little human wander
struct Pitch {
  vector<F> f; // semitones, one per control step
  Pitch(const Line &l, F dur, F glide, F vib, F vrate, F wander, F vdelay = .25f, F scoop = 0) {
    size_t n = N(dur) / CT + 2; f.resize(n); Drift d(.7f), d2(4), dv(1.3f), da(.6f); double vp = rr(0, 1); size_t k = 0; F cur = l.empty() ? 60 : l[0].m - scoop, off = gs() * wander * .5f, tc = glide * .33f;
    for (size_t i = 0; i < n; i++) { F t = i * CT / (F)SR; while (k + 1 < l.size() && t >= l[k + 1].t - (l[k + 1].slur ? glide * .5f : .004f)) { k++; off = gs() * wander * .5f; tc = max(.004f, l[k].slur ? glide * .33f : min(glide * .33f, .011f)); if (l[k].t - (l[k - 1].t + l[k - 1].d) > .06f) cur = l[k].m - scoop; } F tm = l.empty() ? 60 : l[k].m, in = l.empty() ? 0 : t - l[k].t; cur += (tm - cur) * (1 - expf(-(F)CT / SR / tc)); vp += (vrate * (1 + .07f * dv.t())) * CT / SR; F vd = vib * ss(vdelay * .5f, vdelay + .35f, in) * (1 + .3f * da.t()); f[i] = cur + off + vd * sinf(TAU * (F)fmod(vp, 1.0)) + (d.t() * .6f + d2.t() * .25f) * wander; }
  }
  F hz(size_t i) const { return m2f(f[min(i, f.size() - 1)]); }
};

// ───────────── bowed strings: two waves on a string and a bow that grips, slides and grips again
struct Bow { F vib = .16f, vrate = 5.3f, press = .55f, pos = .125f, bite = .5f, glide = .07f, tune = .05f, air = .5f, rel = .16f; int kind = 2; }; // kind: 0 violin 1 viola 2 cello 3 bass 4 viol
static const Buf &bodyOf(int kind, int who) {
  static map<int, Buf> m; int key = kind * 16 + who; auto it = m.find(key); if (it != m.end()) return it->second; uint32_t keep = rs; seed("body" + to_string(key)); Buf h(N(.09f)); static const F A0[] = {272, 222, 98, 60, 132}, W1[] = {440, 350, 185, 104, 232}, HL[] = {2500, 1900, 1450, 900, 1900}, TOP[] = {5200, 4300, 3300, 2300, 4600}; struct M { F f, q, a; }; vector<M> v = {{A0[kind], 16, .75f}, {W1[kind], 24, 1}, {W1[kind] * 1.22f, 26, .9f}, {W1[kind] * 1.62f, 24, .55f}};
  for (int i = 0; i < 46; i++) { F f = W1[kind] * powf(TOP[kind] * 1.7f / W1[kind], (i + rn()) / 46) * 1.3f; F hill = expf(-powf(log2(f / HL[kind]) / .55f, 2)), fall = 1 / (1 + powf(f / TOP[kind], 4)); v.push_back({f, rr(20, 46), (.30f + .75f * hill) * fall * rr(.35f, 1.2f)}); }
  for (auto &k : v) { F f = k.f * cents(rr(-60, 60)), w = TAU * f / SR, tau = k.q / (3.14159f * f), ph = rr(-.6f, .6f), s = rn() < .5f ? -1 : 1; for (size_t i = 0; i < h.size(); i++) h[i] += s * k.a * sinf(w * i + ph) * expf(-(F)i / SR / tau) * w * 1.6f; } h[0] += .22f; F e = 0; for (F x : h) e += x * x; for (auto &x : h) x /= sqrtf(e); rs = keep; return m[key] = h;
}
static Buf stringOnly(const Line &l, F tail, const Bow &o) {
  F dur = endOf(l) + tail; const int OS = 2; size_t n = N(dur) * OS; Pitch P(l, dur, o.glide, o.vib, o.vrate, o.tune, .22f); const F sr = SR * OS; int M = 1; while (M < sr / 25) M <<= 1; Buf nk(M), br(M), out(n); int w = 0; F lpz = 0, pole = .72f, y1 = 0; Drift dp(2.2f), dvv(5); F vel = 0, frc = 0, dir = 1; size_t k = 0; bool on = false; OP nl;
  auto rd = [&](Buf &d, F del) { F p = w - del; while (p < 0) p += M; int i = (int)p; F t = p - i; F a = d[(i - 1 + M) & (M - 1)], b = d[i & (M - 1)], c = d[(i + 1) & (M - 1)], e = d[(i + 2) & (M - 1)]; F c1 = c - a * (1.f / 3) - .5f * b - e * (1.f / 6), c2 = .5f * (a + c) - b, c3 = (e - a) * (1.f / 6) + .5f * (b - c); return ((c3 * t + c2) * t + c1) * t + b; };
  F vt = 0, ft = 0, f0 = 100, wob = 0, hold = 0;
  for (size_t i = 0; i < n; i++) {
    if (i % (CT * OS) == 0) { size_t c = i / (CT * OS); F t = c * CT / (F)SR; f0 = P.hz(c); while (k + 1 < l.size() && t >= l[k + 1].t) { k++; if (!l[k].slur) { dir = -dir; hold = l[k].acc ? .012f : 0; } } const Note &q = l.empty() ? Note{0, 0, 60, 0, false, false, ""} : l[k]; F in = t - q.t, left = q.t + q.d - t; bool nx = k + 1 < l.size() && l[k + 1].slur && l[k + 1].t - (q.t + q.d) < .02f; on = in >= 0 && (left > 0 || nx); F at = mixf(.11f, .018f, clampf(o.bite + (q.acc ? .35f : 0), 0, 1)), swell = .86f + .14f * sinf(3.14159f * clampf(in / max(.05f, q.d), 0, 1)); F e = on ? (q.slur ? 1 : ss(0, at, in - hold)) * (nx ? 1 : ss(0, min(.09f, q.d * .25f), left) * .9f + .1f) : 0; wob = 1 + .05f * dvv.t(); vt = (.035f + .19f * q.v) * e * dir * swell * wob; ft = on ? clampf(o.press * (.75f + .4f * q.v) * (1 + .08f * dp.t()) + (in < .05f ? .16f * o.bite : 0), .08f, 1) : ft * .8f; }
    vel += (vt - vel) * .004f; frc += (ft - frc) * .004f; F wd = TAU * f0 / sr, pd = atan2f(pole * sinf(wd), 1 - pole * cosf(wd)) / wd, D = sr / f0 - pd, bD = max(2.5f, D * o.pos), nD = max(3.f, D - bD);
    F fromB = rd(br, bD), fromN = rd(nk, nD); lpz = (1 - pole) * fromB + pole * lpz; F rb = -.965f * lpz, rn_ = -(on ? .995f : .985f) * fromN; F sv = rb + rn_, dv = vel - sv + nl.lp(wn(), 5000) * o.air * .010f * fabsf(vel) * 10; F nv = 0; if (frc > .03f) { F slope = 5.f - 4.f * min(frc, .98f), s = fabsf(dv * slope) + .75f; s *= s; s = 1 / (s * s); nv = dv * clampf(s, .01f, .98f); }
    nk[w] = rb + nv; br[w] = rn_ + nv; w = (w + 1) & (M - 1); out[i] = fromB;
  }
  // back to the normal rate
  Buf r(n / OS); Bq a = Bq::lp(9500, .54f), b = Bq::lp(9500, 1.3f); for (size_t i = 0; i < n; i++) { F x = b.t(a.t(out[i])); if (i % OS == 0) { y1 += (x - y1) * .004f; r[i / OS] = x - y1; } } return r;
}
static Buf bowed(const Line &l, const Bow &o, int who = 0, F tail = .5f) { F t0 = startOf(l); Buf x = stringOnly(late(l, -t0), tail, o); Buf y = conv(x, bodyOf(o.kind, who % 4)); y.resize(x.size()); hpf(y, 30); return padded(y, t0); }
// several players, each a slightly different person
static St section(const Line &l, int n, Bow o, F width = .6f, F mid = 0, F loose = 1) { St s; for (int i = 0; i < n; i++) { Bow b = o; b.vib *= rr(.6f, 1.3f); b.vrate *= rr(.9f, 1.1f); b.press *= rr(.88f, 1.1f); b.pos *= rr(.85f, 1.15f); b.tune = o.tune * loose + .02f; Line q = l; F lag = fabsf(gs()) * .012f * loose; for (auto &k : q) { k.t += lag + gs() * .006f * loose; k.v *= rr(.88f, 1.08f); } if (q.size() && q[0].t < 0) q[0].t = 0; s.put(bowed(q, b, i), 1 / sqrtf(n), .004f, clampf(mid + (n > 1 ? (i / (F)(n - 1) * 2 - 1) * width : 0), -1, 1)); } return s; }

// ───────────── a tone built harmonic by harmonic. spec fills strength and phase of each harmonic, every 64 samples
typedef function<void(size_t step, F f0, int h, C *a)> Spec;
static Buf harmonics(F dur, function<F(size_t)> hz, const Spec &spec, F top = 12000, int most = 96, double *phOut = nullptr) {
  size_t n = N(dur), steps = n / CT + 1; Buf o(steps * CT); int H = (most + 7) & ~7; alignas(32) vector<F> s(H), c(H), sr(H), cr(H), ar(H), ai(H), dr(H), di(H); vector<C> a(H), z(H); double ph = rr(0, 1); int live = 0;
  for (size_t k = 0; k < steps; k++) {
    F f = hz(k); int h = max(1, min(H, (int)(top / f))); fill(a.begin(), a.end(), C(0)); spec(k, f, h, a.data()); int h2 = (max(h, live) + 7) & ~7; h2 = min(h2, H); live = h; double dp = f / SR;
    for (int i = 0; i < h2; i++) { double p = fmod((i + 1) * ph, 1.0) * 2 * M_PI, q = (i + 1) * dp * 2 * M_PI; s[i] = sin(p); c[i] = cos(p); sr[i] = sin(q); cr[i] = cos(q); dr[i] = (a[i].real() - z[i].real()) / CT; di[i] = (a[i].imag() - z[i].imag()) / CT; ar[i] = z[i].real(); ai[i] = z[i].imag(); z[i] = a[i]; }
    F *S = s.data(), *Q = c.data(), *SR_ = sr.data(), *CR = cr.data(), *A = ar.data(), *I = ai.data(), *DA = dr.data(), *DI = di.data();
    for (int j = 0; j < CT; j++) { F y = 0; for (int i = 0; i < h2; i++) { y += S[i] * A[i] + Q[i] * I[i]; F t = S[i] * CR[i] + Q[i] * SR_[i]; Q[i] = Q[i] * CR[i] - S[i] * SR_[i]; S[i] = t; A[i] += DA[i]; I[i] += DI[i]; } o[k * CT + j] = y; } ph = fmod(ph + dp * CT, 1.0);
  }
  o.resize(n); return o;
}

// ───────────── voices. A throat (source), a mouth (five resonances), breath, and consonants
struct Mouth { F f[5], b[5], av, ah, af, fc, fq, z; }; // resonances and widths; voice, breath, hiss (centre, width); z = nose
static Mouth mouthOf(char c, int type) { // 0 soprano 1 alto 2 tenor 3 bass
  static const F A[4][5] = {{800, 1150, 2900, 3900, 4950}, {760, 1150, 2800, 3500, 4950}, {650, 1080, 2650, 2900, 3250}, {600, 1040, 2250, 2450, 2750}}, E[4][5] = {{400, 2000, 2800, 3600, 4950}, {400, 1700, 2700, 3300, 4950}, {400, 1700, 2600, 3200, 3580}, {400, 1620, 2400, 2800, 3100}}, I[4][5] = {{290, 2140, 2950, 3900, 4950}, {330, 1950, 2700, 3700, 4950}, {290, 1870, 2800, 3250, 3540}, {250, 1750, 2600, 3050, 3340}}, O[4][5] = {{450, 800, 2830, 3800, 4950}, {450, 800, 2830, 3500, 4950}, {400, 800, 2600, 2800, 3000}, {400, 750, 2400, 2600, 2900}}, U[4][5] = {{325, 700, 2700, 3800, 4950}, {325, 700, 2530, 3500, 4950}, {350, 600, 2700, 2900, 3300}, {350, 600, 2400, 2675, 2950}};
  static const F BW[5] = {80, 95, 125, 150, 200}; Mouth m; const F(*T)[5] = A; m.av = 1; m.ah = 1; m.af = 0; m.fc = 5000; m.fq = 1; m.z = 0; F k[5] = {1, 1, 1, 1, 1};
  switch (c) { case 'a': T = A; break; case 'e': T = E; break; case 'i': T = I; break; case 'o': T = O; break; case 'u': T = U; break; case '@': T = A; k[0] = .72f; k[1] = 1.12f; break;
    case 'm': T = U; k[0] = .8f; k[1] = 1.45f; m.av = .5f; m.z = 1; break; case 'n': T = U; k[0] = .8f; k[1] = 2.2f; m.av = .5f; m.z = .9f; break; case 'g': T = U; k[1] = 1.6f; m.av = .12f; m.af = .25f; m.fc = 1700; m.fq = 1.6f; break; case 'd': T = I; k[1] = .85f; m.av = .12f; m.af = .3f; m.fc = 3800; m.fq = 1; break; case 'b': T = U; m.av = .1f; m.af = .2f; m.fc = 700; m.fq = .8f; break;
    case 'l': T = U; k[1] = 1.7f; m.av = .7f; break; case 'r': T = U; k[1] = 1.9f; k[2] = .62f; m.av = .62f; break; case 'w': T = U; k[0] = .9f; m.av = .6f; break; case 'y': T = I; m.av = .7f; break; case 'v': T = U; k[1] = 1.7f; m.av = .5f; m.af = .10f; m.fc = 4200; m.fq = .7f; break; case 'z': T = I; k[1] = .8f; m.av = .4f; m.af = .3f; m.fc = 5600; m.fq = 1.4f; break;
    case 's': T = I; k[1] = .8f; m.av = 0; m.ah = 0; m.af = .5f; m.fc = 5900; m.fq = 1.5f; break; case 'x': T = I; m.av = 0; m.ah = 0; m.af = .6f; m.fc = 2900; m.fq = 1.5f; break; case 'f': T = U; m.av = 0; m.ah = 0; m.af = .2f; m.fc = 5000; m.fq = .5f; break; case 'h': T = A; m.av = .1f; m.ah = 5; break;
    case 't': T = I; m.av = 0; m.ah = 0; m.af = .6f; m.fc = 4300; m.fq = 1; break; case 'k': T = E; m.av = 0; m.ah = 0; m.af = .6f; m.fc = 1900; m.fq = 1.5f; break; case 'p': T = U; m.av = 0; m.ah = 0; m.af = .4f; m.fc = 900; m.fq = .7f; break; default: m.av = 0; m.ah = 0; T = A; }
  for (int i = 0; i < 5; i++) { m.f[i] = T[type][i] * k[i]; m.b[i] = BW[i] * (m.z > 0 ? 1.8f : 1); } return m;
}
static bool isVowel(char c) { return strchr("aeiou@", c) && c; }
struct Vox { int type = 0; F size = 1, vib = .22f, vrate = 5.5f, effort = .5f, breath = .07f, glide = .09f, tune = .06f, scoop = 0, soft = .5f, rough = 0; string vow = "a"; Fn bend = nullptr; }; // size > 1 is a smaller mouth
struct Step { F t; Mouth m; F tau; };
// the mouth over time, from words under notes
static vector<Step> mouths(const Line &l, const Vox &o) {
  vector<Step> v; char last = o.vow[0]; static const string stops = "tkpdgb"; for (size_t i = 0; i < l.size(); i++) { const Note &n = l[i]; string w = n.w.empty() ? (i == 0 || !n.slur ? string(1, o.vow[i % o.vow.size()]) : "") : n.w; if (w.empty()) continue; size_t p = 0; while (p < w.size() && !isVowel(w[p])) p++; F lead = 0; for (size_t j = 0; j < p; j++) lead += stops.find(w[j]) != string::npos ? .055f : .075f; F t = max(0.f, n.t - lead * .7f); for (size_t j = 0; j < p; j++) { bool s = stops.find(w[j]) != string::npos; Mouth q = mouthOf(w[j], o.type); if (s) { Mouth c = q; c.av *= .4f; c.af = 0; c.ah = 0; v.push_back({t, c, .008f}); v.push_back({t + .035f, q, .003f}); t += .055f; } else { v.push_back({t, q, .016f}); t += .075f; } }
    size_t e = p; while (e < w.size() && isVowel(w[e])) e++; int nv = max<int>(1, e - p); for (int j = 0; j < nv; j++) { char c = p < w.size() && isVowel(w[p + j]) ? w[p + j] : last; v.push_back({j == 0 ? t : n.t + n.d * (j / (F)nv), mouthOf(c, o.type), j == 0 ? .022f : .07f}); last = c; } F tail = .07f * (w.size() - e), at = n.t + n.d - tail; for (size_t j = e; j < w.size(); j++) { v.push_back({max(t, at), mouthOf(w[j], o.type), .02f}); at += .07f; } }
  if (v.empty()) v.push_back({0, mouthOf(o.vow[0], o.type), .02f}); return v;
}
static Buf sing_(const Line &l, const Vox &o, F tail, Fn loudness, Fn rough) {
  F dur = endOf(l) + tail; size_t steps = N(dur) / CT + 2; Pitch P(l, dur, o.glide, o.vib, o.vrate, o.tune, .3f, o.scoop); if (o.bend) for (size_t i = 0; i < P.f.size(); i++) P.f[i] += o.bend(i * CT / (F)SR); vector<Step> ms = mouths(l, o); vector<Mouth> M(steps); vector<F> G(steps), V(steps); Drift sh(6), ef(.8f); Mouth cur = ms[0].m; size_t q = 0, k = 0; F g = 0, dt = CT / (F)SR, wide = rr(.96f, 1.04f) * o.size;
  for (size_t i = 0; i < steps; i++) {
    F t = i * dt; while (q + 1 < ms.size() && t >= ms[q + 1].t) q++; F a = 1 - expf(-dt / ms[q].tau); const Mouth &m = ms[q].m; for (int j = 0; j < 5; j++) { cur.f[j] += (m.f[j] - cur.f[j]) * a; cur.b[j] += (m.b[j] - cur.b[j]) * a; } cur.av += (m.av - cur.av) * a; cur.ah += (m.ah - cur.ah) * a; cur.af += (m.af - cur.af) * a; cur.z += (m.z - cur.z) * a; cur.fc = m.fc; cur.fq = m.fq; M[i] = cur;
    while (k + 1 < l.size() && t >= l[k + 1].t) k++; F tg = 0; if (!l.empty()) { const Note &n = l[k]; F in = t - n.t, left = n.t + n.d - t; bool nx = k + 1 < l.size() && l[k + 1].t - (n.t + n.d) < .03f; F lead = in < 0 ? ss(-.1f, 0, in) : 1; tg = n.v * lead * (nx ? 1 : ss(-.03f, .12f + .18f * o.soft, left)) * (.84f + .16f * sinf(3.14159f * clampf(in / max(.1f, n.d), 0, 1))); } F tc = tg > g ? mixf(.018f, .10f, o.soft) : .05f; g += (tg - g) * (1 - expf(-dt / tc)); F u = g * (1 + .035f * sh.t()); if (loudness) u *= loudness(t); G[i] = max(0.f, u); V[i] = clampf(o.effort * (.55f + .75f * G[i]) + .04f * ef.t(), .02f, 1.3f);
  }
  vector<F> phase(steps); Buf y = harmonics(dur, [&](size_t i) { return P.hz(i); }, [&](size_t i, F f0, int H, C *a) { const Mouth &m = M[min(i, steps - 1)]; F g = G[min(i, steps - 1)] * m.av, e = V[min(i, steps - 1)]; if (g < 1e-5f) return; F ft = 700 + 5200 * e * e, f1 = max(m.f[0] * wide, f0 * 1.04f); F lift = 1 + (1 - min(1.f, e)) * 1.2f, pw = 0; /* a singer leans back on the vowels that ring */ for (int h = 0; h < H; h++) { F f = f0 * (h + 1); C T(1, 0); for (int j = 0; j < 5; j++) { F fj = j ? m.f[j] * wide : f1, bj = m.b[j] * (1 + f0 / 900); T *= C(fj * fj, 0) / C(fj * fj - f * f, f * bj); } if (m.z > .01f) { F nzf = 850 * wide; F d = fabsf(f - nzf) / (nzf * .35f); T *= mixf(1, min(1.f, d) * (f > 1200 ? .35f : 1), m.z); } F src = (h == 0 ? lift : 1) / (h + 1) / sqrtf(1 + (f / ft) * (f / ft)) * (1 + (f / 5000) * (f / 5000) * .4f); a[h] = T * (src * g); pw += (T.real() * T.real() + T.imag() * T.imag()) * src * src; } F even = powf(pw + 1e-4f, -.30f) * 1.15f; for (int h = 0; h < H; h++) a[h] *= even; }, 10500, 80);
  // breath and hiss, let through by the same mouth, stronger while the throat is open
  size_t n = y.size(); SVF s1, s2, s3, fr; double ph = 0; Mouth m = M[0]; F ga = 0, gf = 0; for (size_t i = 0; i < n; i++) { size_t c = i / CT; if (i % CT == 0) { m = M[min(c, steps - 1)]; F e = V[min(c, steps - 1)]; ga = m.ah * G[min(c, steps - 1)] * o.breath * (1.3f - min(1.f, e)) * 1.6f; gf = m.af * G[min(c, steps - 1)] * .5f; } if (ga + gf < 1e-6f) continue; ph += P.hz(c) / SR; F w = wn(), z = 0; if (ga > 1e-6f) { F md = .55f + .45f * cosf(TAU * (F)fmod(ph, 1.0)); s1.t(w, m.f[0] * wide, 3); s2.t(w, m.f[1] * wide, 6); s3.t(w, m.f[2] * wide, 5); z += (s1.bp * .5f + s2.bp * .8f + s3.bp * .7f + w * .06f) * ga * md; } if (gf > 1e-6f) { fr.t(w, m.fc, m.fq); z += fr.bp * gf; } y[i] += z; }
  if (rough || o.rough > 0) { double p = 0, p2 = rn(); Drift dr(9), dg(3); F r = o.rough, gk = 30; for (size_t i = 0; i < n; i++) { size_t c = i / CT; if (i % CT == 0) { if (rough) r = rough(i / (F)SR); r = clampf(r * (1 + .3f * dr.t()), 0, 1.1f); gk = 26 + 7 * dg.t(); } p += P.hz(c) * .5f / SR; p2 += gk / SR; F a = .5f + .5f * cosf(TAU * (F)fmod(p, 1.0)), b = .5f + .5f * sinf(TAU * (F)fmod(p2, 1.0)); y[i] *= 1 - r * (.62f * a + .38f * b); } }
  return y;
}
static Buf sing(const Line &l, const Vox &o, F tail = .5f, Fn loudness = nullptr, Fn rough = nullptr) { F t0 = startOf(l); if (t0 <= 0) return sing_(l, o, tail, loudness, rough); Vox v = o; auto shift = [&](Fn f) -> Fn { return f ? Fn([=](F t) { return f(t + t0); }) : f; }; v.bend = shift(o.bend); return padded(sing_(late(l, -t0), v, tail, shift(loudness), shift(rough)), t0); }
static Buf inhale(F dur, F g = 1, F size = 1) { Buf o(N(dur)); SVF a, b, c; for (size_t i = 0; i < o.size(); i++) { F t = i / (F)SR, x = t / dur, w = wn(); a.t(w, (560 + 260 * x) * size, 2.5f); b.t(w, (1500 + 500 * x) * size, 4); c.t(w, (3000 + 600 * x) * size, 3); o[i] = (a.bp * .5f + b.bp + c.bp * .8f + w * .05f) * powf(ss(0, .75f, x), 1.4f) * (1 - ss(.82f, 1, x)) * g; } return o; }
static Buf exhale(F dur, F g = 1, F size = 1) { Buf o(N(dur)); SVF a, b, c; for (size_t i = 0; i < o.size(); i++) { F t = i / (F)SR, x = t / dur, w = wn(); a.t(w, (640 - 200 * x) * size, 2.2f); b.t(w, (1350 - 350 * x) * size, 3.5f); c.t(w, (2600 - 400 * x) * size, 2.5f); o[i] = (a.bp * .8f + b.bp + c.bp * .45f + w * .04f) * ss(0, .12f, x) * powf(1 - x, 1.3f) * g; } return o; }
// a choir is people: they breathe together, not quite together
static St choir(const Line &l, int n, Vox o, F width = .8f, F mid = 0, bool breathe = false) { St s; for (int i = 0; i < n; i++) { Vox v = o; v.size *= rr(.95f, 1.06f); v.vib *= rr(.4f, 1.4f); v.vrate *= rr(.88f, 1.12f); v.effort *= rr(.85f, 1.1f); v.glide *= rr(.7f, 1.3f); Line q = l; F lag = gs() * .016f + .02f; for (auto &k : q) { k.t = max(0.f, k.t + lag + gs() * .01f); k.v *= rr(.85f, 1.1f); } F pan = clampf(mid + (n > 1 ? (i / (F)(n - 1) * 2 - 1) * width : 0) + rr(-.08f, .08f), -1, 1); s.put(sing(q, v), 1 / sqrtf(n), 0, pan); if (breathe) for (size_t k = 0; k < q.size(); k++) { F gap = k ? q[k].t - (q[k - 1].t + q[k - 1].d) : q[k].t; if (gap > .3f || (k == 0 && q[k].t > .3f)) { F d = min(.7f, gap * .8f) * rr(.7f, 1); s.put(inhale(d, .10f * rr(.5f, 1.2f), v.size), 1 / sqrtf(n), max(0.f, q[k].t - d - rr(.02f, .08f)), pan); } } } return s; }

// ───────────── brass: louder means brighter, and the brightness arrives a moment after the note
struct Horn { F form = 420, bright = 1, att = .05f, glide = .05f, vib = 0, tune = .05f, air = .3f, growl = 0, rel = .12f; };
static Buf horn_(const Line &l, const Horn &o, F tail) {
  F dur = endOf(l) + tail, dt = CT / (F)SR; size_t steps = N(dur) / CT + 2; Pitch P(l, dur, o.glide, o.vib, 4.8f, o.tune, .4f, .35f); vector<F> G(steps), B(steps); size_t k = 0; F g = 0, b = 0; Drift w(5), w2(.8f);
  for (size_t i = 0; i < steps; i++) { F t = i * dt; while (k + 1 < l.size() && t >= l[k + 1].t) k++; F tg = 0; if (!l.empty()) { const Note &n = l[k]; F in = t - n.t, left = n.t + n.d - t; bool nx = k + 1 < l.size() && l[k + 1].slur; tg = in < 0 ? 0 : n.v * (nx ? 1 : ss(-.02f, o.rel, left)) * (n.acc ? 1 + .35f * expf(-in * 7) : .82f + .18f * sinf(3.14159f * clampf(in / max(.1f, n.d), 0, 1))); } g += (tg - g) * (1 - expf(-dt / (tg > g ? o.att * .5f : .05f))); b += (g - b) * (1 - expf(-dt / (o.att * .8f + .02f))); G[i] = g * (1 + .025f * w.t()); B[i] = b * (1 + .05f * w2.t()); }
  Buf y = harmonics(dur, [&](size_t i) { return P.hz(i); }, [&](size_t i, F f0, int H, C *a) { i = min(i, steps - 1); if (G[i] < 1e-5f) return; F d = clampf(B[i], 0, 1.2f) * o.bright, ro = 1.1f + 3.4f * (1 - ss(0, 1, d)); for (int h = 0; h < H; h++) { F f = f0 * (h + 1), lo = 1 / sqrtf(1 + powf(o.form * .55f / f, 3)), hi = powf(1 + powf(f / (o.form * (1.3f + 2.2f * d)), 2), -ro * .5f), bump = 1 + .8f * expf(-powf(log2f(f / o.form) / .5f, 2)); a[h] = polar(G[i] * lo * hi * bump * .5f, (F)(h * h) * .11f); } }, 11000, 90);
  SVF n1; for (size_t i = 0; i < y.size(); i++) { size_t c = min(steps - 1, i / CT); n1.t(wn(), o.form * 2.4f, .8f); y[i] += n1.bp * G[c] * o.air * .035f; if (o.growl > 0) y[i] *= 1 - o.growl * (.5f + .5f * sinf(TAU * 23 * i / SR)) * .6f; } return y;
}
static Buf horn(const Line &l, const Horn &o, F tail = .4f) { F t0 = startOf(l); return padded(horn_(late(l, -t0), o, tail), t0); }
static St horns(const Line &l, int n, Horn o, F width = .4f, F mid = 0) { St s; for (int i = 0; i < n; i++) { Horn h = o; h.form *= rr(.93f, 1.07f); h.bright *= rr(.9f, 1.08f); Line q = l; F lag = fabsf(gs()) * .010f; for (auto &k : q) { k.t += lag; k.v *= rr(.9f, 1.05f); } s.put(horn(q, h), 1 / sqrtf(n), 0, clampf(mid + (n > 1 ? (i / (F)(n - 1) * 2 - 1) * width : 0), -1, 1)); } return s; }

// ───────────── pipes and blown things
struct Pipe { F h[8] = {1, .5f, .3f, .16f, .1f, .06f, .04f, .02f}; F chiff = .4f, wind = .3f, speak = .05f, trem = 0, trate = 5.2f, tune = .02f, form = 0; }; // strengths of the first harmonics, the cough at the start, wind noise
static Pipe pipeOf(const string &k) { Pipe p; auto set = [&](initializer_list<F> v) { int i = 0; for (F x : v) p.h[i++] = x; }; if (k == "stopped") { set({1, .05f, .36f, .03f, .12f, .02f, .05f, .01f}); p.chiff = .55f; p.speak = .06f; } else if (k == "flute") { set({1, .22f, .10f, .03f, .015f, .008f, 0, 0}); p.chiff = .35f; p.wind = .5f; } else if (k == "reed") { set({.6f, .8f, .9f, 1, .8f, .62f, .5f, .4f}); p.chiff = .2f; p.speak = .025f; p.form = 1100; } else if (k == "string") { set({.7f, .75f, .8f, .55f, .5f, .35f, .3f, .2f}); p.speak = .09f; } else if (k == "bone") { set({1, .16f, .55f, .12f, .30f, .07f, .16f, .05f}); p.chiff = .7f; p.wind = .7f; p.speak = .07f; p.form = 1300; } else set({1, .62f, .42f, .26f, .18f, .11f, .08f, .05f}); return p; }
static Buf pipe(const Line &l, const Pipe &o, F tail = .5f) {
  F dur = endOf(l) + tail, dt = CT / (F)SR; Buf out(N(dur)); for (auto &n : l) { F d = n.d + .35f; size_t steps = N(d) / CT + 2; F tn = gs() * o.tune, f = m2f(n.m + tn), sp = o.speak * clampf(260 / f, .5f, 2.5f); Drift w(3), w1(8); vector<F> G(steps), H1(steps); double tp = rn(); for (size_t i = 0; i < steps; i++) { F t = i * dt; tp += o.trate * dt; G[i] = ss(0, sp * 1.8f, t) * (1 - ss(n.d, n.d + .10f + 14 / f, t)) * (1 + .012f * w.t()) * (1 - o.trem * (.5f + .5f * sinf(TAU * (F)fmod(tp, 1.0)))); H1[i] = expf(-t / (sp * 1.3f)) * ss(0, .006f, t) * o.chiff * (1 + .2f * w1.t()); }
    Buf y = harmonics(d, [&](size_t i) { return f * (1 - .012f * expf(-(F)i * dt / sp)); }, [&](size_t i, F f0, int H, C *a) { i = min(i, steps - 1); for (int h = 0; h < H; h++) { F s = h < 8 ? o.h[h] : o.h[7] * powf(8.f / (h + 1), 2.2f); F g = s * G[i]; if (h == 1 || h == 2 || h == 4) g += H1[i] * (h == 2 ? .5f : .25f); if (o.form > 0) { F ff = f0 * (h + 1); g *= .55f + 1.3f * expf(-powf(log2f(ff / o.form) / .45f, 2)); } a[h] = polar(g, (F)h * h * .3f); } }, 11000, 48);
    SVF b, c; F z = 0; size_t D = max<size_t>(4, (size_t)(SR / f)); Buf dl(D); size_t dpz = 0; for (size_t i = 0; i < y.size(); i++) { size_t k = min(steps - 1, i / CT); F w = wn(); b.t(w, f * 3.2f + 700, 1.2f); F x = b.bp * (o.wind * .020f * G[k] + H1[k] * .16f), q = dl[dpz]; z += (q - z) * .6f; dl[dpz] = x + z * .93f; dpz = (dpz + 1) % D; y[i] += x * .6f + q * .5f; } addb(out, y, n.v, n.t); }
  return out;
}
// a flute of bone or a bottle neck: more breath than note
struct Reedy { F breath = .6f, vib = .18f, flut = 0, glide = .06f, scoop = .5f, tune = .06f, over = .3f; };
static Buf blown_(const Line &l, const Reedy &o, F tail) {
  F dur = endOf(l) + tail, dt = CT / (F)SR; size_t steps = N(dur) / CT + 2; Pitch P(l, dur, o.glide, o.vib, 4.9f, o.tune, .3f, o.scoop); vector<F> G(steps), T(steps), X(steps); size_t k = 0; F g = 0, tn = 0; Drift w(3), w2(7); double fp = 0;
  for (size_t i = 0; i < steps; i++) { F t = i * dt; while (k + 1 < l.size() && t >= l[k + 1].t) k++; F tg = 0, in = 9; if (!l.empty()) { const Note &n = l[k]; in = t - n.t; F left = n.t + n.d - t; bool nx = k + 1 < l.size() && l[k + 1].slur; tg = in < 0 ? 0 : n.v * (nx ? 1 : ss(-.02f, .16f, left)) * (n.acc ? 1 + .5f * expf(-in * 9) : 1); } g += (tg - g) * (1 - expf(-dt / (tg > g ? .025f : .07f))); tn += (g - tn) * (1 - expf(-dt / .045f)); fp += 22 * dt; F fl = 1 - o.flut * (.5f + .5f * sinf(TAU * (F)fmod(fp, 1.0))); G[i] = g * (1 + .10f * w.t()) * fl; T[i] = tn * (1 + .06f * w2.t()) * fl; X[i] = o.over * expf(-in * 16) * g; }
  Buf y = harmonics(dur, [&](size_t i) { return P.hz(i); }, [&](size_t i, F f0, int H, C *a) { i = min(i, steps - 1); F v = T[i]; a[0] = v * .5f; if (H > 1) a[1] = C(0, v * (.05f + .16f * v) + X[i] * .3f); if (H > 2) a[2] = v * (.03f + .12f * v) + X[i] * .2f; if (H > 3) a[3] = C(0, v * v * .035f); if (H > 4) a[4] = v * v * .02f; }, 9000, 8);
  int M = 4096; Buf d(M); int wp = 0; F z = 0; SVF b; OP dc; for (size_t i = 0; i < y.size(); i++) { size_t c = min(steps - 1, i / CT); F f = P.hz(c), x = wn(); b.t(x, f * 2.2f + 600, .7f); F in = (b.bp * .8f + x * .07f) * G[c], del = SR / f - 1.2f, p = wp - del; while (p < 0) p += M; int j = (int)p; F fr = p - j, q = d[j & (M - 1)] * (1 - fr) + d[(j + 1) & (M - 1)] * fr; z += (q - z) * .55f; F v = in + z * .955f; d[wp] = v; wp = (wp + 1) & (M - 1); y[i] += (dc.hp(q, 60) * .16f + in * .22f) * o.breath; } return y;
}
static Buf blown(const Line &l, const Reedy &o, F tail = .5f) { F t0 = startOf(l); return padded(blown_(late(l, -t0), o, tail), t0); }
// ───────────── metal drawn with a bow: glassy, wandering, never quite in tune. The voice of the hanging sea
static St waterphone(F dur, F base, int n, F g, F oct = 3.1f) { St o(dur); for (int i = 0; i < n; i++) { F f = base * powf(2, rr(0, oct)), pan = rr(-.9f, .9f), r1 = rr(.05f, .19f), p1 = rr(0, 6), r2 = rr(.03f, .11f), p2 = rr(0, 6), am = rr(.3f, 1) * powf(base / f, .35f); double ph = 0; F a = (1 - pan) * .6f, b = (1 + pan) * .6f, e = 0, ff = f; for (size_t k = 0; k < o.n(); k++) { F t = k / (F)SR; if (k % 16 == 0) { ff = f * (1 + .010f * sinf(TAU * r2 * t + p2) + .0025f * sinf(TAU * 5.1f * t + p1)); e = powf(max(0.f, sinf(TAU * r1 * t + p1)), 2.5f) * am * g * min(1.f, min(t, dur - t) * 2); } ph += ff / SR; F y = sinf(TAU * (F)fmod(ph, 1.0)) * e; o.l[k] += y * a; o.r[k] += y * b; } } return o; }

// ───────────── water, silt, cloth
static Buf drip(F f, F d = .05f, F rise = .5f) { Buf o(N(d * 3)); double p = 0; for (size_t i = 0; i < o.size(); i++) { F t = i / (F)SR; p += f * (1 + rise * t / d) / SR; o[i] = sinf(TAU * (F)fmod(p, 1.0)) * ss(0, .0015f, t) * expf(-3.2f * t / d); } return o; }
static Buf bubbles(F dur, int n, F f0, F f1, Fn dens, F rise = 1.1f) { Buf o(N(dur + .15f)); for (int i = 0; i < n; i++) { F t = 0; for (int k = 0; k < 20; k++) { t = rn(); if (rn() < dens(t)) break; } F f = lr(f0, f1); addb(o, drip(f, rr(.010f, .045f) * sqrtf(700 / f), rise * rr(.4f, 1.3f)), powf(rn(), 1.7f) * .9f + .1f, t * dur); } return o; }
// silt: fine wet grains sliding over each other
static Buf silt(F dur, Fn env, Fn fc, F fine = 1) { Buf o(N(dur)); SVF a, b; F e = 0, c = 1000, g = 0, z = 0; for (size_t i = 0; i < o.size(); i++) { F t = i / (F)SR; if (i % 16 == 0) { e = env(t); c = fc(t); } if (rn() < .004f * fine + .012f * e) g = rr(.2f, 1); g *= .9965f; z += (g - z) * .08f; F w = wn(); a.t(w, c, .9f); b.t(w, c * 2.7f, 1.2f); o[i] = (a.bp * .8f + b.bp * .35f) * e * (.35f + 1.1f * z); } return o; }
static Buf cloth(F dur, Fn env, F wet = .3f) { Buf o(N(dur)); SVF a, b; F e = 0, g = 0, z = 0; for (size_t i = 0; i < o.size(); i++) { F t = i / (F)SR; if (i % 16 == 0) e = env(t); if (rn() < .0022f) g = rr(0, 1); z += (g - z) * .012f; F w = wn(); a.t(w, 420 + 900 * z, .8f); b.t(w, 1700 + 1900 * z, .9f); o[i] = (a.bp * (.7f + wet) + b.bp * .5f * (1 - wet * .6f)) * e * (.3f + z); } return o; }
static Buf tick(F f, F d = .02f) { return nz(d * 2, dec(d, .0003f), K(f), 1); }
static Buf whoosh(F dur, F top, F low, F peakAt = .55f, F q = 1.3f, F sharp = 2) { return nz(dur, hump(peakAt, dur, sharp), [=](F t) { F x = t / dur; return low + (top - low) * expf(-powf((x - peakAt) * 3.3f, 2)); }, q); }
// a cracked bell: the lip buzzes against itself
static Buf cracked(F f, F d, F hard, F rat) { Buf b = bell(f, d, hard, .0032f, 1.3f), r = bank(blow(.0004f, .5f), matter("iron", 2.2f), 1); for (size_t i = 0; i < r.size(); i++) r[i] *= .5f + .5f * (sinf(TAU * 43 * i / SR) > .2f); addb(b, norm(r, peak(b)), rat); return b; }
static Buf thump(F f, F d, F dirt = 0) { Buf b = tone(d * 1.3f, dec(d, .0015f), [=](F t) { return f * (1 + 1.6f * expf(-t * 38)); }, .3f, .12f); b = drive(b, 2.4f, .25f); if (dirt > 0) { addb(b, nz(d * .8f, dec(d * .45f, .001f), K(f * 4.2f), 1.1f), dirt * .8f); addb(b, nz(d * .5f, dec(d * .25f, .001f), K(f * 9), .8f), dirt * .3f); } return b; }

// anything can be made to speak: pass a creak, a roar, a rope through a moving mouth
static Buf mouthed(const Buf &x, const string &vow, int type = 3, F size = 1, F q = 1, F dry = .15f) { Buf o(x.size()); SVF s[4]; F k = max<size_t>(1, vow.size() - 1); static const F G[] = {1, .9f, .55f, .35f}; F ff[4], bb[4]; for (size_t i = 0; i < x.size(); i++) { if (i % CT == 0) { F u = i / (F)x.size() * k; size_t a = min<size_t>(vow.size() - 1, (size_t)u), b = min<size_t>(vow.size() - 1, a + 1); F t = ss(0, 1, u - a); Mouth A = mouthOf(vow[a], type), B = mouthOf(vow[b], type); for (int j = 0; j < 4; j++) { ff[j] = mixf(A.f[j], B.f[j], t) * size; bb[j] = ff[j] / (A.b[j] * 1.4f) * q; } } F y = 0; for (int j = 0; j < 4; j++) { s[j].t(x[i], ff[j], bb[j]); y += s[j].bp * G[j]; } o[i] = y + x[i] * dry; } return o; }
// a creature's throat. m: note, bend: semitones over time, wet: how much water is in it
struct Cry { F d = 1, m = 48; string vow = "a"; Fn bend = nullptr, loud = nullptr, rough = nullptr; int type = 3; F size = 1, eff = .8f, breath = .2f, wet = 0, vib = 0, tune = .12f; };
static Buf cry(const Cry &c) { Vox v; v.type = c.type; v.size = c.size; v.effort = c.eff; v.breath = c.breath; v.vib = c.vib; v.tune = c.tune; v.soft = .25f; v.bend = c.bend; Buf x = sing(held(c.m, 0, c.d, .95f, c.vow), v, .12f, c.loud, c.rough); if (c.wet > 0) { F g = 0, z = 0; for (size_t i = 0; i < x.size(); i++) { if (rn() < 26.f / SR) g = 1; g *= .9992f; z += (g - z) * .004f; x[i] *= 1 - c.wet * min(1.f, z * 1.6f); } Buf b = mouthed(bubbles(c.d, (int)(c.d * 60 * c.wet), 240, 1300, K(1)), c.vow, c.type, c.size); if (c.loud) for (size_t i = 0; i < b.size(); i++) b[i] *= c.loud(i / (F)SR); addb(x, norm(b, peak(x)), .5f * c.wet); } return norm(x); }
// many throats in one chest: the same cry at several pitches
static St throats(Cry c, vector<F> at, F spread = .35f, F loose = .02f) { St s; int n = at.size(); for (int i = 0; i < n; i++) { Cry q = c; q.m += at[i]; q.size *= rr(.96f, 1.05f); q.d *= rr(.95f, 1.03f); s.put(cry(q), 1 / sqrtf(n), rr(0, loose), n > 1 ? (i / (F)(n - 1) * 2 - 1) * spread : 0); } return s; }
static Buf one(const St &s) { return norm(s.mono()); }

// ───────────── sounds that go on: make the end meet the beginning, then run past it so the game may turn round anywhere
static Buf meet(const Buf &x, F L, F xf = .2f) { size_t n = N(L), k = N(xf); Buf o(n); for (size_t i = 0; i < n; i++) { F u = i / (F)k, a = i < x.size() ? x[i] : 0; o[i] = i < k && n + i < x.size() ? a * sinf(u * 1.5708f) + x[n + i] * cosf(u * 1.5708f) : a; } return o; }
static Buf again(const Buf &p, F total) { Buf o(N(total)); for (size_t i = 0; i < o.size(); i++) o[i] = p[i % p.size()]; return o; }

// ───────────── finishing
// phones cannot move the air of a deep note, but the ear fills in a missing bottom from its upper harmonics, so make those
static void small(St &s, F amt = 1) { for (int k = 0; k < 2; k++) { Buf &x = k ? s.r : s.l; OP a, b, c, d, e; F pk = 1e-6f; Buf L(x.size()); for (size_t i = 0; i < x.size(); i++) { L[i] = b.lp(a.lp(x[i], 130), 130); pk = max(pk, fabsf(L[i])); } for (size_t i = 0; i < x.size(); i++) { F u = L[i] / pk, h = tanhf(u * 5) + .55f * fabsf(u); h = e.lp(d.lp(c.hp(h, 170), 900), 1400); x[i] = x[i] - L[i] * .4f * amt + h * pk * 1.1f * min(1.f, fabsf(u) * 6) * amt; } } }
static void comp(St &s, F thr, F ratio, F att = .008f, F rel = .15f, F makeup = 0) { F e = 0, ka = 1 - expf(-1 / (att * SR)), kr = 1 - expf(-1 / (rel * SR)), T = db(thr), m = db(makeup); for (size_t i = 0; i < s.n(); i++) { F p = max(fabsf(s.l[i]), fabsf(s.r[i])); e += (p - e) * (p > e ? ka : kr); F g = e > T ? powf(e / T, 1 / ratio - 1) : 1; s.l[i] *= g * m; s.r[i] *= g * m; } }
static void limit(St &s, F ceil = .97f) { size_t la = N(.004f), n = s.n(); vector<F> g(n, 1); for (size_t i = 0; i < n; i++) { F p = max(fabsf(s.l[i]), fabsf(s.r[i])); if (p > ceil) { F k = ceil / p; for (size_t j = i > la ? i - la : 0; j <= i; j++) g[j] = min(g[j], mixf(1, k, (j + la - i + 1) / (F)(la + 1))); } } F e = 1, kr = 1 - expf(-1 / (.07f * SR)); for (size_t i = 0; i < n; i++) { e = g[i] < e ? g[i] : e + (g[i] - e) * kr; s.l[i] *= e; s.r[i] *= e; } }
static void monoLow(St &s, F f = 140) { OP a, b, c, d; for (size_t i = 0; i < s.n(); i++) { F L = b.lp(a.lp(s.l[i], f), f), R = d.lp(c.lp(s.r[i], f), f), m = (L + R) * .5f; s.l[i] += m - L; s.r[i] += m - R; } }

// ───────────── output. Every sound is registered by name and can be baked alone: ./audio_x parry 'gleaner*'
struct Out { const char *pack = "core"; F lufs = -18; int ch = 1; F len = 0, bpm = 0, beats = 0, pre = 0; int sr = 0, br = 0; F fade = .02f; F lowfix = .8f; }; // lufs: loudness at v = 1; len > 0: a piece of music that long, with its ring after it
struct Reg { string n; function<void(const string &)> f; };
static vector<Reg> &regs() { static vector<Reg> r; return r; }
struct Add { Add(const char *n, function<void(const string &)> f) { regs().push_back({n, f}); } };
#define CAT2(a, b) a##b
#define CAT(a, b) CAT2(a, b)
#define SOUND(n) static void CAT(snd_, __LINE__)(const string &me); static Add CAT(add_, __LINE__)(n, CAT(snd_, __LINE__)); static void CAT(snd_, __LINE__)(const string &me)
static string outDir = "build/snd/wav", nowBaking;
static void save(const string &nm, St s, Out o) {
  if (o.lowfix > 0 && !o.len) small(s, o.lowfix); hpf(s, o.len ? 24 : 30); size_t n = s.n(); F p = peak(s); if (p < 1e-7f) { printf("%-20s SILENT\n", nm.c_str()); return; }
  if (!o.len) { while (n > 400 && max(fabsf(s.l[n - 1]), fabsf(s.r[n - 1])) < p * .0011f) n--; } else { size_t keep = N(o.pre + o.len); while (n > keep + 400 && max(fabsf(s.l[n - 1]), fabsf(s.r[n - 1])) < p * .0014f) n--; } s.l.resize(n); s.r.resize(n); size_t fo = min(n / 3, N(o.fade)); for (size_t i = 0; i < fo; i++) { F k = i / (F)fo; s.l[n - 1 - i] *= k; s.r[n - 1 - i] *= k; }
  F lo = o.ch == 1 ? 0 : loud(s, o.len ? 0 : .125f); if (o.ch == 1) { Buf m = s.mono(); for (auto &x : m) x *= .7071f; s.l = s.r = m; lo = loud(s, o.len ? 0 : .125f); } F pk = peak(s), g = .89f / pk, vol = db(o.lufs - lo) / g; // the file is full scale; the game turns it down by vol
  vector<int16_t> d; d.reserve(n * o.ch); for (size_t i = 0; i < n; i++) { d.push_back((int16_t)clampf(s.l[i] * g * 32767 + (rn() - rn()) * .5f, -32767, 32767)); if (o.ch == 2) d.push_back((int16_t)clampf(s.r[i] * g * 32767 + (rn() - rn()) * .5f, -32767, 32767)); }
  string path = outDir + "/" + nm; FILE *f = fopen((path + ".wav").c_str(), "wb"); if (!f) { printf("cannot write %s\n", path.c_str()); exit(1); } int by = d.size() * 2; auto w4 = [&](int v) { fwrite(&v, 4, 1, f); }; auto w2 = [&](short v) { fwrite(&v, 2, 1, f); }; fwrite("RIFF", 1, 4, f); w4(36 + by); fwrite("WAVEfmt ", 1, 8, f); w4(16); w2(1); w2(o.ch); w4(SR); w4(SR * o.ch * 2); w2(o.ch * 2); w2(16); fwrite("data", 1, 4, f); w4(by); fwrite(d.data(), 2, d.size(), f); fclose(f);
  f = fopen((path + ".json").c_str(), "w"); fprintf(f, "{\"name\":\"%s\",\"pack\":\"%s\",\"n\":%zu,\"vol\":%.4f,\"lufs\":%.1f,\"ch\":%d,\"len\":%.6f,\"bpm\":%.4f,\"beats\":%.4f,\"pre\":%.5f,\"sr\":%d,\"br\":%d,\"by\":\"%s\"}\n", nm.c_str(), o.pack, n, vol, o.lufs, o.ch, o.len, o.bpm, o.beats, o.pre, o.sr, o.br, nowBaking.c_str()); fclose(f);
  printf("%-20s %6.2fs  crest %4.1f dB  vol %.3f%s\n", nm.c_str(), n / (F)SR, 20 * log10(pk) - lo, vol, vol > 1.6f ? "  (hot: will lean on the limiter)" : ""); fflush(stdout);
}
static void save(const string &n, const Buf &b, Out o) { St s; s.l = b; for (auto &x : s.l) x *= .7071f; s.r = s.l; save(n, s, o); }
// layers of one sound: each is brought to the same peak first, so the numbers mean what they say
struct Mix { Buf b; St s; bool wide = false; Mix &operator()(const Buf &x, F g = 1, F at = 0) { if (!x.empty()) addb(b, norm(x), g, at); return *this; } Mix &operator()(const Buf &x, F g, F at, F pan) { if (!x.empty()) { s.put(norm(x), g, at, pan); wide = true; } return *this; } Mix &all(const St &x, F g = 1, F at = 0) { s.put(norm(x), g, at); wide = true; return *this; } };
// a touch of nearness, then out. The echo of the place is added by the game
static void done(const string &n, const Buf &b, Out o, F near = .10f) { save(n, near > 0 ? verb(st(norm(b)), "room", near) : st(norm(b)), o); }
static void done(const string &n, Mix &m, Out o, F near = .10f) { if (!m.wide) return done(n, m.b, o, near); if (!m.b.empty()) m.s.put(m.b, .7071f); save(n, near > 0 ? verb(m.s, "room", near) : m.s, o); }
#define TAKES(k, n) for (int k = 1; k <= n; k++)
static bool like(const char *p, const char *s) { if (!*p) return !*s; if (*p == '*') return like(p + 1, s) || (*s && like(p, s + 1)); return *p == *s && like(p + 1, s + 1); }
static int bake(int ac, char **av) { if (ac == 2 && string(av[1]) == "--names") { for (auto &r : regs()) printf("%s\n", r.n.c_str()); return 0; } if (system(("mkdir -p " + outDir).c_str())) return 1; int c = 0; for (auto &r : regs()) { bool go = ac < 2; for (int i = 1; i < ac; i++) if (like(av[i], r.n.c_str())) go = true; if (!go) continue; nowBaking = r.n; seed(r.n); r.f(r.n); c++; } if (!c) printf("nothing matches\n"); return 0; }

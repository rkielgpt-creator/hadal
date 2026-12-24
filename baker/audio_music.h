// How the score is put together. Layers are weighed by loudness, not by guess, and sent to one room together.
#pragma once
#include "audio_play.h"
static const F PRE = .14f; // room before the first beat for breath, consonants and grace notes
static Fn fade(F p = 1) { return [=](F u) { return powf(1 - u, p); }; }
static Fn mid() { return [](F u) { return .25f + .75f * sinf(u * 3.14159f); }; }
struct Piece {
  St dry, wet, tdry, twet; F bpm, bar, len; string room; int key = -1; Piece(F bpm, F bar, F bars, const char *room, int key = -1) : bpm(bpm), bar(bar), len(bars * bar * 60 / bpm), room(room), key(key) {}
  F b() const { return 60 / bpm; }
  F at(F barNo, F beat = 0) const { return PRE + (barNo * bar + beat) * 60 / bpm; } // bars from 0
  Line L(const string &s, F barNo = 0, F beat = 0) const { return score(s, bpm, at(barNo, beat)); }
  // lay in a layer at a loudness; w: how far back in the room it stands
  void lay(St x, F lufs, F w = .3f, F lowcut = 0) { put(x, lufs, w, lowcut, dry, wet); }
  void lay(const Buf &x, F lufs, F w, F pan, F lowcut = 0) { lay(st(x, pan), lufs, w, lowcut); }
  // the same for the tune: everything else gives way while it speaks
  void top(St x, F lufs, F w = .3f, F lowcut = 0) { put(x, lufs, w, lowcut, tdry, twet); }
  void top(const Buf &x, F lufs, F w, F pan, F lowcut = 0) { top(st(x, pan), lufs, w, lowcut); }
  St mixed() { St v = verb(wet, room, 1, 0); v.put(dry); if (!tdry.n()) return v; St t = verb(twet, room, 1, 0); t.put(tdry); peq(v, 1700, .6f, -2.5f); Buf m = t.mono(), e(m.size()); F z = 0, ka = 1 - expf(-1 / (.03f * SR)), kr = 1 - expf(-1 / (.35f * SR)), mx = 0; for (size_t i = 0; i < m.size(); i++) { F x = fabsf(m[i]); z += (x - z) * (x > z ? ka : kr); e[i] = z; mx = max(mx, z); } F g = 1; for (size_t i = 0; i < v.n(); i++) { if (i % 16 == 0) g = db(-4 * clampf((i < e.size() ? e[i] : 0) / (mx * .45f + 1e-9f), 0, 1)); v.l[i] *= g; v.r[i] *= g; } v.put(t); return v; }
private:
  void put(St &x, F lufs, F w, F lowcut, St &d, St &r) { if (lowcut > 0) hpf(x, lowcut); F l = loud(x, 0); if (l < -90) return; x.gain(db(lufs - l)); d.put(x, 1 - .45f * w); r.put(x, w); }
};
struct Finish { F low = 0, mid = 0, air = 0, thr = -12, ratio = 1.6f; Fn ride = nullptr; };
static void cell(const string &nm, Piece &p, F lufs, int sr = 24000, int br = 40, Finish f = {}, F tail = 3.2f) {
  St s = p.mixed(); shelf(s, 120, f.low, false); if (f.mid) peq(s, 420, .8f, f.mid); shelf(s, 3600, f.air, true); s = norm(s, 1); comp(s, f.thr, f.ratio, .02f, .25f); if (!f.ride && lufs > -21) f.ride = pts({{PRE, -1.6f}, {PRE + p.len * .46f, .3f}, {PRE + p.len * .52f, -1.2f}, {PRE + p.len * .96f, 1.2f}, {PRE + p.len, 0}}); if (f.ride) for (size_t i = 0; i < s.n(); i++) { F g = db(f.ride(i / (F)SR)); s.l[i] *= g; s.r[i] *= g; } monoLow(s, 110); size_t n = N(PRE + p.len + tail); if (s.n() > n) { s.l.resize(n); s.r.resize(n); size_t k = N(min(tail * .7f, 2.f)); for (size_t i = 0; i < k; i++) { F u = i / (F)k; u *= u; s.l[n - 1 - i] *= u; s.r[n - 1 - i] *= u; } } small(s, .55f); limit(s, .92f); Out o{"cell", lufs}; o.ch = 2; o.len = p.len; o.pre = PRE; o.bpm = p.bpm; o.beats = p.len * p.bpm / 60; o.sr = min(sr, 24000); o.br = sr > 24000 ? 40 : br; save(nm, s, o); }

// ───── players, by the desk
static Bow cel(F bite = .45f, F vib = .15f) { Bow b; b.kind = 2; b.bite = bite; b.vib = vib; return b; }
static Bow bas(F bite = .5f) { Bow b; b.kind = 3; b.bite = bite; b.vib = .06f; return b; }
static Bow vla(F bite = .4f, F vib = .18f) { Bow b; b.kind = 1; b.bite = bite; b.vib = vib; return b; }
static Bow vln(F bite = .4f, F vib = .2f) { Bow b; b.kind = 0; b.bite = bite; b.vib = vib; return b; }
static Bow gamba(F bite = .8f) { Bow b; b.kind = 4; b.bite = bite; b.vib = .02f; b.press = .68f; return b; }
static Vox vox(int type, F eff = .5f, F br = .08f) { Vox x; x.type = type; x.effort = eff; x.breath = br; x.soft = .7f; return x; }
static int typeFor(F m) { return m >= 69 ? 0 : m >= 59 ? 1 : m >= 51 ? 2 : 3; }
// short strokes: each note cut to a share of itself
static Line dry_(Line l, F keep = .5f, F v = 1) { for (auto &n : l) { n.d *= keep; n.v *= v; n.slur = false; } return l; }
// players who do not agree when the bow turns: a shimmer, not a machine
static St trem(const Line &l, int n, Bow b, F rate = 13, F width = .6f, F mid = 0) { St s; for (int i = 0; i < n; i++) { Line q; for (auto &k : l) { F t = k.t + rr(0, .05f); while (t < k.t + k.d) { F d = 1 / (rate * rr(.86f, 1.14f)); q.push_back({t, d * .96f, k.m, k.v * rr(.75f, 1), false, false, ""}); t += d; } } Bow c = b; c.bite = .85f; c.vib = 0; c.press *= rr(.85f, 1); c.pos = .09f * rr(.8f, 1.2f); s.put(bowed(q, c, i), 1 / sqrtf(n), 0, clampf(mid + (n > 1 ? (i / (F)(n - 1) * 2 - 1) * width : 0), -1, 1)); } return s; }
// held chords of voices. each chord: beats long, notes low to high, a syllable
struct Ch { F beats; vector<F> m; string w; };
static St pads(const Piece &p, vector<Ch> cs, int each, F eff, F v, F att = .7f, F over = .5f, bool str = false) { St s; F t = PRE; for (auto &c : cs) { F d = c.beats * p.b(); int i = 0; for (F m : c.m) { F pan = c.m.size() > 1 ? (i / (F)(c.m.size() - 1) * 2 - 1) * .55f : 0; if (str) { Bow b = m < 48 ? cel(.05f, .1f) : m < 60 ? cel(.05f, .15f) : m < 69 ? vla(.05f) : vln(.05f); b.air = .8f; s.put(section(held(m, t, d + over * .5f, v), each, b, .3f, pan), 1); } else { Vox x = vox(typeFor(m), eff, .1f); x.soft = att; s.put(choir(held(m, t, d + over * .4f, v, c.w), each, x, .3f, pan), 1); } i++; } t += d; } return s; }
// one harp-like string per note, let ring
static St harp(const Line &l, F ring = 1.8f, F bright = .4f, F width = .5f) { St s; for (auto &n : l) s.put(pluck(m2f(n.m), ring * powf(60 / n.m, .7f) + .3f, bright * (.6f + .6f * n.v), .16f), n.v, n.t + rr(0, .006f), clampf((n.m - 60) / 24.f, -1, 1) * width); return s; }
static St bells(const Line &l, F ring = 4, F hard = .0006f, F split = .0011f, F bright = 1, F pan = 0) { St s; for (auto &n : l) s.put(bell(m2f(n.m), ring, hard, split, bright), n.v, n.t, pan); return s; }
static St glasses(const Line &l, F ring = 2.6f, F width = .6f) { St s; for (auto &n : l) s.put(glass(m2f(n.m), ring, .0011f), n.v, n.t, rr(-width, width)); return s; }

// a parlour organ with a leak: two reeds that disagree, and a bellows you can hear
static Buf reedbox(const Line &l, F wheeze = 1) { Pipe p = pipeOf("reed"); p.form = 820; p.wind = .5f; p.chiff = .1f; p.speak = .05f; p.tune = .03f; Buf a = pipe(l, p), b = pipe(up(l, .07f), p); addb(a, b, .8f); p.form = 500; addb(a, pipe(up(l, -12, 0, .5f), p), 1); F q = rr(0, 6); for (size_t i = 0; i < a.size(); i++) { F t = i / (F)SR; a[i] *= .86f + .14f * sinf(TAU * .37f * t + q); } lpf(a, 3400); Buf air = nz(a.size() / (F)SR, [=](F t) { return powf(.5f + .5f * sinf(TAU * .37f * t + q + 1), 3); }, K(1500), .8f); addb(a, air, peak(a) * .05f * wheeze); return a; }
// a wheel turned against strings: it never breathes, and it buzzes when the wrist flicks
static Buf wheel(const Line &l, const Line &flick, F buzz = .5f) { Bow b; b.kind = 1; b.vib = 0; b.press = .8f; b.bite = .3f; b.air = 1.6f; b.pos = .08f; b.tune = .03f; Buf x = bowed(l, b, 2, .3f); Buf z = drive(x, 5 / max(peak(x), 1e-6f), .3f); hpf(z, 900); for (size_t i = 0; i < z.size(); i++) { F t = i / (F)SR, e = 0; for (auto &n : flick) if (t >= n.t && t < n.t + .14f) e = max(e, n.v * expf(-(t - n.t) * 26)); z[i] *= e; } addb(x, z, buzz * peak(x)); return x; }
// men putting their backs into it
static St heave(const Line &l, int n, F eff = .95f, F mid = 0) { Vox v = vox(3, eff, .35f); v.soft = .05f; v.size = .95f; v.vib = 0; v.bend = nullptr; Line q = l; for (auto &k : q) { k.w = k.w.empty() ? "ho" : k.w; k.acc = true; } St s = choir(q, n, v, .6f, mid); for (auto &k : q) for (int i = 0; i < 4; i++) s.put(exhale(.22f, .10f * k.v, rr(.8f, 1.1f)), 1, k.t + rr(-.02f, .03f), rr(-.6f, .6f)); return s; }

// ───── what every part of the game shares
// THE LINE: a fathom at a time, a fourth down.  THE TUNE: what Isaude hums. It stops one short of home, always.
// Echo recorded it first, in A, three to the bar; here it is written in D.
static const char *TUNE = "d4/2=m ~a3/1=m c4/2=m ~a3/1=m d4/1=m ~e4/1=m ~f4/1=m e4/3=m g4/2=m ~d4/1=m f4/2=m ~d4/1=m e4/1=m ~d4/1=m ~c4/2.4=m";
static const char *TUNE_HOME = "d4/2=m ~a3/1=m c4/2=m ~a3/1=m d4/1=m ~e4/1=m ~f4/1=m e4/3=m g4/2=m ~d4/1=m f4/2=m ~d4/1=m e4/1=m ~d4/1=m ~c4/1.6=m ~d4/5=m";
static Buf hum(const Line &l, F br = .28f) { Vox v = vox(1, .28f, br); v.vib = .09f; v.scoop = .6f; v.glide = .13f; v.tune = .14f; v.size = 1.02f; Buf b = sing(l, v, .5f); if (l[0].t > .5f) addb(b, inhale(.42f, .10f * peak(b), 1.05f), 1, l[0].t - .46f); return b; }
struct Bar { F root; vector<F> ch; }; // bass note, and the chord above it
static const F X = -99;               // nothing here
// bring a note into the chord and the key it finds itself in. A semitone above the root is left alone: that one is meant
static F fit(F m, const Bar &b, int key) { int pc = ((int)roundf(m) % 12 + 12) % 12, r = ((int)b.root % 12 + 12) % 12, up = (pc - r + 12) % 12; auto in = [&](int q) { q = (q + 12) % 12; if (q == r) return true; for (F c : b.ch) if ((int)c % 12 == q) return true; return false; }; auto scale = [&](int q) { static const int A[] = {0, 2, 3, 5, 7, 8, 10}; if (key < 0) return true; for (int a : A) if ((key + a) % 12 == (q + 12) % 12) return true; return false; }; if (up == 1 || in(pc)) return m; if (up != 11 && in(pc + 1) && (pc + 1) % 12 != r) return m + 1; if (up != 2 && in(pc - 1) && (pc + 11) % 12 != r) return m - 1; if (!scale(pc)) return scale(pc + 1) && (pc + 1) % 12 != r ? m + 1 : m - 1; return m; }
// a figure over changing chords: steps are semitones above each bar's root, div beats apart
static Line ost(const Piece &p, const vector<Bar> &bars, const vector<F> &steps, const vector<int> &acc, F div, F v, F oct = 0, F keep = .52f) { Line l; for (size_t b = 0; b < bars.size(); b++) for (size_t i = 0; i < steps.size(); i++) { if (steps[i] < -90) continue; bool a = find(acc.begin(), acc.end(), (int)i) != acc.end(); l.push_back({p.at(b, i * div), div * p.b() * keep, fit(bars[b].root + steps[i], bars[b], p.key) + oct, v * (a ? 1.25f : .8f), false, a, ""}); } return l; }
// the same, but steps choose notes of the chord: 0 1 2 the chord, 3 4 5 an octave up, -1 the root
static Line fig(const Piece &p, const vector<Bar> &bars, const vector<int> &steps, F div, F v, F oct = 0, F keep = .9f) { Line l; for (size_t b = 0; b < bars.size(); b++) for (size_t i = 0; i < steps.size(); i++) { int k = steps[i]; if (k < -1) continue; F m = k < 0 ? bars[b].root : bars[b].ch[k % 3] + 12 * (k / 3); l.push_back({p.at(b, i * div), div * p.b() * keep, m + oct, v * (i == 0 ? 1.2f : .85f), false, i == 0, ""}); } return l; }
static Line basses(const Piece &p, const vector<Bar> &B, F share, F v, F oct = 0) { Line l; for (size_t b = 0; b < B.size(); b++) l.push_back({p.at(b), p.bar * p.b() * share, B[b].root + oct, v, false, b % 4 == 0, ""}); return l; }
#define KIT(k, letter, n, lufs, body) SOUND("kit_" k "_" letter) { TAKES(v, n) { Mix m; body; Out o{"kit_" k, lufs}; done(n > 1 ? me + to_string(v) : me, m, o, .10f); } }

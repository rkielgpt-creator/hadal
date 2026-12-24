// The Drowned Parish: a town and a cathedral built of ships.
//   baker/mk.sh env_parish                     bakes every piece and writes the pack
//   baker/mk.sh env_parish -d house,stern      bakes these two coarsely; the others come from the last bake. -v also paints shots/p_house.jpg
// Every finished piece is kept in build/obj/par_NAME.piece, so changing one does not mean baking all.
#include "core.h"
#include "mats.h"
bool gDraft = false;
enum { L_PANES_ = 36, L_BOTTLES_ = 37 }; // small panes in lead, and bottle ends in lead: asked of Lantern, see docs/regions/parish_windows.patch
typedef function<F(V3)> Fn;

// ───────────────────────── how a piece is put together ─────────────────────────
static vector<Part> P;
static F rnd(int a, int b = 0, int c = 0) { return h1(a * 7 + 13, b * 11 + 3, c * 5 + 1); }
static F rnd(int a, int b, int c, F lo, F hi) { return mix(lo, hi, rnd(a, b, c)); }
struct Xf { // where a part sits: rolled, then pitched, then turned, then moved
  V3 o; F yaw = 0, pitch = 0, roll = 0, s = 1;
  V3 to(V3 p) const { return rz(rx(ry(p - o, -yaw), -pitch), -roll) / s; }
  V3 in(V3 d) const { return rz(rx(ry(d, -yaw), -pitch), -roll); }
  V3 out(V3 d) const { return ry(rx(rz(d, roll), pitch), yaw); }
  V3 at(V3 q) const { return out(q * s) + o; }
};
static Part &part(const char *n, Fn f, PaintFn paint, V3 lo, V3 hi, F h, int tris, int layer, F scale, bool sharp = true) {
  Part a; a.name = n; a.f = f; a.paint = paint; a.lo = lo; a.hi = hi; a.h = h; a.tris = tris; a.layer = layer; a.scale = scale; a.skin = rigid(0); a.sharp = sharp; a.err = .05f;
  P.push_back(a); return P.back();
}
// the same, sculpted round its own origin and then put where X says. The paint sees the part's own space
static Part &partAt(Xf X, const char *n, Fn f, PaintFn paint, V3 lo, V3 hi, F h, int tris, int layer, F scale, bool sharp = true) {
  V3 a(1e9), b(-1e9);
  for (int i = 0; i < 8; i++) { V3 q = X.at(V3(i & 1 ? hi.x : lo.x, i & 2 ? hi.y : lo.y, i & 4 ? hi.z : lo.z)); for (int k = 0; k < 3; k++) { a[k] = min(a[k], q[k]); b[k] = max(b[k], q[k]); } }
  return part(n, [=](V3 p) { return f(X.to(p)) * X.s; }, [=](const Ctx &c) { Ctx k = c; k.p = X.to(c.p); k.n = X.in(c.n); return paint(k); }, a, b, h, tris, layer, scale, sharp);
}
// geometry laid down directly, triangle by triangle: ropes, ribbons, nets, floats. It joins the piece after the sculpted parts
struct Strip { int from; PaintFn paint; int layer; F scale; };
struct Direct { vector<V3> p, n; vector<uint32_t> ix; vector<Strip> s; } static Q;
static void begin_(PaintFn paint, int layer, F scale) { Q.s.push_back({(int)Q.p.size(), paint, layer, scale}); }
static void rope(const vector<V3> &k, F r, int sides, PaintFn paint, int layer = L_ROPE, F scale = 3, int sub = 5, F r2 = -1) {
  Tube t = k.size() > 2 ? spline(k, vector<F>(k.size(), r), sub) : Tube{k, vector<F>(k.size(), r)};
  begin_(paint, layer, scale); V3 N(0); int n = (int)t.p.size(), b = (int)Q.p.size();
  for (int i = 0; i < n; i++) {
    V3 T = norm(t.p[min(i + 1, n - 1)] - t.p[max(i - 1, 0)]); if (i == 0) N = norm(fabsf(T.y) < .9f ? cross(T, V3(0, 1, 0)) : cross(T, V3(1, 0, 0))); N = norm(N - T * dot(N, T)); V3 M = cross(T, N);
    F R = r2 < 0 ? r : mix(r, r2, i / (F)(n - 1));
    for (int j = 0; j < sides; j++) { F a = j * TAU / sides; V3 d = N * cosf(a) + M * sinf(a); Q.p.push_back(t.p[i] + d * R); Q.n.push_back(d); }
    if (i) for (int j = 0; j < sides; j++) { uint32_t A = b + (i - 1) * sides + j, B = b + (i - 1) * sides + (j + 1) % sides, C = A + sides, D = B + sides; Q.ix.insert(Q.ix.end(), {A, B, D, A, D, C}); }
  }
}
// a sheet seen from both sides: f(u, v) gives the point
static void sheet(int nu, int nv, function<V3(F, F)> f, PaintFn paint, int layer, F scale, bool two = true) {
  begin_(paint, layer, scale);
  for (int side = 0; side < (two ? 2 : 1); side++) {
    int b = (int)Q.p.size();
    for (int j = 0; j <= nv; j++) for (int i = 0; i <= nu; i++) {
      F u = i / (F)nu, v = j / (F)nv, e = .01f; V3 n = norm(cross(f(u + e, v) - f(u - e, v), f(u, v + e) - f(u, v - e))); if (side) n = -n;
      Q.p.push_back(f(u, v) + n * .004f); Q.n.push_back(n);
      if (i && j) { uint32_t D = (uint32_t)Q.p.size() - 1, C = D - 1, B = D - nu - 1, A = B - 1; if (side) Q.ix.insert(Q.ix.end(), {A, D, B, A, C, D}); else Q.ix.insert(Q.ix.end(), {A, B, D, A, D, C}); }
    }
    (void)b;
  }
}
static void ball(V3 c, V3 r, int nu, int nv, PaintFn paint, int layer, F scale) {
  begin_(paint, layer, scale); int b = (int)Q.p.size();
  for (int j = 0; j <= nv; j++) for (int i = 0; i <= nu; i++) {
    F a = j * PI / nv, q = i * TAU / nu; V3 d(sinf(a) * sinf(q), cosf(a), sinf(a) * cosf(q)); Q.p.push_back(c + d * r); Q.n.push_back(norm(d / 1.f * V3(1 / r.x, 1 / r.y, 1 / r.z)));
    if (i && j) { uint32_t D = b + j * (nu + 1) + i, C = D - 1, B = D - nu - 1, A = B - 1; if (j < nv) Q.ix.insert(Q.ix.end(), {A, C, D}); if (j > 1) Q.ix.insert(Q.ix.end(), {A, D, B}); }
  }
}
// turned on a lathe: profile points (radius, height) spun round Y inside X; hard makes the edges sharp
static void lathe(Xf X, const vector<V2> &pr, int seg, PaintFn paint, int layer, F scale, bool hard = false) {
  begin_(paint, layer, scale); int n = (int)pr.size(); auto nrm = [&](int i) { V2 d = pr[min(i + 1, n - 1)] - pr[max(i - 1, 0)]; return norm(V3(d.y, -d.x, 0)); };
  for (int i = 0; i + 1 < n; i++) { V2 e = pr[i + 1] - pr[i]; V3 fn = norm(V3(e.y, -e.x, 0)); int b = (int)Q.p.size(); for (int k = 0; k < 2; k++) for (int j = 0; j <= seg; j++) { F a = j * TAU / seg; V2 q = pr[i + k]; V3 m = hard ? fn : nrm(i + k); Q.p.push_back(X.at(V3(sinf(a) * q.x, q.y, cosf(a) * q.x))); Q.n.push_back(norm(X.out(V3(sinf(a) * m.x, m.y, cosf(a) * m.x)))); }
    for (int j = 0; j < seg; j++) { uint32_t A = b + j, B = A + 1, C = A + seg + 1, D = C + 1; if (pr[i].x > 1e-4f) Q.ix.insert(Q.ix.end(), {A, B, D}); if (pr[i + 1].x > 1e-4f) Q.ix.insert(Q.ix.end(), {A, D, C}); } }
}
static const char *PIECE = "";
static void saveMesh(const Mesh &M) {
  string f = string("build/obj/") + M.name + ".piece"; FILE *o = fopen(f.c_str(), "wb"); auto w = [&](auto &v) { uint64_t n = v.size(); fwrite(&n, 8, 1, o); fwrite(v.data(), sizeof(v[0]), n, o); };
  w(M.p); w(M.n); w(M.idx); w(M.c); w(M.ao); w(M.layer); w(M.scale); fclose(o);
}
static bool loadMesh(const string &name, Mesh &M) {
  FILE *o = fopen(("build/obj/" + name + ".piece").c_str(), "rb"); if (!o) return false; auto r = [&](auto &v) { uint64_t n = 0; if (fread(&n, 8, 1, o) != 1) return; v.resize(n); if (fread(v.data(), sizeof(v[0]), n, o) != n) v.clear(); };
  M.name = name; M.skinned = false; r(M.p); r(M.n); r(M.idx); r(M.c); r(M.ao); r(M.layer); r(M.scale); fclose(o); M.sk.resize(M.p.size()); M.cv.assign(M.p.size(), 0); return M.p.size() > 0;
}
// bakes what has been laid out as one mesh. ao: how far shadows gather, in metres. ground: it stands on something
static void done(F ao, bool ground = true, int rays = 80) {
  Mesh M; string name = string("par_") + PIECE;
  if (!P.empty()) M = buildParts(name, P, ao, rays, ground, ground ? 1 : 0); M.name = name; M.skinned = false;
  if (!Q.p.empty()) {
    uint32_t b = (uint32_t)M.p.size(); M.p.insert(M.p.end(), Q.p.begin(), Q.p.end()); M.n.insert(M.n.end(), Q.n.begin(), Q.n.end()); for (auto i : Q.ix) M.idx.push_back(i + b);
    size_t s = M.p.size(); M.c.resize(s); M.ao.resize(s, 1); M.layer.resize(s); M.scale.resize(s); BVH v; v.build(M.p, M.idx); int R = gDraft ? 24 : rays;
    for (size_t i = b; i < s; i++) {
      F occ = 0; V3 o = M.p[i] + M.n[i] * (ao * .004f + .004f); for (int r = 0; r < R; r++) { V3 d = cosDir(M.n[i], r, R, (int)i); F t = v.hit(o, d, ao); if (ground && d.y < 0 && o.y > 0) t = min(t, -o.y / d.y); occ += 1 - min(1.f, t / ao); } M.ao[i] = powf(1 - occ / R, 1.25f);
      size_t k = 0; while (k + 1 < Q.s.size() && Q.s[k + 1].from <= (int)(i - b)) k++; Ctx c{M.p[i], M.n[i], M.ao[i], 0, 0, .4f}; Paint a = Q.s[k].paint(c); M.c[i] = a; M.layer[i] = a.layer >= 0 ? a.layer : Q.s[k].layer; M.scale[i] = a.layer >= 0 && a.scale > 0 ? a.scale : Q.s[k].scale;
    }
  }
  if (ground) { vector<uint32_t> o; for (size_t i = 0; i < M.idx.size(); i += 3) if (max(M.p[M.idx[i]].y, max(M.p[M.idx[i + 1]].y, M.p[M.idx[i + 2]].y)) > -.42f) o.insert(o.end(), {M.idx[i], M.idx[i + 1], M.idx[i + 2]}); M.idx = o; }
  M.sk.resize(M.p.size()); M.cv.assign(M.p.size(), 0); reorder(M); printf("== %s %d tris %d verts\n", name.c_str(), (int)M.idx.size() / 3, (int)M.p.size()); saveMesh(M); P.clear(); Q = Direct();
}

// ───────────────────────── materials of the place ─────────────────────────
static const V3 OAK(.050f, .033f, .022f), PINE(.115f, .074f, .042f), AMBER(.95f, .50f, .14f), GREEN(.10f, .52f, .20f), WINE(.62f, .025f, .045f), PALE(.80f, .72f, .48f);
static F barn(V3 p, F s, F keep) { Vor v = voro(p * (1 / s)); if (h1(v.id & 1023, 5) > keep) return 0; return s * .42f * (1 - ss(.10f, .42f, v.f1)) - s * .26f * (1 - ss(.05f, .15f, v.f1)); }
static Paint wood(const Ctx &c, V3 tint = OAK) { Paint o = mTimber(c, tint); o.col = mix(o.col, hex(0x1c2a1f), ss(1.1f, -.1f, c.p.y + fbm(c.p * 2.f) * .9f) * .5f); return o; }
static Paint ballast(const Ctx &c) { Paint o; F n = fbm(c.p * 2.3f), n2 = fbm(c.p * 8.f + V3(3)); Vor v = voro(c.p * V3(2.4f, 3.2f, 2.4f), .8f); F t = h1(v.id & 1023, 3); o.col = mix(mix(hex(0x3b423e), hex(0x6d7168), t), hex(0x4d463c), h1(v.id & 1023, 9) * .6f) * (.75f + n * .7f + n2 * .3f); o.col = mix(o.col, hex(0x0a0d0b), cav(c) * .85f); o.rough = .82f; o = mossOn(c, o, .8f); return o; }
// copper sheathing after two hundred years: h is the sheet's own number
static Paint patina(const Ctx &c, F h) {
  Paint o; F n = fbm(c.p * 2.2f + V3(h * 9)), n2 = fbm(c.p * 9.f + V3(2)); o.col = mix(hex(0x1f4a41), hex(0x5d9a84), sat(.35f + n * 1.2f + n2 * .5f + (h - .5f) * .5f)); o.col = mix(o.col, hex(0x94c2ab), edgeW(c) * .45f); F b = ss(.18f, .42f, n2 + (h > .86f ? .3f : 0) + fbm(c.p * 1.3f + V3(7)) * .5f); o.col = mix(o.col, hex(0x3a2618), b * .8f);
  o.col = mix(o.col, hex(0x0a1512), cav(c) * .75f); o.metal = .10f + .35f * b; o.rough = mix(.74f, .50f, b); o.layer = L_SILVER; o.scale = 2.4f; return o;
}
static Paint hemp(const Ctx &c) { Paint o = mRope(c); o.col = mix(o.col, hex(0x26301f), ss(.9f, .0f, c.p.y) * .6f) * .85f; return o; }
static Paint mSilver_(const Ctx &c) { return mSilver(c, .55f); }
static Paint tarred(const Ctx &c) { Paint o = mRope(c); o.col = o.col * .30f + V3(.004f, .003f, .002f); o.rough = .55f; return o; }
static Paint weed(const Ctx &c) { Paint o = mKelp(c); o.col = o.col * 1.3f; o.sss = .6f; return o; }

// ───────────────────────── a boat turned over ─────────────────────────
// stands on its gunwale: y up towards the keel, z along, x across
struct Hull {
  F L = 8.2f, B = 1.95f, D = 3.35f, sheer = .75f, stem = 4.6f, stemP = .84f, fine = 2.2f, full = .80f, vee = 1.75f, bil = .96f; // length, half breadth, depth, rise amidships, shape
  int N = 9; F lap = .05f, len = 2.3f, copper = .46f; int seed = 1; V3 band = V3(.30f, .28f, .20f); // strakes a side, plank length, where the copper starts (0 gunwale, 1 keel), colour of the painted wale
  int ny = 160, nz = 320; vector<F> W, G, S;
  F gun(F t) const { return sheer * (1 - t * t); }
  F keel(F t) const { F a = min(fabsf(t), 1.f); return D * powf(max(1 - powf(a, stem), 0.f), stemP); }
  F beam(F t) const { F a = min(fabsf(t), 1.f); return B * powf(1 - powf(a, fine), full); }
  F raw(F y, F z) const {
    F t = z / (L * .5f), a = fabsf(t); if (a >= 1) return 0; F g = gun(t), k = max(keel(t), g + .05f), v = (y - g) / (k - g);
    if (v >= 1) return 0; F b = beam(t); return v <= 0 ? b : b * powf(1 - powf(v, vee), bil);
  }
  void build() {
    G.resize(129); F s = 0, x = B, y = 0; for (int i = 0; i <= 128; i++) { F v = i / 128.f, X = B * powf(max(1 - powf(v, vee), 0.f), bil), Y = v * D; s += hypotf(X - x, Y - y); G[i] = s; x = X; y = Y; } for (auto &g : G) g /= s;
    vector<V2> c; for (int i = 0; i <= 90; i++) { F t = sinf((i / 45.f - 1) * PI * .5f); c.push_back(V2(t * L * .5f, keel(t))); } // the line of keel and stems, and how far everything is from it
    S.resize(ny * nz); for (int j = 0; j < nz; j++) for (int i = 0; i < ny; i++) { V2 q(mix(-L * .5f - .8f, L * .5f + .8f, j / (F)(nz - 1)), mix(-1.f, D + .8f, i / (F)(ny - 1))); F d = 1e9; for (int k = 0; k < 90; k++) { V2 e = c[k + 1] - c[k], w = q - c[k]; V2 m = w - e * sat(dot(w, e) / dot(e, e)); d = min(d, hypotf(m.x, m.y)); } S[j * ny + i] = fabsf(q.x) < L * .5f && q.y < keel(q.x / (L * .5f)) ? -d : d; }
    W.resize(ny * nz); for (int j = 0; j < nz; j++) for (int i = 0; i < ny; i++) { F o = S[j * ny + i]; W[j * ny + i] = o >= 0 ? -o : raw(mix(-1.f, D + .8f, i / (F)(ny - 1)), mix(-L * .5f - .8f, L * .5f + .8f, j / (F)(nz - 1))); }
  }
  F look(const vector<F> &T, F y, F z) const { F u = clamp((y + 1) / (D + 1.8f), 0, 1) * (ny - 1.001f), v = clamp((z + L * .5f + .8f) / (L + 1.6f), 0, 1) * (nz - 1.001f); int i = (int)u, j = (int)v; F a = u - i, b = v - j; const F *q = &T[j * ny + i]; return mix(mix(q[0], q[1], a), mix(q[ny], q[ny + 1], a), b); }
  F w(F y, F z) const { return look(W, y, z); }
  F v(V3 p) const { F t = clamp(p.z / (L * .5f), -.999f, .999f), g = gun(t), k = max(keel(t), g + .05f); return (p.y - g) / (k - g); }
  F girth(V3 p) const { F q = sat(v(p)) * 127.99f; int i = (int)q; return mix(G[i], G[i + 1], q - i); }
  F skin(V3 p) const { const F e = .05f; F a = w(p.y, p.z), wy = (w(p.y + e, p.z) - w(p.y - e, p.z)) / (2 * e), wz = (w(p.y, p.z + e) - w(p.y, p.z - e)) / (2 * e); return (fabsf(p.x) - a) / sqrtf(1 + min(wy * wy, 9.f) + min(wz * wz, 9.f)); }
  F cut = -99, rake = 0; // where the stern is sawn off square, and how much it leans
  F sawn(V3 p) const { return cut - rake * p.y - p.z; }
  F wline = -1; // an upright hull keeps its copper below a level line instead: metres down from the rail
  F mess = 1; // how many planks and sheets have sprung or gone
  F copperOver(V3 p) const { return wline > 0 ? p.y - wline - .03f * noise(V3(p.z * 1.1f, seed, p.x > 0)) : (v(p) - edge(p)) * D * .7f; } // metres into the copper
  bool crust(V3 p) const { return wline > 0 ? p.y > D * .80f : v(p) > .87f + .05f * noise(p * 2.f); }
  F row = 0; // metres a strake: planks then follow the rail instead of closing in on the stems (for high bluff bows)
  bool up = false; // true: she stands on her keel, and what was drawn turned over is seen the right way up. Planks then lap the other way
  struct Pl { int row, col; F k, seam, h; }; // which plank; k 0 at its upper edge, 1 at its lower; metres to the nearest butt; its own number
  Pl plank(V3 p, F rows, F l) const { F s = row > 0 ? (p.y - gun(clamp(p.z / (L * .5f), -1, 1))) / row * rows / N : girth(p) * rows; Pl q; q.row = (int)floorf(s); q.k = up ? fract(s) : 1 - fract(s); F u = (p.z + rnd(q.row, seed) * l + (p.x > 0 ? 0 : 1.7f)) / l; q.col = (int)floorf(u); F f = fract(u); q.seam = min(f, 1 - f) * l; q.h = rnd(q.row, q.col + (p.x > 0 ? 50 : 0), seed); return q; }
  F edge(V3 p) const { return copper + .012f * noise(V3(p.z * 1.1f, seed, p.x > 0)); }
  // planked sides, lapped like weatherboard, some sprung and some gone
  F sides(V3 p) const {
    F d = skin(p); if (d > .4f) return d - .1f; Pl a = plank(p, N, len); F t = lap * a.k + .012f * (a.h - .5f); if (a.h < .05f * mess) t = -.05f * ss(.15f, .4f, w(p.y, p.z)); else if (a.h < .12f * mess) t += .07f * ss(.5f, 0, a.seam); t -= .02f * ss(.03f, .0f, a.seam); d -= t; F s = v(p); d -= .04f * ss(.05f, .06f, s) * ss(.19f, .18f, s);
    return smax(smax(d - .014f * noise(p * 1.6f + V3(seed)), copperOver(p) - .12f, .02f), sawn(p) - .012f * (1 - ss(.02f, .06f, fract(p.x / .26f))), .015f);
  }
  // copper sheets, nailed on when she was a ship, lapping over the planks
  F roof(V3 p) const {
    F d = skin(p); if (d > .4f) return d - .1f; Pl a = plank(p, N * .8f, 1.15f); F t = .045f + .022f * a.k + .014f * ss(.0f, .05f, a.seam); if (a.h < .07f * mess) t = .012f; else if (a.h < .16f * mess) t += .09f * ss(.35f, 0, a.seam) * a.k; d -= t + .012f * noise(p * 2.6f + V3(seed));
    return smax(smax(d, -copperOver(p), .012f), sawn(p) - .012f * (1 - ss(.02f, .06f, fract(p.x / .26f))), .015f);
  }
  // keel, stems, gunwale
  F bones(V3 p) const { F t = p.z / (L * .5f), r = look(S, p.y, p.z); F k = smax(fabsf(p.x) - .085f, fabsf(r - .03f) - .14f, .02f); F g = p.y - gun(clamp(t, -1, 1)); F gw = smax(fabsf(skin(p) - .05f) - .07f, fabsf(g) - .085f, .02f); k = smax(k, -g - .25f, .02f); k = smax(min(k, gw), sawn(p) - .05f, .02f); return k - .012f * noise(p * 3.f); }
  Paint stern(const Ctx &c, V3 p, int grain) const { Paint o = wood(c, OAK * (.9f + .5f * rnd((int)floorf(p.x / .26f), seed))); o.layer = L_WOOD; o.scale = 1.1f; (void)grain; return o; }
  Paint sidesPaint(const Ctx &c, V3 p, int grain) const {
    if (fabsf(sawn(p)) < .05f) return stern(c, p, grain);
    F s = v(p); Pl a = plank(p, N, len); Paint o = wood(c, OAK * (.65f + .8f * a.h)); if (a.h < .05f * mess) o.col = o.col * .2f; F w = ss(.05f, .06f, s) * ss(.19f, .18f, s); Paint b = o; b.col = band * (.55f + .8f * sat(.5f + fbm(c.p * 5.f))); b.rough = .7f; o = mixP(o, b, w * ss(.30f, -.05f, fbm(c.p * 7.f + V3(2)) + edgeW(c) * .3f) * .85f);
    o.col = mix(o.col, hex(0x3b7562), ss(.02f, .30f, fbm(p * V3(6, .7f, 6) + V3(seed))) * ss(-1.2f, 0, copperOver(p)) * .6f); o.layer = L_WOOD | grain; o.scale = 1.f; return o;
  }
  Paint roofPaint(const Ctx &c, V3 p, int grain) const {
    if (fabsf(sawn(p)) < .05f) return stern(c, p, grain);
    F s = v(p); Pl a = plank(p, N * .8f, 1.15f); Paint o = patina(c, a.h); if (a.h < .07f * mess) o.col = o.col * .2f; o.col = mix(o.col, hex(0x0f1c18), ss(.0f, .3f, fbm(p * V3(5, .8f, 5) + V3(seed + 4))) * .6f);
    (void)s; if (crust(p)) { Paint m = mBarnacle(c); m.col = m.col * .75f; m.layer = L_BARNACLE; m.scale = 1.4f; o = m; } return o;
  }
  Paint bonesPaint(const Ctx &c, V3 p, int grain) const { Paint o = wood(c, OAK * .75f); o.layer = L_WOOD | grain; o.scale = 1.2f; if (p.y > D * .55f) { Paint m = mBarnacle(c); m.col = m.col * .8f; m.layer = L_BARNACLE; m.scale = 1.6f; o = mixP(o, m, ss(-.1f, .1f, fbm(p * 1.7f + V3(seed)) + .25f)); } return o; }
};
// the three together; grain says which way the hull lies
static void boat(const Hull &H, Xf X, int grain, F h, int tSides, int tRoof, int tBones, F low = -.1f) {
  F x = H.B + .25f, z = H.L * .5f + .25f; Hull const *K = &H;
  partAt(X, "sides", [=](V3 p) { return smax(K->sides(p), low - p.y, .02f) * .85f; }, [=](const Ctx &c) { return K->sidesPaint(c, c.p, grain); }, V3(-x, low - .1f, -z), V3(x, H.D * (H.copper + .12f) + H.sheer * .6f, z), h, tSides, L_WOOD | grain, 1.f);
  partAt(X, "roof", [=](V3 p) { F d = K->roof(p); F s = K->v(p); if (s > .8f) d -= barn(p, .17f, .75f * ss(.84f, .93f, s)); return d * .85f; }, [=](const Ctx &c) { return K->roofPaint(c, c.p, grain); }, V3(-x, H.gun(1) + H.D * .1f, -z), V3(x, H.D + .3f, z), h, tRoof, L_SILVER, .9f);
  partAt(X, "bones", [=](V3 p) { return K->bones(p) - (p.y > K->D * .6f ? barn(p, .13f, .5f) : 0); }, [=](const Ctx &c) { return K->bonesPaint(c, c.p, grain); }, V3(-x, -.35f, -z), V3(x, H.D + .35f, z), h * .9f, tBones, L_WOOD | grain, 1.2f);
}

// ───────────────────────── doors and windows ─────────────────────────
// a pointed opening, half width w, springing at height sp: distance to its outline, negative inside
static F ogive(V2 p, F w, F sp) { p.x = fabsf(p.x); F c = w * .85f, R = w + c; return p.y < sp ? p.x - w : len(V2(p.x + c, p.y - sp)) - R; }
static F ogiveTop(F w, F sp) { return sp + w * 1.643f; }
enum { SKINPANE, BOTTLES, STAINED };
// lit by one candle standing behind it at height ch; colours lie in patches, the texture cuts them into panes
static Paint glass(const Ctx &c, V2 q, int kind, F ch, F power, F warm) {
  Paint o; F n = noise(V3(q.x * 2.3f, q.y * 1.7f, c.p.z + 5)) + .5f * noise(V3(q.x * 5.1f, q.y * 4.3f, 9)); V3 t = AMBER; if (kind == BOTTLES) t = mix(AMBER, GREEN, ss(warm - .55f, warm - .45f, n)); if (kind == STAINED) t = mix(WINE, AMBER, ss(-.06f, .06f, n)); t = mix(t, t * V3(1, .72f, .45f), sat(.5f + fbm(V3(q.x * 3, q.y * 3, 2))));
  F lit = .14f + .86f * expf(-powf(len(V2(q.x * 1.1f, (q.y - ch) * .72f)) / .48f, 2.f)); o.col = t; o.emis = lit * power; o.rough = kind == SKINPANE ? .4f : .2f; o.sss = .6f; o.layer = kind == BOTTLES ? L_BOTTLES_ : L_PANES_; o.scale = kind == SKINPANE ? 1.15f : 1.f; return o;
}
static F ogiveHalf(F y, F w, F sp) { F c = w * .85f, R = w + c; return y < sp ? w : sqrtf(max(R * R - (y - sp) * (y - sp), 0.f)) - c; }
// warm light lying on whatever is close to a lit window
static Paint candlelit(Paint o, F k) { o.col = mix(o.col, o.col * V3(1.7f, 1.05f, .55f) + V3(.05f, .022f, .006f), sat(k)); o.emis = max(o.emis, sat(k) * .8f); return o; }
// frame and glass in the plane z = 0 of X, sill at y = 0
static void window(Xf X, F w, F sp, int kind, F power = 1, F warm = .5f, F ch = .25f, F deep = .14f, bool mullion = true) {
  F top = ogiveTop(w, sp); partAt(X, "frame", [=](V3 p) { V2 q(p.x, p.y); F ad = max(ogive(q, w, sp), -p.y); F d = smax(fabsf(ad - .05f) - .055f, fabsf(p.z) - deep, .02f); d = min(d, sBox(p - V3(0, -.07f, .05f), V3(w + .16f, .05f, deep + .06f), .015f)); if (mullion) d = min(d, smax(smax(fabsf(p.x) - .022f, ad, .01f), fabsf(p.z - .02f) - .035f, .01f)); return d - .006f * noise(p * 9); },
    [=](const Ctx &c) { Paint o = wood(c, OAK * 1.2f); F ad = max(ogive(V2(c.p.x, c.p.y), w, sp), -c.p.y); return candlelit(o, power * (ss(.05f, -.01f, ad) * ss(-.02f, .02f, c.p.z) * .9f + ss(.3f, .8f, c.n.y) * ss(.02f, -.03f, c.p.y) * expf(-c.p.z * 6) * .8f)); }, V3(-w - .2f, -.14f, -deep - .02f), V3(w + .2f, top + .14f, deep + .14f), .021f, mullion ? 300 : 230, L_WOOD, 1.6f);
  sheet(4, 8, [=](F u, F v) { F y = v * (top - .01f), h = ogiveHalf(y, w + .01f, sp); return X.at(V3(mix(-h, h, u), y, 0)); }, [=](const Ctx &c) { V3 q = X.to(c.p); return glass(c, V2(q.x, q.y), kind, ch, power, warm); }, L_PANES_, 1, false);
}
// a ship's light: brass ring, thick glass, somebody behind it
static void portlight(Xf X, F r, F power = 1) {
  partAt(X, "ring", [=](V3 p) { F q = len(V2(p.x, p.y)), a = atan2f(p.x, p.y); F d = len(V2(q - r - .03f, p.z)) - .038f; F k = TAU / 8, an = a - roundf(a / k) * k; d = min(d, len(V3(sinf(an) * q, cosf(an) * q - r - .035f, p.z - .035f)) - .016f); return min(d, smax(q - r - .09f, fabsf(p.z + .03f) - .02f, .01f)); }, mBrass, V3(-r - .12f, -r - .12f, -.07f), V3(r + .12f, r + .12f, .07f), .014f, 260, L_BRASS, 2.f);
  partAt(X, "light", [=](V3 p) { F q = len(V2(p.x, p.y)); return smax(q - r - .01f, fabsf(p.z) - .015f - .03f * sat(1 - q * q / (r * r)) + .008f * ss(.3f, 1.f, sinf(q / r * 14)), .005f); }, [=](const Ctx &c) { Paint o; F q = len(V2(c.p.x, c.p.y + r * .3f)) / r; o.col = mix(AMBER, V3(.75f, .22f, .05f), sat(q * .8f)); o.emis = power * (1 - .65f * sat(q)); o.rough = .1f; o.sss = .5f; return o; }, V3(-r, -r, -.05f), V3(r, r, .06f), .014f, 110, L_GLASS, 2);
}
// upright planks filling a pointed doorway, with light under it
static void door(Xf X, F w, F sp, F glow = 1, V3 tint = OAK) {
  F top = ogiveTop(w, sp); partAt(X, "door", [=](V3 p) { V2 q(p.x, p.y); F ad = max(ogive(q, w, sp), .045f - p.y); F k = fract(p.x / .17f + .5f); int id = (int)floorf(p.x / .17f + .5f); F d = smax(fabsf(p.z) - .045f - .012f * rnd(id, 3) + .022f * (1 - ss(.02f, .10f, min(k, 1 - k))), ad, .01f); for (F y : {.45f, sp + .02f}) d = min(d, sBox(p - V3(-.06f, y, .06f), V3(w - .12f, .045f, .022f), .01f)); d = min(d, sTorus(rx(p - V3(w * .55f, .95f, .075f), PI / 2 - .25f), .075f, .016f)); return d; },
    [=](const Ctx &c) { Paint o = wood(c, tint); if (fabsf(c.p.y - .45f) < .05f || fabsf(c.p.y - sp - .02f) < .05f) if (c.p.z > .062f) { o = mIronRust(c); o.layer = L_IRON; o.scale = 2; } return o; }, V3(-w - .02f, 0, -.07f), V3(w + .02f, top + .02f, .14f), .017f, 420, L_WOOD, 1.4f);
  partAt(X, "under", [=](V3 p) { return sBox(p - V3(0, .03f, -.06f), V3(w - .02f, .05f, .02f)); }, [=](const Ctx &c) { Paint o; o.col = AMBER; o.emis = glow * (.6f + .4f * expf(-c.p.x * c.p.x * 14)); return o; }, V3(-w, -.03f, -.1f), V3(w, .1f, .0f), .02f, 24, L_STONE, 1).keep = true;
}
// ballast stones laid dry: d is the distance to the plain wall
static F stones(V3 p, F d, F s) { V3 q = p * V3(1 / s, 1.45f / s, 1 / s); Vor v = voro(q, .75f); F e = v.f2 - v.f1; return d - s * .10f * h1(v.id & 1023, 1) + s * .20f * (1 - ss(0, .30f, e)); }
static void mooring(V3 at, F s, int seed) { // a boulder with a groove worn round it and an iron ring in the top
  part("mooring", [=](V3 p) { V3 q = (p - at) / s, o(seed * 7.f); F d = sBox(ry(q - V3(0, .10f, 0), seed), V3(.40f, .25f, .33f), .16f); Vor v = voro(q * 2.1f + o, .9f); d -= .16f * (.5f - v.f1) + .07f * fbm(q * 3.4f + o, 3); F g = len(V2(q.y - .16f - .04f * q.x, d + .02f)) - .05f; d = smax(d, -g, .03f); V3 r = rx(q - V3(0, .46f, 0), .3f); F i = min(sTorus(V3(r.x, r.z, r.y), .085f, .022f), sCap(q, V3(0, .2f, 0), V3(0, .39f, 0), .03f)); return min(d * .8f, i) * s; },
    [=](const Ctx &c) { if (len(V2(c.p.x - at.x, c.p.z - at.z)) < .13f * s && c.p.y > at.y + .36f * s) { Paint o = mIronRust(c); o.layer = L_IRON; o.scale = 2; return o; } Paint o = ballast(c); o.col = mix(o.col, hex(0x565e57), .5f); return siltOn(c, o, .3f); }, at + V3(-.62f, -.25f, -.62f) * s, at + V3(.62f, .62f, .62f) * s, .032f * max(s, .8f), 230, L_STONE, 1.1f, false);
}

// a place on a surface near p, facing out of it; lean 0 keeps it upright, 1 lies flat on the slope
static Xf onto(const Fn &f, V3 p, F out, F lean = 1) { V3 n(0, 0, 1); for (int i = 0; i < 12; i++) { n = grad(f, p, .05f); p = p - n * (f(p) * .8f); } n = grad(f, p, .15f); return Xf{p + n * out, atan2f(n.x, n.z), -asinf(clamp(n.y, -1, 1)) * lean}; }

// ───────────────────────── pieces ─────────────────────────
// a cottage: one family's boat, broadside to the street
static void house() {
  static Hull H; H = Hull(); H.seed = 3; H.cut = -3.35f; H.rake = -.12f; H.build(); const F by = .60f; const Xf X{V3(0, by, -.15f), PI / 2, 0, .035f}; // hull z runs along the street
  boat(H, X, GRAIN_X, .036f, 2100, 1700, 700);
  part("footing", [=](V3 p) { F t = clamp(p.x / (H.L * .5f), -.999f, .999f); F d = max((fabsf(p.z + .15f) - H.beam(t) - .12f + p.y * .12f) * .85f, fabsf(p.x) - H.L * .5f - .05f); d = smax(d, p.y - by - H.gun(t) - .02f, .04f); return stones(p, d, .42f) * .8f; }, ballast, V3(-4.4f, -.35f, -2.5f), V3(4.4f, 1.3f, 2.2f), .045f, 1000, L_STONE, 1.1f, false);
  part("rudder", [=](V3 p) { V3 q = X.to(p); q = V3(q.x, q.y, q.z - H.cut + H.rake * q.y + .05f); F w = mix(.30f, .62f, ss(.6f, 2.7f, q.y)); F d = sBox(V3(q.x, q.y - 1.75f, q.z + w * .5f), V3(.045f, 1.42f, w * .5f), .02f); for (F y : {.7f, 1.7f, 2.7f}) d = min(d, sBox(q - V3(0, y, -.12f), V3(.062f, .035f, .26f), .01f)); return d - .008f * noise(p * 4); }, [=](const Ctx &c) { V3 q = X.to(c.p); for (F y : {.7f, 1.7f, 2.7f}) if (fabsf(q.y - y) < .045f) return mIronRust(c); return wood(c, OAK); }, V3(-4.4f, .4f, -.7f), V3(-2.8f, 4.0f, .5f), .024f, 260, L_WOOD, 1.3f);
  // porch: the bow half of a dinghy, on end
  const F px = -1.35f, pw = .58f, ps = 1.18f; { Xf D{V3(px, .10f, 2.08f), 0, -.03f}; F top = ogiveTop(pw, ps);
    partAt(D, "porch", [=](V3 p) { V2 q(p.x, p.y); F ad = ogive(q, pw, ps); F l = fract(p.z / .24f + 9); F d = smax(fabsf(ad - .07f) - .055f - .022f * l, max(-p.y - .2f, max(p.z - .02f + .10f * p.y * .3f, -1.7f - p.z)), .015f); d = min(d, smax(fabsf(ad - .085f) - .095f, fabsf(p.z + .06f + .03f * p.y) - .05f, .015f)); /* stem post, going on above the point */ d = min(d, sBox(p - V3(0, top + .12f, -.35f), V3(.045f, .26f, .42f), .02f)); return d - .008f * noise(p * 5); }, [](const Ctx &c) { return wood(c, OAK * .8f); }, V3(-.85f, -.25f, -1.75f), V3(.85f, top + .42f, .16f), .024f, 900, L_WOOD | GRAIN_Z, 1.2f);
    Xf E{V3(px, .12f, 1.72f)}; door(E, pw, ps); Xf N{V3(px, .12f + ps + .22f, 2.0f)}; partAt(N, "name", [](V3 p) { F d = sBox(p, V3(.56f, .085f, .025f), .02f); F cu = .5f * noise(V3(floorf(p.x / .062f) * 7.3f, floorf(p.y / .05f) * 3.1f, 4)); d += .010f * ss(.02f, .1f, cu) * ss(.065f, .055f, fabsf(p.y)) * ss(.5f, .48f, fabsf(p.x)); return d; }, [](const Ctx &c) { Paint o = mPlaster(c, V3(.42f, .38f, .27f)); o.col = mix(o.col, hex(0x17130e), ss(.0f, .25f, -c.cv)); return o; }, V3(-.6f, -.11f, -.04f), V3(.6f, .11f, .04f), .013f, 260, L_WOOD | GRAIN_X, 2);
    part("step", [=](V3 p) { return sBox(ry(p - V3(px, .02f, 2.5f), .05f), V3(.66f, .11f, .36f), .03f) - .02f * noise(p * 3); }, ballast, V3(px - .8f, -.12f, 2.0f), V3(px + .8f, .2f, 3.0f), .035f, 90, L_STONE, 1.2f); }
  // window, in a little gable of its own
  { Xf W{V3(1.55f, 1.02f, 1.98f), 0, -.05f}; F w = .43f, sp = .62f; partAt(W, "cheek", [=](V3 p) { V2 q(p.x, p.y); return smax(ogive(q, w + .10f, sp), max(p.z + .02f, max(-1.5f - p.z, -.1f - p.y)), .02f) - .012f * fract(p.y / .19f); }, [](const Ctx &c) { return wood(c, OAK * .9f); }, V3(-.6f, -.12f, -1.5f), V3(.6f, 1.55f, .02f), .03f, 160, L_WOOD | GRAIN_Z, 1.2f); window(W, w, sp, BOTTLES, 1, .55f); }
  portlight(Xf{V3(-2.72f, 1.55f, 1.60f), -.25f, -.30f}, .15f, .8f);
  // galley pipe
  part("pipe", [](V3 p) { V3 q = p - V3(2.55f, 3.2f, -.35f); q = rz(q, -.10f); F r = len(V2(q.x, q.z)); F d = smax(r - .085f - .012f * (fract(q.y / .28f) < .12f), fabsf(q.y - .4f) - .55f, .01f); V3 c = q - V3(0, 1.0f, 0); d = min(d, smax(len(V2(c.x, c.z)) - mix(.20f, .06f, sat(c.y / .12f)), fabsf(c.y - .05f) - .06f, .01f)); return min(d, sCap(q, V3(.06f, .9f, 0), V3(.12f, 1.02f, 0), .015f)); }, mIronRust, V3(2.2f, 2.8f, -.7f), V3(3.f, 4.6f, 0), .026f, 240, L_IRON, 1.5f);
  // hawsers over the roof, down to stones
  auto over = [&](F hz, V3 a, V3 b, F r) { vector<V3> k = {a}; F ky = H.keel(hz / (H.L * .5f)); vector<V3> f, g; for (F y = .75f; y < ky; y += .45f) { F w = H.w(y, hz) + .07f; f.push_back(X.at(V3(-w, y, hz))); g.push_back(X.at(V3(w, y, hz))); } for (auto &q : f) k.push_back(q); k.push_back(X.at(V3(0, ky + .19f, hz))); for (int i = (int)g.size() - 1; i >= 0; i--) k.push_back(g[i]); k.push_back(b); rope(k, r, 5, hemp, L_ROPE, 2.5f, 3); };
  mooring(V3(.38f, 0, 2.75f), 1.f, 1); mooring(V3(-2.75f, 0, 2.55f), .85f, 2); over(.30f, V3(.38f, .42f, 2.75f), V3(.3f, .2f, -2.9f), .042f); over(-2.30f, V3(-2.75f, .36f, 2.55f), V3(-2.4f, .2f, -2.6f), .036f);
  // his oar, his boots, his net
  part("oar", [](V3 p) { V3 a(.78f, .02f, 2.42f), b(1.02f, 2.95f, 1.42f); F d = sCone(p, a, b, .024f, .030f); Frame f = frame(a, b, V3(0, 0, 1)); V3 q = f.to(p); return min(d, sBox(q - V3(0, .42f, 0), V3(.075f, .42f, .014f), .012f)); }, [](const Ctx &c) { return wood(c, PINE); }, V3(.6f, -.05f, 1.35f), V3(1.2f, 3.0f, 2.55f), .017f, 130, L_WOOD, 1.8f);
  part("boots", [](V3 p) { F d = 9; for (int i = 0; i < 2; i++) { V3 q = ry(p - V3(-2.08f + i * .19f, .0f, 2.30f + i * .05f), .25f - .5f * i); F s = smin(sCone(q, V3(0, .07f, 0), V3(0, .40f, -.02f), .062f, .080f), sEll(q - V3(0, .05f, .08f), V3(.052f, .055f, .13f)), .03f); s = sub(s, sCap(q, V3(0, .3f, -.02f), V3(0, .5f, -.02f), .060f), .01f); d = min(d, s); } return d; }, [](const Ctx &c) { Paint o = mLeather(c); o.col = o.col * .7f; o.rough = .4f; return o; }, V3(-2.3f, -.02f, 2.1f), V3(-1.7f, .5f, 2.65f), .017f, 220, L_LEATHER, 3, false);
  sheet(9, 7, [=](F u, F v) { F hz = mix(2.35f, 3.45f, u), y = mix(.55f, 2.55f, v) - .22f * sinf(u * PI) * (1 - v); F w = H.w(y, hz) + .10f + .03f * sinf(u * 21 + v * 7); V3 q = X.at(V3(-w, y, hz)); q.z += .35f * powf(1 - v, 3.f) * (.6f + .4f * sinf(u * 9)); q.y -= .35f * powf(1 - v, 2.f); return q; }, [](const Ctx &c) { return mNet(c, V3(.17f, .12f, .06f)); }, L_NET, 1.6f);
  for (int i = 0; i < 7; i++) { F u = (i + .5f) / 7, hz = mix(2.35f, 3.45f, u); V3 q = X.at(V3(-H.w(.62f, hz) - .13f, .45f, hz)); q.y -= .30f + .1f * rnd(i, 4); q.z += .33f; ball(q, V3(.065f, .05f, .05f), 6, 4, [](const Ctx &c) { Paint o; o.col = mix(hex(0x6a4a2e), hex(0xa58257), sat(.5f + fbm(c.p * 9))); o.rough = .9f; return o; }, L_LEATHER, 3); }
  done(1.4f);
}

// ───────── a great ship's stern, stood in the street with her windows lit. The rudder is by the door
static F twist(V3 p, F r, F turns) { F a = atan2f(p.x, p.z); return (len(V2(p.x, p.z)) - r - r * .22f * cosf(2 * (a - p.y * turns))) * .75f; } // a post carved like rope
static F herring(V3 p, F L) { // a fish L long lying along y, head up
  V3 q = p / L; F b = sEll(q, V3(.115f, .40f, .10f)); F t = smax(fabsf(q.z) - .025f, max(-.60f - q.y, max(q.y + .34f, fabsf(q.x) - (-.34f - q.y) * .75f - .02f)), .01f); F f = smax(fabsf(q.z) - .02f, len(V2(q.x - .06f, q.y + .02f)) - .12f, .01f); return min(smin(b, t, .06f), f) * L;
}
static void stern() {
  const F rake = .15f; auto half = [](F y) { return y < 2.4f ? mix(2.05f, 2.70f, powf(sat(y / 2.4f), .7f)) : mix(2.70f, 2.10f, ss(2.4f, 8.2f, y)); };
  auto at = [=](F x, F y, F z) { return V3(x, y, rake * y - .085f * x * x + z); }; auto un = [=](V3 p) { return V3(p.x, p.y, p.z - rake * p.y + .085f * p.x * p.x); }; auto set = [=](F x, F y, F z) { return Xf{at(x, y, z), .17f * x, rake}; };
  auto topY = [](F x) { F a = fabsf(x); return 7.55f + .80f * sqrtf(max(0.f, 1 - x * x / 3.1f)) - .25f * ss(1.6f, 2.1f, a); };
  part("body", [=](V3 p) {
    V3 q = un(p); F w = half(q.y), y = q.y; F t = .05f * (1 - fract(y / .30f)) + .03f * noise(V3(floorf(y / .30f) * 3.1f, p.x * .35f, 2)); if (y > 2.4f) t = .02f; F front = q.z - t - .20f * ss(2.42f, 2.44f, y) + .12f * ss(4.74f, 4.76f, y);
    F d = smax(fabsf(q.x) - w - .04f * (1 - fract(y / .30f)), max(front * .97f, -3.1f - q.z), .04f); d = smax(d, max(-.4f - y, y - topY(q.x)), .03f); if (y > 6.5f) d = smax(d, -q.z - .30f, .03f);
    /* the doorway */ F dr = max(ogive(V2(q.x + 1.22f, y - .06f), .50f, 1.22f), -q.z - .42f); d = smax(d, -dr, .015f); return d * .85f - .010f * noise(p * 2.4f); },
    [=](const Ctx &c) { V3 q = un(c.p); int r = (int)floorf(q.y / .30f); Paint o = wood(c, OAK * (.7f + .6f * rnd(r, (int)floorf(q.x / 1.7f + rnd(r) * 3)))); if (q.y > 2.4f && c.n.z > .5f) { Paint b = o; b.col = hex(0x243a33) * (.5f + sat(.5f + fbm(c.p * 3.f))); b.rough = .6f; o = mixP(o, b, ss(.3f, -.1f, fbm(c.p * 6.f) + edgeW(c) * .4f)); } o.layer = L_WOOD | GRAIN_X; o.scale = 1.f; return o; },
    V3(-2.95f, -.45f, -3.2f), V3(2.95f, 8.5f, 1.5f), .042f, 2300, L_WOOD | GRAIN_X, 1.f);
  // carved belts under each row of windows, on brackets, and pilasters like rope between them
  part("carving", [=](V3 p) {
    V3 q = un(p); F d = 9, y = q.y; for (int i = 0; i < 2; i++) { F y0 = i ? 4.62f : 2.42f, z0 = i ? .26f : .28f, w = half(y0) + .10f; F b = sBox(q - V3(0, y0, z0 - .3f), V3(w, .11f, .42f), .03f); b = min(b, sBox(q - V3(0, y0 + .14f, z0 - .3f), V3(w + .05f, .04f, .48f), .02f)); F k = (fract(q.x / .19f) - .5f) * .19f; b = min(b, len(V3(k, (y - y0) * .9f, (q.z - z0 - .12f))) - .062f); d = min(d, b); /* brackets */ F u = q.x / .98f, c = (floorf(u) + .5f) * .98f; V3 s(q.x - c, y - y0 + .34f, q.z - .06f); if (fabsf(c) < 2.5f) d = min(d, smax(smax(fabsf(s.x) - .085f, max(s.y - .24f, -s.y - .30f), .02f), s.z - .22f * powf(sat((s.y + .30f) / .5f), 1.5f), .03f)); }
    for (int i = 0; i < 6; i++) { V3 s = q - V3((i - 2.5f) * .98f, 3.54f, .25f); d = min(d, smax(twist(s, .085f, 7.f), fabsf(s.y) - .98f, .02f)); } for (F x : {-1.98f, -.68f, .68f, 1.98f}) { V3 s = q - V3(x, 5.68f, .14f); d = min(d, smax(twist(s, .080f, x < 0 ? 7.f : -7.f), fabsf(s.y) - .92f, .02f)); }
    /* rail along the top */ F r = fabsf(y - topY(q.x) + .02f) * .8f - .075f; d = min(d, smax(smax(r, fabsf(q.x) - half(7.8f) - .06f, .02f), fabsf(q.z + .10f) - .22f, .03f));
    /* the wheel of herring */ V3 h = q - V3(0, 7.20f, .10f); F rr = len(V2(h.x, h.y)); d = min(d, smax(fabsf(rr - .78f) - .05f, fabsf(h.z) - .13f, .02f)); d = min(d, sEll(h, V3(.17f, .17f, .14f))); F n = 9, a = atan2f(h.x, h.y), ka = TAU / n, an = a - roundf(a / ka) * ka; V3 f(sinf(an) * rr, cosf(an) * rr - .46f, h.z - .04f); f = rz(f, .35f); d = min(d, herring(f, .50f)); return d * .85f - .006f * noise(p * 7); },
    [=](const Ctx &c) { Paint o = mGilt(c, .80f); Paint w = wood(c, OAK * .9f); w.layer = L_WOOD | GRAIN_X; w.scale = 1.4f; o.col = o.col * .62f; o.layer = L_GILT; o.scale = 2.2f; return mixP(w, o, ss(-.12f, .14f, fbm(c.p * 2.3f + V3(4)) + edgeW(c) * .45f - cav(c) * .3f)); }, V3(-3.0f, 1.9f, -.9f), V3(3.0f, 8.5f, 1.75f), .026f, 4200, L_GILT, 2.f);
  for (int i = 0; i < 5; i++) { F x = (i - 2) * .98f; window(set(x, 2.78f, .235f), .345f, .84f, SKINPANE, i == 1 ? .35f : .75f + .25f * rnd(i, 3), .5f, .3f, .09f, false); }
  window(set(-1.32f, 4.98f, .125f), .40f, .70f, BOTTLES, .8f, .45f, .3f, .09f); window(set(0, 4.98f, .125f), .50f, .78f, STAINED, 1, .5f, .35f, .09f); window(set(1.32f, 4.98f, .125f), .40f, .70f, BOTTLES, .55f, .75f, .3f, .09f);
  // quarter galleries: a little turret on each shoulder
  for (int sd = -1; sd <= 1; sd += 2) { V3 o = at(sd * 2.62f, 0, -.42f) - V3(0, 0, 0); part("quarter", [=](V3 p) { V3 q = p - V3(o.x, 0, o.z + rake * p.y); F r = len(V2(q.x, q.z)), a = atan2f(q.x, q.z), y = q.y; F R = y < 2.4f ? .52f * powf(sat((y - 1.35f) / 1.05f), .6f) : y < 6.1f ? .52f : .56f * powf(sat(1 - (y - 6.1f) / .95f), .55f); F d = (r - R) * .7f; if (y > 6.1f) d += .012f * cosf(a * 10); for (F b : {2.45f, 4.55f, 6.1f}) d = min(d, len(V2(r - .54f, y - b)) - .06f); d = smax(d, max(1.35f - y, y - 7.08f), .02f); d = min(d, sCone(q, V3(0, 7.0f, 0), V3(0, 7.65f, 0), .045f, .012f)); return d * .9f; },
    [=](const Ctx &c) { V3 q = c.p - V3(o.x, 0, o.z + rake * c.p.y); F y = q.y, a = atan2f(q.x, q.z); if (y > 6.16f) return patina(c, .4f); (void)a; return wood(c, OAK * .8f); }, V3(o.x - .68f, 1.2f, o.z - .5f), V3(o.x + .68f, 7.75f, o.z + 1.9f), .036f, 750, L_WOOD, 1.2f);
    for (int k = 0; k < 6; k++) { F an = sd * (.10f + .62f * (k % 3)), y0 = k < 3 ? 2.72f : 4.82f, sp = k < 3 ? .95f : .72f, ww = .125f, tp = ogiveTop(ww, sp); sheet(2, 6, [=](F u, F v) { F y = v * tp, h = ogiveHalf(y, ww, sp), a = an + mix(-h, h, u) / .53f; return V3(o.x + sinf(a) * .545f, y0 + y, o.z + rake * (y0 + y) + cosf(a) * .545f); }, [=](const Ctx &c) { return glass(c, V2(0, c.p.y - y0), SKINPANE, .3f, k == 1 || k == 5 ? .25f : .7f, .5f); }, L_PANES_, 1.15f, false); } }
  // rudder, door, port, step
  part("rudder", [=](V3 p) { V3 q = un(p); F w = mix(.62f, .34f, ss(.2f, 2.3f, q.y)); F d = sBox(q - V3(.0f, 1.0f, w * .5f), V3(.075f, 1.45f, w * .5f), .025f); for (F y : {.55f, 1.25f, 1.95f}) d = min(d, sBox(q - V3(0, y, .16f), V3(.098f, .045f, .22f), .012f)); return d - .012f * noise(p * 3); }, [=](const Ctx &c) { V3 q = un(c.p); for (F y : {.55f, 1.25f, 1.95f}) if (fabsf(q.y - y) < .055f && q.z < .4f) return mIronRust(c); Paint o = wood(c, OAK * .8f); return barnOn(c, o, .6f * ss(1.4f, .3f, q.y), 2); }, V3(-.15f, -.4f, -.2f), V3(.15f, 2.6f, 1.0f), .028f, 300, L_WOOD, 1.2f);
  door(Xf{at(-1.22f, .06f, -.20f), -.17f * 1.22f, rake}, .50f, 1.22f, 1, OAK * 1.1f); portlight(set(1.25f, 1.42f, .05f), .19f, .9f); part("step", [=](V3 p) { return min(sBox(p - V3(-1.25f, .02f, .42f), V3(.70f, .16f, .34f), .03f), sBox(p - V3(-1.25f, -.04f, .80f), V3(.85f, .12f, .40f), .03f)) - .02f * noise(p * 3); }, ballast, V3(-2.2f, -.18f, -.1f), V3(-.3f, .25f, 1.3f), .035f, 160, L_STONE, 1.2f);
  part("footing", [=](V3 p) { F d = max(fabsf(p.x) - 2.35f, max(p.z - .10f + .06f * p.x * p.x, -3.2f - p.z)); F dr = max(fabsf(p.x + 1.22f) - .62f, -p.z - .5f); d = smax(max(d, p.y - .42f - .1f * noise(p * 1.1f)), -dr, .05f); return stones(p, d, .42f) * .8f; }, ballast, V3(-2.7f, -.35f, -3.4f), V3(2.7f, .7f, .5f), .045f, 620, L_STONE, 1.1f, false);
  // three stern lanterns, the middle one still trimmed
  for (int i = -1; i <= 1; i++) { F k = i ? .62f : 1.f; V3 o = at(i * 1.45f, topY(i * 1.45f) + .02f, -.10f); part("lantern", [=](V3 p) { V3 q = (p - o) / k; F y = q.y, r = len(V2(q.x, q.z)), a = atan2f(q.x, q.z), kk = TAU / 6, oct = r * cosf(a - roundf(a / kk) * kk); F R = mix(.20f, .27f, sat((y - .32f) / .5f)); F d = smax(oct - R, fabsf(y - .58f) - .26f, .015f); d = min(d, smax(oct - R - .035f, min(fabsf(y - .31f), fabsf(y - .85f)) - .03f, .01f)); F cr = fabsf(sinf((a) * 3 + PI / 2)); d = min(d, smax(oct - R - .015f, max(fabsf(y - .58f) - .27f, .022f - (r * fabsf(sinf(a - (floorf(a / kk) + .5f) * kk)) < .02f ? .03f : 0)), .01f)); (void)cr; d = min(d, sCone(q, V3(0, .86f, 0), V3(0, 1.16f, 0), .27f, .04f)); d = min(d, sCone(q, V3(0, 1.1f, 0), V3(0, 1.34f, 0), .035f, .012f)); return min(d, sCone(q, V3(0, -.05f, 0), V3(0, .3f, 0), .05f, .10f)) * k; },
    [=](const Ctx &c) { V3 q = (c.p - o) / k; F y = q.y; if (y > .35f && y < .81f) { F a = atan2f(q.x, q.z), kk = TAU / 6, e = fabsf(a / kk - roundf(a / kk)) * 2; if (e < .86f) { Paint g; g.col = AMBER; g.emis = (i ? .10f : 1.f) * (1.1f - fabsf(y - .52f) * 1.6f); g.rough = .2f; g.layer = L_GLASS; g.scale = 2; return g; } } Paint o = mBrass(c); o.layer = L_BRASS; o.scale = 2; return o; }, o + V3(-.36f, -.1f, -.36f) * k, o + V3(.36f, 1.38f, .36f) * k, .022f * mix(1.f, k, .7f), i ? 200 : 380, L_BRASS, 2.f); }
  done(1.5f);
}

// ───────── a bow, upright, sailing into the street: hawse holes for eyes, bowsprit over your head
static void bow() {
  static Hull H; H = Hull(); H.L = 12.6f; H.B = 2.55f; H.D = 8.3f; H.sheer = .95f; H.stem = 3.4f; H.stemP = .62f; H.fine = 2.7f; H.full = .60f; H.vee = 2.6f; H.bil = .62f; H.N = 22; H.len = 3.1f; H.wline = 5.15f; H.row = .34f; H.lap = .042f; H.mess = .35f; H.seed = 11; H.up = true; H.band = V3(.05f, .12f, .10f); H.build();
  const F top = 7.05f, back = -2.9f; auto to = [=](V3 p) { return V3(p.x, top - p.y, p.z - back + .5f); }; auto fro = [=](V3 q) { return V3(q.x, top - q.y, q.z + back - .5f); }; const F zc = .5f; const Hull *K = &H;
  auto keep = [=](V3 q) { return max(zc - q.z, q.y - top - .45f); };
  part("sides", [=](V3 p) { V3 q = to(p); F s = K->v(q); F d = smax(K->sides(q), keep(q), .02f); /* two wales */ F y = s; F w = min(fabsf(y - .30f), fabsf(y - .52f)); d = smin(d, smax(K->skin(q) - .11f, max((w - .014f) * 8.f, zc - q.z), .02f), .02f); return d * .8f; }, [=](const Ctx &c) { V3 q = to(c.p); Ctx k = c; k.n = V3(c.n.x, -c.n.y, c.n.z); Paint o = K->sidesPaint(c, q, GRAIN_Z); return o; }, V3(-3.f, -.45f, back - .1f), V3(3.f, top + .3f, 4.3f), .046f, 3000, L_WOOD | GRAIN_Z, 1.f);
  part("copper", [=](V3 p) { V3 q = to(p); return smax(K->roof(q), keep(q), .02f) * .8f; }, [=](const Ctx &c) { V3 q = to(c.p); Paint o = K->roofPaint(c, q, GRAIN_Z); return o; }, V3(-3.f, -.45f, back - .1f), V3(3.f, 3.2f, 4.0f), .046f, 1100, L_SILVER, 2.4f);
  part("bones", [=](V3 p) { V3 q = to(p); F r = K->look(K->S, q.y, q.z); F st = smax(fabsf(q.x) - .14f, fabsf(r - .10f) - .20f, .03f); st = smax(st, .3f - q.z, .02f); /* cap rail, broken in one place */ F g = q.y - K->gun(clamp(q.z / (H.L * .5f), -1, 1)); F gw = smax(fabsf(K->skin(q) - .03f) - .12f, fabsf(g) - .075f, .02f); /* stanchions and upper rail */ F u = q.z / .72f, m = (fract(u) - .5f) * .72f; F sta = max(max(fabsf(K->skin(q) + .02f) - .05f, fabsf(m) - .05f), max(g, -.78f - g)); F up = smax(fabsf(K->skin(q) + .02f) - .09f, fabsf(g + .78f) - .05f, .02f); F br = -(len(V3(q.x - 2.0f, g + .5f, q.z - 2.6f) * V3(.6f, 1, .8f)) - .75f); F d = min(st, min(gw, max(min(sta, up), br))); d = max(d, zc - q.z); /* catheads */ V3 s(fabsf(q.x), q.y, q.z); d = min(d, sBox(s - V3(2.35f, -.12f, 3.35f), V3(.85f, .10f, .10f), .02f)); return d * .85f - .012f * noise(p * 3); },
    [=](const Ctx &c) { Paint o = wood(c, OAK * .8f); o.layer = L_WOOD | GRAIN_Z; return o; }, V3(-3.3f, -.45f, back - .1f), V3(3.3f, top + 1.3f, 4.6f), .038f, 1500, L_WOOD | GRAIN_Z, 1.2f);
  // the after end, boarded up
  part("board", [=](V3 p) { V3 q = to(p); F d = max(K->skin(q) + .03f, fabsf(q.z - zc - .02f) - .09f); return max(d, q.y - top - .4f) - .02f * (fract(p.x / .3f) > .1f); }, [](const Ctx &c) { return wood(c); }, V3(-2.8f, -.42f, back - .15f), V3(2.8f, top, back + .2f), .055f, 220, L_WOOD, 1);
  // bowsprit with its lamp, bobstay, jackstay, a net slung under it
  V3 a = fro(V3(0, -.55f, 3.6f)), b(0, 9.0f, 7.4f); part("sprit", [=](V3 p) { F d = sCone(p, a, b, .19f, .10f); Frame f = frame(a, b); V3 q = f.to(p); for (F y : {1.2f, 1.35f, 2.9f, 3.0f, 4.1f}) d = min(d, len(V2(len(V2(q.x, q.z)) - mix(.19f, .10f, y / f.L), q.y - y)) - .035f); return d - .01f * noise(p * 4); }, [](const Ctx &c) { Paint o = wood(c, OAK * 1.2f); return o; }, V3(-.3f, a.y - .3f, a.z - .3f), V3(.3f, 9.3f, 7.7f), .034f, 330, L_WOOD | GRAIN_Z, 1.2f);
  V3 tip = mix(a, b, .93f); rope({tip, mix(tip, fro(V3(0, 3.2f, 4.9f)), .5f) + V3(0, -.10f, 0), fro(V3(0, 3.2f, 4.9f))}, .035f, 5, tarred, L_ROPE, 3, 4); for (int sd = -1; sd <= 1; sd += 2) rope({mix(a, b, .8f), fro(V3(sd * 1.9f, -.05f, 3.7f))}, .028f, 4, tarred, L_ROPE, 3, 4);
  { V3 o = mix(a, b, .86f) + V3(0, -.62f, 0); rope({o + V3(0, .55f, 0), o + V3(0, .16f, 0)}, .014f, 4, tarred, L_ROPE, 3, 2); part("lamp", [=](V3 p) { V3 q = p - o; F y = q.y, r = len(V2(q.x, q.z)); F d = smax(r - .125f + .03f * fabsf(y) / .17f, fabsf(y) - .16f, .02f); d = min(d, smax(r - .14f, min(fabsf(y - .17f), fabsf(y + .17f)) - .025f, .01f)); F an = atan2f(q.x, q.z), k = TAU / 4, u = r * fabsf(sinf(an - roundf(an / k) * k)); d = min(d, max(max(u - .012f, r - .145f), fabsf(y) - .17f)); return min(d, sCone(q, V3(0, .17f, 0), V3(0, .30f, 0), .11f, .03f)); }, [=](const Ctx &c) { F y = c.p.y - o.y; if (fabsf(y) < .14f && len(V2(c.p.x - o.x, c.p.z - o.z)) < .128f) { Paint g; g.col = AMBER; g.emis = 1; g.layer = L_GLASS; g.scale = 2; return g; } Paint o2 = mBrass(c); return o2; }, o - V3(.2f, .25f, .2f), o + V3(.2f, .35f, .2f), .015f, 260, L_BRASS, 2); }
  // eyes: the hawse holes, lit from inside, a hawser weeping out of one of them
  for (int sd = -1; sd <= 1; sd += 2) { F y = 1.95f, z = 4.55f, x = H.w(y, z); V3 o = fro(V3(sd * (x + .05f), y, z)); Xf E{o, sd * .95f, -.10f}; portlight(E, .24f, 1.f); part("cheek", [=](V3 p) { V3 q = E.to(p); F r = len(V2(q.x, q.y * .85f)); return smax(fabsf(r - .37f) - .07f, fabsf(q.z + .05f) - .12f, .03f); }, [](const Ctx &c) { return wood(c, OAK * .7f); }, o - V3(.6f), o + V3(.6f), .035f, 200, L_WOOD, 1.3f);
    if (sd < 0) rope({E.at(V3(0, -.05f, -.05f)), E.at(V3(0, -.10f, .22f)), E.at(V3(0, -.9f, .16f)), V3(o.x - .15f, 2.2f, o.z + .10f), V3(o.x - .45f, .35f, o.z + .5f), V3(o.x - .9f, .06f, o.z + 1.0f)}, .055f, 6, hemp, L_ROPE, 2.4f, 4); }
  // windows and door in her side
  Fn skin = [=](V3 p) { return K->skin(to(p)); };
  for (int sd = -1; sd <= 1; sd += 2) { Xf W = onto(skin, V3(sd * 2.4f, 3.05f, -.1f), .14f, .5f); F w = .36f, sp = .58f; partAt(W, "cheek", [=](V3 p) { return smax(ogive(V2(p.x, p.y), w + .09f, sp), max(p.z + .02f, max(-.6f - p.z, -.1f - p.y)), .02f); }, [](const Ctx &c) { return wood(c, OAK * .9f); }, V3(-.55f, -.12f, -.62f), V3(.55f, 1.4f, .02f), .032f, 130, L_WOOD | GRAIN_Z, 1.2f); window(W, w, sp, sd < 0 ? BOTTLES : SKINPANE, sd < 0 ? .9f : .6f, .5f, .25f, .13f); portlight(onto(skin, V3(sd * 2.5f, 5.15f, -.75f), .03f), .14f, .6f); }
  { Xf D = onto(skin, V3(2.2f, .9f, .25f), .30f, 0); D.o.y = .05f; F w = .50f, sp = 1.15f, tp = ogiveTop(w, sp); partAt(D, "porch", [=](V3 p) { V2 q(p.x, p.y); F ad = ogive(q, w, sp); F l = fract(p.z / .22f + 9); F d = smax(fabsf(ad - .06f) - .05f - .02f * l, max(-p.y - .25f, max(p.z - .16f, -1.1f - p.z)), .015f); d = min(d, sBox(p - V3(0, tp + .10f, -.25f), V3(.05f, .16f, .42f), .02f)); return min(d, sBox(p - V3(0, -.03f, .35f), V3(.62f, .09f, .32f), .03f)); }, [](const Ctx &c) { return wood(c, OAK * .8f); }, V3(-.75f, -.25f, -1.1f), V3(.75f, tp + .32f, .72f), .028f, 520, L_WOOD | GRAIN_Z, 1.2f); Xf E = D; E.o = D.at(V3(0, .05f, -.08f)); door(E, w, sp, 1); }
  // name boards
  for (int sd = -1; sd <= 1; sd += 2) { F y = .55f, z = 3.9f, x = H.w(y, z); partAt(Xf{fro(V3(sd * (x + .06f), y - .10f, z)), sd * 1.02f, -.12f, sd * .10f}, "name", [=](V3 p) { F d = sBox(p, V3(.80f, .13f, .03f), .02f); F cu = .5f * noise(V3(floorf(p.x / .085f) * 7.3f + sd, floorf(p.y / .075f) * 3.1f, 4)); d += .012f * ss(.02f, .1f, cu) * ss(.105f, .09f, fabsf(p.y)) * ss(.72f, .70f, fabsf(p.x)); return d; }, [](const Ctx &c) { Paint o = mPlaster(c, V3(.42f, .38f, .27f)); o.col = mix(o.col, hex(0x17130e), ss(.0f, .25f, -c.cv)); return o; }, V3(-.85f, -.16f, -.05f), V3(.85f, .16f, .05f), .018f, 260, L_WOOD | GRAIN_X, 2); }
  part("chocks", [=](V3 p) { V3 q = to(p); F d = max(K->skin(V3(q.x, min(q.y, top - .1f), q.z)) - .16f, max(p.y - .30f - .12f * noise(p * 1.3f), zc - q.z)); return stones(p, d, .44f) * .8f; }, ballast, V3(-3.f, -.35f, back - .1f), V3(3.f, .7f, 4.0f), .05f, 520, L_STONE, 1.1f, false);
  done(1.5f);
}

// ───────── boats stood on end, shoulder to shoulder: the oldest houses, tall and thin as prayers
static void ogives() {
  static Hull A, B2; A = Hull(); A.L = 13.2f; A.B = 1.32f; A.D = 1.55f; A.sheer = 0; A.stem = 3.2f; A.stemP = .7f; A.fine = 2.5f; A.full = .74f; A.vee = 2.1f; A.bil = .7f; A.N = 7; A.len = 2.6f; A.copper = .55f; A.mess = .6f; A.lap = .04f; A.seed = 21; A.build(); B2 = A; B2.L = 9.8f; B2.B = 1.15f; B2.D = 1.35f; B2.seed = 25; B2.build();
  struct One { const Hull *h; Xf x; int id; }; const One U[2] = {{&A, Xf{V3(-.98f, 0, -.35f), .06f, -PI / 2 + .02f}, 0}, {&B2, Xf{V3(1.42f, 0, .10f), -.24f, -PI / 2 - .02f, .015f}, 1}};
  for (auto &u : U) { const Hull *K = u.h; Xf X = u.x; F hh = K->L * .5f; int id = u.id;
    partAt(X, "sides", [=](V3 p) { return smax(K->sides(p), max(-.35f - p.z, .17f - p.y), .02f) * .85f; }, [=](const Ctx &c) { return K->sidesPaint(c, c.p, 0); }, V3(-K->B - .2f, .1f, -.4f), V3(K->B + .2f, K->D * .8f, hh + .1f), .036f, 1100, L_WOOD, 1.f);
    partAt(X, "roof", [=](V3 p) { return smax(K->roof(p), -.35f - p.z, .02f) * .85f; }, [=](const Ctx &c) { return K->roofPaint(c, c.p, 0); }, V3(-K->B - .2f, .3f, -.4f), V3(K->B + .2f, K->D + .2f, hh + .1f), .045f, 420, L_SILVER, 2.4f);
    partAt(X, "bones", [=](V3 p) { return smax(K->bones(p), -.35f - p.z, .02f); }, [=](const Ctx &c) { return K->bonesPaint(c, c.p, 0); }, V3(-K->B - .3f, -.3f, -.4f), V3(K->B + .3f, K->D + .3f, hh + .25f), .032f, 560, L_WOOD, 1.2f);
    // the front boarded with upright planks, set a hand's breadth inside the gunwale
    F dy = id ? .95f : .12f, dw = id ? .46f : .50f, ds = id ? 1.05f : 1.20f; partAt(X, "front", [=](V3 p) { int b = (int)floorf(p.x / .24f + 20); F k = fract(p.x / .24f + 20); F d = max(K->skin(V3(p.x, .05f, p.z)) + .02f, fabsf(p.y - .10f) - .045f - .022f * rnd(b, id) - .022f * ss(.0f, .09f, min(k, 1 - k))); d = smax(d, -.35f - p.z, .02f); F op = ogive(V2(p.x, p.z - dy), dw + .02f, ds); op = max(op, dy - p.z); if (!id) op = min(op, max(ogive(V2(p.x, p.z - 2.95f), .33f, .62f), 2.95f - p.z)); return smax(d, -op, .01f) * .9f; }, [=](const Ctx &c) { return wood(c, OAK * (.7f + .8f * rnd((int)floorf(c.p.x / .24f + 20), id + 5))); }, V3(-K->B, -.05f, -.4f), V3(K->B, .3f, hh), .030f, 620, L_WOOD, 1.f);
  }
  auto face = [&](int i, F x, F z, F out) { Xf X = U[i].x; Xf r{X.at(V3(x, .04f - out, z)), X.yaw, X.pitch + PI / 2, X.roll}; return r; };
  door(face(0, 0, .12f, -.03f), .50f, 1.20f, 1); window(face(0, 0, 2.95f, .0f), .33f, .62f, SKINPANE, .85f, .5f, .25f, .12f); window(face(1, 0, .95f, .0f), .46f, 1.05f, BOTTLES, 1, .42f, .35f, .13f); portlight(face(1, 0, 3.15f, .02f), .15f, .7f);
  // hood over the door, loft beam with its block and lamp
  partAt(face(0, 0, .12f, 0), "hood", [](V3 p) { F ad = ogive(V2(p.x, p.y), .50f, 1.20f); F d = smax(fabsf(ad - .07f) - .055f, fabsf(p.z - .10f) - .24f, .02f); d = min(d, sBox(p - V3(0, -.10f, .42f), V3(.66f, .10f, .34f), .03f)); return d - .008f * noise(p * 6); }, [](const Ctx &c) { if (c.p.y < .03f) return ballast(c); return wood(c, OAK * .8f); }, V3(-.75f, -.25f, -.2f), V3(.75f, 2.25f, .8f), .026f, 420, L_WOOD | GRAIN_Z, 1.3f);
  { Xf F0 = face(0, .02f, 4.62f, 0); V3 e = F0.at(V3(0, .22f, 1.15f)); part("beam", [=](V3 p) { V3 q = F0.to(p); F d = sBox(rx(q, .18f) - V3(0, 0, .45f), V3(.075f, .085f, .85f), .02f); d = min(d, sBox(q - V3(0, -.12f, 1.05f), V3(.045f, .11f, .07f), .03f)); return d; }, [](const Ctx &c) { return wood(c, OAK); }, F0.o - V3(.3f, .4f, .6f), F0.o + V3(.3f, .7f, 1.5f), .026f, 120, L_WOOD | GRAIN_Z, 1.3f); V3 l(e.x, 3.05f, e.z); rope({e + V3(0, -.25f, 0), l + V3(0, .3f, 0)}, .016f, 4, hemp, L_ROPE, 4, 3);
    part("lamp", [=](V3 p) { V3 q = p - l; F y = q.y, r = len(V2(q.x, q.z)); F d = smax(r - .135f + .03f * fabsf(y) / .17f, fabsf(y) - .18f, .02f); d = min(d, smax(r - .15f, min(fabsf(y - .19f), fabsf(y + .19f)) - .025f, .01f)); F an = atan2f(q.x, q.z), k = TAU / 4, u = r * fabsf(sinf(an - roundf(an / k) * k)); d = min(d, max(max(u - .012f, r - .155f), fabsf(y) - .19f)); return min(d, sCone(q, V3(0, .19f, 0), V3(0, .33f, 0), .12f, .03f)); }, [=](const Ctx &c) { F y = c.p.y - l.y; if (fabsf(y) < .16f && len(V2(c.p.x - l.x, c.p.z - l.z)) < .138f) { Paint g; g.col = AMBER; g.emis = 1; g.layer = L_GLASS; g.scale = 2; return g; } return mBrass(c); }, l - V3(.2f, .25f, .2f), l + V3(.2f, .36f, .2f), .015f, 280, L_BRASS, 2); }
  // lashed together at the shoulders
  for (int i = 0; i < 3; i++) { F y = 2.6f + i * .10f; vector<V3> k; for (int j = 0; j <= 12; j++) { F a = j / 12.f * TAU; k.push_back(V3(.28f + sinf(a) * (1.42f - .02f * i), y + .03f * sinf(a * 3 + i), -.75f + cosf(a) * .88f)); } rope(k, .030f, 4, hemp, L_ROPE, 3, 2); }
  part("footing", [=](V3 p) { F d = max(fabsf(p.x - .2f) - 2.35f, fabsf(p.z + .75f) - .95f); F dr = max(fabsf(p.x + .98f) - .62f, -p.z - .3f); d = smax(max(d, p.y - .30f - .14f * noise(p * 1.3f + V3(4))), -dr, .05f); return stones(p, d, .40f) * .8f; }, ballast, V3(-2.6f, -.35f, -2.f), V3(2.9f, .6f, .6f), .045f, 560, L_STONE, 1.1f, false);
  done(1.3f);
}

// ───────── the inside of an overturned ship, four metres of it. Set end to end they make a nave
static void vault() {
  static Hull H; H = Hull(); H.L = 400; H.B = 5.75f; H.D = 10.4f; H.sheer = 0; H.vee = 1.95f; H.bil = .80f; H.N = 19; H.len = 2.05f; H.seed = 5; H.build(); const Hull *K = &H; const F Z = 2.02f; const F G = 13.2f; // girth of a side in metres
  part("planks", [=](V3 p) {
    F s = K->skin(p); if (s > .6f) return s - .2f; if (s < -.6f) return -s - .2f; Hull::Pl a = K->plank(p, K->N, K->len); F v = K->v(p), rh = G / K->N; F d = fabsf(s - .02f - .05f * a.k) - .035f; F gone = .10f + .34f * ss(.30f, .62f, v) + .10f * noise(V3(p.x * .3f, p.y * .3f, 8)); if (p.x < 0) gone += .10f * ss(.3f, .6f, v);
    if (a.h < gone) d = max(d, min(a.seam, min(a.k, 1 - a.k) * rh)) + .015f; else if (a.h > .93f) d = max(d, .25f + .5f * noise(p * 3.f) - a.seam + (a.h - .93f) * 4); d = smax(d, fabsf(p.z) - Z, .02f); return max(d, -.1f - p.y) * .85f; },
    [=](const Ctx &c) { Hull::Pl a = K->plank(c.p, K->N, K->len); F s = K->skin(c.p), v = K->v(c.p); Paint o = wood(c, OAK * (.7f + .7f * a.h)); if (s > .05f && v > .42f) return patina(c, a.h); o.layer = L_WOOD | GRAIN_Z; o.scale = 1.f; return o; }, V3(-6.1f, -.1f, -2.06f), V3(6.1f, 10.8f, 2.06f), .052f, 4300, L_WOOD | GRAIN_Z, 1.f).lip = 1.6f;
  part("frames", [=](V3 p) { F s = K->skin(p), z = fabsf(p.z) - 1.01f, v = K->v(p); F j = fract(v * 3.1f + (p.x > 0 ? .3f : .8f)); F thick = .15f + .02f * (j < .5f); F d = smax(fabsf(s + .17f) - .17f, fabsf(z) - thick, .02f); d = min(d, smax(fabsf(s + .20f) - .15f, max(fabsf(z - .20f * (j < .5f ? 1 : -1)) - .09f, fabsf(j - .25f - (j > .5f ? .5f : 0)) * 3.2f - .9f), .02f));
    for (F y : {.26f, .50f, .72f}) { F u = (v - y) * K->D * .8f; d = min(d, smax(fabsf(s + .40f) - .10f, fabsf(u) - .13f, .02f)); } /* keelson within, keel without */ d = min(d, sBox(p - V3(0, K->D - .52f, 0), V3(.22f, .20f, 9), .02f)); d = min(d, sBox(p - V3(0, K->D + .12f, 0), V3(.12f, .26f, 9), .02f)); d = smax(d, fabsf(p.z) - Z, .02f); return max(d, -.2f - p.y) * .9f - .012f * noise(p * 2.f); },
    [=](const Ctx &c) { Paint o = wood(c, OAK * .85f); if (c.p.y > K->D) { Paint m = mBarnacle(c); m.col = m.col * .7f; m.layer = L_BARNACLE; m.scale = 1.5f; return m; } if (fabsf(c.n.z) < .5f && fabsf(fabsf(c.p.z) - 1.01f) > .35f) { o.layer = L_WOOD | GRAIN_Z; o.scale = 1.1f; } return o; }, V3(-6.1f, -.2f, -2.06f), V3(6.1f, 10.9f, 2.06f), .052f, 2300, L_WOOD, 1.1f).lip = 1.5f;
  part("plinth", [=](V3 p) { F d = max(fabsf(fabsf(p.x) - 5.62f) - .46f, max(p.y - .48f - .10f * noise(p * 1.2f), fabsf(p.z) - Z)); return stones(p, d, .44f) * .8f; }, ballast, V3(-6.3f, -.35f, -2.06f), V3(6.3f, .8f, 2.06f), .05f, 700, L_STONE, 1.1f, false);
  done(2.2f, true, 96);
}

// ───────── a gate: two ribs that met in a keel, turned over, with her rigging still holding her up
static void arch() {
  const F w = 2.7f, sp = 1.55f, top = ogiveTop(w, sp); auto ang = [=](V3 p) { F c = w * .85f; return p.y < sp ? (p.y - sp) : atan2f(p.y - sp, fabsf(p.x) + c) * (w + c); };
  part("ribs", [=](V3 p) { F ad = ogive(V2(p.x, p.y), w, sp), u = ang(p); F j = fract(u / 2.6f + (p.x > 0 ? .1f : .55f)); F side = j < .5f ? 1.f : -1.f; F d = smax(fabsf(ad - .22f) - .20f, fabsf(p.z) - .13f, .02f); d = min(d, smax(smax(fabsf(ad - .24f) - .25f, fabsf(p.z - side * .22f) - .12f, .02f), fabsf(j - (j < .5f ? .25f : .75f)) * 2.6f - .60f, .02f));
    d = min(d, sBox(p - V3(0, top + .36f, 0), V3(.17f, .30f, .85f), .03f)); d = min(d, sBox(p - V3(0, top - .28f, 0), V3(.62f, .11f, .10f), .03f)); /* bolts */ F b = (fract(u / .65f) - .5f) * .65f; d = min(d, len(V3(b, ad - .24f, fabsf(p.z) - .33f)) - .045f); d = max(d, -.3f - p.y); d += .03f * ss(.8f, .97f, ridge(p * V3(1.4f, .5f, 1.4f), 2)); return d * .85f - .012f * noise(p * 2.5f); },
    [=](const Ctx &c) { Paint o = wood(c, OAK * .9f); if (c.p.y < .9f + .5f * noise(c.p * 1.7f)) o = barnOn(c, o, .9f, 1.8f); return o; }, V3(-3.3f, -.3f, -.9f), V3(3.3f, top + .72f, .9f), .036f, 2300, L_WOOD, 1.1f);
  part("feet", [](V3 p) { V3 q(fabsf(p.x) - 2.95f, p.y, p.z); F d = sBox(q - V3(0, .12f, 0), V3(.50f, .36f, .48f), .06f); return stones(p + V3(3), d, .5f) * .85f; }, ballast, V3(-3.7f, -.35f, -.7f), V3(3.7f, .7f, .7f), .042f, 420, L_STONE, 1.1f, false);
  // shrouds and ratlines
  for (int sd = -1; sd <= 1; sd += 2) { V3 t(sd * .45f, top + .30f, 0); V3 g[3]; for (int i = 0; i < 3; i++) g[i] = V3(sd * (3.55f + .78f * i), .02f, -.35f + .20f * i); for (auto &q : g) rope({q, mix(q, t, .5f) + V3(0, -.05f, 0), t}, .030f, 4, tarred, L_ROPE, 3, 2); for (int k = 1; k < 13; k++) { if (rnd(k, sd + 3) < .16f) continue; F u = k / 14.5f; V3 a = mix(g[0], t, u), b = mix(g[2], t, u); F sag = rnd(k, sd + 9) < .2f ? .16f : .03f; rope({a, mix(a, b, .5f) - V3(0, sag, 0), b}, .015f, 3, hemp, L_ROPE, 4, 2); } }
  // the lamp that says this way
  V3 l(0, top - 1.02f, .0f); rope({V3(0, top - .35f, 0), l + V3(0, .34f, 0)}, .016f, 4, tarred, L_ROPE, 3, 2);
  part("lamp", [=](V3 p) { V3 q = p - l; F y = q.y, r = len(V2(q.x, q.z)), a = atan2f(q.x, q.z), kk = TAU / 6, o6 = r * cosf(a - roundf(a / kk) * kk); F d = smax(o6 - .17f + .04f * sat(-y / .2f), fabsf(y) - .21f, .015f); d = min(d, smax(o6 - .20f, min(fabsf(y - .22f), fabsf(y + .22f)) - .025f, .01f)); F u = r * fabsf(sinf(a - (floorf(a / kk) + .5f) * kk)); d = min(d, max(max(u - .013f, r - .20f), fabsf(y) - .22f)); d = min(d, sCone(q, V3(0, .22f, 0), V3(0, .38f, 0), .17f, .03f)); return min(d, sTorus(V3(q.x, q.z, q.y - .42f), .045f, .012f)); },
    [=](const Ctx &c) { F y = c.p.y - l.y; F r = len(V2(c.p.x - l.x, c.p.z - l.z)); if (fabsf(y) < .19f && r < .185f) { Paint g; g.col = AMBER; g.emis = 1.05f - fabsf(y + .05f) * 1.8f; g.layer = L_GLASS; g.scale = 2; g.rough = .2f; return g; } return mBrass(c); }, l - V3(.26f, .3f, .26f), l + V3(.26f, .5f, .26f), .017f, 420, L_BRASS, 2);
  done(1.2f);
}

// ───────── the wheel window: a ship's wheel twice as tall as a man, glazed. Twelve herring swim round it
static void rose() {
  const F R = 2.95f, cy = 0; const V3 C(0, 0, 0); static const int hole = 2; // one light was never mended
  part("wheel", [=](V3 p) { V3 q = p - C; F r = len(V2(q.x, q.y)), a = atan2f(q.x, q.y), k = TAU / 12, an = a - roundf(a / k) * k; F d = smax(fabsf(r - R) - .17f, fabsf(q.z) - .20f, .03f); d = min(d, smax(fabsf(r - R) - .23f, fabsf(q.z) - .09f, .02f)); d = min(d, smax(fabsf(r - 1.22f) - .085f, fabsf(q.z) - .13f, .02f)); d = min(d, smax(r - .40f, fabsf(q.z) - .24f, .04f)); d = min(d, sEll(V3(q.x, q.y, fabsf(q.z) - .24f), V3(.20f, .20f, .10f)));
    /* spokes, turned on a lathe, going on through the rim as handles */ F sx = sinf(an) * r, sy = cosf(an) * r; F t = .052f + .026f * expf(-powf((sy - .72f) / .12f, 2.f)) + .030f * expf(-powf((sy - 2.0f) / .22f, 2.f)) + (sy > R ? .024f * ss(R + .12f, R + .28f, sy) - .02f * ss(R + .02f, R + .1f, sy) * ss(R + .22f, R + .1f, sy) : 0); d = smin(d, smax(len(V2(sx, q.z)) - t, max(.3f - sy, sy - R - .56f), .05f), .02f);
    /* pegs on the rim */ F m = a - (floorf(a / k) + .5f) * k; d = min(d, len(V3(sinf(m) * r, cosf(m) * r - R, fabsf(q.z) - .20f)) - .05f); return d * .85f - .006f * noise(p * 6); },
    [=](const Ctx &c) { Paint w = wood(c, OAK * 1.1f), g = mGilt(c, .75f); g.col = g.col * .7f; g.layer = L_GILT; g.scale = 2; F r = len(V2(c.p.x, c.p.y - cy)); if (fabsf(fabsf(c.p.z)) < .11f && fabsf(r - R) > .16f && fabsf(r - R) < .27f) return mBrass(c); return mixP(w, g, ss(-.05f, .2f, fbm(c.p * 2.f + V3(3)) + edgeW(c) * .4f)); }, V3(-3.7f, cy - 3.7f, -.42f), V3(3.7f, cy + 3.7f, .42f), .030f, 3400, L_WOOD, 1.4f);
  // the glass, sector by sector
  for (int side = 0; side < 2; side++) for (int i = 0; i < 12; i++) { F a0 = (i + .02f) * TAU / 12, a1 = (i + .98f) * TAU / 12; F zz = side ? -.012f : .012f; auto pt = [=](F u, F v, F r0, F r1) { F a = side ? mix(a1, a0, u) : mix(a0, a1, u), r = mix(r0, r1, v); return C + V3(sinf(a) * r, cosf(a) * r, zz); };
    auto col = [=](const Ctx &c) { V3 q = c.p - C; F r = len(V2(q.x, q.y)); Paint o; F n = fbm(V3(q.x * 1.3f, q.y * 1.3f, 4)); V3 t = mix(WINE, V3(.9f, .16f, .04f), sat(.25f + n)); if (r < 1.2f) t = mix(AMBER, V3(1, .62f, .2f), n + .5f); else if (r > R - .55f) t = mix(t, i & 1 ? GREEN * .7f : AMBER, .8f); o.col = t; o.emis = (.42f + .58f * expf(-r * r * .16f)) * (.75f + .5f * rnd(i, 5)); o.rough = .2f; o.sss = .6f; o.layer = r < 1.2f ? L_BOTTLES_ : L_PANES_; o.scale = .75f; return o; };
    if (i != hole) sheet(3, 5, [=](F u, F v) { return pt(u, v, 1.24f, R - .14f); }, col, L_PANES_, .75f, false); sheet(2, 2, [=](F u, F v) { return pt(u, v, .34f, 1.20f); }, col, L_BOTTLES_, .9f, false);
    if (i != hole) { F am = (i + .5f) * TAU / 12; V3 o = C + V3(sinf(am) * 2.02f, cosf(am) * 2.02f, side ? -.03f : .03f); V3 tx(cosf(am), -sinf(am), 0), ty(sinf(am), cosf(am), 0); F sg = side ? -1.f : 1.f; /* a herring, nose to the next one's tail */
      sheet(6, 2, [=](F u, F v) { F x = (u - .5f) * .86f; F h = .115f * powf(sinf(PI * clamp(u * .93f + .04f, 0, 1)), .7f); if (u > .84f) h = mix(.035f, .13f, (u - .84f) / .16f); F y = (v - .5f) * 2 * h + .10f * cosf(x * 1.3f) - .1f; return o + tx * (-x * sg) + ty * y; }, [=](const Ctx &) { Paint g; g.col = PALE; g.emis = .95f; g.rough = .2f; g.layer = L_SCALE; g.scale = 2.4f; return g; }, L_SCALE, 2.4f, false); } }
  done(1.4f, false);
}

// what holds the wheel up when it is not in a wall
static void cradle() {
  const F R = 2.95f, cy = 4.55f;
  part("cradle", [=](V3 p) { V3 q(fabsf(p.x), p.y, p.z); static Tube t = spline({V3(1.7f, -.3f, 0), V3(2.9f, 1.4f, 0), V3(3.45f, 3.4f, 0), V3(3.50f, 5.4f, 0), V3(3.05f, 7.3f, 0)}, {.26f, .24f, .21f, .18f, .12f}, 8); F d = t(q); d = smax(d, fabsf(p.z) - .17f, .03f); d = min(d, smax(t(q + V3(0, 0, .26f)) - .02f, max(fabsf(p.z + .26f) - .11f, q.y - 4.6f), .03f)); d = max(d, (p.x > 0 ? p.y - 6.2f - .4f * noise(p * 3.f) : p.y - 7.4f)); d = max(d, -(len(V2(p.x, p.y - cy)) - R - .10f)); d = min(d, sBox(p - V3(0, .72f, -.05f), V3(1.9f, .16f, .22f), .04f)); return d * .85f - .012f * noise(p * 3.f); }, [](const Ctx &c) { return wood(c, OAK * .8f); }, V3(-3.8f, -.3f, -.5f), V3(3.8f, 7.6f, .4f), .040f, 900, L_WOOD, 1.1f);
  part("bed", [](V3 p) { F d = sBox(p - V3(0, .1f, 0), V3(2.7f - .3f * p.y, .50f + .16f * noise(p * .9f), .72f), .1f); return stones(p, d, .5f) * .8f; }, ballast, V3(-3.2f, -.35f, -1.f), V3(3.2f, 1.1f, 1.f), .05f, 520, L_STONE, 1.1f, false);
  done(1.2f);
}

// ───────── a mast in the square with the parish bells on it
static void belfry() {
  part("mast", [](V3 p) { F d = sCone(p, V3(0, -.3f, 0), V3(.12f, 11.6f, 0), .25f, .09f); F y = p.y; for (F b : {2.2f, 2.35f, 3.4f, 6.2f, 6.32f, 8.9f}) d = min(d, len(V2(len(V2(p.x - .01f * y, p.z)) - mix(.24f, .1f, y / 11.6f), y - b)) - .045f); /* tabernacle */ V3 q(fabsf(p.x), p.y, fabsf(p.z)); d = min(d, sBox(q - V3(.34f, .85f, .18f), V3(.09f, 1.1f, .13f), .02f)); d = min(d, sBox(p - V3(0, 1.5f, 0), V3(.52f, .07f, .30f), .02f));
    /* the bell beam and its knees */ V3 g = p - V3(.03f, 5.35f, 0); d = min(d, sBox(rz(g, .03f), V3(1.35f, .10f, .11f), .02f)); d = min(d, sCap(V3(fabsf(g.x), g.y, g.z), V3(.12f, -.75f, 0), V3(.78f, -.08f, 0), .06f)); /* yard */ d = min(d, sCone(p, V3(-1.9f, 9.0f, .12f), V3(1.8f, 9.5f, .12f), .075f, .055f)); /* furled sail */ V3 f = p - V3(-.05f, 9.16f, .16f); f = rz(f, -.134f); F lump = .15f + .045f * sinf(f.x * 9) + .03f * noise(p * 5.f); d = min(d, smax(len(V2(f.y + .06f, f.z)) - lump, fabsf(f.x) - 1.5f, .08f)); return d * .85f - .01f * noise(p * 3); },
    [](const Ctx &c) { V3 f = c.p - V3(-.05f, 9.16f, .16f); f = rz(f, -.134f); if (fabsf(f.x) < 1.52f && len(V2(f.y + .06f, f.z)) < .25f && c.p.y > 8.6f) { Paint o = mClothDark(c); o.col = mix(hex(0x6b6654), hex(0x9a917a), sat(.5f + fbm(c.p * 4.f))) * .7f; o.layer = L_CLOTH; o.scale = 3; return o; } return wood(c, OAK * 1.1f); }, V3(-2.1f, -.3f, -.5f), V3(2.1f, 11.8f, .6f), .036f, 1700, L_WOOD, 1.2f);
  // crow's nest
  part("nest", [](V3 p) { V3 q = p - V3(.07f, 6.95f, 0); F r = len(V2(q.x, q.z)), a = atan2f(q.x, q.z), k = TAU / 11, an = a - roundf(a / k) * k; F d = smax(r - .86f, fabsf(q.y) - .05f, .015f); d = min(d, len(V2(r - 1.0f, q.y - .82f)) - .045f); d = min(d, len(V2(r - .93f, q.y - .42f)) - .028f); F t = q.y / .82f; d = min(d, max(len(V2(sinf(an) * r, cosf(an) * r - mix(.84f, 1.0f, t))) - .032f, fabsf(q.y - .41f) - .42f)); F br = .35f + .3f * noise(p * 3.f) - len(V3(q.x + .8f, q.y - .75f, q.z - .5f) * V3(1, .8f, 1)); d = max(d, br); for (int i = 0; i < 4; i++) { F b = i * PI / 2 + .4f; d = min(d, sCap(q, V3(sinf(b) * .16f, -.75f, cosf(b) * .16f), V3(sinf(b) * .74f, -.05f, cosf(b) * .74f), .04f)); } return d; }, [](const Ctx &c) { return wood(c, OAK); }, V3(-1.1f, 6.0f, -1.15f), V3(1.25f, 8.0f, 1.15f), .030f, 1100, L_WOOD, 1.4f);
  auto bell = [](V3 o, F s, F tilt) { Xf B{o, 0, 0, tilt, s}; partAt(B, "bell", [](V3 p) { F y = -p.y; F r = len(V2(p.x, p.z)); static Tube pr = spline({V3(0, 0, 0), V3(.17f, .015f, 0), V3(.235f, .12f, 0), V3(.27f, .38f, 0), V3(.34f, .62f, 0), V3(.45f, .76f, 0), V3(.475f, .80f, 0)}, {.022f, .024f, .024f, .024f, .028f, .038f, .022f}, 6); F d = pr(V3(r, y, 0)); for (F b : {.14f, .20f, .60f}) d = min(d, len(V2(r - (b < .3f ? .255f : .335f), y - b)) - .014f); d = min(d, sTorus(V3(p.x, p.z, p.y - .07f), .06f, .024f)); d = min(d, sCap(p, V3(0, -.05f, 0), V3(.03f, -.74f, 0), .02f)); return min(d, sSphere(p - V3(.03f, -.78f, 0), .065f)); }, [](const Ctx &c) { Paint o = mBellMetal(c); return o; }, V3(-.52f, -.9f, -.52f), V3(.52f, .16f, .52f), .022f, 700, L_BRASS, 2); };
  bell(V3(.95f, 5.10f, 0), 1.0f, .07f); bell(V3(-.86f, 5.06f, 0), .66f, -.10f); rope({V3(1.05f, 4.4f, .02f), V3(1.12f, 3.0f, .10f), V3(.9f, 1.6f, .18f), V3(.36f, 1.25f, .32f)}, .018f, 4, hemp, L_ROPE, 4, 4);
  // shrouds on two sides, with the rungs people went up by
  for (int g = 0; g < 4; g++) { F b = PI / 4 + g * PI / 2 + (g & 1 ? .12f : -.1f); V3 t(.07f + sinf(b) * .2f, 6.6f, cosf(b) * .2f), f[3]; for (int i = 0; i < 3; i++) { F e = b + (i - 1) * .27f; f[i] = V3(sinf(e) * 2.35f, .02f, cosf(e) * 2.35f); rope({f[i], mix(f[i], t, .5f) - V3(0, .05f, 0), t}, .026f, 4, tarred, L_ROPE, 3, 2); } if (g < 2) for (int k = 1; k < 14; k++) { if (rnd(k, g + 20) < .13f) continue; F u = k / 15.f; rope({mix(f[0], t, u), mix(f[1], t, u), mix(f[2], t, u)}, .014f, 3, hemp, L_ROPE, 4, 1); } }
  // a long pennant that streams up into the sea
  sheet(2, 14, [](F u, F v) { F w = mix(.34f, .05f, v); return V3(.12f + .25f * sinf(v * 5.2f) * v + (u - .5f) * w, 11.5f + v * 4.2f, .10f * sinf(v * 9 + u * 2) + .2f * v); }, [](const Ctx &c) { Paint o = mVelvet(c, V3(.12f, .012f, .018f)); o.sss = .5f; return o; }, L_CLOTH, 3);
  part("stones", [](V3 p) { F d = sBox(p - V3(0, .02f, 0), V3(1.05f, .30f, .95f), .12f); return stones(p, d, .48f) * .8f; }, ballast, V3(-1.35f, -.35f, -1.25f), V3(1.35f, .6f, 1.25f), .045f, 420, L_STONE, 1.1f, false);
  done(1.2f);
}

// ───────── a house that broke its moorings, seen from under: lamp still burning, ladder still down
static void aloft() {
  static Hull H; H = Hull(); H.L = 7.0f; H.B = 1.75f; H.D = 2.75f; H.sheer = .55f; H.seed = 31; H.N = 7; H.lap = .06f; H.mess = 1.5f; H.build(); const Hull *K = &H; Xf X{V3(0, 0, 0), .35f, .05f, -.07f};
  partAt(X, "sides", [=](V3 p) { return smax(smax(K->sides(p), -(K->skin(p) + .10f), .02f), -.12f - p.y, .02f) * .85f; }, [=](const Ctx &c) { if (K->skin(c.p) < -.06f) return candlelit(wood(c, OAK * 1.6f), .55f * ss(3.6f, .3f, len(c.p - V3(.1f, .9f, .4f)))); return K->sidesPaint(c, c.p, GRAIN_Z); }, V3(-2.f, -.25f, -3.8f), V3(2.f, 2.1f, 3.8f), .050f, 1500, L_WOOD | GRAIN_Z, 1);
  partAt(X, "roof", [=](V3 p) { return smax(K->roof(p), -(K->skin(p) + .10f), .02f) * .85f; }, [=](const Ctx &c) { if (K->skin(c.p) < -.06f) return candlelit(wood(c, OAK * 1.6f), .5f); return K->roofPaint(c, c.p, GRAIN_Z); }, V3(-2.f, .9f, -3.8f), V3(2.f, 3.1f, 3.8f), .055f, 800, L_SILVER, 2);
  partAt(X, "bones", [=](V3 p) { F d = K->bones(p); /* floor joists, a few boards left on them */ F b = K->beam(p.z / 3.5f); d = min(d, max(max(fabsf(p.y - .30f) - .07f, fabsf((fract(p.z / 1.05f) - .5f) * 1.05f) - .06f), fabsf(p.x) - b)); F bd = fract(p.x / .34f + 7); if (rnd((int)floorf(p.x / .34f + 7), p.z > .4f, 3) < .5f) d = min(d, max(max(fabsf(p.y - .39f) - .02f, fabsf(bd - .5f) * .34f - .15f), max(fabsf(p.x) - b, fabsf(p.z - 1.f) - 1.9f))); return d; }, [=](const Ctx &c) { Paint o = K->bonesPaint(c, c.p, GRAIN_Z); if (c.p.y < .5f) o = candlelit(o, .6f * ss(2.6f, .4f, len(c.p - V3(.1f, .6f, .4f)))); return o; }, V3(-2.f, -.3f, -3.8f), V3(2.f, 3.2f, 3.8f), .042f, 1300, L_WOOD | GRAIN_Z, 1.2f);
  partAt(X, "lamp", [](V3 p) { V3 q = p - V3(.1f, .35f, .4f); return min(sEll(q, V3(.17f, .22f, .17f)), sCap(q, V3(0, 0, 0), V3(0, 2.0f, 0), .02f)); }, [](const Ctx &c) { Paint o; o.col = AMBER; o.emis = c.p.y < .7f ? 1.f : 0; return o; }, V3(-.15f, .05f, .15f), V3(.35f, 2.4f, .7f), .035f, 120, L_GLASS, 2);
  window(Xf{X.at(V3(1.80f, .55f, .9f)), X.yaw + PI / 2 - .05f, -.25f}, .36f, .5f, SKINPANE, 1, .5f, .2f, .1f, false);
  // her hawsers met underneath her once; now one long end trails, and a few stones she tore out hang in a net
  V3 k(.2f, -4.6f, .1f); for (int i = 0; i < 4; i++) { F z = i < 2 ? -1.7f : 1.8f, sd = i & 1 ? 1.f : -1.f; V3 g = X.at(V3(sd * (K->w(.5f, z) + .06f), .4f, z)); vector<V3> r; if (i & 1) { V3 t = X.at(V3(0, K->keel(z / 3.5f) + .2f, z)); r.push_back(t); r.push_back(X.at(V3(sd * (K->w(1.6f, z) + .08f), 1.6f, z))); } r.push_back(g); r.push_back(mix(g, k, .5f)); r.push_back(k); rope(r, .034f, 4, hemp, L_ROPE, 2, 3); }
  rope({k, k + V3(.1f, -2.4f, .1f), k + V3(-.2f, -5.f, 0), k + V3(.05f, -7.8f, .2f)}, .040f, 5, hemp, L_ROPE, 2, 4, .012f);
  part("ballast", [=](V3 p) { V3 q = p - k - V3(0, -.35f, 0); F d = sEll(q, V3(.46f, .52f, .42f)); return stones(p, d, .34f) * .8f; }, ballast, k + V3(-.6f, -1.f, -.6f), k + V3(.6f, .3f, .6f), .045f, 160, L_STONE, 1.2f, false);
  { V3 a = X.at(V3(-.3f, .3f, 2.0f)), b = X.at(V3(.12f, .3f, 2.0f)); F L = 5.6f; auto sw = [](F t) { return V3(.12f * sinf(t * 4), 0, .25f * t * t); }; for (V3 q : {a, b}) rope({q, q - V3(0, L * .5f, 0) + sw(.5f), q - V3(0, L, 0) + sw(1)}, .018f, 3, hemp, L_ROPE, 3, 3); for (int i = 1; i < 14; i++) { F t = i / 14.f; if (i == 9) continue; rope({a - V3(0, L * t, 0) + sw(t), b - V3(0, L * t + (i == 6 ? .14f : 0), 0) + sw(t)}, .022f, 4, [](const Ctx &c) { return wood(c, PINE); }, L_WOOD, 2, 1); } }
  done(1.3f, false);
}

// ───────── glass net floats on a line across the street. They want to go up, so the line arches up
static void garland() {
  auto arc = [](F t) { F x = (t - .5f) * 9.0f; return V3(x, 3.25f + 2.05f * (1 - powf(fabsf(t - .5f) * 2, 2.f)) + .06f * sinf(t * 17), .12f * sinf(t * 7)); }; vector<V3> k; for (int i = 0; i <= 12; i++) k.push_back(arc(i / 12.f)); rope(k, .026f, 5, tarred, L_ROPE, 3, 2);
  for (int i = 0; i < 13; i++) { F t = (i + .55f + .3f * (rnd(i, 1) - .5f)) / 13.6f; V3 a = arc(t); F r = mix(.10f, .21f, powf(rnd(i, 2), 1.4f)), h = .10f + .36f * rnd(i, 3); V3 c = a + V3(.05f * (rnd(i, 6) - .5f), h + r, .05f * (rnd(i, 7) - .5f)); F g = rnd(i, 4); V3 tint = g < .46f ? GREEN * .9f : g < .72f ? AMBER : g < .86f ? WINE : PALE; F lit = rnd(i, 5) < .55f ? 1.f : .22f; rope({a, c - V3(0, r * .9f, 0)}, .008f, 3, tarred, L_ROPE, 4, 1);
    ball(c, V3(r), 10, 7, [=](const Ctx &q) { Paint o; F e = q.n.y; o.col = tint * (.8f + .4f * noise(q.p * 7.f)); o.emis = lit * (.30f + .70f * expf(-powf((e + .35f) * 1.5f, 2.f))); o.rough = .12f; o.sss = .6f; o.layer = L_GLASS; o.scale = 2; return o; }, L_GLASS, 2); ball(c, V3(r * 1.05f), 10, 6, [](const Ctx &q) { return mNet(q, V3(.12f, .09f, .05f)); }, L_NET, 3.4f / (r * 6)); }
  // spars lashed upright at either end
  for (int sd = -1; sd <= 1; sd += 2) { V3 a(sd * 4.62f, -.2f, .1f * sd), b(sd * 4.44f, 3.75f, 0); part("spar", [=](V3 p) { F d = sCone(p, a, b, .085f, .060f); d = min(d, sEll(p - V3(a.x, .08f, a.z), V3(.36f, .20f, .32f)) - .04f * noise(p * 5.f)); Frame f = frame(a, b); V3 q = f.to(p); for (F y : {3.42f, 3.50f, 3.58f}) d = min(d, len(V2(len(V2(q.x, q.z)) - .066f, q.y - y)) - .024f); return d; }, [=](const Ctx &c) { if (len(V2(c.p.x - a.x, c.p.z - a.z)) > .12f && c.p.y < .5f) return ballast(c); return wood(c, OAK * 1.2f); }, V3(min(a.x, b.x) - .5f, -.25f, -.5f), V3(max(a.x, b.x) + .5f, 3.85f, .5f), .034f, 260, L_WOOD, 1.4f); }
  done(1.f);
}

// ───────── a mooring stone and its line, going straight up out of sight
static void tether() {
  part("stone", [](V3 p) { F d = sBox(ry(p - V3(0, .30f, 0), .3f), V3(.72f, .52f, .60f), .2f); Vor v = voro(p * 1.25f + V3(5), .9f); d -= .26f * (.5f - v.f1) + .09f * fbm(p * 2.2f + V3(3), 3); F g = len(V2(p.y - .52f - .08f * p.x, d + .03f)) - .075f; d = smax(d, -g, .04f); /* a name cut in it, and worn */ V3 q = ry(p, .3f); if (q.z > 0) d += .018f * ss(.0f, .1f, noise(V3(floorf(q.x / .085f) * 7.3f, floorf(q.y / .12f) * 3.1f, 6))) * ss(.40f, .37f, fabsf(q.x)) * ss(.11f, .09f, fabsf(q.y - .26f)); V3 r = rx(p - V3(0, 1.08f, 0), .15f); F i = min(sTorus(V3(r.x, r.z, r.y), .17f, .040f), sCap(p, V3(0, .6f, 0), V3(0, .92f, 0), .06f)); return min(d * .8f, i); },
    [](const Ctx &c) { if (c.p.y > .92f && len(V2(c.p.x, c.p.z)) < .26f) { Paint o = mIronRust(c); o.layer = L_IRON; o.scale = 2; return o; } Paint o = ballast(c); o.col = mix(o.col, hex(0x565e57), .55f); return mossOn(c, o, .7f); }, V3(-1.2f, -.4f, -1.1f), V3(1.2f, 1.35f, 1.1f), .040f, 900, L_STONE, 1.f, false);
  vector<V3> k; for (int i = 0; i <= 9; i++) { F y = 1.25f + 41.f * powf(i / 9.f, 1.35f); k.push_back(V3(.12f * sinf(y * .22f), y, .10f * cosf(y * .19f) - .1f)); } rope(k, .058f, 6, hemp, L_ROPE, 1.6f, 1, .045f); rope({V3(.02f, 1.2f, .03f), V3(-.10f, 1.05f, .05f), V3(-.02f, .92f, .02f), V3(.12f, 1.06f, -.04f), V3(.01f, 1.4f, -.02f)}, .05f, 5, hemp, L_ROPE, 2, 2);
  // rags and floats people tied on, higher every year
  for (int i = 0; i < 9; i++) { F y = 1.7f + 1.15f * i + .5f * rnd(i, 1), a = rnd(i, 2) * TAU, L = .35f + .5f * rnd(i, 3); V3 o(.12f * sinf(y * .22f), y, .10f * cosf(y * .19f) - .1f), d(sinf(a), .55f, cosf(a)); V3 s(cosf(a), 0, -sinf(a)); if (i % 3 == 2) { V3 c = o + d * .16f; ball(c, V3(.085f, .11f, .085f), 6, 5, [](const Ctx &c) { Paint o; o.col = mix(hex(0x6a4a2e), hex(0xa58257), sat(.5f + fbm(c.p * 9))); o.rough = .9f; return o; }, L_LEATHER, 3); continue; } V3 tint = i % 3 ? V3(.10f, .012f, .016f) : V3(.20f, .18f, .13f); sheet(1, 4, [=](F u, F v) { return o + d * (L * v) + V3(0, .25f * v * v, 0) + s * ((u - .5f) * .11f * (1 + .4f * sinf(v * 5))) ; }, [=](const Ctx &c) { Paint o; o.col = tint * (.7f + .7f * sat(.5f + noise(c.p * 9.f))); o.rough = .95f; o.sss = .4f; return o; }, L_CLOTH, 4); }
  done(.9f);
}

// ───────────────────────── small things ─────────────────────────
static void lantern(V3 o, F s, F lit, int tris = 300) { // the parish lantern: six panes, a brass cap, a ring
  part("lantern", [=](V3 p) { V3 q = (p - o) / s; F y = q.y, r = len(V2(q.x, q.z)), a = atan2f(q.x, q.z), kk = TAU / 6, o6 = r * cosf(a - roundf(a / kk) * kk); F d = smax(o6 - .115f + .025f * sat(-y / .14f), fabsf(y) - .145f, .012f); d = min(d, smax(o6 - .135f, min(fabsf(y - .15f), fabsf(y + .15f)) - .018f, .008f)); F u = r * fabsf(sinf(a - (floorf(a / kk) + .5f) * kk)); d = min(d, max(max(u - .010f, r - .137f), fabsf(y) - .15f)); d = min(d, sCone(q, V3(0, .155f, 0), V3(0, .265f, 0), .115f, .022f)); return min(d, sTorus(V3(q.x, q.z, q.y - .295f), .032f, .009f)) * s; },
    [=](const Ctx &c) { V3 q = (c.p - o) / s; if (fabsf(q.y) < .13f && len(V2(q.x, q.z)) < .126f) { Paint g; g.col = AMBER; g.emis = lit * (1.05f - fabsf(q.y + .03f) * 2.4f); g.layer = L_GLASS; g.scale = 2; g.rough = .2f; return g; } return mBrass(c); }, o - V3(.18f, .2f, .18f) * s, o + V3(.18f, .36f, .18f) * s, .0125f * s, tris, L_BRASS, 2);
}
// an oar set in stones with a lantern on it: this is what a street lamp is here
static void lamp() {
  part("oar", [](V3 p) { V3 a(0, -.15f, 0), b(.10f, 3.05f, -.04f); F d = sCone(p, a, b, .042f, .032f); Frame f = frame(a, b, V3(0, 0, 1)); V3 q = f.to(p); F t = sat((q.y - 2.25f) / .95f); d = smin(d, sBox(q - V3(0, 2.74f, 0), V3(.045f + .055f * sinf(t * 2.6f), .46f, .018f), .016f), .03f); /* the crook */ static Tube c = spline({V3(.05f, 1.72f, 0), V3(.10f, 2.16f, .02f), V3(.30f, 2.32f, .04f), V3(.47f, 2.20f, .05f), V3(.48f, 2.10f, .05f)}, {.022f, .020f, .018f, .015f, .012f}, 6); d = min(d, c(p)); for (F y : {1.80f, 1.86f, 1.92f, 2.10f}) d = min(d, len(V2(len(V2(q.x, q.z)) - .044f, q.y - y - .15f)) - .016f); return d - .004f * noise(p * 9); }, [](const Ctx &c) { if (c.p.x > .12f && c.p.y > 1.95f && c.p.y < 2.4f) return mIronRust(c); return wood(c, PINE * .9f); }, V3(-.2f, -.15f, -.2f), V3(.6f, 3.25f, .2f), .019f, 700, L_WOOD, 1.8f);
  lantern(V3(.48f, 1.80f, .05f), 1.05f, 1);
  part("stones", [](V3 p) { F d = 9; for (int i = 0; i < 5; i++) { F a = i * 1.257f + .4f; V3 o(sinf(a) * .19f, .06f, cosf(a) * .19f); V3 q = ry(p - o, i * 1.7f); d = min(d, sEll(q, V3(.17f, .13f + .05f * rnd(i, 2), .14f)) - .05f * noise(q * 6.f + V3(i))); } return d * .85f; }, ballast, V3(-.5f, -.12f, -.5f), V3(.5f, .4f, .5f), .026f, 300, L_STONE, 1.5f, false);
  for (int i = 0; i < 4; i++) { F y = 1.18f - i * .13f; ball(V3(.055f + .02f * (i & 1), y, .06f), V3(.05f, .058f, .05f), 6, 4, [=](const Ctx &c) { Paint o; o.col = (i & 1 ? hex(0x7d2a1f) : hex(0x9a7a50)) * (.6f + sat(.5f + fbm(c.p * 9))); o.rough = .9f; return o; }, L_LEATHER, 3); } rope({V3(.05f, 1.66f, .05f), V3(.07f, 1.3f, .07f), V3(.05f, .7f, .06f)}, .010f, 3, hemp, L_ROPE, 4, 3);
  done(.6f);
}
// a boat no longer than an arm, full of candles. Somebody keeps lighting them
static void candles() {
  static Hull H; H = Hull(); H.L = .92f; H.B = .20f; H.D = .20f; H.sheer = -.05f; H.N = 4; H.lap = .008f; H.len = .4f; H.vee = 2.2f; H.bil = .7f; H.build(); auto f = [](V3 p) { return V3(p.x, .215f - p.y, p.z); };
  part("boat", [=](V3 p) { V3 q = f(p) * 1.f; F s = H.skin(q); F d = smax(fabsf(s + .008f) - .013f, -.02f + H.gun(clamp(q.z / .46f, -1, 1)) - q.y, .005f); F k = H.look(H.S, q.y, q.z); d = min(d, smax(fabsf(q.x) - .013f, fabsf(k) - .022f, .005f)); return d * .8f; }, [](const Ctx &c) { return wood(c, PINE); }, V3(-.24f, -.03f, -.5f), V3(.24f, .32f, .5f), .0125f, 620, L_WOOD | GRAIN_Z, 3);
  part("wax", [=](V3 p) { V3 q = f(p); F d = smax(H.skin(q) + .018f, p.y - .165f - .02f * noise(p * 14.f), .02f); for (int i = 0; i < 11; i++) { F z = mix(-.34f, .34f, (i + .5f) / 11), w = .11f * (1 - powf(fabsf(z) / .42f, 2.f)); V3 b(mix(-w, w, rnd(i, 1)), .12f, z + .02f * (rnd(i, 7) - .5f)); F L = mix(.08f, .34f, powf(rnd(i, 2), 1.2f)), R = mix(.022f, .036f, rnd(i, 3)); V3 e = p - b; F r = len(V2(e.x, e.z)), an = atan2f(e.x, e.z); F c = smax(r - R - .008f * sinf(an * 5 + i) * ss(L, .2f * L, e.y) - .012f * ss(.08f, 0, e.y), max(-e.y, e.y - L + .010f * sinf(an * 2 + i)), .008f); c = max(c, -sSphere(e - V3(0, L + .008f, 0), R * .7f)); c = min(c, sCap(e, V3(0, L - .02f, 0), V3(.003f, L + .018f, 0), .0042f)); d = smin(d, c, .014f); } /* it has run over the side */ for (int i = 0; i < 5; i++) { F z = mix(-.3f, .3f, rnd(i, 21)), sd = i & 1 ? 1.f : -1.f; F y = .20f; V3 a(sd * (H.w(.015f, z) + .004f), y, z), b(sd * (H.w(.10f, z) + .008f), .115f, z + .01f); d = smin(d, sCone(p, a, b, .014f, .020f), .015f); } return d; }, [](const Ctx &c) { Paint o = mWax(c, V3(.62f, .50f, .30f)); F t = ss(.16f, .45f, c.p.y); o.col = mix(o.col, V3(1.f, .62f, .26f), t * .5f); o.emis = .22f * t; return o; }, V3(-.26f, -.02f, -.45f), V3(.26f, .56f, .45f), .0095f, 1900, L_WAX, 3, false);
  done(.3f);
}
static const V3 &candleAt(int i) { static V3 v; F z = mix(-.34f, .34f, (i + .5f) / 11), w = .11f * (1 - powf(fabsf(z) / .42f, 2.f)); v = V3(mix(-w, w, rnd(i, 1)), .12f + mix(.08f, .34f, powf(rnd(i, 2), 1.2f)) + .045f, z + .02f * (rnd(i, 7) - .5f)); return v; }
static void cask() {
  const Xf T[2] = {{V3(0, .46f, 0), 0, 0, -.03f}, {V3(.74f, .315f, .28f), -.5f, PI / 2 - .05f}}; const F H[2] = {.46f, .40f}, R[2] = {.335f, .29f}; auto bulge = [](F y) { return 1 - .34f * y * y; };
  for (int t = 0; t < 2; t++) { F h = H[t], r0 = R[t]; partAt(T[t], "staves", [=](V3 q) { F y = q.y / h, r = len(V2(q.x, q.z)), a = atan2f(q.x, q.z); F st = fabsf(sinf(a * 8)); F d = smax(r - r0 * bulge(y) + .012f * (1 - ss(.0f, .16f, st)), fabsf(q.y) - h, .010f); return max(d, -max(r - r0 * .60f, h - .05f - fabsf(q.y))); }, [=](const Ctx &c) { Paint o = wood(c, OAK * (.9f + 1.0f * rnd((int)floorf(atan2f(c.p.x, c.p.z) * 8 / PI + 40), t))); if (fabsf(c.p.y) > h - .06f && len(V2(c.p.x, c.p.z)) < r0 * .62f) o.col = o.col * .7f; return o; }, V3(-r0 - .02f, -h - .02f, -r0 - .02f), V3(r0 + .02f, h + .02f, r0 + .02f), .019f, 520, L_WOOD, 1.8f);
    for (F b : {-.84f, -.40f, .40f, .84f}) { F w = .036f / h, ra = r0 * bulge(b - w) + .008f, rb = r0 * bulge(b + w) + .008f; lathe(T[t], {V2(ra - .012f, (b - w) * h), V2(ra, (b - w) * h), V2(rb, (b + w) * h), V2(rb - .012f, (b + w) * h)}, 14, [](const Ctx &c) { Paint o = mIronRust(c); o.col = o.col * .8f; return o; }, L_IRON, 2.f, true); } }
  // a coil of line dropped over the end of it
  for (int i = 0; i < 4; i++) { vector<V3> k; for (int j = 0; j <= 12; j++) { F a = j / 12.f * TAU + i * .5f; k.push_back(V3(sinf(a) * (.25f - .012f * i), .955f + .040f * i + .012f * sinf(a * 2 + i), cosf(a) * (.25f - .01f * i) + .01f * i)); } rope(k, .021f, 4, hemp, L_ROPE, 4, 1); } rope({V3(.24f, .98f, .02f), V3(.36f, .90f, .12f), V3(.38f, .5f, .18f), V3(.30f, .12f, .42f), V3(.05f, .025f, .62f)}, .021f, 4, hemp, L_ROPE, 4, 3);
  done(.7f);
}
// lobster pots, stacked and still baited
static void creels() {
  struct C { Xf x; }; const Xf T[4] = {{V3(0, 0, 0), .06f}, {V3(.05f, 0, .62f), -.10f}, {V3(.02f, .50f, .28f), .14f, 0, .04f}, {V3(-.98f, .04f, .5f), 1.1f, .10f, .35f}};
  for (int t = 0; t < 4; t++) { const Xf X = T[t]; const F L = .42f, R = .27f; auto at = [=](F z, F a) { return X.at(V3(sinf(a) * R, .06f + max(cosf(a), 0.f) * R * 1.55f, z)); };
    partAt(X, "base", [=](V3 p) { F d = 9; for (int i = 0; i < 4; i++) d = min(d, sBox(p - V3((i - 1.5f) * .17f, .03f, 0), V3(.045f, .022f, L + .03f), .008f)); for (F z : {-L, L}) d = min(d, sBox(p - V3(0, .055f, z), V3(R + .02f, .022f, .025f), .008f)); return d; }, [](const Ctx &c) { return wood(c, PINE * .8f); }, V3(-.34f, -.01f, -.5f), V3(.34f, .1f, .5f), .017f, 90, L_WOOD | GRAIN_Z, 2.5f);
    for (int i = 0; i < 3; i++) { F z = (i - 1) * L; vector<V3> k; for (int j = 0; j <= 6; j++) k.push_back(at(z, mix(-PI / 2, PI / 2, j / 6.f))); rope(k, .017f, 4, [](const Ctx &c) { return wood(c, PINE); }, L_WOOD, 2, 1); } for (F a : {-.7f, 0.f, .7f}) rope({at(-L, a), at(L, a)}, .012f, 3, [](const Ctx &c) { return wood(c, PINE); }, L_WOOD, 2, 1);
    sheet(7, 4, [=](F u, F v) { return at(mix(-L, L, v), mix(-PI / 2, PI / 2, u)); }, [](const Ctx &c) { return mNet(c, V3(.10f, .10f, .055f)); }, L_NET, 2.6f); for (int e = 0; e < 2; e++) sheet(4, 2, [=](F u, F v) { F a = mix(-PI / 2, PI / 2, u); V3 q = at(e ? L : -L, a), m = X.at(V3(0, .06f, e ? L : -L)); return mix(m, q, v); }, [](const Ctx &c) { return mNet(c, V3(.10f, .10f, .055f)); }, L_NET, 2.6f); }
  for (int i = 0; i < 3; i++) ball(V3(.33f + .10f * i, .09f, .95f + .06f * i), V3(.09f, .085f, .085f), 7, 5, [=](const Ctx &c) { Paint o; o.col = (i == 1 ? hex(0x7d2a1f) : hex(0xb0905e)) * (.5f + sat(.5f + fbm(c.p * 7))); o.rough = .85f; return o; }, L_LEATHER, 3); rope({V3(.05f, .95f, .2f), V3(.32f, .80f, .5f), V3(.36f, .3f, .9f), V3(.33f, .06f, .95f), V3(.6f, .03f, 1.05f), V3(.8f, .02f, .8f)}, .012f, 3, hemp, L_ROPE, 4, 3);
  done(.7f);
}
// what is left of a boat nobody turned over in time
static void ribs() {
  static Hull H; H = Hull(); H.L = 6.4f; H.B = 1.5f; H.D = 2.35f; H.sheer = -.35f; H.N = 8; H.len = 1.6f; H.lap = .03f; H.vee = 2.3f; H.bil = .62f; H.seed = 41; H.up = true; H.build(); const F top = 2.15f, tilt = .30f; auto to = [=](V3 p) { p = rz(p, tilt); return V3(p.x, top - p.y, p.z); };
  part("frames", [=](V3 p) { V3 q = to(p); F s = H.skin(q); int i = (int)floorf(q.z / .82f + .5f); F z = q.z - i * .82f; F ht = mix(.25f, 1.95f, powf(rnd(i, p.x > 0 ? 3 : 4), .8f)) * (p.x > 0 ? 1.15f : .8f); F d = smax(smax(fabsf(s + .10f) - .085f, fabsf(z) - .070f, .02f), (top - q.y) - ht - .10f * noise(p * 6.f), .03f); d = max(d, fabsf(q.z) - 2.95f); F k = H.look(H.S, q.y, q.z); d = min(d, smax(smax(fabsf(q.x) - .10f, fabsf(k) - .13f, .02f), top - q.y - (q.z > 0 ? 1.7f : .5f) - .1f * noise(p * 5.f), .03f)); return d * .85f - .010f * noise(p * 3.f); }, [](const Ctx &c) { Paint o = wood(c, OAK * .95f); o = barnOn(c, o, .75f, 2); return mossOn(c, o, .5f); }, V3(-2.f, -.3f, -3.3f), V3(2.1f, 2.5f, 3.4f), .038f, 2000, L_WOOD, 1.3f);
  part("planks", [=](V3 p) { V3 q = to(p); Hull::Pl a = H.plank(q, 8, 1.6f); F y = top - q.y; F d = fabsf(H.skin(q) - .02f - .03f * a.k) - .028f; F lim = p.x > 0 ? .95f : .45f; if (a.h < .22f || y > lim) d = max(d, max(y - lim, min(a.seam, .05f))) + .01f; return max(d, fabsf(q.z) - 2.7f + .5f * a.h) * .8f; }, [=](const Ctx &c) { return wood(c, OAK * .8f); }, V3(-1.9f, -.3f, -3.f), V3(2.f, 1.3f, 3.f), .036f, 900, L_WOOD | GRAIN_Z, 1.1f).lip = 1.6f;
  done(1.f);
}
// paving: a raft of deck planks trodden hollow
static void deck() {
  part("deck", [](V3 p) { F u = p.z / .205f + 2.5f; int i = (int)floorf(u); F d = 9; for (int k = max(i - 1, 0); k <= min(i + 1, 4); k++) { V3 o(.05f * (rnd(k, 1) - .5f), .012f * (rnd(k, 2) - .5f), (k - 2) * .205f); F L = .60f - .10f * (rnd(k, 3) < .3f) - .05f * rnd(k, 4); V3 q = p - o - V3(k == 3 ? -.12f : 0, 0, 0); q = rz(q, .02f * (rnd(k, 5) - .5f)); F b = sBox(q, V3(k == 3 ? L * .78f : L, .045f, .094f), .012f); if (k == 3) b = smax(b, q.x - L * .70f - .12f * noise(p * 9.f), .01f); d = min(d, b); } d += .018f * expf(-powf(p.x / .28f, 2.f)) * ss(.0f, .03f, p.y); /* trenails */ for (F x : {-.44f, .44f}) { F z = (fract(p.z / .205f + .5f) - .5f) * .205f; d = min(d, sCyl(V3(p.x - x, p.y - .046f, z), .008f, .020f)); } return d - .004f * noise(p * 8.f); }, [](const Ctx &c) { Paint o = wood(c, OAK * (1.0f + .7f * rnd((int)floorf(c.p.z / .205f + 2.5f), 9))); o.col = mix(o.col, hex(0x6f6a5c), expf(-powf(c.p.x / .3f, 2.f)) * .35f); return o; }, V3(-.68f, -.07f, -.56f), V3(.68f, .08f, .56f), .0165f, 620, L_WOOD | GRAIN_X, 1.6f);
  done(.35f, false);
}
static void litter() {
  part("bits", [](V3 p) { F d = 9; for (int i = 0; i < 5; i++) { F a = rnd(i, 1) * TAU, r = .25f + .55f * rnd(i, 2); V3 q = ry(p - V3(sinf(a) * r, .02f, cosf(a) * r), rnd(i, 3) * 6); d = min(d, sBox(rz(q, .06f), V3(.16f + .22f * rnd(i, 4), .014f, .035f + .03f * rnd(i, 5)), .008f)); } /* a tin plate, a child's shoe */ V3 q = p - V3(.34f, .02f, -.22f); F r = len(V2(q.x, q.z)); d = min(d, smax(fabsf(q.y - .03f * ss(.08f, .13f, r)) - .007f, r - .135f, .005f)); V3 s = ry(p - V3(-.42f, .03f, .30f), .8f); F sh = smin(sEll(s, V3(.032f, .030f, .075f)), sCone(s, V3(0, .01f, -.035f), V3(0, .06f, -.045f), .028f, .030f), .02f); d = min(d, sub(sh, sCap(s, V3(0, .05f, -.045f), V3(0, .12f, -.045f), .021f), .006f)); return d; }, [](const Ctx &c) { V3 q = c.p - V3(.34f, .02f, -.22f); if (len(V2(q.x, q.z)) < .14f) { Paint o = mLead(c); o.layer = L_SILVER; o.scale = 3; return o; } V3 s = c.p - V3(-.42f, .03f, .30f); if (len(s) < .1f) { Paint o = mLeather(c); o.layer = L_LEATHER; o.scale = 4; return o; } return wood(c, OAK * 1.3f); }, V3(-.95f, -.02f, -.95f), V3(.95f, .13f, .95f), .0125f, 700, L_WOOD | GRAIN_X, 2.2f);
  part("bottle", [](V3 p) { V3 q = rx(ry(p - V3(.08f, .045f, .42f), 1.9f), PI / 2 - .05f); F r = len(V2(q.x, q.z)); F R = q.y < .07f ? .042f : mix(.042f, .015f, ss(.07f, .11f, q.y)); return smax(r - R, max(-.09f - q.y, q.y - .17f), .01f); }, [](const Ctx &c) { Paint o = mGlass(c); return o; }, V3(-.2f, -.02f, .15f), V3(.4f, .12f, .7f), .012f, 130, L_GLASS, 3); rope({V3(-.7f, .02f, -.35f), V3(-.45f, .025f, -.5f), V3(-.2f, .02f, -.3f), V3(-.35f, .03f, -.1f), V3(-.1f, .02f, .05f), V3(.2f, .015f, -.02f)}, .014f, 4, hemp, L_ROPE, 5, 3);
  done(.3f);
}
// what stands for a grave. The Mourners take them for legs
static void oar() {
  part("oar", [](V3 p) { V3 a(0, -.2f, 0), b(.05f, 2.45f, .02f); Frame f = frame(a, b, V3(0, 0, 1)); V3 q = f.to(p); F d = sCone(p, a, b, .036f, .028f); F t = sat((q.y - 1.75f) / .95f); F bl = sBox(q - V3(0, 2.25f, 0), V3(.042f + .058f * sinf(t * 2.7f), .47f, .016f), .014f); bl += .008f * ss(.02f, .1f, noise(V3(floorf(q.y / .055f) * 3.1f, floorf(q.x / .045f) * 7.7f, 2))) * ss(.075f, .06f, fabsf(q.x)) * ss(.30f, .28f, fabsf(q.y - 2.2f)) * ss(.0f, .01f, q.z); d = smin(d, bl, .03f); d = min(d, sEll(p - V3(0, .02f, 0), V3(.19f, .13f, .17f)) - .04f * noise(p * 6.f)); return d; }, [](const Ctx &c) { if (c.p.y < .2f) return ballast(c); Paint o = wood(c, PINE); if (c.p.y > 1.75f) { Paint w = mPlaster(c, V3(.40f, .37f, .28f)); w.layer = L_WOOD; w.scale = 1.6f; o = mixP(o, w, .7f * ss(.4f, .0f, edgeW(c))); o.col = mix(o.col, hex(0x100d0a), ss(.0f, .22f, -c.cv)); } return o; }, V3(-.3f, -.2f, -.3f), V3(.3f, 2.75f, .3f), .018f, 480, L_WOOD, 1.7f);
  rope({V3(.05f, 1.62f, .03f), V3(.00f, 1.60f, .06f), V3(-.04f, 1.61f, .02f), V3(.02f, 1.63f, -.03f), V3(.10f, 1.55f, .05f), V3(.13f, 1.35f, .07f)}, .011f, 3, hemp, L_ROPE, 5, 2); ball(V3(.13f, 1.28f, .07f), V3(.048f, .06f, .048f), 6, 4, [](const Ctx &c) { Paint o; o.col = mix(hex(0x6a4a2e), hex(0xa58257), sat(.5f + fbm(c.p * 9))); o.rough = .9f; return o; }, L_LEATHER, 3);
  done(.5f);
}
// supper for the whole crew. Everything on it is tied down
static void table() {
  auto top = [](V3 p) { int i = (int)floorf(p.x / .23f + 20); F k = fract(p.x / .23f + 20) - .5f; return sBox(V3(k * .23f, p.y - .80f - .008f * rnd(i, 3), p.z), V3(.110f, .035f, 1.78f - .06f * rnd(i, 4)), .010f); }; const F Z[5] = {-1.42f, -.72f, .02f, .70f, 1.42f};
  part("wood", [=](V3 p) { F d = max(top(p), fabsf(p.x) - .46f); V3 q(fabsf(p.x), p.y, fabsf(p.z) - 1.25f); d = min(d, sCap(q, V3(.12f, .74f, 0), V3(.40f, .02f, 0), .045f)); d = min(d, sBox(q - V3(.0f, .72f, 0), V3(.44f, .05f, .05f), .01f)); d = min(d, sBox(p - V3(0, .34f, 0), V3(.045f, .05f, 1.3f), .01f)); /* thwarts for benches */ d = min(d, sBox(V3(fabsf(p.x) - .92f, p.y - .46f, p.z), V3(.15f, .032f, 1.62f), .010f)); d = min(d, sCap(V3(fabsf(p.x) - .92f, p.y, fabsf(p.z) - 1.25f), V3(0, .43f, 0), V3(.06f, .02f, 0), .040f)); return d - .006f * noise(p * 4.f); }, [](const Ctx &c) { return wood(c, OAK * (1.f + .7f * rnd((int)floorf(c.p.x / .23f + 20), 5))); }, V3(-1.15f, -.02f, -1.85f), V3(1.15f, .9f, 1.85f), .024f, 1300, L_WOOD | GRAIN_Z, 1.3f);
  auto tin = [](const Ctx &c) { Paint o = mLead(c); o.col = o.col * 1.25f; return o; };
  for (int sd = -1; sd <= 1; sd += 2) for (int i = 0; i < 5; i++) { if (sd > 0 && i == 3) continue; V3 o(sd * .27f, .845f, Z[i] + .02f * sd); bool over = sd < 0 && i == 1; lathe(Xf{o, 0, 0, .02f * sd}, {V2(0, .002f), V2(.080f, .002f), V2(.125f, .024f), V2(.138f, .028f), V2(.134f, .021f), V2(.08f, -.004f)}, 11, tin, L_SILVER, 3); Xf C{o + V3(-sd * .07f, over ? .040f : .0f, .20f), 0, over ? PI / 2 : 0.f}; lathe(C, {V2(.036f, 0), V2(.041f, .10f), V2(.036f, .102f), V2(.031f, .012f), V2(0, .012f)}, 9, tin, L_SILVER, 3); }
  part("loaf", [](V3 p) { return smax(sEll(p - V3(0, .87f, -.36f), V3(.10f, .075f, .15f)), .83f - p.y, .01f) - .006f * noise(p * 22.f); }, [](const Ctx &c) { Paint o; o.col = mix(hex(0x3a2413), hex(0x8a6234), sat(.5f + fbm(c.p * 9.f) + c.cv * .4f)); o.rough = .9f; return o; }, V3(-.12f, .82f, -.53f), V3(.12f, .97f, -.19f), .016f, 160, L_REEF, 2.f);
  part("lights", [](V3 p) { F d = 9; const F z[3] = {-.95f, .30f, 1.08f}, h[3] = {.16f, .10f, .22f}; for (int i = 0; i < 3; i++) { V3 q = p - V3(.03f * i, .84f, z[i]); F r = len(V2(q.x, q.z)), a = atan2f(q.x, q.z); d = min(d, smin(smax(r - .030f - .006f * sinf(a * 5 + i) * ss(h[i], 0, q.y), max(-q.y, q.y - h[i]), .006f), sEll(q, V3(.075f, .018f, .07f)), .02f)); } return d; }, [](const Ctx &c) { Paint o = mWax(c, V3(.62f, .50f, .30f)); o.emis = .20f * ss(.9f, 1.05f, c.p.y); return o; }, V3(-.12f, .82f, -1.1f), V3(.2f, 1.1f, 1.2f), .011f, 300, L_WAX, 3, false);
  for (F z : {-1.08f, .35f, 1.12f}) { vector<V3> k; for (F x : {-.50f, -.25f, 0.f, .25f, .50f}) k.push_back(V3(x, .865f + (fabsf(x) < .3f ? .015f : 0), z + .10f * x)); k.insert(k.begin(), V3(-.56f, .03f, z - .1f)); k.push_back(V3(.56f, .03f, z + .1f)); rope(k, .013f, 4, hemp, L_ROPE, 5, 3); }
  done(.7f);
}
// nets hung to dry and left. There may be somebody in one
static void net() {
  for (int sd = -1; sd <= 1; sd += 2) part("pole", [=](V3 p) { V3 a(sd * 1.75f, -.2f, 0), b(sd * 1.62f, 3.35f, .05f * sd); return min(sCone(p, a, b, .060f, .042f), sEll(p - V3(a.x, .03f, 0), V3(.24f, .15f, .22f)) - .04f * noise(p * 6.f)); }, [=](const Ctx &c) { if (len(V2(c.p.x - sd * 1.75f, c.p.z)) > .09f) return ballast(c); return wood(c, OAK * 1.3f); }, V3(sd * 1.7f - .35f, -.2f, -.35f), V3(sd * 1.7f + .35f, 3.4f, .35f), .028f, 160, L_WOOD, 1.5f);
  auto f = [](F u, F v) { F x = mix(-1.66f, 1.66f, u), sag = .34f * sinf(PI * u); return V3(x * (1 - .05f * v), 3.18f - sag - v * (2.62f - sag * .4f + .16f * sinf(u * 9)), .16f * sinf(u * 11 + v * 2) * (.3f + v) + .10f * v); }; vector<V3> k; for (int i = 0; i <= 8; i++) k.push_back(f(i / 8.f, 0)); rope(k, .020f, 4, tarred, L_ROPE, 4, 2);
  sheet(14, 8, f, [](const Ctx &c) { return mNet(c, V3(.13f, .11f, .06f)); }, L_NET, 1.5f); for (int i = 0; i < 9; i++) { V3 q = f((i + .5f) / 9, 0); ball(q + V3(0, .02f, 0), V3(.06f, .045f, .045f), 6, 4, [](const Ctx &c) { Paint o; o.col = mix(hex(0x6a4a2e), hex(0xa58257), sat(.5f + fbm(c.p * 9))); o.rough = .9f; return o; }, L_LEATHER, 3); } for (int i = 0; i < 8; i++) { V3 q = f((i + .5f) / 8, 1); ball(q, V3(.035f, .05f, .035f), 5, 3, mLead, L_IRON, 3); }
  done(.6f);
}

// ───────── washing. It was pegged by the hems, and the sea is overhead, so it puts its arms up
static void washing() {
  auto arc = [](F t) { return V3((t - .5f) * 8.4f, 3.05f + .62f * (1 - powf(fabsf(t - .5f) * 2, 2.f)) + .03f * sinf(t * 19), .10f * sinf(t * 8)); }; vector<V3> k; for (int i = 0; i <= 10; i++) k.push_back(arc(i / 10.f)); rope(k, .020f, 5, hemp, L_ROPE, 4, 2);
  auto cloth = [&](V3 o, F w0, F w1, F L, F lean, F seed, V3 tint, int layer, F scale, F bow = .06f) { // a strip rising from o, w0 wide at the foot and w1 at the top
    sheet(4, 5, [=](F u, F v) { F w = mix(w0, w1, v); F sway = .10f * v * sinf(v * 3.1f + seed); return o + V3((u - .5f) * w + lean * v * L + .04f * sinf(v * 5 + seed), v * L * sqrtf(max(.1f, 1 - lean * lean)), bow * sinf(u * PI) * (seed > 3 ? 1 : -1) + sway + .02f * sinf(u * 9 + v * 6 + seed)); },
      [=](const Ctx &c) { Paint o = layer == L_WOOL ? mWool(c, tint) : layer == L_OILSKIN ? mOilskin(c, tint) : mClothDark(c); if (layer == L_CLOTH) { o.col = tint * (.6f + .8f * sat(.5f + fbm(c.p * 4.f))); o.rough = .92f; } o.sss = .45f; return o; }, layer, scale); };
  struct G { F t; int kind; F s; V3 c; }; const V3 NAVY(.020f, .036f, .055f), CREAM(.34f, .30f, .21f), OIL(.21f, .125f, .03f), GREY(.10f, .11f, .10f); const G g[7] = {{.10f, 0, 1.0f, NAVY}, {.24f, 2, 1.f, CREAM}, {.37f, 1, .95f, CREAM}, {.51f, 0, .62f, CREAM}, {.62f, 2, .7f, GREY}, {.74f, 3, 1.05f, OIL}, {.89f, 0, .9f, GREY}};
  for (int i = 0; i < 7; i++) { V3 o = arc(g[i].t) + V3(0, -.03f, 0); F z = g[i].s, sd = i * 1.7f; if (g[i].kind == 0 || g[i].kind == 3) { bool oil = g[i].kind == 3; int l = oil ? L_OILSKIN : L_WOOL; F B = oil ? .88f : .62f; cloth(o, .52f * z, .50f * z, B * z, .02f, sd, g[i].c, l, oil ? 2.2f : 1.8f, .09f); for (int a = -1; a <= 1; a += 2) cloth(o + V3(a * .20f * z + .015f, (B - .10f) * z, 0), .17f * z, .13f * z, (.62f + .1f * rnd(i, a + 3)) * z, a * mix(.30f, .62f, rnd(i, a + 5)), sd + a, g[i].c, l, oil ? 2.2f : 1.8f, .05f); if (!oil) cloth(o + V3(.01f, B * z - .01f, 0), .20f * z, .17f * z, .09f * z, 0, sd, g[i].c * .8f, l, 3.f, .05f); }
    else if (g[i].kind == 1) { for (int a = -1; a <= 1; a += 2) cloth(o + V3(a * .10f, .34f * z, 0), .17f * z, .12f * z, .66f * z, a * .22f, sd + a, g[i].c, L_CLOTH, 3, .05f); cloth(o, .40f * z, .37f * z, .38f * z, 0, sd, g[i].c, L_CLOTH, 3, .06f); } else for (int a = -1; a <= 1; a += 2) cloth(o + V3(a * .11f, 0, 0), .10f * z, .08f * z, .50f * z, a * .10f, sd + a, g[i].c, L_WOOL, 3, .03f); }
  for (int sd = -1; sd <= 1; sd += 2) { V3 a(sd * 4.34f, -.2f, 0), b(sd * 4.18f, 3.42f, 0); part("spar", [=](V3 p) { F d = sCone(p, a, b, .080f, .055f); d = min(d, sEll(p - V3(a.x, .06f, a.z), V3(.34f, .19f, .30f)) - .04f * noise(p * 5.f)); return d; }, [=](const Ctx &c) { if (len(V2(c.p.x - a.x, c.p.z - a.z)) > .11f && c.p.y < .5f) return ballast(c); return wood(c, OAK * 1.2f); }, V3(min(a.x, b.x) - .45f, -.25f, -.45f), V3(max(a.x, b.x) + .45f, 3.5f, .45f), .034f, 230, L_WOOD, 1.4f); }
  done(.8f);
}
// ───────── a chart by a man who cannot see: cords for ways, a knot for each turning, a bead for every place that has been lit
static void chart() {
  static vector<V3> B; B.clear(); vector<int> up; for (int i = 0; i < 27; i++) { F x = 0, y = 0; for (int t = 0; t < 40; t++) { x = mix(-1.12f, 1.12f, rnd(i, t, 1)); y = mix(.55f, 2.25f, rnd(i, t, 2)); bool ok = true; for (auto &b : B) if (hypotf(b.x - x, b.y - y) < .27f) ok = false; if (ok) break; } B.push_back(V3(x, y, .05f * sinf(x * 5) * cosf(y * 4))); }
  for (size_t i = 1; i < B.size(); i++) { vector<std::pair<F, int>> d; for (size_t j = 0; j < i; j++) d.push_back({len(B[i] - B[j]), (int)j}); std::sort(d.begin(), d.end()); for (int q = 0; q < (int)min((size_t)(rnd((int)i, 3) < .35f ? 2 : 1), d.size()); q++) { V3 a = B[i], b = B[d[q].second], m = mix(a, b, .5f) + V3(.03f * (rnd((int)i, q, 4) - .5f), -.02f, .02f); rope({a, m, b}, .0085f, 4, [](const Ctx &c) { return hemp(c); }, L_ROPE, 6, 1); } }
  for (size_t i = 0; i < B.size(); i++) if (rnd((int)i, 6) < .42f) { V3 e = B[i]; F a = atan2f(e.x, e.y - 1.4f); V3 f(clamp(e.x + sinf(a) * 2, -1.3f, 1.3f), clamp(e.y + cosf(a) * 2, .36f, 2.44f), 0); rope({e, f}, .006f, 3, hemp, L_ROPE, 6, 1); }
  for (size_t i = 0; i < B.size(); i++) { F h = rnd((int)i, 8), r = mix(.026f, .052f, rnd((int)i, 9)); bool lit = h > .62f; ball(B[i], V3(r, r * .9f, r), 7, 5, [=](const Ctx &c) { Paint o; if (lit) { o.col = h > .92f ? WINE : h > .82f ? GREEN : AMBER; o.emis = .75f; o.rough = .15f; o.layer = L_GLASS; o.scale = 4; } else if (h > .34f) { o = mLead(c); o.layer = L_IRON; o.scale = 4; } else { o = mShell(c); o.layer = L_NACRE; o.scale = 4; } return o; }, L_GLASS, 4); }
  part("frame", [](V3 p) { F d = 9; for (int s = -1; s <= 1; s += 2) { d = min(d, sCone(p, V3(s * 1.42f, -.05f, .10f * s), V3(s * 1.30f, 2.75f, 0), .036f, .026f)); d = min(d, sBox(p - V3(s * 1.45f, .30f, .10f * s), V3(.075f, .30f, .014f), .012f)); } for (F y : {.36f, 2.44f}) d = min(d, sCap(p, V3(-1.55f, y + .03f, .02f), V3(1.52f, y - .04f, .02f), .022f)); return d; }, [](const Ctx &c) { return wood(c, PINE); }, V3(-1.7f, -.06f, -.2f), V3(1.7f, 2.85f, .25f), .019f, 520, L_WOOD, 1.8f);
  for (int s = -1; s <= 1; s += 2) for (F y : {.36f, 2.44f}) { V3 o(s * 1.37f, y, .03f); rope({o + V3(-.05f, .06f, .05f), o + V3(.05f, 0, .06f), o + V3(-.04f, -.06f, .04f), o + V3(.05f, -.03f, -.05f), o + V3(-.05f, .05f, -.04f)}, .012f, 3, hemp, L_ROPE, 5, 2); }
  done(.5f);
}
// ───────── fifteen pegs. Fourteen have a brass tally on them
static void pegs() {
  part("board", [](V3 p) { F d = sBox(p - V3(0, 1.72f, 0), V3(2.25f, .13f, .030f), .012f); d = min(d, sBox(p - V3(0, 2.02f, -.005f), V3(2.05f, .035f, .022f), .01f)); for (int s = -1; s <= 1; s += 2) d = min(d, sCone(p, V3(s * 2.0f, -.15f, -.06f), V3(s * 1.95f, 2.25f, -.05f), .060f, .048f)); F i = clamp(roundf((p.x + 2.03f) / .29f), 0, 14); V3 q = p - V3(-2.03f + i * .29f, 1.72f, .03f); d = min(d, sCone(q, V3(0, 0, 0), V3(0, .035f, .12f), .015f, .021f)); return d - .004f * noise(p * 7.f); }, [](const Ctx &c) { return wood(c, OAK * 1.3f); }, V3(-2.35f, -.2f, -.15f), V3(2.35f, 2.3f, .2f), .018f, 1000, L_WOOD | GRAIN_X, 1.6f);
  for (int i = 0; i < 14; i++) { V3 o(-2.03f + i * .29f, 1.735f, .115f); F L = .16f + .12f * rnd(i, 3), a = .12f * (rnd(i, 4) - .5f); rope({o, o + V3(a * .5f, -L * .5f, .02f), o + V3(a, -L, 0)}, .006f, 3, hemp, L_ROPE, 6, 1); lathe(Xf{o + V3(a, -L - .055f, .004f), 0, PI / 2, .2f}, {V2(0, .006f), V2(.050f, .005f), V2(.056f, 0), V2(.050f, -.005f), V2(0, -.006f)}, 9, mBrass, L_BRASS, 5); if (rnd(i, 5) < .45f) { V3 q = o + V3(.02f, -.02f, -.03f); sheet(3, 4, [=](F u, F v) { return q + V3((u - .5f) * mix(.10f, .30f, powf(v, .6f)), -v * (.75f + .2f * rnd(i, 6)), .06f * sinf(u * PI) + .02f * sinf(u * 14 + i)); }, [=](const Ctx &c) { Paint w = mOilskin(c, V3(.15f, .09f, .028f) * mix(.6f, 1.2f, rnd(i, 7))); return w; }, L_OILSKIN, 2.4f); } }
  done(.5f);
}
// ───────── a pew: a rowing thwart with the side of a boat for its back
static void pew() {
  part("pew", [](V3 p) { V3 q = p; F lean = .16f * (q.y - .4f); F d = sBox(q - V3(0, .44f, .02f), V3(1.18f, .030f, .19f), .010f); /* back: three lapped strakes, sheered like a gunwale */ for (int i = 0; i < 3; i++) { F y0 = .56f + .155f * i + .05f * (q.x / 1.2f) * (q.x / 1.2f); V3 b = q - V3(0, y0, -.22f - .16f * (y0 - .4f) - .008f * i); d = min(d, sBox(rx(b, .16f), V3(1.20f, .090f, .014f), .006f)); } d = min(d, sBox(q - V3(0, 1.045f + .05f * (q.x / 1.2f) * (q.x / 1.2f), -.335f), V3(1.24f, .030f, .045f), .012f)); for (F x : {-1.16f, 0.f, 1.16f}) { V3 s = q - V3(x, 0, 0); F e = max(fabsf(s.x) - .030f, max(s.y - 1.06f, max(-s.y - .02f, max(s.z - .20f + .10f * ss(.46f, .9f, s.y), -s.z - .24f - lean)))); d = min(d, smax(e, -(len(V2(s.y - .16f, s.z)) - .13f), .02f)); } (void)lean; return d - .005f * noise(p * 5.f); }, [](const Ctx &c) { Paint o = wood(c, OAK * (1.1f + .5f * rnd((int)floorf(c.p.y / .155f), 3))); o.col = mix(o.col, hex(0x6b5a40), .35f * ss(.38f, .5f, c.p.y) * ss(.9f, .3f, fabsf(c.p.x)) * ss(.5f, .9f, c.n.y)); return o; }, V3(-1.3f, -.03f, -.45f), V3(1.3f, 1.2f, .25f), .0225f, 1100, L_WOOD | GRAIN_X, 1.5f);
  done(.6f);
}
// ───────── kerb: a length of old rail with whatever has washed against it
static void kerb() {
  part("rail", [](V3 p) { V3 q = rz(p - V3(0, .13f, 0), .03f); F d = sBox(rx(q, .3f + .15f * sinf(p.x)), V3(.92f + .05f * noise(p * 9.f), .085f, .060f), .02f); for (F x : {-.55f, .35f}) d = min(d, sBox(q - V3(x, .02f, -.03f), V3(.045f, .20f, .04f), .012f)); for (int i = 0; i < 9; i++) { V3 o(mix(-1.05f, 1.05f, (i + .5f) / 9), .03f, .12f * (rnd(i, 2) - .3f)); F r = mix(.09f, .19f, rnd(i, 3)); d = min(d, sEll(ry(p - o, i), V3(r * 1.2f, r * .75f, r)) - .05f * noise(p * 7.f + V3(i))); } return d * .85f; }, [](const Ctx &c) { if (fabsf(c.p.z) < .075f && c.p.y > .12f) { Paint o = wood(c, OAK); o.layer = L_WOOD | GRAIN_X; return mossOn(c, o, .7f); } return ballast(c); }, V3(-1.35f, -.12f, -.35f), V3(1.35f, .5f, .42f), .030f, 620, L_STONE, 1.4f, false);
  rope({V3(-.8f, .20f, .06f), V3(-.45f, .10f, .20f), V3(-.1f, .05f, .30f), V3(.25f, .12f, .20f), V3(.45f, .24f, .02f), V3(.8f, .06f, .16f)}, .020f, 4, hemp, L_ROPE, 4, 3);
  done(.5f);
}
// ───────── a mast behind the roofs with her rigging still up, and weed for ivy
static void mast() {
  rope({V3(0, -.5f, 0), V3(.08f, 5, .05f), V3(.02f, 10.8f, 0)}, .17f, 6, [](const Ctx &c) { return wood(c, OAK); }, L_WOOD, 1.1f, 3, .07f); rope({V3(-1.9f, 7.7f, .1f), V3(0, 7.95f, .14f), V3(1.8f, 8.35f, .1f)}, .065f, 5, [](const Ctx &c) { return wood(c, OAK); }, L_WOOD | GRAIN_X, 1.2f, 1); rope({V3(-.7f, 6.35f, 0), V3(.7f, 6.4f, 0)}, .05f, 4, [](const Ctx &c) { return wood(c, OAK); }, L_WOOD | GRAIN_X, 1.2f, 1);
  for (int sd = -1; sd <= 1; sd += 2) { V3 t(sd * .55f, 6.45f, 0), f[4]; for (int i = 0; i < 4; i++) { f[i] = V3(sd * (2.0f + .12f * i), .0f, (i - 1.5f) * .55f); rope({f[i], mix(f[i], t, .5f) - V3(0, .06f, 0), t}, .024f, 4, tarred, L_ROPE, 3, 1); } for (int k = 1; k < 15; k++) { if (rnd(k, sd + 40) < .15f) continue; F u = k / 16.f; rope({mix(f[0], t, u), mix(f[3], t, u) - V3(0, rnd(k, sd + 41) < .15f ? .2f : 0, 0)}, .013f, 3, hemp, L_ROPE, 4, 1); }
    /* weed climbing */ for (int i = 0; i < 9; i++) { F u = .08f + .62f * powf(rnd(i, sd + 42), .8f), w = rnd(i, sd + 43); V3 o = mix(mix(f[0], f[3], w), t, u); F L = mix(.5f, 1.3f, rnd(i, sd + 44)), a = rnd(i, sd + 45) * TAU; sheet(1, 4, [=](F q, F v) { return o + V3(cosf(a) * (q - .5f) * .16f * sinf(PI * min(v * .9f + .12f, 1.f)) + .12f * sinf(v * 4 + i) * v, L * v, sinf(a) * (q - .5f) * .16f + .1f * cosf(v * 3 + i) * v); }, weed, L_KELP, 1.6f); } }
  for (int i = 0; i < 6; i++) { V3 o(mix(-1.7f, 1.6f, (i + .5f) / 6), 8.05f + .07f * i, .1f); F L = .5f + .8f * rnd(i, 51); sheet(1, 3, [=](F q, F v) { return o + V3((q - .5f) * .3f * (1 - .5f * v) + .15f * sinf(v * 3 + i), -L * v, .1f * sinf(v * 4 + i)); }, [](const Ctx &c) { Paint o = mClothDark(c); o.col = mix(hex(0x4a4638), hex(0x837b66), sat(.5f + fbm(c.p * 4.f))) * .7f; o.sss = .4f; return o; }, L_CLOTH, 3); }
  done(1.2f);
}
// ───────── a little ship on a thread, somebody's thank-you. It strains upwards
static void votive() {
  rope({V3(0, 0, 0), V3(.05f, 2.4f, .03f), V3(0, 5.1f, 0)}, .006f, 3, hemp, L_ROPE, 6, 2);
  part("ship", [](V3 p) { V3 q = p - V3(0, 5.22f, 0); F t = q.z / .30f; F w = .075f * powf(max(1 - t * t, 0.f), .7f); F y = q.y - .05f * t * t; F d = smax((fabsf(q.x) - w * powf(sat((y + .10f) / .13f), .6f)) * .7f, max(y - .03f, -.10f - y), .01f); d = max(d, fabsf(q.z) - .30f); d = min(d, sCap(q, V3(0, 0, .02f), V3(0, .40f, .02f), .008f)); d = min(d, sCap(q, V3(-.11f, .32f, .03f), V3(.11f, .32f, .03f), .006f)); F s = (q.y - .20f) / .13f; F bel = .045f * (1 - s * s); return min(d, smax(fabsf(q.z - .035f - bel) - .008f, max(fabsf(q.x) - .10f + .02f * fabsf(s), fabsf(q.y - .19f) - .12f), .008f)); }, [](const Ctx &c) { F y = c.p.y - 5.22f; if (y > .06f && fabsf(c.p.x) > .012f && y < .33f) { Paint o; o.col = hex(0xb8ac8c); o.rough = .9f; o.sss = .5f; o.layer = L_CLOTH; o.scale = 5; return o; } Paint g = mGilt(c, .5f), w = wood(c, PINE); return y < .03f ? mixP(w, g, ss(-.1f, .2f, fbm(c.p * 11.f))) : w; }, V3(-.15f, 5.08f, -.34f), V3(.15f, 5.66f, .34f), .0135f, 330, L_WOOD | GRAIN_Z, 3);
  done(.3f, false);
}

// ───────────────────────── what they prayed to ─────────────────────────
// half a boat on end, and in it his oilskins, standing as he stood. The oar behind makes the halo
static void shrine() {
  static Hull H; H = Hull(); H.L = 9.4f; H.B = 1.08f; H.D = 1.18f; H.sheer = 0; H.stem = 3.0f; H.stemP = .7f; H.fine = 2.5f; H.full = .72f; H.vee = 2.2f; H.bil = .66f; H.N = 7; H.len = 2.2f; H.lap = .035f; H.mess = .7f; H.copper = 2; H.seed = 51; H.band = V3(.07f, .20f, .16f); H.build(); const Hull *K = &H; const Xf X{V3(0, 0, .28f), 0, -PI / 2 + .03f};
  auto star = [](V3 q, F *k = nullptr) { V2 u(q.x / .21f + 9.3f, q.z / .21f); int i = (int)floorf(u.x), j = (int)floorf(u.y); V2 c(i + .25f + .5f * rnd(i, j, 1), j + .25f + .5f * rnd(i, j, 2)); (void)k; return rnd(i, j, 3) < .55f ? len(u - c) * .21f : 9.f; };
  partAt(X, "boat", [=](V3 p) { F s = K->skin(p); F d = smax(K->sides(p), -(s + .075f), .012f); d = smax(d, max(-.3f - p.z, -.02f - p.y), .02f); /* frames inside */ F z = (fract(p.z / .62f) - .5f) * .62f; d = min(d, smax(smax(fabsf(s + .10f) - .05f, fabsf(z) - .035f, .012f), max(-.02f - p.y, -.3f - p.z), .01f)); /* gilt nails for stars */ F st = star(p); d = min(d, max(len(V2(st, s + .075f)) - .022f, .06f - p.y)); return d * .85f; },
    [=](const Ctx &c) { F s = K->skin(c.p); if (s < -.055f && c.p.y > .02f) { F st = star(c.p); if (st < .024f && s < -.078f) { Paint g = mGilt(c, .1f); g.layer = L_GILT; g.scale = 4; g.emis = .10f; return g; } Paint o = wood(c, OAK); Paint b = o; b.col = mix(hex(0x0d2430), hex(0x1d4a52), sat(.5f + fbm(c.p * 3.f))); b.rough = .7f; o = mixP(o, b, ss(.35f, .0f, fbm(c.p * 5.f) + edgeW(c) * .3f)); o = candlelit(o, .55f * ss(2.4f, .5f, c.p.z)); o.emis *= .4f; o.layer = L_WOOD; o.scale = 1.4f; return o; } return K->sidesPaint(c, c.p, 0); }, V3(-1.35f, -.1f, -.35f), V3(1.35f, 1.4f, 4.8f), .030f, 3400, L_WOOD, 1.1f);
  partAt(X, "bones", [=](V3 p) { return smax(K->bones(p), -.3f - p.z, .02f); }, [=](const Ctx &c) { Paint o = wood(c, OAK * .8f); if (c.p.y < .12f) { Paint g = mGilt(c, .8f); g.col = g.col * .6f; g.layer = L_GILT; g.scale = 2; o = mixP(o, g, .8f * ss(-.1f, .2f, fbm(c.p * 2.5f) + edgeW(c) * .3f)); } return o; }, V3(-1.35f, -.25f, -.35f), V3(1.35f, 1.45f, 5.0f), .030f, 760, L_WOOD, 1.2f);
  // a shelf to stand on, wax over the edge of it
  part("shelf", [=](V3 p) { V3 q = X.to(p); F d = smax(max(K->skin(q) + .06f, max(p.y - .52f, -.2f - p.y)), .03f - q.y, .02f); F b = (fract(p.x / .2f) - .5f) * .2f; d -= .010f * ss(.0f, .02f, .1f - fabsf(b)); return d; }, [](const Ctx &c) { return candlelit(wood(c, OAK * 1.1f), .5f * ss(.4f, .52f, c.p.y)); }, V3(-1.1f, -.2f, -.9f), V3(1.1f, .6f, .4f), .03f, 260, L_WOOD, 1.4f);
  part("wax", [](V3 p) { F d = 9; for (int i = 0; i < 13; i++) { F x = mix(-.72f, .72f, (i + .5f) / 13) + .03f * (rnd(i, 7) - .5f), z = .10f + .10f * rnd(i, 8) - .16f * x * x; F L = mix(.05f, .30f, powf(rnd(i, 9), 1.5f)), R = mix(.024f, .040f, rnd(i, 10)); if (fabsf(x) < .26f) { L *= .5f; z += .05f; } V3 q = p - V3(x, .50f, z); F r = len(V2(q.x, q.z)), a = atan2f(q.x, q.z); F c = smax(r - R - .008f * sinf(a * 5 + i) * ss(L, 0, q.y) - .02f * ss(.07f, 0, q.y), max(-q.y - .02f, q.y - L), .008f); c = max(c, -sSphere(q - V3(0, L + .010f, 0), R * .7f)); d = smin(d, c, .02f); if (rnd(i, 11) < .6f) { F D = mix(.15f, .42f, rnd(i, 12)); d = smin(d, sCone(p, V3(x, .51f, z + .06f), V3(x + .02f, .5f - D, .295f - .1f * x * x), .026f, .018f), .025f); } } d = smin(d, sEll(p - V3(0, .515f, .15f), V3(.80f, .022f, .13f)), .03f); return d; }, [](const Ctx &c) { Paint o = mWax(c, V3(.62f, .50f, .30f)); F t = ss(.52f, .78f, c.p.y); o.col = mix(o.col, V3(1.f, .62f, .26f), t * .5f); o.emis = .06f + .2f * t; return o; }, V3(-.9f, .02f, -.1f), V3(.9f, .9f, .42f), .0145f, 1500, L_WAX, 2.4f, false);
  // the coat. Nobody is in it
  const F cz = -.30f; part("coat", [=](V3 p) { V3 q = p - V3(0, 0, cz); F y = q.y, t = sat((y - .88f) / 1.42f); F a = atan2f(q.x, q.z); F R = mix(.40f, .255f, ss(0, .62f, t)) + .03f * ss(.62f, .95f, t); F fold = (.022f * (1 - t) + .006f) * sinf(a * 9 + 1.4f * sinf(y * 3.f) + 3 * noise(p * 1.6f)); F d = (len(V2(q.x, q.z * 1.42f)) - R - fold) * .72f; d = smax(d, max(.88f - y + .03f * sinf(a * 4), y - 2.34f), .05f); d = smin(d, sEll(q - V3(0, 2.28f, 0), V3(.29f, .12f, .17f)), .08f);
    V3 s(fabsf(q.x), y, q.z); F ar = sCone(s, V3(.29f, 2.25f, 0), V3(.40f, 1.72f, .05f), .095f, .095f); ar = smin(ar, sCone(s, V3(.40f, 1.72f, .05f), V3(.37f, 1.27f, .14f), .095f, .110f), .05f); ar -= .010f * sinf(y * 34 + 4 * noise(p * 4.f)); ar = smax(ar, -(sCap(s, V3(.37f, 1.36f, .13f), V3(.355f, 1.05f, .19f), .080f)), .01f); d = smin(d, ar, .035f); /* collar round nothing */ F cr = len(V2(q.x, q.z * 1.15f)); F co = smax(fabsf(cr - .125f - .05f * (y - 2.36f)) - .016f, max(2.28f - y, y - 2.47f - .05f * q.z / .15f), .01f); d = min(smax(d, -max(cr - .105f, 2.20f - y), .02f), co); /* front lap and toggles */ F fl = smax(fabsf(q.x - .035f) - .055f, max(.95f - y, y - 2.28f), .02f); if (q.z > 0) d = min(d, max(d - .016f, fl)); for (int i = 0; i < 5; i++) { V3 g = q - V3(.035f, 1.18f + .25f * i, 0); F zf = (mix(.40f, .255f, ss(0, .62f, sat((g.y + 1.18f + .25f * i - .88f) / 1.42f)))) / 1.42f + .035f; d = min(d, sCap(g, V3(-.04f, 0, zf), V3(.04f, 0, zf), .014f)); }
    /* a rope for a belt */ F by = y - 1.62f - .02f * sinf(a * 2); d = min(d, len(V2(d, by)) - .022f); return d * .9f; }, [=](const Ctx &c) { V3 q = c.p - V3(0, 0, cz); if (q.y > 2.18f && len(V2(q.x, q.z * 1.15f)) < .115f) { Paint k; k.col = V3(.002f); k.rough = 1; return k; } if (fabsf(q.y - 1.62f - .02f * sinf(atan2f(q.x, q.z) * 2)) < .026f) { Paint o = mRope(c); o.layer = L_ROPE; o.scale = 5; return o; } Paint o = mOilskin(c, V3(.20f, .120f, .030f)); return candlelit(o, .35f * ss(1.7f, .9f, q.y) * ss(-.2f, .5f, c.n.z)); }, V3(-.58f, .8f, cz - .4f), V3(.58f, 2.6f, cz + .45f), .0185f, 2600, L_OILSKIN, 2.2f);
  part("hat", [=](V3 p) { V3 q = rx(p - V3(0, 2.66f, cz + .01f), -.16f); F r = len(V2(q.x, q.z)); F crown = smax(sEll(q, V3(.155f, .155f, .175f)), -.02f - q.y, .02f); F br = q.y + .015f + .30f * (r - .14f) * (q.z < 0 ? 1.4f : .7f); F bR = .235f + .10f * ss(.0f, -.2f, q.z); F brim = smax(fabsf(br) - .011f, max(r - bR, .12f - r), .01f); F d = smin(crown, brim, .025f); d = max(d, -sEll(q - V3(0, -.05f, 0), V3(.135f, .15f, .15f))); for (int i = 0; i < 6; i++) { F a = i * TAU / 6; d = smin(d, max(fabsf(q.x * cosf(a) - q.z * sinf(a)) - .006f, crown - .006f), .01f); } return d * .85f; }, [](const Ctx &c) { return mOilskin(c, V3(.17f, .10f, .026f)); }, V3(-.4f, 2.4f, cz - .5f), V3(.4f, 2.95f, cz + .4f), .017f, 700, L_OILSKIN, 2.6f);
  part("oar", [=](V3 p) { V3 a(0, .5f, cz - .26f), b(0, 3.45f, cz - .22f); F d = sCone(p, a, b, .030f, .024f); V3 q = p - V3(0, 2.98f, cz - .24f); F t = sat((q.y + .52f) / 1.04f); return smin(d, sBox(q, V3(.07f + .13f * sinf(t * 2.75f), .52f, .016f), .014f), .03f); }, [](const Ctx &c) { Paint o = wood(c, PINE), g = mGilt(c, .30f); g.layer = L_GILT; g.scale = 2; if (c.p.y > 2.4f) { g.emis = .05f; return g; } return o; }, V3(-.25f, .45f, cz - .32f), V3(.25f, 3.55f, cz - .15f), .021f, 260, L_WOOD, 1.6f);
  part("boots", [=](V3 p) { F d = 9; for (int i = 0; i < 2; i++) { V3 q = ry(p - V3(i ? .15f : -.14f, .52f, cz + .10f), i ? .3f : -.22f); F s = smin(sCone(q, V3(0, .09f, -.01f), V3(0, .46f, -.03f), .070f, .088f), sEll(q - V3(0, .06f, .09f), V3(.060f, .065f, .15f)), .035f); s = smax(s, -q.y, .01f); d = min(d, s); } return d; }, [](const Ctx &c) { Paint o = mLeather(c); o.col = o.col * .7f; o.rough = .38f; return candlelit(o, .3f); }, V3(-.35f, .5f, cz - .15f), V3(.36f, 1.05f, cz + .4f), .019f, 420, L_LEATHER, 3, false);
  // what people have pinned to him: tin hands, little fish, a key
  for (int i = 0; i < 11; i++) { F sd = i & 1 ? 1.f : -1.f, z = .9f + .27f * i; F x = K->beam(z / (H.L * .5f)); V3 o = X.at(V3(sd * (x + .01f), -.10f, z)); Xf T{o, .2f * sd, 0, .5f * (rnd(i, 3) - .5f)}; if (i % 3 == 0) partAt(T, "tin", [](V3 p) { return herring(p, .19f); }, mSilver_, V3(-.05f, -.12f, -.03f), V3(.05f, .09f, .03f), .011f, 60, L_SILVER, 4); else if (i % 3 == 1) partAt(T, "tin", [](V3 p) { F d = sBox(p, V3(.030f, .036f, .007f), .006f); for (int k = 0; k < 4; k++) d = min(d, sCap(p, V3((k - 1.5f) * .016f, .03f, 0), V3((k - 1.5f) * .019f, .078f - .008f * fabsf(k - 1.5f), 0), .0075f)); return min(d, sCap(p, V3(.028f, -.01f, 0), V3(.052f, .022f, 0), .008f)); }, mSilver_, V3(-.05f, -.05f, -.02f), V3(.07f, .1f, .02f), .0095f, 80, L_SILVER, 4); }
  part("bed", [](V3 p) { F d = sBox(p - V3(0, -.02f, -.35f), V3(1.18f, .26f, .95f), .12f); return stones(p, d, .42f) * .8f; }, ballast, V3(-1.5f, -.35f, -1.6f), V3(1.5f, .5f, .9f), .045f, 460, L_STONE, 1.1f, false);
  done(.9f, true, 96);
}
static V3 shrineFlame(int i) { F x = mix(-.72f, .72f, (i + .5f) / 13) + .03f * (rnd(i, 7) - .5f), z = .10f + .10f * rnd(i, 8) - .16f * x * x; F L = mix(.05f, .30f, powf(rnd(i, 9), 1.5f)); if (fabsf(x) < .26f) { L *= .5f; z += .05f; } return V3(x, .50f + L + .035f, z); }

// ───────── a figurehead as tall as a house. People touched her face for luck until it was gone
static void figurehead() {
  // her line, from the scroll at the foot of the stem to the crown of her head
  const Frame fr = frame(V3(0, 2.42f, .22f), V3(0, 4.29f, 1.35f), V3(0, 0, 1)); // y up her spine, z out of her breast
  part("stem", [](V3 p) { static Tube t = spline({V3(0, -.5f, -1.55f), V3(0, .6f, -1.45f), V3(0, 1.8f, -1.02f), V3(0, 3.1f, -.28f), V3(0, 4.3f, .42f), V3(0, 5.35f, .80f)}, {.34f, .32f, .29f, .26f, .22f, .14f}, 8); F tt; F d = t(p, &tt); V3 q = p; F side = fabsf(q.x) - .17f; d = smax(d * .9f, side, .04f); d = min(d, smax(d + .06f, side - .05f, .02f)); /* scroll at the foot */ V3 s = p - V3(0, .52f, -.72f); F r = len(V2(s.y, s.z)), a = atan2f(s.y, s.z); F sp = fabsf(fract((log2f(max(r, .02f)) * 1.15f - a / TAU)) - .5f) * r * .55f; F vol = smax(sp - .055f, max(fabsf(s.x) - .15f, r - .46f), .03f); d = smin(d, vol, .04f); /* the break, and splinters */ d = max(d, p.y - 5.1f - .35f * noise(p * V3(7, 1, 7))); return d - .010f * noise(p * 3.f); },
    [](const Ctx &c) { Paint o = wood(c, OAK * .9f); if (c.p.y < 1.2f) o = barnOn(c, o, .8f, 1.6f); return o; }, V3(-.4f, -.45f, -2.f), V3(.4f, 5.5f, 1.1f), .036f, 1300, L_WOOD, 1.1f);
  auto robe = [=](V3 p, F *foldOut) { V3 q = fr.to(p); F y = q.y; F a = atan2f(q.x, q.z); /* skirt running back into the scroll */ static Tube sk = spline({V3(0, .62f, -.72f), V3(0, 1.15f, -.58f), V3(0, 1.85f, -.08f), V3(0, 2.55f, .34f), V3(0, 3.0f, .58f)}, {.20f, .40f, .52f, .40f, .28f}, 8); F tt; F d = sk(p, &tt); F fold = sinf(a * 7 + 2.4f * tt * 3 + 2.f * noise(p * 1.1f)) * .6f + .4f * sinf(a * 13 - tt * 9); fold *= .05f * ss(1.f, .3f, tt) + .006f; if (foldOut) *foldOut = fold; d -= fold; /* hem curling like a wave */ F w = ss(.45f, .05f, tt); d -= .09f * w * sinf(tt * 30 + a * 2);
    /* ribs, breast, shoulders */ d = smin(d, sEll(q - V3(0, 1.02f, .02f), V3(.36f, .46f, .27f)), .16f); d = smin(d, sEll(V3(fabsf(q.x), q.y, q.z) - V3(.150f, 1.02f, .20f), V3(.155f, .165f, .150f)), .07f); d = smin(d, sEll(q - V3(0, 1.42f, -.03f), V3(.47f, .17f, .20f)), .13f); (void)y; return d; };
  part("robe", [=](V3 p) { F d = robe(p, nullptr); V3 q = fr.to(p); /* a sash */ F s = q.y - .52f - .30f * q.x; d = min(d, smax(d - .030f, fabsf(s) - .075f, .02f)); /* sleeves: left reaching out, right laid on her breast */ F l = smin(sCone(p, V3(.42f, 3.68f, .86f), V3(.66f, 3.16f, 1.30f), .165f, .150f), sCone(p, V3(.66f, 3.16f, 1.30f), V3(.56f, 3.02f, 1.78f), .150f, .175f), .06f); l = smin(l, sCone(p, V3(.60f, 2.98f, 1.55f), V3(.62f, 2.45f, 1.30f), .13f, .03f), .10f); F r = smin(sCone(p, V3(-.42f, 3.68f, .86f), V3(-.62f, 3.02f, 1.02f), .165f, .150f), sCone(p, V3(-.62f, 3.02f, 1.02f), V3(-.24f, 3.12f, 1.36f), .150f, .150f), .06f); F ar = min(l, r); ar -= .016f * sinf(p.y * 21 + 5 * noise(p * 2.f)); d = smin(d, ar, .06f); d = smax(d, fr.to(p).y - 1.60f + .25f * fabsf(q.x), .03f); return d * .8f - .006f * noise(p * 5.f); },
    [=](const Ctx &c) { F f = 0; robe(c.p, &f); Paint w = wood(c, OAK * 1.2f); Paint b = mPlaster(c, V3(.055f, .155f, .125f)); b.col = b.col * (.8f + f * 6); V3 q = fr.to(c.p); if (fabsf(q.y - .52f - .30f * q.x) < .08f) { b = mGilt(c, .55f); b.col = b.col * .7f; } if (q.y > 1.18f && fabsf(q.x) < .5f) b = mPlaster(c, V3(.22f, .035f, .03f)); Paint o = mixP(w, b, ss(.34f, .02f, fbm(c.p * 2.2f + V3(4)) + edgeW(c) * .3f + ss(1.4f, .6f, c.p.y) * .25f)); o.layer = L_PLASTER; o.scale = 1.6f; o.col = mix(o.col, hex(0x0d1210), cav(c) * .5f); if (c.p.y < 1.4f) o = barnOn(c, o, .8f, 1.8f); return o; }, V3(-1.0f, .2f, -1.35f), V3(1.0f, 4.2f, 2.1f), .030f, 5200, L_PLASTER, 1.6f);
  // head and hands: bare wood under old paint, polished by palms
  const V3 hc(0, 4.20f, 1.33f); const Xf HX{hc, 0, .42f}; auto head = [=](V3 p) { V3 q = HX.to(p); V3 s(fabsf(q.x), q.y, q.z); F d = sEll(q - V3(0, .06f, -.03f), V3(.200f, .245f, .235f)); d = smin(d, sEll(q - V3(0, -.11f, .06f), V3(.135f, .165f, .150f)), .07f); /* what is left of a face: a brow, a nose, two shallows */ d = smax(d, -(sEll(s - V3(.080f, .015f, .245f), V3(.062f, .036f, .050f))), .06f); d = smin(d, sCone(q, V3(0, .045f, .190f), V3(0, -.060f, .222f), .016f, .024f), .05f); d = smax(d, -sEll(q - V3(0, -.135f, .235f), V3(.045f, .012f, .03f)), .03f); return smin(d, sCone(q, V3(0, -.12f, -.06f), V3(0, -.52f, -.20f), .112f, .165f), .07f); };
  part("head", [=](V3 p) { return head(p) * .9f; }, [=](const Ctx &c) { V3 q = HX.to(c.p); Paint o = mIvory(c); o.col = mix(hex(0xa9977a), hex(0xd9ccb0), sat(.5f + fbm(c.p * 5.f))); F f = ss(.02f, .16f, q.z) * ss(.30f, .1f, len(V2(q.x, q.y + .02f))); o.rough = mix(.62f, .24f, f); Paint p = mPlaster(c, V3(.52f, .40f, .32f)); o = mixP(p, o, sat(f * 1.4f + ss(.0f, .3f, fbm(c.p * 6.f)))); o.col = mix(o.col, hex(0x241a12), cav(c) * .7f); o.layer = L_IVORY; o.scale = 1.6f; return o; }, hc - V3(.35f, .75f, .55f), hc + V3(.35f, .45f, .45f), .0155f, 1500, L_IVORY, 1.6f, false);
  auto hand = [](V3 p, V3 w, V3 dir, V3 up, F curl) { Frame f = frame(w, w + dir, up); V3 q = f.to(p); F d = sEll(q - V3(0, .09f, 0), V3(.066f, .105f, .034f)); for (int i = 0; i < 4; i++) { V3 a((i - 1.5f) * .032f, .165f, 0), b((i - 1.5f) * .038f, .25f - .012f * fabsf(i - 1.2f), -.03f * curl), c((i - 1.5f) * .038f, .30f - .05f * curl, -.10f * curl); d = smin(d, smin(sCone(q, a, b, .021f, .018f), sCone(q, b, c, .018f, .013f), .01f), .018f); } return smin(d, sCone(q, V3(.055f, .05f, 0), V3(.115f, .13f, -.02f - .03f * curl), .022f, .015f), .02f); };
  part("hands", [=](V3 p) { F l = hand(p, V3(.555f, 3.00f, 1.80f), norm(V3(-.1f, -.10f, 1)), V3(0, 1, 0), 1.f); F r = hand(p, V3(-.26f, 3.12f, 1.42f), norm(V3(1, .30f, .25f)), norm(V3(0, .3f, 1)), .5f); return min(l, r); }, [](const Ctx &c) { Paint o = mPlaster(c, V3(.46f, .35f, .27f)); o.layer = L_IVORY; o.scale = 2; o.rough = .5f; return o; }, V3(-.6f, 2.7f, 1.1f), V3(.75f, 3.45f, 2.25f), .0155f, 900, L_IVORY, 2, false);
  // her hair goes up, like everything
  static vector<Tube> hs; hs.clear(); for (int i = 0; i < 13; i++) { F a = mix(-1.9f, 1.9f, (i + .5f) / 13) + .2f * (rnd(i, 1) - .5f); V3 b = HX.at(V3(sinf(a) * .19f, .08f + .10f * cosf(a * .8f), -.05f - .13f * cosf(a * .5f))); F L = mix(.7f, 1.45f, rnd(i, 2)); vector<V3> k; vector<F> r; V3 p = b, g = norm(V3(sinf(a) * .7f, .8f, -.75f)); for (int j = 0; j < 6; j++) { k.push_back(p); r.push_back(mix(.072f, .012f, powf(j / 5.f, 1.3f))); g = norm(g + V3(.30f * sinf(j * 1.9f + i * 1.3f), .34f, .16f * cosf(j * 2.1f + i))); p += g * (L / 5); } hs.push_back(spline(k, r, 5)); }
  part("hair", [=](V3 p) { F d = 9; for (auto &t : hs) d = smin(d, t(p), .035f); V3 q = HX.to(p); F cap = smax(sEll(q - V3(0, .07f, -.05f), V3(.222f, .262f, .250f)), q.z - .10f + .35f * fabsf(q.x) - .5f * max(q.y - .1f, 0.f), .03f); d = smin(d, cap, .04f); d -= .010f * sinf(atan2f(q.x, q.y + 1.f) * 60 + 5 * noise(p * 3.f)); return d * .8f; }, [](const Ctx &c) { Paint g = mGilt(c, .55f), w = wood(c, OAK); g.col = g.col * .75f; return mixP(w, g, ss(-.15f, .15f, fbm(c.p * 2.4f) + edgeW(c) * .3f)); }, hc - V3(1.1f, .5f, 1.3f), hc + V3(1.1f, 1.75f, .45f), .026f, 2300, L_GILT, 2.2f);
  // the lantern she was never without
  rope({V3(.52f, 2.92f, 2.02f), V3(.52f, 2.74f, 2.03f)}, .012f, 4, mIronRust, L_IRON, 3, 2); lantern(V3(.52f, 2.36f, 2.03f), 1.25f, 1, 420);
  part("bed", [](V3 p) { F d = sBox(p - V3(0, .06f, -1.25f), V3(.92f, .52f - .1f * p.z * 0, 1.05f), .14f); d = min(d, sBox(p - V3(0, .06f, -.35f), V3(.55f, .24f, .6f), .1f)); return stones(p, d, .46f) * .8f; }, ballast, V3(-1.25f, -.35f, -2.6f), V3(1.25f, .95f, .5f), .045f, 620, L_STONE, 1.1f, false);
  rope({V3(-.75f, .28f, -1.7f), V3(-.30f, 1.55f, -1.45f), V3(0, 1.72f, -1.52f), V3(.30f, 1.55f, -1.45f), V3(.78f, .22f, -1.6f)}, .045f, 5, hemp, L_ROPE, 2.5f, 4); rope({V3(-.8f, .3f, -.9f), V3(-.28f, 1.62f, -1.0f), V3(0, 1.95f, -1.2f), V3(.28f, 1.62f, -1.0f), V3(.82f, .26f, -1.0f)}, .045f, 5, hemp, L_ROPE, 2.5f, 4);
  done(1.1f, true, 96);
}

// ───────────────────────── far off ─────────────────────────
// the church. Nineteen hulls, stem to stem, and the wheel in the middle of it. Real size: its masts touch the sea
static void cathedral() {
  struct Tw { F x, z, w, d, h, tilt; int id; }; static const Tw T[9] = {{-8.6f, 2.f, 3.1f, 3.4f, 31, .03f, 1}, {8.9f, 1.5f, 3.2f, 3.4f, 26.5f, -.045f, 2}, {-13.6f, -3.f, 2.5f, 3.f, 19, .08f, 3}, {14.0f, -3.f, 2.6f, 3.f, 21, -.09f, 4}, {-17.6f, -6.f, 2.2f, 2.6f, 12.5f, .13f, 5}, {18.0f, -6.f, 2.1f, 2.6f, 11, -.14f, 6}, {-4.6f, -9.f, 2.7f, 3.f, 34, .02f, 7}, {5.2f, -10.f, 2.6f, 3.f, 30, -.03f, 8}, {0, -13.f, 3.4f, 3.6f, 38, 0, 9}};
  auto hull = [](V3 p, const Tw &t) { V3 q = rz(p - V3(t.x, 0, t.z), t.tilt); F v = clamp(q.y / t.h, 0, 1); F k = powf(max(1 - powf(v, 2.2f), 0.f), .78f); F w = t.w * k, dd = t.d * k; F r = len(V2(q.x / max(w, .05f), q.z / max(dd, .05f))); F d = (r - 1) * min(w, dd) * .8f; if (q.y > t.h) d = len(V3(q.x, q.y - t.h, q.z)); F l = fract(q.y / 1.7f); d -= .10f * (1 - l); return smax(d, -1.5f - q.y, .1f); };
  const F W = 7.2f, SP = 8.5f; part("front", [=](V3 p) { F d = 9; for (auto &t : T) d = min(d, hull(p, t)); /* the nave itself: a keel turned over, forty metres long */ F ad = ogive(V2(p.x, p.y), W, SP); F nave = smax(ad, max(p.z - 2.6f, -26.f - p.z), .15f); nave = smax(nave, -max(ad + .9f, 1.4f - p.z), .1f); d = min(d, nave); /* side roofs, hull on hull */ for (int s = 0; s < 3; s++) { F x = 10.f + s * 4.6f, y0 = 7.2f - 2.3f * s; F a2 = ogive(V2(fabsf(p.x) - x, p.y - y0 + 4.f), 2.9f, 2.6f); d = min(d, smax(a2, max(p.z + 5.f + s, -24.f - p.z), .15f)); } /* the west door */ d = max(d, -max(ogive(V2(p.x, p.y), 1.9f, 3.0f), .2f - p.z)); d = min(d, smax(fabsf(ogive(V2(p.x, p.y), 1.9f, 3.0f) - .5f) - .45f, fabsf(p.z - 2.2f) - 1.2f, .1f)); return d * .8f; },
    [](const Ctx &c) { Paint o; F n = fbm(c.p * .35f), n2 = fbm(c.p * 1.3f + V3(3)); o.col = mix(hex(0x1a1511), hex(0x3a3024), sat(.5f + n + n2 * .5f)); F g = ss(6.f, 15.f, c.p.y + n * 10); o.col = mix(o.col, mix(hex(0x1c3f37), hex(0x4f8672), sat(.5f + n2)), g * .75f); o.col = mix(o.col, hex(0x070a08), cav(c) * .7f); o.rough = .8f; return o; }, V3(-22, -1.2f, -27), V3(22, 39, 5.5f), .24f, 7000, L_WOOD | GRAIN_X, .35f);
  // the wheel, as big as a house
  const V3 C(0, 12.6f, 2.35f); part("wheel", [=](V3 p) { V3 q = p - C; F r = len(V2(q.x, q.y)), a = atan2f(q.x, q.y), k = TAU / 12, an = a - roundf(a / k) * k; F d = smax(fabsf(r - 3.9f) - .32f, fabsf(q.z) - .5f, .06f); d = min(d, smax(fabsf(r - 1.5f) - .18f, fabsf(q.z) - .35f, .05f)); F sx = sinf(an) * r, sy = cosf(an) * r; return min(d, max(len(V2(sx, q.z)) - .14f, max(.2f - sy, sy - 4.75f))); }, [](const Ctx &c) { return wood(c, OAK * .6f); }, C - V3(5, 5, .8f), C + V3(5, 5, .8f), .13f, 1300, L_WOOD, .5f);
  for (int i = 0; i < 12; i++) { F a0 = i * TAU / 12, a1 = (i + 1) * TAU / 12; for (int z = 0; z < 2; z++) { F r0 = z ? 1.6f : .1f, r1 = z ? 3.7f : 1.5f; sheet(2, z ? 3 : 1, [=](F u, F v) { F a = mix(a0, a1, u), r = mix(r0, r1, v); return C + V3(sinf(a) * r, cosf(a) * r, .05f); }, [=](const Ctx &c) { Paint o; F r = len(V2(c.p.x - C.x, c.p.y - C.y)); o.col = r < 1.6f ? AMBER : mix(V3(.85f, .05f, .05f), V3(.95f, .22f, .05f), rnd(i, 3)); if (r > 3.3f) o.col = i & 1 ? AMBER * .8f : V3(.5f, .02f, .05f); o.emis = (r < 1.6f ? 1.f : .85f) * (.7f + .3f * rnd(i, 4)); o.rough = .3f; o.layer = L_PANES_; o.scale = .25f; return o; }, L_PANES_, .25f, false); } }
  // small windows, hundreds of lives
  for (int i = 0; i < 74; i++) { const Tw &t = T[i % 7 == 6 ? 0 : i % 9]; F y = mix(2.2f, t.h * .78f, powf(rnd(i, 31), 1.2f)); F v = y / t.h, k = powf(max(1 - powf(v, 2.2f), 0.f), .78f); F a = mix(-1.15f, 1.15f, rnd(i, 32)); V3 q(sinf(a) * t.w * k, y, cosf(a) * t.d * k); q = rz(q, -t.tilt) + V3(t.x, 0, t.z); V3 n = norm(V3(sinf(a) / t.w, 0, cosf(a) / t.d)), s(n.z, 0, -n.x); F w = mix(.16f, .34f, rnd(i, 33)), h = w * mix(1.6f, 2.8f, rnd(i, 34)), e = mix(.35f, 1.f, rnd(i, 35)); q += n * .22f; V3 col = rnd(i, 36) < .86f ? AMBER : WINE; sheet(1, 1, [=](F u, F v) { return q + s * ((u - .5f) * 2 * w * (v > .6f ? .5f : 1)) + V3(0, h * v, 0); }, [=](const Ctx &) { Paint o; o.col = col; o.emis = e; o.rough = .4f; return o; }, L_PANES_, .5f, false); }
  // masts, yards, rigging, and the five chains that go on up
  auto spar = [](V3 a, V3 b, F r) { rope({a, b}, r, 5, [](const Ctx &c) { return wood(c, OAK * .6f); }, L_WOOD, .5f, 1, r * .6f); }; for (auto &t : T) { V3 a = V3(t.x - sinf(-t.tilt) * -t.h * 0 + t.h * sinf(t.tilt), t.h * cosf(t.tilt) - 1, t.z); if (t.h > 18) { F L = 43 - a.y; L = min(L, 9.f); spar(a, a + V3(0, L, 0), .22f); for (int k = 0; k < 2; k++) { F y = a.y + L * (.35f + .33f * k), w = 2.6f - .9f * k; spar(V3(a.x - w, y - .3f, a.z), V3(a.x + w, y + .3f, a.z), .10f); } } }
  auto line = [](V3 a, V3 b, F r = .06f) { V3 m = mix(a, b, .5f) - V3(0, .04f * len(b - a), 0); rope({a, m, b}, r, 3, tarred, L_ROPE, 1, 3); }; line(V3(-8.f, 37, 2), V3(-22, 0, 2)); line(V3(8.6f, 33, 1.5f), V3(22, 0, 2)); line(V3(-8, 36, 2), V3(0, 42, -13)); line(V3(8.6f, 32, 1.5f), V3(0, 42, -13)); line(V3(-13, 27, -3), V3(-24, -.5f, -6)); line(V3(13.5f, 28, -3), V3(24, -.5f, -6)); line(V3(-8, 34, 2), V3(8.6f, 31, 1.5f)); line(V3(-4.6f, 38, -9), V3(-13, 24, -3)); line(V3(5, 35, -10), V3(13.5f, 26, -3));
  for (int i = 0; i < 5; i++) { F a = i * TAU / 5; rope({V3(sinf(a) * 2.2f, 17, -6 + cosf(a) * 2.2f), V3(sinf(a) * 1.4f, 46, -6 + cosf(a) * 1.4f)}, .20f, 4, mIronRust, L_IRON, .5f, 1); }
  // oars for buttresses
  for (int sd = -1; sd <= 1; sd += 2) for (int i = 0; i < 6; i++) { F z = -4.f - i * 3.6f; spar(V3(sd * 24.f, -.5f, z + 1), V3(sd * 9.f, 14.5f - .5f * i, z), .24f); }
  // houses that came loose, still tied to her
  done(9.f, true, 64);
}
static void spire() { // one hull on end, black, a long way off
  part("hull", [](V3 p) { V3 q = rz(p, .06f); F v = clamp(q.y / 24, 0, 1), k = powf(max(1 - powf(v, 2.3f), 0.f), .75f); F r = len(V2(q.x / max(3.1f * k, .05f), q.z / max(2.7f * k, .05f))); F d = (r - 1) * 2.7f * max(k, .1f) * .75f; if (q.y > 24) d = len(q - V3(0, 24, 0)); d -= .12f * (1 - fract(q.y / 1.6f)); d = smax(d, -1.f - q.y, .1f); V3 w = q - V3(2.f, 9.f, 1.6f); return max(d, -(len(w * V3(.8f, .5f, .8f)) - 1.5f + noise(p * .8f))); }, [](const Ctx &c) { Paint o; F n = fbm(c.p * .5f); o.col = mix(hex(0x161310), hex(0x2f2a22), sat(.5f + n)); o.col = mix(o.col, hex(0x25483f), ss(8.f, 17.f, c.p.y + n * 8) * .7f); o.rough = .85f; return o; }, V3(-4.5f, -1.f, -3.2f), V3(4.5f, 25, 3.2f), .19f, 1000, L_WOOD | GRAIN_X, .35f);
  rope({V3(-1.4f, 22, 0), V3(-1.4f, 34, 0)}, .18f, 4, [](const Ctx &c) { return wood(c, OAK * .6f); }, L_WOOD, .5f, 1, .08f); rope({V3(-3.6f, 27, .2f), V3(.8f, 27.8f, -.2f)}, .09f, 4, [](const Ctx &c) { return wood(c, OAK * .6f); }, L_WOOD, .5f, 1); for (int sd = -1; sd <= 1; sd += 2) rope({V3(-1.4f, 31, 0), V3(sd * 5.f - 1, 12, sd * 2.f), V3(sd * 8.f - .5f, 0, sd * 3.f)}, .05f, 3, tarred, L_ROPE, 1, 2); for (int i = 0; i < 5; i++) { F y = 3 + 3.1f * i + rnd(i, 3), a = mix(-.9f, .9f, rnd(i, 4)); F v = y / 24, k = powf(max(1 - powf(v, 2.3f), 0.f), .75f); V3 q = rz(V3(sinf(a) * 3.3f * k, y, cosf(a) * 2.95f * k), -.06f), s(cosf(a), 0, -sinf(a)); sheet(1, 1, [=](F u, F w) { return q + s * ((u - .5f) * .5f) + V3(0, .8f * w, 0); }, [=](const Ctx &) { Paint o; o.col = AMBER; o.emis = .8f; return o; }, L_PANES_, .5f, false); }
  done(5.f, true, 48);
}

struct Piece { const char *name; void (*make)(); F lod; int bits; };
static const Piece ALL[] = {{"house", house, .20f, 14}, {"stern", stern, .18f, 14}, {"bow", bow, .18f, 14}, {"ogives", ogives, .20f, 14}, {"vault", vault, .22f, 14}, {"arch", arch, .25f, 14}, {"rose", rose, .28f, 14}, {"cradle", cradle, .25f, 14},
  {"belfry", belfry, .25f, 14}, {"aloft", aloft, .30f, 15}, {"garland", garland, .30f, 14}, {"tether", tether, .30f, 15},
  {"lamp", lamp, .28f, 14}, {"candles", candles, .25f, 13}, {"cask", cask, .28f, 14}, {"creels", creels, .35f, 14}, {"ribs", ribs, .24f, 14}, {"deck", deck, .30f, 13}, {"litter", litter, .30f, 13},
  {"oar", oar, .35f, 13}, {"table", table, .24f, 14}, {"net", net, .40f, 14},
  {"washing", washing, .35f, 14}, {"chart", chart, .30f, 14}, {"pegs", pegs, .30f, 14}, {"kerb", kerb, .28f, 13}, {"pew", pew, .28f, 13}, {"mast", mast, .35f, 14}, {"votive", votive, .35f, 14},
  {"shrine", shrine, .22f, 14}, {"figurehead", figurehead, .22f, 14}, {"cathedral", cathedral, .30f, 15}, {"spire", spire, .5f, 14}};
// a quick picture without the game: shots/p_NAME.jpg, from the front, from both sides and close
static void picture(const string &name) {
  Mesh M; if (!loadMesh("par_" + name, M)) return; V3 lo(1e9), hi(-1e9); for (auto &p : M.p) for (int a = 0; a < 3; a++) { lo[a] = min(lo[a], p[a]); hi[a] = max(hi[a], p[a]); } V3 c = (lo + hi) * .5f; F d = len(hi - lo) * 1.75f;
  preview(M, "shots/p_" + name + ".jpg", {{0, .12f, d, c}, {.75f, .12f, d, c}, {-1.1f, .12f, d, c}, {2.5f, .25f, d, c}}, 470, 520, 4, V3(lo.x + .5f, 1.6f, hi.z + 1.6f), 2.5f);
}
int main(int ac, char **av) {
  if (ac > 1 && !strcmp(av[1], "-flames")) { // where the wicks are, for src/regions/parish.js
    printf("candles: ["); for (int i = 0; i < 11; i++) { V3 f = candleAt(i); printf("[%.3f, %.3f, %.3f, .055], ", f.x, f.y, f.z); } printf("]\nshrine: ["); for (int i = 0; i < 13; i++) { V3 f = shrineFlame(i); printf("[%.3f, %.3f, %.3f, .055], ", f.x, f.y, f.z); } printf("]\n"); return 0; }
  string only; bool see = false; for (int i = 1; i < ac; i++) if (!strcmp(av[i], "-d")) gDraft = true; else if (!strcmp(av[i], "-v")) see = true; else only = string(",") + av[i] + ",";
  for (auto &p : ALL) if (only.empty() || only.find(string(",") + p.name + ",") != string::npos) { PIECE = p.name; p.make(); if (see) picture(p.name); }
  Pack pack("build/env_parish"); int nv = 0, nt = 0; for (auto &p : ALL) { Mesh M; if (!loadMesh(string("par_") + p.name, M)) { printf("no %s yet\n", p.name); continue; } nv += (int)M.p.size(); nt += (int)M.idx.size() / 3; writeMesh(pack, M, p.bits, 9, p.lod); }
  pack.close(); printf("the kit: %d verts, %d tris\n", nv, nt); return 0;
}

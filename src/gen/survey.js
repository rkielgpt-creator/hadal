// ───────────────────────── a survey: can everything in a great form be reached, and can one get away again from wherever one falls? ─────────────────────────
// Walks the land and the floors above it on a grid of one metre, the way the game lets a body move: up what is not too steep, down anything.
// It is asked by the tests, and by the ground worker, which sets a way out wherever the survey finds a trap (Form.mend).
const SV = { up: 0.88, land: 0.66, half: 0.42, steep: 1.04, safe: 4.5, brave: 9, most: 15.5, sunk: -0.5, air: 2.1 }; // how steep one can walk (a little less than the engine allows, for the ground is rougher than its plan), the same for half a metre, and from where on one slides; falls that do no harm, that hurt, that one survives; how deep one can wade
class Survey {
  constructor(F) {
    const L = F.L, c = L.cells[F.cell], poly = Lay.poly(L, c), B = 5; // and a few steps into the neighbours' land
    let x0 = 1e9, z0 = 1e9, x1 = -1e9, z1 = -1e9;
    for (const p of poly) (x0 = min(x0, p[0])), (z0 = min(z0, p[1])), (x1 = max(x1, p[0])), (z1 = max(z1, p[1]));
    Object.assign(this, { F, poly, x0: Math.floor(x0) - B, z0: Math.floor(z0) - B });
    const w = (this.w = Math.ceil(x1) + B - this.x0 + 1), d = (this.d = Math.ceil(z1) + B - this.z0 + 1), N = (this.N = w * d), P = F.M.terra.patch(this.x0, this.z0, x1 + B, z1 + B, F);
    this.P = P;
    // floors: the land first, one a square, then whatever lies above it
    const y = (this.y = []), next = (this.next = []), rim = (this.rim = new Uint8Array(N));
    for (let j = 0; j < d; j++) for (let i = 0; i < w; i++) {
      const X = this.x0 + i, Z = this.z0 + j, e = polyD(poly, X, Z);
      rim[j * w + i] = e > 0 ? 1 : 0;
      y.push(e > B ? NaN : P.land(X, Z));
      next.push(-1);
    }
    this.cellOf = [];
    this.runs = [];
    this.deckOf = [];
    for (const q of F.decks) this.lay(q.o);
    this.links();
    for (const q of F.decks) if (q.o.t === 'ladder' || q.o.t === 'lift') this.tie(q);
  }
  cell(x, z) {
    const i = round(x - this.x0), j = round(z - this.z0);
    return i < 0 || j < 0 || i >= this.w || j >= this.d ? -1 : j * this.w + i;
  }
  // a floor over the squares it covers
  lay(o) {
    const seen = new Set(), low = !!o.steps, me = (this.decks = (this.decks || 0) + 1);
    let dir = null; // which way it runs, if it is a way
    const put = (x, z, y) => {
      const c = this.cell(x, z);
      if (c < 0 || seen.has(c)) return;
      seen.add(c);
      this.next.push(this.next[c]);
      this.next[c] = this.y.length;
      this.cellOf.push(c);
      this.runs.push(dir);
      this.deckOf.push(me);
      if (low) this.stair = (this.stair || new Set()).add(this.y.length);
      this.y.push(y);
    };
    if (o.t === 'strip')
      for (let i = 1; i < o.p.length; i++) {
        const a = o.p[i - 1], b = o.p[i], l = hypot(b[0] - a[0], b[1] - a[1]) || 1, u = (b[0] - a[0]) / l, v = (b[1] - a[1]) / l;
        dir = [u, v];
        for (let s = 0; s <= l; s += 0.45) for (let t = -a[3]; t <= a[3]; t += 0.45) put(a[0] + u * s + v * t, a[1] + v * s - u * t, a[2] + ((b[2] - a[2]) * s) / l);
      }
    else if (o.t === 'slab') {
      const w = o.r || hypot(o.w, o.d), co = cos(o.yaw || 0), si = sin(o.yaw || 0), H = o.hole ? (Array.isArray(o.hole[0]) ? o.hole : [o.hole]) : [];
      for (let a = -w; a <= w; a += 0.45) for (let b = -w; b <= w; b += 0.45) {
        if (o.r ? hypot(a, b) > o.r : abs(a) > o.w || abs(b) > o.d) continue;
        const x = o.x + a * co + b * si, z = o.z - a * si + b * co;
        if (!H.some(h => (Array.isArray(h[2]) ? abs(x - h[0]) < h[2][0] && abs(z - h[1]) < h[2][1] : hypot(x - h[0], z - h[1]) < h[2]))) put(x, z, o.y);
      }
    }
  }
  where(n) {
    return n < this.N ? n : this.cellOf[n - this.N];
  }
  spot(n) {
    const c = this.where(n), i = c % this.w;
    return [this.x0 + i, this.z0 + (c - i) / this.w, this.y[n]];
  }
  // the highest floor of a square not above a height; -1 if none
  under(c, top) {
    let b = -1, h = -1e9;
    for (let n = c; n >= 0; n = this.next[n]) if (this.y[n] <= top && this.y[n] > h) (h = this.y[n]), (b = n);
    return b;
  }
  // moves out of every floor, eight ways: where to, and how far it falls (0: it walks)
  links() {
    const { y, w, d, N } = this, M = y.length, to = (this.to = new Int32Array(M * 8).fill(-1)), fall = (this.fall = new Float32Array(M * 8)), S = (this.S = new Uint8Array(N));
    for (let c = 0; c < N; c++) {
      const i = c % w, h = y[c];
      S[c] = max(i ? h - y[c - 1] || 0 : 0, i < w - 1 ? h - y[c + 1] || 0 : 0, c >= w ? h - y[c - w] || 0 : 0, c + w < N ? h - y[c + w] || 0 : 0) > SV.steep ? 1 : 0;
    }
    // Where another floor lies too close above one, nobody gets through: two stairs that cross are two dead ends
    const low = (this.low = new Uint8Array(M));
    if (M > N)
      for (let c = 0; c < N; c++) {
        if (this.next[c] < 0) continue;
        for (let n = c; n >= 0; n = this.next[n]) for (let k = c; k >= 0; k = this.next[k]) if (y[k] > y[n] + 0.06 && y[k] < y[n] + SV.air) low[n] = 1;
      }
    for (let n = 0; n < M; n++) {
      const c = this.where(n), i = c % w, j = (c - i) / w, h = y[n];
      if (!(h > SV.sunk) || low[n]) continue;
      for (let k = 0; k < 8; k++) {
        const a = DX8[k], b = DZ8[k], up = SV.up * (a && b ? 1.414 : 1);
        let u = i, v = j, from = h, at = -1;
        for (let s = 0; s < 7; s++) {
          u += a;
          v += b;
          if (u < 0 || v < 0 || u >= w || v >= d) break;
          let q = this.under(v * w + u, s ? from + 0.2 : from + up); // nobody rises while he falls
          if (q < 0) break;
          if (!s && n < N && q < N && y[q] > h + SV.land * (a && b ? 1.414 : 1)) break; // bare ground is rougher than its plan
          at = q;
          if (s === 0 && y[q] >= h - up) {
            // half way there may be a step that a metre does not show
            const run = y[q] > h + 0.5 && q >= N && (n < N || this.deckOf[q - N] !== this.deckOf[n - N]) ? this.runs[q - N] : null;
            if (run && abs(a * run[0] + b * run[1]) < (a && b ? 1.06 : 0.75)) at = -1; // up on to a stair one comes by its foot. From the side its flank is in the way
            else if (y[q] > h + 0.48 && n < N && q < N) {
              const m = this.P.land(this.x0 + i + a / 2, this.z0 + j + b / 2), lim = SV.half * (a && b ? 1.35 : 1);
              if (m - h > lim || y[q] - m > lim) at = -1;
            }
            break;
          }
          from = y[q];
          if (!(q < N && S[q] && from > SV.sunk)) break; // else it is still falling along a face
        }
        if (at < 0 || low[at]) continue;
        const f = h - y[at];
        to[n * 8 + k] = at;
        fall[n * 8 + k] = f > up ? f : 0;
      }
    }
  }
  // a ladder joins its foot and its top
  tie(q) {
    const a = this.near(...q.foot), b = this.near(...q.top);
    if (a < 0 || b < 0) return;
    for (const [n, m] of [[a, b], [b, a]]) (this.extra = this.extra || []).push([n, m]);
  }
  // squares in which somebody could stand with too little air above him
  tight(any) {
    let n = 0;
    for (let c = 0; c < this.N; c++) {
      const l = [];
      for (let k = c; k >= 0; k = this.next[k]) l.push(k);
      if (l.length < 2) continue;
      l.sort((a, b) => this.y[a] - this.y[b]);
      for (let i = 1; i < l.length; i++) {
        const d = this.y[l[i]] - this.y[l[i - 1]];
        if (d > 1.1 && d < 2.5 && any[l[i - 1]] && !(this.stair && this.stair.has(l[i]))) n++; // under a stair it always grows low
      }
    }
    return n;
  }
  near(x, z, h) {
    const c = this.cell(x, z);
    return c < 0 ? -1 : this.under(c, h + 1.2);
  }
  // everything that can be got to from these floors by falls no deeper than most, or (back) everything they can be got to from
  flood(from, most, back) {
    const { y, to, fall } = this, M = y.length, on = new Uint8Array(M), Q = new Int32Array(M);
    let n = 0;
    for (const f of from) if (f >= 0 && !on[f]) (on[f] = 1), (Q[n++] = f);
    if (back && !this.head) {
      // the moves turned round, sorted by where they lead
      const H = (this.head = new Int32Array(M + 1)), T = (this.tail = new Int32Array(M * 8));
      for (let e = 0; e < to.length; e++) if (to[e] >= 0) H[to[e] + 1]++;
      for (let i = 0; i < M; i++) H[i + 1] += H[i];
      const at = H.slice();
      for (let e = 0; e < to.length; e++) if (to[e] >= 0) T[at[to[e]]++] = e;
    }
    for (let k = 0; k < n; k++) {
      const q = Q[k];
      if (this.extra) for (const [a, b] of this.extra) if ((back ? b : a) === q && !on[back ? a : b]) (on[back ? a : b] = 1), (Q[n++] = back ? a : b);
      if (back)
        for (let i = this.head[q]; i < this.head[q + 1]; i++) {
          const e = this.tail[i], m = e >> 3;
          if (!on[m] && fall[e] <= most) (on[m] = 1), (Q[n++] = m);
        }
      else
        for (let e = q * 8; e < q * 8 + 8; e++) {
          const m = to[e];
          if (m >= 0 && !on[m] && fall[e] <= most && y[m] > SV.sunk) (on[m] = 1), (Q[n++] = m);
        }
    }
    return on;
  }
  // the whole of it: what cannot be reached on foot (cut: on the main road; lost: beside it), and what cannot be left (traps)
  judge() {
    const F = this.F, { y, w, N, to, fall, S, rim } = this, M = y.length, gate = e => this.near(e.x, e.z, e.y), all = F.ports.concat(F.places.filter(p => p.r)),
      s = gate(F.gate), foot = this.flood([s], 0), any = this.flood([s], SV.most), home = this.flood([s], SV.safe, true), rash = this.flood([s], SV.brave, true),
      out = { cut: [], lost: [], traps: [], foot, any, home };
    for (const e of all) {
      const n = gate(e);
      if (n < 0 || !foot[n]) ((e.port ? e.road >= 0 : e.main !== undefined) ? out.cut : out.lost).push(e); // a side road may end in a drop
    }
    const seen = new Uint8Array(M);
    for (let n = 0; n < M; n++) {
      if (!any[n] || home[n] || seen[n] || (n < N && (S[n] || rim[n]))) continue;
      const l = [n];
      let edge = 0;
      seen[n] = 1;
      for (let k = 0; k < l.length; k++)
        for (let e = l[k] * 8; e < l[k] * 8 + 8; e++) {
          const m = to[e];
          if (m >= 0 && !fall[e] && !home[m] && !seen[m] && any[m]) (seen[m] = 1), l.push(m), (edge += m < N && rim[m]);
        }
      // a ledge no bigger than a table may be left by a leap that hurts
      if (l.length > 2 && !edge && !(l.length < 14 && l.some(m => rash[m]))) out.traps.push(l);
    }
    // how much of what can be walked lies over or under something else that can, and how much has another level within a few steps
    let near = 0;
    out.over = out.land = 0;
    for (let c = 0; c < N; c++) {
      if (!any[c] || S[c] || rim[c]) continue;
      out.land++;
      if (this.next[c] >= 0) out.over++;
      for (const o of [6, -6, 6 * w, -6 * w]) if (c + o >= 0 && c + o < N && any[c + o] && abs(y[c + o] - y[c]) > 2.4) {
        near++;
        break;
      }
    }
    out.near = near / max(1, out.land);
    return out;
  }
}
Object.assign(Form.prototype, {
  // a way out of every trap, and a way to whatever cannot be reached: steps cut into the rock, as people would have cut them
  mend() {
    if (this.mended !== undefined) return;
    this.mended = 0;
    for (let k = 0; k < 8; k++) {
      const V = new Survey(this), J = V.judge(), bad = J.traps.map(t => [t, 1.25]);
      for (const e of J.cut.concat(J.lost)) {
        const n = V.near(e.x, e.z, e.y);
        if (n < 0 || !(e.port || e.main !== undefined || !J.any[n] || !J.home[n])) continue;
        // from anywhere one can walk there from; or, if it is the way back that is missing, from anywhere one can walk to
        const on = V.flood([n], 0, !J.any[n] || !J.foot[n]), t = [];
        for (let i = 0; i < on.length; i++) if (on[i] && !(i < V.N && (V.S[i] || V.rim[i]))) t.push(i);
        bad.push([t.length ? t : [n], 1.7]);
      }
      if (!bad.length) break;
      bad.sort((a, b) => b[0].length - a[0].length);
      const cut = [], done = [], again = p => done.some(q => hypot(q[0] - p[0], q[1] - p[1]) < 7); // near one that was just made, first see what it has done
      let placed = false, good = null;
      for (const [t, w] of bad) {
        // the shortest climb from there to ground that leads on: first roughly, then round about the best
        const cost = (n, o) => {
          const p = V.where(n), q = V.where(o), i = p % V.w, j = q % V.w, r = hypot(i - j, (p - i) / V.w - (q - j) / V.w), g = abs(V.y[o] - V.y[n]);
          return r < 1 ? 1e9 : k < 3 ? r * 0.8 + g * 1.6 : r * 4 + g;
        }, few = (l, m) => (l.length <= m ? l : l.filter((_, i) => i % Math.ceil(l.length / m) === 0));
        let best = null;
        const look = (P, Q) => {
          for (const n of P) for (const o of Q) {
            const c = cost(n, o);
            if (!best || c < best.c) best = { c, n, o };
          }
        }, round_ = (n, ok) => {
          const c = V.where(n), i = c % V.w, j = (c - i) / V.w, out = [];
          for (let b = -5; b <= 5; b++) for (let a = -5; a <= 5; a++) {
            const u = i + a, v = j + b, o = v * V.w + u;
            if (u >= 0 && v >= 0 && u < V.w && v < V.d && ok(o)) out.push(o);
          }
          return out;
        }, inT = new Set(t);
        if (!good) for (let o = 0, l = (good = []); o < V.N; o++) if (J.home[o] && J.foot[o] && !V.S[o] && !V.rim[o]) l.push(o);
        const free = good.filter(o => !inT.has(o));
        look(few(t, 260), few(free, 420));
        for (let i = 0; i < 2 && best; i++) look(round_(best.n, o => inT.has(o)).concat(best.n), round_(best.o, o => J.home[o] && J.foot[o] && !V.S[o] && !V.rim[o] && !inT.has(o)));
        if (best) {
          (best.a = V.spot(best.n)), (best.b = V.spot(best.o));
          if (again(best.a) || again(best.b)) {
            placed = true;
            continue;
          }
          done.push(best.a, best.b);
        }
        // where steps would not hold, a plain ladder from the one to the other
        if (best && k >= 3) {
          const [p, q] = best.a[2] < best.b[2] ? [best.a, best.b] : [best.b, best.a], a = atan2(q[0] - p[0], q[1] - p[1]);
          this.decks.push({ mid: p.slice(0, 2), foot: p, top: q, o: { t: 'ladder', x: cm(p[0] + sin(a) * 0.3), z: cm(p[1] + cos(a) * 0.3), yaw: mr(a), y0: cm(p[2]), y1: cm(q[2]), up: true } });
          this.mended++;
          placed = true;
        } else if (best) cut.push({ kind: 'road', a: best.a, b: best.b, w, mend: true });
      }
      if (!cut.length) {
        if (placed) continue;
        break;
      }
      const W = new Paths(this); // the land as it is by now
      for (const l of this.links) if (l.parts && l.parts.length) W.tread(l);
      for (const d of this.decks) if (d.foot) W.guard(d);
      for (const l of cut) {
        const h = atan2(l.b[0] - l.a[0], l.b[1] - l.a[1]);
        Object.assign(l, { via: [], ha: h, hb: h, n: this.links.length });
        this.trace(l, W);
        this.links.push(l);
        if (l.slope > 0.9) l.parts = [];
        const t = this.pave(l);
        this.ways.unshift(...t);
        this.mends.push(...t);
        W.renew();
        this.mended++;
      }
    }
  },
});

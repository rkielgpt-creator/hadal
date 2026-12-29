// ───────────────────────── things that come apart ─────────────────────────
// A Wreck is one skinned mesh with a bone to every part, and one draw however many pieces lie about. The baker (tools/baker/models/_crack.mjs) wrote down
// what it is: { of, mat, kind, c: the middle of each part, p: the corners it meets the ground with, m: its volume, b: the bonds that hold it together,
// in: 1 for what is inside and not seen until out() lets it go, j: for a part that turns on another, as a tail does: [on which one, x, y, z] (bend) }.
// blow() wears down the bonds near a place. What still hangs together and has a footing stays where it is; the rest comes loose, each lot as one body, and
// a lot that lands hard is struck by the ground in its turn. What has come to rest raises the ground there, so that pieces lie on one another.
const WRECK = {
  cell: 0.075, // metres from one point of the heap to the next
  N: 56, // and how many of them to a side
  edge: 0.1, // a step in the heap higher than this is a wall, and is not climbed
  needs: 0.5, // the share of its bonds at any height that has to be left to hold up what is above
  feels: 0.75, // metres round a blow in which that is looked at
  firm: 1e5, // a bond this strong is not parted by blows
  gap: 0.011, // metres that a part which is held by next to nothing stands off its neighbours: that is where the cracks show
  heft: { wood: 640, iron: 5200, rope: 700, wax: 900, stone: 2300, shell: 1900, bone: 1500, cloth: 600, bronze: 6000, clay: 1900, flesh: 1000 }, // kilograms to a cubic metre
  floats: { wood: 1.7, wax: 1.3, rope: 1.12, cloth: 1.05, flesh: 0.97 }, // how many times its weight the water lifts. Left out: it sinks
  lands: { wood: 'thudWood', iron: 'clinkIron', rope: 'thudFlesh', wax: 'thudWax', stone: 'thudStone', shell: 'thudShell', bone: 'thudBone', cloth: 'thudFlesh', bronze: 'clinkIron', clay: 'thudClay', flesh: 'slapFish' },
};
const WreckBones = {
  ...PieceBones,
  rows: [],
  used: [],
  lines: 3,
  // is there room for n more?
  room(n) {
    const b = this.take(n);
    this.free(b);
    return !!b;
  },
};
// what the parts are worked out in, and what has not been turned
let WR_C = new Float64Array(192); // corners, one after another (Wreck.pile)
const WR_V = [0, 0, 0], WR_T = [0, 0, 0, 1], WR_X = [0, 0, 0], WR_Y = [0, 0, 0], WR_J = [0, 0, 0], WR_Q = [0, 0, 0, 1], WR_R = [0, 0, 0, 1], WR_M = [0, 0, 0, 0, 0, 0], WR_9 = [0, 0, 0, 0, 0, 0, 0, 0, 0],
  WR_STILL = { q: [0, 0, 0, 1], o: [0, 0, 0] },
  vset9 = (o, a, b, c, d, e, f, g, h, i) => {
    o[0] = a; o[1] = b; o[2] = c; o[3] = d; o[4] = e; o[5] = f; o[6] = g; o[7] = h; o[8] = i;
    return o;
  };
class Wreck {
  // mesh, is: from its pack. m: where it stands, a row-major 3 × 4. act: more for its actor. solid(s): is this one of the things in World.solids that are it? fling: how far
  // its pieces are thrown (1)
  constructor(o) {
    const { is, m } = o,
      n = (this.n = is.of.length),
      s = (this.s = hyp(m[0], m[4], m[8]) || 1);
    Object.assign(this, { is, m, own: o.solid || (() => false), fling: o.fling || 1, t: 0, lots: [], awake: false, moved: false, heap: null, said: -9 });
    this.pos = [m[3], m[7], m[11]];
    this.base = min(m[7], World.height(m[3], m[11], m[7])); // it may lie upside down
    this.q0 = Wreck.turn(m, s);
    this.x = new Float32Array(n * 3); // the middle of each part, in the world
    this.q = new Float32Array(n * 4); // and how it is turned
    this.kg = new Float32Array(n);
    this.lot = new Int16Array(n).fill(-1); // the body it belongs to, -1 while it stands, -2 while it is inside
    this.turned = {}; // of what turns on another part: by how much, and what that comes to with all it hangs on
    this.cut = {}; // of a part that has broken once more: how much of it is left, as a 3 × 3 in the frame it was modelled in (slim)
    this.big = {}; // of a part that is larger than it was made: how many times (grow)
    this.foot = []; // where each part meets the ground it was put on
    this.worn = {}; // what has been done to a piece that stands by itself
    for (let i = 0; i < n; i++) {
      this.x.set(this.at(is.c[i][0], is.c[i][1], is.c[i][2]), i * 3);
      this.q.set(this.q0, i * 4);
      this.kg[i] = max(0.02, is.m[i] * s * s * s * (WRECK.heft[is.mat[i]] || 1000));
      if (is.in[i]) this.lot[i] = -2;
    }
    let low = 9;
    const L = Array.from({ length: n }, (_, i) => this.corners(i).map(p => [p[0], p[2], p[1] - World.height(p[0], p[2], m[7])]));
    for (const P of L) for (const p of P) low = min(low, p[2]);
    for (const P of L) this.foot.push(P.filter(p => p[2] < max(0, low) + 0.05));
    this.B = is.b.map(b => ({ a: b[0], b: b[1], h: b[2], h0: b[2], p: this.at(b[3], b[4], b[5]) })); // each where it was when it was whole
    this.links = Array.from({ length: n }, () => []);
    for (const b of this.B) (this.links[b.a].push(b), this.links[b.b].push(b));
    this.firm = this.links.map(L => L.some(b => b.h >= WRECK.firm)); // it stands whatever is done to the rest
    this.x0 = this.x.slice();
    const Y = Array.from(this.x0).filter((_, i) => i % 3 === 1 && !is.in[(i - 1) / 3]),
      up = (i, y) => this.x0[i * 3 + 1] > y;
    // five heights: the parts above each, and the bonds that go through it
    this.levels = [0.15, 0.32, 0.5, 0.68, 0.85].map(k => {
      const y = lerp(Math.min(...Y), Math.max(...Y), k);
      return { above: L.map((_, i) => i).filter(i => up(i, y) && !this.firm[i] && !is.in[i]), over: this.B.filter(b => up(b.a, y) !== up(b.b, y) && b.h0 < WRECK.firm) };
    });
    this.bones = WreckBones.take(n);
    if (o.mesh) o.mesh.balls = null; // those would be looked for in the first bones of the line
    this.act = { mesh: o.mesh, skin: 1, row: this.bones ? this.bones.row : 0, off: this.bones ? this.bones.from : 0, rim: 0.05, still: true, ...(o.act || {}) };
    if (this.bones) for (let i = 0; i < n; i++) this.pose(i);
  }
  at(x, y, z) {
    const m = this.m;
    return [m[0] * x + m[1] * y + m[2] * z + m[3], m[4] * x + m[5] * y + m[6] * z + m[7], m[8] * x + m[9] * y + m[10] * z + m[11]];
  }
  X(i) {
    return [this.x[i * 3], this.x[i * 3 + 1], this.x[i * 3 + 2]];
  }
  Q(i) {
    return [this.q[i * 4], this.q[i * 4 + 1], this.q[i * 4 + 2], this.q[i * 4 + 3]];
  }
  // the corners of a part as it lies now
  corners(i) {
    const P = this.is.p[i],
      q = this.Q(i),
      c = this.X(i),
      L = [];
    for (let k = 0; k < P.length; k += 3) L.push(vadd(c, qrot(q, [P[k] * this.s, P[k + 1] * this.s, P[k + 2] * this.s])));
    return L;
  }
  // ───── how much there is to hold up at one of its heights, and how much holds it: when it was whole, and now. Near p only: the far end of a pew
  // does not feel what this end has lost
  strain({ above, over }, p) {
    let m0 = 0,
      m = 0,
      h0 = 0,
      h = 0;
    const X = this.x0,
      near = i => (X[i * 3] - p[0]) ** 2 + (X[i * 3 + 2] - p[2]) ** 2 < WRECK.feels ** 2;
    for (const i of above) {
      if (this.lot[i] === -2 || !near(i)) continue;
      m0 += this.kg[i];
      if (this.lot[i] === -1) m += this.kg[i];
    }
    for (const b of over) {
      if (!near(b.a)) continue;
      h0 += b.h0;
      if (b.h > 0 && this.lot[b.a] === -1) h += b.h;
    }
    return { m0, m, h0, h };
  }
  // ───── the heap: how much higher the ground is for what stands and lies here
  dig() {
    const N = WRECK.N,
      half = (N * WRECK.cell) / 2;
    if (!this.heap) {
      this.ground = new Float32Array(N * N).fill(NaN); // NaN: nobody has asked yet
      this.heap = this.ground.slice();
      this.ox = this.pos[0] - half;
      this.oz = this.pos[2] - half;
    } else this.heap.set(this.ground);
    this.peak = -1e9;
    this.moved = false;
    for (let i = 0; i < this.n; i++) if (this.lot[i] === -1) this.pile(i);
    // from the lowest up: one that has lost what it lay on goes on falling
    const L = this.lots.filter(l => l.rest > 0.3 && l.parts.length).map(l => [this.under(l), l]);
    L.sort((a, b) => a[0] - b[0]);
    for (const [, l] of L) {
      let on = l.wet;
      for (const c of l.P) {
        const p = vaddTo(WR_V, l.x, qrotTo(WR_V, l.q, c));
        if (p[1] < this.floor(p[0], p[2]) + 0.03) on = true;
      }
      if (on) for (const i of l.parts) this.pile(i);
      else this.rouse(l);
    }
  }
  under(l) {
    let y = 1e9;
    for (const c of l.P) y = min(y, l.x[1] + qrotTo(WR_V, l.q, c)[1]);
    return y;
  }
  // the height of the ground there, for the first who asks
  soil(k) {
    const N = WRECK.N;
    return (this.heap[k] = this.ground[k] = World.height(this.ox + ((k % N) + 0.5) * WRECK.cell, this.oz + (floor(k / N) + 0.5) * WRECK.cell, this.base + 0.1));
  }
  pile(i) {
    const N = WRECK.N,
      c0 = this.x[i * 3],
      c1 = this.x[i * 3 + 1],
      c2 = this.x[i * 3 + 2],
      Z = this.is.p[i],
      n = Z.length / 3,
      all = (n * (n + 1)) / 2;
    // its corners as they lie now, one after another in one long list (asked for every part of every heap each time something of it has moved)
    if (WR_C.length < all * 3) WR_C = new Float64Array(all * 3);
    const P = WR_C,
      q = WR_T;
    let m = n,
      broad = false;
    for (let k = 0; k < 4; k++) q[k] = this.q[i * 4 + k];
    for (let k = 0; k < n; k++) {
      WR_V[0] = Z[k * 3] * this.s;
      WR_V[1] = Z[k * 3 + 1] * this.s;
      WR_V[2] = Z[k * 3 + 2] * this.s;
      qrotTo(WR_V, q, WR_V);
      P[k * 3] = c0 + WR_V[0];
      P[k * 3 + 1] = c1 + WR_V[1];
      P[k * 3 + 2] = c2 + WR_V[2];
      if (hyp(P[k * 3] - c0, P[k * 3 + 1] - c1, P[k * 3 + 2] - c2) > 0.16) broad = true;
    }
    // a broad thing covers what is between its corners as well
    if (broad)
      for (let a = 0; a < n; a++)
        for (let b = a + 1; b < n; b++) {
          const x = P[a * 3],
            y = P[a * 3 + 1],
            z = P[a * 3 + 2],
            X = P[b * 3],
            Y = P[b * 3 + 1],
            W = P[b * 3 + 2];
          if (!(hyp(x - X, y - Y, z - W) > 0.12)) continue;
          P[m * 3] = x + (X - x) * 0.5;
          P[m * 3 + 1] = y + (Y - y) * 0.5;
          P[m * 3 + 2] = z + (W - z) * 0.5;
          m++;
        }
    for (let j = 0; j < m; j++)
      for (let u = 0; u <= 1; u += 0.25) {
        const a = floor((lerp(c0, P[j * 3], u) - this.ox) / WRECK.cell),
          b = floor((lerp(c2, P[j * 3 + 2], u) - this.oz) / WRECK.cell);
        if (a < 0 || b < 0 || a >= N || b >= N) continue;
        const k = b * N + a,
          h = lerp(c1, P[j * 3 + 1], u),
          g = this.heap[k];
        if (h > (g === g ? g : this.soil(k))) this.heap[k] = h;
        if (h > this.peak) this.peak = h;
      }
  }
  floor(x, z) {
    const N = WRECK.N,
      u = (x - this.ox) / WRECK.cell - 0.5,
      v = (z - this.oz) / WRECK.cell - 0.5,
      a = floor(u),
      b = floor(v);
    if (a < 0 || b < 0 || a >= N - 1 || b >= N - 1) return World.height(x, z);
    const H = this.heap,
      f = u - a,
      e = v - b,
      k = b * N + a;
    let A = H[k],
      B = H[k + 1],
      C = H[k + N],
      D = H[k + N + 1];
    if (A !== A) A = this.soil(k);
    if (B !== B) B = this.soil(k + 1);
    if (C !== C) C = this.soil(k + N);
    if (D !== D) D = this.soil(k + N + 1);
    return (A * (1 - f) + B * f) * (1 - e) + (C * (1 - f) + D * f) * e;
  }
  // ───── a blow at p going along d. hard: 1 a light strike, 2 a heavy one. wide: how far it is felt. of: which of its things was struck, and the
  // others only feel it. struck: and which part of that, if it is known. → how many lots came loose of it
  blow(p, d, hard = 1, wide = 0.42, fall = false, of = -1, struck = -1) {
    if (!this.bones) return 0;
    if (!this.heap) this.dig();
    const was = this.lots.length,
      held = i => this.lot[i] >= 0 && this.lots[this.lot[i]].held,
      at = this.B.map(b => (b.h > 0 && this.lot[b.a] > -2 && !held(b.a) ? (this.lot[b.a] < 0 ? b.p : this.whereabouts(b)) : null));
    if (!fall) {
      if (this.lot[struck] !== -1) struck = this.nearest(p, of);
      // where it falls there may be nothing left: then on the nearest that still holds
      let near = null,
        d0 = 0.5;
      for (const [i, q] of at.entries()) {
        if (!q || this.lot[this.B[i].a] >= 0 || (of >= 0 && this.is.of[this.B[i].a] !== of)) continue;
        const l = vdist(q, p);
        if (l < d0) {
          d0 = l;
          near = q;
        }
      }
      if (near && d0 > wide * 0.4) p = near;
    }
    const felt = new Set();
    this.B.forEach((b, i) => {
      if (!at[i]) return;
      let r = vdist(at[i], p) / wide;
      if (b.a === struck || b.b === struck) r = min(r, 0.65); // what is struck feels it wherever it is held, however long it is
      if (r >= 1) return;
      // what falls on a thing that stands does it less harm than a blade, and so does a blow at its neighbour
      const k = fall && this.lot[b.a] < 0 ? 0.3 : of < 0 || this.is.of[b.a] === of ? 1 : 0.3;
      b.h -= hard * (1 - r * r) * rnd(0.75, 1.35) * k;
      if (b.h0 < WRECK.firm) felt.add(b.a).add(b.b);
    });
    d = vnorm(d);
    this.part({ p, d, hard, wide, fall, struck });
    for (const i of felt) if (this.lot[i] === -1 && !this.firm[i]) this.gape(i, p, d);
    return this.lots.length - was;
  }
  // what is held less well than it was stands a little off its place
  gape(i, p, d) {
    let k = 0;
    for (const b of this.links[i]) k = max(k, 1 - max(0, b.h) / b.h0);
    const gap = WRECK.gap * this.s * k,
      x = [this.x0[i * 3], this.x0[i * 3 + 1], this.x0[i * 3 + 2]],
      off = vsub(this.X(i), x);
    if (vlen(off) >= gap) return;
    const w = vnorm(vadd(vadd(vnorm(vsub(x, p)), vmul(d, 0.8)), [rnd(-0.5, 0.5), rnd(-0.1, 0.5), rnd(-0.5, 0.5)])),
      a = rnd(-0.5, 0.5) * gap;
    this.x.set(vmad(x, [w[0], max(0, w[1]), w[2]], gap), i * 3);
    this.q.set(qnorm(qmul([a * rnd(4, 9), a * rnd(4, 9), a * rnd(4, 9), 1], this.q0)), i * 4);
    this.pose(i);
  }
  // the standing part that p is nearest to
  nearest(p, of = -1) {
    let best = -1,
      s = 0.3;
    for (let i = 0; i < this.n; i++) {
      if (this.lot[i] !== -1 || (of >= 0 && this.is.of[i] !== of) || vdist(this.X(i), p) > 1.4 * this.s) continue;
      const d = this.gap(i, p);
      if (d < s) {
        s = d;
        best = i;
      }
    }
    return best;
  }
  // how far p is from a part, seen as spokes from its middle to its corners
  gap(i, p) {
    const c = this.X(i);
    let s = 1e9;
    for (const q of this.corners(i)) {
      const e = vsub(q, c);
      s = min(s, vdist(p, vmad(c, e, sat(vdot(vsub(p, c), e) / (vdot(e, e) || 1)))));
    }
    return s;
  }
  // where a bond is once its parts have moved
  whereabouts(b) {
    const c = this.is.c[b.a];
    return vadd(this.X(b.a), qrot(this.Q(b.a), qrot(qconj(this.q0), vsub(b.p, this.at(c[0], c[1], c[2])))));
  }
  // what hangs together with part i
  group(i, seen) {
    const L = [i];
    seen[i] = 1;
    for (let k = 0; k < L.length; k++)
      for (const b of this.links[L[k]]) {
        const j = b.a === L[k] ? b.b : b.a;
        if (b.h > 0 && !seen[j]) {
          seen[j] = 1;
          L.push(j);
        }
      }
    return L;
  }
  // look again at what holds, and let go what does not
  part(by) {
    // too little left between a part of it and what that stood on: the rest gives as well
    for (const l of this.levels) {
      const { m0, m, h0, h } = this.strain(l, by.p);
      if (!m || h >= (h0 * WRECK.needs * m) / m0) continue;
      for (const b of l.over) if (this.lot[b.a] === -1 && hyp(b.p[0] - by.p[0], b.p[2] - by.p[2]) < WRECK.feels) b.h = 0;
    }
    const seen = new Uint8Array(this.n),
      split = new Set();
    for (let i = 0; i < this.n; i++) {
      if (seen[i] || this.lot[i] === -2) continue;
      const L = this.group(i, seen),
        old = this.lot[i];
      if (old < 0) {
        if (!this.stands(L) || this.topples(L, by)) this.loosen(L, null, by);
      } else if (L.length < this.lots[old].parts.length) {
        split.add(this.lots[old]);
        this.loosen(L, this.lots[old], by);
      }
    }
    for (const l of split) l.parts = []; // it lives on in its pieces
    // what lies near by is shaken
    if (!by.fall) for (const l of this.lots) if (l.parts.length && !l.held && l.t > 0.3 && vdist(l.x, by.p) < by.wide * 0.7 + l.r * 0.6) this.kick(l, vmul(by.d, 1.7 * by.hard), by.p);
  }
  // a piece or two left standing by themselves have nothing more to be parted from: they are knocked over, the heavy ones after a few blows
  topples(L, { struck, hard }) {
    if (L.length > 3 || !L.includes(struck)) return false;
    const kg = L.reduce((m, i) => m + this.kg[i], 0);
    this.worn[struck] = (this.worn[struck] || 0) + hard;
    return this.worn[struck] * 4 > min(20, kg);
  }
  // does it still stand on its own feet? Its weight has to be over the ground they cover
  stands(L) {
    const F = [];
    let x = 0,
      z = 0,
      m = 0;
    for (const i of L) {
      x += this.x[i * 3] * this.kg[i];
      z += this.x[i * 3 + 2] * this.kg[i];
      m += this.kg[i];
      F.push(...this.foot[i]);
    }
    if (F.length < 3) return false;
    x /= m;
    z /= m;
    for (let k = 0; k < 12; k++) {
      const s = sin(k * 0.5236),
        c = cos(k * 0.5236);
      if (!F.some(f => (f[0] - x) * s + (f[1] - z) * c > 0.012)) return false; // it would fall that way
    }
    return true;
  }
  // these parts are one body from now on
  loosen(L, from, by) {
    const X = [0, 0, 0],
      I = [0, 0, 0, 0, 0, 0];
    let m = 0,
      P = [],
      heavy = L[0];
    for (const i of L) {
      m += this.kg[i];
      if (this.kg[i] > this.kg[heavy]) heavy = i;
      for (let c = 0; c < 3; c++) X[c] += this.x[i * 3 + c] * this.kg[i];
    }
    for (let c = 0; c < 3; c++) X[c] /= m;
    for (const i of L) {
      const C = this.corners(i).map(p => vsub(p, X));
      Wreck.heft(I, C, this.kg[i]);
      P.push(...C);
    }
    if (P.length > 14) P = Wreck.hull(P);
    for (const k of [0, 3, 5]) I[k] += m * 0.0004 + 1e-5; // thin as a stave may be, it is not a line
    const r = Math.max(...P.map(vlen)),
      l = {
        parts: L,
        x: X,
        q: [0, 0, 0, 1],
        v: from ? vadd(from.v, vcross(from.w, vsub(X, from.x))) : [0, 0, 0],
        w: from ? from.w.slice() : [0, 0, 0],
        at: L.map(i => ({ i, d: vsub(this.X(i), X), q: this.Q(i) })),
        P,
        r,
        m,
        im: 1 / m,
        I: Wreck.inv(I),
        mat: this.is.mat[heavy],
        rest: 0,
        still: 0,
        t: 0,
        kt: -1,
        said: 0,
        wet: X[1] < 0 && World.height(X[0], X[2]) < 0,
      };
    for (const i of L) this.lot[i] = this.lots.length;
    this.lots.push(l);
    this.awake = this.moved = true;
    if (!by) return l;
    // thrown the way the blow went and away from where it fell, the small farther than the large
    const to = vsub(X, by.p),
      far = vlen(to),
      k = sat(1.3 - far / (by.wide * 1.7)) * min(by.hard, 2.4),
      s = this.fling * k * clamp(1.5 / sqrt(0.35 + m), 0.3, 1.7),
      out = vnorm(vadd(vmul(to, 1 / max(far, 0.05)), [0, 0.25, 0]));
    if (by.fall) {
      for (let c = 0; c < 3; c++) l.v[c] += out[c] * rnd(0.15, 0.6) * by.hard;
      return l;
    }
    for (let c = 0; c < 3; c++) l.v[c] += (by.d[c] * rnd(1, 1.9) + out[c] * rnd(0.5, 1.3)) * s;
    l.v[1] += rnd(0.2, 1) * s;
    const turn = vcross(vsub(by.p, X), vmul(by.d, (3.2 * s) / max(0.12, r * r)));
    for (let c = 0; c < 3; c++) l.w[c] = clamp(l.w[c] + clamp(turn[c], -9, 9) + rnd(-1.8, 1.8) * s, -14, 14);
    return l;
  }
  // ───── one of its things is taken off its place whole, and goes where it is put until it is let go. What leaned on it falls. → its body, or null
  lift(of) {
    if (!this.bones) return null;
    const seen = new Uint8Array(this.n),
      kg = L => L.reduce((m, i) => m + this.kg[i], 0);
    let all = 0,
      best = null;
    for (let i = 0; i < this.n; i++) {
      if (this.is.of[i] !== of || this.lot[i] !== -1) continue;
      all += this.kg[i];
      if (seen[i]) continue;
      const L = this.group(i, seen).filter(j => this.is.of[j] === of);
      if (!best || kg(L) > kg(best)) best = L;
    }
    if (!best || kg(best) < all * 0.6) return null; // there is too little left of it that hangs together
    const own = new Set(best);
    for (const b of this.B) if (own.has(b.a) !== own.has(b.b)) b.h = 0;
    const l = this.loosen(best, null, null);
    l.held = true;
    this.part({ p: l.x, d: [0, 1, 0], hard: 0.5, wide: 1, struck: -1, fall: true });
    return l;
  }
  // a body that is held is here now, turned like this
  put(l, x, q) {
    vcopy(l.x, x);
    l.q = q;
    this.awake = true;
    for (const a of l.at) this.carry(l, a);
  }
  // A body of a single part breaks once more, and only so much of it is left along u and along v (the ways it is long and wide, in its own frame): a sliver
  slim(l, u, v, ku, kv) {
    const [{ i, q }] = l.at,
      a = qrot(qconj(q), u),
      b = qrot(qconj(q), v);
    this.cut[i] = [0, 1, 2].flatMap(j => [0, 1, 2].map(k => (j === k ? 1 : 0) + (ku - 1) * a[j] * a[k] + (kv - 1) * b[j] * b[k]));
    l.P = l.P.map(p => vmad(vmad(p, u, (ku - 1) * vdot(p, u)), v, (kv - 1) * vdot(p, v)));
    l.r = Math.max(...l.P.map(vlen));
    l.m *= ku * kv;
    l.im = 1 / l.m;
    const I = [0, 0, 0, 0, 0, 0];
    Wreck.heft(I, l.P, l.m);
    for (const k of [0, 3, 5]) I[k] += l.m * 0.0004 + 1e-5;
    l.I = Wreck.inv(I);
    this.pose(i);
  }
  // a body becomes g times as large round its middle
  grow(l, g) {
    for (const a of l.at) {
      a.d = vmul(a.d, g);
      this.big[a.i] = (this.big[a.i] || 1) * g;
    }
    l.P = l.P.map(p => vmul(p, g));
    l.r *= g;
    l.m *= g * g * g;
    l.im = 1 / l.m;
    l.I = l.I.map(k => k / g ** 5);
    for (const a of l.at) this.carry(l, a);
  }
  // a body that is held is struck at p: something comes off it, and the most of it stays where it is held. → that
  crack(l, p, d, hard, wide) {
    const n = this.lots.length,
      far = l.parts.map(i => this.gap(i, p)),
      i = l.parts[far.indexOf(min(...far))];
    l.held = false;
    for (let k = 0; k < 4 && l.parts.length > 1 && this.lots.length === n; k++) this.blow(p, d, hard * (1 + 0.7 * k), wide, true, this.is.of[i], i);
    if (l.parts.length) {
      l.held = true;
      return l;
    }
    const best = this.lots.slice(n).reduce((a, b) => (b.m > a.m ? b : a));
    best.held = true;
    return best;
  }
  // it is let go, at v and w, and bursts at p: to splinters where it was struck, and into a few large pieces beyond that, which the ground breaks further.
  // d: the way they fly, out: how fast, fine: how far from p it is splinters (of its size), loose: parts of that kind go singly wherever they were,
  // alone: and so do so many of those nearest to p → the bodies it has become
  burst(l, { p, d, v, w, out = 1, fine = 0.55, loose, alone = 0 }) {
    const n = this.lots.length,
      L = l.parts.slice(),
      near = l.r * fine * rnd(0.85, 1.15),
      seeds = Array.from({ length: clamp(round(L.length / 6), 3, 7) }, () => this.X(pick(L))),
      far = L.map(i => [vdist(this.X(i), p), i]).sort((a, b) => a[0] - b[0]),
      by = new Set(far.filter(([e], k) => e < near || k < alone).map(([, i]) => i)),
      of = {};
    for (const i of L) {
      const x = this.X(i);
      if (by.has(i) || (loose && this.is.kind[i] === loose)) {
        of[i] = -1 - i; // by itself
        continue;
      }
      let s = 1e9;
      seeds.forEach((q, k) => {
        const e = vdist(x, q);
        if (e < s) {
          s = e;
          of[i] = k;
        }
      });
    }
    for (const b of this.B) if (of[b.a] !== undefined && b.h < WRECK.firm) b.h = of[b.a] === of[b.b] ? b.h * rnd(0.4, 1) : 0;
    l.held = false;
    l.t = 0.4;
    l.v = v.slice();
    l.w = w.slice();
    this.moved = true;
    this.part({ p, d, hard: 1, wide: 0.6, struck: -1, fall: true });
    const all = (l.parts.length ? [l] : []).concat(this.lots.slice(n));
    // away from where it was struck, the small ones farthest
    for (const o of all) {
      const to = vsub(o.x, p),
        k = out * clamp(1.6 / sqrt(0.3 + o.m), 0.25, 1.9) * rnd(0.5, 1.4),
        u = vnorm([to[0] + rnd(-0.06, 0.06), to[1] + 0.05, to[2] + rnd(-0.06, 0.06)]);
      o.v = [o.v[0] + u[0] * k + d[0] * k * 0.5, o.v[1] + abs(u[1]) * k * 0.8 + rnd(0.2, 0.9) * k, o.v[2] + u[2] * k + d[2] * k * 0.5];
      for (let c = 0; c < 3; c++) o.w[c] = clamp(o.w[c] + rnd(-7, 7) * k, -14, 14);
      o.t = o.rest = o.still = 0;
    }
    return all;
  }
  // what the test names (part → true) lets go of everything, and falls outward from p
  shatter(test, p, hard = 1) {
    for (const b of this.B) if (b.h < WRECK.firm && (test(b.a) || test(b.b))) b.h = 0;
    this.part({ p, d: [0, 0.2, 0], hard, wide: 1.6 * this.s, struck: -1 });
  }
  // one part is gone, whatever it hung on
  shed(i) {
    const l = this.lots[this.lot[i]];
    if (l) {
      l.parts = l.parts.filter(k => k !== i);
      l.at = l.at.filter(a => a.i !== i);
    }
    for (const b of this.links[i]) b.h = 0;
    this.lot[i] = -2;
    this.pose(i);
  }
  // it is gone, and is not drawn any more
  lose(l) {
    for (const i of l.parts) {
      this.lot[i] = -2;
      this.pose(i);
    }
    l.parts = [];
    this.moved = true;
  }
  rouse(l) {
    l.rest = l.still = l.t = 0;
    l.said = 0;
    l.look = null;
    this.awake = this.moved = true; // it no longer holds up what lay on it
  }
  kick(l, v, p) {
    const k = clamp(1.3 / sqrt(0.4 + l.m), 0.2, 1.3),
      t = vcross(vsub(p, l.x), v);
    for (let c = 0; c < 3; c++) {
      l.v[c] += v[c] * k;
      l.w[c] = clamp(l.w[c] - clamp((t[c] * 2 * k) / max(0.05, l.r), -7, 7), -12, 12);
    }
    this.rouse(l);
  }
  // ───── time
  step(dt) {
    this.t += dt;
    if (!this.awake || dt <= 0) return;
    if (this.moved) this.dig();
    const n = dt > 0.02 ? 2 : 1, // sixty steps a second, however many pictures
      h = min(dt, 0.033) / n;
    let up = false;
    for (let k = 0; k < this.lots.length; k++) {
      const l = this.lots[k];
      if (!l.parts.length || l.rest > 0.3) continue;
      up = true;
      if (l.held) continue; // it goes where it is put
      l.t += dt;
      World.ref = this.low = l.x[1] - 0.2; // the floor under this piece
      this.hard = null;
      for (let i = 0; i < n; i++) this.move(l, h);
      for (const a of l.at) this.carry(l, a);
      if (this.hard) {
        const b = this.hard;
        this.hard = null;
        this.blow(b.p, [0, 1, 0], b.hard, 0.45, true);
      } else if (l.rest > 0.3) for (const i of l.parts) this.pile(i);
    }
    if (G.player) World.ref = G.player.pos[1];
    this.awake = up;
    this.act.still = !up;
    this.act.loose = up; // its parts go many ways: no one movement is that of its pixels
  }
  move(l, h) {
    const { x: X, v, w, q, im } = l,
      wet = X[1] < 0.02 && World.height(X[0], X[2]) < 0;
    v[1] -= 9.8 * h;
    if (wet) {
      const e = exp(-3.4 * h);
      for (let c = 0; c < 3; c++) {
        v[c] *= e;
        w[c] *= e;
      }
      v[1] += 9.8 * h * (WRECK.floats[l.mat] || 0.4) * sat(0.5 - X[1] / max(0.05, l.r * 0.5));
      if (!l.wet) this.plop(l);
    }
    for (let c = 0; c < 3; c++) X[c] += v[c] * h;
    let [qx, qy, qz, qw] = q;
    const a = 0.5 * h,
      ix = qx + a * (w[0] * qw + w[1] * qz - w[2] * qy),
      iy = qy + a * (w[1] * qw + w[2] * qx - w[0] * qz),
      iz = qz + a * (w[2] * qw + w[0] * qy - w[1] * qx),
      iw = qw - a * (w[0] * qx + w[1] * qy + w[2] * qz),
      n = 1 / sqrt(ix * ix + iy * iy + iz * iz + iw * iw);
    q[0] = qx = ix * n;
    q[1] = qy = iy * n;
    q[2] = qz = iz * n;
    q[3] = qw = iw * n;
    let on = 0,
      worst = 0,
      at = null;
    // above the heap and the ground it meets nothing
    const top = max(this.peak, this.floor(X[0], X[2]) + l.r);
    if (X[1] - l.r < top) {
      const m0 = 1 - 2 * (qy * qy + qz * qz), // its rotation, written out
        m1 = 2 * (qx * qy - qw * qz),
        m2 = 2 * (qx * qz + qw * qy),
        m3 = 2 * (qx * qy + qw * qz),
        m4 = 1 - 2 * (qx * qx + qz * qz),
        m5 = 2 * (qy * qz - qw * qx),
        m6 = 2 * (qx * qz - qw * qy),
        m7 = 2 * (qy * qz + qw * qx),
        m8 = 1 - 2 * (qx * qx + qy * qy);
      let M = null; // what it does to a push at its side, seen from the world: only what touches something needs it
      for (const [cx, cy, cz] of l.P) {
        const py = m3 * cx + m4 * cy + m5 * cz,
          y = X[1] + py;
        if (y > top) continue;
        const px = m0 * cx + m1 * cy + m2 * cz,
          pz = m6 * cx + m7 * cy + m8 * cz,
          x = X[0] + px,
          z = X[2] + pz,
          g = this.floor(x, z);
        if (y > g) continue;
        const e = 0.05,
          sx = (this.floor(x + e, z) - this.floor(x - e, z)) / (2 * e),
          sz = (this.floor(x, z + e) - this.floor(x, z - e)) / (2 * e),
          s = hyp(sx, sz),
          G0 = World.height(x, z),
          side = g - y > WRECK.edge && y > G0 && s > 0.8 && (s > 2.5 || g > G0 + 0.03); // against the side of something, not on top of it. A bank is no side, and what is in the ground goes up
        let nx = side ? -sx : clamp(-sx, -1, 1),
          ny = side ? 0 : 1,
          nz = side ? -sz : clamp(-sz, -1, 1);
        const nl = 1 / sqrt(nx * nx + ny * ny + nz * nz);
        nx *= nl;
        ny *= nl;
        nz *= nl;
        const ux = v[0] + w[1] * pz - w[2] * py,
          uy = v[1] + w[2] * px - w[0] * pz,
          uz = v[2] + w[0] * py - w[1] * px,
          vn = ux * nx + uy * ny + uz * nz;
        on++;
        if (side) {
          X[0] += nx * 0.008;
          X[2] += nz * 0.008;
        } else if (g - y > 0.006) X[1] += min(0.03, (g - y - 0.006) * 0.3);
        if (vn > 0) continue;
        if (!M) M = Wreck.spin(l.I, q, WR_M);
        const rx = py * nz - pz * ny,
          ry = pz * nx - px * nz,
          rz = px * ny - py * nx,
          j = (-(1 + (vn < -1.4 ? 0.22 : 0)) * vn) / (im + M[0] * rx * rx + M[3] * ry * ry + M[5] * rz * rz + 2 * (M[1] * rx * ry + M[2] * rx * rz + M[4] * ry * rz));
        if (-vn > worst) {
          worst = -vn;
          at = [x, y, z];
        }
        // and what rubs along the ground is slowed
        let tx = ux - nx * vn,
          ty = uy - ny * vn,
          tz = uz - nz * vn,
          f = 0;
        const ul = sqrt(tx * tx + ty * ty + tz * tz);
        if (ul > 1e-4) {
          tx /= ul;
          ty /= ul;
          tz /= ul;
          const kx = py * tz - pz * ty,
            ky = pz * tx - px * tz,
            kz = px * ty - py * tx;
          f = min(0.6 * j, (0.8 * ul) / (im + M[0] * kx * kx + M[3] * ky * ky + M[5] * kz * kz + 2 * (M[1] * kx * ky + M[2] * kx * kz + M[4] * ky * kz)));
        }
        const jx = nx * j - tx * f,
          jy = ny * j - ty * f,
          jz = nz * j - tz * f,
          tx_ = py * jz - pz * jy,
          ty_ = pz * jx - px * jz,
          tz_ = px * jy - py * jx;
        v[0] += jx * im;
        v[1] += jy * im;
        v[2] += jz * im;
        w[0] += M[0] * tx_ + M[1] * ty_ + M[2] * tz_;
        w[1] += M[1] * tx_ + M[3] * ty_ + M[4] * tz_;
        w[2] += M[2] * tx_ + M[4] * ty_ + M[5] * tz_;
      }
    }
    const wl = vlen(w);
    if (wl > 15) for (let c = 0; c < 3; c++) w[c] *= 15 / wl;
    // pillars and walls
    for (const s of this.walls(l)) {
      const dx = X[0] - s[0],
        dz = X[2] - s[1],
        m = s[2] + min(l.r * 0.4, 0.15),
        d2 = dx * dx + dz * dz;
      if (d2 > m * m || d2 < 1e-6 || X[1] > s[3]) continue;
      const d = sqrt(d2),
        nx = dx / d,
        nz = dz / d,
        vn = v[0] * nx + v[2] * nz;
      X[0] = s[0] + nx * m;
      X[2] = s[1] + nz * m;
      if (vn >= 0) continue;
      v[0] -= nx * vn * 1.25;
      v[2] -= nz * vn * 1.25;
      if (-vn > worst) {
        worst = -vn;
        at = X.slice();
      }
    }
    if (worst > 1.1) this.knock(l, worst, at);
    if (on || wet) {
      const e = exp(-(on ? 2 + min(on, 4) * 1.6 : 1.2) * h);
      for (let c = 0; c < 3; c++) w[c] *= e;
      v[0] *= exp(-1.4 * h);
      v[2] *= exp(-1.4 * h);
      // whether it lies still is told by where it has got to, not by its speed: on a few hard corners it would tremble for good
      l.lookT = (l.lookT || 0) + h;
      if (l.lookT > 0.2) {
        const o = l.look || (l.look = [1e9, 0, 0, 0, 0, 0, 0]),
          turn = q[0] * o[3] + q[1] * o[4] + q[2] * o[5] + q[3] * o[6],
          far = hyp(X[0] - o[0], X[1] - o[1], X[2] - o[2]) + 2 * l.r * sqrt(max(0, 1 - turn * turn));
        l.still = far < (wet && !on ? 0.05 : 0.025) || l.t > 7 ? l.still + l.lookT : 0;
        for (let c = 0; c < 3; c++) o[c] = X[c];
        for (let c = 0; c < 4; c++) o[3 + c] = q[c];
        l.lookT = 0;
      }
      if (l.still > 0.1)
        for (let c = 0; c < 3; c++) {
          v[c] *= exp(-9 * h);
          w[c] *= exp(-9 * h);
        }
      l.rest = l.still > 0.35 ? l.rest + h : 0;
    } else l.rest = 0;
  }
  // the pillars and walls that l may meet before it has gone half a metre
  walls(l) {
    const { x: X, near: o } = l;
    if (o && o.all === World.solids && hyp(X[0] - o.x, X[2] - o.z) < 0.5) return o.list;
    const list = World.blockers(X[0], X[2], 1).filter(s => hyp(s[0] - X[0], s[1] - X[2]) < s[2] + 0.7 && !this.own(s));
    l.near = { all: World.solids, x: X[0], z: X[2], list };
    return list;
  }
  plop(l) {
    l.wet = true;
    const k = clamp(l.r * 2.4 * sqrt(l.m), 0.3, 1.8),
      { t, much } = this.stir || { t: 0, much: 0 },
      now = much * exp((t - G.time) * 1.2), // fifty pieces at once are not fifty splashes: the water there is white already
      s = k / (1 + now * 0.7);
    this.stir = { t: G.time, much: now + k };
    FX.splash([l.x[0], 0, l.x[2]], 0.3 * s, round(7 * s));
    if (G.time - this.said < 0.07) return;
    this.said = G.time;
    Snd.play('plop', { p: l.x.slice(), v: 0.45 * k, r: 1.35 - 0.2 * k });
  }
  // it has met something at v metres a second
  knock(l, v, p) {
    if (l.parts.length > 1 && v > 2) this.hard = { p, hard: min(1.7, (v - 1.6) * 0.45) }; // the ground breaks it further
    if (l.t - l.kt < 0.12) return;
    l.kt = l.t;
    l.said = v > 2.8 ? 0 : l.said + 1; // each time less, and then nothing
    const k = min(1, v * 0.2) * (1 - l.said * 0.2);
    if (k <= 0.05) return;
    if (v > 1.6 && !l.wet) FX.dust(p, 1, 0.16 + 0.1 * k);
    if (G.time - this.said < 0.045) return; // of many that land at once the first are heard
    this.said = G.time;
    Snd.play(WRECK.lands[l.mat] || 'thudWood', { p, v: (0.25 + 0.55 * k) * clamp(0.5 + l.m * 0.18, 0.5, 1.1), r: clamp(1.45 - l.m * 0.1, 0.75, 1.45) * rnd(0.93, 1.08) });
  }
  // a part goes with its lot
  carry(l, a) {
    this.x.set(vaddTo(WR_X, l.x, qrotTo(WR_X, l.q, a.d)), a.i * 3);
    this.q.set(qmulTo(WR_Q, l.q, a.q), a.i * 4);
    this.pose(a.i);
  }
  // the bone of a part: from where it was modelled to where it is
  pose(i) {
    const o = (this.bones.row * MAXB + this.bones.from + i) * 12,
      B = R.bones,
      q = qset(WR_Q, this.q[i * 4], this.q[i * 4 + 1], this.q[i * 4 + 2], this.q[i * 4 + 3]),
      F = this.turned[i],
      r = F ? qmulTo(WR_R, q, F.q) : q,
      x = r[0],
      y = r[1],
      z = r[2],
      w = r[3],
      s = this.lot[i] === -2 ? 0 : this.s * (this.big[i] || 1),
      c = this.is.c[i],
      X = vset(WR_X, this.x[i * 3], this.x[i * 3 + 1], this.x[i * 3 + 2]),
      m = vset9(WR_9, 1 - 2 * (y * y + z * z), 2 * (x * y - w * z), 2 * (x * z + w * y), 2 * (x * y + w * z), 1 - 2 * (x * x + z * z), 2 * (y * z - w * x), 2 * (x * z - w * y), 2 * (y * z + w * x), 1 - 2 * (x * x + y * y)),
      S = this.cut[i];
    if (F) vaddTo(X, X, qrotTo(WR_Y, q, vmulTo(WR_Y, F.t, s)));
    for (let k = 0; k < 3; k++) {
      const e = o + k * 4;
      let a = m[k * 3] * s,
        b = m[k * 3 + 1] * s,
        d = m[k * 3 + 2] * s;
      if (S) {
        const a1 = a * S[0] + b * S[3] + d * S[6],
          b1 = a * S[1] + b * S[4] + d * S[7];
        d = a * S[2] + b * S[5] + d * S[8];
        a = a1;
        b = b1;
      }
      B[e] = a;
      B[e + 1] = b;
      B[e + 2] = d;
      B[e + 3] = X[k] - (F ? 0 : a * c[0] + b * c[1] + d * c[2]);
    }
    R.rowNew[this.bones.row] = max(R.rowNew[this.bones.row], this.bones.from + i + 1);
  }
  // part i is turned by a round the axis (as it was modelled) where it hangs on another, and all that hangs on it goes with it
  bend(i, axis, a) {
    const J = this.is.j,
      T = this.turned;
    const own = T[i] || (T[i] = {});
    own.a = qaxisTo(own.a || [0, 0, 0, 1], axis[0], axis[1], axis[2], a);
    for (let k = i; J[k] && (k === i || J[k][0] === k - 1); k++) {
      const j = vset(WR_J, J[k][1], J[k][2], J[k][3]),
        up = T[J[k][0]] || WR_STILL,
        f = T[k] || (T[k] = {});
      f.q = f.a ? qmulTo(f.own || (f.own = [0, 0, 0, 1]), up.q, f.a) : up.q;
      f.o = vsubTo(f.o || [0, 0, 0], vaddTo(WR_X, up.o, qrotTo(WR_X, up.q, j)), qrotTo(WR_Y, f.q, j)); // where the point the whole was modelled round goes to
      f.t = vsubTo(f.t || [0, 0, 0], f.o, this.is.c[k]);
      this.pose(k);
    }
  }
  // what was inside comes out at p, thrown along v: every whole thing among the parts of L. → the lots they are now
  out(L, p, v) {
    const seen = new Uint8Array(this.n),
      out = [];
    for (const i of L) {
      if (seen[i] || this.lot[i] !== -2) continue;
      const G = this.group(i, seen),
        c = [0, 1, 2].map(k => G.reduce((s, j) => s + this.x[j * 3 + k], 0) / G.length),
        q = qnorm([rnd(-1, 1), rnd(-1, 1), rnd(-1, 1), rnd(-1, 1)]),
        to = vadd(p, [rnd(-0.12, 0.12), rnd(0, 0.12), rnd(-0.12, 0.12)]);
      for (const j of G) {
        this.x.set(vadd(to, qrot(q, vsub(this.X(j), c))), j * 3);
        this.q.set(qmul(q, this.Q(j)), j * 4);
      }
      const l = this.loosen(G, null, null);
      l.v = [v[0] * rnd(0.4, 1.2) + rnd(-0.8, 0.8), v[1] * rnd(0.4, 1.2) + rnd(0.2, 1.3), v[2] * rnd(0.4, 1.2) + rnd(-0.8, 0.8)];
      l.w = [rnd(-7, 7), rnd(-7, 7), rnd(-7, 7)];
      out.push(l);
    }
    return out;
  }
  // ───── what the game may ask
  // how high what stands of it reaches above the ground. of: one of the several things it is made of, or a list of them. but: not counting so many of
  // its highest parts
  tall(of, but = 0) {
    const Y = [];
    for (let i = 0; i < this.n; i++) if (this.lot[i] === -1 && (of === undefined || this.is.of[i] === of || (of.includes && of.includes(this.is.of[i])))) Y.push(Math.max(...this.corners(i).map(p => p[1])) - this.base);
    return Y.length > but ? Y.sort((a, b) => b - a)[but] : 0;
  }
  // what stands of it and can be broken, as lines with a thickness, for a blade to meet: [from, to, r, of, which part]. Not what only lies on the ground,
  // as its floor does
  lines() {
    const L = [];
    for (let i = 0; i < this.n; i++) {
      if (this.lot[i] !== -1 || this.firm[i]) continue;
      const P = this.corners(i),
        c = this.X(i),
        far = p => P.reduce((a, q) => (vdist(q, p) > vdist(a, p) ? q : a), P[0]),
        a = far(c);
      if (Math.max(...P.map(p => p[1])) < World.height(c[0], c[2]) + 0.2) continue;
      const b = far(a),
        t = vnorm(vsub(b, a));
      // half as thick as its corners lie off that line
      L.push([a, b, clamp(Math.max(...P.map(p => vlen(vcross(vsub(p, a), t)))) * 0.5, 0.05 * this.s, 0.3), this.is.of[i], i]);
    }
    return L;
  }
  // a blade goes by from a to b along v: what lies in its way is thrown about
  swat(a, b, v) {
    let n = 0;
    for (const l of this.lots) {
      if (!l.parts.length || l.held || l.t < 0.35 || this.t - (l.hit || -9) < 0.4) continue;
      const x = b[0] - a[0],
        y = b[1] - a[1],
        z = b[2] - a[2],
        u = sat(((l.x[0] - a[0]) * x + (l.x[1] - a[1]) * y + (l.x[2] - a[2]) * z) / (x * x + y * y + z * z || 1)),
        p = vlerpTo(WR_V, a, b, u);
      if (vdist(p, l.x) > 0.1 + min(0.3, l.r) * 0.6) continue;
      l.hit = this.t;
      this.kick(l, v, vadd(p, [0, -0.05, 0]));
      n++;
    }
    return n;
  }
  // how much of it has come loose, 0 to 1
  share(of) {
    let a = 0,
      b = 0;
    for (let i = 0; i < this.n; i++) {
      if ((of !== undefined && this.is.of[i] !== of) || this.is.in[i]) continue;
      b += this.kg[i];
      if (this.lot[i] >= 0) a += this.kg[i];
    }
    return a / b;
  }
  // how it lies, to be laid there again
  kept() {
    const L = this.lots.filter(l => l.parts.length);
    return { x: this.x.slice(), q: this.q.slice(), lots: L.map(l => l.parts.slice()), air: L.map(l => l.rest < 0.3) };
  }
  lay(k) {
    const all = new Map();
    k.lots.forEach((L, j) => L.forEach(i => all.set(i, j)));
    for (const b of this.B) if (all.get(b.a) !== all.get(b.b)) b.h = 0;
    this.x.set(k.x);
    this.q.set(k.q);
    for (const [i, L] of k.lots.entries()) {
      const l = this.loosen(L, null, null);
      if (k.air[i]) continue; // it was still falling, and will be
      l.rest = 1;
      l.t = 9;
      l.wet = l.x[1] < 0.02;
    }
    for (let i = 0; i < this.n; i++) this.pose(i);
    this.awake = k.air.includes(true);
  }
  free() {
    WreckBones.free(this.bones);
    this.bones = null;
  }
  // ───── numbers
  // the rotation in a 3 × 4 of size s
  static turn(m, s) {
    const X = [m[0] / s, m[4] / s, m[8] / s],
      Y = [m[1] / s, m[5] / s, m[9] / s],
      Z = [m[2] / s, m[6] / s, m[10] / s];
    return qnorm(qbasis(X, Y, Z));
  }
  // how hard it is to turn: kg at the corners C, a little less than if it were all out there, added to I as [xx, xy, xz, yy, yz, zz]
  static heft(I, C, kg) {
    const k = (0.8 * kg) / C.length;
    for (const [x, y, z] of C) {
      I[0] += k * (y * y + z * z);
      I[1] -= k * x * y;
      I[2] -= k * x * z;
      I[3] += k * (x * x + z * z);
      I[4] -= k * y * z;
      I[5] += k * (x * x + y * y);
    }
  }
  // a symmetric 3 × 3 as [xx, xy, xz, yy, yz, zz], turned inside out
  static inv([a, b, c, d, e, f]) {
    const A = d * f - e * e,
      B = c * e - b * f,
      C = b * e - c * d,
      k = 1 / (a * A + b * B + c * C || 1e-12);
    return [A * k, B * k, C * k, (a * f - c * c) * k, (b * c - a * e) * k, (a * d - b * b) * k];
  }
  // and seen from outside when its owner is turned by q
  static spin(I, q, out = [0, 0, 0, 0, 0, 0]) {
    const X = qrotTo(WR_X, q, vset(WR_X, 1, 0, 0)),
      Y = qrotTo(WR_Y, q, vset(WR_Y, 0, 1, 0)),
      Z = qrotTo(WR_J, q, vset(WR_J, 0, 0, 1));
    let n = 0;
    for (let i = 0; i < 3; i++) for (let j = i; j < 3; j++) out[n++] = X[i] * (I[0] * X[j] + I[1] * Y[j] + I[2] * Z[j]) + Y[i] * (I[1] * X[j] + I[3] * Y[j] + I[4] * Z[j]) + Z[i] * (I[2] * X[j] + I[4] * Y[j] + I[5] * Z[j]);
    return out;
  }
  // those of many points that stick out farthest, fourteen ways
  static hull(P) {
    const out = new Set();
    for (const d of Wreck.ways) {
      let b = P[0],
        s = -1e9;
      for (const p of P) {
        const v = vdot(p, d);
        if (v > s) {
          s = v;
          b = p;
        }
      }
      out.add(b);
    }
    return [...out];
  }
}
Wreck.ways = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1], ...[1, -1].flatMap(a => [1, -1].flatMap(b => [1, -1].map(c => [a * 0.6, b * 0.6, c * 0.6])))];

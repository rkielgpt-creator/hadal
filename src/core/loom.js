// ───────────────────────── the loom: the threads of all cloth, worked in WebAssembly ─────────────────────────
// Two threads at a time and none of the solver's sums done by the script engine. tools/cloth/cloth.c is what the line below says, tools/cloth/build.py writes it.
// The numbers are those of the loops in anim.js and cape.js to the last bit, so it may come late, or not at all where a browser lacks
// WebAssembly's vectors (iOS before 16.4): the loops there go on until it is ready, and nobody can tell when it takes over.
const LOOM = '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';
const Loom = {
  x: null, // what the module exports, once it is there
  turn: 1, // which filling of the memory this is
  async start() {
    try {
      const { instance } = await WebAssembly.instantiate(Uint8Array.from(atob(LOOM), c => c.charCodeAt(0)), {});
      this.buf = instance.exports.memory.buffer;
      this.base = this.top = instance.exports.__heap_base.value;
      this.x = instance.exports;
    } catch (e) {
      this.x = null;
    }
  },
  room(n) {
    const at = (this.top + 15) & ~15;
    this.top = at + n;
    return at;
  },
  // The threads as the module wants them: in pairs that share no point (clothOrder says why that changes nothing), all pulls but the last in one list,
  // ten numbers a pair: where its four ends lie, both lengths, how far each end may move. One left over goes with a thread between two points of nobody's.
  pairs(c, pulls) {
    const m = c.a.length, last = new Map(), rounds = [], out = [];
    for (let w = 0; w < pulls; w++)
      for (let i = 0; i < m; i++) {
        const r = max(last.get(c.a[i]) || 0, last.get(c.b[i]) || 0);
        (rounds[r] = rounds[r] || []).push(i);
        last.set(c.a[i], r + 1);
        last.set(c.b[i], r + 1);
      }
    for (const r of rounds) for (let k = 0; k < r.length; k += 2) out.push(r[k], k + 1 < r.length ? r[k + 1] : -1);
    return out;
  },
  thread(c) {
    const first = this.pairs(c, (c.it || 4) - 1), end = this.pairs(c, 1), all = first.concat(end), n = c.nx * c.ny,
      I = new Int32Array(all.length * 5), F = new Float32Array(I.buffer);
    for (let k = 0; k < all.length; k++) {
      const i = all[k], o = (k >> 1) * 10 + (k & 1);
      I[o] = (i < 0 ? n : c.a[i] / 3) * 16;
      I[o + 2] = (i < 0 ? n + 1 : c.b[i] / 3) * 16;
      if (i < 0) continue;
      F[o + 4] = c.l[i];
      F[o + 6] = c.wa[i];
      F[o + 8] = c.wb[i];
    }
    return { I, first: first.length / 2, last: end.length / 2 };
  },
  // A cloth gets a place in the memory the first time it is worked. None is ever given back: when there is no room left all are thrown out,
  // and those that still move come in again. What a cloth is (p, q, vd) stays its own; here is only a copy.
  seat(c) {
    const n = c.nx * c.ny, np = c.nx * c.pr;
    if (c.loom === null || c.sub !== 2 || (c.it || 4) < 2 || c.nx < 3 || c.ny < 3 || c.nx > 64 || c.ny > 64 || n > 1000) return (c.loom = null); // the loops in anim.js can do more
    const T = (c.loom && c.loom.T) || this.thread(c), need = 1024 + n * 24 + np * 24 + (24 * 8 + c.ny * 14 + c.vd.length) * 4 + T.I.length * 4;
    if (this.top + need > this.buf.byteLength) {
      if (this.base + need > this.buf.byteLength) return (c.loom = null);
      this.top = this.base;
      this.turn++;
    }
    const B = this.buf, f = k => new Float32Array(B, this.room(k * 4), k), at = this.room(192), S = {
      T, at, turn: this.turn, I: new Int32Array(B, at, 16), D: new Float64Array(B, at + 64, 8), box: new Float32Array(B, at + 128, 8),
      p: f(n * 3), q: f(n * 3), pins: new Float64Array(B, this.room(np * 24), np * 3), cb: f(24 * 8), F: f(c.ny * 14), vd: f(c.vd.length), l: new Int32Array(B, this.room(T.I.length * 4), T.I.length),
    };
    S.l.set(T.I);
    S.vd.set(c.vd);
    S.I.set([c.nx, c.ny, np, T.last, T.first, 0, c.F ? 1 : 0, 0, S.p.byteOffset, S.q.byteOffset, S.l.byteOffset, S.pins.byteOffset, S.cb.byteOffset, S.F.byteOffset, S.vd.byteOffset, 0]);
    return (c.loom = S);
  },
  of(c) {
    const S = c.loom;
    return !this.x ? null : S && S.turn === this.turn ? S : this.seat(c);
  },
  // the two halves of a step: 1 done, 0 done and a number has gone bad, -1 not done here
  step(c, nc, dr, wx, wz, g, h2, t, gy) {
    const S = this.of(c);
    if (!S) return -1;
    const { D, pins } = S;
    S.p.set(c.p);
    S.q.set(c.q);
    S.cb.set(c.cb);
    if (c.F) S.F.set(c.F);
    for (let i = 0, k = 0; k < pins.length; i++, k += 3) {
      const a = c.pins[i];
      pins[k] = a[0];
      pins[k + 1] = a[1];
      pins[k + 2] = a[2];
    }
    S.I[5] = nc;
    D[0] = dr;
    D[1] = wx;
    D[2] = wz;
    D[3] = g;
    D[4] = h2;
    D[5] = t;
    D[6] = gy;
    const ok = this.x.step(S.at);
    c.p.set(S.p);
    c.q.set(S.q);
    return ok;
  },
  // the refined sheet and its normals into c.vd, and c.box: the room it takes up
  refine(c) {
    const S = this.of(c);
    if (!S) return false;
    S.p.set(c.p);
    this.x.refine(S.at);
    c.vd.set(S.vd);
    const b = c.box || (c.box = new Float32Array(6));
    for (let k = 0; k < 3; k++) {
      b[k] = S.box[k];
      b[k + 3] = S.box[k + 4];
    }
    return true;
  },
};
Loom.start();

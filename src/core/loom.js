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
    const T = (c.loom && c.loom.T) || this.thread(c), need = 1024 + n * 32 + np * 24 + (24 * 8 + c.ny * 14 + c.vd.length) * 4 + T.I.length * 4;
    if (this.top + need > this.buf.byteLength) {
      if (this.base + need > this.buf.byteLength) return (c.loom = null);
      this.top = this.base;
      this.turn++;
    }
    const B = this.buf, f = k => new Float32Array(B, this.room(k * 4), k), at = this.room(208), S = {
      T, at, turn: this.turn, I: new Int32Array(B, at, 16), D: new Float64Array(B, at + 64, 8), box: new Float32Array(B, at + 128, 8), H: new Float64Array(B, at + 160, 5), home: new Int32Array(B, at + 200, 1),
      p: f(n * 3), q: f(n * 3), pins: new Float64Array(B, this.room(np * 24), np * 3), cb: f(24 * 8), F: f(c.ny * 14), vd: f(c.vd.length), l: new Int32Array(B, this.room(T.I.length * 4), T.I.length),
    };
    S.l.set(T.I);
    S.vd.set(c.vd);
    const keep = a => { const k = f(a.length); k.set(a); return k.byteOffset; }; // what never changes
    S.away = c.home ? keep(c.home) : 0;
    S.I.set([c.nx, c.ny, np, T.last, T.first, 0, c.F ? 1 : 0, c.it || 4, S.p.byteOffset, S.q.byteOffset, S.l.byteOffset, S.pins.byteOffset, S.cb.byteOffset, S.F.byteOffset, S.vd.byteOffset, c.set ? keep(c.set) : 0]);
    return (c.loom = S);
  },
  of(c) {
    const S = c.loom;
    return !this.x ? null : S && S.turn === this.turn ? S : this.seat(c);
  },
  // the two halves of a step: 1 done, 0 done and a number has gone bad, -1 not done here
  // mid, yaw, k: the way home for a cloth that has one (clothHome); k is 0 when it is not to go there
  step(c, nc, dr, wx, wz, g, h2, t, gy, mid, yaw, k) {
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
    S.home[0] = k ? S.away : 0;
    if (k) {
      const H = S.H;
      H[0] = mid[0];
      H[1] = mid[2];
      H[2] = sin(yaw);
      H[3] = cos(yaw);
      H[4] = k;
    }
    Perf.mark('cloth');
    const ok = this.x.step(S.at);
    Perf.end();
    c.p.set(S.p);
    c.q.set(S.q);
    return ok;
  },
  // the refined sheet and its normals into c.vd, and c.box: the room it takes up
  refine(c) {
    const S = this.of(c);
    if (!S) return false;
    S.p.set(c.p);
    Perf.mark('cloth');
    this.x.refine(S.at);
    Perf.end();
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

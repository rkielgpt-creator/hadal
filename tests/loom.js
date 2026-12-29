// node tools/dry.mjs tests/loom.js [--seed 7]
// The loom (WebAssembly) and the loops in anim.js and cape.js are one solver twice: every cloth has to come out the same to the last bit, whichever does it.
await boot();
const check = (ok, s) => { if (!ok) throw new Error(s); };
for (let i = 0; i < 100 && !Loom.x; i++) await wait(10);
check(Loom.x, 'the loom did not start');
const { step, refine } = Loom, bits = a => new Uint32Array(a.buffer, a.byteOffset, a.length);
const same = (a, b, what) => { a = bits(a); b = bits(b); for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) throw new Error(`${what}: ${i} of ${a.length} differs`); };
let worked = 0, bad = 0;
Loom.step = function (c, ...a) { if (c.byHand) return -1; const r = step.call(this, c, ...a); if (r >= 0) worked++; if (!r) bad++; return r; };
Loom.refine = function (c) { return !c.byHand && refine.call(this, c); };
const make = (k, o) => [0, 1].map(hand => Object.assign(new k(o), { byHand: !!hand }));
const turn = { t: 0, at: [0, 0, 0], yaw: 0 };
const pin = (w, y) => (i, j) => [turn.at[0] + cos(turn.yaw) * w * (i / 10 - 0.5), turn.at[1] + y - j * 0.1, turn.at[2] - sin(turn.yaw) * w * (i / 10 - 0.5)];
const body = () => [[[turn.at[0], turn.at[1] + 1.6, turn.at[2]], [turn.at[0], turn.at[1] + 0.8, turn.at[2] + 0.05], 0.17], [[turn.at[0] - 0.1, turn.at[1] + 0.9, turn.at[2]], [turn.at[0] - 0.15 * sin(turn.t * 6), turn.at[1], turn.at[2] + 0.3 * sin(turn.t * 6)], 0.11]];
const anchor = () => [turn.at[0], turn.at[1] + 1.5, turn.at[2], turn.yaw];
const back = F => { for (let j = 0; j < F.length / 14; j++) F.set([turn.at[0], turn.at[1] + 1.4, turn.at[2], cos(turn.yaw), -sin(turn.yaw), 0, 1, 0, sin(turn.yaw), 0, cos(turn.yaw), 0.05, 0.02, 0.2], j * 14); };
const pairs = [];
for (const [nx, ny, pr, it] of [[12, 15, 1, 5], [5, 9, 1, 4], [6, 9, 1, 3], [21, 17, 4, 4], [10, 13, 2, 4], [3, 3, 1, 2], [8, 6, 1, undefined]]) {
  const o = { nx, ny, pr, it, w: 0.7, h: 1.2, flare: 0.4, pin: pin(0.6, 1.5), colliders: body, anchor, inh: 0.7 };
  pairs.push(make(Cloth, o), make(HeroCloth, { ...o, back, slits: [[2, 3]], drag: 2.1 }), make(HeroCloth, o), make(Cloth, { ...o, anchor: undefined, wind: [0.4, 0, -0.2], grav: -3.2 }));
}
// a cape cut to hang in folds, with a slit: it goes back into them, and home across his back
const folded = (nx, ny, it) => {
  const cut = gathered({ cols: Array.from({ length: nx }, (_, i) => i / (nx - 1)), rows: ny, wide: [0.9, 1.3], span: [0.5, 0.8], folds: pleats(nx, 3, 1), drop: () => 1.1 });
  return make(HeroCloth, { nx, ny, pr: 1, it, w: 0.7, h: 1.1, cut: (i, j) => cut[j][i], pin: pin(0.5, 1.5), colliders: body, anchor, inh: 0.7, back, slits: [[4, 5]] });
};
pairs.push(folded(16, 15, 5), folded(13, 13, 3), folded(9, 8, 2));
check(pairs[pairs.length - 1][0].set && pairs[pairs.length - 1][0].home, 'the gathered cape has no folds to keep');
const run = (n, what) => {
  for (let f = 0; f < n; f++) {
    turn.t += 1 / 60;
    turn.at = [2 * sin(turn.t * 1.7), 0.2 * sin(turn.t * 3), 1.4 * turn.t];
    turn.yaw = 1.5 * sin(turn.t * 1.1);
    if (f === 60) turn.at[0] += 5; // carried off
    for (const [a, b] of pairs) {
      if (f === 90) a.p[a.p.length - 3] = b.p[b.p.length - 3] = NaN;
      for (const c of [a, b]) { c.step(f % 7 ? 1 / 60 : 0.05, turn.t, -0.1); c.upload(); }
      const w = `${what} ${a.nx}x${a.ny} picture ${f}`;
      same(a.p, b.p, w + ' p'); same(a.q, b.q, w + ' q'); same(a.vd, b.vd, w + ' vd');
      check(a.box && !b.box && [0, 1, 2].every(k => { let lo = Infinity, hi = -Infinity; for (let i = k; i < a.vd.length; i += 11) { lo = min(lo, a.vd[i]); hi = max(hi, a.vd[i]); } return a.box[k] === lo && a.box[k + 3] === hi; }), w + ' box');
    }
  }
};
run(240, 'roomy');
check(bad, 'nothing went bad');
// more cloths than there is room for: all are thrown out in turn, and none notices
const turns = Loom.turn;
Loom.buf = { byteLength: Loom.base + 400000, __proto__: null };
const real = Loom.x.memory.buffer, seat = Loom.seat;
Loom.seat = function (c) { const few = this.buf; let r; const top = this.top, T = c.nx * c.ny * 1200; if (this.top + T > few.byteLength) { this.top = this.base; this.turn++; } this.buf = real; try { r = seat.call(this, c); } finally { this.buf = few; } return r; };
run(120, 'crowded');
check(Loom.turn > turns + 100, 'it never got crowded');
// what the loom cannot take stays with the loops
const [odd] = make(Cloth, { nx: 6, ny: 6, sub: 3, w: 0.5, h: 0.6, pin: pin(0.5, 1.5), colliders: body });
odd.step(1 / 60, 1, 0); odd.upload();
check(odd.loom === null, 'took a cloth it cannot draw');
return { cloths: pairs.length, worked, bad, turns: Loom.turn };

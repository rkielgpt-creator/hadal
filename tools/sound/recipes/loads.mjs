// What hangs overhead (src/game/loads.js): the line that holds it, the way down, and each of the four as it lands and as it goes on from there.
import * as D from '../dsp.mjs';
const { make, mix, add, gain, noise, bp, lp, hp, burst, thump, strike, modes, ring, litter, bubbles, whoosh, fire, slip, line, bend, near, sat, wander } = D;

const shards = (s, r, kind, f, n, to, o = {}) => litter(s, r, { kind, f, n, to, each: 0.15, ring: 0.4, ...o });
// iron and timber under a weight that turns: it gives a little, holds, and gives again
const groan = (sec, r, { f, rate, amp }) => mix(sec,
  [ring(gain(slip(sec, r, { rate, amp, loose: 0.3, soft: 9 }), 0.3), modes('beam', f, r, { ring: 0.15, tilt: 0.45 })), 0, 0.8],
  [ring(gain(slip(sec, r, { rate: t => rate(t) * 1.5, amp, loose: 0.5, soft: 15 }), 0.24), modes('wood', f * 1.9, r, { ring: 2, tilt: 0.3 })), 0, 1]);
const BELL = 187; // two metres and a quarter across the lip

// how fast the stone goes, t seconds after it began to roll (SLOW in src/game/loads_kinds.js), and how far round it is
const V = t => Math.max(0, 5.1 - 2.2 * t), TURN = t => (5.1 * t - 1.1 * t * t) / 1.07;

export default {
  moments: {
    loadCreak: { n: 4, lufs: -27, make: r => near(mix(1.7, [groan(1.55, r, { f: r.in(95, 145), rate: bend([0, r.in(9, 13)], [r.in(0.5, 0.8), r.in(24, 40)], [1.45, 10]), amp: line([0, 0.15], [0.4, 1], [0.95, 0.5], [1.4, 0]) }), 0, 1], [shards(1.2, r, 'beam', [700, 2100], 5, 1, { ring: 0.12, lean: 1 }), 0.1, 0.35]), r, 0.3, 1.7) },
    // the slack goes out of it all at once, and then it is asked for more
    loadTaut: { n: 2, lufs: -15, make: r => near(mix(1, [shards(0.55, r, 'beam', [650, 2400], 28, 0.17, { ring: 0.17, each: 0.3 }), 0, 0.9], [thump(0.3, 155, 70, 0.16), 0, 1.3], [groan(0.95, r, { f: r.in(110, 130), rate: bend([0, 17], [0.62, 150]), amp: line([0, 0.1], [0.12, 0.5], [0.6, 1.1], [0.66, 0]) }), 0.02, 1.5]), r, 0.25, 1.4) },
    loadPart: { n: 2, lufs: -10, make: r => sat(near(mix(1.15, [burst(0.1, r, 4300, 0.5, 0.034, 0.0003), 0, 1.5], [strike('beam', r.in(150, 180), r, { sec: 1.1, ring: 0.45, ms: 0.4 }), 0, 0.9], [strike('plate', r.in(390, 460), r, { sec: 0.6, ring: 0.8, ms: 0.3 }), 0, 0.6], [thump(0.4, 175, 60, 0.2), 0, 1.7], [whoosh(0.6, r, { at: 0.12, f: [400, 3900], q: 1.2, sharp: 2.4, edge: 0.6 }), 0.03, 1.1], [shards(0.9, r, 'beam', [900, 3400], 36, 0.55, { from: 0.04, ring: 0.18 }), 0, 0.5]), r, 0.25, 1.6), 1.3) },
    loadFall: { n: 2, lufs: -17, make: r => mix(0.78, [whoosh(0.75, r, { at: 0.62, f: [90, r.in(520, 640)], q: 0.6, sharp: 1.5, low: 1.7, edge: 0.5 }), 0, 1.2]) },
  },
  amb_shoal: {
    // a ton of iron, point down, into stone
    anchorLand: { n: 2, lufs: -8, make: r => sat(near(mix(2.9, [thump(1.5, 130, 30, 1.1, 0.05), 0, 2.7], [burst(0.4, r, 320, 0.5, 0.22, 0.002), 0, 1.7], [strike('beam', r.in(106, 122), r, { sec: 2.8, ring: 0.9, ms: 1.6, tilt: 0.4 }), 0, 0.8], [strike('plate', r.in(190, 230), r, { sec: 1.7, ring: 1.8, ms: 0.9 }), 0, 0.8], [shards(1.4, r, 'stone', [300, 2600], 46, 0.8, { bounce: 0.4, ring: 1.2 }), 0.02, 0.9]), r, 0.28, 2.2), 1.4) },
    // forty metres of chain after it. The links come faster and faster, and then there are no more
    chainPour: { lufs: -11, make: r => {
      const d = make(2.5), T = 1.73;
      for (let t = 0; t < T; t += 0.27 / (7 + 20 * t) * r.in(0.6, 1.5)) add(d, strike('beam', r.log(380, 1600), r, { sec: 0.2, ring: r.in(0.06, 0.14), ms: r.in(0.3, 0.9), rough: 0.5 }), t, r.in(0.2, 1) * (0.45 + 0.35 * t));
      for (let t = 0.03; t < T; t += r.in(0.05, 0.13)) add(d, thump(0.25, r.in(110, 150), r.in(52, 68), 0.11), t, r.in(0.3, 0.7) * (0.5 + 0.4 * t));
      const w = wander(r, 9);
      add(d, gain(lp(noise(2.4, r, 'brown'), 190), t => (0.5 + 0.35 * w(t)) * Math.min(1, t * 5) * (t < T ? 0.6 + 0.4 * t : Math.exp(-(t - T) * 14))), 0, 1.5);
      return sat(near(mix(2.6, [d, 0, 1], [strike('beam', 290, r, { sec: 0.6, ring: 0.2, ms: 0.8 }), T + 0.01, 0.9], [thump(0.45, 150, 56, 0.22), T + 0.01, 1.7], [shards(0.8, r, 'beam', [420, 1700], 14, 0.55, { ring: 0.12, bounce: 0.3 }), T + 0.04, 0.6]), r, 0.25, 1.8), 1.25);
    } },
  },
  amb_parish: {
    // it stands on its lip, so the ground takes most of the note
    bellLand: { n: 2, lufs: -8, make: r => sat(near(mix(3.3, [thump(1.4, 120, 32, 1, 0.05), 0, 2.5], [burst(0.3, r, 420, 0.5, 0.2, 0.002), 0, 1.4], [strike('bell', BELL * r.wob(0.006), r, { sec: 3.2, ring: 0.3, ms: 2.2, tilt: 0.45 }), 0, 1.2], [strike('wood', 130, r, { sec: 0.5, ring: 1.7, ms: 1 }), 0.012, 1], [shards(1.1, r, 'wood', [300, 1500], 14, 0.55, { bounce: 0.4, ring: 1.3 }), 0.06, 0.6]), r, 0.25, 2), 1.35) },
    bellToll: { n: 3, lufs: -10, make: r => near(mix(5.2, [strike('bell', BELL, r, { sec: 5.1, ring: 1.15, ms: 1.3, tilt: 0.28 }), 0, 1.1], [strike('bell', BELL * 2.52, r, { sec: 3, ring: 0.5, ms: 0.5, tilt: 0.4 }), 0, 0.5], [burst(0.06, r, 2300, 0.6, 0.03, 0.0005), 0, 0.5], [thump(0.5, 150, 62, 0.24), 0, 1.2]), r, 0.3, 2.4) },
    // somebody wants to be let out
    bellThump: { n: 5, lufs: -17, make: r => near(lp(mix(1, [thump(0.35, r.in(140, 170), 66, 0.17), 0, 1.7], [strike('bell', BELL, r, { sec: 0.95, ring: r.in(0.07, 0.12), ms: 3.6, tilt: 0.7 }), 0, 0.9], [burst(0.12, r, 480, 0.6, 0.06, 0.002), 0, 0.7], [shards(0.4, r, 'shell', [500, 1500], 4, 0.25), 0.03, 0.4]), 1900), r, 0.3, 1) },
    bellHeave: { n: 1, lufs: -12, make: r => sat(near(mix(1.2, [ring(gain(slip(0.95, r, { rate: bend([0, 46], [0.6, 240], [0.9, 420]), amp: line([0, 0.3], [0.5, 1], [0.92, 0.2]), loose: 0.35, soft: 7 }), 0.26), modes('bell', BELL, r, { ring: 0.08, tilt: 0.3 })), 0, 1.1], [bp(slip(0.9, r, { rate: bend([0, 380], [0.8, 1700]), amp: line([0, 0.2], [0.6, 1], [0.88, 0]), loose: 0.8 }), 1350, 0.6), 0, 1.1], [whoosh(0.95, r, { at: 0.82, f: [90, 420], q: 0.6, sharp: 1.6, low: 1.4, edge: 0.3 }), 0.12, 1]), r, 0.25, 1.8), 1.2) },
  },
  amb_kelp: {
    stoneLand: { n: 2, lufs: -8, make: r => sat(near(mix(2.5, [thump(1.6, 112, 27, 1.15, 0.06), 0, 3], [burst(0.5, r, 260, 0.5, 0.3, 0.003), 0, 1.9], [strike('stone', 118, r, { sec: 0.7, ring: 4, ms: 2 }), 0, 1.3], [shards(1.7, r, 'stone', [240, 2200], 60, 0.95, { bounce: 0.35, ring: 1.3 }), 0.01, 1]), r, 0.22, 2.2), 1.35) },
    // no stone is round: it goes over from one side of it to the next, and what lies under it breaks
    stoneRoll: { n: 2, lufs: -12, make: r => {
      const d = make(2.75), w = wander(r, 6);
      let k = r.in(0.1, 0.5);
      for (let t = 0; t < 2.3; t += 0.004) if (TURN(t) > k) { const v = V(t) / 5.1; add(d, thump(0.4, r.in(92, 128), r.in(34, 48), 0.2, 0.04), t, (0.35 + 0.75 * v) * r.in(0.6, 1)); add(d, strike('stone', r.in(150, 260), r, { sec: 0.25, ring: 2.6, ms: 1.2 }), t, 0.5 * v * r.in(0.4, 1)); k += r.in(0.45, 0.95); }
      for (let i = 0; i < 90; i++) { const t = 2.25 * Math.pow(r(), 1.25); add(d, strike(r() < 0.7 ? 'stone' : 'wood', r.log(320, 2600), r, { sec: 0.12, ring: 1, ms: r.in(0.2, 0.7), rough: 0.6 }), t, 0.5 * (V(t) / 5.1) * r.in(0.15, 1)); }
      add(d, gain(lp(noise(2.7, r, 'brown'), t => 90 + 34 * V(t)), t => (0.62 + 0.38 * w(t)) * Math.min(1, t * 12) * Math.pow(V(t) / 5.1, 0.8)), 0, 1.9);
      return sat(near(d, r, 0.2, 1.8), 1.25);
    } },
    stoneStop: { n: 2, lufs: -18, make: r => near(mix(1.1, [thump(0.45, 108, 42, 0.24), 0, 1.5], [thump(0.35, 100, 46, 0.18), r.in(0.42, 0.5), 0.8], [burst(0.3, r, 460, 0.5, 0.16, 0.012), 0, 0.7], [shards(0.8, r, 'stone', [400, 2200], 9, 0.6, { bounce: 0.3 }), 0.02, 0.5]), r, 0.2, 1.6) },
  },
  amb_vents: {
    ladleLand: { n: 3, lufs: -10, make: r => sat(near(mix(2, [thump(1, 135, 36, 0.6, 0.04), 0, 2.3], [strike('pot', r.in(130, 165), r, { sec: 1.8, ring: 2.5, ms: 1.6, tilt: 0.45 }), 0, 1.1], [strike('plate', r.in(210, 280), r, { sec: 1.3, ring: 1.1, ms: 0.9 }), 0, 0.7], [burst(0.25, r, 600, 0.5, 0.12, 0.002), 0, 1.2], [shards(1.1, r, 'stone', [500, 3400], 22, 0.6, { bounce: 0.3 }), 0.02, 0.6]), r, 0.25, 1.8), 1.35) },
    // heavier than any water, and what it touches goes up
    meltPour: { lufs: -13, make: r => {
      const e = line([0, 0], [0.16, 1], [1.2, 0.8], [2.5, 0]), w = wander(r, 12);
      return near(mix(2.6, [gain(lp(noise(2.55, r, 'brown'), 270), t => e(t) * (0.75 + 0.25 * w(t))), 0, 1.7], [gain(bubbles(2.4, r, { n: 54, f: [90, 560], to: 2, lean: 1.1 }), e), 0, 1.5], [gain(fire(2.55, r, { f: 760, snap: 70 }), e), 0, 0.9], [gain(hp(noise(2.55, r), 4300), t => e(t) * (0.5 + 0.5 * w(t + 3)) ** 2), 0, 0.3]), r, 0.2, 1.4);
    } },
  },
};

// What is heard between the floors (docs/LEVELS.md): the water going by as he falls and what he sounds like when it ends, ladders and lifts, and bridges that groan and go.
import * as D from '../dsp.mjs';
const { mix, add, gain, noise, bp, hp, lp, burst, thump, strike, litter, bubbles, splash, slip, line, bend, near, sat, wander, make } = D;

// timber that is asked to carry too much: it sticks and slips, slower and slower
const groan = (sec, r, f, from, to) => bp(slip(sec, r, { rate: bend([0, from], [sec * 0.9, to]), loose: 0.3, soft: 9 }), t => f * (1 + 0.12 * Math.sin(t * 5)), 5),
  // fibres that part
  rip = (sec, r, f, from, to, len) => bp(slip(sec, r, { rate: bend([0, from], [len, to]), to: len, loose: 0.6 }), f, 0.8),
  board = (r, f = r.in(150, 330)) => mix(0.5, [strike('wood', f, r, { sec: 0.34, ring: 0.8, ms: 0.6, rough: 0.5 }), 0, 1], [strike('wood', f * r.in(2.1, 2.9), r, { sec: 0.2, ring: 0.6, ms: 0.3 }), 0.004, 0.5], [thump(0.22, f * 0.8, f * 0.45, 0.09), 0, 0.7]);

export default {
  core: {
    // the water tears at him, more the faster he goes: it is played louder and higher with his speed
    windFall: { lufs: -20, loop: 3.2, make: r => {
      const n = 4.6, a = wander(r, 9), b = wander(r, 3), c = wander(r, 17);
      return mix(n, [gain(bp(noise(n, r, 'pink'), t => 520 * (1 + 0.25 * b(t)), 0.7), t => 0.75 + 0.3 * a(t)), 0, 1], [gain(bp(noise(n, r), t => 1750 * (1 + 0.2 * a(t)), 1), t => (0.5 + 0.5 * c(t)) ** 1.6), 0, 0.4], [gain(lp(noise(n, r, 'brown'), 190), t => 0.7 + 0.35 * a(t + 4)), 0, 1.4],
        // his cape
        [gain(hp(noise(n, r), 2600), t => Math.max(0, Math.sin(t * 6.283 * 7.2 + 2.4 * a(t))) ** 5), 0, 0.28]);
    } },
    // an armoured man comes down from higher up than one should
    fallBreak: { n: 3, lufs: -9, make: r => near(sat(mix(1.5, [thump(0.8, r.in(105, 125), 38, 0.42, 0.03), 0, 2.4], [burst(0.35, r, 420, 0.6, 0.13, 0.001), 0, 1.4], [strike('plate', r.in(190, 250), r, { sec: 0.9, ring: 0.7, ms: 0.8 }), 0.004, 0.8], [rip(0.3, r, r.in(1500, 2100), 260, 60, 0.14), 0.03, 0.9], [strike('wood', r.in(620, 900), r, { sec: 0.12, ring: 0.5, ms: 0.25 }), 0.05, 0.7],
      [litter(1.1, r, { kind: 'plate', n: 11, f: [700, 2600], from: 0.05, to: 0.8, ring: 0.35, bounce: 0.4 }), 0.04, 0.35], [litter(1.2, r, { kind: 'stone', n: 14, f: [500, 2400], from: 0.1, to: 1, ring: 0.5 }), 0.05, 0.25]), 1.5), r, 0.24, 1.4) },
    // through the black water, with nothing under it
    plungeDeep: { n: 2, lufs: -10, make: r => near(mix(3.2, [splash(1.5, r, 3.2), 0, 1.2], [thump(1.1, 92, 30, 0.6, 0.05), 0.02, 2.2], [gain(lp(noise(3, r, 'brown'), bend([0, 900], [0.6, 260], [3, 110])), line([0, 0], [0.05, 1], [0.9, 0.6], [3, 0])), 0, 1.4], [bubbles(3, r, { n: 80, f: [70, 520], from: 0.15, to: 2.7, lean: 1.6 }), 0, 1.3]), r, 0.3, 1.8) },
    // a hand, or a boot, takes a rung
    rungWood: { n: 7, lufs: -27, make: (r, i) => mix(0.3, [strike('wood', r.in(260, 460) * (i & 1 ? 1.25 : 1), r, { sec: 0.16, ring: 0.45, ms: 0.9 }), 0, 1], [burst(0.12, r, r.in(700, 1300), 0.8, 0.03, 0.002), 0, 0.7], [groan(0.24, r, r.in(420, 640), 90, 50), 0.03, i % 3 ? 0.12 : 0.4]) },
    rungIron: { n: 6, lufs: -27, make: r => mix(0.4, [strike('beam', r.in(330, 620), r, { sec: 0.32, ring: 0.32, ms: 0.7 }), 0, 0.8], [burst(0.1, r, r.in(900, 1600), 0.8, 0.025, 0.002), 0, 0.6], [strike('plate', r.in(700, 1100), r, { sec: 0.14, ring: 0.2, ms: 0.5 }), 0.008, 0.3]) },
    // it runs down its own rungs and hits the ground
    ladderDown: { n: 2, lufs: -13, make: r => {
      const d = make(1.5);
      for (let i = 0, t = 0.02; i < 13; i++, t += 0.046 - i * 0.0012) add(d, strike('wood', r.in(300, 520), r, { sec: 0.12, ring: 0.4, ms: 0.4 }), t, 0.35 + i * 0.03);
      add(d, board(r, 170), 0.6, 1.5);
      add(d, board(r, 260), 0.68, 0.7);
      return near(mix(1.5, [d, 0, 1], [thump(0.4, 120, 60, 0.16), 0.6, 1.4], [burst(0.4, r, 900, 0.5, 0.2, 0.004), 0.6, 0.35]), r, 0.2, 1.1);
    } },
    // timber under a foot too heavy for it
    creakWood: { n: 5, lufs: -21, make: (r, i) => { const s = r.in(0.5, 0.95), f = r.in(300, 520); return near(mix(s + 0.2, [gain(groan(s, r, f, i & 1 ? 120 : 45, i & 1 ? 40 : 95), line([0, 0], [0.06, 1], [s * 0.7, 0.8], [s, 0])), 0, 1.6], [gain(groan(s, r, f * 2.3, 100, 60), line([0, 0], [0.1, 0.6], [s, 0])), 0.02, 0.5], [i % 3 === 0 ? strike('wood', r.in(500, 800), r, { sec: 0.1, ring: 0.4, ms: 0.2 }) : make(0.1), r.in(0.1, 0.4), 0.8]), r, 0.16, 1); } },
    // it has broken, and the crack runs along it
    woodSplit: { n: 4, lufs: -11, make: r => near(sat(mix(1.1, [strike('wood', r.in(210, 330), r, { sec: 0.4, ring: 0.9, ms: 0.3, rough: 0.7 }), 0, 1.5], [burst(0.09, r, r.in(1900, 2900), 0.6, 0.028, 0.0003), 0, 1.1], [rip(0.9, r, r.in(1200, 1900), 420, 36, r.in(0.4, 0.75)), 0.02, 1.3], [strike('wood', r.in(420, 700), r, { sec: 0.2, ring: 0.6, ms: 0.25 }), r.in(0.12, 0.3), 0.9], [groan(0.7, r, 260, 130, 26), 0.05, 0.8]), 1.3), r, 0.2, 1.2) },
    // and all of it comes down
    timberFall: { n: 3, lufs: -11, make: r => {
      const d = make(1.9);
      for (let i = 0; i < 11; i++) { const t = 0.02 + 1.1 * r() ** 1.8; add(d, board(r, r.log(130, 480)), t, r.in(0.4, 1) * (1 - 0.5 * t)); if (r() < 0.6) add(d, board(r, r.log(240, 620)), t + r.in(0.07, 0.16), 0.35); }
      return near(sat(mix(1.9, [d, 0, 1], [thump(0.6, 110, 46, 0.26), 0.01, 1.9], [burst(0.9, r, 700, 0.5, 0.4, 0.01, 'pink'), 0, 0.5], [litter(1.7, r, { kind: 'wood', n: 26, f: [500, 2200], from: 0.1, to: 1.6, ring: 0.5, bounce: 0.4 }), 0, 0.4]), 1.25), r, 0.26, 1.5);
    } },
    // a platform under way: a pulley that wants grease, a hawser, wood against wood
    liftRun: { lufs: -21, loop: 4, make: r => {
      const n = 5.4, w = wander(r, 1.4), v = wander(r, 6), d = make(n);
      for (let t = 0.1; t < n - 0.3; t += r.in(0.27, 0.35)) add(d, strike('beam', r.in(240, 300), r, { sec: 0.2, ring: 0.25, ms: 0.8 }), t, r.in(0.35, 0.6));
      return mix(n, [d, 0, 0.8], [gain(bp(slip(n, r, { rate: t => 62 + 10 * w(t), loose: 0.18, soft: 8 }), t => 640 * (1 + 0.1 * v(t)), 7), t => Math.max(0, 0.4 + 0.6 * w(t * 1.7))), 0, 0.9], [groan(n, r, 230, 38, 34), 0, 0.7], [gain(lp(noise(n, r, 'brown'), 240), t => 0.7 + 0.3 * v(t)), 0, 1.1]);
    } },
    liftStop: { n: 3, lufs: -14, make: r => near(mix(1, [board(r, r.in(130, 170)), 0, 1.5], [thump(0.4, 105, 52, 0.18), 0, 1.5], [strike('plate', r.in(330, 470), r, { sec: 0.6, ring: 0.6, ms: 0.6 }), 0.01, 0.5], [litter(0.9, r, { kind: 'plate', n: 9, f: [900, 2600], from: 0.02, to: 0.6, ring: 0.4 }), 0.03, 0.35]), r, 0.2, 1.1) },
  },
};

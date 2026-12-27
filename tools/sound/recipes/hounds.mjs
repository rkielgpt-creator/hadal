// The Haul Hound, apart from its throat (that is in voices.mjs): old hawser under load, the iron thimble and the hooks its head is built on, the line it
// throws its head on, wet hemp, and four frayed feet. Everything that creaks here is the kit's rope(), so that it is the same rope the voice is made of.
import * as D from '../dsp.mjs';
import * as K from '../kit.mjs';
const { make, mix, norm, gain, noise, bp, hp, lp, burst, thump, strike, ring, modes, litter, bubbles, whoosh, slip, line, bend, near } = D,
  { sweep, hump, mid, cloth } = K,
  { sin, abs, PI, pow, exp } = Math;

// the older kit has a generator of its own
const say = (k, f) => (r, i) => {
  K.seed('hounds ' + r());
  return near(f(r, i), r, k, 1.2);
};
const N = x => norm(x, 1),
  // hemp that gives, one fibre after another: from a to b slips a second
  hemp = (d, a, b, e = hump(0.5, d)) => N(K.rope(d, sweep(a, b, d), e)),
  // the same rope as thick as a leg, with a whole hull on the other end of it
  groan = (r, s, a, b, size, env) =>
    N(
      ring(
        slip(s, r, { rate: bend([0, a], [s, b]), amp: env, loose: 0.3, soft: 26 }),
        [...modes('wood', 150 / size, r, { ring: 1.1, tilt: 0.35 }), ...modes('wood', 410 / size, r, { ring: 0.7, tilt: 0.5 })],
      ),
    ),
  // the thimble: a ring of wrought iron with rope all round it, so it gets no further than the first word
  iron = (r, f = 410, s = 0.35) => N(mix(s, [strike('beam', f * r.wob(0.04), r, { sec: s, ring: 0.09, ms: 0.9, tilt: 0.45 }), 0, 1], [strike('plate', f * 2.7 * r.wob(0.05), r, { sec: s, ring: 0.16, ms: 0.5, tilt: 0.6 }), 0.001, 0.5])),
  // the hooks, against each other
  hooks = (r, s, n, to, from = 0) => N(litter(s, r, { kind: 'plate', f: [1700, 4600], n, from, to, each: 0.1, ring: 0.16, lean: 1.2 })),
  // iron teeth, drawn off each other
  slipping = r => ring(gain(slip(0.2, r, { rate: bend([0, 1700], [0.14, 700]), to: 0.15, loose: 0.4, soft: 3 }), 0.3), modes('plate', 980, r, { ring: 0.2, tilt: 0.2 })),
  // a foot that ends in a brush, and it is wet
  foot = (r, s = 0.2, k = 1) => N(mix(s, [thump(s, 150 * k, 78 * k, 0.07), 0, 1], [N(burst(s, r, 720 * k, 0.6, 0.045, 0.003, 'pink')), 0, 0.85], [N(burst(s, r, 2300, 0.7, 0.03, 0.004)), 0.004, 0.2]));

export default {
  foe_hound: {
    // its head going past your ear on a line, and past it again. Three to a throw, and each is quicker
    houndWhirl: {
      n: 3,
      lufs: -18,
      make: say(0.12, (r, i) => {
        const s = [0.36, 0.33, 0.3][i],
          f = [1, 1.12, 1.25][i];
        return mix(s, [N(whoosh(s, r, { f: [210 * f, 880 * f], q: 1.1, sharp: 2.4, low: 0.45, edge: 0.6 })), 0, 1], [N(gain(bp(noise(s, r), t => 330 * f * (0.8 + 0.35 * sin((PI * t) / s)), 14), t => pow(sin((PI * t) / s), 3))), 0, 0.5], [hemp(s, 70 * f, 150 * f), 0, 0.26], [hooks(r, s, 5, s * 0.75, s * 0.25), 0, 0.09]);
      }),
    },
    // let go: a crack where the line leaves the neck, and then all of it running out over the lip
    houndHeave: {
      n: 3,
      lufs: -14,
      make: say(0.16, (r, i) => {
        const s = 0.72,
          runs = [0.36, 0.42, 0.33][i],
          out = N(hp(ring(slip(s, r, { rate: bend([0, 210], [runs, 130], [runs + 0.14, 26]), amp: line([0, 1], [runs, 0.7], [runs + 0.16, 0]), to: runs + 0.16, loose: 0.22, soft: 9 }), modes('wood', 520 * r.wob(0.05), r, { ring: 0.6, tilt: 0.2 })), 260));
        return mix(
          s,
          [N(burst(0.12, r, 1500, 0.6, 0.05, 0.0008)), 0, 0.85],
          [N(thump(0.3, 240, 92, 0.13)), 0, 0.8],
          [N(whoosh(0.5, r, { f: [260, [1500, 1300, 1750][i]], at: 0.24, q: 0.85, sharp: 1.6, low: 0.4, edge: 0.7 })), 0, 1],
          [out, 0.03, 0.62],
          [N(gain(bp(noise(s, r, 'pink'), bend([0, 2600], [runs, 1100]), 0.8), line([0, 0], [0.04, 1], [runs, 0.55], [runs + 0.15, 0]))), 0.02, 0.35],
          [hooks(r, 0.3, 6, 0.2), 0.03, 0.12],
        );
      }),
    },
    // it has hold of something, and the line comes up out of its sag and is straight
    houndTaut: {
      n: 2,
      lufs: -15,
      make: say(0.18, (r, i) => {
        const f = [104, 92][i];
        return mix(
          0.75,
          [N(ring(D.tap(0.7, 2.4, r, 0.5), [[f, 1, 0.34], [f * 2.02, 0.7, 0.24], [f * 3.07, 0.55, 0.17], [f * 4.18, 0.4, 0.12], [f * 6.3, 0.3, 0.07], [f * 9.1, 0.25, 0.045]])), 0.02, 1],
          [N(burst(0.16, r, 1200, 0.6, 0.05, 0.002, 'pink')), 0.015, 0.7],
          [hemp(0.55, 240, 26, t => exp(-t * 6)), 0.03, 0.55],
          [groan(r, 0.6, 46, 24, 1, line([0, 0], [0.06, 1], [0.6, 0])), 0.08, 0.35],
        );
      }),
    },
    // hand over hand, if it had hands: four feet dug in, a rope that takes the weight and says so, and a step gained
    houndHaul: {
      n: 4,
      lufs: -16,
      make: say(0.14, (r, i) => {
        const s = [0.62, 0.56, 0.66, 0.6][i],
          a = [22, 30, 18, 26][i],
          b = [74, 96, 62, 110][i];
        return mix(
          s + 0.15,
          [foot(r, 0.2, 0.9), 0, 0.8],
          [foot(r, 0.2, 1.05), [0.035, 0.05, 0.06, 0.025][i], 0.6],
          [groan(r, s, a, b, [1, 0.9, 1.15, 0.95][i], line([0, 0], [0.08, 0.5], [s * 0.55, 1], [s, 0])), 0.02, 1],
          [hemp(s, a * 2.4, b * 2.2, hump(0.55, s)), 0.02, 0.7],
          // the brushes of its feet, giving way over the floor
          [N(gain(bp(noise(s, r, 'pink'), bend([0, 900], [s, 1700]), 0.9), t => pow(abs(sin((t * PI * 3) / s)), 2) * (1 - t / s))), 0.05, 0.22],
          [hooks(r, 0.3, 4, 0.22), 0.06, 0.05],
        );
      }),
    },
    // the line home over the floor, with the head on the end of it. As long as it goes on (Snd.run)
    houndLine: {
      loop: 1.6,
      lufs: -22,
      make: say(0.08, r => {
        const s = 2.1,
          knock = make(s);
        for (let t = 0.04; t < s - 0.1; t += r.in(0.1, 0.24)) {
          D.add(knock, foot(r, 0.12, 1.5), t, r.in(0.35, 1));
          if (r() < 0.6) D.add(knock, iron(r, r.in(520, 700), 0.1), t, r.in(0.08, 0.3));
        }
        return mix(s, [N(gain(bp(noise(s, r, 'pink'), t => 900 + 260 * sin(t * 17), 0.8), t => 0.7 + 0.3 * sin(t * 23) * sin(t * 6.1))), 0, 0.5], [hemp(s, 46, 46, () => 1), 0, 0.5], [N(knock), 0, 0.8]);
      }),
    },
    // the neck closes round the thimble, and it is a head again
    houndSeat: {
      n: 3,
      lufs: -18,
      make: say(0.14, (r, i) =>
        mix(
          0.42,
          [hemp(0.16, 90, 260, hump(0.8, 0.16)), 0, 0.5],
          [iron(r, [360, 410, 330][i]), 0.1, 0.8],
          [N(thump(0.2, 210, 96, 0.07)), 0.1, 1],
          [N(burst(0.12, r, 820, 0.7, 0.04, 0.001, 'pink')), 0.1, 0.7],
          [hooks(r, 0.25, [6, 4, 7][i], 0.14), 0.115, 0.22],
          [hemp(0.2, 200, 50, hump(0.1, 0.2)), 0.13, 0.35],
        ),
      ),
    },
    // five pounds of knotted rope and iron, let fall
    houndDrop: {
      n: 3,
      lufs: -17,
      make: say(0.16, (r, i) => {
        const b = [0.15, 0.12, 0.18][i],
          land = k => N(mix(0.3, [thump(0.3, 165 * k, 66 * k, 0.11), 0, 1], [N(burst(0.2, r, 760 * k, 0.55, 0.06, 0.0015, 'pink')), 0, 0.95], [N(burst(0.1, r, 2600, 0.7, 0.02, 0.0008)), 0, 0.3]));
        return mix(0.55, [land(1), 0, 1], [iron(r, [390, 350, 430][i]), 0.002, 0.42], [hooks(r, 0.4, 9, 0.2), 0.004, 0.24], [land(1.25), b, 0.38], [iron(r, 470, 0.2), b + 0.002, 0.13], [N(bubbles(0.3, r, { n: 7, f: [420, 1500], to: 0.16 })), 0.01, 0.12]);
      }),
    },
    // the iron hooks shut, on nothing or on something
    houndSnap: {
      n: 6,
      lufs: -19,
      make: say(0.1, (r, i) => {
        const jaw = (f, o = {}) => N(strike('plate', f * r.wob(0.05), r, { sec: 0.22, ring: 0.14, ms: 0.35, tilt: 0.35, ...o })),
          shut = (f = 260) => N(thump(0.12, f, f / 2, 0.045)),
          bite = (f = 1900) => N(burst(0.05, r, f, 0.7, 0.018, 0.0004));
        return mix(0.34, ...[
          () => [[jaw(820), 0, 0.8], [iron(r, 510, 0.2), 0.003, 0.6], [shut(), 0, 0.8], [bite(), 0, 0.8], [hooks(r, 0.2, 5, 0.07, 0.008), 0, 0.3]],
          // and once more
          () => [[jaw(700), 0, 0.6], [bite(), 0, 0.6], [jaw(760), 0.085, 0.9], [shut(230), 0.085, 0.9], [iron(r, 440, 0.2), 0.087, 0.5], [bite(2400), 0.085, 0.7]],
          // on something that gives
          () => [[shut(200), 0, 1], [N(burst(0.12, r, 700, 0.6, 0.05, 0.002, 'pink')), 0, 0.9], [jaw(620, { ms: 1.4, ring: 0.06 }), 0, 0.5], [hooks(r, 0.2, 9, 0.11, 0.004), 0, 0.35]],
          // the hooks catch in each other before it shuts
          () => [[hooks(r, 0.2, 10, 0.09), 0, 0.8], [jaw(910), 0.075, 0.9], [shut(290), 0.075, 0.8], [bite(2700), 0.075, 0.6]],
          // hard, and it rings on
          () => [[jaw(560, { ring: 0.42, ms: 0.5 }), 0, 0.9], [iron(r, 350, 0.45), 0.002, 0.8], [shut(220), 0, 0.9], [bite(1500), 0, 0.7]],
          // one side first
          () => [[jaw(980, { ring: 0.08 }), 0, 0.6], [bite(3100), 0, 0.5], [jaw(740), 0.03, 0.8], [shut(), 0.03, 0.9], [N(slipping(r)), 0.05, 0.4]],
        ][i]());
      }),
    },
    // round once, and the line after it: first the body of it, then the end, that is quicker than the rest
    houndLash: {
      n: 3,
      lufs: -14,
      make: say(0.12, (r, i) => {
        const s = 0.66,
          at = [0.52, 0.48, 0.56][i],
          c = at * s + 0.05,
          flap = make(s);
        for (let k = 0; k < 7; k++) D.add(flap, burst(0.05, r, r.in(900, 1500), 0.9, 0.022, 0.001, 'pink'), c - 0.12 + k * 0.034 * r.wob(0.12), 0.4 + 0.6 * sin((PI * (k + 0.6)) / 7.2));
        return mix(
          s,
          [N(whoosh(s, r, { f: [230, [980, 1100, 640][i]], at, q: 1, sharp: 2.2, low: [0.45, 0.2, 1.1][i], edge: [0.5, 0.9, 0.2][i] })), 0, 1],
          [N(whoosh(0.3, r, { f: [700, 3100], at: 0.6, q: 1.1, sharp: 3, edge: 0.6, sing: 640 })), c - 0.16, [0.8, 1, 0.25][i]],
          [N(flap), 0, [0.6, 0.15, 1.1][i]],
          [hemp(s, 60, 190, hump(0.5, s)), 0, [0.3, 0.12, 0.55][i]],
          // the second cracks like a whip, and again from the wall; the third is all rope, and does not
          [N(burst(0.07, r, [2300, 3300, 1100][i], 0.5, [0.026, 0.016, 0.05][i], 0.0005)), c + 0.03, [0.85, 1.2, 0.5][i]],
          [N(burst(0.06, r, 2500, 0.6, 0.02, 0.0008)), c + 0.105, [0, 0.45, 0][i]],
        );
      }),
    },
    // a sea's worth of water thrown out of old rope. Its ears slap from side to side as often as it is drawn to shake them (`over` in hound.js): 13 times a second
    houndShake: {
      n: 2,
      lufs: -19,
      make: say(0.12, (r, i) => {
        const s = 1.55,
          on = t => Math.min(1, Math.max(0, t / 0.2)) * Math.min(1, Math.max(0, (1.12 - t) / 0.3)),
          beat = make(s);
        for (let k = 1; k < 15; k++) {
          const t = (k * PI) / 41;
          D.add(beat, mix(0.09, [burst(0.08, r, r.in(700, 1000) * (k & 1 ? 1 : 1.25), 0.8, 0.035, 0.002, 'pink'), 0, 1], [thump(0.08, 190, 105, 0.03), 0, 0.5], [burst(0.05, r, 3400, 0.6, 0.02, 0.001), 0.004, 0.35]), t, on(t) * r.in(0.75, 1));
        }
        const flung = N(gain(hp(bp(noise(s, r), 5200, 0.5), 2200), t => on(t) * (0.35 + 0.65 * pow(sin(t * 41), 2)))),
          falls = N(bubbles(s, r, { n: [54, 44][i], f: [1100, 4200], from: 0.3, to: s - 0.08, lean: 0.9 })),
          pats = N(litter(s, r, { kind: 'stone', f: [900, 2600], n: 30, from: 0.35, to: 1.4, each: 0.05, ring: 0.6, lean: 1 }));
        return mix(s, [N(beat), 0, 1], [flung, 0, 0.42], [N(gain(cloth(s, on, 0.8), 1)), 0, 0.35], [hemp(s, 90, 90, t => on(t) * 0.8), 0, 0.22], [falls, 0, 0.2], [pats, 0, 0.12], [hooks(r, s, 12, 1, 0.12), 0, 0.06]);
      }),
    },
    // a coil that gets up, or lies down: one turn slides off the other, four times, and each of them is thicker than an arm
    houndCoil: {
      n: 3,
      lufs: -20,
      make: say(0.12, (r, i) => {
        const s = 0.95,
          d = make(s),
          gap = [0.15, 0.18, 0.13][i];
        for (let k = 0; k < 4; k++) {
          const t = k * gap * r.wob(0.15),
            l = r.in(0.17, 0.23);
          D.add(d, mix(l, [N(gain(bp(noise(l, r, 'pink'), bend([0, 480 + 130 * k], [l, 1300 + 160 * k]), 0.9), t2 => pow(sin((PI * t2) / l), 2.2))), 0, 0.9], [hemp(l, 120 + 30 * k, 40, hump(0.3, l)), 0, 0.7]), t, 1 - 0.13 * k);
          D.add(d, thump(0.14, 130 - 8 * k, 74, 0.05), t + l * 0.7, 0.5);
        }
        return mix(s, [N(d), 0, 1], [N(cloth(s * 0.8, hump(0.4, s * 0.8), 0.8)), 0.03, 0.16], [groan(r, 0.6, 34, 14, 0.9, line([0, 0], [0.2, 1], [0.6, 0])), 0.08, 0.35]);
      }),
    },
    // asleep, it is moored somewhere: the rope takes the swell and gives it back
    houndSleep: {
      n: 3,
      lufs: -33,
      make: say(0.14, (r, i) => {
        const s = 2.5,
          up = [1.05, 0.95, 1.15][i];
        return mix(
          s,
          [groan(r, up, 9, 21, 1.1, line([0, 0], [up * 0.7, 1], [up, 0])), 0, 0.6],
          [groan(r, 1.2, 17, 7, 1.2, line([0, 0], [0.3, 1], [1.2, 0])), up + 0.1, 0.5],
          [hemp(up, 16, 40, hump(0.8, up)), 0, 0.5],
          [N(gain(lp(bp(noise(1.2, r, 'pink'), bend([0, 760], [1.2, 420]), 1.3), 1600), line([0, 0], [0.18, 1], [0.5, 0.5], [1.2, 0]))), up + 0.06, 0.75],
        );
      }),
    },
    // its nose along the floor: in, in, in, in, and out again through all that hemp
    houndSniff: {
      n: 4,
      lufs: -31,
      make: say(0.1, (r, i) => {
        const m = [4, 6, 3, 5][i],
          s = 0.13 * m + 0.42,
          d = make(s);
        let t = 0.01;
        for (let k = 0; k < m; k++) {
          const l = 0.075 * r.wob(0.15);
          D.add(d, gain(bp(noise(l, r, 'pink'), bend([0, 1500 * r.wob(0.1)], [l, 2900]), 1.4), u => pow(sin((PI * u) / l), 0.7) * (0.4 + (0.6 * u) / l)), t, r.in(0.7, 1));
          t += 0.125 * r.wob(0.12);
        }
        D.add(d, gain(bp(noise(0.3, r, 'pink'), bend([0, 1500], [0.3, 560]), 1), u => Math.min(1, u / 0.02) * pow(1 - u / 0.3, 1.6)), t + 0.04, i === 2 ? 0.5 : 1.1);
        return mix(s, [N(d), 0, 1], [hemp(s, 24, 36, mid()), 0, 0.12]);
      }),
    },
    // down on all four at once, off a leap
    houndLand: {
      n: 3,
      lufs: -19,
      make: say(0.12, (r, i) => {
        const d = make(0.5);
        [0, 0.022, 0.085, 0.108].forEach((t, k) => D.add(d, foot(r, 0.24, [0.82, 0.9, 1, 1.08][k] * [1, 0.93, 1.06][i]), t * r.wob(0.25), [1, 0.75, 0.7, 0.55][k]));
        return mix(0.55, [N(d), 0, 1], [N(thump(0.3, 104, 52, 0.12)), 0, 0.6], [hemp(0.32, 210, 50, hump(0.15, 0.32)), 0.02, 0.4], [groan(r, 0.3, 40, 20, 0.9, line([0, 1], [0.3, 0])), 0.04, 0.25], [hooks(r, 0.2, 3, 0.1, 0.02), 0, 0.05]);
      }),
    },
  },
};

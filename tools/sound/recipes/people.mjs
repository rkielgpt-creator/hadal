// People. He does not speak: he knocks, rings, hands things over, and what he chooses in a conversation is heard as that. Wick and Corrow have their hands full
// while they talk: Wick is blind and reads his chart with his fingers, Corrow sits in a boat on the sea above with a basket on a line. And what is written on a
// thing is touched before it is read: weathered wood, stone under silt, slate, brass, or something small that is picked up. src/audio/people.js plays them.
import * as D from '../dsp.mjs';
const { make, add, gain, noise, bp, lp, burst, thump, strike, modes, ring, slip, line, bend, wander, litter, bubble, near, blend } = D;

const { abs, sin, max, min, PI } = Math,
  hill = (t, s, k = 1.3) => max(0, sin((PI * min(t, s)) / s)) ** k,
  ways = (s, k, list, then) => (r, i) => {
    const d = near(blend(s, ...list[i % list.length](r)), r, k, 1);
    return then ? then(d) : d;
  },
  wood = (r, f, long = 0.7, ms = 1) => strike('wood', f * r.wob(0.04), r, { sec: 0.4, ring: long, ms }),
  tick = (r, kind, f, long = 0.2, ms = 0.3) => strike(kind, f * r.wob(0.05), r, { sec: 0.3, ring: long, ms }),
  // cloth or skin over something: how rough it is, and how often it catches
  rub = (r, s, f, o = {}) => {
    const w = wander(r, o.rate || 22);
    return gain(bp(noise(s, r), f, o.q || 0.8), t => hill(t, s, o.sharp || 1.1) * max(0, 0.5 + 0.5 * w(t)));
  },
  // …and what it is drawn over answers
  over = (r, s, kind, f, a, b, o = {}) => ring(gain(slip(s + 0.05, r, { rate: bend([0, a], [s, b]), to: s, loose: o.loose || 0.5, soft: o.soft || 5, amp: line([0, 0.2], [s * 0.4, 1], [s, 0]) }), 0.3), modes(kind, f, r, { ring: o.ring || 0.6, tilt: o.tilt || 0.4 })),
  // two knuckles in a leather glove, on a table with a chart on it. Whatever lies there jumps
  knuckles = (r, f, k = 1) => blend(0.5, [strike('wood', f * r.wob(0.03), r, { sec: 0.45, ring: 1.7, ms: 1.5 }), 0, 0], [thump(0.2, 138, 78, 0.08), 0, -4], [strike('wood', f * 2.7, r, { sec: 0.2, ring: 0.7, ms: 0.8 }), r.in(0.004, 0.012), -7], [burst(0.06, r, 900, 0.8, 0.022, 0.001), 0, -9], [litter(0.4, r, { kind: 'beam', f: [1800, 4200], n: Math.round(4 * k), to: 0.16, lean: 1, each: 0.05, ring: 0.05 }), 0.012, -20]),
  creaks = (r, s, f, a, b) => ring(gain(slip(s + 0.1, r, { rate: bend([0, a], [s * 0.6, b], [s, a * 0.8]), to: s, loose: 0.2, soft: 9, amp: line([0, 0], [s * 0.3, 1], [s, 0]) }), 0.3), modes('wood', f, r, { ring: 1.4, tilt: 0.25 })),
  hawser = (r, s, a, b) => bp(slip(s + 0.05, r, { rate: bend([0, a], [s, b]), to: s, loose: 0.45, soft: 6, amp: line([0, 0.1], [s * 0.4, 1], [s, 0]) }), r.in(500, 900), 0.8),
  wicker = (r, s, n, f = [700, 2400]) => {
    const d = make(s + 0.1);
    for (let i = 0; i < n; i++) add(d, bp(slip(0.09, r, { rate: r.in(120, 320), to: r.in(0.02, 0.07), loose: 0.5, soft: 4 }), r.log(f[0], f[1]), 2.2), s * ((i + r()) / n), r.in(0.3, 1));
    return d;
  },
  // so far up that only the wood of it comes down, and the water between
  above = d => {
    const o = lp(lp(d, 1900), 2600);
    return add(o, gain(o.slice(), 0.6), 0.061, 0.5);
  };

export default {
  moments: {
    // ───── what he says without a word
    knockOnce: { n: 4, lufs: -21, make: ways(0.62, 0.22, [r => [[knuckles(r, 172), 0, 0]], r => [[knuckles(r, 205), 0, 0], [knuckles(r, 214, 0), 0.018, -9]], r => [[knuckles(r, 150, 2), 0, 0], [wood(r, 320, 0.8), 0.03, -12]], r => [[knuckles(r, 190), 0, 0], [rub(r, 0.16, 1300), 0.06, -15]]]) },
    knockTwice: { n: 4, lufs: -21, make: ways(1, 0.22, [r => [[knuckles(r, 176), 0, 0], [knuckles(r, 172), 0.26, -1]], r => [[knuckles(r, 201), 0, -2], [knuckles(r, 196, 2), 0.34, 0]], r => [[knuckles(r, 158), 0, 0], [knuckles(r, 163), 0.21, -4], [rub(r, 0.14, 1200), 0.3, -16]], r => [[knuckles(r, 186), 0, 0], [knuckles(r, 190), 0.42, 0]]]) },
    // a finger on the chart: here. And here
    tapChart: {
      n: 3,
      lufs: -25,
      make: ways(0.8, 0.16, [
        r => [[tick(r, 'wood', 410, 0.6, 1.2), 0, 0], [burst(0.05, r, 2300, 0.8, 0.014, 0.0006), 0, -4], [tick(r, 'wood', 430, 0.6, 1.2), 0.17, -3], [burst(0.05, r, 2500, 0.8, 0.013, 0.0006), 0.17, -6]],
        r => [[rub(r, 0.3, 3000, { rate: 34 }), 0, -8], [tick(r, 'wood', 380, 0.6, 1.3), 0.3, 0], [burst(0.05, r, 2100, 0.8, 0.014, 0.0006), 0.3, -4]],
        r => [0, 0.13, 0.27].flatMap((t, i) => [[tick(r, 'wood', 440 - 20 * i, 0.55, 1.1), t, -i], [burst(0.05, r, 2600, 0.8, 0.012, 0.0006), t, -5 - i]]),
      ]),
    },
    // a boot with lead in its sole, on boards
    heelTap: { n: 3, lufs: -22, make: ways(0.6, 0.2, [r => [[wood(r, 148, 1.6, 1.6), 0, 0], [thump(0.24, 128, 70, 0.1), 0, -2], [tick(r, 'beam', 1700, 0.05), 0, -13]], r => [[wood(r, 162, 1.6, 1.4), 0, 0], [thump(0.24, 134, 74, 0.09), 0, -3], [wood(r, 330, 0.8), 0.04, -9]], r => [[wood(r, 139, 1.7, 1.8), 0, 0], [thump(0.24, 118, 66, 0.11), 0, -2], [creaks(r, 0.24, 300, 70, 110), 0.08, -14]]]) },
    // cloth, held out and taken between somebody's fingers
    sleeve: { n: 3, lufs: -28, make: ways(0.9, 0.1, [r => [[rub(r, 0.4, 1500), 0, 0], [rub(r, 0.3, 2600, { rate: 40 }), 0.42, -4], [tick(r, 'shell', 1500, 0.4), 0.5, -14]], r => [[rub(r, 0.26, 1100), 0, 0], [rub(r, 0.24, 1700), 0.24, -2], [rub(r, 0.3, 3000, { rate: 50 }), 0.5, -7]], r => [[rub(r, 0.55, 1900, { rate: 12 }), 0, 0], [wicker(r, 0.2, 4, [900, 2000]), 0.3, -12]]]) },
    // into the basket with it
    basketIn: { n: 3, lufs: -23, make: ways(1.2, 0.18, [r => [[wicker(r, 0.34, 9), 0, -3], [thump(0.2, 190, 120, 0.07), 0.3, -2], [tick(r, 'beam', 1350, 0.12), 0.3, -8], [hawser(r, 0.5, 60, 140), 0.46, -5]], r => [[tick(r, 'wood', 520, 0.5), 0, 0], [wicker(r, 0.5, 12), 0.02, -1], [hawser(r, 0.42, 50, 120), 0.5, -4]], r => [[rub(r, 0.2, 1400), 0, -6], [wicker(r, 0.24, 6), 0.16, -2], [tick(r, 'beam', 1600, 0.16), 0.24, -5], [tick(r, 'wood', 600, 0.5), 0.26, 0], [wicker(r, 0.4, 7, [500, 1600]), 0.44, -6]]]) },
    // and up it goes: a pull, and a pull, and further off each time
    basketUp: {
      n: 3,
      lufs: -25,
      make: (r, i) => {
        const d = make(3.2),
          gap = [0.62, 0.74, 0.54][i];
        for (let k = 0, t = 0; t < 2.6; k++, t += gap * r.wob(0.08)) {
          const g = 0.8 ** k,
            far = 5200 * 0.74 ** k + 700;
          add(d, lp(blend(0.5, [hawser(r, 0.34, 46, 130), 0, 0], [creaks(r, 0.3, r.in(330, 420), 60, 130), 0.05, -6], [wicker(r, 0.36, 6), 0.08, -8], [wood(r, 300), 0.32, -10]), far), t, g);
        }
        return near(d, r, 0.3, 1.6);
      },
    },
    // ───── what those two have in their hands
    wickDoes: {
      n: 9,
      lufs: -29,
      make: ways(1.5, 0.16, [
        // fingertips along a road that is pricked into the paper
        r => [[rub(r, 0.9, 2900, { rate: 30, q: 0.6 }), 0, 0], [over(r, 0.8, 'wood', 480, 17, 24, { loose: 0.2, soft: 14, ring: 0.4 }), 0.04, -5]],
        // a pin, where something new is
        r => [[rub(r, 0.24, 2300), 0, -6], [tick(r, 'beam', 2900, 0.05), 0.3, -5], [wood(r, 560, 0.5), 0.302, 0], [wood(r, 600, 0.5), 0.46, -4]],
        // four strokes of a nib
        r => [0, 0.2, 0.37, 0.62].flatMap((t, i) => [[bp(slip(0.16, r, { rate: r.in(700, 1200), to: r.in(0.07, 0.13), loose: 0.6, amp: line([0, 0.3], [0.05, 1], [0.13, 0.2]) }), r.in(2600, 3600), 1.2), t, -i], [tick(r, 'shell', 2300, 0.3), t, -13]]),
        // his chair
        r => [[creaks(r, 0.6, 250, 44, 96), 0, 0], [creaks(r, 0.3, 340, 90, 60), 0.62, -6], [rub(r, 0.4, 1300), 0.2, -8]],
        // a cup, with something hot in it
        r => [[tick(r, 'pot', 900, 0.7, 0.6), 0, 0], [wood(r, 330, 0.6), 0.002, -4], [tick(r, 'pot', 1010, 0.7, 0.5), 0.12, -9], [rub(r, 0.3, 1200), 0.2, -10]],
        // a sheet turned over and smoothed
        r => [[rub(r, 0.34, bend([0, 1500], [0.34, 3600]), { rate: 60 }), 0, 0], [thump(0.12, 210, 150, 0.05), 0.36, -6], [rub(r, 0.5, 1900, { rate: 14 }), 0.42, -5]],
        // the tin he keeps the pins in
        r => [[litter(0.7, r, { kind: 'beam', f: [2400, 5600], n: 22, to: 0.5, lean: 1, each: 0.05, ring: 0.03 }), 0, 0], [tick(r, 'plate', 1100, 0.2), 0.56, -3]],
        // he feels for the edge of the table, and finds it
        r => [[wood(r, 420, 0.5, 1.6), 0, 0], [rub(r, 0.4, 1600), 0.05, -5], [wood(r, 390, 0.5, 1.8), 0.44, -5]],
        // a thread, drawn off its reel and bitten through
        r => [[over(r, 0.5, 'wood', 700, 60, 90, { loose: 0.12, soft: 7, ring: 0.5 }), 0, 0], [tick(r, 'shell', 2600, 0.2), 0.62, -2], [rub(r, 0.26, 2600), 0.7, -8]],
      ]),
    },
    corrowDoes: {
      n: 8,
      lufs: -27,
      make: ways(
        1.9,
        0.4,
        [
          // the line runs over the gunwale
          r => [[hawser(r, 0.9, 40, 90), 0, 0], [creaks(r, 0.7, 210, 38, 70), 0.3, -3]],
          // an oar in its rowlock
          r => [[wood(r, 230, 1.2, 1.4), 0, 0], [creaks(r, 0.5, 300, 90, 50), 0.05, -2], [wood(r, 250, 1.2, 1.4), 0.7, -4]],
          // water along the planks
          r => [[gain(bp(noise(1.6, r), t => 620 + 260 * sin(t * 3.9), 1.1), t => hill(t, 1.6, 1.6)), 0, 0], [wood(r, 190, 1.4, 1.8), 0.7, -5]],
          // he shifts his weight, and so does the boat
          r => [[creaks(r, 0.9, 170, 26, 52), 0, 0], [thump(0.4, 120, 66, 0.2), 0.86, -3], [wood(r, 210, 1.2, 1.6), 0.87, -4]],
          // the basket turns on its line
          r => [[wicker(r, 1.1, 15), 0, 0], [hawser(r, 0.8, 70, 50), 0.2, -4]],
          // drops from a wet oar
          r => {
            const d = make(1.4);
            for (const t of [0, 0.19, 0.36, 0.71, 1.02]) bubble(d, t, r.in(420, 980), r.in(0.4, 1), 0.3);
            return [[d, 0, 0], [wood(r, 240, 1.2, 1.4), 1.1, -8]];
          },
          // his heel on a board
          r => [[wood(r, 165, 1.5, 1.8), 0, 0], [wood(r, 172, 1.5, 1.8), 0.33, -3], [creaks(r, 0.5, 260, 60, 84), 0.5, -7]],
          // something is stowed
          r => [[rub(r, 0.5, 900), 0, -5], [wood(r, 280, 1, 1.5), 0.42, 0], [tick(r, 'pot', 620, 0.8, 0.8), 0.6, -4], [hawser(r, 0.4, 110, 60), 0.72, -7]],
        ],
        above,
      ),
    },
    // ───── written on something
    readWood: { n: 3, lufs: -25, make: ways(0.9, 0.12, [r => [[over(r, 0.36, 'wood', 430, 190, 120, { ring: 0.7 }), 0, 0], [rub(r, 0.4, 1500), 0, -4], [wood(r, 260, 1, 1.4), 0.44, -6]], r => [[wood(r, 240, 1.1, 1.5), 0, 0], [rub(r, 0.3, 2100), 0.12, -5], [rub(r, 0.36, 1700), 0.4, -4]], r => [[rub(r, 0.5, 1300, { rate: 12 }), 0, 0], [litter(0.5, r, { kind: 'wood', f: [900, 2600], n: 9, to: 0.4, lean: 1, each: 0.05, ring: 0.5 }), 0.05, -9], [wood(r, 290, 1, 1.3), 0.56, -5]]]) },
    // silt, wiped away with the flat of a hand
    readStone: {
      n: 3,
      lufs: -24,
      make: ways(1.1, 0.12, [
        r => [[rub(r, 0.34, 2300, { rate: 40 }), 0, 0], [rub(r, 0.4, 2900, { rate: 40 }), 0.38, -3], [litter(0.9, r, { kind: 'stone', f: [1800, 6000], n: 26, to: 0.7, lean: 1, each: 0.02 }), 0.1, -11]],
        r => [[rub(r, 0.62, bend([0, 1500], [0.62, 3300]), { rate: 26 }), 0, 0], [thump(0.14, 190, 130, 0.05), 0.02, -8], [litter(0.8, r, { kind: 'stone', f: [1500, 5000], n: 18, to: 0.5, lean: 1, each: 0.02 }), 0.3, -10]],
        // blown clean, and followed with a finger
        r => [[gain(bp(noise(0.4, r), bend([0, 1100], [0.3, 2400]), 0.7), t => hill(t, 0.4, 0.8)), 0, -2], [over(r, 0.42, 'stone', 1500, 260, 180, { ring: 1.2 }), 0.42, 0]],
      ]),
    },
    readSlate: { n: 3, lufs: -26, make: ways(0.9, 0.14, [r => [[tick(r, 'stone', 1250, 2.2, 0.4), 0, 0], [over(r, 0.34, 'stone', 1700, 520, 380, { ring: 2 }), 0.1, -4]], r => [[over(r, 0.3, 'stone', 1500, 360, 560, { ring: 2.2 }), 0, 0], [tick(r, 'stone', 1150, 2.4, 0.4), 0.36, -3], [wood(r, 380, 0.7), 0.362, -5]], r => [[tick(r, 'stone', 1350, 2, 0.4), 0, -2], [tick(r, 'stone', 1180, 2.4, 0.5), 0.09, 0], [rub(r, 0.4, 2600), 0.2, -7]]]) },
    // a cuff over tarnished brass, round and round
    readBrass: {
      n: 3,
      lufs: -26,
      make: ways(1.1, 0.14, [
        r => [0, 0.2, 0.41].flatMap((t, i) => [[rub(r, 0.22, 2400 + 300 * i, { rate: 50 }), t, -i], [over(r, 0.2, 'plate', 760, 420, 640, { ring: 0.9 }), t, -7 - i]]),
        r => [[tick(r, 'plate', 620, 0.9, 0.7), 0, 0], [rub(r, 0.4, 2700, { rate: 44 }), 0.1, -3], [over(r, 0.36, 'plate', 820, 520, 360, { ring: 0.9 }), 0.1, -9]],
        r => [[over(r, 0.7, 'plate', 690, 300, 560, { ring: 1, loose: 0.7 }), 0, -4], [rub(r, 0.7, 2200, { rate: 30 }), 0, 0], [tick(r, 'plate', 700, 0.9, 0.5), 0.76, -6]],
      ]),
    },
    // something small, picked up and turned over
    readThing: { n: 4, lufs: -27, make: ways(0.8, 0.1, [r => [[rub(r, 0.24, 1700), 0, -3], [tick(r, 'shell', 1500, 0.8), 0.2, 0], [tick(r, 'shell', 1900, 0.7), 0.36, -6]], r => [[tick(r, 'wood', 640, 0.6), 0, 0], [rub(r, 0.4, 2100), 0.05, -4], [tick(r, 'beam', 1900, 0.08), 0.42, -8]], r => [[rub(r, 0.3, 1300), 0, 0], [tick(r, 'pot', 1200, 0.6), 0.24, -2], [rub(r, 0.24, 2300), 0.34, -6]], r => [[tick(r, 'beam', 1500, 0.14), 0, -2], [tick(r, 'wood', 480, 0.6), 0.004, 0], [rub(r, 0.5, 1800, { rate: 14 }), 0.08, -4]]]) },
  },
};

// The menus. Their lists hang on a line, and a pearl runs along it to where you are (Layer.hang), so nothing here clicks or beeps: a pearl touches a knot, a peg goes
// into its board, a brass catch goes over, a locker is opened and shut again. What says yes ends in a note of the lantern's chord (D, F sharp, A), what goes back
// is the same thing let go. Who plays them: UI.tick in src/ui/ui.js. They go past the world's water and echo, and they are quiet, for they are heard a thousand times.
import * as D from '../dsp.mjs';
const { gain, noise, bp, lp, burst, thump, strike, slip, line, bend, litter, near, blend } = D;

const m2f = m => 440 * 2 ** ((m - 69) / 12),
  hill = (t, s) => Math.max(0, Math.sin((Math.PI * Math.min(t, s)) / s)),
  ways = (s, list) => (r, i) => near(blend(s, ...list[i % list.length](r)), r, 0.07, 0.5),
  peg = (r, f, ms = 0.9) => strike('wood', f * r.wob(0.04), r, { sec: 0.2, ring: 0.55, ms }),
  pearl = (r, f, long = 0.6) => strike('shell', f * r.wob(0.04), r, { sec: 0.12, ring: long, ms: 0.22 }),
  brass = (r, f, long = 0.05) => strike('beam', f * r.wob(0.04), r, { sec: 0.14, ring: long, ms: 0.2 }),
  light = (r, m, long = 0.3) => strike('glass', m2f(m) * r.wob(0.003), r, { sec: 0.6, ring: long, ms: 0.8, tilt: 0.7 }),
  // something small that runs along a line, from so fast to so fast
  runs = (r, s, a, b) => bp(slip(s, r, { rate: bend([0, a], [s, b]), to: s, loose: 0.3, soft: 5, amp: line([0, 0.3], [s * 0.4, 1], [s, 0]) }), bend([0, a * 2.4], [s, b * 2.4]), 1),
  air = (r, s, a, b, q = 0.8) => gain(bp(noise(s, r), bend([0, a], [s, b]), q), t => hill(t, s) ** 1.6),
  strap = (r, s, a, b, f = 800) => bp(slip(s, r, { rate: bend([0, a], [s, b]), to: s * 0.9, loose: 0.35, soft: 6, amp: line([0, 0.2], [s * 0.4, 1], [s * 0.9, 0]) }), f, 0.9),
  paper = (r, s, f, n) => blend(s, [gain(bp(noise(s, r), f, 0.8), t => hill(t, s) ** 1.2 * (0.6 + 0.4 * Math.sin(t * 90 + 3 * Math.sin(t * 31)))), 0, 0], [litter(s, r, { kind: 'shell', f: [2200, 6800], n, to: s * 0.8, lean: 1, each: 0.02, ring: 0.05 }), 0, -7]);

export default {
  core: {
    // passed over: with the arrow keys, a pad or a mouse
    hover: {
      n: 8,
      anew: true,
      lufs: -34,
      make: ways(0.18, [
        r => [[pearl(r, 2500), 0, 0], [peg(r, 760), 0.001, -1]],
        r => [[runs(r, 0.05, 620, 1050), 0, -9], [pearl(r, 2150), 0.04, 0], [peg(r, 640), 0.041, -2]],
        // it touches twice
        r => [[pearl(r, 2700), 0, 0], [peg(r, 860), 0.001, -1], [pearl(r, 2900), 0.031, -8]],
        // the knot, more than the pearl
        r => [[peg(r, 940, 0.6), 0, 0], [pearl(r, 2300), 0.002, -7]],
        r => [[runs(r, 0.07, 1000, 560), 0, -8], [pearl(r, 3100), 0.058, -1], [peg(r, 700), 0.058, 0]],
        r => [[pearl(r, 1850), 0, 0], [pearl(r, 2780), 0.003, -5], [peg(r, 560, 1.1), 0.003, -3]],
        // the line gives a little
        r => [[thump(0.09, 240, 190, 0.05), 0, -5], [pearl(r, 2400), 0, -2], [peg(r, 680), 0.002, 0]],
        r => [[pearl(r, 2250), 0, -5], [runs(r, 0.04, 800, 800), 0.012, -8], [pearl(r, 2600), 0.048, -1], [peg(r, 820), 0.048, 0]],
      ]),
    },
    // chosen
    ui: {
      n: 8,
      anew: true,
      lufs: -29,
      make: ways(0.42, [
        // a peg goes home
        r => [[peg(r, 610), 0, 0], [thump(0.12, 190, 140, 0.05), 0, -5], [light(r, 74), 0.004, -11]],
        // the pearl first, and then the board
        r => [[pearl(r, 2100), 0, -6], [peg(r, 520), 0.024, 0], [light(r, 81), 0.028, -12]],
        // a catch
        r => [[brass(r, 2300), 0, -4], [peg(r, 700), 0.014, 0], [brass(r, 1700), 0.05, -11], [light(r, 78), 0.052, -12]],
        // knuckles on a locker
        r => [[peg(r, 440, 1.3), 0, 0], [peg(r, 690), 0.034, -3], [light(r, 74), 0.036, -12]],
        // a line comes tight
        r => [[strap(r, 0.07, 240, 520, 900), 0, -6], [peg(r, 570), 0.05, 0], [light(r, 81, 0.24), 0.052, -12]],
        // a heavier one, and the pearl after it
        r => [[peg(r, 350, 1.4), 0, 0], [thump(0.14, 160, 112, 0.07), 0, -4], [pearl(r, 2400), 0.042, -9], [light(r, 86, 0.2), 0.044, -14]],
        r => [[pearl(r, 1700), 0, -4], [pearl(r, 2550), 0.005, -7], [peg(r, 780), 0.011, 0], [light(r, 78), 0.013, -12]],
        // it drops into its place
        r => [[peg(r, 830, 0.5), 0, -7], [peg(r, 560), 0.046, 0], [thump(0.12, 175, 128, 0.05), 0.046, -6], [light(r, 74, 0.36), 0.05, -11]],
      ]),
    },
    // and back again
    uiBack: {
      n: 5,
      lufs: -30,
      make: ways(0.4, [
        // the pearl runs back
        r => [[runs(r, 0.08, 980, 460), 0, -4], [peg(r, 330, 1.6), 0.066, 0]],
        // the peg is drawn out of its hole
        r => [[burst(0.1, r, bend([0, 380], [0.05, 860]), 3, 0.04, 0.012), 0, 0], [peg(r, 470), 0.004, -7], [light(r, 69, 0.24), 0.02, -13]],
        // the catch lets go
        r => [[brass(r, 1650), 0, -5], [peg(r, 400, 1.4), 0.03, 0], [light(r, 66, 0.24), 0.034, -13]],
        // a hand laid flat on wood
        r => [[thump(0.14, 170, 120, 0.06), 0, 0], [lp(burst(0.1, r, 700, 0.6, 0.04, 0.004), 1300), 0, -3]],
        r => [[pearl(r, 1500), 0, -3], [runs(r, 0.06, 700, 380), 0.014, -7], [peg(r, 370, 1.3), 0.064, -1]],
      ]),
    },
    // a lamp lit, and put out: up, and down
    uiOn: {
      n: 4,
      lufs: -29,
      make: ways(0.5, [
        r => [[brass(r, 1450), 0, -3], [brass(r, 2500), 0.056, 0], [light(r, 81, 0.4), 0.06, -8]],
        r => [[peg(r, 480), 0, -1], [brass(r, 2700), 0.07, 0], [light(r, 86, 0.34), 0.074, -9]],
        r => [[runs(r, 0.06, 420, 980), 0, -6], [brass(r, 2250), 0.054, 0], [peg(r, 640), 0.055, -4], [light(r, 78, 0.4), 0.06, -8]],
        r => [[brass(r, 1700), 0, 0], [brass(r, 2100), 0.03, -4], [brass(r, 2600), 0.062, -1], [light(r, 81, 0.4), 0.064, -9]],
      ]),
    },
    uiOff: {
      n: 4,
      lufs: -30,
      make: ways(0.34, [
        r => [[brass(r, 2450), 0, -2], [brass(r, 1300), 0.056, 0], [peg(r, 390, 1.3), 0.058, -2]],
        r => [[brass(r, 2700), 0, 0], [peg(r, 420, 1.2), 0.07, 0]],
        r => [[runs(r, 0.06, 980, 420), 0, -6], [brass(r, 1400), 0.056, 0], [thump(0.12, 170, 118, 0.05), 0.056, -4]],
        // the wick, pinched out
        r => [[brass(r, 1900), 0, -2], [gain(bp(noise(0.2, r), bend([0, 4200], [0.18, 2100]), 1), t => Math.min(1, t / 0.02) * Math.exp(-t * 26)), 0.03, -7], [peg(r, 460), 0.05, 0]],
      ]),
    },
    // a pawl over one tooth: how far a slider is pulled along can be heard in how high it is
    uiNotch: {
      n: 6,
      lufs: -34,
      make: ways(0.12, [
        r => [[brass(r, 2150, 0.03), 0, 0], [peg(r, 1000, 0.5), 0, -4]],
        r => [[brass(r, 1900, 0.03), 0, 0], [brass(r, 2600, 0.02), 0.011, -6]],
        r => [[peg(r, 1150, 0.4), 0, 0], [brass(r, 2300, 0.03), 0.004, -5]],
        r => [[brass(r, 2400, 0.024), 0, -2], [peg(r, 880, 0.6), 0.009, 0]],
        r => [[brass(r, 2050, 0.034), 0, 0], [thump(0.06, 260, 200, 0.03), 0, -6]],
        r => [[pearl(r, 1950, 0.4), 0, -3], [brass(r, 2250, 0.026), 0.006, 0]],
      ]),
    },
    // a locker is opened: what holds it, its lid, and the air that comes out
    uiOpen: {
      n: 5,
      lufs: -30,
      make: ways(0.7, [
        r => [[brass(r, 1800), 0, -8], [strap(r, 0.24, 70, 170, 760), 0.03, -2], [peg(r, 210, 2.2), 0.05, 0], [air(r, 0.4, 520, 1100), 0.06, -9]],
        // canvas, drawn aside
        r => [[air(r, 0.34, 900, 2600, 0.6), 0, 0], [strap(r, 0.2, 120, 90, 620), 0.02, -8], [peg(r, 250, 2), 0.26, -3]],
        // a bolt first
        r => [[strap(r, 0.12, 360, 200, 1500), 0, -7], [brass(r, 1250, 0.08), 0.1, -3], [peg(r, 190, 2.4), 0.13, 0], [air(r, 0.4, 440, 900), 0.14, -9]],
        // and things move in it
        r => [[peg(r, 230, 2), 0, 0], [air(r, 0.36, 560, 1200), 0.02, -9], [litter(0.5, r, { kind: 'glass', f: [1500, 3600], n: 5, to: 0.34, lean: 1, each: 0.09, ring: 0.2 }), 0.06, -13]],
        r => [[strap(r, 0.3, 55, 120, 520), 0, 0], [peg(r, 280, 1.8), 0.03, -5], [air(r, 0.44, 480, 1300), 0.05, -8], [brass(r, 1500), 0.31, -12]],
      ]),
    },
    uiShut: {
      n: 5,
      lufs: -30,
      make: ways(0.5, [
        r => [[air(r, 0.13, 1100, 480), 0, -8], [peg(r, 185, 2.2), 0.09, 0], [brass(r, 1900), 0.14, -8]],
        r => [[air(r, 0.2, 2400, 850, 0.6), 0, -3], [peg(r, 240, 2), 0.15, 0]],
        r => [[peg(r, 205, 2.4), 0.06, 0], [strap(r, 0.1, 220, 380, 1500), 0.12, -9], [brass(r, 1150, 0.08), 0.2, -5]],
        r => [[air(r, 0.12, 900, 420), 0, -9], [peg(r, 225, 2), 0.08, 0], [peg(r, 235, 1.8), 0.15, -8], [litter(0.24, r, { kind: 'glass', f: [1500, 3400], n: 3, to: 0.12, each: 0.06, ring: 0.16 }), 0.09, -15]],
        r => [[strap(r, 0.16, 150, 70, 560), 0, -5], [peg(r, 170, 2.6), 0.12, 0], [thump(0.16, 120, 84, 0.09), 0.12, -4]],
      ]),
    },
    // the book is closed, the chart rolled up
    fold: {
      n: 4,
      lufs: -29,
      make: ways(0.6, [
        // both halves of it, and the leather
        r => [[paper(r, 0.16, 2600, 18), 0, -4], [thump(0.16, 175, 110, 0.07), 0.13, 0], [burst(0.12, r, 1100, 0.7, 0.05, 0.002), 0.13, -3], [air(r, 0.16, 700, 380), 0.13, -8]],
        r => [[paper(r, 0.34, bend([0, 1700], [0.34, 3400]), 40), 0, 0], [burst(0.1, r, 900, 0.8, 0.04, 0.003), 0.32, -4]],
        r => [[paper(r, 0.1, 3000, 10), 0, -6], [paper(r, 0.12, 2400, 14), 0.1, -3], [thump(0.14, 200, 130, 0.06), 0.2, 0], [strap(r, 0.12, 180, 110, 700), 0.21, -6]],
        r => [[air(r, 0.2, 1500, 600), 0, -5], [thump(0.18, 150, 96, 0.08), 0.16, 0], [paper(r, 0.12, 2000, 12), 0.15, -5]],
      ]),
    },
    // no
    deny: {
      n: 4,
      anew: true,
      lufs: -28,
      make: ways(0.4, [
        // the catch does not move
        r => [[brass(r, 900, 0.1), 0, -2], [peg(r, 260, 1.6), 0.002, 0], [brass(r, 860, 0.1), 0.1, -4], [peg(r, 240, 1.6), 0.102, -2]],
        // shut, from the other side
        r => [[thump(0.2, 150, 96, 0.08), 0, -3], [peg(r, 330, 1.6), 0, 0], [peg(r, 720), 0, -8], [thump(0.2, 142, 92, 0.08), 0.12, -5], [peg(r, 310, 1.6), 0.12, -2]],
        // it is pulled at, and falls back
        r => [[strap(r, 0.1, 130, 90, 640), 0, -3], [peg(r, 290, 1.6), 0.1, 0], [peg(r, 250, 1.8), 0.17, -5]],
        r => [[peg(r, 330, 1.4), 0, 0], [peg(r, 270, 1.6), 0.085, 0], [runs(r, 0.06, 420, 300), 0.1, -9]],
      ]),
    },
    // something is written on the screen while he plays (UI.showNote): a tag comes down the line to him. It must be possible to go on fighting past it
    note: {
      n: 6,
      lufs: -31,
      make: ways(0.8, [
        // it runs down to him, and turns over once
        r => [[runs(r, 0.17, 460, 1150), 0, -5], [pearl(r, 2050), 0.15, -1], [paper(r, 0.12, 2900, 9), 0.17, -5], [light(r, 78, 0.5), 0.155, -4]],
        // paper first
        r => [[paper(r, 0.2, bend([0, 1900], [0.2, 3300]), 16), 0, -2], [pearl(r, 2380), 0.17, 0], [light(r, 81, 0.5), 0.175, -5]],
        // it knocks twice, as somebody would who has something to say
        r => [[peg(r, 720), 0, -1], [peg(r, 760), 0.12, 0], [pearl(r, 2250), 0.121, -5], [light(r, 74, 0.5), 0.125, -5], [paper(r, 0.1, 2600, 6), 0.16, -9]],
        // two lights, the second above the first
        r => [[runs(r, 0.09, 700, 1000), 0, -9], [light(r, 74, 0.4), 0.07, -2], [light(r, 81, 0.5), 0.19, -3], [pearl(r, 2600), 0.071, -4]],
        // a brass clip on the line
        r => [[brass(r, 2050, 0.06), 0, -3], [runs(r, 0.12, 900, 520), 0.02, -8], [brass(r, 1600, 0.06), 0.14, -4], [light(r, 78, 0.5), 0.145, -3], [paper(r, 0.09, 3100, 5), 0.15, -9]],
        // it slides, and swings to rest
        r => [[runs(r, 0.24, 1250, 380), 0, -3], [pearl(r, 1900), 0.23, -2], [pearl(r, 2850), 0.31, -8], [light(r, 81, 0.44), 0.235, -5], [peg(r, 640), 0.232, -4]],
      ]),
    },
    // what he has done so far is made fast (UI.keptNow): the line is drawn tight round its cleat, once, and holds
    save: {
      n: 5,
      anew: true,
      lufs: -32,
      make: ways(1.1, [
        r => [[strap(r, 0.34, 60, 210, 720), 0, 0], [peg(r, 300, 1.6), 0.33, 0], [light(r, 62, 0.8), 0.335, -6]],
        // round it, and once more round it
        r => [[strap(r, 0.2, 90, 160, 840), 0, -3], [strap(r, 0.24, 110, 230, 760), 0.24, -1], [peg(r, 260, 1.8), 0.47, 0], [light(r, 66, 0.8), 0.475, -7]],
        // the end of it is laid down
        r => [[strap(r, 0.3, 80, 260, 680), 0, -1], [thump(0.16, 150, 104, 0.08), 0.29, -1], [peg(r, 390, 1.4), 0.3, -4], [air(r, 0.24, 900, 420), 0.42, -12], [light(r, 62, 0.7), 0.31, -7]],
        // a pawl holds what has been drawn in
        r => [[strap(r, 0.4, 50, 120, 620), 0, -3], [brass(r, 1350, 0.05), 0.12, -9], [brass(r, 1380, 0.05), 0.25, -7], [brass(r, 1240, 0.08), 0.4, -2], [peg(r, 280, 1.7), 0.402, 0], [light(r, 69, 0.7), 0.41, -8]],
        r => [[runs(r, 0.16, 760, 340), 0, -6], [strap(r, 0.22, 120, 270, 900), 0.12, -1], [peg(r, 330, 1.5), 0.34, 0], [pearl(r, 1500), 0.345, -9], [light(r, 66, 0.8), 0.35, -6]],
      ]),
    },
  },
};

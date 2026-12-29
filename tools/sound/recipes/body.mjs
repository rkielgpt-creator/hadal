// What a body does and what is done to it, other than by the blade: his coat, his shoulder, blows that shake him. And things so small and so often heard (drops,
// little cuts, bubbles) that two of them must never be the same. In every list here a line is another way for it to happen, not another number.
import * as D from '../dsp.mjs';
const { make, add, gain, noise, bp, lp, hp, burst, thump, strike, modes, ring, litter, bubble, bubbles, whoosh, slip, line, bend, wander, near, sat, blend } = D;

const { sin, exp, pow, max, min, PI } = Math,
  // one of a list of ways; each gives the parts of it (what, when, how loud beside the others in dB)
  ways = (s, list, then) => (r, i) => {
    const d = blend(s, ...list[i % list.length](r));
    return then ? then(d, r) : d;
  },
  // cloth: f where it sounds, slaps when it folds
  fold = (r, f, t = 0.05, q = 0.8) => burst(t * 2.4, r, f, q, t, 0.002),
  brush = (s, r, f, o = {}) => {
    const w = wander(r, o.rate || 19);
    return gain(bp(noise(s, r, o.colour), f, o.q || 0.6), t => pow(max(0, sin((PI * min(t, s)) / s)), o.sharp || 1.3) * max(0, 0.55 + 0.5 * w(t)));
  },
  // so many flaps, each `gap` later and softer than the last
  flutter = (s, r, f, n, gap, k = 0.82) => {
    const d = make(s);
    for (let i = 0; i < n; i++) add(d, burst(0.07, r, f * r.wob(0.25), 0.9, 0.026, 0.0015), i * gap * r.wob(0.14), pow(k, i));
    return d;
  },
  leather = (s, r, from, to, f = 900) => bp(slip(s, r, { rate: bend([0, from], [s * 0.8, to]), to: s * 0.85, loose: 0.35, soft: 6, amp: line([0, 0.3], [s * 0.3, 1], [s * 0.85, 0]) }), f, 0.9),
  plates = (s, r, f, n, to) => litter(s, r, { kind: 'plate', f, n, to, lean: 1.5, each: 0.14, ring: 0.3 }),
  // threads that give one by one
  threads = (s, r, n, to, f = [1500, 4200], lean = 1) => {
    const d = make(s);
    for (let i = 0; i < n; i++) add(d, burst(0.03, r, r.log(...f), 1.3, r.in(0.005, 0.014), 0.0003), to * pow((i + r()) / n, lean), r.in(0.35, 1));
    return d;
  },
  // a tone that bends, and dies in `t60`
  note = (s, f, t60) => {
    const d = make(s + 0.04);
    let p = 0;
    for (let i = 0; i < d.length; i++) {
      const t = i / D.SR;
      p += (2 * PI * f(t)) / D.SR;
      d[i] = (sin(p) + 0.22 * sin(2 * p)) * exp((-6.908 * t) / t60) * min(1, t / 0.002);
    }
    return d;
  },
  rip = (s, r, from, to, f, loose = 0.6) => bp(slip(s, r, { rate: bend([0, from], [s * 0.75, to]), to: s * 0.92, loose, soft: 4 }), f, 0.6);

// a drop: what it falls on, and the bubble it shuts in
const drops = (list, k = 0.16) => (r, i) => {
    const d = make(0.4);
    for (const [what, t, a, b, c] of list[i % list.length](r))
      if (what === 'in') bubble(d, t, a * r.wob(0.05), b, c);
      else if (what === 'on') add(d, burst(0.07, r, a, 1.1, b, 0.0004), t, c === undefined ? 1 : c);
      else add(d, strike(what, a * r.wob(0.05), r, { sec: 0.32, ring: b, ms: 0.6 }), t, c === undefined ? 1 : c);
    return near(d, r, k, 1.2);
  },
  DROPS = [
    () => [['on', 0, 3300, 0.012], ['in', 0.003, 1480, 0.25, 0.1]],
    () => [['on', 0, 1700, 0.014, 0.5], ['in', 0.006, 640, 0.9, 0.5]],
    () => [['on', 0, 900, 0.03, 0.5], ['in', 0.012, 330, 0.9, 0.7], ['in', 0.075, 870, 0.4, 0.3]],
    () => [['wood', 0, 520, 0.9], ['on', 0, 2400, 0.012, 0.6]],
    () => [['on', 0, 2100, 0.02], ['in', 0.004, 980, 0.7, 0.15], ['on', 0.085, 2700, 0.014, 0.6], ['in', 0.089, 1240, 0.45, 0.15]],
    () => [['plate', 0, 1150, 0.2], ['on', 0, 4200, 0.01, 0.7]],
    () => [['on', 0, 620, 0.045], ['in', 0.01, 410, 0.3, 0.05]],
    () => [['on', 0, 2600, 0.016, 0.7], ['in', 0.005, 1130, 0.6, 1.1], ['in', 0.034, 1790, 0.35, 0.4]],
    () => [['on', 0, 1300, 0.024], ['in', 0.008, 540, 0.7, 0.2], ['in', 0.05, 1500, 0.2, 0.2]],
    () => [['pot', 0, 760, 0.5], ['on', 0, 3000, 0.012, 0.5], ['in', 0.01, 1650, 0.2, 0.1]],
    // three that fall as one
    () => [['on', 0, 2900, 0.012, 0.8], ['in', 0.004, 1350, 0.4, 0.2], ['on', 0.031, 3600, 0.01, 0.5], ['on', 0.052, 2300, 0.014, 0.7], ['in', 0.056, 790, 0.6, 0.3]],
    // on a stone that is only damp
    () => [['stone', 0, 980, 1], ['on', 0, 5200, 0.018, 0.9]],
    // a string of it, that gives out
    () => [['in', 0, 700, 0.7, 0.05], ['in', 0.045, 930, 0.55, 0.1], ['in', 0.084, 1250, 0.4, 0.15], ['in', 0.117, 1640, 0.28, 0.2]],
    // heavy, and the splash of it comes down afterwards
    () => [['on', 0, 740, 0.06, 0.9], ['in', 0.02, 260, 1, 0.35], ['on', 0.13, 3900, 0.012, 0.35], ['on', 0.162, 3100, 0.01, 0.25]],
  ],
  // into standing water, always
  POOL = [
    () => [['on', 0, 3000, 0.008, 0.25], ['in', 0.012, 820, 1, 0.25], ['in', 0.07, 1310, 0.3, 0.3]],
    () => [['on', 0, 2300, 0.012, 0.3], ['in', 0.02, 430, 1, 0.7]],
    () => [['in', 0, 1180, 0.9, 0.12], ['in', 0.11, 1190, 0.45, 0.12], ['in', 0.19, 1210, 0.2, 0.12]],
    () => [['on', 0, 1500, 0.02, 0.5], ['in', 0.016, 610, 0.8, 1.3], ['in', 0.09, 2050, 0.25, 0.5]],
    // it takes air down with it
    () => [['in', 0, 350, 0.9, 0.2], ['in', 0.05, 560, 0.6, 0.4], ['in', 0.082, 900, 0.5, 0.6], ['in', 0.103, 1420, 0.35, 0.9]],
    () => [['on', 0, 3700, 0.01, 0.6], ['in', 0.006, 1720, 0.6, 0.1]],
    () => [['on', 0, 1000, 0.035, 0.6], ['in', 0.03, 290, 1, 0.45], ['on', 0.15, 3300, 0.01, 0.3], ['in', 0.157, 1500, 0.35, 0.2]],
    () => [['in', 0, 960, 0.6, 0.05], ['in', 0.03, 740, 0.8, 0.05], ['in', 0.075, 520, 0.9, 0.05]],
  ];

export default {
  core: {
    // ───── his coat, when he throws himself aside
    clothSnap: {
      n: 8,
      anew: true,
      lufs: -26,
      make: ways(0.42, [
        // it cracks
        r => [[brush(0.12, r, 900), 0, -8], [fold(r, 2100, 0.03), 0.07, 0]],
        // it slaps, and slaps back
        r => [[brush(0.16, r, 700), 0, -7], [fold(r, 1300, 0.05), 0.06, 0], [fold(r, 2300, 0.03), 0.17, -4]],
        // the tail of it goes like a flag
        r => [[flutter(0.36, r, 1700, 8, 0.036), 0.02, 0], [brush(0.3, r, 3200, { q: 0.9 }), 0, -9]],
        // wet: it claps against him
        r => [[fold(r, 620, 0.08, 0.6), 0.05, 0], [burst(0.2, r, 2600, 0.7, 0.05, 0.004), 0.055, -7], [bubbles(0.3, r, { n: 7, f: [700, 2400], to: 0.22 }), 0.08, -13]],
        // most of all the leather over it
        r => [[leather(0.24, r, 90, 260), 0, 0], [fold(r, 1000, 0.04), 0.1, -3]],
        // the hem, drawn over something
        r => [[brush(0.34, r, 2600, { q: 0.7, rate: 34, sharp: 0.9 }), 0, 0], [fold(r, 1100, 0.05), 0.2, -7]],
        // a buckle swings round
        r => [[fold(r, 1500, 0.045), 0.04, 0], [plates(0.3, r, [2300, 4100], 3, 0.16), 0.08, -8]],
        // heavily, all of it at once
        r => [[brush(0.26, r, 340, { colour: 'pink', q: 0.7 }), 0, 0], [fold(r, 800, 0.07), 0.1, -4]],
      ]),
    },
    // ───── he throws his weight at somebody
    shove: {
      n: 7,
      anew: true,
      lufs: -14,
      make: ways(
        0.46,
        [
          r => [[thump(0.35, 175, 74, 0.17), 0, 0], [burst(0.2, r, 620, 0.5, 0.09, 0.003), 0, -4]],
          // with the breastplate
          r => [[strike('plate', r.in(330, 420), r, { sec: 0.4, ring: 0.42, ms: 1.1 }), 0, -3], [thump(0.25, 205, 96, 0.1), 0, 0], [burst(0.1, r, 1500, 0.6, 0.03, 0.001), 0, -8]],
          // the shoulder, and then the hip
          r => [[thump(0.3, 190, 92, 0.11), 0, -2], [thump(0.35, 150, 62, 0.18), 0.062, 0], [fold(r, 760, 0.07, 0.6), 0.058, -5]],
          // both hands, flat
          r => [[burst(0.16, r, 1050, 0.7, 0.045, 0.0008), 0, 0], [burst(0.16, r, 880, 0.7, 0.05, 0.0008), 0.017, -2], [thump(0.2, 230, 125, 0.08), 0.004, -2]],
          // the helm, lowered
          r => [[strike('pot', r.in(255, 310), r, { sec: 0.4, ring: 1, ms: 1.4 }), 0, -1], [thump(0.35, 165, 70, 0.16), 0.002, 0], [plates(0.4, r, [1500, 3200], 4, 0.25), 0.03, -14]],
          // and every strap on him takes the strain
          r => [[thump(0.3, 160, 70, 0.15), 0, 0], [leather(0.3, r, 260, 70, 760), 0.02, -4], [fold(r, 520, 0.08, 0.6), 0, -4]],
          // it goes on pushing
          r => [[thump(0.2, 180, 84, 0.1), 0, -2], [gain(lp(noise(0.34, r, 'brown'), 420), line([0, 0], [0.04, 1], [0.16, 0.8], [0.33, 0])), 0.01, 0], [brush(0.3, r, 1900, { rate: 40 }), 0.05, -10]],
        ],
        d => sat(D.norm(d, 0.9), 1.3),
      ),
    },
    // ───── a blow that shakes all of him
    hurtBig: {
      n: 4,
      from: 3,
      lufs: -9,
      make: ways(
        1.1,
        [
          r => [[thump(0.9, 140, 40, 0.42, 0.04), 0, 0], [strike('plate', r.in(230, 330), r, { sec: 1, ring: 1, ms: 1 }), 0, -9], [burst(0.2, r, 700, 0.5, 0.09, 0.001), 0, -5], [plates(0.95, r, [800, 2600], 12, 0.6), 0.06, -17]],
          // the helm rings, and his ears with it
          r => [[strike('bell', r.in(196, 220), r, { sec: 1.05, ring: 0.12, ms: 1.6, tilt: 0.7 }), 0, -3], [thump(0.5, 170, 62, 0.22), 0, 0], [burst(0.1, r, 2300, 0.6, 0.03, 0.0006), 0, -7], [ring(burst(1, r, 2900, 2, 0.02), [[2890, 0.5, 1.1], [2897, 0.4, 0.9]]), 0.02, -19]],
          // the wind is knocked out of him
          r => [[thump(0.7, 120, 44, 0.3, 0.05), 0, 0], [gain(bp(noise(0.7, r, 'pink'), bend([0, 900], [0.3, 260]), 0.8), line([0, 0], [0.03, 1], [0.12, 0.6], [0.6, 0])), 0.02, -5], [fold(r, 460, 0.1, 0.5), 0, -4], [leather(0.5, r, 220, 60, 700), 0.12, -13]],
          // twice: the blow, and what it threw him against
          r => [[thump(0.5, 160, 58, 0.2), 0, -1], [burst(0.15, r, 900, 0.5, 0.06, 0.001), 0, -5], [thump(0.8, 118, 38, 0.36, 0.05), 0.135, 0], [strike('stone', r.in(180, 240), r, { sec: 0.5, ring: 2.4, ms: 1.4 }), 0.135, -8], [plates(0.8, r, [600, 2100], 9, 0.5), 0.14, -13]],
        ],
        d => sat(D.norm(d, 0.95), 1.6),
      ),
    },
    // ───── a blade in cloth
    hitCloth: {
      n: 8,
      anew: true,
      lufs: -16,
      make: ways(0.42, [
        // wool, and somebody in it
        r => [[thump(0.25, 200, 104, 0.1), 0, 0], [fold(r, 560, 0.1, 0.6), 0, 0]],
        // the folds fall shut one after the other
        r => [[thump(0.25, 172, 88, 0.13), 0, -1], [fold(r, 400, 0.14, 0.5), 0, 0], [flutter(0.3, r, 1050, 4, 0.052, 0.75), 0.045, -5]],
        // it was stretched
        r => [[burst(0.2, r, 1050, 1.1, 0.045, 0.001), 0, 0], [thump(0.2, 236, 128, 0.075), 0, -2], [flutter(0.2, r, 1900, 4, 0.044, 0.7), 0.06, -6]],
        // sodden
        r => [[fold(r, 330, 0.12, 0.7), 0, 0], [bubbles(0.34, r, { n: 16, f: [420, 2100], to: 0.24, lean: 1.5 }), 0.01, -6], [burst(0.12, r, 2700, 0.7, 0.03, 0.002), 0, -9]],
        // over ribs
        r => [[strike('shell', r.in(430, 560), r, { sec: 0.25, ring: 1, ms: 0.9 }), 0, -2], [fold(r, 760, 0.07, 0.6), 0, 0], [thump(0.2, 210, 112, 0.09), 0, -2]],
        // stuffed with something that is not wool
        r => [[gain(lp(noise(0.3, r, 'brown'), 520), t => min(1, t / 0.003) * exp(-t * 20)), 0, 0], [litter(0.36, r, { kind: 'stone', f: [1900, 5200], n: 30, to: 0.2, lean: 1.4, each: 0.02 }), 0.004, -7]],
        // caught in it, and drawn on
        r => [[fold(r, 640, 0.07, 0.6), 0, -1], [thump(0.2, 190, 100, 0.09), 0, -2], [rip(0.26, r, 300, 820, 1700), 0.02, -3]],
        // it gives without a sound, and then does not
        r => [[brush(0.09, r, 1300), 0, -9], [thump(0.25, 150, 80, 0.12), 0.034, 0], [fold(r, 470, 0.09, 0.6), 0.034, -1], [threads(0.2, r, 5, 0.14), 0.05, -8]],
      ]),
    },
    cutCloth: {
      n: 6,
      from: 3,
      lufs: -20,
      make: ways(0.44, [
        // all along the weave
        r => [[rip(0.32, r, 420, 1300, 2300), 0, 0], [burst(0.24, r, 1500, 0.6, 0.12, 0.002), 0, -5]],
        // a snick, and it hangs open
        r => [[burst(0.05, r, 4800, 0.8, 0.02, 0.0004), 0, 0], [rip(0.08, r, 1500, 2200, 3000), 0.004, -3], [fold(r, 900, 0.05), 0.09, -8]],
        // from one seam to the next
        r => [[rip(0.1, r, 500, 900, 1700), 0, 0], [rip(0.08, r, 600, 1200, 2100), 0.125, -2], [rip(0.11, r, 700, 1700, 2600), 0.225, -4], [threads(0.4, r, 6, 0.34), 0, -10]],
        // wet, it is slower
        r => [[rip(0.34, r, 520, 190, 1100, 0.7), 0, 0], [bubbles(0.36, r, { n: 12, f: [500, 2200], to: 0.3 }), 0, -8], [thump(0.15, 180, 110, 0.07), 0, -7]],
        // thread by thread
        r => [[threads(0.42, r, 17, 0.3, [1200, 3800], 0.7), 0, 0], [brush(0.3, r, 2000, { q: 0.7 }), 0, -8]],
        // coarse stuff: sacking
        r => [[rip(0.24, r, 160, 420, 900, 0.4), 0, 0], [litter(0.4, r, { kind: 'stone', f: [2200, 5600], n: 22, to: 0.3, lean: 1.1, each: 0.015 }), 0.02, -8]],
      ]),
    },
    // only the skin of it
    nick: {
      n: 7,
      lufs: -21,
      make: ways(0.26, [
        r => [[burst(0.2, r, bend([0, 5600], [0.07, 2100]), 1, 0.06, 0.003), 0, 0], [rip(0.06, r, 1100, 1300, 2600), 0, -7]],
        // a tick, and nothing after it
        r => [[burst(0.04, r, 6900, 0.8, 0.012, 0.0002), 0, 0], [strike('shell', r.in(1700, 2300), r, { sec: 0.08, ring: 0.4, ms: 0.25 }), 0, -4]],
        // it skips, and touches again
        r => [[burst(0.08, r, 4300, 1.1, 0.025, 0.001), 0, 0], [burst(0.12, r, bend([0, 3600], [0.06, 1900]), 1, 0.04, 0.002), 0.058, -2]],
        // drawn along slowly
        r => [[bp(slip(0.2, r, { rate: 700, to: 0.17, loose: 0.5, amp: line([0, 0.2], [0.08, 1], [0.17, 0]) }), 2100, 1), 0, 0], [brush(0.18, r, 5200, { q: 0.9, rate: 50 }), 0, -7]],
        // with something wet in it
        r => [[burst(0.1, r, 1700, 0.9, 0.035, 0.002), 0, 0], [bubbles(0.2, r, { n: 5, f: [900, 2600], to: 0.12 }), 0.014, -5]],
        // the edge turns on something hard
        r => [[burst(0.05, r, 3100, 0.7, 0.018, 0.0003), 0, -1], [strike('beam', r.in(2700, 3600), r, { sec: 0.2, ring: 0.09, ms: 0.2 }), 0, -5], [burst(0.09, r, 5600, 1, 0.035, 0.002), 0.01, -3]],
        // a thread of it comes away
        r => [[rip(0.09, r, 1900, 900, 3400), 0, 0], [threads(0.2, r, 3, 0.14, [2400, 5200]), 0.07, -4]],
      ]),
    },
    // ───── drops
    drip: { n: 14, anew: true, lufs: -30, make: drops(DROPS) },
    dripWet: { n: 8, anew: true, lufs: -30, make: drops(POOL, 0.24) },
  },
  foe_abbess: {
    // ───── a pearl is let go: a note of glass that falls, and air behind it
    pearlShot: {
      n: 7,
      anew: true,
      lufs: -18,
      make: ways(0.42, [
        r => [[note(0.32, bend([0, 1650], [0.2, 560]), 0.24), 0, 0], [whoosh(0.3, r, { at: 0.25, f: [800, 2800], q: 1.3, sharp: 2 }), 0, -5], [strike('glass', 1900 * r.wob(0.1), r, { sec: 0.3, ring: 0.3 }), 0, -12]],
        // it slips out from between two fingers
        r => [[note(0.24, bend([0, 640], [0.07, 2050], [0.2, 1250]), 0.2), 0, 0], [burst(0.08, r, 3900, 1, 0.03, 0.001), 0.06, -8]],
        // and trembles
        r => [[gain(note(0.36, bend([0, 1350], [0.3, 760]), 0.32), t => 0.45 + 0.55 * sin(6.283 * 31 * t) ** 2), 0, 0], [whoosh(0.36, r, { at: 0.4, f: [600, 1900], q: 1.2, sharp: 1.6 }), 0, -7]],
        // out of a mouthful of water
        r => [[drops([() => [['in', 0, 520, 0.8, 0.5], ['in', 0.03, 760, 0.8, 0.6], ['in', 0.055, 1150, 0.7, 0.8], ['in', 0.075, 1700, 0.6, 1]]], 0)(r, 0), 0, 0], [whoosh(0.26, r, { at: 0.5, f: [500, 2300], q: 1, sharp: 2 }), 0.05, -5]],
        // more breath than note
        r => [[whoosh(0.32, r, { at: 0.2, f: [1500, 4300], q: 1.6, sharp: 1.7, edge: 0.3 }), 0, 0], [strike('glass', 2600 * r.wob(0.08), r, { sec: 0.35, ring: 0.4, ms: 0.5 }), 0, -7]],
        // a large one
        r => [[note(0.4, bend([0, 760], [0.05, 540], [0.32, 230]), 0.34), 0, 0], [burst(0.2, r, 900, 0.8, 0.07, 0.004), 0, -7], [strike('glass', 1180 * r.wob(0.06), r, { sec: 0.4, ring: 0.5 }), 0.004, -10]],
        // two of them touch
        r => [[strike('glass', 2150 * r.wob(0.06), r, { sec: 0.3, ring: 0.16, ms: 0.3 }), 0, -2], [strike('glass', 2540 * r.wob(0.06), r, { sec: 0.3, ring: 0.2, ms: 0.3 }), 0.034, -4], [note(0.28, bend([0, 1900], [0.24, 830]), 0.22), 0.03, 0]],
      ]),
    },
    // and bursts
    pop: {
      n: 8,
      anew: true,
      lufs: -19,
      make: ways(0.4, [
        r => [[drops([() => [['on', 0, 4300, 0.016, 0.6], ['in', 0.002, 500, 1, 2]]], 0)(r, 0), 0, 0], [strike('glass', 2093 * r.wob(0.1), r, { sec: 0.35, ring: 0.35 }), 0.008, -10]],
        // with a crack
        r => [[burst(0.05, r, 5200, 0.7, 0.014, 0.0002), 0, 0], [litter(0.3, r, { kind: 'glass', f: [2400, 6400], n: 7, to: 0.2, each: 0.1, ring: 0.2 }), 0.006, -7], [note(0.06, bend([0, 900], [0.05, 420]), 0.05), 0, -4]],
        // twice
        r => [[drops([() => [['in', 0, 620, 0.9, 1.4], ['on', 0.062, 3600, 0.014, 0.5], ['in', 0.064, 930, 0.8, 1.6]]], 0)(r, 0), 0, 0]],
        // like a cork
        r => [[note(0.09, bend([0, 260], [0.03, 620], [0.08, 820]), 0.07), 0, 0], [burst(0.12, r, 1500, 0.7, 0.045, 0.001), 0.004, -5]],
        // it had only been skin
        r => [[burst(0.16, r, 2400, 0.7, 0.06, 0.001), 0, 0], [bubbles(0.3, r, { n: 12, f: [900, 3400], to: 0.2, lean: 1.4 }), 0.006, -4]],
        // it sinks into itself
        r => [[note(0.26, bend([0, 980], [0.2, 240]), 0.2), 0, 0], [bubbles(0.34, r, { n: 6, f: [320, 900], to: 0.24 }), 0.03, -6]],
        // a note stays behind
        r => [[strike('glass', 1568 * r.wob(0.004), r, { sec: 0.4, ring: 0.7, ms: 0.6 }), 0, -3], [drops([() => [['on', 0, 5000, 0.012, 0.6], ['in', 0.002, 760, 0.9, 1.2]]], 0)(r, 0), 0, 0]],
        // and it was full
        r => [[burst(0.1, r, 1100, 0.7, 0.035, 0.0006), 0, -2], [drops([() => [['in', 0.02, 700, 0.8, 0.3], ['in', 0.07, 1250, 0.5, 0.3], ['in', 0.12, 1700, 0.35, 0.4], ['on', 0.16, 3300, 0.01, 0.3]]], 0)(r, 0), 0, 0]],
      ]),
    },
  },
};

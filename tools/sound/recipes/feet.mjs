// Feet, and hands that are walked on. They are heard more often than anything else in the game, and one recipe with other numbers in it makes takes that an ear
// counts as the same step. So each take here is another way of coming down: over the heel, flat, on the ball, with the toe dragging, on something that was not
// lying firm, turned on the spot. A ground, or a creature's foot, says how each part of that sounds; WAYS puts them together. The first contact is always at the
// very start, where the game sees the foot touch. Takes 1 to 4 of wet ground, moss, slag and reef are older, 5 to 9 of the last two are in again.mjs.
import * as D from '../dsp.mjs';
const { make, add, gain, noise, bp, lp, burst, thump, strike, modes, ring, litter, bubble, bubbles, slip, line, bend, wander, blend } = D;

const { abs, exp, min } = Math,
  // so many of one thing after another, each `gap` later than the last, closer and softer: what tips, rolls or skips away
  falls = (s, n, gap, one, k = 0.55, closer = 0.72) => {
    const d = make(s);
    for (let i = 0, t = 0; i < n; i++, t += gap * closer ** i) add(d, one(i), t, k ** i);
    return d;
  },
  // something drawn over something: it sticks and slips, and what it is drawn over speaks
  drawn = (s, r, of, f, a, b, o = {}) => ring(gain(slip(s + 0.05, r, { rate: bend([0, a], [s, b]), to: s, loose: o.loose || 0.5, soft: o.soft || 3, amp: line([0, 0.3], [s * 0.3, 1], [s, 0]) }), 0.3), modes(of, f, r, { ring: o.ring || 1, tilt: o.tilt || 0.3 })),
  // loose dry stuff that is pushed along or ground under a sole. rough: how lumpy it goes
  grit = (s, r, f, o = {}) => {
    const w = wander(r, o.rough || 42),
      at = (o.at || 0.35) * s;
    return gain(add(bp(noise(s, r), f, o.q || 0.6), litter(s, r, { kind: 'stone', f: [(o.f || f) * 1.1, (o.f || f) * 3.2], n: Math.round(170 * s), to: s * 0.9, lean: 1, each: 0.012 }), 0, 0.5), t => (t < at ? t / at : (s - t) / (s - at)) * (0.35 + 0.65 * abs(w(t))));
  },
  bits = (s, r, kind, f, n, to, o = {}) => litter(s, r, { kind, f, n, to, lean: 1.4, each: 0.06, ...o }),
  // the iron studs in his soles, not quite all at once
  studs = r => {
    const d = make(0.06);
    for (let i = r.int(3, 6); i--; ) add(d, strike('beam', r.log(2100, 5400), r, { sec: 0.05, ring: 0.022, ms: 0.15 }), r.in(0, 0.007), r.in(0.3, 1));
    return d;
  },
  // bare or bandaged: a pad, a palm, a paw. f: how large
  pad = (r, f, t = 0.05) => blend(0.18, [thump(0.16, f * 1.9, f, t), 0, 0], [burst(0.14, r, f * r.in(3.6, 5.4), 0.8, t * 0.9, 0.0012), 0, -2], [burst(0.03, r, 3200, 0.7, 0.012, 0.0003), 0, -13]),
  // cloth, wet: a hem, a bandage
  hem = (s, r, f, at = 0.4) => {
    const w = wander(r, 15);
    return gain(add(bp(noise(s, r), t => f * (1 + 0.5 * w(t)), 0.7), bp(noise(s, r), f * 3.1, 0.8), 0, 0.35), t => (t < s * at ? t / (s * at) : (s - t) / (s * (1 - at))) ** 1.4 * (0.6 + 0.4 * w(t + 7)));
  };

// hit: the first contact, and every later one · drag, turn: so many seconds of it · loose: what gives way under it · rest: what settles afterwards ·
// k: how much louder than on other ground (dB) that which drags and turns is
const WAYS = [
    // on the heel, and over
    (r, G) => [[G.hit(r), 0, 0], [G.hit(r), r.in(0.062, 0.088), r.in(-8, -4)]],
    // flat, with everything that hangs from him
    (r, G) => [[G.hit(r), 0, 0], [G.hit(r), r.in(0.01, 0.017), -2], [G.rest(r), 0.045, -13]],
    // on the ball, and the heel after it
    (r, G) => [[G.hit(r), 0, -3], [G.hit(r), r.in(0.036, 0.05), 0], [G.rest(r), 0.08, -16]],
    // the toe drags
    (r, G) => [[G.hit(r), 0, 0], [G.drag(r, r.in(0.12, 0.17)), 0.03, -6 + (G.k || 0)]],
    // what it came down on was not lying firm
    (r, G) => [[G.hit(r), 0, 0], [G.loose(r), r.in(0.038, 0.06), -3]],
    // and it turns there
    (r, G) => [[G.hit(r), 0, 0], [G.hit(r), r.in(0.06, 0.08), -8], [G.turn(r, r.in(0.13, 0.19)), 0.05, -5 + (G.k || 0)]],
  ],
  foot = (G, s = 0.36) => (r, i) => blend(s, ...WAYS[i % WAYS.length](r, G)),
  // a foot that is only moved to where it stands better: nothing is put down, the sole is pushed, turned and let go
  SHIFTS = [
    (r, G) => [[G.turn(r, r.in(0.14, 0.2)), 0, 0], [G.hit(r), r.in(0.13, 0.17), -13]],
    (r, G) => [[G.drag(r, r.in(0.15, 0.21)), 0, 0], [G.rest(r), 0.14, -8]],
    // heel first, then the toe
    (r, G) => [[G.drag(r, 0.09), 0, -2], [G.turn(r, 0.1), r.in(0.1, 0.13), 0], [G.hit(r), 0.2, -15]],
    // it is lifted, and what lay under it moves
    (r, G) => [[G.hit(r), 0, -9], [G.loose(r), 0.02, -5], [G.drag(r, 0.12), 0.05, 0]],
  ],
  shift = (G, s = 0.36) => (r, i) => blend(s, ...SHIFTS[i % SHIFTS.length](r, G)),
  // the same with the ways in another order, for feet that begin with less: a creature with three new takes should not get the three plainest
  // And so that nobody hears it, with the lantern covered: there is no blow in it. The edge of the sole is put down, and the rest of it is rolled over whatever lies there
  ease = x => gain(lp(x, 950), t => min(1, t / 0.022)),
  CREEPS = [
    (r, G) => [[ease(G.hit(r)), 0.02, -5], [G.turn(r, 0.26), 0.03, 0]], // the outer edge, and then all of it
    (r, G) => [[G.drag(r, 0.08), 0, -6], [ease(G.hit(r)), 0.1, -4], [G.turn(r, 0.16), 0.14, -1]], // it feels for a place first
    (r, G) => [[G.turn(r, 0.12), 0, -4], [ease(G.hit(r)), 0.13, -5], [G.rest(r), 0.2, -4]], // toe, then heel, and something settles
    (r, G) => [[ease(G.hit(r)), 0, -4], [G.turn(r, 0.15), 0.02, -2], [G.loose(r), 0.21, -11]], // and all the same something gives way under it
  ],
  creep = (G, s = 0.46) => (r, i) => blend(s, ...CREEPS[i % CREEPS.length](r, G)),
  other = (G, s, ...ways) => (r, i) => blend(s, ...WAYS[ways[i % ways.length]](r, G));

const GROUND = {
  Stone: {
    k: -4,
    hit: r => blend(0.24, [thump(0.2, 208 * r.wob(0.14), 110, 0.085), 0, 0], [strike('stone', r.log(300, 620), r, { sec: 0.2, ms: 0.7, ring: 1.2 }), 0, -4], [studs(r), 0, -14], [bits(0.2, r, 'stone', [1700, 6200], 8, 0.12, { each: 0.03 }), 0.003, -17]),
    drag: (r, s) => blend(s + 0.06, [drawn(s, r, 'stone', r.in(900, 1500), 900, 360, { ring: 1.4 }), 0, 0], [grit(s, r, 2700), 0, -4]),
    // a slab rocks, and lies as it lay before
    loose: r => falls(0.26, 3, r.in(0.055, 0.08), () => strike('stone', r.in(170, 270), r, { sec: 0.12, ms: 1.2, ring: 2.4 }), 0.5),
    turn: (r, s) => blend(s, [bits(s, r, 'stone', [1500, 6500], 46, s * 0.9, { each: 0.018, lean: 1 }), 0, 0], [grit(s, r, 1900), 0, -3]),
    rest: r => bits(0.24, r, 'stone', [1300, 4800], 5, 0.14, { bounce: 0.6 }),
  },
  Silt: {
    hit: r => blend(0.3, [thump(0.2, 166 * r.wob(0.1), 88, 0.09), 0, -4], [burst(0.28, r, r.log(430, 1900), r.in(0.4, 1.1), r.log(0.08, 0.23), r.in(0.004, 0.018)), 0, 0], [bits(0.24, r, 'stone', [2500, 8000], r.int(12, 40), r.in(0.06, 0.18), { each: 0.012 }), 0, r.in(-16, -9)]),
    drag: (r, s) => grit(s * 1.25, r, bend([0, 1500], [s, 3000]), { at: 0.6, f: 2400, rough: 60 }),
    // something thin was lying in it
    loose: r => blend(0.22, [strike('shell', r.log(850, 1700), r, { sec: 0.2, ring: 1.5, ms: 0.3 }), 0, 0], [bits(0.2, r, 'shell', [1500, 4600], 6, 0.07), 0.006, -4]),
    turn: (r, s) => grit(s * 1.2, r, 760, { rough: 30, q: 0.8, f: 1400 }),
    rest: r => gain(bp(noise(0.24, r), 3600, 0.7), t => min(1, t / 0.05) * exp(-t * 16)),
  },
  // planks, with the sea under them
  Wood: {
    hit: r => blend(0.34, [strike('wood', r.log(128, 215), r, { sec: 0.32, ring: 1.5, ms: 1.1 }), 0, 0], [strike('wood', r.log(430, 860), r, { sec: 0.2, ring: 0.9, ms: 0.5 }), 0, -4], [burst(0.14, r, r.in(290, 390), 4, 0.1, 0.004), 0.004, -9], [studs(r), 0, -14]),
    drag: (r, s) => drawn(s, r, 'wood', r.in(560, 820), 640, 260, { ring: 1, loose: 0.6 }),
    // the plank falls back on its joist
    loose: r => blend(0.28, [falls(0.26, 3, r.in(0.05, 0.075), () => strike('wood', r.in(230, 390), r, { sec: 0.16, ring: 1.1, ms: 0.6 }), 0.45), 0, 0], [strike('beam', r.in(1500, 2300), r, { sec: 0.1, ring: 0.04, ms: 0.2 }), 0.002, -17]),
    turn: (r, s) => ring(gain(slip(s + 0.12, r, { rate: bend([0, r.in(40, 60)], [s, r.in(110, 170)]), to: s, loose: 0.22, soft: 8, amp: line([0, 0.2], [s * 0.6, 1], [s, 0]) }), 0.3), modes('wood', r.in(280, 440), r, { ring: 1.3, tilt: 0.2 })),
    rest: r => blend(0.3, [bubbles(0.28, r, { n: 5, f: [260, 900], to: 0.2 }), 0, 0], [burst(0.2, r, 520, 0.8, 0.12, 0.03), 0, -3]),
  },
  Wet: {
    hit: r => blend(0.36, [thump(0.2, 204 * r.wob(0.1), 108, 0.09), 0, -2], [burst(0.34, r, bend([0, r.in(1700, 2700)], [0.2, r.in(640, 960)]), 0.6, r.in(0.13, 0.22), 0.003), 0, 0], [bubbles(0.34, r, { n: r.int(8, 18), f: [400, 2700], to: 0.24, lean: 1.7 }), 0.008, -6]),
    // the leg draws a sheet of it along
    drag: (r, s) => gain(bp(noise(s * 1.5, r), bend([0, 900], [s * 0.7, 2600], [s * 1.5, 1000]), 0.7), line([0, 0], [s * 0.7, 1], [s * 1.5, 0])),
    // it shuts over a pocket of air
    loose: r => { const d = make(0.34), f = r.in(230, 350); bubble(d, 0, f, 0.9, 0.5); for (let i = r.int(2, 4); i--; ) bubble(d, r.in(0.04, 0.2), f * r.in(1.7, 4), r.in(0.2, 0.5), 0.2); return d; },
    // and lets go of the sole
    turn: (r, s) => gain(bp(noise(s * 1.4, r), bend([0, 380], [s, r.in(1100, 1700)], [s * 1.4, 500]), 2.4), line([0, 0], [s * 0.75, 0.8], [s, 1], [s + 0.02, 0.2], [s * 1.4, 0])),
    rest: r => { const d = make(0.3); for (let i = r.int(3, 6); i--; ) { const t = r.in(0, 0.2), f = r.log(850, 2500); add(d, burst(0.03, r, f * 2.1, 0.8, 0.016, 0.0004), t, r.in(0.2, 0.7)); bubble(d, t + 0.004, f, r.in(0.1, 0.45), 0.15); } return d; },
  },
  Moss: {
    hit: r => blend(0.3, [thump(0.2, 160 * r.wob(0.1), 90, 0.09), 0, -4], [burst(0.28, r, r.log(400, 950), 0.5, r.in(0.11, 0.18), 0.011), 0, 0], [burst(0.2, r, r.in(2200, 3400), 0.6, 0.08, 0.015), 0.006, -11]),
    // fronds go with the toe
    drag: (r, s) => { const d = make(s + 0.1); for (let i = r.int(9, 14); i--; ) { const f = r.log(850, 2800); add(d, burst(0.07, r, bend([0, f * 1.4], [0.04, f * 0.8]), r.in(1, 2), r.in(0.02, 0.05), 0.003), r() ** 0.8 * s, r.in(0.3, 1)); } return d; },
    // a bladder gives
    loose: r => { const d = make(0.24); bubble(d, 0.003, r.in(300, 500), 0.9, 0.9); add(d, burst(0.05, r, r.in(1500, 2400), 1, 0.02, 0.0004), 0, 0.6); add(d, bubbles(0.2, r, { n: 5, f: [700, 2200], to: 0.15 }), 0.02, 0.4); return d; },
    turn: (r, s) => drawn(s, r, 'wood', r.in(540, 760), r.in(80, 120), r.in(190, 260), { ring: 0.7, loose: 0.14, soft: 10 }),
    rest: r => bubbles(0.26, r, { n: 7, f: [650, 2300], to: 0.2 }),
  },
  // clinker, still sharp
  Slag: {
    k: -6,
    hit: r => blend(0.28, [thump(0.2, 200 * r.wob(0.12), 102, 0.085), 0, 0], [strike('pot', r.log(400, 800), r, { sec: 0.2, ring: 0.4, ms: 0.4 }), 0, -4], [bits(0.2, r, 'glass', [1500, 5400], 9, 0.05, { ring: 0.12 }), 0, -12], [burst(0.1, r, r.in(900, 1700), 0.6, 0.05, 0.002), 0, -9]),
    drag: (r, s) => blend(s + 0.06, [bits(s + 0.05, r, 'glass', [1900, 6800], 30, s, { ring: 0.1, lean: 1, each: 0.03 }), 0, 0], [grit(s, r, 3600), 0, -4]),
    // a piece of it skips away
    loose: r => { const f = r.log(800, 1500); return falls(0.3, r.int(3, 5), r.in(0.045, 0.07), () => strike('pot', f * r.wob(0.08), r, { sec: 0.12, ring: 0.45, ms: 0.25 }), 0.68, 0.86); },
    turn: (r, s) => blend(s + 0.05, [bits(s + 0.04, r, 'pot', [560, 2700], 26, s, { ring: 0.25, lean: 1, each: 0.04 }), 0, 0], [grit(s, r, 1700), 0, -3]),
    rest: r => bits(0.26, r, 'glass', [1700, 4800], 4, 0.15, { ring: 0.25, bounce: 0.5 }),
  },
  // laid hawsers, and nets on them
  Rope: {
    hit: r => blend(0.28, [thump(0.2, r.in(150, 185), 90, 0.09), 0, 0], [bp(slip(0.2, r, { rate: r.log(130, 360), to: r.in(0.07, 0.13), loose: 0.5 }), r.in(700, 1300), 1.1), 0, -3], [burst(0.2, r, r.in(1100, 1900), 0.6, r.in(0.06, 0.11), 0.007), 0, -5]),
    drag: (r, s) => bp(slip(s + 0.04, r, { rate: bend([0, r.in(520, 700)], [s, 200]), to: s, loose: 0.6, amp: line([0, 0.3], [s * 0.35, 1], [s, 0]) }), r.in(1200, 1900), 0.8),
    // a turn of the coil slides off the next
    loose: r => falls(0.26, 2, r.in(0.055, 0.085), () => blend(0.16, [thump(0.14, 190 * r.wob(0.1), 118, 0.07), 0, 0], [burst(0.12, r, r.in(600, 1000), 0.8, 0.06, 0.004), 0, 1]), 0.6),
    turn: (r, s) => drawn(s, r, 'wood', r.in(330, 470), r.in(48, 70), r.in(130, 180), { ring: 0.7, loose: 0.2, soft: 9, tilt: 0.4 }),
    rest: r => bubbles(0.26, r, { n: 5, f: [480, 1600], to: 0.2 }),
  },
  Reef: {
    hit: r => blend(0.26, [thump(0.2, 200 * r.wob(0.12), 104, 0.08), 0, 0], [strike('shell', r.log(440, 860), r, { sec: 0.16, ring: 1.4, ms: 0.4 }), 0, -5], [bits(0.2, r, 'shell', [900, 3900], 14, 0.06), 0.002, -6]),
    drag: (r, s) => blend(s + 0.05, [bits(s + 0.04, r, 'shell', [1300, 5600], 34, s, { lean: 1, each: 0.03 }), 0, 0], [grit(s, r, 3000), 0, -5]),
    // half a mussel, upside down: it rocks
    loose: r => { const f = r.log(900, 1600); return falls(0.28, 4, r.in(0.05, 0.07), i => strike('shell', f * (i & 1 ? 1.13 : 1), r, { sec: 0.1, ring: 2, ms: 0.25 }), 0.7, 0.8); },
    turn: (r, s) => blend(s + 0.04, [bits(s + 0.03, r, 'shell', [700, 5200], 40, s, { lean: 1, each: 0.03 }), 0, 0], [grit(s, r, 2200), 0, -4]),
    rest: r => bits(0.26, r, 'shell', [1500, 4400], 5, 0.16, { bounce: 0.5 }),
  },
  Bone: {
    k: -3,
    hit: r => blend(0.26, [thump(0.2, 196 * r.wob(0.12), 102, 0.08), 0, 0], [strike('wood', r.log(420, 800), r, { sec: 0.18, ring: 0.5, ms: 0.35 }), 0, -3], [bits(0.2, r, 'shell', [520, 2500], 7, 0.05), 0, -7]),
    drag: (r, s) => drawn(s, r, 'shell', r.in(700, 1000), 420, 150, { ring: 1.3 }),
    // a long one rolls under him
    loose: r => { const f = r.log(540, 960); return falls(0.28, r.int(3, 4), r.in(0.055, 0.075), () => strike('wood', f * r.wob(0.06), r, { sec: 0.12, ring: 0.65, ms: 0.3 }), 0.66, 0.8); },
    turn: (r, s) => bits(s + 0.04, r, 'shell', [430, 2300], 30, s, { lean: 1, each: 0.05 }),
    rest: r => bits(0.26, r, 'shell', [1700, 3900], 4, 0.14, { bounce: 0.7 }),
  },
  // gratings, plates and pipes
  Metal: {
    k: -4,
    hit: r => blend(0.4, [strike('plate', r.log(165, 275), r, { sec: 0.38, ring: r.in(0.35, 0.65), ms: 0.9 }), 0, 0], [thump(0.25, 155 * r.wob(0.1), 74, 0.12), 0, -1], [strike('beam', r.log(470, 900), r, { sec: 0.25, ring: 0.09, ms: 0.4 }), 0, -8], [studs(r), 0, -15]),
    drag: (r, s) => drawn(s, r, 'plate', r.in(560, 800), 760, 300, { ring: 0.22, loose: 0.4 }),
    // the grating comes back
    loose: r => falls(0.38, 3, r.in(0.055, 0.08), () => strike('plate', r.in(280, 430), r, { sec: 0.26, ring: 0.45, ms: 0.6 }), 0.5),
    turn: (r, s) => drawn(s, r, 'beam', r.in(640, 900), r.in(190, 240), r.in(330, 420), { ring: 0.12, loose: 0.12, soft: 4, tilt: 0.1 }),
    rest: r => strike('plate', r.in(300, 380), r, { sec: 0.36, ring: 0.9, ms: 2 }),
  },
};

// what a creature walks on. Its first takes are older (foes.mjs, or 0.7); these have what was missing in them
const tank = (x, r) => add(x, ring(gain(x.slice(), 0.05), modes('pot', 210 * r.wob(0.06), r, { ring: 1.4, tilt: 0.7 })), 0, 1), // an empty suit rings as a tank does
  tips = (r, n, f, gap) => falls(0.24, n, gap, () => strike('shell', r.log(f[0], f[1]), r, { sec: 0.05, ring: 0.5, ms: 0.2 }), 0.85, 0.95); // claws, not all at once

const FEET = {
  // rope that was a good dog, on claws of wire
  Hound: {
    hit: r => blend(0.22, [pad(r, r.in(115, 165), r.in(0.035, 0.06)), 0, 0], [tips(r, r.int(2, 4), [1500, 2900], r.in(0.004, 0.012)), r.in(0, 0.01), r.in(-12, -7)], [bp(slip(0.12, r, { rate: r.in(100, 180), to: r.in(0.04, 0.09), loose: 0.45 }), r.in(600, 1100), 1.2), 0, -7]),
    drag: (r, s) => blend(s + 0.06, [drawn(s, r, 'shell', r.in(1400, 2200), 720, 300, { ring: 0.9 }), 0, 0], [grit(s, r, 2100), 0, -2]),
    // the end of a rope slaps after it
    loose: r => blend(0.16, [burst(0.14, r, r.in(700, 1100), 0.9, 0.05, 0.002), 0, 0], [thump(0.12, 215, 128, 0.05), 0, -3]),
    turn: (r, s) => grit(s, r, 1100, { rough: 34, f: 1500 }),
    rest: r => bits(0.2, r, 'stone', [1900, 6000], 8, 0.12, { each: 0.02 }),
  },
  // boots of lead, and water standing in them
  Hollow: {
    k: -4,
    hit: r => tank(blend(0.36, [thump(0.3, 118 * r.wob(0.1), 52, 0.12), 0, 0], [strike('plate', r.log(330, 640), r, { sec: 0.34, ring: 0.3, ms: 0.6 }), 0, -7], [strike('stone', r.in(270, 460), r, { sec: 0.2 }), 0, -3]), r),
    drag: (r, s) => drawn(s * 1.3, r, 'plate', r.in(400, 620), 430, 160, { ring: 0.16, loose: 0.45 }),
    loose: r => blend(0.38, [bubbles(0.36, r, { n: 12, f: [180, 820], to: 0.26 }), 0, 0], [gain(bp(noise(0.36, r), bend([0, 760], [0.2, 300]), 2), t => min(1, t / 0.04) * exp(-t * 10)), 0, -2]),
    turn: (r, s) => bits(s + 0.14, r, 'plate', [1300, 3700], 5, s, { ring: 0.16, each: 0.14, lean: 1 }),
    rest: r => bits(0.3, r, 'beam', [1600, 3800], 4, 0.16, { ring: 0.05, each: 0.1 }),
  },
  // soft, and far too heavy. The hem comes after her
  Widow: {
    hit: r => blend(0.4, [thump(0.34, r.in(104, 136), r.in(58, 72), r.in(0.12, 0.18)), 0, 0], [pad(r, r.in(84, 120), 0.07), r.in(0, 0.01), -4], [hem(0.36, r, r.in(420, 760), r.in(0.2, 0.5)), 0, -8]),
    drag: (r, s) => hem(s * 1.9, r, r.in(620, 1200), 0.6),
    // somebody's bones
    loose: r => falls(0.3, r.int(2, 3), r.in(0.045, 0.075), () => strike('wood', r.log(480, 980), r, { sec: 0.12, ring: 0.55, ms: 0.35 }), 0.7),
    turn: (r, s) => grit(s * 1.5, r, r.in(420, 640), { rough: 24, q: 0.8, f: 1100 }),
    rest: r => hem(0.3, r, 1500, 0.3),
  },
  // a net on a great many hands
  Gleaner: {
    hit: r => blend(0.36, [pad(r, r.in(95, 145), 0.05), 0, 0], [hem(0.34, r, r.in(620, 1200), r.in(0.2, 0.5)), 0, -3]),
    drag: (r, s) => blend(s * 1.7, [bp(slip(s * 1.6, r, { rate: bend([0, 290], [s * 1.5, 120]), loose: 0.8, amp: line([0, 0.2], [s * 0.6, 1], [s * 1.6, 0]) }), r.in(800, 1300), 0.7), 0, 0], [grit(s * 1.6, r, 1900), 0, -4]),
    // floats knock together
    loose: r => blend(0.32, [falls(0.3, r.int(2, 3), r.in(0.05, 0.09), () => strike('pot', r.log(460, 860), r, { sec: 0.14, ring: 0.4, ms: 0.5 }), 0.7), 0, 0], [strike('glass', r.log(1700, 3000), r, { sec: 0.25, ring: 0.2, ms: 0.5 }), r.in(0.01, 0.06), -6]),
    turn: (r, s) => { const d = make(s + 0.2); for (let i = r.int(5, 8); i--; ) add(d, pad(r, r.log(170, 300), 0.03), r.in(0, s), r.in(0.3, 1)); return d; },
    rest: r => falls(0.24, 2, 0.06, () => strike('wood', r.in(850, 1500), r, { sec: 0.1, ring: 0.45, ms: 0.4 })),
  },
  // bell metal in iron shoes, and a chain
  Penitent: {
    k: -3,
    hit: r => blend(0.5, [thump(0.34, r.in(118, 142), r.in(62, 74), 0.15), 0, 0], [strike('plate', r.log(180, 310), r, { sec: 0.46, ring: r.in(0.3, 0.6), ms: 0.9 }), 0, -2], [strike('stone', r.in(280, 500), r, { sec: 0.2, ms: 0.6 }), 0, -5], [studs(r), 0, -15]),
    drag: (r, s) => blend(s * 1.6, [bits(s * 1.6, r, 'beam', [900, 3300], 16, s * 1.3, { ring: 0.06, lean: 1 }), 0, 0], [drawn(s, r, 'stone', r.in(500, 800), 420, 170, { ring: 1.4 }), 0, -2]),
    loose: r => strike('bell', r.of([147, 175, 196, 220]) * r.wob(0.01), r, { sec: 0.46, ring: 0.14, ms: 2.4, tilt: 0.45 }),
    turn: (r, s) => drawn(s * 1.3, r, 'plate', r.in(340, 520), 300, 130, { ring: 0.32 }),
    rest: r => bits(0.4, r, 'glass', [2300, 5600], 6, 0.3, { ring: 0.06, each: 0.03 }),
  },
  // a wooden sole with an iron ring under it
  Patten: {
    hit: r => blend(0.28, [strike('wood', r.log(400, 720), r, { sec: 0.26, ring: 1.3, ms: 0.5 }), 0, 0], [thump(0.2, 132, 74, 0.06), 0, -8], [burst(0.1, r, 1800, 0.8, 0.04, 0.003), 0, -9]),
    drag: (r, s) => drawn(s, r, 'wood', r.in(620, 900), 560, 240, { ring: 0.8 }),
    loose: r => blend(0.26, [strike('beam', r.log(820, 1500), r, { sec: 0.24, ring: 0.07, ms: 0.4 }), 0, 0], [strike('wood', r.in(520, 820), r, { sec: 0.16, ring: 1, ms: 0.5 }), r.in(0.03, 0.05), 0]),
    turn: (r, s) => drawn(s, r, 'wood', r.in(480, 640), r.in(60, 80), r.in(120, 170), { ring: 0.9, loose: 0.18, soft: 8 }),
    rest: r => bubbles(0.24, r, { n: 4, f: [500, 1500], to: 0.16 }),
  },
  // a mended oar, set down by somebody who has never been in a hurry
  Oar: {
    k: -3,
    hit: r => blend(0.36, [strike('wood', r.log(150, 260), r, { sec: 0.34, ring: 1.3, ms: 0.9 }), 0, 0], [thump(0.24, 150, 88, 0.09), 0, 0], [strike('stone', r.in(380, 700), r, { sec: 0.16, ms: 0.5 }), 0, -9]),
    drag: (r, s) => drawn(s * 1.2, r, 'wood', r.in(400, 620), 380, 130, { ring: 1.1 }),
    // the lashing gives a little, and the blade knocks
    loose: r => blend(0.3, [strike('wood', r.log(300, 560), r, { sec: 0.2, ring: 0.9, ms: 0.7 }), 0.03, 0], [bp(slip(0.16, r, { rate: r.in(150, 260), to: 0.11, loose: 0.5 }), 800, 1.1), 0, -5]),
    turn: (r, s) => drawn(s * 1.2, r, 'wood', r.in(250, 380), r.in(120, 160), r.in(60, 84), { ring: 1.3, loose: 0.2, soft: 8, tilt: 0.2 }),
    rest: r => bits(0.26, r, 'stone', [1200, 4200], 6, 0.16, { bounce: 0.4 }),
  },
  // a hand as long as a man's arm, laid flat
  Hand: {
    k: -5,
    hit: r => blend(0.26, [thump(0.24, r.in(180, 220), r.in(92, 116), r.in(0.07, 0.1)), 0, 0], [pad(r, r.in(80, 120), r.in(0.045, 0.07)), 0, -4], [burst(0.08, r, r.in(1200, 1900), 1, r.in(0.02, 0.04), 0.0006), 0, -9]),
    drag: (r, s) => blend(s * 1.2, [grit(s, r, 1100, { rough: 26 }), 0, 0], [drawn(s, r, 'wood', r.in(700, 1000), 240, 430, { ring: 0.5, loose: 0.1, soft: 8 }), 0, -5]),
    // the fingers after the palm
    loose: r => falls(0.24, 4, r.in(0.016, 0.028), () => pad(r, r.in(120, 210), 0.035), 0.88, 1),
    turn: (r, s) => falls(s + 0.12, 3, r.in(0.04, 0.06), () => strike('wood', r.log(640, 1200), r, { sec: 0.08, ring: 0.45, ms: 0.35 }), 0.8, 0.9),
    rest: r => gain(bp(noise(0.16, r), bend([0, 500], [0.08, 1500]), 2.2), line([0, 0], [0.07, 1], [0.085, 0.15], [0.16, 0])),
  },
};
export default {
  core: {
    stepStone: { n: 14, anew: true, lufs: -27, make: foot(GROUND.Stone) },
    stepSilt: { n: 11, anew: true, lufs: -28, make: foot(GROUND.Silt) },
    stepWood: { n: 11, anew: true, lufs: -26, make: foot(GROUND.Wood, 0.42) },
    stepRope: { n: 9, lufs: -28, make: foot(GROUND.Rope) },
    stepBone: { n: 11, anew: true, lufs: -27, make: foot(GROUND.Bone) },
    stepMetal: { n: 11, anew: true, lufs: -26, make: foot(GROUND.Metal, 0.5) },
    stepWet: { n: 11, from: 5, lufs: -26, make: foot(GROUND.Wet, 0.46) },
    stepMoss: { n: 10, from: 5, lufs: -28, make: foot(GROUND.Moss, 0.4) },
    stepSlag: { n: 5, from: 10, lufs: -27, make: (r, i) => foot(GROUND.Slag)(r, i + 1) },
    stepReef: { n: 5, from: 10, lufs: -27, make: (r, i) => foot(GROUND.Reef)(r, i + 1) },
    // on the spot: he turns, closes his feet, finds a better place for one (Player.step, when it comes down with next to nothing on it)
    ...Object.fromEntries(Object.keys(GROUND).map(g => ['scuff' + g, { n: 4, lufs: -27, make: shift(GROUND[g]) }])),
    ...Object.fromEntries(Object.keys(GROUND).map(g => ['creep' + g, { n: 4, lufs: -28, make: creep(GROUND[g]) }])),
  },
  foe_hound: { houndStep: { n: 5, from: 5, lufs: -31, make: other(FEET.Hound, 0.28, 3, 4, 0, 5, 2) } },
  foe_hollow: { hollowStep: { n: 4, from: 7, lufs: -22, make: other(FEET.Hollow, 0.5, 4, 3, 5, 0) } },
  foe_widow: { widowStep: { n: 9, anew: true, lufs: -21, make: other(FEET.Widow, 0.5, 3, 4, 0, 5, 2, 1, 4, 3, 5) } },
  foe_gleaner: { gleanerStep: { n: 5, from: 5, lufs: -29, make: other(FEET.Gleaner, 0.46, 4, 5, 3, 0, 1) } },
  foe_penitent: { penitentStep: { n: 9, anew: true, lufs: -21, make: other(FEET.Penitent, 0.56, 3, 4, 0, 5, 1, 2, 4, 3, 5) } },
  foe_chorister: { patten: { n: 4, from: 7, lufs: -22, make: other(FEET.Patten, 0.34, 4, 3, 5, 0) } },
  foe_mourner: {
    mournerStep: { n: 4, from: 6, lufs: -23, make: other(FEET.Oar, 0.46, 4, 3, 5, 1) },
    // both hands on it, and all the weight
    mournerStilt: { n: 3, from: 4, lufs: -14, make: (r, i) => blend(0.56, [other(FEET.Oar, 0.46, 4, 3, 5)(r, i), 0, -1], [thump(0.36, 122, r.in(66, 80), 0.18), 0, 0], [bits(0.5, r, 'stone', [500, 3000], 16, 0.34, { bounce: 0.4 }), 0.01, -9]) },
  },
  foe_hermit: { handSlap: { n: 5, from: 5, lufs: -25, make: other(FEET.Hand, 0.3, 4, 3, 5, 0, 1) } },
};

// Places, doors, fires, falling water, and what hands do at a beacon.
import * as D from '../dsp.mjs';
const { make, mix, add, gain, noise, bp, lp, hp, burst, thump, strike, modes, ring, tap, litter, bubbles, splash, whoosh, wind, fire, slip, line, bend, near, throat, vow, VOW, wander } = D;

const creak = (s, r, rate, f) => ring(gain(slip(s, r, { rate, loose: 0.14, amp: line([0, 0], [s * 0.3, 1], [s, 0]), soft: 9 }), 0.3), modes('wood', f, r, { ring: 1.5, tilt: 0.25 }));
const rope = (s, r, a, b) => bp(slip(s, r, { rate: bend([0, a], [s * 0.6, b], [s, a]), loose: 0.4, amp: line([0, 0], [s * 0.2, 1], [s * 0.7, 0.8], [s, 0]) }), 950, 1.1);
const far = (x, r, f = 1400) => near(lp(x, f, 0.5), r, 0.8, 3);
const bell = (s, f, r, g = 1, ms = 1) => strike('bell', f, r, { sec: s, ring: g, ms });
// corks along the head rope of a net
const corks = r => litter(0.5, r, { kind: 'wood', f: [700, 1600], n: 5, to: 0.3, lean: 1, each: 0.12, ring: 0.7 });

export default {
  core: {
    // ───── hands
    untie: { n: 2, lufs: -22, make: r => mix(0.8, [rope(0.45, r, 150, 420), 0, 1], [burst(0.12, r, 1700, 0.7, 0.05, 0.004), 0.42, 0.7], [strike('beam', r.in(1500, 1900), r, { sec: 0.3, ring: 0.1 }), 0.46, 0.12]) },
    rope: { n: 3, lufs: -21, make: r => mix(0.7, [rope(0.5, r, 120, 330), 0, 1.2], [creak(0.6, r, bend([0, 70], [0.5, 40]), 210), 0.05, 0.45], [thump(0.2, 100, 60, 0.08), 0.42, 0.6]) },
    trade: { n: 2, lufs: -21, make: r => mix(1.1, [litter(0.6, r, { kind: 'bell', f: [1500, 3400], n: 6, to: 0.26, each: 0.5, ring: 0.12 }), 0, 0.5], [rope(0.3, r, 200, 420), 0.05, 0.5], [strike('wood', 230, r, { sec: 0.3, ring: 1.3, ms: 1.2 }), 0.3, 0.8]) },
    lampHang: { lufs: -20, make: r => mix(2, [strike('plate', 780, r, { sec: 0.8, ring: 0.7 }), 0, 0.8], [ring(gain(slip(1.8, r, { rate: t => 150 + 70 * Math.sin(t * 4), from: 0.15, loose: 0.1, amp: t => Math.exp(-t * 1.6) }), 0.16), modes('plate', 900, r, { ring: 0.4, tilt: 0.1 })), 0, 0.6], [strike('glass', 1500, r, { sec: 1, ring: 0.8 }), 0.03, 0.12]) },
    lineLoose: { lufs: -18, make: r => mix(2.6, [whoosh(0.5, r, { at: 0.2, f: [300, 2000], q: 0.8 }), 0, 1], [thump(0.4, 180, 70, 0.2), 0, 0.8], [rope(2, r, 380, 60), 0.1, 0.7], [bubbles(2.4, r, { n: 40, f: [300, 1500], from: 0.3 }), 0, 0.2]) },
    wickLit: { lufs: -17, make: r => near(mix(3, [gain(fire(2.6, r, { f: 700, snap: 20 }), line([0, 0], [0.15, 1], [2.5, 0])), 0.05, 1.4], [whoosh(0.8, r, { at: 0.2, f: [200, 1400], q: 0.6 }), 0, 0.8], ...[523, 659, 784].map((f, i) => [strike('glass', f, r, { sec: 2.4, ring: 2.6, ms: 2.5 }), 0.12 + i * 0.16, 0.22])), r, 0.3, 2) },
    whistleWrong: { lufs: -20, make: r => far(mix(2.8, ...[[0, 1174], [0.7, 1108], [1.4, 1318]].map(([t, f]) => [mix(0.7, [gain(bp(noise(0.65, r), t2 => f * (1 + 0.012 * Math.sin(t2 * 34)), 34), line([0, 0], [0.05, 1], [0.5, 0.8], [0.63, 0])), 0, 5], [throat(0.65, r, { f0: t2 => f * (1 + 0.012 * Math.sin(t2 * 34)), form: [[f, 400, 1]], n: 3, env: line([0, 0], [0.05, 1], [0.5, 0.8], [0.63, 0]) }), 0, 0.7]), t, 1])), r, 3200) },
    // ───── fires and water that can be heard where they stand
    whaleHeart: { lufs: -24, make: r => mix(1.7, [thump(0.7, 82, 46, 0.5, 0.06), 0, 1], [thump(0.8, 70, 40, 0.6, 0.06), 0.42, 0.7], [gain(lp(noise(1.6, r, 'brown'), 210), t => Math.exp(-t * 4)), 0, 0.5]) },
    warmFlame: { lufs: -31, loop: 4, make: r => fire(5.5, r, { f: 520, snap: 11 }) },
    coldFlame: { lufs: -31, loop: 4, make: r => { const d = gain(fire(5.5, r, { f: 340, snap: 4, crack: 0.4 }), 0.7), w = wander(r, 1.6); for (const f of [622, 932, 1245]) add(d, gain(bp(noise(5.5, r), f, 60), t => 0.5 + 0.5 * w(t * 1.3 + f)), 0, 2); return d; } },
    waterWall: { lufs: -24, loop: 5, make: r => { const d = wind(7, r, { tones: [[190, 0.6, 2.2], [620, 0.6, 1.1], [1900, 0.5, 0.55]], rate: 0.7 }); add(d, bubbles(7, r, { n: 420, f: [260, 2200] }), 0, 0.3); return hp(add(d, gain(lp(noise(7, r, 'brown'), 160), 0.5)), 70); } },
    wind: { n: 0, lufs: -27, loop: 7, make: r => wind(9.5, r, { tones: [[210, 3, 1], [340, 6, 0.8], [610, 9, 0.4], [1500, 1, 0.16]], rate: 0.35 }) },
    // ───── anywhere under the sea, now and then
    seaBubbles: { n: 5, lufs: -31, make: r => { const s = r.in(1.4, 2.6); return near(gain(bubbles(s, r, { n: r.int(12, 40), f: [300, 1700], to: s * 0.85, lean: 0.8 }), t => Math.sin((Math.PI * t) / s)), r, 0.3, 2); } },
    seaGust: { n: 4, lufs: -31, make: r => { const s = r.in(3.5, 5); return gain(wind(s, r, { tones: [[r.in(180, 260), 2.4, 1], [r.in(500, 800), 3, 0.4], [2400, 0.8, 0.2]], rate: 0.8 }), t => Math.sin((Math.PI * t) / s) ** 1.6); } },
    // small claws and shells in the dark, as on any reef at night
    seaClicks: { n: 5, lufs: -34, make: r => near(litter(1.7, r, { kind: 'shell', f: [1900, 7200], n: r.int(14, 34), to: 1.5, lean: 1, each: 0.03, ring: 0.4 }), r, 0.4, 2) },
    seaStones: { n: 4, lufs: -30, make: r => near(litter(1.8, r, { kind: 'stone', f: [500, 3000], n: r.int(4, 9), to: 1, lean: 1.1, bounce: 0.8 }), r, 0.5, 2.6) },
    seaDeep: { n: 3, lufs: -30, make: r => { const s = 6.5, a = r.in(52, 74); return far(mix(s, [throat(6.2, r, { f0: bend([0, a], [2.4, a * r.in(1.2, 1.7)], [6, a * 0.7]), form: t => vow('oo', 'oh', t / 6), env: line([0, 0], [1.6, 1], [4, 0.7], [6.1, 0]), rough: 0.5, breath: 0.2 }), 0, 1]), r, 700); } },
  },
  // asked for everywhere, though 0.7 kept them with one creature of the Shoal and other places never had them in time
  moments: {
    bell: { n: 2, from: 3, lufs: -12, make: r => near(mix(4.4, [bell(4.2, r.in(196, 212), r, 0.75, 1.2), 0, 1], [strike('plate', 640, r, { sec: 0.5, ring: 0.4 }), 0, 0.2], [thump(0.4, 170, 90, 0.2), 0, 0.5]), r, 0.25, 2) },
    part: { n: 2, from: 2, lufs: -17, make: r => near(mix(3.3, [gain(wind(3.2, r, { tones: [[300, 1.2, 1], [900, 0.9, 0.7], [2600, 0.7, 0.3]], rate: 1.6 }), line([0, 0], [0.5, 1], [1.8, 0.7], [3.15, 0])), 0, 1], [gain(bubbles(3.2, r, { n: 150, f: [260, 2400], to: 2.8 }), line([0, 0.2], [0.8, 1], [3, 0.2])), 0, 0.6], [thump(1.2, 110, 45, 0.9, 0.2), 0.25, 0.7]), r, 0.3, 2) },
    emerge: { n: 2, from: 2, lufs: -15, make: r => near(mix(1.9, [splash(1.4, r, 2.4), 0.08, 1], [gain(bubbles(1.8, r, { n: 70, f: [180, 1400], to: 1.6 }), line([0, 1], [1.7, 0])), 0, 0.6], [litter(1.5, r, { kind: 'stone', f: [500, 2600], n: 24, from: 0.1, to: 1.3, bounce: 0.3 }), 0, 0.35], [thump(0.8, 120, 45, 0.5, 0.08), 0.05, 1]), r, 0.2, 1.6) },
  },
  // loaded when a fork or a door is near, and let go of afterwards
  forks: {
    // ───── the forks: each half-shape can be heard for what it might be
    head_fight: { lufs: -26, loop: 6, make: r => { const d = gain(hp(lp(noise(8, r, 'brown'), 190), 70), 0.7); for (let t = 0.5; t < 7.6; t += r.in(0.9, 1.7)) add(d, strike(r.of(['beam', 'plate']), r.in(240, 520), r, { sec: 0.9, ring: 0.5 }), t, r.in(0.2, 0.6)); add(d, throat(8, r, { f0: t => 58 + 7 * Math.sin(t * 1.7), form: VOW.oh, rough: 1.6, fry: 0.8, env: t => 0.35 + 0.3 * Math.sin(t * 1.1) }), 0, 0.8); return near(lp(d, 1700), r, 0.6, 3); } },
    head_quiet: { lufs: -31, loop: 6, make: r => add(wind(8, r, { tones: [[170, 2, 1], [420, 4, 0.4]], rate: 0.3 }), bubbles(8, r, { n: 26, f: [500, 1700] }), 0, 0.18) },
    head_treasure: { lufs: -29, loop: 6, make: r => { const d = wind(8, r, { tones: [[260, 3, 0.5]], rate: 0.4 }); for (let t = 0.2; t < 7; t += r.in(0.25, 0.8)) add(d, strike('glass', r.of([1047, 1319, 1568, 1976, 2349]), r, { sec: 1, ring: 1.3, ms: 0.9 }), t, r.in(0.04, 0.16)); return near(d, r, 0.5, 2.4); } },
    head_refuge: { lufs: -28, loop: 6, make: r => { const d = fire(8, r, { f: 500, snap: 7 }); for (const f of [98, 147, 196]) add(d, throat(8, r, { f0: f, form: VOW.mm, env: t => 0.5 + 0.3 * Math.sin(t * 0.785 + f), vib: 0.006 }), 0, 0.28); return near(d, r, 0.4, 2); } },
    head_lair: { lufs: -25, loop: 7, make: r => { const d = throat(9.5, r, { f0: t => 58 * (1 + 0.05 * Math.sin(t * 0.9)), form: t => vow('oo', 'oh', 0.5 + 0.5 * Math.sin(t * 0.9)), rough: 1.4, fry: 0.6, breath: 1.4, env: t => 0.35 + 0.65 * Math.max(0, Math.sin(t * 0.898)) ** 1.4 }); add(d, gain(hp(lp(noise(9.5, r, 'brown'), 140), 60), 0.8)); return near(d, r, 0.6, 3); } },
    gate_parish: { lufs: -26, loop: 8, make: r => { const d = wind(10.5, r, { tones: [[150, 2, 1]], rate: 0.3 }); for (const t of [1, 4.8]) add(d, lp(bell(5, 233, r, 0.6, 2.4), 1500), t, 0.4); for (const t of [2.9, 6.6]) add(d, creak(1.6, r, bend([0, 40], [1.2, 95]), 150), t, 0.35); return near(d, r, 0.6, 3); } },
    gate_kelp: { lufs: -27, loop: 8, make: r => { const d = wind(10.5, r, { tones: [[480, 1, 0.7], [1500, 0.8, 0.5]], rate: 0.45 }); for (const t of [0.8, 3.4, 6.1]) add(d, creak(1.4, r, bend([0, 70], [1, 34]), 310), t, 0.3); return near(add(d, bubbles(10.5, r, { n: 70, f: [600, 2600] }), 0, 0.2), r, 0.4, 2); } },
    // the first shore again: small water coming and going, a bell buoy a long way out, and somebody who hums because the lamp is lit
    gate_home: { lufs: -27, loop: 8, make: r => { const swell = t => 0.25 + 0.75 * Math.sin((Math.PI * (t % 4)) / 4) ** 2, d = gain(wind(10.5, r, { tones: [[240, 0.7, 1], [900, 0.6, 0.5], [2600, 0.6, 0.18]], rate: 0.4 }), swell); add(d, gain(bubbles(10.5, r, { n: 160, f: [700, 3200] }), t => swell(t - 0.7) ** 2), 0, 0.22); for (const [t, g] of [[1.2, 0.07], [5.4, 0.05]]) add(d, lp(bell(5, 196, r, 0.6, 2.6), 1300), t, g); for (const [f, k] of [[147, 0], [220, 1.6]]) add(d, throat(10.5, r, { f0: f, form: VOW.mm, vib: 0.007, env: t => 0.5 + 0.5 * Math.sin(t * 0.785 + k) }), 0, 0.2); return near(d, r, 0.6, 3); } },
    gate_vents: { lufs: -25, loop: 8, make: r => { const d = gain(hp(lp(noise(10.5, r, 'brown'), 190), 70), 1); for (const t of [0.6, 2.6, 4.6, 6.6]) add(d, strike('beam', 175, r, { sec: 1.6, ring: 0.8 }), t, 0.5); add(d, bubbles(10.5, r, { n: 200, f: [120, 700] }), 0, 0.5); return near(add(d, gain(bp(noise(10.5, r), 3200, 0.7), t => 0.12 * Math.max(0, Math.sin(t * 0.785)) ** 4)), r, 0.6, 3); } },
  },
  amb_parish: {
    parishCandle: { n: 3, lufs: -34, make: r => mix(0.9, [fire(0.8, r, { f: 500, snap: 12 }), 0, 0.8], [burst(0.2, r, 4200, 0.7, 0.1, 0.004), r.in(0.1, 0.4), 0.4]) },
    parishKettle: { lufs: -31, make: r => far(mix(5, [gain(bp(noise(4.8, r), bend([0, 900], [2.6, 1900], [4.6, 1250]), 26), line([0, 0], [1.6, 0.4], [2.7, 1], [4.7, 0])), 0, 5], [gain(bubbles(5, r, { n: 260, f: [240, 900] }), line([0, 0.4], [2.6, 1], [4.8, 0])), 0, 0.5]), r, 3000) },
    // somebody next door who is not there
    parishNext: { n: 3, lufs: -31, make: r => { const d = make(4.4); let t = 0.1; for (let i = r.int(4, 6); i--; t += r.in(0.5, 0.72)) { add(d, strike('wood', r.in(95, 130), r, { sec: 0.5, ring: 1.7, ms: 2.4 }), t, r.in(0.5, 1)); if (r() < 0.4) add(d, creak(0.5, r, bend([0, 60], [0.4, 100]), 240), t + 0.08, 0.3); } return far(d, r, 900); } },
    parishPart: { n: 2, lufs: -25, make: r => far(mix(6.5, [creak(2.6, r, bend([0, 24], [2, 95]), 120), 0, 0.9], [thump(1.5, 80, 30, 1), 2.4, 1.6], [litter(4, r, { kind: 'wood', f: [150, 1200], n: 34, to: 3.2, bounce: 0.5, each: 0.3 }), 2.4, 0.8], [splash(1.8, r, 4), 2.9, 0.7]), r, 1300) },
    parishWing: { n: 3, lufs: -33, make: r => { const d = make(1.6); let t = 0; for (let i = r.int(5, 9); i--; t += r.in(0.1, 0.15)) add(d, whoosh(0.13, r, { at: 0.35, f: [300, 1500], q: 0.7 }), t, r.in(0.5, 1) * Math.exp(-t)); return near(d, r, 0.4, 2.4); } },
    // over, under, and drawn tight; or it slips, or it is done with teeth
    parishKnots: { n: 5, lufs: -30, make: (r, i) => {
      const pat = (f = 1500, t = 0.05) => burst(0.15, r, f, 0.7, t, 0.004);
      return mix([1.7, 1.5, 1.9, 1.4, 1.8][i], ...[
        [[rope(0.5, r, 130, 330), 0, 0.9], [rope(0.35, r, 170, 420), 0.7, 0.8], [pat(), 1.12, 0.7]],
        [[rope(0.9, r, 90, 260), 0, 1], [creak(0.4, r, bend([0, 60], [0.35, 130]), 420), 0.62, 0.6], [pat(900, 0.08), 1.1, 0.9]],
        [...[0, 0.36, 0.66, 0.9].map((t, j) => [rope(0.22, r, 190 + 40 * j, 480 + 60 * j), t * r.wob(0.06), 0.8]), [pat(2300, 0.03), 1.3, 0.5], [pat(2000, 0.03), 1.44, 0.4]],
        [[rope(0.4, r, 150, 380), 0, 0.8], [bp(slip(0.3, r, { rate: bend([0, 900], [0.2, 260]), to: 0.22, loose: 0.6 }), 1500, 0.8), 0.52, 0.6], [thump(0.2, 130, 84, 0.07), 0.7, 0.9], [pat(1100, 0.07), 0.98, 0.5]],
        [[pat(1200), 0, 0.5], [rope(0.6, r, 210, 110), 0.2, 0.9], [corks(r), 0.95, 0.35], [rope(0.3, r, 140, 300), 1.25, 0.7]],
      ][i]);
    } },
    whistle: { lufs: -34, make: r => far(mix(3.6, ...[[0, 1174], [0.62, 1318], [1.24, 1568], [2, 1318]].map(([t, f], i) => [gain(bp(noise(i === 3 ? 1.4 : 0.6, r), t2 => f * (1 + 0.01 * Math.sin(t2 * 32)), 40), t2 => Math.min(1, t2 / 0.05) * Math.max(0, 1 - t2 / (i === 3 ? 1.35 : 0.58))), t, 5])), r, 2600) },
  },
  amb_kelp: {
    kelpWhisper: { n: 4, lufs: -35, make: r => { const d = make(2.8); let t = 0.1; const f = r.in(0.9, 1.15); for (let i = r.int(4, 7); i--; t += r.in(0.24, 0.42)) { const v = r.of(['ah', 'ee', 'oo', 'er']); add(d, gain(mix(0.3, ...VOW[v].map(([c, w, a]) => [bp(noise(0.28, r), c * f, c / (w * 1.8)), 0, a * 2])), t2 => Math.sin(Math.min(1, t2 / 0.27) * Math.PI)), t, r.in(0.5, 1)); if (r() < 0.5) add(d, burst(0.12, r, r.in(4200, 7000), 1, 0.09, 0.02), t - 0.05, 0.5); } return near(d, r, 0.7, 2.6); } },
    kelpBladder: { n: 4, lufs: -31, make: r => mix(0.7, [thump(0.2, 420 * r.wob(0.2), 190, 0.06, 0.01), 0, 1], [bubbles(0.6, r, { n: 9, f: [500, 1700], from: 0.01, to: 0.4 }), 0, 0.6], [burst(0.05, r, 2600, 1, 0.02, 0.0005), 0, 0.5]) },
  },
  amb_vents: {
    // a black smoker: a hoarse roar with something heavy turning over in it
    ventsChimney: { lufs: -25, loop: 6, make: r => { const d = wind(8, r, { tones: [[170, 0.8, 1], [430, 0.7, 0.7], [1300, 0.6, 0.3]], rate: 2.4 }); add(d, bubbles(8, r, { n: 300, f: [110, 620] }), 0, 0.4); add(d, gain(hp(lp(noise(8, r, 'brown'), 180), 60), 0.6)); return near(d, r, 0.3, 2); } },
    // bronze running in a gutter: thick, slow, spitting
    ventsPour: { lufs: -25, loop: 5, make: r => { const d = gain(bubbles(7, r, { n: 260, f: [180, 900] }), 0.7); add(d, wind(7, r, { tones: [[260, 1, 0.7], [2600, 0.8, 0.22]], rate: 1.8 })); add(d, fire(7, r, { f: 300, snap: 16, crack: 0.8 }), 0, 0.5); return near(d, r, 0.25, 1.6); } },
    // breathes in, holds, breathes out
    ventsBellows: { lufs: -26, loop: 6, make: r => { const d = make(8), b = t => (((t % 3) + 3) % 3) / 3; add(d, gain(bp(noise(8, r, 'pink'), t => (b(t) < 0.45 ? 420 : 900), 0.8), t => { const k = b(t); return k < 0.42 ? 0.4 * Math.sin((Math.PI * k) / 0.42) : k < 0.5 ? 0 : 1.1 * Math.sin((Math.PI * (k - 0.5)) / 0.5) ** 1.4; }), 0, 1.6); for (let t = 0.05; t < 7; t += 3) { add(d, creak(1.1, r, bend([0, 46], [1, 80]), 190), t, 0.35); add(d, strike('wood', 120, r, { sec: 0.4, ring: 1.4, ms: 2.4 }), t + 1.38, 0.3); } return near(d, r, 0.35, 2); } },
    ventsHammer: { n: 3, from: 4, lufs: -27, make: r => far(mix(5, ...[0, 0.9, 1.8].slice(0, r.int(2, 3)).map(t => [strike('beam', r.in(300, 380), r, { sec: 2.4, ring: 1.1, ms: 1 }), t * r.wob(0.04), r.in(0.7, 1)]), [thump(0.8, 90, 45, 0.4), 0, 0.7]), r, 1900) },
    // steam that has found a way out: it goes on for long, or coughs, or comes up in lumps, or whistles in the crack
    ventsBurst: {
      n: 5,
      from: 4,
      lufs: -24,
      make: (r, i) => {
        const steam = (s, f, on) => gain(wind(s, r, { tones: [[f, 0.8, 1], [f * 4.6, 0.7, 0.6]], rate: 3 }), on);
        return near(D.blend(3, ...[
          () => [[steam(2.9, 240, line([0, 0], [0.08, 1], [0.9, 0.5], [2.8, 0])), 0, 0], [bubbles(2.8, r, { n: 120, f: [130, 900], to: 1.9, lean: 1.4 }), 0.05, -4], [thump(0.9, 95, 42, 0.6, 0.06), 0, -2]],
          () => [[burst(0.5, r, 620, 0.5, 0.28, 0.006), 0, 0], [thump(0.6, 120, 50, 0.3, 0.05), 0, -1], [steam(0.9, 420, line([0, 0], [0.05, 1], [0.8, 0])), 0.05, -5], [litter(1.2, r, { kind: 'stone', f: [600, 2600], n: 9, to: 0.9 }), 0.2, -11]],
          () => { const l = []; let t = 0; for (let j = 0; j < 4; j++) { l.push([thump(0.5, 150 - 16 * j, 58, 0.24, 0.05), t, -1 - 2 * j], [bubbles(0.6, r, { n: 24, f: [150, 760], to: 0.4, lean: 1.3 }), t + 0.02, -5 - 2 * j]); t += r.in(0.22, 0.44); } return l; },
          () => [[steam(2.4, 700, line([0, 0], [0.3, 0.7], [1.1, 1], [2.3, 0])), 0, 0], [gain(bp(noise(2.4, r), bend([0, 900], [0.9, 1750], [1.6, 1500], [2.3, 700]), 24), line([0, 0], [0.5, 0.6], [1.2, 1], [2.2, 0])), 0, -4], [thump(0.5, 90, 46, 0.3), 0, -9]],
          () => [[steam(2, 300, line([0, 0], [0.9, 0.35], [1.12, 1], [1.95, 0])), 0, 0], [thump(0.8, 104, 40, 0.5, 0.06), 1.08, 0], [bubbles(1.6, r, { n: 70, f: [180, 1100], to: 1.2 }), 1.1, -6], [litter(1.4, r, { kind: 'stone', f: [500, 2400], n: 14, to: 1 }), 1.2, -12]],
        ][i]()), r, 0.4, 2.2);
      },
    },
    // chain running out over a beam somewhere above
    ventsChain: { n: 3, lufs: -29, make: r => far(mix(2.8, [litter(2.4, r, { kind: 'plate', f: [700, 2600], n: r.int(34, 60), to: 2, bounce: 0.2, each: 0.1, ring: 0.25 }), 0, 1], [strike('beam', 260, r, { sec: 1, ring: 0.6 }), 2, 0.5]), r, 2600) },
    ventsSlag: { n: 3, from: 3, lufs: -31, make: r => near(mix(2.4, [fire(2.2, r, { f: 280, snap: 14, crack: 0.8 }), 0, 0.5], [litter(2, r, { kind: 'glass', f: [1400, 5200], n: r.int(8, 18), to: 1.6, each: 0.08, ring: 0.08 }), 0, 0.5]), r, 0.3, 1.8) },
  },
};

// What lives here and what happens: fish, what lies about under his feet, small things in rooms, and what goes by far off or overhead.
// Which of them are heard where, and how they move, stands in src/audio/score.js (PLACES, HAPPENS); src/audio/wild.js plays them.
import * as D from '../dsp.mjs';
const { SR, make, mix, add, gain, noise, bp, lp, hp, burst, thump, strike, modes, ring, litter, bubbles, splash, whoosh, wind, slip, line, bend, near, throat, vow, VOW, wander } = D;

const PI = Math.PI,
  // it comes and it goes: loudest at k of its time
  pass = (s, k = 0.5, sharp = 1.6) => t => Math.pow(Math.max(0, Math.sin((PI / 2) * (t < s * k ? t / (s * k) : (s - t) / (s * (1 - k))))), sharp),
  far = (x, r, f = 1400, size = 3) => near(lp(x, f, 0.5), r, 0.8, size),
  creak = (s, r, rate, f, o = {}) => ring(gain(slip(s, r, { rate, loose: o.loose || 0.14, amp: line([0, 0], [s * 0.3, 1], [s, 0]), soft: o.soft || 9 }), 0.3), modes(o.of || 'wood', f, r, { ring: o.ring || 1.5, tilt: 0.25 })),
  // one stroke of a tail: water is pushed aside and closes behind it
  flick = (r, f, s) => gain(bp(noise(s, r), bend([0, f * 1.6], [s, f * 0.55]), 1.2), t => Math.sin(PI * Math.min(1, t / s)) ** 1.5),
  // steps of somebody heavy or light, one after another
  walk = (d, r, o) => {
    for (let t = o.from; t < o.to; t += (1 / o.rate) * r.wob(0.05)) {
      const g = o.env(t) * r.in(0.6, 1);
      add(d, strike(o.on, r.in(o.f[0], o.f[1]), r, { sec: 0.3, ring: 0.8, ms: o.ms || 2.6, rough: 0.6 }), t, g);
      add(d, thump(0.2, 105, 58, 0.09), t, g * 0.8);
      if (o.scuff) add(d, burst(0.16, r, r.in(700, 1500), 0.7, 0.09, 0.03, 'pink'), t + r.in(0.05, 0.12), g * o.scuff);
    }
    return d;
  };

export default {
  moments: {
    // ───── fish. A school bolts: all the tails at once, then those that were slower to see
    fishDart: { n: 5, lufs: -27, make: r => { const d = make(0.95); for (let i = r.int(24, 38); i--; ) { const t = 0.45 * Math.pow(r(), 1.9); add(d, flick(r, r.log(620, 2700), r.in(0.022, 0.065)), t, r.in(0.25, 1) * Math.exp(-3.2 * t)); } add(d, thump(0.3, 150, 60, 0.17, 0.05), 0, 0.55); add(d, bubbles(0.9, r, { n: 7, f: [900, 2600], from: 0.05, to: 0.6 }), 0, 0.1); return near(d, r, 0.3, 1.6); } },
    fishFlick: { n: 6, lufs: -36, make: r => { const d = make(0.34); let t = 0; for (let i = r.int(1, 3); i--; t += r.in(0.05, 0.09)) add(d, flick(r, r.log(700, 2100), r.in(0.035, 0.07)), t, r.in(0.5, 1)); return near(d, r, 0.25, 1.4); } },
    // …and when nothing is the matter: many small tails, never together
    fishRound: { far: true, lufs: -35, loop: 6, make: r => { const d = make(8.4), a = wander(r, 0.9), b = wander(r, 0.7); for (let t = 0; t < 8.3; t += r.in(0.004, 0.017)) add(d, flick(r, r.log(620, 2300) * (1 + 0.25 * b(t)), r.in(0.035, 0.09)), t, r.in(0.15, 1) ** 1.3 * (0.75 + 0.25 * a(t))); return d; } },
    // ───── small things in rooms. Somebody seems to stand on the boards overhead
    nearPlank: { far: true, n: 4, lufs: -28, make: r => near(mix(2.3, [creak(0.95, r, bend([0, 48], [0.7, 92]), r.in(150, 215)), 0, 1], [thump(0.3, 92, 52, 0.14), 0.04, 0.9], [creak(0.75, r, bend([0, 84], [0.6, 42]), r.in(170, 240)), r.in(0.95, 1.3), 0.7], [litter(1, r, { kind: 'stone', f: [2600, 7000], n: 12, to: 0.8, each: 0.02, ring: 0.25 }), 1, 0.14]), r, 0.45, 2.2) },
    // water that has stood in the bottom of a hull for ninety years, and still knows the tide
    nearBilge: { far: true, n: 3, lufs: -29, make: r => near(lp(mix(2.8, [splash(1, r, 0.5), 0.1, 0.8], [gain(bubbles(2.4, r, { n: 46, f: [240, 1100], to: 2.2 }), pass(2.4, 0.3)), 0, 0.9], [splash(0.9, r, 0.3), r.in(1.1, 1.5), 0.6], [thump(0.5, 120, 60, 0.25, 0.06), 0.1, 0.6]), 1900, 0.6), r, 0.7, 2) },
    // small claws in a hurry, stopping to listen
    nearClaws: { far: true, n: 5, lufs: -31, make: r => { const d = make(1.75); let t = 0; for (let run = r.int(2, 3); run--; t += r.in(0.14, 0.3)) for (let i = r.int(5, 10); i-- && t < 1.65; t += r.in(0.034, 0.058)) add(d, strike(r.of(['shell', 'wood']), r.log(1500, 4300), r, { sec: 0.05, ring: 0.5, ms: 0.3, rough: 0.6 }), t, r.in(0.35, 1)); return near(d, r, 0.35, 1.8); } },
    nearPew: { far: true, n: 3, lufs: -29, make: r => near(mix(1.9, [creak(0.6, r, bend([0, 60], [0.5, 130]), r.in(210, 280)), 0, 0.9], [strike('wood', r.in(140, 175), r, { sec: 0.6, ring: 1.6, ms: 2.4 }), 0.5, 0.9], [burst(0.4, r, 900, 0.6, 0.22, 0.05, 'pink'), 0.52, 0.5], [creak(0.35, r, bend([0, 120], [0.3, 70]), 330), r.in(1, 1.3), 0.35]), r, 0.5, 2.6) },
    // a pipe speaks by itself: the lips first, then the note, and the wind runs out under it. E, B and the E above; the Shoal has it lower, in D
    nearPipe: { far: true, n: 3, lufs: -31, make: (r, i) => { const f = [164.8, 246.9, 329.6][i], s = 3.1, e = line([0, 0], [0.12, 0.7], [0.5, 1], [1.9, 0.8], [3, 0]), drop = line([0, 1], [1.7, 1], [3, 0.985]), d = make(s + 0.5); for (const [k, g] of [[1, 1], [2, 0.42], [3, 0.3], [4, 0.1], [5, 0.12]]) { let p = 0; const w = wander(r, 5), o = make(s); for (let q = 0; q < o.length; q++) { const t = q / SR; p += (2 * PI * f * k * drop(t) * (1 + 0.0012 * w(t))) / SR; o[q] = g * Math.sin(p) * e(t); } add(d, o); } add(d, gain(bp(noise(s, r), f * 4, 3), t => 0.35 * e(t) + 1.6 * Math.exp(-t * 26)), 0, 0.5); return near(d, r, 0.7, 3.4); } },
    // a gutter lets go of what it held
    nearGutter: { far: true, n: 3, lufs: -30, make: r => { const s = r.in(2.5, 3.3), e = pass(s, 0.22, 1.2); return near(mix(s + 0.3, [gain(bubbles(s, r, { n: 210, f: [480, 2600] }), e), 0, 0.8], [gain(bp(noise(s, r), t => 1500 + 500 * Math.sin(t * 9), 0.7), e), 0, 0.7], [splash(0.7, r, 0.4), 0.12, 0.7]), r, 0.4, 1.8); } },
    // pebbles go over the edge. Nobody hears them arrive
    nearScree: { far: true, n: 4, lufs: -29, make: r => near(gain(litter(1.8, r, { kind: 'stone', f: [800, 3600], n: r.int(11, 20), to: 1.5, lean: 0.95, each: 0.07, ring: 0.9, bounce: 0.35 }), line([0, 1], [0.9, 0.7], [1.7, 0])), r, 0.35, 2) },
    // wet canvas, once or twice, and the line that holds it
    nearSail: { far: true, n: 4, lufs: -29, make: r => { const d = make(1.7); let t = 0.02; for (let i = r.int(2, 3); i--; t += r.in(0.28, 0.5)) { const g = r.in(0.5, 1); add(d, burst(0.3, r, r.in(480, 820), 0.6, 0.15, 0.007, 'pink'), t, g * 1.5); add(d, burst(0.1, r, 2300, 0.7, 0.03, 0.002), t, g * 0.3); add(d, thump(0.25, 130, 62, 0.12), t, g * 0.7); } add(d, creak(0.5, r, bend([0, 160], [0.4, 90]), 420, { loose: 0.3 }), r.in(0.7, 1), 0.3); return near(d, r, 0.4, 2.2); } },
  },
  amb_shoal: {
    // pebbles and shells underfoot (docs/GROUND.md)
    underShingle: { n: 9, lufs: -30, make: r => { const d = litter(0.36, r, { kind: 'stone', f: [800, 4600], n: r.int(20, 32), to: 0.19, lean: 1.2, each: 0.045, ring: 0.7, bounce: 0.1 }); add(d, burst(0.2, r, 2500, 0.6, 0.11, 0.012), 0, 0.4); if (r() < 0.5) { const t = r.in(0.01, 0.08); add(d, strike('shell', r.log(1700, 3400), r, { sec: 0.12, ring: 0.9, ms: 0.2, rough: 0.7 }), t, 1); add(d, burst(0.04, r, 4300, 0.9, 0.016, 0.0004), t, 0.9); } return d; } },
    // a ray, larger than a boat: one beat of its wings, and seldom a word
    rayBeat: { n: 7, lufs: -30, make: (r, i) => { const w = i - 3, s = r.in(1.5, 1.8), d = whoosh(s, r, { at: [0.42, 0.3, 0.56, 0.42][Math.max(0, w)], f: [[110, 160, 80, 130][Math.max(0, w)], r.in(360, 470) * [1, 1.35, 0.72, 1][Math.max(0, w)]], q: 0.8, edge: 0.16, low: 1.1, sharp: [1.7, 1.3, 2.1, 1.7][Math.max(0, w)] }); if (w === 1) add(d, whoosh(0.8, r, { at: 0.4, f: [140, 620], q: 0.7, edge: 0.2, low: 0.6, sharp: 1.6 }), 0.72, 0.7); if (w === 2) for (let t = 0.6; t < 1.15; t += r.in(0.035, 0.06)) add(d, burst(0.12, r, r.in(300, 560), 0.8, 0.05, 0.006), t, r.in(0.25, 0.6) * D.top(d)); add(d, gain(bubbles(s, r, { n: w === 3 ? 38 : 9, f: [500, w === 3 ? 2600 : 1500], from: 0.5, to: s * 0.9 }), w === 3 ? 0.34 : 0.1)); return near(d, r, 0.45, 2.8); } },
    rayCall: { n: 3, lufs: -31, make: r => { const a = r.in(98, 118), s = 3.4; return far(mix(s + 0.4, [throat(s, r, { f0: bend([0, a], [0.7, a * 1.5], [1.7, a * 1.42], [3.2, a * 0.8]), form: t => vow('oo', 'oh', 0.5 + 0.5 * Math.sin(t)), env: line([0, 0], [0.5, 0.8], [1.6, 1], [3.3, 0]), vib: 0.008, vibRate: 4, n: 16 }), 0, 1], [gain(bp(noise(s, r), bend([0, 420], [0.8, 760], [3.2, 340]), 3), pass(s, 0.4)), 0, 1.2]), r, 1500); } },
    // a stone goes down a well: two walls, a long nothing, water
    nearPlumb: { n: 3, lufs: -28, make: r => { const d = make(4.2); let t = 0.02, g = 1; for (let i = r.int(2, 4); i--; t += r.in(0.18, 0.34), g *= 0.62) add(d, lp(strike('stone', r.log(700, 1700), r, { sec: 0.2, ring: 1.3, ms: 0.5 }), 5200 * g), t, g); add(d, lp(splash(1.4, r, 1.2), 950, 0.7), t + r.in(0.6, 0.9), 0.55); return near(d, r, 0.8, 3.8); } },
    // a rib as long as a street finds that it can sink a little further
    nearRib: { n: 3, lufs: -26, make: r => near(mix(3.2, [creak(1.8, r, bend([0, 15], [1.1, 44], [1.8, 24]), r.in(88, 124), { ring: 2.4 }), 0, 1], [thump(0.9, 74, 36, 0.6, 0.05), 1.3, 1], [litter(1.6, r, { kind: 'shell', f: [900, 3800], n: 16, to: 1.3, each: 0.06, bounce: 0.3 }), 1.35, 0.35]), r, 0.6, 3.4) },
    // ───── overhead, in the sea that hangs there: a keel goes by and drags its chain, a school like weather, and drops that it lets fall
    shoalHull: { n: 3, lufs: -21, make: r => { const s = 8.4, e = pass(s, 0.5, 0.8), d = gain(wind(s, r, { tones: [[125, 0.8, 1.2], [330, 0.8, 0.5], [950, 0.7, 0.22]], rate: 0.9 }), e); for (let t = r.in(0.9, 1.6); t < 6.4; t += r.in(1.3, 2.2)) add(d, creak(r.in(1.4, 2.2), r, bend([0, r.in(12, 22)], [1, r.in(30, 58)], [2.2, 18]), r.in(70, 112), { ring: 2.4 }), t, 0.85 * e(t + 0.8)); for (let t = r.in(2, 3); t < 6; t += r.in(0.5, 1.4)) add(d, strike('plate', r.in(420, 900), r, { sec: 0.5, ring: 0.5, ms: 0.9 }), t, 0.14 * e(t)); return far(d, r, 1700, 3.6); } },
    shoalHerd: { n: 2, lufs: -24, make: r => { const s = 6.2, e = pass(s, 0.48, 1), d = make(s + 0.3); for (let t = 0.1; t < s - 0.1; t += r.in(0.002, 0.014)) add(d, flick(r, r.log(380, 1500), r.in(0.04, 0.1)), t, r.in(0.1, 1) ** 2 * e(t)); add(d, gain(wind(s, r, { tones: [[150, 0.8, 1], [420, 0.8, 0.5]], rate: 1.2 }), e), 0, 0.9); return far(d, r, 2300); } },
    shoalCurtain: { n: 3, lufs: -26, make: r => { const s = 5.6, e = pass(s, 0.45, 0.8), d = make(s + 0.2); add(d, gain(bubbles(s, r, { n: 560, f: [800, 4300] }), e), 0, 0.8); add(d, gain(litter(s, r, { kind: 'stone', f: [1600, 6000], n: 150, to: s - 0.1, lean: 1, each: 0.02, ring: 0.3 }), e), 0, 0.5); add(d, gain(bp(noise(s, r), 3400, 0.6), e), 0, 0.16); return near(d, r, 0.5, 2.6); } },
  },
  amb_parish: {
    // crockery and fish bones underfoot
    underWrack: { n: 9, lufs: -30, make: r => { const d = litter(0.42, r, { kind: 'pot', f: [1150, 3900], n: r.int(3, 6), to: 0.17, lean: 1.1, each: 0.16, ring: 0.26 }); add(d, litter(0.3, r, { kind: 'shell', f: [1900, 6000], n: r.int(10, 18), to: 0.18, lean: 1.2, each: 0.04, ring: 0.35 }), 0, 0.8); return add(d, burst(0.16, r, 1800, 0.6, 0.08, 0.01), 0, 0.5); } },
    // several people walk to a church that is not there any more. One of them says the words, and one rings
    parishLitany: { n: 2, lufs: -24, make: (r, i) => { const s = 10.5, e = pass(s, 0.5, 0.9), d = make(s + 0.4); for (let k = 0; k < 6; k++) walk(d, r, { on: 'stone', f: [170, 300], rate: r.in(1.45, 1.75), from: r.in(0.1, 0.7), to: s - 0.4, env: t => 0.62 * e(t), ms: 3.4, scuff: 0.5 }); for (const [f, g] of [[82.4, 1], [123.5, 0.7], [164.8, 0.35]]) { const v = r.in(2.9, 3.4), q = r() * 6, w = wander(r, v), of = ['oh', 'ah', 'er', 'oo']; add(d, throat(s, r, { f0: t => f * (t % 3.4 > 2.6 ? 0.944 : 1), form: t => vow(of[Math.floor(t * v + q) % 4], of[Math.floor(t * v + q + 1) % 4], (t * v + q) % 1), env: t => e(t) * (0.35 + 0.65 * Math.abs(w(t))) * (t % 3.4 > 3 ? 0.1 : 1), breath: 0.4, n: 24 }), 0, g * 0.95); } for (const t of [2.2 + i, 6.1 + i * 0.5]) add(d, strike('bell', 659, r, { sec: 2.4, ring: 0.6, ms: 1.6 }), t, 0.3 * e(t)); return far(d, r, 1250, 3.4); } },
    // a shutter that nobody has closed since
    parishShutter: { n: 3, lufs: -27, make: r => { const d = make(3.8); let t = 0.45; add(d, creak(0.5, r, bend([0, 190], [0.4, 330]), 620, { ring: 0.8 }), 0, 0.35); for (let i = r.int(3, 4), g = 1; i--; t += r.in(0.35, 0.95), g *= r.in(0.5, 0.95)) { add(d, strike('wood', r.in(118, 150), r, { sec: 0.6, ring: 1.8, ms: 1.6 }), t, g); add(d, thump(0.3, 110, 58, 0.14), t, g * 0.8); if (r() < 0.6) add(d, creak(0.3, r, bend([0, 300], [0.25, 170]), 560, { ring: 0.7 }), t + 0.12, g * 0.22); } return far(d, r, 1900); } },
    // a handcart with one bad wheel
    parishCart: { n: 2, lufs: -24, make: r => { const s = 8, e = pass(s, 0.5, 0.8), d = make(s + 0.3), turn = r.in(1.05, 1.25); for (let t = 0.1; t < s - 0.2; t += r.in(0.07, 0.16)) add(d, strike('stone', r.log(240, 620), r, { sec: 0.16, ring: 1.1, ms: 1.2, rough: 0.6 }), t, r.in(0.2, 0.9) * e(t)); for (let t = 0.4; t < s - 0.6; t += turn) { add(d, creak(0.34, r, bend([0, 420], [0.2, 560], [0.34, 380]), 900, { ring: 0.6 }), t, 0.4 * e(t)); add(d, strike('plate', r.in(900, 1500), r, { sec: 0.3, ring: 0.3, ms: 0.6 }), t + r.in(0.3, 0.6), 0.16 * e(t)); } add(d, gain(wind(s, r, { tones: [[140, 0.9, 1]], rate: 3 }), e), 0, 0.8); return far(d, r, 1800); } },
  },
  amb_kelp: {
    // leaves underfoot, and one that slides off the others and slaps down
    underLitter: {
      n: 9,
      lufs: -30,
      make: (r, i) => {
        const w = i % 5, // crushed · pushed along · a few stiff ones · a wet heap · one that lets go of the others and slaps down
          d = make(0.42),
          g = wander(r, [38, 22, 60, 16, 30][w]),
          crackle = (n, f, to, len, lean = 1.5) => { for (let j = 0; j < n; j++) add(d, burst(0.03, r, r.log(f[0], f[1]), 1.1, r.in(len[0], len[1]), 0.0005), 0.004 + to * r() ** lean, r.in(0.15, 1) ** 1.5); },
          rustle = (a, b, s, k, at = 0.4) => add(d, gain(bp(noise(s, r), bend([0, a], [s, b]), 0.7), t => Math.sin((PI / 2) * (t < s * at ? t / (s * at) : (s - t) / (s - s * at))) * (0.3 + 0.7 * Math.abs(g(t)))), 0, k);
        [
          () => (crackle(r.int(16, 26), [1300, 6200], 0.2, [0.004, 0.014]), rustle(2900, 1500, 0.22, 0.4, 0.2)),
          () => (crackle(6, [1800, 5200], 0.3, [0.004, 0.01], 1), rustle(1400, 3300, 0.36, 0.8, 0.55)),
          () => { for (let j = r.int(3, 5), t = 0; j--; t += r.in(0.022, 0.06)) add(d, strike('wood', r.log(1500, 3600), r, { sec: 0.05, ring: 0.3, ms: 0.25, rough: 0.7 }), t, r.in(0.4, 1)), add(d, burst(0.04, r, r.log(2600, 5200), 1, 0.012, 0.0004), t, 0.8); rustle(2300, 1700, 0.2, 0.2); },
          () => (rustle(900, 520, 0.26, 1, 0.25), crackle(7, [700, 2200], 0.2, [0.012, 0.03]), add(d, bubbles(0.3, r, { n: 5, f: [600, 1800], to: 0.22 }), 0.03, 0.35)),
          () => { crackle(9, [1500, 5600], 0.09, [0.004, 0.012]); rustle(2400, 1300, 0.22, 0.35, 0.3); const t = r.in(0.2, 0.27); add(d, burst(0.12, r, r.in(700, 1100), 0.7, 0.05, 0.002), t, 0.9); add(d, burst(0.04, r, 3000, 0.8, 0.014, 0.0006), t, 0.45); },
        ][w]();
        return d;
      },
    },
    nearLeaf: { n: 5, lufs: -31, make: r => { const s = r.in(0.5, 0.95), g = wander(r, 26); return near(mix(s + 0.8, [gain(bp(noise(s, r), bend([0, 1900], [s, 820]), 0.8), t => (t / s) ** 0.7 * (0.35 + 0.65 * Math.abs(g(t)))), 0, 0.8], [burst(0.18, r, r.in(700, 1100), 0.6, 0.08, 0.003), s, 1.4], [thump(0.2, 150, 80, 0.07), s, 0.5], [bubbles(0.6, r, { n: 6, f: [700, 2400], to: 0.5 }), s, 0.25]), r, 0.4, 1.9); } },
    // something comes up for a look at him, and goes down again
    nearRise: { n: 4, lufs: -29, make: r => near(mix(1.9, [splash(0.7, r, r.in(0.3, 0.5)), 0.02, 1], [splash(0.5, r, 0.2), r.in(0.55, 0.85), 0.5], [bubbles(1.7, r, { n: 14, f: [350, 1300], from: 0.1, to: 1.4 }), 0, 0.5]), r, 0.45, 2.2) },
    nearSettle: { n: 4, lufs: -28, make: r => { const d = make(1.9); let t = 0.01; for (let i = r.int(2, 4), g = 1; i--; t += r.in(0.12, 0.4), g *= r.in(0.5, 0.85)) { add(d, strike('stone', r.in(210, 460), r, { sec: 0.4, ring: 2, ms: 1.6 }), t, g); add(d, thump(0.25, 120, 66, 0.1), t, g * 0.7); } add(d, litter(1.6, r, { kind: 'stone', f: [2600, 7600], n: 26, to: 1.3, each: 0.02, ring: 0.3 }), 0.06, 0.2); return near(d, r, 0.4, 2.2); } },
    // a flower opens that gives light, in the key of the forest
    nearGlow: { n: 3, lufs: -32, make: r => { const d = make(3.8); [587.3, 880, 1174.7].forEach((f, k) => { let p = 0; const e = pass(3 - k * 0.5, 0.4, 1.8), o = make(3 - k * 0.5), w = wander(r, 3); for (let q = 0; q < o.length; q++) { const t = q / SR; p += (2 * PI * f * (1 + 0.002 * w(t))) / SR; o[q] = Math.sin(p) * e(t); } add(d, o, 0.2 + k * r.in(0.16, 0.3), [1, 0.5, 0.28][k]); }); add(d, gain(bp(noise(3, r), 1700, 0.8), pass(3, 0.35)), 0, 0.22); return near(d, r, 0.6, 2.8); } },
    // ───── the forest. Something runs. Something lets go of its branch. Two call across a valley. A gust goes from one end to the other
    kelpRun: { n: 4, lufs: -22, make: r => { const s = r.in(2.2, 2.8), e = pass(s, 0.45, 0.8), d = make(s + 0.3); for (let t = 0.05; t < s - 0.1; ) { const g = e(t) * r.in(0.6, 1); add(d, thump(0.14, 150, 84, 0.05), t, g * 0.42); add(d, thump(0.14, 132, 76, 0.05), t + r.in(0.05, 0.07), g * 0.3); add(d, strike('wood', r.in(190, 420), r, { sec: 0.2, ring: 0.7, ms: 1.6 }), t, g * r.in(0.1, 0.45)); add(d, burst(0.16, r, r.log(1100, 3200), 0.8, r.in(0.06, 0.12), 0.02), t + r.in(0, 0.05), g * r.in(1.1, 2)); t += r.in(0.17, 0.23); } return near(lp(d, 3600, 0.6), r, 0.5, 2.4); } },
    kelpDrop: { n: 3, lufs: -25, make: r => { const hit = r.in(1.2, 1.5), d = make(hit + 1.1), w = wander(r, 13); add(d, gain(bp(noise(hit, r), bend([0, 3000], [hit, 1200]), 0.7), t => (t / hit) * (0.4 + 0.6 * Math.abs(w(t)))), 0, 0.7); for (const t of [hit * r.in(0.3, 0.45), hit * r.in(0.6, 0.8)]) { add(d, burst(0.2, r, 1500, 0.6, 0.1, 0.004), t, 0.8); add(d, strike('wood', r.in(260, 420), r, { sec: 0.25, ring: 1.1, ms: 1.2 }), t, 0.35); } add(d, thump(0.4, 115, 50, 0.2), hit, 1.3); add(d, burst(0.3, r, 700, 0.6, 0.16, 0.006, 'pink'), hit, 1); return near(lp(d, 3400, 0.6), r, 0.55, 2.8); } },
    kelpPair: { n: 3, lufs: -26, make: (r, i) => { const [a, b] = [[293.7, 220], [311.1, 293.7], [220, 233.1]][i], s = 2.3, f = bend([0, a * 0.94], [0.12, a], [0.72, a], [0.9, b], [1.9, b], [2.2, b * 0.93]), e = line([0, 0], [0.1, 0.9], [0.62, 0.8], [0.8, 0.35], [0.98, 1], [1.7, 0.7], [2.25, 0]); return far(mix(3, [throat(s, r, { f0: f, form: [[300, 160, 1], [900, 200, 0.12]], env: e, vib: 0.01, vibRate: 6, n: 8 }), 0, 1], [gain(bp(noise(s, r), t => f(t) * 2, 20), e), 0, 2.4]), r, 1700, 3.6); } },
    kelpWave: { n: 3, lufs: -25, make: r => { const s = 8, e = pass(s, 0.46, 1), d = gain(wind(s, r, { tones: [[210, 0.8, 0.8], [620, 0.7, 0.8], [1700, 0.6, 0.55], [3600, 0.6, 0.25]], rate: 1.6 }), e); for (let t = 1.2; t < 6.6; t += r.in(0.5, 1.3)) add(d, creak(r.in(0.6, 1.2), r, bend([0, r.in(40, 80)], [0.8, r.in(24, 60)]), r.in(150, 330)), t, 0.4 * e(t)); for (let i = 0; i < 26; i++) { const t = r.in(1, 6.8); add(d, burst(0.2, r, r.log(1300, 3600), 0.8, 0.1, 0.03), t, 0.5 * e(t)); } return near(lp(d, 4200, 0.5), r, 0.5, 3); } },
  },
  amb_vents: {
    // clinker underfoot
    underCinder: { n: 9, lufs: -30, make: r => { const d = litter(0.36, r, { kind: 'glass', f: [1700, 6400], n: r.int(14, 24), to: 0.2, lean: 1.3, each: 0.04, ring: 0.045 }); add(d, litter(0.3, r, { kind: 'stone', f: [560, 2900], n: r.int(14, 22), to: 0.18, lean: 1.3, each: 0.05, ring: 0.8 }), 0, 1); return add(d, burst(0.18, r, 2300, 0.6, 0.09, 0.008), 0, 0.6); } },
    // metal that was red an hour ago grows smaller, and says so
    nearTick: { n: 4, lufs: -31, make: r => { const d = make(3.6), f = r.log(1100, 2300); let t = 0.02, gap = r.in(0.09, 0.16); for (let g = 1; t < 3.3; t += gap * r.wob(0.25), gap *= r.in(1.16, 1.4), g *= 0.92) add(d, strike('plate', f * r.wob(0.02), r, { sec: 0.3, ring: 0.22, ms: 0.25, rough: 0.5 }), t, g * r.in(0.6, 1)); return near(d, r, 0.35, 1.8); } },
    nearSoot: { n: 3, lufs: -30, make: r => { const s = r.in(1.7, 2.3), e = pass(s, 0.3, 1.2), g = wander(r, 44); return near(mix(s + 0.3, [gain(bp(noise(s, r, 'pink'), bend([0, 1500], [s, 520]), 0.7), t => e(t) * (0.45 + 0.55 * Math.abs(g(t)))), 0, 1.6], [gain(litter(s, r, { kind: 'stone', f: [1200, 5200], n: 34, to: s * 0.95, lean: 1.1, each: 0.03, ring: 0.4 }), e), 0, 0.5], [thump(0.5, 88, 46, 0.3, 0.05), s * 0.8, 0.35]), r, 0.5, 2.6); } },
    // a bell in a row of bells, touched by nothing larger than the air
    nearBell: { n: 4, lufs: -31, make: (r, i) => far(hp(mix(5.6, [strike('bell', [329.6, 392, 493.9, 659.3][i], r, { sec: 5.2, ring: 0.95, ms: 3.2, rough: 0.1 }), 0, 1], [strike('bell', [493.9, 659.3, 659.3, 987.8][i], r, { sec: 4.2, ring: 0.7, ms: 2.6, rough: 0.1 }), r.in(0.5, 1.1), 0.3]), 130), r, 2600) },
    // ───── an ore cart on its rails with nobody behind it, the ground turning over, and a great one going up far away
    ventsCart: { n: 2, lufs: -22, make: r => { const s = 7.6, e = pass(s, 0.5, 0.8), d = gain(wind(s, r, { tones: [[95, 0.9, 1.1], [190, 0.9, 0.9], [520, 0.9, 0.3]], rate: 4 }), e), gap = r.in(0.56, 0.68); for (let t = 0.2; t < s - 0.4; t += gap * r.wob(0.02)) for (const [o, g] of [[0, 1], [0.085, 0.75]]) { add(d, strike('beam', r.in(310, 380), r, { sec: 0.5, ring: 0.24, ms: 0.9 }), t + o, 0.55 * g * e(t)); add(d, thump(0.2, 130, 70, 0.08), t + o, 0.6 * g * e(t)); } add(d, gain(bp(noise(s, r), t => 2100 + 160 * Math.sin(t * 2.3), 34), t => Math.max(0, Math.sin(t * 1.9)) ** 3 * e(t)), 0, 1.6); add(d, gain(litter(s, r, { kind: 'stone', f: [420, 1900], n: 80, to: s - 0.2, lean: 1, each: 0.08 }), e), 0, 0.35); return far(d, r, 2000); } },
    ventsTremor: { n: 3, lufs: -22, make: r => { const s = 5.6, e = pass(s, 0.28, 1.2), w = wander(r, 9), d = gain(hp(lp(noise(s, r, 'brown'), 120, 0.8), 38), t => e(t) * (0.7 + 0.3 * w(t))); gain(d, 1.5); add(d, gain(litter(s, r, { kind: 'glass', f: [1300, 4800], n: 70, to: s * 0.8, lean: 1.1, each: 0.05, ring: 0.08, bounce: 0.3 }), e), 0, 0.75); add(d, gain(litter(s, r, { kind: 'plate', f: [500, 1500], n: 26, to: s * 0.7, lean: 1, each: 0.2, ring: 0.25 }), e), 0, 0.8); add(d, litter(3, r, { kind: 'stone', f: [500, 3400], n: 40, to: 2.6, each: 0.05, bounce: 0.3 }), 2.2, 0.8); return near(d, r, 0.4, 2.8); } },
    ventsGreat: { n: 2, lufs: -20, make: r => { const s = 8, d = make(s); add(d, thump(2, 72, 32, 1.7, 0.12), 0.05, 0.9); add(d, gain(wind(s - 0.3, r, { tones: [[90, 0.8, 1.3], [240, 0.8, 0.8], [760, 0.7, 0.3]], rate: 2.6 }), line([0, 0], [0.5, 1], [2.2, 0.75], [7.5, 0])), 0.1, 1.2); add(d, gain(litter(s - 1.6, r, { kind: 'glass', f: [900, 3200], n: 170, to: 5.8, lean: 1.2, each: 0.06, ring: 0.1 }), 0.4), 1.6); add(d, gain(litter(s - 1.6, r, { kind: 'stone', f: [300, 1500], n: 60, to: 5, lean: 1.3, each: 0.1, bounce: 0.3 }), 0.4), 1.5); return far(d, r, 1500, 3.8); } },
  },
};

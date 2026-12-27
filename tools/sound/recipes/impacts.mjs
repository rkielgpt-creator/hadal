// What a blow sounds like once it is through the surface: what the body holds, bone, how the edge leaves it, and what lands on the floor afterwards.
// src/audio/strikes.js chooses among these from the wound itself. There is one pack for each kind of inside (INSIDE in src/core/wounds.js),
// loaded with a creature that has it: `inNAME` as the blow goes in, `outNAME` as the edge comes away.
import * as D from '../dsp.mjs';
const { SR, make, mix, blend, add, gain, noise, bp, lp, hp, burst, thump, strike, modes, ring, tap, litter, bubble, bubbles, splash, whoosh, fire, slip, line, bend, near, sat, throat, VOW, wander } = D;

// wet matter closing behind something: noise through a mouth that opens and shuts
const wet = (s, r, len, f = 700, q = 3.2) => {
  const w = wander(r, 22);
  return add(
    gain(bp(noise(s, r), t => f * Math.pow(2, 1.3 * w(t)) * (1 + t * 3), q), t => Math.max(0, 1 - t / len) ** 1.5 * (0.4 + 0.6 * Math.abs(w(t * 1.7 + 3))) * 2.4),
    bubbles(s, r, { n: 14, f: [f * 0.45, f * 3], to: len, lean: 1.3 }),
    0,
    0.5,
  );
};
// something thick let go of: it swells, holds, and lets go
const suck = (s, r, a, b, q, at) => gain(bp(noise(s, r), bend([0, a], [at, b], [s, a * 1.2]), q), line([0, 0], [at * 0.7, 0.8], [at, 1], [at + 0.05, 0.25], [s, 0]));
const tear = (s, r, f, a, b, c, len) => bp(slip(s, r, { rate: bend([0, a], [len * 0.55, b], [len, c]), to: len, loose: 0.55, amp: line([0, 0.3], [len * 0.5, 1], [len, 0]) }), f, 0.8);
const bits = (s, r, kind, f, n, to, o = {}) => litter(s, r, { kind, f, n, to, lean: 1.3, each: 0.09, ...o });
// fine dry stuff running
const grains = (s, r, f, env) => gain(add(lp(hp(noise(s, r), f * 0.7), f * 1.9), bits(s, r, 'stone', [f, f * 2.6], Math.round(70 * s), s * 0.9, { each: 0.012, lean: 1 }), 0, 0.5), env);
const drops = (s, r, n, f, o = {}) => {
  // each a tap on wet stone and the small bubble it shuts in
  const d = make(s);
  for (let i = 0; i < n; i++) {
    const t = i ? r.in(0, 1) ** (o.lean || 1.6) * (s - 0.16) : 0, // the first is why it is played
      g = r.in(0.25, 1) * (1 - (0.55 * t) / s),
      k = r.log(f[0], f[1]);
    add(d, burst(0.05, r, k * 2.1, 0.8, o.dull ? 0.035 : 0.018, 0.0004), t, g * 0.8);
    bubble(d, t + 0.004, k, g * 0.55, r.in(0.05, 0.25));
    if (o.weight) add(d, thump(0.08, 210, 120, 0.04), t, g * o.weight);
  }
  return d;
};
// another size of the same: slower, longer, deeper and duller, or the other way round
const sized = (x, k) => {
  const y = make(x.length / SR / k);
  for (let i = 0; i < y.length; i++) {
    const u = i * k,
      j = Math.floor(u);
    y[i] = (x[j] || 0) + ((x[j + 1] || 0) - (x[j] || 0)) * (u - j);
  }
  return y;
};
// an edge comes away. The first `n` takes do so as they please; then come one that is torn out, one that catches halfway, and one that will not let go
const away = (n, f) => (r, i) => {
  if (i < n) return f(r);
  if (i === n) {
    const x = gain(sized(f(r), 1.22), t => Math.exp(-t * 7));
    return blend(0.62, [x, 0, 0], [burst(0.06, r, r.in(1500, 2400), 1.1, 0.026, 0.0006), r.in(0.05, 0.08), -5], [thump(0.16, 250, 130, 0.06), 0.05, -8]);
  }
  if (i === n + 1) return mix(1.15, [gain(f(r), t => (t < 0.11 ? 1 : Math.exp(-(t - 0.11) * 42))), 0, 0.8], [f(r), r.in(0.2, 0.27), 1]);
  return gain(sized(f(r), 0.76), t => Math.exp(-t * 1.4));
};

export default {
  // ───── a drowned body: it is full of the sea, and of roe
  in_drowned: {
    inDrowned: { n: 5, lufs: -17, make: r => sat(mix(0.58, [burst(0.3, r, bend([0, 1000 * r.wob(0.2)], [0.1, 260]), 0.7, 0.13, 0.002), 0, 1.2], [bubbles(0.56, r, { n: 26, f: [230, 1500], to: 0.34, lean: 1.6 }), 0.008, 0.9], [bubbles(0.4, r, { n: r.int(10, 18), f: [1900, 4300], to: 0.18, lean: 1.2 }), 0.012, 0.32], [wet(0.55, r, r.in(0.2, 0.3)), 0.014, 0.8], [thump(0.3, 155, 72, 0.15), 0, 0.9]), 1.3) },
    outDrowned: { n: 7, lufs: -21, make: away(4, r => mix(0.85, [suck(0.4, r, 320, r.in(1100, 1700), 2.2, r.in(0.12, 0.18)), 0, 1.6], [bubbles(0.85, r, { n: 30, f: [280, 1900], from: 0.05, to: 0.7, lean: 1.4 }), 0, 0.7], [splash(0.55, r, r.in(0.3, 0.5)), 0.16, 0.45])) },
  },
  // ───── warm meat on bone
  in_meat: {
    inMeat: { n: 5, lufs: -17, make: r => sat(mix(0.5, [thump(0.35, 185, 82, 0.16), 0, 1.3], [burst(0.2, r, bend([0, 1300 * r.wob(0.2)], [0.08, 320]), 0.7, 0.08, 0.001), 0, 1.5], [tear(0.4, r, 1450, 640, 200, 110, r.in(0.11, 0.16)), 0.006, 0.8], [wet(0.45, r, 0.2, 620), 0.018, 0.75]), 1.5) },
    outMeat: { n: 7, lufs: -21, make: away(4, r => mix(0.7, [tear(0.4, r, 1200, 150, 720, 240, r.in(0.16, 0.24)), 0, 1.1], [wet(0.65, r, 0.42, 560), 0.03, 1.1], [bubbles(0.7, r, { n: 10, f: [400, 1500], from: 0.15, to: 0.6 }), 0, 0.16])) },
  },
  // ───── fat a hand deep: the blow goes round it as a wave
  in_blubber: {
    inBlubber: { n: 5, lufs: -16, make: r => { const h = r.in(9, 13); return sat(mix(0.75, [gain(thump(0.75, 128 * r.wob(0.08), 54, 0.5, 0.05), t => 0.6 + 0.4 * Math.cos(6.283 * h * t)), 0, 1.7], [burst(0.3, r, bend([0, 620], [0.1, 210]), 0.6, 0.14, 0.004), 0, 1.4], [gain(lp(wet(0.7, r, 0.45, 340, 2.4), 1500), t => 0.6 + 0.4 * Math.cos(6.283 * h * t + 1)), 0.02, 1]), 1.4); } },
    outBlubber: { n: 7, lufs: -20, make: away(4, r => { const d = mix(0.8, [suck(0.6, r, 190, r.in(560, 820), 3.4, r.in(0.26, 0.36)), 0, 2], [lp(wet(0.7, r, 0.5, 300, 2.6), 1300), 0.06, 0.8]); bubble(d, r.in(0.3, 0.38), r.in(210, 290), 0.9, 0.3); return d; }) },
  },
  // ───── clear jelly: it shivers, and shuts
  in_jelly: {
    inJelly: { n: 5, lufs: -18, make: r => { const h = r.in(15, 21), d = mix(0.6, [gain(bp(noise(0.55, r), t => bend([0, 620], [0.25, 230])(t) * (1 + 0.16 * Math.sin(6.283 * h * t)), 6), t => Math.exp(-t * 9)), 0, 3], [thump(0.3, 200, 96, 0.13), 0, 1], [strike('glass', r.in(700, 980), r, { sec: 0.3, ring: 0.12, ms: 1.6 }), 0, 0.14]); for (let i = r.int(4, 7); i--; ) bubble(d, r.in(0.01, 0.3), r.in(190, 520), r.in(0.3, 0.8), r.in(0.25, 0.5)); return d; } },
    outJelly: { n: 7, lufs: -21, make: away(4, r => { const d = mix(0.6, [suck(0.4, r, 210, r.in(850, 1250), 5, r.in(0.1, 0.16)), 0, 2.6]); for (let i = r.int(5, 9); i--; ) bubble(d, r.in(0.08, 0.45), r.log(260, 900), r.in(0.2, 0.7), r.in(0.2, 0.45)); return d; }) },
  },
  // ───── nobody in it: a shell of hide or iron with sea standing in the bottom
  in_hollow: {
    inHollow: { n: 5, lufs: -17, make: r => sat(mix(0.85, [lp(ring(tap(0.8, 1.8, r, 0.3), modes('pot', r.in(112, 168), r, { ring: 2.2, tilt: 0.8 })), 1200), 0, 1.6], [gain(bp(noise(0.5, r), r.in(190, 240), 7), t => Math.exp(-t * 11)), 0, 3], [bits(0.7, r, r.of(['wood', 'plate']), [380, 1500], 5, 0.4, { bounce: 0.6 }), 0.03, 0.22], [bubbles(0.8, r, { n: 10, f: [190, 760], from: 0.06, to: 0.5 }), 0, 0.45], [thump(0.3, 160, 88, 0.14), 0, 0.8]), 1.3) },
    outHollow: { n: 7, lufs: -22, make: away(4, r => mix(0.9, [gain(bp(noise(0.7, r), bend([0, 620], [0.5, 190]), 2.6), line([0, 0], [0.05, 1], [0.6, 0])), 0, 1.7], [bubbles(0.9, r, { n: 24, f: [240, 1300], from: 0.08, to: 0.8, lean: 1.3 }), 0, 0.36], [bits(0.8, r, 'wood', [300, 1100], 4, 0.5, { bounce: 0.7 }), 0.05, 0.2])) },
  },
  // ───── heartwood
  in_wood: {
    inWood: { n: 5, lufs: -17, make: r => { const d = mix(0.6, [strike('wood', r.in(180, 300), r, { sec: 0.5, ring: 1.4, ms: 0.7 }), 0, 1], [tear(0.4, r, 1700, 520, 90, 50, r.in(0.12, 0.2)), 0.005, 0.9], [thump(0.3, 185, 92, 0.13), 0, 1]); for (let i = r.int(2, 4), t = 0; i--; ) add(d, mix(0.1, [burst(0.05, r, r.in(2200, 4200), 0.7, 0.02, 0.0003), 0, 1], [strike('wood', r.in(420, 900), r, { sec: 0.1, ms: 0.3 }), 0, 0.6]), (t += r.in(0.02, 0.07)), r.in(0.3, 0.8)); return add(d, bits(0.58, r, 'wood', [900, 3800], 12, 0.34, { bounce: 0.3 }), 0.02, 0.35); } },
    outWood: { n: 7, lufs: -21, make: away(4, r => mix(0.75, [ring(gain(slip(0.6, r, { rate: bend([0, 50], [0.24, r.in(150, 220)]), to: r.in(0.24, 0.32), loose: 0.25, soft: 8 }), 0.32), modes('wood', r.in(230, 340), r, { ring: 1.2, tilt: 0.2 })), 0, 1], [strike('wood', r.in(300, 480), r, { sec: 0.3, ms: 0.4, ring: 1 }), 0.3, 0.7], [bits(0.7, r, 'wood', [800, 3000], 9, 0.6, { from: 0.28, bounce: 0.6 }), 0, 0.4])) },
  },
  // ───── laid rope: strand after strand
  in_rope: {
    inRope: {
      n: 6,
      lufs: -18,
      make: (r, i) => {
        // strands that give, one after the other
        const strands = (s, n, to, f = [1100, 3400]) => { const d = make(s); for (let j = 0; j < n; j++) add(d, burst(0.06, r, r.log(...f), 0.8, r.in(0.014, 0.034), 0.0004), (to * (j + r())) / n, r.in(0.35, 1)); return d; },
          saw = (s, a, b, f) => bp(slip(s, r, { rate: bend([0, a], [s * 0.8, b]), to: s * 0.85, loose: 0.6 }), f, 0.7);
        return D.blend(0.6, ...[
          () => [[thump(0.25, 175, 96, 0.12), 0, 0], [saw(0.25, 760, 170, 950), 0, -2], [strands(0.3, 6, 0.24), 0.012, -4]],
          // into the thick of a coil: it is held at once
          () => [[thump(0.3, 142, 70, 0.17), 0, 0], [burst(0.2, r, 640, 0.6, 0.07, 0.002), 0, -3], [saw(0.3, 90, 40, 420), 0.05, -9]],
          // one strand, another, and then all the rest
          () => [[strands(0.16, 3, 0.15, [1500, 2800]), 0, -4], [strands(0.12, 9, 0.05), 0.165, 0], [thump(0.2, 190, 104, 0.1), 0.17, -2]],
          // it was taut: it sings, and springs apart
          () => [[strike('wood', r.in(300, 380), r, { sec: 0.4, ring: 2.2, ms: 0.6 }), 0, 0], [strands(0.2, 5, 0.1, [2000, 4600]), 0.004, -2], [saw(0.4, 420, 60, 1500), 0.03, -9]],
          // rotten: it only gives
          () => [[burst(0.3, r, 1050, 0.5, 0.11, 0.004), 0, 0], [bits(0.5, r, 'stone', [1700, 4600], 22, 0.32, { each: 0.015 }), 0.01, -6], [thump(0.2, 160, 92, 0.1), 0, -4]],
          // wet through
          () => [[thump(0.25, 165, 88, 0.13), 0, 0], [saw(0.32, 300, 130, 620), 0, -2], [bubbles(0.45, r, { n: 18, f: [420, 2200], to: 0.34, lean: 1.4 }), 0.015, -7]],
        ][i]());
      },
    },
    outRope: { n: 7, lufs: -22, make: away(4, r => { const d = mix(0.6, [bp(slip(0.5, r, { rate: bend([0, 420], [0.35, 120]), to: 0.36, loose: 0.5, amp: line([0, 0.3], [0.1, 1], [0.36, 0]) }), 820, 0.9), 0, 1.3]); for (let i = r.int(1, 3); i--; ) { const t = r.in(0.1, 0.36); add(d, thump(0.22, r.in(150, 230), 118, 0.13, 0.05), t, 0.16); add(d, burst(0.05, r, 2300, 0.8, 0.02, 0.0004), t, 0.7); } return d; }) },
  },
  // ───── tallow and candle-ends
  in_wax: {
    inWax: { n: 4, lufs: -18, make: r => mix(0.42, [lp(strike('wood', r.in(330, 460), r, { sec: 0.35, ring: 0.6, ms: 2.4 }), 2400), 0, 1.3], [thump(0.25, 190, 104, 0.1), 0, 1.3], [bits(0.4, r, 'pot', [900, 2600], 7, 0.2, { ring: 0.1 }), 0.01, 0.35], [burst(0.15, r, 800, 0.6, 0.06, 0.003), 0, 0.8]) },
    outWax: { n: 6, lufs: -23, make: away(3, r => mix(0.5, [tear(0.35, r, 1700, 90, 250, 140, r.in(0.18, 0.26)), 0, 0.8], [suck(0.3, r, 500, 1300, 2.4, 0.14), 0, 0.9], [bits(0.5, r, 'pot', [1000, 2800], 7, 0.42, { from: 0.12, ring: 0.1, bounce: 0.5 }), 0, 0.4])) },
  },
  // ───── old bone with something still in it
  in_marrow: {
    inMarrow: { n: 5, lufs: -16, make: r => mix(0.45, [strike('wood', r.in(760, 1300), r, { sec: 0.3, ring: 0.45, ms: 0.2 }), 0, 1.2], [bits(0.4, r, 'shell', [650, 2700], 15, 0.13), 0.004, 0.8], [thump(0.25, 240, 118, 0.1), 0, 1.3], [wet(0.4, r, 0.13, 950), 0.02, 0.35], [burst(0.05, r, 3800, 0.7, 0.018, 0.0002), 0, 1]) },
    outMarrow: { n: 7, lufs: -21, make: away(4, r => mix(0.6, [ring(gain(slip(0.4, r, { rate: bend([0, 420], [0.26, 80]), to: 0.27, loose: 0.5, soft: 4 }), 0.3), modes('shell', r.in(420, 620), r, { ring: 1.2, tilt: 0.2 })), 0, 1], [bits(0.6, r, 'shell', [900, 3600], 12, 0.5, { from: 0.06, bounce: 0.6 }), 0, 0.45])) },
  },
  // ───── a statue
  in_stone: {
    inStone: { n: 4, lufs: -16, make: r => sat(mix(0.6, [strike('stone', r.in(250, 420), r, { sec: 0.3, ms: 0.5, ring: 1.6 }), 0, 1.2], [bits(0.5, r, 'stone', [380, 1900], 14, 0.16), 0, 0.9], [thump(0.3, 175, 78, 0.16), 0, 1.3], [grains(0.55, r, 2600, t => 0.25 * Math.exp(-t * 7)), 0.02, 1]), 1.3) },
    outStone: { n: 6, lufs: -22, make: away(3, r => mix(0.9, [ring(gain(slip(0.4, r, { rate: bend([0, 1300], [0.24, 420]), to: 0.24, loose: 0.6, soft: 3 }), 0.25), modes('stone', 360, r, { ring: 1.6, tilt: 0.1 })), 0, 1], [bits(0.9, r, 'stone', [700, 3600], 14, 0.75, { from: 0.08, bounce: 0.7 }), 0, 0.4])) },
  },
  // ───── a crust with fire under it: it breaks, and the sea gets in
  in_slag: {
    inSlag: { n: 5, lufs: -16, make: r => { const w = wander(r, 38); return mix(0.95, [strike('pot', r.in(240, 380), r, { sec: 0.4, ring: 0.6, ms: 0.5 }), 0, 0.9], [bits(0.6, r, 'glass', [800, 3400], 18, 0.24, { ring: 0.12 }), 0, 0.55], [thump(0.35, 170, 76, 0.18), 0, 1.3], [gain(bp(noise(0.95, r), bend([0, 3000], [0.7, 6200]), 0.6), t => Math.min(1, t / 0.03) * Math.exp(-t * 4.6) * (0.6 + 0.4 * w(t))), 0.02, 0.75]); } },
    outSlag: { n: 7, lufs: -21, make: away(4, r => { const w = wander(r, 26); return mix(1.3, [gain(bp(noise(1.3, r), bend([0, 4200], [1, 7000]), 0.6), t => Math.min(1, t / 0.05) * Math.exp(-t * 3) * (0.55 + 0.45 * w(t))), 0, 0.9], [gain(fire(1.2, r, { f: 520, snap: 46 }), t => Math.exp(-t * 2.8)), 0, 0.9], [bubbles(1.2, r, { n: 22, f: [160, 700], to: 0.9 }), 0, 0.4]); }) },
  },
  // ───── packed silt: it only gives
  in_silt: {
    // damp and close, loose, all but stone, or with something thin lying in it
    inSilt: { n: 5, lufs: -18, make: (r, i) => { const f = [560, 1150, 340, 780, 460][i] * r.wob(0.08); return blend(0.56, [burst(0.3, r, f, [0.5, 0.45, 0.9, 0.5, 0.7][i], [0.13, 0.2, 0.08, 0.1, 0.16][i], [0.003, 0.012, 0.001, 0.003, 0.006][i]), 0, 0], [thump(0.25, [160, 140, 205, 170, 128][i], [88, 82, 112, 92, 66][i], [0.12, 0.09, 0.1, 0.11, 0.17][i]), 0, [-2, -6, 1, -3, 1][i]], [grains(0.54, r, [2300, 3400, 1600, 2700, 1900][i], t => Math.exp(-t * [10, 6, 17, 9, 7][i])), 0.01, [-7, -3, -11, -8, -5][i]], ...(i === 3 ? [[bits(0.3, r, 'shell', [800, 3400], 9, 0.09), 0.004, -5]] : [])); } },
    // it runs back in: at once, in two slides, or grain by grain
    outSilt: { n: 5, lufs: -24, make: (r, i) => mix([1.1, 0.7, 1.3, 1.1, 1.5][i], [grains([1.1, 0.7, 1.3, 1.1, 1.5][i], r, [2600, 3300, 2000, 1500, 3000][i], [line([0, 0], [0.08, 0.8], [0.4, 0.5], [1.08, 0]), line([0, 0], [0.03, 1], [0.2, 0.35], [0.68, 0]), line([0, 0], [0.06, 0.7], [0.3, 0.12], [0.44, 0.1], [0.56, 0.9], [1.28, 0]), line([0, 0], [0.24, 0.9], [0.5, 0.5], [1.08, 0]), line([0, 0], [0.1, 0.35], [1.46, 0])][i]), 0, 1], [bits(1, r, 'stone', [[1200, 4200], [2000, 5200], [700, 2600], [500, 1900], [2400, 6500]][i], [6, 3, 11, 8, 22][i], 0.9, { bounce: 0.4 }), 0, [0.15, 0.1, 0.2, 0.3, 0.3][i]]) },
  },
  // ───── light kept in a skin
  in_light: {
    // the skin gives, and what it held answers: in one chord, rising, falling, or as a single high note that beats
    inLight: { n: 5, lufs: -17, make: (r, i) => { const up = [[0, 1400], [0.4, 3600]], down = [[0, 3400], [0.35, 1100]], d = mix(1.2, [thump(0.3, [210, 240, 180, 220, 260][i], [110, 128, 88, 104, 140][i], [0.13, 0.09, 0.16, 0.12, 0.08][i]), 0, 1], [gain(bp(noise(0.7, r), bend(...(i & 1 ? down : up)), [1.6, 2.6, 1.1, 1.8, 3.4][i]), t => Math.exp(-t * [7, 12, 5, 8, 10][i])), 0, 0.9]); [[880, 1175, 1397], [698, 1047, 1760], [1397, 1047, 784], [587, 880, 988], [1568, 1586, 2349]][i].forEach((f, j) => add(d, strike('glass', f * r.wob(0.012), r, { sec: 1, ring: [0.9, 0.5, 1, 0.7, 1.1][i], ms: 0.6 }), [0, 0.055, 0.07, 0.012, 0][i] * j + r.in(0, 0.012), 0.2)); return d; } },
    outLight: { n: 6, lufs: -22, make: away(3, r => near(mix(1.4, [gain(throat(1.3, r, { f0: bend([0, 440 * r.wob(0.05)], [1.2, 210]), form: VOW.oo, breath: 0.5, env: line([0, 0], [0.05, 1], [1.25, 0]) }), 1), 0, 1], ...[0, 1, 2, 3].map(i => [strike('glass', [1568, 1319, 1047, 784][i] * r.wob(0.01), r, { sec: 0.9, ring: 0.9 }), 0.05 + i * r.in(0.07, 0.11), 0.12])), r, 0.3, 2)) },
  },
  core: {
    // ───── surfaces that only had a neighbour's sound
    // stretched, thick, sewn (the thread goes stitch by stitch), or hanging loose
    cutLeather: { n: 5, lufs: -17, make: (r, i) => { const [a, b, to, f, thud] = [[1100, 340, 0.16, 1250, 195], [560, 150, 0.21, 820, 158], [1500, 620, 0.11, 1900, 220], [880, 260, 0.18, 1100, 180], [420, 720, 0.24, 1450, 145]][i], d = mix(0.5, [bp(slip(0.4, r, { rate: bend([0, a], [to, b]), to: to * r.wob(0.1), loose: 0.55 }), f, 0.8), 0, 1.3], [burst(0.2, r, bend([0, 2100], [0.08, f * 0.5]), 0.8, [0.07, 0.11, 0.045, 0.07, 0.13][i], 0.002), 0, 1.2], [thump(0.25, thud, thud * 0.53, [0.1, 0.14, 0.07, 0.1, 0.12][i]), 0.004, [0.9, 1.3, 0.7, 0.9, 0.5][i]]); if (i === 3) for (let j = 0, t = 0.016; j < 6; j++, t += r.in(0.017, 0.03)) add(d, burst(0.04, r, r.log(1900, 4200), 1.2, 0.012, 0.0004), t, r.in(0.5, 1.1)); return d; } },
    cutWax: { n: 3, lufs: -18, make: r => mix(0.36, [burst(0.2, r, bend([0, 2600], [0.1, 900]), 1, 0.08, 0.003), 0, 1.1], [thump(0.2, 220, 124, 0.09), 0, 1], [bits(0.34, r, 'pot', [1300, 3300], 7, 0.16, { ring: 0.08 }), 0.008, 0.35]) },
    cutTar: { n: 3, lufs: -17, make: r => mix(0.6, [suck(0.45, r, 260, 780, 2.6, r.in(0.12, 0.18)), 0, 1.5], [thump(0.3, 150, 82, 0.15), 0, 1.2], [lp(wet(0.55, r, 0.4, 330, 2.6), 1500), 0.02, 1]) },
    cutSilt: { n: 4, lufs: -19, make: (r, i) => blend(0.46, [burst(0.25, r, [900, 1700, 520, 1200][i] * r.wob(0.1), [0.5, 0.8, 0.6, 0.45][i], [0.1, 0.06, 0.14, 0.17][i], [0.003, 0.001, 0.006, 0.014][i]), 0, 0], [grains(0.44, r, [2600, 3600, 1700, 3000][i], t => Math.exp(-t * [12, 20, 8, 7][i])), 0, [-3, -6, -5, 0][i]], [thump(0.2, 170, 92, 0.09), 0, [-9, -14, -1, -8][i]]) },
    crackSlag: { n: 3, lufs: -15, make: r => mix(0.6, [strike('pot', r.in(360, 560), r, { sec: 0.4, ring: 0.5, ms: 0.3 }), 0, 1], [bits(0.55, r, 'glass', [1100, 4800], 24, 0.34, { ring: 0.1, bounce: 0.3 }), 0.004, 0.7], [burst(0.06, r, 4400, 0.6, 0.026, 0.0002), 0, 1], [thump(0.25, 230, 110, 0.1), 0, 0.9]) },
    // on the lip, on the shoulder, on the crown, where it is cracked, and with something leaning against it
    ringBronze: { n: 5, lufs: -16, make: (r, i) => { const f = [302, 366, 494, 270, 418][i] * r.wob(0.015), d = mix(1.6, [strike('bell', f, r, { sec: 1.5, ring: [0.36, 0.26, 0.2, 0.16, 0.09][i], ms: [0.5, 0.35, 0.25, 0.7, 0.5][i], tilt: [0.5, 0.35, 0.15, 0.6, 0.4][i] }), 0, 0.8], [ring(tap(0.5, 0.3, r, 0.5), modes('plate', f * [1.7, 1.45, 1.25, 2.2, 1.6][i], r, { ring: [0.4, 0.3, 0.25, 0.6, 0.18][i], tilt: 0.3 })), 0, 0.6], [thump(0.25, 190, 96, 0.11), 0, [1, 1, 0.6, 1.2, 1.3][i]], [burst(0.04, r, 5200, 0.6, 0.018, 0.0002), 0, 1]); if (i === 3) add(d, gain(bp(noise(0.6, r), f * 6.1, 7), t => (Math.sin(6.283 * 61 * t) > 0.1 ? 1 : 0.1) * Math.exp(-t * 9) * Math.min(1, t / 0.004)), 0.004, 0.9); return d; } },
    // ───── how it met: hardly at all, or with no edge
    bash: { n: 5, lufs: -13, make: r => sat(mix(0.6, [thump(0.5, 148 * r.wob(0.1), 46, 0.28, 0.035), 0, 2], [burst(0.3, r, bend([0, 760], [0.1, 230]), 0.6, 0.13, 0.002), 0, 1.7], [bits(0.4, r, r.of(['shell', 'wood']), [340, 1300], r.int(5, 10), 0.12), 0.004, 0.6], [ring(gain(slip(0.3, r, { rate: bend([0, 60], [0.16, 180]), to: 0.17, loose: 0.3, soft: 8 }), 0.2), modes('wood', 260, r, { ring: 0.8, tilt: 0.3 })), 0.03, 0.35]), 1.7) },
    // ───── the edge finds bone, and then goes through it
    boneNick: { n: 5, lufs: -18, make: r => mix(0.34, [ring(gain(slip(0.25, r, { rate: bend([0, 1500], [0.1, 380]), to: r.in(0.06, 0.12), loose: 0.5, soft: 3 }), 0.3), modes('wood', r.in(900, 1500), r, { ring: 0.5, tilt: 0.15 })), 0, 1], [strike('wood', r.in(620, 940), r, { sec: 0.25, ring: 0.6, ms: 0.35 }), 0, 1], [thump(0.15, 250, 140, 0.07), 0, 0.7]) },
    boneSnap: { n: 4, lufs: -13, make: r => { const g = r.in(0.018, 0.05); return sat(mix(0.5, [strike('wood', r.in(520, 800), r, { sec: 0.3, ring: 0.7, ms: 0.25 }), 0, 1.4], [strike('wood', r.in(420, 700), r, { sec: 0.3, ring: 0.6, ms: 0.3 }), g, 1.1], [bits(0.45, r, 'shell', [600, 2800], 16, 0.16), g, 0.9], [thump(0.3, 230, 96, 0.13), 0, 1.6], [burst(0.05, r, 3400, 0.7, 0.02, 0.0002), 0, 1.3], [burst(0.05, r, 2700, 0.7, 0.02, 0.0002), g, 1]), 1.5); } },
    // a long cut is heard opening, end to end
    tearLong: { n: 5, lufs: -17, make: r => { const L = r.in(0.24, 0.36); return mix(0.62, [tear(0.5, r, bend([0, 1100], [L, 2600]), 260, 900, 1500, L), 0, 1.2], [gain(bp(noise(0.5, r), bend([0, 1300], [L, 3800]), 0.9), line([0, 0], [L * 0.6, 1], [L, 0.3], [L + 0.05, 0])), 0, 0.8], [wet(0.6, r, L + 0.18, 640), 0.03, 0.9]); } },
    // ───── what lands: as many seconds later as it takes to fall
    dropsBlood: { n: 5, lufs: -26, make: r => drops(0.95, r, r.int(7, 13), [420, 1300], { dull: true, weight: 0.5 }) },
    // a shower, a few large ones, or what runs off after the first
    dropsWater: { n: 8, lufs: -26, make: (r, i) => { const [n, f, lean] = i < 5 ? [r.int(12, 22), [800, 3000], 1.6] : [[5, [420, 1300], 1.1], [34, [1300, 4600], 1.9], [16, [600, 2600], 0.8]][i - 5]; return add(drops(1, r, n, f, { lean }), gain(bp(noise(1, r), 3400, 0.6), t => 0.06 * Math.exp(-t * 4))); } },
    dropsThick: { n: 4, lufs: -26, make: r => { const d = drops(0.9, r, r.int(3, 6), [230, 520], { dull: true, weight: 1.4 }); return add(d, lp(wet(0.8, r, 0.5, 300, 2.4), 1200), 0.02, 0.3); } },
    dropsSand: { n: 4, lufs: -29, make: (r, i) => mix(1.2, [grains(1.15, r, [2800, 3900, 1900, 3200][i], [line([0, 0], [0.06, 1], [0.86, 0]), line([0, 0], [0.02, 1], [0.3, 0.1], [0.5, 0]), line([0, 0], [0.05, 0.8], [0.26, 0.1], [0.36, 1], [1.1, 0]), line([0, 0], [0.4, 0.7], [1.12, 0])][i]), 0, 1], [bits(1, r, 'stone', [[1500, 5200], [900, 3000], [1200, 4600], [2600, 7000]][i], [7, 4, 9, 20][i], [0.7, 0.3, 0.8, 0.95][i], { bounce: 0.5 }), 0, 0.3]) },
    dropsSlag: { n: 4, lufs: -24, make: r => { const d = make(1.1); for (let i = r.int(3, 6); i--; ) { const t = i ? r.in(0.05, 0.6) : 0, l = r.in(0.14, 0.4); add(d, gain(bp(noise(0.5, r), r.in(4200, 7600), 0.7), u => Math.min(1, u / 0.006) * Math.exp((-6 * u) / l)), t, r.in(0.3, 1)); add(d, strike('glass', r.log(1200, 2800), r, { sec: 0.1, ring: 0.08 }), t, 0.2); } return d; } },
    dropsGlass: { n: 3, lufs: -28, make: r => near(litter(1.2, r, { kind: 'glass', f: [1400, 4200], n: r.int(6, 11), to: 0.8, each: 0.3, ring: 0.4, bounce: 0.4 }), r, 0.3, 2) },
    // ───── what he is struck with: laid over the sound of his own armour
    metClaw: { n: 4, lufs: -17, make: r => { const d = make(0.4); for (let i = 0; i < 3; i++) add(d, ring(gain(slip(0.25, r, { rate: bend([0, 2200], [0.12, 700]), to: r.in(0.08, 0.14), loose: 0.4, soft: 3 }), 0.25), modes('plate', r.in(700, 1300), r, { ring: 0.25, tilt: 0.2 })), i * r.in(0.012, 0.03), 0.7); return add(d, thump(0.2, 190, 100, 0.1), 0, 1); } },
    metTeeth: { n: 4, lufs: -16, make: r => mix(0.42, [bits(0.3, r, 'shell', [700, 2600], 9, 0.05), 0, 1], [strike('plate', r.in(500, 800), r, { sec: 0.35, ring: 0.3, ms: 0.5 }), 0.012, 0.6], [thump(0.2, 210, 105, 0.1), 0, 1.3], [ring(gain(slip(0.25, r, { rate: 700, from: 0.08, to: 0.2, loose: 0.5, soft: 3 }), 0.2), modes('plate', 900, r, { ring: 0.2 })), 0, 0.5]) },
    metWood: {
      n: 6,
      lufs: -15,
      make: (r, i) => {
        const wood = (f, o = {}) => strike('wood', f * r.wob(0.08), r, { sec: 0.4, ring: 1.6, ms: 1, ...o }),
          mail = (f, k = 0.5) => ring(tap(0.45, 0.8, r, 0.4), modes('plate', f * r.wob(0.1), r, { ring: k, tilt: 0.5 }));
        return sat(D.norm(D.blend(0.55, ...[
          () => [[wood(178), 0, 0], [mail(310), 0.002, -6], [thump(0.3, 165, 80, 0.15), 0, -1]],
          // the end of it
          () => [[wood(330, { ms: 0.5, ring: 1 }), 0, 0], [thump(0.2, 220, 118, 0.09), 0, -1], [mail(520, 0.3), 0.001, -5]],
          // along its whole length
          () => [[wood(118, { ring: 2.4, ms: 1.8 }), 0, 0], [thump(0.4, 132, 58, 0.22), 0, 0], [mail(230, 0.8), 0.004, -9]],
          // it splits
          () => [[wood(205, { ring: 1.1 }), 0, -1], [bits(0.4, r, 'wood', [900, 3400], 9, 0.2), 0.01, -4], [burst(0.05, r, 3200, 0.7, 0.016, 0.0002), 0, -3], [thump(0.3, 170, 82, 0.13), 0, -1]],
          // glancing, and again
          () => [[wood(250, { ms: 0.7 }), 0, -2], [mail(410, 0.4), 0, -3], [wood(214), 0.07, 0], [thump(0.25, 160, 82, 0.12), 0.07, -2]],
          // into leather
          () => [[thump(0.35, 150, 68, 0.17), 0, 0], [burst(0.18, r, 900, 0.6, 0.06, 0.0015), 0, -2], [wood(150, { ms: 2.4, ring: 1 }), 0, -5]],
        ][i]()), 0.9), 1.3);
      },
    },
    metIron: { n: 4, lufs: -15, make: r => sat(mix(0.8, [strike('beam', r.in(200, 270), r, { sec: 0.75, ring: 0.3, ms: 0.4 }), 0, 0.7], [ring(tap(0.7, 0.4, r, 0.5), modes('plate', r.in(300, 460), r, { ring: 0.7, tilt: 0.3 })), 0, 0.8], [thump(0.3, 170, 74, 0.15), 0, 1.2], [burst(0.04, r, 5200, 0.6, 0.02, 0.0002), 0, 1]), 1.3) },
    metFist: { n: 4, lufs: -14, make: r => sat(mix(0.6, [thump(0.5, 140, 48, 0.26, 0.035), 0, 1.9], [burst(0.25, r, bend([0, 900], [0.1, 260]), 0.6, 0.12, 0.002), 0, 1.5], [ring(tap(0.5, 2, r, 0.4), modes('plate', r.in(170, 240), r, { ring: 0.6, tilt: 0.7 })), 0, 0.9]), 1.6) },
  },
};

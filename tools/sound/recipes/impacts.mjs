// What a blow sounds like once it is through the surface: what the body holds, bone, how the edge leaves it, and what lands on the floor afterwards.
// src/audio/strikes.js chooses among these from the wound itself. There is one pack for each kind of inside (INSIDE in src/core/wounds.js),
// loaded with a creature that has it: `inNAME` as the blow goes in, `outNAME` as the edge comes away.
import * as D from '../dsp.mjs';
const { make, mix, add, gain, noise, bp, lp, hp, burst, thump, strike, modes, ring, tap, litter, bubble, bubbles, splash, whoosh, fire, slip, line, bend, near, sat, throat, VOW, wander } = D;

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

export default {
  // ───── a drowned body: it is full of the sea, and of roe
  in_drowned: {
    inDrowned: { n: 5, lufs: -17, make: r => sat(mix(0.58, [burst(0.3, r, bend([0, 1000 * r.wob(0.2)], [0.1, 260]), 0.7, 0.13, 0.002), 0, 1.2], [bubbles(0.56, r, { n: 26, f: [230, 1500], to: 0.34, lean: 1.6 }), 0.008, 0.9], [bubbles(0.4, r, { n: r.int(10, 18), f: [1900, 4300], to: 0.18, lean: 1.2 }), 0.012, 0.32], [wet(0.55, r, r.in(0.2, 0.3)), 0.014, 0.8], [thump(0.3, 155, 72, 0.15), 0, 0.9]), 1.3) },
    outDrowned: { n: 4, lufs: -21, make: r => mix(0.85, [suck(0.4, r, 320, r.in(1100, 1700), 2.2, r.in(0.12, 0.18)), 0, 1.6], [bubbles(0.85, r, { n: 30, f: [280, 1900], from: 0.05, to: 0.7, lean: 1.4 }), 0, 0.7], [splash(0.55, r, r.in(0.3, 0.5)), 0.16, 0.45]) },
  },
  // ───── warm meat on bone
  in_meat: {
    inMeat: { n: 5, lufs: -17, make: r => sat(mix(0.5, [thump(0.35, 185, 82, 0.16), 0, 1.3], [burst(0.2, r, bend([0, 1300 * r.wob(0.2)], [0.08, 320]), 0.7, 0.08, 0.001), 0, 1.5], [tear(0.4, r, 1450, 640, 200, 110, r.in(0.11, 0.16)), 0.006, 0.8], [wet(0.45, r, 0.2, 620), 0.018, 0.75]), 1.5) },
    outMeat: { n: 4, lufs: -21, make: r => mix(0.7, [tear(0.4, r, 1200, 150, 720, 240, r.in(0.16, 0.24)), 0, 1.1], [wet(0.65, r, 0.42, 560), 0.03, 1.1], [bubbles(0.7, r, { n: 10, f: [400, 1500], from: 0.15, to: 0.6 }), 0, 0.16]) },
  },
  // ───── fat a hand deep: the blow goes round it as a wave
  in_blubber: {
    inBlubber: { n: 5, lufs: -16, make: r => { const h = r.in(9, 13); return sat(mix(0.75, [gain(thump(0.75, 128 * r.wob(0.08), 54, 0.5, 0.05), t => 0.6 + 0.4 * Math.cos(6.283 * h * t)), 0, 1.7], [burst(0.3, r, bend([0, 620], [0.1, 210]), 0.6, 0.14, 0.004), 0, 1.4], [gain(lp(wet(0.7, r, 0.45, 340, 2.4), 1500), t => 0.6 + 0.4 * Math.cos(6.283 * h * t + 1)), 0.02, 1]), 1.4); } },
    outBlubber: { n: 4, lufs: -20, make: r => { const d = mix(0.8, [suck(0.6, r, 190, r.in(560, 820), 3.4, r.in(0.26, 0.36)), 0, 2], [lp(wet(0.7, r, 0.5, 300, 2.6), 1300), 0.06, 0.8]); bubble(d, r.in(0.3, 0.38), r.in(210, 290), 0.9, 0.3); return d; } },
  },
  // ───── clear jelly: it shivers, and shuts
  in_jelly: {
    inJelly: { n: 5, lufs: -18, make: r => { const h = r.in(15, 21), d = mix(0.6, [gain(bp(noise(0.55, r), t => bend([0, 620], [0.25, 230])(t) * (1 + 0.16 * Math.sin(6.283 * h * t)), 6), t => Math.exp(-t * 9)), 0, 3], [thump(0.3, 200, 96, 0.13), 0, 1], [strike('glass', r.in(700, 980), r, { sec: 0.3, ring: 0.12, ms: 1.6 }), 0, 0.14]); for (let i = r.int(4, 7); i--; ) bubble(d, r.in(0.01, 0.3), r.in(190, 520), r.in(0.3, 0.8), r.in(0.25, 0.5)); return d; } },
    outJelly: { n: 4, lufs: -21, make: r => { const d = mix(0.6, [suck(0.4, r, 210, r.in(850, 1250), 5, r.in(0.1, 0.16)), 0, 2.6]); for (let i = r.int(5, 9); i--; ) bubble(d, r.in(0.08, 0.45), r.log(260, 900), r.in(0.2, 0.7), r.in(0.2, 0.45)); return d; } },
  },
  // ───── nobody in it: a shell of hide or iron with sea standing in the bottom
  in_hollow: {
    inHollow: { n: 5, lufs: -17, make: r => sat(mix(0.85, [lp(ring(tap(0.8, 1.8, r, 0.3), modes('pot', r.in(112, 168), r, { ring: 2.2, tilt: 0.8 })), 1200), 0, 1.6], [gain(bp(noise(0.5, r), r.in(190, 240), 7), t => Math.exp(-t * 11)), 0, 3], [bits(0.7, r, r.of(['wood', 'plate']), [380, 1500], 5, 0.4, { bounce: 0.6 }), 0.03, 0.22], [bubbles(0.8, r, { n: 10, f: [190, 760], from: 0.06, to: 0.5 }), 0, 0.45], [thump(0.3, 160, 88, 0.14), 0, 0.8]), 1.3) },
    outHollow: { n: 4, lufs: -22, make: r => mix(0.9, [gain(bp(noise(0.7, r), bend([0, 620], [0.5, 190]), 2.6), line([0, 0], [0.05, 1], [0.6, 0])), 0, 1.7], [bubbles(0.9, r, { n: 24, f: [240, 1300], from: 0.08, to: 0.8, lean: 1.3 }), 0, 0.36], [bits(0.8, r, 'wood', [300, 1100], 4, 0.5, { bounce: 0.7 }), 0.05, 0.2]) },
  },
  // ───── heartwood
  in_wood: {
    inWood: { n: 5, lufs: -17, make: r => { const d = mix(0.6, [strike('wood', r.in(180, 300), r, { sec: 0.5, ring: 1.4, ms: 0.7 }), 0, 1], [tear(0.4, r, 1700, 520, 90, 50, r.in(0.12, 0.2)), 0.005, 0.9], [thump(0.3, 185, 92, 0.13), 0, 1]); for (let i = r.int(2, 4), t = 0; i--; ) add(d, mix(0.1, [burst(0.05, r, r.in(2200, 4200), 0.7, 0.02, 0.0003), 0, 1], [strike('wood', r.in(420, 900), r, { sec: 0.1, ms: 0.3 }), 0, 0.6]), (t += r.in(0.02, 0.07)), r.in(0.3, 0.8)); return add(d, bits(0.58, r, 'wood', [900, 3800], 12, 0.34, { bounce: 0.3 }), 0.02, 0.35); } },
    outWood: { n: 4, lufs: -21, make: r => mix(0.75, [ring(gain(slip(0.6, r, { rate: bend([0, 50], [0.24, r.in(150, 220)]), to: r.in(0.24, 0.32), loose: 0.25, soft: 8 }), 0.32), modes('wood', r.in(230, 340), r, { ring: 1.2, tilt: 0.2 })), 0, 1], [strike('wood', r.in(300, 480), r, { sec: 0.3, ms: 0.4, ring: 1 }), 0.3, 0.7], [bits(0.7, r, 'wood', [800, 3000], 9, 0.6, { from: 0.28, bounce: 0.6 }), 0, 0.4]) },
  },
  // ───── laid rope: strand after strand
  in_rope: {
    inRope: { n: 5, lufs: -18, make: r => { const d = mix(0.55, [thump(0.25, 175, 96, 0.12), 0, 1], [bp(slip(0.4, r, { rate: bend([0, 760], [0.2, 170]), to: 0.2, loose: 0.6 }), 950, 0.7), 0, 1]); let t = 0.012; for (let i = r.int(4, 8); i--; t += r.in(0.012, 0.055)) add(d, burst(0.06, r, r.log(1100, 3400), 0.8, r.in(0.016, 0.035), 0.0004), t, r.in(0.3, 1)); return d; } },
    outRope: { n: 4, lufs: -22, make: r => { const d = mix(0.6, [bp(slip(0.5, r, { rate: bend([0, 420], [0.35, 120]), to: 0.36, loose: 0.5, amp: line([0, 0.3], [0.1, 1], [0.36, 0]) }), 820, 0.9), 0, 1.3]); for (let i = r.int(1, 3); i--; ) { const t = r.in(0.1, 0.36); add(d, thump(0.22, r.in(150, 230), 118, 0.13, 0.05), t, 0.16); add(d, burst(0.05, r, 2300, 0.8, 0.02, 0.0004), t, 0.7); } return d; } },
  },
  // ───── tallow and candle-ends
  in_wax: {
    inWax: { n: 4, lufs: -18, make: r => mix(0.42, [lp(strike('wood', r.in(330, 460), r, { sec: 0.35, ring: 0.6, ms: 2.4 }), 2400), 0, 1.3], [thump(0.25, 190, 104, 0.1), 0, 1.3], [bits(0.4, r, 'pot', [900, 2600], 7, 0.2, { ring: 0.1 }), 0.01, 0.35], [burst(0.15, r, 800, 0.6, 0.06, 0.003), 0, 0.8]) },
    outWax: { n: 3, lufs: -23, make: r => mix(0.5, [tear(0.35, r, 1700, 90, 250, 140, r.in(0.18, 0.26)), 0, 0.8], [suck(0.3, r, 500, 1300, 2.4, 0.14), 0, 0.9], [bits(0.5, r, 'pot', [1000, 2800], 7, 0.42, { from: 0.12, ring: 0.1, bounce: 0.5 }), 0, 0.4]) },
  },
  // ───── old bone with something still in it
  in_marrow: {
    inMarrow: { n: 5, lufs: -16, make: r => mix(0.45, [strike('wood', r.in(760, 1300), r, { sec: 0.3, ring: 0.45, ms: 0.2 }), 0, 1.2], [bits(0.4, r, 'shell', [650, 2700], 15, 0.13), 0.004, 0.8], [thump(0.25, 240, 118, 0.1), 0, 1.3], [wet(0.4, r, 0.13, 950), 0.02, 0.35], [burst(0.05, r, 3800, 0.7, 0.018, 0.0002), 0, 1]) },
    outMarrow: { n: 4, lufs: -21, make: r => mix(0.6, [ring(gain(slip(0.4, r, { rate: bend([0, 420], [0.26, 80]), to: 0.27, loose: 0.5, soft: 4 }), 0.3), modes('shell', r.in(420, 620), r, { ring: 1.2, tilt: 0.2 })), 0, 1], [bits(0.6, r, 'shell', [900, 3600], 12, 0.5, { from: 0.06, bounce: 0.6 }), 0, 0.45]) },
  },
  // ───── a statue
  in_stone: {
    inStone: { n: 4, lufs: -16, make: r => sat(mix(0.6, [strike('stone', r.in(250, 420), r, { sec: 0.3, ms: 0.5, ring: 1.6 }), 0, 1.2], [bits(0.5, r, 'stone', [380, 1900], 14, 0.16), 0, 0.9], [thump(0.3, 175, 78, 0.16), 0, 1.3], [grains(0.55, r, 2600, t => 0.25 * Math.exp(-t * 7)), 0.02, 1]), 1.3) },
    outStone: { n: 3, lufs: -22, make: r => mix(0.9, [ring(gain(slip(0.4, r, { rate: bend([0, 1300], [0.24, 420]), to: 0.24, loose: 0.6, soft: 3 }), 0.25), modes('stone', 360, r, { ring: 1.6, tilt: 0.1 })), 0, 1], [bits(0.9, r, 'stone', [700, 3600], 14, 0.75, { from: 0.08, bounce: 0.7 }), 0, 0.4]) },
  },
  // ───── a crust with fire under it: it breaks, and the sea gets in
  in_slag: {
    inSlag: { n: 5, lufs: -16, make: r => { const w = wander(r, 38); return mix(0.95, [strike('pot', r.in(240, 380), r, { sec: 0.4, ring: 0.6, ms: 0.5 }), 0, 0.9], [bits(0.6, r, 'glass', [800, 3400], 18, 0.24, { ring: 0.12 }), 0, 0.55], [thump(0.35, 170, 76, 0.18), 0, 1.3], [gain(bp(noise(0.95, r), bend([0, 3000], [0.7, 6200]), 0.6), t => Math.min(1, t / 0.03) * Math.exp(-t * 4.6) * (0.6 + 0.4 * w(t))), 0.02, 0.75]); } },
    outSlag: { n: 4, lufs: -21, make: r => { const w = wander(r, 26); return mix(1.3, [gain(bp(noise(1.3, r), bend([0, 4200], [1, 7000]), 0.6), t => Math.min(1, t / 0.05) * Math.exp(-t * 3) * (0.55 + 0.45 * w(t))), 0, 0.9], [gain(fire(1.2, r, { f: 520, snap: 46 }), t => Math.exp(-t * 2.8)), 0, 0.9], [bubbles(1.2, r, { n: 22, f: [160, 700], to: 0.9 }), 0, 0.4]); } },
  },
  // ───── packed silt: it only gives
  in_silt: {
    inSilt: { n: 4, lufs: -18, make: r => mix(0.5, [burst(0.3, r, r.in(480, 680), 0.5, 0.13, 0.003), 0, 1.6], [thump(0.25, 160, 88, 0.12), 0, 1], [grains(0.48, r, 2300, t => 0.5 * Math.exp(-t * 10)), 0.01, 1]) },
    outSilt: { n: 3, lufs: -24, make: r => mix(1.1, [grains(1.1, r, 2600, line([0, 0], [0.08, 0.8], [0.4, 0.5], [1.08, 0])), 0, 1], [bits(1, r, 'stone', [1200, 4200], 6, 0.9, { bounce: 0.4 }), 0, 0.15]) },
  },
  // ───── light kept in a skin
  in_light: {
    inLight: { n: 4, lufs: -17, make: r => { const d = mix(1.1, [thump(0.3, 210, 110, 0.13), 0, 1], [gain(bp(noise(0.6, r), bend([0, 1400], [0.4, 3600]), 1.6), t => Math.exp(-t * 7)), 0, 0.9]); for (const f of [880, 1175, 1397]) add(d, strike('glass', f * r.wob(0.03), r, { sec: 1, ring: 0.9, ms: 0.6 }), r.in(0, 0.03), 0.2); return d; } },
    outLight: { n: 3, lufs: -22, make: r => near(mix(1.4, [gain(throat(1.3, r, { f0: bend([0, 440 * r.wob(0.05)], [1.2, 210]), form: VOW.oo, breath: 0.5, env: line([0, 0], [0.05, 1], [1.25, 0]) }), 1), 0, 1], ...[0, 1, 2, 3].map(i => [strike('glass', [1568, 1319, 1047, 784][i] * r.wob(0.01), r, { sec: 0.9, ring: 0.9 }), 0.05 + i * r.in(0.07, 0.11), 0.12])), r, 0.3, 2) },
  },
  core: {
    // ───── surfaces that only had a neighbour's sound
    cutLeather: { n: 4, lufs: -17, make: r => mix(0.42, [bp(slip(0.36, r, { rate: bend([0, 1100], [0.16, 340]), to: r.in(0.13, 0.19), loose: 0.55 }), 1250, 0.8), 0, 1.3], [burst(0.2, r, bend([0, 2100], [0.08, 600]), 0.8, 0.07, 0.002), 0, 1.2], [thump(0.25, 195, 104, 0.1), 0.004, 0.9]) },
    cutWax: { n: 3, lufs: -18, make: r => mix(0.36, [burst(0.2, r, bend([0, 2600], [0.1, 900]), 1, 0.08, 0.003), 0, 1.1], [thump(0.2, 220, 124, 0.09), 0, 1], [bits(0.34, r, 'pot', [1300, 3300], 7, 0.16, { ring: 0.08 }), 0.008, 0.35]) },
    cutTar: { n: 3, lufs: -17, make: r => mix(0.6, [suck(0.45, r, 260, 780, 2.6, r.in(0.12, 0.18)), 0, 1.5], [thump(0.3, 150, 82, 0.15), 0, 1.2], [lp(wet(0.55, r, 0.4, 330, 2.6), 1500), 0.02, 1]) },
    cutSilt: { n: 3, lufs: -19, make: r => mix(0.4, [burst(0.25, r, 900, 0.5, 0.1, 0.003), 0, 1.4], [grains(0.38, r, 2600, t => 0.6 * Math.exp(-t * 12)), 0, 1]) },
    crackSlag: { n: 3, lufs: -15, make: r => mix(0.6, [strike('pot', r.in(360, 560), r, { sec: 0.4, ring: 0.5, ms: 0.3 }), 0, 1], [bits(0.55, r, 'glass', [1100, 4800], 24, 0.34, { ring: 0.1, bounce: 0.3 }), 0.004, 0.7], [burst(0.06, r, 4400, 0.6, 0.026, 0.0002), 0, 1], [thump(0.25, 230, 110, 0.1), 0, 0.9]) },
    ringBronze: { n: 4, lufs: -16, make: r => mix(1.5, [strike('bell', r.in(300, 470), r, { sec: 1.45, ring: 0.3, ms: 0.5 }), 0, 0.8], [ring(tap(0.5, 0.3, r, 0.5), modes('plate', r.in(520, 760), r, { ring: 0.4, tilt: 0.3 })), 0, 0.6], [thump(0.25, 190, 96, 0.11), 0, 1], [burst(0.04, r, 5200, 0.6, 0.018, 0.0002), 0, 1]) },
    // ───── how it met: hardly at all, or with no edge
    nick: { n: 5, lufs: -21, make: r => mix(0.24, [burst(0.2, r, bend([0, 5600 * r.wob(0.2)], [0.07, 2100]), 1, r.in(0.05, 0.08), 0.003), 0, 1.4], [bp(slip(0.2, r, { rate: 1100, to: r.in(0.04, 0.07), loose: 0.5 }), 2600, 0.9), 0, 0.6]) },
    bash: { n: 5, lufs: -13, make: r => sat(mix(0.6, [thump(0.5, 148 * r.wob(0.1), 46, 0.28, 0.035), 0, 2], [burst(0.3, r, bend([0, 760], [0.1, 230]), 0.6, 0.13, 0.002), 0, 1.7], [bits(0.4, r, r.of(['shell', 'wood']), [340, 1300], r.int(5, 10), 0.12), 0.004, 0.6], [ring(gain(slip(0.3, r, { rate: bend([0, 60], [0.16, 180]), to: 0.17, loose: 0.3, soft: 8 }), 0.2), modes('wood', 260, r, { ring: 0.8, tilt: 0.3 })), 0.03, 0.35]), 1.7) },
    // ───── the edge finds bone, and then goes through it
    boneNick: { n: 5, lufs: -18, make: r => mix(0.34, [ring(gain(slip(0.25, r, { rate: bend([0, 1500], [0.1, 380]), to: r.in(0.06, 0.12), loose: 0.5, soft: 3 }), 0.3), modes('wood', r.in(900, 1500), r, { ring: 0.5, tilt: 0.15 })), 0, 1], [strike('wood', r.in(620, 940), r, { sec: 0.25, ring: 0.6, ms: 0.35 }), 0, 1], [thump(0.15, 250, 140, 0.07), 0, 0.7]) },
    boneSnap: { n: 4, lufs: -13, make: r => { const g = r.in(0.018, 0.05); return sat(mix(0.5, [strike('wood', r.in(520, 800), r, { sec: 0.3, ring: 0.7, ms: 0.25 }), 0, 1.4], [strike('wood', r.in(420, 700), r, { sec: 0.3, ring: 0.6, ms: 0.3 }), g, 1.1], [bits(0.45, r, 'shell', [600, 2800], 16, 0.16), g, 0.9], [thump(0.3, 230, 96, 0.13), 0, 1.6], [burst(0.05, r, 3400, 0.7, 0.02, 0.0002), 0, 1.3], [burst(0.05, r, 2700, 0.7, 0.02, 0.0002), g, 1]), 1.5); } },
    // a long cut is heard opening, end to end
    tearLong: { n: 5, lufs: -17, make: r => { const L = r.in(0.24, 0.36); return mix(0.62, [tear(0.5, r, bend([0, 1100], [L, 2600]), 260, 900, 1500, L), 0, 1.2], [gain(bp(noise(0.5, r), bend([0, 1300], [L, 3800]), 0.9), line([0, 0], [L * 0.6, 1], [L, 0.3], [L + 0.05, 0])), 0, 0.8], [wet(0.6, r, L + 0.18, 640), 0.03, 0.9]); } },
    // ───── what lands: as many seconds later as it takes to fall
    dropsBlood: { n: 5, lufs: -26, make: r => drops(0.95, r, r.int(7, 13), [420, 1300], { dull: true, weight: 0.5 }) },
    dropsWater: { n: 5, lufs: -26, make: r => add(drops(1, r, r.int(12, 22), [800, 3000]), gain(bp(noise(1, r), 3400, 0.6), t => 0.06 * Math.exp(-t * 4))) },
    dropsThick: { n: 4, lufs: -26, make: r => { const d = drops(0.9, r, r.int(3, 6), [230, 520], { dull: true, weight: 1.4 }); return add(d, lp(wet(0.8, r, 0.5, 300, 2.4), 1200), 0.02, 0.3); } },
    dropsSand: { n: 3, lufs: -29, make: r => mix(0.9, [grains(0.88, r, 2800, line([0, 0], [0.06, 1], [0.86, 0])), 0, 1], [bits(0.9, r, 'stone', [1500, 5200], 7, 0.7, { bounce: 0.5 }), 0, 0.3]) },
    dropsSlag: { n: 4, lufs: -24, make: r => { const d = make(1.1); for (let i = r.int(3, 6); i--; ) { const t = i ? r.in(0.05, 0.6) : 0, l = r.in(0.14, 0.4); add(d, gain(bp(noise(0.5, r), r.in(4200, 7600), 0.7), u => Math.min(1, u / 0.006) * Math.exp((-6 * u) / l)), t, r.in(0.3, 1)); add(d, strike('glass', r.log(1200, 2800), r, { sec: 0.1, ring: 0.08 }), t, 0.2); } return d; } },
    dropsGlass: { n: 3, lufs: -28, make: r => near(litter(1.2, r, { kind: 'glass', f: [1400, 4200], n: r.int(6, 11), to: 0.8, each: 0.3, ring: 0.4, bounce: 0.4 }), r, 0.3, 2) },
    // ───── what he is struck with: laid over the sound of his own armour
    metClaw: { n: 4, lufs: -17, make: r => { const d = make(0.4); for (let i = 0; i < 3; i++) add(d, ring(gain(slip(0.25, r, { rate: bend([0, 2200], [0.12, 700]), to: r.in(0.08, 0.14), loose: 0.4, soft: 3 }), 0.25), modes('plate', r.in(700, 1300), r, { ring: 0.25, tilt: 0.2 })), i * r.in(0.012, 0.03), 0.7); return add(d, thump(0.2, 190, 100, 0.1), 0, 1); } },
    metTeeth: { n: 4, lufs: -16, make: r => mix(0.42, [bits(0.3, r, 'shell', [700, 2600], 9, 0.05), 0, 1], [strike('plate', r.in(500, 800), r, { sec: 0.35, ring: 0.3, ms: 0.5 }), 0.012, 0.6], [thump(0.2, 210, 105, 0.1), 0, 1.3], [ring(gain(slip(0.25, r, { rate: 700, from: 0.08, to: 0.2, loose: 0.5, soft: 3 }), 0.2), modes('plate', 900, r, { ring: 0.2 })), 0, 0.5]) },
    metWood: { n: 4, lufs: -15, make: r => sat(mix(0.5, [strike('wood', r.in(140, 220), r, { sec: 0.4, ring: 1.6, ms: 1 }), 0, 1.3], [ring(tap(0.45, 0.8, r, 0.4), modes('plate', r.in(260, 380), r, { ring: 0.5, tilt: 0.5 })), 0.002, 0.6], [thump(0.3, 165, 80, 0.15), 0, 1.3]), 1.3) },
    metIron: { n: 4, lufs: -15, make: r => sat(mix(0.8, [strike('beam', r.in(200, 270), r, { sec: 0.75, ring: 0.3, ms: 0.4 }), 0, 0.7], [ring(tap(0.7, 0.4, r, 0.5), modes('plate', r.in(300, 460), r, { ring: 0.7, tilt: 0.3 })), 0, 0.8], [thump(0.3, 170, 74, 0.15), 0, 1.2], [burst(0.04, r, 5200, 0.6, 0.02, 0.0002), 0, 1]), 1.3) },
    metFist: { n: 4, lufs: -14, make: r => sat(mix(0.6, [thump(0.5, 140, 48, 0.26, 0.035), 0, 1.9], [burst(0.25, r, bend([0, 900], [0.1, 260]), 0.6, 0.12, 0.002), 0, 1.5], [ring(tap(0.5, 2, r, 0.4), modes('plate', r.in(170, 240), r, { ring: 0.6, tilt: 0.7 })), 0, 0.9]), 1.6) },
  },
};

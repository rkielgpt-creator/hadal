// The lantern covered (src/game/dark.js), and what comes out when it is dark (src/game/wild.js). What sings here keeps to a, b and e: they belong to the keys of
// all four places.
import * as D from '../dsp.mjs';
const { make, blend, mix, add, gain, noise, bp, hp, lp, burst, thump, strike, bubble, bubbles, slip, whoosh, line, bend, wander, near, sat, SR } = D;

const { PI, sin, exp, min, max, pow } = Math,
  TAU = PI * 2,
  [A, B, E] = [440, 493.88, 659.26],
  tone = (s, f, env, shake = 0, rate = 5) => {
    const x = make(s);
    let p = 0;
    for (let i = 0; i < x.length; i++) {
      const t = i / SR;
      p += (TAU * (typeof f === 'function' ? f(t) : f) * (1 + shake * sin(TAU * rate * t))) / SR;
      x[i] = sin(p) * env(t);
    }
    return x;
  },
  die = (a, k, at = 0) => t => (t < at ? 0 : exp(-(t - at) * k) * min(1, (t - at) / a)),
  // heavy wool, waxed, that is drawn along or flung: one long rub, and the folds as they go over one another
  wool = (s, r, env, f, folds) => {
    const w = wander(r, 17),
      d = blend(s, [gain(bp(noise(s, r, 'pink'), t => f * (0.55 + 0.75 * env(t)), 0.65), t => pow(env(t), 1.4) * (1 + 0.55 * w(t))), 0, 0], [gain(lp(noise(s, r, 'brown'), 260), t => env(t) ** 2), 0, -4]),
      c = make(s);
    for (let i = 0; i < folds; i++) {
      const t = r() * s * 0.92,
        g = env(t);
      if (g > 0.04) add(c, burst(0.09, r, r.log(f * 0.45, f * 2.4), r.in(0.7, 1.5), r.in(0.016, 0.06), 0.004), t, g * r.in(0.3, 1.3));
    }
    return blend(s, [d, 0, 0], [c, 0, -3]);
  },
  // the lantern under it: brass and glass, touched by cloth
  lamp = (r, soft) => lp(mix(0.6, [strike('plate', r.in(560, 700), r, { sec: 0.55, ring: 0.5, ms: 1.2 + soft }), 0, 1], [strike('glass', r.in(1500, 1800), r, { sec: 0.4, ring: 0.3, ms: 0.6 + soft }), r.in(0.01, 0.03), 0.5]), soft ? 1900 : 6500);

export default {
  core: {
    // the cape is drawn over it: a long rub, the weight of the cloth comes down on brass, and it is dark
    cover: { n: 3, lufs: -23, make: r => { const s = 0.75, a = r.in(0.17, 0.25), e = line([0, 0], [a * 0.5, 0.65], [a, 1], [a + 0.13, 0.42], [a + 0.24, 0.3], [0.68, 0]); return near(blend(s, [wool(s, r, e, r.in(720, 940), 26), 0, 0], [lamp(r, 1.6), a + 0.05, -8], [thump(0.3, r.in(135, 160), 74, 0.13), a + 0.04, -5]), r, 0.12, 0.7); } },
    // and flung off again: the cloth cracks at once, or catches on the buckle first, or goes over his shoulder in one long wave. The ring of the lantern swings in
    // its eye, and the light comes up with a breath
    uncover: { n: 3, lufs: -20, make: (r, i) => { const s = 0.95, e = [line([0, 0], [0.045, 1], [0.13, 0.8], [0.3, 0.2], [0.55, 0]), line([0, 0], [0.03, 0.7], [0.08, 0.15], [0.12, 0.2], [0.16, 1], [0.24, 0.3], [0.5, 0]), line([0, 0], [0.12, 0.7], [0.22, 1], [0.36, 0.7], [0.58, 0])][i], crack = [0.07, 0.15, 0.24][i]; return near(blend(s, [wool(0.6, r, e, [1350, 1050, 820][i] * r.wob(0.06), [24, 18, 34][i]), 0, 0], [burst(0.12, r, bend([0, [2600, 3300, 1900][i]], [0.05, 900]), 0.7, 0.035, 0.0015), crack, [-2, 0, -5][i]], [lamp(r, 0), [0.13, 0.05, 0.3][i], [-9, -7, -10][i]], [bp(slip(0.3, r, { rate: bend([0, 260], [0.2, 420]), amp: line([0, 0.2], [0.08, 1], [0.22, 0]), to: 0.22, loose: 0.3 }), r.in(1500, 1900), 3), 0.15, -15], [gain(bp(noise(0.8, r, 'pink'), bend([0, 240], [0.2, 620], [0.8, 300]), 0.7), line([0, 0], [0.16, 1], [0.8, 0])), 0.1, -5]), r, 0.14, 0.9); } },
    // the first blow out of the dark: nobody was ready for it. It goes in low and stays in the chest
    ambush: { n: 3, lufs: -13, make: (r, i) => sat(blend(1.5, [thump(1.3, [92, 78, 104][i], [33, 29, 40][i], [0.95, 1.2, 0.6][i], 0.05), 0, 0], [thump(0.25, [230, 180, 290][i], 90, 0.1), 0, -3], [thump(0.5, 120, 48, 0.3), [0.11, 0.075, 0.16][i], [-7, -4, -10][i]], [burst(0.35, r, bend([0, [900, 620, 1500][i]], [0.12, 210]), 0.7, [0.16, 0.24, 0.09][i], 0.0008), 0, -5], [strike(['plate', 'beam', 'bell'][i], r.in(104, 118), r, { sec: 1.4, ring: 2.2, ms: 5, tilt: 0.9 }), 0.006, -9], [gain(bp(noise(1.2, r, 'pink'), bend([0, 380], [1.1, 130]), 0.8), die(0.004, 4.2)), 0.02, -9]), 1.5) },
    // the lantern thrown open in the eyes of somebody who had got used to the dark: so bright that it can be heard
    dazzle: { n: 2, lufs: -14, make: r => { const s = 1.6, w = r.wob(0.004), d = make(s); for (const [f, g, k] of [[A * 4, 1, 4], [E * 4, 0.8, 5], [B * 8, 0.4, 7], [A * 8, 0.3, 9]]) add(d, tone(s, t => f * w * (1 + 0.03 * exp(-t * 30)), die(0.004, k), 0.002, 7), 0, g * 0.4); return near(blend(s, [d, 0.02, -4], [strike('glass', E * 2 * w, r, { sec: 1.4, ring: 1.6, ms: 0.35 }), 0, -5], [burst(0.7, r, bend([0, 6800], [0.4, 2400]), 0.5, 0.42, 0.004), 0, -2], [whoosh(0.7, r, { at: 0.22, f: [220, 1500], q: 0.7, sharp: 1.6, low: 1.1, edge: 0.3 }), 0, 0], [thump(0.5, 150, 58, 0.26), 0.03, -2]), r, 0.25, 1.4); } },
    // the sparks in the water, as something goes through it: a dust of glass, hardly there
    sparkle: { lufs: -34, loop: 4, make: r => { const s = 5.4, d = make(s), w = wander(r, 2.1); for (let t = 0; t < s - 0.1; t += r.in(0.006, 0.034)) add(d, strike('glass', r.log(3400, 9800), r, { sec: 0.1, ring: r.in(0.06, 0.2), ms: r.in(0.12, 0.3), rough: 0.6 }), t, pow(r.in(0.2, 1), 3) * (0.7 + 0.5 * w(t))); return blend(s, [d, 0, 0], [gain(bp(noise(s, r), 7200, 0.9), t => 0.6 + 0.4 * w(t + 3)), 0, -9]); } },
  },
  moments: {
    // they open, one after the other, and each of them hums as a wet finger does on a glass
    jellyRise: { n: 3, lufs: -30, make: (r, i) => { const s = 3.2, d = make(s), L = [[A, E, A * 2, B * 2], [E, B, A * 2, E * 2], [B, E, B * 2, A * 2]][i]; L.forEach((f, k) => { const at = 0.1 + 0.32 * k + r.in(0, 0.12), e = line([0, 0], [at, 0], [at + 0.5, 1], [at + 0.9, 0.7], [s - 0.05, 0]), q = r.in(1.002, 1.0045); add(d, tone(s, f, e, 0.0016, r.in(4, 5.5)), 0, 0.5 / (1 + 0.5 * k)); add(d, tone(s, f * q, e, 0.0012, 3.6), 0, 0.4 / (1 + 0.5 * k)); add(d, tone(s, f * 2.32, t => e(t) ** 3, 0.001, 5), 0, 0.05); }); return blend(s, [d, 0, 0], [bubbles(2.6, r, { n: 20, f: [520, 1900], from: 0.05, to: 2.3 }), 0, -13], [gain(bp(noise(2.4, r, 'pink'), bend([0, 200], [0.9, 460], [2.4, 230]), 0.8), t => sin(min(1, t / 2.4) * PI) ** 2), 0, -9]); } },
    // the wheel of light: up through every note they have in a third of a second, then round and round and away
    jellyFright: { n: 4, lufs: -17, make: (r, i) => { const s = 1.9, d = make(s), N = [A, B, E, A * 2, B * 2, E * 2, A * 4, B * 4, E * 4], up = [0, 1, 0, 1][i], gap = r.in(0.026, 0.036), w = 4.8; N.slice(up).forEach((f, k) => add(d, strike('glass', f * r.wob(0.003), r, { sec: 0.7, ring: 0.8 - 0.05 * k, ms: 0.35, tilt: 0.9 }), 0.01 + k * gap, 0.55 + 0.06 * k)); const top = 0.02 + N.length * gap, tail = make(s); for (const [f, g] of [[B * 2, 1], [E * 2, 0.8], [A * 4, 0.45]]) add(tail, tone(s, f, t => (t < top - 0.1 ? 0 : min(1, (t - top + 0.1) / 0.08) * exp(-(t - top) * 2.6) * (0.35 + 0.65 * pow(0.5 + 0.5 * sin(TAU * w * (t - top)), 2))), 0.002, 6), 0, 0.3 * g); return near(blend(s, [d, 0, 0], [tail, 0, -5], [whoosh(0.8, r, { at: 0.24, f: [150, r.in(700, 900)], q: 0.8, sharp: 1.5, low: 1.2, edge: 0.15 }), 0, -5], [bubbles(0.9, r, { n: 22, f: [420, 2100], from: 0.02, to: 0.7, lean: 1.7 }), 0, -9]), r, 0.2, 1.2); } },
    // it swims in at the little door: a hum that climbs, a swallow, and the glass is full of light
    jellyIn: { n: 2, lufs: -18, make: (r, i) => { const s = 2.4, at = 0.55, up = bend([0, [A, E][i] * 0.5], [at, [A, E][i]]), d = make(s); add(d, tone(s, up, line([0, 0], [at * 0.7, 0.35], [at, 0.6], [at + 0.05, 0])), 0, 0.5); add(d, tone(s, t => up(t) * 1.5, line([0, 0], [at * 0.8, 0.2], [at, 0.4], [at + 0.05, 0])), 0, 0.35); const full = make(s); for (const [f, g, k] of [[A, 1, 2.1], [E, 0.8, 2.3], [A * 2, 0.6, 2.8], [B * 2, 0.35, 3.2], [E * 2, 0.25, 3.8]]) add(full, tone(s, f * r.wob(0.001), die(0.02, k, at), 0.0015, 5), 0, 0.3 * g); const gulp = make(0.6); bubble(gulp, 0, 300 * r.wob(0.05), 1, 0.3); bubble(gulp, 0.07, 520 * r.wob(0.06), 0.6, 0.25); return near(blend(s, [d, 0, -7], [full, 0, -1], [gulp, at - 0.02, 0], [strike('glass', B * 2, r, { sec: 0.9, ring: 0.9, ms: 0.6 }), at, -5], [thump(0.4, 170, 82, 0.2), at, -3], [gain(bp(noise(1.1, r, 'pink'), bend([0, 300], [0.15, 760], [1, 320]), 0.7), line([0, 0], [0.09, 1], [0.35, 0.4], [1.05, 0])), at - 0.02, -5], [bubbles(1.4, r, { n: 24, f: [500, 2300], from: 0, to: 1.2, lean: 0.9 }), 0.1, -9]), r, 0.16, 0.8); } },
  },
};

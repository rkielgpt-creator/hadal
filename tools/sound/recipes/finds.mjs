// What lies on the ground (src/game/finds.js): a chime for each kind when he takes it, and a small voice by which it can be found while he is near.
// In d, like the lantern. Nacre is shell and thin glass, gear is bell bronze, the story is glass that falls, the flask is a heart, and what the climes give is struck like a stone.
import * as K from '../kit.mjs';
import * as D from '../dsp.mjs';
import { say } from './voices.mjs';
const { lay, glass, bell, knock, tone, cloth, hump, dec, swell, drip, nz, m2f, rr, silt, thump } = K, k = K.K, G = (m, d, s) => glass(m2f(m), d, s), B = (m, d, h = 0.0012) => bell(m2f(m), d, h, 0.001, 0.8);
const beat = (g = 1) => [[thump(74, 0.16), g, 0], [thump(66, 0.2), g * 0.75, 0.26]];
export default {
  things: {
    findNacre: { n: 4, lufs: -23, make: say(0.2, i => lay([knock('shell', 0.8, 0.0004), 0.5, 0], [knock('shell', 0.6, 0.0004), 0.4, 0.05 + 0.02 * i], [knock('shell', 1.1, 0.0005), 0.35, 0.1], [G([81, 86, 78, 85][i], 0.7), 0.42, 0.06], [G([86, 90, 86, 90][i], 0.9), 0.36, 0.14], [G([93, 93, 90, 97][i], 0.8), 0.2, 0.22])) },
    findGear: { n: 2, lufs: -20, make: say(0.25, i => lay([knock('brass', 1.3, 0.0008), 0.5, 0], [cloth(0.25, hump(0.3, 0.2)), 0.2], [B(50, 1.8, 0.003), 0.8, 0.03], [B([62, 57, 62][i], 2.2, 0.002), 0.6, 0.05], [G([74, 69, 74][i], 2), 0.34, 0.24], [G([81, 78, 86][i], 2.2), 0.28, 0.42], [G([86, 86, 90][i], 2.2), 0.2, 0.62])) },
    findStory: { n: 2, lufs: -22, make: say(0.25, i => lay([cloth(0.3, hump(0.25, 0.3)), 0.35], [G([85, 81, 86][i], 2.2, 0.004), 0.5, 0.05], [G([81, 78, 81][i], 2.4, 0.004), 0.45, 0.27], [G([74, 74, 77][i], 2.6, 0.005), 0.42, 0.52], [tone(1.8, swell(0.5, 1.2), k(m2f(50)), 0.2), 0.22, 0.2])) },
    findFlask: { n: 2, lufs: -21, make: say(0.25, i => lay(...beat(1), [drip(420, 0.09, 0.8), 0.3, 0.1], [drip(560, 0.08, 0.9), 0.24, 0.2], [tone(1.2, swell(0.12, 0.9), k(m2f(62)), 0.35, 0.1), 0.4, 0.06], [tone(1.1, swell(0.16, 0.8), k(m2f([69, 66][i])), 0.3, 0.1), 0.34, 0.18], [G([78, 74][i], 1.3, 0.004), 0.22, 0.3])) },
    findMatter: { n: 2, lufs: -21, make: say(0.2, i => lay([knock(['stone', 'shell', 'brass'][i], 1.4, 0.0008), 0.7, 0], [knock('stone', 0.7, 0.0005), 0.3, 0.09], [B([57, 62, 54][i], 1.4, 0.002), 0.5, 0.02], [G([81, 78, 85][i], 1.4), 0.3, 0.16], [G([86, 90, 90][i], 1.4), 0.22, 0.3])) },
    findLift: { n: 2, lufs: -31, make: say(0.15, i => lay([cloth(0.22, hump(0.4, 0.2)), 0.5], [silt(0.35, hump(0.35, 0.25), k(900 + 200 * i)), 0.4], [knock('shell', 0.7 + 0.2 * i, 0.0005), 0.2, 0.02])) },
    // one pearl that meets the lantern. Played a step higher for each that follows
    pearl: { n: 3, lufs: -29, make: say(0.12, i => lay([knock('shell', 0.5 + 0.1 * i, 0.0003), 0.4, 0], [G(86, 0.35, 0.0008), 0.5, 0.004], [G(98, 0.2, 0.0008), 0.12, 0.004])) },
    callNacre: { n: 2, lufs: -35, make: say(0.4, i => lay([knock('shell', 0.6, 0.0004), 0.3, 0], [knock('shell', 0.5, 0.0004), 0.24, 0.13 + 0.05 * i], [G([93, 90, 98][i], 0.9, 0.003), 0.22, 0.05], [G([98, 97, 93][i], 0.8, 0.003), 0.16, 0.24])) },
    callGear: { n: 2, lufs: -33, make: say(0.5, i => lay([B(50, 1.7, 0.02), 0.6, 0], [B([57, 62, 57][i], 1.6, 0.02), 0.4, 0.12], [tone(2.2, swell(0.7, 1.4), k(m2f(62)), 0.15), 0.18, 0])) },
    callStory: { n: 2, lufs: -34, make: say(0.5, i => lay([G([85, 81, 86][i], 1.9, 0.02), 0.4, 0], [G([81, 78, 85][i], 1.9, 0.02), 0.34, 0.4], [nz(1.2, swell(0.5, 0.6), k(2600), 3), 0.05, 0.1])) },
    // ───── places that have not made up their mind (src/game/undecided.js). Two notes a semitone apart that take turns, and sand that will not lie still
    undShiver: { loop: 6, lufs: -31, make: r => {
      const s = 6.8, d = D.make(s), T = Math.PI * 2;
      for (const [f, g, n, at] of [[293.7, 1, 3, 0], [311.1, 0.9, 3, 1 / 6], [587.3, 0.5, 6, 0], [622.3, 0.5, 6, 1 / 12], [1174.7, 0.2, 9, 0.02], [1244.5, 0.2, 9, 0.075], [1864.7, 0.08, 12, 0.3]])
        for (let i = 0; i < d.length; i++) { const t = i / D.SR; d[i] += g * Math.sin(T * f * t + 1.4 * Math.sin(T * t * (4 / 3))) * Math.max(0, Math.sin(T * n * (t / 6 + at))) ** 2; }
      return D.blend(s, [d, 0, 0], [D.gain(D.bp(D.noise(s, r, 'white'), 4200, 1.4), t => 0.2 + 0.8 * Math.max(0, Math.sin((T * 9 * t) / 6)) ** 3), 0, -9]);
    } },
    undTurn: { n: 3, lufs: -27, make: say(0.2, i => lay([nz(0.4, hump(0.55, 0.36), t => 1800 + 5200 * t, 1.2), 0.5, 0], [G([74, 75, 81, 82][i], 0.9, 0.004), 0.3, 0.1], [G([86, 87, 93, 94][i], 0.7, 0.004), 0.14, 0.14])) },
    undSettle: { n: 2, lufs: -15, make: say(0.4, i => lay([nz(0.6, t => (t / 0.55) ** 2.2 * (t < 0.55 ? 1 : 0), t => 900 + 5200 * t, 0.9), 0.55, 0], [thump(52, 0.7, 0.4), 1, 0.55], [knock('stone', 2.2, 0.001, 0.7), 0.5, 0.56], [B(50, 3.4, 0.004), 0.7, 0.55], [B([57, 62, 57][i], 3, 0.003), 0.5, 0.56], [G([74, 78, 81][i], 2.6, 0.003), 0.3, 0.62], [G([81, 86, 86][i], 2.6, 0.003), 0.22, 0.74], [silt(1.6, dec(1.4, 0.01), k(1500)), 0.3, 0.6])) },
    undLoosen: { n: 1, lufs: -19, make: say(0.4, i => lay([knock('stone', 1.4, 0.0008), 0.4, 0], [silt(1.7, swell(0.15, 1.6, 0.8), t => 2600 - 1100 * t), 0.7, 0.02], [G([81, 82][i], 1.8, 0.01), 0.36, 0.08], [G([75, 74][i], 2, 0.01), 0.36, 0.34], [G([69, 70][i], 2.2, 0.01), 0.3, 0.62])) },
    undChest: { n: 1, lufs: -19, make: say(0.25, i => lay([knock('brass', 1.1, 0.0006), 0.7, 0], [knock('wood', 1.6, 0.001), 0.7, 0.05], [K.creak(0.7, 1.2, t => 26 + 9 * i + 20 * t, hump(0.4, 0.7), 0.3), 0.35, 0.12], [G(74, 2, 0.01), 0.24, 0.5], [G(78, 2, 0.01), 0.22, 0.6], [G(81, 2.2, 0.01), 0.22, 0.7], [G(86, 2.2, 0.01), 0.18, 0.82])) },
    undBell: { n: 1, lufs: -11, make: say(0.35, i => lay([knock('brass', 2, 0.0006), 0.5, 0], [bell([146.8, 138.6][i], 4, 0.0006, 0.0012, 1.3), 1, 0.002], [bell([293.7, 277.2][i], 2.6, 0.0005, 0.001, 1.2), 0.35, 0.002], [thump(58, 0.5, 0.2), 0.5, 0])) },
    // ───── machines (src/game/machines.js): old iron that still does what it was made for
    winchTurn: { n: 2, lufs: -19, make: say(0.2, i => lay(...[0, 0.11, 0.21, 0.33, 0.47].map((t, k) => [knock(k & 1 ? 'iron' : 'wood', 0.9 + 0.1 * ((k + i) % 3), 0.0005), 0.6, t]), [K.creak(0.6, 2.2, t => 34 - 16 * t + 5 * i, hump(0.4, 0.6), 0.25), 0.5, 0.02], [K.links(0.5, 9, hump(0.4, 0.45)), 0.3, 0.05])) },
    winchStop: { n: 1, lufs: -18, make: say(0.2, () => lay([knock('iron', 1.6, 0.001), 0.8, 0], [knock('wood', 2.2, 0.0014), 0.8, 0.012], [thump(70, 0.24, 0.3), 0.6, 0])) },
    scaleDown: { n: 2, lufs: -18, make: say(0.25, i => lay([nz(0.4, hump(0.5, 0.36), k(420 + 60 * i), 1.1), 0.5, 0], [thump(60, 0.4, 0.4), 0.9, 0.2], [knock('stone', 2, 0.0012), 0.6, 0.21], [B([50, 52][i], 1.1, 0.004), 0.3, 0.2])) },
    scaleUp: { n: 1, lufs: -22, make: say(0.25, () => lay([nz(0.34, hump(0.4, 0.3), k(560), 1.2), 0.5, 0], [knock('stone', 1.4, 0.001), 0.5, 0.16], [knock('brass', 1.1, 0.0008), 0.3, 0.17])) },
    eyeOpens: { n: 1, lufs: -22, make: say(0.4, () => lay([K.squelch ? K.squelch(0.5, 420, 0.5) : silt(0.5, hump(0.4, 0.5), k(700)), 0.3, 0], [silt(1.1, swell(0.5, 1.1, 0.5), t => 700 + 900 * t), 0.4, 0], [G(74, 2, 0.02), 0.3, 0.2], [G(78, 2, 0.02), 0.28, 0.42], [G(81, 2.2, 0.02), 0.28, 0.64], [G(85, 2.2, 0.02), 0.2, 0.86])) },
    eyeShuts: { n: 1, lufs: -22, make: say(0.3, () => lay([silt(0.5, hump(0.2, 0.42), t => 1700 - 1600 * t), 0.6, 0], [knock('flesh', 1.2, 0.001), 0.3, 0.12], [G(81, 0.6, 0.004), 0.2, 0], [G(75, 0.7, 0.004), 0.2, 0.09])) },
    peal: { n: 1, lufs: -17, make: say(0.3, () => lay([knock('brass', 1.1, 0.0004), 0.4, 0], [bell(392, 2.6, 0.0005, 0.001, 1.25), 1, 0.001], [bell(784, 1.4, 0.0004, 0.001, 1), 0.22, 0.001])) },
    ropePull: { n: 2, lufs: -21, make: say(0.2, i => lay([K.rope(0.4, t => 30 + 40 * t, hump(0.4, 0.36)), 0.6, 0], [bell([523, 494][i], 1.1, 0.0005, 0.001, 1), 0.4, 0.13], [knock('wood', 0.9, 0.0008), 0.3, 0.1])) },
    ropeSlack: { n: 1, lufs: -22, make: say(0.2, () => lay([knock('wood', 1.8, 0.0014), 0.7, 0], [K.rope(0.5, t => 46 - 40 * t, hump(0.2, 0.45)), 0.5, 0.02], [thump(80, 0.2, 0.3), 0.5, 0.01])) },
    gateRun: { loop: 1.6, lufs: -22, make: r => {
      const s = 2.2, d = D.make(s);
      for (let t = 0.02; t < s - 0.2; t += r.in(0.09, 0.15)) D.add(d, D.mix(0.2, [D.strike('beam', r.in(300, 520), r, { sec: 0.18, ring: 0.09, ms: 0.6 }), 0, 1], [D.strike('plate', r.in(900, 1500), r, { sec: 0.14, ring: 0.06, ms: 0.4 }), 0.004, 0.4]), t, r.in(0.4, 1));
      return D.blend(s, [d, 0, 0], [D.bp(D.noise(s, r, 'pink'), 620, 1), 0, -8]);
    } },
    gateDown: { n: 1, lufs: -14, make: say(0.3, () => lay([knock('iron', 2.6, 0.0012, 0.9), 1, 0], [knock('iron', 1.7, 0.0008), 0.6, 0.03], [thump(56, 0.4, 0.5), 0.9, 0], [silt(0.9, dec(0.8, 0.01), k(900)), 0.3, 0.02])) },
    gateUp: { n: 1, lufs: -17, make: say(0.3, () => lay([knock('iron', 1.9, 0.001), 0.9, 0], [knock('stone', 1.6, 0.001), 0.5, 0.02], [B(57, 1.6, 0.004), 0.35, 0.05], [G(81, 1.4, 0.004), 0.16, 0.2], [G(86, 1.4, 0.004), 0.14, 0.32])) },
    lampOn: { n: 1, lufs: -23, make: say(0.25, () => lay([nz(0.3, hump(0.3, 0.28), t => 700 + 1500 * t, 0.9), 0.5, 0], [G(78, 1, 0.003), 0.4, 0.05], [G(86, 1, 0.003), 0.25, 0.11])) },
    callFlask: { n: 2, lufs: -31, make: say(0.4, i => lay(...beat(1), [tone(0.9, swell(0.2, 0.5), k(m2f(50 + 3 * i)), 0.3), 0.16, 0.05])) },
  },
};

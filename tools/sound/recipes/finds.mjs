// What lies on the ground (src/game/finds.js): a chime for each kind when he takes it, and a small voice by which it can be found while he is near.
// In d, like the lantern. Nacre is shell and thin glass, gear is bell bronze, the story is glass that falls, the flask is a heart, and what the climes give is struck like a stone.
import * as K from '../kit.mjs';
import * as D from '../dsp.mjs';
import { say } from './voices.mjs';
const { lay, glass, bell, knock, tone, cloth, hump, dec, swell, drip, nz, m2f, rr, silt, thump } = K, k = K.K, G = (m, d, s) => glass(m2f(m), d, s), B = (m, d, h = 0.0012) => bell(m2f(m), d, h, 0.001, 0.8);
const beat = (g = 1) => [[thump(74, 0.16), g, 0], [thump(66, 0.2), g * 0.75, 0.26]];
export default {
  moments: {
    findNacre: { n: 4, lufs: -23, make: say(0.2, i => lay([knock('shell', 0.8, 0.0004), 0.5, 0], [knock('shell', 0.6, 0.0004), 0.4, 0.05 + 0.02 * i], [knock('shell', 1.1, 0.0005), 0.35, 0.1], [G([81, 86, 78, 85][i], 0.7), 0.42, 0.06], [G([86, 90, 86, 90][i], 0.9), 0.36, 0.14], [G([93, 93, 90, 97][i], 0.8), 0.2, 0.22])) },
    findGear: { n: 3, lufs: -20, make: say(0.25, i => lay([knock('brass', 1.3, 0.0008), 0.5, 0], [cloth(0.25, hump(0.3, 0.2)), 0.2], [B(50, 2.4, 0.003), 0.8, 0.03], [B([62, 57, 62][i], 2.2, 0.002), 0.6, 0.05], [G([74, 69, 74][i], 2), 0.34, 0.24], [G([81, 78, 86][i], 2.2), 0.28, 0.42], [G([86, 86, 90][i], 2.2), 0.2, 0.62])) },
    findStory: { n: 3, lufs: -22, make: say(0.25, i => lay([cloth(0.3, hump(0.25, 0.3)), 0.35], [G([85, 81, 86][i], 2.2, 0.004), 0.5, 0.05], [G([81, 78, 81][i], 2.4, 0.004), 0.45, 0.27], [G([74, 74, 77][i], 2.6, 0.005), 0.42, 0.52], [tone(1.8, swell(0.5, 1.2), k(m2f(50)), 0.2), 0.22, 0.2])) },
    findFlask: { n: 2, lufs: -21, make: say(0.25, i => lay(...beat(1), [drip(420, 0.09, 0.8), 0.3, 0.1], [drip(560, 0.08, 0.9), 0.24, 0.2], [tone(1.2, swell(0.12, 0.9), k(m2f(62)), 0.35, 0.1), 0.4, 0.06], [tone(1.1, swell(0.16, 0.8), k(m2f([69, 66][i])), 0.3, 0.1), 0.34, 0.18], [G([78, 74][i], 1.3, 0.004), 0.22, 0.3])) },
    findMatter: { n: 3, lufs: -21, make: say(0.2, i => lay([knock(['stone', 'shell', 'brass'][i], 1.4, 0.0008), 0.7, 0], [knock('stone', 0.7, 0.0005), 0.3, 0.09], [B([57, 62, 54][i], 1.4, 0.002), 0.5, 0.02], [G([81, 78, 85][i], 1.4), 0.3, 0.16], [G([86, 90, 90][i], 1.4), 0.22, 0.3])) },
    findLift: { n: 3, lufs: -31, make: say(0.15, i => lay([cloth(0.22, hump(0.4, 0.2)), 0.5], [silt(0.35, hump(0.35, 0.25), k(900 + 200 * i)), 0.4], [knock('shell', 0.7 + 0.2 * i, 0.0005), 0.2, 0.02])) },
    // one pearl that meets the lantern. Played a step higher for each that follows
    pearl: { n: 4, lufs: -29, make: say(0.12, i => lay([knock('shell', 0.5 + 0.1 * i, 0.0003), 0.4, 0], [G(86, 0.35, 0.0008), 0.5, 0.004], [G(98, 0.2, 0.0008), 0.12, 0.004])) },
    callNacre: { n: 3, lufs: -35, make: say(0.4, i => lay([knock('shell', 0.6, 0.0004), 0.3, 0], [knock('shell', 0.5, 0.0004), 0.24, 0.13 + 0.05 * i], [G([93, 90, 98][i], 0.9, 0.003), 0.22, 0.05], [G([98, 97, 93][i], 0.8, 0.003), 0.16, 0.24])) },
    callGear: { n: 3, lufs: -33, make: say(0.5, i => lay([B(50, 2.6, 0.02), 0.6, 0], [B([57, 62, 57][i], 2.4, 0.02), 0.4, 0.12], [tone(2.2, swell(0.7, 1.4), k(m2f(62)), 0.15), 0.18, 0])) },
    callStory: { n: 3, lufs: -34, make: say(0.5, i => lay([G([85, 81, 86][i], 1.9, 0.02), 0.4, 0], [G([81, 78, 85][i], 1.9, 0.02), 0.34, 0.4], [nz(1.2, swell(0.5, 0.6), k(2600), 3), 0.05, 0.1])) },
    callFlask: { n: 2, lufs: -31, make: say(0.4, i => lay(...beat(1), [tone(0.9, swell(0.2, 0.5), k(m2f(50 + 3 * i)), 0.3), 0.16, 0.05])) },
  },
};

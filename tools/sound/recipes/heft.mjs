// The anchor between blows (src/actors/heft.js): it is carried from his shoulder to his guard and to behind him, and every time that is work. src/audio/wear.js says when. All of it is
// quiet, because it is heard whenever he stops or sets off; so what tells one from the next is not how loud it is but what it catches on.
import * as K from '../kit.mjs';
import { say } from './voices.mjs';

const { rr, sweep, hump, fade, rise, mid, whoosh, cloth, rattle, knock, slip, rope, plateM, bank, thump, clang, squelch, strain, links, lpf, lay } = K;

export default {
  core: {
    // it is taken up: the shackle turns over, the leather of the grip takes the weight, and the iron begins to move the water
    heftLift: {
      n: 5,
      lufs: -31,
      make: say(0.1, i => lay(...[
        () => [[links(0.3, 10, rise(), 0.35, 0.8), 0.5], [strain(0.3, 0.8, 50, 120), 0.25], [whoosh(0.42, 320, 620, 0.7, 1.3), 0.5, 0.05], [cloth(0.3, hump(0.5, 0.3), 0.4), 0.4]],
        () => [[knock('iron', 1.4, 0.001), 0.35], [links(0.2, 6, fade(), 0.3, 0.7), 0.35, 0.04], [whoosh(0.45, 260, 560, 0.75, 1.4), 0.6, 0.04], [rattle('iron', 0.3, 5, 0.5, 1.2, mid(), 0.0007), 0.25, 0.1]],
        () => [[rope(0.34, sweep(60, 150, 0.34), hump(0.6, 0.34)), 0.35], [cloth(0.36, hump(0.5, 0.36), 0.5), 0.6], [whoosh(0.4, 380, 700, 0.7, 1.5), 0.45, 0.06]],
        // the ring of it goes over one way, and back again
        () => [[links(0.16, 6, fade(), 0.3, 0.7), 0.5], [links(0.2, 8, mid(), 0.35, 0.8), 0.4, 0.2], [strain(0.24, 1, 40, 90), 0.3, 0.08], [whoosh(0.38, 300, 520, 0.8, 1.2), 0.5, 0.08]],
        () => [[squelch(0.14, 6, 260, 900), 0.3], [strain(0.36, 1.1, 34, 96), 0.4, 0.04], [rattle('brass', 0.2, 3, 0.6, 1, fade(), 0.0008), 0.12, 0.12], [whoosh(0.44, 280, 480, 0.72, 1.3), 0.55, 0.03]],
      ][i]())),
    },
    // it comes down on the iron of his shoulder, with him under it
    heftLand: {
      n: 8,
      lufs: -25,
      make: say(0.1, i => {
        const f = [262, 231, 294, 247, 277, 220, 310, 239][i],
          on = (g = 1, at = 0, ring = 0.32) => [[clang(f, 16, ring, 0.0006, 4200, 300), 0.7 * g, at], [knock('iron', 2.6, 0.0009), 0.6 * g, at], [thump(96, 0.1, 0.4), 0.5 * g, at], [rattle('iron', 0.15, 9, 0.3, 0.8, fade(), 0.0006), 0.28 * g, at + 0.006]];
        return lay(...[
          () => [...on(), [links(0.25, 7, fade(), 0.3, 0.7), 0.26, 0.07]],
          // it jumps once
          () => [...on(), ...on(0.42, 0.094, 0.2), [cloth(0.2, hump(0.2, 0.2), 0.4), 0.2, 0.1]],
          // the kelp of his mantle lies between them
          () => [[lpf(lay(...on(1, 0, 0.14)), 1500), 1], [squelch(0.2, 9, 220, 900), 0.42, 0.01], [cloth(0.26, hump(0.2, 0.26), 0.9), 0.4]],
          // it finds its place a finger's breadth further in
          () => [...on(), [bank(slip(0.13, sweep(520, 330, 0.13), hump(0.3, 0.13), 0.35, 0.0003), plateM(610, 22, 1.6, 0.2, 5000), 0.4), 0.26, 0.05], [knock('iron', 1.6, 0.0011), 0.2, 0.19]],
          // and the straps take it up
          () => [...on(0.9), [strain(0.3, 0.8, 90, 40, 0.3), 0.32, 0.07], [rope(0.2, sweep(120, 60, 0.2), fade()), 0.16, 0.08]],
          // the ring falls over after it
          () => [...on(), [knock('iron', 1.1, 0.0006), 0.34, 0.17], [links(0.14, 4, fade(), 0.3, 0.6), 0.18, 0.175]],
          // all of his suit answers, as an empty tank does
          () => [...on(0.8, 0, 0.5), [knock('hollow', 2.4, 0.0016), 0.6, 0.004], [links(0.3, 9, fade(), 0.3, 0.8), 0.2, 0.05]],
          // it is laid down rather than dropped
          () => [[strain(0.14, 0.9, 110, 60), 0.2], ...on(0.7, 0.07, 0.18), [rattle('iron', 0.24, 8, 0.3, 0.7, fade(), 0.0008), 0.3, 0.09], [cloth(0.24, hump(0.4, 0.24), 0.3), 0.3, 0.05]],
        ][i]());
      }),
    },
    // it has gone over, and is caught: the leather of the grip in the leather of his hand, and everything loose on it runs on
    heftCatch: {
      n: 6,
      lufs: -28,
      make: say(0.1, i => {
        const hand = (g = 1, at = 0) => [[knock('flesh', rr(0.9, 1.2), 0.0016), 0.8 * g, at], [thump(rr(100, 128), 0.08, 0.4), 0.45 * g, at], [strain(0.14, 0.8, 150, 80, 0.3), 0.2 * g, at + 0.01]];
        return lay(...[
          () => [...hand(), [links(0.22, 9, fade(), 0.3, 0.7), 0.4, 0.02], [clang(330, 14, 0.5, 0.0008, 4600, 500), 0.12, 0.004]],
          () => [...hand(), [knock('iron', 1.3, 0.0008), 0.32, 0.05], [links(0.12, 4, fade(), 0.3, 0.6), 0.22, 0.06]],
          // one hand, and then the other
          () => [...hand(0.8), ...hand(1, 0.085), [links(0.2, 7, mid(), 0.3, 0.7), 0.3, 0.05]],
          () => [...hand(), [rattle('iron', 0.2, 5, 0.5, 1.1, fade(), 0.0007), 0.3, 0.02], [cloth(0.2, hump(0.3, 0.2), 0.4), 0.3]],
          () => [...hand(), [clang(410, 14, 0.8, 0.0006, 5200, 700), 0.2, 0.002], [links(0.3, 11, fade(1.4), 0.25, 0.6), 0.3, 0.03]],
          () => [...hand(0.9), [strain(0.26, 1, 60, 130), 0.34, 0.03], [knock('iron', 1.7, 0.0012), 0.2, 0.02]],
        ][i]());
      }),
    },
    // off his shoulder sideways: it drags along the mail, and its ring falls in behind him
    heftSlide: {
      n: 5,
      lufs: -29,
      make: say(0.1, i => {
        const d = [0.2, 0.15, 0.24, 0.18, 0.13][i],
          along = (a, b, f) => bank(slip(d, sweep(a, b, d), hump(0.5, d), 0.35, 0.0003), plateM(f, 24, 1.6, 0.25, 5000), d + 0.3);
        return lay(...[
          () => [[along(420, 880, 520), 0.42], [whoosh(0.34, 520, 260, 0.6, 1.3), 0.5, 0.06], [links(0.2, 8, fade(), 0.3, 0.7), 0.45, 0.25]],
          () => [[rattle('iron', d, 8, 0.3, 0.8, rise(), 0.0006), 0.4], [whoosh(0.36, 460, 220, 0.55, 1.2), 0.6, 0.04], [knock('iron', 1.3, 0.0008), 0.3, 0.27], [links(0.14, 5, fade(), 0.3, 0.6), 0.25, 0.28]],
          () => [[cloth(d, hump(0.5, d), 0.7), 0.6], [along(300, 640, 430), 0.26], [whoosh(0.32, 420, 240, 0.6, 1.4), 0.5, 0.1], [links(0.26, 10, fade(), 0.3, 0.8), 0.36, 0.27]],
          () => [[knock('iron', 1.9, 0.001), 0.3], [along(520, 1050, 600), 0.32, 0.02], [whoosh(0.34, 560, 280, 0.6, 1.3), 0.5, 0.06], [strain(0.16, 0.9, 120, 60, 0.3), 0.2, 0.26]],
          () => [[squelch(d, 7, 240, 900), 0.4], [whoosh(0.38, 400, 210, 0.55, 1.2), 0.65, 0.03], [links(0.22, 7, mid(), 0.3, 0.7), 0.4, 0.22]],
        ][i]());
      }),
    },
    // it goes by his side, low, on its own weight
    heftBy: {
      n: 5,
      lufs: -30,
      make: say(0.1, i => {
        const d = [0.52, 0.46, 0.56, 0.5, 0.44][i],
          by = [whoosh(d, [360, 420, 320, 390, 450][i], [210, 240, 190, 200, 260][i], [0.5, 0.42, 0.58, 0.5, 0.36][i], 1.2, 1.6), 0.8];
        return lay(by, ...[
          () => [[links(d * 0.8, 10, mid(), 0.3, 0.7), 0.24, 0.04]],
          () => [[cloth(d * 0.7, hump(0.4, d * 0.7), 0.6), 0.34, 0.03], [knock('iron', 1.2, 0.0009), 0.16, d * 0.7]],
          () => [[rattle('iron', d * 0.7, 6, 0.4, 1, mid(), 0.0008), 0.22, 0.08], [strain(d * 0.6, 0.9, 40, 84), 0.18, 0.1]],
          () => [[links(0.2, 6, fade(), 0.3, 0.6), 0.3, d * 0.55]],
          () => [[rope(d * 0.7, sweep(50, 110, d * 0.7), hump(0.6, d * 0.7)), 0.18, 0.05], [links(0.16, 5, mid(), 0.3, 0.7), 0.2, 0.06]],
        ][i]());
      }),
    },
  },
};

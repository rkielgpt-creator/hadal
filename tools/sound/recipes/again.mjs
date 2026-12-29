// What is heard all the time and had one take, or two or three: his breath and his armour, his lantern and his line, small tools, and what a blow meets on its way.
// Made of the same wood, iron, glass and water as the first takes (kit.mjs), each with another weight and another hand behind it.
import * as K from '../kit.mjs';
const { seed, rn, rr, lr, lay, done, dec, hump, sweep, pts, fade, rise, mid, swell, ss, m2f, nz, tone, thump, tick, knock, rattle, grains, slip, creak, rope, strain, whoosh, cloth, silt, bubbles, squelch, links, clang, bank, blow, plateM, glass, bell, drip, inhale, exhale, sing, held, score, varispeed, lpf, peq, addb, norm } = K,
  k = K.K,
  { exp, sin, log2, abs, PI } = Math;

const say = (near, f, low, place) => (r, i) => {
  seed('again ' + r());
  return done(f(i), near, low, place);
};

// a voice shut in iron
const helm = (d, f0, f1, vow, rough, effort = 0.7, breath = 0.25) => peq(lpf(varispeed(sing(held(69 + 12 * log2(f0 / 440), 0.01, d, 0.9), { type: 3, vib: 0, effort, breath, vow, soft: 0.1, tune: 0.15 }, 0.12, null, k(rough)), sweep(1, f1 / f0, d)), 1700), 520, 1.6, 7),
  // breath: d seconds of it, drawn (how large, how bright, when, how loud) or blown out (how loud, when, how large)
  drawn = (d, size, top, at = 0, g = 0.5) => [lpf(inhale(d, 1, size), top), g, at],
  blown = (d, g, at, size = 0) => [peq(lpf(exhale(d, 1, size || rr(0.74, 0.84)), 1900), rr(470, 570), 2, 6), g, at],
  // and it trembles, so many times a second
  wavers = (x, n) => { const o = rn(); return x.map((v, j) => v * (0.12 + 0.88 * sin(6.283 * (o + (n * j) / K.SR + 0.12 * sin((j / K.SR) * 17))) ** 2)); },
  // a boot soled with lead
  boot = (low, g = 1) => [
    [thump(low * rr(0.92, 1.08), 0.075, 0.3), 0.75 * g],
    [thump(low * 1.3, 0.04), 0.22 * g, rr(0.07, 0.1)],
    [links(0.1, 3, fade(), 0.3, 0.6), 0.05, 0.01],
  ],
  // a weight comes to the ground: the blow, the ground giving, the ground answering, what was loose
  down = (m, f) => {
    const x = m ** 0.3;
    return [
      [thump(f, 0.5 * x, 0.7), 1],
      [thump(f * 1.8, 0.22 * x, 0.8), 0.6, 0.003],
      [thump(f * 0.8, 0.4 * x), 0.45, 0.11 * x],
      [nz(0.4 * x, dec(0.24 * x, 0.0008), sweep(3400, 300, 0.2 * x), 0.7, 'lp'), 0.7],
      [nz(0.06, dec(0.035, 0.0003), k(2300), 0.8), 0.5],
      [knock('stone', 2.6 * x, 0.0009), 0.5],
      [rattle('stone', 0.8 * x, Math.trunc(40 * x), 0.25, 1.1 * x, fade(1.6)), 0.36, 0.05],
    ];
  },
  // something that lands, and lands again
  tumble = (what, s, hard, low, n = 6) => {
    const l = [];
    let t = 0,
      g = 1,
      gap = rr(0.09, 0.15);
    for (let j = 0; j < n; j++) {
      l.push([knock(what, s * rr(0.82, 1.18), hard), g, t], [thump(low * rr(0.9, 1.1), 0.07), 0.8 * g, t]);
      t += gap;
      gap *= rr(0.58, 0.86);
      g *= rr(0.42, 0.64);
    }
    return l;
  },
  // a held note that is only half a voice
  hum = (m, at, d, vow = 'u') => sing(held(m, at, d, 0.6), { type: m > 71 ? 0 : 1, vow, effort: 0.3 }, 0.6);

export default {
  core: {
    // ───── the body in the armour
    effort: {
      n: 5,
      from: 4,
      lufs: -23,
      make: say(0.1, i => {
        const [d, f0, f1, vow, rough] = [
          [0.17, 138, 112, 'oa', 0.3],
          [0.26, 118, 92, 'uo', 0.35],
          [0.2, 146, 104, 'e', 0.2],
          [0.3, 124, 100, 'uoa', 0.45],
          [0.14, 130, 118, 'u', 0.5],
        ][i];
        // some of them are held behind the teeth first, and then let go
        return lay([helm(d, f0, f1, vow, rough, 0.75), 0.9, i % 2 ? 0.03 : 0], [exhale(rr(0.16, 0.28), 1, 0.8), rr(0.18, 0.34), d * 0.4], [links(0.12, 4, fade(), 0.3, 0.6), 0.05]);
      }),
    },
    // His breath, one take for every breath he draws (src/audio/breath.js). in: seconds, how it is drawn; out: through a visor, which rings a little at 500 Hz
    // while he can still go on
    breathTired: {
      n: 8,
      anew: true,
      lufs: -27,
      make: say(0.1, i => lay(...[
        // in through the nose, out through the visor, with something of a voice in it
        () => [drawn(0.4, 0.9, 2400), blown(0.6, 0.9, 0.42), [helm(0.34, 98, 84, 'u', 0.5, 0.3, 0.6), 0.14, 0.5]],
        // slowly, by the mouth
        () => [drawn(0.56, 0.8, 1800), blown(0.72, 0.8, 0.6, 0.72)],
        // it catches on the way in
        () => [drawn(0.2, 0.95, 2700), drawn(0.26, 0.85, 2200, 0.24), blown(0.5, 0.95, 0.52), [tick(rr(900, 1300), 0.02), 0.12, 0.205]],
        // two short ones for a long one
        () => [drawn(0.24, 0.9, 2400), blown(0.3, 0.8, 0.24), drawn(0.22, 0.92, 2300, 0.54, 0.4), blown(0.42, 0.9, 0.78)],
        // held for a moment, and let go through the lips
        () => [drawn(0.36, 0.85, 2100), [nz(0.62, hump(0.12, 0.6, 1.2), sweep(1900, 900, 0.5), 1.1), 0.7, 0.56], [helm(0.2, 112, 92, 'o', 0.4, 0.3, 0.7), 0.1, 0.56]],
        // it shakes on the way out
        () => [drawn(0.38, 0.9, 2300), [wavers(blown(0.7, 1, 0)[0], 11), 0.95, 0.4]],
        // he swallows in between
        () => [drawn(0.34, 0.9, 2500), [drip(rr(300, 380), 0.03, 0.6), 0.16, 0.4], [tick(rr(1400, 1900), 0.012), 0.14, 0.42], blown(0.5, 0.85, 0.5)],
        // out between the teeth
        () => [drawn(0.32, 1, 2700), [nz(0.56, hump(0.16, 0.54, 1.4), sweep(4600, 3000, 0.5), 1.3), 0.4, 0.34], blown(0.5, 0.5, 0.34)],
      ][i]())),
    },
    // when he has nothing left to give: the mouth is open, and every breath runs into the next
    breathHard: {
      n: 7,
      lufs: -25,
      make: say(0.1, i => lay(...[
        () => [drawn(0.27, 0.95, 3000, 0, 0.6), blown(0.36, 1, 0.27, 0.82), [helm(0.2, 128, 100, 'a', 0.55, 0.45, 0.7), 0.24, 0.28]],
        () => [drawn(0.3, 1.04, 3300, 0, 0.6), blown(0.3, 1, 0.3, 0.9), [strain(0.2, 0.7, 90, 150), 0.08, 0.06]],
        // out first: he had been holding it
        () => [blown(0.26, 1, 0, 0.88), [helm(0.13, 150, 118, 'e', 0.5, 0.6, 0.5), 0.24, 0], drawn(0.34, 0.95, 2900, 0.27, 0.65), blown(0.36, 0.8, 0.62)],
        // twice as fast
        () => [drawn(0.17, 1, 3100, 0, 0.55), blown(0.2, 0.95, 0.17, 0.88), drawn(0.17, 1.02, 3000, 0.38, 0.55), blown(0.24, 0.95, 0.55, 0.84)],
        // it whistles somewhere deep down
        () => [drawn(0.36, 0.9, 2600, 0, 0.6), [nz(0.34, hump(0.6, 0.33, 1.6), sweep(760, 1080, 0.3), 26), 0.2, 0.01], blown(0.4, 1, 0.37, 0.8)],
        // and there is half a groan in it
        () => [drawn(0.26, 0.95, 2800, 0, 0.6), [helm(0.34, 118, 88, 'oa', 0.7, 0.5, 0.45), 0.4, 0.28], blown(0.36, 0.7, 0.28)],
        // the armour comes down with it
        () => [drawn(0.3, 0.92, 2700, 0, 0.55), blown(0.42, 1, 0.31, 0.76), [links(0.16, 5, fade(), 0.3, 0.6), 0.06, 0.34], [knock('hollow', 1.1, 0.0016), 0.09, 0.36]],
      ][i]())),
    },
    // when it hurts to breathe: he stops half way, and starts again
    breathPain: {
      n: 6,
      lufs: -26,
      make: say(0.1, i => lay(...[
        // through the teeth, and no further
        () => [[nz(0.3, hump(0.55, 0.28, 1.2), sweep(3000, 4300, 0.28), 1.5), 0.45, 0], [tick(rr(700, 900), 0.02), 0.2, 0.3], blown(0.44, 0.8, 0.44), [helm(0.32, 122, 92, 'u', 0.65, 0.4, 0.5), 0.34, 0.44]],
        // it shakes both ways
        () => [[wavers(lpf(inhale(0.5, 1, 0.95), 2600), 13), 0.7, 0], [wavers(blown(0.6, 1, 0)[0], 9), 0.9, 0.54]],
        // there is something wet in it
        () => [drawn(0.38, 0.85, 2000), [bubbles(0.36, 9, 160, 520, mid()), 0.1, 0.04], blown(0.55, 0.9, 0.42, 0.7), [bubbles(0.4, 11, 140, 460, fade()), 0.1, 0.46]],
        // a cough that he does not let out
        () => [drawn(0.22, 1, 2700), [helm(0.09, 132, 96, 'a', 0.9, 0.9, 0.5), 0.42, 0.28], [helm(0.11, 118, 84, 'o', 0.9, 0.8, 0.6), 0.34, 0.45], [links(0.1, 4, fade(), 0.3, 0.6), 0.05, 0.3], blown(0.36, 0.6, 0.62)],
        // hardly any, three times
        () => [drawn(0.15, 1.05, 2900, 0, 0.42), blown(0.16, 0.6, 0.16, 0.9), drawn(0.15, 1.05, 2900, 0.33, 0.42), blown(0.17, 0.6, 0.5, 0.9), drawn(0.18, 1, 2700, 0.7, 0.5), blown(0.34, 0.8, 0.9, 0.8)],
        // and once it is only a voice
        () => [drawn(0.32, 0.9, 2300), [helm(0.52, 108, 80, 'uo', 0.6, 0.35, 0.55), 0.55, 0.36], blown(0.5, 0.45, 0.36)],
      ][i]())),
    },
    // he means to strike and has nothing left to do it with (HeroBody.press): the anchor comes up a hand's breadth, or not at all
    strain: {
      n: 7,
      lufs: -25,
      make: say(0.1, i => lay(...[
        // it is out of him before he has moved, and the chain sinks back
        () => [[helm(0.15, 128, 86, 'u', 0.65, 0.5, 0.55), 0.6, 0], blown(0.3, 1, 0.02, 0.84), [links(0.22, 8, fade(), 0.3, 0.7), 0.16, 0.12]],
        // his hands slip on the leather
        () => [[strain(0.16, 0.6, 260, 120), 0.3, 0], [cloth(0.14, hump(0.4, 0.13), 0.5), 0.3, 0], drawn(0.12, 1.05, 3200, 0.13, 0.55), [knock('hollow', 1, 0.0014), 0.14, 0.17], blown(0.24, 0.8, 0.26, 0.88)],
        // the ring of it is lifted, and falls
        () => [[helm(0.2, 112, 130, 'o', 0.7, 0.35, 0.7), 0.5, 0], [strain(0.2, 0.9, 60, 110), 0.1, 0], [knock('iron', 1.7, 0.0012), 0.3, 0.23], [links(0.2, 9, fade(), 0.3, 0.7), 0.2, 0.22], blown(0.24, 0.9, 0.24, 0.84)],
        // through his teeth
        () => [[nz(0.26, hump(0.06, 0.26, 1.3), sweep(4300, 2600, 0.24), 1.4), 0.55, 0], [helm(0.24, 104, 92, 'u', 0.8, 0.6, 0.4), 0.3, 0.01], [rattle('iron', 0.4, 7, 0.3, 1.1, fade(0.8), 0.0007), 0.13, 0.06]],
        // twice, and the second is less than the first
        () => [[helm(0.1, 136, 104, 'e', 0.6, 0.5, 0.6), 0.55, 0], blown(0.13, 0.9, 0.05, 0.9), [helm(0.13, 118, 84, 'u', 0.7, 0.6, 0.45), 0.4, 0.2], blown(0.26, 0.8, 0.24, 0.82), [links(0.12, 4, fade(), 0.3, 0.6), 0.08, 0.02]],
        // his knee gives a little
        () => [blown(0.2, 1, 0, 0.88), [knock('hollow', 1.5, 0.002), 0.3, 0.08], [cloth(0.24, hump(0.3, 0.23), 0.4), 0.3, 0.04], [rattle('iron', 0.5, 5, 0.2, 1, fade(0.8), 0.0007), 0.12, 0.09], drawn(0.24, 1, 3000, 0.22, 0.5)],
        // it scrapes over the ground, and that is all
        () => [[helm(0.17, 120, 98, 'oa', 0.75, 0.45, 0.6), 0.42, 0], [grains(0.2, 60, 1500, 5200, 1.2, mid()), 0.5, 0.05], [knock('iron', 1.3, 0.0009), 0.16, 0.06], blown(0.3, 0.8, 0.16, 0.86)],
      ][i]())),
    },
    // it is over, for now
    breathEase: {
      n: 4,
      lufs: -26,
      make: say(0.15, i => lay(...[
        () => [drawn(0.8, 0.8, 1900), blown(1.3, 1, 0.92, 0.68), [strain(0.5, 0.8, 70, 110), 0.07, 0.5]],
        // with a voice in it that he did not mean to use
        () => [drawn(0.62, 0.85, 2100), blown(1.1, 0.8, 0.74, 0.72), [helm(0.7, 112, 78, 'oa', 0.35, 0.25, 0.7), 0.24, 0.76]],
        // he shakes out his shoulders
        () => [drawn(0.7, 0.8, 1900), [rattle('iron', 0.36, 8, 0.4, 1, fade(0.8), 0.0007), 0.09, 0.78], [cloth(0.4, hump(0.3, 0.38), 0.3), 0.12, 0.74], blown(1, 0.95, 0.86, 0.7)],
        // and swallows
        () => [drawn(0.56, 0.85, 2200), blown(0.7, 0.9, 0.62, 0.76), [drip(rr(280, 350), 0.035, 0.6), 0.14, 1.36], [tick(rr(1300, 1700), 0.012), 0.12, 1.385]],
      ][i]())),
    },
    // he had drowned, and wakes beside his beacon: the first breath of a man who comes up from below (src/game/senses.js, before the lantern takes)
    breathBack: {
      n: 5,
      lufs: -22,
      make: say(0.2, i => lay(...[
        // all of it at once, and only then does he breathe out
        () => [drawn(0.62, 1.06, 3600, 0, 0.8), [helm(0.3, 210, 262, 'e', 0.75, 0.5, 0.75), 0.16, 0.06], blown(0.7, 0.9, 0.78, 0.8), [helm(0.24, 118, 92, 'oa', 0.6, 0.4, 0.6), 0.2, 0.8]],
        // water first
        () => [[helm(0.1, 140, 100, 'a', 0.9, 0.9, 0.5), 0.6, 0], [bubbles(0.3, 14, 190, 700, fade()), 0.3, 0.02], [helm(0.13, 126, 88, 'o', 0.95, 0.9, 0.5), 0.55, 0.2], [squelch(0.2, 420), 0.14, 0.22], drawn(0.44, 1.04, 3400, 0.42, 0.8), blown(0.6, 0.9, 0.9, 0.8)],
        // it catches twice before it will go in
        () => [drawn(0.12, 1.1, 3500, 0, 0.6), [tick(1100, 0.02), 0.2, 0.12], drawn(0.14, 1.06, 3300, 0.2, 0.65), [tick(960, 0.02), 0.18, 0.34], drawn(0.42, 0.98, 3000, 0.42, 0.8), [wavers(blown(0.8, 1, 0)[0], 10), 0.9, 0.9]],
        // he sits up with it, and everything he wears comes along
        () => [drawn(0.5, 1, 3200, 0, 0.75), [rattle('iron', 0.4, 12, 0.4, 1.1, fade(0.8), 0.0007), 0.14, 0.1], [cloth(0.5, hump(0.2, 0.48), 0.3), 0.2, 0.06], [links(0.3, 9, fade(), 0.3, 0.6), 0.1, 0.24], blown(0.5, 1, 0.56, 0.78), drawn(0.3, 0.9, 2600, 1.02, 0.5), blown(0.5, 0.7, 1.3, 0.76)],
        // a cry that was still in him from before
        () => [[helm(0.36, 196, 120, 'ao', 0.8, 0.7, 0.6), 0.5, 0], blown(0.3, 0.8, 0.04, 0.84), drawn(0.4, 1.02, 3100, 0.44, 0.7), blown(0.26, 0.9, 0.84, 0.86), drawn(0.26, 0.96, 2800, 1.12, 0.5), blown(0.5, 0.8, 1.38, 0.78)],
      ][i]())),
    },
    // the game is held, and he holds his breath with it (UI.pause); and lets it go
    breathHeld: {
      n: 3,
      lufs: -30,
      make: say(0.1, i => lay(...[
        () => [drawn(0.42, 0.86, 2300), [tick(620, 0.02), 0.24, 0.42], [tone(0.7, dec(0.5, 0.03), sweep(84, 58, 0.6), 0.2), 0.34, 0.4]],
        () => [drawn(0.16, 0.95, 2700, 0, 0.42), drawn(0.26, 0.85, 2200, 0.17), [thump(96, 0.2, 0.3), 0.4, 0.42], [cloth(0.16, hump(0.4, 0.16), 0.3), 0.1, 0.4]],
        () => [drawn(0.34, 0.8, 2000), [drip(rr(290, 350), 0.035, 0.6), 0.14, 0.38], [tone(0.6, dec(0.44, 0.03), sweep(74, 52, 0.5), 0.2), 0.36, 0.36]],
      ][i]())),
    },
    breathFree: {
      n: 3,
      lufs: -30,
      make: say(0.1, i => lay(...[
        () => [blown(0.6, 1, 0, 0.8), [bubbles(0.5, 14, 260, 900, fade()), 0.16, 0.02]],
        () => [[tick(760, 0.016), 0.2, 0], blown(0.42, 1, 0.01, 0.86), drawn(0.3, 0.85, 2200, 0.5, 0.35)],
        () => [[nz(0.4, hump(0.12, 0.4, 1.4), sweep(2100, 900, 0.36), 1.1), 0.7, 0], [bubbles(0.7, 20, 220, 1200, fade()), 0.24, 0.03], [links(0.12, 4, fade(), 0.3, 0.6), 0.05, 0.1]],
      ][i]())),
    },
    death: {
      n: 1,
      from: 2,
      lufs: -13,
      // the other way to go: no cry, the breath simply does not come back
      make: say(0.35, () => lay([helm(0.5, 128, 92, 'oa', 0.7, 0.8, 0.5), 0.7], [helm(1.5, 104, 52, 'uo', 0.75, 0.5, 0.6), 0.6, 0.62], [exhale(1.8, 1, 0.7), 0.4, 1.5], [tone(3.4, hump(0.2, 3.3, 1.2), sweep(74, 37, 2.8), 0.3), 0.45], [links(1.4, 30, fade()), 0.1, 0.3], [knock('iron', 1.8, 0.001), 0.16, 1.9]), 0.8, 'cathedral'),
    },
    armor: {
      n: 5,
      from: 4,
      lufs: -26,
      make: say(0.1, i =>
        lay([rattle('iron', rr(0.24, 0.42), [6, 12, 8, 14, 5][i], 0.4, [1.2, 0.9, 1.4, 0.8, 1.1][i], i % 2 ? mid() : fade(0.8), 0.0007), 0.7], [cloth(rr(0.24, 0.36), hump(rr(0.25, 0.5), 0.3), 0.3), 0.45], [knock(i > 2 ? 'hollow' : 'wood', rr(0.9, 1.5), 0.0014), 0.25, rr(0.02, 0.1)], ...(i === 1 || i === 4 ? [[strain(0.24, 0.7, 90, 160), 0.14, 0.04]] : [])),
      ),
    },
    // the anchor drawn out of a place it has been in too long
    draw: {
      n: 1,
      from: 2,
      lufs: -22,
      make: say(0.1, () => lay([bank(slip(0.62, pts([0, 700], [0.3, 1100], [0.62, 2300]), hump(0.7, 0.62), 0.32, 0.0002), plateM(840, 40, 1.6, 0.5, 6000), 1.3), 0.8], [links(0.5, 18, rise()), 0.3], [clang(580, 24, 1.1, 0.0003, 6000, 1500), 0.2, 0.58])),
    },
    landLight: {
      n: 4,
      from: 3,
      lufs: -20,
      make: say(0.1, i => lay([thump(rr(76, 92), 0.12, 0.4), 0.9], [thump(rr(84, 100), 0.08, 0.3), rr(0.3, 0.6), [0.05, 0.075, 0.035, 0.1][i]], [knock(['stone', 'stone', 'hollow', 'stone'][i], rr(1.3, 1.7)), 0.4], [links(0.2, [7, 11, 5, 9][i], fade(1.3)), 0.2, 0.02], [cloth(0.22, hump(0.3, 0.22)), 0.22])),
    },
    landBody: {
      n: 3,
      from: 4,
      lufs: -13,
      make: say(0.1, i => lay(...down(0.8, [74, 88, 82][i]), [knock('flesh', rr(1.6, 2.1), 0.003), 0.5], [knock('iron', rr(1.3, 1.9), 0.0009), 0.18, 0.01], [cloth(0.32, hump(0.2, 0.32), 0.7), 0.3, 0.03], [knock('flesh', 1.2, 0.003), 0.4, [0.1, 0.17, 0.13][i]], [thump(70, 0.12, 0.3), 0.3, [0.11, 0.18, 0.14][i]])),
    },
    landHuge: {
      n: 1,
      from: 2,
      lufs: -6.5,
      make: say(
        0.22,
        () =>
          lay(
            ...down(7, 31),
            [nz(2.6, t => ss(0, 0.05, t) * exp(-t * 1.7), sweep(4400, 400, 1.7), 0.6, 'lp'), 0.6, 0.02],
            [bank(blow(0.003, 0.3), [[63, 3, 0.55], [91, 2.5, 0.5], [147, 1.9, 0.34], [216, 1.5, 0.26], [352, 1, 0.16], [574, 0.7, 0.09]], 3.4), 0.5, 0.01],
            [creak(2, 5, sweep(26, 7, 2), hump(0.2, 2), 0.2), 0.36, 0.35],
            [creak(1, 3.6, sweep(36, 14, 1), hump(0.4, 1), 0.2), 0.22, 1.2],
            [grains(2.3, 180, 1500, 7000, 2, u => ss(0.08, 0.3, u) * (1 - u), 0.003, 0.011), 0.22, 0.25],
            [rattle('stone', 1.6, 30, 0.4, 1.8, u => u * (1 - u)), 0.22, 0.6],
            [bubbles(2, 60, 240, 1500, fade()), 0.16, 0.35],
          ),
        1.7,
        'hall',
      ),
    },

    // ───── the anchor on its chain
    castWhirl: {
      n: 3,
      from: 2,
      lufs: -17,
      make: say(0.1, i => {
        const d = [0.48, 0.56, 0.52][i];
        return lay([links(d, [34, 48, 40][i], rise([0.7, 1, 0.5][i])), 0.5], [whoosh(d, [1050, 800, 940][i], [220, 170, 200][i], [0.7, 0.78, 0.66][i], 1.3, 1.8), 0.8], [whoosh(d, [380, 310, 350][i], 90, 0.7, 1.5), 0.55], [rope(d * 0.8, sweep(70, [170, 140, 200][i], d * 0.8), rise()), 0.08]);
      }),
    },
    ripoStart: { n: 2, from: 2, lufs: -18, make: say(0.1, i => lay([whoosh([0.42, 0.34][i], [1850, 2500][i], [280, 380][i], [0.8, 0.74][i], 1.2, 1.5), 0.8], [links(0.3, [18, 11][i], rise()), 0.25], [clang([730, 910][i], 20, 0.55, 0.0003, 6000, 1500), 0.22, [0.33, 0.26][i]], [slip(0.2, sweep(700, 1500, 0.2), hump(0.7, 0.2), 0.3, 0.0002), 0.06, 0.12])) },
    charged: { n: 1, from: 2, lufs: -22, make: say(0.15, () => lay([glass(m2f(86), 1), 0.65], [glass(m2f(93), 0.7), 0.5, 0.035], [clang(980, 20, 0.7, 0.0003, 6000, 1600), 0.2], [tone(0.55, dec(0.5, 0.004), k(m2f(50)), 0.6, 0.35), 0.42])) },

    // ───── the lantern
    lampTap: {
      n: 3,
      from: 2,
      lufs: -28,
      make: say(0.2, i => {
        // it is tapped, and the light in it looks up: once, twice, or it has to be asked
        const f = [1810, 1640, 1750][i],
          up = [0.2, 0.26, 0.44][i],
          m = [76, 71, 74][i];
        return lay([glass(f, 0.35, 0.0005), 0.5], ...(i ? [[glass(f * 0.985, 0.3, 0.0005), 0.4, [0, 0.13, 0.16][i]]] : []), ...(i > 1 ? [[glass(f * 1.01, 0.3, 0.0005), 0.5, 0.31]] : []), [tone(0.9, hump(0.25, 0.85, 1.3), t => m2f(m) * (1 + 0.008 * sin(t * [27, 21, 24][i])), 0.14), 0.55, up], [tone(0.8, hump(0.3, 0.75, 1.3), k(m2f([81, 78, 86][i])), 0.1), 0.22, up + 0.09]);
      }),
    },
    flareUp: { n: 3, from: 2, lufs: -24, make: say(0.1, i => lay([whoosh([0.24, 0.17, 0.21][i], [2500, 3300, 2850][i], [460, 600, 420][i], [0.74, 0.82, 0.78][i], 1, 1.5), 0.8], [glass(m2f([93, 98, 95][i]), 0.3, 0.0008), 0.2, [0.05, 0.02, 0.035][i]], [knock('iron', [0.7, 0.52, 0.6][i], 0.0004), 0.2], [grains(0.2, 7, 1800, 5200, 2, rise(), 0.002, 0.006), 0.12])) },
    drink: {
      n: 2,
      from: 2,
      lufs: -20,
      make: say(
        0.3,
        i => {
          // the light is swallowed, and answers from lower down, or from higher up
          const m = [
              [62, 69, 74],
              [66, 74, 81],
            ][i],
            g = [
              [93, 86, 90, 81],
              [90, 98, 93, 102],
            ][i];
          return lay([nz(1.1, hump(0.6, 1.05, 1.3), sweep([380, 460][i], [2000, 2600][i], 0.95), 1.4), 0.45], [squelch(0.7, [8, 12][i], 300, 900), 0.22, 0.15], ...m.map((n, j) => [hum(n, 0.25 + 0.12 * (i ? 2 - j : j), 1.1, i ? 'uo' : 'u'), 0.22]), ...Array.from({ length: 12 }, (_, j) => [glass(m2f(g[j % 4]), 0.8), 0.07, 0.3 + j * 0.09 + rr(0, 0.02)]), [tone(1.8, hump(0.6, 1.7), k(m2f(50)), 0.5, 0.2), 0.3]);
        },
        0.8,
        'hall',
      ),
    },
    // a flame put out: with a wet finger and thumb, with one breath, or with a cap on a stick
    snuff: {
      n: 4,
      from: 2,
      lufs: -28,
      make: say(0.1, i => lay(...[
        () => [[tick(1400, 0.03), 0.5], [grains(0.34, 60, 2400, 7200, 2.4, fade(1.4), 0.002, 0.007), 0.6, 0.004], [nz(0.5, t => exp(-t * 11), sweep(3800, 1800, 0.3), 1), 0.3, 0.004]],
        () => [[nz(0.42, hump(0.34, 0.4, 1.3), sweep(700, 1500, 0.3), 0.9), 0.7], [nz(0.5, t => ss(0, 0.02, t) * exp(-t * 9), sweep(2400, 460, 0.3), 1), 0.5, 0.26], [tick(980, 0.03), 0.2, 0.27]],
        () => [[knock('iron', 0.35, 0.0012), 0.4], [nz(0.7, t => ss(0, 0.01, t) * exp(-t * 6), sweep(1500, 280, 0.5), 0.8, 'lp'), 0.7, 0.01], [glass(1240, 0.5, 0.001), 0.1, 0.002]],
        // it does not want to
        () => [[nz(0.3, t => ss(0, 0.02, t) * exp(-t * 14), sweep(2100, 520, 0.2), 1), 0.5], [nz(0.24, hump(0.5, 0.23), k(620), 1.2), 0.3, 0.24], [nz(0.6, t => ss(0, 0.02, t) * exp(-t * 7), sweep(2900, 400, 0.4), 1), 0.7, 0.42], [grains(0.4, 7, 2400, 5600, 3, fade(), 0.001, 0.004), 0.3, 0.44]],
      ][i]())),
    },

    // ───── the line, and what is tied to it
    lineTug: {
      n: 2,
      from: 2,
      lufs: -24,
      make: say(0.1, i => lay([rope(0.34, sweep([46, 36][i], [190, 150][i], 0.3), hump(0.6, 0.34, 1.3)), 0.8], [strain(0.3, [0.8, 1][i], 60, 140), 0.35, 0.03], [rope(0.42, sweep([40, 52][i], [180, 220][i], 0.4), hump(0.6, 0.42, 1.3)), 1, 0.62], [strain(0.36, [1.1, 0.9][i], 56, 126), 0.4, 0.66], [thump([112, 126][i], 0.06), 0.22, 0.3], [thump([104, 116][i], 0.07), 0.28, 1], [links(0.16, 4, fade()), 0.05, 1.02])),
    },
    tie: {
      n: 2,
      from: 2,
      lufs: -22,
      make: say(0.1, i => lay([rope(0.22, k([115, 145][i]), hump(0.5, 0.22)), 0.6], [rope(0.2, k([150, 175][i]), hump(0.5, 0.2)), 0.6, [0.25, 0.19][i]], [knock('iron', [2, 2.4][i], 0.0014), 0.5, [0.47, 0.38][i]], [thump([114, 128][i], 0.08), 0.5, [0.47, 0.38][i]], [rope(0.26, sweep(60, [170, 195][i], 0.26), hump(0.7, 0.26)), 0.6, [0.51, 0.43][i]], ...(i ? [] : [[rope(0.14, sweep(110, 200, 0.14), hump(0.6, 0.14)), 0.5, 0.78]]))),
    },

    // ───── what a blow meets
    hitStone: { n: 4, from: 3, lufs: -14, make: say(0.1, i => lay([knock('stone', [1.9, 1.5, 2.2, 1.6][i], 0.0003), 0.9], [clang([640, 790, 560, 860][i], 24, rr(0.35, 0.6), 0.0002, 6000, 1400), rr(0.28, 0.45)], [rattle('stone', rr(0.2, 0.34), [12, 22, 18, 9][i], 0.2, [0.6, 0.5, 0.8, 0.45][i], fade()), 0.4, 0.02], [thump(rr(92, 118), 0.08), 0.6])) },
    crackStone: { n: 4, from: 3, lufs: -13, make: say(0.1, i => lay([knock('stone', [3, 2.3, 2.8, 2.5][i], 0.0003), 1], [knock('stone', [1.6, 1.9, 1.4, 2][i], 0.0003), [0.4, 0.55, 0.3, 0.6][i], [0.05, 0.035, 0.07, 0.022][i]], [thump(rr(66, 82), 0.2, 0.6), 0.8], [rattle('stone', rr(0.42, 0.62), [40, 56, 34, 60][i], 0.2, 1.1, fade(1.6)), 0.5, 0.02], [tick(rr(1800, 2500), 0.02), 0.5])) },
    cutRope: {
      n: 4,
      from: 3,
      lufs: -18,
      make: say(0.1, i => {
        // strand after strand, and then all that is left of it at once
        const l = [],
          n = [4, 7, 5, 8][i];
        let t = 0.01;
        for (let j = 0; j < n; j++) {
          l.push([nz(0.04, dec(0.022, 0.0004), k(rr(900, 2300)), 1), rr(0.45, 0.8) + (j === n - 1 ? 0.3 : 0), t], [knock('wood', rr(0.4, 0.75), 0.0004), 0.35, t]);
          t += rr(0.022, 0.08);
        }
        return lay(...l, [rope(0.35, sweep(rr(150, 210), 50, 0.35), fade()), 0.4], [whoosh(0.2, rr(1300, 1800), 400, 0.3, 1), 0.3, t]);
      }),
    },
    dentMetal: { n: 4, from: 3, lufs: -12, make: say(0.1, i => lay([clang([104, 131, 146, 112][i], 40, rr(0.6, 0.95), 0.0011, 1100), 0.9], [thump(rr(60, 74), 0.2, 0.5), 0.9], [knock('iron', rr(2, 2.8), 0.0008), 0.35], [slip(0.14, sweep(240, 90, 0.14), fade(), 0.5, 0.0005), 0.14, 0.015]), 1.6) },
    thudWood: { n: 4, from: 3, lufs: -20, make: say(0.1, i => lay(...tumble(i === 3 ? 'wood' : 'hollow', [1.15, 0.85, 1, 1.5][i], 0.0008, rr(96, 114), [5, 7, 4, 6][i]))) },
    oilCatch: { n: 2, from: 2, lufs: -18, make: say(0.1, i => lay([nz(0.9, t => ss(0, [0.16, 0.09][i], t) * exp(-t * [3.6, 4.8][i]), t => 200 + [760, 1100][i] * exp(-t * 4), 0.8, 'lp'), 1], [whoosh(0.4, [1050, 1400][i], 240, [0.42, 0.3][i], 1), 0.5], [thump([52, 61][i], 0.3), 0.6, [0.08, 0.04][i]], [grains(0.8, [30, 52][i], 900, 5000, 2, mid(), 0.002, 0.01), 0.27, 0.1])) },
    // water that boils away on what is too hot for it
    sizzle: { n: 3, from: 2, lufs: -24, make: say(0.1, i => lay([nz([1.1, 0.7, 0.95][i], dec([0.95, 0.55, 0.8][i], 0.02), t => [4700, 5600, 5100][i] - 1700 * t, 0.8), 0.7], [grains([1, 0.65, 0.9][i], [150, 130, 210][i], 2400, 9000, 3, i > 1 ? mid() : fade(), 0.001, 0.006), 0.7], [nz(0.4, dec(0.3, 0.02), k([800, 1050, 900][i]), 1), 0.2], [bubbles(0.5, 14, 700, 2400, fade()), 0.14, 0.03])) },
    breakCandle: { n: 2, from: 2, lufs: -22, make: say(0.1, i => lay([knock('flesh', [0.8, 0.6][i], 0.0012), 0.8], [rattle('wood', 0.32, [7, 12][i], 0.3, 0.6, fade(), 0.0009), 0.4, 0.03], [nz(0.2, dec(0.12, 0.01), k([820, 1000][i]), 1), 0.25], [tick([900, 1300][i], 0.03), 0.3])) },

    // ───── water and what drips
    spatter: {
      n: 4,
      from: 4,
      lufs: -25,
      make: say(0.1, i => {
        const l = [];
        for (let j = 0; j < [11, 20, 15, 24][i]; j++) {
          const t = rn() ** [1.8, 1.1, 1.4, 1.2][i] * [0.26, 0.4, 0.34, 0.46][i];
          l.push([nz(0.03, dec(0.016, 0.0006), k(lr(900, 3600)), 1.3), rr(0.2, 1), t], [drip(lr(450, 1400), 0.014), rr(0.1, 0.5), t + 0.003]);
        }
        return lay(...l);
      }),
    },

    // ───── floors that had four takes where the others have ten
    stepReef: { n: 5, from: 5, lufs: -27, make: say(0.1, i => lay(...boot(90, 0.8), [rattle('shell', rr(0.12, 0.2), [22, 36, 28, 18, 40][i], 0.5, 1.4, fade(1.3), 0.0003), 0.55], [rattle('stone', 0.1, [6, 10, 8, 12, 5][i], 0.3, 0.8, fade()), 0.4], ...(i === 3 ? [[knock('shell', 1.5, 0.0002), 0.4, 0.04]] : []))) },
    stepSlag: { n: 5, from: 5, lufs: -27, make: say(0.1, i => lay(...boot(100), [rattle('slag', rr(0.1, 0.17), [12, 20, 15, 22, 10][i], 0.4, 1.1, fade(1.2)), 0.55], [knock('stone', rr(1, 1.4), 0.0004), 0.5], [rattle('glass', 0.16, [3, 7, 5, 4, 8][i], 0.7, 1.2, mid()), 0.1, 0.02])) },

    // ───── small tools on a wooden table
    pickup: {
      n: 3,
      from: 2,
      lufs: -22,
      make: say(0.2, i => {
        // always a step up into the lantern's chord
        const [a, b, c] = [
          [78, 86, 0],
          [81, 90, 0],
          [74, 81, 86],
        ][i];
        return lay([cloth(0.2, hump(0.3, 0.2)), 0.3], [knock(['shell', 'wood', 'brass'][i], [1.1, 0.8, 0.7][i], 0.0004), 0.3, 0.04], [glass(m2f(a), 0.9), 0.5, 0.07], [glass(m2f(b), 1.1), 0.4, [0.17, 0.16, 0.15][i]], ...(c ? [[glass(m2f(c), 1.1), 0.36, 0.24]] : []), [tone(0.6, dec(0.5, 0.01), k(m2f(62)), 0.3), 0.25, 0.07]);
      }),
    },
    nacre: { n: 3, from: 4, lufs: -27, make: say(0.2, i => lay(...Array.from({ length: 7 }, (_, j) => [glass(m2f([86, 88, 93, 95, 98, 100, 105][(j * [2, 5, 4][i] + i) % 7]), rr(0.3, 0.8), 0.0005), rr(0.2, 0.6), j * [0.052, 0.038, 0.045][i] + rr(0, 0.03)]), [nz(0.4, hump(0.4, 0.4), sweep(2500, 5200, 0.4), 1), 0.1])) },
    lock: { n: 3, from: 2, lufs: -28, make: say(0.1, i => lay([knock('brass', [0.74, 0.88, 0.8][i], 0.0003), 0.4], [tick([3200, 2700, 3000][i], 0.01), 0.5], [knock('brass', [0.6, 0.7, 0.62][i], 0.0003), 0.5, [0.052, 0.068, 0.06][i]])) },
    page: {
      n: 3,
      from: 3,
      lufs: -29,
      make: say(0.1, i => {
        const d = [0.42, 0.3, 0.36][i];
        return lay([grains(0.12, [10, 18, 14][i], 1800, 5200, 1.5, fade(), 0.002, 0.006), 0.4], [nz(d, hump([0.6, 0.5, 0.45][i], d, 1.5), t => [1250, 1650, 1450][i] + 2600 * t, 0.9), 0.7, 0.05], [grains(d, [26, 40, 48][i], 1500, 5600, 1.6, mid(), 0.002, 0.008), 0.4, 0.06], [knock('flesh', rr(0.6, 0.8), 0.0035), 0.4, d + 0.06], [nz(0.12, dec(0.08, 0.004), k(900), 1), 0.2, d + 0.06]);
      }),
    },
    // his own blood, when there is little of it left
    heart: { n: 2, from: 2, lufs: -19, make: say(0.05, i => lay([thump([50, 54][i], 0.2), 1], [knock('flesh', [2.5, 2.3][i], 0.006), 0.5], [thump([58, 62][i], 0.13), [0.62, 0.78][i], [0.2, 0.18][i]], [knock('flesh', [2.1, 1.9][i], 0.005), 0.35, [0.2, 0.18][i]])) },
  },
  moments: {
    // two pulls on the line: talk to me
    tug: { n: 2, from: 2, lufs: -25, make: say(0.1, i => lay([rope(0.3, sweep([56, 44][i], [205, 175][i], 0.3), hump(0.6, 0.3)), 0.8], [rope(0.36, sweep([46, 58][i], [195, 225][i], 0.36), hump(0.6, 0.36)), 1, 0.5], [thump([126, 114][i], 0.06), 0.2, 0.28], [thump([121, 110][i], 0.07), 0.25, 0.84], [strain(0.26, 0.8, 70, 150), 0.16, 0.52])) },
    // sitting down at a beacon, on another evening
    rest: {
      n: 1,
      from: 2,
      lufs: -19.5,
      make: say(
        0.35,
        () => {
          const v = { type: 1, effort: 0.25, breath: 0.2, scoop: 0.5, vib: 0.12 };
          return lay(...[50, 57, 64, 66].map((m, j) => [norm(addb(sing(held(m, 0.05 + 0.07 * j, 2.1, 0.7), { type: m < 56 ? 3 : 2, vow: 'uo', effort: 0.3, breath: 0.12, tune: 0.1 }, 1.4), sing(held(m, 0.09 + 0.07 * j, 2, 0.6), { type: m < 56 ? 3 : 1, vow: 'u', effort: 0.25, breath: 0.2, tune: 0.16 }, 1.4), 0.8)), 0.3]), [norm(sing(score('mp f#4/.7=m ~a4/.6=m ~d5/1.5=m', 76, 0.4), v)), 0.2], [exhale(1.3, 1, 0.95), 0.1, 0.15]);
        },
        0.8,
        'hall',
      ),
    },
  },
};

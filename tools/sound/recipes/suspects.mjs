// What they make of him (src/audio/suspects.js), out of the same throats, ropes and bells as their other cries (voices.mjs).
//   KINDWary   something has caught its ear. It breaks off, and asks
//   KINDSeek   it looks for him: it feels, sniffs, knocks, and listens for the answer
//   KINDQuit   it was nothing. It lets go of its breath, and shakes itself
// They are quieter than the cry of one that knows, and none of them is ever a word. Under his cape the player goes by these alone, so the three must not be mistaken for each other:
// the first goes up and stops, the second comes in small pieces with silence between them, the third goes down.
import * as K from '../kit.mjs';
import * as D from '../dsp.mjs';
import { say, fall, crack, chor, some, hands, floats, gasps, hel, wid, sob, bark, growl, howl, skin, steel, pen, bronze, groan, cinders } from './voices.mjs';

const { rr, pts, arc, swell, sweep, hump, dec, fade, rise, mid, throats, cry, one, sing, score, up, inhale, exhale, mouthed, whoosh, cloth, silt, bubbles, rattle, knock, slip, rope, pluck, glass, bell, plateM, bank, thump, tick, nz, lpf, hpf, lay, m2f, squelch, strain, creak, links, drip } = K,
  k = K.K,
  // one of these, each its own gesture
  ways = (near, ...L) => ({ n: L.length, make: say(near, i => lay(...L[i]())) }),
  // a dog's nose at work: so many times in, and once out. at: when it begins
  sniffs = (n, at = 0, g = 1, size = 1.35) => [...Array.from({ length: n }, (_, j) => [inhale(0.1, 1, size), g * rr(0.7, 1), at + j * 0.135 + rr(0, 0.02)]), [exhale(0.24, 1, size * 0.95), g * 0.8, at + n * 0.135 + 0.05]],
  // a psalm that is only hummed
  hums = (line, bpm = 74, vib = 0.05) => sing(score(line, bpm, 0.05), { type: 1, breath: 0.6, effort: 0.2, vib, glide: 0.25 });

const BEAT = 5 / 6, // seconds from one beat of his heart to the next
  TAU = Math.PI * 2;

export default {
  core: {
    // The blood in his own ears, five beats of it: a rush that opens and shuts, twice for each, and hardly a knock behind it. src/audio/suspects.js turns it up and makes it go
    // faster the more somebody suspects him
    blood: {
      loop: 5 * BEAT,
      lufs: -22,
      make: r => {
        const s = 5 * BEAT + 0.9,
          d = D.make(s),
          rush = (t, g, sec, f) =>
            D.add(d, D.gain(D.bp(D.noise(sec, r, 'pink'), D.bend([0, f * 0.55], [sec * 0.3, f], [sec, f * 0.5]), 0.9), u => Math.sin((Math.PI * Math.min(1, u / (sec * 0.62))) / 2) ** 2 * Math.max(0, 1 - u / sec) ** 1.5), t, g);
        for (let t = 0.02; t < s - 0.5; t += BEAT) {
          const g = r.in(0.9, 1.1);
          rush(t, 1.5 * g, 0.36, r.in(480, 560));
          rush(t + 0.29, 0.9 * g, 0.3, r.in(400, 470));
          D.add(d, D.thump(0.2, 84, 47, 0.11), t + 0.03, 0.34 * g);
          D.add(d, D.thump(0.16, 96, 58, 0.08), t + 0.32, 0.2 * g);
        }
        return d;
      },
    },
  },
  moments: {
    // A wild jellyfish that has opened: a wet finger on the rim of a glass, and it never quite stops. Whoever goes by his ears finds it by this. a, b and e, as in dark.mjs
    jellyHum: {
      loop: 6,
      lufs: -34,
      make: r => {
        const s = 6.8,
          d = D.make(s);
        // [Hz, how strong, how many times it swells in the six seconds, when]
        for (const [f, g, n, at] of [[440, 1, 2, 0], [440.5, 0.7, 3, 0.4], [659.5, 0.55, 3, 0.7], [988, 0.3, 4, 0.2], [1319, 0.16, 5, 0.55], [1976, 0.07, 7, 0.1]])
          for (let i = 0; i < d.length; i++) {
            const t = i / D.SR;
            d[i] += g * Math.sin(TAU * f * t + 0.9 * Math.sin(TAU * t * (2 / 3))) * (0.3 + 0.7 * Math.sin(Math.PI * n * (t / 6 + at)) ** 2);
          }
        // and the water that it moves
        const w = r.in(0, 1);
        return D.blend(s, [d, 0, 0], [D.gain(D.bp(D.noise(s, r, 'pink'), 900, 1.2), t => 0.25 + 0.75 * Math.sin(Math.PI * ((4 * t) / 6 + w)) ** 4), 0, -13]);
      },
    },
  },
  foe_hollow: {
    hollowWary: {
      lufs: -20,
      ...ways(
        0.12,
        // the breath stops in the slits of the helm, the helm comes round, and something in it asks
        () => [[inhale(0.3, 1, 0.72), 0.65], [links(0.16, 5, fade(), 0.4, 0.9), 0.25, 0.26], [strain(0.34, 1, 60, 150), 0.32, 0.28], [hel(0.4, 74, 'ue', 0.55, 0.4, 0.9, fall(0.4, -3, 6), 2600), 1, 0.52]],
        // a wet mouth shuts. Then nothing, and then: hm
        () => [[squelch(0.16, 9, 240, 1100), 0.7], [knock('brass', 1.7, 0.0011), 0.2, 0.17], [hel(0.55, 66, 'mu', 0.4, 0.3, 0.7, pts([0, -2], [0.3, -2], [0.55, 7]), 2600), 0.95, 0.42], [drip(620, 0.05, 0.5), 0.12, 0.9]],
        // it had begun to growl already, and holds it
        () => [[hel(0.26, 92, 'oa', 0.9, 0.5, 0.8, fall(0.26, 2, 4), 2600), 0.9], [knock('hollow', 1.4, 0.0014), 0.3, 0.27], [inhale(0.46, 1, 0.66), 0.6, 0.5], [links(0.5, 8, mid(), 0.4, 0.8), 0.16, 0.45]],
        // two short snuffs through all that water
        () => [[inhale(0.13, 1, 0.9), 0.8], [inhale(0.16, 1, 0.84), 0.9, 0.24], [bubbles(0.4, 12, 220, 900, fade()), 0.25, 0.3], [strain(0.42, 1.1, 48, 170), 0.36, 0.44], [hel(0.3, 80, 'u', 0.5, 0.3, 0.9, fall(0.3, 0, 5), 2600), 0.7, 0.62]],
      ),
    },
    hollowSeek: {
      lufs: -22,
      ...ways(
        0.14,
        // it raps on its own helm, and listens to where that goes
        () => [[knock('brass', 1.9, 0.0009), 1], [knock('hollow', 2, 0.0016), 0.6], [knock('brass', 1.9, 0.0009), 0.75, 0.24], [knock('hollow', 2, 0.0016), 0.45, 0.24], [inhale(0.5, 1, 0.7), 0.4, 0.75], [knock('brass', 1.8, 0.001), 0.95, 1.5], [knock('hollow', 1.9, 0.0016), 0.6, 1.5]],
        // a long breath in through the slits, that whistles, and out again under water
        () => [[inhale(0.95, 1, 0.8), 0.8], [nz(0.8, hump(0.7, 0.8), sweep(1500, 2350, 0.8), 14), 0.3, 0.1], [bubbles(0.9, 34, 190, 800, fade()), 0.55, 1.05], [exhale(0.7, 1, 0.66), 0.45, 1.05]],
        // the point goes along the stones, and stops
        () => [[slip(0.62, sweep(240, 620, 0.62), hump(0.7, 0.62), 0.4, 0.0003), 0.42], [knock('iron', 1.6, 0.0005), 0.5, 0.63], [rattle('stone', 0.3, 5, 0.2, 0.5, fade()), 0.22, 0.6], [hel(0.5, 62, 'uo', 0.7, 0.3, 0.7, fall(0.5, 1, -3), 2400), 0.6, 1.02]],
        // it turns over in its harness what it might have been
        () => [[strain(0.7, 1.2, 34, 88), 0.55], [links(0.7, 14, mid(), 0.4, 1), 0.34, 0.12], [squelch(0.3, 14, 200, 900), 0.45, 0.7], [hel(0.34, 70, 'u', 0.6, 0.35, 0.8, fall(0.34, 0, 2), 2400), 0.8, 1], [hel(0.42, 64, 'o', 0.7, 0.35, 0.8, fall(0.42, 2, -2), 2400), 0.8, 1.56]],
      ),
    },
    hollowQuit: {
      lufs: -21,
      ...ways(
        0.12,
        // all of it out, and the weight goes back on the other foot
        () => [[exhale(0.9, 1, 0.68), 0.75], [hel(0.95, 82, 'ou', 0.6, 0.3, 1, fall(0.95, 2, -9), 2400), 0.8, 0.02], [links(0.6, 14, fade(), 0.4, 1), 0.3, 0.7], [strain(0.5, 1.2, 130, 44, 0.3), 0.4, 0.72]],
        // a snort, and it shakes the water off
        () => [[exhale(0.24, 1, 0.84), 1], [bubbles(0.24, 10, 300, 1200, k(1)), 0.4], [rattle('brass', 0.4, 6, 0.7, 1.4, fade()), 0.2, 0.4], [cloth(0.44, hump(0.4, 0.44), 1), 0.55, 0.36], [links(0.44, 12, mid(), 0.4, 0.9), 0.3, 0.38], [hel(0.42, 68, 'u', 0.5, 0.3, 0.8, fall(0.42, 0, -6), 2400), 0.55, 0.92]],
        () => [[hel(0.3, 76, 'm', 0.4, 0.3, 0.8, fall(0.3, 0, -3), 2200), 0.8], [knock('hollow', 1.8, 0.002), 0.4, 0.42], [exhale(1.1, 1, 0.62), 0.6, 0.5], [drip(520, 0.06), 0.14, 1.2], [drip(760, 0.05), 0.1, 1.5]],
      ),
    },
  },
  foe_chorister: {
    // the psalm breaks off, and two of the three throats go up to a question
    choristerWary: {
      lufs: -20,
      ...ways(
        0.14,
        () => [[throats(chor(0.24, 57, 'o', { loud: k(1), eff: 0.35 }), [0, 1], 0.3), 0.6], [inhale(0.2, 1, 1.1), 0.4, 0.3], [throats(chor(0.62, 57, 'uo', { bend: pts([0, 0], [0.2, 0], [0.62, 6]), loud: swell(0.12, 0.62, 0.4), eff: 0.35 }), [0, 6], 0.4), 0.9, 0.56]],
        () => [[throats(chor(0.8, 60, 'mo', { bend: pts([0, 0], [0.34, -1], [0.8, 5]), loud: swell(0.2, 0.8, 0.3), eff: 0.3 }), [0, 1, 7], 0.5), 0.9], [knock('shell', 1.5, 0.0005), 0.26, 0.84], [knock('wood', 1.3, 0.0009), 0.2, 0.87]],
        // each of them hears it for himself, one after the other
        () => [[cry(chor(0.3, 55, 'u', { bend: fall(0.3, 0, 3), eff: 0.35 })), 0.8], [cry(chor(0.3, 61, 'o', { bend: fall(0.3, 0, 3), eff: 0.35 })), 0.75, 0.24], [cry(chor(0.46, 67, 'i', { bend: fall(0.46, 0, 4), eff: 0.35, breath: 0.6 })), 0.7, 0.5]],
      ),
    },
    // a note is sent out, and they wait for it to come back. It comes back wrong, and they send another
    choristerSeek: {
      lufs: -22,
      ...ways(
        0.2,
        () => [[hums('p e4/.8=m'), 0.9], [hums('pp a#4/1.1=u'), 0.5, 1.15], [inhale(0.3, 1, 1.1), 0.18, 0.86]],
        () => [[hums('p c4/.35=m c4/.35=m f#4/1=u'), 0.9], [hums('pp c4/.9=m'), 0.35, 1.5]],
        () => [[knock('wood', 1.6, 0.0008), 0.6], [knock('wood', 1.6, 0.0008), 0.5, 0.3], [hums('p b3/1.3=u', 74, 0.16), 0.85, 0.62], [rattle('shell', 0.3, 5, 0.6, 1.3, fade()), 0.14, 0.34]],
        () => [[inhale(0.7, 1, 1), 0.5], [throats(chor(0.9, 53, 'uo', { bend: pts([0, 0], [0.5, 1], [0.9, -1]), loud: swell(0.3, 0.9, 0.35), eff: 0.25, breath: 0.6 }), [0, 6], 0.5), 0.8, 0.72], [cloth(0.6, hump(0.5, 0.6), 1), 0.2, 0.2]],
      ),
    },
    // two chords, and the psalm may go on
    choristerQuit: {
      lufs: -21,
      ...ways(
        0.2,
        () => [[hums('p e4/.8=a ~c4/1.5=m', 70), 0.8], [hums('p b3/.8=a ~a3/1.5=m', 70), 0.55, 0.03], [exhale(0.6, 1, 1), 0.2, 2]],
        () => [[exhale(0.5, 1, 1.05), 0.4], [hums('p f4/.7=u ~e4/.5=u ~d4/1.4=m', 78), 0.8, 0.4], [hums('p a3/1.2=u ~g3/1.4=m', 78), 0.5, 0.42], [knock('wood', 1.4, 0.001), 0.2, 0.2]],
      ),
    },
  },
  foe_hound: {
    houndWary: {
      lufs: -20,
      ...ways(
        0.12,
        // wuff, with its mouth shut
        () => [[bark(0.13, 1.15, 120, 74, 0.7), 1], [rope(0.42, sweep(24, 90, 0.42), rise()), 0.55, 0.14]],
        // every strand of it is pulled tight, and then it does not move
        () => [[rope(0.55, sweep(18, 120, 0.55), rise()), 0.9], [growl(0.42, sweep(30, 44, 0.42), 'u'), 0.75, 0.22], [inhale(0.12, 1, 1.4), 0.5, 0.72]],
        () => [...sniffs(2, 0, 0.8), [growl(0.6, sweep(26, 40, 0.6), 'uo', 1.2), 0.9, 0.62]],
        () => [[bark(0.1, 1.25, 150, 100, 0.6), 0.8], [bark(0.15, 1.12, 130, 78, 0.6), 1, 0.26], [rope(0.3, k(60), fade()), 0.3, 0.42]],
      ),
    },
    houndSeek: {
      lufs: -22,
      ...ways(
        0.12,
        () => [...sniffs(5), ...sniffs(3, 1.15, 0.8)],
        // it whines, as they do at a door
        () => [[howl('p e5/.35=u ~a5/.3=u ~f5/.5=u', 96, 1.25, 'uu'), 0.7], ...sniffs(3, 0.95, 0.6)],
        // its feet are knots. They patter, and it stands
        () => [...[0, 0.12, 0.21, 0.33].map((t, j) => [knock('flesh', 0.8, 0.0022), 0.7 - 0.1 * (j & 1), t]), ...[0, 0.12, 0.21, 0.33].map(t => [rope(0.09, k(rr(120, 210)), hump(0.3, 0.09)), 0.3, t]), ...sniffs(4, 0.56, 0.9), [growl(0.4, k(30), 'u'), 0.4, 1.4]],
        () => [[growl(0.75, pts([0, 26], [0.4, 38], [0.75, 24]), 'uou', 1.1), 0.8], [rope(0.7, sweep(40, 22, 0.7), hump(0.4, 0.7)), 0.5, 0.2], ...sniffs(2, 1.05, 0.8)],
      ),
    },
    houndQuit: {
      lufs: -21,
      ...ways(
        0.12,
        // it sneezes
        () => [[inhale(0.16, 1, 1.3), 0.45], [exhale(0.13, 1, 1.5), 1.1, 0.2], [bubbles(0.2, 9, 500, 1700, fade()), 0.3, 0.2], [rope(0.5, t => 130 + 90 * Math.sin(t * 62), hump(0.4, 0.5)), 0.6, 0.55]],
        // and shakes itself, from the nose to the frayed end
        () => [[rope(0.8, t => 150 + 110 * Math.sin(t * 54), hump(0.35, 0.8)), 0.9], [cloth(0.8, t => hump(0.35, 0.8)(t) * (0.5 + 0.5 * Math.sin(t * 54)), 0.9), 0.5], [exhale(0.4, 1, 1.25), 0.5, 0.86]],
        // a yawn with a whine at the end of it
        () => [[howl('p g4/.4=o ~e5/.25=a ~a4/.7=u', 88, 1.15, 'oau'), 0.55], [exhale(0.5, 1, 1.2), 0.5, 0.75], [rope(0.6, sweep(60, 20, 0.6), hump(0.3, 0.6)), 0.4, 0.8]],
      ),
    },
  },
  foe_widow: {
    // she has stopped crying
    widowWary: {
      lufs: -20,
      ...ways(
        0.14,
        () => [[throats(wid(0.36, 47, 'uo', { loud: sob(0.36, 5), eff: 0.25, breath: 0.9 }), [0, 0.4], 0.2), 0.6], [inhale(0.26, 1, 0.8), 0.7, 0.4], [throats(wid(0.6, 47, 'uo', { bend: pts([0, 0], [0.25, 0], [0.6, 5]), loud: swell(0.15, 0.6, 0.35), eff: 0.25 }), [0, 0.5], 0.25), 0.9, 0.78]],
        () => [[inhale(0.4, 1, 0.75), 0.85], [rattle('shell', 0.24, 4, 0.9, 1.8, fade()), 0.4, 0.42], [throats(wid(0.44, 50, 'ei', { bend: fall(0.44, -2, 4), loud: swell(0.08, 0.44, 0.4), eff: 0.3 }), [0, 0.5, 6], 0.3), 0.75, 0.6]],
        () => [[throats(wid(0.5, 44, 'mu', { bend: pts([0, 0], [0.22, -1], [0.5, 6]), loud: swell(0.1, 0.5, 0.4), eff: 0.2 }), [0, 7], 0.25), 0.9], [strain(0.5, 1.5, 28, 74), 0.4, 0.4], [cloth(0.3, hump(0.4, 0.3), 0.8), 0.25, 0.5]],
      ),
    },
    // she calls as one calls somebody small out of the dark, on two notes. Whoever has heard it once knows how near she is
    widowSeek: {
      lufs: -22,
      ...ways(
        0.2,
        () => [[throats(wid(0.55, 55, 'u', { bend: k(0), loud: swell(0.1, 0.55, 0.4), eff: 0.25, vib: 0.3 }), [0, 0.3], 0.2), 0.8], [throats(wid(0.95, 52, 'uo', { bend: pts([0, 0], [0.95, -1]), loud: swell(0.12, 0.95, 0.35), eff: 0.25, vib: 0.35 }), [0, 0.3], 0.2), 0.85, 0.62]],
        () => [[rattle('shell', 0.5, 7, 0.8, 1.7, mid()), 0.6], [silt(0.7, hump(0.4, 0.7), k(700), 3), 0.4, 0.1], [throats(wid(0.7, 53, 'ou', { bend: fall(0.7, 2, -2), loud: swell(0.12, 0.7, 0.35), eff: 0.2, vib: 0.3 }), [0, 0.3], 0.2), 0.7, 0.72]],
        // the lamp swings on its rod and she looks along the light
        () => [[strain(0.8, 1.3, 22, 48), 0.6], [glass(m2f(82), 1.2, 0.0014), 0.18, 0.5], [inhale(0.5, 1, 0.8), 0.45, 0.75], [exhale(0.6, 1, 0.8), 0.4, 1.3]],
      ),
    },
    widowQuit: {
      lufs: -21,
      ...ways(
        0.18,
        () => [[throats(wid(1.7, 50, 'ou', { bend: pts([0, 2], [0.6, 0], [1.7, -7]), loud: sob(1.7, 1.9), eff: 0.25, breath: 0.9 }), [0, 0.3], 0.2), 0.9], [cloth(0.8, hump(0.5, 0.8), 0.6), 0.2, 0.5]],
        () => [[exhale(0.8, 1, 0.8), 0.7], [silt(1, hump(0.3, 1), sweep(900, 320, 0.9), 3), 0.5, 0.4], [throats(wid(1, 45, 'u', { bend: fall(1, 1, -5), loud: sob(1, 2.6), eff: 0.2, breath: 0.9 }), [0, 0.3], 0.2), 0.7, 0.75], [knock('shell', 2, 0.001), 0.2, 1.4]],
      ),
    },
  },
  foe_fencer: {
    // the blade comes a hand's breadth out of its sheath, and all of him changes colour at once
    fencerWary: {
      lufs: -21,
      ...ways(
        0.12,
        () => [[skin(0.2, 34, 1300, 5200), 0.8], [slip(0.2, sweep(900, 2300, 0.2), hump(0.7, 0.2), 0.25, 0.0002), 0.4, 0.2], [steel(1480, 0.7), 0.5, 0.39]],
        () => [[cloth(0.22, hump(0.4, 0.22), 0.8), 0.6], [skin(0.4, 46, 4800, 1800), 0.8, 0.12], [inhale(0.24, 1, 1.2), 0.4, 0.3], [steel(1310, 0.4), 0.3, 0.6]],
        // the point is put to the ground, without a sound, or nearly
        () => [[steel(1610, 0.9), 0.7], [knock('stone', 0.5, 0.0006), 0.3, 0.004], [skin(0.3, 30, 1600, 4300), 0.6, 0.34]],
      ),
    },
    // tap, tap, as the blind do. And the colours run over him while he waits
    fencerSeek: {
      lufs: -23,
      ...ways(
        0.14,
        () => [[steel(1550, 0.5), 0.7], [knock('stone', 0.6, 0.0004), 0.4], [steel(1550, 0.6), 0.55, 0.28], [knock('stone', 0.6, 0.0004), 0.3, 0.28], [skin(0.7, 52, 1500, 3600), 0.55, 0.6]],
        () => [[skin(0.5, 40, 3300, 1500), 0.7], [skin(0.5, 40, 1600, 4000), 0.7, 0.62], [squelch(0.4, 6, 400, 1100), 0.3, 1.1]],
        () => [[whoosh(0.26, 1500, 3400, 0.5, 3, 2.6), 0.4], [steel(1420, 1.1), 0.35, 0.24], [cloth(0.4, hump(0.4, 0.4), 0.7), 0.4, 0.5], [steel(1550, 0.35), 0.4, 1], [knock('stone', 0.6, 0.0004), 0.35, 1]],
      ),
    },
    // and back it goes, down to the guard
    fencerQuit: {
      lufs: -22,
      ...ways(
        0.12,
        () => [[slip(0.34, sweep(2100, 760, 0.34), hump(0.4, 0.34), 0.25, 0.0002), 0.4], [knock('iron', 0.8, 0.0004), 0.8, 0.35], [steel(1180, 0.25), 0.3, 0.35], [skin(0.9, 40, 3600, 1100), 0.45, 0.5]],
        () => [[skin(0.6, 44, 4200, 1300), 0.8], [exhale(0.4, 1, 1.15), 0.4, 0.35], [cloth(0.36, hump(0.3, 0.36), 0.9), 0.5, 0.5], [knock('wood', 0.8, 0.0014), 0.25, 0.86]],
      ),
    },
  },
  foe_penitent: {
    // whatever he was ringing with, he lays his hand on it
    penitentWary: {
      lufs: -20,
      ...ways(
        0.14,
        () => [[bell(196, 0.5, 0.0009), 0.55], [knock('slag', 1.8, 0.0008), 0.4, 0.3], [groan(0.6, 16, 62, 190), 0.8, 0.3], [cinders(0.5, 6), 0.2, 0.7]],
        () => [[groan(0.42, 30, 90, 230), 0.7], [bronze(one(throats(pen(0.6, 38, 'mo', { bend: pts([0, 0], [0.25, 0], [0.6, 5]), loud: swell(0.1, 0.6, 0.4), eff: 0.35 }), [0, 0.4])), 131, 0.7), 0.95, 0.4]],
        () => [[cinders(0.3, 9), 0.5], [knock('iron', 2.4, 0.0009), 0.5, 0.26], [bronze(cry(pen(0.5, 41, 'uo', { bend: fall(0.5, -2, 4), eff: 0.3 })), 117, 0.8), 0.9, 0.5]],
      ),
    },
    // he beats his breast, once, twice: and the room says where it is hollow
    penitentSeek: {
      lufs: -22,
      ...ways(
        0.2,
        () => [[bell(233, 1.1, 0.0012), 0.7], [knock('slag', 2, 0.001), 0.6], [bell(233, 1.3, 0.0012), 0.6, 0.62], [knock('slag', 2, 0.001), 0.5, 0.62]],
        () => [[groan(1, 14, 38, 170), 0.8], [cinders(0.9, 12), 0.35, 0.3], [knock('iron', 2.6, 0.0008), 0.4, 1.02]],
        () => [[bronze(cry(pen(1.1, 36, 'uom', { bend: pts([0, 0], [0.5, 2], [1.1, -1]), loud: swell(0.25, 1.1, 0.35), eff: 0.25 })), 123, 0.8), 0.9], [cinders(1, 7), 0.2, 0.2]],
      ),
    },
    penitentQuit: {
      lufs: -21,
      ...ways(
        0.18,
        () => [[groan(0.9, 70, 13, 180), 0.8], [bronze(cry(pen(1, 37, 'ou', { bend: fall(1, 1, -7), loud: swell(0.1, 1, 0.5), eff: 0.25, breath: 0.6 })), 117, 0.7), 0.7, 0.1], [cinders(0.8, 16), 0.35, 0.7]],
        () => [[knock('slag', 2.2, 0.0014), 0.6], [bell(175, 1.8, 0.0016), 0.5, 0.01], [groan(0.6, 46, 12, 210), 0.5, 0.3], [cinders(0.6, 9), 0.3, 0.6]],
      ),
    },
  },
  foe_gleaner: {
    // so many of them, and all at once they hold their breath
    gleanerWary: {
      lufs: -20,
      ...ways(
        0.12,
        () => [[floats(0.35, 9, fade()), 0.5], [gasps(0.16, 12, true, k(1)), 1, 0.3], [rope(0.4, sweep(40, 130, 0.4), rise()), 0.5, 0.5]],
        () => [[gasps(0.7, 9, true, fade()), 0.8], [pluck(m2f(50), 0.5, 0.5, 0.3), 0.4, 0.62], [floats(0.2, 3, k(1)), 0.4, 0.66]],
        // one of them says hush
        () => [[hands(0.3, 7, fade()), 0.6], [nz(0.42, hump(0.25, 0.42), sweep(2600, 3500, 0.4), 1.4), 0.5, 0.34], [rope(0.3, sweep(60, 110, 0.3), rise()), 0.4, 0.7]],
      ),
    },
    // hands go over the floor, and over each other, and each tells the next one what it was
    gleanerSeek: {
      lufs: -22,
      ...ways(
        0.14,
        () => [[hands(1.1, 26, mid()), 1], [floats(1, 6, mid()), 0.35], [gasps(0.6, 4, true, k(1)), 0.4, 1.1]],
        () => [[pluck(m2f(46), 0.8, 0.5, 0.2), 0.5], [pluck(m2f(51), 0.8, 0.5, 0.2), 0.45, 0.4], [rope(0.6, sweep(70, 30, 0.6), hump(0.4, 0.6)), 0.5, 0.6], [hands(0.4, 7, k(1)), 0.6, 1.1]],
        () => [[hands(0.24, 6, k(1)), 0.8], [hands(0.24, 6, k(1)), 0.8, 0.55], [hands(0.3, 8, k(1)), 0.9, 1.05], [floats(0.3, 5, fade()), 0.4, 1.3], [gasps(0.3, 3, false, k(1)), 0.4, 1.4]],
      ),
    },
    gleanerQuit: {
      lufs: -21,
      ...ways(
        0.14,
        () => [[gasps(0.6, 16, false, fade()), 1], [rope(0.7, sweep(110, 24, 0.7), hump(0.25, 0.7)), 0.5, 0.2], [floats(0.9, 12, fade()), 0.5, 0.5]],
        () => [[floats(0.6, 14, mid()), 0.7], [cloth(0.5, hump(0.35, 0.5), 1), 0.5], [gasps(0.5, 9, false, fade()), 0.8, 0.5], [pluck(m2f(41), 1, 0.4, 0.2), 0.35, 0.95]],
      ),
    },
  },
};

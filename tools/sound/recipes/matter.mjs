// What things are made of. The anchor against iron, bell metal, kelp, bone, shell, slag and rope (stone and wood: blows.mjs); its tip through what the floor is made
// of; and what a floor adds when something heavy comes down on it. Which thing is made of what: MADE in src/gen/heard.js. Who plays them: Snd.strikes, Snd.scrapes
// and Snd.lands in src/audio/strikes.js
import * as D from '../dsp.mjs';
const { make, mix, add, gain, noise, bp, lp, hp, burst, thump, strike, modes, ring, tap, litter, bubbles, slip, line, bend, near, sat, wander } = D;

const die = (a, k) => t => Math.exp(-t * k) * Math.min(1, t / a),
  // what it leaves on the floor: a few that fall at once, and those that run on
  bits = (s, r, kind, f, n, to, o = {}) => litter(s, r, { kind, f, n, to, lean: 1.6, each: 0.09, bounce: 0.3, ...o }),
  // dry stuff that runs: sand, ash, leaf mould
  runs = (s, r, f, env, q = 0.6) => gain(add(bp(noise(s, r), f, q), litter(s, r, { kind: 'stone', f: [f * 0.8, f * 3], n: Math.round(90 * s), to: s * 0.9, each: 0.012, lean: 1 }), 0, 0.45), env),
  // the edge drawn through something: it sticks and slips, and the thing it is drawn through speaks
  drawn = (s, r, body, f, a, b, len, o = {}) => ring(gain(slip(s, r, { rate: bend([0, a], [len, b]), to: len, loose: o.loose || 0.5, soft: o.soft || 4, amp: line([0, 0.4], [len * 0.3, 1], [len, 0]) }), 0.3), modes(body, f, r, { ring: o.ring || 0.3, tilt: o.tilt || 0.3 })),
  // leaves, thick and wet, one over the other
  leaves = (s, r, n, to, f = [500, 1800]) => {
    const d = make(s);
    for (let i = 0; i < n; i++) add(d, burst(0.14, r, bend([0, r.log(f[0], f[1]) * 1.5], [0.05, r.log(f[0], f[1])]), r.in(0.9, 2), r.in(0.03, 0.09), 0.004), i ? r() ** 1.4 * to : 0, r.in(0.3, 1));
    return d;
  };

export default {
  core: {
    // ───── what stands there is struck
    // a machine, a chimney, a crane: a great deal of iron, most of it dull, and somewhere in it a plate that is loose
    strikeIron: {
      n: 5,
      lufs: -12,
      make: r => {
        const s = r.in(1.5, 2),
          f = r.log(104, 250);
        return sat(mix(s, [strike('plate', f, r, { sec: s, ring: r.in(1.3, 2.6), ms: 0.8, tilt: 0.3 }), 0, 1], [strike('beam', f * r.in(2.1, 3.3), r, { sec: s, ring: r.in(0.3, 0.75), ms: 0.35, tilt: 0.3 }), 0, 0.6], [thump(0.3, 190, 84, 0.14), 0, 1.1], [burst(0.05, r, 5600, 0.6, 0.02, 0.0002), 0, 0.5], [drawn(0.5, r, 'plate', f * 4.7, 60, 26, r.in(0.2, 0.4), { ring: 0.12, loose: 0.3 }), 0.03, r.in(0.05, 0.2)], [bits(0.8, r, 'plate', [1800, 5200], r.int(2, 6), 0.5, { bounce: 0.7 }), 0.05, 0.1]), 1.5);
      },
    },
    // bell metal: it has been waiting for this
    strikeBronze: {
      n: 5,
      lufs: -13,
      make: r => {
        const s = r.in(2, 2.7),
          f = [146.8, 164.8, 196, 220, 246.9][r.int(0, 4)] * r.wob(0.012);
        return mix(s, [hp(strike('bell', f * r.of([1, 1, 2]), r, { sec: s, ring: r.in(0.42, 0.75), ms: 0.35, tilt: 0.12 }), f * 0.8, 0.6), 0, 1], [strike('beam', f * r.in(5, 7), r, { sec: 0.9, ring: r.in(0.25, 0.5), ms: 0.25, tilt: 0.2 }), 0, 0.35], [strike('plate', f * 3.1, r, { sec: 0.6, ring: 0.3, ms: 0.3 }), 0, 0.4], [thump(0.28, 200, 98, 0.12), 0, 0.5], [burst(0.04, r, 6400, 0.6, 0.016, 0.0002), 0, 0.4]);
      },
    },
    // a stem as thick as a mast, and full of water: the blow goes in, the bark tears, and high up it shakes
    strikeWeed: {
      n: 6,
      lufs: -13,
      make: r => {
        const s = 0.8,
          q = r.in(17, 27),
          f = r.in(120, 175);
        return sat(mix(s, [gain(thump(0.7, f * 1.35, f * 0.62, r.in(0.3, 0.46), 0.04), t => 1 + 0.5 * Math.sin(6.283 * q * t) * Math.min(1, t * 9)), 0, 0.75], [burst(0.3, r, bend([0, r.in(900, 1700)], [0.09, r.in(330, 520)]), 0.8, r.in(0.07, 0.12), 0.0007), 0, 2.6], [bp(slip(0.34, r, { rate: bend([0, r.in(700, 1100)], [0.2, 210]), to: r.in(0.12, 0.24), loose: 0.6 }), r.in(800, 1500), 0.9), 0.004, r.in(1, 2.2)], [strike('wood', r.in(230, 420), r, { sec: 0.3, ring: r.in(0.5, 0.9), ms: 1.4 }), 0, 0.8], [bubbles(0.5, r, { n: r.int(5, 12), f: [350, 1500], from: 0.03, to: 0.4 }), 0.03, 0.4], [leaves(0.7, r, r.int(3, 7), 0.5, [1100, 3600]), 0.1, 0.4]), 1.5);
      },
    },
    // the rib of something that is no longer here. It is dry, hollow, and longer than a street
    strikeBone: {
      n: 5,
      lufs: -13,
      make: r => {
        const s = 0.75,
          f = r.log(210, 400);
        return sat(mix(s, [strike('wood', f, r, { sec: s, ring: r.in(1, 1.7), ms: 0.55, tilt: 0.7 }), 0, 1], [strike('stone', f * 2.7, r, { sec: 0.3, ring: 0.8, ms: 0.25 }), 0, 0.6], [thump(0.3, 210, 104, 0.12), 0, 0.9], [burst(0.04, r, 4300, 0.8, 0.014, 0.0002), 0, 0.6], [bits(0.7, r, 'shell', [1300, 4400], r.int(6, 13), 0.5), 0.04, 0.24]), 1.4);
      },
    },
    // shell, coral, mother of pearl
    strikeShell: {
      n: 5,
      lufs: -14,
      make: r => {
        const s = 0.85,
          f = r.log(620, 1250);
        return sat(mix(s, [strike('shell', f, r, { sec: 0.5, ring: 2.4, ms: 0.25 }), 0, 1], [strike('pot', f * 0.45, r, { sec: 0.6, ring: 0.8, ms: 0.6 }), 0, 0.6], [thump(0.22, 230, 118, 0.09), 0, 0.8], [burst(0.12, r, 3600, 0.5, 0.045, 0.0003), 0, 0.7], [bits(0.8, r, 'shell', [1900, 7000], r.int(14, 26), 0.6), 0.01, 0.4], [bits(0.8, r, 'glass', [2600, 6400], r.int(2, 5), 0.5, { ring: 0.3 }), 0.03, 0.12]), 1.3);
      },
    },
    // slag is glass that never meant to be: it bursts, and what is under the crust is tougher
    strikeSlag: {
      n: 5,
      lufs: -13,
      make: r => {
        const s = 0.8;
        return sat(mix(s, [strike('stone', r.in(260, 420), r, { sec: 0.3, ring: 1.5, ms: 0.4 }), 0, 1], [strike('glass', r.in(900, 1700), r, { sec: 0.4, ring: 0.2, ms: 0.25 }), 0, 0.35], [thump(0.3, 185, 88, 0.13), 0, 1.1], [burst(0.18, r, bend([0, 4200], [0.08, 1500]), 0.6, 0.07, 0.0003), 0, 0.8], [bits(s, r, 'glass', [1700, 5600], r.int(12, 22), 0.55, { ring: 0.16 }), 0.01, 0.3], [bits(s, r, 'stone', [700, 2600], r.int(8, 14), 0.6), 0.02, 0.4]), 1.4);
      },
    },
    // nets, creels, a ropewalk: it gives, and holds
    strikeRope: { n: 4, lufs: -15, make: r => sat(mix(0.7, [thump(0.4, r.in(150, 190), 70, 0.2, 0.03), 0, 0.6], [burst(0.2, r, bend([0, r.in(1200, 2100)], [0.06, 420]), 0.7, r.in(0.05, 0.09), 0.002), 0, 1.8], [bp(slip(0.6, r, { rate: bend([0, r.in(420, 700)], [0.14, 120], [0.5, r.in(40, 70)]), to: r.in(0.34, 0.55), loose: 0.55, amp: line([0, 1], [0.14, 0.5], [0.55, 0]) }), r.in(850, 1700), 1.1), 0.006, r.in(1.2, 2.2)], [strike('wood', r.in(260, 520), r, { sec: 0.2, ring: r.in(0.5, 1), ms: 1.1 }), r.in(0.005, 0.03), r.in(0.3, 0.8)]), 1.3) },

    // ───── its tip through the floor
    scrapeWood: { n: 4, lufs: -20, make: r => { const l = r.in(0.2, 0.36); return mix(0.5, [drawn(0.48, r, 'wood', r.in(300, 460), r.in(260, 420), 120, l, { ring: 0.9, loose: 0.55 }), 0, 1], [gain(bp(noise(0.48, r), r.in(1300, 2000), 0.8), line([0, 0], [0.02, 1], [l, 0])), 0, 0.5], [bits(0.45, r, 'wood', [900, 3000], 5, 0.3), 0.05, 0.2]); } },
    scrapeSilt: {
      n: 6,
      lufs: -22,
      make: r => {
        // now and then it catches on something, and goes on
        const l = r.in(0.2, 0.44),
          c = r() < 0.5 ? r.in(0.3, 0.7) * l : 0;
        return mix(0.66, [runs(0.64, r, r.log(1000, 3300), line([0, 0], [0.03, 1], [c || 0.04, 0.8], [(c || 0.04) + 0.02, c ? 0.25 : 0.8], [(c || 0.04) + 0.06, 1], [l, 0.35], [l + r.in(0.08, 0.2), 0]), r.in(0.4, 1)), 0, 1], [gain(bp(noise(0.5, r, 'pink'), bend([0, r.in(480, 900)], [l, r.in(220, 380)]), 0.7), line([0, 0], [0.03, 1], [l, 0])), 0, r.in(0.6, 1.8)], [thump(0.2, r.in(110, 160), 72, 0.1), c, r.in(0.2, 0.8)], [bits(0.6, r, 'stone', [900, 3600], c ? 5 : 2, 0.4), c, 0.25]);
      },
    },
    scrapeMoss: { n: 5, lufs: -21, make: r => { const l = r.in(0.24, 0.38); return mix(0.6, [bp(slip(0.5, r, { rate: bend([0, r.in(380, 620)], [l, 150]), to: l, loose: 0.7, amp: line([0, 0.5], [l * 0.4, 1], [l, 0]) }), r.in(700, 1200), 0.8), 0, 1], [leaves(0.55, r, r.int(6, 10), l, [600, 2400]), 0, 0.8], [gain(bp(noise(0.5, r, 'pink'), 420, 0.7), line([0, 0], [0.03, 1], [l, 0])), 0, 0.7], [bubbles(0.5, r, { n: 5, f: [500, 1600], to: 0.4 }), 0.05, 0.12]); } },
    scrapeSlag: { n: 4, lufs: -20, make: r => { const l = r.in(0.22, 0.36); return mix(0.6, [drawn(0.5, r, 'stone', r.in(420, 700), r.in(520, 900), 260, l, { ring: 1.4, loose: 0.7 }), 0, 1], [bits(0.58, r, 'glass', [1900, 6000], r.int(12, 20), l + 0.12, { lean: 1.1, ring: 0.14 }), 0, 0.5], [gain(bp(noise(0.5, r), 2600, 0.6), line([0, 0], [0.02, 1], [l, 0])), 0, 0.45]); } },
    scrapeIron: { n: 4, lufs: -20, make: r => { const l = r.in(0.22, 0.38); return mix(0.75, [drawn(0.7, r, 'plate', r.in(560, 900), r.in(900, 1400), 420, l, { ring: 0.35, loose: 0.35, soft: 3, tilt: 0.1 }), 0, 1], [strike('plate', r.in(210, 330), r, { sec: 0.7, ring: 0.5, ms: 0.6 }), 0, 0.5], [gain(bp(noise(0.5, r), 3600, 0.8), line([0, 0], [0.02, 1], [l, 0])), 0, 0.35]); } },
    scrapeBone: { n: 4, lufs: -21, make: r => { const l = r.in(0.2, 0.34); return mix(0.5, [drawn(0.48, r, 'shell', r.in(700, 1200), r.in(380, 640), 200, l, { ring: 1.2, loose: 0.55 }), 0, 1], [gain(bp(noise(0.45, r), 3100, 0.7), line([0, 0], [0.02, 1], [l, 0])), 0, 0.4], [bits(0.46, r, 'shell', [1500, 5000], r.int(5, 10), l + 0.1), 0.02, 0.35]); } },
    scrapeRope: { n: 4, lufs: -21, make: r => { const l = r.in(0.18, 0.42); return mix(0.55, [bp(slip(0.5, r, { rate: bend([0, r.in(300, 760)], [l, r.in(120, 260)]), to: l, loose: r.in(0.35, 0.8), amp: line([0, r.in(0.2, 1)], [l * r.in(0.3, 0.7), 1], [l, 0]) }), r.log(620, 2000), r.in(0.8, 1.6)), 0, 1.6], [thump(0.2, 150, 86, 0.1), 0, r.in(0.15, 0.6)], [gain(bp(noise(0.5, r), r.log(1000, 3000), 0.6), line([0, 0], [0.02, 1], [l, 0])), 0, r.in(0.2, 0.7)], [strike('wood', r.in(300, 620), r, { sec: 0.2, ring: 0.7, ms: 1 }), r.in(0, l * 0.8), r.in(0, 0.5)]); } },
    // through the shallows: a sheet of water goes with the blade, and comes down after it
    sliceWater: { n: 5, lufs: -19, make: r => { const a = r.in(0.07, 0.12); return mix(0.95, [gain(bp(noise(0.6, r), bend([0, 900], [a, r.in(2600, 3600)], [0.5, 1200]), 0.7), line([0, 0], [a, 1], [a + 0.16, 0.3], [0.55, 0])), 0, 1], [gain(bp(noise(0.5, r, 'pink'), 480, 0.8), line([0, 0], [a, 1], [0.34, 0])), 0, 0.8], [bubbles(0.8, r, { n: r.int(16, 26), f: [420, 2600], from: a, to: 0.7, lean: 1.4 }), 0, 0.5], [litter(0.9, r, { kind: 'pot', f: [1400, 5200], n: r.int(12, 20), from: 0.2, to: 0.85, lean: 1, each: 0.03, ring: 0.1 }), 0, 0.14]); } },

    // ───── what a floor adds to whatever comes down on it
    // it opens, runs back, and is lying otherwise than before
    landSilt: {
      n: 6,
      lufs: -18,
      make: (r, i) => {
        const s = 1.2,
          flump = (f, k) => gain(lp(noise(0.4, r, 'brown'), f), die(0.004, k)),
          back = (at, f) => [runs(s - at, r, f, line([0, 0], [0.06, 1], [0.7, 0]), r.in(0.4, 1)), at];
        return D.blend(s, ...[
          () => [[flump(320, 13), 0, 0], [runs(s, r, 1500, die(0.02, 5), 0.7), 0, -4]],
          // a heap of it slides after
          () => [[flump(260, 11), 0, -1], [runs(0.4, r, 1100, die(0.02, 9), 0.6), 0, -5], [...back(0.2, 2100), -3]],
          // hard, and hardly deep: it sprays, and comes down again
          () => [[flump(520, 24), 0, 0], [runs(0.3, r, 3600, die(0.004, 16), 0.9), 0, -2], [bits(1, r, 'stone', [2600, 6400], 36, 0.8, { from: 0.16, each: 0.02 }), 0, -8]],
          // deep: it shuts over it
          () => [[flump(170, 7), 0, 0], [thump(0.5, 92, 48, 0.3, 0.06), 0, -4], [runs(0.8, r, 640, line([0, 0], [0.1, 1], [0.7, 0]), 0.5), 0.05, -5]],
          // in two halves
          () => [[flump(300, 17), 0, -3], [flump(230, 12), 0.11, 0], [runs(0.9, r, 1900, die(0.03, 4), 0.8), 0.12, -5]],
          // there were shells in it
          () => [[flump(290, 16), 0, -3], [bits(0.8, r, 'shell', [700, 2800], 17, 0.46), 0.004, 0], [runs(s, r, 2700, die(0.03, 4.4), 0.8), 0, -9]],
        ][i]());
      },
    },
    // under the planks there is a room
    landWood: { n: 5, lufs: -16, make: r => { const f = r.in(74, 112); return sat(mix(0.9, [strike('wood', f, r, { sec: 0.8, ring: 2.6, ms: 2.4, tilt: 0.8 }), 0, 1], [strike('wood', f * 2.7, r, { sec: 0.4, ring: r.in(1, 1.6), ms: 1.1 }), 0.004, r.in(0.9, 1.6)], [strike('wood', f * r.in(5, 7), r, { sec: 0.3, ring: 1, ms: 0.7 }), 0.008, 0.5], [bits(0.8, r, 'wood', [420, 1900], r.int(5, 10), 0.4, { each: 0.12 }), 0.04, 0.8], [bp(slip(0.7, r, { rate: bend([0, 46], [0.6, 14]), to: r.in(0.4, 0.62), loose: 0.3 }), r.in(600, 950), 3), 0.16, 1.2]), 1.2); } },
    // a thousand wet leaves
    landMoss: { n: 5, lufs: -18, make: r => mix(0.9, [gain(lp(noise(0.4, r, 'brown'), 340), die(0.006, 12)), 0, 1], [leaves(0.85, r, r.int(14, 24), r.in(0.4, 0.62), [420, 2600]), 0, 2.2], [bubbles(0.8, r, { n: r.int(10, 18), f: [260, 1300], from: 0.03, to: 0.6, lean: 1.5 }), 0, 0.4]) },
    // clinker, crushed
    landSlag: { n: 4, lufs: -17, make: r => mix(1, [gain(bp(noise(0.4, r), bend([0, 1700], [0.2, 600]), 0.6), die(0.002, 16)), 0, 1.1], [bits(0.95, r, 'glass', [1300, 5200], r.int(26, 40), 0.7, { ring: 0.14, lean: 1.8 }), 0, 0.6], [bits(0.95, r, 'stone', [500, 2200], r.int(16, 26), 0.75), 0, 0.8]) },
    // plates on trestles: they all have something to say
    landIron: { n: 4, lufs: -16, make: r => { const f = r.in(92, 150); return mix(1.3, [strike('plate', f, r, { sec: 1.3, ring: r.in(0.9, 1.4), ms: 1.6, tilt: 0.5 }), 0, 1], [drawn(0.9, r, 'plate', f * 4.3, 44, 18, 0.6, { ring: 0.1, loose: 0.25 }), 0.05, 0.9], [strike('plate', f * r.in(3.2, 4.4), r, { sec: 0.8, ring: 0.6, ms: 0.8 }), r.in(0.02, 0.05), 0.6], [bits(1, r, 'plate', [900, 3200], r.int(4, 9), 0.5, { bounce: 0.8 }), 0.05, 0.5]); } },
    // bones, shells: what the reef is made of breaks once more
    landReef: { n: 4, lufs: -17, make: r => mix(0.95, [gain(bp(noise(0.3, r), bend([0, 1500], [0.2, 500]), 0.6), die(0.002, 18)), 0, 1], [bits(0.9, r, 'shell', [900, 4600], r.int(26, 40), 0.65, { lean: 1.9 }), 0, 1]) },
  },
};

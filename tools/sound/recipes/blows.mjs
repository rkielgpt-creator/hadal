// The anchor, what it meets, and the body that swings it. More takes of what 0.7 had, and thin layers that are laid over the old ones.
import * as D from '../dsp.mjs';
const { make, mix, blend, add, gain, noise, bp, lp, hp, burst, thump, strike, modes, ring, tap, litter, bubbles, splash, whoosh, fire, slip, line, bend, near, sat, trim, wander } = D;

const flesh = (r, k = 1) => {
  // the slap of skin, the give of what is under it, and wet closing behind the blow
  const s = 0.42,
    d = thump(s, 235 * r.wob(0.1), 96, 0.17 * k, 0.03);
  add(d, burst(s, r, bend([0, 1100 * r.wob(0.2)], [0.06, 380]), 0.8, 0.055, 0.0006), 0, 2.2);
  add(d, burst(s, r, 3400, 0.7, 0.018, 0.0003), 0, 0.8);
  add(d, squelch(s, r, 0.16), 0.02, 0.55);
  return sat(d, 1.7);
};
// wet matter pulled apart: noise through a mouth that opens and shuts, and small bubbles
function squelch(s, r, len) {
  const w = wander(r, 22),
    n = gain(bp(noise(s, r), t => 700 * Math.pow(2, 1.3 * w(t)) * (1 + t * 3), 3.2), t => Math.max(0, 1 - t / len) ** 1.5 * (0.4 + 0.6 * Math.abs(w(t * 1.7 + 3))) * 2.4);
  return add(n, bubbles(s, r, { n: 16, f: [320, 2100], to: len, lean: 1.3 }), 0, 0.5);
}
const crunch = (s, r, kind, f, n, len) => litter(s, r, { kind, f, n, to: len, lean: 1.2, each: 0.09 });
const iron = (s, r, f, t, ms = 0.5) => ring(tap(s, ms, r, 0.35), modes('beam', f, r, { ring: t, tilt: 0.35 }));

export default {
  core: {
    // ───── air
    swing: { n: 5, from: 5, lufs: -20, make: r => whoosh(0.42, r, { at: r.in(0.36, 0.48), f: [260, r.in(1000, 1500)], q: 1.2, sharp: 2.4, sing: r.in(560, 820), low: 0.3 }) },
    swingBig: {
      n: 4,
      from: 3,
      lufs: -15,
      make: r => {
        const d = whoosh(0.72, r, { at: r.in(0.44, 0.52), f: [110, r.in(560, 760)], q: 0.9, sharp: 2.2, sing: r.in(300, 420), low: 0.9, edge: 0.5 });
        // the chain follows the anchor round
        for (let i = 0; i < 7; i++) add(d, strike('beam', r.log(1500, 3600), r, { sec: 0.16, ring: 0.06, ms: 0.3 }), r.in(0.2, 0.5), r.in(0.02, 0.07));
        return d;
      },
    },
    // short and high, long and low, and one that is only the tip
    whiff: { n: 4, from: 3, lufs: -25, make: (r, i) => { const [s, at, a, b, sharp, edge] = [[0.24, 0.36, 700, 2700, 2.4, 0.9], [0.42, 0.55, 320, 1250, 1.6, 0.3], [0.3, 0.45, 520, 1800, 2, 0.6], [0.2, 0.6, 1100, 3900, 3.2, 1.1]][i]; return whoosh(s, r, { at, f: [a, b * r.wob(0.08)], q: 0.9, sharp, edge, low: i === 1 ? 0.7 : 0 }); } },
    clothSnap: { n: 3, from: 4, lufs: -26, make: r => mix(0.34, [whoosh(0.3, r, { at: 0.3, f: [300, 1500], q: 0.7, sharp: 1.6 })], [burst(0.12, r, r.in(1200, 2000), 0.8, 0.05, 0.002), r.in(0.07, 0.1), 0.9], [burst(0.1, r, 2600, 0.8, 0.03, 0.001), r.in(0.13, 0.18), 0.5]) },
    // shoulder, back, hip, foot; plates and leather between them. Fast and low, or heavily and with everything he carries
    roll: {
      n: 4,
      from: 4,
      lufs: -21,
      make: (r, i) => {
        const [on, k, cloth, metal, len] = [
            [[0.06, 0.18, 0.29, 0.42], [0.7, 1, 0.8, 0.55], 1900, 0.12, 0.66],
            [[0.03, 0.12, 0.2, 0.31, 0.36], [1, 0.7, 0.55, 0.7, 0.4], 2800, 0.05, 0.54],
            [[0.05, 0.2, 0.37, 0.5], [0.5, 1, 0.65, 0.8], 1150, 0.3, 0.76],
            [[0.08, 0.24, 0.43], [0.8, 0.9, 0.6], 1500, 0, 0.64],
          ][i],
          d = make(len + 0.1);
        on.forEach((t, j) => {
          t *= r.wob(0.05);
          add(d, thump(0.2, [190, 230, 150, 172][i] * r.wob(0.12), [100, 122, 82, 92][i], [0.11, 0.08, 0.14, 0.12][i]), t, k[j]);
          add(d, burst(0.12, r, r.in(500, 1100) * [1, 1.5, 0.7, 0.8][i], 0.6, 0.07, 0.006), t, 0.75 * k[j]);
          if (j && metal) add(d, strike('plate', r.in(520, 1100), r, { sec: 0.2, ring: i === 2 ? 0.3 : 0.16 }), t + 0.01, metal);
        });
        if (i === 2) add(d, litter(0.7, r, { kind: 'beam', f: [1400, 3400], n: 11, from: 0.1, to: 0.62, lean: 1, each: 0.12, ring: 0.04 }), 0, 0.12);
        return add(d, gain(bp(noise(len, r), cloth, 0.5), line([0, 0], [0.12, 1], [len * 0.65, 0.6], [len, 0])), 0, i === 1 ? 0.34 : 0.22);
      },
    },
    // ───── flesh
    hitFlesh: { n: 4, from: 5, lufs: -12, make: r => flesh(r, r.in(0.85, 1.2)) },
    cutFlesh: {
      n: 4,
      from: 5,
      lufs: -15,
      make: r => {
        const d = make(0.44);
        add(d, burst(0.2, r, bend([0, 5200], [0.09, 1500]), 0.9, 0.09, 0.004), 0, 1.6);
        add(d, bp(slip(0.44, r, { rate: line([0, 900], [0.11, 260]), to: r.in(0.09, 0.13), loose: 0.5 }), 2100, 0.8), 0.004, 0.9);
        add(d, thump(0.3, 210, 105, 0.11), 0.008, 0.6);
        return add(d, squelch(0.4, r, 0.22), 0.03, 0.75);
      },
    },
    cutDeep: {
      n: 3,
      from: 4,
      lufs: -12,
      make: r => {
        const d = make(0.62);
        add(d, flesh(r, 1.3), 0, 0.9);
        add(d, bp(slip(0.5, r, { rate: bend([0, 700], [0.2, 120]), to: 0.2, loose: 0.5 }), 1500, 0.7), 0.01, 1.1);
        add(d, crunch(0.4, r, 'shell', [500, 1900], 9, 0.13), 0.015, 0.5);
        return add(d, squelch(0.5, r, 0.36), 0.08, 0.9);
      },
    },
    sever: {
      n: 3,
      from: 3,
      lufs: -11,
      make: r => {
        const d = make(0.85);
        add(d, burst(0.1, r, 4200, 0.6, 0.05, 0.001), 0, 1.4);
        add(d, thump(0.5, 160, 44, 0.32), 0.004, 1.3);
        add(d, crunch(0.4, r, 'shell', [340, 1500], 13, 0.12), 0, 0.9);
        add(d, squelch(0.7, r, 0.5), 0.05, 1.2);
        return sat(add(d, splash(0.5, r, 0.5), 0.2, 0.3), 1.5);
      },
    },
    stab: { n: 2, from: 2, lufs: -9, make: r => sat(mix(0.5, [flesh(r, 1.3)], [burst(0.1, r, 3000, 0.8, 0.04, 0.002), 0, 1.2], [iron(0.5, r, 330, 0.12, 1), 0, 0.12], [squelch(0.45, r, 0.32), 0.05, 1]), 1.6) },
    rip: {
      n: 2,
      from: 2,
      lufs: -14,
      make: r => mix(0.7, [bp(slip(0.4, r, { rate: bend([0, 160], [0.2, 800], [0.3, 300]), loose: 0.5, amp: line([0, 0.2], [0.18, 1], [0.32, 0]) }), 1300, 0.7), 0, 1.4], [squelch(0.6, r, 0.45), 0.04, 1.3], [splash(0.45, r, 0.4), 0.2, 0.5]),
    },
    // ───── what else it meets
    hitMetal: {
      n: 3,
      from: 4,
      lufs: -12,
      make: r => {
        const s = 0.8,
          d = mix(s, [ring(tap(s, 0.35, r, 0.5), modes('plate', r.in(260, 420), r, { ring: 0.9, tilt: 0.3 })), 0, 0.9], [iron(s, r, r.in(185, 230), 0.3), 0, 0.5], [thump(0.3, 170, 70, 0.12), 0, 0.9], [burst(0.05, r, 5200, 0.6, 0.02, 0.0002), 0, 1.2]);
        return sat(d, 1.4);
      },
    },
    hitShell: { n: 3, from: 4, lufs: -14, make: r => sat(mix(0.36, [strike('shell', r.in(420, 640), r, { sec: 0.36, ring: 1.6, ms: 0.5 }), 0, 1], [thump(0.25, 260, 135, 0.1), 0, 1.4], [crunch(0.3, r, 'shell', [1100, 4200], 10, 0.09), 0.006, 0.5]), 1.5) },
    hitBone: { n: 3, from: 4, lufs: -13, make: r => sat(mix(0.32, [strike('wood', r.in(520, 760), r, { sec: 0.3, ring: 0.8, ms: 0.45 }), 0, 1], [thump(0.2, 260, 130, 0.09), 0, 1.4], [crunch(0.25, r, 'shell', [900, 3000], 7, 0.07), 0.004, 0.45]), 1.5) },
    hitWood: { n: 3, from: 4, lufs: -13, make: r => sat(mix(0.4, [strike('wood', r.in(150, 250), r, { sec: 0.4, ring: 1.5, ms: 1 }), 0, 1.2], [thump(0.25, 190, 95, 0.12), 0, 1.1], [litter(0.35, r, { kind: 'wood', f: [900, 3200], n: 8, to: 0.12 }), 0.005, 0.4]), 1.4) },
    // a coat lying close, one that hangs in folds, and one that is stretched
    hitCloth: { n: 5, from: 4, lufs: -16, make: (r, i) => {
      const k = [0, 1, 2, 1, 2][i],
        d = blend(0.4, [thump(0.25, [200, 172, 236][k] * r.wob(0.06), [104, 88, 128][k], [0.1, 0.13, 0.075][k]), 0, 0], [burst(0.3, r, [560, 400, 980][k] * r.wob(0.12), [0.6, 0.5, 1.1][k], [0.1, 0.14, 0.05][k], 0.002), 0, [1, 2, -2][k]], [burst(0.2, r, [2400, 1700, 3400][k], 0.6, [0.07, 0.1, 0.03][k], [0.006, 0.012, 0.0006][k]), 0.004, -7]);
      // the folds fall shut one after the other; what was stretched flaps
      if (k === 1) for (const t of [0.045, 0.085, 0.15]) add(d, burst(0.12, r, r.log(700, 1700), 0.8, 0.06, 0.005), t * r.wob(0.2), 0.45 * D.top(d));
      if (k === 2) for (const t of [0.07, 0.12, 0.165]) add(d, burst(0.06, r, r.log(1300, 2600), 0.9, 0.022, 0.002), t * r.wob(0.12), 0.4 * D.top(d));
      return d;
    } },
    crackShell: { n: 3, from: 4, lufs: -14, make: r => mix(0.5, [strike('shell', r.in(560, 900), r, { sec: 0.3, ms: 0.25 }), 0, 1], [crunch(0.45, r, 'shell', [900, 5200], 26, 0.28), 0.008, 0.8], [thump(0.2, 300, 150, 0.08), 0, 0.7], [burst(0.06, r, 4800, 0.7, 0.03, 0.0002), 0, 0.9]) },
    crackBone: { n: 3, from: 4, lufs: -14, make: r => mix(0.36, [strike('wood', r.in(700, 1100), r, { sec: 0.3, ms: 0.2, ring: 0.5 }), 0, 1.2], [crunch(0.3, r, 'shell', [700, 2600], 12, 0.1), 0.012, 0.8], [thump(0.2, 270, 140, 0.09), 0, 1.3], [burst(0.04, r, 3600, 0.7, 0.018, 0.0002), 0, 1.1]) },
    gashWood: { n: 2, from: 4, lufs: -14, make: r => mix(0.46, [thump(0.3, 200, 100, 0.12), 0, 1.1], [strike('wood', r.in(210, 320), r, { sec: 0.4, ring: 1.1, ms: 0.6 }), 0, 1], [bp(slip(0.3, r, { rate: bend([0, 500], [0.12, 90]), to: 0.13, loose: 0.6 }), 1700, 0.7), 0.004, 1], [litter(0.42, r, { kind: 'wood', f: [800, 3600], n: 14, to: 0.26 }), 0.02, 0.45]) },
    gougeMetal: { n: 3, from: 3, lufs: -15, make: r => mix(0.66, [ring(gain(slip(0.6, r, { rate: bend([0, 2600], [0.16, 900]), to: 0.17, loose: 0.3, soft: 3 }), 0.35), modes('plate', r.in(420, 700), r, { ring: 0.7, tilt: 0.15 })), 0, 1], [burst(0.2, r, 6200, 0.7, 0.1, 0.004), 0, 0.5], [iron(0.6, r, 240, 0.2), 0, 0.3]) },
    strikeStone: { n: 3, from: 3, lufs: -12, make: r => sat(mix(0.75, [iron(0.7, r, r.in(195, 240), 0.32, 0.3), 0, 0.6], [strike('stone', r.in(280, 430), r, { sec: 0.3, ms: 0.4, ring: 1.3 }), 0, 1.1], [thump(0.3, 200, 92, 0.14), 0, 1.2], [litter(0.7, r, { kind: 'stone', f: [900, 4600], n: 22, to: 0.6, from: 0.03, bounce: 0.4 }), 0, 0.35], [burst(0.05, r, 6000, 0.6, 0.022, 0.0002), 0, 1]), 1.4) },
    strikeWood: { n: 2, from: 3, lufs: -13, make: r => sat(mix(0.42, [strike('wood', r.in(120, 190), r, { sec: 0.4, ring: 1.7, ms: 0.9 }), 0, 1.3], [thump(0.3, 180, 85, 0.13), 0, 1.2], [litter(0.4, r, { kind: 'wood', f: [700, 2800], n: 7, to: 0.2 }), 0.02, 0.35]), 1.4) },
    scrapeStone: { n: 3, from: 3, lufs: -20, make: r => mix(0.5, [ring(gain(slip(0.45, r, { rate: bend([0, 1500], [0.3, 500]), to: r.in(0.2, 0.34), loose: 0.6, soft: 3 }), 0.3), modes('beam', 330, r, { ring: 0.12, tilt: 0.1 })), 0, 1], [gain(bp(noise(0.4, r), 2700, 0.7), line([0, 0], [0.02, 1], [0.3, 0])), 0, 0.6]) },
    strikeChain: { n: 2, from: 3, lufs: -15, make: r => litter(1.1, r, { kind: 'beam', f: [900, 3200], n: 30, to: 0.7, each: 0.3, ring: 0.14 }) },
    // ───── what the hero brings down, and what his lantern does
    slam: {
      n: 3,
      from: 3,
      lufs: -9,
      make: r => sat(mix(0.95, [thump(0.8, 130 * r.wob(0.08), 38, 0.42, 0.03), 0, 2], [strike('stone', r.in(170, 260), r, { sec: 0.3, ms: 0.7, ring: 1.6 }), 0, 1], [iron(0.9, r, r.in(165, 200), 0.3, 0.6), 0, 0.3], [burst(0.4, r, bend([0, 1800], [0.2, 400]), 0.5, 0.26, 0.002), 0, 1.2], [litter(0.9, r, { kind: 'stone', f: [700, 3800], n: 34, from: 0.05, to: 0.85, bounce: 0.35 }), 0, 0.3]), 1.8),
    },
    landBig: { n: 2, from: 2, lufs: -9, make: r => sat(mix(1.1, [thump(1, 105, 32, 0.6, 0.045), 0, 2], [burst(0.6, r, bend([0, 900], [0.3, 200]), 0.5, 0.4, 0.003), 0, 1.4], [litter(1.05, r, { kind: 'stone', f: [500, 2800], n: 36, from: 0.08, to: 1, bounce: 0.3 }), 0, 0.25]), 1.8) },
    parry: {
      n: 3,
      from: 2,
      lufs: -8,
      make: r => {
        // iron on glass and brass, then the lantern's own bell, then light going out over the floor
        const s = 2.1,
          f = [392, 440, 466][r.int(0, 2)] * r.wob(0.01),
          d = make(s);
        add(d, iron(s, r, r.in(230, 270), 0.55, 0.25), 0, 0.7);
        add(d, strike('bell', f, r, { sec: s, ring: 0.42, ms: 0.4 }), 0, 0.55);
        add(d, strike('glass', f * 4.03, r, { sec: s, ring: 0.9, ms: 0.2 }), 0.002, 0.16);
        add(d, thump(0.6, 200, 62, 0.45, 0.06), 0, 2.6);
        add(d, burst(0.08, r, 5600, 0.5, 0.035, 0.0002), 0, 1.5);
        add(d, whoosh(0.9, r, { at: 0.18, f: [240, 2400], q: 0.7, sharp: 1.4 }), 0.03, 0.35);
        return sat(near(d, r, 0.18), 1.5);
      },
    },
    stance: {
      n: 2,
      from: 2,
      lufs: -9,
      make: r => sat(near(mix(1.7, [thump(1, 150, 52, 0.7, 0.06), 0, 1.8], [strike('bell', r.in(140, 165), r, { sec: 1.7, ring: 0.3, ms: 1.2 }), 0, 0.5], [crunch(0.6, r, 'shell', [380, 2100], 20, 0.24), 0, 0.7], [whoosh(0.8, r, { at: 0.12, f: [140, 900], q: 0.6, sharp: 1.3 }), 0.02, 0.9]), r, 0.2), 1.6),
    },
    burn: { n: 1, from: 2, lufs: -8, make: r => sat(mix(2.5, [thump(1.4, 95, 34, 1, 0.07), 0, 1.8], [gain(fire(2.5, r, { f: 900, snap: 46 }), line([0, 0], [0.03, 1], [0.5, 0.7], [2.45, 0])), 0, 2.4], [whoosh(1, r, { at: 0.1, f: [160, 1500], q: 0.5, sharp: 1.2 }), 0, 1.4], [gain(bp(noise(2.5, r), 5200, 0.5), t => Math.exp(-t * 3.2)), 0.04, 0.18]), 1.5) },
    flare: { n: 2, from: 2, lufs: -13, make: r => sat(mix(0.95, [thump(0.5, 190, 70, 0.34), 0, 2.2], [whoosh(0.8, r, { at: 0.14, f: [180, 1300], q: 0.6, sharp: 1.3, edge: 0.3 }), 0, 0.8], [gain(fire(0.9, r, { f: 1100, snap: 40 }), t => Math.exp(-t * 5)), 0, 1.4], [strike('glass', r.in(1500, 1900), r, { sec: 0.9, ring: 0.6 }), 0.01, 0.07]), 1.3) },
    castBite: { n: 2, from: 2, lufs: -12, make: r => sat(mix(0.7, [flesh(r, 1), 0, 0.7], [iron(0.7, r, r.in(290, 360), 0.2, 0.3), 0, 0.6], [litter(0.6, r, { kind: 'beam', f: [1200, 3400], n: 9, from: 0.03, to: 0.34, each: 0.2, ring: 0.1 }), 0, 0.22]), 1.4) },
    castMiss: { n: 2, from: 2, lufs: -16, make: r => mix(0.95, [iron(0.9, r, r.in(260, 330), 0.35, 0.3), 0, 0.9], [strike('stone', 420, r, { sec: 0.2 }), 0, 0.7], [iron(0.5, r, 310, 0.2, 0.3), r.in(0.13, 0.18), 0.35], [litter(0.9, r, { kind: 'beam', f: [1100, 3200], n: 16, from: 0.05, to: 0.7, each: 0.2, ring: 0.1 }), 0, 0.3]) },
    hurt: { n: 2, from: 4, lufs: -12, make: r => sat(mix(0.75, [flesh(r, 1.1), 0, 0.9], [ring(tap(0.7, 0.6, r, 0.4), modes('plate', r.in(300, 460), r, { ring: 0.45, tilt: 0.5 })), 0, 0.5], [litter(0.7, r, { kind: 'plate', f: [900, 2600], n: 8, from: 0.04, to: 0.4, each: 0.2, ring: 0.3 }), 0, 0.12]), 1.5) },
    // ───── things that break
    breakCrate: { n: 3, from: 2, lufs: -12, make: r => sat(mix(1.05, [strike('wood', r.in(110, 160), r, { sec: 0.5, ring: 1.6, ms: 0.8 }), 0, 1.4], [thump(0.4, 190, 88, 0.2), 0, 1.7], [crunch(0.6, r, 'wood', [260, 1500], 22, 0.26), 0, 0.9], [litter(1.05, r, { kind: 'wood', f: [380, 2100], n: 20, from: 0.12, to: 0.95, bounce: 0.6 }), 0, 0.55]), 1.4) },
    breakJar: { n: 3, from: 2, lufs: -14, make: r => mix(1.15, [strike('glass', r.in(900, 1500), r, { sec: 0.5, ring: 0.5, ms: 0.2 }), 0, 0.7], [burst(0.12, r, 6400, 0.6, 0.06, 0.0003), 0, 0.9], [litter(1.1, r, { kind: 'glass', f: [1700, 6800], n: 46, to: 1, each: 0.18, ring: 0.28, bounce: 0.3, lean: 2.2 }), 0, 0.42], [splash(0.6, r, 0.5), 0.02, 0.35]) },
    breakPot: { n: 3, from: 2, lufs: -14, make: r => mix(0.95, [strike('pot', r.in(260, 400), r, { sec: 0.5, ring: 1, ms: 0.5 }), 0, 1.1], [thump(0.3, 230, 120, 0.12), 0, 1.2], [crunch(0.5, r, 'pot', [600, 2300], 16, 0.2), 0.004, 0.7], [litter(0.95, r, { kind: 'pot', f: [900, 3400], n: 20, from: 0.1, to: 0.85, bounce: 0.6, ring: 0.5 }), 0, 0.4]) },
    floorCrack: { n: 2, from: 2, lufs: -9, make: r => sat(mix(1.5, [thump(1, 90, 30, 0.7, 0.05), 0, 1.6], [crunch(0.9, r, 'stone', [240, 1500], 34, 0.6), 0, 1], [litter(1.45, r, { kind: 'stone', f: [600, 3400], n: 46, from: 0.1, to: 1.35, bounce: 0.4 }), 0, 0.4]), 1.5) },
    thudFlesh: { n: 3, from: 3, lufs: -19, make: r => mix(0.42, [thump(0.4, 190, 98, 0.15), 0, 1.4], [burst(0.2, r, 380, 0.6, 0.08, 0.003), 0, 0.9], [squelch(0.36, r, 0.18), 0.03, 0.4]) },
    thudIron: { n: 3, from: 3, lufs: -20, make: r => { const s = ring(tap(0.5, 0.6, r, 0.4), modes('plate', r.in(210, 340), r, { ring: 0.8, tilt: 0.6 })), d = make(1); let t = 0, g = 1, b = r.in(0.12, 0.18); for (let i = 0; i < 6; i++, g *= 0.52, t += b, b *= 0.66) add(d, s, t, g); return add(d, thump(0.3, 190, 100, 0.12), 0, 1); } },
    plop: { n: 3, from: 3, lufs: -19, make: r => splash(0.6, r, r.in(0.35, 0.6)) },
    waterCrown: { n: 2, from: 2, lufs: -15, make: r => mix(1.7, [splash(1.3, r, 3), 0, 1], [bubbles(1.7, r, { n: 70, f: [500, 3600], from: 0.35, to: 1.6, lean: 1.4 }), 0, 0.35]) },
    skid: { n: 2, from: 3, lufs: -22, make: r => gain(add(bp(noise(0.5, r), 1500, 0.5), litter(0.5, r, { kind: 'stone', f: [1200, 5000], n: 40, to: 0.4 }), 0, 0.7), line([0, 0], [0.05, 1], [0.45, 0])) },
    // ───── layers: never heard alone, laid thinly over the sounds above (see src/audio/layers.js)
    // the anchor rings: as a rule freely, sometimes under his hand, twice, or higher up the shank
    layIron: { n: 8, lufs: -24, make: (r, i) => (i < 5 ? iron(1, r, r.in(205, 245), 0.4, 0.3) : i === 5 ? iron(0.4, r, 262, 0.07, 0.4) : i === 6 ? add(iron(0.9, r, 188, 0.26, 0.35), iron(0.8, r, 231, 0.3, 0.25), 0.037, 0.8) : iron(1, r, 342, 0.5, 0.2)) },
    layCrunch: { n: 5, lufs: -20, make: r => crunch(0.4, r, r.of(['shell', 'wood']), [500, 3200], r.int(8, 18), r.in(0.1, 0.24)) },
    layWet: { n: 6, lufs: -22, make: r => squelch(0.5, r, r.in(0.22, 0.42)) },
    // what is felt more than heard: it drops, drops twice, rolls on, swells, shakes
    layLow: {
      n: 5,
      lufs: -14,
      make: (r, i) => {
        const one = (s = 0.6, a = r.in(100, 122), b = r.in(36, 42), t = 0.34) => thump(s, a, b, t, 0.035);
        if (!i) return one();
        if (i === 1) return add(one(0.6, 128, 48, 0.16), one(0.5, 104, 35, 0.34), 0.082, 1);
        if (i === 2) return add(one(0.9, 96, 33, 0.3), gain(lp(noise(0.9, r, 'brown'), 95), line([0, 0], [0.05, 1], [0.3, 0.5], [0.88, 0])), 0, 1.7);
        if (i === 3) return gain(thump(0.7, 58, 44, 0.8, 0.2), line([0, 0], [0.075, 1], [0.2, 0.7], [0.66, 0]));
        return gain(thump(0.75, 118, 46, 0.6, 0.05), t => 0.55 + 0.45 * Math.cos(6.283 * 13 * t));
      },
    },
    // the very front of a hard blow: one tick, two, a spray of them, a crack like a whip's, a splinter that flies
    layAir: {
      n: 6,
      lufs: -24,
      make: (r, i) => {
        const one = (f, t) => burst(0.12, r, f, 0.6, t, 0.0003),
          d = one([6400, 7600, 5200, 8400, 5800, 4600][i], [0.045, 0.022, 0.016, 0.03, 0.05, 0.028][i]);
        if (i === 1) add(d, one(5600, 0.03), 0.013, 0.8);
        if (i === 2) for (let j = 0; j < 9; j++) add(d, burst(0.02, r, r.log(3600, 9000), 1.4, r.in(0.004, 0.011), 0.0003), 0.004 + 0.075 * r() ** 1.4, r.in(0.3, 0.9));
        if (i === 3) return gain(bp(noise(0.12, r), bend([0, 9500], [0.03, 4200], [0.1, 2200]), 0.8), t => Math.min(1, t / 0.0004) * Math.exp(-t * 48));
        if (i === 5) add(d, gain(bp(noise(0.12, r), bend([0, 3200], [0.1, 6800]), 9), t => Math.min(1, t / 0.004) * Math.exp(-t * 34)), 0.004, 3.4);
        return d;
      },
    },
    layBits: { n: 5, lufs: -26, make: r => litter(1, r, { kind: 'stone', f: [900, 5200], n: 26, from: 0.06, to: 0.95, bounce: 0.5 }) },
    layRain: { n: 5, lufs: -26, make: r => mix(0.9, [bubbles(0.9, r, { n: 34, f: [700, 4200], from: 0.12, to: 0.85, lean: 1.3 }), 0, 0.7], [litter(0.9, r, { kind: 'stone', f: [2200, 6000], n: 14, from: 0.14, to: 0.8, each: 0.03 }), 0, 0.2]) },
    // what hangs from him: buckles, the lantern on its bail, rope, wet wool
    layGear: {
      n: 14,
      lufs: -34,
      make: (r, i) => {
        const d = make(0.3),
          wool = (f = r.in(900, 1700), t = 0.09, a = 0.02) => burst(0.2, r, f, 0.6, t, a);
        if (i < 8) {
          for (let j = r.int(2, 4); j--; ) add(d, strike(r.of(['plate', 'beam']), r.log(900, 2900), r, { sec: 0.2, ring: 0.14, ms: 0.5 }), r.in(0, 0.09), r.in(0.2, 1));
          return add(d, wool(), 0, 0.8);
        }
        return blend(
          0.3,
          ...[
            // the chain at his belt, link after link
            () => [[litter(0.26, r, { kind: 'beam', f: [1500, 3900], n: 8, to: 0.12, lean: 1, each: 0.1, ring: 0.035 }), 0, 0], [wool(), 0, -4]],
            // a strap creaks
            () => [[ring(gain(slip(0.22, r, { rate: bend([0, 105], [0.14, 215]), to: 0.15, loose: 0.16, soft: 8, amp: line([0, 0.2], [0.09, 1], [0.15, 0]) }), 0.3), modes('wood', 720, r, { ring: 0.6, tilt: 0.3 })), 0, 0], [wool(1100, 0.12), 0, -3]],
            // the lantern goes to and fro on its bail
            () => [[strike('plate', 1240, r, { sec: 0.2, ring: 0.14, ms: 0.4 }), 0, -2], [strike('plate', 1420, r, { sec: 0.18, ring: 0.14, ms: 0.4 }), 0.105, 0], [wool(800), 0, -5]],
            // a buckle
            () => [[strike('beam', 2650, r, { sec: 0.12, ring: 0.03, ms: 0.2 }), 0, 0], [strike('beam', 2100, r, { sec: 0.12, ring: 0.04, ms: 0.25 }), 0.028, -3], [wool(1500, 0.06), 0, -2]],
            // two bottles in a bag
            () => [[strike('glass', 1750, r, { sec: 0.2, ring: 0.16, ms: 0.9 }), 0, 0], [strike('glass', 2080, r, { sec: 0.16, ring: 0.12, ms: 0.9 }), 0.045, -4], [wool(700, 0.12), 0, 0]],
            // a plate rubs against the next
            () => [[ring(gain(slip(0.24, r, { rate: bend([0, 560], [0.13, 240]), to: 0.14, loose: 0.45, soft: 3, amp: line([0, 0.3], [0.05, 1], [0.14, 0]) }), 0.3), modes('plate', 1320, r, { ring: 0.12, tilt: 0.2 })), 0, 0], [wool(1200), 0, -4]],
          ][i - 8](),
        );
      },
    },
    // ───── missing until now
    chargeUp: {
      lufs: -20,
      loop: 2,
      make: r => {
        const d = ring(gain(noise(3, r), 0.012), modes('beam', 220, r, { ring: 1.2, tilt: 0.25 }));
        return add(add(d, gain(fire(3, r, { f: 500, snap: 26 }), 0.7)), gain(bp(noise(3, r, 'pink'), 110, 3), 1.6));
      },
    },
  },
};

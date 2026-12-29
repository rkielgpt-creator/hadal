// Creatures: the noises 0.7 asked for and never had. Each goes with the pack of its owner.
import * as D from '../dsp.mjs';
const { make, mix, add, gain, noise, bp, lp, hp, burst, thump, strike, modes, ring, tap, litter, bubbles, splash, whoosh, slip, line, bend, near, sat, throat, vow, VOW, wander } = D;

// what is left of a man inside a suit of iron: everything rings a little, as a tank does
const tank = (x, r, f = 210) => add(x, ring(gain(x.slice(), 0.05), modes('pot', f * r.wob(0.06), r, { ring: 1.4, tilt: 0.7 })), 0, 1);
const plate = (r, f, s = 0.6, ringing = 0.7) => ring(tap(s, 0.6, r, 0.4), modes('plate', f, r, { ring: ringing, tilt: 0.4 }));
// timber under load
const creak = (s, r, rate, f, o = {}) => ring(gain(slip(s, r, { rate, loose: 0.16, amp: o.amp || line([0, 0], [s * 0.2, 1], [s * 0.75, 0.7], [s, 0]), soft: 9 }), 0.3), modes('wood', f, r, { ring: 1.4, tilt: 0.25 }));
// a drowned singer: two or three voices that do not quite agree
const choir = (s, r, o) => {
  const d = make(s);
  for (let i = 0; i < (o.voices || 3); i++) {
    const c = r.in(0.992, 1.008) * (i === 2 ? 0.5 : 1),
      f = o.f0;
    add(d, throat(s, r, { ...o, f0: t => D.val(f, t) * c, vib: 0.011, tilt: o.tilt || 0.75 }), r.in(0, 0.03), i === 2 ? 0.5 : 1);
  }
  return near(d, r, 0.3, 1.6);
};
// sung through water in the throat
const drown = (x, r, k = 0.25) => { const w = wander(r, 19); return gain(x, t => 1 - k + k * w(t)); };

export default {
  foe_hollow: {
    hollowStep: { n: 6, lufs: -22, make: r => tank(mix(0.5, [thump(0.3, 115, 50, 0.12), 0, 1.2], [plate(r, r.in(380, 560), 0.4, 0.3), 0, 0.3], [strike('stone', r.in(280, 420), r, { sec: 0.2 }), 0, 0.6], [plate(r, r.in(900, 1500), 0.25, 0.2), r.in(0.05, 0.1), 0.13], [bp(slip(0.4, r, { rate: r.in(90, 150), from: 0.06, to: 0.2, loose: 0.4 }), 780, 3), 0, 0.35]), r) },
    hollowKnock: { n: 3, lufs: -15, make: r => near(mix(1.3, [ring(tap(1.2, 0.4, r, 0.3), modes('beam', r.in(205, 235), r, { ring: 0.7, tilt: 0.35 })), 0, 0.8], [strike('stone', 330, r, { sec: 0.2 }), 0, 0.9], [thump(0.3, 120, 60, 0.14), 0, 0.9]), r, 0.25, 1.5) },
    hollowGlass: { n: 2, lufs: -11, make: r => sat(mix(1.7, [burst(0.15, r, 5200, 0.5, 0.07, 0.0003), 0, 1.2], [strike('glass', r.in(820, 1100), r, { sec: 1.2, ring: 0.7, ms: 0.25 }), 0, 0.7], [litter(1.65, r, { kind: 'glass', f: [1500, 7200], n: 70, to: 1.5, each: 0.22, ring: 0.3, bounce: 0.35, lean: 2.3 }), 0, 0.4], [whoosh(0.9, r, { at: 0.12, f: [200, 1700], q: 0.6 }), 0, 0.9], [thump(0.5, 130, 45, 0.3), 0, 1]), 1.4) },
    hollowHelm: { n: 2, lufs: -14, make: r => { const s = ring(tap(0.9, 0.5, r, 0.3), modes('pot', r.in(270, 340), r, { ring: 2, tilt: 0.4 })), d = make(2); let t = 0, g = 1, b = r.in(0.24, 0.3); for (let i = 0; i < 8; i++, g *= 0.6, t += b, b *= 0.68) add(d, s, t, g); return add(d, thump(0.3, 130, 60, 0.12), 0, 0.9); } },
    hollowPlate: { n: 4, lufs: -17, make: r => { const s = plate(r, r.in(420, 760), 0.8, 0.9), d = make(1.3); let t = 0, g = 1, b = r.in(0.1, 0.17); for (let i = 0; i < 6; i++, g *= 0.55, t += b, b *= 0.7) add(d, s, t, g); return add(d, thump(0.2, 140, 70, 0.08), 0, 0.6); } },
    hollowOpen: { n: 2, lufs: -21, make: r => mix(0.75, [ring(gain(slip(0.6, r, { rate: bend([0, 210], [0.3, 420]), to: 0.34, loose: 0.08 }), 0.2), modes('plate', 760, r, { ring: 0.5, tilt: 0.1 })), 0, 0.8], [plate(r, 980, 0.4, 0.4), 0.33, 0.7], [whoosh(0.5, r, { at: 0.3, f: [160, 700], q: 0.8 }), 0.2, 0.6]) },
    hollowShut: { n: 2, lufs: -21, make: r => tank(mix(0.7, [plate(r, r.in(560, 700), 0.6, 0.6), 0.09, 1], [ring(gain(slip(0.2, r, { rate: 380, to: 0.09, loose: 0.1 }), 0.2), modes('plate', 820, r, { ring: 0.4, tilt: 0.1 })), 0, 0.6], [thump(0.2, 150, 80, 0.08), 0.09, 0.7]), r) },
    // a lead sole let fall
    hollowLead: { n: 2, lufs: -15, make: r => tank(mix(0.9, [thump(0.6, 92, 40, 0.3), 0, 1.6], [plate(r, r.in(210, 260), 0.8, 0.35), 0, 0.5], [litter(0.8, r, { kind: 'stone', f: [900, 3600], n: 14, from: 0.04, to: 0.5 }), 0, 0.25]), r, 170) },
    // nobody in there: the last of the air goes out, and the iron settles
    hollowEmpty: { lufs: -17, make: r => near(mix(3, [gain(bp(noise(2.4, r, 'pink'), bend([0, 620], [2.2, 210]), 2.6), line([0, 0], [0.25, 1], [1.3, 0.5], [2.35, 0])), 0, 2.4], [throat(2, r, { f0: bend([0, 96], [1.8, 58]), form: VOW.oh, env: line([0, 0], [0.3, 0.6], [1.7, 0]), breath: 1.2, rough: 1.2, fry: 0.6 }), 0.05, 0.4], [plate(r, 430, 0.8, 0.6), 1.55, 0.3], [plate(r, 610, 0.8, 0.6), 2, 0.17]), r, 0.3, 2) },
  },
  foe_mourner: {
    mournerCreak: { n: 5, lufs: -22, make: r => { const s = r.in(0.7, 1.3), a = r.in(38, 60); return creak(s, r, bend([0, a], [s * 0.45, a * r.in(1.5, 2.6)], [s, a * 0.8]), r.in(150, 230)); } },
    mournerCrack: { n: 4, lufs: -14, make: r => mix(0.75, [burst(0.05, r, 5800, 0.6, 0.02, 0.0002), 0, 1.4], [strike('glass', r.in(680, 940), r, { sec: 0.7, ring: 0.5, ms: 0.2 }), 0, 0.8], [litter(0.6, r, { kind: 'glass', f: [2300, 8000], n: 16, from: 0.01, to: 0.4, each: 0.1, ring: 0.12 }), 0, 0.4], [bubbles(0.7, r, { n: 9, f: [300, 1200], from: 0.06, to: 0.5 }), 0, 0.3]) },
    // what is in the jar, when it has had enough: heard through water and glass, then through nothing
    mournerCry: { n: 2, lufs: -9, make: r => sat(near(mix(2.6, [drown(throat(2.4, r, { f0: bend([0, 330], [0.22, 720], [1.3, 640], [2.3, 300]), form: t => vow('oo', 'ah', Math.min(1, t * 5)), env: line([0, 0], [0.09, 1], [1.4, 0.8], [2.35, 0]), rough: 1.5, breath: 0.6, vib: 0.02, tilt: 0.35 }), r), 0, 1], [throat(2.4, r, { f0: bend([0, 166], [0.22, 357], [1.3, 322], [2.3, 150]), form: VOW.er, env: line([0, 0], [0.12, 1], [2.2, 0]), rough: 1.8, fry: 0.7 }), 0, 0.5], [strike('glass', 940, r, { sec: 1.6, ring: 2.2 }), 0.05, 0.12], [bubbles(2.5, r, { n: 60, f: [260, 1700], to: 2.2 }), 0, 0.25], [thump(0.7, 130, 42, 0.5), 0, 1]), r, 0.35, 1.8), 1.5) },
    // sh: long, twice, or with a little of the tune in it
    mournerHush: { n: 4, lufs: -23, make: (r, i) => {
      const sh = (s, a, b, k = 1) => gain(bp(noise(s, r), t => a + (b - a) * (t / s), 1.1), line([0, 0], [s * 0.16, k], [s * 0.44, 0.8 * k], [s * 0.94, 0])),
        hum = (s, a, b, at, k) => throat(s, r, { f0: bend([0, a], [s * 0.88, b]), form: VOW.mm, env: line([0, 0], [at, 0], [at + 0.2, k], [s * 0.94, 0]), vib: 0.01, breath: 0.3 });
      if (!i) return mix(1.8, [sh(1.6, 2500, 1500), 0, 1.5], [hum(1.7, 175, 140, 0.4, 0.6), 0, 0.5]);
      if (i === 1) return mix(1.5, [sh(0.42, 2900, 2300), 0, 1.2], [sh(0.95, 2700, 1700), 0.46, 1.5], [hum(0.9, 165, 147, 0.1, 0.5), 0.5, 0.4]);
      if (i === 2) return mix(2.3, [sh(0.7, 2200, 1900, 0.6), 0, 1], [throat(1.7, r, { f0: line([0, 196], [0.5, 196], [0.56, 175], [0.95, 175], [1.02, 147], [1.6, 145]), form: VOW.mm, env: line([0, 0], [0.12, 0.7], [1.1, 0.6], [1.6, 0]), vib: 0.012, breath: 0.35 }), 0.5, 0.8]);
      return mix(1.6, ...[0, 0.3, 0.6].map((t, j) => [sh(0.24 + 0.2 * (j === 2), 3100 - 300 * j, 2400 - 300 * j), t * r.wob(0.05), [0.8, 1, 1.3][j]]));
    } },
    mournerReach: { n: 2, lufs: -17, make: r => mix(1, [whoosh(0.8, r, { at: 0.6, f: [140, 720], q: 0.9, low: 1 }), 0, 1], [creak(0.9, r, bend([0, 60], [0.7, 150]), 190), 0, 0.5], [bubbles(0.9, r, { n: 12, f: [500, 2200], from: 0.4 }), 0, 0.15]) },
    mournerRow: { n: 3, lufs: -13, make: r => sat(mix(1.7, [whoosh(0.7, r, { at: 0.72, f: [90, 520], q: 0.7, low: 2 }), 0, 0.8], [splash(1.2, r, 2.2), 0.42, 1], [strike('wood', r.in(95, 125), r, { sec: 0.6, ring: 1.8, ms: 1.8 }), 0.42, 1], [creak(0.8, r, bend([0, 110], [0.7, 50]), 160), 0.7, 0.35]), 1.3) },
    mournerSnuff: { n: 2, lufs: -17, make: r => mix(0.9, [gain(hp(noise(0.8, r), 3800), t => Math.min(1, t / 0.004) * Math.exp(-t * 9)), 0, 0.5], [bubbles(0.5, r, { n: 14, f: [600, 2600], to: 0.2 }), 0, 0.8], [thump(0.3, 200, 60, 0.16), 0, 0.8], [gain(bp(noise(0.8, r), 900, 1.4), line([0, 0], [0.1, 1], [0.75, 0])), 0.06, 0.5]) },
    mournerSpill: { lufs: -12, make: r => sat(mix(3, [splash(1.6, r, 3.4), 0, 1.2], [splash(1.4, r, 2), 0.35, 0.8], [litter(2.4, r, { kind: 'glass', f: [1100, 6200], n: 60, to: 2, each: 0.2, ring: 0.3, bounce: 0.4, lean: 2 }), 0, 0.35], [bubbles(3, r, { n: 160, f: [240, 1900], from: 0.2, to: 2.9, lean: 1.5 }), 0, 0.5]), 1.3) },
    mournerStab: { n: 4, lufs: -13, make: r => sat(mix(0.65, [strike('wood', r.in(130, 190), r, { sec: 0.5, ring: 1.7, ms: 0.9 }), 0, 1.1], [thump(0.4, 135, 50, 0.18), 0, 1.1], [burst(0.2, r, 2300, 0.6, 0.07, 0.001), 0, 0.8], [litter(0.6, r, { kind: 'stone', f: [900, 4000], n: 14, from: 0.02, to: 0.5 }), 0, 0.25]), 1.4) },
    mournerTap: { n: 5, lufs: -20, make: r => mix(0.35, [strike('wood', r.in(300, 440), r, { sec: 0.3, ring: 1.2, ms: 0.6 }), 0, 1], [thump(0.2, 140, 80, 0.06), 0, 0.5]) },
    mournerTend: { n: 2, lufs: -21, make: r => mix(1.9, [bubbles(1.8, r, { n: 26, f: [500, 1900], from: 0.1, to: 1.5 }), 0, 0.6], [strike('glass', r.in(1040, 1180), r, { sec: 1.8, ring: 2.4, ms: 1.2 }), 0.08, 0.5], [gain(D.fire(1.6, r, { f: 600, snap: 12 }), line([0, 0], [0.5, 1], [1.5, 0])), 0.2, 0.6]) },
    mournerWake: { lufs: -13, make: r => near(mix(3, [drown(throat(2.2, r, { f0: bend([0, 150], [0.9, 260], [1.5, 420], [2.1, 260]), form: t => vow('mm', 'er', D.line([0.4, 0], [1.3, 1])(t)), env: line([0, 0], [0.7, 0.5], [1.4, 1], [2.1, 0]), rough: 1.4, breath: 0.5, fry: 0.4 }), r, 0.4), 0.1, 1], [strike('glass', 730, r, { sec: 2.4, ring: 3, ms: 1.6 }), 0, 0.35], [bubbles(2.8, r, { n: 110, f: [220, 1500], to: 2.6, lean: 0.8 }), 0, 0.5], [creak(1.6, r, bend([0, 45], [1.5, 130]), 170), 0.6, 0.45]), r, 0.3, 1.6) },
  },
  foe_chorister: {
    choirHum: { n: 4, lufs: -22, make: r => { const f = 196, st = r.of([[0, 3, 2, 0], [0, -2, 3, 2], [0, 7, 5, 3], [0, 2, -2, 0]]), T = [0, 0.8, 1.55, 2.2]; const pitch = bend(...st.flatMap((n, i) => [[T[i] + (i ? 0.09 : 0), f * 2 ** (n / 12)], [(T[i + 1] || 3.4) - 0.04, f * 2 ** (n / 12)]])); return drown(choir(3.6, r, { voices: 2, f0: pitch, form: t => vow('mm', 'oo', 0.5 + 0.5 * Math.sin(t * 2)), env: line([0, 0], [0.35, 1], [2.6, 0.9], [3.5, 0]), breath: 0.25 }), r, 0.12); } },
    // the line it was singing, bitten off
    choirCut: { n: 3, lufs: -15, make: r => mix(0.8, [choir(0.6, r, { voices: 2, f0: bend([0, 235], [0.16, 262], [0.22, 190]), form: t => vow('oh', 'ah', Math.min(1, t * 6)), env: line([0, 0], [0.04, 1], [0.17, 1], [0.21, 0]), breath: 0.4, rough: 0.6 }), 0, 1], [burst(0.1, r, 1300, 1.2, 0.05, 0.002), 0.2, 0.6], [strike('shell', 540, r, { sec: 0.2, ring: 1.4 }), 0.2, 0.3]) },
    choirDrone: { n: 3, lufs: -20, make: (r, i) => drown(choir(5.4, r, { f0: t => 131 * (1 + 0.004 * Math.sin(t)), form: t => (i < 2 ? vow('oo', 'oh', 0.5 + 0.5 * Math.sin(t * 1.3)) : vow('mm', 'ah', 0.5 - 0.5 * Math.cos(t * 2.3))), env: i < 2 ? line([0, 0], [0.9, 1], [4.2, 0.9], [5.35, 0]) : line([0, 0], [1.3, 0.75], [2.6, 0.45], [3.7, 1], [5.35, 0]), breath: 0.35 }), r, 0.12) },
    choirLast: { n: 2, lufs: -17, make: r => drown(choir(2.6, r, { voices: 2, f0: bend([0, 247], [0.5, 262], [1.2, 233], [2.4, 147]), form: t => vow('ah', 'mm', Math.min(1, t / 2.1)), env: line([0, 0], [0.2, 1], [1.1, 0.8], [2.5, 0]), breath: 0.7 }), r, 0.3) },
    // up to the note and held there; two of them, the second higher; up, over it and down again; breaking
    choirWail: { n: 4, lufs: -11, make: (r, i) => {
      const top = r.in(500, 560),
        f = [bend([0, 196], [0.35, top], [1.2, 523], [2, 330]), bend([0, 220], [0.2, 440], [0.62, 415], [0.78, 294], [1, 622], [1.5, 587], [2, 440]), bend([0, 262], [0.5, 659], [0.9, 523], [1.3, 392], [2, 208]), bend([0, 175], [0.3, 494], [0.62, 523], [0.66, 784], [0.9, 740], [0.96, 494], [2, 262])][i],
        env = [line([0, 0], [0.16, 0.9], [1.1, 1], [2.1, 0]), line([0, 0], [0.12, 0.8], [0.6, 0.7], [0.8, 0.25], [1.02, 1], [1.3, 0.7], [1.6, 0.35], [2.1, 0]), line([0, 0], [0.3, 0.9], [0.55, 1], [1.3, 0.6], [2.1, 0]), line([0, 0], [0.16, 0.8], [0.64, 1], [0.95, 0.7], [1.4, 0.6], [2.1, 0])][i],
        [a, b] = [['oh', 'ah'], ['ah', 'oh'], ['er', 'ah'], ['oo', 'ah']][i];
      return sat(add(choir(2.2, r, { f0: f, form: t => vow(a, b, Math.min(1, t * [3, 1.2, 2, 2.4][i])), env, breath: 0.5, rough: [0.9, 0.7, 1, 1.2][i], tilt: 0.4 }), whoosh(1.2, r, { at: 0.35, f: [200, 1500], q: 0.8 }), 0.05, 0.4), 1.6);
    } },
    // wooden soles on wet stone
    patten: { n: 6, lufs: -22, make: r => mix(0.3, [strike('wood', r.in(420, 640), r, { sec: 0.25, ring: 1.3, ms: 0.5 }), 0, 1.1], [thump(0.2, 130, 74, 0.06), 0, 0.6], [burst(0.1, r, 1800, 0.8, 0.04, 0.003), 0.005, 0.4]) },
    whelkSlam: { n: 3, lufs: -10, make: r => sat(near(mix(1.8, [thump(1, 112, 36, 0.55, 0.04), 0, 1.7], [strike('shell', r.in(230, 300), r, { sec: 0.6, ring: 2.4, ms: 0.8 }), 0, 1.1], [strike('bell', r.in(205, 225), r, { sec: 1.7, ring: 0.24, ms: 1 }), 0, 0.35], [litter(1.3, r, { kind: 'shell', f: [800, 4200], n: 40, from: 0.02, to: 1.1, bounce: 0.3 }), 0, 0.4], [splash(0.9, r, 1), 0.02, 0.4]), r, 0.2, 1.5), 1.5) },
  },
  foe_abbess: {
    // the floor swells before the water stands up
    columnWarn: { n: 3, lufs: -17, make: r => mix(1.25, [gain(bubbles(1.2, r, { n: 80, f: [170, 1100], to: 1.15, lean: 0.55 }), line([0, 0.3], [1.1, 1])), 0, 1], [gain(lp(noise(1.2, r, 'brown'), 240), line([0, 0], [1, 1], [1.2, 0])), 0, 1.4], [throat(1.2, r, { f0: bend([0, 62], [1.1, 124]), form: VOW.oo, env: line([0, 0], [0.9, 0.7], [1.15, 0]) }), 0, 0.4]) },
  },
};

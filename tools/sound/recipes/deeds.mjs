// What the greater moments sound like: how each keeper ends, the anchor going round, a dare taken, a trait at work.
import * as D from '../dsp.mjs';
const { make, mix, add, gain, noise, bp, lp, hp, burst, thump, strike, modes, ring, litter, bubbles, splash, whoosh, fire, slip, line, bend, near, sat, throat, vow, VOW, wander } = D;

const shards = (s, r, kind, f, n, to, o = {}) => litter(s, r, { kind, f, n, to, each: 0.15, ring: 0.4, ...o });
// a few notes of glass, one after another
const chime = (s, r, notes, gap, g = 0.2, sec = 2) => { const d = make(s); notes.forEach((f, i) => add(d, strike('glass', f * r.wob(0.003), r, { sec, ring: 1.8, ms: 1.6 }), i * gap * r.wob(0.12), g)); return d; };
// timber under more than it can bear, and then the break
const snap = (s, r, f) => mix(s, [ring(gain(slip(s, r, { rate: bend([0, 40], [0.3, 160]), to: 0.32, loose: 0.3, soft: 8 }), 0.3), modes('wood', f, r, { ring: 1.3, tilt: 0.25 })), 0, 0.8], [strike('wood', f * 0.8, r, { sec: 0.5, ring: 1.5, ms: 0.6 }), 0.3, 1.3], [burst(0.1, r, 2600, 0.6, 0.04, 0.0004), 0.3, 1.1], [thump(0.5, 150, 56, 0.28), 0.3, 1.6], [shards(s - 0.3, r, 'wood', [420, 3000], 26, 0.7, { bounce: 0.4 }), 0.31, 0.6]);

export default {
  core: {
    // the anchor on a long chain, once round: the air it pushes, links singing under the load. Each turn is played a little higher
    whirlTurn: { n: 4, lufs: -17, make: r => { const d = whoosh(0.78, r, { at: r.in(0.44, 0.52), f: [130, r.in(620, 820)], q: 0.8, sharp: 1.6, sing: r.in(330, 420), low: 0.8, edge: 0.4 }); add(d, ring(gain(slip(0.76, r, { rate: t => 60 + 60 * Math.sin((Math.PI * t) / 0.76), loose: 0.3, amp: t => Math.sin((Math.PI * t) / 0.78) }), 0.05), modes('beam', r.in(900, 1200), r, { ring: 0.1, tilt: 0.2 })), 0, 0.8); return d; } },
    // let go after turning
    whirlLoose: { n: 3, lufs: -13, make: r => sat(mix(0.95, [whoosh(0.7, r, { at: 0.16, f: [180, 1900], q: 0.7, sharp: 1.8, low: 0.9 }), 0, 1.4], [thump(0.5, 150, 58, 0.26, 0.04), 0.03, 1.2], [shards(0.85, r, 'beam', [900, 2900], 30, 0.62, { from: 0.06, ring: 0.12 }), 0.04, 0.4]), 1.3) },
    // more of what is heard most
    castThrow: { n: 2, from: 2, lufs: -15, make: r => mix(0.88, [whoosh(0.6, r, { at: 0.2, f: [200, r.in(1000, 1400)], q: 0.9, sharp: 2, low: 0.6, edge: 0.3 }), 0, 1.2], [shards(0.85, r, 'beam', [1000, 3000], 24, 0.62, { from: 0.08, ring: 0.1 }), 0, 0.4]) },
    catch: { n: 3, from: 2, lufs: -18, make: r => mix(0.48, [strike('beam', r.in(240, 290), r, { sec: 0.45, ring: 0.14, ms: 0.7 }), 0, 0.5], [thump(0.2, 200, 105, 0.09), 0, 1.3], [burst(0.1, r, 1100, 0.6, 0.04, 0.001), 0, 0.7], [shards(0.42, r, 'beam', [1200, 3000], 5, 0.2, { from: 0.03, ring: 0.1 }), 0, 0.25]) },
    haul: { n: 2, from: 2, lufs: -15, make: r => mix(0.6, [shards(0.55, r, 'beam', [800, 2600], 26, 0.32, { ring: 0.12, each: 0.3 }), 0, 0.6], [whoosh(0.5, r, { at: 0.12, f: [220, 800], q: 0.7, sharp: 1.5, edge: 0.3 }), 0, 1], [thump(0.3, 165, 80, 0.16), 0.02, 1.2]) },
    landHeavy: { n: 2, from: 2, lufs: -13, make: r => sat(mix(0.5, [thump(0.45, 150, 56, 0.22), 0, 1.8], [burst(0.2, r, 700, 0.5, 0.1, 0.002), 0, 1.1], [strike('plate', r.in(380, 560), r, { sec: 0.35, ring: 0.25, ms: 0.8 }), 0.006, 0.25], [shards(0.45, r, 'stone', [900, 3600], 9, 0.3, { bounce: 0.3 }), 0.02, 0.35]), 1.4) },
    leap: { n: 2, from: 2, lufs: -18, make: r => mix(0.56, [thump(0.2, 170, 90, 0.1), 0, 1], [whoosh(0.5, r, { at: 0.18, f: [170, 640], q: 0.7, sharp: 1.5, edge: 0.3 }), 0.02, 1], [burst(0.15, r, 1500, 0.7, 0.05, 0.004), 0.05, 0.4]) },
    clatter: { n: 3, from: 3, lufs: -24, make: r => shards(0.6, r, 'plate', [420, 1700], r.int(6, 11), 0.42, { bounce: 0.5, ring: 0.3 }) },
    cleave: { n: 2, from: 3, lufs: -9, make: r => sat(mix(0.95, [burst(0.12, r, 3800, 0.6, 0.05, 0.001), 0, 1.4], [thump(0.7, 150, 38, 0.42, 0.04), 0, 2], [bp(slip(0.6, r, { rate: bend([0, 800], [0.3, 90]), to: 0.3, loose: 0.6 }), 1200, 0.6), 0.01, 1.3], [shards(0.6, r, 'shell', [380, 1900], 22, 0.24), 0.01, 0.9], [splash(0.7, r, 0.9), 0.14, 0.5]), 1.6) },
    fall: { n: 3, from: 3, lufs: -14, make: r => sat(mix(0.6, [thump(0.5, r.in(120, 150), 52, 0.24), 0, 1.7], [thump(0.3, 170, 80, 0.14), r.in(0.08, 0.14), 0.8], [burst(0.3, r, 500, 0.5, 0.14, 0.003), 0, 1], [shards(0.5, r, r.of(['plate', 'stone']), [600, 2400], 6, 0.35), 0.03, 0.25]), 1.4) },
    gush: { n: 3, from: 3, lufs: -21, make: r => mix(0.7, [splash(0.6, r, r.in(0.5, 0.8)), 0, 0.8], [gain(bp(noise(0.65, r), bend([0, 1300], [0.4, 520]), 1.2), t => Math.exp(-t * 7)), 0, 0.9], [bubbles(0.68, r, { n: 24, f: [320, 1700], to: 0.55, lean: 1.3 }), 0.02, 0.5]) },
    crackGlass: { n: 3, from: 3, lufs: -16, make: r => mix(0.7, [burst(0.08, r, 5600, 0.6, 0.03, 0.0002), 0, 1], [strike('glass', r.in(1100, 1700), r, { sec: 0.6, ring: 0.35, ms: 0.2 }), 0, 0.6], [shards(0.68, r, 'glass', [1900, 6800], 24, 0.5, { bounce: 0.2, ring: 0.2 }), 0.01, 0.45]) },
    cutCloth: { n: 3, from: 3, lufs: -20, make: r => mix(0.42, [bp(slip(0.36, r, { rate: bend([0, 420], [0.22, 1300]), to: r.in(0.2, 0.28), loose: 0.6, soft: 4 }), 2300, 0.6), 0, 1.2], [gain(bp(noise(0.4, r), 1500, 0.6), t => Math.exp(-t * 11)), 0, 0.7]) },
    hurtBig: { n: 2, from: 3, lufs: -9, make: r => sat(mix(1.1, [thump(0.9, 140, 40, 0.42, 0.04), 0, 2.2], [strike('plate', r.in(230, 330), r, { sec: 1, ring: 1, ms: 1 }), 0, 0.6], [burst(0.2, r, 700, 0.5, 0.09, 0.001), 0, 1.3], [shards(0.95, r, 'plate', [800, 2600], 12, 0.6, { from: 0.06 }), 0, 0.2]), 1.6) },
    shove: { n: 3, from: 3, lufs: -14, make: r => sat(mix(0.44, [thump(0.35, 175, 74, 0.17), 0, 1.7], [burst(0.2, r, 620, 0.5, 0.09, 0.003), 0, 1], [strike('plate', r.in(420, 620), r, { sec: 0.3, ring: 0.2, ms: 1 }), 0.005, 0.25]), 1.3) },
    thudShell: { n: 3, from: 3, lufs: -20, make: r => mix(0.46, [strike('shell', r.in(480, 760), r, { sec: 0.25, ring: 1.2, ms: 0.5 }), 0, 0.8], [thump(0.2, 230, 120, 0.09), 0, 1.1], [shards(0.4, r, 'shell', [1000, 3600], 6, 0.26, { bounce: 0.6 }), 0.07, 0.5]) },
    thudStone: { n: 3, from: 3, lufs: -20, make: r => mix(0.5, [strike('stone', r.in(300, 520), r, { sec: 0.25, ring: 1.4, ms: 0.6 }), 0, 1], [thump(0.25, 190, 88, 0.12), 0, 1.2], [shards(0.45, r, 'stone', [700, 3200], 7, 0.32, { bounce: 0.6 }), 0.08, 0.5]) },
    plunge: { n: 2, from: 2, lufs: -9, make: r => sat(mix(0.8, [thump(0.7, 150, 40, 0.36, 0.04), 0, 2], [strike('beam', r.in(190, 230), r, { sec: 0.7, ring: 0.3, ms: 0.5 }), 0, 0.5], [burst(0.15, r, 1300, 0.5, 0.06, 0.0006), 0, 0.9], [shards(0.7, r, 'stone', [700, 3600], 22, 0.5, { bounce: 0.3 }), 0.02, 0.4]), 1.7) },
  },
  moments: {
    // ───── dares: a violet lamp says yes
    dareTake: { lufs: -16, make: r => near(mix(3, [whoosh(0.9, r, { at: 0.2, f: [200, 1500], q: 0.6, sharp: 1.3 }), 0, 0.8], [thump(0.7, 120, 58, 0.4), 0, 0.9], [chime(3, r, [440, 523, 740], 0.11, 0.3, 2.6), 0.04, 1], [gain(throat(2.4, r, { f0: 110, form: t => vow('oo', 'ah', Math.min(1, t)), env: line([0, 0], [0.5, 1], [2.3, 0]), vib: 0.01 }), 1), 0.1, 0.35]), r, 0.3, 2) },
    dareWon: { lufs: -14, make: r => near(mix(4, [strike('bell', 440, r, { sec: 3.6, ring: 0.8, ms: 0.9 }), 0, 0.5], [chime(3.8, r, [440, 554, 659, 880], 0.13, 0.28, 3), 0.05, 1], [gain(add(throat(3, r, { f0: 220, form: VOW.ah, env: line([0, 0], [0.4, 1], [2.9, 0]), vib: 0.01 }), throat(3, r, { f0: 277, form: VOW.ah, env: line([0, 0], [0.6, 1], [2.9, 0]), vib: 0.011 }), 0, 0.8), 1), 0.2, 0.25]), r, 0.3, 2.2) },
    dareLost: { lufs: -18, make: r => near(mix(2.4, [chime(2.2, r, [740, 523, 415], 0.15, 0.3, 1.6), 0, 0.8], [gain(bp(noise(1.2, r), bend([0, 2400], [0.9, 500]), 0.8), t => Math.exp(-t * 3.4)), 0.34, 0.8], [thump(0.6, 100, 48, 0.36), 0.42, 0.9]), r, 0.3, 2) },
    // ───── traits
    // a warning: what is in it is about to go up. 1.15 seconds, as long as the fuse
    lampFuse: { n: 2, lufs: -14, make: r => mix(1.2, [gain(fire(1.18, r, { f: 900, snap: 50 }), line([0, 0.15], [1.1, 1], [1.17, 0])), 0, 1], [gain(bp(noise(1.18, r), bend([0, 700], [1.12, 3600]), 2.2), line([0, 0.05], [1.12, 1], [1.17, 0])), 0, 1.6], [throat(1.17, r, { f0: bend([0, 90], [1.12, 310]), form: VOW.oh, rough: 0.8, env: line([0, 0.1], [1.1, 1], [1.16, 0]) }), 0, 0.5]) },
    // it drinks from you
    drinkBlow: { n: 3, lufs: -17, make: r => mix(0.9, [gain(bp(noise(0.85, r), bend([0, 420], [0.45, 1700]), 1.6), line([0, 0], [0.36, 1], [0.48, 0.1], [0.8, 0])), 0, 1.5], [bubbles(0.85, r, { n: 22, f: [200, 900], from: 0.1, to: 0.6 }), 0, 0.7], [thump(0.35, 88, 52, 0.2), 0.46, 1.1], [throat(0.7, r, { f0: bend([0, 82], [0.4, 128], [0.7, 74]), form: VOW.oo, rough: 1, breath: 1, env: line([0, 0], [0.3, 1], [0.68, 0]) }), 0.05, 0.5]) },
    // barnacles: a blow that does not get in, and the one that does
    crustHit: { n: 4, lufs: -17, make: r => mix(0.4, [strike('stone', r.in(420, 640), r, { sec: 0.2, ring: 1.2, ms: 0.4 }), 0, 1], [thump(0.2, 210, 120, 0.08), 0, 1.1], [shards(0.38, r, 'shell', [1200, 4600], 12, 0.2), 0.004, 0.6]) },
    crustCrack: { n: 2, lufs: -11, make: r => sat(mix(1.2, [thump(0.7, 130, 46, 0.36), 0, 1.6], [strike('stone', 300, r, { sec: 0.3, ring: 1.8, ms: 0.5 }), 0, 1.2], [shards(0.6, r, 'shell', [500, 3200], 40, 0.26), 0, 1], [shards(1.15, r, 'shell', [900, 4600], 34, 1, { from: 0.1, bounce: 0.6 }), 0, 0.5]), 1.5) },
  },
  foe_abbess: {
    // nacre letting light out, a crack at a time
    nacreCrack: { n: 5, lufs: -13, make: r => near(mix(1.7, [strike('shell', r.in(420, 700), r, { sec: 0.3, ring: 1.4, ms: 0.3 }), 0, 1.2], [thump(0.3, 220, 90, 0.14), 0, 1.3], [shards(0.7, r, 'shell', [800, 5200], 30, 0.36), 0.005, 0.8], [chime(1.6, r, [r.of([784, 932, 1047]), r.of([1397, 1568, 1865])], 0.05, 0.22, 1.5), 0.02, 1], [gain(bp(noise(1, r), bend([0, 900], [0.5, 5200]), 0.9), t => Math.exp(-t * 4) * Math.min(1, t * 20)), 0.02, 0.5]), r, 0.25, 1.8) },
    // and then all at once
    abbessBurst: { lufs: -8, make: r => sat(near(mix(6, [thump(2.2, 120, 30, 1.5, 0.06), 0, 2.4], [burst(0.3, r, 3000, 0.4, 0.14, 0.0005), 0, 1.6], [shards(2, r, 'shell', [380, 3800], 90, 0.7), 0, 1.1], [shards(5.6, r, 'glass', [1300, 6400], 130, 4.8, { from: 0.15, bounce: 0.4, lean: 1.5, ring: 0.5 }), 0, 0.45], [chime(5.8, r, [523, 622, 784, 932, 1244], 0.06, 0.24, 5), 0.02, 1], [gain(bp(noise(3.4, r), bend([0, 600], [0.4, 4200], [3, 900]), 0.7), line([0, 0], [0.1, 1], [3.3, 0])), 0, 0.8], [throat(4.6, r, { f0: bend([0, 311], [4, 294]), form: t => vow('ah', 'oo', t / 4.5), env: line([0, 0], [0.7, 1], [4.5, 0]), vib: 0.012, breath: 0.4 }), 0.3, 0.45]), r, 0.35, 2.8), 1.3) },
  },
  foe_hermit: {
    // the bell he lives in goes: a dull groan of bronze, lower each time
    bellCrack: { n: 3, lufs: -12, make: (r, i) => near(mix(2.2, [strike('bell', [172, 156, 139][i || 0], r, { sec: 2, ring: 0.22, ms: 0.9, tilt: 0.4 }), 0, 0.9], [ring(gain(slip(0.8, r, { rate: bend([0, 70], [0.4, 420]), to: 0.42, loose: 0.3, soft: 6 }), 0.24), modes('plate', 260, r, { ring: 1, tilt: 0.25 })), 0, 1], [burst(0.08, r, 3800, 0.6, 0.03, 0.0003), 0, 1.1], [thump(0.5, 130, 60, 0.3), 0, 1.2]), r, 0.25, 2) },
    bellPart: { lufs: -8, make: r => sat(near(mix(4.6, [strike('bell', 116, r, { sec: 4, ring: 0.5, ms: 1, tilt: 0.3 }), 0, 1], [thump(1.2, 110, 34, 0.7, 0.05), 0, 2.2], [strike('plate', 170, r, { sec: 2, ring: 1.6, ms: 0.6 }), 0, 0.9], [shards(4, r, 'plate', [240, 1700], 26, 3, { from: 0.18, bounce: 0.6, ring: 1, each: 0.4 }), 0, 0.6], [splash(1.6, r, 2), 0.3, 0.7]), r, 0.3, 2.4), 1.4) },
  },
  foe_ebb: {
    keelBreak: { n: 5, lufs: -12, make: r => sat(near(mix(1.6, [snap(1.5, r, r.in(95, 150)), 0, 1], [gain(fire(1.5, r, { f: 700, snap: 30 }), line([0, 0], [0.34, 0.2], [0.42, 1], [1.45, 0])), 0, 0.8]), r, 0.2, 2), 1.3) },
    // he burns from inside, as ships do
    ebbBlaze: { lufs: -13, make: r => near(mix(5, [gain(fire(4.9, r, { f: 640, snap: 34, crack: 1 }), line([0, 0], [0.5, 1], [2.6, 0.9], [4.8, 0])), 0, 1.6], [whoosh(1.6, r, { at: 0.4, f: [120, 1000], q: 0.5, sharp: 1.2, low: 0.6 }), 0, 1.3], [gain(lp(hp(noise(4.9, r, 'brown'), 45), 160), line([0, 0], [0.8, 1], [4.8, 0])), 0, 0.9]), r, 0.25, 2.4) },
  },
  // the two at the lights. They sing with the choristers' voices; these are theirs alone
  foe_sisters: {
    // the lamp goes along the line, from one hand to the other: a wet wheel, and a note that arrives
    lampAlong: { n: 2, lufs: -17, make: r => near(mix(1.9, [ring(gain(slip(1.2, r, { rate: bend([0, 30], [0.5, 150], [1.1, 60]), loose: 0.12, soft: 5, amp: line([0, 0], [0.2, 1], [1.15, 0]) }), 0.2), modes('plate', 1100, r, { ring: 0.4, tilt: 0.1 })), 0, 0.8], [whoosh(1.2, r, { at: 0.55, f: [260, 1300], q: 0.8, sharp: 1.2 }), 0, 0.8], [gain(fire(1.3, r, { f: 700, snap: 12 }), line([0, 0], [0.4, 1], [1.2, 0])), 0, 0.8], [chime(0.9, r, [1175], 0, 0.3, 0.9), 0.95, 1]), r, 0.25, 1.8) },
    // they lean back together: rope coming up out of the water, tighter and tighter
    lineTaut: { lufs: -16, make: r => near(mix(1.7, [bp(slip(1.6, r, { rate: bend([0, 60], [1.2, 420]), loose: 0.35, amp: line([0, 0.1], [1.2, 1], [1.32, 0]) }), bend([0, 500], [1.2, 1300]), 1.1), 0, 1.6], [ring(gain(slip(1.6, r, { rate: bend([0, 20], [1.2, 74]), loose: 0.2, soft: 9 }), 0.2), modes('wood', 170, r, { ring: 1.4, tilt: 0.25 })), 0, 0.6], [bubbles(1.6, r, { n: 60, f: [400, 2200] }), 0, 0.35]), r, 0.2, 1.6) },
    lineCrack: { n: 2, lufs: -9, make: r => sat(near(mix(1.6, [burst(0.1, r, 3200, 0.5, 0.04, 0.0003), 0, 1.8], [thump(0.8, 160, 46, 0.4), 0, 1.8], [bp(slip(0.5, r, { rate: bend([0, 900], [0.4, 100]), loose: 0.4 }), 900, 0.8), 0, 1], [splash(1.5, r, 2.6), 0.01, 0.9]), r, 0.2, 1.6), 1.4) },
    // the other half has stopped answering
    sisterAlone: { n: 2, lufs: -12, make: r => near(mix(4, [throat(3.6, r, { f0: bend([0, 392], [0.35, 587], [1.5, 554], [3.4, 247]), form: t => vow('ah', 'oo', t / 3.4), env: line([0, 0], [0.18, 1], [1.7, 0.8], [3.5, 0]), vib: 0.02, rough: 0.5, breath: 0.7 }), 0, 1], [throat(3.2, r, { f0: bend([0, 196], [0.5, 294], [3, 123]), form: t => vow('oh', 'oo', t / 3), env: line([0, 0], [0.4, 1], [3.1, 0]), rough: 1, breath: 0.5 }), 0.1, 0.5]), r, 0.4, 2.6) },
    // her light goes over to the one who is left
    lampGiven: { lufs: -18, make: r => near(mix(3.2, [chime(3, r, [587, 698, 880, 1175], 0.24, 0.26, 2.2), 0, 1], [gain(bp(noise(2.2, r), bend([0, 700], [1.6, 3400]), 1.4), line([0, 0], [0.9, 1], [2.1, 0])), 0, 0.6]), r, 0.3, 2.2) },
    // nobody left to hand it to
    lampBreaks: { lufs: -12, make: r => near(mix(2.6, [strike('plate', 620, r, { sec: 1, ring: 0.9, ms: 0.5 }), 0, 0.7], [thump(0.3, 180, 80, 0.14), 0, 1], [burst(0.12, r, 5200, 0.5, 0.05, 0.0003), 0, 1.3], [shards(2.4, r, 'glass', [1200, 6800], 70, 1.8, { bounce: 0.4, ring: 0.35 }), 0, 0.7], [gain(fire(1.8, r, { f: 700, snap: 22 }), line([0, 0], [0.3, 1], [1.7, 0])), 0.6, 1.2]), r, 0.2, 1.8) },
  },
};

// The air of a room: how it answers, and what hangs in it. src/audio/score.js (HALLS) says which room has which.
// What hangs in it goes round every ten seconds, so there is nothing in it that could be recognised: no single drop, no single knock.
// Those come from what stands in the room (rooms.mjs) and from far off (places.mjs).
import * as D from '../dsp.mjs';
const { SR, make, add, gain, noise, bp, lp, hp, peak, burst, tap, strike, modes, ring, bubble, slip, near, wind, fire, wander, loudness } = D;

const L = 10,
  S = L + 2.6; // it closes on itself over this much
// a swell that is never twice the same length, from `low` to 1
const swell = (r, period, low = 0.4) => {
  const w = wander(r, 0.35),
    p0 = r() * 6.28;
  return t => low + (1 - low) * (0.5 + 0.5 * Math.sin((6.2832 * t) / period + p0 + 1.1 * w(t)));
};
// air drawn across something hollow, pillars, ribs or taut line: it sings, and is never sure of the note
const sing = (r, fs, q, rate = 0.5) => {
  const d = make(S);
  for (const [f, g] of fs) {
    const a = wander(r, rate * 1.4),
      b = wander(r, rate);
    add(d, gain(bp(bp(noise(S, r), t => f * (1 + 0.008 * a(t)), q), t => f * (1 + 0.008 * a(t)), q * 0.5), t => Math.pow(0.55 + 0.45 * b(t), 1.6)), 0, g * Math.sqrt(q));
  }
  return d;
};
// pure tones that come and go, each by itself
const glow = (r, fs, rate = 0.4) => {
  const d = make(S);
  for (const [f, g] of fs) {
    const a = wander(r, rate),
      v = wander(r, 1.7);
    let p = r() * 6.28;
    for (let i = 0; i < d.length; i++) {
      const t = i / SR;
      p += (6.283185 * f * (1 + 0.0012 * v(t))) / SR;
      d[i] += g * Math.sin(p) * Math.pow(0.5 + 0.5 * a(t), 2.2);
    }
  }
  return d;
};
// many small things, thick and thin: `per` of them a second
const swarm = (r, per, f) => {
  const d = make(S),
    w = wander(r, 0.7);
  for (let i = Math.round(per * S); i--; ) {
    const t = r.in(0, S - 0.4);
    if (r() < 0.45 + 0.55 * w(t)) f(d, t);
  }
  return d;
};
const hush = (r, f, colour = 'pink') => hp(lp(noise(S, r, colour), f, 0.5), 70);
// a flame, a pennant: air that shakes, faster and slower
const shake = (r, f, hz) => {
  const w = wander(r, 1.3),
    x = bp(noise(S, r), f, 0.8);
  let p = 0;
  return gain(x, t => ((p += (6.2832 * hz * (1 + 0.45 * w(t))) / SR), 0.5 + 0.5 * Math.sin(p)));
};
// water against the outside of something, over and over
const laps = (r, every, f) => {
  const d = make(S);
  for (let t = r.in(0.1, 0.5); t < S - 0.8; t += every * r.wob(0.35)) {
    add(d, burst(0.6, r, f * r.wob(0.25), 0.6, r.in(0.25, 0.5), r.in(0.05, 0.13)), t, r.in(0.4, 1));
    for (let i = r.int(3, 9); i--; ) bubble(d, t + r.in(0.02, 0.45), r.log(f * 0.7, f * 3.2), r.in(0.05, 0.28), r.in(0.05, 0.25));
  }
  return d;
};
// timber, rope or withy giving all the time, a very little
const strain = (r, a, b, kind, f, o = {}) => {
  const w = wander(r, 0.6),
    g = wander(r, 0.45);
  return ring(slip(S, r, { rate: t => a + (b - a) * (0.5 + 0.5 * w(t)), loose: 0.3, soft: o.soft || 9, amp: t => Math.max(0, 0.45 + 0.55 * g(t)) ** 1.6 }), modes(kind, f, r, { ring: o.ring || 1.4, tilt: 0.25 }));
};
// ticks: small hard things that touch
const ticks = (r, per, kind, f, o = {}) => swarm(r, per, (d, t) => add(d, strike(kind, r.log(f[0], f[1]), r, { sec: o.sec || 0.2, ms: o.ms || 0.4, ring: o.ring || 0.6 }), t, r.in(0.1, 0.8)));
const drops = (r, per, f, rise = [0.05, 0.25]) => swarm(r, per, (d, t) => bubble(d, t, r.log(f[0], f[1]), r.in(0.1, 1) ** 1.6, r.in(rise[0], rise[1])));
// Every part is first made equally loud, so the number beside it says how loud it is beside the others. room: how close the walls are (near)
const air = (lufs, parts, room) => ({
  lufs,
  loop: L,
  win: 3,
  make: r => {
    const d = make(S);
    for (const [x, db] of parts(r)) add(d, x, 0, Math.pow(10, (db - loudness(x, 3)) / 20));
    return room ? near(d, r, ...room) : d;
  },
});
export const halls = {
  // under a ship that lies keel up: planks all round, low, and a hollow that hums
  ir_hull: { sec: 1.25, box: [9, 17, 4.2], wall: ['plank', 'plank', 'plank', 'plank', 'sand', 'plank'], early: 0.07, rough: 0.7, t60: [1.15, 0.95, 0.62, 0.32], late: 2.2, tilt: [1.7, 1.4, 1, 0.45], hum: 0.2, tones: [[71, 1, 0.8], [94, 0.8, 0.7], [128, 0.7, 0.55], [171, 0.5, 0.4], [233, 0.35, 0.3]] },
  // a small wooden house
  ir_cabin: { sec: 0.55, box: [4.6, 6.4, 2.5], wall: ['plank', 'plank', 'plank', 'plank', 'plank', 'plank'], early: 0.035, rough: 0.6, t60: [0.42, 0.4, 0.34, 0.24], late: 1.6, tilt: [1.3, 1.3, 1, 0.5], tones: [[104, 0.6, 0.3], [153, 0.5, 0.25], [212, 0.4, 0.2]] },
  // a paved court between two rows of pillars, no roof but the sea
  ir_cloister: { sec: 1.7, box: [13, 34, 16], wall: ['stone', 'stone', 'gaps', 'stone', 'stone', 'open'], early: 0.16, rough: 0.5, t60: [1.7, 1.6, 1.25, 0.7], late: 2.2, from60: 0.05 },
  // a small stone vault
  ir_chapel: { sec: 2.3, box: [7.5, 12, 8.5], wall: ['stone', 'stone', 'stone', 'stone', 'stone', 'stone'], early: 0.09, rough: 0.6, t60: [2.4, 2.2, 1.7, 0.95], late: 5 },
  // a shaft. Whatever is let fall in it is heard again, and again
  ir_well: { sec: 2.8, box: [6, 6, 60], wall: ['iron', 'iron', 'iron', 'iron', 'water', 'gaps'], ear: [0.4, 0.45, 0.12], early: 0.2, rough: 0.35, t60: [2.9, 2.6, 1.9, 1], late: 1.6, from60: 0.12, far: [[0.21, 0.5, 2400], [0.42, 0.26, 1500], [0.63, 0.13, 950]] },
  // high and open, with one wall across the water
  ir_ledge: { sec: 0.95, box: [40, 60, 40], wall: ['open', 'open', 'stone', 'open', 'stone', 'open'], ear: [0.5, 0.05, 0], early: 0.12, rough: 0.8, t60: [0.6, 0.5, 0.38, 0.2], late: 0.7, from60: 0.03, far: [[0.19, 0.55, 1500], [0.34, 0.3, 900]] },
  // leaves on every side. They give almost nothing back
  ir_weed: { sec: 0.5, box: [5, 7, 5], wall: ['weed', 'weed', 'weed', 'weed', 'moss', 'weed'], early: 0.05, rough: 1, t60: [0.55, 0.38, 0.24, 0.13], late: 1.2, tilt: [1.3, 1.2, 0.8, 0.3] },
  // still water underfoot and the sea not far above it
  ir_pool: { sec: 1.6, box: [22, 26, 9], wall: ['moss', 'moss', 'moss', 'moss', 'water', 'water'], early: 0.14, rough: 0.35, t60: [1.3, 1.45, 1.5, 1], late: 2.2, from60: 0.06, tilt: [1, 1.1, 1.1, 0.55] },
  // a brick room with a fire in it
  ir_kiln: { sec: 0.95, box: [6, 7.5, 3.4], wall: ['brick', 'brick', 'brick', 'brick', 'brick', 'brick'], early: 0.05, rough: 0.5, t60: [0.95, 0.85, 0.62, 0.38], late: 2.4 },
  // inside a whale: ribs, and the sea between them
  ir_ribs: { sec: 1.7, box: [19, 44, 20], wall: ['gaps', 'gaps', 'gaps', 'bone', 'sand', 'bone'], early: 0.17, rough: 0.9, t60: [1.9, 1.6, 1.1, 0.6], late: 1.6, from60: 0.07, tones: [[52, 0.7, 1.3], [78, 0.6, 1.1], [117, 0.4, 0.9]] },
  // a room full of bells. Each keeps a little of whatever is said
  ir_bells: { sec: 2.6, box: [9, 11, 6], wall: ['brick', 'brick', 'brick', 'brick', 'brick', 'iron'], early: 0.07, rough: 0.6, t60: [1.5, 1.4, 1.1, 0.7], late: 1.6, hum: 0.45, tones: [131, 164.8, 196, 247, 294, 330, 392, 494, 587].flatMap((f, i) => [[f, 0.5, 2.4 - i * 0.12], [f * 2.02, 0.32, 1.7 - i * 0.08], [f * 3.01, 0.16, 1.1 - i * 0.05]]) },
  // standing stones, sunk among roots
  ir_cairn: { sec: 0.9, box: [10, 11, 7], wall: ['stone', 'stone', 'gaps', 'gaps', 'moss', 'weed'], early: 0.07, rough: 0.8, t60: [0.95, 0.8, 0.6, 0.35], late: 1.6 },
};
export default {
  // what is sung here is sung in the key of the music of the region
  amb_shoal: {
    // the sea going by on the other side of the planks, and the planks
    shoalAirHull: air(-33, r => [[gain(hush(r, 260, 'brown'), swell(r, 4.6)), 0], [lp(laps(r, 1.3, 300), 800), -3], [lp(strain(r, 5, 13, 'wood', 96, { ring: 2.2, soft: 13 }), 900), 0]], [0.4, 2.4]),
    // between two rows of pillars
    shoalAirCloister: air(-35, r => [[sing(r, [[220, 1], [293.7, 0.9], [329.6, 0.6], [440, 0.5]], 26), 0], [wind(S, r, { tones: [[340, 0.6, 1], [900, 0.7, 0.4]], rate: 0.4 }), -3], [ticks(r, 5, 'stone', [2200, 5600], { sec: 0.06, ms: 0.2 }), -13]]),
    // somebody has just stopped singing
    shoalAirChapel: air(-34, r => [[peak(sing(r, [[146.8, 0.7], [220, 1], [293.7, 0.9], [349.2, 0.5], [440, 0.4], [587.3, 0.25]], 60, 0.3), 560, 1.2, 7), 0], [hush(r, 420), -7], [shake(r, 420, 8), -9]], [0.5, 3]),
    // air coming up a shaft, and water a long way down it
    shoalAirWell: air(-33, r => [[sing(r, [[110, 1], [164.8, 0.9], [220, 0.7], [329.6, 0.3]], 14, 0.35), 0], [gain(bp(noise(S, r, 'pink'), 240, 0.8), swell(r, 6.5)), -4], [near(lp(drops(r, 7, [320, 1100], [0.1, 0.3]), 1300), r, 0.9, 3), -5]]),
    // high up: the wind has come a long way, and the underside of the sea is not far
    shoalAirLedge: air(-33.5, r => [[wind(S, r, { tones: [[210, 0.8, 1], [480, 1, 0.8], [1050, 1.2, 0.35], [2500, 1, 0.12]], rate: 0.55 }), 0], [gain(bp(noise(S, r), 520, 0.8), swell(r, 3.3, 0.1)), -4], [gain(bp(noise(S, r), 1900, 0.6), swell(r, 3.3, 0.05)), -11]]),
    // breath over the necks of bottles, if they were ribs
    shoalAirRibs: air(-33.5, r => [[sing(r, [[73.4, 1], [110, 1], [146.8, 0.8], [220, 0.4]], 34, 0.3), 0], [gain(hush(r, 420), swell(r, 6.2)), -6], [lp(strain(r, 3, 8, 'pot', 150, { ring: 0.8, soft: 12 }), 900), -7]]),
    // small mouths, thousands of them
    shoalAirBeds: air(-35, r => [[drops(r, 46, [900, 4200], [0.05, 0.2]), 0], [drops(r, 5, [280, 800], [0.1, 0.4]), -4], [ticks(r, 16, 'shell', [3000, 7000], { sec: 0.04, ms: 0.15, ring: 0.3 }), -6], [hush(r, 700), -5]]),
  },
  amb_parish: {
    // as high as nine ships. Lines work overhead, and all the candles lean one way and then the other
    parishAirNave: air(-34, r => [[lp(strain(r, 8, 22, 'wood', 130, { ring: 1.8 }), 1000), 0], [sing(r, [[82.4, 1], [123.5, 0.9], [164.8, 0.6], [246.9, 0.3]], 34, 0.3), -1], [shake(r, 320, 9), -7], [hush(r, 640), -7]], [0.5, 3]),
    // a house, with somebody's stove in it
    parishAirCabin: air(-34, r => [[fire(S, r, { f: 300, snap: 4, crack: 0.5 }), 0], [gain(hush(r, 190, 'brown'), swell(r, 5)), -4], [ticks(r, 1.6, 'wood', [260, 900], { ms: 1.4, ring: 0.8 }), -6], [gain(bp(noise(S, r), 4200, 1.4), swell(r, 7, 0.1)), -17]], [0.3, 1.4]),
    // wind in the pennants and the lines that hold them
    parishAirCloister: air(-34.5, r => [[wind(S, r, { tones: [[260, 0.7, 1], [640, 0.9, 0.55]], rate: 0.5 }), 0], [gain(shake(r, 950, 13), swell(r, 4.2, 0.1)), -3], [ticks(r, 5, 'wood', [800, 1500], { ms: 0.8, ring: 1.3 }), -8]]),
    // rope under load, a street of it
    parishAirRig: air(-33.5, r => [[sing(r, [[82.4, 1], [123.5, 1], [164.8, 0.8], [246.9, 0.6], [329.6, 0.35]], 40, 0.55), 0], [bp(strain(r, 14, 34, 'beam', 210, { ring: 0.12, soft: 10 }), 620, 0.6), -2], [wind(S, r, { tones: [[380, 0.6, 1]], rate: 0.5 }), -5]]),
    // a slip: the tide comes in under the boards and goes out again
    parishAirHull: air(-34, r => [[laps(r, 0.85, 420), 0], [gain(hush(r, 300), swell(r, 4.4)), -4], [lp(strain(r, 6, 16, 'wood', 110, { ring: 2 }), 1000), -4]], [0.4, 2.2]),
    // it is always the same time here, and it is always being counted
    parishAirClock: air(-34, r => { const d = make(S), a = modes('wood', 330, r, { ring: 1.6 }), b = modes('wood', 247, r, { ring: 1.8 }); for (let i = 0; i * 1.25 < S - 0.5; i++) { add(d, ring(tap(0.5, 1.2, r, 0.2), i & 1 ? a : b), 0.2 + i * 1.25); add(d, strike('beam', 1250, r, { sec: 0.12, ms: 0.3, ring: 0.05 }), 0.27 + i * 1.25, 0.2); } return [[d, 0], [drops(r, 7, [500, 1500]), -9], [hush(r, 420), -3]]; }, [0.5, 3]),
    // the last note is still in the pipes
    parishAirChapel: air(-34.5, r => [[sing(r, [[164.8, 1], [246.9, 0.9], [329.6, 0.7], [392, 0.4], [493.9, 0.3], [659.3, 0.2]], 90, 0.35), 0], [bp(noise(S, r), 1500, 0.7), -10], [hush(r, 420), -7]], [0.5, 3]),
  },
  amb_kelp: {
    // leaves over leaves over leaves. It is never still, and never in a hurry
    kelpAirWeed: air(-33.5, r => { const a = wander(r, 0.8), b = wander(r, 1.1), c = swell(r, 5.4); return [[gain(bp(noise(S, r), t => 950 * Math.pow(2, 0.5 * a(t)), 0.9), t => (0.4 + 0.6 * Math.abs(b(t))) * c(t)), 0], [gain(bp(noise(S, r), t => 2300 * Math.pow(2, 0.4 * b(t + 9)), 1), t => 0.15 + Math.abs(a(t + 5)) ** 1.5), -8], [bp(slip(S, r, { rate: t => 200 + 120 * a(t), loose: 0.7, amp: t => Math.max(0, b(t * 0.7 + 3)) }), 1500, 0.7), -8], [gain(hush(r, 170, 'brown'), c), -4]]; }),
    // water going round, as it has since before the weed
    kelpAirPool: air(-35.5, r => { const a = swell(r, 5, 0); return [[gain(bp(noise(S, r, 'pink'), t => 380 + 300 * a(t), 1.6), t => 0.5 + 0.5 * a(t)), 0], [laps(r, 0.55, 520), -4], [gain(bp(noise(S, r), 1900, 0.8), swell(r, 3.1)), -14]]; }),
    // at the top of the weed, where the bladders knock together
    kelpAirLedge: air(-33.5, r => { const g = swell(r, 4.8, 0.3); return [[wind(S, r, { tones: [[250, 0.8, 1], [560, 1, 0.7], [1300, 1, 0.35]], rate: 0.5 }), 0], [gain(bp(noise(S, r), 2600, 0.7), g), -9], [lp(ticks(r, 4, 'pot', [260, 620], { sec: 0.3, ms: 3 }), 1100), -5]]; }),
    // stones that were here first. Water finds its way down them
    kelpAirCairn: air(-34, r => [[sing(r, [[110, 1], [146.8, 0.7], [220, 0.35]], 26, 0.3), 0], [drops(r, 12, [650, 1900], [0.05, 0.2]), -2], [hush(r, 380), -6]], [0.6, 2.6]),
    // withy, hide and rope, hung up and never quite at rest
    kelpAirLoft: air(-33.5, r => [[strain(r, 26, 80, 'wood', 520, { ring: 0.9, soft: 6 }), -3], [lp(strain(r, 9, 26, 'wood', 170, { ring: 1.5 }), 1200), 0], [wind(S, r, { tones: [[320, 0.7, 1], [760, 0.9, 0.4]], rate: 0.5 }), -3]]),
    // the light here has a note
    kelpAirBloom: air(-35.5, r => [[glow(r, [[293.7, 0.8], [392, 0.7], [440, 1], [523.3, 0.6], [587.3, 0.6], [784, 0.35], [880, 0.2]], 0.45), 0], [drops(r, 6, [420, 1300], [0.2, 0.5]), -5], [hush(r, 480), -7]], [0.5, 2.8]),
  },
  amb_vents: {
    // the big fire, and the lungs that feed it
    ventsAirFoundry: air(-32, r => { const b = swell(r, 3.4, 0.35), w = wander(r, 6); return [[gain(hp(lp(noise(S, r, 'brown'), 340), 60), t => b(t) * (0.8 + 0.2 * w(t))), 0], [gain(bp(noise(S, r), 900, 0.6), t => b(t) ** 2), -5], [swarm(r, 3, (d, t) => add(d, burst(0.03, r, r.log(1200, 5200), 1.4, r.in(0.004, 0.015), 0.0003), t, r.in(0.1, 0.8))), -10]]; }),
    // coals banked up under ash
    ventsAirKiln: air(-33.5, r => [[fire(S, r, { f: 360, snap: 9, crack: 0.6 }), 0], [ticks(r, 1.8, 'pot', [500, 1500], { sec: 0.25, ring: 0.4 }), -6], [hush(r, 260, 'brown'), -6]], [0.3, 1.4]),
    // a chimney on the floor of the sea, and it is always angry about something
    ventsAirSmoke: air(-32, r => { const w = wander(r, 9); return [[gain(hp(lp(noise(S, r, 'brown'), 240), 42), t => 0.6 + 0.4 * w(t)), 0], [drops(r, 20, [95, 420], [0.05, 0.3]), -1], [gain(bp(noise(S, r), 2300, 0.7), swell(r, 4.1)), -10]]; }),
    // hot air going up past iron
    ventsAirLedge: air(-32.5, r => [[wind(S, r, { tones: [[170, 0.9, 1], [390, 1.1, 0.7], [880, 1.2, 0.3]], rate: 0.6 }), 0], [ticks(r, 2.2, 'plate', [850, 2200], { sec: 0.4, ms: 0.3, ring: 0.3 }), -9], [bp(strain(r, 12, 30, 'beam', 330, { ring: 0.2, soft: 7 }), 900, 0.7), -5]]),
    // every bell in the room has heard the hammer
    ventsAirBells: air(-33.5, r => [[glow(r, [123.5, 164.8, 196, 246.9, 329.6, 392, 493.9, 587.3, 659.3].flatMap((f, i) => [[f, 1 / (1 + i * 0.12)], [f * 1.004, 0.8 / (1 + i * 0.12)]]), 0.5), 0], [hush(r, 420), -7]], [0.5, 2.6]),
  },
};

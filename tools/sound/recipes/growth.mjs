// What is small and alive on the ground (docs/UNDERGROWTH.md) can be heard: when somebody goes through it, when a foot comes down on it, when it closes or
// lights up before him, when it comes up out of the silt, and when the current runs through a meadow of it.
// The names are made of the kinds in src/core/plants.js: thruFern, treadMussels, shyPlumose, wakeLampweed. src/audio/growth.js plays them, and knows
// them by these names alone. All of it is quiet: a step is -27, and this lies beside a step.
import * as D from '../dsp.mjs';
const { SR, make, add, gain, noise, bp, burst, thump, strike, modes, ring, tap, litter, bubble, bubbles, slip, bend, near, wander, loudness } = D;

const { PI, sin, exp, min, max, abs, pow, sqrt } = Math,
  val = (f, t) => (typeof f === 'function' ? f(t) : f),
  // the parts of one sound: [what, when, how loud]. Each is first made equally loud, so that the numbers are dB beside each other
  blend = (s, ...parts) => {
    const d = make(s);
    for (const [x, at, db] of parts) add(d, x, at, 0.1 * pow(10, (db - loudness(x, 0.05)) / 20));
    return d;
  },
  // it comes and it goes: fastest at k of its time
  pass = (s, k = 0.45, sharp = 1.6) => t => pow(max(0, sin((PI / 2) * (t < s * k ? t / (s * k) : (s - t) / (s * (1 - k))))), sharp),
  // a leg goes through blades. Each of them slides over it for a moment, most of them where it is fastest, and there they are loudest and brightest.
  // f: how high they sound, len: seconds each of them is heard, to: when the leg is through, at: when it is fastest (of `to`), v: how fast it is, if
  // it is no leg. flick: so many of them let go of him with a flick
  blades = (s, r, o) => {
    const d = make(s),
      to = o.to || s * 0.8,
      at = o.at || 0.4,
      v = o.v || pass(to, at, 1.3);
    for (let i = o.n; i--; ) {
      const u = r(),
        t = to * (u < at ? sqrt(u * at) : 1 - sqrt((1 - u) * (1 - at))),
        k = v(t),
        l = r.in(o.len[0], o.len[1]);
      add(d, burst(l * 1.5, r, r.log(o.f[0], o.f[1]) * (0.72 + 0.4 * k), o.q || 1.4, l, l * 0.3), t, k * r.in(0.12, 1) ** 1.4);
    }
    for (let i = o.flick || 0; i--; ) add(d, burst(0.03, r, r.log(o.f[0] * 1.2, o.f[1] * 0.8), 1.6, r.in(0.006, 0.013), 0.0012), to * r.in(0.3, 1), r.in(0.35, 0.9));
    return d;
  },
  // the same as one breath, for what is too fine to be told apart
  hush = (s, r, f, q, v, grain = 60) => {
    const w = wander(r, grain);
    return gain(bp(noise(s, r), t => val(f, t) * (0.75 + 0.35 * v(t)), q), t => v(t) * (0.45 + 0.55 * abs(w(t))));
  },
  // so many of one thing, scattered from `from` to `to`, more of them early if lean is above 1
  some = (s, r, n, o, one) => {
    const d = make(s);
    for (let i = n; i--; ) one(d, (o.from || 0) + (o.to - (o.from || 0)) * pow(r(), o.lean || 1), i);
    return d;
  },
  // broad wet leaves that slap against him and against each other
  flaps = (s, r, o) =>
    some(s, r, o.n, { from: 0.004, to: o.to || s * 0.6, lean: o.lean }, (d, t) => {
      const l = r.in(o.len[0], o.len[1]),
        f = r.log(o.f[0], o.f[1]),
        g = r.in(0.35, 1) * (o.v ? o.v(t) : 1 - (0.4 * t) / s);
      add(d, burst(l * 1.4, r, bend([0, f * 1.35], [l, f * 0.7]), 1.1, l, o.soft || 0.0025), t, g);
      add(d, burst(0.012, r, f * 3.4, 1, 0.006, 0.0004), t, g * 0.3);
    }),
  // something rubbery gives: it sticks, it slips
  rub = (s, r, rate, f, o = {}) => ring(gain(slip(s, r, { rate, loose: o.loose || 0.1, amp: pass(s, o.at || 0.4, 1), soft: o.soft || 12 }), 0.3), modes(o.of || 'wood', f, r, { ring: o.ring || 0.8, tilt: 0.5 })),
  // a tube that is shut at one end: struck, or shut with a stopper
  tube = (s, r, f, ms, len = 0.05) => ring(tap(s, ms, r, 0.5), [[f, 1, len], [f * 3.02, 0.42, len * 0.6], [f * 5.1, 0.2, len * 0.35], [f * 7.2, 0.08, len * 0.2]]),
  // a stiff thing is stroked like a comb
  comb = (s, r, o) => {
    const d = make(s);
    let t = 0.004;
    for (let i = 0; i < o.n; i++, t += (o.gap * r.wob(0.22)) / (0.6 + 0.8 * sin((PI * (i + 0.5)) / o.n)))
      add(d, strike(o.of, o.f * (1 + 0.035 * i) * r.wob(0.09), r, { sec: 0.07, ring: o.ring || 0.45, ms: 0.3, rough: 0.5 }), t, r.in(0.4, 1) * sin((PI * (i + 0.7)) / (o.n + 0.4)));
    return d;
  },
  // small hard things, one after another: `f` of them, `gap` seconds between
  clicks = (s, r, o) => {
    const d = make(s);
    let t = 0.002;
    for (let i = o.n; i--; t += r.in(o.gap[0], o.gap[1])) add(d, strike(r.of(o.of), r.log(o.f[0], o.f[1]), r, { sec: o.sec || 0.06, ring: o.ring || 0.4, ms: o.ms || 0.25, rough: 0.6 }), t, r.in(0.35, 1));
    return d;
  },
  snaps = (s, r, n, f, to, len = [0.004, 0.012]) => some(s, r, n, { to, lean: 1.2 }, (d, t) => add(d, burst(0.02, r, r.log(f[0], f[1]), 1.3, r.in(len[0], len[1]), 0.0003), t, r.in(0.2, 1) ** 1.5)),
  // a drop of light: a tone that swells and is gone. Which notes stands in the region's key
  glow = (s, f, at, t60) => {
    const d = make(s);
    for (let i = 0; i < d.length; i++) {
      const t = i / SR;
      d[i] = (sin(2 * PI * f * t) + 0.16 * sin(2 * PI * f * 2.76 * t) * exp(-t * 14) + 0.1 * sin(2 * PI * f * 2 * t)) * (1 - exp(-t / at)) * exp((-6.9 * t) / t60);
    }
    return d;
  },
  // one after another they come up: first a few, then all of them, then those that were late
  rises = t => pow(max(0, sin(PI * pow(min(1, t / 2.7), 0.62))), 1.2),
  up = { to: 2.45, lean: 0.8 }, // when, for whatever comes up
  unroll = (r, n, f, o = {}) => some(2.9, r, n, { to: 2.2, lean: 0.8 }, (d, t) => add(d, rub(0.42, r, bend([0, 30], [0.38, 130 * r.wob(0.25)]), r.log(f[0], f[1]), { soft: 13, ...o }), t, r.in(0.35, 1) * (0.3 + 0.7 * rises(t + 0.2)))),
  // for the loops: slow swells that run through a whole meadow
  swells = r => {
    const a = wander(r, 0.42),
      b = wander(r, 0.9);
    return t => pow(max(0.05, 0.5 + 0.28 * sin((2 * PI * t) / 4.5) + 0.2 * a(t) + 0.12 * b(t)), 1.4);
  },
  M = 11.4; // seconds of a loop before it is closed

export default {
  core: {
    // a blow lays them flat: all of them bow at once, and shiver for a while
    gustLeaves: { n: 4, lufs: -27, make: r => { const k = r.in(2.8, 5.2), q = r.in(0.76, 1.3), sh = r.in(5, 9), v = t => min(1, t / 0.05) * exp(-t * k) * (0.72 + 0.28 * sin(2 * PI * sh * t)); return near(blend(1.15, [blades(1.1, r, { n: 230, f: [900 * q, 5000 * q], len: [0.006, 0.022], to: 1.05, at: 0.16, v }), 0, 0], [hush(1.1, r, 1500 * q, 0.6, v, 34), 0, -2], [flaps(0.5, r, { n: r.int(4, 9), f: [420, 1300], len: [0.03, 0.06], to: 0.24 }), 0, -5]), r, 0.25, 1.6); } },
  },
  amb_shoal: {
    // sea-grass: long, wet and soft
    thruEelgrass: { n: 6, lufs: -31, make: r => { const to = r.in(0.34, 0.52), at = r.in(0.28, 0.58), k = r.in(0.82, 1.2); return blend(0.62, [blades(0.62, r, { n: r.int(80, 130), f: [1250 * k, 4900 * k], len: [0.009, 0.03], to, at, flick: r.int(3, 6) }), 0, 0], [hush(0.62, r, 2100 * k, 0.7, pass(to, at)), 0, -5], [bubbles(0.4, r, { n: r.int(2, 5), f: [700, 1900], to: 0.3 }), 0, -16]); } },
    // ten arms roll in, the last of them faster than the first
    shyFeatherstar: { n: 4, lufs: -36, make: r => { const n = r.int(8, 11), k = r.in(0.8, 1.25), arms = make(0.4); for (let i = 0; i < n; i++) add(arms, burst(0.03, r, (1500 + 260 * i) * k * r.wob(0.1), 1.8, 0.018, 0.006), 0.3 * pow(i / n, 0.72), 0.4 + (0.6 * i) / n); return near(blend(0.42, [arms, 0, 0], [thump(0.1, 260 * k, 170 * k, 0.05), 0.3, -9]), r, 0.2); } },
    // tentacles fold, and the drop at the end of each goes out
    shyAnemone: { n: 5, lufs: -36, make: (r, i) => { const w = wander(r, 42), n = [1174.7, 1760, 1396.9, 2349.3, 1568]; return blend(0.62, [some(0.5, r, r.int(4, 8), { to: 0.2 }, (d, t) => bubble(d, t, r.log(850, 2500), r.in(0.2, 0.7), 0.24)), 0, 0], [gain(bp(noise(0.22, r), 1150, 2), t => pass(0.2, 0.3)(t) * (0.4 + 0.6 * abs(w(t)))), 0, -4], [glow(0.5, n[i], 0.012, 0.36), 0.03, -14], [glow(0.5, n[(i + 2) % 5], 0.012, 0.36), 0.1, -16]); } },
    // horn coral: stiff, thin and dry
    thruSeafan: { n: 4, lufs: -33, make: r => blend(0.42, [comb(0.42, r, { n: r.int(8, 13), gap: 0.024, of: 'wood', f: r.in(900, 1500) }), 0, 0], [rub(0.26, r, bend([0, 95], [0.2, 150]), r.in(1300, 1900), { soft: 5 }), 0.01, -7], [snaps(0.3, r, 5, [2400, 6000], 0.25), 0, -8]) },
    treadSeafan: { n: 4, lufs: -30, make: r => blend(0.3, [litter(0.3, r, { kind: 'wood', f: [1200, 3600], n: r.int(6, 10), to: 0.14, lean: 1.2, each: 0.05, ring: 0.6 }), 0, 0], [snaps(0.2, r, r.int(4, 7), [2200, 5600], 0.12), 0, -2]) },
    treadScallop: { n: 5, lufs: -29, make: r => { const f = r.log(950, 1750); return blend(0.32, [strike('shell', f, r, { sec: 0.3, ring: 1.3, ms: 0.25, rough: 0.6 }), 0, 0], [burst(0.03, r, 4300, 0.9, 0.012, 0.0003), 0, -4], [strike('shell', f * r.in(1.3, 1.9), r, { sec: 0.2, ring: 0.8, ms: 0.2, rough: 0.6 }), r.in(0.025, 0.09), -4], [litter(0.26, r, { kind: 'shell', f: [2100, 6200], n: r.int(7, 12), to: 0.16, lean: 1.3, each: 0.03, ring: 0.35 }), 0.004, -5]); } },
    // the ground is new: grass comes up like a breath, feather stars unroll, shells turn over
    shoalGrows: { far: true, n: 3, lufs: -29, make: r => near(blend(2.9, [blades(2.9, r, { n: 420, f: [1100, 4800], len: [0.01, 0.034], to: 2.7, at: 0.34, v: rises }), 0, 0], [hush(2.9, r, 1900, 0.6, rises, 26), 0, -5], [some(2.9, r, r.int(28, 44), up, (d, t) => bubble(d, t, r.log(420, 2300), r.in(0.05, 0.3), 0.2)), 0, -5], [some(2.9, r, r.int(6, 10), up, (d, t) => add(d, strike('shell', r.log(1300, 3400), r, { sec: 0.12, ring: 0.8, ms: 0.25, rough: 0.6 }), t, r.in(0.2, 1))), 0, -8], [unroll(r, 7, [420, 900]), 0, -7]), r, 0.3, 2) },
    shoalMeadow: { far: true, lufs: -38, loop: 9, make: r => { const v = swells(r); return blend(M, [blades(M, r, { n: 1000, f: [900, 3600], len: [0.02, 0.07], to: M, at: 0.5, v }), 0, 0], [hush(M, r, t => 1500 + 500 * v(t), 0.55, v, 9), 0, 0]); } },
  },
  amb_parish: {
    // wrack: broad straps like wet leather, and now and then a bladder that bursts
    thruWrack: { n: 6, lufs: -30, make: r => { const l = [[flaps(0.5, r, { n: r.int(7, 12), f: [360, 1350], len: [0.03, 0.07], to: 0.34 }), 0, 0], [blades(0.46, r, { n: 46, f: [900, 3200], len: [0.01, 0.03], to: 0.42 }), 0, -5], [bubbles(0.4, r, { n: r.int(3, 8), f: [420, 1500], to: 0.3 }), 0, -13]]; if (r() < 0.5) { const t = r.in(0.03, 0.24), pop = make(0.08); bubble(pop, 0, r.in(620, 1150), 0.5, 0.35); l.push([pop, t, -4], [burst(0.02, r, 2600, 0.8, 0.007, 0.0003), t, -5]); } if (r() < 0.45) l.push([rub(0.14, r, r.in(260, 430), r.in(700, 1100), { soft: 8 }), r.in(0.02, 0.2), -10]); return blend(0.54, ...l); } },
    // threads that nobody has cut: hardly more than a breath
    thruThreads: { n: 5, lufs: -35, make: r => { const to = r.in(0.32, 0.5), at = r.in(0.3, 0.62), k = r.in(0.82, 1.15); return blend(0.56, [blades(0.56, r, { n: 120, f: [3000 * k, 7800 * k], len: [0.012, 0.034], to, at, q: 2 }), 0, 0], [hush(0.56, r, 4300 * k, 0.8, pass(to, at), 24), 0, -2]); } },
    // dead man's fingers reach for whoever goes by: skin over something that is not bone, and a knuckle
    thruFingers: { n: 5, lufs: -35, make: r => near(blend(0.8, [rub(0.6, r, bend([0, 46], [0.35, 112 * r.wob(0.15)], [0.6, 70]), r.in(330, 500), { soft: 16, at: 0.6, ring: 0.6 }), 0, 0], [gain(bp(noise(0.6, r, 'pink'), r.in(620, 980), 1.4), pass(0.6, 0.55, 2)), 0, -7], [some(0.7, r, r.int(1, 3), { from: 0.25, to: 0.55 }, (d, t) => add(d, strike('wood', r.in(620, 1050), r, { sec: 0.06, ring: 0.3, ms: 0.8, rough: 0.4 }), t, r.in(0.4, 1))), 0, -3]), r, 0.2) },
    // a crown of white feathers goes down into its stalk
    shyPlumose: { n: 5, lufs: -35, make: r => { const s = r.in(0.11, 0.21), k = r.in(0.8, 1.25), pop = make(0.16); bubble(pop, 0, r.in(330, 500), 0.5, 0.3); return near(blend(0.44, [gain(bp(noise(s, r), bend([0, 2700 * k], [s, 560 * k]), 1.6), t => pow(t / s, 1.2) * min(1, (s - t) / 0.012)), 0, 0], [pop, s, -4], [thump(0.14, 210, 120, 0.07), s, -10], [glow(0.24, r.of([659.3, 880, 987.8]), 0.02, 0.22), 0.02, -17]), r, 0.25); } },
    // mussels shut, each a little after its neighbour
    shyMussels: { n: 5, lufs: -36, make: r => near(blend(0.55, [clicks(0.55, r, { n: r.int(3, 8), of: ['shell'], f: [1450, 3300], gap: [0.018, 0.09], ms: 0.25 }), 0, 0], [some(0.5, r, r.int(1, 3), { to: 0.3 }, (d, t) => add(d, burst(0.05, r, 3600, 0.8, 0.026, 0.003), t, r.in(0.4, 1))), 0, -11]), r, 0.3) },
    treadMussels: { n: 5, lufs: -28, make: r => blend(0.36, [clicks(0.36, r, { n: r.int(3, 6), of: ['shell', 'shell', 'pot'], f: [720, 1700], gap: [0.008, 0.045], sec: 0.18, ring: 0.7, ms: 0.35 }), 0, 0], [litter(0.28, r, { kind: 'shell', f: [1800, 5600], n: r.int(10, 18), to: 0.18, lean: 1.2, each: 0.03, ring: 0.35 }), 0, -4], [burst(0.14, r, 560, 0.8, 0.07, 0.006), 0, -6]) },
    // fingers one after another, mussels shoulder to shoulder, straps that fall open
    parishGrows: { far: true, n: 3, lufs: -29, make: r => near(blend(2.9, [flaps(2.9, r, { n: r.int(32, 46), f: [340, 1300], len: [0.03, 0.08], to: 2.45, lean: 0.85, soft: 0.004, v: rises }), 0, 0], [some(2.9, r, r.int(26, 40), up, (d, t) => add(d, strike('shell', r.log(1300, 3200), r, { sec: 0.06, ring: 0.4, ms: 0.25, rough: 0.6 }), t, rises(t) * r.in(0.2, 1))), 0, -3], [unroll(r, 9, [300, 560], { soft: 16 }), 0, -3], [some(2.9, r, 10, up, (d, t) => bubble(d, t, r.in(320, 900), r.in(0.1, 0.35), 0.3)), 0, -7], [hush(2.9, r, 1500, 0.6, rises, 26), 0, -6]), r, 0.35, 2.2) },
    parishMeadow: { far: true, lufs: -39, loop: 9, make: r => { const v = swells(r); return blend(M, [hush(M, r, t => 900 + 380 * v(t), 0.6, v, 8), 0, 0], [flaps(M, r, { n: 100, f: [330, 1100], len: [0.04, 0.09], to: M - 0.1, soft: 0.012, v }), 0, -3], [blades(M, r, { n: 460, f: [2400, 6200], len: [0.02, 0.06], to: M, at: 0.5, v, q: 2 }), 0, -5]); } },
  },
  amb_kelp: {
    // ferns: a great many small leaves, dry in the light
    thruFern: { n: 6, lufs: -31, make: r => { const to = r.in(0.32, 0.48), at = r.in(0.28, 0.56), k = r.in(0.78, 1.16); return blend(0.58, [blades(0.58, r, { n: r.int(150, 230), f: [2100 * k, 7000 * k], len: [0.003, 0.011], to, at, q: 1.6, flick: r.int(4, 8) }), 0, 0], [hush(0.58, r, 3500 * k, 0.7, pass(to, at), 85), 0, -6], [flaps(0.4, r, { n: r.int(3, 5), f: [700, 1700], len: [0.02, 0.05], to: 0.3 }), 0, -5]); } },
    // young kelp: rubber, wet and broad
    thruSapling: { n: 5, lufs: -30, make: r => blend(0.56, [flaps(0.54, r, { n: r.int(6, 9), f: [430, 1500], len: [0.04, 0.09], to: 0.36 }), 0, 0], [blades(0.5, r, { n: 34, f: [1000, 3200], len: [0.012, 0.03], to: 0.42 }), 0, -5], [some(0.5, r, r.int(1, 2), { from: 0.02, to: 0.22 }, (d, t) => add(d, rub(r.in(0.12, 0.2), r, bend([0, r.in(210, 300)], [0.18, r.in(330, 480)]), r.in(800, 1250), { soft: 7, of: 'shell' }), t)), 0, -10]) },
    // spikes with the seed still in them
    thruLoosestrife: { n: 5, lufs: -32, make: r => { const to = r.in(0.3, 0.44), k = r.in(0.8, 1.2); return blend(0.54, [blades(0.54, r, { n: 80, f: [1700 * k, 5000 * k], len: [0.005, 0.016], to, at: r.in(0.3, 0.6) }), 0, 0], [litter(0.5, r, { kind: 'shell', f: [2300, 5600], n: r.int(16, 28), to: to * 1.1, lean: 1, each: 0.025, ring: 0.22 }), 0, -5]); } },
    // bladders bump his shins
    thruLampweed: { n: 5, lufs: -33, make: r => { const d = make(0.44); let t = 0.005; for (let k = r.int(2, 4); k--; t += r.in(0.05, 0.12)) { const f = r.in(330, 700); add(d, ring(tap(0.2, 1.8, r, 0.2), [[f, 1, 0.06], [f * 1.51, 0.35, 0.035], [f * 2.4, 0.18, 0.022]]), t, r.in(0.45, 1)); } return blend(0.46, [d, 0, 0], [blades(0.42, r, { n: 34, f: [1300, 4200], len: [0.008, 0.02], to: 0.36 }), 0, -5]); } },
    // they wake when somebody passes. D, A, E flat and F, as the forest sings (kelp_music.mjs)
    wakeLampweed: { n: 6, lufs: -35, make: (r, i) => { const f = [587.3, 880, 622.3, 698.5, 1174.7, 440][i]; return near(blend(1, [glow(1, f, 0.035, 0.85), 0, 0], [glow(0.8, f * [1.5, 1.335, 1.414, 1.26, 1.5, 2][i], 0.05, 0.6), 0.09, -10], [gain(bp(noise(0.3, r), f * 2, 5), pass(0.3, 0.2, 2)), 0, -13]), r, 0.25, 1.4); } },
    // cups of stone
    treadCups: { n: 5, lufs: -29, make: r => blend(0.34, [litter(0.34, r, { kind: 'pot', f: [950, 2900], n: r.int(4, 8), to: 0.14, lean: 1.2, each: 0.14, ring: 0.42 }), 0, 0], [litter(0.26, r, { kind: 'stone', f: [900, 4600], n: r.int(10, 18), to: 0.15, lean: 1.2, each: 0.04, ring: 0.8 }), 0, -3]) },
    // fronds unroll, and stalks that will be forty metres long begin
    kelpGrows: { far: true, n: 3, lufs: -28, make: r => near(blend(2.9, [blades(2.9, r, { n: 460, f: [1700, 6800], len: [0.004, 0.016], to: 2.7, at: 0.36, v: rises, q: 1.6 }), 0, 0], [hush(2.9, r, 2700, 0.6, rises, 40), 0, -5], [unroll(r, 15, [300, 980], { ring: 1.1 }), 0, -3], [some(2.9, r, 12, up, (d, t) => bubble(d, t, r.log(340, 1100), r.in(0.08, 0.3), 0.3)), 0, -8], [glow(1, 587.3, 0.05, 0.9), 0.7, -14], [glow(1, 880, 0.05, 0.9), 1.15, -15], [glow(1, 698.5, 0.05, 0.9), 1.7, -16]), r, 0.3, 2) },
    kelpMeadow: { far: true, lufs: -38, loop: 9, make: r => { const v = swells(r); return blend(M, [blades(M, r, { n: 1400, f: [1700, 6200], len: [0.006, 0.026], to: M, at: 0.5, v, q: 1.6 }), 0, 0], [hush(M, r, t => 2300 + 700 * v(t), 0.55, v, 14), 0, -2]); } },
  },
  amb_vents: {
    // white hair that lives on smoke
    thruFilaments: { n: 5, lufs: -35, make: r => { const to = r.in(0.28, 0.48), at = r.in(0.3, 0.62), k = r.in(0.78, 1.12); return blend(0.54, [blades(0.54, r, { n: 120, f: [3400 * k, 9000 * k], len: [0.002, 0.007], to, at, q: 1.8 }), 0, 0], [hush(0.54, r, 5000 * k, 0.7, pass(to, at), 70), 0, -3]); } },
    // the worm is in its tube before he has seen it
    shyTubeworms: { n: 6, lufs: -33, make: r => { const d = make(0.4), q = make(0.4); let t = 0.012; for (let k = r.int(2, 5); k--; t += r.in(0.022, 0.085)) { const g = r.in(0.4, 1); add(d, tube(0.12, r, r.in(340, 780), 1.4, 0.045), t, g); add(q, burst(0.05, r, bend([0, 4200], [0.03, 1500]), 1.2, 0.028, 0.004), t - 0.012, g); } return near(blend(0.44, [d, 0, 0], [q, 0, -5]), r, 0.18); } },
    thruTubeworms: { n: 5, lufs: -31, make: r => { const d = make(0.44), q = make(0.44); let t = 0.004; for (let k = r.int(3, 6); k--; t += r.in(0.03, 0.09)) { add(d, tube(0.2, r, r.in(280, 700), 0.6, 0.055), t, r.in(0.4, 1)); add(q, strike('shell', r.log(1500, 3200), r, { sec: 0.06, ring: 0.5, ms: 0.3, rough: 0.6 }), t, r.in(0.3, 1)); } return blend(0.44, [d, 0, 0], [q, 0, -4], [blades(0.4, r, { n: 24, f: [2200, 5200], len: [0.006, 0.016], to: 0.36 }), 0, -9]); } },
    treadTubeworms: { n: 4, lufs: -29, make: r => blend(0.36, [tube(0.3, r, r.in(230, 400), 0.7, 0.06), 0, 0], [tube(0.3, r, r.in(420, 700), 0.5, 0.05), r.in(0.02, 0.07), -2], [litter(0.3, r, { kind: 'shell', f: [1300, 4800], n: r.int(12, 20), to: 0.18, lean: 1.2, each: 0.035, ring: 0.4 }), 0, 0]) },
    // needles of sulphur
    treadSulphur: { n: 5, lufs: -29, make: r => blend(0.44, [litter(0.44, r, { kind: 'glass', f: [2300, 6800], n: r.int(9, 16), to: 0.16, lean: 1.3, each: 0.2, ring: 0.3 }), 0, 0], [snaps(0.2, r, r.int(10, 18), [2600, 7600], 0.15, [0.003, 0.007]), 0, -2], [litter(0.2, r, { kind: 'stone', f: [900, 3200], n: 9, to: 0.12, each: 0.04, ring: 0.7 }), 0, -4]) },
    // black thorns, and a coal at the end of each
    thruEmbers: { n: 5, lufs: -33, make: r => blend(0.44, [comb(0.44, r, { n: r.int(7, 12), gap: 0.028, of: 'shell', f: r.in(1500, 2700), ring: 0.35 }), 0, 0], [snaps(0.42, r, r.int(4, 8), [1800, 6200], 0.36), 0, -3], [gain(bp(noise(0.4, r), 3300, 0.6), pass(0.38, 0.5, 2)), 0, -12]) },
    treadEmbers: { n: 4, lufs: -30, make: r => blend(0.44, [litter(0.44, r, { kind: 'shell', f: [1500, 5200], n: r.int(12, 20), to: 0.15, lean: 1.2, each: 0.03, ring: 0.3 }), 0, 0], [burst(0.42, r, bend([0, 5200], [0.4, 2600]), 0.6, 0.34, 0.01), 0.02, -8]) },
    // a breath goes into the coals
    wakeEmbers: { n: 5, lufs: -36, make: r => { const w = wander(r, 17), k = r.in(0.8, 1.3); return blend(0.8, [gain(bp(noise(0.75, r), bend([0, 480 * k], [0.3, 1150 * k], [0.75, 600 * k]), 0.8), t => pass(0.7, 0.35, 1.5)(t) * (0.55 + 0.45 * w(t))), 0, 0], [snaps(0.7, r, r.int(3, 7), [1500, 5600], 0.6), 0.05, -5]); } },
    // crystals tick as they shoot up, and every worm looks out
    ventsGrows: { far: true, n: 3, lufs: -29, make: r => near(blend(2.9, [some(2.9, r, r.int(44, 64), up, (d, t) => add(d, strike(r() < 0.6 ? 'glass' : 'stone', r.log(1500, 5600), r, { sec: 0.14, ring: 0.16, ms: 0.25, rough: 0.5 }), t, rises(t) * r.in(0.2, 1) ** 1.3)), 0, 0], [some(2.9, r, 13, up, (d, t) => add(d, tube(0.2, r, r.in(260, 620), 1.8, 0.06), t, rises(t) * r.in(0.3, 1))), 0, -3], [unroll(r, 8, [600, 1300], { soft: 6, of: 'stone' }), 0, -5], [hush(2.9, r, 3600, 0.6, rises, 60), 0, -6]), r, 0.35, 2) },
    ventsMeadow: { far: true, lufs: -40, loop: 9, make: r => { const v = swells(r); return blend(M, [blades(M, r, { n: 1000, f: [3000, 7600], len: [0.004, 0.014], to: M, at: 0.5, v, q: 1.8 }), 0, 0], [hush(M, r, t => 3200 + 900 * v(t), 0.55, v, 16), 0, -2], [some(M, r, 26, { to: M - 0.2 }, (d, t) => add(d, tube(0.16, r, r.in(300, 620), 1.8, 0.05), t, r.in(0.2, 1))), 0, -9]); } },
  },
};

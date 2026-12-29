// The Gleaner, apart from its gasps and its glass (those are in voices.mjs): the net it throws, with leads all round it, the purse line that draws it shut, and
// what everybody in it hums while it holds you. It has no throat of its own. It has theirs.
import * as D from '../dsp.mjs';
import * as K from '../kit.mjs';
const { make, mix, norm, gain, noise, bp, hp, lp, burst, thump, strike, ring, modes, litter, bubbles, whoosh, slip, line, bend, near } = D,
  { sweep, hump, cloth, sing, score, up } = K,
  { sin, abs, PI, pow, exp, min, max } = Math;

// the older kit has a generator of its own
const say = (k, f) => (r, i) => {
  K.seed('gleaners ' + r());
  return near(f(r, i), r, k, 1.2);
};
const N = x => norm(x, 1),
  // hemp that gives, one fibre after another: from a to b slips a second
  hemp = (d, a, b, e = hump(0.5, d)) => N(K.rope(d, sweep(a, b, d), e)),
  // a rope as thick as an arm that takes the weight of six people
  groan = (r, s, a, b, env, size = 1) => N(ring(slip(s, r, { rate: bend([0, a], [s, b]), amp: env, loose: 0.3, soft: 26 }), [...modes('wood', 170 / size, r, { ring: 1.1, tilt: 0.35 }), ...modes('wood', 430 / size, r, { ring: 0.7, tilt: 0.5 })])),
  // lead is not iron: it says tock, and that is all it says
  lead = (r, k = 1) => N(mix(0.09, [strike('stone', 980 * k * r.wob(0.12), r, { sec: 0.08, ring: 0.28, ms: 0.7, tilt: 0.7 }), 0, 1], [thump(0.07, 330 * k, 170 * k, 0.03), 0, 0.7])),
  // n of them, thrown down or knocking together, by how thick they come
  leads = (r, s, n, when, k = 1) => {
    const d = make(s + 0.1);
    for (let i = 0; i < n; i++) D.add(d, lead(r, k), when(r()) * s, r.in(0.25, 1));
    return N(d);
  },
  // wet mesh, dragged through hands and over itself: every knot of it is a small slap
  mesh = (r, s, n, env) => {
    const d = make(s + 0.05);
    for (let i = 0; i < n; i++) {
      const t = (i + r()) / n;
      D.add(d, burst(0.04, r, r.in(700, 1900), 0.9, 0.014, 0.0012, 'pink'), t * s, env(t) * r.in(0.4, 1));
    }
    return N(mix(s, [N(d), 0, 1], [N(cloth(s, t => env(t / s), 1)), 0, 0.8]));
  },
  // shh
  hush = (r, s, f = 2700) => N(gain(bp(noise(s, r), bend([0, f], [s, f * 0.72]), 1.3), t => pow(sin(PI * min(1, t / s)), 1.5) * (1 - (0.4 * t) / s))),
  // everybody in there, with their mouths shut. Each comes in when he wakes to it, and no two of them quite agree
  hum = (r, notes, bpm, o = {}) => {
    const d = make(o.s || 3.2);
    for (const [step, v, size, late] of o.who || [[0, 0.8, 1, 0], [0.14, 0.6, 0.92, 0.03], [-12, 1, 1.16, 0.05], [-12.12, 0.7, 1.22, 0.09], [-5, 0.45, 1.1, 0.07], [12, 0.24, 0.72, 0.12]])
      D.add(d, N(sing(up(score(notes, bpm, 0.06 + late), step + r.in(-0.06, 0.06)), { type: step > -6 ? 0 : 2, effort: 0.16, breath: o.breath || 0.7, vib: 0.1, glide: 0.18, size }, 0.3)), 0, v * 0.5);
    return N(lp(d, o.cut || 1500));
  };

export default {
  foe_gleaner: {
    // the net comes up out of the folds of the big one, and the leads swing in to one another
    gleanerNetWind: {
      n: 3,
      lufs: -18,
      make: say(0.12, (r, i) => {
        const s = [0.92, 0.8, 1.02][i];
        return mix(
          s + 0.1,
          [mesh(r, s, [26, 22, 30][i], t => 0.25 + 0.75 * pow(t, 1.3)), 0, 0.9],
          [groan(r, s * 0.9, [16, 22, 13][i], [70, 92, 58][i], line([0, 0], [s * 0.75, 1], [s * 0.9, 0])), 0.02, 0.85],
          [hemp(s, 34, 210, t => pow(t / s, 1.6)), 0, 0.45],
          [leads(r, s, [15, 12, 18][i], u => 0.25 + 0.72 * pow(u, 0.6)), 0, 0.5],
          [N(bubbles(s, r, { n: 12, f: [500, 1900], from: 0.1, to: s * 0.7 })), 0, 0.09],
        );
      }),
    },
    // let go of, turning: it opens because it turns, and it can be heard to turn
    gleanerNetSwing: {
      n: 3,
      lufs: -16,
      make: say(0.12, (r, i) => {
        const s = [0.74, 0.66, 0.8][i],
          w = [9.5, 11, 8.6][i],
          at = 0.52,
          // it is open when it goes over you
          open = t => pow(sin((PI / 2) * (t < at * s ? t / (at * s) : (s - t) / (s - at * s))), 1.5);
        return mix(
          s,
          [N(gain(bp(noise(s, r, 'pink'), t => 420 + 900 * open(t), 0.8), t => open(t) * (0.45 + 0.55 * pow(abs(sin(PI * w * t * (1 - 0.35 * t))), 1.4)))), 0, 1],
          [N(whoosh(s, r, { f: [190, [1050, 1200, 950][i]], at, q: 1, sharp: 1.7, low: 0.55, edge: 0.4 })), 0, 0.75],
          [N(gain(bp(noise(s, r), t => 2300 + 900 * sin(2 * PI * w * t), 2.4), t => open(t) * 0.8)), 0, 0.22],
          // the line going out after it
          [N(hp(ring(slip(s, r, { rate: bend([0, 190], [s * 0.7, 120], [s, 40]), amp: line([0, 0.9], [s * 0.7, 0.6], [s, 0]), loose: 0.25, soft: 9 }), modes('wood', 560, r, { ring: 0.5, tilt: 0.25 })), 300)), 0.02, 0.34],
          [leads(r, s, 7, u => 0.05 + 0.5 * u, 1.2), 0, 0.16],
        );
      }),
    },
    // the leads come down one after another all round, and the rest of it in the middle of them
    gleanerNetLand: {
      n: 4,
      lufs: -17,
      make: say(0.16, (r, i) => {
        const s = 0.62;
        return mix(
          s,
          [leads(r, 0.3, [22, 18, 26, 20][i], u => 0.02 + 0.98 * pow(u, 2.1), [1, 1.1, 0.92, 1.05][i]), 0, 1],
          [N(mix(0.3, [thump(0.26, 150, 74, 0.09), 0, 1], [N(burst(0.18, r, 780, 0.6, 0.05, 0.002, 'pink')), 0, 1])), 0.03, 0.75],
          [mesh(r, 0.36, 16, t => pow(1 - t, 1.4)), 0.03, 0.75],
          [hemp(0.3, 200, 40, t => exp(-t * 9)), 0.05, 0.2],
          [N(bubbles(0.4, r, { n: 8, f: [700, 2600], from: 0.05, to: 0.3 })), 0.06, 0.08],
        );
      }),
    },
    // the purse line runs through its rings, and then there is no more of it to run
    gleanerPull: {
      n: 3,
      lufs: -14,
      make: say(0.14, (r, i) => {
        const t0 = [0.46, 0.4, 0.52][i],
          s = t0 + 0.5,
          rings = make(s);
        for (let t = 0.03, k = 0; t < t0; t += (0.075 - (0.05 * t) / t0) * r.wob(0.2), k++) D.add(rings, strike('plate', 1500 * r.wob(0.16), r, { sec: 0.12, ring: 0.16, ms: 0.3, tilt: 0.4 }), t, 0.35 + (0.65 * t) / t0);
        return mix(
          s,
          [N(hp(ring(slip(t0 + 0.03, r, { rate: bend([0, 60], [t0, 320]), amp: line([0, 0.1], [t0 * 0.9, 1], [t0 + 0.03, 0]), loose: 0.2, soft: 8 }), modes('wood', 620, r, { ring: 0.5, tilt: 0.25 })), 260)), 0, 0.7],
          [N(rings), 0, 0.3],
          [N(whoosh(t0 + 0.08, r, { f: [240, 1300], at: 0.86, q: 0.9, sharp: 1.8, low: 0.5 })), 0, 0.7],
          [N(mix(0.4, [thump(0.4, 122, 52, 0.14), 0, 1], [N(burst(0.2, r, 900, 0.55, 0.05, 0.001, 'pink')), 0, 0.9], [N(burst(0.08, r, 2400, 0.6, 0.02, 0.0006)), 0, 0.45])), t0, 1.5],
          [groan(r, 0.42, 120, 24, line([0, 1], [0.42, 0])), t0 + 0.01, 0.5],
          [mesh(r, 0.3, 14, t => pow(1 - t, 1.5)), t0, 0.5],
        );
      }),
    },
    // it means well. The tune is two notes, and then one more, as it is everywhere. It rocks you on every one of them
    gleanerHush: {
      n: 2,
      lufs: -17,
      make: say(0.08, (r, i) => {
        const s = 3.1,
          rocks = make(s);
        [0.42, 0.92, 1.42, 1.92].forEach((t, k) => D.add(rocks, groan(r, 0.42, k & 1 ? 26 : 38, k & 1 ? 44 : 24, line([0, 0], [0.16, 1], [0.42, 0]), 0.9), t, 0.8));
        return mix(
          s,
          [hum(r, ['mp e4/1=m c#4/1=m e4/1=m c#4/1=m a3/1.7=m', 'mp c#4/1=m e4/1=m c#4/1=m b3/1=m a3/1.7=m'][i], 120, { s }), 0, 1],
          [N(rocks), 0, 0.26],
          [hush(r, 0.4), [0.5, 0.42][i], 0.16],
          [hush(r, 0.46, 2400), [1.48, 1.4][i], 0.2],
          [N(bubbles(s, r, { n: 16, f: [400, 1300], from: 0.2, to: 2.7 })), 0, 0.05],
        );
      }),
    },
    // shut for the night. They breathe, and now and then one of them has the tune
    gleanerHum: {
      n: 3,
      lufs: -31,
      make: say(0.1, (r, i) => {
        const s = 3.4;
        return mix(
          s,
          [hum(r, ['pp a3/1.4=m c#4/1.4=m a3/2=m', 'pp e3/3=m c#3/2=m', 'pp c#4/1=m a3/3=m'][i], 96, { s, cut: 900, breath: 0.95, who: [[0, 0.7, 1, 0], [-12, 1, 1.18, 0.1], [0.1, 0.35, 0.8, 0.2]] }), 0.1, 0.8],
          ...[0.1, 1.75].map((t, k) => [N(gain(bp(noise(1.3, r, 'pink'), bend([0, k ? 620 : 480], [1.3, k ? 420 : 760]), 1.2), u => pow(sin((PI * u) / 1.3), 2))), t, 0.4]),
          [groan(r, 1.6, 7, 15, line([0, 0], [1.1, 1], [1.6, 0]), 1.1), 0.5, 0.4],
          [N(litter(s, r, { kind: 'glass', f: [1900, 4200], n: 4, from: 0.3, to: 3, each: 0.2, ring: 0.3, lean: 1 })), 0, 0.05],
        );
      }),
    },
  },
};
void max;
void hp;

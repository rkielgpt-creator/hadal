// What stands on the horizon (docs/SKYLINE.md), heard over a mile of water: nothing sharp is left of it, and the water goes on sounding for a while after it.
// Where each stands and how often it is heard is in src/audio/score.js (`at` in PLACES.events); src/audio/horizon.js plays them.
import * as D from '../dsp.mjs';
const { SR, make, add, gain, noise, bp, lp, hp, burst, thump, strike, modes, ring, litter, bubbles, slip, fire, line, bend, wander, blend, norm } = D;

const { PI, sin, exp, pow, min, max, round } = Math,
  TAU = 2 * PI,
  // f: what the water leaves of it, Hz · t60: how long the distance answers · wet: how much of it is only that answer
  vast = (x, r, { f = 1400, t60 = 4.5, wet = 0.9 } = {}) => {
    const dry = lp(lp(x, f, 0.6), f * 1.3, 0.5),
      d = [0.0611, 0.0739, 0.0887, 0.1013, 0.1129, 0.1307, 0.1493, 0.1631].map(s => round(s * r.wob(0.06) * SR)),
      L = d.map(n => new Float32Array(n)),
      G = d.map(n => pow(10, (-3 * n) / (t60 * SR))),
      P = d.map(() => 0),
      S = d.map(() => 0),
      k = 1 - exp((-TAU * f * 0.8) / SR),
      out = new Float32Array(x.length);
    // it does not come in one piece: two rooms that let everything through, only later
    let y = dry;
    for (const s of [0.0231, 0.0413]) {
      const n = round(s * r.wob(0.1) * SR),
        q = new Float32Array(n),
        z = new Float32Array(y.length);
      for (let i = 0, p = 0; i < y.length; i++, p = p + 1 < n ? p + 1 : 0) {
        const v = q[p];
        z[i] = v - 0.62 * y[i];
        q[p] = y[i] + 0.62 * z[i];
      }
      y = z;
    }
    for (let i = 0; i < out.length; i++) {
      let m = 0;
      for (let j = 0; j < 8; j++) m += L[j][P[j]];
      m *= 0.25;
      let o = 0;
      for (let j = 0; j < 8; j++) {
        const v = L[j][P[j]];
        S[j] += (v * G[j] - m * G[j] + y[i] * 0.35 - S[j]) * k;
        L[j][P[j]] = S[j];
        if (++P[j] >= d[j]) P[j] = 0;
        o += j & 1 ? -v : v;
      }
      out[i] = o;
    }
    return add(gain(norm(dry), 1 - 0.5 * wet), norm(out), 0, wet);
  },
  // a tone with overtones, laid under an envelope. h: how loud each is
  tone = (s, f, env, h = [1]) => {
    const x = make(s);
    let p = 0;
    for (let i = 0; i < x.length; i++) {
      const t = i / SR;
      p += (TAU * (typeof f === 'function' ? f(t) : f)) / SR;
      let v = 0;
      for (let k = 0; k < h.length; k++) v += h[k] * sin(p * (k + 1));
      x[i] = v * env(t);
    }
    return x;
  },
  // the hum below its note would be most of it, and nobody hears that from here, on a phone least of all
  bell = (s, f, r, o = {}) => hp(strike('bell', f, r, { sec: s, ring: o.ring || 1.3, ms: o.ms || 1.2, tilt: o.tilt === undefined ? 0.35 : o.tilt }), f * (o.hum || 1.05), 0.8),
  // one breath of the swell: it comes, and it goes
  swell = (s, k = 0.5, sharp = 1.5) => t => pow(max(0, sin((PI / 2) * (t < s * k ? t / (s * k) : (s - t) / (s * (1 - k))))), sharp),
  timber = (s, r, rate, f, o = {}) => ring(gain(slip(s, r, { rate, loose: 0.16, soft: 12, amp: swell(s, o.k || 0.4, 1) }), 0.3), modes('wood', f, r, { ring: o.ring || 3, tilt: 0.35 })),
  // a hull: hollow, and as large as a house
  hull = (r, f, o = {}) => blend(1.8, [strike('wood', f, r, { sec: 1.8, ring: 7, ms: 2.6, tilt: 0.3 }), 0, 0], [thump(0.9, f * 1.25, f * 0.7, 0.5, 0.05), 0, -4], [litter(0.9, r, { kind: 'wood', f: [160, 700], n: o.n || 4, to: 0.5, lean: 1.4, each: 0.2, ring: 2 }), 0.05, -13]),
  // a pipe that is blown, or a rib that the current blows across
  pipe = (s, f, r, env, o = {}) => {
    const w = wander(r, 1.3),
      F = t => f * (1 + (o.drift || 0.004) * w(t));
    return add(gain(bp(noise(s, r), F, o.q || 45), t => env(t) * 6), tone(s, F, t => env(t) * (o.pure === undefined ? 0.4 : o.pure), o.h || [1, 0.55, 0.3, 0.12]));
  };

// ───── the light at the edge of the forest warns whoever is still at sea. Compressed air, through a slit
const horn = (s, f, r) => {
    const w = wander(r, 7),
      F = t => f * (0.9 + 0.1 * min(1, t / 0.18)) * (t < s - 0.4 ? 1 : 1 - 0.3 * pow(max(0, t - s + 0.4) / 0.4, 0.7)) * (1 + 0.006 * w(t)),
      env = t => min(1, t / 0.16) * min(1, max(0, (s - t) / 0.06)) * (1 + 0.12 * w(t * 1.7)) * (t < s - 0.4 ? 1 : 1.25),
      h = [];
    for (let k = 1; k * f < 2300; k++) h.push((1 / k) * (1 + 2.2 * exp(-(((k * f - 330) / 130) ** 2)) + 1.5 * exp(-(((k * f - 760) / 210) ** 2))));
    return blend(s + 0.1, [tone(s, F, env, h), 0, 0], [gain(bp(noise(s, r), 900, 0.6), env), 0, -20]);
  },
  // ───── steam, through three pipes at once. It has to clear its throat first
  whistle = (s, r, o = {}) => {
    const w = wander(r, 9),
      on = o.on || 0.11,
      env = t => min(1, t / 0.05) * min(1, max(0, (s - t) / 0.12)) * (o.wet ? 1 - 0.85 * exp(-pow(t / o.wet, 3)) * (0.5 + 0.5 * sin(t * 105 + 4 * w(t))) : 1);
    return blend(
      s + 0.05,
      ...[329.6, 392, 493.9].map((f, i) => {
        const F = t => f * (1 - 0.16 * exp(-t / (on * (1 + 0.3 * i)))) * (t > s - 0.14 ? 1 - 0.5 * (t - s + 0.14) : 1) * (1 + 0.003 * w(t + i));
        return [add(tone(s, F, env, [1, 0.35, 0.22, 0.08]), gain(bp(noise(s, r), F, 9), t => env(t) * 1.6)), 0, -i];
      }),
      [gain(bp(noise(s, r), 2100, 0.5), t => env(t) * (0.35 + 0.65 * exp(-t / 0.09))), 0, -7],
    );
  },
  // ───── a hammer as heavy as a house: steam lifts it, and it is let go
  ram = (r, f, o = {}) => blend(2, [gain(bp(noise(0.5, r), bend([0, 900], [0.4, 2300]), 0.7), swell(0.5, 0.75, 1.4)), 0, -9], [thump(0.9, 96, 40, 0.55, 0.035), 0.5, 0], [strike('beam', f, r, { sec: 1.4, ring: 0.7, ms: 1.1, tilt: 0.25 }), 0.5, o.rings || -2], [burst(0.5, r, 700, 0.5, 0.3, 0.004), 0.5, -9]),
  // many strokes: [when, how loud]
  row = (s, make1, l) => {
    const d = make(s);
    l.forEach(([t, g], i) => add(d, norm(make1(i)), t, g));
    return d;
  },
  // ───── the organ in the house of God: principals, and never quite enough wind
  organ = (s, notes, r, env) => {
    const w = wander(r, 2.2),
      d = make(s);
    for (const [f, g, from = 0, to = s] of notes) {
      const e = t => env(t) * min(1, max(0, (t - from) / 0.12)) * min(1, max(0, (to - t) / 0.2)),
        k = r.wob(0.003);
      add(d, tone(s, t => f * k * (1 + 0.004 * w(t)), e, [1, 0.55, 0.3, 0.2, 0.1, 0.07]), 0, g);
      add(d, tone(s, t => f * 1.004 * (1 + 0.004 * w(t + 3)), e, [0.6, 0.2, 0.1]), 0, g);
      add(d, gain(bp(noise(s, r), f * 2, 6), t => e(t) * 0.5), 0, g);
    }
    return d;
  },
  // ───── a wave against something that does not move: it gathers, it breaks, it runs back over the stones
  wave = (s, at, r, o = {}) => {
    const w = wander(r, 8);
    return blend(
      s,
      [gain(lp(noise(at + 0.3, r, 'brown'), t => 110 + 330 * pow(min(1, t / at), 3)), t => pow(min(1, t / at), 2.2) * min(1, max(0, (at + 0.3 - t) / 0.3))), 0, -2],
      [gain(bp(noise(s - at, r, 'pink'), bend([0, 620], [0.5, 950], [s - at, 420]), 0.5), t => min(1, t / 0.07) * exp(-t * (o.k || 1.1)) * (1 + 0.3 * w(t))), at - 0.05, 0],
      [thump(1.6, 74, 36, o.boom || 0.8, 0.1), at, -3],
      [gain(litter(s - at - 0.6, r, { kind: 'stone', f: [300, 1500], n: 60, to: s - at - 0.8, lean: 1, each: 0.05, ring: 1 }), swell(s - at - 0.6, 0.35)), at + 0.55, -12],
    );
  };

export default {
  moments: {
    // ───── anywhere. The bells that hold up the sea hang in frames all round, and the swell moves one after another
    farBell: {
      n: 5,
      lufs: -28,
      make: (r, i) => {
        const f = 246.9;
        return vast(
          [
            () => blend(7.5, [bell(6, f, r), 0, 0]),
            // the clapper comes back and touches it once more
            () => blend(7.5, [bell(6, f, r, { ms: 0.9 }), 0, -2], [bell(6, f, r, { ms: 2.2, tilt: 0.6 }), 0.37, 0]),
            // it only leans on the rim, and drags along it
            () => blend(7.5, [ring(gain(slip(1.3, r, { rate: bend([0, 20], [0.9, 62], [1.3, 30]), loose: 0.3, soft: 10, amp: swell(1.3, 0.6) }), 0.3), modes('bell', f, r, { ring: 1.2, tilt: 0.3 })), 0, 0], [bell(6, f, r, { ms: 2 }), 1.2, -1]),
            // the whole frame leans with it
            () => blend(8, [bell(6.5, f, r, { ms: 1.8, tilt: 0.5 }), 0, 0], [timber(1.9, r, bend([0, 14], [0.8, 26], [1.9, 11]), 120), 0.5, -9], [litter(1.2, r, { kind: 'beam', f: [500, 1300], n: 5, to: 0.9, lean: 1, each: 0.3, ring: 0.3 }), 0.7, -17]),
            // weed has grown into it
            () => blend(5.5, [bell(1.6, f, r, { ring: 0.28, ms: 2.4, tilt: 0.6 }), 0, 0], [thump(0.6, 150, 90, 0.3), 0, -8], [gain(bubbles(1.8, r, { n: 24, f: [300, 1100], to: 1.5 }), swell(1.8, 0.3)), 0.2, -16]),
          ][i](),
          r,
          { f: 1500, t60: 4.2, wet: 0.6 },
        );
      },
    },
    // wrecks: what is left of their rigging, against what is left of their masts
    farRigging: {
      n: 5,
      lufs: -31,
      make: (r, i) => {
        const mast = r.in(330, 460),
          tick = (g = 1, k = 1) => blend(0.6, [strike('beam', 1250 * k, r, { sec: 0.5, ring: 0.17, ms: 0.6, tilt: 0.3 }), 0, 0], [strike('wood', mast * k, r, { sec: 0.4, ring: 2.4, ms: 1.6 }), 0, 1 - 3 * (1 - g)]),
          s = 5,
          l = [];
        let t = 0.05;
        if (i === 0) for (let k = 0; k < 9; k++, t += 0.24 * pow(1.13, k) * r.wob(0.1)) l.push([t, pow(0.88, k) * r.in(0.7, 1), 1]);
        // two masts, and they do not agree
        if (i === 1) for (const [p, k, a] of [[0.62, 1, 0], [0.71, 0.78, 0.2]]) for (let q = a; q < 3.6; q += p * r.wob(0.05)) l.push([q, r.in(0.5, 1), k]);
        // a gust goes through it, and leaves one behind
        if (i === 2) { for (let k = 0; k < 13; k++, t += r.in(0.05, 0.13)) l.push([t, sin((PI * (k + 1)) / 14) * r.in(0.5, 1), r.of([1, 1.32, 0.8])]); l.push([t + 0.9, 0.8, 1]); }
        if (i === 3) for (const q of [0, 0.19, 1.35, 1.52, 2.9]) l.push([q + 0.05, r.in(0.6, 1), 0.62]);
        if (i === 4) for (let k = 0; k < 6; k++) l.push([0.1 + k * 0.52 * r.wob(0.04), k % 2 ? 0.5 : 1, k % 2 ? 1.18 : 1]);
        const d = make(s + 1.5);
        for (const [q, g, k] of l) add(d, norm(tick(g, k)), q, g);
        return vast(blend(s + 1.5, [d, 0, 0], ...(i === 3 ? [[timber(1.2, r, bend([0, 30], [0.6, 48], [1.2, 22]), 260), 0.3, -4], [timber(1.4, r, bend([0, 26], [0.7, 40], [1.4, 18]), 230), 1.7, -6]] : [])), r, { f: 2300, t60: 2.6, wet: 0.45 });
      },
    },
  },
  amb_shoal: {
    // the big bell of the Sounding Stair, on its chain. d, as everything is tuned here
    shoalStair: {
      n: 4,
      lufs: -27,
      make: (r, i) => {
        const f = 146.8,
          b = (o = {}) => blend(8.5, [bell(8.5, f, r, { ring: 1.9, ms: 1.7, tilt: 0.3, hum: 0.7, ...o }), 0, 0], [thump(0.8, 92, 60, 0.4, 0.05), 0, -9]);
        return vast(
          [
            () => blend(11, [b(), 0, 0]),
            // it swings, and has less in it when it comes back
            () => blend(12, [b(), 0, 0], [b({ ms: 2.8, tilt: 0.55 }), 3.1, -5]),
            // its chain takes the weight again
            () => blend(11, [b({ ms: 1.4 }), 0, 0], [litter(2.4, r, { kind: 'beam', f: [340, 1100], n: 17, to: 2, lean: 1.1, each: 0.3, ring: 0.3 }), 0.6, -13], [timber(2, r, bend([0, 12], [1, 22], [2, 9]), 88), 0.5, -12]),
            // hardly touched
            () => blend(10, [bell(9, f, r, { ring: 2, ms: 3.8, tilt: 0.7 }), 0, 0]),
          ][i](),
          r,
          { f: 1200, t60: 6, wet: 0.65 },
        );
      },
    },
    // the current goes through the ribs of the leviathan, one after another, and each has its note
    shoalBones: {
      n: 3,
      lufs: -30,
      make: (r, i) => {
        const s = 8.5,
          l = [[[146.8, 0], [220, 1.1], [349.2, 2.3], [293.7, 3.4]], [[196, 0], [130.8, 0.8], [293.7, 2], [174.6, 3.2]], [[261.6, 0], [220, 0.9], [164.8, 1.9], [110, 2.8]]][i],
          d = make(s);
        l.forEach(([f, t], k) => add(d, pipe(4.2, f, r, swell(4.2, 0.45), { q: 38, drift: 0.02 }), t * r.wob(0.1), 1 - 0.16 * k));
        return vast(blend(s, [d, 0, 0], [gain(lp(noise(s, r, 'brown'), 190), swell(s, 0.5)), 0, -8]), r, { f: 1300, t60: 5, wet: 0.7 });
      },
    },
    // the sea against the cliff above the old harbour
    shoalSurf: {
      n: 3,
      lufs: -29,
      make: (r, i) =>
        vast(
          [
            () => wave(8, 2.4, r),
            // a small one goes before it
            () => blend(9.5, [wave(4.4, 1.3, r, { k: 1.8, boom: 0.4 }), 0, -6], [wave(6.6, 2, r), 2.7, 0]),
            // into a hole in the rock: it is shut in there, and lets go of its air
            () => blend(9, [wave(8.5, 2.1, r, { k: 0.9, boom: 1.3 }), 0, 0], [thump(2, 58, 31, 1.4, 0.2), 2.15, -1], [gain(bubbles(3.4, r, { n: 90, f: [170, 700], lean: 0.8 }), swell(3.4, 0.25)), 2.9, -8]),
          ][i](),
          r,
          { f: 1100, t60: 3.2, wet: 0.5 },
        ),
    },
  },
  amb_parish: {
    // the two bells between the yards of the cathedral. Nobody rings them: the swell does, and it cannot count
    parishPeal: {
      n: 3,
      lufs: -28,
      make: (r, i) => {
        const hi = 196,
          lo = 164.8,
          d = make(12),
          put = (f, t, g, o = {}) => add(d, bell(min(5.5, 12 - t), f, r, { ring: 1.1, ms: 1.4, tilt: 0.4, ...o }), t, g);
        if (i === 0) for (let k = 0, t = 0; k < 7; k++, t += 0.88 * r.wob(0.09)) put(k % 2 ? lo : hi, t, r.in(0.6, 1) * (k > 4 ? 0.7 : 1));
        // the clapper of the high one catches on something
        if (i === 1) for (const [f, t, g, o] of [[lo, 0, 1], [hi, 0.95, 0.8], [lo, 1.9, 0.9], [hi, 2.8, 0.8, { ring: 0.12, ms: 2.6 }], [lo, 3.95, 0.8], [hi, 4.7, 0.9], [lo, 6.3, 0.5]]) put(f, t * r.wob(0.02), g, o);
        // each goes at its own pace, and they drift apart
        if (i === 2) for (const [f, p, n] of [[hi, 1.02, 6], [lo, 1.21, 5]]) for (let k = 0; k < n; k++) put(f, 0.02 + k * p, (1 - 0.1 * k) * r.in(0.75, 1));
        return vast(d, r, { f: 1500, t60: 5, wet: 0.6 });
      },
    },
    // …and its organ, through the open door. Somebody sits at it, or the wind has found the keys
    parishHymn: {
      n: 3,
      lufs: -30,
      make: (r, i) => {
        const s = 9,
          e = swell(s, 0.4, 0.8),
          door = [bend([0, 420], [3.4, 1250], [6, 700], [9, 380]), bend([0, 900], [2.6, 480], [6.5, 1300], [9, 400]), bend([0, 350], [5, 1150], [9, 420])][i],
          chord = [
            [[82.4, 1, 0, 9], [123.5, 0.8, 0, 4.2], [196, 0.8, 0, 9], [246.9, 0.6, 0, 4.2], [329.6, 0.5, 0, 9], [130.8, 0.8, 4.2, 9], [261.6, 0.6, 4.2, 9]],
            // one key too many, and it is let go of
            [[82.4, 1, 0, 9], [164.8, 0.8, 0, 9], [246.9, 0.8, 0.9, 9], [277.2, 0.55, 2.6, 4.3], [293.7, 0.6, 4.6, 9]],
            // a step down, and another
            [[246.9, 0.7, 0, 9], [196, 0.7, 0.5, 9], [164.8, 0.9, 0, 2.3], [146.8, 0.9, 2.3, 4.4], [130.8, 0.9, 4.4, 6.4], [123.5, 1, 6.4, 9]],
          ][i];
        return vast(lp(organ(s, chord, r, e), door, 0.6), r, { f: 1300, t60: 5.5, wet: 0.65 });
      },
    },
    // the fleet that never came home still lies at its moorings
    parishFleet: {
      n: 3,
      lufs: -29,
      make: (r, i) =>
        vast(
          [
            () => blend(6.5, [hull(r, 74), 0, 0], [hull(r, 74), 1.7, -5], [hull(r, 61), 2.02, -2], [timber(2.2, r, bend([0, 16], [1, 34], [2.2, 12]), 135), 2.5, -7]),
            // side against side, for a long time, and then they part
            () => blend(7, [timber(3.6, r, bend([0, 9], [1.6, 24], [2.6, 15], [3.6, 31]), 96, { k: 0.7 }), 0, 0], [hull(r, 66), 3.6, 0], [bubbles(2, r, { n: 34, f: [200, 900], lean: 1.3 }), 3.8, -14]),
            // one pushes the next
            () => blend(7, ...[0, 0.62, 1.37, 2.4].map((t, k) => [hull(r, 88 - 10 * k), t * r.wob(0.03), -4 + (k === 2 ? 4 : k)]), [timber(1.8, r, bend([0, 20], [0.9, 12], [1.8, 24]), 110), 2.9, -8]),
          ][i](),
          r,
          { f: 1100, t60: 3.4, wet: 0.5 },
        ),
    },
  },
  amb_kelp: {
    kelpHorn: {
      n: 3,
      lufs: -28,
      make: (r, i) =>
        vast(
          [
            () => blend(8, [horn(3.1, 110, r), 0, 0]),
            () => blend(8, [horn(1.8, 110, r), 0, 0], [horn(0.75, 110, r), 2.5, -1]),
            // the other sister answers, from further off
            () => blend(9.5, [horn(2.4, 110, r), 0, 0], [lp(horn(1.9, 146.8, r), 700, 0.6), 3.3, -5]),
          ][i](),
          r,
          { f: 1200, t60: 4.6, wet: 0.6 },
        ),
    },
    // Their lamp runs over to the other light, which takes 2.6 seconds, and is heard on its line all the way (src/audio/horizon.js)
    kelpLine: {
      n: 5,
      lufs: -32,
      make: (r, i) => {
        const s = 2.6,
          v = t => pow(max(0, sin((PI * min(t, s)) / s)), 1.3),
          w = wander(r, 13),
          runs = ring(gain(slip(s, r, { rate: t => 30 + 150 * v(t), loose: 0.25, soft: 3, amp: v }), 0.3), modes('beam', 410 * r.wob(0.05), r, { ring: 0.1, tilt: 0.35 })),
          sings = gain(bp(noise(s, r), t => (300 + 420 * v(t)) * (1 + 0.02 * w(t)), 24), t => v(t) * 5),
          home = [strike('plate', r.in(560, 700), r, { sec: 1.1, ring: 1, ms: 1.6 }), s - 0.05, -5];
        return vast(
          blend(
            5.4,
            [runs, 0, [0, -3, -2, 0, -6][i]],
            [sings, 0, [-3, 0, -6, -4, 1][i]],
            ...[
              () => [home],
              // everything on it that is loose
              () => [home, [gain(litter(s, r, { kind: 'glass', f: [900, 2200], n: 16, to: s * 0.95, lean: 1, each: 0.12, ring: 0.3 }), v), 0, -9]],
              // the line gives a crack as it takes the weight: the high of it arrives before the low
              () => [home, ...[0, 0.23, 0.51].map((t, k) => [tone(0.34, u => 260 + 2600 * exp(-u * 26), u => min(1, u / 0.002) * exp(-u * 11), [1, 0.3]), t, -4 - 4 * k])],
              // a wheel wants oil
              () => [home, [gain(ring(gain(slip(s, r, { rate: t => 520 + 330 * v(t), loose: 0.05, soft: 1.2, amp: v }), 0.2), modes('beam', 930, r, { ring: 0.07, tilt: 0.1 })), t => (sin(t * 21) > 0.1 ? 1 : 0.1)), 0, -8]],
              // …and it is received by somebody
              () => [[strike('bell', 587.3, r, { sec: 2.6, ring: 0.6, ms: 1.6 }), s, -6], [strike('wood', 190, r, { sec: 0.5, ring: 2, ms: 3 }), s - 0.06, -5]],
            ][i](),
          ),
          r,
          { f: 2000, t60: 2.8, wet: 0.45 },
        );
      },
    },
  },
  amb_vents: {
    // the works call the next shift. Nobody has gone home since
    ventsWhistle: {
      n: 3,
      lufs: -29,
      make: (r, i) =>
        vast(
          [
            () => blend(7.5, [whistle(2.5, r), 0, 0]),
            () => blend(8, [whistle(1.5, r), 0, 0], [whistle(0.42, r, { on: 0.07 }), 2, -1], [whistle(0.5, r, { on: 0.07 }), 2.75, 0]),
            // there is water in the pipe
            () => blend(8.5, [whistle(3.2, r, { wet: 1.3, on: 0.5 }), 0, 0], [gain(bubbles(1.8, r, { n: 60, f: [250, 1200] }), swell(1.8, 0.3)), 0, -13]),
          ][i](),
          r,
          { f: 1900, t60: 5, wet: 0.65 },
        ),
    },
    ventsRam: {
      n: 3,
      lufs: -28,
      make: (r, i) =>
        vast(
          [
            () => row(8.5, () => ram(r, 205), [0, 1, 2, 3, 4].map(k => [k * 1.06 * r.wob(0.01), k === 4 ? 0.75 : 1])),
            // two of them, the second smaller and in a hurry
            () => row(8.5, k => (k % 2 ? ram(r, 292, { rings: 0.5 }) : ram(r, 178)), [0, 1, 2, 3, 4, 5, 6].map(k => [k * 0.66, k % 2 ? 0.62 : 1])),
            // the steam is shut off
            () => row(10, k => ram(r, 205 - 6 * k), [0, 0.85, 1.85, 3.15, 5.1].map((t, k) => [t, pow(0.8, k)])),
          ][i](),
          r,
          { f: 1200, t60: 3.8, wet: 0.5 },
        ),
    },
    // the mountain of slag, which is still being poured
    ventsTip: {
      n: 3,
      lufs: -28,
      make: (r, i) => {
        const s = 8.5,
          w = wander(r, 5),
          env = t => min(1, t / 0.7) * exp(-max(0, t - 1.4) * 0.62) * (1 + 0.25 * w(t)),
          pours = [[gain(lp(noise(s, r, 'brown'), bend([0, 180], [1.2, 420], [s, 160]), 0.6), env), 0, 0], [gain(bp(noise(s, r, 'pink'), bend([0, 500], [1.2, 900], [s, 420]), 0.6), env), 0.1, -4], [gain(fire(s, r, { f: 600, snap: 26 }), env), 0.2, -5]],
          rolls = (n, from) => litter(5.4, r, { kind: 'stone', f: [90, 520], n, from, to: 4.4, lean: 1.3, each: 0.4, ring: 2.4, bounce: 0.8 });
        return vast(
          blend(
            s + 1,
            ...pours,
            ...[
              () => [[rolls(16, 0.4), 0.3, -4]],
              // gas that was shut in under the crust
              () => [[thump(2.2, 66, 30, 1.6, 0.14), 1.5, 2], [burst(1.6, r, 420, 0.5, 1.1, 0.03), 1.5, -3], [rolls(9, 0.2), 1.9, -7]],
              // it comes to the water
              () => [[gain(hp(noise(5, r), bend([0, 700], [1.5, 1500], [5, 900])), swell(5, 0.3, 1.2)), 1.3, -4], [gain(bubbles(4, r, { n: 160, f: [160, 900], lean: 0.9 }), swell(4, 0.3)), 1.6, -7]],
            ][i](),
          ),
          r,
          { f: 1300, t60: 3, wet: 0.45 },
        );
      },
    },
  },
};

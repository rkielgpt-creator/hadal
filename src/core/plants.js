// ───────────────────────── the kinds of undergrowth: how each is made, how it looks, and how it behaves (docs/UNDERGROWTH.md) ─────────────────────────
// make(b, c): twelve ribbons near by and six far off (b.S), out of core/undergrowth.js; c is a Chance, the same at every start. Metres and radians.
// colour: [root, middle, tip] as the eye sees them. thin: how much light comes through. gloss, rough: how wet it looks. soft: how much it is lit
// like the ground under it, which calms a thicket of blades. glow: light of its own; wakes: how much of that waits until something passes.
// paint: 0 a leaf, 1 a feather, 2 rings, 3 a crystal, 4 polyps, 5 ribs; lines: how many of them; round: how far its face looks curved.
// sway: how it gives to the current. push: how it gives to somebody walking (below nothing, it reaches for him). shy: how far it closes before him.
// sprout: how it comes up, from what it is when it has only begun: len (share of its length), lean and curl (radians too many), narrow (how much
// thinner), order (seconds from its first ribbon to its last), late (seconds that luck may add), time (how long one ribbon takes)
const leafy = (w, k = 0.55) => t => w * pow(min(1, t * 3 + 0.35), 0.8) * pow(max(0, 1 - t), k), // widest in its lower third, pointed
  even = (w, e = 0.75) => t => w * (t > e ? sqrt(max(0, 1 - pow((t - e) / (1 - e), 2))) : 1); // the same nearly all the way
const PLANTS = {
  // ─── the Shoal
  eelgrass: {
    colour: ['#141d10', '#3b6236', '#a9a552'],
    thin: 0.85,
    rough: 0.34,
    soft: 0.45,
    round: 0.35,
    sway: 1.25,
    sprout: { len: 0.05, curl: 2.6, late: 0.9, order: 0.35, time: 1.3 },
    make(b, c) {
      for (let i = 0; i < b.S; i++) {
        const q = (i * 0.618) % 1,
          a = i * 2.4 + c.rnd(-0.3, 0.3),
          r = 0.055 * sqrt((i + 0.5) / b.S),
          turn = c.rnd(-1.5, 1.5);
        b.ribbon({
          p: [sin(a) * r, 0, cos(a) * r],
          a: a + c.rnd(-0.5, 0.5),
          len: lerp(0.24, 0.52, q) * c.rnd(0.9, 1.1),
          lean: c.rnd(0.04, 0.34),
          bend: c.rnd(0.35, 1.25),
          w: even(b.fine ? 0.0068 : 0.0115, 0.7),
          twist: t => turn * t,
          order: i / b.S,
          paint: t => t * 0.92 + (q > 0.82 ? 0.2 : 0),
          shade: t => 0.22 + 0.78 * min(1, t * 1.5),
          flex: 1,
        });
      }
    },
  },
  // ten arms like feathers round a small cup. It rolls them in when somebody comes
  featherstar: {
    colour: ['#c98a2e', '#7c1230', '#f0d2b4'],
    thin: 0.8,
    rough: 0.6,
    gloss: 0.5,
    soft: 0.2,
    paint: 1,
    lines: 15,
    sway: 0.55,
    push: 0.3,
    shy: 0.9,
    sprout: { len: 0.5, lean: -0.8, curl: -4, late: 0.8, order: 0.3, time: 1.2 },
    make(b, c) {
      const n = b.S - (b.fine ? 2 : 1);
      for (let i = 0; i < n; i++) {
        const a = (i / n) * TAU + c.rnd(-0.12, 0.12),
          up = i % 2;
        b.ribbon({
          p: [sin(a) * 0.012, 0.035, cos(a) * 0.012],
          a,
          len: c.rnd(0.18, 0.24),
          lean: up ? 0.95 : 1.42,
          bend: up ? -0.75 : -1.25,
          w: t => (b.fine ? 0.019 : 0.024) * pow(sin(PI * min(1, t * 0.86 + 0.14)), 0.6),
          order: up * 0.6 + i / n / 3,
          paint: t => 0.18 + 0.82 * (0.5 - 0.5 * cos(t * 9.4)),
          shade: t => 0.45 + 0.55 * t,
        });
      }
      b.turned({ len: 0.05, r: t => 0.017 * sqrt(max(0, 1 - t * t * 0.7)), paint: 0.1, shade: t => 0.4 + 0.5 * t, flex: 0, plain: true, bold: true }, b.S - n > 1 ? 2 : 1);
    },
  },
  // tentacles with a drop of light at the end of each
  anemone: {
    colour: ['#3a2f4d', '#7f6ea6', '#e7a6d8'],
    thin: 0.9,
    rough: 0.28,
    gloss: 1.2,
    soft: 0.25,
    round: 0.85,
    glow: [0.55, 0.16, 0.5],
    breath: 0.8,
    wakes: 0.35,
    sway: 1.5,
    push: 0.4,
    shy: 0.75,
    sprout: { len: 0.12, lean: -0.5, late: 0.7, order: 0.25, narrow: 0.4, time: 1 },
    make(b, c) {
      for (let i = 0; i < b.S; i++) {
        const out = sqrt((i + 0.6) / b.S),
          a = i * 2.4;
        b.ribbon({
          p: [sin(a) * 0.028 * out, 0, cos(a) * 0.028 * out],
          a: a + c.rnd(-0.2, 0.2),
          len: lerp(0.17, 0.11, out) * c.rnd(0.9, 1.15),
          lean: out * 1.1,
          bend: c.rnd(-0.5, 0.8) * out,
          // a bulb at the end
          t: u => [0, 0.45, 0.8, 0.93, 1][b.fine ? round(u * 4) : round(u * 2) * 2],
          w: t => (b.fine ? 0.0085 : 0.0135) * (t < 0.9 ? 1 - 0.38 * t : t < 0.97 ? 1.28 : 0.72),
          order: out,
          paint: t => t * t,
          shade: t => 0.3 + 0.7 * t,
          glow: t => (t > 0.85 ? 1 : 0.04),
        });
      }
    },
  },
  // a small fan of horn coral: a stem that keeps parting in one plane
  seafan: {
    colour: ['#2c0f33', '#8a2c86', '#e88fc4'],
    thin: 0.35,
    rough: 0.7,
    gloss: 0.4,
    soft: 0.1,
    round: 0.8,
    paint: 4,
    lines: 9,
    sway: 0.28,
    push: 0.25,
    sprout: { len: 0.02, curl: 0.8, late: 0.6, order: 0.9, time: 0.8 },
    make(b, c) {
      const stem = { p: [0, 0, 0], a: PI / 2, len: 0.24, lean: c.rnd(-0.12, 0.12), bend: c.rnd(-0.3, 0.3) },
        put = (o, w) => b.ribbon({ flex: 0.8, paint: t => (o.lvl || 0) * 0.4 + 0.5 * t, shade: t => 0.5 + 0.5 * t, ...o, w: t => w * (1 - 0.55 * t) });
      put(stem, b.fine ? 0.006 : 0.009);
      const main = [];
      for (let i = 0; i < 5; i++) {
        const t = 0.18 + 0.17 * i,
          s = i % 2 ? 1 : -1,
          at = b.bow(stem, t),
          o = { p: at.slice(0, 3), a: PI / 2, len: 0.2 * (1 - 0.45 * t) * c.rnd(0.85, 1.15), lean: at[3] + s * c.rnd(0.75, 1.1), bend: -s * c.rnd(0.6, 1), hold: 0.2 * t * t, order: 0.25 + 0.3 * t, lvl: 0.8 };
        main.push(o);
        put(o, b.fine ? 0.0042 : 0.0075);
      }
      for (let i = 0; b.at < b.S; i++) {
        const o = main[i % 5],
          s = i % 2 ? -1 : 1,
          at = b.bow(o, 0.45 + 0.1 * (i % 3));
        put({ p: at.slice(0, 3), a: PI / 2, len: 0.1 * c.rnd(0.8, 1.3), lean: at[3] + s * c.rnd(0.5, 0.9), bend: -s * 0.5, hold: o.hold + 0.03, order: 0.7, lvl: 1.4 }, b.fine ? 0.0033 : 0.006);
      }
    },
  },
  // half a scallop, and half of it in the sand. A smaller one leans on it
  scallop: {
    colour: ['#7c4a43', '#d9a07f', '#f4e3cb'],
    thin: 0.25,
    rough: 0.32,
    gloss: 1.3,
    soft: 0,
    paint: 2,
    lines: 5,
    sway: 0,
    push: 0,
    sprout: { len: 0.05, lean: 0.9, late: 1.2, order: 0.2, time: 0.7 },
    make(b, c) {
      const shell = (n, R, p, a, lean) => {
        const spread = 1.05,
          d = (2 * spread) / n;
        for (let i = 0; i < n; i++) {
          const y = -spread + (i + 0.5) * d;
          // the ribs lie side by side on a dish
          b.ribbon({
            p,
            a: a + y * 1.02,
            len: R * (1 - 0.16 * y * y),
            lean: lean + 0.42 * y * y,
            bend: 0.75,
            w: t => R * t * Math.tan(d / 2) * 1.12 + 0.0012,
            twist: t => y * 0.55 * t,
            order: 0,
            paint: t => 0.15 + 0.85 * t * (0.85 + 0.15 * cos(i * PI)),
            shade: () => (i % 2 ? 1 : 0.8),
            flex: 0,
          });
        }
      };
      shell(b.fine ? 8 : 4, c.rnd(0.085, 0.11), [0, -0.012, 0], 0, c.rnd(0.35, 0.95));
      shell(b.S - b.at, 0.055, [0.085, -0.006, 0.02], 2.1, 0.8);
    },
  },
  // ─── the Drowned Parish
  // wrack: broad flat straps, brown as tea, with a wave along the edge
  wrack: {
    colour: ['#120f08', '#3b3512', '#94833a'],
    thin: 0.7,
    rough: 0.32,
    gloss: 1.1,
    soft: 0.4,
    round: 0.25,
    sway: 0.75,
    sprout: { len: 0.05, curl: -1.6, late: 0.9, order: 0.4, time: 1.4 },
    make(b, c) {
      for (let i = 0; i < b.S; i++) {
        const a = i * 2.4 + c.rnd(-0.4, 0.4),
          q = c.rnd(1),
          turn = c.rnd(-1, 1);
        b.ribbon({
          p: [sin(a) * 0.02, 0, cos(a) * 0.02],
          a,
          len: lerp(0.14, 0.36, q),
          lean: c.rnd(0.35, 1.0),
          bend: c.rnd(0.2, 1.0),
          w: t => (b.fine ? 0.0135 : 0.019) * (0.45 + 0.75 * sin(PI * min(1, t * 0.8 + 0.2))) * (1 + 0.18 * sin(t * 15 + i)),
          twist: t => turn * t + 0.35 * sin(t * 7 + i),
          order: i / b.S,
          paint: t => t * (0.55 + 0.45 * q),
          shade: t => 0.25 + 0.75 * min(1, t * 1.5),
        });
      }
    },
  },
  // dead man's fingers. They come up out of the silt one after another, and they reach for whoever goes by
  fingers: {
    colour: ['#3f392c', '#94886c', '#ddd0b8'],
    thin: 0.55,
    rough: 0.75,
    gloss: 0.35,
    soft: 0.05,
    paint: 4,
    lines: 7,
    glow: [0.05, 0.075, 0.06],
    breath: 1,
    sway: 0.16,
    push: -0.55,
    sprout: { len: 0.03, lean: 0.5, late: 1.4, order: 1.1, time: 1.5 },
    make(b, c) {
      const n = b.S / 3,
        H = b.fine ? [0.12, 0.175, 0.145, 0.075] : [0.17, 0.12];
      for (let i = 0; i < n; i++) {
        const x = (i - (n - 1) / 2) * (b.fine ? 0.036 : 0.05),
          r = c.rnd(0.013, 0.0195) * (b.fine ? 1 : 1.25);
        b.turned(
          {
            p: [x * c.rnd(0.7, 1.1), -0.01, c.rnd(-0.03, 0.03)],
            a: x > 0 ? PI / 2 : -PI / 2,
            len: H[i] * c.rnd(0.85, 1.1),
            lean: abs(x) * 5 + c.rnd(0, 0.1),
            bend: c.rnd(-0.35, 0.25),
            // round at the end
            t: u => [0, 0.42, 0.78, 0.94, 1][round(u * 4)],
            r: t => r * (0.82 + 0.3 * sin(t * 2.6)) * (t > 0.7 ? sqrt(max(0, 1 - pow((t - 0.7) / 0.3, 2.2))) : 1),
            order: i / n,
            paint: t => 0.15 + 0.85 * t,
            shade: t => 0.35 + 0.65 * min(1, t * 1.7),
            glow: t => t,
            flex: 0.6,
          },
          3,
        );
      }
    },
  },
  // a plume of white feathers on a stalk, with a cold light in it. It draws in its crown
  plumose: {
    colour: ['#4d4a3e', '#a5a99a', '#f1f3e8'],
    thin: 1,
    rough: 0.55,
    gloss: 0.5,
    soft: 0.15,
    paint: 1,
    lines: 13,
    round: 0.4,
    glow: [0.05, 0.17, 0.165],
    breath: 1,
    wakes: 0.3,
    sway: 0.8,
    push: 0.35,
    shy: 0.85,
    sprout: { len: 0.2, lean: -0.7, curl: -1.4, late: 1, order: 0.7, narrow: 0.6, time: 1.2 },
    make(b, c) {
      const h = c.rnd(0.085, 0.12),
        m = b.fine ? 3 : 2,
        n = b.S - m;
      b.turned({ len: h, r: t => 0.03 * (1.2 - 0.85 * t + 0.62 * t * t * t), paint: t => 0.1 + 0.4 * t, shade: t => 0.3 + 0.7 * t, flex: 0.5, plain: true, bold: true }, m);
      for (let i = 0; i < n; i++) {
        // the outer ones hang over the rim, the inner ones stand: together a ball
        const a = i * 2.4,
          q = sqrt((i + 0.4) / n);
        b.ribbon({
          p: [sin(a) * 0.02 * q, h * 0.95, cos(a) * 0.02 * q],
          a,
          len: lerp(0.088, 0.098, q) * c.rnd(0.92, 1.08),
          lean: q * 0.8,
          bend: 0.35 + 2.1 * q,
          w: t => (b.fine ? 0.04 : 0.05) * pow(sin(PI * min(1, t * 0.74 + 0.22)), 0.8),
          twist: () => (i % 2 ? 0.3 : -0.3),
          hold: 0.5 * h,
          order: 0.6 + 0.4 * q,
          paint: t => 0.35 + 0.65 * t,
          shade: t => (0.35 + 0.65 * t) * (0.75 + 0.25 * q),
          glow: t => 0.1 + 0.9 * t * t,
          flex: 0.7,
        });
      }
    },
  },
  // mussels, shoulder to shoulder
  mussels: {
    colour: ['#5b6a86', '#141b30', '#070a14'],
    thin: 0,
    rough: 0.2,
    gloss: 2.4,
    soft: 0,
    paint: 2,
    lines: 4,
    sway: 0,
    push: 0,
    sprout: { len: 0.03, lean: 0.4, late: 0.9, order: 0.7, narrow: 0.4, time: 0.55 },
    make(b, c) {
      const n = b.S / 3;
      for (let i = 0; i < n; i++) {
        const a = i * 2.4 + 0.4,
          d = i ? 0.027 : 0;
        b.turned(
          {
            p: [sin(a) * d, -0.006, cos(a) * d],
            a: a + c.rnd(-0.5, 0.5),
            len: c.rnd(0.08, 0.112),
            lean: i ? c.rnd(0.2, 0.65) : 0.1,
            bend: 0.15,
            t: u => [0, 0.3, 0.68, 0.92, 1][round(u * 4)],
            r: t => 0.029 * pow(sin(PI * min(1, 0.08 + 0.92 * pow(t, 0.75))), 0.7),
            flat: 0.6,
            order: i / n,
            paint: t => 1 - t * 0.75,
            shade: t => 0.3 + 0.7 * t,
            flex: 0,
          },
          3,
        );
      }
    },
  },
  // long thin threads that nobody has cut
  threads: {
    colour: ['#23271c', '#6f7a58', '#c9cfae'],
    thin: 0.9,
    rough: 0.5,
    gloss: 0.7,
    soft: 0.5,
    round: 0.6,
    sway: 1.7,
    sprout: { len: 0.04, curl: 3, late: 1, order: 0.4, time: 1.6 },
    make(b, c) {
      for (let i = 0; i < b.S; i++) {
        const a = i * 2.4,
          turn = c.rnd(-0.8, 0.8);
        b.ribbon({
          p: [sin(a) * 0.025, 0, cos(a) * 0.025],
          a: a + turn,
          len: c.rnd(0.3, 0.62),
          lean: c.rnd(0.05, 0.4),
          bend: c.rnd(0.7, 1.7),
          w: t => (b.fine ? 0.0026 : 0.0045) * (1 - 0.5 * t),
          order: i / b.S,
          shade: t => 0.25 + 0.75 * min(1, t * 2),
        });
      }
    },
  },
  // ─── the Long Kelp
  // a fern. Its fronds come up rolled like the head of a fiddle
  fern: {
    colour: ['#1f2b10', '#46752e', '#b4c861'],
    thin: 1,
    rough: 0.42,
    gloss: 0.35,
    soft: 0.4,
    paint: 1,
    lines: 13,
    sway: 0.6,
    sprout: { len: 0.45, curl: 8.5, late: 1, order: 0.7, narrow: 0.75, time: 1.7 },
    make(b, c) {
      const n = b.S,
        s0 = c.rnd(TAU);
      for (let i = 0; i < n; i++) {
        const a = s0 + i * 2.4 + c.rnd(-0.25, 0.25),
          q = (i * 0.618) % 1;
        b.ribbon({
          p: [sin(a) * 0.015, 0, cos(a) * 0.015],
          a,
          len: lerp(0.26, 0.46, q),
          lean: lerp(0.75, 0.3, q),
          bend: c.rnd(0.7, 1.25),
          w: t => (b.fine ? 0.04 : 0.05) * (0.5 + 0.5 * q) * pow(sin(PI * min(1, 0.1 + 0.9 * pow(t, 0.62))), 0.85) + 0.001,
          twist: t => c && 0.2 * sin(i * 2) * t,
          order: (i * 0.37) % 1,
          paint: t => 0.15 + 0.85 * t * (0.7 + 0.3 * q),
          shade: t => 0.3 + 0.7 * min(1, t * 1.6),
        });
      }
    },
  },
  // air-bladders no bigger than a plum, two on their stalks. They breathe with the forest and wake when somebody passes
  lampweed: {
    colour: ['#3d2f0e', '#a8781f', '#ffd76a'],
    thin: 1,
    rough: 0.25,
    gloss: 1.4,
    soft: 0.1,
    glow: [0.62, 0.4, 0.07],
    breath: 1,
    wakes: 0.45,
    sway: 1.1,
    sprout: { len: 0.1, curl: 1.4, late: 1.2, order: 0.8, narrow: 0.8, time: 1.3 },
    make(b, c) {
      const n = 2,
        m = b.S / n - 1;
      for (let i = 0; i < n; i++) {
        const a = i * 2.6 + c.rnd(0.5),
          o = { p: [sin(a) * 0.006, 0, cos(a) * 0.006], a, len: (i ? 0.15 : 0.25) * c.rnd(0.85, 1.15), lean: c.rnd(0.05, 0.3), bend: c.rnd(0.2, 0.8) };
        b.ribbon({ ...o, w: t => (b.fine ? 0.0032 : 0.0055) * (1.3 - 0.5 * t), order: i * 0.2, paint: t => 0.45 * t, shade: t => 0.35 + 0.65 * t });
        const at = b.bow(o, 1);
        b.turned(
          {
            p: at.slice(0, 3),
            a,
            len: i ? 0.032 : 0.042,
            lean: at[3],
            t: u => [0, 0.2, 0.55, 0.88, 1][round(u * 4)],
            r: t => (i ? 0.0145 : 0.019) * pow(max(0, sin(PI * min(1, t * 0.97 + 0.03))), 0.62),
            hold: o.len,
            order: 0.45 + i * 0.2,
            paint: t => 0.6 + 0.4 * t,
            shade: () => 1,
            glow: t => 0.55 + 0.45 * sin(t * PI),
            flex: 0,
            plain: true,
          },
          m,
        );
      }
    },
  },
  // violet spikes over a few dark leaves
  loosestrife: {
    colour: ['#1c2f1e', '#53308a', '#b98be6'],
    thin: 0.9,
    rough: 0.5,
    gloss: 0.35,
    soft: 0.25,
    paint: 1,
    lines: 17,
    glow: [0.05, 0.01, 0.12],
    breath: 0.6,
    sway: 0.8,
    sprout: { len: 0.05, curl: 1.8, late: 1, order: 0.6, narrow: 0.6, time: 1.3 },
    make(b, c) {
      const spikes = b.fine ? 7 : 4;
      for (let i = 0; i < spikes; i++) {
        const a = i * 2.4 + c.rnd(-0.3, 0.3);
        b.ribbon({
          p: [sin(a) * 0.02, 0, cos(a) * 0.02],
          a,
          len: c.rnd(0.18, 0.36),
          lean: c.rnd(0.03, 0.35),
          bend: c.rnd(0, 0.45),
          w: t => (b.fine ? 0.0125 : 0.017) * smooth(0.24, 0.4, t) * pow(max(0, 1.02 - t), 0.55) + 0.0016,
          twist: () => i,
          order: 0.3 + 0.7 * (i / spikes),
          paint: t => smooth(0.2, 0.5, t) * 0.5 + 0.5 * smooth(0.45, 1, t),
          glow: t => smooth(0.35, 0.8, t),
          shade: t => 0.35 + 0.65 * t,
        });
      }
      while (b.at < b.S) {
        const a = b.at * 2.1;
        b.ribbon({ a, len: c.rnd(0.1, 0.16), lean: 0.7, bend: 0.8, w: leafy(b.fine ? 0.015 : 0.02), paint: t => 0.12 * t, order: 0, plain: true });
      }
    },
  },
  // cups of orange coral
  cups: {
    colour: ['#5e1d08', '#d8541a', '#ffb45a'],
    thin: 0.6,
    rough: 0.4,
    gloss: 1,
    soft: 0,
    paint: 5,
    lines: 14,
    glow: [0.16, 0.045, 0.005],
    breath: 0.4,
    sway: 0,
    push: 0,
    shy: 0.25,
    sprout: { len: 0.1, late: 1, order: 0.6, narrow: 0.7, time: 0.8 },
    make(b, c) {
      const R = c.rnd(0.03, 0.04),
        o = { len: R * c.rnd(1.05, 1.35), lean: c.rnd(0, 0.3), a: c.rnd(TAU), flex: 0 },
        n = b.S / 2;
      b.turned({ ...o, r: t => R * (0.55 + 0.45 * t * t), paint: t => 0.05 + 0.6 * t, shade: t => 0.3 + 0.7 * t }, n);
      // and down again on the inside
      b.turned({ ...o, r: t => R * (0.1 + 0.88 * pow(max(0, (t - 0.45) / 0.55), 0.6)), t: u => 0.45 + 0.55 * u, in: true, paint: t => 0.35 + 0.65 * t * t, shade: t => 0.35 + 0.65 * t, glow: t => 1.6 - 1.2 * t }, n);
    },
  },
  // young kelp: a few leaves that will be forty metres long
  sapling: {
    colour: ['#2a1c08', '#8d6a1c', '#e6c255'],
    thin: 1,
    rough: 0.32,
    gloss: 1.2,
    soft: 0.35,
    round: 0.3,
    sway: 1.15,
    sprout: { len: 0.06, curl: 4.2, late: 1, order: 0.7, narrow: 0.5, time: 1.7 },
    make(b, c) {
      for (let i = 0; i < b.S; i++) {
        const a = i * 2.4 + c.rnd(-0.3, 0.3),
          q = (i * 0.618) % 1,
          turn = c.rnd(-0.9, 0.9);
        b.ribbon({
          p: [sin(a) * 0.01, 0.02 * i / b.S, cos(a) * 0.01],
          a,
          len: lerp(0.2, 0.5, q),
          lean: lerp(0.75, 0.16, q),
          bend: c.rnd(1.3, 2.3),
          w: t => (b.fine ? 0.0145 : 0.02) * pow(sin(PI * min(1, 0.12 + 0.88 * pow(t, 0.7))), 0.8) * (1 + 0.16 * sin(t * 19 + i * 2)),
          twist: t => turn * t + 0.3 * sin(t * 8 + i),
          order: q,
          paint: t => 0.1 + 0.9 * t * (0.6 + 0.4 * q),
          shade: t => 0.28 + 0.72 * min(1, t * 1.5),
        });
      }
    },
  },
  // ─── the Foundry
  // white hair that lives on what the vents breathe out
  filaments: {
    colour: ['#5a5348', '#c9c4b6', '#fffdf2'],
    thin: 1,
    rough: 0.6,
    gloss: 0.5,
    soft: 0.45,
    round: 0.6,
    glow: [0.05, 0.055, 0.045],
    sway: 2.1,
    push: 1.2,
    sprout: { len: 0.02, curl: 1.5, late: 1.2, order: 0.5, time: 1.1 },
    make(b, c) {
      for (let i = 0; i < b.S; i++) {
        const a = i * 2.4,
          r = 0.05 * sqrt(i / b.S);
        b.ribbon({
          p: [sin(a) * r, 0, cos(a) * r],
          a: a + c.rnd(-0.6, 0.6),
          len: c.rnd(0.08, 0.27),
          lean: c.rnd(0.1, 0.8),
          bend: c.rnd(0.3, 1.5),
          w: t => (b.fine ? 0.0023 : 0.0042) * (1 - 0.65 * t),
          order: i / b.S,
          paint: t => 0.2 + 0.8 * t,
          shade: t => 0.35 + 0.65 * t,
          glow: t => t,
        });
      }
    },
  },
  // worms in white tubes. The red plume goes in when somebody comes, and out again when they have gone
  tubeworms: {
    colour: ['#3b342b', '#b8ad97', '#b01610'],
    thin: 0.55,
    rough: 0.35,
    gloss: 1.1,
    soft: 0.05,
    paint: 1,
    lines: 11,
    glow: [0.17, 0.01, 0.006],
    breath: 0.5,
    sway: 0.35,
    push: 0.2,
    shy: 1,
    sprout: { len: 0, late: 1.1, order: 0.8, narrow: 0.6, time: 1.2 },
    make(b, c) {
      for (let i = 0; i < 2; i++) {
        const a = i * 2.6 + c.rnd(0.6),
          o = { p: [sin(a) * 0.02, -0.01, cos(a) * 0.02], a, len: (i ? 0.12 : 0.24) * c.rnd(0.7, 1.25), lean: c.rnd(0.04, 0.5), bend: c.rnd(-0.7, 0.7) };
        b.turned({ ...o, r: t => 0.0125 * (0.8 + 0.3 * t), paint: t => 0.5 * t, shade: t => 0.3 + 0.7 * t, flex: 0.8, plain: true, bold: true }, b.fine ? 3 : 2);
        const at = b.bow(o, 0.98);
        for (let k = 0; b.at < (b.S / 2) * (i + 1); k++) b.ribbon({ p: at.slice(0, 3), a: a + k * 2.1, len: 0.082, lean: 0.1 + 0.1 * (k % 2), bend: 0.95, w: t => (b.fine ? 0.027 : 0.034) * pow(sin(PI * min(1, 0.16 + 0.8 * t)), 0.6), hold: o.len * 0.8, paint: t => 0.86 + 0.14 * t, shade: t => 0.65 + 0.35 * t, glow: t => 0.25 + 0.75 * t, order: 1, flex: 0.8 });
      }
    },
  },
  // sulphur: three-sided needles that stand in each other's way
  sulphur: {
    colour: ['#1f1408', '#63491a', '#b39a58'],
    thin: 1,
    rough: 0.16,
    gloss: 1.3,
    soft: 0,
    paint: 3,
    glow: [0.05, 0.022, 0.002],
    breath: 0.5,
    sway: 0,
    push: 0,
    sprout: { len: 0, late: 1.3, order: 1, narrow: 0.4, time: 0.45 },
    make(b, c) {
      const n = b.S / 3;
      for (let i = 0; i < n; i++) {
        const a = i * 2.4 + c.rnd(0.5),
          r = c.rnd(0.009, 0.0165) * (b.fine ? 1 : 1.3);
        b.turned(
          {
            p: [sin(a) * 0.016, -0.012, cos(a) * 0.016],
            a,
            len: (i ? c.rnd(0.05, 0.12) : c.rnd(0.12, 0.17)) * (b.fine ? 1 : 1.1),
            lean: i ? c.rnd(0.25, 1.05) : c.rnd(0, 0.2),
            t: u => [0, 0.4, 0.74, 0.9, 1][round(u * 4)],
            r: t => (t < 0.76 ? r * (1 - 0.12 * t) : (r * 0.9 * (1 - t)) / 0.24),
            spin: c.rnd(TAU),
            sharp: true,
            u: q => q,
            order: i / n,
            paint: t => t,
            shade: t => 0.4 + 0.6 * t,
            glow: t => (1 - t) * (1 - t),
            flex: 0,
          },
          3,
        );
      }
    },
  },
  // black thorns with a live coal at the end of each
  embers: {
    colour: ['#060506', '#15100f', '#3a1a10'],
    thin: 0,
    rough: 0.3,
    gloss: 1.6,
    soft: 0,
    round: 0.9,
    glow: [2.3, 0.42, 0.04],
    breath: 1,
    wakes: 0.55,
    sway: 0.1,
    push: 0.15,
    sprout: { len: 0.02, curl: 0.6, late: 1.2, order: 1, narrow: 0.3, time: 0.7 },
    make(b, c) {
      const main = [];
      for (let i = 0; i < b.S / 2; i++) {
        const a = i * 2.4,
          o = { p: [sin(a) * 0.014, 0, cos(a) * 0.014], a, len: c.rnd(0.1, 0.2), lean: c.rnd(0.1, 0.65), bend: c.rnd(-0.6, 0.5), order: i / b.S };
        main.push(o);
        b.ribbon({ ...o, w: t => (b.fine ? 0.0046 : 0.0075) * (1 - 0.8 * t), glow: t => (t > 0.7 ? 1 : 0), flex: 0.5 });
      }
      for (let i = 0; b.at < b.S; i++) {
        const o = main[i],
          at = b.bow(o, c.rnd(0.35, 0.65));
        b.ribbon({ p: at.slice(0, 3), a: o.a + c.rnd(0.8, 1.6) * (i % 2 ? 1 : -1), len: c.rnd(0.045, 0.085), lean: at[3] + 0.35, bend: -0.5, w: t => (b.fine ? 0.0033 : 0.006) * (1 - 0.8 * t), glow: t => (t > 0.7 ? 1 : 0), order: 0.6 + (0.4 * i) / b.S, flex: 0.5, hold: 0.02 });
      }
    },
  },
  // ─── the climes (docs/CLIMES.md)
  // small sea pens: feathers that stand in the ground, dark until somebody goes by
  quill: {
    colour: ['#1d1230', '#4c4270', '#93a9c4'],
    thin: 0.95,
    rough: 0.36,
    gloss: 0.7,
    soft: 0.3,
    paint: 1,
    lines: 17,
    glow: [0.3, 0.95, 1.25],
    breath: 0.6,
    wakes: 0.82,
    sway: 0.95,
    push: 0.8,
    sprout: { len: 0.05, curl: 1.4, late: 0.9, order: 0.5, time: 1.2 },
    make(b, c) {
      const n = b.S / 2;
      for (let i = 0; i < n; i++) {
        const a = i * 2.4 + c.rnd(-0.4, 0.4), r = i ? c.rnd(0.05, 0.13) : 0, tall = i ? c.rnd(0.24, 0.44) : c.rnd(0.46, 0.6), spin = c.rnd(-0.5, 0.5),
          o = { p: [sin(a) * r, 0, cos(a) * r], a, len: tall, lean: c.rnd(0.02, 0.2), bend: c.rnd(0.25, 0.75), order: i / n, paint: t => 0.1 + 0.9 * t, shade: t => 0.3 + 0.7 * t, flex: 1, glow: t => smooth(0.2, 0.85, t) };
        // two halves that stand a little towards each other
        for (const q of [-1, 1]) b.ribbon({ ...o, w: t => (b.fine ? 0.045 : 0.056) * tall * 2 * (t < 0.2 ? 0.1 : pow(sin(PI * min(1, (t - 0.16) / 0.86)), 0.6)), twist: () => spin + q * 0.42 });
      }
    },
  },
  // needles of glass that stand up like frost, and catch whatever light there is
  spicules: {
    colour: ['#4b5a5c', '#a4b8b6', '#f2fffb'],
    thin: 0.9,
    rough: 0.12,
    gloss: 2.4,
    soft: 0.25,
    round: 0.5,
    glow: [0.35, 0.6, 0.58],
    breath: 0.5,
    wakes: 0.8,
    sway: 0.08,
    push: 0.5,
    sprout: { len: 0.02, late: 1.1, order: 0.8, narrow: 0.4, time: 0.5 },
    make(b, c) {
      for (let i = 0; i < b.S; i++) {
        const a = i * 2.4 + c.rnd(-0.3, 0.3), r = 0.06 * sqrt(i / b.S);
        b.ribbon({ p: [sin(a) * r, 0, cos(a) * r], a, len: c.rnd(0.14, 0.42) * (1 - 0.4 * (i / b.S)), lean: 0.06 + (i / b.S) * c.rnd(0.35, 0.8), bend: c.rnd(-0.1, 0.12), w: t => (b.fine ? 0.0042 : 0.0072) * (1 - 0.9 * t), order: i / b.S, paint: t => t, shade: t => 0.35 + 0.65 * t, flex: 0.3, glow: t => t * t });
      }
    },
  },
  // goblets no longer than a finger, with a drop of light at the bottom
  glasscup: {
    colour: ['#567074', '#9fc0be', '#eafffb'],
    thin: 1,
    rough: 0.14,
    gloss: 1.8,
    soft: 0.2,
    glow: [0.45, 0.95, 0.9],
    breath: 0.7,
    wakes: 0.6,
    sway: 0.05,
    push: 0.2,
    sprout: { len: 0.1, late: 0.9, order: 0.7, narrow: 0.2, time: 0.8 },
    make(b, c) {
      const n = b.S / 3;
      for (let i = 0; i < n; i++) {
        const a = i * 2.4, r = i ? c.rnd(0.05, 0.09) : 0, k = (i ? c.rnd(0.026, 0.04) : 0.05) * (b.fine ? 1 : 1.1);
        b.turned({ p: [sin(a) * r, -0.005, cos(a) * r], a, len: (i ? c.rnd(0.07, 0.14) : c.rnd(0.14, 0.2)), lean: i ? c.rnd(0.1, 0.45) : 0.05, r: t => k * (0.25 + 0.2 * t + 0.7 * t * t * t), in: false, order: i / n, paint: t => t, shade: t => 0.35 + 0.65 * t, flex: 0.1, glow: t => (1 - t) * (1 - t) }, 3);
      }
    },
  },
  // cushions with a round head on every stalk, as on any cliff
  thrift: {
    colour: ['#39451f', '#6f7c3a', '#d88fa0'],
    thin: 0.7,
    rough: 0.7,
    soft: 0.35,
    paint: 4,
    lines: 5,
    round: 0.8,
    sway: 0.8,
    push: 0.9,
    sprout: { len: 0.05, late: 0.9, order: 0.6, narrow: 0.4, time: 0.9 },
    make(b, c) {
      const heads = b.fine ? 4 : 2;
      for (let i = 0; i < heads; i++) {
        const a = i * 2.4 + c.rnd(-0.4, 0.4), r = c.rnd(0.02, 0.07), o = { p: [sin(a) * r, 0, cos(a) * r], a, len: c.rnd(0.13, 0.25), lean: c.rnd(0.05, 0.4), bend: c.rnd(-0.2, 0.3), order: i / heads };
        const k = c.rnd(0.024, 0.034) * (b.fine ? 1 : 1.15);
        // stalk and head in one: thin until near the top, then a ball
        b.turned({ ...o, t: u => [0, 0.72, 0.84, 0.95, 1][b.fine ? round(u * 4) : [0, 2, 4][round(u * 2)]], r: t => (t < 0.74 ? 0.0035 : k * sqrt(max(0, 1 - ((t - 0.86) / 0.145) ** 2))), paint: t => (t < 0.76 ? 0.3 * t : 1), shade: t => (t < 0.76 ? 0.4 + 0.4 * t : 0.7 + 0.3 * t), flex: 0.9 }, 2);
      }
      while (b.at < b.S) { const a = b.at * 2.4, l = c.rnd(0.05, 0.1); b.ribbon({ p: [sin(a) * 0.03, 0, cos(a) * 0.03], a, len: l, lean: c.rnd(0.4, 0.9), bend: 0.5, w: t => 0.005 * (1 - 0.7 * t), order: 0.2, paint: t => 0.4 * t, plain: true }); }
    },
  },
};
// the same grass under another light
PLANTS.veilgrass = { ...PLANTS.eelgrass, colour: ['#120d20', '#3a3258', '#8f88ac'], sway: 1.4 };
PLANTS.turf = { ...PLANTS.eelgrass, colour: ['#232a12', '#5d6b2c', '#a9ad62'], sway: 0.8 };
PLANTS.malachite = { ...PLANTS.sulphur, colour: ['#0d2c26', '#2f8a72', '#9fe0c4'], glow: [0.05, 0.22, 0.17] };
PLANTS.brassgrass = { ...PLANTS.eelgrass, colour: ['#2a2412', '#8a7434', '#e0c478'], thin: 0.6, sway: 0.7 };
PLANTS.saltrose = { ...PLANTS.sulphur, colour: ['#9fb0ba', '#e8e4e0', '#fff4ee'], glow: [0.06, 0.05, 0.05], gloss: 2 };
PLANTS.glasswort = { ...PLANTS.fingers, colour: ['#4a1f24', '#a85050', '#e6a08e'] };
PLANTS.deadgrass = { ...PLANTS.eelgrass, colour: ['#0d0b08', '#4a4022', '#a3924a'], thin: 0.5, sway: 0.9 };
PLANTS.rosefan = { ...PLANTS.seafan, colour: ['#5a2a30', '#b0565f', '#f0b49c'] };
PLANTS.bonegrass = { ...PLANTS.eelgrass, colour: ['#3c4a40', '#8d9a7c', '#e6dcc0'], sway: 1.1 };
PLANTS.orchgrass = { ...PLANTS.eelgrass, colour: ['#24230f', '#6b6a31', '#c9b96c'], sway: 0.9 };
PLANTS.campion = { ...PLANTS.loosestrife, colour: ['#3a3a1e', '#a8707c', '#f7c9cd'] };
// what fell down here: it stands on the thread it hung by, and shines
PLANTS.windfall = { ...PLANTS.thrift, colour: ['#4a351c', '#b8641c', '#ffc25a'], glow: [1.05, 0.55, 0.16], breath: 0.4 };
PLANTS.foamcup = { ...PLANTS.thrift, colour: ['#2c5a4c', '#8fcbb6', '#ffffff'], sway: 0.5, soft: 0.5 };
PLANTS.jadegrass = { ...PLANTS.eelgrass, colour: ['#0c3029', '#2f7f69', '#b5ecd6'], sway: 1.2 };
PLANTS.zeolite = { ...PLANTS.spicules, colour: ['#3a6a66', '#8fc9c0', '#f2fffc'], glow: [0.06, 0.2, 0.19] };
PLANTS.inkgrass = { ...PLANTS.eelgrass, colour: ['#0b1216', '#24444a', '#6fb0ab'], sway: 1 };
PLANTS.fenreed = { ...PLANTS.eelgrass, colour: ['#2f3a26', '#7f9268', '#dcd9a8'], sway: 1.3 };
PLANTS.kingcup = { ...PLANTS.cups, colour: ['#3f4a22', '#c79a2c', '#ffe27a'] };

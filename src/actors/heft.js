// ───────────────────────── the weight of the anchor between blows ─────────────────────────
// When nothing is the matter it lies on his shoulder, when something is he holds it out before him, and when he runs it trails behind. It is heavy, so
// getting it from one of these to another is work: he dips and heaves it up, stands it on end and lets it fall over, catches it and is pulled along. Which of
// the three it is to be follows from what he means to do and not from how fast he happens to be going: turning round at a run leaves it where it is.
//
// The three ways are mixed out of the stances (HST in motion.js), as before; here is only how the arm and the blade get from one to the next. Everything else
// about him goes its own way, and a blow, a roll or anything else that has his arms cuts in at any time (HeroBlend).
const HARM = ['rh', 'sw', 're', 'x2'].flatMap(k => Array.from({ length: GROUPS[k].k }, (_, i) => GROUPS[k].o + i)); // what belongs to that arm
// x1: how far along the blade is, x2: how far the hand. All the rest is laid on top of whatever he is doing
const HEFTS = {};
{
  const none = { hip: [0, 0, 0], hipR: [0, 0, 0], ch: [0, 0, 0], hd: [0, 0, 0], rh: [0, 0, 0], sw: [0, 0], lh: [0, 0, 0] },
    way = (from, to, dur, keys, o) =>
      (HEFTS[from + to] = new Clip(from + to, dur, null, [[0, { ...none, x1: 0, x2: 0 }], ...keys, [dur, { ...none, x1: 1, x2: 1 }]], {
        lag: 0,
        ...o,
      }));
  // from behind him up on his shoulder: he goes down to it, heaves with his legs, and has the weight of it come down on the iron
  way(
    'trail',
    'rest',
    0.86,
    [
      [0.16, { x1: -0.13, x2: -0.05, hip: [-0.015, -0.06, 0.015], hipR: [3, -5, 3], ch: [8, -9, 5], hd: [-3, 5, -3], lh: [0.02, -0.03, -0.04] }],
      [
        0.34,
        {
          x1: 0.36,
          x2: 0.46,
          hip: [0.01, -0.016, 0.01],
          hipR: [0, 3, -2],
          ch: [-1, 4, -4],
          hd: [2, -2, -3],
          rh: [0, 0.03, 0.02],
          lh: [0.05, 0.04, 0.06],
        },
      ],
      [
        0.52,
        {
          x1: 1.16,
          x2: 1.0,
          hip: [0.012, 0.014, 0],
          hipR: [-1, 4, -3],
          ch: [-5, 7, -6],
          hd: [3, -4, -7],
          rh: [0, 0.06, 0.02],
          lh: [0.05, 0.06, 0.05],
        },
      ],
      [
        0.63,
        { x1: 0.99, x2: 1, hip: [-0.008, -0.036, 0], hipR: [1, 0, 2], ch: [4, -2, 3], hd: [-2, 1, -5], rh: [0, -0.012, 0], lh: [0.02, -0.02, 0] },
      ],
      [0.71, { x1: 1.035, x2: 1, hip: [0, -0.012, 0], ch: [1, 0, 0.5], hd: [0, 0, -2] }],
    ],
    { land: 0.61 },
  );
  // from before him: up on end in front of the shoulder, and over
  way(
    'front',
    'rest',
    0.92,
    [
      [
        0.15,
        {
          x1: -0.07,
          x2: -0.02,
          hip: [-0.008, -0.045, 0.01],
          hipR: [3, -3, 1],
          ch: [6, -4, 3],
          hd: [2, 0, 0],
          rh: [0, -0.02, 0],
          lh: [0.01, -0.02, 0.02],
        },
      ],
      [
        0.36,
        {
          x1: 0.4,
          x2: 0.5,
          hip: [0.006, 0.002, -0.01],
          hipR: [-1, 3, -2],
          ch: [-4, 5, -4],
          hd: [-3, -2, -1],
          rh: [0, 0.07, 0.06],
          lh: [0.03, 0.02, 0],
        },
      ],
      [
        0.52,
        {
          x1: 0.72,
          x2: 0.85,
          hip: [0.01, 0.01, -0.012],
          hipR: [-2, 4, -2],
          ch: [-6, 6, -5],
          hd: [-4, -3, -4],
          rh: [0, 0.095, 0.05],
          lh: [0.04, 0.04, 0],
        },
      ],
      [0.65, { x1: 1.0, x2: 1, hip: [-0.006, -0.03, 0], hipR: [1, 0, 1.5], ch: [3, -1, 3], hd: [1, 0, -6], rh: [0, 0.0, 0], lh: [0.02, -0.01, 0] }],
      [0.72, { x1: 0.965, x2: 1, hip: [0, -0.016, 0], ch: [1, 0, 1], hd: [0, 0, -4], rh: [0, 0.008, 0] }],
      [0.8, { x1: 1.0, x2: 1, hip: [0, -0.006, 0], hd: [0, 0, -2] }],
    ],
    { land: 0.64 },
  );
  // off his shoulder and forward: a push, and then it comes down by itself and has to be caught
  way('rest', 'front', 0.52, [
    [0.07, { x1: 0.02, x2: 0.05, hip: [0, 0.008, -0.01], hipR: [-1, 1, 0], ch: [-4, 2, -2], rh: [0, 0.03, 0.02], lh: [0, 0.01, 0] }],
    [
      0.2,
      { x1: 0.4, x2: 0.42, hip: [0.004, 0.006, 0], hipR: [0, 3, -1], ch: [-1, 5, -2], hd: [0, -3, 0], rh: [0, 0.07, 0.07], lh: [0.03, 0.03, -0.02] },
    ],
    [
      0.33,
      {
        x1: 1.0,
        x2: 0.96,
        hip: [-0.006, -0.035, 0.012],
        hipR: [2, -1, 1],
        ch: [6, -2, 2],
        hd: [-4, 1, 0],
        rh: [0, -0.02, 0.05],
        lh: [0.02, -0.01, 0.02],
      },
    ],
    [
      0.39,
      {
        x1: 1.07,
        x2: 1.03,
        hip: [-0.006, -0.05, 0.012],
        hipR: [2, -2, 1],
        ch: [7, -3, 2],
        hd: [-5, 2, 0],
        rh: [0, -0.03, 0.02],
        lh: [0.01, -0.02, 0.02],
      },
    ],
  ]);
  // off it sideways and down behind him, as he begins to run
  way('rest', 'trail', 0.46, [
    [
      0.1,
      { x1: -0.03, x2: 0.08, hip: [0, 0.006, 0], hipR: [0, 1, -1], ch: [-3, -2, -3], rh: [-0.075, 0.05, 0.01], sw: [17, 3], lh: [0.01, 0.02, 0] },
    ],
    [
      0.26,
      {
        x1: 0.76,
        x2: 0.76,
        hip: [-0.01, -0.02, 0],
        hipR: [1, -3, 3],
        ch: [3, -6, 6],
        hd: [0, 3, -2],
        rh: [-0.07, 0, 0],
        sw: [9, 0],
        lh: [0.03, 0.02, 0.04],
      },
    ],
    [
      0.35,
      {
        x1: 1.12,
        x2: 1.04,
        hip: [-0.01, -0.028, 0],
        hipR: [1, -3, 2],
        ch: [4, -6, 5],
        hd: [-1, 3, -2],
        rh: [-0.02, -0.02, -0.02],
        sw: [2, 0],
        lh: [0.02, 0, 0.03],
      },
    ],
  ]);
  // round his right side, low: it is let go past him, or comes past him when he stops, and he is turned a little either way
  way('front', 'trail', 0.56, [
    [0.12, { x1: 0.09, x2: 0.14, hip: [0, -0.012, 0.01], ch: [2, 3, 0], lh: [0, 0.01, 0.02] }],
    [
      0.35,
      { x1: 0.78, x2: 0.85, hip: [-0.012, -0.02, 0], hipR: [0, -5, 2], ch: [1, -9, 4], hd: [0, 6, -2], rh: [-0.05, 0, 0], lh: [0.03, 0.01, 0.05] },
    ],
    [
      0.46,
      { x1: 1.05, x2: 1.02, hip: [-0.008, -0.014, 0], hipR: [0, -4, 1], ch: [1, -7, 2], hd: [0, 5, -1], rh: [-0.03, 0, -0.01], lh: [0.02, 0, 0.03] },
    ],
  ]);
  way('trail', 'front', 0.76, [
    [
      0.14,
      { x1: 0.07, x2: 0.1, hip: [-0.008, -0.016, 0], hipR: [0, -4, 1], ch: [2, -6, 3], hd: [0, 4, 0], rh: [-0.03, 0, 0], lh: [0.02, 0.01, 0.02] },
    ],
    [0.3, { x1: 0.42, x2: 0.5, hip: [0, -0.026, 0], hipR: [1, 0, 1], ch: [3, 0, 1], hd: [0, 0, 0], rh: [-0.06, 0, 0.02], lh: [0.03, 0.01, 0] }],
    [
      0.45,
      {
        x1: 0.83,
        x2: 0.88,
        hip: [0.004, -0.032, 0],
        hipR: [1, 4, 0],
        ch: [3, 7, -1],
        hd: [-1, -4, 0],
        rh: [-0.03, -0.01, 0.03],
        lh: [0.03, 0.01, -0.03],
      },
    ],
    [
      0.59,
      {
        x1: 1.06,
        x2: 1.03,
        hip: [0.006, -0.03, 0.01],
        hipR: [1, 4, -1],
        ch: [4, 7, -2],
        hd: [-1, -5, 0],
        rh: [0, -0.01, 0.03],
        lh: [0.02, 0, -0.03],
      },
    ],
  ]);
}
class Heft {
  constructor(motion) {
    this.mo = motion;
    this.out = new Float32Array(NCH); // where the arm is, before breath, stride and the rest are laid on
    this.from = new Float32Array(NCH);
    this.to = new Float32Array(NCH);
    this.add = new Float32Array(NCH);
    this.on = null; // called in every picture while it is on its way: with one of HEFTS, and from when to when in it
    this.reset();
  }
  reset() {
    this.at = null;
    this.c = null; // on its way there, and how: one of HEFTS
    this.t = 0;
    this.wait = 0;
    this.over = false; // it went up on the shoulder over the top, and the angles still say so
    this.key = null;
    this.was = false;
  }
  // m: as HeroMotion.frame has it. ready: he is on his guard. weak: hurt or out of breath, 0..1
  wish(m, ready, weak) {
    const going = m.want > 0.1;
    if (m.dash || m.dark > 0.5) return 'trail'; // with the lantern under his cape he holds it back, where it catches no light
    if (weak > 0.5) return going ? 'trail' : 'front'; // he cannot lift it. He drags it, and leans on it
    if (!ready) return 'rest';
    return going && m.want > 2.5 && !m.lock ? 'trail' : 'front';
  }
  // the arm in one of the three ways, as the stances have it. w: how much of each there is
  way(o, at, w) {
    const lay = (b, k) => {
      if (k > 0) for (const i of HARM) o[i] += (b[i] - o[i]) * k;
    };
    if (at === 'rest') {
      lay(HST.calm_i, 1);
      lay(HST.calm_w, w.walk);
      lay(HST.calm_r, w.run);
      if (this.over) this.turn(o, 1);
    } else if (at === 'front') {
      lay(HST.guard_i, 1);
      lay(HST.hurt_i, w.U);
      lay(HST.spent_i, w.E * 0.9);
      lay(HST.guard_w, w.walk);
      if (w.lock) lay(HST.guard_r, w.run);
    } else {
      lay(HST.guard_r, 1);
      lay(HST.dash, w.dash);
      lay(HST.hurt_w, w.U * (1 - w.run));
      lay(HST.spent_w, w.E * 0.8 * (1 - w.run));
      if (w.D > 0) {
        const { D, low, walk, run } = w;
        lay(HST.dark_i, D);
        lay(HST.dark_h, D * low * (1 - walk));
        lay(HST.dark_w, D * walk);
        lay(HST.dark_r, D * run);
      }
    }
  }
  // the same direction, said the other way: lying back over his shoulder is also leaning forward, past the vertical
  turn(o, s) {
    const i = GROUPS.sw.o;
    o[i] += PI * s;
    o[i + 1] = PI - o[i + 1];
  }
  flip(s) {
    this.turn(this.out, s);
    this.mo.blend.turn(s);
  }
  // plain: something else is laid over his arms, which knows of only one way to say a direction
  go(to, plain) {
    const p = GROUPS.sw.o + 1,
      o = this.out,
      from = this.at;
    this.at = to;
    this.wait = 0;
    // between his guard and his shoulder it goes over the top, so that is how the angles have to run
    if (from === 'rest' && to === 'front' && !this.over && !plain) this.flip(1);
    if (to === 'trail' && this.over && o[p] > 1) this.flip(-1);
    this.over = to === 'rest' && !plain && cos(o[p - 1]) > 0;
    this.from.set(o);
    this.c = HEFTS[from + to];
    this.t = 0;
    this.mo.blend.switch(16);
  }
  // A: the pose so far, in which the arm is replaced. w: walk, run, dash, U (hurt), E (spent), D (in the dark), low (crouching), lock. laid: how much of him has a small thing to do
  apply(A, m, dt, ready, w, laid) {
    const to = this.wish(m, ready, max(w.U, w.E)),
      o = this.out,
      i0 = GROUPS.sw.o,
      whole = !!m.clip && !(m.upper > 0);
    // a move begins, has him, or is over: HeroBlend sees to it, and nobody sees what is changed here. The same under a drink or a small thing he does
    if (this.at === null || whole || this.was || (m.clip && m.key !== this.key) || (m.clip ? m.upper : laid) > 0.98) {
      this.at = to;
      this.c = null;
      this.over = false;
      this.wait = 0;
    } else if (to !== this.at) {
      // a moment's thought first, so that a flick of the stick does not have it in the air
      const patience = this.at === 'trail' ? (to === 'rest' && m.want > 0.1 ? 0.3 : 0.12) : to === 'trail' && !m.dash ? 0.08 : 0;
      if ((this.wait += dt) > patience) this.go(to, !!m.clip || laid > 0);
    } else this.wait = 0;
    this.was = whole;
    this.key = m.key;
    const c = this.c,
      b = this.to;
    this.way(b, this.at, w);
    if (!c) for (const i of HARM) A[i] = o[i] = b[i];
    else {
      const add = this.add,
        a = this.from,
        t = this.t;
      this.t += dt;
      add.fill(0);
      c.eval(this.t, add);
      const u = add[GROUPS.x1.o],
        h = add[GROUPS.x2.o];
      add[GROUPS.x1.o] = add[GROUPS.x2.o] = 0;
      for (const i of HARM) o[i] = a[i] + (b[i] - a[i]) * (i === i0 || i === i0 + 1 ? u : h);
      if (this.on) this.on(c.name, t, this.t);
      if (this.t >= c.dur) {
        this.c = null;
        if (this.over) {
          this.over = false;
          this.flip(-1);
          this.mo.blend.switch(16);
        }
      }
      for (const i of HARM) A[i] = o[i];
      for (let i = 0; i < NCH; i++) A[i] += add[i];
    }
  }
}

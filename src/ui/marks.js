// ───────────────────────── marks: all that moves over the picture, on small sheets of its own ─────────────────────────
// Life, breath, the foes' bars, the eyes over those that listen, the needle, and what the thumbs hold. As elements of the page each of them made Safari
// lay out and paint a sheet as large as the screen in the same turn as the picture. Here each is a small canvas (a Plate) in #plates, under the page and
// over the picture, with a layer of its own: as fine as the screen itself, however coarse the picture is drawn, and painted again only when what it shows
// has moved by a point of the screen. What follows a creature is moved by its transform alone, which neither lays out nor paints.
// The elements #hp, #st, .gauge, .stk only say where a gauge lies (measure). What stands still and is read stays in the page.
//   Marks.stale = 1      the page has moved: ask it again where things lie, once, at the next picture
class Plate {
  // paint(c, p): draws p.s into c, in points, from the middle or from the corner, as it likes
  constructor(paint, over) {
    this.el = document.createElement('canvas');
    this.c = this.el.getContext('2d');
    this.paint = paint;
    this.s = new Float64Array(8); // what it shows. Nothing is painted while these stay the same
    this.was = new Float64Array(8).fill(-1);
    this.w = this.h = this.x = this.y = 0;
    this.on = false;
    this.el.style.visibility = 'hidden';
    $(over ? '#glow' : '#plates').appendChild(this.el);
  }
  size(w, h) {
    w = Math.ceil(w);
    h = Math.ceil(h);
    const d = Marks.dpr;
    if (this.w === w && this.h === h && this.d === d) return;
    this.w = w;
    this.h = h;
    this.d = d;
    this.el.width = w * d;
    this.el.height = h * d;
    this.el.style.width = w + 'px';
    this.el.style.height = h + 'px';
    this.was[0] = NaN;
  }
  // its upper left corner, on whole points of the screen: there its edges are sharpest
  at(x, y) {
    const d = this.d;
    x = round(x * d) / d;
    y = round(y * d) / d;
    if (this.x === x && this.y === y) return;
    this.x = x;
    this.y = y;
    this.el.style.transform = `translate3d(${x.toFixed(3)}px,${y.toFixed(3)}px,0)`;
  }
  show(on) {
    if (this.on === on) return;
    this.on = on;
    this.el.style.visibility = on ? '' : 'hidden';
  }
  // a: how much of it is there; the rest is what it shows
  put(a, b = 0, c = 0, d = 0, e = 0, f = 0, g = 0, h = 0) {
    const on = a > 0.004 && this.w > 0;
    this.show(on);
    if (!on || !this.c) return;
    const s = this.s,
      w = this.was;
    s[0] = a; s[1] = b; s[2] = c; s[3] = d; s[4] = e; s[5] = f; s[6] = g; s[7] = h;
    let same = true;
    for (let i = 0; i < 8; i++) if (w[i] !== s[i]) (same = false), (w[i] = s[i]);
    if (same) return;
    const x = this.c;
    x.setTransform(this.d, 0, 0, this.d, 0, 0);
    x.clearRect(0, 0, this.w, this.h);
    x.globalAlpha = a;
    this.paint(x, s);
  }
}
// the ways to paint
const Ink = {
  // the plate cut like a prow at both ends
  prow(c, x, y, w, h, t) {
    c.beginPath();
    c.moveTo(x, y + h / 2);
    c.lineTo(x + t, y);
    c.lineTo(x + w - t, y);
    c.lineTo(x + w, y + h / 2);
    c.lineTo(x + w - t, y + h);
    c.lineTo(x + t, y + h);
    c.closePath();
  },
  ramp(c, x0, y0, x1, y1, stops) {
    const g = c.createLinearGradient(x0, y0, x1, y1);
    for (let i = 0; i < stops.length; i += 2) g.addColorStop(stops[i], stops[i + 1]);
    return g;
  },
  BACK: [0, '#02080acc', 1, '#071417b3'],
  FILL: [
    [0, '#ffe0ad', 0.42, '#ee9440', 1, '#a84c18'], // his
    [0, '#eafcff', 0.42, '#72c5d6', 1, '#28697f'], // a keeper's
    [0, '#ffd3da', 0.45, '#d9466b', 1, '#7a1636'], // when it has changed
    [0, '#f0a08f', 1, '#b8402f'], // a foe's
  ],
  // v: life, g: the pale part behind it, both 0..1
  gauge(c, x, y, w, h, v, g, k, a = c.globalAlpha) {
    const t = h * 0.62,
      i = 2.5,
      W = w - 2 * i,
      H = h - 2 * i;
    this.prow(c, x, y, w, h, t);
    c.fillStyle = this.ramp(c, 0, y, 0, y + h, this.BACK);
    c.fill();
    c.save();
    this.prow(c, x + i, y + i, W, H, t * 0.72);
    c.clip();
    if (g > 0) {
      c.globalAlpha = a * 0.8;
      c.fillStyle = '#f1e2bf';
      c.fillRect(x + i, y + i, W * g, H);
      c.globalAlpha = a;
    }
    if (v > 0) {
      c.fillStyle = this.ramp(c, 0, y + i, 0, y + i + H, this.FILL[k]);
      c.fillRect(x + i, y + i, W * v, H);
    }
    c.restore();
    c.fillStyle = '#02080a8c';
    for (let n = 1; n < 10; n++) c.fillRect(x + (w * n) / 10 - 1, y + h * 0.55, 1, h * 0.45);
  },
  // the line that fills from the middle as its balance goes
  line(c, x, y, w, h, v, due, wide) {
    if (!(v > 0)) return;
    const l = x - (w * v) / 2,
      W = w * v,
      A = c.globalAlpha;
    if (due) {
      c.save();
      c.shadowColor = '#ff9d3c8c';
      c.shadowBlur = 5 * Marks.dpr;
      c.fillStyle = '#ff9d3c8c';
      c.fillRect(l, y - 0.5, W, h + 1);
      c.restore();
    }
    c.globalAlpha = A * (due ? 1 : wide ? 0.9 : 0.75);
    const q = due ? '#fff1c8' : '#f6e6b0',
      o = due ? '#ffb45a00' : '#f6e6b000';
    c.fillStyle = this.ramp(c, l, 0, l + W, 0, wide ? [0, o, 0.5, q, 1, o] : [0, o, 0.18, q, 0.82, q, 1, o]);
    c.fillRect(l, y, W, h);
    c.globalAlpha = A;
  },
  // a ball of light
  pearl(c, x, y, r, a, b, d) {
    const g = c.createRadialGradient(x - 0.28 * r, y - 0.4 * r, 0, x - 0.28 * r, y - 0.4 * r, 1.88 * r);
    g.addColorStop(0, a);
    g.addColorStop(0.35, b);
    g.addColorStop(1, d);
    c.save();
    c.shadowColor = '#000a';
    c.shadowBlur = 6 * Marks.dpr;
    c.fillStyle = g;
    c.beginPath();
    c.arc(x, y, r, 0, TAU);
    c.fill();
    c.restore();
  },
};
const Marks = {
  stale: 1,
  dpr: 3,
  k: { hud: 0, boss: 0, foe: [0, 0, 0], eye: [0, 0, 0, 0] }, // how far each has faded in
  hp: { x: 0, y: 0, w: 0, h: 0 }, st: { x: 0, y: 0, w: 0, h: 0 }, boss: { x: 0, y: 0, w: 0, h: 0 }, bossLine: { x: 0, y: 0, w: 0, h: 0 }, ring: { x: 0, y: 0, w: 0, h: 0 },
  // three bars: over whom, what is left of its life, the pale part, how far its balance has gone, whether one heavy strike more will do it
  foe: [0, 1, 2].map(() => ({ f: null, hp: 0, ghost: 0, s: 0, due: false })),
  eye: [0, 1, 2, 3].map(() => ({ on: false, x: 0, y: 0, z: 1, k: 0, r: 0, c: 0, dx: 0 })),
  press: [], // one for every button: { x, y, r, on, k }
  turn: 0,
  shake: 0,
  heal: 0,
  M: 16, // room round the gauges for their glow
  into(o, e) {
    const b = Stage.box(e);
    o.x = b.x; o.y = b.y; o.w = b.w; o.h = b.h;
  },
  make() {
    const M = this.M;
    this.P = {
      me: new Plate((c, s) => {
        const { hp, st } = this,
          glow = s[5];
        if (glow > 0) {
          c.save();
          c.shadowColor = '#f3ad58';
          c.shadowBlur = 14 * this.dpr;
          c.globalAlpha = s[0] * glow;
          Ink.prow(c, M, M, hp.w, hp.h, hp.h * 0.62);
          c.fillStyle = '#f3ad58';
          c.fill();
          c.restore();
        }
        Ink.gauge(c, M, M, hp.w, hp.h, s[1], s[2], 0);
        if (glow > 0) {
          c.save();
          c.globalCompositeOperation = 'lighter';
          c.globalAlpha = s[0] * glow * 0.3;
          Ink.prow(c, M + 2.5, M + 2.5, (hp.w - 5) * s[1], hp.h - 5, 3);
          c.fillStyle = '#ffd9a0';
          c.fill();
          c.restore();
        }
        // the line: it pays out as he tires, and the lead comes home as he breathes
        const x = M + st.x - hp.x,
          y = M + st.y - hp.y + st.h / 2,
          low = s[4];
        c.fillStyle = '#ddd6c44d';
        c.fillRect(x - 0.5, y - 2, st.w + 1, 4);
        c.clearRect(x, y - 1.5, st.w, 3);
        c.fillStyle = '#02080ab3';
        c.fillRect(x, y - 1.5, st.w, 3);
        if (s[3] > 0) {
          c.fillStyle = low ? '#cf5a49' : Ink.ramp(c, x, 0, x + st.w * s[3], 0, [0, '#4fa79b', 1, '#bdf0e2']);
          c.fillRect(x, y - 1, st.w * s[3], 2);
        }
        low ? Ink.pearl(c, x + st.w * s[3], y, 4.5, '#fff', '#f0a08f', '#a53a2b') : Ink.pearl(c, x + st.w * s[3], y, 4.5, '#fff', '#c9f5e8', '#4c9c90');
      }),
      boss: new Plate((c, s) => {
        const b = this.boss;
        Ink.gauge(c, 1, 1, b.w, b.h, s[1], s[2], s[4]);
        Ink.line(c, 1 + b.w / 2, 1 + this.bossLine.y - b.y, b.w * 0.86, 2, s[3], 0, 1);
      }),
      needle: new Plate((c, s) => {
        const z = this.ring.w / 40;
        c.translate(this.ring.w / 2 + 6, this.ring.w / 2 + 6);
        c.scale(z, z);
        c.save();
        c.shadowColor = '#0009';
        c.shadowBlur = 3 * this.dpr;
        c.shadowOffsetY = this.dpr;
        c.lineWidth = 1.2;
        c.strokeStyle = '#e1cb98';
        c.fillStyle = '#001519bc';
        c.beginPath();
        c.arc(0, 0, 18, 0, TAU);
        c.fill();
        c.stroke();
        c.restore();
        c.rotate(s[1]);
        c.beginPath();
        c.moveTo(0, -16);
        c.lineTo(7, 7);
        c.lineTo(0, 3);
        c.lineTo(-7, 7);
        c.closePath();
        c.lineWidth = 1.25;
        c.fillStyle = '#ffca78';
        c.strokeStyle = '#ffedc9';
        c.fill();
        c.stroke();
      }),
      stick: [0, 1].map(i => new Plate((c, s) => this.stick(c, s, Input.sticks[i].r))),
      foe: this.foe.map(() => new Plate((c, s) => {
        Ink.gauge(c, 7, 7, 76, 7, s[1], s[2], 3);
        Ink.line(c, 45, 16, 63.84, 1.5, s[3], s[4], 0);
      })),
      eye: this.eye.map(() => new Plate((c, s) => {
        const [, k, z, r, dx, w] = s;
        c.translate(28, 20);
        c.scale(z, z);
        c.translate(-20, -12);
        c.lineJoin = 'round';
        c.lineWidth = 1.7;
        c.shadowColor = '#0008';
        c.shadowBlur = 3 * this.dpr;
        c.strokeStyle = ['#9fdcec', '#ffc36b', '#ff7a52'][w];
        c.fillStyle = w > 1 ? '#3a0d0699' : '#04141b99';
        c.beginPath();
        c.moveTo(3, 12);
        c.quadraticCurveTo(20, 12 - 21 * k, 37, 12);
        c.quadraticCurveTo(20, 12 + 15 * k, 3, 12);
        c.closePath();
        c.fill();
        c.stroke();
        c.shadowColor = '#0000';
        c.fillStyle = w > 1 ? '#ffe9d6' : c.strokeStyle;
        c.beginPath();
        c.arc(20 + dx, 12, r, 0, TAU);
        c.fill();
      })),
      press: this.press.map((b, i) => new Plate(c => {
        const r = this.press[i].r;
        c.beginPath();
        c.arc(r + 2, r + 2, r - 0.5, 0, TAU);
        c.fillStyle = '#f3ad586b';
        c.strokeStyle = '#f3ad58';
        c.fill();
        c.stroke();
      }, 1)),
    };
    for (const p of [...this.P.foe]) p.size(90, 24);
    for (const p of this.P.eye) p.size(56, 40);
  },
  // the ring and the knob of a stick. Both are pictures made once for their size, so that a thumb on its way costs two copies
  stick(c, s, r) {
    const K = (this.kept_ ||= new Map()),
      d = this.dpr,
      m = r * 1.32 + 2,
      of = (key, h, draw) => {
        let e = K.get(key);
        if (!e) {
          if (K.size > 12) K.clear();
          e = document.createElement('canvas');
          e.width = e.height = Math.ceil(2 * h * d);
          const x = e.getContext('2d');
          x.scale(d, d);
          x.translate(h, h);
          draw(x);
          K.set(key, e);
        }
        c.drawImage(e, m - h, m - h, e.width / d, e.height / d);
      },
      disc = (x, R) => (x.beginPath(), x.arc(0, 0, R, 0, TAU));
    of(`ring ${r} ${s[1]} ${d}`, r + 1, x => {
      const g = x.createRadialGradient(0, 0, 0, 0, 0, r * Math.SQRT2);
      g.addColorStop(0.38, '#0a171926');
      g.addColorStop(1, '#0a171985');
      x.fillStyle = g;
      disc(x, r);
      x.fill();
      x.strokeStyle = s[1] ? '#ddd6c4a0' : '#ddd6c455';
      x.lineWidth = 1;
      disc(x, r - 0.5);
      x.stroke();
      // sixteen marks, each one degree wide
      x.globalAlpha = 0.4;
      x.strokeStyle = '#ddd6c4';
      x.lineWidth = 7;
      for (let i = 0; i < 16; i++) {
        const a = i * 22.5 * D2R - PI / 2;
        x.beginPath();
        x.arc(0, 0, r - 8.5, a, a + D2R);
        x.stroke();
      }
    });
    c.translate(s[2], s[3]);
    const q = r * 0.44;
    of(`knob ${r} ${d}`, q + 1, x => {
      const g = x.createRadialGradient(-0.24 * q, -0.36 * q, 0, -0.24 * q, -0.36 * q, 1.84 * q);
      g.addColorStop(0, '#ddd6c4a0');
      g.addColorStop(0.6, '#ddd6c440');
      g.addColorStop(1, '#ddd6c425');
      x.fillStyle = g;
      disc(x, q);
      x.fill();
      x.strokeStyle = '#ddd6c480';
      x.lineWidth = 1;
      disc(x, q - 0.5);
      x.stroke();
    });
  },
  measure() {
    const E = UI.el;
    this.stale = 0;
    this.dpr = clamp(devicePixelRatio || 1, 1, 3);
    if (!this.P) this.make();
    const { P, M } = this;
    this.into(this.hp, E.hp);
    this.into(this.st, E.st);
    this.into(this.boss, E.boss.children[1]);
    this.into(this.bossLine, E.boss.lastElementChild);
    this.into(this.ring, E.needle.firstElementChild);
    const { hp, st, boss, bossLine: l, ring } = this;
    if (hp.w) P.me.size(max(hp.w, st.w + st.x - hp.x) + 2 * M, st.y + st.h - hp.y + 2 * M);
    if (boss.w) P.boss.size(boss.w + 2, l.y + 3 - boss.y + 2);
    if (ring.w) P.needle.size(ring.w + 12, ring.w + 12);
    for (const p of P.foe) p.size(90, 24);
    for (const p of P.eye) p.size(56, 40);
    P.boss.at(boss.x - 1, boss.y - 1);
    P.needle.at(ring.x - 6, ring.y - 6);
    this.press.forEach((b, i) => {
      P.press[i].size(2 * b.r + 4, 2 * b.r + 4);
      P.press[i].at(b.x - b.r - 2, b.y - b.r - 2);
    });
    Input.sticks.forEach((o, i) => P.stick[i].size(2 * (o.r * 1.32 + 2), 2 * (o.r * 1.32 + 2)));
    for (const p of [P.me, P.boss, P.needle, ...P.stick, ...P.foe, ...P.eye, ...P.press]) p.was[0] = NaN;
  },
  // once a turn: what fades, fades, and every bar learns what it has to say
  step(dt) {
    const K = this.k,
      go = (v, on, s) => (on ? min(1, v + dt / s) : max(0, v - dt / s)),
      free = G.mode === 'play' && !G.cut;
    K.hud = go(K.hud, UI.hudOn, 0.4);
    K.boss = go(K.boss, !!UI.bf, 0.6);
    const M = free ? G.marked() : null;
    for (let i = 0; i < 3; i++) {
      const o = this.foe[i],
        f = M && M[i];
      if (f) {
        o.f = f;
        o.hp = sat(f.hp / f.maxHp);
        o.ghost = sat(f.ghost / f.maxHp);
        o.s = f.open > 0 ? 1 : sat(f.stance / f.stanceMax);
        o.due = f.open > 0 || f.stanceMax - f.stance <= HC.H2.poise * G.player.mods.poise; // one heavy strike more will do it
      }
      K.foe[i] = go(K.foe[i], !!f, 0.2);
      if (!f && !K.foe[i]) o.f = null;
    }
    for (let i = 0; i < 4; i++) K.eye[i] = go(K.eye[i], this.eye[i].on, 0.15);
    for (const b of this.press) b.k = b.on ? 1 : max(0, b.k - dt / 0.15);
    this.shake = max(0, this.shake - dt / 0.35);
    this.heal = max(0, this.heal - dt / 0.9);
  },
  // with every picture, from the eye that drew it
  draw() {
    if (!UI.el || Perf.off.page || (G.mode === 'title' && !this.k.hud)) return;
    if (this.stale) this.measure();
    const { P, k: K, hp, st } = this,
      p = G.player,
      a = p ? K.hud : 0,
      d = this.dpr,
      see = Input.touch && UI.live ? Opt.get('btnSee') : 0,
      fine = (v, w) => round(v * w * d) / (w * d); // to a point of the screen
    for (let i = 0; i < this.press.length; i++) P.press[i].put(this.press[i].k * see);
    for (let i = 0; i < 2; i++) {
      const o = Input.sticks[i],
        S = o.S;
      if (!see || !S) {
        P.stick[i].show(false);
        continue;
      }
      const on = S.id !== null,
        m = o.r * 1.32 + 2,
        t = o.r * 2 * o.m;
      P.stick[i].at((on ? S.ox : o.cx) - m, (on ? S.oy : o.cy) - m);
      P.stick[i].put(see, on ? 1 : 0, round(S.x * t * d) / d, round(S.y * t * d) / d);
    }
    if (hp.w) {
      const v = p ? sat(p.st / (p.maxSt || 100)) : 0,
        s = this.shake;
      P.me.at(hp.x - this.M - (s ? 6 * sin((1 - s) * TAU) : 0), hp.y - this.M);
      P.me.put(a, fine(sat(p.hp / p.maxHp), hp.w), fine(sat(p.ghost / p.maxHp), hp.w), fine(v, st.w), v < 0.12 ? 1 : 0, this.heal ? sin(PI * sqrt(1 - this.heal)) : 0);
    }
    if (UI.bf) this.bf = UI.bf;
    const f = this.bf,
      w = this.boss.w;
    if (f && w) P.boss.put(a * K.boss, fine(sat(f.hp / f.maxHp), w), fine(sat(f.ghost / f.maxHp), w), fine(f.open > 0 ? 1 : sat(f.stance / f.stanceMax), w), f.phase2 ? 2 : 1);
    const V = R.cam.VP;
    for (let i = 0; i < 3; i++) {
      const o = this.foe[i];
      let on = false;
      if (o.f && a * K.foe[i] > 0) {
        const h = G.headOf(o.f),
          x = h[0], y = h[1] + 0.48, z = h[2],
          w = V[3] * x + V[7] * y + V[11] * z + V[15],
          u = (V[0] * x + V[4] * y + V[8] * z + V[12]) / w;
        if ((on = w > 0 && abs(u) < 1.1)) {
          P.foe[i].at((u * 0.5 + 0.5) * Stage.w - 45, (0.5 - ((V[1] * x + V[5] * y + V[9] * z + V[13]) / w) * 0.5) * Stage.h - 7);
          P.foe[i].put(a * K.foe[i], fine(o.hp, 76), fine(o.ghost, 76), fine(o.s, 64), o.due ? 1 : 0);
        }
      }
      if (!on) P.foe[i].show(false);
    }
    for (let i = 0; i < 4; i++) {
      const e = this.eye[i];
      if (K.eye[i]) P.eye[i].at(e.x - 28, e.y - 20);
      P.eye[i].put(a * K.eye[i], round(e.k * 40) / 40, round(e.z * 25) / 25, round(e.r * 6) / 6, round(e.dx * 3) / 3, e.c);
    }
    P.needle.put(UI.el.needle.hidden || !this.ring.w ? 0 : a, round(this.turn * 60) / 60);
  },
};

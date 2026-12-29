// ───────────────────────── input: keyboard + mouse, gamepad, twin touch sticks ─────────────────────────
const Stage = {
  w: 1,
  h: 1,
  rot: false,
  el: null,
  fit() {
    const W = document.documentElement.clientWidth,
      H = document.documentElement.clientHeight,
      r = this.rot && W < H;
    this.w = r ? H : W;
    this.h = r ? W : H;
    const s = this.el.style;
    s.width = this.w + 'px';
    s.height = this.h + 'px';
    s.transform = r ? `translateX(${W}px) rotate(90deg)` : 'none';
    this.r = r;
    this.W = W;
    const m = min(this.w, this.h),
      c = { port: this.w < this.h, wide: this.w >= this.h, low: this.h < 520, big: m >= 700, small: m < 520, rot: r };
    for (const k in c) document.body.classList.toggle(k, c[k]);
    // one measure for everything: 17 px on a phone held at arm's length, more on a desk or across a room
    document.documentElement.style.fontSize = ((m < 375 ? 16 : min(24, 17 + max(0, m - 430) * 0.0055)) * Opt.get('text')).toFixed(2) + 'px';
  },
  pt(e) {
    return this.r ? [e.clientY, this.W - e.clientX] : [e.clientX, e.clientY];
  },
  // where an element lies, in the stage's own directions
  box(e) {
    const q = e.getBoundingClientRect();
    return this.r ? { x: q.top, y: this.W - q.right, w: q.height, h: q.width } : { x: q.left, y: q.top, w: q.width, h: q.height };
  },
};
const Input = {
  keys: {},
  q: [],
  touch: false,
  auto: false, // under a thumb the nearest foe is watched without asking
  mdx: 0,
  mdy: 0,
  L: { id: null, x: 0, y: 0, ox: 0, oy: 0 }, // the thumb that walks
  R: { id: null, x: 0, y: 0, ox: 0, oy: 0 }, // the thumb that looks and strikes
  hv: false, // the anchor is held up
  held: {}, // buttons that are down, by action
  sens: 1,
  padPrev: [],
  catch: null, // settings: the next key goes here
  ACT: { atk: 1, heavy: 1, roll: 1, flare: 1, cast: 1, heal: 1, lock: 1, use: 1 },
  push(a) {
    this.q.push(a);
    if (this.q.length > 4) this.q.shift();
  },
  take() {
    return this.q.splice(0);
  },
  // an action's button goes down and comes up, whatever it is a button on
  down(a) {
    this.held[a] = 1;
    if (a === 'heavy') {
      if (this.hv && Opt.get('charge') === 'tap') {
        this.hv = false; // the second tap lets it fall
        return;
      }
      this.hv = true;
      this.hvT = 0;
    }
    this.push(a);
  },
  up(a) {
    this.held[a] = 0;
    if (a === 'heavy' && Opt.get('charge') !== 'tap') this.hv = false;
  },
  // everything is let go of
  let() {
    for (const k in this.keys) this.keys[k] = 0;
    this.hv = this.ran = false;
    this.held = {};
    this.q.length = 0;
    this.mdx = this.mdy = 0;
    for (const o of this.sticks) if (o.S) this.rest(o);
  },
  buzz(ms) {
    if (!Opt.get('buzz')) return;
    try {
      if (this.dev === 'pad') {
        const g = this.padNow();
        if (g && g.vibrationActuator)
          g.vibrationActuator
            .playEffect('dual-rumble', { duration: ms * 2, strongMagnitude: min(1, ms / 60), weakMagnitude: min(1, ms / 30) })
            .catch(() => {});
      } else if (this.touch && navigator.vibrate) navigator.vibrate(ms);
    } catch (e) {}
  },
  init(cv) {
    const K = this.keys,
      also = { KeyQ: 'flare', KeyL: 'lock', Enter: 'use' };
    addEventListener('keydown', e => {
      if (e.metaKey || e.ctrlKey) return;
      const c = e.code,
        menu = Layer.root();
      if (this.catch) {
        e.preventDefault();
        this.catch(c);
        return;
      }
      if (/^(Space|Arrow|Enter)/.test(c) || (c === 'Tab' && !menu)) e.preventDefault();
      if (e.repeat && !(menu && /^Arrow/.test(c))) return;
      K[c] = 1;
      this.device('key');
      if (UI.key(c)) return;
      if (G.player && G.player.dead) return void G.hurry();
      const a = Opt.act[c] || also[c];
      if (this.ACT[a]) this.down(a);
      if (a === 'run' && Opt.get('run') === 'tap') this.ran = !this.ran;
    });
    addEventListener('keyup', e => {
      K[e.code] = 0;
      const a = Opt.act[e.code] || also[e.code];
      if (this.ACT[a]) this.up(a);
    });
    addEventListener('blur', () => this.let());
    cv.addEventListener('contextmenu', e => e.preventDefault());
    this.cv = cv;
    cv.addEventListener('mousedown', e => {
      if (this.touch && !e.isTrusted) return;
      if (performance.now() - (this.lastTouch || -1e4) < 900) return;
      this.device('key');
      document.body.classList.remove('nav');
      if (G.mode !== 'play' || Layer.top) return;
      if (document.pointerLockElement !== cv && !this.noLock) {
        try {
          const r = cv.requestPointerLock();
          if (r && r.catch)
            r.catch(() => {
              this.noLock = 1;
            });
        } catch (x) {
          this.noLock = 1;
        }
      }
      if (e.button === 1) e.preventDefault();
      this.down(['atk', 'lock', 'heavy'][e.button] || 'atk');
    });
    addEventListener('mouseup', e => {
      const a = ['atk', 'lock', 'heavy'][e.button];
      if (a) this.up(a);
    });
    document.addEventListener('pointerlockerror', () => {
      this.noLock = 1;
    });
    addEventListener('mousemove', e => {
      if (performance.now() - (this.lastTouch || -1e4) < 900) return;
      this.mdx += e.movementX || 0;
      this.mdy += e.movementY || 0;
      this.px = e.clientX / innerWidth;
    });
    addEventListener(
      'wheel',
      e => {
        if (G.mode === 'play' && !Layer.top) this.push('lock');
      },
      { passive: true },
    );
  },
  device(d) {
    const t = d === 'touch';
    if (this.dev === d) return;
    this.dev = d;
    if (t) this.touch = true;
    else if (d === 'key' && !matchMedia('(pointer:coarse)').matches) this.touch = false;
    this.auto = !!(this.touch && Opt.get('aim'));
    document.body.classList.toggle('touch', this.touch);
    if (t) document.body.classList.remove('nav');
    UI.device && UI.device(d);
  },
  rest(o) {
    o.S.id = null;
    o.S.x = o.S.y = 0;
  },
  // Where a stick lies (UI.lay). m: how far its knob goes, in widths of the ring. Drawn by ui/marks.js
  sticks: [
    { S: null, m: 0.42, cx: 0, cy: 0, r: 1 },
    { S: null, m: 0.426, cx: 0, cy: 0, r: 1 },
  ],
  place(i, at) {
    const o = this.sticks[i];
    o.cx = at.x;
    o.cy = at.y;
    o.r = at.r;
  },
  // Sticks and buttons live in #touch. A finger's events only write numbers down: nothing here asks the page or changes it, the next picture shows them
  bindTouch(root) {
    const A = this.sticks,
      B = [...root.querySelectorAll('[data-a]')],
      ids = B.map(() => null);
    A[0].S = this.L;
    A[1].S = this.R;
    const mv = (o, x, y) => {
      const m = o.r * 2 * o.m,
        dx = x - o.S.ox,
        dy = y - o.S.oy,
        k = 1 / max(m, hypot(dx, dy));
      o.S.x = dx * k;
      o.S.y = dy * k;
    };
    root.addEventListener('pointerdown', e => {
      this.lastTouch = performance.now();
      if (e.pointerType !== 'mouse') this.device('touch');
      if (G.mode !== 'play') return;
      const b = e.target.closest('[data-a]');
      e.preventDefault();
      const [x, y] = Stage.pt(e);
      if (b) {
        const i = B.indexOf(b);
        ids[i] = e.pointerId;
        if (Marks.press[i]) Marks.press[i].on = true;
        try {
          b.setPointerCapture(e.pointerId);
        } catch (x) {}
        this.down(b.dataset.a);
        return;
      }
      const walks = Opt.get('hand') === 'left' ? x > Stage.w * 0.54 : x < Stage.w * 0.46,
        o = walks ? A[0] : A[1];
      if (o.S.id !== null) return;
      o.S.id = e.pointerId;
      const far = hypot(x - o.cx, y - o.cy) > o.r * 1.5;
      o.S.ox = far ? x : o.cx;
      o.S.oy = far ? y : o.cy;
      mv(o, x, y);
      try {
        root.setPointerCapture(e.pointerId);
      } catch (x) {}
    });
    root.addEventListener('pointermove', e => {
      this.lastTouch = performance.now();
      const o = A[0].S.id === e.pointerId ? A[0] : A[1].S.id === e.pointerId ? A[1] : null;
      if (o) Stage.r ? mv(o, e.clientY, Stage.W - e.clientX) : mv(o, e.clientX, e.clientY);
    }, { passive: true });
    const up = e => {
      this.lastTouch = performance.now();
      for (const o of A) if (o.S.id === e.pointerId) this.rest(o);
      for (let i = 0; i < B.length; i++)
        if (ids[i] === e.pointerId) {
          ids[i] = null;
          if (Marks.press[i]) Marks.press[i].on = false;
          this.up(B[i].dataset.a);
        }
    };
    root.addEventListener('pointerup', up);
    root.addEventListener('pointercancel', up);
    root.addEventListener('touchstart', e => e.preventDefault(), { passive: false });
  },
  padNow() {
    try {
      const l = [...(navigator.getGamepads ? navigator.getGamepads() : [])].filter(p => p && p.connected);
      return l.find(p => p.mapping === 'standard') || l[0] || null;
    } catch (e) {
      return null;
    }
  },
  pad() {
    const g = this.padNow();
    if (!g) return null;
    const b = g.buttons.map(x => x.pressed),
      was = this.padPrev,
      hit = i => b[i] && !was[i],
      left = i => !b[i] && was[i];
    if (b.some(Boolean) || g.axes.some(a => abs(a) > 0.4)) this.device('pad');
    for (const [i, a] of [
      [5, 'atk'],
      [7, 'heavy'],
      [4, 'flare'],
      [6, 'cast'],
      [2, 'heal'],
      [11, 'lock'],
    ]) {
      if (hit(i)) this.down(a);
      if (left(i)) this.up(a);
    }
    if (hit(1)) this.rollT = performance.now();
    if (left(1) && performance.now() - this.rollT < 260) this.push('roll');
    if (hit(10)) this.ran = !this.ran;
    if (hit(0)) {
      this.push('use');
      if (UI.key('Enter')) this.q.length = 0;
    }
    this.padPrev = b;
    if (hit(9)) UI.key('Escape');
    if (hit(8) && UI.chart && G.mode === 'play' && !G.cut) UI.chart();
    const dz = v => (abs(v) < 0.16 ? 0 : v);
    return { lx: dz(g.axes[0]), ly: dz(g.axes[1]), rx: dz(g.axes[2]), ry: dz(g.axes[3]), run: b[1] && performance.now() - this.rollT > 220 };
  },
  read(dt, camYaw) {
    const K = this.keys,
      C = Opt.code,
      // Layer.poll owns the pad while reading. Processing that same A press
      // here would advance twice, sometimes choosing the first reply.
      p = Layer.top ? null : this.pad(); // a press may itself open a layer
    if (Layer.top) {
      // somebody is talking, or something is being read: the hero stands still
      this.q.length = 0;
      this.mdx = this.mdy = 0;
      return { mag: 0, yaw: camYaw, run: false, heavyHeld: false, atkHeld: false, castHeld: false, flareHeld: false, cx: 0, cy: 0, cxr: 0 };
    }
    let x = (K[C.right] ? 1 : 0) - (K[C.left] ? 1 : 0),
      y = (K[C.fore] ? 1 : 0) - (K[C.back] ? 1 : 0),
      cx = 0,
      cy = 0;
    const flip = Opt.get('run') === 'tap';
    let run = !flip && (K[C.run] || (C.run === 'ShiftLeft' && K.ShiftRight));
    if (x && y) {
      x *= 0.7071;
      y *= 0.7071;
    }
    if (K.AltLeft) {
      x *= 0.4;
      y *= 0.4;
    }
    const s = 0.0024 * this.sens;
    cx -= this.mdx * s;
    cy += this.mdy * s * 0.8;
    this.mdx = this.mdy = 0;
    if (this.noLock && this.px !== undefined && G.mode === 'play' && !this.touch) {
      if (this.px > 0.97) cx -= 1.6 * dt;
      if (this.px < 0.03) cx += 1.6 * dt;
    }
    cx += ((K.ArrowLeft ? 1 : 0) - (K.ArrowRight ? 1 : 0)) * 2.4 * dt;
    cy += ((K.ArrowDown ? 1 : 0) - (K.ArrowUp ? 1 : 0)) * 1.2 * dt;
    const L = this.L,
      Rr = this.R;
    if (L.id !== null) {
      x = L.x;
      y = -L.y;
      const edge = hypot(x, y) > 0.96;
      // held at the edge you run after a moment; or, if chosen, two flicks to the edge
      if (edge && !this.edge) {
        if (flip && G.time - (this.edgeT || -9) < 0.45) this.ran = true;
        this.edgeT = G.time;
      }
      this.edge = edge;
      this.full = edge ? (this.full || 0) + dt : 0;
      if (!flip) run = this.full > 0.9 && !G.combat;
    } else this.edge = false;
    if (Rr.id !== null) {
      const f = v => sign(v) * pow(abs(v), 1.6);
      cx -= f(Rr.x) * 2.9 * dt;
      cy += f(Rr.y) * 1.5 * dt;
    }
    let cxr = Rr.x;
    if (p) {
      if (hypot(p.lx, p.ly) > 0.1) {
        x = p.lx;
        y = -p.ly;
      }
      cx -= p.rx * 3.0 * dt;
      cy += p.ry * 1.7 * dt;
      run = run || p.run;
      cxr = p.rx || cxr;
    }
    const mag = min(1, hypot(x, y)),
      cam = Opt.get('cam');
    if (mag < 0.1 && (this.stillT = (this.stillT || 0) + dt) > 0.3) this.ran = false;
    if (mag >= 0.1) this.stillT = 0;
    if (this.hv && Opt.get('charge') === 'tap' && (this.hvT += dt) > 0.4 && !/^H/.test(G.player.state)) this.hv = false;
    cx *= cam * (Opt.get('invertX') ? -1 : 1);
    cy *= cam * (Opt.get('invertY') ? -1 : 1);
    if (!Opt.get('follow') && G.cam) G.cam.idle = 0;
    return {
      mag,
      yaw: camYaw + atan2(-x, y),
      run: !!(run || this.ran),
      heavyHeld: this.hv,
      atkHeld: !!this.held.atk,
      castHeld: !!this.held.cast,
      flareHeld: !!this.held.flare,
      cx,
      cy,
      cxr,
    };
  },
};

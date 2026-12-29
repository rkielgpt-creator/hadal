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
    document.body.classList.toggle('port', this.w < this.h);
    document.body.classList.toggle('rot', r);
    document.body.classList.toggle('small', min(this.w, this.h) < 520);
  },
  pt(e) {
    return this.r ? [e.clientY, this.W - e.clientX] : [e.clientX, e.clientY];
  },
};
const Input = {
  keys: {},
  q: [],
  touch: false,
  auto: false,
  mx: 0,
  my: 0,
  mdx: 0,
  mdy: 0,
  L: { id: null, x: 0, y: 0, ox: 0, oy: 0 },
  R: { id: null, x: 0, y: 0, ox: 0, oy: 0 },
  hv: false,
  sens: 1,
  padPrev: [],
  push(a) {
    this.q.push(a);
    if (this.q.length > 4) this.q.shift();
  },
  take() {
    return this.q.splice(0);
  },
  buzz(ms) {
    try {
      if (this.touch && navigator.vibrate) navigator.vibrate(ms);
    } catch (e) {}
  },
  init(cv) {
    const K = this.keys,
      map = { Space: 'roll', KeyF: 'flare', KeyQ: 'flare', KeyR: 'heal', KeyE: 'use', Tab: 'lock', KeyL: 'lock', KeyJ: 'atk', Enter: 'use' };
    addEventListener('keydown', e => {
      if (e.metaKey || e.ctrlKey) return;
      const c = e.code;
      if (/^(Space|Tab|Arrow|Enter)/.test(c)) e.preventDefault();
      if (e.repeat) return;
      K[c] = 1;
      this.device('key');
      if (UI.key(c)) return;
      if (c === 'KeyK') {
        this.hv = true;
        this.push('heavy');
      }
      if (map[c]) this.push(map[c]);
    });
    addEventListener('keyup', e => {
      K[e.code] = 0;
      if (e.code === 'KeyK') this.hv = false;
    });
    addEventListener('blur', () => {
      for (const k in K) K[k] = 0;
      this.hv = false;
      this.L.id = this.R.id = null;
      this.L.x = this.L.y = this.R.x = this.R.y = 0;
    });
    cv.addEventListener('contextmenu', e => e.preventDefault());
    this.cv = cv;
    cv.addEventListener('mousedown', e => {
      if (this.touch && !e.isTrusted) return;
      if (performance.now() - (this.lastTouch || -1e4) < 900) return;
      this.device('key');
      if (G.mode !== 'play') return;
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
      if (e.button === 0) this.push('atk');
      else if (e.button === 2) {
        this.hv = true;
        this.push('heavy');
      } else if (e.button === 1) {
        e.preventDefault();
        this.push('lock');
      }
    });
    addEventListener('mouseup', e => {
      if (e.button === 2) this.hv = false;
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
        if (G.mode === 'play') this.push('lock');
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
    this.auto = this.touch;
    document.body.classList.toggle('touch', this.touch);
    UI.device && UI.device(d);
  },
  // sticks and buttons live in #touch
  bindTouch(root) {
    const sl = root.querySelector('#sl'),
      sr = root.querySelector('#sr'),
      stick = (S, el, R_) => ({ S, el, k: el.firstElementChild, R: R_ });
    const A = [stick(this.L, sl, 52), stick(this.R, sr, 46)];
    const mv = (o, x, y) => {
      let dx = x - o.S.ox,
        dy = y - o.S.oy;
      const l = hypot(dx, dy),
        m = o.R;
      if (l > m) {
        dx *= m / l;
        dy *= m / l;
      }
      o.S.x = dx / m;
      o.S.y = dy / m;
      o.k.style.transform = `translate(${dx}px,${dy}px)`;
    };
    const end = o => {
      o.S.id = null;
      o.S.x = o.S.y = 0;
      o.k.style.transform = '';
      o.el.classList.remove('on');
      if (o.home) {
        o.el.style.left = o.home[0];
        o.el.style.top = o.home[1];
      }
    };
    root.addEventListener('pointerdown', e => {
      this.lastTouch = performance.now();
      if (e.pointerType !== 'mouse') this.device('touch');
      if (G.mode !== 'play') return;
      const b = e.target.closest('[data-a]');
      e.preventDefault();
      const [x, y] = Stage.pt(e);
      if (b) {
        const a = b.dataset.a;
        b.classList.add('on');
        try {
          b.setPointerCapture(e.pointerId);
        } catch (x) {}
        b._id = e.pointerId;
        if (a === 'heavy') this.hv = true;
        this.push(a);
        return;
      }
      const o = x < Stage.w * 0.46 ? A[0] : A[1];
      if (o.S.id !== null) return;
      o.S.id = e.pointerId;
      const r = o.el.offsetWidth / 2;
      const cx = o.el.offsetLeft + r,
        cy = o.el.offsetTop + r;
      if (hypot(x - cx, y - cy) > r * 1.5) {
        o.S.ox = x;
        o.S.oy = y;
        o.el.style.translate = `${x - cx}px ${y - cy}px`;
      } else {
        o.S.ox = cx;
        o.S.oy = cy;
      }
      o.el.classList.add('on');
      mv(o, x, y);
      try {
        root.setPointerCapture(e.pointerId);
      } catch (x) {}
    });
    root.addEventListener('pointermove', e => {
      this.lastTouch = performance.now();
      for (const o of A)
        if (o.S.id === e.pointerId) {
          const [x, y] = Stage.pt(e);
          mv(o, x, y);
        }
    });
    const up = e => {
      this.lastTouch = performance.now();
      for (const o of A)
        if (o.S.id === e.pointerId) {
          end(o);
          o.el.style.translate = '';
        }
      root.querySelectorAll('[data-a]').forEach(b => {
        if (b._id === e.pointerId) {
          b.classList.remove('on');
          b._id = null;
          if (b.dataset.a === 'heavy') this.hv = false;
        }
      });
    };
    root.addEventListener('pointerup', up);
    root.addEventListener('pointercancel', up);
    root.addEventListener('touchstart', e => e.preventDefault(), { passive: false });
  },
  pad() {
    let g = null;
    try {
      g = [...(navigator.getGamepads ? navigator.getGamepads() : [])].find(p => p && p.connected && p.mapping === 'standard');
    } catch (e) {}
    if (!g) return null;
    const b = g.buttons.map(x => x.pressed),
      was = this.padPrev;
    const hit = i => b[i] && !was[i];
    const any = b.some(Boolean) || g.axes.some(a => abs(a) > 0.4);
    if (any) this.device('pad');
    if (hit(5)) this.push('atk');
    if (hit(7)) this.push('heavy');
    if (hit(1)) this.rollT = performance.now();
    if (!b[1] && was[1] && performance.now() - this.rollT < 260) this.push('roll');
    if (hit(4) || hit(6)) this.push('flare');
    if (hit(2)) this.push('heal');
    if (hit(0)) {
      this.push('use');
      if (UI.key('Enter')) this.q.length = 0;
    }
    if (hit(11)) this.push('lock');
    this.padPrev = b;
    const dz = v => (abs(v) < 0.16 ? 0 : v);
    return {
      lx: dz(g.axes[0]),
      ly: dz(g.axes[1]),
      rx: dz(g.axes[2]),
      ry: dz(g.axes[3]),
      hv: b[7],
      run: b[1] && performance.now() - this.rollT > 220,
    };
  },
  read(dt, camYaw) {
    const K = this.keys;
    let x = (K.KeyD ? 1 : 0) - (K.KeyA ? 1 : 0),
      y = (K.KeyW ? 1 : 0) - (K.KeyS ? 1 : 0),
      cx = 0,
      cy = 0;
    let run = K.ShiftLeft || K.ShiftRight,
      hv = this.hv;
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
      const m = hypot(x, y);
      if (m > 0.96) this.full = (this.full || 0) + dt;
      else this.full = 0;
      run = (this.full > 0.9 && !G.combat) || this.runB;
    }
    if (Rr.id !== null) {
      const f = v => sign(v) * pow(abs(v), 1.6);
      cx -= f(Rr.x) * 2.9 * dt;
      cy += f(Rr.y) * 1.5 * dt;
    }
    const p = this.pad();
    let cxr = Rr.x;
    if (p) {
      if (hypot(p.lx, p.ly) > 0.1) {
        x = p.lx;
        y = -p.ly;
      }
      cx -= p.rx * 3.0 * dt;
      cy += p.ry * 1.7 * dt;
      hv = hv || p.hv;
      run = run || p.run;
      cxr = p.rx || cxr;
    }
    const mag = min(1, hypot(x, y));
    return { mag, yaw: camYaw + atan2(-x, y), run: !!run, heavyHeld: !!hv, cx, cy, cxr };
  },
};

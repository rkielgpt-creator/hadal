// ───────────────────────── boot, loading, main loop, adaptive picture quality ─────────────────────────
const LODK = [0.5, 0.75, 1.1];
const App = {
  paused: false,
  q: 1,
  qmode: 'auto',
  last: 0,
  dprMax: 2,
  qname() {
    return this.qmode === 'auto' ? 'automatic' : QUALITY[this.q].name;
  },
  detect() {
    const m = matchMedia('(pointer:coarse)').matches,
      c = navigator.hardwareConcurrency || 4,
      d = gl.getExtension('WEBGL_debug_renderer_info'),
      g = d ? gl.getParameter(d.UNMASKED_RENDERER_WEBGL) : '';
    if (/swiftshader|llvmpipe|software/i.test(g)) return 0;
    if (/Mali-[GT][3-6]|Adreno.*[1-5]\d\d|PowerVR/i.test(g)) return 0;
    if (/Apple GPU/i.test(g) && m) return 1;
    if (m) return 1;
    return c >= 6 || /RTX|RX|Apple M|GTX 1[0-9]|Arc/i.test(g) ? 2 : 1;
  },
  cycleQuality() {
    const o = ['auto', 0, 1, 2],
      i = o.indexOf(this.qmode);
    this.qmode = o[(i + 1) % 4];
    const q = this.qmode === 'auto' ? this.auto0 : this.qmode;
    this.setPx(q);
  },
  setPx(q) {
    this.q = q;
    R.Q.px = QUALITY[q].px;
    FX.q = [0.6, 0.85, 1.2][q];
    this.fail.fill(0);
    this.good = 0;
    this.capped = 0;
    this.goal = 1 / 47;
    this.cap0 = undefined;
    this.level(0);
  },
  resize(force) {
    Stage.fit();
    const dpr = min(devicePixelRatio || 1, this.dprMax),
      w = max(2, round(Stage.w * dpr)),
      h = max(2, round(Stage.h * dpr));
    if (force || this.cv.width !== w || this.cv.height !== h) {
      // Assigning even the same sizes discards the browser's backing store.
      if (this.cv.width !== w) this.cv.width = w;
      if (this.cv.height !== h) this.cv.height = h;
      R.resize(w, h);
    }
  },
  prog(k, t) {
    const b = $('#load b');
    if (b) b.style.width = (k * 100).toFixed(0) + '%';
    if (t) $('#load p').textContent = t;
  },
  tick: () =>
    new Promise(r => {
      let d = 0;
      const f = () => {
        if (!d) {
          d = 1;
          r();
        }
      };
      requestAnimationFrame(() => setTimeout(f, 0));
      setTimeout(f, 60);
    }),
  // a line of text in the middle of whatever dark screen is up: the loading page, or the black between two regions. word('') takes it away
  word(t) {
    let d = $('#load') || $('#word');
    if (!d) {
      if (!t) return null;
      d = document.createElement('div');
      d.id = 'word';
      d.className = 'lay';
      d.style.cssText = 'display:grid;place-content:center;text-align:center;padding:24px;z-index:9;color:var(--dim);font-style:italic';
      d.innerHTML = '<p role="status"></p>';
      Stage.el.appendChild(d);
    }
    if (d.id === 'word' && !t) return d.remove();
    const p = d.querySelector('p');
    if (t) p.textContent = t;
    return p;
  },
  // …and waits for a tap, a key, or the connection coming back
  ask(t) {
    const was = ($('#load p') || {}).textContent || '';
    this.word(t);
    return new Promise(r => {
      const go = () => {
        for (const e of ['pointerup', 'keydown', 'online']) removeEventListener(e, go, true);
        this.word(was);
        r();
      };
      for (const e of ['pointerup', 'keydown', 'online']) addEventListener(e, go, true);
    });
  },
  // a small line over the game, for things that are wrong but do not stop it
  note(t, s = 7) {
    if (!this.ready) return;
    this.oops(t);
    clearTimeout(this._note);
    this._note = setTimeout(() => ($('#oops') || { remove() {} }).remove(), s * 1000);
  },
  KEEP: ['hero', 'common'], // packs that are never let go. 'common' is made by tools/pick.py
  // every pack a region uses: these first of all, then its own, then its creatures'
  need(id) {
    const r = Regions.get(id),
      l = [...this.KEEP, ...(r.packs || [])];
    for (const f in r.foes || {}) for (const n of (Bestiary.defs[f] || {}).packs || []) if (!l.includes(n)) l.push(n);
    return l.filter(n => !Assets.absent(n));
  },
  async packs(names) {
    for (;;)
      try {
        return await Promise.all(names.map(n => Assets.load(n, { now: true, keep: Regions.where(r => r.ground === n).length > 0 })));
      } catch (e) {
        if (!e.lost) throw e;
        await this.ask(e.message + ' Tap here when you are ready.');
      }
  },
  // The packs of a region and the floor under it. What the new one does not use goes first, so that a phone never holds both. Creatures follow in their own time
  async ground(id, o = {}) {
    const all = this.need(id),
      quick = Work.ms;
    World.leave();
    Assets.only(all);
    Work.ms = 30;
    const slow = setTimeout(() => this.word('Lowering the line'), 1500);
    try {
      await this.packs([...this.KEEP, ...(Regions.get(id).packs || [])]);
      await World.enter(id, o);
    } finally {
      clearTimeout(slow);
      this.word('');
      Work.ms = quick;
    }
    this.follow = Assets.stream(all);
  },
  async boot() {
    Stage.el = $('#stage');
    const cv = (this.cv = $('#c'));
    if (!$('#load .mark')) $('#load').insertAdjacentHTML('afterbegin', MARK());
    Stage.fit();
    if (!initGL(cv)) {
      this.prog(0, 'This browser cannot open a WebGL 2 picture, so the descent has to wait for another device.');
      return;
    }
    // When local storage is unavailable the settings may arrive from
    // IndexedDB or the native app. Save.ready already has a bounded wait.
    if (!Save.note('opt')) {
      await Save.ready;
      if (Save.note('opt')) Opt.init();
    }
    // Compile the requested lighting, shadow, texture and AA variants.
    // A later resolution change alone cannot add a missing shader.
    this.auto0 = window.FORCE_Q !== undefined ? FORCE_Q : this.detect();
    this.qmode = Opt.get('q');
    this.q = this.qmode === 'auto' ? this.auto0 : this.qmode;
    UI.build();
    Input.init(cv);
    // the files travel while the picture is being made ready
    const first = [...this.KEEP, ...Regions.get(G.START).packs],
      keys = first.map(Files.key),
      quick = Work.ms;
    let made = 0,
      top = 0,
      say = '';
    const bar = setInterval(() => {
      const got = first.filter(n => Assets.ready(n)).length / first.length,
        k = 0.04 + 0.5 * Files.share(keys) + 0.22 * made + 0.14 * got,
        t = k < 0.3 ? 'Lowering the line' : k < 0.7 ? 'Raising the sea' : 'Setting the bones in place';
      top = max(top, k);
      this.prog(top, t === say ? '' : (say = t));
    }, 80);
    Work.ms = 30;
    const here = this.packs(first);
    here.catch(() => {});
    Snd.init(); // sounds find their own files and follow in their own time; nothing waits for them
    await this.tick();
    R.init(this.q);
    R.lodK = LODK[this.q];
    R.half = this.q === 0;
    FX.q = [0.6, 0.85, 1.2][this.q];
    FX.init();
    await this.tick();
    const P = R.allPrograms(),
      t0 = performance.now();
    if (caps.par)
      while (performance.now() - t0 < 25000) {
        const n = P.filter(p => p.done()).length;
        made = n / P.length;
        if (n === P.length) break;
        await Files.wait(0.04);
      }
    for (let i = 0; i < P.length; i++) {
      P[i].check();
      if (!caps.par) made = (i + 1) / P.length;
      if (!caps.par && i % 4 === 0) await this.tick();
    }
    await here;
    clearInterval(bar);
    this.prog(0.92, 'Lighting the lantern');
    await this.tick();
    this.resize(true);
    R.t = 8;
    G.openStage(G.START);
    await World.enter(G.START);
    G.init(Assets.all);
    G.setPieces();
    await this.tick();
    this.prog(0.96);
    G.title();
    for (let i = 0; i < 48; i++) G.update(1 / 60);
    R.render(G.player.pos);
    gl.finish();
    this.prog(1);
    await this.tick();
    Work.ms = quick;
    this.follow = Assets.stream(this.need(G.START)); // the creatures come down behind the title
    if (window.MANUAL) {
      // tests step the game by hand, so nothing may still be on its way
      await Promise.all([this.follow, Assets.idle(), Snd.ready]);
      G.update(1 / 60);
    }
    Bus.emit('boot');
    $('#load').classList.add('off');
    setTimeout(() => $('#load').remove(), 900);
    addEventListener('resize', () => {
      this.resize();
      UI.labels();
      UI.lay();
    });
    document.addEventListener('visibilitychange', () => {
      if (document.hidden && G.mode === 'play') UI.pause(true);
    });
    cv.addEventListener('webglcontextlost', e => {
      e.preventDefault();
      this.paused = true;
      this.oops('The phone took the picture away. Tap here to dive again.', () => location.reload());
    });
    if (window.ResizeObserver)
      new ResizeObserver(() => {
        this.resize();
        UI.labels();
        UI.lay();
      }).observe(document.documentElement);
    if (matchMedia('(pointer:coarse)').matches) Input.device('touch');
    // another place asks something else of the device: judge it afresh
    Bus.on('region', () => {
      this.fail.fill(0);
      this.ft.length = 0;
      this.wait = 2;
    });
    this.ready = true;
    this.last = performance.now();
    if (!window.MANUAL) requestAnimationFrame(t => this.loop(t));
  },
  loop(t) {
    requestAnimationFrame(t => this.loop(t));
    const raw = (t - this.last) / 1000,
      dt = min(0.1, raw);
    if (dt < 0.0065) return;
    this.last = t;
    if (this.paused) {
      this.meterFrames = this.meterTime = 0;
      return;
    }
    this.frame(dt);
    if (this.meter) this.measure(raw);
    if (raw < 0.5 && G.mode !== 'away' && !document.hidden) this.adapt(raw);
  },
  // Count frames actually submitted during play, including slow frames.
  // A menu or background gap must never be part of a fresh reading.
  showRate(on) {
    this.meterTime = this.meterFrames = 0;
    const el = $('#frame-rate');
    if (!el) return;
    el.textContent = '';
    el.hidden = !on;
    this.meter = on ? el : null;
  },
  measure(dt) {
    if (G.mode !== 'play' || G.cut || document.hidden || Layer.top) {
      this.meterTime = this.meterFrames = 0;
      if (this.meter.textContent) this.meter.textContent = '';
      return;
    }
    if (this.meterFrames++) this.meterTime += dt;
    if (this.meterTime < 1) return;
    const fps = round((this.meterFrames - 1) / this.meterTime);
    this.meterTime = 0;
    this.meterFrames = 1;
    this.meter.textContent = fps + ' fps';
  },
  frame(dt) {
    try {
      Mesh.tris = 0;
      G.update(dt);
      Snd.update(dt);
      if (G.mode === 'away') return; // between regions there is nothing whole to draw, and the screen is dark
      R.render(G.focus || G.player.pos);
    } catch (e) {
      if (!this.err) {
        this.err = 1;
        console.error(e.stack || e);
        this.oops('Something broke below: ' + (e.message || e));
      }
    }
  },
  oops(t, f) {
    let d = $('#oops');
    if (!d) {
      d = document.createElement('div');
      d.id = 'oops';
      Stage.el.appendChild(d);
    }
    d.textContent = t;
    if (f) {
      d.style.cssText = 'pointer-events:auto;cursor:pointer;padding:22px';
      d.onclick = f;
    }
  },
  start() {
    this.boot().catch(e => {
      console.error(e.stack || e);
      const p = $('#load p');
      if (p) p.textContent = 'The descent failed on this device. ' + (e.message || e).slice(0, 300);
    });
  },
  // keep the picture fluid: median frame time decides how much detail the device can carry
  LV: [
    [1, 1],
    [0.8, 0.9],
    [0.62, 0.75],
    [0.48, 0.6],
    [0.37, 0.5, 1],
    [0.28, 0.42, 1],
  ],
  lv: 0,
  fail: [0, 0, 0, 0, 0, 0],
  ft: [],
  goal: 1 / 47,
  good: 0,
  level(l) {
    this.lv = l;
    const [s, k, h] = this.LV[l];
    R.scaleMul = s;
    R.lodK = LODK[this.q] * k;
    R.half = !!h || this.q === 0;
    this.resize(true);
    this.ft.length = 0;
    this.wait = 0.5;
  },
  adapt(dt) {
    if (this.qmode !== 'auto') return;
    if ((this.wait = (this.wait || 0) - dt) > 0) return;
    this.ft.push(dt);
    if ((this.ft.length < 40 && dt < 0.05) || this.ft.length < 14) return;
    const m = this.ft.sort((a, b) => a - b)[this.ft.length >> 1];
    this.ft.length = 0;
    if (m > this.goal) {
      this.good = 0;
      if (this.cap0 === undefined) {
        this.cap0 = m;
        this.capL = this.lv;
      } else if (!this.capped && this.lv >= this.capL + 2 && m > this.cap0 * 0.93 && m > 0.0315 && m < 0.0355) {
        this.capped = 1;
        this.goal = 1 / 27;
        this.fail.fill(0);
        this.level(this.capL);
        return;
      } // low power mode holds every page at 30 frames, however light
      if (this.lv < 5) {
        this.fail[this.lv]++;
        this.level(min(5, this.lv + (m > this.goal * 1.7 ? 2 : 1)));
      }
    } else {
      if (m < this.goal * 0.84) this.cap0 = undefined;
      if (++this.good > 9 && this.lv > 0 && this.fail[this.lv - 1] < 2 && m < this.goal * 0.84) {
        this.good = 0;
        this.level(this.lv - 1);
      }
    }
  },
};

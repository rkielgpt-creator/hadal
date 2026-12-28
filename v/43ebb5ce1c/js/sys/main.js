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
      this.cv.width = w;
      this.cv.height = h;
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
  async boot() {
    Stage.el = $('#stage');
    const cv = (this.cv = $('#c'));
    if (!$('#load .mark')) $('#load').insertAdjacentHTML('afterbegin', MARK());
    Stage.fit();
    if (!initGL(cv)) {
      this.prog(0, 'This browser cannot open a WebGL 2 picture, so the descent has to wait for another device.');
      return;
    }
    this.auto0 = this.q = window.FORCE_Q !== undefined ? FORCE_Q : this.detect();
    UI.build();
    Input.init(cv);
    this.prog(0.04, 'Lowering the line');
    const data = await loadData(k => this.prog(0.04 + 0.46 * k));
    await this.tick();
    this.prog(0.52, 'Raising the sea');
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
        this.prog(0.52 + (0.22 * n) / P.length);
        if (n === P.length) break;
        await new Promise(r => setTimeout(r, 40));
      }
    for (let i = 0; i < P.length; i++) {
      P[i].check();
      if (!caps.par && i % 4 === 0) {
        this.prog(0.52 + (0.22 * i) / P.length);
        await this.tick();
      }
    }
    this.prog(0.76, 'Setting the bones in place');
    await this.tick();
    const A = {};
    let k = 0;
    const names = data.names;
    for (const n of names) {
      A[n] = data.get(n);
      if (A[n] && A[n].ab) A[n] = new Mesh(A[n]);
      if (++k % 6 === 0) {
        this.prog(0.76 + (0.14 * k) / names.length);
        await this.tick();
      }
    }
    World.meshes = A;
    R.statics = World.setup({ ...data.env, inst: data.env.inst }, data.envBuf);
    this.prog(0.92, 'Lighting the lantern');
    await this.tick();
    this.resize(true);
    R.buildStaticShadow([-26, -2, -14], [26, 24, 128]);
    R.t = 8;
    R.updateEnv();
    G.init(A);
    await this.tick();
    this.prog(0.96);
    Snd.init(data.audio);
    G.title();
    for (let i = 0; i < 48; i++) G.update(1 / 60);
    R.render(G.player.pos);
    gl.finish();
    this.prog(1);
    await this.tick();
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
    if (this.paused) return;
    this.frame(dt);
    if (raw < 0.5) this.adapt(raw);
  },
  frame(dt) {
    try {
      Mesh.tris = 0;
      G.update(dt);
      Snd.update(dt);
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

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
    this.cap0 = undefined;
    this.rough = this.held = 0;
    this.probe = this.want === 30 && this.qmode === 'auto';
    this.level(0);
    this.pace();
  },
  resize(force) {
    Stage.fit();
    const dpr = min(devicePixelRatio || 1, this.dprMax),
      w = max(2, round(Stage.w * dpr)),
      h = max(2, round(Stage.h * dpr));
    if (force || this.fw !== w || this.fh !== h) {
      this.fw = w;
      this.fh = h;
      R.resize(w, h);
      // The canvas holds the picture at the size it is shown (R.ow, R.oh) and no more: the page stretches it over the stage, as it
      // already stretches every canvas on a screen finer than dprMax. Stretching it ourselves first was the largest pass of all.
      // Assigning even the same sizes discards the browser's backing store.
      const fresh = this.cv.width !== R.ow || this.cv.height !== R.oh;
      if (this.cv.width !== R.ow) this.cv.width = R.ow;
      if (this.cv.height !== R.oh) this.cv.height = R.oh;
      // a new canvas is an empty one, and behind a pause nothing would fill it again. In play it is filled at once as well:
      // a change of level (adapt) comes after the frame's picture, and the screen would show one empty frame
      if (fresh && this.ready && !this.err && G.mode !== 'away') for (let i = 0; i < (this.paused ? 2 : 1); i++) R.render(G.focus || G.player.pos);
    }
  },
  // the window changed. The page is laid out at once; the picture's own buffers are made again at once the first time,
  // and then only when the size has stood still: an address bar sliding away, or a window dragged, asks many times a second
  fit() {
    UI.labels();
    UI.lay();
    if (this.fitT) {
      Stage.fit();
      clearTimeout(this.fitT);
    } else this.resize();
    this.fitT = setTimeout(() => {
      this.fitT = 0;
      this.resize();
      UI.labels();
      UI.lay();
    }, 140);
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
  // The creatures of a region come down one after the other, in the background. Not those that never walk about in it (0 in its list): a keeper is
  // unfolded when his room is put up, 58 metres off, for he may be as much as all the others. His files travel now, so that he will not be waited for
  async people(id) {
    const r = Regions.get(id),
      of = f => (Bestiary.defs[f] || {}).packs || [],
      all = this.need(id),
      walk = Object.keys(r.foes || {}).filter(f => r.foes[f]).flatMap(of),
      late = window.MANUAL ? [] : all.filter(n => !walk.includes(n) && !this.KEEP.includes(n) && !(r.packs || []).includes(n));
    await Assets.stream(all.filter(n => !late.includes(n)));
    for (const n of late) if (!Assets.packs[n] && G.region === id) await Files.ahead(n);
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
  // One after the other, whoever asks: the packs that the one needs are what the other lets go of
  ground(id, o = {}) {
    const go = () => this.lay(id, o);
    return (this.laying = (this.laying || Promise.resolve()).then(go, go));
  },
  async lay(id, o) {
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
    this.follow = this.people(id);
  },
  async boot() {
    Stage.el = $('#stage');
    const cv = (this.cv = $('#c'));
    if (!$('#load .mark')) $('#load').insertAdjacentHTML('afterbegin', MARK());
    Stage.rot = !!Opt.get('side');
    Stage.fit();
    if (!initGL(cv)) {
      this.prog(0, 'This browser cannot open a WebGL 2 picture, so the descent has to wait for another device.');
      return;
    }
    if (Probe.on) Probe.hook(), Probe.mark('gl');
    // When local storage is unavailable the settings may arrive from
    // IndexedDB or the native app. Save.ready already has a bounded wait.
    if (!Save.note('opt')) {
      await Save.ready;
      if (Save.note('opt')) Opt.init();
      Stage.rot = !!Opt.get('side');
    }
    // Compile the requested lighting, shadow, texture and AA variants.
    // A later resolution change alone cannot add a missing shader.
    this.auto0 = window.FORCE_Q !== undefined ? FORCE_Q : this.detect();
    this.qmode = Opt.get('q');
    R.q = this.q = this.qmode === 'auto' ? this.auto0 : this.qmode; // what is fetched from here on goes by it
    UI.build();
    Input.init(cv);
    // the files travel while the picture is being made ready
    const first = [...this.KEEP, ...Regions.get(G.START).packs],
      keys = first.flatMap(n => Files.parts(n)),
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
    R.probing = Probe.on;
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
    Probe.mark('made');
    await here;
    Probe.mark('here');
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
    // every program once, behind this page: what is not done in three seconds goes on behind the title, one a picture (frame)
    if (!window.MANUAL || window.WARM)
      for (const t1 = performance.now(); Warm.step(20) && performance.now() - t1 < 3000; ) {
        this.prog(0.96 + 0.04 * (Warm.done.size / WARM_LIST.length), 'Lighting the lantern');
        await this.tick();
      }
    if (!window.MANUAL) this.gauge();
    this.prog(1);
    await this.tick();
    Work.ms = quick;
    this.follow = this.people(G.START); // the creatures come down behind the title
    if (window.MANUAL) {
      // tests step the game by hand, so nothing may still be on its way
      await Promise.all([this.follow, Assets.idle(), Snd.ready]);
      G.update(1 / 60);
    }
    Bus.emit('boot');
    if (!window.MANUAL) Work.add(Stuff.ready(), 2);
    $('#load').classList.add('off');
    setTimeout(() => $('#load').remove(), 900);
    addEventListener('resize', () => this.fit());
    document.addEventListener('visibilitychange', () => {
      if (document.hidden && G.mode === 'play') UI.pause(true);
      // what was measured before the gap says nothing about now
      this.last = this.prev = performance.now();
      this.rd.length = this.ft.length = 0;
    });
    cv.addEventListener('webglcontextlost', e => {
      e.preventDefault();
      this.paused = true;
      // Phones take the picture away from whoever has been in the background for long. The page has to load again, and whoever was on his way goes on from there
      // without having to ask for it. By itself it does so once a minute at the most
      const under = G.mode === 'play' && Save.live >= 0,
        dive = () => {
          this.dived(under);
          location.reload();
        };
      if (under) Save.now('lost');
      this.oops('The phone took the picture away. Tap here to dive again.', dive);
      if (Date.now() - this.dived() < 6e4) return;
      if (document.hidden) document.addEventListener('visibilitychange', () => document.hidden || dive());
    });
    if (window.ResizeObserver)
      new ResizeObserver(() => this.fit()).observe(document.documentElement);
    if (matchMedia('(pointer:coarse)').matches) Input.device('touch');
    // another place asks something else of the device: judge it afresh
    Bus.on('region', () => {
      Warm.again();
      this.fail.fill(0);
      this.ft.length = 0;
      this.rough = this.held = 0;
      this.wait = 2;
      // …and an even 30 that had to be is tried for 60 again, if the card seemed good for it at first
      if (this.want === 1 && this.fps === 30 && (this.ms || 0) < 11 && (this.again_ = (this.again_ || 0) + 1) < 3) {
        this.rate = 60;
        this.setRate(1);
      }
      if (this.want === 1 && this.qmode === 'auto' && this.fps === 60 && this.lv > (this.lv0 || 0)) this.level(this.lv0 || 0);
      if (this.want === 30 && this.qmode === 'auto' && !this.capped && !this.probe) {
        this.probe = true;
        this.pace();
      }
    });
    this.ready = true;
    this.last = performance.now();
    Probe.mark('title');
    if (Probe.on) return Probe.start(); // the page is a test of the device and not a game (sys/probe.js)
    if (Date.now() - this.dived() < 9e5 && !window.MANUAL && Save.best() >= 0 && sessionStorage.getItem('hadal.on') === '1') UI.start();
    if (!window.MANUAL) requestAnimationFrame(t => this.loop(t));
  },
  // ───── pacing: which of the screen's refreshes get a new picture
  // A screen that refreshes 120 times a second asks 120 times; the sea is drawn for every `every`-th of them, so that
  // the turns stay even (never two, one, two) and the rate never falls below the one chosen in Settings.
  want: 60, // Opt 'fps': 60, 30, 0 for every refresh, or 1: 60 if it can be held, else 30
  fps: 60, // …and what that comes to
  hz: 0, // what the screen does, as measured
  ri: 0, // seconds from one refresh to the next
  every: 1,
  rd: [],
  prev: 0,
  // The screen's own beat: the shortest gaps seen lately, taken together. A card that falls behind makes gaps of two and
  // three beats among them, and those must not pass for a slow screen. When every gap is long there is no telling, and
  // then nothing is left out, which is right for a card that cannot keep up.
  beat(t) {
    const d = (t - this.prev) / 1000,
      a = this.rd;
    this.prev = t;
    if (!(d > 0.0025 && d < 0.1)) return;
    a.push(d);
    if (a.length < 24) return;
    a.sort((x, y) => x - y);
    let r = 0,
      k = 0;
    for (const x of a)
      if (x < a[2] * 1.5) {
        r += x;
        k++;
      }
    r = k > 5 ? r / k : a[12];
    a.length = 0;
    this.ri = this.ri && abs(r - this.ri) < this.ri * 0.08 ? this.ri + (r - this.ri) * 0.3 : r;
    this.hz = 1 / this.ri;
    this.pace();
  },
  // 60 asked of 120 is every second refresh, of 144 every second (72), of 90 every one: 60 does not go into 90 evenly, and 45 would be less than was asked
  per(f) {
    return f && this.hz ? max(1, floor(this.hz / (f * 0.85))) : 1;
  },
  pace() {
    const n = this.per(this.probe ? 60 : this.fps),
      goal = this.capped || (this.fps === 30 && !this.probe) ? 1 / 27 : 1 / 47;
    if (n !== this.every || goal !== this.goal) this.ft.length = 0;
    Work.share = n * (this.ri || 1 / 60) > 0.025 ? 13 : 8;
    this.every = n;
    this.goal = goal;
  },
  setRate(v) {
    this.want = v;
    this.fps = v === 1 ? this.rate : v;
    this.probe = v === 30 && this.qmode === 'auto' && !this.capped;
    this.good = 0;
    this.pace();
  },
  // ───── which rate this device can hold (setting 1). An even 30 is better than 45 that stumble, and a card that is half idle stays cool for an hour
  rate: 60,
  // Behind the loading page the title is drawn some dozen times on end and waited for: that is the card's true pace, which nothing tells later, when every picture
  // waits for the screen. A fight costs about a third more than the title.
  gauge() {
    const one = new Uint8Array(4),
      go = n => {
        const t = performance.now();
        for (let i = 0; i < n; i++) {
          R.render(G.player.pos);
          gl.flush();
        }
        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
        gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, one);
        return (performance.now() - t) / n;
      };
    go(3); // it takes a moment to come up to speed
    let ms = go(6);
    if (ms < 25) ms = min(ms, go(10));
    this.ms = ms;
    if (this.qmode !== 'auto') return;
    // what each level leaves of that: a good third of a picture does not depend on how many points it has
    const at = l => ms * 1.33 * (0.36 + 0.64 * this.LV[l][0]);
    let l = 0;
    while (l < 2 && at(l) > 10) l++;
    this.rate = at(l) > 11.5 ? 30 : 60;
    if (this.rate === 30) {
      l = 0;
      while (l < 5 && at(l) > 21) l++;
    }
    this.lv0 = l;
    if (this.want === 1) this.setRate(1);
    if (l) this.level(l);
  },
  // 60 has turned out to be too much: an even 30, in a finer picture, and that is where it stays until other ground is reached
  slow() {
    this.rate = this.fps = 30;
    this.probe = false;
    this.fail.fill(0);
    this.level(max(0, this.lv - 1));
    this.pace();
  },
  // How long the card has with a picture, from its first call to its last point: asked for one picture in a hundred. While a phone grows warm this rises long before
  // a picture comes late, and then a little less detail keeps it from ever coming to that
  load: [],
  ear: 0,
  calm: 0, // good readings since the last change of level
  listen() {
    if (++this.ear % 100 || !gl.fenceSync || G.mode !== 'play') return;
    const s = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0),
      t = this.t0;
    if (!s) return;
    gl.flush();
    let n = 0;
    const ask = () => {
      if (gl.getSyncParameter(s, gl.SYNC_STATUS) !== gl.SIGNALED && ++n < 24 && !document.hidden) return void setTimeout(ask, 1);
      gl.deleteSync(s);
      if (n > 23) return;
      this.load.push((performance.now() - t) / 1000);
      if (this.load.length > 7) this.load.shift();
    };
    setTimeout(ask, 2);
  },
  idle() {
    const l = this.load;
    return l.length > 6 && max(...l) < max(this.every * this.ri, 1 / 60) * 0.5;
  },
  // is it nearly full? Only where it answers at all, and by the middle of the last few answers
  full() {
    const l = this.load;
    return l.length > 4 && l.slice().sort((a, b) => a - b)[l.length >> 1] > max(this.every * this.ri, 1 / 60) * 0.86;
  },
  // A screen that hides the sea (settings, the descents, the last page) is all but black and blurs what is under it:
  // a dozen pictures a second are plenty there. Only where nothing is at stake; in play such screens hold the game anyway.
  veiled(dt) {
    let v = false;
    if (G.mode === 'title' || G.mode === 'end')
      for (const l of Layer.stack) {
        const c = l.el.classList;
        if (c.contains('scr') && !c.contains('by') && !c.contains('held')) v = true;
      }
    this.veil = v ? (this.veil || 0) + dt : 0;
    return this.veil > 0.5; // the screen takes a moment to darken
  },
  loop(t) {
    requestAnimationFrame(t => this.loop(t));
    this.beat(t);
    if (document.hidden) {
      this.last = t;
      return;
    }
    const raw = (t - this.last) / 1000,
      dt = min(0.1, raw),
      idle = !this.paused && this.veiled(min(0.1, (t - (this.seen || t)) / 1000)),
      n = idle ? max(this.every, round((this.hz || 60) / 14)) : G.mode === 'title' && this.want === 1 ? max(this.every, this.per(30)) : this.every; // the title is a still sea
    this.seen = t;
    // Half a beat of slack keeps the count right when the browser's clock wobbles. Cool with nothing to leave out means
    // the screen looked slow: if that was only the card being busy, holding to 30 by the clock shows the real beat again
    if (raw < max(n < 2 && this.fps === 30 && !this.probe ? 0.029 : 0.0065, (n - 0.5) * this.ri)) return void Work.turn();
    this.last = t;
    if (this.paused) {
      this.meterFrames = this.meterTime = 0;
      return;
    }
    this.frame(dt);
    if (this.meter) this.measure(raw);
    if (idle) this.ft.length = 0;
    else if (raw < 0.5 && G.mode !== 'away') this.adapt(raw);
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
  // when the page last loaded itself again. on: it does so now, and was he on his way?
  dived(on) {
    try {
      if (on === undefined) return +sessionStorage.getItem('hadal.dive') || 0;
      sessionStorage.setItem('hadal.dive', Date.now());
      sessionStorage.setItem('hadal.on', on ? '1' : '0');
    } catch (e) {}
    return 0;
  },
  frame(dt) {
    try {
      Mesh.tris = 0;
      Purse.open((this.t0 = performance.now()));
      G.update(dt);
      Snd.update(dt);
      if (G.mode === 'away') return; // between regions there is nothing whole to draw, and the screen is dark
      const moved = performance.now();
      const q = this.lv && this.qmode === 'auto' && !(this.fn++ & 3) ? this.tic() : null;
      R.render(G.focus || G.player.pos);
      if (Warm.left && Warm.left.length && !window.MANUAL) Warm.step(0);
      if (q) gl.endQuery(this.tx.TIME_ELAPSED_EXT);
      this.listen();
      Purse.draw += (min(6, performance.now() - moved) - Purse.draw) * 0.05;
      Work.turn(this.t0);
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
  // ───── how long the graphics card itself took, where the browser will say (Safari will not).
  // Frames come at the screen's beat however light they are, so only this can tell a card that idles from one that is full.
  // Asked only while there is detail to give back, and then for one frame in four.
  fn: 0,
  tp: [],
  gt: [],
  tic() {
    const x = this.tx === undefined ? (this.tx = gl.getExtension('EXT_disjoint_timer_query_webgl2') || null) : this.tx,
      p = this.tp;
    if (!x) return null;
    while (p.length && gl.getQueryParameter(p[0], gl.QUERY_RESULT_AVAILABLE)) {
      const q = p.shift(),
        s = gl.getQueryParameter(q, gl.QUERY_RESULT) / 1e9;
      gl.deleteQuery(q);
      if (!gl.getParameter(x.GPU_DISJOINT_EXT) && s > 0.0003 && s < 0.2) {
        if (this.gt.length > 47) this.gt.shift();
        this.gt.push(s);
      }
    }
    if (p.length > 3) return null;
    const q = gl.createQuery();
    gl.beginQuery(x.TIME_ELAPSED_EXT, q);
    p.push(q);
    return q;
  },
  // would the next level up still leave the card a fifth of its time? m: the frames' own median, to judge the clock by.
  // With no clock, or one that talks nonsense, the answer is yes and the frames decide, as they always did
  room(m) {
    const g = this.gt;
    if (g.length < 8) return true;
    const t = g.slice().sort((a, b) => a - b)[g.length >> 1];
    if (t > m * 1.2) {
      this.tx = null;
      g.length = 0;
      return true;
    }
    return (t * this.LV[this.lv - 1][0]) / this.LV[this.lv][0] < 0.0135;
  },
  // Keep the picture fluid: the frames decide how much detail the device can carry.
  // Down at once when half the frames are slow, and after three bad readings when one in five comes late (a card that
  // is full, or a phone growing warm, shows there first). Up only after a clean stretch, and each level that failed
  // doubles the stretch asked for before it is tried again; one that held for a minute and then gave way counts twice,
  // because that is warmth and it does not pass in seconds. Entering a region wipes the slate.
  // At 30 ('Cool') every frame looks the same from here, so the level is found at 60 first and then kept: for a second
  // or two after a region opens, and whenever more detail is tried, the picture runs at 60. Half the frames at the
  // same detail is half the work, which is what was asked for.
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
    this.ft.length = this.gt.length = this.load.length = 0;
    this.rough = this.held = this.calm = 0;
    this.wait = 0.5;
  },
  down(by) {
    this.good = 0;
    if (this.want === 1 && this.fps === 60 && !this.capped && this.lv > 1) return this.slow();
    if (this.lv > 4) {
      // nothing left to give: 60 is out of reach, and Cool goes back to its own rate
      if (this.probe) {
        this.probe = false;
        this.pace();
      }
      return;
    }
    this.fail[this.lv] += this.held > 90 ? 2 : 1;
    this.level(min(5, this.lv + by));
  },
  // at an even 30 that was not asked for but found: less detail when even that comes late, never more
  even(dt) {
    this.ft.push(dt);
    if (this.ft.length < 24) return;
    const due = this.every * this.ri * 1.5 || 0.05,
      late = this.ft.filter(x => x > due).length / this.ft.length;
    this.ft.length = 0;
    if (late < 0.13) return void (this.rough = max(0, this.rough - 0.25));
    if (++this.rough > (late > 0.4 ? 0 : 2)) this.level(min(5, this.lv + 1));
  },
  adapt(dt) {
    if (this.qmode !== 'auto') return;
    if ((this.wait = (this.wait || 0) - dt) > 0) return;
    if (this.want === 1 && this.fps === 30 && !this.capped) return this.even(dt);
    this.ft.push(dt);
    if ((this.ft.length < 40 && dt < 0.05) || this.ft.length < 14) return;
    const n = this.ft.length,
      due = max(this.every * this.ri, 1 / 60) * 1.5, // late is late by the measure of 60, however fast the screen
      late = this.ri ? this.ft.filter(x => x > due).length / n : 0,
      m = this.ft.sort((a, b) => a - b)[n >> 1],
      cool = this.fps === 30 && !this.capped;
    this.ft.length = 0;
    if (m > this.goal) {
      if (this.cap0 === undefined) {
        this.cap0 = m;
        this.capL = this.lv;
      } else if (!this.capped && this.lv >= this.capL + 2 && m > this.cap0 * 0.93 && m > 0.0315 && m < 0.0355) {
        this.capped = 1;
        this.probe = false;
        this.good = 0;
        this.fail.fill(0);
        this.level(this.capL);
        this.pace();
        return;
      } // low power mode holds every page at 30 frames, however light
      this.down(m > this.goal * 1.7 ? 2 : 1);
      return;
    }
    if (m < this.goal * 0.84) this.cap0 = undefined;
    if (late > 0.2 || (this.full() && this.lv < 2)) {
      this.load.length = 0;
      this.good = 0;
      if (++this.rough > 2) this.down(1);
      return;
    }
    this.rough = 0;
    this.held++;
    if (this.probe) {
      // it holds at 60: this is the level, and from here every second picture is left out
      this.probe = false;
      this.good = 0;
      this.pace();
      return;
    }
    if (late > 0.06 || m > (this.goal > 0.03 ? 0.0345 : this.goal * 0.84)) {
      this.good = max(0, this.good - 2);
      return;
    }
    // where the rate is ours to choose nothing swings: more detail only on the card's own word that it is half idle, or with new ground under him
    if (this.want === 1 && (++this.calm < 60 || !this.idle())) return;
    if (++this.good > 9 << min(7, this.fail[this.lv - 1] || 0) && this.lv > 0) {
      this.good = 0;
      if (!this.room(m)) return;
      this.level(this.lv - 1);
      if (cool) {
        this.probe = true;
        this.pace();
      }
    }
  },
};

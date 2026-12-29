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
  how: 'for a test', // why the level is the one it is (Settings, Show frame rate)
  // the level a device begins with
  detect() {
    const m = matchMedia('(pointer:coarse)').matches,
      c = navigator.hardwareConcurrency || 4,
      d = gl.getExtension('WEBGL_debug_renderer_info'),
      g = d ? gl.getParameter(d.UNMASKED_RENDERER_WEBGL) : '',
      ios = /OS (\d+)_/.exec(navigator.userAgent),
      is = (q, how) => ((this.how = how), q);
    if (/swiftshader|llvmpipe|software/i.test(g)) return is(0, 'no graphics card');
    // every Apple phone and tablet of the last eight years has a card for the middle level and is never sent below it, whatever anybody has measured
    const sure = (Governor.sure = m && /Apple/i.test(g) && !(ios && +ios[1] < 17)),
      k = Governor.kept();
    if (k.q !== undefined && !(sure && !k.q)) return is(k.q, k.how);
    if (sure) return is(1, min(Stage.w, Stage.h) < 700 ? 'for an Apple phone' : 'for a tablet');
    if (/Mali-(T|G[35]\d\b)|Adreno\D*[1-5]\d\d\b|PowerVR/i.test(g)) return is(0, 'for a small card');
    if (m) return is(1, 'for a phone');
    return c >= 6 || /RTX|RX|Apple M|GTX 1[0-9]|Arc/i.test(g) ? is(2, 'for a computer') : is(1, 'for a small computer');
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
    Governor.again();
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
      // a change of level (Governor) comes after the frame's picture, and the screen would show one empty frame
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
    if (Snd.ix && Snd.ctx) Snd.echoes(id); // how its rooms answer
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
    if (Probe.on) Probe.bench ? Probe.tap() : Probe.hook(), Probe.mark('gl');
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
    R.probing = Probe.on && !Probe.bench; // (the fight bench draws with the game's own programs)
    R.init(this.q);
    R.lodK = LODK[this.q];
    R.half = this.q === 0;
    const mats = Materials.seek();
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
    await Promise.race([mats, Files.wait(2)]);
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
    if (!window.MANUAL) {
      Work.add(Stuff.ready(), 2);
      this.follow.then(() => Work.add(Materials.later(), 2)).catch(() => 0);
    }
    $('#load').classList.add('off');
    setTimeout(() => $('#load').remove(), 900);
    addEventListener('resize', () => this.fit());
    document.addEventListener('visibilitychange', () => {
      if (document.hidden && G.mode === 'play') UI.pause(true);
      // what was measured before the gap says nothing about now
      this.last = this.prev = performance.now();
      this.rd.length = 0;
      Governor.fresh(2);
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
      Governor.arrive();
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
  want: 60, // Opt 'fps': 60, 30, 0 for every refresh, or 1: 60 if it can be held, else an even 40 or 30 (Governor)
  fps: 60, // …and what that asks for
  hz: 0, // what the screen does, as measured
  ri: 0, // seconds from one refresh to the next
  every: 1,
  rd: [],
  slack: 0,
  prev: 0,
  // The screen's own beat: the shortest gaps seen lately, taken together. While pictures are drawn a turn comes only when the card lets it come: one that falls behind makes
  // every gap two beats long, all of them alike, and for a while it passed for a screen of thirty turns. Then nothing was late any more, the phone slowed its card down until
  // the work just filled the longer time, and it stayed at thirty until he opened a page. So a faster beat is believed at once, a slower one only of turns in which the card has
  // nothing to do: behind a page that is open, or, where it is doubted in play, for the length of a blink in which nothing is drawn (hush).
  undrawn: 0, // turns of the screen since the last picture
  clean: [], // …and their gaps, once the card is through with it
  hush: 0,
  doubts: 0,
  doubtT: -1e9,
  beat(t) {
    const d = (t - this.prev) / 1000,
      a = this.rd,
      c = this.clean;
    this.prev = t;
    if (++this.undrawn < 4) c.length = 0;
    if (!(d > 0.0025 && d < 0.1)) return;
    if (this.undrawn > 3) {
      if (c.push(d) < 4) return;
      const r = c.sort((x, y) => x - y)[1];
      c.length = this.hush = this.slack = a.length = 0;
      if (r < 0.036) this.believe(r);
      return;
    }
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
    const alike = a[21] < a[2] * 1.25,
      first = !this.ri;
    a.length = 0;
    if (first && r > 1 / 46) this.believe(1 / 60), (this.assumed = true); // until it has been heard by itself
    if (this.ri && r > this.ri * 1.3) {
      if (first) this.doubt(t, 0);
      else if (alike && ++this.slack > 3) this.doubt(t, 2000);
      else if (!alike) this.slack = 0;
      return;
    }
    this.slack = 0;
    if (r < 0.036) this.believe(r);
    // a screen that was slow a while ago (a phone saving its battery, or itself from heat) need not be so any more
    if (this.hz < 46) this.doubt(t, 3e4);
  },
  // is it the screen or the card? It is asked in a quiet moment, after half a minute again, and then ever less often; never in a fight, where a blink is a stutter,
  // and rather while he stands and the eye stands, where it is not seen: for that it waits (two seconds; half a minute where nothing presses; not at all at the start)
  doubtful: 0,
  doubt(t, wait) {
    if (t - this.doubtT < min(24e4, 3e4 * 2 ** (this.doubts - 1)) || G.combat || Governor.fight) return;
    if (Governor.quiet === false && t - (this.doubtful || (this.doubtful = t)) < wait) return;
    this.doubtful = 0;
    if (t - this.doubtT > 6e5) this.doubts = 0;
    this.doubts++;
    this.doubtT = t;
    this.slack = 0;
    this.hush = 9;
  },
  // the screen itself may have become slower, and it is about to be asked: until then pictures that come late say nothing about the card (Governor.judge)
  unsure(t) {
    return this.slack > 0 && !G.combat && t - this.doubtT >= min(24e4, 3e4 * 2 ** (this.doubts - 1));
  },
  believe(r) {
    const was = this.assumed ? 0 : this.hz; // (sixty that were only taken for granted have not become slower)
    this.assumed = false;
    this.ri = this.ri && abs(r - this.ri) < this.ri * 0.08 ? this.ri + (r - this.ri) * 0.3 : r;
    this.hz = 1 / this.ri;
    if (was > 46 && this.hz < 46) Governor.slowed();
    this.pace();
  },
  // 60 asked of 120 is every second refresh, of 144 every second (72), of 90 every one: 60 does not go into 90 evenly, and 45 would be less than was asked
  per(f) {
    return f && this.hz ? max(1, floor(this.hz / (f * 0.85))) : 1;
  },
  pace() {
    Governor.refit();
    this.every = this.per(this.fps) + Governor.now.skip;
    Work.share = this.every * (this.ri || 1 / 60) > 0.022 ? 13 : 8;
  },
  setRate(v) {
    this.want = v;
    this.fps = v === 1 ? 60 : v;
    Governor.again();
  },
  // Behind the loading page the title is drawn some dozen times on end and waited for. A quick answer is a strong card; a slow one says nothing at all, for shaders are still
  // being finished then, packs are unfolded and the card is asleep (Governor.weigh)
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
    if (ms < 12) ms = min(ms, go(16)); // awake by now, if it was asleep
    this.ms = ms;
    Governor.weigh(ms);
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
  worked: 0, // how long the last picture's script took, with what ran at its end, in seconds
  loop(t) {
    requestAnimationFrame(t => this.loop(t));
    this.beat(t);
    if (document.hidden) {
      this.last = t;
      return;
    }
    // for the length of a blink the sea stands still, so that the screen can be heard by itself (beat)
    if (this.hush) {
      this.hush--;
      this.last = this.seen = t;
      return void Work.turn();
    }
    const raw = (t - this.last) / 1000,
      dt = min(0.1, raw),
      idle = !this.paused && this.veiled(min(0.1, (t - (this.seen || t)) / 1000)),
      n = idle ? max(this.every, round((this.hz || 60) / 14)) : G.mode === 'title' && this.want === 1 ? max(this.every, this.per(30)) : this.every; // the title is a still sea
    this.seen = t;
    // Half a beat of slack keeps the count right when the browser's clock wobbles. Cool with nothing to leave out means
    // the screen looked slow: if that was only the card being busy, holding to 30 by the clock shows the real beat again
    if (raw < max(n < 2 && this.fps === 30 ? 0.029 : 0.0065, (n - 0.5) * this.ri)) return void Work.turn();
    this.last = t;
    if (this.paused) {
      this.meterFrames = this.meterTime = 0;
      return void Governor.resting(); // the sea stands still behind a page: a moment to find out what the card can do
    }
    const worked = this.worked;
    this.undrawn = 0;
    this.frame(dt);
    if (this.meter) this.measure(raw, worked);
    if (!idle) Governor.see(raw, worked), Diary.see(raw, worked);
  },
  // Count frames actually submitted during play, including slow frames.
  // A menu or background gap must never be part of a fresh reading.
  showRate(on) {
    this.meterTime = this.meterFrames = this.meterWork = 0;
    const el = $('#frame-rate');
    if (!el) return;
    el.textContent = '';
    el.hidden = !on;
    this.meter = on ? el : null;
  },
  measure(dt, worked = 0) {
    if (G.mode !== 'play' || G.cut || document.hidden || Layer.top) {
      this.meterTime = this.meterFrames = this.meterWork = 0;
      if (this.meter.textContent) this.meter.textContent = '';
      return;
    }
    if (this.meterFrames++) (this.meterTime += dt), (this.meterWork += worked);
    if (this.meterTime < 1) return;
    const n = this.meterFrames - 1;
    this.meter.textContent = Governor.tell(round(n / this.meterTime), (this.meterWork / n) * 1000);
    this.meterTime = this.meterWork = 0;
    this.meterFrames = 1;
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
    dt = max(dt, 1e-4); // two turns of the screen can carry the same time: speeds are ways divided by it, and one 0 / 0 ends up in the camera and turns the picture black for good
    try {
      Mesh.tris = 0;
      Purse.open((this.t0 = performance.now()));
      Perf.turn(), Perf.mark('update'); // sys/perf.js: who takes how long, when somebody asks
      G.update(dt);
      Perf.end(), Perf.mark('sound');
      // (what breaks in the sound must not cost the picture)
      if (!Perf.off.sound && !this.resting('sound'))
        try {
          Snd.update(dt);
        } catch (e) {
          this.fault('sound', e);
        }
      Perf.end();
      if (G.mode === 'away') return; // between regions there is nothing whole to draw, and the screen is dark
      const moved = performance.now();
      const asked = Governor.begin();
      Perf.mark('draw');
      R.render(G.focus || G.player.pos);
      for (let i = Governor.extra(); i > 0; i--) R.render(G.focus || G.player.pos); // (he stands still, and the card is being weighed)
      if (Warm.left && Warm.left.length && !window.MANUAL) Warm.step(0);
      if (asked) Governor.end(asked);
      Purse.draw += (min(6, performance.now() - moved) - Purse.draw) * 0.05;
      Perf.end(), Perf.mark('work');
      if (!this.resting('work'))
        try {
          Work.turn(this.t0);
        } catch (e) {
          this.fault('work', e);
        }
      Perf.end();
      this.worked = (performance.now() - this.t0) / 1000;
      if (asked) Governor.handed();
      this.broken = 0;
    } catch (e) {
      // one picture that breaks is noted and the next one tried; only when none comes through for a second and a half is he told
      this.broken = (this.broken || 0) + 1;
      try {
        this.fault('picture', e);
      } catch (x) {
        this.broken = 1e3; // (the tests)
      }
      if (this.broken > 90 && !this.err) {
        this.err = 1;
        console.error(e.stack || e);
        this.oops('Something broke below: ' + (e.message || e) + '. Pause, copy the report and send it to us, please.');
      }
    }
  },
  // One part of the game has broken in this picture. It is noted with the place it happened, and the part is tried again in the next picture; one that breaks again and again rests
  // for a second in between. The tests want it loud (STRICT)
  faults: {},
  fault(name, e) {
    if (window.STRICT || window.MANUAL) throw e;
    const q = (this.faults[name] ||= { n: 0, till: 0 });
    q.n++;
    if (q.n > 6) (q.n = 4), (q.till = performance.now() + 1000);
    const at = String((e && e.stack) || e).split('\n').slice(0, 5).map(l => l.trim().replace(/https?:.*?\/v\/[^/]*\//, '')).join(' < ').slice(0, 420),
      said = `${name}: ${(e && e.message) || e} | ${at}`;
    if (q.said === said) return;
    q.said = said;
    console.error('[broken part]', said);
    Diary.note('BROKE ' + said);
    try {
      localStorage.setItem('hadal.broke', said);
    } catch (e) {}
  },
  resting(name) {
    const q = this.faults[name];
    return !!q && q.till > performance.now();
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
  // the steps of the governor (sys/governor.js), for whoever measures
  lv: 0,
  level(l) {
    Governor.set(l);
  },
};

// ───────────────────────── sound: places, creatures, blows, speech, and music that follows the fight ─────────────────────────
// Files live in one folder: index.json, packs of short sounds (NAME.bin) and long pieces (NAME.mp3), all baked by baker/audio_*.cpp.
// Newer sounds are made by tools/sound (docs/SOUND.md); a pack called more_NAME always comes and goes with NAME.
// A sound that is missing is silent, and the console of the development page says so. Nothing in here may ever stop the game.
// for Snd.answering, over the samples from i to e
const addUp = (a, b, i, e) => {
    for (; i < e; i++) a[i] += b[i];
  },
  energy = (x, i, e) => {
    let s = 0;
    for (; i < e; i++) s += x[i] * x[i];
    return s;
  },
  letDown = (x, i, n) => {
    for (const from = i / n, w = 1.5708 / (1 - from); i < n; i++) x[i] *= Math.cos((i / n - from) * w);
  };
const Snd = {
  muted: false,
  ix: null,
  buf: {},
  packs: {},
  last: {},
  lastAt: {}, // where that was, and how loud
  turn: {}, // a shuffled hand of each sound's takes: none comes twice until all have been
  missed: new Set(),
  folded: {}, // name → what decodes it, for long sounds heard now and then. They are let go again when nobody has asked for a while
  live: new Set(), // what is sounding: { lv, src, g }
  lean: false, // a phone or tablet: fewer at once, thinner layers
  pos: [0, 0, 0],
  yaw: 0,
  track: null,
  hot: 0,
  vols: { all: 1, music: 1, effects: 1, voices: 1 },
  // how a great sound pushes the others down: [music and ambience to, for seconds]
  DUCK: {
    parry: [0.42, 0.5],
    burn: [0.5, 0.7],
    crack: [0.2, 1.6],
    felled: [0.3, 3.5],
    death: [0.12, 4.5],
    drown: [0.15, 4],
    hurtBig: [0.6, 0.4],
    kindle: [0.45, 2.4],
    ascend: [0.25, 6],
    descend: [0.4, 7],
    bellSlam: [0.6, 0.7],
    landHuge: [0.3, 1.3],
    stab: [0.6, 0.5],
    stance: [0.5, 0.8],
    bellBreak: [0.45, 1.4],
    abbessNova: [0.5, 0.9],
    abbessScream: [0.25, 2.4],
    abbessDie: [0.3, 6],
    tamsinFalls: [0.3, 1.5],
    tamsinRoar: [0.6, 0.8],
    tamsinGush: [0.6, 1.8],
    tamsinCry: [0.4, 1.7],
    tamsinDie: [0.35, 5],
    tamsinSet: [0.3, 5],
    hermitDie: [0.4, 2.5],
    leviathan: [0.6, 4],
  },
  UI: { ui: 1, note: 1, save: 1, deny: 1, lock: 1, hover: 1, page: 1, fold: 1, uiBack: 1, uiOn: 1, uiOff: 1, uiNotch: 1, uiOpen: 1, uiShut: 1, breathHeld: 1, breathFree: 1 },

  // ───── starting up
  init(o) {
    if (this.ctx) return;
    const AC = window.AudioContext || window.webkitAudioContext;
    let c = o && o.ctx;
    this.lean = matchMedia('(pointer: coarse)').matches;
    if (!c) {
      if (!AC) return;
      try {
        // A phone mixes in larger portions, so that a busy moment does not tear a hole in the sound, and 32,000 times a second instead of 48,000:
        // what is lost lies above 16 kHz. Only Chromium is asked for that, for Safari has been unwell at any rate but the device's own
        c = new AC(this.lean ? { latencyHint: 'balanced', ...(navigator.userAgentData && { sampleRate: 32000 }) } : { latencyHint: 'interactive' });
      } catch (e) {
        try {
          c = new AC();
        } catch (e2) {
          return;
        }
      }
    } else this.offline = true;
    this.ctx = c;
    this.clear = Math.min(20000, c.sampleRate / 2); // a filter as open as it can be
    try {
      this.muted = localStorage.getItem('hadal.mute') === '1';
      Object.assign(this.vols, JSON.parse(localStorage.getItem('hadal.vol') || '{}'));
      this.sess = localStorage.getItem('hadal.session') || 'playback';
    } catch (e) {}
    const g = (v, to) => {
      const n = c.createGain();
      n.gain.value = v;
      if (to) n.connect(to);
      return n;
    };
    // the way out: a gentle hand on the loudest moments, then a soft ceiling
    const sh = c.createWaveShaper(),
      cv = new Float32Array(2049);
    for (let i = 0; i < 2049; i++) {
      const x = i / 1024 - 1,
        a = Math.abs(x * 1.5);
      cv[i] = Math.sign(x) * (a < 0.7 ? a : 0.7 + 0.28 * Math.tanh((a - 0.7) / 0.28));
    }
    sh.curve = cv;
    this.out = g(this.muted ? 0 : 1, c.destination);
    sh.connect(this.out);
    const post = g(1 / 1.5, sh),
      cp = c.createDynamicsCompressor();
    cp.threshold.value = -10;
    cp.knee.value = 8;
    cp.ratio.value = 3.5;
    cp.attack.value = 0.006;
    cp.release.value = 0.2;
    cp.connect(post);
    this.pre = g(1, cp);
    // A filter that is wanted now and then. The sound goes past it until it is sent through (pass), for one that changes nothing is as much work as
    // one that does
    const aside = (from, to, type, hz, q, gain = 0) => {
      const f = c.createBiquadFilter(),
        w = { f, past: g(1, to), into: g(0, f) };
      f.type = type;
      f.frequency.value = hz;
      f.Q.value = q;
      f.gain.value = gain;
      f.connect(to);
      from.connect(w.past);
      from.connect(w.into);
      return w;
    };
    // groups: settings, then the wall that pause and wounds put up, then ducking
    this.gMus = g(1, this.pre);
    this.gFx = g(1, this.pre);
    this.gSay = g(1, this.pre);
    this.mus = g(1);
    this.amb = g(1.3);
    this.sfx = g(0.84, this.gFx);
    this.ui = g(1, this.gFx);
    this.wetWay = g(1);
    this.wetK = g(1, this.wetWay);
    const mus = g(1);
    this.mid = aside(this.mus, mus, 'peaking', 800, 0.4, -8); // takes out the middle of the music, where voices are
    this.walls = [
      [mus, this.gMus],
      [this.amb, this.gFx],
      [this.wetWay, this.pre],
    ].map(([from, to]) => aside(from, to, 'lowpass', this.clear, 0.3));
    // the place: everything sends a little of itself here, as loud as its own group is set. It answers from behind the same wall as the rest
    this.wetIn = this.wetK;
    if (this.lean) {
      // A phone works out the answer for one ear. Both get it, and a hundredth of a second later once more, the one of them upside down: that is as
      // wide as a room, for half the work
      const d = c.createDelay(0.05),
        both = c.createChannelMerger(2);
      this.wetIn = g(0.8, this.wetK);
      d.delayTime.value = 0.011;
      this.wetIn.connect(d);
      for (const k of [0, 1]) {
        const n = g(k ? -0.75 : 0.75);
        d.connect(n);
        n.connect(both, 0, k);
      }
      both.connect(this.wetK);
    }
    this.hall = g(1);
    this.send = g(1, this.hall);
    this.sendMus = g(1, this.hall);
    this.sendSay = g(1, this.hall);
    this.vol();
    this.un = false;
    this.ready = this.open();
    if (this.offline) return;
    const wake = () => this.unlock();
    for (const e of ['pointerup', 'touchend', 'keydown', 'mousedown']) addEventListener(e, wake, { passive: true, capture: true });
    document.addEventListener('visibilitychange', () => this.away(document.hidden));
    // the game may stop drawing for a moment, the music may not
    setInterval(() => {
      if (document.hidden) return;
      this.wakes();
      this.clock();
      if (this.jugs.length && performance.now() - this.poured > 100) this.pours(8);
    }, 120);
  },
  async bytes(f) {
    const e = document.getElementById('file:audio/' + f);
    if (e) {
      const s = atob(e.textContent.trim()),
        u = new Uint8Array(s.length);
      for (let i = 0; i < u.length; i++) u[i] = s.charCodeAt(i);
      return u;
    }
    for (let k = 0; ; k++)
      try {
        const r = await fetch((window.DEV ? 'build/snd/ship/' : 'audio/') + f);
        if (!r.ok) throw new Error(r.status);
        return new Uint8Array(await r.arrayBuffer());
      } catch (x) {
        if (k > 2) throw x;
        await new Promise(r => setTimeout(r, 900 * (k + 1)));
      }
  },
  async open() {
    try {
      this.index(JSON.parse(new TextDecoder().decode(await this.bytes('index.json'))));
    } catch (e) {
      return;
    }
    if (this.place || !this.offline) this.echoes(this.place || (typeof World !== 'undefined' && World.region) || 'shoal');
    await this.need('core');
    this.need('moments').then(() => this.need('things')).then(() => this.need('rare'));
    this.region(this.place || (typeof World !== 'undefined' && World.region) || 'shoal', true);
    const t = this.track;
    if (t) {
      this.track = null;
      this.music(t);
    }
  },
  index(ix) {
    this.ix = ix;
    // where each sound is, and the takes a name has: name1, name2… and the bare name, if that exists beside them
    this.where = {};
    this.vary = {};
    for (const p in this.ix.packs) for (const n in this.ix.packs[p].at) this.where[n] = p;
    for (const n in this.where) {
      const m = /^(.*\D)\d+$/.exec(n);
      if (m) (this.vary[m[1]] = this.vary[m[1]] || (this.where[m[1]] ? [m[1]] : [])).push(n);
    }
  },
  rates: {},
  // Quiet or dark pieces are kept at a lower rate: half the memory, no loss anyone could hear
  decode(u8, rate, o) {
    if (Opus.is(u8)) {
      const hz = Opus.rate(rate);
      return Opus.open(u8, hz, o)
        .then(({ ears, top, e }) => this.pour(Object.assign(this.ctx.createBuffer(ears.length, ears[0].length, hz), { top, e }), ears))
        .catch(e => (console.error('a sound that will not open: ' + e.message), null));
    }
    return new Promise(r => {
      const c = this.ctx,
        buf = u8.slice().buffer;
      let x = c;
      // (one for each rate and not one for each sound: every context brings a thread of its own for this)
      if (rate && rate < c.sampleRate)
        try {
          x = this.rates[rate] || (this.rates[rate] = new (window.OfflineAudioContext || window.webkitOfflineAudioContext)(1, 1, rate));
        } catch (e) {
          x = c;
        }
      const bad = () => (x === c ? r(null) : ((x = c), this.decode(u8).then(r)));
      try {
        const p = x.decodeAudioData(buf, r, bad);
        if (p && p.catch) p.catch(() => {});
      } catch (e) {
        bad();
      }
    });
  },
  // Fills a buffer. Copying is the one part of it that only the page's own thread can do, and a minute of music is twenty megabytes: in play it goes a little in
  // every picture, the shortest first (pours). Behind a loading page, and while nothing is drawn, all at once
  jugs: [],
  pour(b, ears) {
    if (this.offline || (typeof Work !== 'undefined' && Work.ms > 16) || !(performance.now() - this.poured < 100)) {
      ears.forEach((x, k) => b.copyToChannel(x, k)); // (getChannelData would count it all as the script's as well)
      return b;
    }
    return new Promise(ok => {
      const n = ears.length * ears[0].length,
        i = this.jugs.findIndex(q => q.n > n);
      this.jugs.splice(i < 0 ? this.jugs.length : i, 0, { b, ears, n, k: 0, at: 0, ok });
    });
  },
  pours(ms = 0.3) {
    const t = (this.poured = performance.now()),
      l = this.jugs;
    while (l.length) {
      const q = l[0],
        x = q.ears[q.k],
        e = Math.min(x.length, q.at + 24576);
      // (it is filled to the end even if something is wrong with it, or whoever waits for it waits for ever)
      try {
        q.b.copyToChannel(q.at || e < x.length ? x.subarray(q.at, e) : x, q.k, q.at);
      } catch (err) {}
      q.n -= e - q.at;
      q.at = e;
      if (e === x.length) (q.at = 0), q.k++;
      if (q.k === q.ears.length) l.shift(), q.ok(q.b);
      if (performance.now() - t > ms) return;
    }
  },
  // the same sound at another rate
  atRate(b, hz) {
    const A = window.OfflineAudioContext || window.webkitOfflineAudioContext;
    if (!A) return b;
    return new Promise((yes, no) => {
      const c = new A(b.numberOfChannels, Math.ceil(b.duration * hz), hz),
        s = c.createBufferSource();
      s.buffer = b;
      s.connect(c.destination);
      s.start();
      c.oncomplete = e => yes(e.renderedBuffer);
      const p = c.startRendering();
      if (p && p.catch) p.catch(no);
    });
  },
  // mp3 decoders disagree about the padding at the start of a file; the true length settles it
  lead(b, n, sr) {
    const extra = b.length / b.sampleRate - n / 44100;
    return extra > 0.018 ? Math.min(extra, 1105 / sr) : 0;
  },
  // when a take is loudest, in seconds from its beginning. Opus.thread has listened to it already
  topOf(s) {
    if (s.top === undefined) s.top = s.b.top !== undefined ? Math.max(0, s.b.top - s.off) : Opus.loudest(s.b.getChannelData(0), Math.round(s.off * s.b.sampleRate), s.b.sampleRate);
    return s.top;
  },
  // how much later than the picture a sound reaches him. The device says so, and a phone may need a tenth of a second
  lag() {
    const c = this.ctx;
    return Math.min(0.2, Math.max(0, (c.baseLatency || 0) + (c.outputLatency || 0) - 0.03));
  },
  // in how many seconds will the game be s seconds further? It stands still after a hard blow, and goes slowly after a great one (G.update)
  real(s) {
    if (typeof G === 'undefined' || s <= 0) return s;
    let T = 0;
    const back = Math.min(0.2, Math.max(0, G.slowT)),
      from = 1 + (G.slowK - 1) * back * 5;
    for (const [l, k] of [
      [G.stop, 0.035],
      [G.slowT - back, G.slowK],
      [back, (1 + from) / 2],
    ]) {
      if (!(l > 0)) continue;
      if (s < l * k) return T + s / k;
      T += l;
      s -= l * k;
    }
    return T + s;
  },
  // the packs that come with a creature or a place; asking twice costs nothing
  need(p) {
    const k = this.ix && this.ix.packs[p];
    if (!k) return Promise.resolve();
    if (this.packs[p]) return this.packs[p];
    // after it its newer takes, and after those the third of them that a phone leaves out (tools/opus/apart.mjs)
    const first = this.fetch(p),
      next = !/^more_/.test(p) ? 'more_' + p : this.lean ? '' : p.replace('more_', 'rest_');
    if (this.ix.packs[next]) first.then(() => this.packs[p] === first && this.need(next));
    return first;
  },
  // What is unfolded in play goes through the queue of heavy work (sys/work.js), ahead of ground and everything else: one take begins in one picture and not twenty in
  // the same. Behind a loading page, and for the tools, all at once. g: a generator that yields what it waits for
  unfold(g) {
    if (typeof Work !== 'undefined' && Work.ms <= 16 && !this.offline) return Work.add(g, -1);
    const on = v => {
      const r = g.next(v);
      return r.done ? r.value : Promise.resolve(r.value).then(on);
    };
    return new Promise(ok => ok(on()));
  },
  fetch(p) {
    const k = this.ix.packs[p],
      S = this;
    return (this.packs[p] = this.bytes(k.f)
      .then(u =>
        Promise.all(
          Object.keys(k.at).map(async n => {
            const a = k.at[n];
            let coming = null;
            const open = () =>
              S.unfold(
                (function* () {
                  const b = yield S.decode(u.subarray(a[0], a[0] + a[1]), S.lean ? Math.min(a[5] || 32000, 32000) : a[5] || 0, { deep: S.lean ? SMALL[n.replace(/(\D)\d+$/, '$1')] : 0 });
                  if (!b || !S.packs[p]) return;
                  S.buf[n] = { b, vol: a[2], lufs: a[3], off: S.lead(b, a[4], a[6] || 44100), used: S.now(), from: p.replace(/^(more|rest)_/, '') };
                  S.opened++;
                  // let go of and wanted again before long: it stays twice as long as it did
                  if (S.now() - S.went[n] < 150) S.stay[n] = Math.min(8, 2 * (S.stay[n] || 1));
                })(),
              );
            // what is hardly ever heard stays folded until it is asked for. Of what a phone has to keep at hand, it keeps two of every three new takes
            const aside = /moments$/.test(p) || (this.lean && ASIDE.test(n)),
              late = SELDOM.has(n) || aside || (a[4] > 1.6 * 44100 && (/amb_/.test(p) || LONG.test(n))),
              few = this.lean && !/^kit_/.test(p);
            if (this.lean && !aside && /^more_(core|foe)/.test(p) && /[369]$/.test(n)) return;
            if (late || few) this.folded[n] = () => coming || (coming = open().finally(() => (coming = null)));
            if (late) return;
            // And of those one take lies open on a phone, the next by the time it is wanted (ahead)
            const name = n.replace(/\d+$/, ''),
              l = few && this.vary[name];
            if (few) this.prompt[l ? name : n] = 1;
            if (!l || l[0] === n) await open();
          }),
        ),
      )
      .catch(() => {
        delete this.packs[p];
      }));
  },
  prompt: {}, // sounds of which a phone always has a take at hand
  // the only take of its sound that lies open?
  alone(n) {
    const l = this.vary[n.replace(/\d+$/, '')];
    return !l || !l.some(m => m !== n && this.buf[m]);
  },
  // the take after the one that was just picked, unfolded while that one sounds
  ahead(name) {
    const hand = this.turn[name];
    if (!hand || hand.some(n => this.buf[n])) return;
    // half a dozen of them lying open are enough for a phone. The next time he comes this way it will be others
    if (this.vary[name].filter(n => this.buf[n]).length > 5) return;
    const n = hand.find(n => this.folded[n]);
    if (n) this.folded[n]();
  },
  free(p) {
    if (!this.packs[p] || /^((more|rest)_)?(core|moments|things|rare)$/.test(p)) return;
    delete this.packs[p];
    this.free('more_' + p);
    this.free('rest_' + p);
    for (const n in this.ix.packs[p].at) delete this.buf[n], delete this.folded[n];
  },
  unlock() {
    const c = this.ctx;
    if (!c || this.offline) return;
    if (!this.un) {
      this.un = true;
      try {
        if (navigator.audioSession) navigator.audioSession.type = this.sess;
        else if (this.sess === 'playback' && /iP(hone|ad|od)/.test(navigator.userAgent)) this.hush0();
      } catch (e) {}
      const s = c.createBufferSource();
      s.buffer = c.createBuffer(1, 1, 22050);
      s.connect(c.destination);
      s.start(0);
    }
    if (c.state !== 'running' && !document.hidden && !this.muted) {
      const p = c.resume();
      if (p && p.catch) p.catch(() => {});
    }
  },
  // The page goes out of sight, or comes back. What is cut off in the middle clicks, so it is faded
  away(v) {
    const c = this.ctx,
      g = this.out.gain,
      t = this.now(),
      stop = () => document.hidden && c.suspend().catch(() => {});
    if (!this.un || this.muted) return;
    try {
      if (this.silent && this.sess === 'playback') v ? this.silent.pause() : this.silent.play().catch(() => {});
      g.cancelScheduledValues(t);
      if (v) {
        g.setTargetAtTime(0, t, 0.01);
        // a phone that is put away may not give the page another turn, and then the music would go on in a pocket
        if (this.lean) stop();
        else setTimeout(stop, 70);
      } else {
        g.setValueAtTime(0, t);
        g.setTargetAtTime(1, t, 0.08);
        this.unlock();
      }
    } catch (e) {}
  },
  // After a call, or another app, an iPhone may say that the sound is running while its clock stands still, and nothing is heard until the page is
  // loaded again (WebKit bug 263627). Stopping it and starting it once more helps
  wakes() {
    const c = this.ctx,
      t = performance.now();
    if (!this.un || this.muted || c.state !== 'running' || c.currentTime !== this.beat) {
      this.beat = c.currentTime;
      this.beatT = t;
    } else if (t - this.beatT > 1000) {
      this.beatT = t + 2000; // the next try can wait
      const again = () => !document.hidden && !this.muted && c.resume();
      c.suspend().then(again).catch(() => {});
    }
  },
  // on a phone: 'playback' sounds even with the silent switch on and stops other music; 'ambient' obeys the switch and mixes with it
  sess: 'playback',
  session(kind) {
    if (!kind) return this.sess;
    this.sess = kind;
    try {
      localStorage.setItem('hadal.session', kind);
      if (navigator.audioSession) navigator.audioSession.type = kind;
    } catch (e) {}
    if (kind === 'ambient' && this.silent) this.silent.pause();
    return kind;
  },
  // older iPhones only play with the silent switch on if a media element is playing too
  hush0() {
    const a = new Audio(
      'data:audio/wav;base64,UklGRkQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YSAAAACAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgA==',
    );
    a.loop = true;
    a.setAttribute('playsinline', '');
    a.play().catch(() => {});
    this.silent = a;
  },
  now() {
    return this.ctx ? this.ctx.currentTime : 0; // a fidget may ask before the first touch has let sound begin
  },
  on() {
    const c = this.ctx;
    return !!c && !!this.ix && (c.state === 'running' || !!this.offline);
  },

  // ───── one sound
  pick(name) {
    const all = this.vary && this.vary[name];
    if (!all) return name;
    for (let k = 0; k < 2; k++) {
      const hand = this.turn[name] || (this.turn[name] = []);
      // on a phone one that lies open, if there is one
      let i = this.lean ? hand.findIndex(n => this.buf[n]) : -1;
      if (this.lean && i < 0) {
        // the next is not unfolded yet: one that lies open and was not heard this very moment comes before one that comes late, one of the three that have been silent longest
        const l = all.filter(n => this.buf[n] && this.now() - this.buf[n].used > 0.06).sort((a, b) => this.buf[a].used - this.buf[b].used);
        if (l.length) return this.ahead(name), l[Math.floor(Math.random() * Math.min(3, Math.ceil(l.length / 2)))];
      }
      if (i < 0) i = hand.findIndex(n => this.buf[n] || this.folded[n]);
      if (i >= 0) {
        hand.was = hand.splice(i, 1)[0];
        if (this.lean) this.ahead(name);
        return hand.was;
      }
      // deal again; the one just heard goes to the bottom
      const was = hand.was;
      this.turn[name] = all.map(n => [n === was ? 2 : Math.random(), n]).sort((x, y) => x[0] - y[0]).map(q => q[1]);
      this.turn[name].was = was;
    }
    return all[0];
  },
  // a cry that, at this pitch, can still be at its loudest in s seconds, if there is one among the next few
  fits(name, s, r = 1) {
    let n;
    for (let i = 0; i < 3; i++) {
      n = this.pick(name);
      if (!this.buf[n] || this.topOf(this.buf[n]) / r < s + 0.06) break;
    }
    return n;
  },
  // unfold what will be wanted in a second, so that it does not come late
  warm(...names) {
    for (const name of names) {
      const l = (this.vary && this.vary[name]) || [name];
      if (this.lean && l.some(n => this.buf[n])) continue;
      for (const n of this.lean ? l.filter(n => this.folded[n]).slice(0, 1) : l) if (!this.buf[n] && this.folded[n]) this.folded[n]();
    }
  },
  has(name) {
    name = ALIAS[name] || name;
    return !!this.where && !!(this.where[name] || this.vary[name]);
  },
  lost(name) {
    if (!window.DEV || this.missed.has(name)) return;
    this.missed.add(name);
    console.warn('[sound] nothing called ' + name);
  },
  // how far a sound carries when nobody says: metres to half its strength. Small ones die on the way (CARRY, in score.js)
  carries: {},
  carry(name) {
    let r = this.carries[name];
    if (r === undefined) {
      const k = CARRY.find(q => q[0].test(name));
      r = this.carries[name] = k ? k[1] : 11;
    }
    return r;
  },
  // level, side and dullness of something at a place in the world
  ears: 1,
  hear(p, o) {
    const dx = p[0] - this.pos[0],
      dy = (p[1] || 0) - this.pos[1],
      dz = p[2] - this.pos[2],
      flat = Math.hypot(dx, dz),
      far = Math.max(0, Math.hypot(dx, dy, dz) - 3),
      a = Math.atan2(dx, dz) - this.yaw,
      near = Math.min(1, flat / 5),
      R = (o.reach || 11) * this.ears, // further in the dark, when he listens (suspects.js)
      out = Math.max(0, Math.min(1, (far / R - 3.2) / 2.3)); // from three times as far it sinks into silence, or a quiet place would be full of steps a street away
    o.far = far;
    o.g = (1 / (1 + Math.pow(far / R, 1.5))) * (1 - out) * (1 - out);
    o.pan = Math.max(-1, Math.min(1, -Math.sin(a) * near * 0.75));
    // distance takes the edge off; so does being behind you
    o.cut = Math.min(this.clear, 17000 / (1 + far * 0.11 + near * (0.5 - 0.5 * Math.cos(a)) * 0.7));
    // and so does a floor between it and him
    if ((dy > 2.2 || dy < -2.2) && o.g > 0.01 && typeof World !== 'undefined' && World.dk.size && World.through([p[0], p[1] + 0.6, p[2]], [this.pos[0], this.pos[1] + 1.2, this.pos[2]]) < 1) {
      o.cut *= 0.38;
      o.g *= 0.72;
    }
    return o;
  },
  play(name, o = {}) {
    try {
      return this.play_(name, o);
    } catch (e) {
      return null;
    }
  },
  play_(name, o) {
    if (!this.on() || this.muted || Perf.off.sound) return null;
    const c = this.ctx,
      t = c.currentTime;
    if (o.breath && t < this.shout + 0.4) return null; // it was still being unfolded when he shouted
    name = ALIAS[name] || name;
    // on the way from one place to another the screen is dark, and doors are being hung in rooms nobody stands in
    if (o.p && typeof G !== 'undefined' && G.mode === 'away') return null;
    if (name === 'kindle' && o.v === 0.5) return this.play_('rest', { p: o.p });
    if (name === 'step' || name === 'stepWet') {
      if (!o.raw) return this.step(o.p, { v: (o.v === undefined ? 1 : o.v) * 1.7, r: o.r, wet: name === 'stepWet', soft: o.soft, creep: o.creep });
    }
    const n = o.take || (o.top !== undefined && CRY.test(name) ? this.fits(name, this.real(o.top), o.r) : this.pick(name)),
      s = this.buf[n];
    if (!s) {
      const w = this.where[n],
        // on its way: better a moment late than not at all, but only a moment
        soon = k => () => this.now() - t < k && this.play(name, { ...o, take: n, raw: true, again: true, top: o.top === undefined ? undefined : o.top - (this.now() - t) });
      if (!w) this.lost(name);
      else if (o.again) return null;
      else if (this.folded[n]) this.folded[n]().then(soon(0.4));
      else {
        this.asked[w.replace(/^(more|rest)_/, '')] = t;
        // a bell or a cry may come a little later than a blow
        this.need(w)
          .then(() => !this.buf[n] && this.folded[n] && this.folded[n]())
          .then(soon(this.ix.packs[w].at[n][4] > 70000 ? 0.7 : 0.18));
      }
      return null;
    }
    // what goes by is nearest halfway: it starts that much further back
    if (o.go) {
      const k = s.b.duration / 2;
      o.p = [o.p[0] - o.go[0] * k, o.p[1], o.p[2] - o.go[1] * k];
    }
    const reach = o.reach || this.carry(name),
      h = o.p ? this.hear(o.p, { reach }) : { g: 1, pan: o.pan || 0, far: 0, cut: 20000 };
    if (o.tone) h.cut = Math.min(h.cut, o.tone);
    // rolling, falling and the like stir up what lies on the ground
    if (this.STIRS[name] && o.p && !o.layer && h.far < 12) this.stirred(name, o.p, (o.v === undefined ? 1 : o.v) * 0.9);
    const ui = !!this.UI[name],
      was = this.lastAt[name],
      cries = CRY.test(name) && !o.late && !o.layer,
      by = o.p && this.maker(o.p, cries && name),
      // what is about to hit him comes to the front
      warns = by && !by.dead && !o.layer && h.far < 8 && WARN.test(name),
      own = (o.v === undefined ? 1 : o.v) * (warns && s.lufs < -15 ? 1.35 : 1),
      v = own * h.g,
      lv = s.lufs + 20 * Math.log10(Math.max(v, 1e-4));
    // the same thing twice in one instant is one sound, unless it happens somewhere else or is plainly louder
    if (t - (this.last[name] === undefined ? -1 : this.last[name]) < 0.035 && (!was || lv < was.lv + 3) && (!o.p || !was.p || Math.hypot(o.p[0] - was.p[0], o.p[2] - was.p[2]) < 2)) return null;
    if (SPARSE[name] && this.shower(name, SPARSE[name])) return null;
    // what would be buried under a louder moment is left out. Buttons always answer
    this.top = Math.max(-60, (this.top === undefined ? -60 : this.top) - (t - (this.topT || 0)) * 30);
    this.topT = t;
    if (lv < -58 || (!ui && !o.keep && lv < this.top - (o.layer ? 34 : 26))) return null;
    // a creature has one throat: what it cries now ends what it was crying, and the dead only finish dying
    const cry = by && cries,
      last = cry && LAST.test(name),
      sung = cry && this.throats.get(by);
    if (cry && !last && (by.dead || (sung && sung.last && this.live.has(sung)))) return null;
    // his own blows and what is about to hit him are the last to give way
    const rank = lv + (warns || (o.p && o.p === this.his()) ? 8 : 0);
    if (!ui && !this.room(rank, o.keep)) return null;
    if (!o.layer) this.top = Math.max(this.top, lv);
    this.last[name] = t;
    this.lastAt[name] = { lv, p: o.p && [o.p[0], 0, o.p[2]] };
    const slow = typeof G !== 'undefined' && G.slowT > 0.05 && !o.flat ? 1 - 0.3 * (1 - G.slowK) : 1,
      wob = o.r === undefined && !o.flat && !this.UI[name] ? 0.97 + Math.random() * 0.06 : 1,
      rate = (o.r || 1) * slow * wob,
      // what lasts goes where its maker goes, and turns as he turns (follow), unless it is told to stay (fix)
      long = !!o.p && s.b.duration > 0.55 && !o.fix,
      to = this.UI[name] ? this.ui : o.amb ? this.amb : this.sfx,
      // the further off, the more of it comes from the place and the less from the thing. On a phone what is faint has no echo: that is the most costly
      // thing here, and rests when nothing calls
      wet = to !== this.ui && o.wet !== 0 && !(this.lean && lv < -40),
      ch = this.chain(to, h.cut < 13000 || long, !!h.pan || long, wet),
      g = ch.g,
      src = c.createBufferSource();
    src.buffer = s.b;
    s.used = t;
    if (this.lean) this.asked[s.from] = t;
    if (rate !== 1) src.playbackRate.value = rate;
    g.gain.value = v * s.vol;
    // what whistles past is loudest as it passes: it sets out that much earlier, or, if there is no time for that, begins in the middle. A cry does not
    let at = o.at || 0,
      skip = o.from || 0, // so many seconds into the take, if what it tells of is already under way
      top = 0;
    if (o.top !== undefined) {
      top = Math.max(0, this.real(o.top));
      const wait = Math.max(0, top - this.lag()) - this.topOf(s) / rate;
      if (wait > 0) at = t + wait;
      else if (!cries) skip = -wait * rate;
    }
    if (skip) {
      g.gain.setValueAtTime(0, Math.max(t, at));
      g.gain.linearRampToValueAtTime(v * s.vol, Math.max(t, at) + 0.014);
      ch.turned = true;
    }
    const me = { lv, rank, src, g, ch, keep: o.keep, name, last, ui, of: o.top !== undefined && (o.of || o.p), due: t + top };
    if (ch.f) (me.f = ch.f), (ch.f.frequency.value = Math.max(500, h.cut));
    if (ch.pan) (me.pan = ch.pan), (ch.pan.pan.value = h.pan);
    if (ch.w) ch.w.gain.value = (o.wet || 1) * (0.5 + 1.1 * (1 - h.g));
    if (o.p) me.p = long && by ? by.pos : long && o.p === this.his() ? o.p : [o.p[0], o.p[1] || 0, o.p[2]];
    if (long) {
      Object.assign(me, { long, reach, go: o.go, on: o.on, tone: o.tone || 20000, amp: own * s.vol, is: { g: h.g, cut: h.cut, pan: h.pan } });
      ch.turned = true;
    }
    src.connect(ch.f || g);
    if (sung) this.cease(sung, 0.03, Math.max(t, at));
    if (MOUTH.has(name) && (!o.p || o.p === this.his())) this.gasps();
    else if (o.breath) this.wind.src = src;
    this.live.add(me);
    if (cry) this.throats.set(by, me), (me.sung = at > t ? sung : null), (me.begins = at);
    src.onended = () => this.over(me);
    src.start(at, s.off + skip);
    if (warns) this.way(Math.min(0.8, (at ? at - t : 0) + s.b.duration));
    const D = this.DUCK[name];
    if (D && v > 0.3) this.duck(D[0], D[1]);
    if (!o.layer && !ui && LAID[name] && h.g > 0.25) this.lay(LAID[name], o, v / h.g, (at ? at - t : 0) - skip / rate);
    if (this.late && !o.late && !o.layer && !o.amb && !ui && Math.random() < 0.5)
      this.past.push({ t: t + 2.5 + Math.random() * 5, name, p: o.p, v: v * 0.5, r: (o.r || 1) * (0.55 + Math.random() * 0.3) });
    return src;
  },
  // What a sound goes through on its way: a filter, its level, its side, and how much of it the place gets. All of that is made once and used again and again, for
  // to make four nodes, join them and part them costs more than all the rest of play_. One that nothing sounds through is not worked out
  idle: new Map(), // where to, and which of the parts → chains that wait
  chain(to, f, pan, w) {
    let l = this.idle.get(to);
    if (!l) this.idle.set(to, (l = [[], [], [], [], [], [], [], []]));
    l = l[(f ? 1 : 0) + (pan ? 2 : 0) + (w ? 4 : 0)];
    if (l.length) return l.pop();
    const c = this.ctx,
      ch = { l, g: c.createGain(), f: null, pan: null, w: null, turned: false };
    let e = ch.g;
    if (f) {
      ch.f = c.createBiquadFilter();
      ch.f.type = 'lowpass';
      ch.f.Q.value = 0.3;
      ch.f.connect(e);
    }
    if (pan && c.createStereoPanner) {
      ch.pan = c.createStereoPanner();
      e.connect(ch.pan);
      e = ch.pan;
    }
    this.coarse(ch.f, ch.pan);
    e.connect(to);
    if (w) {
      ch.w = c.createGain();
      e.connect(ch.w);
      ch.w.connect(this.send);
    }
    ch.end = e;
    return ch;
  },
  // a sound has come to its end
  over(me) {
    const ch = me.ch;
    this.live.delete(me);
    me.sung = null;
    if (!ch) return;
    me.ch = me.g = me.f = me.pan = null; // (somebody else's now)
    me.src.onended = null;
    me.src.disconnect();
    if (ch.l.length > 7) {
      ch.end.disconnect();
      if (ch.w) ch.w.disconnect();
      return;
    }
    if (ch.turned) {
      ch.turned = false;
      for (const d of [ch.g.gain, ch.f && ch.f.frequency, ch.pan && ch.pan.pan]) if (d) d.cancelScheduledValues(0);
    }
    ch.l.push(ch);
  },
  // For as long as it takes to hear what is coming, the music is held back where it would cover it, and the echo of the last blow. The drums of
  // the music and its air stay as they are
  way(s) {
    const t = this.now();
    if (t + s < this.wayT) return;
    this.wayT = t + s;
    for (const [n, now, then] of [
      [this.mid.past, 0, 1],
      [this.mid.into, 1, 0],
      [this.wetWay, 0.5, 1],
    ]) {
      n.gain.cancelScheduledValues(t);
      n.gain.setTargetAtTime(now, t, 0.035);
      n.gain.setTargetAtTime(then, t + s, 0.25);
    }
  },
  // thin sounds laid over a great one, a few of them each time, so that no two blows are quite alike
  // begins: in so many seconds the sound that they lie over does, or would have so many ago
  lay(L, o, v, begins = 0) {
    for (const [n, k, chance, late, hard] of L) {
      if (Math.random() > (this.lean ? chance * 0.7 : chance) || (hard && !this.hardAt(o.p))) continue;
      this.play_(n, { p: o.p, v: v * k * (0.7 + Math.random() * 0.6), r: 0.9 + Math.random() * 0.22, layer: true, at: this.now() + Math.max(0, begins + (late || 0) * (0.7 + Math.random() * 0.6)) });
    }
  },
  // of what comes in showers only so many a second are heard, unevenly, as drops fall
  rain: {},
  shower(name, few) {
    const q = this.rain[name] || (this.rain[name] = { n: 0, t: 0 }),
      t = this.now();
    q.n = Math.max(0, q.n - (t - q.t) * few);
    q.t = t;
    if (q.n > 2 || Math.random() < q.n * 0.3) return true;
    q.n++;
    return false;
  },
  // ───── who is making it
  throats: new WeakMap(), // creature → what it is crying now
  his() {
    return typeof G !== 'undefined' && G.player ? G.player.pos : null;
  },
  // most of what a creature plays is played at its own place, which is one list of three numbers for as long as it lives. A cry may also come from
  // its head, or from a jar on a pole: then it is the nearest that has such a voice
  maker(p, name) {
    let near = null,
      best = 4;
    if (typeof G !== 'undefined' && G.foes)
      for (const f of G.foes) {
        if (f.pos === p) return f;
        const d = name ? Math.hypot(f.pos[0] - p[0], f.pos[2] - p[2]) : 9;
        if (d < best && (name.startsWith(this.kind(f)) || name.startsWith(this.lent(f)))) (best = d), (near = f);
      }
    return near;
  },
  // lets go of something that is sounding, softly, at t
  cease(q, k = 0.012, t = this.now()) {
    if (!this.live.delete(q)) return;
    // a cry that has not begun yet leaves the one that it was to end still sounding (sung): that one goes too
    for (; q; q = q.begins > t ? q.sung : null) {
      if (!q.ch) continue;
      q.ch.turned = true;
      q.g.gain.cancelScheduledValues(t);
      q.g.gain.setTargetAtTime(0, t, k);
      try {
        q.src.stop(t + k * 7);
      } catch (e) {}
    }
  },
  // everything that has a place is let go of, because he is no longer there. What was meant for him alone goes on
  leave(k = 0.25) {
    for (const q of [...this.live]) if (q.p && !q.ui) this.cease(q, k);
    this.past = [];
  },
  // what lasts longer than a blow is moved along: with the one who makes it, on its own way (go, metres a second), and with his own head
  follow(dt = 0) {
    const t = this.now(),
      h = {};
    for (const q of this.live) {
      if (!q.long) continue;
      if (q.on) q.p = q.on.o; // a thing that rolls
      if (q.go) {
        q.p[0] += q.go[0] * dt;
        q.p[2] += q.go[1] * dt;
      }
      h.reach = q.reach;
      this.hear(q.p, h);
      this.steer(q, q.is, h.g, h.g * q.amp, Math.min(h.cut, q.tone), h.pan, t, 0.06);
    }
  },
  // The dials of a filter and of a side are read 48,000 times a second while they turn, with a sine and a cosine each time. Once in 128 is enough:
  // nobody hears the steps
  coarse(...nodes) {
    for (const n of nodes) for (const k of ['frequency', 'detune', 'Q', 'gain', 'pan']) if (n && n[k]) n[k].automationRate = 'k-rate';
  },
  // turns the three dials of one sound, each only if it is not nearly there: one that is being turned costs a phone more than one that stands
  steer(q, is, g, gain, cut, pan, t, tc) {
    if (Math.abs(g - is.g) > 0.02 * is.g + 1e-4) q.g.gain.setTargetAtTime(gain, t, tc), (is.g = g);
    if (q.f && Math.abs(cut - is.cut) > 0.05 * is.cut) q.f.frequency.setTargetAtTime(Math.max(500, cut), t, tc), (is.cut = cut);
    if (q.pan && Math.abs(pan - is.pan) > 0.015) q.pan.pan.setTargetAtTime(pan, t, tc), (is.pan = pan);
  },
  // is there a place for one more? If not, the faintest gives way, unless this would be fainter still
  room(lv, keep) {
    if (this.live.size < (this.lean ? 26 : 44)) return true;
    let low = null;
    for (const q of this.live) if (!q.keep && (!low || q.rank < low.rank)) low = q;
    if (!low || (!keep && low.rank >= lv)) return false;
    this.cease(low);
    return true;
  },
  // what a creature says: 'notice', 'wind' as it draws back, 'attack' or 'heavy' with the blow, 'hurt' 'open' 'die' 'stab' 'step' 'idle'. Its own sounds
  // are called KINDWind, KINDAtk, KINDHurt…
  // One without any borrows a voice: f.throat names whose, or else its weight decides (docs/SOUND.md)
  SAYS: { notice: ['Notice'], attack: ['Atk'], heavy: ['Heavy', 'Atk'], hurt: ['Hurt'], open: ['Stagger', 'Hurt'], stab: ['Hurt'], die: ['Die'], step: ['Step'], idle: ['Idle'], swing: ['Swing'], wind: ['Wind'] },
  lent(f) {
    const m = f.mass || 1;
    return f.throat || (m > 5 ? 'ebb' : m > 2.4 ? 'penitent' : m > 1.4 ? 'flenser' : m > 0.8 ? 'gleaner' : 'hound');
  },
  voice(f, what, o = {}) {
    if (!this.on()) return null;
    const own = this.kind(f),
      lent = this.lent(f);
    for (const id of [own, lent])
      for (const w of this.SAYS[what] || [what])
        if (this.has(id + w)) {
          // a lent voice is pitched by the seed of the one who borrows it, so that a pack of them are not one
          const r = id === own ? 1 : 0.88 + 0.24 * ((((f.seed || 0) * 7.31) % 1) + 1) % 1;
          return this.play(id + w, { p: f.pos, ...o, r: (o.r || 0.95 + Math.random() * 0.1) * r });
        }
    return null;
  },
  // A creature's weapon goes through the air: its own sound, or that of the one whose voice it borrows, or any. It is the i-th blow of this move, and
  // could land in `left` seconds
  swung(f, m, i = 0, left = 0) {
    const plain = !m.swing || m.swing === 'swing',
      // one that a move names, and that is its owner's own, is taken as it is
      n = plain ? [this.kind(f), f.story, f.throat].map(k => k + 'Swing').find(q => this.has(q)) : m.swing.startsWith(this.kind(f)) && m.swing,
      heavy = m.heavy || /heavy|slam/.test(m.kind || ''),
      // a creak in its place begins now, whole
      top = /creak|reach/i.test(n || m.swing || '') ? undefined : left + this.passing(m, i);
    if (n) this.play(n, { p: f.pos, r: (heavy ? 0.86 : 0.97) * (0.94 + Math.random() * 0.12), v: heavy ? 1.05 : 0.9, top });
    else this.play(m.swing || 'swing', { p: f.pos, r: 0.78 + Math.random() * 0.12, v: 0.8, top });
  },
  // A blow that is broken off before it has come is not heard any further. p: the place of whoever struck it, the list itself (of, or p)
  broke(p) {
    const t = this.now();
    for (const q of [...this.live]) if (q.of === p && q.due > t) this.cease(q, 0.04);
  },
  // When is a weapon at its fastest? Then its whoosh has to be loudest. Whoever moves one says in every picture of a blow how far it came (passes), and
  // what is learned from one blow is known for the next. Until then it is a little after the moment when it could first land
  quick: new WeakMap(), // a move → for each of its blows { t: seconds after it could first land, at, far: what the last one did }
  // fast: a move can say so itself
  passing(m, i) {
    if (m.fast !== undefined) return m.fast;
    const k = (this.quick.get(m) || [])[i];
    if (!k) return 0.03;
    if (k.far) (k.t += (k.at - k.t) * (k.n++ ? 0.4 : 1)), (k.far = 0);
    return k.t;
  },
  passes(m, i, t, far) {
    let q = this.quick.get(m);
    if (!q) this.quick.set(m, (q = []));
    const k = q[i] || (q[i] = { t: 0.03, at: 0, far: 0, n: 0 });
    if (far > k.far) (k.far = far), (k.at = t);
  },
  // a sound that goes on in one place
  at(name, p, o = {}) {
    const none = { move() {}, vol() {}, rate() {}, stop() {}, dead: true };
    if (!this.on()) return none;
    name = ALIAS[name] || name;
    o = { ...o };
    if (this.vary[name]) return this.nowAndThen(name, p, o);
    const s = this.buf[name];
    if (!s) {
      if (this.where[name]) return this.coming(name, p, o);
      this.lost(name);
      return none;
    }
    const meta = this.ix.packs[this.where[name]].at[name];
    if (!meta[7]) return this.nowAndThen(name, p, o);
    const c = this.ctx,
      src = c.createBufferSource(),
      f = o.air ? null : c.createBiquadFilter(), // the air of a room is not dulled by distance
      g = c.createGain(),
      pan = c.createStereoPanner ? c.createStereoPanner() : null,
      // on a phone what goes on and on stays out of the echo, or that would never rest
      w = this.lean || o.air ? null : c.createGain();
    src.buffer = s.b;
    src.loop = true;
    // a going-on sound runs a little past its own beginning, so it can close on itself anywhere
    src.loopStart = s.off + 0.2;
    src.loopEnd = src.loopStart + meta[7];
    src.playbackRate.value = o.r || 1;
    g.gain.value = 0;
    if (f) {
      f.type = 'lowpass';
      f.Q.value = 0.3;
      src.connect(f);
      f.connect(g);
    } else src.connect(g);
    this.coarse(f, pan);
    let e = g;
    if (pan) {
      g.connect(pan);
      e = pan;
    }
    e.connect(o.amb ? this.amb : this.sfx);
    if (w) {
      w.gain.value = 0.7;
      e.connect(w);
      w.connect(this.send);
    }
    src.start(0, src.loopStart + Math.random() * meta[7]); // two of a kind are never in step
    const me = this,
      dials = { g, f, pan },
      is = { g: 0, cut: 1, pan: 9 },
      set = tc => {
        const h = p ? me.hear(p, { reach: o.reach || 7 }) : { g: 1, pan: 0, cut: me.clear },
          v = h.g * (o.v === undefined ? 1 : o.v);
        me.steer(dials, is, v, v * s.vol, h.cut, h.pan, c.currentTime, tc);
      };
    set(o.quick || 0.15);
    const h = {
      name,
      move(q) {
        if (q) p = q;
        set(0.08);
      },
      vol(v, tc = 0.08) {
        o.v = v;
        set(tc);
      },
      rate(r) {
        src.playbackRate.setTargetAtTime(r, c.currentTime, 0.08);
      },
      stop(k = 0.15) {
        if (h.dead) return;
        h.dead = true;
        g.gain.cancelScheduledValues(0);
        g.gain.setTargetAtTime(0, c.currentTime, k);
        try {
          src.stop(c.currentTime + k * 7);
        } catch (e) {}
        me.held.delete(h);
      },
    };
    src.onended = () => {
      e.disconnect();
      if (w) w.disconnect();
    };
    this.held.add(h);
    return h;
  },
  // What sounds for as long as something does it: a chain that runs out, an anchor dragged over stone. Whoever does it says so every frame. When nobody
  // says so any more it is over, whatever has become of him
  runs: new Map(),
  run(who, name, p, v = 1, r = 1) {
    if (!this.on() || this.muted) return;
    let q = this.runs.get(who);
    if (q && q.name !== name) q.h.stop(0.03), (q = null);
    if (!q) {
      const at = [p[0], p[1], p[2]];
      this.runs.set(who, (q = { name, at, v, r, warns: who !== G.player && WARN.test(name), h: this.at(name, at, { v, r, reach: this.carry(name), quick: 0.025 }) }));
    }
    // the music makes room for what comes at him for as long as it does (play_)
    if (q.warns && !(this.wayT > this.now() + 0.15) && Math.hypot(p[0] - this.pos[0], p[2] - this.pos[2]) < 8) this.way(0.5);
    q.t = 0.12; // longer than the game holds its breath over a blow
    [q.at[0], q.at[1], q.at[2]] = p;
    if (Math.abs(v - q.v) > 0.06 * q.v) q.h.vol((q.v = v));
    if (Math.abs(r - q.r) > 0.03 * q.r) q.h.rate((q.r = r));
  },
  ran(dt) {
    for (const [who, q] of this.runs)
      if ((q.t -= dt) < 0) {
        q.h.stop(0.04);
        this.runs.delete(who);
      }
  },
  // one that is still on its way: it can be moved and stopped like any other, and begins when it arrives
  coming(name, p, o) {
    const me = this,
      h = {
        move(q, dt) {
          if (q) p = q;
          if (h.in) h.in.move(q, dt);
        },
        vol(v, tc) {
          o.v = v;
          if (h.in) h.in.vol(v, tc);
        },
        rate(r) {
          o.r = r;
          if (h.in) h.in.rate(r);
        },
        stop(k) {
          h.dead = true;
          me.held.delete(h);
          if (h.in) h.in.stop(k);
        },
      };
    this.held.add(h);
    this.need(this.where[name])
      .then(() => !me.buf[name] && me.folded[name] && me.folded[name]())
      .then(() => {
        if (h.dead) return;
        if (me.buf[name]) h.in = me.at(name, p, o);
        else h.stop();
      });
    return h;
  },
  // something in one place that is only heard from time to time: a groan, a bell, somebody tying knots
  nowAndThen(name, p, o) {
    const me = this,
      h = {
        t: o.every ? Math.random() * o.every[1] : Math.random() * 4,
        move(q, dt = 0) {
          if (q) p = q;
          if ((h.t -= dt) > 0) return;
          h.t = o.every ? o.every[0] + Math.random() * (o.every[1] - o.every[0]) : 6 + Math.random() * 14;
          me.play(name, { p, v: o.v, r: o.r, reach: o.reach || 14, amb: true, keep: true });
        },
        vol(v) {
          o.v = v;
        },
        rate(r) {
          o.r = r;
        },
        stop() {
          h.dead = true;
          me.held.delete(h);
        },
      };
    this.held.add(h);
    return h;
  },
  // places with a voice of their own: what rooms ask for, and every fire near you. Only the closest few are sounding
  spots: [],
  // things that sound when he goes through them, by room
  brush: new Map(),
  brushed(dt) {
    if ((this.brushT = (this.brushT || 0) - dt) > 0) return;
    this.brushT = 0.1;
    const h = typeof G !== 'undefined' && G.player,
      p = h && h.pos;
    if (!p) return;
    const was = this.brushAt || p,
      v = Math.hypot(p[0] - was[0], p[2] - was[2]);
    this.brushAt = [p[0], p[1], p[2]];
    this.gait = v < 2 ? v * 10 : 0; // how fast he goes, and where to
    if (v > 0.05) this.heading = Math.atan2(p[0] - was[0], p[2] - was[2]);
    this.meets(p, v > 0.02 && v < 2);
    for (const l of this.brush.values())
      for (const q of l) {
        const near = Math.hypot(q.p[0] - p[0], q.p[2] - p[2]) < q.r && Math.abs(q.p[1] - p[1]) < 2.5;
        // faster is louder; standing in it, or being set down in it, is silent
        if (near && !q.in && v > 0.05 && v < 2) this.play(q.name, { p, v: Math.min(1, 0.35 + v * 1.4), r: 0.92 + Math.random() * 0.16, raw: true });
        q.in = near && (q.in || v > 0.05);
      }
  },
  spot(name, p, o = {}) {
    const q = { name, p, o, h: null };
    this.spots.push(q);
    return {
      remove: () => {
        const i = this.spots.indexOf(q);
        if (i >= 0) this.spots.splice(i, 1);
        if (q.h) q.h.stop(0.4);
      },
    };
  },
  around(dt) {
    if ((this.spotT = (this.spotT || 0) - dt) > 0) return;
    this.spotT = 0.4;
    const at = q => Math.hypot(q.p[0] - this.pos[0], q.p[2] - this.pos[2]);
    for (const q of this.spots) q.d = at(q);
    const all = this.spots.filter(q => q.d < (q.o.far || 30)).sort((a, b) => a.d - b.d),
      // the air of two rooms, or on a phone of one, and the closest things
      near = [...all.filter(q => q.o.air).slice(0, this.lean ? 1 : 4), ...all.filter(q => !q.o.air).slice(0, 7)];
    for (const q of this.spots) {
      if (near.includes(q)) {
        if (!q.h || q.h.dead) q.h = this.at(q.name, q.p, { ...q.o, amb: true });
      } else if (q.h) {
        q.h.stop(0.5);
        q.h = null;
      }
    }
  },
  held: new Set(),
  // footfalls: what the ground is made of decides
  step(p, o = {}) {
    const m = o.wet ? 'wet' : o.mat || this.floor(p),
      q = typeof G !== 'undefined' && G.player && G.player.pos;
    // what grows there, and what lies there. On a phone one of them is enough, and drowns out whatever hangs from him
    const v = (o.v === undefined ? 1 : o.v) * (o.heavy ? 1.6 : 1),
      r = o.heavy ? 0.82 : 1,
      grown = !o.mat && this.through(p, v, r),
      under = p && !o.wet && !o.mat && !(this.lean && grown) && this.natural(p) && this.crunch(p, v, r);
    // his own feet carry everything that hangs from him
    if (p && q && Math.hypot(p[0] - q[0], p[2] - q[2]) < 0.6 && !(this.lean && (under || grown))) this.play_('layGear', { p, v: Math.min(1.3, 0.4 + (o.v === undefined ? 1 : o.v)) * (o.soft || o.creep ? 0.6 : 1), layer: true });
    // soft: a foot that is only moved, with no weight on it. creep: one that is put down so that nobody hears it
    return this.play((o.soft ? 'scuff' : o.creep ? 'creep' : 'step') + (TREAD[m] || TREAD[(PLACES[this.place] || {}).mat] || 'Stone'), {
      p,
      v,
      r: (o.r || 0.94 + Math.random() * 0.12) * r,
      raw: true,
    });
  },
  // the ground of the landscape a point lies in (terrain, src/climes), or of the region
  soil(p) {
    const M = typeof World !== 'undefined' && World.realm,
      n = p && M && M.v === 2 && typeof Climes !== 'undefined' && World.at ? World.at(p[0], p[2]) : null,
      D = typeof Regions !== 'undefined' && Regions.defs[this.place];
    return n && n.form !== undefined ? Climes.ground(M.id, Climes.under(M, n)) : D && D.terrain;
  },
  // what the ground is made of at a point: what its room says (mat), what the land there is, or what the region is known for
  floor(p) {
    const own = (PLACES[this.place] || {}).mat;
    if (!p || typeof World === 'undefined') return own;
    // a deck sounds of what it is made of
    const up = World.dk && World.dk.size && World.deck(p[0], p[2], p[1]);
    if (up) return up.step;
    if (World.surface) return World.surface(p[0], p[2]) || own;
    const n = World.at && World.nodes ? World.at(p[0], p[2]) : null;
    if (!n || n.kind === 'base') return own;
    const T = typeof Rooms !== 'undefined' && Rooms.defs && Rooms.defs[n.tpl],
      soil = this.soil(p),
      land = soil && (soil.tread || soil.mat);
    return (T && T.mat) || FLOOR_OF(n.tpl || '') || (land === undefined ? 'sand' : TREAD[land] ? land : own);
  },
  // speech. placed: recorded where it belongs already, only panned. radio: up a wet rope and through a brass tube.
  // Otherwise it stands in the place and fills it
  say(b, o = {}) {
    const c = this.ctx,
      none = { dur: b ? b.duration : 0, stop() {} };
    if (!c || !b || !this.on()) return none;
    const s = c.createBufferSource(),
      g = c.createGain(),
      v = o.v === undefined ? 1 : o.v;
    s.buffer = b;
    let e = s;
    const fil = (type, f, q, gain) => {
      const x = c.createBiquadFilter();
      x.type = type;
      x.frequency.value = f;
      x.Q.value = q;
      if (gain !== undefined) x.gain.value = gain;
      e.connect(x);
      e = x;
    };
    const wet = c.createGain();
    if (o.placed) {
      wet.gain.value = 0.12;
      if (o.p && c.createStereoPanner) {
        const h = this.hear(o.p, { reach: 30 }),
          x = c.createStereoPanner();
        x.pan.value = h.pan * 0.7;
        g.gain.value = 0.6 + 0.4 * h.g;
        e.connect(x);
        e = x;
      }
    } else if (o.radio) {
      fil('highpass', 240, 0.7);
      fil('peaking', 950, 1.1, 4);
      fil('peaking', 2300, 1.4, 3.5);
      fil('lowpass', 4300, 0.8);
      // the tube itself: a very short echo of brass
      const d = c.createDelay(0.05),
        k = c.createGain();
      d.delayTime.value = 0.0062;
      k.gain.value = 0.34;
      e.connect(d);
      d.connect(k);
      k.connect(d);
      k.connect(g);
      wet.gain.value = 0.05;
    } else if (o.p) {
      const h = this.hear(o.p, { reach: 26 });
      fil('lowpass', Math.max(2600, h.cut), 0.3);
      g.gain.value = 0.55 + 0.45 * h.g;
      wet.gain.value = 0.9;
    } else wet.gain.value = 0.35;
    g.gain.value *= v;
    e.connect(g);
    g.connect(this.gSay);
    g.connect(wet);
    wet.connect(this.sendSay);
    s.onended = () => {
      g.disconnect();
      wet.disconnect();
    };
    s.start(0);
    const own = this.duck(o.radio ? 0.5 : 0.4, b.duration, 0.12, true);
    return {
      dur: b.duration,
      stop: () => {
        // cut short: the world comes back now, not when the line would have ended
        own.end = 0;
        this.level();
        g.gain.setTargetAtTime(0, c.currentTime, 0.04);
        try {
          s.stop(c.currentTime + 0.3);
        } catch (e) {}
      },
    };
  },

  // ───── the mix
  // Everything that pushes the groups down is written here and worked out together in level(), so that one can end without undoing another
  ducks: [], // { k: music and ambience to, end, talk: speech also softens the blows }
  still: null, // the quiet before a great blow: { k, end }
  dim: 1, // the lamp being put out takes all sound with it
  duck(k, s, a = 0.03, talk = false) {
    const d = { k, end: this.now() + s, talk };
    this.ducks.push(d);
    this.level(a);
    return d;
  },
  // all that is sounding sinks to k for s seconds; hush(1, 0) lets it back at once
  hush(k, s) {
    if (!this.on()) return;
    const was = this.still;
    this.still = k >= 1 ? null : { k, end: this.now() + s };
    if (this.still) this.level(0.09);
    else if (was) this.level(undefined, 0.012);
  },
  level(down = 0.03, up = 0.4) {
    const t = this.now();
    this.ducks = this.ducks.filter(d => d.end > t);
    if (this.still && this.still.end <= t) this.still = null;
    const k = this.ducks.reduce((a, d) => Math.min(a, d.k), 1),
      talk = this.ducks.some(d => d.talk),
      q = this.still ? this.still.k : 1;
    for (const [n, to] of [
      ['mus', k * q * this.dim],
      ['amb', 1.3 * (0.4 + 0.6 * k) * q * this.dim],
      ['sfx', this.paused ? 0 : 0.84 * (talk ? 0.8 : 1) * q],
      ['wetK', (this.paused ? 0.5 : 1) * Math.sqrt(q)],
    ]) {
      const was = this.set[n];
      if (was === to) continue;
      this.set[n] = to;
      const g = this[n].gain;
      g.cancelScheduledValues(t);
      g.setTargetAtTime(to, t, was === undefined || to < was ? down : up);
    }
  },
  set: {},
  vol(k, v) {
    if (k && v === undefined) return this.vols[k];
    if (k) {
      this.vols[k] = Math.max(0, Math.min(1, v));
      try {
        localStorage.setItem('hadal.vol', JSON.stringify(this.vols));
      } catch (e) {}
    }
    if (!this.ctx) return this.vols[k];
    const t = this.now(),
      a = this.vols.all,
      set = (n, x) => n.gain.setTargetAtTime(x * x, t, 0.03); // squared: the slider feels even
    for (const n of [this.gMus, this.sendMus]) set(n, a * this.vols.music);
    for (const n of [this.gFx, this.send]) set(n, a * this.vols.effects);
    for (const n of [this.gSay, this.sendSay]) set(n, a * this.vols.voices);
    return this.vols[k];
  },
  mute(v) {
    this.muted = v;
    try {
      localStorage.setItem('hadal.mute', v ? '1' : '0');
    } catch (e) {}
    if (!this.ctx) return;
    this.out.gain.setTargetAtTime(v ? 0 : 1, this.now(), 0.04);
    if (this.offline) return;
    // with the sound off nothing needs to be mixed: the clock stops too, and the battery is spared
    if (v) setTimeout(() => this.muted && this.ctx.suspend().catch(() => {}), 250);
    else this.unlock();
  },
  pause(v) {
    if (!this.ctx) return;
    this.paused = v;
    this.ran(1); // nobody drags anything now
    this.shade();
    this.level(0.08, 0.08);
  },
  // paused, dying or badly hurt: the world goes behind a wall of water
  shade() {
    const t = this.now(),
      wide = this.clear,
      f = this.paused ? 420 : this.under ? 520 : this.weak ? 2100 : wide;
    if (f === this.shadeF) return;
    this.shadeF = f;
    for (const w of this.walls) {
      w.f.frequency.cancelScheduledValues(t);
      w.f.frequency.setTargetAtTime(f, t, f < wide ? 0.12 : 0.3);
      if (f < wide) this.pass(w, true);
    }
    // when it has quite opened again it is taken away
    if (f === wide) this.after(2, () => this.shadeF === wide && this.walls.forEach(w => this.pass(w, false)));
  },
  // sends a group through a filter that stands beside its way, or past it
  pass(w, through) {
    const t = this.now();
    for (const [n, v] of [
      [w.past, through ? 0 : 1],
      [w.into, through ? 1 : 0],
    ]) {
      n.gain.cancelScheduledValues(t);
      n.gain.setTargetAtTime(v, t, 0.02);
    }
  },
  listen(p, yaw) {
    this.pos = p;
    this.yaw = yaw;
  },

  // ───── long pieces
  cells: {},
  cell(n, as) {
    const m = this.ix && this.ix.cells[n];
    if (!m) return Promise.resolve(null);
    const k = this.cells[n];
    if (k) return k.p;
    const o = (this.cells[n] = { m });
    o.p = this.bytes(m.f)
      .then(u => (as ? this.decode(u, as.rate, as) : this.decode(u, m.rate)))
      .then(b => {
        if (!b) throw 0;
        o.b = b;
        o.off = this.lead(b, m.n, m.sr);
        return o;
      })
      .catch(() => {
        delete this.cells[n];
        return null;
      });
    return o.p;
  },
  // Let go of long sounds and pieces nobody will want soon. Half a minute after it was last heard a sound is folded up again, but one that comes back and back stays for minutes:
  // to unfold it costs a phone's battery each time. What lies open keeps within so many megabytes all the same: what is over goes, the longest unheard first
  stay: {},
  went: {},
  opened: 0,
  tidy() {
    const t = this.now(),
      l = [];
    const going = new Set([...this.held].map(h => (h.in || h).name));
    let mb = 0;
    for (const n in this.folded) {
      const s = this.buf[n];
      if (!s || going.has(n) || ((this.prompt[n] || this.prompt[n.replace(/\d+$/, '')]) && this.alone(n))) continue;
      l.push({ n, old: (t - s.used) / (this.stay[n] || 1), mb: (s.b.length * s.b.numberOfChannels) / 262144 });
      mb += l[l.length - 1].mb;
    }
    l.sort((a, b) => b.old - a.old);
    for (const q of l) {
      if (q.old <= 30 && (mb <= (this.lean ? 18 : 90) || q.old < 4)) break;
      delete this.buf[q.n];
      this.went[q.n] = t;
      mb -= q.mb;
    }
    if (this.lean) for (const p in this.packs) if (/^((more|rest)_)?(foe|in)_/.test(p) && !(t - this.asked[p.replace(/^(more|rest)_/, '')] < 60)) this.free(p);
    const keep = new Set(this.wanted());
    for (const b of this.bands) for (const n of b.names()) keep.add(n);
    for (const n in this.cells) if (!keep.has(n) && this.cells[n].b) delete this.cells[n];
  },
  wanted() {
    const s = SCORE[this.place] || {},
      a = PLACES[this.place] || {},
      // A long piece is three to nine megabytes. A phone fetches what belongs to danger once there is some, and a keeper's when he is near
      calm = this.lean && !(this.hot > 0.1) && !this.fight,
      // phrases are fetched one by one as their turn comes, and the rest of a fight once it has begun
      l = [a.bed, s.bed, !calm && s.lean, this.calm && this.calm.isTitle && s.title];
    if (s.fight && !calm) l.push(s.fight.cells[0], (s.fight.high || [])[0]);
    for (const id of this.expect || []) {
      const k = KEEPERS[id];
      if (k && (!this.lean || this.keeperNear(id))) l.push(...this.all(k.form[0]));
    }
    const f = this.fight,
      on = f && f.keeper && KEEPERS[f.id] && KEEPERS[f.id].form[f.part + 1];
    if (on) l.push(...this.all(on));
    return l.filter(Boolean);
  },
  // the keeper who fights to this music stands within a phone's hearing (attend)
  keeperNear(id) {
    return typeof G !== 'undefined' && !!G.foes && G.foes.some(f => f.keeper && !f.dead && (THEME[this.kind(f)] || this.kind(f)) === id && f.pos && Math.hypot(f.pos[0] - this.pos[0], f.pos[2] - this.pos[2]) < 55);
  },
  // the pieces of one part of a fight; on a phone those it begins with, for the others come in their turn (Fight.names)
  all(f) {
    return this.lean ? [f.in, f.cells[0], (f.high || [])[0]] : [f.in, ...f.cells, ...(f.high || []), f.out];
  },
  bands: [],

  // ───── where we are
  region(id, now) {
    if (!this.ix) {
      this.place = id;
      return;
    }
    if (id === this.place && !now) return;
    this.place = id;
    if (!now) this.echoes(id);
    const P = PLACES[id] || PLACES.shoal,
      rg = typeof Regions !== 'undefined' && Regions.defs[id];
    this.late = !!P.late;
    this.expect = null;
    this.leave(0.4);
    for (const q of this.held) q.stop(0.4);
    // packs: this place, its creatures; the rest is let go
    const want = new Set([
      'core',
      'moments',
      'things',
      'rare',
      P.pack,
      ...(P.packs || []),
      'kit_' + ((SCORE[id] && SCORE[id].fight && SCORE[id].fight.kit) || ''),
    ]);
    if (this.lean) this.lookT = 0; // a phone opens what a creature needs when it comes near (attend)
    else {
      if (rg) for (const f in rg.foes || {}) want.add('foe_' + f);
      if (typeof G !== 'undefined' && G.foes) for (const f of G.foes) want.add('foe_' + this.kind(f)).add('foe_' + f.story).add('in_' + this.inner(f));
      // most of what walks here is drowned, or empty
      want.add('in_drowned').add('in_hollow');
    }
    for (const p in this.packs) if (!want.has(p) && !want.has(p.replace(/^(more|rest)_/, ''))) this.free(p);
    for (const p of want) if (p) this.need(p);
    this.echo(this.airOf(typeof World === 'undefined' ? null : World.node, this.pos));
    this.onRoad = 0;
    if (this.bedOn) this.bedOn.stop(2);
    this.bedOn = null;
    if (P.bed) this.bedOn = this.loop(P.bed, this.amb, this.sea, 3);
    this.evs = (P.events || []).map(e => ({ e, t: e.first ? e.first * (0.8 + 0.4 * Math.random()) : e.every[0] * Math.random() + 3 }));
    if (this.coda && this.track !== 'end') this.coda.stop(1.5);
    if (this.track === 'explore' || this.track === 'title') {
      const t = this.track;
      this.track = null;
      this.music(t);
    }
    this.after(6, () => this.tidy());
  },
  kind(f) {
    return f.kindName || (f.row && f.row.id) || f.id || '';
  },
  // ───── the air of a room: how it answers, and what hangs in it
  // what a room says of itself (air) comes before the list (AIR_OF)
  airIn(tpl) {
    const T = typeof Rooms !== 'undefined' && Rooms.defs && Rooms.defs[tpl],
      [place, room] = (tpl || '').split('.'),
      l = AIR_OF[place];
    return (T && T.air) || (l && Object.keys(l).find(k => l[k].split(' ').includes(room))) || null;
  },
  // of a piece of ground, or of a point on it: the way to a room is part of it, but not of its air
  airOf(n, p) {
    const id = (typeof World !== 'undefined' && World.region) || this.place;
    let k = null;
    if (n && n.kind === 'base') k = SHORE.air.find(q => p[2] < q[0])[1];
    else if (n) k = this.airIn(p && n.way && !(Math.hypot(p[0] - n.x, p[2] - n.z) < n.r + 1.5) ? n.way.tpl : n.tpl);
    return k || (PLACES[id] || PLACES.shoal).air;
  },
  // the loop that hangs in such air, if this place has one
  hangs(kind) {
    const id = (typeof World !== 'undefined' && World.region) || this.place,
      n = kind && id + 'Air' + ((HALLS[kind] || [])[3] || kind[0].toUpperCase() + kind.slice(1));
    return n && this.has(n) ? n : null;
  },
  // Two of it in a room, left and right of the middle and a little out of step, so that it is all round him and turns as he turns. A phone has
  // one, and so has a way that is like no other
  hang(n) {
    const l = [],
      put = (kind, x, z, R, sides) => {
        const name = this.hangs(kind);
        if (name)
          for (const k of sides)
            l.push(
              this.spot(name, [x + Math.cos(n.yaw || 0) * k * R * 0.55, World.land(x, z) + 2.5, z - Math.sin(n.yaw || 0) * k * R * 0.55], {
                air: true,
                reach: Math.max(6, R * 0.75),
                far: R + 16,
                r: 1 + k * 0.045,
              }),
            );
      };
    if (n.r) put(this.airOf(n), n.x, n.z, n.r, this.lean ? [0] : [-1, 1]);
    if (n.way && n.way.tpl) {
      const w = Realm.line(n);
      put(this.airIn(n.way.tpl), ...w[w.length >> 1], 7, [0]);
    }
    return l;
  },
  // the hand-made shore
  coast() {
    const n = typeof World !== 'undefined' && World.nodes && World.nodes[0],
      here = this.place === 'shoal' && !!n && n.kind === 'base';
    if (here === !!this.coastOn) return;
    if (this.coastOn) for (const q of this.coastOn) q.remove();
    this.coastOn = here && SHORE.sounds.map(([name, p, a, b], i) => this.spot(name, p, a ? { every: [a, b], reach: 7, far: 34 } : { air: true, reach: 7, far: 24, r: 0.96 + ((i * 0.618) % 1) * 0.08 }));
  },
  // a new room answers once he is well inside it. One step over the sill and back changes nothing
  breathe(dt) {
    if ((this.airT = (this.airT || 0) - dt) > 0) return;
    this.airT = 0.3;
    const k = this.airOf(typeof World === 'undefined' ? null : World.node, this.pos);
    if (k !== this.air && k === this.airNext) this.echo(k);
    this.airNext = k;
  },
  async echo(kind) {
    const [name, db, sea] = HALLS[kind] || HALLS.open;
    this.air = kind;
    this.room_(kind);
    // walls keep out what goes on outside: the bed of the place, and what happens far off
    this.sea = sea;
    if (this.bedOn) this.bedOn.vol(this.bedOn.full * sea, 0.5);
    const h = await this.answer(name);
    if (!h || this.air !== kind) return;
    const t = this.now(),
      old = this.conv;
    if (h !== old) {
      // (only while it is heard does it hang in the way of the sound: one that hangs there is worked out, silent or not)
      this.hall.connect(h.v);
      h.g.connect(this.wetIn);
      this.conv = h;
      if (old) {
        old.g.gain.setTargetAtTime(0, t, 0.35);
        old.till = t + 2.5;
        this.after(2.5, () => old !== this.conv && this.now() > old.till - 0.1 && (this.hall.disconnect(old.v), old.g.disconnect()));
      }
    }
    h.g.gain.setTargetAtTime(h.loud * Math.pow(10, db / 20), t, 0.35);
  },
  // the last few answers are kept at hand, for he goes back and forth
  sea: 1,
  answers: {}, // { v, g, loud: what makes it as strong as what goes in, used }
  async answer(name) {
    const all = this.answers,
      sr = this.ctx.sampleRate,
      o = all[name] || (await this.cell(name, Opus.rate(sr) === sr && { rate: sr, echo: this.lean ? 1.2 : 60 })),
      h = all[name] || (o && (all[name] = await (o.answer || (o.answer = this.unfold(this.answering(o))))));
    delete this.cells[name];
    if (!h) return null;
    h.used = this.now();
    for (const n of Object.keys(all).sort((a, b) => all[b].used - all[a].used).slice(3))
      if (all[n] !== this.conv && !(all[n].till > this.now()) && !this.halls.has(n)) delete all[n];
    return h;
  },
  // A browser takes ten to twenty milliseconds to take an echo in, and nobody can cut that in pieces. So every way in which the rooms of a region answer is made
  // while it is dark (App.ground), or behind the title, and kept for as long as he is there. What comes late waits until nobody fights
  halls: new Set(),
  async echoes(id) {
    const airs = [(PLACES[id] || PLACES.shoal).air, ...Object.keys(AIR_OF[id] || {}), ...(id === 'shoal' ? SHORE.air.map(q => q[1]) : [])],
      want = (this.halls = new Set(airs.map(k => HALLS[k][0])));
    for (const n of want) {
      while (this.hot > 0.15 && this.halls === want) await new Promise(r => setTimeout(r, 500));
      if (this.halls !== want) return;
      await this.answer(n);
    }
  },
  *answering(o) {
    const c = this.ctx,
      v = c.createConvolver(),
      g = c.createGain();
    // Opus.thread has made it ready, if it can work at the rate that the device mixes at
    if (o.b.e) {
      yield;
      v.normalize = false;
      if (this.lean) (v.channelCount = 1), (v.channelCountMode = 'explicit');
      v.buffer = o.b;
      v.connect(g);
      g.gain.value = 0;
      return { v, g, loud: 1 / Math.sqrt(o.b.e), used: 0 };
    }
    const B = o.b.sampleRate === c.sampleRate ? o.b : yield this.atRate(o.b, c.sampleRate), // other sounds may have any rate, an echo only that of the whole
      sr = B.sampleRate,
      i0 = Math.floor(o.off * sr), // it must start at once
      all = B.length - i0,
      // a phone hears the first 1.2 s of the place, let down gently, for what is missing lies under everything else, and works it out for one ear (wetIn)
      n = this.lean ? Math.min(all, Math.round(1.2 * sr)) : all,
      ears = [];
    for (let k = 0; k < B.numberOfChannels; k++) {
      ears.push(B.getChannelData(k).slice(i0));
      yield;
    }
    // (a loop inside a generator is a slow one: what goes over every sample is a plain function that is given a stretch at a time)
    const part = 12000;
    if (this.lean) {
      for (const x of ears.splice(1)) for (let i = 0; i < all; i += part) yield addUp(ears[0], x, i, Math.min(all, i + part));
      v.channelCount = 1;
      v.channelCountMode = 'explicit';
    }
    const b = c.createBuffer(ears.length, n, sr);
    let e = 0;
    for (const [k, x] of ears.entries()) {
      for (let i = 0; i < all; i += part) e += yield energy(x, i, Math.min(all, i + part));
      if (n < all) letDown(x, Math.floor(n * 0.6), n);
      yield;
      b.copyToChannel(x.subarray(0, n), k);
      yield;
    }
    v.normalize = false;
    v.buffer = b;
    v.connect(g);
    g.gain.value = 0;
    return { v, g, loud: e > 0 ? 1 / Math.sqrt(e / ears.length) : 1, used: 0 };
  },
  // a seamless bed: each turn starts under the ringing end of the last
  loop(n, to, v = 1, fade = 2) {
    const c = this.ctx,
      g = c.createGain(),
      me = this,
      h = {
        n: [n],
        next: 0,
        names: () => h.n,
        vol(x, k = 1) {
          g.gain.setTargetAtTime(x, c.currentTime, k);
        },
        tick(t) {
          if (h.over && t > h.over) return false;
          const o = me.cells[n];
          if (!o) me.cell(n);
          if (!o || !o.b || h.over) return true;
          if (!h.next) h.next = t + 0.05 + o.m.pre;
          while (h.next < t + 1.6 + o.m.pre) {
            const s = c.createBufferSource(),
              from = h.next - o.m.pre,
              late = Math.max(0, t + 0.02 - from);
            s.buffer = o.b;
            if (late > 0.03) {
              // the game held its breath too long: come in softly, not with a click
              const f = c.createGain();
              f.gain.setValueAtTime(0, from + late);
              f.gain.linearRampToValueAtTime(1, from + late + 0.25);
              f.connect(g);
              s.connect(f);
              s.onended = () => f.disconnect();
            } else s.connect(g);
            if (late < o.m.len) {
              s.start(from + late, o.off + late);
              h.src = s;
            }
            h.next += o.m.len;
          }
          return true;
        },
        stop(k = 2) {
          if (h.over) return;
          h.over = c.currentTime + k * 4;
          g.gain.cancelScheduledValues(0);
          g.gain.setTargetAtTime(0, c.currentTime, k * 0.7);
          me.after(k * 5 + 0.5, () => g.disconnect());
        },
      };
    g.gain.value = 0;
    const m = this.ix.cells[n];
    g.gain.setTargetAtTime(v * (m ? m.vol : 1), c.currentTime, fade / 2);
    h.full = m ? m.vol : 1;
    g.connect(to);
    this.bands.push(h);
    h.tick(c.currentTime);
    return h;
  },
  // one long piece, once
  once(n, o = {}) {
    const c = this.ctx,
      h = {
        names: () => [n],
        tick: () => !h.done,
        stop(k = 0.5) {
          h.done = true;
          if (h.g) h.g.gain.setTargetAtTime(0, c.currentTime, k);
          if (h.s)
            try {
              h.s.stop(c.currentTime + k * 6);
            } catch (e) {}
        },
      };
    this.bands.push(h);
    this.cell(n).then(b => {
      if (!b || h.done) return;
      const s = c.createBufferSource(),
        g = c.createGain();
      s.buffer = b.b;
      g.gain.value = b.m.vol * (o.v === undefined ? 1 : o.v);
      s.connect(g);
      g.connect(o.to || this.mus);
      s.start(o.at || 0, b.off);
      s.onended = () => {
        h.done = true;
        g.disconnect();
        if (o.then) o.then();
      };
      h.s = s;
      h.g = g;
      h.end = Math.max(o.at || 0, c.currentTime) + b.m.n / 44100;
    });
    return h;
  },

  // ───── music
  music(t) {
    if (SCORE[t]) t = 'explore';
    if (t === 'explore' && this.place === 'shoal' && !this.expect && this.ctx) {
      this.expect = ['hermit'];
      this.after(45, () => this.place === 'shoal' && this.expects('hermit', 'abbess'));
    }
    if (this.track === t) return;
    const was = this.track;
    this.track = t;
    this.under = t === 'hush';
    if (!this.ctx || !this.ix) return;
    this.shade();
    if (t === 'explore' || t === 'title') {
      // a keeper has fallen, or he has: what is left of that heat must not strike up the music of an ordinary fight
      const great = /^(boss2?|hermit|keeper|hush)$/.test(was);
      if (great) {
        this.hot = this.stir = 0;
        this.held0 = this.now() + 4;
      }
      if (this.fight) this.fight.stop(this.fight.keeper ? 3 : 1.5);
      if (this.calm && this.calm.place === this.place) this.calm.title(t === 'title');
      else {
        if (this.calm) this.calm.stop(2.5);
        this.calm = new Calm(this, this.place, t === 'title', great);
      }
      return;
    }
    if (this.calm) this.calm.stop(t === 'silence' ? 2.2 : 0.8);
    this.calm = null;
    const old = { hermit: ['hermit', 0], boss: ['ondrel', 0], boss2: ['ondrel', 1] }[t];
    if (old) return this.boss(old[0], old[1] ? 'phase' : 'start');
    if (this.fight) this.fight.stop(t === 'hush' ? 0.35 : 1.6);
    this.fight = null;
    if (t === 'end') this.ending('shoal');
  },
  // the last piece: 'light', 'dark' or 'go'
  ending(k) {
    if (!this.ix) return;
    if (this.calm) this.calm.stop(1.5);
    if (this.fight) this.fight.stop(1.5);
    this.calm = this.fight = null;
    this.track = 'end';
    return (this.coda = this.once(ENDINGS[k] || ENDINGS.shoal));
  },
  boss(id, phase) {
    id = THEME[id] || id;
    const k = KEEPERS[id];
    if (!this.ix || !k) return;
    if (phase === 'end') {
      if (id === 'marrow') this.stilled = true;
      if (this.fight && this.fight.keeper) this.fight.stop(0.5);
      this.fight = null;
      return;
    }
    if (this.calm) this.calm.stop(0.6);
    this.calm = null;
    const i = phase === 'phase' ? Math.min(k.form.length - 1, (this.fight && this.fight.id === id ? this.fight.part : 0) + 1) : 0;
    if (this.fight && this.fight.id === id && this.fight.part === i && !this.fight.over) return;
    if (this.fight) this.fight.stop(0.25);
    if (this.track !== 'hermit' && this.track !== 'boss' && this.track !== 'boss2') this.track = 'keeper';
    this.fight = new Fight(this, k.form[i], { id, part: i, keeper: true });
    // and what comes after it, while there is time
    this.after(5, () => this.fight && this.fight.id === id && this.wanted().forEach(n => this.cell(n)));
  },
  // get a keeper's music ready before the doors open
  expects(...ids) {
    this.expect = ids.map(i => THEME[i] || i);
    if (this.ix) for (const n of this.wanted()) this.cell(n);
  },
  beat() {
    const f = this.fight;
    if (!f || !f.t0) return null;
    const per = 60 / f.d.bpm,
      b = Math.max(0, (this.now() - f.t0) / per);
    return { beat: b, bar: Math.floor(b / f.d.bar), of: b % f.d.bar, bpm: f.d.bpm, per, next: (Math.ceil(b + 1e-3) - b) * per };
  },
  until(k = 1) {
    const b = this.beat();
    return b ? (Math.ceil(b.beat / k + 1e-3) * k - b.beat) * b.per : 0;
  },
  heat(k) {
    this.told = { k: Math.max(0, Math.min(1, k)), t: this.ctx ? this.now() : 0 };
  },
  // does it know you are there: 0 no, about a third if it only suspects, 1 yes
  woken(f) {
    if (f.dead || f.dormant || !f.pos || f.aware === false) return 0;
    const s = f.state || '';
    if (s === 'wary') return 0.35;
    if (f.roused === false && !/fight|attack|notice/.test(s)) return 0;
    return /^(idle|sleep|wait|calm|alone|perch|lure|dormant)/.test(s) ? 0 : 1;
  },
  // how dangerous is it? Counted from what is awake and near, unless the game says so itself
  sense(dt) {
    let k = 0;
    const t = this.now();
    if (this.told && t - this.told.t < 2) k = this.told.k;
    else if (typeof G !== 'undefined' && G.player && G.foes && G.mode === 'play' && !G.cut) {
      let calm = 1;
      const p = G.player.pos;
      for (const f of G.foes) {
        const w = this.woken(f);
        if (!w) continue;
        const d = Math.hypot(f.pos[0] - p[0], f.pos[2] - p[2]),
          big = ((f.maxHp || 100) > 260 ? 0.8 : 0.52) * w;
        calm *= 1 - big * Math.max(0, Math.min(1, (24 - d) / 14));
      }
      k = 1 - calm;
      if (k > 0.05 && G.player.hp < 35) k += 0.15;
      k = Math.min(1, k + (this.stir || 0));
    }
    this.stir = Math.max(0, (this.stir || 0) - dt * 0.06);
    // danger arrives quickly and leaves slowly, unless the last of them has fallen: then the music may end at the next bar
    if (k > 0.05) this.won = false;
    this.hot += (k - this.hot) * (1 - Math.exp(-dt * (k > this.hot ? 2.2 : this.won ? 1.5 : 0.32)));
  },
  // do something later, by the clock of the sound itself, so it holds still when the sound does
  after(s, f) {
    this.todo.push({ t: this.now() + s, f });
  },
  todo: [],
  clock() {
    if (!this.on()) return;
    const t = this.now();
    this.level();
    for (let i = this.todo.length - 1; i >= 0; i--) if (this.todo[i].t <= t) this.todo.splice(i, 1)[0].f();
    for (let i = this.bands.length - 1; i >= 0; i--) {
      let ok = false;
      try {
        ok = this.bands[i].tick(t);
      } catch (e) {}
      if (!ok) this.bands.splice(i, 1);
    }
  },
  update(dt) {
    this.pours();
    if (!this.on()) return;
    this.sense(dt);
    if ((this.clockT = (this.clockT || 0) - dt) <= 0) {
      this.clockT = 0.03; // it looks far enough ahead
      this.clock();
    }
    const t = this.now();
    // far things, seldom, and never over a fight
    if (this.evs && this.hot < 0.4 && !this.paused)
      for (const q of this.evs) {
        if ((q.t -= dt * this.ears) > 0) continue;
        q.t = q.e.every[0] + Math.random() * (q.e.every[1] - q.e.every[0]);
        this.afar(q.e);
      }
    // at the bottom, what you did comes back to you
    if (this.late)
      for (let i = this.past.length - 1; i >= 0; i--)
        if (this.past[i].t < t) {
          const q = this.past.splice(i, 1)[0],
            a = Math.random() * 6.28;
          this.play(q.name, { p: [this.pos[0] + Math.sin(a) * 9, 2, this.pos[2] + Math.cos(a) * 9], v: q.v, r: q.r, late: true, wet: 3, keep: true });
        }
    // fifteen times a second is enough for the ear
    if ((this.heldT = (this.heldT || 0) + dt) > 0.066) {
      for (const h of this.held) h.move(null, this.heldT);
      this.follow(this.heldT);
      this.heldT = 0;
    }
    this.ran(dt);
    this.breathe(dt);
    this.around(dt);
    this.brushed(dt);
    this.meadows(dt);
    this.wears(dt);
    this.suspects(dt);
    this.rising();
    this.stirring(dt * this.ears);
    this.lampRuns();
    this.swim(dt);
    if ((this.tidyT = (this.tidyT === undefined ? 30 : this.tidyT) - dt) < 0) {
      this.tidyT = 20;
      this.tidy();
    }
    // she stayed; nobody has told her heart. It stops when the Deacon does
    if (PLACES[this.place] && PLACES[this.place].heart && !this.stilled && (this.whaleT = (this.whaleT || 0) - dt) < 0) {
      this.whaleT = PLACES[this.place].heart;
      if (!(this.fight && this.fight.keeper))
        this.play('whaleHeart', { v: 1 - 0.5 * Math.min(1, this.hot * 2), amb: true, keep: true, wet: 0.4, flat: true });
    }
    if ((this.lookT = (this.lookT || 0) - dt) < 0 && typeof G !== 'undefined' && G.foes) {
      this.lookT = 1.5;
      this.looks = G.foes.filter(f => !f.dead);
      if (this.lean) this.looks.push(...this.wanted().filter(n => !this.cells[n]));
      // a fight begins: what it is sure to ask for soon lies ready before the first blow
      const hot = this.hot > 0.1;
      if (hot && !this.wasHot) this.looks.push(...SOON.map(n => [n]));
      this.wasHot = hot;
    }
    // one in each picture: to ask for a pack or a piece of music is work, and where one comes there are five
    const q = this.looks.pop();
    if (typeof q === 'string') this.cell(q);
    else if (q) q.pos ? this.attend(q) : this.warm(q[0]);
    this.small(dt);
  },
  looks: [],
  // the packs a creature needs. A phone has them only while it is near: a keeper's alone can be nine megabytes
  attend(f) {
    if (this.lean && f.pos && Math.hypot(f.pos[0] - this.pos[0], f.pos[2] - this.pos[2]) > 55) return;
    for (const p of this.packsOf(f)) {
      if (!this.ix.packs[p]) continue;
      this.asked[p] = this.now();
      this.need(p);
    }
    // what it says first, when it sees him
    if (f.pos && Math.hypot(f.pos[0] - this.pos[0], f.pos[2] - this.pos[2]) < 30) for (const w of ['Notice', 'Wake']) this.warm(this.kind(f) + w);
  },
  asked: {}, // pack of a creature → when it was last near, or last heard
  packsOf(f) {
    const l = ['foe_' + this.kind(f)],
      i = this.inner(f);
    if (f.story) l.push('foe_' + f.story); // what is said of one alone, where many share a voice
    for (const k of f.brings || []) l.push('foe_' + k); // who may come out of it, or at its call
    if (f.throat || !this.has(this.kind(f) + 'Hurt')) l.push('foe_' + this.lent(f));
    if (i) l.push('in_' + i); // what it is full of
    return l;
  },
  // the lantern's small life, a kindled beacon's hum, your own heart
  small(dt) {
    if (typeof G === 'undefined' || !G.player || !G.player.pos) return;
    const p = G.player,
      play = G.mode === 'play' && !G.cut;
    if (this.dark) return; // there is no lamp to hear
    if ((this.lampT = (this.lampT === undefined ? 5 : this.lampT) - dt) < 0) {
      this.lampT = 5 + Math.random() * 9;
      if (!p.dead && this.hot < 0.5) this.play('lampLife', { p: (p.body && p.body.flame) || p.pos, keep: true });
    }
    let near = null,
      best = 16;
    for (const b of G.beacons || [])
      if (b.on) {
        const d = Math.hypot(b.p[0] - p.pos[0], b.p[2] - p.pos[2]);
        if (d < best) {
          best = d;
          near = b;
        }
      }
    if (near !== this.hearth) {
      if (this.hum) this.hum.stop(0.6);
      this.hum = null;
      this.hearth = near;
    }
    if (near && (!this.hum || this.hum.dead)) this.hum = this.at('beaconHum', [near.p[0], near.p[1] + 1.6, near.p[2]], { reach: 4, amb: true });
    const weak = play && !p.dead && p.hp > 0 && p.hp < (p.maxHp || 100) * 0.25;
    if (weak !== !!this.weak) {
      this.weak = weak;
      this.shade();
    }
    // the beats themselves come from src/game/senses.js, which also moves the picture with them
    if (!this.hearts) this.hearts = Bus.on('heart', e => this.play('heart', { v: 0.6 + 0.35 * e.k, keep: true, wet: 0, r: 1 })) || 1;
  },
};

// music for walking: a bed, and now and then something said, with real silence between
class Calm {
  constructor(s, place, title, after) {
    this.s = s;
    this.place = place;
    this.d = SCORE[place] || {};
    this.t = s.now() + (title ? 1.2 : after ? 14 : 5);
    this.order = [];
    this.g = s.ctx.createGain();
    this.g.connect(s.mus);
    // a last piece that is still being played is heard out first
    const coda = s.coda && !s.coda.done && s.coda.end;
    this.hold = coda > s.now() ? coda : 0;
    if (this.hold) this.t = coda + 5;
    this.bed = this.d.bed ? s.loop(this.d.bed, this.g, this.hold ? 0 : 1, 4) : null;
    this.bedT = Math.max(this.hold, s.now()) + 50;
    this.isTitle = title;
    s.bands.push(this);
    // first what is heard first; the rest while nobody is waiting for it
    for (const n of [title && this.d.title, this.d.bed, this.d.lean]) if (n) s.cell(n);
    s.after(title ? 9 : 2.5, () => {
      if (!this.over) for (const n of s.wanted()) s.cell(n);
    });
  }
  names() {
    return this.next ? [this.next] : [];
  }
  title(v) {
    if (v !== this.isTitle) this.next = null;
    if (v && !this.isTitle) this.t = this.s.now() + 1.5;
    this.isTitle = v;
  }
  tick(t) {
    const s = this.s,
      d = this.d,
      c = s.ctx;
    if (this.over) return t < this.over;
    const hot = s.hot;
    // something is near: the lean comes in under the bed
    if (d.lean) {
      const v = hot > 0.1 ? Math.min(1, (hot - 0.1) / 0.3) : 0;
      if (v > 0 && !this.lean) this.lean = s.loop(d.lean, this.g, 0, 0.1);
      if (this.lean) {
        this.lean.vol(v * this.lean.full, 0.8);
        if (v <= 0) {
          this.lean.stop(2);
          this.lean = null;
        }
      }
    }
    // blows are being traded
    if (d.fight && !s.fight && hot > 0.42 && (!s.held0 || t > s.held0)) {
      s.fight = new Fight(s, d.fight, { id: this.place });
      if (this.say) this.say.stop(0.5);
      if (s.coda) s.coda.stop(0.6);
      this.say = null;
    }
    if (s.fight && !s.fight.keeper) {
      this.g.gain.setTargetAtTime(0.35, t, 0.8);
      if (hot < 0.13) {
        s.fight.stop();
        s.fight = null;
        s.held0 = t + 3;
        this.t = t + 16 + Math.random() * 14;
      }
      return true;
    }
    this.g.gain.setTargetAtTime(1, t, 2.5);
    if (this.hold && (t > this.hold || s.coda.done)) {
      this.hold = 0;
      if (this.bed) this.bed.vol(this.bed.full, 3);
    }
    // the bed itself comes and goes, so that the place can be heard
    if (this.bed && t > this.bedT) {
      this.quiet = !this.quiet;
      this.bedT = t + (this.quiet ? 22 + Math.random() * 20 : 45 + Math.random() * 40);
      this.bed.vol(this.quiet ? 0 : this.bed.full, 4);
    }
    if (!d.says || !d.says.length || hot >= 0.12) return true;
    // what is said next is chosen and fetched a little ahead
    if (t > this.t - 6 && !this.next) {
      if (!this.order.length) {
        this.order = d.says.slice().sort(() => Math.random() - 0.5);
        if (this.order[0] === this.lastSay && this.order.length > 1) this.order.push(this.order.shift());
      }
      this.next = this.isTitle && d.title ? d.title : (this.lastSay = this.order.shift());
      s.cell(this.next);
    }
    if (t > this.t) {
      const n = this.next,
        m = s.ix.cells[n];
      this.next = null;
      this.say = s.once(n, { to: this.g });
      this.t = t + (m ? m.n / 44100 : 12) + (this.isTitle ? 9 : 9 + Math.random() * 24);
    }
    return true;
  }
  stop(k = 2) {
    if (this.over) return;
    this.over = this.s.now() + k * 4;
    this.g.gain.cancelScheduledValues(0);
    this.g.gain.setTargetAtTime(0, this.s.now(), k * 0.6);
    for (const h of [this.bed, this.lean, this.say]) if (h) h.stop(k);
    this.s.after(k * 5 + 0.8, () => this.g.disconnect());
  }
}

// music for fighting: cells end to end on a clock, drums struck as they are needed
class Fight {
  constructor(s, d, o) {
    Object.assign(this, { s, d, keeper: false }, o);
    const c = s.ctx;
    this.g = c.createGain();
    this.g.connect(s.mus);
    this.gh = c.createGain();
    this.gh.connect(this.g);
    this.gh.gain.value = o.keeper || !d.high ? 1 : 0;
    this.gb = c.createGain();
    this.gb.connect(this.g);
    this.gd = c.createGain();
    this.gd.connect(this.g);
    // the drums are heard in the place too, by way of the fight itself, so that nothing of them is left when it is over or turned down
    this.gw = c.createGain();
    this.gw.gain.value = 0.4;
    this.gd.connect(this.gw);
    this.gw.connect(s.sendMus);
    this.struck = []; // strokes still to come, and the last few
    this.i = 0;
    this.per = 60 / d.bpm;
    this.gate = s.now() + 0.05;
    if (d.kit) s.need('kit_' + d.kit);
    for (const n of this.names()) s.cell(n);
    s.bands.push(this);
  }
  // A phone holds the piece that comes next and the end, and fetches the one after when that begins. What sounds holds on to itself
  names() {
    const d = this.d,
      h = d.high || [];
    if (this.s.lean) return [this.first !== false && d.in, d.cells[this.i % d.cells.length], h.length && h[this.i % h.length], d.out].filter(Boolean);
    return [...d.cells, ...h, d.in, d.out].filter(Boolean);
  }
  put(n, at, to, late) {
    const o = this.s.cells[n];
    if (!o || !o.b) return false;
    const x = this.s.ctx.createBufferSource(),
      g = this.s.ctx.createGain();
    x.buffer = o.b;
    g.gain.value = o.m.vol;
    x.connect(g);
    g.connect(to);
    at -= o.m.pre;
    late = Math.max(0, this.s.ctx.currentTime + 0.01 - at);
    x.start(at + late, o.off + late);
    x.onended = () => g.disconnect();
    (this.src = this.src || []).push(x);
    if (this.src.length > 8) this.src.shift();
    return o.m;
  }
  tick(t) {
    const s = this.s,
      d = this.d;
    if (this.over) return t < this.over;
    if (!this.t0) {
      const a = s.cells[d.in || d.cells[0]];
      if (!a || !a.b) return true;
      this.t0 = this.nextCell = Math.max(t + 0.06, this.gate) + a.m.pre * 0.6;
      this.nextBar = this.t0;
      this.bar = 0;
      this.first = !!d.in;
    }
    // the next cell
    while (this.nextCell < t + 1.4) {
      const n = this.first ? d.in : d.cells[this.i % d.cells.length],
        m = this.put(n, this.nextCell, this.gb) || s.ix.cells[n];
      if (!m) break;
      if (!this.first && d.high && d.high.length) this.put(d.high[this.i % d.high.length], this.nextCell, this.gh);
      if (this.first) {
        this.first = false;
        if (!d.inBars) this.drumsFrom = this.nextCell + m.len;
      } else this.i++;
      if (s.lean) for (const n of this.names()) s.cell(n);
      this.nextCell += m.len;
    }
    // sung or blown over the top, when it gets worse; it comes and goes on the bar
    if (!this.keeper && d.high) {
      const v = s.hot > 0.72 || (s.hot > 0.5 && this.i > 2) ? 1 : 0;
      if (v !== this.hi) {
        this.hi = v;
        const b = this.t0 + Math.ceil((t - this.t0) / (this.per * d.bar)) * this.per * d.bar;
        this.gh.gain.setTargetAtTime(v, Math.max(t, b - 0.1), v ? 0.12 : 0.9);
        this.gb.gain.setTargetAtTime(v ? 0.8 : 1, Math.max(t, b - 0.1), 0.3);
      }
    }
    // drums: a bar at a time, chosen by how bad it is
    const L = this.per * d.bar * (d.span || 1);
    while (d.beats && this.nextBar < t + 0.4) {
      if (!this.drumsFrom || this.nextBar >= this.drumsFrom - 0.01) {
        const lv = this.keeper ? this.bar % d.beats.length : s.hot > 0.78 ? 2 : s.hot > 0.55 ? 1 : 0,
          pat = d.fill && this.bar % 8 === 7 ? d.fill : d.beats[Math.min(d.beats.length - 1, lv)],
          st = L / pat.length;
        for (let i = 0; i < pat.length; i++) {
          const ch = pat[i];
          if (ch === '.') continue;
          const loud = ch >= 'A' && ch <= 'Z';
          this.hit(ch.toLowerCase(), this.nextBar + i * st + (Math.random() - 0.5) * 0.008, loud ? 1 : 0.62, i);
        }
      }
      this.nextBar += L;
      this.bar++;
    }
    return true;
  }
  hit(k, at, v, i) {
    const s = this.s,
      c = s.ctx,
      n = s.pick('kit_' + this.d.kit + '_' + k),
      b = s.buf[n];
    if (!b || at < c.currentTime) return;
    const x = c.createBufferSource(),
      g = c.createGain();
    x.buffer = b.b;
    x.playbackRate.value = 0.985 + Math.random() * 0.03;
    g.gain.value = b.vol * v * (0.88 + Math.random() * 0.2);
    x.connect(g);
    g.connect(this.gd);
    x.start(at, b.off);
    x.onended = () => g.disconnect();
    this.struck.push({ x, at });
    if (this.struck.length > 90) this.struck.splice(0, 30);
  }
  // no stroke falls after this. A bar is laid out ahead, and in Saint Ebb's second act that is ten seconds of them
  still(t) {
    for (const q of this.struck)
      if (q.at > t)
        try {
          q.x.stop(0);
        } catch (e) {}
    this.struck = this.struck.filter(q => q.at <= t);
  }
  // without a time it ends as music ends: this bar is finished, a last stroke, and what rings, rings
  stop(k) {
    if (this.over) return;
    const s = this.s,
      c = s.ctx,
      t = c.currentTime;
    if (k === undefined && this.t0) {
      const L = this.per * this.d.bar,
        e = this.t0 + Math.ceil((t + 0.15 - this.t0) / L) * L;
      this.still(e - 0.02);
      this.hit(this.d.last || 'd', e, 1.1, 0);
      if (this.d.out) this.put(this.d.out, e, this.g);
      for (const x of this.src || []) {
        try {
          x.stop(e + 2.4);
        } catch (e2) {}
      }
      // what is sung and blown gives way to the stroke, and the stroke rings out
      for (const g of [this.gh, this.gb]) g.gain.setTargetAtTime(0, e + 0.02, 0.4);
      this.over = e + (this.d.out ? 9 : 4);
    } else {
      k = k || 0.5;
      this.still(t + Math.min(0.25, k * 0.3));
      for (const g of [this.g, this.gw]) {
        g.gain.cancelScheduledValues(0);
        g.gain.setTargetAtTime(0, t, k * 0.5);
      }
      this.over = t + k * 4;
      for (const x of this.src || []) {
        try {
          x.stop(this.over);
        } catch (e) {}
      }
    }
    if (s.fight === this) s.fight = null;
    s.after(this.over - t + 0.6, () => {
      this.g.disconnect();
      this.gw.disconnect();
    });
  }
}

// the rest of the game says what happened; sound listens
if (typeof Bus !== 'undefined') {
  const on = (e, f) => Bus.on(e, d => f(d || {})),
    at = n => (n && n.x !== undefined ? [n.x, 1, n.z] : undefined);
  on('region', e => {
    Snd.region(e.id);
    Snd.coast();
  });
  on('boss', e => Snd.boss(e.id || Snd.kind(e.foe || {}), e.phase));
  on('hit', () => (Snd.stir = Math.min(0.3, (Snd.stir || 0) + 0.05)));
  on('hurt', () => (Snd.stir = Math.min(0.35, (Snd.stir || 0) + 0.12)));
  // sounds that rooms put in a place; the three ways out of the Shoal among them
  on('ground', ({ node: n }) => {
    if (n) Snd.rises(n);
    if (!n || !n.sounds) return;
    n.told = [...Snd.hang(n), ...n.sounds.map(q => Snd.spot(q.name, q.p, { reach: /^gate_/.test(q.name) ? 9 : 8, far: 34 }))];
    // and the things that stand there (src/gen/heard.js)
    if (!n.heard) return;
    for (const q of n.heard.sounds) n.told.push(Snd.spot(q.name, q.p, { reach: 7, far: 24, every: q.every, r: 0.94 + Math.random() * 0.12 }));
    if (n.heard.brush.length) Snd.brush.set(n, n.heard.brush);
  });
  on('unground', ({ node: n }) => {
    for (const q of (n && n.told) || []) q.remove();
    if (n) n.told = null;
    Snd.brush.delete(n);
  });
  // a fork: each half-shape can be heard for what it might be
  let forks = [];
  const drop = () => {
    for (const q of forks) q.remove();
    forks = [];
  };
  on('heading', e => {
    drop();
    const K = {
      fight: 'head_fight',
      quiet: 'head_quiet',
      vista: 'wind',
      treasure: 'head_treasure',
      refuge: 'head_refuge',
      lair: 'head_lair',
      gate: 'head_lair',
    };
    for (const o of e.options || [])
      if (o && o.x !== undefined) forks.push(Snd.spot(o.sound || K[o.kind] || 'head_quiet', [o.x, 2, o.z], { reach: 9, v: 1.2 }));
  });
  for (const e of ['headingClosed', 'region', 'restart', 'title']) on(e, drop);
  // first sight of a great place is worth a phrase; a keeper's door is worth having the orchestra ready
  on('room', ({ node: n }) => {
    const k = n && n.kind;
    if (k === 'vista' && !n.sung && Snd.calm) {
      n.sung = true;
      Snd.calm.t = Math.min(Snd.calm.t, Snd.now() + 1.2);
    }
    if (n && (k === 'lair' || (n.foes || []).some(f => f.o && f.o.keeper))) Snd.expects(...(n.foes || []).map(f => f.id));
  });
  on('kill', ({ foe }) => {
    // it says nothing more, except what it is dying of
    const q = foe && Snd.throats.get(foe);
    if (q && !q.last) Snd.cease(q, 0.03);
    const p = Snd.his();
    if (p && !(G.foes || []).some(f => Snd.woken(f) && Math.hypot(f.pos[0] - p[0], f.pos[2] - p[2]) < 40)) {
      Snd.stir = 0;
      Snd.won = true;
    }
  });
  // he is somewhere else now: what was sounding there stays there
  on('respawn', () => Snd.leave(0.2));
  on('arrive', () => Snd.leave(0.4));
  on('nacre', e => e.n > 0 && Snd.play('nacre', { v: Math.min(1.2, 0.6 + e.n / 80) }));
  on('pickup', e => Snd.play(e.kind === 'sinker' || /sinker/.test(e.item || '') ? 'tie' : 'pickup'));
  on('tug', () => Snd.last.lineTug > Snd.now() - 2 || Snd.play('tug'));
  on('pull', () => Snd.play('tug', { v: 0.9 }));
  on('raise', () => Snd.last.raise > Snd.now() - 0.5 || Snd.play('raise'));
  // putting the lamp out: everything goes with it
  on('snuffing', e => {
    if (!Snd.on()) return;
    Snd.dim = 1 - e.k;
    Snd.level(0.05, 0.05);
  });
  on('snuff', () => {
    if (!Snd.on()) return;
    Snd.play('snuff', { wet: 2 });
    Snd.music('silence');
    if (Snd.hum) Snd.hum.stop(0.2);
    Snd.dark = true;
  });
  on('cue', ({ id, scene }) => {
    if (!Snd.on()) return;
    const back = () => {
        Snd.dim = 1;
        Snd.level(0.6, 0.6);
      },
      DO = {
        choose: () => Snd.music('silence'),
        whistleWrong: () => Snd.play('whistleWrong', { p: [Snd.pos[0] + 6, 22, Snd.pos[2] + 9], reach: 40, keep: true }),
        wickLit: () => Snd.play('wickLit', {}),
        twoPulls: () => Snd.play('tug', {}),
        pullTwice: () => Snd.play('tug', {}),
        untie: () => Snd.play('lineLoose', {}),
        leaveLamp: () => {
          Snd.play('lampHang', {});
          Snd.music('silence');
        },
        beaten: () => Snd.music('silence'),
        black: () => (back(), Snd.ending('light')),
        saint: () => Snd.play('shoalBell', { wet: 2 }) || Snd.play('felled', { v: 0.4 }),
        sea: () => {
          back();
          if (Snd.bedOn) Snd.bedOn.stop(1);
          Snd.shore = Snd.loop('end_sea', Snd.amb, 1, 7);
        },
        credits: () => {
          back();
          Snd.ending({ two: 'dark', one: 'go', oneCredits: 'go' }[scene] || 'again');
        },
      };
    if (DO[id]) DO[id]();
  });
  for (const e of ['restart', 'title', 'region'])
    on(e, () => {
      if (Snd.shore) Snd.shore.stop(1.5);
      Snd.shore = null;
      Snd.dark = false;
      Snd.dim = 1;
    });
}
if (typeof Save !== 'undefined' && Save.part)
  Save.part('sound', {
    save: () => ({ stilled: !!Snd.stilled }),
    load: o => (Snd.stilled = !!(o && o.stilled)),
    fresh: () => (Snd.stilled = false),
  });

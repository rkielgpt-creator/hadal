// ───────────────────────── sound: spatial one-shots, layered loops, ducking ─────────────────────────
const Snd = {
  muted: false,
  buf: {},
  last: {},
  live: 0,
  pos: [0, 0, 0],
  yaw: 0,
  track: null,
  lay: {},
  duckT: 0,
  duckK: 1,
  wan: 14,
  MIX: {
    title: { amb: 0.62, explore: 0.36 },
    explore: { amb: 0.5, explore: 0.36 },
    hermit: { amb: 0.2, hermit: 0.74 },
    silence: { amb: 0.6 },
    boss: { boss: 0.8 },
    hush: { amb: 0.2 },
    boss2: { boss2: 0.88 },
    end: { end: 0.74, amb: 0.25 },
  },
  GAIN: {
    leviathan: 0.5,
    descend: 0.7,
    ascend: 0.66,
    abbessDie: 0.75,
    felled: 0.82,
    kindle: 0.8,
    drown: 0.8,
    wave: 0.7,
    part: 0.7,
    death: 0.85,
    crack: 0.9,
    abbessScream: 0.9,
  },
  IN: { hermit: 0.12, boss: 0.1, boss2: 0.04, end: 0.6 },
  OUT: { hush: 0.35, boss: 0.8, hermit: 0.9, boss2: 0.3, silence: 1.6 },
  NEXT: {
    title: [],
    explore: ['hermit'],
    hermit: [],
    silence: ['boss', 'boss2'],
    boss: ['boss2'],
    hush: ['boss2'],
    boss2: ['end'],
    end: ['explore'],
  },
  KEEP: {
    title: ['explore'],
    explore: ['explore', 'hermit'],
    hermit: ['hermit', 'explore'],
    silence: ['explore', 'boss', 'boss2'],
    boss: ['boss', 'boss2'],
    hush: ['boss', 'boss2'],
    boss2: ['boss', 'boss2', 'end'],
    end: ['end', 'explore'],
  },
  DUCK: {
    parry: [0.45, 0.5],
    burn: [0.5, 0.7],
    abbessScream: [0.25, 2.4],
    crack: [0.2, 1.6],
    felled: [0.35, 3],
    death: [0.12, 4.5],
    drown: [0.15, 4],
    hurtBig: [0.6, 0.4],
    abbessNova: [0.5, 0.9],
    kindle: [0.5, 2.2],
    ascend: [0.25, 6],
    descend: [0.4, 7],
    bellSlam: [0.6, 0.7],
    landHuge: [0.3, 1.3],
    stab: [0.6, 0.5],
    stance: [0.5, 0.8],
    hermitDie: [0.4, 2.5],
    abbessDie: [0.3, 6],
    leviathan: [0.6, 4],
    bellBreak: [0.45, 1.4],
  },
  init(d) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!d || !AC) return;
    try {
      this.muted = localStorage.getItem('hadal.mute') === '1';
    } catch (e) {}
    this.d = d;
    let c;
    try {
      c = this.ctx = new AC({ latencyHint: 'interactive' });
    } catch (e) {
      try {
        c = this.ctx = new AC();
      } catch (e2) {
        return;
      }
    }
    const g = (v, to) => {
      const n = c.createGain();
      n.gain.value = v;
      n.connect(to);
      return n;
    };
    const sh = c.createWaveShaper(),
      cv = new Float32Array(1025);
    for (let i = 0; i < 1025; i++) {
      const x = i / 512 - 1;
      cv[i] = Math.tanh(x * 1.25) / Math.tanh(1.25);
    }
    sh.curve = cv;
    this.out = g(this.muted ? 0 : 1, c.destination);
    sh.connect(this.out);
    const cp = c.createDynamicsCompressor();
    cp.threshold.value = -9;
    cp.knee.value = 9;
    cp.ratio.value = 4;
    cp.attack.value = 0.004;
    cp.release.value = 0.22;
    const post = g(0.8, sh);
    cp.connect(post);
    this.pre = g(0.9, cp);
    this.sfx = g(1, this.pre);
    this.ui = g(0.8, this.pre);
    this.lp = c.createBiquadFilter();
    this.lp.type = 'lowpass';
    this.lp.frequency.value = 20000;
    this.lp.Q.value = 0.4;
    this.lp.connect(this.pre);
    this.mus = g(1, this.lp);
    for (const n in d.sfx)
      this.decode(d.sfx[n]).then(b => {
        if (b) this.buf[n] = b;
        delete d.sfx[n];
      });
    for (const n of ['amb', 'explore', 'hermit', 'boss', 'boss2', 'end'])
      this.lay[n] = { g: g(0, this.mus), v: 0, src: null, buf: null, busy: false };
    this.load('amb');
    this.load('explore');
    const wake = () => this.unlock();
    for (const e of ['pointerup', 'touchend', 'keydown', 'mousedown']) addEventListener(e, wake, { passive: true, capture: true });
    document.addEventListener('visibilitychange', () => {
      try {
        document.hidden ? c.suspend() : this.un && c.resume();
      } catch (e) {}
    });
  },
  decode(u8) {
    return new Promise(r => {
      try {
        const p = this.ctx.decodeAudioData(u8.slice().buffer, r, () => r(null));
        if (p && p.catch) p.catch(() => r(null));
      } catch (e) {
        r(null);
      }
    });
  },
  load(n) {
    const l = this.lay[n];
    if (!l || l.buf || l.busy || !this.d.mus[n]) return;
    l.busy = true;
    Promise.resolve(typeof this.d.mus[n] === 'function' ? this.d.mus[n]() : this.d.mus[n])
      .catch(() => null)
      .then(b => (b ? this.decode(b) : null))
      .then(b => {
        l.busy = false;
        l.buf = b;
        if (b && l.v > 0) this.start(n);
      });
  },
  start(n) {
    const l = this.lay[n],
      c = this.ctx;
    if (l.src || !l.buf) return;
    const s = c.createBufferSource(),
      N = this.d.meta[n][1];
    s.buffer = l.buf;
    if (N) {
      s.loop = true;
      s.loopStart = 0.5;
      s.loopEnd = 0.5 + N;
    }
    s.connect(l.g);
    s.start(0);
    s.onended = () => {
      if (l.src === s) l.src = null;
    };
    l.src = s;
    l.g.gain.cancelScheduledValues(0);
    l.g.gain.setValueAtTime(0, c.currentTime);
    l.g.gain.linearRampToValueAtTime(l.v, c.currentTime + (this.IN[this.track] || 2.2));
  },
  music(t) {
    if (this.track === t) return;
    this.track = t;
    if (!this.ctx) return;
    const mix = this.MIX[t] || {},
      c = this.ctx,
      out = this.OUT[t] || 1.8;
    for (const n in this.lay) {
      const l = this.lay[n],
        v = mix[n] || 0;
      l.v = v;
      clearTimeout(l.kill);
      if (v > 0) {
        if (l.src) {
          l.g.gain.cancelScheduledValues(0);
          l.g.gain.setTargetAtTime(v, c.currentTime, (this.IN[t] || 2.2) / 3);
        } else if (l.buf) this.start(n);
        else this.load(n);
      } else if (l.src) {
        l.g.gain.cancelScheduledValues(0);
        l.g.gain.setTargetAtTime(0, c.currentTime, out / 3);
        l.kill = setTimeout(
          () => {
            if (l.v === 0 && l.src) {
              try {
                l.src.stop();
              } catch (e) {}
              l.src = null;
            }
            this.trim();
          },
          out * 2000 + 200,
        );
      }
    }
    clearTimeout(this.nx);
    this.nx = setTimeout(() => (this.NEXT[t] || []).forEach(n => this.load(n)), 1500);
  },
  trim() {
    const k = this.KEEP[this.track];
    if (k)
      for (const n in this.lay) {
        const l = this.lay[n];
        if (n !== 'amb' && !l.src && !k.includes(n)) l.buf = null;
      }
  }, // decoded loops are large, so let go of the ones behind us
  unlock() {
    const c = this.ctx;
    if (!c) return;
    if (!this.un) {
      this.un = true;
      try {
        if (navigator.audioSession) navigator.audioSession.type = 'playback';
      } catch (e) {}
      const s = c.createBufferSource();
      s.buffer = c.createBuffer(1, 1, 22050);
      s.connect(c.destination);
      s.start(0);
    }
    if (c.state !== 'running' && !document.hidden) {
      const p = c.resume();
      if (p && p.catch) p.catch(() => {});
    }
  },
  play(name, o) {
    const c = this.ctx;
    if (!c || c.state !== 'running' || this.muted) return;
    const N = this.VAR[name],
      t = c.currentTime;
    let n = name;
    if (N) {
      let k = 1 + ((Math.random() * N) | 0);
      if (k === this.last[name + '#']) k = (k % N) + 1;
      this.last[name + '#'] = k;
      n = name + k;
    }
    const b = this.buf[n];
    if (!b || t - (this.last[name] || -1) < 0.035) return;
    let v = (o.v === undefined ? 1 : o.v) * (this.GAIN[name] || 1),
      pan = 0,
      far = 0;
    if (o.p) {
      const dx = o.p[0] - this.pos[0],
        dy = (o.p[1] || 0) - this.pos[1],
        dz = o.p[2] - this.pos[2],
        d = Math.hypot(dx, dy, dz);
      far = Math.max(0, d - 3);
      v *= 1 / (1 + Math.pow(far / 11, 1.5));
      const a = Math.atan2(dx, dz) - this.yaw;
      pan = -Math.sin(a) * Math.min(1, Math.hypot(dx, dz) / 5) * 0.72;
    }
    if (v < 0.012 || (this.live > 26 && v < 0.4) || this.live > 40) return;
    this.last[name] = t;
    const s = c.createBufferSource(),
      g = c.createGain();
    s.buffer = b;
    const slow = G.slowT > 0.05 && !o.flat ? lerp(1, G.slowK, 0.3) : 1;
    s.playbackRate.value = (o.r || 1) * slow;
    g.gain.value = v;
    let e = s;
    if (far > 9) {
      const f = c.createBiquadFilter();
      f.type = 'lowpass';
      f.frequency.value = Math.max(700, 15000 / (1 + (far - 9) * 0.22));
      e.connect(f);
      e = f;
    }
    e.connect(g);
    e = g;
    if (pan && c.createStereoPanner) {
      const p = c.createStereoPanner();
      p.pan.value = Math.max(-1, Math.min(1, pan));
      g.connect(p);
      e = p;
    }
    e.connect(name === 'ui' || name === 'deny' || name === 'lock' ? this.ui : this.sfx);
    this.live++;
    s.onended = () => {
      this.live--;
      e.disconnect();
    };
    s.start(0);
    const D = this.DUCK[name];
    if (D && v > 0.3) this.duck(D[0], D[1]);
  },
  VAR: { step: 3, stepWet: 3, swing: 2, hitFlesh: 3, choirAtk: 2, abbessAtk: 2, landBody: 3 },
  duck(k, s) {
    const g = this.mus.gain,
      t = this.ctx.currentTime;
    if (this.duckT > t && k > this.duckK) return;
    this.duckK = k;
    this.duckT = t + s;
    g.cancelScheduledValues(t);
    g.setTargetAtTime(k, t, 0.03);
    g.setTargetAtTime(1, t + s, 0.45);
  },
  // the quiet before a great blow: everything already sounding sinks to k for s seconds; hush(1, 0) lets it all back at once
  hush(k, s) {
    const c = this.ctx;
    if (!c || !this.un) return;
    const t = c.currentTime,
      up = k >= 1;
    for (const [g, v] of [
      [this.sfx.gain, 1],
      [this.mus.gain, 1],
    ]) {
      g.cancelScheduledValues(t);
      g.setTargetAtTime(v * k, t, up ? 0.012 : 0.09);
      if (!up) g.setTargetAtTime(v, t + s, 0.2);
    }
    if (up) this.duckT = 0;
  },
  listen(p, yaw) {
    this.pos = p;
    this.yaw = yaw;
  },
  update(dt) {
    if (!this.ctx) return;
    const t = this.track;
    if ((t === 'title' || t === 'explore' || t === 'silence') && (this.wan -= dt) < 0) {
      this.wan = 22 + Math.random() * 26;
      const a = Math.random() * 6.28;
      this.play('leviathan', { p: [this.pos[0] + Math.sin(a) * 15, 14, this.pos[2] + Math.cos(a) * 15], v: 0.55, r: 0.7 + Math.random() * 0.5 });
    }
  },
  // the full engine lands soon; these keep callers safe until then
  region() {},
  heat() {},
  boss() {},
  beat() {
    return null;
  },
  until() {
    return 0;
  },
  step(p, o = {}) {
    this.play(o.wet ? 'stepWet' : 'step', { p, v: o.v, r: o.r });
  },
  at() {
    return { move() {}, vol() {}, rate() {}, stop() {} };
  },
  say(buf, o = {}) {
    const c = this.ctx;
    if (!c || !buf || this.muted) return { dur: buf ? buf.duration : 0, stop() {} };
    const s = c.createBufferSource(),
      g = c.createGain();
    s.buffer = buf;
    g.gain.value = o.v === undefined ? 1 : o.v;
    s.connect(g);
    g.connect(this.pre);
    s.start(0);
    this.duck(0.5, buf.duration);
    return {
      dur: buf.duration,
      stop() {
        try {
          s.stop();
        } catch (e) {}
      },
    };
  },
  vols: { music: 1, effects: 1, voices: 1, all: 1 },
  vol(k, v) {
    if (v !== undefined) this.vols[k] = v;
    return this.vols[k];
  },
  mute(v) {
    this.muted = v;
    try {
      localStorage.setItem('hadal.mute', v ? '1' : '0');
    } catch (e) {}
    if (this.ctx) this.out.gain.setTargetAtTime(v ? 0 : 1, this.ctx.currentTime, 0.04);
  },
  pause(v) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    this.lp.frequency.cancelScheduledValues(t);
    this.lp.frequency.setTargetAtTime(v ? 420 : 20000, t, v ? 0.12 : 0.25);
    this.sfx.gain.setTargetAtTime(v ? 0 : 1, t, 0.08);
  },
};

// const E = await ear()      in tools/dry.mjs: the game's real sound engine (src/audio) in node, on a device that only counts.
// It keeps time with the test, knows how long every sound is, and writes down what a player would hear.
//   await E.go(seconds, f)   plays on, sixty times a second, with the sound; f(i) before each step
//   E.log                    every sound begun: { n: the take, name: what was asked for, t, end, lv: loudness at the ear in LUFS, p, d: metres
//                            from the ear, far: metres from him, mode, paused, music: a long piece, drum: struck by the music, off: seconds
//                            of it that were left out at the beginning, rate }
//   E.now()                  what is sounding: [{ rec, lv: straight to the ear, wet: by way of the echo }]
//   E.lost                   names nothing is called
// ear({ lean: true }) is a phone.
var ear = async ({ lean = false } = {}) => {
  const E = { t: 0, log: [], on: new Set(), lost: new Set() },
    db = x => (x > 0 ? 20 * Math.log10(x) : -200);
  // a dial that can be told what to do later
  class Par {
    constructor(v) {
      Object.assign(this, { v, t: 0, to: null, q: [] });
    }
    get value() {
      return this.at(E.t);
    }
    set value(v) {
      if (!Number.isFinite(v)) throw new Error('a dial was set to ' + v);
      Object.assign(this, { v, t: E.t, to: null, q: [] });
    }
    at(t) {
      let { v, t: t0, to } = this;
      const ease = t1 => (to ? to.v + (v - to.v) * Math.exp(-Math.max(0, t1 - t0) / Math.max(to.k, 1e-4)) : v);
      for (const e of this.q) {
        if (e.ramp) {
          if (t >= e.t) (v = e.v), (t0 = e.t), (to = null);
          else return v + ((e.v - v) * (t - t0)) / Math.max(1e-6, e.t - t0);
        } else {
          if (e.t > t) break;
          v = ease(e.t);
          t0 = e.t;
          to = e.k === undefined ? null : e;
          if (!to) v = e.v;
        }
      }
      return ease(t);
    }
    plan(e) {
      if (!Number.isFinite(e.v + e.t + (e.k || 0))) throw new Error('a dial was sent to ' + JSON.stringify(e));
      e.t = Math.max(e.t, E.t);
      this.q.push(e);
      this.q.sort((a, b) => a.t - b.t);
      if (this.q.length > 40) {
        // what is past is settled
        const v = this.at(E.t),
          last = this.q.filter(q => q.t <= E.t).pop();
        this.q = this.q.filter(q => q.t > E.t);
        this.to = last && last.k !== undefined ? last : null;
        this.v = v;
        this.t = E.t;
      }
      return this;
    }
    setTargetAtTime(v, t, k) {
      return this.plan({ v, t, k });
    }
    setValueAtTime(v, t) {
      return this.plan({ v, t });
    }
    linearRampToValueAtTime(v, t) {
      return this.plan({ v, t, ramp: true });
    }
    cancelScheduledValues(t = 0) {
      if (t > E.t) this.q = this.q.filter(e => e.t < t);
      else this.value = this.at(E.t); // as browsers do: it stays where it had got to
      return this;
    }
  }
  class Knot {
    constructor(kind) {
      this.kind = kind;
      this.outs = new Set();
    }
    connect(n) {
      this.outs.add(n);
      return n;
    }
    disconnect(n) {
      n ? this.outs.delete(n) : this.outs.clear();
    }
  }
  class Source extends Knot {
    constructor() {
      super('source');
      this.playbackRate = new Par(1);
      this.loop = false;
    }
    start(when = 0, off = 0) {
      if (this.rec) throw new Error('begun twice');
      const b = this.buffer,
        t = Math.max(E.t, when),
        at = E.ear || [0, 0, 0];
      this.end = this.loop ? Infinity : t + Math.max(0, b.duration - off) / Math.max(0.01, this.playbackRate.at(t));
      this.rec = { n: b.tag || '?', t, end: this.end, mode: G.mode + (G.cut ? '+cut' : ''), paused: !!Snd.paused, loop: this.loop, music: !!b.cell, src: this, ear: at.slice(), off, rate: this.playbackRate.at(t) };
      this.rec.lv = Math.max(...Object.values(E.level(this, t + 0.03))); // once it has faded in
      E.on.add(this);
      E.log.push(this.rec);
    }
    stop(when = 0) {
      const t = Math.max(E.t, when);
      if (t < this.end) this.end = this.rec.end = t;
    }
  }
  const ctx = {
    sampleRate: 48000,
    state: 'running',
    destination: new Knot('out'),
    get currentTime() {
      return E.t;
    },
    resume: async () => {},
    suspend: async () => {},
    createBuffer: (c, n, rate) => ({ numberOfChannels: c, length: n, sampleRate: rate, duration: n / rate, getChannelData: () => new Float32Array(n), copyToChannel() {} }),
    createBufferSource: () => new Source(),
    createGain: () => Object.assign(new Knot('gain'), { gain: new Par(1) }),
    createStereoPanner: () => Object.assign(new Knot('pan'), { pan: new Par(0) }),
    createBiquadFilter: () => Object.assign(new Knot('filter'), { frequency: new Par(350), detune: new Par(0), Q: new Par(1), gain: new Par(0) }),
    createChannelMerger: () => new Knot('both'),
    createDelay: () => Object.assign(new Knot('delay'), { delayTime: new Par(0) }),
    createConvolver: () => new Knot('echo'),
    createWaveShaper: () => new Knot('shape'),
    createDynamicsCompressor: () => Object.assign(new Knot('hold'), { threshold: new Par(-24), knee: new Par(30), ratio: new Par(12), attack: new Par(0.003), release: new Par(0.25) }),
  };
  // how loud a source is at the ear just now, or at t, straight and by way of the echo. Filters and the ceiling are not counted
  E.level = (s, t = E.t) => {
    const m = s.buffer.meta,
      raw = m ? m.lufs - db(m.vol) : 0,
      sum = { lv: 0, wet: 0 };
    const walk = (n, g, wet, deep) => {
      if (deep > 24 || g < 1e-6) return;
      for (const o of n.outs) {
        if (o.kind === 'out') sum[wet ? 'wet' : 'lv'] += g * g;
        else walk(o, o.gain && o.kind === 'gain' ? g * o.gain.at(t) : g, wet || o.kind === 'echo', deep + 1);
      }
    };
    walk(s, 1, false, 0);
    return { lv: raw + db(Math.sqrt(sum.lv)), wet: raw + db(Math.sqrt(sum.wet)) };
  };
  E.now = () => [...E.on].filter(s => s.rec.t <= E.t).map(s => ({ rec: s.rec, ...E.level(s) }));
  E.go = async (secs, f, dt = 1 / 60) => {
    for (let i = 0, n = Math.round(secs / dt); i < n; i++) {
      if (f && f(i) === false) return;
      E.t += dt;
      if (!App.paused) G.update(dt);
      E.ear = Snd.pos;
      // held, the game draws nothing and only the clock of the music goes on, as in src/sys/main.js
      if (!App.paused) Snd.update(dt);
      else if (i % 7 === 0) Snd.clock();
      for (const s of [...E.on])
        if (E.t >= s.end) {
          E.on.delete(s);
          if (s.onended) s.onended();
        }
      if (i % 12 === 0) await wait(0); // whatever is on its way arrives between frames
    }
  };
  // packs and pieces are as long as the index says, and empty
  const from = new WeakMap(),
    bytes = Snd.bytes;
  Snd.bytes = async f => {
    if (/json$/.test(f)) return bytes.call(Snd, f);
    const p = Object.keys(Snd.ix.packs).find(p => Snd.ix.packs[p].f === f),
      at = p && Snd.ix.packs[p].at,
      u = new Uint8Array(p ? Math.max(...Object.values(at).map(a => a[0] + a[1])) : 8);
    from.set(u.buffer, p ? { at, of: new Map(Object.keys(at).map(n => [at[n][0], n])) } : { cell: Object.keys(Snd.ix.cells).find(n => Snd.ix.cells[n].f === f) });
    return u;
  };
  Snd.decode = async u => {
    const k = from.get(u.buffer);
    if (!k) return Object.assign(ctx.createBuffer(1, Math.round((u.length / 6000) * 44100), 44100), { tag: 'speech' });
    const
      n = k.cell || k.of.get(u.byteOffset),
      m = k.cell ? Snd.ix.cells[n] : k.at[n],
      b = ctx.createBuffer(1, k.cell ? m.n : m[4], 44100);
    b.tag = n;
    if (k.cell) b.cell = m;
    else b.meta = { vol: m[2], lufs: m[3] };
    return b;
  };
  // nothing can be heard in them either, so what goes past is loudest after a third of it, about where whooshes are
  Snd.topOf = s => (E.tops && E.tops[s.b.tag]) || (/swing|whirl/i.test(s.b.tag) ? s.b.duration / 3 : 0);
  const play = Snd.play_;
  Snd.play_ = function (name, o) {
    const s = play.call(Snd, name, o);
    if (s && s.rec && !s.rec.name) {
      const p = o.p,
        h = G.player && G.player.pos;
      Object.assign(s.rec, { name, p: p ? [...p] : null, of: p || null, v: o.v, layer: !!o.layer });
      if (p) (s.rec.d = Math.hypot(p[0] - Snd.pos[0], (p[1] || 0) - Snd.pos[1], p[2] - Snd.pos[2])), (s.rec.far = h ? Math.hypot(p[0] - h[0], p[2] - h[2]) : 0);
    }
    return s;
  };
  const hit = Fight.prototype.hit;
  Fight.prototype.hit = function (...a) {
    const n = E.log.length;
    hit.apply(this, a);
    for (const r of E.log.slice(n)) (r.drum = true), (r.name = 'drum ' + a[0]);
  };
  const lost = Snd.lost;
  Snd.lost = n => (E.lost.add(n), lost.call(Snd, n));
  window.audioContextOf = ctx;
  Snd.ctx = null;
  Snd.init({ ctx });
  Snd.lean = lean;
  await Snd.ready;
  await wait(5);
  return E;
};

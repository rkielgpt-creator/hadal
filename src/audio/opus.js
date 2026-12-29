// ───────────────────────── sounds as they travel: Opus, unfolded by ourselves ─────────────────────────
// Half as many bytes as the MP3s they were, and the same samples on every device: browsers disagree about which boxes Opus may come in, and Safari on a phone about most of them.
// So nobody is asked. libopus itself comes along as WebAssembly (opus_code.js, 154 KB) and works in a thread of its own; what it hands back is as long as the sound was made,
// to the sample, which a loop needs.
// A take, as tools/opus/press.py writes it: 'O', the number of ears, how many samples each has at 48 kHz (four bytes, low one first), how many the coder put before them (two),
// then its packets, each with its length before it (one byte up to 251, else two, as Opus itself does it).
const Opus = {
  is: u => u.length > 8 && u[0] === 0x4f && (u[1] === 1 || u[1] === 2),
  w: [], // two threads: one for takes, one for long pieces, or a cry would have to wait until a minute of music is unfolded
  asked: new Map(),
  n: 0,
  // the thread, made when the first sound comes
  up(i) {
    if (this.w[i]) return this.w[i];
    this.url = this.url || URL.createObjectURL(new Blob([`(function ${this.thread})(${this.loudest})`], { type: 'text/javascript' }));
    this.code = this.code || Uint8Array.from(atob(OPUS_CODE), c => c.charCodeAt(0));
    const w = (this.w[i] = new Worker(this.url));
    w.onmessage = e => {
      Perf.mark('sound opened');
      const q = this.asked.get(e.data.id);
      this.asked.delete(e.data.id);
      if (q) e.data.ears ? q.ok(e.data) : q.no(new Error(e.data.why));
      Perf.end();
    };
    w.onerror = e => {
      for (const [id, q] of this.asked) if (q.i === i) q.no(new Error(e.message || 'the sound thread has stopped')), this.asked.delete(id);
      this.w[i] = null;
    };
    w.postMessage({ code: this.code });
    return w;
  },
  // → { ears: [Float32Array…], one for each ear, top: when it is loudest, in seconds }. rate: 48000, 32000, 24000 or 16000
  // deep: so strong are the overtones that it gets of its lows (Snd.fetch). echo: it is how a place answers. That much of it is kept, in seconds, for one ear,
  // and e says how strong it is
  open(u, rate, { deep = 0, echo = 0 } = {}) {
    return new Promise((ok, no) => {
      const id = ++this.n,
        b = u.slice(),
        i = u.length > 60000 ? 1 : 0;
      this.asked.set(id, { ok, no, i });
      this.up(1 - i); // (both at once, behind the loading page)
      this.up(i).postMessage({ id, b, rate, deep, echo }, [b.buffer]);
    });
  },
  // which of the four a sound is unfolded at. want: 0, or what is enough for it
  rate: want => [16000, 24000, 32000].find(r => want && want <= r) || 48000,
  // when x is loudest, in seconds from its sample i0. Found by listening to it: thirty milliseconds at a time, and more to what is high than to what is low, as an ear does
  loudest: function (x, i0, rate) {
    const w = Math.round(rate * 0.01),
      n = Math.floor((x.length - i0) / w);
    let a = 0,
      b = 0,
      most = 0,
      was = 0,
      top = 0;
    for (let k = 0; k < n; k++) {
      let c = 0;
      for (let i = i0 + k * w, e = i + w; i < e; i++) {
        const d = x[i] - 0.8 * was;
        was = x[i];
        c += d * d;
      }
      if (a + b + c > most) (most = a + b + c), (top = Math.max(0, k - 0.5) * 0.01);
      a = b;
      b = c;
    }
    return top;
  },
  // what runs in the thread: nothing of the game is there
  thread(loudest) {
    let ready;
    // 48 to 32 kHz: two samples for every three, through a low-pass of forty-eight taps at 15 kHz
    const N = 48,
      taps = [0, 1].map(k => {
        const T = new Float32Array(N);
        let s = 0;
        for (let i = 0; i < N; i++) {
          const x = i - (N / 2 - 1) - k * 0.5,
            w = 0.42 + 0.5 * Math.cos((Math.PI * x) / (N / 2)) + 0.08 * Math.cos((2 * Math.PI * x) / (N / 2));
          s += T[i] = (Math.abs(x) < 1e-9 ? 0.625 : Math.sin(Math.PI * 0.625 * x) / (Math.PI * x)) * Math.max(0, w);
        }
        return T.map(v => v / s);
      }),
      thin = (x, n) => {
        const o = new Float32Array(n),
          m = x.length;
        for (let i = 0; i < n; i++) {
          const at = i + (i >> 1),
            T = taps[i & 1],
            a = at - (N / 2 - 1);
          let s = 0;
          if (a >= 0 && a + N <= m) for (let k = 0; k < N; k++) s += x[a + k] * T[k];
          else for (let k = 0; k < N; k++) s += (a + k >= 0 && a + k < m ? x[a + k] : 0) * T[k];
          o[i] = s;
        }
        return o;
      },
      unfold = (X, b, rate) => {
        const ears = b[1],
          n48 = b[2] | (b[3] << 8) | (b[4] << 16) | (b[5] << 24),
          own = rate === 32000 ? 48000 : rate,
          k = 48000 / own,
          n = Math.round(n48 / k),
          out = Array.from({ length: ears }, () => new Float32Array(n)),
          into = X.into(),
          from = X.from() >> 2;
        let skip = (b[6] | (b[7] << 8)) / k,
          at = 0;
        const r = X.open(own, ears);
        if (r) throw Error('Opus will not begin: ' + r);
        for (let i = 8; i < b.length && at < n; ) {
          let l = b[i++];
          if (l > 251) l += 4 * b[i++];
          new Uint8Array(X.memory.buffer, into, l).set(b.subarray(i, i + l));
          i += l;
          const got = X.next(l);
          if (got < 0) throw Error('a damaged sound: ' + got);
          const F = new Float32Array(X.memory.buffer),
            a = Math.min(skip, got),
            e = Math.min(got, a + n - at);
          skip -= a;
          for (let q = 0; q < ears; q++) for (let j = a, o = at; j < e; j++, o++) out[q][o] = F[from + j * ears + q];
          at += e - a;
        }
        return rate === 32000 ? out.map(x => thin(x, Math.floor((n * 2) / 3))) : out;
      },
      // A phone's own speaker gives next to nothing below 400 Hz, and a slam that lives down there is no louder on it than a step. So what is deep (SMALL,
      // in score.js) gets overtones, k times as strong as the lows are once they have been driven against a soft wall, and only where the speaker can play them.
      // What is played is one sound as before. tools/sound/small.mjs says who needs it
      overtones = (x, k, rate) => {
        const y = x.slice(),
          n = y.length,
          // the filters of a browser: the sharpness is in dB
          pass = (low, hz, q) => {
            const w = (2 * Math.PI * Math.min(hz, rate / 2)) / rate,
              c = Math.cos(w),
              al = Math.sin(w) / (2 * Math.pow(10, q / 20)),
              a0 = 1 + al,
              b0 = (low ? 1 - c : 1 + c) / 2 / a0,
              b1 = low ? 2 * b0 : -2 * b0,
              a1 = (-2 * c) / a0,
              a2 = (1 - al) / a0;
            let x1 = 0,
              x2 = 0,
              y1 = 0,
              y2 = 0;
            for (let i = 0; i < n; i++) {
              const v = y[i],
                o = b0 * v + b1 * x1 + b0 * x2 - a1 * y1 - a2 * y2;
              x2 = x1;
              x1 = v;
              y2 = y1;
              y[i] = y1 = o;
            }
          };
        pass(true, 260, -5.3);
        pass(true, 260, 2.3);
        // a little lopsided, so that even overtones come as well as odd ones
        for (let i = 0; i < n; i++) {
          const v = Math.tanh(3 * Math.max(-1, Math.min(1, y[i])));
          y[i] = v + 0.35 * Math.abs(v);
        }
        pass(false, 380, -5.3);
        pass(false, 380, 2.3);
        pass(true, 1500, -3);
        for (let i = 0; i < n; i++) x[i] += k * y[i];
      },
      // for one ear, no longer than that, let down gently, and how strong it is as a whole
      answer = (ears, secs, rate) => {
        const all = ears[0].length,
          n = Math.min(all, Math.round(secs * rate));
        let e = 0;
        if (secs < 9) for (const x of ears.splice(1)) for (let i = 0; i < all; i++) ears[0][i] += x[i];
        ears.forEach((x, k) => {
          for (let i = 0; i < all; i++) e += x[i] * x[i];
          if (n === all) return;
          const from = Math.floor(n * 0.6) / n,
            w = 1.5708 / (1 - from);
          for (let i = Math.floor(n * 0.6); i < n; i++) x[i] *= Math.cos((i / n - from) * w);
          ears[k] = x.slice(0, n);
        });
        return e / ears.length;
      };
    self.onmessage = async e => {
      const { code, id, b, rate, deep, echo } = e.data;
      if (code) {
        const none = new Proxy({}, { get: () => () => 0 });
        ready = WebAssembly.instantiate(code, { env: none, wasi_snapshot_preview1: none }).then(r => {
          const X = r.instance.exports;
          if (X._initialize) X._initialize();
          return X;
        });
        ready.catch(() => {});
        return;
      }
      try {
        const ears = unfold(await ready, b, rate);
        if (deep) for (const x of ears) overtones(x, deep, rate);
        const e = echo ? answer(ears, echo, rate) : 0,
          top = echo || ears[0].length > 20 * rate ? undefined : loudest(ears[0], 0, rate);
        self.postMessage({ id, ears, top, e }, ears.map(x => x.buffer));
      } catch (err) {
        self.postMessage({ id, why: String(err && err.message) });
      }
    };
  },
};

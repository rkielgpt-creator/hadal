// ───────────────────────── sounds as they travel: Opus, unfolded by ourselves ─────────────────────────
// Half as many bytes as the MP3s they were, and the same samples on every device: browsers disagree about which boxes Opus may come in, and Safari on a phone about most of them.
// So nobody is asked. libopus itself comes along as WebAssembly (opus_code.js, 154 KB) and works in a thread of its own; what it hands back is as long as the sound was made,
// to the sample, which a loop needs.
// A take, as tools/opus/press.py writes it: 'O', the number of ears, how many samples each has at 48 kHz (four bytes, low one first), how many the coder put before them (two),
// then its packets, each with its length before it (one byte up to 251, else two, as Opus itself does it).
const Opus = {
  is: u => u.length > 8 && u[0] === 0x4f && (u[1] === 1 || u[1] === 2),
  w: null,
  asked: new Map(),
  n: 0,
  // the thread, made when the first sound comes
  up() {
    if (this.w) return this.w;
    const url = URL.createObjectURL(new Blob([`(function ${this.thread})()`], { type: 'text/javascript' })),
      w = (this.w = new Worker(url)),
      code = Uint8Array.from(atob(OPUS_CODE), c => c.charCodeAt(0));
    w.onmessage = e => {
      const q = this.asked.get(e.data.id);
      this.asked.delete(e.data.id);
      if (q) e.data.ears ? q.ok(e.data.ears) : q.no(new Error(e.data.why));
    };
    w.onerror = e => {
      for (const q of this.asked.values()) q.no(new Error(e.message || 'the sound thread has stopped'));
      this.asked.clear();
      this.w = null;
    };
    w.postMessage({ code }, [code.buffer]);
    return w;
  },
  // → [Float32Array…], one for each ear. rate: 48000, 32000, 24000 or 16000
  open(u, rate) {
    return new Promise((ok, no) => {
      const id = ++this.n,
        b = u.slice();
      this.asked.set(id, { ok, no });
      this.up().postMessage({ id, b, rate }, [b.buffer]);
    });
  },
  // which of the four a sound is unfolded at. want: 0, or what is enough for it
  rate: want => [16000, 24000, 32000].find(r => want && want <= r) || 48000,
  // what runs in the thread: nothing of the game is there
  thread() {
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
      };
    self.onmessage = async e => {
      const { code, id, b, rate } = e.data;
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
        self.postMessage({ id, ears }, ears.map(x => x.buffer));
      } catch (err) {
        self.postMessage({ id, why: String(err && err.message) });
      }
    };
  },
};

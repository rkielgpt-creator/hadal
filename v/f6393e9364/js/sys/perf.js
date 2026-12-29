







const Perf = {

  off: {
    many: false,
    wounds: false,
    pieces: false,
    blood: false,
    shadows: false,
    mirror: false,
    cloth: false,
    sound: false,
    page: false,
    minds: false,
    poses: false,
    history: false,
    last: false,
    haze: false,
    sprites: false,
    fish: false,
    growth: false,
    land: false,
    split: false,
    eyes: false,
    lights: false,
    scale: false,
    last1: false,
    glow1: false,
    touch1: false,
    governor: false,
    weigh: false,
  },
  on: false,
  every: 0,
  k: 0,
  ids: new Map(),
  names: [],
  ms: new Float64Array(128),
  was: new Float64Array(128),
  sum: new Float64Array(128),
  most: new Float64Array(128),
  n: 0,
  st: new Int16Array(24),
  d: 0,
  t: 0,
  torn: 0,
  id(name) {
    const i = this.names.length < 127 ? this.names.push(name) - 1 : 127;
    this.ids.set(name, i);
    return i;
  },
  mark(name) {
    if (!this.on) return;
    const t = performance.now(),
      d = this.d;
    if (d > 0) this.ms[this.st[d > 24 ? 23 : d - 1]] += t - this.t;
    if (d < 24) {
      const i = this.ids.get(name);
      this.st[d] = i === undefined ? this.id(name) : i;
    }
    this.d = d + 1;
    this.t = t;
  },
  end() {
    if (!this.on || !this.d) return;
    const t = performance.now(),
      d = --this.d;
    this.ms[this.st[d > 23 ? 23 : d]] += t - this.t;
    this.t = t;
  },

  turn() {
    if (this.on) {
      if (this.d) this.torn++, (this.d = 0);
      const m = this.ms,
        w = this.was,
        s = this.sum,
        x = this.most;
      for (let i = this.names.length - 1; i >= 0; i--) {
        const v = m[i];
        w[i] = v;
        s[i] += v;
        if (v > x[i]) x[i] = v;
        m[i] = 0;
      }
      this.n++;
    }
    if (this.every) this.on = ++this.k % this.every === 0;
  },

  listen(n = 1) {
    this.every = n | 0;
    this.on = false;
    this.d = this.n = 0;
    this.ms.fill(0);
    this.sum.fill(0);
    this.most.fill(0);
  },

  take() {
    const n = this.n,
      out = [];
    for (let i = 0; i < this.names.length; i++) if (this.sum[i] > 0) out.push([this.names[i], this.sum[i] / (n || 1), this.most[i]]);
    out.sort((a, b) => b[1] - a[1]);
    out.n = n;
    this.n = 0;
    this.sum.fill(0);
    this.most.fill(0);
    return out;
  },

  brief(k = 5, T = this.take()) {
    return T.slice(0, k)
      .map(p => `${p[0]} ${p[1].toFixed(1)}`)
      .join(' ');
  },

  only(list) {
    const L = String(list || '').split(/[,+ ]+/);
    for (const k in this.off) this.off[k] = L.includes(k);
  },

  line(skip = 2) {
    const out = [];
    for (const l of String(new Error().stack).split('\n').slice(skip)) {
      const m = /([\w.]+)\.js:(\d+)/.exec(l);
      if (!m || /^(perf|probe|probe_bench|work|many)$/.test(m[1])) continue;
      out.push(m[1] + ':' + m[2]);
      if (out.length > 1) break;
    }
    return out.join(' < ');
  },

  emit(l, data) {
    for (let i = 0; i < l.length; i++) {
      const x = l[i];
      this.mark(x.name || (x.name = (/\b(?!Math\b|Perf\b)([A-Z]\w+)\./.exec(String(x.fn)) || ['', 'frame' + i])[1].toLowerCase()));
      try {
        x.fn(data);
      } catch (e) {
        console.error('[frame]', e.stack || e);
        if (window.STRICT) throw e;
      }
      this.end();
    }
    return data;
  },
};
{
  const q = /[?&]off=([\w,+]+)/.exec(location.search);
  if (q) Perf.only(q[1]);
  if (/[?&]perf\b/.test(location.search)) Perf.listen(1);
}






const Work = {
  q: [],
  ms: 6,
  share: 8,
  waiting: 0,
  turned: -1e9,

  add(gen, order = 1) {
    return new Promise((ok, no) => {
      this.put({ g: typeof gen === 'function' ? gen() : gen, ok, no, order, v: undefined, err: false, who: Perf.on ? 'work ' + Perf.line(3) : '' });
    });
  },
  put(j) {
    let i = this.q.length;
    while (i > 0 && this.q[i - 1].order > j.order) i--;
    this.q.splice(i, 0, j);
    this.wake();
  },

  piece() {
    const j = this.q[0];
    if (!j) return false;
    let r;
    Perf.mark(j.who || 'work');
    const t0 = performance.now();
    try {
      r = j.err ? j.g.throw(j.v) : j.g.next(j.v);
    } catch (e) {
      this.q.splice(this.q.indexOf(j), 1);
      j.no(e);
      Perf.end();
      return true;
    }
    j.v = undefined;
    j.err = false;
    j.took = max((j.took || 0) * 0.7, performance.now() - t0);
    if (r.done) {
      this.q.splice(this.q.indexOf(j), 1);
      j.ok(r.value);
    } else if (r.value && typeof r.value.then === 'function') {
      this.q.splice(this.q.indexOf(j), 1);
      this.waiting++;
      const back = err => v => {
        this.waiting--;
        j.v = v;
        j.err = err;
        this.put(j);
      };
      r.value.then(back(false), back(true));
    } else j.v = r.value;
    Perf.end();
    this.rest = r.value === 'rest';
    return true;
  },
  run(ms) {
    const end = performance.now() + ms;
    while (this.piece() && !this.rest && performance.now() < end);
    this.rest = false;
  },

  turn(t0) {
    const now = performance.now();
    this.turned = now;
    if (!this.q.length) return void (this.idle = 0);
    if (this.ms > 16) return this.run(this.ms);
    const end = now + (t0 === undefined ? this.ms : min(this.ms, this.share - (now - t0)));
    let t = now;

    while (this.q.length && (t + min(4, this.q[0].took || 0.5) * 0.8 < end || (t === now && ++this.idle > 5))) {
      this.idle = 0;
      this.piece();
      t = performance.now();
    }
  },
  wake() {
    if (this.on || !this.q.length) return;
    this.on = true;
    if (this.q.length === 1 && !this.waiting) this.last = 0;
    let done = false;
    const go = () => {
      if (done) return;
      done = true;
      this.on = false;

      const now = performance.now(),
        gap = this.last ? min(400, now - this.last) : 0;
      this.last = now;
      if (this.ms > 16 || now - this.turned > 90) this.run(max(this.ms, gap * 0.1));
      this.wake();
    };

    if (this.ms > 16) setTimeout(go, 0);
    else {
      requestAnimationFrame(go);
      setTimeout(go, 120);
    }
  },
};


const Purse = {
  t0: 0,
  draw: 2,
  open(t) {
    this.t0 = t;
  },
  left() {
    const now = performance.now();
    if (now - this.t0 > 80) this.t0 = now;
    return Work.share - this.draw - (now - this.t0);
  },
};


const Soon = {
  q: [],
  add(f) {
    this.q.push(f);
  },
  step() {
    const t = performance.now();
    for (let n = 0; this.q.length && (n === 0 || (Purse.left() > 0.6 && performance.now() - t < 0.7) || this.q.length > 40); n++) {
      const f = this.q.shift();
      try {
        f();
      } catch (e) {
        console.error('[soon]', e.stack || e);
      }
    }
  },
};

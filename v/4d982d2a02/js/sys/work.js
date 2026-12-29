// ───────────────────────── heavy work in small pieces, so the picture never has to wait ─────────────────────────
// Work.add(function* () { … yield; … }) runs the pieces between frames and resolves with what the function returns.
// All callers share one allowance per frame (Work.ms), so two systems loading at once do not add up to a stutter.
// `yield` on a promise waits for it without holding anybody up:  const file = yield fetch(…);
const Work = {
  q: [],
  ms: 6,
  waiting: 0,
  // order: 0 wanted now, 1 when there is time
  add(gen, order = 1) {
    return new Promise((ok, no) => {
      this.put({ g: typeof gen === 'function' ? gen() : gen, ok, no, order, v: undefined, err: false });
    });
  },
  put(j) {
    let i = this.q.length;
    while (i > 0 && this.q[i - 1].order > j.order) i--;
    this.q.splice(i, 0, j);
    this.wake();
  },
  // one piece of the first job; false when there is nothing to do
  piece() {
    const j = this.q[0];
    if (!j) return false;
    let r;
    try {
      r = j.err ? j.g.throw(j.v) : j.g.next(j.v);
    } catch (e) {
      this.q.splice(this.q.indexOf(j), 1);
      j.no(e);
      return true;
    }
    j.v = undefined;
    j.err = false;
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
    }
    return true;
  },
  run(ms) {
    const end = performance.now() + ms;
    while (this.piece() && performance.now() < end);
  },
  wake() {
    if (this.on || !this.q.length) return;
    this.on = true;
    if (this.q.length === 1 && !this.waiting) this.last = 0; // a fresh start: the time since last time says nothing
    let done = false;
    const go = () => {
      if (done) return;
      done = true;
      this.on = false;
      // where frames are slow anyway a tenth more goes unnoticed, and things arrive in reasonable time
      const now = performance.now(),
        gap = this.last ? min(400, now - this.last) : 0;
      this.last = now;
      this.run(max(this.ms, gap * 0.1));
      this.wake();
    };
    // behind a loading screen (ms raised) there is no picture to protect; a page in the background gets no animation frames
    if (this.ms > 16) setTimeout(go, 0);
    else {
      requestAnimationFrame(go);
      setTimeout(go, 120);
    }
  },
};

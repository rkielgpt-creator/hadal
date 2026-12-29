// ───────────────────────── heavy work in small pieces, so the picture never has to wait ─────────────────────────
// Work.add(function* () { … yield; … }) runs the pieces between frames and resolves with what the function returns.
// All callers share one allowance per frame (Work.ms), so two systems loading at once do not add up to a stutter. While pictures are being made the pieces
// come at the end of each (App.frame), in what the picture itself has left over of its share: a heavy one gets next to nothing on top.
// `yield` on a promise waits for it without holding anybody up:  const file = yield fetch(…);
const Work = {
  q: [],
  ms: 6,
  share: 8, // what a picture may take of script, all in all, in ms (App.pace: more where there are only thirty of them)
  waiting: 0,
  turned: -1e9,
  // order: 0 wanted now, 1 when there is time
  add(gen, order = 1) {
    return new Promise((ok, no) => {
      this.put({ g: typeof gen === 'function' ? gen() : gen, ok, no, order, v: undefined, err: false, who: Perf.on ? 'work ' + Perf.line(3) : '' }); // (who: for Perf, the line that asked)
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
    j.took = max((j.took || 0) * 0.7, performance.now() - t0); // how long its pieces are, by the last few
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
    } else j.v = r.value; // what need not be waited for comes straight back, as it would from a promise
    Perf.end();
    this.rest = r.value === 'rest'; // it waits for something that only another picture brings: no use asking it again in this one
    return true;
  },
  run(ms) {
    const end = performance.now() + ms;
    while (this.piece() && !this.rest && performance.now() < end);
    this.rest = false;
  },
  // at the end of a picture that was begun at t0, or (nothing given) on a turn of the screen that has none
  turn(t0) {
    const now = performance.now();
    this.turned = now;
    if (!this.q.length) return void (this.idle = 0);
    if (this.ms > 16) return this.run(this.ms);
    const end = now + (t0 === undefined ? this.ms : min(this.ms, this.share - (now - t0)));
    let t = now;
    // a job whose pieces are longer than what is left waits for a lighter picture, but not for ever
    while (this.q.length && (t + min(4, this.q[0].took || 0.5) * 0.8 < end || (t === now && ++this.idle > 5))) {
      this.idle = 0;
      this.piece();
      t = performance.now();
    }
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
      if (this.ms > 16 || now - this.turned > 90) this.run(max(this.ms, gap * 0.1)); // (no pictures are being made)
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
// What a picture still has of its share of script (Work.share), with what the drawing will take already set aside. Whatever can wait a picture or two asks before
// it begins:  do …; while (Purse.left() > 1)
const Purse = {
  t0: 0,
  draw: 2, // how long the rest of a picture takes once everything has moved, by the last few (App.frame)
  open(t) {
    this.t0 = t;
  },
  left() {
    const now = performance.now();
    if (now - this.t0 > 80) this.t0 = now; // nobody keeps the time: a test, or a step by itself
    return Work.share - this.draw - (now - this.t0);
  },
};
// The small consequences of a blow, which come a picture or two later when the moment itself has enough to do: Soon.add(() => …). In the order they were asked for, and
// at least one a picture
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

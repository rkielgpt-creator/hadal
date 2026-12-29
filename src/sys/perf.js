// ───────────────────────── what each part costs, and the switches that leave a part out ─────────────────────────
// The first script of all (src/order.json, "lead"), so that every other one may use it anywhere.
//   if (Perf.off.wounds) return;                 a part left out while its switch is true. Only tests set these: the fight test of sys/probe.js,
//                                                tests/fight_bench.mjs, and ?off=wounds,blood in the address. Read it where it is used, never keep it
//   Perf.mark('minds'); … Perf.end();            the time between goes to 'minds'. Marks may lie inside one another: a part is charged with its own time
//                                                only, so that all parts add up to the picture. Costs one test of a flag while nobody listens
// Who listens: Perf.listen(1) (every picture) or Perf.listen(n) (every nth: the Diary). Perf.was is the last picture by part (Perf.names says which),
// Perf.take() the average and the longest since it was last asked. docs/PERF.md, "Parts".
const Perf = {
  // a line for every part that can be left out. A seat that makes a switch adds its name here, and says in a few words what is then missing
  off: {
    many: false, // draws are gathered and go out many in one call (core/many.js; read once, at the start)
    wounds: false, // no new wounds, and bodies drawn without them
    pieces: false, // nothing is cut off, falls or lies about
    blood: false, // none in the air, none on the floor
    shadows: false, // moving things throw none
    mirror: false, // no picture in the water
    cloth: false, // hangs stiff
    sound: false, // nothing new is played, nothing is mixed
    page: false, // nothing above the picture: no bars, no texts, no changes of the page
    minds: false, // creatures decide nothing new
    poses: false, // creatures keep the pose they have
    history: false, // no adding up of pictures: what was drawn is what is shown
    last: false, // no glow, no grade, no sharpening
    haze: false, // no light in the water
    sprites: false, // no sparks, dust, bubbles
    fish: false,
    growth: false, // nothing grows on the ground
    land: false, // the ground and what stands on it is not drawn
    split: false, // land that becomes: what the front has passed is drawn like the rest of it that is still to come
    eyes: false, // in a fight the far land is as fine as ever
    lights: false, // no lamps of their own
    scale: false, // the drawn picture keeps all its points, whatever the governor asks for (R.scale)
    last1: false, // the last step in two passes as it was: graded into a picture of its own, sharpened from there onto the screen
    glow1: false, // the glow in two passes as it was: the quarter picture, then what is gathered from its mips, of the same picture
    touch1: false, // the shade near bodies in a pass of its own, as it was, and not as a third output of the light in the water
    governor: false, // nothing gives way, nothing is tried, nothing is weighed: every point at every turn (sys/governor.js)
    weigh: false, // the card is not weighed: no pictures on end behind a page, none more while he stands (Governor.resting, weighs)
  },
  on: false, // is this picture being timed?
  every: 0, // …every nth is (0: none)
  k: 0,
  ids: new Map(),
  names: [],
  ms: new Float64Array(128), // this picture so far, by part
  was: new Float64Array(128), // the last whole one
  sum: new Float64Array(128),
  most: new Float64Array(128),
  n: 0, // pictures in sum
  st: new Int16Array(24), // which parts are open, innermost last
  d: 0,
  t: 0,
  torn: 0, // pictures that ended with a part still open: a mark without its end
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
  // a picture begins (App.frame): the one before is closed and kept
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
  // n: every nth picture is timed from the next one on (1: all, 0: none)
  listen(n = 1) {
    this.every = n | 0;
    this.on = false;
    this.d = this.n = 0;
    this.ms.fill(0);
    this.sum.fill(0);
    this.most.fill(0);
  },
  // since the last asking: [[part, ms a picture, the longest], …], dearest first, and how many pictures that was (.n)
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
  // the same in a few words: "draw 2.1 minds 0.8 cloth 0.4"
  brief(k = 5, T = this.take()) {
    return T.slice(0, k)
      .map(p => `${p[0]} ${p[1].toFixed(1)}`)
      .join(' ');
  },
  // 'wounds,blood' → only those are left out; '' → everything is on again
  only(list) {
    const L = String(list || '').split(/[,+ ]+/);
    for (const k in this.off) this.off[k] = L.includes(k);
  },
  // which line of the game this was called from, 'stream.js:412 < realm.js:88' (only ever asked while somebody listens: it is slow)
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
  // the listeners of a round of the Bus, each under its own name (core/registry.js)
  emit(l, data) {
    for (let i = 0; i < l.length; i++) {
      const x = l[i];
      this.mark(x.name || (x.name = (/\b(?!Math\b|Perf\b)([A-Z]\w+)\./.exec(String(x.fn)) || ['', 'frame' + i])[1].toLowerCase())); // (frame7: the seventh listener, which names nobody: String(Bus.L.frame[7].fn))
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











const LEVEL = ['Low', 'Medium', 'High'];
const Governor = {
  at: 0,
  now: { eco: 0, skip: 0, px: 1 },
  list: [{ eco: 0, skip: 0, px: 1 }],
  key: '',
  strong: false,
  sure: false,
  more: 1,
  why: '',
  whyT: 0,
  clock: () => performance.now(),


  plan() {
    const hz = App.hz || 60,
      base = App.per(App.fps),
      auto = App.qmode === 'auto',
      hold = Opt.get('hold'),
      least = App.want === 1 ? 28 : App.want === 0 ? 55 : 1e9,
      L = [{ eco: 0, skip: 0, px: 1 }],
      turns = [],

      far = this.fight && hold !== 2 && this.phone(),
      small = !auto || (App.q > 1 && this.strong) ? [] : App.q ? (far ? this.FAR : hold === 2 ? [0.82] : [0.9, 0.82]) : [0.8, 0.62, 0.5],
      add = o => L.push({ ...L[L.length - 1], ...o }),
      px = L => L.forEach(px => add({ px }));
    for (let k = 1; hz / (base + k) > least; k++) turns.push({ skip: k, px: 1 });

    if (auto && App.q === 1 && this.more > 1) {
      L[0].px = this.more;
      if (this.more > 1.3) add({ px: (1 + this.more) / 2 });
      add({ px: 1 });
    }
    if (small.length) add({ eco: 1 });
    if (hold !== 2 || !turns.length) px(small);
    if (hold === 1 && App.q && small.length && !far) px([0.74, 0.66]);
    turns.forEach(add);
    if (turns.length) px(far ? small.slice(0, 2) : small);
    return L;
  },

  refit(to) {
    const k = [round((App.hz || 60) / 5), App.q, App.qmode, App.want, Opt.get('hold'), this.strong, this.fight].join();
    if (k === this.key) return;
    this.key = k;
    this.list = this.plan();
    const w = to || this.now;
    let i = this.list.findIndex(s => s.skip === w.skip && s.px === w.px && s.eco === w.eco);
    if (i < 0) for (i = 0; i + 1 < this.list.length && this.list[i + 1].skip <= w.skip && this.list[i + 1].px >= w.px && this.list[i + 1].eco <= w.eco; ) i++;
    this.lay(max(i, this.top()));
  },


  hotT: -1e9,
  slowed() {
    if (G.mode === 'play') this.hotT = this.clock();
  },
  top() {
    return this.clock() - this.hotT > 6e5 ? 0 : max(0, this.list.findIndex(s => s.eco && s.px < 1 && !s.skip));
  },
  lay(i) {
    const s = (this.now = this.list[(this.at = clamp(i, 0, this.list.length - 1))]);
    App.lv = this.at;


    R.lodK = LODK[App.q] * (s.eco ? 0.9 : 1) * (App.q === 0 && s.px < 0.8 ? 0.45 + 0.55 * s.px : 1);
    R.half = !!s.eco || App.q === 0;
    this.fresh(this.size(s.px) ? 1.2 : 0.6);
  },



  free: () => !!R.scale,
  size(px) {
    const top = this.free() ? max(1, this.list[0].px) : px,
      anew = R.scaleMul !== top;
    R.scaleMul = top;
    R.outMul = R.Q && R.Q.up ? max(1, top) * R.Q.up[1] : 1;
    if (anew) App.resize(true);
    if (R.scale) R.scale(px / top);
    return anew;
  },







  ROOM: 0.67,
  F: 1.5,
  known: null,
  blind: false,
  lies: 0,

  duty(s, k = 1) {
    const w = this.known;
    return w && !this.blind && this.clock() - w.t < 6e5 ? (w.ms * k * this.cost(s)) / (this.period(s) * 1000) : 0;
  },

  fit(k = 1) {
    const L = this.list,
      least = (this.fight ? this.KEEN : 0.82) - 1e-6;
    let i = this.at;
    if ((this.known && this.known.most) || !this.phone()) return i;

    while (this.duty(L[i], k) > this.ROOM + (i === this.at ? 0.04 : 0) && i + 1 < L.length && L[i + 1].skip === L[i].skip && L[i + 1].px >= least) i++;
    return i;
  },
  weighed(ms, how, most) {
    const W = ms / this.cost(this.now),
      w = this.known;
    if (!(W > 0.5 && W < 300)) return;

    if (G.combat || this.fight) {
      if (w && !most && !w.most) (this.F = clamp(W / w.ms, 1, 2.5)), Diary.note(`weighed in a fight (${how}): ${W.toFixed(1)} ms, ${this.F.toFixed(2)} times a walk`);
      return;
    }

    this.known = { ms: w && !w.most && !most && this.clock() - w.t < 6e5 && abs(W - w.ms) < w.ms * 0.25 ? W * 0.6 + w.ms * 0.4 : W, t: this.clock(), how, most: !!most };
    this.due = false;
    Diary.note(`weighed (${how}): a whole picture takes the card ${most ? 'no more than ' : ''}${W.toFixed(1)} ms`);
  },


  restT: 0,
  restedT: -1e9,
  resting() {
    const t = this.clock();
    if (G.mode !== 'play' || G.cut || document.hidden || Probe.on || this.strong || this.blind || !this.free() || App.err || Perf.off.weigh || Perf.off.governor) return;

    if (!this.restT) (this.restT = t), (this.restK = t - this.restedT < 12e4 || (this.known && !this.known.most && t - this.known.t < 6e4) ? 9 : 0), (this.restMs = 1e9);
    if (this.restK > 7 || t - this.restT < 500) return;
    const one = this.one || (this.one = new Uint8Array(4));
    for (let i = 0; i < 4; i++) R.render(G.focus || G.player.pos), gl.flush();
    const sent = this.clock() - t;
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, one);
    const ms = (this.clock() - t) / 4;
    App.undrawn = 0;

    const was = this.restMs;
    if (this.restK++ && ms < was) (this.restMs = ms), (this.restMost = sent > ms * 4 * 0.6);
    if (ms > 45) this.restK = 9;
    else if (this.restK > 7 || (this.restK > 2 && ms > was * 0.96)) (this.restK = 9), (this.restedT = t), this.weighed(this.restMs, 'a page was open', this.restMost);
  },

  sw: null,
  swT: -1e9,
  swBad: 0,
  look: 0,
  extra() {
    return this.sw ? 1 : 0;
  },

  weighs(work) {
    const t = this.clock(),
      p = G.player,
      w = this.sw,
      c = G.cam || 0,
      look = (c.yaw || 0) + 7 * (c.pitch || 0),
      quiet = !this.fight && !G.combat && t - this.fightT > 8000 && p && !p.dead && p.state === 'move' && !(p.sp > 0.15) && Input.L.id == null && Input.R.id == null && abs(look - this.look) < 0.002;
    this.look = look;
    this.quiet = quiet;
    if (this.blind || Perf.off.weigh) return false;
    this.stillT = quiet ? this.stillT || t : 0;
    if (!w) {
      const due = !this.known || this.due || t - this.known.t > 3e5;
      if (quiet && due && t - this.stillT > 1200 && t - this.swT > (this.due ? 2e4 : 6e4) && !this.strong && this.free() && App.every === 1 && !this.now.skip) (this.sw = { n: 0, t, each: 0, work: 0 }), (this.swT = t);
      return !!this.sw;
    }
    App.rd.length = App.slack = 0;
    if (!quiet) return (this.sw = null), this.fresh(1), true;

    w.work += work;
    if (++w.n % 10) return true;
    const P = this.period(this.now) * 1000,
      each = (t - w.t) / 10,
      was = w.each,
      busy = (w.work / 10) * 1000;
    w.t = t;
    w.each = each;
    w.work = 0;

    if (busy > P * 0.6) return (this.sw = null), this.fresh(1), (this.swT = t + (++this.swBad > 2 ? 1e12 : 12e4)), true;
    if (w.n < 30 || (w.n < 70 && each < was * 0.96)) return true;
    const full = min(each, was) > P * 1.04;
    this.sw = null;
    this.fresh(1.5);
    this.weighed(full ? min(each, was) / 2 : P / 2, 'he stood still', !full);
    return true;
  },








  FAR: [0.9, 0.82, 0.72, 0.62, 0.55],
  KEEN: 0.72,


  phone: () => min(Stage.w, Stage.h) < 500,
  TAIL: 4000,
  fight: false,
  fightT: -1e9,
  mem: {},

  mood() {
    const t = this.clock(),
      play = G.mode === 'play';
    if (play && G.combat) this.fightT = t;
    const on = play && t - this.fightT < this.TAIL;
    if (on === this.fight) return;
    this.fight = on;
    this.key = '';
    if (on) {
      this.began = t;
      this.before = this.now;
      this.gave = this.great = false;
      this.lateN = this.picsN = this.badN = this.queued = 0;
      this.hurry = '';
      this.triedT = -1e9;
      this.nap = null;
      App.hush = 0;
      this.refit();
      return this.ahead();
    }
    this.learn(t);
    if (this.less) (this.more = max(1, min(this.more, this.less))), (this.gone = true), (this.less = 0), (this.before = null);
    this.refit(this.before);
    App.pace();
    this.held = 0;
    this.fresh(1.2);
    Diary.note(`the fight is over: step ${this.at} (px ${round(this.now.px * 100)}, 1/${App.every})`);
  },


  ahead() {
    if (this.mem.q !== undefined && this.mem.q !== App.q) this.mem = {};
    const m = this.mem,
      S = this.FAR,
      w = this.now;
    if (G.bossF) this.great = true;
    const px = (!this.great ? m.px : m.great || (m.px < 1 ? min(m.px, max(this.KEEN, S[min(S.length - 1, S.findIndex(x => x <= m.px + 1e-6) + 2)])) : 0)) || 9,
      i = w.skip || px > 1 ? -1 : this.list.findIndex((s, i) => i >= this.at && !s.skip && s.px <= px + 1e-6),

      j = w.skip ? -1 : this.fit(this.F * (this.great ? 1.2 : 1)),
      who = this.great ? 'a great foe' : 'foes about';
    if (max(i, j) > this.at) this.set(max(i, j), who + (i >= j ? ': what the last ' + (this.great ? 'one' : 'fights') + ' took, beforehand' : `: a fight takes the card ${(this.known.ms * this.F * (this.great ? 1.2 : 1)).toFixed(1)} ms, beforehand`));
    else Diary.note(who);
  },

  boss() {
    if (G.mode !== 'play') return;
    this.fightT = this.clock();
    if (!this.fight) return this.mood();
    if (!this.great) (this.great = true), this.ahead();
  },


  learn(t) {
    const m = this.mem,
      k = this.great ? 'great' : 'px',
      n = this.great ? 'cleanG' : 'clean',
      w = this.now,
      S = [...this.FAR, 1].sort((a, b) => a - b),
      long = t - this.began - this.TAIL > 8000;
    if (!this.list.some(s => s.px < 1) || App.q === 0) return;
    if (this.gave) {
      m[k] = w.skip ? S[0] : min(w.px, 1);
      if (this.great && m.px < m[k]) m[k] = m.px;
      m.edge = this.gave;
      m.edgeT = t;
      m[n] = 0;
    } else if (long && !w.skip && !this.badN && this.lateN < this.picsN * 0.015 && m[k] < 1) {
      const up = S.find(x => x > m[k] + 1e-6);
      m[n] = (m[n] || 0) + 1;
      if (m[n] >= (m[k] < this.KEEN - 1e-6 ? 2 : 6) && up && w.px <= m[k] + 1e-6 && !(up >= m.edge - 1e-6 && t - m.edgeT < 6e5)) (m[k] = up), (m[n] = 0);
    } else if (long) m[n] = 0;
    try {
      localStorage.setItem('hadal.fight', JSON.stringify({ v: this.version(), q: App.q, px: m.px, great: m.great, t: Date.now() }));
    } catch (e) {}
  },




  WAYS: {
    small: [[28, 0.4], [14, 0.7]],
    blink: [[10, 0], [16, 0.4], [12, 0.7]],
    breath: [[34, 0], [16, 0.5]],
  },
  ways: {},
  nap: null,
  napT: -1e9,
  naps: 0,
  askT: 0,
  wake() {
    const good = k => ((this.ways[k] || [0, 0])[1] + 0.6) / ((this.ways[k] || [0, 0])[0] + 1),
      L = Object.keys(this.WAYS).filter(k => k !== 'breath' || !G.combat),
      way = L.reduce((a, b) => (good(b) > good(a) ? b : a));
    this.napT = this.clock();
    this.nap = { way, k: -1, n: 0 };
    this.dream();
  },
  shrink(k) {
    this.size(this.now.px * k);
  },
  dream() {
    const o = this.nap;
    while (--o.n <= 0) {
      const s = this.WAYS[o.way][++o.k];
      if (!s) {
        this.nap = null;
        this.shrink(1);
        this.fresh(0.15);
        this.triedT = this.clock();
        this.askT = this.triedT + 4000;
        this.asks = o.way;
        return;
      }
      if (s[1]) (o.n = s[0] + 1), this.shrink(s[1]);
      else App.hush = s[0];
    }
  },

  woke(ok) {
    if (!this.asks) return;
    const w = (this.ways[this.asks] ||= [0, 0]);
    w[0]++;
    if (ok) w[1]++, (this.naps = 0);
    if (w[0] > 30) (w[0] >>= 1), (w[1] >>= 1);
    Diary.note(`woke the card (${this.asks}): ${ok ? 'it helped' : 'no'}`);
    this.asks = '';
    try {
      localStorage.setItem('hadal.wake', JSON.stringify(this.ways));
    } catch (e) {}
  },
  asks: '',
  set(i, why) {
    const e = App.every;
    this.nap = null;
    this.lay(i);
    App.pace();
    if (why) {
      this.why = why;
      this.whyT = this.clock();
      Diary.note(`step ${this.at} (px ${round(this.now.px * 100)}, 1/${App.every}): ${why}`);
    }
    this.held = 0;
    if (e !== App.every) this.fresh(0.8);
  },

  fresh(wait) {
    this.n = this.sec = this.late = this.mine = this.tight = this.drag = this.calm = 0;
    this.works.length = this.cards.length = 0;
    this.wait = max(this.wait || 0, wait || 0);
  },
  n: 0,
  sec: 0,
  late: 0,
  mine: 0,
  tight: 0,
  drag: 0,
  calm: 0,
  held: 0,
  works: [],
  cards: [],
  wait: 3,
  fails: 0,
  failT: -1e9,
  triedT: -1e9,
  warm: 0,
  period: s => max((App.per(App.fps) + s.skip) * (App.ri || 1 / 60), 1 / 60.5),

  watching: () => G.mode === 'play' && !G.cut && !Layer.top && !App.paused && !document.hidden && Work.ms <= 16 && !Probe.on,

  see(gap, work) {
    if (Perf.off.governor) return void (this.at && this.again());
    this.mood();
    this.restT = 0;
    if (!this.watching() || gap > 0.4) {
      this.sw = null;
      this.quiet = undefined;
      if (this.nap) (this.nap = null), this.shrink(1);
      else if (this.n) this.fresh(1.5);
      if (gap > 0.4) Diary.note(Layer.top || App.paused ? 'a page was open' : `nothing for ${gap.toFixed(1)} s`);
      this.asks = '';
      return;
    }
    if (this.nap) return this.dream();
    if (this.sw) return void this.weighs(work);
    if (this.wait > 0) return void (this.wait -= gap);
    if (this.weighs(work)) return;
    const P = this.period(this.now);
    this.n++;
    this.sec += gap;
    this.held += gap;
    this.works.push(work);
    if (gap > P * 1.5) work > P * 0.7 ? this.mine++ : this.late++;
    if (this.fight) this.picsN++, gap > P * 1.5 && work <= P * 0.7 && this.lateN++;
    if (this.hurry) {
      const why = this.hurry;
      this.hurry = '';
      if (this.n > 5) this.slow = max(this.slow || 1, this.sec / this.n / P);
      return this.down(why, false, 0);
    }
    if (this.sec >= 1) this.judge(P);
  },
  mid: a => a.slice().sort((x, y) => x - y)[a.length >> 1] || 0,

  card(of = 4000) {
    const t = this.clock(),
      l = this.cards.filter(c => t - c[0] < of);
    return l.length > 2 ? this.mid(l.map(c => c[1])) : 0;
  },
  judge(P) {
    const late = this.late / this.n,
      card = this.card(this.fight ? 1600 : 4000) || this.card(),
      work = this.mid(this.works),


      full = card ? (late > 0.12 && card > P * 880) || (late > 0.03 && card > P * 1020) : late > 0.3 && work < P * 0.5,

      drag = this.mine > this.n * 0.5 && work > P * 0.85,
      t = this.clock(),
      trying = t - this.triedT < 15e3;


    if (full && !this.fight && App.unsure(t)) return void (this.n = this.sec = this.late = this.mine = this.works.length = 0);
    this.tight = full ? this.tight + (late > 0.45 ? 1.5 : 1) : max(0, this.tight - 1);
    this.drag = drag ? this.drag + 1 : 0;
    if (full || late > 0.12) this.calm = 0;
    else this.calm += this.sec;
    this.slow = this.sec / this.n / P;
    if (this.fight && late > 0.12) this.badN++;
    this.heavy = full && this.slow > 1.06 ? (this.heavy || 0) + 1 : 0;
    this.n = this.sec = this.late = this.mine = 0;
    this.works.length = 0;
    if (t - this.failT > 6e5) this.fails = 0;
    if (!this.fight) this.roomy(card, late, P);
    if (this.asks && t > this.askT) this.woke(late < 0.1);
    if (this.tight >= (trying ? 1 : this.fight ? 2 : 3)) return this.down(!card ? 'the card came late' : this.x ? `the card took ${round(card)} ms` : `pictures were through the card after ${round(card)} ms`, trying, card);
    if (this.drag > 5) return this.slower(`script took ${round(work * 1000)} ms`);

    const i = this.fight || trying ? this.at : this.fit();
    if (i > this.at) return this.set(i, `a whole picture takes the card ${this.known.ms.toFixed(1)} ms: a third of the turn stays free`);
    if (!this.fight && this.at > this.top() && this.calm >= this.need(card, work)) this.up();
  },

  cost: s => (R.scale ? 0.45 + 0.55 * s.px : 0.36 + 0.64 * s.px) * (s.eco ? 0.94 : 1),
  down(why, trying, card) {
    this.tight = 0;
    const t = this.clock();
    if (this.asks) this.woke(false);
    if (this.at + 1 >= this.list.length) return void this.short();
    const L = this.list,
      w = this.now;
    let i = this.at + 1;

    if (!this.fight && L[i].skip !== w.skip) {
      if (t - this.napT < 7e3) this.naps = min(4, this.naps + 1);
      else if (t - this.napT > 18e4) this.naps = 0;
      if (card && t - this.napT > 2e4 * 2 ** this.naps) return this.wake();
    }

    if (L[i].skip !== w.skip && Opt.get('hold') !== 2 && this.heavy < (trying ? 1 : 3)) return;

    if (w.px > 1 && !(this.fight && this.free())) {
      this.more = L[i].px;
      this.gone = true;
      this.key = '';
      this.refit();
      return this.set(0, why);
    }
    if (w.px > 1) this.less = min(this.less || 9, L[i].px);
    if (trying) (this.fails = min(4, this.fails + 1)), (this.failT = this.clock());
    if (trying && this.said && ++this.lies > 1) (this.blind = true), Diary.note('what was weighed is not believed any more');


    const d = this.duty(w, this.fight ? this.F : 1);
    if (d && d < 0.85) this.fight ? (this.F = min(2.5, this.F * 1.15)) : ((this.known = null), (this.due = true));

    this.warm = !trying && this.held > 40 ? 20 : 0;
    if (this.x && !this.fight) {


      if (card) card = min(card, ...this.cards.slice(-6).map(c => c[1] * 1.06));
      if (card) while (i + 1 < L.length && L[i + 1].skip === w.skip && (card * this.cost(L[i])) / this.cost(w) > this.period(L[i]) * 940) i++;
    } else {


      const f = clamp(0.92 / max(1, this.slow || 1), 0.6, 0.95);
      if (this.fight) this.gave = this.gave || w.px;
      if (L[i].skip === w.skip) while (i + 1 < L.length && L[i + 1].skip === w.skip && (this.cost(L[i]) / this.cost(w) > f || (this.fight && L[i].px > this.KEEN + 1e-6))) i++;
      why += `, ${round((this.slow || 1) * 100) / 100} turns a picture`;
    }
    this.set(i, why);
  },

  slower(why) {
    this.drag = 0;
    const i = this.list.findIndex((s, i) => i > this.at && s.skip > this.now.skip);
    if (i > 0) this.set(i, why);
  },

  need(card, work) {
    const s = this.list[this.at - 1],
      w = this.now,
      P = this.period(s) * 1000;
    if (s.skip < w.skip && work * 1000 > P * 0.75) return 1e9;

    const d = this.duty(s);
    if (d) return d > (s.skip < w.skip ? 0.92 : this.ROOM) ? ((this.due = this.clock() - this.known.t > 6e4), 1e9) : max(this.warm, 4);

    const sure = card && (card * this.cost(s)) / this.cost(w) < P * 0.8;
    return max(this.warm, sure ? 4 : 8 * 3 ** this.fails);
  },
  up() {
    const skip = this.now.skip;
    this.said = !!this.duty(this.list[this.at - 1]);
    this.triedT = this.clock();
    this.warm = 0;
    this.set(this.at - 1, 'there is room again');
    if (this.now.skip < skip) this.wake();
  },

  arrive() {
    this.known = null;
    this.fails = this.warm = this.naps = 0;
    this.fresh(4);
  },
  again() {
    this.fails = this.warm = this.naps = 0;
    this.key = '';
    this.refit();
    this.set(0);
    this.why = '';
  },



  ours: () => App.qmode === 'auto' && window.FORCE_Q === undefined && !Probe.on,
  shorts: 0,
  shortT: -1e9,
  short() {
    const t = this.clock(),
      card = this.card();
    if (!this.ours() || App.q !== 1 || this.sure || !card || this.held < 20 || t - this.shortT < 6e4) return;
    this.shortT = t;
    if (++this.shorts !== 3) return;

    const n = min(4, (this.kept_.n || 0) + 1);
    this.keep({ q: 0, n, left: 2 ** (n - 1), how: `in play the card took ${round(card)} ms` });
  },

  room: 0,
  gone: false,
  roomy(card, late, P) {
    const free = card && !this.at && late < 0.05;
    if (free && App.q > 1 && card < 9) this.strong = true;
    if (!this.ours() || App.q > 1) return;
    this.room = free && card < P * (App.q ? 380 : 600) ? this.room + 1 : max(0, this.room - 2);
    if (App.q) {
      if (this.room < 20 || this.more >= 1.6 || this.gone) return;
      this.room = 0;
      this.more = min(1.6, this.more + 0.3);
      this.key = '';
      this.refit();
      return this.set(0, 'there is room for more');
    }
    if (this.room === 60) this.keep({ q: 1, n: this.kept_.n, how: `on Low the card took ${round(card)} ms` });
  },


  weigh(ms) {
    const fight = ms * 1.33;
    this.strong = fight < 10;

    this.more = clamp(floor(((8 / fight - 0.36) / 0.64) * 10) / 10, 1, 1.6);
    this.key = '';
    this.refit();
    if (App.q === 1 && this.more > 1) this.set(0);
    if (!this.ours() || App.q !== 1 || this.kept_.n) return;
    if (ms < 2.6 && min(Stage.w, Stage.h) >= 700 && this.keep({ q: 2, how: `the title took ${ms.toFixed(1)} ms` }) && !window.MANUAL) location.reload();
  },

  kept_: {},
  next: null,
  version: () => (typeof Update !== 'undefined' && Update.version) || '',
  kept() {
    let k = {};
    try {
      const w = JSON.parse(localStorage.getItem('hadal.wake') || '{}');
      for (const n in this.WAYS) if (Array.isArray(w[n]) && w[n][0] >= w[n][1]) this.ways[n] = [+w[n][0] || 0, +w[n][1] || 0];
      const f = JSON.parse(localStorage.getItem('hadal.fight') || '{}');
      if (f.v === this.version() && f.t > Date.now() - 6e8 && f.px > 0.5) this.mem = { q: f.q, px: f.px, great: f.great > 0.5 ? f.great : undefined };
      localStorage.removeItem('hadal.tier');
      k = JSON.parse(localStorage.getItem('hadal.card') || '{}');
      if (!(k.t > Date.now() - 6e8) || ![0, 1, 2].includes(k.q) || k.v !== this.version()) k = {};
      else if (k.q === 0) {
        if (k.left > 0) localStorage.setItem('hadal.card', JSON.stringify({ ...k, left: k.left - 1 }));
        else k = { n: k.n };
      }
    } catch (e) {
      k = {};
    }
    return (this.kept_ = k);
  },

  keep(k) {
    this.next = k;
    try {
      const s = JSON.stringify({ ...k, t: Date.now(), v: this.version() });
      localStorage.setItem('hadal.card', s);
      return localStorage.getItem('hadal.card') === s;
    } catch (e) {
      return false;
    }
  },

  k: 0,
  asked: [],
  x: undefined,
  begin() {
    if (this.x === undefined) this.x = gl.getExtension('EXT_disjoint_timer_query_webgl2') || null;
    const x = this.x,
      l = this.asked;
    if (x)
      while (l.length && gl.getQueryParameter(l[0], gl.QUERY_RESULT_AVAILABLE)) {
        const q = l.shift(),
          ms = gl.getQueryParameter(q, gl.QUERY_RESULT) / 1e6;
        gl.deleteQuery(q);
        if (!gl.getParameter(x.GPU_DISJOINT_EXT)) this.heard(ms);
      }
    if (this.sync && this.clock() - this.syncT > this.period(this.now) * 500) this.ask();
    if (++this.k % (this.late || this.tight ? 15 : 30) || !this.watching() || this.sw) return 0;
    if (!x) return 1;
    if (l.length > 3) return 0;
    const q = gl.createQuery();
    gl.beginQuery(x.TIME_ELAPSED_EXT, q);
    l.push(q);
    return 2;
  },
  end(how) {
    if (how === 2) return gl.endQuery(this.x.TIME_ELAPSED_EXT);
    if (how !== 1 || !gl.fenceSync || this.sync) return;
    this.sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    if (!this.sync) return;
    gl.flush();
    this.syncT = this.clock();
    this.syncK = this.k;
    this.syncN = 0;
    const P = this.period(this.now) * 1000;
    setTimeout(() => this.ask(), max(2, P * 0.36));
    if (this.late || this.tight) setTimeout(() => this.ask(), P * 0.86);
  },




  sync: null,
  syncT: 0,
  ask() {
    const s = this.sync;
    if (!s) return;
    const ms = this.clock() - this.syncT;
    if (ms < 1) return;
    if (ms < 150 && !document.hidden && gl.getSyncParameter(s, gl.SYNC_STATUS) !== gl.SIGNALED) return void (this.syncN = this.k - this.syncK);
    gl.deleteSync(s);
    this.sync = null;
    if (!document.hidden) this.heard(ms, this.syncN);
  },


  over: 0,
  handed() {
    if (!window.MessageChannel) return;
    if (!this.line) {
      this.line = new MessageChannel();
      this.line.port1.onmessage = () => {
        const ms = this.clock() - this.overT;
        if (ms < 200) this.over += (ms - this.over) * (this.over ? 0.3 : 1);
      };
    }
    this.overT = this.clock();
    this.line.port2.postMessage(0);
  },
  heard(ms, behind = 0) {
    if (!(ms > 0.3 && ms < 200)) return;

    if (this.x && this.cards.length > 7 && ms > this.period(this.now) * 4000) return void (this.x = null);
    this.last = ms;


    if (this.fight && !(this.wait > 0)) {
      this.queued = behind > 1 ? (this.queued || 0) + 1 : 0;
      if (this.queued > 1) (this.queued = 0), (this.hurry = `pictures wait ${round(ms)} ms for the card`);
    }
    this.cards.push([this.clock(), ms]);
    if (this.cards.length > 15) this.cards.shift();
  },

  tell(fps, work) {
    const s = this.now,
      ago = (this.clock() - this.whyT) / 1000,
      card = this.card() || this.last;
    return (
      `${fps} fps of ${round((App.hz || 60) / App.every)}, screen ${round(App.hz || 60)}\n` +
      `${LEVEL[App.q]} (${App.qmode === 'auto' ? App.how : 'as you set it'}), ${s.px !== 1 ? `picture ${round(s.px * 100)}%` : 'whole picture'}${this.at ? `, step ${this.at} of ${this.list.length - 1}` : ''}\n` +
      `script ${work.toFixed(1)} ms, ${this.over ? `handed over in ${this.over.toFixed(1)} ms, ` : ''}${this.x ? 'card' : 'through the card in'} ${card ? card.toFixed(1) + ' ms' : 'not known yet'}` +
      (this.known && !this.blind ? `\na whole picture takes the card ${this.known.most ? 'no more than ' : ''}${this.known.ms.toFixed(1)} ms (${this.known.how})` : '') +
      (this.fight ? '\nfoes about' + (this.great ? ', a great one' : '') : '') +
      (this.why ? `\n${ago < 100 ? round(ago) + ' s' : round(ago / 60) + ' min'} ago: ${this.why}` : '') +
      (this.next && this.next.q !== App.q ? `\nfrom the next start on ${LEVEL[this.next.q]}: ${this.next.how}` : '')
    );
  },
};
Bus.on('boss', e => e.phase === 'start' && Governor.boss());

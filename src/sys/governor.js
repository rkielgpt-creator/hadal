// ───────────────────────── what gives way when a device cannot keep up, and how it comes back ─────────────────────────
// A card that cannot follow first does without what nobody sees. Then the picture is drawn with a tenth fewer points, and with a tenth fewer again: adding up the pictures of the
// last moments (history) hides that. Only then does it get more time for each, an even 40 or 30 in a second, and all its points back with it. (Settings, Hold: with "Picture" the
// slower turn comes before the points, with "Smoothness" there are two steps more before it.) It goes at once to the first step that will do, by what the card says it takes.
// Only the card's own time brings that about: by its own clock where the browser has one, and else by how long after the last call of a picture its last point is there.
// What comes late because of script, or because something is loaded or swept up, changes no picture: that has to be mended where it is made.
// What was given up comes back as soon as the card has had room for some seconds, one step after the other.
const LEVEL = ['Low', 'Medium', 'High'];
const Governor = {
  at: 0, // which of the steps holds
  now: { eco: 0, skip: 0, px: 1 },
  list: [{ eco: 0, skip: 0, px: 1 }],
  key: '',
  strong: false, // the card has shown that it draws the richest level in a fraction of the time it has
  sure: false, // a device that is known to be strong enough for the middle level (App.detect)
  more: 1, // so many times the points of its level a phone draws whose card has power to spare (weigh, roomy)
  why: '', // why it last changed
  whyT: 0,
  clock: () => performance.now(),
  // ───── the steps, from the whole picture down. eco: without what nobody sees (the mirror for every third picture, what is far a little coarser);
  // skip: how many turns of the screen more are left out; px: of the points of its level
  plan() {
    const hz = App.hz || 60,
      base = App.per(App.fps),
      auto = App.qmode === 'auto',
      hold = Opt.get('hold'),
      least = App.want === 1 ? 28 : App.want === 0 ? 55 : 1e9,
      L = [{ eco: 0, skip: 0, px: 1 }],
      turns = [],
      // a level that somebody chose is kept, and so is the one of a strong card: if that comes late, it is not for want of a card
      small = !auto || (App.q > 1 && this.strong) ? [] : App.q ? (hold === 2 ? [0.82] : [0.9, 0.82]) : [0.8, 0.62, 0.5],
      add = o => L.push({ ...L[L.length - 1], ...o }),
      px = L => L.forEach(px => add({ px }));
    for (let k = 1; hz / (base + k) > least; k++) turns.push({ skip: k, px: 1 }); // with more time for each the whole picture fits again
    // what is drawn beyond the level goes first: down to the level itself nothing looks worse than it was made to
    if (auto && App.q === 1 && this.more > 1) {
      L[0].px = this.more;
      if (this.more > 1.3) add({ px: (1 + this.more) / 2 });
      add({ px: 1 });
    }
    if (small.length) add({ eco: 1 });
    if (hold !== 2 || !turns.length) px(small);
    if (hold === 1 && App.q && small.length) px([0.74, 0.66]);
    turns.forEach(add);
    if (turns.length) px(small);
    return L;
  },
  // the screen, the level or a setting is another: the same place on the new list, or the nearest above it
  refit() {
    const k = [round((App.hz || 60) / 5), App.q, App.qmode, App.want, Opt.get('hold'), this.strong].join();
    if (k === this.key) return;
    this.key = k;
    this.list = this.plan();
    const w = this.now;
    let i = this.list.findIndex(s => s.skip === w.skip && s.px === w.px && s.eco === w.eco);
    if (i < 0) for (i = 0; i + 1 < this.list.length && this.list[i + 1].skip <= w.skip && this.list[i + 1].px >= w.px && this.list[i + 1].eco <= w.eco; ) i++;
    this.lay(max(i, this.top()));
  },
  // A phone that has slowed its own screen down (its battery, or heat) gets that turn back sooner, and keeps it, if the card has a little less to do: for ten minutes the picture
  // does without what nobody sees and a tenth of its points
  hotT: -1e9,
  slowed() {
    if (G.mode === 'play') this.hotT = this.clock();
  },
  top() {
    return this.clock() - this.hotT > 6e5 ? 0 : max(0, this.list.findIndex(s => s.eco && s.px < 1 && !s.skip));
  },
  lay(i) {
    const s = (this.now = this.list[(this.at = clamp(i, 0, this.list.length - 1))]),
      px = R.scaleMul;
    App.lv = this.at;
    R.scaleMul = s.px;
    R.outMul = R.Q && R.Q.up ? max(1, s.px) * R.Q.up[1] : 1; // the picture that is shown keeps its size, and with it what has been added up
    R.lodK = LODK[App.q] * (s.eco ? 0.9 : 1) * (s.px < 0.8 ? 0.45 + 0.55 * s.px : 1);
    R.half = !!s.eco || App.q === 0;
    if (px !== s.px) App.resize(true);
    this.fresh(px !== s.px ? 1.2 : 0.6);
  },
  // A phone lowers its card's clock until the work just fills the time between two pictures. Once a few have come late that time is twice as long, the clock follows, and then
  // everything takes twice as long and comes late for ever, though the card could do it: he had to open a page to wake it. So it is woken: for a good half second the pictures are
  // drawn small, and as often as the screen turns; what has been added up hides most of that. Then the clock is up, and it is seen what it can do.
  // Which way works nobody here can know: each is tried, and what has helped on this device is written down and tried first.
  WAYS: {
    small: [[28, 0.4], [14, 0.7]], // [pictures, share of the points]
    blink: [[10, 0], [16, 0.4], [12, 0.7]], // 0: turns of the screen in which nothing is drawn
    breath: [[34, 0], [16, 0.5]], // only when nobody is near
  },
  ways: {}, // name: [how often tried, how often it helped]
  nap: null, // the way that is being gone: { way, k, n }
  napT: -1e9,
  naps: 0, // how often on end it did not help
  askT: 0, // when it is seen whether it did
  wake() {
    const good = k => ((this.ways[k] || [0, 0])[1] + 0.6) / ((this.ways[k] || [0, 0])[0] + 1),
      L = Object.keys(this.WAYS).filter(k => k !== 'breath' || !G.combat),
      way = L.reduce((a, b) => (good(b) > good(a) ? b : a));
    this.napT = this.clock();
    this.nap = { way, k: -1, n: 0 };
    this.dream();
  },
  shrink(k) {
    R.scaleMul = this.now.px * k;
    App.resize(true);
  },
  dream() {
    const o = this.nap;
    while (--o.n <= 0) {
      const s = this.WAYS[o.way][++o.k];
      if (!s) {
        this.nap = null;
        this.shrink(1);
        this.fresh(0.15);
        this.triedT = this.clock(); // what comes late now is soon believed
        this.askT = this.triedT + 4000;
        this.asks = o.way;
        return;
      }
      if (s[1]) (o.n = s[0] + 1), this.shrink(s[1]);
      else App.hush = s[0];
    }
  },
  // did it help? Four seconds afterwards, if nothing came late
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
  // what was measured before says nothing about now. wait: so long it looks away
  fresh(wait) {
    this.n = this.sec = this.late = this.mine = this.tight = this.drag = this.calm = 0;
    this.works.length = this.cards.length = 0;
    this.wait = max(this.wait || 0, wait || 0);
  },
  n: 0,
  sec: 0,
  late: 0, // pictures of this second that came late, and not because of script
  mine: 0, // …and because of it
  tight: 0, // seconds, more or less on end, in which the card was too slow
  drag: 0, // …and script
  calm: 0, // seconds without either
  held: 0, // how long this step has held
  works: [],
  cards: [], // [when, how long the card had with a picture, in ms]
  wait: 3,
  fails: 0, // how often on end coming back has failed; forgotten after three minutes
  failT: -1e9,
  triedT: -1e9,
  warm: 0,
  period: s => max((App.per(App.fps) + s.skip) * (App.ri || 1 / 60), 1 / 60.5),
  // Loading, menus, scenes, a hidden page and the first seconds of a place say nothing about the card
  watching: () => G.mode === 'play' && !G.cut && !Layer.top && !App.paused && !document.hidden && Work.ms <= 16 && !Probe.on,
  // a picture came `gap` seconds after the one before it, whose script had taken `work` seconds
  see(gap, work) {
    if (!this.watching() || gap > 0.4) {
      if (this.nap) (this.nap = null), this.shrink(1);
      else if (this.n) this.fresh(1.5);
      if (gap > 0.4) Diary.note(Layer.top || App.paused ? 'a page was open' : `nothing for ${gap.toFixed(1)} s`);
      this.asks = '';
      return;
    }
    if (this.nap) return this.dream();
    if (this.wait > 0) return void (this.wait -= gap);
    const P = this.period(this.now);
    this.n++;
    this.sec += gap;
    this.held += gap;
    this.works.push(work);
    if (gap > P * 1.5) work > P * 0.7 ? this.mine++ : this.late++;
    if (this.sec >= 1) this.judge(P);
  },
  mid: a => a.slice().sort((x, y) => x - y)[a.length >> 1] || 0,
  // how long the card has with a picture these days, in ms; 0: it has not said
  card() {
    const t = this.clock(),
      l = this.cards.filter(c => t - c[0] < 4000);
    return l.length > 2 ? this.mid(l.map(c => c[1])) : 0;
  },
  judge(P) {
    const late = this.late / this.n,
      card = this.card(),
      work = this.mid(this.works),
      // late, and the card has nearly all of the time; or a few late, and it has more than there is. A phone's card runs just as fast as it must, so a full one that keeps up
      // is no bad sign
      full = card ? (late > 0.12 && card > P * 880) || (late > 0.03 && card > P * 1020) : late > 0.3 && work < P * 0.5,
      // most pictures late, and script alone takes all of the time
      drag = this.mine > this.n * 0.5 && work > P * 0.85,
      t = this.clock(),
      trying = t - this.triedT < 15e3;
    this.tight = full ? this.tight + (late > 0.45 ? 1.5 : 1) : max(0, this.tight - 1);
    this.drag = drag ? this.drag + 1 : 0;
    if (full || late > 0.12) this.calm = 0;
    else this.calm += this.sec;
    this.n = this.sec = this.late = this.mine = 0;
    this.works.length = 0;
    if (t - this.failT > 18e4) this.fails = 0;
    this.roomy(card, late, P);
    if (this.asks && t > this.askT) this.woke(late < 0.1);
    if (this.tight >= (trying && late > 0.25 ? 1 : 3)) return this.down(card ? `the card took ${round(card)} ms` : 'the card came late', trying, card);
    if (this.drag > 5) return this.slower(`script took ${round(work * 1000)} ms`);
    if (this.at > this.top() && this.calm >= this.need(card, work)) this.up();
  },
  // what a step costs, as a share of the whole picture: some of it does not depend on the points
  cost: s => (0.36 + 0.64 * s.px) * (s.eco ? 0.94 : 1),
  down(why, trying, card) {
    this.tight = 0;
    // perhaps it only sleeps
    const t = this.clock();
    if (this.asks) this.woke(false);
    if (t - this.napT < 7e3) this.naps = min(4, this.naps + 1);
    else if (t - this.napT > 18e4) this.naps = 0;
    if (card && t - this.napT > 2e4 * 2 ** this.naps) return this.wake();
    if (this.at + 1 >= this.list.length) return void this.short();
    // what is drawn beyond the level is given up for this session: a picture that grows and shrinks is worse than one that stays
    if (this.now.px > 1) {
      this.more = this.list[this.at + 1].px;
      this.gone = true;
      this.key = '';
      this.refit();
      return this.set(0, why);
    }
    if (trying) (this.fails = min(4, this.fails + 1)), (this.failT = this.clock());
    // it was held for long and then no more: that is warmth, and does not pass in seconds
    this.warm = !trying && this.held > 40 ? 20 : 0;
    // while pictures come late the card runs as fast as it can, so what it says holds for the other steps too
    // (the lower of what it said: a picture that had to wait for the one before it counts that too)
    let i = this.at + 1;
    if (card) card = min(card, ...this.cards.slice(-6).map(c => c[1] * 1.06));
    if (card) while (i + 1 < this.list.length && (card * this.cost(this.list[i])) / this.cost(this.now) > this.period(this.list[i]) * 940) i++;
    this.set(i, why);
  },
  // script has more to do than one turn of the screen allows, for seconds on end: fewer pictures then, for fewer points would not help
  slower(why) {
    this.drag = 0;
    const i = this.list.findIndex((s, i) => i > this.at && s.skip > this.now.skip);
    if (i > 0) this.set(i, why);
  },
  // how many quiet seconds it takes to go one step up again
  need(card, work) {
    const s = this.list[this.at - 1],
      w = this.now,
      P = this.period(s) * 1000;
    if (s.skip < w.skip && work * 1000 > P * 0.75) return 1e9; // script would not be done in time
    // By the card's own word there is room: at once, nearly. It has slowed itself down to the work it has, so when it says no that is not certain either, and it is tried after a while
    const sure = card && (card * this.cost(s)) / this.cost(w) < P * 0.8;
    return max(this.warm, sure ? 4 : 8 * 2 ** this.fails); // (what failed before was tried without knowing)
  },
  up() {
    const skip = this.now.skip;
    this.triedT = this.clock();
    this.warm = 0;
    this.set(this.at - 1, 'there is room again');
    if (this.now.skip < skip) this.wake();
  },
  // another place, another judgement
  arrive() {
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
  // ───── is the level itself the right one? A slow title says nothing: shaders are still being finished behind it, and the card is asleep. Only play is asked, by the card's
  // own time, and more than once. The answer counts from the next start on, holds for a few starts, and then it is asked again. (Where the level comes from: App.detect)
  // Everything that can give way has given way, and the card has been too slow for seconds on end even so; it runs as fast as it can by then
  ours: () => App.qmode === 'auto' && window.FORCE_Q === undefined && !Probe.on, // is the level left to us?
  shorts: 0,
  shortT: -1e9,
  short() {
    const t = this.clock(),
      card = this.card();
    if (!this.ours() || App.q !== 1 || this.sure || !card || this.held < 20 || t - this.shortT < 6e4) return;
    this.shortT = t;
    if (++this.shorts !== 3) return;
    // for the next start alone; and if the one after that says the same, for two, for four, for eight
    const n = min(4, (this.kept_.n || 0) + 1);
    this.keep({ q: 0, n, left: 2 ** (n - 1), how: `in play the card took ${round(card)} ms` });
  },
  // A strong card shows itself in play as well. On Low it could do twice the work: the next start begins with more. On Medium it has two thirds of its time to itself: more points
  room: 0,
  gone: false, // more points were too many once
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
  // Behind the loading page the title is drawn some dozen times on end: ms a picture, at the least. A tablet whose card has several times the power that the level of phones
  // asks for begins again with the rich one
  weigh(ms) {
    const fight = ms * 1.33;
    this.strong = fight < 10;
    // A phone whose card does all of it in half the time draws more points for that: as many as leave the card half of its time, for it has to stay cool as well
    this.more = clamp(floor(((8 / fight - 0.36) / 0.64) * 10) / 10, 1, 1.6);
    this.key = '';
    this.refit();
    if (App.q === 1 && this.more > 1) this.set(0);
    if (!this.ours() || App.q !== 1 || this.kept_.n) return;
    if (ms < 2.6 && min(Stage.w, Stage.h) >= 700 && this.keep({ q: 2, how: `the title took ${ms.toFixed(1)} ms` }) && !window.MANUAL) location.reload();
  },
  // what this version has found out about this device: { q: the level, how: by what, n: how often it was too slow for the middle one, left: starts for which that holds }
  kept_: {},
  next: null, // …and what of it counts from the next start on
  version: () => (typeof Update !== 'undefined' && Update.version) || '',
  kept() {
    let k = {};
    try {
      const w = JSON.parse(localStorage.getItem('hadal.wake') || '{}');
      for (const n in this.WAYS) if (Array.isArray(w[n]) && w[n][0] >= w[n][1]) this.ways[n] = [+w[n][0] || 0, +w[n][1] || 0];
      localStorage.removeItem('hadal.tier'); // up to 0.10.2 a slow start was taken for a weak card
      k = JSON.parse(localStorage.getItem('hadal.card') || '{}');
      if (!(k.t > Date.now() - 6e8) || ![0, 1, 2].includes(k.q) || k.v !== this.version()) k = {};
      else if (k.q === 0) {
        if (k.left > 0) localStorage.setItem('hadal.card', JSON.stringify({ ...k, left: k.left - 1 }));
        else k = { n: k.n }; // it is asked again
      }
    } catch (e) {
      k = {};
    }
    return (this.kept_ = k);
  },
  // true: it will be there (what cannot be remembered would go on for ever)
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
  // ───── the card's own time: asked twice a second, and for every second picture while they come late. begin() before the first call of a picture, end() after its last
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
    if (++this.k % (this.late || this.tight ? 15 : 30) || !this.watching()) return 0;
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
    const P = this.period(this.now) * 1000;
    setTimeout(() => this.ask(), max(2, P * 0.36));
    if (this.late || this.tight) setTimeout(() => this.ask(), P * 0.86);
  },
  // Where the browser has no clock of the card (Safari), a fence stands behind the last call of a picture. To ask it is a call that stands still until the other process has worked off
  // whatever was sent before, and that is long when the card has fallen behind. Asked every millisecond, as it was up to 0.10.3, it kept a slow card slow, until something held the game
  // up for a moment and let it catch up. So a fence is asked three times in a turn and no more: is there much room, is it done in time, and once as the next picture begins,
  // when nothing stands in the queue; and only a few pictures in a second are asked at all
  sync: null,
  syncT: 0,
  ask() {
    const s = this.sync;
    if (!s) return;
    const ms = this.clock() - this.syncT;
    if (ms < 1) return;
    if (ms < 150 && !document.hidden && gl.getSyncParameter(s, gl.SYNC_STATUS) !== gl.SIGNALED) return;
    gl.deleteSync(s);
    this.sync = null;
    if (!document.hidden) this.heard(ms);
  },
  // What no clock of ours sees: at the end of every picture Safari holds the page until the other process has written all of it down for the card. A message sent to ourselves just
  // before comes in when that is over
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
  heard(ms) {
    if (!(ms > 0.3 && ms < 200)) return;
    // a clock that says more than there was is not one
    if (this.x && this.cards.length > 7 && ms > this.period(this.now) * 4000) return void (this.x = null);
    this.last = ms;
    this.cards.push([this.clock(), ms]);
    if (this.cards.length > 15) this.cards.shift();
  },
  // ───── for the corner of the picture (Settings, Show frame rate): everything he could want to tell us
  tell(fps, work) {
    const s = this.now,
      ago = (this.clock() - this.whyT) / 1000,
      card = this.card() || this.last;
    return (
      `${fps} fps of ${round((App.hz || 60) / App.every)}, screen ${round(App.hz || 60)}\n` +
      `${LEVEL[App.q]} (${App.qmode === 'auto' ? App.how : 'as you set it'}), ${s.px !== 1 ? `picture ${round(s.px * 100)}%` : 'whole picture'}${this.at ? `, step ${this.at} of ${this.list.length - 1}` : ''}\n` +
      `script ${work.toFixed(1)} ms, ${this.over ? `handed over in ${this.over.toFixed(1)} ms, ` : ''}card ${card ? card.toFixed(1) + ' ms' : 'not known yet'}` +
      (this.why ? `\n${ago < 100 ? round(ago) + ' s' : round(ago / 60) + ' min'} ago: ${this.why}` : '') +
      (this.next && this.next.q !== App.q ? `\nfrom the next start on ${LEVEL[this.next.q]}: ${this.next.how}` : '')
    );
  },
};

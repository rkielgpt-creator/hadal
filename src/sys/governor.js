// ───────────────────────── what gives way when a device cannot keep up, and how it comes back ─────────────────────────
// The governor is the last resort: nothing is given up without cause, and what nobody can tell goes first. A card that cannot follow first does without what nobody sees. Then
// the picture is drawn with a tenth fewer points, and a tenth fewer again: adding up the pictures of the last moments (history) hides that. Only then, and only when more than
// a picture now and then still comes late, does it get more time for each, an even 40 or 30 in a second, and all its points back with it. (Settings, Hold: with "Picture" the
// slower turn comes before the points, with "Smoothness" there are two steps more before it.) It goes at once to the first step that will do: by the card's own clock where
// the browser has one. Where it has none (Safari) a fence stands behind the last call of a picture, and what it says is how long that picture waited behind the ones before it
// (the browser holds the page until the picture two before is through the card), not what it cost: there the step is as large as the pictures that came through say.
// What comes late because of script, or because something is loaded or swept up, changes no picture: that has to be mended where it is made.
// What was given up comes back as soon as the card has had room for some seconds, one step after the other; a try that fails is over within a second, and the next one waits
// three times as long. In a fight (fight, below) the points give way further, the rate last, nothing is tried, and afterwards all he had is back at once.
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
      far = this.fight && hold !== 2, // (whoever asked for the picture first keeps it in a fight too)
      small = !auto || (App.q > 1 && this.strong) ? [] : App.q ? (far ? this.FAR : hold === 2 ? [0.82] : [0.9, 0.82]) : [0.8, 0.62, 0.5],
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
    if (hold === 1 && App.q && small.length && !far) px([0.74, 0.66]);
    turns.forEach(add);
    if (turns.length) px(far ? small.slice(0, 2) : small);
    return L;
  },
  // the screen, the level or a setting is another: the same place on the new list, or the nearest above it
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
    const s = (this.now = this.list[(this.at = clamp(i, 0, this.list.length - 1))]);
    App.lv = this.at;
    R.lodK = LODK[App.q] * (s.eco ? 0.9 : 1) * (s.px < 0.8 ? 0.45 + 0.55 * s.px : 1);
    R.half = !!s.eco || App.q === 0;
    this.fresh(this.size(s.px) ? 1.2 : 0.6);
  },
  // The share of the points that is drawn. Where the renderer can draw into a part of its targets (R.scale), they are made once, as large as the top of the list (the level,
  // or what a phone with room draws beyond it), and a step only changes the part: nothing is made anew, no picture stumbles, and it may happen in any turn. Elsewhere the
  // targets themselves are made again. true: they were
  free: () => !!R.scale && !!R.Q && !!R.Q.up,
  size(px) {
    const top = this.free() ? max(1, this.list[0].px) : px,
      anew = R.scaleMul !== top;
    R.scaleMul = top;
    R.outMul = R.Q && R.Q.up ? max(1, top) * R.Q.up[1] : 1; // the picture that is shown keeps its size, and with it what has been added up
    if (anew) App.resize(true);
    if (R.scale) R.scale(px / top);
    return anew;
  },
  // ───── a fight. Motion hides softness and shows every stutter, and a screen of sixty turns knows only sixty and thirty: the fall to thirty is what he feels. So while foes are
  // about him the points give way first and further than at rest, and the rate last. Down to KEEN nobody can tell: the same fight filmed on a phone's screen on its side at
  // each size and laid beside the whole one (tests/kit/keen.js, tools/keen.py: at 0.72 a twentieth less fine detail, outlines as they were; at 0.55 a tenth less, and steps
  // along a bright blade for whoever looks at a still picture). So a card that falls behind in a fight goes there in one step, and below it only while it is still behind.
  // Nothing is tried meanwhile: no card is woken, no screen listened to, nothing comes back, for each of those is a picture that stumbles. And nothing is given up without
  // cause: only what the last fights had to give is given up beforehand, at the moment foes notice him and before a blow has fallen, and never more than nobody can tell.
  // When it is over, all he had before is back at once: what a fight costs has gone with it.
  FAR: [0.9, 0.82, 0.72, 0.62, 0.55],
  KEEN: 0.72,
  TAIL: 4000, // so long after the last foe what flies about still belongs to the fight
  fight: false,
  fightT: -1e9, // when a foe was last about
  mem: {}, // what fights took: { px: ordinary ones, great: with a great foe, edge: the points at which one last stumbled, edgeT: when, clean, cleanG: fights on end that left room }
  // foes about him, or the last one fell a moment ago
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
      this.triedT = -1e9; // whatever was being tried is not judged by a fight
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
  // beforehand, what the last fights had to give. A great foe costs a good deal more than a pack: two steps more, as far as nobody can tell, until one has been fought.
  // (Where the rate has given way already there is twice the time, and it is seen as it comes)
  ahead() {
    if (this.mem.q !== undefined && this.mem.q !== App.q) this.mem = {}; // what another level took says nothing
    const m = this.mem,
      S = this.FAR,
      w = this.now;
    if (G.bossF) this.great = true;
    const px = (!this.great ? m.px : m.great || (m.px < 1 ? min(m.px, max(this.KEEN, S[min(S.length - 1, S.findIndex(x => x <= m.px + 1e-6) + 2)])) : 0)) || 9,
      i = w.skip || px > 1 ? -1 : this.list.findIndex((s, i) => i >= this.at && !s.skip && s.px <= px + 1e-6);
    if (i > this.at) this.set(i, this.great ? 'a great foe: what the last one took, beforehand' : 'foes about: what the last fights took, beforehand');
    else Diary.note(this.great ? 'a great foe' : 'foes about');
  },
  // a great foe shows himself: that is a fight, whoever else is about
  boss() {
    if (G.mode !== 'play') return;
    this.fightT = this.clock();
    if (!this.fight) return this.mood();
    if (!this.great) (this.great = true), this.ahead();
  },
  // It is over. A fight that had to give way is remembered by where it ended. The next ones begin there, and a step higher only after six on end that left room (two, where
  // it can be told), and not where one stumbled lately: down to KEEN there is nothing to be seen that could be won back, and every try is a picture that stumbles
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
  fails: 0, // how often on end coming back has failed; forgotten after ten minutes
  failT: -1e9,
  triedT: -1e9,
  warm: 0,
  period: s => max((App.per(App.fps) + s.skip) * (App.ri || 1 / 60), 1 / 60.5),
  // Loading, menus, scenes, a hidden page and the first seconds of a place say nothing about the card
  watching: () => G.mode === 'play' && !G.cut && !Layer.top && !App.paused && !document.hidden && Work.ms <= 16 && !Probe.on,
  // a picture came `gap` seconds after the one before it, whose script had taken `work` seconds
  see(gap, work) {
    this.mood();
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
  // how long the card has with a picture these days, in ms; 0: it has not said
  card(of = 4000) {
    const t = this.clock(),
      l = this.cards.filter(c => t - c[0] < of);
    return l.length > 2 ? this.mid(l.map(c => c[1])) : 0;
  },
  judge(P) {
    const late = this.late / this.n,
      card = this.card(this.fight ? 1600 : 4000) || this.card(),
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
    this.slow = this.sec / this.n / P; // how many turns a picture took, one with another
    if (this.fight && late > 0.12) this.badN++;
    this.heavy = full && this.slow > 1.06 ? (this.heavy || 0) + 1 : 0; // seconds on end in which more than one picture in sixteen came late: the card is never free, and he feels every one
    this.n = this.sec = this.late = this.mine = 0;
    this.works.length = 0;
    if (t - this.failT > 6e5) this.fails = 0;
    if (!this.fight) this.roomy(card, late, P);
    if (this.asks && t > this.askT) this.woke(late < 0.1);
    if (this.tight >= (trying ? 1 : this.fight ? 2 : 3)) return this.down(!card ? 'the card came late' : this.x ? `the card took ${round(card)} ms` : `pictures were through the card after ${round(card)} ms`, trying, card);
    if (this.drag > 5) return this.slower(`script took ${round(work * 1000)} ms`);
    if (!this.fight && this.at > this.top() && this.calm >= this.need(card, work)) this.up();
  },
  // what a step costs, as a share of the whole picture: some of it does not depend on the points
  cost: s => (R.scale ? 0.45 + 0.55 * s.px : 0.36 + 0.64 * s.px) * (s.eco ? 0.94 : 1), // (drawn into a part, a little more stays as it was: haze, mirror, shadows, what is as large as the shown picture)
  down(why, trying, card) {
    this.tight = 0;
    // perhaps it only sleeps
    const t = this.clock();
    if (this.asks) this.woke(false);
    if (this.at + 1 >= this.list.length) return void this.short();
    const L = this.list,
      w = this.now;
    let i = this.at + 1;
    // perhaps it only sleeps: before the rate goes, never in a fight, and not before what nobody can tell has been given (waking is seen, that is not)
    if (!this.fight && L[i].skip !== w.skip) {
      if (t - this.napT < 7e3) this.naps = min(4, this.naps + 1);
      else if (t - this.napT > 18e4) this.naps = 0;
      if (card && t - this.napT > 2e4 * 2 ** this.naps) return this.wake();
    }
    // The rate goes last, and not for want of a little: only when an even thirty is the better picture. (Whoever asked for the picture first has said otherwise)
    if (L[i].skip !== w.skip && Opt.get('hold') !== 2 && this.heavy < (trying ? 1 : 3)) return;
    // what is drawn beyond the level is given up for this session: a picture that grows and shrinks is worse than one that stays
    if (w.px > 1 && !(this.fight && this.free())) {
      this.more = L[i].px;
      this.gone = true;
      this.key = '';
      this.refit();
      return this.set(0, why);
    }
    if (w.px > 1) this.less = min(this.less || 9, L[i].px); // (in a fight nothing is made anew: it is stepped down like anything else, and given up when it is over)
    if (trying) (this.fails = min(4, this.fails + 1)), (this.failT = this.clock());
    // it was held for long and then no more: that is warmth, and does not pass in seconds
    this.warm = !trying && this.held > 40 ? 20 : 0;
    if (this.x && !this.fight) {
      // The card's own clock says what a picture costs. While pictures come late it runs as fast as it can, so that holds for the other steps too
      // (the lower of what it said: a picture that had to wait for the one before it counts that too)
      if (card) card = min(card, ...this.cards.slice(-6).map(c => c[1] * 1.06));
      if (card) while (i + 1 < L.length && L[i + 1].skip === w.skip && (card * this.cost(L[i])) / this.cost(w) > this.period(L[i]) * 940) i++;
    } else {
      // A fence says how long a picture waited behind the ones before it, not what it cost. What is known is how many came through: so far that those would have come in
      // time. In a fight every step is a picture that stumbles, so one step has to settle it: as far as nobody can tell, at the least
      const f = clamp(0.92 / max(1, this.slow || 1), 0.6, 0.95);
      if (this.fight) this.gave = this.gave || w.px;
      if (L[i].skip === w.skip) while (i + 1 < L.length && L[i + 1].skip === w.skip && (this.cost(L[i]) / this.cost(w) > f || (this.fight && L[i].px > this.KEEN + 1e-6))) i++;
      why += `, ${round((this.slow || 1) * 100) / 100} turns a picture`;
    }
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
    return max(this.warm, sure ? 4 : 8 * 3 ** this.fails); // (what failed before was tried without knowing: every such try is seen, so ever more seldom)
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
      const f = JSON.parse(localStorage.getItem('hadal.fight') || '{}');
      if (f.v === this.version() && f.t > Date.now() - 6e8 && f.px > 0.5) this.mem = { q: f.q, px: f.px, great: f.great > 0.5 ? f.great : undefined }; // (of which level: ahead)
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
    if (++this.k % (this.late || this.tight || this.fight ? 15 : 30) || !this.watching()) return 0;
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
    this.syncN = 0; // how many pictures had been begun after it when it was last asked and not yet through (what is heard afterwards may only be a question that came late)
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
    if (ms < 150 && !document.hidden && gl.getSyncParameter(s, gl.SYNC_STATUS) !== gl.SIGNALED) return void (this.syncN = this.k - this.syncK);
    gl.deleteSync(s);
    this.sync = null;
    if (!document.hidden) this.heard(ms, this.syncN);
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
  heard(ms, behind = 0) {
    if (!(ms > 0.3 && ms < 200)) return;
    // a clock that says more than there was is not one
    if (this.x && this.cards.length > 7 && ms > this.period(this.now) * 4000) return void (this.x = null);
    this.last = ms;
    // In a fight it is not waited for seconds of late pictures: two on end that were not through the card when the picture after the next began, and it has fallen behind
    // (whatever the pace: a card that fills the time a slower screen gives it is through before that)
    if (this.fight && !(this.wait > 0)) {
      this.queued = behind > 1 ? (this.queued || 0) + 1 : 0;
      if (this.queued > 1) (this.queued = 0), (this.hurry = `pictures wait ${round(ms)} ms for the card`);
    }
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
      `script ${work.toFixed(1)} ms, ${this.over ? `handed over in ${this.over.toFixed(1)} ms, ` : ''}${this.x ? 'card' : 'through the card in'} ${card ? card.toFixed(1) + ' ms' : 'not known yet'}` +
      (this.fight ? '\nfoes about' + (this.great ? ', a great one' : '') : '') +
      (this.why ? `\n${ago < 100 ? round(ago) + ' s' : round(ago / 60) + ' min'} ago: ${this.why}` : '') +
      (this.next && this.next.q !== App.q ? `\nfrom the next start on ${LEVEL[this.next.q]}: ${this.next.how}` : '')
    );
  },
};
Bus.on('boss', e => e.phase === 'start' && Governor.boss());

// ───────────────────────── story: every line in the game, and which one to say now ─────────────────────────
// Text lives in text_*.js as plain rows; this file loads first and gives them somewhere to go. docs/story/RUNTIME.md says how to use it.
// Other seats: Story.play(id, {p}), Story.bark(who, kind, {foe}), Story.moment(name, {p}), Story.read(id), Story.talk(who), Story.scene(id).
const HAS_VOICE = () => typeof Voice !== 'undefined';
const Story = {
  L: {}, // id -> line
  ids: [], // in the order written
  M: {}, // moment -> its lines
  tree: {}, // who -> nodes of a conversation
  scenes: {}, // id -> steps
  F: {}, // flags: what has happened. Saved
  H: {}, // id -> how often it has been said. Saved
  at: {}, // id -> when, on this clock (not saved)
  clock: 0,
  calm: 9, // seconds since the last fight
  loud: 0, // seconds until the next line may start: something is ringing
  quiet: 0, // seconds since anybody said anything
  run: null, // the lines being said now: { lines, i, t, dur, pri, p }
  wait: [], // and those waiting their turn
  busy: 0, // a conversation or a scene has the floor
  dice: new Chance(random() * 4294967296), // its own, so that one line more or less never changes how the next fight goes

  add(base, rows) {
    for (const r of rows) {
      const l = { ...base, ...r };
      if (this.L[l.id]) console.warn('story line ' + l.id + ' written twice');
      l.raw = l.text;
      l.text = this.shown(l.raw);
      this.L[l.id] = l;
      this.ids.push(l.id);
      if (l.on) (this.M[l.on] = this.M[l.on] || []).push(l);
    }
  },
  // [0.6] is a pause, {shown|spoken} two spellings of one word
  shown: t => t.replace(/ ?\[[\d.]+\]/g, '').replace(/\{([^|}]*)\|[^}]*\}/g, '$1'),
  spoken: t => t.replace(/\{[^|}]*\|([^}]*)\}/g, '$1'),
  get(id) {
    const l = this.L[id];
    if (!l) console.warn('no story line ' + id);
    return l || null;
  },

  // ───── flags. Some are read straight off the game (see dyn)
  dyn: {
    kills: () => G.kills || 0,
    deaths: () => G.deaths || 0,
    leads: () => ['parish', 'kelp', 'vents'].filter(k => Story.F['lead.' + k]).length,
    weights: () => ['parish', 'kelp'].filter(k => Story.F['lead.' + k]).length, // the two that the big bell needs
    bells: () => (Story.F['fell.hermit'] ? 1 : 0) + (Story.F['fell.tamsin'] ? 1 : 0),
    phase2: () => (G.bossF && (Story.act2 || G.bossF.phase2) ? 1 : 0),
    same: () => Story.sameSpot,
    hours: () => floor((Save.secs || 0) / 3600),
    'page.held': () => Story.held().length,
    left: () => (Answer.fallen && Answer.fallen.region === G.region ? 1 : 0), // a light, where he drowned
  },
  flag(k) {
    if (k.startsWith('heard:')) return this.H[k.slice(6)] || 0;
    if (k.startsWith('region:')) return G.region === k.slice(7) ? 1 : 0;
    if (k.startsWith('boss:')) return G.bossF && (G.bossF.name || '').toLowerCase() === k.slice(5) ? 1 : 0; // which of the sisters is it
    const d = this.dyn[k];
    return d ? d() : this.F[k] || 0;
  },
  set(k, v = 1) {
    if (this.F[k] === v) return;
    this.F[k] = v;
    Bus.emit('flag', { k, v });
  },
  more(k) {
    this.F[k] = (this.F[k] || 0) + 1;
  },
  // 'cut !collar deaths>3 heard:isa.tug.3 region:kelp': all of it must hold
  test(needs) {
    if (!needs) return true;
    for (const w of needs.split(' ')) {
      const m = /^(!?)(.+?)(?:([<>=])(\d+))?$/.exec(w),
        v = this.flag(m[2]),
        ok = !m[3] ? !!v : m[3] === '>' ? v > +m[4] : m[3] === '<' ? v < +m[4] : v == m[4];
      if (ok === !!m[1]) return false;
    }
    return true;
  },

  // ───── choosing
  // seconds before the same words may be heard again
  rest(l) {
    return l.rest || (/^bark:/.test(l.on) ? 14 : /^(low|drink|empty|won|again|kindle|rest|boss:.*)$/.test(l.on) ? 200 : 2400);
  },
  fits(l, o = {}) {
    const n = l.back ? 0 : this.H[l.id] || 0;
    if (l.once && n) return false;
    if (l.where && !(Array.isArray(l.where) ? l.where : [l.where]).includes(G.region)) return false;
    if (n && this.at[l.id] !== undefined && this.clock - this.at[l.id] < this.rest(l)) return false;
    if (o.from && l.half === 1 && l.who !== o.from) return false;
    if (l.who === 'isaude' && this.F.hushed && !o.unhush) return false;
    return this.test(l.needs);
  },
  // the least heard come first; among equals, chance
  least(list) {
    const n = min(...list.map(l => this.H[l.id] || 0)),
      c = list.filter(l => (this.H[l.id] || 0) === n);
    let w = c.reduce((s, l) => s + (l.weight || 1), 0) * this.dice.next();
    return c.find(l => (w -= l.weight || 1) < 0) || c[c.length - 1];
  },
  // What she tells you about the world comes a subject at a time: lines with the same talk: are said together, in the order written, and the subjects
  // in the order of the file. If something cuts one short, she goes on with it later. The line marked back: 3 comes before the third line then, and says
  // what she was talking about. Where nothing leads back in, she begins the subject again
  subject(moment, o) {
    const M = this.M[moment] || [];
    for (const talk of new Set(M.map(l => l.talk).filter(Boolean))) {
      const all = M.filter(l => l.talk === talk && !l.back),
        left = all.filter(l => !this.H[l.id]);
      if (!left.length || !this.fits(left[0], o)) continue;
      if (left.length === all.length) return all;
      const back = M.find(l => l.talk === talk && l.back === all.indexOf(left[0]) + 1);
      if (back) return [back, ...left];
      for (const l of all) {
        delete this.H[l.id];
        delete this.at[l.id];
      }
      return all;
    }
    return null;
  },
  // what would be said about this: a subject she has not finished; or the numbered lines as one run, whoever says them, and one more line from each
  // other voice that has something
  choose(moment, o) {
    const told = this.subject(moment, o);
    if (told) return [told];
    const fit = (this.M[moment] || []).filter(l => !l.talk && this.fits(l, o)),
      seq = fit.filter(l => l.seq).sort((a, b) => a.seq - b.seq),
      all = fit.filter(l => !l.seq),
      runs = seq.length ? [seq] : [],
      voices = new Set(all.map(l => (l.pair !== undefined ? 'pair' : l.who)));
    for (const v of voices) {
      if (v === 'pair') {
        const halves = all.filter(l => l.half === 1);
        if (!halves.length) continue;
        const a = this.least(halves);
        runs.push((this.M[moment] || []).filter(l => l.pair === a.pair).sort((x, y) => x.half - y.half));
        continue;
      }
      const mine = all.filter(l => l.who === v && l.pair === undefined),
        first = mine.filter(l => l.first && !this.H[l.id]);
      runs.push([this.least(first.length ? first : mine)]);
    }
    return runs;
  },

  // ───── something has happened: find words for it and get in line. True if anything will be said
  moment(name, o = {}) {
    const runs = this.choose(name, o);
    // Keep the shopkeeper's remark inside the basket, away from item prices.
    if (name === 'trade') {
      if (!this.shop || !runs.length) return false;
      const l = runs[0][0];
      this.utter(l);
      return l.text;
    }
    for (const lines of runs) this.queue(lines, o);
    return runs.length > 0;
  },
  // pri: 1 idle talk … 6 worth saying in a fight … 9 cannot be missed. ttl: seconds it is worth waiting for
  queue(lines, o = {}) {
    const first = lines[0],
      pri = o.pri || first.pri || 3,
      hold = (o.wait || 0) + (first.wait || 0),
      ttl = (o.ttl || (pri >= 8 ? 60 : pri >= 5 ? 14 : 5)) + hold;
    if (this.wait.some(w => w.lines[0] === first) || (this.run && this.run.lines[0] === first)) return;
    // Repeated checks for one prompt must not queue several random replies.
    if (first.on && first.on !== 'count' && this.wait.some(w =>
      w.lines[0].on === first.on && w.lines[0].who === first.who)) return;
    this.wait.push({ lines, valid: o.valid, unhush: o.unhush, notice: o.notice, i: 0, pri, p: o.p, foe: o.foe, hold, ttl, t: 0, dur: 0, told: false });
    this.wait.sort((a, b) => b.pri - a.pri);
    if (HAS_VOICE()) Voice.ready(first.id); // unfolded ahead of time
  },
  // Says one line now, whatever else is going on. Hands back how long it takes
  play(id, o = {}) {
    const l = this.get(id);
    if (!l) return 0;
    this.stop();
    this.run = { lines: [l], i: 0, pri: 9, p: o.p, foe: o.foe, radio: o.radio, t: 0, dur: 0, told: false };
    return this.speak(l, this.run);
  },
  // A creature speaks in a fight. Quietly does nothing if it has just spoken, or somebody more important is speaking.
  // over: 1 cuts across its own last words. gap: seconds between the halves of a sentence two people share
  bark(who, kind, o = {}) {
    const r = this.run;
    if (this.busy || (r && r.pri >= 7 && !(r.bark && o.over)) || this.said[who] > this.clock - (o.over ? 0 : 3.2)) return false;
    const runs = this.choose(`bark:${who}:${kind}`, o),
      foe = o.foe || (G.bossF && this.idOf(G.bossF) === who ? G.bossF : null);
    if (!runs.length) return false;
    this.unheard();
    this.stop();
    this.run = { lines: runs[0], i: 0, pri: 7, p: o.p, foe, bark: 1, gap: o.gap === undefined ? 0.2 : o.gap, t: 0, dur: 0, told: false };
    this.speak(runs[0][0], this.run);
    return true;
  },
  stop() {
    if (!this.run) return;
    if (HAS_VOICE()) Voice.hush(0.15);
    if (UI.sub) UI.sub(null);
    this.run = null;
  },
  // forget whatever matters less than this
  drop(below = 99) {
    this.wait = this.wait.filter(e => e.pri >= below);
    if (!this.run || this.run.pri >= below) return;
    this.unheard();
    this.stop();
  },
  // What is being said is about to be cut off. Unless it is as good as over it has not been heard, and may be said another time
  unheard() {
    const r = this.run, l = r && r.lines[r.i];
    if (!l || !r.told || r.t > r.dur * 0.8) return false;
    if (!(--this.H[l.id] > 0)) delete this.H[l.id];
    return true;
  },

  // Somebody has to shout across this. What was being said is said again, whole, when there is time
  giveWay() {
    const r = this.run;
    if (!r) return;
    if (r.told && !this.unheard()) r.i++;
    this.stop();
    if (r.i < r.lines.length) this.later(r);
  },

  // Cancel a local cue when its source is gone, including the rest of a sequence.
  cancelCue(test) {
    this.wait = this.wait.filter(r => !test(r.lines[0]));
    if (!this.run || !test(this.run.lines[0])) return;
    this.unheard();
    this.stop();
  },

  // ───── speaking
  // how long a line takes when nobody has recorded it
  len(l) {
    const rest = (l.raw.match(/\[([\d.]+)\]/g) || []).reduce((s, m) => s + parseFloat(m.slice(1)), 0);
    return max(1.6, l.text.length / 14.5 + 0.5 + rest);
  },
  // how long this line is going to take, for a scene that has to be cut to it
  takes(id) {
    const l = this.get(id);
    return l ? max(this.len(l), HAS_VOICE() ? Voice.len(id) : 0) : 0;
  },
  // the voice, if there is one. Seconds
  utter(l, o = {}) {
    let s = 0;
    if (HAS_VOICE())
      try {
        s = Voice.say(l.id, { p: o.p, radio: !!l.radio });
      } catch (e) {
        console.warn('voice', l.id, e.message);
      }
    this.H[l.id] = (this.H[l.id] || 0) + 1;
    this.at[l.id] = this.said[l.who] = this.clock;
    this.quiet = 0;
    // Very short barks and quick recordings still need time to read.
    return max(this.len(l), s);
  },
  // after the cut nobody knows what to call her, until she says
  face(l) {
    return l.who === 'isaude' && this.F.cut && !this.H['isa.x.name'] ? { ...l, who: 'line', name: '' } : l;
  },
  speak(l, r) {
    const p = r.foe && !r.foe.gone ? G.headOf(r.foe) : r.p;
    r.dur = this.utter(l, { p });
    r.told = true;
    r.t = 0;
    const s = { ...this.face(l), secs: r.dur };
    if (HAS_VOICE()) s.parts = Voice.parts(l.id);
    if (r.radio !== undefined) s.radio = r.radio;
    if (UI.sub) UI.sub(s);
    else UI.say(l.text, r.dur);
    Bus.emit('line', { id: l.id, who: l.who, secs: r.dur });
    return r.dur;
  },
  // is this a time for words that matter this much?
  time(pri, foe) {
    if (this.busy || G.mode !== 'play' || (UI.placeTime > 0 && !G.combat)) return false;
    if (G.player.dead) return pri >= 9 && !!foe;
    if (G.cut) return pri >= 8;
    if (this.loud > 0) return false;
    return pri > 5 || this.peace();
  },
  peace(s = 1.6) {
    return !G.combat && this.calm >= s;
  },
  // calm: 1 marks a line you have to be able to listen to, however much it matters: who she is, what you are here for.
  // A fight makes it wait. It never costs you the line
  may(l, r) {
    if ((l.calm || r.pri < 6) && UI.reading && UI.reading()) return false; // he is in the middle of reading something
    return this.time(r.pri, r.foe) && (!l.calm || (!G.cut && !G.bossF && this.peace(2.6)));
  },
  // she is about to say something that a notice on the screen should come after: first what it is for, then how it is done
  soon() {
    return this.wait.some(e => e.notice && e.hold <= 0 && this.may(e.lines[0], e));
  },
  // what is left of a run goes back in line
  later(r) {
    this.run = null;
    this.wait.push({ ...r, lines: r.lines.slice(r.i), i: 0, hold: 0, ttl: max(20, r.ttl || 0), t: 0, told: false });
  },
  tick(dt) {
    this.clock += dt;
    this.quiet += dt;
    this.loud -= dt;
    this.calm = G.combat ? 0 : this.calm + dt;
    const r = this.run;
    if (r) this.go(r, dt);
    if (!this.wait.length) return;
    for (const e of this.wait) {
      e.hold -= dt;
      e.ttl -= dt;
    }
    // A player can heal, move or change a flag while someone else speaks.
    this.wait = this.wait.filter(e => e.ttl > 0 && (!e.valid || e.valid()));
    if (this.run) return;
    this.wait.sort((a, b) => (b.lines[0].now || 0) - (a.lines[0].now || 0) || b.pri - a.pri);
    // Who, where and why get the first calm moment. Lighter talk is not to slip in ahead of them while it settles
    const first = !G.combat && !G.cut && !G.bossF && this.wait.find(e => e.lines[0].calm && e.hold <= 0 && this.fits(e.lines[0], e));
    const n = this.wait.find(e => e.hold <= 0 && !(first && e.pri < first.pri) && this.may(e.lines[0], e) &&
      this.quiet > (e.lines[0].now ? 0.2 : e.pri >= 8 ? 0.65 : e.pri >= 6 ? 1.25 : e.pri >= 3 ? 3.5 : 9) &&
      this.fits(e.lines[0], e));
    if (!n) return;
    listDrop(this.wait, n);
    this.run = n;
    this.speak(n.lines[0], n);
  },
  // the run in hand: one line after another, each after its own silence
  go(r, dt) {
    r.t += dt;
    this.quiet = 0;
    if (r.told) {
      if (r.t < r.dur) return;
      r.i++;
      r.t = 0;
      r.told = false;
      if (r.i >= r.lines.length) this.run = null;
      return;
    }
    // something that will not keep (a caught breath) goes in between; the rest waits its turn again
    const n = this.wait.find(e => e.lines[0].now && e.hold <= 0);
    if (n && !r.bark) return this.later(r);
    const l = r.lines[r.i];
    // A story she is telling to pass the time stops for a fight, and for whatever matters more. She takes it up again when it is quiet
    if (l.talk && (G.combat || !this.test(l.needs) || r.t > 4 || this.wait.some(e => e.pri > r.pri && e.hold <= 0 && this.may(e.lines[0], e) && this.fits(e.lines[0], e)))) {
      this.run = null;
      return;
    }
    if (r.t < (r.gap !== undefined ? r.gap : l.wait || 0.45)) return;
    if (r.bark || this.may(l, r)) this.speak(l, r);
    else if (l.calm) this.later(r); // so that a warning can be heard in the meantime
    else if (r.t > 12) this.run = null;
  },
};
Save.part('story', {
  v: 1,
  save() {
    const { F, H, S, depth } = Story;
    return {
      F,
      H: Object.keys(H)
        .map(k => (H[k] > 1 ? k + '*' + H[k] : k))
        .join(' '),
      S,
      d: depth,
    };
  },
  load(o) {
    Story.fresh();
    Object.assign(Story, { F: o.F || {}, S: o.S || {}, depth: o.d || 0 });
    // Before 0.7 finding the rope collar could unlock Wick's unrelated reveal.
    if (Story.F.collar && !Story.F.cut) delete Story.F.collar;
    if (Story.F.hushed !== 'cut') delete Story.F.hushed; // the other silences end when the game is put down
    for (const w of (o.H || '').split(' ')) {
      const [k, n] = w.split('*');
      if (k) Story.H[k] = +n || 1;
    }
  },
  fresh() {
    Story.fresh();
  },
});

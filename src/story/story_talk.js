// ───────────────────────── story: talking, reading, scenes ─────────────────────────
Object.assign(Story, {
  // ───── a conversation: Story.talk('wick'). Walks the nodes of Story.tree[who] until one of them says 'end'
  async talk(who) {
    if (this.busy || !this.tree[who]) return false;
    this.busy++;
    this.drop();
    this.set('knows.' + who);
    Bus.emit('talk', { who, id: 'open' });
    const t = UI.talk ? UI.talk(who) : this.mute(),
      N = this.tree[who];
    let n = N.find(q => q.open && this.test(q.needs)),
      left = 60;
    try {
      while (n && left--) {
        const next = await this.node(t, n, N);
        n = N.find(q => q.id === next);
      }
    } catch (e) {
      console.error('talk', who, e.stack || e);
    }
    t.close();
    this.busy--;
    this.quiet = 0;
    Bus.emit('talk', { who, id: 'close' });
    this.moment('talked:' + who, { wait: 1.5 });
    Save.soon('talk');
    return true;
  },
  // without the talking screen (tests, or before it is there) lines pass by and the first answer is taken
  mute: () => ({
    say: (l, s) => (UI.sub ? UI.sub(l) : UI.say(l.text, s), G.pause(s)),
    ask: async () => 0,
    offer: async () => 0,
    close() {},
  }),
  // one node. Hands back the id of the next
  async node(t, n, tree = []) {
    // A shared menu can follow several different lines. Keep the last
    // speech beside those replies without requiring an extra tap.
    const repliesNext = id => id && tree.some(q => q.id === id && q.ask && !q.say?.length && !q.read && !q.to);
    this.sets(n.set);
    if (n.cue) Bus.emit('cue', { id: n.cue });
    await this.words(t, n.say, !!(n.ask || n.offer || (!n.to && !n.read && repliesNext(n.go))));
    if (n.read) await this.read(n.read);
    this.sets(n.set2);
    if (n.to) return this.turns[n.to].call(this, t);
    if (n.offer) return this.offered(t, n);
    if (!n.ask) return n.go || 'end';
    const list = n.ask.filter(a => this.test(a.needs));
    if (!list.length) return 'end';
    const a = list[max(0, await t.ask(list.map(a => typeof a.t === 'function' ? a.t() : a.t)))];
    if (!a) return 'end';
    this.sets(a.set);
    if (a.cue) Bus.emit('cue', { id: a.cue });
    // the basket is open: he talks over the counter, and the conversation waits until it goes up again
    if (a.cue === 'trade' && UI.trade) {
      this.shop = 1;
      try {
        await UI.trade();
      } finally {
        this.shop = 0;
      }
    }
    await this.words(t, a.say, !a.to && repliesNext(a.go));
    return a.to ? this.turns[a.to].call(this, t) : a.go || 'end';
  },
  sets(o) {
    for (const k in o || {}) this.set(k, o[k]);
  },
  // lines, silences, cues, and a choice of lines: any = whichever is least worn, pick = the first that fits
  async words(t, list = [], question = false) {
    for (let i = 0; i < list.length; i++) {
      let s = list[i];
      if (typeof s === 'number') {
        if (t.wait) await t.wait(s);
        else await G.pause(s);
        continue;
      }
      if (s.cue) {
        Bus.emit('cue', { id: s.cue });
        continue;
      }
      if (s.any) s = this.least(s.any.map(k => this.L[k])).id;
      if (s.pick) s = s.pick.find(k => this.test(this.L[k].needs));
      if (!s) continue;
      const l = this.get(s);
      if (l) await t.say(this.face(l), this.utter(l), question && i === list.length - 1);
    }
  },
  // Wick says words, you knock at one, and it goes in the book
  async offered(t, n) {
    const i = await t.offer(
        n.offer.map(k => this.L['wick.say.' + k].text.replace(/\.$/, '')),
        i => this.utter(this.L['wick.say.' + n.offer[i]]),
      ),
      k = i < 0 ? 'none' : n.offer[i];
    this.set('word.' + n.about, k);
    await this.words(t, [k === 'none' ? 'wick.w.none' : `wick.w.${n.about}.${k}`]);
    return n.go || 'words';
  },
  // the word you gave somebody, for the book and the end: 'tired', or '' if you never did
  word(who) {
    const k = this.F['word.' + who];
    return !k || k === 'none' ? '' : this.L['wick.say.' + k].text.replace(/\.$/, '').replace(/^[A-Z]/, c => c.toLowerCase());
  },
  // ───── turns a conversation takes by itself
  turns: {
    word() {
      const met = {
        hermit: 'fell.hermit',
        ondrel: 'fell.abbess',
        ebb: 'fell.ebb',
        sisters: 'fell.sisters',
        tamsin: 'fell.tamsin',
        kit: 'laid.perrin',
        marrow: 'fell.marrow',
      };
      for (const k in met) if (this.flag(met[k]) && !this.F['word.' + k]) return 'word.' + k;
      return ['errand', 'sound', 'slowly'].find(id => this.test(this.tree.wick.find(n => n.id === id).needs)) || 'hub';
    },
    named() {
      return this.F.ambrose ? 'end' : 'name';
    },
    // he only asks to have it said back if there is something new on the chart
    wickBye() {
      return this.F['chart.new'] ? 'bye' : 'bye0';
    },
    async pageYes(t) {
      return Story.turns.paged(t, true);
    },
    async pageNo(t) {
      return Story.turns.paged(t, false);
    },
    // he asked if you read it. He can tell
    async paged(t, said) {
      const S = Story,
        k = S.held()[0],
        did = !!S.H['page.' + k],
        text = Logbook.handOver(k);
      if (!text) return 'hub';
      const n = S.held.back();
      await S.words(t, [`wick.pg.${said ? 'y' : 'n'}${did ? 'y' : 'n'}`, ...(n > 1 ? ['wick.pg.' + n] : [])]);
      await t.say({ who: '', text }, 4.6, true);
      return 'hub';
    },
    async corrowBye(t) {
      if (!this.F['corrow.errand'] && !this.F['corrow.told']) return 'errand';
      await this.words(t, [this.F['corrow.after'] ? 'cor.x3' : { any: ['cor.x1', 'cor.x2'] }]);
      return 'end';
    },
  },
  // pages of his log you have and have not given back
  held: Object.assign(() => Logbook.leaves.map(l => l.key).filter(k => Story.F['page.' + k] && !Story.F['page.back.' + k]), {
    back: () => Logbook.leaves.filter(l => Story.F['page.back.' + l.key]).length,
  }),

  // anything on paper, held up until it is put away
  async paper(o) {
    this.H[o.id] = (this.H[o.id] || 0) + 1;
    this.more('reads');
    const was = this.busy;
    this.busy = was + 1;
    if (UI.read) await UI.read(o);
    else UI.say(o.text.replace(/\n/g, ' '), 2 + o.text.length / 16);
    this.busy = was;
  },
  // ───── something written down. A second reading may say more
  reading(l) {
    const text = l.then && this.test(l.then.needs) ? l.then.text : l.text;
    return text.replace(/<(\w+)>/g, (_, k) => this.word(k) || 'a space');
  },
  async read(id) {
    const l = this.get(id);
    if (!l) return;
    const text = this.reading(l);
    await this.paper({ id, kind: l.kind, title: l.title, text });
    if (id === 'bight.end') this.set('cut');
    this.moment('read:' + id, { wait: 0.8 });
    if (id === 'bight.end') this.end();
    Bus.emit('wasread', { id });
  },
  // you have the end of the line in your hand. When she has run out of words there is one thing to do with it
  end() {
    this.moment('cut');
    const p = G.player.pos.slice(),
      o = G.offer({
        p,
        r: 9,
        over: 1,
        face: false,
        text: () => (this.H['isa.cut.6'] && !this.run ? 'Pull twice' : null),
        run: () => {
          o.remove();
          Snd.play('lineTug', { p });
          Bus.emit('cue', { id: 'pullTwice' });
          this.moment('cut:two', { wait: 2.4 });
        },
      });
  },
  // which inscription stands here. '*' (or '*stone') leaves it to the story: one not yet read, and always the same one afterwards
  signAt(key, text, region) {
    if (this.L[text]) return text;
    if (text[0] !== '*') {
      console.warn('nothing is written under ' + text);
      text = '*';
    }
    if (this.S[key] && this.L[this.S[key]]) return this.S[key];
    const kind = text.slice(1),
      used = new Set(Object.values(this.S)),
      all = (this.M.read || []).filter(
        l => !l.fixed && (l.where === region || l.where === 'any') && (!kind || l.kind === kind) && this.test(l.needs),
      );
    if (!all.length) return kind ? this.signAt(key, '*', region) : null;
    const fresh = all.filter(l => !used.has(l.id) && !this.H[l.id]);
    return (this.S[key] = this.least(fresh.length ? fresh : all).id);
  },
  // a page of the log, found: read it, or fold it away. He will ask
  async page(id) {
    if (typeof Layer === 'undefined') return;
    const leaf = Logbook.leaves.find(l => 'page.' + l.key === id),
      was = App.paused;
    const busy = this.busy++;
    App.paused = true;
    Input.let();
    try {
      const read = await new Promise(done =>
        Layer.card({
          title: 'Wick’s missing page',
          say: leaf ? 'You found the ' + leaf.short + ' page. Return it to Wick at any of his tables.' : 'You can return this page to Wick.',
          acts: [
            { t: 'Read it', f: () => done(true) },
            { t: 'Put it away', f: () => done(false) },
          ],
          back: () => done(false),
        }),
      );
      if (read) await this.read(id);
    } finally {
      this.busy = busy;
      App.paused = was;
      App.last = performance.now();
    }
    Save.soon('page');
  },

  // ───── scenes. A string is a line, a number a silence; { cue } goes out on the Bus; { wait: x } holds until Story.cue(x);
  // { card } is white words on black; { pick } takes the first line that fits
  async scene(id) {
    this.busy++;
    this.drop();
    for (const s of this.scenes[id] || []) {
      if (typeof s === 'number') await G.pause(s);
      else if (typeof s === 'string') await this.tell(s);
      else if (s.pick) await this.tell(s.pick.find(k => this.test(this.L[k].needs)));
      else if (s.wait) await new Promise(r => (this.holds[s.wait] = r));
      else if (s.card) await (UI.black ? UI.black(this.L[s.card].text) : G.pause(5));
      else if (s.cue) Bus.emit('cue', { id: s.cue, scene: id });
    }
    this.busy--;
  },
  holds: {},
  cue(name) {
    Scenes.cue(name);
    const f = this.holds[name];
    delete this.holds[name];
    if (f) f();
  },
  async tell(id) {
    const l = id && this.get(id);
    if (!l) return;
    const secs = this.utter(l);
    if (UI.sub) UI.sub({ ...this.face(l), secs });
    else UI.say(l.text, secs);
    await G.pause(secs + 0.35);
  },
  // the bottom of the line: she says what there is to say, you pull once, twice or three times
  async ending() {
    await this.scene('bottom');
    const n = UI.pulls ? await UI.pulls() : 1;
    this.set('end', n);
    Save.now('end');
    await this.scene(['one', 'two', 'three'][n - 1]);
    return n;
  },
});

// ───── what stands about. Tide's rooms say when something is to be read ('read') or somebody is there ('npc')
{
  const S = Story,
    DO = {
      wick: () => (S.F['wick.met'] ? 'Sit down with Wick' : 'Knock'),
      corrow: () => (Ferry.quiet() ? 'Check the empty basket' : 'Ring Corrow’s bell'),
    };
  Bus.on('read', ({ text, node, i }) => {
    const id = S.signAt(`${node.region || G.region}:${node.id}:${i}`, text || '*', node.region || G.region);
    if (id) S.read(id);
  });
  Bus.on('npc', ({ id, p, out }) => {
    if (!DO[id]) return;
    // Another creature can wake up while the player is choosing a reply.
    // Keep the usual scene protection until the last answer has closed.
    const o = G.offer({
      p, r: 2.8, over: 1, text: DO[id],
      async run() {
        if (id === 'corrow') {
          if (Ferry.quiet()) return UI.note({ icon: 'ear', title: 'Corrow has moved on', text: 'You can ring his bell in another region, where you see three amber lights.' });
          Snd.play('bell', { p, r: 1.7, v: 0.45 });
        }
        Input.let();
        const cut = G.cut;
        G.cut = true;
        try {
          await S.talk(id);
        } finally {
          G.cut = cut;
        }
      },
    });
    if (out) out.push(() => o.remove());
  });
  // the fixed level has places of its own
  let own = [];
  Bus.on('region', ({ id }) => {
    for (const o of own) o.remove();
    own = ((S.fixed || {})[id] || []).map(([k, x, z, r, when]) =>
      G.offer({ p: [x, World.land(x, z), z], r, text: () => (S.test(when) ? 'Read' : null), run: () => S.read(k) }),
    );
  });
  Bus.on('cue', ({ id }) => {
    if (id === 'whistleWrong') S.set('corrow.at', G.region);
    if (id === 'corrowSees' && typeof Growth !== 'undefined') Growth.give('ticket');
  });
}

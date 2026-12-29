









const Voice = {
  WORDS: {
    'isa.begin.1': 'There you are. [0.5] I\u2019ve got your weight.',
    'isa.begin.2': 'Up you get, Kit. One fathom. You could stand up in it.',
    'isa.begin.3': 'You\u2019re light today. [0.4] Did you eat?',
    'isa.teach.sea': 'That\u2019s the sea, over your head. It\u2019s not safe, but it\u2019s high.',
    'isa.teach.lamp': 'There\u2019s a lamp gone out by you. Light it, would you. I like to know where you\u2019ve been.',
    'isa.teach.atk': 'Three blows, then breathe. Everyone who tried for four is still down there.',
    'isa.teach.roll': 'When it swings, be somewhere else. Go under the arm, not away from it.',
    'isa.teach.heavy': 'If it won\u2019t be told, drop the anchor on it.',
    'isa.teach.flare': 'Lift the lamp as the blow comes. Not before. As. They can\u2019t bear to be looked at.',
    'isa.teach.ripo': 'It\u2019s open. Go in.',
    'isa.teach.heal': 'You\u2019re leaking. Drink some of the light. Small sips, it\u2019s alive.',
    'isa.teach.lock': 'Keep your eye on the one. The rest will introduce themselves.',
    'isa.teach.cast': 'Throw the anchor. If it bites, haul. If it\u2019s bigger than you, it\u2019ll haul you.',
    'isa.teach.nacre': 'That\u2019s nacre. It\u2019s what a thing puts round a hurt it can\u2019t get out.',
    'isa.stair.signals': 'You know the signals. One pull, more line. Two, talk to me. Three, haul away. [0.9] None, I cut.',
  },
  ix: null,
  packs: {},
  buf: new Map(),
  now: null,

  NEED: {
    title: ['shoal'],
    shoal: ['shoal', 'line'],
    bight: ['bight', 'after'],
    ossuary: ['ossuary', 'after'],
    unsounded: ['unsounded', 'after'],
  },
  async bytes(f) {
    const own = document.getElementById('file:voice/' + f);
    if (own) {
      const s = atob(own.textContent.replace(/\s+/g, '')),
        u = new Uint8Array(s.length);
      for (let i = 0; i < u.length; i++) u[i] = s.charCodeAt(i);
      return u;
    }
    for (let k = 0; ; k++)
      try {
        const r = await fetch((window.DEV ? 'build/voice/ship/' : 'voice/') + f);
        if (!r.ok) throw Object.assign(new Error(f + ' ' + r.status), { gone: r.status === 404 });
        return new Uint8Array(await r.arrayBuffer());
      } catch (e) {
        if (e.gone || k > 3 || location.protocol === 'file:') throw e;
        await new Promise(r => setTimeout(r, 1200 * (k + 1)));
      }
  },
  open() {
    return (this.opening =
      this.opening ||
      this.bytes('index.json')
        .then(b => {
          const index = JSON.parse(new TextDecoder().decode(b));

          const lines = index.lines;
          if (lines['isa.shoal.signals']) lines['isa.stair.signals'] ||= lines['isa.shoal.signals'];
          for (const id in this.WORDS) if (this.text(id) !== this.WORDS[id]) delete lines[id];
          return (this.ix = index);
        })
        .catch(() => null));
  },
  async load(name) {
    await this.open();
    if (!this.ix || !this.ix.packs[name]) return null;
    const old = this.packs[name];
    if (old && old.state !== 'lost') return old.p;
    const k = (this.packs[name] = { state: 'loading', bin: null });
    k.p = this.bytes(name + '.bin').then(
      b => {
        k.bin = b;
        k.state = 'ready';
        return k;
      },
      () => {
        k.state = 'lost';
        return null;
      },
    );
    return k.p;
  },

  place(id) {
    const cut = typeof Story !== 'undefined' && Story.flag && Story.flag('cut');
    const want = this.NEED[id] || [id, cut ? 'after' : 'line'];
    if (cut && !want.includes('after')) want.push('after');
    this.want = want;
    let p = Promise.resolve();
    for (const n of want) p = p.then(() => this.load(n));
    for (const n in this.packs) if (!want.includes(n) && this.packs[n].state === 'ready' && n !== 'line') delete this.packs[n];
    return p;
  },
  text(id) {
    const l = typeof Story !== 'undefined' && Story.L ? Story.L[id] : null;
    return l ? l.raw || l.text || '' : '';
  },

  guess(t) {
    const quiet = (t.match(/\[([\d.]+)\]/g) || []).reduce((a, x) => a + parseFloat(x.slice(1)), 0);
    return (
      0.5 +
      quiet +
      t
        .replace(/\[[\d.]+\]/g, '')
        .split(/\s+/)
        .filter(Boolean).length *
        0.36
    );
  },
  len(id) {
    const r = this.ix && this.ix.lines[id];
    return r ? r[3] / 1000 : this.guess(this.text(id));
  },
  parts(id) {
    const raw = this.text(id),
      r = this.ix && this.ix.lines[id],
      show = t => (typeof Story !== 'undefined' && Story.shown ? Story.shown(t) : t).trim(),
      T = raw.split(/\s*\[[\d.]+\]\s*/);
    if (r && r[4] && r[4].length === T.length * 2)
      return T.map((t, i) => ({ text: show(t), at: r[4][i * 2] / 1000, dur: (r[4][i * 2 + 1] - r[4][i * 2]) / 1000 }));
    const P = (raw.match(/\[([\d.]+)\]/g) || []).map(x => parseFloat(x.slice(1)));
    let at = 0;
    return T.map((t, i) => {
      const dur = this.guess(t),
        o = { text: show(t), at, dur };
      at += dur + (P[i] || 0);
      return o;
    });
  },

  ready(id) {
    const r = this.ix && this.ix.lines[id],
      k = r && this.packs[r[0]];
    if (!k || k.state !== 'ready' || !Snd.ctx || !Snd.decode) return Promise.resolve(null);
    let b = this.buf.get(id);
    if (!b) {
      b = Snd.decode(k.bin.subarray(r[1], r[1] + r[2]));
      this.buf.set(id, b);
      if (this.buf.size > 6) this.buf.delete(this.buf.keys().next().value);
    }
    return b;
  },
  say(id, o = {}) {
    const dur = this.len(id),
      t = performance.now(),
      me = { id, t, dur, h: null, off: false };
    this.hush(0.12);
    this.now = me;
    const r = this.ix && this.ix.lines[id];
    if (r && !this.packs[r[0]]) this.load(r[0]);
    const go = b => {

      if (!b || me.off || performance.now() - t > 450) return;
      me.t = performance.now();
      me.h = Snd.say(b, { ...o, placed: true });
    };
    const k = r && this.packs[r[0]];
    if (k && k.state === 'loading') k.p.then(() => this.ready(id)).then(go);
    else this.ready(id).then(go);
    return dur;
  },
  left() {
    const n = this.now;
    return n && !n.off ? Math.max(0, n.dur - (performance.now() - n.t) / 1000) : 0;
  },
  hush(s) {
    const n = this.now;
    if (!n || n.off) return;
    n.off = true;
    if (n.h && n.h.stop) n.h.stop(s);
  },
  loud() {
    const n = this.now,
      r = n && !n.off && this.ix && this.ix.lines[n.id];
    if (!r || !r[5]) return 0;
    const x = ((performance.now() - n.t) / 1000) * 12,
      i = Math.floor(x),
      at = j => (j < 0 || j >= r[5].length ? 0 : (r[5].charCodeAt(j) - 48) / 42);
    return i < 0 ? 0 : at(i) + (at(i + 1) - at(i)) * (x - i);
  },
};
Bus.on('title', () => Voice.place('title'));
Bus.on('begin', () => Voice.place('shoal'));
Bus.on('region', d => d && d.id && Voice.place(d.id));

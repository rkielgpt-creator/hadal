// ───────────────────────── voices: every recorded line, kept in packs by place ─────────────────────────
//   Voice.say(id, {p, v})   speaks a line and returns its length in seconds. The answer is the same when sound is off, when the line has
//                           not been recorded yet and when its pack is still on the way, so a subtitle can always trust it
//   Voice.parts(id)         [{text, at, dur}, …], one for each side of a [pause]: show each when it is said, or the screen spoils the joke
//   Voice.loud()            0..1, how loud whoever is speaking is at this moment: for a mask, a lamp, a throat
//   Voice.left()            seconds until the voice is finished, 0 when nobody is speaking.   Voice.hush(s) fades it out
//   Voice.stamp(text)       eight letters that stand for the words of a line. A recording is played only while the script still says the same,
//                           so rewriting a line silences its old voice and the subtitle stands alone, until somebody records it again
// Recordings are made by tools/voice/record.py from the script itself and packed by tools/prepare.py: an index.json and one .bin of small mp3s for
// each pack. They come already placed (down the rope), so Snd only pans, ducks and sets the level. docs/VOICE.md has the rest.
const Voice = {
  ix: null, // { packs: { shoal: { size } }, lines: { id: [pack, at, bytes, ms, [start, end, start, end…] in ms, loudness, stamp] } }
  packs: {}, // name → { state: 'loading' | 'ready' | 'lost', p, bin }
  buf: new Map(), // the last few lines decoded
  now: null,
  // what each place needs. 'line' is Isaude anywhere before the line is found cut, 'after' is the same voice afterwards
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
          for (const id in index.lines) if (index.lines[id][6] !== this.stamp(this.text(id))) delete index.lines[id];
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
  // bring what a place needs, let go of the places behind
  place(id) {
    const cut = typeof Story !== 'undefined' && Story.flag && Story.flag('cut');
    const want = this.NEED[id] || (cut ? [id, 'after'] : [id, 'line', 'shoal']); // a lesson can come up anywhere, for somebody who skipped the first shore
    if (cut && !want.includes('after')) want.push('after');
    this.want = want;
    let p = Promise.resolve();
    for (const n of want) p = p.then(() => this.load(n)); // one after another: the picture comes first
    for (const n in this.packs) if (!want.includes(n) && this.packs[n].state === 'ready' && n !== 'line') delete this.packs[n];
    return p;
  },
  text(id) {
    const l = typeof Story !== 'undefined' && Story.L ? Story.L[id] : null;
    return l ? l.raw || l.text || '' : '';
  },
  stamp(text) {
    let h = 0x811c9dc5;
    for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 0x01000193);
    return (h >>> 0).toString(16).padStart(8, '0');
  },
  // seconds a line would take if nobody has recorded it: about two and a half words a second, and the silences as written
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
  // decoded ahead of time, a line starts without the tenth of a second a phone needs to unfold it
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
      // a voice that comes late talks over the next thing, so better not at all
      if (!b || me.off || performance.now() - t > 450) return;
      me.t = performance.now();
      me.h = Snd.say(b, { ...o, placed: true, v: 1.15 * (o.v ?? 1) }); // a little over the sea and the music, as measured in the opening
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

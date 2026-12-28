// ───────────────────────── saving: three descents, each kept twice in every cupboard the browser offers ─────────────────────────
// Whoever remembers something hands in a part, at any time, from any file:
//   Save.part('world', { save() { return obj }, load(obj) {}, fresh() {}, v: 2, up(obj, from) { return obj }, card() { return { place } }, order: 0 })
// A descent is one line of text with a fingerprint. Every cupboard (IndexedDB and localStorage; memory when both are refused) has two
// shelves for it. The staler shelf is written, read back and compared, and only then does it count. The newest shelf that reads true
// wins, so being cut off half way costs a few steps and never the descent. docs/UI.md says the rest.
const Save = (() => {
  const V = 1, // layout of a descent; when it changes, add UP[old] and old saves are carried forward
    UP = {},
    SLOTS = 3,
    PRE = 'hadal.';
  const sum = s => {
    let a = 0xdeadbeef,
      b = 0x41c6ce57;
    for (let i = 0; i < s.length; i++) {
      const c = s.charCodeAt(i);
      a = Math.imul(a ^ c, 2654435761);
      b = Math.imul(b ^ c, 1597334677);
    }
    a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909);
    b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909);
    return (4294967296 * (2097151 & b) + (a >>> 0)).toString(36);
  };
  // plain ASCII, so that no mail program, chat or page can bend it on the way
  const seal = body => {
    const t = JSON.stringify(body).replace(/[<\u007f-\uffff]/g, c => '\\u' + c.charCodeAt(0).toString(16).padStart(4, '0'));
    return `HADAL ${V} ${sum(t)} ${t.length}\n${t}`;
  };
  const unseal = text => {
    const m = /^\uFEFF?\s*HADAL (\d+) ([0-9a-z]+) (\d+)\s+/.exec((text || '').slice(0, 80));
    if (!m) return { why: 'strange' };
    if (+m[1] > V) return { why: 'newer' };
    const t = text.slice(m[0].length, m[0].length + +m[3]);
    if (t.length < +m[3]) return { why: 'cut' };
    if (sum(t) !== m[2]) return { why: 'damaged' };
    try {
      let b = JSON.parse(t);
      for (let v = +m[1]; v < V; v++) if (UP[v]) b = UP[v](b);
      return b && b.parts && b.run ? { body: b } : { why: 'strange' };
    } catch (e) {
      return { why: 'damaged' };
    }
  };

  // ── cupboards: get, set, del over plain text. `now` means the answer comes at once, which matters while the page is closing
  const cupLocal = () => {
    try {
      const s = window.localStorage;
      s.setItem(PRE + 'try', '1');
      if (s.getItem(PRE + 'try') !== '1') return null;
      s.removeItem(PRE + 'try');
      return { name: 'local', now: 1, get: k => s.getItem(PRE + k), set: (k, t) => s.setItem(PRE + k, t), del: k => s.removeItem(PRE + k) };
    } catch (e) {
      return null;
    }
  };
  const cupMemory = () => {
    const m = new Map();
    return { name: 'memory', now: 1, get: k => (m.has(k) ? m.get(k) : null), set: (k, t) => m.set(k, t), del: k => m.delete(k) };
  };
  const cupBase = () => {
    let db = null;
    const open = () =>
      new Promise((yes, no) => {
        const r = window.indexedDB.open('hadal', 1);
        r.onupgradeneeded = () => r.result.createObjectStore('kv');
        r.onerror = () => no(r.error || new Error('refused'));
        r.onsuccess = () => {
          db = r.result;
          db.onversionchange = () => {
            db.close();
            db = null;
          };
          db.onclose = () => (db = null);
          yes(db);
        };
      });
    const once = async (mode, f) => {
      const d = db || (await open());
      return new Promise((yes, no) => {
        const t = d.transaction('kv', mode, { durability: 'strict' }),
          q = f(t.objectStore('kv'));
        t.oncomplete = () => yes(q.result);
        t.onerror = t.onabort = () => no(t.error || new Error('refused'));
      });
    };
    // phones drop the connection of a page that slept; a second try opens it again
    const tx = (mode, f) =>
      once(mode, f).catch(() => {
        try {
          db && db.close();
        } catch (e) {}
        db = null;
        return once(mode, f);
      });
    return open().then(() => ({
      name: 'base',
      get: async k => {
        const v = await tx('readonly', s => s.get(k));
        return v === undefined ? null : v;
      },
      set: (k, t) => tx('readwrite', s => s.put(t, k)),
      del: k => tx('readwrite', s => s.delete(k)),
    }));
  };

  const S = {
    V,
    SLOTS,
    UP,
    seal,
    unseal,
    parts: {},
    cups: [],
    slots: [null, null, null], // the newest true body of each descent
    live: -1, // the descent being played, -1 on the title
    secs: 0, // time played, counted by the interface
    pic: null, // a small picture of the last beacon, a data: address
    carried: null, // a descent brought inside this very file that found no empty place
    from: -1, // the slot the descent inside this file went to: the one to continue
    notes: {},

    // ── parts
    part(name, p) {
      p.name = name;
      p.v = p.v || 1;
      S.parts[name] = p;
      if (S.live >= 0) feed(p); // arrived late: catch up
      return p;
    },
    // ── playing
    begin(i) {
      const old = S.slots[i];
      if (old) bury(old.run);
      Object.assign(S, { live: i, run: newRun(), made: Date.now(), secs: 0, seq: old ? old.seq : 0, had: {}, lost: {}, pic: null });
      for (const p of ordered()) feed(p);
      say('slots');
    },
    resume(i) {
      const b = S.slots[i];
      if (!b) return false;
      Object.assign(S, {
        live: i,
        run: b.run,
        made: b.made,
        secs: b.secs || 0,
        seq: b.seq,
        had: b.parts,
        lost: b.lost || {},
        pic: (b.card && b.card.pic) || null,
      });
      for (const p of ordered()) feed(p);
      return true;
    },
    // back on the title: nothing more is written until a descent is chosen
    async leave(why) {
      await S.now(why || 'leave');
      S.live = -1;
      say('slots');
    },
    // Everything is gathered at once, so what is kept belongs together. Answers true once it is safely on a shelf.
    now(why = '') {
      if (S.live < 0) return Promise.resolve(false);
      clearTimeout(S.soonT);
      S.soonT = 0;
      const i = S.live;
      return write(i, gather(why)).then(ok => {
        Bus.emit('saved', { slot: i, why, ok });
        return ok;
      });
    },
    // the same, a moment later and only once, for things that come in bursts
    soon(why = '', ms = 350) {
      if (S.live < 0 || S.soonT) return;
      S.soonT = setTimeout(() => {
        S.soonT = 0;
        S.now(why);
      }, ms);
    },
    // ── descents as things: keep, bring, let go
    text(i) {
      if (i === S.live) S.slots[i] = gather('copy');
      return S.slots[i] ? seal(S.slots[i]) : null;
    },
    // puts a body (from a file) into a place; the caller has already asked if something was there
    async put(i, body) {
      const old = S.slots[i];
      if (old && old.run !== body.run) bury(old.run);
      dig(body.run);
      return write(i, { ...body, seq: Math.max(body.seq || 0, old ? old.seq : 0) + 1 });
    },
    async forget(i) {
      const old = S.slots[i];
      S.slots[i] = null;
      if (S.live === i) S.live = -1;
      if (S.from === i) S.from = -1;
      if (old) bury(old.run);
      say('slots');
      for (const c of S.cups)
        for (const h of 'ab')
          try {
            await c.del('s' + i + h);
          } catch (e) {}
    },
    // the descent that "Continue" means
    best() {
      if (S.from >= 0 && S.slots[S.from]) return S.from;
      let b = -1;
      S.slots.forEach((s, i) => {
        if (s && (b < 0 || s.at > S.slots[b].at)) b = i;
      });
      return b;
    },
    empty: () => S.slots.findIndex(s => !s),
    // is anything here going to outlive the page?
    get lasting() {
      return S.cups.some(c => c.name !== 'memory' && !c.full);
    },
    // ── small things that belong to the device and not to a descent (settings)
    note(k, v) {
      if (v === undefined) return S.notes[k];
      S.notes[k] = v;
      const t = JSON.stringify(v);
      for (const c of S.cups)
        try {
          const r = c.set('n.' + k, t);
          if (r && r.catch) r.catch(() => {});
        } catch (e) {}
    },
  };

  const newRun = () => Date.now().toString(36) + '-' + Math.floor(Math.random() * 1e9).toString(36),
    say = what => Bus.emit('saves', what),
    ordered = () => Object.values(S.parts).sort((a, b) => (a.order || 0) - (b.order || 0)),
    copy = o => JSON.parse(JSON.stringify(o)),
    fault = (p, what, e) => console.error(`[save] ${p.name} could not ${what}:`, (e && e.stack) || e);
  // hands one part its share of the descent, or a clean start
  function feed(p) {
    const d = S.had[p.name];
    if (d)
      try {
        let [v, o] = copy(d);
        if (v < p.v && p.up) o = p.up(o, v);
        if (p.load) p.load(o);
        return;
      } catch (e) {
        fault(p, 'load', e);
        S.lost[p.name] = d; // kept beside, in case a later version can read it
      }
    try {
      if (p.fresh) p.fresh();
    } catch (e) {
      fault(p, 'start fresh', e);
    }
  }
  function gather(why) {
    const parts = { ...S.had }, // shares of parts this version does not know travel along untouched
      card = {};
    for (const p of ordered())
      try {
        const o = p.save ? p.save() : undefined;
        if (o !== undefined) parts[p.name] = [p.v, copy(o)];
        if (p.card) Object.assign(card, p.card());
      } catch (e) {
        fault(p, 'save', e);
      }
    if (S.pic) card.pic = S.pic;
    S.had = parts;
    const b = { hadal: V, run: S.run, seq: ++S.seq, made: S.made, at: Date.now(), secs: Math.round(S.secs), why, card, parts };
    if (Object.keys(S.lost).length) b.lost = S.lost;
    return b;
  }

  // ── writing
  const other = (c, i) => 's' + i + (c.good[i] === 'a' ? 'b' : 'a');
  const shelve = (c, i, k, seq) => {
    c.good[i] = k.slice(-1);
    c.seq[i] = seq;
    c.full = 0;
  };
  function write(i, body) {
    const text = seal(body);
    S.slots[i] = body;
    if (S.live === i) S.seq = body.seq;
    const jobs = [];
    let held = 0;
    for (const c of S.cups)
      if (c.now)
        try {
          const k = other(c, i);
          c.set(k, text);
          if (c.get(k) !== text) throw new Error('did not hold');
          shelve(c, i, k, body.seq);
          held++;
        } catch (e) {
          c.full = 1;
        }
      else {
        c.todo[i] = [text, body.seq];
        jobs.push(drain(c).then(() => (held += c.full ? 0 : 1)));
      }
    say('slots');
    return Promise.all(jobs).then(() => held > 0);
  }
  // one write at a time in a cupboard; if several wait for the same place only the last is worth writing
  function drain(c) {
    if (c.busy) return c.busy;
    return (c.busy = (async () => {
      for (let i; (i = Object.keys(c.todo)[0]) !== undefined;) {
        const [text, seq] = c.todo[i],
          k = other(c, i);
        delete c.todo[i];
        try {
          await c.set(k, text);
          if ((await c.get(k)) !== text) throw new Error('did not hold');
          shelve(c, +i, k, seq);
        } catch (e) {
          c.full = 1;
        }
      }
      c.busy = null;
    })());
  }
  // descents that were let go must not float up again from a cupboard that was locked that day
  const graves = () => S.notes.graves || {},
    bury = run => S.note('graves', { ...graves(), [run]: Date.now() }),
    dig = run => {
      if (!graves()[run]) return;
      const g = { ...graves() };
      delete g[run];
      S.note('graves', g);
    };

  // ── opening
  const slow = (p, ms) => Promise.race([p, new Promise((_, no) => setTimeout(() => no(new Error('too slow')), ms))]);
  async function survey(c) {
    Object.assign(c, { good: ['b', 'b', 'b'], seq: [0, 0, 0], todo: {}, full: 0 });
    for (const k of ['graves', 'opt'])
      try {
        const v = JSON.parse(await c.get('n.' + k));
        if (v) S.notes[k] = k === 'graves' ? { ...v, ...S.notes[k] } : S.notes[k] || v;
      } catch (e) {}
    for (let i = 0; i < SLOTS; i++)
      for (const h of 'ab') {
        const b = unseal(await c.get('s' + i + h)).body;
        if (!b) continue;
        if (b.seq > c.seq[i]) {
          c.seq[i] = b.seq;
          c.good[i] = h;
        }
        if (graves()[b.run]) continue;
        if (i === S.live) {
          // a cupboard that opened late holds another descent in the place being played: move it aside, then stay ahead of it
          if (b.run !== S.run) aside(b);
          S.seq = Math.max(S.seq, b.seq);
          continue;
        }
        const s = S.slots[i];
        if (!s || b.seq > s.seq || (b.seq === s.seq && b.at > s.at)) S.slots[i] = b;
      }
    S.cups.push(c);
    say('slots');
  }
  const aside = b => {
    if (S.slots.some(s => s && s.run === b.run)) return;
    const f = S.slots.findIndex((s, i) => !s && i !== S.live);
    if (f < 0) S.carried = b;
    else S.put(f, b);
  };
  const localCup = cupLocal();
  // settings are wanted before anything else, so they are read at once
  if (localCup)
    try {
      S.notes.opt = JSON.parse(localCup.get('n.opt')) || undefined;
    } catch (e) {}
  S.ready = (async () => {
    if (localCup) await survey(localCup);
    // our own apps lend a real folder (window.HOST, see docs/RELEASE.md); otherwise the browser's database.
    // Refused, or asleep: if it wakes later it is still read and used
    const host = window.HOST && window.HOST.store,
      read = (async () =>
        host ? { name: 'host', get: k => host.get(PRE + k), set: (k, t) => host.set(PRE + k, t), del: k => host.del(PRE + k) } : cupBase())().then(
        survey,
      );
    read.catch(() => {});
    try {
      await slow(read, 3000);
    } catch (e) {}
    if (!S.cups.length) await survey(cupMemory());
    if (document.readyState === 'loading') await new Promise(r => document.addEventListener('DOMContentLoaded', r, { once: true }));
    inside();
    // a cupboard that missed the last write gets it now
    for (const c of S.cups)
      S.slots.forEach((b, i) => {
        if (b && c.seq[i] < b.seq && !c.now) {
          c.todo[i] = [seal(b), b.seq];
          drain(c);
        }
      });
    return S;
  })();
  // the whole game can carry a descent inside its own file
  function inside() {
    [...document.querySelectorAll('#hadal-save')].forEach((e, n) => {
      const b = unseal(e.textContent.trim()).body;
      if (!b) return;
      const at = () => S.slots.findIndex(s => s && s.run === b.run),
        i = at();
      if (i < 0) aside(b);
      else if ((S.slots[i].secs || 0) < (b.secs || 0)) S.put(i, b);
      if (!n) S.from = at(); // the first is the one to go on with
    });
  }

  // ── when to write without being asked
  for (const ev of ['kindle', 'rest', 'room', 'region', 'pickup', 'lit', 'respawn', 'death', 'raise']) Bus.on(ev, () => S.soon(ev), 100);
  Bus.on('boss', b => b && b.phase === 'end' && S.soon('boss', 1200), 100);
  if (typeof document !== 'undefined' && document.addEventListener) {
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') S.now('away');
    });
    addEventListener('pagehide', () => S.now('away'));
  }
  return S;
})();

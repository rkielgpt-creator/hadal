


const Assets = {
  all: {},
  packs: {},

  load(name, o = {}) {
    const old = this.packs[name];
    if (old && old.state !== 'lost') return old.p;
    const k = (this.packs[name] = { name, state: 'loading', names: [], off: false, keep: !!o.keep });
    k.p = Work.add(this.unfold(k), o.now ? 0 : 1).then(
      () => {
        if (!k.off) k.state = 'ready';
        return k;
      },
      e => {
        const was = k.off;
        this.empty(k);
        k.state = 'lost';
        if (e.missing) this.gone[name] = 1;
        else if (!was) App.note(e.message);
        throw e;
      },
    );
    k.p.catch(() => {});
    return k.p;
  },
  *unfold(k) {
    let { meta, bin, pics } = yield* Files.pack(k.name);

    for (let i = 0; Files.dev && i < 5 && Object.values(meta).some(m => m && m.len && m.off + m.len > bin.length); i++) {
      yield Files.wait(2);
      ({ meta, bin } = yield* Files.pack(k.name));
    }
    const light = (meta['~thin'] || { of: {} }).of;
    for (const n in meta) {
      if (k.off) return;
      if (n[0] === '~' || n.endsWith('.half')) continue;
      const m = meta[n];
      let v = m;
      if (m && m.v && m.len) {
        const d = yield* meshSteps(bin, m);
        if (light[n]) yield* Thin.fit(d, light[n], bin);
        if (k.off) return;
        v = new Mesh(d, true);
        Lying.keep(v, d, n, n === 'terrain');
      } else if (m && m.jpg) {
        const [x, b] = yield pics[n];
        v = yield* x.endsWith('.astc') ? Picture.pressed(b) : Picture.unpack(b, meta[x], R.q > 1 ? meta[x].size : m.size >> 1);
        if (k.off) return v && v.free();
      }
      if (n in this.all) console.warn(`"${n}" is in two packs; the one from ${k.name} wins`);
      this.all[n] = v;
      k.names.push(n);
      yield;
    }
    for (const n in meta) if (meta[n] && meta[n].v && meta[n].map) this.all[n].pic = this.all[meta[n].map];
    if (k.keep) {
      k.meta = meta;
      k.bin = bin;
    }
  },
  empty(k) {
    k.off = true;
    for (const n of k.names) {
      const v = this.all[n];
      if (v instanceof Mesh || v instanceof Picture) v.free();
      delete this.all[n];
    }
    k.names.length = 0;
    k.meta = k.bin = null;
  },
  get(n) {
    if (!(n in this.all)) console.warn('nothing called ' + n + ' is loaded');
    return this.all[n];
  },

  want(names) {
    let all = true;
    for (const n of names) {
      const k = this.packs[n];
      if (k && k.state === 'ready') continue;
      all = false;
      if (!k || k.state === 'lost') this.load(n, { now: true });
      else if (k.order) k.order = 0;
    }
    return all;
  },
  gone: {},
  absent(n) {
    return !!this.gone[n] || !Files.has(Files.key(n));
  },
  ready(names) {
    return [].concat(names).every(n => this.packs[n] && this.packs[n].state === 'ready');
  },
  drop(name) {
    const k = this.packs[name];
    if (!k) return;
    delete this.packs[name];
    this.empty(k);
  },

  only(names) {
    for (const n in this.packs) if (!names.includes(n)) this.drop(n);
  },

  async stream(names) {
    for (const n of names) await this.load(n).catch(() => {});
  },

  async idle() {
    for (;;) {
      const l = Object.values(this.packs).filter(k => k.state === 'loading');
      if (!l.length && !Work.q.length && !Work.waiting) return;
      await Promise.all(l.map(k => k.p.catch(() => {})));
      await Files.wait(0);
    }
  },
};

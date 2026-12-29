// ───────────────────────── baked things: loaded by the pack, asked for by name, let go of again ─────────────────────────
// A pack is one baker's output, build/<pack>.json + .bin. `await Assets.load('foe_gleaner')`, then Assets.get('gleaner') is a Mesh (or the
// plain value the baker wrote). Names must be unique across the game. Assets.drop(pack) returns the memory, the graphics card's included.
const Assets = {
  all: {}, // name → Mesh or value; this is the `assets` that creatures are made with
  packs: {}, // pack → { name, state: 'loading' | 'ready' | 'lost', names, p, meta, bin }
  // o.now: somebody is waiting for it. o.keep: hold on to the raw bytes as well (World reads its ground from them)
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
    k.p.catch(() => {}); // whoever asked hears about it; nobody else needs to
    return k.p;
  },
  *unfold(k) {
    let { meta, bin, pics } = yield* Files.pack(k.name);
    // on this machine a pack may be in the middle of being baked: wait for the whole of it
    for (let i = 0; Files.dev && i < 5 && Object.values(meta).some(m => m && m.len && m.off + m.len > bin.length); i++) {
      yield Files.wait(2);
      ({ meta, bin } = yield* Files.pack(k.name));
    }
    const light = (meta['~thin'] || { of: {} }).of;
    for (const n in meta) {
      if (k.off) return;
      if (n[0] === '~' || n.endsWith('.half')) continue; // the picture before it, at half the size: Files.pack has chosen between them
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
    k.off = true; // a load still under way stops at its next step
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
  // are these here? If not they are sent for, again and again if need be. For callers that ask once a frame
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
  gone: {}, // packs nobody has baked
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
  // lets go of everything but these
  only(names) {
    for (const n in this.packs) if (!names.includes(n)) this.drop(n);
  },
  // one after the other, in the background; a pack that is lost does not stop the rest
  async stream(names) {
    for (const n of names) await this.load(n).catch(() => {});
  },
  // when nothing is on its way any more
  async idle() {
    for (;;) {
      const l = Object.values(this.packs).filter(k => k.state === 'loading');
      if (!l.length && !Work.q.length && !Work.waiting) return;
      await Promise.all(l.map(k => k.p.catch(() => {})));
      await Files.wait(0);
    }
  },
};

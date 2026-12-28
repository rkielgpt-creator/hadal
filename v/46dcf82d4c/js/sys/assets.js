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
    const { meta, bin } = yield* Files.pack(k.name);
    for (const n in meta) {
      if (k.off) return;
      const m = meta[n];
      let v = m;
      if (m && m.v && m.len) {
        const d = yield* meshSteps(bin, m);
        if (k.off) return;
        v = new Mesh(d);
      }
      if (n in this.all) console.warn(`"${n}" is in two packs; the one from ${k.name} wins`);
      this.all[n] = v;
      k.names.push(n);
      yield;
    }
    if (k.keep) {
      k.meta = meta;
      k.bin = bin;
    }
  },
  empty(k) {
    k.off = true; // a load still under way stops at its next step
    for (const n of k.names) {
      const v = this.all[n];
      if (v instanceof Mesh) v.free();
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
  // ───── sounds: short ones come in a bundle, { meta: { name: [seconds, loop] }, sfx: { name: bytes } }; loops come one by one from Files.bytes
  async sounds(pack = 'sounds') {
    if (Files.dev) {
      const meta = await Files.json('snd/meta', 'build/snd/meta.json'),
        sfx = {};
      await Promise.all(
        Object.keys(meta)
          .filter(n => !Snd.lay || !(n in Snd.lay))
          .map(async n => (sfx[n] = await Files.bytes('audio/' + n + '.mp3'))),
      );
      return { meta, sfx };
    }
    const j = await Files.json('data/' + pack + '.json'),
      b = await Work.add(unb64(j.z)),
      sfx = {};
    for (const k in j.at) sfx[k] = b.subarray(j.at[k][0], j.at[k][0] + j.at[k][1]);
    return { meta: j.meta, sfx };
  },
};

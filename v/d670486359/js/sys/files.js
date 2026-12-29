// ───────────────────────── the game's files, wherever this edition keeps them ─────────────────────────
// While we work on it they lie in build/. On the web tools/build.py packs them into data/ and audio/. The one-file edition carries the
// same packed files inside the page. Everybody asks here, by the packed name, and never needs to know which it was.
const SIZES = {"data/abbess.json": 1590937, "data/common.json": 149819, "data/env.json": 2353415, "data/env_kelp.json": 1536599, "data/env_parish.json": 1588889, "data/foe_chorister.json": 706943, "data/foe_ebb.json": 2562110, "data/foe_hermit.json": 960623, "data/foe_hollow.json": 2472613, "data/foe_mourner.json": 830281, "data/hero.json": 1967242, "audio/amb_kelp.bin": 164736, "audio/amb_ossuary.bin": 151776, "audio/amb_parish.bin": 286296, "audio/amb_shoal.bin": 174912, "audio/amb_unsounded.bin": 197208, "audio/amb_vents.bin": 148656, "audio/core.bin": 1026288, "audio/ebb_1a.mp3": 89952, "audio/ebb_1b.mp3": 90672, "audio/ebb_2a.mp3": 109272, "audio/ebb_2b.mp3": 109032, "audio/foe_abbess.bin": 449424, "audio/foe_chorister.bin": 200496, "audio/foe_deacon.bin": 149592, "audio/foe_ebb.bin": 308760, "audio/foe_fencer.bin": 139368, "audio/foe_flenser.bin": 173544, "audio/foe_gleaner.bin": 150168, "audio/foe_hermit.bin": 132672, "audio/foe_hollow.bin": 109512, "audio/foe_hound.bin": 114240, "audio/foe_mourner.bin": 160752, "audio/foe_penitent.bin": 134760, "audio/foe_unlit.bin": 100176, "audio/foe_widow.bin": 103536, "audio/hermit_a.mp3": 134784, "audio/hermit_b.mp3": 135216, "audio/index.json": 52086, "audio/ir_bone.mp3": 20952, "audio/ir_forest.mp3": 7128, "audio/ir_foundry.mp3": 14256, "audio/ir_nave.mp3": 16200, "audio/ir_open.mp3": 9504, "audio/ir_void.mp3": 25704, "audio/kelp_amb.mp3": 146472, "audio/kit_hands.bin": 29376, "audio/kit_hull.bin": 51984, "audio/kit_skin.bin": 38664, "audio/kit_veil.bin": 42984, "audio/moments.bin": 518568, "audio/ondrel_1a.mp3": 179064, "audio/ondrel_1b.mp3": 179064, "audio/ondrel_2a.mp3": 117192, "audio/ondrel_2b.mp3": 117072, "audio/ossuary_amb.mp3": 150432, "audio/parish_amb.mp3": 156432, "audio/parish_bed.mp3": 135672, "audio/parish_f1.mp3": 65352, "audio/parish_f2.mp3": 65832, "audio/parish_h1.mp3": 65472, "audio/parish_h2.mp3": 65952, "audio/parish_lean.mp3": 77352, "audio/parish_say1.mp3": 77232, "audio/parish_say2.mp3": 85632, "audio/parish_say3.mp3": 74832, "audio/parish_say4.mp3": 70992, "audio/rare.bin": 204840, "audio/shoal_amb.mp3": 146472, "audio/shoal_bed.mp3": 157872, "audio/shoal_end.mp3": 239544, "audio/shoal_f1.mp3": 129600, "audio/shoal_f2.mp3": 130032, "audio/shoal_h1.mp3": 111276, "audio/shoal_h2.mp3": 111096, "audio/shoal_lean.mp3": 90072, "audio/shoal_say1.mp3": 98712, "audio/shoal_say2.mp3": 68232, "audio/shoal_say3.mp3": 90432, "audio/shoal_say4.mp3": 82272, "audio/shoal_say5.mp3": 88152, "audio/shoal_title.mp3": 239712, "audio/unsounded_amb.mp3": 136392, "audio/vents_amb.mp3": 156432, "voice/index.json": 1715, "voice/shoal.bin": 255672}; // tools/build.py writes the bytes of each packed file here, so the loading bar can tell the truth
const Files = {
  dev: !!window.DEV,
  got: {}, // path → how much of it is here, 0..1
  wait: s => new Promise(r => setTimeout(r, s * 1000)),
  inside: u => document.getElementById('file:' + u),
  has(u) {
    return this.dev || u in SIZES || !!this.inside(u);
  },
  // share of these files that has arrived, by size where we know it
  share(list) {
    let a = 0,
      b = 0;
    for (const u of list) {
      const w = SIZES[u] || 1;
      a += w * (this.got[u] || 0);
      b += w;
    }
    return b ? a / b : 1;
  },
  // one download: gives up on a connection that has gone quiet, tells how far it is
  async once(url, u, as) {
    const ac = typeof AbortController === 'function' ? new AbortController() : null;
    let t = 0;
    const alive = () => {
      clearTimeout(t);
      t = setTimeout(() => ac && ac.abort(), 25000);
    };
    alive();
    try {
      const r = await fetch(url, ac ? { signal: ac.signal } : undefined);
      if (!r.ok) throw Object.assign(new Error('answer ' + r.status), { status: r.status });
      const size = SIZES[u] || +r.headers.get('content-length') || 0;
      if (!size || !r.body || !r.body.getReader) return as === 'text' ? await r.text() : new Uint8Array(await r.arrayBuffer());
      const rd = r.body.getReader(),
        td = as === 'text' ? new TextDecoder() : null,
        parts = [];
      let n = 0;
      for (;;) {
        const { done, value } = await rd.read();
        if (done) break;
        alive();
        n += value.length;
        parts.push(td ? td.decode(value, { stream: true }) : value);
        this.got[u] = min(0.99, n / size);
      }
      if (td) return parts.join('');
      const out = new Uint8Array(n);
      n = 0;
      for (const p of parts) {
        out.set(p, n);
        n += p.length;
      }
      return out;
    } finally {
      clearTimeout(t);
    }
  },
  // a download that keeps trying, then says so in plain words
  async fetch(url, u, as, read = x => x) {
    for (let k = 0; ; k++)
      try {
        const v = read(await this.once(url, u, as));
        this.got[u] = 1;
        return v;
      } catch (e) {
        this.got[u] = 0;
        if (this.dev && e.status === 404) throw Object.assign(new Error(url + ' has not been made yet'), { missing: true });
        if (k >= 4) {
          console.warn(url + ': ' + (e.message || e));
          throw Object.assign(new Error(location.protocol === 'file:' ? this.LOCAL : this.LOST), { lost: u });
        }
        await Promise.race([this.wait([0.6, 1.5, 3.5, 7][k]), new Promise(r => addEventListener('online', r, { once: true }))]);
      }
  },
  LOST: 'Part of the game did not arrive. Check the connection and try again.',
  LOCAL: 'This page needs its other files beside it on the web. Open the single file called Hadal.html instead.',
  // a packed file as an object
  async json(u, url = u) {
    const own = this.inside(u);
    if (own) {
      this.got[u] = 1;
      await this.wait(0);
      return this.read(own.textContent);
    }
    return this.fetch(url, u, 'text', this.read);
  },
  // nearly all of a packed file is its last entry, "z": one quoted line of base64 after another. Cutting those out by hand, without
  // looking inside, keeps the browser from chewing through megabytes in one go
  read(text) {
    const at = text.indexOf('"z":[\n');
    if (at < 0) return JSON.parse(text);
    if (!text.endsWith(']}\n')) throw new Error('cut short');
    const j = JSON.parse(text.slice(0, at) + '"z":[]}');
    for (let p = at + 6; text[p] === '"';) {
      const e = text.indexOf('"', p + 1);
      j.z.push(text.slice(p + 1, e));
      p = e + 3; // quote, comma, new line
    }
    return j;
  },
  // plain bytes, such as a piece of music: Files.bytes('audio/amb.mp3')
  async bytes(u) {
    const own = this.inside(u);
    if (own) return Work.add(unb64(own.textContent.trim().split('\n')), 0);
    return this.fetch(this.dev ? u.replace(/^audio\//, 'build/snd/') : u, u, 'bytes');
  },
  // a pack is a table of contents and one run of bytes: { meta, bin }
  *pack(name) {
    if (this.dev) {
      const u = 'build/' + name;
      const [meta, bin] = yield Promise.all([this.json(this.key(name), u + '.json'), this.fetch(u + '.bin', this.key(name), 'bytes')]);
      return { meta, bin };
    }
    const j = yield this.json(this.key(name));
    return { meta: j.meta, bin: yield* unpack(j) };
  },
  key: name => 'data/' + name.replace(/\//g, '_') + '.json',
};
// ───────── from text back to bytes, a little at a time
function put64(s, out, o) {
  if (out.setFromBase64) return o + out.subarray(o).setFromBase64(s).written;
  const t = atob(s),
    n = t.length;
  for (let i = 0; i < n; i++) out[o + i] = t.charCodeAt(i);
  return o + n;
}
function* unb64(lines) {
  let n = 0,
    o = 0;
  for (const s of lines) n += (s.length / 4) * 3 - (s.endsWith('==') ? 2 : s.endsWith('=') ? 1 : 0);
  const out = new Uint8Array(n);
  for (const s of lines) {
    o = put64(s, out, o);
    yield;
  }
  return out;
}
function* unpack(j) {
  const z = yield* unb64(j.z);
  if (!j.size) return z;
  if (typeof DecompressionStream === 'function')
    try {
      const s = new Blob([z]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
      return new Uint8Array(yield new Response(s).arrayBuffer());
    } catch (e) {}
  const f = new Inflate(z, j.size);
  while (!f.run(32768)) yield;
  return f.out;
}
// for browsers without DecompressionStream('deflate-raw')
class Inflate {
  constructor(src, size) {
    Object.assign(this, { src, out: new Uint8Array(size), o: 0, p: 0, b: 0, n: 0, last: 0, lt: null, dt: null });
  }
  bits(k) {
    while (this.n < k) {
      this.b |= this.src[this.p++] << this.n;
      this.n += 8;
    }
    const v = this.b & ((1 << k) - 1);
    this.b >>>= k;
    this.n -= k;
    return v;
  }
  tree(L) {
    const c = new Uint16Array(16),
      at = new Uint16Array(16),
      s = new Uint16Array(L.length);
    for (const l of L) c[l]++;
    c[0] = 0;
    for (let i = 1; i < 16; i++) at[i] = at[i - 1] + c[i - 1];
    L.forEach((l, i) => {
      if (l) s[at[l]++] = i;
    });
    return { c, s };
  }
  sym(t) {
    let code = 0,
      first = 0,
      i = 0;
    for (let l = 1; l < 16; l++) {
      code |= this.bits(1);
      const c = t.c[l];
      if (code - c < first) return t.s[i + code - first];
      i += c;
      first = (first + c) << 1;
      code <<= 1;
    }
    throw new Error('damaged data');
  }
  // the next stretch's code tables; a stored stretch is copied at once
  block() {
    this.last = this.bits(1);
    const type = this.bits(2);
    if (type === 0) {
      const { src, out } = this;
      this.b = this.n = 0;
      const len = src[this.p] | (src[this.p + 1] << 8);
      this.p += 4;
      out.set(src.subarray(this.p, this.p + len), this.o);
      this.p += len;
      this.o += len;
      return;
    }
    if (type === 1) {
      const l = [];
      for (let i = 0; i < 288; i++) l.push(i < 144 ? 8 : i < 256 ? 9 : i < 280 ? 7 : 8);
      this.lt = this.tree(l);
      this.dt = this.tree(new Array(30).fill(5));
      return;
    }
    const nl = this.bits(5) + 257,
      nd = this.bits(5) + 1,
      nc = this.bits(4) + 4,
      cl = new Array(19).fill(0),
      l = [];
    for (let i = 0; i < nc; i++) cl[Inflate.OR[i]] = this.bits(3);
    const ct = this.tree(cl);
    while (l.length < nl + nd) {
      const s = this.sym(ct);
      if (s < 16) l.push(s);
      else {
        const v = s === 16 ? l[l.length - 1] : 0;
        let r = s === 16 ? 3 + this.bits(2) : s === 17 ? 3 + this.bits(3) : 11 + this.bits(7);
        while (r--) l.push(v);
      }
    }
    this.lt = this.tree(l.slice(0, nl));
    this.dt = this.tree(l.slice(nl));
  }
  // writes about `k` more bytes; true when all of it is out
  run(k) {
    const { out } = this,
      { LB, LX, DB } = Inflate,
      goal = this.o + k;
    while (this.o < goal) {
      if (!this.lt) {
        if (this.last) return true;
        this.block();
        continue;
      }
      const s = this.sym(this.lt);
      if (s < 256) out[this.o++] = s;
      else if (s === 256) this.lt = null;
      else {
        const len = LB[s - 257] + this.bits(LX[s - 257]),
          d = this.sym(this.dt),
          dist = DB[d] + this.bits(d < 2 ? 0 : (d >> 1) - 1);
        for (let i = 0, o = this.o; i < len; i++, o++) out[o] = out[o - dist];
        this.o += len;
      }
    }
    return false;
  }
}
Inflate.LB = [3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 15, 17, 19, 23, 27, 31, 35, 43, 51, 59, 67, 83, 99, 115, 131, 163, 195, 227, 258];
Inflate.LX = [0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 0];
Inflate.DB = [
  1, 2, 3, 4, 5, 7, 9, 13, 17, 25, 33, 49, 65, 97, 129, 193, 257, 385, 513, 769, 1025, 1537, 2049, 3073, 4097, 6145, 8193, 12289, 16385, 24577,
];
Inflate.OR = [16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15];

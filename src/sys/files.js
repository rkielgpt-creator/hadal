// ───────────────────────── the game's files, wherever this edition keeps them ─────────────────────────
// While we work on it they lie in build/. On the web tools/build.py packs them into data/ and audio/. The one-file edition carries the
// same packed files inside the page. Everybody asks here, by the packed name, and never needs to know which it was.
const SIZES = {}; // tools/build.py writes the bytes of each packed file here, so the loading bar can tell the truth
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
  async once(url, u) {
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
      if (!size || !r.body || !r.body.getReader) return new Uint8Array(await r.arrayBuffer());
      const rd = r.body.getReader();
      // laid down once, where it will stay: a phone has no room for everything twice
      let out = new Uint8Array(size),
        n = 0;
      for (;;) {
        const { done, value } = await rd.read();
        if (done) break;
        alive();
        if (n + value.length > out.length) {
          // the length was that of a packed journey
          const more = new Uint8Array(max(n + value.length, out.length * 2));
          more.set(out);
          out = more;
        }
        out.set(value, n);
        n += value.length;
        this.got[u] = min(0.99, n / size);
      }
      if (SIZES[u] && n !== size) throw new Error('cut short');
      return n < out.length ? out.slice(0, n) : out;
    } finally {
      clearTimeout(t);
    }
  },
  // a download that keeps trying, then says so in plain words
  async fetch(url, u, read = x => x, most = 5) {
    for (let k = 0; ; k++)
      try {
        const v = read(await this.once(url, u));
        this.got[u] = 1;
        return v;
      } catch (e) {
        this.got[u] = 0;
        if (this.dev && e.status === 404) throw Object.assign(new Error(url + ' has not been made yet'), { missing: true });
        if (k >= most - 1) {
          console.warn(url + ': ' + (e.message || e));
          throw Object.assign(new Error(location.protocol === 'file:' ? this.LOCAL : this.LOST), { lost: u });
        }
        await Promise.race([this.wait([0.6, 1.5, 3.5, 7][k]), new Promise(r => addEventListener('online', r, { once: true }))]);
      }
  },
  LOST: 'Part of the game did not arrive. Check the connection and try again.',
  LOCAL: 'This page needs its other files beside it on the web. Open the single file called Hadal.html instead.',
  // only so that the browser has the files of a pack at hand: nothing is kept here
  async ahead(name) {
    for (const u of this.parts(name)) if (!this.dev && !this.inside(u)) await fetch(u).then(r => r.arrayBuffer()).catch(() => {});
  },
  // plain bytes, such as a piece of music: Files.bytes('audio/amb.mp3')
  async bytes(u, most) {
    const own = this.inside(u);
    if (own) return Work.add(unb64(own.textContent.trim().split('\n')), 0);
    return this.fetch(this.dev ? u.replace(/^audio\//, 'build/snd/') : u, u, undefined, most);
  },
  // A pack is a table of contents and one run of bytes: { meta, bin }. Each picture of a surface travels as a file of its own beside it, which is on
  // its way from here on: { pics: name → a promise of [the name it was found under, its bytes] }. On this machine they lie among the pack's own bytes
  *pack(name) {
    if (this.dev) {
      const u = 'build/' + name,
        at = this.key(name),
        [meta, bin] = yield Promise.all([this.fetch(u + '.json', at, b => JSON.parse(new TextDecoder().decode(b))), this.fetch(u + '.bin', at)]),
        pics = {};
      for (const n in meta)
        if (meta[n] && meta[n].jpg && !n.endsWith('.half')) {
          const [x, ...l] = this.ways(n),
            jpg = [[x, ...l].find(x => meta[x]), bin];
          pics[n] = x.endsWith('.astc') ? this.fetch('assets/skins/' + n + '.bin', at + n).then(b => [x, b], () => jpg) : Promise.resolve(jpg);
        }
      return { meta, bin, pics };
    }
    const pics = {},
      file = (n, most) => this.bytes(this.key(name + '.' + n), most).then(b => [n, b]);
    for (const [n, l] of Object.entries(this.pics(name))) {
      // three tries for the one that is wanted, if there is another: a phone set to Rich far from any connection shows what it has
      const from = i => (i + 1 < l.length ? file(l[i], 3).catch(() => from(i + 1)) : file(l[i]));
      pics[n] = from(0);
      pics[n].catch(() => {}); // whoever waits for it hears of it
    }
    const u = this.own(name),
      b = u === this.key(name) ? this.bytes(u) : this.bytes(u, 3).catch(() => this.bytes(this.key(name)));
    return { ...(yield* unpack(yield b)), pics };
  },
  key: name => 'data/' + name.replace(/\//g, '_') + '.bin',
  // a pack with bodies that a phone draws in a lighter version travels twice: whole for the rich level, and with nothing but the light ones for the others (tools/light.mjs)
  own(name) {
    const u = 'data/l-' + name.replace(/\//g, '_') + '.bin';
    return R.q < 2 && u in SIZES ? u : this.key(name);
  },
  // A picture is painted twice (tools/baker/jpeg.mjs): whole for the rich level, and as "<name>.half" for the others, who show no more of it. Most cards of phones
  // take that half as it is pressed for them, "<name>.astc" (tools/astc.py). The one for this level and this card comes first; the others can stand in for it
  ways: n => (R.q > 1 ? [n, n + '.half'] : [...(caps.astc && askASTC() ? [n + '.astc'] : []), n + '.half', n]),
  // the pictures that travel beside a pack: name → those of the three that are here
  pics(name) {
    const at = this.key(name).slice(0, -3),
      out = {};
    for (const u in SIZES)
      if (u.startsWith(at) && u !== at + 'bin') {
        const n = u.slice(at.length, -4).replace(/\.(half|astc)$/, '');
        out[n] = this.ways(n).filter(x => this.has(at + x + '.bin'));
      }
    return out;
  },
  // every file that this level fetches for a pack
  parts(name) {
    return [this.own(name), ...Object.values(this.pics(name)).map(([x]) => this.key(name + '.' + x))];
  },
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
// a packed file (tools/build.py): one line of text, { size?, meta }, then the bytes. They are deflated if it says how many there were
function* unpack(b) {
  const at = b.indexOf(10),
    { size, meta } = JSON.parse(new TextDecoder().decode(b.subarray(0, at))),
    z = b.subarray(at + 1);
  return { meta, bin: size ? yield* inflate(z, size) : z };
}
function* inflate(z, size) {
  if (typeof DecompressionStream === 'function')
    try {
      return yield pour(z, size);
    } catch (e) {}
  const f = new Inflate(z, size);
  while (!f.run(32768)) yield;
  return f.out;
}
// by the browser itself, in small sips, each to its place
async function pour(z, size) {
  const s = new DecompressionStream('deflate-raw'),
    w = s.writable.getWriter(),
    r = s.readable.getReader(),
    out = new Uint8Array(size);
  let o = 0;
  (async () => {
    for (let i = 0; i < z.length; i += 65536) await w.write(z.subarray(i, i + 65536));
    await w.close();
  })().catch(() => {}); // the reader hears of it too
  for (;;) {
    const { done, value } = await r.read();
    if (done) break;
    out.set(value, o);
    o += value.length;
  }
  if (o !== size) throw new Error('damaged data');
  return out;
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

// ───────────────────────── loading: the baked geometry and sounds sit beside the page ─────────────────────────
const FILES = {"data/abbess.json": 1598657, "data/env.json": 2357799, "data/foes.json": 1559938, "data/hero.json": 1694415, "data/sounds.json": 1899025}; // bytes of each file, so the bar can tell the truth
// for browsers without DecompressionStream('deflate-raw')
function inflate(src, size) {
  const out = new Uint8Array(size);
  let o = 0,
    p = 0,
    b = 0,
    n = 0,
    last = 0;
  const bits = k => {
    while (n < k) {
      b |= src[p++] << n;
      n += 8;
    }
    const v = b & ((1 << k) - 1);
    b >>>= k;
    n -= k;
    return v;
  };
  const tree = L => {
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
  };
  const sym = t => {
    let code = 0,
      first = 0,
      i = 0;
    for (let l = 1; l < 16; l++) {
      code |= bits(1);
      const c = t.c[l];
      if (code - c < first) return t.s[i + code - first];
      i += c;
      first = (first + c) << 1;
      code <<= 1;
    }
    throw new Error('damaged data');
  };
  const LB = [3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 15, 17, 19, 23, 27, 31, 35, 43, 51, 59, 67, 83, 99, 115, 131, 163, 195, 227, 258],
    LX = [0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 0],
    DB = [
      1, 2, 3, 4, 5, 7, 9, 13, 17, 25, 33, 49, 65, 97, 129, 193, 257, 385, 513, 769, 1025, 1537, 2049, 3073, 4097, 6145, 8193, 12289, 16385, 24577,
    ],
    OR = [16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15];
  while (!last) {
    last = bits(1);
    const type = bits(2);
    let lt, dt;
    if (type === 0) {
      b = n = 0;
      const len = src[p] | (src[p + 1] << 8);
      p += 4;
      out.set(src.subarray(p, p + len), o);
      p += len;
      o += len;
      continue;
    }
    if (type === 1) {
      const l = [];
      for (let i = 0; i < 288; i++) l.push(i < 144 ? 8 : i < 256 ? 9 : i < 280 ? 7 : 8);
      lt = tree(l);
      dt = tree(new Array(30).fill(5));
    } else {
      const nl = bits(5) + 257,
        nd = bits(5) + 1,
        nc = bits(4) + 4,
        cl = new Array(19).fill(0);
      for (let i = 0; i < nc; i++) cl[OR[i]] = bits(3);
      const ct = tree(cl),
        l = [];
      while (l.length < nl + nd) {
        const s = sym(ct);
        if (s < 16) l.push(s);
        else {
          const v = s === 16 ? l[l.length - 1] : 0;
          let r = s === 16 ? 3 + bits(2) : s === 17 ? 3 + bits(3) : 11 + bits(7);
          while (r--) l.push(v);
        }
      }
      lt = tree(l.slice(0, nl));
      dt = tree(l.slice(nl));
    }
    for (;;) {
      const s = sym(lt);
      if (s < 256) out[o++] = s;
      else if (s === 256) break;
      else {
        const len = LB[s - 257] + bits(LX[s - 257]),
          d = sym(dt),
          dist = DB[d] + bits(d < 2 ? 0 : (d >> 1) - 1);
        for (let i = 0; i < len; i++, o++) out[o] = out[o - dist];
      }
    }
  }
  return out;
}
// the one-file edition carries each file inside the page, under the same name
const packed = u => {
  const e = document.getElementById('file:' + u);
  if (!e) return null;
  const t = e.textContent;
  e.remove();
  return t;
};
const unb64 = a => {
  const s = atob(a.join('')),
    u = new Uint8Array(s.length);
  for (let i = 0; i < u.length; i++) u[i] = s.charCodeAt(i);
  return u;
};
async function unpack(j) {
  const z = unb64(j.z);
  if (!j.size) return z;
  if (typeof DecompressionStream === 'function')
    try {
      return new Uint8Array(await new Response(new Blob([z]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer());
    } catch (e) {}
  return inflate(z, j.size);
}
async function loadData(progress) {
  const got = {},
    total = Object.values(FILES).reduce((a, b) => a + b, 0),
    tell = (u, n) => {
      got[u] = n;
      progress(Math.min(1, Object.values(got).reduce((a, b) => a + b, 0) / total));
    };
  const text = async u => {
    const own = packed(u);
    if (own !== null) {
      tell(u, FILES[u]);
      await new Promise(r => setTimeout(r, 0));
      return own;
    }
    for (let k = 0; ; k++)
      try {
        const r = await fetch(u);
        if (!r.ok) throw new Error('answer ' + r.status);
        if (!r.body || !r.body.getReader) {
          const t = await r.text();
          tell(u, FILES[u]);
          return t;
        }
        const rd = r.body.getReader(),
          td = new TextDecoder(),
          s = [];
        let n = 0;
        for (;;) {
          const { done, value } = await rd.read();
          if (done) break;
          n += value.length;
          s.push(td.decode(value, { stream: true }));
          tell(u, n);
        }
        tell(u, FILES[u]);
        return s.join('');
      } catch (e) {
        tell(u, 0);
        if (k > 2) throw new Error(u + ' did not arrive (' + e.message + ')');
        await new Promise(r => setTimeout(r, 700 * (k + 1)));
      }
  };
  const M = {},
    one = async n => {
      const j = JSON.parse(await text('data/' + n + '.json')),
        b = await unpack(j);
      for (const k in j.meta) M[k] = [j.meta[k], b];
      return [j, b];
    },
    names = ['hero', 'env', 'foes', 'abbess'];
  const [packs, snd] = await Promise.all([
    Promise.all(names.map(one)),
    text('data/sounds.json')
      .then(t => {
        const j = JSON.parse(t),
          b = unb64(j.z),
          sfx = {};
        for (const k in j.at) sfx[k] = b.subarray(j.at[k][0], j.at[k][0] + j.at[k][1]);
        return { meta: j.meta, sfx };
      })
      .catch(() => null),
  ]);
  const mus = {},
    loops = {};
  for (const n of ['amb', 'explore', 'hermit', 'boss', 'boss2', 'end'])
    mus[n] = async () => {
      const own = loops[n] || packed('audio/' + n + '.mp3');
      if (own) {
        loops[n] = own;
        return unb64([own.trim()]);
      }
      const r = await fetch('audio/' + n + '.mp3');
      if (!r.ok) throw new Error(r.status);
      return new Uint8Array(await r.arrayBuffer());
    };
  const [ej, eb] = packs[1];
  return {
    names: Object.keys(M),
    get: n => (M[n][0] && M[n][0].v ? decodeMesh(M[n][1], M[n][0]) : M[n][0]),
    env: ej.meta,
    envBuf: eb,
    audio: snd && { ...snd, mus },
  };
}

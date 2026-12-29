// Pictures small enough to ship: a plain baseline JPEG writer. Browsers unpack them on their own time, away from the game's.
//   jpeg(w, h, data, { q: 90, n: 3, half: false }) → Buffer
// data: Uint8Array, n numbers a pixel (3 colour, 1 grey). half: colour at half the size, which the eye forgives in paint and never in relief.
// even: 5 instead of q rounds every frequency and every colour to steps of 5. For numbers that are no photograph this is the least error for the bytes.
const ZIG = [0, 1, 8, 16, 9, 2, 3, 10, 17, 24, 32, 25, 18, 11, 4, 5, 12, 19, 26, 33, 40, 48, 41, 34, 27, 20, 13, 6, 7, 14, 21, 28, 35, 42, 49, 56, 57, 50, 43, 36, 29, 22, 15, 23, 30, 37, 44, 51, 58, 59, 52, 45, 38, 31, 39, 46, 53, 60, 61, 54, 47, 55, 62, 63];
const LUM = [16, 11, 10, 16, 24, 40, 51, 61, 12, 12, 14, 19, 26, 58, 60, 55, 14, 13, 16, 24, 40, 57, 69, 56, 14, 17, 22, 29, 51, 87, 80, 62, 18, 22, 37, 56, 68, 109, 103, 77, 24, 35, 55, 64, 81, 104, 113, 92, 49, 64, 78, 87, 103, 121, 120, 101, 72, 92, 95, 98, 112, 100, 103, 99];
const CHR = [17, 18, 24, 47, 99, 99, 99, 99, 18, 21, 26, 66, 99, 99, 99, 99, 24, 26, 56, 99, 99, 99, 99, 99, 47, 66, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99];
const COS = Float32Array.from({ length: 64 }, (_, i) => Math.cos((((i >> 3) * 2 + 1) * (i & 7) * Math.PI) / 16) * ((i & 7) === 0 ? Math.SQRT1_2 : 1) * 0.5);

const scaled = (t, q) => {
  const s = q < 50 ? 5000 / q : 200 - 2 * q;
  return t.map(v => Math.min(255, Math.max(1, Math.floor((v * s + 50) / 100))));
};
// one plane → its blocks' numbers, already divided and in zigzag order
// thrift: a step of the finest detail is taken only when it is two thirds done, which saves an eighth of the bytes and costs hardly any error
function blocks(plane, w, h, bw, bh, tab, thrift) {
  const out = new Int16Array(bw * bh * 64), f = new Float32Array(64), g = new Float32Array(64);
  for (let by = 0, o = 0; by < bh; by++)
    for (let bx = 0; bx < bw; bx++, o += 64) {
      for (let y = 0; y < 8; y++) {
        const Y = Math.min(h - 1, by * 8 + y) * w;
        for (let x = 0; x < 8; x++) f[y * 8 + x] = plane[Y + Math.min(w - 1, bx * 8 + x)] - 128;
      }
      for (let y = 0; y < 8; y++)
        for (let u = 0; u < 8; u++) {
          let s = 0;
          for (let x = 0; x < 8; x++) s += f[y * 8 + x] * COS[x * 8 + u];
          g[y * 8 + u] = s;
        }
      for (let u = 0; u < 8; u++)
        for (let v = 0; v < 8; v++) {
          let s = 0;
          for (let y = 0; y < 8; y++) s += g[y * 8 + u] * COS[y * 8 + v];
          f[v * 8 + u] = s;
        }
      for (let i = 0; i < 64; i++) {
        const v = f[ZIG[i]] / tab[ZIG[i]];
        out[o + i] = thrift && i ? Math.sign(v) * Math.floor(Math.abs(v) + 0.33) : Math.round(v);
      }
    }
  return out;
}
const size = v => 32 - Math.clz32(v < 0 ? -v : v);
// what has to be written for a run of blocks: put(which table, symbol, extra bits, how many)
function run(b, o, was, put, dc, ac) {
  const d = b[o] - was, s = size(d);
  put(dc, s, d < 0 ? d + (1 << s) - 1 : d, s);
  let z = 0;
  for (let i = 1; i < 64; i++) {
    const v = b[o + i];
    if (!v) {
      z++;
      continue;
    }
    while (z > 15) {
      put(ac, 0xf0, 0, 0);
      z -= 16;
    }
    const n = size(v);
    put(ac, (z << 4) | n, v < 0 ? v + (1 << n) - 1 : v, n);
    z = 0;
  }
  if (z) put(ac, 0, 0, 0);
  return b[o];
}
// the shortest codes for these counts, none longer than 16 bits (Annex K of the standard)
function huffman(freq) {
  const f = Float64Array.from([...freq, 1]), code = new Uint8Array(257), other = new Int16Array(257).fill(-1);
  for (;;) {
    let a = -1, b = -1;
    for (let i = 0; i < 257; i++) if (f[i] && (a < 0 || f[i] <= f[a])) a = i;
    for (let i = 0; i < 257; i++) if (f[i] && i !== a && (b < 0 || f[i] <= f[b])) b = i;
    if (b < 0) break;
    f[a] += f[b];
    f[b] = 0;
    for (code[a]++; other[a] >= 0; ) code[(a = other[a])]++;
    other[a] = b;
    for (code[b]++; other[b] >= 0; ) code[(b = other[b])]++;
  }
  const bits = new Int32Array(64);
  for (let i = 0; i < 257; i++) if (code[i]) bits[code[i]]++;
  for (let i = 63; i > 16; i--)
    while (bits[i] > 0) {
      let j = i - 2;
      while (!bits[j]) j--;
      bits[i] -= 2;
      bits[i - 1]++;
      bits[j + 1] += 2;
      bits[j]--;
    }
  let i = 16;
  while (!bits[i]) i--;
  bits[i]--; // the code that would be all ones belongs to nobody
  const vals = [];
  for (let l = 1; l < 64; l++) for (let s = 0; s < 256; s++) if (code[s] === l) vals.push(s);
  const len = new Uint8Array(256), word = new Uint16Array(256);
  for (let l = 1, c = 0, k = 0; l <= 16; l++, c <<= 1) for (let n = 0; n < bits[l]; n++, k++) {
    len[vals[k]] = l;
    word[vals[k]] = c++;
  }
  return { bits: [...bits.slice(1, 17)], vals, len, word };
}

const made = new WeakMap(); // JPEG → what it was made of
export function jpeg(w, h, data, { q = 90, n = 3, half = false, even = 0 } = {}) {
  const N = w * h, planes = [];
  if (n === 1) planes.push({ p: data, w, h, t: 0, s: 1 });
  else {
    const Y = new Float32Array(N), U = new Float32Array(N), W = new Float32Array(N);
    for (let i = 0; i < N; i++) {
      const r = data[i * n], g = data[i * n + 1], b = data[i * n + 2];
      Y[i] = 0.299 * r + 0.587 * g + 0.114 * b;
      U[i] = 128 - 0.168736 * r - 0.331264 * g + 0.5 * b;
      W[i] = 128 + 0.5 * r - 0.418688 * g - 0.081312 * b;
    }
    const small = a => {
      const x2 = (w + 1) >> 1, y2 = (h + 1) >> 1, o = new Float32Array(x2 * y2);
      for (let y = 0; y < y2; y++) for (let x = 0; x < x2; x++) {
        const X = Math.min(w - 1, x * 2 + 1), Z = Math.min(h - 1, y * 2 + 1);
        o[y * x2 + x] = (a[y * 2 * w + x * 2] + a[y * 2 * w + X] + a[Z * w + x * 2] + a[Z * w + X]) / 4;
      }
      return { p: o, w: x2, h: y2 };
    };
    planes.push({ p: Y, w, h, t: 0, s: half ? 2 : 1 });
    for (const a of [U, W]) planes.push({ ...(half ? small(a) : { p: a, w, h }), t: 1, s: 1 });
  }
  // relief is all signal: its colour planes are treated as gently as its brightness
  const tabs = even ? [0, 1].map(() => Array(64).fill(even)) : [scaled(LUM, q), scaled(half ? CHR : LUM, q)], big = planes[0].s * 8, mx = Math.ceil(w / big), my = Math.ceil(h / big);
  for (const c of planes) {
    c.bw = mx * c.s;
    c.b = blocks(c.p, c.w, c.h, c.bw, my * c.s, tabs[c.t], !!even);
  }
  const each = put => {
    const was = planes.map(() => 0);
    for (let y = 0; y < my; y++)
      for (let x = 0; x < mx; x++)
        planes.forEach((c, i) => {
          for (let v = 0; v < c.s; v++) for (let u = 0; u < c.s; u++) was[i] = run(c.b, ((y * c.s + v) * c.bw + x * c.s + u) * 64, was[i], put, c.t * 2, c.t * 2 + 1);
        });
  };
  const count = [0, 1, 2, 3].map(() => new Float64Array(256));
  each((t, s) => count[t][s]++);
  const H = count.slice(0, n === 1 ? 2 : 4).map(huffman);
  let out = Buffer.alloc(N), o = 0, acc = 0, left = 0;
  const byte = v => {
    if (o + 2 > out.length) out = Buffer.concat([out, Buffer.alloc(out.length)]);
    out[o++] = v;
  };
  const seg = (m, b) => {
    for (const v of [0xff, m, (b.length + 2) >> 8, (b.length + 2) & 255, ...b]) byte(v);
  };
  byte(0xff);
  byte(0xd8);
  seg(0xe0, [0x4a, 0x46, 0x49, 0x46, 0, 1, 1, 0, 0, 1, 0, 1, 0, 0]);
  tabs.slice(0, n === 1 ? 1 : 2).forEach((t, i) => seg(0xdb, [i, ...ZIG.map(z => t[z])]));
  seg(0xc0, [8, h >> 8, h & 255, w >> 8, w & 255, planes.length, ...planes.flatMap((c, i) => [i + 1, (c.s << 4) | c.s, c.t])]);
  H.forEach((t, i) => seg(0xc4, [((i & 1) << 4) | (i >> 1), ...t.bits, ...t.vals]));
  seg(0xda, [planes.length, ...planes.flatMap((c, i) => [i + 1, (c.t << 4) | c.t]), 0, 63, 0]);
  const bits = (v, k) => {
    for (let i = k - 1; i >= 0; i--) {
      acc = (acc << 1) | ((v >> i) & 1);
      if (++left === 8) {
        byte(acc);
        if (acc === 255) byte(0);
        acc = left = 0;
      }
    }
  };
  each((t, s, v, k) => {
    bits(H[t].word[s], H[t].len[s]);
    if (k) bits(v, k);
  });
  while (left) bits(1, 1);
  byte(0xff);
  byte(0xd9);
  out = out.subarray(0, o);
  made.set(out, { w, h, data, n, half });
  return out;
}
// The same picture half as wide and high: the mean of every four points as they were, so it is no copy of a copy. Its colour keeps every point it has,
// because the whole picture has no more. The steps are the largest that leave the hero nearer to his sculpture than his whole picture is when a phone halves it
export function halved(j) {
  const { w, h, data, n, half } = made.get(j), x2 = w >> 1, y2 = h >> 1, row = w * n, a = new Float32Array(x2 * y2 * n);
  for (let y = 0, o = 0; y < y2; y++)
    for (let x = 0; x < x2; x++)
      for (let k = 0; k < n; k++, o++) {
        const i = y * 2 * row + x * 2 * n + k;
        a[o] = (data[i] + data[i + n] + data[i + row] + data[i + row + n]) / 4;
      }
  return jpeg(x2, y2, a, { n, even: n === 3 && !half ? 5 : 7 });
}

// node tools/press.mjs dist/data     the last step before the packs of a release travel: makes those for phones (tools/light.mjs) and packs everything as tightly as deflate can
// A pack is a row of streams, each of another kind: heights, shades, bones, corners. Deflate describes its bytes with a table of codes and writes a new table when it
// is full, wherever that falls, so that two kinds share one that fits neither. Here a table ends where a kind ends, unless the next is so much like it, or so short, that a new
// one would not pay. That is a twelfth less for nothing, and any inflate reads it. The skins (….astc.bin) go apart into sixteen planes first (Picture.loose in src/core/picture.js)
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import zlib from 'node:zlib';
import { open, light } from './light.mjs';

// where one kind of number ends and the next begins
function kinds(meta, bin) {
  const at = new Set([0, bin.length]);
  for (const m of Object.values(meta)) {
    if (!m || !m.v || !m.len) continue;
    let o = m.off;
    const run = (n, k = 1) => { for (; k--; o += n) at.add(o); };
    run(m.v, m.sk ? 28 : 20); // eight bytes of place, layer and scale, four of direction, and the rest
    for (const k of [m.i, m.i2, m.i3]) if (k) run(k, 3);
    if (m.map) run(m.v, 4);
    at.add(o);
  }
  for (const t of Object.values((meta['~thin'] || { of: {} }).of)) for (const q of 'bcfg') if (t[q]) for (let j = 0; j < 4; j++) at.add(t[q][0] + j * t[q][1]);
  return [...at].filter(x => x <= bin.length).sort((a, b) => a - b);
}
// what so many bytes of this mixture cost, their table with them
const cost = h => {
  let n = 0, s = 0, k = 0;
  for (const c of h) n += c;
  for (const c of h) if (c) (s -= c * Math.log2(c / n)), k++;
  return (s / 8) * 1.01 + 14 + k * 0.45;
};
function cuts(bin, at) {
  const out = [];
  let cur = null, c = 0;
  for (let i = 0; i + 1 < at.length; i++) {
    const h = new Float64Array(257);
    for (let j = at[i]; j < at[i + 1]; j++) h[bin[j]]++;
    h[256] = 1;
    const k = cost(h), both = cur && cur.map((x, q) => x + h[q]), l = cur && cost(both);
    if (cur && l <= c + k) (cur = both), (c = l);
    else {
      if (cur) out.push(at[i]);
      cur = h;
      c = k;
    }
  }
  return out;
}
async function deflate(bin, cut, strategy) {
  const z = zlib.createDeflateRaw({ level: 9, memLevel: 9, strategy }), out = [], done = new Promise((ok, no) => z.on('end', ok).on('error', no));
  z.on('data', x => out.push(x));
  let a = 0;
  for (const b of [...cut, bin.length]) {
    await new Promise(r => z.write(bin.subarray(a, b), r));
    if (b < bin.length) await new Promise(r => z.flush(zlib.constants.Z_BLOCK, r));
    a = b;
  }
  z.end();
  await done;
  return Buffer.concat(out);
}
async function tight(bin, at) {
  const cut = cuts(bin, at), l = await Promise.all([zlib.constants.Z_FILTERED, zlib.constants.Z_DEFAULT_STRATEGY].map(s => deflate(bin, cut, s))), z = l[0].length < l[1].length ? l[0] : l[1];
  if (!zlib.inflateRawSync(z).equals(bin)) throw new Error('it does not come out as it went in');
  return z;
}

const dir = path.resolve(process.argv[2]), sum = { packs: [0, 0], phones: [0, 0], skins: [0, 0] };
async function pack(f) {
  const file = path.join(dir, f), b = fs.readFileSync(file), was = open(b), small = light(was);
  for (const [to, p] of [[f, was], ...(small ? [['l-' + f, small]] : [])]) {
    const z = await tight(p.bin, kinds(p.meta, p.bin)), less = z.length < p.bin.length * 0.97,
      out = Buffer.concat([Buffer.from(JSON.stringify({ ...(less ? { size: p.bin.length } : {}), meta: p.meta }) + '\n'), less ? z : p.bin]);
    fs.writeFileSync(path.join(dir, to), out);
    const s = to === f ? sum.packs : sum.phones;
    s[0] += b.length;
    s[1] += out.length;
  }
  if (!small) (sum.phones[0] += b.length), (sum.phones[1] += fs.statSync(file).size);
}
async function skin(f) {
  const file = path.join(dir, f), b = fs.readFileSync(file), at = b.indexOf(10) + 1, h = JSON.parse(b.subarray(0, at)), d = b.subarray(at), n = d.length >> 4, p = Buffer.alloc(d.length);
  if (h.z) return;
  if (d.length & 15) throw new Error(f + ' is not made of blocks');
  for (let i = 0; i < 16; i++) for (let j = 0; j < n; j++) p[i * n + j] = d[j * 16 + i];
  const out = Buffer.concat([Buffer.from(JSON.stringify({ ...h, z: d.length }) + '\n'), await tight(p, Array.from({ length: 17 }, (_, i) => i * n))]);
  fs.writeFileSync(file, out);
  sum.skins[0] += b.length;
  sum.skins[1] += out.length;
}
const jobs = fs.readdirSync(dir).filter(f => f.endsWith('.bin') && !f.startsWith('l-')).map(f => (f.endsWith('.astc.bin') ? [skin, f] : /\./.test(f.slice(0, -4)) ? null : [pack, f])).filter(Boolean);
await Promise.all(os.cpus().map(async () => { for (let j; (j = jobs.pop()); ) await j[0](j[1]); }));
const mb = x => (x / 1e6).toFixed(1);
console.log(`packs ${mb(sum.packs[0])} → ${mb(sum.packs[1])} MB, on a phone ${mb(sum.phones[1])}; pressed skins ${mb(sum.skins[0])} → ${mb(sum.skins[1])}`);

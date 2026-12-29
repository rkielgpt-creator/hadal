#!/usr/bin/env node
// node tools/sound/alike.mjs [name…]   are the takes of a sound really different? Of each take: its length, when it is loudest, and how far it is from the take most like it.
// The distance is what lies between two pictures of sound, in dB: 24 bands from 120 Hz to 12 kHz, 200 times a second. Below 4 dB nobody hears that there are two,
// from 7 on each is an event of its own. Without names it lists the sounds whose takes come nearer than 5 dB (a minute), but for the drums and tuned notes, which are
// meant to be alike. What lies in build/listen counts too (marked +).
// Needs ffmpeg, and the sounds laid out by python3 tools/prepare.py.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { forFfmpeg } from '../opus/open.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..'),
  SHIP = path.join(ROOT, 'build/snd/ship'),
  LISTEN = path.join(ROOT, 'build/listen'),
  ix = JSON.parse(fs.readFileSync(path.join(SHIP, 'index.json'))),
  SR = 32000,
  N = 1024,
  HOP = 160,
  BANDS = 24,
  ask = process.argv.slice(2),
  group = n => n.replace(/(\D)\d+$/, '$1');

const decode = async (from, take) => {
  const [way, bytes] = take ? await forFfmpeg(take) : [['-i', from]];
  return new Promise((yes, no) => {
    const p = spawn('ffmpeg', ['-v', 'error', ...way, '-f', 'f32le', '-ac', '1', '-ar', String(SR), '-']),
      out = [];
    p.stdout.on('data', b => out.push(b));
    p.on('error', no);
    p.on('close', () => {
      const b = Buffer.concat(out);
      yes(new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + (b.length & ~3))));
    });
    p.stdin.on('error', () => {});
    p.stdin.end(bytes);
  });
};

const HANN = Float64Array.from({ length: N }, (_, i) => 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / N)),
  COS = Float64Array.from({ length: N / 2 }, (_, i) => Math.cos((2 * Math.PI * i) / N)),
  SIN = Float64Array.from({ length: N / 2 }, (_, i) => -Math.sin((2 * Math.PI * i) / N)),
  BAND = Array.from({ length: N / 2 }, (_, i) => Math.floor((BANDS * Math.log((i * SR) / N / 120)) / Math.log(100)));
function fft(re, im) {
  for (let i = 1, j = 0; i < N; i++) {
    let bit = N >> 1;
    for (; j & bit; bit >>= 1) j ^= bit;
    j ^= bit;
    if (i < j) [re[i], re[j], im[i], im[j]] = [re[j], re[i], im[j], im[i]];
  }
  for (let len = 2; len <= N; len <<= 1)
    for (let i = 0, s = N / len; i < N; i += len)
      for (let k = 0; k < len / 2; k++) {
        const a = i + k,
          b = a + len / 2,
          x = re[b] * COS[k * s] - im[b] * SIN[k * s],
          y = re[b] * SIN[k * s] + im[b] * COS[k * s];
        re[b] = re[a] - x;
        im[b] = im[a] - y;
        re[a] += x;
        im[a] += y;
      }
}
// how loud each band is, moment by moment, below the loudest there is. Two moments go through one transform, the second as its imaginary part
const re = new Float64Array(N),
  im = new Float64Array(N);
function picture(x) {
  const n = Math.max(1, Math.ceil(x.length / HOP)),
    P = new Float32Array((n + 1) * BANDS);
  let top = 1e-12;
  for (let t = 0; t < n; t += 2) {
    for (let i = 0, k = t * HOP - N / 2; i < N; i++, k++) {
      re[i] = (x[k] || 0) * HANN[i];
      im[i] = (x[k + HOP] || 0) * HANN[i];
    }
    fft(re, im);
    for (let i = 1; i < N / 2; i++) {
      const b = BAND[i],
        o = N - i;
      if (b < 0 || b >= BANDS) continue;
      P[t * BANDS + b] += (re[i] + re[o]) ** 2 + (im[i] - im[o]) ** 2;
      P[(t + 1) * BANDS + b] += (im[i] + im[o]) ** 2 + (re[i] - re[o]) ** 2;
    }
  }
  for (const v of P) top = Math.max(top, v);
  return P.subarray(0, n * BANDS).map(v => Math.max(-40, 10 * Math.log10(v / top + 1e-9)));
}
function apart(a, b) {
  let sum = 0,
    n = 0;
  for (let i = 0; i < Math.max(a.length, b.length); i++) {
    const p = i < a.length ? a[i] : -40,
      q = i < b.length ? b[i] : -40;
    if (p > -30 || q > -30) {
      sum += (p - q) ** 2;
      n++;
    }
  }
  return Math.sqrt(sum / Math.max(1, n));
}
function loudest(x) {
  const w = Math.round(0.03 * SR);
  let best = 0,
    at = 0;
  for (let i = 0; i < x.length; i += w >> 1) {
    let e = 0;
    for (let k = i; k < Math.min(x.length, i + w); k++) e += x[k] * x[k];
    if (e > best) [best, at] = [e, i];
  }
  return at / SR;
}

const jobs = [],
  heard = fs.existsSync(LISTEN) ? fs.readdirSync(LISTEN).filter(f => f.endsWith('.wav')) : [],
  wanted = n => (ask.length ? ask.includes(n) || ask.includes(group(n)) : !/^kit_|Note\d*$/.test(n));
for (const p of Object.values(ix.packs))
  for (const [n, a] of Object.entries(p.at)) if (!a[7] && wanted(n) && !heard.includes(n + '.wav')) jobs.push([n, p.f, a]);
for (const f of heard) if (wanted(f.slice(0, -4))) jobs.push([f.slice(0, -4)]);
const by = {};
await Promise.all(
  os.cpus().map(async () => {
    for (let j; (j = jobs.pop()); ) {
      const [n, f, a] = j;
      let x;
      if (f) {
        const fd = fs.openSync(path.join(SHIP, f)),
          b = Buffer.alloc(a[1]);
        fs.readSync(fd, b, 0, a[1], a[0]);
        fs.closeSync(fd);
        x = await decode('-', b);
      } else x = await decode(path.join(LISTEN, n + '.wav'));
      (by[group(n)] = by[group(n)] || []).push({ n, fresh: !f, s: x.length / SR, at: loudest(x), P: picture(x) });
    }
  }),
);
const rows = [];
for (const [g, T] of Object.entries(by)) {
  T.sort((a, b) => a.n.length - b.n.length || (a.n < b.n ? -1 : 1));
  for (const t of T) [t.d, t.like] = T.reduce((m, o) => (o === t ? m : ((d => (d < m[0] ? [d, o.n] : m))(apart(t.P, o.P)))), [Infinity, '']);
  rows.push([Math.min(...T.map(t => t.d)), g, T]);
}
rows.sort((a, b) => a[0] - b[0]);
for (const [least, g, T] of rows)
  if (ask.length) for (const t of T) console.log(`${t.fresh ? '+' : ' '}${t.n.padEnd(20)} ${t.s.toFixed(2)}s  loudest ${t.at.toFixed(2)}  ${t.like ? `${t.d.toFixed(1).padStart(4)} dB from ${t.like}` : 'the only take'}`);
  else if (least < 5) console.log(`${least.toFixed(1).padStart(4)} dB  ${String(T.length).padStart(2)} takes  ${g.padEnd(18)} ${T.filter(t => t.d < 5).map(t => t.n).join(' ')}`);

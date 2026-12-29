#!/usr/bin/env node
// node tools/sound/small.mjs [name…]   what does a phone's own speaker leave of each sound? It gives next to nothing below 400 Hz.
// Lists what loses more than 9 dB there, and how strong the overtones have to be that bring it back (SMALL in src/audio/score.js, overtones in opus.js).
// Give names to see only those, whatever they lose. Needs ffmpeg, and the sounds laid out by python3 tools/prepare.py.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import vm from 'node:vm';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import * as D from './dsp.mjs';
import { forFfmpeg } from '../opus/open.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..'),
  SHIP = path.join(ROOT, 'build/snd/ship'),
  ix = JSON.parse(fs.readFileSync(path.join(SHIP, 'index.json'))),
  { SMALL } = vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'src/audio/score.js'), 'utf8') + ';({ SMALL: typeof SMALL === \'undefined\' ? {} : SMALL })'),
  LOST = 9, // dB. As much as that is nothing unusual
  LEFT = 8; // what is helped is brought back to this

const decode = async (take, ch) => {
  const [way, bytes] = await forFfmpeg(take);
  return new Promise((yes, no) => {
    const p = spawn('ffmpeg', ['-v', 'error', ...way, '-f', 'f32le', '-ac', String(ch), '-ar', String(D.SR), '-']),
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
// a slope of the third order at 420 Hz: between what was measured of large and of small phones
const speaker = x => {
    const y = D.hp(x.slice(), 420, 1),
      a = 1 / (1 + (2 * Math.PI * 420) / D.SR);
    let was = 0,
      v = 0;
    for (let i = 0; i < y.length; i++) {
      v = a * (v + y[i] - was);
      was = y[i];
      y[i] = v;
    }
    return y;
  },
  // the same as overtones in opus.js
  over = x => {
    const y = D.lp(D.lp(x.slice(), 260, 0.541), 260, 1.307);
    for (let i = 0; i < y.length; i++) {
      const v = Math.tanh(3 * y[i]);
      y[i] = v + 0.35 * Math.abs(v);
    }
    return D.lp(D.hp(D.hp(y, 380, 0.541), 380, 1.307), 1500, 0.707);
  };
const ask = process.argv.slice(2),
  by = {};
for (const p of Object.values(ix.packs))
  for (const [n, a] of Object.entries(p.at)) {
    const name = n.replace(/(\D)\d+$/, '$1');
    if (!ask.length || ask.includes(name) || ask.includes(n)) (by[name] = by[name] || []).push([p.f, a]);
  }
const jobs = Object.entries(by).flatMap(([name, takes]) => takes.map(t => [name, ...t])),
  seen = {};
await Promise.all(
  os.cpus().map(async () => {
    for (let j; (j = jobs.pop()); ) {
      const [name, f, a] = j,
        fd = fs.openSync(path.join(SHIP, f)),
        b = Buffer.alloc(a[1]);
      fs.readSync(fd, b, 0, a[1], a[0]);
      fs.closeSync(fd);
      const x = await decode(b, 1),
        all = D.loudness(x),
        s = speaker(x),
        lost = all - D.loudness(s),
        o = speaker(over(x));
      const left = k => {
        const y = s.slice();
        D.add(y, o, 0, k);
        return all - D.loudness(y);
      };
      let k = 0;
      if (lost > LEFT) for (k = 0.25; k < 12 && left(k) > LEFT; ) k += 0.25;
      (seen[name] = seen[name] || []).push([lost, k, a[3], SMALL[name] ? left(SMALL[name]) : 0]);
    }
  }),
);
const mean = L => L.reduce((a, b) => a + b, 0) / L.length,
  rows = Object.entries(seen).map(([name, L]) => [name, ...[0, 1, 2, 3].map(i => mean(L.map(q => q[i]))), L.length]);
rows.sort((a, b) => b[1] - a[1]);
for (const [name, lost, k, lufs, left, n] of rows)
  if (ask.length || lost > LOST || SMALL[name])
    console.log(`${name.padEnd(18)} ${String(n).padStart(2)} takes at ${lufs.toFixed(0)}, loses ${lost.toFixed(1).padStart(5)} dB, wants ${k.toFixed(1).padStart(4)}${SMALL[name] ? `, has ${SMALL[name]} and loses ${left.toFixed(1)}` : ''}`);

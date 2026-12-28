#!/usr/bin/env node
// node tools/sound/bake.mjs [name…]   makes the sounds and writes assets/sound/: one NAME.bin of small mp3s per pack, and index.json.
// Give names (or the start of names) to hear only those: they go to build/listen/ as .wav and nothing else is touched.
// What was made before is kept in build/bake/ and used again, as long as neither its recipe file nor anything that file takes from here has changed.
// --packs foe_eel,in_jelly   makes only what lies in these packs, anew, and leaves every other file in assets/sound as it is: for a new creature, on a machine that has nothing kept.
// --loops   makes only what goes round and round, in every pack, and takes the rest of each pack as it lies.
// Needs ffmpeg with libmp3lame. Then run python3 tools/prepare.py, which lays assets/sound/ over the sounds recovered from the release.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { Worker, isMainThread, parentPort, threadId, workerData } from 'node:worker_threads';
import { fileURLToPath } from 'node:url';
import * as D from './dsp.mjs';
import { piece, beats } from './music.mjs';
import { hall } from './halls.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url)),
  ROOT = path.resolve(HERE, '../..'),
  OUT = path.join(ROOT, 'assets/sound'),
  KEPT = path.join(ROOT, 'build/bake');

// packs that 0.7 did not have at all; the others are laid beside the old one of the same name
const OWN = /^(forks|things|kit_reed|kit_forge|foe_sisters|foe_tamsin|foe_casting|foe_caulker|foe_buoyman|foe_vigil|foe_topman|foe_chapel|foe_wether|in_\w+)$/;
// the text of a file here and of all that it takes from the others
const source = (f, seen = new Set()) => {
  if (seen.has(f)) return '';
  seen.add(f);
  const s = fs.readFileSync(f, 'utf8');
  return s + [...s.matchAll(/from '(\.[^']+)'/g)].map(m => source(path.resolve(path.dirname(f), m[1]), seen)).join('');
};
async function recipes() {
  const all = [],
    self = source(fileURLToPath(import.meta.url));
  for (const f of fs.readdirSync(path.join(HERE, 'recipes')).sort()) {
    if (!f.endsWith('.mjs')) continue;
    const key = createHash('sha1').update(self + source(path.join(HERE, 'recipes', f))).digest('hex'),
      had = all.length;
    const m = await import('./recipes/' + f),
      packs = m.default;
    for (const id in m.cells || {}) {
      const q = m.cells[id];
      for (const p of q.parts)
        if (Math.abs(beats(p.notes) - q.beats) > 1e-6) throw Error(`${id}: the ${p.on} plays ${beats(p.notes)} beats of ${q.beats}`);
      all.push({ cell: true, id, q });
    }
    for (const id in m.halls || {}) all.push({ cell: true, hall: true, id, q: m.halls[id] });
    for (const pack in packs)
      for (const name in packs[pack]) {
        const q = packs[pack][name],
          from = q.from || 1;
        for (let i = 0; i < (q.n || 1); i++) all.push({ pack: OWN.test(pack) ? pack : 'more_' + pack, name, id: q.n ? name + (from + i) : name, q, i });
      }
    for (const s of all.slice(had)) s.key = key;
  }
  const seen = new Set();
  for (const s of all) {
    if (seen.has(s.id)) throw Error('Two recipes for ' + s.id);
    seen.add(s.id);
  }
  return all;
}
const wav = (...ch) => {
  const n = ch[0].length,
    c = ch.length,
    b = Buffer.alloc(44 + n * 2 * c);
  b.write('RIFF', 0);
  b.writeUInt32LE(36 + n * 2 * c, 4);
  b.write('WAVEfmt ', 8);
  b.writeUInt32LE(16, 16);
  b.writeUInt16LE(1, 20);
  b.writeUInt16LE(c, 22);
  b.writeUInt32LE(D.SR, 24);
  b.writeUInt32LE(D.SR * 2 * c, 28);
  b.writeUInt16LE(2 * c, 32);
  b.writeUInt16LE(16, 34);
  b.write('data', 36);
  b.writeUInt32LE(n * 2 * c, 40);
  for (let i = 0; i < n; i++) for (let k = 0; k < c; k++) b.writeInt16LE(Math.max(-32768, Math.min(32767, Math.round(ch[k][i] * 32767))), 44 + (i * c + k) * 2);
  return b;
};
function compose({ id, q }) {
  const { x, len } = piece(id, q),
    m = 0.89 / Math.max(...x.map(D.top));
  for (const c of x) {
    D.gain(c, m);
    for (const v of c) if (!Number.isFinite(v)) throw Error(id + ' is not a number');
  }
  // music is judged over three seconds, not by its loudest stroke, and by what both ears get: folded to one channel, wide parts cancel
  const loud = 10 * Math.log10(x.reduce((a, c) => a + Math.pow(10, D.loudness(c, 3) / 10), 0));
  return { x, len, vol: +Math.pow(10, (q.lufs - loud) / 20).toFixed(4) };
}
// how a place answers. The game sets how loud it is (HALLS in src/audio/score.js), so here it is only as loud as the file can hold
function answer({ id, q }) {
  const x = hall(D.rng(id), q),
    m = 0.89 / Math.max(...x.map(D.top));
  for (const c of x) {
    D.gain(c, m);
    for (const v of c) if (!Number.isFinite(v)) throw Error(id + ' is not a number');
  }
  return { x, len: q.sec, vol: 1 };
}
function render({ id, q, i }) {
  let x = D.hp(q.make(D.rng(id), i), 24);
  if (q.loop) {
    if (x.length < (q.loop + 0.4) * D.SR) throw Error(id + ' is too short to loop');
    x = D.loop(x, q.loop);
  } else {
    // nothing after it has died away
    let n = x.length;
    const quiet = D.top(x) * 0.0012;
    while (n > 2000 && Math.abs(x[n - 1]) < quiet) n--;
    x = D.trim(x.slice(0, n), 0.0006, Math.min(0.05, (n / D.SR) * 0.2));
  }
  D.norm(x, 0.89);
  for (const v of x) if (!Number.isFinite(v)) throw Error(id + ' is not a number');
  // 2.1: what brings this scale into line with the sounds baked before 0.8. win: over how many seconds it is judged, if not by its loudest moment
  return { x, vol: +Math.pow(10, (q.lufs - 2.1 - D.loudness(x, q.win)) / 20).toFixed(4) };
}
// kept in memory at no higher a rate than there is anything to hear at: phones have little to spare
const rate = x => {
  const e = f => {
      const h = D.hp(D.hp(x.slice(), f, 0.54), f, 1.31);
      return h.reduce((a, v) => a + v * v, 0);
    },
    all = x.reduce((a, v) => a + v * v, 0) * 1e-4;
  return e(10500) < all ? 24000 : e(14500) < all * 4 ? 32000 : 44100;
};
// to a file, because the header that tells players where the sound truly begins is written last
// q: 4 is plain, 6 is for what is heard from afar, 7 if it lasts, 9 for what goes on and on there
const mp3 = (q, sr, ...x) => {
  const f = path.join(os.tmpdir(), `hadal-${process.pid}-${threadId}.mp3`),
    r = spawnSync('ffmpeg', ['-v', 'error', '-i', '-', '-ar', String(sr), '-c:a', 'libmp3lame', '-q:a', q, '-map_metadata', '-1', '-id3v2_version', '0', '-write_id3v1', '0', '-y', f], { input: wav(...x), maxBuffer: 1 << 28 });
  if (r.status) throw Error('ffmpeg: ' + r.stderr);
  const b = fs.readFileSync(f);
  fs.unlinkSync(f);
  return b;
};

if (!isMainThread) {
  const all = await recipes();
  parentPort.on('message', k => {
    const s = all[k];
    if (s.cell) {
      const { x, vol, len } = s.hall ? answer(s) : compose(s);
      return parentPort.postMessage({ k, vol, len, n: x[0].length, data: workerData.listen ? wav(...x) : mp3(s.hall ? '3' : '5', 32000, ...x) });
    }
    const { x, vol } = render(s),
      keep = rate(x),
      far = /amb_/.test(s.pack) || s.q.far,
      long = s.q.loop || (far && x.length > 1.2 * D.SR),
      sr = long ? keep : D.SR; // what lasts long: its file holds no more than will be kept of it
    parentPort.postMessage({ k, vol, n: x.length, rate: keep, sr, data: workerData.listen ? wav(x) : mp3(!far ? (s.q.loop ? '7' : '4') : s.q.loop ? '9' : long ? '7' : '6', sr, x) });
  });
} else {
  const all = await recipes(),
    lies = process.argv[2] === '--loops' ? JSON.parse(fs.readFileSync(path.join(OUT, 'index.json'), 'utf8')).packs : null,
    packs_ = process.argv[2] === '--packs' ? process.argv[3].split(',') : lies ? Object.keys(lies).filter(p => { const l = all.filter(s => s.pack === p); return l.some(s => s.q.loop) && l.length === Object.keys(lies[p].at).length && l.every(s => lies[p].at[s.id]); }) : null,
    ask = packs_ ? [] : process.argv.slice(2),
    jobs = all.map((_, k) => k).filter(k => (packs_ ? packs_.includes(all[k].pack) : !ask.length || ask.some(a => all[k].id.startsWith(a)))),
    done = {},
    index = path.join(KEPT, 'index.json'),
    kept = !ask.length && !packs_ && fs.existsSync(index) ? JSON.parse(fs.readFileSync(index, 'utf8')) : {},
    file = s => path.join(KEPT, s.id + '.mp3');
  if (!jobs.length) throw Error('No recipe has that name');
  const file_ = {};
  for (const k of lies ? jobs : []) {
    const s = all[k], a = lies[s.pack].at[s.id];
    if (!s.q.loop) done[k] = { k, vol: a[2], n: a[4], rate: a[5], sr: a[6], data: (file_[s.pack] = file_[s.pack] || fs.readFileSync(path.join(OUT, lies[s.pack].f))).subarray(a[0], a[0] + a[1]) };
  }
  for (const k of jobs) {
    const s = all[k],
      m = kept[s.id];
    if (m && m.key === s.key && fs.existsSync(file(s))) done[k] = { ...m, data: fs.readFileSync(file(s)) };
  }
  const todo = jobs.filter(k => !done[k]);
  // for the next time, also when a recipe further on turns out to be broken
  const keep = () => {
    fs.mkdirSync(KEPT, { recursive: true });
    const ids = {};
    for (const k of jobs) {
      if (!done[k]) continue;
      const { data, k: _, ...m } = done[k];
      ids[all[k].id] = { ...m, key: all[k].key };
    }
    for (const k of todo) if (done[k]) fs.writeFileSync(file(all[k]), done[k].data);
    for (const id in kept) if (!ids[id]) fs.rmSync(path.join(KEPT, id + '.mp3'), { force: true });
    fs.writeFileSync(index, JSON.stringify(ids));
  };
  await new Promise((yes, no) => {
    let next = 0,
      left = todo.length;
    if (!left) yes();
    for (let i = 0; i < Math.min(os.cpus().length, todo.length); i++) {
      const w = new Worker(fileURLToPath(import.meta.url), { workerData: { listen: ask.length } }),
        go = () => (next < todo.length ? w.postMessage(todo[next++]) : w.terminate());
      w.on('error', e => {
        if (!ask.length) keep();
        no(e);
      });
      w.on('message', m => {
        done[m.k] = m;
        go();
        if (!--left) yes();
      });
      go();
    }
  });
  if (ask.length) {
    const d = path.join(ROOT, 'build/listen');
    fs.mkdirSync(d, { recursive: true });
    for (const k of jobs) fs.writeFileSync(path.join(d, all[k].id + '.wav'), done[k].data);
    console.log(jobs.length + ' sounds in build/listen');
  } else {
    if (!packs_) keep();
    fs.mkdirSync(OUT, { recursive: true });
    const packs = {},
      bin = {},
      cells = {};
    for (const k of jobs) {
      const s = all[k],
        m = done[k];
      if (s.cell) {
        fs.writeFileSync(path.join(OUT, s.id + '.mp3'), m.data);
        cells[s.id] = { f: s.id + '.mp3', n: m.n, sr: 32000, vol: m.vol, len: +m.len.toFixed(6) };
        Object.assign(cells[s.id], s.hall ? { pre: 0, rate: 0 } : { pre: 0.14, bpm: s.q.bpm, beats: s.q.beats, rate: 24000 });
        continue;
      }
      const p = (packs[s.pack] = packs[s.pack] || { f: s.pack + '.bin', at: {} }),
        b = (bin[s.pack] = bin[s.pack] || []),
        at = b.reduce((a, c) => a + c.length, 0),
        data = Buffer.from(m.data);
      b.push(data);
      // offset, bytes, gain, loudness, samples at 44100, rate to keep it at, rate of the file, seconds of the loop
      p.at[s.id] = [at, data.length, m.vol, s.q.lufs, m.n, m.rate, m.sr, s.q.loop || 0];
      // these stand in for the takes 0.7 had of that name, which tools/prepare.py then leaves out
      if (s.q.anew && !s.i) (p.anew = p.anew || []).push(s.name);
    }
    for (const p in bin) fs.writeFileSync(path.join(OUT, packs[p].f), Buffer.concat(bin[p]));
    const f = path.join(OUT, 'index.json'), was = packs_ ? JSON.parse(fs.readFileSync(f, 'utf8')) : { packs: {}, cells: {} };
    fs.writeFileSync(f, JSON.stringify({ packs: { ...was.packs, ...packs }, cells: { ...was.cells, ...cells } }));
    console.log(jobs.length + ' sounds, ' + todo.length + ' of them made now:', Object.keys(bin).map(p => p + ' ' + Math.round(Buffer.concat(bin[p]).length / 1024) + ' KB').join(', '));
  }
}

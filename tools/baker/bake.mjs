// node tools/baker/bake.mjs [names…] [--force]     bakes every model in tools/baker/models/ whose source has changed since its pack was written
// A model file is named after its pack and exports default () => ({ meshName: mesh, valueName: value, … }).
// node tools/baker/bake.mjs --file x.mjs _x        bakes any such file into build/_x for a photograph (tools/stage.mjs --file); packs with a _ are never released
import { fork } from 'node:child_process';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { writePack } from './pack.mjs';
import { source, shared } from './parts.mjs';
import { join } from './mesh.mjs';
import { wrap } from './atlas.mjs';
import { halved } from './jpeg.mjs';

const here = path.dirname(fileURLToPath(import.meta.url)), build = path.resolve(here, '../../build'), models = path.join(here, 'models'), stamps = path.join(build, '.baked');
const read = f => fs.readFileSync(f);
if (process.argv[2] === '--one') {
  const name = process.argv[3], t = Date.now();
  console.log(name);
  const all = await (await import(pathToFileURL(path.join(models, name + '.mjs')))).default();
  // every level but the rich one shows a picture at half its size: it gets one of its own, so that a phone need not fetch the whole and shrink it
  for (const [k, t] of Object.entries(all)) if (t && t.jpg) all[k + '.half'] = { size: t.size / 2, jpg: t.jpg.map(halved) };
  const meta = writePack(build, name, all);
  const L = Object.values(meta).filter(m => m && m.v);
  console.log(`${name}: ${L.length} meshes, ${L.reduce((s, m) => s + m.i / 3, 0)} triangles, ${(L.reduce((s, m) => s + m.len, 0) / 1e6).toFixed(2)} MB, ${((Date.now() - t) / 1000).toFixed(1)} s`);
} else if (process.argv[2] === '--file') {
  // a part on its own (parts.mjs) is given a picture of its own, as fine as it will be in the end: export const mm = 2.5 a texel
  const [file, name] = process.argv.slice(3), m = await import(pathToFileURL(path.resolve(file))), r = await m.default();
  const one = Array.isArray(r) ? join(...r) : r, all = one.pos ? wrap({ [name]: one }, { name: name + 'Map', size: 2048, fit: true, scale: (+process.env.DRAFT ? 500 : 1000) / (m.mm || 2.5), fine: typeof m.fine === 'number' ? () => m.fine : m.fine }) : one, meta = writePack(build, name, all);
  console.log('\n' + JSON.stringify({ names: Object.keys(meta).filter(k => meta[k] && meta[k].v), bones: m.bones, poses: m.poses }));
} else {
  const args = process.argv.slice(2), force = args.includes('--force'), names = args.filter(a => !a.startsWith('--'));
  const all = (fs.existsSync(models) ? fs.readdirSync(models) : []).filter(f => f.endsWith('.mjs') && !f.startsWith('_')).map(f => f.slice(0, -4));
  for (const n of names) if (!all.includes(n)) throw new Error(`No model called ${n}. There are ${all.join(', ')}`);
  // whatever a model imports from this folder is part of its source
  const stamp = n => {
    const h = createHash('sha256');
    for (const f of [...source(path.join(models, n + '.mjs')), path.join(here, 'pack.mjs')].sort()) h.update(read(f));
    return h.digest('hex');
  };
  fs.mkdirSync(stamps, { recursive: true });
  const old = n => {
    try {
      return !force && fs.existsSync(path.join(build, n + '.bin')) && read(path.join(stamps, n)).toString() === stamp(n);
    } catch {
      return false;
    }
  };
  const todo = (names.length ? names : all).filter(n => !old(n));
  let bad = 0;
  const packs = shared && path.join(shared, 'packs'), kept = (n, s, x) => path.join(packs, `${n}.${s.slice(0, 24)}.${x}`);
  if (packs) fs.mkdirSync(packs, { recursive: true });
  const copy = (a, b) => {
    fs.copyFileSync(a, b + '.' + process.pid);
    fs.renameSync(b + '.' + process.pid, b);
  };
  const next = async () => {
    for (let n; (n = todo.shift()); ) {
      const s = stamp(n);
      // the same one may be in work next door: then it is waited for
      const lock = packs && kept(n, s, 'lock');
      for (let told = 0; packs && !force && !fs.existsSync(kept(n, s, 'json')); ) {
        try {
          fs.writeFileSync(lock, String(process.pid), { flag: 'wx' });
          break;
        } catch {}
        try {
          process.kill(+fs.readFileSync(lock, 'utf8') || 1, 0);
        } catch (e) {
          if (e.code === 'ESRCH') fs.rmSync(lock, { force: true });
        }
        if (!told++) console.log(n + ': in work next door');
        await new Promise(r => setTimeout(r, 700));
      }
      if (packs && !force && fs.existsSync(kept(n, s, 'json'))) {
        for (const x of ['bin', 'json']) copy(kept(n, s, x), path.join(build, `${n}.${x}`));
        fs.writeFileSync(path.join(stamps, n), s);
        fs.rmSync(lock, { force: true });
        console.log(n + ': as baked next door');
        continue;
      }
      const code = await new Promise(r => fork(fileURLToPath(import.meta.url), ['--one', n]).on('exit', r));
      if (code) bad++, lock && fs.rmSync(lock, { force: true });
      else {
        fs.writeFileSync(path.join(stamps, n), s);
        if (packs) for (const x of ['bin', 'json']) copy(path.join(build, `${n}.${x}`), kept(n, s, x));
        if (lock) fs.rmSync(lock, { force: true });
        // the newest four of a model are kept
        const L = packs ? fs.readdirSync(packs).filter(f => f.startsWith(n + '.') && f.endsWith('.json')).map(f => [f, fs.statSync(path.join(packs, f)).mtimeMs]).sort((a, b) => b[1] - a[1]) : [];
        for (const [f] of L.slice(4)) for (const g of [f, f.replace(/json$/, 'bin')]) fs.rmSync(path.join(packs, g), { force: true });
      }
    }
  };
  if (!todo.length) console.log('Every model is baked');
  await Promise.all(Array.from({ length: Math.min(os.cpus().length, todo.length) }, next));
  process.exitCode = bad ? 1 : 0;
}

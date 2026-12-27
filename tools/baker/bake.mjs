// node tools/baker/bake.mjs [names…] [--force]     bakes every model in tools/baker/models/ whose source has changed since its pack was written
// A model file is named after its pack and exports default () => ({ meshName: mesh, valueName: value, … }).
import { fork } from 'node:child_process';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { writePack } from './pack.mjs';

const here = path.dirname(fileURLToPath(import.meta.url)), build = path.resolve(here, '../../build'), models = path.join(here, 'models'), stamps = path.join(build, '.baked');
const read = f => fs.readFileSync(f);
if (process.argv[2] === '--one') {
  const name = process.argv[3], t = Date.now();
  console.log(name);
  const meta = writePack(build, name, await (await import(pathToFileURL(path.join(models, name + '.mjs')))).default());
  const L = Object.values(meta).filter(m => m && m.v);
  console.log(`${name}: ${L.length} meshes, ${L.reduce((s, m) => s + m.i / 3, 0)} triangles, ${(L.reduce((s, m) => s + m.len, 0) / 1e6).toFixed(2)} MB, ${((Date.now() - t) / 1000).toFixed(1)} s`);
} else {
  const args = process.argv.slice(2), force = args.includes('--force'), names = args.filter(a => !a.startsWith('--'));
  const all = (fs.existsSync(models) ? fs.readdirSync(models) : []).filter(f => f.endsWith('.mjs') && !f.startsWith('_')).map(f => f.slice(0, -4));
  for (const n of names) if (!all.includes(n)) throw new Error(`No model called ${n}. There are ${all.join(', ')}`);
  // whatever a model imports from this folder is part of its source
  const source = (f, seen = new Set()) => {
    if (seen.has(f)) return seen;
    seen.add(f);
    for (const [, q] of read(f).toString().matchAll(/from\s+'(\.[^']+)'/g)) source(path.resolve(path.dirname(f), q), seen);
    return seen;
  };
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
  const next = async () => {
    for (let n; (n = todo.shift()); ) {
      const s = stamp(n), code = await new Promise(r => fork(fileURLToPath(import.meta.url), ['--one', n]).on('exit', r));
      if (code) bad++;
      else fs.writeFileSync(path.join(stamps, n), s);
    }
  };
  if (!todo.length) console.log('Every model is baked');
  await Promise.all(Array.from({ length: Math.min(os.cpus().length, todo.length) }, next));
  process.exitCode = bad ? 1 : 0;
}

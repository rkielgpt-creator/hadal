// A creature too big for one go: its parts are sculpted side by side, each in a process of its own, and share one picture (atlas.mjs).
//   models/hero.mjs        export default async () => ({ ...(await parts(import.meta.url, { hero: ['./hero/helm.mjs', './hero/torso.mjs'] }, { name: 'heroMap', size: 1024 })) });
//   models/hero/helm.mjs   export default () => make(…)          a mesh, or a list of them that will be joined
//                          export const fine = 1.5               drawn finer than the rest, a number or (p, n) → number (optional)
// A finished part is kept in build/.parts until its source, or anything it imports, changes: after a small change only one part is made again.
// DRAFT=1 paints at half the size, a quarter of the work, for a quick look.
import { fork } from 'node:child_process';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import v8 from 'node:v8';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { join } from './mesh.mjs';
import { charts, layout, paint, compose, encode, split } from './atlas.mjs';

const self = fileURLToPath(import.meta.url), here = path.dirname(self);
// Several working copies side by side share what they have baked, if there is a folder .bakes beside them
export const shared = [path.resolve(here, '../../../.bakes')].find(f => fs.existsSync(f));
const shelf = shared ? path.join(shared, 'parts') : path.resolve(here, '../../build/.parts');
// every file a model is made of: whatever it names in quotes with a leading dot
export function source(f, seen = new Set()) {
  if (seen.has(f)) return seen;
  seen.add(f);
  for (const [, q] of fs.readFileSync(f, 'utf8').matchAll(/'(\.[^'\n]*\.mjs)'/g)) {
    const g = path.resolve(path.dirname(f), q);
    if (fs.existsSync(g)) source(g, seen);
  }
  return seen;
}
const key = (...L) => {
  const h = createHash('sha256');
  for (const x of L) h.update(typeof x === 'string' ? x : v8.serialize(x));
  return h.digest('hex').slice(0, 24);
};
const save = (f, x) => {
  fs.writeFileSync(f + '.' + process.pid, v8.serialize(x));
  fs.renameSync(f + '.' + process.pid, f);
};
const load = f => {
  try {
    return v8.deserialize(fs.readFileSync(f));
  } catch {
    return null;
  }
};

// no more of these at work at once than there are cores, whoever started them
async function turn(work) {
  const n = Math.max(2, os.cpus().length), slot = i => path.join(os.tmpdir(), 'hadal-bench-' + i);
  for (;;) {
    for (let i = 0; i < n; i++) {
      try {
        fs.writeFileSync(slot(i), String(process.pid), { flag: 'wx' });
      } catch {
        try {
          process.kill(+fs.readFileSync(slot(i), 'utf8') || 1, 0);
        } catch (e) {
          if (e.code === 'ESRCH') fs.rmSync(slot(i), { force: true }); // its owner is gone
        }
        continue;
      }
      try {
        return await work();
      } finally {
        fs.rmSync(slot(i), { force: true });
      }
    }
    await new Promise(r => setTimeout(r, 120));
  }
}

const bare = m => Object.fromEntries(['pos', 'nrm', 'col', 'mat', 'lay', 'scl', 'bi', 'bw', 'idx', 'idx2'].filter(k => m[k]).map(k => [k, m[k]]));
if (process.argv[2] === '--part') {
  // one part, in a process of its own: the mesh and its pieces first, then, once everybody's have been laid out, its share of the picture
  const [file, out, opt] = process.argv.slice(3), o = JSON.parse(opt);
  const mod = await import(pathToFileURL(file));
  let mesh, L;
  await turn(async () => {
    const r = await mod.default();
    mesh = Array.isArray(r) ? join(...r) : r;
    L = charts(mesh, o);
    for (const c of L) {
      const f = mod.fine === undefined ? 1 : mod.fine, P = (a, t) => [0, 1, 2].map(x => (a[mesh.idx[t * 3] * 3 + x] + a[mesh.idx[t * 3 + 1] * 3 + x] + a[mesh.idx[t * 3 + 2] * 3 + x]) / 3);
      c.fine = typeof f === 'number' ? f : c.tris.reduce((s, t) => s + f(P(mesh.pos, t), P(mesh.nrm, t)), 0) / c.tris.length;
    }
    save(out + '.mesh', { mesh: bare(mesh), charts: L });
  });
  process.once('message', async ({ scale, to }) => {
    if (to)
      await turn(async () => {
        const sum = new Float64Array(mesh.lay.length * 6);
        save(to, { sheets: L.map(c => paint(mesh, c, scale, o.pad, sum)), sum });
      });
    process.disconnect();
  });
  process.send('ready');
}

export async function parts(url, meshes, o = {}) {
  const t0 = Date.now(), dir = path.dirname(fileURLToPath(url)), pad = o.pad || 3, size = (o.size || 1024) / (+process.env.DRAFT ? 2 : 1), opt = JSON.stringify({ pad, lean: o.lean });
  fs.mkdirSync(shelf, { recursive: true });
  const all = Object.entries(meshes).flatMap(([of, L]) =>
    [L].flat().map(f => {
      const file = path.resolve(dir, f), src = [...source(file), path.join(here, 'atlas.mjs')].sort();
      return { of, file, name: path.basename(f, '.mjs'), id: path.join(shelf, path.relative(path.join(here, 'models'), file).replace(/\W+/g, '_') + '.' + key(opt, ...src.map(s => fs.readFileSync(s, 'utf8')))) };
    }),
  );
  const start = p =>
    new Promise((ok, no) => {
      p.child = fork(self, ['--part', p.file, p.id, opt], { stdio: ['ignore', 'inherit', 'inherit', 'ipc'] });
      p.over = new Promise(r => p.child.once('exit', c => (r(c), no(new Error(`${p.name} came to nothing`)))));
      p.child.once('message', () => ok());
    });
  try {
    await Promise.all(all.filter(p => !fs.existsSync(p.id + '.mesh')).map(start));
    for (const p of all) Object.assign(p, load(p.id + '.mesh'));
    const t1 = Date.now(), L = all.flatMap(p => p.charts.map(c => ({ ...c, of: p }))), { scale, place } = layout(L, size, pad, o.scale), t2 = Date.now();
    await Promise.all(
      all.map(async p => {
        const to = `${p.id}.${key(String(scale))}.paint`;
        if (fs.existsSync(to)) return p.child && p.child.send({});
        if (!p.child) await start(p);
        p.child.send({ scale, to });
        const c = await p.over;
        if (c || !fs.existsSync(to)) throw new Error(`${p.name} could not be painted`);
      }).concat(all.map(p => p.over)),
    );
    const sheets = [], t3 = Date.now();
    for (const p of all) {
      const q = load(`${p.id}.${key(String(scale))}.paint`);
      p.sum = q.sum;
      sheets.push(...q.sheets);
    }
    const { val, used } = compose(sheets, place, size), out = {}, laid = L.map((c, i) => [c, place[i], sheets[i]]);
    for (const k in meshes) {
      const M = all.filter(p => p.of === k).map(p => split(p.mesh, laid.filter(([c]) => c.of === p), size, scale, pad, p.sum, o.name));
      out[k] = { ...bare(join(...M)), uv: Float32Array.from(M.flatMap(m => [...m.uv])), map: o.name };
    }
    const jpg = encode(val, size, o.q);
    out[o.name] = { size, jpg };
    for (const p of all) console.log(`  ${p.name}: ${p.mesh.idx.length / 3} triangles, ${((100 * p.charts.reduce((s, c) => s + c.flat * (c.fine * scale) ** 2, 0)) / (size * size)).toFixed(1)}% of the picture${p.child ? '' : ', as before'}`);
    console.log(`  ${o.name}: ${size}², ${L.length} pieces, ${(1000 / scale).toFixed(2)} mm a texel, ${(used * 100).toFixed(0)}% used, ${(jpg.reduce((s, b) => s + b.length, 0) / 1e6).toFixed(2)} MB, ${((t1 - t0) / 1000).toFixed(1)} + ${((t2 - t1) / 1000).toFixed(1)} + ${((t3 - t2) / 1000).toFixed(1)} + ${((Date.now() - t3) / 1000).toFixed(1)} s`);
    // only the newest of each is worth keeping
    for (const p of all) {
      const stem = path.basename(p.id).split('.')[0] + '.', L = fs.readdirSync(shelf).filter(f => f.startsWith(stem)).map(f => [f, fs.statSync(path.join(shelf, f)).mtimeMs]).sort((a, b) => b[1] - a[1]);
      for (const [f] of L.slice(6)) fs.rmSync(path.join(shelf, f), { force: true });
    }
    return out;
  } finally {
    for (const p of all) if (p.child && p.child.exitCode === null && p.child.connected) p.child.kill();
  }
}

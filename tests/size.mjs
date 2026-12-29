// node tests/size.mjs [--report]     what the game weighs on its way to a phone, in MB as they travel, against the limits in tests/budget.json ("size"). tools/build.py runs it at its
// end for the release in dist/. Without one it weighs the skins and the sounds that lie in assets/, which are two thirds of it; tests/budget.mjs asks for that. A feature that
// needs more than 0.3 MB of new files saves as much somewhere else (docs/PLAN.md, 10)
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath, pathToFileURL } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), LIMIT = JSON.parse(fs.readFileSync(path.join(root, 'tests/budget.json'), 'utf8')).size;
const walk = d => (fs.existsSync(d) ? fs.readdirSync(d, { withFileTypes: true }).flatMap(e => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)])) : []);
export function weigh(dist = path.join(root, 'dist')) {
  const out = {}, put = (k, n) => (out[k] = (out[k] || 0) + n / 1e6), size = f => fs.statSync(f).size;
  if (fs.existsSync(path.join(dist, 'index.html'))) {
    const all = new Set(walk(dist).map(f => path.relative(dist, f).split(path.sep).join('/'))), of = p => path.join(dist, p);
    // the same choice as in src/sys/update.js (list), for a phone whose card takes pressed pictures
    for (const p of all) {
      if (p.endsWith('.half.bin') && all.has(p.replace('.half.bin', '.astc.bin'))) continue;
      if (all.has(p.slice(0, -4) + '.half.bin') || (p.startsWith('data/') && all.has(p.replace('data/', 'data/l-'))) || p.startsWith('audio/rest_')) continue;
      const wire = /\.(js|css|json|html|svg|txt)$/.test(p) ? zlib.gzipSync(fs.readFileSync(of(p)), { level: 6 }).length : size(of(p));
      put(p.startsWith('js/') ? 'scripts' : /^(audio|voice)\//.test(p) ? 'sounds' : p.endsWith('.astc.bin') ? 'skins' : p.startsWith('data/') ? 'models' : 'page', wire);
    }
    out.all = Object.values(out).reduce((a, b) => a + b, 0);
  } else {
    for (const f of walk(path.join(root, 'assets/skins'))) put('skins', size(f) * 0.93); // deflated they are so much less (tools/press.mjs)
    for (const f of walk(path.join(root, 'assets/opus'))) put('sounds', size(f));
  }
  const over = Object.entries(LIMIT).filter(([k, v]) => out[k] > v);
  return { line: Object.entries(out).map(([k, v]) => `${k} ${v.toFixed(1)}${LIMIT[k] ? ' of ' + LIMIT[k] : ''}`).join(', ') + ' MB on their way to a phone', over: over.map(([k, v]) => `${k}: ${out[k].toFixed(1)} MB, the limit is ${v}`) };
}
if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  const { line, over } = weigh();
  console.log(line + (over.length ? '\n' + over.join('\n') : ''));
  process.exit(over.length && !process.argv.includes('--report') ? 1 : 0);
}

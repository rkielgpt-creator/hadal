// node tools/climes.mjs     how big every model of the climes is → src/climes/sizes.js, so that the ground can be planned before their packs are loaded (docs/CLIMES.md).
// tools/prepare.py runs it after baking
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), build = root + '/build', T = JSON.parse(fs.readFileSync(root + '/assets/thin.json', 'utf8')), out = [];
for (const f of fs.readdirSync(build).filter(f => /^clm_\w+\.json$/.test(f)).sort()) {
  const j = JSON.parse(fs.readFileSync(`${build}/${f}`, 'utf8'));
  for (const k in j) if (j[k] && j[k].lo && j[k].v) out.push(`  ${k}: [${[...j[k].lo, ...j[k].hi].map(v => +v.toFixed(2)).join(', ')}, ${Math.round(((T[k] && T[k].i2) || j[k].i2 || j[k].i) / 3)}],`);
}
const text = `// How big each model of the climes is: [least x, y, z, most x, y, z, triangles of its coarse version]. Written by tools/climes.mjs, never by hand\nfor (const [n, q] of Object.entries({\n${out.join('\n')}\n})) Climes.SIZES[n] = { lo: q.slice(0, 3), hi: q.slice(3, 6), w: q[6] };\n`;
const at = root + '/src/climes/sizes.js';
if (!fs.existsSync(at) || fs.readFileSync(at, 'utf8') !== text) fs.writeFileSync(at, text);
console.log(out.length + ' models of climes');

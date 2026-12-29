// loads the generator and all region and room files into node, the way the worker does, with the size of every baked mesh
import fs from 'fs'; import path from 'path'; import vm from 'vm'; import { fileURLToPath } from 'url'; import { execFileSync } from 'child_process';
export const HOME = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export function sizes() {
  const out = {}, T = JSON.parse(fs.readFileSync(HOME + '/assets/thin.json', 'utf8')); for (const f of fs.readdirSync(HOME + '/build')) if (f.endsWith('.json')) { const j = JSON.parse(fs.readFileSync(HOME + '/build/' + f, 'utf8')); for (const k in j) if (j[k] && j[k].lo && j[k].v) out[k] = { lo: j[k].lo, hi: j[k].hi, tris: j[k].i / 3, lod: (j[k].i2 || 0) / 3, w: Math.round(((T[k] && T[k].i2) || j[k].i2 || j[k].i) / 3), pack: f.slice(0, -5) }; } return out;
}
// a fresh copy of the whole generator in its own world; returns the globals asked for
export function load(extra = '') {
  execFileSync('python3', [HOME + '/tools/manifest.py']); const all = JSON.parse(fs.readFileSync(HOME + '/src/manifest.json', 'utf8')).scripts.filter(s => /^(core\/(math|registry)|gen\/|regions\/|rooms\/|climes\/)/.test(s) && s !== 'gen/host');
  const src = all.map(s => fs.readFileSync(`${HOME}/src/${s}.js`, 'utf8') + `\n//# end ${s}\n`).join('\n');
  // inside a function rather than a separate context, where every use of Math would be slow
  return vm.runInThisContext('(function(self,window){' + src + `\n;return {Realm,Chance,Regions,Rooms,Bestiary,Items,hullD,lockAt,gmix,gname,Site,Land,Lattice,KIT,buildNode,runAll,sitesFor,contour,smooth,LOCK,SOFT,CELL,skyVolume,setSizes(z){MESH_BOX=z;KIT.cache={};}${extra}};})`, { filename: 'generator.js' })({}, {});
}
// the hand-made height field of the first level, as World.setup unpacks it
export function envField() {
  const j = JSON.parse(fs.readFileSync(HOME + '/build/env.json')), b = fs.readFileSync(HOME + '/build/env.bin'), [o, n] = j.height, d = j.heightDim, k = n / 2, h = new Float32Array(k); let p = 0; for (let i = 0; i < k; i++) { const z = b[o + i] | (b[o + k + i] << 8); p += z & 1 ? -((z + 1) >> 1) : z >> 1; h[i] = p / 512 - 2; } return { h, w: d[0], d: d[1], x0: d[2], z0: d[3], sx: d[4], sz: d[5], solids: j.solids, meta: j, bin: b };
}

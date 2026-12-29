// node tools/opus/apart.mjs dist/audio     A phone keeps two of every three newer takes at hand and never opens the third (Snd.fetch). In a release those lie in packs of their own,
// rest_core.bin beside more_core.bin, and a phone does not fetch them (src/sys/update.js, Snd.need). tools/build.py runs it; tools/prepare.py lays the whole ones out again
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
const dir = path.resolve(process.argv[2]), read = f => fs.readFileSync(new URL('../../src/audio/' + f, import.meta.url), 'utf8'),
  aside = vm.runInNewContext('(' + /^const ASIDE = (new RegExp\([\s\S]*?\n\));/m.exec(read('score.js'))[1] + ')', { RegExp }),
  file = path.join(dir, 'index.json'), ix = JSON.parse(fs.readFileSync(file));
if (!read('audio.js').includes("if (this.lean && !aside && /^more_(core|foe)/.test(p) && /[369]$/.test(n)) return;")) throw new Error('Snd.fetch leaves out other takes by now: say so here as well');
let bytes = 0;
for (const [p, q] of Object.entries(ix.packs)) {
  if (!/^more_(core|foe)/.test(p)) continue;
  const bin = fs.readFileSync(path.join(dir, q.f)), two = [{}, {}], out = [[], []], at = [0, 0];
  for (const [n, a] of Object.entries(q.at)) {
    const k = /[369]$/.test(n) && !aside.test(n) ? 1 : 0;
    two[k][n] = [at[k], ...a.slice(1)];
    out[k].push(bin.subarray(a[0], a[0] + a[1]));
    at[k] += a[1];
  }
  if (!at[1]) continue;
  const r = p.replace('more_', 'rest_');
  fs.writeFileSync(path.join(dir, q.f), Buffer.concat(out[0]));
  fs.writeFileSync(path.join(dir, r + '.bin'), Buffer.concat(out[1]));
  q.at = two[0];
  ix.packs[r] = { ...q, f: r + '.bin', at: two[1] };
  bytes += at[1];
}
fs.writeFileSync(file, JSON.stringify(ix));
console.log(`takes that phones never open, in packs of their own: ${(bytes / 1e6).toFixed(2)} MB`);

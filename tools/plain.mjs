// node --expose-internals tools/plain.mjs dist/js     every script under that folder, written with plain letters only and without its comments; tools/build.py does it for a release
// A browser keeps the text of a script for as long as the page lives. One curly quote in it and Safari holds the whole file a second time with two bytes for every letter;
// a file of nothing but ASCII is held once, as it came. For all of the game that is about a dozen megabytes. Lines keep their numbers. What comes out is read back and
// compared with what went in, piece by piece.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
const acorn = createRequire(import.meta.url)('internal/deps/acorn/acorn/dist/acorn');
const files = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => (e.isDirectory() ? files(path.join(d, e.name)) : e.name.endsWith('.js') ? [path.join(d, e.name)] : []));
const read = (text, onComment) => acorn.parse(text, { ecmaVersion: 'latest', sourceType: 'script', allowAwaitOutsideFunction: true, onComment });
const open = s => s.replace(/\\u([0-9a-f]{4})/gi, (_, h) => String.fromCharCode(parseInt(h, 16)));
// the same piece? Where it stands and how it is written do not count, what it means does
const same = (a, b, at) => {
  if (a === b) return;
  if (typeof a !== typeof b || a === null || b === null || typeof a !== 'object') throw Error(`${at}: ${String(a).slice(0, 60)} became ${String(b).slice(0, 60)}`);
  if (a instanceof RegExp) return void (open(a.source) === open(b.source) && a.flags === b.flags ? 0 : same(a.source, b.source, at));
  const ka = Object.keys(a), kb = Object.keys(b);
  if (ka.length !== kb.length) throw Error(at + ': another shape');
  for (const k of ka) if (!/^(start|end|raw)$/.test(k)) k === 'pattern' ? same(open(a[k]), open(b[k]), at) : same(a[k], b[k], at + '.' + k);
};
let n = 0, was = 0, is = 0;
for (const f of files(process.argv[2])) {
  const text = fs.readFileSync(f, 'utf8'), notes = [];
  const tree = read(text, (block, t, from, to) => t[0] !== '!' && notes.push([from, to])); // /*! … */ is a licence, and stays
  let out = '', at = 0;
  for (const [from, to] of notes) {
    let a = from;
    while (a > at && (text[a - 1] === ' ' || text[a - 1] === '\t')) a--;
    const alone = (a === 0 || text[a - 1] === '\n') && (to === text.length || text[to] === '\n');
    // (between two words something has to stay)
    out += text.slice(at, a) + '\n'.repeat(text.slice(from, to).split('\n').length - 1) + (alone || to === text.length || text[to] === '\n' ? '' : ' ');
    at = to;
  }
  out += text.slice(at);
  if (/\\[^\x00-\x7f]/.test(out)) throw Error(f + ': a backslash before a letter that has to be written out');
  out = out.replace(/[^\x00-\x7f]/g, c => '\\u' + c.charCodeAt(0).toString(16).padStart(4, '0'));
  same(tree, read(out), path.basename(f));
  if (out.split('\n').length !== text.split('\n').length) throw Error(f + ': its lines have moved');
  fs.writeFileSync(f, out);
  n++;
  was += text.length;
  is += out.length;
}
console.log(`${n} scripts in plain letters, ${(was / 1e6).toFixed(2)} million of them before and ${(is / 1e6).toFixed(2)} now`);

// node tests/sounds.mjs: every sound the game can ask for exists, every file in the index is whole, and none is silent.
// Run python3 tools/prepare.py first. Names built from parts are listed in BUILT; add to it when a script builds a new one.
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import { is, open } from '../tools/opus/open.mjs';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'),
  ship = path.join(root, 'build/snd/ship'),
  ix = JSON.parse(fs.readFileSync(path.join(ship, 'index.json'))),
  bad = [],
  have = new Set(),
  kept = new Map(), // where each of them is kept
  loops = new Set(), // without an end: something has to stop them
  T = vm.runInNewContext(fs.readFileSync(path.join(root, 'src/audio/score.js'), 'utf8') + fs.readFileSync(path.join(root, 'src/audio/layers.js'), 'utf8') + ';({ ALIAS, TREAD, PLACES, LAID, SCORE, KEEPERS, HALLS, AIR_OF, SHORE, HAPPENS, SMALL })'),
  // tables that stand alone in other files
  table = (f, ...names) => names.map(n => vm.runInNewContext('(' + new RegExp('^const ' + n + ' = (\\{[\\s\\S]*?\\n?\\});', 'm').exec(fs.readFileSync(path.join(root, f), 'utf8'))[1] + ')')),
  [MET, FALLS, ARMED] = table('src/audio/strikes.js', 'MET', 'FALLS', 'ARMED'),
  [HEARD, BRUSHED] = table('src/gen/heard.js', 'HEARD', 'BRUSHED'),
  [SOLID] = table('src/audio/strikes.js', 'SOLID'),
  [INSIDE] = table('src/core/wounds.js', 'INSIDE'),
  [WRECK] = table('src/core/wreck.js', 'WRECK');
let files = 0;
for (const [p, k] of Object.entries(ix.packs)) {
  const bin = fs.readFileSync(path.join(ship, k.f));
  for (const [n, a] of Object.entries(k.at)) {
    files++;
    const [at, size, vol, , samples] = a;
    if (at + size > bin.length || size < 200) bad.push(`${p}/${n} is cut short`);
    else if (is(bin.subarray(at, at + size))) {
      // Opus (tools/opus/press.py): as long as the list says, its packets fill it to the last byte, and some of them are opened
      const u = bin.subarray(at, at + size), long = Math.round((samples * 48000) / 44100);
      let i = 8;
      while (i < size) { const l = u[i++]; i += l > 251 ? l + 4 * u[i++] : l; }
      if (i !== size) bad.push(`${p}/${n}: its packets do not fit`);
      if (Math.abs(u.readUInt32LE(2) - long) > 1) bad.push(`${p}/${n} is ${u.readUInt32LE(2)} samples long and not ${long}`);
      if (files % 9 === 0) {
        const x = await open(u), most = x[0].reduce((m, v) => Math.max(m, Math.abs(v)), 0);
        if (!(most > 0.004 && most < 1.6) || x[0].length !== u.readUInt32LE(2)) bad.push(`${p}/${n} opens wrong: ${x[0].length} samples, the loudest ${most}`);
      }
    } else if (bin[at] !== 0xff && bin.toString('latin1', at, at + 3) !== 'ID3') bad.push(`${p}/${n} is neither Opus nor an mp3`);
    if (!(vol > 0 && vol < 12) || !(samples > 1000)) bad.push(`${p}/${n} has strange numbers`);
    for (const q of [n, n.replace(/(\D)\d+$/, '$1')]) {
      have.add(q);
      kept.set(q, (kept.get(q) || new Set()).add(p.replace(/^more_/, '')));
    }
    if (a[7] > 0) loops.add(n);
  }
}
for (const n of loops) if (have.has(n + '1') || have.has(n + '2')) bad.push(`${n} goes round and has more than one take: Snd.at would play it now and then`);
for (const [n, c] of Object.entries(ix.cells)) if (!fs.existsSync(path.join(ship, c.f))) bad.push('no file for ' + n);

const want = new Map(),
  ask = (n, where) => want.has(n) || want.set(n, where),
  BUILT = { mourner: ['Notice', 'Atk', 'Wind', 'Hurt', 'Stagger', 'Die'], gate_: ['parish', 'kelp', 'vents'], head_: ['fight', 'quiet', 'treasure', 'refuge', 'lair'] };
for (const b in BUILT) for (const e of BUILT[b]) ask(b + e, 'BUILT');
const walk = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => (e.isDirectory() ? walk(path.join(d, e.name)) : e.name.endsWith('.js') ? [path.join(d, e.name)] : []));
for (const f of walk(path.join(root, 'src')))
  fs.readFileSync(f, 'utf8')
    .split('\n')
    .forEach((l, i) => {
      const where = path.relative(root, f) + ':' + (i + 1);
      for (const m of l.matchAll(/(?:Snd|this)\.(?:play_?|at|spot|run)\((?:\s*(?:this|A), )?\s*([^{;]*)|\bc\.sound\(\s*('[^']+')/g)) {
        if (/Snd|\.sound/.test(m[0]) || /audio[\\/]/.test(f)) {
          // only the first argument, with both sides of a choice
          const first = (m[1] || m[2]).split(',')[0];
          for (const q of first.replace(/[!=]==?\s*'[^']*'/g, '').matchAll(/'(\w+)'/g))
            if (!/^\w+_$/.test(q[1]) && first.trim() !== `'${q[1]}' +` && !new RegExp(`'${q[1]}'\\s*\\+|\\+\\s*'${q[1]}'`).test(first)) {
              ask(q[1], where);
              if (/\.play_?\(/.test(m[0]) && loops.has(q[1])) bad.push(`${where} plays ${q[1]}, which has no end: it breaks off after a while. Use Snd.run or Snd.at`);
            }
        }
      }
      for (const m of l.matchAll(/\b(?:snd|swing|sound|crack|old): '(\w+)'/g)) ask(m[1], where);
      // what lies on the ground of a region is trodden on (Snd.crunch)
      for (const m of l.matchAll(/\bcoat: \{ m: '(\w)(\w+)'/g)) ask('under' + m[1].toUpperCase() + m[2], where);
    });
for (const p in T.PLACES) for (const e of T.PLACES[p].events || []) ask(e.n, 'PLACES.' + p);
for (const [n] of T.SHORE.sounds) ask(n, 'SHORE');
for (const [, k, n] of fs.readFileSync(path.join(root, 'src/audio/people.js'), 'utf8').matchAll(/(\/, |: )'(\w+)'/g)) ask(n, 'people.js');
for (const n of ['wickDoes', 'corrowDoes']) ask(n, 'Snd.does');
for (const m of /TICKS: \{(.*)\}/.exec(fs.readFileSync(path.join(root, 'src/ui/ui.js'), 'utf8'))[1].matchAll(/\['(\w+)'/g)) ask(m[1], 'UI.TICKS');
for (const n in T.LAID) for (const l of T.LAID[n]) ask(l[0], 'LAID.' + n);
for (const n in T.SMALL) ask(n, 'SMALL');
for (const k in T.HAPPENS) for (const e of T.HAPPENS[k]) ask(e[0], 'HAPPENS.' + k);
for (const m of Object.values(T.TREAD)) for (const k of ['step', 'scuff', 'creep']) ask(k + m, 'TREAD');
// blows, and what stands in rooms
for (const [m, [a, b]] of Object.entries(MET)) ask(a, 'MET.' + m), ask(b, 'MET.' + m);
for (const T2 of [FALLS, ARMED]) for (const k in T2) ask(T2[k], 'strikes.js: ' + k);
for (const k in WRECK.lands) ask(WRECK.lands[k], 'WRECK.lands.' + k);
for (const i in INSIDE) for (const w of ['in', 'out']) { const k = INSIDE[i].like || i; ask(w + k[0].toUpperCase() + k.slice(1), 'INSIDE.' + i); }
for (const T2 of [HEARD, BRUSHED]) for (const k in T2) ask(T2[k][0], 'heard.js: ' + k);
// what grows on the ground of a region is heard by its name (src/audio/meadow.js), and has to be kept where the region finds it
ask('gustLeaves', 'meadow.js');
for (const f of fs.readdirSync(path.join(root, 'src/regions'))) {
  const list = /undergrowth: \[([\s\S]*?)\n\s*\],/.exec(fs.readFileSync(path.join(root, 'src/regions', f), 'utf8')),
    id = f.replace(/(_\w+)?\.js$/, ''),
    here = n => have.has(n) && ['core', T.PLACES[id].pack].some(p => kept.get(n).has(p));
  if (!list) continue;
  for (const [, a, b] of list[1].matchAll(/kind: '(\w)(\w+)'/g))
    if (!['thru', 'tread', 'shy', 'wake'].some(k => here(k + a.toUpperCase() + b))) bad.push(`${a + b} grows in ${id}, and nothing is heard of it`);
  for (const n of ['Grows', 'Meadow']) if (!here(id + n)) bad.push(`there is undergrowth in ${id}, and no ${id + n} is kept with it`);
}
// and so is the ground itself, when the light first gets to it (src/audio/rising.js): what closes, by its matter, and the ring and the note of a region
for (const m in SOLID) {
  for (const n of SOLID[m]) if (n) ask(n, 'SOLID.' + m);
  if (m !== 'silt') ask('sets' + (m === 'leather' ? 'Weed' : m === 'glass' ? 'Shell' : m[0].toUpperCase() + m.slice(1)), 'rising.js: ' + m);
}
for (const id of ['shoal', 'parish', 'kelp', 'vents']) for (const n of ['Ring', 'Note']) if (!(kept.get(id + n) || new Set()).has(T.PLACES[id].pack)) bad.push(`new ground in ${id} has no ${id + n}`);
for (const k of ['step', 'scuff', 'creep']) want.delete(k); // chosen by what the ground is
for (const [n, where] of want) if (!have.has(T.ALIAS[n] || n)) bad.push(`${where} asks for ${n}, which does not exist`);
// how rooms answer, and what hangs in the air of each kind of room that a place has
for (const k in T.HALLS) if (!ix.cells[T.HALLS[k][0]]) bad.push(`HALLS.${k} answers with ${T.HALLS[k][0]}, which does not exist`);
for (const p in T.PLACES) if (!T.HALLS[T.PLACES[p].air]) bad.push(`the air of ${p} is not in HALLS`);
for (const p in T.AIR_OF)
  for (const k in T.AIR_OF[p]) {
    const n = p + 'Air' + ((T.HALLS[k] || [])[3] || k[0].toUpperCase() + k.slice(1));
    if (!T.HALLS[k]) bad.push(`AIR_OF.${p} has ${k}, which is not in HALLS`);
    else if (!have.has(n)) bad.push(`nothing hangs in the air of AIR_OF.${p}.${k}: no ${n}`);
  }
// the music of the places that can be visited
for (const p of ['shoal', 'parish', 'kelp', 'vents']) {
  const s = T.SCORE[p];
  for (const n of [s.bed, s.lean, ...s.says, ...s.fight.cells, ...s.fight.high]) if (!ix.cells[n]) bad.push('no music called ' + n);
}
for (const k of ['sisters', 'tamsin']) for (const f of T.KEEPERS[k].form) for (const n of f.cells) if (!ix.cells[n]) bad.push('no music called ' + n);
console.log(files + ' sounds in the index, ' + want.size + ' names asked for');
if (bad.length) {
  console.log(bad.join('\n'));
  process.exit(1);
}
console.log('nothing is missing');

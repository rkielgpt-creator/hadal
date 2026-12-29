// node tools/tests/save_unit.mjs   checks saving without a browser: every way a write can be cut off, refused, damaged or outgrown
import fs from 'fs'; import vm from 'vm'; import path from 'path'; import { fileURLToPath } from 'url';
const HOME = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..'), src = f => fs.readFileSync(`${HOME}/src/core/${f}.js`, 'utf8');
let bad = 0, n = 0; const ok = (c, t) => { n++; if (!c) { bad++; console.log('FAILED', t); } }, wait = ms => new Promise(r => setTimeout(r, ms));
// a browser made of paper. disk = { local: Map, base: Map }; knife(op, key, text) may throw or return a shortened text to act out an accident
function world(disk, { knife = null, noLocal = 0, noBase = 0, slowBase = 0, inside = null } = {}) {
  const cut = (w, k, t) => (knife ? knife(w, k, t) : t), errs = [];
  const local = { getItem: k => (disk.local.has(k) ? disk.local.get(k) : null), setItem: (k, t) => { t = cut('local', k, String(t)); if (t !== null) disk.local.set(k, t); }, removeItem: k => { disk.local.delete(k); } };
  const base = { open() { const r = {}; setTimeout(() => { if (noBase) { r.error = new Error('refused'); r.onerror(); return; } const db = { createObjectStore() { }, close() { }, transaction(_, mode) { const t = {}, todo = []; const st = { get: k => { const q = {}; todo.push(() => (q.result = disk.base.get(k))); return q; }, put: (v, k) => { todo.push(() => { const x = cut('base', k, v); if (x !== null) disk.base.set(k, x); }); return {}; }, delete: k => { todo.push(() => disk.base.delete(k)); return {}; } }; t.objectStore = () => st; setTimeout(() => { try { todo.forEach(f => f()); t.oncomplete && t.oncomplete(); } catch (e) { t.error = e; t.onerror && t.onerror(); } }, 0); return t; } }; r.result = db; r.onupgradeneeded && r.onupgradeneeded(); r.onsuccess(); }, slowBase); return r; } };
  const L = {}, document = { readyState: 'complete', visibilityState: 'visible', addEventListener: (e, f) => (L[e] = f), querySelectorAll: () => [].concat(inside || []).map(textContent => ({ textContent })) };
  const g = { console: { ...console, error: (...a) => errs.push(a.join(' ')) }, setTimeout, clearTimeout, document, addEventListener: (e, f) => (L[e] = f), Date, Math, JSON, Promise, Map, Object, Error }; g.window = g; if (!noBase || 1) g.indexedDB = base;
  Object.defineProperty(g, 'localStorage', { get() { if (noLocal) throw new Error('denied'); return local; } });
  vm.createContext(g); vm.runInContext(src('registry') + src('save') + ';window.Save=Save;window.Bus=Bus;', g); return { Save: g.Save, Bus: g.Bus, L, errs };
}
const disk = () => ({ local: new Map(), base: new Map() });
const hero = (S, start = 0) => { const h = { x: start, fresh: 0 }; S.part('hero', { save: () => ({ x: h.x }), load: o => (h.x = o.x), fresh: () => { h.x = 0; h.fresh++; }, card: () => ({ place: 'step ' + h.x }) }); return h; };

{ // the ordinary life of a descent
  const d = disk(); let w = world(d); let h = hero(w.Save); await w.Save.ready; ok(w.Save.best() === -1, 'empty at first'); w.Save.begin(0); h.x = 5; ok(await w.Save.now('rest'), 'kept'); h.x = 6; await w.Save.now('room'); ok(w.Save.lasting, 'lasting');
  w = world(d); h = hero(w.Save); await w.Save.ready; ok(w.Save.best() === 0 && w.Save.slots[0].card.place === 'step 6', 'found again'); ok(w.Save.resume(0) && h.x === 6, 'resumed');
  // only one cupboard left
  for (const k of ['local', 'base']) { const e = disk(); e[k] = new Map(d[k]); w = world(e); h = hero(w.Save); await w.Save.ready; w.Save.resume(0); ok(h.x === 6, 'from ' + k + ' alone'); }
  // a new descent in the same place, and the old one does not float up
  w = world(d); h = hero(w.Save); await w.Save.ready; w.Save.begin(0); ok(h.fresh === 1 && h.x === 0, 'fresh'); h.x = 1; await w.Save.now(); w = world(d); h = hero(w.Save); await w.Save.ready; w.Save.resume(0); ok(h.x === 1, 'new one wins');
  await w.Save.forget(0); w = world(d); await w.Save.ready; ok(w.Save.best() === -1, 'let go');
}
{ // cut off at every single storage step, in three ways: refusal, silence, half a text
  for (const how of ['throw', 'silent', 'half']) for (let at = 1; at < 14; at++) {
    const d = disk(); let w = world(d), h = hero(w.Save); await w.Save.ready; w.Save.begin(1); h.x = 1; await w.Save.now(); h.x = 2; await w.Save.now();
    let k = 0; w = world(d, { knife: (c, key, t) => { if (!/s1/.test(key)) return t; if (++k < at) return t; if (how === 'throw') throw new Error('gone'); if (how === 'silent') return null; return k === at ? t.slice(0, t.length >> 1) : null; } }); h = hero(w.Save); await w.Save.ready; w.Save.resume(1); for (const x of [3, 4, 5]) { h.x = x; await w.Save.now(); }
    w = world(d); h = hero(w.Save); await w.Save.ready; ok(w.Save.slots[1], `${how} at ${at}: something is left`); w.Save.resume(1); ok(h.x >= 2 && h.x <= 5, `${how} at ${at}: x=${h.x}`); if (at > 6) ok(h.x === 5 || h.x === 4, `${how} at ${at}: lost more than a step (${h.x})`);
  }
}
{ // the page dies while the slow cupboard is still writing: the quick one has it
  const d = disk(); const w = world(d); const h = hero(w.Save); await w.Save.ready; w.Save.begin(0); h.x = 9; w.Save.now('away'); const e = { local: new Map(d.local), base: new Map() }; const v = world(e); const q = hero(v.Save); await v.Save.ready; v.Save.resume(0); ok(q.x === 9, 'written at once');
}
{ // cupboards refused, one or both; one that opens late
  let d = disk(), w = world(d, { noLocal: 1 }), h = hero(w.Save); await w.Save.ready; w.Save.begin(0); h.x = 3; ok(await w.Save.now(), 'base alone'); w = world(d, { noLocal: 1 }); h = hero(w.Save); await w.Save.ready; w.Save.resume(0); ok(h.x === 3, 'base alone, again');
  d = disk(); w = world(d, { noLocal: 1, noBase: 1 }); h = hero(w.Save); await w.Save.ready; w.Save.begin(0); h.x = 3; ok(await w.Save.now(), 'memory'); ok(!w.Save.lasting, 'memory is not lasting'); w.Save.live = -1; ok(w.Save.resume(0) && h.x === 3, 'memory holds');
  d = disk(); w = world(d, { noLocal: 1 }); h = hero(w.Save); await w.Save.ready; w.Save.begin(0); h.x = 7; for (let i = 0; i < 9; i++) await w.Save.now(); const old = w.Save.slots[0].run;
  w = world(d, { slowBase: 3400 }); h = hero(w.Save); await w.Save.ready; ok(w.Save.best() === -1, 'asleep'); w.Save.begin(0); h.x = 1; await w.Save.now(); await wait(700); h.x = 2; await w.Save.now(); w = world(d); h = hero(w.Save); await w.Save.ready; ok(w.Save.slots[0].run !== old && w.Save.slots[1] && w.Save.slots[1].run === old, 'late cupboard: both descents live'); w.Save.resume(0); ok(h.x === 2, 'late cupboard: new one'); w.Save.live = -1; w.Save.resume(1); ok(h.x === 7, 'late cupboard: old one');
}
{ // versions, strangers and faulty parts
  const d = disk(); let w = world(d); w.Save.part('a', { v: 1, save: () => ({ n: 1 }), load() { } }); w.Save.part('gone', { save: () => 'keep me', load() { } }); await w.Save.ready; w.Save.begin(0); await w.Save.now();
  w = world(d); let got = null; w.Save.part('a', { v: 3, up: (o, from) => ({ n: o.n + 10 * from }), save: () => got, load: o => (got = o) }); w.Save.part('late', { save: () => 1, fresh: () => (w.fresh = 1) }); await w.Save.ready; w.Save.resume(0); ok(got && got.n === 11, 'part carried forward'); ok(w.fresh === 1, 'part younger than the save starts fresh'); await w.Save.now(); ok(w.Save.slots[0].parts.gone[1] === 'keep me', 'unknown part travels along'); ok(w.Save.slots[0].parts.a[0] === 3, 'part version written');
  w = world(d); let fr = 0, other = null; w.Save.part('a', { v: 3, save() { throw new Error('no'); }, load() { throw new Error('no'); }, fresh: () => fr++ }); w.Save.part('gone', { save: () => 'x', load: o => (other = o) }); await w.Save.ready; w.Save.resume(0); ok(fr === 1 && other === 'keep me', 'one faulty part harms no other'); await w.Save.now(); ok(w.Save.slots[0].parts.a[1].n === 11 && w.Save.slots[0].lost.a, 'its old share is not lost'); ok(w.errs.length === 2, 'and it is said aloud');
  let lateGot = null; w.Save.part('late', { save: () => 2, load: o => (lateGot = o) }); ok(lateGot === 1, 'a part that registers late still gets its share');
}
{ // as text: whole, cut, damaged, strange, newer; quotes, accents and tags survive
  const d = disk(), w = world(d), S = w.Save; let note = 'Œuvre </script><!-- "quoted" \u2028 \ud83d\udc1f'; S.part('n', { save: () => note, load: o => (note = o) }); await S.ready; S.begin(0); await S.now(); const t = S.text(0); ok(/^[\x00-\x7e]*$/.test(t) && !/</.test(t), 'plain ascii, no tags'); ok(S.unseal('\uFEFF' + t.replace('\n', '\r\n') + '\n\n').body.parts.n[1] === note, 'survives the post'); ok(S.unseal(t.slice(0, -9)).why === 'cut', 'cut'); ok(S.unseal(t.replace('"hadal"', '"hadxl"')).why === 'damaged', 'damaged'); ok(S.unseal('hello').why === 'strange', 'strange'); ok(S.unseal(t.replace('HADAL 1', 'HADAL 9')).why === 'newer', 'newer'); ok(S.unseal(null).why === 'strange', 'nothing');
  // inside the game's own file: put in the first empty place, preferred by Continue, not doubled the second time, and never over a newer one
  const e = disk(); let v = world(e, { inside: t }); await v.Save.ready; ok(v.Save.from === 0 && v.Save.best() === 0, 'inside the file'); await wait(20); v = world(e, { inside: t }); await v.Save.ready; ok(v.Save.slots.filter(Boolean).length === 1 && v.Save.best() === 0, 'not doubled'); v.Save.resume(0); v.Save.secs = 99; await v.Save.now(); v = world(e, { inside: t }); await v.Save.ready; ok(v.Save.slots[0].secs === 99, 'the further one is kept');
  const f = disk(); v = world(f); await v.Save.ready; for (const i of [0, 1, 2]) { v.Save.begin(i); await v.Save.now(); } v = world(f, { inside: t }); await v.Save.ready; ok(v.Save.carried && v.Save.slots.every(s => s.run !== v.Save.carried.run), 'no room: held aside'); await v.Save.put(2, v.Save.carried); v = world(f); await v.Save.ready; ok(v.Save.slots[2].run === w.Save.slots[0].run, 'put where asked'); const g = disk(); v = world(g); await v.Save.ready; for (const i of [0, 1, 2]) { v.Save.begin(i); await v.Save.now(); } const all = [1, 0, 2].map(i => v.Save.text(i)), runs = v.Save.slots.map(s => s.run); v = world(disk(), { inside: all }); await v.Save.ready; ok(v.Save.slots.every(s => s && runs.includes(s.run)) && v.Save.slots[v.Save.best()].run === runs[1], 'three inside one file, the first to go on with');
}
{ // leaving the page writes; settings are read at once
  const d = disk(); let w = world(d), h = hero(w.Save); await w.Save.ready; w.Save.begin(0); h.x = 4; w.L.pagehide(); ok([...d.local.keys()].some(k => /s0/.test(k)), 'pagehide'); w.Save.note('opt', { a: 1 }); w = world(d); ok(w.Save.note('opt') && w.Save.note('opt').a === 1, 'settings at once');
  h = hero(w.Save); await w.Save.ready; w.Save.resume(0); h.x = 5; w.Bus.emit('rest', {}); w.Bus.emit('room', {}); await wait(450); ok(w.Save.slots[0].card.place === 'step 5', 'autosave on events'); let said = null; w.Bus.on('saved', o => (said = o)); await w.Save.now('x'); ok(said && said.ok && said.why === 'x', 'announces itself');
}
console.log(bad ? `${bad} of ${n} failed` : `save ok (${n} checks)`); process.exit(bad ? 1 : 0);

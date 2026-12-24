// node tools/duel.mjs [--foe chorister] [--n 1] [--style mix] [--secs 40] [--runs 8] [--seed 1] [--gap 5] [--log] [--film t0:t1 --out file.json]
// The real hero, the real creatures, the real rules and camera, fought by a stand-in for a person's thumbs; no browser, no graphics card, no queue.
// Styles: mash (only light blows), mix (blows in ones to threes, rolls, wards, casts, takes openings), heavy, cast, roll (rolls through everything, strikes out of it),
// ward (stands and parries). --slow .24 is how long the stand-in needs to react, --miss .15 how often it reads a blow wrongly.
import fs from 'fs';
import vm from 'vm';
import path from 'path';
import { fileURLToPath } from 'url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'),
  A = { foe: 'chorister', n: '1', style: 'mix', secs: '40', runs: '8', seed: '1', gap: '5', slow: '.24', miss: '.15', touch: '1' };
for (let i = 2; i < process.argv.length; i++)
  if (process.argv[i].startsWith('--')) A[process.argv[i].slice(2)] = process.argv[i + 1] && !process.argv[i + 1].startsWith('--') ? process.argv[++i] : '1';
const run = (code, name) => vm.runInThisContext(code, { filename: name });
let sd = 1;
Math.random = () => {
  sd = (sd + 0x6d2b79f5) | 0;
  let t = Math.imul(sd ^ (sd >>> 15), 1 | sd);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
globalThis.reseed = s => (sd = s * 7919);
globalThis.window = globalThis;
globalThis.NOART = 1;
globalThis.matchMedia = () => ({ matches: false });
globalThis.addEventListener = () => {};
const ctx2 = () => new Proxy({}, { get: (t, k) => (k === 'measureText' ? () => ({ width: 10 }) : /Data$/.test(String(k)) ? (a, b, w, h) => ({ data: new Uint8ClampedArray(4 * (w || a || 1) * (h || b || 1)) }) : () => ({ addColorStop() {} })), set: () => true });
globalThis.document = { addEventListener() {}, querySelector: () => null, querySelectorAll: () => [], createElement: () => ({ getContext: ctx2, style: {} }), body: { classList: { toggle() {}, add() {}, remove() {} } }, documentElement: { style: {} } };
globalThis.location = { search: '' };
const order = JSON.parse(fs.readFileSync(ROOT + '/src/order.json', 'utf8')),
  dir = (d, skip = []) => {
    const f = (order.first[d] || []).slice();
    for (const x of fs.readdirSync(ROOT + '/src/' + d).sort()) if (x.endsWith('.js') && !f.includes(x.slice(0, -3)) && !skip.includes(x.slice(0, -3))) f.push(x.slice(0, -3));
    return f.map(x => d + '/' + x);
  };
globalThis.__A = A;
globalThis.__P = {};
for (const f of fs.readdirSync(ROOT + '/build')) {
  if (!/\.json$/.test(f) || /^(env|mat_|hero_)/.test(f)) continue;
  const j = JSON.parse(fs.readFileSync(ROOT + '/build/' + f, 'utf8'));
  for (const k in j) __P[k] = j[k] && typeof j[k] === 'object' && !Array.isArray(j[k]) && 'attr' in j[k] ? { lo: [0, 0, 0], hi: [1, 1, 1], n: 0, k: 0 } : j[k];
}
const files = [...dir('core', ['save']), 'world/world', ...dir('actors'), ...dir('foes'), ...dir('game', ['travel'])];
const stub = `
gl = new Proxy({}, { get: (t, k) => (/^[A-Z_0-9]+$/.test(String(k)) ? 1 : () => ({})) });
var Snd = { play(n) { if (globalThis.HEAR) HEAR(n); }, music() {}, step() {}, listen() {} }, UI = new Proxy({}, { get: () => () => {} });
var Stage = { w: 844, h: 390 }, Story = { flag: () => 0 }, App = { ground: () => {} };
var Opt = { get: () => 1 };
var Input = { touch: ${A.touch === '1'}, auto: ${A.touch === '1'}, q: [], I: { mag: 0, yaw: 0, run: false, heavyHeld: false, atkHeld: false, castHeld: false, cx: 0, cy: 0, cxr: 0 }, buzz() {}, push(a) { this.q.push(a); }, take() { return this.q.splice(0); }, read() { return { ...this.I }; } };
var Assets = { all: __P, want: () => true, absent: () => false };
`;
for (const f of files) {
  if (f === 'world/world') run(stub, 'stub.js');
  try {
    run(fs.readFileSync(`${ROOT}/src/${f}.js`, 'utf8'), f + '.js');
  } catch (e) {
    console.log('load', f, e.message);
  }
}
run(fs.readFileSync(ROOT + '/tools/duel_mind.js', 'utf8'), 'duel_mind.js');
globalThis.__done && fs.writeFileSync(A.out || '/tmp/duel.json', JSON.stringify(globalThis.__done));

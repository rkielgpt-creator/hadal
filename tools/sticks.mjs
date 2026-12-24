// node tools/sticks.mjs scenes.txt out.json   (use tools/sticks.py, which calls this and draws the pictures)
// Runs the hero's real code without a browser or a graphics card: same scene files as tools/seq.py. Writes the skeleton of every frame.
import fs from 'fs';
import vm from 'vm';
import path from 'path';
import { fileURLToPath } from 'url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const S = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const run = (code, name) => vm.runInThisContext(code, { filename: name });
globalThis.window = globalThis;
globalThis.NOART = 1;
globalThis.matchMedia = () => ({ matches: false });
globalThis.addEventListener = () => {};
globalThis.document = { addEventListener() {}, querySelector: () => null, createElement: () => ({ getContext: () => new Proxy({}, { get: () => () => ({ data: [], addColorStop() {} }) }), style: {} }), body: { classList: { toggle() {} } }, documentElement: { clientWidth: 800, clientHeight: 400 } };
globalThis.location = { search: '' };
const order = JSON.parse(fs.readFileSync(ROOT + '/src/order.json', 'utf8'));
const files = ['core/math', 'core/registry', 'core/gl', 'core/textures', 'core/shaders', 'core/render', 'core/fx', 'core/anim', ...order.first.actors.map(x => 'actors/' + x), 'foes/foe'];
for (const f of files) run(fs.readFileSync(`${ROOT}/src/${f}.js`, 'utf8'), f + '.js');
globalThis.__bones = JSON.parse(fs.readFileSync(ROOT + '/build/hero.json', 'utf8')).heroBones;
run(
  `
gl = new Proxy({}, { get: (t, k) => (/^[A-Z_0-9]+$/.test(String(k)) ? 1 : () => ({})) });
var Snd = { play() {}, music() {}, step() {}, listen() {} }, UI = new Proxy({}, { get: () => () => {} }), Input = { touch: false, buzz() {} };
var Impact = { land() {}, hold() {}, step() {} }, World = { height: () => 0, collide: (x, z) => [x, z], solids: [], flames: [] };
var G = { time: 0, foes: [], beacons: [], did: {}, easy: 1, zMin: -1e9, zMax: 1e9, stop: 0, slowT: 0, slowK: 1, later: [], cam: { yaw: 0, pitch: 0.12 }, sights: [],
  hitstop(s) { this.stop = Math.max(this.stop, s); }, slowmo(k, s) { this.slowK = k; this.slowT = s; }, shake() {}, kick() {}, hurtFx() {}, dodged() {}, flarePulse() {}, onDeath() {},
  cineRiposte() {}, lockOn(f) { this.player.lock = f; }, unlock() { this.player.lock = null; }, areaHit(p, r, d, q, set) { for (const f of this.foes) if (!set.has(f) && dist2(f.pos, p) < r + f.r) { set.add(f); f.hurt(d, q, { move: 'area' }); } },
  sweep: null };
G.sweep = ${(() => {
    const s = fs.readFileSync(ROOT + '/src/game/game.js', 'utf8'),
      i = s.indexOf('  sweep(a0');
    let d = 0,
      j = s.indexOf('{', i);
    const j0 = j;
    do {
      if (s[j] === '{') d++;
      if (s[j] === '}') d--;
      j++;
    } while (d);
    return 'function ' + s.slice(i + 2, j);
  })()};
var FXp = FX; FX.q = 0.2;
const MESH = { lo: [0, 0, 0], hi: [1, 1, 1], n: 0, k: 0 };
var P = (G.player = new Player({ heroBones: __bones, hero: MESH, fluke: MESH, lantern: MESH, jelly: MESH, chain: MESH }));
`,
  'stub.js',
);
globalThis.__S = S;
run(
  `
var T = 0, Ev = [], St = [], Say = [];
var at = (t, f) => Ev.push({ t, f }), stick = (a, b, o) => St.push({ a, b, o }), say = (...x) => Say.push(x.map(v => (typeof v === 'number' ? +v.toFixed(3) : typeof v === 'object' ? JSON.stringify(v) : v)).join(' '));
var ground = f => { World.height = f; };
var foe = (x, z, o = {}) => { const f = new Foe({ x, z, hp: o.hp || 400, maxHp: o.hp || 400, r: o.r || 0.4, ...o }); f.pos = [x, World.height(x, z), z]; f.kindName = 'dummy'; f.heft = o.big ? 1 : 0; f.ripR = o.ripR || (o.big ? 2.1 : 1.45); f.h = o.h || (o.big ? 3 : 1.75); f.log = [];
  f.update = dt => { f.tickCommon && f.tickCommon(dt); if (f.tick) f.tick(dt); }; f.caps = () => [[[f.pos[0], f.pos[1] + 0.3, f.pos[2]], [f.pos[0], f.pos[1] + f.h - 0.2, f.pos[2]], f.r]]; f.core = () => [f.pos[0], f.pos[1] + f.h * 0.66, f.pos[2]]; f.lockP = f.core;
  f.hurt = (d, p, i) => { f.hp -= d; f.log.push([i.move || '?', +T.toFixed(2), d | 0, p | 0]); f.last = i; return o.metal ? 'metal' : 'flesh'; }; f.parried = () => { f.open = 3; }; f.onRiposte = f.onStab = () => {}; f.onBurn = (q, d) => { f.hp -= d; f.open = 0; f.log.push(['burn', +T.toFixed(2), d | 0]); }; G.foes.push(f); return f; };
var OUT = [];
const r3 = v => v.map(x => Math.round(x * 1000) / 1000);
for (const S of __S.scenes) {
  Ev = []; St = []; G.foes = []; G.later = []; G.stop = G.slowT = 0; World.height = () => 0; globalThis.EACH = null; T = -S.pre; Hooks.clear(); Growth.fresh();
  P.reset([0, 0, 0], 0); G.time += 5;
  let err = null; try { (0, eval)('(()=>{' + S.js + '})()'); } catch (e) { err = e; }
  const ts = S.at.length ? S.at : Array.from({ length: S.n }, (_, i) => S.t[0] + ((S.t[1] - S.t[0]) * i) / Math.max(1, S.n - 1)); let k = 0, ei = 0; const fr = [], slip = [0, 0]; let last = null; Ev.sort((a, b) => a.t - b.t);
  try { while (k < ts.length && !err) {
    while (ei < Ev.length && Ev[ei].t <= T + 1e-6) { const e = Ev[ei++]; typeof e.f === 'function' ? e.f(P) : P.press(e.f); }
    const I = { mag: 0, yaw: 0, run: false, heavyHeld: false, atkHeld: false, cx: 0, cy: 0, cxr: 0 }; for (const s of St) if (T >= s.a && T < s.b) { if (s.o.mag !== undefined) I.mag = s.o.mag; if (s.o.yaw !== undefined) I.yaw = typeof s.o.yaw === 'function' ? s.o.yaw(T) : s.o.yaw; if (s.o.run) I.run = true; if (s.o.heavy) I.heavyHeld = true; }
    const raw = 1 / 60; let q = 1; if (G.stop > 0) { G.stop -= raw; q = 0.035; } else if (G.slowT > 0) { G.slowT -= raw; q = lerp(1, G.slowK, sat(G.slowT * 5)); } const dt = raw * q; G.time += dt; G.dt = dt;
    G.combat = S.fight || G.foes.some(f => !f.dead && dist2(f.pos, P.pos) < 13);
    P.update(dt, I); for (const f of G.foes) f.update(dt); FX.step(dt); T += raw; if (globalThis.EACH) EACH(T, P);
    while (k < ts.length && T >= ts[k] - 1e-4) {
      const g = P.rig, b = P.body; k++;
      fr.push({ t: +T.toFixed(2), st: P.state, ct: +(P.ct || 0).toFixed(2), pos: r3(P.pos), yaw: P.yaw, P: g.P.map(r3), hd: r3(g.attach(5, [0, 1.72, 0])), hf: r3(g.attach(5, [0, 1.7, 0.2])), sw: [r3(b.blade(-0.16)), r3(b.blade(1.3)), r3(vadd(b.blade(0.2), qrot(b.sq, [0, 0.2, 0]))), r3(vadd(b.blade(0.2), qrot(b.sq, [0, -0.2, 0])))], lamp: [r3(g.lampP), r3(b.tip)], feet: g.feet.map(f => r3([f.w[0], f.w[1], f.w[2], f.lift, f.gy])),
        cape: Array.from(b.cape.p, x => Math.round(x * 1000) / 1000), nx: b.cape.nx, line: b.line ? b.line.map(r3) : null, chain: b.chain.p ? b.chain.p.map(r3) : null, foes: G.foes.map(f => [...r3(f.pos), f.r, f.h || 1.8]) });
    }
  } } catch (e) { err = e; }
  if (err) Say.push('ERR in "' + S.name + '": ' + (err.stack || err).split('\\n').slice(0, 4).join(' | '));
  OUT.push({ name: S.name, ang: S.ang, fix: S.fix, dist: S.dist, fr });
}
globalThis.__OUT = OUT; globalThis.__SAY = Say;
`,
  'drive.js',
);
fs.writeFileSync(process.argv[3], JSON.stringify(globalThis.__OUT));
console.log(globalThis.__SAY.join('\n'));

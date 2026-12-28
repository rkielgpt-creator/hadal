// node tools/dry.mjs tests/contacts.mjs --seed 112
// Compare real blade contacts and their ordered effects with 0.6. Check
// strokes through real bodies and local edits of their skin against the
// same code with bounds that turn nothing away. Poison the extra Chorister
// bones before posing to detect any read-before-write.
import assert from 'node:assert/strict';
import fs from 'node:fs';

export default async function ({js}) {
  const sample = dir => js(`
    const blockers = World.blockers;
    return (() => {
      const trace = [], event = name => (...args) => trace.push([name,...args]);
      const FX = {sparks:event('sparks'), dust:event('dust'), add:event('add'), flames:[]},
        // what stands there now sounds like what it is made of, and shows it where it is cut
        sound = event('sound'), Snd = {play:sound, strikes:(m,o) => sound(m === 'wood' ? 'strikeWood' : 'strikeStone',o)},
        G = {shake:event('shake')}, Input = {}, WallMarks = {groove:(p,n,a,l) => trace.push(['groove',p,n,a,l])}, Spill = {burst:event('burst')},
        Debris = {throwChips:event('chips'), pieces:[], things:[]};
      const rng = new Chance(8510), rnd = (a,b) => a + rng.rnd()*(b-a);
      const solids = Array.from({length:600}, () => [rnd(-44,44),rnd(-44,44),rnd(.05,2),rnd(.2,3)]);
      const World = {solids, blockers, solidIndex:{all:solids,n:solids.length,cells:new Map()}};
      ${fs.readFileSync(new URL('../' + dir + 'core/clash.js',import.meta.url), 'utf8')}
      Clash.floor = () => {};
      let candidates = 0;
      for (let i=0; i<360; i++) {
        const x = i%5 ? rnd(-32,32) : (i%9-4)*8, z = rnd(-24,24), y = rnd(0,2);
        const tip = [x,y,z], hilt = i%13 ? [x-1.5,y+0.2,z+0.3] : tip;
        const p = {hits:{},pos:hilt,recoil:{v:0}};
        // Temporarily append a breakable after building the static bins.
        if (i%30===1) solids.push([x,z,.2,3,'wood']);
        FX.flames = [0,0.17,0.18,3].map(d=>({p:[x,y+d,z],s:.08}));
        Debris.pieces = [0,.02,.13,.25,4].map(d=>({t:1,x:[x-d,y+d,z],v:[0,0,0],w:[0,0,0],r:.11}));
        const args = [p,hilt,[x-.2,y,z-.1],hilt,tip,1/60,i%2];
        Clash.edge(...args);
        Clash.edge(...args); // same swing must not hit a wall or piece twice
        candidates += World.blockers(x,z,1.6).length;
        trace.push([p.recoil,FX.flames,Debris.pieces]);
        if (i%30===1) solids.pop();
      }
      return {trace,candidates,all:360*solids.length};
    })();`);
  const a = await sample('v/3483cb1d46/js/'), b = await sample('src/');
  assert.deepEqual(b.trace,a.trace);
  assert(b.candidates < b.all);
  const poses = await js(`
    let calls = 0;
    const original = Chorister.prototype.extras;
    Chorister.prototype.extras = function (...args) {
      const {P,R,n} = this.rig;
      if (n !== 60) throw Error('unexpected choir layout');
      // Each of these bones has a list of its own for its place, which is written into. Its turn is still its parent's at this point.
      for (let i=22;i<n;i++) { P[i].fill(NaN); R[i] = [NaN,NaN,NaN,NaN]; }
      original.apply(this,args);
      for (let i=22;i<n;i++) {
        if (!P[i]?.every(Number.isFinite) || !R[i]?.every(Number.isFinite))
          throw Error('missing attachment '+i);
      }
      calls++;
    };
    await boot();
    UI.start(true,0,112); step(525); await App.follow;
    G.put({p:[0,0,52],yaw:0}); step(60);
    return calls;
  `);
  assert(poses > 0);
  // The body: the same strokes and the same local edits with the bounds in
  // place and with bounds that turn nothing away (boxes without end) must
  // agree to the bit, on real bodies. Some strokes lie in the plane of a
  // triangle, where the intersection is at its least exact.
  const body = await js(`
    Work.ms = 100; G.pause = async () => {}; Snd.init = () => {};
    const settle = async () => { for (let i = 0; i < 400 && (Work.q.length || Work.waiting || World.jobs.size); i++) { Work.run(50); await wait(0); } };
    await settle();
    const p = G.player, fs = [];
    G.clearFoes(); step(2);
    for (const [id, x, z] of [['chorister', -3, 3.5], ['hermit', -1.5, 5], ['mourner', 2, 5], ['hollow', 0, 7]]) {
      const sp = G.spawnFoe(id, { x: p.pos[0] + x, z: p.pos[2] + z, yaw: PI, trait: false });
      await sp.ready; fs.push(sp.foe);
    }
    for (let i = 0; i < 60; i++) { await settle(); step(1); }
    for (let i = 0; i < 2000 && !fs.every(f => f.hides && f.hides.length); i++) { await wait(5); await settle(); }
    GoreHero.ready(p);
    R.render(p.pos);
    const hides = Wounds.hides.filter(h => h.an && h.an.runs && h.dm);
    if (hides.length < 5) throw Error('too few bodies: ' + hides.length);
    const rng = new Chance(4177), rnd = (a, b) => a + rng.rnd() * (b - a);
    const open = an => ({ runs: new Float32Array(an.runs.length).map((_, i) => (i % 6 < 3 ? -Infinity : Infinity)), box: new Float32Array(an.box.length).map((_, i) => (i % 6 < 3 ? -Infinity : Infinity)) });
    const out = { strokes: 0, met: 0, edits: 0, changed: 0, ms: [0, 0, 0, 0] };
    const met = () => [gHu, gHo, gHb, gHt, gHv, gHw].map(x => Array.from(x.subarray(0, 24)).join()).join('|');
    const clock = (i, f) => { const t = performance.now(), r = f(); out.ms[i] += performance.now() - t; return r; };
    for (const h of hides) {
      const an = h.an, real = { runs: an.runs, box: an.box }, none = open(an), ix = an.d.ix, P = an.pos;
      const use = b => { an.runs = b.runs; an.box = b.box; };
      const both = (i, f) => { use(real); const x = clock(i, f); use(none); const y = clock(i + 1, f); use(real); return [x, y]; };
      // strokes
      for (let i = 0; i < 60; i++) {
        let a0, b0, a1, b1;
        const t = (rng.rnd() * (an.d.k / 3) | 0) * 3, bone = an.dom[ix[t]];
        const V = c => h.toWorld(bone, [P[ix[t + c] * 3], P[ix[t + c] * 3 + 1], P[ix[t + c] * 3 + 2]]);
        const A = V(0), B = V(1), C = V(2), mid = vmul(vadd(vadd(A, B), C), 1 / 3);
        if (i % 3 === 0) {
          // in the triangle's own plane, out by nothing or next to nothing
          const u = vnorm(vsub(B, A)), n = vnorm(vcross(vsub(B, A), vsub(C, A))), off = vmul(n, [0, 1e-13, 1e-10, 1e-7][i / 3 & 3] * (i & 1 ? 1 : -1));
          const w = vcross(n, u), s = rnd(0.2, 1.2);
          a0 = vadd(vmad(mid, u, -s), off); b0 = vadd(vmad(mid, u, s), off);
          a1 = vmad(a0, w, rnd(-0.02, 0.02)); b1 = vmad(b0, w, rnd(-0.02, 0.02));
        } else {
          const d = vnorm([rnd(-1, 1), rnd(-1, 1), rnd(-1, 1)]), m = vnorm(vcross(d, [rnd(-1, 1), rnd(-1, 1), rnd(-1, 1)])), len = rnd(0.5, 1.8), go = rnd(0.02, 0.9);
          a0 = vmad(vmad(mid, d, -len * rnd(0.2, 0.9)), m, -go / 2); b0 = vmad(a0, d, len);
          a1 = vmad(a0, m, go); b1 = vmad(vmad(b0, m, go), d, rnd(-0.1, 0.1));
        }
        const K = clamp(Math.ceil(max(vdist(b0, b1), vdist(a0, a1)) / 0.03), 2, 24);
        const [x, y] = both(0, () => { const c = Wounds.probe(h, a0, b0, a1, b1, K); return c + '#' + met(); });
        if (x !== y) throw Error('a stroke met something else: ' + [h.foe && h.foe.kindName, i]);
        out.strokes++; if (+x.split('#')[0]) out.met++;
      }
      // local edits, each on its own copy of the damage
      const dm = h.dm.slice(), w = new Wound(h, 0); w.reset();
      const D32 = new Uint32Array(h.dm.buffer, h.dm.byteOffset, h.dm.length >> 2);
      const run = (i, f) => { h.dm.set(dm); h.v0 = 1e9; h.v1 = 0; const r = clock(i, f); let x = 2166136261; for (let i = 0; i < D32.length; i++) x = Math.imul(x ^ D32[i], 16777619); return [r, h.v0, h.v1, x >>> 0].join(); };
      for (let i = 0; i < 40; i++) {
        const v = rng.rnd() * an.n | 0, c = [P[v * 3] + rnd(-0.03, 0.03), P[v * 3 + 1] + rnd(-0.03, 0.03), P[v * 3 + 2] + rnd(-0.03, 0.03)];
        const N = [an.nrm[v * 3], an.nrm[v * 3 + 1], an.nrm[v * 3 + 2]], r = [0, 0.004, 0.03, 0.09, 0.2, 0.6][i % 6], ch = i & 3;
        w.c = c; w.nn = vnorm(N[0] || N[1] || N[2] ? N : [0, 1, 0]); w.t = vnorm(vcross(w.nn, abs(w.nn[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0]));
        w.L = rnd(0.01, 0.3); w.W = rnd(0.002, 0.03); w.D = rnd(0.002, 0.08); w.gape = rnd(0.2, 1); w.kind = ['cut', 'stab', 'crush', 'cut'][i & 3]; for (let k = 0; k < WOUND_STEPS; k++) (w.off[k] = rnd(-0.1, 0.1) * w.L), (w.deep[k] = rnd(0.1, 1)); w.dent = i % 5 ? 0 : rnd(0.005, 0.03); w.dentR = rnd(0.03, 0.2);
        const edits = [
          () => paintSkin(h, c, r, ch, rnd(0.2, 1), N[0], N[1], N[2]),
          () => paintSkin(h, c, r, ch, 0.5),
          () => scorchSkin(h, an.dom[v], c, r, 0.8),
          () => paintWound(h, w),
          () => pressWound(h, w),
          () => h.near(c),
          () => h.near(c, an.dom[v]),
        ];
        for (const [j, e] of edits.entries()) {
          const st = rng.s;
          use(real); rng.s = st; const x = run(2, e);
          use(none); rng.s = st; const y = run(3, e);
          use(real);
          if (x !== y) throw Error('an edit touched something else: ' + [h.foe && h.foe.kindName, i, j]);
          out.edits++; if (x.split(',')[2] > 0) out.changed++;
        }
      }
      h.dm.set(dm); h.v0 = 1e9; h.v1 = 0;
    }
    out.bodies = hides.map(h => (h.foe && h.foe.kindName) + ' ' + h.an.n);
    return out;
  `);
  assert(body.met > body.strokes / 4, 'the strokes hardly met a body');
  assert(body.changed > body.edits / 4, 'the edits hardly touched a skin');
  console.log({ strokes: body.strokes, met: body.met, edits: body.edits, changed: body.changed, bodies: body.bodies.length,
    strokeMs: [+body.ms[0].toFixed(1), +body.ms[1].toFixed(1)], editMs: [+body.ms[2].toFixed(1), +body.ms[3].toFixed(1)] });
  console.log({swings:360,candidates:b.candidates,all:b.all,poses});
}

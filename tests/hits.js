// node tools/dry.mjs tests/hits.js --seed 112 --here        WHO=chorister,mourner N=900 PROF=1 TOP=6 as environment
// What a blow costs. The hero strikes one creature with his own moves (a blow every 45 pictures, every fourth heavy); for every picture the script of the
// wound engines is timed by itself (the blow: Player.strike; the engines: Gore.step; what goes to the card: Gore.send; drawing: FX.draw and Gore.solid) and
// what they hand to the card is counted (the card is a stand-in here, so nothing else is in it). Printed: the picture of a blow and the worst picture after
// it, in ms and KB, and how many pictures without a blow sent anything. PROF=1 names the functions inside the longest pictures (their own time; the
// timers themselves cost, so read the sums without it). The goals (briefs/scar.md): a blow under 1.5 ms in its own picture and under 60 KB, once;
// nothing sent in a picture without one.
await boot();
UI.start(true, 0, 112);
step(525);
const env = typeof process !== 'undefined' ? process.env : {},
  WHO = (env.WHO || 'chorister,mourner,hollow,hound,fencer').split(','),
  N = +(env.N || 720),
  PROF = !!env.PROF,
  TOP = +(env.TOP || 5),
  now = () => performance.now();
// ───── sections timed by themselves, a picture at a time
const sec = { strike: 0, gore: 0, send: 0, draw: 0 };
let depth = 0;
const time = (x, k, name) => {
  const f = x[k];
  x[k] = function (...a) {
    if (depth) return f.apply(this, a);
    depth = 1;
    const t = now();
    try {
      return f.apply(this, a);
    } finally {
      sec[name] += now() - t;
      depth = 0;
    }
  };
};
time(Player.prototype, 'strike', 'strike');
time(Gore, 'step', 'gore');
time(Gore, 'send', 'send');
time(Gore, 'solid', 'draw');
{
  // FX.draw holds the old effects too: only what the gore adds to it is ours, but flecks and trails are things in the air: all of it
  time(FX, 'draw', 'draw');
  time(Spill, 'early', 'draw');
}
// ───── what is handed to the card
const up = { bytes: 0, calls: 0, draws: 0, by: new Map() };
const bytes = (d, n) => (typeof d === 'number' || !d ? 0 : n ? n * d.BYTES_PER_ELEMENT : d.byteLength);
const who = () => (PROF ? (new Error().stack.split('\n').slice(3, 6).map(l => (/at (?:Object\.)?([\w$.<>]+) .*?([\w.]+\.js:\d+)/.exec(l) || /()([\w.]+\.js:\d+)/.exec(l) || ['', '', '?']).slice(1).join(' ')).join(' < ')) : '');
const sent = (k, b) => {
  if (!depth) return; // (the rest of the game: bones, cloth, land)
  up.bytes += b;
  up.calls++;
  if (PROF && b) { const w = k + ' ' + who(); up.by.set(w, (up.by.get(w) || 0) + b); }
};
gl.bufferData = (t, d, u, o, n) => (sent('bufferData', bytes(d, n)), {});
gl.bufferSubData = (t, at, d, o, n) => (sent('bufferSubData', bytes(d, n)), {});
gl.texSubImage2D = (...a) => (sent('texSubImage2D', a.length > 8 && a[8] && a[8].byteLength ? Math.min(a[8].byteLength, a[4] * a[5] * 16) : 0), {});
gl.texSubImage3D = (...a) => (sent('texSubImage3D', a[10] && a[10].byteLength ? a[10].byteLength : 0), {});
for (const k of ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced']) gl[k] = () => (depth && up.draws++, {});
// ───── PROF: every method of the engines with a timer of its own
const own = new Map(), stack = [], long = new Map(); // long: the longest single call of each, with all it calls
if (PROF) {
  const wrap = (x, on) => {
    for (const k of Object.getOwnPropertyNames(x)) {
      const d = Object.getOwnPropertyDescriptor(x, k);
      if (!d || typeof d.value !== 'function' || !d.writable || k === 'constructor' || /^class/.test(Function.prototype.toString.call(d.value).slice(0, 6))) continue;
      const f = d.value, n = on + '.' + k;
      x[k] = function (...a) {
        const e = [now(), 0];
        stack.push(e);
        try {
          return f.apply(this, a);
        } finally {
          stack.pop();
          const w = now() - e[0];
          if (w > (long.get(n) || 0)) long.set(n, w);
          own.set(n, (own.get(n) || 0) + w - e[1]);
          if (stack.length) stack[stack.length - 1][1] += w;
        }
      };
    }
  };
  for (const k of 'Wounds Cuts Runs BodyParts Gash Hew Worn Carve Section Tissue TisPic TisSkin TisBuf Spill Stains Beads Haze WallMarks LensDrops BloodWater Debris Chip PieceBones Impact Skeleton GoreTable GoreHero Fire Soon Work Passing Lying'.split(' ')) try { wrap((0, eval)(k), k); } catch {}
  for (const k of 'Anatomy Hide Wound Blow CarveMesh TisShape TisTies TisSite TisSheet TisFilm TisChain TisBit TisChunk Film Feed BodyPiece Cloud Coat Trail'.split(' ')) try { wrap((0, eval)(k).prototype, k); } catch {}
}
// ───── STEPS=1: the longest single steps of what is put off (a step of a cut, a small consequence, a job, a wound's own step …), each by name
const steps = [];
let picN = 0, whoN = 0;
if (env.STEPS) {
  const note = (name, t) => { const w = now() - t; if (w > 0.25) steps.push([w, name, whoN, picN]); };
  const cp = Cuts.piece;
  Cuts.piece = function () { const j = this.q[0], t = now(); j.k = (j.k || 0) + 1; try { return cp.call(this); } finally { note('cut ' + String(j.id).replace(/\d+$/, '') + ' step ' + j.k, t); } };
  const ss = Soon.step;
  Soon.step = function () { const q = this.q; if (!q.length) return; const sh = q.shift; q.shift = function () { const f = sh.call(this); return () => { const t = now(); try { return f(); } finally { note('soon ' + String(f).replace(/\s+/g, ' ').slice(6, 60), t); } }; }; try { return ss.call(this); } finally { delete q.shift; } };
  const wp = Work.piece;
  Work.piece = function () { const j = this.q[0], t = now(); try { return wp.call(this); } finally { if (j) note('work ' + String(j.g && j.g.toString()) + ' ' + (j.who || ''), t); } };
  const one = (x, k, name) => { const f = x[k]; x[k] = function (...a) { const t = now(); try { return f.apply(this, a); } finally { note(name, t); } }; };
  one(Wound.prototype, 'step', 'Wound.step'); one(Tissue, 'tend', 'Tissue.tend'); one(Tissue, 'lay', 'Tissue.lay'); one(Wounds, 'hurt', 'Wounds.hurt'); one(Wounds, 'still', 'Wounds.still'); one(Runs, 'step', 'Runs.step'); one(Runs, 'from', 'Runs.from');
  one(Debris, 'step', 'Debris.step'); one(Spill, 'step', 'Spill.step'); one(Stains, 'flush', 'Stains.flush'); one(Stains, 'step', 'Stains.step'); one(GoreHero, 'step', 'GoreHero.step'); one(Passing, 'step', 'Passing.step'); one(Wounds, 'batter', 'Wounds.batter'); one(Debris, 'draw', 'Debris.draw'); one(Tissue, 'draw', 'Tissue.draw'); one(Spill, 'draw', 'Spill.draw'); one(GoreTable, 'upload', 'GoreTable.upload'); one(Hide.prototype, 'flush', 'Hide.flush'); one(Fire, 'step', 'Fire.step');
  for (const k of ['step']) try { one(Coat.prototype, k, 'Coat.' + k); } catch {}
}
// ───── the fights
const p = G.player, f1 = v => v.toFixed(v < 9.95 ? 2 : 1), kb = b => (b / 1024).toFixed(1);
let blows = 0;
{
  const h = Wounds.hurt;
  Wounds.hurt = function (...a) { blows++; return h.apply(this, a); };
}
const out = [], ALL = [], P0 = p.pos.slice();
for (const id of WHO) {
  G.clearFoes();
  G.put({ p: P0, yaw: 0 });
  step(2);
  const s = G.spawnFoe(id, { x: P0[0], z: P0[2] + 1.9, yaw: PI, trait: false });
  await s.ready;
  const f = s.foe;
  if (!f) { out.push(id + ': not there'); continue; }
  for (let i = 0; i < 300 && !(f.hides && f.hides.length); i++) { step(1); await wait(2); }
  f.dormant = false;
  f.hp = f.maxHp = 9000;
  f.stanceMax = 1e9;
  p.maxHp = p.hp = 1e6;
  const pics = [];
  let was = blows;
  for (let n = 1; n <= N; n++) {
    p.hp = 1e6;
    f.hp = 9000;
    if (n % 45 === 0) p.press(n % 180 === 0 ? 'heavy' : 'atk');
    sec.strike = sec.gore = sec.send = sec.draw = 0;
    up.bytes = up.calls = up.draws = 0;
    own.clear();
    up.by.clear();
    picN = n;
    performance.pass?.(1000 / 60);
    const h0 = env.OUT ? Number(process.hrtime.bigint() / 1000n) : 0;
    G.update(1 / 60);
    R.render(p.pos);
    pics.push({ n, id, h0, h1: env.OUT ? Number(process.hrtime.bigint() / 1000n) : 0, hit: blows > was, ms: sec.strike + sec.gore + sec.send + sec.draw, ...sec, b: up.bytes, calls: up.calls, draws: up.draws, own: PROF ? [...own].sort((a, b) => b[1] - a[1]).slice(0, TOP) : null, by: PROF ? [...up.by].sort((a, b) => b[1] - a[1]).slice(0, 4) : null });
    was = blows;
  }
  ALL.push(...pics);
  whoN++;
  // the first forty pictures are left out of the quiet ones: the creature has only just come
  const hit = pics.filter(q => q.hit), rest = pics.filter(q => !q.hit && q.n > 40), mean = (l, k) => (l.length ? l.reduce((s, q) => s + q[k], 0) / l.length : 0), most = (l, k) => l.reduce((m, q) => Math.max(m, q[k]), 0);
  const wounds = (f.hides || []).reduce((s, h) => s + h.w.filter(w => w.on).length, 0), lost = Object.keys(f.lost || {}).length;
  out.push(`${id}: ${hit.length} blows, ${wounds} wounds, ${lost} parts off | a blow's picture ${f1(mean(hit, 'ms'))} ms (most ${f1(most(hit, 'ms'))}; strike ${f1(mean(hit, 'strike'))}, engines ${f1(mean(hit, 'gore'))}, send ${f1(mean(hit, 'send'))}, draw ${f1(mean(hit, 'draw'))}), ${kb(mean(hit, 'b'))} KB (most ${kb(most(hit, 'b'))})` +
    ` | other pictures ${f1(mean(rest, 'ms'))} ms, most ${f1(most(rest, 'ms'))}, over 1.5 ms: ${rest.filter(q => q.ms > 1.5).length}, ${kb(mean(rest, 'b'))} KB (most ${kb(most(rest, 'b'))}), sending: ${rest.filter(q => q.b > 0).length} of ${rest.length}, uploads ${f1(mean(rest, 'calls'))}, draws ${f1(mean(pics, 'draws'))}`);
  if (env.WIN) {
    // does it grow? the same sums over stretches of the fight
    const W = +env.WIN, w = (h) => h.w.filter(x => x.on).length;
    for (let a = 0; a < pics.length; a += W) { const l = pics.slice(a, a + W), q = l.filter(x => !x.hit); out.push(`  ${a}-${a + l.length}: ${f1(mean(q, 'ms'))} ms (engines ${f1(mean(q, 'gore'))}, send ${f1(mean(q, 'send'))}, draw ${f1(mean(q, 'draw'))}), most ${f1(most(q, 'ms'))}, ${kb(mean(q, 'b'))} KB, uploads ${f1(mean(q, 'calls'))}, draws ${f1(mean(q, 'draws'))}`); }
  }
  if (PROF) {
    for (const q of [...pics].sort((a, b) => b.ms - a.ms).slice(0, 8)) out.push(`  #${q.n}${q.hit ? ' blow' : ''} ${f1(q.ms)} ms (strike ${f1(q.strike)}, engines ${f1(q.gore)}, send ${f1(q.send)}, draw ${f1(q.draw)}) ${kb(q.b)} KB: ` + q.own.map(([k, v]) => `${k} ${f1(v)}`).join(', '));
    const all = new Map();
    for (const q of rest) for (const [k, v] of q.by) all.set(k, (all.get(k) || 0) + v);
    out.push('  the longest single calls, ms: ' + [...long].sort((a, b) => b[1] - a[1]).slice(0, +(env.LONG || 28)).map(([k, v]) => `${k} ${f1(v)}`).join(', '));
    long.clear();
    const least = [...rest].sort((a, b) => a.b - b.b)[0];
    out.push(`  the quietest picture #${least.n}: ${kb(least.b)} KB in ${least.calls} uploads, ${least.draws} draws: ` + least.by.map(([k, v]) => `${kb(v)} ${k}`).join(' | '));
    out.push('  sent without a blow, KB a picture: ' + [...all].sort((a, b) => b[1] - a[1]).slice(0, 8).map(([k, v]) => `${kb(v / rest.length)} ${k}`).join(' | '));
  }
}
if (env.STEPS) for (let w = 0; w < WHO.length; w++) out.push(`the longest single steps, ${WHO[w]} ${w + 1}: ` + steps.filter(q => q[2] === w).sort((a, b) => b[0] - a[0]).slice(0, +env.STEPS > 1 ? +env.STEPS : 16).map(q => `${f1(q[0])} ${q[1]} #${q[3]}`).join(' | '));
if (env.OUT) process.getBuiltinModule('fs').writeFileSync(env.OUT, JSON.stringify(ALL.map(q => [q.id, q.n, q.h0, q.h1, q.hit ? 1 : 0, +q.ms.toFixed(3)])));
return '\n' + out.join('\n');

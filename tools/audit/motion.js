// WHO=hero|chorister|…|all [ONLY=clip] [TOP=40] node tools/dry.mjs tools/audit/motion.js
// Plays every move and measures it, no pictures: feet that slide or sink while they are down, joints that jump (a change of speed no body could make in one
// frame), joints that spin, hands, blade and lantern through the body, poses that freeze, blades that are fastest when they cannot hurt. Worst first.
// What is already so when he simply stands or walks (the blade on his shoulder, say) is not counted against a move.
await boot();
const WHO = ENV.WHO || 'all', ONLY = ENV.ONLY || '';
UI.start(true); G.later.length = 0; G.cine = null; G.cut = false; G.mode = 'play'; G.god = true; for (const s of G.spots.slice()) G.removeFoe(s); const P = G.player;
World.height = () => 0; World.collide = (x, z) => [x, z]; World.walk = () => -5; World.solids = []; Input.read = () => ({ mag: 0, yaw: 0, run: false, heavyHeld: false, atkHeld: false, castHeld: false, cx: 0, cy: 0, cxr: 0 }); Input.take = () => []; G.script = {}; G.zMin = -1e9; G.zMax = 1e9;
const NAMES = ['root', 'pelvis', 'spine', 'chest', 'neck', 'head', 'collar L', 'upper arm L', 'forearm L', 'hand L', 'collar R', 'upper arm R', 'forearm R', 'hand R', 'thigh L', 'shin L', 'foot L', 'toe L', 'thigh R', 'shin R', 'foot R', 'toe R'];
const LIM = { 1: 0.05, 3: 0.06, 5: 0.08, 9: 0.16, 13: 0.16, 16: 0.10, 20: 0.10 };
const segd = (p1, q1, p2, q2) => { const d1 = vsub(q1, p1), d2 = vsub(q2, p2), r = vsub(p1, p2), a = vdot(d1, d1) + 1e-9, e = vdot(d2, d2) + 1e-9, f = vdot(d2, r), c = vdot(d1, r), b = vdot(d1, d2), den = a * e - b * b; let s = den > 1e-9 ? sat((b * f - c * e) / den) : 0, t = (b * s + f) / e; if (t < 0) { t = 0; s = sat(-c / a); } else if (t > 1) { t = 1; s = sat((b - c) / a); } return vdist(vmad(p1, d1, s), vmad(p2, d2, t)); };
const faults = [], add = (who, clip, kind, at, size, unit, what) => faults.push({ who, clip, kind, at, size, unit, what });
// F: frames, each { t, P: [points], R: [rotations], tip, grip, lamp, on: blade live, gy }
function measure(who, clip, F, o = {}) {
  const n = F.length; if (n < 4) return; const k = o.scale || 1;
  // feet: while a sole is down it must not travel, and it must not go under the floor
  for (const [b, nm] of [[16, 'left foot'], [20, 'right foot']]) {
    const rest = o.ankle || 0.1; let run = 0, from = 0, worst = 0, at = 0, sink = 0, sat0 = 0; const bend = (a, i) => Math.max(0, a);
    for (let i = 1; i < n; i++) {
      const a = F[i - 1].P[b], c = F[i].P[b], h = c[1] - F[i].gy, down = h < rest + 0.018 * k && Math.abs(c[1] - a[1]) < 0.012; const d = Math.hypot(c[0] - a[0], c[2] - a[2]);
      if (down) { run += d; if (run > worst) { worst = run; at = F[i].t; } } else run = 0;
      if (rest - h > sink) { sink = rest - h; sat0 = F[i].t; }
    }
    if (worst > 0.07 * k) add(who, clip, 'slides', at, worst * 100, 'cm', nm); if (sink > 0.045 * k) add(who, clip, 'sinks', sat0, sink * 100, 'cm', nm);
  }
  // joints: a jump in speed between two frames that no body could make
  for (const b in LIM) { let w = 0, at = 0; for (let i = 1; i + 1 < n; i++) { if (F[i].cut || F[i + 1].cut) continue; const A = F[i - 1], B0 = F[i], C = F[i + 1], q = j => [j.P[b][0] - j.pos[0], j.P[b][1] - j.pos[1], j.P[b][2] - j.pos[2]], a = q(A), c = q(B0), d = q(C), e = Math.hypot(d[0] - 2 * c[0] + a[0], d[1] - 2 * c[1] + a[1], d[2] - 2 * c[2] + a[2]); if (e > w) { w = e; at = C.t; } } if (w > LIM[b] * k) add(who, clip, 'snaps', at, w * 100, 'cm in a frame', NAMES[b]); }
  // turning joints
  for (const b of [3, 5, 8, 12, 15, 19]) { let w = 0, at = 0; for (let i = 1; i + 1 < n; i++) { const a = F[i - 1].R[b], c = F[i].R[b], d = F[i + 1].R[b]; if (!a || !c || !d) continue; const ang = (p, q) => 2 * Math.acos(Math.min(1, Math.abs(p[0] * q[0] + p[1] * q[1] + p[2] * q[2] + p[3] * q[3]))), x = ang(c, d) - ang(a, c); if (x > w) { w = x; at = F[i + 1].t; } } if (w > 0.55) add(who, clip, 'twists', at, w * 57.3, '° in a frame', NAMES[b]); }
  // things through the body
  const S = (f, a, b) => [f.P[a], f.P[b]], body = f => [['torso', f.P[1], f.P[3], 0.135], ['chest', f.P[3], f.P[4], 0.15], ['head', f.P[5], vlerp(f.P[4], f.P[5], 2.2), 0.105], ['left thigh', f.P[14], f.P[15], 0.075], ['right thigh', f.P[18], f.P[19], 0.075], ['left shin', f.P[15], f.P[16], 0.055], ['right shin', f.P[19], f.P[20], 0.055]];
  const deep = {}; for (const f of F) { const B1 = body(f), T = []; if (f.tip) T.push(['the blade', f.grip2 || f.grip, f.tip, 0.012, null], ); T.push(['right hand', f.P[12], f.P[13], 0.045, null], ['left hand', f.P[8], f.P[9], 0.045, null]); if (f.lamp) T.push(['the lantern', f.lamp, f.lamp, 0.07, null]);
    for (const [nm, a, b, r] of T) for (const [bn, c, d, q] of B1) { const p = r + q * (o.fat || 1) - segd(a, b, c, d) / k; const key = nm + ' through the ' + bn; if (p > (deep[key] ? deep[key].p : 0.035)) deep[key] = { p, t: f.t }; }
    if (f.tip) { const p = 0.012 + 0.045 - segd(f.grip2 || f.grip, f.tip, f.P[8], f.P[9]) / k; if (p > (deep.x ? deep.x.p : 0.03) && !f.two) deep['the blade through the left forearm'] = { p, t: f.t }; } }
  for (const key in deep) if (!(o.base && o.base[key] >= deep[key].p - 0.02)) add(who, clip, 'through', deep[key].t, deep[key].p * 100, 'cm', key);
  if (o.wantBase) { const b = {}; for (const key in deep) b[key] = deep[key].p; return b; }
  // stillness: nothing at all moves for a third of a second inside a move
  if (!o.still) { let run = 0, best = 0, at = 0; for (let i = 1; i < n; i++) { let m = 0; for (const b of [1, 3, 5, 9, 13, 16, 20]) m = Math.max(m, vdist(F[i].P[b], F[i - 1].P[b])); if (m < 0.0007 * k) { run++; if (run > best) { best = run; at = F[i].t; } } else run = 0; } if (best > 16) add(who, clip, 'freezes', at, best / 60, 's', 'everything'); }
  // the edge should be at its fastest while it can hurt
  if (o.hit && F[0].tip) { let w = 0, at = 0; for (let i = 1; i < n; i++) { const v = vdist(F[i].tip, F[i - 1].tip) * 60; if (v > w) { w = v; at = F[i].t; } } const inn = o.hit.some(h => at >= h[0] - 0.05 && at <= h[1] + 0.05); if (!inn) add(who, clip, 'early or late', at, w, 'm/s', 'blade is fastest here, hit is ' + o.hit.map(h => h.map(x => x.toFixed(2)).join('-')).join(', ')); }
}
const hits = c => (c.hit ? (Array.isArray(c.hit[0]) ? c.hit : [c.hit]) : null);
if (/hero|all/.test(WHO)) {
  const frame = t => { const r = P.rig, b = P.body; return { t, P: r.P.slice(0, 22).map(p => p.slice()), R: r.R.slice(0, 22).map(q => q.slice()), pos: P.pos.slice(), gy: 0, tip: b.blade ? b.blade(1.28) : null, grip: b.blade ? b.blade(0.1) : null, grip2: b.blade ? b.blade(0.32) : null, lamp: b.flame ? b.flame.slice() : null }; };
  const film = (go, dur, each) => { P.reset([0, 0, 0], 0); step(50); go(); const F = []; for (let t = 0; t < dur; t += 1 / 60) { if (each) each(t); G.stop = 0; G.slowT = 0; G.update(1 / 60); F.push(frame(t)); } return F; };
  const still = film(() => {}, 7), go0 = Input.read; Input.read = () => ({ ...go0(), mag: 1 }); const jog = film(() => {}, 3); Input.read = go0; const ank = Math.min(...still.map(f => f.P[16][1]), ...still.map(f => f.P[20][1])); const base = {}; for (const F of [still, jog]) { const b = measure('hero', 'standing', F, { ankle: ank + 0.01, wantBase: 1, still: 1 }) || {}; for (const k in b) base[k] = Math.max(base[k] || 0, b[k]); } faults.length = 0;
  if (!ENV.WAYS) for (const n in HC) { if (ONLY && n !== ONLY) continue; if (/^castH|^castG|^castR|^castB|^ripo|^held|^fall|^PLa|^i_/.test(n)) continue; const c = HC[n]; let F; try { F = film(() => P.start(n), Math.min(c.dur, 4) + 0.35, () => { P.hp = 100; }); } catch (e) { console.log('hero ' + n + ': ' + e.message); continue; } measure('hero', n, F, { ankle: ank + 0.01, base, hit: hits(c), still: /^i_|kneel|die/.test(n) }); }
  const I = { mag: 0, yaw: 0, run: false, heavyHeld: false, atkHeld: false, castHeld: false, cx: 0, cy: 0, cxr: 0 }; Input.read = () => ({ ...I });
  const ways = { 'walk': [1, () => { I.mag = 0.4; I.yaw = 0; }], 'jog': [1, () => { I.mag = 1; I.yaw = 0; }], 'sprint': [1, () => { I.mag = 1; I.run = true; }], 'jog and turn right round': [2, t => { I.mag = 1; I.yaw = t > 0.9 ? Math.PI : 0; }], 'sprint and stop': [2.2, t => { I.mag = t < 1.1 ? 1 : 0; I.run = t < 1.1; }], 'walk in a circle': [3, t => { I.mag = 0.8; I.yaw = t * 1.8; }], 'turn on the spot': [2, t => { I.mag = t < 0.1 ? 0.3 : 0; I.yaw = 2.4; }] };
  if (!ONLY) for (const n in ways) { const [d, f] = ways[n]; Object.assign(I, { mag: 0, yaw: 0, run: false }); measure('hero', n, film(() => {}, d + 0.8, t => { f(t); P.st = 100; }), { ankle: ank + 0.01, base }); } Object.assign(I, { mag: 0, yaw: 0, run: false });
}
for (const id of Object.keys(Bestiary.defs || {})) {
  if (WHO !== 'all' && !WHO.split(',').includes(id)) continue; const d = Bestiary.get(id); if (/abbess|hermit/.test(id) && WHO === 'all') continue;
  if (d.packs.some(n => !Assets.ready(n))) { try { await Promise.all(d.packs.map(n => Assets.load(n))); } catch (e) { console.log(id + ': pack not baked'); continue; } }
  P.reset([0, 0, 40], 0); const f = await G.spawnFoe(id, { x: 0, z: 0, yaw: 0, seed: 3 }); if (!f || !f.rig) { console.log(id + ': no skeleton to measure'); continue; } f.dormant = false; const rig = f.rig;
  const dist0 = f.dist; const snap = t => ({ t, P: rig.P.slice(0, 22).map(p => p.slice()), R: rig.R.slice(0, 22).map(q => q.slice()), pos: f.pos.slice(), gy: 0, tip: f.bl ? f.bl(1.12) : null, grip: f.bl ? f.bl(0.1) : null });
  if (rig.P.length < 22) { console.log(id + ': not two-legged, only its own checks apply'); G.removeFoe(f); continue; }
  const L = f.moves || (typeof CC !== 'undefined' && id === 'chorister' ? CC : null); if (!L) { console.log(id + ': no moves table'); G.removeFoe(f); continue; }
  let ank = 1; for (let i = 0; i < 90; i++) { G.update(1 / 60); ank = Math.min(ank, rig.P[16][1], rig.P[20][1]); }
  for (const n in L) { if (ONLY && n !== ONLY) continue; const c = L[n].clip || L[n]; if (!c || !c.dur) continue; f.pos = [0, 0, 0]; f.yaw = 0; const F = []; try { if (f.perform) f.perform(n, {}); else { f.set(/^(hit|open|spit|die|emerge)$/.test(n) ? n : 'attack'); f.clipSet(n); } for (let t = 0; t < Math.min(c.dur, 5) + 0.3; t += 1 / 60) { G.stop = 0; G.slowT = 0; f.hp = f.maxHp; f.cool = 9; G.update(1 / 60); F.push(snap(t)); if (f.gone) break; } } catch (e) { console.log(id + ' ' + n + ': ' + e.message); } measure(id, n, F, { ankle: ank + 0.01, hit: hits(c), still: /die/.test(n), fat: 0.8 }); }
  G.removeFoe(f);
}
const W = { slides: 1, sinks: 1.6, snaps: 1.2, twists: 0.35, through: 1.4, freezes: 8, 'early or late': 0.5 }; faults.sort((a, b) => b.size * W[b.kind] - a.size * W[a.kind]);
const seen = {}; for (const f of faults) { const k = f.who + f.kind; seen[k] = (seen[k] || 0) + 1; }
console.log(faults.length + ' faults: ' + Object.entries(seen).map(([k, n]) => k.replace(/(slides|sinks|snaps|twists|through|freezes|early or late)/, ' $1') + ' ' + n).join(', '));
return faults.slice(0, +ENV.TOP || 40).map(f => `${f.who} ${f.clip.padEnd(8)} ${f.kind} ${f.size.toFixed(f.size < 10 ? 1 : 0)} ${f.unit} at ${f.at.toFixed(2)}  ${f.what}`).join('\n');

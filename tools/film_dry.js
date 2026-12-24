// the same helpers as tools/film.js, for the game running in node: instead of a picture it writes down where every limb is; tools/film_sticks.py draws them
var Film = { w: 200, h: 240, cols: 10, warm: WARMTH, a: 35, d: 4.6, up: 1.5, look: 1.05, fov: 0.62, follow: 1, label: '' }, SH = [], row = 1;
await boot(); step(5); UI.start && UI.start(true); G.mode = 'play'; G.cut = false; G.cine = null; if (G.later) G.later.length = 0;
for (const f of G.foes.slice()) G.clearFoe ? G.clearFoe(f) : ((f.gone = f.dead = true), (f.deadT = f.deadT || 0)); if (G.spots) G.spots.length = 0; if (G.queue) G.queue.length = 0; G.foes.length = 0;
const STAGE = [0, 54]; G.flow = () => {}; if (typeof Shoal !== 'undefined') Shoal.tick = () => {}; G.noAuto = true; Snd.play = () => {}; Snd.music = () => {}; World.solids = [];
G.player.reset([STAGE[0], 0, STAGE[1] - 4], 0);
var load = async (...f) => { for (const x of f) (0, eval)(await (await fetch(x)).text()); };
var foe = (id, o = {}) => { const d = Bestiary.get(id), f = new d.cls(Assets.all || G.assets, o.row || row++, { yaw: Math.PI, ...o, x: STAGE[0] + (o.x || 0), z: STAGE[1] + (o.z || 0) }); f.def = d; f.spot = { id, o: {} }; G.foes.push(f); Film.f = Film.f || f; return f; };
var player = (x, z, yaw = 0) => G.player.reset([STAGE[0] + x, 0, STAGE[1] + z], yaw);
var size = (w, h) => { Film.w = w; Film.h = h; };
// limbs of a body as capsules: [a, b, r, shade]
const MAN = [[1, 2, .1], [2, 3, .1], [3, 4, .08], [4, 5, .07], [3, 7, .06], [3, 11, .06], [7, 8, .045], [8, 9, .038], [11, 12, .045], [12, 13, .038], [1, 14, .08], [1, 18, .08], [14, 15, .065], [15, 16, .045], [18, 19, .065], [19, 20, .045], [16, 17, .035], [20, 21, .035]];
const limbs = f => { const out = [], g = f.rig || f.sk; if (!g) return out; const P = g.P; if (g.arms) { for (const [a, b, r] of MAN) out.push([...P[a], ...P[b], r, a === 7 || a === 8 || a === 14 || a === 15 || a === 16 ? 1 : a === 11 || a === 12 || a === 18 || a === 19 || a === 20 ? 2 : 0]); const c = g.attach(5, vadd((Array.isArray(g.bind) ? g.bind : g.b)[5], [0, .14, .03])); out.push([...P[5], ...c, .11, 0]); if (f.along) out.push([...f.along(0), ...f.along(f.blade ? f.blade[1] : 1), .02, 3]); }
  const lo = g.arms ? 22 : 1; for (let i = lo; i < g.n; i++) { const p = g.b[i][3]; if (p > 0 || (p >= 0 && !g.arms && p > 0)) out.push([...P[p], ...P[i], g.arms ? .012 : .05, 4]); } return out; };
function eye() { const f = Film.f, p = f ? f.pos : G.player.pos; if (Film.at) return Film.at; const b = Film.base === undefined ? Math.PI : Film.base, a = b + Film.a * D2R, c = Film.c || (Film.c = p.slice()); if (Film.follow) { c[0] = p[0]; c[2] = p[2]; c[1] = p[1]; } return { p: [c[0] + sin(a) * Film.d, c[1] + Film.up, c[2] + cos(a) * Film.d], l: [c[0], c[1] + Film.look, c[2]] }; }
function shoot(text) { const e = eye(), f = Film.f; const L = []; for (const q of G.foes) if (!q.dormant && !q.gone) L.push(...limbs(q)); const h = G.player.rig; if (h && Film.hero !== 0) L.push(...limbs({ rig: h }).map(x => ((x[7] = 5), x))); const S = []; for (const q of G.foes) if (q.steps) for (const s of q.steps.f) S.push([...s.p, s.on ? 1 : 0]);
  const A = []; // for the warm studio: which mesh, which bones
  if (Film.warm) {
    if (!Film.names) Film.names = new Map(Object.entries(Assets.all).map(([k, v]) => [v, k]));
    const f32 = (a, o, n) => { const b = new Uint8Array(a.slice(o, o + n).buffer); let t = ''; for (const c of b) t += String.fromCharCode(c); return btoa(t); };
    const put = (a, n) => { if (!a || a.hide || !a.mesh) return; const q = { mesh: Film.names.get(a.mesh), em: a.em, emc: a.emc, rim: a.rim, tint: a.tint, ds: a.ds, dis: a.dis, flash: a.flash }; if (a.skin) q.bones = f32(R.bones, a.row * MAXB * 12, (n || 80) * 12); else q.m = Array.from(a.m); if (q.mesh) A.push(q); };
    for (const q of G.foes) if (!q.dormant && !q.gone) for (const a of q.acts || [q.act]) put(a, (q.rig || q.sk || { n: 80 }).n);
    if (Film.hero !== 0) for (const a of G.player.body.actors) put(a);
  }
  SH.push({ A, e, L, S, t: text || (f ? f.state + (f.clip ? ' ' + f.clip.name + ' ' + f.ct.toFixed(2) : f.mind ? ' ' + f.mind.plan : '') : ''), g: World.height(e.l[0], e.l[2]) }); }
var run = (n, dt = 1 / 60) => { for (let i = 0; i < n; i++) { if (Film.each) Film.each(); G.update(dt); G.player.hp = G.player.maxHp; } };
var strip = async (n = 16, k = 4, text) => { for (let i = 0; i < n; i++) { shoot(text); run(k); } };
var move = async (name, n = 16, k = 5, o) => { const f = Film.f; f.roused = true; f.mood = 1; f.perform(name, { wind: 1, hold: 0, rec: 1, ...o }); await strip(n, k); };
var done = () => JSON.stringify({ w: Film.w, h: Film.h, cols: Film.cols, fov: Film.fov, shots: SH });

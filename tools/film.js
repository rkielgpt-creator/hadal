// helpers for tools/film.sh: film a creature in the real game, on plain ground, as a sheet of frames in order
const Film = { w: 260, h: 320, cols: 8, a: 35, d: 4.6, up: 1.5, look: 1.05, fov: 0.62, follow: 1, bright: 1.5, sun: 0.3, label: '' };
G.mode = 'play'; G.cut = false; G.cine = null; G.later.length = 0; UI.title && UI.title(false); fade0();
G.clearFoes(); G.script = {}; for (const b of G.beacons.slice()) G.removeBeacon(b); G.offers.length = 0; FX.surf = [];
const STAGE = [0, 54]; // the Hermit's yard: flat, open, ten metres across
if (!window.PROPS) { R.statics = R.statics.filter(s => s.kind === 'terr'); R.buildStaticShadow([-26, -2, -14], [26, 24, 128]); World.solids = []; World.flames = []; FX.flames = []; }
G.zMin = -1e9; G.zMax = 1e9; G.flow = () => {}; Bot = null; G.player.reset([STAGE[0], 0, STAGE[1] - 4], 0); G.noAuto = true; Snd.play = () => {}; Snd.music = () => {};
async function load(...f) { for (const x of f) { const s = document.createElement('script'); s.textContent = await (await fetch(x)).text(); document.body.append(s); } }
// make a creature. opts go to it; z is metres in front of the player
function foe(id, o = {}) { const s = G.spawnFoe(id, { yaw: Math.PI, ...o, x: STAGE[0] + (o.x || 0), z: STAGE[1] + (o.z || 0) }), f = s.foe; if (!f) throw new Error('first: await Assets.load(...) the packs of ' + id); Film.f = Film.f || f; return f; }
const player = (x, z, yaw = 0) => { G.player.reset([STAGE[0] + x, 0, STAGE[1] + z], yaw); };
function eye() { const f = Film.f, p = f ? f.pos : G.player.pos; if (Film.at) return Film.at; const b = Film.base === undefined ? Math.PI : Film.base; // the camera stays put in angle while the creature turns
  const a = b + Film.a * D2R, c = Film.c || (Film.c = p.slice()); if (Film.follow) { c[0] = p[0]; c[2] = p[2]; c[1] = p[1]; } return { p: [c[0] + sin(a) * Film.d, c[1] + Film.up, c[2] + cos(a) * Film.d], l: [c[0], c[1] + Film.look, c[2]] }; }
const sheet = document.createElement('canvas'); let sn = 0, sg = null; const SH = [];
function shoot(text) { const e = eye(); R.setCamera(e.p, e.l, [0, 1, 0], Film.fov, Film.w / Film.h); R.dof = [5, 5, 0, 1]; const k = Film.bright; R.fogD = 0.006; const U = R.ambU, D = R.ambD, LC = R.LC; R.LC = vmul(R.LC, Film.sun); R.ambU = vmul([0.2, 0.32, 0.34], k); R.ambD = vmul([0.08, 0.1, 0.1], k); if (Film.lamp !== 0) { const f = Film.f; if (f) R.lights = [{ p: [e.p[0] * 0.5 + f.pos[0] * 0.5 + 0.9, f.pos[1] + 2.2, e.p[2] * 0.5 + f.pos[2] * 0.5], c: [4.4 * k, 3.6 * k, 2.8 * k], r: 12, v: 0 }].concat(R.lights.slice(0, 5)); } R.render(Film.f ? Film.f.pos : G.player.pos); gl.finish(); R.ambU = U; R.ambD = D; R.LC = LC; const c = document.createElement('canvas'); c.width = Film.w; c.height = Film.h; const g = c.getContext('2d'); g.drawImage(App.cv, 0, 0, Film.w, Film.h); g.fillStyle = '#dff'; g.font = '12px sans-serif'; const f = Film.f; g.fillText(text || (f ? f.state + (f.clip ? ' ' + f.clip.name + ' ' + f.ct.toFixed(2) : f.mind ? ' ' + f.mind.plan : '') : ''), 5, 14); SH.push(c); }
// advance the game n frames without filming; film n pictures, one every k frames
const run = (n, dt = 1 / 60) => { for (let i = 0; i < n; i++) { if (Film.each) Film.each(); G.update(dt); G.player.hp = G.player.maxHp; } };
async function strip(n = 16, k = 4, text) { for (let i = 0; i < n; i++) { shoot(text); run(k); } }
// play one move and film it
async function move(name, n = 16, k = 5, o) { const f = Film.f; f.roused = true; f.mood = 1; f.perform(name, { wind: 1, hold: 0, rec: 1, ...o }); await strip(n, k); }
function done() { const C = Film.cols, R_ = Math.ceil(SH.length / C); sheet.width = C * Film.w; sheet.height = R_ * Film.h; const g = sheet.getContext('2d'); SH.forEach((c, i) => g.drawImage(c, (i % C) * Film.w, Math.floor(i / C) * Film.h)); return sheet.toDataURL('image/jpeg', 0.88); }
App.cv.width = Film.w; App.cv.height = Film.h; const size = (w, h) => { Film.w = w; Film.h = h; App.cv.width = w; App.cv.height = h; R.resize(w, h); }; size(Film.w, Film.h);

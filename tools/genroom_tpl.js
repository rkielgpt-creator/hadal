// used by tools/genroom.sh, inside the running game
await wait(50); step(5); UI.start(); step(5); G.cine = null; G.cut = false; G.mode = 'play'; UI.bars(false); fade0();
for (const f of G.foes) if (f !== G.boss) f.dead = f.gone = true; G.foes = []; { const at = G.atmos.bind(G), keep = ['LC', 'fogA', 'fogB', 'fogD', 'ambU', 'god', 'ringC'].map(k => [k, R[k]]); G.atmos = d => { at(d); for (const [k, v] of keep) R[k] = v; }; } G.flow = () => {}; R.statics = []; FX.flames = []; World.flames = []; World.h = null; FX.surf = []; G.zMin = -1e4; G.zMax = 1e4; Work.ms = 1000;
const rec = Regions.get(Rooms.get('ROOM_ID').region === '*' ? 'shoal' : Rooms.get('ROOM_ID').region); const t0 = performance.now(); const at = await World.jump('ROOM_ID', ROOM_SEED); const n = World.nodes[1]; console.log('built in', Math.round(performance.now() - t0), 'ms;', JSON.stringify([...World.live.values()].map(L => ({ id: L.n.id, things: L.r.count, groups: L.statics.length, ground: L.r.terr.n, foes: L.r.node.foes.length, warn: L.r.warn }))));
const P = G.player, shots = [], view = (x, z, yaw, pitch = .1) => { P.reset([x, 0, z], yaw); World.update(1, P.pos); G.cam.yaw = yaw; G.cam.pitch = pitch; G.cam.f = [x, World.height(x, z) + 1.5, z]; step(40); G.cam.yaw = yaw; step(6); if (ROOM_PLAIN) { const a = R.actors, c = R.cloths; R.actors = []; R.cloths = []; const s = snap(); R.actors = a; R.cloths = c; return s; } return snap(); };
const w = n.way, line = Realm.line(n), m = line[line.length >> 1], m2 = line[(line.length >> 1) + 1], a = w.b[2];
shots.push(view(m[0], m[1], Math.atan2(m2[0] - m[0], m2[1] - m[1]))); shots.push(view(n.x - sin(a) * n.r * .98, n.z - cos(a) * n.r * .98, a));
const go = n.doors.slice(0, 3); for (const o of go) { const x = n.x - sin(o.yaw) * n.r * .35, z = n.z - cos(o.yaw) * n.r * .35; shots.push(view(x, z, o.yaw)); }
if (shots.length < 4) shots.push(view(n.x + sin(a) * n.r * .5, n.z + cos(a) * n.r * .5, a + PI));
// from above and behind
{ const c = G.camera.bind(G); G.camera = () => { const h = n.y + n.r * 1.5 + 9; R.setCamera([n.x - sin(a) * n.r * 2.1, h, n.z - cos(a) * n.r * 2.1], [n.x, n.y + 1, n.z], [0, 1, 0], .95, Stage.w / Stage.h); R.dof = [5, 3, 0, 1]; G.lastCam = { pos: [0, 0, 0], look: [0, 0, 1] }; }; const d = R.fogD; R.fogD = d * .45; step(2); shots.push(snap()); R.fogD = d; G.camera = c; }
{ const g = Mesh.tris; } return { frames: shots };

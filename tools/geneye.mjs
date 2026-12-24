// Generated rooms as the hero sees them, drawn in node in a few seconds (no browser, no queue). For composition, not for beauty.
//   node tools/geneye.mjs ROOM[,ROOM2…] [--seeds 1,2,3] [--out shots/eye.png] [--w 480] [--tall] [--shots way,in,mid,out,back,above]
import { load, sizes, HOME } from './genload.mjs'; import { Paint } from './genpaint.mjs'; import { Scene } from './genraster.mjs'; import path from 'path';
const A = process.argv.slice(2), opt = (k, d) => (A.includes(k) ? A[A.indexOf(k) + 1] : d), rooms = A[0].split(','), seeds = opt('--seeds', '1').split(',').map(Number), out = path.resolve(HOME, opt('--out', 'shots/eye.png')), tall = A.includes('--tall'), W = +opt('--w', tall ? 270 : 480), H = Math.round(tall ? W * 2.05 : W * 9 / 16), kinds = opt('--shots', 'way,in,mid,out').split(',');
const X = load(), { Realm, Rooms, Regions, buildNode, runAll } = X, Z = sizes(); X.setSizes(Z); const rows = [];
for (const id of rooms) for (const s of seeds) {
  const d = Rooms.get(id); if (!d) process.exit(1); const M = Realm.lone(d.region === '*' ? opt('--region', 'shoal') : d.region, s, id), o = M.nodes[0].doors[0]; M.decide(M.nodes[0], o, 0, +opt('--hurt', 0)); const n = M.nodes[1], B = [0, 1].map(i => runAll(buildNode(M, i))), sc = new Scene(Z); for (const b of B) sc.add(b); const at = (x, z) => { for (const b of B) { const h = b.lat.at(x, z); if (h === h && b.lat.sample(b.lat.by, x, z, -1) >= 0) return h; } return -2.3; }; sc.water = at;
  for (const b of B) for (const w of b.warn) console.log(`${id} seed ${s} node ${b.id}: ${w}`);
  const line = Realm.line(n), a = n.way.b[2], p = new Paint(W * kinds.length, H), look = M.def.look, back = tall ? 4.6 : 4.0, fov = tall ? 1.1 : .92;
  // the hero stands at (x, z) looking along yaw; the camera is where the game puts it
  const eye = (k, x, z, yaw, pitch = .12) => { const y = Math.max(at(x, z), -.1) + (tall ? 1.42 : 1.5), side = tall ? .1 : .42, F = [x - Math.cos(yaw) * side, y, z + Math.sin(yaw) * side], dir = [Math.sin(yaw) * Math.cos(pitch), -Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch)], E = F.map((v, i) => v - dir[i] * back); E[1] = Math.max(E[1], Math.max(at(E[0], E[2]), 0) + .28); const L = F.map((v, i) => v + dir[i] * 4); if (tall) L[1] -= .46; sc.shoot(p, k * W, 0, W, H, E, L, fov, { hero: [x, at(x, z), z], lamp: [x + Math.cos(yaw) * .4, y - .5, z - Math.sin(yaw) * .4], look }); };
  kinds.forEach((k, i) => {
    if (k === 'way') { const m = line[Math.floor(line.length * .45)], m2 = line[Math.floor(line.length * .45) + 1]; eye(i, m[0], m[1], Math.atan2(m2[0] - m[0], m2[1] - m[1])); }
    else if (k === 'in') eye(i, n.x - Math.sin(a) * n.r * .95, n.z - Math.cos(a) * n.r * .95, a);
    else if (k === 'mid') { const m = n.doors.find(o => o.main) || n.doors[0], yaw = m ? m.yaw : a; eye(i, n.x - Math.sin(yaw) * n.r * .3, n.z - Math.cos(yaw) * n.r * .3, yaw); }
    else if (k === 'out') { const m = n.doors.find(o => o.main) || n.doors[0], yaw = (m ? m.yaw : a) + .9; eye(i, n.x - Math.sin(yaw) * n.r * .2, n.z - Math.cos(yaw) * n.r * .2, yaw); }
    else if (k === 'back') eye(i, n.x + Math.sin(a) * n.r * .5, n.z + Math.cos(a) * n.r * .5, a + Math.PI);
    else { const h = n.y + n.r * 1.5 + 9; sc.shoot(p, i * W, 0, W, H, [n.x - Math.sin(a) * n.r * 2, h, n.z - Math.cos(a) * n.r * 2], [n.x, n.y + 1, n.z], .95, { look: { ...look, fogD: .006 } }); }
  });
  p.text(`${id} ${s}`, 5, 5, [255, 240, 180], 2); rows.push(p);
}
const cols = +opt('--cols', kinds.length > 2 ? 1 : 2), sheet = new Paint(rows[0].w * cols, H * Math.ceil(rows.length / cols)); rows.forEach((p, i) => sheet.blit(p, (i % cols) * p.w, Math.floor(i / cols) * H)); sheet.save(out); console.log(path.relative(HOME, out), sheet.w + 'x' + sheet.h);

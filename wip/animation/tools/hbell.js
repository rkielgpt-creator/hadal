// where the Hermit's arms cut through the wall of its bell: how far above the rim, in every state
const { keep, vertices } = eval(await (await fetch('tests/kit/tubes.js')).text());
keep(); await boot(); UI.start(true, 0, 112); step(300); G.clearFoes(); World.height = () => 0; World.collide = (x, z) => [x, z];
const p = G.player; p.takeHit = () => 'hit';
let f = null; for (let i = 0; i < 60 && !f; i++) { f = await G.spawnFoe('hermit', { x: 0, z: 0, yaw: 0, seed: 3 }); G.serve && G.serve(); }
const V = vertices(f.act.mesh).filter(v => v[3] === 1 && v[4] > 0.9), prof = {};
for (const v of V) { const y = Math.round(v[1] * 10) / 10, r = hypot(v[0], v[2]); (prof[y] ||= [9, 0])[0] = min(prof[y][0], r); prof[y][1] = max(prof[y][1], r); }
const keys = Object.keys(prof).map(Number).sort((a, b) => a - b), rim = keys[0], out = [];
out.push('bell ' + keys.map(y => y + ':' + prof[y].map(r => r.toFixed(2)).join('-')).join(' '));
out.push('bones ' + [2, 3, 4, 5, 6, 7].map(i => f.b[i].slice(0, 3).map(v => v.toFixed(2)).join(',')).join(' | '));
const R1 = y => { const k = clamp(Math.round(y * 10) / 10, keys[0], keys[keys.length - 1]); return prof[k] ? prof[k][1] : 0; };
const back = w => vadd([0, 1, 0], qrot(qconj(f.R[1]), vsub(w, vadd([f.pos[0], f.pos[1] + f.h + f.jump, f.pos[2]], [0, 1, 0]))));
const WHO = {}; let NOW = ''; const look = () => { let worst = 0; for (const l of f.legs) { const w0 = worst; const S = back(f.P[l.i]), E = back(f.P[l.i + 1]), W = back(f.P[l.i + 2]); let was = null; for (const [a, b] of [[S, E], [E, W]]) for (let u = 0; u <= 1; u += 0.05) { const q = vlerp(a, b, u), r = hypot(q[0], q[2]), inside = r < R1(q[1]) - 0.06 && q[1] < keys[keys.length - 1]; if (was !== null && was !== inside && q[1] > rim) worst = max(worst, q[1] - rim); was = inside; } if (worst > w0) { const z = WHO[NOW] ||= [0, '']; if (worst > z[0]) WHO[NOW] = [worst, 'st ' + f.st.toFixed(2) + ' h ' + f.h.toFixed(2) + ' arm ' + f.legs.indexOf(l) + ' step ' + l.t.toFixed(2) + ' S ' + S.map(v => v.toFixed(2)) + ' E ' + E.map(v => v.toFixed(2)) + ' W ' + W.map(v => v.toFixed(2)) + ' crook ' + (l.crook * 57).toFixed(0) + ' paw ' + l.paw.map(v => v.toFixed(2))]; } } return worst; };
const T = {}, run = (n, i) => { for (; i > 0; i--) { step(1); NOW = n; const w = look(), k = n + (n === 'slam' ? (f.st < 0.85 ? ' gather' : f.st < 1.47 ? ' air ' + Math.floor((f.st - 0.85) / 0.62 * 5) : ' down') : ''); (T[k] ||= [0, 0, 0]); T[k][0] = max(T[k][0], w); T[k][1] += w > 0.12; T[k][2]++; } };
p.pos = [0, 0, 5]; p.dead = false; f.pos = [0, 0, 0];
if (f.state === 'sleep') { run('sleep', 60); f.wake(); } run('wake', 130);
for (const s of ['slam', 'flail', 'sweep', 'slam', 'slam']) { f.pos = [0, 0, 0]; f.yaw = 0; p.pos = [0, 0, s === 'slam' ? 5 : 2.6]; f.cool = 9; for (let i = 0; i < 60; i++) { p.pos = [0, 0, s === 'slam' ? 5 : 2.6]; run('hunt', 1); } f.go2(s); let n = 0; while (f.state === s && n++ < 400) run(s, 1); }
f.breakOpen(4); run('open', 240); f.cool = 9; run('hunt', 60);
for (const k in T) out.push(k.padEnd(14) + 'cuts the wall ' + (T[k][0] * 100).toFixed(0) + ' cm above the rim at worst, in ' + T[k][1] + ' of ' + T[k][2] + ' frames');
for (const k in WHO) out.push(k + ': ' + WHO[k][1]); return out.join('\n');

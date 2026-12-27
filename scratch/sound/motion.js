await boot();
Work.ms = 100;
UI.start(true, 0, 112);
step(510);
G.pause = async () => {};
Opt.v.hints = 0;
const p = G.player, I = { mag: 0, yaw: 0, run: false, heavyHeld: false, atkHeld: false, castHeld: false, cx: 0, cy: 0, cxr: 0 };
Input.read = () => ({ ...I });
Input.take = () => [];
await G.travel('kelp', { land: true, seed: 112 });
await App.follow;
step(60);
G.clearFoes();
const sp0 = G.spawnFoe.bind(G);
World.height = () => 0;
World.collide = (x, z) => [x, z];
p.reset([0, 0, 0], 0);
const track = f => {
  const S = { q: null, e: 0, env: 0 };
  return dt => {
    const P = (f.rig || f.sk || f).P, n = P.length, k = Math.min(12, n);
    if (!S.q) S.q = Array.from({ length: k }, (_, i) => ({ i: Math.floor((i + 0.5) * n / k), p: null, u: [0, 0, 0] }));
    let s = 0, m = 0;
    for (const q of S.q) {
      const x = P[q.i];
      if (q.p) {
        let a = 0;
        for (let j = 0; j < 3; j++) { const v = (x[j] - q.p[j]) / dt; q.u[j] += (v - q.u[j]) * (1 - Math.exp(-dt / 0.06)); a += (v - q.u[j]) ** 2; }
        s += a; m = Math.max(m, a);
      }
      q.p = [x[0], x[1], x[2]];
    }
    const e = Math.sqrt(s / S.q.length);
    S.env = Math.max(e, S.env * Math.exp(-dt / 0.08));
    return [e, Math.sqrt(m)];
  };
};
const stat = l => { l = l.slice().sort((a, b) => a - b); const at = k => l[Math.min(l.length - 1, Math.floor(k * l.length))]; return [0.1, 0.5, 0.9, 0.99].map(k => at(k).toFixed(2)).join(' '); };
const run = (n, f, T, name) => { const l = [], m = []; for (let i = 0; i < n; i++) { if (f) f(i); G.update(1 / 60); const [e, x] = T(1 / 60); if (i > 1) l.push(e), m.push(x); } console.log(name.padEnd(26), 'rms', stat(l), '  one joint', stat(m)); };
{
  const T = track(p);
  p.inv = 1e9;
  run(200, () => 0, T, 'hero idle');
  I.mag = 0.45; run(150, () => (p.st = 100), T, 'hero walk');
  I.mag = 1; run(150, () => (p.st = 100), T, 'hero jog');
  I.run = true; run(150, () => (p.st = 100), T, 'hero sprint');
  I.run = false; I.mag = 0; run(60, () => 0, T, 'hero stops');
  for (const a of ['atk', 'heavy', 'roll', 'cast', 'shove', 'flare', 'heal']) { p.st = 100; p.flask = 3; p.press(a); run(70, () => 0, T, 'hero ' + a); run(60, () => 0, T, '   after'); }
}
for (const [id, part] of [...Object.keys(Bestiary.defs).map(i => [i]), ['sisters', 'bass']]) {
  const r = await sp0(id, { x: 2.4, z: 2.4, yaw: PI, guest: true, trait: false, seed: 4, part });
  if (!r) continue;
  const f = r.core && r.pos ? r : r.foe || r;
  const T = track(f);
  f.dormant = false;
  p.reset([0, 0, 0], 0);
  run(120, () => 0, T, id + ' calm');
  if (f.rouse) f.rouse(true);
  if (id === 'abbess' && f.intro) f.intro();
  if (id === 'ebb') f.begin();
  let st = {};
  const l = {};
  for (let i = 0; i < 1500; i++) { p.hp = p.maxHp; p.inv = 9; G.update(1 / 60); const [e, x] = T(1 / 60); (l[f.state] = l[f.state] || []).push(e); }
  for (const k in l) if (l[k].length > 20) console.log('  ' + (id + ' ' + k).padEnd(24), String(l[k].length).padEnd(5), stat(l[k]));
  G.clearFoes();
}

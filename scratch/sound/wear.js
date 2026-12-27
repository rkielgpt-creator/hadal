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
const E = await ear({ lean: ENV.LEAN === '1' });
await E.go(1);
G.clearFoes();
const sp0 = G.spawnFoe.bind(G);
World.height = () => 0;
World.collide = (x, z) => [x, z];
p.reset([0, 0, 0], 0);
p.inv = 1e9;
const stat = l => { l = l.slice().sort((a, b) => a - b); const at = k => l[Math.min(l.length - 1, Math.floor(k * l.length))]; return [0.25, 0.5, 0.75, 0.9, 0.98].map(k => at(k).toFixed(0).padStart(4)).join(' '); };
const listen = async (sec, who, name, f) => {
  const l = [];
  let open = 0, n = 0, most = 0;
  await E.go(sec, i => {
    if (f) f(i);
    const N = E.now().filter(q => /^wear/.test(q.rec.n));
    most = Math.max(most, N.length);
    const q = N.find(q => q.rec.n === who);
    n++;
    if (q && q.lv > -60) open++;
    l.push(q ? Math.max(-99, q.lv) : -99);
  });
  console.log(name.padEnd(22), who.padEnd(14), 'open', (100 * open / n).toFixed(0).padStart(3) + '%', ' LUFS', stat(l), ' at once', most);
};
await listen(4, 'wearHero', 'hero idle');
I.mag = 0.45; await listen(3, 'wearHero', 'hero walk');
I.mag = 1; await listen(3, 'wearHero', 'hero jog');
I.run = true; await listen(3, 'wearHero', 'hero sprint', () => (p.st = 100));
I.run = false; I.mag = 0; await listen(1, 'wearHero', 'hero stops');
for (const a of ['atk', 'heavy', 'roll', 'cast', 'shove', 'flare', 'heal']) { p.st = 100; p.flask = 3; p.press(a); await listen(1, 'wearHero', 'hero ' + a); await E.go(1); }
for (const [id, part] of [...Object.keys(Bestiary.defs).map(i => [i]), ['sisters', 'bass']]) {
  const r = await sp0(id, { x: 2.4, z: 2.4, yaw: PI, guest: true, trait: false, seed: 4, part });
  if (!r) continue;
  const f = r.core && r.pos ? r : r.foe || r;
  f.dormant = false;
  p.reset([0, 0, 0], 0);
  const w = Snd.wearing([f.throat, Snd.kind(f), Snd.lent(f)].find(k => k && Snd.has(Snd.wearing(k))));
  await listen(3, w, id + ' calm', () => ((p.hp = p.maxHp), (p.inv = 9)));
  if (f.rouse) f.rouse(true);
  if (id === 'abbess' && f.intro) f.intro();
  if (id === 'ebb') f.begin();
  await listen(20, w, id + ' fights', () => ((p.hp = p.maxHp), (p.inv = 9)));
  G.clearFoes();
  await E.go(0.5);
}
console.log([...E.lost].join(' '), App.err || '');

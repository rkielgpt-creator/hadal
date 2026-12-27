// the wild ones: how many rooms have some, do they come out, gather, take fright, are they caught
const cnt = {}; 
for (const [R, room] of [['shoal', 'shoal.choir'], ['parish', 'parish.square'], ['kelp', 'kelp.ropewalk'], ['vents', 'vents.moulds']]) {
  if (ENV.R && ENV.R !== R) continue;
  await go(R, room);
  const nodes = World.nodes.filter(Boolean), has = nodes.filter(n => n.tpl && Wild.of(n));
  say(R, 'rooms', nodes.length, 'of them with some', has.length, 'live bands', Wild.all.length, Wild.all.map(b => b.n.tpl + ':' + b.list.length).join(' '));
  // force a band here
  const n = World.node; const was = Wild.of; Wild.of = m => m === n; const out = []; Wild.all.length = 0; Wild.place(n, out); Wild.of = was;
  const b = Wild.all[0]; if (!b) { say('no room for them in', room); continue; }
  const j = b.list[0]; say(room, 'band of', b.list.length, 'ripe r', j.r.toFixed(2), 'home', j.home.map(v => v.toFixed(1)).join(','), 'walk', World.walk(j.home[0], j.home[2]).toFixed(2));
  put(j.home[0] + 4, j.home[2] + 0.5, yawOf([j.home[0] + 4, 0, j.home[2] + 0.5], j.home));
  step(60); say('lit: state', b.list.map(q => q.state).join(' '));
  Dark.cover(p); let up = 0; for (let i = 0; i < 600; i++) { step(1); if (b.list.every(q => q.state === 'swim')) { up = i; break; } }
  say('all swim after', up, 'frames; still', Wild.still.toFixed(1));
  for (let i = 0; i < 8; i++) { step(60); say(' t', i + 1, 'heights', b.list.map(q => (q.p[1] - World.height(q.p[0], q.p[2])).toFixed(2)).join(' '), 'from him', b.list.map(q => dist2(q.p, p.pos).toFixed(1)).join(' '), 'speed', b.list.map(q => vlen(q.v).toFixed(2)).join(' ')); }
  I.mag = 1; I.yaw = yawOf(p.pos, j.p); let got = 0; for (let i = 0; i < 700 && !got; i++) { I.yaw = yawOf(p.pos, j.p); if (G.useA) { got = i + 1; } step(1); }
  I.mag = 0; say('prompt after', got, G.useA, 'state', j.state, 'dist', dist2(j.p, p.pos).toFixed(2)); const fl = (p.flask = 1); if (G.useA) G.use(); for (let i = 0; i < 100; i++) step(1);
  say('flask', fl, '->', p.flask, 'dark', Dark.on, 'state', p.state, 'others', b.list.map(q => q.state).join(' '));
  step(240); say('later', b.list.map(q => q.state).join(' '));
}

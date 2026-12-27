// in which rooms is there a place for them
const R = ENV.R; let ok = 0, no = [], L = [];
const ids = Object.keys(Rooms.defs).filter(k => Rooms.defs[k].region === R && WILD.in[Rooms.defs[k].kind]);
await go(R, { shoal: 'shoal.choir', parish: 'parish.square', kelp: 'kelp.ropewalk', vents: 'vents.moulds' }[R]);
for (const id of ids) {
  try { await World.jump(id, 112); await App.follow; } catch (e) { say('cannot jump to', id, String(e).slice(0, 60)); continue; }
  step(4); const n = [...World.live.values()].map(L => L.n).find(n => n.tpl === id); if (!n) { say('not there', id, n && n.tpl); continue; }
  const was = Wild.of; Wild.of = m => m === n; Wild.all.length = 0; const out = []; let e0 = ''; try { Wild.place(n, out); } catch (e) { e0 = e.stack.split('\n').slice(0, 3).join('|'); } Wild.of = was;
  const b = Wild.all[0]; if (b) { ok++; L.push(id.split('.')[1] + ':' + b.list.length + (Rooms.defs[id].kind[0])); } else no.push(id + '(' + Rooms.defs[id].kind + ')' + e0);
  for (const f of out) f();
}
say(R, 'rooms', ids.length, 'place in', ok, '|', L.join(' ')); if (no.length) say('  none in', no.join(' '));
return 'ok';

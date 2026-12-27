await go('shoal', 'shoal.choir');
const at = p.pos.slice();
const ev = []; for (const k of ['ambush', 'lost', 'dazzled', 'dark', 'hit', 'riposte', 'kill']) Bus.on(k, e => ev.push(k + (e.how ? ':' + e.how : '') + (e.foe ? '(' + e.foe.kindName + ' ' + e.foe.state + ')' : '')));
if (!ENV.P || ENV.P === '1') for (const id of ['chorister', 'hollow', 'hound', 'penitent', 'gleaner', 'widow', 'fencer']) for (const btn of ['atk', 'heavy']) {
  clear(); ev.length = 0;
  const f = await spawn(id, at[0], at[2], 0); f.calm = function () { this.want.x = this.want.z = this.want.turn = 0; };
  put(f.pos[0], f.pos[2] - 7, 0); cover(); I.mag = 1;
  let n = 0; while (n++ < 600 && !f.roused && dist2(p.pos, f.pos) > f.r + p.r + 0.9) { I.yaw = yawOf(p.pos, f.pos); step(1); }
  I.mag = 0; const was = f.roused, hp = f.hp; if (btn === 'heavy') { p.press('heavy'); } else p.press('atk');
  let k = 0; while (k++ < 90 && !ev.some(e => e.startsWith('hit'))) step(1);
  step(3); say(id.padEnd(9), btn.padEnd(6), was ? 'KNEW' : 'unaware', 'hit after', k, 'state', f.state, 'open', f.open.toFixed(2), 'life', (f.hp / f.maxHp).toFixed(2), 'was', (hp / f.maxHp).toFixed(2), '|', ev.join(' '));
  step(24); ev.length = 0; p.press('atk'); step(150); say('   then', ev.join(' '), 'life', f.hp.toFixed(0), f.state);
}
if (!ENV.P || ENV.P === '2') {
  // slipping away
  for (const id of ['chorister', 'hollow', 'hound', 'penitent', 'fencer', 'gleaner']) {
    clear(); ev.length = 0;
    const f = await spawn(id, at[0], at[2], 0); put(at[0], at[2] - 6, 0); f.rouse(true); step(60);
    cover(); I.mag = 1; I.run = true; const t0 = G.time; let lost = -1, back = -1, far = 0; const log = [];
    for (let i = 0; i < 1500; i++) { I.yaw = yawOf(f.pos, p.pos) + 0.3; if (i > 200) { I.run = false; I.mag = i > 260 ? 0 : 1; } p.st = 100; p.hp = p.maxHp; step(1); if (lost < 0 && !f.roused) { lost = i; far = dist2(f.pos, p.pos); } if (lost > 0 && f.roused && back < 0) { back = i; break; } if (i % 120 === 0) log.push(f.state[0] + dist2(f.pos, p.pos).toFixed(0)); if (lost > 0 && f.state === 'calm') { log.push('calm@' + i); break; } }
    say(id.padEnd(9), 'lost after', lost, 'frames at', far.toFixed(1), 'm', back > 0 ? 'found again @' + back : '', log.join(' '), ev.join(' '));
  }
}
if (!ENV.P || ENV.P === '3') {
  // a noise, and the light in the eyes
  clear(); const f = await spawn('chorister', at[0], at[2], 0), g = await spawn('hollow', at[0] + 3, at[2] + 2, 1); put(at[0], at[2] - 9, 0); cover(); ev.length = 0;
  const q = [at[0] + 4, 0, at[2] - 5]; q[1] = World.height(q[0], q[2]); Dark.noise(q);
  const D = []; for (let i = 0; i < 700; i++) { step(1); if (i % 60 === 0) D.push(f.state[0] + dist2(f.pos, q).toFixed(1) + '/' + g.state[0] + dist2(g.pos, q).toFixed(1)); } say('noise', D.join(' '));
  clear(); ev.length = 0; const h = await spawn('chorister', at[0], at[2], 0), h2 = await spawn('hollow', at[0] + 1.5, at[2], 0.2); put(at[0], at[2] + 3.6, PI); cover(); step(60); p.press('flare'); step(12); say('dazzled', ev.join(' '), h.state, h2.state, h.roused);
}
return 'ok';

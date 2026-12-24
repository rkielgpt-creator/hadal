// node tools/dry.mjs tools/tests/dry_play.js      the bot plays the first level from Descend to the last page, no browser. Prints how long each part took, or where it got stuck.
await boot(); eval((await (await fetch('tools/bot.js')).text()) + ';window.Bot=Bot');
if (!(World.height(0, 0) > -0.2 && World.walk(0, 0) < 0)) return 'ERR the hero has no ground to stand on';
Bot.god = true; Bot.i = 0; UI.start(true); const T0 = performance.now(), log = []; let last = '', i = 0, still = 0, was = [0, 0];
for (; i < 60 * 480 && G.mode !== 'end'; i++) {
  Bot.tick(); G.update(1 / 60); if (i % 600 === 0) await wait(0);
  const o = Shoal.ondrel && Shoal.ondrel.foe, k = [G.mode, Shoal.arena ? 'arena' : '', Shoal.fight ? 'Ondrel' : '', o && o.phase2 ? 'unmasked' : ''].filter(Boolean).join(' '); if (k !== last) { last = k; log.push((i / 60).toFixed(0) + 's ' + k); }
  const p = G.player.pos; if (Math.hypot(p[0] - was[0], p[2] - was[1]) > 1.2 || G.combat || G.cut) { still = 0; was = [p[0], p[2]]; } else if (++still > 60 * 25) break;
}
const p = G.player; console.log(log.join(', '));
return G.mode === 'end' ? `play ok: the level can be finished (${(i / 60).toFixed(0)} s of play in ${((performance.now() - T0) / 1000).toFixed(1)} s)` : `ERR stuck after ${(i / 60).toFixed(0)} s at ${p.pos.map(v => v.toFixed(1))} waypoint ${Bot.i}, state ${p.state}, offer ${G.useA}, foes ${G.foes.map(f => f.kindName + ':' + f.state).join(' ')}`;

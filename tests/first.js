// SKILL=0.45 MIN=15 node tools/dry.mjs tests/first.js --seed 5
// The first minutes of somebody new, as a diary: what he is shown, told and asked, whom he meets, when he strikes, dies and rests. For judging the pace by eye.
const MIN = +(ENV.MIN || 15), seed = +(ENV.SEED || 5); [document.documentElement.cw, document.documentElement.ch] = [393, 852];
await boot(); Work.ms = 100; Input.device('touch'); G.pause = async () => {};
const H = eval(await (await fetch('tests/kit/hands.js')).text())({ skill: +(ENV.SKILL || 0.45), clumsy: +(ENV.CLUMSY || 0.1), seed, size: null });
const out = [], t0 = { t: 0 }; let n = 0, said = '', hint = '', use = '', note = '', walked = 0, last = null, idle = 0;
const say = s => out.push(`${String(Math.floor(n / 3600)).padStart(2)}:${((n / 60) % 60).toFixed(1).padStart(4, '0')}  z${G.player.pos[2].toFixed(0).padStart(4)} ${G.region}${World.node && World.node.tpl ? ' ' + World.node.tpl : ''}  ${s}`);
Bus.on('kill', e => say('KILLS ' + (e.foe.name || e.foe.kindName))); Bus.on('death', () => say('DROWNS')); Bus.on('kindle', () => say('lights a beacon')); Bus.on('rest', () => say('rests'));
Bus.on('boss', e => say('keeper ' + e.phase + ' ' + e.foe.name)); Bus.on('room', e => say('enters ' + (e.node.tpl || e.node.kind))); Bus.on('hurt', e => say('is hurt ' + Math.round(e.dmg) + ' by ' + ((e.foe && e.foe.name) || '?'))); Bus.on('respawn', () => say('comes back'));
let struck = 0; Bus.on('hit', () => { if (!struck++) say('first strike that lands'); });
UI.start(true, 0, +(ENV.WORLD || 112));
for (n = 0; n < MIN * 3600; n++) {
  H.frame(); step(1); if (n % 20 === 0) await wait(0); if (n % 600 === 0) await App.follow;
  const s = UI.S ? (UI.S.name ? UI.S.name + ': ' : '') + UI.S.line.text : ''; if (s && s !== said) say('“' + s.slice(0, 150) + '”'); said = s;
  const h = UI.hintNow || ''; if (h && h !== hint) say('LESSON ' + h + ': ' + UI.T[h].x); hint = h; const u = G.useA || ''; if (u && u !== use) say('[' + u + ']'); use = u;
  const q = UI.el.notes.hidden ? '' : UI.el.notes.textContent; if (q && q !== note) say('NOTE ' + q.slice(0, 170)); note = q;
  if (G.player.state !== last && /drink|falls?/.test(G.player.state)) say(G.player.state); last = G.player.state;
}
return out.join('\n');

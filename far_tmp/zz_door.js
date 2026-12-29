// Kill after kill on one spot: what grows? One line every fifteen seconds of play.
const seed = 112; step(30); UI.start(true, 0, seed); await World.regrowing; step(520); await App.follow; G.pause = async () => {};
while (G.cine) { G.cine.end(); G.cine = null; }
const h = hands({ skill: 0.95, clumsy: 0, seed, size: null });
const W = { draws: 0, calls: 0, up: 0, buf: 0, tex: 0, vao: 0 }, P = WebGL2RenderingContext.prototype;
for (const k of Object.getOwnPropertyNames(P)) { const d = Object.getOwnPropertyDescriptor(P, k); if (!d || typeof d.value !== 'function') continue; const at = Many.door(k), o = at[k];
  at[k] = function (...a) { W.calls++; if (k.startsWith('draw')) W.draws++; else if (k === 'bufferData' || k === 'bufferSubData') { const x = a[k === 'bufferData' ? 1 : 2]; W.up += x && x.byteLength ? x.byteLength : 0; } else if (k === 'createBuffer') W.buf++; else if (k === 'deleteBuffer') W.buf--; else if (k === 'createTexture') W.tex++; else if (k === 'deleteTexture') W.tex--; else if (k === 'createVertexArray') W.vao++; else if (k === 'deleteVertexArray') W.vao--; return o.apply(this, a); }; }
const GL = [['G', () => G], ['R', () => R], ['Debris', () => Debris], ['Chip', () => Chip], ['PieceBones', () => PieceBones], ['Wounds', () => Wounds], ['BodyParts', () => BodyParts], ['Fire', () => Fire], ['PieceHide', () => PieceHide], ['Gore', () => Gore], ['Cuts', () => Cuts], ['Runs', () => Runs], ['GoreHero', () => GoreHero], ['Spill', () => Spill], ['Tissue', () => Tissue], ['Wreck', () => Wreck], ['Stir', () => Stir], ['Fx', () => Fx], ['Impact', () => Impact], ['Air', () => Air], ['Many', () => Many], ['Batches', () => Batches], ['Carve', () => Carve], ['Gash', () => Gash], ['Hew', () => Hew], ['Worn', () => Worn], ['Snd', () => Snd], ['Work', () => Work], ['World', () => World]];
const sizes = () => { const o = {}; for (const [n, f] of GL) { let g; try { g = f(); } catch (e) { continue; } if (!g) continue; for (const k of Object.keys(g)) { let v; try { v = g[k]; } catch (e) { continue; } const len = Array.isArray(v) ? v.length : v instanceof Map || v instanceof Set ? v.size : null; if (len) o[n + '.' + k] = len; } } return o; };
const kinds = ['hollow', 'chorister', 'hound', 'fencer', 'hollow', 'gleaner'], near = () => G.foes.filter(f => !f.dead && Math.hypot(f.pos[0] - G.player.pos[0], f.pos[2] - G.player.pos[2]) < 14);
let spawned = 0; const rows = [], base = sizes(), f1 = x => x.toFixed(1);
rows.push('kills | update ms | draw ms | draws calls KB-sent a picture | k tris | buffers textures layouts | foes (dead) actors cloths | heap MB | what grew most');
for (let w = 0; w < 2; w++) {
  let upd = 0, drw = 0, n = 0, pics = 0, worst = 0; W.draws = W.calls = W.up = 0;
  for (let i = 0; i < 420; i++) {
    if (i % 90 === 0) {
      while (near().length < 3) { const a = spawned * 2.4, p = G.player.pos, s = G.spawnFoe(kinds[spawned % kinds.length], { x: p[0] + 3.2 * Math.sin(a), z: p[2] + 3.2 * Math.cos(a), yaw: a + Math.PI, trait: false }); spawned++; if (s && s.ready) await s.ready; }
      for (const f of near()) if ((f._age = (f._age || 0) + 1) > 6) f.hp = Math.min(f.hp, 1);
      await real(0);
    }
    G.player.hp = G.player.maxHp; h.frame();
    let t = performance.now(); G.update(1 / 60); t = performance.now() - t; upd += t; worst = Math.max(worst, t); n++;
    if (i % 6 === 5) { t = performance.now(); R.render(G.focus || G.player.pos); drw += performance.now() - t; pics++; }
  }
  const s = sizes(), grew = Object.keys(s).map(k => [k, s[k] - (base[k] || 0), s[k]]).filter(x => x[1] > 2).sort((a, b) => b[1] - a[1]).slice(0, 9).map(x => `${x[0]} +${x[1]}`).join(', ');
  rows.push(`${String(spawned - near().length).padStart(3)} | ${f1(upd / n)} (worst ${f1(worst)}) | ${f1(drw / pics)} | ${Math.round(W.draws / pics)} ${Math.round(W.calls / pics)} ${Math.round(W.up / pics / 1024)} | ${Math.round(Mesh.tris / 1000)} | ${W.buf} ${W.tex} ${W.vao} | ${G.foes.length} (${G.foes.filter(f => f.dead).length}) ${R.actors.length} ${R.cloths.length} | ${performance.memory ? Math.round(performance.memory.usedJSHeapSize / 1e6) : '?'} | ${grew}`);
  if (w === 0 || w === 7 || w === 15) await snap((spawned - near().length) + ' kills');
}
return rows.join('\n');

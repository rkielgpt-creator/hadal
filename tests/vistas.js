// far -t 14 "python3 tools/manifest.py; node tools/play.mjs tests/vistas.js --where parish.chalk --size 852x393 --cols 2 --each 560 --out shots/v_chalk"
// Six fixed looks at one landscape (--where: a region, or one of its climes) without buttons, for whoever paints or lights it: along a road, down from the highest place, a cliff
// from three metres, the same from thirty, the darkest spot one can stand on, foes at 6, 11 and 17 metres. Printed for each, of a hundred: how bright its
// darkest tenth, quarter, middle, brightest quarter, tenth and thirtieth are, how much of it is black (under 2.4) and above 60 (lamps, shafts and crests only), how colourful. VARY = { words: () => … } before this file takes every look once for each entry.
const ID = window.WHERE || 'parish', RG = ID.split('.')[0], SEED = window.SEED || 3, W = World, out = [], LOOKS = (window.ONLY || 'road height cliff far shade foes').split(' ');
const soon = (q, s = 25) => Promise.race([q, new Promise(r => setTimeout(() => r('late'), s * 1000))]);
Marks document.head.appenddocument.head.append (Marks.only = true);
document.head.append(Object.assign(document.createElement('style'), { textContent: 'body>*:not(#stage),#stage>*:not(canvas){display:none!important}' }));
step(30); UI.start(true, 0, SEED); await W.regrowing; step(520); await App.follow;
if (ID.includes('.')) Climes.force = ID; else OWN.weight = 1e9;
delete W.realms[RG];
await soon(RG === 'shoal' ? G.travel('shoal', { land: true, seed: SEED }).catch(() => {}) : G.travel(RG, { land: true, seed: SEED }), 60); await soon(App.follow);
G.pause = async () => {};
if (!W.realm || W.realm.lone) await soon(W.regrow({ seed: SEED }), 40);
const M = W.realm;
for (const c of M.lay.cells) if (!c.deep && !M.at_[c.n]) M.light(c.n);
if (Climes.of(ID)) await soon(Assets.load(Climes.of(ID).packs[0], { now: true }));
const F = M.lay.cells.filter(c => M.at_[c.n] && (!ID.includes('.') || c.clime === ID)).map(c => M.at_[c.n]), all = F.flatMap(f => f.places.map(p => M.nodes[p.id])).filter(n => n);
const bare = () => { for (const s of G.spots.slice()) G.removeFoe(s); };
const go = async (p, a) => {
  if ((await soon(W.settle(p, false))) === 'late') out.push('late');
  p = [p[0], W.height(p[0], p[2], (p[1] || 0) + 1), p[2]]; G.put({ p, yaw: a, hp: 999 }); bare(); G.fresh = true;
  for (let i = 0; i < 130; i++) { G.update(1 / 60); if (R.stepTiles) R.stepTiles(1 / 60); if (i % 13 === 0) await real(20); if (i % 40 === 0) bare(); }
  return G.player.pos;
};
const count = () => { // what is on the canvas now, before the page takes it away
  const w = gl.drawingBufferWidth, h = gl.drawingBufferHeight, d = new Uint8Array(w * h * 4), H = new Uint32Array(256); let sat = 0, n = 0;
  gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, d);
  for (let i = 0; i < d.length; i += 4) { const a = d[i], b = d[i + 1], c = d[i + 2], l = Math.round(0.2126 * a + 0.7152 * b + 0.0722 * c), m = Math.max(a, b, c); H[l]++; n++; if (m > 12) sat += (m - Math.min(a, b, c)) / m; }
  const at = q => { let s = 0, i = 0; for (; i < 255 && (s += H[i]) < q * n; i++); return String(Math.round(i / 2.55)).padStart(3); }, share = (a, b) => { let s = 0; for (let i = a; i < b; i++) s += H[i]; return ((s / n) * 100).toFixed(1); };
  return [0.1, 0.25, 0.5, 0.75, 0.9, 0.97].map(at).join(' ') + `  black ${share(0, 6)}%  >60 ${share(153, 256)}%  sat ${(sat / n).toFixed(2)}`;
};
const see = async words => {
  const V = window.VARY || { '': () => {} };
  for (const k in V) { V[k](); for (let i = 0; i < 7; i++) { G.update(1e-4); pic(); } const s = count(); out.push((words + ' ' + k).padEnd(12) + s); await snap(words + ' ' + k + '   ' + s, { pics: 1 }); }
};
const roadOf = f => { const W2 = f.ways.filter(w => w.pts && w.pts.length > 2), w = W2.find(w => w.main) || W2[0], P = w.pts, i = P.length >> 1; return [[P[i][0], P[i][2], P[i][1]], atan2(P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1])]; };
const R0 = F.filter(f => f.ways.some(w => w.pts && w.pts.length > 2)), f0 = R0[R0.length >> 2];
if (LOOKS.includes('road') && f0) { await go(...roadOf(f0)); await see('road'); }
if (LOOKS.includes('height')) {
  const top = all.slice().sort((a, b) => b.y - a.y || a.id - b.id)[0], mx = all.reduce((s, n) => s + n.x, 0) / all.length, mz = all.reduce((s, n) => s + n.z, 0) / all.length;
  await go([top.x, top.y, top.z], atan2(mx - top.x, mz - top.z)); await see('height');
}
if (/cliff|far|shade/.test(LOOKS.join())) {
  // the greatest wall beside any of a few places, and the spot with the least of the sea overhead
  let best = null, dark = null;
  const some = all.filter((_, i) => i % Math.max(1, Math.floor(all.length / 7)) === 0).slice(0, 7);
  for (const n of some) {
    if ((await soon(W.settle([n.x, n.y, n.z], false))) === 'late') continue;
    const h = (x, z) => W.land(x, z);
    for (let a = 0; a < 24; a++) {
      const u = sin(a * TAU / 24), v = cos(a * TAU / 24); let was = h(n.x, n.z);
      for (let d = 2; d < 40; d++) {
        const x = n.x + u * d, z = n.z + v * d, y = h(x, z); if (!(Math.abs(y - was) < 0.8) || y < 0.25) break; was = y;
        const r = h(x + u * 4.5, z + v * 4.5) - y, r2 = h(x + u * 9, z + v * 9) - y, s = r + 0.4 * r2;
        if (r === r && r2 === r2 && r > 2.5 && (!best || s > best.s)) best = { s, r, x: x - u * 1.5, z: z - v * 1.5, y, u, v, d };
        if (d % 3 === 0 && r2 === r2) { let up = 0; for (let k = 0; k < 8; k++) up += Math.max(0, h(x + 7 * sin(k * PI / 4), z + 7 * cos(k * PI / 4)) - y) || 0; if (!dark || up > dark.up) dark = { up, x, y, z, a: atan2(-u, -v) }; }
      }
    }
  }
  if (best) {
    out.push('wall ' + best.r.toFixed(1) + ' m at ' + best.x.toFixed(0) + ',' + best.z.toFixed(0));
    const a = atan2(best.u, best.v);
    if (LOOKS.includes('cliff')) { await go([best.x - best.u * 1.2, best.y, best.z - best.v * 1.2], a + 0.55); await see('cliff'); }
    if (LOOKS.includes('far')) { let k = Math.min(best.d - 1, 26); await go([best.x - best.u * k, W.land(best.x - best.u * k, best.z - best.v * k) || best.y, best.z - best.v * k], a); await see('far'); }
  }
  if (dark && LOOKS.includes('shade')) { await go([dark.x, dark.y, dark.z], dark.a); await see('shade'); }
}
if (LOOKS.includes('foes') && f0) {
  const [p, a] = roadOf(f0), q = (await go(p, a)).slice(), kinds = Object.entries((Regions.get(RG).foes) || {}).filter(e => e[1] > 0).map(e => e[0]);
  for (const [i, d] of [6, 11, 17].entries()) { const b = a + [-0.3, 0.12, -0.05][i]; G.spawnFoe(kinds[i % kinds.length], { x: q[0] + sin(b) * d, z: q[2] + cos(b) * d, yaw: b + PI, seed: 5 + i, guest: true }); }
  for (let i = 0; i < 60; i++) { G.update(1 / 60); await real(25); G.player.hp = 999; if (G.foes.length >= 3 && i > 12) break; }
  await see('foes');
}
return '\n' + ID + '\n' + out.join('\n');

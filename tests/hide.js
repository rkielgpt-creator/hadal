// node tools/dry.mjs tests/hide.js --seed 112
// Batches.hide: one prop of a cluster leaves every view (the eye's, the mirror's, the sea's shadow) and comes back.
const check = (ok, what) => {
  if (!ok) throw Error('hide: ' + what);
};
await boot();
step(30);
UI.start(true);
step(520);
G.player.reset([1.1, 0, 14.5], 0.1);
step(240);
// every prop a picture sends, by pass: 'id' for one in a list, and what was drawn whole
const draw = Mesh.prototype.draw, tally = R.tally;
let pass = '', sent = null;
R.tally = function (k, f) {
  pass = k;
  tally.call(this, k, f);
  pass = '';
};
Mesh.prototype.draw = function (vao, n, lod) {
  if (sent && n !== undefined)
    for (const I of this.live) {
      const ports = [I.view, I.middle, I.coarse, I.sketch, I.speck, I.mirror, I.mirror3, I.mirror4, I.light, I.light2, I.way].filter(p => p && p.vao === vao);
      if (vao === I.vao || vao === I.vao2) for (let i = 0; i < n; i++) sent.add(pass + ' ' + (I.first + i) + ' whole');
      else if (ports.length) for (let i = 0; i < n; i++) sent.add(pass + ' ' + ports[0].ids[i]);
      else continue;
      break;
    }
  return draw.call(this, vao, n, lod);
};
const picture = () => {
  sent = new Set();
  R.buildStaticShadow();
  R._rf = 0; // the mirror too, whichever picture this is
  R.render(G.player.pos);
  const s = sent;
  sent = null;
  return s;
};
const has = (S, k, id) => S.has(k + ' ' + id) || S.has(k + ' ' + id + ' whole');
const all = [...R.statics, ...Array.from(R.tiles.values()).flatMap(t => t.statics)];
const before = picture();
// a prop that the eye, the mirror and the sea's light all have before them
let s = null, i = -1, I = null;
for (const t of all) {
  const L = Batches.lists.get(t.vao);
  if (!L || !t.n || t.n > 128 || t.shadow === false) continue;
  for (let j = 0; j < L.n; j++) if (has(before, 'main', L.first + j) && has(before, 'refl', L.first + j) && has(before, 'sea', L.first + j)) { s = t; i = j; I = L; break; }
  if (s) break;
}
check(s, 'no prop is in all three views');
const id = I.first + i, writes = [], sub = gl.bufferSubData;
gl.bufferSubData = (...a) => ((a[2] === Batches.none || a[2] === I.source) && writes.push(a), sub.apply(gl, a));
R.sea.want = 0;
check(Batches.hide(s, i) && Batches.hidden(s, i), 'nothing was hidden');
check(!Batches.hide(s, i), 'hidden twice');
check(R.sea.want > 0, 'the sea shadow was not asked for again');
check(writes.length === 1 && writes[0][1] === i * 64 && writes[0][2] === Batches.none && writes[0][4] === 16, 'its place on the graphics card was not emptied');
const gone = picture();
for (const k of ['main', 'refl', 'sea']) {
  check(!gone.has(k + ' ' + id), 'still in a list of ' + k);
  check(!gone.has(k + ' ' + id + ' whole'), 'its cluster went out whole in ' + k);
  // and nobody else left with it
  for (const e of before) if (e.startsWith(k + ' ') && parseInt(e.slice(k.length + 1)) !== id) check(has(gone, k, parseInt(e.slice(k.length + 1))), 'another prop left ' + k + ': ' + e);
}
check(Batches.hide(s, i, false) && !Batches.hidden(s, i), 'did not come back');
check(writes.length === 2 && writes[1][2] === I.source && writes[1][3] === i * 16, 'its matrix was not put back');
const back = picture();
for (const k of ['main', 'refl', 'sea']) check(has(back, k, id), 'not back in ' + k);
check(back.size === before.size, 'the picture is not what it was');
check(!Batches.hide(s, 999) && !Batches.hide({ vao: {} }, 0), 'hid what is not there');
gl.bufferSubData = sub;
Mesh.prototype.draw = draw;
R.tally = tally;
return { prop: s.name, index: i, of: s.n, sent: before.size, hidden: gone.size };

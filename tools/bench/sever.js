// node --expose-gc tools/dry.mjs tests/cpu_bench.mjs --here --seed 7 shoal_fight --probe tools/bench/sever.js
// What each part taken off a body costs, piece by piece of the work (BodyParts.part and all it calls), one row for every cut of the run.
(() => {
  const T = {}, C = {}, wrapG = k => { const f = window[k]; window[k] = function () { const t = performance.now(); try { return f.apply(this, arguments); } finally { T[k] = (T[k] || 0) + performance.now() - t; C[k] = (C[k] || 0) + 1; } }; };
  const wrapM = (o, k, name) => { const f = o[k]; o[k] = function () { const t = performance.now(); try { return f.apply(this, arguments); } finally { T[name] = (T[name] || 0) + performance.now() - t; C[name] = (C[name] || 0) + 1; } }; };
  for (const k of ['carveSort', 'carveCopy', 'carveKeep', 'limbSide', 'goneBones', 'posedPoints', 'pieceSkin', 'planeSide', 'farthest']) wrapG(k);
  wrapM(Carve, 'split', 'Carve.split'); wrapM(Carve, 'face', 'Carve.face'); wrapM(Carve, 'trim', 'Carve.trim'); wrapM(Carve, 'room', 'Carve.room'); wrapM(Carve, 'cross', 'Carve.cross'); wrapM(PieceBones, 'take', 'PieceBones.take'); wrapM(Hide.prototype, 'near', 'h.near'); wrapM(GoreTable, 'take', 'GoreTable.take');
  wrapM(CarveMesh.prototype, 'mesh', 'CarveMesh.mesh'); wrapM(CarveMesh.prototype, 'smooth', 'CarveMesh.smooth');
  wrapM(BodyParts, 'off', 'BodyParts.off'); wrapM(BodyParts, 'cleave', 'BodyParts.cleave'); wrapM(BodyParts, 'part', 'BodyParts.part'); wrapM(BodyParts, 'bleed', 'BodyParts.bleed'); wrapM(BodyParts, 'bones', 'BodyParts.bones');
  wrapM(Anatomy, 'of', 'Anatomy.of'); wrapM(Anatomy.prototype, 'islands', 'an.islands');
  const info = [], part = BodyParts.part; BodyParts.part = function (f, h, side, o) { const T0 = { ...T }, t = performance.now(), r = part.apply(this, arguments), all = performance.now() - t; info.push([f.kindName, h.an.n, o.id, +all.toFixed(2), Object.fromEntries(Object.keys(T).filter(k => T[k] - (T0[k] || 0) > 0.05).map(k => [k, +(T[k] - (T0[k] || 0)).toFixed(2)]))]); return r; };
  return () => ({ T: Object.fromEntries(Object.entries(T).map(([k, v]) => [k, +v.toFixed(2) + ' /' + C[k]])), info });
})()

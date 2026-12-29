// node --expose-gc tools/dry.mjs tests/cpu_bench.mjs --here --seed 7 shoal_fight --runs 1 --probe tools/bench/skin_sync.js
// Keeps a copy of every damage buffer as the graphics card holds it and compares it with memory after each frame drawn: bad must be 0.
(() => {
  // a shadow of every damage buffer as the card has it; after each frame it must equal what is in memory
  const sh = new Map(); let cur = null, bad = 0, checks = 0, bytes = 0, calls = 0; const who = {};
  const bind = gl.bindBuffer, data = gl.bufferData, sub = gl.bufferSubData;
  gl.bindBuffer = function (t, b) { if (t === gl.ARRAY_BUFFER) cur = b; return bind.apply(this, arguments); };
  gl.bufferData = function (t, d) { if (t === gl.ARRAY_BUFFER && cur && d && d.buffer) sh.set(cur, new Uint8Array(d.buffer, d.byteOffset, d.byteLength).slice()); return data.apply(this, arguments); };
  gl.bufferSubData = function (t, at, d, from, len) { if (t === gl.ARRAY_BUFFER && cur && sh.has(cur)) { const s = sh.get(cur), u = new Uint8Array(d.buffer, d.byteOffset, d.byteLength), f = (from || 0) * d.BYTES_PER_ELEMENT, l = len === undefined ? u.length - f : len * d.BYTES_PER_ELEMENT; s.set(u.subarray(f, f + l), at); bytes += l; calls++; } return sub.apply(this, arguments); };
  for (const h of Wounds.hides) if (h.vb && h.dm) sh.set(h.vb, h.dm.slice());
  if (GoreHero.coat && GoreHero.coat.vb) sh.set(GoreHero.coat.vb, GoreHero.coat.dm.slice());
  const rr = R.render; let fr = 0;
  R.render = function () { const r = rr.apply(this, arguments); fr++; for (const h of [...Wounds.hides, GoreHero.coat]) { if (!h || !h.vb || !h.dm) continue; const s = sh.get(h.vb); if (!s) { sh.set(h.vb, h.dm.slice()); continue; } if (h.v1 > h.v0) continue; /* not drawn this frame: still owed */ checks++; const d = h.dm; let x = 0; for (let i = 0; i < d.length; i++) if (d[i] !== s[i]) { x = 1; break; } if (x) { bad++; const k = h.foe ? h.foe.kindName : 'coat'; who[k] = (who[k] || 0) + 1; s.set(d); } } return r; };
  return () => ({ checks, bad, who, bytesPerFrame: Math.round(bytes / fr), callsPerFrame: +(calls / fr).toFixed(2) });
})()

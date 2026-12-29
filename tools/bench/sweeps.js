// node --expose-gc tools/dry.mjs tests/cpu_bench.mjs --here --seed 7 shoal_fight --probe tools/bench/sweeps.js
// Every pass of the edge through a body that took over 0.8 ms: [frame, whose, vertices, moments, ms, part gone, bones asked, their triangles, moments that met].
(() => {
  const log = [], pr = Wounds.probe, ct = cutTriangles; let fr = 0, tris = 0, calls = 0;
  const up = G.update; G.update = function () { fr++; return up.apply(this, arguments); };
  window.cutTriangles = function (P, ix, tb, from, to) { tris += to - from; calls++; return ct.apply(this, arguments); };
  Wounds.probe = function (h, a0, b0, a1, b1, K) { const t = performance.now(); tris = calls = 0; const r = pr.apply(this, arguments), ms = performance.now() - t; if (ms > 0.8) log.push([fr + 240, h.foe && h.foe.kindName, h.an.n, K, +ms.toFixed(2), h.gone ? 1 : 0, calls, tris, r]); return r; };
  return () => log;
})()

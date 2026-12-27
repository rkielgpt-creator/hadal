process.env.ONLY = process.argv[2];
const f = (await import('/home/user/hadal/tools/baker/models/env_forest.mjs')).default;
const M = await f(), m = M[process.argv[2]], [lo, hi] = process.argv.slice(3).map(Number);
const by = {};
for (let v = 0; v < m.lay.length; v++) { const y = m.pos[v * 3 + 1]; if (y < lo || y > hi) continue; const k = (Math.round(y * 5) / 5).toFixed(1) + ' lay ' + m.lay[v]; (by[k] = by[k] || []).push([...m.col.slice(v * 4, v * 4 + 4), ...m.mat.slice(v * 4, v * 4 + 4), ...m.nrm.slice(v * 3, v * 3 + 3)]); }
for (const k of Object.keys(by).sort((a, b) => parseFloat(a) - parseFloat(b))) console.log(k, by[k].length, by[k][0].map((_, i) => (by[k].reduce((s, r) => s + r[i], 0) / by[k].length).toFixed(2)).join(' '));

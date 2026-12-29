// node tools/bench/frames.mjs a.json b.json … [--top]     the files that tests/cpu_bench.mjs --frames wrote for ONE scene, same seed
// The same seed plays the same frames, so the least of each frame over a few runs is what it costs without the machine's other work.
import fs from 'node:fs';
const runs = process.argv.slice(2).filter(a => !/^--/.test(a)).map(f => JSON.parse(fs.readFileSync(f)));
const n = Math.min(...runs.map(r => r.length)), F = [];
for (let i = 0; i < n; i++) { const f = runs[0][i]; for (const r of runs) if (r[i][1] !== f[1]) throw 'frames differ'; F.push({ n: f[1], hit: Math.min(...runs.map(r => r[i][2])), u: Math.min(...runs.map(r => r[i][3])), d: Math.min(...runs.map(r => r[i][4])) }); }
for (const f of F) f.all = Math.max(0, f.hit) + f.u + f.d;
const med = l => l.slice().sort((a, b) => a - b)[l.length >> 1], mean = l => l.reduce((a, b) => a + b, 0) / l.length, H = F.filter(f => f.hit >= 0), x = v => v.toFixed(3);
console.log(`frames ${n}  update med ${x(med(F.map(f => f.u)))} mean ${x(mean(F.map(f => f.u)))}  draw med ${x(med(F.map(f => f.d)))} mean ${x(mean(F.map(f => f.d)))}  frame med ${x(med(F.map(f => f.all)))} mean ${x(mean(F.map(f => f.all)))} worst ${x(Math.max(...F.map(f => f.all)))}`);
if (H.length) console.log(`blows ${H.length}  blow mean ${x(mean(H.map(f => f.hit)))} max ${x(Math.max(...H.map(f => f.hit)))}  hit frame mean ${x(mean(H.map(f => f.all)))} worst ${x(Math.max(...H.map(f => f.all)))}  update in hit frames mean ${x(mean(H.map(f => f.u)))}  draw ${x(mean(H.map(f => f.d)))}`);
if (process.argv.includes('--top')) for (const f of F.slice().sort((a, b) => b.all - a.all).slice(0, 14)) console.log(`  frame ${f.n}: ${x(f.all)} = blow ${x(f.hit)} + update ${x(f.u)} + draw ${x(f.d)}`);

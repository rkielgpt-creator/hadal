// node tools/scar/where.mjs <cpuprofile> <pictures.json> [how many pictures] [how many functions]
// Which functions the longest pictures of tests/hits.js spend their time in: the samples of a V8 profile (node --cpu-prof --cpu-prof-interval 100) that fall
// into those pictures, by the function itself and, for the wound engines' files, with all it calls.
import fs from 'node:fs';
const [, , prof, picsF, K = '10', TOP = '8'] = process.argv;
const P = JSON.parse(fs.readFileSync(prof, 'utf8')), pics = JSON.parse(fs.readFileSync(picsF, 'utf8'));
const node = new Map(), parent = new Map();
for (const n of P.nodes) { node.set(n.id, n); for (const c of n.children || []) parent.set(c, n.id); }
const name = n => { const f = n.callFrame; return `${f.functionName || '()'} ${f.url.split('/').pop()}:${f.lineNumber + 1}`; };
const GORE = /(wounds|wounds_gash|wounds_hew|carve|section|tissue|tissue_grow|tissue_pic|spill|debris|impact|fx|air|skeleton|work)\.js$/;
let t = P.startTime; const S = P.samples.map((id, i) => [(t += P.timeDeltas[i]), id]);
const worst = [...pics].sort((a, b) => b[5] - a[5]).slice(0, +K);
let si = 0;
const at = (h0, h1) => { const out = []; let lo = 0, hi = S.length; while (lo < hi) { const m = (lo + hi) >> 1; S[m][0] < h0 ? (lo = m + 1) : (hi = m); } for (let i = lo; i < S.length && S[i][0] <= h1; i++) out.push(i); return out; };
const dt = i => (i + 1 < S.length ? S[i + 1][0] - S[i][0] : 0) / 1000;
for (const [id, n, h0, h1, hit, ms] of worst) {
  const self = new Map(), incl = new Map();
  for (const i of at(h0, h1)) {
    const w = dt(i); let k = S[i][1]; const leaf = node.get(k);
    const seen = new Set(); let gore = false;
    for (let x = k; x !== undefined; x = parent.get(x)) { const nd = node.get(x); if (GORE.test(nd.callFrame.url)) { gore = true; const nm = name(nd); if (!seen.has(nm)) { seen.add(nm); incl.set(nm, (incl.get(nm) || 0) + w); } } }
    if (gore) self.set(name(leaf), (self.get(name(leaf)) || 0) + w);
  }
  const top = m => [...m].sort((a, b) => b[1] - a[1]).slice(0, +TOP).map(([k, v]) => `${k} ${v.toFixed(2)}`).join(' | ');
  console.log(`${id} #${n}${hit ? ' blow' : ''} ${ms} ms\n   own: ${top(self)}\n   all: ${top(incl)}`);
}
// the sum over all the pictures given: ms a picture, by the function itself and with all it calls
if (process.argv[6] === 'sum') {
  const self = new Map(), incl = new Map(); let n = 0;
  for (const [, , h0, h1] of pics) { n++; for (const i of at(h0, h1)) { const w = dt(i); if (w > 5) continue; const seen = new Set(); let gore = false; for (let x = S[i][1]; x !== undefined; x = parent.get(x)) { const nd = node.get(x); if (GORE.test(nd.callFrame.url)) { gore = true; const nm = name(nd); if (!seen.has(nm)) { seen.add(nm); incl.set(nm, (incl.get(nm) || 0) + w); } } } if (gore) { const l = name(node.get(S[i][1])); self.set(l, (self.get(l) || 0) + w); } } }
  const top = (m, k) => [...m].sort((a, b) => b[1] - a[1]).slice(0, k).map(([k, v]) => `${(v / n).toFixed(3)} ${k}`).join('\n  ');
  console.log(`\nover ${n} pictures, ms a picture\n own:\n  ${top(self, 45)}\n with all it calls:\n  ${top(incl, 60)}`);
}

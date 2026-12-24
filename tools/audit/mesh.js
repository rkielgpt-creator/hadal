// [PACK=hero_new,foe_ebb|all] [TOP=8] node tools/dry.mjs tools/audit/mesh.js
// Reads every baked model and measures it, no pictures: pieces that hang in the air, open edges where light falls on them (holes), faces turned inside
// out, skin that tears or spikes when the creature moves (every clip it has), detail grain that changes size from one piece to the next, triangles over
// budget. One line a model, then the worst places with the point to look at: tools/look.py PACK MESH x.jpg --yaws 0 --close "x,y,z,.5,yaw"
const packs = (ENV.PACK && ENV.PACK !== 'all' ? ENV.PACK.split(',') : ['hero', 'env', 'foes', 'abbess', ...(ENV.ALL || '').split(',').filter(Boolean)]), TOP = +ENV.TOP || 6, get = async n => [await Files.json('x', 'build/' + n + '.json'), await Files.fetch('build/' + n + '.bin', 'x', 'bytes')];
const LIMIT = { hero: 80000, fluke: 9000 }, LN = typeof LAYERS !== 'undefined' ? LAYERS : [];
const f3 = p => p.map(v => (+v).toFixed(2)).join(',');
for (const pk of packs) {
  let meta, bin; try { [meta, bin] = await get(pk); } catch (e) { console.log(pk + ': ' + e.message); continue; }
  for (const name in meta) {
    const m = meta[name]; if (!m || !m.v || !m.len) continue; const d = decodeMesh(bin, m), n = d.n, st = d.st, h = st >> 1, u16 = new Uint16Array(d.ab), i16 = new Int16Array(d.ab), u8 = new Uint8Array(d.ab), q = d.ext / 65535, X = new Float32Array(n * 3), out = [];
    for (let i = 0; i < n; i++) for (let a = 0; a < 3; a++) X[i * 3 + a] = u16[i * h + a] * q + d.lo[a];
    const pt = i => [X[i * 3], X[i * 3 + 1], X[i * 3 + 2]], ao = i => u8[i * st + 16], size = Math.max(d.hi[0] - d.lo[0], d.hi[1] - d.lo[1], d.hi[2] - d.lo[2]), unit = Math.max(0.02, size * 0.012);
    // weld by place
    const id = new Int32Array(n), map = new Map(); let c = 0; for (let i = 0; i < n; i++) { const k = u16[i * h] * 4294967296 + u16[i * h + 1] * 65536 + u16[i * h + 2]; let v = map.get(k); if (v === undefined) map.set(k, (v = c++)); id[i] = v; }
    const par = new Int32Array(c).map((_, i) => i), find = a => { while (par[a] !== a) a = par[a] = par[par[a]]; return a; }, rep = new Int32Array(c); for (let i = 0; i < n; i++) rep[id[i]] = i;
    const ed = new Map(), ix = d.ix, T = d.k; let flip = 0, thin = 0; const fl = [];
    const N = i => { const x = i16[i * h + 4] / 32767, y = i16[i * h + 5] / 32767, z = 1 - Math.abs(x) - Math.abs(y), t = Math.max(-z, 0); return vnorm([x + (x >= 0 ? -t : t), y + (y >= 0 ? -t : t), z]); };
    for (let i = 0; i < T; i += 3) {
      const a = ix[i], b = ix[i + 1], e = ix[i + 2], A = pt(a), B0 = pt(b), C = pt(e), fn = vcross(vsub(B0, A), vsub(C, A)), l = vlen(fn); par[find(id[a])] = find(id[b]); par[find(id[b])] = find(id[e]);
      if (l > 1e-9) { const s = vdot(fn, vadd(vadd(N(a), N(b)), N(e))) / l / 3; if (s < -0.25) { flip++; if (fl.length < 400) fl.push(A); } } else thin++;
      for (const [u, v] of [[a, b], [b, e], [e, a]]) { const p = id[u], r = id[v], k = p < r ? p * n + r : r * n + p; ed.set(k, (ed.get(k) || 0) + 1); }
    }
    // pieces
    const comp = new Map(); for (let i = 0; i < c; i++) { const r = find(i); let o = comp.get(r); if (!o) comp.set(r, (o = { n: 0, lo: [1e9, 1e9, 1e9], hi: [-1e9, -1e9, -1e9], v: [], lay: {} })); o.n++; const p = pt(rep[i]), w = u16[rep[i] * h + 3]; for (let a = 0; a < 3; a++) { o.lo[a] = Math.min(o.lo[a], p[a]); o.hi[a] = Math.max(o.hi[a], p[a]); } o.v.push(rep[i]); const L = (w >> 8) & 63, s = (w & 255) / 16; (o.lay[L] = o.lay[L] || []).push(s); }
    // long faces get points of their own, so that a mast made of twenty corners still touches its yards
    { const cell = unit * 1.5; for (let i = 0; i < T; i += 3) { const A = pt(ix[i]), B0 = pt(ix[i + 1]), C = pt(ix[i + 2]), l = Math.max(vdist(A, B0), vdist(B0, C), vdist(C, A)); if (l < cell * 0.8) continue; const o = comp.get(find(id[ix[i]])), k = Math.min(24, Math.ceil(l / cell * 1.6)); o.more = o.more || []; if (o.more.length < 60000) for (let a = 0; a <= k; a++) for (let b = 0; a + b <= k; b++) o.more.push([0, 1, 2].map(j => A[j] + (B0[j] - A[j]) * a / k + (C[j] - A[j]) * b / k)); } }
    const P = [...comp.values()].filter(o => o.n > 8).sort((a, b) => b.n - a.n), cell = unit * 1.5, grid = new Map(), gk = (x, y, z) => ((x + 512) * 1024 + y + 512) * 1024 + z + 512; P.forEach((o, i) => { for (const p of [...o.v.map(pt), ...(o.more || [])]) { const k = gk(Math.floor(p[0] / cell), Math.floor(p[1] / cell), Math.floor(p[2] / cell)); let g = grid.get(k); if (!g) grid.set(k, (g = new Set())); g.add(i); } });
    if (P.length > 1 && !/gravel|bones|candles|kelp|link|branch|anemone|fan/.test(name)) { const near = P.map(() => new Set()); for (const [k, s] of grid) { const z = (k % 1024) - 512, y = (Math.floor(k / 1024) % 1024) - 512, x = Math.floor(k / 1048576) - 512; for (let a = 0; a < 27; a++) { const g = grid.get(gk(x + (a % 3) - 1, y + (Math.floor(a / 3) % 3) - 1, z + Math.floor(a / 9) - 1)); if (g) for (const i of s) for (const j of g) if (i !== j) near[i].add(j); } } const seen = new Set([0]), go = [0]; while (go.length) for (const j of near[go.pop()]) if (!seen.has(j)) { seen.add(j); go.push(j); } const off = P.map((o, i) => [o, i]).filter(([o, i]) => !seen.has(i)); if (off.length) out.push([off.length * 2 + off[0][0].n / 50, `${off.length} piece${off.length > 1 ? 's' : ''} hang${off.length > 1 ? '' : 's'} free of the rest (more than ${(cell * 100).toFixed(0)} cm): ` + off.slice(0, TOP).map(([o]) => `${o.n} points at ${f3(vlerp(o.lo, o.hi, 0.5))} size ${f3(vsub(o.hi, o.lo))}`).join(' | ')]); }
    // holes that can be seen
    const open = [], rim = new Map(), all = new Map(); for (const [k, v] of ed) { const r = find(Math.floor(k / n)); all.set(r, (all.get(r) || 0) + 1); if (v === 1) rim.set(r, (rim.get(r) || 0) + 1); } // sheets (leaves, cloth) are open by nature: only shells that are nearly closed count
    for (const [k, v] of ed) if (v === 1) { const r = find(Math.floor(k / n)); if (rim.get(r) > all.get(r) * 0.07) continue; const a = rep[Math.floor(k / n)], b = rep[k % n]; if (ao(a) > 150 && ao(b) > 150) open.push(a); } if (open.length > 40) { const g = {}; for (const a of open) { const p = pt(a), k = p.map(v => Math.round(v / (size * 0.08))).join(); (g[k] = g[k] || []).push(p); } const w = Object.values(g).sort((a, b) => b.length - a.length); out.push([open.length / 20, `${open.length} open edges in the light: ` + w.slice(0, TOP).map(l => `${l.length} at ${f3(l[0])}`).join(' | ')]); }
    if (flip > T / 3 * 0.004 && flip > 25) { const g = {}; for (const p of fl) { const k = p.map(v => Math.round(v / (size * 0.08))).join(); (g[k] = g[k] || []).push(p); } out.push([flip / 10, `${flip} faces turned against their normals (${((flip / T) * 300).toFixed(1)}%): ` + Object.values(g).sort((a, b) => b.length - a.length).slice(0, 4).map(l => f3(l[0])).join(' | ')]); }
    // grain
    const G2 = {}; for (const o of P) if (o.n > n / 400) for (const L in o.lay) if (o.lay[L].length > o.n * 0.3) { const s = o.lay[L].sort((a, b) => a - b)[o.lay[L].length >> 1]; (G2[L] = G2[L] || []).push([s, o]); } for (const L in G2) { const l = G2[L].sort((a, b) => a[0] - b[0]); if (l.length > 1 && l.at(-1)[0] / Math.max(l[0][0], 0.06) > 3.4) out.push([l.at(-1)[0] / l[0][0], `grain of ${LN[L] || 'layer ' + L} runs from ${l[0][0].toFixed(1)} (${f3(vlerp(l[0][1].lo, l[0][1].hi, 0.5))}) to ${l.at(-1)[0].toFixed(1)} (${f3(vlerp(l.at(-1)[1].lo, l.at(-1)[1].hi, 0.5))})`]); }
    if (d.sk) { let bad = 0, w0 = null; for (let i = 0; i < n; i++) { const o = i * st + 24, s = u8[o] + u8[o + 1] + u8[o + 2] + u8[o + 3]; if (s < 250 || s > 260) { bad++; w0 = w0 || pt(i); } } if (bad) out.push([bad / 10, `${bad} points whose weights do not add up, first at ${f3(w0)}`]); }
    const tri = T / 3, lim = LIMIT[name] || (d.sk ? 75000 : 30000), lod = d.k2 ? d.k2 / d.k : 0; if (n > lim) out.push([5, `${n} points, limit ${lim}`]); if (!lod && tri > 1500) out.push([2, 'no far version']);
    console.log(`${pk}/${name}: ${n} points, ${tri | 0} faces, ${P.length} pieces` + (out.length ? '' : ', nothing found')); for (const o of out.sort((a, b) => b[0] - a[0])) console.log('   ' + o[1]);
  }
}
return 'done';

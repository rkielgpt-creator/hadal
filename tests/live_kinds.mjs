// node tests/live_kinds.mjs [folder that holds index.html and v/] [--webkit]    WHERE=parish
// The published files as an iPhone gets them, sound included: every kind of creature stands up beside him, moves, is cut, dies; its lists of joints must be whole, and nothing may break
// (App.faults). --webkit: in the phone's own engine (. tools/webkit.sh first).
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module';
const wk = process.argv.includes('--webkit'), base = path.resolve(process.argv.slice(2).find(a => !a.startsWith('--')) || '.'), region = process.env.WHERE || 'parish';
const pw = wk ? createRequire('/tmp/wk/package.json')('playwright') : createRequire(import.meta.url)('playwright');
const T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.wasm': 'application/wasm', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };
const server = http.createServer((q, r) => { let f = path.resolve(base, '.' + decodeURIComponent(new URL(q.url, 'http://x').pathname)); if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f += '/index.html'; if (!f.startsWith(base) || !fs.existsSync(f)) return void r.writeHead(404).end(); r.setHeader('Content-Type', T[path.extname(f)] || 'application/octet-stream'); r.end(fs.readFileSync(f)); });
await new Promise(r => server.listen(0, '127.0.0.1', r));
const browser = wk ? await pw.webkit.launch() : await pw.chromium.launch({ executablePath: process.env.CHROME, args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] });
const page = await (await browser.newContext({ viewport: { width: 196, height: 426 }, hasTouch: true, isMobile: true, deviceScaleFactor: 1, userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.6 Mobile/15E148 Safari/604.1' })).newPage(), bad = [];
page.on('pageerror', e => bad.push('error: ' + (e.stack || e.message).slice(0, 500)));
await page.goto('http://127.0.0.1:' + server.address().port + '/', { timeout: 120000 });
await page.waitForFunction(() => { try { return App.ready && G.mode === 'title'; } catch { return false; } }, null, { timeout: 500000 });
await page.evaluate(async () => { G.pause = async () => {}; UI.start(true, 0, 112); await World.regrowing; });
await page.waitForFunction(() => G.mode === 'play' && G.time > 5 && !G.cut && !G.cine, null, { timeout: 400000 });
await page.evaluate(async region => { G.kindle(G.beacons.find(b => b.id === 'shoal.first')); await G.followCurrent(); await App.follow; if (region !== 'shoal') { await G.travel(region, { land: true, seed: 112 }); await App.follow; } App.paused = false; window.__loop = window.requestAnimationFrame; window.requestAnimationFrame = () => 0; }, region);
await new Promise(r => setTimeout(r, 800));
const kinds = await page.evaluate(() => Object.keys(Bestiary.defs));
console.log(`${wk ? 'WebKit' : 'Chrome'}, ${region}, ${kinds.length} kinds`);
let broke = 0;
for (const k of kinds) {
  const r = await Promise.race([page.evaluate(async k => {
    const wait = ms => new Promise(r => setTimeout(r, ms)), out = [], holes = (n, L) => { if (!L || typeof L !== 'object' || L.length === undefined) return; const a = []; for (let i = 0; i < L.length; i++) if (L[i] === undefined || L[i] === null) a.push(i); if (a.length) out.push(`${n} of ${L.length} lacks ${a.slice(0, 8).join(',')}${a.length > 8 ? '…' : ''}`); };
    for (const f of [...G.foes]) try { G.clearFoe(f); } catch (e) {}
    G.queue.length = 0; App.faults = {}; App.err = 0; App.broken = 0; Snd.bodies && Snd.bodies.clear();
    const p = G.player, was = Snd.lean; let s;
    try { s = G.spawnFoe(k, { x: p.pos[0] + 3.4 * Math.sin(p.yaw), z: p.pos[2] + 3.4 * Math.cos(p.yaw), yaw: p.yaw + 3.1, trait: false }); } catch (e) { return ['SPAWN ' + (e.stack || e).slice(0, 400)]; }
    for (let i = 0; i < 400 && !s.foe && !s.dead; i++) { G.update(1 / 60); Work.turn && Work.turn(); await wait(12); }
    const f = s.foe; if (!f) return ['never came'];
    const g = f.rig || f.sk || f, see = w => { holes(w + ' P', g.P); holes(w + ' R', g.R); if (g.mine) holes(w + ' mine.P', g.mine.P), holes(w + ' mine.R', g.mine.R); holes(w + ' hero P', p.rig.P); };
    see('at first');
    const fr = n => { for (let i = 0; i < n; i++) { p.hp = p.maxHp; try { G.update(1 / 60); } catch (e) { out.push('UPDATE ' + (e.stack || e).slice(0, 500)); return; } try { Snd.update(1 / 60); } catch (e) { out.push('SOUND ' + (e.stack || e).slice(0, 500)); return; } if (i % 30 === 0) try { R.render(G.focus || p.pos); } catch (e) { out.push('DRAW ' + (e.stack || e).slice(0, 500)); return; } } };
    fr(90); see('alive'); const parts = (Wounds.defs[k] && Wounds.defs[k].parts) || [];
    for (const q of parts.slice(0, 3)) { try { Wounds.sever(f, q.id); } catch (e) { out.push('SEVER ' + q.id + ' ' + (e.stack || e).slice(0, 300)); } fr(20); }
    see('cut'); if (!f.dead && f.die) { f.hp = 0; try { f.die({}); } catch (e) { out.push('DIE ' + (e.stack || e).slice(0, 300)); } } fr(120); see('dead');
    for (const n in App.faults) out.push('FAULT ' + App.faults[n].said);
    return [...new Set(out)];
  }, k), new Promise(r => setTimeout(() => r(['no answer in 150 s']), 150000))]);
  if (r.length) { broke++; console.log(`${k}: ${r.slice(0, 6).join(' || ').replace(/https?:\/\/[^/]*\/v\/[^/]*\//g, '')}`); if (r[0] === 'no answer in 150 s') break; }
}
console.log(`${broke} of ${kinds.length} kinds broke`); if (bad.length) console.log(bad.slice(0, 3).join('\n'));
await browser.close(); server.close(); process.exit(broke || bad.length ? 1 : 0);

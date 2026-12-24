// The queue for heavy jobs: one small server decides whose turn it is, so nobody races and nobody is forgotten. tools/slot.sh and tools/slot.mjs start it when needed.
// A client connects to 127.0.0.1:4791 and writes one line of JSON {pool, pid, seat, label, est}. It hears "go" when it is its turn, and holds the slot while the connection stays open,
// so a job that dies gives its slot back by itself. {show:1} lists who runs and who waits (tools/queue.sh).
// Order: first come first served, except that a job goes back by as many seconds as it is expected to take (learned from its last runs), so short ones slip in front of long ones that
// have not waited long, and a seat's second job goes behind other seats' first. Long tests (WebKit, whole play-throughs) have a lane of their own.
import net from 'net'; import fs from 'fs';
const PORT = 4791, DIR = '/tmp/slots', SIZE = { gpu: 2, bake: 2, long: 1, test: 1 }, LONG = /webkit|replay|realtime|wk_|reach|carry/i, HIST = DIR + '/history.json', ME = new URL(import.meta.url).pathname, born = fs.statSync(ME).mtimeMs;
fs.mkdirSync(DIR, { recursive: true }); let hist = {}; try { hist = JSON.parse(fs.readFileSync(HIST, 'utf8')); } catch (e) { }
const wait = [], run = [], up = Date.now(); let last = Date.now(), done = 0, waited = 0;
const alive = p => { try { process.kill(p, 0); return true; } catch (e) { return e.code !== 'ESRCH'; } };
// slots are also files with a process number in them, because copies of the tools that have not synced yet still look there
const file = (pool, i) => `${DIR}/${pool}.${i}`;
function free(pool) { for (let i = 0; i < (SIZE[pool] || 2); i++) { const f = file(pool, i); if (run.some(j => j.file === f)) continue; try { const p = parseInt(fs.readFileSync(f, 'utf8')); if (p && alive(p)) continue; if (!p && Date.now() - fs.statSync(f).mtimeMs < 2000) continue; fs.unlinkSync(f); } catch (e) { } return f; } return null; }
const key = j => { const mine = run.filter(o => o.seat === j.seat).length + wait.filter(o => o.seat === j.seat && o.t < j.t).length; return j.t + Math.min(j.est, 600) * 1000 + mine * 45e3; };
function serve() {
  if (Date.now() - up < 900) return; // after a change of guard, those who waited get a moment to come back
  for (const pool of new Set(wait.map(j => j.pool))) for (;;) {
    const q = wait.filter(j => j.pool === pool).sort((a, b) => key(a) - key(b)); if (!q.length) break;
    // one of the two browser slots is kept for jobs that are not known to be slow
    const slow = run.filter(j => j.pool === pool && j.est > 120).length, j = pool === 'gpu' && slow >= 1 ? q.find(o => o.est <= 120) : q[0]; if (!j) break; const f = free(pool); if (!f) break;
    try { fs.writeFileSync(f, String(j.pid), { flag: 'wx' }); } catch (e) { break; } wait.splice(wait.indexOf(j), 1); j.file = f; j.at = Date.now(); waited += j.at - j.t; run.push(j); j.s.write(`go ${pool} ${Math.round((j.at - j.t) / 1000)}\n`);
  }
}
const label = j => String(j.label || '?').replace(/\/tmp\/\S+/g, '').replace(/\S*\//g, '').replace(/\s+/g, ' ').trim().split(' ').slice(0, 3).join(' ');
net.createServer(s => {
  let b = '', j = null; s.setNoDelay(true); s.on('error', () => { }); s.on('data', d => {
    if (j) return; b += d; const n = b.indexOf('\n'); if (n < 0) return; let m; try { m = JSON.parse(b.slice(0, n)); } catch (e) { s.end('?\n'); return; } last = Date.now();
    if (m.show) { const now = Date.now(), l = (o, k) => `${k} ${o.pool.padEnd(4)} ${String(Math.round((now - (o.at || o.t)) / 1000)).padStart(4)}s  ${o.seat} · ${o.name}${k === 'waits' ? ' (about ' + Math.round(o.est) + 's)' : ''}`; s.end([...run.map(o => l(o, 'runs ')), ...wait.sort((a, b) => key(a) - key(b)).map(o => l(o, 'waits')), `${done} done, mean wait ${done ? Math.round(waited / 1000 / done) : 0}s`].join('\n') + '\n'); return; }
    j = { ...m, s, t: Math.min(Date.now(), +m.t || Date.now()), name: label(m) }; if (j.pool === 'gpu' && LONG.test(j.label)) j.pool = 'long'; if (!SIZE[j.pool]) SIZE[j.pool] = 2; j.est = +m.est || hist[j.name] || (j.pool === 'long' ? 200 : 40); wait.push(j); serve();
  });
  s.on('close', () => { if (!j) return; let i = wait.indexOf(j); if (i >= 0) wait.splice(i, 1); i = run.indexOf(j); if (i >= 0) { run.splice(i, 1); done++; const t = (Date.now() - j.at) / 1000; hist[j.name] = Math.round(hist[j.name] ? hist[j.name] * 0.6 + t * 0.4 : t); try { if (parseInt(fs.readFileSync(j.file, 'utf8')) === j.pid) fs.unlinkSync(j.file); fs.writeFileSync(HIST, JSON.stringify(hist)); } catch (e) { } } last = Date.now(); serve(); });
}).on('error', e => { process.exit(e.code === 'EADDRINUSE' ? 0 : 1); }).listen(PORT, '127.0.0.1');
setInterval(() => { if (wait.length) serve(); }, 250);
// goes away after an hour of quiet, and at once when a newer version has landed: those who wait come back to the new one with the time they first asked
setInterval(() => { let m = born; try { m = fs.statSync(ME).mtimeMs; } catch (e) { } if (m !== born || (!run.length && !wait.length && Date.now() - last > 36e5)) process.exit(0); }, 3000);

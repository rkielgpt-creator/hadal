// node tests/fight_bench.mjs [shoal open kelp parish vents] [--webkit] [--secs 2] [--parts blood,shadows] [--great abbess] [--tier 1] [--px 40000] [--json shots/fb.json] [--full] [--root dir]
// The fight bench for all seats: the same staged fight in every region (open: the Shoal beyond its first level), five foes, one falling and one coming in every
// bout, and in each bout one part of the game left out (src/sys/probe_bench.js has the list and does the work; this file only opens its address and listens).
// What it says, a picture: script ms by part (average, 99th, most), calls, asks, KB sent and touched, passes, MB moved, draws, changes of the page, garbage
// (Chrome) or collections (WebKit: its script engine is the phone's), ways to draw that were first drawn in the fight, and every picture over 25 ms with its cause.
//   far -t 6 "python3 tools/manifest.py; node tests/fight_bench.mjs --json shots/fb.json"                       all five, Chrome, under three minutes
//   far -t 14 "python3 tools/manifest.py; . tools/webkit.sh; node tests/fight_bench.mjs --webkit --json shots/fbw.json"
//   node tests/fight_bench.mjs --compare shots/before.json shots/after.json                                    two runs side by side (here, no browser)
//   node tests/fight_bench.mjs --far --json shots/after.json          the same from here: a machine for each region, side by side (add --webkit for that engine)
//   --long 180   one fight of three minutes with everything on instead of the bouts, a row for every five seconds with what lies about counted: does it grow dearer
//                as the carnage gathers? (add --wait 500; with --far a machine a region as ever)
//   --cast chapel,mourner,mourner,chorister,chorister   five of one's own choosing;  --flare  his lantern flares now and then, and what is oil burns
//   --off many   the whole run with a switch of Perf.off thrown from the start (for those that are read once: many); compare it with a run without
//   --real    at the screen's own pace and with the card: for a machine that has one (adds pictures a second, late turns, script and card on end, the card alone)
//   --mac     on a Mac: sends the link to Safari itself and then to an iPhone in the simulator, waits for each and prints its page (far -m mac -t 30 "python3 tools/manifest.py; node tests/fight_bench.mjs --mac")
//   --serve [port]   opens nothing: prints the addresses, and whatever browser is sent there posts its page back (Safari on a Mac, a simulator, a phone on this machine)
// The page works from a link alone: …/index.html?bench=fight&region=kelp&seed=351&report=http://127.0.0.1:PORT/report/x  (the head of probe_bench.js has every word).
import { createRequire } from 'node:module';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const A = process.argv.slice(2),
  flag = k => A.includes('--' + k),
  opt = (k, d) => (A.includes('--' + k) ? A[A.indexOf('--' + k) + 1] : d),
  f1 = v => (v === undefined || v === null || isNaN(v) ? '?' : Math.abs(v) < 9.95 ? v.toFixed(1) : v.toFixed(0)),
  HEAD = [['js', 'script ms'], ['p99', '99th'], ['most', 'most'], ['calls', 'calls'], ['asks', 'asks'], ['sent', 'KB sent'], ['touched', 'KB touched'], ['passes', 'passes'], ['moved', 'MB moved'], ['points', 'M points'], ['draws', 'draws'], ['dom', 'page'], ['garbage', 'garbage KB'], ['over', 'over 25'], ['fps', 'a second'], ['late', 'late'], ['whole', 'script+card'], ['after', 'held after']],
  mean = (rows, k) => { const v = rows.map(r => r[k]).filter(x => typeof x === 'number'); return v.length ? v.reduce((s, x) => s + x, 0) / v.length : undefined; },
  // script's time as the usual machine would need it (the one that takes 7.5 ms for the little sum; tests/budget.mjs holds its limits the same way)
  usual = (d, x) => (d.pace && typeof x === 'number' ? (x * 7.5) / Math.max(5.25, d.pace) : x),
  everything = d => Object.fromEntries(HEAD.map(([k]) => [k, /^(js|p99|most)$/.test(k) ? usual(d, mean(d.rows.filter(r => r.key === 'all'), k)) : mean(d.rows.filter(r => r.key === 'all'), k)]));

// the short of a run; the whole page is in shots/fight_bench/<id>.txt
function short(id, d, took = '') {
  const e = everything(d), parts = d.rows.filter(r => r.key !== 'all'), b = k => mean(d.rows.filter(r => r.key === 'all'), k), key = e.whole !== undefined ? 'whole' : 'js';
  console.log(`\n${id} (${[took, d.halt, d.pace ? 'script as on the usual machine, this one took ' + (d.pace / 7.5).toFixed(2) + ' times as long' : ''].filter(Boolean).join(', ')}): ` + HEAD.filter(([k]) => e[k] !== undefined).map(([k, t]) => `${t} ${f1(e[k])}`).join(' | '));
  console.log(' by part: ' + d.parts.slice(0, 14).map(p => `${p[0]} ${usual(d, p[1]).toFixed(2)}/${f1(usual(d, p[3]))}`).join(' · '));
  console.log(' left out (' + (key === 'whole' ? 'script+card' : 'script') + ' ms, calls, KB sent, MB moved): ' + parts.map(r => [r, key === 'js' ? usual(d, r[key] - b(key)) : r[key] - b(key)]).sort((x, y) => x[1] - y[1]).map(([r, v]) => `${r.key} ${v > 0 ? '+' : ''}${f1(v)}, ${f1(r.calls - b('calls'))}, ${f1(r.sent - b('sent'))}, ${f1(r.moved - b('moved'))}`).join(' · '));
  console.log(` first draws in the fight ${d.firsts.length}${d.firsts.length ? ': ' + [...new Set(d.firsts.map(x => x[0]))].join(' ') : ''}; asks ${Object.entries(d.asks || {}).map(([k, n]) => k + ' ' + n).join(', ') || 'none'}; over 25 ms ${d.slowN}${d.slow.length ? ': ' + d.slow.slice(0, 4).map(s => `${Math.round(s[0])} ${s[2]}`).join(' | ') : ''}`);
  if (d.swept) { const S = Object.entries(d.swept).filter(([k]) => k !== 'before'); console.log(` collections ${S.reduce((s, [, v]) => s + v.n, 0)} (${S.reduce((s, [, v]) => s + v.ms, 0).toFixed(0)} ms, longest ${Math.max(0, ...S.map(([, v]) => v.longest)).toFixed(1)})`); }
}
if (flag('show')) { const j = JSON.parse(fs.readFileSync(opt('show', ''), 'utf8')); for (const id in j.runs) short(id, j.runs[id]); process.exit(0); }

// ───── the rows of docs/PERF_BOARD.md: --board before.json after.json [more.json …], lowest to highest of the regions
if (flag('board')) {
  const files = A.slice(A.indexOf('--board') + 1).filter(a => !a.startsWith('--')), J = files.map(f => JSON.parse(fs.readFileSync(f, 'utf8')));
  const span = (j, get, d = 0) => { const v = Object.values(j.runs).map(get).filter(x => typeof x === 'number' && !isNaN(x)); if (!v.length) return ''; const a = Math.min(...v), b = Math.max(...v), f = x => x.toFixed(d); return f(a) === f(b) ? f(a) : `${f(a)} to ${f(b)}`; };
  const fight = d => Object.entries(d.swept || {}).filter(([k]) => k !== 'before').map(([, v]) => v);
  const rows = [
    ['GL calls', r => everything(r).calls], ['asks that wait', r => everything(r).asks, 1], ['KB sent', r => everything(r).sent], ['KB of buffers touched', r => everything(r).touched], ['passes', r => everything(r).passes, 1],
    ['MB moved for targets', r => everything(r).moved], ['draws', r => everything(r).draws], ['changes of the page', r => everything(r).dom, 1], ['script ms (without the longest twentieth)', r => everything(r).js, 1],
    ['script ms, 99th', r => everything(r).p99, 1], ['script ms, most', r => everything(r).most], ['garbage KB', r => everything(r).garbage], ['collections in the fight', r => (r.swept ? fight(r).reduce((s, v) => s + v.n, 0) : undefined)],
    ['longest collection ms', r => (r.swept ? Math.max(0, ...fight(r).map(v => v.longest)) : undefined)], ['pictures over 25 ms, whole run', r => r.slowN], ['first draws in the fight', r => r.firsts.length],
  ];
  console.log(`| a fight, everything on, a picture | ${files.map((f, i) => path.basename(f, '.json').replace(/_/g, ' ')).join(' | ')} |\n|---|${files.map(() => '---').join('|')}|`);
  for (const [name, get, d] of rows) { const c = J.map(j => span(j, get, d)); if (c.some(Boolean)) console.log(`| ${name} | ${c.join(' | ')} |`); }
  const parts = j => { const m = new Map(); for (const r of Object.values(j.runs)) for (const p of r.parts) m.set(p[0], (m.get(p[0]) || 0) + usual(r, p[1]) / Object.keys(j.runs).length); return [...m].sort((a, b) => b[1] - a[1]); };
  for (const [i, j] of J.entries()) console.log(`\n${path.basename(files[i], '.json')}, script by part (mean of the regions): ` + parts(j).slice(0, 16).map(p => `${p[0]} ${p[1].toFixed(2)}`).join(' · '));
  // what leaving a part out takes away, against everything on as that stood before and after it; mean of the regions, of the last file
  const j = J[J.length - 1], K = ['calls', 'sent', 'touched', 'passes', 'moved', 'draws'], acc = new Map();
  for (const d of Object.values(j.runs)) {
    const all = d.rows.filter(r => r.key === 'all'), at = r => d.rows.indexOf(r);
    const base = (r, k) => { let a = null, b = null; for (const q of all) at(q) < at(r) ? (a = q) : b || (b = q); return !a || !b ? (a || b)[k] : a[k] + ((b[k] - a[k]) * (at(r) - at(a))) / (at(b) - at(a)); };
    for (const r of d.rows.filter(r => r.key !== 'all')) { const e = acc.get(r.key) || acc.set(r.key, { n: 0 }).get(r.key); e.n++; for (const k of K) e[k] = (e[k] || 0) + r[k] - base(r, k); }
  }
  console.log(`\n| ${path.basename(files[files.length - 1], '.json').replace(/_/g, ' ')}: left out | calls | KB sent | KB touched | passes | MB moved | draws |\n|---|---|---|---|---|---|---|`);
  for (const [k, e] of acc) console.log(`| ${k} | ${K.map(q => (e[q] / e.n).toFixed(q === 'passes' || q === 'moved' ? 1 : 0)).join(' | ')} |`);
  process.exit(0);
}

// ───── two runs side by side
if (flag('compare')) {
  const i = A.indexOf('--compare'), [a, b] = [A[i + 1], A[i + 2]].map(f => JSON.parse(fs.readFileSync(f, 'utf8')));
  let worse = 0;
  for (const name of Object.keys(b.runs)) {
    const x = a.runs[name], y = b.runs[name];
    if (!x || !y || !x.rows || !y.rows) { console.log(`${name}: only in one of them`); continue; }
    const p = everything(x), q = everything(y), noise = k => { const v = x.rows.filter(r => r.key === 'all').map(r => r[k]).filter(v => typeof v === 'number'); return v.length > 1 ? Math.max(...v) - Math.min(...v) : 0; };
    console.log(`\n${name}  (everything on, a picture: before → after; * beyond what the first run differed from itself)`);
    console.log(' ' + HEAD.filter(([k]) => p[k] !== undefined && q[k] !== undefined).map(([k, t]) => { const d = q[k] - p[k], far = Math.abs(d) > Math.max(noise(k), Math.abs(p[k]) * 0.03, 0.05); if (far && d > 0 && k !== 'fps') worse++; return `${t} ${f1(p[k])} → ${f1(q[k])}${far ? '*' : ''}`; }).join(' | '));
    const P = new Map(x.parts.map(e => [e[0], e])), L = y.parts.map(e => [e[0], usual(x, (P.get(e[0]) || [0, 0])[1]), usual(y, e[1])]).filter(e => Math.abs(e[2] - e[1]) >= 0.05).sort((u, v) => Math.abs(v[2] - v[1]) - Math.abs(u[2] - u[1])).slice(0, 10);
    if (L.length) console.log(' script by part: ' + L.map(e => `${e[0]} ${e[1].toFixed(2)} → ${e[2].toFixed(2)}`).join(' · '));
    console.log(` first draws in the fight ${x.firsts.length} → ${y.firsts.length}; pictures over 25 ms ${x.slowN} → ${y.slowN}`);
  }
  process.exit(0);
}

// ───── a machine for each region, side by side: all five in the time of one
if (flag('far')) {
  const { spawn } = await import('node:child_process'), i = A.indexOf('--far'), rest = A.filter((a, j) => j !== i && !(a === '--json' || A[j - 1] === '--json') && !/^(shoal|open|kelp|parish|vents)$/.test(a)),
    list = A.filter(a => /^(shoal|open|kelp|parish|vents)$/.test(a)), out = opt('json', 'shots/fight_bench.json'), tag = path.basename(out, '.json'), wkit = flag('webkit');
  if (!list.length) list.push('shoal', 'open', 'kelp', 'parish', 'vents');
  const codes = await Promise.all(list.map(r => new Promise(done => {
    const c = spawn('far', ['-q', '-t', wkit ? '16' : '8', `python3 tools/manifest.py; ${wkit ? '. tools/webkit.sh; ' : ''}node tests/fight_bench.mjs ${r} ${rest.join(' ')} --json shots/${tag}.${r}.json`], { stdio: ['ignore', 'pipe', 'pipe'] });
    let t = '';
    c.stdout.on('data', d => (t += d));
    c.stderr.on('data', d => (t += d));
    c.on('close', code => { if (code) console.log(`${r}: ${t.split('\n').filter(l => l.trim()).slice(-6).join(' / ').slice(0, 600)}`); done(code); });
  })));
  const all = { when: new Date().toISOString(), browser: wkit ? 'webkit' : 'chrome', runs: {} };
  for (const r of list) try { Object.assign(all.runs, JSON.parse(fs.readFileSync(`shots/${tag}.${r}.json`, 'utf8')).runs); fs.unlinkSync(`shots/${tag}.${r}.json`); } catch {}
  fs.writeFileSync(out, JSON.stringify(all));
  for (const id in all.runs) short(id, all.runs[id]);
  console.log(`\n${Object.keys(all.runs).length} of ${list.length} in ${out}; the pages in shots/fight_bench/`);
  process.exit(codes.some(c => c) ? 1 : 0);
}

const wk = flag('webkit'), real = flag('real'), full = flag('full');
const base = path.resolve(opt('root', path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')));
const scenes = A.filter((a, i) => !a.startsWith('--') && /^(shoal|open|kelp|parish|vents)$/.test(a) && !/^--(secs|parts|tier|px|json|root|serve|page|great|off|long|wait|many|seed|cast)$/.test(A[i - 1] || ''));
if (!scenes.length) scenes.push('shoal', 'open', 'kelp', 'parish', 'vents');
const types = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.wasm': 'application/wasm', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg' };
// the folder, and a place for the pages of results to be posted to
const waiting = new Map(), got = new Map(), last = new Map();
const server = http.createServer((q, r) => {
  const u = new URL(q.url, 'http://x');
  if (u.pathname.startsWith('/report/')) {
    r.setHeader('Access-Control-Allow-Origin', '*');
    if (q.method !== 'POST') return void r.writeHead(204).end();
    let body = '';
    q.on('data', c => (body += c));
    q.on('end', () => {
      const id = decodeURIComponent(u.pathname.slice(8));
      let j = null;
      try { j = JSON.parse(body); } catch { j = { text: body, data: null }; }
      if (j && j.progress) { last.set(id, [j.progress, Date.now()]); return void r.writeHead(204).end(); } // a word on the way
      got.set(id, j);
      if (waiting.has(id)) waiting.get(id)(j);
      else if (flag('serve')) { console.log(`\n───── ${id}\n${j.text}`); keep(id, j); }
      r.writeHead(204).end();
    });
    return;
  }
  const f = path.resolve(base, '.' + decodeURIComponent(u.pathname));
  if (!f.startsWith(base + path.sep) || !fs.statSync(f, { throwIfNoEntry: false })?.isFile()) return void r.writeHead(404).end();
  r.setHeader('Content-Type', types[path.extname(f)] || 'application/octet-stream');
  fs.createReadStream(f).pipe(r);
});
const port = +opt('serve', 0) || 0;
await new Promise(r => server.listen(flag('serve') && port ? port : 0, '127.0.0.1', r));
const home = 'http://127.0.0.1:' + server.address().port;
const address = (region, id, more = '') => `${home}/${opt('page', 'dev.html')}?bench=fight&region=${region}&seed=${opt('seed', 351)}&secs=${opt('secs', real ? 2 : wk ? 3 : 6)}${opt('parts', '') ? '&parts=' + opt('parts', '') : ''}${opt('great', '') ? '&great=' + opt('great', '') : ''}${opt('off', '') ? '&off=' + opt('off', '') : ''}${opt('long', '') ? '&long=' + opt('long', '') : ''}${opt('cast', '') ? '&cast=' + opt('cast', '') : ''}${flag('flare') ? '&flare=1' : ''}${more}&report=${encodeURIComponent(`${home}/report/${id}`)}`;
const out = opt('json', ''), all = { when: new Date().toISOString(), browser: wk ? 'webkit' : 'chrome', runs: {} };
if (out && fs.existsSync(out) && flag('add')) Object.assign(all.runs, JSON.parse(fs.readFileSync(out, 'utf8')).runs);
function keep(id, j) {
  fs.mkdirSync(path.join(base, 'shots/fight_bench'), { recursive: true });
  fs.writeFileSync(path.join(base, 'shots/fight_bench', id + '.txt'), j.text + '\n');
  if (j.data) all.runs[id] = j.data;
  if (out) fs.writeFileSync(out, JSON.stringify(all));
}
// ───── on a Mac (far -m mac -t 60 "python3 tools/manifest.py; node tests/fight_bench.mjs --mac"): Safari itself, then an iPhone in the simulator; each is sent the
// link of every region in turn and waited for. The page says a word at every step, so a silence is known for what it is
if (flag('mac')) {
  const { execSync, spawn } = await import('node:child_process');
  const sh = (c, t = 120) => { try { return execSync(c, { timeout: t * 1000, stdio: ['ignore', 'pipe', 'pipe'] }).toString().trim(); } catch (e) { return `FAILED ${c.slice(0, 90)}: ${String(e.stderr || e.message).trim().slice(0, 300)}`; } };
  const sleep = ms => new Promise(r => setTimeout(r, ms)), cap = +opt('wait', 330);
  fs.mkdirSync(path.join(base, 'shots/fight_bench'), { recursive: true });
  console.log(sh('sw_vers | tr "\\n" " "; sysctl -n machdep.cpu.brand_string; system_profiler SPDisplaysDataType 2>/dev/null | grep -E "Chipset|Metal|Vendor|Resolution" | tr "\\n" " "', 60));
  // sent the link, a browser gets a quarter of a minute to say its first word and then may never be silent for two minutes and a half
  const one = async (id, region, send, shot) => {
    const t0 = Date.now(), p = new Promise(r => waiting.set(id, r));
    let j = null;
    p.then(x => (j = x));
    const o = await send(address(region, id, '&tier=1'));
    if (o) console.log(String(o).slice(0, 300));
    while (!j) {
      await sleep(1000);
      const w = last.get(id), dt = (Date.now() - t0) / 1000;
      if ((!w && dt > 75) || (w && Date.now() - w[1] > 150000) || dt > cap) break;
    }
    const took = `${((Date.now() - t0) / 1000).toFixed(0)} s`;
    if (!j) { console.log(`${id}: NO REPORT after ${took}; the last word from the page: ${last.get(id) ? last.get(id)[0] : 'none at all'}`, shot()); return last.has(id) ? 'silent' : 'deaf'; }
    keep(id, j);
    console.log(`\n───── ${id} (${took})\n${j.text}`);
    return 'ok';
  };
  if (!flag('nosafari')) {
    // Safari is handed the link as anybody would hand it; if it does not even read the page, through its driver
    let sid = '';
    const drive = async u => {
      if (!sid) {
        console.log(sh('sudo safaridriver --enable', 40));
        spawn('safaridriver', ['-p', '4723'], { stdio: 'ignore', detached: true }).unref();
        await sleep(3000);
        const r = await fetch('http://127.0.0.1:4723/session', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ capabilities: { alwaysMatch: { browserName: 'safari' } } }) }).then(r => r.json()).catch(e => ({ value: { message: e.message } }));
        sid = (r.value && r.value.sessionId) || '';
        if (!sid) return 'no session with the driver: ' + JSON.stringify(r).slice(0, 200);
      }
      return fetch(`http://127.0.0.1:4723/session/${sid}/url`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ url: u }) }).then(() => '', e => 'driver: ' + e.message);
    };
    const shot = () => sh(`screencapture -x /tmp/safari.png && sips -Z 900 /tmp/safari.png --out '${base}/shots/fight_bench/safari.png' > /dev/null`);
    let by = u => sh(`open -a Safari '${u}'`), n = 0;
    for (const region of scenes) {
      let r = await one(`${region}-safari`, region, by, shot);
      if (r === 'deaf' && !n && !sid) { console.log('Safari did not read the page when handed the link: through its driver'); by = drive; r = await one(`${region}-safari`, region, by, shot); }
      if (r !== 'ok' && !n) { console.log('no Safari here'); break; }
      n += r === 'ok';
    }
    console.log(shot());
    if (sid) await fetch(`http://127.0.0.1:4723/session/${sid}`, { method: 'DELETE' }).catch(() => 0);
    sh('pkill -x Safari; pkill -x safaridriver');
  }
  // Chrome on the same machine and card (--macchrome): what Safari's numbers are to be held against
  if (flag('macchrome')) {
    const shot = () => sh(`screencapture -x /tmp/chrome.png && sips -Z 900 /tmp/chrome.png --out '${base}/shots/fight_bench/macchrome.png' > /dev/null`);
    let n = 0;
    for (const region of scenes) {
      const r = await one(`${region}-macchrome`, region, u => sh(`open -na 'Google Chrome' --args --user-data-dir=/tmp/chrome-bench --no-first-run --no-default-browser-check --disable-search-engine-choice-screen --autoplay-policy=no-user-gesture-required '${u}'`), shot);
      if (r !== 'ok' && !n) break;
      n += r === 'ok';
    }
    console.log(shot());
    sh("pkill -f 'Google Chrome'");
  }
  if (!flag('nosim')) {
    let D = {};
    try { D = JSON.parse(sh('xcrun simctl list devices available -j', 120)).devices; } catch (e) { console.log('no simulator to be had: ' + e.message.slice(0, 200)); }
    const R = Object.keys(D).filter(k => /iOS/.test(k) && D[k].some(d => /^iPhone/.test(d.name))).sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
    console.log('simulators: ' + R.map(k => k.split('.').pop()).join(' '));
    // the iPhone of the oldest system first (all regions), then the newest (one region)
    for (const [i, rt] of [R[0], R.length > 1 ? R[R.length - 1] : null].filter(Boolean).entries()) {
      const d = D[rt].find(d => d.name === 'iPhone 16') || D[rt].filter(d => /^iPhone/.test(d.name)).pop(), tag = rt.split('.').pop().replace(/^iOS-/, 'ios').replace(/-/g, '.');
      console.log(`simulator: ${d.name}, ${tag}`, sh(`xcrun simctl boot ${d.udid}`, 300), sh(`xcrun simctl bootstatus ${d.udid} -b > /dev/null 2>&1; echo up`, 480));
      const shot = () => sh(`xcrun simctl io ${d.udid} screenshot /tmp/sim.png > /dev/null 2>&1 && sips -Z 900 /tmp/sim.png --out '${base}/shots/fight_bench/simulator-${tag}.png' > /dev/null`);
      let n = 0;
      for (const region of i ? scenes.slice(0, 1) : scenes) {
        const r = await one(`${region}-simulator-${tag}`, region, u => sh(`xcrun simctl openurl ${d.udid} '${u}'`, 60), shot);
        if (r !== 'ok' && !n) break;
        n += r === 'ok';
      }
      console.log(shot());
      sh(`xcrun simctl shutdown ${d.udid}`, 90);
    }
  }
  server.close();
  process.exit(0);
}
if (flag('serve')) {
  console.log('open one of these in the browser to be measured (it runs by itself and posts its page here):');
  for (const s of scenes) console.log(' ' + address(s, s + '-here'));
  console.log('add &step=1&dumb=1 where there is no card worth the name');
  await new Promise(() => {});
}

const { chromium, webkit } = createRequire(wk ? '/tmp/wk/x.js' : import.meta.url)('playwright');
const browser = wk ? await webkit.launch() : await chromium.launch({ executablePath: process.env.CHROME, args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--enable-precise-memory-info', '--js-flags=--expose-gc', '--autoplay-policy=no-user-gesture-required'] });
let bad = 0;
async function play(region) {
  const id = `${region}${opt('great', '') ? '+' + opt('great', '') : ''}${opt('long', '') ? '-long' : ''}${flag('flare') ? '-flare' : ''}-${wk ? 'webkit' : 'chrome'}`, t0 = Date.now();
  const page = await browser.newPage({ viewport: { width: 852, height: 393 }, hasTouch: !wk, isMobile: !wk, deviceScaleFactor: 3 });
  const errs = [];
  page.on('pageerror', e => errs.push('page error: ' + e.message.slice(0, 300)));
  // whatever the card refuses fails the run (a draw that is refused is a hole in the picture), but for one thing that only this way of running brings about
  const refused = [];
  page.on('console', m => {
    const t = m.text();
    if (/WebGL|GL_INVALID|GL ERROR|INVALID_(ENUM|VALUE|OPERATION|FRAMEBUFFER)/.test(t)) { if (!/useProgram: attempt to use a deleted object/.test(t)) refused.push(t.slice(0, 240)); } // (that one: a program made for one picture and deleted is still on the list of the warming; told Frost)
    else if (m.type() === 'error' && !/404|Failed to load resource/.test(t)) errs.push(t.slice(0, 300));
  });
  // WebKit says when it collects, and for how long: laid to the bout that was running
  const swept = {};
  let word = 'before';
  if (wk) {
    try {
      const im = page._connection.toImpl(page), ses = (im.delegate || im._delegate)._session;
      ses.on('Heap.garbageCollected', e => { const c = e.collection, s = (swept[word] ||= { n: 0, full: 0, ms: 0, longest: 0 }), ms = (c.endTime - c.startTime) * 1000; s.n++; s.ms += ms; s.longest = Math.max(s.longest, ms); if (c.type === 'full') s.full++; });
      await ses.send('Heap.enable').catch(() => 0);
    } catch (e) { errs.push('(no word from the collector: ' + e.message + ')'); }
  }
  const done = new Promise(r => waiting.set(id, r));
  // (an iPhone's size and its level, as tests/budget.mjs counts; with a card that is a program the picture may be small, for nothing of it is counted)
  await page.goto(address(region, id, (real ? '' : '&step=1&dumb=1') + `&tier=${opt('tier', 1)}` + (opt('px', '') ? '&px=' + opt('px', '') : '')));
  const watch = setInterval(async () => { try { word = await page.evaluate(() => (typeof Probe !== 'undefined' && Probe.fighting ? Probe.word : 'before')); } catch {} }, 150);
  const j = await Promise.race([done, new Promise(r => setTimeout(() => r(null), +opt('wait', opt('long', '') ? 600 : 240) * 1000))]);
  clearInterval(watch);
  if (!j) {
    bad++;
    const where = await page.evaluate(() => (typeof Probe !== 'undefined' ? `${Probe.word} (${Probe.done})` : 'no Probe') + ' | ' + (document.querySelector('#load p') || {}).textContent).catch(e => e.message);
    console.log(`\n${id}: NO REPORT after ${((Date.now() - t0) / 1000).toFixed(0)} s; it was at: ${where}\n${errs.slice(0, 6).join('\n')}`);
    await page.close();
    return;
  }
  if (wk && j.data) j.data.swept = swept;
  if (wk && Object.keys(swept).length) {
    const S = Object.entries(swept).filter(([k]) => k !== 'before'), n = S.reduce((s, [, v]) => s + v.n, 0), ms = S.reduce((s, [, v]) => s + v.ms, 0), on = swept['Everything on'];
    j.text += `\n\nCOLLECTIONS (WebKit, in the fight): ${n}, ${S.reduce((s, [, v]) => s + v.full, 0)} of them of everything, ${ms.toFixed(0)} ms in all, the longest ${Math.max(0, ...S.map(([, v]) => v.longest)).toFixed(1)} ms` + (on ? `; with everything on ${on.n} in ${on.ms.toFixed(0)} ms` : '') + '\n ' + S.map(([k, v]) => `${k.toLowerCase()}: ${v.n} (${v.ms.toFixed(0)} ms${v.full ? ', ' + v.full + ' full' : ''})`).join(' · ');
  }
  if (j.data && j.data.gl && j.data.gl.length) refused.push(...j.data.gl.map(x => 'gl.getError ' + x));
  if (refused.length) { bad++; j.text += `\n\nTHE CARD REFUSED (${refused.length}):\n ` + [...new Set(refused)].slice(0, 8).join('\n '); console.log(`${id}: THE CARD REFUSED ${refused.length}: ${[...new Set(refused)].slice(0, 3).join(' | ')}`); }
  if (errs.length) j.text += '\n\nERRORS on the page:\n ' + [...new Set(errs)].slice(0, 8).join('\n ');
  keep(id, j);
  const d = j.data;
  if (!d || d.halt || !(d.rows.length || (d.long && d.long.length))) bad++;
  if (d && d.long && !full) console.log(`\n───── ${id} (${((Date.now() - t0) / 1000).toFixed(0)} s)\n` + j.text.split('\n').slice(3).filter(l => !/^start:|^first use/.test(l)).join('\n'));
  else if (full || !d) console.log(`\n───── ${id} (${((Date.now() - t0) / 1000).toFixed(0)} s)\n${j.text}`);
  else {
    short(id, d, `${((Date.now() - t0) / 1000).toFixed(0)} s`);
    if (errs.length) console.log(' errors: ' + [...new Set(errs)].slice(0, 3).join(' | '));
  }
  await page.close();
}
// three at a time: a machine has four cores
const todo = scenes.slice(), many = +opt('many', 3);
await Promise.all(Array.from({ length: Math.min(many, todo.length) }, async () => { while (todo.length) await play(todo.shift()); }));
await browser.close();
server.close();
process.exit(bad ? 1 : 0);

// the queue for node tools: const free = await slot('gpu')   Pools: gpu (browser pictures), bake (compiles, bakes, audio), long (WebKit, whole play-throughs). See tools/queued.mjs
import net from 'net'; import fs from 'fs'; import os from 'os'; import path from 'path'; import { spawn } from 'child_process'; import { fileURLToPath } from 'url';
const HERE = path.dirname(fileURLToPath(import.meta.url)), MAIN = '/home/claude/game/tools', nap = ms => new Promise(r => setTimeout(r, ms));
export const seat = path.basename(path.resolve(HERE, '..'));
export const wake = file => { const f = fs.existsSync(`${MAIN}/${file}`) ? `${MAIN}/${file}` : `${HERE}/${file}`; const log = fs.openSync(`/tmp/${file}.log`, 'a'); spawn('setsid', ['nohup', 'node', f], { detached: true, stdio: ['ignore', log, log], cwd: '/tmp' }).unref(); };
const once = (pool, o) => new Promise((ok, no) => { const s = net.connect(4791, '127.0.0.1'); let b = ''; s.on('connect', () => s.write(JSON.stringify({ pool, pid: process.pid, seat, label: process.argv.slice(1).join(' ').slice(0, 300), ...o }) + '\n'));
  s.on('data', d => { b += d; if (b.startsWith('go') && b.includes('\n')) { s.unref(); const free = () => { s.destroy(); for (const f of fs.readdirSync('/tmp/slots')) if (/\.\d$/.test(f)) try { if (+fs.readFileSync('/tmp/slots/' + f, 'utf8') === process.pid) fs.unlinkSync('/tmp/slots/' + f); } catch (e) { } }; free.waited = +b.split(' ')[2] || 0; free.pool = b.split(' ')[1]; ok(free); } }); s.on('error', no); s.on('close', () => no(new Error('closed'))); });
export async function slot(pool, o = {}) {
  if (process.env.DIRECTOR) return () => { }; if (typeof o !== 'object') o = {}; o = { t: Date.now(), ...o };
  for (let i = 0; i < 60; i++) { try { const f = await once(pool, o); if (f.pool === 'long') try { os.setPriority(10); } catch (e) { } if (f.waited > 45) console.log(`(waited ${f.waited}s for a turn)`); return f; } catch (e) { if (i % 8 === 0) wake('queued.mjs'); await nap(300 + Math.random() * 300); } }
  return () => { };
}

// Pages go to a remote machine by themselves (tools/far.py), so this one stays free. HERE=1 keeps them here. If the remote service does not answer, the page opens here.
import { spawnSync as spawnFar } from 'child_process'; import { fileURLToPath as urlp } from 'url';
export function away(self) {
  const E = process.env, me = urlp(self), HOME = path.resolve(path.dirname(me), '..'), a = process.argv.slice(2); if (E.FAR || E.HERE || E.DIRECTOR || E.WARM) return;
  const i = a.indexOf('--root'); if (i >= 0 && !path.resolve(a[i + 1]).startsWith(HOME)) return; const names = new Set();
  for (const f of [me, ...a]) try { if (fs.existsSync(f) && fs.statSync(f).size < 1e6) for (const m of fs.readFileSync(f, 'utf8').matchAll(/process\.env\.([A-Z_]{2,16})/g)) names.add(m[1]); } catch (e) { }
  const env = [...names].filter(n => E[n] !== undefined && !/TOKEN|KEY|SECRET|PASS|PROXY|CLAUDE|GITHUB|AUTH|^(FAR|HERE|DIRECTOR|PATH|HOME|USER)$/.test(n)).flatMap(n => ['-e', n + '=' + E[n]]);
  const r = spawnFar('python3', [HOME + '/tools/far.py', ...(E.FAR_MIN ? ['-t', E.FAR_MIN] : []), ...env, 'node', 'tools/' + path.basename(me), ...a], { stdio: 'inherit', cwd: HOME }); if (r.status !== 75) process.exit(r.status === null ? 1 : r.status);
}

// ends at once. A polite close waits for the browser's picture process to finish compiling shaders nobody will use (15 to 30 s).
export function shut(b, srv) { srv && srv.close(); try { spawnFar('pkill', ['-9', '-P', String(process.pid)]); } catch (e) { } process.exit(process.exitCode || 0); }

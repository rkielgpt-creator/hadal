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

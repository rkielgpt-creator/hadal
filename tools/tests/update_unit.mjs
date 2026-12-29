// node tools/tests/update_unit.mjs   Node 20+ and Python 3. No network, browser, or signing.
// Run the real packager, updater, update card, Save, web worker and native JS bridge.
// Stand-ins supply the browser's caches, native filesystem, DOM and button presses.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import { deflateRawSync } from 'node:zlib';

const project = fileURLToPath(new URL('../../', import.meta.url));
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'hadal-updates-'));
const site = tmp + '/site', dist = tmp + '/dist', root = 'https://example.test/hadal/';
const read = f => fs.readFileSync(path.join(project, f), 'utf8');
const run = (...args) => execFileSync('python3', args, { cwd: project, stdio: 'pipe' });
const digest = bytes => createHash('sha256').update(bytes).digest('hex');
const wait = async f => {
  for (let i = 0; i < 300; i++) {
    if (await f()) return;
    await new Promise(r => setTimeout(r, 10));
  }
  assert.fail('timed out: ' + f);
};

function release(n) {
  fs.mkdirSync(dist + '/css', { recursive: true });
  fs.writeFileSync(dist + '/css/game.css', 'body{}');
  fs.writeFileSync(dist + '/index.html', '<html><head><link rel="stylesheet" href="css/game.css"></head><body></body></html>');
  for (const p of ['zone', 'hero', 'map']) fs.writeFileSync(dist + '/' + p + '.json', JSON.stringify({ n, p }));
  // a pack, its picture whole and as a half; only the first picture changes
  fs.mkdirSync(dist + '/data', { recursive: true });
  for (const p of ['a.bin', 'a.map.bin', 'a.map.half.bin', 'b.map.bin', 'b.map.half.bin']) fs.writeFileSync(dist + '/data/' + p, p + (p[0] === 'a' ? n : ''));
  fs.writeFileSync(tmp + '/notes', '## 0.' + n + ' (day ' + n + ')\n- A new place.\n');
  run('tools/pwa.py', site, '--dist', dist, '--changes', tmp + '/notes', '--no-pictures', '--site', root, '--one', tmp + '/absent');
  const info = JSON.parse(fs.readFileSync(site + '/version.json'));
  const dir = site + '/v/' + info.hash;
  const tag = fs.readFileSync(dir + '/index.html', 'utf8').match(/id="hadal-version">([^<]+)/)[1];
  assert.deepEqual(info.memo, [], 'older clients must not expand the prompt');
  assert.deepEqual(info.details, ['A new place.']);
  assert.deepEqual(JSON.parse(tag).memo, info.details, 'keep the full log in the installed game');
  const list = fs.readFileSync(dir + '/files.json');
  assert.equal(info.list, digest(list));
  const { files, rich } = JSON.parse(list);
  assert.deepEqual(Object.keys(rich), ['data/a.map.bin', 'data/b.map.bin'], 'whole pictures belong on their own list');
  assert.ok(files['data/a.map.half.bin'] && !files['data/a.map.bin']);
  return { info, dir, tag, list, files, rich };
}

class Cache extends Map {
  async match(key) { return this.get(key)?.clone(); }
  async put(key, response) { this.set(key, response.clone()); }
  async keys() { return [...super.keys()].map(url => ({ url })); }
}
const caches = new Map();
caches.open = async key => {
  if (!caches.has(key)) caches.set(key, new Cache());
  return caches.get(key);
};
caches.match = async key => {
  for (const box of caches.values()) if (box.has(key)) return box.match(key);
};
const clients = [{ id: 1, url: root }];
let retire, nav;
const worker = {
  location: root + 'sw.js', navigator: {}, clients: { matchAll: async () => clients },
  addEventListener(type, fn) { if (type === 'message') retire = fn; },
};
nav = vm.runInNewContext(read('platform/web/sw.js') + '\npage', {
  self: worker, caches, URL, Response, fetch: async () => { throw Error('offline'); },
});
let cleanup;
const serviceWorker = {
  controller: { postMessage(data) { retire({ source: clients[0], data, waitUntil: p => { cleanup = p; } }); } },
};
const local = new Map();
const localStorage = { getItem: k => local.get(k) ?? null, setItem: (k, v) => local.set(k, String(v)), removeItem: k => local.delete(k) };

const native = new Map(), saves = new Map();
let state = '{}';
function room(hash) {
  if (!native.has(hash)) native.set(hash, new Map());
  return native.get(hash);
}
async function bridge(m) {
  switch (m.op) {
    case 'get': return saves.get(m.key) ?? null;
    case 'set': saves.set(m.key, m.text); return;
    case 'gamestate': return state;
    case 'gamehave': return [...room(m.hash)].filter(([p, b]) => !m.check[p] || digest(b) === m.check[p]).map(([p]) => p);
    case 'gameput': {
      const b = Buffer.from(m.data, 'base64');
      assert.equal(digest(b), m.print);
      room(m.hash).set(m.path, b);
      return;
    }
    case 'gametake': {
      const b = room(m.from).get(m.old);
      if (!b || digest(b) !== m.print) return false;
      room(m.hash).set(m.path, b);
      return true;
    }
    case 'gamekeep': {
      // Match Releases.swift's admission test. A partial directory, including
      // a missing files.json, must never be selected by a native reload.
      const { now } = JSON.parse(m.text), files = room(now.hash);
      const manifest = JSON.parse(files.get('files.json'));
      assert.equal(manifest.hash, now.hash);
      assert.equal(manifest.build, now.build);
      for (const [p, [size, print]] of Object.entries(manifest.files)) {
        assert.equal(files.get(p)?.length, size, p);
        assert.equal(digest(files.get(p)), print, p);
      }
      state = m.text;
    }
  }
}

async function phone(build, app = false, source = 'src') {
  const events = new EventTarget(), doc = new EventTarget(), timers = [], requests = [];
  const base = app ? 'hadal://localhost/' : root + 'v/' + build.info.hash + '/';
  Object.assign(doc, {
    baseURI: base, hidden: false, getElementById: () => ({ textContent: build.tag }),
    querySelector: q => q === 'base' && !app, querySelectorAll: () => [],
  });
  const layer = {
    top: null, queue: [],
    card(face) {
      const el = { querySelector: () => null };
      this.top = { el, face };
      return { el, turn: x => { this.top.face = x; }, close: () => { this.top = null; this.quiet(); } };
    },
    whenQuiet(f) { this.queue.push(f); this.quiet(); },
    quiet() { if (!this.top && env.G.mode === 'title') this.queue.shift()?.(); },
    tap(t) {
      const action = this.top?.face.acts.find(a => a.t === t);
      assert.ok(action, 'missing button ' + t);
      action.f();
    },
  };
  let reloads = 0;
  const env = {
    URL, URLSearchParams, Response, TextEncoder, AbortController, performance, crypto, btoa, Event,
    document: doc, caches, localStorage, Layer: layer, UI: {}, G: { mode: 'title' }, App: { ready: true }, Bus: { on() {}, emit() {} },
    navigator: { serviceWorker, onLine: true }, webkit: { messageHandlers: { hadal: { postMessage: bridge } } },
    setTimeout: (f, ms) => setTimeout(f, ms >= 6000 ? 6000 : 0), clearTimeout, setInterval: f => timers.push(f),
    addEventListener: events.addEventListener.bind(events), removeEventListener: events.removeEventListener.bind(events),
    dispatchEvent: events.dispatchEvent.bind(events),
    location: { reload() { reloads++; } },
    async fetch(url) {
      if (app && url.startsWith(base)) return new Response(room(build.info.hash).get(url.slice(base.length)));
      const saved = await caches.match(url);
      if (saved && !app) return saved;
      const p = url.slice(root.length).split('?')[0];
      requests.push(p);
      if (!env.navigator.onLine) throw Error('offline');
      if (p === 'version.json') return Response.json(env.current.info);
      assert.ok(url.startsWith(root) && p.startsWith('v/'));
      return new Response(p.endsWith(env.breakFile) ? 'damaged' : fs.readFileSync(site + '/' + p));
    },
  };
  env.window = env;
  vm.createContext(env);
  if (app) vm.runInContext(read('platform/shared/host.js'), env);
  const { Save, Update } = vm.runInContext(
    ['core/save.js', 'ui/update.js', 'sys/update.js'].map(p => read(source + '/' + p)).join('\n') + '\n;({Save, Update})', env,
  );
  await Save.ready;
  return { env, Update, Save, doc, layer, requests, timers, reloads: () => reloads, emit: t => events.dispatchEvent(new Event(t)) };
}

async function life(a, b, app) {
  local.clear();
  const m = await phone(a, app);
  const { Update: u, Save: save, env, layer, doc, emit, requests } = m;
  assert.equal(u.kind, app ? 'app' : 'web');
  if (!app) {
    await u.bring(u.me, () => {}, new AbortController().signal);
    await u.use(u.me);
    await u.settled();
    await cleanup;
  }
  save.part('world', { save: () => ({ seed: 943, beacon: 7 }) });
  save.begin(1);
  await save.leave();
  const run = save.slots[1].run;
  env.current = a;
  env.navigator.onLine = false;
  emit('DOMContentLoaded');
  await wait(() => requests.includes('version.json'));
  env.current = b;
  requests.length = 0;
  env.navigator.onLine = true;
  if (app) env.HOST._wake();
  else emit('online');
  await wait(() => u.state === 'asking');
  assert.ok(requests.every(p => p === 'version.json' || p.endsWith('/files.json')), 'asked before download');
  layer.tap('Not now');
  doc.dispatchEvent(new Event('visibilitychange'));
  assert.equal(u.state, 'quiet');
  env.G.mode = 'play';
  await Promise.all([u.check(), u.check()]);
  assert.equal(layer.queue.length, 1);
  assert.equal(layer.top, null);
  env.G.mode = 'title';
  layer.quiet();
  env.breakFile = 'map.json';
  layer.tap('Install now');
  await wait(() => u.state === 'stuck');
  assert.equal((await u.store.state()).now?.hash, app ? undefined : a.info.hash);
  const got = await u.store.have(b.info.hash);
  assert.ok(got.includes('zone.json') && !got.includes('files.json'));
  if (app) room(b.info.hash).set('hero.json', Buffer.from('damaged'));
  else await u.store.put(b.info.hash, 'hero.json', Buffer.from('damaged'));
  await u.settled();
  await cleanup;
  assert.ok((await u.store.have(b.info.hash)).includes('zone.json'));
  const resumed = await phone(a, app);
  resumed.env.current = b;
  // Pause before inspecting the partial download. The player should see
  // progress immediately instead of a second request for permission.
  const have = resumed.Update.store.have;
  let resume;
  const gate = new Promise(resolve => { resume = resolve; });
  resumed.Update.store.have = async (hash, files) => {
    if (files) await gate;
    return have(hash, files);
  };
  resumed.emit('DOMContentLoaded');
  await wait(() => resumed.Update.state === 'coming');
  assert.equal(resumed.layer.top.face.title, 'Installing');
  resumed.layer.tap('Play meanwhile');
  resumed.env.G.mode = 'play';
  resume();
  await wait(() => resumed.Update.state === 'ready');
  const paths = resumed.requests.map(p => path.basename(p));
  assert.ok(paths.includes('hero.json') && paths.includes('map.json') && !paths.includes('zone.json'), paths.join(', '));
  assert.equal(resumed.reloads(), 0);
  assert.equal(resumed.layer.top, null);
  resumed.env.G.mode = 'title';
  resumed.layer.quiet();
  resumed.layer.tap('Start it now');
  await wait(() => resumed.reloads() === 1);
  await u.use(u.me);
  assert.equal((await u.store.state()).now.hash, b.info.hash);
  assert.equal(save.unseal(JSON.parse(local.get('hadal.before')).texts[1]).body.run, run);
  if (!app) {
    for (let i = 0; i < 3; i++) assert.ok((await (await nav(root)).text()).includes(b.tag));
    assert.ok((await (await nav(root)).text()).includes(a.tag));
    assert.equal((await u.store.state()).bad, b.info.hash);
    await u.use(b.info);
    clients.push({ id: 2, url: root });
  } else local.clear(); // reload from the native saves alone
  const fresh = await phone(b, app);
  await fresh.Update.settled();
  await cleanup;
  assert.equal(fresh.Save.slots[1].run, run);
  assert.equal(fresh.Save.slots[1].parts.world[1].seed, 943);
  if (!app) {
    assert.ok(caches.has('hadal-' + a.info.hash), 'an older window still needs its files');
    clients.pop();
    await fresh.Update.settled();
    await cleanup;
    assert.ok(!caches.has('hadal-' + a.info.hash));
    fresh.env.navigator.onLine = false;
    assert.ok((await fresh.Update.list(fresh.Update.me))['index.html']);
  }
  console.log((app ? 'Native bridge' : 'Web worker') + ': consent, reconnect, damage, resume, delayed restart, save continuity and release selection passed.');
}

async function retries(a, b, app) {
  local.clear();
  caches.clear();
  native.delete(b.info.hash);
  state = '{}';
  const m = await phone(a, app);
  const { env, Update: u, emit, doc, layer, timers } = m;
  env.current = b;
  const fetch = env.fetch, put = u.store.put;
  let issue = 'lost', attempts = 0;
  env.fetch = async url => {
    if (!url.endsWith('/zone.json')) return fetch(url);
    attempts++;
    if (issue === 'lost') throw Error('Wi-Fi is connected, but the server is unreachable');
    if (issue === 'damaged') return new Response(new Uint8Array(b.files['zone.json'][0]));
    return fetch(url);
  };
  u.store.put = async (...args) => {
    if (issue === 'full' && args[1] === 'zone.json') throw Error('quota exceeded');
    return put(...args);
  };
  emit('DOMContentLoaded');
  await wait(() => u.state === 'asking');
  layer.tap('Install now');
  await wait(() => u.state === 'stuck');
  const wake = () => app ? env.HOST._wake() : doc.dispatchEvent(new Event('visibilitychange'));
  const tick = () => timers.at(-1)();
  doc.hidden = true;
  emit('online');
  assert.equal(u.state, 'stuck', 'resumed in the background');
  doc.hidden = false;
  for (const start of [wake, tick, () => emit('online')]) {
    const count = attempts;
    start();
    assert.equal(u.state, 'coming');
    assert.equal(layer.top.face.title, 'Installing');
    emit('online'); // a redundant signal must not start a second transfer
    await wait(() => u.state === 'stuck');
    assert.equal(attempts - count, 4, 'overlapping transfers');
  }
  for (issue of ['damaged', 'full']) {
    layer.tap('Try again');
    await wait(() => u.state === 'stuck');
    assert.match(layer.top.face.say, issue === 'full' ? /room/ : /damaged/);
    const count = attempts;
    wake();
    tick();
    emit('online');
    assert.equal(u.state, 'stuck', 'retried a non-network failure');
    assert.equal(attempts, count);
  }
  const fresh = await phone(a, app);
  fresh.env.current = b;
  fresh.emit('DOMContentLoaded');
  await wait(() => fresh.Update.state === 'stuck');
  assert.equal(fresh.layer.top.face.title, 'It did not arrive');
  fresh.layer.tap('Try again');
  await wait(() => fresh.reloads() === 1);
  assert.equal((await fresh.Update.store.state()).now.hash, b.info.hash);
  assert.equal(local.get('hadal.retryByHand'), undefined);
  console.log((app ? 'Native' : 'Web') + ': accepted downloads recover on wake, timer and reconnect. Damage and full storage wait for manual retry.');
}

// A browser keeps the pictures of the level it shows, and comes for the others when the level changes. An app keeps both kinds
async function pictures(a, b) {
  const kept = async u => [...(await u.store.have(b.info.hash))].filter(p => p.includes('.map.')).sort(),
    whole = ['data/a.map.bin', 'data/b.map.bin'], halves = ['data/a.map.half.bin', 'data/b.map.half.bin'],
    bring = u => u.bring(b.info, () => {}, new AbortController().signal);
  for (const q of [1, 2]) {
    caches.clear();
    const m = await phone(a);
    m.env.R = { q };
    await m.Update.bring(m.Update.me, () => {}, new AbortController().signal);
    m.requests.length = 0;
    await bring(m.Update);
    assert.deepEqual(await kept(m.Update), q > 1 ? whole : halves);
    assert.ok(!m.requests.some(p => p.includes('/b.map')), 'a picture that did not change travelled again');
    // the player turns the detail up or down and opens the new release
    const next = await phone(b);
    next.env.R = { q: 3 - q };
    const far = (await next.Update.plan(next.Update.me)).far;
    assert.deepEqual(Array.from(far).sort(), q > 1 ? halves : whole);
    await bring(next.Update);
    assert.deepEqual(await kept(next.Update), [...whole, ...halves].sort());
  }
  caches.clear();
  native.delete(b.info.hash);
  await bring((await phone(a, true)).Update);
  assert.deepEqual([...room(b.info.hash).keys()].filter(p => p.includes('.map.')).sort(), [...whole, ...halves].sort());
  native.delete(b.info.hash);
  console.log('Whole pictures travel for Rich and for the app, halves for every other level.');
}

async function docking(a) {
  local.clear();
  // Run the Home Screen script with a controlled dock iframe. The offline
  // installer is independent of the transfer, so hold registration open.
  async function open(jar, prepare = () => {}) {
    const { env, doc, Save } = await phone(a);
    Object.assign(env, {
      Blob, DecompressionStream, TextDecoder, atob, location: { origin: new URL(root).origin },
      Snd: {}, UI: { say() {} },
    });
    Object.assign(env.navigator, {
      userAgent: 'iPhone', standalone: true,
      serviceWorker: { register: () => new Promise(() => {}), ready: Promise.resolve(), controller: {} },
    });
    doc.head = { insertAdjacentHTML() {} };
    doc.createElement = () => ({ contentWindow: {}, remove() {} });
    doc.body = { appendChild(f) {
      if (jar !== null) queueMicrotask(() => env.dispatchEvent(Object.assign(new Event('message'), {
        source: f.contentWindow, origin: env.location.origin, data: { dock: jar },
      })));
    } };
    await prepare(Save);
    vm.runInContext(read('platform/web/shell.js').replace('if (alone) pick()', 'if (alone) window.testDock = pick()'), env);
    await env.testDock;
    return Save;
  }
  const { Save } = await phone(a);
  const seal = run => Save.seal({ run, parts: {}, seq: 2 });
  const pack = texts => {
    const t = deflateRawSync(JSON.stringify(texts)).toString('base64url');
    return 'hadaln=1.' + t.length + '; hadal0=' + t;
  };
  const jar = pack([seal('first'), seal('second')]);
  for (const broken of [null, jar.slice(0, -2), pack([seal('first'), 'torn'])]) {
    const bad = await open(broken);
    assert.equal(local.get('hadal.docked'), undefined);
    assert.ok(!bad.slots.some(Boolean), 'partial import of invalid packet');
  }
  const partial = await open(jar, async s => {
    s.begin(0);
    await s.leave();
    const put = s.put;
    s.put = (i, body) => body.run === 'second' ? Promise.resolve(false) : put(i, body);
  });
  assert.equal(partial.slots[1].run, 'first');
  assert.equal(local.get('hadal.docked'), undefined, 'handoff marked complete after a failed write');
  const done = await open(jar);
  assert.deepEqual(Array.from(done.slots, s => s.run), [partial.slots[0].run, 'first', 'second']);
  assert.equal(local.get('hadal.docked'), '1');
  console.log('Home Screen handoff survives a timeout, damaged packet and interrupted write without replacing or duplicating descents.');
}

try {
  const a = release(1);
  run('platform/game.py', site, '--output', tmp + '/www');
  for (const p of [...Object.keys(a.files), ...Object.keys(a.rich), 'files.json']) room(a.info.hash).set(p, fs.readFileSync(tmp + '/www/' + p));
  const b = release(2);
  // Run the original updater against current packaging for as long as the
  // 0.2 assets are present. That client didn't store the manifest itself.
  const previous = 'v/46dcf82d4c/js';
  if (fs.existsSync(path.join(project, previous, 'sys/update.js'))) {
    const old = await phone(a, false, previous);
    old.env.current = b;
    assert.equal(await old.Update.check(), 'found');
    old.layer.tap('Install now');
    await wait(() => old.reloads() === 1);
    const next = await phone(b);
    assert.equal((await next.Update.store.state()).now.hash, b.info.hash);
    assert.equal((await next.Update.plan(next.Update.me)).needsManifest, true);
    await next.Update.bring(next.Update.me, () => {}, new AbortController().signal);
    assert.equal((await next.Update.plan(next.Update.me)).needsManifest, false);
    assert.ok(next.requests.every(p => p.endsWith('files.json')));
    caches.clear();
    console.log('Original 0.2 web updater installed the new format. Its missing manifest was repaired without re-downloading assets.');
  }
  await pictures(a, b);
  await life(a, b, false);
  await life(a, b, true);
  await retries(a, b, false);
  await retries(a, b, true);
  await docking(a);
  fs.writeFileSync(b.dir + '/hero.json', 'broken');
  assert.throws(() => run('platform/game.py', site, '--output', tmp + '/www'), /file does not match release/);
  assert.equal(digest(fs.readFileSync(tmp + '/www/files.json')), a.info.list);
  console.log('Native packaging rejected a damaged build and kept the working copy.');
} finally {
  fs.rmSync(tmp, { recursive: true, force: true });
}

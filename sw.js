// Serves the release this device has, and only that one, until the player says yes to another. src/sys/update.js fetches releases into
// caches of their own ("hadal-<hash>") and writes which one is "now" into "hadal-state"; this file only reads that.
// It knows no version and no list of files, so it hardly ever changes. Whoever changes it: browsers replace it without asking, while
// people still run older releases, so it must always go on serving what older pages have kept.
const ROOT = new URL('./', self.location).href,
  HOME = new URL(ROOT).pathname,
  STATE = ROOT + 'state.json';
const read = async () => {
  const r = await (await caches.open('hadal-state')).match(STATE);
  return r ? r.json() : null;
};
const keep = async s =>
  (await caches.open('hadal-state')).put(STATE, new Response(JSON.stringify(s), { headers: { 'content-type': 'application/json' } }));

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || !u.href.startsWith(ROOT)) return;
  const path = u.pathname.slice(HOME.length);
  if (e.request.mode === 'navigate') {
    if (path === '' || path === 'index.html') e.respondWith(page(e.request));
    // where Safari lays the descents for the Home Screen app (shell.js). Answered here, so that nothing ever travels
    if (path === 'dock/') e.respondWith(new Response(DOCK, { headers: { 'content-type': 'text/html; charset=utf-8' } }));
  } else if (path.startsWith('v/')) e.respondWith(caches.match(u.href).then(r => r || fetch(e.request)));
  else if (/^icons\/|^manifest/.test(path)) e.respondWith(fetch(e.request).catch(async x => (await caches.match(u.href)) || Promise.reject(x)));
});

async function page(request) {
  const s = await read().catch(() => null);
  if (s && s.now) {
    // a release that has not yet shown that it starts gets three chances, then the one before comes back
    if (!s.sure) {
      s.tries = (s.tries || 0) + 1;
      if (s.tries > 3 && s.before) Object.assign(s, { bad: s.now.hash, now: s.before, before: null, sure: true, tries: 0 });
      await keep(s).catch(() => {});
    }
    const r = await caches.match(ROOT + 'v/' + s.now.hash + '/page.html');
    if (r) return r;
  }
  // nothing kept yet, or the phone has cleared it away: the site itself, which always has the newest
  try {
    return await fetch(request);
  } catch (e) {
    return (
      (await caches.match(ROOT)) || // kept by the very first release, which stored the page under its own address
      new Response(AWAY, { status: 503, headers: { 'content-type': 'text/html; charset=utf-8' } })
    );
  }
}
const DOCK = '<!doctype html><script>parent.postMessage({ dock: document.cookie }, location.origin)</script>';
const AWAY = `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Hadal</title>
<style>body{margin:0;min-height:100vh;display:grid;place-content:center;gap:18px;justify-items:center;text-align:center;padding:24px;box-sizing:border-box;background:radial-gradient(120% 90% at 50% 0,#0b2a30 0,#051317 45%,#020608 100%);color:#ddd6c4;font:19px/1.45 "Iowan Old Style",Palatino,Georgia,serif}p{max-width:24em;margin:0}button{font:inherit;color:#fff3dc;background:#7a3d1050;border:1px solid #f3ad5890;padding:12px 26px;min-height:48px}</style>
<p>The game is not on this device yet, and there is no connection to fetch it.</p><p>Open it once with a connection. After that it plays anywhere.</p><button onclick="location.reload()">Try again</button></html>`;

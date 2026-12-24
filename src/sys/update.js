// ───────────────────────── updates that ask first ─────────────────────────
// On launch, if there is a connection, the game reads one small file (version.json) to see whether a newer release exists. If so, the card
// on the title (src/ui/update.js) says what is new and how big it is. A yes brings the files while the game goes on, checks every one of
// them, and switches only when all are here and true. Until then, and whenever something goes wrong, nothing at all has changed.
// The same code serves every edition; only the cupboard where releases are kept differs:
//   web   the browser's Cache Storage, which platform/web/sw.js serves from
//   app   a folder of the iPhone or desktop app, through HOST.game (platform/shared/host.js)
//   file  none: a single page cannot replace itself, so it hands over the new page with the descents inside
// tools/pwa.py writes the particulars of the release into the page as <script type="application/json" id="hadal-version">. While we
// work on the game there are none, and all of this keeps quiet. docs/RELEASE.md has the whole story.
const Update = (() => {
  const tag = document.getElementById('hadal-version'),
    me = tag ? JSON.parse(tag.textContent) : null,
    kind = !me
      ? 'none'
      : window.HOST && HOST.game
        ? 'app'
        : document.querySelector('script[id^="file:"]')
          ? 'file'
          : window.caches && navigator.serviceWorker && document.querySelector('base')
            ? 'web'
            : 'none',
    root = kind === 'web' ? new URL('../../', document.baseURI).href : me && me.site,
    shell = kind === 'app' ? HOST.shell || 1 : Infinity; // the app around the game has a number of its own; a release may need a newer one

  const U = {
    me,
    kind,
    root,
    version: me ? me.version : '',
    past: me ? [{ version: me.version, date: me.date, memo: me.memo }, ...(me.past || [])] : [],
    next: null, // a newer release, once it has been seen
    state: 'quiet', // quiet · asking · coming · ready · stuck
    got: 0,
    total: 0,
  };
  const wait = ms => new Promise(r => setTimeout(r, ms)),
    mb = n => (n < 95e4 ? Math.max(1, Math.round(n / 1e3)) + ' KB' : (n / 1e6).toFixed(n < 95e5 ? 1 : 0) + ' MB'),
    remember = (k, v) => {
      try {
        v === null ? localStorage.removeItem('hadal.' + k) : localStorage.setItem('hadal.' + k, v);
      } catch (e) {}
    },
    recall = k => {
      try {
        return localStorage.getItem('hadal.' + k);
      } catch (e) {
        return null;
      }
    };

  // ───────── fingerprints
  const hex = u => Array.from(u, b => b.toString(16).padStart(2, '0')).join('');
  async function sha(bytes) {
    if (window.crypto && crypto.subtle)
      try {
        return hex(new Uint8Array(await crypto.subtle.digest('SHA-256', bytes)));
      } catch (e) {}
    return hex(sha256(bytes));
  }
  // the same by hand, for pages that the browser does not trust with its own
  const K = new Uint32Array(64),
    H0 = new Uint32Array(8);
  for (let n = 2, i = 0; i < 64; n++) {
    let prime = true;
    for (let d = 2; d * d <= n; d++) if (n % d === 0) prime = false;
    if (!prime) continue;
    if (i < 8) H0[i] = (Math.sqrt(n) % 1) * 4294967296;
    K[i++] = (Math.cbrt(n) % 1) * 4294967296;
  }
  function shaBlock(H, w, dv, o) {
    const turn = (x, n) => (x >>> n) | (x << (32 - n));
    for (let i = 0; i < 16; i++) w[i] = dv.getUint32(o + i * 4);
    for (let i = 16; i < 64; i++) {
      const a = w[i - 15],
        b = w[i - 2];
      w[i] = w[i - 16] + (turn(a, 7) ^ turn(a, 18) ^ (a >>> 3)) + w[i - 7] + (turn(b, 17) ^ turn(b, 19) ^ (b >>> 10));
    }
    let [a, b, c, d, e, f, g, h] = H;
    for (let i = 0; i < 64; i++) {
      const t = (h + (turn(e, 6) ^ turn(e, 11) ^ turn(e, 25)) + ((e & f) ^ (~e & g)) + K[i] + w[i]) | 0,
        u = ((turn(a, 2) ^ turn(a, 13) ^ turn(a, 22)) + ((a & b) ^ (a & c) ^ (b & c))) | 0;
      h = g;
      g = f;
      f = e;
      e = (d + t) | 0;
      d = c;
      c = b;
      b = a;
      a = (t + u) | 0;
    }
    H[0] += a;
    H[1] += b;
    H[2] += c;
    H[3] += d;
    H[4] += e;
    H[5] += f;
    H[6] += g;
    H[7] += h;
  }
  function sha256(m) {
    const H = H0.slice(),
      w = new Uint32Array(64),
      whole = m.length >> 6,
      end = new Uint8Array((((m.length & 63) + 8) >> 6) * 64 + 64),
      ev = new DataView(end.buffer),
      dv = new DataView(m.buffer, m.byteOffset, m.length),
      out = new Uint8Array(32),
      ov = new DataView(out.buffer);
    for (let i = 0; i < whole; i++) shaBlock(H, w, dv, i * 64);
    end.set(m.subarray(whole * 64));
    end[m.length & 63] = 128;
    ev.setUint32(end.length - 8, Math.floor(m.length / 536870912));
    ev.setUint32(end.length - 4, (m.length << 3) >>> 0);
    for (let o = 0; o < end.length; o += 64) shaBlock(H, w, ev, o);
    H.forEach((x, i) => ov.setUint32(i * 4, x));
    return out;
  }

  // ───────── the cupboard on the web. A release is a cache of its own; "now" is one line of text in another. sw.js reads both
  const TYPES = {
    html: 'text/html; charset=utf-8',
    js: 'text/javascript; charset=utf-8',
    css: 'text/css; charset=utf-8',
    json: 'application/json',
    txt: 'text/plain; charset=utf-8',
    svg: 'image/svg+xml',
    png: 'image/png',
    jpg: 'image/jpeg',
    webp: 'image/webp',
    mp3: 'audio/mpeg',
    wasm: 'application/wasm',
  };
  const web = {
    at: (hash, path) => root + 'v/' + hash + '/' + path,
    box: hash => caches.open('hadal-' + hash),
    async have(hash) {
      const from = web.at(hash, '');
      return (await (await web.box(hash)).keys()).filter(r => r.url.startsWith(from)).map(r => decodeURIComponent(r.url.slice(from.length)));
    },
    async put(hash, path, bytes) {
      const type = TYPES[path.split('.').pop()] || 'application/octet-stream';
      await (await web.box(hash)).put(web.at(hash, path), new Response(bytes, { headers: { 'content-type': type, 'content-length': bytes.length } }));
    },
    // a file that did not change need not travel again
    async take(hash, path, hash0, path0) {
      const r = await (await web.box(hash0)).match(web.at(hash0, path0));
      if (r) await (await web.box(hash)).put(web.at(hash, path), r);
      return !!r;
    },
    async state() {
      const r = await (await caches.open('hadal-state')).match(root + 'state.json');
      return r ? r.json() : {};
    },
    async keep(s) {
      const r = new Response(JSON.stringify(s), { headers: { 'content-type': TYPES.json } });
      await (await caches.open('hadal-state')).put(root + 'state.json', r);
    },
    async only(hash) {
      for (const k of await caches.keys()) if (/^hadal-/.test(k) && k !== 'hadal-state' && k !== 'hadal-' + hash) await caches.delete(k);
    },
  };
  const store = kind === 'web' ? web : kind === 'app' ? HOST.game : null;
  // from the next start on it is release v. The one before stays until the new one has shown that it starts
  async function use(v) {
    const s = await store.state();
    if (s.now && s.now.hash === v.hash) return;
    await store.keep({ now: { hash: v.hash, build: v.build, version: v.version }, before: s.now || null, sure: false, tries: 0, bad: s.bad || null });
  }
  // the release that is running has started: let go of all others
  async function settled() {
    const s = await store.state();
    if (!s.now || s.now.hash !== me.hash) return;
    if (!s.sure) await store.keep({ ...s, sure: true, before: null, tries: 0 });
    await store.only(me.hash);
  }

  // ───────── bringing files
  const trouble = (why, from) => Object.assign(new Error(why), { why, from });
  // one download, given up when the line goes quiet
  async function pull(url, size, tell, stop, fresh) {
    const ac = new AbortController(),
      end = () => ac.abort();
    let t = 0;
    const alive = () => {
      clearTimeout(t);
      t = setTimeout(end, 20000);
    };
    stop.addEventListener('abort', end);
    alive();
    try {
      const r = await fetch(url, { signal: ac.signal, cache: fresh ? 'reload' : 'default' });
      if (!r.ok) throw new Error('answer ' + r.status);
      if (!r.body || !r.body.getReader) {
        const b = new Uint8Array(await r.arrayBuffer());
        if (b.length !== size) throw new Error('cut short');
        return b;
      }
      const out = new Uint8Array(size),
        rd = r.body.getReader();
      let n = 0;
      for (;;) {
        const { done, value } = await rd.read();
        if (done) break;
        alive();
        if (n + value.length > size) throw new Error('not what was promised');
        out.set(value, n);
        n += value.length;
        tell(n / size);
      }
      if (n !== size) throw new Error('cut short');
      return out;
    } finally {
      clearTimeout(t);
      stop.removeEventListener('abort', end);
    }
  }
  // the same until it is here and true, or the connection is plainly gone
  async function sure(url, [size, print], tell, stop) {
    for (let k = 0; ; k++)
      try {
        const b = await pull(url, size, tell, stop, k > 0);
        if ((await sha(b)) !== print) throw Object.assign(new Error('damaged on the way'), { bent: 1 });
        return b;
      } catch (e) {
        tell(0);
        if (stop.aborted) throw trouble('stopped', e);
        if (k >= 3) throw trouble(e.bent ? 'damaged' : 'lost', e);
        const back = new Promise(r => addEventListener('online', r, { once: true }));
        await Promise.race([wait(navigator.onLine === false ? 15000 : [700, 2000, 5000][k]), back]);
      }
  }
  async function small(url, ms) {
    const ac = new AbortController(),
      t = setTimeout(() => ac.abort(), ms);
    try {
      const r = await fetch(url, { signal: ac.signal, cache: 'no-store' });
      if (!r.ok) throw new Error('answer ' + r.status);
      return await r.text();
    } finally {
      clearTimeout(t);
    }
  }
  // the list of a release: { path: [bytes, fingerprint, bytes on the wire] }
  async function list(v) {
    if (v.files) return v.files;
    const t = await small(v === me ? new URL('files.json', document.baseURI).href : root + 'v/' + v.hash + '/files.json', 15000);
    if (v.list && (await sha(new TextEncoder().encode(t))) !== v.list) throw trouble('damaged');
    return (v.files = JSON.parse(t).files);
  }
  // what still has to travel, and what can be taken over from the release that is running
  async function plan(v) {
    const files = await list(v),
      here = new Set(await store.have(v.hash)),
      mine = new Map();
    if (v !== me)
      try {
        const own = await list(me),
          have = new Set(await store.have(me.hash));
        for (const p in own) if (have.has(p)) mine.set(own[p][1], p);
      } catch (e) {} // then everything travels
    const todo = Object.keys(files).filter(p => !here.has(p));
    return { files, mine, over: todo.filter(p => mine.has(files[p][1])), far: todo.filter(p => !mine.has(files[p][1])) };
  }
  const weight = (files, l) => l.reduce((a, p) => a + (files[p][2] || files[p][0]), 0);
  // after this every file of release v lies in the cupboard, each one checked. tell(bytes, of all)
  async function bring(v, tell, stop, hands = 4) {
    const { files, mine, over, far } = await plan(v),
      part = {},
      many = (n, f) => Promise.all(Array.from({ length: n }, f));
    // side by side: every step waits for the busy page, so one after another would take as many frames as there are files
    const queue = over.slice();
    await many(12, async () => {
      for (let p; (p = queue.shift()) !== undefined;)
        if (!(await store.take(v.hash, p, me.hash, mine.get(files[p][1])).catch(() => false))) far.push(p);
    });
    const total = weight(files, far),
      say = () => tell(Math.round(far.reduce((a, p) => a + (part[p] || 0) * (files[p][2] || files[p][0]), 0)), total),
      rest = far.slice();
    say();
    const hand = async () => {
      for (let p; !stop.aborted && (p = rest.shift()) !== undefined;) {
        const near = k => {
            part[p] = k * 0.98;
            say();
          },
          bytes = await sure(root + 'v/' + v.hash + '/' + p, files[p], near, stop);
        try {
          await store.put(v.hash, p, bytes, files[p][1]);
        } catch (e) {
          throw trouble(/quota|space|full/i.test(e.name + e.message) ? 'full' : 'shelf', e);
        }
        part[p] = 1;
        say();
      }
    };
    let bad = null;
    await many(hands, () => hand().catch(e => ((bad = bad || e), (rest.length = 0))));
    if (bad) throw bad.why ? bad : trouble('lost', bad);
    if (stop.aborted) throw trouble('stopped');
    const here = new Set(await store.have(v.hash));
    for (const p in files) if (!here.has(p)) throw trouble('shelf');
  }

  // ───────── the course of things
  const title = () => typeof App !== 'undefined' && App.ready && G.mode === 'title';
  let card = null,
    stop = null, // stops what is coming
    no = false, // "Not now" holds until the next launch
    hidden = 0;
  const to = state => {
    U.state = state;
    Bus.emit('update', U);
  };
  // the card itself adds that nothing was changed and nothing was lost
  const WHY = {
    lost: () => `The connection went away.${U.got > 1e5 ? ` ${mb(U.got)} of ${mb(U.total)} are here and will not travel twice.` : ''}`,
    damaged: () => 'A piece arrived damaged, more than once.',
    full: () => `There is not enough room for it on this device. It needs ${mb(U.total)}.`,
    shelf: () => 'This device would not keep the new files.',
    app: () =>
      'This one also needs a newer app. ' +
      (HOST.kind === 'ios' ? 'It comes through the App Store or TestFlight.' : 'Fetch it where you found this one.'),
  };

  const news = async ms => JSON.parse(await small(root + 'version.json?' + Date.now().toString(36), ms));
  // is this one newer, and what would it take? Answers 'found', 'none' or 'cannot'
  async function weigh(v, byHand) {
    if (U.state !== 'quiet' && U.state !== 'asking') return 'found';
    try {
      const s = store ? await store.state() : {};
      if (!(v.build > me.build) || v.hash === me.hash || (v.hash === s.bad && !byHand)) {
        if (card) card.close();
        card = U.next = null;
        to('quiet');
        return 'none';
      }
      if (!store) v.need = v.whole[2] || v.whole[0];
      else if (v.shell > shell) v.need = v.wire;
      else {
        const p = await plan(v);
        v.need = weight(p.files, p.far);
      }
    } catch (e) {
      console.warn('[update]', e);
      return 'cannot';
    }
    U.next = v;
    if (no && !byHand) return 'found';
    no = false;
    if (card) card.close();
    to('asking');
    card = UI.updateCard({ version: v.version, memo: v.memo, size: v.need, onYes: install, onNo: later });
    // said yes before and was cut off: go on without asking twice
    if (store && recall('agreed') === v.hash) install();
    return 'found';
  }
  // "Check for updates". Answers 'found', 'none', 'offline' or 'cannot'
  async function check() {
    if (kind === 'none') return 'cannot';
    const v = await news(10000).catch(() => null);
    return v ? weigh(v, true) : 'offline';
  }
  function later() {
    no = true;
    if (stop) stop.abort();
    remember('agreed', null);
    to('quiet');
  }
  async function install() {
    const v = U.next;
    if (!v || U.state === 'coming') return;
    const ac = (stop = new AbortController());
    let last = 0;
    const tell = (got, total) => {
      Object.assign(U, { got, total });
      const now = performance.now();
      if (now - last < 100 && got < total) return;
      last = now;
      card.progress(total ? got / total : 1);
    };
    Object.assign(U, { got: 0, total: v.need || 0 });
    to('coming');
    try {
      if (v.shell > shell) throw trouble('app');
      if (!store) {
        const b = await sure(root + 'Hadal.html', v.whole, k => tell(k * v.need, v.need), ac.signal);
        U.page = new Blob([b], { type: 'text/html' });
        to('ready');
        card.close();
        card = null;
        return Layer.whenQuiet(gift);
      }
      remember('agreed', v.hash);
      await bring(v, tell, ac.signal, title() ? 4 : 2);
      await aside(v);
      await use(v);
      remember('agreed', null);
      to('ready');
      if (!title()) return card.ready(go);
      card.done('Every piece arrived whole. Hadal is starting again.');
      await wait(1400);
      await go();
    } catch (e) {
      if (e.why === 'stopped') return;
      console.warn('[update]', e.why || '', e.from || e);
      to('stuck');
      card.fail((WHY[e.why] || WHY.shelf)());
    }
  }
  // a second copy of every descent, taken before anything newer may touch them
  async function aside(v) {
    await Save.ready;
    const texts = Save.slots.map((s, i) => (s ? Save.text(i) : null));
    remember('before', JSON.stringify({ from: me.version, to: v.version, at: Date.now(), texts }));
  }
  // begin again, in the new release
  async function go() {
    if (Save.live >= 0) await Save.leave('update').catch(() => {});
    location.reload();
  }
  // the one-file edition: the new page, with the descents inside, into the person's hands
  function gift() {
    const name = `Hadal ${U.next.version}.html`,
      c = Layer.card({
        title: 'The new page is here',
        say: 'This page cannot replace itself, so the new one is a file.',
        body: '<p class="small">Your descents are already inside it. Open that one from now on.</p>',
        acts: [
          { t: 'Save the file', main: 1, stay: 1, f: () => hand(name).then(kept) },
          { t: 'Not now', f: later },
        ],
        back: () => (c.close(), later()),
      }),
      kept = how => {
        if (how === 'tap') return; // the browser wants one more tap
        later();
        if (how === 'stopped') return c.close();
        c.turn({
          title: 'Yours now',
          say: `It is called “${name}”.`,
          body: `<p class="small">Look for it ${how === 'shared' ? 'where you put it' : 'in your downloads'} and open that one from now on. Your descents are inside it.</p>`,
          acts: [{ t: 'Good', main: 1 }],
        });
      };
  }
  async function hand(name) {
    const t = await U.page.slice(0, 4e6).text(),
      k = t.indexOf('<script type="text/plain" id="' + 'file:'),
      at = new TextEncoder().encode(t.slice(0, k)).length,
      inside = k < 0 ? '' : Carry.tags ? Carry.tags() : Save.best() >= 0 ? Carry.tag(Save.best()) : '';
    return Carry.give(new File([U.page.slice(0, at), inside, U.page.slice(at)], name, { type: 'text/html' }));
  }

  // ───────── on launch
  async function start() {
    // asked early, answered while the game loads, and never waited for
    const seen = news(6000).catch(() => null);
    for (let i = 0; i < 2400 && !(typeof App !== 'undefined' && App.ready); i++) await wait(200);
    if (typeof App === 'undefined' || !App.ready) return;
    if (store)
      try {
        await settled(); // this release starts, so the one before may go
        const s = await store.state();
        if (s.bad && s.bad !== recall('mourned')) {
          Layer.whenQuiet(() =>
            Layer.card({
              title: 'Back on ' + me.version,
              say: 'The last update did not start on this device, so the version before it is back.',
              body: '<p class="small">Everything you have lit is kept.</p>',
              acts: [{ t: 'All right', main: 1, f: () => remember('mourned', s.bad) }],
              back: null,
            }),
          );
        }
      } catch (e) {
        console.warn('[update]', e);
      }
    const v = await seen;
    if (v) await weigh(v, false);
  }
  if (kind !== 'none') {
    addEventListener('DOMContentLoaded', () => setTimeout(start, 300));
    // opened again after a long sleep counts as a launch
    document.addEventListener('visibilitychange', async () => {
      if (document.hidden) return void (hidden = Date.now());
      if (!hidden || Date.now() - hidden < 3 * 3600e3) return;
      no = false;
      const v = await news(6000).catch(() => null);
      if (v) weigh(v, false);
    });
    // cut off in the middle, and the connection is back: go on
    addEventListener('online', () => {
      if (U.state === 'stuck' && recall('agreed')) install();
    });
  }
  return Object.assign(U, { check, use, settled, install, later, go, bring, plan, list, store, sha, sha256, mb, title });
})();

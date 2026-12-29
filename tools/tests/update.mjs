// node tools/tests/update.mjs [--real]   the whole life of an update in Chrome: first visit, a save, a new release that is refused, played
// offline, accepted, cut off half way, resumed, arrived with the save intact; damaged files; a release that does not start; and people who
// still have the very first web app. With --real the game itself is used instead of the stand-in (slow: about ten minutes).
// With --live DIR only the step from the release that is online right now (DIR, a checkout of the published site; it is copied, never changed).
// Add --candidate SITE to serve the exact staged files and test a second launch offline.
import { createRequire } from 'module';
import { execFileSync } from 'child_process';
import http from 'http';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { fileURLToPath } from 'url';
const R = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..'),
  { chromium } = createRequire(import.meta.url)('playwright'),
  live = process.argv.includes('--live') && process.argv[process.argv.indexOf('--live') + 1], // a published site to start from
  candidate = process.argv.includes('--candidate') && process.argv[process.argv.indexOf('--candidate') + 1],
  real = process.argv.includes('--real') || !!live, // the game itself
  T = fs.mkdtempSync(path.join(os.tmpdir(), 'hadal-update-test-')),
  SITE = T + '/site',
  sleep = ms => new Promise(r => setTimeout(r, ms)),
  run = (...a) => execFileSync(a[0], a.slice(1), { cwd: R, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
let bad = 0;
const ok = (what, yes, more = '') => {
  if (!yes) bad++;
  console.log((yes ? '  ok    ' : '  WRONG ') + what + (more !== '' ? '  ' + more : ''));
};

// ───── a web server that can be cut, slowed and made to lie
const types = {
  html: 'text/html; charset=utf-8',
  js: 'text/javascript',
  json: 'application/json',
  css: 'text/css',
  png: 'image/png',
  jpg: 'image/jpeg',
  mp3: 'audio/mpeg',
  webmanifest: 'application/manifest+json',
};
const net = { up: true, left: Infinity, lie: null, log: [] };
const srv = http
  .createServer((q, r) => {
    const u = decodeURIComponent(q.url.split('?')[0]).replace(/^\/hadal\//, '/'),
      f = path.join(SITE, u.endsWith('/') ? u + 'index.html' : u);
    if (!net.up || net.left <= 0) return q.socket.destroy();
    net.log.push(u);
    fs.readFile(f, (e, d) => {
      if (e) {
        r.writeHead(404);
        return r.end();
      }
      if (net.lie && u.endsWith(net.lie)) ((d = Buffer.from(d)), (d[d.length >> 1] ^= 1));
      const head = {
        'content-type': types[f.split('.').pop()] || 'application/octet-stream',
        'content-length': d.length,
        'cache-control': 'max-age=600',
        'access-control-allow-origin': '*',
      };
      if (/^\/v\//.test(u) && net.left < Infinity) {
        net.left -= d.length;
        if (net.left <= 0) {
          r.writeHead(200, head);
          r.write(d.subarray(0, d.length >> 1));
          return setTimeout(() => q.socket.destroy(), 150);
        }
      }
      r.writeHead(200, head);
      r.end(d);
    });
  })
  .listen(0, '127.0.0.1');
await new Promise(resolve => srv.once('listening', resolve));
const URL_ = `http://127.0.0.1:${srv.address().port}/hadal/`;
// ───── releases
const notes = [];
function release(label, version, memo, { broken = false } = {}) {
  let dist = `${T}/dist-${label}`;
  if (real) {
    if (!fs.existsSync(R + '/dist/index.html')) run('python3', 'tools/build.py');
    fs.cpSync(R + '/dist', dist, { recursive: true });
    fs.appendFileSync(dist + '/js/core/math.js', `\nconst LABEL = '${label}';\n`);
  } else run('python3', 'tools/tests/fake_dist.py', dist, label, ...(broken ? ['broken'] : []));
  notes.unshift(`## ${version} (${label} day)\n${memo.map(m => '- ' + m).join('\n')}\n`);
  fs.writeFileSync(T + '/CHANGES.md', '# What is new\n\n' + notes.join('\n'));
  const one = `${T}/one-${label}.html`;
  if (real) fs.copyFileSync(R + '/single/Hadal.html', one);
  else fs.renameSync(dist + '.html', one);
  return run(
    'python3',
    'tools/pwa.py', SITE,
    '--dist', dist, '--one', one, '--changes', T + '/CHANGES.md', '--no-pictures', '--site', URL_,
  ).trim();
}

const b = await chromium.launch({
  executablePath: process.env.CHROME || ['/usr/bin/chromium', '/usr/bin/google-chrome'].find(f => fs.existsSync(f)),
  args: [
    '--no-sandbox',
    '--use-gl=angle',
    '--use-angle=swiftshader',
    '--enable-unsafe-swiftshader',
    '--ignore-gpu-blocklist',
    '--autoplay-policy=no-user-gesture-required',
  ],
});

const person = async (opt = {}) => {
  const cx = await b.newContext({ hasTouch: true, viewport: { width: 844, height: 390 }, ...opt.context });
  if (opt.init) await cx.addInitScript(opt.init);
  const p = await cx.newPage();
  p.on('pageerror', e => opt.quiet || console.log('  [page]', e.message));
  if (process.env.LOUD) p.on('console', m => console.log('  [' + m.type() + ']', m.text().slice(0, 200)));
  // a page that is between two documents may never answer, so nobody waits for ever
  const js = (s, a, ms = 60000) =>
    Promise.race([
      p.evaluate(([s, a]) => (async () => await eval('(async(a)=>{' + s + '})')(a))(), [s, a]),
      sleep(ms).then(() => Promise.reject(new Error('no answer from the page'))),
    ]);
  const until = async (s, ms = real ? 240000 : 20000) => {
    for (const end = Date.now() + ms; Date.now() < end; await sleep(120))
      if (await js('return ' + s, undefined, 8000).catch(() => false)) return true;
    return false;
  };
  // the real game draws with the processor here and starves everything else, so it stands still as soon as the title is up
  const ready = async () => (await until(`typeof App!=='undefined'&&App.ready`)) && (!real || (await js('App.paused=true;return true')));
  return {
    cx,
    p,
    js,
    until,
    open: async () => {
      await p.goto(URL_).catch(e => console.log('  goto', e.message.split('\n')[0]));
      return ready();
    },
    again: async () => {
      await p.reload().catch(e => console.log('  reload', e.message.split('\n')[0]));
      return ready();
    },
    line: () => cx.setOffline(!net.up),
    label: () => js('return typeof LABEL==="undefined" ? Update.version : LABEL+" "+Update.version'),
    state: () => js(`const r=await (await caches.open('hadal-state')).match(Update.root+'state.json');return r?r.json():null`),
    card: () =>
      js(
        `const c=document.querySelector('#layers .veil:not(.out) .card');return c?c.innerText.replace(/\\s+/g,' ')+' | '+c.getAttribute('aria-label'):''`,
      ),
    calm: () => (real ? js('App.paused=true') : null),
    // A DOM click can reach a button below the iPhone home indicator.
    // Use screen coordinates without Playwright's auto-scroll.
    tap: async t => {
      const point = await js(`
        const x=[...document.querySelectorAll('#layers .veil:not(.out) .card button')].find(b=>
          b.querySelector('[aria-label]')?.getAttribute('aria-label')?.includes(a)||b.textContent.includes(a));
        if(!x) return null;
        const r=x.getBoundingClientRect(), px=r.left+r.width/2, py=r.top+r.height/2;
        if(r.top<0 || r.bottom>innerHeight || r.left<0 || r.right>innerWidth ||
           !x.contains(document.elementFromPoint(px,py))) return null;
        return [px,py]`, t);
      if (!point) throw Error('Button not reachable by touch: ' + t);
      await p.touchscreen.tap(...point);
      return true;
    },
    shot: n => process.env.SHOTS && p.screenshot({ path: `${process.env.SHOTS}/upd_${n}.jpg`, type: 'jpeg', quality: 88 }),
    save: () =>
      real
        ? js(
            `UI.start(true);for(let i=0;i<40&&G.mode!=='play';i++)await new Promise(r=>setTimeout(r,100));G.deaths=7;const ok=await Save.now('test');return ok`,
          )
        : js(`Save.begin(0);window.LIT=7;const ok=await Save.now('test');await Save.leave();return ok`),
    kept: () =>
      js(
        `await Save.ready;const s=Save.slots[Save.best()];return s?(s.parts.hero&&s.parts.hero[1].lit||s.card.deaths||s.parts.shoal&&s.parts.shoal[1].deaths):null`,
      ),
  };
};
const CARD = `document.querySelector('#layers .veil:not(.out) .card')`;
const online = async (m, yes) => ((net.up = yes), (net.left = Infinity), m.line());

if (live) {
  try {
    fs.cpSync(live, SITE, { recursive: true, filter: f => !/\/\.git(\/|$)/.test(f) });
    const was = fs.readdirSync(SITE + '/v')[0],
      kept = `(await (await caches.open('hadal-state')).match(Update.root+'state.json'))?.json?.()`;
    // everybody first visits the release that is online, and has it whole
    const visit = async () => {
      net.up = true;
      net.left = Infinity;
      const o = await person({ context: { viewport: { width: 360, height: 640 } } });
      ok('has the live release', await o.open(), await o.js('return document.querySelector("base").getAttribute("href")'));
      await o.until(`(await caches.keys()).length&&(await (await caches.open('hadal-${was}')).keys()).length>30`);
      ok(
        'whole, with its worker',
        await o.until(`(await navigator.serviceWorker.getRegistration())?.active?.state==='activated'&&!!navigator.serviceWorker.controller`),
      );
      await o.js(`localStorage.setItem('hadal.mute','1')`);
      return o;
    };
    console.log('from the live release ' + was);
    let one;
    const v0 = fs.existsSync(SITE + '/version.json') ? JSON.parse(fs.readFileSync(SITE + '/version.json')) : null;
    if (v0) {
      // the release that is online already asks before it updates: start from exactly that one
      one = await person({ context: { viewport: { width: 360, height: 640 } } });
      ok('the release that is online starts', await one.open(), v0.version + ' ' + v0.hash);
      ok('it is kept on the device', await one.until(kept));
      ok('a descent is saved', await one.save());
      await one.calm();
    } else {
      one = await visit();
      const two = await visit();
      console.log('  ' + release('N', '0.2', ['The game asks before it updates itself.', 'Your descents are kept.']));
      ok('the live release stays online for people in the middle of it', fs.existsSync(`${SITE}/v/${was}/js/sys/main.js`));

      console.log('without a connection, before the new one was ever seen');
      await online(one, false);
      ok('the live release still plays', await one.again(), await one.js('return document.querySelector("base").getAttribute("href")'));

      console.log('with a connection');
      await online(one, true);
      ok('the new one comes', (await one.again()) && (await one.until(`LABEL==='N'&&App.ready`)), await one.label());
      console.log('        sound off in the first release is ' + ((await one.js('return Snd.muted')) ? 'kept' : 'forgotten (Ledger knows)'));
      ok('no card for the newest', !(await one.card()));
      ok('it is kept on the device', await one.until(kept), JSON.stringify(await one.state()));
      await one.until(`(await caches.keys()).filter(k=>/^hadal-/.test(k)).length===2`);
      ok(
        'the old memory is cleared',
        (await one.js(`return (await caches.keys()).filter(k=>/^hadal-/.test(k)).length`)) === 2,
        JSON.stringify(await one.js('return caches.keys()')),
      );
      ok('a descent is saved', await one.save());
      await online(one, false);
      ok('it plays without a connection', await one.again(), await one.label());
      ok('with the descent', (await one.kept()) === 7);

      console.log('somebody whose connection breaks just after the new page came');
      await online(two, true);
      net.left = 1.5e6;
      await two.p.reload().catch(() => {});
      await sleep(9000);
      await online(two, false);
      ok(
        'falls back on the live release, which is still whole',
        await two.again(),
        await two.js('return document.querySelector("base").getAttribute("href")'),
      );
      await online(two, true);
      ok('and gets the new one when the connection is back', (await two.again()) && (await two.until(`LABEL==='N'&&App.ready`)), await two.label());
    }
    console.log('and from then on it asks');
    let target = "LABEL==='O'&&App.ready";
    if (candidate) {
      const next = JSON.parse(fs.readFileSync(path.join(candidate, 'version.json')));
      if (!v0 || next.build <= v0.build || !/^[0-9a-f]{10}$/.test(next.hash))
        throw Error('Use an earlier numbered release with --live and a newer site with --candidate.');
      for (const file of ['version.json', 'sw.js', 'index.html', 'manifest.webmanifest', 'v/' + next.hash])
        fs.cpSync(path.join(candidate, file), path.join(SITE, file), { recursive: true });
      target = `App.ready && Update.me.hash === '${next.hash}'`;
      console.log('testing packaged release', next.version, next.hash);
    } else console.log('  ' + release('O', v0 ? (+v0.version + 0.1).toFixed(1) : '0.3', ['Bells ring further.', 'The hermit has learned to turn.']));
    await online(one, true);
    ok('still the one before', (await one.again()) && (await one.js('return Update.version')) === (v0 ? v0.version : '0.2'), await one.js('return Update.version'));
    ok('the card asks', await one.until(CARD), await one.card());
    await sleep(900);
    await one.shot('live_ask');
    await one.calm();
    ok('install now', await one.tap('Install now'));
    ok('arrives', await one.until(target), (await one.label()) + ' ' + (await one.js('return Update.state')));
    ok('with the descent', (await one.kept()) === 7);
    await one.shot('live_new');
    if (candidate) {
      await one.calm();
      await online(one, false);
      ok('starts offline with the same save', await one.again() && await one.js('return ' + target) && (await one.kept()) === 7);
    }
  } catch (e) {
    bad++;
    console.log('BROKE', (e.stack || e).slice(0, 1500));
  }
  await b.close();
  srv.close();
  fs.rmSync(T, { recursive: true, force: true });
  console.log(bad ? `${bad} WRONG` : 'all is well');
  process.exit(bad ? 1 : 0);
}
const only = process.env.ONLY; // ONLY=file or ONLY=first runs one of the last parts by itself
try {
  if (!only) {
    console.log('first visit');
    console.log('  ' + release('A', '0.1', ['The first one.']));
    const m = await person();
    ok('starts', await m.open(), await m.label());
    ok(
      'is kept',
      await m.until(`(await (await caches.open('hadal-state')).match(Update.root+'state.json'))?.json?.()`),
      JSON.stringify(await m.state()),
    );
    await m.until(`(await navigator.serviceWorker.getRegistration())?.active?.state==='activated'`);
    ok('no card for the newest', !(await m.card()));
    ok('a save is made', await m.save());

    console.log('a new release appears');
    try {
      if (!real) {
        fs.appendFileSync(T + '/dist-A/js/sys/fake.js', '\n// changed\n');
        run(
          'python3',
          'tools/pwa.py',
          SITE,
          '--dist',
          T + '/dist-A',
          '--one',
          T + '/one-A.html',
          '--changes',
          T + '/CHANGES.md',
          '--no-pictures',
          '--site',
          URL_,
        );
        ok('the packager refuses an update without a memo', false);
      }
    } catch (e) {
      ok('the packager refuses an update without a memo', /already out/.test(e.stderr));
    }
    console.log('  ' + release('B', '0.2', ['Bells ring further.', 'The hermit has learned to turn.', 'Two rooms more.']));
    net.log = [];
    ok('starts', await m.again());
    ok('still the old one, though the site has the new', (await m.label()) === 'A 0.1', await m.label());
    ok('the card asks', await m.until(CARD), await m.card());
    await sleep(700);
    await m.shot('ask');
    ok(
      'only the lists were fetched',
      !net.log.some(u => /^\/v\/.*\/(js|data|audio)\//.test(u)),
      net.log.filter(u => !/icons|sw\.js/.test(u)).join(' '),
    );
    ok('not now', await m.tap('Not now'));
    await sleep(1200);
    ok('it does not ask twice in one sitting', !(await m.card()));
    ok('the settings can ask for it', (await m.js('return Update.check()')) === 'found' && (await m.until(CARD)));
    await m.tap('Not now');

    console.log('played without a connection');
    // Lose the server while the phone still reports a network. No 'online'
    // event can help us here. The interrupted install below also exercises
    // a full browser offline/online transition.
    net.up = false;
    ok('starts', await m.again(), await m.label());
    ok('the save is there', (await m.kept()) === 7, await m.kept());
    ok('the browser still reports a network', await m.js('return navigator.onLine'));
    ok('no card, no complaint', !(await m.card()) && (await m.js('return Update.check()')) === 'offline');

    console.log('accepted, and cut off half way');
    await sleep(500);
    net.up = true;
    ok('asks on reconnect, without a reload or online event', await m.until(CARD));
    net.left = real ? 5e6 : 1.2e6;
    net.log = [];
    await m.calm();
    ok('install now', await m.tap('Install now'));
    await sleep(400);
    await m.shot('work');
    await sleep(1500);
    net.up = false;
    await m.line();
    ok('says so in plain words', await m.until(`/did not arrive/.test(${CARD}?.getAttribute('aria-label')||'')`, 90000), await m.card());
    await sleep(500);
    await m.shot('fail');
    const got = await m.js(`return Update.store.have(Update.next.hash)`);
    ok('part of it is here', got.length > 0, got.length + ' files');
    ok('the old one is untouched', (await m.state()).now.version === '0.1');
    ok('and starts, without a connection', await m.again(), await m.label());

    console.log('the connection is back');
    net.log = [];
    await sleep(500);
    await online(m, true);
    ok('goes on without asking again and arrives', await m.until(`LABEL==='B'&&App.ready`), await m.label());
    ok(
      'what was here did not travel twice',
      net.log.some(u => /^\/v\/.*\/(js|data|audio|css)\//.test(u)) && !got.some(p => net.log.some(u => u.endsWith('/' + p))),
      net.log.filter(u => /^\/v\//.test(u)).length + ' files fetched',
    );
    ok('the save came along', (await m.kept()) === 7);
    if (!real) ok('no old piece among the new', (await m.js('return App.small.label+LABEL')) === 'BB');
    await m.until(`(await (await (await caches.open('hadal-state')).match(Update.root+'state.json')).json()).sure`);
    await sleep(500);
    ok(
      'the old release is let go',
      (await m.js(`return (await caches.keys()).filter(k=>/^hadal-/.test(k)).length`)) === 2,
      JSON.stringify(await m.js('return caches.keys()')),
    );
    await online(m, false);
    ok('starts without a connection', await m.again(), await m.label());
    ok('past notes are kept', (await m.js('return Update.past.map(p=>p.version).join()')) === '0.2,0.1');
    await online(m, true);

    if (!real) {
      console.log('accepted while playing on');
      console.log('  ' + release('C', '0.3', ['Something small.']));
      await m.again();
      await m.until(CARD);
      await m.tap('Install now');
      await m.tap('Play meanwhile');
      await m.js('UI.start()');
      ok('it is fetched behind the game', await m.until(`Update.state==='ready'`), await m.js('return Update.state'));
      ok('and does not interrupt', (await m.js('return G.mode')) === 'play' && !(await m.card()));
      ok(
        'the running game keeps its own files',
        (await m.js(`return (await (await fetch('data/small.json')).text()).length>5`)) && (await m.label()) === 'B 0.2',
      );
      await m.js(`G.mode='title';Layer.quiet()`);
      ok('it is offered when the title comes round', /here/i.test(await m.card()), await m.card());
      await m.tap('Start it now');
      ok('arrives', await m.until(`LABEL==='C'&&App.ready`), await m.label());
      ok('the save came along', (await m.kept()) === 7);

      console.log('a piece that arrives damaged');
      console.log('  ' + release('D', '0.4', ['Damaged on the way.']));
      net.lie = 'data/p3.json';
      await m.again();
      await m.until(CARD);
      await m.tap('Install now');
      ok('is noticed', await m.until(`/did not arrive/.test(${CARD}?.getAttribute('aria-label')||'')`, 60000), await m.card());
      ok('nothing changed', (await m.state()).now.version === '0.3');
      net.lie = null;
      ok('try again works', (await m.tap('Try again')) && (await m.until(`LABEL==='D'&&App.ready`)), await m.label());

      console.log('a release that does not start');
      console.log('  ' + release('E', '0.5', ['Broken.'], { broken: true }));
      await m.again();
      await m.until(CARD);
      await m.tap('Install now');
      await m.until(`document.title==='Hadal'&&typeof LABEL==='undefined'`);
      for (let i = 0; i < 6 && !(await m.js('return typeof LABEL!=="undefined"').catch(() => false)); i++) {
        await m.p.reload();
        await sleep(700);
      }
      ok('the one before comes back by itself', await m.until(`typeof App!=='undefined'&&App.ready`), await m.label());
      ok('and says so', await m.until(CARD), await m.card());
      ok('the save is there', (await m.kept()) === 7);
      ok('rollback has a scrollable message', await m.js(`return ${CARD}.matches('.release .newer')`));
      await m.tap('All right');
      await sleep(800);
      ok('it is not offered again by itself', !(await m.card()));
      console.log('  ' + release('F', '0.6', ['Mended.']));
      await m.again();
      ok('but a later one is', await m.until(CARD), await m.card());

      console.log('two windows');
      const two = await m.cx.newPage();
      await two.goto(URL_);
      await two.waitForFunction(() => {
        try {
          return App.ready && Update.next;
        } catch (e) {
          return false;
        }
      });
      await two.evaluate(() => UI.start());
      await m.p.bringToFront();
      ok('one of them says yes', await m.tap('Install now'), await m.js('return Update.state+" "+Update.got+"/"+Update.total'));
      ok('one moves on', await m.until(`LABEL==='F'&&App.ready`));
      await m.until('(await Update.store.state()).sure');
      await online(m, false);
      const its = await two.evaluate(async () => LABEL + (await (await fetch('data/small.json')).json()).label).catch(e => e.message);
      ok('the other plays on with its own files offline', its === 'DD', its);
      await online(m, true);
    }
    await m.cx.close();
  }

  if (!real && (!only || only === 'file')) {
    console.log('the one-file edition');
    if (only) release('F', '0.6', ['Mended.']);
    const file = `${T}/Hadal on my desk.html`;
    fs.copyFileSync(SITE + '/Hadal.html', file);
    const q = await person({ context: { viewport: { width: 844, height: 390 }, acceptDownloads: true } });
    await q.p.goto('file://' + file);
    ok('starts', await q.until('App.ready'), (await q.label()) + ' ' + (await q.js('return Update.kind')));
    ok('a save is made', await q.save());
    console.log('  ' + release('G', '0.7', ['For the page as well.']));
    await q.p.reload();
    ok('the card asks', await q.until(CARD), await q.card());
    net.up = false;
    await q.tap('Install now');
    ok(
      'no connection is said in plain words',
      await q.until(`/did not arrive/.test(${CARD}?.getAttribute('aria-label')||'')`, 60000),
      await q.card(),
    );
    net.up = true;
    await q.tap('Try again');
    ok('it hands over a file', await q.until(`/page is here/.test(${CARD}?.getAttribute('aria-label')||'')`), await q.card());
    await sleep(500);
    ok('file delivery has a scrollable message', await q.js(`return ${CARD}.matches('.release .newer')`));
    const [dl] = await Promise.all([q.p.waitForEvent('download'), q.tap('Save the file')]);
    const kept = `${T}/${dl.suggestedFilename()}`;
    await dl.saveAs(kept);
    ok('with a sensible name', dl.suggestedFilename() === 'Hadal 0.7.html', dl.suggestedFilename());
    ok('and says what to do with it', await q.until(`/Yours now/.test(${CARD}?.getAttribute('aria-label')||'')`), await q.card());
    const w = await person({ context: { viewport: { width: 844, height: 390 } } }); // somewhere that has never seen the game
    await w.p.goto('file://' + kept);
    ok('the new file starts elsewhere', await w.until('App.ready'), await w.label());
    ok('with the descent inside', (await w.kept()) === 7, await w.kept());
    await q.cx.close();
    await w.cx.close();
  }

  if (!real && (!only || only === 'first')) {
    console.log('somebody who still has the very first web app');
    fs.rmSync(SITE, { recursive: true, force: true });
    // The 0.1 worker used a network-first page and a single cache. Recreate
    // that format with the fixture, without requiring Claude's build history.
    const base = 'v/43ebb5ce1c/', old = SITE + '/' + base;
    run('python3', 'tools/tests/fake_dist.py', old.replace(/\/$/, ''), 'old');
    const html = fs.readFileSync(old + 'index.html', 'utf8').replace('<head>', '<head><base href="' + base + '">')
      .replace('</body>', '<script>navigator.serviceWorker.register("../../sw.js")</script></body>');
    fs.writeFileSync(SITE + '/index.html', html);
    const paths = ['./', ...fs.readdirSync(old, { recursive: true }).filter(p => fs.statSync(old + p).isFile()).map(p => base + p)];
    fs.writeFileSync(SITE + '/sw.js', `
      self.addEventListener('install', e => e.waitUntil(caches.open('hadal-43ebb5ce1c').then(c => c.addAll(${JSON.stringify(paths)}))));
      self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
      self.addEventListener('fetch', e => e.respondWith(e.request.mode === 'navigate'
        ? fetch(e.request).catch(() => caches.match('./'))
        : caches.match(e.request).then(r => r || fetch(e.request))));
    `);
    const o = await person({ context: { viewport: { width: 360, height: 640 } } });
    ok('has it', await o.open());
    await o.until(`(await caches.keys()).length`);
    await o.until(`(await navigator.serviceWorker.getRegistration())?.active?.state==='activated' && navigator.serviceWorker.controller`);
    ok('with a save', await o.save());
    notes.length = 0;
    console.log('  ' + release('N', '0.2', ['Asks first from now on.']));
    ok('finds the new one', (await o.again()) && (await o.until(`LABEL==='N'&&App.ready`)), await o.label());
    ok('with the save', (await o.kept()) === 7);
    ok('keeps it', await o.until(`(await (await caches.open('hadal-state')).match(Update.root+'state.json'))`));
    // Activating a replacement worker and retiring the 0.1 cache are
    // asynchronous. Let both finish before taking the server away.
    ok(
      'and clears the old memory',
      await o.until(`!(await caches.has('hadal-43ebb5ce1c')) && (await caches.has('hadal-'+Update.me.hash))`),
      JSON.stringify(await o.js('return caches.keys()')),
    );
    await online(o, false);
    ok('starts without a connection', await o.again(), await o.label());
    net.up = true;
    await o.cx.close();
  }
} catch (e) {
  bad++;
  console.log('BROKE', (e.stack || e).slice(0, 1500));
}
await b.close();
srv.close();
fs.rmSync(T, { recursive: true, force: true });
console.log(bad ? `${bad} WRONG` : 'all is well');
process.exit(bad ? 1 : 0);

// The web app's own part, only on the page that tools/pwa.py makes: never in the iPhone or desktop apps, nor in the one-file edition.
//   keeps the running release on the device, and says on the title how far that is
//   shows once, quietly, how to put the game on the Home Screen, and brings the descents along when that is done
//   keeps the screen awake in play, holds still when a call or a dead controller interrupts
(() => {
  'use strict';
  const { me, root, kind, store } = Update,
    ua = navigator.userAgent,
    ipad = /iPad/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1),
    ios = ipad || /iPhone|iPod/.test(ua),
    droid = /Android/.test(ua),
    device = ipad ? 'tablet' : ios || droid ? 'phone' : 'computer',
    alone = navigator.standalone === true || matchMedia('(display-mode: standalone),(display-mode: fullscreen),(display-mode: minimal-ui)').matches,
    // the browser inside another app: no icon, no whole screen, often no lasting memory
    guest =
      !alone &&
      (/Instagram|FBAN|FBAV|FB_IAB|Line\/|MicroMessenger|Snapchat|BytedanceWebview|musical_ly|TikTok|Twitter|LinkedInApp|Pinterest|; wv\)/.test(ua) ||
        (ios && !/Safari\//.test(ua))),
    wait = ms => new Promise(r => setTimeout(r, ms)),
    recall = k => {
      try {
        return localStorage.getItem('hadal.' + k);
      } catch (e) {
        return null;
      }
    },
    remember = (k, v) => {
      try {
        localStorage.setItem('hadal.' + k, v);
      } catch (e) {}
    },
    playing = () => G.mode === 'play' && !App.paused,
    up = async () => {
      while (!App.ready) await wait(200);
    };

  document.head.insertAdjacentHTML(
    'beforeend',
    `<style>
#kept{position:absolute;right:max(22px,var(--ir));bottom:max(16px,var(--ib));font-size:15px;color:#a9b8b2;text-shadow:0 1px 8px #000;display:flex;gap:10px;align-items:center;transition:opacity 1s;pointer-events:none}
#kept i{width:64px;height:2px;background:#ffffff22;overflow:hidden}#kept i b{display:block;height:100%;background:var(--sea);transform-origin:0 50%;transform:scaleX(0);transition:transform .4s}
.port #kept{left:0;right:0;justify-content:center;bottom:max(12px,var(--ib))}
#keep{position:absolute;right:max(22px,var(--ir));bottom:max(18px,var(--ib));z-index:4;display:flex;align-items:center;gap:4px;max-width:min(430px,calc(100% - 28px));background:#0a1719f0;border:1px solid #f3ad5866;box-shadow:0 10px 40px #000a;pointer-events:auto;transition:opacity .5s,transform .6s cubic-bezier(.2,.8,.2,1)}
#keep.off{transform:translateY(16px)}#keep .say{display:flex;align-items:center;gap:13px;text-align:left;padding:10px 4px 10px 16px;min-height:52px;font-size:16px;line-height:1.3;color:#e9e2d0}#keep .say b{display:block;font-weight:400;color:#ffe2b4;font-size:17px}
#keep svg,.steps svg{fill:none;stroke:var(--sea);stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}#keep .say svg{flex:none;width:28px;height:28px}#keep .shut{flex:none;width:46px;height:52px;display:grid;place-items:center}#keep .shut svg{width:18px;height:18px;stroke:#ddd6c4}
.port #keep{left:14px;right:14px;max-width:none;justify-content:space-between}
.steps{list-style:none;padding:0;margin:0;counter-reset:s;font-size:18px;line-height:1.4;color:#e3ddcd}.steps li{counter-increment:s;position:relative;padding:0 0 11px 36px}.steps li::before{content:counter(s);position:absolute;left:0;top:0;width:24px;height:24px;display:grid;place-items:center;border:1px solid #f3ad5890;border-radius:50%;font-size:14px;color:var(--light)}.steps b{font-weight:400;color:#ffe2b4}.steps svg{width:22px;height:22px;vertical-align:-5px;margin:0 1px}
</style>`,
  );
  const make = (id, html) => {
    const e = document.createElement('div');
    e.id = id;
    e.className = 'off';
    e.innerHTML = html;
    document.getElementById('title').appendChild(e);
    requestAnimationFrame(() => requestAnimationFrame(() => e.classList.remove('off')));
    return e;
  };
  const gone = e => {
    if (!e) return;
    e.classList.add('off');
    setTimeout(() => e.remove(), 1200);
  };

  // ───────── a whole copy on the device. What the page has already fetched comes out of the browser's own memory, so little travels twice
  let line = null;
  const say = (words, k) => {
    if (!line) line = make('kept', '<span role="status"></span><i><b></b></i>');
    line.firstChild.textContent = words;
    line.lastChild.style.display = k === undefined ? 'none' : '';
    if (k !== undefined) line.querySelector('b').style.transform = `scaleX(${k})`;
  };
  async function keep() {
    await navigator.serviceWorker.register(root + 'sw.js', { scope: root, updateViaCache: 'none' });
    await up();
    const s = await store.state();
    if (s.now && s.now.build > me.build) return; // another window has moved on already
    const missing = await Update.plan(me);
    // An update installed by 0.2 contains every payload but not files.json.
    // Keep that manifest locally too, so later launches can check it offline.
    if (missing.needsManifest || missing.far.length || !s.now || s.now.hash !== me.hash) {
      const t0 = performance.now();
      await Update.bring(
        me,
        (got, all) => {
          // a copy that is made in a moment is not worth a word
          if (all && (line || performance.now() - t0 > 900)) say(`Keeping it on this ${device}`, got / all);
        },
        new AbortController().signal,
        playing() ? 2 : 3,
      );
      await Update.use(me);
      await Update.settled();
      say(`On this ${device} now. It plays without a connection.`);
      await wait(9000);
      gone(line);
    }
    // Firefox would put up a question of its own; the others decide quietly
    if (navigator.storage && navigator.storage.persist && !/Firefox/.test(ua)) navigator.storage.persist().catch(() => {});
  }
  if (kind === 'web')
    (async () => {
      for (let k = 0; k < 6; k++)
        try {
          return await keep();
        } catch (e) {
          console.warn('[shell] not kept yet:', e.why || e.message || e);
          gone(line);
          line = null;
          if (e.why === 'full' || e.name === 'SecurityError') return;
          await Promise.race([wait(60000 * (k + 1)), new Promise(r => addEventListener('online', r, { once: true }))]);
        }
    })();

  // ───────── a place on the Home Screen
  const SHARE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V3M8 6.500 12 2.500l4 4M7.500 10H5v11h14V10h-2.500"/></svg>',
    DOTS = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h.01M12 12h.01M19 12h.01" stroke-width="3.4"/></svg>',
    LINES = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h10"/></svg>',
    CROSS = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 4l12 12M16 4 4 16"/></svg>',
    PHONE =
      '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="2" width="12" height="20" rx="2.500"/><path d="M12 7v7M9 11.500l3 3 3-3"/></svg>',
    safari = +(/Version\/(\d+)/.exec(ua) || [])[1] || 0;
  // where the button is depends on the browser and its year (Apple's own guide, December 2026)
  const first = /CriOS/.test(ua)
    ? `Tap ${SHARE} at the end of the address bar.`
    : /FxiOS|EdgiOS|OPiOS|OPT\//.test(ua)
      ? `Open the browser’s menu and tap <b>Share</b>.`
      : ipad
        ? `Tap ${SHARE} <b>Share</b> at the top of the screen.${safari > 26 ? ` If you do not see it, it is inside ${LINES} beside the address.` : ''}`
        : safari > 26
          ? `Tap ${LINES} beside the address, then <b>Share</b>.`
          : safari > 25
            ? `Tap ${DOTS} beside the address, then <b>Share</b>.`
            : `Tap ${SHARE} <b>Share</b> at the bottom of the screen.`;
  const steps = () => {
    const c = Layer.card({
      title: 'Keep it on your ' + device,
      say: 'It gets its own icon, fills the whole screen and plays without a connection.',
      body: `<ol class="steps"><li>${first}</li><li>Look down the list for <b>Add to Home Screen</b>.${safari > 25 ? ' It may be under <b>View More</b>.' : ''}</li><li>Tap <b>Add</b>, then open Hadal from its icon.</li></ol>${ios && !/CriOS|FxiOS|EdgiOS/.test(ua) ? '<p class="small">Your descents come along.</p>' : ''}`,
      acts: [{ t: 'Good', main: 1 }],
    });
    pour();
    return c;
  };
  const outside = () => {
    const at = location.href.replace(/^https?:\/\//, ''),
      safe = ios ? 'x-safari-https://' + at : `intent://${at}#Intent;scheme=https;action=android.intent.action.VIEW;end`,
      c = Layer.card({
        title: ios ? 'Open it in Safari' : 'Open it in your browser',
        say: 'This page is inside another app, where it cannot fill the screen or stay on your ' + device + '.',
        acts: [
          {
            t: ios ? 'Open Safari' : 'Open the browser',
            main: 1,
            stay: 1,
            f: async () => {
              location.href = safe;
              await wait(1600);
              if (document.hidden) return;
              // some apps refuse to let go
              c.turn({
                title: 'It would not let go',
                say: `Look for ${DOTS} or a compass in a corner, then “Open in ${ios ? 'Safari' : 'browser'}”.`,
                body: '<p class="small">Or copy the link and paste it there.</p>',
                acts: [
                  {
                    t: 'Copy the link',
                    main: 1,
                    f: () => navigator.clipboard && navigator.clipboard.writeText(root || location.href).catch(() => {}),
                  },
                  { t: 'Stay here' },
                ],
              });
            },
          },
          { t: 'Stay here' },
        ],
      });
  };
  let ask = null; // Chrome, Edge and Samsung hand over a real question that can be asked later
  const Shell = (window.Shell = {
    device,
    alone,
    // for the settings: { t: words for the button, f: what it does }, or null when there is nothing to offer
    get home() {
      if (alone) return null;
      if (guest) return { t: ios ? 'Open in Safari' : 'Open in the browser', f: outside };
      if (ask) return { t: `Keep it on this ${device}`, f: install };
      if (ios) return { t: `Keep it on this ${device}`, f: steps };
      return null;
    },
  });
  async function install() {
    const e = ask;
    ask = null;
    shut();
    if (!e) return;
    e.prompt();
    const { outcome } = await e.userChoice.catch(() => ({}));
    if (outcome === 'accepted') remember('home', 'done');
  }
  // One small card on the title. The cross puts it away for good; if nobody touches it, it comes back twice and then no more
  let small = null;
  const shut = () => {
    gone(small);
    small = null;
  };
  async function offer() {
    const h = Shell.home,
      n = +recall('home.seen') || 0;
    if (!h || small || recall('home') || n > 2) return;
    await up();
    await wait(1500);
    if (Update.next || G.mode !== 'title' || small) return; // a new version comes first
    remember('home.seen', n + 1);
    small = make(
      'keep',
      `<button class="say">${PHONE}<span><b>${guest ? h.t : `Keep it on your ${device}`}</b>${guest ? 'It fills the screen there and remembers you.' : 'Its own icon, the whole screen, no connection needed.'}</span></button><button class="shut" aria-label="Not now">${CROSS}</button>`,
    );
    small.addEventListener('pointerdown', e => e.stopPropagation());
    small.querySelector('.say').addEventListener('click', e => {
      e.stopPropagation();
      remember('home', 'seen');
      shut();
      h.f();
    });
    small.querySelector('.shut').addEventListener('click', e => {
      e.stopPropagation();
      remember('home', 'no');
      shut();
    });
  }
  addEventListener('beforeinstallprompt', e => {
    e.preventDefault();
    ask = e;
    // on a computer the browser's window is good enough the first time
    if (droid || +recall('visits') > 1) offer();
  });
  addEventListener('appinstalled', () => {
    ask = null;
    remember('home', 'done');
    shut();
  });
  remember('visits', (+recall('visits') || 0) + 1);
  if (recall('keep') && !recall('home')) remember('home', 'no'); // put away in the very first release
  if (ios || guest) offer();
  Bus.on('begin', shut);
  Bus.on('update', u => u.next && shut());

  // ───────── bringing the descents along. On an iPhone the Home Screen app has its own memory, apart from Safari's; only cookies are
  // copied when the icon is made. So the descents are laid into cookies of a path that is never asked of the server (sw.js answers it
  // itself), and the new app picks them up there on its first start. Nothing leaves the device.
  const DOCK = new URL('dock/', root || location.href).pathname,
    PART = 3500;
  const b64 = u =>
      btoa(Array.from(u, c => String.fromCharCode(c)).join(''))
        .replace(/\+/g, '-')
        .replace(/\//g, '_')
        .replace(/=+$/, ''),
    un64 = t => Uint8Array.from(atob(t.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)),
    through = async (bytes, S) => new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(new S('deflate-raw'))).arrayBuffer());
  let poured = null, revision = 0;
  async function pour() {
    if (!ios || alone || kind !== 'web' || typeof CompressionStream !== 'function') return;
    try {
      await Save.ready;
      const texts = Save.slots.filter(Boolean).map(b => Save.seal({ ...b, card: { ...b.card, pic: undefined } }));
      const current = ++revision;
      if (poured === texts.join()) return;
      const t = b64(await through(new TextEncoder().encode(JSON.stringify(texts)), CompressionStream)),
        n = Math.ceil(t.length / PART),
        put = (k, v, age) =>
          (document.cookie = `hadal${k}=${v};path=${DOCK};max-age=${age};samesite=strict${location.protocol === 'https:' ? ';secure' : ''}`);
      // Compression can complete after a later save or deletion. Never
      // advertise stale progress when the latest save no longer fits.
      if (current !== revision) return;
      put('n', '', 0);
      if (!texts.length || n > 12) {
        for (let i = 0; i < 12; i++) put(i, '', 0);
        poured = texts.join();
        if (n > 12) UI.say('To move this descent to a new device or icon, keep a copy under Descents.', 7);
        return;
      }
      for (let i = 0; i < n; i++) put(i, t.slice(i * PART, (i + 1) * PART), 5184000);
      for (let i = n; i < 12; i++) put(i, '', 0);
      put('n', n + '.' + t.length, 5184000);
      poured = texts.join();
    } catch (e) {
      console.warn('[shell] could not lay the descents out', e);
    }
  }
  async function pick() {
    await Save.ready;
    if (recall('docked')) return;
    await navigator.serviceWorker.ready;
    for (let i = 0; i < 40 && !navigator.serviceWorker.controller; i++) await wait(250);
    if (!navigator.serviceWorker.controller) return; // then it would be asked of the server, so rather not at all
    const jar = await new Promise(yes => {
      const f = document.createElement('iframe');
      f.hidden = true;
      f.src = DOCK;
      const end = v => {
        clearTimeout(timer);
        removeEventListener('message', hear);
        f.remove();
        yes(v || '');
      };
      const hear = e => e.source === f.contentWindow && e.origin === location.origin && end(e.data && e.data.dock);
      addEventListener('message', hear);
      const timer = setTimeout(end, 5000);
      document.body.appendChild(f);
    });
    const got = Object.fromEntries(jar.split(/;\s*/).map(c => [c.slice(0, c.indexOf('=')), c.slice(c.indexOf('=') + 1)])),
      [n, len] = (got.hadaln || '').split('.').map(Number);
    if (!Number.isInteger(n) || n < 1 || n > 12) return;
    const t = Array.from({ length: n }, (_, i) => got['hadal' + i] || '').join('');
    if (t.length !== len) return;
    const texts = JSON.parse(new TextDecoder().decode(await through(un64(t), DecompressionStream)));
    if (!Array.isArray(texts) || !texts.length || texts.length > Save.slots.length) return;
    const bodies = texts.map(x => typeof x === 'string' && Save.unseal(x).body);
    if (bodies.some(b => !b)) return;
    // A first launch may end between writes, or the player may have begun
    // a descent while the dock was loading. Never replace it on a retry.
    let k = 0, complete = true;
    for (const body of bodies) {
      if (Save.slots.some(s => s?.run === body.run) || Save.note('graves')?.[body.run]) continue;
      const slot = Save.slots.findIndex((s, i) => !s && i !== Save.live);
      if (slot < 0 || !(await Save.put(slot, body))) {
        complete = false;
        break;
      }
      k++;
    }
    if (complete && Save.lasting) remember('docked', 1);
    if (k) UI.say(k > 1 ? 'Your descents came along.' : 'Your descent came along.', 6);
  }
  if (ios && kind === 'web') {
    if (alone) pick().catch(e => console.warn('[shell]', e));
    else {
      Bus.on('saves', what => { if (what === 'slots') pour(); });
      up().then(pour);
    }
  }

  // ───────── in play
  const hold = () => playing() && UI.pause(true);
  addEventListener('gamepaddisconnected', hold);
  up().then(() => {
    // a phone call takes the sound away first
    if (Snd.ctx && Snd.ctx.addEventListener) Snd.ctx.addEventListener('statechange', () => Snd.ctx.state === 'interrupted' && hold());
  });
  let lamp = null,
    dark = 0;
  setInterval(async () => {
    if (!navigator.wakeLock || dark > 3) return;
    const want = App.ready && playing() && !document.hidden;
    if (want && !lamp)
      try {
        lamp = await navigator.wakeLock.request('screen');
        lamp.addEventListener('release', () => (lamp = null));
      } catch (e) {
        dark++;
      }
    else if (!want && lamp) lamp.release().catch(() => {});
  }, 2500);
  // Android's browsers can give the whole screen when somebody begins to play
  if (droid && !alone && !guest)
    Bus.on('begin', () => {
      const d = document.documentElement;
      if (!document.fullscreenElement && d.requestFullscreen) d.requestFullscreen({ navigationUI: 'hide' }).catch(() => {});
    });
})();

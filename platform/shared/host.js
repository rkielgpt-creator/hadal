// Runs before every game script inside the iPhone, iPad and desktop apps, and never in a browser.
// It gives the game window.HOST (see docs/RELEASE.md) and does the things only a real app can do:
// saves as files, the share sheet, haptics, holding still when a call comes in, keeping the screen awake.
(() => {
  'use strict';
  const { kind: KIND = 'ios', updates = true } = window.__HADAL || {}; // the app says who it is just before this
  delete window.__HADAL;

  // ── talking to the app. The iPhone answers with a promise of its own; the desktop answers through HOST._answer
  const ios = window.webkit && webkit.messageHandlers && webkit.messageHandlers.hadal,
    waiting = new Map();
  let count = 0;
  const call = (op, more) => {
    const m = Object.assign({ op }, more);
    if (ios) return ios.postMessage(m);
    return new Promise((yes, no) => {
      m.id = ++count;
      waiting.set(m.id, [yes, no]);
      window.ipc.postMessage(JSON.stringify(m));
    });
  };
  const tell = (op, more) => {
    try {
      const p = call(op, more);
      if (p && p.catch) p.catch(() => {});
    } catch (e) {}
  };

  // files that were opened before the game was ready for them wait here
  const post = [];
  let onfile = null;
  const deliver = () => {
    while (onfile && post.length) {
      const f = post.shift();
      try {
        onfile(f[0], f[1]);
      } catch (e) {
        console.error(e);
      }
    }
  };

  // the game's own objects are top-level constants of later scripts, so they are looked up when needed and may be missing
  const game = {
    get UI() {
      return typeof UI === 'undefined' ? null : UI;
    },
    get Snd() {
      return typeof Snd === 'undefined' ? null : Snd;
    },
    get Save() {
      return typeof Save === 'undefined' ? null : Save;
    },
    get playing() {
      return typeof G !== 'undefined' && G.mode === 'play' && typeof App !== 'undefined' && !App.paused;
    },
  };
  const hold = () => {
    if (game.playing && game.UI && game.UI.pause) game.UI.pause(true);
  };

  // bytes travel to the app as text, a stretch at a time so that nothing stutters
  const b64 = async bytes => {
    if (bytes.toBase64) return bytes.toBase64();
    const out = [];
    for (let i = 0; i < bytes.length; i += 393216) {
      const part = bytes.subarray(i, i + 393216);
      let t = '';
      for (let k = 0; k < part.length; k += 8192) t += String.fromCharCode.apply(null, part.subarray(k, k + 8192));
      out.push(btoa(t));
      if (i % 1572864 === 0) await new Promise(r => setTimeout(r, 0));
    }
    return out.join('');
  };

  const HOST = (window.HOST = {
    kind: KIND,
    shell: 1, // raised when the app learns something new that a release may need (SHELL in tools/pwa.py)
    store: {
      get: key => call('get', { key }).then(t => (typeof t === 'string' ? t : null)),
      set: (key, text) => call('set', { key, text }),
      del: key => call('del', { key }),
      keys: () => call('keys').then(k => k || []),
    },
    // where newer releases of the game are kept: a folder of the app. src/sys/update.js decides, the app only keeps and serves
    game: updates
      ? {
          have: (hash, files) => {
            const check = files ? Object.fromEntries(Object.entries(files).map(([path, entry]) => [path, entry[1]])) : {};
            return call('gamehave', { hash, check }).then(l => l || []);
          },
          put: async (hash, path, bytes, print) => call('gameput', { hash, path, print, data: await b64(bytes) }),
          take: (hash, path, from, old, print = '') => call('gametake', { hash, path, from, old, print }).then(Boolean),
          state: () => call('gamestate').then(t => JSON.parse(t || '{}')),
          keep: s => call('gamekeep', { text: JSON.stringify(s) }),
          only: hash => call('gameonly', { hash }),
        }
      : null,
    share: (name, text) => call('share', { name, text }).then(Boolean),
    haptics: true, // the game may switch this off
    haptic: (kind, power = 1) => {
      if (HOST.haptics) tell('haptic', { kind, power });
    },
    get onfile() {
      return onfile;
    },
    set onfile(f) {
      onfile = f;
      deliver();
    },
    // ── called by the app
    _answer(id, ok, value) {
      const w = waiting.get(id);
      waiting.delete(id);
      if (w) ok ? w[0](value) : w[1](new Error(value || 'refused'));
    },
    _file(name, text) {
      post.push([name, text]);
      deliver();
    },
    // a call, the control centre, the app switcher: stop where we are and write everything down
    _hold() {
      hold();
      const s = game.Save;
      if (s && s.now) s.now('away');
      return true;
    },
    _wake() {
      const s = game.Snd;
      if (s && s.unlock && s.un) s.unlock();
      window.dispatchEvent(new Event('hadal:active'));
    },
  });
  if (KIND !== 'ios') {
    HOST.quit = () => tell('quit');
    HOST.fullscreen = on => call('fullscreen', { on });
    addEventListener(
      'keydown',
      e => {
        if (e.code === 'F11' || (e.code === 'Enter' && e.altKey)) {
          e.preventDefault();
          e.stopImmediatePropagation();
          tell('fullscreen', {});
        }
      },
      true,
    );
  }

  // ── the Mac's web view has no pointer lock of its own, so the app holds the mouse for it
  if (KIND === 'mac') {
    let held = null;
    const change = () => document.dispatchEvent(new Event('pointerlockchange'));
    Object.defineProperty(document, 'pointerLockElement', { configurable: true, get: () => held });
    Element.prototype.requestPointerLock = function () {
      held = this;
      tell('grab', { on: true });
      change();
      return Promise.resolve();
    };
    document.exitPointerLock = () => {
      if (!held) return;
      held = null;
      tell('grab', { on: false });
      change();
    };
    addEventListener('blur', () => document.exitPointerLock());
    addEventListener(
      'keydown',
      e => {
        if (e.code === 'Escape') document.exitPointerLock();
      },
      true,
    );
  }

  // ── haptics: what the browser on an iPhone cannot do
  if (KIND === 'ios')
    Object.defineProperty(navigator, 'vibrate', {
      configurable: true,
      value: p => {
        const list = [].concat(p).map(Number);
        if (HOST.haptics && list.some(n => n > 0)) tell('buzz', { list });
        return true;
      },
    });
  const feel = () => {
    if (typeof Bus === 'undefined') return;
    const on = (e, f) => Bus.on(e, d => f(d || {}));
    on('hit', d => HOST.haptic(d.heavy ? 'heavy' : 'hit', Math.min(1, 0.55 + (d.dmg || 20) / 120)));
    on('hurt', d => HOST.haptic('hurt', Math.min(1, 0.5 + (d.dmg || 20) / 60)));
    on('parry', () => HOST.haptic('parry'));
    on('riposte', () => HOST.haptic('riposte'));
    on('kill', () => HOST.haptic('kill'));
    on('kindle', () => HOST.haptic('kindle'));
    on('lit', () => HOST.haptic('lit', 0.7));
    on('death', () => HOST.haptic('death'));
    on('boss', d => HOST.haptic(d.phase === 'end' ? 'felled' : 'bell'));
    // every write also refreshes a copy that people can see and move in the Files app
    on('saved', d => {
      const s = game.Save;
      if (d.ok && s && s.slots && s.slots[d.slot] && s.seal)
        tell('publish', { name: 'Descent ' + (d.slot + 1) + '.hadal', text: s.seal(s.slots[d.slot]) });
    });
  };

  addEventListener('DOMContentLoaded', () => {
    feel();
    tell('ready');
  });
  addEventListener('gamepaddisconnected', hold);
  // the screen stays lit while someone is playing, and may sleep on the title or in a pause
  let lit = null;
  setInterval(() => {
    const now = game.playing;
    if (now !== lit) tell('awake', { on: (lit = now) });
  }, 1500);
})();

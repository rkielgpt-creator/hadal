// Runs only in a simulator on GitHub's machines: starts the game, tries what the app adds, and writes down what it found.
(async () => {
  const out = { at: 'boot' },
    say = () => webkit.messageHandlers.hadal.postMessage({ op: 'trial', text: JSON.stringify(out, null, 1) }),
    wait = ms => new Promise(r => setTimeout(r, ms)),
    until = async (f, ms) => {
      for (const end = performance.now() + ms; performance.now() < end; await wait(250)) if (f()) return true;
      return false;
    };
  const errors = (out.errors = []);
  addEventListener('error', e => errors.push(String(e.message)));
  addEventListener('unhandledrejection', e => errors.push('promise: ' + ((e.reason && e.reason.message) || e.reason)));
  try {
    const t0 = performance.now();
    out.secure = isSecureContext;
    out.has = {
      deflate: typeof DecompressionStream,
      gamepad: typeof navigator.getGamepads,
      audioSession: !!navigator.audioSession,
      vibrate: typeof navigator.vibrate,
      indexedDB: !!window.indexedDB,
      subtle: !!(window.crypto && crypto.subtle),
    };
    await HOST.store.set('trial key/1', 'kept \u00e9 \u2713');
    out.store = { back: await HOST.store.get('trial key/1'), missing: await HOST.store.get('nothing here'), keys: await HOST.store.keys() };
    await HOST.store.del('trial key/1');
    out.store.gone = await HOST.store.get('trial key/1');
    out.worker = await new Promise(r => {
      try {
        const w = new Worker(URL.createObjectURL(new Blob(['postMessage(6*7)'], { type: 'text/javascript' })));
        w.onmessage = e => r(e.data);
        w.onerror = e => r('error ' + e.message);
        setTimeout(() => r('no answer'), 5000);
      } catch (e) {
        r(String(e));
      }
    });
    // the cupboard for newer releases: one small file in, listed, and out again
    if (HOST.game) {
      const b = new TextEncoder().encode('a piece of a release');
      await HOST.game.put('trial0000', 'js/a piece.txt', b, await Update.sha(b));
      out.game = { me: Update.me && Update.me.hash, kind: Update.kind, state: await HOST.game.state(), have: await HOST.game.have('trial0000'), mine: (await HOST.game.have(Update.me.hash)).length };
      out.game.taken = await HOST.game.take('trial0000', 'css/game.css', Update.me.hash, 'css/game.css');
      out.game.lie = await HOST.game.put('trial0000', 'x', b, '00').then(
        () => 'believed',
        () => 'refused',
      );
      await HOST.game.only(Update.me.hash);
      out.game.after = await HOST.game.have('trial0000');
    }
    await say();
    out.ready = await until(() => typeof App !== 'undefined' && App.ready, 240000);
    out.bootSeconds = Math.round((performance.now() - t0) / 100) / 10;
    out.message = (document.querySelector('#load p') || {}).textContent;
    out.at = 'title';
    await say();
    await wait(6000);
    UI.start();
    out.at = 'play';
    out.playing = await until(() => G.mode === 'play', 60000);
    let frames = 0;
    const count = () => {
      frames++;
      requestAnimationFrame(count);
    };
    requestAnimationFrame(count);
    await wait(15000);
    out.framesPerSecond = Math.round(frames / 1.5) / 10;
    HOST._hold();
    out.heldStill = App.paused;
    await wait(1500);
    out.saved = await HOST.store.keys();
    UI.pause(false);
    out.appError = App.err || null;
    out.at = 'done';
  } catch (e) {
    errors.push(String((e && e.stack) || e));
  }
  await say();
})();

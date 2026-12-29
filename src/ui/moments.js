// ───────────────────────── moments: half-shapes at a fork, the way between lights, putting the lamp out, and who made this ─────────────────────────
Object.assign(UI, {
  // ───── at a fork two or three half-shapes hang in the dark, each with a few words let down to it on a line
  forks: [],
  fork(list) {
    for (const f of this.forks) f.e.remove();
    this.forks = (list || [])
      .filter(o => o && o.x !== undefined)
      .map(o => {
        const e = document.createElement('div'),
          t = o.text || (typeof Story !== 'undefined' && Story.heading ? Story.heading(o) : '');
        e.className = 'fork';
        e.innerHTML = `<i></i><span>${esc(t)}</span>`;
        this.el.forks.appendChild(e);
        return { o, e, k: 0 };
      });
  },
  drift(dt) {
    if (!this.forks.length) return;
    const p = G.player.pos,
      on = G.mode === 'play' && !G.cut && !G.combat;
    let best = null,
      bs = 0.5;
    for (const f of this.forks) {
      const a = abs(wrapA(yawOf(p, [f.o.x, 0, f.o.z]) - G.cam.yaw));
      f.d = hypot(f.o.x - p[0], f.o.z - p[2]);
      if (a < bs) {
        bs = a;
        best = f;
      }
    }
    const shown = [];
    for (const f of this.forks) {
      const v = m4pt(R.cam.VP, [f.o.x, (f.o.y || 0) + 2.6, f.o.z]),
        vis = on && v[3] > 0 && abs(v[0]) < 1.25,
        want = vis ? smooth(34, 14, f.d) * (f === best ? 1 : 0.55) : 0;
      f.k = damp(f.k, want, 4, dt);
      if (f.k < 0.01 && f._z) continue;
      f._z = f.k < 0.01;
      const x = clamp((v[0] * 0.5 + 0.5) * Stage.w, 70, Stage.w - 70),
        y = clamp((0.5 - v[1] * 0.5) * Stage.h, Stage.h * (Stage.w > Stage.h ? 0.34 : 0.3), Stage.h * 0.52);
      const o = f.k.toFixed(2),
        near = f === best;
      if (f._o !== o) f.e.style.opacity = f._o = o;
      if (vis) shown.push({ f, x, y });
      if (f._near !== near) f.e.classList.toggle('near', (f._near = near));
    }
    // Keep the threads at the projected positions. Slide the captions along
    // the horizon in screen order, including when looking back at the fork.
    if (!shown.length) return;
    shown.sort((a, b) => a.x - b.x);
    const single = Input.touch || Stage.w < 700;
    const column = min(192, (Stage.w - 24) / (single ? 1 : shown.length));
    let left = 8;
    shown.forEach(({ f, x, y }, i) => {
      const centre = single ? clamp(x, 12 + column / 2, Stage.w - 12 - column / 2)
        : clamp(x, left + column / 2, Stage.w - 8 - column * (shown.length - i - 0.5));
      left = centre + column / 2;
      const at = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`,
        span = f.e.lastElementChild,
        off = (centre - x).toFixed(1);
      if (f._at !== at) f.e.style.transform = f._at = at;
      if (f._col !== column) span.style.maxWidth = (f._col = column) + 'px';
      if (f._off !== off) span.style.translate = (f._off = off) + 'px 0'; // not left: that would lay the page out again
    });
  },
  // ───── the way there, if it takes longer than a breath
  between(dt) {
    const away = G.mode === 'away';
    this.gone_ = away ? (this.gone_ || 0) + dt : 0;
    const on = this.gone_ > 0.9;
    if (on === !!this._away) return;
    this._away = on;
    if (on) this.el.away.lastChild.textContent = (typeof Story !== 'undefined' && Story.little && Story.little('load')) || '';
    this.vis('away', on);
  },
  // ───── “You'll have to put that out.” The plate is held until its light is gone. Resolves when it is dark
  snuff() {
    return new Promise(done => {
      const e = document.createElement('div');
      e.className = 'snuff';
      e.innerHTML = `<button class="go">${LET('Put the lamp out')}</button><p class="small">Hold it.</p>`;
      const b = e.querySelector('button');
      let t0 = 0,
        k = 0,
        over = false;
      const end = () => {
          if (over) return;
          over = true;
          Bus.emit('snuff', {});
          document.body.classList.remove('talking');
          Layer.close(e);
          done();
        },
        step = t => {
          if (over || !e.isConnected) return;
          requestAnimationFrame(step);
          const dt = t0 ? (t - t0) / 1000 : 0;
          t0 = t;
          k = clamp(k + (b.held ? dt / 1.8 : -dt * 1.4), 0, 1);
          b.style.opacity = 1 - k * 0.9;
          Bus.emit('snuffing', { k });
          if (k >= 1) end();
        };
      b.addEventListener('pointerdown', ev => {
        b.held = 1;
        try {
          b.setPointerCapture(ev.pointerId);
        } catch (x) {}
      });
      for (const n of ['pointerup', 'pointercancel']) b.addEventListener(n, () => (b.held = 0));
      b.addEventListener('click', ev => {
        if (ev.detail === 0) b.held = 1; // keys and pad: once is enough
      });
      document.body.classList.add('talking');
      Layer.open(e, { back: null, focus: '.go' });
      requestAnimationFrame(step);
    });
  },
  // ───── who made it. Other seats may add a line: UI.CREW.push(['Name', 'what they did'])
  CREW: [
    ['Keel', 'laid the ground the rest stands on'],
    ['Tide', 'let the ground make up its own mind'],
    ['Lantern', 'lit it'],
    ['Marrow', 'put the bones in whatever moves'],
    ['Fluke', 'carried the anchor'],
    ['Quill', 'wrote it down'],
    ['Echo', 'found the voices'],
    ['Toll', 'rang the bells'],
    ['Gaff', 'saw to the wounds'],
    ['Plumb', 'said when it was not true'],
    ['Ledger', 'kept your place'],
    ['Slipway', 'got it out of the yard'],
  ],
  THANKS: [],
  credits() {
    if (this.rolling) return this.rolling;
    return (this.rolling = new Promise(done => {
      const e = document.createElement('div');
      e.className = 'credits';
      e.innerHTML = `<div class="roll">${MARK()}<p class="tag">One night, the sea rose into the sky.</p>${this.CREW.map(([n, w]) => `<section><h3>${LET(n)}</h3><p>${esc(w)}</p></section>`).join('')}<section class="hands"><p>Every model, every sound, every note of music and every letter was made for this game.</p></section>${this.THANKS.map(t => `<section><p>${esc(t)}</p></section>`).join('')}<section class="last"><p>One pull means “more rope”.<br>Two pulls mean “talk to me”.<br>Three pulls mean “pull me up”.</p></section></div><button class="alt off">Go up</button>`;
      const roll = e.firstChild,
        b = e.lastChild;
      let y = 0,
        last = 0,
        drag = null,
        over = false;
      const end = () => {
          if (over) return;
          over = true;
          this.rolling = null;
          this.sub(null);
          this.fade(1, 0);
          Layer.close(e);
          this.dawn();
          done();
        },
        step = t => {
          if (over) return;
          requestAnimationFrame(step);
          const dt = min(0.05, last ? (t - last) / 1000 : 0);
          last = t;
          if (!drag) y += dt * Stage.h * 0.042;
          y = clamp(y, 0, roll.offsetHeight + Stage.h * 0.2);
          roll.style.transform = `translateY(${(Stage.h - y).toFixed(1)}px)`;
          if (y >= roll.offsetHeight + Stage.h * 0.2) end();
        };
      e.addEventListener('pointerdown', ev => {
        drag = Stage.pt(ev)[1];
        b.classList.remove('off');
      });
      e.addEventListener('pointermove', ev => {
        if (drag === null) return;
        const q = Stage.pt(ev)[1];
        y -= q - drag;
        drag = q;
      });
      for (const n of ['pointerup', 'pointercancel']) e.addEventListener(n, () => (drag = null));
      b.addEventListener('click', end);
      setTimeout(() => b.classList.remove('off'), 9000);
      Layer.open(e, { back: () => (b.classList.contains('off') ? b.classList.remove('off') : end()) });
      document.body.classList.add('nighted');
      requestAnimationFrame(step);
    }));
  },
});
Bus.on('heading', d => UI.el && UI.fork(d && d.options));
for (const ev of ['headingClosed', 'region', 'restart', 'title']) Bus.on(ev, () => UI.el && UI.fork(null));
Bus.on('cue', async c => {
  if (!c) return;
  if (c.id === 'askDark') {
    await UI.snuff();
    // whoever puts the light out for real may take a moment over it; the story goes on by itself if nobody does
    setTimeout(() => typeof Story !== 'undefined' && Story.holds && Story.holds.dark && Story.cue('dark'), 1400);
  }
  if (c.id === 'credits') {
    await UI.credits();
    document.body.classList.remove('nighted');
    Save.leave('end');
    G.restart();
  }
});
// a line of story under the bar while the game is fetched
document.addEventListener('DOMContentLoaded', () => {
  const p = document.querySelector('#load p');
  if (!p || typeof Story === 'undefined' || !Story.little) return;
  const e = document.createElement('em');
  e.textContent = Story.little('load');
  p.after(e);
  const t = setInterval(() => {
    if (!e.isConnected) return clearInterval(t);
    e.classList.add('off');
    setTimeout(() => {
      e.textContent = Story.little('load');
      e.classList.remove('off');
    }, 700);
  }, 5200);
});

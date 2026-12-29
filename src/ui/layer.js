// ───────────────────────── layers: cards and screens over the game, for a thumb, a mouse, keys or a pad ─────────────────────────
// One stack. The top layer has the keys and the pad; everything under it is asleep. A card is a small question; a screen fills the stage.
const Layer = {
  stack: [],
  waiting: [],
  get top() {
    return this.stack[this.stack.length - 1] || null;
  },
  // el is any element; back() is what Escape, B and the back button do (nothing if it may not be left)
  open(el, { back = null, focus = null, under = null } = {}) {
    if (document.pointerLockElement) document.exitPointerLock?.();
    const root = $('#layers');
    const was = document.activeElement;
    for (const l of this.stack) {
      l.el.inert = true;
      if (!el.classList.contains('veil')) l.el.classList.add('under');
    }
    const l = { el, back, focus, was: was && was !== document.body ? was : null };
    this.stack.push(l);
    if (under) root.insertBefore(el, under);
    else root.appendChild(el);
    document.body.classList.add('layered');
    el.classList.add('in');
    const f = typeof focus === 'string' ? el.querySelector(focus) : focus;
    if (f && Input.dev !== 'touch') f.focus({ preventScroll: true });
    this.poll();
    return l;
  },
  close(el) {
    const i = this.stack.findIndex(l => l.el === el);
    if (i < 0) return;
    const [l] = this.stack.splice(i, 1);
    const is = c => el.classList.contains(c);
    if (is('scr') && !is('held') && !is('fin')) UI.tick(is('booked') || is('charted') ? 'fold' : 'shut');
    el.classList.remove('in');
    el.classList.add('out');
    el.inert = true;
    setTimeout(() => el.remove(), 320);
    if (this.top) {
      this.top.el.inert = false;
      this.top.el.classList.remove('under');
    } else document.body.classList.remove('layered');
    if (l.was && l.was.isConnected && Input.dev !== 'touch') l.was.focus({ preventScroll: true });
    this.quiet();
  },
  // things that may wait until the title is standing there with nothing over it
  whenQuiet(f) {
    this.waiting.push(f);
    this.quiet();
  },
  quiet() {
    if (this.waiting.length && !this.top && G.mode === 'title' && !UI.el.title.classList.contains('off')) this.waiting.shift()();
  },
  // a card: { title, say, body (html), acts: [{ t, f, main, stay }], back, cls }. Buttons close it unless `stay`.
  // turn() puts other words on the same card
  card(o) {
    const e = document.createElement('div'),
      card = document.createElement('div'),
      close = () => this.close(e),
      // leaving a card always closes it; back: null means it may not be left
      leave = f => (f === null ? null : () => (close(), f && f()));
    e.className = 'veil';
    card.setAttribute('role', 'dialog');
    card.setAttribute('aria-modal', 'true');
    e.appendChild(card);
    const turn = ({ title, say, body = '', acts = [], back, cls = o.cls || '' }) => {
      card.className = 'card neat ' + cls;
      card.setAttribute('aria-label', title);
      card.innerHTML = `<div class="wrds"><h3>${LET(title)}</h3>${say ? `<p class="say">${say}</p>` : ''}${body ? `<div class="body">${body}</div>` : ''}</div>${acts.length ? '<div class="acts"></div>' : ''}`;
      if (cls === 'newer') {
        e.classList.add('release');
        const pane = card.querySelector('.wrds');
        pane.tabIndex = 0;
        pane.setAttribute('role', 'region');
        pane.setAttribute('aria-label', 'Update details');
        // Keyboard and pad share the arrow handler. Leave the scroll pane at
        // either end so focus can still reach the action buttons.
        pane.steer = (dx, dy) => this.scroll(pane, dy);
      }
      if (cls === 'bearings') e.classList.add('directions');
      const box = card.querySelector('.acts');
      for (const a of acts) {
        const b = document.createElement('button');
        b.className = a.main ? 'go' : 'alt';
        b.innerHTML = a.main ? LET(a.t) : `<span>${a.t}</span>`;
        b.addEventListener('click', ev => {
          ev.stopPropagation();
          UI.tick(a.f || a.main ? '' : 'back');
          if (!a.stay) close();
          if (a.f) a.f();
        });
        box.appendChild(b);
      }
      const l = this.stack.find(l => l.el === e);
      if (l) {
        l.back = leave(back);
        if (box && Input.dev !== 'touch') box.firstChild.focus({ preventScroll: true });
      }
    };
    turn(o);
    this.open(e, { back: leave(o.back), focus: '.acts button' });
    return { el: e, close, turn };
  },
  // a list hung on a line: the pearl goes where you are
  hang(box) {
    const at = b => {
      box.querySelectorAll('.at').forEach(q => q.classList.remove('at'));
      b.classList.add('at');
      box.style.setProperty('--y', b.offsetTop + b.offsetHeight / 2 + 'px');
    };
    for (const ev of ['focusin', 'pointerover', 'pointerdown'])
      box.addEventListener(ev, e => {
        const b = e.target.closest('button');
        if (b && box.contains(b)) at(b);
      });
    requestAnimationFrame(() => box.querySelector('button') && at(box.querySelector('.at') || box.querySelector('button')));
  },
  scroll(pane, dy) {
    if (!dy || pane.scrollHeight <= pane.clientHeight) return false;
    const before = pane.scrollTop;
    pane.scrollTop += dy * pane.clientHeight * 0.75;
    return pane.scrollTop !== before;
  },
  // a mouse passes over something that can be chosen. Keys and the pad say so themselves (move)
  passing(e) {
    const b = e.pointerType === 'mouse' && e.target.closest ? e.target.closest('button') : null;
    if (b === this.over) return;
    this.over = b;
    if (b && !b.disabled && this.root()?.contains(b)) UI.tick(1);
  },
  // ── moving about without a pointer
  items(root) {
    return [...root.querySelectorAll('button,a[href],input,select,[tabindex="0"]')].filter(
      e => !e.disabled && e.offsetParent && !e.closest('[hidden],.off,[inert]'),
    );
  },
  root() {
    return this.top ? this.top.el : G.mode === 'title' ? UI.el.title : null;
  },
  move(dx, dy) {
    const root = this.root();
    if (!root) return false;
    const all = this.items(root),
      a = root.contains(document.activeElement) ? document.activeElement : null;
    if (!all.length) return false;
    document.body.classList.add('nav');
    if (!a) {
      (root.querySelector('[data-first]') || all[0]).focus();
      return true;
    }
    if (a.steer && a.steer(dx, dy)) return true; // the chart is moved, not left; Tab or B leaves it
    if (a.type === 'range' && dx) {
      a.value = +a.value + dx * (+a.step || 1) * (a.dataset.jump || 1);
      a.dispatchEvent(new Event('input', { bubbles: true }));
      return true;
    }
    const m = Stage.box(a);
    let best = null,
      bs = 1e9;
    for (const e of all) {
      if (e === a) continue;
      const q = Stage.box(e),
        // from edge to edge along the way asked for, from middle to middle across it
        along = dx ? (dx > 0 ? q.x - (m.x + m.w) : m.x - (q.x + q.w)) : dy > 0 ? q.y - (m.y + m.h) : m.y - (q.y + q.h),
        mid = dx ? (q.x + q.w / 2 - m.x - m.w / 2) * dx : (q.y + q.h / 2 - m.y - m.h / 2) * dy,
        side = dx ? abs(q.y + q.h / 2 - m.y - m.h / 2) - (dx ? min(q.h, m.h) / 2 : 0) : max(0, max(q.x - (m.x + m.w), m.x - (q.x + q.w)));
      if (mid <= 2 || along < -min(dx ? q.w : q.h, dx ? m.w : m.h) * 0.6) continue;
      const s = max(0, along) + max(0, side) * 2.5;
      if (s < bs) {
        bs = s;
        best = e;
      }
    }
    if (!best) return true;
    best.focus({ preventScroll: true });
    best.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    UI.tick(1);
    return true;
  },
  ok() {
    const root = this.root(),
      a = document.activeElement;
    if (!root) return false;
    if (this.top && this.top.keep && !this.items(root).length) return (this.top.keep(), true);
    if (a && root.contains(a) && a !== root) a.click();
    else {
      const f = root.querySelector('[data-first]') || this.items(root)[0];
      if (!f) return false;
      if (this.top) f.focus();
      else f.click();
    }
    return true;
  },
  back() {
    const t = this.top;
    if (!t) return false;
    if (t.back) {
      UI.tick('back');
      t.back();
    }
    return true;
  },
  key(c) {
    if (!this.root()) return false;
    const d = {
      ArrowUp: [0, -1],
      ArrowDown: [0, 1],
      ArrowLeft: [-1, 0],
      ArrowRight: [1, 0],
      KeyW: [0, -1],
      KeyS: [0, 1],
      KeyA: [-1, 0],
      KeyD: [1, 0],
    }[c];
    if (d) return this.move(d[0], d[1]);
    if (c === 'Enter' || c === 'Space' || c === 'KeyE') return this.ok();
    if (c === 'Escape' || c === 'KeyP') return this.back();
    if (c === 'Tab') return false;
    return !!this.top;
  },
  // the pad is read here while a layer is open, because the game itself may be standing still
  poll() {
    if (this.polling) return;
    this.polling = 1;
    let was = [1, 1, 1, 1],
      next = 0;
    const f = t => {
      if (!this.root()) {
        this.polling = 0;
        return;
      }
      requestAnimationFrame(f);
      let g = null;
      try {
        g = [...(navigator.getGamepads ? navigator.getGamepads() : [])].find(p => p && p.connected);
      } catch (e) {}
      if (!g) return;
      const b = [0, 1, 9, 3].map(i => (g.buttons[i] && g.buttons[i].pressed ? 1 : 0)),
        on = i => g.buttons[i] && g.buttons[i].pressed,
        x = on(14) ? -1 : on(15) ? 1 : abs(g.axes[0]) > 0.55 ? sign(g.axes[0]) : 0,
        y = on(12) ? -1 : on(13) ? 1 : abs(g.axes[1]) > 0.55 ? sign(g.axes[1]) : 0;
      if (x || y || b.some(Boolean)) Input.device('pad');
      if (x || y) {
        if (t > next) {
          next = t + (next ? 130 : 380);
          abs(x) > abs(y) ? this.move(x, 0) : this.move(0, y || 0);
        }
      } else next = 0;
      if (b[0] && !was[0]) this.ok();
      if ((b[1] && !was[1]) || (b[2] && !was[2])) this.back();
      was = b;
      Input.padPrev = g.buttons.map(q => q.pressed); // so a press here is not a blow when the layer closes
    };
    requestAnimationFrame(f);
  },
};
addEventListener('pointerover', e => Layer.passing(e), { passive: true });

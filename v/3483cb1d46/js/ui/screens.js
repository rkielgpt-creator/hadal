// ───────────────────────── screens: the title, the three descents, the first questions, settings, held breath ─────────────────────────
Object.assign(UI, {
  // ───── a screen: { title, say, cls, foot (html), back, build(main, el) }. Answers { el, main, close }
  screen({ title, say = '', cls = '', foot = '', back, build, focus, leave = 'Back' }) {
    const e = document.createElement('section');
    e.className = 'scr ' + cls;
    e.setAttribute('role', 'dialog');
    e.setAttribute('aria-label', title);
    e.innerHTML = `<header><h2>${LET(title)}</h2>${say ? `<p>${say}</p>` : ''}</header><div class="main"></div><footer><button class="back">${ico('back')}<span>${leave}</span></button>${foot}</footer>`;
    const main = e.querySelector('.main'),
      s = { el: e, main, close: () => Layer.close(e) },
      out = () => (back ? back(s) : s.close());
    e.querySelector('.back').addEventListener('click', () => {
      this.tick();
      out();
    });
    if (build) build(main, s);
    Layer.open(e, { back: out, focus: focus || '.main button, .main input, .back' });
    return s;
  },
  // ───────────────────────── title ─────────────────────────
  titleHtml: () =>
    `<div id="title" class="lay off">${MARK()}<p class="tag">The sea did not drain. It rose.</p><div class="menu"><button class="go" id="go" data-first></button><p class="on" id="on"></p><div class="three">${[
      ['fresh', 'begin', 'New descent'],
      ['lines', 'kept', 'Descents'],
      ['sets', 'gear', 'Settings'],
      ['turn', 'turn', 'Turn'],
      ['quit', 'close', 'Leave'],
    ]
      .map(([id, i, t]) => `<button class="sq" id="${id}">${ico(i)}<span>${t}</span></button>`)
      .join('')}</div></div></div>`,
  titleOn(on) {
    const met = f => (Opt.get('met') ? f() : this.meet(f));
    on('go', () => met(() => this.start()));
    on('fresh', () => met(() => this.newDescent()));
    on('lines', () => this.descents());
    on('sets', () => this.settings());
    on('turn', () => this.turn());
    on('quit', () => HOST.quit());
    $('#quit').hidden = !(window.HOST && HOST.quit);
    Bus.on('saves', () => this.saves());
    this.saves();
    // a copy may be dropped on the page, opened by the system, or handed over by our own app
    addEventListener('dragover', e => e.preventDefault());
    addEventListener('drop', e => {
      e.preventDefault();
      const f = e.dataTransfer && e.dataTransfer.files[0];
      if (f) this.openCopy(f);
    });
    if (window.launchQueue)
      launchQueue.setConsumer(p => {
        if (p.files && p.files[0]) p.files[0].getFile().then(f => this.openCopy(f));
      });
    if (window.HOST) HOST.onfile = (name, text) => this.openCopy(new File([text], name));
  },
  title(v) {
    this.vis('title', v);
    if (v && !this.begun) {
      this.begun = 1;
      Opt.start();
    }
    if (v) {
      this.hud(0);
      this.fade(0, 1600);
      this.vis('kept', 0);
      this.saves();
      Layer.poll();
      setTimeout(() => Layer.quiet(), 900);
    }
    this.touchLive();
  },
  // what the title offers follows from what is kept
  saves() {
    const b = Save.best(),
      s = Save.slots[b];
    this.el && (this.el.go.innerHTML = LET(s ? 'Continue' : 'Descend'));
    const q = i => $('#' + i);
    q('go').innerHTML = LET(s ? 'Continue' : 'Descend');
    q('fresh').hidden = !s;
    const dry = Save.cups.length && !Save.lasting; // nothing here outlives the page
    q('on').textContent =
      (s ? this.where(s) + '. ' + this.spent(s) + '. ' : '') + (dry ? 'This browser keeps nothing: take a copy before you go.' : '');
    q('on').hidden = !s && !dry;
    if (this.redraw) this.redraw();
  },
  times: n => ['never', 'once', 'twice', 'three times', 'four times', 'five times', 'six times', 'seven times'][n] || n + ' times',
  where: s => (s.card && s.card.place) || 'Somewhere below',
  spent(s) {
    const m = round((s.secs || 0) / 60);
    return m < 1 ? 'Only just begun' : m < 60 ? (m === 1 ? 'One minute' : m + ' minutes') : `${floor(m / 60)} h ${m % 60} min`;
  },
  when(t) {
    const d = new Date(t),
      day = x => new Date(x).setHours(0, 0, 0, 0),
      n = round((day(Date.now()) - day(t)) / 864e5),
      hm = d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    return n < 1
      ? `Today, ${hm}`
      : n < 2
        ? `Yesterday, ${hm}`
        : d.toLocaleDateString([], { day: 'numeric', month: 'long', year: n > 300 ? 'numeric' : undefined });
  },
  // start() goes on where the light was left if it can, otherwise it begins. start(true) always begins; start(true, i) in place i
  start(fresh, i, seed) {
    if (G.mode !== 'title') return;
    const b = i === undefined ? Save.best() : i;
    Snd.unlock();
    this.tick();
    if (!fresh && b >= 0 && Save.resume(b)) G.resume();
    else {
      const e = Save.empty();
      World.nextSeed = seed;
      try {
        Save.begin(i !== undefined ? i : e >= 0 ? e : max(0, Save.best()));
      } finally {
        World.nextSeed = undefined;
      }
      G.begin();
    }
  },
  newDescent() {
    if (Save.empty() >= 0) return this.start(true, Save.empty());
    this.descents('new');
  },
  labels() {
    if (!this.el) return;
    const thumb = matchMedia('(pointer:coarse)').matches,
      tall = document.documentElement.clientWidth < document.documentElement.clientHeight;
    this.el.turn.hidden = !(thumb && tall);
    this.el.turn.lastChild.textContent = Stage.rot ? 'Upright' : 'Sideways';
  },
  turn() {
    Stage.rot = !Stage.rot;
    App.resize();
    this.labels();
    this.lay();
  },
  // ───────────────────────── the three descents, and copies of them ─────────────────────────
  // why: undefined to look after them, 'new' to choose the one a new descent replaces, { body } to place a copy that was brought in
  descents(why) {
    const placing = why && why.body,
      choosing = why === 'new' || placing;
    const S = this.screen({
      title: placing ? 'Where shall it go' : choosing ? 'Make room' : 'Three descents',
      say: placing
        ? `The copy: ${esc(this.where(why.body))}, ${this.spent(why.body).toLowerCase()}. Choose the descent it takes the place of.`
        : choosing
          ? 'All three lines are down. Choose the one to pull up for good.'
          : 'What you have lit is kept here, on this device.',
      cls: 'descents',
      back: s => {
        this.redraw = null;
        s.close();
      },
    });
    const draw = () => {
      const best = Save.best(), value = S.main.querySelector('.seedbox input')?.value || '';
      S.main.innerHTML = `${Save.lasting || choosing ? '' : '<p class="warn">This browser is not keeping anything once the page is closed. Take a copy before you go.</p>'}${placing ? '' : `<label class="seedbox"><span>New descent seed<small>Leave blank for a new sea. Your choices shape the roads.</small></span><input type="text" inputmode="numeric" autocomplete="off" maxlength="10" placeholder="Random" aria-label="New descent seed"></label>`}<div class="kept">${Save.slots
        .map((s, i) =>
          s
            ? `<div><button class="slot ${i === best && !choosing ? 'at' : ''}" data-i="${i}"><div class="pic"${s.card && s.card.pic ? ` style="background-image:url(${s.card.pic})"` : ''}></div><b>${esc(this.where(s))}</b><span>${this.spent(s)}${s.card && s.card.deaths ? `, drowned ${this.times(s.card.deaths)}` : ''}</span><span>${this.when(s.at)}${Number.isInteger(s.parts?.world?.[1]?.shoal?.seed) ? ' · Seed ' + s.parts.world[1].shoal.seed : ''}</span></button>${choosing ? '' : `<div class="do"><button class="alt" data-do="copy" data-i="${i}">Keep a copy</button><button class="alt" data-do="gone" data-i="${i}">Let it go</button></div>`}</div>`
            : `<button class="slot none" data-i="${i}"><div class="pic">${ico('begin')}</div><b>No line is down here</b><span>${choosing ? '' : 'Begin a new descent'}</span></button>`,
        )
        .join('')}</div>${
        choosing
          ? ''
          : `<div class="copies"><button data-do="open">${ico('open')}<b>Open a copy</b><span>Go on from a .hadal file, made here or on another device.</span></button>${Carry.can ? `<button data-do="whole">${ico('whole')}<b>Take the whole game with you</b><span>One file with the game and your descents inside it. Open it on any computer and press Continue.</span></button>` : ''}</div>`
      }`;
      const field = S.main.querySelector('.seedbox input');
      if (field) {
        field.value = value;
        field.addEventListener('keydown', e => {
          if (e.code === 'Enter') field.blur();
          if (e.code !== 'Escape' && e.code !== 'Tab') e.stopPropagation();
        });
      }
    };
    draw();
    this.redraw = () => S.el.isConnected && !S.el.classList.contains('out') && draw();
    S.main.addEventListener('click', e => {
      const b = e.target.closest('button');
      if (!b) return;
      const i = +b.dataset.i,
        s = Save.slots[i],
        d = b.dataset.do;
      this.tick();
      if (d === 'open') return this.pickCopy();
      if (d === 'whole') return this.handOut(() => Carry.whole('all'), 'whole');
      if (d === 'copy') return this.handOut(() => Carry.file(i));
      if (d === 'gone')
        return this.sure(
          'Let it go',
          `${esc(this.where(s))}, ${this.spent(s).toLowerCase()}. It cannot be brought back unless you have a copy.`,
          'Let it go',
          'Keep it',
          () => Save.forget(i),
        );
      const away = f => {
        this.redraw = null;
        S.close();
        f();
      };
      if (placing)
        return s
          ? this.sure('Take its place', `${esc(this.where(s))} will be gone for good.`, 'Replace it', 'Not that one', () =>
              away(() => this.goOn(i, why.body)),
            )
          : away(() => this.goOn(i, why.body));
      const value = S.main.querySelector('.seedbox input')?.value.trim() || '';
      const seed = value === '' ? undefined : Number(value);
      if ((choosing || !s) && value && (!/^\d{1,10}$/.test(value) || seed > 4294967295)) {
        return Layer.card({ title: 'New descent seed', say: 'Enter a whole number from 0 to 4294967295, or leave it blank.', acts: [{ t: 'Back', f: () => {} }] });
      }
      if (choosing)
        return s
          ? this.sure(
              'Pull it up',
              `${esc(this.where(s))}, ${this.spent(s).toLowerCase()}. It will be gone for good.`,
              'Begin a new descent',
              'Not that one',
              () => away(() => this.start(true, i, seed)),
            )
          : away(() => this.start(true, i, seed));
      away(() => (s ? this.start(false, i) : this.start(true, i, seed)));
    });
  },
  sure: (title, say, yes, no, f) =>
    Layer.card({
      title,
      say,
      acts: [{ t: yes, main: 1, f }, { t: no }],
    }),
  // hands a file over. Phones want the share sheet to follow straight from a tap, so if making the file took too long one more tap is asked for
  async handOut(make, big) {
    let f = null;
    const wait = big ? Layer.card({ title: 'Packing', say: 'The whole game goes into one file. A moment.', acts: [], back: null }) : null;
    try {
      f = await make();
    } catch (e) {}
    if (wait) wait.close();
    if (!f)
      return Layer.card({ title: 'That did not work', say: 'The file could not be made. Nothing was lost.', acts: [{ t: 'All right', main: 1 }] });
    const told = r => {
      if (r === 'saved') this.told('It is with your downloads', f.name);
      if (r === 'shared') this.told('Sent', f.name);
      if (r === 'tap') ask();
    };
    const ask = () =>
      Layer.card({
        title: 'Ready',
        say: esc(f.name) + (big ? `, ${round(f.size / 1e6)} MB` : ''),
        acts: [{ t: 'Send it', main: 1, f: async () => told(await Carry.give(f)) }, { t: 'Not now' }],
      });
    const r = await Carry.give(f);
    told(r);
  },
  told: (title, say) => Layer.card({ title, say: esc(say), acts: [{ t: 'Good', main: 1 }] }),
  pickCopy() {
    const i = document.createElement('input');
    i.type = 'file'; // no filter: phones grey out endings they do not know
    i.addEventListener('change', () => i.files[0] && this.openCopy(i.files[0]));
    i.click();
  },
  async openCopy(f) {
    const r = await Carry.read(f);
    if (!r.body) return Layer.card({ title: 'It will not open', say: Carry.WHY[r.why], acts: [{ t: 'All right', main: 1 }] });
    if (G.mode === 'play') await Save.now('copy');
    const b = r.body,
      same = Save.slots.findIndex(s => s && s.run === b.run),
      free = Save.empty();
    if (same >= 0) {
      const s = Save.slots[same];
      if ((s.secs || 0) > (b.secs || 0) + 5)
        return this.sure(
          'You have gone further',
          `Here: ${esc(this.where(s))}, ${this.spent(s).toLowerCase()}. The copy: ${esc(this.where(b))}, ${this.spent(b).toLowerCase()}.`,
          'Go back to the copy',
          'Keep going from here',
          () => this.goOn(same, b),
        );
      return this.goOn(same, b);
    }
    if (free >= 0) return this.goOn(free, b);
    this.descents({ body: b });
  },
  // puts a copy in place i and stands you exactly where it was made
  async goOn(i, b) {
    await Save.put(i, b);
    while (Layer.top) Layer.close(Layer.top.el);
    this.redraw = null;
    App.paused = false;
    document.body.classList.remove('held');
    Save.live = -1;
    Snd.unlock();
    if (Save.resume(i)) G.resume();
  },
  // ───────────────────────── before the first descent: sound, and hands ─────────────────────────
  meet(then) {
    const thumbs = matchMedia('(pointer:coarse)').matches,
      phone = l =>
        `<svg viewBox="0 0 120 60" class="hands"><rect x="2" y="2" width="116" height="56" rx="8"/><circle cx="${l ? 24 : 96}" cy="38" r="12"/><circle cx="${l ? 24 : 96}" cy="38" r="5" class="f"/><circle cx="${l ? 92 : 28}" cy="26" r="7" class="g"/><circle cx="${l ? 104 : 16}" cy="42" r="6"/><circle cx="${l ? 84 : 36}" cy="44" r="6"/></svg>`;
    const S = this.screen({
      title: 'Before you go',
      cls: 'meet',
      leave: 'Not yet',
      foot: `<button class="go">${LET('Go down')}</button>`,
      focus: '.go',
      build: m => {
        m.innerHTML = `<div class="ask"><h3>Sound</h3><div class="pick two"><button data-k="mute" data-v="0">${ico('ear')}<span>With sound<small>Best with something in your ears</small></span></button><button data-k="mute" data-v="1">${ico('hush')}<span>Quiet<small>Every word is written out</small></span></button></div></div>${
          thumbs
            ? `<div class="ask"><h3>Which thumb walks?</h3><div class="pick two"><button data-k="hand" data-v="right">${phone(1)}<span>The left<small>The right one strikes</small></span></button><button data-k="hand" data-v="left">${phone(0)}<span>The right<small>The left one strikes</small></span></button></div></div>`
            : `<div class="ask"><h3>Your hands</h3>${this.hands()}</div>`
        }<p class="small">All of this can be changed later, in Settings.</p>`;
        const mark = () => m.querySelectorAll('[data-k]').forEach(b => b.setAttribute('aria-checked', String(Opt.get(b.dataset.k)) === b.dataset.v));
        m.addEventListener('click', e => {
          const b = e.target.closest('[data-k]');
          if (!b) return;
          Opt.set(b.dataset.k, b.dataset.k === 'mute' ? +b.dataset.v : b.dataset.v);
          Snd.unlock();
          this.tick();
          mark();
        });
        mark();
      },
    });
    S.el.querySelector('.go').addEventListener('click', () => {
      Opt.set('met', 1);
      S.close();
      then();
    });
  },
  // what each hand does, for whatever is being held
  hands() {
    const d = Input.dev === 'pad' ? 'pad' : Input.touch ? 'touch' : 'key',
      K = a => Opt.cap(Opt.code[a]),
      P = b => this.pad(b),
      left = Opt.get('hand') === 'left',
      rows = {
        touch: [
          [null, 'Walk', `${left ? 'Right' : 'Left'} thumb. Hold it at the edge to run`],
          [null, 'Look around', `${left ? 'Left' : 'Right'} thumb, anywhere on that side`],
        ],
        pad: [
          [null, 'Walk', 'Left stick'],
          [null, 'Look around', 'Right stick'],
          [null, 'Run', `Hold ${P('B')}`],
        ],
        key: [
          [null, 'Walk', ['fore', 'left', 'back', 'right'].map(K).join(' ')],
          [null, 'Look around', 'Mouse'],
          [null, 'Run', K('run')],
        ],
      }[d].concat(
        [
          ['atk', 'Strike. Three blows chain', P('RB'), 'Left click'],
          ['heavy', 'Drop the anchor. Hold to charge', P('RT'), 'Right click'],
          ['roll', 'Roll through a swing', P('B'), K('roll')],
          ['flare', 'Raise the lantern as a blow lands', P('LB'), K('flare')],
          ['cast', 'Throw the anchor, and haul', P('LT'), K('cast')],
          ['heal', 'Drink the light to mend', P('X'), K('heal')],
          ['lock', 'Watch one foe', 'R3', K('lock')],
        ].map(([i, t, p, k]) => [i, t, d === 'pad' ? p : d === 'key' ? k : '']),
      );
    return `<ul class="moves">${rows.map(([i, t, h]) => `<li>${i ? `<span class="ico">${ico(i)}</span>` : `<span class="ico">${ico('hand')}</span>`}<b>${t}</b>${h ? `<span>${esc(h)}</span>` : ''}</li>`).join('')}</ul>`;
  },
  // ───────────────────────── held breath ─────────────────────────
  pause(v) {
    if (!v) return this.held && this.held.go();
    if (G.mode !== 'play' || App.paused || G.cine || (Layer.top && !document.body.classList.contains('talking'))) return;
    App.paused = true;
    Input.let();
    const c = Object.assign({}, ...Object.values(Save.parts).map(p => (p.card ? p.card() : {})));
    document.body.classList.add('held');
    try {
      document.exitPointerLock();
    } catch (e) {}
    Snd.pause(true);
    if (Save.live >= 0) {
      Save.pic = this.picture() || Save.pic;
      Save.now('held');
    }
    const go = () => {
      this.held = null;
      S.close();
      App.paused = false;
      App.last = performance.now();
      document.body.classList.remove('held');
      Snd.pause(false);
    };
    const S = this.screen({
      title: 'Held breath',
      say: esc(c.place || ''),
      cls: 'held',
      back: go,
      foot: `<button class="go">${LET('Go on')}</button>`,
      focus: '.go',
      build: m => {
        const list = [
          this.chart && ['The chart', () => this.chart()],
          this.book && ['The book', () => this.book()],
          ['What the hands do', () => this.screen({ title: 'Your hands', build: q => (q.innerHTML = this.hands()) })],
          ['Settings', () => this.settings()],
          [
            'Leave',
            () => this.sure('Leave the line', 'Your place is kept. It will be here, exactly as it is.', 'Leave', 'Stay', leave),
            'Your place is kept',
          ],
        ].filter(Boolean);
        m.innerHTML = `${this.carried()}<nav class="hang">${list.map(([t, , s]) => `<button><span>${t}</span></button>`).join('')}</nav><p class="since"></p>`;
        [...m.querySelectorAll('.hang button')].forEach((b, i) =>
          b.addEventListener('click', () => {
            this.tick();
            list[i][1]();
          }),
        );
        Layer.hang(m.querySelector('.hang'));
        const bits = [this.spent({ secs: Save.secs }) + ' below'];
        if (c.fathom) bits.unshift(c.fathom + ' fathom');
        if (c.deaths) bits.push(`drowned ${this.times(c.deaths)}`);
        m.querySelector('.since').textContent = bits.join(', ') + '.';
      },
    });
    const leave = async () => {
      this.fade(1, 400);
      await Save.leave('left');
      setTimeout(() => {
        go();
        this.fade(1, 0);
        G.restart();
      }, 420);
    };
    S.el.querySelector('.go').addEventListener('click', () => {
      this.tick();
      go();
    });
    this.held = { go };
  },
  // what is tied to you, in a line or two
  carried() {
    if (typeof Growth === 'undefined') return '';
    const L = Growth.lv,
      W = Growth.worn.filter(id => id && Sinkers.defs[id]),
      up = Object.keys(L).filter(k => L[k]);
    if (!up.length && !W.length && !Growth.nacre) return '';
    return `<div class="carried"><p><span class="nc">${Growth.nacre}</span>${up.map(k => `<span>${Growth.stats[k].name} <b>${L[k]}</b></span>`).join('')}</p>${W.length ? `<ul>${W.map(id => `<li>${relic(id)}<span>${esc(Sinkers.defs[id].name)}<small>${esc(Sinkers.defs[id].rule)}</small></span></li>`).join('')}</ul>` : ''}</div>`;
  },
  // ───────────────────────── settings ─────────────────────────
  settings() {
    const pct = v => round(v * 100) + '%',
      size = v => (v < 0.95 ? 'Small' : v < 1.1 ? 'Usual' : v < 1.3 ? 'Large' : 'Largest');
    const thumb = matchMedia('(pointer:coarse)').matches;
    const F = {
      // [key, name, note, low, high, step, words for the value]
      slide: ([k, t, s, lo, hi, st, f = pct]) =>
        `<label class="row"><span>${t}${s ? `<small>${s}</small>` : ''}</span><output>${f(Opt.get(k))}</output><input type="range" data-k="${k}" min="${lo}" max="${hi}" step="${st}" value="${Opt.get(k)}" data-jump="${round((hi - lo) / st / 10) || 1}" aria-label="${t}"></label>`,
      lamp: ([k, t, s]) =>
        `<div class="row"><span>${t}${s ? `<small>${s}</small>` : ''}</span><button class="lamp" role="switch" data-k="${k}" aria-checked="${!!Opt.get(k)}" aria-label="${t}"><span>${Opt.get(k) ? 'On' : 'Off'}</span><i></i></button></div>`,
      pick: ([k, t, s, o]) =>
        `<div class="row long"><span>${t}${s ? `<small>${s}</small>` : ''}</span><div class="pick" role="radiogroup" aria-label="${t}">${o
          .map(
            ([v, n, d]) =>
              `<button role="radio" data-k="${k}" data-v='${JSON.stringify(v)}' aria-checked="${Opt.get(k) === v}"><span>${n}${d ? `<small>${d}</small>` : ''}</span></button>`,
          )
          .join('')}</div></div>`,
    };
    const fmt = {},
      sl = a => {
        fmt[a[0]] = a[6] || pct;
        return F.slide(a);
      };
    const parts = [
      [
        'How hard it is',
        F.pick([
          'ease',
          'Blows that reach you',
          'Nobody is keeping score. Change it whenever you like.',
          [
            [0, 'As written', 'It means to drown you'],
            [1, 'A lighter hand', 'A third less'],
            [2, 'Come and see', 'For the walk and the story'],
          ],
        ]),
        F.lamp(['help', 'The sea lets go a little', 'Each time you drown, the next try hurts slightly less.']),
        F.lamp(['hints', 'Tell me what my hands do', 'Short prompts as you learn.']),
      ],
      [
        'Sound',
        F.lamp(['mute', 'Quiet', 'No sound at all. Every word is written out.']),
        sl(['music', 'Music', '', 0, 1, 0.05]),
        sl(['effects', 'Everything else', 'Blows, water, footsteps.', 0, 1, 0.05]),
        sl(['voices', 'Voices', '', 0, 1, 0.05]),
        navigator.audioSession ? F.lamp(['loud', 'Even when the phone is on silent']) : '',
      ],
      [
        'Words',
        F.lamp(['subs', 'Show what is said']),
        sl(['subSize', 'Size of what is said', '', 0.8, 1.6, 0.1, size]),
        sl(['subBack', 'Shade behind it', '', 0, 1, 0.1]),
        '<div class="trial"><div class="sub"><p><span class="on">There you are. I’ve got your weight.</span></p></div></div>',
        sl(['text', 'Size of everything else', '', 0.85, 1.35, 0.05, size]),
      ],
      [
        'Picture',
        F.pick([
          'q',
          'Detail',
          '“By itself” adjusts detail as you play. Rich keeps full lighting, shadows and reflections.',
          [
            ['auto', 'By itself'],
            [0, 'Light'],
            [1, 'Middling'],
            [2, 'Rich'],
          ],
        ]),
        '<div class="relight" hidden></div>',
        F.lamp(['rate', 'Show frame rate', 'See frames per second during play.']),
        sl(['bright', 'Brightness', '', 0.7, 1.5, 0.05]),
        sl(['shake', 'Shaking', 'How far the view is thrown by a blow.', 0, 1, 0.1]),
        F.pick([
          'flash',
          'Flashes',
          '',
          [
            [1, 'As they are'],
            [0.4, 'Softer'],
            [0, 'None'],
          ],
        ]),
        F.pick([
          'wounds',
          'Wounds',
          'What a blow leaves behind.',
          [
            [2, 'All of it'],
            [1, 'Less'],
            [0, 'None'],
          ],
        ]),
      ],
      [
        'Hands',
        sl(['cam', 'How fast you look around', '', 0.3, 2.2, 0.1]),
        F.lamp(['invertY', 'Up is down', 'Looking up and down, turned about.']),
        F.lamp(['invertX', 'Left is right', 'Looking left and right, turned about.']),
        F.lamp(['follow', 'The view turns with you', 'It swings round slowly as you walk.']),
        F.pick([
          'charge',
          'Charging the anchor',
          '',
          [
            ['hold', 'Hold, then let go'],
            ['tap', 'Tap once, tap again'],
          ],
        ]),
        F.pick([
          'run',
          'Running',
          '',
          [
            ['hold', thumb ? 'Hold at the edge' : 'While held'],
            ['tap', thumb ? 'Flick to the edge twice' : 'Press once, press again'],
          ],
        ]),
        thumb
          ? F.pick([
              'hand',
              'Which thumb walks',
              '',
              [
                ['right', 'The left'],
                ['left', 'The right'],
              ],
            ]) +
            sl(['btn', 'Size of the buttons', '', 0.8, 1.3, 0.05]) +
            sl(['btnSee', 'How plainly they show', '', 0.25, 1, 0.05]) +
            F.lamp(['aim', 'Watch the nearest foe by yourself'])
          : '',
        F.lamp(['buzz', 'Blows you can feel', 'Where the device can shake.']),
        thumb
          ? ''
          : `<div class="row long"><span>Keys<small>Press one, then the key you want instead.</small></span><div class="keyset"></div></div>`,
      ],
    ];
    this.screen({
      title: 'Settings',
      cls: 'set',
      build: (m, S) => {
        m.innerHTML =
          parts.map(([t, ...r]) => `<section><h3>${LET(t)}</h3>${r.join('')}</section>`).join('') +
          '<section class="about"></section>';
        // on a wide screen the headings stand on the left
        const nav = document.createElement('nav');
        nav.className = 'hang index';
        nav.innerHTML = parts.map(([t]) => `<button><span>${t}</span></button>`).join('');
        S.el.querySelector('header').appendChild(nav);
        Layer.hang(nav);
        nav.addEventListener('click', e => {
          const i = [...nav.children].indexOf(e.target.closest('button'));
          if (i < 0) return;
          this.tick();
          m.scrollTo({ top: m.children[i].offsetTop - m.offsetTop, behavior: 'smooth' });
        });
        const lighting = () => {
          const note = m.querySelector('.relight');
          note.hidden = App.q === R.q;
          if (note.hidden) return;
          note.textContent = 'Resolution changed. The new lighting and shadows take effect when you reopen Hadal.';
          if (G.mode === 'title' && Save.live < 0 && Save.lasting) {
            const b = document.createElement('button');
            b.className = 'alt';
            b.textContent = 'Restart to apply';
            b.addEventListener('click', () => {
              if (G.mode === 'title' && Save.live < 0) location.reload();
            });
            note.appendChild(b);
          }
        };
        lighting();
        const k01 = i => i.style.setProperty('--k', (i.value - i.min) / (i.max - i.min));
        m.querySelectorAll('input[type=range]').forEach(k01);
        m.addEventListener('input', e => {
          const i = e.target,
            k = i.dataset.k;
          if (!k) return;
          k01(i);
          i.parentElement.querySelector('output').textContent = fmt[k](+i.value);
          Opt.set(k, +i.value);
          if (/effects/.test(k)) this.tick();
        });
        m.addEventListener('click', e => {
          const b = e.target.closest('button[data-k]');
          if (!b) return;
          const k = b.dataset.k;
          if (b.dataset.v !== undefined) {
            Opt.set(k, JSON.parse(b.dataset.v));
            if (k === 'q') lighting();
            b.parentElement.querySelectorAll('button').forEach(q => q.setAttribute('aria-checked', q === b));
          } else {
            const v = Opt.get(k) ? 0 : 1;
            Opt.set(k, v);
            b.setAttribute('aria-checked', !!v);
            b.firstChild.textContent = v ? 'On' : 'Off';
          }
          this.tick();
        });
        const ks = m.querySelector('.keyset');
        if (ks) this.keyset(ks);
        this.about(m.querySelector('.about'));
      },
    });
  },
  keyset(box) {
    const draw = () =>
      (box.innerHTML = Object.keys(Opt.KEYS)
        .map(a => `<button data-a="${a}"><span>${Opt.KEYS[a][1]}</span><kbd>${esc(Opt.cap(Opt.code[a]))}</kbd></button>`)
        .join(''));
    draw();
    box.addEventListener('click', e => {
      const b = e.target.closest('button');
      if (!b) return;
      b.classList.add('wait');
      b.lastChild.textContent = '…';
      Input.catch = c => {
        Input.catch = null;
        if (c !== 'Escape') Opt.rebind(b.dataset.a, c);
        draw();
        const n = box.querySelector(`[data-a="${b.dataset.a}"]`);
        if (n) n.focus();
      };
    });
  },
  // the version, updates and what they brought (Slipway keeps the facts in `Update`)
  about(box) {
    const U = typeof Update !== 'undefined' ? Update : null,
      v = (U && U.version) || (window.VERSION && window.VERSION.name) || '';
    // the web app may offer a place on the Home Screen
    const home = window.Shell && Shell.home;
    if (!U && !v && !home) return box.remove();
    box.innerHTML = `<h3>${LET('This game')}</h3>${home ? `<div class="row"><span>Keep it close<small>With an icon of its own, and the whole screen to itself.</small></span><button class="alt home">${esc(home.t)}</button></div>` : ''}<div class="row"><span>Hadal${v ? `<small>Version ${esc(v)}</small>` : ''}</span>${U && U.check ? '<button class="alt">Check for updates</button>' : ''}</div>${
      U && U.past && U.past.length
        ? `<details class="past"><summary>What is new</summary>${U.past.map(p => `<h4>${esc(p.version)}${p.date ? `, ${esc(p.date)}` : ''}</h4><ul class="memo">${p.memo.map(t => `<li>${esc(t)}</li>`).join('')}</ul>`).join('')}</details>`
        : ''
    }`;
    if (home)
      box.querySelector('.home').addEventListener('click', () => {
        this.tick();
        home.f();
      });
    const b = box.querySelector('.alt:not(.home)'),
      s = box.querySelector('.row:last-of-type small');
    if (b)
      b.addEventListener('click', async () => {
        b.textContent = 'Looking…';
        b.disabled = true;
        const r = await Promise.resolve(U.check()).catch(() => 'offline');
        b.disabled = false;
        b.textContent = 'Check for updates';
        if (s)
          s.textContent =
            {
              none: `Version ${v}. There is nothing newer.`,
              offline: `Version ${v}. No connection just now.`,
              found: 'There is a new version. It is waiting on the title.',
              cannot: `Version ${v}. This copy cannot update itself.`,
            }[r] || `Version ${v}`;
      });
  },
  // Home. The player may keep exploring the same chart.
  end(o) {
    const m = floor(o.time / 60),
      s = floor(o.time % 60);
    this.bars(false);
    this.hud(0);
    this.touchLive();
    try {
      document.exitPointerLock();
    } catch (e) {}
    const S = this.screen({
      title: 'The line comes home',
      say: `Two weights on the line. A bell rings once under the water. You found ${G.did.sounded || 0} rooms in ${m ? m + (m === 1 ? ' minute ' : ' minutes ') : ''}${s} seconds${o.deaths ? `, and the sea kept you ${this.times(o.deaths)}` : ' without drowning'}. Your chart and lights remain.`,
      cls: 'fin',
      leave: 'To the title',
      foot: `<button class="go" id="again">${LET('Keep exploring')}</button>`,
      focus: '#again',
      back: () => {
        S.close();
        G.restart();
      },
    });
    S.el.querySelector('#again').addEventListener('click', () => {
      S.close();
      G.mode = 'play';
      G.frame(false);
      Snd.music('explore');
      Save.soon('explore');
    });
  },
});

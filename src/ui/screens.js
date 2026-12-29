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
      this.tick('back');
      out();
    });
    if (build) build(main, s);
    Layer.open(e, { back: out, focus: focus || '.main button, .main input, .back' });
    if (!/held|fin/.test(cls)) this.tick('open');
    return s;
  },
  // ───────────────────────── title ─────────────────────────
  titleHtml: () =>
    `<div id="title" class="lay off">${MARK()}<p class="tag">One night, the sea rose into the sky.</p><div class="menu"><button class="go" id="go" data-first></button><p class="on" id="on"></p><div class="three">${[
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
    on('go', () => met(() => (Save.best() >= 0 ? this.start() : this.outset(max(0, Save.empty())))));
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
      (s ? this.where(s) + '. ' + this.spent(s) + '. ' : '') + (dry ? 'Saves are temporary. Keep a copy before closing.' : '');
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
  // start() goes on where the light was left if it can, otherwise it begins. start(true) always begins; start(true, i) in place i.
  // region: straight there, without the first shore (src/game/outset.js)
  start(fresh, i, seed, region) {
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
      region ? G.beginAt(region) : G.begin();
    }
  },
  newDescent() {
    if (Save.empty() >= 0) return this.outset(Save.empty());
    this.descents('new');
  },
  // ───────────────────────── where a new descent begins, asked every time: with the first light, or straight in open country ─────────────────────────
  outset(i) {
    const way = (to, name, say) => `<button class="slot way" data-to="${to}"><i class="pic ${to || 'light'}"></i><b>${name}</b><span>${say}</span></button>`;
    const S = this.screen({
      title: 'New descent',
      say: 'Where do you want to begin?',
      cls: 'outset',
      build: m => {
        m.innerHTML =
          `<div class="kept">${way('', 'From the first light', 'The whole story, first lessons included.')}</div>` +
          `<h4 class="reg">Straight into open country</h4><p class="small">You arrive stronger, beside a beacon, with nacre to spend.</p>` +
          `<div class="kept ways">${Outset.to().map(id => way(id, Outset.names[id], Regions.defs[id].sub)).join('')}</div>` +
          '<label class="seedbox"><span>Seed<small>Leave blank for a random world. Your choices still shape it.</small></span><input type="text" inputmode="numeric" pattern="[0-9]*" maxlength="10" autocomplete="off"></label>';
      },
    });
    const field = S.main.querySelector('.seedbox input');
    field.addEventListener('keydown', e => {
      if (e.code === 'Enter') field.blur();
      if (e.code !== 'Escape' && e.code !== 'Tab') e.stopPropagation();
    });
    S.main.addEventListener('click', e => {
      const b = e.target.closest('.way');
      if (!b) return;
      this.tick();
      const value = field.value.trim(), seed = value === '' ? undefined : Number(value);
      if (value && (!/^\d{1,10}$/.test(value) || seed > 4294967295))
        return Layer.card({ title: 'Seed', say: 'Enter a whole number from 0 to 4294967295, or leave it blank.', acts: [{ t: 'Back', f: () => {} }] });
      S.close();
      this.start(true, i, seed, b.dataset.to || undefined);
    });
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
    Opt.set('side', Stage.rot ? 1 : 0);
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
      title: placing ? 'Choose a slot' : choosing ? 'Make room' : 'Saved descents',
      say: placing
        ? `Opening ${esc(this.where(why.body))}, ${this.spent(why.body).toLowerCase()}. Choose a save to replace.`
        : choosing
          ? 'All three slots are full. Choose a save to replace.'
          : 'Choose a save to continue or an empty slot to begin.',
      cls: 'descents',
      back: s => {
        this.redraw = null;
        s.close();
      },
    });
    const draw = () => {
      const best = Save.best();
      S.main.innerHTML = `${Save.lasting || choosing ? '' : '<p class="warn">Saves are temporary. Keep a copy before closing this page.</p>'}<div class="kept">${Save.slots
        .map((s, i) =>
          s
            ? `<div><button class="slot ${i === best && !choosing ? 'at' : ''}" data-i="${i}"><div class="pic"${s.card && s.card.pic ? ` style="background-image:url(${s.card.pic})"` : ''}></div><b>${esc(this.where(s))}</b><span>${this.spent(s)}${s.card && s.card.deaths ? `, drowned ${this.times(s.card.deaths)}` : ''}</span><span>${this.when(s.at)}${Number.isInteger(s.parts?.world?.[1]?.shoal?.seed) ? ' · Seed ' + s.parts.world[1].shoal.seed : ''}</span></button>${choosing ? '' : `<div class="do"><button class="alt" data-do="copy" data-i="${i}">Keep a copy</button><button class="alt" data-do="gone" data-i="${i}">Delete</button></div>`}</div>`
            : `<button class="slot none" data-i="${i}"><div class="pic">${ico('begin')}</div><b>Empty slot</b><span>${choosing ? '' : 'Begin a new descent'}</span></button>`,
        )
        .join('')}</div>${
        choosing
          ? ''
          : `<div class="copies"><button data-do="open">${ico('open')}<b>Open a copy</b><span>Continue from a .hadal save file.</span></button>${Carry.can ? `<button data-do="whole">${ico('whole')}<b>Save the whole game</b><span>Open this file in a browser to play offline with all your saved descents.</span></button>` : ''}</div>`
      }`;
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
          'Delete descent',
          `${esc(this.where(s))}, ${this.spent(s).toLowerCase()}. You’ll need a copy to restore this save.`,
          'Delete',
          'Cancel',
          () => Save.forget(i),
        );
      const away = f => {
        this.redraw = null;
        S.close();
        f();
      };
      if (placing)
        return s
          ? this.sure('Replace descent', `Opening this copy will overwrite your save at ${esc(this.where(s))}.`, 'Replace', 'Cancel', () =>
              away(() => this.goOn(i, why.body)),
            )
          : away(() => this.goOn(i, why.body));
      if (choosing)
        return s
          ? this.sure(
              'Replace descent',
              `${esc(this.where(s))}, ${this.spent(s).toLowerCase()}. Starting over will overwrite this save.`,
              'Replace',
              'Cancel',
              () => away(() => this.outset(i)),
            )
          : away(() => this.outset(i));
      away(() => (s ? this.start(false, i) : this.outset(i)));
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
    const wait = big ? Layer.card({ title: 'Preparing file', say: 'Packing the game and your descents into one file…', acts: [], back: null }) : null;
    try {
      f = await make();
    } catch (e) {}
    if (wait) wait.close();
    if (!f)
      return Layer.card({ title: 'Copy failed', say: 'Couldn’t create the file. Your saves are unchanged.', acts: [{ t: 'OK', main: 1 }] });
    const told = r => {
      if (r === 'saved') this.told('Download started', f.name);
      if (r === 'shared') this.told('Shared', f.name);
      if (r === 'tap') ask();
    };
    const ask = () =>
      Layer.card({
        title: 'Ready',
        say: esc(f.name) + (big ? `, ${round(f.size / 1e6)} MB` : ''),
        acts: [{ t: 'Save or share', main: 1, f: async () => told(await Carry.give(f)) }, { t: 'Not now' }],
      });
    const r = await Carry.give(f);
    told(r);
  },
  told: (title, say) => Layer.card({ title, say: esc(say), acts: [{ t: 'OK', main: 1 }] }),
  pickCopy() {
    const i = document.createElement('input');
    i.type = 'file'; // no filter: phones grey out endings they do not know
    i.addEventListener('change', () => i.files[0] && this.openCopy(i.files[0]));
    i.click();
  },
  async openCopy(f) {
    const r = await Carry.read(f);
    if (!r.body) return Layer.card({ title: 'Cannot open copy', say: Carry.WHY[r.why], acts: [{ t: 'OK', main: 1 }] });
    if (G.mode === 'play') await Save.now('copy');
    const b = r.body,
      same = Save.slots.findIndex(s => s && s.run === b.run),
      free = Save.empty();
    if (same >= 0) {
      const s = Save.slots[same];
      if ((s.secs || 0) > (b.secs || 0) + 5)
        return this.sure(
          'Replace local save',
          `You’ve played longer on this device. Replace ${esc(this.where(s))} (${this.spent(s).toLowerCase()}) with ${esc(this.where(b))} (${this.spent(b).toLowerCase()})?`,
          'Use copy',
          'Keep local save',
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
      title: 'Before you descend',
      cls: 'meet',
      leave: 'Not yet',
      foot: `<button class="go">${LET('Begin')}</button>`,
      focus: '.go',
      build: m => {
        m.innerHTML = `<div class="ask"><h3>Sound</h3><div class="pick two"><button data-k="mute" data-v="0">${ico('ear')}<span>Sound on<small>Headphones recommended</small></span></button><button data-k="mute" data-v="1">${ico('hush')}<span>Sound off<small>Subtitles in Settings</small></span></button></div></div>${
          thumbs
            ? `<div class="ask"><h3>Which thumb do you use to move?</h3><div class="pick two"><button data-k="hand" data-v="right">${phone(1)}<span>Left thumb<small>Attack with the right</small></span></button><button data-k="hand" data-v="left">${phone(0)}<span>Right thumb<small>Attack with the left</small></span></button></div></div>`
            : `<div class="ask"><h3>Controls</h3>${this.hands()}</div>`
        }<p class="small">You can change these options in Settings.</p>`;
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
          [null, 'Walk', `Drag with your ${left ? 'right' : 'left'} thumb`],
          [null, 'Look around', `Drag with your ${left ? 'left' : 'right'} thumb`],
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
          ['atk', 'Strike, up to three in a row', P('RB'), 'Left click'],
          ['heavy', 'Heavy strike. Hold to charge it', P('RT'), 'Right click'],
          ['roll', 'Roll through a blow', P('B'), K('roll')],
          ['flare', 'Raise the lantern as a blow lands, to parry', P('LB'), K('flare')],
          ['cast', 'Throw the anchor. Hold to swing it round you first', P('LT'), K('cast')],
          ['cast', 'Hold again while it hauls a light foe in, to swing and throw the foe', P('LT'), K('cast')],
          ['heal', 'Drink light to heal', P('X'), K('heal')],
          ['lock', 'Lock on to a foe', 'R3', K('lock')],
          ...(d === 'touch' ? [] : [['chart', 'Open the chart', P('View'), K('chart')]]),
          ...(d === 'key' ? [['book', 'Open the book', '', K('book')]] : []),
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
    this.tick('held');
    if (Save.live >= 0) {
      Save.pic = this.picture() || Save.pic;
      Save.now('held');
    } else R.render(G.focus || G.player.pos); // the bars go from the picture as they go from the page
    const go = () => {
      this.held = null;
      S.close();
      App.paused = false;
      App.last = performance.now();
      document.body.classList.remove('held');
      Snd.pause(false);
    };
    const free = () => {
      this.tick('free');
      go();
    };
    const S = this.screen({
      title: 'Paused',
      say: esc(c.place || ''),
      cls: 'held',
      back: free,
      foot: `<button class="go">${LET('Resume')}</button>`,
      focus: '.go',
      build: m => {
        const list = [
          this.chart && ['The chart', () => this.chart()],
          this.book && ['The book', () => this.book()],
          this.book && ['How to play', () => this.book('craft')],
          ['Settings', () => this.settings()],
          [
            'Return to title',
            () => this.sure('Return to title', 'Your progress will be saved. You go on from your last beacon.', 'Save and leave', 'Cancel', leave),
            'Save and leave',
          ],
        ].filter(Boolean);
        m.innerHTML = `${this.carried()}<nav class="hang">${list.map(([t, , s]) => `<button><span>${t}</span></button>`).join('')}</nav><p class="since"></p><button class="ran">Runs badly? Copy a report</button>`;
        [...m.querySelectorAll('.hang button')].forEach((b, i) =>
          b.addEventListener('click', () => {
            this.tick();
            list[i][1]();
          }),
        );
        Layer.hang(m.querySelector('.hang'));
        const played = this.spent({ secs: Save.secs }),
          bits = [Save.secs < 30 ? played : played + ' played'];
        if (c.fathom) bits.unshift(c.fathom === 1 ? 'one fathom down' : c.fathom + ' fathoms down');
        if (c.deaths) bits.push(`drowned ${this.times(c.deaths)}`);
        const all = bits.join(', ').toLowerCase();
        m.querySelector('.since').textContent = all[0].toUpperCase() + all.slice(1) + '.';
        const b = m.querySelector('.ran');
        b.addEventListener('click', async () => {
          this.tick();
          b.textContent = (await Diary.copy()) ? 'Copied. Paste it into the chat.' : 'This browser did not let me copy.';
        });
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
    S.el.querySelector('.go').addEventListener('click', free);
    this.held = { go };
  },
  // what there is to do, and what is tied to you, in a line or two
  carried() {
    const task = `<p class="task">${esc(Story.task())}</p>`;
    const L = Growth.lv,
      W = Growth.worn.filter(id => id && Sinkers.defs[id]),
      up = Object.keys(L).filter(k => L[k]);
    if (!up.length && !W.length && !Growth.nacre) return `<div class="carried">${task}</div>`;
    return `<div class="carried">${task}<p><span class="nc">${Growth.nacre}</span>${up.map(k => `<span>${Growth.stats[k].name} <b>${L[k]}</b></span>`).join('')}</p>${W.length ? `<ul>${W.map(id => `<li>${relic(id)}<span>${esc(Sinkers.defs[id].name)}<small>${esc(Sinkers.defs[id].rule)}</small></span></li>`).join('')}</ul>` : ''}</div>`;
  },
  // ───────────────────────── settings ─────────────────────────
  settings() {
    const pct = v => round(v * 100) + '%',
      size = v => (v < 0.95 ? 'Small' : v < 1.1 ? 'Normal' : v < 1.3 ? 'Large' : 'Largest');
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
        'Difficulty',
        F.pick([
          'ease',
          'Damage taken',
          'Reducing damage also makes your strikes stronger.',
          [
            [0, 'Standard', 'Full damage'],
            [1, 'Gentle', '34% less'],
            [2, 'Story', '58% less'],
          ],
        ]),
        F.lamp(['help', 'Help after drowning', 'If you keep drowning, foes begin to hit less hard.']),
        F.lamp(['hints', 'Hints', 'Show short prompts and explain new things as you meet them.']),
      ],
      [
        'Sound',
        F.lamp(['mute', 'Mute all sound', 'Turn on subtitles below to read speech during play.']),
        sl(['music', 'Music', '', 0, 1, 0.05]),
        sl(['effects', 'Sound effects', 'Blows, water, footsteps.', 0, 1, 0.05]),
        sl(['voices', 'Voices', '', 0, 1, 0.05]),
        navigator.audioSession ? F.lamp(['loud', 'Play sound in silent mode']) : '',
      ],
      [
        'Words',
        F.lamp(['subs', 'Subtitles during play', 'Conversations and written clues always stay visible.']),
        sl(['subSize', 'Dialogue size', '', 0.8, 1.6, 0.1, size]),
        sl(['subBack', 'Subtitle background', '', 0, 1, 0.1]),
        `<div class="trial"><div class="sub"><p><b>Isaude</b> ${esc(Story.L['isa.begin.1'].text)}</p></div></div>`,
        F.lamp(['autoTalk', 'Advance dialogue automatically', 'Pause for choices. Turn off to read at your own pace.']),
        sl(['text', 'Menu and prompt size', '', 0.85, 1.35, 0.05, size]),
      ],
      [
        'Picture',
        F.pick([
          'q',
          'Detail',
          'Automatic takes the level that suits this device, and keeps it. High has full lighting, shadows and reflections.',
          [
            ['auto', 'Automatic'],
            [0, 'Low'],
            [1, 'Medium'],
            [2, 'High'],
          ],
        ]),
        '<div class="relight" hidden></div>',
        F.pick([
          'fps',
          'Frame rate',
          'Automatic takes the smooth rate where this device can hold it, and an even, slower one where not. Cool draws half as many pictures: the phone stays cooler and the battery lasts longer.',
          [
            [1, 'Automatic', App.want === 1 ? `now ${round((App.hz || 60) / App.every)}` : ''],
            [60, 'Smooth', String(App.hz ? round(App.hz / App.per(60)) : 60)],
            [30, 'Cool', String(App.hz ? round(App.hz / App.per(30)) : 30)],
            // only where the screen has more to give
            ...(App.per(60) > 1 || Opt.get('fps') === 0 ? [[0, 'Highest', App.per(60) > 1 ? String(round(App.hz)) : 'Every refresh']] : []),
          ],
        ]),
        F.pick([
          'hold',
          'Hold',
          'What comes first if this device cannot keep up. Both: hardly softer, and fewer a second only when that is not enough. Smoothness: as many as before, and each softer. Picture: as sharp as it is, and fewer a second, evenly.',
          [
            [0, 'Both'],
            [1, 'Smoothness'],
            [2, 'Picture'],
          ],
        ]),
        F.lamp(['rate', 'Show frame rate', 'With it the level, how long script and graphics card take, and why it last changed.']),
        `<div class="row"><span>Test this phone<small>Under a minute. It ends with a text to copy and send.</small></span><button class="alt probe">Test</button></div>`,
        sl(['bright', 'Brightness', '', 0.7, 1.5, 0.05]),
        sl(['shake', 'Camera shake', '', 0, 1, 0.1]),
        F.pick([
          'flash',
          'Light flashes',
          '',
          [
            [1, 'Full'],
            [0.4, 'Softer'],
            [0, 'None'],
          ],
        ]),
        F.pick([
          'wounds',
          'Wound detail',
          '',
          [
            [2, 'Full'],
            [1, 'Reduced'],
            [0, 'None'],
          ],
        ]),
      ],
      [
        'Controls',
        sl(['cam', 'Camera sensitivity', '', 0.3, 2.2, 0.1]),
        F.lamp(['invertY', 'Invert vertical look', '']),
        F.lamp(['invertX', 'Invert horizontal look', '']),
        F.lamp(['follow', 'Follow movement', 'Turn the camera as you walk.']),
        F.pick([
          'charge',
          'Charge heavy strikes',
          '',
          [
            ['hold', 'Hold and release'],
            ['tap', 'Tap to charge, tap to release'],
          ],
        ]),
        F.pick([
          'run',
          'Running',
          '',
          [
            ['hold', thumb ? 'Hold at the edge' : 'Hold to run'],
            ['tap', thumb ? 'Flick to the edge twice' : 'Press to toggle'],
          ],
        ]),
        thumb
          ? F.pick([
              'hand',
              'Move with',
              '',
              [
                ['right', 'Left thumb'],
                ['left', 'Right thumb'],
              ],
            ]) +
            sl(['btn', 'Button size', '', 0.8, 1.3, 0.05]) +
            sl(['btnSee', 'Button opacity', '', 0.25, 1, 0.05]) +
            F.lamp(['aim', 'Auto lock-on', 'Lock on to a nearby foe in combat.'])
          : '',
        F.lamp(['buzz', 'Vibration', 'On supported phones and controllers.']),
        thumb
          ? ''
          : `<div class="row long"><span>Keys<small>Choose an action, then press its new key.</small></span><div class="keyset"></div></div>`,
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
        m.querySelector('.probe').addEventListener('click', () => Probe.open());
        const k01 = i => i.style.setProperty('--k', (i.value - i.min) / (i.max - i.min));
        m.querySelectorAll('input[type=range]').forEach(k01);
        m.addEventListener('input', e => {
          const i = e.target,
            k = i.dataset.k;
          if (!k) return;
          k01(i);
          i.parentElement.querySelector('output').textContent = fmt[k](+i.value);
          Opt.set(k, +i.value);
          this.tick('notch', (i.value - i.min) / (i.max - i.min));
        });
        m.addEventListener('click', e => {
          const b = e.target.closest('button[data-k]');
          if (!b) return;
          const k = b.dataset.k;
          if (b.dataset.v !== undefined) {
            Opt.set(k, JSON.parse(b.dataset.v));
            if (k === 'q') lighting();
            b.parentElement.querySelectorAll('button').forEach(q => q.setAttribute('aria-checked', q === b));
            this.tick();
          } else {
            const v = Opt.get(k) ? 0 : 1;
            Opt.set(k, v);
            b.setAttribute('aria-checked', !!v);
            b.firstChild.textContent = v ? 'On' : 'Off';
            this.tick(v ? 'on' : 'off');
          }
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
      this.tick();
      Input.catch = c => {
        Input.catch = null;
        this.tick(c === 'Escape' ? 'back' : 'on');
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
    box.innerHTML = `<h3>${LET('This game')}</h3>${home ? `<div class="row"><span>Home Screen<small>Launch Hadal in full screen from its own icon.</small></span><button class="alt home">${esc(home.t)}</button></div>` : ''}<div class="row"><span>Hadal${v ? `<small>Version ${esc(v)}</small>` : ''}</span>${U && U.check ? '<button class="alt">Check for updates</button>' : ''}</div>${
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
        this.tick();
        b.textContent = 'Looking…';
        b.disabled = true;
        const r = await Promise.resolve(U.check()).catch(() => 'offline');
        b.disabled = false;
        b.textContent = 'Check for updates';
        if (s)
          s.textContent =
            {
              none: `Version ${v}. You’re up to date.`,
              offline: `Version ${v}. Couldn’t connect.`,
              found: 'A new version is available on the title screen.',
              cannot: `Version ${v}. This copy cannot update itself.`,
            }[r] || `Version ${v}`;
      });
  },
  // Home. The player may keep exploring the same chart.
  end(o) {
    this.bars(false);
    this.hud(0);
    this.touchLive();
    try {
      document.exitPointerLock();
    } catch (e) {}
    const S = this.screen({
      title: 'The big bell',
      say: `You rang the big bell, and Isaude heard it. But when you asked her to pull you up, somebody else answered, and they still have hold of your rope. The story stops here for now. You walked through ${G.did.sounded || 0} rooms in ${this.spent({ secs: o.time }).toLowerCase()}${o.deaths ? ` and drowned ${this.times(o.deaths)}` : ' without drowning'}. Your beacons are still burning, if you want to go on exploring.`,
      cls: 'fin',
      leave: 'Return to title',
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

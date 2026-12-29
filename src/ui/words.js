// ───────────────────────── words: what is said, what is written down, and the few things you may answer ─────────────────────────
Object.assign(UI, {
  WHO: {
    isaude: ['Isaude', '#f6c078'],
    wick: ['Wick', '#efdcaa'],
    corrow: ['Corrow', '#9be0da'],
    ondrel: ['Ondrel', '#a9dcea'],
    ebb: ['Saint Ebb', '#dccaa2'],
    vael: ['Vael', '#cfe39a'],
    vesper: ['Vesper', '#c9b4ee'],
    tamsin: ['Tamsin', '#ff9f61'],
    marrow: ['The Deacon of Marrow', '#f2cfc8'],
    kit: ['Kit Sennen', '#cdd8d2'],
    line: ['', '#cfd8d6'], // the voice, once you know whose it is not
    unsounded: ['', '#f2f0ea'],
    voices: ['A distant voice', '#cfd8d6'], // people he hears and never meets
  },
  // The speaker, world and cinematics share one caption. Never lay out future
  // breaths as invisible text. Audio time and reading time are independent.
  sub(l) {
    const e = this.el.say;
    this.S = null;
    this.vis('say', 0);
    if (!l || !l.text || !(Opt.get('subs') || l.force)) return;
    const [speaker, color] = this.WHO[l.who] || [l.who || '', ''];
    this.S = {
      line: l, name: l.name ?? speaker, t: 0, total: l.secs || l.dur || max(1.8, l.text.length / 14 + 0.6),
      el: 'say',
    };
    e.style.setProperty('--who', color || 'var(--light)');
    e.classList.toggle('radio', !!l.radio);
    this.el.notes.hidden = true;
    this.layoutCaption();
  },
  // How large the words of a caption are and how much room they have. Asking makes the page lay itself out in the middle of a picture (35 ms), so it is asked
  // once for every shape of the page: behind the loading page and when the page changes (UI.lay), not when somebody speaks.
  captionSize() {
    const b = document.body.classList;
    let key = `${Stage.w} ${Stage.h} ${Opt.get('text')} ${Opt.get('subSize')} ${Opt.get('btn')}`;
    for (const c of ['touch', 'cine', 'compact', 'bossing', 'rot']) key += b.contains(c) ? ' 1' : ' 0';
    const kept = (this.captionSizes ||= new Map()), had = kept.get(key);
    if (had) return had;
    const style = getComputedStyle(this.el.say.firstElementChild), pen = (this.captionPen ||= document.createElement('canvas').getContext('2d')),
      px = parseFloat(style.fontSize) || 17,
      o = { px, font: style.fontSize + ' ' + style.fontFamily, width: max(110, (this.el.over.clientWidth || 420) - 1.6 * px) };
    // the first word in a font waits for the font
    for (const f of [o.font, '600 ' + px * 0.82 + 'px system-ui,sans-serif']) (pen.font = f), pen.measureText('Isaude, is that you?');
    if (kept.size > 24) kept.clear();
    kept.set(key, o);
    return o;
  },
  // Recalculate only on a new line or a viewport/size change. Work in actual
  // font pixels so the same script can be read on a phone or on a large TV.
  layoutCaption() {
    const s = this.S;
    if (!s) return;
    const l = s.line;
    const { px, width, font } = this.captionSize(), pen = this.captionPen;
    pen.font = font;
    let credit = 0;
    if (s.name) {
      pen.save();
      pen.font = '600 ' + px * 0.82 + 'px system-ui,sans-serif';
      credit = pen.measureText(s.name).width + px * (1 + s.name.length * 0.014);
      pen.restore();
    }
    const parts = l.parts || (l.id && typeof Voice !== 'undefined' && Voice.parts(l.id));
    const beats = parts?.length ? parts : [{ text: Story.shown(l.raw || l.text), at: 0 }];
    const recorded = l.id && typeof Voice !== 'undefined' && Voice.ix?.lines[l.id];
    const last = beats[beats.length - 1], scale = recorded ? 1 : s.total / ((last.at + last.dur) || s.total);
    s.pages = [];
    for (let i = 0; i < beats.length; i++) {
      const part = beats[i], words = part.text.trim().split(/\s+/);
      if (!words[0]) continue;
      const start = i ? part.at * scale : 0;
      const end = i + 1 < beats.length ? beats[i + 1].at * scale : s.total;
      const pages = this.captionPages(words, t => pen.measureText(t).width, width, credit);
      let offset = 0;
      for (const text of pages) {
        s.pages.push({ text, at: start + (end - start) * offset / part.text.length });
        offset += text.length + 1;
      }
    }
    s.page = -1;
    this.showCaption();
  },
  // Prefer a sentence or a clause ending to a break in the middle of a phrase.
  captionPages(words, measure, width, credit) {
    const out = [];
    let i = 0;
    while (i < words.length) {
      let j = i, line = '', first = true, natural = i;
      for (; j < words.length; j++) {
        const next = line ? line + ' ' + words[j] : words[j];
        if (measure(next) + (first ? credit : 0) > width) {
          if (!first) break;
          first = false;
          line = words[j];
        } else line = next;
        if (/[.!?,…][’”]?$/u.test(words[j])) natural = j + 1;
      }
      if (j < words.length && words.length - natural >= 2 && natural - i >= (j - i) * 0.45) j = natural;
      // Leave enough words to make the last page worth a second glance.
      else if (j + 1 === words.length && j - i >= 4) j -= 2;
      out.push(words.slice(i, j).join(' '));
      i = j;
    }
    return out;
  },
  showCaption() {
    const s = this.S;
    let i = s.page;
    while (i + 1 < s.pages.length && s.t >= s.pages[i + 1].at) ++i;
    if (i < 0 || i === s.page) return;
    s.page = i;
    this.el.say.firstElementChild.innerHTML =
      (s.name ? '<b>' + esc(s.name) + '</b> ' : '') + esc(s.pages[i].text);
    this.vis('say', 1);
  },
  speak(dt) {
    if (this.placeTime > 0 && ((this.placeTime -= dt) <= 0 || G.combat)) {
      this.placeTime = 0;
      this.vis('place', 0);
    }
    const s = this.S;
    if (s) {
      s.t += dt;
      if (s.t > s.total + 0.35) this.sub(null);
      else this.showCaption();
    }
    if (this.notices.length) this.showNote(dt);
  },
  say(t, secs) {
    this.sub({ text: t, secs });
  },
  // ───── something written down: UI.read({ kind, title, text }) resolves when it is put back.
  // kind: post stone slate paper tag chalk brass hymn thing
  read({ kind = 'thing', title = '', text = '' }) {
    return new Promise(done => {
      const e = document.createElement('div'),
        stuff = {
          post: 'wood',
          stone: 'stone',
          slate: 'slate',
          paper: 'paper',
          tag: 'tag',
          chalk: 'tar',
          brass: 'brass',
          hymn: 'paper',
          page: 'paper',
          bottle: 'paper',
        }[kind],
        // words cut or cast are capitals in our own letters; anything written by hand stays handwriting
        cut = /^(post|stone|brass)$/.test(kind),
        lines = text.split('\n').map(l => {
          const caps = cut && l === l.toUpperCase() && /^[A-Z ,.'’-]+$/.test(l);
          return `<p class="${caps ? 'caps' : ''}">${caps ? LET(l.replace(/’/g, "'")) : esc(l)}</p>`;
        });
      e.className = 'veil reading';
      Input.let();
      e.innerHTML = `<div class="thing k-${kind}" role="dialog" aria-modal="true" tabindex="-1"><div class="face"${stuff ? ` style="background-image:${Stuff.css(stuff)}"` : ''}>${lines.join('')}</div><h5>${esc(title)}</h5><button class="alt">Put it back</button></div>`;
      const was = App.paused,
        shut = () => {
          if (!e.isConnected || e.classList.contains('out')) return;
          Layer.close(e);
          App.paused = was;
          App.last = performance.now();
          this.tick('back');
          done();
        };
      e.addEventListener('click', ev => {
        ev.stopPropagation();
        if (!face.contains(ev.target)) shut();
      });
      const face = e.querySelector('.face');
      e.querySelector('.thing').setAttribute('aria-label', title || 'Inscription');
      e.querySelector('.alt').steer = (dx, dy) => Layer.scroll(face, dy);
      App.paused = true;
      Snd.reads(kind);
      Layer.open(e, { back: shut, focus: '.alt' });
    });
  },
  // Conversation lines wait for the reader by default. Questions and the
  // associated answers are a single turn, with no extra advance in between.
  talk(who) {
    this.sub(null);
    const e = document.createElement('div'), [name, col] = this.WHO[who] || [who, ''];
    e.className = 'parley';
    e.setAttribute('role', 'dialog');
    e.setAttribute('aria-modal', 'true');
    e.setAttribute('aria-label', name);
    e.innerHTML = '<div class="exchange"><div class="said" aria-live="polite" aria-atomic="true">' +
      '<b></b><p></p><strong class="word"></strong></div>' +
      '<button class="advance">Continue</button><div class="answers"></div></div>';
    const said = e.querySelector('.said'), p = said.querySelector('p'), word = said.querySelector('.word'),
      box = e.querySelector('.answers'), advance = e.querySelector('.advance');
    let go = null;
    const next = () => {
      if (!go || Layer.top !== layer) return;
      const f = go;
      go = null;
      f();
    };
    const turn = () => {
      if (go && Layer.top === layer) this.tick(1);
      next();
    };
    const focus = b => {
      if (Input.dev !== 'touch') b.focus({ preventScroll: true });
    };
    const awaitNext = secs => new Promise(done => {
      const timer = secs && setTimeout(next, secs * 1000);
      go = () => {
        clearTimeout(timer);
        done();
      };
      advance.hidden = false;
      focus(advance);
    });
    e.addEventListener('click', ev => {
      ev.stopPropagation();
      if (ev.target === advance || !said.contains(ev.target) || said.scrollHeight <= said.clientHeight) turn();
    });
    document.body.classList.add('talking');
    const layer = Layer.open(e, { back: next });
    layer.keep = turn;
    // Allow a controller to scroll a long speech without moving the answer list.
    advance.steer = (dx, dy) => Layer.scroll(said, dy);
    const choose = list => new Promise(done => {
      advance.hidden = true;
      e.classList.add('choosing');
      box.innerHTML = '';
      list.forEach((text, i) => {
        const b = document.createElement('button');
        b.textContent = text;
        // Scroll a long question with Left/Right without losing the chosen reply.
        b.steer = dx => Layer.scroll(said, dx);
        b.addEventListener('click', ev => {
          ev.stopPropagation();
          if (!Snd.answers(text)) this.tick();
          e.classList.remove('choosing');
          box.innerHTML = '';
          word.textContent = '';
          done(i);
        });
        box.appendChild(b);
      });
      box.scrollTop = 0;
      focus(box.firstChild);
    });
    return {
      el: e,
      say: async (l, secs, question = false) => {
        if (this.trading) await this.trading;
        const line = typeof l === 'string' ? { text: l } : l;
        const w = line.who === undefined ? [name, col] : this.WHO[line.who] || [line.who, ''];
        said.querySelector('b').textContent = line.name ?? w[0];
        e.style.setProperty('--who', w[1] || 'var(--light)');
        p.classList.toggle('aside', line.who === '');
        p.textContent = Story.shown(line.raw || line.text);
        said.scrollTop = 0;
        Snd.does(line.who === undefined ? who : line.who);
        if (question) return;
        const seconds = secs || line.secs;
        return awaitNext(Opt.get('autoTalk') && seconds ? seconds + 0.7 : 0);
      },
      // The reader has already paused for the last line in manual mode.
      wait: seconds => Opt.get('autoTalk') ? awaitNext(seconds) : undefined,
      ask: choose,
      async offer(words, told) {
        for (;;) {
          for (let i = 0; i < words.length; i++) {
            word.textContent = words[i];
            if (told) told(i);
            if ((await choose(['Knock for “' + words[i] + '”', 'Wait for the next word'])) === 0) return i;
          }
          if ((await choose(['Say nothing', 'Hear the words again'])) === 0) return -1;
        }
      },
      close() {
        if (go) go();
        if (typeof Voice !== 'undefined') Voice.hush(0.12);
        document.body.classList.remove('talking');
        Layer.close(e);
      },
    };
  },
  // ───── white words on black. Resolves when they are gone; a tap hurries them
  black(text, secs) {
    return new Promise(done => {
      let e = this.night;
      if (!e) {
        e = this.night = document.createElement('div');
        e.className = 'night';
        document.body.classList.add('nighted');
        Layer.open(e, { back: null });
      }
      const p = document.createElement('p');
      p.innerHTML = esc(text).replace(/\n/g, '<br>');
      e.innerHTML = '';
      e.appendChild(p);
      void p.offsetWidth;
      p.className = 'in';
      const s = secs || max(4, text.length / 15 + 2);
      let over = 0;
      const end = () => {
        if (over) return;
        over = 1;
        clearTimeout(tm);
        p.className = '';
        setTimeout(done, 1500);
      };
      const tm = setTimeout(end, s * 1000);
      setTimeout(() => (e.onclick = Layer.top.keep = end), 1800);
    });
  },
  // the black lifts again
  dawn() {
    if (this.night) Layer.close(this.night);
    this.night = null;
    document.body.classList.remove('nighted');
  },
  // ───── the last choice: a rope to pull. No clock. Resolves 1, 2 or 3 when it is let go
  pulls() {
    const E = (typeof Story !== 'undefined' && Story.ends) || {},
      signs = [E.one, E.two, E.three].map(
        (q, i) => q || { sign: ['One pull', 'Two pulls', 'Three pulls'][i], means: ['More rope', 'Talk to me', 'Pull me up'][i] },
      );
    return new Promise(done => {
      const e = document.createElement('div');
      e.className = 'pulls';
      e.innerHTML = `<div class="tug" tabindex="0" role="slider" aria-label="The rope. Pull it down" aria-valuemin="0" aria-valuemax="3" aria-valuenow="0"><svg viewBox="0 0 40 600" preserveAspectRatio="xMidYMax slice"><defs><pattern id="strand" width="40" height="26" patternUnits="userSpaceOnUse"><rect width="40" height="26" x="0" fill="#0000"/><path d="M12 22C16 8 24 4 28 -4M12 35C16 21 24 17 28 9M12 9C16 -5 24 -9 28 -17" stroke="#2a2015" stroke-width="2.400" fill="none"/></pattern><linearGradient id="hemp"><stop offset=".3" stop-color="#6b5535"/><stop offset=".45" stop-color="#cdb283"/><stop offset=".7" stop-color="#5a4527"/></linearGradient></defs><rect x="12" y="0" width="16" height="560" fill="url(#hemp)"/><rect x="12" y="0" width="16" height="560" fill="url(#strand)"/><path d="M9 548c-5 8-6 22 0 30 5 7 17 7 22 0 6-8 5-22 0-30z" fill="url(#hemp)" stroke="#2a2015" stroke-width="2"/><path d="M10 556c7 5 13 5 20 0M8 566c8 6 16 6 24 0" stroke="#2a2015" stroke-width="2" fill="none"/></svg></div><div class="told" aria-live="polite"><b></b><span></span></div><div class="letgo"><button class="go" hidden>${LET('Let go of the rope')}</button><button class="alt" hidden>Begin again</button></div>`;
      const rope = e.querySelector('.tug'),
        [b, s] = e.querySelector('.told').children,
        [ok, no] = e.querySelector('.letgo').children;
      let n = 0,
        y0 = null,
        y = 0,
        spent = false;
      const tell = () => {
        b.innerHTML = n ? LET(signs[n - 1].sign) : '';
        s.textContent = n ? signs[n - 1].means : 'You still have hold of the rope.';
        this.again(e.querySelector('.told'), 'fresh');
        ok.hidden = no.hidden = !n;
        rope.setAttribute('aria-valuenow', n);
      };
      const pull = () => {
        if (n >= 3) return;
        n++;
        tell();
        Snd.play('rope', { v: 0.8 });
        Input.buzz(18);
        Bus.emit('pull', { n });
      };
      const at = v => {
        y = v;
        rope.style.transform = `translateY(${v.toFixed(1)}px)`;
      };
      rope.addEventListener('pointerdown', ev => {
        y0 = Stage.pt(ev)[1];
        spent = false;
        rope.setPointerCapture(ev.pointerId);
        rope.style.transition = 'none';
      });
      rope.addEventListener('pointermove', ev => {
        if (y0 === null) return;
        const d = max(0, Stage.pt(ev)[1] - y0),
          lim = n >= 3 && !spent ? 16 : 120;
        at(lim * (1 - exp(-d / lim))); // it gives, and then it does not
        if (!spent && y > 62) {
          spent = true;
          pull();
        }
      });
      const up = () => {
        y0 = null;
        rope.style.transition = 'transform .9s cubic-bezier(.3,1.5,.5,1)';
        at(0);
      };
      rope.addEventListener('pointerup', up);
      rope.addEventListener('pointercancel', up);
      const tug = () => {
        rope.style.transition = 'transform .25s';
        at(70);
        pull();
        setTimeout(up, 260);
      };
      rope.addEventListener('click', ev => ev.detail === 0 && tug()); // keys and pad
      ok.addEventListener('click', () => {
        document.body.classList.remove('talking');
        Layer.close(e);
        done(n);
      });
      no.addEventListener('click', () => {
        n = 0;
        tell();
      });
      tell();
      document.body.classList.add('talking');
      Layer.open(e, { back: null, focus: '.tug' });
    });
  },
});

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
  },
  // ───── subtitles: UI.sub({ who, text, radio, secs }), UI.sub(null). A story line does as it is.
  // [0.6] in the text is a breath: the next words appear after it. {shown|spoken} shows the first
  sub(l) {
    const S = (this.S = this.S || {});
    if (S.el) this.vis(S.el, 0);
    this.el.wire.classList.remove('talk');
    S.el = null;
    if (!l || (l.text === '' && !l.raw) || !Opt.get('subs')) return;
    const k = l.radio ? 'wire' : 'say',
      e = this.el[k],
      [nm, col] = this.WHO[l.who] || ['', ''],
      name = l.name !== undefined ? l.name : nm,
      bits = (l.raw || l.text).replace(/\{([^|}]*)\|[^}]*\}/g, '$1').split(/\s*\[([\d.]+)\]\s*/),
      len = bits.reduce((n, b, i) => n + (i % 2 ? 0 : b.length), 0) || 1,
      rest = bits.reduce((n, b, i) => n + (i % 2 ? +b : 0), 0),
      total = l.secs || l.dur || max(1.6, len / 14.5 + 0.5 + rest),
      say = max(0.6, total - rest),
      // the voice knows best when each part is said
      heard = l.id && typeof Voice !== 'undefined' && Voice.parts ? Voice.parts(l.id) : null;
    let t = 0;
    S.at = [];
    // a name is said once, not over every line
    const named = name && !(S.who === l.who && this.sclock - (S.end || -99) < 12);
    e.lastElementChild.innerHTML =
      (named ? `<b>${esc(name)}</b>` : '') +
      '<p>' +
      bits
        .map((b, i) => {
          if (i % 2) {
            t += +b;
            return '';
          }
          S.at.push(heard && heard[i / 2] ? heard[i / 2].at : t);
          t += (b.length / len) * say;
          return `<span>${esc(b)} </span>`;
        })
        .join('') +
      '</p>';
    e.style.setProperty('--who', col || 'var(--light)');
    S.sp = [...e.querySelectorAll('span')];
    S.el = k;
    S.who = l.who;
    S.t = 0;
    S.n = 0;
    S.total = total;
    S.quiet = bits.length > 1;
    this.vis(k, 1);
    if (l.radio) {
      // the line comes down from the surface to wherever her words hang
      const y = max(20, e.offsetTop + (e.offsetParent ? e.offsetParent.offsetTop : 0));
      e.firstElementChild.style.cssText = `top:${-y}px;height:${y - 6}px`;
      e.classList.add('talk');
    }
    this.speak(0);
  },
  sclock: 0,
  speak(dt) {
    this.sclock += dt;
    const S = this.S;
    if (!S || !S.el) return;
    S.t += dt;
    while (S.n < S.at.length && S.t >= S.at[S.n]) S.sp[S.n++].classList.add('on');
    if (S.t > S.total && this.el.wire.classList.contains('talk')) this.el.wire.classList.remove('talk');
    if (S.t > S.total + 0.9) {
      this.vis(S.el, 0);
      S.el = null;
      S.end = this.sclock;
    }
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
      e.innerHTML = `<div class="thing k-${kind}" role="dialog" aria-modal="true" tabindex="-1"><div class="face"${stuff ? ` style="background-image:${Stuff.css(stuff)}"` : ''}>${lines.join('')}</div><h5>${esc(title)}</h5><button class="alt">Put it back</button></div>`;
      const was = App.paused,
        shut = () => {
          if (!e.isConnected || e.classList.contains('out')) return;
          Layer.close(e);
          App.paused = was;
          App.last = performance.now();
          this.tick();
          done();
        };
      e.addEventListener('click', ev => {
        ev.stopPropagation();
        shut();
      });
      App.paused = true;
      Snd.play('page', { v: 0.6 });
      Layer.open(e, { back: shut, focus: '.alt' });
    });
  },
  // ───── talking: const t = UI.talk('wick'); await t.say(line); const i = await t.ask(['Yes', 'Not yet']);
  // const w = await t.offer(['A dog', 'A rope']) is Wick's way: he offers words, you knock at the right one. t.close()
  talk(who) {
    const e = document.createElement('div'),
      [name, col] = this.WHO[who] || [who, ''];
    e.className = 'parley';
    e.style.setProperty('--who', col);
    e.innerHTML = `<div class="said"><b>${esc(name)}</b><p></p></div><div class="answers"></div>`;
    const p = e.querySelector('p'),
      box = e.querySelector('.answers');
    let go = null;
    const next = () => {
      const f = go;
      go = null;
      if (f) f();
    };
    e.addEventListener('click', ev => {
      ev.stopPropagation();
      if (!box.children.length) next();
    });
    document.body.classList.add('talking');
    const layer = Layer.open(e, { back: next });
    layer.keep = next; // Enter goes on when there is nothing to choose
    const choose = (list, cls) =>
      new Promise(done => {
        box.className = 'answers ' + (cls || 'hang');
        box.innerHTML = '';
        list.forEach((t, i) => {
          const b = document.createElement('button');
          b.innerHTML = typeof t === 'string' ? `<span>${esc(t)}</span>` : t.html;
          if (t.cls) b.className = t.cls;
          b.addEventListener('click', ev => {
            ev.stopPropagation();
            this.tick();
            box.innerHTML = '';
            box.className = 'answers';
            done(i);
          });
          box.appendChild(b);
        });
        if (box.classList.contains('hang')) Layer.hang(box);
        if (Input.dev !== 'touch' && box.firstChild) box.firstChild.focus({ preventScroll: true });
      });
    const t = {
      el: e,
      // resolves when tapped on, or by itself after secs + a breath
      say: (l, secs) =>
        new Promise(async done => {
          if (UI.trading) await UI.trading; // he waits while you look in the basket
          const line = typeof l === 'string' ? { text: l } : l,
            txt = (line.raw || line.text).replace(/ ?\[[\d.]+\]/g, '').replace(/\{([^|}]*)\|[^}]*\}/g, '$1');
          const w = line.who === undefined ? [name, col] : line.who === '' ? ['', ''] : this.WHO[line.who] || [line.name || '', ''];
          e.querySelector('b').textContent = line.name !== undefined ? line.name : w[0];
          e.style.setProperty('--who', w[1] || 'var(--light)');
          p.classList.toggle('aside', line.who === '');
          p.textContent = txt;
          this.again(p, 'fresh');
          const tm = secs || line.secs ? setTimeout(() => go === f && next(), ((secs || line.secs) + 0.7) * 1000) : 0,
            f = () => {
              clearTimeout(tm);
              done();
            };
          go = f;
        }),
      ask: list => choose(list),
      async offer(words, told) {
        for (let i = 0; ; i = (i + 1) % (words.length + 1)) {
          if (i === words.length) {
            if ((await choose(['Say nothing', 'Let him try again'])) === 0) return -1;
            continue;
          }
          p.innerHTML = `<span class="word">${LET(words[i])}</span>`;
          if (told) told(i);
          this_.again(p, 'fresh');
          if (
            (await choose(
              [
                { html: LET('Knock'), cls: 'go' },
                { html: '<span>Wait</span>', cls: 'alt' },
              ],
              'two',
            )) === 0
          ) {
            Snd.play('knock', {});
            return i;
          }
        }
      },
      close() {
        document.body.classList.remove('talking');
        Layer.close(e);
      },
    };
    const this_ = this;
    return t;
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
        (q, i) => q || { sign: ['One pull', 'Two pulls', 'Three pulls'][i], means: ['More line', 'Talk to me', 'Haul away'][i] },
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

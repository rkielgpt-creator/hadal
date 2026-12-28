// ───────────────────────── by the light: rest, raise, the three sinkers, other lights; and Corrow's basket ─────────────────────────
const RELIC = {
  shoe: 'M5 8c0 4 1 7 1 9h13v-2c-2-1-5-1.500-6-4l-1-4c-2 .8-5 1-7 1zM6 14.500h6M14 12l-2 1',
  tallow: 'M6 9h12l-1.500 10h-9zM6 9c2-2 10-2 12 0M8 13h8M10 5.500c1-2 2 .5 3-1.500',
  knot: 'M3 13c4-7 8 6 12-1s-4-8-6-2 4 11 8 5 4-2 4-2M4.500 14.500c4-6 7 6 11 1',
  tongue: 'M12 3v9M12 12c-2 2-3 4-3 6a3 3 0 0 0 6 0c0-2-1-4-3-6zM8 3h8',
  ring: 'M12 8.500a6 6 0 1 0 .1 0M12 10.500a4 4 0 1 0 .1 0M10 7l-1-2 3-2.500L15 5l-1 2z',
  cork: 'M8 5h8l1 14H7zM7.500 9h9M9.500 12h2M13 14.500h2M10 16.500h1M13.500 11h1',
  thimble: 'M8 18c0-6 0-13 4-13s4 7 4 13zM7 18h10M10.500 9h.1M13.500 9h.1M10 12h.1M14 12h.1M12 10.500h.1M12 14h.1M16 14l4-9',
  letter: 'M3 6h18v12H3zM3 6l9 7 9-7M5 15.500c2 1 3-1 5 0',
  tooth: 'M6 5c2-2 4 0 6 0s4-2 6 0c1 4-1 6-2 8-1 3-1 6-2.500 6s-1-5-1.500-5-.5 5-1.500 5S9 16 8 13C7 11 5 9 6 5z',
  whistle: 'M3 8h12v2.500a4 4 0 1 1-4-2.500M3 8v3h8M6.500 8v3M15 14.500h.1M19 12l2-1',
  candle: 'M9 8h6v13H9zM12 8V5.500l1-1.500M9 11c2 0 1.500 3 1.500 5M6 21h12',
  deadeye: 'M12 3a9 9 0 1 0 .1 0M8.500 9a1.300 1.300 0 1 0 .1 0M15.500 9a1.300 1.300 0 1 0 .1 0M12 14a1.800 2.200 0 1 0 .1 0M12 5a7 7 0 1 0 .1 0',
  float: 'M12 4a8 8 0 1 0 .1 0M5 9c4 3 10 3 14 0M5 15c4-3 10-3 14 0M12 4c-4 5-4 11 0 16M12 4c4 5 4 11 0 16',
  nail: 'M8.500 4h7l-1 2h-5zM10.500 6 12 21l1.500-15M11 10h2',
  spoon: 'M15 3c3 0 4 3 2.500 5.500S13 11 12.500 10.500 12 3 15 3zM12.800 10.300 5 21',
  veilpin: 'M5 20C8 15 14 13 18.500 5.500M19 3.500a1.600 1.600 0 1 0 .1 0M8 16c-1-4 2-3 1-7',
  oar: 'M12 2v11M9.500 13h5l-.7 8h-3.600zM10 4.500l4 1M10 7l4 1M10 9.500l4 1',
  needle: 'M4 20 17.500 5.500c1.500-1.500 3 0 1.500 1.500zM16.500 7.500l1-1M17 6c-5-3-8 2-12-1',
  wickend: 'M12 21c-2-4 2-6 0-10s1-5 0-7M10 21h4M12 4c-1-.7-1.700.8-.6 1.300M13.500 12c1.500 3-1 5 .5 9',
  collar: 'M12 5c5 0 8 2.500 8 5.500S17 16 12 16s-8-2.500-8-5.500S7 5 12 5zM6 7.500l3 3M11 5.500l2 4M16 6l1 4M12 16v2.500M10.500 18.500h3v2.500h-3z',
  pound: 'M8 8h8l2 12H6zM10 8V5.500a2 2 0 0 1 4 0V8M12 12v5M10.800 13l1.200-1',
  bead: 'M12 5a7 7 0 1 0 .1 0M9 10c1-2 3-2.500 4-2M8 15c3 2 6 1 8-2M12 12l2 1.500',
  catbell: 'M12 6a6.500 6.500 0 1 0 .1 0M6 13h12M12 15v4M12 6V5M10.500 4.500a1.500 1.500 0 1 1 3 0',
  glove:
    'M8 21v-6L5.500 11c-1-1.600 1-2.600 2-1.200L9 12V5a1.200 1.200 0 0 1 2.400 0v5V4a1.200 1.200 0 0 1 2.400 0v6V5a1.200 1.200 0 0 1 2.400 0v8c0 3-1 4-1.200 8zM8 18h7',
  earbone: 'M9 4c5-2 9 2 7 7-1.500 4-5 4-5 8 0 2-4 1.500-4-1 0-3 2-4 1-7S6 5.500 9 4zM11 8c2-.5 3 1 2 3',
  feather: 'M5 21C8 14 10 6 19 3c1 8-5 13-12 14M8.500 14.500l5-1M10.500 11l5-1.500M12.500 7.500l4-1.500',
  dividers: 'M12 2v3M9 8a3 3 0 1 1 6 0a3 3 0 1 1-6 0M10 10 4 21M14 10l6 11M6 14q6 3 12 0M12 7v2',
  gauze: 'M5 7c3-3 11-3 14 0v10c-3 3-11 3-14 0zM5 7c3 3 11 3 14 0M9 9.500v9M13 9.700v9M5 12c3 3 11 3 14 0',
  glass: 'M7 3h10M7 21h10M8 3c0 6 3.500 6 3.500 9S8 15 8 21M16 3c0 6-3.500 6-3.500 9s3.500 3 3.500 9M10 18.500h4',
  gaffhook: 'M7 21V8a5 5 0 0 1 10 0c0 3-2 4.500-4.500 4.500L14 9.500M5 21h4M5.500 17h3',
  match: 'M6 21 14.500 9M14 9.500c-2-3 1-4 1.500-7 3 2 4 6 0 7.500-.6.2-1.200 0-1.500-.5z',
  clapper: 'M12 2v11M12 13a4 4 0 1 0 .1 0M10 2h4M4 9c0-2 1-4 2.500-5M20 9c0-2-1-4-2.500-5M10.500 17a1.500 1.500 0 0 1 1.500-1.500',
  swivel: 'M12 3a3 3 0 1 0 .1 0M10.500 9h3v3h-3zM12 12v2M12 14a3.500 3.500 0 1 0 .1 0M5 8c-2 3-2 6 0 9M5 17l-2-1.500M5 17l1-2.300M19 16c2-3 2-6 0-9M19 7l2 1.500M19 7l-1 2.300',
  die: 'M12 3l8 4v9l-8 5-8-5V7zM4 7l8 4.500L20 7M12 11.500V21M12 6.500h.1M8 12.500h.1M7 15.500h.1M16 13h.1M15 16h.1M17 15h.1',
  manacle: 'M8 7a5 5 0 1 0 .1 0M8 9.500a2.500 2.500 0 1 0 .1 0M12.500 10.500l3-2M15 7.500a2 2.500 0 1 1 2.500 2M19 4.500l2-1.500M18.500 8l2.500.5',
  gravechain: 'M6 21V9a6 6 0 0 1 12 0v12zM4 21h16M12 6v2.500M12 8.500a1.500 2 0 1 0 .1 0M12 12.500v1.500M12 14a1.500 2 0 1 0 .1 0',
  ticket: 'M4 7h16v3a2 2 0 0 0 0 4v3H4v-3a2 2 0 0 0 0-4zM9 7v10M12 10.500h5M12 13.500h3',
};
const relic = id =>
  `<svg class="g" viewBox="0 0 24 24" aria-hidden="true"><path d="${RELIC[id] || 'M12 2v4M9.500 6h5l2.500 12c-1 3-9 3-10 0zM10 10h4'}"/></svg>`;

Object.assign(UI, {
  // ───── resting. The world stays in the picture: the hero kneels and the camera comes round
  beacon(b) {
    if (this.by) return;
    const p = G.player;
    this.by = b;
    G.unlock && G.unlock();
    G.cut = true;
    document.body.classList.add('talking');
    if (typeof HC !== 'undefined' && HC.kneel && !p.dead) p.start('kneel', 5);
    const a0 = yawOf(b.p, p.pos),
      back = G.lastCam && { p: G.lastCam.pos, l: G.lastCam.look };
    if (G.cam)
      G.cine = {
        t: 0,
        d: 1e9,
        f: t => {
          const tall = Stage.w < Stage.h,
            a = a0 + 0.95 + sin(t * 0.05) * 0.16,
            D = tall ? 4.3 : 4.0,
            m = vlerp(b.p, p.pos, 0.5),
            s = [cos(a), 0, -sin(a)],
            // the words lie below, or on the left: the fire is kept clear of them
            look = tall ? [m[0], b.p[1] - 0.25, m[2]] : vadd([m[0], b.p[1] + 0.95, m[2]], vmul(s, 1.35)),
            pos = [m[0] + sin(a) * D, b.p[1] + 1.25 + 0.06 * sin(t * 0.3), m[2] + cos(a) * D],
            k = back ? smooth(0, 1.5, t) : 1;
          return { p: back ? vlerp(back.p, pos, k) : pos, l: back ? vlerp(back.l, look, k) : look, f: 0.86, dof: 0.5 * k, dd: D, pk: 1.2 };
        },
      };
    const line = typeof Story !== 'undefined' && Story.little ? Story.little('rest') : '',
      up = () => {
        this.by = null;
        S.close();
        G.cine = null;
        G.cut = false;
        document.body.classList.remove('talking');
        if (typeof HC !== 'undefined' && HC.rise && !p.dead) p.start('rise', 8);
        Save.pic = this.picture() || Save.pic;
        Save.now('rest');
        this.nacre(Growth.nacre);
      };
    const others = Object.keys(G.lit || {}).filter(id => id !== b.id).length;
    const S = this.screen({
      title: b.name || 'A beacon',
      say: line ? esc(typeof line === 'string' ? line : line.text) : 'You are healed, and your lantern is full.',
      cls: 'by',
      leave: 'Get up',
      back: up,
      focus: '.hang button',
      foot: `<span class="nc mine">${Growth.nacre}</span>`,
      build: m => {
        const list = [
          b.id === 'shoal.first' && ['Skip ahead', 'Past Ondrel’s house', () => {
            up();
            G.followCurrent();
          }],
          ['Grow stronger', 'Spend nacre', () => this.raise()],
          ['Sinkers', 'Tie up to three to your rope', () => this.sinkers()],
          others ? ['Travel', 'To another beacon you’ve lit', () => this.travel(b, up)] : null,
          Toll.can(b) && ['Ring the beacon’s bell', Toll.tell(), () => {
            up();
            Toll.start(b);
          }],
          ['The chart', '', () => this.chart()],
          // nobody has heard of Wick before they have met him, or found something of his
          (Story.F['wick.met'] || Story.held().length || Logbook.count()) && ['Wick’s lost pages', Logbook.count() + ' of 3 given back', () => this.wickLog()],
          this.book && ['The book', 'How to play, and more', () => this.book()],
        ].filter(Boolean);
        m.innerHTML = `<nav class="hang">${list.map(([t, s]) => `<button><span>${t}</span>${s ? `<small>${s}</small>` : ''}</button>`).join('')}</nav>`;
        [...m.querySelectorAll('button')].forEach((q, i) =>
          q.addEventListener('click', () => {
            this.tick();
            list[i][2]();
          }),
        );
        Layer.hang(m.querySelector('.hang'));
      },
    });
    this.byEl = S.el;
    this.byUp = up;
  },
  // the number of nacre on every screen that shows it
  purse() {
    document.querySelectorAll('.scr .nc.mine').forEach(e => (e.textContent = Growth.nacre));
  },
  // ───── raising: four measures, each a line with a knot for every level. What the next level would change, in numbers
  TELL: {
    breath: ['Max life', q => q.life],
    line: ['Stamina', q => q.breaths + '%'],
    weight: ['Damage', q => q.force + '%'],
    wick: ['Light', q => q.light + '%'],
  },
  raise() {
    let at = this.lastRaise || 'breath';
    const S = this.screen({
      title: 'Grow stronger',
      say: 'Choose one to see what the next level gives.',
      cls: 'by raise',
      foot: `<button class="go"></button>`,
      focus: '.meas.at',
    });
    const go = S.el.querySelector('.go');
    const draw = () => {
      const L = Growth.lv;
      S.main.innerHTML = Object.keys(Growth.stats)
        .map(k => {
          const s = Growth.stats[k],
            n = L[k],
            now = Growth.tell(k, n),
            then = n < s.max ? Growth.tell(k, n + 1) : null,
            [t, f] = this.TELL[k],
            more = then && then.drinks > now.drinks ? ', and one more drink' : '';
          return `<button class="meas ${k === at ? 'at' : ''}" data-k="${k}" aria-pressed="${k === at}"><b>${s.name}</b><span class="lvl">${n || ''}</span><span class="what">${k === at && then ? `${t} ${f(now)} <i>to ${f(then)}</i>${more}` : s.does}</span><span class="knots">${Array.from({ length: s.max }, (_, i) => `<i class="${i < n ? 'on' : i === n && k === at ? 'next' : ''}"></i>`).join('')}</span></button>`;
        })
        .join('');
      const c = Growth.cost(at),
        full = c === Infinity,
        ok = Growth.can(at);
      go.disabled = !ok;
      go.innerHTML = full ? LET('Fully raised') : `${LET('Raise')}<span class="cost">${c}</span>`;
      S.el.querySelector('header p').innerHTML =
        `<span class="nc mine">${Growth.nacre}</span>${full || ok ? '' : ` You need ${c - Growth.nacre} more.`}`;
    };
    draw();
    S.main.addEventListener('click', e => {
      const b = e.target.closest('.meas');
      if (!b) return;
      at = this.lastRaise = b.dataset.k;
      this.tick();
      draw();
      if (Input.dev !== 'touch') S.main.querySelector('.at').focus({ preventScroll: true });
    });
    go.addEventListener('click', () => {
      if (!Growth.raise(at)) return this.tick('no');
      Snd.play('raise', { v: 0.9 });
      Input.buzz(20);
      // the hero has it at once
      const p = G.player;
      if (p.maxHp) p.hp = p.maxHp;
      if (p.maxFlask) p.flask = p.maxFlask;
      if (FX.embers && p.pos) FX.embers([p.pos[0], p.pos[1] + 1, p.pos[2]], 30, 2.4);
      Bus.emit('raise', { stat: at, lv: Growth.lv[at] });
      draw();
      this.purse();
      this.again(S.main.querySelector('.at'), 'done');
      if (Input.dev !== 'touch') go.focus({ preventScroll: true });
    });
  },
  // ───── three sinkers on the line
  sinkers() {
    let slot = max(0, Growth.worn.indexOf(null));
    const S = this.screen({
      title: 'Sinkers',
      say: 'Tie up to three to your rope. Each one changes a rule. Choose it again to take it off.',
      cls: 'by tie',
      focus: '.lead.at',
    });
    const draw = () => {
      const W = Growth.worn,
        own = Growth.own.filter(id => Sinkers.defs[id]);
      S.main.innerHTML = `<div class="leads">${[0, 1, 2]
        .map(i => {
          const s = W[i] && Sinkers.defs[W[i]];
          return `<button class="lead l${i} ${i === slot ? 'at' : ''} ${s ? '' : 'bare'}" data-i="${i}" aria-label="${s ? esc(s.name) : 'Nothing tied here'}"><i class="rope"></i><span class="body">${s ? relic(W[i]) : ''}</span><b>${s ? esc(s.name) : 'Nothing'}</b></button>`;
        })
        .join('')}</div>${
        own.length
          ? `<div class="relics">${own
              .map(id => {
                const s = Sinkers.defs[id],
                  on = W.includes(id);
                return `<button class="relic ${on ? 'on' : ''}" data-id="${id}" aria-pressed="${on}">${relic(id)}<b>${esc(s.name)}</b><span>${esc(s.rule)}</span><em>${esc(s.text)}</em></button>`;
              })
              .join('')}</div>`
          : '<p class="small none">You haven’t found any yet. Look down side paths, win dares, or buy one from Corrow.</p>'
      }`;
    };
    draw();
    S.main.addEventListener('click', e => {
      const l = e.target.closest('.lead'),
        r = e.target.closest('.relic');
      if (l) {
        const i = +l.dataset.i;
        // the one already chosen is untied by choosing it again
        if (i === slot && Growth.worn[i]) {
          Growth.tie(null, i);
          Snd.play('untie', { v: 0.7 });
        } else this.tick();
        slot = i;
      } else if (r) {
        const id = r.dataset.id,
          w = Growth.worn.indexOf(id);
        if (w >= 0) {
          Growth.tie(null, w);
          slot = w;
          Snd.play('untie', { v: 0.7 });
        } else {
          Growth.tie(id, slot);
          Snd.play('tie', { v: 0.8 });
          const e = Growth.worn.indexOf(null);
          if (e >= 0) slot = e;
        }
        Save.soon('tie');
      } else return;
      const top = S.main.scrollTop,
        key = l ? `.lead[data-i="${slot}"]` : `.relic[data-id="${r.dataset.id}"]`;
      draw();
      S.main.scrollTop = top;
      if (Input.dev !== 'touch') S.main.querySelector(key).focus({ preventScroll: true });
    });
  },
  // ───── other lights you have kindled
  travel(b, up) {
    const by = {};
    for (const id in G.lit) if (id !== b.id) (by[G.lit[id].region] = by[G.lit[id].region] || []).push([id, G.lit[id]]);
    const S = this.screen({
      title: 'Travel',
      say: 'Choose a beacon you’ve lit.',
      cls: 'by',
      build: m => {
        m.innerHTML = Object.keys(by)
          .map(r => {
            const R0 = Regions.defs[r] || {};
            return `<h4 class="reg">${esc(R0.name || R0.sub || r)}</h4><div class="lights">${by[r].map(([id, q]) => `<button data-id="${esc(id)}" data-r="${esc(r)}">${ico('flare')}<span>${esc(q.name || 'A beacon')}</span></button>`).join('')}</div>`;
          })
          .join('');
        m.addEventListener('click', async e => {
          const q = e.target.closest('button');
          if (!q) return;
          this.tick();
          Snd.play('travel', {});
          S.close();
          up();
          G.toBeacon(q.dataset.id);
        });
      },
    });
  },
  // ───────────────────────── Corrow's basket ─────────────────────────
  // A hook, a rope, a basket. What is in it is decided once for each time you meet him, and remembered.
  stock() {
    const B = this.Bk,
      leads = typeof Story !== 'undefined' && Story.flag ? +Story.flag('leads') || 0 : 0,
      k = 'v' + leads;
    if (B.basket && B.basket.k === k) return B.basket;
    const r = Stuff.rnd((((Save.made || 7) % 1e6) | 0) + leads * 977),
      free = Sinkers.ids().filter(id => !Growth.own.includes(id) && (Sinkers.defs[id].where || 'shoal') !== 'none' && !Sinkers.defs[id].found),
      pick = [];
    while (pick.length < 3 && free.length) pick.push(free.splice((r() * free.length) | 0, 1)[0]);
    return (B.basket = { k, sink: pick.map((id, i) => [id, round((110 + leads * 60 + i * 45 + r() * 40) / 5) * 5]), gone: [] });
  },
  trade() {
    if (this.trading) return this.trading;
    const B = this.stock();
    return (this.trading = new Promise(done => {
      const S = this.screen({
        title: 'Corrow’s basket',
        say: 'Buy with nacre. Corrow gives 60 for any sinker you aren’t wearing.',
        cls: 'by basket',
        leave: 'Send the basket up',
        foot: '<span class="nc mine"></span>',
        focus: '.ware',
        back: s => {
          this.trading = null;
          s.close();
          done();
        },
      });
      const bark = () => {
        const remark = Story.moment('trade');
        if (remark && Opt.get('subs')) S.el.querySelector('header p').textContent = remark;
      };
      const draw = () => {
        const mine = Growth.own.filter(id => Sinkers.defs[id] && !Growth.worn.includes(id) && !Sinkers.defs[id].bound);
        S.main.innerHTML =
          `<i class="hook" aria-hidden="true"></i><div class="relics">${B.sink
            .map(([id, c]) => {
              const s = Sinkers.defs[id];
              if (!s) return '';
              const own = Growth.own.includes(id);
              return `<button class="relic ware ${own ? 'sold' : ''}" data-buy="${id}" ${own ? 'disabled' : ''}>${relic(id)}<b>${esc(s.name)}</b><span>${esc(s.rule)}</span><em>${esc(s.text)}</em><strong class="nc ${Growth.nacre < c ? 'far' : ''}">${own ? 'yours' : c}</strong></button>`;
            })
            .join('')}</div>` +
          (mine.length
            ? `<h4 class="reg">Sell a sinker</h4><div class="lights">${mine.map(id => `<button data-sell="${id}">${relic(id)}<span>${esc(Sinkers.defs[id].name)}</span><strong class="nc">60</strong></button>`).join('')}</div>`
            : '');
        this.purse();
      };
      draw();
      S.main.addEventListener('click', e => {
        const b = e.target.closest('button');
        if (!b) return;
        const id = b.dataset.buy || b.dataset.sell,
          s = Sinkers.defs[id],
          far = !b.dataset.sell && Growth.nacre < B.sink.find(q => q[0] === id)[1];
        this.tick(far ? 'no' : '');
        if (far) return this.again(b, 'no');
        if (b.dataset.sell)
          return this.sure('Sell this sinker?', `${esc(s.name)}, for 60 nacre.`, 'Sell it', 'Keep it', () => {
            Growth.own = Growth.own.filter(q => q !== id);
            Growth.nacre += 60;
            Snd.play('trade', {});
            Save.soon('trade');
            bark();
            draw();
          });
        const c = B.sink.find(q => q[0] === id)[1];
        this.sure(s.name, `${esc(s.rule)}<br>${c} nacre.`, 'Buy it', 'Leave it', () => {
          Growth.nacre -= c;
          Growth.give(id);
          Snd.play('trade', {});
          Save.soon('trade');
          bark();
          draw();
        });
      });
    }));
  },
});
Bus.on('cue', c => c && c.id === 'trade' && UI.trade && UI.trade());
